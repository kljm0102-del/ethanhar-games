/* COR v0.0.70: civilian/local relationship threads across physically distinct settlements.
   COR-only stories; no new nations or claims about shared-canon individuals. */
const COR67_SCENES=[{"id":"P67A01","route":"A","node":"easttown","depends":"A:herbal","title":"나디아의 편지와 빈 약재칸","text":"곡창 소도시의 장터에서는 약초를 말리는 냄새보다 젖은 곡물 냄새가 먼저 났다. 상인 오르만은 저울 옆에 놓인 편지를 펴고, 숲 가장자리 약초꾼 나디아의 이름을 확인했다. 당신이 나디아를 안다고 말하자 오르만은 약초 꾸러미 두 개를 옆으로 밀었다. “지난번에는 그분이 사람을 살리려고 남은 약을 모두 내놓았다지요. 그러면 이번에는 누가 그분에게 약을 보내야 합니까?”\n\n그는 가격표를 손가락으로 두드렸다. 창고에는 약재가 부족하지만 약재를 구할 돈이 없어서만은 아니었다. 연맹의 곡물 운송에 짐칸이 우선 배정되면서 작은 약방 물품은 뒤로 밀렸다. 오르만은 그 사정을 말하며도 누구를 탓해야 할지 몰라 했다. 저울 뒤에는 상처 입은 나귀를 씻겨 주는 아이가 있었다. 당신은 편지를 전하거나, 먼저 거래 기록을 확인해 볼 수 있다.","choices":[{"text":"오르만에게 물품 전달의 사정을 적어 달라고 한다","auto":true,"ok":{"flags":{"cor67_P67A01_done":true,"cor67_P67A01_choice1":true}},"result":"오르만은 작은 영수증에 수량과 운송 차례를 적었다. “그분도 누가 마음을 썼는지 알아야 할 테니까요.”","next":"@resume"},{"text":"빈 약재칸을 보고 필요한 물품만 물어본다","auto":true,"ok":{"flags":{"cor67_P67A01_done":true,"cor67_P67A01_choice2":true}},"result":"오르만은 종이에 세 가지 약재 이름을 적었다. “과하게 사들일 필요는 없어요. 당장 필요한 사람에게 닿으면 됩니다.”","next":"@resume"}]},{"id":"P67A02","route":"A","node":"eastwoods","depends":null,"title":"두 번 적힌 약방의 장부","text":"나디아의 약방은 지난번처럼 숲의 가장자리에 있었지만, 문고리 옆에는 낯선 나무판이 매달려 있었다. 판에는 약을 받으러 온 사람의 이름이 적혀 있고, 일부 이름에는 다른 손글씨로 표시가 덧붙어 있었다. 나디아는 당신의 얼굴을 보자 장부를 덮으려다가 손을 멈췄다. “소도시에 다녀왔다고 들었어요. 그쪽 사람들도 바쁘겠지요. 그래도 누구 하나를 놓치면, 다음번에 누가 대신 약을 써 주나요?”\n\n그는 약솥에 남은 달임물을 작은 병으로 나누었다. 같은 약초라도 갓 채취한 것과 보관해 둔 것의 쓰임이 달랐다. 당신이 가져온 정보가 어떤 종류든, 나디아는 먼저 병에 담긴 약의 양을 세었다. 이제 누가 얼마나 받았는지 기록하고, 소도시의 운송표와 약방의 장부를 맞춰야 한다. 숲의 사람과 도시의 사람은 서로 한 번도 만난 적 없는 사람을 위해 움직이고 있었다.","choices":[{"text":"나디아와 약방 명단을 대조하고 빈칸을 표시한다","auto":true,"ok":{"flags":{"cor67_P67A02_done":true,"cor67_P67A02_choice1":true}},"result":"나디아는 종이 두 장을 맞대고 고개를 끄덕였다. “지난번에도 장부가 사람을 다 담지 못했죠. 오늘은 적어도 몇 명은 빠지지 않겠어요.”","next":"@resume"},{"text":"나디아의 일을 돕고 지나가는 환자들의 말을 듣는다","auto":true,"ok":{"flags":{"cor67_P67A02_done":true,"cor67_P67A02_choice2":true}},"result":"나디아는 병 뚜껑을 닫으며 웃었다. “거창한 일은 아니지만, 내일도 이 불을 지필 수 있겠어요.”","next":"@resume"}]},{"id":"P67B01","route":"B","node":"southvillage","depends":"B:inn","title":"배삯 대신 내민 여관 장부","text":"강가 마을의 작은 나루에는 배 두 척이 밧줄로 묶여 있었다. 한 척은 화물을 가득 실었지만 다른 배는 빈칸이 많았다. 뱃사공 키렌은 당신이 아린의 여관에서 일어난 소동을 알고 있다는 말을 듣자 굳은 얼굴을 풀었다. “여관에서는 손님이 기다리고, 여기서는 배가 기다립니다. 기다리는 쪽에 왜 비용이 붙는지 늘 싸움이 나죠.”\n\n아린이 맡아 보관하던 손님의 짐표 한 장이 이곳에 흘러들었다. 뱃사공은 누가 비용을 냈는지보다 짐이 실제 어느 배에 실렸는지 확인하고 싶어 했다. 물을 건너는 사람들은 거창한 도시 정책에 관심이 없었다. 다만 자신의 짐이 사라지지 않고, 밤이 되기 전에 잠잘 방이 있기를 바랐다. 당신에게는 짐표를 되돌려주거나, 먼저 나루의 기록을 대조할 기회가 있다.","choices":[{"text":"짐표와 배의 출항 기록을 대조한다","auto":true,"ok":{"flags":{"cor67_P67B01_done":true,"cor67_P67B01_choice1":true}},"result":"키렌은 날짜가 서로 하루 어긋난 것을 확인했다. “아린에게 그냥 물건을 돌려주는 것보다 이걸 적어 주는 편이 낫겠군요.”","next":"@resume"},{"text":"키렌에게 여관으로 전할 말을 받아 적는다","auto":true,"ok":{"flags":{"cor67_P67B01_done":true,"cor67_P67B01_choice2":true}},"result":"뱃사공은 오늘 배에 탄 사람의 수와 다음 배의 시간을 적어 주었다. “누가 늦는 건지 서로 알아야지요.”","next":"@resume"}]},{"id":"P67B02","route":"B","node":"southtown","depends":null,"title":"아린의 등불 아래 다시 놓인 짐표","text":"수문 장터로 돌아오자 여관의 식당에는 늦게 들어온 손님들이 모여 있었다. 아린은 사람들이 들어올 때마다 의자 하나를 옮겼고, 서로 다른 도시의 화물 영수증이 같은 식탁 위에 올라와 있었다. 그가 당신을 알아보고 빈자리를 내주었다. “남쪽 마을에 다녀오셨나요? 키렌이 또 장부 때문에 투덜거렸을 텐데요.”\n\n아린은 짐표의 주인을 찾기 전에 여관 장부의 숙박일자를 펼쳤다. 짐을 맡긴 사람이 떠난 날과 나룻배가 출발한 날 사이에는 작은 빈칸이 있었다. 누군가는 그 빈칸을 이용해 운임을 더 받으려 했다. 그러나 아린은 먼저 분실된 짐 속에 담긴 가족의 물건부터 생각했다. “돈은 나중에 돌려받아도 돼요. 저 사람은 저 짐 때문에 돌아와 앉아 있는걸요.” 당신은 장부를 정리하거나, 직접 주인에게 사정을 설명할 수 있다.","choices":[{"text":"아린과 함께 숙박·출항 기록을 맞춰 본다","auto":true,"ok":{"flags":{"cor67_P67B02_done":true,"cor67_P67B02_choice1":true}},"result":"아린은 환불할 사람의 이름에 표시했다. 다음번에는 서류가 아니라 사람을 먼저 확인하겠다고 말했다.","next":"@resume"},{"text":"물건을 기다리던 손님에게 경위를 전한다","auto":true,"ok":{"flags":{"cor67_P67B02_done":true,"cor67_P67B02_choice2":true}},"result":"손님은 사라진 물건보다 누군가 찾고 있다는 사실에 먼저 안도했다. 아린은 식당 한구석에 작은 등불을 더 켰다.","next":"@resume"}]},{"id":"P67C01","route":"C","node":"northtown","depends":"C:shepherd","title":"양털 한 꾸러미가 지나간 초소","text":"군수 관문촌의 창고에는 병사들이 맡긴 두꺼운 담요와 주민들이 팔러 온 양털이 나란히 쌓여 있었다. 보급 담당은 당신에게 북방 길목 마을의 베라를 아느냐고 물었다. “지난번에 양떼를 지켰다지요. 그 양털은 어디까지 팔려 왔습니까?” 그는 물건을 빼돌리는 사람을 찾는 것이 아니라, 누가 먼저 추위를 견뎌야 하는지를 알고 싶어 했다.\n\n왕실군 물품에는 왕실 인장이, 변경백군 물품에는 다른 장부번호가 붙어 있었다. 그러나 눈보라가 오면 두 군대의 병사와 근처 주민 모두 같은 추위를 겪었다. 보급 담당은 한 쪽에 모든 물자를 몰아줄 수 없다고 설명했다. 한편 수선공은 베라가 보낸 양털을 만지며 이 정도면 아이들 장갑을 몇 켤레나 만들 수 있을지 셈했다. 당신은 물자 배분표를 확인하거나, 베라에게 필요한 수선 품목을 묻는 편지를 맡을 수 있다.","choices":[{"text":"두 군대의 장부와 민간 수선 표를 함께 확인한다","auto":true,"ok":{"flags":{"cor67_P67C01_done":true,"cor67_P67C01_choice1":true}},"result":"보급 담당은 자신의 표에 민간 수선 물량을 따로 적었다. “우리도 이 겨울을 혼자 지나는 건 아니니까요.”","next":"@resume"},{"text":"베라에게 돌려줄 수선공의 말을 적어 둔다","auto":true,"ok":{"flags":{"cor67_P67C01_done":true,"cor67_P67C01_choice2":true}},"result":"수선공은 필요 이상으로 양털을 받지 않겠다고 했다. 대신 가장 추운 집의 아이들에게 보낼 장갑을 약속했다.","next":"@resume"}]},{"id":"P67C02","route":"C","node":"northvillage","depends":null,"title":"베라가 새로 그린 양털길","text":"북방 길목 마을의 울타리에는 새로 깎은 양털 꾸러미가 매달려 있었다. 베라는 당신이 군수 관문촌에 들렀다는 말을 듣자 맨 먼저 다친 병사가 없었는지 물었다. “물건을 파는 일도 좋지만, 그걸 만드는 사람이 먼저 추위를 견뎌야 하잖아요.” 그는 낡은 장부를 펼쳐 지난번보다 조금 나아진 양떼의 수를 보여 주었다.\n\n한쪽에는 군수 관문촌으로 보내기로 한 양털, 다른 쪽에는 마을 아이들을 위해 남겨 놓은 양털이 표시돼 있었다. 베라의 손은 거칠었지만 숫자는 정성스럽게 적혀 있었다. 그는 고작 몇 꾸러미로 북방의 모든 겨울을 바꿀 수 없다는 걸 알고 있었다. 그래도 당신의 여행을 통해 멀리 있는 수선공의 사정을 알게 됐다. 이제 베라와 어떤 물건을 먼저 보내야 할지 이야기할 수 있다.","choices":[{"text":"베라와 마을 아이들의 몫을 먼저 정한다","auto":true,"ok":{"flags":{"cor67_P67C02_done":true,"cor67_P67C02_choice1":true}},"result":"베라는 양털 몇 묶음을 떼어 두었다. “다른 마을이 멀어도, 우리 옆집도 멀어지면 안 되지요.”","next":"@resume"},{"text":"남은 양털의 군수 운송 차례를 함께 정한다","auto":true,"ok":{"flags":{"cor67_P67C02_done":true,"cor67_P67C02_choice2":true}},"result":"베라는 작은 짐표를 걸었다. 이번에는 어떤 이름의 병사에게 돌아갈지도 적어 두었다.","next":"@resume"}]},{"id":"P67H01","route":"*","node":"home","depends":null,"title":"처음 걸어 나왔던 골목","text":"고향 마을의 우물가에는 당신이 처음 길을 떠날 때 보았던 돌이 그대로 놓여 있었다. 다만 그 옆에서 들리는 이야기는 그때와 조금 달랐다. 마을 사람들은 멀리서 들려온 소문을 저마다 다르게 전하고 있었고, 누군가는 당신에게 어느 길이 안전했는지 묻고, 누군가는 여행 가방에서 낡은 장갑을 꺼내 보였다.\n\n여관 앞에 앉은 노인은 당신이 돌아왔다는 소식을 듣고도 처음에는 쳐다보지 않았다. 그러다가 잔을 한쪽으로 밀며 말했다. “다녀왔다고 대단한 사람이 되는 건 아니오. 이 마을 바깥에도 사람이 산다는 걸 알았다면, 다음 길을 고를 때 그걸 생각하면 되겠지.” 당신은 멀리서 본 것을 자랑할 수도, 다른 마을 사람들의 안부를 전할 수도 있었다. 골목은 조용히 그 이야기를 기다렸다.","choices":[{"text":"다른 마을에서 만난 사람들의 안부를 전한다","auto":true,"ok":{"flags":{"cor67_P67H01_done":true,"cor67_P67H01_choice1":true}},"result":"노인은 당신이 말한 낯선 사람의 이름을 한 번 더 물었다. “그러면 그 사람도 어딘가에서 제 마을을 기억하고 있겠지.”","next":"@resume"},{"text":"고향 사람들에게 최근 바뀐 일이 있는지 묻는다","auto":true,"ok":{"flags":{"cor67_P67H01_done":true,"cor67_P67H01_choice2":true}},"result":"우물가에서 아이가 태어났다는 소식, 쓰러진 헛간을 고쳤다는 소식이 차례로 들렸다. 당신이 떠난 동안에도 시간이 흘렀다.","next":"@resume"}]}];
for(const e of COR67_SCENES){
 if(EVENT_MAP[e.id])throw Error('COR67 duplicate '+e.id);
 EVENTS.push({...e,type:'마을·인연',region:COR62_NODES[e.node].name});
 EVENT_MAP[e.id]=EVENTS[EVENTS.length-1];
}
function cor67ActuallyReturned(node){
 const travel=state?.travel?.cor60History||[];
 // A later arrival, rather than any arrival at some unrelated earlier time.
 for(let i=0;i<travel.length;i++)if(travel[i].from===node){
  for(let j=i+1;j<travel.length;j++)if(travel[j].to===node)return true;
 }
 return false;
}
// Correct legacy return recognition when saved history contains a prior arrival but no later return.
cor63WasRevisited=cor67ActuallyReturned;
function cor67Open(e){
 if(!state||state.status!=='active'||!state.route||state.event!=='V100'||state.pending||state.combat||state.eventsSeen.includes(e.id)||state.flags?.['cor67_'+e.id+'_done'])return false;
 if(cor60Ensure()!==e.node)return false;
 if(e.route==='*'){
  return state.eventsSeen.length>=10 && (state.travel?.cor60Visited||[]).length>=3 && cor67ActuallyReturned('home');
 }
 if(e.route!==state.route)return false;
 if(e.depends)return cor63ThreadDone(e.depends);
 const first='P67'+e.route+'01';
 return !!state.flags?.['cor67_'+first+'_done'] && cor67ActuallyReturned(e.node);
}
const cor67OldNarrative=cor17NarrativeForEvent;
cor17NarrativeForEvent=function(ev){
 let t=cor67OldNarrative(ev);
 if(!ev)return t;
 const m=/^P67([ABC])02$/.exec(ev.id);
 if(m){
  const r=m[1],one=!!state?.flags?.['cor67_P67'+r+'01_choice1'];
  const detail={
   A:one?'나디아는 당신이 가져온 운송 순서가 적힌 기록을 먼저 펼쳤다. 서로 다른 장부의 날짜를 마주 놓자 약재가 늦어진 이유를 조금 더 구체적으로 알 수 있었다.':'나디아는 당신이 적어 온 필요한 약재 목록을 읽고 다른 약의 대체 사용을 조심스럽게 설명했다.',
   B:one?'아린은 당신이 가져온 배의 출항 기록을 손가락으로 짚고 여관 장부와 날짜를 맞추었다.':'아린은 당신이 받아 적은 키렌의 말을 듣고 늦은 손님에게 새 배의 시각을 설명했다.',
   C:one?'베라는 당신이 확인한 공동 보급표를 읽고 두 군대의 요구와 마을의 사정을 하나씩 비교했다.':'베라는 수선공이 보낸 편지를 읽고 아이들의 장갑부터 세어 보기 시작했다.'
  }[r];t+='\n\n'+detail;
 }
 if(ev.id==='P67H01'){
  const start=ORIGINS.find(x=>x.id===state?.origin)?.name;
  if(start)t+='\n\n길을 떠나던 날 '+start+' 출신이라는 말은 당신을 소개하는 거의 전부였다. 이제는 그 뒤에 이름을 붙여 부를 사람들이 조금 생겼다.';
 }
 return t;
};
const cor67OldHub=cor16RenderHub;
cor16RenderHub=function(list){
 cor67OldHub(list);
 if(!state?.route||state.status!=='active'||state.event!=='V100'||state.pending||state.combat)return;
 const here=cor60Ensure();
 const open=COR67_SCENES.filter(cor67Open);
 if(open.length){
  const head=document.createElement('div');head.className='cor16-hub-label';head.textContent='전해진 소식과 다시 만난 사람';list.appendChild(head);
  for(const ev of open){
   const b=document.createElement('button');b.className='choice cor16-hub-choice cor67-local';
   b.innerHTML='<b>'+escapeHTML(ev.title)+'</b><span>'+escapeHTML('전에 알게 된 사람과 새로 전해진 소식 · 현장에서 이야기를 듣는다')+'</span>';
   b.onclick=()=>{if(cor67Open(ev))cor16GoEvent(ev.id,'local');};list.appendChild(b);
  }
 }
 const r=state.route,first=COR67_SCENES.find(x=>x.id==='P67'+r+'01'),last=COR67_SCENES.find(x=>x.id==='P67'+r+'02');
 if(first&&last&&state.flags?.['cor67_'+first.id+'_done']&&!state.flags?.['cor67_'+last.id+'_done']&&!state.eventsSeen.includes(last.id)&&last.node!==here){
  const p=document.createElement('p');p.className='cor16-travel-note cor67-trace';
  p.textContent='앞서 들은 소식의 뒷이야기는 '+COR62_NODES[last.node].name+'에서 확인할 수 있습니다. 길을 다시 찾아갈지는 당신의 선택입니다.';list.appendChild(p);
 }
};
window.__COR67_QA__=()=>({version:VERSION,scenes:COR67_SCENES.length,events:EVENTS.length,ends:Object.keys(ENDINGS).length,threads:Object.values(COR17_THREAD_DATA).flat().length,nodes:Object.keys(COR62_NODES).length,audit:audit()});

/* COR v0.0.70 — living roads and discoverable quests.
  Original character roles are preserved: NPC-002 Marena is an itinerant trader,
  NPC-011 Serin is a field healer. No NPC is at multiple locations simultaneously.
  These visits are COR-only variable encounters, not shared-world fixed history. */
