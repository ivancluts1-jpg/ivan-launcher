
/* ---------- sound effects (go through the game sounds volume) ---------- */
function sfx(kind){
  try{ const AC=ES.audio(); if(!AC) return; const out=ES.sfxOut(), t=AC.currentTime;
    const noise=(len,shape)=>{ const b=AC.createBuffer(1,Math.max(1,(AC.sampleRate*len)|0),AC.sampleRate), d=b.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*shape(i/d.length); const s=AC.createBufferSource(); s.buffer=b; return s; };
    const tone=(f0,f1,dur,type,vol,delay=0)=>{ const o=AC.createOscillator(), g=AC.createGain(); o.type=type; o.frequency.setValueAtTime(f0,t+delay); o.frequency.exponentialRampToValueAtTime(Math.max(1,f1),t+delay+dur);
      g.gain.setValueAtTime(0.0001,t+delay); g.gain.exponentialRampToValueAtTime(vol,t+delay+0.012); g.gain.exponentialRampToValueAtTime(0.0001,t+delay+dur); o.connect(g); g.connect(out); o.start(t+delay); o.stop(t+delay+dur+0.05); };
    const filt=(src,type,freq,vol,q=0.7)=>{ const f=AC.createBiquadFilter(), g=AC.createGain(); f.type=type; f.frequency.value=freq; f.Q.value=q; g.gain.value=vol; src.connect(f); f.connect(g); g.connect(out); src.start(); return f; };
    switch(kind){
      case 'jump': tone(260,520,0.14,'triangle',0.08); break;
      case 'land': filt(noise(0.08,x=>Math.pow(1-x,4)),'lowpass',500,0.45); tone(120,70,0.08,'sine',0.1); break;
      case 'splash': filt(noise(0.9,x=>Math.pow(1-x,2.5)),'lowpass',2400,0.55); tone(300,90,0.4,'sine',0.12); break;
      case 'rise': { const f=filt(noise(1.6,x=>Math.sin(x*Math.PI)),'bandpass',300,0.55,1.4); f.frequency.exponentialRampToValueAtTime(4000,t+1.4); tone(300,1200,1.2,'sine',0.05); [784,988,1318].forEach((h,i)=>tone(h,h,0.4,'triangle',0.05,0.1+i*0.09)); break; }
      case 'fall': { const f=filt(noise(1.6,x=>Math.sin(x*Math.PI)),'bandpass',3000,0.55,1.4); f.frequency.exponentialRampToValueAtTime(250,t+1.4); tone(900,180,1.2,'sine',0.05); break; }
      case 'whoosh': { const f=filt(noise(0.5,x=>Math.sin(x*Math.PI)),'bandpass',400,0.6,1.2); f.frequency.exponentialRampToValueAtTime(2500,t+0.45); break; }
      case 'slap': filt(noise(0.25,x=>Math.pow(1-x,7)),'bandpass',1800,1.3,0.6); tone(160,55,0.3,'sine',0.45); break;
      case 'gust': { const f=filt(noise(2.6,x=>Math.sin(x*Math.PI)),'lowpass',600,0.5,2); f.frequency.linearRampToValueAtTime(1400,t+1.2); f.frequency.linearRampToValueAtTime(500,t+2.5); break; }
      case 'tick': tone(1900,1300,0.035,'square',0.04); break;
      case 'cp': [523,659,784,1046].forEach((h,i)=>tone(h,h,0.4,'triangle',0.08,i*0.08)); break;
      case 'win': [523,659,784,1046,1318].forEach((h,i)=>tone(h,h*1.01,0.55,'triangle',0.09,i*0.1)); break;
      case 'level': tone(500,1300,0.35,'triangle',0.09); break;
      case 'bonk': tone(220,90,0.2,'sawtooth',0.07); break;
      case 'launch': tone(300,1400,0.5,'sine',0.03); break;
      case 'pop': filt(noise(0.4,x=>Math.pow(1-x,3)),'lowpass',1600,0.35); break;
    }
  }catch(e){}
}

