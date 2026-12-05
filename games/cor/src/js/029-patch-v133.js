
/* COR v0.0.133 — main career-choice consequences + contextual existing-item side rewards.
 * Adds no new canon, endings, locations, jobs, or items. Preserves previous story nodes.
 */
const COR133_MID_CHOICES={
 P46A08:[
  {condition:'cor132ACare',text:'약품을 받을 환자별 상태표를 제출해 치료가 늦어지는 일을 줄인다',stat:'knowledge',diff:4,
   success:'마레나가 함께 정리했던 배분 기준을 읽고 담당자는 수령 순서를 바로잡았다. 약품은 물량이 아니라 환자의 상태에 따라 인계되었다.',
   fail:'필요한 기록을 모두 증명하지는 못했다. 하지만 환자가 먼저라는 기준을 보류 없이 남겼다.',
   ok:{flags:{cor133AClinicalDoc:true},gold:4},no:{flags:{cor133AClinicalTried:true}},next:'@resume'},
  {condition:'cor132AFarm',text:'농가의 작업 일지와 품삯 증언을 함께 제출한다',stat:'speech',diff:4,
   success:'작업과 수확을 지킨 사람들의 증언이 약품 운송 기록 옆에 적혔다. 농민의 손실도 함께 검토받았다.',
   fail:'당장은 서명 몇 장이 모자랐지만 농가가 감수한 손해를 없는 일로 넘기지는 않았다.',
   ok:{flags:{cor133AFarmerCase:true},gold:4},no:{flags:{cor133AFarmerTried:true}},next:'@resume'},
  {condition:'cor132ATrade',text:'운송대와 계약상대가 공동으로 확인한 정산표를 제시한다',stat:'knowledge',diff:4,
   success:'어느 구간의 비용이 누락됐는지 분명해졌다. 지급 조건이 정리되어 앞으로의 운송 계약에 참고할 수 있었다.',
   fail:'정산을 모두 합의하지는 못했지만 책임을 떠넘길 수 없도록 미확인 부분을 구분했다.',
   ok:{flags:{cor133ATradeLedger:true},gold:6},no:{flags:{cor133ATradeTried:true}},next:'@resume'}],
 P46B08:[
  {condition:'cor132BCivic',text:'주민들이 합의한 안전 순서를 밸브 조작 담당자에게 전달한다',stat:'speech',diff:4,
   success:'수아와 기술자는 서로 다른 도시 주민의 요청을 한 장에 옮겼다. 대피를 알리는 신호와 밸브 개폐 순서가 구분됐다.',
   fail:'한 번에 동의는 얻지 못했다. 그러나 주민이 위험을 알 권리는 기록에 남았다.',
   ok:{flags:{cor133BCivicSafety:true},gold:3},no:{flags:{cor133BCivicTried:true}},next:'@resume'},
  {condition:'cor132BTrade',text:'수로 자재를 시세와 계약 기준에 맞춰 조달한다',stat:'knowledge',diff:4,
   success:'계약 장부에 없는 추가 비용을 막고, 필요한 자재를 제때 확보했다. 기술자는 예비 부속을 먼저 확인할 수 있었다.',
   fail:'모든 비용을 아끼지는 못했지만 허위 청구를 구별해 뒤늦은 분쟁을 줄였다.',
   ok:{flags:{cor133BTradeSupply:true},gold:5},no:{flags:{cor133BTradeTried:true}},next:'@resume'}],
 P46C08:[
  {condition:'cor132CMedic',text:'부상자의 증상을 다시 분류해 대피와 치료의 우선순위를 정한다',stat:'knowledge',diff:4,
   success:'엘바는 부상자의 상태에 맞는 처치 순서를 확인했다. 기록만 살피던 손이 실제로 누군가의 체온을 지켰다.',
   fail:'인원이 부족해 모두를 돌보지는 못했다. 그래도 치료가 필요한 사람을 놓치지 않도록 명단을 남겼다.',
   ok:{flags:{cor133CMedicTriage:true},item:'IT-C30A'},no:{flags:{cor133CMedicTried:true}},next:'@resume'},
  {condition:'cor132CRescue',text:'돌아갈 수 있는 사람과 부상자를 나눠 철수 신호를 전달한다',stat:'will',diff:4,
   success:'타스린이 신호를 이어받고 돌아갈 길을 정리했다. 무리한 돌파 대신 살아남는 순서가 분명해졌다.',
   fail:'눈보라가 길을 지웠지만 사라진 인원을 무작정 추격하지는 않았다. 철수 신호를 다시 확인했다.',
   ok:{flags:{cor133CRescueCorridor:true},gold:3},no:{flags:{cor133CRescueTried:true}},next:'@resume'}]
};
for(const [id,opts] of Object.entries(COR133_MID_CHOICES)){
 const ev=EVENT_MAP[id];if(!ev||!Array.isArray(ev.choices))throw Error('COR133 missing main scene '+id);
 for(const c of opts)if(!ev.choices.some(x=>x.text===c.text))ev.choices.push(c);
}
/* Items were already part of COR's roster / ordinary equipment availability.
 * Existing dedicated COR69 quest rewards stay exclusive to their original threads.
 * Only a successful chosen finale awards the item; decline/skip/failure gives none.
 */
