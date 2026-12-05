
(function(){
'use strict';
const VERSION='1.10.80';
if(window.__v179Installed)return;window.__v179Installed=true;
const roster=()=>Array.isArray(window.MONSTER_TYPES)?window.MONSTER_TYPES:(typeof MONSTER_TYPES!=='undefined'?MONSTER_TYPES:[]);
const byName=n=>roster().find(m=>m&&m.name===n);
const getBoard=()=>typeof board!=='undefined'?board:window.board;
const isSlime=u=>!!u&&String(u.name||'').includes('슬라임')&&u.name!=='대군체 슬라임'&&!u.isSlimeKing;
const getOwnerTurn=()=>typeof currentPlayer!=='undefined'?Number(currentPlayer):Number(window.currentPlayer||1);
const fusionPending=[];const ownerTurns={1:0,2:0};const fusionBlockedUntilTurn={1:0,2:0};let fusionId=1;let promptOpen=false;let declinedSignature='';let nextUid=1;let rulebookOnlyRefresh=false;
const previousSlimeStart=window.startGame;
if(typeof previousSlimeStart==='function'){
 const start=function(){fusionPending.length=0;ownerTurns[1]=ownerTurns[2]=0;fusionBlockedUntilTurn[1]=fusionBlockedUntilTurn[2]=0;fusionId=1;promptOpen=false;declinedSignature='';nextUid=1;const modal=document.getElementById('v196-decision-modal');if(modal)modal.style.display='none';return previousSlimeStart.apply(this,arguments);};
 window.startGame=start;try{startGame=start;}catch(_){}
}

// Restore Wraith Swordsman exactly as a combat unit; add one new, ordinary-sounding level-4 slime instead.
const oldCore=byName('대군체 슬라임 원핵');
if(oldCore){
  oldCore.name='녹슨검 망령';oldCore.icon='👻';oldCore.level=4;oldCore.cost=4;
  oldCore.hp=6;oldCore.maxHp=6;oldCore.atk=4;oldCore.def=0;oldCore.move=2;oldCore.range=1;
  oldCore.role='생명력 흡수 근접 전사';oldCore.category='전투형';
  oldCore.specialAbility='망령 흡수: 자기 턴에 처음 몬스터에게 실제 HP 피해를 주면 HP 1을 회복합니다(최대 HP 제한).';
  oldCore.description=oldCore.specialAbility;oldCore.abilityId='wraithHeal';oldCore.traitBudgetCost=1.25;oldCore.traitBudgetCredit=0;
  oldCore.isKingSlimeCore=false;oldCore.isSlimeFusionMaterial=false;delete oldCore.isFusionOnly;delete oldCore.isSlimeKing;
  try{if(typeof uniqueMonsterStates!=='undefined'){delete uniqueMonsterStates['대군체 슬라임 원핵'];uniqueMonsterStates['녹슨검 망령']={hasBeenSummoned:false,isAlive:false,cooldown:0};}}catch(_){}
}
let newSlime=byName('큰물방울 슬라임');
if(!newSlime){
  newSlime={level:4,name:'큰물방울 슬라임',icon:'🟢',hp:6,maxHp:6,atk:2,def:1,move:3,range:1,cost:4,attacks:1,
    role:'튼튼한 기동형 슬라임 · 대군체 슬라임 융합 재료',category:'융합 재료',
    description:'튼튼한 몸과 빠른 이동을 갖춘 큰물방울 슬라임입니다. 다른 종류의 슬라임과 함께 대군체 슬라임 융합 재료로 사용할 수 있습니다.',
    specialAbility:'슬라임 융합: 같은 소유자의 다른 슬라임과 함께 대군체 슬라임 융합 재료로 사용할 수 있습니다. 융합 조건은 슬라임 종류와 레벨에 관계없이 총 10개체를 2×2 영역 안에 모으는 것입니다. 전투 중 별도의 발동형 보너스는 없습니다.',
    traitBudgetCost:0,traitBudgetCredit:0,abilityId:'slimeFusionMaterial',isSlimeFusionMaterial:true};
  roster().push(newSlime);
}
if(newSlime){newSlime.hp=6;newSlime.maxHp=6;newSlime.atk=2;newSlime.def=1;newSlime.move=3;newSlime.range=1;newSlime.cost=4;newSlime.traitBudgetCost=0;newSlime.traitBudgetCredit=0;newSlime.isSlimeFusionMaterial=true;}
const chainArcher=byName('발트하펜 사슬사수');if(chainArcher){chainArcher.hp=3;chainArcher.maxHp=3;chainArcher.atk=5;chainArcher.traitBudgetCost=1.5;chainArcher.specialAbility='사슬 화살: 몬스터에게 실제 HP 피해를 주면 25% 확률로 대상의 다음 자기 턴 이동력을 1 줄입니다. 대상의 이동력이 1이면 0이 되어 그 턴 이동할 수 없습니다. 냉기 둔화 면역에는 효과가 없습니다.';}
const apprenticeSlime=byName('이슬방울 슬라임');if(apprenticeSlime){apprenticeSlime.role='대군체 슬라임 융합 재료 · 이슬방울 슬라임';apprenticeSlime.specialAbility='융합 재료: 슬라임 종류와 레벨에 관계없이 같은 소유자의 슬라임 총 10개체를 2×2 영역 안에 모으면 대군체 슬라임 융합을 시작할 수 있습니다. 1턴 대기 후 성공률 50%, 실패 시 무작위 2개체 손실.';}
const acidSlime=byName('끈적늪 슬라임');if(acidSlime){acidSlime.role='대군체 슬라임 융합 재료 · 끈적늪 슬라임';acidSlime.specialAbility='융합 재료: 슬라임 종류와 레벨에 관계없이 같은 소유자의 슬라임 총 10개체를 2×2 영역 안에 모으면 대군체 슬라임 융합을 시작할 수 있습니다. 1턴 대기 후 성공률 50%, 실패 시 무작위 2개체 손실.';}
const smallBat=byName('처마밑 박쥐');if(smallBat){smallBat.traitBudgetCost=0.75;smallBat.specialAbility='작은 몸집: 피격 시 16.7% 확률로 해당 피해를 완전히 회피합니다. 회피가 발동하면 같은 무리의 다른 처마밑 박쥐 각각이 16.7% 확률로 도주(사망)합니다. 회피한 박쥐 자신은 다음 자기 턴에 이동력 +1을 1회 얻습니다.';}
try{if(typeof uniqueMonsterStates!=='undefined'&&!uniqueMonsterStates['큰물방울 슬라임'])uniqueMonsterStates['큰물방울 슬라임']={hasBeenSummoned:false,isAlive:false,cooldown:0};}catch(_){}

// Level-4 species may be summoned up to the normal cumulative cap of three, including repeated summons of this new slime.
const oldHasBeenSummoned=window.hasBeenSummoned||(typeof hasBeenSummoned==='function'?hasBeenSummoned:null);
if(typeof oldHasBeenSummoned==='function'&&!oldHasBeenSummoned.__v179Level4Repeat){
 const w=function(m){if(m?.name==='큰물방울 슬라임'&&typeof v195SummonCapacity==='function')return Number(v195SummonCapacity(m,getOwnerTurn()))<=0;return oldHasBeenSummoned.apply(this,arguments);};
 w.__v179Level4Repeat=true;window.hasBeenSummoned=w;try{hasBeenSummoned=w;}catch(_){}
}

// The new material role has no direct combat effect, so its combat-trait budget is zero.
const oldTraitItems=window.getMonsterTraitBudgetItems||(typeof getMonsterTraitBudgetItems==='function'?getMonsterTraitBudgetItems:null);
if(typeof oldTraitItems==='function'&&!oldTraitItems.__v179NewSlimeBudget){
 const w=function(m){if(m?.name==='큰물방울 슬라임')return [{name:'슬라임 융합 재료(전투 중 별도 발동 효과 없음)',raw:0,weight:Number(window.__v175BudgetRules?.levelTraitWeights?.[4]??0.9),adjusted:0,reason:'융합 자격은 전투 중 직접 보너스를 주지 않으므로 특옵 원가 0'}];if(m?.name==='처마밑 박쥐')return [{name:'작은 몸집·피해 16.7% 회피, 무리 동료 도주 위험, 회피 시 다음 턴 MOV+1',raw:0.75,weight:Number(window.__v175BudgetRules?.levelTraitWeights?.[1]??0.75),adjusted:0.75*Number(window.__v175BudgetRules?.levelTraitWeights?.[1]??0.75),reason:'회피 자체는 강하지만 무리 동료 사망 위험이 있으며, 회피한 개체의 다음 턴 기동성 보상까지 포함'}];return oldTraitItems.apply(this,arguments);};
 w.__v179NewSlimeBudget=true;window.getMonsterTraitBudgetItems=w;try{getMonsterTraitBudgetItems=w;}catch(_){}
}
try{if(typeof window.getMonsterTraitBudgetItems==='function')window.getMonsterTraitBudget=m=>(window.getMonsterTraitBudgetItems(m)||[]).reduce((a,x)=>a+Number(x.adjusted||0),0);}catch(_){}
try{if(typeof window.getMonsterBaseStatScore==='function'&&typeof window.getMonsterBudgetMultiplier==='function'){
 const m=byName('큰물방울 슬라임');if(m){const stat=Number(window.getMonsterBaseStatScore(m)||0),tax=Number(window.getMonsterTraitBudget(m)||0),target=Number(m.level)*Number(window.getMonsterBudgetMultiplier(m.level));m.budgetStatScore=stat;m.budgetTotalScore=stat+tax;m.budgetTarget=target;m.budgetDelta=stat+tax-target;m.traitBudgetItems=window.getMonsterTraitBudgetItems(m);m.traitBudgetCost=0;m.traitBudgetAdjusted=0;}
}}catch(_){}

function allLive(){const b=getBoard();const out=[];if(!Array.isArray(b))return out;for(let r=0;r<b.length;r++)for(let c=0;c<(b[r]||[]).length;c++)for(const u of b[r][c]?.units||[]){if(!u.__v179Uid)u.__v179Uid=nextUid++;out.push({u,r,c,cell:b[r][c]});}return out;}
function kingAlreadyUsed(owner){const b=getBoard();if(Array.isArray(b) && b.some(row=>row.some(cell=>(cell.units||[]).some(u=>u.name==='대군체 슬라임'&&Number(u.owner)===Number(owner)))))return true;try{return !!uniqueMonsterStates?.['대군체 슬라임']?.hasBeenSummoned;}catch(_){return false;}}
function validFusionArea(b,r,c,owner){
 return [[r,c],[r,c+1],[r+1,c],[r+1,c+1]].every(([rr,cc])=>{
  const cell=b[rr]?.[cc];if(cell?.type!=='path')return false;
  const units=cell.units||[],own=units.filter(u=>isSlime(u)&&Number(u.owner)===Number(owner));
  if(!own.length)return true; // A separate cell containing enemies is not a mixed stack.
  const first=own[0];
  return own.length===units.length&&own.every(u=>u.name===first.name&&Number(u.level)===Number(first.level)&&Number(u.hp)>0)&&
   (typeof v196MaxSwarm!=='function'||own.length<=v196MaxSwarm(first.level));
 });
}
function findFormation(owner){
 const b=getBoard();if(!Array.isArray(b)||kingAlreadyUsed(owner))return null;
 for(let r=0;r<b.length-1;r++)for(let c=0;c<(b[r]||[]).length-1;c++){
  if(!validFusionArea(b,r,c,owner))continue;
  const candidates=[];
  for(let rr=r;rr<=r+1;rr++)for(let cc=c;cc<=c+1;cc++){
   if(b[rr]?.[cc]?.type!=='path')continue;
   for(const u of b[rr]?.[cc]?.units||[]){
    if(Number(u.owner)!==Number(owner)||!isSlime(u)||u.slimeFusionPending||Number(u.hp||0)<=0)continue;
    if(Number(u.mergeLockUntilOwnerTurn||0)>(Number(window.__v213TurnStarts?.[owner]||0)))continue;
    candidates.push({u,r:rr,c:cc,cell:b[rr][cc]});
   }
  }
  if(candidates.length>=10){const shuffled=candidates.slice();for(let i=shuffled.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];}const selected=shuffled.slice(0,10);return {owner,r,c,items:selected,signature:selected.map(x=>x.u.__v179Uid|| (x.u.__v179Uid=nextUid++)).sort((a,b)=>a-b).join(',')};}
 }
 return null;
}
// DT-016 B-025: keep the exact pre-confirmation material action state for safe aborts.
const v179FusionActionFields=['slimeFusionPending','fusionPendingId','__v179FusionId','isSummonTurn','remainingMove','remainingAttacks','hasMovedThisTurn','hasAttackedThisTurn','actionUsedThisTurn','chargeReady'];
function v179RememberFusionState(u){const out={};for(const k of v179FusionActionFields)out[k]={exists:Object.prototype.hasOwnProperty.call(u,k),value:u[k]};return out;}
function v179RestoreFusionState(u,state){if(!state)return;for(const k of v179FusionActionFields){const v=state[k];if(v?.exists)u[k]=v.value;else delete u[k];}}
function startFusion(f){
 const b=getBoard();
 // A confirmation dialog can outlive the formation that opened it. Revalidate
 // the selected identities, tile ownership and terrain before locking units.
 if(!Array.isArray(b)||!f||f.items.length!==10||Number(getOwnerTurn())!==Number(f.owner)||kingAlreadyUsed(f.owner))return false;
 if(!validFusionArea(b,f.r,f.c,f.owner))return false;
 const seen=new Set();
 if(f.items.some(x=>!x?.u||seen.has(x.u)||x.r<f.r||x.r>f.r+1||x.c<f.c||x.c>f.c+1||
   !(b[x.r]?.[x.c]?.units||[]).includes(x.u)||Number(x.u.owner)!==Number(f.owner)||
   !isSlime(x.u)||Number(x.u.hp||0)<=0||x.u.slimeFusionPending||
   Number(x.u.mergeLockUntilOwnerTurn||0)>Number(window.__v213TurnStarts?.[f.owner]||0)||(seen.add(x.u),false)))return false;
 const id=`v179-${fusionId++}`;
 const positions=f.items.map(x=>({u:x.u,r:x.r,c:x.c,prior:v179RememberFusionState(x.u)}));
 for(const x of positions){const u=x.u;u.slimeFusionPending=true;u.fusionPendingId=id;u.__v179FusionId=id;u.isSummonTurn=true;u.remainingMove=0;u.remainingAttacks=0;u.hasMovedThisTurn=true;u.hasAttackedThisTurn=true;u.actionUsedThisTurn=true;}
 fusionPending.push({id,owner:f.owner,readyAt:(ownerTurns[f.owner]||0)+1,positions,signature:f.signature,anchor:{r:f.r,c:f.c}});
 logMessage(`🌀 대군체 슬라임 융합 시작: 같은 소유자의 슬라임 10개체(종류·레벨 무관)를 정상 지형 2×2 영역에서 무작위 선택 · 1턴 대기 · 성공률 50% · 실패 시 무작위 2개체 손실`,Number(f.owner));
 try{if(typeof renderBoard==='function')renderBoard();}catch(_){}try{if(typeof updateHUD==='function')updateHUD();}catch(_){}
 return true;
}
function resolveFusion(p){
 const b=getBoard();if(!Array.isArray(b))return;
 const live=allLive().filter(x=>x.u.__v179FusionId===p.id);
 // DT-016 B-025: snapshot the commit boundary so an exception cannot discard
 // some materials, leave the rest locked, or create an unrecorded king.
 const savedCells=b.map(row=>row.map(cell=>({cell,units:(cell.units||[]).slice()})));
 const savedUnits=new Map(live.map(x=>[x.u,{...x.u}]));
 const historical=typeof uniqueMonsterStates!=='undefined'&&uniqueMonsterStates?Object.entries(uniqueMonsterStates).map(([key,value])=>[key,value,value&&typeof value==='object'?{...value}:value]):null;
 // DT-016 supplement02: cumulative owner-specific summon history is independent of uniqueMonsterStates.
 const historicalSummonCounts=typeof v195SummonHistory!=='undefined'&&v195SummonHistory?Object.entries(v195SummonHistory).map(([owner,counts])=>[owner,counts,counts&&typeof counts==='object'?{...counts}:counts]):null;
 try{
 if(live.length!==10){for(const x of live){const u=x.u;v179RestoreFusionState(u,p.positions.find(y=>y.u===u)?.prior);}logMessage(`🌀 융합 취소: 재료가 10개체로 유지되지 않았습니다. 살아남은 재료 ${live.length}개체를 복구했습니다.`,p.owner);return;}
 const success=Math.random()<0.5;
 if(success){
  const materials=new Set(live.map(x=>x.u));
  let destinations=[];for(const x of live){if(x.cell.type!=='path'||!x.cell.units.every(u=>materials.has(u))||destinations.some(y=>y.r===x.r&&y.c===x.c))continue;destinations.push({r:x.r,c:x.c,cell:x.cell,level:Math.max(...live.filter(y=>y.r===x.r&&y.c===x.c).map(y=>Number(y.u.level||1)))});}
  destinations.sort((a,b)=>b.level-a.level);
  for(const row of b)for(const cell of row)cell.units=(cell.units||[]).filter(u=>!materials.has(u));
  let dest=destinations.find(x=>!(x.cell.units||[]).length);
  if(!dest){outer:for(let r=1;r<b.length-1;r++)for(let c=0;c<(b[r]||[]).length;c++)if(b[r][c]?.type==='path'&&!(b[r][c].units||[]).length){dest={r,c,cell:b[r][c]};break outer;}}
  if(!dest){for(const x of live){const u=x.u;v179RestoreFusionState(u,p.positions.find(y=>y.u===u)?.prior);b[x.r][x.c].units.push(u);}logMessage('⚠️ 융합 성공 판정이 나왔지만 대군체 슬라임을 배치할 빈 길 칸이 없어 융합을 취소했습니다. 재료는 보존됩니다.',p.owner);return;}
  const base=byName('대군체 슬라임');const king={...base,owner:p.owner,hp:Number(base?.hp||13),maxHp:Number(base?.maxHp||base?.hp||13),remainingMove:Number(base?.move||2),remainingAttacks:Number(base?.attacks??1),hasMovedThisTurn:false,hasAttackedThisTurn:false,actionUsedThisTurn:false,isSummonTurn:false,summonedThisTurn:false,baseAttackUsedThisTurn:false,isSlimeKing:true,slimeFusionPending:false};
  // An accounting failure is a failed commit, never a silently successful king summon.
  dest.cell.units.push(king);if(typeof markMonsterSummoned!=='function')throw new Error('대군체 슬라임 소환 이력 기록 함수를 찾을 수 없습니다.');markMonsterSummoned([king]);
  logMessage(`👑 융합 성공! 슬라임 10개체 → 대군체 슬라임(Lv.9) 생성 · 성공률 50% · HP ${king.hp}/${king.maxHp} · ATK ${king.atk} · DEF ${king.def}`,p.owner);
 }else{
  const pool=live.map(x=>x.u),lost=[];while(lost.length<2&&pool.length)lost.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
  for(const u of pool){u.slimeFusionPending=false;u.fusionPendingId=null;u.__v179FusionId=null;u.isSummonTurn=false;u.remainingMove=Number(u.move||1);u.remainingAttacks=Number(u.attacks??1);u.hasMovedThisTurn=false;u.hasAttackedThisTurn=false;u.actionUsedThisTurn=false;u.chargeReady=false;}
  for(const row of b)for(const cell of row)cell.units=(cell.units||[]).filter(u=>!lost.includes(u));
  // Failed fusion sacrifices are real deaths: keep cumulative summon counts,
  // but reflect the last surviving level-4+ unit's absence in legacy alive/cooldown state.
  if(typeof uniqueMonsterStates!=='undefined')for(const u of lost){
   if(Number(u.level||0)<4)continue;
   const record=uniqueMonsterStates?.[u.name];if(!record||typeof record!=='object')continue;
   const stillAlive=b.some(row=>row.some(cell=>(cell.units||[]).some(x=>x.name===u.name&&Number(x.hp||0)>0)));
   if(!stillAlive){record.isAlive=false;record.cooldown=2;}
  }
  const lostSummary={};for(const u of lost)lostSummary[u.name]=(lostSummary[u.name]||0)+1;
  fusionBlockedUntilTurn[p.owner]=(ownerTurns[p.owner]||0)+1;
  logMessage(`💥 대군체 슬라임 융합 실패: 성공률 50% · 재료 10개체 중 무작위 2개체 손실 (${Object.entries(lostSummary).map(([n,k])=>`${n} ${k}`).join(', ')}). 남은 ${pool.length}개체는 현재 위치에서 복구됩니다. 같은 턴에는 자동으로 재시도하지 않습니다.`,p.owner);
 }
 try{if(typeof renderBoard==='function')renderBoard();}catch(_){}try{if(typeof updateHUD==='function')updateHUD();}catch(_){}
 }catch(error){
  // In particular, a throw after partially removing the ten materials must
  // never strand an eight-unit locked board or a king without summon history.
  for(const row of savedCells)for(const entry of row)entry.cell.units=entry.units.slice();
  for(const [unit,fields] of savedUnits){for(const key of Object.keys(unit))if(!Object.prototype.hasOwnProperty.call(fields,key))delete unit[key];Object.assign(unit,fields);}
  for(const entry of p.positions||[]){if(savedUnits.has(entry.u))v179RestoreFusionState(entry.u,entry.prior);}
  if(historical){const priorKeys=new Set(historical.map(x=>x[0]));for(const key of Object.keys(uniqueMonsterStates))if(!priorKeys.has(key))delete uniqueMonsterStates[key];for(const [key,value,fields] of historical){if(value&&typeof value==='object'){for(const k of Object.keys(value))if(!Object.prototype.hasOwnProperty.call(fields,k))delete value[k];Object.assign(value,fields);}uniqueMonsterStates[key]=value;}}
  if(historicalSummonCounts){const priorOwners=new Set(historicalSummonCounts.map(x=>x[0]));for(const owner of Object.keys(v195SummonHistory))if(!priorOwners.has(owner))delete v195SummonHistory[owner];for(const [owner,counts,fields] of historicalSummonCounts){if(counts&&typeof counts==='object'){for(const name of Object.keys(counts))if(!Object.prototype.hasOwnProperty.call(fields,name))delete counts[name];Object.assign(counts,fields);}v195SummonHistory[owner]=counts;}}
  console.warn('DT-016 fusion atomic abort: restored material, board and summon history',error);
  try{if(typeof renderBoard==='function')renderBoard();}catch(_){}try{if(typeof updateHUD==='function')updateHUD();}catch(_){}
  return false;
 }
}

// Fusion material may occupy different cells of the 2×2 area. Ordinary
// single-cell merges still require the original same-species/level caps.
const oldCanMerge=window.v196StackCanMerge||(typeof v196StackCanMerge==='function'?v196StackCanMerge:null);
if(typeof oldCanMerge==='function'&&!oldCanMerge.__v179SlimeMix){
 const w=function(moving,targetUnits,player){
  const all=[...(moving||[]),...(targetUnits||[])];
  if(all.some(isSlime)){
   const first=all[0];
   // Never turn the 2×2 material rule into a mixed-species, oversized stack.
   if(!all.every(u=>isSlime(u)&&u.name===first.name&&Number(u.level)===Number(first.level)&&Number(u.owner)===Number(player)))return false;
   if(typeof v196MaxSwarm==='function'&&all.length>v196MaxSwarm(first.level))return false;
  }
  return oldCanMerge.apply(this,arguments);
 };
 w.__v179SlimeMix=true;window.v196StackCanMerge=w;try{v196StackCanMerge=w;}catch(_){}
}

// Trigger fusion when ten slimes fit inside any 2×2 square, even if they occupy several cells.
const oldRender=window.renderBoard||(typeof renderBoard==='function'?renderBoard:null);
function maybeStartFormation(){
 if(promptOpen||fusionPending.length)return;
 const player=getOwnerTurn();if(Number(ownerTurns[player]||0)<Number(fusionBlockedUntilTurn[player]||0))return;const f=findFormation(player);if(!f)return;
 if(isAI&&Number(player)===2){startFusion(f);return;}
 if(f.signature===declinedSignature)return;
 promptOpen=true;
 const message='같은 소유자의 슬라임 10개체를 융합 재료로 무작위 선택합니다. 슬라임의 종류와 레벨은 상관없으며, 11개체 이상이 모여도 재료로 소진되는 것은 무작위 10개체뿐입니다. 모든 선택 개체는 정상 지형으로 이루어진 같은 2×2 영역 안에 있어야 합니다.\n\n융합은 1턴 대기 후 50% 확률로 성공합니다. 실패하면 재료 10개체 중 무작위 2개체가 사라집니다.\n\n융합 대기 중에는 재료가 이동하거나 공격할 수 없습니다. 대군체 슬라임 융합을 시작하시겠습니까?';
 const yes=()=>{promptOpen=false;declinedSignature='';startFusion(f);};const no=()=>{promptOpen=false;declinedSignature=f.signature;};
 if(typeof window.v196ShowDecision==='function')window.v196ShowDecision('대군체 슬라임 융합 확인',message,'융합 시작',yes,no);else if(confirm(message))yes();else no();
}
if(typeof oldRender==='function'&&!oldRender.__v179Formation){
 const w=function(){const out=oldRender.apply(this,arguments);try{maybeStartFormation();}catch(e){console.warn('v1.10.80 fusion formation',e);}return out;};w.__v179Formation=true;window.renderBoard=w;try{renderBoard=w;}catch(_){}
}

// Resolve our new 2×2 fusion one owner turn after it begins.
const oldBegin=window.beginPlayerTurn||(typeof beginPlayerTurn==='function'?beginPlayerTurn:null);
if(typeof oldBegin==='function'&&!oldBegin.__v179FusionTurns){
 // DT-016 supplement05 / B-028: a repeated begin callback for the same player
 // and the same board is not a second turn. A new match receives a new board;
 // an actual turn switch changes owner. Do not advance the death countdown or
 // pending-fusion owner clock twice for duplicate callbacks.
 let lastHandledBoard=null,lastHandledPlayer=null;
 const w=function(player){
  const p=Number(player),boardNow=getBoard();
  const duplicate=boardNow===lastHandledBoard&&p===lastHandledPlayer;
  // All turn-begin effects (recovery, poison, action reset and fusion clocks)
  // must run once. Returning before oldBegin also prevents a second free heal.
  if(duplicate)return;
  // Preserve the historical two-turn countdown, but do not tick if an upstream
  // implementation already advanced it or this begin callback is duplicated.
  const before=!duplicate&&typeof uniqueMonsterStates!=='undefined'&&uniqueMonsterStates
    ?Object.entries(uniqueMonsterStates).filter(([,st])=>st&&!st.isAlive&&Number(st.cooldown)>0).map(([name,st])=>[name,Number(st.cooldown)]) :[];
  const out=oldBegin.apply(this,arguments);
  lastHandledBoard=boardNow;lastHandledPlayer=p;
  for(const [name,count] of before){const st=uniqueMonsterStates?.[name];if(st&&!st.isAlive&&Number(st.cooldown)===count)st.cooldown=count-1;}
  ownerTurns[p]=(ownerTurns[p]||0)+1;
  for(const pending of [...fusionPending])if(Number(pending.owner)===p&&pending.readyAt<=ownerTurns[p]){resolveFusion(pending);fusionPending.splice(fusionPending.indexOf(pending),1);}
  return out;
 };
 w.__v179FusionTurns=true;window.beginPlayerTurn=w;try{beginPlayerTurn=w;}catch(_){}
}

// Only units whose movement has actually fallen to zero are immobilized. A unit slowed from MOV 3 to MOV 2 can still move.
const oldStackMove=window.getStackRemainingMove||(typeof getStackRemainingMove==='function'?getStackRemainingMove:null);
if(typeof oldStackMove==='function'&&!oldStackMove.__v179IgnoreImmobileMember){const w=function(cell){const units=cell?.units||[],stuck=units.filter(u=>u.__v178ImmobilizedThisTurn||u.coldSlowActive&&Number(u.remainingMove||0)<=0),mobile=units.filter(u=>!stuck.includes(u));if(stuck.length&&mobile.length)return oldStackMove.call(this,{...cell,units:mobile});return oldStackMove.apply(this,arguments);};w.__v179IgnoreImmobileMember=true;window.getStackRemainingMove=w;try{getStackRemainingMove=w;}catch(_){}}
const oldMoveExec79=window.v196ExecuteMove||(typeof v196ExecuteMove==='function'?v196ExecuteMove:null);
if(typeof oldMoveExec79==='function'&&!oldMoveExec79.__v179AutoSeparateForAI){const w=function(sr,sc,tr,tc,d,merge=false){if(window.__v179SlowMoveApproved)return oldMoveExec79.apply(this,arguments);const b=getBoard(),source=b?.[sr]?.[sc];if(!source?.units?.length)return oldMoveExec79.apply(this,arguments);const stuck=source.units.filter(u=>u.__v178ImmobilizedThisTurn||u.coldSlowActive&&Number(u.remainingMove||0)<=0),mobile=source.units.filter(u=>!stuck.includes(u));if(!stuck.length||!mobile.length)return oldMoveExec79.apply(this,arguments);source.units=mobile;let out;try{out=oldMoveExec79.call(this,sr,sc,tr,tc,d,merge);}finally{source.units.push(...stuck);const moved=mobile.every(u=>(b?.[tr]?.[tc]?.units||[]).includes(u));if(moved){for(const u of stuck){u.remainingMove=0;u.hasMovedThisTurn=true;u.actionUsedThisTurn=true;}logMessage(`⛓️ 이동력 감소: 이동 불가 개체 ${stuck.length}마리는 원래 칸에 남고 나머지 ${mobile.length}마리만 이동했습니다.`,Number(getOwnerTurn()));}try{if(typeof renderBoard==='function')renderBoard();}catch(_){}}return out;};w.__v179AutoSeparateForAI=true;window.v196ExecuteMove=w;try{v196ExecuteMove=w;}catch(_){}}
// A slowed member stays in its original tile. Confirm before moving the rest of the swarm away.
const oldClick=window.onCellClick||(typeof onCellClick==='function'?onCellClick:null);
let slowPromptOpen=false;
if(typeof oldClick==='function'&&!oldClick.__v179SlowMove){
 const w=function(r,c){
  if(window.__v179SlowMoveApproved)return oldClick.apply(this,arguments);
  if(typeof phase==='undefined'||phase!=='combat'||activeCombatMode!=='move'||!selectedUnitCell)return oldClick.apply(this,arguments);
  const sr=selectedUnitCell.r,sc=selectedUnitCell.c,b=getBoard(),source=b?.[sr]?.[sc],target=b?.[r]?.[c];if(!source?.units?.length||!target)return oldClick.apply(this,arguments);
  const slowed=source.units.filter(u=>u.__v178ImmobilizedThisTurn||u.coldSlowActive&&Number(u.remainingMove||0)<=0);
  if(!slowed.length)return oldClick.apply(this,arguments);
  const moving=source.units.filter(u=>!slowed.includes(u));
  if(!moving.length){alert('이 무리의 모든 개체가 이동 불가 상태입니다. 이번 턴에는 이동할 수 없습니다.');return;}
  const original=source.units;source.units=moving;let d=Infinity,rem=0;try{d=getPathDistance(sr,sc,r,c);rem=getStackRemainingMove(source);}catch(_){}finally{source.units=original;}
  const wind=moving.every(u=>u.name==='실반 바람 독수리'||u.abilityWindWalk);
  if(!Number.isFinite(d)||d<=0||d>rem||!(target.type==='path'||wind&&target.type==='empty')||(target.units?.length&&!(typeof v196StackCanMerge==='function'&&v196StackCanMerge(moving,target.units,getOwnerTurn()))))return oldClick.apply(this,arguments);
  if(slowPromptOpen)return;slowPromptOpen=true;
  const names=slowed.map(u=>u.name).join(', ');
  const windRisk=wind&&target.type==='empty'&&!target.units?.length;
  const windInfo=windRisk?`\n\n추가 위험: 빈 땅에서 턴을 마치면 이동하는 실반 바람 독수리는 최대 HP의 50%(올림) 피해를 받습니다.\n${moving.map(u=>{const max=Math.max(1,Number(u.maxHp||u.hp||1)),damage=Math.ceil(max*.5),after=Math.max(0,Number(u.hp||0)-damage);return `${u.name}: HP ${u.hp}/${max} → ${after}/${max} (예상 피해 ${damage}${after===0?' · 사망 위험':''})`;}).join('\n')}`:'';
  const message=`이 무리에는 이동력이 0이 된 개체 ${slowed.length}마리가 있습니다 (${names}).\n\n확인하면 이동력이 0인 개체는 원래 칸에 남아 이번 턴 이동할 수 없습니다. 나머지 ${moving.length}마리만 선택한 칸으로 이동합니다.${windInfo}\n\n실행하시겠습니까?`;
  const accept=()=>{slowPromptOpen=false;const liveSource=b?.[sr]?.[sc];if(!liveSource)return;const currentSlowed=liveSource.units.filter(u=>u.__v178ImmobilizedThisTurn||u.coldSlowActive&&Number(u.remainingMove||0)<=0);const currentMoving=liveSource.units.filter(u=>!currentSlowed.includes(u));if(!currentMoving.length)return;const previousIndex=selectedUnitIndex;liveSource.units=currentMoving;selectedUnitIndex=0;let ok=false;window.__v178WindConfirmApproved=!!windRisk;try{ok=!!v196ExecuteMove(sr,sc,r,c,d,!!target.units?.length);}catch(e){console.warn('v1.10.80 slowed swarm move',e);}finally{window.__v178WindConfirmApproved=false;const moved=currentMoving.every(u=>(target.units||[]).includes(u));liveSource.units.push(...currentSlowed);if(moved){for(const u of currentSlowed){u.remainingMove=0;u.hasMovedThisTurn=true;u.actionUsedThisTurn=true;u.__v179StayedForSlow=true;logMessage(`⛓️ 이동력 감소: ${u.name}은(는) 원래 칸에 남아 이번 턴 이동하지 않습니다.`,Number(u.owner));}}else{selectedUnitIndex=previousIndex;for(const u of currentSlowed)u.__v179StayedForSlow=false;}try{if(typeof renderBoard==='function')renderBoard();}catch(_){}try{if(typeof updateHUD==='function')updateHUD();}catch(_){}}};
  const cancel=()=>{slowPromptOpen=false;};
  if(typeof window.v196ShowDecision==='function')window.v196ShowDecision('이동 불가 개체 분리 확인',message,'나머지 이동',accept,cancel);else if(confirm(message))accept();else cancel();
  return;
 };
 w.__v179SlowMove=true;window.onCellClick=w;try{onCellClick=w;}catch(_){}
}

// Restore the evading bat's +1 movement on its next own turn; this is a one-turn reward and does not stack.
const oldReset=window.resetUnitsForPlayer||(typeof resetUnitsForPlayer==='function'?resetUnitsForPlayer:null);
if(typeof oldReset==='function'&&!oldReset.__v179BatBonus){
 const w=function(player){for(const x of allLive())if(Number(x.u.owner)===Number(player)&&x.u.__v179BatMoveBonusActive)x.u.__v179BatMoveBonusActive=false;const out=oldReset.apply(this,arguments);for(const x of allLive()){const u=x.u;if(Number(u.owner)!==Number(player)||!u.__v179BatMoveBonus)continue;u.remainingMove=Math.max(0,Number(u.remainingMove??u.move??1))+1;u.__v179BatMoveBonus=false;u.__v179BatMoveBonusActive=true;logMessage(`🦇 작은 몸집 보상: ${u.name}의 이번 턴 이동력 +1 (${u.remainingMove})`,Number(player));}try{if(typeof renderBoard==='function')renderBoard();}catch(_){}return out;};
 w.__v179BatBonus=true;window.resetUnitsForPlayer=w;try{resetUnitsForPlayer=w;}catch(_){}
}

// AI uses the same any-slime recipe: if it has ten available slimes, it gathers compatible stacks instead of requiring a fixed 5+4+1 recipe.
const oldAIStep=window.v19AICombatStep||(typeof v19AICombatStep==='function'?v19AICombatStep:null);
if(typeof oldAIStep==='function'&&!oldAIStep.__v179SlimeAI){
 const w=function(iteration=0){
  if(typeof isAI!=='undefined'&&isAI&&Number(getOwnerTurn())===2&&typeof phase!=='undefined'&&phase==='combat'&&iteration<35&&!kingAlreadyUsed(2)){
   const b=getBoard(),slimeUnits=allLive().filter(x=>Number(x.u.owner)===2&&isSlime(x.u)&&!x.u.slimeFusionPending);
   if(slimeUnits.length>=10){
    const groups=[];for(let r=0;r<b.length;r++)for(let c=0;c<(b[r]||[]).length;c++){const units=b[r][c].units||[];if(units.length&&units.every(u=>Number(u.owner)===2&&isSlime(u)&&!u.slimeFusionPending&&!u.hasMovedThisTurn&&!u.hasAttackedThisTurn&&!u.actionUsedThisTurn))groups.push({r,c,units});}
    for(const source of groups)for(const target of groups){if(source===target)continue;const n=source.units.length+target.units.length;if(n>10)continue;const d=getPathDistance(source.r,source.c,target.r,target.c),rem=getStackRemainingMove(b[source.r][source.c]);if(!Number.isFinite(d)||d<=0||d>rem||!v196StackCanMerge(source.units,target.units,2))continue;
     if(typeof v19MoveStackActual==='function'){v19MoveStackActual(source.r,source.c,target.r,target.c,d);logMessage(`🌀 AI 융합 준비: 슬라임 ${n}개체를 한데 모읍니다 (${d} 이동력).`,2);try{if(typeof updateHUD==='function')updateHUD();if(typeof renderBoard==='function')renderBoard();}catch(_){}window.dttWatch.schedule(()=>w(iteration+1),220);return;}
    }
   }
  }
  return oldAIStep.apply(this,arguments);
 };
 w.__v179SlimeAI=true;window.v19AICombatStep=w;try{v19AICombatStep=w;}catch(_){}
}

function applyCurrentRosterState(){
 const wraith=byName('녹슨검 망령');if(wraith){wraith.hp=6;wraith.maxHp=6;wraith.atk=4;wraith.def=0;wraith.move=2;wraith.range=1;wraith.cost=4;wraith.abilityId='wraithHeal';wraith.isKingSlimeCore=false;wraith.specialAbility='망령 흡수: 자기 턴에 처음 몬스터에게 실제 HP 피해를 주면 HP 1을 회복합니다(최대 HP 제한).';}
 const slime=byName('큰물방울 슬라임');if(slime){slime.hp=6;slime.maxHp=6;slime.atk=2;slime.def=1;slime.move=3;slime.range=1;slime.cost=4;slime.traitBudgetCost=0;slime.isSlimeFusionMaterial=true;}
 const chain=byName('발트하펜 사슬사수');if(chain){chain.hp=3;chain.maxHp=3;chain.atk=5;chain.traitBudgetCost=1.5;chain.specialAbility='사슬 화살: 몬스터에게 실제 HP 피해를 주면 25% 확률로 대상의 다음 자기 턴 이동력을 1 줄입니다. 대상의 이동력이 1이면 0이 되어 그 턴 이동할 수 없습니다. 냉기 둔화 면역에는 효과가 없습니다.';}
 const frost=byName('북방 눈길 사냥꾼');if(frost){frost.hp=6;frost.maxHp=6;frost.atk=5;frost.traitBudgetCost=1.5;frost.specialAbility='서리 상처: 매 자기 턴 첫 실제 HP 피해를 줄 때 50% 확률로 대상의 다음 자기 턴 이동력을 1 줄입니다. 대상의 이동력이 1이면 0이 되어 이동할 수 없으며, 냉기 둔화 면역에는 효과가 없습니다.';}
 const wind=byName('실반 바람 독수리');if(wind){wind.hp=4;wind.maxHp=4;wind.atk=5;wind.def=0;wind.move=4;wind.range=1;wind.traitBudgetCost=1.25;wind.specialAbility='바람걸음: 일반 길과 빈 땅을 모두 이동력 1로 통과합니다. 빈 땅에도 멈출 수 있지만, 자기 턴을 빈 땅에서 마치면 최대 HP의 50%(올림)에 해당하는 피해를 받습니다. 빈 땅에서 턴을 마치면 사망할 수도 있습니다. 이동 경로를 선택할 때 예상 피해와 생존 HP를 경고합니다.';wind.role='위험 지형 기동 정찰 · 빈 땅에서 턴 종료 시 최대 HP 50% 피해';}
 const vr=byName('틈새걸음 검사');if(vr){vr.hp=7;vr.maxHp=7;vr.atk=7;vr.traitBudgetCost=2;}
 const bat=byName('처마밑 박쥐');if(bat){bat.traitBudgetCost=0.75;bat.specialAbility='작은 몸집: 피격 시 16.7% 확률로 해당 피해를 완전히 회피합니다. 회피가 발동하면 같은 무리의 다른 처마밑 박쥐 각각이 16.7% 확률로 도주(사망)합니다. 회피한 박쥐 자신은 다음 자기 턴에 이동력 +1을 1회 얻습니다.';}
 const apprentice=byName('이슬방울 슬라임');if(apprentice){apprentice.role='대군체 슬라임 융합 재료 · 이슬방울 슬라임';apprentice.specialAbility='융합 재료: 슬라임 종류와 레벨에 관계없이 같은 소유자의 슬라임 총 10개체를 2×2 영역 안에 모으면 대군체 슬라임 융합을 시작할 수 있습니다. 1턴 대기 후 성공률 50%, 실패 시 무작위 2개체 손실.';}
 const acid=byName('끈적늪 슬라임');if(acid){acid.role='대군체 슬라임 융합 재료 · 끈적늪 슬라임';acid.specialAbility='융합 재료: 슬라임 종류와 레벨에 관계없이 같은 소유자의 슬라임 총 10개체를 2×2 영역 안에 모으면 대군체 슬라임 융합을 시작할 수 있습니다. 1턴 대기 후 성공률 50%, 실패 시 무작위 2개체 손실.';}
 try{for(const m of roster()){const items=typeof window.getMonsterTraitBudgetItems==='function'?(window.getMonsterTraitBudgetItems(m)||[]):[];m.traitBudgetItems=items;m.traitBudgetCost=items.reduce((a,x)=>a+Number(x.raw||0),0);m.traitBudgetAdjusted=items.reduce((a,x)=>a+Number(x.adjusted||0),0);if(typeof window.getMonsterBaseStatScore==='function'){m.budgetStatScore=Number(window.getMonsterBaseStatScore(m)||0);m.budgetTotalScore=m.budgetStatScore+m.traitBudgetAdjusted;m.budgetTarget=Number(m.level)*Number(window.getMonsterBudgetMultiplier?.(m.level)||3.55);m.budgetDelta=m.budgetTotalScore-m.budgetTarget;}}}catch(e){console.warn('v1.10.80 budget refresh',e);}
}
function updateUi(){
 applyCurrentRosterState();
 try{if(typeof initRosterTable==='function')initRosterTable();}catch(_){}
 try{if(typeof updateSummonCountOptions==='function')updateSummonCountOptions();}catch(_){}
 try{if(typeof updateSummonCostPreview==='function')updateSummonCostPreview();}catch(_){}
 try{if(typeof updateHUD==='function')updateHUD();}catch(_){}
 try{if(!rulebookOnlyRefresh&&typeof renderBoard==='function')renderBoard();}catch(_){}
 const badge=document.querySelector('.version');if(badge)badge.textContent=`ver. ${VERSION} · 슬라임 10개체 무작위 융합·무리 둔화 선택 이동`;
 document.title=`브린홀트의 유희 · v${VERSION} · 슬라임 10개체 무작위 융합`;
 const h=document.querySelector('h1');if(h)h.innerHTML=h.innerHTML.replace(/1\.10\.\d+/g,VERSION);
 const log=document.getElementById('changelog-box');if(log){let e=document.getElementById('v179-changelog');if(!e){e=document.createElement('div');e.id='v179-changelog';e.style.cssText='padding:8px 0 12px;border-bottom:1px solid #334155';log.insertBefore(e,log.firstChild);}e.innerHTML='<b>ver. 1.10.80 · 대군체 슬라임 융합·무리 이동·처마밑 박쥐 보완</b><br>• 녹슨검 망령을 원래 능력치·생명력 흡수 특옵으로 복구하고, 레벨 4 큰물방울 슬라임(HP 6 / ATK 2 / DEF 1 / MOV 3 / RNG 1)을 추가했습니다. 큰물방울 슬라임은 탱커·기동형이며 대군체 슬라임 재료로 사용할 수 있습니다.<br>• 슬라임 종류·레벨 무관. 정상 지형으로 된 2×2 안에 10개체 이상이 모이면 무작위 10개체만 선택해 1턴 대기 후 50% 확률로 융합합니다. 실패 시 선택된 10개체 중 무작위 2개체를 잃고 나머지는 남습니다.<br>• 처마밑 박쥐의 동료 도주 확률을 개체당 16.7%로 복구했습니다. 본인 회피 시 다음 자기 턴 이동력 +1을 1회 얻습니다. 발트하펜 사슬사수는 요청대로 HP 3 / ATK 5로 수정했습니다.<br>• 이동 불가 개체는 자동으로 옆 칸에 밀리지 않습니다. 무리가 이동을 시도하면 확인창에서 이동 불가 개체는 현재 칸에 남고 나머지만 이동하도록 했습니다.';}
 const box=document.getElementById('rulebook-content');if(box){for(const oldId of ['v11069-rulebook','v176-rulebook','v177-rulebook','v178-rulebook','v179-rulebook','v180-rulebook'])box.querySelector('#'+oldId)?.remove();const sec=document.createElement('section');sec.id='v180-rulebook';sec.innerHTML='<hr><h3>v1.10.80 · 현행 융합·무리 이동 규칙</h3><p><b>대군체 슬라임 융합:</b> 녹슨검 망령은 기존 능력으로 복구했습니다. 새 4레벨 큰물방울 슬라임을 추가했으며, 다른 슬라임과 함께 융합 재료가 될 수 있습니다. 같은 소유자의 슬라임 종류·레벨은 상관없으며, 정상 지형으로 이루어진 같은 2×2 네모 영역 안에 10개체 이상이 있으면 그중 무작위 10개체를 선택합니다. 11개체 이상이어도 10개체만 소모됩니다. 1턴 대기 후 성공률 50%; 실패하면 10개체 중 무작위 2개체가 손실됩니다. 융합 준비 중에는 재료가 이동·공격할 수 없습니다.</p><p><b>슬라임 이름과 소환 상한:</b> 기존 이름을 이슬방울 슬라임(Lv.1), 끈적늪 슬라임(Lv.2)으로 정리하고, 새 Lv.4 종은 큰물방울 슬라임으로 지정했습니다. 끈적늪 슬라임은 레벨 2 기본 규칙에 따라 한 칸에 최대 4마리까지 편성할 수 있습니다. 이는 한 칸의 무리 상한이며, 종 전체의 경기 누적 소환 상한과는 다릅니다.</p><p><b>큰물방울 슬라임:</b> Lv.4 · HP 6 / ATK 2 / DEF 1 / MOV 3 / RNG 1 · 기본 소환 비용 ⭐4. 탱커·기동형으로, 융합 재료 특옵 자체의 전투 예산 원가는 0입니다. 스탯 점수는 현행 계산식 기준 15.0, 레벨 4 목표 14.6으로 목표보다 0.4 높습니다.</p><p><b>처마밑 박쥐:</b> 자기 피격을 16.7% 확률로 회피합니다. 회피가 발동하면 같은 무리의 다른 박쥐 각각이 16.7% 확률로 도주(사망)합니다. 회피에 성공한 본인은 다음 자기 턴에 이동력 +1을 한 번 얻습니다. 최대 5마리 무리에서 동료 4마리 중 적어도 한 마리가 사라질 확률은 51.8%(회피 발동 조건부), 실제 피해를 받을 상황 1회당 약 8.6%입니다.</p><p><b>이동력 감소와 무리:</b> 이동력 감소 후 이동력이 0이 된 개체만 이동 불가로 처리합니다. 이동력이 1 이상 남으면 감소한 이동력으로 무리와 함께 이동할 수 있습니다. 이동력이 0인 개체가 무리 속에 있으면 이동 시 확인창이 뜨며, 승인하면 그 개체는 원래 칸에 남고 나머지만 이동합니다. 모든 개체의 이동력이 0이면 이동할 수 없습니다.</p><p><b>다른 Lv.9 조건:</b> 재앙날개 와이번은 실제 플레이 영역 네 모서리에 아군 Lv.2 이상 4개체를 두고 소모하며 소환력 8·개척력 8을 지불합니다(조건 충족 시 확정 성공). 심연의 대군주는 본진 HP가 정확히 2일 때 본진 HP 1·소환력 6·개척력 6을 지불합니다. 차원문 거신과 태고불꽃의 지배자는 각각 지정된 두 재료를 사용해 소환력 4·개척력 3으로 융합하며, 성공률 75%, 1턴 대기, 실패 시 재료는 최대 HP의 50%(올림) 피해를 받습니다.</p>';box.appendChild(sec);}
}
updateUi();if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',updateUi,{once:true});
const oldOpenRulebook79=window.openRulebook||(typeof openRulebook==='function'?openRulebook:null);if(typeof oldOpenRulebook79==='function'&&!oldOpenRulebook79.__v179CurrentRules){const w=function(){const out=oldOpenRulebook79.apply(this,arguments);try{rulebookOnlyRefresh=true;updateUi();}catch(_){}finally{rulebookOnlyRefresh=false;}return out;};w.__v179CurrentRules=true;window.openRulebook=w;try{openRulebook=w;}catch(_){}}

window.__v11069Audit={version:VERSION,abyss:{requiresBaseHpExactly:2,cost:{baseHp:1,summonPower:6,earthPower:6}},wyvern:{cornerSacrifices:4,minLevel:2,cost:{baseHp:0,summonPower:8,earthPower:8}},fusionRecipes:2,fusionCost:{summonPower:4,earthPower:3},gatekeeperWard:'once per turn'};
window.__v180Audit={version:VERSION,rosterCount:roster().length,newSlime:byName('큰물방울 슬라임')?{level:4,hp:6,atk:2,def:1,move:3,range:1,cost:4}:null,wraithRestored:!!byName('녹슨검 망령'),fusion:{minimumCount:10,selectedCount:10,randomSelection:true,within2x2:true,pathOnly:true,success:0.5,failureLoss:2,spawnAtHighestLevelCell:true,retryNextOwnerTurnAfterFailure:true},twoMaterialFusion:{requiresAdjacentPathCells:true,spawnAtHigherLevelMaterial:true},slimeCaps:{level2PerCell:4,level4Cumulative:3},smallBat:{dodge:1/6,companionEscape:1/6,nextTurnMoveBonus:1},slowSwarm:{autoRelocate:false,confirmBeforeMove:true}};
})();
