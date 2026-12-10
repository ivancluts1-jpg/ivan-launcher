/* ---------- math ---------- */
const M={
  persp(fy,a,n,f){const t=1/Math.tan(fy/2);return [t/a,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0];},
  look(e,c,u){let z=nrm(sub(e,c)),x=nrm(cross(u,z)),y=cross(z,x);
    return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1];},
  mul(a,b){const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s;}return o;},
  T(x,y,z){return [1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1];},
  S(x,y,z){return [x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1];},
  RY(a){const c=Math.cos(a),s=Math.sin(a);return [c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1];},
  RX(a){const c=Math.cos(a),s=Math.sin(a);return [1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1];},
  RZ(a){const c=Math.cos(a),s=Math.sin(a);return [c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1];},
  chain(...m){return m.reduce((a,b)=>M.mul(a,b));}
};
function sub(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]];}
function add3(a,b){return [a[0]+b[0],a[1]+b[1],a[2]+b[2]];}
function scl(a,s){return [a[0]*s,a[1]*s,a[2]*s];}
function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
function nrm(a){const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];}
function hex(h){h=parseInt(h.slice(1),16);return [(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];}
function hsl(h,s,l){s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,9-k(n),1));return [f(0),f(8),f(4)];}
function rng(seed){let s=(seed*2654435761)>>>0;return ()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}

