// The sunlight. Everything on screen is a flat drawing with a baked relief (relief.js) that this file lights:
// light comes in at the top of a body, is bent by it, and gathers in a bright crescent at the bottom.
export const LIT = 0, JELLY = 1, LIGHT = 2, GLASS = 3, FLAT = 4, BEAM = 5, SKIN = 6, SHADE = 7;
const STRIDE = 14, MAXV = 14000, MAXI = 60000;

const causV = `#version 300 es
precision highp float;layout(location=0) in vec2 a;uniform float t;uniform float uDepth;out vec2 o;
const float T=6.2831853;
void w(inout vec2 g,vec2 p,vec2 k,float a,float s,float f){g+=k*a*cos(T*dot(k,p)+t*s+f);}
void main(){vec2 p=a,g=vec2(0);
w(g,p,vec2(1,2),.0125,.83,0.);w(g,p,vec2(-2,1),.0118,.71,1.7);w(g,p,vec2(2,2),.0070,-1.05,4.1);w(g,p,vec2(3,-1),.0058,1.21,2.2);
w(g,p,vec2(-1,-3),.0060,1.13,5.2);w(g,p,vec2(4,1),.0030,-1.43,.6);w(g,p,vec2(-3,4),.0022,1.61,3.3);w(g,p,vec2(1,-5),.0019,1.77,2.9);w(g,p,vec2(5,4),.0011,-2.0,1.1);
o=p;vec2 n=p-g*uDepth;gl_Position=vec4(n*2.-1.,0,1);}`;
const causF = `#version 300 es
precision highp float;in vec2 o;out vec4 c;uniform float n;
void main(){vec2 x=dFdx(o),y=dFdy(o);float i=abs(x.x*y.y-x.y*y.x)*n*n;c=vec4(min(i,6.)*.2);}`;

const COMMON = `
uniform sampler2D uCaus;uniform float uT;uniform vec2 uSize;
vec3 caus(vec2 p){vec3 c=vec3(texture(uCaus,p).r,texture(uCaus,p+vec2(.004,.002)).r,texture(uCaus,p+vec2(.008,.004)).r)*5.;return c*1.3/(1.+.3*c);}
vec3 soft(vec3 c){vec3 h=max(c-.66,0.);return min(c,.66)+.36*(1.-exp(-h*2.1));}
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.1+7.)*.3+vn(p*4.3+3.)*.15;}
`;
const fullV = `#version 300 es
precision highp float;layout(location=0) in vec2 a;out vec2 v;void main(){v=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0,1);}`;

