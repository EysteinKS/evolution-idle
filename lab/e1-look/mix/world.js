// One world, one light. The upper part of the screen is water, the lower part is paper, and `edge` says where one ends.
// Every piece is painted once (paint.js). Above the edge the light of its place falls on it and it may shine by itself;
// below the edge the same piece is watercolour and ink on the page. So nothing is ever drawn twice, and crossing the edge
// is all it takes for a living thing to become a drawing of itself.
import { N, grain, cloud, rng, WHITE } from './paint.js';

const VS = `#version 300 es
in vec2 p; in vec2 q; in vec2 l; uniform vec2 res; out vec2 uv; out vec2 lo;
void main(){ uv = q; lo = l; gl_Position = vec4(p.x/res.x*2.-1., 1.-p.y/res.y*2., 0., 1.); }`;

const COMMON = `
uniform sampler2D paper, noise, lights, net; uniform vec2 res; uniform float dpr, time;
uniform vec4 edge;   // height of the paper's edge, how ragged it is, how wet, -
uniform vec4 deep;   // depth at the top of the screen, span over the screen, night 0..1, how much the page is out of the water
uniform vec3 page;   // the light that falls on the page
vec2 here(){ return vec2(gl_FragCoord.x, res.y*dpr-gl_FragCoord.y)/dpr; }
/** Below zero: water. Above zero: this many pixels into the paper. */
float inland(vec2 q){ return q.y-edge.x + (texture(noise, vec2(q.x/520., .31+q.y/900.)).r-.5)*edge.y*2.2 + (texture(noise, q/vec2(130.,190.)+.2).g-.5)*edge.y*.9; }
/** What is left of the sun this far down. Red goes first, blue last. */
vec3 sun(float z){ return vec3(1.12,1.03,.84)*exp(-z*vec3(.74,.46,.44)); }
vec3 sea(float z){
  vec3 c = mix(vec3(.985,.975,.80), vec3(.74,.90,.70), smoothstep(0.,.12,z));
  c = mix(c, vec3(.36,.77,.675), smoothstep(.08,.42,z)); c = mix(c, vec3(.13,.58,.57), smoothstep(.36,.95,z)); c = mix(c, vec3(.055,.335,.365), smoothstep(.9,1.7,z));
  c = mix(c, vec3(.030,.185,.225), smoothstep(1.6,2.7,z)); c = mix(c, vec3(.020,.095,.150), smoothstep(2.6,4.2,z)); c = mix(c, vec3(.020,.040,.072), smoothstep(4.,6.2,z)); return mix(c, vec3(.014,.020,.036), smoothstep(6.,8.5,z)); }
float depthAt(vec2 q){ return deep.x + q.y/res.y*deep.y; }
/** The moving net of light under waves. */
float ripple(vec2 p){ float a = texture(net, p+vec2(time*.011,time*.007)).r, b = texture(net, p*.83+vec2(.37-time*.009,.11+time*.005)).r; return min(a,b)*2.6; }
vec3 glow(vec2 q){ return textureLod(lights, vec2(q.x,res.y-q.y)/res, 0.).rgb; }
/** Light on the page: what the place lets through, a net of sun, and whatever shines nearby. */
vec3 onPage(vec2 q, float e){ float w = (1.-deep.w), dn = clamp(e/(res.y-edge.x), 0., 1.); vec3 l = page*mix(1., 1.10-.20*dn, w*deep.z); l += sun(depthAt(q))*(ripple(q*.0052)-.42)*.15*w*smoothstep(2.6,.6,deep.x); return l + glow(vec2(q.x, mix(q.y, edge.x-4., .55)))*vec3(1.,.86,.70)*.9*w*(.25+.75*deep.z); }
`;
const HEAD = `#version 300 es
precision highp float; in vec2 uv; in vec2 lo; out vec4 o; uniform sampler2D tex, pencil, form;
${COMMON}
vec3 dens(vec3 c){ return -log(max(c*${WHITE}, .004)); }
vec4 lay(vec3 T, float cover, vec3 pp){ float keep = (1.-cover)*min(min(T.r,T.g),min(T.b,1.)); return vec4(pp*T-pp*keep, 1.-keep); }
`;
// the sheet itself: laid lines, fibres, foxing
const PAPER = HEAD + `
void main(){
  vec2 q = here();
  float g = texture(noise, q*dpr/512.).a-.5, a = texture(noise, q/900.+.13).r-.5, b = texture(noise, q/260.+.4).g-.5, f = texture(noise, vec2(q.x/90.,q.y/900.)+.7).b-.5, f2 = texture(noise, vec2(q.x/1100.,q.y/70.)).r-.5;
  vec3 c = vec3(.948,.922,.856);
  c *= 1. + a*.034 + b*.018 + g*.040 + f*.012 + f2*.010;
  c *= 1. + .0045*sin(q.y*2.6+a*3.) + .010*smoothstep(.9,1.,sin(q.x*.105+b*.5));
  vec2 e = min(q, res-q); float m = min(e.x,e.y+20.)+a*46.; c *= mix(vec3(.93,.895,.825), vec3(1.), smoothstep(-6.,46.,m));
  float s = texture(noise, q/330.+vec2(.31,.77)).r-.5, s2 = texture(noise, q/70.+vec2(.6,.2)).g-.5;
  c *= mix(vec3(1.), vec3(.955,.915,.84), smoothstep(.155,.3,s)*.55);
  c *= mix(vec3(1.), vec3(.85,.76,.62), smoothstep(.27,.36,s2)*smoothstep(-.02,.12,s)*.5);
  o = vec4(c, 1.);
}`;
const GROUND = HEAD + `
uniform vec4 floor_; // height of the sea floor above the edge, how much of it there is
vec3 water(vec2 q){
  float z = depthAt(q), y = q.y/res.y; vec2 p = (q-vec2(res.x*.5,0.))/res.x; vec3 c = sea(z), S = sun(z);
  float lit = exp(-z*.95);
  // beams, wide and slow, from a sun a little to the left
  vec2 d = p-vec2(-.18,-.34-deep.x*.5); float a = atan(d.x,d.y), far = length(d);
  float wide = texture(noise, vec2(a*.34+.1, .31+time*.0045)).r, fine = texture(noise, vec2(a*1.05-time*.004, .77)).g, shaft = smoothstep(.44,.80,wide*.62+fine*.38+.02);
  c += vec3(1.,.90,.58)*shaft*lit*.42*smoothstep(0.,.18,z)*exp(-far*.35);
  // the surface seen from below, running away towards the horizon
  float up = smoothstep(.17,.03,z); if (up > 0.) { float k = max(.205-z,.004), h = .10/(k+.02); vec2 w = vec2(p.x*h*.62, h*.9); float s = ripple(w); c = mix(c, mix(vec3(.62,.86,.70), vec3(1.03,1.01,.90), smoothstep(.25,1.05,s)), up*.75); }
  c += vec3(1.,.72,.34)*exp(-length((p-vec2(-.18,-.10-deep.x*1.4))*vec2(1.,1.25))*4.6)*.42;
  // slow clouds of murk, strongest in the middle
  float m = texture(noise, vec2(q.x/900.+time*.0016, q.y/620.-deep.x*.23)).r-.5, m2 = texture(noise, vec2(q.x/310.-time*.003, q.y/250.-deep.x*.5)).g-.5; float murk = smoothstep(.6,1.6,z)*smoothstep(6.5,3.,z)*1.25;
  c *= 1.+(m*1.3+m2*.5)*(.16+.50*murk);
  // hills far away, one behind the other
  if (floor_.y > 0.) for (int i=0;i<3;i++) { float k = float(i), hh = floor_.x-(66.-20.*k)*(.30+1.1*abs(texture(noise, vec2(q.x/(880.-150.*k)+k*.37, .2+k*.21)).r-.28))-18.+10.*k, in_ = smoothstep(-1.5,2.5+k,q.y-hh); vec3 hc = sea(z+(.35+.42*k)*mix(.24,1.,smoothstep(0.,1.4,deep.x)))*(.94-.05*k); c = mix(c, hc, in_*(.62+.12*k)*floor_.y); }
  // the living lights hang in the water like breath
  vec3 g = glow(q); c += g*(.05+.46*deep.z);
  return c;
}
void main(){
  vec2 q = here(); float e = inland(q); vec3 c = vec3(0.);
  if (e < 2.) c = water(q);
  if (e > -2.) {
    vec3 pp = texelFetch(paper, ivec2(gl_FragCoord.xy), 0).rgb; float g = texture(noise, q*dpr/512.).a-.5;
    // the paper drinks: a band of the water's own colour that ends in a dry, dark rim
    float w = edge.z, reach = w*(1.+(texture(noise, vec2(q.x/210.,.6)).b-.5)*1.5), in_ = smoothstep(reach+1.2, reach-1.2, e), rim = exp(-pow((e-reach)/1.5,2.)), inner = exp(-e/max(w*.55,.5));
    vec3 tint = clamp(sea(min(depthAt(q),3.4)), .035, 1.), D = -log(tint)*(in_*(.16+.50*inner)+rim*.30)*(1.+g*.9)*(1.+1.3*deep.z*(1.-deep.w));
    pp *= exp(-D); pp *= onPage(q, e);
    c = mix(c*(1.-.35*smoothstep(-9.,0.,e)*(1.-deep.w)), pp, smoothstep(-1.,1.,e));
  }
  float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233)))*43758.5453); o = vec4(c+(n-.5)*.012, 1.);
}`;
const PIECE = HEAD + `
uniform vec4 show, wet; uniform vec2 px; uniform float fade, ghost, press, bare; uniform vec3 lum, lamp; uniform vec4 body; // how solid it is in water, how wet it shines, how far away it is, how much light passes through
const vec3 BONE = vec3(.97,.93,.83);
vec4 alive(vec2 q){
  float z = depthAt(q), night = deep.z; vec4 p = texture(tex, uv), f = texture(form, uv); float C = p.a, a = clamp(max(C*body.x, f.b*.9*smoothstep(0.,.2,C+f.b)), 0., 1.);
  vec2 nl = f.xy*2.-1.; vec2 lx = dFdx(lo), ly = dFdy(lo); float il = 1./max(length(lx), 1e-4); vec2 n = vec2(dot(nl,lx), dot(nl,ly))*il; float nn = dot(n,n); if (nn > .97) n *= .985/sqrt(nn); vec3 Nn = vec3(n, sqrt(max(.02,1.-dot(n,n)))); float steep = 1.-Nn.z;
  vec3 T = min(p.rgb*${WHITE}, 1.), D = dens(p.rgb), alb = exp(-D*1.18), hue = exp(-D*2.1);
  alb = max(mix(vec3(dot(alb,vec3(.3,.5,.2))), alb, 1.42), 0.); vec3 S = sun(z*mix(.60,1.,smoothstep(2.4,4.5,z))), W = sea(z); S = mix(S, vec3(dot(S,vec3(.34,.42,.24)))*vec3(1.10,1.,.86), .62*smoothstep(.5,1.6,z)); float net_ = ripple(q*.0062+n*.06), up = Nn.y, wrap = clamp(dot(Nn, normalize(vec3(-.30,.80,.52)))*.62+.38, 0., 1.);
  vec3 c = alb*(S*(.40+.86*wrap*wrap)*(.80+.42*net_*smoothstep(-.2,.6,up+.25)) + W*.22 + .10*S);
  // light that went through gathers at the lower rim, in the colour of what it passed
  float cres = smoothstep(.05,.9,-up)*smoothstep(.04,.5,steep); c += hue*S*cres*(.35+1.1*body.w);
  c += S*pow(steep,2.4)*smoothstep(0.,.9,up)*.34;
  float sp = max(0., dot(Nn, normalize(vec3(-.26,.66,1.15)))); c += S*smoothstep(.955,.995,sp)*body.y*(.6+.6*net_);
  // what shines nearby falls on it, from the side it is on
  vec3 G = glow(q); vec2 st = vec2(9.,0.); vec3 one = vec3(.34); vec2 dir = vec2(dot(glow(q+st)-glow(q-st),one), dot(glow(q-st.yx)-glow(q+st.yx),one)); float gd = dot(dir,dir); dir = gd > 1e-7 ? dir/sqrt(gd) : vec2(0.);
  c += alb*G*(.30+.70*night)*(.55+1.05*max(0.,dot(n,dir))+.25*Nn.z);
  // in the dark the ink line turns to light, and the skin keeps a last glimmer at its rims
  float live = f.a, dark = night; vec3 self = lum;
  c = mix(c, c*.55+self*(.30+.35*live), f.b*dark*.80); c += self*(hue*.6+.4)*(pow(steep,1.5)*.20+.022+.10*max(0.,body.w-.5))*dark*C;
  c += (lamp*.85+vec3(.15,.13,.10)*live)*live*(.10+.95*dark)*(.92+.08*sin(time*1.7+q.x*.05));
  // set off: a front of light runs through it
  if (wet.w > .003) { float rag = (texture(noise, lo/170.).r-.5)*26., s = length(lo-wet.yz)+rag, in_ = smoothstep(5.,-26.,s-wet.x), rim = exp(-pow((s-wet.x)/7.,2.)); c += self*wet.w*(in_*(.16+.40*f.b)+rim*(.55+.6*f.b))*(.55+.75*dark)+lamp*live*wet.w*in_*.6*(.55+.75*dark)+alb*wet.w*in_*.26; }
  c = mix(c, W, body.z);
  return vec4(c, 1.)*a;
}
vec4 penInWater(vec4 k){ float a = clamp((1.-min(min(k.r,k.g),k.b)*${WHITE})*1.7, 0., 1.); vec3 c = mix(vec3(.03,.17,.19), BONE*.80, smoothstep(.12,.5,deep.z+smoothstep(.55,1.3,deep.x)*.8)); return vec4(c,1.)*a*.92; }
vec4 drawn(vec2 q, float e){
  vec3 pp = texelFetch(paper, ivec2(gl_FragCoord.xy), 0).rgb*onPage(q, e); vec4 p; vec3 D; float C; bool damp = wet.w > .003;
  if (!damp) { p = texture(tex, uv); D = press == 1. ? vec3(0.) : dens(p.rgb); return lay(press == 1. ? p.rgb*${WHITE} : exp(-D*press), p.a*(1.-bare), pp); }
  vec3 n = texture(noise, lo/190.).rgb-.5; float rag = n.r*64.+n.g*10., d = length(lo-wet.yz)+rag, soak = wet.w*smoothstep(4.,-16.,d-wet.x), rim = wet.w*exp(-pow((d-wet.x)/2.6,2.));
  vec2 u = uv + (texture(noise, lo/90.+time*.02).gb-.5)*soak*px*11.;
  p = texture(tex, u); D = dens(p.rgb); C = p.a; bool thin = px.y/px.x < .3; vec4 h = textureLod(tex, u, thin ? 2.2 : 4.4); h.a *= thin ? smoothstep(0.,.5,p.a) : 1.; if (thin) h.rgb = mix(vec3(1.)/${WHITE}, h.rgb, smoothstep(0.,.5,p.a)); vec2 b = min(uv,1.-uv); vec3 H = dens(h.rgb)*smoothstep(0.,.16,min(b.x*(px.y/px.x>.3?1.:8.),b.y)); D = D*(1.+soak*.22) + H*(soak*.42+rim*1.25*smoothstep(0.02,.3,h.a));
  return lay(exp(-D*press), C*(1.-bare), pp);
}
void main(){
  vec2 q = here(); float e = inland(q), m = smoothstep(-1.,1.,e); vec4 A = vec4(0.), B = vec4(0.);
  bool only = body.x < 0., half_ = show.x < 900.; vec4 k = half_ || only ? texture(pencil, uv) : vec4(1.);
  float w = 1.; if (half_) { vec2 n = texture(noise, lo/190.).rg-.5; float s = length(lo-show.yz)+(n.r*64.+n.g*10.)*.8; w = smoothstep(2.,-3.,s-show.x); }
  if (m < 1.) { A = only ? penInWater(k)*ghost : alive(q); if (half_ && !only) A = mix(penInWater(k)*ghost, A, w); }
  if (m > 0.) { vec3 pp = texelFetch(paper, ivec2(gl_FragCoord.xy), 0).rgb*onPage(q, e); if (only) B = lay(k.rgb*${WHITE}, k.a*(1.-bare), pp)*ghost; else { B = drawn(q, e); if (half_) B = mix(lay(k.rgb*${WHITE}, k.a*ghost, pp), B, w); } }
  o = mix(A, B, m)*fade;
}`;
// what is passed on: in water a running light, on paper a wet stroke of colour that dries behind its head
const RUN = HEAD + `
uniform vec3 ca, cb, la, lb; uniform vec4 run; // head, dry length, half width, strength
void main(){
  vec2 q = here(); float e = inland(q), land = smoothstep(-1.,1.,e);
  float u = lo.x, v = abs(lo.y), age = (run.x-u)/run.y; vec3 n = texture(noise, q/150.).rgb-.5; float g = texture(noise, gl_FragCoord.xy/512.).a-.5, t = clamp(u/max(run.x,1.),0.,1.);
  float pool = exp(-pow((run.x-u-7.)/9.,2.)), w = run.z*(.62+.5*pool+n.r*.9)*smoothstep(-1.,10.,u), cap = u > run.x-w ? sqrt(max(0.,1.-pow((u-run.x+w)/w,2.))) : 1.; w *= cap;
  float s = w-v+n.g*5., in_ = smoothstep(-.4,1.,s), rim = exp(-pow((s-1.1)/1.1,2.)), dry = pow(max(0.,1.-age),1.4)*step(u,run.x+2.);
  vec3 pp = texelFetch(paper, ivec2(gl_FragCoord.xy), 0).rgb*onPage(q, e), D = mix(ca,cb,t)*in_*dry*run.w*(.42+rim*.8+pool*.55+n.b*.5)*(1.+g*1.1); vec4 B = lay(exp(-max(D,0.)), 0., pp);
  float W = run.z*(.40+.34*pool)*cap*smoothstep(-1.,12.,u), core = exp(-pow(v/max(W*.52,.3),2.)), halo = exp(-pow(v/max(W*1.5,.3),2.)), beads = .72+.28*sin((u-run.x)*.55); vec3 L = mix(la,lb,t);
  float k = min(1.,run.w)*dry*step(u,run.x+3.); vec3 light = L*halo*.34+(L*.55+.45)*core*(.45+.75*pool)*beads; float day = 1.-deep.z;
  vec4 A = vec4(light*k*(.75+.25*deep.z), clamp(core*.55*day*k,0.,1.)*.6); // by day it needs some body, by night it is only light
  A.rgb = mix(A.rgb, A.rgb+L*.10*core*k, day);
  o = mix(A, B, land);
}`;
const LIGHT = `#version 300 es
in vec2 c; in vec4 at; in vec3 tone; uniform vec2 res; out vec2 v; out vec3 t; void main(){ v = c; t = tone; vec2 p = at.xy+c*at.z; gl_Position = vec4(p.x/res.x*2.-1., 1.-p.y/res.y*2., 0., 1.); }`;
const LIGHTF = `#version 300 es
precision highp float; in vec2 v; in vec3 t; uniform float gain; out vec4 o; void main(){ float d = dot(v,v); if (d > 1.) discard; float f = 1.-d; o = vec4(t*(f*f*(.45/(1.+d*14.)+.55*f))*gain, 1.); }`;
const MOTE = `#version 300 es
in vec4 s; uniform vec2 res; uniform float dpr, time; uniform vec4 deep, edge; out vec4 k;
void main(){ float near = .35+.65*s.z; vec2 p = vec2(fract(s.x+sin(time*.11*near+s.w*6.3)*.018+time*.0016*near), fract(s.y-time*.0035*near-deep.x*.42*near));
  float tw = pow(.5+.5*sin(time*(.5+s.w)+s.x*40.),3.); k = vec4(s.w, tw, near, smoothstep(edge.x+6., edge.x-14., p.y*res.y)*smoothstep(0.,.06,p.y));
  gl_Position = vec4(p.x*2.-1., 1.-p.y*2., 0., 1.); gl_PointSize = dpr*(1.6+5.2*near*near*s.w+deep.z*3.); }`;
