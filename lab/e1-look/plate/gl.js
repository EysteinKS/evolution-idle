// The engraving press. Every shape on the plate is a triangle mesh that carries its own hatching directions and a
// rough surface normal; the shader turns light and shadow into ink lines of varying width and lays the tint on top.
// All motion happens in the vertex shader through "bones", so a frame costs the script only a few hundred numbers.

export const MAX_BONES = 256;
export const INK = [18, 20, 28], PAPER = [241, 245, 246], WHITE = [250, 252, 252];

const SHARED = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uTime, uDpr;
uniform vec4 uBody;          // the cell: centre x, y, radius, exists
uniform vec4 uHarm[3];       // its outline: (cos, sin) pairs for harmonics 2..4, then the mouth: angle, width, depth
float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
vec2 breathe(vec2 p){ return vec2(sin(p.y*.021+uTime*1.1)+.5*sin(p.x*.047-uTime*.7), cos(p.x*.024+uTime*.9)+.5*cos(p.y*.041+uTime*.6)); }
float bodyR(float a){ float r = 1. + uHarm[0].x*cos(2.*a)+uHarm[0].y*sin(2.*a)+uHarm[0].z*cos(3.*a)+uHarm[0].w*sin(3.*a)+uHarm[1].x*cos(4.*a)+uHarm[1].y*sin(4.*a);
  float m = a-uHarm[1].z; m = atan(sin(m), cos(m)); r -= uHarm[2].x*exp(-m*m/(uHarm[1].w*uHarm[1].w)); return r*uBody.z; }
