/* =========================================================
   EMPOWER realistic arms
   Builds human arms and hands as smooth meshes for WebGL games.
   Every vertex is 9 numbers: x y z, normal x y z, r g b
   (the same layout Bomb Dash and Lawn Rush use).

   Use it in every game that shows arms:
     <script src="../../shared/arms.js"></script>
     EmpowerArms.arm(a, { S, E, W, hand, sleeve })  // see the games for examples

   Parts: shoulder and biceps, a forearm with real muscle shape that gets
   flat at the wrist, the wrist bone bump, a palm with the thumb muscle,
   fingers with 3 bones each, knuckles, nails, and skin color changes
   (pinker knuckles and finger tips, lighter palms).
   ========================================================= */
(function(){
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const len=a=>Math.hypot(a[0],a[1],a[2]), nrm=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l];};
const lerp=(a,b,t)=>add(a,mul(sub(b,a),t)), perp=(v,ax)=>sub(v,mul(ax,dot(v,ax)));
const mixc=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const smooth=t=>t*t*(3-2*t);
// value from a list of [t, value] keys, smooth between keys
function keys(K,t){ if(t<=K[0][0]) return K[0][1]; for(let i=1;i<K.length;i++) if(t<=K[i][0]){ const k=smooth((t-K[i-1][0])/(K[i][0]-K[i-1][0])); return K[i-1][1]+(K[i][1]-K[i-1][1])*k; } return K[K.length-1][1]; }
function catmull(p0,p1,p2,p3,t){ const t2=t*t,t3=t2*t; return [0,1,2].map(i=>0.5*((2*p1[i])+(-p0[i]+p2[i])*t+(2*p0[i]-5*p1[i]+4*p2[i]-p3[i])*t2+(-p0[i]+3*p1[i]-3*p2[i]+p3[i])*t3)); }

/* a smooth tube through points with an oval cut, rounded ends */
function loft(a,P,o){
  const n=P.length, sm=o.samples||Math.max(10,(n-1)*8), seg=o.seg||16, S=[];
  for(let i=0;i<=sm;i++){ const u=i/sm*(n-1), k=Math.min(n-2,Math.floor(u)), f=u-k;
    S.push(catmull(P[Math.max(0,k-1)],P[k],P[k+1],P[Math.min(n-1,k+2)],f)); }
  const L=[0]; for(let i=1;i<=sm;i++) L.push(L[i-1]+len(sub(S[i],S[i-1]))); const tot=L[sm]||1e-4;
  const R=t=>o.rad(Math.max(0,Math.min(1,t)));
  const frame=i=>{ const T=nrm(sub(S[Math.min(sm,i+1)],S[Math.max(0,i-1)])); const t=L[i]/tot;
    let X=o.side(t); X=nrm(perp(X,T)); return {T,X,Y:cross(T,X),t}; };
  const ring=(c,F,rx,ry,tn,cap)=>{ const out=[];
    for(let j=0;j<=seg;j++){ const an=j/seg*Math.PI*2, cs=Math.cos(an), sn=Math.sin(an);
      const p=add(add(c,mul(F.X,cs*rx)),mul(F.Y,sn*ry));
      let nn=nrm(add(mul(F.X,cs/Math.max(rx,1e-5)),mul(F.Y,sn/Math.max(ry,1e-5))));
      nn=nrm(add(mul(nn,cap?cap[0]:1),mul(F.T,cap?cap[1]:-tn)));
      out.push([p,nn,o.col(F.t,cs,sn)]); }
    return out; };
  const rings=[];
  // start cap
  { const F=frame(0), [rx,ry]=R(0), r=(rx+ry)/2*(o.capLen||1);
    for(let k=5;k>=1;k--){ const ph=k/5*Math.PI/2, c=Math.cos(ph), s=Math.sin(ph);
      rings.push(ring(sub(S[0],mul(F.T,r*s)),F,rx*Math.max(c,0.0001),ry*Math.max(c,0.0001),0,[c,-s])); } }
  for(let i=0;i<=sm;i++){ const F=frame(i), [rx,ry]=R(F.t), e=0.02, A=R(F.t+e), B=R(F.t-e);
    const tn=((A[0]+A[1])-(B[0]+B[1]))/2/(2*e*tot); rings.push(ring(S[i],F,rx,ry,tn)); }
  { const F=frame(sm), [rx,ry]=R(1), r=(rx+ry)/2*(o.capLen||1);
    for(let k=1;k<=5;k++){ const ph=k/5*Math.PI/2, c=Math.cos(ph), s=Math.sin(ph);
      rings.push(ring(add(S[sm],mul(F.T,r*s)),F,rx*Math.max(c,0.0001),ry*Math.max(c,0.0001),0,[c,s])); } }
  const V=v=>a.push(v[0][0],v[0][1],v[0][2],v[1][0],v[1][1],v[1][2],v[2][0],v[2][1],v[2][2]);
  for(let i=0;i<rings.length-1;i++){ const A=rings[i],B=rings[i+1];
    for(let j=0;j<seg;j++){ V(A[j]);V(B[j]);V(B[j+1]);V(A[j]);V(B[j+1]);V(A[j+1]); } }
}

