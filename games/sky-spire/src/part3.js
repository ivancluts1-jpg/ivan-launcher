
/* ---------- the tower: every platform, made once ---------- */
const PL=[];
(function buildTower(){
  // every kind of platform can show up from level 2, harder ones just get faster and smaller later on
  const KINDS=[['wood',3],['stone',2],['small',1],['ice',1],['mover',1.4],['lift',1.1],['spin',1.2],['crumble',1.2],['blink',1],['bounce',0.55],['beam',1],['hammer',1.2]];
  const TOT=KINDS.reduce((s,k)=>s+k[1],0);
  let th=-0.35, prevW=0, prev='', prevRad=6;
  for(let i=0;i<=LEVELS;i++){
    const k=Math.min(1,i/LEVELS), r=rng(1000+i*7919);
    let type='wood';
    if(i===0) type='base'; else if(i===LEVELS) type='top'; else if(i%CPE===0) type='cp';
    else if(i===1) type='wood';
    else { for(let t=0;t<6;t++){ let x=r()*TOT; for(const [n,wt] of KINDS){ x-=wt; if(x<=0){ type=n; break; } }
        const hard=t=>['spin','crumble','blink','hammer','bounce','beam'].includes(t);
        if(type!==prev&&!(hard(type)&&hard(prev)&&r()<0.5)) break; } }
    let w=2.2,d=2;
    switch(type){
      case 'wood': w=2.8-k*0.9; d=2.2-k*0.55; break;
      case 'stone': w=2.3-k*0.6; d=2.2-k*0.5; break;
      case 'small': w=1.5-k*0.25; d=1.5-k*0.25; break;
      case 'ice': w=2.3-k*0.4; d=2.0-k*0.3; break;
      case 'mover': w=1.9-k*0.35; d=1.8-k*0.3; break;
      case 'lift': w=2.0-k*0.3; d=1.9-k*0.3; break;
      case 'spin': w=3.0; d=2.7; break;
      case 'crumble': w=2.3-k*0.4; d=2.0-k*0.3; break;
      case 'blink': w=2.2-k*0.3; d=2.0-k*0.3; break;
      case 'bounce': w=1.8; d=1.8; break;
      case 'beam': w=3.8; d=0.75-k*0.15; break;
      case 'hammer': w=2.6; d=2.3; break;
      case 'cp': w=5.4; d=3.7; break;
      case 'top': w=6; d=5.6; break;
    }
    const rad=type==='base'?0:RSP+0.65+d/2+(type==='cp'||type==='top'?0.25:r()*1.5);
    if(i>0){
      // gap from edge to edge: about 1 m at the start, up to about 3 m near the top
      let gap=1.15+r()*0.85+k*1.3; if(type==='mover'||type==='bounce') gap*=0.6; if(prev==='bounce') gap*=0.8;
      if(i===1) gap=0.6;
      const dist=gap+prevW/2+w/2, ra=(rad+prevRad)/2;
      th+=Math.min(1.25,dist/ra);
    }
    prevW=type==='base'?0:w; prev=type; prevRad=rad||6;
    const P_={i,th,rad,y:i*DY,type,w,d,h:type==='cp'||type==='top'?0.7:type==='beam'?0.35:0.45,
      x:Math.cos(th)*rad,z:Math.sin(th)*rad,yaw:Math.atan2(-Math.cos(th),-Math.sin(th)),
      tx:-Math.sin(th),tz:Math.cos(th),nx:Math.cos(th),nz:Math.sin(th),mv:null,seed:r()};
    if(type==='mover') P_.mv={amp:0.9+k*1.1,w:1.0+k*1.4,ph:r()*6};
    if(type==='lift') P_.mv={amp:0.45,w:1.45+k*1.3,ph:r()*6,y:true};
    if(type==='spin') P_.ob={w:(1.7+k*1.8)*(r()<.5?-1:1),ph:r()*6,half:1.45};
    if(type==='hammer') P_.ob={w:2.1+k*1.5,ph:r()*6,len:2.7,amp:1.05};
    if(type==='blink') P_.ob={per:3.4-k*0.8,on:0.64,ph:r()*6};
    if(type==='crumble') P_.ob={t:0,gone:-1};
    PL.push(P_);
  }
})();
// is this platform there right now? (blink ones vanish, crumble ones fall)
function blinkLeft(p){ const o=p.ob, f=((time+o.ph)%o.per)/o.per; return f<o.on?(o.on-f)*o.per:-1; }
function solidNow(p){
  if(p.safe&&p.safe>time) return true;
  if(p.type==='blink') return blinkLeft(p)>=0;
  if(p.type==='crumble') return !(p.ob.gone>0&&time<p.ob.gone+3.2);
  return true; }