/* ---------- WebGL ---------- */
const cv=document.getElementById('c');
const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
if(!gl){document.body.insertAdjacentHTML('beforeend','<div style="position:fixed;inset:0;display:grid;place-items:center;font:900 24px Nunito;background:#123">This game needs WebGL2.</div>');throw new Error('no webgl2');}
const HASH='float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}';
function prog(vs,fs){
  const mk=(t,s)=>{const sh=gl.createShader(t);gl.shaderSource(sh,'#version 300 es\nprecision highp float;\nprecision highp sampler2DShadow;\n'+s);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh));return sh;};
  const p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,vs));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
  const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);
  for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name.replace('[0]','')]=gl.getUniformLocation(p,a.name);}
  return {p,u};
}
const SUN=nrm([-0.62,0.40,0.56]);
/* light, shadows, sky color and a filmic finish, shared by the shaders */
const LIGHT=`
uniform vec3 uSun,uCam; uniform sampler2DShadow uShadow; uniform mat4 uLVP; uniform float uShadowOn,uFog,uTexel;
vec3 skyCol(vec3 d){ float y=clamp(d.y,-0.3,1.0); vec3 hor=vec3(1.05,0.62,0.44), mid=vec3(0.66,0.44,0.80), top=vec3(0.12,0.10,0.36);
  vec3 c=mix(hor,mid,smoothstep(-0.02,0.22,y)); c=mix(c,top,smoothstep(0.18,0.85,y)); c=mix(c,vec3(0.50,0.36,0.56),clamp(-y*3.0,0.0,1.0));
  float s=max(dot(d,uSun),0.0); c+=vec3(1.0,0.66,0.38)*(pow(s,5.0)*0.5+pow(s,90.0)*0.6+pow(s,900.0)*7.0); return c; }
float shade(vec3 w,vec3 n){ if(uShadowOn<0.5) return 1.0; vec4 p=uLVP*vec4(w+n*0.05,1.0); vec3 q=p.xyz/p.w*0.5+0.5;
  if(q.x<0.0||q.x>1.0||q.y<0.0||q.y>1.0||q.z>1.0) return 1.0;
  float s=0.0; for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++) s+=texture(uShadow,vec3(q.xy+vec2(i,j)*uTexel,q.z-0.0012));
  return s/9.0; }
vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0); }
vec3 finish(vec3 c,vec3 w){ vec3 dir=normalize(w-uCam); float d=length(w-uCam);
  float f=uFog*(1.0-exp(-max(d-55.0,0.0)*0.0065)); c=mix(c,skyCol(dir)*0.92,f);
  return pow(aces(c*0.7),vec3(1.0/2.2)); }
`;
const P_MESH=prog(`
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aC;
uniform mat4 uVP,uM; out vec3 vN,vC,vW;
void main(){vec4 w=uM*vec4(aP,1.0);vW=w.xyz;vN=mat3(uM)*aN;vC=aC;gl_Position=uVP*w;}`,`
in vec3 vN,vC,vW; uniform vec3 uTint; uniform float uAlpha,uEmit,uSpec,uTile,uSkin,uMat,uTime; out vec4 o;
${LIGHT}
${HASH}
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
void main(){
  vec3 n=normalize(vN); vec3 base=pow(clamp(vC*uTint,0.0,4.0),vec3(2.2));
  float mat=uMat, gloss=0.0;
  if(mat>0.5&&mat<1.5){ vec2 q=vec2(dot(vW.xz,vec2(0.71,0.71))*1.3, vW.y*14.0+dot(vW.xz,vec2(-0.71,0.71))*24.0);
    base*=0.80+0.34*vn(q)+0.1*vn(q*vec2(6.0,0.3)); }
  else if(mat>1.5&&mat<2.5){ float s1=vn(vW.xz*2.2+vW.y*1.7), s2=vn(vec2(vW.x+vW.z,vW.y)*6.0);
    base*=0.66+0.42*s1+0.16*s2; float crack=smoothstep(0.03,0.0,abs(vn(vW.xz*1.3+vW.y*0.9)-0.5)); base*=1.0-crack*0.35; }
  else if(mat>2.5&&mat<3.5){ gloss=1.0; }
  else if(mat>3.5){ gloss=0.7; base*=0.9+0.2*vn(vW.xz*4.0); }
  vec3 V=normalize(uCam-vW); float ndl=max(dot(n,uSun),0.0); float sh=shade(vW,n);
  vec3 amb=mix(vec3(0.16,0.09,0.12),vec3(0.36,0.30,0.58),n.y*0.5+0.5);
  vec3 sun=vec3(1.0,0.80,0.60)*2.1*ndl*sh;
  vec3 H=normalize(uSun+V); float sp=pow(max(dot(n,H),0.0),60.0+gloss*200.0)*(uSpec+gloss*0.8)*sh*3.0;
  float rim=pow(1.0-max(dot(n,V),0.0),4.0)*(0.35+gloss*0.6);
  vec3 c=base*(amb+sun)+sp+rim*vec3(0.95,0.6,0.85)*0.35;
  if(gloss>0.0) c+=skyCol(reflect(-V,n))*0.18*gloss;
  c=mix(c,base*2.4,uEmit*(0.75+0.25*sin(uTime*2.0+vW.y*0.5)));
  if(uSkin>0.5){ float wr=max((dot(n,uSun)+0.55)/1.55,0.0); float sh2=mix(0.55,1.0,sh);
    c=base*(amb*1.15+vec3(1.0,0.93,0.84)*1.75*wr*sh2)+base*vec3(1.0,0.32,0.22)*0.5*wr*(1.0-ndl)+vec3(1.0,0.95,0.9)*pow(max(dot(n,H),0.0),22.0)*0.05*sh+rim*vec3(1.0,0.72,0.6)*0.3; }
  o=vec4(finish(c,vW),uAlpha);
}`);
const P_WATER=prog(`
layout(location=0) in vec3 aP; uniform mat4 uVP; uniform vec3 uOff; out vec3 vW;
void main(){vW=aP+uOff;gl_Position=uVP*vec4(vW,1.0);}`,`
in vec3 vW; uniform float uTime; out vec4 o;
${LIGHT}
vec3 wave(vec2 p){ vec3 r=vec3(0.0);
  const int N=5; vec2 D[5]=vec2[5](vec2(1.0,0.2),vec2(-0.5,1.0),vec2(0.8,-0.7),vec2(-0.9,-0.3),vec2(0.2,1.0));
  float A[5]=float[5](0.10,0.07,0.05,0.03,0.02), K[5]=float[5](0.28,0.42,0.75,1.4,2.3), S[5]=float[5](1.1,1.3,1.7,2.4,3.1);
  for(int i=0;i<N;i++){ vec2 d=normalize(D[i]); float ph=dot(d,p)*K[i]+uTime*S[i]; r.x+=A[i]*sin(ph); r.yz+=A[i]*K[i]*cos(ph)*d; }
  return r; }
void main(){
  vec3 wv=wave(vW.xz); vec3 n=normalize(vec3(-wv.y,1.0,-wv.z));
  vec3 V=normalize(uCam-vW); float fr=0.03+0.97*pow(1.0-max(dot(n,V),0.0),5.0);
  vec3 deep=vec3(0.01,0.03,0.09), shal=vec3(0.02,0.20,0.26);
  vec3 body=mix(deep,shal,clamp(0.5+wv.x*3.0,0.0,1.0));
  vec3 refl=skyCol(reflect(-V,n));
  float sh=shade(vW,vec3(0.0,1.0,0.0));
  vec3 c=mix(body,refl,fr*0.9)*(0.65+0.35*sh);
  vec3 H=normalize(uSun+V); c+=vec3(1.0,0.9,0.75)*pow(max(dot(n,H),0.0),400.0)*12.0*sh;
  c+=vec3(0.9)*smoothstep(0.16,0.22,wv.x)*0.25;
  o=vec4(finish(c,vW),1.0);
}`);
const P_SKY=prog(`
layout(location=0) in vec2 aP; out vec2 vP; void main(){vP=aP;gl_Position=vec4(aP,0.9999,1.0);}`,`
in vec2 vP; uniform mat4 uInv; uniform float uTime; out vec4 o;
${LIGHT}
${HASH}
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float s=0.0,a=0.5; for(int i=0;i<5;i++){ s+=a*noise(p); p*=2.03; a*=0.5; } return s; }
void main(){
  vec4 w=uInv*vec4(vP,1.0,1.0); vec3 d=normalize(w.xyz/w.w-uCam);
  vec3 c=skyCol(d);
  if(d.y>0.0){ vec2 uv=d.xz/(d.y+0.08)*1.4+vec2(uTime*0.012,uTime*0.004);
    float cl=smoothstep(0.48,0.8,fbm(uv)); float lit=fbm(uv*1.7+3.0); float sd=max(dot(d,uSun),0.0);
    vec3 cc=mix(vec3(0.62,0.42,0.70),vec3(1.15,0.78,0.60),lit*0.7+pow(sd,3.0)*0.6);
    c=mix(c,cc,cl*smoothstep(0.0,0.2,d.y)*0.85); }
  o=vec4(pow(aces(c*0.7),vec3(1.0/2.2)),1.0);
}`);
const P_DEPTH=prog(`
layout(location=0) in vec3 aP; uniform mat4 uLVP,uM; void main(){gl_Position=uLVP*uM*vec4(aP,1.0);}`,`
out vec4 o; void main(){o=vec4(1.0);}`);
const P_CROWD=prog(`
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aC;
layout(location=3) in vec4 aI; layout(location=4) in vec3 aK;
uniform mat4 uVP; uniform float uTime,uHype; uniform vec3 uOff; out vec3 vN,vC,vW;
void main(){
  vec3 p=aP; float ph=aI.w;
  bool shirt=aC.r>0.99&&aC.g<0.01; bool arm=shirt&&aC.b<0.9;
  float wave=0.5+0.5*sin(uTime*(6.0+ph*4.0)+ph*40.0);
  if(arm&&p.y>1.15) { float up=(p.y-1.15)*(0.4+uHype*1.4)*wave*step(0.35,fract(ph*7.3)); p.y+=up; p.x*=1.0-up*0.4; }
  float jump=max(0.0,sin(uTime*(4.0+ph*3.0)+ph*25.0))*(0.03+0.22*uHype*step(0.3,fract(ph*3.1)));
  if(aI.x>0.0) p.x=-p.x;
  vec3 w=aI.xyz+uOff+p+vec3(0.0,jump,0.0);
  vW=w; vN=aN*vec3(aI.x>0.0?-1.0:1.0,1.0,1.0); vC=shirt?aK:aC; gl_Position=uVP*vec4(w,1.0);
}`,`
in vec3 vN,vC,vW; out vec4 o;
${LIGHT}
void main(){ vec3 n=normalize(vN); vec3 base=pow(vC,vec3(2.2));
  vec3 c=base*(mix(vec3(0.10,0.11,0.12),vec3(0.30,0.40,0.58),n.y*0.5+0.5)+vec3(1.0,0.94,0.84)*1.9*max(dot(n,uSun),0.0));
  o=vec4(finish(c,vW),1.0); }`);
