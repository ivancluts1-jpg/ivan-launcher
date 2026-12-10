/* =========================================================
   EMPOWER game settings: sound and picture, shared by every game.
   One setting changes every game (saved as "empower.gfx").

   In a game:
     <script src="../../shared/game-settings.js"></script>
     const ES = window.EmpowerSettings;
     ES.mount(document.getElementById('somePanel'));   // draws the sliders and switches
     ES.sfxOut()    // connect sound effects here  (instead of AC.destination)
     ES.musicOut()  // connect music here
     ES.get().res   // resolution percent, .quality, .shadows, .bloom, .fov, .sens, .fps
     ES.onChange(s => { ... })
   ========================================================= */
(function () {
  const KEY = 'empower.gfx';
  const DEF = { master: 80, sfx: 90, music: 40, res: 100, quality: 'high', shadows: true, bloom: true, fov: 80, sens: 1, fps: false, shake: true };
  const S = Object.assign({}, DEF);
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
  const subs = [];
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} subs.forEach(f => { try { f(S); } catch (e) {} }); }

  /* sound: everything goes through master, then effects or music */
  let AC = null, master = null, sfxG = null, musicG = null;
  function audio() {
    if (AC) { if (AC.state === 'suspended') AC.resume().catch(() => {}); return AC; }
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      master = AC.createGain(); sfxG = AC.createGain(); musicG = AC.createGain();
      const comp = AC.createDynamicsCompressor(); comp.threshold.value = -10; comp.ratio.value = 4;
      sfxG.connect(master); musicG.connect(master); master.connect(comp); comp.connect(AC.destination);
      applySound();
    } catch (e) { AC = null; }
    return AC;
  }
  function applySound() {
    if (!AC) return; const t = AC.currentTime;
    master.gain.setTargetAtTime(Math.pow(S.master / 100, 1.5), t, 0.03);
    sfxG.gain.setTargetAtTime(S.sfx / 100, t, 0.03);
    musicG.gain.setTargetAtTime(Math.pow(S.music / 100, 1.4) * 0.8, t, 0.05);
  }
  subs.push(applySound);
  addEventListener('storage', e => { if (e.key !== KEY) return; try { Object.assign(S, JSON.parse(e.newValue) || {}); } catch (_) {} subs.forEach(f => { try { f(S); } catch (_) {} }); });

  /* the panel */
  const CSS = `.es{display:grid;gap:18px}.es h3{font:400 24px EmpowerFont,Luckiest Guy,Impact,sans-serif;color:#e9d5ff;margin:0 0 6px;letter-spacing:.5px}
.es .esg{background:#0e0820e6;border:1px solid #a855f755;border-radius:16px;padding:16px 18px}
.es .esr{display:grid;grid-template-columns:170px 1fr 60px;gap:12px;align-items:center;margin:9px 0;font:400 15px EmpowerFont,Luckiest Guy,system-ui,sans-serif;color:#f3eefc}
.es .esr small{display:block;font-weight:600;font-size:12px;color:#b9a8d6}
.es input[type=range]{width:100%;accent-color:#a855f7;height:22px}
.es .esv{font:400 14px EmpowerFont,Luckiest Guy,sans-serif;color:#d8b4fe;text-align:right}
.es select{background:#1a1030;border:1px solid #a855f777;color:#fff;border-radius:10px;padding:7px 10px;font:400 14px EmpowerFont,Luckiest Guy,sans-serif}
.es .tg{position:relative;width:52px;height:28px;border-radius:99px;background:#3a2d55;border:none;cursor:pointer;transition:background .15s}
.es .tg::after{content:'';position:absolute;left:3px;top:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:left .15s}
.es .tg.on{background:#a855f7}.es .tg.on::after{left:27px}`;
  function mount(el) {
    if (!el) return;
    if (!document.getElementById('es-css')) { const st = document.createElement('style'); st.id = 'es-css'; st.textContent = CSS; document.head.appendChild(st); }
    const slider = (k, label, tip, min, max, step, fmt) => `<div class="esr"><label>${label}<small>${tip}</small></label><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}"><span class="esv" data-v="${k}"></span></div>`;
    const toggle = (k, label, tip) => `<div class="esr"><label>${label}<small>${tip}</small></label><span></span><button class="tg" data-t="${k}"></button></div>`;
    el.innerHTML = `<div class="es">
      <div class="esg"><h3>Sound</h3>
        ${slider('master', 'Master volume', 'Everything', 0, 100, 1)}
        ${slider('sfx', 'Game sounds', 'Jumps, hits, gifts', 0, 100, 1)}
        ${slider('music', 'Music', 'Background music', 0, 100, 1)}</div>
      <div class="esg"><h3>Picture</h3>
        ${slider('res', 'Resolution', 'Lower runs faster, higher looks sharper', 50, 150, 5)}
        <div class="esr"><label>Graphics<small>How fancy it looks</small></label><select data-s="quality"><option value="low">Low (fastest)</option><option value="medium">Medium</option><option value="high">High</option><option value="ultra">Ultra (best)</option></select><span></span></div>
        ${toggle('shadows', 'Shadows', 'Real shadows from the sun')}
        ${toggle('bloom', 'Glow', 'Bright things glow')}
        ${toggle('shake', 'Camera shake', 'Shake when you get hit')}
        ${slider('fov', 'Field of view', 'How wide you can see', 60, 110, 1)}
        ${toggle('fps', 'Show FPS', 'Frames per second in the corner')}</div>
      <div class="esg"><h3>Controls</h3>
        ${slider('sens', 'Mouse speed', 'How fast you look around', 0.2, 3, 0.1)}</div>
    </div>`;
    const show = () => {
      el.querySelectorAll('[data-k]').forEach(i => { i.value = S[i.dataset.k]; });
      el.querySelectorAll('[data-v]').forEach(v => { const k = v.dataset.v, x = S[k]; v.textContent = k === 'sens' ? (+x).toFixed(1) + 'x' : k === 'fov' ? x + '°' : x + '%'; });
      el.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('on', !!S[b.dataset.t]));
      el.querySelectorAll('[data-s]').forEach(s => { s.value = S[s.dataset.s]; });
    };
    el.querySelectorAll('[data-k]').forEach(i => i.addEventListener('input', () => { S[i.dataset.k] = +i.value; save(); show(); }));
    el.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => { S[b.dataset.t] = !S[b.dataset.t]; save(); show(); }));
    el.querySelectorAll('[data-s]').forEach(s => s.addEventListener('change', () => { S[s.dataset.s] = s.value; save(); show(); }));
    show();
  }

  window.EmpowerSettings = {
    get: () => S,
    set(k, v) { S[k] = v; save(); },
    onChange(f) { subs.push(f); },
    audio,
    sfxOut() { audio(); return sfxG || (AC && AC.destination); },
    musicOut() { audio(); return musicG || (AC && AC.destination); },
    mount,
    renderScale: () => Math.max(0.5, Math.min(1.5, (S.res || 100) / 100))
  };
})();