const BASE_R=11;
function platPos(p,t){ if(!p.mv) return [p.x,p.y,p.z]; const o=p.mv.amp*Math.sin(p.mv.w*t+p.mv.ph); if(p.mv.y) return [p.x,p.y+o,p.z]; return [p.x+p.tx*o,p.y,p.z+p.tz*o]; }
function platVel(p,t){ if(!p.mv||p.mv.y) return [0,0]; const v=p.mv.amp*p.mv.w*Math.cos(p.mv.w*t+p.mv.ph); return [p.tx*v,p.tz*v]; }
// where you stand on a platform (base: a spot near the first step)
function standSpot(i){ if(i<=0){ const th=PL[1].th-0.55, r=7.2; return [Math.cos(th)*r,0,Math.sin(th)*r,th]; }
  const p=PL[i], q=platPos(p,time); return [q[0],q[1],q[2],p.th]; }
function faceYaw(th){ return Math.atan2(-Math.sin(th),Math.cos(th)); }

/* ---------- meshes ---------- */
const W1=[1,1,1];
let a=[];
box(a,0,0,0,1,1,1,W1); const M_BOX=mesh(a);
a=[]; ball(a,0,0,0,1,W1,18,28); const M_SPH=mesh(a);
a=[]; cyl(a,0,0,0,1,1,40,W1); const M_CYL=mesh(a);
const C={wood:hex('#b87a43'),wood2:hex('#9c6436'),wood3:hex('#c98b52'),iron:hex('#3a3340'),stone:hex('#a39585'),stone2:hex('#8c7f72'),
  ice:hex('#bfeaff'),crys:hex('#b26bff'),gold:hex('#f5c542'),moss:hex('#6f8a4a'),hood:hex('#6d28d9'),pants:hex('#1f1b2e'),shoe:hex('#f1edf7')};