const bgF = `#version 300 es
precision highp float;in vec2 v;out vec4 o;${COMMON}
uniform float uMode;uniform vec4 uFit;// sun x (0..1), y of the floor, darkness, -
uniform sampler2D uSand,uInk;uniform vec4 uGlowA[4];uniform vec3 uGlowC[4];uniform vec4 uGhost;
vec3 ramp(float y,vec3 a,vec3 b,vec3 c,vec3 d,vec3 e){
 vec3 r=mix(a,b,smoothstep(0.,.14,y));r=mix(r,c,smoothstep(.10,.38,y));r=mix(r,d,smoothstep(.34,.68,y));return mix(r,e,smoothstep(.62,.98,y));}
// The surface from below, running away from us towards the horizon.
float surface(vec2 p,float hz,out float far){float k=max(hz-p.y,.0001);far=smoothstep(0.,.09,k);float z=.10/(k+.012);
 vec2 q=vec2((p.x-.6)*z*1.1,z*1.4);return mix(1.,caus(q*.55+vec2(0,uT*.012)).g,far);}
float shafts(vec2 p,vec2 sun,float sharp){vec2 d=p-sun;float a=atan(d.x,d.y);
 float wide=textureLod(uCaus,vec2(a*.50+.1,.31+uT*.004),3.6).r*5.,fine=textureLod(uCaus,vec2(a*1.15-uT*.003,.77),2.4).r*5.;
 return pow(clamp(wide*.62+fine*.38,0.,1.9),sharp);}
vec3 cellWater(vec2 v){float asp=uSize.x/uSize.y;vec2 p=vec2((v.x-.5)*asp+.5,v.y);vec2 sun=vec2(.5+(uFit.x-.5)*asp,-.16);float y=v.y;
 vec3 c=ramp(y,vec3(1.,.96,.78),vec3(.80,.91,.68),vec3(.17,.66,.59),vec3(.015,.38,.43),vec3(.004,.10,.16));
 float dist=length((p-sun)*vec2(1.,.9));
 c+=vec3(1.,.66,.30)*exp(-dist*4.)*.72;
 float sh=shafts(p,sun,2.2);float fade=exp(-dist*1.35)*smoothstep(.02,.3,y);
 // the cell stands in the light: its own shadow falls away below it
 vec2 cp=(vec2(v.x,y)-uFit.zw-vec2(-.05*(y-uFit.w),0.));float below=smoothstep(.0,.10,cp.y)*smoothstep(.46,.20,abs(cp.x));
 c+=vec3(1.,.86,.50)*sh*fade*.40*(1.-.85*below);c*=1.-.30*(1.-min(sh,1.))*smoothstep(.1,.35,y);c*=1.-.34*below;
 float far;float s=surface(p,.17,far);float m=smoothstep(.17,.03,y);
 c=mix(c,mix(vec3(.60,.87,.68),vec3(1.05,1.02,.88),smoothstep(.62,1.35,s)),m*.8*far);
 // soft shapes far away, so that the water has a depth
 float cl=fbm(vec2(p.x*3.+uT*.01,y*4.2-uT*.006));c*=mix(vec3(1),mix(vec3(.72,.86,.92),vec3(1.12,1.1,.96),cl),smoothstep(.12,.4,y));
 return c;}
float heads(float x,float s,float k){return .55*vn(vec2(x*k,s))+.20*abs(sin(x*k*3.1+s))+.16*vn(vec2(x*k*4.7,s+2.))+.09*abs(sin(x*k*13.+s*3.));}
vec3 reefWater(vec2 v){float asp=uSize.x/uSize.y;vec2 p=vec2((v.x-.5)*asp+.5,v.y);vec2 sun=vec2(.5+(.24-.5)*asp,-.2);float y=v.y,fl=uFit.y;
 vec3 c=ramp(y/fl*.70,vec3(1.,.97,.80),vec3(.72,.93,.78),vec3(.15,.72,.70),vec3(.02,.50,.57),vec3(.03,.38,.45));
 float dist=length(p-sun);c+=vec3(1.,.74,.42)*exp(-dist*4.2)*.62;
 float sh=shafts(p,sun,1.7);c+=vec3(.95,.90,.55)*min(sh,1.6)*exp(-dist*1.7)*smoothstep(.04,.34,y)*.34;c*=1.-.16*(1.-min(sh,1.))*smoothstep(.1,.35,y);
 float far;float s=surface(p,.16,far);c=mix(c,mix(vec3(.56,.88,.76),vec3(1.04,1.02,.9),smoothstep(.62,1.35,s)),smoothstep(.16,.03,y)*.8*far);
 // reef heads in the haze, one behind the other, paler with distance and at their feet
 for(int i=0;i<3;i++){float q=float(i),t=fl-.004-(.215-.062*q)*heads(p.x+q*.37+.1,2.+q*7.,3.2+q*1.6)*(.55+.9*smoothstep(.06,.42,abs(p.x-.5+.03*q)));float in_=smoothstep(t,t+.003+.004*(2.-q),y),d=(y-t)/(fl-t+.001);
  vec3 col=mix(vec3(.13,.62,.64),mix(vec3(.10,.40,.47),vec3(.36,.38,.40),smoothstep(.4,.7,vn(vec2(p.x*9.,q)))),q*.5);col+=vec3(.35,.34,.18)*smoothstep(.10,.0,d)*(.35+.5*min(sh,1.5))*(.4+.3*q);col*=.88+.24*vn(p*vec2(70.,55.)+q*9.);
  c=mix(c,mix(col,vec3(.22,.66,.64),d*d*.55),in_*(.55+.2*q));}
 float k=y-fl+.010*sin(p.x*9.+1.)+.004*sin(p.x*31.);if(k>-.02){float z=.055/(max(k,0.)+.035);vec2 q=vec2((p.x-.5)*z*2.6,z*2.);
  vec3 cs=caus(q*.62);float w2=3.*vn(q*3.)+q.x*2.,rip=sin(z*30.+w2);vec3 sand=mix(vec3(.80,.80,.56),vec3(.98,.82,.50),smoothstep(0.,.09,k));
  sand*=.74+.045*rip*smoothstep(.0,.06,k)+.24*cs;sand*=.96+.08*vn(v*uSize*1.7);sand=mix(sand,vec3(.02,.17,.20)*(.8+.5*cs),smoothstep(.115,.30,k)*.93);
  // the creature's own shadow
  vec2 g=(vec2(v.x,y)-uGhost.xy)/uGhost.zw;sand*=1.-.30*exp(-dot(g,g));
  c=mix(c,sand,smoothstep(-.006,.010,k));}
 return c;}
vec3 sandPlan(vec2 v){vec2 px=v*uSize;vec4 r=texture(uSand,v);vec2 n=(r.xy*2.-1.);float lit=r.a,cut=r.b;
 float g=vn(px*1.1)*.5+vn(px*2.3)*.5;vec3 base=mix(vec3(.90,.72,.44),vec3(1.,.87,.62),.6*fbm(px*.012)+.4*g);
 vec4 ink=texture(uInk,v);base=base*(1.-ink.a)+ink.rgb;
 // the small regular ripples of sand under moving water
 float warp=fbm(px*.0085)*13.,q=px.y*.25+px.x*.05+warp;n+=vec2(.05,.20)*cos(q)*(1.-cut)*(.55+.45*vn(px*.012+4.));
 float d=dot(n,normalize(vec2(-.45,-1.)));
 vec3 cs=caus(px*.0040+n*.02+vec2(uT*.004,0.)),cb=caus(px*.0068+vec2(.3,uT*.003));
 vec3 c=base*(.90+max(d,-.62)*(d>0.?.62:.88));c*=vec3(.79,.81,.80)+(cs*.72+cb*.22)*.34;
 // shallow water above: turquoise in the hollows and in the shade of the waves
 float sh=fbm(px*.0042+vec2(uT*.010,3.));c=mix(c,c*vec3(.58,.84,.92)+vec3(.0,.07,.10),clamp(.10-d*.9,0.,.7));c=mix(c*vec3(.47,.83,.94)+vec3(.0,.10,.15),c,max(smoothstep(.27,.58,sh),cut*.72));
 c=mix(c,c*vec3(1.14,1.02,.72),lit*.8)+vec3(1.,.62,.10)*lit*(.10+.30*cs);
 // something you know swims past above
 vec2 w=(px-uGhost.xy)*.86;float cs2=cos(uGhost.z),sn=sin(uGhost.z);w=mat2(cs2,-sn,sn,cs2)*w;w.y+=sin(w.x*.03-uT*3.)*7.*smoothstep(-20.,90.,w.x);
 float hd=length(w*vec2(1.,1.2))-36.,bd=max(abs(w.y)-mix(30.,5.,clamp(w.x/92.,0.,1.)),max(-w.x,w.x-94.)),tl=max(abs(abs(w.y)-(w.x-86.)*.55)-(4.+(w.x-86.)*.18),max(86.-w.x,w.x-134.)),fn=max(abs(abs(w.y)-34.-(w.x-14.)*.55)-9.,abs(w.x-26.)-24.);
 float sd=smoothstep(5.,-4.,min(min(hd,bd),min(tl,fn)));c*=1.-sd*uGhost.w*(1.-.55*cut)*vec3(.56,.42,.36);vec2 jq=w+vec2(16.,0.);c+=vec3(1.,.62,.16)*uGhost.w*exp(-dot(jq,jq)/260.)*.62;
 return min(c,vec3(1.));}
void main(){vec3 c;float m=uMode;
 if(m<=0.)c=cellWater(v);else if(m<1.)c=mix(cellWater(v),reefWater(v),smoothstep(0.,1.,m));else if(m==1.)c=reefWater(v);else if(m<2.)c=mix(reefWater(v),sandPlan(v),smoothstep(0.,1.,m-1.));else c=sandPlan(v);
 for(int i=0;i<4;i++){vec2 d=(v*uSize-uGlowA[i].xy)/uGlowA[i].zw;c+=uGlowC[i]*exp(-dot(d,d));}
 o=vec4(min(c,1.),1);}`;
