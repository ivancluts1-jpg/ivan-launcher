
/* ---------- player ---------- */
const P={x:0,y:0,z:0,vx:0,vy:0,vz:0,yaw:0,pitch:-0.12,ground:null,hitCD:0,coyote:0,jumpBuf:0,bob:0,alive:true,deadT:0};
const R_P=0.32, H_P=1.7;
let level=0, paused=false, started=false, keys={}, shake=0, sway=[0,0], swayS=[0,0], camRoll=0, camDip=0, camDipV=0, bobAmp=0;
const timers={speed:0,moon:0,freeze:0,gust:0,ice:0};
let FLY=null, camBlend=0, waterY=-2.6, winT=0, landT=0;
function waterTarget(){ return G.cp<=0?-2.6:PL[G.cp].y-6.5; }
function placeAt(i){
  const s=standSpot(i); P.x=s[0]; P.y=s[1]+0.02; P.z=s[2]; P.vx=P.vy=P.vz=0; P.ground=null; P.alive=true;
  P.yaw=faceYaw(s[3]+(i<=0?0.55:0)); P.pitch=-0.12; level=Math.max(0,i); if(i>0&&PL[i]) PL[i].safe=time+2.5;
}
function setCp(i){ G.cp=Math.max(0,Math.min(LEVELS,Math.floor(i/CPE)*CPE)); }
function landOn(i,quiet){
  const was=level; level=i; G.level=i; if(i>G.best) G.best=i;
  if(i>=G.cp+CPE||(i%CPE===0&&i>G.cp)){ const old=G.cp; setCp(i); if(G.cp>old&&!quiet&&G.cp<LEVELS) cpReached(G.cp); }
  if(i>=LEVELS&&!winT) win();
  save(); if(i!==was) bumpLevel();
}
function cpReached(i){ banner('CHECKPOINT!',`Level ${fmt(i)} is saved`); sfx('cp');
  const p=PL[i]; for(let k=0;k<120;k++){ const an=Math.random()*6.283; spawn(sparkP,p.x+Math.cos(an)*1.5,p.y+0.3,p.z+Math.sin(an)*1.5,Math.cos(an)*2,4+Math.random()*6,Math.sin(an)*2,1.2+Math.random()); } }
function win(){
  G.wins++; winT=6; save(); sfx('win'); setTimeout(()=>sfx('win'),400);
  banner(G.wins>=S.goal?'GOAL COMPLETE!':'YOU WIN!',G.wins>=S.goal?`${G.wins} wins! You beat your goal`:`Win ${G.wins} of ${S.goal}. The climb starts again`);
  for(let i=0;i<10;i++) setTimeout(()=>firework(),i*260);
}