/* little oval blob (muscles, bones under the skin) */
function blob(a,p0,p1,side,rx,ry,col){
  loft(a,[p0,p1],{side:()=>side,rad:t=>{const k=Math.sqrt(Math.max(0.0001,Math.sin(Math.PI*(0.08+t*0.84))));return [rx*k,ry*k];},col:()=>col,seg:16,samples:10,capLen:0.6});
}

const DEF={ skin:[0.89,0.67,0.54], nail:[0.95,0.80,0.74] };
function tones(skin){ return {
  skin, pink:mixc(skin,[0.93,0.52,0.47],0.32), shade:mixc(skin,[0.62,0.40,0.32],0.35), palm:mixc(skin,[1,0.86,0.78],0.35), crease:mixc(skin,[0.45,0.26,0.2],0.55) }; }

/* fingers that curl from a knuckle: gives the joint points */
function curlFinger(K,f,b,lens,curls){
  const ax=nrm(cross(b,f)); let d=f, p=K; const pts=[K];
  const rot=(v,ang)=>add(mul(v,Math.cos(ang)),mul(cross(ax,v),Math.sin(ang)));
  lens.forEach((L,i)=>{ d=nrm(rot(d,curls[i])); p=add(p,mul(d,L)); pts.push(p); });
  return pts;
}
/* fingers that wrap around a round grip: c center, u axis, up and front set the circle */
function wrapFinger(c,up,front,R,startAng,lens,off){
  let ang=startAng; const P=an=>add(add(c,off),mul(add(mul(up,Math.cos(an)),mul(front,Math.sin(an))),R));
  const pts=[P(ang)]; lens.forEach(L=>{ ang+=2*Math.asin(Math.min(1,L/(2*R))); pts.push(P(ang)); }); return pts;
}

/* one finger: tube with knuckle bumps, a nail and pinker tip */
function finger(a,pts,r0,b,tn,isThumb){
  const segL=[]; for(let i=1;i<pts.length;i++) segL.push(len(sub(pts[i],pts[i-1]))); const tot=segL.reduce((x,y)=>x+y,0);
  const jt=[]; let acc=0; segL.forEach(l=>{ acc+=l; jt.push(acc/tot); });
  const d0=nrm(sub(pts[1],pts[0])), dl=nrm(sub(pts[pts.length-1],pts[pts.length-2]));
  let ax=cross(d0,dl); ax=len(ax)<0.05?nrm(cross(b,d0)):nrm(ax);
  const side=t=>{ const d=t<jt[0]?d0:dl; return nrm(cross(ax,mul(d,1))); };
  const back=t=>{ // the back of the finger turns as it curls
    const i=Math.min(pts.length-2,jt.findIndex(x=>t<=x)<0?pts.length-2:jt.findIndex(x=>t<=x));
    const d=nrm(sub(pts[i+1],pts[i])); return nrm(cross(d,ax)); };
  loft(a,[add(pts[0],mul(d0,-r0*0.6)),...pts],{
    side:t=>ax,
    rad:t=>{ let r=r0*(1-0.26*t); for(const j of jt.slice(0,-1)) r+=r0*0.07*Math.exp(-Math.pow((t-j)*14,2)); return [r*1.06,r*0.9]; },
    col:(t,cs,sn)=>{ let c=tn.skin; for(const j of jt.slice(0,-1)) c=mixc(c,tn.pink,0.16*Math.exp(-Math.pow((t-j)*8,2))*Math.max(0,sn));
      c=mixc(c,tn.pink,smooth(Math.max(0,(t-0.82)/0.18))*0.4); if(sn<0) c=mixc(c,tn.palm,-sn*0.3);
      c=mixc(c,tn.crease,0.55*Math.pow(Math.abs(cs),4)); return c; },
    seg:18, samples:(pts.length)*10, capLen:0.85 });
  // nail on the back of the last bone
  const tip=pts[pts.length-1], prev=pts[pts.length-2], dn=nrm(sub(tip,prev)), nb=nrm(cross(dn,ax));
  const rt=r0*0.74, c0=add(add(tip,mul(dn,-rt*1.9)),mul(nb,rt*0.78)), c1=add(add(tip,mul(dn,rt*0.15)),mul(nb,rt*0.62));
  loft(a,[c0,c1],{side:()=>ax,rad:t=>{const k=Math.sqrt(Math.max(0.0001,Math.sin(Math.PI*(0.04+t*0.92))));return [rt*0.82*Math.min(1,k*1.4),rt*0.32*k];},col:t=>mixc(DEF.nail,[1,0.95,0.92],t>0.8?0.6:0),seg:10,samples:6,capLen:0.4});
}