const MOTEF = `#version 300 es
precision highp float; in vec4 k; uniform vec4 deep; out vec4 o;
void main(){ float d = length(gl_PointCoord-.5)*2., soft = smoothstep(1.,.2,d), core = exp(-d*d*9.); vec3 day = vec3(1.,.98,.86)*soft*.30*(1.-deep.z)*(.3+.7*k.z);
  vec3 bio = mix(vec3(.30,.95,.78), vec3(1.,.70,.36), step(.8,k.x)); vec3 night = bio*(core*1.1+soft*.13)*(.10+.90*k.y)*deep.z*(.35+.65*k.z); o = vec4((day+night)*k.w, max(day.g*.5,0.)*k.w); }`;

export class World {
  constructor(canvas) {
    this.cv = canvas; const g = (this.g = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' })); if (!g) throw new Error('no webgl2');
    this.half = !!g.getExtension('EXT_color_buffer_float') || !!g.getExtension('EXT_color_buffer_half_float'); this.init();
  }
  init() {
    const g = this.g, make = (vs, fs, names = ['p', 'q', 'l']) => {
      const pr = g.createProgram(); for (const [k, src] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]]) { const s = g.createShader(k); g.shaderSource(s, src); g.compileShader(s); g.attachShader(pr, s); }
      names.forEach((n, i) => g.bindAttribLocation(pr, i, n)); g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(pr) + g.getAttachedShaders(pr).map((s) => g.getShaderInfoLog(s)).join());
      const u = {}; for (let i = 0, n = g.getProgramParameter(pr, g.ACTIVE_UNIFORMS); i < n; i++) { const a = g.getActiveUniform(pr, i); u[a.name] = g.getUniformLocation(pr, a.name); }
      g.useProgram(pr); ['tex', 'pencil', 'paper', 'noise', 'form', 'lights', 'net'].forEach((n, i) => u[n] && g.uniform1i(u[n], i)); return { pr, u };
    };
    this.pp = make(VS, PAPER); this.gr = make(VS, GROUND); this.pc = make(VS, PIECE); this.rn = make(VS, RUN); this.lt = make(LIGHT, LIGHTF, ['c', 'at', 'tone']); this.mt = make(MOTE, MOTEF, ['s']); this.all = [this.pp, this.gr, this.pc, this.rn, this.lt, this.mt];
    // three vertex layouts: pieces, lights, motes
    this.va = g.createVertexArray(); g.bindVertexArray(this.va); this.vb = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, this.vb); [0, 1, 2].forEach((i) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, 2, g.FLOAT, false, 24, i * 8); });
    this.la = g.createVertexArray(); g.bindVertexArray(this.la); const cb = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, cb); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    this.lb = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, this.lb); g.enableVertexAttribArray(1); g.vertexAttribPointer(1, 4, g.FLOAT, false, 28, 0); g.vertexAttribDivisor(1, 1); g.enableVertexAttribArray(2); g.vertexAttribPointer(2, 3, g.FLOAT, false, 28, 16); g.vertexAttribDivisor(2, 1);
    this.ma = g.createVertexArray(); g.bindVertexArray(this.ma); const r = rng(5), m = new Float32Array(4 * 110).map(() => r()); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, m, g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 4, g.FLOAT, false, 0, 0);
    g.bindVertexArray(this.va); g.bindBuffer(g.ARRAY_BUFFER, this.vb);
    this.ib = {}; this.vx = new Float32Array(6 * 2048); this.lx = new Float32Array(7 * 48); this.nl = 0;
    const d = new Uint8Array(N * N * 4), at = (x, y) => cloud[(y & (N - 1)) * N + (x & (N - 1))]; for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) { d[i * 4] = 128 + at(x, y) * 105; d[i * 4 + 1] = 128 + at(x + 190, y + 77) * 105; d[i * 4 + 2] = 128 + at(x + 63, y + 301) * 105; d[i * 4 + 3] = 128 + grain[i] * 62; }
    this.noise = this.upload(d, N, N, true); this.net = this.upload(caustics(), 256, 256, true); for (const [i, t] of [[3, this.noise], [6, this.net]]) { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); } g.activeTexture(g.TEXTURE0);
    g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); this.paper = this.lm = null; this.used = this.bound = null;
  }
  upload(data, w, h, repeat) {
    const g = this.g, t = g.createTexture(); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, data);
    g.generateMipmap(g.TEXTURE_2D); const wrap = repeat ? g.REPEAT : g.CLAMP_TO_EDGE; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, wrap); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, wrap); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); this.bound = null; return t;
  }
  /** A painted plate becomes a piece that can be drawn: its paint, and its form if it has one. */
  piece(d) { return { tex: this.upload(d.data, d.w, d.h), form: d.form && this.upload(d.form, d.w, d.h), box: d.box, w: d.w, h: d.h }; }
  drop(p) { if (p) { this.g.deleteTexture(p.tex); p.form && this.g.deleteTexture(p.form); } this.bound = null; }
  target(w, h, fmt) { const g = this.g, t = g.createTexture(), f = g.createFramebuffer(); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, 1, fmt, w, h); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); this.bound = null; return { t, f, w, h }; }
  size(w, h, dpr) {
    const g = this.g, W = Math.round(w * dpr), H = Math.round(h * dpr); if (this.w === w && this.h === h && this.dpr === dpr && this.paper) return; Object.assign(this, { w, h, dpr }); this.cv.width = W; this.cv.height = H;
    for (const p of this.all) { g.useProgram(p.pr); g.uniform2f(p.u.res, w, h); if (p.u.dpr) g.uniform1f(p.u.dpr, dpr); } this.used = null;
    for (const t of [this.paper, this.lm]) if (t) { g.deleteTexture(t.t); g.deleteFramebuffer(t.f); }
    g.activeTexture(g.TEXTURE0); this.paper = this.target(W, H, g.RGBA8); g.viewport(0, 0, W, H); g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, null); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, null); g.disable(g.BLEND); this.use(this.pp); this.quad(0, 0, w, h); g.enable(g.BLEND);
    this.lm = this.target(Math.ceil(w / 6), Math.ceil(h / 6), this.half ? g.RGBA16F : g.RGBA8); if (g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE) { this.half = false; this.lm = this.target(Math.ceil(w / 6), Math.ceil(h / 6), g.RGBA8); }
    g.bindFramebuffer(g.FRAMEBUFFER, null); g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, this.paper.t); g.activeTexture(g.TEXTURE0);
  }
  use(p) { if (this.used !== p) { this.g.useProgram(p.pr); this.used = p; } return p.u; }
  bind(t) { if (this.bound !== t) { this.g.bindTexture(this.g.TEXTURE_2D, t); this.bound = t; } }
  unit(i, t) { const g = this.g; g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); g.activeTexture(g.TEXTURE0); }
  quad(x, y, w, h) { const g = this.g, v = this.vx; v.set([x, y, 0, 0, 0, 0, x + w, y, 1, 0, 0, 0, x, y + h, 0, 1, 0, 0, x + w, y + h, 1, 1, 0, 0]); g.bufferData(g.ARRAY_BUFFER, v.subarray(0, 24), g.STREAM_DRAW); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); }
  /** A light at x, y that reaches r pixels far. Collected first, because everything drawn afterwards is lit by it. */
  light(x, y, r, tone, k = 1) { if (this.nl >= 48 || k <= 0.003) return; const o = this.nl++ * 7, l = this.lx; l[o] = x; l[o + 1] = y; l[o + 2] = r; l[o + 3] = 0; l[o + 4] = tone[0] * k; l[o + 5] = tone[1] * k; l[o + 6] = tone[2] * k; }
  /** Everything about the place that all pieces share, then the lights, then water and paper. */
  begin(time, { edge, ragged, wet, z, span, night, dry, page, floor }) {
    const g = this.g; this.time = time;
    g.bindFramebuffer(g.FRAMEBUFFER, this.lm.f); g.viewport(0, 0, this.lm.w, this.lm.h); g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT); if (this.nl) { this.unit(5, null); const u = this.use(this.lt); g.uniform1f(u.gain, 1); g.blendFunc(g.ONE, g.ONE); g.bindVertexArray(this.la); g.bindBuffer(g.ARRAY_BUFFER, this.lb); g.bufferData(g.ARRAY_BUFFER, this.lx.subarray(0, this.nl * 7), g.STREAM_DRAW); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, this.nl); g.bindVertexArray(this.va); g.bindBuffer(g.ARRAY_BUFFER, this.vb); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); this.nl = 0; }
    g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, this.cv.width, this.cv.height); this.unit(5, this.lm.t);
    for (const p of [this.gr, this.pc, this.rn, this.mt]) { const u = this.use(p); u.time && g.uniform1f(u.time, time); u.edge && g.uniform4f(u.edge, edge, ragged, wet, 0); g.uniform4f(u.deep, z, span, night, dry); u.page && g.uniform3f(u.page, ...page); }
    const u = this.use(this.gr); g.uniform4f(u.floor_, floor[0], floor[1], 0, 0); this.quad(0, 0, this.w, this.h); this.wetEdge = edge;
  }
  motes(n = 110) { const g = this.g; this.use(this.mt); g.bindVertexArray(this.ma); g.drawArrays(g.POINTS, 0, n); g.bindVertexArray(this.va); g.bindBuffer(g.ARRAY_BUFFER, this.vb); }
  grid(nx, ny) {
    const k = nx * 100 + ny, g = this.g; let b = this.ib[k]; if (!b) { const a = []; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const i = y * (nx + 1) + x; a.push(i, i + 1, i + nx + 1, i + 1, i + nx + 2, i + nx + 1); } b = this.ib[k] = { b: g.createBuffer(), n: a.length }; g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, b.b); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(a), g.STATIC_DRAW); } else g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, b.b);
    g.drawElements(g.TRIANGLES, b.n, g.UNSIGNED_SHORT, 0);
  }
  /** Draw one piece. warp(x, y, out) maps drawing units to the screen. */
  draw(piece, warp, { nx = 1, ny = 1, pencil = null, show = 999, from = [0, 0], wet = 0, front = 0, at = [0, 0], fade = 1, ghost = 1, press = 1, bare = 0, lum = [0.9, 0.8, 0.6], lamp = lum, solid = 1, shine = 0.5, far = 0, clear = 0.4 } = {}) {
    const main = piece || pencil; if (!main || fade <= 0.002) return; const g = this.g, u = this.use(this.pc), [x0, y0, x1, y1] = main.box, v = this.vx, o = [0, 0]; let k = 0;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const a = i / nx, b = j / ny, x = x0 + (x1 - x0) * a, y = y0 + (y1 - y0) * b; warp(x, y, o); v[k++] = o[0]; v[k++] = o[1]; v[k++] = a; v[k++] = b; v[k++] = x; v[k++] = y; }
    g.bufferData(g.ARRAY_BUFFER, v.subarray(0, k), g.STREAM_DRAW);
    if (pencil && (show < 900 || !piece)) this.unit(1, pencil.tex); if (piece) { if (piece.form) this.unit(4, piece.form); this.bind(piece.tex); }
    g.uniform4f(u.show, piece && pencil ? show : 999, from[0], from[1], 0); g.uniform4f(u.wet, front, at[0], at[1], wet); g.uniform2f(u.px, 1 / (x1 - x0), 1 / (y1 - y0)); g.uniform1f(u.fade, fade); g.uniform1f(u.ghost, ghost); g.uniform1f(u.press, press); g.uniform1f(u.bare, bare); g.uniform3f(u.lum, lum[0], lum[1], lum[2]); g.uniform3f(u.lamp, lamp[0], lamp[1], lamp[2]); g.uniform4f(u.body, piece ? solid : -1, shine, far, clear); this.grid(nx, ny);
  }
  /** Something passed on along a path of points: light in the water, wet colour on the page. */
  run(pts, a, b, la, lb, { head, dry = 160, width = 8, k = 1 }) {
    const g = this.g, u = this.use(this.rn), v = this.vx, n = pts.length, W = width * 2.1; let L = 0, m = 0;
    for (let i = 0; i < n; i++) { const p = pts[Math.max(0, i - 1)], q = pts[Math.min(n - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l; if (i) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); for (const s of [-1, 1]) { v[m++] = pts[i][0] + nx * W * s; v[m++] = pts[i][1] + ny * W * s; v[m++] = 0; v[m++] = 0; v[m++] = L; v[m++] = W * s; } }
    g.bufferData(g.ARRAY_BUFFER, v.subarray(0, m), g.STREAM_DRAW); g.uniform3f(u.ca, ...a.d); g.uniform3f(u.cb, ...b.d); g.uniform3f(u.la, ...la); g.uniform3f(u.lb, ...lb); g.uniform4f(u.run, head, dry, width, k); g.drawArrays(g.TRIANGLE_STRIP, 0, n * 2);
  }
}
/** One tile of the net that waves cast on whatever lies below: a few sine waves bend a quarter of a million rays. */
function caustics() {
  const S = 256, n = 512, sum = new Float32Array(S * S), W = [[1, 2, 0.0125, 0], [-2, 1, 0.0118, 1.7], [2, 2, 0.007, 4.1], [3, -1, 0.0058, 2.2], [-1, -3, 0.006, 5.2], [4, 1, 0.003, 0.6], [-3, 4, 0.0022, 3.3], [1, -5, 0.0019, 2.9]], T = Math.PI * 2;
  const tab = W.map(([kx, ky, a, f]) => Float32Array.from({ length: n }, (_, i) => a * Math.cos((T * i) / n + f)));
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let gx = 0, gy = 0; for (let w = 0; w < 8; w++) { const c = tab[w][(W[w][0] * x + W[w][1] * y) & (n - 1)]; gx += W[w][0] * c; gy += W[w][1] * c; } const X = ((x / n - gx * 0.62) * S + S * 4) % S, Y = ((y / n - gy * 0.62) * S + S * 4) % S, i = X | 0, j = Y | 0, u = X - i, v = Y - j, a = j * S, b = ((j + 1) & (S - 1)) * S, i2 = (i + 1) & (S - 1); sum[a + i] += (1 - u) * (1 - v); sum[a + i2] += u * (1 - v); sum[b + i] += (1 - u) * v; sum[b + i2] += u * v; }
  const d = new Uint8Array(S * S * 4); for (let i = 0; i < sum.length; i++) { const v = Math.min(255, (sum[i] / 4) * 52); d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255; } return d;
}
