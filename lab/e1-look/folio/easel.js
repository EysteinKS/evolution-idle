// Puts the painted pieces on the paper, frame by frame. Pieces are bent as small meshes; wetness, blooms and
// drying washes happen in the shader, on top of the density each piece was painted with.
import { N, grain, cloud, WHITE } from './paint.js';

const VS = `#version 300 es
in vec2 p; in vec2 q; in vec2 l; uniform vec2 res; out vec2 uv; out vec2 lo;
void main(){ uv = q; lo = l; gl_Position = vec4(p.x/res.x*2.-1., 1.-p.y/res.y*2., 0., 1.); }`;
const HEAD = `#version 300 es
precision highp float; in vec2 uv; in vec2 lo; out vec4 o; uniform sampler2D tex, pencil, paper, noise; uniform vec2 res; uniform float dpr, time;
vec3 dens(vec3 c){ return -log(max(c*${WHITE}, .004)); }
vec4 lay(vec3 T, float cover){ vec3 pp = texelFetch(paper, ivec2(gl_FragCoord.xy), 0).rgb; float keep = (1.-cover)*min(min(T.r,T.g),min(T.b,1.)); return vec4(pp*T-pp*keep, 1.-keep); }
`;
// The sheet itself: laid lines, fibres, foxing, a tide mark, a darker margin where thumbs have been.
const PAPER = HEAD + `
void main(){
  vec2 q = vec2(gl_FragCoord.x, res.y*dpr-gl_FragCoord.y)/dpr;
  float g = texture(noise, q*dpr/512.).a-.5, a = texture(noise, q/900.+.13).r-.5, b = texture(noise, q/260.+.4).g-.5, f = texture(noise, vec2(q.x/90.,q.y/900.)+.7).b-.5, f2 = texture(noise, vec2(q.x/1100.,q.y/70.)).r-.5;
  vec3 c = vec3(.945,.921,.862);
  c *= 1. + a*.030 + b*.014 + g*.030 + f*.010 + f2*.008;
  c *= 1. + .0045*sin(q.y*2.6+a*3.) + .010*smoothstep(.9,1.,sin(q.x*.105+b*.5));
  vec2 e = min(q, res-q); float m = min(e.x,e.y)+a*46.; c *= mix(vec3(.945,.915,.855), vec3(1.), smoothstep(-6.,42.,m));
  float s = texture(noise, q/330.+vec2(.31,.77)).r-.5, s2 = texture(noise, q/70.+vec2(.6,.2)).g-.5;
  c *= mix(vec3(1.), vec3(.955,.915,.84), smoothstep(.155,.3,s)*.55);
  c *= mix(vec3(1.), vec3(.85,.76,.62), smoothstep(.27,.36,s2)*smoothstep(-.02,.12,s)*.5);
  float td = length((q-vec2(res.x*1.02,res.y*.40))*vec2(1.,.8)) + b*46. + a*60.; c *= 1. - .035*exp(-pow((td-92.)/2.2,2.)) - .012*smoothstep(94.,80.,td);
  o = vec4(c, 1.);
}`;
const PAINT = HEAD + `
uniform vec4 show, wet; uniform vec2 px; uniform float fade, ghost, press, bare;
void main(){
  vec4 p; vec3 D; float C; bool damp = wet.w > .003, half_ = show.x < 900.;
  if (!damp && !half_) { p = texture(tex, uv); D = press == 1. ? vec3(0.) : dens(p.rgb); C = p.a*(1.-bare); o = lay(press == 1. ? p.rgb*1.15 : exp(-D*press), C)*fade; return; }
  vec3 n = texture(noise, lo/190.).rgb-.5; float rag = n.r*64.+n.g*10.;
  float d = length(lo-wet.yz)+rag, soak = wet.w*smoothstep(4.,-16.,d-wet.x), rim = wet.w*exp(-pow((d-wet.x)/2.6,2.));
  vec2 u = uv + (texture(noise, lo/90.+time*.02).gb-.5)*soak*px*11.;
  p = texture(tex, u); D = dens(p.rgb); C = p.a;
  if (damp) { vec4 h = textureLod(tex, u, 4.4); vec2 b = min(uv,1.-uv); vec3 H = dens(h.rgb)*smoothstep(0.,.16,min(b.x*(px.y/px.x>.3?1.:8.),b.y)); D = D*(1.+soak*.22) + H*(soak*.42+rim*1.25*smoothstep(0.02,.3,h.a)); }
  if (half_) { float s = length(lo-show.yz)+rag*.8, w = smoothstep(2.,-3.,s-show.x), r = exp(-pow((s-show.x+4.)/3.,2.)); vec4 k = texture(pencil, uv); D = mix(dens(k.rgb), D*(1.+r*.7), w); C = mix(k.a*ghost, C, w); }
  o = lay(exp(-D*press), C*(1.-bare))*fade;
}`;
const WASH = HEAD + `
uniform vec3 ca, cb; uniform vec4 run; // head, dry length, half width, strength
void main(){
  float u = lo.x, v = abs(lo.y), age = (run.x-u)/run.y; vec3 n = texture(noise, gl_FragCoord.xy/dpr/150.).rgb-.5; float g = texture(noise, gl_FragCoord.xy/512.).a-.5;
  float pool = exp(-pow((run.x-u-7.)/9.,2.)), w = run.z*(.62+.5*pool+n.r*.9)*smoothstep(-1.,10.,u);
  float cap = u > run.x-w ? sqrt(max(0.,1.-pow((u-run.x+w)/w,2.))) : 1.; w *= cap;
  float e = w-v+n.g*5., in_ = smoothstep(-.4,1.,e), rim = exp(-pow((e-1.1)/1.1,2.));
  float dry = pow(max(0.,1.-age),1.4)*step(u,run.x+2.);
  vec3 D = mix(ca,cb,clamp(u/max(run.x,1.),0.,1.))*in_*dry*run.w*(.42+rim*.8+pool*.55+n.b*.5)*(1.+g*1.1);
  o = lay(exp(-max(D,0.)), 0.);
}`;
const INK = HEAD + `uniform float fade; void main(){ vec4 c = texture(tex, uv); float g = texture(noise, gl_FragCoord.xy/512.).a-.5; o = c*fade*(.94+g*.5); }`;

