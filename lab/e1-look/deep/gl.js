// The light engine. One canvas, three kinds of matter: flesh (triangles), threads (ribbons) and beads (points).
// Every bead also shines into a small light map, and flesh is lit only by that map. Nothing else lights the scene.
// The geometry never changes after it is built: each frame JS only writes one row of numbers per part.

export const BONE = 0, SEA = 1, LEAF = 2, EMBER = 3, RED = 4, COOL = 5, PRISM = 6, LAMP = 20;
export const MAT = { body: 0, cell: 1, glass: 2, bone: 3, pod: 4, mito: 5, chloro: 6, pupil: 7, lantern: 8, coral: 9, fin: 10, wine: 11, rose: 12, sand: 13 };
const JOINTS = 32, STRIDE = 9;

const COMMON = `#version 300 es
precision highp float; precision highp int;
uniform highp sampler2D u_parts, u_spines;
uniform vec2 u_res; uniform float u_t, u_m, u_px; uniform vec4 u_poke, u_blob;
vec4 A, B, C, D;
const vec3 PAL[6] = vec3[6](vec3(1.,.93,.78), vec3(.50,.93,.74), vec3(.74,.95,.30), vec3(1.,.50,.14), vec3(1.,.12,.10), vec3(.34,.70,.86));
void part(float id){ int r = int(id + .5); A = texelFetch(u_parts, ivec2(0, r), 0); B = texelFetch(u_parts, ivec2(1, r), 0); C = texelFetch(u_parts, ivec2(2, r), 0); D = texelFetch(u_parts, ivec2(3, r), 0); }
vec2 R(vec2 v, float a){ float c = cos(a), s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }
float one(float f, float p, float d){ float a = u_t - f - p * d; return a < 0. ? 0. : smoothstep(0., .05, a) * exp(-a * 3.); }
float flash(float p){ return max(one(B.x, p, B.z), one(D.w, p, B.z)); }
// Where a point of a part is right now: rigid, along a spine, or an opening polyp; then the wobble of the jelly around it.
vec2 put(vec2 p, inout vec2 n){
  float ang = A.z; vec2 w;
  if (D.x > 1.5) { float q = length(p), th = atan(p.y, p.x), r = q * mix(.42, 1., D.y);
    r += sin(u_t * 1.3 + A.x * .07 + th * 2.) * .05 * q * u_m * D.y; th += sin(u_t * .9 + A.y * .05 + q * .09) * .11 * u_m * smoothstep(8., 30., q); p = r * vec2(cos(th), sin(th)); }
  if (D.x > .5 && D.x < 1.5) {
    float u = p.x / C.y * ${JOINTS - 1}., i = clamp(floor(u), 0., ${JOINTS - 2}.), f = u - i; int row = int(C.x + .5);
    vec4 a = texelFetch(u_spines, ivec2(int(i), row), 0), b = texelFetch(u_spines, ivec2(int(i) + 1, row), 0);
    ang = mix(a.z, b.z, clamp(f, 0., 1.)); w = mix(a.xy, b.xy, f) + R(vec2(D.y * u_m * sin(u_t * 4.2 - p.x * .075) * max(0., abs(p.y) - 14.) * A.w, p.y * C.z * A.w), ang);
  } else w = A.xy + R(p * C.yz * A.w, ang);
  n = R(n, ang);
  if (D.z > .5) {
    vec2 d = w - u_blob.xy; float r = length(d), th = atan(d.y, d.x), k = min(r / u_blob.z, 1.1);
    w += d * k * k * u_m * u_blob.w * (.020 * sin(2. * th + u_t * .8) + .013 * sin(3. * th - u_t * 1.1) + .007 * sin(5. * th + u_t * 1.6));
    vec2 e = w - u_poke.xy; w += normalize(e + .001) * u_poke.z * exp(-dot(e, e) / (u_poke.w * u_poke.w));
  }
  return w;
}
vec4 clip(vec2 w){ return vec4(w.x / u_res.x * 2. - 1., 1. - w.y / u_res.y * 2., 0., 1.); }
// The comb of a comb jelly: a narrow band that splits white light as it runs. Never a full rainbow at once.
float bump(float x, float c, float w){ x = (x - c) / w; return exp(-x * x); }
vec3 prism(float x){ x = fract(x); return vec3(1., .26, .12) * bump(x, .30, .055) + vec3(1., .78, .34) * bump(x, .39, .06) + vec3(.55, 1., .70) * bump(x, .49, .06) + vec3(.40, .66, 1.) * bump(x, .59, .06) + vec3(.55, .42, .9) * .35 * bump(x, .675, .045); }
`;
const FRAG = `#version 300 es
precision highp float; out vec4 o; uniform sampler2D u_light; uniform vec2 u_cv; uniform float u_t, u_px; uniform vec4 u_vent; uniform vec2 u_res;
const vec3 PAL[6] = vec3[6](vec3(1.,.93,.78), vec3(.50,.93,.74), vec3(.74,.95,.30), vec3(1.,.50,.14), vec3(1.,.12,.10), vec3(.34,.70,.86));
float hash(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
vec3 dither(vec3 c){ return c + (hash(gl_FragCoord.xy + fract(u_t)) - .5) / 170.; }
vec3 lit(vec2 uv){ return texture(u_light, uv).rgb; }
`;
const ATTR = 'layout(location=0) in vec4 a; layout(location=1) in vec4 b; layout(location=2) in float c;\n';