const COR68_TRAVELERS=Object.freeze({
 marena:{npcId:'NPC-002',name:'마레나',cadence:7,route:['capital','eastroad','eastvillage','easttown','eastvillage','eastroad','capital','southroad','southtown','southvillage','southtown','southroad','capital','northroad','northvillage','northtown','northvillage','northroad'],intro:'행상인',first:'P68M1',second:'P68M2'},
 serin:{npcId:'NPC-011',name:'엘바',cadence:9,route:['northtown','northvillage','northroad','capital','northroad','northvillage'],intro:'종군 치료사',first:'P68S1',second:'P68S2'}
});
// Adjacent stops are compulsory, including a loop's final-to-first segment.
for(const [key,c] of Object.entries(COR68_TRAVELERS)){
 if(!NPCS.some(n=>n.id===c.npcId))throw Error('COR68 unknown NPC '+c.npcId);
 for(let i=0;i<c.route.length;i++)if(!COR61_EDGES[[c.route[i],c.route[(i+1)%c.route.length]].sort().join('|')])throw Error('COR68 impossible NPC road '+key+' '+c.route[i]);
}
const COR68_EVENTS=[
 {id:'P68M1',npc:'marena',title:'여러 장터를 지나는 행상인의 수레',text:`다른 마을의 물가에 길을 오래 달린 수레가 서 있었다. 수레 바퀴 하나에는 지난번에 없던 천 조각이 감겨 있었고, 손잡이에는 물에 젖었다 말라붙은 곡물 가루가 묻어 있었다. 수레 주인은 자신을 마레나라고 소개하며 손에 쥔 가격표를 내려놓았다. “길이 어디서 갈라지는지만 외워 두면 사람이 사는 데가 보이지요. 하지만 그곳의 사정까지 아는 건 다른 일이에요.”\n\n그녀는 어느 마을에서는 약값보다 운임이 더 비싸고, 어느 관문에서는 병사들의 수선비가 장부보다 늦게 지급된다고 설명했다. 자신의 수레에 무엇을 싣고 다니는지보다, 그 물건을 기다리는 사람들이 누구인지를 먼저 이야기했다. 장터의 아이가 말을 먹일 풀을 가져오자 마레나는 작게 웃었다. 당신은 지나온 길의 사정을 듣거나, 앞길에서 조심할 것을 물어볼 수 있다.`, choices:[['마레나에게 다른 마을의 장터 소식을 묻는다','마레나는 작은 저울추를 올려 놓으며 대답했다. “값은 장소마다 다르지만, 약속을 지키지 못하는 사람은 어디에나 있어요. 직접 가 보면 누가 기다리는지 알겠지요.”'],['다음 길의 순찰과 위험한 샛길을 묻는다','마레나는 길가 돌비와 나루의 물때를 짚었다. “왕도를 돌아가면 늦어도 순찰이 있지요. 빠른 길은 운이 좋을 때만 빠릅니다.”']]},
 {id:'P68M2',npc:'marena',title:'두 번째 길목에서의 인사',text:`한 번 스쳐 지나간 뒤로 여러 거점을 건넜다. 당신이 다시 마레나를 발견했을 때 수레에는 예전과 다른 물건이 실려 있었다. 그녀는 당신이 먼저 말을 꺼내기 전에 빈 마구간을 가리켰다. “이번에는 말을 쉬게 할 차례예요. 지난번에는 내가 길을 알려 줬으니, 오늘은 당신이 겪은 길을 들을까요?”\n\n장터 사람들은 이 여자가 어느 나라에서 왔느냐보다 제때 물건을 실어 오는지를 궁금해했다. 마레나는 혁명한 동부의 새 서류와 남부 도시동맹의 나루 계약서가 서로 다르다는 사실을 이야기했다. 그녀는 어느 편이 반드시 옳다고 쉽게 말하지 않았다. 길을 이용하는 사람의 사정이 다르기 때문이다. 당신은 그녀에게 지난번 만난 이의 안부를 전하거나, 무사히 길을 이어 가기를 빌어 줄 수 있다.`, choices:[['지나온 길에서 만난 사람들의 소식을 전한다','마레나는 적어 두었던 이름 옆에 작은 표시를 했다. “거래를 떠나서도 누군가 안부를 물어 준다는 건 오래 남아요.”'],['서로의 여행이 안전하기를 바란다','마레나는 고삐를 조금 늦추며 고개를 끄덕였다. “다시 만나지 않더라도, 당신이 걷는 길 어딘가에 물건은 닿을 겁니다.”']]},
 {id:'P68S1',npc:'serin',title:'호송대에서 내려온 치료사',text:`북방의 보급 마차가 왕실 표지가 남은 길목에 멈췄다. 병사의 망토를 정리하던 치료사 엘바는 손에 묻은 약초 즙을 물로 씻으며 쓰러질 듯 앉아 있는 짐꾼부터 살폈다. 그녀는 자신이 왜 여기 왔는지 대단한 설명을 하지 않았다. “상처 입은 사람이 여기 있으니까요. 멀리서 군복을 입었다는 이유만으로 먼저 치료할 수는 없지요.”\n\n마차 안에는 왕실군과 변경백군이 함께 쓰는 붕대 상자가 있었지만, 낡은 상자의 경첩을 고친 것은 근처 민간 수선공이었다. 엘바는 병사들만으로 길이 유지되는 것은 아니라고 조용히 말했다. 그녀는 앞으로 며칠 더 호송대를 따라가야 한다. 지금은 치료가 끝난 사람의 이송을 도울지, 급한 짐을 부리는 일을 거들지 선택할 수 있다.`,choices:[['엘바가 다친 짐꾼을 옮기는 일을 돕는다','엘바는 짐꾼이 앉을 자리를 마련한 뒤 “잠깐 손을 빌려 줘서 고맙습니다.”라고 말했다. 그녀는 다친 사람을 두고 더 깊은 산길로 향하지 말라고 당부했다.'],['붕대 상자를 옮기고 다음 보급처를 묻는다','엘바는 수선공에게 돌려줄 빈 상자 하나를 따로 놓았다. “우리는 물건만 받는 게 아니라, 언젠가는 그 물건을 고친 사람에게도 돌아가야 해요.”']]},
 {id:'P68S2',npc:'serin',title:'치료사의 다시 묶인 짐',text:`예전에 엘바와 마주쳤던 곳은 이미 멀어졌다. 이번에는 그녀가 다른 길목의 처마 아래에서 젖은 붕대를 말리고 있었다. 엘바는 당신을 알아보고 처음 만났던 날의 짐꾼이 다시 걸을 수 있게 됐다고 말했다. “그 사람은 집으로 돌아갔어요. 어디서 왔느냐는 서류보다 누구에게 돌아가느냐는 말이 더 중요했지요.”\n\n그녀는 자신도 곧 새 호송대와 움직일 거라고 했다. 관문을 지키는 두 군대의 보급 담당자들은 서로 다른 장부를 갖고 있지만, 다친 사람에게 쓰는 천의 질까지 다를 수는 없다. 엘바는 당신이 지나온 곳의 소식을 듣고 싶어 한다. 서로 다른 길을 걷다가 다시 만난 사람들 사이에는 꼭 거대한 약속이 필요한 것은 아니었다.`,choices:[['지난번 호송에서 만난 사람들의 안부를 전한다','엘바는 붕대 가방을 덮으며 조용히 웃었다. “그 이름을 기억해 주는 사람이 한 명 더 있군요.”'],['앞으로 가는 길에서 가장 걱정되는 것을 묻는다','엘바는 지도를 접었다. “사람들이 다친 뒤에만 만나지 않으면 좋겠어요. 무사히 돌아온 일도 이야기할 수 있으면 더 좋고요.”']]}
];
const COR68_RUMOR={id:'P68RUMOR',title:'여관과 길목에서 들린 작은 소식',region:'거점의 생활',type:'길 위의 소문',text:`지나가는 사람들이 서로 다른 이야기를 한꺼번에 늘어놓는다. 누군가는 그 말을 믿고 짐을 싸고, 누군가는 오래된 일이라며 손을 내젓는다. 같은 길을 가더라도 저마다 돌아올 곳과 기다리는 사람이 다르기 때문이다. 당신은 그중 하나를 조금 더 귀 기울여 들을 수 있다.`,choices:[{text:'사람들이 가리킨 곳과 인물의 이름을 기억해 둔다',auto:true,result:'당신은 들은 말을 짧게 적어 두었다. 소문이 사실인지, 가 볼 만한 곳인지는 직접 결정할 일이다.',next:'@resume'},{text:'지금은 다른 일을 하기로 한다',auto:true,result:'이야기들은 뒤로 멀어졌지만 길은 그대로 이어졌다. 언젠가 다시 들을 수도 있는 이야기였다.',next:'@resume'}]};
for(const e of COR68_EVENTS){
 const o={id:e.id,title:e.title,region:'여행길',type:'떠도는 인연',text:e.text,choices:e.choices.map(([t,result],i)=>({text:t,auto:true,result,ok:{flags:{['cor68_'+e.id+'_choice'+(i+1)]:true}},next:'@resume'}))};
 if(EVENT_MAP[o.id])throw Error('COR68 duplicate '+o.id);EVENTS.push(o);EVENT_MAP[o.id]=o;
}
if(EVENT_MAP[COR68_RUMOR.id])throw Error('COR68 rumor duplicate');EVENTS.push(COR68_RUMOR);EVENT_MAP[COR68_RUMOR.id]=COR68_RUMOR;
function cor68Hash(x){return cor47Hash(String(x))>>>0;}
function cor68TravelerSite(key,day=state?.days||1){
 const person=COR68_TRAVELERS[key];if(!person)return null;
 const shift=cor68Hash((state?.runId||'')+'|'+key+'|cor68')%person.route.length;
 const index=(shift+Math.floor(Math.max(0,day-1)/person.cadence))%person.route.length;
 return person.route[index];
}
function cor68TravelerReady(key){
 const p=COR68_TRAVELERS[key],t=state?.travel;if(!p||!t||!state?.route||state.status!=='active'||state.days<9)return null;
 if(key==='serin' && state.route!=='C')return null; // military healer's C-local story only
 const seen=Number(t.cor68Met?.[key]?.count||0),prev=t.cor68Met?.[key];
 if(seen>=2 || (seen===1 && (state.days-prev.day<13 || cor60Ensure()===prev.node)))return null;
 const id=seen===0?p.first:p.second;
 if(seen===1 && !state.eventsSeen.includes(p.first))return null;
 return cor68TravelerSite(key)===cor60Ensure()?id:null;
}
function cor68ThreadClues(){
 if(!state?.route)return [];
 const t=cor16Travel(),here=cor60Ensure();
 return (COR17_THREAD_DATA[state.route]||[]).map(m=>{
  const st=t.threads?.[m.key]||{},next=st.next||m.start;
  if(st.status==='done'||st.status==='expired')return null;
  // Do not direct someone to an unopened settlement or an unavailable side story.
  if(st.status!=='active'){
   if(state.days>=COR39_PACING.sideIntakeCloses)return null;
   if(m.requiresThread&&t.threads[m.requiresThread]?.status!=='done')return null;
   const old={A:{'A:herbal':'E006','A:warehouse':'E009','A:errand':'E006'},B:{'B:mill':'B001','B:inn':'B003','B:errand':'B002'},C:{'C:shepherd':'C001','C:beacon':'C003','C:errand':'C002'}};
   const eligibility=old[state.route]?.[m.key];
   if(!(eligibility&&state.eventsSeen.includes(eligibility))&&!( /:(?:cor34|cor36|cor37|cor38):/.test(m.key)&&state.wildernessUnlocked))return null;
  }
  const dest=cor60EventDestination(next,'thread');if(!dest||!COR62_NODES[dest]||!COR62_NODES[here]||!cor62Unlocked(dest))return null;
  const nearby=dest===here?3:COR62_NODES[here].neighbors?.includes(dest)?2:1;
  const progress=st.status==='active'?4:0;
  return {key:m.key,name:m.name,site:dest,hint:m.hint,status:st.status||'available',score:nearby+progress};
 }).filter(Boolean);
}
function cor68PickRumor(){
 const candidates=cor68ThreadClues();if(!candidates.length)return null;
 const t=cor16Travel(),known=t.cor68RumorKnown||{};
 const fresh=candidates.filter(c=>!known[c.key]);const pool=fresh.length?fresh:candidates;
 const max=Math.max(...pool.map(x=>x.score));const eligible=pool.filter(x=>x.score>=max-1);
 const ix=cor68Hash(state.runId+'|'+state.days+'|'+cor60Ensure())%eligible.length;
 return eligible[ix];
}
function cor68RumorEnabled(){
 if(!state?.route||state.status!=='active'||state.days<5||state.event!=='V100'||state.days>=COR39_PACING.roamingCloses)return false;
 if(!['village','capital','road'].includes(COR62_NODES[cor60Ensure()]?.area))return false;
 const t=cor16Travel();return state.days-(t.cor68LastRumorDay||-99)>=7 && cor68ThreadClues().length>0;
}
const cor68OldNarrative=cor17NarrativeForEvent;
cor17NarrativeForEvent=function(event){let txt=cor68OldNarrative(event);
 if(event?.id==='P68M1' && state?.eventsSeen?.some(id=>['E001','E003','A201','V201'].includes(id)))txt+='\n\n마레나는 전에 당신과 마주쳤던 일을 뒤늦게 떠올렸다. 이번에는 약품 상자가 아닌 다른 마을의 짐표를 들고 있었지만, 먼저 안부를 묻는 목소리는 같았다.';
 if(event?.id==='P68RUMOR'){
  const x=state?.travel?.cor68CurrentRumor;
  if(x)txt+='\n\n여관 주인과 마부가 '+COR62_NODES[x.site].name+'에서 들려왔다는 이야기를 나눴다. “'+x.hint+'”\n\n먼 곳의 일이 지금 당신에게도 중요한지는 알 수 없다. 하지만 '+x.name+'(이)라는 말과 그 장소의 이름을 듣자 누군가 실제로 도움을 기다리고 있을지 궁금해졌다. 길은 여러 갈래이며 왕도를 거치지 않고 이어지는 길도 있다.';
 }else if(/^P68[MS][12]$/.test(event?.id||''))txt+='\n\n지금 이곳은 '+COR62_NODES[cor60Ensure()].name+'이다. 사람들은 하루만 머물기도, 물자와 사람을 싣고 며칠씩 이동하기도 한다.';
 return txt;
};
const cor68OldWander=cor16Wander;
cor16Wander=function(type){
 if(!requireFresh()||!state||state.pending||state.event!=='V100')return;
 if(state.days>=COR39_PACING.roamingCloses)return cor68OldWander(type);
 const person=Object.keys(COR68_TRAVELERS).find(k=>cor68TravelerReady(k));
 if(person && draw(100)<=24){
  const t=cor16Travel();t.cor68Met??={};const prev=t.cor68Met[person];
  const id=cor68TravelerReady(person);t.cor68Met[person]={count:(prev?.count||0)+1,day:state.days+1,node:cor60Ensure()};
  cor16GoEvent(id,'free');return;
 }
 if(cor68RumorEnabled() && draw(100)<=22){
  const t=cor16Travel(),clue=cor68PickRumor();if(clue){
   t.cor68CurrentRumor=clue;t.cor68LastRumorDay=state.days+1;
   t.cor68RumorKnown??={};t.cor68RumorKnown[clue.key]=(t.cor68RumorKnown[clue.key]||0)+1;
   t.cor68RumorLog??=[];t.cor68RumorLog.push({key:clue.key,node:cor60Ensure(),target:clue.site,step:state.days+1});t.cor68RumorLog=t.cor68RumorLog.slice(-24);
   cor16GoEvent('P68RUMOR','free');return;
  }
 }
 return cor68OldWander(type);
};
const cor68OldHub=cor16RenderHub;
cor16RenderHub=function(list){
 cor68OldHub(list);
 if(!state?.route||state.status!=='active'||state.event!=='V100')return;
 const here=cor60Ensure(),t=cor16Travel();
 // Only a hearsay reminder, not an omniscient quest list or a mandatory location marker.
 const last=t.cor68RumorLog?.at(-1),now=state.days;
 if(last && now-last.step<=18 && t.threads?.[last.key]?.status!=='done'){
  const p=document.createElement('p');p.className='cor16-travel-note cor68-hearsay';
  p.textContent='얼마 전 들은 이야기: '+(COR17_THREAD_DATA[state.route]||[]).find(x=>x.key===last.key)?.name+' · '+COR62_NODES[last.target].name+'에서 자세한 사정을 확인할 수도 있습니다. 다른 일을 선택해도 괜찮습니다.';
  list.appendChild(p);
 }
 // An occasional road companion is not marked as a quest giver every time the board is rendered.
 const near=Object.keys(COR68_TRAVELERS).filter(k=>cor68TravelerReady(k)&&cor68TravelerSite(k)!==here);
 if(near.length && now%6===0){const p=document.createElement('p');p.className='cor16-travel-note cor68-road-news';p.textContent='멀리서 행상과 호송대의 이동 소식이 들린다. 익숙한 사람도 다른 길 위에 있을지 모른다.';list.appendChild(p);}
};
window.__COR68_QA__=()=>({version:VERSION,travelers:Object.keys(COR68_TRAVELERS).length,newEvents:COR68_EVENTS.length+1,events:EVENTS.length,endings:Object.keys(ENDINGS).length,threads:(COR17_THREAD_DATA[state?.route]||[]).length,marenaSite:state?.route?cor68TravelerSite('marena'):null,serinSite:state?.route?cor68TravelerSite('serin'):null,rumors:state?.travel?.cor68RumorLog?.length||0,audit:audit()});

/* COR v0.0.70 — regional people, lived-in leads, weighted encounters, earned rare gear.
   All events are COR per-life possibilities. Do not promote into shared-world fixed canon. */