const P_PART=prog(`
layout(location=0) in vec4 aP; layout(location=1) in vec3 aC; uniform mat4 uVP; uniform float uPx,uMax; out float vL; out vec3 vC;
void main(){gl_Position=uVP*vec4(aP.xyz,1.0);vL=aP.w;vC=aC;gl_PointSize=min(uMax,uPx*(0.6+vL)/gl_Position.w);}`,`
in float vL; in vec3 vC; uniform vec3 uB; uniform float uFade,uSq; out vec4 o;
void main(){vec2 q=gl_PointCoord-0.5; if(uSq<0.5&&dot(q,q)>0.25) discard; if(uSq>0.5&&abs(q.y)>0.22) discard;
  float a=uSq>0.5?1.0:smoothstep(0.25,0.12,dot(q,q));
  o=vec4(mix(uB,vC,clamp(vL*uFade+1.0-uFade,0.0,1.0)),a*clamp(vL*3.0,0.0,1.0));}`);

/* screen effects: glow (bloom), colors, soft lens edges */
const QUAD_VS=`layout(location=0) in vec2 aP; out vec2 vU; void main(){vU=aP*0.5+0.5;gl_Position=vec4(aP,0.0,1.0);}`;
const P_BRIGHT=prog(QUAD_VS,`in vec2 vU; uniform sampler2D uT; out vec4 o;
void main(){ vec3 c=texture(uT,vU).rgb; float l=max(c.r,max(c.g,c.b)); o=vec4(c*smoothstep(0.9,1.0,l),1.0); }`);
const P_BLUR=prog(QUAD_VS,`in vec2 vU; uniform sampler2D uT; uniform vec2 uDir; out vec4 o;
void main(){ vec3 c=texture(uT,vU).rgb*0.227;
  c+=(texture(uT,vU+uDir*1.385).rgb+texture(uT,vU-uDir*1.385).rgb)*0.316;
  c+=(texture(uT,vU+uDir*3.231).rgb+texture(uT,vU-uDir*3.231).rgb)*0.070; o=vec4(c,1.0); }`);
