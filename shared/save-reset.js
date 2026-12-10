/* =========================================================
   EMPOWER GAMES  -  RESET and SAVE for every game
   Put this in a game (after gifts.js and games.js):
     <script src="../../shared/save-reset.js"></script>
   Then:
     IvanReset.setup({ gameId: 'my-game', onReset: name => { ...reset the game... }, isPaused: () => false });
     IvanReset.reset(viewerName, seconds)   // a RESET gift came in
     IvanReset.save(viewerName)             // a SAVE gift came in
   Viewers can go back and forth: reset, save, reset, save.
   ========================================================= */
(function () {
  const css = `
#ivreset{position:fixed;left:50%;top:150px;transform:translateX(-50%) scale(.6);opacity:0;transition:all .25s;text-align:center;pointer-events:none;display:flex;flex-direction:column;align-items:center;z-index:40;font-family:EmpowerFont,Luckiest Guy,Impact,sans-serif}
#ivreset.on{opacity:1;transform:translateX(-50%) scale(1)}
#ivreset img{width:150px;height:150px;object-fit:contain;filter:drop-shadow(0 8px 14px #000b)}
#ivreset .gb{width:130px;height:130px;border-radius:28px;display:grid;place-items:center;background:linear-gradient(135deg,#c084fc,#7c3aed);box-shadow:0 8px 24px #000a;font-size:64px;color:#fff;text-shadow:0 4px 0 #3b0764}
#ivreset .gn{font-size:30px;color:#fff;text-shadow:0 3px 0 #3b0764,0 0 14px #000c;margin-top:4px;max-width:80vw}
#ivreset .w{font-size:76px;line-height:1;color:#ffe36e;text-shadow:0 5px 0 #6a1010,0 0 24px #000c}
#ivreset .n{font-size:58px;line-height:1;color:#fff;text-shadow:0 4px 0 #6a1010,0 0 20px #000c;margin-top:2px}
#ivreset .b{width:260px;height:12px;border-radius:8px;background:#0008;overflow:hidden;margin-top:6px;border:2px solid #fff4}
#ivreset .b i{display:block;height:100%;background:#ff5d5d;width:100%}
#ivreset.saved .w{color:#a6f04a;text-shadow:0 5px 0 #1d4a12,0 0 24px #000c}
#ivreset.saved .n,#ivreset.saved .b{display:none}`;
  let el, opts = { gameId: '', onReset: () => {}, isPaused: () => false }, pending = null, hideTimer = null, last = 0;
  function $(c) { return el.querySelector(c); }
  function build() {
    if (el) return;
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    el = document.createElement('div'); el.id = 'ivreset';
    el.innerHTML = '<div class="p"></div><div class="w">SAVE?!</div><div class="n">60</div><div class="b"><i></i></div>';
    document.body.appendChild(el);
  }
  function rules() {
    try { const r = JSON.parse(localStorage.getItem('ivanonly.rules.' + opts.gameId)); if (Array.isArray(r)) return r; } catch (e) {}
    const g = (window.GAMES || []).find(x => x.id === opts.gameId); return (g && g.rules) || [];
  }
  function saveGift() { return rules().find(r => r.action === 'save' && r.type === 'gift') || null; }
  function saveGiftPicture(g) { g = g || saveGift(); return g ? (g.img || (window.giftPicture ? window.giftPicture(g.name) : '')) : ''; }
  let shownSave = null;
  // shows the save gift: its picture and name. No picture? A gift box with the name. Always shown.
  function drawSave() {
    const g = saveGift(), key = g ? g.name + '|' + (g.img || '') : 'none'; if (key === shownSave) return; shownSave = key;
    const p = $('.p'); p.innerHTML = '';
    if (!g) return;
    const box = () => { const d = document.createElement('div'); d.className = 'gb'; d.innerHTML = '<svg width="78" height="78" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8"><rect x="3" y="9" width="18" height="12" rx="1.5"/><path d="M2 9h20v-3H2zM12 6v15M12 6c-2-4-7-4-6-1 1 2 6 1 6 1zM12 6c2-4 7-4 6-1-1 2-6 1-6 1z"/></svg>'; return d; };
    const img = saveGiftPicture(g);
    if (img) { const im = document.createElement('img'); im.alt = ''; im.src = img; im.onerror = () => { im.replaceWith(box()); }; p.appendChild(im); }
    else p.appendChild(box());
    const n = document.createElement('div'); n.className = 'gn'; n.textContent = 'SEND ' + String(g.name).toUpperCase(); p.appendChild(n);
  }
  function tick() {
    const now = performance.now(), dt = Math.min(0.25, (now - last) / 1000); last = now;
    if (!pending) return;
    if (now - (tick.d || 0) > 1000) { tick.d = now; drawSave(); }
    if (opts.isPaused()) return;
    pending.left -= dt;
    $('.n').textContent = Math.max(0, Math.ceil(pending.left));
    $('.b i').style.width = Math.max(0, 100 * pending.left / pending.total) + '%';
    if (pending.left <= 0) { const name = pending.name; pending = null; el.classList.remove('on'); try { opts.onReset(name); } catch (e) { console.warn(e); } }
  }
  window.IvanReset = {
    setup(o) { Object.assign(opts, o || {}); build(); last = performance.now(); setInterval(tick, 100); },
    reset(name, seconds) {
      build();
      if (pending) return false;
      const secs = Math.max(5, Math.min(300, !seconds || seconds < 5 ? 60 : seconds));
      pending = { left: secs, total: secs, name: name || 'someone' };
      clearTimeout(hideTimer); el.classList.remove('saved');
      $('.w').textContent = 'SAVE?!'; $('.n').textContent = secs; $('.b i').style.width = '100%';
      shownSave = null; drawSave();
      el.classList.add('on'); return true;
    },
    save(name) {
      if (!pending) return false;
      pending = null; el.classList.add('saved'); $('.w').textContent = 'SAVED!';
      clearTimeout(hideTimer); hideTimer = setTimeout(() => { if (!pending) el.classList.remove('on'); }, 1500);
      return true;
    },
    cancel() { pending = null; if (el) el.classList.remove('on'); },
    active() { return !!pending; }
  };
})();