/* a full hand. h = { W wrist, f toward knuckles, b back of hand, s thumb side, fingers:[4 point lists], thumb:[points] } */
function hand(a,h,tn){
  const f=nrm(h.f), b=nrm(perp(h.b,f)); let s=nrm(cross(b,f)); if(dot(s,h.s)<0) s=mul(s,-1);
  const K=h.fingers.map(p=>p[0]), Km=mul(K.reduce(add,[0,0,0]),0.25);
  // palm: wide at the knuckles, flat, a little cupped
  const pe=add(Km,mul(f,-0.004)), pm=add(add(lerp(h.W,pe,0.5),mul(b,-0.002)),mul(s,0.003));
  loft(a,[h.W,pm,pe],{ side:()=>s,
    rad:t=>[keys([[0,0.027],[0.45,0.037],[0.85,0.042],[1,0.04]],t),keys([[0,0.015],[0.5,0.0145],[1,0.0115]],t)],
    col:(t,cs,sn)=>{ let c=tn.skin; if(sn<0) c=mixc(c,tn.palm,-sn*0.5); if(t>0.85&&sn>0) c=mixc(c,tn.pink,0.25); return c; },
    seg:26, samples:18, capLen:0.55 });
  // knuckle bumps on the back of the hand and tendons

  // the thumb muscle on the palm side
  blob(a,add(add(add(h.W,mul(f,0.006)),mul(s,0.016)),mul(b,-0.009)),add(add(add(h.W,mul(f,0.052)),mul(s,0.024)),mul(b,-0.006)),s,0.017,0.0135,tn.skin);
  // pinky side pad
  blob(a,add(add(add(h.W,mul(f,0.012)),mul(s,-0.022)),mul(b,-0.007)),add(add(add(h.W,mul(f,0.06)),mul(s,-0.026)),mul(b,-0.006)),s,0.012,0.009,tn.palm);
  const R0=[0.0087,0.0091,0.0086,0.0075];
  h.fingers.forEach((p,i)=>finger(a,p,R0[i],b,tn));
  finger(a,h.thumb,0.0112,b,tn,true);
}

/* bend an arm: give shoulder S, wrist W, lengths and which way the elbow points */
function elbow(S,W,lu,lf,hint){
  const dv=sub(W,S), dd=len(dv), f=mul(dv,1/dd), D=Math.min(dd,(lu+lf)*0.995);
  const x=(lu*lu-lf*lf+D*D)/(2*D), h=Math.sqrt(Math.max(0,lu*lu-x*x));
  return add(add(S,mul(f,x)),mul(nrm(perp(hint,f)),h));
}

