
/* COR v0.0.132 — declined side quests count against the same lifetime opportunity budget;
 * route-specific civilian/hero story choices remain inside the existing authored A/B/C spine.
 * No canon change, new reward item, new quest, or new ending ID.
 */
const cor132PriorSideState=cor96SideState;
cor96SideState=function(){
 const p=cor132PriorSideState();
 if(!state?.route)return {...p,accepted:0,declined:0,declinedUsed:0};
 const declined=[...new Set(cor16Travel().cor131Declined||[])].filter(k=>(COR17_THREAD_DATA[state.route]||[]).some(m=>m.key===k)&&!p.keys.includes(k));
 return {keys:[...p.keys,...declined],used:p.used+declined.reduce((n,k)=>n+cor96SideCost(k),0),limit:p.limit,
  count:p.count+declined.length,accepted:p.count,declined:declined.length,declinedUsed:declined.reduce((n,k)=>n+cor96SideCost(k),0)};
};
const cor132PriorCanStart=cor96CanStart;
cor96CanStart=function(key){
 if(state?.travel?.cor131Declined?.includes(key))return false;
 return cor132PriorCanStart(key);
};
// Pending leads reserve capacity when discovering more, preventing an offered quest
// from making a simultaneous offer impossible. They do not cost budget until accepted/refused.
const cor132PriorCandidates=cor130SideCandidates;
cor130SideCandidates=function(){
 const pool=cor132PriorCandidates();if(!state?.route)return pool;
 const p=cor96SideState(),t=cor130SideLedger(),metas=COR17_THREAD_DATA[state.route]||[];
 const outstanding=metas.filter(m=>t.cor130Leads?.includes(m.key)&&t.threads?.[m.key]?.status==='available');
 const reservedCount=outstanding.length,reservedUsed=outstanding.reduce((sum,m)=>sum+cor96SideCost(m.key),0);
 return pool.filter(m=>p.count+reservedCount<COR96_SIDE_RULES.maxStarts && p.used+reservedUsed+cor96SideCost(m.key)<=COR96_SIDE_RULES.budget);
};
// A refusal is an actual decision about one of the lifetime's opportunities.
// Keep the history and prevent it from repeating this life, but charge the original
// length-based cost (1/2/3 slots) without recording completion or a quest acceptance.
cor131DeclineSide=function(key){
 if(!requireFresh()||state.pending||state.event!=='V100'||state.combat)return false;
 const t=cor130SideLedger();if(!t||!cor131SideLeads().some(m=>m.key===key))return false;
 t.cor131Declined??=[];if(t.cor131Declined.includes(key))return false;
 t.cor131Declined.push(key);t.cor130Leads=t.cor130Leads.filter(k=>k!==key);
 const m=(COR17_THREAD_DATA[state.route]||[]).find(x=>x.key===key),p=cor96SideState();
 logText('[서브스토리 사양] '+m.name+' — 이번 생애에는 관여하지 않았다. 서브 기회 '+p.count+'/'+COR96_SIDE_RULES.maxStarts+'개, 부담 '+p.used+'/'+p.limit+'칸.');
 if(!commit())return false;renderGame();return true;
};
const cor132PriorHub=cor16RenderHub;
cor16RenderHub=function(list){
 cor132PriorHub(list);
 if(!state?.route||state.event!=='V100'||state.status!=='active')return;
 const p=cor96SideState();
 for(const node of list.querySelectorAll('button.cor131-decline span')){
  const key=node.parentElement?.dataset?.sideKey;
  node.textContent='거절하면 이번 생애에서 재등장하지 않음 · 기회 1회·부담 '+cor96SideCost(key)+'칸 소모';
 }
 for(const node of list.querySelectorAll('.cor96-side-budget,.cor50-progress')){
  if(node.classList.contains('cor96-side-budget'))node.textContent='지역 이야기 기회: 수락 '+p.accepted+'건 / 거절 '+p.declined+'건 · 총 '+p.count+'/'+COR96_SIDE_RULES.maxStarts+'건 · 부담 '+p.used+'/'+p.limit+'칸 · 거절한 의뢰도 한 생애의 선택으로 기록됩니다.';
  else node.textContent='지역 의뢰: 수락 '+p.accepted+'건 · 거절 '+p.declined+'건 · 최대 '+COR96_SIDE_RULES.maxStarts+'건 · 진행 중 '+Object.values(state.travel?.threads||{}).filter(t=>t.status==='active').length+'건';
 }
};
// Existing main scenes are still linear in chapter order. These distinct
// civilian approaches use existing story characters and pre-existing locations.
const COR132_MAIN_OPTIONS={
 A202:[
  {text:'약이 도착할 사람들의 상태를 묻고 배분 순서를 정한다',stat:'knowledge',diff:4,
   success:'마레나와 함께 약이 필요한 이들의 상태와 이동 시간을 먼저 정리했다. 약품의 용도와 운송 책임을 구별한 기록이 남았다.',
   fail:'환자의 사정은 충분히 확인하지 못했지만, 약품을 독단적으로 나눠서는 안 된다는 원칙을 남겼다.',
   ok:{flags:{cor132ACare:true}},no:{flags:{cor132ACareAttempt:true}},next:'E002'},
  {text:'현지 농가와 작업 날짜를 조정해 품삯과 수확을 지킨다',stat:'speech',diff:4,
   success:'늦어진 운송을 계기로 농가의 작업 순서를 재조정했다. 밭에서 일하는 사람들도 각자 돌아갈 시간을 확보했다.',
   fail:'농가의 일정과 운송대의 사정은 끝내 다 맞추지 못했다. 누가 손해를 감수했는지는 기록에 남겼다.',
   ok:{flags:{cor132AFarm:true}},no:{flags:{cor132AFarmAttempt:true}},next:'E002'},
  {text:'상단과 약품 운송의 정산 조건을 다시 협의한다',stat:'speech',diff:4,
   success:'운송 실패의 책임을 떠넘기지 않고 다음 지급과 인계 조건을 명확히 해 두었다.',
   fail:'유리한 계약은 끌어내지 못했지만 어느 운송 구간에서 문제가 생겼는지 다시 기록했다.',
   ok:{flags:{cor132ATrade:true}},no:{flags:{cor132ATradeAttempt:true}},next:'E002'}
 ],
 B003:[
  {text:'피해 주민과 인부의 증언을 모아 공개 중재 절차를 제안한다',stat:'speech',diff:4,
   success:'엘스의 장부와 현장 증언을 구분해 정리했다. 도시마다 입장이 달라도 같은 자료를 보고 논의할 수 있게 되었다.',
   fail:'모두가 같은 방식의 중재에 동의하지는 않았다. 어느 주장이 합의되지 않았는지 남겼다.',
   ok:{flags:{cor132BCivic:true}},no:{flags:{cor132BCivicAttempt:true}},next:'B004'},
  {text:'수로 피해 상인의 손실과 복구 자재 거래를 구분해 기록한다',stat:'knowledge',diff:4,
   success:'임시 자재값과 실제 손해액을 분리해 적었다. 손실을 과장하거나 누군가에게 떠넘기지 않는 거래의 기준이 생겼다.',
   fail:'정확한 손실액을 정하지는 못했다. 확인되지 않은 거래를 확정 금액으로 적지 않았다.',
   ok:{flags:{cor132BTrade:true}},no:{flags:{cor132BTradeAttempt:true}},next:'B004'}
 ],
 C003:[
  {text:'엘바와 환자 상태·보온 물품을 먼저 분류한다',stat:'knowledge',diff:4,
   success:'부상자와 피난민에게 지금 필요한 물품을 구분했다. 군량과 치료 재료가 같은 상자에 적히지 않도록 장부를 나눴다.',
   fail:'보급이 충분하지 않아 우선순위에 어려움이 있었다. 적어도 의료용 물품의 부족분은 명확히 기록했다.',
   ok:{flags:{cor132CMedic:true}},no:{flags:{cor132CMedicAttempt:true}},next:'C004'},
  {text:'피난민과 병사의 안전한 귀환 순서를 제안한다',stat:'will',diff:4,
   success:'급히 전진하기보다 살아 돌아올 순서를 먼저 정했다. 타스린은 철수 신호와 미확인 인원을 따로 적었다.',
   fail:'서둘러 움직이자는 의견을 모두 바꾸지는 못했다. 그러나 철수 기준을 물어야 한다는 생각을 남겼다.',
   ok:{flags:{cor132CRescue:true}},no:{flags:{cor132CRescueAttempt:true}},next:'C004'}
 ]
};
for(const [id,options] of Object.entries(COR132_MAIN_OPTIONS)){
 const ev=EVENT_MAP[id];if(!ev||!Array.isArray(ev.choices))throw Error('COR132 main scene missing: '+id);
 for(const c of options)if(!ev.choices.some(x=>x.text===c.text))ev.choices.push(c);
}
const COR132_PATH_CONTEXT={
 A:{cor132ACare:'약품을 누구에게 먼저 건넬지 고민한 기록은 이후에도 남았다.',cor132AFarm:'농가의 작업과 품삯을 먼저 살폈던 선택을 기억하는 사람이 있었다.',cor132ATrade:'운송의 지급·인계 조건을 확인한 문서가 이후 거래에서도 참고되었다.'},
 B:{cor132BCivic:'증언과 손실을 공개적으로 나누어 듣자는 제안이 도시의 논의에 남았다.',cor132BTrade:'확인된 거래와 미확인 손해를 구분한 장부가 뒤이은 복구 협의에 쓰였다.'},
 C:{cor132CMedic:'치료 재료와 보급 물품을 구분했던 기록을 엘바가 계속 참고했다.',cor132CRescue:'안전한 귀환 순서를 정했던 경험이 이후 철수 결정을 앞두고 떠올랐다.'}
};
const cor132PreviousNarrative=cor17NarrativeForEvent;
cor17NarrativeForEvent=function(ev){
 let text=cor132PreviousNarrative(ev);
 if(!state?.route||!state.flags)return text;
 const later={A:new Set(['A204','P46A08','P46A13','L39END','L42AFTER']),B:new Set(['B004','P46B08','P46B13','L39END','L42AFTER']),C:new Set(['C004','P46C08','P46C13','L39END','L42AFTER'])};
 if(!later[state.route]?.has(ev.id))return text;
 const notes=Object.entries(COR132_PATH_CONTEXT[state.route]).filter(([key])=>state.flags[key]).map(([,note])=>note);
 if(notes.length)text+='\n\n'+notes.join(' ');
 return text;
};
window.__COR132_QA__=()=>({version:VERSION,side:cor96SideState(),remaining:state?.event==='V100'?cor130SideCandidates().map(m=>m.key):[],
 refused:state?.travel?.cor131Declined||[],choices:Object.fromEntries(Object.entries(COR132_MAIN_OPTIONS).map(([id,options])=>[id,options.length])),
 path:Object.entries(COR132_PATH_CONTEXT[state?.route]||{}).filter(([key])=>state?.flags?.[key]).map(([key])=>key),
 events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length,audit:audit()});