const SRC = {
  water: [`#version 300 es
in vec2 q; out vec2 v; void main(){ v = q * .5 + .5; gl_Position = vec4(q, 0., 1.); }`, FRAG + `in vec2 v; uniform vec3 u_deep;
void main(){ vec2 p = vec2(v.x * u_res.x, (1. - v.y) * u_res.y); vec3 L = lit(v);
  float n = noise(p * .008 + vec2(u_t * .02, -u_t * .05)) * .6 + noise(p * .021 - vec2(0., u_t * .09)) * .4;
  vec2 d = (p - u_vent.xy) / vec2(1.25, 1.); float g = exp(-length(d) / u_vent.z);
  vec3 c = mix(u_deep, u_deep * .45, v.y) * (.7 + .6 * n);
  c += vec3(.62, .15, .035) * g * g * (.45 + n * 1.1) * u_vent.w + vec3(.16, .02, .012) * g * n * u_vent.w;
  c += L * (.035 + .03 * n); o = vec4(dither(c), 1.); }`],

  flesh: [COMMON + ATTR + `out vec2 n; out vec3 k; out vec2 loc; flat out float mat; out vec4 st; out vec2 wp;
void main(){ part(b.z); vec2 m = a.zw; vec2 w = put(a.xy, m); n = m; float s = b.x; if (s > .98) { float pad = 1.1 / u_px; w += normalize(m + 1e-6) * pad; s += pad / max(c * A.w * (D.x > .5 && D.x < 1.5 ? 1. : min(C.y, C.z)), .6); } k = vec3(s, b.y, flash(b.y)); loc = a.xy; mat = b.w; st = vec4(B.y, B.w, C.w, c); wp = w; gl_Position = clip(w); if (C.w < .01) gl_Position = vec4(9., 9., 9., 1.); }`,
  FRAG + `in vec2 n; in vec3 k; in vec2 loc; flat in float mat; in vec4 st; in vec2 wp;
// albedo and how solid; own rim light
const vec4 M[14] = vec4[14](vec4(.62,.085,.10,.96), vec4(.50,.070,.085,.86), vec4(.10,.26,.27,.34), vec4(1.,.90,.70,1.), vec4(.30,.055,.06,.90), vec4(.72,.19,.05,.94), vec4(.20,.30,.05,.92), vec4(.02,.012,.016,1.), vec4(.95,.36,.12,.62), vec4(.62,.17,.12,1.), vec4(.66,.12,.10,.42), vec4(.36,.05,.115,.97), vec4(.85,.42,.34,1.), vec4(.17,.07,.045,1.));
const vec4 E[14] = vec4[14](vec4(.42,.11,.09,.45), vec4(.52,.15,.11,1.), vec4(.30,.62,.60,.8), vec4(.9,.8,.6,.5), vec4(.52,.20,.14,.42), vec4(.95,.36,.10,.7), vec4(.50,.68,.20,.7), vec4(.25,.12,.10,.5), vec4(1.,.44,.14,.7), vec4(.55,.20,.14,.7), vec4(.60,.16,.12,.5), vec4(.60,.22,.24,.9), vec4(1.,.55,.42,.5), vec4(.3,.12,.07,.12));
void main(){ int i = int(mat + .5); vec4 m = M[i], e = E[i]; float s = min(k.x, 1.), px = (1. - k.x) / max(length(vec2(dFdx(k.x), dFdy(k.x))), 1e-5);
  vec2 uv = gl_FragCoord.xy / u_cv, f = vec2(n.x, -n.y) / u_res; vec3 here = lit(uv), from = lit(uv + f * 26.) * .7 + lit(uv + f * 60.) * .5;
  float grain = noise(loc * .16) * .55 + noise(loc * .5) * .45, fres = s * s * s * s;
  float edge = 1. - smoothstep(.6 * u_px, 1.9 * u_px, px), up = max(0., n.y) * s * s;
  float vent = u_vent.w * exp(-abs(wp.y - u_vent.y) / (u_vent.z * 1.9));
  vec3 c = m.rgb * (.055 + e.a * (.035 + .13 * s * s + .20 * fres) + here * .62 + from * (.60 + .5 * fres)) * (.72 + .5 * grain);
  c += vec3(.20, .44, .40) * max(0., -n.y) * (.10 * fres + .10 * s * s * s) * e.a * u_vent.w;
  c += vec3(.95, .24, .05) * vent * up * (.55 * fres + .16) * (.75 + .5 * grain);
  c += e.rgb * edge * (.16 + .30 * st.x + from * 1.1 + 1.1 * k.z + st.y * 1.2);
  c += e.rgb * k.z * (.10 + .34 * fres);
  c = 1. - exp(-c * 1.55); float al = m.a * mix(1., .55 + .45 * s, step(1.5, mat) * step(mat, 2.5)); al = max(al, edge * .9) * clamp(px + .5, 0., 1.) * st.z;
  o = vec4(dither(c) * al, al); }`],

  thread: [COMMON + ATTR + `out vec2 v; out vec3 col; out float br; flat out float cut;
void main(){ part(b.z); vec2 m = normalize(a.zw + 1e-6); float hw = length(a.zw) * A.w * (D.x > .5 && D.x < 1.5 ? 1. : min(C.y, C.z)); vec2 w = put(a.xy, m); m = normalize(m);
  float thin = min(1., hw / .5); hw = max(hw, .5); float full = hw + .8; w += m * b.x * full; v = vec2(b.x * full, hw);
  float kind = b.w, fl = flash(b.y), ph = b.y; cut = 0.;
  if (kind > 5.5 && kind < 6.5) { float on = step(ph, B.y + .001); vec3 p = prism(ph * 1.6 - u_t * .42 * max(u_m, .25) + A.y * .01); col = p * 2.3 + vec3(.80, .50, .42) * (.26 + 1.3 * fl + .75 * B.w); br = .5; if (on < .5) col = vec3(.13, .07, .06); }
  else { int i = int(kind + .5); col = PAL[i]; cut = i == 4 ? .16 : i == 3 ? .42 : .6; br = c * (B.y * .42 + fl * 1.5 + B.w * .5) * thin; }
  br *= C.w; gl_Position = clip(w); if (br < .004) gl_Position = vec4(9., 9., 9., 1.); }`,
  FRAG + `in vec2 v; in vec3 col; in float br; flat in float cut; void main(){ float a = 1. - smoothstep(v.y - .35, v.y + .55, abs(v.x)); vec3 c = mix(col, vec3(1., .96, .86), clamp(br - .55, 0., cut)) * br; o = vec4(c * a, 0.); }`],

  bead: [COMMON + ATTR + `out vec3 col; out float br; out vec2 sz; flat out float lamp;
void main(){ part(b.y); vec2 n = vec2(0., 1.); vec2 w = put(a.xy, n); float kind = b.z; lamp = step(19.5, kind); kind -= lamp * 20.;
  float fl = flash(b.x), sc = A.w * (D.x > .5 && D.x < 1.5 ? 1. : min(C.y, C.z)); col = kind > 5.5 ? prism(b.x * 1.6 - u_t * .42) + .15 : PAL[int(kind + .5)];
  float live = B.y * (.72 + .28 * sin(u_t * (1.1 + a.w * 1.7) + a.w * 40.)); if (lamp > .5) live = step(b.x, B.y + .001) * (.85 + .15 * sin(u_t * 2. - b.x * 9.));
  br = (live * .62 + fl * 1.35 + B.w * .5) * b.w * C.w; float r = max(a.z * sc * (1. + .45 * fl), .55);
  gl_Position = clip(w);
#ifdef LIGHT
  float R = (16. + 9. * a.z) * c * sc; br *= c * .55; gl_PointSize = clamp(R * 2. / 4., 2., 80.); if (br < .01 || c < .01) gl_Position = vec4(9., 9., 9., 1.);
#else
  sz = vec2(r, r * 2.2 + 3.2); gl_PointSize = sz.y * 2. * u_px; if (C.w < .01 || a.z < .01) gl_Position = vec4(9., 9., 9., 1.);
#endif
}`, FRAG + `in vec3 col; in float br; in vec2 sz; flat in float lamp;
#ifdef LIGHT
void main(){ float r = length(gl_PointCoord * 2. - 1.); float f = max(0., 1. - r); o = vec4(col * br * (f * f * .55 + f * f * f * f * f * f * 1.1), 1.); }
#else
void main(){ float r = length(gl_PointCoord * 2. - 1.) * sz.y, R = sz.x, aa = .6; float core = 1. - smoothstep(R - aa, R + aa, r), on = clamp(br * 1.6, 0., 1.);
  float big = max(lamp, smoothstep(1.7, 2.6, R)), ring = (1. - smoothstep(.45, 1.15, abs(r - R * .92))) ;
  float halo = exp(-r * r / (R * R * 1.9 + 2.)) * .30 * br; float shell = big * (1. - smoothstep(.3, .9, abs(r - R * 1.75))) * .30 * on;
  vec3 hot = mix(col, vec3(1., .97, .88), .62 * on); vec3 c = hot * core * br * (.75 + .5 * smoothstep(R, 0., r)) + col * (halo + shell * br);
  c += mix(col, vec3(.8, .6, .5), .5) * ring * (1. - on) * mix(.10, .52, lamp) * big; o = vec4(c, 0.); }
#endif`],

  // The sleeping plankton. A coarse grid remembers when the water was last disturbed; each speck answers a little late.
  spark: [`#version 300 es
precision highp float; layout(location=0) in vec4 a; uniform highp sampler2D u_stamp; uniform vec2 u_res; uniform float u_t, u_m, u_px; out float br; out float R; flat out float soft;
void main(){ vec2 p = a.xy + vec2(sin(u_t * .13 + a.w * 50.), cos(u_t * .11 + a.w * 80.)) * .012 * u_m; ivec2 g = textureSize(u_stamp, 0); vec2 s = texelFetch(u_stamp, clamp(ivec2(a.xy * vec2(g)), ivec2(0), g - 1), 0).rg;
  float d = u_t - s.r - a.w * .42; br = d < 0. ? 0. : smoothstep(0., .04, d) * exp(-d * 1.7) * s.g; br += pow(max(0., sin(u_t * .23 + a.w * 90.)), 60.) * .10 + .012;
  R = a.z * (1. + min(br, 1.4) * .7); soft = step(.988, a.w); if (soft > .5) { R = 3. + fract(a.w * 977.) * 6.; br = br * .10 + .030; } gl_Position = vec4(p.x * 2. - 1., 1. - p.y * 2., 0., 1.);
#ifdef LIGHT
  gl_PointSize = 9. + a.z * 3.; if (br < .12) gl_Position = vec4(9., 9., 9., 1.);
#else
  gl_PointSize = (R * 2. + 5.) * u_px;
#endif
}`, FRAG + `in float br; in float R; flat in float soft;
#ifdef LIGHT
void main(){ float f = max(0., 1. - length(gl_PointCoord * 2. - 1.)); o = vec4(vec3(.42, .86, .80) * br * f * f * .20, 1.); }
#else
void main(){ float r = length(gl_PointCoord * 2. - 1.) * (R + 2.5); float c = 1. - smoothstep(R - .5 - soft * 1.4, R + .6, r); if (soft > .5) c *= .6 + .6 * smoothstep(R * .55, R, r); o = vec4((mix(vec3(.40, .86, .80), vec3(.95, 1., .92), clamp(br, 0., .8)) * c + vec3(.2, .6, .6) * .18 * exp(-r * r / 6.)) * br, 0.); }
#endif`],
};

