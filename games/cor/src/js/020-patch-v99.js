
/* COR v0.0.99 — modest optional career milestones, not EH33 shared canon.
 * Keeps work limits, random market, combat, saves, hero paths and existing stories intact. */
const COR98_CAREER_SCENES=[
 {id:'P98V04',title:'창고의 비어 있는 칸',region:'마을 공동 창고',type:'생활·생업',
  text:'수레를 멈춘 농부가 빗물에 젖은 계량표를 펼쳤다. “당신이 여기서 몇 번이나 일했는지 기억해요. 오늘은 품삯을 더 주겠다는 부탁이 아닙니다. 이 빈칸을 누구 이름으로 채워야 할지 함께 봐 주겠어요?”\n\n이웃 농가 둘이 같은 창고 칸을 사용하기로 했지만 수확물이 섞인 뒤 장부에는 한 집의 이름만 남았다. 누가 잘못했다고 쉽게 말할 수 없는 상황이었다.',
  choices:[
   {text:'두 농가의 인수 표식과 계량 날짜를 대조한다',stat:'knowledge',diff:3,success:'빗물이 지운 자국 아래에서 두 집의 표식을 찾아냈다. 농부는 서두르지 않고 두 사람에게 장부를 다시 보여 준다. 정산이 끝나자 별도 수당이 지급됐다.',fail:'날짜를 완전히 확인하지는 못했다. 대신 서로 반박할 수 있는 원본 기록을 따로 남겼다. 농부가 들인 시간만큼 품삯을 건넸다.',ok:{gold:32,cor89Exact:true,flags:{cor98Career4Done:true,cor98Career4Outcome:'villageRecord'},rep:{merchant:1}},no:{gold:15,cor89Exact:true,flags:{cor98Career4Done:true,cor98Career4Outcome:'villagePending'}},next:'@resume'},
   {text:'두 집이 함께 보관함을 점검하도록 자리를 마련한다',stat:'speech',diff:2,success:'서로의 짐을 확인한 농가들은 칸을 나누어 쓰기로 했다. 농부는 당신에게 두 집이 모은 작은 사례금을 내밀었다.',fail:'말다툼이 끝나지는 않았다. 다만 둘은 다음 장날 함께 다시 만나겠다고 약속했다.',ok:{gold:27,cor89Exact:true,flags:{cor98Career4Done:true,cor98Career4Outcome:'villageShared'},rep:{merchant:1}},no:{gold:13,cor89Exact:true,flags:{cor98Career4Done:true,cor98Career4Outcome:'villageMeeting'}},next:'@resume'},
   {text:'창고 일의 결정은 농가 사람들에게 맡기고 떠난다',auto:true,result:'농부가 장부를 되찾아 두 집을 찾아간다. 당신은 남의 생업까지 책임지는 사람은 아니다.',ok:{flags:{cor98Career4Done:true,cor98Career4Outcome:'villageDeclined'}},next:'@resume'}]},
 {id:'P98C04',title:'엇갈린 배송 장부',region:'도시 서류방',type:'생활·생업',
  text:'서류방의 서기가 손때 묻은 장부 두 권을 나란히 놓았다. “지난번부터 일손을 거들었으니, 이제 이 서류가 누구의 생계에 닿는지도 알겠죠.”\n\n부두에 도착한 포목 한 꾸러미의 수령 날짜가 달라 운송인과 재봉사의 정산이 막혔다. 서기는 어느 한쪽을 벌주기보다 잘못 적힌 순간을 확인해 달라고 한다.',
  choices:[
   {text:'운송장과 창고 인계 시간을 대조한다',stat:'knowledge',diff:3,success:'두 장부 사이에서 실제 하역 시간을 확인했다. 서기는 미지급 품삯부터 처리한 뒤 당신에게 정산 수당을 건넸다.',fail:'옮긴 시각은 확정하지 못했다. 대신 미확인 항목을 따로 적어 부당한 독촉을 막았다. 작은 사례금만 받았다.',ok:{gold:34,cor89Exact:true,flags:{cor98Career4Done:true,cor98Career4Outcome:'cityRecord'},rep:{merchant:1}},no:{gold:15,cor89Exact:true,flags:{cor98Career4Done:true,cor98Career4Outcome:'cityPending'}},next:'@resume'},
   {text:'운송인과 재봉사가 직접 확인하도록 주선한다',stat:'speech',diff:2,success:'재봉사는 물건을 받았던 사람을 떠올렸고, 운송인은 수령 확인을 바로잡았다. 두 사람은 서류방에 소액의 수고비를 남겼다.',fail:'서로의 사정을 듣고도 결론은 미뤄졌다. 다음날 같은 탁자에 앉기로 했다.',ok:{gold:28,cor89Exact:true,flags:{cor98Career4Done:true,cor98Career4Outcome:'cityMediated'},rep:{merchant:1}},no:{gold:14,cor89Exact:true,flags:{cor98Career4Done:true,cor98Career4Outcome:'cityMeeting'}},next:'@resume'},
   {text:'판단을 서기에게 돌려주고 평소의 일을 이어간다',auto:true,result:'서기는 장부를 덮지 않고 다음 방문 때 다시 대조할 수 있도록 표시를 남겼다.',ok:{flags:{cor98Career4Done:true,cor98Career4Outcome:'cityDeclined'}},next:'@resume'}]},
 {id:'P98V08',title:'첫눈 전에 지킬 약속',region:'마을 공동 창고',type:'생활·생업',
  text:'창고 앞에는 수확물보다 빈 자루가 더 많았다. 여러 차례 품삯을 받으며 이곳을 드나든 당신에게 농부는 오래된 열쇠를 잠깐 맡긴다.\n\n“겨울에 남겨 둘 몫까지 오늘 팔면 장부는 깨끗하겠죠. 그렇지만 눈이 내린 뒤에 누가 이 창고로 돌아올까요?” 농가 사람들 앞에는 오늘의 현금과 나중의 식량이라는 서로 다른 계산이 놓여 있다.',
  choices:[
   {text:'판매 몫과 겨울 비축 몫을 구분한 장부를 만든다',stat:'knowledge',diff:4,success:'팔아도 되는 분량과 남겨야 할 자루가 구분됐다. 농가 사람들이 서명한 뒤 겨울 준비를 도운 보수를 챙겨 주었다.',fail:'예상 수확량이 맞지 않아 장부를 보류했다. 주민들은 일단 창고 자루를 다시 세기로 했고 노동의 대가만 지급했다.',ok:{gold:60,cor89Exact:true,flags:{cor98Career8Done:true,cor98Career8Outcome:'villageStores'},rep:{merchant:1}},no:{gold:24,cor89Exact:true,flags:{cor98Career8Done:true,cor98Career8Outcome:'villageRecount'}},next:'@resume'},
   {text:'농가들이 겨울 식량을 결정할 때 각자의 말을 듣는다',stat:'speech',diff:3,success:'여러 집이 먼저 필요한 식량을 말했고, 당장의 판매를 조금 줄이는 데 동의했다. 농부는 당신에게 정산 수당을 건넸다.',fail:'서로의 형편은 확인했지만 합의는 다음 장날로 미뤘다. 오늘의 수고비만 받았다.',ok:{gold:54,cor89Exact:true,flags:{cor98Career8Done:true,cor98Career8Outcome:'villageCouncil'},rep:{merchant:1}},no:{gold:22,cor89Exact:true,flags:{cor98Career8Done:true,cor98Career8Outcome:'villageDeferred'}},next:'@resume'},
   {text:'맡은 열쇠를 돌려주고 남은 여정을 선택한다',auto:true,result:'농부는 말없이 고개를 끄덕였다. 창고는 사람들 손에 돌아갔고 당신의 길은 아직 끝나지 않았다.',ok:{flags:{cor98Career8Done:true,cor98Career8Outcome:'villageFree'}},next:'@resume'}]},
 {id:'P98C08',title:'끝나지 않은 서류방의 하루',region:'도시 서류방',type:'생활·생업',
  text:'여덟 번째 일손을 보탠 뒤에도 서류방에는 낡은 운송장이 쌓였다. 서기는 미지급 임금 명단과 새로 맡아야 할 인계표를 한쪽씩 펼쳐 둔다.\n\n“이 일을 맡아 달라는 뜻은 아닙니다. 다만 누구의 이름을 지우느냐에 따라 내일 받을 품삯이 달라지지요.” 당신은 관청 관리도, 모든 분쟁의 재판관도 아니지만 이제 장부의 공백을 알아볼 수 있다.',
  choices:[
   {text:'확인된 지급액과 미확인 금액을 별도로 기록한다',stat:'knowledge',diff:4,success:'지난달 품삯 일부가 다른 항목에 잘못 합산된 사실이 드러났다. 지급을 다시 시작한 서기는 감사의 뜻으로 추가 수당을 건넸다.',fail:'서류 일부가 사라져 모두 확인할 수는 없었다. 서기는 남은 기록을 보관했고, 임시 수당을 지급했다.',ok:{gold:62,cor89Exact:true,flags:{cor98Career8Done:true,cor98Career8Outcome:'cityWages'},rep:{merchant:1}},no:{gold:24,cor89Exact:true,flags:{cor98Career8Done:true,cor98Career8Outcome:'cityHold'}},next:'@resume'},
   {text:'미지급 임금 당사자의 말을 차례로 듣게 한다',stat:'speech',diff:3,success:'사람들은 누가 언제 일했는지 서로 확인했다. 서기는 분쟁 중인 건과 지급 가능한 건을 나눴고 당신에게 추가 수당을 내주었다.',fail:'목소리가 높아졌지만 미지급 명단을 버리지는 않았다. 서기는 우선 수고비를 지급했다.',ok:{gold:55,cor89Exact:true,flags:{cor98Career8Done:true,cor98Career8Outcome:'cityHearing'},rep:{merchant:1}},no:{gold:22,cor89Exact:true,flags:{cor98Career8Done:true,cor98Career8Outcome:'cityMeeting'}},next:'@resume'},
   {text:'서류방에 자신의 자리를 만들지 않고 떠난다',auto:true,result:'서기는 장부를 간수하겠다며 작은 인사를 건넸다. 남은 서류는 그가 맡기로 했다.',ok:{flags:{cor98Career8Done:true,cor98Career8Outcome:'cityFree'}},next:'@resume'}]}
];
for(const ev of COR98_CAREER_SCENES){if(EVENT_MAP[ev.id])throw Error('COR98 duplicate '+ev.id);EVENTS.push(ev);EVENT_MAP[ev.id]=ev;}
function cor98CareerStage(){
 if(!state||state.status!=='active'||state.pending||state.combat||state.event!=='V100'||!state.route||state.days>=COR39_PACING.lastTurn)return 0;
 const place=cor16Where().id;if(place!=='capital'&&place!=='village')return 0;
 const f=state.flags||{},worked=f.cor92JobsDone||0;
 if(worked>=4&&!f.cor98Career4Done)return 4;
 if(worked>=8&&f.cor98Career4Done&&!f.cor98Career8Done)return 8;
 return 0;
}
const cor98PrevHub=cor16RenderHub;
cor16RenderHub=function(list){
 cor98PrevHub(list);
 const stage=cor98CareerStage();if(!stage)return;
 const place=cor16Where().id==='capital'?'C':'V';const id='P98'+place+(stage===4?'04':'08');
 const b=document.createElement('button');b.type='button';b.className='choice cor16-hub-choice cor98-career';
 const title=document.createElement('b');title.textContent=stage===4?'전에 일했던 곳에서 사람이 찾아왔다':'오래 쌓인 일손을 기억하는 사람이 있다';
 const desc=document.createElement('span');desc.textContent='생업 경험 '+stage+'회 이후 · 한 생애 한 번 · 수락/거절 선택 가능 · 추가 일감 한도를 소모하지 않음';
 b.append(title,desc);b.onclick=()=>cor16GoEvent(id,'local');
 const anchor=list.querySelector('button.cor92-job');if(anchor)anchor.after(b);else list.prepend(b);
};
const cor98PriorNarrative=eventNarrative;
eventNarrative=function(ev){
 let txt=cor98PriorNarrative(ev);
 if((ev.id==='P98V08'||ev.id==='P98C08')&&state?.flags?.cor98Career4Done){
  const f=state.flags;txt+='\n\n'+((f.cor98Career4Outcome||'').endsWith('Declined')?'지난번에는 일터의 결정을 사람들에게 남기고 떠났다. 그럼에도 당신이 거들었던 날들은 그들의 기억에 남았다.':'몇 차례 앞서 맡았던 작은 일의 결과가 장부 한쪽에 남아 있다. 그때의 정산이 모든 문제를 해결한 것은 아니다.');
 }
 return txt;
};
const cor98PriorConsequences=cor11Consequences;
cor11Consequences=function(){
 const old=cor98PriorConsequences(),f=state?.flags||{},pieces=[];
 if(f.cor98Career4Done)pieces.push(f.cor98Career4Outcome?.endsWith('Declined')?'여러 날 일손을 보탰지만 창고와 서류방의 결정은 그곳 사람들에게 남겼다.':'여러 차례 품삯을 받던 일터에서 임금과 물품의 기록을 확인하는 일을 맡아 한 번 더 손을 보탰다.');
 if(f.cor98Career8Done)pieces.push(f.cor98Career8Outcome?.endsWith('Free')?'오랫동안 이어 온 일감 끝에 남은 책임을 현지 사람들에게 돌려주고 길을 떠났다.':'일을 거듭하며 미뤄졌던 주민의 식량 또는 임금 문제를 정리할 단서를 남겼다.');
 return old+(pieces.length?'\n\n'+pieces.join(' '):'');
};
window.__COR98_QA__=()=>({version:VERSION,entries:EVENTS.length,careerEventIds:COR98_CAREER_SCENES.map(e=>e.id),stage:cor98CareerStage(),worked:state?.flags?.cor92JobsDone||0,stage4:state?.flags?.cor98Career4Done||false,stage8:state?.flags?.cor98Career8Done||false,gold:state?.gold,where:state?.route?cor16Where().id:null,audit:audit()});
