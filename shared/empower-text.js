/* EMPOWER GAMES text style: every word uses Luckiest Guy with a black outline (4 thick).
   Used by the launcher, the loading screen and every game. */
(function(){
  const me=document.currentScript, base=me&&me.src?me.src.replace(/empower-text\.js.*$/,''):'shared/';
  const head=document.head||document.documentElement;
  const l=document.createElement('link'); l.rel='stylesheet'; l.href='https://fonts.googleapis.com/css2?family=Luckiest+Guy&display=swap'; head.appendChild(l);
  const st=document.createElement('style');
  st.textContent=`@font-face{font-family:EmpowerFont;src:url(${base}fonts/LuckiestGuy-Regular.ttf) format('truetype');font-display:swap}
*,*::before,*::after{font-family:EmpowerFont,'Luckiest Guy',Impact,sans-serif!important;font-weight:400!important;font-style:normal!important;font-synthesis:none!important}
body *{-webkit-text-stroke:4px #000!important;paint-order:stroke fill!important}
input,textarea,select,option{letter-spacing:.5px}`;
  head.appendChild(st);
  // gradient-colored text can't take an outline, so it becomes solid white with the black outline
  const fixGrad=root=>{ if(!root||root.nodeType!==1) return; const L=[root,...root.querySelectorAll('*')];
    for(const el of L){ const cs=getComputedStyle(el); if(cs.webkitBackgroundClip==='text'||cs.backgroundClip==='text'){
      el.style.setProperty('background','none','important'); el.style.setProperty('-webkit-text-fill-color','#fff','important'); el.style.setProperty('color','#fff','important'); } } };
  const start=()=>{ fixGrad(document.body); let q=[], t=0;
    new MutationObserver(ms=>{ for(const m of ms) for(const n of m.addedNodes) if(n.nodeType===1) q.push(n);
      if(q.length&&!t) t=setTimeout(()=>{ const Q=q; q=[]; t=0; Q.forEach(fixGrad); },30); }).observe(document.body,{childList:true,subtree:true}); };
  if(document.body) start(); else document.addEventListener('DOMContentLoaded',start);
  // text drawn on canvases (bomb screen, boards, wheel, labels) gets the same black outline
  const C=window.CanvasRenderingContext2D&&CanvasRenderingContext2D.prototype; if(!C||C.__empowerText) return; C.__empowerText=true;
  const fill=C.fillText;
  C.fillText=function(t,x,y,m){
    if(!this.__noOutline&&String(t).trim()){
      const px=parseFloat((String(this.font).match(/([\d.]+)px/)||[0,16])[1])||16;
      this.save(); this.lineJoin='round'; this.miterLimit=2; this.lineWidth=Math.max(4,px*0.12); this.strokeStyle='#000'; this.shadowColor='transparent';
      if(m===undefined) this.strokeText(t,x,y); else this.strokeText(t,x,y,m); this.restore(); }
    return m===undefined?fill.call(this,t,x,y):fill.call(this,t,x,y,m);
  };
})();