export class Engine {
  constructor(canvas) {
    this.canvas = canvas; this.spineData = new Float32Array(JOINTS * 4 * 48); this.partData = new Float32Array(16 * 256);
    this.poke = [0, 0, 0, 60]; this.blob = [0, 0, 1, 0]; this.vent = [0, 0, 100, 0]; this.deep = [.020, .017, .020]; this.motion = 1; this.ready = this.init();
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.ready = false; });
    canvas.addEventListener('webglcontextrestored', () => { this.ready = this.init(); this.resize(this.w, this.h); if (this.scene) this.load(this.scene); });
  }
  init() {
    const gl = this.gl = this.canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!gl) return false;
    this.half = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
    const make = ([vs, fs], light) => { const p = gl.createProgram(); for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
        const s = gl.createShader(type); gl.shaderSource(s, light ? src.replace('#version 300 es\n', '#version 300 es\n#define LIGHT\n') : src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
      gl.bindAttribLocation(p, 0, 'q'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
    this.prog = { water: make(SRC.water), flesh: make(SRC.flesh), thread: make(SRC.thread), bead: make(SRC.bead), spark: make(SRC.spark), beadL: make(SRC.bead, true), sparkL: make(SRC.spark, true) };
    const tex = (unit, filter) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
    this.tex = { parts: tex(0, gl.NEAREST), spines: tex(1, gl.NEAREST), light: tex(2, gl.LINEAR), stamp: tex(3, gl.NEAREST) }; this.fbo = gl.createFramebuffer();
    this.quad = gl.createVertexArray(); gl.bindVertexArray(this.quad); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.sparks = gl.createVertexArray(); gl.bindVertexArray(this.sparks); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); const pts = new Float32Array(this.sparkN * 4); let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < pts.length; i += 4) { pts[i] = rnd(); pts[i + 1] = rnd(); pts[i + 2] = .45 + rnd() ** 4 * 1.25; pts[i + 3] = rnd(); }
    gl.bufferData(gl.ARRAY_BUFFER, pts, gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    this.mesh = gl.createVertexArray(); this.vbo = gl.createBuffer(); gl.bindVertexArray(this.mesh); gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    [[0, 4, 0], [1, 4, 16], [2, 1, 32]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, STRIDE * 4, o); });
    return true;
  }
  sparkN = 9000;
  resize(w, h) {
    const gl = this.gl; this.w = w; this.h = h; this.px = Math.min(devicePixelRatio || 1, 2); this.canvas.width = Math.round(w * this.px); this.canvas.height = Math.round(h * this.px); this.lw = Math.ceil(w / 4); this.lh = Math.ceil(h / 4);
    this.gw = Math.ceil(w / 9); this.gh = Math.ceil(h / 9); this.stamps = new Float32Array(this.gw * this.gh * 2).fill(-99); if (!this.ready) return;
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.tex.light); if (this.half) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, this.lw, this.lh, 0, gl.RGBA, gl.HALF_FLOAT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, this.lw, this.lh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tex.light, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); this.dirty = true;
  }
  load(scene) { this.scene = scene; if (!this.ready) return; const gl = this.gl, { data, ranges } = scene.pack(); this.ranges = ranges; gl.bindVertexArray(this.mesh); gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); this.vertices = data.length / STRIDE; }
  /** Something moved through the water here. */
  disturb(x, y, r, power, t) {
    const G = 9, x0 = Math.max(0, Math.floor((x - r) / G)), x1 = Math.min(this.gw - 1, Math.floor((x + r) / G)), y0 = Math.max(0, Math.floor((y - r) / G)), y1 = Math.min(this.gh - 1, Math.floor((y + r) / G));
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const d = Math.hypot((i + .5) * G - x, (j + .5) * G - y); if (d > r) continue; const k = (j * this.gw + i) * 2, p = power * (1 - .5 * d / r); if (t - this.stamps[k] > .5 || p > this.stamps[k + 1] * 1.3) { this.stamps[k] = t + d * .002; this.stamps[k + 1] = p; this.dirty = true; } }
  }
  draw(t) {
    if (!this.ready || !this.scene) return; const gl = this.gl, { parts, spines } = this.scene, P = this.partData;
    parts.forEach((p, i) => { const o = i * 16; P[o] = p.x; P[o + 1] = p.y; P[o + 2] = p.rot; P[o + 3] = p.scale; P[o + 4] = p.fire; P[o + 5] = p.base; P[o + 6] = p.dur; P[o + 7] = p.sel; P[o + 8] = p.spine; P[o + 9] = p.sx; P[o + 10] = p.sy; P[o + 11] = p.show; P[o + 12] = p.def; P[o + 13] = p.open; P[o + 14] = p.blob; P[o + 15] = p.fire2; });
    spines.forEach((s, i) => this.spineData.set(s, i * JOINTS * 4));
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex.parts); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 4, 256, 0, gl.RGBA, gl.FLOAT, P);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.tex.spines); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, JOINTS, 48, 0, gl.RGBA, gl.FLOAT, this.spineData);
    if (this.dirty) { gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, this.tex.stamp); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG32F, this.gw, this.gh, 0, gl.RG, gl.FLOAT, this.stamps); this.dirty = false; }
    const use = (name) => { const { p, u } = this.prog[name]; gl.useProgram(p); const f = (n, v) => { if (u[n] !== undefined) v.length === 2 ? gl.uniform2fv(u[n], v) : v.length === 3 ? gl.uniform3fv(u[n], v) : v.length === 4 ? gl.uniform4fv(u[n], v) : gl.uniform1f(u[n], v); };
      f('u_res', [this.w, this.h]); f('u_cv', [this.canvas.width, this.canvas.height]); f('u_t', t); f('u_m', this.motion); f('u_px', this.px); f('u_poke', this.poke); f('u_blob', this.blob); f('u_vent', this.vent); f('u_deep', this.deep);
      if (u.u_parts !== undefined) gl.uniform1i(u.u_parts, 0); if (u.u_spines !== undefined) gl.uniform1i(u.u_spines, 1); if (u.u_light !== undefined) gl.uniform1i(u.u_light, 2); if (u.u_stamp !== undefined) gl.uniform1i(u.u_stamp, 3); };
    // 1. every light into the light map
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, null); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo); gl.viewport(0, 0, this.lw, this.lh); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    gl.bindVertexArray(this.mesh); use('beadL'); for (const r of this.ranges) if (r.bead[1]) gl.drawArrays(gl.POINTS, ...r.bead);
    gl.bindVertexArray(this.sparks); use('sparkL'); gl.drawArrays(gl.POINTS, 0, this.sparkN);
    // 2. the picture
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, this.tex.light); gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.disable(gl.BLEND); gl.bindVertexArray(this.quad); use('water'); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    // a third of the plankton swims in front of the animals, but never in front of words and buttons
    const front = Math.floor(this.sparkN * .35), some = (from, n) => { gl.bindVertexArray(this.sparks); use('spark'); gl.drawArrays(gl.POINTS, from, n); gl.bindVertexArray(this.mesh); }; let ahead = false; some(front, this.sparkN - front);
    for (const r of this.ranges) { if (!ahead && r.z >= this.scene.ui) { ahead = true; some(0, front); } if (r.flesh[1]) { use('flesh'); gl.drawArrays(gl.TRIANGLES, ...r.flesh); } if (r.thread[1]) { use('thread'); gl.drawArrays(gl.TRIANGLES, ...r.thread); } if (r.bead[1]) { use('bead'); gl.drawArrays(gl.POINTS, ...r.bead); } }
  }
}