const COR69_NPCS=[["NPC-020","로하","떠돌이 길잡이","왕국 간선로·북동 구릉길","안전한 순찰길을 알고 있지만 무턱대고 위험을 권하지 않는 유랑 모험가"],["NPC-021","도비르","마차 수리공","왕도·동쪽 곡창로","물자를 싣고 온 마차의 바퀴와 축을 고치며 장터를 오가는 수리공"],["NPC-022","메르자","계약서 전달꾼","발트하펜 수로 일대","한 도시에서 다른 도시로 배달된 서류의 도착 여부를 꼼꼼히 확인하는 전달꾼"],["NPC-023","이보","북방 편지 배달인","재의 변경백령 보급로","초소와 민가 사이에서 가족의 편지·수선 의뢰를 전달하는 부지런한 배달인"]];
for(const [id,name,role,region,desc] of COR69_NPCS){
 if(NPCS.some(n=>n.id===id))throw Error('COR69 duplicate NPC '+id);
 NPCS.push({id,name,role,region,desc});
}
const COR69_TRAVELERS={"roha":{"npcId":"NPC-020","cadence":5,"route":["capital","eastroad","ridgepass","northtown","northvillage","northroad","capital","southroad","southtown","crossford","easttown","ridgepass","eastroad"],"first":"P69R1","second":"P69R2"},"dobir":{"npcId":"NPC-021","cadence":7,"route":["home","capital","eastroad","eastvillage","easttown","eastvillage","eastroad","capital"],"first":"P69D1","second":"P69D2"},"merja":{"npcId":"NPC-022","cadence":6,"route":["southroad","southtown","southvillage","southhamlet","southtown","crossford","easttown","crossford","southtown"],"first":"P69M1","second":"P69M2"},"ibo":{"npcId":"NPC-023","cadence":6,"route":["northroad","northvillage","northtown","northhamlet","northvillage","northroad","capital"],"first":"P69I1","second":"P69I2"}};
for(const [key,p] of Object.entries(COR69_TRAVELERS)){
 if(!NPCS.some(n=>n.id===p.npcId))throw Error('COR69 missing NPC '+key);
 for(let i=0;i<p.route.length;i++)if(!cor61Edge(p.route[i],p.route[(i+1)%p.route.length]))throw Error('COR69 impossible road '+key+' '+p.route[i]);
}
const COR69_SCENES=[{"id":"P69R1","npc":"로하","title":"두 갈래 길에서 만난 길잡이","text":"낮은 돌비석 앞에서 여행자가 신발에 묻은 흙을 털고 있었다. 그의 배낭에는 같은 끈으로 여러 번 묶어 고친 지도가 매달려 있었다. 로하는 자신을 길잡이라고 소개했지만, 위험한 길을 많이 안다는 것을 자랑하지 않았다. ‘곧장 가는 사람이 반드시 먼저 도착하는 건 아니에요. 이 길은 작년에 비가 왔을 때 수레 셋을 돌려보냈거든요.’\n\n왕도를 돌아가는 길에는 경비병의 순찰과 역참이 있지만, 구릉길에는 밤을 보낼 곳이 일정치 않다고 했다. 그는 북방에서 편지를 기다리는 가족과 동부에서 곡식을 기다리는 마부를 모두 만났다고 덧붙였다. 그중 누구의 부탁이 더 중요한지 자신은 판단하지 않겠다고 했다. 당신이 갈 곳을 묻자 그는 손가락 대신 지도를 펼쳤다.","choices":[["로하에게 위험한 길을 걷기 전 무엇을 확인하는지 묻는다","‘돌아올 수 있는 길부터요. 그다음은 물과 사람. 칼은 그 둘보다 뒤에 있어도 늦지 않아요.’ 그는 닳은 지도의 테두리를 두드렸다."],["왕도를 돌아가는 길에 만난 사람들의 이야기를 듣는다","로하는 관문 지기와 늙은 마부가 서로를 알아보는 이야기를 들려주었다. 오래된 왕도의 장점은 돌바닥보다 그 길을 지키는 사람에게 있다고 했다."]]},{"id":"P69R2","npc":"로하","title":"다른 지방에서 다시 펼친 지도","text":"처음 로하를 만난 곳과 다른 길이었다. 그는 어깨에서 배낭을 내리다가 당신을 알아보았다. ‘그때 어느 쪽으로 갔나요? 아니, 무사히 왔으니 그것만으로도 이야깃거리가 되겠네요.’ 그의 지도에는 전에 없던 작은 표시가 늘었다. 강변의 끊어진 목교, 주인이 돌아오지 않은 야영지, 낯선 사람을 위해 물을 남겨 둔 우물이었다.\n\n로하는 어느 길도 영원히 안전하지 않다고 말했다. 병사가 순찰하는 길에도 돈이 없는 여행자가 있고, 험한 길에도 남의 짐을 나눠 드는 사람이 있다고 했다. 당신이 그동안 겪은 일을 들은 뒤 그는 다음 마을의 소문을 하나 전해 주었다. 소문이 사실인지는 자기도 확인하지 못했다고 분명히 말했다.","choices":[["처음 만났을 때 알려 준 길의 결과를 말한다","로하는 실패한 선택도 지도에서 지우지 않았다. ‘다음에 누군가 같은 길을 묻는다면, 당신 이야기도 도움이 되겠네요.’"],["지도에 표시되지 않은 사람들의 사정을 묻는다","‘지도에는 집 한 채밖에 없지만, 그 집에는 돌아오지 않은 사람을 기다리는 가족이 있을 수 있지요.’ 그는 표시 하나 옆에 작은 글자를 덧붙였다."]]},{"id":"P69D1","npc":"도비르","title":"잘못 깎인 바퀴 하나","text":"장터 옆 대장간이 아닌 길가 그늘에서 마차가 수리를 받고 있었다. 수리공 도비르는 마부와 돈을 놓고 다투는 대신, 바퀴 안쪽의 갈라진 나무를 직접 보여 주었다. ‘이걸 그냥 굴리면 저 앞 돌다리에서 화물보다 사람이 먼저 떨어져요. 돈이 아까운 건 알지만, 고장 난 건 값을 깎는다고 낫지 않지요.’\n\n그는 서로 다른 지방에서 만든 바퀴살의 모양을 비교하며, 동부의 수레는 곡물 무게를 견디도록 바꾸고 남부 것은 젖은 길에서 미끄러지지 않도록 손본다고 말했다. 마부가 긴 한숨을 쉬자 도비르는 낮은 의자를 하나 더 내놓았다. 이야기를 들을 것인지, 잠시 수리를 도울 것인지 당신에게 물었다.","choices":[["마부가 왜 급하게 출발하려는지 먼저 묻는다","마부는 다른 마을에서 자신을 기다리는 사람이 있다고 털어놓았다. 도비르는 밤을 늦추더라도 그 약속을 지킬 방법을 같이 생각했다."],["수리공이 쓰는 간단한 도구와 가격을 살핀다","도비르는 작은 쐐기와 망치를 보여 주었다. ‘비싼 물건이 언제나 좋은 건 아니에요. 어느 길에서 쓸지 생각하세요.’"]]},{"id":"P69D2","npc":"도비르","title":"수리한 수레가 지나간 자리","text":"다른 역참에서 같은 망치 소리가 들렸다. 도비르는 바퀴를 돌려 보다가 손을 멈췄다. ‘전에 그 마차 옆에 계셨지요. 잘 다녀왔어요. 돌아오는 길엔 짐이 조금 줄었다더군요.’ 그는 그동안 수리해 준 수레의 주인들 가운데 누가 값을 치렀고 누가 다음 장날에 주기로 했는지 장부를 펼쳤다.\n\n한 마부는 빚을 미루고 사라졌지만 다른 사람은 돈 대신 목재를 가져왔다. 도비르는 그 차이를 손익으로만 설명하지 않았다. ‘사람을 믿는 것도 장사지만, 무턱대고 믿었다가 같이 무너질 수도 있어요.’ 그가 지도를 펴며 가까운 마을까지 길이 두 갈래라고 말하자, 이전의 작은 선택이 여행에서 어떤 의미였는지 다시 생각하게 됐다.","choices":[["도비르에게 전에 고쳤던 마차의 안부를 묻는다","‘구른다더군요. 그게 우리 같은 수리공에겐 제일 반가운 말이지요.’ 도비르는 다시 바퀴를 돌렸다."],["물자값보다 길의 사정이 달라지는 이유를 듣는다","‘어느 길은 순찰이 있고 어느 길은 나루가 있어요. 화물보다 사람을 먼저 보낼 길부터 고르세요.’ 그는 곁의 표지석을 가리켰다."]]},{"id":"P69M1","npc":"메르자","title":"봉인된 문서의 수신인","text":"수문 옆 임시 장터에서 한 여자가 두 장의 계약서를 햇빛에 비춰 보고 있었다. 메르자는 문서 전달꾼이라며 이름을 밝히고 당신에게 글씨를 잠깐 가려 달라고 부탁했다. ‘두 도시에서 같은 서류를 보냈는데 도장 찍은 날짜가 달라요. 누가 거짓말을 했다는 뜻일까요? 아니요, 물길이 막혀 하루 늦었을 수도 있지요.’\n\n그녀는 계약서만큼 그것을 가지고 강을 건넌 사람의 말을 중요하게 여겼다. 선주가 짐을 잃으면 노동자의 품삯도 밀리고, 갑문이 닫히면 빚을 갚으려고 기다리는 가족도 더 오래 기다린다고 했다. 메르자는 당장 답을 찾을 수 없다는 걸 인정하면서, 어느 나루를 먼저 확인할지 고민하고 있었다.","choices":[["문서의 날짜보다 실제 배가 통과한 시각을 확인하라고 말한다","메르자는 교대 기록을 적은 종이를 찾았다. ‘날짜 하나를 고치는 게 아니라, 왜 늦었는지 적어야겠군요.’"],["강을 건넌 선주와 일꾼의 말을 함께 들어 보라고 권한다","메르자는 문서 두 장을 따로 보관했다. ‘같은 물길이라도 배 위와 강가의 이야기는 다르겠지요.’"]]},{"id":"P69M2","npc":"메르자","title":"강 건너 도착한 봉투","text":"이번에는 다른 나루터에서 메르자가 물에 젖지 않게 포장한 봉투를 펼치고 있었다. 그녀는 당신을 보고 먼저 손을 흔들었다. ‘그때 이야기한 날짜, 결국 하루 차이가 있었어요. 아무도 돈을 빼돌리지 않았지만 그렇다고 문제가 없었던 것도 아니었지요.’ 누군가 기록을 늦게 고쳐 위험한 물살 속에 배가 더 오래 머물렀다고 했다.\n\n그녀는 잘못을 크게 떠벌리기보다, 다시 같은 일이 생기지 않게 할 기록부터 남겨야 한다고 말했다. 가까운 마을에는 아직 그날 배를 기다렸던 사람이 살고 있고, 또 다른 도시에선 비슷한 문제가 벌어진다는 소식도 들었다. 메르자는 당신에게 어느 곳부터 찾아가면 좋을지 정답을 강요하지 않았다.","choices":[["문서를 기다린 사람에게 먼저 사과하러 가겠다고 한다","메르자는 봉투의 수신인을 다시 확인했다. ‘그 말이라면 문장 하나보다 잘 전해지겠지요.’"],["기록을 고칠 책임이 누구에게 있는지 묻는다","‘그건 도시의 평의회만 아는 비밀이 아니라 현장 관리자가 남겨야 할 일이에요.’ 그녀는 교대 장부의 빈칸을 짚었다."]]},{"id":"P69I1","npc":"이보","title":"두 군대 사이의 편지 봉투","text":"북방의 관문길에서 작고 낡은 우편 가방을 멘 청년이 흰 숨을 내쉬고 있었다. 이보는 서류를 운반하는 사람이라고 소개했다. 군복에는 왕실의 표식이 있고 보급 수레에는 변경백의 낙인이 찍혔지만, 그가 들고 있는 편지에는 집집마다 다른 필체가 적혀 있었다. ‘부대가 어디 소속이든 편지를 기다리는 사람은 똑같이 밤을 보내지요.’\n\n그는 편지를 맡긴 병사가 어느 전투에 참여했는지는 모른다고 했다. 대신 어느 마을의 수선공이 자주 외투를 맡기고, 어떤 초소의 가족들이 장작이 모자란다고 편지를 보냈는지는 알고 있었다. 이보는 급한 서류와 늦어도 괜찮은 소식을 구분해 작은 수레에 싣고 있었다.","choices":[["병사와 주민의 편지를 어떻게 구분하는지 묻는다","‘보내는 곳이 아니라 기다리는 사람을 보고 순서를 정해요. 그래도 모두를 만족시킬 수는 없지요.’ 이보가 대답했다."],["이보가 돌아오는 길의 추위를 걱정한다","이보는 낡은 장갑을 보여 주며 웃었다. ‘다음 마을에 수선공이 있다고 들었어요. 거기까진 견딜 수 있겠지요.’"]]},{"id":"P69I2","npc":"이보","title":"다른 초소에서 온 답장","text":"눈발이 옅은 날, 이보가 다른 마을의 우물가에서 가방을 내려놓았다. 편지봉투 몇 장에는 전에 보지 못한 답장이 끼워져 있었다. ‘서로 얼굴을 못 보는 사람들인데, 안부 한 줄만 오면 시장에서 만난 것처럼 이야기를 시작하지요.’ 그는 일부 편지가 늦어진 이유를 설명하면서, 우편을 맡은 사람이 위험한 지름길을 피했기 때문이라고 덧붙였다.\n\n그는 서둘러 온 편지가 더 좋은 편지는 아니라며 두 번 접힌 답장을 조심히 폈다. 다른 곳에서 다시 마주친 당신에게 그동안 어디까지 갔느냐고 묻는다. 당신이 어디로 가든 이보의 가방에는 또 누군가 기다리는 이야기가 실릴 것이다.","choices":[["전에 전한 편지가 무사히 도착했는지 확인한다","이보는 답장에 붙은 작은 매듭을 보여 주었다. ‘도착했다는 표시예요. 이런 게 있어야 다음 여행에서 마음이 놓이지요.’"],["다음 길에서 돌아와야 할 사람을 기억하겠다고 한다","이보는 성급히 감사하지 않았다. ‘가끔은 기억만 해도 길에 도움이 됩니다.’ 그는 수레를 다시 묶었다."]]}];
for(const src of COR69_SCENES){
 const e={id:src.id,title:src.title,region:'여행길',type:'우연히 만난 사람',text:src.text,choices:src.choices.map(([title,result],i)=>({text:title,auto:true,result,ok:{flags:{['cor69_'+src.id+'_choice'+(i+1)]:true}},next:'@resume'}))};
 if(EVENT_MAP[e.id])throw Error('COR69 duplicate event '+e.id);
 EVENTS.push(e);EVENT_MAP[e.id]=e;
}
function cor69Site(key,step=state?.days||1){
 const t=COR69_TRAVELERS[key];if(!t)return null;
 const shift=cor47Hash((state?.runId||'')+'|cor69|'+key)%t.route.length;
 return t.route[(shift+Math.floor(Math.max(0,step-1)/t.cadence))%t.route.length];
}
function cor69ReadyNew(key){
 const p=COR69_TRAVELERS[key],t=state?.travel;if(!p||!t||!state?.route||state.status!=='active'||state.days<9)return null;
 if((key==='merja'&&state.route!=='B')||(key==='ibo'&&state.route!=='C'))return null;
 const prev=t.cor69Met?.[key];const count=Number(prev?.count||0);
 if(count>=2||(count===1&&(state.days-prev.day<13||cor60Ensure()===prev.node)))return null;
 if(count===1&&!state.eventsSeen.includes(p.first))return null;
 return cor69Site(key)===cor60Ensure()?(count?p.second:p.first):null;
}
const COR69_AWARDS=[{"id":"IT-R69A","name":"호송 약속의 굽쇠 장화","slot":"feet","stat":"agility","bonus":1,"rarity":"희귀","traits":{"stat":"will","points":1},"desc":"연속된 농가·물자 의뢰를 해결하고 주민들의 증언을 지킨 이에게 건넨 수선 장화. 움직임과 집중을 돕는다."},{"id":"IT-R69B","name":"야간 수문공의 점검함","slot":"offhand","stat":"knowledge","bonus":1,"rarity":"희귀","traits":{"stat":"agility","points":1},"desc":"두 번의 야간 수문 조사에 참여해 실제 안전 기록을 남긴 사람에게 전한 현장 도구. 물길을 자동으로 열지는 않는다."},{"id":"IT-R69C","name":"이중 안감의 보급 외투","slot":"body","stat":"will","bonus":1,"rarity":"희귀","traits":{"resist":"frost"},"desc":"북방 민간 수선공이 두 차례의 보급·수선 의뢰를 마친 사람에게 건넨 보온 외투. 냉기에 강하지만 만능 방패는 아니다."}];
for(const x of COR69_AWARDS){
 if(ITEM_MAP[x.id])throw Error('COR69 item collision '+x.id);
 gear(x.id,x.name,x.slot,0,x.stat,x.bonus,x.desc,x.rarity);
 const d=ITEMS[ITEMS.length-1];d.traits=x.traits;d.unique=true;ITEM_MAP[x.id]=d;
}
const COR69_REWARD_GATE=Object.freeze({
 'A:cor37:neighbour':{id:'IT-R69A',success:['a37RecordedHome','a37SharedSeed']},
 'B:cor37:shifts':{id:'IT-R69B',success:['b37PublicSchedule','b37BackupRoster']},
 'C:cor37:stitch':{id:'IT-R69C',success:['c37VerifiedLinen','c37FairContract']}
});
// These are the difficult *second* six-scene threads, each gated by a prior
// six-scene local story. Merely clicking the final departure option grants nothing.
const cor69PreviousThreadResult=cor17ThreadResult;
cor17ThreadResult=function(next){
 const key=state?.travel?.activeThread,gate=COR69_REWARD_GATE[key],q=state?.travel?.threads?.[key];
 if(gate&&q?.status==='active'&&state.event===({'A:cor37:neighbour':'Y37A6','B:cor37:shifts':'Y37B6','C:cor37:stitch':'Y37C6'}[key])&&['@side','V100'].includes(next)&&
   gate.success.some(f=>state.flags?.[f])&&!state.flags?.['cor69Award_'+key]&&
   !state.inventory?.some(it=>it.id===gate.id)){
    state.inventory.push(newInstance(gate.id,false));
    state.flags['cor69Award_'+key]=gate.id;
    logText('[지역 의뢰] 긴 의뢰와 주민들의 확인을 마치고 '+ITEM_MAP[gate.id].name+'을(를) 건네받았다.');
 }
 return cor69PreviousThreadResult(next);
};
const cor69PreviousItemLabel=itemLabel;
itemLabel=function(inst){
 const label=cor69PreviousItemLabel(inst),base=ITEM_MAP[inst?.id];
 return base?.unique&&base.rarity==='희귀'?'【희귀】 '+label:label;
};
const cor69PreviousItemDetails=itemDetailsData;
itemDetailsData=function(base,inst){
 const rows=cor69PreviousItemDetails(base,inst);
 if(base?.unique&&base?.traits?.stat){rows.push(['특별한 장비 효과',LABEL[base.traits.stat]+' +'+(base.traits.points||0)+'점']);}
 return rows;
};
// Keep the older NPCs eligible, but draw one shared encounter slot for ALL
// roaming people. This avoids multiplying per-NPC chances until shops vanish.
const COR69_RATES=Object.freeze({traveler:11,rumor:12});
cor16Wander=function(type){
 if(!requireFresh()||!state||state.pending||state.event!=='V100')return;
 if(state.days>=COR39_PACING.roamingCloses)return cor68OldWander(type);
 const eligible=[...Object.keys(COR68_TRAVELERS).filter(k=>!!cor68TravelerReady(k)).map(k=>({kind:'old',key:k,id:cor68TravelerReady(k)})),
   ...Object.keys(COR69_TRAVELERS).filter(k=>!!cor69ReadyNew(k)).map(k=>({kind:'new',key:k,id:cor69ReadyNew(k)}))];
 if(eligible.length&&draw(100)<=COR69_RATES.traveler){
  const chosen=eligible[cor47Hash((state.runId||'')+'|'+state.days+'|'+cor60Ensure())%eligible.length];
  const t=cor16Travel(),field=chosen.kind==='old'?'cor68Met':'cor69Met';t[field]??={};
  const prev=t[field][chosen.key];t[field][chosen.key]={count:(prev?.count||0)+1,day:state.days+1,node:cor60Ensure()};
  cor16GoEvent(chosen.id,'free');return;
 }
 if(cor68RumorEnabled()&&draw(100)<=COR69_RATES.rumor){
  const t=cor16Travel(),clue=cor68PickRumor();if(clue){
   t.cor68CurrentRumor=clue;t.cor68LastRumorDay=state.days+1;
   t.cor68RumorKnown??={};t.cor68RumorKnown[clue.key]=(t.cor68RumorKnown[clue.key]||0)+1;
   t.cor68RumorLog??=[];t.cor68RumorLog.push({key:clue.key,node:cor60Ensure(),target:clue.site,step:state.days+1});t.cor68RumorLog=t.cor68RumorLog.slice(-24);
   cor16GoEvent('P68RUMOR','free');return;
  }
 }
 return cor68OldWander(type);
};
const cor69OldNarrative=cor17NarrativeForEvent;
cor17NarrativeForEvent=function(event){
 if(event?.id==='P68RUMOR'){
  let text=cor35Context(event,eventNarrative(event));
  const clue=state?.travel?.cor68CurrentRumor;
  if(clue){
   const loc=COR62_NODES[clue.site].name;
   text+='\n\n짐꾼은 비에 젖은 모자를 털면서 말을 이었다. “'+clue.hint+'”';
   text+='\n\n누군가 '+loc+' 근처에서 그 일을 더 자세히 안다는 말도 덧붙였다. 당장 그 길로 떠날 필요는 없었다. 다만 그곳에서 만나야 할 사람이 있다는 것만은 기억할 만했다.';
  }
  return text;
 }
 let text=cor69OldNarrative(event);
 if(/^P69[RDMI][12]$/.test(event?.id||''))text+='\n\n지금 서 있는 곳은 '+COR62_NODES[cor60Ensure()].name+'이다. 길에서 만난 사람은 다음번에 같은 곳에 남아 있으리라는 약속을 하지 않았다.';
 return text;
};
const cor69OldHub=cor16RenderHub;
cor16RenderHub=function(list){
 cor69OldHub(list);
 const note=list.querySelector('.cor68-hearsay');
 const recent=state?.travel?.cor68RumorLog?.at(-1),clue=recent&&(COR17_THREAD_DATA[state?.route]||[]).find(x=>x.key===recent.key);
 if(note&&clue&&state.days-recent.step<=18){
  note.textContent='길에서 들은 이야기: “'+clue.hint+'” · 그 말을 더 자세히 들으려면 '+COR62_NODES[recent.target].name+' 쪽을 찾아볼 수 있다.';
 }
};
window.__COR69_QA__=()=>({version:VERSION,events:EVENTS.length,npc:NPCS.length,items:ITEMS.length,rareAwards:COR69_AWARDS.map(x=>x.id),travelers:Object.keys(COR68_TRAVELERS).length+Object.keys(COR69_TRAVELERS).length,rates:COR69_RATES,audit:audit()});