const cor133PriorValidChoice=validChoice;
validChoice=function(c){return cor133PriorValidChoice(c)&&(!c.cor133Any||c.cor133Any.some(f=>!!state?.flags?.[f]))&&(!c.cor133NoItem||!state?.inventory?.some(i=>i.id===c.cor133NoItem));};
const COR133_SIDE_PRIZES={
 Y36A6:{item:'IT-R70A',stat:'knowledge',diff:4,
  text:'공동 씨앗 장부의 다음 봄 기록까지 책임지고 정리한다',
  success:'레아와 수지가 흩어진 기록을 한곳에 정리했다. 왕도 기록관에게서 오래 쓰던 정교한 필사함을 받았다. 앞으로도 여러 사람이 같은 내용을 확인할 수 있을 것이다.',
  fail:'기록의 빈칸이 남아 필사함을 맡지는 못했다. 그래도 레아는 사람들에게 필요한 장부를 계속 지키겠다고 말했다.',
  goodFlag:'cor133ASeedArchive',badFlag:'cor133ASeedArchiveTried',need:['a36Evidence','a36Distribution','a36PublicMinutes']},
 Y36B6:{item:'IT-R70C',stat:'speech',diff:4,
  text:'베사와 로미의 교대 협약을 마무리해 함께 서명한다',
  success:'베사와 로미가 합의한 교대 기록을 마무리했다. 항만 사람들이 비바람에도 기록을 지키라며 방수 여행망토를 건넸다.',
  fail:'협약의 마지막 문장을 합의하지 못했다. 베사는 다시 논의할 날짜를 적고 물을 살피러 돌아갔다.',
  goodFlag:'cor133BShiftPact',badFlag:'cor133BShiftTried',need:['b36Roster','b36SmallBoats','b36Care','b36Repair','b36Detour','b36CostShare']},
 Y38C4:{item:'IT-R70B',stat:'will',diff:5,
  text:'리아가 돌아오는 길의 경비 표식을 점검하고 안전한 귀환로를 끝까지 확인한다',
  success:'오르만과 경비대는 위험한 비탈길의 표시를 함께 고쳤다. 경비대는 눈길에서 쓰던 장궁을 여행길의 호신 장비로 내주었다.',
  fail:'마을 밖 마지막 표식은 다음 순찰에서 확인하기로 했다. 누구도 무리하게 눈길로 되돌아가지는 않았다.',
  goodFlag:'cor133CNorthPath',badFlag:'cor133CNorthTried',need:['c38TrailRead','c38CartLocated','c38RouteMarked','c38RescuedFast','c38AnimalSpared','c38PeopleFirst']}
};
/* Old broad "road/village" descriptors occasionally disagree with the more
 * specific COR62/COR64 map site for an already-authored side quest. Keep the
 * site restriction, unlock, quest quota and refusal rules; fix discovery of
 * these three existing threads without allowing them in arbitrary regions. */