/* ---------- moving the player ---------- */
function stepPlayer(dt){
  let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0), s=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);
  if(!P.alive||timers.freeze>0) { f=0; s=0; }
  const fw=[Math.sin(P.yaw),Math.cos(P.yaw)], rt=[-Math.cos(P.yaw),Math.sin(P.yaw)];
  let wx=fw[0]*f+rt[0]*s, wz=fw[1]*f+rt[1]*s; const wl=Math.hypot(wx,wz); if(wl>0){wx/=wl;wz/=wl;}
  const icy=timers.ice>0||(P.ground&&P.ground.type==='ice');
  const spd=7.9*(timers.speed>0?1.5:1);
  const acc=P.ground?(icy?2.2:16):4.2;
  P.vx+=(wx*spd-P.vx)*Math.min(1,acc*dt); P.vz+=(wz*spd-P.vz)*Math.min(1,acc*dt);
  if(wl>0&&P.ground) P.bob+=dt*spd*1.35;
  // wind gust pushes you off the tower
  if(timers.gust>0){ const r=Math.hypot(P.x,P.z)||1; P.vx+=(P.x/r*7.5+(-P.z/r)*3)*dt; P.vz+=(P.z/r*7.5+(P.x/r)*3)*dt; }
  P.jumpBuf=Math.max(0,P.jumpBuf-dt); P.coyote=Math.max(0,P.coyote-dt);
  if(P.jumpBuf>0&&P.coyote>0&&P.alive&&timers.freeze<=0){ P.vy=timers.moon>0?13:8.9; P.jumpBuf=0; P.coyote=0; P.ground=null; sfx('jump'); }
  P.vy-=(timers.moon>0?11:24)*dt; if(P.vy<-40) P.vy=-40;
  if(P.ground&&P.ground.mv){ const v=platVel(P.ground,time); P.x+=v[0]*dt; P.z+=v[1]*dt; }
  P.x+=P.vx*dt; P.y+=P.vy*dt; P.z+=P.vz*dt;
  const wasGround=P.ground, vyPre=P.vy; P.ground=null;
  // the tower itself
  { const r=Math.hypot(P.x,P.z); if(r<RSP+R_P&&r>1e-3){ P.x*=(RSP+R_P)/r; P.z*=(RSP+R_P)/r; } }
  // the island at the bottom
  { const r=Math.hypot(P.x,P.z); if(r<BASE_R&&P.y<=0.08&&P.y>-0.6&&P.vy<=0.01){ P.y=0; P.vy=0; P.ground={type:'base',i:0}; } }
  // platforms near your height
  const i0=Math.max(1,Math.floor(P.y/DY)-3), i1=Math.min(LEVELS,Math.floor(P.y/DY)+3);
  for(let i=i0;i<=i1;i++){ const p=PL[i]; if(!solidNow(p)) continue; const c=platPos(p,time), top=c[1], bot=c[1]-p.h-0.2;
    const rx=P.x-c[0], rz=P.z-c[2], lx=rx*p.tx+rz*p.tz, lz=rx*p.nx+rz*p.nz, hx=p.w/2, hz=p.d/2;
    const qx=Math.max(-hx,Math.min(hx,lx)), qz=Math.max(-hz,Math.min(hz,lz)), dx=lx-qx, dz=lz-qz, d=Math.hypot(dx,dz);
    if(d<R_P*0.72&&P.y>=top-0.45&&P.y<=top+0.08&&P.vy<=0.01){ P.y=top; P.vy=0; P.ground=p; continue; }
    if(d<R_P&&P.y<top-0.05&&P.y+H_P>bot){
      if(P.vy>0&&P.y+H_P-P.vy*dt<=bot+0.06){ P.y=bot-H_P; P.vy=0; continue; }
      let px=0,pz=0; if(d>1e-4){ px=dx/d*(R_P-d); pz=dz/d*(R_P-d); } else { const ax=hx+R_P-Math.abs(lx), az=hz+R_P-Math.abs(lz); if(ax<az) px=Math.sign(lx||1)*ax; else pz=Math.sign(lz||1)*az; }
      P.x+=p.tx*px+p.nx*pz; P.z+=p.tz*px+p.nz*pz; }
  }
  // crumbling floors, bounce pads, spinning bars and swinging hammers
  for(let i=i0;i<=i1;i++){ const p=PL[i];
    if(p.type==='crumble'){ if(P.ground===p&&p.ob.gone<0){ p.ob.t+=dt; if(p.ob.t>0.65){ p.ob.gone=time; p.ob.t=0; sfx('slap'); P.ground=null; } }
      else if(p.ob.gone>0&&time>p.ob.gone+3.2){ p.ob.gone=-1; p.ob.t=0; } else if(P.ground!==p) p.ob.t=Math.max(0,p.ob.t-dt*0.5); }
    if(p.type==='bounce'&&P.ground===p&&P.alive){ P.vy=14.5; P.ground=null; P.coyote=0; sfx('jump'); camDipV-=2; for(let k=0;k<20;k++) spawn(sparkP,P.x,P.y,P.z,(Math.random()-.5)*4,2+Math.random()*3,(Math.random()-.5)*4,0.6); }
    if(!P.alive||FLY) continue;
    if(p.type==='spin'){ const c=platPos(p,time), a=time*p.ob.w+p.ob.ph, dx=Math.cos(a), dz=Math.sin(a);
      const rx=P.x-c[0], rz=P.z-c[2], along=Math.max(-p.ob.half,Math.min(p.ob.half,rx*dx+rz*dz)), ex=rx-dx*along, ez=rz-dz*along, dd=Math.hypot(ex,ez);
      if(dd<R_P+0.12&&P.y<c[1]+0.55&&P.y>c[1]-0.3&&P.hitCD<=0){ const sg=Math.sign(p.ob.w); P.vx=-dz*sg*8+ex/(dd||1)*4; P.vz=dx*sg*8+ez/(dd||1)*4; P.vy=5.5; P.ground=null; P.hitCD=0.6; shake=Math.max(shake,0.5); sfx('slap'); } }
    if(p.type==='hammer'){ const hp=hammerPos(p), dx=P.x-hp[0], dz=P.z-hp[2], dy=(P.y+0.9)-hp[1];
      if(Math.hypot(dx,dy*0.7,dz)<0.95&&P.hitCD<=0){ const sw=Math.cos(time*p.ob.w+p.ob.ph)>0?1:-1; P.vx=p.tx*sw*9+p.nx*3; P.vz=p.tz*sw*9+p.nz*3; P.vy=6; P.ground=null; P.hitCD=0.6; shake=Math.max(shake,0.7); sfx('slap'); } } }
  P.hitCD=Math.max(0,(P.hitCD||0)-dt);
  if(P.ground){ P.coyote=0.12;
    if(!wasGround&&P.alive){ sfx('land'); camDipV-=Math.min(3.2,Math.max(0,-vyPre)*0.2); }
    if(P.ground.i!==level&&P.alive) landOn(P.ground.i); }
  if(P.y<waterY-0.3&&P.alive) splash();
}
function hammerPos(p){ const c=platPos(p,time), f=p.ob.amp*Math.sin(time*p.ob.w+p.ob.ph); const piv=[c[0],c[1]+3.25,c[2]];
  return [piv[0]+p.tx*Math.sin(f)*p.ob.len,piv[1]-Math.cos(f)*p.ob.len,piv[2]+p.tz*Math.sin(f)*p.ob.len]; }