/* COR v0.0.70: provenance & historical ambiguity, not shared-world canon. */
const COR70_DATA={"revisions":{"IT-R69A":["금빛 이삭의 순례화","곡식 창고와 농가를 여러 차례 오간 사람에게 수선장이가 건넨 장화. 황금 들판의 길을 오래 걸어도 발목을 지키도록 가죽과 굽쇠를 세심히 맞췄다."],"IT-R69B":["세 여울의 밤지기 도구함","서로 다른 수문을 밤새 지킨 기술자들의 연장과 기록용 조각자를 담은 함. 물길을 읽는 기술을 돕지만 물길을 마음대로 바꾸는 물건은 아니다."],"IT-R69C":["서리언덕의 귀환 외투","수선공 타멜이 여러 군복을 수선하고 남은 천을 정성스럽게 덧댄 외투. 눈보라 속에서 돌아와야 할 사람들을 떠올리며 깁고 꿰맸다고 한다."],"IT-U49A":["붉은 이삭의 호송장검","호송대가 증인을 지켜 낸 날의 흔적이 남은 장검. 손잡이 안쪽에 작은 곡식 문양이 새겨져 있다."],"IT-L49A":["사라진 인장의 서약패","사라진 문서의 빈자리를 증언하려 했던 사람들의 이름을 새긴 패. 훗날의 전승은 이 패가 무장 봉기를 막았다고 말하지만 기록은 엇갈린다."],"IT-U49B":["아델의 세 번째 수문함","기술자 아델이 현장의 마지막 장부를 지키기 위해 만든 방수 공구함. 사용하다 닳은 모서리마다 한 번씩 물길이 바뀐 날의 표식이 남았다."],"IT-L49B":["흰 물결의 장인 인장","세 차례 범람을 견뎌낸 하구 장인의 낡은 인장. 그날 정말 도시 전체를 구했는지는 증언마다 다르다."],"IT-U49C":["순찰대의 마지막 설행화","되돌아오지 못한 순찰대원의 발자국을 따라 만들어졌다는 설행화. 제작자의 이름은 아직 알려지지 않았다."],"IT-R49C":["잿빛 골짜기의 봉인편","폐전장에서 회수된 돌 조각. 표면에는 익숙하지 않은 봉인 문양이 남지만, 그것이 실제 마법인지 낡은 방어 표식인지는 확실하지 않다."],"IT-W08":["관문의 서약검","왕국의 수비 의식에서 쓰이던 장검. 싸움보다 맹세의 증인으로 더 오래 기억되는 물건이다."],"IT-O05":["왕도 필사관의 봉인함","판독을 마친 문서에 인장을 찍고 봉인하기 위해 만든 튼튼한 상자. 정식 왕실 기록이 보관된다는 뜻은 아니다."],"IT-R05":["새벽 예배당의 청동 인장반지","오래된 예배당에서 신관들이 서류를 확인할 때 쓰던 청동 반지. 신성한 힘이 깃든 물건으로 확인된 것은 아니다."]},"lore":{"IT-R69A":{"title":"역사와 전승","text":"작은 농가에서 몇 계절을 일했다는 장인은 값이 비싼 보석 대신 닳지 않는 굽쇠를 택했다. 몇몇 주민은 장화가 곡물 호송의 약속을 지켰다고 말하지만, 실제 주인이 누구였는지는 장부마다 다르다. 이 물건이 희귀한 것은 마법이 아니라 약속과 제작 기술 때문이다.","evidence":"지역 주민의 구전·제작자 미확인","status":"COR 내부 창작·공통 정사 미확정"},"IT-R69B":{"title":"역사와 전승","text":"발트하펜의 수리 노동자들은 오래된 교대표보다 손때가 묻은 공구함을 더 믿었다고 한다. 홍수의 밤에 한 장인이 마지막 수문을 지켰다는 소문이 있으나, 한 사람의 공로로 돌리기엔 다른 작업자들의 기록이 너무 많다.","evidence":"노동자 구술·복수 증언","status":"COR 내부 창작·공통 정사 미확정"},"IT-R69C":{"title":"역사와 전승","text":"변경백령의 수선공이 지휘관의 외투보다 먼저 이름 없는 짐꾼의 옷을 고쳤다는 이야기와 함께 전해진다. 그날 어떤 부대가 귀환했는지는 두 군대의 서로 다른 기록에 남아 있다. 외투의 따뜻함은 장인의 솜씨로 충분히 설명될 수 있다.","evidence":"민간 수선공 기록·국가 기록 미대조","status":"COR 내부 창작·공통 정사 미확정"},"IT-U01":{"title":"역사와 전승","text":"황혼녘 길을 찾아 마을에 돌아온 행상이 작은 펜던트를 남겼다는 이야기. 소유자의 이름이 명확히 전하지 않아 여러 지역에서 제각기 다른 주인공을 이야기한다.","evidence":"행상인 구전","status":"COR 내부 창작·공통 정사 미확정"},"IT-U02":{"title":"역사와 전승","text":"북쪽 산길을 여러 해 건너던 여행자가 남긴 망토라고 한다. 눈보라 속에서 사람을 인도한 이의 이름은 전하지 않는다. 차가운 바람을 막는 직조법만큼은 숙련 수선공이 알아볼 수 있다.","evidence":"직조 기술 확인·전승의 인물 미확인","status":"COR 내부 창작·공통 정사 미확정"},"IT-U03":{"title":"역사와 전승","text":"평범한 감시병이 새벽까지 꺼지지 않은 작은 잿불을 지켰다는 설화가 전한다. 반지가 스스로 불꽃을 막았다는 이야기의 진위는 알 수 없지만, 열기를 가리는 장인 기술은 남아 있다.","evidence":"구전과 실제 소재 혼합","status":"COR 내부 창작·공통 정사 미확정"},"IT-U49A":{"title":"역사와 전승","text":"황금 들판의 옛 운송장 한 권에는 증언을 지키려 창고를 떠난 호송대가 등장한다. 일부는 이 검이 그 호송대장의 무기라고 믿는다. 다른 자료에는 검 주인의 이름이 아예 남아 있지 않다.","evidence":"지역 운송장·COR 회차별 사건","status":"COR 내부 창작·공통 정사 미확정"},"IT-L49A":{"title":"역사와 전승","text":"혁명 직후 정착되지 않은 법과 오래된 맹세 사이에서 고민했던 사람들에 관한 이야기가 새겨진 서약패. 전승 속에서는 한 번의 합의가 대규모 충돌을 막았다고 하지만, 정치적 공적을 독점하려는 사람들의 글도 함께 남았다.","evidence":"연맹 내 민간 전승·정사 미확정","status":"COR 내부 창작·공통 정사 미확정"},"IT-U49B":{"title":"역사와 전승","text":"수문공 아델은 물을 다스리는 기적보다 물때가 낀 톱니를 먼저 들여다봤다고 한다. 정비함의 뚜껑 안쪽에는 현장을 떠나기 전 확인할 순서가 적혀 있다. 이를 보고 후대 기술자가 같은 실수를 피했다는 이야기가 있다.","evidence":"현장 기록·인물 개인사","status":"COR 내부 창작·공통 정사 미확정"},"IT-L49B":{"title":"역사와 전승","text":"범람이 도시동맹의 한 수로를 덮쳤던 날, 몇몇 장인들이 합심해 만든 인장이라는 설명이 전한다. 그러나 대피를 이끈 사람의 이름은 각 도시의 기록에서 다르게 쓰인다. 인장이 실제로 어느 평의회에서 승인됐는지는 확인되지 않았다.","evidence":"발트하펜 현장 구전·정치사 확정 아님","status":"COR 내부 창작·공통 정사 미확정"},"IT-U49C":{"title":"역사와 전승","text":"북쪽 관문 기록에 작은 순찰대 하나가 밤새 길을 비웠다는 구절이 남아 있다. 후대 사람들은 이 신발이 그들의 것이라고 여겼지만 어느 전사의 소유물이었는지는 말하지 못한다. 겨울용 재봉과 가죽은 실제로 정교하다.","evidence":"변경백령 병참 구술","status":"COR 내부 창작·공통 정사 미확정"},"IT-R49C":{"title":"역사와 전승","text":"폐전장의 석실을 지키던 표식에서 떨어졌다는 파편. 이것이 실제 마법 봉인이었는지, 오래된 군사 방어 장치의 일부분인지는 학자들의 의견도 엇갈린다. 파편만으로 고대의 비밀을 확정할 수 없다.","evidence":"발견 장소와 문양 외 미확인","status":"COR 내부 창작·공통 정사 미확정"},"IT-W08":{"title":"역사와 전승","text":"이 검과 비슷한 모양의 물건은 오래된 수비 의식의 장부에 등장한다. 어느 장군이 썼다는 주장은 근거가 부족하다. 검날의 상처는 의례용 장식과 달리 실제 사용의 흔적일 수도 있다.","evidence":"의례·실사용 논쟁","status":"COR 내부 창작·공통 정사 미확정"},"IT-O05":{"title":"역사와 전승","text":"로스반트 왕도의 필사관들은 왕궁의 비밀보다 훨씬 많은 세금·물자 장부를 다뤘다. 봉인함의 문양이 왕실 인장이라는 소문은 확인되지 않았고, 일상적인 기록 업무에 쓰였을 가능성이 크다.","evidence":"문서 실무 전승","status":"COR 내부 창작·공통 정사 미확정"},"IT-R05":{"title":"역사와 전승","text":"지역 예배당에서 청동 인장을 사용하던 신관의 이름은 여러 기록에 다르게 남아 있다. 누군가는 이를 축복받은 반지라 부르지만, 실제로 확인되는 것은 소유권과 인장 모양이다.","evidence":"종교 구전·신성 개입 미확인","status":"COR 내부 창작·공통 정사 미확정"}},"new":[{"id":"IT-R70A","name":"왕도 기록관의 정교한 필사함","rarity":"고급","slot":"offhand","stat":"knowledge","bonus":1,"price":18,"traits":{},"desc":"정교하게 맞춘 나무틀과 서류 고정쇠가 들어 있는 필사 도구함. 종이의 습기와 흔들림을 줄여 기록 작업에 도움이 된다.","lore":"왕도의 여러 기록관에서 쓰는 우수한 제작품이다. 제작자 서명은 있으나 특정 유명 인사의 물건이라는 기록은 없다.","basis":"COR 제작 기술 후보"},{"id":"IT-R70B","name":"흰고개 정찰대의 장궁","rarity":"고급","slot":"weapon","stat":"agility","bonus":1,"price":21,"traits":{},"desc":"가벼운 장궁의 활대에 물기를 막는 수지가 발려 있다. 눈과 비가 내리는 길에서 사용하기 알맞다.","lore":"변경백령의 민간 사냥꾼과 정찰대가 비슷한 활을 사용한다는 제작 관습을 소재로 했다. 군 정식 제식품으로 확정하지 않는다.","basis":"COR 지역 제작품"},{"id":"IT-R70C","name":"세 여울의 방수 여행망토","rarity":"고급","slot":"body","stat":"will","bonus":1,"price":19,"traits":{},"desc":"수로 장터의 긴 여행을 위해 기름 먹인 실로 짠 여행망토. 수분을 막으면서도 움직이기 쉽게 재단했다.","lore":"발트하펜의 수운 노동자들이 쓰는 생활 장비를 바탕으로 만든 고급품. 특별한 마법은 없다.","basis":"COR 지역 제작품"},{"id":"IT-R70D","name":"여명 신관의 백목 지팡이","rarity":"희귀","slot":"weapon","stat":"will","bonus":1,"price":48,"traits":{"stat":"speech","points":1},"desc":"오래된 예배당에서 의식 진행에 쓰였다는 백목 지팡이. 손잡이의 조각은 화려하지만 신력이 깃들었다는 증거는 없다.","lore":"로스반트의 한 예배당에서 여러 해 일한 신관 라메트가 사용했다고 전해진다. 순례자들을 돌보며 약과 식량을 나눠 준 사람으로 기억되지만, 그의 이름이 왜 다른 지역의 서약 기록에도 등장하는지는 불명확하다. 흔한 축복의 이야기를 실제 신성 개입으로 받아들일 필요는 없다.","basis":"COR 창작 인물 라메트·지역 신앙"},{"id":"IT-R70E","name":"아르케니아 관측자의 초급 주해서","rarity":"희귀","slot":"offhand","stat":"knowledge","bonus":1,"price":62,"traits":{"stat":"will","points":1},"desc":"마법 이론과 천체 관측 기록을 비교해 필사한 소형 주해서. 지식의 집합이지 자동으로 주문을 시전하는 마도서는 아니다.","lore":"아르케니아 학술원을 다녀온 졸업생이 연구 노트를 정리한 필사본이라는 설이 있다. 소유자는 불명이며 학술원의 공식 배포본이라는 인장은 확인되지 않았다. 서로 다른 연구자가 여백에 남긴 이견이 특히 흥미롭다.","basis":"공통 정사 아르케니아 학술기관 + COR 창작 유통물"},{"id":"IT-R70F","name":"북방 순찰관의 백동 장식","rarity":"희귀","slot":"amulet","stat":"will","bonus":1,"price":45,"traits":{"resist":"frost"},"desc":"겨울 순찰대가 정찰 경험을 기념해 달았다는 백동 장식. 방한용 내피와 함께 착용하면 추위의 기습을 조금 견디기 쉽다.","lore":"왕실군과 변경백군이 함께 북방을 방어하는 시기에 만들어졌다는 구전이 있다. 특정 지휘관의 훈장으로 오인되기도 하지만, 백동 장식만으로 공식 훈장인지 알 수 없다.","basis":"공통 정사 북방 공동 방어 + COR 현지품"},{"id":"IT-U70A","name":"에르미아의 길잃은 별","rarity":"유니크","slot":"amulet","stat":"agility","bonus":1,"price":0,"traits":{"stat":"knowledge","points":1},"desc":"별을 따라 길을 찾았다는 길잡이 에르미아의 작은 목걸이. 낡은 나침반 무늬가 겹쳐져 있다.","lore":"에르미아는 동부 교역길의 길잡이였다고 전해지는 COR 내부 인물이다. 홍수가 난 날 길을 잃은 짐꾼들에게 도로 대신 언덕을 안내했다는 이야기가 남아 있다. 그러나 남은 지도가 손바닥보다 작고 시대 표기도 없어서 그가 실존했는지는 확신하기 어렵다. 목걸이의 은줄은 여러 차례 수선된 흔적이 있다.","basis":"COR 창작 유명 길잡이·실존 미확정"},{"id":"IT-U70B","name":"바르베나의 붉은 매듭","rarity":"유니크","slot":"ring","stat":"speech","bonus":1,"price":0,"traits":{"stat":"will","points":1},"desc":"세 도시의 분쟁에 끼어든 중재자 바르베나의 손에 있었다고 전해지는 붉은 실 매듭 반지.","lore":"발트하펜의 여러 회원 도시를 돌며 하역 노동자의 품삯과 계약을 중재했다는 바르베나의 이름은 짧은 장부에서만 확인된다. 특정 평의회를 대신했다고 과장하는 전승도 있으나, 그녀가 공적인 직책을 얻었다는 기록은 찾기 어렵다. 반지에 감긴 실은 물에 젖어도 쉽게 풀리지 않도록 엮였다.","basis":"COR 창작 분쟁 중재인·정치사 미확정"},{"id":"IT-U70C","name":"성문을 지킨 아스렌의 장검","rarity":"유니크","slot":"weapon","stat":"strength","bonus":1,"price":0,"traits":{"stat":"will","points":1},"desc":"왕도 외곽 관문을 지키던 아스렌이라는 보초에게서 전해졌다는 장검. 칼등에 작은 홈이 있다.","lore":"아스렌은 왕궁에서 일한 귀족이 아니라 외곽 성문 야간 근무자로 등장하는 COR 창작 인물이다. 홍수에 떠밀려 온 가족을 성 안으로 들이기 위해 열쇠지기와 언쟁했다는 구전이 남아 있다. 왕이 직접 포상했다는 이야기는 후대 덧붙임으로 보이며 확인되지 않았다.","basis":"COR 창작 관문 수비병"},{"id":"IT-U70D","name":"잊힌 수로의 회색 지도통","rarity":"유니크","slot":"offhand","stat":"knowledge","bonus":1,"price":0,"traits":{"stat":"agility","points":1},"desc":"바닥에 물높이 표시가 새겨진 작은 지도통. 장거리 운하를 직접 다닌 사람만이 알아볼 수 있는 기호가 적혀 있다.","lore":"한 기술자가 폭우가 오기 전 낮은 다리의 통행을 막아 피해를 줄였다는 기록에서 비롯됐다. 기술자의 이름은 수문 장부마다 달라 하나로 확정할 수 없다. 지도통 속의 지도는 몇 번이고 다시 그려졌으며, 그 자체가 도시 전체의 공식 설계도라는 증거는 없다.","basis":"COR 창작 수로 전승"},{"id":"IT-L70A","name":"황금 맹약의 강철 사냥창","rarity":"전설","slot":"weapon","stat":"strength","bonus":2,"price":0,"traits":{"stat":"speech","points":1},"desc":"황금 들판의 작은 마을들을 방어했다는 무명의 창병이 들었다는 창. 자루에는 각기 다른 마을의 곡식 문양이 엮여 있다.","lore":"옛 폭정에 저항하던 마을 사람들이 서로 약속을 나누고 곡창을 지켰다는 이야기 속에 등장한다. 전설은 한 창병이 수백 명을 물리쳤다고 하지만, 실제로는 여러 주민이 함께 호송대를 지켰다는 기록도 있다. 현재 황금 들판 연맹의 공식 군기라는 근거는 없으며, 이것이 역사적 실물인지 후대 모작인지도 불확실하다.","basis":"황금 들판 혁명 정사와 충돌하지 않는 COR 회차 전승"},{"id":"IT-L70B","name":"검은 등대의 항로장","rarity":"전설","slot":"offhand","stat":"knowledge","bonus":2,"price":0,"traits":{"stat":"agility","points":1},"desc":"벨마르의 먼 항로에서 되돌아온 배의 항해일지를 본뜬 두꺼운 항로장. 낡은 나침반 그림이 표지에 눌려 있다.","lore":"벨마르가 섬과 군도로 이루어진 해상 공화국이 된 뒤에도 많은 항해사는 오래된 민간 항로장을 이어 썼다. 그중 검은 등대라는 별명으로 불리던 표식이 어느 위험한 해협을 가리킨다는 전승이 있다. 항로장에 초대 제라드가 친필로 글을 남겼다는 소문은 확인되지 않았으며, 공화국의 공식 해도라는 주장 역시 미정이다.","basis":"공통 정사 벨마르 해상 공화국 + COR 전승"},{"id":"IT-L70C","name":"눈물 없는 봉화의 망토","rarity":"전설","slot":"body","stat":"will","bonus":2,"price":0,"traits":{"resist":"frost"},"desc":"북방 봉화가 세 번 꺼졌던 겨울에도 불씨를 지켰다는 망토. 망토 끝에는 뜯긴 깃이 그대로 남아 있다.","lore":"국왕 계승기의 전쟁이 끝난 뒤에도 북방 요새는 겨울의 고립과 싸워야 했다. 로하젠이라는 봉화지기가 밤새 자신보다 먼저 부상자를 옮겼다는 이야기에서 유래한다. 그가 실제로 어느 군에 소속됐는지는 기록에 남지 않았고, 어느 국왕의 비밀 명령을 받았다는 소문은 뒷받침되지 않는다. 이 망토는 살아남은 사람의 기억에서 더 큰 이름을 얻었다.","basis":"공통 정사 북방 방어 + COR 창작 봉화지기 로하젠"},{"id":"IT-A70A","name":"첫 종탑의 추방 서판","rarity":"유물","slot":"offhand","stat":"knowledge","bonus":2,"price":0,"traits":{"stat":"will","points":1},"desc":"어느 도시의 초기 기록 체계를 새긴 석판 조각. 장부의 서명과 달리 문자가 서로 다른 방향으로 읽힌다.","lore":"연대가 서로 다른 필사본 세 가지에 이 서판을 닮은 물건이 등장한다. 기록관은 이것이 옛 제도에서 쫓겨난 서기의 증언이라고 보고, 다른 사람은 사본을 재조합한 후대의 위작이라고 말한다. 관련 지명이 지금과 달라 어느 국가가 원래 소유했는지도 불명확하다. 이 서판을 통해 세계 전체의 숨겨진 역사를 확정할 수는 없다.","basis":"COR 창작 잃어버린 기록·연대 미정"},{"id":"IT-A70B","name":"설원 성채의 마지막 깃장식","rarity":"유물","slot":"amulet","stat":"will","bonus":2,"price":0,"traits":{"resist":"frost"},"desc":"무너진 북방 성채에서 나왔다는 은빛 깃장식. 얼음에 닿으면 차게 식지만 스스로 빛나지는 않는다.","lore":"북방의 어느 성채가 마지막까지 지켜졌다는 노래에 등장하는 물건이다. 그 성채가 실재했는지, 현 변경백령의 일부였는지, 또는 더 오래된 군사 시설인지 증거가 부족하다. 무늬가 예전 왕실군의 것이라는 주장도 있지만 표식은 너무 닳았다. 진위를 밝히려면 출토 장소와 제작 시기를 따로 확인해야 한다.","basis":"COR 고대 북방 군사 유물 후보"},{"id":"IT-M70A","name":"마도의 선지자 · 여백의 주해서","rarity":"신화","slot":"offhand","stat":"knowledge","bonus":2,"price":0,"traits":{"stat":"will","points":1},"desc":"페이지 가장자리만 남은 낡은 주해서. 「마도의 선지자」라고 불린 인물이 썼다는 소문 때문에 값어치가 부풀었지만 저자는 확인되지 않았다.","lore":"오래전 몇몇 필사관은 마법을 읽는 방식이 다른 한 학자를 「마도의 선지자」라 불렀다고 한다. 누구를 가리키는 이름인지, 한 사람인지 여러 사람의 별명인지조차 확실하지 않다. 여백에는 아직 알려지지 않은 관측 방식이 적혀 있지만, 실제 주문은 대부분 지워져 있다. 아르케니아에서 공식적으로 보관하거나 정본으로 인정한 기록도 확인되지 않는다. 어떤 이는 세계를 움직인 예언서라고 말하고, 어떤 이는 뛰어난 학자의 빈 주석이라 본다. 신이나 신격의 직접 개입을 주장할 근거는 없다.","basis":"COR 창작 신화적 전승·선지자 실존 미확정·신격과 무관"}],"rarity":["저급","일반","고급","희귀","유니크","전설","유물","신화"]};

const COR70_RARITIES=COR70_DATA.rarity;
for(const [id,[name,desc]] of Object.entries(COR70_DATA.revisions)){
 const b=ITEM_MAP[id];if(!b)throw Error('COR70 missing old item '+id);
 b.name=name;b.desc=desc;
}
for(const [id,h] of Object.entries(COR70_DATA.lore)){
 if(!ITEM_MAP[id])throw Error('COR70 unknown lore item '+id);
 ITEM_MAP[id].lore=h;
}
for(const x of COR70_DATA.new){
 if(ITEM_MAP[x.id])throw Error('COR70 duplicate item '+x.id);
 const b={id:x.id,name:x.name,slot:x.slot,price:x.price,stat:x.stat,bonus:x.bonus,desc:x.desc,rarity:x.rarity,kind:'gear',traits:x.traits,unique:['유니크','전설','유물','신화'].includes(x.rarity),
 lore:{title:'역사와 전승',text:x.lore,evidence:x.basis,status:'COR 내부 창작·공통 정사 미확정'}};
 ITEMS.push(b);ITEM_MAP[b.id]=b;
}
// Existing artifact grades were previously named 고유; use the player's requested
// 유니크 label without changing item identifiers, base stats or acquisition paths.
for(const b of ITEMS)if(b.rarity==='고유')b.rarity='유니크';
// Starter items that genuinely look worn are distinguished from ordinary quality.
for(const id of ['IT-W01','IT-F01'])ITEM_MAP[id].rarity='저급';
// Non-gear explanations remain short; ordinary equipment gets a modest physical
// description instead of an ungrounded grand historical claim.
const COR70_MATERIAL_HINT={weapon:'칼날이나 자루의 손질 상태를 살필 수 있다. 강한 마법이 깃든 물건으로 알려지지는 않았다.',offhand:'손을 오래 써야 하는 여행자에게 실용적인 도구다.',head:'바람과 먼지로부터 머리를 가리는 데 쓰인다.',body:'실제 착용감은 지역의 기후와 몸에 맞는 정도에 따라 달라진다.',feet:'먼 길을 걸으면 밑창의 마모가 빨라진다.',ring:'값을 정하는 것은 주로 금속과 세공 솜씨다.',amulet:'장식의 뜻은 지역마다 조금씩 다르게 전해진다.'};
for(const b of ITEMS){
 if(b.kind==='gear'&&['일반','고급','저급'].includes(b.rarity)&&String(b.desc||'').length<45){
  b.desc=(b.desc?.endsWith('.')?b.desc:b.desc+'.')+' '+(COR70_MATERIAL_HINT[b.slot]||'');
 }
}
const cor70PreviousItemLabel=itemLabel;
itemLabel=function(inst){
 const label=cor70PreviousItemLabel(inst),b=ITEM_MAP[inst?.id];
 if(!b||!['희귀','유니크','전설','유물','신화'].includes(b.rarity)||label.startsWith('【'))return label;
 return '【'+b.rarity+'】 '+label;
};
const cor70PreviousDetails=itemDetailsData;
itemDetailsData=function(base,inst){
 const rows=cor70PreviousDetails(base,inst);
 if(!base)return rows;
 if(base.price===0&&base.kind==='gear')for(const r of rows)if(r[0]==='기본 가격')r[1]='비매품 (일반 상점에서 판매하지 않음)';
 if(base.traits?.stat&&!rows.some(([k,v])=>k==='특별한 장비 효과'&&v.includes(LABEL[base.traits.stat])))rows.push(['추가 장착 효과',LABEL[base.traits.stat]+' +'+base.traits.points+'점']);
 if(['유니크','전설','유물','신화'].includes(base.rarity))rows.push(['전승의 위상','전승 속 가치가 높다는 뜻이지 진품·마법·신성한 개입이 확인됐다는 뜻은 아닙니다.']);
 return rows;
};
const cor70PreviousOpenItem=openItemDetailsById;
openItemDetailsById=function(id,uid=null){
 cor70PreviousOpenItem(id,uid);
 const b=ITEM_MAP[id],h=b?.lore;if(!h)return;
 const box=$('item-detail-body');
 const det=document.createElement('details');det.className='cor70-history';
 const summary=document.createElement('summary');summary.textContent='역사와 전승 펼쳐보기';det.appendChild(summary);
 const text=document.createElement('p');text.textContent=h.text;det.appendChild(text);
 const foot=document.createElement('small');foot.textContent='자료 성격: '+h.evidence+' · '+h.status;det.appendChild(foot);
 box.appendChild(det);
};
// The original rarity of older IT-R69A/B/C is 희귀, not 유니크. Their new
// names are graceful but the items remain local craft, not divine objects.

/* Only the ordinary high-quality / scarce scholarly items are initially
   obtainable via a discovered ROAD merchant. Higher legend/artifact/myth tiers
   remain registered but not randomly purchasable: their future quests and
   bosses require separate world-consistent design and QA. */
const COR70_ACQUIRABLE={A:['IT-R70A','IT-R70D'],B:['IT-R70C','IT-R70E'],C:['IT-R70B','IT-R70F']};
const COR70_SCARCE_PRICES={'IT-R70D':48,'IT-R70E':62,'IT-R70F':45};
for(const [id,gold] of Object.entries(COR70_SCARCE_PRICES))ITEM_MAP[id].price=gold;
const cor70ShopBefore=cor47Catalogue;
cor47Catalogue=function(){
 const older=cor70ShopBefore();
 if(!state || !cor59MarketOpen() || cor16Where().id!=='road')return older;
 const pool=COR70_ACQUIRABLE[state.route]||[];
 const basis=(state.runId||'unknown')+'|70|'+state.route+'|'+cor60Ensure()+'|'+(state.cor59Market?.at||state.days);
 const after=cor58Progress();
 const selected=[];
 for(const id of pool){
   const b=ITEM_MAP[id]; if(!b)continue;
   const roll=cor47Hash(basis+'|'+id)%1000;
   const threshold=b.rarity==='고급'?(35+Math.round(after*90)):(state.days>=26?5+Math.round(after*18):0);
   if(roll<threshold)selected.push(id);
 }
 return [...new Set([...older,...selected])];
};
const cor70DetailsBefore=itemDetailsData;
itemDetailsData=function(base,inst){
 const result=cor70DetailsBefore(base,inst);
 if(base && base.kind==='gear' && base.price===0 && ['유니크','전설','유물','신화'].includes(base.rarity)){
    const ix=result.findIndex(([key])=>key==='기본 가격');
    if(ix>=0)result[ix]=['거래','비매품 · 일반 상점에서는 거래되지 않음'];
 }
 return result;
};

window.__COR70_QA__=()=>({version:VERSION,items:ITEMS.length,events:EVENTS.length,rarities:COR70_RARITIES,
 loreItems:ITEMS.filter(i=>!!i.lore).length,newIds:COR70_DATA.new.map(x=>x.id),
 revisionIds:Object.keys(COR70_DATA.revisions),audit:audit()});

