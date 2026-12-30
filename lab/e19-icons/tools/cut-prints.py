"""Cuts the "Old print" icons out of the books: an ink layer for 40 px, a simpler one for 24 px, and a rough scissor line.

  python3 -I cut-prints.py <folder with the unpacked books> [name …]

Reads prints.json, writes ../prints/<name>.png, ../prints/<name>.s.png and ../prints/prints.json (the scissor lines, in a 48 box).
  src    book number and picture. poly: the scissor line by hand, in the picture's own pixels. auto: follow the drawing instead (white ground only)
  rot    degrees clockwise. flip: mirror first. fine/coarse: how much of the detail goes, for 40 and for 24 px. ink: how much black, 1 is normal
  edge   paper left round the drawing. snip: how coarse the scissors are. close: gaps that the outline jumps over. fill: how much of the box it takes
"""
import json, math, os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps
Image.MAX_IMAGE_PIXELS = 60_000_000
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(os.path.dirname(HERE), 'prints'); N = 480; F = 10   # the working box: ten pixels to one of the icon's 48


def find(books, src):
    for e in ('', '.png', '.jpg'):
        p = os.path.join(books, src + e)
        if os.path.isfile(p): return p
    raise SystemExit(f'no picture {src}')


def grow(m, r):
    while r > 0: k = min(r, 4); m = m.filter(ImageFilter.MaxFilter(2 * k + 1)); r -= k
    return m


shrink = lambda m, r: ImageChops.invert(grow(ImageChops.invert(m), r))


def biggest(m):
    m = m.copy(); n = 1; best = (0, 0); px = m.load()
    for y in range(0, m.size[1], 5):
        for x in range(0, m.size[0], 5):
            if px[x, y] == 255 and n < 250:
                ImageDraw.floodfill(m, (x, y), n); px = m.load(); c = m.histogram()[n]; best = max(best, (c, n)); n += 1
    return m.point(lambda v: 255 if v == best[1] else 0)


def outline(m):
    px = m.load(); w, h = m.size; at = lambda x, y: 0 <= x < w and 0 <= y < h and px[x, y] > 127
    s = next((x, y) for y in range(h) for x in range(w) if at(x, y)); D = [(1, 0), (1, 1), (0, 1), (-1, 1), (-1, 0), (-1, -1), (0, -1), (1, -1)]; out = [s]; p = s; d = 6
    for _ in range(60000):
        for i in range(8):
            k = (d + 6 + i) % 8; q = (p[0] + D[k][0], p[1] + D[k][1])
            if at(*q): p = q; d = k; break
        else: break
        if p == s and len(out) > 8: break
        out.append(p)
    return out


def snips(pts, e):
    def dp(a):
        if len(a) < 3: return a
        (x0, y0), (x1, y1) = a[0], a[-1]; L = math.hypot(x1 - x0, y1 - y0) or 1; m, i = 0, 0
        for k in range(1, len(a) - 1):
            x, y = a[k]; d = abs((x1 - x0) * (y0 - y) - (x0 - x) * (y1 - y0)) / L if (x0, y0) != (x1, y1) else math.hypot(x - x0, y - y0)
            if d > m: m, i = d, k
        return dp(a[:i + 1])[:-1] + dp(a[i:]) if m > e else [a[0], a[-1]]
    far = max(range(len(pts)), key=lambda i: math.hypot(pts[i][0] - pts[0][0], pts[i][1] - pts[0][1])); return dp(pts[:far + 1])[:-1] + dp(pts[far:] + [pts[0]])[:-1]