/* ---------- music: a calm, happy loop made right here (goes through the music volume) ---------- */
const MUS={on:false,next:0,step:0};
const CHORDS=[[48,52,55,59],[43,47,50,55],[45,48,52,55],[41,45,48,52]];
const mtof=m=>440*Math.pow(2,(m-69)/12);
function musicTick(){
  if(!MUS.on||paused) { if(paused&&MUS.on){ const A=ES.audio(); if(A) MUS.next=A.currentTime+0.1; } return; }
  const A=ES.audio(); if(!A) return; const out=ES.musicOut(), spb=60/94/2;
  if(MUS.next<A.currentTime) MUS.next=A.currentTime+0.05;
  while(MUS.next<A.currentTime+0.45){
    const st=MUS.step, e=st%8, ch=CHORDS[Math.floor(st/8)%4], t=MUS.next;
    if(e===0){ for(const n of ch.slice(0,3)) for(const det of [-6,6]){ const o=A.createOscillator(), f=A.createBiquadFilter(), g=A.createGain(); o.type='sawtooth'; o.frequency.value=mtof(n); o.detune.value=det;
        f.type='lowpass'; f.frequency.value=900; g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(0.018,t+0.5); g.gain.linearRampToValueAtTime(0.0001,t+spb*8+0.3);
        o.connect(f); f.connect(g); g.connect(out); o.start(t); o.stop(t+spb*8+0.4); } }
    if(e===0||e===4){ const o=A.createOscillator(), g=A.createGain(); o.type='sine'; o.frequency.value=mtof(ch[0]-12); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.11,t+0.02); g.gain.exponentialRampToValueAtTime(0.0001,t+spb*3.6); o.connect(g); g.connect(out); o.start(t); o.stop(t+spb*3.7);
      const k=A.createOscillator(), kg=A.createGain(); k.frequency.setValueAtTime(120,t); k.frequency.exponentialRampToValueAtTime(42,t+0.16); kg.gain.setValueAtTime(0.16,t); kg.gain.exponentialRampToValueAtTime(0.0001,t+0.2); k.connect(kg); kg.connect(out); k.start(t); k.stop(t+0.22); }
    { const n=ch[[0,1,2,3,2,1,2,3][e]]+24, o=A.createOscillator(), g=A.createGain(); o.type='triangle'; o.frequency.value=mtof(n); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.035,t+0.01); g.gain.exponentialRampToValueAtTime(0.0001,t+spb*1.6); o.connect(g); g.connect(out); o.start(t); o.stop(t+spb*1.7); }
    if(e%2===1){ const b=A.createBuffer(1,(A.sampleRate*0.05)|0,A.sampleRate), d=b.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3);
      const s=A.createBufferSource(), f=A.createBiquadFilter(), g=A.createGain(); s.buffer=b; f.type='highpass'; f.frequency.value=7000; g.gain.value=0.05; s.connect(f); f.connect(g); g.connect(out); s.start(t); }
    MUS.next+=spb; MUS.step++;
  }
}
setInterval(musicTick,90);

/* ---------- update ---------- */
function update(dt){
  time+=dt;
  for(const k in timers) if(timers[k]>0) timers[k]=Math.max(0,timers[k]-dt);
  if(FLY) stepFly(dt);
  else if(P.alive){ for(let i=0;i<3;i++) stepPlayer(dt/3); }
  else { P.deadT-=dt; if(P.deadT<=0){ placeAt(G.cp); waterY=Math.min(waterY,waterTarget()); } }
  if(!FLY) waterY+=(waterTarget()-waterY)*Math.min(1,dt*1.1);
  for(const s of slaps) stepSlap(s,dt); slaps=slaps.filter(s=>s.t<0.9);
  stepWheel(dt);
  if(winT>0){ winT-=dt; if(Math.random()<0.06) firework(); if(Math.random()<0.5) for(let k=0;k<4;k++) spawn(confP,P.x+(Math.random()-.5)*6,P.y+6,P.z+(Math.random()-.5)*6,(Math.random()-.5)*3,1,(Math.random()-.5)*3,3);
    if(winT<=0){ winT=0; restartClimb(); } }
  camBlend=Math.max(0,camBlend-dt*1.5);
  stepP(sparkP,dt,2,1.2); stepP(waterP,dt,18); stepP(confP,dt,5,2.5); stepP(dustP,dt,-0.15,0.2); stepRockets(dt);
  if(Math.random()<0.7&&dustP.n<500) spawn(dustP,P.x+(Math.random()-.5)*28,P.y+(Math.random()-.3)*14,P.z+(Math.random()-.5)*28,(Math.random()-.5)*0.4,0.15,(Math.random()-.5)*0.4,5+Math.random()*3);
  const strafe=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);
  camRoll+=((P.alive&&P.ground?-strafe*0.02:0)-camRoll)*Math.min(1,dt*7);
  camDipV+=(-camDip*90-camDipV*12)*dt; camDip+=camDipV*dt;
  bobAmp+=((P.ground&&!FLY?Math.min(1,Math.hypot(P.vx,P.vz)/6):0)-bobAmp)*Math.min(1,dt*8);
  swayS[0]+=(sway[0]-swayS[0])*Math.min(1,dt*10); swayS[1]+=(sway[1]-swayS[1])*Math.min(1,dt*10);
  shake=Math.max(0,shake-dt*1.6);
}
function fwdVec(){ return [Math.sin(P.yaw)*Math.cos(P.pitch),Math.sin(P.pitch),Math.cos(P.yaw)*Math.cos(P.pitch)]; }