/** Builds geometry. A part is one row of numbers that the frame loop may change. */
export class Scene {
  parts = []; spines = []; layers = []; z = 0; seed = 11; ui = 99; // the first layer that belongs to the controls
  rnd() { return (this.seed = (this.seed * 16807) % 2147483647) / 2147483647; }
  layer(z) { this.z = z; return this; }
  get L() { return this.layers[this.z] ??= { flesh: [], thread: [], bead: [] }; }
  part(o = {}) { const p = { x: 0, y: 0, rot: 0, scale: 1, fire: -99, fire2: -99, base: .5, dur: .5, sel: 0, spine: -1, sx: 1, sy: 1, show: 1, def: 0, open: o.def === 1 ? 0 : 1, blob: 0, ...o }; p.id = this.parts.push(p) - 1; this.cur = p; return p; }
  spine() { return this.spines.push(new Float32Array(JOINTS * 4)) - 1; }
  on(p) { this.cur = p; return this; }
  bead(x, y, size, kind = BONE, { ph = 0, w = 1, lum = 1 } = {}) { this.L.bead.push(x, y, size, this.rnd(), ph, this.cur.id, kind, w, lum); }
  beads(pts, step, size, kind, { ph = [0, 1], w = 1, lum = 1, taper = 0 } = {}) { const q = resample(pts, step); q.forEach(([x, y], i) => { const u = q.length > 1 ? i / (q.length - 1) : 0; this.bead(x, y, size * (1 - taper * u), kind, { ph: ph[0] + (ph[1] - ph[0]) * u, w, lum }); }); }
  line(pts, hw, kind, { ph = [0, 1], w = 1, taper = 0, closed = false } = {}) {
    const id = this.cur.id, T = this.L.thread, N = normals(pts, closed), n = pts.length, len = [0]; for (let i = 1; i < n; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const all = len[n - 1] || 1;
    const v = (i, s) => { const u = len[i] / all, h = Math.max(.02, hw * (1 - taper * u)); T.push(pts[i][0], pts[i][1], N[i][0] * h, N[i][1] * h, s, ph[0] + (ph[1] - ph[0]) * u, id, kind, w); };
    for (let i = 0; i < n - 1; i++) { v(i, -1); v(i, 1); v(i + 1, -1); v(i + 1, -1); v(i, 1); v(i + 1, 1); }
  }
  /** Short plates across a path: a comb row. */
  comb(pts, step, len, hw = 1.1) { const q = resample(pts, step), N = normals(q); q.forEach(([x, y], i) => { const u = i / (q.length - 1), l = len * (.45 + .55 * Math.sin(Math.PI * Math.min(1, .12 + u * .8))), n = N[i]; this.line([[x - n[0] * l / 2, y - n[1] * l / 2], [x + n[0] * l / 2 + n[1] * l * .12, y + n[1] * l / 2 - n[0] * l * .12]], hw, PRISM, { ph: [u, u] }); }); return q; }
  fan(out, mat, { c = [0, 0], ph = 0, rings = [0, 1] } = {}) {
    const n = out.length, N = normals([...out, out[0]], true), id = this.cur.id, F = this.L.flesh, area = out.reduce((s, p, i) => { const q = out[(i + 1) % n]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) > 0 ? -1 : 1;
    const v = (i, k) => { i %= n; const s = rings[k], p = out[i]; F.push(c[0] + (p[0] - c[0]) * s, c[1] + (p[1] - c[1]) * s, N[i][0] * s * area, N[i][1] * s * area, s, ph, id, mat, Math.abs((p[0] - c[0]) * N[i][0] + (p[1] - c[1]) * N[i][1])); };
    for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < n; i++) { v(i, k); v(i, k + 1); v(i + 1, k + 1); if (k) { v(i, k); v(i + 1, k + 1); v(i + 1, k); } }
  }
  /** Flesh between two edges of the same length. */
  loft(P, Q, mat, { ph = [0, 1], rows = [-1, 0, 1], capA = false, capB = false } = {}) {
    const n = P.length, id = this.cur.id, F = this.L.flesh;
    const v = (i, r) => { const u = i / (n - 1), t = rows[r], [ax, ay] = P[i], [bx, by] = Q[i], d = Math.hypot(ax - bx, ay - by) || 1; let nx = (bx - ax) / d * t, ny = (by - ay) / d * t, s = Math.abs(t); const e = capA && u < .5 ? (1 - 2 * u) ** 9 : capB && u > .5 ? (2 * u - 1) ** 9 : 0; if (e > s) s = e; if (e > .02) { const j = Math.min(n - 1, i + 1), h = Math.max(0, i - 1), dx = P[j][0] - P[h][0], dy = P[j][1] - P[h][1], m = Math.hypot(dx, dy) || 1, sg = u < .5 ? -1 : 1; nx += dx / m * e * sg; ny += dy / m * e * sg; }
      F.push(ax + (bx - ax) * (t + 1) / 2, ay + (by - ay) * (t + 1) / 2, nx, ny, s, ph[0] + (ph[1] - ph[0]) * u, id, mat, d / 2); };
    for (let i = 0; i < n - 1; i++) for (let r = 0; r < rows.length - 1; r++) { v(i, r); v(i + 1, r); v(i + 1, r + 1); v(i, r); v(i + 1, r + 1); v(i, r + 1); }
  }
  /** A tube around a path; radius is a number or a function of 0..1. */
  tube(pts, r, mat, o = {}) { const N = normals(pts), f = typeof r === 'function' ? r : () => r, n = pts.length - 1; this.loft(pts.map((p, i) => [p[0] - N[i][0] * f(i / n), p[1] - N[i][1] * f(i / n)]), pts.map((p, i) => [p[0] + N[i][0] * f(i / n), p[1] + N[i][1] * f(i / n)]), mat, o); }
  pack() { const out = [], ranges = []; let at = 0; for (const [z, l] of this.layers.entries()) { if (!l) continue; const r = { z }; for (const k of ['flesh', 'thread', 'bead']) { r[k] = [at, l[k].length / STRIDE]; at += l[k].length / STRIDE; out.push(l[k]); } ranges.push(r); } const data = new Float32Array(at * STRIDE); let o = 0; for (const a of out) { data.set(a, o); o += a.length; } return { data, ranges }; }
}

// ---- small geometry ----
export const TAU = Math.PI * 2, lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const ellipse = (rx, ry = rx, n = 48, cx = 0, cy = 0, from = 0, to = TAU) => Array.from({ length: n }, (_, i) => { const a = from + (to - from) * i / (to - from >= TAU - .001 ? n : n - 1); return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
export const close = (p) => [...p, p[0]];
export const move = (p, x, y, r = 0, s = 1) => { const c = Math.cos(r) * s, d = Math.sin(r) * s; return p.map(([a, b]) => [x + c * a - d * b, y + d * a + c * b]); };
export function normals(p, closed) { const n = p.length; return p.map((_, i) => { const a = p[i ? i - 1 : closed ? n - 2 : 0], b = p[i < n - 1 ? i + 1 : closed ? 1 : n - 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; }); }
/** A smooth curve through the points. */
export function curve(p, per = 10, closed = false) { const out = [], n = p.length, at = (i) => closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)]; for (let i = 0; i < (closed ? n : n - 1); i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; for (let k = 0; k < per; k++) { const t = k / per, t2 = t * t, t3 = t2 * t; out.push([0, 1].map((j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } } if (!closed) out.push(p[n - 1]); return out; }
export function resample(p, step) { const len = [0]; for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const all = len[len.length - 1], n = Math.max(1, Math.round(all / step)); let j = 0; return Array.from({ length: n + 1 }, (_, i) => { const d = all * i / n; while (j < p.length - 2 && len[j + 1] < d) j++; const t = (d - len[j]) / ((len[j + 1] - len[j]) || 1); return [lerp(p[j][0], p[j + 1][0], t), lerp(p[j][1], p[j + 1][1], t)]; }); }
export const pointAt = (p, u) => { const f = clamp(u) * (p.length - 1), i = Math.min(p.length - 2, Math.floor(f)), t = f - i; return [lerp(p[i][0], p[i + 1][0], t), lerp(p[i][1], p[i + 1][1], t), Math.atan2(p[i + 1][1] - p[i][1], p[i + 1][0] - p[i][0])]; };
/** Lays a spine out as a chain: angle(u) gives the heading at 0..1. */
export function chain(S, x, y, len, angle, width = 1) { const step = len / (JOINTS - 1); for (let i = 0; i < JOINTS; i++) { const a = angle(i / (JOINTS - 1)); if (i) { x += Math.cos(a) * step; y += Math.sin(a) * step; } const o = i * 4; S[o] = x; S[o + 1] = y; S[o + 2] = a; S[o + 3] = width; } }
export const spineAt = (S, u) => { const f = clamp(u) * (JOINTS - 1), i = Math.min(JOINTS - 2, Math.floor(f)), t = f - i, o = i * 4; return [lerp(S[o], S[o + 4], t), lerp(S[o + 1], S[o + 5], t), lerp(S[o + 2], S[o + 6], t)]; };