function splash(){
  P.alive=false; P.deadT=1.3; sfx('splash');
  for(let k=0;k<90;k++) spawn(waterP,P.x,waterY,P.z,(Math.random()-.5)*6,4+Math.random()*7,(Math.random()-.5)*6,1.2);
  const w=document.getElementById('water'); w.style.transition='none'; w.style.opacity=.75; requestAnimationFrame(()=>{w.style.transition='opacity 1.3s';w.style.opacity=0;});
  const before=G.cp;
  if(S.water==='one'&&G.cp>0) G.cp=Math.max(0,G.cp-CPE);
  save();
  banner('SPLASH!',S.water==='one'&&before>0?`Back one checkpoint, to level ${fmt(G.cp)}`:`Back to your checkpoint, level ${fmt(G.cp)}`,true);
}

/* ---------- flying up and down the tower ---------- */
function pathPos(s){
  s=Math.max(0,Math.min(LEVELS,s)); const i=Math.floor(s), j=Math.min(LEVELS,i+1), f=s-i;
  const ra=i===0?7.2:PL[i].rad, rb=j===0?7.2:PL[j].rad, ta=i===0?PL[1].th-0.55:PL[i].th, tb=j===0?PL[1].th-0.55:PL[j].th;
  const th=ta+(tb-ta)*f, rad=ra+(rb-ra)*f+1.6, y=PL[i].y+(PL[j].y-PL[i].y)*f+0.9;
  return [Math.cos(th)*rad,y,Math.sin(th)*rad,th];
}
function travel(to,why){
  to=Math.max(0,Math.min(LEVELS,Math.round(to)));
  const from=FLY?FLY.cur:level;
  if(Math.abs(to-from)<0.5){ return false; }
  const n=Math.abs(to-from);
  FLY={from,to,cur:from,t:0,dur:Math.min(6.5,1.0+Math.log2(n+1)*0.62),third:n>=10||(FLY&&FLY.third),up:to>from,spin:Math.random()*6};
  P.alive=true; P.vx=P.vy=P.vz=0; P.ground=null; sfx(to>from?'rise':'fall');
  return true;
}
function stepFly(dt){
  const F=FLY; F.t+=dt; const k=Math.min(1,F.t/F.dur), e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
  const prev=F.cur; F.cur=F.from+(F.to-F.from)*e;
  const q=pathPos(F.cur), lift=Math.sin(Math.PI*k)*Math.min(5,Math.abs(F.to-F.from)*0.04+1.2);
  F.px=q[0]+Math.cos(q[3])*lift; F.py=q[1]+Math.sin(Math.PI*k)*1.2; F.pz=q[2]+Math.sin(q[3])*lift; F.th=q[3];
  F.vel=(F.cur-prev)/Math.max(dt,1e-4);
  const shown=Math.round(F.cur); if(shown!==level){ level=shown; bumpLevel(); }
  if(Math.random()<0.9) for(let m=0;m<3;m++) spawn(sparkP,F.px+(Math.random()-.5)*0.6,F.py+0.8+(Math.random()-.5)*1.4,F.pz+(Math.random()-.5)*0.6,(Math.random()-.5)*1.5,(F.up?-3:3)*Math.random(),(Math.random()-.5)*1.5,0.6+Math.random()*0.5);
  waterY+=(Math.min(waterTarget(),PL[Math.max(0,Math.floor(F.cur/CPE)*CPE)].y-6.5)-waterY)*Math.min(1,dt*2);
  if(k>=1){ const to=F.to; FLY=null; placeAt(to); camBlend=F.third?1:0;
    if(F.up){ landOn(to,true); setCp(Math.max(G.cp,to)); } else { level=to; G.level=to; if(G.cp>to) setCp(to); }
    if(to>=LEVELS&&!winT) win();
    save(); sfx('land'); shake=Math.max(shake,0.25);
    for(let m=0;m<60;m++){ const an=Math.random()*6.283; spawn(sparkP,P.x,P.y+0.2,P.z,Math.cos(an)*4,2+Math.random()*3,Math.sin(an)*4,0.8); } }
}