const P_POST=prog(QUAD_VS,`in vec2 vU; uniform sampler2D uS,uB; uniform float uTime,uHurt,uBloom; out vec4 o;
${HASH}
void main(){ vec2 d=vU-0.5; float r=dot(d,d); float ca=0.0012+r*0.006;
  vec3 c=vec3(texture(uS,vU+d*ca).r,texture(uS,vU).g,texture(uS,vU-d*ca).b);
  c+=texture(uB,vU).rgb*0.45*uBloom;
  float l=dot(c,vec3(0.299,0.587,0.114)); c=mix(vec3(l),c,1.12); c=(c-0.5)*1.06+0.5;
  c*=1.0-r*0.6; c=mix(c,vec3(1.0,0.15,0.08),uHurt*r*1.6);
  c+=(hash(vU*vec2(1931.0,1171.0)+fract(uTime))-0.5)*0.018;
  o=vec4(c,1.0); }`);
const post={w:0,h:0};
function makeTexFB(w,h){ const t=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,t);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);
  for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
  const f=gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER,f); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
  return {t,f,w,h}; }
function ensurePost(w,h){
  if(post.w===w&&post.h===h) return;
  for(const k of ['scene','b1','b2']) if(post[k]){ gl.deleteTexture(post[k].t); gl.deleteFramebuffer(post[k].f); }
  if(post.ms){ gl.deleteFramebuffer(post.ms); gl.deleteRenderbuffer(post.rc); gl.deleteRenderbuffer(post.rd); }
  const samples=Math.min(4,gl.getParameter(gl.MAX_SAMPLES));
  post.ms=gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER,post.ms);
  post.rc=gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER,post.rc); gl.renderbufferStorageMultisample(gl.RENDERBUFFER,samples,gl.RGBA8,w,h);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,post.rc);
  post.rd=gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER,post.rd); gl.renderbufferStorageMultisample(gl.RENDERBUFFER,samples,gl.DEPTH_COMPONENT24,w,h);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,post.rd);
  post.scene=makeTexFB(w,h); post.b1=makeTexFB(Math.max(1,w>>2),Math.max(1,h>>2)); post.b2=makeTexFB(Math.max(1,w>>2),Math.max(1,h>>2));
  gl.bindFramebuffer(gl.FRAMEBUFFER,null); post.w=w; post.h=h;
}
function fsq(){ gl.bindVertexArray(skyVAO); gl.drawArrays(gl.TRIANGLES,0,3); }
function runPost(hurt){
  const w=post.w,h=post.h;
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,post.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,post.scene.f);
  gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
  gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
  gl.bindFramebuffer(gl.FRAMEBUFFER,post.b1.f); gl.viewport(0,0,post.b1.w,post.b1.h);
  gl.useProgram(P_BRIGHT.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,post.scene.t); gl.uniform1i(P_BRIGHT.u.uT,0); fsq();
  gl.useProgram(P_BLUR.p); gl.uniform1i(P_BLUR.u.uT,0);
  for(let i=0;i<3;i++){
    gl.bindFramebuffer(gl.FRAMEBUFFER,post.b2.f); gl.bindTexture(gl.TEXTURE_2D,post.b1.t); gl.uniform2f(P_BLUR.u.uDir,(1+i)/post.b1.w,0); fsq();
    gl.bindFramebuffer(gl.FRAMEBUFFER,post.b1.f); gl.bindTexture(gl.TEXTURE_2D,post.b2.t); gl.uniform2f(P_BLUR.u.uDir,0,(1+i)/post.b1.h); fsq(); }
  gl.bindFramebuffer(gl.FRAMEBUFFER,null); gl.viewport(0,0,w,h);
  gl.useProgram(P_POST.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,post.scene.t); gl.uniform1i(P_POST.u.uS,0);
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D,post.b1.t); gl.uniform1i(P_POST.u.uB,2); gl.activeTexture(gl.TEXTURE0);
  gl.uniform1f(P_POST.u.uTime,time); gl.uniform1f(P_POST.u.uHurt,hurt); gl.uniform1f(P_POST.u.uBloom,ES.get().bloom?1:0); fsq();
  gl.enable(gl.DEPTH_TEST);
}
const postOn=()=>ES.get().quality!=='low';

