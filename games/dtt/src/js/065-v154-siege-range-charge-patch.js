
(function(){
  const style=document.createElement('style');style.id='v154-range-visibility';style.textContent=`
    .cell.in-range,.cell.attack-range,.cell.valid-target,.cell.range-highlight,.cell.movement-range,
    #game-grid .cell.in-range,#game-grid .cell.attack-range,#game-grid .cell.valid-target,#game-grid .cell.range-highlight {
      outline:2px solid rgba(56,189,248,.98)!important;outline-offset:-3px;
      box-shadow:inset 0 0 0 999px rgba(56,189,248,.15),0 0 7px rgba(56,189,248,.38)!important;
    }
    .cell.attack-target,#game-grid .cell.attack-target{outline:3px solid #fbbf24!important;outline-offset:-4px;}
  `;document.head.appendChild(style);
  // Keep all future aura implementations non-stacking by default. Explicit opt-in requires allowAuraStacking=true.
  const capAura=()=>{try{if(typeof window.__v152CollectAuraState!=='function')return;const old=window.__v152CollectAuraState;window.__v152CollectAuraState=function(){const a=old.apply(this,arguments);if(a&&a.bonus instanceof Map){for(const [u,n] of a.bonus){if(!u?.allowAuraStacking)a.bonus.set(u,Math.min(1,Number(n)||0));}}return a;};}catch(e){console.warn('v1.10.55 aura cap',e);}};capAura();
  // Enforce siege base range: range 3 for bases, but never attack a base/path/monster at distance 1.
  const oldRange=window.getEffectiveAttackRange; if(typeof oldRange==='function'){window.getEffectiveAttackRange=function(unit,targetType=''){if(['드워프 성벽깨미','드워프 거석 투석기'].includes(unit?.name)){const afterMove=oldRange.call(this,unit,'');return String(targetType).includes('base_')?Math.min(3,afterMove):afterMove;}return oldRange.apply(this,arguments);};try{getEffectiveAttackRange=window.getEffectiveAttackRange;}catch(_){}}
  // Patch range eligibility at the shared resolver boundary for siege units (all target kinds require distance >=2).
  const oldResolve=window.resolveUnitAttack;if(typeof oldResolve==='function'&&!oldResolve.__v154Siege){const wrapped=function(unit,sr,sc,tr,tc,player,allowFriendly=false){const b=typeof board!=='undefined'?board:window.board,src=b?.[sr]?.[sc],target=b?.[tr]?.[tc];if(src&&target){const dist=typeof getAttackDistance==='function'?getAttackDistance(sr,sc,tr,tc,target.type):Math.abs(sr-tr)+Math.abs(sc-tc);const siege=(src.units||[]).some(u=>['드워프 성벽깨미','드워프 거석 투석기'].includes(u.name)&&Number(u.owner)===Number(player??currentPlayer));if(siege&&dist<2){if(typeof logMessage==='function')logMessage('공성무기는 인접한 1칸 거리에서는 공격할 수 없습니다.',Number(player??currentPlayer));return false;}}return oldResolve.apply(this,arguments);};wrapped.__v154Siege=true;window.resolveUnitAttack=wrapped;try{resolveUnitAttack=wrapped;}catch(_){}}
})();