const upF = `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D uBg;uniform float uT;
void main(){vec3 c=texture(uBg,vec2(v.x,1.-v.y)).rgb;float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);o=vec4(c+(n-.5)*.014,1);}`;

const sprV = `#version 300 es
precision highp float;
layout(location=0) in vec2 p;layout(location=1) in vec2 uv;layout(location=2) in vec4 col;layout(location=3) in vec4 fx;layout(location=4) in vec2 mt;
uniform vec2 uSize;out vec2 vuv;out vec4 vc;out vec4 vf;out vec2 vp;out vec2 vm;
void main(){vuv=uv;vc=col;vf=fx;vp=p;vm=mt;gl_Position=vec4(p.x/uSize.x*2.-1.,1.-p.y/uSize.y*2.,0,1);}`;
// fx: flash, selected, fog/lod, extra.  mt: material, extra2
const sprF = `#version 300 es
precision highp float;in vec2 vuv;in vec4 vc;in vec4 vf;in vec2 vp;in vec2 vm;out vec4 o;${COMMON}
uniform sampler2D uCol,uRel,uBg;uniform vec2 uTex;uniform vec3 uSun;uniform vec3 uFog;uniform float uFade;
void main(){int m=int(vm.x+.5);float lod=vf.z;
 vec4 a=texture(uCol,vuv,lod*4.);vec4 r=texture(uRel,vuv,lod*3.);
 vec2 dx=dFdx(vuv)*uTex,dy=dFdy(vuv)*uTex;
 if(m==${LIGHT}){o=vec4(vc.rgb*a.rgb,0.)*vc.a*uFade;return;}
 if(m==${SHADE}){o=vec4(vc.rgb*a.a,a.a)*vc.a*uFade;return;}
 if(m==${BEAM}){float x=vuv.x;vec2 l=vf.xy;float s=caus(vec2(l.x*.0036+vm.y,uT*.012+l.y*.0005)).g;s=pow(clamp(s*.75,0.,1.7),2.2);
  o=vec4(vc.rgb*a.a*(.12+s)*vc.a,0.)*uFade;return;}
 if(a.a<.004)discard;
 vec3 base=a.rgb/a.a*vc.rgb;float al=a.a*vc.a;
 if(m==${FLAT}){o=vec4(base,1.)*al*uFade;return;}
 vec2 g=r.xy*2.-1.;float th=r.z;
 float il=1./max(1e-5,length(dx));float jl=1./max(1e-5,length(dy));
 vec2 n=vec2(dot(g,dx*il),-dot(g,dy*jl));float nl=dot(n,n);if(nl>.985)n*=.992/sqrt(nl);
 float nz=sqrt(max(.0001,1.-dot(n,n)));
 vec3 L=normalize(uSun);float up=dot(n,L.xy);
 vec2 scr=vec2(vp.x,uSize.y-vp.y)/uSize;
 vec3 sun=vec3(1.,.93,.66);
 float steep=1.-nz;
 float cres=smoothstep(.05,.95,-up)*smoothstep(.0,.55,steep)*(1.-.55*smoothstep(.80,1.,steep));
 float cau=textureLod(uCaus,vp*.0052+n*.10+vec2(0.,uT*.01),1.2).g*5.;cau=cau*1.3/(1.+.3*cau);
 float wob=.7+.6*clamp(cau-.3,0.,1.6);
 vec3 H=normalize(L+vec3(0,0,1.05));float sp=max(0.,dot(vec3(n,nz),H));
 float spec=smoothstep(.955,.995,sp)*wob;float sheen=pow(sp,7.);
 float rimUp=pow(steep,2.2)*smoothstep(-.15,.9,up);
 vec3 c;
 if(m==${LIT}){
  c=base*(.70+.36*nz)*(.88+.22*up);
  c+=base*(1.05*cres)*sun+base*base*.55*cres;
  c+=base*sun*max(0.,cau-.6)*.20*(.45+.55*max(up,0.)+.3*nz);
  c+=sun*(spec*.55+rimUp*.34)*(1.-vm.y)+base*sheen*.12;
  c+=(base*1.1+vec3(1.,.62,.2)*.75)*vf.x*(r.a*.95+.14+cres*.5);
  c+=vec3(1.,.86,.42)*vf.y*pow(steep,1.4)*1.35;
  c=mix(c,uFog*(.7+.5*max(up,0.)),vf.w);
  o=vec4(soft(c),1.)*al*uFade;return;}
 if(m==${JELLY}){// seen through: the water behind, bent
  float k=vm.y;vec2 off=-n*vec2(1.,-1.)*vec2(.16,.09)*k;vec3 bg=textureLod(uBg,scr+off,1.5+2.*th).rgb;
  vec3 tint=base;float d=.35+.65*th;
  c=mix(bg*mix(vec3(1),tint*1.35,d),tint*(.74+.12*up+.20*nz),vf.w);
  c+=tint*sun*(cres*.95)+vec3(1.,.8,.45)*cres*cres*.35;
  c+=tint*sun*clamp(cau-.5,0.,1.3)*.28*(.5+.5*max(up,0.));
  c+=sun*(rimUp*.40)+tint*vf.x*.6;
  o=vec4(soft(c),1.)*al*uFade;return;}
 if(m==${SKIN}){// the front of a see-through body: only what the light does on it
  float edge=pow(steep,3.);
  float gl=smoothstep(.955,1.,sp)*smoothstep(.5,2.,cau);vec3 add=sun*(gl*.22+rimUp*.55)+base*(cres*.50+edge*.20)+sun*clamp(cau-.9,0.,1.1)*.085*(.4+.6*max(up,0.));
  add+=vec3(1.,.86,.42)*vf.y*edge;
  o=vec4(add*al+0.,.10*edge*al)*uFade;return;}
 // GLASS: sea glass. Frosted face, light gathered along the lower edge
 vec2 off=-n*vec2(.05,-.03);vec3 bg=textureLod(uBg,scr+off,3.5).rgb;float fr=vn(vp*2.6)*.5+vn(vp*.9+3.)*.5;
 vec3 t=vc.rgb;float body=.80+.16*fr+.12*up;
 c=t*body+bg*t*.55;
 c+=t*max(0.,cau-.6)*vf.w*1.2;
 c+=(t*2.6+vec3(.10,.085,.03))*cres*(.55+vf.x);
 c+=sun*(rimUp*.34+spec*.16)*(.6+.4*fr);
 c+=vec3(1.,.80,.34)*vf.y*(pow(steep,1.3)*1.5+.04);
 c+=t*vf.x*.6;
 o=vec4(soft(c),1.)*al*uFade;}`;

