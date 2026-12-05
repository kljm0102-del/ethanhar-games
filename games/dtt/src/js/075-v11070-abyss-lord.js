
// v1.10.70: Abyss Lord intercepts a successful hit aimed at its owner's base.
// The hit's ordinary base damage (1 HP) is redirected to the Abyss Lord and resolved with unit DEF.
(function(){
  const priorAttack=window.resolveUnitAttack||(typeof resolveUnitAttack==='function'?resolveUnitAttack:null);
  function findAbyss(owner){
    const b=(typeof board!=='undefined'?board:(window.board||[]));
    for(let r=0;r<b.length;r++)for(let c=0;c<(b[r]||[]).length;c++){
      const cell=b[r][c];for(const u of (cell?.units||[]))if(u.name==='심연의 대군주'&&Number(u.owner)===Number(owner)&&Number(u.hp)>0)return {u,cell,r,c};
    }
    return null;
  }
  function redirectDamage(attacker,owner){
    const target=findAbyss(owner);if(!target)return {redirected:false};
    const u=target.u,atk=Math.max(0,Number(attacker?.atk||0)),def=Math.max(0,Number(u.def||0)),raw=atk-def;
    let damage=0,roll=null,detail='';
    if(raw>0){damage=raw;detail=`ATK ${atk} − 심연의 대군주 DEF ${def} = ${damage}`;}
    else{
      roll=Math.floor(Math.random()*6)+1;
      if(typeof window.v195LuckyRollSucceeds==='function')damage=window.v195LuckyRollSucceeds(atk,def,roll,Math.random)?1:0;
      else damage=(def-atk>=2?roll===6:(def-atk===1?roll>=5:roll>=4))?1:0;
      detail=`ATK ${atk} − DEF ${def} = ${raw}, 행운 판정 D6 ${roll} → 피해 ${damage}`;
    }
    u.hp-=damage;
    if(typeof window.logMessage==='function')window.logMessage(`👁️ 심연의 대속: 본진이 받을 피해 1을 심연의 대군주가 대신 받았습니다. ${detail}. HP ${Math.max(0,u.hp)}/${u.maxHp||u.hp+damage}`,Number(owner));
    if(u.hp<=0){
      const i=target.cell.units.indexOf(u);if(i>=0)target.cell.units.splice(i,1);
      if(typeof window.logMessage==='function')window.logMessage('💀 심연의 대군주가 본진을 대신해 쓰러졌습니다. 이번 공격의 본진 피해는 막았습니다.',Number(owner));
      if(typeof window.uniqueMonsterStates!=='undefined'&&window.uniqueMonsterStates?.[u.name])window.uniqueMonsterStates[u.name].isAlive=false;
    }
    if(typeof window.updateHUD==='function')window.updateHUD();if(typeof window.renderBoard==='function')window.renderBoard();
    return {redirected:true,damage,roll,unit:u};
  }
  if(priorAttack&&!priorAttack.__v11070AbyssInterception){
    const wrapped=function(unit,sr,sc,tr,tc,player,allowFriendly){
      const b=(typeof board!=='undefined'?board:(window.board||[])),targetCell=b?.[tr]?.[tc];
      const isEnemyBase=!!targetCell&&((Number(player)===1&&targetCell.type==='base_p2')||(Number(player)===2&&targetCell.type==='base_p1'));
      if(!isEnemyBase)return priorAttack.apply(this,arguments);
      const defenderOwner=Number(player)===1?2:1,enemy=defenderOwner===1?(typeof p1!=='undefined'?p1:window.p1):(typeof p2!=='undefined'?p2:window.p2);
      if(!enemy)return priorAttack.apply(this,arguments);
      const desc=Object.getOwnPropertyDescriptor(enemy,'hp');
      // Intercept only the HP decrement caused synchronously by this successful base attack.
      let hp=Number(enemy.hp||0),intercepted=null,installed=false;
      try{
        Object.defineProperty(enemy,'hp',{configurable:true,enumerable:true,get(){return hp;},set(v){const next=Number(v);if(next<hp&&intercepted===null){const distNow=typeof getAttackDistance==='function'?getAttackDistance(sr,sc,tr,tc,targetCell.type):Math.abs(sr-tr)+Math.abs(sc-tc);const a=(b?.[sr]?.[sc]?.units||[]).find(x=>Number(x.owner)===Number(player)&&!(x.isSummonTurn&&window.v140IsAmbushUnit?.(x))&&(!window.getUnitRemainingAttacks||window.getUnitRemainingAttacks(x)>0)&&(!window.getEffectiveAttackRange||window.getEffectiveAttackRange(x,targetCell.type)>=distNow))||unit;const result=redirectDamage(a,defenderOwner);if(result.redirected){intercepted=result;return;}}hp=next;}});installed=true;
      }catch(_){return priorAttack.apply(this,arguments);}
      let out;
      try{out=priorAttack.apply(this,arguments);}finally{
        try{if(desc){if(Object.prototype.hasOwnProperty.call(desc,'value'))Object.defineProperty(enemy,'hp',{...desc,value:hp});else Object.defineProperty(enemy,'hp',desc);}else{delete enemy.hp;enemy.hp=hp;}}catch(_){try{enemy.hp=hp;}catch(__){}}
      }
      if(intercepted&&typeof window.checkWinConditions==='function')window.checkWinConditions();
      return out;
    };
    wrapped.__v11070AbyssInterception=true;window.resolveUnitAttack=wrapped;try{resolveUnitAttack=wrapped;}catch(_){}
  }
  // Rebalance: a little less attack in exchange for more staying power.
  const roster=window.MONSTER_TYPES||(typeof MONSTER_TYPES!=='undefined'?MONSTER_TYPES:[]);
  for(const m of roster)if(m?.name==='심연의 대군주'){
    Object.assign(m,{hp:13,maxHp:13,atk:7,def:2,move:2,range:1,cost:9,traitBudgetCost:3.0,role:'본진 대속 · 최후의 수호 괴수',abilityId:'abyssLordInterception',specialAbility:'심연의 대속: 아군 본진이 적 몬스터의 공격으로 피해를 받을 때, 본진 대신 피해를 받습니다. 본진 피해는 1이지만 심연의 대군주에게는 공격자의 ATK와 심연의 대군주의 DEF로 일반 피해를 계산하며, ATK가 DEF 이하이면 일반 행운 타격 규칙을 적용합니다. 이 효과로 심연의 대군주가 쓰러져도 해당 공격의 본진 피해는 막습니다. 본진 HP가 정확히 2일 때만 소환 가능하며 소환 시 본진 HP 1·소환력 8·개척력 8을 소모합니다.'});
  }
  const addRule=function(){
    const root=document.querySelector('#rulebook-content, .rulebook-content, [id*="rulebook"] .modal-body, #rulebook-modal .modal-content, .rulebook-body, [role="dialog"] .modal-body');
    document.getElementById('v11069-rulebook')?.remove();
    if(!root||document.getElementById('v11070-rulebook'))return;
    const sec=document.createElement('section');sec.id='v11070-rulebook';sec.innerHTML='<hr><h3>v1.10.70 · 심연의 대군주 특수 능력</h3><p><b>심연의 대군주:</b> HP 13 / ATK 7 / DEF 2 / MOV 2 / RNG 1. 아군 본진이 적 몬스터 공격으로 피해를 받을 때, 본진 대신 심연의 대군주가 피해를 받습니다. 본진에 들어갈 피해는 기본적으로 1이지만, 심연의 대군주에게 적용할 때는 공격자의 ATK − 심연의 대군주의 DEF로 일반 피해를 계산합니다. 차이가 0 이하이면 일반 행운 타격 규칙을 적용합니다. 심연의 대군주가 이 피해로 쓰러져도 해당 공격의 본진 피해는 막습니다. 본진 HP가 정확히 2일 때만 소환할 수 있고, 소환 시 본진 HP 1·소환력 8·개척력 8을 소모합니다.</p><p><b>적용 범위:</b> 적 몬스터의 명중한 본진 공격에만 발동합니다. 본진 방어 사격, 고립·지속·상태 이상 피해에는 발동하지 않습니다. 심연의 대군주가 없거나 이미 쓰러졌다면 본진은 기존 규칙대로 피해를 받습니다.</p><p><b>밸런스 변경:</b> 기존 HP 11 / ATK 8에서 HP 13 / ATK 7로 조정했습니다. DEF 2, 이동력 2, 사거리 1, 비용 9는 유지합니다. 특수 능력 예산은 3.0으로 재산정했으며 이는 설계상 추정값이고, 전투 시뮬레이션으로 확정된 값은 아닙니다.</p>';
    root.appendChild(sec);
  };
  const oldOpen=window.openRulebook||(typeof openRulebook==='function'?openRulebook:null);
  if(oldOpen&&!oldOpen.__v11070){const w=function(){const out=oldOpen.apply(this,arguments);setTimeout(addRule,0);return out;};w.__v11070=true;window.openRulebook=w;try{openRulebook=w;}catch(_){}}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addRule);else addRule();
  const log=document.getElementById('changelog-box');if(log&&!document.getElementById('v11070-changelog')){const e=document.createElement('div');e.id='v11070-changelog';e.style.cssText='padding:8px 0 12px;border-bottom:1px solid #334155';e.innerHTML='<b>ver. 1.10.70 · 심연의 대군주 본진 대속</b><br>• 본진 공격 피해를 심연의 대군주가 대신 받도록 변경. 대군주에게는 공격자의 ATK와 DEF를 이용한 일반 피해/행운 타격 규칙 적용.<br>• 심연의 대군주가 대속 피해로 쓰러져도 그 공격의 본진 피해는 방지.<br>• 스탯을 HP 11 / ATK 8에서 HP 13 / ATK 7로 변경.';log.insertBefore(e,log.firstChild);}
  // All Lv.9 production routes share the single per-turn summon opportunity.
  const fusionState=window.__v11067FusionState;
  const recipePair=units=>{
    if(!fusionState||!Array.isArray(units)||units.length!==2||Number(units[0].owner)!==Number(units[1].owner))return false;
    return (fusionState.recipes||[]).some(r=>units.some(u=>u.name===r.a&&Number(u.level)===8)&&units.some(u=>u.name===r.b&&Number(u.level)===6));
  };
  const canMerge=window.v196StackCanMerge||(typeof v196StackCanMerge==='function'?v196StackCanMerge:null);
  if(canMerge&&!canMerge.__v11070SummonOpportunity){const w=function(moving,targetUnits,player){const all=[...(moving||[]),...(targetUnits||[])];if(recipePair(all)&&window.v215State?.summonUsed){if(typeof window.logMessage==='function')window.logMessage('융합 불가: 이번 턴의 몬스터 소환 기회를 이미 사용했습니다.',Number(player));return false;}return canMerge.apply(this,arguments);};w.__v11070SummonOpportunity=true;window.v196StackCanMerge=w;try{v196StackCanMerge=w;}catch(_){}}
  const priorRender=window.renderBoard||(typeof renderBoard==='function'?renderBoard:null);
  if(fusionState&&priorRender&&!priorRender.__v11070FusionOpportunity){const w=function(){const before=new Set((fusionState.pending||[]).map(j=>j.id));const out=priorRender.apply(this,arguments);for(const job of (fusionState.pending||[])){if(before.has(job.id))continue;if(window.v215State?.summonUsed){const owner=Number(job.owner),player=owner===1?(typeof p1!=='undefined'?p1:window.p1):(typeof p2!=='undefined'?p2:window.p2);if(player){player.stars=Number(player.stars||0)+4;player.earth=Number(player.earth||0)+3;}fusionState.pending=fusionState.pending.filter(j=>j.id!==job.id);for(const u of job.units){u.lv9FusionPending=false;u.remainingMove=Number(u.move||1);u.remainingAttacks=typeof getUnitAttackLimit==='function'?getUnitAttackLimit(u):Number(u.attacks||1);u.hasMovedThisTurn=false;u.hasAttackedThisTurn=false;u.actionUsedThisTurn=false;}if(typeof window.logMessage==='function')window.logMessage('융합 취소: 이번 턴의 몬스터 소환 기회를 이미 사용했습니다. 자원은 반환되었습니다.',owner);}else if(window.v215State){window.v215State.summonUsed=true;}}return out;};w.__v11070FusionOpportunity=true;window.renderBoard=w;try{renderBoard=w;}catch(_){}}
  window.__v11070Audit={version:'1.10.70',abyss:{hp:13,atk:7,def:2,interceptsBaseMonsterAttacks:true,usesAttackerAtkMinusAbyssDef:true,baseDamageBlockedIfAbyssDies:true},summonOpportunityShared:true,fusionCosts:{summonPower:4,earthPower:3}};
  const ver=document.querySelector('.version');if(ver)ver.textContent='ver. 1.10.70 · 심연의 대군주 본진 대속';document.title='브린홀트의 유희 · v1.10.70 · 심연의 대군주 본진 대속';const h1=document.querySelector('h1');if(h1)h1.innerHTML=h1.innerHTML.replace(/1\.10\.\d+/g,'1.10.70');
})();