/* ---------- SLAP: a giant hand swats you off your platform ---------- */
let slaps=[];
function slap(name,power){ if(!P.alive) return false; slaps.push({t:0,name,power,side:Math.random()<.5?-1:1,hit:false}); sfx('whoosh'); return true; }
function slapPose(sl){
  const r=Math.hypot(P.x,P.z)||1, n=[P.x/r,0,P.z/r], t=[-P.z/r,0,P.x/r];
  const k=sl.t/0.75, along=(k-0.5)*16*sl.side;
  const c=[P.x+t[0]*along+n[0]*(0.6+Math.sin(k*Math.PI)*0.4),P.y+0.6+Math.sin(k*Math.PI)*0.6,P.z+t[2]*along+n[2]*(0.6+Math.sin(k*Math.PI)*0.4)];
  return {c,n,t};
}
function stepSlap(sl,dt){
  sl.t+=dt; if(FLY) return;
  if(!sl.hit&&sl.t>=0.36){ sl.hit=true; const {n,t}=slapPose(sl); const k=sl.power;
    P.vx=n[0]*(9+k*3)-t[0]*sl.side*4; P.vz=n[2]*(9+k*3)-t[2]*sl.side*4; P.vy=6+k*1.5; P.ground=null; P.coyote=0;
    shake=Math.max(shake,0.9); sfx('slap');
    const el=document.getElementById('slap'); el.querySelector('.n').textContent=sl.name?`from ${sl.name}`:''; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
    for(let m=0;m<60;m++) spawn(sparkP,P.x,P.y+1.2,P.z,(Math.random()-.5)*8,Math.random()*6,(Math.random()-.5)*8,0.6); }
}

/* ---------- the LEVEL WHEEL ---------- */
const WSEG=[{t:'UP 10',v:10},{t:'DOWN 10',v:-10},{t:'UP 25',v:25},{t:'DOWN 5',v:-5},{t:'UP 50',v:50},{t:'DOWN 25',v:-25},
  {t:'UP 5',v:5},{t:'DOWN 50',v:-50},{t:'UP 100',v:100},{t:'BACK A\nCHECKPOINT',v:'cp'},{t:'JACKPOT\nUP 250',v:250},{t:'DOWN 100',v:-100}];
