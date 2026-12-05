
/* COR 0.0.201 — a verified early action helps the EXISTING one-time aftermath.
   No new endings, money, relations, gates, events, or save-schema keys. */
(()=>{
 const specs={
  F14901:{story:'A-seed',flags:['cor148SeedCount','cor148SeedPeople'],
   ready:'종자 창고의 담당자는 당신이 앞서 남긴 수량표와 농가별 배분 기록을 펼쳤다. “지난번에 확인해 둔 덕에 이번 계약은 어디부터 살펴야 할지 알겠군요.” 더 큰 보관 책임은 여전히 당신이 판단해야 한다.',
   ordinary:'종자 창고에서는 예전의 배분 내역부터 다시 확인하자고 했다. 이전에 충분히 확인하지 못한 부분이 있어, 이번 공동 보관 계약은 더 신중하게 따져야 한다.'},
  F14904:{story:'B-credit',flags:['cor148CreditProof','cor148CreditWorkers'],
   ready:'하역 현장의 담당자가 당신이 정리했던 대금 기록과 노동자의 증언을 꺼냈다. “이번 명세에는 그때 확인한 내용부터 대조해 보죠.” 새 계약의 책임은 별도로 남아 있다.',
   ordinary:'하역 현장의 사람들은 낡은 지급 명세부터 다시 확인해야 했다. 지난번에 충분한 증빙을 확보하지 못했으므로 새 청구서의 책임을 쉽게 맡길 수는 없었다.'},
  F14907:{story:'C-relief',flags:['cor146ReliefKnowledge','cor146ReliefTrust'],
   ready:'쉼터 담당자는 당신이 남겼던 약품 점검 기록과 돌봄 순서를 다시 펼쳤다. “어디가 비어 있는지 처음부터 찾지는 않아도 되겠군요.” 이번 환자들의 상태는 다시 살펴야 한다.',
   ordinary:'쉼터 담당자는 지난 약상자에 관한 기록을 다시 모았다. 그때 충분히 확인하지 못한 약품과 돌봄 사정이 있어, 이번에는 먼저 빠진 항목부터 점검해야 했다.'}
 };
 const originalChoices=cor105Choices;
 const originalNarrative=cor17NarrativeForEvent;
 function prepared(spec){return !!(spec && state?.cor146?.story===spec.story && spec.flags.some(k=>state?.flags?.[k]===true));}
 cor105Choices=function(ev){
  const original=originalChoices(ev),spec=specs[ev?.id];
  if(!spec || !prepared(spec))return original;
  // Only the expanded contract option (index 1) gets one difficulty step lower.
  // Auto-safe option, original payouts, failure penalties, and outcome flags stay intact.
  return original.map((c,i)=> i===1 && !c.auto && c.diff===3 ? {...c,diff:2}:c);
 };
 cor17NarrativeForEvent=function(ev){
  const original=originalNarrative(ev),spec=specs[ev?.id];
  if(!spec || state?.cor146?.story!==spec.story)return original;
  return original+'\n\n'+(prepared(spec)?spec.ready:spec.ordinary);
 };
 // v193 intentionally closes most finished adventures. These three existing social
 // aftermath events were unreachable from their ending panel. Offer a deliberate
 // one-time continuation WITHOUT altering action/boss story endings.
 function offerExistingAftermath(){
  const panel=document.getElementById('cor192-ending'),closing=state?.cor192Closing;
  if(!panel||!closing||closing.ack||state?.event!=='V100')return;
  const item=cor149Available(),spec=item&&specs[item.id];
  if(!spec||state.cor146?.story!==spec.story)return;
  const actions=panel.querySelector('.cor192-buttons');
  if(!actions||actions.querySelector('button.cor201-aftermath'))return;
  const button=document.createElement('button');
  button.className='secondary cor201-aftermath';
  button.textContent='남은 부탁을 한 번 더 들어본다';
  button.onclick=()=>{
   const available=cor149Available();
   if(!available||available.id!==item.id||!state?.cor192Closing||state.cor192Closing.ack)return;
   state.cor192Closing.ack=true;
   if(!commit()){state.cor192Closing.ack=false;return;}
   panel.remove();
   cor149OpenAfter(item.story);
  };
  actions.appendChild(button);
 }
 const prevRender=renderGame;
 renderGame=function(...args){const result=prevRender(...args);offerExistingAftermath();return result;};
 const prevNext=nextEvent;
 nextEvent=function(...args){const result=prevNext(...args);offerExistingAftermath();return result;};
 offerExistingAftermath();
 window.__COR201_QA__=()=>({version:VERSION,active:state?.cor146?.story||null,event:state?.event||null,
  prepared:!!(specs[state?.event]&&prepared(specs[state.event])),
  originalRisk:EVENT_MAP[state?.event]?.choices?.[1]?.diff??null,
  effectiveRisk:state?.event?cor105Choices(EVENT_MAP[state.event])?.[1]?.diff??null:null,
  events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length,audit:audit()});
})();
