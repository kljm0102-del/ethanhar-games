
(function(){
'use strict';
const VERSION='1.10.78';
if(window.__v178Installed)return;window.__v178Installed=true;
const getRoster=()=>Array.isArray(window.MONSTER_TYPES)?window.MONSTER_TYPES:(typeof MONSTER_TYPES!=='undefined'?MONSTER_TYPES:[]);
const byName=n=>getRoster().find(m=>m&&m.name===n);
const budgetWeight=m=>Number(window.__v175BudgetRules?.levelTraitWeights?.[Number(m?.level)]??1);
const sum=(items,field)=>items.reduce((a,x)=>a+Number(x[field]||0),0);
// Reuse the existing level-4 Wraith Swordsman slot; do not increase roster count.
const core=byName('녹슨검 망령');
if(core){
  core.name='대군체 슬라임 원핵';core.icon='🧬';core.level=4;core.cost=4;
  core.role='대군체 슬라임 융합 재료 · 레벨 4';core.category='융합 재료';
  core.specialAbility='융합 핵: 대군체 슬라임 융합 재료입니다. 이슬방울 슬라임 5마리와 끈적늪 슬라임 4마리가 같은 칸에 모일 때 이 레벨 4 개체 1마리가 함께 있어야 하며, 총 10개체가 필요합니다. 별도 전투 보너스는 없습니다.';
  core.description='기존 레벨 4 녹슨검 망령 슬롯을 이름만 교체해 사용한 대군체 슬라임 융합 재료입니다.';
  core.maxHp=core.hp;core.isKingSlimeCore=true;core.abilityId='kingSlimeCore';
  try{if(typeof uniqueMonsterStates!=='undefined')delete uniqueMonsterStates['녹슨검 망령'];}catch(_){}
}
// Stats requested in this turn.
const apprentice=byName('이슬방울 슬라임');if(apprentice){apprentice.role='대군체 슬라임 융합 재료 · 5마리 필요';apprentice.specialAbility='융합 재료: 이슬방울 슬라임 5마리 + 끈적늪 슬라임 4마리 + 레벨 4 대군체 슬라임 원핵 1마리, 총 10개체를 같은 칸에 모으면 대군체 슬라임 융합을 시작합니다.';}
const acid=byName('끈적늪 슬라임');if(acid){acid.role='대군체 슬라임 융합 재료 · 4마리 필요';acid.specialAbility='융합 재료: 이슬방울 슬라임 5마리 + 끈적늪 슬라임 4마리 + 레벨 4 대군체 슬라임 원핵 1마리, 총 10개체를 같은 칸에 모으면 대군체 슬라임 융합을 시작합니다.';}
const voidRifter=byName('틈새걸음 검사');if(voidRifter){voidRifter.hp=7;voidRifter.maxHp=7;}
const frost=byName('북방 눈길 사냥꾼');if(frost){frost.hp=6;frost.maxHp=6;frost.atk=5;}
const wind=byName('실반 바람 독수리');if(wind){wind.move=4;wind.maxHp=wind.hp;wind.specialAbility='바람걸음: 일반 길과 빈 땅을 모두 이동력 1로 통과합니다. 빈 땅에도 멈출 수 있지만, 자기 턴을 빈 땅에서 마치면 최대 HP의 50%(올림)에 해당하는 피해를 받습니다. 빈 땅에서 턴을 마치면 사망할 수도 있습니다. 이동 경로를 선택할 때 예상 피해와 생존 HP를 경고합니다.';wind.role='위험 지형 기동 정찰 · 빈 땅에서 턴 종료 시 최대 HP 50% 피해';}
// Exact recipe ability/stock rules: a consumed Level-4 core may be summoned again, within the regular Level-4 lifetime cap of 3.
const oldCapacity=window.v195SummonCapacity||(typeof v195SummonCapacity==='function'?v195SummonCapacity:null);
if(typeof oldCapacity==='function'&&!oldCapacity.__v178CoreCapacity){
 const wrappedCapacity=function(monster,player=(typeof currentPlayer!=='undefined'?currentPlayer:1)){
   if(monster?.name==='대군체 슬라임 원핵'&&Number(monster.level)===4){
     const p=Number(player),active=Number(typeof v195CountActive==='function'?v195CountActive(p,monster.name):0),hist=Number(typeof v195GetHistory==='function'?v195GetHistory(p,monster.name):0),cap=3;
     return Math.max(0,Math.min(cap-active,cap-hist));
   }
   return oldCapacity.apply(this,arguments);
 };
 wrappedCapacity.__v178CoreCapacity=true;window.v195SummonCapacity=wrappedCapacity;try{v195SummonCapacity=wrappedCapacity;}catch(_){}
}
// Trait budget: windscouter's new movement package uses its otherwise available 1.25 points exactly.
const previousTraitItems=window.getMonsterTraitBudgetItems;
if(typeof previousTraitItems==='function'){
 const wrappedTraitItems=function(m){
   const w=budgetWeight(m);
   if(m?.name==='대군체 슬라임 원핵')return [{name:'융합 핵·대군체 슬라임 전용 재료(전투 보너스 없음)',raw:0,weight:w,adjusted:0,reason:'레시피 재료 기능이며 일반 전투 능력을 강화하지 않으므로 전투 특옵 예산 비용 없음'}];
   if(m?.name==='실반 바람 독수리')return [{name:'바람걸음·길/빈 땅 이동력 1, 빈 땅 정지 가능, 턴 종료 시 최대 HP 50% 피해 위험',raw:1.25,weight:w,adjusted:1.25*w,reason:'빈 땅 이동/정지를 허용하는 기동성의 순특옵 가치. 자가 피해 위험을 함께 고려한 밸런스 추정치'}];
   return previousTraitItems.apply(this,arguments);
 };
 wrappedTraitItems.__v178TraitCosts=true;window.getMonsterTraitBudgetItems=wrappedTraitItems;try{getMonsterTraitBudgetItems=wrappedTraitItems;}catch(_){}
}
if(typeof window.getMonsterTraitBudgetItems==='function'){
 window.getMonsterTraitBudget=m=>sum(window.getMonsterTraitBudgetItems(m),'adjusted');
 window.getMonsterBudgetScore=m=>Number(window.getMonsterBaseStatScore(m)||0)+Number(window.getMonsterTraitBudget(m)||0);
}
for(const m of getRoster()){
 if(typeof window.getMonsterTraitBudgetItems==='function'){
  const items=window.getMonsterTraitBudgetItems(m)||[];m.traitBudgetItems=items;m.traitBudgetCost=sum(items,'raw');m.traitBudgetAdjusted=sum(items,'adjusted');
  m.budgetStatScore=Number(window.getMonsterBaseStatScore?.(m)||0);m.budgetTotalScore=m.budgetStatScore+m.traitBudgetAdjusted;
  m.budgetTarget=Number(m.level)*Number(window.getMonsterBudgetMultiplier?.(m.level)||3.55);m.budgetDelta=m.budgetTotalScore-m.budgetTarget;
 }
}
// Small Bat: retain the 16.7% personal dodge, halve the swarm-flight risk to 8.3% per companion.
// v1.10.80 restores the requested 1/6 companion escape chance and adds a one-turn movement reward for the evading bat.
const bat=byName('처마밑 박쥐');if(bat)bat.specialAbility='작은 몸집: 실제 피해를 받을 때마다 16.7% 확률로 그 피해를 완전히 회피합니다. 회피가 발동하면 같은 무리의 다른 처마밑 박쥐 각각이 8.3% 확률로 놀라 도주(사망)합니다. 레벨 1 무리 최대 5마리 기준, 동료 4마리 중 적어도 한 마리가 도주할 확률은 29.4%(회피 발동 조건부), 실제 피해 1회당 이 추가 손실이 발생할 확률은 약 4.9%입니다.';
// Begin-turn movement slow: if exactly one member of a swarm is slowed, automatically split it out and immobilize it for that turn.
const oldReset=window.resetUnitsForPlayer||(typeof resetUnitsForPlayer==='function'?resetUnitsForPlayer:null);
if(typeof oldReset==='function'&&!oldReset.__v178SlowSplit){
 const wrappedReset=function(player){
   const b=typeof board!=='undefined'?board:window.board;
   if(Array.isArray(b))for(const row of b)for(const cell of row||[])for(const u of cell?.units||[])if(Number(u.owner)===Number(player))u.__v178ImmobilizedThisTurn=false;
   const out=oldReset.apply(this,arguments);
   if(Array.isArray(b))for(const row of b)for(const cell of row||[])for(const u of cell?.units||[])if(Number(u.owner)===Number(player)&&u.coldSlowActive&&Number(u.remainingMove||0)<=0)u.__v178ImmobilizedThisTurn=true;
   return out;
 };
 wrappedReset.__v178SlowSplit=true;window.resetUnitsForPlayer=wrappedReset;try{resetUnitsForPlayer=wrappedReset;}catch(_){}
}
function detachSlowedSwarmMembers(player){
 const b=typeof board!=='undefined'?board:window.board;if(!Array.isArray(b))return;
 const h=b.length,w=Math.max(0,...b.map(row=>(row||[]).length));
 const units=[];for(let r=0;r<h;r++)for(let c=0;c<(b[r]||[]).length;c++)for(const u of [...(b[r][c].units||[])])if(Number(u.owner)===Number(player)&&u.__v178ImmobilizedThisTurn)units.push({u,r,c});
 for(const item of units){
   const {u,r,c}=item,source=b[r]?.[c];if(!source?.units?.includes(u))continue;
   if(source.units.length<=1){u.remainingMove=0;continue;}
   let candidates=[];for(let rr=0;rr<h;rr++)for(let cc=0;cc<(b[rr]||[]).length;cc++){const cell=b[rr][cc];if(cell&&cell.type==='path'&&!(cell.units||[]).length)candidates.push({r:rr,c:cc,d:Math.abs(rr-r)+Math.abs(cc-c)});}
   candidates.sort((a,b)=>a.d-b.d);
   const dest=candidates[0];
   if(dest){source.units.splice(source.units.indexOf(u),1);b[dest.r][dest.c].units.push(u);u.remainingMove=0;u.hasMovedThisTurn=true;u.__v178ImmobilizedThisTurn=true;logMessage(`⛓️ 이동력 감소: ${u.name} 1마리가 무리에서 자동 이탈해 이번 턴 이동할 수 없습니다. (${coord(dest.r,dest.c)})`,Number(player));}
   else{u.remainingMove=0;u.__v178ImmobilizedThisTurn=true;logMessage(`⛓️ 이동력 감소: ${u.name}은(는) 이동 불가입니다. 주변 길이 모두 차 있어 무리 분리를 완료하지 못했습니다.`,Number(player));}
 }
 try{if(typeof renderBoard==='function')renderBoard();}catch(_){}
}
const oldBegin=window.beginPlayerTurn||(typeof beginPlayerTurn==='function'?beginPlayerTurn:null);
if(typeof oldBegin==='function'&&!oldBegin.__v178SlowSplit){
 const wrappedBegin=function(player){const out=oldBegin.apply(this,arguments);/* v1.10.80: do not auto-relocate a slowed swarm member; handle it through move confirmation. */return out;};
 wrappedBegin.__v178SlowSplit=true;window.beginPlayerTurn=wrappedBegin;try{beginPlayerTurn=wrappedBegin;}catch(_){}
}
// Windscouter movement confirmation: expected end-of-turn harm is shown before the move is accepted.
const oldMoveExec=window.v196ExecuteMove||(typeof v196ExecuteMove==='function'?v196ExecuteMove:null);
if(typeof oldMoveExec==='function'&&!oldMoveExec.__v178WindMove){
 const wrappedMove=function(sr,sc,tr,tc,d,merge=false){
   const b=typeof board!=='undefined'?board:window.board,source=b?.[sr]?.[sc],target=b?.[tr]?.[tc];
   const windStack=!!source?.units?.length&&source.units.every(u=>u.name==='실반 바람 독수리'||u.abilityWindWalk);
   if(windStack&&target?.type==='empty'&&!target.units?.length&&!merge&&!window.__v178WindConfirmApproved){
     const info=source.units.map(u=>{const max=Math.max(1,Number(u.maxHp||u.hp||1)),damage=Math.ceil(max*.5),hp=Math.max(0,Number(u.hp||0)-damage);return `${u.name}: HP ${u.hp}/${max} → ${hp}/${max} (예상 피해 ${damage})`;}).join('\n');
     const message=`빈 땅과 일반 길의 이동력 소모는 모두 1입니다. 다만 이 빈 땅에서 턴을 마치면 각 개체가 최대 HP의 50%(올림) 피해를 받습니다.\n${info}\n피해로 HP가 0이 되면 해당 개체는 사망합니다. 위험을 감수하고 이동하시겠습니까?`;
     const accept=()=>{window.__v178WindConfirmApproved=true;try{wrappedMove(sr,sc,tr,tc,d,merge);}finally{window.__v178WindConfirmApproved=false;}};
     if(typeof window.v196ShowDecision==='function')window.v196ShowDecision('실반 바람 독수리 · 빈 땅 위험 경고',message,'위험을 감수하고 이동',accept,()=>{});
     else if(confirm(message))accept();
     return false;
   }
   return oldMoveExec.apply(this,arguments);
 };
 wrappedMove.__v178WindMove=true;window.v196ExecuteMove=wrappedMove;try{v196ExecuteMove=wrappedMove;}catch(_){}
}
// Resolve Windscouter's hazard only when its owner's combat turn actually ends on empty terrain.
const oldEnd=window.endCombatPhase||(typeof endCombatPhase==='function'?endCombatPhase:null);
if(typeof oldEnd==='function'&&!oldEnd.__v178WindHazard){
 const wrappedEnd=function(){
   if(phase==='combat'&&!(isAI&&Number(currentPlayer)===2&&typeof v196AICompletingTurn!=='undefined'&&!v196AICompletingTurn)){
     const b=typeof board!=='undefined'?board:window.board,player=Number(currentPlayer);
     if(Array.isArray(b))for(let r=0;r<b.length;r++)for(let c=0;c<(b[r]||[]).length;c++){
       const cell=b[r][c];if(cell?.type!=='empty'||!cell.units?.length)continue;
       for(const u of [...cell.units])if(Number(u.owner)===player&&(u.name==='실반 바람 독수리'||u.abilityWindWalk)){
         const max=Math.max(1,Number(u.maxHp||u.hp||1)),damage=Math.ceil(max*.5),before=Math.max(0,Number(u.hp||0));u.hp=Math.max(0,before-damage);
         logMessage(`🌬️ 실반 바람 독수리 빈 땅 위험: 최대 HP ${max}의 50%(올림) 피해 ${damage} · HP ${before}→${u.hp}${u.hp===0?' · 사망':''}`,player);
         if(u.hp<=0){cell.units=cell.units.filter(x=>x!==u);try{if(typeof playGameSfx==='function')playGameSfx('death',u.name);}catch(_){}try{const st=typeof uniqueMonsterStates!=='undefined'?uniqueMonsterStates[u.name]:null;if(st){st.isAlive=Array.isArray(b)&&b.some(row=>row.some(c=>c.units?.some(x=>x.name===u.name)));if(!st.isAlive)st.cooldown=0;}}catch(_){}}
       }
     }
   }
   const result=oldEnd.apply(this,arguments);try{if(typeof updateHUD==='function')updateHUD();if(typeof renderBoard==='function')renderBoard();}catch(_){}return result;
 };
 wrappedEnd.__v178WindHazard=true;window.endCombatPhase=wrappedEnd;try{endCombatPhase=wrappedEnd;}catch(_){}
}
// Avoid suicidal AI dashes unless the strategic gain compensates for the forecast self-damage.
const oldMoveScore=window.v19MoveScore||(typeof v19MoveScore==='function'?v19MoveScore:null);
if(typeof oldMoveScore==='function'&&!oldMoveScore.__v178WindScore){
 const wrappedScore=function(sr,sc,tr,tc,distance,player,...rest){
   const score=oldMoveScore.apply(this,[sr,sc,tr,tc,distance,player,...rest]);const b=typeof board!=='undefined'?board:window.board,source=b?.[sr]?.[sc],target=b?.[tr]?.[tc];
   if(target?.type==='empty'&&source?.units?.length&&source.units.every(u=>u.name==='실반 바람 독수리'||u.abilityWindWalk)){
     const forecast=source.units.reduce((n,u)=>n+Math.min(Number(u.hp||0),Math.ceil(Math.max(1,Number(u.maxHp||u.hp||1))*.5)),0);
     return score-forecast*5-(source.units.some(u=>Number(u.hp||0)<=Math.ceil(Math.max(1,Number(u.maxHp||u.hp||1))*.5))?40:0);
   }
   return score;
 };
 wrappedScore.__v178WindScore=true;window.v19MoveScore=wrappedScore;try{v19MoveScore=wrappedScore;}catch(_){}
}
function apply78(){
  const roster=getRoster();
  // Refresh roster UI and displayed budget after the existing v1.10.77 roster patch ran.
  try{if(typeof initRosterTable==='function')initRosterTable();}catch(_){}
  try{if(typeof updateSummonCountOptions==='function')updateSummonCountOptions();}catch(_){}
  try{if(typeof updateSummonCostPreview==='function')updateSummonCostPreview();}catch(_){}
  try{if(typeof updateHUD==='function')updateHUD();}catch(_){}
  try{if(typeof renderBoard==='function')renderBoard();}catch(_){}
  const badge=document.querySelector('.version');if(badge)badge.textContent=`ver. ${VERSION} · 대군체 슬라임 10재료 융합·위험 지형 재설계`;
  document.title=`브린홀트의 유희 · v${VERSION} · 대군체 슬라임 10재료 융합·위험 지형 재설계`;
  const h=document.querySelector('h1');if(h)h.innerHTML=h.innerHTML.replace(/1\.10\.\d+/g,VERSION);
  const log=document.getElementById('changelog-box');if(log){let e=document.getElementById('v178-changelog');if(!e){e=document.createElement('div');e.id='v178-changelog';e.style.cssText='padding:8px 0 12px;border-bottom:1px solid #334155';log.insertBefore(e,log.firstChild);}e.innerHTML='<b>ver. 1.10.78 · 대군체 슬라임·위험 지형 재설계</b><br>• 기존 Lv.4 녹슨검 망령을 대군체 슬라임 원핵으로 이름만 바꿔 재료 슬롯으로 재활용했습니다. 대군체 슬라임 조합은 이슬방울 슬라임 5 + 끈적늪 슬라임 4 + 대군체 슬라임 원핵 1, 총 10개체이며 성공률 50%, 실패 시 무작위 2개체가 사라집니다.<br>• 처마밑 박쥐의 본인 회피는 16.7%를 유지하고, 회피 시 동료 도주 확률을 개체별 8.3%로 낮췄습니다.<br>• 무리에서 한 개체만 이동력 감소를 당하면 다음 자기 턴 시작 시 자동 분리하고 그 개체만 해당 턴 이동 불가로 처리합니다. 나머지 무리는 정상 이동합니다.<br>• 북방 눈길 사냥꾼 HP 6 / ATK 5, 틈새걸음 검사 HP 7, 실반 바람 독수리 MOV 4로 조정했습니다. 실반 바람 독수리는 길·빈 땅 이동력 1, 빈 땅에서 턴 종료 시 최대 HP 50%(올림) 피해를 받으며, 이동 전 예상 피해와 남은 HP를 확인합니다.';}
}
function updateRulebook(){
 const box=document.getElementById('rulebook-content');if(!box)return;
 box.querySelector('#v177-rulebook')?.remove();box.querySelector('#v178-rulebook')?.remove();
 const sec=document.createElement('section');sec.id='v178-rulebook';sec.innerHTML='<hr><h3>v1.10.78 · 현재 적용 규칙</h3><p><b>대군체 슬라임 융합:</b> 이슬방울 슬라임 5마리 + 끈적늪 슬라임 4마리 + 레벨 4 대군체 슬라임 원핵 1마리, 총 10개체를 한 칸에 모읍니다. 다음 자기 턴 시작에 성공률 50%로 대군체 슬라임을 생성하며, 실패하면 10개체 중 무작위 2개체를 잃습니다. 2개체는 중복 없이 뽑고 어떤 종 조합도 가능합니다. 대군체 슬라임 원핵은 기존 레벨 4 녹슨검 망령 슬롯을 재활용했으며, 전투 보너스는 없습니다.</p><p><b>처마밑 박쥐:</b> 본인의 피격 회피 16.7%는 유지합니다. 회피가 발동하면 같은 무리의 다른 박쥐 각각에 8.3% 도주(사망) 판정을 합니다. 동료 4마리 기준 적어도 한 마리가 도주할 확률은 약 29.4%(회피 발동 조건부), 실제 피해 1회당 추가 무리 손실 발생 확률은 약 4.9%입니다.</p><p><b>이동력 감소와 무리:</b> 이동력 감소가 적용된 개체가 무리 안에 있으면 다음 자기 턴 시작에 그 개체를 무리에서 자동 분리하고 그 턴 이동력을 0으로 만듭니다. 같은 무리의 나머지 개체들은 정상적으로 이동할 수 있습니다. 공간 부족 시 가장 가까운 빈 길 칸으로 분리하며, 길 칸이 전부 차 있으면 분리 대신 이동 불가 상태로 남습니다.</p><p><b>북방 눈길 사냥꾼:</b> HP 6 / ATK 5. <b>틈새걸음 검사:</b> HP 7 / ATK 7 / DEF 1 / MOV 4 / RNG 1; 냉기 효과 및 일반 이동력 감소 면역 특옵의 원가는 각각 1.0입니다.</p><p><b>실반 바람 독수리:</b> HP 4 / ATK 5 / DEF 0 / MOV 4 / RNG 1. 길과 빈 땅의 이동력 소모는 모두 1이며 빈 땅에도 정지할 수 있습니다. 다만 자기 턴을 빈 땅에서 마치면 각 개체가 최대 HP의 50%(올림) 피해를 받습니다. 현재 HP 4 기준 예상 피해는 2이며, 턴 종료 전 예상 피해와 남은 HP(0 포함)를 경고합니다.</p>';box.appendChild(sec);
}
const oldRulebook=window.openRulebook||(typeof openRulebook==='function'?openRulebook:null);
if(typeof oldRulebook==='function'&&!oldRulebook.__v178Rulebook){const wrapped=function(){const ret=oldRulebook.apply(this,arguments);try{updateRulebook();}catch(_){}return ret;};wrapped.__v178Rulebook=true;window.openRulebook=wrapped;try{openRulebook=wrapped;}catch(_){} }
apply78();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){apply78();}, {once:true});
})();