const WW=[10,10,9,10,7,8,10,6,4,5,2,3];   // how often each one lands
const wcv=document.getElementById('wcv'), wx=wcv.getContext('2d'), WN=WSEG.length, WA=Math.PI*2/WN;
const wheelFace=(()=>{ const c=document.createElement('canvas'); c.width=c.height=920; const x=c.getContext('2d'), R=400, cx=460, cy=460;
  for(let i=0;i<WN;i++){ const s=WSEG[i], a0=i*WA, a1=a0+WA, up=typeof s.v==='number'&&s.v>0, gold=s.v===250, cpS=s.v==='cp';
    const g=x.createRadialGradient(cx,cy,40,cx,cy,R);
    if(gold){ g.addColorStop(0,'#fff3c4'); g.addColorStop(1,'#f59e0b'); } else if(cpS){ g.addColorStop(0,'#d8b4fe'); g.addColorStop(1,'#6d28d9'); }
    else if(up){ g.addColorStop(0,i%2?'#6ee7b7':'#86efac'); g.addColorStop(1,i%2?'#047857':'#15803d'); }
    else { g.addColorStop(0,i%2?'#fda4af':'#fca5a5'); g.addColorStop(1,i%2?'#be123c':'#b91c1c'); }
    x.beginPath(); x.moveTo(cx,cy); x.arc(cx,cy,R,a0,a1); x.closePath(); x.fillStyle=g; x.fill();
    x.strokeStyle='#ffffffcc'; x.lineWidth=5; x.stroke();
    x.save(); x.translate(cx,cy); x.rotate(a0+WA/2); x.textAlign='right'; x.textBaseline='middle';
    x.font=`${s.t.includes('\n')?38:52}px EmpowerFont,Luckiest Guy, Impact, sans-serif`; x.lineWidth=9; x.strokeStyle='#1e0b3acc'; x.fillStyle='#fff';
    const lines=s.t.split('\n'); lines.forEach((ln,k)=>{ const y=(k-(lines.length-1)/2)*42; x.strokeText(ln,R-34,y); x.fillText(ln,R-34,y); });
    x.restore(); }
  const rg=x.createLinearGradient(0,0,920,920); rg.addColorStop(0,'#fff7d1'); rg.addColorStop(0.5,'#f5c542'); rg.addColorStop(1,'#b7791f');
  x.lineWidth=34; x.strokeStyle=rg; x.beginPath(); x.arc(cx,cy,R+16,0,Math.PI*2); x.stroke();
  x.lineWidth=4; x.strokeStyle='#7c4a03'; x.beginPath(); x.arc(cx,cy,R+33,0,Math.PI*2); x.stroke();
  return c; })();
