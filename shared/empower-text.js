/* EMPOWER GAMES text style: BIG text (titles, big numbers, main buttons) uses Luckiest Guy
   with a black outline (4 thick). Small text keeps the normal clean font. */
(function(){
  const me=document.currentScript, base=me&&me.src?me.src.replace(/empower-text\.js.*$/,''):'shared/';
  const head=document.head||document.documentElement;
  const l=document.createElement('link'); l.rel='stylesheet'; l.href='https://fonts.googleapis.com/css2?family=Luckiest+Guy&display=swap'; head.appendChild(l);
  const FAM="EmpowerFont,'Luckiest Guy',Impact,sans-serif";
  const st=document.createElement('style');
  st.textContent=`@font-face{font-family:EmpowerFont;src:url(${base}fonts/LuckiestGuy-Regular.ttf) format('truetype');font-display:swap}
.eg-big,.eg-big *{font-family:${FAM}!important;font-weight:400!important;font-style:normal!important;font-synthesis:none!important;-webkit-text-stroke:4px #000!important;paint-order:stroke fill!important;letter-spacing:.02em}
.eg-grad{background:none!important;-webkit-background-clip:border-box!important;background-clip:border-box!important;-webkit-text-fill-color:#fff!important;color:#fff!important}`;
  head.appendChild(st);
  // which text counts as big: titles and numbers in the display font, anything 22px or larger, and the main buttons
  const BTN='.play,#spgo,.go,button.big,.btn-big';
  const ownText=el=>{ for(const n of el.childNodes) if(n.nodeType===3&&n.nodeValue.trim()) return true; return false; };
  const check=el=>{
    if(el.closest&&el.closest('svg')) return; const tag=el.tagName; if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||tag==='OPTION'||tag==='SCRIPT'||tag==='STYLE') return;
    if(el.closest&&el.closest('.eg-plain')) return;
    if(el.matches&&el.matches(BTN)){ el.classList.add('eg-big'); return; }
    if(!ownText(el)) return; const cs=getComputedStyle(el), px=parseFloat(cs.fontSize)||0;
    if(px>=22||/Lilita|Luckiest/i.test(cs.fontFamily)){
      if(cs.webkitBackgroundClip==='text'||cs.backgroundClip==='text') el.classList.add('eg-grad');
      el.classList.add('eg-big'); }
  };
  const scan=root=>{ if(!root||root.nodeType!==1) return; check(root); root.querySelectorAll('*').forEach(check); };
  const start=()=>{ scan(document.body); let q=[], t=0;
    new MutationObserver(ms=>{ for(const m of ms) for(const n of m.addedNodes){ if(n.nodeType===1) q.push(n); else if(n.nodeType===3&&n.parentElement) q.push(n.parentElement); }
      if(q.length&&!t) t=setTimeout(()=>{ const Q=[...new Set(q)]; q=[]; t=0; Q.forEach(e=>e.isConnected&&scan(e)); },40); }).observe(document.body,{childList:true,subtree:true}); };
  if(document.body) start(); else document.addEventListener('DOMContentLoaded',start);
  // big text drawn on canvases (bomb screen, boards, wheel, pad numbers) gets the same font and outline
  const C=window.CanvasRenderingContext2D&&CanvasRenderingContext2D.prototype; if(!C||C.__empowerText) return; C.__empowerText=true;
  const fill=C.fillText;
  C.fillText=function(t,x,y,m){
    const px=parseFloat((String(this.font).match(/([\d.]+)px/)||[0,16])[1])||16;
    if(this.__noOutline||px<22||!String(t).trim()) return m===undefined?fill.call(this,t,x,y):fill.call(this,t,x,y,m);
    this.save();
    if(!/digital|mono|seg/i.test(this.font)) this.font=String(this.font).replace(/^(.*?)([\d.]+px)(\s*\/\s*[\d.]+(px)?)?\s+.*$/,(a,pre,sz)=>`${pre.replace(/\b(bold|[5-9]00)\b/g,'').trim()} ${sz} ${FAM}`.trim());
    this.lineJoin='round'; this.miterLimit=2; this.lineWidth=Math.max(4,px*0.12); this.strokeStyle='#000'; this.shadowColor='transparent';
    if(m===undefined) this.strokeText(t,x,y); else this.strokeText(t,x,y,m);
    this.restore(); this.save();
    if(!/digital|mono|seg/i.test(this.font)) this.font=String(this.font).replace(/^(.*?)([\d.]+px)(\s*\/\s*[\d.]+(px)?)?\s+.*$/,(a,pre,sz)=>`${pre.replace(/\b(bold|[5-9]00)\b/g,'').trim()} ${sz} ${FAM}`.trim());
    const r=m===undefined?fill.call(this,t,x,y):fill.call(this,t,x,y,m); this.restore(); return r;
  };
})();