function platMesh(p){
  const key=p.type+'|'+p.w.toFixed(2)+'|'+p.d.toFixed(2);
  return cachedMesh(key,a=>{
    const w=p.w,d=p.d,h=p.h;
    if(p.type==='wood'){ const n=Math.max(3,Math.round(d/0.5));
      for(let j=0;j<n;j++){ const z=-d/2+(j+0.5)*d/n, c=[C.wood,C.wood2,C.wood3][j%3]; rbox(a,0,-0.12,z,w,0.22,d/n-0.05,0.05,c,2); }
      rbox(a,-w/2+0.25,-0.32,0,0.16,0.2,d*0.96,0.05,C.iron,1); rbox(a,w/2-0.25,-0.32,0,0.16,0.2,d*0.96,0.05,C.iron,1); }
    else if(p.type==='stone'||p.type==='small'){ rbox(a,0,-h/2,0,w,h,d,0.12,C.stone,3); rbox(a,0,-h-0.05,0,w*0.8,0.18,d*0.8,0.08,C.stone2,2); }
    else if(p.type==='ice'){ rbox(a,0,-h/2,0,w,h,d,0.16,C.ice,3); }
    else if(p.type==='lift'){ rbox(a,0,-h/2,0,w,h,d,0.12,hex('#3f5a63'),3); rbox(a,0,-0.035,0,w*0.86,0.08,d*0.86,0.03,hex('#7ad3e0'),2); }
    else if(p.type==='spin'||p.type==='hammer'){ rbox(a,0,-h/2,0,w,h,d,0.14,C.stone,3); rbox(a,0,-0.03,0,w*0.9,0.06,d*0.88,0.03,hex('#c9b9a6'),2); }
    else if(p.type==='crumble'){ const n=4; for(let j=0;j<n;j++) for(let q=0;q<2;q++) rbox(a,-w/2+(q+0.5)*w/2,-h/2-(j+q)%2*0.03,-d/2+(j+0.5)*d/n,w/2-0.06,h,d/n-0.06,0.06,(j+q)%2?hex('#9a7b62'):hex('#87684f'),2); }
    else if(p.type==='blink'){ rbox(a,0,-h/2,0,w,h,d,0.16,hex('#b78cf0'),3); }
    else if(p.type==='bounce'){ rbox(a,0,-h/2,0,w,h,d,0.2,hex('#3a3340'),3); rbox(a,0,0.02,0,w*0.82,0.12,d*0.82,0.06,hex('#ff4fa3'),3); }
    else if(p.type==='beam'){ rbox(a,0,-h/2,0,w,h,d,0.08,C.wood2,2); rbox(a,0,-0.02,0,w*0.98,0.05,d*0.5,0.02,C.wood3,1); }
    else if(p.type==='mover'){ rbox(a,0,-h/2,0,w,h,d,0.12,hex('#4b3f63'),3); rbox(a,0,-0.035,0,w*0.86,0.08,d*0.86,0.03,hex('#8f7ab8'),2); }
    else if(p.type==='cp'){ rbox(a,0,-h/2,0,w,h,d,0.18,C.stone,3); rbox(a,0,-0.04,0,w*0.92,0.1,d*0.9,0.05,hex('#d9cfc2'),2); }
    else if(p.type==='top'){ rbox(a,0,-h/2,0,w,h,d,0.25,C.gold,3); }
  });
}
// glowing parts: drawn bright
const M_CPRING=(()=>{ const a=[]; rbox(a,0,0,0,1,0.08,1,0.03,W1,2); return mesh(a); })();
// the big round island at the bottom
const M_BASE=(()=>{ const a=[]; cyl(a,0,-2.2,0,BASE_R,2.2,64,C.stone,C.moss); cyl(a,0,-4.6,0,BASE_R*0.8,2.4,48,C.stone2); cyl(a,0,-7,0,BASE_R*0.5,2.4,40,C.stone2); return mesh(a); })();
// a piece of the tower (6 m tall)
const SEG_H=6;
const M_SPIRE=(()=>{ const a=[]; cyl(a,0,0,0,RSP,SEG_H,48,C.stone);
  cyl(a,0,-0.18,0,RSP+0.16,0.36,48,C.stone2,C.stone2);
  return mesh(a); })();
const M_VEIN=(()=>{ const a=[]; for(let k=0;k<6;k++){ const an=k/6*Math.PI*2+0.3, x=Math.cos(an)*(RSP+0.02), z=Math.sin(an)*(RSP+0.02);
    for(let s=0;s<4;s++){ const y0=0.4+s*1.35, y1=y0+0.9+((k+s)%3)*0.18; beam(a,[x,y0,z],[x+Math.cos(an+1.6)*0.25,y1,z+Math.sin(an+1.6)*0.25],0.09,W1,0.05); } }
  return mesh(a); })();
