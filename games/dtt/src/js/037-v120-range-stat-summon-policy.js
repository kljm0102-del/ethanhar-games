
(function(){
'use strict';
const VERSION='1.10.21';
const levelMultiplier={1:4.0,2:4.0,3:3.7,4:3.5,5:3.4,6:3.32,7:3.25,8:3.22,9:3.24};
window.v120RangeBaseWeight=function(level){return Number(level)<=3?1.0:(Number(level)<=5?1.5:2.0);};
window.v120RangeBudgetCost=function(range,level){const r=Math.max(1,Number(range)||1);return r*window.v120RangeBaseWeight(level)+(r>=3?1:0)+(r>=4?2:0);};
window.v120IsSpellBudgetUnit=function(monster){
  if(!monster)return false;
  return !!monster.isSpellcaster||/아르케니아 견습술사|실반 룬지기|아르케니아 전투술사|실반 달그늘 궁수|아르케니아 잿불술사/.test(String(monster.name||''));
};
// Spellcasters pay no surcharge at range 3 and only +1 at range 4; other units retain the current surcharge.
window.v120SpellRangeBudgetCost=function(range,level){const r=Math.max(1,Number(range)||1);return r*window.v120RangeBaseWeight(level)+(r>=4?1:0);};
window.v120RangeBudgetCostForMonster=function(monster){
  return window.v120IsSpellBudgetUnit(monster)?window.v120SpellRangeBudgetCost(monster.range,monster.level):window.v120RangeBudgetCost(monster.range,monster.level);
};
window.v120SummonTierCost=function(cost,count){return Math.max(0,Number(cost)||0)-(Number(count)>1?1:0);};
window.v120AllowedSummonMethod=function(cost,count,method){
  const m=method==='mini'?'mininet':String(method||'');
  const tier=window.v120SummonTierCost(cost,count);
  if(tier<=2)return m==='instant';
  if(tier<=5)return m==='instant'||m==='mininet';
  if(tier<=7)return m==='mininet'||m==='net';
  return m==='net';
};
window.getMonsterBudgetMultiplier=function(level){return levelMultiplier[Number(level)]||3.0;};
window.getMoveBudgetWeight=function(level){return Number(level)<=2?1.0:(Number(level)===3?1.5:2.0);};
window.getRangeBudgetWeight=function(level){return window.v120RangeBaseWeight(level);};
window.getMonsterBudgetScore=function(monster){
  if(!monster)return 0;
  const l=Number(monster.level)||1,defCost=l>=6?Math.max(0,Number(monster.def||0)-1)*1.5:Number(monster.def||0)*1.5;
  return Number(monster.hp||0)+Number(monster.atk||0)+defCost+(Number(monster.move||1)-1)*window.getMoveBudgetWeight(l)+window.v120RangeBudgetCostForMonster(monster);
};
window.getMonsterBudgetText=function(monster){
  const l=Number(monster?.level)||1,base=window.v120RangeBaseWeight(l),r=Math.max(1,Number(monster?.range)||1),mage=window.v120IsSpellBudgetUnit(monster),extra=mage?(r>=4?1:0):((r>=3?1:0)+(r>=4?2:0));
  return `${window.getMonsterBudgetScore(monster).toFixed(1)} / 목표 ${(l*window.getMonsterBudgetMultiplier(l)).toFixed(1)} (방어×1.5 · 이동×${window.getMoveBudgetWeight(l)} · 사거리 기본×${base}${mage?` · 영창 할증 ${r>=4?'+1':'없음'}`:(extra?` + 할증 ${extra}`:'')})`;
};
// Rebalance direct-summon species from their role/range and special-adjusted stats.
// Spellcasters keep the previous generic-budget ATK/MOV/DEF/RNG allocation; their saved surcharge becomes HP only.
const v120Roster=(typeof MONSTER_TYPES!=='undefined'?MONSTER_TYPES:(window.MONSTER_TYPES||[]));
if(Array.isArray(v120Roster)){
  for(const m of v120Roster){
    if(!m||m.isFusionOnly||m.name==='대군체 슬라임')continue;
    const level=Number(m.level)||1,target=level*(levelMultiplier[level]||3.0),minDef=level>=6?1:0;
    const isMage=window.v120IsSpellBudgetUnit(m);
    m.cost=level;m.move=Math.max(1,Math.round(Number(m.move)||1));m.atk=Math.max(1,Math.round(Number(m.atk)||1));
    const defFloor=isMage?0:minDef;
    m.def=Math.max(defFloor,Math.round(Number(m.def)||0));m.range=Math.max(1,Math.min(4,Math.round(Number(m.range)||1)));
    let finished=false;
    // First compute the v1.10.20 baseline using the normal surcharge, avoiding an unintended ATK buff.
    for(let guard=0;guard<50;guard++){
      const defCost=level>=6?Math.max(0,m.def-minDef)*1.5:m.def*1.5;
      const other=m.atk+defCost+(m.move-1)*window.getMoveBudgetWeight(level)+window.v120RangeBudgetCost(m.range,level);
      const hp=Math.floor(target-other+1e-8);
      if(hp>=1){m.hp=hp;finished=true;break;}
      if(m.move>1)m.move--;
      else if(m.atk>1)m.atk--;
      else if(m.range>1)m.range--;
      else if(m.def>defFloor)m.def--;
      else {m.atk=1;m.hp=1;finished=true;break;}
    }
    if(!finished&&m.hp<1)m.hp=1;
    if(isMage){
      const defCost=level>=6?Math.max(0,m.def-minDef)*1.5:m.def*1.5;
      const other=m.atk+defCost+(m.move-1)*window.getMoveBudgetWeight(level)+window.v120SpellRangeBudgetCost(m.range,level);
      const spellHp=Math.floor(target-other+1e-8);
      if(spellHp>=1)m.hp=spellHp;
    }
    m.maxHp=m.hp;
  }
}

// Explicit UI method choices from the same effective tier used by human and AI validators.
function refreshMethodOptions(){
  const sel=document.getElementById('summon-method-select'),ms=document.getElementById('summon-monster-select'),cs=document.getElementById('summon-count-select');
  if(!sel||!ms||!cs)return;
  const roster=(typeof MONSTER_TYPES!=='undefined'?MONSTER_TYPES:(window.MONSTER_TYPES||[]));const m=roster[Number(ms.value)],count=Number(cs.value||1);if(!m)return;
  const cost=window.calculateSummonCost(m,count),tier=window.v120SummonTierCost(cost,count),old=sel.value;
  let opts;
  if(tier<=2)opts=[['instant','기존 길 위 즉시 소환']];
  else if(tier<=5)opts=[['instant','기존 길 위 즉시 소환'],['mininet','간이 전개도 (개척력 4)']];
  else if(tier<=7)opts=[['mininet','간이 전개도 (개척력 4)'],['net','정식 전개도 (개척력 5)']];
  else opts=[['net','정식 전개도 (개척력 5)']];
  sel.innerHTML=opts.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('');
  if(opts.some(o=>o[0]===old))sel.value=old;
  let player=null;try{player=(typeof currentPlayer!=='undefined'?(Number(currentPlayer)===1?p1:p2):null);}catch(_){}if(!player)player=typeof window.v215Player==='function'?window.v215Player():null;
  for(const o of sel.options)o.disabled=(o.value==='net'&&Number(player?.earth||0)<5)||(o.value==='mininet'&&Number(player?.earth||0)<4);
  if(sel.selectedOptions[0]?.disabled){const first=[...sel.options].find(o=>!o.disabled);if(first)sel.value=first.value;}
}
if(typeof window.updateSummonMethodOptions==='function'){
  const prev=window.updateSummonMethodOptions;
  window.updateSummonMethodOptions=function(){const out=prev.apply(this,arguments);refreshMethodOptions();return out;};
}else window.updateSummonMethodOptions=refreshMethodOptions;
if(typeof window.updateSummonCostPreview==='function'){
  const prev=window.updateSummonCostPreview;
  window.updateSummonCostPreview=function(){const out=prev.apply(this,arguments);refreshMethodOptions();return out;};
}
if(typeof window.updateSummonCountOptions==='function'){
  const prev=window.updateSummonCountOptions;
  window.updateSummonCountOptions=function(){const out=prev.apply(this,arguments);refreshMethodOptions();return out;};
}
// Ensure latest information always wins over older observers which rewrote accuracy to 60%.
function fixCopy(root){if(!root)return;const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);for(const n of nodes){if(n.nodeValue&&n.nodeValue.includes('명중률 75%'))n.nodeValue=n.nodeValue.replace(/명중률\s*60%/g,'명중률 75%');}}
function correctLiveRulebook(){const body=document.getElementById('rulebook-content');if(!body)return;const sec=body.querySelector('#v119-current-rules');if(sec){sec.innerHTML='<hr><h3 style="color:#fde68a">현재 규칙 · v1.10.26</h3><p>• 보드 좌표는 A1~H10입니다. 시작 길은 P2의 D2·E2, P1의 D9·E9에 각 2칸씩 있습니다.</p><p>• 간이 전개도는 4칸/개척력 4개, 정식 전개도는 6칸/개척력 5개입니다. 전개도의 모든 칸은 빈칸이어야 하며 기존 아군 길을 재사용할 수 없습니다.</p><p>• 방식 계산용 소환 비용 1~2는 기존 길 즉시 소환, 3~5는 기존 길 또는 간이 전개도, 6~7은 간이 또는 정식 전개도, 8 이상은 정식 전개도입니다. 2마리 이상 무리 소환은 방식 계산에서만 실제 비용보다 1 낮은 구간을 적용하며 실제 소비 별은 그대로입니다.</p><p>• 장거리 공격 기본 명중률은 75%입니다. 사거리 1 및 이동하지 않은 상태의 인접 공격은 100% 조건을 유지합니다. 영창은 각 대상 칸에 독립적으로 판정하며, 해당 거리의 명중률에 75% 계수를 적용합니다.</p><p>• 예산 점수 = HP + ATK + 방어 비용 + 이동 비용 + 사거리 비용. 방어 비용은 Lv.1~5에서 DEF×1.5, Lv.6 이상은 max(0, DEF−1)×1.5. 이동 비용은 (MOV−1)×이동 가중치(Lv.1~2 ×1, Lv.3 ×1.5, Lv.4 이상 ×2). 일반 유닛 사거리 비용은 기본 RNG 가중치(Lv.1~3 ×1, Lv.4~5 ×1.5, Lv.6 이상 ×2)에 RNG 3부터 +1, RNG 4부터 추가 +2를 더합니다. 영창 몬스터는 사거리 3까지 할증이 없고 사거리 4에서만 +1을 더하며, 절약된 점수는 공격력이 아닌 HP에 반영합니다.</p><p>• 길 생성/파괴 비용과 자원 교환 규칙은 기존과 같습니다. AI는 합법적인 소환, 유효 전진, 본진 방어를 우선 검토합니다.</p>'}}
window.v120HitChance=function(unit,distance,targetType=''){const range=Math.max(1,Number(unit?.range||1));if(range<=1)return 1;if(Number(distance)===1&&!unit.hasMovedThisTurn)return 1;return .75;};
if(typeof window.v196HitChance==='function')window.v196HitChance=window.v120HitChance;
if(typeof window.v196HitDescription==='function')window.v196HitDescription=function(unit,distance,targetType=''){const p=window.v120HitChance(unit,distance,targetType);return p>=1?'명중 100%':`명중 ${(p*100).toFixed(0)}% (빗나감 ${((1-p)*100).toFixed(0)}%)`;};
document.title='브린홀트의 유희 · v'+VERSION+' OPERATOR';
const badge=document.querySelector('.version');if(badge)badge.textContent='ver. '+VERSION+' OPERATOR';
const h1=document.querySelector('h1');if(h1)h1.innerHTML=h1.innerHTML.replace(/1\.10\.\d+/g,'1.10.21');
const changelog=document.getElementById('changelog-box');if(changelog&&!document.getElementById('v120-changelog-entry')){const entry=document.createElement('div');entry.id='v120-changelog-entry';entry.style.cssText='padding:8px 0 12px;border-bottom:1px solid #334155';entry.innerHTML='<b>ver. 1.10.20 · 사거리 예산 재조정·소환 방식 구간 개편</b><br>• 사거리 기본 가중치를 Lv.1~3 ×1, Lv.4~5 ×1.5, Lv.6 이상 ×2로 유지하고, RNG 3부터 +1, RNG 4부터 추가 +2를 예산 비용에 반영했습니다. 직접 소환 가능한 몬스터의 스탯을 새 예산식으로 재조정했습니다.<br>• 장거리 기본 명중률을 이전 기준 75%로 복구했습니다. 사거리 1 및 이동하지 않은 인접 공격의 100% 예외는 유지합니다. 영창은 대상 칸별 75% 계수를 유지합니다.<br>• 소환 방식 등급을 변경했습니다: 비용 1~2 기존 길, 3~5 기존 길/간이 전개도, 6~7 간이/정식 전개도, 8 이상 정식 전개도. 2마리 이상 무리는 방식 계산에서만 실제 비용보다 1 낮은 구간을 적용하며 실제 소모 별은 바뀌지 않습니다. UI·확인 검사·AI 후보 생성을 같은 규칙에 맞췄습니다.';changelog.insertBefore(entry,changelog.firstChild);}
fixCopy(document.body);
// Keep the visible-term observer active so dynamically appended game text retains Korean terminology.
if(typeof window.v215RefreshSummonMethodOptions==='function'){try{window.v215RefreshSummonMethodOptions();}catch(_){}}
setTimeout(()=>{try{refreshMethodOptions();correctLiveRulebook();fixCopy(document.body);}catch(_){}},0);
if(typeof window.openRulebook==='function'){const prev=window.openRulebook;window.openRulebook=function(){const out=prev.apply(this,arguments);setTimeout(correctLiveRulebook,0);return out;};}
})();
