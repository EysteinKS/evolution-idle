"""Scissors for E16. Turns an engraving into one ink layer and one paper outline.

  python3 -I tools/cut.py <folder with the unpacked books> [name …]

Reads tools/cuts.json. For every piece it takes a picture out of a book, turns it the way the piece hangs in the puppet,
makes the print pure black on nothing (1 bit), and cuts round it in straight snips. Writes parts/<name>.png and parts.json.
The paper itself is not in the files: the page lays the ink on whatever colour the card has.

A cut:  "claws.head": {"src":"47626/i_557", "poly":[[x,y],…] or none, "auto":1, "pin":[x,y], "flip":1, "rot":90, "size":340}
  src   book number and picture, in the book's own pixels, as are poly and pin
  auto  follow the drawing's own outline inside poly (for drawings on white). Without it, poly is the scissor line itself
  pin   where the brass pin goes: the neck, the hip, the root of the tail, the middle of the back's lower edge
  flip  mirror first (animals here look right), then rot: degrees clockwise
  size  longest side of the finished file; snip: how coarse the scissors are; edge: paper left round the drawing
  clean [[x0,y0,x1,y1],…] letters and other bits to wipe out first; raw: take the print as it is, black below this grey (whole scenes)
"""
import json, math, os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps
Image.MAX_IMAGE_PIXELS = 60_000_000
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


# How much of a piece may be ink, by group. The colour of the card is the suit, so it has to win.
MOST = {'cell': .25, 'town': .36, 'folk': .4}

def find(books, src):
    for e in ('', '.png', '.jpg'):
        p = os.path.join(books, src + e)
        if os.path.isfile(p): return p
    raise SystemExit(f'no picture {src}')


def grow(m, r):
    while r > 0:
        k = min(r, 4); m = m.filter(ImageFilter.MaxFilter(2 * k + 1)); r -= k
    return m


def shrink(m, r): return ImageChops.invert(grow(ImageChops.invert(m), r))


def biggest(m):
    """Keep the largest piece only."""
    m = m.copy(); px = m.load(); w, h = m.size; n = 1; best = (0, 0)
    for y in range(0, h, 6):
        for x in range(0, w, 6):
            if px[x, y] == 255 and n < 250:
                ImageDraw.floodfill(m, (x, y), n); px = m.load()
                c = m.histogram()[n]
                if c > best[0]: best = (c, n)
                n += 1
    return m.point(lambda v: 255 if v == best[1] else 0)


def outline(m):
    """Walk once round the shape."""
    px = m.load(); w, h = m.size; at = lambda x, y: 0 <= x < w and 0 <= y < h and px[x, y] > 127
    s = next((x, y) for y in range(h) for x in range(w) if at(x, y))
    D = [(1, 0), (1, 1), (0, 1), (-1, 1), (-1, 0), (-1, -1), (0, -1), (1, -1)]
    out = [s]; p = s; d = 6
    for _ in range(60000):
        for i in range(8):
            k = (d + 6 + i) % 8; q = (p[0] + D[k][0], p[1] + D[k][1])
            if at(*q): p = q; d = k; break
        else: break
        if p == s and len(out) > 8: break
        out.append(p)
    return out


def snips(pts, e):
    """Fewer, straighter cuts (Douglas-Peucker)."""
    def dp(a):
        if len(a) < 3: return a
        (x0, y0), (x1, y1) = a[0], a[-1]; L = math.hypot(x1 - x0, y1 - y0) or 1; m, i = 0, 0
        for k in range(1, len(a) - 1):
            x, y = a[k]; d = abs((x1 - x0) * (y0 - y) - (x0 - x) * (y1 - y0)) / L if (x0, y0) != (x1, y1) else math.hypot(x - x0, y - y0)
            if d > m: m, i = d, k
        return dp(a[:i + 1])[:-1] + dp(a[i:]) if m > e else [a[0], a[-1]]
    far = max(range(len(pts)), key=lambda i: math.hypot(pts[i][0] - pts[0][0], pts[i][1] - pts[0][1]))
    return dp(pts[:far + 1])[:-1] + dp(pts[far:] + [pts[0]])[:-1]