export class Easel {
  constructor(canvas) {
    this.cv = canvas; const g = (this.g = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' })); if (!g) throw new Error('no webgl2');
    this.textures = new Set(); this.init();
  }
  init() {
    const g = this.g, make = (fs) => {
      const pr = g.createProgram(); for (const [k, src] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, fs]]) { const s = g.createShader(k); g.shaderSource(s, src); g.compileShader(s); g.attachShader(pr, s); }
      ['p', 'q', 'l'].forEach((n, i) => g.bindAttribLocation(pr, i, n)); g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(pr) + g.getAttachedShaders(pr).map((s) => g.getShaderInfoLog(s)).join());
      const u = {}; for (let i = 0, n = g.getProgramParameter(pr, g.ACTIVE_UNIFORMS); i < n; i++) { const a = g.getActiveUniform(pr, i); u[a.name] = g.getUniformLocation(pr, a.name); }
      g.useProgram(pr); ['tex', 'pencil', 'paper', 'noise'].forEach((n, i) => u[n] && g.uniform1i(u[n], i)); return { pr, u };
    };
    this.pp = make(PAPER); this.pt = make(PAINT); this.ws = make(WASH); this.ik = make(INK); this.cp = make(HEAD + 'void main(){ o = texelFetch(paper, ivec2(gl_FragCoord.xy), 0); }');
    this.vb = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, this.vb); [0, 1, 2].forEach((i) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, 2, g.FLOAT, false, 24, i * 8); });
    this.ib = {}; this.vx = new Float32Array(6 * 2048);
    const d = new Uint8Array(N * N * 4), at = (x, y) => cloud[(y & (N - 1)) * N + (x & (N - 1))]; for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) { d[i * 4] = 128 + at(x, y) * 105; d[i * 4 + 1] = 128 + at(x + 190, y + 77) * 105; d[i * 4 + 2] = 128 + at(x + 63, y + 301) * 105; d[i * 4 + 3] = 128 + grain[i] * 62; }
    this.noise = this.upload(d, N, N, true); g.activeTexture(g.TEXTURE3); g.bindTexture(g.TEXTURE_2D, this.noise); g.activeTexture(g.TEXTURE0);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); this.paper = null; this.used = null;
  }
  upload(data, w, h, repeat) {
    const g = this.g, t = g.createTexture(); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, data instanceof Uint8Array ? 0 : 1);
    if (data instanceof Uint8Array) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, data); else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, data);
    g.generateMipmap(g.TEXTURE_2D); const wrap = repeat ? g.REPEAT : g.CLAMP_TO_EDGE; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, wrap); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, wrap); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); this.bound = null; return t;
  }
  /** A painted plate becomes a piece that can be drawn. */
  piece(d) { return { tex: this.upload(d.data, d.w, d.h), box: d.box, w: d.w, h: d.h }; }
  drop(p) { if (p) this.g.deleteTexture(p.tex); this.bound = null; }
  size(w, h, dpr) {
    const g = this.g, W = Math.round(w * dpr), H = Math.round(h * dpr); if (this.w === w && this.h === h && this.paper) return; Object.assign(this, { w, h, dpr }); this.cv.width = W; this.cv.height = H; g.viewport(0, 0, W, H);
    for (const p of [this.pp, this.pt, this.ws, this.ik, this.cp]) { g.useProgram(p.pr); g.uniform2f(p.u.res, w, h); if (p.u.dpr) g.uniform1f(p.u.dpr, dpr); } this.used = null;
    if (this.paper) g.deleteTexture(this.paper); this.paper = g.createTexture(); g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, this.paper); g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA8, W, H); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.NEAREST);
    const f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.paper, 0); g.bindTexture(g.TEXTURE_2D, null); this.use(this.pp); this.quad(0, 0, w, h);
    g.bindFramebuffer(g.FRAMEBUFFER, null); g.bindTexture(g.TEXTURE_2D, this.paper); g.activeTexture(g.TEXTURE0); g.deleteFramebuffer(f);
  }
  use(p) { if (this.used !== p) { this.g.useProgram(p.pr); this.used = p; } return p.u; }
  bind(t) { if (this.bound !== t) { this.g.bindTexture(this.g.TEXTURE_2D, t); this.bound = t; } }
  quad(x, y, w, h) { const g = this.g, v = this.vx; v.set([x, y, 0, 0, 0, 0, x + w, y, 1, 0, 0, 0, x, y + h, 0, 1, 0, 0, x + w, y + h, 1, 1, 0, 0]); g.bufferData(g.ARRAY_BUFFER, v.subarray(0, 24), g.STREAM_DRAW); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); }