/* shadow map */
const SHADOW=2048, shadowTex=gl.createTexture(), shadowFB=gl.createFramebuffer();
gl.bindTexture(gl.TEXTURE_2D,shadowTex);
gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,SHADOW,SHADOW,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
gl.bindFramebuffer(gl.FRAMEBUFFER,shadowFB); gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shadowTex,0);
gl.bindFramebuffer(gl.FRAMEBUFFER,null);
const skyVAO=gl.createVertexArray(); gl.bindVertexArray(skyVAO);
{ const b=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,b); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0); }
gl.bindVertexArray(null);

/* ---------- mesh builders ---------- */
function quad(a,A,B,C,D,n,c){for(const p of [A,B,C,A,C,D])a.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2]);}
function box(a,cx,cy,cz,sx,sy,sz,c,yaw=0){
  const co=Math.cos(yaw),si=Math.sin(yaw);
  const P=(x,y,z)=>[cx+x*co+z*si,cy+y,cz-x*si+z*co], N=(x,y,z)=>[x*co+z*si,y,-x*si+z*co];
  const X=sx/2,Y=sy/2,Z=sz/2;
  quad(a,P(-X,Y,-Z),P(X,Y,-Z),P(X,Y,Z),P(-X,Y,Z),[0,1,0],c);
  quad(a,P(-X,-Y,-Z),P(-X,-Y,Z),P(X,-Y,Z),P(X,-Y,-Z),[0,-1,0],c);
  quad(a,P(-X,-Y,Z),P(-X,Y,Z),P(X,Y,Z),P(X,-Y,Z),N(0,0,1),c);
  quad(a,P(-X,-Y,-Z),P(X,-Y,-Z),P(X,Y,-Z),P(-X,Y,-Z),N(0,0,-1),c);
  quad(a,P(X,-Y,-Z),P(X,-Y,Z),P(X,Y,Z),P(X,Y,-Z),N(1,0,0),c);
  quad(a,P(-X,-Y,-Z),P(-X,Y,-Z),P(-X,Y,Z),P(-X,-Y,Z),N(-1,0,0),c);
}
function beam(a,p0,p1,w,c,h=w){
  const f=nrm(sub(p1,p0)), r=nrm(cross(f,Math.abs(f[1])>.95?[1,0,0]:[0,1,0])), u=cross(r,f);
  const o=(p,i,j)=>add3(add3(p,scl(r,i*w/2)),scl(u,j*h/2));
  const a0=o(p0,-1,-1),a1=o(p0,1,-1),a2=o(p0,1,1),a3=o(p0,-1,1),b0=o(p1,-1,-1),b1=o(p1,1,-1),b2=o(p1,1,1),b3=o(p1,-1,1);
  quad(a,a0,a1,b1,b0,scl(u,-1),c);quad(a,a3,b3,b2,a2,u,c);quad(a,a1,a2,b2,b1,r,c);quad(a,a0,b0,b3,a3,scl(r,-1),c);
  quad(a,a0,a3,a2,a1,scl(f,-1),c);quad(a,b0,b1,b2,b3,f,c);
}
function cyl(a,cx,cy,cz,r,h,seg,c,top=c,stripe=null){
  for(let i=0;i<seg;i++){
    const a0=i/seg*Math.PI*2,a1=(i+1)/seg*Math.PI*2,am=(a0+a1)/2, tc=stripe&&i%2?stripe:top;
    const p=(an,y)=>[cx+Math.cos(an)*r,cy+y,cz+Math.sin(an)*r];
    quad(a,p(a0,0),p(a0,h),p(a1,h),p(a1,0),[Math.cos(am),0,Math.sin(am)],stripe&&i%2?stripe:c);
    quad(a,[cx,cy+h,cz],p(a1,h),p(a0,h),[cx,cy+h,cz],[0,1,0],tc);
    quad(a,[cx,cy,cz],p(a0,0),p(a1,0),[cx,cy,cz],[0,-1,0],c);
  }
}
function ball(a,cx,cy,cz,r,c,lat=8,lon=12,smooth=true,sx=1,sy=1,sz=1){
  for(let i=0;i<lat;i++)for(let j=0;j<lon;j++){
    const t0=i/lat*Math.PI,t1=(i+1)/lat*Math.PI,f0=j/lon*Math.PI*2,f1=(j+1)/lon*Math.PI*2;
    const u=(t,f)=>[Math.sin(t)*Math.cos(f),Math.cos(t),Math.sin(t)*Math.sin(f)];
    const p=(t,f)=>{const v=u(t,f);return [cx+r*v[0]*sx,cy+r*v[1]*sy,cz+r*v[2]*sz];};
    if(smooth){ const V=[[t0,f0],[t0,f1],[t1,f1],[t0,f0],[t1,f1],[t1,f0]];
      for(const [t,f] of V){const q=p(t,f),n=u(t,f);a.push(q[0],q[1],q[2],n[0],n[1],n[2],c[0],c[1],c[2]);} }
    else quad(a,p(t0,f0),p(t0,f1),p(t1,f1),p(t1,f0),nrm(u((t0+t1)/2,(f0+f1)/2)),c);
  }
}
function mesh(arr){
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.STATIC_DRAW);
  for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12);}
  gl.bindVertexArray(null);return {vao,n:arr.length/9,buf:b};
}
/* smooth box with rounded edges (looks soft and padded) */
function rbox(a,cx,cy,cz,sx,sy,sz,r,col,seg=2){
  const h=[sx/2,sy/2,sz/2]; r=Math.max(0.002,Math.min(r,h[0]*0.98,h[1]*0.98,h[2]*0.98));
  const L=hh=>{ const o=[-hh]; for(let k=1;k<=seg;k++) o.push(-hh+r*k/seg); for(let k=0;k<=seg;k++) o.push(hh-r+r*k/seg);
    return o.filter((v,i)=>i===0||v>o[i-1]+1e-6); };
  const Ls=[L(h[0]),L(h[1]),L(h[2])];
  const P=q=>{ const inn=[0,1,2].map(i=>Math.max(-(h[i]-r),Math.min(h[i]-r,q[i]))); let n=[q[0]-inn[0],q[1]-inn[1],q[2]-inn[2]];
    const l=Math.hypot(n[0],n[1],n[2])||1; n=[n[0]/l,n[1]/l,n[2]/l]; return [[cx+inn[0]+n[0]*r,cy+inn[1]+n[1]*r,cz+inn[2]+n[2]*r],n]; };
  for(let ax=0;ax<3;ax++) for(const s of [-1,1]){
    const u=(ax+1)%3, v=(ax+2)%3, Lu=Ls[u], Lv=Ls[v];
    for(let i=0;i<Lu.length-1;i++) for(let j=0;j<Lv.length-1;j++){
      const pt=(ii,jj)=>{ const q=[0,0,0]; q[ax]=s*h[ax]; q[u]=Lu[ii]; q[v]=Lv[jj]; return P(q); };
      const A=pt(i,j),Bq=pt(i+1,j),C=pt(i+1,j+1),D=pt(i,j+1);
      for(const V of [A,Bq,C,A,C,D]) a.push(V[0][0],V[0][1],V[0][2],V[1][0],V[1][1],V[1][2],col[0],col[1],col[2]);
    }
  }
}
function meshDel(m){ if(m&&m.buf){ gl.deleteBuffer(m.buf); gl.deleteVertexArray(m.vao); } }
const meshCache=new Map();
function cachedMesh(key,build){ let m=meshCache.get(key); if(!m){ const a=[]; build(a); m=mesh(a); meshCache.set(key,m); } return m; }
/* ---------- particles ---------- */
function makeP(cols,fadeTo,fade,sq){ const buf=gl.createBuffer(), vao=gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  gl.bufferData(gl.ARRAY_BUFFER,3000*28,gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,4,gl.FLOAT,false,28,0);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1,3,gl.FLOAT,false,28,16); gl.bindVertexArray(null);
  return {buf,vao,d:new Float32Array(3000*11),out:new Float32Array(3000*7),n:0,cols,fadeTo,fade,sq}; }
