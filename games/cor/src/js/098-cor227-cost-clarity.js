
/* Private COR v227 display-only candidate. No state transition or effect is edited. */
(()=>{
 const oldNarrative=cor17NarrativeForEvent;
 cor17NarrativeForEvent=function(ev){
  const source=oldNarrative(ev);
  if(ev?.id!=='P48B05'||typeof source!=='string')return source;
  const f=state?.flags||{};
  // Neither a checklist nor a signature order alone proves a second guard was assigned.
  const line=f.cor219B48Register?'다음 점검의 서명 순서를 점검표에 적어 뒀어요.':
   f.cor48BSafety?'안전 점검에 남길 기록은 마련했어요. 다음 야간 당번은 더 확인해야 해요.':
   '다음 야간 당번을 혼자 설지는 아직 정해지지 않았어요.';
  return source.replace('이젠 혼자 야간 당직을 서지 않아도 돼요.',line);
 };
 const costScope=Object.freeze({
  A753:['cor215WaterMappedDelayed','cor218Delayed_water'],
  B763:['cor215GateCostsDelayed','cor218Delayed_gate'],
  C723:['cor214ReliefTriageSetback','cor218Delayed_relief'],
  A773:['cor214SeedDisputed','cor218Delayed_seed'],
  A793:['cor215FieldRouteDelayed','cor218Delayed_field'],
  B783:['cor214CreditDisputed','cor218Delayed_credit'],
  B803:['cor215SongPlanDelayed','cor218Delayed_song'],
  C713:['cor215SupplySeparatedDelayed','cor218Delayed_supply'],
  C733:['cor215CivicConsentDelayed','cor218Delayed_civic']
 });
 function showFailureCost(){
  const id=state?.event, scope=costScope[id];
  if(!scope||state.pending||state.combat||state.queuedRoll||cor227EndingActive()||cor227Finalizing)return;
  const choices=cor105Choices(EVENT_MAP[id]).filter(validChoice);
  const c=choices.find(x=>x.condition===scope[0]&&x.no?.flags?.[scope[1]]===true);
  if(!c||!Number.isFinite(c.no.gold)||c.no.gold>=0)return;
  const loss=-c.no.gold*(c.no.cor89Exact?1:COR89_FACTOR);
  const available=Math.max(0,Number(state.gold)||0);
  const b=[...document.querySelectorAll('#choice-list button.choice')].find(btn=>btn.querySelector('b')?.textContent===c.text);
  if(!b||b.querySelector('.cor227-cost-warning'))return;
  const n=document.createElement('small');n.className='cor227-cost-warning';
  n.textContent=available>=loss?'실패 시 금화 '+loss+'G 차감':
   available>0?'실패 시 금화 '+available+'G 차감 · 보유분만 차감':'현재 금화가 없어 실패해도 잃을 금화 없음';
  b.append(n);
 }
 const render=renderGame;
 renderGame=function(...args){const result=render(...args);showFailureCost();return result;};
})();