// crown on top of the tower
const M_CROWN=(()=>{ const a=[]; ball(a,0,0,0,1,W1,20,28,true,1,2.2,1); return mesh(a); })();
// floating rocks
const M_ROCK=(()=>{ const a=[]; const R=rng(42);
  const n=(x,y,z)=>0.82+0.3*Math.sin(x*3.1+y*1.7)*Math.cos(z*2.3-x)+0.12*Math.sin(x*9+z*7);
  for(let i=0;i<10;i++)for(let j=0;j<16;j++){ const t0=i/10*Math.PI,t1=(i+1)/10*Math.PI,f0=j/16*Math.PI*2,f1=(j+1)/16*Math.PI*2;
    const P=(t,f)=>{ const u=[Math.sin(t)*Math.cos(f),Math.cos(t),Math.sin(t)*Math.sin(f)], k=n(u[0],u[1],u[2])*(u[1]<0?1.25:0.85); return [u[0]*k*1.3,u[1]*k*(u[1]<0?1.6:0.6),u[2]*k*1.3]; };
    const A=P(t0,f0),B=P(t0,f1),Cq=P(t1,f1),D=P(t1,f0), nn=nrm(cross(sub(Cq,A),sub(B,A)));
    const col=i<3?C.moss:C.stone2; quad(a,A,B,Cq,D,scl(nn,-1),col); }
  return mesh(a); })();
const ROCKS=(()=>{ const R=rng(99), out=[]; for(let i=0;i<190;i++){ const an=R()*Math.PI*2, r=20+R()*70;
  out.push({x:Math.cos(an)*r,y:-10+R()*(LEVELS*DY+60),z:Math.sin(an)*r,s:1.2+R()*4.5,ry:R()*6,sp:(R()-.5)*0.2}); } return out; })();
// far away towers
const FAR=(()=>{ const R=rng(7), out=[]; for(let i=0;i<9;i++){ const an=i/9*Math.PI*2+R()*0.5, r=380+R()*200; out.push({x:Math.cos(an)*r,z:Math.sin(an)*r,rr:6+R()*10,h:300+R()*900}); } return out; })();
// a beam between two points (supports)
function beamMat(p0,p1,t){ const d=sub(p1,p0), L=Math.hypot(d[0],d[1],d[2]), f=scl(d,1/L), r=nrm(cross(f,Math.abs(f[1])>.95?[1,0,0]:[0,1,0])), u=cross(r,f);
  return [f[0]*L,f[1]*L,f[2]*L,0, u[0]*t,u[1]*t,u[2]*t,0, r[0]*t,r[1]*t,r[2]*t,0, (p0[0]+p1[0])/2,(p0[1]+p1[1])/2,(p0[2]+p1[2])/2,1]; }
// water plane
const waterVAO=gl.createVertexArray(); gl.bindVertexArray(waterVAO);
{ const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);const W=500;
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-W,0,-W, W,0,-W, W,0,W, -W,0,-W, W,0,W, -W,0,W]),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0); }
gl.bindVertexArray(null);

