/* arms and hands made in Blender: when the game asks for an arm in a pose we have a model for, use the model */
(function(){ const A=window.EmpowerArms; if(!A||A.__emp) return; const orig=A.arm; A.__emp=1;
  A.arm=function(a,o){ try{ const k='arm_'+o.W.map(x=>String(Math.floor(x*1000+0.5)).replace('-','m')).join('_');
    if(window.EMPOWER_MODELS&&window.EMPOWER_MODELS[k]){ const m=window.EmpowerModel(k); for(let i=0;i<m.length;i++) a.push(m[i]); return; } }catch(e){}
    return orig.apply(this,arguments); }; })();