float bodyD(vec2 p){ vec2 q = p - breathe(p)*uHarm[2].y - uBody.xy; return length(q) - bodyR(atan(q.y, q.x)); }
`;

const VS = SHARED + `
layout(location=0) in vec4 a0; layout(location=1) in vec4 a1; layout(location=2) in vec4 a2; layout(location=3) in uvec4 a3;
layout(std140) uniform Bones { vec4 b[${MAX_BONES * 4}]; };
uniform vec4 uBend; uniform vec2 uBendN; uniform vec2 uBendX;
out vec2 vST, vN, vL, vP; out float vW, vK, vTone, vDark; out vec4 vTint; flat out int vMode; flat out vec4 vFlood; flat out float vRev;
void main(){
  int i = int(a3.y)*4; vec4 m = b[i], t = b[i+1], f = b[i+2], w = b[i+3];
  vec2 p = a0.xy;
  if (w.x != 0.) { float q = clamp(p.x/w.w, 0., 1.4); p.y += w.x*pow(q, 1.25)*sin(p.x*w.y - w.z); }
  vL = a0.xy;
  vec2 P = m.xy*p.x + m.zw*p.y + t.xy;
  P += breathe(P)*t.z;
  if (float(a3.y) >= uBendN.x && float(a3.y) < uBendN.y) {
    float q = clamp((P.x-uBendX.x)/(uBendX.y-uBendX.x), 0., 1.3);
    P.y += uBend.x*(q*q*1.0+.05)*sin(P.x*uBend.y - uBend.z); }
  vec2 n = m.xy*a1.x + m.zw*a1.y; float sc = max(length(m.xy), 1e-4); vN = n/sc;
  vST = a0.zw; vW = a1.z; vK = a1.w; vTint = a2; vMode = int(a3.x); vTone = float(a3.z)/255.; vDark = float(a3.w)/255.;
  vFlood = f; vRev = t.w; vP = P;
  gl_Position = vec4(P/uRes*vec2(2,-2)+vec2(-1,1), 0, 1);
}`;

const FS = SHARED + `
in vec2 vST, vN, vL, vP; in float vW, vK, vTone, vDark; in vec4 vTint; flat in int vMode; flat in vec4 vFlood; flat in float vRev;
out vec4 o;
const vec3 INK = vec3(.07,.078,.11), PAPER = vec3(.945,.961,.965), LIVE = vec3(1.,.80,.05), L = vec3(-.46,-.62,.635);
float line(float x, float w){ float d = abs(fract(x)-.5), a = fwidth(x); if (a > .7) return w; return clamp((w*.5-d)/max(a,1e-4)+.5, 0., 1.)*clamp(w/max(a,1e-4)*1.4-.15, 0., 1.); }
// ink and white dry at once, colours only when the wash goes on
vec3 dry(vec3 c){ float s = max(c.r, max(c.g, c.b))-min(c.r, min(c.g, c.b)); return s < .2 ? c : mix(PAPER, c, smoothstep(.5, 1., vRev)); }
void main(){
  bool ghost = vRev < 0.;
  if (vMode == 1 || vMode == 5) {                       // a stroke: t is the distance from its middle in px, k runs 0..1 along it
    float a = clamp((vW-abs(vST.y))*uDpr+.5, 0., 1.)*min(1., vW*uDpr*2.);
    vec3 c = dry(vTint.rgb);
    if (ghost) { a *= step(.42, fract(vST.x/6.5)); c = PAPER; }
    else a *= step(vK, vRev*2.1);
    if (vMode == 5) {                                   // a leader line: ink on paper, white on black
      float inside = uBody.w > 0. ? smoothstep(1., -1., bodyD(vP)) : uBody.w < 0. ? 1. : 0.;
      float core = clamp((vW-.9-abs(vST.y))*uDpr+.5, 0., 1.);
      c = mix(mix(PAPER, INK, core), mix(INK, vec3(1), core), inside);
      if (uBody.w > 0.) a *= mix(core, 1., inside); }
    a *= vTint.a; o = vec4(c*a, a); return; }
  if (ghost) discard;
  float r2 = min(dot(vN, vN), 1.), nz = sqrt(1.-r2), lit = dot(vec3(vN, nz), L);
  float show = smoothstep(.15, .4, vRev), ink = smoothstep(.25, .8, vRev), wet = smoothstep(.5, 1., vRev);
  if (vMode == 2) { float a = show*vTint.a; o = vec4(dry(vTint.rgb)*a, a); return; }   // flat colour
  // light to tone, with a little reflected light on the far edge as engravers do
  float tone = smoothstep(.98, -.45, lit); tone = clamp(tone - .3*smoothstep(.72, 1., r2)*smoothstep(.1, -.5, lit) + vTone - .5, 0., 1.);
  // the pulse arriving: a wet front that spreads from where it came in
  float grain = noise(vL*.16)*.6+noise(vL*.5)*.4;
  float fd = distance(vL, vFlood.yz) + (grain-.5)*16.;
  float inF = smoothstep(vFlood.x, vFlood.x-7., fd), hot = inF*vFlood.w, front = inF*smoothstep(vFlood.x-14., vFlood.x-2., fd)*vFlood.w;
  // tint: pigment gathers at the edges and in the shade, and leaves the light open
  float pig = vTint.a*(.55+.75*tone+.35*smoothstep(.55, 1., r2)) * (.82+.36*grain) * (1.-.62*smoothstep(.82, .99, lit));
  vec3 c = PAPER*pow(max(vTint.rgb, vec3(.012)), vec3(pig*wet));
  c = mix(c, PAPER*pow(LIVE, vec3(.75+.5*tone+front)), hot*.82);
  // hatching: lines swell in the shade, break into dashes towards the light, and are crossed in the dark
  float x = vST.x + vK*nz, rough = (noise(vST*vec2(1.7,.35)+7.)-.5)*.22;
  float w = clamp(tone*.86-.10+rough*tone+hot*.16, 0., .82)*vDark*ink;
  float brk = smoothstep(.1, .34, tone);
  if (vMode == 0) {
    float dash = abs(fract(vST.y*.55+.5*floor(x))-.5)*2.; w *= mix(smoothstep(.25,.6,dash), 1., brk);
    float h = line(x, w), h2 = line(vST.x*.62+vST.y*.78, clamp((tone-.66)*1.5, 0., .5)*vDark*ink);
    c = mix(c, INK, max(h, h2));
    if (vW > 0.) {                                      // overlapping scales, drawn as rows of arcs
      vec2 g = vST*vec2(.42, .5); g.y += .5*mod(floor(g.x), 2.); vec2 q = vec2(fract(g.x), fract(g.y)-.5);
      float d = abs(length(q*vec2(.62, 1.))-.5), aa = fwidth(vST.y)*.55; float sw = (.03+.11*tone)*vW*ink;
      c = mix(c, INK, clamp((sw-d)/aa+.5, 0., 1.)*clamp(sw/aa, 0., 1.)); }
  } else if (vMode == 3) {                              // stipple
    vec2 g = vST; g.y += .5*mod(floor(g.x), 2.); vec2 id = floor(g), q = fract(g)-.5; q += (vec2(hash(id), hash(id+9.))-.5)*.42;
    float r = clamp(tone*.52-.02, 0., .5)*vDark*ink*(.75+.5*hash(id+3.)), a = fwidth(vST.y)+1e-4;
    c = mix(c, INK, clamp((r-length(q))/a+.5, 0., 1.)*step(.04, r));
  } else if (vMode == 4) {                              // white lines cut out of a dark body
    c = mix(c, PAPER, line(x, clamp((1.-tone)*.6-.04, 0., .7)*vDark*ink));
  }
  o = vec4(c*show, show);
}`;

const GROUND = SHARED + `
uniform int uScene, uN; uniform vec4 uCap[24], uCapP[24]; uniform vec4 uRect, uTintA, uTintB;
out vec4 o;
const vec3 INK = vec3(.07,.078,.11), PAPER = vec3(.945,.961,.965), LIVE = vec3(1.,.80,.05);
float line(float x, float w){ float d = abs(fract(x)-.5), a = fwidth(x); if (a > .8) return w; return clamp((w*.5-d)/max(a,1e-4)+.5, 0., 1.); }
// a line w px wide wherever x crosses a half; where the field is nearly flat it lets go instead of flooding
float cut(float x, float w, float lo){ float a = length(vec2(dFdx(x), dFdy(x)))*uDpr; float d = abs(fract(x)-.5)/max(a, 1e-4); w *= smoothstep(lo, lo*2., a); return clamp((w*.5-d)*uDpr+.5, 0., 1.)*min(1., w*uDpr); }
float smin(float a, float b, float k){ float h = max(k-abs(a-b), 0.)/k; return min(a, b)-h*h*k*.25; }
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y*uDpr-gl_FragCoord.y)/uDpr;
  float g = noise(p*1.3)*.5+noise(p*.23)*.5; vec3 paper = PAPER*(1.-.030*g);
  vec3 c = paper;
  float inR = step(uRect.x, p.x)*step(uRect.y, p.y)*step(p.x, uRect.z)*step(p.y, uRect.w);
  if (inR > 0. && uScene > 0) {
    float d = 1e3, rip = 0.;
    vec2 q = p - breathe(p)*uHarm[2].y;
    for (int i = 0; i < uN; i++) { vec4 s = uCap[i], P = uCapP[i]; vec2 a = q-s.xy, b = s.zw-s.xy;
      float h = clamp(dot(a,b)/max(dot(b,b),1e-3), 0., 1.), e = length(a-b*h)-mix(P.x, P.y, h);
      d = smin(d, e, 16.);
      if (P.w > 0.) { float k = (e-P.z)/11.; rip += P.w*exp(-k*k); } }
    if (uScene == 1) {                                  // the cell: black inside, paper outside, rings around everything alive
      float B = bodyD(p), in1 = clamp(-B*uDpr+.5, 0., 1.);
      float e = smin(d, -B-9., 26.);
      float x = pow(max(e+1.2, .01), .88)*.385;
      float l = cut(x, 1.9*exp(-e/11.)+.55*exp(-e/60.)+rip*2.4, .08)*smoothstep(.5, 1.5, e);
      vec2 gg = p/7.5; vec2 id = floor(gg), qq = fract(gg)-.5+(vec2(hash(id), hash(id+5.))-.5)*.5;
      float dot1 = clamp((.085*smoothstep(6., 40., e)*step(.45, hash(id+2.))-length(qq))*7.5*uDpr+.5, 0., 1.);
      vec3 k = mix(INK, mix(PAPER, LIVE, clamp(rip*1.3, 0., 1.)), max(l*.92, dot1*.8*step(2., e)));
      float ol = cut(pow(max(B,0.)+.5, .9)*.205+.05, 1.7*exp(-B/17.)-.10, .03)*step(2., B);
      c = mix(mix(paper, INK, ol), k, in1);
    } else if (uScene == 2) {                           // the creature: a coloured wash, ruled like engraved water
      vec2 u = (p-uRect.xy)/(uRect.zw-uRect.xy);
      vec3 wash = mix(uTintA.rgb, uTintB.rgb, clamp(u.y+.22*(g-.5), 0., 1.));
      wash = mix(wash, PAPER, .06*g+.30*exp(-pow(length((u-vec2(.86, .0))*vec2(1., 1.5))*2.1, 2.)));
      float e = max(d, -1.1), calm = smoothstep(52., 120., p.y);
      float l1 = cut(pow(e+1.2, .88)*.335, (1.9*exp(-e/13.)+rip*2.2)*mix(.25, 1., calm), .09)*smoothstep(.6, 1.6, e)*mix(.4, 1., calm);
      float far = p.y + 5.*sin(p.x*.018+uTime*.35)+2.*sin(p.x*.05-uTime*.5);
      float l2 = cut(far/8.2, smoothstep(20., 60., e)*1.5*smoothstep(.62, 1.05, u.y+.07*sin(p.x*.02+uTime*.2)), .03);
      c = mix(wash, INK, max(l1, l2)*.9); c = mix(c, LIVE, clamp(rip*.9, 0., .85));
    } else {                                            // the tree: black ground, rings only around what you can act on
      float e = max(d, -1.);
      float l = cut(e*.128-uTime*.26, 2.5*exp(-e/15.)*smoothstep(90., 40., e)+rip*2.6, .03)*smoothstep(1., 2.5, e);
      vec2 gg = p/9.; vec2 id = floor(gg), qq = fract(gg)-.5+(vec2(hash(id), hash(id+5.))-.5)*.6;
      float dt = clamp((.07*step(.55, hash(id+2.))-length(qq))*9.*uDpr+.5, 0., 1.);
      c = mix(INK*(.92+.25*g), mix(LIVE, PAPER, .0), l*.95); c = mix(c, PAPER, dt*.45*step(6., e));
    }
  }
  o = vec4(c, 1);
}`;

function program(gl, vs, fs) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h);
    if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h));
    gl.attachShader(p, h);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i), name = a.name.replace('[0]', ''); u[name] = gl.getUniformLocation(p, a.name); }
  return { p, u };
}

export function createPress(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: devicePixelRatio < 2.6, powerPreference: 'low-power' });
  if (!gl) return null;
  const main = program(gl, VS, FS), ground = program(gl, SHARED + 'layout(location=0) in vec2 a; void main(){ gl_Position = vec4(a, 0, 1); }', GROUND);
  const vao = gl.createVertexArray(), vbo = gl.createBuffer(), ibo = gl.createBuffer(), ubo = gl.createBuffer();
  gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
  for (const [i, n, o] of [[0, 4, 0], [1, 4, 16]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, o); }
  gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 40, 32);
  gl.enableVertexAttribArray(3); gl.vertexAttribIPointer(3, 4, gl.UNSIGNED_BYTE, 40, 36);
  const quad = gl.createVertexArray(), qb = gl.createBuffer();
  gl.bindVertexArray(quad); gl.bindBuffer(gl.ARRAY_BUFFER, qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.UNIFORM_BUFFER, ubo); gl.bufferData(gl.UNIFORM_BUFFER, MAX_BONES * 64, gl.DYNAMIC_DRAW); gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, ubo);
  gl.uniformBlockBinding(main.p, gl.getUniformBlockIndex(main.p, 'Bones'), 0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  let count = 0, w = 1, h = 1, dpr = 1;
  return {
    resize(cw, ch, d) { w = cw; h = ch; dpr = d; canvas.width = Math.round(cw * d); canvas.height = Math.round(ch * d); },
    load(ink) { const m = ink.finish(); count = m.count; gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, m.vertices, gl.STATIC_DRAW); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.indices, gl.STATIC_DRAW); },
    draw(s) { // s: time, bones, scene, rect, caps, capP, n, body, harm, bend, bendX, bendN, washA, washB
      gl.viewport(0, 0, canvas.width, canvas.height);
      for (const g of [ground, main]) {
        gl.useProgram(g.p); gl.uniform2f(g.u.uRes, w, h); gl.uniform1f(g.u.uTime, s.time); gl.uniform1f(g.u.uDpr, dpr);
        gl.uniform4fv(g.u.uBody, s.body); gl.uniform4fv(g.u.uHarm, s.harm);
        if (g === ground) {
          gl.uniform1i(g.u.uScene, s.scene); gl.uniform1i(g.u.uN, s.n); gl.uniform4fv(g.u.uCap, s.caps); gl.uniform4fv(g.u.uCapP, s.capP);
          gl.uniform4fv(g.u.uRect, s.rect); gl.uniform4fv(g.u.uTintA, s.washA); gl.uniform4fv(g.u.uTintB, s.washB);
          gl.disable(gl.BLEND); gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.BLEND);
        } else {
          gl.uniform4fv(g.u.uBend, s.bend); gl.uniform2fv(g.u.uBendX, s.bendX); gl.uniform2f(g.u.uBendN, s.bendFrom || 0, s.bendN);
          gl.bindBuffer(gl.UNIFORM_BUFFER, ubo); gl.bufferSubData(gl.UNIFORM_BUFFER, 0, s.bones);
          gl.bindVertexArray(vao); gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, 0);
        }
      }
    },
  };
}
