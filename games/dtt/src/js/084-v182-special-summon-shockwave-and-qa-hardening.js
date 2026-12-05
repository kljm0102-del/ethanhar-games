
(function(){
'use strict';
const VERSION='1.10.82';
const getRoster=()=>Array.isArray(window.MONSTER_TYPES)?window.MONSTER_TYPES:(typeof MONSTER_TYPES!=='undefined'?MONSTER_TYPES:[]);
const byName=n=>getRoster().find(m=>m&&m.name===n);
const boardNow=()=>typeof board!=='undefined'?board:window.board;
function applyShockwave(summoner,kind,centerR,centerC){
 const b=boardNow();if(!summoner||!Array.isArray(b)||!Number.isFinite(Number(centerR))||!Number.isFinite(Number(centerC)))return {hit:0,killed:0};
 const abyss=kind==='abyss',radius=abyss?2:1,targets=[];
 for(let r=0;r<b.length;r++)for(let c=0;c<(b[r]||[]).length;c++){
  const distance=Math.abs(r-Number(centerR))+Math.abs(c-Number(centerC));if(abyss?distance>2:distance!==1)continue;
  for(const u of [...(b[r][c]?.units||[])])if(u!==summoner&&Number(u.hp||0)>0)targets.push({u,r,c,cell:b[r][c]});
 }
 let killed=0;
 for(const x of targets){const {u,r,c,cell}=x;if(!(cell.units||[]).includes(u)||Number(u.hp||0)<=0)continue;
  const before=Number(u.hp||0);const damageFn=window.v195ApplyDamageToUnit;
  if(typeof damageFn==='function')damageFn(cell,u,1,summoner,Number(summoner.owner),null,abyss?'심연의 충격파':'재앙날개 와이번의 충격파');
  else {u.hp=before-1;if(u.hp<=0){const i=cell.units.indexOf(u);if(i>=0)cell.units.splice(i,1);}}
  const stillAlive=b.some(row=>(row||[]).some(cel=>(cel?.units||[]).some(x=>x===u&&Number(x.hp||0)>0)));
  if(!stillAlive){killed++;try{const states=typeof uniqueMonsterStates!=='undefined'?uniqueMonsterStates:window.uniqueMonsterStates;const st=states?.[u.name];if(st){const alive=b.some(row=>(row||[]).some(cel=>(cel?.units||[]).some(x=>x.name===u.name&&Number(x.hp||0)>0)));st.isAlive=alive;if(!alive)st.cooldown=0;}}catch(_){}}
  try{window.logMessage?.(`${abyss?'👁️ 심연의 충격파':'🐉 재앙의 충격파'}: ${u.name} (P${u.owner}) · ${typeof window.coord==='function'?window.coord(r,c):`${r},${c}`} · 방어 무시 피해 1 · HP ${Math.max(0,before)}→${Math.max(0,Number(u.hp||0))}${stillAlive&&Number(u.hp||0)>0&&Number(u.hp||0)>=Math.ceil(Number(u.maxHp||before)*0.5)&&u.name==='불사조 서약기사'&&u.phoenixRevived?' · 부활/생존 효과 적용':''}`,Number(summoner.owner));}catch(_){}
 }
 const affectedCells=new Set(targets.map(x=>`${x.r},${x.c}`)).size;
 try{window.logMessage?.(`${abyss?'👁️ 심연의 대군주':'🐉 재앙날개 와이번'} 소환 효과 완료: ${abyss?'중심 포함 13칸 마름모(맨해튼 거리 2 이내)':'상하좌우 4칸'} · 피해를 받은 몬스터 ${targets.length}개체 · 처치 ${killed}개체. 아군·적군 모두 대상이며 소환자 자신은 제외됩니다.`,Number(summoner.owner));}catch(_){}
 try{window.updateHUD?.();window.renderBoard?.();window.checkWinConditions?.();}catch(_){}
 return {hit:targets.length,killed,cells:affectedCells};
}
window.__v182ApplySummonShockwave=applyShockwave;
window.__v181ApplySummonShockwave=applyShockwave; // compatibility alias for older in-file references
// Make sure live roster cards and the selectable codex carry the same final descriptions.
const abyss=byName('심연의 대군주');if(abyss){abyss.isFusionOnly=false;abyss.role='역전의 용사 · 본진 대속 · 광역 충격파 탱커';abyss.abilityId='abyssLordInterception';abyss.specialAbility='심연의 대속: 아군 본진이 적 몬스터의 공격으로 피해를 받을 때 본진 대신 피해를 받습니다. 본진 HP가 정확히 2일 때, 내 지역(본진 가까운 4줄)에 있는 아군 생존 Lv.5 이상 몬스터 1마리를 제물로 소환합니다. 제물이 있던 칸에 생성하며, 본진 HP 1·소환력 6·개척력 6을 소모합니다. 소환 직후 중심 포함 13칸 마름모(맨해튼 거리 2 이내)의 모든 아군·적군 몬스터에게 각각 방어 무시 피해 1을 1회 줍니다. 소환자 자신은 피해를 받지 않습니다. 또한 자기 턴마다 첫 몬스터 실피해 시 대상의 다음 몬스터 공격 ATK를 1 낮춥니다(최소 ATK 1).'};
const wyvern=byName('재앙날개 와이번');if(wyvern){wyvern.role='사방의 제물 · 고기동 화상 괴수 · 근접 충격파';wyvern.specialAbility='재앙의 화상: 자기 턴에 이동한 뒤 몬스터 공격으로 실제 피해를 주면 대상에게 다음 자기 턴 시작에 방어 무시 피해 1을 주는 화상을 1회 부여합니다(중첩되지 않음). 특수 소환은 실제 플레이 영역 네 모서리의 아군 Lv.2 이상 몬스터 4마리를 소모하고, 소환력 8·개척력 8을 지불합니다. 본진 체력은 소모하지 않으며 본진 가까운 4줄 안의 빈 아군 생성 길에 100% 성공으로 소환됩니다. 소환 직후 상하좌우 인접 4칸의 모든 아군·적군 몬스터에게 각각 방어 무시 피해 1을 1회 줍니다. 소환자 자신은 피해를 받지 않습니다.';}
// Reflect the actual implemented traits in the in-game budget calculator. Lv.9 uses the current shared weight 1.00.
try{
 const oldItems=window.getMonsterTraitBudgetItems;
 if(typeof oldItems==='function'&&!oldItems.__v181ShockwaveBudget){
  const wrapped=function(m){
   const items=(oldItems(m)||[]).map(x=>({...x}));
   const weight=Number(window.getTraitBudgetLevelWeight?.(Number(m?.level))??1);
   const add=(name,raw,reason)=>{if(items.some(x=>String(x.name||'').includes(name)))return;items.push({name,raw,weight,adjusted:raw*weight,reason});};
   if(m?.name==='심연의 대군주'){
    add('심연의 저주·다음 몬스터 공격 ATK−1',2.25,'현재 전투 코드상 매 자기 턴 첫 실제 피해에서 대상의 다음 몬스터 공격 ATK를 1 낮추는 기존 효과도 유지됨');
    add('소환 충격파·13칸 마름모 내 모든 개체 방어 무시 피해 1',3.0,'소환 직후 확정 발동·넓은 범위·아군 피해 가능·무리 개체별 적용을 반영한 임시 설계 원가');
   }
   if(m?.name==='재앙날개 와이번')add('소환 충격파·상하좌우 모든 개체 방어 무시 피해 1',2.0,'소환 직후 확정 발동·4방향 인접 범위·아군 피해 가능·무리 개체별 적용을 반영한 임시 설계 원가');
   return items.map(x=>({...x,weight,adjusted:Number(x.raw||0)*weight}));
  };
  wrapped.__v181ShockwaveBudget=true;window.getMonsterTraitBudgetItems=wrapped;
  window.getMonsterTraitBudget=m=>window.getMonsterTraitBudgetItems(m).reduce((sum,x)=>sum+Number(x.adjusted||0),0);
  window.getMonsterBudgetScore=m=>window.getMonsterBaseStatScore(m)+window.getMonsterTraitBudget(m);
 }
}catch(e){console.warn('v1.10.81 trait budget:',e);}
if(abyss)abyss.traitBudgetCost=8.0;if(wyvern)wyvern.traitBudgetCost=3.5;
// Register the updated rules in the in-game manual, which is generated from this array on each opening.
try{if(typeof chapters!=='undefined'&&Array.isArray(chapters)&&!chapters.some(x=>x.id==='rb-v182-current-rules'))chapters.push({id:'rb-v182-current-rules',title:'v1.10.82 · 현행 규칙 기준',html:`<p><b>이슬방울 슬라임:</b> 기존 ‘기본 슬라임’을 ‘이슬방울 슬라임’으로 변경했습니다. 이름 변경이며 스탯·비용·소환 규칙은 그대로입니다.</p><p><b>심연의 대군주:</b> 아군 본진 HP가 정확히 2일 때만 소환할 수 있습니다. 내 지역(본진 가까운 4줄)에 있는 아군 생존 Lv.5 이상 몬스터 1마리를 제물로 바치고, 본진 HP 1·소환력 6·개척력 6을 지불합니다. 심연의 대군주는 제물이 있던 칸에 생성됩니다. 소환 직후 중심 포함 13칸 마름모(맨해튼 거리 2 이내)에 있는 모든 몬스터에게 각각 방어 무시 피해 1을 1회 줍니다. 아군도 피해를 받으며, 소환자 자신은 피해를 받지 않습니다. 기존의 본진 대속 능력도 유지됩니다.</p><p><b>재앙날개 와이번:</b> 기존 특수 소환 조건을 유지합니다. 플레이 영역 네 모서리의 아군 Lv.2 이상 몬스터 4마리를 제물로 소모하고 소환력 8·개척력 8을 지불합니다. 본진 가까운 4줄 안의 빈 아군 생성 길에 소환하며 본진 HP는 소모하지 않습니다. 소환 직후 상하좌우 인접 4칸의 모든 몬스터에게 각각 방어 무시 피해 1을 1회 줍니다. 아군도 피해를 받으며, 소환자 자신은 피해를 받지 않습니다.</p><p><b>공통:</b> 충격파는 소환 직후 항상 발동하고, 같은 소환에 대해 추가로 재발동하지 않습니다. 피해는 방어력·행운 판정을 무시하며 개체별로 1을 적용합니다. 소환과 충격파는 모두 해당 턴의 소환 기회를 사용합니다.</p>`});}catch(e){console.warn('v1.10.81 rulebook section:',e);}

function installCurrentRulesSummary(){
 const box=document.getElementById('rulebook-content');if(!box)return;
 if(!box.querySelector('#v182-current-rules-summary')){
  const section=document.createElement('section');section.id='v182-current-rules-summary';
  section.style.cssText='margin:0 0 14px;padding:12px;border:1px solid #60a5fa;border-left:4px solid #60a5fa;border-radius:9px;background:rgba(30,64,175,.12);line-height:1.65';
  section.innerHTML='<h2 style="margin:0 0 8px;color:#bfdbfe">현행 규칙 기준 · v1.10.82</h2><p><b>자료 우선순위:</b> 이 요약과 가장 최신 버전의 규칙을 현재 기준으로 봅니다. 아래의 낮은 버전 번호 규칙 절은 변경 이력을 보존한 과거 기록이며, 현재 규칙과 충돌하면 적용하지 않습니다.</p><p><b>고립 피해:</b> 전투 단계 진입 시, 현재 플레이어 소유 몬스터가 있는 길 칸의 상하좌우에 길(path) 또는 그 플레이어 본진이 하나도 없으면 해당 칸의 현재 플레이어 몬스터가 각각 HP 피해를 받습니다. 피해량은 max(1, floor(레벨/2))이며 방어력·럭키스트라이크 판정을 거치지 않습니다. Lv.1~3은 1, Lv.4~5는 2, Lv.6~7은 3, Lv.8~9는 4입니다. 상대 소유 몬스터는 그 플레이어의 전투 단계에서 별도로 판정합니다.</p><p><b>대군체 슬라임:</b> 같은 소유자의 살아 있는 슬라임 10개체를 정상 지형 2×2에서 무작위 선택합니다. 11개체 이상이어도 10개체만 재료로 사용하며, 1턴 후 성공률 50%, 실패 시 선택된 10개체 중 2개체를 잃습니다. 성공 시 높은 레벨 재료의 빈 칸을 우선하고, 재료 칸에 생성할 수 없으면 다음 후보를 탐색한 뒤 최종적으로 다른 빈 정상 길 칸을 찾습니다.</p><p><b>두 재료 Lv.9 융합:</b> 지정된 두 재료는 같은 소유자이고 정상 지형에서 상하좌우로 인접해야 합니다. 대각선이나 같은 칸은 불가하며, 성공하면 Lv.8 재료의 칸에 결과를 생성합니다.</p><p><b>심연의 대군주:</b> 본진 HP 정확히 2, 내 지역의 아군 생존 Lv.5 이상 제물 1개체, 본진 HP 1·소환력 6·개척력 6을 지불합니다. 제물 위치에 생성되며 중심 포함 맨해튼 거리 2 이내 13칸의 모든 다른 몬스터 개체에 방어 무시 피해 1을 1회 줍니다. 아군도 맞고 소환자 자신은 제외합니다.</p><p><b>재앙날개 와이번:</b> 실제 플레이 영역 네 모서리의 아군 생존 Lv.2 이상 제물 4개체, 소환력 8·개척력 8을 지불합니다. 내 지역의 빈 아군 생성 길 칸에 생성되며, 소환 직후 상하좌우 4칸의 모든 다른 몬스터 개체에 방어 무시 피해 1을 1회 줍니다. 아군도 맞고 소환자 자신은 제외합니다.</p><p><b>슬라임 이름:</b> 이슬방울 슬라임(Lv.1), 끈적늪 슬라임(Lv.2), 큰물방울 슬라임(Lv.4). 끈적늪 슬라임은 한 칸 최대 4개체입니다. 이는 칸당 무리 한도이며 종 전체 누적 소환 한도와 별개입니다.</p>';
  box.insertBefore(section,box.firstChild);
 }
 for(const h of box.querySelectorAll('h2,h3')){
  if(h.closest('#v182-current-rules-summary')||h.dataset.v182Historical==='1')continue;
  const m=String(h.textContent||'').match(/v1\.10\.(\d+)/i);if(!m||Number(m[1])>=82)continue;
  h.dataset.v182Historical='1';const mark=document.createElement('span');mark.textContent='[과거 버전 기록 · 현재 규칙 아님] ';mark.style.cssText='color:#fbbf24;font-size:.88em;font-weight:800';h.prepend(mark);
  const section=h.closest('section');if(section&&!section.dataset.v182Historical){section.dataset.v182Historical='1';section.style.borderLeft='2px solid #64748b';section.style.paddingLeft='10px';}
 }
}
const previousOpenRulebook=window.openRulebook||(typeof openRulebook==='function'?openRulebook:null);
if(typeof previousOpenRulebook==='function'&&!previousOpenRulebook.__v182CurrentRules){
 const wrappedOpenRulebook=function(){const result=previousOpenRulebook.apply(this,arguments);try{installCurrentRulesSummary();}catch(e){console.warn('v1.10.82 rulebook labeling:',e);}return result;};
 wrappedOpenRulebook.__v182CurrentRules=true;window.openRulebook=wrappedOpenRulebook;try{openRulebook=wrappedOpenRulebook;}catch(_){}
}
try{installCurrentRulesSummary();}catch(e){console.warn('v1.10.82 rulebook summary:',e);}

const badge=document.querySelector('.version');if(badge)badge.textContent=`ver. ${VERSION} · 슬라임 명칭·특수 소환 충격파`;
document.title=`브린홀트의 유희 · v${VERSION} · 슬라임 명칭·특수 소환 충격파`;
const h=document.querySelector('h1');if(h)h.innerHTML=h.innerHTML.replace(/1\.10\.\d+/g,VERSION);
const log=document.getElementById('changelog-box');if(log&&!document.getElementById('v182-changelog')){const e=document.createElement('div');e.id='v182-changelog';e.style.cssText='padding:8px 0 12px;border-bottom:1px solid #334155';e.innerHTML='<b>ver. 1.10.82 · QA 신뢰성 보강</b><br>• 특수 9레벨 소환은 충격파 처리 기능이 준비되지 않았으면 자원·제물 변경 전에 중단합니다.<br>• 고립 등 사망 처리에서 기존 몬스터별 소환 이력/플래그를 덮어쓰지 않도록 보존합니다.<br>• 게임 내 룰북 상단에 현행 규칙 요약을 표시하고, 구버전 규칙 섹션은 과거 기록으로 구분합니다.<br>• 충격파 스크립트를 HTML 본문 안으로 이동했습니다. 기본 스탯·소환 비용·충격파 수치는 변경하지 않았습니다.';log.insertBefore(e,log.firstChild);}
window.__v182Audit={version:VERSION,slimeName:'이슬방울 슬라임',shockwaveHandler:'required-before-costs',deathStateMetadataPreserved:true,rulebook:{currentSummary:true,legacySectionsLabeled:true},staticRules:{abyss:{baseHpRequired:2,baseHpCost:1,summonPower:6,earthPower:6,sacrificeMinLevel:5,sacrificeCount:1,placement:'sacrifice tile',shockwave:'Manhattan distance <= 2; 13 cells including center; all units except summoner take 1 piercing damage'},wyvern:{sacrificeMinLevel:2,sacrificeCount:4,placement:'empty friendly path in home four rows',summonPower:8,earthPower:8,baseHpCost:0,shockwave:'orthogonal adjacent 4 cells; all units except summoner take 1 piercing damage'}}};window.__v181Audit=window.__v182Audit;;
try{if(typeof initRosterTable==='function')initRosterTable();}catch(_){}try{window.updateHUD?.();window.renderBoard?.();}catch(_){}
})();