/* ---------- people: first person arms, the climber, the slap hand (real looking, from shared/arms.js) ---------- */
const AR=window.EmpowerArms, AV=AR.v;
function fpArm(a,s){
  const X=(x,y,z)=>[x*s,y,z];
  const E=X(0.37,-0.6,-0.2), W=X(0.25,-0.335,-0.5);
  const f=AV.nrm(X(-0.2,0.24,-1)), bk=AV.nrm(X(0.78,0.62,0.12)), th=X(-0.62,0.78,0);
  const sx=AV.nrm(AV.perp(th,f));
  const offs=[0.03,0.0105,-0.0105,-0.0295], lens=[[0.044,0.026,0.019],[0.048,0.029,0.021],[0.045,0.027,0.02],[0.035,0.021,0.017]],
    curls=[[0.42,0.62,0.38],[0.5,0.7,0.42],[0.58,0.78,0.48],[0.66,0.86,0.52]], back=[0,0.003,0.002,-0.007];
  const fingers=offs.map((o,j)=>AR.curlFinger(AV.add(AV.add(AV.add(W,AV.mul(f,0.087+back[j])),AV.mul(sx,o)),AV.mul(bk,0.002)),f,bk,lens[j],curls[j]));
  const T0=AV.add(AV.add(AV.add(W,AV.mul(f,0.022)),AV.mul(sx,0.026)),AV.mul(bk,-0.012));
  const T1=AV.add(T0,AV.mul(AV.nrm(AV.add(AV.add(AV.mul(f,0.6),AV.mul(sx,0.55)),AV.mul(bk,-0.45))),0.038));
  const T2=AV.add(T1,AV.mul(AV.nrm(AV.add(AV.add(AV.mul(f,0.85),AV.mul(sx,0.1)),AV.mul(bk,-0.5))),0.031));
  const T3=AV.add(T2,AV.mul(AV.nrm(AV.add(AV.add(AV.mul(f,0.75),AV.mul(sx,-0.15)),AV.mul(bk,-0.6))),0.024));
  AR.arm(a,{S:AV.add(E,AV.mul(AV.nrm(AV.sub(E,W)),0.3)),E,W,hand:{W,f,b:bk,s:th,fingers,thumb:[T0,T1,T2,T3]},sleeve:{color:C.hood,color2:hex('#4c1d95'),to:0.95}});
}
a=[]; fpArm(a,-1); const M_ARML=mesh(a);
a=[]; fpArm(a,1); const M_ARMR=mesh(a);
// the climber you see when you fly: standing 1.8 m tall, feet at 0, facing +Z, right arm up like a superhero
function fist(Wp,f,bk,th){ const sx=AV.nrm(AV.perp(th,f)), offs=[0.03,0.0105,-0.0105,-0.0295], lens=[[0.044,0.026,0.019],[0.048,0.029,0.021],[0.045,0.027,0.02],[0.035,0.021,0.017]];
  const fl=offs.map((o,j)=>AR.curlFinger(AV.add(AV.add(Wp,AV.mul(f,0.085)),AV.mul(sx,o)),f,bk,lens[j],[1.25,1.45,1.0]));
  const T0=AV.add(AV.add(Wp,AV.mul(f,0.03)),AV.mul(sx,0.028)), T1=AV.add(T0,AV.mul(AV.nrm(AV.add(AV.mul(f,0.7),AV.mul(bk,-0.5))),0.035)), T2=AV.add(T1,AV.mul(AV.nrm(AV.add(AV.mul(sx,-0.8),AV.mul(bk,-0.4))),0.03)), T3=AV.add(T2,AV.mul(sx,-0.022));
  return {W:Wp,f,b:bk,s:th,fingers:fl,thumb:[T0,T1,T2,T3]}; }
const M_BODY=(()=>{ const a=[];
  const L=AR.loft, ov=(rx,rz)=>t=>[rx(t),rz(t)];
  for(const sx of [-1,1]){
    L(a,[[0.1*sx,0.98,0],[0.11*sx,0.55,0.03],[0.11*sx,0.1,0]],{side:()=>[1,0,0],rad:ov(t=>0.085-t*0.035,t=>0.09-t*0.04),col:()=>C.pants,seg:18,samples:16});
    L(a,[[0.11*sx,0.06,-0.08],[0.11*sx,0.06,0.16]],{side:()=>[1,0,0],rad:t=>[0.055-t*0.012,0.05-t*0.01],col:()=>C.shoe,seg:16,samples:10,capLen:0.8});
  }
  L(a,[[0,0.9,0],[0,1.15,0.01],[0,1.38,0],[0,1.5,-0.01]],{side:()=>[1,0,0],rad:t=>[0.17+Math.sin(t*3.0)*0.04-t*0.05,0.11+Math.sin(t*3.0)*0.03-t*0.03],col:(t,cs,sn)=>sn>0.6&&t>0.35&&t<0.55?hex('#7c3aed'):C.hood,seg:28,samples:24,capLen:0.5});
  L(a,[[0,1.48,0],[0,1.6,0.01]],{side:()=>[1,0,0],rad:()=>[0.055,0.055],col:()=>hex('#e2a989'),seg:16,samples:6});
  ball(a,0,1.7,0.01,0.115,hex('#e2a989'),20,28,true,0.92,1.08,1);
  ball(a,0,1.745,-0.012,0.122,hex('#3a2416'),18,26,true,0.97,0.86,1.03);
  ball(a,0,1.69,0.098,0.022,hex('#d99a78'),8,10);
  return mesh(a); })();