/* COR v0.0.71 — region-linked provenance, 11 authored investigation scenes. */
const COR71_SCENES=[{"id":"P71A1","title":"쓰러진 돌표석","region":"동부 변두리 숲","type":"탐험","text":"마을에서 들었던 옛길은 지도에는 없었다. 낮은 언덕을 넘자 흙에 반쯤 묻힌 돌표석 옆에서 누군가 수레의 부러진 바퀴를 붙들고 있었다.\n\n“비가 그친 뒤에도 여긴 물이 고여요. 예전 길잡이는 별을 보고 우회했다고 하는데, 나는 이 표석을 읽을 줄 모르겠군요.”\n\n그가 손으로 문양을 문지르자 별 하나와 마모된 글씨가 나타났다. 숲 안에는 짐승의 발자국도 있었다.\n\n“마을의 옛 기록을 찾을 수 있다면 길을 되짚겠어요. 그렇지만 당신에게 위험을 떠넘길 마음은 없습니다.”","choices":[{"text":"표석과 수레바퀴 자국을 비교해 안전한 우회로를 표시한다","stat":"knowledge","diff":2,"success":"돌 아래 겹친 길 표시를 구별했다. 짐꾼은 지도 조각을 베껴 마을 기록관에게 보여 달라고 부탁했다.","fail":"표석이 오래 마모돼 방향을 확신할 수 없다. 짐꾼은 다음 마을에서 다른 사람을 찾아보겠다고 했다.","ok":{"flags":{"cor71A1":true},"rep":{"merchant":1}},"no":{"hp":-1},"next":"V100"},{"text":"위험을 감수하지 않고 원래 길을 따라간다","auto":true,"result":"짐꾼은 짧게 감사 인사를 한 뒤 바퀴를 고쳤다. 돌표석은 안개 속에 남았다.","next":"V100"}]},{"id":"P71A2","title":"장부 가장자리의 별","region":"황금 들판 접경 마을","type":"탐험","text":"좁은 장부방에는 수리 중인 나무 선반이 놓였다. 필사관은 당신이 가져온 표석 그림을 보고는 서랍에서 서로 다른 연도의 운송장을 꺼냈다.\n\n“에르미아란 이름이 두 번 나옵니다. 하나는 물난리에 사람을 언덕으로 올려 보냈다는 구전이고, 하나는 물품을 되돌려 놓지 않은 사람이란 신고죠.”\n\n마을 어귀에서는 운송 조합과 짐꾼 가족이 오래된 길에 대한 책임을 두고 다투고 있었다. 누구 한 사람에게 모든 공로와 잘못을 돌릴 수는 없었다.","choices":[{"text":"장부의 날짜를 대조해 먼저 사람을 대피시킨 경로를 찾아낸다","stat":"knowledge","diff":3,"success":"두 장부의 기준일이 다르다는 사실이 드러났다. 분쟁 당사자들은 기록을 다시 보관하기로 하고, 옛길을 답사할 길을 열어 주었다.","fail":"여백이 찢겨 우회로의 시작점만 읽혔다. 사람들은 아직 판단을 미루고 있다.","ok":{"flags":{"cor71A2":true},"rumor":"동부 길의 돌표석을 대조한 여행자"},"no":{},"next":"V100"},{"text":"장부를 더 건드리지 않고 돌아선다","auto":true,"result":"필사관은 종이를 덮었다. 다툼은 오늘 안에 끝나지 않았다.","next":"V100"}]},{"id":"P71A3","title":"별이 가리킨 낮은 언덕","region":"동부 곡물 교역로","type":"탐험","text":"해가 기울자 두 대의 수레가 진창 앞에 멈췄다. 숲에서 봤던 짐꾼이 당신을 알아보고 손을 들었다.\n\n“장부에 적힌 언덕길을 찾아냈죠. 하지만 그곳으로 돌리면 몇 시간은 더 걸립니다.”\n\n상인 하나가 급하다고 다리를 건너려 한다. 장부 속 길잡이 에르미아가 실존했는지와 상관없이, 지금 위험한 길을 택할 것인지는 당신들 몫이다. 짐꾼은 목에 걸고 있던 오래된 별무늬 펜던트를 쥐었다.","choices":[{"text":"수레를 설득해 함께 언덕으로 안전하게 우회한다","stat":"speech","diff":3,"success":"사람들은 늦게 도착하는 편을 택했다. 해가 완전히 지기 전 마른 지면에 이르자 짐꾼이 별무늬 펜던트를 당신 손에 놓았다. “나보다 길을 더 잘 읽으실 겁니다.”","fail":"급한 상인들이 설득에 응하지 않았다. 짐꾼은 더 큰 분쟁을 막기 위해 각자의 길을 택했다.","ok":{"item":"IT-U70A","flags":{"cor71ADone":true},"rep":{"merchant":1}},"no":{},"next":"V100"},{"text":"일행의 선택에 맡기고 뒤에 남는다","auto":true,"result":"수레마다 바퀴가 다른 방향을 향했다. 당신은 좁은 길을 뒤로했다.","next":"V100"}]},{"id":"P71B1","title":"낡은 물눈금","region":"발트하펜 강변 숲길","type":"탐험","text":"이른 아침, 물풀 사이에 주저앉은 측량사가 낡은 말뚝을 들어 보였다. 말뚝 아래에는 서로 다른 두 높이의 물눈금이 새겨져 있다.\n\n“계절마다 물은 달라지죠. 그런데 이 표시가 잘못돼 있다면 뒤의 여울 마을까지 위험해집니다.”\n\n물길은 고요했지만 오래된 교량의 아래쪽은 패여 있었다. 그는 도시의 서명을 받기 전에 현장 기록부터 맞춰야 한다고 했다.","choices":[{"text":"물이 빠진 자리의 침전물과 눈금을 꼼꼼히 비교한다","stat":"knowledge","diff":2,"success":"기준점을 옮겨 새겼던 흔적을 찾았다. 측량사는 기록을 베껴 주며 마을의 기술자와도 확인해 달라고 했다.","fail":"흙이 무너져 측정을 마칠 수 없다. 측량사는 다시 장비를 갖춰 오겠다고 약속했다.","ok":{"flags":{"cor71B1":true}},"no":{"hp":-1},"next":"V100"},{"text":"측량 작업을 방해하지 않고 떠난다","auto":true,"result":"측량사는 젖은 말뚝을 닦으며 물소리를 듣고 있었다.","next":"V100"}]},{"id":"P71B2","title":"서로 다른 수문 장부","region":"발트하펜 수로 마을","type":"탐험","text":"작업복 차림의 기술자 둘이 장부를 서로 밀어 놓는다. 한쪽은 장마철 기준 수위가 틀렸다고 하고, 다른 쪽은 지난 가을에 바뀐 통행 규칙부터 확인해야 한다고 말한다.\n\n“이걸 만든 사람 이름도 서로 달라요. 누가 먼저 와서 손댔는지는 장부만으로 알 수 없죠.”\n\n당신이 숲에서 본 말뚝의 흠집을 그리자 둘 다 잠시 말을 멈췄다. 필요한 것은 영웅의 이름이 아니라 틀린 수치를 하나씩 바로잡는 일이었다.","choices":[{"text":"두 장부의 기준점을 맞춰 안전한 운항 표식을 제안한다","stat":"knowledge","diff":3,"success":"각 도시가 쓰는 측량 기준이 서로 달랐음이 밝혀졌다. 기술자들은 새로운 경고 표지를 만들고 당신에게 항로 확인을 맡겼다.","fail":"당장 일치하지 않는 수치가 남았다. 기술자들은 장부를 다시 조사해야 한다고 했다.","ok":{"flags":{"cor71B2":true},"rep":{"merchant":1}},"no":{},"next":"V100"},{"text":"책임자를 지정하지 않고 장부를 돌려준다","auto":true,"result":"그들은 서로를 바라보다가 다시 기록을 펼쳤다. 결론은 다음 점검으로 미뤄졌다.","next":"V100"}]},{"id":"P71B3","title":"물길을 건넌 작은 배","region":"남부 수로 교역길","type":"탐험","text":"비가 쏟아진 뒤 하역장 앞에 작은 배들이 묶였다. 당신이 수정한 눈금을 보고 뱃사공이 떠내려온 부표를 걷어냈다.\n\n“이걸 잘못 읽었으면 배 하나가 가라앉았을 거요.”\n\n작업이 끝난 뒤 그는 안쪽에 옛 수위 표시가 새겨진 지도통을 꺼냈다. 그것이 한 기술자의 유품인지 후대 모작인지는 그 역시 모른다고 했다. 다만 낡은 운하의 길목을 표시하는 법만큼은 정확했다.","choices":[{"text":"마지막 안전표지를 확인하고 항로를 열어 준다","stat":"will","diff":3,"success":"당신이 가장 마지막에 위험한 구간을 다시 살폈다. 뱃사공은 지도통을 건넸다. “쓸 줄 아는 손에 두는 게 낫겠지요.”","fail":"표지 한 곳이 다시 흔들렸다. 배들은 하루를 더 기다리기로 했다.","ok":{"item":"IT-U70D","flags":{"cor71BDone":true}},"no":{},"next":"V100"},{"text":"배가 떠나기 전에 안전한 곳으로 돌아간다","auto":true,"result":"먼저 떠날 배의 선장은 물높이를 다시 확인했다.","next":"V100"}]},{"id":"P71C1","title":"눈 속의 열쇠 자국","region":"북방 숲길","type":"탐험","text":"눈에 덮인 오래된 차단막이 기울어 있었다. 인근 주민들은 이 길이 폭설 때 잠시 피난로로 쓰였다고 기억하지만, 군 장부에는 보급용 우회로라고만 기록돼 있다.\n\n낡은 철쇠에 검날로 긁은 듯한 흠집이 나 있었다. 경비병은 손가락으로 그 자리를 짚었다.\n\n“아스렌이란 보초 이야기 아십니까? 사람을 들이려고 규정을 어겼다고도 하고, 무기를 잃어 성문을 비웠다고도 하죠. 어느 쪽이 맞는진 모릅니다.”","choices":[{"text":"얼어붙은 차단막의 경첩과 남은 길을 조사한다","stat":"strength","diff":3,"success":"삐걱거리는 막대를 고정하자 막혔던 피난로가 드러났다. 경비병은 주민들의 기억과 공식 기록을 함께 확인하자고 했다.","fail":"철쇠가 끊어질 듯해 무리하게 밀 수 없다. 경비병은 지원 도구를 가져오겠다고 했다.","ok":{"flags":{"cor71C1":true},"rep":{"guard":1}},"no":{"hp":-2},"next":"V100"},{"text":"위험한 차단막을 그대로 두고 다른 길을 택한다","auto":true,"result":"눈은 계속 내렸다. 병사는 차단막 주위에 새 경고 표식을 세웠다.","next":"V100"}]},{"id":"P71C2","title":"두 부대의 인계 기록","region":"재의 변경백령 관문 마을","type":"탐험","text":"보급창 장부를 펴 놓고 왕국군 서기와 변경백령 병사가 한참을 다퉜다. 같은 날의 기록인데 한쪽에는 짐을 전달한 사람만, 다른 쪽에는 성문을 연 사람만 적혔다.\n\n수선공은 낡은 검집 한 벌을 작업대에 올렸다. “이걸 어느 집안의 보검이라고 부르진 맙시다. 누군가 이 검으로 쇠창살을 들어 올린 것만은 칼등의 홈을 보면 알 수 있겠죠.”\n\n증언을 둘러싼 다툼 때문에 피난길을 수리할 자재조차 묶여 있었다.","choices":[{"text":"두 부대의 물자 인계 시간을 대조해 수리를 재개한다","stat":"knowledge","diff":3,"success":"누락된 시간이 창고의 사본에서 발견됐다. 경비병은 처음으로 다른 부대 서기에게 고개를 숙였다. 검집은 다음 관문으로 가져가 확인하기로 했다.","fail":"종이 하나가 찢겨 판단을 유보했다. 서기들은 사본을 더 가져오기로 했다.","ok":{"flags":{"cor71C2":true},"rep":{"guard":1}},"no":{},"next":"V100"},{"text":"검집의 주인을 단정하지 않고 물러선다","auto":true,"result":"수선공은 검집을 천으로 감싸 둔다. 어느 이름도 그 위에 새겨지지 않았다.","next":"V100"}]},{"id":"P71C3","title":"바람을 막는 성문","region":"북방 방어령 관문길","type":"탐험","text":"밤사이 눈이 들이쳤다. 관문으로 다가오는 마차에는 감기에 걸린 아이와 오래된 부상자가 타고 있었다. 경비는 인계 서류가 늦어졌다며 말을 멈춰 세웠다.\n\n마을에서 본 검집이 검수대에 놓였다. 수선공은 칼등의 홈을 손가락으로 짚으며 말했다. “이게 아스렌의 검인지는 몰라도, 열쇠가 닿지 않던 빗장을 들어 올린 흔적은 남았어요.”\n\n경비병이 묻는다. “규정을 어기지 않으면서 사람을 들일 방법이 있습니까?”","choices":[{"text":"수리 기록과 임시 통행 규정을 제시해 마차를 들인다","stat":"speech","diff":3,"success":"경비는 검문을 끝낸 뒤 문을 열었다. 수선공이 오래된 장검을 당신에게 건넸다. “다음에 이걸 쓸 때도 먼저 사람을 생각했으면 합니다.”","fail":"임시 통행 확인을 맡을 사람이 도착하지 않았다. 마차는 초소 안에서 밤을 보내기로 했다.","ok":{"item":"IT-U70C","flags":{"cor71CDone":true},"rep":{"guard":1}},"no":{},"next":"V100"},{"text":"검문 담당자의 판단을 기다린다","auto":true,"result":"경비병은 임시 막사를 비워 마차의 사람들을 눕혔다. 다음 교대가 올 때까지 기다리기로 했다.","next":"V100"}]},{"id":"P71L1","title":"불 꺼진 봉화의 자리","region":"북방 숲길의 폐초소","type":"탐험","text":"사냥꾼 하나가 눈 속에서 반쯤 파묻힌 봉화대를 발견했다고 했다. 길목의 위험한 적을 물리쳤다는 소식을 듣고서야 그는 당신에게 길을 알려 주었다.\n\n“이곳에서 죽은 사람을 찾아 달라는 건 아니오. 무너지는 구조물이 아래 마을로 굴러떨어지면 그게 걱정이지.”\n\n잔해 아래에는 세 번 꿰맨 천 조각과 주민 이름이 빼곡히 적힌 작은 인계표가 있었다. 로하젠이라는 이름은 두 글자만 읽을 수 있었다.","choices":[{"text":"부서진 봉화대가 무너지지 않게 받치고 인계표를 수습한다","stat":"strength","diff":4,"success":"돌이 내려앉는 동안 버팀목을 세웠다. 주민들은 인계표를 옮겨 적으며 북쪽 길에 남은 사람이 누군지 다시 묻기 시작했다.","fail":"낡은 돌이 한 번 더 무너졌다. 가까이 다가갈 수 없어 위험구역에 표식을 남겼다.","ok":{"flags":{"cor71L1":true}},"no":{"hp":-2},"next":"V100"},{"text":"먼저 마을에 붕괴 위험을 알린다","auto":true,"result":"사냥꾼이 길목에 경고판을 세웠다. 봉화대는 아직 눈 속에 있었다.","next":"V100"}]},{"id":"P71L2","title":"봉화를 넘겨받은 사람들","region":"북방 방어령 관문길","type":"탐험","text":"관문으로 돌아오자 사냥꾼과 수선공이 작은 작업대에서 다투고 있었다. 사냥꾼은 잔해 속 망토를 버려야 한다고 하고, 수선공은 아직 살릴 수 있는 천이 있다고 주장했다.\n\n당신이 지켜 낸 인계표에는 지휘관의 명령보다 먼저 부상자들을 옮긴 사람들의 이름이 적혀 있었다. 어느 군의 깃발 아래 있었는지는 끝내 읽히지 않았다.\n\n수선공은 마지막으로 남은 실을 꿴 뒤 낡은 망토를 어깨 위에 올려 보였다. “누가 입었는지보다, 왜 남겨 두었는지를 알면 좋겠어요.”","choices":[{"text":"기록을 보관하고 수선공에게 망토의 내력을 들려 달라고 한다","stat":"will","diff":4,"success":"사냥꾼은 고개를 끄덕였다. 마을 기록관이 인계표의 사본을 맡고, 수선공은 복원된 망토를 당신에게 건넸다. 신비한 힘을 확증할 수는 없어도 눈바람에는 잘 버틸 옷이었다.","fail":"낡은 이름 몇 줄이 더 훼손돼 기록관이 복원 작업을 미뤘다. 망토는 다시 보관함으로 들어갔다.","ok":{"item":"IT-L70C","flags":{"cor71LDone":true},"rep":{"guard":1}},"no":{},"next":"V100"},{"text":"유품을 보관함에 남겨 두기를 요청한다","auto":true,"result":"수선공은 망토를 조심스레 접어 보관했다. 그들은 다른 부상자들을 돌보러 돌아갔다.","next":"V100"}]}];
const COR71_PATHS={"A":[["eastwoods","P71A1",25,7,null,"cor71ADone"],["eastvillage","P71A2",27,18,"cor71A1","cor71ADone"],["eastroad","P71A3",29,21,"cor71A2","cor71ADone"]],"B":[["southwoods","P71B1",25,7,null,"cor71BDone"],["southvillage","P71B2",27,18,"cor71B1","cor71BDone"],["southroad","P71B3",29,21,"cor71B2","cor71BDone"]],"C":[["northwoods","P71C1",30,7,null,"cor71CDone"],["northvillage","P71C2",32,18,"cor71C1","cor71CDone"],["northroad","P71C3",34,21,"cor71C2","cor71CDone"],["northwoods","P71L1",65,5,"cor71CDone","cor71LDone"],["northroad","P71L2",67,12,"cor71L1","cor71LDone"]]};
const COR71_COMPLETED={P71A1:'cor71A1',P71A2:'cor71A2',P71A3:'cor71ADone',P71B1:'cor71B1',P71B2:'cor71B2',P71B3:'cor71BDone',P71C1:'cor71C1',P71C2:'cor71C2',P71C3:'cor71CDone',P71L1:'cor71L1',P71L2:'cor71LDone'};
for(const e of COR71_SCENES){if(EVENT_MAP[e.id])throw Error('COR71 duplicate event '+e.id);EVENTS.push(e);EVENT_MAP[e.id]=e;}
/* Eдан하르 v9: the prophet is a canonical mortal scholar; attribution of this
   particular manuscript is still an unverified local tradition. */
const cor71Prophet=ITEM_MAP['IT-M70A'];
if(!cor71Prophet)throw Error('COR71 mythic record missing');
cor71Prophet.desc='마도의 선지자에게서 전해졌다고 소문난 오래된 주해서의 파편. 학자의 실존과 이 파편의 진품 여부는 별개의 문제다.';
cor71Prophet.lore={title:'역사와 전승',text:'제4시대 초기 아르케니아의 학술원 창설에 기여한 필멸자 마법사, 이른바 「마도의 선지자」는 실제 역사 속 인물이다. 그러나 이 주해서의 저자가 그였는지는 알 수 없다. 후대 필사자들이 남긴 여러 필적이 겹쳐 있으며, 여백의 실험 도해는 현대 연구자조차 판독에 이견이 있다. 선지자가 예언서를 남겼거나 신의 힘을 직접 옮겨 적었다는 주장을 뒷받침하지 않는다. 학술원 공식 정본·본명은 확인되지 않았다.',evidence:'에단하르 v9 PART M의 선지자 실존 정사 + COR 원고의 진위 미확정',status:'역사적 인물 실존은 공유 정사 · 물품 유래는 COR 내부 전승'};
function cor71Available(){
 if(!state||state.status!=='active'||!state.route||state.pending||state.event!=='V100'||state.days>=COR39_PACING.roamingCloses)return [];
 const region=state.route,here=cor60Ensure(),days=state.days||1,t=cor16Travel();
 return (COR71_PATHS[region]||[]).filter(([node,id,min,chance,req,done])=>{
   if(node!==here||days<min||state.flags?.[done]||state.flags?.[COR71_COMPLETED[id]])return false;
   if(req&&!state.flags?.[req])return false;
   if(id==='P71L1'||id==='P71L2'){
      const ledger=cor31Ledger();if(!(ledger?.tier3Kills>=1))return false;
   }
   if(id==='P71A1'||id==='P71B1'||id==='P71C1')return !!(t.cor60Visited||[]).includes((COR60_DEST[region]||{}).village);
   return true;
 });
}
/* Single small side pool. Wilderness combat and existing merchant/rumour slots
   remain dominant; the natural stumble is not a guaranteed quest menu. */
const cor71PrevWander=cor16Wander;
cor16Wander=function(type){
 if(!requireFresh()||!state||state.pending||state.event!=='V100')return;
 const options=cor71Available();
 if(options.length){
  const seed=(state.runId||'')+'|71|'+state.days+'|'+cor60Ensure()+'|'+type;
  const selected=options[cor47Hash(seed)%options.length];
  const [node,id,min,chance]=selected;
  const mult=type==='explore'?1:0.65;
  if(draw(100)<=Math.max(1,Math.round(chance*mult))){cor16GoEvent(id,'free');return;}
 }
 return cor71PrevWander(type);
};
/* Older eventChanges accidentally compared UID strings with whole instance objects,
   hiding newly earned equipment in the on-screen result. Preserve other deltas. */
const cor71PriorEventChanges=eventChanges;
eventChanges=function(before){
 const rows=cor71PriorEventChanges(before);
 if(before?.inventory && state?.inventory){
  const noted=new Set(rows.filter(x=>x.title==='획득').map(x=>x.description));
  for(const inst of state.inventory){
   if(!before.inventory.includes(inst.uid)&&ITEM_MAP[inst.id]){
    const name=itemLabel(inst);
    if(!noted.has(name)){rows.push({title:'획득',description:name});noted.add(name);}
   }
  }
 }
 return rows;
};
window.__COR71_QA__=()=>({version:VERSION,events:EVENTS.length,items:ITEMS.length,newEvents:COR71_SCENES.map(x=>x.id),rarities:COR70_RARITIES,available:state?.event==='V100'?cor71Available().map(x=>x[1]):[],audit:audit()});

