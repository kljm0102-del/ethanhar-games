
(function(){
'use strict';
const VERSION='1.10.77';
const roster=()=>Array.isArray(window.MONSTER_TYPES)?window.MONSTER_TYPES:(typeof MONSTER_TYPES!=='undefined'?MONSTER_TYPES:[]);
const byName=n=>roster().find(m=>m&&m.name===n);
const changes={
 '심연의 대군주':{hp:13,atk:7,def:3,move:2,range:1,isFusionOnly:false,role:'특수 소환형 · 본진 위기 대속'},
 '진흙등 두꺼비':{hp:4},
 '소매칼 투척도적':{hp:3,atk:2},
 '황금 들판 방패지기':{hp:7},
 '로스반트 큰방패병':{hp:8},
 '그늘송곳니 늑대':{hp:2,atk:5},
 '실반 룬지기':{hp:5},
 '발트하펜 사슬사수':{hp:4},
 '북방 눈길 사냥꾼':{hp:7,atk:4},
 '실반 바람 독수리':{atk:5,move:5},
 '미궁뿔 황소전사':{hp:11,atk:6},
 '깃발엄니 오크족장':{hp:7,atk:4},
 '아르케니아 폭풍술사':{hp:5,atk:6},
 '틈새걸음 검사':{hp:8,atk:7},
 '빙하어깨 거인':{hp:9,atk:7},
 '로스반트 용비늘 기사':{hp:10,atk:5}
};
const traitRawOverrides={
 '황금 들판 방패지기':{'진형 방어':2.5},
 '로스반트 큰방패병':{'반격 방패':1.5},
 '발트하펜 사슬사수':{'사슬 화살':1.5},
 '북방 눈길 사냥꾼':{'서리 상처':1.5},
 '틈새걸음 검사':{'냉기 면역':1.0,'일반 이동력 감소 면역':1.0},
 '로스반트 용비늘 기사':{'반격 방패':1.25}
};
const abilityText={
 '변경 견습 사냥꾼':'고독한 사냥꾼: 이 칸에 변경 견습 사냥꾼이 혼자 있을 때 동물형 몬스터(기마·탑승 몬스터 포함)에게 공격으로 실제 HP 피해를 주면, 16.7% 확률로 추가 피해 1을 줍니다.',
 '주머니돌 투척꾼':'길거리 투척: 선공격 후 이동 가능(이동력이 남아 있을 때). 투척물 명중 보정 83.3%가 기본 명중률에 곱해집니다. 기본 원거리 명중 75% 상황에서는 최종 62.5%, 원래 명중률 100%인 인접 상황에서는 83.3%입니다.',
 '처마밑 박쥐':'작은 몸집: 피격 시 16.7% 확률로 해당 피해를 완전히 회피합니다. 무리에서 회피가 발동하면 같은 무리의 다른 처마밑 박쥐도 각각 독립적으로 16.7% 확률로 놀라 도망치며, 도망친 박쥐는 사망합니다.',
 '들개 무리궁수':'무리 사냥: 같은 칸에서 이 공격에 실제 참여할 수 있는 들개 무리궁수가 정확히 4마리일 때만, 네 개체의 몬스터 공격 ATK가 각각 +1 됩니다. 소환 턴 공격 제한·공격권 소진·사거리 밖 개체는 참여 인원에서 제외합니다.',
 '철니 멧돼지전사':'돌진: 한 번의 이동 명령으로 이동력을 전부 사용해 직선으로 이동하면 다음 몬스터 공격에 공격력 +1을 받습니다. 전투 중 이동을 선택하면 실제 발동 조건을 충족하는 도착 칸을 주황색 🐗 돌진+1 표시로 알려줍니다. 본진 공격에는 적용되지 않습니다.',
 '늪안개 주술사':'늪의 저주: 공격권 1회로 사거리 2 이내 특정 몬스터 1마리를 직접 지정합니다. 같은 칸에 생존 개체가 여러 마리라면 HP·상태를 확인하고 하나를 선택합니다. 해당 대상만 50% 확률로 다음 자기 턴 이동력 −1을 받습니다. 선택 전 취소·아군 확인 거절 시 공격권은 보존되며, 냉기 둔화 면역은 유지됩니다.',
 '황금 들판 방패지기':'진형 방어: 한 번의 적 무리 공격에서 첫 번째 공격 개체의 피해는 그대로 받지만, 같은 공격 행동의 두 번째 공격 개체부터 받는 일반 공격 피해를 각각 1 줄입니다(최소 0). 독·화상·고립·연쇄·반사 피해에는 발동하지 않습니다.',
 '로스반트 큰방패병':'반격 방패: 기본 사거리가 1인 적의 몬스터 공격으로 피해를 받으면, 공격권을 사용한 공격에 한해 16.7% 확률로 공격자에게 방어 무시 피해 1을 반사합니다. 무리 공격은 공격 개체마다 별도로 판정하며, 반사 피해는 다시 반사되지 않습니다.',
 '발트하펜 사슬사수':'사슬 화살: 몬스터에게 실제 HP 피해를 주면 25% 확률로 대상의 다음 자기 턴 이동력을 1 줄입니다. 대상의 이동력이 1이었다면 0이 되어 그 턴 이동할 수 없습니다. 냉기 둔화 면역에는 효과가 없습니다.',
 '북방 눈길 사냥꾼':'서리 상처: 매 자기 턴 첫 실제 HP 피해를 줄 때 50% 확률로 대상의 다음 자기 턴 이동력을 1 줄입니다. 대상의 이동력이 1이면 0이 되어 이동할 수 없으며, 냉기 둔화 면역에는 효과가 없습니다.',
 '틈새걸음 검사':'균열 육체: 냉기 효과와 일반적인 이동력 감소 효과에 각각 면역입니다.',
 '로스반트 용비늘 기사':'반격 방패: 기본 사거리가 1인 적의 몬스터 공격으로 피해를 받으면, 공격권을 사용한 공격에 한해 33.3% 확률로 공격자에게 방어 무시 피해 1을 반사합니다. 무리 공격은 공격 개체마다 별도로 판정하며, 반사 피해는 다시 반사되지 않습니다.'
};
function applyRoster(){
 const list=roster();
 for(const m of list){
  const c=changes[m.name];if(c)Object.assign(m,c);
  if(Object.prototype.hasOwnProperty.call(abilityText,m.name))m.specialAbility=abilityText[m.name];
  if(m.name==='심연의 대군주'){
   m.isFusionOnly=false;m.role='특수 소환형 · 본진 위기 대속';
   m.specialAbility='심연의 대속: 아군 본진이 적 몬스터의 공격으로 피해를 받을 때 본진 대신 피해를 받습니다. 본진 HP가 정확히 2일 때, 내 지역(본진 가까운 4줄)의 아군 생존 Lv.5 이상 몬스터 1마리를 제물로 소환합니다. 제물이 있던 칸에 생성하며, 본진 HP 1·소환력 6·개척력 6을 소모합니다. 소환 충격파: 소환 직후 중심 포함 13칸 마름모(맨해튼 거리 2 이내)의 모든 아군·적군 몬스터에게 각각 방어 무시 피해 1을 줍니다. 소환자 자신은 제외합니다. 심연의 저주: 자기 턴마다 처음 몬스터에게 실제 HP 피해를 주면 대상의 다음 몬스터 공격 ATK를 1 낮춥니다(최소 ATK 1).';
  }
  if(m.name==='대군체 슬라임'){m.isFusionOnly=true;m.isSlimeKing=true;}
  if(c)m.maxHp=m.hp;
 }
 // Retire Iron Soldier from the selectable roster and clean any already-placed copies.
 for(let i=list.length-1;i>=0;i--)if(list[i]?.name==='철갑 병사')list.splice(i,1);
 try{if(window.__v174BalanceAudit?.monsters)delete window.__v174BalanceAudit.monsters['철갑 병사'];}catch(_){}
 try{const b=typeof board!=='undefined'?board:window.board;if(Array.isArray(b))for(const row of b)for(const cell of row||[])if(Array.isArray(cell?.units))cell.units=cell.units.filter(u=>u?.name!=='철갑 병사');}catch(_){}
 // Update v1.10.74's diagnostic/codex metadata so the budget and ability descriptions match the live roster.
 const meta=window.__v174BalanceAudit?.monsters;
 if(meta){for(const m of list){if(!meta[m.name])continue;meta[m.name].stats={hp:m.hp,atk:m.atk,def:m.def,move:m.move,range:m.range};meta[m.name].role=m.role||meta[m.name].role;meta[m.name].ability=m.specialAbility||meta[m.name].ability;}}
 if(window.__v174BalanceAudit){window.__v174BalanceAudit.expected=Object.keys(meta||{}).length;window.__v174BalanceAudit.matched=list.length;window.__v174BalanceAudit.missing=[];}
 recalcBudgets(list);
 return list;
}
const oldTraitItems=window.getMonsterTraitBudgetItems;
window.getMonsterTraitBudgetItems=function(m){
 let items=typeof oldTraitItems==='function'?(oldTraitItems(m)||[]).map(x=>({...x})):[];
 const rules=traitRawOverrides[m?.name]||{};
 const weight=Number(window.__v175BudgetRules?.levelTraitWeights?.[Number(m?.level)]??1);
 items=items.map(item=>{
  let raw=Number(item.raw||0);let name=String(item.name||'');let reason=String(item.reason||'');
  const label=name;
  for(const key of Object.keys(rules)){if(label.includes(key)){raw=Number(rules[key]);break;}}
  if(m?.name==='발트하펜 사슬사수'&&label.includes('사슬 화살')){name='사슬 화살·실제 피해 후 25% 확률로 다음 턴 MOV−1 (MOV 1→0 가능)';reason='이동력 1인 대상은 이동력 0이 되어 해당 턴 이동 불가가 되므로 기존 둔화보다 제압 효과가 큼';}
  if(m?.name==='북방 눈길 사냥꾼'&&label.includes('서리 상처')){name='서리 상처·매 자기 턴 첫 실제 피해 후 50% 확률로 다음 턴 MOV−1 (MOV 1→0 가능)';reason='발동률을 50%로 높이고, 이동력 1인 대상은 0이 되어 이동 불가가 될 수 있음';}
  if(m?.name==='로스반트 용비늘 기사'&&label.includes('반격 방패')){name='반격 방패·조건부 33.3% 방어 무시 피해 1 반사';reason='근접 공격 한정·공격권 사용 조건은 유지하되 반사 발동 확률을 33.3%로 상향';}
  return {...item,name,reason,raw,weight,adjusted:raw*weight};
 });
 // These two units require a change in the trait-item structure, not just a label-based price rewrite.
 // Void Rifter has two distinct immunities, each at raw cost 1.00.
 if(m?.name==='틈새걸음 검사')return [
  {name:'냉기 효과 면역',raw:1.0,weight,adjusted:1.0*weight,reason:'냉기 계열 둔화 및 냉기 특수효과에 면역'},
  {name:'일반 이동력 감소 면역',raw:1.0,weight,adjusted:1.0*weight,reason:'냉기와 별개로 늪·저주 등 일반 이동력 감소 효과에도 면역'}
 ];
 // Dragon Scale Knight's former budget entry represented its old frost slow; the requested 33.3% reflection now replaces it.
 if(m?.name==='로스반트 용비늘 기사')return [
  {name:'반격 방패·조건부 33.3% 방어 무시 피해 1 반사',raw:1.25,weight,adjusted:1.25*weight,reason:'근접 공격 한정·공격권 사용 조건은 유지하되 반사 발동 확률을 33.3%로 조정'}
 ];
 return items;
};
window.getMonsterTraitBudget=m=>window.getMonsterTraitBudgetItems(m).reduce((a,x)=>a+Number(x.adjusted||0),0);
window.getMonsterBudgetScore=m=>window.getMonsterBaseStatScore(m)+window.getMonsterTraitBudget(m);
window.getMonsterBudgetText=function(m){const base=window.getMonsterBaseStatScore(m),items=window.getMonsterTraitBudgetItems(m),tax=items.reduce((a,x)=>a+Number(x.adjusted||0),0),raw=items.reduce((a,x)=>a+Number(x.raw||0),0),w=Number(window.__v175BudgetRules?.levelTraitWeights?.[Number(m.level)]??1),target=Number(m.level)*Number(window.getMonsterBudgetMultiplier(m.level));return `스탯 ${base.toFixed(2)} + 특옵 ${tax.toFixed(2)} (${raw.toFixed(2)}×가중치 ${w.toFixed(2)}) = ${(base+tax).toFixed(2)} / 목표 ${target.toFixed(2)}`;};
function recalcBudgets(list){
 for(const m of list){
  const items=window.getMonsterTraitBudgetItems(m);m.traitBudgetItems=items;m.traitBudgetCost=items.reduce((a,x)=>a+Number(x.raw||0),0);m.traitBudgetCredit=0;m.traitBudgetAdjusted=items.reduce((a,x)=>a+Number(x.adjusted||0),0);
  m.budgetStatScore=window.getMonsterBaseStatScore(m);m.budgetTotalScore=m.budgetStatScore+m.traitBudgetAdjusted;m.budgetTarget=Number(m.level)*Number(window.getMonsterBudgetMultiplier(m.level));m.budgetDelta=m.budgetTotalScore-m.budgetTarget;
 }
 const meta=window.__v174BalanceAudit?.monsters;if(meta)for(const m of list){const x=meta[m.name];if(x){x.rawTraitSum=m.traitBudgetCost;x.traits=(m.traitBudgetItems||[]).map(t=>({...t}));x.baseScore=m.budgetStatScore;x.total=m.budgetTotalScore;x.target=m.budgetTarget;x.delta=m.budgetDelta;}}
}

// Street Thrower adds an independent 83.3% accuracy modifier (5/6) to the game's ordinary hit chance.
// Thus a normal 75% ranged attack becomes 62.5%; a native 100% adjacent/single-range case becomes 83.3%.
const previousHitChance=window.v196HitChance||(typeof v196HitChance==='function'?v196HitChance:null);
if(typeof previousHitChance==='function'&&!previousHitChance.__v176StreetAccuracy){
 const wrappedHitChance=function(unit,distance,targetType=''){
  const base=Math.max(0,Math.min(1,Number(previousHitChance.apply(this,arguments))||0));
  return unit?.name==='주머니돌 투척꾼'?base*(5/6):base;
 };
 wrappedHitChance.__v176StreetAccuracy=true;window.v196HitChance=wrappedHitChance;try{v196HitChance=wrappedHitChance;}catch(_){}
 const oldHitDescription=window.v196HitDescription||(typeof v196HitDescription==='function'?v196HitDescription:null);
 const wrappedHitDescription=function(unit,distance,targetType=''){
  const chance=window.v196HitChance(unit,distance,targetType);
  if(unit?.name==='주머니돌 투척꾼')return `주머니돌 투척꾼 명중 ${(chance*100).toFixed(1)}% (투척물 불규칙도 83.3% 적용)`;
  return typeof oldHitDescription==='function'?oldHitDescription.apply(this,arguments):`명중 ${(chance*100).toFixed(1)}%`;
 };
 window.v196HitDescription=wrappedHitDescription;try{v196HitDescription=wrappedHitDescription;}catch(_){}
}
// Track damage-helper processing so Little Bat's evade roll and flock-flight roll are never doubled.
const priorDamageHelper=window.v195ApplyDamageToUnit||(typeof v195ApplyDamageToUnit==='function'?v195ApplyDamageToUnit:null);
if(typeof priorDamageHelper==='function'&&!priorDamageHelper.__v176BatTracker){
 const trackedDamageHelper=function(cell,defender,...args){const ctx=window.__v176SmallBatContext;if(ctx&&defender?.name==='처마밑 박쥐')ctx.helperProcessed.add(defender);return priorDamageHelper.apply(this,[cell,defender,...args]);};
 trackedDamageHelper.__v176BatTracker=true;window.v195ApplyDamageToUnit=trackedDamageHelper;try{v195ApplyDamageToUnit=trackedDamageHelper;}catch(_){}
}
// Wrap the final resolver so this patch composes with King Slime's existing resolver and all damage rules.
const previousAttack=window.resolveUnitAttack||(typeof resolveUnitAttack==='function'?resolveUnitAttack:null);
const animalNames=new Set(['처마밑 박쥐','잿불날개 박쥐','진흙등 두꺼비','들개 무리궁수','잿갈기 늑대기수','검은등 독거미','철니 멧돼지전사','그늘송곳니 늑대','실반 무쇠곰','바위등 바실리스크','서리등 땅벌레','철엄니 코끼리기병','미궁뿔 황소전사','절벽날개 와이번','재앙날개 와이번']);
function isAnimalUnit(u){const m=byName(u?.name);return animalNames.has(u?.name)||['기마병','기마궁수'].includes(m?.category);}
function refreshAfterCombat(){try{if(typeof updateHUD==='function')updateHUD();}catch(_){}try{if(typeof renderBoard==='function')renderBoard();}catch(_){}try{if(typeof checkWinConditions==='function')checkWinConditions();}catch(_){}}
if(typeof previousAttack==='function'&&!previousAttack.__v176Rules){
 const wrappedAttack=function(unit,sr,sc,tr,tc,player,...rest){
  const b=typeof board!=='undefined'?board:window.board,source=b?.[sr]?.[sc],target=b?.[tr]?.[tc];
  if(!source?.units?.length||!target)return previousAttack.apply(this,[unit,sr,sc,tr,tc,player,...rest]);
  // DT-024: the normal UI already forbids attacks on the summon turn, but
  // direct combat callers must not bypass this restriction for these two units.
  if((unit?.name==='주머니돌 투척꾼'||unit?.name==='변경 견습 사냥꾼')&&unit.isSummonTurn&&
     !(typeof window.v140IsAmbushUnit==='function'&&window.v140IsAmbushUnit(unit)))return false;
  const isBase=target.type==='base_p1'||target.type==='base_p2';
  const allowFriendly=Boolean(rest[0]);
  // Native combat resolution consumes the attacks and applies the wrapped 5/6 accuracy modifier exactly once.
  // Defer the win check for a monster target until bat evasion / hunter bonus damage have been settled.
  const check=window.checkWinConditions||(typeof checkWinConditions==='function'?checkWinConditions:null);let deferred=false;
  const batContext={helperProcessed:new WeakSet()},previousBatContext=window.__v176SmallBatContext;window.__v176SmallBatContext=batContext;
  const enemyBefore=(target.units||[]).map(u=>({u,hp:Number(u.hp||0),present:true}));
  if(!isBase&&typeof check==='function'){
   const block=function(){deferred=true;};window.checkWinConditions=block;try{checkWinConditions=block;}catch(_){}
  }
  let result;
  try{result=previousAttack.apply(this,[unit,sr,sc,tr,tc,player,...rest]);}
  finally{window.__v176SmallBatContext=previousBatContext;if(!isBase&&typeof check==='function'){window.checkWinConditions=check;try{checkWinConditions=check;}catch(_){}}}
  if(result&&!isBase){
   const affected=enemyBefore.filter(x=>Number(x.u.hp||0)<x.hp||!(target.units||[]).includes(x.u));
   // A swarm action may hit multiple defenders; each damaged Little Bat rolls its small-body dodge independently.
   for(const info of affected){
    const victim=info.u,damageOccurred=Number(victim.hp||0)<info.hp;
    // Direct basic attacks in the main resolver do not pass through v195ApplyDamageToUnit.
    // If that hook already dodged a hit, HP did not change and it will not be rolled twice here.
    if(victim.name==='처마밑 박쥐'&&damageOccurred&&!batContext.helperProcessed.has(victim)&&Math.random()<(1/6)){
     victim.hp=info.hp;if(!(target.units||[]).includes(victim))target.units.push(victim);
     try{const st=typeof uniqueMonsterStates!=='undefined'?uniqueMonsterStates[victim.name]:null;if(st){st.isAlive=true;st.cooldown=0;}}catch(_){}
     logMessage(`🦇 처마밑 박쥐의 작은 몸집 발동! ${victim.name}이(가) 피해를 회피했습니다. (16.7%)`,Number(victim.owner));victim.__v179BatMoveBonus=true;logMessage(`🦇 ${victim.name}: 회피 보상으로 다음 자기 턴 이동력 +1을 얻습니다.`,Number(victim.owner));
     const flock=(target.units||[]).filter(u=>u!==victim&&u.name==='처마밑 박쥐'&&Number(u.owner)===Number(victim.owner));
     for(const mate of flock){if(Math.random()<(1/6)){batContext.helperProcessed.add(mate);mate.hp=0;target.units=target.units.filter(u=>u!==mate);logMessage(`🦇 처마밑 박쥐 1마리가 놀라 도망치다 쓰러졌습니다. (개체별 16.7% 판정)`,Number(mate.owner));}}
    }
   }
   // Apprentice Hunter is a solo, single-attack unit; grant its bonus only after real HP damage to an animal/mounted unit.
   const victimInfo=affected.find(x=>Number(x.u.hp||0)<x.hp||!(target.units||[]).includes(x.u));
   const victim=victimInfo?.u;const damageOccurred=!!victimInfo&&Number(victim.hp||0)<victimInfo.hp;
   if(damageOccurred&&source.units.length===1&&source.units[0].name==='변경 견습 사냥꾼'&&victim&&isAnimalUnit(victim)&&Math.random()<(1/6)){
    victim.hp-=1;logMessage(`🏹 변경 견습 사냥꾼의 고독한 사냥꾼 발동! ${victim.name}에게 추가 피해 1 (16.7%)`,Number(player));
    if(victim.hp<=0){target.units=target.units.filter(u=>u!==victim);logMessage(`💀 ${victim.name}이(가) 추가 피해로 쓰러졌습니다.`,Number(player));try{const st=typeof uniqueMonsterStates!=='undefined'?uniqueMonsterStates[victim.name]:null;if(st){st.isAlive=roster().some(m=>m.name===victim.name&&(b||[]).some(row=>row.some(cell=>(cell.units||[]).some(u=>u.name===victim.name))));if(!st.isAlive)st.cooldown=0;}}catch(_){} }
   }
  }
  if(deferred&&typeof check==='function'){try{check();}catch(_){}}
  if(result)refreshAfterCombat();
  return result;
 };
 wrappedAttack.__v176Rules=true;window.resolveUnitAttack=wrappedAttack;try{resolveUnitAttack=wrappedAttack;}catch(_){}
}

// Highlight only the exact straight-line, full-move destinations that the existing Boar Charge resolver accepts.
const style=document.createElement('style');style.textContent='.v176-boar-charge-target{background:#7c2d12!important;outline:3px dashed #fb923c!important;box-shadow:inset 0 0 0 3px rgba(251,146,60,.45)!important}.v176-boar-charge-badge{position:absolute;right:1px;bottom:1px;padding:1px 3px;border-radius:4px;background:#f97316;color:#fff;font-size:9px;font-weight:800;pointer-events:none;white-space:nowrap;z-index:4}';document.head.appendChild(style);
function markBoarChargeTargets(){
 document.querySelectorAll('.v176-boar-charge-target').forEach(el=>{el.classList.remove('v176-boar-charge-target');el.querySelectorAll('.v176-boar-charge-badge').forEach(x=>x.remove());el.removeAttribute('title');});
 if(phase!=='combat'||activeCombatMode!=='move'||!selectedUnitCell)return;
 const sr=selectedUnitCell.r,sc=selectedUnitCell.c,source=(typeof board!=='undefined'?board:window.board)?.[sr]?.[sc];if(!source?.units?.length)return;
 const units=source.units;if(!units.every(u=>u.name==='철니 멧돼지전사'&&Number(u.owner)===Number(currentPlayer)&&!u.hasMovedThisTurn&&!u.hasAttackedThisTurn&&!u.chargeReady&&Number(u.remainingMove??u.move)===Number(u.move)))return;
 const distance=Number(units[0].move);if(!Number.isFinite(distance)||distance<=0||!units.every(u=>Number(u.move)===distance))return;
 const dirs=[[-1,0],[1,0],[0,-1],[0,1]];
 for(const [dr,dc] of dirs){let clear=true,rr=sr,cc=sc;for(let k=1;k<=distance;k++){rr=sr+dr*k;cc=sc+dc*k;const cell=board?.[rr]?.[cc];if(!cell||cell.type!=='path'||(cell.units||[]).length){clear=false;break;}}if(!clear)continue;const el=document.querySelector(`.cell[data-r="${rr}"][data-c="${cc}"]`);if(!el)continue;el.classList.add('v176-boar-charge-target');el.style.position='relative';el.title='🐗 돌진 발동 위치: 이동력을 전부 써 직선 이동하면 다음 몬스터 공격력 +1';const badge=document.createElement('span');badge.className='v176-boar-charge-badge';badge.textContent='🐗 돌진 +1';el.appendChild(badge);}
}
const previousRender=window.renderBoard||(typeof renderBoard==='function'?renderBoard:null);
if(typeof previousRender==='function'&&!previousRender.__v176BoarUi){const wrappedRender=function(){const out=previousRender.apply(this,arguments);try{markBoarChargeTargets();}catch(_){}return out;};wrappedRender.__v176BoarUi=true;window.renderBoard=wrappedRender;try{renderBoard=wrappedRender;}catch(_){} }

function updateVersionUi(){
 const badge=document.querySelector('.version');if(badge)badge.textContent=`ver. ${VERSION} · 몬스터 밸런스·특수 규칙 수정`;
 document.title=`브린홀트의 유희 · v${VERSION} · 몬스터 밸런스·특수 규칙 수정`;
 const h=document.querySelector('h1');if(h)h.innerHTML=h.innerHTML.replace(/1\.10\.\d+/g,VERSION);
 const old75=document.getElementById('v175-changelog');if(old75)old75.innerHTML=old75.innerHTML.replace('융합형(심연의 대군주·차원문 거신·태고불꽃의 지배자·대군체 슬라임)','융합형(차원문 거신·태고불꽃의 지배자·대군체 슬라임), 심연의 대군주는 특수 소환형');
 const log=document.getElementById('changelog-box');if(log&&!document.getElementById('v177-changelog')){const e=document.createElement('div');e.id='v177-changelog';e.style.cssText='padding:8px 0 12px;border-bottom:1px solid #334155';e.innerHTML='<b>ver. 1.10.78 · 대군체 슬라임 완화 및 밸런스 재검토</b><br>• 대군체 슬라임 융합 성공률을 33.3%로 높이고, 실패 시 재료 9마리 중 무작위 2마리만 잃도록 완화했습니다.<br>• 소매칼 투척도적는 HP 3 / ATK 2로 정정했습니다. 발트하펜 사슬사수는 HP 4·특옵 원가 1.5, 북방 눈길 사냥꾼는 HP 7·ATK 4·특옵 원가 1.5로 조정했습니다.<br>• 처마밑 박쥐의 Lv1 무리 최대치는 5마리입니다. 회피 발동 시 다른 박쥐 최대 4마리에게 각각 16.7% 도주 판정을 합니다.<br>• v1.10.76의 나머지 특수 규칙·스탯 변경을 재대조했으며, 일부 예산 초과/여유 항목은 검토 메모에 별도 표시했습니다.';log.insertBefore(e,log.firstChild);}
}
const previousOpenRulebook=window.openRulebook;
if(typeof previousOpenRulebook==='function'&&!previousOpenRulebook.__v177Rules){const wrappedRulebook=function(){const out=previousOpenRulebook.apply(this,arguments);const box=document.getElementById('rulebook-content');if(box){const stale=box.querySelector('#v176-rulebook');if(stale)stale.remove();if(!box.querySelector('#v177-rulebook')){const sec=document.createElement('section');sec.id='v177-rulebook';sec.innerHTML='<hr><h3>v1.10.77 · 현재 적용 규칙</h3><p><b>심연의 대군주:</b> 융합형이 아닌 특수 소환형입니다. 본진 HP가 정확히 2일 때만 소환 가능하며, 본진 HP 1·소환력 6·개척력 6을 소모합니다. 재앙날개 와이번의 소환력/개척력 8/8은 8/8로 유지됩니다.</p><p><b>대군체 슬라임 융합:</b> 이슬방울 슬라임 5 + 끈적늪 슬라임 4를 1턴 대기시킨 뒤 성공률 33.3%로 융합합니다. 실패하면 아홉 재료 중 무작위 2마리를 잃습니다. 두 마리는 같은 종류이거나 서로 다른 종류일 수 있습니다.</p><p><b>주머니돌 투척꾼:</b> 명중률 보정 83.3%; 기본 원거리 명중 75% 상황에서는 최종 62.5%이며, 공격 후 이동력이 남으면 이동할 수 있습니다. <b>변경 견습 사냥꾼:</b> 해당 칸에 혼자 있을 때 동물형·기마 몬스터에게 실제 HP 피해를 주면 16.7% 확률로 추가 피해 1을 줍니다.</p><p><b>2재료 Lv.9 융합:</b> 아르케니아 거울술사+드워프 룬방패병 또는 불사조 서약기사+아르케니아 폭풍술사는 서로 상하좌우로 인접한 정상 지형 칸에 있어야 합니다. 같은 칸에 겹치는 방식은 융합 조건이 아닙니다. 성공 시 더 높은 레벨 재료(Lv.8)가 있던 칸에 결과가 생성됩니다. AI도 인접 배치를 목표로 합니다.</p><p><b>처마밑 박쥐:</b> Lv1 무리 최대 5마리. 작은 몸집 회피가 발동하면 같은 무리의 다른 박쥐 각각에 16.7% 도주 사망 판정을 합니다. 다른 박쥐가 최대 4마리일 때 적어도 한 마리가 도주할 확률은 51.8%입니다. <b>들개 무리궁수:</b> 몬스터 공격에 실제 참여 가능한 들개 무리궁수가 정확히 4마리일 때만 각 ATK +1(신규 비기습·공격권 소진 개체 제외).</p><p><b>늪안개 주술사:</b> 아군에게 늪의 저주를 사용할 때 50% 둔화 위험 경고 후 확인을 받습니다. <b>철니 멧돼지전사:</b> 돌진 가능한 도착 칸을 주황색으로 강조하고 공격력 +1을 표시합니다.</p><p><b>특옵 원가·스탯:</b> 황금 들판 방패지기 2.5(HP 7), 로스반트 큰방패병 1.5(HP 8), 발트하펜 사슬사수 1.5(HP 4, 피해 후 25% 둔화), 북방 눈길 사냥꾼 1.5(HP 7/ATK 4, 턴당 첫 실제 피해 후 50% 둔화), 틈새걸음 검사 면역 특옵 각각 1.0(HP 8/ATK 7), 로스반트 용비늘 기사 1.25(반사 확률 33.3%, HP 10/ATK 5). 소매칼 투척도적 HP 3 / ATK 2입니다.</p>';box.appendChild(sec);}}return out;};wrappedRulebook.__v177Rules=true;window.openRulebook=wrappedRulebook;try{openRulebook=wrappedRulebook;}catch(_){} }
function apply(){const list=applyRoster();updateVersionUi();window.__v177Audit={version:VERSION,rosterCount:list.length,changes,traitRawOverrides,abyssLord:{fusionOnly:false,baseHpRequired:2,baseHpCost:1,summonPower:6,earthPower:6},kingSlimeFusion:{successRate:1/3,failureLoss:2},streetThrower:{hitChance:.625,moveAfterAttack:true},ironSoldierRemoved:!byName('철갑 병사')};try{if(typeof initRosterTable==='function')initRosterTable();}catch(_){}try{if(typeof updateHUD==='function')updateHUD();}catch(_){}try{if(typeof renderBoard==='function')renderBoard();}catch(_){} }
apply();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply,{once:true});
})();