function spawn(s,x,y,z,vx,vy,vz,life,col){ if(s.n>=3000) return; const c=col||s.cols[(Math.random()*s.cols.length)|0];
  s.d.set([x,y,z,vx,vy,vz,life,life,c[0],c[1],c[2]],s.n*11); s.n++; }
function stepP(s,dt,g,drag=1.5){ for(let i=0;i<s.n;i++){ const o=i*11; s.d[o+6]-=dt; if(s.d[o+6]<=0){ s.d.copyWithin(o,(s.n-1)*11,s.n*11); s.n--; i--; continue; }
  s.d[o+4]-=g*dt; s.d[o+3]*=1-dt*drag; s.d[o+5]*=1-dt*drag; s.d[o]+=s.d[o+3]*dt; s.d[o+1]+=s.d[o+4]*dt; s.d[o+2]+=s.d[o+5]*dt; } }
function inv4(m){ const a=m,o=new Array(16);
  const b00=a[0]*a[5]-a[1]*a[4],b01=a[0]*a[6]-a[2]*a[4],b02=a[0]*a[7]-a[3]*a[4],b03=a[1]*a[6]-a[2]*a[5],b04=a[1]*a[7]-a[3]*a[5],b05=a[2]*a[7]-a[3]*a[6],
    b06=a[8]*a[13]-a[9]*a[12],b07=a[8]*a[14]-a[10]*a[12],b08=a[8]*a[15]-a[11]*a[12],b09=a[9]*a[14]-a[10]*a[13],b10=a[9]*a[15]-a[11]*a[13],b11=a[10]*a[15]-a[11]*a[14];
  const d=1/(b00*b11-b01*b10+b02*b09+b03*b08-b04*b07+b05*b06);
  o[0]=(a[5]*b11-a[6]*b10+a[7]*b09)*d;o[1]=(a[2]*b10-a[1]*b11-a[3]*b09)*d;o[2]=(a[13]*b05-a[14]*b04+a[15]*b03)*d;o[3]=(a[10]*b04-a[9]*b05-a[11]*b03)*d;
  o[4]=(a[6]*b08-a[4]*b11-a[7]*b07)*d;o[5]=(a[0]*b11-a[2]*b08+a[3]*b07)*d;o[6]=(a[14]*b02-a[12]*b05-a[15]*b01)*d;o[7]=(a[8]*b05-a[10]*b02+a[11]*b01)*d;
  o[8]=(a[4]*b10-a[5]*b08+a[7]*b06)*d;o[9]=(a[1]*b08-a[0]*b10-a[3]*b06)*d;o[10]=(a[12]*b04-a[13]*b02+a[15]*b00)*d;o[11]=(a[9]*b02-a[8]*b04-a[11]*b00)*d;
  o[12]=(a[5]*b07-a[4]*b09-a[6]*b06)*d;o[13]=(a[0]*b09-a[1]*b07+a[2]*b06)*d;o[14]=(a[13]*b01-a[12]*b03-a[14]*b00)*d;o[15]=(a[8]*b03-a[9]*b01+a[10]*b00)*d;
  return o; }