let wheel=null, wheelQ=[], wheelAng=0;
function queueWheel(name,n){ for(let k=0;k<Math.min(5,n);k++) wheelQ.push(name); }
function pickSeg(){ const tot=WW.reduce((s,v)=>s+v,0); let r=Math.random()*tot; for(let i=0;i<WN;i++){ r-=WW[i]; if(r<=0) return i; } return 0; }
function stepWheel(dt){
  const el=document.getElementById('wheel');
  if(!wheel&&wheelQ.length&&!FLY){ const name=wheelQ.shift(), target=pickSeg();
    const cur=((wheelAng%(Math.PI*2))+Math.PI*2)%(Math.PI*2);
    let fin=-Math.PI/2-(target+0.2+Math.random()*0.6)*WA; fin=((fin%(Math.PI*2))+Math.PI*2)%(Math.PI*2);
    const delta=(fin-cur+Math.PI*2)%(Math.PI*2)+Math.PI*2*(5+Math.floor(Math.random()*3));
    wheel={name,target,start:wheelAng,delta,t:0,dur:4.6,done:false,lastSeg:-1,showT:0};
    document.getElementById('wwho').textContent=`${name} spun the LEVEL WHEEL`; document.getElementById('wres').textContent='';
    el.classList.add('on'); sfx('whoosh'); }
  if(!wheel) return;
  const W=wheel; W.t+=dt;
  const k=Math.min(1,W.t/W.dur), e=1-Math.pow(1-k,4); wheelAng=W.start+W.delta*e;
  const seg=Math.floor((((-Math.PI/2-wheelAng)%(Math.PI*2))+Math.PI*4)%(Math.PI*2)/WA);
  if(seg!==W.lastSeg){ W.lastSeg=seg; if(k<1) sfx('tick'); }
  drawWheel(k>=1);
  if(k>=1&&!W.done){ W.done=true; W.showT=0; const s=WSEG[W.target]; document.getElementById('wres').textContent=s.t.replace('\n',' ')+'!'; sfx(typeof s.v==='number'&&s.v<0?'bonk':'win'); }
  if(W.done){ W.showT+=dt;
    if(W.showT>1.3&&!W.applied){ W.applied=true; const s=WSEG[W.target];
      if(s.v==='cp'){ const to=Math.max(0,G.cp-CPE); G.cp=to; travel(to); banner('BACK A CHECKPOINT',`${W.name}'s wheel spin`,true); }
      else { travel(level+s.v); banner(s.v>0?`UP ${s.v}!`:`DOWN ${-s.v}!`,`${W.name}'s wheel spin`,s.v<0); }
      feed('',`<b>${esc(W.name)}</b>'s wheel: ${esc(s.t.replace('\n',' '))}`); }
    if(W.showT>1.9){ el.classList.remove('on'); wheel=null; } }
}
function drawWheel(stopped){
  const x=wx, cx=460, cy=460; x.clearRect(0,0,920,920);
  x.save(); x.translate(cx,cy); x.rotate(wheelAng); x.drawImage(wheelFace,-460,-460);
  for(let i=0;i<24;i++){ const an=i/24*Math.PI*2, on=stopped?(Math.floor(time*8)%2===i%2):(Math.floor(time*14+i)%3===0);
    x.beginPath(); x.arc(Math.cos(an)*416,Math.sin(an)*416,11,0,Math.PI*2); x.fillStyle=on?'#fffbe0':'#8a5a12'; x.shadowColor='#ffd76a'; x.shadowBlur=on?24:0; x.fill(); }
  x.shadowBlur=0; x.restore();
  const hg=x.createRadialGradient(cx-20,cy-20,10,cx,cy,90); hg.addColorStop(0,'#fff'); hg.addColorStop(0.4,'#f0abfc'); hg.addColorStop(1,'#6d28d9');
  x.beginPath(); x.arc(cx,cy,86,0,Math.PI*2); x.fillStyle=hg; x.fill(); x.lineWidth=8; x.strokeStyle='#fff'; x.stroke();
  x.font='42px EmpowerFont,Luckiest Guy, Impact, sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillStyle='#2e1065'; x.fillText('SPIN',cx,cy+2);
  // pointer at the top
  x.beginPath(); x.moveTo(cx-34,14); x.lineTo(cx+34,14); x.lineTo(cx,84); x.closePath();
  const pg=x.createLinearGradient(0,14,0,84); pg.addColorStop(0,'#fff'); pg.addColorStop(1,'#f0abfc'); x.fillStyle=pg; x.fill(); x.lineWidth=6; x.strokeStyle='#2e1065'; x.stroke();
}

/* ---------- particles and fireworks ---------- */
const sparkP=makeP(['#f0abfc','#c084fc','#fde68a','#ffffff','#a5f3fc'].map(c=>hex(c).map(v=>v*1.6)),[0.3,0.1,0.4],1,false);
const waterP=makeP([[1,1,1],[0.75,0.95,1]],[0.5,0.8,0.9],0.3,false);
const confP=makeP(['#f472b6','#facc15','#34d399','#60a5fa','#c084fc','#ffffff','#fb923c'].map(hex),[1,1,1],0,true);
const dustP=makeP([[1,0.85,0.7]],[1,0.8,0.6],0.5,false);
let rockets=[];
function firework(){ const r=Math.hypot(P.x,P.z)||1; rockets.push({x:P.x+(Math.random()-.5)*16+P.x/r*10,y:P.y,z:P.z+(Math.random()-.5)*16+P.z/r*10,vy:20+Math.random()*6,t:0,life:0.9+Math.random()*0.4,c:sparkP.cols[(Math.random()*sparkP.cols.length)|0]}); sfx('launch'); }
function stepRockets(dt){
  for(const r of rockets){ r.t+=dt; r.y+=r.vy*dt; r.vy-=9*dt; if(Math.random()<0.8) spawn(sparkP,r.x,r.y,r.z,(Math.random()-.5),-2,(Math.random()-.5),0.3);
    if(r.t>=r.life){ r.dead=true; for(let k=0;k<120;k++){ const a=Math.random()*6.283,b=Math.acos(Math.random()*2-1),sp=9+Math.random()*4;
      spawn(sparkP,r.x,r.y,r.z,Math.cos(a)*Math.sin(b)*sp,Math.cos(b)*sp,Math.sin(a)*Math.sin(b)*sp,1.3+Math.random()*0.8,Math.random()<0.7?r.c:null); } sfx('pop'); } }
  rockets=rockets.filter(r=>!r.dead);
}