const M_BODYARMS=(()=>{ const a=[];
  const sh={color:C.hood,color2:hex('#4c1d95'),to:0.6};
  { const S=[-0.2,1.43,0], W=[-0.16,2.05,0.1], E=AR.elbow(S,W,0.3,0.28,[-1,0,0.2]);
    AR.arm(a,{S,E,W,hand:fist(W,[0,1,0.12],[0,0.1,-1],[1,0,0]),sleeve:sh}); }
  { const S=[0.2,1.43,0], W=[0.31,0.98,0.06], E=AR.elbow(S,W,0.3,0.28,[1,0,-0.3]);
    AR.arm(a,{S,E,W,hand:fist(W,[0.1,-1,0.05],[1,0,0],[0,0,1]),sleeve:sh}); }
  return mesh(a); })();
// the giant slap hand: an open hand, wrist at 0, fingers up (+Y), palm facing +Z
const M_HAND=(()=>{ const a=[]; const Wp=[0,0,0], f=[0,1,0], bk=[0,0,-1], th=[1,0,0];
  const offs=[0.032,0.011,-0.011,-0.032], lens=[[0.044,0.026,0.019],[0.048,0.029,0.021],[0.045,0.027,0.02],[0.035,0.021,0.017]];
  const fingers=offs.map((o,j)=>AR.curlFinger([o*1.1,0.087-(j===3?0.008:0),0],f,bk,lens[j],[0.12,0.1,0.06]));
  const T0=[0.026,0.022,0.012], T1=[0.06,0.045,0.018], T2=[0.085,0.07,0.02], T3=[0.1,0.09,0.02];
  AR.hand(a,{W:Wp,f,b:bk,s:th,fingers,thumb:[T0,T1,T2,T3]},AR.tones([0.89,0.67,0.54]));
  AR.loft(a,[[0,-0.25,0.0],[0,0.01,0]],{side:()=>[1,0,0],rad:t=>[0.032+t*0.004,0.024],col:()=>[0.89,0.67,0.54],seg:20,samples:10});
  AR.loft(a,[[0,-0.35,0],[0,-0.16,0]],{side:()=>[1,0,0],rad:()=>[0.05,0.045],col:()=>C.hood,seg:20,samples:8,capLen:0.3});
  return mesh(a); })();

// floating paper lanterns around the tower, and birds
const LANTERNS=(()=>{ const R=rng(555), out=[]; for(let i=0;i<420;i++){ const an=R()*Math.PI*2, r=8+R()*20;
  out.push({an,r,y:-5+R()*(LEVELS*DY+40),s:0.5+R()*0.4,ph:R()*6,sp:0.25+R()*0.35,hue:R()}); } return out; })();
const M_LANT=(()=>{ const a=[]; ball(a,0,0,0,0.42,W1,10,14,true,1,1.25,1); return mesh(a); })();
const M_LCAP=(()=>{ const a=[]; cyl(a,0,0.48,0,0.22,0.08,12,hex('#3a2a20')); cyl(a,0,-0.56,0,0.2,0.06,12,hex('#3a2a20')); return mesh(a); })();
const BIRDS=(()=>{ const R=rng(77), out=[]; for(let i=0;i<14;i++) out.push({r:26+R()*30,an:R()*6.28,w:(0.12+R()*0.12)*(R()<.5?-1:1),dy:(R()-.3)*30,ph:R()*6,fl:7+R()*3}); return out; })();
const M_BIRDB=(()=>{ const a=[]; ball(a,0,0,0,0.16,hex('#2b2233'),6,8,true,1,0.8,2.4); return mesh(a); })();
const M_WING=(()=>{ const a=[]; rbox(a,0.42,0,0,0.85,0.04,0.32,0.02,hex('#2b2233'),1); return mesh(a); })();