/* ---------- draw ---------- */
let VP=null, Wd=0, Hd=0, PASS='color', LVP=null, viewRot=null, fovCur=80, camPos=null, flyPrev=null, flyUp=[0,1,0];
const shadowsOn=()=>ES.get().shadows&&ES.get().quality!=='low';
function useMesh(vp,eye,sun=SUN,fog=1,shadow=1){
  const u=P_MESH.u; gl.useProgram(P_MESH.p); gl.uniformMatrix4fv(u.uVP,false,vp); gl.uniform3fv(u.uCam,eye);
  gl.uniform3fv(u.uSun,sun); gl.uniform1f(u.uFog,fog); gl.uniform1f(u.uShadowOn,shadow&&shadowsOn()?1:0);
  gl.uniformMatrix4fv(u.uLVP,false,LVP||M.T(0,0,0)); gl.uniform1f(u.uTexel,1.2/SHADOW); gl.uniform1i(u.uShadow,1);
  gl.uniform1f(u.uTime,time); gl.uniform1f(u.uSkin,0); gl.uniform1f(u.uMat,0);
}
function dm(m,mat,tint=W1,alpha=1,mt=0,emit=0,spec=0.15){
  if(PASS==='depth'){ gl.uniformMatrix4fv(P_DEPTH.u.uM,false,mat); gl.bindVertexArray(m.vao); gl.drawArrays(gl.TRIANGLES,0,m.n); return; }
  const u=P_MESH.u; gl.uniformMatrix4fv(u.uM,false,mat); gl.uniform3fv(u.uTint,tint); gl.uniform1f(u.uAlpha,alpha);
  gl.uniform1f(u.uMat,mt); gl.uniform1f(u.uEmit,emit); gl.uniform1f(u.uSpec,spec); gl.bindVertexArray(m.vao); gl.drawArrays(gl.TRIANGLES,0,m.n);
}
function drawParts(s,vp,px,mx=46){
  if(!s.n) return;
  for(let i=0;i<s.n;i++){ const o=i*11, q=i*7; s.out[q]=s.d[o]; s.out[q+1]=s.d[o+1]; s.out[q+2]=s.d[o+2]; s.out[q+3]=s.d[o+6]/s.d[o+7]; s.out[q+4]=s.d[o+8]; s.out[q+5]=s.d[o+9]; s.out[q+6]=s.d[o+10]; }
  gl.useProgram(P_PART.p); gl.uniformMatrix4fv(P_PART.u.uVP,false,vp); gl.uniform1f(P_PART.u.uPx,px); gl.uniform1f(P_PART.u.uMax,mx);
  gl.uniform3fv(P_PART.u.uB,s.fadeTo); gl.uniform1f(P_PART.u.uFade,s.fade); gl.uniform1f(P_PART.u.uSq,s.sq?1:0);
  gl.bindVertexArray(s.vao); gl.bindBuffer(gl.ARRAY_BUFFER,s.buf); gl.bufferSubData(gl.ARRAY_BUFFER,0,s.out,0,s.n*7); gl.drawArrays(gl.POINTS,0,s.n);
}
const MAT={wood:1,stone:2,small:2,cp:2,ice:4,mover:3,top:3,lift:3,spin:2,hammer:2,crumble:2,blink:3,bounce:3,beam:1};
function drawWorld(isShadow,cy){
  const lo=isShadow?P.y-14:cy-50, hi=isShadow?P.y+24:cy+85;
  if(lo<3) dm(M_BASE,M.T(0,0,0),W1,1,2,0,0.1);
  for(let s=Math.max(-2,Math.floor(lo/SEG_H)); s*SEG_H<Math.min(hi,LEVELS*DY+4); s++){
    const m=M.chain(M.T(0,s*SEG_H,0),M.RY(s*0.7)); dm(M_SPIRE,m,W1,1,2,0,0.08);
    if(!isShadow) dm(M_VEIN,m,hex('#c084fc'),1,3,1,0.5); }
  const i0=Math.max(1,Math.floor(lo/DY)), i1=Math.min(LEVELS,Math.ceil(hi/DY));
  for(let i=i0;i<=i1;i++){ const p=PL[i]; let c=platPos(p,time), tint=W1, em=0;
    if(p.type==='blink'){ const L=blinkLeft(p); if(L<0&&!(p.safe>time)){ if(!isShadow) dm(platMesh(p),M.chain(M.T(c[0],c[1],c[2]),M.RY(p.yaw),M.S(1,0.15,1)),hex('#e9d5ff'),1,3,0.35,0); continue; }
      em=L<0.8?(Math.floor(time*12)%2?0.7:0.1):0.15; }
    if(p.type==='crumble'){ if(p.ob.gone>0&&time<p.ob.gone+3.2){ const ft=time-p.ob.gone; if(ft>1.4) continue; c=[c[0],c[1]-ft*ft*6,c[2]]; }
      else if(p.ob.t>0){ c=[c[0]+(Math.random()-.5)*0.08*p.ob.t*2,c[1],c[2]+(Math.random()-.5)*0.08*p.ob.t*2]; tint=[1,0.85,0.8]; } }
    dm(platMesh(p),M.chain(M.T(c[0],c[1],c[2]),M.RY(p.yaw)),tint,1,MAT[p.type]||2,em,p.type==='ice'?0.9:0.2);
    if(p.type==='spin'){ const a=time*p.ob.w+p.ob.ph;
      dm(M_CYL,M.chain(M.T(c[0],c[1],c[2]),M.S(0.22,0.55,0.22)),hex('#3a3340'),1,0,0,0.4);
      dm(M_BOX,M.chain(M.T(c[0],c[1]+0.36,c[2]),M.RY(-a),M.S(p.ob.half*2,0.2,0.2)),hex('#ff5a3c'),1,0,0.25,0.5); }
    if(p.type==='hammer'){ const hp=hammerPos(p), piv=[c[0],c[1]+3.25,c[2]];
      dm(M_BOX,beamMat(piv,hp,0.08),hex('#3a3340'),1,0,0,0.3);
      dm(M_SPH,M.chain(M.T(piv[0],piv[1],piv[2]),M.S(0.25,0.25,0.25)),hex('#c084fc'),1,3,0.8,1);
      const hb=M.chain(M.T(hp[0],hp[1],hp[2]),M.RY(p.yaw),M.RZ(Math.PI/2));
      dm(M_CYL,M.chain(hb,M.T(0,-0.65,0),M.S(0.48,1.3,0.48)),hex('#6b5a7a'),1,2,0,0.3);
      dm(M_CYL,M.chain(hb,M.T(0,-0.72,0),M.S(0.53,0.14,0.53)),hex('#facc15'),1,3,0.2,0.8); dm(M_CYL,M.chain(hb,M.T(0,0.58,0),M.S(0.53,0.14,0.53)),hex('#facc15'),1,3,0.2,0.8); }
    if(isShadow) continue;
    if(!p.mv){ const inner=[c[0]-p.nx*(p.d/2-0.25),c[1]-p.h-0.08,c[2]-p.nz*(p.d/2-0.25)], wall=[p.nx*(RSP-0.1),c[1]-p.h-1.7,p.nz*(RSP-0.1)];
      dm(M_BOX,beamMat(wall,inner,0.17),hex('#4a3b33'),1,1,0,0.1); }
    else dm(M_SPH,M.chain(M.T(c[0],c[1]-p.h-0.06,c[2]),M.RY(p.yaw),M.S(p.w*0.35,0.06,p.d*0.35)),hex('#e879f9'),1,0,1,0);
    if(p.type==='cp'){ const lit=G.cp>=p.i; dm(M_CPRING,M.chain(M.T(c[0],c[1]+0.015,c[2]),M.RY(p.yaw),M.S(p.w*0.97,1,p.d*0.95)),lit?hex('#facc15'):hex('#c084fc'),1,0,0.9,0); }
    if(p.type==='top'){ const b=M.chain(M.T(c[0],c[1],c[2]),M.RY(time*0.6));
      dm(M_CYL,M.chain(b,M.S(0.9,0.5,0.9)),C.gold,1,3,0.3,1); dm(M_CYL,M.chain(b,M.T(0,0.5,0),M.S(0.18,1.0,0.18)),C.gold,1,3,0.3,1);
      dm(M_SPH,M.chain(b,M.T(0,2.0,0),M.S(0.75,0.6,0.75)),C.gold,1,3,0.5,1); dm(M_SPH,M.chain(b,M.T(0,2.8,0),M.S(0.25,0.25,0.25)),hex('#f0abfc'),1,3,1,1); }
  }
  if(isShadow) return;
  if(hi>LEVELS*DY-12) dm(M_CROWN,M.chain(M.T(0,LEVELS*DY+5,0),M.RY(time*0.4),M.S(2.4,2.4,2.4)),hex('#e9d5ff'),1,3,0.7,1);
  for(const r of ROCKS){ if(r.y<cy-70||r.y>cy+120) continue;
    dm(M_ROCK,M.chain(M.T(r.x,r.y+Math.sin(time*0.4+r.ry)*0.5,r.z),M.RY(r.ry+time*r.sp),M.S(r.s,r.s,r.s)),W1,1,2,0,0.05); }
  for(const L of LANTERNS){ const y=L.y+Math.sin(time*0.5+L.ph)*0.6+Math.sin(time*L.sp*0.3+L.ph)*2; if(y<cy-40||y>cy+75) continue;
    const an=L.an+time*0.01, x=Math.cos(an)*L.r, z=Math.sin(an)*L.r, fl=0.85+0.15*Math.sin(time*7+L.ph*3);
    const m=M.chain(M.T(x,y,z),M.S(L.s,L.s,L.s)), col=L.hue<0.6?[1,0.62*fl,0.3*fl]:L.hue<0.85?[1,0.45*fl,0.55*fl]:[0.95,0.8*fl,0.45*fl];
    dm(M_LANT,m,col,1,0,0.75,0); dm(M_LCAP,m,W1,1,0,0,0.1); }
  for(const b of BIRDS){ const an=b.an+time*b.w, y=cy+18+b.dy+Math.sin(time*0.4+b.ph)*3, x=Math.cos(an)*b.r, z=Math.sin(an)*b.r;
    const head=Math.atan2(-Math.sin(an)*Math.sign(b.w),Math.cos(an)*Math.sign(b.w)), flap=Math.sin(time*b.fl+b.ph)*0.7;
    const m=M.chain(M.T(x,y,z),M.RY(Math.atan2(-Math.sin(an),Math.cos(an))*0+(-an-(b.w>0?0:Math.PI))),M.S(1.6,1.6,1.6));
    dm(M_BIRDB,m,W1,1,0,0,0.1); dm(M_WING,M.chain(m,M.RZ(flap)),W1,1,0,0,0.1); dm(M_WING,M.chain(m,M.RY(Math.PI),M.RZ(flap)),W1,1,0,0,0.1); }
  for(const f of FAR) dm(M_CYL,M.chain(M.T(f.x,-80,f.z),M.S(f.rr,f.h,f.rr)),hex('#5a4a72'),1,2,0,0.05);
}
function lightMatrix(){
  const snap=60/SHADOW, c=[Math.round(P.x/snap)*snap,Math.round(P.y/snap)*snap,Math.round(P.z/snap)*snap];
  const e=add3(c,scl(SUN,80)), r=26;
  const o=[1/r,0,0,0,0,1/r,0,0,0,0,-2/(170-1),0,0,0,-(170+1)/(170-1),1];
  return M.mul(o,M.look(e,c,[0,1,0]));
}
const sm=k=>k*k*(3-2*k);
function draw(dt){
  const q=ES.get(), w=cv.clientWidth,h=cv.clientHeight;
  const dpr0=(q.quality==='ultra'?Math.min(Math.max(devicePixelRatio||1,1.75),2):q.quality==='high'?Math.min(Math.max(devicePixelRatio||1,1.5),2):Math.min(devicePixelRatio||1,1.5))*ES.renderScale()*(q.quality==='low'?0.8:1), dpr=window.AutoRes?AutoRes.dpr(w,h,dpr0,q.quality):dpr0;
  if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);}
  Wd=w;Hd=h;
  // first person camera
  let eye=[P.x,P.y+1.62+(P.ground?Math.sin(P.bob)*0.05*bobAmp:0)+camDip,P.z], f=fwdVec();
  if(FLY&&!FLY.third){ eye=[FLY.px,FLY.py+0.75,FLY.pz]; const tg=[-Math.sin(FLY.th),0,Math.cos(FLY.th)], dir=FLY.up?1:-1; f=nrm([tg[0]*dir,FLY.up?0.25:-0.4,tg[2]*dir]); }
  // third person when you fly up or down a lot
  const thirdK=FLY&&FLY.third?1:sm(Math.min(1,camBlend));
  const body=FLY?[FLY.px,FLY.py,FLY.pz]:[P.x,P.y,P.z];
  if(thirdK>0){
    const th=FLY?FLY.th:Math.atan2(P.z,P.x), out=[Math.cos(th),0,Math.sin(th)], tg=[-Math.sin(th),0,Math.cos(th)], dir=FLY&&!FLY.up?-1:1;
    const want=add3(add3(add3(body,scl(out,8.8)),scl(tg,-2.4*dir)),[0,FLY&&!FLY.up?3.2:1.6,0]);
    if(!camPos||(FLY&&FLY.t<dt*1.5)) camPos=want.slice(); camPos=add3(camPos,scl(sub(want,camPos),Math.min(1,dt*5)));
    const tf=nrm(sub(add3(body,[0,1.1,0]),camPos));
    eye=add3(eye,scl(sub(camPos,eye),thirdK)); f=nrm(add3(scl(f,1-thirdK),scl(tf,thirdK)));
  } else camPos=null;
  if(shake>0&&q.shake){ const s=shake*0.08, t=time*60; eye=add3(eye,[Math.sin(t*1.3)*s,Math.sin(t*1.7+1)*s,Math.sin(t*1.1+2)*s]); }
  const fovT=q.fov+(timers.speed>0?10:0)+(FLY?14*Math.sin(Math.PI*Math.min(1,FLY.t/FLY.dur)):0);
  fovCur+=(fovT-fovCur)*Math.min(1,dt*6);
  const fov=fovCur*Math.PI/180;
  const proj=M.persp(2*Math.atan(Math.tan(fov/2)/Math.max(1,w/h)),w/h,0.05,900);
  const rgt=nrm(cross(f,[0,1,0])), upv=nrm(add3(scl([0,1,0],Math.cos(camRoll)),scl(rgt,Math.sin(camRoll))));
  const view=M.look(eye,add3(eye,f),upv); VP=M.mul(proj,view); viewRot=view;
  // 1) shadows
  if(shadowsOn()){
    LVP=lightMatrix(); PASS='depth';
    gl.bindFramebuffer(gl.FRAMEBUFFER,shadowFB); gl.drawBuffers([gl.NONE]); gl.viewport(0,0,SHADOW,SHADOW);
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.CULL_FACE);
    gl.useProgram(P_DEPTH.p); gl.uniformMatrix4fv(P_DEPTH.u.uLVP,false,LVP);
    drawWorld(true,eye[1]);
    if(thirdK>0.6) drawBody(body,true);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null); PASS='color';
  }
  const usePost=postOn(); if(usePost){ ensurePost(cv.width,cv.height); gl.bindFramebuffer(gl.FRAMEBUFFER,post.ms); }
  gl.viewport(0,0,cv.width,cv.height); gl.clearColor(0.6,0.45,0.6,1); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D,shadowTex); gl.activeTexture(gl.TEXTURE0);
  gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.depthMask(true);
  // 2) sky
  gl.useProgram(P_SKY.p); gl.uniformMatrix4fv(P_SKY.u.uInv,false,inv4(VP)); gl.uniform3fv(P_SKY.u.uCam,eye); gl.uniform3fv(P_SKY.u.uSun,SUN); gl.uniform1f(P_SKY.u.uTime,time);
  gl.depthMask(false); gl.bindVertexArray(skyVAO); gl.drawArrays(gl.TRIANGLES,0,3); gl.depthMask(true);
  // 3) the flood
  gl.useProgram(P_WATER.p); const uw=P_WATER.u; gl.uniformMatrix4fv(uw.uVP,false,VP); gl.uniform1f(uw.uTime,time);
  gl.uniform3fv(uw.uCam,eye); gl.uniform3fv(uw.uSun,SUN); gl.uniform1f(uw.uFog,1); gl.uniform1f(uw.uShadowOn,shadowsOn()?1:0);
  gl.uniformMatrix4fv(uw.uLVP,false,LVP||M.T(0,0,0)); gl.uniform1f(uw.uTexel,1.2/SHADOW); gl.uniform1i(uw.uShadow,1);
  gl.uniform3fv(uw.uOff,[Math.round(eye[0]/40)*40,waterY,Math.round(eye[2]/40)*40]);
  gl.bindVertexArray(waterVAO); gl.drawArrays(gl.TRIANGLES,0,6);
  // 4) the world
  useMesh(VP,eye,SUN,1,1);
  drawWorld(false,eye[1]);
  if(thirdK>0.6) drawBody(body,false);
  // slap hands
  for(const sl of slaps){ const {c,n,t}=slapPose(sl); const z=scl(t,-sl.side), y=[0,1,0], x=cross(y,z), S=9.5;
    const m=[x[0]*S,x[1]*S,x[2]*S,0, y[0]*S,y[1]*S,y[2]*S,0, z[0]*S,z[1]*S,z[2]*S,0, c[0],c[1]-0.6,c[2],1];
    gl.uniform1f(P_MESH.u.uSkin,1); dm(M_HAND,m,W1,1,0,0,0.1); gl.uniform1f(P_MESH.u.uSkin,0); }
  // glowing beams on checkpoints
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA,gl.ONE); gl.depthMask(false);
  for(let i=Math.max(CPE,Math.floor((eye[1]-40)/DY/CPE)*CPE);i<=Math.min(LEVELS,(eye[1]+90)/DY);i+=CPE){ const p=PL[i], lit=G.cp>=i;
    dm(M_CYL,M.chain(M.T(p.x,p.y,p.z),M.S(0.9,26,0.9)),lit?[1,0.8,0.25]:[0.75,0.45,1],0.045,0,1,0);
    dm(M_CYL,M.chain(M.T(p.x,p.y,p.z),M.S(0.35,26,0.35)),lit?[1,0.85,0.4]:[0.85,0.6,1],0.07,0,1,0); }
  gl.depthMask(true); gl.disable(gl.BLEND);
  // particles
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
  drawParts(waterP,VP,cv.height*0.05,40); drawParts(confP,VP,cv.height*0.07,30);
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE); drawParts(dustP,VP,cv.height*0.012,6); drawParts(sparkP,VP,cv.height*0.06,26);
  gl.depthMask(true); gl.disable(gl.BLEND);
  // 5) your arms
  if(thirdK<0.25&&P.alive&&!(FLY&&FLY.third)){
    gl.clear(gl.DEPTH_BUFFER_BIT);
    const vproj=M.persp(62*Math.PI/180,w/h,0.01,10);
    const vs=[viewRot[0]*SUN[0]+viewRot[4]*SUN[1]+viewRot[8]*SUN[2],viewRot[1]*SUN[0]+viewRot[5]*SUN[1]+viewRot[9]*SUN[2],viewRot[2]*SUN[0]+viewRot[6]*SUN[1]+viewRot[10]*SUN[2]];
    useMesh(vproj,[0,0,0],nrm(add3(vs,[0,0.3,0.3])),0,0); gl.uniform1f(P_MESH.u.uSkin,1);
    const sw=Math.sin(P.bob)*bobAmp, air=P.ground||FLY?0:Math.max(-1,Math.min(1,P.vy/8)), hide=FLY?0.12:0;
    for(const s of [-1,1]){ const k=s*sw;
      const m=M.chain(M.T(swayS[0]+k*0.012,swayS[1]+camDip*0.15+air*0.05-Math.abs(sw)*0.012-hide+(s>0?0:0),k*0.06),M.RX(-k*0.08+air*0.12),M.RZ(swayS[0]*1.5));
      dm(s<0?M_ARML:M_ARMR,m,W1,1,0,0,0.1); }
    gl.uniform1f(P_MESH.u.uSkin,0);
  }
  gl.bindVertexArray(null);
  if(usePost) runPost(0);
  drawLabels();
}
// the climber's body when the camera is outside you
function drawBody(pos,shadow){
  let up=[0,1,0], face=[Math.sin(P.yaw),0,Math.cos(P.yaw)], roll=0;
  if(FLY){ if(flyPrev){ const v=sub(pos,flyPrev); if(Math.hypot(v[0],v[1],v[2])>1e-4) flyUp=nrm(add3(scl(flyUp,0.85),scl(nrm(v),0.15))); } flyPrev=pos.slice();
    up=FLY.up?flyUp:scl(flyUp,1); const out=nrm([pos[0],0,pos[2]]); face=nrm(sub(out,scl(up,dot(out,up)))); if(!FLY.up) roll=time*5+FLY.spin; }
  else flyPrev=null;
  let x=nrm(cross(up,face)); if(roll){ const c=Math.cos(roll), s=Math.sin(roll); const x2=add3(scl(x,c),scl(face,s)); face=add3(scl(face,c),scl(x,-s)); x=x2; }
  const m=[x[0],x[1],x[2],0, up[0],up[1],up[2],0, face[0],face[1],face[2],0, pos[0],pos[1]-(FLY?0.9:0),pos[2],1];
  dm(M_BODY,m,W1,1,0,0,0.25);
  if(!shadow) gl.uniform1f(P_MESH.u.uSkin,1); dm(M_BODYARMS,m,W1,1,0,0,0.1); if(!shadow) gl.uniform1f(P_MESH.u.uSkin,0);
}
const labelBox=document.getElementById('labels'), labelPool=[];
function project(x,y,z){const v=VP,cx=v[0]*x+v[4]*y+v[8]*z+v[12],cy=v[1]*x+v[5]*y+v[9]*z+v[13],cw=v[3]*x+v[7]*y+v[11]*z+v[15];
  if(cw<=0.1) return null; return [(cx/cw*.5+.5)*Wd,(1-(cy/cw*.5+.5))*Hd,cw];}
