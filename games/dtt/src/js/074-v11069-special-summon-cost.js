
// v1.10.69: rebalanced Lv.9 roster, resource-gated special summons, and fusion costs.
(function(){
'use strict';
const roster=(typeof MONSTER_TYPES!=='undefined'&&Array.isArray(MONSTER_TYPES))?MONSTER_TYPES:(window.MONSTER_TYPES||[]);
const get=n=>roster.find(m=>m&&m.name===n);
// Nine-level stat budgets: costly traits are paid for primarily by lowering attack/HP, keeping a distinct role.
const set=(name,s)=>{const m=get(name);if(m)Object.assign(m,s);};
set('차원문 거신',{hp:12,maxHp:12,atk:5,def:2,move:2,range:1,cost:9,traitBudgetCost:3.0,role:'차원 방벽 · 모든 둔화 면역 탱커',abilityId:'dimensionalWard',coldImmune:true,specialAbility:'차원 방벽: 매 턴 처음으로 적 몬스터의 직접 공격에서 받는 HP 피해를 2 줄입니다(최소 0). 턴마다 1회 발동합니다. 본진 공격과 상태 이상·지속 피해에는 발동하지 않습니다. 모든 둔화 면역: 냉기·늪·저주 등 이동력 감소 및 둔화 효과를 받지 않습니다.'});
set('태고불꽃의 지배자',{hp:10,maxHp:10,atk:8,def:2,move:2,range:2,cost:9,traitBudgetCost:3.0,role:'화염 압박 · 공격 약화 마법사',abilityId:'fireLordDebuff',specialAbility:'잿불 저주: 자기 턴마다 처음 몬스터에게 실제 HP 피해를 주면 대상은 다음 몬스터 공격 1회에 ATK −1을 받습니다(최소 ATK 1).'});
set('심연의 대군주',{hp:11,maxHp:11,atk:8,def:2,move:2,range:1,cost:9,traitBudgetCost:2.0,role:'위기 역전 · 공격 약화 지휘 괴수',abilityId:'abyssLord',specialAbility:'심연의 저주: 자기 턴마다 처음 몬스터에게 실제 HP 피해를 주면 대상은 다음 몬스터 공격 1회에 ATK −1을 받습니다(최소 ATK 1). 소환은 본진 HP가 정확히 2일 때만 가능하며, 소환 시 본진 HP 1·소환력 8·개척력 8을 소모합니다.'});
set('재앙날개 와이번',{hp:10,maxHp:10,atk:9,def:1,move:3,range:2,cost:9,traitBudgetCost:2.5,role:'사방의 제물 · 고기동 화상 괴수',abilityId:'cataclysmWyvern',specialAbility:'재앙의 화상: 자기 턴에 이동한 뒤 몬스터 공격으로 실제 피해를 주면 대상에게 다음 자기 턴 시작에 방어 무시 피해 1을 주는 화상을 1회 부여합니다. 화상은 중첩되지 않습니다. 특수 소환은 실제 플레이 영역 네 모서리에 배치된 아군 Lv.2 이상 몬스터 4마리를 제물로 소모하고, 소환력 8·개척력 8을 지불합니다. 본진 체력은 소모하지 않으며 100% 성공합니다.'});
// Gatekeeper ward is per turn, not once per battle.
const damageFn=window.v195ApplyDamageToUnit||(typeof v195ApplyDamageToUnit==='function'?v195ApplyDamageToUnit:null);
if(typeof damageFn==='function'&&!damageFn.__v11069Ward){const wrap=function(targetCell,defender,damage,attacker,player,detailList,tag=''){
 let applied=Number(damage)||0; const turn=Number(window.__v11086TurnSerial||1); const direct=attacker&&Number(attacker.owner)!==Number(defender?.owner)&&applied>0&&!/독|고립|화상|상태|지속|연쇄|반사|차원 방벽|드워프 거석 투석기 파편/i.test(String(tag||''));
 if(defender&&defender.name==='차원문 거신'&&direct&&Number(defender.dimensionalWardTurn)!==turn){defender.dimensionalWardTurn=turn;const before=applied;applied=Math.max(0,applied-2);if(detailList)detailList.push(`차원 방벽(턴당 1회): 피해 ${before} → ${applied}`);if(typeof logMessage==='function')logMessage(`🌀 차원 방벽: 이번 턴 최초 직접 공격 피해를 ${before-applied} 줄였습니다.`,Number(defender.owner));}
 return damageFn.apply(this,[targetCell,defender,applied,attacker,player,detailList,tag]);};wrap.__v11069Ward=true;window.__v11086PerTurnWardInstalled=true;window.v195ApplyDamageToUnit=wrap;try{v195ApplyDamageToUnit=wrap;}catch(_){} }
// Remove the third fusion recipe. Fusion now consumes 4 summon power + 3 earth power when preparation begins.
const fs=window.__v11067FusionState;
if(fs){fs.recipes=[{a:'아르케니아 거울술사',b:'드워프 룬방패병',result:'차원문 거신'},{a:'불사조 서약기사',b:'아르케니아 폭풍술사',result:'태고불꽃의 지배자'}];}
// Charge the agreed fusion resources exactly once when a new fusion job is registered.
const fusionRender=window.renderBoard||(typeof renderBoard==='function'?renderBoard:null);
if(fs&&typeof fusionRender==='function'&&!fusionRender.__v11069FusionCost){const charged=new WeakSet();const wrapFusionRender=function(){const before=new Set((fs.pending||[]).map(j=>j.id));const out=fusionRender.apply(this,arguments);for(const job of (fs.pending||[])){if(before.has(job.id)||charged.has(job))continue;const p=job.owner===1?p1:p2;if(Number(p?.stars||0)<4||Number(p?.earth||0)<3){fs.pending=fs.pending.filter(j=>j.id!==job.id);for(const u of job.units){const prior=job.priorActionStates?.get(u);if(prior){for(const s of prior){if(s.hadOwn)u[s.key]=s.value;else delete u[s.key];}}else{u.lv9FusionPending=false;/* no unearned action recharge if a legacy job lacks a snapshot */}}for(const u of job.units){const origin=job.origins.get(u);if(origin&&board[origin.r]?.[origin.c]?.type==='path'&&!(board[origin.r][origin.c].units||[]).length){const c=board[origin.r][origin.c];c.units.push(u);const d=board[job.r]?.[job.c]?.units||[];const i=d.indexOf(u);if(i>=0)d.splice(i,1);}}if(typeof logMessage==='function')logMessage('융합 취소: 준비 시작 비용인 소환력 4·개척력 3이 부족합니다. 재료는 융합되지 않습니다.',job.owner);continue;}p.stars-=4;p.earth-=3;charged.add(job);if(typeof logMessage==='function')logMessage(`융합 비용 지불: 소환력 4·개척력 3 (P${job.owner})`,job.owner);}return out;};wrapFusionRender.__v11069FusionCost=true;window.renderBoard=wrapFusionRender;try{renderBoard=wrapFusionRender;}catch(_){} }
// Special summon UI: only the active player's action opportunity may be used.
// DT-034: resolve summon-location labels locally; no global coord helper is exported.
const coord=(r,c)=>`${String.fromCharCode(65+Number(c))}${Number(r)+1}`;
function ownedPlayer(){return typeof getActivePlayerObject==='function'?getActivePlayerObject():(currentPlayer===1?p1:p2);}
function validPathForPlayer(owner){const rows=board||[];const h=rows.length,w=Math.max(0,...rows.map(r=>(r||[]).length));const candidates=[];for(let r=0;r<h;r++)for(let c=0;c<(rows[r]||[]).length;c++){const cell=rows[r][c];if(!cell||cell.type!=='path'||(cell.units||[]).length)continue;const own=Number(cell.createdBy||0)===Number(owner);if(!own)continue;const near=owner===1?r>=Math.max(0,h-4):r<Math.min(4,h);if(near)candidates.push({r,c,cell});}return candidates;}
// The literal outer board corners are void. These four coordinates are the corners of the playable rectangle.
function playableCornerCoords(rows=board){const h=rows?.length||0,w=Math.max(0,...(rows||[]).map(r=>(r||[]).length));if(h<3||w<2)return [];return [[1,0],[1,w-1],[h-2,0],[h-2,w-1]].filter(([r,c])=>!!rows?.[r]?.[c]&&rows[r][c].type!=='void');}
window.__v172PlayableCornerCoords=playableCornerCoords;
function doSpecialSummon(kind){
 if(typeof window.__v182ApplySummonShockwave!=='function'){alert('충격파 처리 기능이 준비되지 않아 특수 소환을 취소했습니다. 자원과 제물은 소모되지 않았습니다.');return;}
 if(phase!=='action'||(window.v215State&&window.v215State.stage!=='spend')||hasActedThisTurn||window.v215State?.summonUsed||(isAI&&currentPlayer===2)){alert('자원 사용 단계가 아니거나 이번 턴의 몬스터 소환 기회를 이미 사용했습니다.');return;}
 const p=ownedPlayer(),owner=Number(currentPlayer);if(!p)return;
 const availableStars=typeof getAvailableStars==='function'?getAvailableStars(p):Math.max(0,Number(p.stars||0))+Math.max(0,Number(p.baseRewardStars||0));
 const needStars=kind==='abyss'?6:8,needEarth=kind==='abyss'?6:8;if(availableStars<needStars||Number(p.earth||0)<needEarth){alert(kind==='abyss'?'심연의 대군주 특수 소환에는 소환력 6과 개척력 6이 필요합니다.':'재앙날개 와이번 특수 소환에는 소환력 8과 개척력 8이 필요합니다.');return;}
 const cells=validPathForPlayer(owner);if(kind==='wyvern'&&!cells.length){alert('자기 본진에 가까운 4줄 안에 소환 가능한 아군 생성 땅이 없습니다.');return;}
 if(kind==='abyss'){
  if(Number(p.hp)!==2){alert('심연의 대군주는 본진 체력이 정확히 2일 때만 소환할 수 있습니다.');return;}
  const m=get('심연의 대군주');if(!m){alert('심연의 대군주 데이터를 찾을 수 없습니다.');return;}if(typeof window.__v171SpecialWasUsed==='function'&&window.__v171SpecialWasUsed(m.name)){alert('심연의 대군주는 이미 소환 기회를 사용했습니다.');return;}
  const h=board.length,eligible=[];
  for(let r=0;r<h;r++)for(let c=0;c<(board[r]||[]).length;c++){
   const cell=board[r][c],inMyRegion=owner===1?r>=Math.max(0,h-4):r<Math.min(4,h);
   if(!inMyRegion||cell?.type!=='path')continue;
   for(const target of cell.units||[])if(Number(target.owner)===owner&&Number(target.level)>=5&&Number(target.hp||0)>0)eligible.push({r,c,cell,u:target});
  }
  eligible.sort((a,b)=>Number(a.u.level)-Number(b.u.level)||a.r-b.r||a.c-b.c);
  if(!eligible.length){alert('심연의 대군주를 소환하려면 내 지역(본진 가까운 4줄)에 아군 생존 Lv.5 이상 몬스터가 1마리 이상 필요합니다.');return;}
  const options=eligible.map((x,i)=>`${i+1}. ${coord(x.r,x.c)} · Lv.${x.u.level} ${x.u.name}`).join('\n');
  const answer=prompt('제물로 바칠 아군 Lv.5 이상 몬스터의 번호를 입력하세요. 심연의 대군주는 해당 몬스터가 있던 칸에 소환됩니다.\n'+options,'1');
  if(answer===null)return;const index=Number(answer)-1;if(!Number.isInteger(index)||index<0||index>=eligible.length){alert('목록에 있는 번호를 입력해 주세요.');return;}
  const sacrifice=eligible[index],q={r:sacrifice.r,c:sacrifice.c,cell:sacrifice.cell};
  if(!q.cell?.units?.includes(sacrifice.u)||Number(sacrifice.u.owner)!==owner||Number(sacrifice.u.level)<5||Number(sacrifice.u.hp||0)<=0){alert('제물 상태가 변경되었습니다. 다시 시도해 주세요.');return;}
  if(typeof spendStars==='function'){if(!spendStars(p,6)){alert('소환력 차감에 실패했습니다.');return;}}else{p.stars-=6;}
  p.life=p.stars;p.earth-=6;p.hp-=1;
  const si=q.cell.units.indexOf(sacrifice.u);if(si>=0)q.cell.units.splice(si,1);
  const u={...m,owner,hp:m.maxHp||m.hp,maxHp:m.maxHp||m.hp,remainingMove:m.move,remainingAttacks:m.attacks??1,hasMovedThisTurn:false,hasAttackedThisTurn:false,actionUsedThisTurn:false,isSummonTurn:false,baseAttackUsedThisTurn:false};q.cell.units=q.cell.units||[];q.cell.units.push(u);
  if(typeof markMonsterSummoned==='function')markMonsterSummoned([u]);if(window.v215State)window.v215State.summonUsed=true;
  window.__v182ApplySummonShockwave(u,'abyss',q.r,q.c);
  if(typeof finishActionAndAutoTransition==='function')finishActionAndAutoTransition(`👁️ 심연의 대군주 특수 소환: ${sacrifice.u.name} (Lv.${sacrifice.u.level}) 제물 · 본진 HP 2→1 · 소환력 6·개척력 6 소모 · 13칸 마름모 충격파 발동.`);else{hasActedThisTurn=true;updateHUD();renderBoard();}return;
 }
 // Calamity Wyvern: all four board corners must hold an eligible friendly monster; all four are consumed.
 const corners=playableCornerCoords(board);const sacrifices=[];
 for(const [r,c] of corners){const cell=board[r]?.[c],u=cell?.units?.find(x=>Number(x.owner)===owner&&Number(x.level)>=2&&Number(x.hp||0)>0);if(!u){alert('네 모서리 각각에 아군 생존 Lv.2 이상 몬스터 1마리가 필요합니다. 같은 종류를 여러 모서리에 배치해도 됩니다.');return;}sacrifices.push({cell,u,r,c});}
 // 같은 종도 허용합니다. 실제 조건은 네 모서리 각각에 레벨 2 이상 아군 개체가 하나씩 있는 것입니다.
 if(sacrifices.length!==4){alert('네 모서리 각각에 아군 Lv.2 이상 몬스터가 필요합니다. 같은 종류여도 됩니다.');return;}
 const m=get('재앙날개 와이번');if(!m){alert('재앙날개 와이번 데이터를 찾을 수 없습니다.');return;}if((typeof v214IsBanned==='function'&&v214IsBanned(m))||window.__v214BannedNames?.includes?.(m.name)){alert('재앙날개 와이번은 이번 경기 출전 금지 몬스터입니다.');return;}if(typeof window.__v171SpecialWasUsed==='function'&&window.__v171SpecialWasUsed(m.name)){alert('재앙날개 와이번은 이미 소환 기회를 사용했습니다.');return;}
 const pick=prompt('재앙날개 와이번 소환 위치를 입력하세요. 가능한 칸: '+cells.map(x=>coord(x.r,x.c)).join(', '));if(!pick)return;const q=cells.find(x=>coord(x.r,x.c)===pick.trim());if(!q){alert('입력한 칸은 소환 가능한 칸이 아닙니다.');return;}
 if(typeof spendStars==='function'){if(!spendStars(p,8)){alert('소환력 차감에 실패했습니다.');return;}}else{p.stars-=8;}p.life=p.stars;p.earth-=8;for(const s of sacrifices){const i=s.cell.units.indexOf(s.u);if(i>=0)s.cell.units.splice(i,1);}const u={...m,owner,hp:m.maxHp||m.hp,maxHp:m.maxHp||m.hp,remainingMove:m.move,remainingAttacks:m.attacks??1,hasMovedThisTurn:false,hasAttackedThisTurn:false,actionUsedThisTurn:false,isSummonTurn:false,baseAttackUsedThisTurn:false};q.cell.units=q.cell.units||[];q.cell.units.push(u);if(typeof markMonsterSummoned==='function')markMonsterSummoned([u]);if(window.v215State)window.v215State.summonUsed=true;window.__v182ApplySummonShockwave(u,'wyvern',q.r,q.c);if(typeof finishActionAndAutoTransition==='function')finishActionAndAutoTransition('🐉 재앙날개 와이번 특수 소환: 플레이 영역 네 모서리의 제물 4마리 소모, 소환력 8·개척력 8 소모(본진 체력 소모 없음). 상하좌우 충격파 발동. 소환 턴 이동·공격 가능.');else{hasActedThisTurn=true;updateHUD();renderBoard();}
}
function addButtons(){const panel=document.getElementById('action-controls');if(!panel||document.getElementById('v11069-special-summons'))return;const box=document.createElement('div');box.id='v11069-special-summons';box.style.cssText='display:flex;gap:6px;flex-wrap:wrap;width:100%;margin-top:6px';box.innerHTML='<button type="button" style="background:#7c3aed;flex:1" onclick="window.v11069SummonWyvern()">🐉 재앙날개 와이번 강림</button><button type="button" style="background:#7f1d1d;flex:1" onclick="window.v11069SummonAbyss()">👁️ 심연의 대군주 강림</button><div style="width:100%;font-size:11px;color:#94a3b8">특수 9레벨 소환도 이번 턴의 소환 기회를 사용합니다.</div>';panel.appendChild(box);}
window.v11069SummonWyvern=()=>doSpecialSummon('wyvern');window.v11069SummonAbyss=()=>doSpecialSummon('abyss');
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addButtons);else addButtons();
const oldHUD=window.updateHUD||(typeof updateHUD==='function'?updateHUD:null);if(oldHUD&&!oldHUD.__v11069){const w=function(){const z=oldHUD.apply(this,arguments);addButtons();const p=ownedPlayer(),box=document.getElementById('v11069-special-summons');if(box){const available=typeof getAvailableStars==='function'?getAvailableStars(p):Math.max(0,Number(p?.stars||0))+Math.max(0,Number(p?.baseRewardStars||0));const stageDisabled=phase!=='action'||(window.v215State&&window.v215State.stage!=='spend')||hasActedThisTurn||!!window.v215State?.summonUsed||(isAI&&currentPlayer===2);const btns=box.querySelectorAll('button');if(btns[0])btns[0].disabled=stageDisabled||available<8||Number(p?.earth||0)<8;if(btns[1])btns[1].disabled=stageDisabled||available<6||Number(p?.earth||0)<6||Number(p?.hp)!==2;}return z;};w.__v11069=true;window.updateHUD=w;try{updateHUD=w;}catch(_){}}
window.__v11069Audit={version:'1.10.69',abyss:{requiresBaseHpExactly:2,cost:{baseHp:1,summonPower:6,earthPower:6}},wyvern:{cornerSacrifices:4,minLevel:2,cost:{baseHp:2,summonPower:8,earthPower:8}},fusionRecipes:2,fusionCost:{summonPower:4,earthPower:3},gatekeeperWard:'once per turn'};
const ver=document.querySelector('.version');if(ver)ver.textContent='ver. 1.10.69 · Lv.9 소환·융합 밸런스';document.title='브린홀트의 유희 · v1.10.69 · Lv.9 소환·융합 밸런스';const h1=document.querySelector('h1');if(h1)h1.innerHTML=h1.innerHTML.replace(/1\.10\.\d+/g,'1.10.69');
const oldRuleOpen=window.openRulebook||(typeof openRulebook==='function'?openRulebook:null);if(oldRuleOpen&&!oldRuleOpen.__v11069){const ruleWrap=function(){const out=oldRuleOpen.apply(this,arguments);const content=document.querySelector('#rulebook-content, .rulebook-content, [id*="rulebook"] .modal-body');if(content&&!document.getElementById('v11069-rulebook')){const sec=document.createElement('section');sec.id='v11069-rulebook';sec.innerHTML='<hr><h3>v1.10.69 · 9레벨 특수 소환·융합 규칙</h3><p><b>차원문 거신:</b> HP 12 / ATK 5 / DEF 2 / MOV 2 / RNG 1. 차원 방벽은 적 몬스터의 직접 공격으로 받는 피해를 매 턴 최초 1회, 2 감소시킵니다(최소 0). 본진 공격·상태 이상·지속 피해는 제외합니다. 모든 둔화 효과에 면역입니다.</p><p><b>재앙날개 와이번 — 사방의 제물:</b> 실제 플레이 영역의 네 모서리(본진이 놓인 맨 윗줄·맨 아랫줄은 제외)에 있는 아군 Lv.2 이상 몬스터 4마리를 소모합니다. 소환력 8과 개척력 8을 지불하고 100% 확률로 소환합니다. 본진 체력은 소모하지 않습니다. 소환 위치는 자기 본진에 가까운 4줄 안의 빈 아군 생성 길이며, 소환 턴에도 이동·공격할 수 있습니다.</p><p><b>심연의 대군주 — 위기 역전:</b> 융합형이 아니라 특수 소환형입니다. 본진 HP가 정확히 2일 때만 가능하며, 소환 시 본진 HP 1, 소환력 6, 개척력 6을 소모합니다. 위치 및 소환 턴 행동은 재앙날개 와이번과 같습니다.</p><p><b>특수 소환 공통:</b> 일반 소환과 동일하게 해당 턴의 소환 기회를 사용합니다. 자원 또는 위치 조건 하나라도 충족하지 못하면 소환할 수 없습니다. 각 9레벨 고유 몬스터는 경기당 한 번만 소환할 수 있습니다.</p><p><b>9레벨 융합:</b> 아르케니아 거울술사 + 드워프 룬방패병 → 차원문 거신, 불사조 서약기사 + 아르케니아 폭풍술사 → 태고불꽃의 지배자. 융합 시작 시 소환력 4와 개척력 3을 지불합니다. 이후 취소돼도 비용은 돌려주지 않습니다. 대기 중 재료 한 마리라도 실제 위치가 변경되면 계속 인접하거나 원위치로 돌아와도 의식은 취소됩니다. 준비 1턴·성공률 75%·실패 시 재료별 최대 HP 50%(올림) 피해 규칙은 유지합니다. 심연의 대군주는 융합식에서 제외합니다. 대군체 슬라임의 기존 규칙은 변경하지 않습니다.</p><p><b>밸런스 산정:</b> 차원문 거신은 방벽+전면 둔화 면역을 위해 ATK를 5로 제한하고 DEF 2를 부여했습니다. 태고불꽃의 지배자는 중간 내구력과 범위 2 공격, 공격 약화 효과를 조합했습니다. 재앙날개 와이번은 고기동·고화력·화상 효과를 유지하되 HP를 10으로 제한했습니다. 심연의 대군주는 강한 방어력과 공격 약화 효과를 갖지만, 본진 HP 2라는 엄격한 발동 조건과 HP 1 희생을 요구합니다.</p>';content.appendChild(sec);}return out;};ruleWrap.__v11069=true;window.openRulebook=ruleWrap;try{openRulebook=ruleWrap;}catch(_){}}
const log=document.getElementById('changelog-box');if(log&&!document.getElementById('v11069-changelog')){const e=document.createElement('div');e.id='v11069-changelog';e.style.cssText='padding:8px 0 12px;border-bottom:1px solid #334155';e.innerHTML='<b>ver. 1.10.69 · Lv.9 소환·융합 밸런스</b><br>• 심연의 대군주: 본진 HP가 정확히 2일 때만 소환 가능, 소환 시 HP 1·소환력 8·개척력 8 소모.<br>• 재앙날개 와이번: 네 귀퉁이의 아군 Lv.2 이상 몬스터 4마리를 제물로 소모하고 HP 2·소환력 8·개척력 8 지불, 100% 소환.<br>• Lv.9 융합은 차원문 거신과 태고불꽃의 지배자 2종으로 축소. 융합 시작 시 소환력 4·개척력 3 소모.<br>• 차원문 거신 차원 방벽을 턴당 최초 1회로 변경. 9레벨 스탯·특옵을 역할별로 재산정했습니다.';log.insertBefore(e,log.firstChild);}
})();