/* ---------- gifts and live events ---------- */
function doAction(act,user,pic,count=1){
  const name=user||'someone', n=Math.max(1,Math.round(count));
  switch(act){
    case 'levelup': { const k=Math.min(LEVELS,n); if(level>=LEVELS){ feed(pic,`<b>${esc(name)}</b> tried to level you up`); break; }
      travel(level+k); banner(`UP ${fmt(k)}!`,`${name} sent you flying up`); feed(pic,`<b>${esc(name)}</b> sent you up ${fmt(k)} level${k>1?'s':''}`); break; }
    case 'leveldown': { const k=Math.min(LEVELS,n); if(level<=0){ feed(pic,`<b>${esc(name)}</b> tried to level you down`); break; }
      travel(level-k); banner(`DOWN ${fmt(k)}!`,`${name} sent you down`,true); feed(pic,`<b>${esc(name)}</b> sent you down ${fmt(k)} level${k>1?'s':''}`); break; }
    case 'cpback': { const to=Math.max(0,G.cp-CPE*Math.min(10,n)); G.cp=to; save(); travel(to); banner('BACK A CHECKPOINT',`${name} sent you to level ${fmt(to)}`,true); feed(pic,`<b>${esc(name)}</b> sent you back a checkpoint`); break; }
    case 'wheel': queueWheel(name,n); feed(pic,`<b>${esc(name)}</b> spun the LEVEL WHEEL`); break;
    case 'slap': if(FLY||!slap(name,Math.max(1,Math.min(3,n)))) feed(pic,`<b>${esc(name)}</b> tried to slap you`); else feed(pic,`<b>${esc(name)}</b> sent a SLAP!`); break;
    case 'speed': case 'moon': case 'freeze': case 'gust': case 'ice': {
      const secs=Math.max(3,Math.min(60,n<3?8:n)); timers[act]=Math.max(timers[act],0)+secs;
      const t={speed:['SPEED BOOST!','run run run'],moon:['MOON JUMP!','super high jumps'],freeze:['FROZEN!','you can not move'],gust:['WIND GUST!','hold on tight'],ice:['ICE TIME!','everything is slippery']}[act];
      banner(t[0],`${t[1]} for ${secs}s, from ${name}`,act==='freeze'||act==='gust'||act==='ice'); feed(pic,`<b>${esc(name)}</b> sent ${t[0].toLowerCase().replace('!','')}`); sfx(act==='gust'?'gust':act==='freeze'?'bonk':'level'); break; }
    case 'reset': if(IvanReset.reset(name,n)){ feed(pic,`<b>${esc(name)}</b> started a RESET!`); sfx('bonk'); } else feed(pic,`<b>${esc(name)}</b> wants a reset too`); break;
    case 'save': if(IvanReset.save(name)){ feed(pic,`<b>${esc(name)}</b> SAVED you!`); sfx('level'); } else feed(pic,`<b>${esc(name)}</b> sent a save`); break;
  }
}
function autoAct(c){ return c>=1000?['levelup',100]:c>=100?['wheel',1]:c>=30?['slap',1]:c>=5?['leveldown',5]:['levelup',2]; }
const giftStreaks={}; let likeBank=0;
function handleLive(msg){
  const ev=msg.event||msg.type, d=msg.data||msg, name=d.nickname||d.uniqueId||'viewer', pic=d.profilePictureUrl||'';
  const R=rules();
  if(ev==='gift'){
    const key=(d.uniqueId||name)+'|'+(d.giftId||d.giftName), rc=d.repeatCount||1; let add=rc;
    if(d.giftType===1){const prev=giftStreaks[key]||0;add=Math.max(0,rc-prev);giftStreaks[key]=d.repeatEnd?0:rc;}
    if(!add) return;
    const gn=String(d.giftName||'').toLowerCase();
    let r=R.find(r=>r.type==='gift'&&((r.giftId&&d.giftId&&String(r.giftId)===String(d.giftId))||String(r.name||'').toLowerCase()===gn));
    if(!r) r=R.find(r=>r.type==='othergift');
    if(!r||r.action==='none') return;
    if(r.action==='auto'){ const [a2,n2]=autoAct(d.diamondCount||1); doAction(a2,name,pic,n2*add); return; }
    doAction(r.action,name,pic,(+r.amount||1)*(r.action==='reset'||r.action==='save'?1:add));
  } else if(ev==='like'){
    const r=R.find(r=>r.type==='like'); if(!r||r.action==='none') return;
    likeBank+=d.likeCount||1; const every=Math.max(1,+r.every||100); let k=0;
    while(likeBank>=every&&k<20){likeBank-=every;k++;}
    if(k) doAction(r.action,name,pic,(+r.amount||1)*k);
  } else if(ev==='follow'||ev==='share'||ev==='subscribe'){
    const r=R.find(r=>r.type===ev); if(r&&r.action!=='none') doAction(r.action,name,pic,+r.amount||1);
  } else if(ev==='chat'){
    const c=String(d.comment||'').trim().toLowerCase();
    for(const r of R) if(r.type==='chat'&&r.command&&r.action!=='none'&&c.startsWith(String(r.command).toLowerCase())){ doAction(r.action,name,pic,+r.amount||1); break; }
  }
}