/* the whole arm. o = { S shoulder (optional), E elbow, W wrist, hand:{...}, skin, sleeve:{color,color2,to} } */
function arm(a,o){
  const tn=tones(o.skin||DEF.skin), h=o.hand, E=o.E, W=o.W;
  const f=nrm(h.f), b=nrm(perp(h.b,f)); let s=nrm(cross(b,f)); if(dot(s,h.s)<0) s=mul(s,-1);
  const dF=nrm(sub(W,E));
  // forearm: thick muscle near the elbow, flat and thin at the wrist
  const sE=nrm(add(mul(s,0.55),mul(b,0.85)));
  loft(a,[add(E,mul(dF,-0.03)),add(lerp(E,W,0.35),mul(b,0.004)),add(lerp(E,W,0.75),mul(b,0.002)),add(W,mul(f,0.006))],{
    side:t=>nrm(add(mul(sE,1-smooth(t)),mul(s,smooth(t)))),
    rad:t=>[keys([[0,0.037],[0.22,0.0415],[0.55,0.0345],[0.85,0.0275],[1,0.0255]],t),keys([[0,0.035],[0.22,0.038],[0.55,0.031],[0.85,0.0215],[1,0.0172]],t)],
    col:(t,cs,sn)=>{ let c=tn.skin; if(sn<-0.3) c=mixc(c,tn.palm,0.18); if(t<0.12) c=mixc(c,tn.shade,0.25*(1-t/0.12)); return c; },
    seg:32, samples:36, capLen:0.7 });
  // wrist bone bump on the pinky side
  const ub=add(add(add(W,mul(f,-0.016)),mul(s,-0.021)),mul(b,0.007));
  blob(a,add(ub,mul(dF,-0.008)),add(ub,mul(dF,0.007)),s,0.0085,0.007,tn.skin);
  if(o.S){
    const S=o.S, dU=nrm(sub(E,S));
    loft(a,[add(S,mul(dU,-0.06)),lerp(S,E,0.45),add(E,mul(dU,0.02))],{
      side:()=>nrm(perp(b,dU)),
      rad:t=>[keys([[0,0.047],[0.45,0.049],[0.85,0.04],[1,0.037]],t),keys([[0,0.045],[0.45,0.047],[0.85,0.038],[1,0.036]],t)],
      col:()=>tn.skin, seg:28, samples:24, capLen:0.8 });
    blob(a,add(E,mul(dU,-0.01)),add(E,mul(dU,0.02)),nrm(perp(b,dU)),0.02,0.02,tn.shade); // elbow point
    if(o.sleeve){ const to=o.sleeve.to??0.5, c=o.sleeve.color, c2=o.sleeve.color2||c;
      loft(a,[add(S,mul(dU,-0.09)),lerp(S,E,to*0.5),lerp(S,E,to)],{ side:()=>nrm(perp(b,dU)),
        rad:t=>{ const w=0.052+0.003*Math.sin(t*9); return [w,w*0.97]; },
        col:(t,cs,sn)=>{ const k=0.9+0.1*Math.sin(cs*3+sn*2); const cc=t>0.9?c2:c; return mul(cc,k); }, seg:28, samples:18, capLen:0.3 }); }
  }
  hand(a,h,tn);
}

/* ready made hand poses */
// hand holding a round bar like a real power grip: palm pressed on the back of the bar, knuckles on top,
// fingers wrapping over the front and curling underneath, thumb wrapping under from behind.
// c center, u bar axis, toW direction from bar toward the wrist/shoulder, side = +1 or -1 (which way the thumb points along the bar), R bar radius
function gripBar(c,u,toW,side,R){
  R=R||0.035; u=nrm(u);
  let up=perp([0,1,0],u); up=len(up)<0.1?nrm(perp([0,0,1],u)):nrm(up);
  let aW=nrm(cross(up,u)); if(dot(aW,toW)<0) aW=mul(aW,-1);
  const front=mul(aW,-1), s=mul(u,side), Rf=R+0.0102;
  const P=(an,r,o)=>add(add(c,mul(s,o||0)),mul(add(mul(up,Math.cos(an)),mul(front,Math.sin(an))),r));
  const offs=[0.031,0.0105,-0.0105,-0.0305], lens=[[0.044,0.026,0.019],[0.048,0.029,0.021],[0.045,0.027,0.02],[0.035,0.021,0.017]];
  const st=[0.02,0.06,0.02,-0.12];                       // knuckles: on top of the bar, a little forward
  const fingers=offs.map((o,i)=>wrapFinger(c,up,front,Rf+(i===3?-0.001:0),st[i],lens[i],mul(s,o)));
  const Km=mul(fingers.map(p=>p[0]).reduce(add,[0,0,0]),0.25);
  const W=add(add(c,mul(aW,R+0.042)),mul(up,-0.018));   // wrist: behind the bar, a bit low
  const fd=nrm(sub(Km,W));
  const mid=lerp(W,Km,0.5), out=nrm(perp(sub(mid,c),u));  // the back of the hand faces away from the bar
  const b=nrm(perp(out,fd));
  const thumb=[add(add(add(W,mul(fd,0.024)),mul(s,0.024)),mul(b,-0.014)),P(-1.75,Rf+0.003,0.036),P(-2.45,Rf,0.033),P(-3.05,Rf-0.0005,0.026)];
  return {W,f:fd,b,s,fingers,thumb};
}

window.EmpowerArms={loft,blob,arm,hand,elbow,gripBar,curlFinger,wrapFinger,tones,v:{add,sub,mul,dot,cross,nrm,len,lerp,perp}};
})();