function drawLabels(){
  let n=0; const cy=P.y;
  for(let i=Math.max(CPE,Math.floor((cy-20)/DY/CPE)*CPE);i<=Math.min(LEVELS,(cy+45)/DY);i+=CPE){
    const p=PL[i], q=project(p.x,p.y+2.6,p.z); if(!q||q[2]>70) continue;
    let el=labelPool[n]; if(!el){el=document.createElement('div');labelBox.appendChild(el);labelPool[n]=el;}
    el.textContent=i>=LEVELS?'THE TOP':`CHECKPOINT ${fmt(i)}`; el.style.display='block'; el.style.opacity=Math.max(0.2,1-q[2]/70);
    el.style.transform=`translate(${q[0]}px,${q[1]}px) translate(-50%,-100%) scale(${Math.max(0.55,Math.min(1.1,14/q[2]))})`; n++; }
  for(let i=n;i<labelPool.length;i++) labelPool[i].style.display='none';
}

/* ---------- HUD ---------- */
let hudT=0, fpsN=0, fpsT=0;
function hud(dt){
  fpsN++; fpsT+=dt; const fe=document.getElementById('fps'); fe.style.display=ES.get().fps?'block':'none';
  if(fpsT>=0.5){ fe.textContent=Math.round(fpsN/fpsT)+' FPS'; fpsN=0; fpsT=0; }
  hudT+=dt; if(hudT<0.05) return; hudT=0;
  document.getElementById('lvn').textContent=fmt(level);
  document.getElementById('lvt').textContent='/'+fmt(LEVELS);
  document.getElementById('wins').textContent=`WINS ${G.wins} / ${S.goal}`;
  const pc=v=>Math.max(0,Math.min(100,v/LEVELS*100))+'%';
  document.getElementById('hfill').style.height=pc(level); document.getElementById('hme').style.bottom=pc(level); document.getElementById('hcp').style.bottom=pc(G.cp);
  document.getElementById('psub').textContent=`Level ${fmt(level)} of ${fmt(LEVELS)} · Checkpoint ${fmt(G.cp)} · Wins ${G.wins}`;
  const L={speed:'SPEED',moon:'MOON JUMP',freeze:'FROZEN',gust:'WIND',ice:'ICE'};
  document.getElementById('fx').innerHTML=Object.keys(L).filter(k=>timers[k]>0).map(k=>`<span>${L[k]} ${Math.ceil(timers[k])}s</span>`).join('');
  document.getElementById('speed').style.opacity=FLY?0.5*Math.sin(Math.PI*Math.min(1,FLY.t/FLY.dur)):timers.speed>0?0.25:0;
}
let lastT=performance.now();
function loop(t){
  const dt=Math.min(0.05,(t-lastT)/1000); lastT=t;
  if(!paused&&started) update(dt); else if(!started) time+=dt;
  sway[0]*=0.85; sway[1]*=0.85;
  draw(dt); hud(dt); requestAnimationFrame(loop);
}