/* COR 0.0.72 region legends & evidence: generated from authored JSON */
const COR72_SCENES=[{"id":"P72B1","title":"붉은 실이 묶인 항운장","region":"발트하펜 수로 마을","type":"탐험","text":"물길이 잠잠해진 날, 늦게 도착한 하역꾼이 품삯 절반을 받지 못했다며 말없이 장부를 내밀었다. 기술자는 장부를 덮으려 하고, 옆에 있던 젊은 배달꾼은 젖은 봉투에서 붉은 실을 꺼낸다.\n\n“우리 할머니는 이 실을 묶으면 말싸움이 끝난다고 하셨어요. 바르베나가 하던 방식이라나. 하지만 묶기만 해서 밀린 돈이 생기는 건 아니잖아요.”\n\n장부에는 물이 불어나 배가 돌아간 날짜와 품삯을 지급한다는 날짜가 서로 다르게 적혀 있다.","choices":[{"text":"배가 우회한 날짜와 노동자의 실제 작업일을 나누어 기록한다","stat":"knowledge","diff":3,"success":"누락된 작업일이 밝혀졌다. 하역꾼은 그날 같이 일한 사람의 이름도 적어 두었다.","fail":"장부의 일부가 젖어 글자가 겹쳤다. 다른 원본이 필요하다.","ok":{"flags":{"cor72B1":true},"rep":{"merchant":1}},"no":{},"next":"V100"},{"text":"말이 길어지기 전에 현장을 떠난다","auto":true,"result":"배달꾼은 붉은 실을 접어 봉투에 넣었다. 당사자들은 다시 장부를 펼친다.","next":"V100"}]},{"id":"P72B2","title":"하역장에 남은 빈 칸","region":"남부 수로 교역길","type":"탐험","text":"두 회원 도시의 짐이 같은 창고에 도착했는데 인부의 기록에는 어느 도시에 청구해야 하는지 비어 있었다.\n\n“저쪽 도시가 먼저 쓰라 했다니까요.” 하역장은 목소리로 가득 찼다. 어제 만난 배달꾼은 물에 젖은 봉투를 말리며 당신을 알아본다.\n\n“바르베나란 이름이 적힌 옛 중재 기록이 있긴 한데, 어느 평의회의 공문은 아니에요. 이 계약서부터 해결해야겠죠.”","choices":[{"text":"각 도시 대표가 확인할 수 있는 임시 분담안을 제시한다","stat":"speech","diff":3,"success":"당사자들이 서로의 이름과 금액을 기록했다. 배달꾼은 중재 기록 사본을 마을로 가져가자고 했다.","fail":"도시 대표 한 사람이 자신이 서명할 권한이 없다고 말해 협상은 다음 날로 넘어갔다.","ok":{"flags":{"cor72B2":true},"rep":{"merchant":1}},"no":{},"next":"V100"},{"text":"결정 권한이 있는 담당자에게 맡긴다","auto":true,"result":"하역꾼들은 빈 장부 칸을 그대로 남기고 담당자의 도착을 기다린다.","next":"V100"}]},{"id":"P72B3","title":"한 사람의 이름으로 쓰지 않은 합의","region":"발트하펜 수로 마을","type":"탐험","text":"마을의 작은 회의실. 지난번 다투던 두 도시 대표와 하역꾼들이 하나씩 자리를 차지했다. 배달꾼은 붉은 실로 묶인 낡은 반지와 새 계약서를 나란히 내려놓는다.\n\n“옛 바르베나가 남긴 거라지만, 우리 할머니도 몇 대째 쓰셨죠. 이걸 진품이라고 할 수는 없어요.”\n\n이번 합의는 아무 한 사람의 이름으로 쓰지 않는다. 대표들과 노동자들의 서명을 받을 수 있느냐가 관건이다.","choices":[{"text":"모두가 이해한 액수와 지급일을 읽고 서명을 받는다","stat":"speech","diff":4,"success":"서명이 끝나자 하역꾼이 잃어버린 품삯을 돌려받았다. 배달꾼은 붉은 매듭의 반지를 당신 손에 놓았다. “말보다 기록을 먼저 본 사람에게 맡길게요.”","fail":"누군가 지급 기한을 다시 바꾸려 했다. 계약은 보류됐고 반지는 아직 보관함에 남았다.","ok":{"item":"IT-U70B","flags":{"cor72BDone":true},"rep":{"merchant":1}},"no":{},"next":"V100"},{"text":"동의하지 않은 사람의 서명을 대신하지 않는다","auto":true,"result":"당사자들은 다음 회의 날짜를 적었다. 옛 반지는 원래 상자에 들어갔다.","next":"V100"}]},{"id":"P72A1","title":"이삭 문양의 서로 다른 깃발","region":"황금 들판 접경 마을","type":"탐험","text":"밤 장터에서 농부 둘이 나무판에 새긴 곡식 문양을 두고 실랑이를 벌였다. 한쪽은 혁명 때 함께 경비를 섰다는 창병의 표식이라 하고, 다른 쪽은 더 오래전 공동창고의 표시라고 한다.\n\n“그 창 하나 때문에 연맹이 세워졌다고 하면 아무도 우리 아버지 얘길 듣지 않겠죠.” 노인이 장부를 닫는다.\n\n옛 짐꾼 에르미아의 언덕길을 기억한 사람들은 당신에게 서명과 창고 인계표를 보여 준다.","choices":[{"text":"서로 다른 시대의 곡식 무늬를 대조한다","stat":"knowledge","diff":4,"success":"문양이 여러 시대에 다시 쓰였다는 사실이 드러났다. 마을은 초소 터의 위치를 적어 주었다.","fail":"깃발의 제작연대가 기록과 맞지 않았다. 마을은 더 확인하기로 했다.","ok":{"flags":{"cor72A1":true}},"no":{},"next":"V100"},{"text":"어느 가문이 썼는지 섣불리 결정하지 않는다","auto":true,"result":"논쟁은 계속됐지만 서로의 기록을 불태우지는 않았다.","next":"V100"}]},{"id":"P72A2","title":"무너진 곡물 호위초소","region":"동부 변두리 숲","type":"탐험","text":"폐초소의 흙바닥에는 새끼줄 자국과 오래된 곡물 낟알이 함께 묻혀 있었다. 마을에서 온 짐꾼은 창날이 부러진 자루와 낡은 경비일지를 들고 나왔다.\n\n“무명 창병이 혼자 적을 물리쳤다는 노래는 들었어요. 하지만 이 일지에는 순번대로 초소를 지킨 스물한 사람의 이름이 있네요.”\n\n다른 쪽 길에는 며칠 전부터 큰 짐승의 흔적이 이어진다. 지키기 힘든 초소에 혼자 머물 수는 없다.","choices":[{"text":"짐승이 돌아오기 전에 경비일지와 창대의 표식을 수습한다","stat":"agility","diff":4,"success":"짐꾼들이 둘씩 짝을 지어 잔해를 옮겼다. 마을 대장간에서 오래된 날과 자루를 이어 볼 수 있겠다.","fail":"바람에 흙벽이 무너져 일지를 꺼내지 못했다. 짐승 흔적 때문에 다음 기회를 기다린다.","ok":{"flags":{"cor72A2":true}},"no":{"hp":-2},"next":"V100"},{"text":"초소 근처에 위험 표지를 세우고 물러난다","auto":true,"result":"마을의 다른 호송대에는 위험한 우회길을 알려 주었다.","next":"V100"}]},{"id":"P72A3","title":"스물한 사람의 맹약","region":"동부 곡물 교역로","type":"탐험","text":"비가 그친 뒤 수레들이 초소에서 가져온 창대를 지고 교역로에 모였다. 대장장이가 오래된 강철 날을 새 자루에 단단히 고정했다.\n\n“이걸 실제 그 창병이 썼는지는 모르겠소. 오래된 일지는 창 하나보다 사람이 많았단 이야기만 들려주네.”\n\n운송 조합은 누가 어디까지 호위를 맡는지 약속을 새로 쓰려 한다. 마지막 구간의 경비 책임을 서로 피하고 있었다.","choices":[{"text":"대금보다 피난 경로와 공동 경비 순번을 먼저 합의한다","stat":"will","diff":4,"success":"각 마을 대표가 자신의 순번을 적었다. 대장장이는 손질한 사냥창을 당신에게 건넸다. “한 사람의 전공으로 떠벌리지 않고 잘 써 주시오.”","fail":"협의가 끝나지 않아 창은 공동 창고에 남았다. 교대 인원부터 다시 모아야 한다.","ok":{"item":"IT-L70A","flags":{"cor72ADone":true},"rep":{"guard":1,"merchant":1}},"no":{},"next":"V100"},{"text":"마을들끼리 정한 경비 순번을 기다린다","auto":true,"result":"경비 표가 완성될 때까지 수레 한 대가 더 머물기로 했다.","next":"V100"}]},{"id":"P72S1","title":"바닷소금이 묻은 화물상자","region":"남부 수로 교역길","type":"탐험","text":"원양 항해용 못과 바닷소금으로 얼룩진 나무상자가 수레에서 내려졌다. 안쪽에는 벨마르 선원의 서명과 이름을 알 수 없는 바닷길 표식이 남았다.\n\n“우린 바다를 여기까지 끌고 오는 사람들이 아닙니다.” 상인이 말했다. “배가 항구에 닿으면 물건은 여러 번 환적돼 육로로 오죠. 문제는 화물 확인서가 중간에 사라졌다는 겁니다.”\n\n길드 사람들은 이것을 왕실의 비밀 해도라고 떠들지만 손바닥만 한 항해용 주석이 전부다.","choices":[{"text":"화물 봉인과 환적 기록을 대조해 선원의 행방을 찾는다","stat":"knowledge","diff":4,"success":"항구에서 온 편지를 받은 서기가 마지막 환적 창고를 가리켰다.","fail":"서명이 두 번 덧칠되어 항구 이름을 정확히 읽지 못했다.","ok":{"flags":{"cor72S1":true}},"no":{},"next":"V100"},{"text":"입증되지 않은 해도 이야기에 값을 매기지 않는다","auto":true,"result":"상인은 등대 그림이 흔한 장식일 수도 있다고 말했다.","next":"V100"}]},{"id":"P72S2","title":"검은 등대는 어디에 있나","region":"발트하펜 수로 마을","type":"탐험","text":"낡은 항해일지를 탁자에 펼친 사람은 벨마르 출신으로, 얼마 전 하구에서 육로로 넘어왔다는 항해사였다.\n\n“검은 등대라면 지그로엔다 다른 자리에 그립니다. 위험 해협을 표시한 것일 수도, 등대처럼 보인 바위일 수도 있죠.”\n\n항해사는 새 종이에 안전한 계절과 피해야 할 조류를 써 넣는다. 옛 일지의 바닷길을 그대로 따라가려는 일행이 있다는 말에 얼굴이 어두워졌다.","choices":[{"text":"서로 다른 지도에서 겹치는 얕은 여울과 항행 계절만 남긴다","stat":"knowledge","diff":4,"success":"서로 일치하는 위험 구간만 남기자 항해사가 항해일지의 남은 권을 찾는 데 함께하자고 제안했다.","fail":"서로 다른 축척을 맞추는 데 실패했다. 항해사는 지도를 다시 펼쳐 놓았다.","ok":{"flags":{"cor72S2":true}},"no":{},"next":"V100"},{"text":"위험한 항로라는 소문을 퍼뜨리지 않기로 한다","auto":true,"result":"항해사는 당장의 무리한 항해를 말리는 편지를 작성했다.","next":"V100"}]},{"id":"P72S3","title":"되돌아온 배의 항로장","region":"남부 수로 교역길","type":"탐험","text":"항구로 돌아갈 물자가 묶이고, 상인은 어느 길로 보낼지 결정하지 못했다. 항해사가 당신이 고쳐 쓴 여울 지도를 받아들자 속장갑 사이에서 두꺼운 항로장이 나왔다.\n\n“이건 우리 집안이 고치고 이어 쓴 책입니다. 검은 등대의 바위 그림은 아주 오래됐지요. 어느 삼두정 가문이 직접 썼다거나 국왕이 하사했다는 말을 믿진 않습니다.”\n\n그는 책에 남겨 둔 항로 주의사항이 안전하게 다음 항해사에게 전달되길 바랐다.","choices":[{"text":"운송 경로와 위험 경고를 정확히 적어 항해사와 서명한다","stat":"speech","diff":4,"success":"상인이 화물 인수증을 발행했다. 항해사는 항로장을 당신에게 남겼다. “물건이 아니라 사람을 먼저 돌아오게 만드는 데 써 주세요.”","fail":"수취인이 위험 표지의 뜻을 잘못 이해해 인수증을 재작성하기로 했다.","ok":{"item":"IT-L70B","flags":{"cor72SDone":true},"rep":{"merchant":1}},"no":{},"next":"V100"},{"text":"장부를 원 소유자에게 돌려준다","auto":true,"result":"항해사는 장부를 보관하며 다른 배가 안전하게 귀항하길 빌었다.","next":"V100"}]},{"id":"P72BE","title":"붉은 실이 다시 매인 날","region":"발트하펜 수로 마을","type":"탐험","text":"물가 창고에 오래전 다투던 하역꾼이 나타났다. 그는 쌈짓돈을 꺼내 새 도르래를 산 뒤 배달꾼에게 손바닥을 펼쳐 보였다.\n\n“밀렸던 품삯의 절반은 집에 가져다줬고, 나머지는 함께 일하는 사람의 밧줄을 새로 샀소.”\n\n배달꾼은 붉은 매듭을 알아보고 웃었다. “그걸 팔았다면 우리가 누구에게 빚졌는지 모를 뻔했네요. 이제 다른 도시에서도 같은 장부를 쓸 수 있을까요?”","choices":[{"text":"새 장부 견본을 만드는 데 시간을 보탠다","stat":"knowledge","diff":3,"success":"노동자들은 다음 급료날에도 쓸 수 있도록 빈 칸이 많은 장부를 만들었다.","fail":"표기 방식에 의견이 갈렸지만 각자의 쪽지를 가져가기로 했다.","ok":{"flags":{"cor72BEpilogue":true},"rep":{"merchant":1}},"no":{},"next":"V100"},{"text":"그들의 달라진 생활을 듣고 길을 떠난다","auto":true,"result":"배달꾼은 다음에 마을에 오면 새 기록을 보여 주겠다고 했다.","next":"V100"}]},{"id":"P72AE","title":"도망치지 않은 교대조","region":"황금 들판 접경 마을","type":"탐험","text":"비가 내린 날, 예전에 서로 초소 교대를 미루던 농부들이 이제 자신들이 정한 순번에 따라 창고를 지키고 있었다.\n\n“그 창 이야기를 노래로 만들자는 사람도 있어요.” 젊은 호위꾼이 웃었다. “하지만 노래에 제 몫까지 빼먹진 말았으면 좋겠네요.”\n\n노인은 순번표에서 사라진 사람의 이름을 천천히 지웠다. 오늘도 여전히 경비비와 농사일 사이에 계산할 것이 많다.","choices":[{"text":"경비비가 부족한 집을 위해 임시 분담안을 계산한다","stat":"knowledge","diff":3,"success":"노인이 계산을 마치고 젊은 호위꾼에게 순번표를 건넸다. 갈등이 모두 사라지진 않았지만 다음 주 일정은 정해졌다.","fail":"몇 농가가 여전히 경비비를 감당하기 어려웠다. 주민들은 분담안을 다시 고치기로 했다.","ok":{"flags":{"cor72AEpilogue":true},"rep":{"guard":1}},"no":{},"next":"V100"},{"text":"호위꾼과 함께 점검을 마치고 떠난다","auto":true,"result":"젊은 호위꾼은 먼저 문단속을 하고 당신에게 손을 흔들었다.","next":"V100"}]},{"id":"P72T1","title":"첫 종탑의 세 필사본","region":"로스반트 왕도 기록실","type":"탐험","text":"마차를 따라 왕도로 들어온 수문 기술자에게 한 기록관이 서로 다른 필체의 세 장을 보여 주었다.\n\n“이 서판은 추방당한 서기의 유품이라고도 하고, 몇 세대 뒤 만든 모작이라고도 합니다. 어느 나라의 공식 기록이라고 하기엔 연대가 어긋나요.”\n\n그는 수운 도면에 남은 도시의 이름 하나가 예전 문서와 닮았다는 사실을 짚었다. 당신이 벨마르 항로장을 구별할 때 썼던 비교법이 도움이 될 수도 있겠다.","choices":[{"text":"필체와 제작 시기가 다른 세 기록을 분리한다","stat":"knowledge","diff":5,"success":"후대 필사자가 원고 둘을 이어 붙인 자리가 드러났다. 기록관은 수로 마을의 옛 측량자에게 확인을 요청했다.","fail":"서명과 연대가 맞지 않았다. 기록관은 성급한 동일시를 말렸다.","ok":{"flags":{"cor72T1":true}},"no":{},"next":"V100"},{"text":"진품이라는 선언을 유보하고 기록을 돌려준다","auto":true,"result":"기록관은 어느 쪽 주장도 장부에 단정하지 않았다.","next":"V100"}]},{"id":"P72T2","title":"세 번 달라진 종소리","region":"발트하펜 수로 마을","type":"탐험","text":"오래된 예배당의 종 아래에는 빛바랜 수도 표식이 남았다. 기술자는 이름 없는 도시가 세 차례 이름을 바꿨을 가능성을 보여 준다.\n\n“이 종이 서판의 시대와 같다는 뜻은 아닙니다. 뒤에 누군가 아주 오래된 글자를 흉내 냈을 수도 있지요.”\n\n주민들은 자신들의 성스러운 종을 외지인이 가져갈까 경계했다. 조사에는 예배당 관리인과 수문 기술자의 동의가 모두 필요하다.","choices":[{"text":"주민 앞에서 조사 범위와 사본 보관 장소를 합의한다","stat":"speech","diff":5,"success":"관리인이 돌의 탁본을 허락했다. 원본은 그대로 두고 다른 기록과 비교할 수 있게 됐다.","fail":"관리인은 공개 기록을 먼저 보여 달라고 요구했다. 탁본은 보류됐다.","ok":{"flags":{"cor72T2":true}},"no":{},"next":"V100"},{"text":"종을 건드리지 않고 관리인에게 감사를 전한다","auto":true,"result":"관리인은 예배당 문을 닫고 다음 예배를 준비했다.","next":"V100"}]},{"id":"P72T3","title":"매몰된 기록고의 돌바닥","region":"발트하펜 강변 숲길","type":"탐험","text":"물이 줄어든 하천 가장자리에서 토사가 드러나며 작은 석실의 바닥이 보였다. 그곳에 꽂힌 석판 조각은 낯선 방향으로 읽히는 문자를 담고 있었다.\n\n측량사는 문이 더 무너질 수 있다고 경고했다. 이미 위험한 짐승이 이 지역을 어슬렁거리는 터라, 조사는 한정된 시간에 끝내야 한다.\n\n“선대 도시의 관리 문서일 수도 있습니다. 왕국 전체의 비밀이라며 떠들지 말아 주십시오.”","choices":[{"text":"석실을 받치고 문자의 배열과 출토 위치를 기록한다","stat":"strength","diff":5,"success":"잦은 진동을 피해 얇은 서판을 들어냈다. 정확한 위치도 기록해 훗날 연구자가 다시 확인할 수 있게 했다.","fail":"받침목이 휘었다. 동행자들의 안전을 위해 석실에서 물러섰다.","ok":{"flags":{"cor72T3":true}},"no":{"hp":-3},"next":"V100"},{"text":"현장에 경고 표식을 남기고 수위가 낮아지길 기다린다","auto":true,"result":"측량사는 다른 사람들이 출토 장소를 망치지 않도록 위치만 기록했다.","next":"V100"}]},{"id":"P72T4","title":"서판이 말하지 않는 것","region":"남부 수로 교역길","type":"탐험","text":"기술자와 기록관이 물류창고에서 마지막 기록을 대조했다. 출토 기록과 탁본, 왕도에서 가져온 필사본이 서로 완전히 맞지는 않는다.\n\n“이걸 어느 도시가 강제로 쫓아낸 서기의 물건이라고 단정하면 그때부터는 학문이 아니지요.”\n\n기록관은 석판에 새 보호 상자를 만들었다. 박물관에 두라는 사람과 현장 조사를 마칠 때까지 연구자에게 맡기라는 사람 사이에서 아직 합의가 필요하다.","choices":[{"text":"탁본을 공개하고 조사 기록을 공동 보관하는 조건을 제안한다","stat":"will","diff":5,"success":"기록관과 측량사가 공동 열람을 약속했다. 원본의 진위는 열린 질문으로 남기고, 보호 상자를 당신에게 맡겼다.","fail":"유물의 보관 책임을 정하지 못했다. 서판은 창고의 보호함에 남았다.","ok":{"item":"IT-A70A","flags":{"cor72TDone":true},"rep":{"merchant":1}},"no":{},"next":"V100"},{"text":"원본을 기록관에게 맡기고 돌아선다","auto":true,"result":"기록관은 석판이 사라지지 않도록 서명된 봉인을 붙였다.","next":"V100"}]},{"id":"P72F1","title":"두 시대의 설원 깃발","region":"북방 방어령 관문길","type":"탐험","text":"북쪽 보급대는 출처가 다른 깃무늬 둘을 함께 보관하고 있었다. 하나는 현재 부대의 표지, 다른 하나는 오래전에 버려진 성채에서 나왔다는 천의 무늬다.\n\n“같아 보인다고 모두 우리 선조의 군기라고 할 수는 없죠.” 보급관이 말한다. “이게 진짜 어느 시대 물건인지 알아낼 수 있다면 잊힌 병사들 이름도 찾아볼 수 있을 겁니다.”\n\n당신이 복원된 봉화 망토를 어디서 얻었는지 묻는 주민도 있었다.","choices":[{"text":"부대 문서와 낡은 깃의 직조 방식을 비교한다","stat":"knowledge","diff":5,"success":"비슷해 보이는 무늬에 다른 실이 쓰였다. 보급관은 옛 성채의 출입기록을 확인해 보기로 했다.","fail":"천이 너무 오래돼 비교를 마치기 어려웠다.","ok":{"flags":{"cor72F1":true}},"no":{},"next":"V100"},{"text":"출처를 단정하지 않고 보급대에 돌려준다","auto":true,"result":"보급관은 기록을 덮고 남은 물자를 정리했다.","next":"V100"}]},{"id":"P72F2","title":"돌아오지 않은 수선 목록","region":"재의 변경백령 관문 마을","type":"탐험","text":"낡은 작업대에서 수선공이 이름 없는 군복 조각들을 펼쳤다.\n\n“옛 성채에서 나온 깃장식이라면, 이 자수와 같이 쓰였다는 말이 있어요. 하지만 이쪽 기록은 최근 전쟁의 물건이라 날짜가 다릅니다.”\n\n같은 장소가 여러 시대에 반복해서 쓰였을 가능성이 남았다. 수선공은 분실자 명부를 섣불리 하나로 합치지 말아 달라고 요청한다.","choices":[{"text":"전쟁마다 서로 다른 명부를 구분해 병사 가족의 증언을 적는다","stat":"speech","diff":5,"success":"수선공은 다음 세대에 남길 이름을 새 장부에 적었다. 옛 성채의 위치를 알려 줄 편지를 얻었다.","fail":"서명이 확실하지 않은 이름을 더해 달라는 요구가 나왔다. 다음 확인을 기다리기로 했다.","ok":{"flags":{"cor72F2":true},"rep":{"guard":1}},"no":{},"next":"V100"},{"text":"옛 이름을 지금 사람들에게 억지로 붙이지 않는다","auto":true,"result":"수선공은 분실자 명부를 조심히 접었다.","next":"V100"}]},{"id":"P72F3","title":"성채 아래 얼음의 틈","region":"북방 잿빛 산길","type":"탐험","text":"겨울이 깊어지자 바람에 깎인 계단 아래 오래된 돌문이 드러났다. 주민들은 이곳이 아주 오래된 성채의 일부일지도 모른다고 한다.\n\n“눈보라에 길이 막히면 한 사람도 돌아오지 못할 수 있습니다.” 길잡이가 횃불을 꺼내 들었다.\n\n무너진 기둥 곁에는 금속 깃장식과 닮은 자국이 돌에 찍혀 있었다. 희귀한 강적의 출몰을 경계해야 하는 위험지역이다.","choices":[{"text":"퇴로를 확보한 뒤 출토 위치와 마모된 자국을 기록한다","stat":"agility","diff":5,"success":"길잡이와 간격을 유지하며 무너진 계단을 건넜다. 바위 틈에서 깃장식의 나머지 조각을 회수했다.","fail":"발밑에 눈이 무너졌다. 일행은 더 깊이 들어가지 않고 귀환했다.","ok":{"flags":{"cor72F3":true}},"no":{"hp":-3},"next":"V100"},{"text":"눈보라가 지나갈 때까지 접근을 중단한다","auto":true,"result":"길잡이는 다른 탐험자가 접근하지 않도록 표식을 남겼다.","next":"V100"}]},{"id":"P72F4","title":"깃발을 대신한 이름들","region":"북방 방어령 관문길","type":"탐험","text":"길잡이와 수선공, 보급관이 마주 앉아 서로의 기록을 펼쳤다. 오래된 성채가 현 변경백령보다 오래된 것인지 아직도 알 수 없었다.\n\n“왕궁과 관련이 있다더라는 소문은 여기선 근거가 없습니다.” 보급관이 말한다. “이 깃장식을 한 사람의 무공을 드러내는 증거로 삼지 맙시다.”\n\n수선공은 부러진 장식에 얇은 고리를 달았다. 지난 겨울 구해 낸 주민들은 그날의 구조대 이름을 적어 두었다.","choices":[{"text":"옛 성채의 연구 기록과 주민 구조 기록을 나누어 보존한다","stat":"will","diff":5,"success":"보급관은 석고 탁본을 보관하고, 회수한 깃장식을 당신에게 건넸다. 진위를 밝힐 가능성은 남아 있다.","fail":"어떤 기록을 누가 보관할지 합의하지 못했다. 물건은 다시 초소 안으로 옮겨졌다.","ok":{"item":"IT-A70B","flags":{"cor72FDone":true},"rep":{"guard":1}},"no":{},"next":"V100"},{"text":"깃장식을 당분간 초소에 보존하자고 제안한다","auto":true,"result":"보급관은 곁에 등불을 세우고 기록 상자를 잠갔다.","next":"V100"}]}];
const COR72_PATHS={"A":[{"node":"eastvillage","id":"P72A1","day":45,"chance":14,"requires":"cor71ADone","done":"cor72A1","tier":1},{"node":"eastwoods","id":"P72A2","day":51,"chance":20,"requires":"cor72A1","done":"cor72A2","tier":0},{"node":"eastroad","id":"P72A3","day":58,"chance":25,"requires":"cor72A2","done":"cor72ADone","tier":0},{"node":"eastvillage","id":"P72AE","day":68,"chance":16,"requires":"cor72ADone","done":"cor72AEpilogue","tier":0}],"B":[{"node":"southvillage","id":"P72B1","day":26,"chance":14,"requires":"cor71B1","done":"cor72B1","tier":0},{"node":"southroad","id":"P72B2","day":31,"chance":20,"requires":"cor72B1","done":"cor72B2","tier":0},{"node":"southvillage","id":"P72B3","day":36,"chance":25,"requires":"cor72B2","done":"cor72BDone","tier":0},{"node":"southroad","id":"P72S1","day":48,"chance":14,"requires":"cor72BDone","done":"cor72S1","tier":1},{"node":"southvillage","id":"P72S2","day":56,"chance":19,"requires":"cor72S1","done":"cor72S2","tier":0},{"node":"southroad","id":"P72S3","day":64,"chance":25,"requires":"cor72S2","done":"cor72SDone","tier":0},{"node":"southvillage","id":"P72BE","day":43,"chance":19,"requires":"cor72BDone","done":"cor72BEpilogue","tier":0},{"node":"capital","id":"P72T1","day":73,"chance":11,"requires":"cor72SDone","done":"cor72T1","tier":2},{"node":"southvillage","id":"P72T2","day":80,"chance":13,"requires":"cor72T1","done":"cor72T2","tier":2},{"node":"southwoods","id":"P72T3","day":89,"chance":13,"requires":"cor72T2","done":"cor72T3","tier":2},{"node":"southroad","id":"P72T4","day":99,"chance":17,"requires":"cor72T3","done":"cor72TDone","tier":2}],"C":[{"node":"northroad","id":"P72F1","day":75,"chance":11,"requires":"cor71LDone","done":"cor72F1","tier":2},{"node":"northvillage","id":"P72F2","day":83,"chance":13,"requires":"cor72F1","done":"cor72F2","tier":2},{"node":"northwoods","id":"P72F3","day":92,"chance":13,"requires":"cor72F2","done":"cor72F3","tier":2},{"node":"northroad","id":"P72F4","day":103,"chance":17,"requires":"cor72F3","done":"cor72FDone","tier":2}]};
for(const e of COR72_SCENES){if(EVENT_MAP[e.id])throw Error('COR72 duplicate event '+e.id);EVENTS.push(e);EVENT_MAP[e.id]=e;}
function cor72Available(){
 if(!state||state.status!=='active'||!state.route||state.pending||state.event!=='V100'||state.days>=COR39_PACING.roamingCloses)return [];
 const node=cor60Ensure(),day=state.days||1,t=cor16Travel(),ledger=cor31Ledger();
 return (COR72_PATHS[state.route]||[]).filter(e=>{
  if(e.node!==node||day<e.day||state.flags?.[e.done])return false;
  if(e.requires&&!state.flags?.[e.requires])return false;
  if(e.tier>0&&ledger.tier3Kills<e.tier)return false;
  if(e.id==='P72B1'&&!(t.cor60Visited||[]).includes('southwoods'))return false;
  if(e.id==='P72A1'&&!(t.cor60Visited||[]).includes('eastwoods'))return false;
  return true;
 });
}
const cor72PrevWander=cor16Wander;
cor16Wander=function(type){
 if(!requireFresh()||!state||state.pending||state.event!=='V100')return;
 const options=cor72Available();
 if(options.length){
  const key=(state.runId||'')+'|72|'+state.days+'|'+cor60Ensure()+'|'+type;
  const selected=options[cor47Hash(key)%options.length];
  if(draw(100)<=Math.max(1,Math.round(selected.chance*(type==='explore'?1:0.60)))){
   cor16GoEvent(selected.id,'free');return;
  }
 }
 return cor72PrevWander(type);
};
window.__COR72_QA__=()=>({version:VERSION,events:EVENTS.length,items:ITEMS.length,newScenes:COR72_SCENES.map(e=>e.id),available:state?.event==='V100'?cor72Available().map(e=>e.id):[],audit:audit()});