const cor133PriorSideCandidates=cor130SideCandidates;
cor130SideCandidates=function(){
 const base=cor133PriorSideCandidates();
 if(!state||state.status!=='active'||state.event!=='V100'||state.pending||state.combat||
    !state.route||!state.wildernessUnlocked||state.days>=COR39_PACING.sideIntakeCloses)return base;
 const t=cor130SideLedger(),here=cor60Ensure(),p=cor96SideState();
 const metas=COR17_THREAD_DATA[state.route]||[];
 const awaiting=metas.filter(m=>t.cor130Leads?.includes(m.key)&&t.threads?.[m.key]?.status==='available');
 if(awaiting.length>=2)return base;
 const reservedUsed=awaiting.reduce((sum,m)=>sum+cor96SideCost(m.key),0);
 const extras=[];
 for(const evId of Object.keys(COR133_SIDE_PRIZES)){
  const m=metas.find(x=>x.nodes?.includes(evId));if(!m||base.some(x=>x.key===m.key))continue;
  const q=t.threads?.[m.key],dest=cor60EventDestination(m.start,'thread');
  if(!q||q.status!=='available'||dest!==here||t.cor130Leads?.includes(m.key)||
     t.cor131Declined?.includes(m.key)||!cor96CanStart(m.key))continue;
  if(m.requiresThread&&t.threads?.[m.requiresThread]?.status!=='done')continue;
  const special=COR62_SITE_QUESTS.find(s=>s.site===dest);
  if(special&&!cor62Unlocked(dest))continue;
  if(p.count+awaiting.length>=COR96_SIDE_RULES.maxStarts||
     p.used+reservedUsed+cor96SideCost(m.key)>COR96_SIDE_RULES.budget)continue;
  extras.push(m);
 }
 return [...base,...extras];
};
for(const [id,cfg] of Object.entries(COR133_SIDE_PRIZES)){
 const ev=EVENT_MAP[id];if(!ev||!Array.isArray(ev.choices)||!ITEM_MAP[cfg.item])throw Error('COR133 missing side/item '+id);
 const c={text:cfg.text,stat:cfg.stat,diff:cfg.diff,success:cfg.success,fail:cfg.fail,
   ok:{flags:{[cfg.goodFlag]:true},item:cfg.item},no:{flags:{[cfg.badFlag]:true}},next:'@side'};
 // Only add conditional choice when the player previously made an appropriate effort
 // in this same story, rather than making a rare item available by simply arriving.
 // Any one of these verified earlier story choices makes the finale reward route available.
 c.cor133Any=cfg.need;c.cor133NoItem=cfg.item;
 if(!ev.choices.some(x=>x.text===c.text))ev.choices.push(c);
}
const COR133_FINALE_MEMORY={
 A:{cor133AClinicalDoc:'당신이 환자별 약품 인계 기준을 세웠던 일이 마지막 결정을 앞두고 다시 떠올랐다.',cor133AFarmerCase:'농가의 작업과 품삯을 기록했던 선택을 기억하는 사람이 있었다.',cor133ATradeLedger:'운송대의 정산 책임을 명확히 했던 기록이 마지막 자료에 포함되었다.'},
 B:{cor133BCivicSafety:'주민들이 합의한 안전 신호와 대피 순서가 마지막 수문 앞에도 전달되었다.',cor133BTradeSupply:'자재 조달을 직접 정리한 경험 덕분에 비용과 물량을 쉽게 속일 수 없었다.'},
 C:{cor133CMedicTriage:'당신이 부상자를 분류하고 돌보았던 일이 북방의 마지막 선택에서도 기준이 되었다.',cor133CRescueCorridor:'피난민을 살려 돌려보낸 순서를 타스린과 병사들이 기억하고 있었다.'}
};
const cor133PriorNarrative=cor17NarrativeForEvent;
cor17NarrativeForEvent=function(ev){
 let t=cor133PriorNarrative(ev);if(!state?.flags||!state?.route)return t;
 const final={A:'P46A13',B:'P46B13',C:'P46C13'};
 if(ev.id!==final[state.route])return t;
 const lines=Object.entries(COR133_FINALE_MEMORY[state.route]).filter(([k])=>state.flags[k]).map(([,v])=>v);
 if(lines.length)t+='\n\n'+lines.join(' ');return t;
};
window.__COR133_QA__=()=>({version:VERSION,mid:Object.fromEntries(Object.entries(COR133_MID_CHOICES).map(([k,v])=>[k,v.length])),side:Object.fromEntries(Object.entries(COR133_SIDE_PRIZES).map(([k,v])=>[k,v.item])),events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length,audit:audit()});