/* ---------- menus ---------- */
function show(id){
  document.querySelectorAll('.menu').forEach(m=>m.classList.toggle('on',m.id===id));
  paused=!!id||!started;
  if(id&&document.pointerLockElement) try{document.exitPointerLock();}catch(e){}
  if(id==='m_set') renderSettings();
}
function lock(){ try{ const r=cv.requestPointerLock(); if(r&&r.catch) r.catch(()=>{}); }catch(e){} }
document.getElementById('start').addEventListener('click',()=>{ started=true; paused=false; document.getElementById('start').style.display='none'; lock();
  const A=ES.audio(); if(A){ MUS.on=true; MUS.next=A.currentTime+0.2; } });
let resetArm=0;
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{
  const g=b.dataset.go;
  if(g==='play'){ show(null); lock(); }
  else if(g==='restart'){ const t=b.querySelector('.tt');
    if(Date.now()-resetArm<4000){ resetArm=0; t.textContent='START OVER'; restartClimb('START OVER'); show(null); lock(); }
    else { resetArm=Date.now(); t.textContent='CLICK AGAIN'; setTimeout(()=>t.textContent='START OVER',4000); } }
  else show(g);
});
let mounted=false;
function renderSettings(){
  const $=id=>document.getElementById(id);
  if(!mounted){ ES.mount($('setwrap')); mounted=true; }
  $('s_goal').value=S.goal; $('s_water').value=S.water; $('s_ws').value=shared().ws||S.ws;
}
function bindSettings(){
  const $=id=>document.getElementById(id);
  $('s_goal').onchange=()=>{ S.goal=Math.max(1,Math.min(99,+$('s_goal').value||5)); save(); };
  $('s_water').onchange=()=>{ S.water=$('s_water').value; save(); };
  $('s_ws').onchange=()=>{ S.ws=$('s_ws').value.trim(); save(); };
  $('s_conn').onclick=()=>{ S.ws=$('s_ws').value.trim(); save(); connect(); };
  const tests=[];
  for(const r of rules().filter(r=>r.type==='gift')) tests.push([r.name,()=>handleLive({event:'gift',data:{nickname:'TestViewer',giftName:r.name,giftId:r.giftId,diamondCount:r.coins||1,repeatCount:1}})]);
  tests.push(['Up 50',()=>doAction('levelup','Tester','',50)],['Down 20',()=>doAction('leveldown','Tester','',20)],['Level wheel',()=>doAction('wheel','Tester','',1)],
    ['Slap',()=>doAction('slap','Tester','',2)],['Back a checkpoint',()=>doAction('cpback','Tester','',1)],['Wind',()=>doAction('gust','Tester','',8)],['Ice',()=>doAction('ice','Tester','',10)],
    ['100 likes',()=>handleLive({event:'like',data:{nickname:'Liker',likeCount:100}})]);
  for(const [label,fn] of tests){ const b=document.createElement('button'); b.className='sb'; b.textContent=label; b.onclick=fn; $('testbtns').appendChild(b); }
}

