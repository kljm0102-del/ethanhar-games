
/* COR v0.0.224 — small, explicit vertical-slice experiment.
 * COR-only unapproved development candidate; never a change to EH34 canon.
 * Preserves all 15 existing main-story event definitions and all previous choices.
 * A completed B-black-sails story now leads to three authored port-life responses.
 * No new ending, monster, equipment, global stat rule, or official promotion.
 */
(()=>{
 'use strict';
 const ROUTE='B',STORY='B-black-sails';
 const newEvents=[
  {id:'P224B11',title:'귀항 다음 날의 명부',region:'발트하펜 · 귀항 부두',type:'생활 후속 사건',
   text:'부두의 아침은 어제의 싸움을 기다려 주지 않았다. 배를 수리할 목재가 들어왔고, 선원 가족들은 젖은 명부를 들고 서로의 이름을 확인했다. 호송 책임자는 화물 손실을 적은 장부와 선원들의 임금 명세서를 동시에 펼쳐 놓았다.\n\n“하나를 먼저 끝내야 합니다. 하지만 다른 하나가 없어지는 건 아닙니다.”\n\n당신이 배에서 내린 뒤에도, 그날 내린 판단의 책임은 이곳에 남아 있었다.',
   choices:[
    {text:'돌아온 선원과 실종자 가족의 말을 먼저 듣는다',auto:true,
     result:'선원은 다친 동료의 이름부터 불렀다. 기다리던 가족에게는 확인된 사실과 아직 모르는 일을 구분해서 전했다. 책임자는 임금 명세서를 다시 펼쳤다. 화물 장부는 잠시 뒤로 미뤘지만, 누구도 그 일이 사라졌다고 생각하지 않았다.',
     ok:{flags:{cor224CrewFirst:true}},next:'P224B12'},
    {text:'계약 화물과 보수·손실 내역부터 대조한다',auto:true,
     result:'계약서의 인수 목록과 실제 들어온 상자를 맞췄다. 보상받을 금액과 누락된 물건은 구분됐지만, 명부 가장자리에는 사람들의 이름이 그대로 남았다. 장부를 덮자 호송 책임자가 말했다. “이제 선원들에게도 설명해야 합니다.”',
     ok:{flags:{cor224CargoFirst:true}},next:'P224B12'},
    {text:'숨겼던 금화와 실제 손실을 맞춰 보고 책임자에게 사실을 밝힌다',auto:true,
     condition:'cor172B7_loot',
     result:'당신이 내놓은 금화의 출처를 듣자 책임자의 손이 멈췄다. 그가 즉시 용서하거나 처벌한 것은 아니었다. 먼저 어떤 선원과 화물이 피해를 입었는지 기록했고, 당신은 그 기록에 이름을 남겼다.',
     ok:{flags:{cor224Confessed:true}},next:'P224B12'}
   ]},
  {id:'P224B12',title:'남겨진 몫을 설명하는 날',region:'발트하펜 · 항만 기록실',type:'생활 후속 사건',
   text:'작은 기록실에는 빛이 한쪽 창으로만 들어왔다. 바깥에서는 배의 파손 부위를 두드리는 소리가 들렸다. 기록을 적을 사람들은 많았지만, 자신이 직접 보지 못한 일을 누군가의 이름으로 단정해서 적고 싶어 하지는 않았다.\n\n당신의 첫 판단을 들은 호송 책임자가 기록을 한쪽으로 밀어 두었다. “어제의 선택이 오늘 누구의 일을 바꾸었는지, 이왕이면 끝까지 보십시다.”',
   choices:[
    {text:'확인된 생환·실종 기록을 가족들과 함께 다시 읽는다',auto:true,condition:'cor224CrewFirst',
     result:'누군가는 한 이름을 손가락으로 짚다가 말을 잃었다. 기록에서 모르는 부분은 공백으로 남겼고, 확인된 생환자의 몫은 먼저 지급하도록 책임자에게 전달했다. 장부 밖에서 기다리던 사람들은 적어도 무엇이 아직 미정인지 알게 됐다.',
     ok:{flags:{cor224CrewRecord:true}},next:'P224B13'},
    {text:'선원들의 일을 기록하고, 미지급 임금 확인을 돕는다',auto:true,condition:'cor224CrewFirst',
     result:'파손된 돛을 손보던 선원은 자신이 어떤 일을 했는지 길게 설명하지 않았다. 당신이 그가 귀항할 때까지 맡았던 작업을 기록하자, 호송 책임자는 임금표에서 빠진 항목을 다시 찾아냈다.',
     ok:{flags:{cor224WagesChecked:true}},next:'P224B13'},
    {text:'계약상 손실과 생환자에게 돌아갈 몫을 따로 기록한다',auto:true,condition:'cor224CargoFirst',
     result:'같은 숫자를 두 번 적지 않기 위해 화물과 선원 임금 장부를 나누었다. 호송 책임자는 보상 청구를 서두르면서도 선원들에게 지급할 몫을 뒤로 미루지는 않았다. 항해를 함께한 사람들에게 설명할 근거가 생겼다.',
     ok:{flags:{cor224CargoRecord:true}},next:'P224B13'},
    {text:'손실을 확인한 사람들에게 기록을 공개하고 이견을 듣는다',auto:true,condition:'cor224CargoFirst',
     result:'화주 측은 빠진 상자를 가리켰고, 선원들은 어떤 상자를 끝내 붙잡을 수 없었는지 설명했다. 모든 주장이 같아지지는 않았지만, 적어도 기록의 공백을 서둘러 감추지는 않았다.',
     ok:{flags:{cor224PublicHearing:true}},next:'P224B13'},
    {text:'밝힌 사실을 기록에 남기고, 피해 당사자들의 요구를 듣는다',auto:true,condition:'cor224Confessed',
     result:'책임자는 문서를 접지 않았다. 피해자의 말과 당신이 스스로 밝힌 사실을 구분해 적었다. 그가 정한 것은 즉석의 용서가 아니라, 다음 절차에서 무엇부터 확인할지였다.',
     ok:{flags:{cor224Accountability:true}},next:'P224B13'}
   ]},
  {id:'P224B13',title:'부두에 남길 말',region:'발트하펜 · 수리 중인 호송선 옆',type:'생활 후속 사건',
   text:'호송선은 아직 수리 중이었다. 난간에는 새 밧줄이 얹혔고, 젖은 갑판을 말리기 위해 선원들이 천을 들어 올렸다. 지난 항해를 어떻게 기록할지는 한 사람의 말로 정해지지 않았다.\n\n호송 책임자는 당신이 작성에 참여한 명부를 건넸다. “떠나든 남든, 이 항해의 일을 끝까지 모른 척할 수는 없겠지요.”',
   choices:[
    {text:'확인한 기록을 남기고 담당자에게 인계한다',auto:true,
     result:'명부는 책임자의 책상으로 돌아갔다. 누구에게 얼마가 남았는지, 누가 아직 돌아오지 않았는지, 확인하지 못한 일은 무엇인지가 구분돼 있었다. 당신이 배를 떠난 뒤에도 그것을 확인할 수 있는 사람이 남았다.',
     ok:{flags:{cor224AfterwordRecorded:true,cor224PortAftermathDone:true}},next:'V100'},
    {text:'함께 항해한 사람들을 찾아가 직접 남은 말을 전한다',auto:true,
     result:'어떤 선원은 조용히 고개를 끄덕였고, 어떤 사람은 아직 받아들일 수 없다며 뒤돌아섰다. 그 반응을 하나의 평가로 묶을 수 없었다. 다만 함께 바다를 건넜던 사람들에게 당신은 자신의 선택을 직접 설명했다.',
     ok:{flags:{cor224AfterwordSpoken:true,cor224PortAftermathDone:true}},next:'V100'}
   ]}
 ];
 for(const e of newEvents){
  if(EVENT_MAP[e.id])throw new Error('COR224 event ID collision: '+e.id);
  EVENTS.push(e);EVENT_MAP[e.id]=e;
 }
 const prevNarrative=cor17NarrativeForEvent;
 cor17NarrativeForEvent=function(ev){
  let narration=prevNarrative(ev);
  if(!ev||!state||state.cor146?.story!==STORY)return narration;
  if(ev.id==='D204' && state.flags?.cor224PortDayAt===state.days){
   const memory=state.flags.cor224AfterwordRecorded?
    '어제 명부를 맡긴 부두 일꾼이 수선할 옷자락을 들고 지나가며 당신을 알아보았다. 그 기록이 다른 사람에게 전해질지는 아직 지켜봐야 했다.':
    state.flags.cor224AfterwordSpoken?
    '어제 말을 직접 들은 선원 하나가 부두 옆 시장에서 당신을 알아보았다. 모든 사람이 그날의 선택을 좋게 평가한 것은 아니었지만, 적어도 서로의 얼굴은 기억하고 있었다.':'';
   return (memory?memory+'\n\n':'')+narration;
  }
  if(ev.id==='P224B11'){
   const ending=state.flags?.cor172BEnding;
   const bridges={
    T:'지난 항해에서 살아 돌아온 선원들은 그날 누가 구조를 우선했는지 기억하고 있었다. 하지만 계약과 배의 손실은 아직 정리되지 않았다.',
    N1:'되찾은 화물이 창고에 쌓였어도, 돌아오지 못한 이들의 이름은 명부에 남아 있었다.',
    N2:'많은 선원이 살아 돌아왔지만, 잃은 화물을 둘러싼 질문은 여전히 항구를 떠돌았다.',
    B1:'수리해야 할 배와 빈 이름들 앞에서, 사람들은 쉽게 승리라고 말하지 못했다.',
    B2:'손에 남은 금화와 빈 명부는 서로 다른 장부에 적혀 있었다. 둘 사이의 관계를 피할 수는 없었다.'
   };
   return (bridges[ending]||'귀항의 결과는 항구에 남아 있었다.')+'\n\n'+narration;
  }
  if(ev.id==='P224B12'){
    const flags=state.flags||{};
    const lead=flags.cor224Confessed?'당신이 밝힌 금화의 출처 때문에 기록실의 공기는 무거웠다. 사람들은 먼저 사실관계를 확인하려 했다.':
     flags.cor224CrewFirst?'먼저 이야기를 들은 선원과 가족의 말이 명부에 남았다. 아직 확인하지 못한 이름도 있었다.':
     flags.cor224CargoFirst?'먼저 대조한 계약서의 수량이 어긋난 항목을 알려 주었다. 그러나 사람의 몫을 숫자 하나로 대신할 수는 없었다.':'';
    return (lead?lead+'\n\n':'')+narration;
  }
  if(ev.id==='P224B13'){
   const f=state.flags||{};
   const prior=f.cor224CrewRecord?'생환자와 실종자의 기록을 가족과 다시 확인했다.':f.cor224WagesChecked?'미지급 임금의 일부를 찾아 바로잡을 근거를 마련했다.':f.cor224CargoRecord?'선원 임금과 화물 손실을 나누어 기록했다.':f.cor224PublicHearing?'손실을 두고 서로 다른 의견이 나왔다. 아직 합의가 끝난 것은 아니었다.':f.cor224Accountability?'당신이 밝힌 사실이 문서에 남았다. 그에 따른 책임은 아직 남아 있었다.':'';
   return (prior?prior+'\n\n':'')+narration;
  }
  return narration;
 };
 function shouldOfferPortDay(){
  return state?.status==='active'&&state.cor146?.story===STORY&&
    state.flags?.cor224PortAftermathDone&&state.event==='V100'&&!state.pending&&!state.combat&&
    !state.flags?.cor224FirstLocalDay&&
    !state.travel?.storyNext&&!state.cor165?.activeSide;
 }
 function shouldOfferPortAftermath(){
  return state?.status==='active'&&state.cor146?.story===STORY&&state.flags?.cor172BFinished&&
    state.cor192Closing?.ack&&state.event==='V100'&&!state.pending&&!state.combat&&
    !cor227HasOngoingSide()&&!state.flags?.cor224PortAftermathStarted;
 }
 const prevRender=renderGame;
 renderGame=function(...args){
  if(shouldOfferPortAftermath()){
   state.flags.cor224PortAftermathStarted=true;
   const travel=cor16Travel();
   travel.mode='story';travel.activeEvent='P224B11';travel.storyNext=null;
   travel.place='capital';travel.lastPassage={forEvent:'P224B11',text:'호송선의 수리가 시작된 다음 날, 당신은 귀항 부두로 돌아왔다.'};
   state.event='P224B11';state.days++;
   if(!state.eventsSeen.includes(state.event))state.eventsSeen.push(state.event);
   logText('[항해 이후] 귀항한 사람들과 남은 문제를 확인하러 부두에 돌아왔다.');
   commit();
  }
  // Only the first step after the pilot can be proven to remain in the same port.
  // The older long-life roaming scheduler is still outside this pilot's verified scope.
  if(shouldOfferPortDay()){
   state.flags.cor224FirstLocalDay=true;
   const travel=cor16Travel();travel.mode='free';travel.activeEvent='D204';travel.place='capital';
   travel.lastPassage={forEvent:'D204',text:'며칠 뒤, 선원들의 임금과 잃은 화물의 기록을 맡긴 다음 부두 근처 임시 시장을 지났다. 바닷물에 젖은 소매를 고쳐야 한다는 말을 듣고 발길을 멈췄다.'};
   state.event='D204';state.days++;state.flags.cor224PortDayAt=state.days;
   if(!state.eventsSeen.includes(state.event))state.eventsSeen.push(state.event);
   logText('[지역 생활] 귀항 부두 인근에서 이어지는 작은 일을 마주했다.');
   commit();
  }
  return prevRender(...args);
 };
 window.__COR224_QA__=()=>({version:VERSION,story:state?.cor146?.story||null,event:state?.event||null,
   portStarted:!!state?.flags?.cor224PortAftermathStarted,portDone:!!state?.flags?.cor224PortAftermathDone,
   postFlags:Object.keys(state?.flags||{}).filter(k=>k.startsWith('cor224')),
   registered:['P224B11','P224B12','P224B13'].every(id=>!!EVENT_MAP[id]),
   totalEvents:EVENTS.length,audit:audit()});
})();

