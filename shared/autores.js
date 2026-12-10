/* EMPOWER GAMES: keeps games smooth in full screen.
   1) caps how many pixels get drawn (full screen on a big monitor can be 3x the pixels)
   2) watches the frame rate and lowers the drawing size a little when it lags, then raises it back */
(function(){
  let scale=1, ema=0, fe=0, best=16.7, lastT=0, lastCheck=0;
  const BUDGET={low:1.3e6,medium:2.1e6,high:2.7e6,ultra:3.8e6};
  function frame(now){
    if(lastT){ const ms=Math.min(100,now-lastT);
      ema=ema?ema*0.92+ms*0.08:ms; fe=fe?fe*0.75+ms*0.25:ms;
      best=Math.max(6.5,Math.min(34,Math.min(best+0.01,fe))); }   // best = how fast this screen can go
    lastT=now;
    if(document.hidden){ lastT=0; return; }
    if(now-lastCheck>1200&&ema){ lastCheck=now;
      if(ema>best*1.3+1.5&&scale>0.55) scale=Math.max(0.55,Math.round((scale*0.88)*20)/20);
      else if(ema<best*1.12+0.6&&scale<1) scale=Math.min(1,Math.round((scale+0.05)*20)/20); }
  }
  window.AutoRes={
    // base = the size the game would like; quality = low/medium/high/ultra
    dpr(w,h,base,quality){ frame(performance.now()); let d=base*scale; const b=BUDGET[quality]||BUDGET.high, px=w*h*d*d;
      if(px>b) d=Math.sqrt(b/(w*h)); return Math.max(0.5,d); },
    get scale(){ return scale; }
  };
  document.addEventListener('fullscreenchange',()=>{ ema=0; lastCheck=performance.now(); });
})();
