/* =========================================================
   SKY SPIRE  -  climb the floating platforms that spiral around a giant tower in the sky.
   Part of EMPOWER GAMES. Plain WebGL2, no downloads.
   ========================================================= */
const GAME_ID='sky-spire', SAVE_KEY='empower.skyspire.v1', LEVELS=1000, CPE=25, DY=1.05, RSP=3.4;
const META=(window.GAMES||[]).find(g=>g.id===GAME_ID)||{};
const ES=window.EmpowerSettings;
let S,G;
function load(){
  let d={}; try{d=JSON.parse(localStorage.getItem(SAVE_KEY))||{};}catch(e){}
  S=Object.assign({ws:'ws://127.0.0.1:21213/',goal:5,water:'last'},d.S||{}); if(!S.w2){ S.w2=1; S.water='last'; }
  G=Object.assign({level:0,cp:0,wins:0,best:0},d.G||{});
}
function save(){ try{localStorage.setItem(SAVE_KEY,JSON.stringify({S,G}));}catch(e){} }
load();
function rules(){ try{const r=JSON.parse(localStorage.getItem('ivanonly.rules.'+GAME_ID)); if(Array.isArray(r)) return r;}catch(e){} return META.rules||[]; }
function shared(){ try{return JSON.parse(localStorage.getItem('ivanonly.settings'))||{};}catch(e){return {};} }
let time=0;
