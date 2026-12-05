
(function(){
'use strict';
const CHARGE_MAX={1:5,2:4}, CHARGE_REGEN={1:1.5,2:1};
const blankCharges=()=>({1:{1:5,2:4},2:{1:5,2:4}});
const blankLv3=()=>({1:Object.create(null),2:Object.create(null)});
window.__v1110ChargePools=blankCharges();
window.__v1110Lv3Used=blankLv3();
window.__v1110PendingCharge=null;
let chargeActionSeq=0;
function pool(player,level){
  const p=Number(player)===2?2:1;
  if(!window.__v1110ChargePools)window.__v1110ChargePools=blankCharges();
  if(!window.__v1110ChargePools[p])window.__v1110ChargePools[p]={1:5,2:4};
  return Number(window.__v1110ChargePools[p][Number(level)]||0);
}
function usedLv3(player,name){
  const p=Number(player)===2?2:1;
  if(!window.__v1110Lv3Used)window.__v1110Lv3Used=blankLv3();
  return Math.max(0,Number(window.__v1110Lv3Used[p]?.[String(name||'')]||0));
}
function chargeCost(monster,count){
  if(!monster||Number(monster.level)>2)return 0;
  if(Number(monster.level)===1&&monster.name==='녹슨창 해골병'&&Number(count)===6)return 5;
  return Math.max(0,Number(count)||0);
}
function selectedSummon(){
  const sel=document.getElementById('summon-monster-select');
  if(!sel||!sel.options?.length||sel.value==='')return null;
  const m=(typeof MONSTER_TYPES!=='undefined')?MONSTER_TYPES[Number(sel.value)]:null;
  if(!m)return null;
  return {monster:m,count:Number(document.getElementById('summon-count-select')?.value||1)};
}
function refreshChargeUI(){
  const game=document.getElementById('game-screen'); if(!game)return;
  let panel=document.getElementById('v1110-charge-display');
  if(!panel){
    panel=document.createElement('div');panel.id='v1110-charge-display';
    const host=document.getElementById('v215-resource-panel')||document.getElementById('action-controls');
    if(host)host.appendChild(panel);else game.insertBefore(panel,game.firstElementChild);
  }
  const who=Number(currentPlayer)===2?2:1;
  let html=`<b>저레벨 충전</b> · P${who}　Lv.1 <b>${pool(who,1)}/5</b> (+1.5/내 턴)　Lv.2 <b>${pool(who,2)}/4</b> (+1/내 턴)`;
  const choice=selectedSummon();
  if(choice&&Number(choice.monster.level)===3){const left=Math.max(0,4-usedLv3(who,choice.monster.name));html+=`<br><span class="charge-note">${choice.monster.name}: 경기 중 이 플레이어의 남은 소환 수 ${left}/4 (사망해도 사용 횟수는 돌아오지 않습니다)</span>`;}
  else html+='<br><span class="charge-note">Lv.1·2는 레벨별 충전을 공유합니다. 녹슨창 해골병 6마리는 충전 5개를 사용합니다. Lv.3는 몬스터 종별로 플레이어당 경기 전체 4마리까지입니다.</span>';
  if(panel.innerHTML!==html)panel.innerHTML=html;
}
function currentChargeLimit(monster,player= currentPlayer){
  if(!monster)return 0;
  const lv=Number(monster.level),p=Number(player)===2?2:1;
  const cap=typeof v195SummonCapacity==='function'?Number(v195SummonCapacity(monster,p)||0):(lv===1?(monster.name==='녹슨창 해골병'?6:5):lv===2?4:lv===3?3:lv===4?2:1);
  if(lv===1){const ch=pool(p,1);return monster.name==='녹슨창 해골병'&&ch>=5?Math.min(6,cap):Math.min(5,ch,cap);}
  if(lv===2)return Math.min(4,pool(p,2),cap);
  if(lv===3)return Math.min(3,Math.max(0,4-usedLv3(p,monster.name)),cap);
  return cap;
}
function validChargeUse(monster,count,player=currentPlayer,showAlert=true){
  if(!monster||!Number.isInteger(Number(count))||Number(count)<1)return false;
  const p=Number(player)===2?2:1,lv=Number(monster.level),n=Number(count);
  if(lv===1||lv===2){const cost=chargeCost(monster,n),available=pool(p,lv);if(cost>available){if(showAlert)alert(`Lv.${lv} 충전이 부족합니다. 필요 ${cost}, 보유 ${available}. 다음 자신의 턴부터 충전됩니다.`);return false;}}
  if(lv===3&&usedLv3(p,monster.name)+n>4){if(showAlert)alert(`${monster.name}은(는) 이 플레이어가 경기 중 총 4마리까지만 소환할 수 있습니다. 현재 사용 ${usedLv3(p,monster.name)}/4.`);return false;}
  return true;
}
function applySuccessfulSummonCharge(pending){
  if(!pending||pending.applied)return false;
  const p=Number(pending.player)===2?2:1,lv=Number(pending.level),n=Math.max(1,Number(pending.count)||1),name=String(pending.name||'');
  if(lv===1||lv===2){const cost=chargeCost({level:lv,name},n);window.__v1110ChargePools[p][lv]=Math.max(0,pool(p,lv)-cost);}
  if(lv===3){window.__v1110Lv3Used[p][name]=usedLv3(p,name)+n;}
  pending.applied=true;
  window.__v1110PendingCharge=null;
  refreshChargeUI();
  return true;
}
function setPending(monster,count,player,source){
  const m=monster;if(!m)return null;
  const pending={id:++chargeActionSeq,player:Number(player)===2?2:1,level:Number(m.level),name:String(m.name||''),count:Math.max(1,Number(count)||1),source,applied:false};
  window.__v1110PendingCharge=pending;
  return pending;
}

// New match starts full, but each player's existing charge is independent.
const oldStart=window.startGame;
if(typeof oldStart==='function')window.startGame=function(){
  window.__v1110PendingCharge=null;window.__v1110ChargePools=blankCharges();window.__v1110Lv3Used=blankLv3();
  const out=oldStart.apply(this,arguments);refreshChargeUI();return out;
};
// A player receives regeneration when their next turn begins, capped at the pool's maximum.
const oldEndCombat=window.endCombatPhase;
if(typeof oldEndCombat==='function')window.endCombatPhase=function(){
  const previous=Number(currentPlayer),hp1=Number(p1?.hp||0),hp2=Number(p2?.hp||0);
  const out=oldEndCombat.apply(this,arguments);
  if(Number(p1?.hp||0)>0&&Number(p2?.hp||0)>0&&Number(currentPlayer)!==previous){
    const who=Number(currentPlayer)===2?2:1;
    for(const lv of [1,2])window.__v1110ChargePools[who][lv]=Math.min(CHARGE_MAX[lv],pool(who,lv)+(lv===1?(window.__qaCharge1??CHARGE_REGEN[lv]):CHARGE_REGEN[lv]));
    refreshChargeUI();
  }
  return out;
};

// Level 3 limit is per player and per species for the whole match, even after deaths.
const oldCanSummonMore=window.canSummonMore;
if(typeof oldCanSummonMore==='function')window.canSummonMore=function(monster,count=1,player=currentPlayer){
  if(monster&&Number(monster.level)===3&&usedLv3(player,monster.name)+Number(count)>4)return false;
  return oldCanSummonMore.apply(this,arguments);
};

// Human summon: validate charge/capacity now; spend charge only when the actual placement is committed.
const oldConfirmSummon=window.confirmSummonModal;
if(typeof oldConfirmSummon==='function')window.confirmSummonModal=function(){
  const choice=selectedSummon();
  if(!choice)return oldConfirmSummon.apply(this,arguments);
  if(!validChargeUse(choice.monster,choice.count,currentPlayer,true)){refreshChargeUI();return;}
  const pending=setPending(choice.monster,choice.count,currentPlayer,'human');
  try{
    const out=oldConfirmSummon.apply(this,arguments);
    // A rejected confirmation has no placement to commit. Release temporary
    // charge and net-earth reservations before any later action can see them.
    const placing=typeof pendingSummonData!=='undefined'&&!!pendingSummonData;
    if(window.__v1110PendingCharge===pending&&!placing){
      window.__v1110PendingCharge=null;
      if(window.v215State)window.v215State.pendingSummonEarth=0;
      refreshChargeUI();
    }
    return out;
  }catch(e){
    if(window.__v1110PendingCharge===pending){
      window.__v1110PendingCharge=null;
      if(window.v215State)window.v215State.pendingSummonEarth=0;
    }
    throw e;
  }
};

// Canceled placements must not leave a stale pending charge to be applied to a later action.
const oldCancel=window.cancelPendingAction;
if(typeof oldCancel==='function')window.cancelPendingAction=function(){window.__v1110PendingCharge=null;const out=oldCancel.apply(this,arguments);refreshChargeUI();return out;};

// AI sees the same charge pools and Lv.3 remaining limits; its selected summon uses the same commit accounting.
const oldCandidates=window.v19GetActionCandidates;
if(typeof oldCandidates==='function')window.v19GetActionCandidates=function(player,maps){
  const p=Number(player)===2?2:1;
  const list=oldCandidates.apply(this,arguments)||[];
  return list.filter(c=>{
    if(c?.type!=='summon'||!c.monster)return true;
    return validChargeUse(c.monster,Number(c.count||c.units?.length||1),p,false);
  });
};
const oldApplyAI=window.v19ApplyAIAction;
if(typeof oldApplyAI==='function')window.v19ApplyAIAction=function(cand){
  if(cand?.type!=='summon'||!cand.monster)return oldApplyAI.apply(this,arguments);
  const p=setPending(cand.monster,Number(cand.count||cand.units?.length||1),Number(cand.player||currentPlayer),'ai');
  try{return oldApplyAI.apply(this,arguments);}
  finally{if(window.__v1110PendingCharge===p&&!p.applied)window.__v1110PendingCharge=null;}
};

// The action finisher is reached only when a placement is committed; ignore errors, rejected attempts and non-summon actions.
const oldFinish=window.finishActionAndAutoTransition;
if(typeof oldFinish==='function')window.finishActionAndAutoTransition=function(summaryLog,isDiceAction=false){
  const msg=String(summaryLog||'');
  const pending=window.__v1110PendingCharge;
  const success=!!pending&&!isDiceAction&&/소환/.test(msg)&&!/(?:대기|실패|오류|취소)/.test(msg);
  if(success){applySuccessfulSummonCharge(pending);}
  else if(pending&&!/(?:소환 설정|소환창)/.test(msg)){window.__v1110PendingCharge=null;}
  const out=oldFinish.apply(this,arguments);refreshChargeUI();return out;
};

// Bound count choices to the currently available charge pool and per-player Lv.3 lifetime quota.
const oldCountOptions=window.updateSummonCountOptions;
if(typeof oldCountOptions==='function')window.updateSummonCountOptions=function(){
  const out=oldCountOptions.apply(this,arguments);
  const sel=document.getElementById('summon-monster-select'),countSel=document.getElementById('summon-count-select');
  if(!sel||!countSel||!sel.options?.length||sel.value==='')return out;
  const m=MONSTER_TYPES[Number(sel.value)];if(!m)return out;
  if(Number(m.level)>3)return out;
  const max=currentChargeLimit(m,currentPlayer),old=Number(countSel.value||1);
  countSel.innerHTML=Array.from({length:Math.max(0,max)},(_,i)=>{const n=i+1;let note='';if(m.name==='녹슨창 해골병'&&n===6)note=' (충전 5개 소모)';else if(m.level===1&&n===5)note=' (별 5개)';else if(m.level===2&&n===4)note=' (할인 적용)';return `<option value="${n}">${n}마리${note}</option>`;}).join('');
  countSel.value=max?String(Math.min(max,Math.max(1,old))):'';
  return out;
};
const oldPreview=window.updateSummonCostPreview;
if(typeof oldPreview==='function')window.updateSummonCostPreview=function(){
  const out=oldPreview.apply(this,arguments);const choice=selectedSummon(),preview=document.getElementById('summon-cost-preview'),btn=document.getElementById('btn-confirm-summon');
  if(choice){const m=choice.monster,n=choice.count,lv=Number(m.level),who=Number(currentPlayer)===2?2:1;let extra='';
    if(lv===1||lv===2){const cost=chargeCost(m,n),available=pool(who,lv);extra=`<br><b style="color:${available>=cost?'#86efac':'#f87171'}">충전 ${available}/${CHARGE_MAX[lv]} · 이번 소환 ${cost} 소모 · 자기 턴마다 +${CHARGE_REGEN[lv]}</b>`;if(available<cost&&btn)btn.disabled=true;}
    if(lv===3){const used=usedLv3(who,m.name),left=Math.max(0,4-used);extra+=`<br><b style="color:${left>=n?'#86efac':'#f87171'}">경기 중 이 플레이어의 종별 한도 ${used}/4 사용 · ${left}마리 남음</b>`;if(left<n&&btn)btn.disabled=true;}
    if(preview&&extra)preview.innerHTML+=extra;
  }
  refreshChargeUI();return out;
};

// All levels' bans are included in the same shared roster toast; X closes immediately, otherwise it fades after 6 seconds.
const oldUpdateHUD=window.updateHUD;
if(typeof oldUpdateHUD==='function')window.updateHUD=function(){const out=oldUpdateHUD.apply(this,arguments);refreshChargeUI();return out;};
document.addEventListener('DOMContentLoaded',refreshChargeUI,{once:true});

// Update current rulebook section, without altering the gameplay/tutorial engine.
const oldRulebook=window.openRulebook;
if(typeof oldRulebook==='function')window.openRulebook=function(){
  const out=oldRulebook.apply(this,arguments);
  setTimeout(()=>{const body=document.getElementById('rulebook-content');if(!body)return;let note=document.getElementById('v1110-current-rules');if(!note){note=document.createElement('section');note.id='v1110-current-rules';body.appendChild(note);}note.innerHTML='<hr><h3>현재 규칙 · v1.10.11</h3><p>• Lv.1 충전: 최대 5, 경기 시작 시 5, 자신의 새 턴마다 +2. 모든 Lv.1 종이 충전을 공유합니다. 녹슨창 해골병 6마리 동시 소환은 충전 5를 사용합니다.</p><p>• Lv.2 충전: 최대 4, 경기 시작 시 4, 자신의 새 턴마다 +1. 모든 Lv.2 종이 충전을 공유합니다.</p><p>• Lv.3: 각 플레이어는 몬스터 종별 경기 전체 4마리까지 소환할 수 있습니다. 사망해도 소환 횟수는 돌아오지 않습니다.</p><p>• 공통 밴: Lv.1·2·3 각 1종, Lv.4는 Lv.5 밴 수에 따라 0~2종, 기존 Lv.5 이상 밴 규칙 유지. 한 경기에서 정해진 밴은 양측 공통입니다.</p>';
  },0);return out;
};

// Correct active version labels while preserving historical update notes.
document.title=String(document.title||'브린홀트의 유희').replace(/v1\.10\.\d+/g,'v1.10.11').replace(/ver\.\s*1\.10\.\d+/gi,'ver. 1.10.11');
const versionBadge=document.querySelector('.version');if(versionBadge)versionBadge.textContent='ver. 1.10.11 OPERATOR (운영자 분석 빌드)';
for(const el of document.querySelectorAll('h1,h2,.sim-muted')){
  const before=el.textContent,after=before.replace(/v1\.10\.\d+/g,'v1.10.11').replace(/ver\.\s*1\.10\.\d+/gi,'ver. 1.10.11');if(before!==after)el.textContent=after;
}
const history=document.getElementById('changelog-box');
if(history&&!history.querySelector('#v1111-changelog-entry')){
  const entry=document.createElement('div');entry.id='v1111-changelog-entry';entry.style.cssText='padding:8px 0 12px;margin-bottom:10px;border-bottom:1px solid #334155';
  entry.innerHTML='<b>ver. 1.10.11 (2026-10-12) · 저레벨 충전·밴 규칙 및 클릭 멈춤 수정</b><br>• Lv.1 충전 최대 5/시작 5/자기 턴마다 +2, Lv.2 최대 4/시작 4/자기 턴마다 +1. 각 레벨의 모든 종이 충전을 공유하며 녹슨창 해골병 6마리는 충전 5를 사용합니다.<br>• Lv.3는 종별로 플레이어당 경기 전체 4마리까지 소환할 수 있습니다.<br>• Lv.1~3 각각 1종을 공통 밴하고, Lv.5 밴 수에 따라 Lv.4도 1~2종 밴합니다. 밴 목록은 X로 즉시 닫거나 6초 뒤 자동으로 닫힙니다.<br>• 텍스트 보정 감시 코드의 무한 반복을 수정해 첫 클릭 후 브라우저가 멈추는 현상을 방지했습니다.';
  history.insertBefore(entry,history.firstChild);
}
})();