export class Stage {
  constructor(canvas) {
    const gl = this.gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!gl) throw new Error('no webgl2');
    this.canvas = canvas; this.V = new Float32Array(MAXV * STRIDE); this.I = new Uint16Array(MAXI);
    this.pc = this.prog(causV, causF); this.pb = this.prog(fullV, bgF); this.pu = this.prog(fullV, upF); this.ps = this.prog(sprV, sprF);
    // caustics: a sheet of water surface, bent by waves. Where it folds, the light piles up.
    const N = 112, M = .3, v = [], ix = [];
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) v.push(i / N * (1 + 2 * M) - M, j / N * (1 + 2 * M) - M);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i; ix.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); }
    this.cn = ix.length; this.cv = this.vao(() => { this.buf(gl.ARRAY_BUFFER, new Float32Array(v)); this.buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix)); this.attr(0, 2, 8, 0); });
    this.cs = 256; this.ct = this.target(this.cs, this.cs, gl.REPEAT, true);
    this.qv = this.vao(() => { this.buf(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1])); this.attr(0, 2, 8, 0); });
    this.sv = this.vao(() => {
      this.vb = this.buf(gl.ARRAY_BUFFER, this.V.byteLength, gl.DYNAMIC_DRAW); this.ib = this.buf(gl.ELEMENT_ARRAY_BUFFER, this.I.byteLength, gl.DYNAMIC_DRAW);
      const b = STRIDE * 4; this.attr(0, 2, b, 0); this.attr(1, 2, b, 8); this.attr(2, 4, b, 16); this.attr(3, 4, b, 32); this.attr(4, 2, b, 48);
    });
    this.sand = this.tex(1, 1, new Uint8Array([128, 128, 0, 0])); this.ink = this.tex(1, 1, new Uint8Array(4)); this.glowA = new Float32Array(16).fill(1); this.glowC = new Float32Array(12); this.ghost = [0, 0, 1, 0];
    this.sun = [.22, -.88, .42]; this.fog = [.1, .5, .45]; this.fit = [.66, .7, 0, 0];
  }
  prog(v, f) {
    const gl = this.gl, p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n); }
    return { p, u };
  }
  vao(f) { const gl = this.gl, v = gl.createVertexArray(); gl.bindVertexArray(v); f(); gl.bindVertexArray(null); return v; }
  buf(t, d, u) { const gl = this.gl, b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, u || gl.STATIC_DRAW); return b; }
  attr(i, n, s, o) { const gl = this.gl; gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, s, o); }
  tex(w, h, data, wrap, mip) {
    const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    if (mip) gl.texStorage2D(gl.TEXTURE_2D, Math.min(6, 1 + Math.floor(Math.log2(Math.max(w, h)))), gl.RGBA8, w, h); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data || null);
    const p = (k, v) => gl.texParameteri(gl.TEXTURE_2D, k, v);
    p(gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); p(gl.TEXTURE_MAG_FILTER, gl.LINEAR); p(gl.TEXTURE_WRAP_S, wrap || gl.CLAMP_TO_EDGE); p(gl.TEXTURE_WRAP_T, wrap || gl.CLAMP_TO_EDGE);
    return t;
  }
  target(w, h, wrap, mip) { const gl = this.gl, t = this.tex(w, h, null, wrap, mip), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { t, f, w, h }; }
  resize(w, h, dpr) {
    const gl = this.gl; this.w = w; this.h = h; this.canvas.width = Math.round(w * dpr); this.canvas.height = Math.round(h * dpr);
    if (this.bt) { gl.deleteTexture(this.bt.t); gl.deleteFramebuffer(this.bt.f); }
    this.bt = this.target(Math.round(w * dpr * .5), Math.round(h * dpr * .5), null, true);
  }
  setSand(w, h, data, ink) { const gl = this.gl; gl.deleteTexture(this.sand); gl.deleteTexture(this.ink); this.sand = this.tex(w, h, data); this.ink = this.tex(1, 1, null); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, ink); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); }
  begin() { this.nv = this.ni = 0; this.runs = []; this.sheet = null; }
  use(sheet) { if (this.sheet !== sheet) { this.sheet = sheet; this.runs.push({ sheet, at: this.ni }); } }
  /** One corner. s = the current sprite settings, x y on screen, u v in the sheet (0..1). */
  vert(x, y, u, v, s, a) {
    const V = this.V; let k = this.nv++ * STRIDE; const c = s.col;
    V[k++] = x; V[k++] = y; V[k++] = u; V[k++] = v; V[k++] = c[0]; V[k++] = c[1]; V[k++] = c[2]; V[k++] = a;
    V[k++] = s.flash; V[k++] = s.sel; V[k++] = s.lod; V[k++] = s.fog; V[k++] = s.mat; V[k++] = s.ex; return this.nv - 1;
  }
  tri(a, b, c) { const I = this.I; I[this.ni++] = a; I[this.ni++] = b; I[this.ni++] = c; }
  /** A sprite at x,y. o: rot, sx, sy, alpha, col, flash, sel, lod, fog, mat, ex */
  put(sp, x, y, o = {}) {
    this.use(sp.sheet); const s = set(o), c = Math.cos(o.rot || 0), n = Math.sin(o.rot || 0), sx = (o.sx ?? o.s ?? 1), sy = (o.sy ?? o.s ?? 1), a = o.alpha ?? 1, w = sp.w / 2, h = sp.h / 2, i = this.nv;
    for (let j = 0; j < 4; j++) { const px = (j & 1 ? w : -w), py = (j & 2 ? h : -h), X = px * sx, Y = py * sy; this.vert(x + X * c - Y * n, y + X * n + Y * c, sp.u0 + (px + w) * sp.du, sp.v0 + (py + h) * sp.dv, s, a); }
    this.tri(i, i + 1, i + 2); this.tri(i + 1, i + 3, i + 2);
  }
  /** A sprite on a grid that f(x, y, out) may bend. x,y in the sprite's own units, centre 0,0. */
  bend(sp, nx, ny, f, o = {}) {
    this.use(sp.sheet); const s = set(o), a = o.alpha ?? 1, w = sp.w, h = sp.h, i0 = this.nv, p = [0, 0, 1];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = (i / nx - .5) * w, y = (j / ny - .5) * h; p[2] = 1; f(x, y, p); this.vert(p[0], p[1], sp.u0 + (x + w / 2) * sp.du, sp.v0 + (y + h / 2) * sp.dv, s, a * p[2]); }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = i0 + j * (nx + 1) + i; this.tri(q, q + 1, q + nx + 1); this.tri(q + 1, q + nx + 2, q + nx + 1); }
  }
  /** A sprite pulled along a line of points [x, y, width, alpha]. The sprite's x runs along the line. */
  ribbon(sp, pts, o = {}) {
    this.use(sp.sheet); const s = set(o), a = o.alpha ?? 1, n = pts.length, i0 = this.nv;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[Math.min(n - 1, i + 1)], r = pts[Math.max(0, i - 1)]; let dx = q[0] - r[0], dy = q[1] - r[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      const u = sp.u0 + sp.w * sp.du * i / (n - 1), w = p[2] / 2, al = a * (p[3] ?? 1);
      this.vert(p[0] + dy * w, p[1] - dx * w, u, sp.v0, s, al); this.vert(p[0] - dy * w, p[1] + dx * w, u, sp.v0 + sp.h * sp.dv, s, al);
      if (i) { const k = i0 + i * 2; this.tri(k - 2, k, k - 1); this.tri(k, k + 1, k - 1); }
    }
  }
  draw(t, mode, fade) {
    const gl = this.gl, T = (u, n, x) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, x); if (n) gl.uniform1i(n, u); };
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.ct.f); gl.viewport(0, 0, this.cs, this.cs); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(this.pc.p); gl.uniform1f(this.pc.u.t, t * .8); gl.uniform1f(this.pc.u.uDepth, 1.25); gl.uniform1f(this.pc.u.n, this.cs); gl.bindVertexArray(this.cv); gl.drawElements(gl.TRIANGLES, this.cn, gl.UNSIGNED_SHORT, 0);
    gl.disable(gl.BLEND); T(0, null, this.ct.t); gl.generateMipmap(gl.TEXTURE_2D);
    let u = this.pb.u; gl.bindFramebuffer(gl.FRAMEBUFFER, this.bt.f); gl.viewport(0, 0, this.bt.w, this.bt.h); gl.useProgram(this.pb.p); T(0, u.uCaus, this.ct.t); T(1, u.uSand, this.sand); T(5, u.uInk, this.ink);
    gl.uniform1f(u.uT, t); gl.uniform2f(u.uSize, this.w, this.h); gl.uniform1f(u.uMode, mode); gl.uniform4fv(u.uFit, this.fit); gl.uniform4fv(u.uGlowA, this.glowA); gl.uniform3fv(u.uGlowC, this.glowC); gl.uniform4fv(u.uGhost, this.ghost);
    gl.bindVertexArray(this.qv);
    if (mode < 2) { gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); T(2, null, this.bt.t); gl.generateMipmap(gl.TEXTURE_2D); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    if (mode >= 2) { // the sand is full of detail: draw it sharp, and a small copy for the glass to look through
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.bindFramebuffer(gl.FRAMEBUFFER, this.bt.f); gl.viewport(0, 0, this.bt.w, this.bt.h); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); T(2, null, this.bt.t); gl.generateMipmap(gl.TEXTURE_2D);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    } else { u = this.pu.u; gl.useProgram(this.pu.p); T(2, u.uBg, this.bt.t); gl.uniform1f(u.uT, t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    if (!this.ni) return;
    u = this.ps.u; gl.useProgram(this.ps.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); T(0, u.uCaus, this.ct.t); T(2, u.uBg, this.bt.t);
    gl.uniform1f(u.uT, t); gl.uniform2f(u.uSize, this.w, this.h); gl.uniform3fv(u.uSun, this.sun); gl.uniform3fv(u.uFog, this.fog); gl.uniform1f(u.uFade, fade ?? 1);
    gl.bindVertexArray(this.sv); gl.bindBuffer(gl.ARRAY_BUFFER, this.vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.V, 0, this.nv * STRIDE); gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, 0, this.I, 0, this.ni);
    for (let i = 0; i < this.runs.length; i++) {
      const r = this.runs[i], end = i + 1 < this.runs.length ? this.runs[i + 1].at : this.ni; if (end === r.at) continue;
      r.sheet.ready(); T(3, u.uCol, r.sheet.col); T(4, u.uRel, r.sheet.rel); gl.uniform2f(u.uTex, r.sheet.W, r.sheet.H);
      gl.drawElements(gl.TRIANGLES, end - r.at, gl.UNSIGNED_SHORT, r.at * 2);
    }
  }
}
const WHITE = [1, 1, 1], S = {};
function set(o) { S.col = o.col || WHITE; S.flash = o.flash || 0; S.sel = o.sel || 0; S.lod = o.lod || 0; S.fog = o.fog || 0; S.mat = o.mat || 0; S.ex = o.ex || 0; return S; }
