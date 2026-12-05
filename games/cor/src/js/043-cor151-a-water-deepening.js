
/* COR v0.0.151 | ONE authored main deepening: A-water (황금 들판).
   Scope: newly created cor150 A-water lives only. All existing saves, 11 other regional
   mains, side quests, creature encounters, equipment, sprites and EH34 canon remain untouched. */
const COR151_STORY='A-water';
const COR151_EVENTS=[
 {id:'W15101',title:'빈 칸의 주인',region:'황금 들판 · 물길 아래쪽 농가',type:'COR 작품 전용 메인',
 text:'장부에는 큰 밭의 물길만 굵은 글씨로 남았다. 작은 밭을 일구는 노인은 수로를 처음 파던 날 자기 집에서도 일을 보탰다고 말했다. 그러나 그 집의 이름은 어느 쪽 명부에도 적혀 있지 않았다. 노인은 한 해의 수확보다, 자기 말을 아무도 듣지 않은 채 다시 물을 나누게 될까 걱정하고 있었다.\n\n이 일은 숫자를 맞추는 것으로 끝나지 않는다. 어느 증언을 받아들이느냐에 따라 제방을 고칠 사람도 달라진다.',
 choices:[
  {text:'장부의 빠진 부분을 확인하고 증언까지 적는다',stat:'knowledge',diff:2,success:'낡은 서명이 같은 날의 수리 기록과 이어졌다. 노인의 몫이 말뿐인 주장이 아님을 보여 주었다.',fail:'종이의 일부가 훼손되어 입증은 어렵다. 그래도 누가 무엇을 기억하는지는 적어 두었다.',ok:{flags:{cor151Proof:true}},no:{flags:{cor151MissingProof:true}},next:'A751'},
  {text:'큰 밭의 주인부터 만나 작은 농가의 말을 전한다',stat:'speech',diff:2,success:'서로 얼굴을 마주했고, 분배를 논의할 사람 둘이 늘었다.',fail:'대화는 차갑게 끝났다. 그럼에도 다음 회의에 작은 농가를 빼놓지 않겠다는 약속은 받았다.',ok:{flags:{cor151Witness:true}},no:{flags:{cor151Divided:true}},next:'A751'}]
 },
 {id:'W15102',title:'바닥을 파는 날',region:'황금 들판 · 낡은 제방',type:'COR 작품 전용 메인',
 text:'제방을 막아 둘 수 있는 시간은 길지 않았다. 한쪽에서는 삽과 돌을, 다른 쪽에서는 당장 옮겨야 할 곡식 자루를 세었다. 젖은 흙을 밟은 사람의 신발은 무거워졌고, 집에 돌아가야 할 사람의 표정도 어두워졌다. 공사를 무리하게 끝내면 다음 날 수확 인력이 모자랄 터였다.',
 choices:[
  {text:'오늘 고칠 구간과 내일 남길 구간을 나눠 작업한다',stat:'knowledge',diff:2,success:'물길의 중요한 틈부터 막고 사람들을 해 지기 전에 돌려보냈다.',fail:'예상한 곳보다 흙이 더 무너졌다. 작업이 늦었고 추가 자재가 필요하다.',ok:{flags:{cor151RepairPlan:true}},no:{flags:{cor151SupplyShort:true}},next:'A752'},
  {text:'당장 쓰지 못할 밭까지 살피며 인력을 설득한다',stat:'will',diff:3,success:'먼 밭의 사람들까지 수리 현장에 합류했다. 부름받지 못했던 집도 이제는 함께 일한다.',fail:'모두를 설득하지는 못했다. 공사가 길어지면서 일부 사람들은 약속을 의심했다.',ok:{flags:{cor151JoinedHands:true}},no:{flags:{cor151Divided:true}},next:'A752'}]
 },
 {id:'W15103',title:'한 짐만 남은 수레',region:'황금 들판 · 교역로 갈림길',type:'COR 작품 전용 메인',
 text:'늦게 도착한 운송대는 빈 수레를 끌고 오지 않았다. 돌 자루와 곡식 주머니 중 하나를 더 싣기 어려웠다는 것이다. 수리 재료를 마을로 보내면 일부 농가의 겨울 식량이 늦어진다. 곡식을 먼저 내려 주면 물길 공사가 더 길어진다. 운송대의 책임을 따지기 전에, 지금 수레를 어디로 돌릴지 결정해야 한다.',
 choices:[
  {text:'남은 돌을 수리 현장에 보내고 식량 보충을 약속한다',stat:'knowledge',diff:2,success:'돌은 제때 도착했다. 대신 당신은 나중에 식량을 더 구할 책임을 떠안았다.',fail:'돌 자루가 부족해 다른 마을에서 일부를 더 구해야 했다.',ok:{flags:{cor151StoneReady:true,cor151FoodOwed:true}},no:{flags:{cor151SupplyShort:true}},next:'W15104'},
  {text:'곡식을 먼저 나누고 수로 공사를 늦춰 진행한다',stat:'speech',diff:2,success:'작은 밭의 사람들도 식량을 받았다. 대신 늦어진 공사에 불만이 남았다.',fail:'곡식 배분이 지체됐다. 재료 부족도 완전히 해소되지 않았다.',ok:{flags:{cor151FoodShared:true,cor151LateRepair:true}},no:{flags:{cor151SupplyShort:true,cor151Divided:true}},next:'W15104'}]
 },
 {id:'W15104',title:'밤의 첫 물',region:'황금 들판 · 제방 아래',type:'COR 작품 전용 메인',
 text:'어두워진 뒤 임시 제방 안쪽에서 가느다란 물소리가 들렸다. 작은 밭의 소년이 먼저 알아챘다. 지금 수문을 닫으면 위쪽 밭의 물이 끊기고, 그냥 두면 아래쪽 둑이 밤새 버틸지 모른다. 횃불을 든 사람들은 결정을 기다린다.',
 choices:[
  {text:'위험을 알리고 사람들을 깨워 함께 보강한다',stat:'will',diff:2,success:'사람들이 모여 밤을 넘길 둑을 세웠다. 피곤한 얼굴에도 누군가를 빼놓았다는 원망은 적었다.',fail:'모두를 깨우는 데 시간이 걸렸다. 피해는 줄였지만 다음 날 일손을 빼야 했다.',ok:{flags:{cor151NightWatch:true}},no:{flags:{cor151LateRepair:true}},next:'A753'},
  {text:'비상 물길을 열어 작은 밭으로 물을 돌린다',stat:'agility',diff:3,success:'물이 옆 수로로 흘러 큰 붕괴를 막았다. 그러나 기록에 없던 물길이라 다음 날 설명이 필요하다.',fail:'돌 하나가 무너지며 밭의 일부가 잠겼다. 사람을 다치게 하지는 않았지만 손실은 남았다.',ok:{flags:{cor151SavedField:true,cor151NeedExplain:true}},no:{flags:{cor151FloodLoss:true}},next:'A753'}]
 },
 {id:'W15105',title:'약속의 목격자',region:'황금 들판 · 작은 마을회관',type:'COR 작품 전용 메인',
 text:'물 나눌 차례가 다시 돌아왔다. 누가 먼저 물을 쓰느냐 못지않게, 누구에게 책임을 물을 것인가가 문제였다. 종이를 펼친 사람의 손에 먹물이 묻었다. 누군가 손을 들고 “저번 밤 일을 누가 책임지겠느냐”고 물었다. 당신이 말하지 않으면 가장 말수가 적은 사람이 책임을 떠안을지도 모른다.',
 choices:[
  {text:'밤에 있었던 일과 물 사용 기록을 공개한다',stat:'knowledge',diff:2,success:'누가 무엇을 결정했는지 드러났다. 책임은 여러 사람에게 나뉘었고 논의가 계속될 수 있었다.',fail:'증거가 완전하지 않아 불신이 남았다. 그러나 빠진 내용까지 공개한 점은 기억되었다.',ok:{flags:{cor151OpenRecord:true}},no:{flags:{cor151OpenAttempt:true}},next:'A754'},
  {text:'작은 농가의 입장에서 손실을 설명하고 분담을 청한다',stat:'speech',diff:2,success:'바깥에 서 있던 집의 사람들이 안으로 들어와 이야기를 보탰다.',fail:'서로의 고집은 꺾이지 않았다. 그날 결정은 미뤄졌고 당신이 다음 만남을 맡게 됐다.',ok:{flags:{cor151SharedBurden:true}},no:{flags:{cor151PromiseDebt:true}},next:'A754'},
  {text:'확보한 기록을 바탕으로 재분배안을 제시한다',stat:'knowledge',diff:3,condition:'cor151Proof',success:'확인된 기록 덕분에 누가 얼마를 부담해야 하는지 끝내 합의할 수 있었다.',fail:'근거가 있어도 모두가 찬성하지는 않았다. 반대 의견까지 문서에 남겨야 했다.',ok:{flags:{cor151FairLedger:true}},no:{flags:{cor151OpenAttempt:true}},next:'A754'}]
 },
 {id:'W15106',title:'다음 계절에 남을 사람',region:'황금 들판 · 물길 옆',type:'COR 작품 전용 메인',
 text:'수로는 오늘 다시 흐른다. 그런데 일을 끝냈다는 소식만 기다리던 사람이 다음 계절의 점검은 누가 할지 묻는다. 이번에 얻은 금화는 당신 혼자 번 돈일 수도, 누군가 대신 흙을 팠기 때문에 생긴 돈일 수도 있다. 며칠 전 제방을 지킨 사람들은 다시 같은 일을 할 수 있을지 걱정한다.',
 choices:[
  {text:'기록을 남기고 공동 점검 날짜를 정한다',stat:'knowledge',diff:2,success:'다음 계절의 첫 점검자가 정해지고 책임이 한 사람에게 몰리지 않게 됐다.',fail:'모든 이의 날짜를 맞추진 못했다. 당신이 첫 점검에 다시 와야 한다.',ok:{flags:{cor151Inspection:true}},no:{flags:{cor151PromiseDebt:true}},next:'W15107'},
  {text:'당장 필요한 사람을 고용해 물길을 지킨다',stat:'speech',diff:3,success:'단기간 일할 사람이 생겼다. 다만 그 품삯을 다음 수확 전에 마련해야 한다.',fail:'일꾼이 모자라 당신이 더 오랫동안 남아야 한다.',ok:{flags:{cor151Workers:true,cor151FoodOwed:true}},no:{flags:{cor151LateRepair:true}},next:'W15107'}]
 },
 {id:'W15107',title:'다음 수확의 서약',region:'황금 들판 · 공동 물길',type:'COR 작품 전용 메인',
 text:'저녁 빛이 물 위에 걸릴 무렵, 농가 사람들은 완성된 제방을 둘러보았다. 당신이 지금 손을 떼더라도 그들은 내일 이 물을 나누어야 한다. 몇 번의 선택으로 얻은 기록, 사람들의 신뢰, 남긴 손실이 모두 이 마지막 약속에 걸려 있다.',
 choices:[
  {text:'지금까지 남긴 기록과 참여자를 공개하고 책임을 나눈다',stat:'knowledge',diff:2,success:'사람들이 다음 계절을 자신들의 일로 받아들였다. 당신 혼자 이름을 남기는 방식은 아니었다.',fail:'설명은 부족했지만 공개된 기록을 통해 다음 번 논의가 가능해졌다.',ok:{flags:{cor151FinalPledge:true}},no:{flags:{cor151FinalUncertain:true}},next:'W15108'},
  {text:'남은 위험을 직접 맡고 다음 점검을 약속한다 (준비 비용 4G)',stat:'will',diff:3,success:'위험을 떠안겠다는 말은 사람들의 마음을 조금 바꾸었다. 이제 정말 돌아와야 한다.',fail:'사람들은 당신의 뜻을 알지만 혼자 감당하기 어렵다고 말했다.',ok:{gold:-4,flags:{cor151FinalPledge:true,cor151PersonalCost:true}},no:{gold:-4,flags:{cor151FinalUncertain:true,cor151PersonalCost:true}},next:'W15108'}]
 },
 {id:'W15108',title:'밭 아래로 흐르는 내일',region:'황금 들판 · 물길 마지막 날',type:'COR 작품 전용 메인',
 text:'오늘의 일을 적은 종이가 아직 젖은 손에서 손으로 옮겨 갔다. 이곳에서 생긴 변화는 당신이 길을 떠난 다음에도 오래 남을 수도 있고, 새로운 갈등의 시작이 될 수도 있다.',
 choices:[
  {text:'다음 수확까지 남은 약속을 함께 지켜 보기로 한다',auto:true,condition:'cor151Strong',result:'모든 문제가 끝난 것은 아니다. 하지만 물을 쓸 사람들과 물을 지킬 사람이 서로의 이름을 알고 있다. 마을은 당신을 단독 영웅으로 부르지 않았다. 그편이 더 오래가는 약속이었다.',ok:{flags:{cor151WorkCompleted:true}},next:'A755'},
  {text:'부족했던 약속과 손실을 적고 다시 시작할 길을 남긴다',auto:true,condition:'cor151Fragile',result:'뜻대로 되지 않은 일도 감추지 않았다. 피해를 입은 집은 쉽게 웃지 않았지만, 다음 계절에 무엇을 고쳐야 하는지 남았다. 당신도 실패를 품고 다른 일을 시작할 수 있다.',ok:{flags:{cor151WorkCompleted:true}},next:'A756'}]
 }
];
for(const e of COR151_EVENTS){if(EVENT_MAP[e.id])throw Error('COR151 duplicate '+e.id);EVENTS.push(e);EVENT_MAP[e.id]=e;}
{
 const choices=COR151_EVENTS.find(e=>e.id==='W15106').choices;
 choices.push({...choices[0],condition:'cor151StoneReady',stat:'speech',
  text:'곡식을 기다린 농가와 공동 점검일을 조율한다',
  success:'곡식을 기다린 농가가 다음 점검에 참여하기로 했다. 곡식 보충은 남은 일로 기록했다.',
  fail:'농가와 점검일을 맞추지 못했다. 당신이 첫 점검에 다시 와야 한다.'});
}
// The v150 seamless authored-chapter bridge also recognizes the added chapters.
COR150_SOCIAL_IDS[COR151_STORY].push(...COR151_EVENTS.map(e=>e.id));
const COR151_INTERPOSE={A750:{A751:'W15101'},A751:{A752:'W15102'},A752:{A753:'W15103'},A753:{A754:'W15105'},A754:{A755:'W15106',A756:'W15106'}};
// Opt in only for lives started on this build. Earlier v150 saves keep their original seven-chapter route.
const COR151_OLD_START=startRun;
startRun=function(){
 COR151_OLD_START();
 if(state?.cor150){state.cor150.created='v0.0.151';commit();}
};
$('btn-create').onclick=startRun;
function cor151Current(){return !!(state?.cor150?.storyChosen&&state?.cor150?.created==='v0.0.151'&&state?.cor146?.story===COR151_STORY&&state?.status==='active');}
function cor151Evidence(){const f=state?.flags||{};return ['cor151Proof','cor151Witness','cor151RepairPlan','cor151JoinedHands','cor151StoneReady','cor151FoodShared','cor151NightWatch','cor151SavedField','cor151OpenRecord','cor151SharedBurden','cor151FairLedger','cor151Inspection','cor151Workers','cor151FinalPledge','cor147WaterRecord','cor147FarmTrust','cor147WaterRepair','cor147WaterFair','cor147WaterCare'].filter(k=>!!f[k]).length;}
function cor151Loss(){const f=state?.flags||{};return ['cor151MissingProof','cor151SupplyShort','cor151Divided','cor151FloodLoss','cor151PromiseDebt','cor151FinalUncertain'].filter(k=>!!f[k]).length;}
const COR151_OLD_NARRATIVE=cor17NarrativeForEvent;
cor17NarrativeForEvent=function(ev){
 let t=COR151_OLD_NARRATIVE(ev);
 if(!cor151Current()||!COR151_EVENTS.some(e=>e.id===ev?.id))return t;
 const f=state.flags;
 if(ev.id==='W15103')t+='\n\n'+(f.cor151RepairPlan||f.cor151JoinedHands?'제방에 남겨 둔 사람들이 돌아와 일손은 이어 갈 수 있다고 전했다.':'제방의 일손은 이미 지쳐 있었다. 다음 선택을 늦추면 다른 사람이 손해를 감당하게 된다.');
 if(ev.id==='W15105')t+='\n\n'+(f.cor151Proof?'예전에 찾아 둔 장부의 빈칸과 증언이 당신에게 있다. 이를 꺼내면 누구도 “몰랐다”고만 할 수는 없다.':'처음부터 충분한 기록은 모이지 않았다. 이번에는 남겨 둔 사실을 어디까지 말할지가 중요하다.');
 if(ev.id==='W15106')t+='\n\n'+(f.cor151StoneReady&&f.cor151FoodOwed?'돌을 먼저 보낸 날, 곡식을 보충하겠다는 약속이 남았다. 곡식을 기다린 농가가 당신을 다시 불렀다.':f.cor151FoodShared&&f.cor151LateRepair?'작은 밭에도 곡식이 돌아갔다. 그날 미룬 것은 제방 공사였다. 이제 다음 점검을 누가 맡을지 정할 차례다.':'그날의 물자 선택을 기억하는 사람들은 다음 점검을 누가 맡을지 조용히 기다렸다.');
 if(ev.id==='W15107')t+='\n\n'+(cor151Evidence()>cor151Loss()+2?'기록과 증인이 제각기 당신의 말을 뒷받침한다. 그래도 끝맺을 책임은 남았다.':'잃어버린 물자와 지연된 작업에 대한 불만이 남아 있다. 지금의 한마디로 모든 불신이 사라지지는 않을 것이다.');
 if(ev.id==='W15108')t+='\n\n'+(f.cor151Strong?'조금 모자란 곳이 있어도 다음 점검을 책임질 사람이 남았다.':'모두의 동의를 얻는 일은 끝내 어려웠다. 기록과 약속을 남긴 것은 다음 계절을 위해서다.');
 return t;
};
{
 const choice=EVENT_MAP.W15106.choices.find(c=>c.condition==='cor151StoneReady');
 choice.ok={...choice.ok,flags:{...choice.ok.flags,cor151FarmAgreed:true}};
 const legacy='['+EVENT_MAP.W15106.title+'] '+choice.text+' — '+choice.success;
 const priorChoices=cor105Choices;
 cor105Choices=function(ev){
  const list=priorChoices(ev), f=state?.flags;
  if(ev.id==='W15107'&&cor151Current()&&f.cor151StoneReady&&f.cor151FoodOwed&&
     f.cor151PromiseDebt&&!f.cor151FarmAgreed&&!f.cor151Inspection){
   const missed='['+EVENT_MAP.W15106.title+'] '+choice.text+' — '+choice.fail;
   if(state.log.some(line=>line.startsWith(missed))){
    return [...list,{...choice,text:'곡식을 기다린 농가에 첫 점검 날짜를 다시 제안한다',next:'W15108'}];
   }
  }
  if(ev.id!=='W15108'||!cor151Current()||!f.cor151Inspection||!f.cor151StoneReady) return list;
  if(!f.cor151FarmAgreed&&!state.log.some(line=>line.startsWith(legacy))) return list;
  const close=list.find(validChoice);
  if(!close) return list;
  return [...list,{...close,text:'농가와 첫 점검 기록을 확인하고 마무리한다',
   result:'곡식을 기다렸던 농가가 첫 점검일을 확인하고, 맡을 구간을 공동 기록에 적었다.\n\n'+close.result,
   ok:{...close.ok,flags:{...close.ok.flags,cor151FarmRecorded:true}}}];
 };
 const priorNarrative=cor17NarrativeForEvent;
 cor17NarrativeForEvent=function(ev){
  const text=priorNarrative(ev);
  if(ev?.id==='C733'&&state?.cor146?.story==='C-civic'){
   const prior=EVENT_MAP.C732;
   const disclosure=prior.choices.find(c=>c.text==='귀환자에게 허락받지 않고 가족에게 지난 행적을 설명한다');
   const boundary=ev.text.indexOf('주민들 앞에서');
   if(disclosure&&boundary>0){
    const entry='['+prior.title+'] '+disclosure.text+' — '+disclosure.result;
    if(state.log?.some(line=>line.startsWith(entry)))
     return text.replace(ev.text.slice(0,boundary),'가족과 마주 앉은 귀환자는 입을 다물었다. ');
   }
  }
  if((ev?.id==='A755'||ev?.id==='A756')&&cor151Current()&&state.flags.cor151StoneReady&&state.flags.cor151FoodOwed){
   return text+'\n\n'+(state.flags.cor151FarmRecorded
    ? '농가 사람이 공동 기록을 펴서 맡은 구간을 손으로 짚었다. “첫 점검 때 여긴 우리가 볼게요. 그런데 곡식은 언제 보충해 주실 건가요?”'
    : '돌을 먼저 보낸 날 곡식을 기다렸던 농가 사람이 돌아서는 당신을 불렀다. “우리 몫의 곡식은 언제 보충해 주실 건가요?”');
  }
  if((ev?.id==='A755'||ev?.id==='A756')&&cor151Current()&&state.flags.cor151FarmRecorded)
   return text+'\n\n공동 기록에는 그 농가가 확인한 첫 점검일과 맡을 구간이 남았다.';
  return text;
 };
}
// Remap only the newly-authored v150 A-water life; all older saved lives retain original transitions.
const COR151_PREVIOUS_NEXT=nextEvent;
nextEvent=function(){
 if(cor151Current()&&state.pending&&!state.pending.end&&!state.combat){
  const p=state.pending,id=state.event;
  const mapped=COR151_INTERPOSE[id]?.[p.next];if(mapped)p.next=mapped;
  if(id==='W15107'&&p.next==='W15108'){
   const evidence=cor151Evidence(),loss=cor151Loss();
   // A positive last roll cannot erase several earlier losses; a well-prepared life
   // may recover from one imperfect roll. Neither a single number nor profession locks success.
   const solid=(evidence>=5&&evidence>=loss+3)||(evidence>=4&&loss===0&&p.passed);
   state.flags.cor151Strong=solid;state.flags.cor151Fragile=!solid;
   state.cor151??={};state.cor151.waterOutcome=solid?'공동 물길의 지속 가능한 관리':'손실을 기록하고 다시 시작하는 물길';
   state.cor151.evidence=evidence;state.cor151.loss=loss;
   if(solid){state.flags.cor147WaterMajor=true;delete state.flags.cor147WaterModest;}
   else {state.flags.cor147WaterModest=true;delete state.flags.cor147WaterMajor;}
   logText('[물길의 결산] '+state.cor151.waterOutcome);
  }
 }
 return COR151_PREVIOUS_NEXT();
};
window.__COR151_QA__=()=>({version:VERSION,deepened:'A-water',main:state?.cor146?.story,scene:state?.event,addedEvents:COR151_EVENTS.length,storyEvents:COR150_SOCIAL_IDS['A-water'].length,flags:{strong:state?.flags?.cor151Strong,fragile:state?.flags?.cor151Fragile},impact:state?.cor151||null,events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length,audit:audit()});