/* COR v0.0.73 — NPC tangible gifts, fair one-off trades, and regional aftermath. */
/* v0.0.189: display-only Korean particle agreement for existing NPC names. */
function cor189Particle(name,withFinal,withoutFinal){
  const c=Array.from(String(name||'')).at(-1)||'';
  const n=c.charCodeAt(0);
  const final=n>=0xAC00&&n<=0xD7A3&&(n-0xAC00)%28!==0;
  return final?withFinal:withoutFinal;
}
const COR73_PEOPLE=[{"key":"marena","name":"마레나","npc":"NPC-002","nodes":["capital","eastroad"],"slots":["offhand","feet","body"],"reward":"IT-O03","role":"수레에 오른 물건이 어디서 왔는지 기억하는 상인","gift":"수레 위에 쌓아 두기보다 누구에게 필요한 물건인지 먼저 묻는다.","trade":"당신에게는 가죽 장부가 유용할 거라며, 자신이 쓰던 빈 장부를 내민다.","epilogue":"며칠 뒤 마레나의 수레 곁에는 새 장부와 낡은 장비를 정리한 상자가 놓여 있었다.\n\n“저번 물건은 아무 데나 팔지 않았어요. 이동 중 발이 아픈 짐꾼이나 새로 들어온 운송인에게 필요한지 먼저 물었죠.”\n\n그녀는 물건을 싸게 샀다고 자랑하지 않았다. 그걸 들고 돌아간 사람의 얼굴이 조금 나아졌다고 말할 뿐이었다.","yes":"물건을 건넨 사람과 받는 사람의 이름을 별도로 적어 둔다.","good":"마레나는 다음 수레편에 필요 물품을 미리 분류하기 시작했다. 당신이 남긴 흔적은 장부 한 장에 기록됐다.","no":"마레나는 이름을 밝히기 싫어하는 이도 있다며 사람의 사정을 기록할 때 조심하자고 했다.","stat":"knowledge","rep":"merchant","event":"P73M1"},{"key":"dorin","name":"도린","npc":"NPC-007","nodes":["southvillage","southroad"],"slots":["offhand","feet"],"reward":"IT-O04","role":"하류 주민이 새는 물 때문에 고생하는지 직접 확인하는 수로 기술자","gift":"도린은 물건보다 그것이 현장의 일을 줄여 줄지를 먼저 살핀다.","trade":"도린은 고쳐 쓴 지도통을 내밀었다. “새 지도는 내가 다시 그릴 테니 이걸 써 보시오.”","epilogue":"도린은 수문의 오래된 손잡이를 내려놓고 당신에게 손을 흔들었다.\n\n“지난번에 남긴 물건은 점검할 때 썼소. 일이 끝난 건 아닙니다. 하류에 누수가 다시 생겼거든.”\n\n그는 새 지도 위에 초록색 동그라미를 친 지점을 가리켰다. 그곳에는 여전히 수리 인력이 부족했다.","yes":"도린과 함께 수문 옆의 누수 지점을 안전하게 표시한다.","good":"노동자들은 위험 구간을 표시해 다음 수리조에 넘겼다. 도린은 당신에게서 받은 도움을 기록했다.","no":"물길이 불어난 탓에 당장은 내려갈 수 없었다. 도린은 다음 점검 날짜를 다시 적었다.","stat":"knowledge","rep":"merchant","event":"P73D1"},{"key":"nadia","name":"나디아","npc":"NPC-016","nodes":["eastvillage"],"slots":["head","body","offhand"],"reward":"IT-H02","role":"약솥을 지키면서 가족의 생계도 책임지는 약초꾼","gift":"나디아는 몸이 약한 환자에게 무엇이 필요한지 먼저 헤아린다.","trade":"나디아는 장터에서 사 둔 가죽 두건을 건넸다. “숲에 들어간다면 빗물부터 피하세요.”","epilogue":"나디아의 작은 약방 문앞에 젖은 옷을 말리는 끈이 늘었다.\n\n“저번 물건은 새로 온 일꾼이 가져갔어요. 약값 대신 일을 도와주더군요.”\n\n나디아는 작은 약병들을 들어 보이며 남은 약재로 며칠을 더 버틸지 계산하고 있었다. 선의만으로는 약솥을 끓일 수 없다는 사실은 변하지 않았다.","yes":"남은 약재의 양과 환자 수를 대조해 다음 장날을 준비한다.","good":"나디아는 필요량을 적고 무턱대고 약을 나누기보다 급한 환자부터 살피기로 했다.","no":"약재 목록이 맞지 않아 둘은 남은 시간을 계산하는 데 썼다.","stat":"knowledge","rep":"merchant","event":"P73N1"},{"key":"bera","name":"베라","npc":"NPC-019","nodes":["northvillage"],"slots":["body","feet","head"],"reward":"IT-B01","role":"겨울을 날 양떼와 이웃을 함께 생각하는 양치기","gift":"베라는 양과 아이들이 추운 밤을 나도록 도울 수 있는 물건인지 살핀다.","trade":"베라는 쟁여 둔 여행자 외투를 내밀었다. “이건 아직 쓸 만해요. 무거운 것보단 낫겠죠.”","epilogue":"마을 양 우리 옆에는 전에 보지 못한 작은 작업대가 있었다. 베라가 나무 못을 박다가 당신을 보았다.\n\n“지난번 그 물건 덕에 얼어붙은 발로 집에 가는 사람은 하나 줄었어요. 그래도 올겨울 건초는 부족하네요.”\n\n그녀는 울타리 너머로 고개를 내민 새끼 양을 다시 안으로 밀어 넣었다. 아직 할 일은 많았다.","yes":"베라와 이웃의 건초 보관 순서를 조정한다.","good":"이웃들은 양떼가 먹을 건초의 양을 다시 세었다. 베라는 내일의 몫도 남길 수 있었다.","no":"건초 더미가 젖어 계산이 틀어졌다. 베라는 대신 지붕을 고치기로 했다.","stat":"will","rep":"guard","event":"P73B1"}];
const COR73_SCENES=[{"id":"P73M1","title":"마레나의 그 후 이야기","region":"다시 찾은 마레나의 일터","type":"관계","text":"며칠 뒤 마레나의 수레 곁에는 새 장부와 낡은 장비를 정리한 상자가 놓여 있었다.\n\n“저번 물건은 아무 데나 팔지 않았어요. 이동 중 발이 아픈 짐꾼이나 새로 들어온 운송인에게 필요한지 먼저 물었죠.”\n\n그녀는 물건을 싸게 샀다고 자랑하지 않았다. 그걸 들고 돌아간 사람의 얼굴이 조금 나아졌다고 말할 뿐이었다.","choices":[{"text":"물건을 건넨 사람과 받는 사람의 이름을 별도로 적어 둔다.","stat":"knowledge","diff":2,"success":"마레나는 다음 수레편에 필요 물품을 미리 분류하기 시작했다. 당신이 남긴 흔적은 장부 한 장에 기록됐다.","fail":"마레나는 이름을 밝히기 싫어하는 이도 있다며 사람의 사정을 기록할 때 조심하자고 했다.","ok":{"flags":{"cor73_end_marena":true},"relation":{"marena":1},"rep":{"merchant":1}},"no":{"flags":{"cor73_end_marena":true}},"next":"V100"},{"text":"그가 이어 가는 생활을 방해하지 않고 돌아간다","auto":true,"result":"다음에 만날 때에는 다른 일이 생겨 있을 것이다. 지나온 길에서 나눈 물건도 이제 그 사람의 삶에 남았다.","ok":{"flags":{"cor73_end_marena":true}},"next":"V100"}]},{"id":"P73D1","title":"도린의 그 후 이야기","region":"다시 찾은 도린의 일터","type":"관계","text":"도린은 수문의 오래된 손잡이를 내려놓고 당신에게 손을 흔들었다.\n\n“지난번에 남긴 물건은 점검할 때 썼소. 일이 끝난 건 아닙니다. 하류에 누수가 다시 생겼거든.”\n\n그는 새 지도 위에 초록색 동그라미를 친 지점을 가리켰다. 그곳에는 여전히 수리 인력이 부족했다.","choices":[{"text":"도린과 함께 수문 옆의 누수 지점을 안전하게 표시한다.","stat":"knowledge","diff":2,"success":"노동자들은 위험 구간을 표시해 다음 수리조에 넘겼다. 도린은 당신에게서 받은 도움을 기록했다.","fail":"물길이 불어난 탓에 당장은 내려갈 수 없었다. 도린은 다음 점검 날짜를 다시 적었다.","ok":{"flags":{"cor73_end_dorin":true},"relation":{"dorin":1},"rep":{"merchant":1}},"no":{"flags":{"cor73_end_dorin":true}},"next":"V100"},{"text":"그가 이어 가는 생활을 방해하지 않고 돌아간다","auto":true,"result":"다음에 만날 때에는 다른 일이 생겨 있을 것이다. 지나온 길에서 나눈 물건도 이제 그 사람의 삶에 남았다.","ok":{"flags":{"cor73_end_dorin":true}},"next":"V100"}]},{"id":"P73N1","title":"나디아의 그 후 이야기","region":"다시 찾은 나디아의 일터","type":"관계","text":"나디아의 작은 약방 문앞에 젖은 옷을 말리는 끈이 늘었다.\n\n“저번 물건은 새로 온 일꾼이 가져갔어요. 약값 대신 일을 도와주더군요.”\n\n나디아는 작은 약병들을 들어 보이며 남은 약재로 며칠을 더 버틸지 계산하고 있었다. 선의만으로는 약솥을 끓일 수 없다는 사실은 변하지 않았다.","choices":[{"text":"남은 약재의 양과 환자 수를 대조해 다음 장날을 준비한다.","stat":"knowledge","diff":2,"success":"나디아는 필요량을 적고 무턱대고 약을 나누기보다 급한 환자부터 살피기로 했다.","fail":"약재 목록이 맞지 않아 둘은 남은 시간을 계산하는 데 썼다.","ok":{"flags":{"cor73_end_nadia":true},"relation":{"nadia":1},"rep":{"merchant":1}},"no":{"flags":{"cor73_end_nadia":true}},"next":"V100"},{"text":"그가 이어 가는 생활을 방해하지 않고 돌아간다","auto":true,"result":"다음에 만날 때에는 다른 일이 생겨 있을 것이다. 지나온 길에서 나눈 물건도 이제 그 사람의 삶에 남았다.","ok":{"flags":{"cor73_end_nadia":true}},"next":"V100"}]},{"id":"P73B1","title":"베라의 그 후 이야기","region":"다시 찾은 베라의 일터","type":"관계","text":"마을 양 우리 옆에는 전에 보지 못한 작은 작업대가 있었다. 베라가 나무 못을 박다가 당신을 보았다.\n\n“지난번 그 물건 덕에 얼어붙은 발로 집에 가는 사람은 하나 줄었어요. 그래도 올겨울 건초는 부족하네요.”\n\n그녀는 울타리 너머로 고개를 내민 새끼 양을 다시 안으로 밀어 넣었다. 아직 할 일은 많았다.","choices":[{"text":"베라와 이웃의 건초 보관 순서를 조정한다.","stat":"will","diff":2,"success":"이웃들은 양떼가 먹을 건초의 양을 다시 세었다. 베라는 내일의 몫도 남길 수 있었다.","fail":"건초 더미가 젖어 계산이 틀어졌다. 베라는 대신 지붕을 고치기로 했다.","ok":{"flags":{"cor73_end_bera":true},"relation":{"bera":1},"rep":{"guard":1}},"no":{"flags":{"cor73_end_bera":true}},"next":"V100"},{"text":"그가 이어 가는 생활을 방해하지 않고 돌아간다","auto":true,"result":"다음에 만날 때에는 다른 일이 생겨 있을 것이다. 지나온 길에서 나눈 물건도 이제 그 사람의 삶에 남았다.","ok":{"flags":{"cor73_end_bera":true}},"next":"V100"}]}];
for(const p of COR73_PEOPLE){if(!NPCS.some(n=>n.id===p.npc))throw Error('COR73 missing NPC '+p.npc);if(!ITEM_MAP[p.reward])throw Error('COR73 reward missing '+p.reward);}
for(const e of COR73_SCENES){if(EVENT_MAP[e.id])throw Error('COR73 duplicate scene '+e.id);EVENTS.push(e);EVENT_MAP[e.id]=e;}
function cor73Ledger(){if(!state)return null;const t=cor16Travel();t.cor73??={};return t.cor73;}
function cor73Here(p){return !!(state&&state.status==='active'&&state.event==='V100'&&!state.pending&&!state.combat&&state.route&&p.nodes.includes(cor60Ensure())&&state.days<COR39_PACING.finalChapter);}
function cor73CanGive(p,inst,kind){
 if(!cor73Here(p)||!inst)return false;
 const b=ITEM_MAP[inst.id],ledger=cor73Ledger(),rec=ledger?.[p.key]||{};
 if(!b||b.kind!=='gear'||!p.slots.includes(b.slot)||Object.values(state.equipped||{}).includes(inst.uid))return false;
 if(kind==='gift')return !rec.gift;
 if(kind==='trade')return !rec.trade&&!b.unique&&!['희귀','유니크','전설','유물','신화'].includes(b.rarity)&&b.price>=ITEM_MAP[p.reward].price;
 return false;
}
function cor73Eligible(p,kind){return state.inventory.filter(i=>cor73CanGive(p,i,kind));}
function cor73Followup(p){const r=cor73Ledger()?.[p.key];return !!(cor73Here(p)&&r?.lastDay&&state.days>=r.lastDay+6&&!state.flags?.['cor73_end_'+p.key]);}
function cor73Button(parent,label,description,click){const b=document.createElement('button');b.type='button';b.className='choice cor16-hub-choice';const big=document.createElement('b');big.textContent=label;const small=document.createElement('span');small.textContent=description;b.append(big,small);b.addEventListener('click',click);parent.appendChild(b);return b;}
function cor73Talk(p){
 if(!cor73Here(p))return notify('지금은 이 사람을 만날 수 없습니다.');
 const list=$('choice-list');list.replaceChildren();const header=document.createElement('div');header.className='cor16-hub-label';header.textContent='직접 만난 사람 · '+p.name;list.appendChild(header);
 const info=document.createElement('p');info.className='cor16-travel-note';info.textContent=p.name+' — '+p.role+'\n'+p.gift+'\n장비 선물은 별도 보수 없이 건네며, 교환은 서로 동의한 장비 한 점씩 바꿉니다. 착용한 장비는 가방에서 해제해야 합니다. 상대방별 선물과 교환은 각 1회 가능합니다.';list.appendChild(info);
 const gift=cor73Eligible(p,'gift'),trade=cor73Eligible(p,'trade'),record=cor73Ledger()?.[p.key]||{};
 if(record.gift||record.trade){const note=document.createElement('p');note.className='cor16-travel-note';note.textContent='이전의 만남: '+(record.gift?'선물 '+record.gift.name+' · ':'')+(record.trade?'교환 '+record.trade.name:'');list.appendChild(note);}
 if(gift.length)cor73Button(list,'장비를 선물한다','받는 이에게 필요한 물건을 직접 고른다',()=>cor73Pick(p,'gift'));
 if(trade.length)cor73Button(list,'장비를 맞교환한다',p.trade+' 교환 물품: '+ITEM_MAP[p.reward].name+' · 자기 장비의 기본 가격 이상만 가능',()=>cor73Pick(p,'trade'));
 if(!gift.length&&!trade.length)cor73Button(list,'지금은 건넬 물건이 없다','이미 전했거나 맞는 종류의 미착용 장비가 없다',()=>cor73Exit(p));
 cor73Button(list,'원래 여정으로 돌아간다','선택을 취소하고 이전 장소에서 계속',()=>renderGame());
}
function cor73Exit(){renderGame();}
function cor73Pick(p,kind){
 if(!cor73Here(p))return renderGame();
 const items=cor73Eligible(p,kind),list=$('choice-list');list.replaceChildren();
 const title=document.createElement('div');title.className='cor16-hub-label';title.textContent=p.name+' · '+(kind==='gift'?'선물할 장비':'맞교환할 장비');list.appendChild(title);
 for(const it of items){const base=ITEM_MAP[it.id];cor73Button(list,itemLabel(it),base.rarity+' · '+base.slot+' · 기본 가격 '+base.price+'G'+(kind==='trade'?' / 상대 물건 '+ITEM_MAP[p.reward].name:''),()=>cor73Confirm(p,kind,it.uid));}
 cor73Button(list,'돌아간다','물건을 아직 건네지 않았습니다',()=>cor73Talk(p));
}
function cor73Confirm(p,kind,uid){
 const it=state?.inventory.find(i=>i.uid===uid);
 if(!cor73CanGive(p,it,kind))return notify('물건을 건넬 조건이 달라졌습니다.'),renderGame();
 const list=$('choice-list');list.replaceChildren();const box=document.createElement('p');box.className='cor16-travel-note';box.textContent=p.name+'에게 '+itemLabel(it)+'을(를) '+(kind==='gift'?'선물합니다. 반환받을 수 없습니다.':'건네고 '+ITEM_MAP[p.reward].name+'을(를) 받습니다.')+'\n이 선택은 행보 1회를 사용하며 자동 저장됩니다. 물건과 관계의 변화가 후속 재회에도 반영됩니다.';list.appendChild(box);
 cor73Button(list,'확인하고 건넨다','최종 확인',()=>cor73Transfer(p.key,kind,uid));
 cor73Button(list,'취소한다','원래 물건 목록으로 돌아간다',()=>cor73Pick(p,kind));
}
function cor73Transfer(key,kind,uid){
 if(!requireFresh())return false;
 const p=COR73_PEOPLE.find(v=>v.key===key),inst=state?.inventory.find(i=>i.uid===uid);
 if(!p||!cor73CanGive(p,inst,kind))return notify('이미 거래했거나 해당 장비를 건넬 수 없습니다.'),false;
 const before=JSON.stringify(state),originalState=state,b=ITEM_MAP[inst.id],name=itemLabel(inst),r=cor73Ledger();r[key]??={};
 const record={uid:inst.uid,id:inst.id,name,day:state.days,kind};
 const prevRel=state.relations[key]||0;
 state.inventory=state.inventory.filter(i=>i.uid!==uid);
 if(kind==='gift'){r[key].gift=record;state.relations[key]=clamp(prevRel+1,-3,3);if(!state.rumors.includes(p.name+'에게 건넨 선물'))state.rumors.push(p.name+'에게 건넨 선물');}
 else {r[key].trade=record;state.inventory.push(newInstance(p.reward,false));state.relations[key]=clamp(prevRel+1,-3,3);}
 r[key].lastDay=state.days;state.days++;
 state.flags['cor73Met_'+key]=true;
 logText('[인연] '+p.name+'에게 '+name+'을(를) '+(kind==='gift'?'선물했다.': '건네고 '+ITEM_MAP[p.reward].name+'을(를) 받았다.')+' 관계 '+prevRel+' → '+state.relations[key]+' ('+(state.relations[key]-prevRel>=0?'+':'')+(state.relations[key]-prevRel)+').');
 if(!commit()){
  if(state===originalState)state=JSON.parse(before);
  renderGame();return false;
 }
 sound('click');renderGame();return true;
}
const cor73HubOld=cor16RenderHub;
cor16RenderHub=function(list){
 cor73HubOld(list);if(!state?.route||state.event!=='V100'||state.pending||state.combat)return;
 const here=COR73_PEOPLE.filter(cor73Here);
 if(here.length){const head=document.createElement('div');head.className='cor16-hub-label';head.textContent='이 길에서 다시 만나는 사람들';list.appendChild(head);}
 for(const p of here){
  const rec=cor73Ledger()?.[p.key];cor73Button(list,p.name+cor189Particle(p.name,'과','와')+' 이야기를 나눈다',p.role+(rec?.gift||rec?.trade?' · 이전에 물건을 주고받았다':''),()=>cor73Talk(p));
  if(cor73Followup(p))cor73Button(list,p.name+cor189Particle(p.name,'이','가')+' 전해 온 후일담','전에 건넨 장비가 그 사람의 생활에 남긴 변화 · 다시 만나기',()=>cor16GoEvent(p.event,'free'));
 }
};
window.__COR73_QA__=()=>({version:VERSION,events:EVENTS.length,items:ITEMS.length,npcs:NPCS.length,scenes:COR73_SCENES.map(x=>x.id),here:COR73_PEOPLE.filter(cor73Here).map(x=>x.key),ledger:state?.travel?.cor73||{},audit:audit()});