/* ---------- input ---------- */
let locked=false;
cv.addEventListener('mousedown',()=>{ if(started&&!paused&&!document.pointerLockElement) lock(); });
addEventListener('mousemove',e=>{
  if(paused||document.pointerLockElement!==cv||FLY) return;
  const k=0.0022*ES.get().sens;
  P.yaw-=e.movementX*k; P.pitch=Math.max(-1.45,Math.min(1.45,P.pitch-e.movementY*k));
  sway[0]=Math.max(-0.03,Math.min(0.03,sway[0]-e.movementX*0.00015)); sway[1]=Math.max(-0.03,Math.min(0.03,sway[1]+e.movementY*0.00015));
});
document.addEventListener('pointerlockchange',()=>{ const now=document.pointerLockElement===cv; if(locked&&!now&&!paused&&started) show('m_pause'); locked=now; });
addEventListener('keydown',e=>{
  if(e.target.tagName==='INPUT'||e.target.tagName==='SELECT') return;
  keys[e.code]=true;
  if(e.code==='Space'){ P.jumpBuf=0.15; e.preventDefault(); }
  const open=document.querySelector('.menu.on');
  if(e.code==='Escape'&&started) show(open?null:'m_pause');
  if(e.code==='KeyT'&&started) show('m_set');
});
addEventListener('keyup',e=>keys[e.code]=false);
addEventListener('blur',()=>{keys={};});
addEventListener('beforeunload',save);
addEventListener('pagehide',save);
addEventListener('storage',e=>{ if(e.key==='ivanonly.settings') connect(); });

/* ---------- start ---------- */
window.save=save;
IvanReset.setup({gameId:GAME_ID,onReset:name=>{ restartClimb(); banner('RESET!',`${name} sent you to the bottom`,true); feed('',`<b>${esc(name)}</b> reset you to the bottom`); sfx('bonk'); },isPaused:()=>paused});
placeAt(Math.max(0,Math.min(LEVELS-1,G.level||0))); waterY=waterTarget();
bindSettings(); connect();
requestAnimationFrame(loop);
</script>
</body>
</html>
