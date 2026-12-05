
(function(){
'use strict';
const VERSION='1.10.58';
const roster=(typeof MONSTER_TYPES!=='undefined'?MONSTER_TYPES:(window.MONSTER_TYPES||window.monsters||[]));
const findMonster=name=>roster.find(m=>m&&m.name===name);
const boardRef=()=>typeof board!=='undefined'?board:(window.board||[]);
function v157ActiveCount(name){let n=0;for(const row of boardRef()||[])for(const cell of row||[])for(const u of cell?.units||[])if(String(u.name)===String(name))n++;return n;}
function v157ActiveCountByOwner(name,owner){let n=0;for(const row of boardRef()||[])for(const cell of row||[])for(const u of cell?.units||[])if(String(u.name)===String(name)&&Number(u.owner)===Number(owner))n++;return n;}
function v157HistoryByOwner(name,owner){
  try{
    if(typeof v195SummonHistory!=='undefined'&&v195SummonHistory)return Math.max(0,Number(v195SummonHistory[Number(owner)]?.[name]||0));
  }catch(_){}
  return 0;
}
function v157OwnerUsed(name,owner){return Math.max(v157HistoryByOwner(name,owner),v157ActiveCountByOwner(name,owner));}
function v157GlobalUsed(name){
  const p1=v157HistoryByOwner(name,1),p2=v157HistoryByOwner(name,2);
  let legacy=0;
  try{legacy=Math.max(0,Number(uniqueMonsterStates?.[name]?.countSummoned||0));}catch(_){}
  // History survives death; active pieces are a defensive fallback for any legacy placement path
  // that failed to update the summon history. Use max rather than adding active units to history.
  return Math.max(p1+p2,legacy,v157ActiveCount(name));
}
function v157IsBanned(m){
  if(!m)return true;
  try{if(typeof v214IsBanned==='function'&&v214IsBanned(m))return true;}catch(_){}
  try{if((window.__v214BannedNames||[]).includes(m.name))return true;}catch(_){}
  return false;
}
function v157IsLocked(m){return !!m&&(Number(m.level)===9&&!m.isFusionOnly&&m.name!=='대군체 슬라임');}
function v157IsGlobalUnique(m){return !!m&&Number(m.level)>=6&&Number(m.level)<=9&&!m.isFusionOnly&&m.name!=='대군체 슬라임';}
function v157Capacity(monster,player=(typeof currentPlayer!=='undefined'?currentPlayer:1)){
  const who=Number(player);
  if(!monster||(who!==1&&who!==2)||monster.isFusionOnly||monster.name==='대군체 슬라임'||v157IsBanned(monster)||v157IsLocked(monster))return 0;
  if(Number(monster.level)===5)return v157OwnerUsed(monster.name,who)===0?1:0;
  if(Number(monster.level)===4&&v157GlobalUsed(monster.name)>0&&v157ActiveCount(monster.name)===0)return 0;
  if(v157IsGlobalUnique(monster))return v157GlobalUsed(monster.name)===0?1:0;
  const old=window.__v157PreviousCapacity;
  const base=typeof old==='function'?Math.max(0,Number(old.call(this,monster,who)||0)):0;
  // DT-004: Lv.3 per-player, per-game total is 4; death does not restore spent quota.
  if(Number(monster.level)===3)return Math.min(base,Math.max(0,4-v157HistoryByOwner(monster.name,who)));
  return base;
}
// Capture current capacity after every historical patch has run, then put a final global gate on top.
window.__v157PreviousCapacity=window.v195SummonCapacity||(typeof v195SummonCapacity==='function'?v195SummonCapacity:null);
window.v195SummonCapacity=v157Capacity;
try{v195SummonCapacity=v157Capacity;}catch(_){}
function v157CanSummon(monster,count=1,player=(typeof currentPlayer!=='undefined'?currentPlayer:1)){
  const n=Number(count),who=Number(player);
  if(!monster||!Number.isInteger(n)||n<1||who!==1&&who!==2||v157IsBanned(monster)||v157IsLocked(monster)||monster.isFusionOnly||monster.name==='대군체 슬라임')return false;
  if(Number(monster.level)===5)return n===1&&v157OwnerUsed(monster.name,who)===0;
  if(Number(monster.level)===4&&v157GlobalUsed(monster.name)>0&&v157ActiveCount(monster.name)===0)return false;
  if(v157IsGlobalUnique(monster))return n===1&&v157GlobalUsed(monster.name)===0;
  return v157Capacity(monster,who)>=n;
}
v157CanSummon.__v157GlobalLimit=true;window.canSummonMore=v157CanSummon;try{canSummonMore=v157CanSummon;}catch(_){}
window.hasBeenSummoned=function(monster,player=(typeof currentPlayer!=='undefined'?currentPlayer:1)){
  if(!monster||v157IsBanned(monster)||v157IsLocked(monster)||monster.isFusionOnly||monster.name==='대군체 슬라임')return true;
  if(Number(monster.level)===5)return v157OwnerUsed(monster.name,Number(player))>0;
  if(v157IsGlobalUnique(monster))return v157GlobalUsed(monster.name)>0;
  return v157Capacity(monster,player)<=0;
};
try{hasBeenSummoned=window.hasBeenSummoned;}catch(_){}
// The operator AI laboratory builds candidates through a separate exported planner, not v19GetActionCandidates.
// Filter it too so illegal second summons never enter its weighted choice set (the executor has a second guard).
const oldLabBuilder=window.buildSummonCandidates;
let operatorLabBuilderGuardInstalled=false;
if(typeof oldLabBuilder==='function'&&!oldLabBuilder.__v157GlobalLimit){
  const filteredLabBuilder=function(player){
    const list=oldLabBuilder.apply(this,arguments)||[];
    return list.filter(c=>{
      const m=c?.monster||c?.unit?.type||c?.unit||null;
      const n=Number(c?.count||c?.units?.length||1),who=Number(c?.player||player||1);
      return !(Number(m?.level)===5||v157IsGlobalUnique(m))||v157CanSummon(m,n,who);
    });
  };
  filteredLabBuilder.__v157GlobalLimit=true;window.buildSummonCandidates=filteredLabBuilder;
  try{buildSummonCandidates=filteredLabBuilder;}catch(_){}
  if(window.__operatorAiLabCandidateAPI)window.__operatorAiLabCandidateAPI.buildSummonCandidates=filteredLabBuilder;
  operatorLabBuilderGuardInstalled=true;
}
// Lv.5 uses one summon per player; Lv.6+ remains shared once per match.
// For the actual Lv.5+ legality check, the v157GlobalUsed function reads the independent per-player source histories.
const oldGetSummoned=window.getSummonedCount||(typeof getSummonedCount==='function'?getSummonedCount:null);
window.getSummonedCount=function(name,player=(typeof currentPlayer!=='undefined'?currentPlayer:1)){
  const m=findMonster(name);
  if(m&&Number(m.level)===5)return v157OwnerUsed(name,Number(player));
  if(m&&Number(m.level)>=4)return v157GlobalUsed(name);
  try{if(typeof v195SummonHistory!=='undefined'&&v195SummonHistory)return Math.max(0,Number(v195SummonHistory[Number(player)]?.[name]||0));}catch(_){}
  return typeof oldGetSummoned==='function'?Math.max(0,Number(oldGetSummoned.call(this,name,player)||0)):0;
};
try{getSummonedCount=window.getSummonedCount;}catch(_){}
// Player confirmation is a hard final check, even when an old select still holds a stale value.
const oldConfirm=window.confirmSummonModal||(typeof confirmSummonModal==='function'?confirmSummonModal:null);
function v157ConfirmSummon(){
  const sel=document.getElementById('summon-monster-select');
  const m=sel&&sel.value!==''?roster[Number(sel.value)]:null;
  const n=Number(document.getElementById('summon-count-select')?.value||1);
  const who=typeof currentPlayer!=='undefined'?Number(currentPlayer):1;
  if(m&&Number(m.level)===5&&!v157CanSummon(m,n,who)){
    if(typeof updateSummonCountOptions==='function')updateSummonCountOptions();
    if(typeof updateSummonCostPreview==='function')updateSummonCostPreview();
    alert(v157IsBanned(m)?`${m.name}은(는) 이번 경기 밴 대상입니다.`:v157OwnerUsed(m.name,who)>0?`P${who}는 이번 경기 ${m.name}을(를) 이미 소환했습니다. 같은 플레이어는 종별 1회만 소환할 수 있습니다.`:`${m.name}은(는) 한 번에 1개체만 소환할 수 있습니다.`);
    return false;
  }
  if(m&&v157IsGlobalUnique(m)){
    const used=v157GlobalUsed(m.name);
    if(!v157CanSummon(m,n,who)){
      if(typeof updateSummonCountOptions==='function')updateSummonCountOptions();
      if(typeof updateSummonCostPreview==='function')updateSummonCostPreview();
      alert(used>0?`이번 게임에는 ${m.name}을(를) 양측 합산 1마리만 소환할 수 있습니다. 이미 사용했으므로 추가 소환할 수 없습니다.`:`${m.name}은(는) 단일 소환만 가능합니다. 무리 소환과 할인은 적용되지 않습니다.`);
      return false;
    }
  }
  return typeof oldConfirm==='function'?oldConfirm.apply(this,arguments):false;
}
v157ConfirmSummon.__v157GlobalLimit=true;window.confirmSummonModal=v157ConfirmSummon;try{confirmSummonModal=v157ConfirmSummon;}catch(_){}
// Guard AI candidates and the executor: the actual action remains protected if a stale candidate survived selection.
const oldCandidates=window.v19GetActionCandidates||(typeof v19GetActionCandidates==='function'?v19GetActionCandidates:null);
if(typeof oldCandidates==='function'&&!oldCandidates.__v157GlobalLimit){
  const wrappedCandidates=function(player,threatMaps){
    const list=oldCandidates.apply(this,arguments)||[];
    return list.filter(c=>!(c?.type==='summon'&&(Number(c.monster?.level)===5||v157IsGlobalUnique(c.monster))&&!v157CanSummon(c.monster,Number(c.count||c.units?.length||1),Number(c.player||player))));
  };
  wrappedCandidates.__v157GlobalLimit=true;window.v19GetActionCandidates=wrappedCandidates;try{v19GetActionCandidates=wrappedCandidates;}catch(_){}
}
const oldApply=window.v19ApplyAIAction||(typeof v19ApplyAIAction==='function'?v19ApplyAIAction:null);
if(typeof oldApply==='function'&&!oldApply.__v157GlobalLimit){
  const wrappedApply=function(cand){
    if(cand?.type==='summon'&&(Number(cand.monster?.level)===5||v157IsGlobalUnique(cand.monster))&&!v157CanSummon(cand.monster,Number(cand.count||cand.units?.length||1),Number(cand.player||2))){
      const name=cand.monster.name,who=Number(cand.player||2),lv=Number(cand.monster.level),used=lv===5?v157OwnerUsed(name,who):v157GlobalUsed(name);
      const message=lv===5?`🔒 소환 제한: P${who}는 ${name}을(를) 이미 소환했거나 사용할 수 없습니다. 플레이어별 종당 1회 규칙으로 취소했습니다.`:`🔒 소환 제한: ${name}은(는) 이미 이번 게임에 양측 합산 1마리를 사용했습니다. 추가 소환을 취소했습니다.`;
      if(typeof logMessage==='function')logMessage(message,who);
      if(typeof finishActionAndAutoTransition==='function'&&typeof phase!=='undefined'&&phase==='action')finishActionAndAutoTransition('[AI 대기] 소환 한도에 도달해 해당 소환을 취소했습니다.');
      return false;
    }
    return oldApply.apply(this,arguments);
  };
  wrappedApply.__v157GlobalLimit=true;window.v19ApplyAIAction=wrappedApply;try{v19ApplyAIAction=wrappedApply;}catch(_){}
}
// Keep other legal-option providers consistent with the same shared game-wide species allowance.
for(const key of ['getLegalSummonOptions']){
  const old=window[key];
  if(typeof old==='function'&&!old.__v157GlobalLimit){const f=function(){return (old.apply(this,arguments)||[]).filter(o=>{const m=o?.monster||o?.unit?.type||o?.unit||null;return !(Number(m?.level)===5||v157IsGlobalUnique(m))||v157CanSummon(m,Number(o.count||o.units?.length||1),Number(arguments[0]||currentPlayer||1));});};f.__v157GlobalLimit=true;window[key]=f;try{if(key==='getLegalSummonOptions')getLegalSummonOptions=f;}catch(_){}}
}
// Rebuild the quantity selector and explain the global cap plainly in the summon preview.
const oldUpdateCount=window.updateSummonCountOptions||(typeof updateSummonCountOptions==='function'?updateSummonCountOptions:null);
if(typeof oldUpdateCount==='function'&&!oldUpdateCount.__v157GlobalLimit){
  const f=function(){const ret=oldUpdateCount.apply(this,arguments);const sel=document.getElementById('summon-monster-select'),count=document.getElementById('summon-count-select'),m=sel&&sel.value!==''?roster[Number(sel.value)]:null;
    if(m&&v157IsGlobalUnique(m)&&count&&v157GlobalUsed(m.name)>0){count.innerHTML='<option value="1" selected disabled>이번 게임 소환 완료 · 추가 소환 불가</option>';}
    return ret;};f.__v157GlobalLimit=true;window.updateSummonCountOptions=f;try{updateSummonCountOptions=f;}catch(_){}
}
const oldPreview=window.updateSummonCostPreview||(typeof updateSummonCostPreview==='function'?updateSummonCostPreview:null);
function v157Preview(){
  const ret=typeof oldPreview==='function'?oldPreview.apply(this,arguments):undefined;
  const sel=document.getElementById('summon-monster-select'),preview=document.getElementById('summon-cost-preview'),btn=document.getElementById('btn-confirm-summon');
  const m=sel&&sel.value!==''?roster[Number(sel.value)]:null;
  if(m&&v157IsGlobalUnique(m)){
    const used=v157GlobalUsed(m.name),active=v157ActiveCount(m.name),capacity=v157Capacity(m,typeof currentPlayer!=='undefined'?currentPlayer:1);
    if(preview){
      // Remove the legacy player-local/field-only capacity line before rendering the authoritative match-wide rule.
      preview.innerHTML=preview.innerHTML.replace(/<span[^>]*>필드 운용 한도[^<]*<\/span>/g,'');
      const message=v157IsLocked(m)?'일반 소환 잠금 · 기존 규칙에 따라 대군체 슬라임 융합 외의 Lv.9 소환은 불가':v157IsBanned(m)?'이번 게임 밴 대상 · 양측 모두 소환 불가':`필드 운용 한도 1마리 · 현재 필드 ${active}마리(양측 합산) · 이번 게임 사용 ${Math.min(1,used)}/1 · 추가 소환 가능 ${capacity}마리 · 단일 소환, 무리/스웜 할인 없음`;
      preview.innerHTML+=`<br><span style="font-size:11px;color:${capacity?'#86efac':'#fca5a5'}">${message}</span>`;
    }
    if(btn&&(!capacity||v157IsBanned(m)||v157IsLocked(m))){btn.disabled=true;btn.style.opacity='.45';btn.title=v157IsLocked(m)?'일반 Lv.9 소환은 잠겨 있습니다.':v157IsBanned(m)?'이번 게임 밴 대상입니다.':'이번 게임 해당 종의 소환 한도를 사용했습니다.';}
  }
  return ret;
}
v157Preview.__v157GlobalLimit=true;window.updateSummonCostPreview=v157Preview;try{updateSummonCostPreview=v157Preview;}catch(_){}
// Corrected target semantics: choose among ALL adjacent living allies uniformly, including full-HP allies.
const herald=findMonster('새벽빛 축복사');
if(herald){
  herald.specialAbility='천상의 축복: 자기 턴 시작 시 50% 확률로 상하좌우 인접한 아군 몬스터 한 마리를 무작위로 선택해 HP 1 회복을 시도합니다. 선택된 아군이 이미 최대 HP라면 회복은 낭비됩니다. 인접한 아군이 없다면 새벽빛 축복사 자신을 회복 대상으로 삼습니다. 인접한 아군의 HP 회복에 성공했다면 50% 확률로 새벽빛 축복사도 HP 1을 회복합니다.';
  herald.description=herald.specialAbility;
}
// Current roster panel should communicate the shared cap rather than presenting independent P1/P2 limits.
function v157RefreshRosterStatuses(){
  const wrap=document.getElementById('v195-roster-compact');if(!wrap)return;
  for(const card of wrap.querySelectorAll('.v195-roster-card')){
    const label=card.querySelector('.v195-roster-name')?.textContent||'';
    const m=roster.slice().sort((a,b)=>String(b.name||'').length-String(a.name||'').length).find(x=>label.includes(x.name));
    const status=card.querySelector('.v195-roster-status');if(!m||!status||!(Number(m.level)===5||v157IsGlobalUnique(m))||v157IsBanned(m))continue;
    let t;
    if(Number(m.level)===5){const who=typeof currentPlayer!=='undefined'?Number(currentPlayer):1;t=v157OwnerUsed(m.name,who)>0?'내 소환 완료 · 1/1 · 추가 소환 불가':'내 소환 가능 · 0/1 (상대와 별도)';}
    else if(v157IsLocked(m))t='일반 Lv.9 소환 잠금 · 대군체 슬라임 융합 외 사용 불가';
    else t=v157GlobalUsed(m.name)>0?'이번 게임 소환 완료 · 양측 합산 1/1 · 추가 소환 불가':'이번 게임 소환 가능 · 양측 합산 0/1';
    if(status.textContent!==t)status.textContent=t;
  }
}
// v1.10.86: Never watch the whole document for status text mutations.
// This watcher only reacts when roster cards are inserted, not when their status labels change.
const observer=new MutationObserver(records=>{
  if(records.some(record=>[...record.addedNodes].some(node=>node.nodeType===1 && (node.matches?.('.v195-roster-card') || node.querySelector?.('.v195-roster-card')))))v157RefreshRosterStatuses();
});
const observedRoster=document.getElementById('v195-roster-compact');
if(observedRoster)observer.observe(observedRoster,{subtree:true,childList:true});
const oldRosterOpen=window.openRosterModal||(typeof openRosterModal==='function'?openRosterModal:null);
if(typeof oldRosterOpen==='function'&&!oldRosterOpen.__v157GlobalLimit){const f=function(){const r=oldRosterOpen.apply(this,arguments);v157RefreshRosterStatuses();return r;};f.__v157GlobalLimit=true;window.openRosterModal=f;try{openRosterModal=f;}catch(_){}}
// Append exact rules to the rulebook and changelog, without replacing historical entries.
const oldRulebook=window.openRulebook||(typeof openRulebook==='function'?openRulebook:null);
if(typeof oldRulebook==='function'&&!oldRulebook.__v157GlobalLimit){const f=function(){const ret=oldRulebook.apply(this,arguments);const content=document.getElementById('rulebook-content');if(content&&!content.querySelector('#v157-rulebook'))content.insertAdjacentHTML('beforeend',`<section id="v157-rulebook"><hr><h3 style="color:#38bdf8">v1.10.58 · 레벨별 소환 제한 및 완만한 U자형 예산</h3><p>• 밴되지 않고 일반 소환이 허용된 Lv.5 몬스터는 각 플레이어가 종별 경기당 1개체씩 소환할 수 있습니다. 상대가 먼저 소환했더라도 내 소환 기회는 남습니다. Lv.6~8은 양측 합산 종별 경기당 1개체만 가능하며, 사망해도 재소환할 수 없습니다. Lv.5 이상은 한 번에 1개체만 가능하고 무리 소환·수량 할인은 없습니다.</p><p>• Lv.9 일반 몬스터는 기존의 일반 소환 잠금 규칙을 유지합니다. 추후 해금되는 경우에도 종별 양측 합산 경기당 1개체 제한을 적용합니다. 대군체 슬라임은 기존 융합 전용 규칙을 따릅니다.</p><p>• 새벽빛 축복사은 자기 턴 시작 시 50% 확률로 상하좌우 인접 아군 중 한 마리를 무작위로 선택해 HP 1 회복을 시도합니다. 대상은 최대 HP인 아군도 될 수 있으며, 그 경우 회복이 낭비되고 추가 자가 회복도 발생하지 않습니다. 인접 아군이 없으면 자신을 회복 대상으로 삼으며, 인접 아군 회복에 성공했을 때만 추가 50% 확률로 자신도 HP 1을 회복합니다.</p></section>`);return ret;};f.__v157GlobalLimit=true;window.openRulebook=f;try{openRulebook=f;}catch(_){}}
const log=document.getElementById('changelog-box');
if(log&&!document.getElementById('v157-changelog')){const d=document.createElement('div');d.id='v157-changelog';d.style.cssText='padding:8px 0 12px;border-bottom:1px solid #334155';d.innerHTML='<b>ver. 1.10.58 · Lv.5+ 경기당 공용 소환 제한 회귀 수정</b><br>• Lv.5 일반 소환 가능 몬스터는 각 플레이어당 종별 경기당 1개체로 변경했습니다. Lv.6~8은 기존대로 양측 합산 종별 경기당 1개체이며, Lv.9 일반 소환 잠금은 유지합니다. Lv.5 이상은 스웜 구성 및 무리 할인 불가입니다.<br>• 소환 선택창, 확인 처리, AI 후보 생성, AI 행동 실행 직전 검사에 동일한 전역 제한을 적용했습니다. UI 표기도 P1/P2 합산 사용량으로 통일했습니다.<br>• 새벽빛 축복사 설명을 실제 동작에 맞춰 수정했습니다. 모든 인접 생존 아군 중 무작위로 선택하며, 최대 HP 대상 선택 시 회복은 낭비되고 추가 자가 회복은 발생하지 않습니다.<br>• 규칙 감사 중 확인된 원인: v1.10.25의 Lv.5/6 예외가 기존 경기당 공용 1회 규칙을 덮어쓰고 있었습니다.';log.insertBefore(d,log.firstChild);}
// Make direct inspection/debug tests possible without exposing state to gameplay code.
window.__v157SummonLimitAudit={version:VERSION,globalUsed:v157GlobalUsed,ownerUsed:v157OwnerUsed,activeCount:v157ActiveCount,activeCountByOwner:v157ActiveCountByOwner,capacity:v157Capacity,canSummon:v157CanSummon,heraldDescription:()=>findMonster('새벽빛 축복사')?.specialAbility||'',getHistory:name=>({p1:v157OwnerUsed(name,1),p2:v157OwnerUsed(name,2),global:v157GlobalUsed(name)})};
document.title='브린홀트의 유희 · v'+VERSION+' · 소환 규칙 및 로스터 점검';
const heading=document.querySelector('h1');if(heading)heading.innerHTML=heading.innerHTML.replace(/1\.10\.\d+/g,VERSION);
const version=document.querySelector('.version');if(version)version.textContent='ver. '+VERSION+' · 경기당 소환 제한·회복 설명 감사';
try{v157RefreshRosterStatuses();}catch(_){}
try{if(typeof updateSummonCountOptions==='function')updateSummonCountOptions();if(typeof updateSummonCostPreview==='function')updateSummonCostPreview();}catch(_){}
window.__v157Audit={version:VERSION,scriptLoaded:true,globalLimitInstalled:!!window.canSummonMore?.__v157GlobalLimit,capacityInstalled:window.v195SummonCapacity===v157Capacity,operatorLabCandidateGuardInstalled:operatorLabBuilderGuardInstalled,heraldDescriptionCorrect:/무작위로 선택/.test(findMonster('새벽빛 축복사')?.specialAbility||''),rosterCount:roster.length};
})();