/* COR v0.0.74 / internal COR fiction, NOT shared Ethanhar canon.
   Decisions persist through event flags, relationships, local state and hall epilogues.
   No global event auto-injection, no mandatory sequence or high-rarity equipment.
*/
const COR74_PEOPLE=[
 {key:'marena',id:'P74M',name:'마레나',nodes:['capital','eastroad'],region:'동부 운송로',title:'누가 물건을 받았는가',
  first:'마레나가 장부 두 권을 나란히 놓았다. 하나는 운송 수량을 적은 것이고 다른 하나는 사람 이름을 적은 것이다.\n\n“도움을 받은 집의 이름까지 여기 적으면, 나중에 그 집이 빚을 졌다는 소문이 돌 수 있어요. 하지만 아무것도 안 적으면 물품이 새어나갈 수도 있죠.”\n\n마차 옆에서 신참 짐꾼이 손이 얼어붙은 채 끈을 매고 있었다.',
  public:'물품의 수량만 공개하고, 이름은 당사자 동의를 받아 별도 봉인한다.',private:'이름을 적지 않고 필요한 물건을 우선 나눠 주게 한다.',leave:'누가 받았는지 판단은 마레나에게 맡긴다.',
  publicEnd:'며칠 뒤 마레나는 봉인된 장부를 건넸다. 이름이 적힌 쪽은 열지 않은 채, 받은 사람의 수만큼 물품이 사라졌는지 당신과 맞춰 보았다.',
  privateEnd:'며칠 뒤 마레나의 장부에는 사람 이름 대신 필요한 물품만 적혀 있었다. 모자란 장화를 두고 운송인들이 실랑이하자, 그녀는 나눠 주는 순서를 다시 설명해야 했다.',
  leaveEnd:'며칠 뒤 마레나는 홀로 장부를 펴 보였다. 누구의 이름을 적는 것이 옳은지는 아직도 결정하기 어려웠다고 했다.',rep:'merchant',stat:'knowledge',help:'마레나와 물품 수령표를 다시 맞춰본다',close:'기록의 책임은 마레나에게 남겨두고 떠난다'},
 {key:'dorin',id:'P74D',name:'도린',nodes:['southvillage','southroad'],region:'발트하펜 수문',title:'수로의 우선순위',
  first:'도린은 세 곳에 금이 간 제방 표시를 보여 주었다. 가장 큰 상인의 창고 앞은 이미 수리 인부가 몰렸고, 하류의 좁은 주거지는 물이 조금씩 차올랐다.\n\n“큰 수문을 먼저 막으면 물류가 안 멈춰요. 아래쪽 집부터 돌면 상단이 항의하겠지. 오늘 하루를 어디에 쓰겠소?”',
  public:'하류 주민이 위험을 알 수 있도록 표식을 세우고 수리 순서를 공고한다.',private:'우선 도린과 하류의 작은 배수구부터 살핀다.',leave:'수리 순서는 현장 기술자들에게 맡긴다.',
  publicEnd:'수문 앞 게시판에는 어느 집이 먼저 수리 대상인지 적혔다. 상인 한 사람이 따졌지만, 도린은 물이 찬 집의 높이를 표시한 막대를 가져와 보여 주었다.',
  privateEnd:'하류의 배수로에서 낡은 나뭇조각이 나왔다. 당장 물높이는 낮아졌지만 상단은 작업 순서를 바꾼 이유를 물었다.',
  leaveEnd:'도린은 젖은 지도를 가리켰다. 그는 긴급한 곳부터 수리했지만 어느 한쪽에서는 여전히 불평이 나왔다.',rep:'merchant',stat:'knowledge',help:'도린과 현장 점검표를 남긴다',close:'이미 정해진 작업을 방해하지 않는다'},
 {key:'nadia',id:'P74N',name:'나디아',nodes:['eastvillage'],region:'황금 들판 약방',title:'약솥 옆의 이름들',
  first:'나디아의 약솥 앞에 세 사람이 줄을 섰다. 서로 다른 사정으로 약을 기다리고 있었지만 남은 약초는 두 묶음뿐이었다.\n\n“돈을 받으면 내일 약초를 살 수 있고, 그냥 주면 오늘 밤은 덜 아프겠죠. 저 사람들에게 뭐라고 이야기해야 할까요?”',
  public:'약재 수량과 다음 장날을 모두에게 알리고 순서를 함께 정한다.',private:'급한 환자부터 보고 약값은 이후에 상의하자고 한다.',leave:'나디아가 환자들과 직접 결정하도록 돕는다.',
  publicEnd:'나디아는 빈 병까지 셈에 넣어 약방 앞에 수량표를 붙였다. 화가 났던 손님도 날짜를 적고 돌아갔다.',
  privateEnd:'나디아는 약을 먼저 받은 집의 가족이 다음 날 장터 운반을 도왔다고 말했다. 그러나 외상으로 남은 약재값을 구할 일은 끝나지 않았다.',
  leaveEnd:'나디아는 약을 저울에 나누어 담으며 당신에게 고개를 끄덕였다. 오늘의 선택이 모두에게 만족스럽지는 않았다고 했다.',rep:'merchant',stat:'will',help:'다음 주에 쓸 약재 목록을 다시 확인한다',close:'약방의 몫은 나디아가 판단하도록 남겨 둔다'},
 {key:'bera',id:'P74B',name:'베라',nodes:['northvillage'],region:'재의 변경백령 길목',title:'건초를 누구에게 먼저 줄까',
  first:'베라가 울타리 밑의 부서진 나무를 들어 올렸다. 눈이 오기 전에 건초를 옮겨야 했다.\n\n“우리 양떼만 따뜻한 창고에 넣을 수는 있어요. 그런데 저 아래 집에는 짐 나를 사람이 없대요.”\n\n양 우리 바깥의 어린아이가 빈 썰매를 끌어 보려다 멈췄다.',
  public:'마을 사람들과 각 집의 건초 몫을 먼저 정한다.',private:'베라의 썰매로 아래쪽 집에 급한 몫부터 실어 나른다.',leave:'베라가 스스로 이웃과 상의하도록 기다린다.',
  publicEnd:'마을 회관의 작은 나무판에 건초를 나눠 받을 날짜가 적혔다. 베라는 자기 양의 겨울 먹이가 줄어든 걸 알면서도 판을 치우지 않았다.',
  privateEnd:'베라의 썰매 자국이 눈길 두 집을 이어 놓았다. 베라는 젖은 건초를 걱정하며 창고 지붕을 한 번 더 살폈다.',
  leaveEnd:'베라는 이웃과 건초를 나누었지만 어느 집이 먼저 받았는지는 사람마다 다르게 기억했다.',rep:'guard',stat:'will',help:'젖은 건초의 손실을 다시 헤아린다',close:'베라에게 겨울 준비를 맡기고 길을 떠난다'}
];
const COR74_SCENES=[];
for(const p of COR74_PEOPLE){
 COR74_SCENES.push({id:p.id+'1',title:p.title,region:p.region,type:'관계',text:p.first,choices:[
  {text:p.public,auto:true,result:'사람들에게 확인할 수 있는 자료를 남기기로 했다. 어떤 이름을 드러낼지는 당사자에게 물었다.',ok:{flags:{['cor74_path_'+p.key]:'public'},relation:{[p.key]:1},rep:{[p.rep]:1}},next:'V100'},
  {text:p.private,auto:true,result:'당장의 곤란을 먼저 해결하기로 했다. 장부 밖에서 생기는 책임도 잊지 않기로 했다.',ok:{flags:{['cor74_path_'+p.key]:'private'},relation:{[p.key]:1}},next:'V100'},
  {text:p.leave,auto:true,result:'당신이 모든 사람의 삶을 대신 결정할 수는 없다. 그 사람의 손에 남은 판단을 존중했다.',ok:{flags:{['cor74_path_'+p.key]:'leave'}},next:'V100'}
 ]});
 COR74_SCENES.push({id:p.id+'2',title:p.name+'가 기억하는 선택',region:p.region,type:'관계',text:'지난번에 나눈 이야기가 다른 모습으로 돌아왔다.',choices:[
  {text:p.help,stat:p.stat,diff:2,success:'함께 다시 살핀 뒤, 남은 일의 책임을 분명히 했다.',fail:'일을 완벽하게 마치지는 못했지만 문제가 남은 곳을 확인했다.',ok:{flags:{['cor74_resolved_'+p.key]:true},relation:{[p.key]:1},rep:{[p.rep]:1},gold:2},no:{flags:{['cor74_resolved_'+p.key]:true},relation:{[p.key]:1}},next:'V100'},
  {text:p.close,auto:true,result:'작별 인사를 남겼다. 누구의 일상도 이 한 번의 선택만으로 완성되지는 않는다.',ok:{flags:{['cor74_resolved_'+p.key]:true}},next:'V100'}
 ]});
}
const COR74_ROUTE=[
 {route:'A',id:'P74A1',area:'eastvillage',title:'장터의 빈 자루',region:'황금 들판 접경의 마을',stat:'speech',key:'a',text:'곡식 자루에 이름이 잘못 적혀 한 농가가 배급 명단에서 빠져 있다. 나이 든 주민이 입을 연다.\n\n“누가 착오를 냈는지 따지기 전에, 오늘 저 집에서 빵을 구울 수 있느냐가 걱정이지.”',action:'당사자와 함께 명단을 다시 확인한다',result:'기록과 실제 자루 수를 맞추고, 빠진 집에 도착한 몫을 확인했다.',fail:'숫자가 끝내 맞지 않아 상인과 마을 사람들에게 재확인 날짜를 남겼다.',leave:'오늘 배급만큼은 마을 사람들이 직접 결정하게 한다'},
 {route:'B',id:'P74W1',area:'southroad',title:'물에 젖은 서명',region:'발트하펜 물길',stat:'knowledge',key:'b',text:'하역 인부의 서명이 젖은 계약서에서 사라졌다. 관리자와 인부가 각자 기억하는 임금이 다르다.\n\n“종이의 글씨가 사라졌다고 우리가 일하지 않은 건 아니잖소.”',action:'하역 시각과 출입 기록을 대조한다',result:'배의 접안 시각이 남아 있었다. 두 사람이 같은 기록을 앞에 두고 다시 계산했다.',fail:'시간이 모자랐다. 날짜와 증인의 이름만이라도 적어 다음 교대조에 넘겼다.',leave:'임금 분쟁은 현장의 당사자끼리 협의하게 한다'},
 {route:'C',id:'P74C1',area:'northvillage',title:'돌아온 징발표',region:'재의 변경백령 겨울 마을',stat:'will',key:'c',text:'관문에서 보낸 보급 요구서가 마을에 도착했다. 주민들은 겨울 식량을 내놓아야 하는지 다투고 있었다.\n\n“초소도 굶으면 안 되지만, 애들 몫까지 보내란 얘기는 없었잖아.”',action:'초소와 마을의 수량을 함께 다시 기록한다',result:'초소에 보낼 수량과 마을에 남길 양이 구분됐다. 병사는 빈손으로 돌아가지 않았다.',fail:'수량을 끝내 맞추지 못해 재조사를 요청했다. 당장의 갈등은 남았다.',leave:'마을 대표와 초소 담당자가 직접 이야기하도록 한다'}
];
for(const p of COR74_ROUTE){
 COR74_SCENES.push({id:p.id,title:p.title,region:p.region,type:'일상',text:p.text,choices:[
  {text:p.action,stat:p.stat,diff:2,success:p.result,fail:p.fail,ok:{flags:{['cor74_route_'+p.key]:'checked'},rep:{[p.key==='c'?'guard':'merchant']:1},gold:2},no:{flags:{['cor74_route_'+p.key]:'pending'}},next:'V100'},
  {text:p.leave,auto:true,result:'당사자들에게 판단할 시간을 남겨 두었다. 모든 일을 여행자가 대신 해결할 수는 없었다.',ok:{flags:{['cor74_route_'+p.key]:'delegated'}},next:'V100'}
 ]});
}
for(const e of COR74_SCENES){if(EVENT_MAP[e.id])throw Error('COR74 scene collision '+e.id);EVENTS.push(e);EVENT_MAP[e.id]=e;}
function cor74ReadyFirst(p){
 const r=cor73Ledger()?.[p.key],flag='cor73_end_'+p.key;
 return cor73Here(COR73_PEOPLE.find(q=>q.key===p.key))&&!!(r?.gift||r?.trade)&&!!state.flags[flag]&&!state.flags['cor74_path_'+p.key]&&state.days>=(r.lastDay+10);
}
function cor74ReadySecond(p){
 const r=cor73Ledger()?.[p.key];return cor73Here(COR73_PEOPLE.find(q=>q.key===p.key))&&!!state.flags['cor74_path_'+p.key]&&!state.flags['cor74_resolved_'+p.key]&&state.days>=(r.lastDay+17);
}
const cor74PriorHub=cor16RenderHub;
cor16RenderHub=function(list){
 cor74PriorHub(list);
 if(!state||state.status!=='active'||state.event!=='V100'||state.pending||state.combat)return;
 for(const p of COR74_PEOPLE){
  if(cor74ReadyFirst(p))cor73Button(list,p.name+'와 지난 물건의 일을 상의한다','선물·교환 이후의 실제 갈림길 · 나중의 생활에 영향을 줍니다',()=>cor16GoEvent(p.id+'1','free'));
  if(cor74ReadySecond(p))cor73Button(list,p.name+'에게 다시 온 소식을 듣는다','지난 결정에 따라 달라진 후속 결과 · 한 번만 확인',()=>cor16GoEvent(p.id+'2','free'));
 }
 for(const r of COR74_ROUTE){
  if(state.route===r.route&&state.days>=18&&state.days<160&&cor60Ensure()===r.area&&!state.flags['cor74_route_'+r.key]){
   cor73Button(list,r.title,'지역의 하루 · 사람들의 선택은 나중의 소문과 기록으로 남습니다',()=>cor16GoEvent(r.id,'free'));
  }
 }
};
const cor74PriorNarrative=eventNarrative;
eventNarrative=function(e){
 let s=cor74PriorNarrative(e);
 if(!state)return s;
 const p=COR74_PEOPLE.find(x=>e.id===x.id+'2');
 if(p){const choice=state.flags['cor74_path_'+p.key];s+=(choice==='public'?'\n\n'+p.publicEnd:choice==='private'?'\n\n'+p.privateEnd:'\n\n'+p.leaveEnd);}
 return s;
};
const cor74PriorReunion=cor16ReunionText;
cor16ReunionText=function(ev){
 let s=cor74PriorReunion(ev);if(!state)return s;
 const which={V201:'marena',V202:'dorin',V203:'bera'}[ev.id];
 if(which&&state.flags['cor74_path_'+which])s+='\n\n그날 함께 정했던 일은 아직 그 사람의 작업대와 장부 한쪽에 남아 있었다. “서로 결정한 거니까 끝까지 확인해야죠.”';
 return s;
};
function cor74Legacy(){if(!state)return '';let out=[];
 for(const p of COR74_PEOPLE){const key=state.flags['cor74_path_'+p.key];if(!key)continue;
 const manner=key==='public'?'함께 공개할 범위를 정한 일':key==='private'?'급한 사람부터 도운 일':'결정권을 그 사람에게 남긴 일';
 out.push(p.name+'와 '+manner+(state.flags['cor74_resolved_'+p.key]?'은 훗날 한 번 더 확인되었다.':'은 아직 진행 중이었다.'));
 }
 for(const r of COR74_ROUTE){const v=state.flags['cor74_route_'+r.key];if(!v)continue;out.push(r.title+' — '+(v==='checked'?'기록의 오류를 바로잡으려 함께 움직였다.':v==='pending'?'재확인할 일을 남겨 두었다.':'당사자에게 결정을 맡겼다.'));}
 return out.length?'\n\n길에서 되돌아온 선택들\n'+out.join('\n'):'';
}
const cor74PreviousFinish=finish;
finish=function(id,kind='ending'){
 const extra=cor74Legacy();
 cor74PreviousFinish(id,kind);
 if(extra&&lastEnding&&lastEnding.story&&!lastEnding.story.includes('길에서 되돌아온 선택들')){
  /* Hall archive is written inside the original finish. Amend it consistently afterward;
     failure does NOT unlock an ended life. */
  lastEnding.story+=extra;
  const hall=hallData(),ix=hall.findIndex(x=>x.runId===lastEnding.runId);
  if(ix>=0){hall[ix].story=lastEnding.story;safeWrite(KEYS.hall,hall);}
 }
};
window.__COR74_QA__=()=>({version:VERSION,scenes:COR74_SCENES.map(x=>x.id),events:EVENTS.length,people:COR74_PEOPLE.length,audit:audit()});