def cut(books, name, c):
    im = ImageOps.grayscale(Image.open(find(books, c['src'])).convert('RGB')); [im.paste(255, tuple(b)) for b in c.get('clean', [])]
    W, H = im.size; poly = c.get('poly') or [[0, 0], [W, 0], [W, H], [0, H]]; a = math.radians(c.get('rot', 0)); f = -1 if c.get('flip') else 1
    turn = lambda p: ((p[0] * f) * math.cos(a) - p[1] * math.sin(a), (p[0] * f) * math.sin(a) + p[1] * math.cos(a)); T = [turn(p) for p in poly]
    xs, ys = [p[0] for p in T], [p[1] for p in T]; k = N * c.get('fill', .96) / max(max(xs) - min(xs), max(ys) - min(ys)); mx, my = (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2; put = lambda p: ((turn(p)[0] - mx) * k + N / 2, (turn(p)[1] - my) * k + N / 2)
    # one step from the book to the box: for every point of the box, where it is in the book
    ca, sa = math.cos(a) / k, math.sin(a) / k; ox, oy = mx - (N / 2) / k, my - (N / 2) / k; g = ImageOps.autocontrast(im, cutoff=(1, 2))
    if k < .5: q = 1 / k / 2; g = g.filter(ImageFilter.GaussianBlur(q * .6))
    box = Image.new('L', (N, N), 255); cc, ss = math.cos(a), math.sin(a)
    box = g.transform((N, N), Image.AFFINE, (f * ca, f * sa, f * (ox * cc + oy * ss), -sa, ca, -ox * ss + oy * cc), Image.BICUBIC, fillcolor=255)
    P = [put(p) for p in poly]; mask = Image.new('L', (N, N), 0); ImageDraw.Draw(mask).polygon(P, fill=255)
    if c.get('auto'):
        r = c.get('close', 7); d = ImageChops.multiply(box.point(lambda v: 255 if v < c.get('see', 190) else 0), mask); d = ImageOps.expand(grow(d, r), 1, 0); ImageDraw.floodfill(d, (0, 0), 128)
        d = d.point(lambda v: 0 if v == 128 else 255).crop((1, 1, N + 1, N + 1)); d = biggest(shrink(d, r)) if not c.get('loose') else shrink(d, r); d = grow(d, c.get('edge', 9)); P = snips(outline(d), c.get('snip', 6)); mask = Image.new('L', (N, N), 0); ImageDraw.Draw(mask).polygon(P, fill=255)
    paper = Image.new('L', (N, N), 255); paper.paste(box, (0, 0), mask); os.makedirs(OUT, exist_ok=True)
    for end, soft, open_, size in (('', c.get('fine', 3.2), 34, 192), ('.s', c.get('coarse', 6.5), 52, 128)):
        s = paper.filter(ImageFilter.GaussianBlur(soft)); lm = paper.filter(ImageFilter.GaussianBlur(open_)); t = c.get('ink', 1) * (1.04 if end else 1)
        # black where it is darker than what lies round it, and where it is really dark
        ink = ImageChops.lighter(ImageChops.subtract(lm.point(lambda v: min(190, int(v * .9 * t))), s).point(lambda v: 255 if v > 0 else 0), s.point(lambda v: 255 if v < c.get('black', 70) * t else 0))
        ink = ImageChops.multiply(ink, mask).filter(ImageFilter.GaussianBlur(1.4)).resize((size, size), Image.LANCZOS); lv = ink.point(lambda v: max(0, min(15, round((v - 70) / 116 * 15))) * 17)
        z = Image.new('LA', (size, size), 0); z.putalpha(lv); z.save(os.path.join(OUT, name + end + '.png'), optimize=True)
    return [[round(x / F, 1), round(y / F, 1)] for x, y in P]


if __name__ == '__main__':
    books = sys.argv[1]; C = json.load(open(os.path.join(HERE, 'prints.json'))); J = os.path.join(OUT, 'prints.json'); R = json.load(open(J)) if os.path.isfile(J) else {}
    for n in sys.argv[2:] or C: R[n] = cut(books, n, C[n])
    json.dump({n: R[n] for n in C if n in R}, open(J, 'w'), separators=(',', ':')); print(len(R), 'cut')