def cut(books, name, c):
    im = ImageOps.grayscale(Image.open(find(books, c['src'])))
    for b in c.get('clean', []): im.paste(255, tuple(b))
    W, H = im.size; poly = c.get('poly') or [[0, 0], [W, 0], [W, H], [0, H]]; size = c.get('size', 360); auto = c.get('auto')
    x0, x1 = max(0, min(p[0] for p in poly) - 6), min(W, max(p[0] for p in poly) + 6); y0, y1 = max(0, min(p[1] for p in poly) - 6), min(H, max(p[1] for p in poly) + 6)
    box = im.crop((x0, y0, x1, y1)); a = math.radians(c.get('rot', 0)); fl = -1 if c.get('flip') else 1
    turn = lambda p: ((p[0] * fl) * math.cos(a) - p[1] * math.sin(a), (p[0] * fl) * math.sin(a) + p[1] * math.cos(a))
    T = [turn(p) for p in poly]; k = size / max(max(p[0] for p in T) - min(p[0] for p in T), max(p[1] for p in T) - min(p[1] for p in T))
    box = ImageOps.autocontrast(box, cutoff=(1, 2)) if not c.get('flat') else box
    box = box.resize((max(1, round((x1 - x0) * k)), max(1, round((y1 - y0) * k))), Image.LANCZOS)
    if fl < 0: box = ImageOps.mirror(box)
    if a: box = box.rotate(-math.degrees(a), Image.BICUBIC, expand=True, fillcolor=255)
    if k < 1.6: box = box.filter(ImageFilter.UnsharpMask(1.2, 90, 2))
    cx, cy = box.size[0] / 2, box.size[1] / 2; mid = turn(((x0 + x1) / 2, (y0 + y1) / 2))
    put = lambda p: ((turn(p)[0] - mid[0]) * k + cx, (turn(p)[1] - mid[1]) * k + cy)
    pad = 14; box = ImageOps.expand(box, pad, 255); put2 = lambda p: (put(p)[0] + pad, put(p)[1] + pad)
    P = [put2(p) for p in poly]; mask = Image.new('L', box.size, 0); ImageDraw.Draw(mask).polygon(P, fill=255)
    # Ink where a point is darker than its surroundings: solid black opens up, so the colour of the card shows through the hatching.
    lm = box.filter(ImageFilter.GaussianBlur(c.get('open', 5))); t = c.get('ink', 146)
    def print_(g, blk): return ImageChops.lighter(ImageChops.subtract(lm.point(lambda v: max(34, min(t, int(v * g + 4)))), box).point(lambda v: 255 if v > 0 else 0), box.point(lambda v: 255 if v < blk else 0))
    if auto:
        r = c.get('close', 5); d = ImageChops.multiply(box.point(lambda v: 255 if v < c.get('see', 190) else 0), mask); d = grow(d, r)
        d = ImageOps.expand(d, 1, 0); ImageDraw.floodfill(d, (0, 0), 128); d = d.point(lambda v: 0 if v == 128 else 255).crop((1, 1, d.size[0] - 1, d.size[1] - 1))
        d = ImageChops.multiply(shrink(d, r), mask) if not c.get('loose') else shrink(d, r); d = biggest(d); d = grow(d, c.get('edge', 7)); P = snips(outline(d), c.get('snip', 5))
        mask = Image.new('L', box.size, 0); ImageDraw.Draw(mask).polygon(P, fill=255)
    # Never more than so much ink: under it the colour of the card has to stay the card's colour.
    room = mask.histogram()[255] or 1; g, blk, most = c.get('dark', .97), c.get('black', 26), c.get('most', MOST.get(name.split('.')[1], .36))
    while not c.get('raw'):
        ink = ImageChops.multiply(print_(g, blk), mask); full = ink.histogram()[255] / room
        if full <= most or g < .5: break
        g -= .03; blk = max(8, blk - 3)
    if c.get('raw'): ink = ImageChops.multiply(box.point(lambda v: 255 if v < c['raw'] else 0), mask)
    bx = (max(0, int(min(p[0] for p in P)) - 2), max(0, int(min(p[1] for p in P)) - 2), min(box.size[0], int(max(p[0] for p in P)) + 3), min(box.size[1], int(max(p[1] for p in P)) + 3))
    ink = ink.crop(bx); one = ink.point(lambda v: 1 if v > 127 else 0, 'L'); out = Image.new('P', ink.size); out.putdata(one.tobytes() if hasattr(one, 'tobytes') else list(one.getdata())); out.putpalette([255, 255, 255, 0, 0, 0])
    os.makedirs(os.path.join(HERE, 'parts'), exist_ok=True); path = os.path.join(HERE, 'parts', name + '.png'); out.save(path, bits=1, transparency=0, optimize=True)
    r1 = lambda p: [round(p[0] - bx[0], 1), round(p[1] - bx[1], 1)]
    pins = c['pin'] if c.get('pin') and isinstance(c['pin'][0], list) else [c['pin']] if c.get('pin') else []
    return {'w': ink.size[0], 'h': ink.size[1], 'cut': [[round(v) for v in r1(p)] for p in P], 'pin': [[round(v) for v in r1(put2(p))] for p in pins] or [[ink.size[0] // 2, ink.size[1] // 2]], 'kb': round(os.path.getsize(path) / 1024, 1)}


if __name__ == '__main__':
    books, only = sys.argv[1], sys.argv[2:]
    cuts = json.load(open(os.path.join(HERE, 'tools', 'cuts.json'))); f = os.path.join(HERE, 'parts.json'); done = json.load(open(f)) if os.path.exists(f) else {}
    for n, c in cuts.items():
        if only and not any(n.startswith(o) for o in only): continue
        done[n] = cut(books, n, c)
    done = {n: done[n] for n in cuts if n in done}
    open(f, 'w').write('{\n' + ',\n'.join(f'{json.dumps(n)}:{json.dumps(v, separators=(",", ":"))}' for n, v in done.items()) + '\n}\n')
    print(len(done), 'pieces', round(sum(v['kb'] for v in done.values())), 'kB, largest', max((v['kb'], n) for n, v in done.items()))