/* ---------- TikFinity ---------- */
let ws=null,wsTimer=null,wsTries=0;
function connect(){
  clearTimeout(wsTimer); try{if(ws){ws.onclose=null;ws.close();}}catch(e){}
  const a0=shared().ws||S.ws, b0=/127\.0\.0\.1/.test(a0)?a0.replace('127.0.0.1','localhost'):a0.replace('localhost','127.0.0.1'), list=a0===b0?[a0]:[a0,b0];
  const url=list[wsTries%list.length]; wsTries++;
  try{ws=new WebSocket(url);}catch(e){wsTimer=setTimeout(connect,3000);return;}
  let opened=false;
  ws.onopen=()=>{opened=true;wsTries=0;};
  ws.onclose=()=>{wsTimer=setTimeout(connect,opened?3000:(wsTries%list.length?300:4000));};
  ws.onerror=()=>{};
  ws.onmessage=m=>{try{handleLive(JSON.parse(m.data));}catch(e){console.warn(e);}};
}
addEventListener('message',e=>{
  const m=e.data; if(!m||m.ivanonly!==1) return;
  if(m.cmd==='event'&&m.msg) handleLive(m.msg);
  if(m.cmd==='startover') restartClimb('START OVER');
  if(m.cmd==='ping'&&e.source) try{ e.source.postMessage({ivanonly:1,cmd:'pong',id:GAME_ID},'*'); }catch(_){}
});
try{ if(window.opener) window.opener.postMessage({ivanonly:1,cmd:'pong',id:GAME_ID},'*'); }catch(_){}
try{ if(window.parent!==window) window.parent.postMessage({ivanonly:1,cmd:'pong',id:GAME_ID},'*'); }catch(_){}
function restartClimb(why){ IvanReset.cancel&&IvanReset.cancel(); G.cp=0; save(); if(!travel(0)) placeAt(0); level=0; G.level=0; save(); if(why) banner(why,'Back to the bottom',true); }

/* ---------- little UI helpers ---------- */
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function fmt(n){ return Math.round(n).toLocaleString('en-US'); }
function feed(pic,html){
  const f=document.getElementById('feed'),d=document.createElement('div');d.className='fi';
  d.innerHTML=(pic?`<img src="${esc(pic)}" onerror="this.remove()">`:'')+`<span>${html}</span>`;
  f.prepend(d);while(f.children.length>6)f.lastChild.remove();setTimeout(()=>d.remove(),15000);
}
let banTimer;
function banner(a,b,down){ document.getElementById('ba').textContent=a; document.getElementById('bb').textContent=b;
  const el=document.getElementById('banner'); el.classList.toggle('down',!!down); el.classList.add('on'); clearTimeout(banTimer); banTimer=setTimeout(()=>el.classList.remove('on'),2300); }
function bumpLevel(){ const n=document.getElementById('lvn'); n.classList.add('bump'); clearTimeout(bumpLevel.t); bumpLevel.t=setTimeout(()=>n.classList.remove('bump'),120); }