begin(time) { this.time = time; this.use(this.cp); this.quad(0, 0, this.w, this.h); }
  grid(nx, ny) {
    const k = nx * 100 + ny, g = this.g; let b = this.ib[k]; if (!b) { const a = []; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const i = y * (nx + 1) + x; a.push(i, i + 1, i + nx + 1, i + 1, i + nx + 2, i + nx + 1); } b = this.ib[k] = { b: g.createBuffer(), n: a.length }; g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, b.b); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(a), g.STATIC_DRAW); } else g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, b.b);
    g.drawElements(g.TRIANGLES, b.n, g.UNSIGNED_SHORT, 0);
  }
  /** Lay one piece on the sheet. warp(x, y, out) maps drawing units to the screen. */
  draw(piece, warp, { nx = 1, ny = 1, pencil = null, show = 999, from = [0, 0], wet = 0, front = 0, at = [0, 0], fade = 1, ghost = 1, press = 1, bare = 0 } = {}) {
    if (!piece || fade <= 0.002) return; const g = this.g, u = this.use(this.pt), [x0, y0, x1, y1] = piece.box, v = this.vx, o = [0, 0]; let k = 0;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const a = i / nx, b = j / ny, x = x0 + (x1 - x0) * a, y = y0 + (y1 - y0) * b; warp(x, y, o); v[k++] = o[0]; v[k++] = o[1]; v[k++] = a; v[k++] = b; v[k++] = x; v[k++] = y; }
    g.bufferData(g.ARRAY_BUFFER, v.subarray(0, k), g.STREAM_DRAW);
    if (pencil && show < 900) { g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, pencil.tex); g.activeTexture(g.TEXTURE0); }
    this.bind(piece.tex); g.uniform4f(u.show, pencil ? show : 999, from[0], from[1], 0); g.uniform4f(u.wet, front, at[0], at[1], wet); g.uniform2f(u.px, 1 / (x1 - x0), 1 / (y1 - y0)); g.uniform1f(u.fade, fade); g.uniform1f(u.ghost, ghost); g.uniform1f(u.press, press); g.uniform1f(u.bare, bare); g.uniform1f(u.time, this.time); this.grid(nx, ny);
  }
  /** A brushstroke of wet wash along a path of points, drying behind its head. */
  wash(pts, a, b, { head, dry = 160, width = 8, k = 1 }) {
    const g = this.g, u = this.use(this.ws), v = this.vx, n = pts.length, W = width * 2.1; let L = 0, m = 0;
    for (let i = 0; i < n; i++) { const p = pts[Math.max(0, i - 1)], q = pts[Math.min(n - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l; if (i) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); for (const s of [-1, 1]) { v[m++] = pts[i][0] + nx * W * s; v[m++] = pts[i][1] + ny * W * s; v[m++] = 0; v[m++] = 0; v[m++] = L; v[m++] = W * s; } }
    g.bufferData(g.ARRAY_BUFFER, v.subarray(0, m), g.STREAM_DRAW); g.uniform3f(u.ca, ...a.d); g.uniform3f(u.cb, ...b.d); g.uniform4f(u.run, head, dry, width, k); g.drawArrays(g.TRIANGLE_STRIP, 0, n * 2);
  }
  ink(tex, x, y, w, h, fade = 1) { const u = this.use(this.ik); this.bind(tex); this.g.uniform1f(u.fade, fade); this.quad(x, y, w, h); }
}
