
(function(){
'use strict';
const VERSION='1.10.25';
const roster=(typeof MONSTER_TYPES!=='undefined'?MONSTER_TYPES:(window.MONSTER_TYPES||[]));
const byName=name=>roster.find(m=>m&&m.name===name);
const isLockedLevel9=m=>!!m&&Number(m.level)===9&&!m.isFusionOnly&&m.name!=='대군체 슬라임';
const isBanned=m=>!!m&&(window.__v214BannedNames||[]).includes(m.name);
// Hard lock ordinary level-9 units at capacity and cost layers. Fusion-created King Slime is intentionally exempt.
const oldCap=typeof v195SummonCapacity==='function'?v195SummonCapacity:(window.v195SummonCapacity||null);
const capV124=function(monster,player=(typeof currentPlayer!=='undefined'?currentPlayer:1)){
 if(!monster||(Number(player)!==1&&Number(player)!==2)||isLockedLevel9(monster)||isBanned(monster))return 0;
 // v1.10.25 incorrectly made Lv.5/Lv.6 reusable each turn. Preserve the prior
 // game-wide per-species history limit instead; the final v1.10.57 guard covers Lv.5-Lv.9.
 return oldCap?oldCap.apply(this,arguments):0;
};
try{v195SummonCapacity=capV124;}catch(_){}window.v195SummonCapacity=capV124;
const oldCost=typeof calculateSummonCost==='function'?calculateSummonCost:(window.calculateSummonCost||null);
const costV124=function(monster,count){if(isLockedLevel9(monster))return Infinity;return oldCost?oldCost.apply(this,arguments):Infinity;};
try{calculateSummonCost=costV124;}catch(_){}window.calculateSummonCost=costV124;
// Existing capacity-based helpers now permit repeated level-5/6 purchases and return false for locked lvl-9.
const oldMore=typeof canSummonMore==='function'?canSummonMore:(window.canSummonMore||null);
const moreV124=function(monster,count=1,player=(typeof currentPlayer!=='undefined'?currentPlayer:1)){
 const n=Number(count);if(!monster||!Number.isInteger(n)||n<1||n>3||isLockedLevel9(monster)||isBanned(monster))return false;
 if((Number(monster.level)===5||Number(monster.level)===6))return n===1&&capV124(monster,player)>=1;
 return oldMore?oldMore.apply(this,arguments):capV124(monster,player)>=n;
};
try{canSummonMore=moreV124;}catch(_){}window.canSummonMore=moreV124;
const oldHas=typeof hasBeenSummoned==='function'?hasBeenSummoned:(window.hasBeenSummoned||null);
const hasV124=function(monster,player=(typeof currentPlayer!=='undefined'?currentPlayer:1)){
 if(!monster||isLockedLevel9(monster)||isBanned(monster))return true;
 if(Number(monster.level)===5||Number(monster.level)===6)return false;
 return oldHas?oldHas.apply(this,arguments):capV124(monster,player)<=0;
};
try{hasBeenSummoned=hasV124;}catch(_){}window.hasBeenSummoned=hasV124;
// Human-facing confirmation is guarded separately, even if a caller re-enables a disabled option.
const oldConfirm=typeof confirmSummonModal==='function'?confirmSummonModal:(window.confirmSummonModal||null);
const confirmV124=function(){
 const sel=document.getElementById('summon-monster-select');const m=sel&&roster[Number(sel.value)];
 if(isLockedLevel9(m)){alert(`${m.name}은(는) 아직 일반 소환 조건이 없어 소환할 수 없습니다. 대군체 슬라임 융합 외의 Lv.9 소환은 잠겨 있습니다.`);return false;}
 if(isBanned(m)){alert(`${m.name}은(는) 이번 판 밴 대상이라 양측 모두 소환할 수 없습니다.`);return false;}
 return oldConfirm?oldConfirm.apply(this,arguments):false;
};
try{confirmSummonModal=confirmV124;}catch(_){}window.confirmSummonModal=confirmV124;
// Legacy/AI option lists are also filtered; direct execution cannot bypass the level-9 lock.
const oldOptions=typeof getLegalSummonOptions==='function'?getLegalSummonOptions:(window.getLegalSummonOptions||null);
if(oldOptions){const optionsV124=function(player,stars){return oldOptions.apply(this,arguments).filter(o=>!isLockedLevel9(o?.monster)&&!isBanned(o?.monster));};try{getLegalSummonOptions=optionsV124;}catch(_){}window.getLegalSummonOptions=optionsV124;}
const oldCandidates=typeof v19GetActionCandidates==='function'?v19GetActionCandidates:(window.v19GetActionCandidates||null);
if(oldCandidates){const candidatesV124=function(player,threatMaps){return oldCandidates.apply(this,arguments).filter(c=>!(c?.type==='summon'&&(isLockedLevel9(c.monster)||isBanned(c.monster))));};try{v19GetActionCandidates=candidatesV124;}catch(_){}window.v19GetActionCandidates=candidatesV124;}
const oldApply=typeof v19ApplyAIAction==='function'?v19ApplyAIAction:(window.v19ApplyAIAction||null);
if(oldApply){const applyV124=function(cand){if(cand?.type==='summon'&&(isLockedLevel9(cand.monster)||isBanned(cand.monster))){if(typeof logMessage==='function')logMessage(`🔒 ${cand.monster.name}은(는) 소환 조건 미정으로 현재 AI 소환이 차단되었습니다.`,Number(cand.player||2));return false;}return oldApply.apply(this,arguments);};try{v19ApplyAIAction=applyV124;}catch(_){}window.v19ApplyAIAction=applyV124;}
// Finalize the names/spec details that are represented on both template cards and spawned units.
const guardian=byName('실반 고룡 방패기사');if(guardian){guardian.atk=2;guardian.def=2;guardian.move=2;guardian.range=1;guardian.coldImmune=false;guardian.traitBudgetCost=6.25;guardian.traitBudgetCredit=0;guardian.specialAbility='고룡의 호위: 상하좌우로 인접한 아군이 받는 직접 몬스터 공격의 방어 계산 후 피해를 절반씩 분담합니다. 홀수 피해의 남는 1점은 방패기사가 받으며, 배분 후 각자의 별도 피해 감소 효과는 따로 적용됩니다. 독·고립·화상·연쇄·반사 등 지속/특수 피해는 분담하지 않습니다. 횟수 제한 없음.';}
const dog=byName('들개 무리궁수');if(dog)dog.specialAbility='무리 사냥: 같은 칸의 들개 무리궁수가 정확히 4마리일 때만, 네 개체가 함께하는 몬스터 공격에서 각 개체의 ATK가 +1 됩니다. 1~3마리일 때는 보너스가 없습니다.';
const bear=byName('실반 무쇠곰');if(bear)bear.specialAbility='격노: 피해를 받아 처음으로 HP가 최대 HP의 절반 이하에 도달하면 ATK +1 · MOV +1을 영구 획득합니다. 이후 회복해도 유지되며, 다시 절반 이하로 내려가도 재발동하지 않습니다.';
// All visible uses of the resource pair are normalized; internals still use the stable earth property.
function normalizeResourceText(root){if(!root)return;const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode()){const n=walker.currentNode;if(!n.parentElement?.closest('script,style,textarea,code'))nodes.push(n);}for(const n of nodes)if(n.nodeValue&&n.nodeValue.includes('지형력'))n.nodeValue=n.nodeValue.replace(/지형력/g,'개척력').replace(/개척력가/g,'개척력이').replace(/개척력를/g,'개척력을').replace(/개척력는/g,'개척력은');if(root.nodeType===1){for(const el of [root,...root.querySelectorAll('*')])for(const a of ['title','aria-label','placeholder'])if(el.hasAttribute?.(a)&&el.getAttribute(a).includes('지형력'))el.setAttribute(a,el.getAttribute(a).replace(/지형력/g,'개척력'));}}
normalizeResourceText(document.body);
const resObserver=new MutationObserver(records=>{for(const r of records){if(r.type==='characterData'&&r.target.nodeValue?.includes('지형력')&&!r.target.parentElement?.closest('script,style,textarea,code'))r.target.nodeValue=r.target.nodeValue.replace(/지형력/g,'개척력').replace(/개척력가/g,'개척력이').replace(/개척력를/g,'개척력을').replace(/개척력는/g,'개척력은');for(const n of r.addedNodes||[])if(n.nodeType===Node.ELEMENT_NODE)normalizeResourceText(n);else if(n.nodeType===Node.TEXT_NODE&&n.nodeValue?.includes('지형력'))n.nodeValue=n.nodeValue.replace(/지형력/g,'개척력');}});if(document.body)resObserver.observe(document.body,{subtree:true,childList:true,characterData:true});
// Replace the stale v1.10.23 rulebook paragraph with current resource/summoning/guardian rules.
const oldRules=typeof window.openRulebook==='function'?window.openRulebook:(typeof openRulebook==='function'?openRulebook:null);
if(oldRules){const rulesV124=function(){const out=oldRules.apply(this,arguments);const content=document.getElementById('rulebook-content');if(content){content.querySelector('#v123-rulebook')?.remove();content.querySelector('#v124-rulebook')?.remove();content.insertAdjacentHTML('beforeend',`<section id="v124-rulebook"><hr><h3 style="color:#38bdf8">v1.10.25 · 자원 명칭·특옵 비용·수호자 보완</h3><p>• 자원 명칭: 소환력은 몬스터 소환에, 개척력은 길 생성·전개도·길 파괴에 사용합니다. 개척력은 지형을 확장·정리하는 자원이라는 의미이며 내부 자원 코드는 호환성을 위해 유지합니다.</p><p>• Lv.4는 경기당 누적 최대 3마리, Lv.5·6은 다음 자기 턴에도 같은 몬스터를 다시 소환할 수 있습니다. 한 번의 자원 사용 행동에서는 각 1마리씩 소환하며, 턴당 행동 제한·자원·배치 유효성은 유지됩니다. Lv.7·8은 종별 경기당 1마리 제한을 유지합니다.</p><p>• Lv.9 일반 몬스터는 일반 소환과 AI 후보에서 잠겨 있습니다. 별 8개와 본진 피격 보너스를 합쳐도 소환되지 않습니다. 대군체 슬라임은 기존 융합 조건으로만 생성할 수 있습니다. 나머지 Lv.9의 조건은 추후 설계합니다.</p><p>• 들개 무리궁수는 같은 칸에 정확히 4마리 있을 때 각 개체의 몬스터 공격 ATK +1을 받습니다. 1~3마리면 발동하지 않습니다.</p><p>• 실반 무쇠곰은 HP가 처음 절반 이하가 되는 피해를 받으면 ATK +1, MOV +1을 영구 획득합니다. 회복 이후 다시 내려가도 재발동하지 않습니다.</p><p>• 실반 고룡 방패기사는 냉기 둔화 면역이 없습니다. ATK 2 / DEF 2 / MOV 2 / RNG 1로 공격력을 낮춰 HP를 확보했습니다. 상하좌우 인접 아군이 받는 직접 몬스터 공격의 방어 계산 후 피해를 절반 분담하며 홀수 잔여 1점은 방패기사가 받습니다. 분담 배분 후 각자의 개별 피해 감소 효과는 따로 적용하고, 독·고립·화상·연쇄·반사 등은 분담하지 않습니다. 공격 전 안내와 실제 분담 로그를 표시합니다.</p><p>• 특옵 비용 가중치: Lv.1–2 ×0.75, Lv.3 ×0.80, Lv.4 ×0.90, Lv.5 ×1.00, Lv.6 ×1.10, Lv.7 ×1.20, Lv.8 ×1.30. Lv.9 일반 몬스터는 소환 잠금 상태이며, 현재 표시는 조건 설계 전 참고값입니다. 소환 해금 전 최종 비용·능력은 반드시 재검토합니다.</p></section>`);}return out;};try{openRulebook=rulesV124;}catch(_){}window.openRulebook=rulesV124;}
// Ensure version/banner always reports the current version even when older wrappers run later.
document.title='브린홀트의 유희 · v'+VERSION+' OPERATOR';const heading=document.querySelector('h1');if(heading)heading.innerHTML=heading.innerHTML.replace(/1\.10\.\d+/g,VERSION);const ver=document.querySelector('.version');if(ver)ver.textContent='ver. '+VERSION+' OPERATOR';
const oldVersionLog=document.getElementById('v123-changelog-entry');if(oldVersionLog){oldVersionLog.id='v124-changelog-entry';oldVersionLog.innerHTML='<b>ver. 1.10.25 · 특옵 비용 재검토·방패기사·소환 잠금 보완</b><br>• 사용자 표시 자원명은 소환력/개척력으로 정리했습니다.<br>• Lv.9 일반 몬스터는 일반 소환·AI 후보·무작위 밴에서 잠금 유지, 대군체 슬라임 융합만 예외입니다. Lv.9 스탯은 잠금 상태의 참고용 예산으로만 표시합니다.<br>• 들개 무리궁수는 같은 칸 정확히 4마리일 때만 각 개체 ATK +1입니다.<br>• 실반 고룡 방패기사는 냉기 면역을 제거하고 ATK 2 / DEF 2 / MOV 2로 조정해 체력을 늘렸습니다. 인접 아군과 직접 몬스터 공격 피해를 분담합니다.<br>• 실반 무쇠곰의 격노는 HP 절반 이하에 처음 도달할 때만 발동하고 회복 후에도 재발동하지 않습니다.<br>• 불사조 서약기사 부활 특옵 비용을 5점으로 재설정했습니다. 비용 7점은 최대 HP를 지나치게 줄여 부활 능력 자체까지 약화시키므로 채택하지 않았습니다.<br>• 기습·지휘·추가 공격·공성·영창 능력의 비용 상쇄를 정리하고 레벨별 가중치를 적용해 스탯을 재산정했습니다.';}
// Recompute displayed board tooltips after the balance changes and publish an explicit audit object.
window.__v124RosterAudit=roster.map(m=>{const base=Math.max(0,Number(m.traitBudgetCost||0)-Number(m.traitBudgetCredit||0)),weight=typeof window.__v123TraitWeight==='function'?window.__v123TraitWeight(m.level):1,tax=base*weight,stat=typeof window.__v123StatScore==='function'?window.__v123StatScore(m):Number(window.getMonsterBudgetScore?.(m)||0),target=typeof window.__v123TargetScore==='function'?window.__v123TargetScore(m):Number(m.level||1)*(Number(({1:4,2:4,3:3.7,4:3.5,5:3.4,6:3.3,7:3.2,8:3.1,9:3})[Number(m.level)])||3);return {name:m.name,level:Number(m.level),hp:Number(m.hp),atk:Number(m.atk),def:Number(m.def),move:Number(m.move),range:Number(m.range),traitBudgetCost:Number(m.traitBudgetCost||0),traitBudgetCredit:Number(m.traitBudgetCredit||0),traitNet:base,traitWeight:weight,weightedTraitCost:tax,score:stat+tax,target,locked:isLockedLevel9(m),fusionOnly:!!m.isFusionOnly};});
window.__v124Locks={ordinaryLevel9Locked:true,kingSlimeFusionOnly:true,repeatableLevels:[4,5,6],repeatablePerTurnCount:{5:1,6:1},resourceNames:{summonPower:'소환력',terrainPower:'개척력'}};window.__v125BalanceReview={budgetWeights:{1:.75,2:.75,3:.8,4:.9,5:1,6:1.1,7:1.2,8:1.3,9:0},level9StatsAreReferenceOnly:true,notes:'Lv9 ability costs intentionally weight 0 only while regular summon is locked; recompute before unlock.'};
})();
