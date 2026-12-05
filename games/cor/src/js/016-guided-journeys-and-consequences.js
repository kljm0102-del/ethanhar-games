/* COR v0.0.75 — location-aware journey guidance & existing NPC bond visibility.
   Optional one-leg travel only. No warp, game resources, story gates, or rewards changed.
   Story/NPC names are surfaced only if their quest is in progress or the NPC is encountered. */
function cor75Path(start,target){
 if(!COR62_NODES[start]||!COR62_NODES[target])return null;
 const frontier=[{at:start,path:[start],score:0}];const best=new Map([[start,0]]);
 while(frontier.length){frontier.sort((a,b)=>a.score-b.score||a.path.length-b.path.length);const cur=frontier.shift();if(cur.at===target)return cur.path;
  if(cur.score>(best.get(cur.at)??Infinity))continue;
  for(const to of COR62_NODES[cur.at].neighbors){if(!cor62Unlocked(to))continue;
   const edge=cor61Edge(cur.at,to);if(!edge)continue;
   const score=cur.score+edge.steps+edge.danger/28;
   if(score+1e-7>=(best.get(to)??Infinity))continue;
   best.set(to,score);frontier.push({at:to,path:[...cur.path,to],score});
  }
 }
 return null;
}
function cor75BondStatus(p){
 if(!state||!state.route)return null;
 const rec=cor73Ledger()?.[p.key]||{};
 const met=!!(rec.gift||rec.trade||state.flags['cor73Met_'+p.key]||state.metNPCs?.includes(p.npc)||p.nodes.includes(cor60Ensure()));
 if(!met)return null;
 if(!rec.gift&&!rec.trade)return {stage:'첫 인연',detail:'상대가 쓸 수 있는 미착용 장비를 준비하면 선물이나 교환을 제안할 수 있습니다. 가방에서 착용 상태를 바꿀 수 있습니다.'};
 const next=p.key;
 if(!state.flags['cor73_end_'+next])return {stage:'소식 기다림',detail:'물건을 건넨 날부터 6행보가 지나면 다시 방문해 후일담을 들을 수 있습니다. 남은 시간 '+Math.max(0,rec.lastDay+6-state.days)+'행보'};
 if(!state.flags['cor74_path_'+next])return {stage:'지난 선택',detail:'물건을 건넨 날부터 10행보가 지난 뒤 새로운 생활상의 고민을 들을 수 있습니다. 남은 시간 '+Math.max(0,rec.lastDay+10-state.days)+'행보'};
 if(!state.flags['cor74_resolved_'+next])return {stage:'이어진 변화',detail:'물건을 건넨 날부터 17행보 이후 마지막 후속 소식을 확인할 수 있습니다. 남은 시간 '+Math.max(0,rec.lastDay+17-state.days)+'행보'};
 return {stage:'이어진 인연',detail:'이 사람과 물건을 주고받은 일은 기록에 남아 있습니다. 다른 일상과 새로운 만남도 계속할 수 있습니다.'};
}
function cor75GuideData(){
 if(!state?.route||state.event!=='V100')return null;
 const here=cor60Ensure(),story=state.travel?.storyNext,dest=story?cor60EventDestination(story,'story'):null;
 const storyPath=dest&&here!==dest?cor75Path(here,dest):null,storyMissing=story?cor44Remaining():0;
 const contacts=COR73_PEOPLE.map(p=>({p,status:cor75BondStatus(p)})).filter(x=>x.status);
 const unfinished=contacts.filter(x=>x.status.stage!=='이어진 인연');
 return {here,story,storyDest:dest,storyPath,storyMissing,contacts,unfinished};
}
const cor75PreviousHub=cor16RenderHub;
cor16RenderHub=function(list){
 cor75PreviousHub(list);
 if(!state?.route||state.event!=='V100'||state.pending||state.combat)return;
 const guide=cor75GuideData(),head=document.createElement('div'),note=document.createElement('p');
 head.className='cor16-hub-label';head.textContent='여행 기록 · 이어 갈 길';note.className='cor16-travel-note';
 const output=[`현재 ${COR62_NODES[guide.here].name} · 현재 진행 ${state.days}행보`];
 if(guide.story){output.push('남겨 둔 본편: '+(EVENT_MAP[guide.story]?.title||'다음 이야기')+' / 목적지 '+(COR62_NODES[guide.storyDest]?.name||'현재 지역'));
  if(guide.storyMissing>0)output.push('다음 본편 단서까지 별도 경험 '+guide.storyMissing+'건이 필요합니다. 주변의 다른 사건·지역 조사로 채울 수 있습니다. 이동만으로 무조건 충족되는 것은 아닙니다.');
  if(guide.storyPath?.length>1){const leg=guide.storyPath[1];output.push('연결된 길 안내: '+COR62_NODES[leg].name+' 경유 · 목적지까지 '+(guide.storyPath.length-1)+'구간 (길의 위험을 고려한 참고 경로)');}
  else if(guide.storyDest===guide.here)output.push('현재 거점에서 본편을 계속할 수 있습니다.');
  else if(!guide.storyPath)output.push('현재 알려진 길로는 목적지에 닿지 못합니다. 주변 사람의 안내나 지역 의뢰를 먼저 살펴보세요.');
 }
 if(guide.unfinished.length){output.push('이어진 인연: '+guide.unfinished.map(x=>x.p.name+'('+x.status.stage+')').join(' · '));}
 else if(guide.contacts.length===0)output.push('다른 사람의 부탁을 돕거나 필요한 장비를 건네면 훗날 다시 찾아갈 이야기가 생길 수 있습니다.');
 note.textContent=output.join('\n');list.prepend(note);list.prepend(head);
 const after=note;
 if(guide.story && guide.storyDest===guide.here && guide.storyMissing===0 && state.days<COR39_PACING.lastTurn){
  const btn=document.createElement('button');btn.type='button';btn.className='choice cor16-hub-choice cor75-guide';const b=document.createElement('b');b.textContent='이 자리에서 이전 본편을 이어 간다';const span=document.createElement('span');span.textContent=EVENT_MAP[guide.story]?.title||'이어지는 이야기';btn.append(b,span);after.after(btn);btn.onclick=()=>cor16Resume('story');
 }else if(guide.storyDest===guide.here && guide.storyMissing>0 && COR44_BRIDGES.some(e=>e.id.startsWith('P44'+state.route)&&!cor44State().bridgeSeen.includes(e.id))){
  const b=document.createElement('button');b.type='button';b.className='choice cor16-hub-choice cor75-guide';const big=document.createElement('b');big.textContent='다음 본편을 위한 주변 단서를 조사한다';const small=document.createElement('span');small.textContent='별도의 선택형 지역 조사 · 강제 진행 아님';b.append(big,small);after.after(b);b.onclick=()=>cor44Bridge();
 }else if(guide.storyPath?.length>1&&state.days<COR39_PACING.finalChapter){
  const dest=guide.storyPath[1],edge=cor61Edge(guide.here,dest);
  const btn=document.createElement('button');btn.type='button';btn.className='choice cor16-hub-choice cor75-guide';
  const b=document.createElement('b');b.textContent='이야기 목적지로 한 구간 이동: '+COR62_NODES[dest].name;
  const s=document.createElement('span');s.textContent='선택 사항 · '+edge.steps+'행보 · 이동 위험 '+edge.danger+'% (해당 길의 위험 판정, 강제 진행 아님)';btn.append(b,s);after.after(btn);btn.onclick=()=>cor60Move(dest);
 }
 if(guide.unfinished.length){const first=guide.unfinished[0],p=first.p,info=document.createElement('p');info.className='cor16-travel-note';
  info.textContent=p.name+' · '+first.status.detail+(p.nodes.includes(guide.here)?'\n현재 거점에서 아래 인연 선택지를 이용할 수 있습니다.':'\n다시 만나려면 '+p.nodes.map(id=>COR62_NODES[id].name).join(' 또는 ')+'(으)로 돌아가세요.');
  note.after(info);
 }
// Move currently available human interactions up the screen without creating duplicates.
 const active=[...list.querySelectorAll('button.cor16-hub-choice')].filter(b=>
  COR73_PEOPLE.some(p=>b.querySelector('b')?.textContent?.startsWith(p.name+cor189Particle(p.name,'과','와')+' 이야기를 나눈다')||b.querySelector('b')?.textContent?.startsWith(p.name+cor189Particle(p.name,'이','가')+' 전해 온 후일담')||b.querySelector('b')?.textContent?.startsWith(p.name+'와 지난 물건')||b.querySelector('b')?.textContent?.startsWith(p.name+'에게 다시 온 소식')));
 let anchor=note;for(const b of active){anchor.after(b);anchor=b;}
};
window.__COR75_QA__=()=>({version:VERSION,events:EVENTS.length,npc:COR73_PEOPLE.length,nodes:Object.keys(COR62_NODES).length,guide:cor75GuideData(),audit:audit()});


/* COR v0.0.76 — Optional main/side story echoes.
   Pure COR fiction: no modification to the shared Edanhar canon.
   An actual completed side thread + a main chapter must precede each encounter.
   Optional encounter remains at the real connected map location, never warps.
   Each choice leaves a distinct state, later scene response, and Hall chronicle trace. */
const COR76_LINKS={
 A:{thread:'A:herbal',main:'A203',area:'village',npc:'나디아와 마레나',title:'약방에 도착한 다른 장부',first:'P76A01',last:'P76A02'},
 B:{thread:'B:mill',main:'B203',area:'road',npc:'도린과 방앗간 주민',title:'물높이 표식 옆의 계약서',first:'P76B01',last:'P76B02'},
 C:{thread:'C:shepherd',main:'C203',area:'village',npc:'베라와 초소의 수송인',title:'양의 종소리와 대피 명단',first:'P76C01',last:'P76C02'}
};
const COR76_SCENES=[
 {id:'P76A01',title:'약방에 도착한 다른 장부',region:'동쪽 길목 마을 · 나디아의 약방',type:'인연·본편 연결',text:'약방 문앞에 낯익은 약상자 두 개가 놓여 있다. 나디아가 병상부터 확인하려 하자 마레나는 상자에 찍힌 붉은 인장을 가리켰다.\n\n“지난번에 당신이 도운 환자들이 다시 약을 받으러 왔어요.” 나디아가 말했다. “그런데 이 상자는 운송 장부에 없는 물건이에요.”\n\n마레나는 말없이 끈을 풀었다. 안쪽에 기록된 날짜는 다른 종이에 적힌 날짜와 맞지 않았다. 출처부터 가리려면 환자들은 또 기다려야 한다. 먼저 나눠 주면 나중에 누가 무엇을 책임졌는지 알기 어려워진다.',choices:[
  {text:'약의 출처와 수량을 공개 장부에 먼저 대조한다',stat:'knowledge',diff:2,success:'마레나가 손가락으로 인장 아래의 숫자를 짚었다. “이제 빠진 상자가 어디서 왔는지 확인할 수 있겠네요.” 나디아는 기다리는 사람의 이름을 적기 시작했다.',fail:'글씨 일부는 젖어서 읽히지 않았다. 마레나는 빈칸을 임의로 메우지 않기로 했고, 나디아는 확인되지 않은 약의 사용을 보류했다.',ok:{flags:{cor76A_record:true},relation:{marena:1}},no:{flags:{cor76A_recordAttempt:true}},next:'V100'},
  {text:'급한 환자의 상태를 살피고 약 사용 여부를 정한다',stat:'will',diff:2,success:'나디아는 약을 바로 나누는 대신 환자별 증상부터 표시했다. 마레나는 남은 수량을 직접 세었다. “긴급한 몫을 보냈다고 해서 장부가 사라지는 건 아니죠.”',fail:'환자의 상태를 가려내기 어려웠다. 나디아는 물과 담요를 우선 내주었고, 마레나는 확인된 약이 오기까지 운송을 다시 맡았다.',ok:{flags:{cor76A_care:true},relation:{marena:1}},no:{flags:{cor76A_careAttempt:true}},next:'V100'}]},
 {id:'P76A02',title:'약방에 다시 놓인 의자',region:'동쪽 길목 마을 · 약방 뒷방',type:'인연·선택 후속',text:'낡은 약방 의자 하나가 문턱 밖으로 옮겨져 있다. 나디아가 환자에게 새 자리를 내주었고 마레나는 마차에 싣기 전 마지막 상자에 끈을 매고 있다. 당신이 이전에 무엇을 먼저 하자고 했는지 두 사람은 기억하고 있다.',choices:[
  {text:'두 사람이 앞으로도 함께 확인할 수 있는 작은 목록을 남긴다',auto:true,result:'나디아가 종이를 벽에 걸자 마레나가 웃었다. “빈칸이 생기면 지우지 말고 옆에 날짜를 적어요.” 종이의 빈칸은 누구의 실수도 숨기지 않은 채 남았다.',ok:{flags:{cor76A_follow:true}},next:'V100'},
  {text:'새 약상자가 오기 전까지의 일을 두 사람에게 맡긴다',auto:true,result:'나디아는 고개를 끄덕였고 마레나는 상자 끈을 매듭지었다. 모든 문제에 당신의 이름이 적혀야만 다음 일이 이어지는 것은 아니었다.',ok:{flags:{cor76A_follow:true,cor76A_independent:true}},next:'V100'}]},
 {id:'P76B01',title:'물높이 표식 옆의 계약서',region:'발트하펜행 수문 도로',type:'인연·본편 연결',text:'지난번 물레방앗간에서 본 돌 표식의 높이를 도린이 다시 재고 있었다. 옆에는 방앗간 주인과 밭을 경작하는 농부가 각각 다른 시간표를 들고 서 있었다.\n\n“장부엔 물이 충분했다고 적혔지요.” 도린이 말했다. “하지만 두 사람이 같은 시간에 쓰지는 못했어요.”\n\n당신이 수로 계약과 작업자의 이름을 조사한 뒤, 두 사람은 누구의 말이 맞는지만 물어서는 해결되지 않는다는 것을 알게 됐다.',choices:[
  {text:'물높이와 사용 시간을 함께 기록해 누구나 볼 수 있게 한다',stat:'knowledge',diff:2,success:'도린은 돌 표식과 교대표를 같은 종이에 옮겼다. 농부와 방앗간 주인은 각자의 글씨로 확인 표시를 남겼다.',fail:'흐릿한 시각 표시는 끝내 복원할 수 없었다. 다만 다음 계측을 공개적으로 다시 하자는 약속을 받아냈다.',ok:{flags:{cor76B_public:true},relation:{dorin:1}},no:{flags:{cor76B_publicAttempt:true}},next:'V100'},
  {text:'당장 멈출 수 없는 물 사용을 중재하고 이후 기록을 약속한다',stat:'speech',diff:2,success:'방앗간은 새벽에, 농부는 해질녘에 임시로 물을 쓰기로 했다. 도린은 “임시라는 말을 문서에 꼭 남깁시다”라고 덧붙였다.',fail:'양쪽은 하루의 손해를 쉽게 양보하지 않았다. 당신은 도린에게 합의한 부분과 여전히 다투는 부분을 따로 쓰자고 했다.',ok:{flags:{cor76B_mediated:true},relation:{dorin:1}},no:{flags:{cor76B_mediationAttempt:true}},next:'V100'}]},
 {id:'P76B02',title:'일주일 뒤의 수문 종',region:'발트하펜행 수문 도로',type:'인연·선택 후속',text:'물가의 종이 울릴 때마다 교대인이 직접 시간을 적는다. 도린은 물높이 표식 아래에 작은 걸상을 놓고 당신을 불렀다. 지난번 다툼은 모두 끝난 것은 아니지만, 누군가 먼저 기록을 읽기 시작했다.',choices:[
  {text:'현장 주민이 스스로 수정할 수 있도록 사본을 남긴다',auto:true,result:'새 장부의 첫 줄에는 계약 책임자가 아닌 실제 교대인의 이름이 적혔다. 도린은 종이를 접지 않고 벽에 걸었다.',ok:{flags:{cor76B_follow:true}},next:'V100'},
  {text:'더는 분쟁을 맡지 않고, 남은 판단은 주민들에게 돌린다',auto:true,result:'“그게 맞습니다.” 도린은 걸상을 치우며 말했다. “오늘 이후의 물높이는 우리가 직접 봐야지요.”',ok:{flags:{cor76B_follow:true,cor76B_independent:true}},next:'V100'}]},
 {id:'P76C01',title:'양의 종소리와 대피 명단',region:'재의 변경백령 관문 마을',type:'인연·본편 연결',text:'베라가 목에 종을 단 양을 세는 동안 북방 초소의 수송인이 수레 통행표를 펼쳤다. 표에는 사람이 탈 자리만 적혀 있었다.\n\n“지난번에는 함께 지날 길을 찾았잖아요.” 베라가 당신에게 말했다. “이번에도 사람부터 살리자는 말만 들으면 저는 어디에 서야 할지 모르겠어요.”\n\n초소에서 돌아온 실종자 명단을 확인한 당신에게 통행표의 빈칸은 낯설지 않았다. 그러나 좁은 산길에 모든 것을 싣는 것은 위험하다.',choices:[
  {text:'사람과 가축의 이동 시간을 나눠 별도 보호 구간을 마련한다',stat:'knowledge',diff:2,success:'베라는 종을 하나 떼어 앞장서는 양에게 달았다. 수송인은 수레가 되돌아오는 시간을 표에 적었다. 좁은 길이라도 모두가 갈 차례를 알 수 있게 됐다.',fail:'눈길은 예상보다 좁았다. 당신은 확실하지 않은 시간표를 강행하지 않고 베라와 수송인에게 우회 구간을 다시 찾자고 했다.',ok:{flags:{cor76C_sharedRoute:true},relation:{bera:1}},no:{flags:{cor76C_routeAttempt:true}},next:'V100'},
  {text:'긴급 환자와 어린이를 먼저 보낸 뒤 양떼를 데려오기로 한다',stat:'will',diff:2,success:'베라는 고개를 끄덕였지만 당신을 오래 바라보았다. “그럼 두 번째 수레를 꼭 보내 주세요.” 수송인은 돌아올 길에 붉은 천을 매기로 약속했다.',fail:'두 번째 수레가 돌아올 시간을 장담할 수 없었다. 베라는 양을 임시 우리에 넣었고 당신은 돌아올 사람의 이름부터 통행표에 적었다.',ok:{flags:{cor76C_peopleFirst:true},relation:{bera:1}},no:{flags:{cor76C_priorityAttempt:true}},next:'V100'}]},
 {id:'P76C02',title:'다시 울리는 작은 종',region:'재의 변경백령 관문 마을',type:'인연·선택 후속',text:'산길에 눈이 덜 쌓인 날, 베라가 길가의 양을 불러 모았다. 수송인은 되돌아온 마차의 바퀴에 묻은 진흙을 털며 지난번 통행표에 지워진 이름이 없는지 확인했다.',choices:[
  {text:'베라와 수송인에게 돌아온 사람과 가축의 수를 함께 확인한다',auto:true,result:'서로 다른 장부에 적혔던 숫자가 하나의 목록으로 모였다. 베라는 끝에서 세 번째 양을 가리키며 웃었다. “얘는 또 울타리를 넘었네요.”',ok:{flags:{cor76C_follow:true}},next:'V100'},
  {text:'다음 피난 수레의 안내는 마을 사람들이 맡도록 한다',auto:true,result:'수송인은 주민들에게 붉은 천을 건넸고 베라는 양을 몰 길을 직접 설명했다. 당신이 없는 날에도 누군가는 이 표를 읽을 수 있었다.',ok:{flags:{cor76C_follow:true,cor76C_independent:true}},next:'V100'}]}
];
for(const ev of COR76_SCENES){if(EVENT_MAP[ev.id])throw Error('COR76 duplicate event '+ev.id);EVENTS.push(ev);EVENT_MAP[ev.id]=ev;}
function cor76Ready(route){
 const m=COR76_LINKS[route],t=state?.route===route?cor16Travel():null;
 if(!m||!t||!state?.flags||!state.eventsSeen?.includes(m.main))return null;
 const node=COR60_DEST[route]?.[m.area];if(!node)return null;
 if(!state.flags['cor76'+route+'_follow'] && state.flags['cor76'+route+'_start']!==undefined && state.days>=state.flags['cor76'+route+'_start']+6 && state.days<COR39_PACING.lastTurn)
   return {id:m.last,node,name:m.npc+'에게서 돌아온 소식',desc:'예전의 판단이 어떻게 이어졌는지 확인한다'};
 if(state.flags['cor76'+route+'_start']===undefined && t.threads?.[m.thread]?.status==='done' && state.days<COR39_PACING.sideIntakeCloses)
   return {id:m.first,node,name:m.title,desc:m.npc+' · 예전 서브 의뢰와 본편에서 알게 된 사정이 만난다'};
 return null;
}
const cor76PriorHub=cor16RenderHub;
cor16RenderHub=function(list){
 cor76PriorHub(list);
 if(!state?.route||state.event!=='V100'||state.pending||state.combat)return;
 const offer=cor76Ready(state.route);if(!offer)return;
 const here=cor60Ensure();
 if(here!==offer.node){
  const p=document.createElement('p');p.className='cor16-travel-note';p.textContent='지난 일에서 이어진 새로운 소식: '+offer.name+' · '+COR62_NODES[offer.node]?.name+'에서 만날 수 있습니다. 다른 길을 택해도 괜찮습니다.';list.appendChild(p);return;
 }
 const p=document.createElement('p');p.className='cor16-hub-label';p.textContent='예전 선택이 이어지는 일';list.appendChild(p);
 const btn=document.createElement('button');btn.type='button';btn.className='choice cor16-hub-choice cor76-link';
 const b=document.createElement('b');b.textContent=offer.name;const sm=document.createElement('span');sm.textContent=offer.desc;
 btn.append(b,sm);btn.onclick=()=>{if(!cor76Ready(state.route)||!requireFresh())return;if(offer.id===COR76_LINKS[state.route].first)state.flags['cor76'+state.route+'_start']=state.days+1;cor16GoEvent(offer.id,'free');};
 list.appendChild(btn);
};
const cor76PriorNarrative=eventNarrative;
eventNarrative=function(ev){
 let text=cor76PriorNarrative(ev);if(!state?.flags)return text;
 const f=state.flags;
 if(ev.id==='P76A02')text+=f.cor76A_record?'\n\n마레나가 말했다. “당신이 비어 있다고 표시한 칸에 이제 어디서 약을 실었는지 적혔어요.”':f.cor76A_care?'\n\n나디아가 말했다. “그날 먼저 확인한 환자는 열이 내렸어요. 뒤늦게 약의 출처도 살폈죠.”':'\n\n나디아가 말했다. “그날 확신하지 못했던 부분을 지금이라도 서로 확인하고 있어요.”';
 if(ev.id==='P76B02')text+=f.cor76B_public?'\n\n도린이 말했다. “공개한 표식 덕에 다른 마을에서도 물을 잰 날짜를 가져왔어요.”':f.cor76B_mediated?'\n\n도린이 말했다. “그날의 임시 약속이 지나자 다시 다툼이 생겨서, 이번에는 날짜를 적어 두었어요.”':'\n\n도린이 말했다. “그때 적지 못한 시각부터 새로 확인하기 시작했어요.”';
 if(ev.id==='P76C02')text+=f.cor76C_sharedRoute?'\n\n베라가 말했다. “양과 사람들이 다른 때 움직이는 걸 모두가 알고 있었어요. 그래도 마지막 고개는 힘들었죠.”':f.cor76C_peopleFirst?'\n\n베라가 말했다. “먼저 보낸 아이들이 도착했다는 소식을 들었어요. 그다음 수레가 늦어져 모두가 조마조마했지만요.”':'\n\n베라가 말했다. “확실하지 않은 약속을 하지 않아서 다행이었어요. 우리가 다시 계산했지요.”';
 const echo=(ev.id==='A208'||ev.id==='E011')?'A':(ev.id==='B207'||ev.id==='B004')?'B':(ev.id==='C207'||ev.id==='C004')?'C':null;
 if(echo==='A' && (f.cor76A_record||f.cor76A_care||f.cor76A_recordAttempt||f.cor76A_careAttempt))text+='\n\n마레나의 약 상자에 얽힌 일을 생각하자 나디아가 기다리던 환자의 얼굴도 함께 떠올랐다. 당신이 먼저 확인했던 것과 미처 확인하지 못했던 것이 이번 문서에서 다른 무게로 다가왔다.';
 if(echo==='B' && (f.cor76B_public||f.cor76B_mediated||f.cor76B_publicAttempt||f.cor76B_mediationAttempt))text+='\n\n도린이 앞서 보여 준 물높이 표식에는 수로를 사용하는 사람들의 시간이 함께 적혀 있었다. 지금 계약서의 빈칸은 숫자로만 보이지 않았다.';
 if(echo==='C' && (f.cor76C_sharedRoute||f.cor76C_peopleFirst||f.cor76C_routeAttempt||f.cor76C_priorityAttempt))text+='\n\n베라의 양들이 단 종소리와 좁은 산길에서 기다리던 사람들을 떠올렸다. 명단에 사람 수만 적는다면, 뒤에서 기다리는 삶이 사라지는 것은 아닐까.';
 return text;
};
const cor76PriorConsequences=cor34Consequences;
cor34Consequences=function(){
 let text=cor76PriorConsequences();if(!state?.flags)return text;const f=state.flags,lines=[];
 if(f.cor76A_record)lines.push('나디아의 약방과 마레나의 장부 사이에 빠진 약품을 추적할 기록이 남았다.');else if(f.cor76A_care)lines.push('나디아와 함께 긴급한 환자의 차례를 살핀 일은 약방의 작은 기준이 됐다.');else if(f.cor76A_recordAttempt||f.cor76A_careAttempt)lines.push('나디아의 약방에서 모른다는 사실을 감추지 않고 다시 확인하기로 했다.');
 if(f.cor76B_public)lines.push('도린과 주민들은 물높이 표식과 사용 시간을 나란히 기록했다.');else if(f.cor76B_mediated)lines.push('물레방앗간과 하류 농부가 나눈 임시 약속이 이후 교대표에 남았다.');else if(f.cor76B_publicAttempt||f.cor76B_mediationAttempt)lines.push('수로 분쟁의 빈 시간을 확인하려다 남은 불일치를 주민과 다시 살피기로 했다.');
 if(f.cor76C_sharedRoute)lines.push('베라의 양떼와 피난민의 이동 차례를 나누는 표가 관문 마을에 남았다.');else if(f.cor76C_peopleFirst)lines.push('먼저 보낸 피난 수레와 나중에 돌아올 수레의 약속이 베라에게 남았다.');else if(f.cor76C_routeAttempt||f.cor76C_priorityAttempt)lines.push('북방 산길에서 지킬 수 없는 통행 약속을 하지 않기로 했다.');
 if(!lines.length)return text;
 const follow=['A','B','C'].some(r=>f['cor76'+r+'_follow']);
 return text+'\n\n서로 다른 이야기에서 다시 만난 사람들\n'+lines.join('\n')+(follow?'\n그날의 결정이 끝이 아니었음을 훗날의 재회에서 다시 확인했다.':'');
};
window.__COR76_QA__=()=>({version:VERSION,events:EVENTS.length,offers:state?.route?cor76Ready(state.route):null,flags:state?.flags&&Object.fromEntries(Object.entries(state.flags).filter(([k])=>k.startsWith('cor76'))),threads:state?.travel?.threads});

/* COR v0.0.77 | COR-only fiction: branch choices persist and lead to optional,
   grounded encounters. Existing results, progression and combat remain intact. */
const COR77_MAIN_CHOICES={
 A205:['함께 구할 짐의 범위를 넓혔다','마레나의 약상자와 구조 인력을 먼저 확보했다'],
 A207:['약방 장부의 의문을 먼저 파헤쳤다','약방의 환자를 먼저 돌보았다'],
 A209:['봉인 기록을 검문소에 공개하려 했다','베른트와 비공개로 절차를 확인하려 했다'],
 B204:['임금과 공사비를 나눠 검증하려 했다','노동자의 증언을 먼저 받으려 했다'],
 B205:['엘스에게 불리한 이름까지 공개 기록하려 했다','엘스와 공개 범위 및 시점을 협의하려 했다'],
 B207:['피해 가족의 증언을 먼저 들으려 했다','아린의 증언 시간을 지키려 했다'],
 C203:['라르크에게 구조 일정 변경을 요청하려 했다','먼저 헛간과 물을 준비했다'],
 C205:['타스린의 기억을 정리할 시간을 주려 했다','타스린 곁에서 묻지 않고 밤을 지켰다'],
 C206:['표를 직접 회수하려 했다','안전한 거리에서 위치를 남기려 했다']
};
for(const [id,labels] of Object.entries(COR77_MAIN_CHOICES)){
 const ev=EVENT_MAP[id];if(!ev||ev.choices.length!==2)throw Error('COR77 unexpected main choices '+id);
 ev.choices.forEach((choice,i)=>{
  for(const kind of ['ok','no']){
   // Keep all legacy flags/rewards exactly as before; just add a trace of
   // the selected approach, including when the ability roll did not succeed.
   if(!choice[kind]&&kind==='no'&&choice.auto)continue;
   const outcome=choice[kind]||{}; const tag='cor77Main'+id+'Choice'+(i+1);
   choice[kind]={...outcome,flags:{...(outcome.flags||{}),[tag]:true,
    ['cor77Main'+id+(kind==='ok'?'Success':'Failed')]:true}};
  }
 });
}
const COR77_ECHOES=[
 {id:'P77A01',route:'A',main:'A205',place:'road',title:'진흙 속에 남겨진 운임표',
  text:'비에 젖은 국도. 그날 약품을 실었던 마부가 비뚤어진 바퀴를 새로 달고 있다. 그는 누가 먼저 구해졌는지를 따지기보다, 다음번 폭우가 오면 누구에게 연락해야 하는지를 묻는다.\n\n“우리가 서로를 모르면 똑같은 일이 일어날 겁니다.” 바퀴 옆에 붙인 운임표에는 여전히 비어 있는 줄이 많다.',
  choices:[
   {text:'다른 마부들의 연락처와 우회로를 함께 적는다',stat:'knowledge',diff:2,success:'마부들이 서로 알던 지름길을 표에 보탰다. 수레 한 대가 뒤처졌을 때도 알아차릴 방법이 생겼다.',fail:'우회로 몇 곳은 이미 막혀 있었다. 확인되지 않은 길을 그대로 남기지 않고 붉은 선으로 지웠다.',ok:{flags:{cor77ARescueNetwork:true},relation:{marena:1}},no:{flags:{cor77ARescueUncertain:true}},next:'V100'},
   {text:'피해를 본 운송인들의 품삯부터 확인한다',stat:'speech',diff:2,success:'마부들이 각자 잃은 짐과 일당을 말했고 마레나는 보상할 수 있는 항목과 없는 항목을 구분해 적었다.',fail:'일부 운송인은 이름을 밝히지 않았다. 남은 기록은 완전하지 않지만 피해가 없었다는 말은 누구도 하지 못한다.',ok:{flags:{cor77APayRecord:true},relation:{marena:1}},no:{flags:{cor77APayUncertain:true}},next:'V100'}]},
 {id:'P77A02',route:'A',main:'A209',place:'village',title:'인장보다 먼저 도착한 편지',
  text:'동쪽 마을의 접수 창구에 서명이 없는 편지가 놓였다. 과거 마레나가 찾아보던 운송인의 가족이 보낸 것이다. 창구 직원은 오래된 인장 사건을 다시 꺼내면 모두가 곤란해진다고 말한다.\n\n“그런데 이름을 적지 않으면,” 마레나가 편지를 들어 보인다. “이 사람은 또 사라질 거예요.”',
  choices:[
   {text:'편지의 주인을 확인한 뒤 정식 접수번호를 부여한다',stat:'knowledge',diff:3,success:'봉투 안의 날짜와 가족의 기억을 대조해 번호를 부여했다. 담당 직원이 처음으로 편지를 되돌려 보내지 않았다.',fail:'발신자의 주소가 틀렸다. 문서를 정식 증거로 삼는 일은 미뤘지만 재확인할 창구를 남겼다.',ok:{flags:{cor77ALetterFiled:true}},no:{flags:{cor77ALetterPending:true}},next:'V100'},
   {text:'마레나와 함께 편지를 보낸 가족에게 직접 설명한다',stat:'speech',diff:2,success:'가족은 접수번호보다 먼저 누가 책임을 지는지 물었다. 마레나는 말을 피하지 않고 자신이 할 수 있는 일부터 답했다.',fail:'가족은 아직 마레나를 믿지 못했다. 당신은 더 설득하지 않고 언제든 다시 읽을 수 있는 답장을 남겼다.',ok:{flags:{cor77AFamilyHeard:true},relation:{marena:1}},no:{flags:{cor77AFamilyDistant:true}},next:'V100'}]},
 {id:'P77A03',route:'A',main:'A208',thread:'A:warehouse',place:'road',title:'창고 문에 다시 붙은 가격표',
  text:'국도의 빈 창고에서 마레나가 종이 한 장을 떼어 냈다. 예전에 이곳을 지나던 이들이 남긴 공동 쉼터 약속 아래에 누군가 새 보관료를 적어 두었다. 약품을 옮기려는 사람들과 창고를 지키는 사람이 마당 양끝에 섰다.\n\n“창고를 비우게 해 달라는 뜻이 아니에요.” 한 운송인이 말했다. “정해진 값이라면 왜 어제는 달랐는지 알고 싶은 거죠.”',
  choices:[
   {text:'사용료의 근거와 각 운송인의 실제 이용 시간을 대조한다',stat:'knowledge',diff:2,success:'길드의 표준 요금은 창고의 새 가격표와 달랐다. 운송인들이 쓸 수 있는 작은 게시판에 두 값을 나란히 적었다.',fail:'지난주 장부 일부는 사라져 있었다. 확인되지 않은 금액을 지불 의무처럼 적지 않기로 했다.',ok:{flags:{cor77AWarehouseClear:true}},no:{flags:{cor77AWarehouseDisputed:true}},next:'V100'},
   {text:'운송인과 창고지기가 직접 합의할 자리를 만든다',stat:'speech',diff:2,success:'양쪽은 야간 보관료와 낮 시간의 짐 하역료를 구분했다. 다음 달에 다시 모인다는 날짜가 벽에 붙었다.',fail:'말다툼은 쉽게 끝나지 않았다. 적어도 누가 어떤 비용에 반대하는지 공개된 자리에 남았다.',ok:{flags:{cor77AWarehouseMeeting:true}},no:{flags:{cor77AWarehouseUnsettled:true}},next:'V100'}]},
 {id:'P77B01',route:'B',main:'B204',place:'road',title:'인부의 이름을 적은 칠판',
  text:'수로 보수 현장의 작은 칠판에 이름 대신 인원수만 적혀 있다. 한 노동자는 그 숫자 안에 자신이 두 번 들어 있다고 주장한다. 다른 인부는 아직 품삯을 받지 못했다고 소매를 걷었다.\n\n도린은 물 묻은 손으로 분필을 내려놓는다. “공사비를 계산한 사람은 있는데, 일을 한 날을 확인한 사람이 없군요.”',
  choices:[
   {text:'일한 날짜와 지급받은 품삯을 노동자 이름별로 맞춰 본다',stat:'knowledge',diff:2,success:'서로 다른 수첩에 있던 날짜가 맞아떨어졌다. 한 사람의 임금이 두 번 청구된 내역도 밝혀졌다.',fail:'날짜가 어긋났다. 도린은 논란 있는 부분만 별도 보관해 임금을 전부 보류하는 일을 막았다.',ok:{flags:{cor77BPayVerified:true},relation:{dorin:1}},no:{flags:{cor77BPayPending:true}},next:'V100'},
   {text:'인부들이 직접 확인할 수 있는 작업표를 걸게 돕는다',stat:'speech',diff:2,success:'이제 칠판에는 숫자 옆에 확인한 사람의 이름이 붙었다. 분필을 쥔 인부가 “이런 건 처음이네요” 하고 웃었다.',fail:'현장 책임자가 공개를 꺼렸다. 인부들은 대신 자신들의 수첩을 서로 비교하기로 했다.',ok:{flags:{cor77BWorkersBoard:true}},no:{flags:{cor77BWorkersDenied:true}},next:'V100'}]},
 {id:'P77B02',route:'B',main:'B207',place:'village',title:'법정 밖에서 식은 수프',
  text:'법정에서 돌아온 아린이 여관 탁자에 수프 두 그릇을 놓았다. 증언을 듣고도 계약서를 고치지 않겠다는 상인의 편지가 도착한 날이다.\n\n“그날 누가 먼저 말했는지가 아직도 중요할까요?” 아린이 묻는다. “말을 끝낸 사람에게 무엇이 남는지도 알고 싶어요.”',
  choices:[
   {text:'아린의 증언과 계약 조항을 구분한 답장을 작성한다',stat:'knowledge',diff:2,success:'아린은 편지의 마지막 줄을 직접 썼다. “내가 말한 것과 당신이 적은 것은 여기서 다릅니다.”',fail:'사본마다 계약 날짜가 달랐다. 아린은 서둘러 서명하지 않고 원본을 요구하기로 했다.',ok:{flags:{cor77BArinLetter:true}},no:{flags:{cor77BArinWait:true}},next:'V100'},
   {text:'답장을 재촉하지 않고 아린이 결정할 시간을 지킨다',auto:true,result:'아린은 식어 버린 수프를 다시 데웠다. “오늘은 여관 문부터 닫을게요. 내일 제가 무슨 말을 할지는 내일 정할래요.”',ok:{flags:{cor77BArinTime:true}},next:'V100'}]},
 {id:'P77B03',route:'B',main:'B207',thread:'B:inn',place:'village',title:'여관 열쇠와 공동 서명',
  text:'아린의 여관 문앞에 채권자와 수로 노동자가 동시에 찾아왔다. 아린은 두 사람의 요구가 다르다며 열쇠를 잠시 당신 손에 쥐여 주었다.\n\n“누가 여관의 주인이 될지는 제가 정할 일이에요.” 아린이 말했다. “다만 그 결정 때문에 다른 사람이 밤길로 나가진 않았으면 해요.”',
  choices:[
   {text:'계약에 없는 보증과 임시 숙박 약속을 따로 적는다',stat:'knowledge',diff:3,success:'아린은 자신이 보증하지 않은 빚과 여관에 머무는 사람들의 숙박 기록을 구분할 수 있었다.',fail:'채권자는 일부 기록을 인정하지 않았다. 아린은 보증을 서명하기 전에 별도의 확인을 요청했다.',ok:{flags:{cor77BInnRecord:true}},no:{flags:{cor77BInnDispute:true}},next:'V100'},
   {text:'아린과 숙박객이 직접 임시 규칙을 합의하도록 돕는다',stat:'speech',diff:2,success:'아린은 숙박 기간을 스스로 정했고, 노동자들은 빈방을 사용한 만큼 일을 도울 방법을 제안했다.',fail:'정해진 결론은 없었다. 다만 누구도 아린의 동의 없이 열쇠를 가져가지는 못했다.',ok:{flags:{cor77BInnPact:true}},no:{flags:{cor77BInnPending:true}},next:'V100'}]},
 {id:'P77C01',route:'C',main:'C203',place:'village',title:'헛간 벽의 부상자 표식',
  text:'북방 관문 마을에서 라르크가 헛간 벽의 붉은 표시를 지우고 있었다. 지난 눈보라 뒤 부상자들이 머물렀던 곳이다. 엘바가 물동이를 들고 물었다. “다시 많은 사람이 오면 누가 먼저 자리를 내주죠?”\n\n지금의 헛간은 텅 비었지만, 곧 지나갈 행상인도 그곳에서 하룻밤을 보낼 예정이었다.',
  choices:[
   {text:'응급 환자용 공간과 잠자리를 구분해 둔다',stat:'knowledge',diff:2,success:'라르크는 출입구에서 가까운 두 자리를 비웠다. 평소 쓰는 헛간을 없애지 않고도 급한 날을 준비할 수 있었다.',fail:'공간이 좁았다. 엘바는 필요하면 곡물 포대를 먼저 옮기자고 창고지기에게 약속받았다.',ok:{flags:{cor77CHallCare:true},relation:{serin:1}},no:{flags:{cor77CHallNeedSpace:true}},next:'V100'},
   {text:'마을 사람과 행상인이 직접 쓸 수 있는 규칙을 정하게 돕는다',stat:'speech',diff:2,success:'모두가 쓸 수 있는 칸 하나가 비워졌다. 라르크는 그 칸을 비상시에만 쓰기로 합의한 사실을 나무판에 적었다.',fail:'서로 다른 이해 때문에 결론을 내지 못했다. 대신 사람들은 눈이 오기 전에 다시 만나기로 했다.',ok:{flags:{cor77CHallCouncil:true}},no:{flags:{cor77CHallDispute:true}},next:'V100'}]},
 {id:'P77C02',route:'C',main:'C206',place:'road',title:'눈에 덮이지 않은 번호',
  text:'북쪽 길목의 보급 담당자가 낡은 번호표를 다시 내밀었다. 표면의 숫자는 선명하지만, 발급한 사람의 서명이 없다. 함께 온 타스린이 작은 목소리로 말했다. “이 번호로 누군가를 찾는다면, 그 사람이 원하지 않는 일도 드러날 수 있어요.”',
  choices:[
   {text:'확인된 번호만 명단에 올리고 유가족에게 검증 절차를 알린다',stat:'knowledge',diff:3,success:'확인된 번호와 추측한 위치가 다른 칸에 적혔다. 가족들은 그 차이를 읽을 수 있었다.',fail:'원래 명단이 부족했다. 당신은 틀린 이름을 급히 채우지 않고 재확인할 날짜를 명시했다.',ok:{flags:{cor77CVerifiedNames:true},relation:{rowen:1}},no:{flags:{cor77CNamesPending:true}},next:'V100'},
   {text:'타스린과 생존자의 뜻을 먼저 확인한다',stat:'will',diff:2,success:'타스린이 생존자 한 사람의 이름을 조용히 알려 주었다. 그는 그 이름을 공개하기 전에 당사자에게 물어봐 달라고 부탁했다.',fail:'그날의 기억을 꺼내기 어려웠다. 당신은 이름을 적는 일을 멈추고 그가 스스로 말할 때까지 기다렸다.',ok:{flags:{cor77CConsentFirst:true},relation:{rowen:1}},no:{flags:{cor77CConsentPending:true}},next:'V100'}]},
 {id:'P77C03',route:'C',main:'C207',thread:'C:beacon',place:'road',title:'봉화대 아래의 두 개의 신호',
  text:'봉화 초소에서 그로엔과 젊은 보초가 서로 다른 신호 문서를 펼쳤다. 하나는 길을 잃은 주민을 부르는 표시이고, 다른 하나는 초소에서만 쓰는 정찰 신호다.\n\n“두 개가 섞이면 사람들이 잘못된 쪽으로 움직이겠지.” 그로엔이 말했다. “그렇다고 주민에게 아무것도 알려주지 말라는 뜻은 아니고.”',
  choices:[
   {text:'공개할 구조 신호와 비공개 정찰 신호를 구분해 그린다',stat:'knowledge',diff:3,success:'보초는 주민을 위한 작은 신호표를 따로 만들었다. 초소의 민감한 수색 동선은 기록에 남기지 않았다.',fail:'바람 때문에 같은 연기 모양이 다르게 보였다. 두 신호가 혼동될 수 있다는 경고를 표시했다.',ok:{flags:{cor77CSignalGuide:true}},no:{flags:{cor77CSignalWarning:true}},next:'V100'},
   {text:'마을 주민과 초소가 함께 신호를 시험할 날을 정한다',stat:'speech',diff:2,success:'그로엔은 다음 훈련 날에 주민 대표를 초대했다. 구조 신호가 실제로 보이는 거리부터 확인하기로 했다.',fail:'훈련 일정은 맞지 않았다. 대신 마을에 평상시 보초에게 연락할 방법을 알려 주었다.',ok:{flags:{cor77CSignalDrill:true}},no:{flags:{cor77CSignalDelay:true}},next:'V100'}]}
];
for(const entry of COR77_ECHOES){
 const {route,main,place,thread,...event}=entry;
 if(EVENT_MAP[event.id])throw Error('COR77 duplicate '+event.id);
 // Both outcomes permanently mark scene completion. Failure is a real result,
 // not an excuse to farm the same event again.
 for(const choice of event.choices){for(const kind of ['ok','no']){
  if(kind==='no'&&choice.auto)continue;
  const base=choice[kind]||{};
  choice[kind]={...base,flags:{...(base.flags||{}),['cor77Done'+event.id]:true}};
 }}
 EVENTS.push(event);EVENT_MAP[event.id]=event;
}
function cor77Ready(){
 if(!state?.route||!state.flags||state.event!=='V100'||state.pending||state.combat)return [];
 const t=cor16Travel(),loc=cor60Ensure(),offers=[];
 for(const ev of COR77_ECHOES){
  if(ev.route!==state.route||state.flags['cor77Done'+ev.id]||!state.eventsSeen?.includes(ev.main))continue;
  if(ev.thread&&t.threads?.[ev.thread]?.status!=='done')continue;
  if(state.days>=COR39_PACING.lastTurn)continue;
  const node=COR60_DEST[ev.route]?.[ev.place];
  if(node)offers.push({id:ev.id,node,here:loc===node,name:ev.title});
 }
 return offers;
}
const cor77PriorHub=cor16RenderHub;
cor16RenderHub=function(list){
 cor77PriorHub(list);if(!state?.route||state.event!=='V100'||state.pending||state.combat)return;
 const offers=cor77Ready();if(!offers.length)return;
 const here=offers.filter(o=>o.here);
 if(here.length){const label=document.createElement('p');label.className='cor16-hub-label';label.textContent='이전에 내린 판단이 남긴 일';list.appendChild(label);
  for(const offer of here){const b=document.createElement('button');b.type='button';b.className='choice cor16-hub-choice cor77-link';
   const title=document.createElement('b');title.textContent=offer.name;const small=document.createElement('span');small.textContent='그날의 결정에 얽힌 사람들을 다시 만난다 · 선택 사항';b.append(title,small);
   b.onclick=()=>{if(!requireFresh()||!cor77Ready().some(o=>o.id===offer.id&&o.here))return;cor16GoEvent(offer.id,'free');};list.appendChild(b);
  }
 } else {const nearby=offers.slice(0,2).map(o=>o.name+' ('+(COR62_NODES[o.node]?.name||'이웃 거점')+')');
  const p=document.createElement('p');p.className='cor16-travel-note';p.textContent='다른 길에서 들려온 소식: '+nearby.join(' · ')+' — 찾아가지 않아도 여정은 계속됩니다.';list.appendChild(p);
 }
};
const cor77PrevNarrative=eventNarrative;
eventNarrative=function(ev){
 let text=cor77PrevNarrative(ev);if(!state?.flags)return text;const f=state.flags;
 const seen=(id,n)=>!!f['cor77Main'+id+'Choice'+n];
 if(ev.id==='P77A01')text+='\n\n'+(seen('A205',1)?'당신이 다른 마차의 짐에도 손을 뻗었던 날을 기억한 마부가 오늘은 다른 이의 바퀴를 잡아 주고 있었다.':seen('A205',2)?'마부는 그날 당신이 약상자를 먼저 지키고 사람을 불러 왔던 순서를 분명히 기억했다.':'지난날 누구를 먼저 도왔는지는 사람마다 조금씩 다르게 기억한다.');
 if(ev.id==='P77A02')text+='\n\n'+(seen('A209',1)?'검문소에 기록을 공개하려 했던 당신을 알아본 직원은 더 많은 사람이 이 편지를 볼까 염려한다.':seen('A209',2)?'당신이 베른트에게 따로 절차를 물었던 일을 아는 직원은 공개하기 전에 당사자에게 확인하자고 한다.':'직원은 당신이 어떤 방식으로 봉인 사건을 확인했는지 정확히 알지 못한다.');
 if(ev.id==='P77B01')text+='\n\n'+(seen('B204',1)?'당신이 공사비와 품삯을 분리해 검증하려 했던 일을 기억한 도린은 숫자가 맞지 않는 부분을 먼저 가리킨다.':seen('B204',2)?'그날 인부들의 증언부터 들었던 당신을 기억한 한 사람이 자신의 수첩을 먼저 내민다.':'도린은 이전 조사에서 빠뜨린 이름이 없는지 다시 묻는다.');
 if(ev.id==='P77B02')text+='\n\n'+(seen('B207',1)?'피해 가족의 말을 먼저 듣게 하려 했던 당신에게 아린은 아직 말하지 못한 가족이 있다고 했다.':seen('B207',2)?'아린의 증언 시간을 지켰던 당신에게 그녀는 그 시간 덕분에 말을 마칠 수 있었다고 했다.':'아린은 법정에서 미처 하지 못한 말을 가슴에 담아 두고 있다.');
 if(ev.id==='P77C01')text+='\n\n'+(seen('C203',1)?'라르크는 당신이 구조 순서를 조정하자고 말했던 일을 떠올리고, 환자용 자리를 먼저 살펴본다.':seen('C203',2)?'엘바는 당신이 물과 헛간부터 마련했던 일을 기억하고, 비상용 물동이를 먼저 가리킨다.':'엘바는 그날 모두가 무엇부터 준비했는지 다시 이야기한다.');
 if(ev.id==='P77C02')text+='\n\n'+(seen('C206',1)?'번호표를 찾으러 위험한 쪽으로 다가갔던 당신을 기억한 타스린은 다시는 혼자 확인하지 말라고 당부한다.':seen('C206',2)?'멀리서 위치를 남겼던 당신을 기억한 타스린은 무리하지 않은 덕에 다시 찾을 곳을 알고 있다고 말한다.':'타스린은 번호보다 먼저 그날의 눈보라를 기억한다.');
 if(ev.id==='A210'||ev.id==='A211'){
  if(f.cor77ALetterFiled)text+='\n\n마레나는 가족의 편지에 정식 접수번호가 생겼다고 전했다. 인장 사건에 이름 하나가 더 남았다.';
  else if(f.cor77AFamilyHeard)text+='\n\n마레나는 자신에게 화를 냈던 가족이 그래도 마지막 말까지 들어 주었다고 했다.';
  if(f.cor77ARescueNetwork)text+='\n\n국도 운송인들은 새 우회 연락표를 서로 돌려 보기 시작했다.';
 }
 if(ev.id==='B208'||ev.id==='B004'){
  if(f.cor77BPayVerified)text+='\n\n도린의 손에는 임금과 공사비를 대조한 사본이 있었다. 그 이름은 계약서의 숫자 옆에 붙었다.';
  else if(f.cor77BWorkersBoard)text+='\n\n현장의 칠판에 노동자 이름과 확인 표시가 생겼다는 소식이 법정까지 전해졌다.';
  if(f.cor77BArinTime)text+='\n\n아린은 답장을 미루는 결정만큼은 누구의 대신도 아닌 자신이 내렸다고 말했다.';
 }
 if(ev.id==='C208'||ev.id==='C004'){
  if(f.cor77CVerifiedNames)text+='\n\n타스린과 함께 검증된 번호만 옮긴 명단에는 여전히 비어 있는 칸이 있었다.';
  else if(f.cor77CConsentFirst)text+='\n\n타스린은 살아 돌아온 이의 이름을 함부로 말하지 않겠다는 약속을 기억했다.';
  if(f.cor77CSignalGuide)text+='\n\n봉화대 아래에는 민간인을 위한 구조 신호만 따로 그린 작은 안내판이 놓였다.';
 }
 return text;
};
const cor77PrevConsequences=cor34Consequences;
cor34Consequences=function(){
 let text=cor77PrevConsequences();if(!state?.flags)return text;const f=state.flags,notes=[];
 const pairs=[
 ['cor77ARescueNetwork','국도 마부들이 폭우 때 서로 연락할 수 있는 우회로 표를 만들었다.'],['cor77APayRecord','비에 젖은 국도의 운송인들에게 지급할 품삯의 기록이 남았다.'],['cor77ALetterFiled','마레나가 찾던 옛 운송인의 가족 편지가 정식 접수됐다.'],['cor77AFamilyHeard','마레나와 함께 옛 운송인의 가족을 만나 직접 이야기를 들었다.'],['cor77AWarehouseClear','옛 창고에는 실제 이용 시간과 요금을 구분한 게시판이 생겼다.'],['cor77AWarehouseMeeting','국도 창고의 보관료를 주민과 운송인이 함께 다시 논의했다.'],
 ['cor77BPayVerified','수로 노동자의 이름과 임금이 작업 장부에 맞춰 적혔다.'],['cor77BWorkersBoard','수로 현장에는 노동자들이 스스로 확인하는 작업표가 걸렸다.'],['cor77BArinLetter','아린은 자신의 증언과 계약 조항을 구분하는 편지를 남겼다.'],['cor77BArinTime','아린에게 다음 결정을 직접 내릴 시간이 남았다.'],['cor77BInnRecord','아린 여관의 채무와 숙박 약속을 서로 다른 문서로 구분했다.'],['cor77BInnPact','아린이 동의한 여관 임시 숙박 규칙이 세워졌다.'],
 ['cor77CHallCare','북방 헛간에는 위급한 환자를 위한 빈자리가 마련됐다.'],['cor77CHallCouncil','북방 주민과 행상인이 비상시 헛간 사용 규칙을 함께 정했다.'],['cor77CVerifiedNames','확인된 번호와 확인되지 않은 이름을 따로 적은 북방 명단이 남았다.'],['cor77CConsentFirst','북방 생존자의 이름을 본인에게 묻고 기록하기로 했다.'],['cor77CSignalGuide','봉화대에 주민 구조용 신호 안내가 따로 남았다.'],['cor77CSignalDrill','봉화대와 주민이 구조 신호를 함께 시험하기로 했다.']
 ];
 for(const [key,val] of pairs)if(f[key])notes.push(val);
 const done=COR77_ECHOES.filter(e=>f['cor77Done'+e.id]).length;
 if(!notes.length&&!done)return text;
 return text+'\n\n다시 찾아온 작은 결정'+(notes.length?'\n'+notes.join('\n'):'\n확실히 끝내지 못한 일을 서둘러 성공으로 적지 않았다.');
};
window.__COR77_QA__=()=>({version:VERSION,count:EVENTS.length,ready:cor77Ready(),seenMain:Object.keys(state?.flags||{}).filter(k=>k.startsWith('cor77Main')),completed:COR77_ECHOES.filter(e=>state?.flags?.['cor77Done'+e.id]).map(e=>e.id)});


/* COR v0.0.79 — COR-local, optional living consequences. No common canon changes. */
const COR78_EPISODES=[
 {id:'P78A01',route:'A',after:'P77A01',place:'road',title:'사람마다 다른 배상 장부',
 text:'비를 맞았던 국도에 다시 마차가 섰다. 마레나는 품삯을 받지 못한 마부의 손을 잡아끌지 않았다. 마부가 먼저 입을 열었다. “다른 수레를 구한 건 고맙지만, 그날 빠진 하루치 벌이를 누가 적어 주나요?” 길가 창고 주인은 마른 종이 한 장을 가져왔다. 여기에 누가 서명하느냐에 따라 다음 장마에 움직일 수 있는 수레가 달라진다.',
 choices:[
 {text:'마레나와 손실을 확인하고 공개 보상 장부를 작성한다',stat:'knowledge',diff:3,success:'마레나는 미지급 금액을 따로 표시했다. 운송인들은 확인되지 않은 돈을 이미 받은 것처럼 쓰지 않았다.',fail:'서로 다른 영수증이 충돌했다. 장부에는 이견과 재확인 날짜만 남았다.',ok:{flags:{cor78AAccount:true},relation:{marena:1}},no:{flags:{cor78AAccountPending:true}},next:'V100'},
 {text:'마부들에게 당장의 운행 순서를 직접 묻는다',stat:'speech',diff:3,success:'마부들은 자신의 수레가 아니라 빈 수레 한 대를 먼저 떠나보내기로 했다. 마레나는 조정 역할만 맡았다.',fail:'가족의 생활비가 걸린 차례라 쉽게 양보할 사람은 없었다. 마레나는 결정할 시간을 남겼다.',ok:{flags:{cor78ADrivers:true},relation:{marena:1}},no:{flags:{cor78ADriversPending:true}},next:'V100'},
 {text:'[이전 우회 연락망] 마부들이 만든 연락표로 빈 수레를 불러온다',condition:'cor77ARescueNetwork',stat:'knowledge',diff:2,success:'연락표를 받은 운송인이 실제로 한 대를 보냈다. 무리한 약속이 아니라 빈 수레가 있는 곳까지 확인하고 움직였다.',fail:'연락표는 남아 있었지만 다리 하나가 끊겨 수레가 오지 못했다. 마레나는 대체 길을 다시 확인했다.',ok:{flags:{cor78ASpareCart:true},relation:{marena:1}},no:{flags:{cor78ASpareCartFailed:true}},next:'V100'}]},
 {id:'P78A02',route:'A',after:'P78A01',place:'village',title:'약방에 도착한 수레의 무게',
 text:'며칠 뒤 길목 약방. 나디아는 아직 쓰지 않은 처방전을 테이블 가장자리에 내려놓았다. 마레나가 문밖에서 물었다. “이 마을 몫을 늘리면 다른 곳으로 갈 상자가 늦어질 거예요. 누가 그 사실을 전할까요?” 사람들의 선택이 마차 바퀴만큼이나 무겁다. 약방 앞에는 같은 길을 기다리는 다른 마을 주민이 서 있다.',
 choices:[
 {text:'환자와 다른 마을의 요청을 함께 적어 운송을 미룰 이유를 설명한다',auto:true,result:'나디아는 치료가 필요한 사람과 기다릴 수 있는 사람을 구분해서 기록했다. 아직 도착하지 않은 상자를 이미 배달한 것처럼 적지 않았다.',ok:{flags:{cor78ATransparent:true},relation:{nadia:1}},next:'V100'},
 {text:'[배상 장부 확인] 아직 정산받지 못한 마부에게 우선 임금을 청구한다',condition:'cor78AAccount',stat:'speech',diff:2,success:'확인된 장부를 들고 찾아간 마레나가 운송인 임금 일부를 먼저 지급받았다. 그 마부는 다음날부터 다시 수레를 몰았다.',fail:'대금을 지급할 사람을 찾지 못했다. 마부는 운행 대신 다른 일을 알아봐야 했다.',ok:{flags:{cor78AWagesPaid:true},relation:{marena:1},gold:2},no:{flags:{cor78AWagesStillDue:true}},next:'V100'},
 {text:'[마부 협의] 주민과 마부가 합의한 우선 운행표를 적용한다',condition:'cor78ADrivers',stat:'will',diff:2,success:'당신은 짐의 목적지마다 연락할 사람을 붙였다. 나디아는 늦어지는 마을에 소식을 먼저 전했다.',fail:'도중에 다른 화물이 끼어들었다. 다음번에는 각 마을이 확인한 서명이 필요해졌다.',ok:{flags:{cor78ARouteFair:true},relation:{nadia:1}},no:{flags:{cor78ARouteDelay:true}},next:'V100'},
 {text:'[빈 수레 확보] 여분 수레로 필요한 약품을 별도로 보내도록 돕는다',condition:'cor78ASpareCart',stat:'agility',diff:2,success:'나디아가 적은 약품은 따로 묶어 도착했다. 여분 수레의 마부는 다음에도 무료 운송을 약속하지는 않았다.',fail:'마차 바퀴 하나가 다시 고장 나 일부 상자는 늦었다. 나디아는 정확한 도착 예정만 전했다.',ok:{flags:{cor78AMedicineDelivered:true},relation:{nadia:1}},no:{flags:{cor78AMedicineDelayed:true}},next:'V100'}]},
 {id:'P78B01',route:'B',after:'P77B01',place:'road',title:'수문 옆의 빈 임금 봉투',
 text:'발트하펜으로 향하는 수로에서 도린은 빈 봉투 세 장을 책상에 놓았다. 봉투에는 지급받을 사람의 이름이 있지만 출근부와 맞지 않는 날이 있다. 인부 하나가 말했다. “물길은 다시 열렸는데, 누가 그날 일했는지 말해 줄 사람은 없나요?” 서기관은 공사 전체를 멈추는 방법밖에 없다고 말한다. 도린은 모든 사람의 생계를 같은 날짜까지 묶어 둘 수 없다고 대답한다.',
 choices:[
 {text:'도린과 확인 가능한 날짜부터 부분 지급안을 만든다',stat:'knowledge',diff:3,success:'확인된 노동일에만 임시 지급 표기가 붙었다. 다투는 나머지 봉투는 따로 보관됐다.',fail:'서기관은 결재를 보류했다. 도린은 누구의 임금이 미지급인지 명단을 보존했다.',ok:{flags:{cor78BPartialPay:true},relation:{dorin:1}},no:{flags:{cor78BPayHold:true}},next:'V100'},
 {text:'인부와 수문 담당자를 같은 탁자에 앉힌다',stat:'speech',diff:3,success:'서로 말이 달랐던 근무 날짜 한 건이 바로잡혔다. 도린은 대화 내용을 서명과 함께 남겼다.',fail:'담당자는 자리를 떠났다. 인부들은 다시 만날 날짜라도 정해 달라고 요구했다.',ok:{flags:{cor78BJointHearing:true},relation:{dorin:1}},no:{flags:{cor78BHearingFailed:true}},next:'V100'},
 {text:'[기존 임금 대조표] 검증한 지급 기록으로 중복 청구를 먼저 바로잡는다',condition:'cor77BPayVerified',stat:'knowledge',diff:2,success:'도린은 기존 수첩에 남은 한 사람의 이중 기입을 찾았다. 실제로 일한 다른 사람의 임금이 뒤로 밀리지 않았다.',fail:'기록의 날짜가 어긋났다. 확인되지 않은 이름까지 중복 청구자로 몰지 않기로 했다.',ok:{flags:{cor78BDoubleEntryFixed:true},relation:{dorin:1}},no:{flags:{cor78BDoubleEntryPending:true}},next:'V100'}]},
 {id:'P78B02',route:'B',after:'P78B01',place:'village',title:'아린의 여관에 남은 근무표',
 text:'아린은 수로 노동자들이 맡겨 둔 젖은 근무표를 말리는 중이다. 숙박비가 밀린 사람에게 여관 문을 닫으면 그 사람이 다음날 수문에 도착하지 못할지도 모른다. 하지만 여관의 장작과 빵도 거저 생기지 않는다. 아린은 고개를 들었다. “이번에는 제가 감당할 수 있는 범위 안에서 결정할래요.”',
 choices:[
 {text:'아린이 결정하도록 숙박 기록과 지급 대기 명단을 함께 정리한다',auto:true,result:'아린은 숙박객의 이름과 미지급 임금을 서로 다른 칸에 적었다. 빚을 대신 떠안겠다는 뜻은 아니라고 선을 그었다.',ok:{flags:{cor78BInnBoundaries:true},relation:{arin:1}},next:'V100'},
 {text:'[부분 지급안] 미지급 봉투 중 확인된 일당을 먼저 받도록 요청한다',condition:'cor78BPartialPay',stat:'speech',diff:2,success:'도린이 먼저 확인해 둔 날의 품삯이 들어왔다. 아린은 숙박객이 일부 빚을 직접 갚는 것을 지켜보았다.',fail:'지급 승인은 한 주 더 늦어졌다. 아린은 자신의 식량을 다 내어주겠다는 요구는 거절했다.',ok:{flags:{cor78BGuestsPaid:true},relation:{arin:1},gold:2},no:{flags:{cor78BGuestsAwaitPay:true}},next:'V100'},
 {text:'[합동 청문] 참석자 서명을 바탕으로 체불 원인을 설명한다',condition:'cor78BJointHearing',stat:'knowledge',diff:2,success:'아린은 누가 근무를 확인했고 누가 책임을 회피했는지 구분할 수 있었다. 여관 주인에게도 유리한 서류가 됐다.',fail:'일부 서명이 빠져 합의는 미완성으로 남았다. 아린은 빈칸을 강제로 채우지 않았다.',ok:{flags:{cor78BAccurateNotice:true},relation:{arin:1}},no:{flags:{cor78BNoticePending:true}},next:'V100'},
 {text:'[중복 청구 정정] 바로잡힌 장부로 여관 측 임시 보증 요구를 거절한다',condition:'cor78BDoubleEntryFixed',stat:'speech',diff:2,success:'아린은 자신이 보증하지 않은 비용을 떠맡지 않았다. 조합도 수정된 장부를 인정했다.',fail:'조합은 이전 장부의 효력을 주장했다. 아린은 서명하지 않고 복사본을 따로 보관했다.',ok:{flags:{cor78BInnProtected:true},relation:{arin:1}},no:{flags:{cor78BInnDisputeOpen:true}},next:'V100'}]},
 {id:'P78C01',route:'C',after:'P77C02',place:'road',title:'명단에서 비워 둔 자리',
 text:'북쪽 관문에서 타스린은 번호표 몇 개를 나란히 놓고 손가락으로 하나를 가렸다. 그 번호의 주인이 살아 있을 가능성이 있다는 소식이 왔다. “소문이 먼저 마을에 들어가면 그 사람이 숨을 곳을 잃을 수도 있지요.” 옆의 가족은 지금 당장 이름을 알고 싶어 한다. 양쪽의 사정은 모두 가볍지 않다.',
 choices:[
 {text:'확인된 사실과 미확인 소식을 나누어 가족에게 설명한다',stat:'speech',diff:3,success:'가족들은 아직 알 수 없는 부분을 이해했다. 타스린은 다음 확인 날짜를 조용히 알려 주었다.',fail:'질문이 이어졌지만 모두에게 답할 근거가 없었다. 가족은 공식 확인이 있기 전까지 기다리기로 했다.',ok:{flags:{cor78CFamilyBriefed:true},relation:{rowen:1}},no:{flags:{cor78CFamilyConcern:true}},next:'V100'},
 {text:'타스린과 번호표의 발급 장소를 재확인한다',stat:'knowledge',diff:3,success:'틀리게 적힌 발급처를 찾아냈다. 다음 수색대가 엉뚱한 골짜기를 뒤지는 일은 줄었다.',fail:'문서 일부가 젖어 판독되지 않았다. 위험한 길을 확인된 것처럼 표시하지 않았다.',ok:{flags:{cor78CLocationFixed:true},relation:{rowen:1}},no:{flags:{cor78CLocationUnknown:true}},next:'V100'},
 {text:'[생존자 동의 우선] 이름을 공개하지 않고 당사자에게 먼저 연락한다',condition:'cor77CConsentFirst',stat:'will',diff:2,success:'타스린은 당사자에게 보낼 편지를 밀봉했다. 이름이 공개되기 전, 돌아갈지 결정할 시간이 생겼다.',fail:'편지는 수취처가 분명하지 않아 전달되지 못했다. 누구도 그 이름을 공식 명단에 올리지 않았다.',ok:{flags:{cor78CSealedLetter:true},relation:{rowen:1}},no:{flags:{cor78CContactFailed:true}},next:'V100'}]},
 {id:'P78C02',route:'C',after:'P78C01',place:'village',title:'기다리는 집에 걸린 새 표식',
 text:'관문 마을의 엘바는 비어 있는 방에 불을 지피고 있었다. 누가 돌아온다는 확실한 통보가 없는데도 아이들은 문밖을 살핀다. 타스린이 문턱에서 말했다. “대신 약속하는 말은 하지 않겠습니다.” 엘바는 마른 장작 한 토막을 당신에게 건넸다. 가족의 기다림을 어떻게 도울지 결정할 수 있지만, 확인되지 않은 생사를 단정할 수는 없다.',
 choices:[
 {text:'확인되지 않은 사람을 기다리는 가족의 일손을 하루 돕는다',auto:true,result:'엘바와 함께 장작을 옮기자 어린아이가 저녁상을 차렸다. 소식은 없었지만 그 집은 혼자 남겨지지 않았다.',ok:{flags:{cor78CPracticalCare:true},relation:{serin:1}},next:'V100'},
 {text:'[가족 설명 완료] 다음 수색 소식을 들을 공동 연락창구를 만든다',condition:'cor78CFamilyBriefed',stat:'speech',diff:2,success:'엘바는 가족 대표에게 연락받을 시간과 담당자 이름을 정해 주었다. 소문이 아닌 확인된 소식을 기다릴 방법이 생겼다.',fail:'사람마다 연락할 날짜가 달랐다. 먼저 맡아 줄 사람을 더 찾기로 했다.',ok:{flags:{cor78CContactBoard:true},relation:{serin:1}},no:{flags:{cor78CContactNotReady:true}},next:'V100'},
 {text:'[발급처 재확인] 확인한 위치를 구조대의 점검 목록에 보탠다',condition:'cor78CLocationFixed',stat:'knowledge',diff:2,success:'수색대는 실종자를 확정했다는 말 대신 확인할 골짜기 하나를 명단에 보탰다.',fail:'눈이 쌓여 수색은 연기됐다. 잘못된 위치를 전하기보다는 기다리기로 했다.',ok:{flags:{cor78CSearchUpdated:true},relation:{rowen:1}},no:{flags:{cor78CSearchDelayed:true}},next:'V100'},
 {text:'[밀봉 편지] 당사자의 답장을 받은 뒤에만 가족에게 소식을 전한다',condition:'cor78CSealedLetter',stat:'will',diff:2,success:'답장은 짧았다. “아직 돌아갈 준비가 되지 않았습니다.” 엘바는 사생활을 지키면서 가족에게 안부가 확인됐다는 사실만 조심스레 전했다.',fail:'답장은 오지 않았다. 타스린은 생존 여부를 확정하는 말도, 돌아오겠다는 약속도 대신하지 않았다.',ok:{flags:{cor78CConsentRespected:true},relation:{rowen:1,serin:1}},no:{flags:{cor78CReplyPending:true}},next:'V100'}]}
];
const COR78_NPCS={A:'marena',B:'dorin',C:'rowen'};
for(const scene of COR78_EPISODES){
 if(EVENT_MAP[scene.id])throw Error('COR78 duplicate '+scene.id);
 const {route,after,place,...ev}=scene;
 for(const c of ev.choices){
  for(const kind of ['ok','no']){
   if(c.auto&&kind==='no')continue;
   const prior=c[kind]||{};
   c[kind]={...prior,flags:{...(prior.flags||{}),['cor78Done'+ev.id]:true}};
  }
 }
 EVENTS.push(ev);EVENT_MAP[ev.id]=ev;
 // Existing speech relationship mechanic can recognize the NPC. Explicitly registered only for these encounters.
 EVENT_NPCS[ev.id]=ev.id==='P78A02'?['marena','nadia']:ev.id==='P78B02'?['dorin','arin']:ev.id==='P78C02'?['rowen','serin']:[COR78_NPCS[route]];
}
function cor78Ready(){
 if(!state?.route||state.event!=='V100'||!state.flags||state.pending||state.combat)return [];
 if(state.days>=COR39_PACING.lastTurn)return [];
 const loc=cor60Ensure(),offers=[];
 for(const ev of COR78_EPISODES){
  if(ev.route!==state.route||state.flags['cor78Done'+ev.id]||!state.flags['cor77Done'+ev.after]&&!state.flags['cor78Done'+ev.after])continue;
  const node=COR60_DEST[ev.route]?.[ev.place];if(node)offers.push({id:ev.id,node,here:loc===node,name:ev.title});
 }
 return offers;
}
const cor78PrevHub=cor16RenderHub;
cor16RenderHub=function(list){
 cor78PrevHub(list);if(!state?.route||state.event!=='V100'||state.pending||state.combat)return;
 const ready=cor78Ready();if(!ready.length)return;
 for(const e of ready.filter(x=>x.here)){
  const b=document.createElement('button');b.type='button';b.className='choice cor16-hub-choice cor78-link';
  const title=document.createElement('b');title.textContent=e.name;
  const info=document.createElement('span');info.textContent='앞서 해결하거나 남겨 둔 일의 실제 후속 · 이번 선택에 따라 다음 방법이 달라집니다';
  b.append(title,info);b.onclick=()=>{if(!requireFresh()||!cor78Ready().some(x=>x.id===e.id&&x.here))return;cor16GoEvent(e.id,'free');};list.appendChild(b);
 }
 const elsewhere=ready.filter(x=>!x.here);
 if(elsewhere.length){const p=document.createElement('p');p.className='cor16-travel-note';p.textContent='지난 결정에 남은 후속: '+elsewhere.map(x=>x.name+' ('+COR62_NODES[x.node]?.name+')').join(' · ')+' · 본편 진행과 별개로 방문할 수 있습니다.';list.appendChild(p);}
};
const cor78PrevNarrative=eventNarrative;
eventNarrative=function(ev){
 let text=cor78PrevNarrative(ev);if(!state?.flags)return text;
 const f=state.flags;
 const add={
  P78A01:f.cor77ARescueNetwork?'길목 마부가 낡은 연락표를 꺼냈다. “여기 적힌 수레가 지금도 다니는지 알아보죠.”':f.cor77APayRecord?'마레나는 당신이 앞서 품삯을 조사했던 사실을 기억했다. “이번에는 실제로 받을 사람부터 기록해요.”':'앞선 국도 사건에 남은 미확인 항목이 여전히 적지 않다.',
  P78A02:f.cor78ASpareCart?'마레나는 빈 수레를 한 대 확보했다고 알렸지만 다른 날까지 무료로 빌릴 수 있다는 약속은 하지 않았다.':f.cor78AAccount?'그녀는 임금을 따로 적은 장부를 꺼내 보였다.':f.cor78ADrivers?'마부들이 합의한 운행 순서를 나디아에게 설명했다.':'마레나는 그날의 협의가 끝나지 않았다고 말했다.',
  P78B01:f.cor77BPayVerified?'도린은 당신과 이전에 대조한 지급 기록을 탁자에 놓았다.':'지난번 수로 공사 기록의 어떤 부분은 여전히 확인되지 않았다.',
  P78B02:f.cor78BDoubleEntryFixed?'도린에게서 고친 중복 청구 기록이 도착했다.':f.cor78BPartialPay?'확인된 날짜부터 지급하자는 합의 초안이 아린에게 전달됐다.':f.cor78BJointHearing?'인부와 담당자의 공동 확인 문서가 여관에 도착했다.':'수로 현장의 미지급 문제는 아직 끝나지 않았다.',
  P78C01:f.cor77CConsentFirst?'타스린은 당신이 앞서 생존자의 뜻을 먼저 묻자고 한 일을 기억했다.':'명단의 빈칸에 임의로 이름을 쓰지 않기로 했다.',
  P78C02:f.cor78CSealedLetter?'타스린이 봉한 편지가 마을에 돌아왔다는 소식이 있었다.':f.cor78CLocationFixed?'발급처를 확인한 종이 한 장이 수색대에 전해졌다.':f.cor78CFamilyBriefed?'가족에게 확인된 사실만 알리기로 한 약속이 남아 있었다.':'새 소식은 아직 확인되지 않았다.'
 };
 if(add[ev.id])text+='\n\n'+add[ev.id];
 if(['A210','A211','E011'].includes(ev.id)){
  if(f.cor78AWagesPaid)text+='\n\n마레나는 일부 임금을 돌려받은 마부가 다시 출발했다고 했다.';
  else if(f.cor78AMedicineDelivered)text+='\n\n나디아에게 필요한 약 상자가 따로 도착했다. 다른 마을 몫의 상자까지 도착했다고 하지는 않았다.';
  else if(f.cor78ATransparent)text+='\n\n마레나는 아직 운송하지 못한 약품의 수량을 공개 장부에 남겼다고 전했다.';
 }
 if(['B208','B004'].includes(ev.id)){
  if(f.cor78BGuestsPaid)text+='\n\n아린의 숙박객이 받지 못했던 품삯 일부를 받아 여관비를 갚았다는 편지가 놓였다.';
  else if(f.cor78BInnProtected)text+='\n\n아린은 자신의 동의 없이 보증인으로 적힌 항목을 수정하도록 요구했다.';
  else if(f.cor78BInnBoundaries)text+='\n\n아린은 도움을 준 사람들에게 감사하면서도 떠안을 수 없는 빚은 분명히 구분했다.';
 }
 if(['C208','C004'].includes(ev.id)){
  if(f.cor78CConsentRespected)text+='\n\n타스린은 가족에게 안부를 확인해 주었지만 당사자가 돌아오겠다는 약속을 대신하지 않았다.';
  else if(f.cor78CSearchUpdated)text+='\n\n수색대가 확인할 골짜기 한 곳이 더해졌다. 실종자의 생사까지 확정된 것은 아니었다.';
  else if(f.cor78CPracticalCare)text+='\n\n엘바는 기다리는 집의 장작이 떨어지지 않도록 이웃이 도왔다고 전했다.';
 }
 return text;
};
const cor78PrevConsequences=cor34Consequences;
cor34Consequences=function(){
 const old=cor78PrevConsequences();if(!state?.flags)return old;
 const f=state.flags,lines=[];
 const checks=[
 ['cor78AWagesPaid','마레나의 배상 장부를 통해 운송인 한 사람이 확인된 임금 일부를 지급받았다.'],
 ['cor78ARouteFair','나디아의 약방에서는 운행표와 다른 마을의 대기 차례를 함께 기록했다.'],
 ['cor78AMedicineDelivered','여분의 수레를 이용해 일부 약품을 약방에 먼저 전달했다.'],
 ['cor78ATransparent','약방은 도착하지 않은 물자를 약속대로 도착한 것처럼 기록하지 않았다.'],
 ['cor78BGuestsPaid','아린 여관의 일부 체불 임금이 지급되면서 숙박객이 스스로 묵은 값을 갚을 수 있었다.'],
 ['cor78BInnProtected','아린은 동의하지 않은 보증을 맡지 않고 계약을 다시 확인하도록 했다.'],
 ['cor78BAccurateNotice','여관에는 노동자와 수문 담당자 서명이 확인된 내용만 알렸다.'],
 ['cor78BInnBoundaries','아린은 여관이 감당할 수 있는 숙박 범위를 직접 정했다.'],
 ['cor78CConsentRespected','생존자의 의사를 먼저 확인하고 가족에게는 허락된 안부만 전했다.'],
 ['cor78CSearchUpdated','타스린의 확인 결과를 바탕으로 수색대에 확인해야 할 지점을 하나 보탰다.'],
 ['cor78CContactBoard','북방 가족들은 소문이 아닌 공식 소식을 들을 공동 연락 창구를 마련했다.'],
 ['cor78CPracticalCare','아직 돌아오지 않은 사람의 가족을 위해 엘바와 하루의 일손을 보탰다.']
 ];
 for(const [flag,line] of checks)if(f[flag])lines.push(line);
 const attempted=COR78_EPISODES.some(e=>f['cor78Done'+e.id]);
 if(!lines.length&&!attempted)return old;
 return old+'\n\n결정 이후 실제로 남은 일\n'+(lines.length?lines.join('\n'):'해결을 시도했지만 확정할 수 없는 일은 결과로 과장해 적지 않았다.');
};
window.__COR78_QA__=()=>({version:VERSION,events:EVENTS.length,offers:cor78Ready(),done:COR78_EPISODES.filter(e=>state?.flags?.['cor78Done'+e.id]).map(e=>e.id)});

/* COR v0.0.79 — 19 legacy main beats: record attempt and outcome separately.
   Optional follow-ups: no forced travel, no changes to original reward/dice/endings. */
const COR79_MAIN={
 A:['A201','A202','A203','A204','A206','A208','A210','A211','A212'],
 B:['B201','B202','B203','B206','B208'],
 C:['C201','C202','C204','C207','C208']
};
const COR79_IDS=Object.values(COR79_MAIN).flat();
for(const id of COR79_IDS){
 const ev=EVENT_MAP[id];if(!ev||ev.choices.length!==2)throw Error('COR79 main mismatch '+id);
 ev.choices.forEach((choice,i)=>{
  for(const kind of ['ok','no']){
   if(!choice[kind]&&kind==='no'&&choice.auto)continue;
   const old=choice[kind]||{},base='cor79Main'+id+'Choice'+(i+1);
   choice[kind]={...old,flags:{...(old.flags||{}),[base]:true,
    [base+(kind==='ok'?'Success':'Failed')]:true}};
  }
 });
}
const cor79Picked=(id,n,okOnly=false)=>!!state?.flags?.['cor79Main'+id+'Choice'+n+(okOnly?'Success':'')];
const COR79_STORIES=[
 {id:'P79A01',route:'A',after:'A203',place:'capital',title:'세 장의 사본, 하나의 도장',npcs:['marena','rian'],
 text:'하벨의 공방에서 나온 낡은 밀랍 조각과 우편 차고 장부가 같은 탁자에 놓였다. 서기관 리안은 둘을 맞대어 보다가 고개를 들었다. “같은 도장을 봤다고 해도 같은 사람을 본 건 아닙니다.” 마레나는 목걸이를 손바닥에 숨긴 채 창밖 수레를 바라보았다. 서류를 어디까지 확인할지, 누구에게 먼저 물을지 선택해야 한다.',
 choices:[
 {text:'기록이 미완성이어도 마레나와 확인 날짜를 약속한다',auto:true,result:'리안은 결론 대신 재검토 날짜를 적었다. 마레나는 없는 증거를 있다고 말하지 않아도 된다는 사실에 조금 안도했다.',ok:{flags:{cor79AReviewDate:true},relation:{marena:1}},next:'V100'},
 {text:'[목걸이의 사연] 라우트의 이름을 공개하기 전 마레나의 동의를 구한다',condition:'cor79MainA201Choice1Success',stat:'speech',diff:2,success:'마레나가 먼저 라우트의 이름을 읽었다. 리안은 본인의 설명과 문서 기록을 구분해 적었다.',fail:'마레나는 아직 준비되지 않았다고 답했다. 문서에는 미확인 사실만 남겼다.',ok:{flags:{cor79AMarenaConsent:true},relation:{marena:1}},no:{flags:{cor79AMarenaWait:true}},next:'V100'},
 {text:'[중복 번호] 두 장부가 같은 화물을 가리키는지 확인한다',condition:'cor79MainA201Choice2Success',stat:'knowledge',diff:3,success:'서로 다른 날짜에 같은 상자 번호가 쓰였다. 리안은 증거 사본을 따로 봉했다.',fail:'적힌 번호 중 하나가 지워져 어느 쪽이 원본인지 알 수 없다.',ok:{flags:{cor79ADuplicateCopied:true}},no:{flags:{cor79ADuplicatePending:true}},next:'V100'},
 {text:'[인장 장인] 하벨의 증언을 정식 조서에 첨부한다',condition:'cor79MainA203Choice1Success',stat:'knowledge',diff:2,success:'하벨의 진술에 날짜와 납품처가 적혔다. 누가 만들었는지 확인되지 않은 인장까지 진품이라고 할 수는 없었다.',fail:'하벨이 거래처의 이름을 확정하지 못했다.',ok:{flags:{cor79AHavelFiled:true}},no:{flags:{cor79AHavelUncertain:true}},next:'V100'},
 {text:'[창고의 위치] 목격 장소를 공개하기 전 운송인들의 안전을 확인한다',condition:'cor79MainA203Choice2Success',stat:'will',diff:2,success:'마레나는 창고 위치를 소문으로 팔지 않고 경비관에게 확인 절차를 요청했다.',fail:'창고 주변을 지킬 사람이 없었다. 위치를 함부로 퍼뜨리지 않았다.',ok:{flags:{cor79AWarehouseProtected:true}},no:{flags:{cor79AWarehouseNoGuard:true}},next:'V100'}]},
 {id:'P79A02',route:'A',after:'A208',place:'village',title:'약방 앞에서 뒤바뀐 순서',npcs:['marena','nadia'],
 text:'동쪽 약방의 이네스는 받지 못한 약병 대신 빈 진열표를 걸었다. 상단 마부 하나가 문턱에서 멈췄다. “지난번 길에서 제 말도 들어 주셨죠? 그게 장부에 남아 있습니까?” 마레나는 공급 계약과 환자의 처지를 나란히 적었다. 누구의 이름을 먼저 쓸지에 따라 다음 운송의 확인 절차가 달라진다.',
 choices:[
 {text:'이네스와 필요한 물품을 다시 세어 미확인 물량은 비워 둔다',auto:true,result:'도착한 수량과 아직 오지 않은 수량을 분리했다. 이네스는 종이 한 장이 약을 만들어 주지는 않는다고 덧붙였다.',ok:{flags:{cor79AStockTruth:true},relation:{marena:1}},next:'V100'},
 {text:'[라우트 수색] 확인된 행적만 관계자에게 전달한다',condition:'cor79MainA204Choice1Success',stat:'knowledge',diff:2,success:'동업자의 목걸이와 마지막 발송표가 함께 봉해졌다. 실종된 사람의 생사를 지어내지는 않았다.',fail:'서로 다른 목격담의 날짜가 맞지 않았다.',ok:{flags:{cor79ARautLeadSafe:true}},no:{flags:{cor79ARautLeadOpen:true}},next:'V100'},
 {text:'[약 공급 우선] 이네스와 기다리는 환자의 품목을 재확인한다',condition:'cor79MainA204Choice2Success',stat:'will',diff:2,success:'이네스가 급한 물품부터 재발주했다. 아직 갚지 못한 빚은 별도의 장부에 남았다.',fail:'필요한 물품의 수량이 아직 부족했다. 도착할 날짜를 약속하지 않았다.',ok:{flags:{cor79APatientsList:true}},no:{flags:{cor79APatientsPending:true}},next:'V100'},
 {text:'[마부 증언] 서명하지 않은 인수증에 이의를 남긴다',condition:'cor79MainA206Choice1Success',stat:'speech',diff:3,success:'마부는 자신의 목격 날짜를 직접 확인하고 서명했다. 다른 마부의 손해까지 대신 말하지는 않았다.',fail:'서류를 받아 줄 담당자가 자리를 비웠다.',ok:{flags:{cor79ADriverProtected:true}},no:{flags:{cor79ADriverPending:true}},next:'V100'},
 {text:'[계약 해지 조사] 곧바로 공급을 끊지 않는 조사 일정을 제시한다',condition:'cor79MainA208Choice1Success',stat:'knowledge',diff:3,success:'이네스와 마레나는 계약 심사일과 납품일을 따로 적었다. 갑자기 약이 끊기는 위험을 줄였다.',fail:'상단의 서류 사본을 아직 확보하지 못했다.',ok:{flags:{cor79AContractSchedule:true}},no:{flags:{cor79AContractStalled:true}},next:'V100'},
 {text:'[점진적 변경] 마부들의 다음 공급 차례를 공개한다',condition:'cor79MainA208Choice2Success',stat:'speech',diff:2,success:'납품이 하루에 몰리지 않도록 순서를 다시 정했다. 상단의 채무 문제가 해결된 것은 아니다.',fail:'두 마을의 요구가 엇갈려 임시 순서만 남았다.',ok:{flags:{cor79ARouteSchedule:true}},no:{flags:{cor79ARoutePending:true}},next:'V100'}]},
 {id:'P79A03',route:'A',after:'A211',place:'town',title:'서한을 받은 사람의 답장',npcs:['marena','bernt'],
 text:'연맹으로 보내는 서한의 끝에는 접수처와 발신인의 이름이 적힌다. 마레나는 당신에게 잉크병을 밀어 주었다. “이제 누구의 이름으로 답을 기다릴 건가요?” 정작 피해를 본 운송인들은 문서가 오가는 동안에도 일하고 있다. 답장을 받을 책임과 다음 거래의 책임은 같지 않다.',
 choices:[
 {text:'현지 교역소에 답장받을 날짜를 남긴다',auto:true,result:'수신인이 누구인지, 언제 다시 확인할지 적었다. 대답이 없으면 없었다고 기록할 수 있게 됐다.',ok:{flags:{cor79AReplyDate:true}},next:'V100'},
 {text:'[라우트의 이름] 실종자의 이름을 서한 사본에 보존한다',condition:'cor79MainA210Choice1Success',stat:'knowledge',diff:2,success:'마레나는 오래된 동업자의 이름을 읽고 조용히 서명했다.',fail:'한 사본의 이름 철자가 달랐다. 리안의 재확인이 필요했다.',ok:{flags:{cor79ARautRecordSent:true},relation:{marena:1}},no:{flags:{cor79ARautRecordPending:true}},next:'V100'},
 {text:'[공급 약속] 임시 허가의 종료 날짜를 함께 적는다',condition:'cor79MainA210Choice2Success',stat:'speech',diff:2,success:'베른트 측 기록에도 허가 만료일이 남았다. 마레나는 다음 물량을 무조건 보장한다고 말하지 않았다.',fail:'담당자는 아직 다음 기한을 확정하지 않았다.',ok:{flags:{cor79ASupplyTerm:true}},no:{flags:{cor79ASupplyTermPending:true}},next:'V100'},
 {text:'[기록소 접수] 공식 접수번호를 운송인에게 돌려준다',condition:'cor79MainA211Choice1Success',stat:'knowledge',diff:2,success:'사본 번호가 우편 차고에 붙었다. 이제 운송인도 진행 여부를 물을 근거가 생겼다.',fail:'접수 문서의 복제본이 늦어졌다.',ok:{flags:{cor79AGuildReceipt:true}},no:{flags:{cor79AGuildPending:true}},next:'V100'},
 {text:'[현지 증언] 피해 주민의 말을 서한에 덧붙인다',condition:'cor79MainA211Choice2Success',stat:'speech',diff:2,success:'주민이 직접 확인한 비용만 기록소에 전달했다. 마레나는 그들의 말을 대신 꾸미지 않았다.',fail:'증언을 공개하기 꺼리는 사람이 있었다.',ok:{flags:{cor79AWitnessDelivered:true}},no:{flags:{cor79AWitnessPrivacy:true}},next:'V100'}]},
 {id:'P79B01',route:'B',after:'B202',place:'capital',title:'세 열쇠의 보관인',npcs:['rian'],
 text:'리안이 저택에서 가져온 서류를 건조한 천 위에 펼친다. 관리인은 자신의 열쇠가 증거물로 압수되는 것을 걱정하고, 상단의 대리인은 복사본만 있으면 된다고 말한다. “열쇠가 문을 연다고 집의 역사를 소유하는 것은 아닙니다.” 리안은 증거 보관자와 당사자의 권리를 분리하려 한다.',
 choices:[
 {text:'원본은 보관인에게 맡기고 열람 기록을 함께 적는다',auto:true,result:'리안은 열람한 사람의 이름을 적었고, 열쇠를 가진 사람은 빈손으로 돌아가지 않았다.',ok:{flags:{cor79BDepositRule:true},relation:{rian:1}},next:'V100'},
 {text:'[세 사람의 권리] 누가 어떤 방을 이용했는지 대조한다',condition:'cor79MainB201Choice1Success',stat:'knowledge',diff:2,success:'관리인의 기억과 건물 도면이 서로 어긋나는 지점을 찾았다. 어느 한쪽 소유권을 즉시 확정하지 않았다.',fail:'권리 관계가 문서만으로 정리되지 않았다.',ok:{flags:{cor79BRoomsMapped:true}},no:{flags:{cor79BRoomsOpen:true}},next:'V100'},
 {text:'[날짜가 적힌 사본] 수로 계약의 조작 시점을 재검토한다',condition:'cor79MainB202Choice1Success',stat:'knowledge',diff:3,success:'리안은 원본과 필사본에서 날짜가 바뀐 줄을 표시했다. 법정에 제출할 준비가 됐다.',fail:'필체 차이는 찾았지만 누가 바꿨는지는 알 수 없었다.',ok:{flags:{cor79BDateVerified:true}},no:{flags:{cor79BDateOpen:true}},next:'V100'},
 {text:'[원본 보존] 보관실의 봉인 상태를 증언으로 남긴다',condition:'cor79MainB202Choice2Success',stat:'will',diff:2,success:'리안은 문서가 발견된 상태를 보존해 추후 감정에 도움이 되도록 했다.',fail:'저택의 관리권 분쟁으로 출입 허가는 늦어졌다.',ok:{flags:{cor79BArchiveIntact:true}},no:{flags:{cor79BArchiveDelayed:true}},next:'V100'}]},
 {id:'P79B02',route:'B',after:'B203',place:'road',title:'돌다리를 다시 건너는 사람들',npcs:['dorin'],
 text:'수로 돌다리 위로 장바구니를 든 주민들이 한 줄씩 건넌다. 도린은 닳은 못 하나를 물 위로 들어 보였다. “고친 적이 있다는 말과 안전하다는 말은 다릅니다.” 물속 기초를 본 당신의 기억이 있다면 보수할 위치를 좁힐 수 있고, 그렇지 않다면 주민들이 안전하게 건널 길부터 찾아야 한다.',
 choices:[
 {text:'안전 구간을 표시하고 다음 점검일을 정한다',auto:true,result:'돌다리 양옆에 통행 표시를 만들었다. 보수 공사 전체가 끝난 것은 아니었다.',ok:{flags:{cor79BBridgeSchedule:true},relation:{dorin:1}},next:'V100'},
 {text:'[기초 직접 조사] 문제 구간만 먼저 보강한다',condition:'cor79MainB203Choice1Success',stat:'agility',diff:2,success:'도린은 약해진 기초 한 곳에 임시 지지대를 설치했다. 주민 통행은 계속 감시하기로 했다.',fail:'물살이 거세 작업을 중단했다. 위험을 숨기지 않고 표지를 세웠다.',ok:{flags:{cor79BBridgeBraced:true}},no:{flags:{cor79BBridgeRiskMarked:true}},next:'V100'},
 {text:'[도린의 설명 보존] 주민 대표와 함께 공사 범위를 확인한다',condition:'cor79MainB203Choice2Success',stat:'speech',diff:2,success:'주민 대표가 도린이 정리한 설명에 서명했다. 불필요한 추가 공사는 뒤로 미뤘다.',fail:'주민들이 위험 구간을 아직 합의하지 못했다.',ok:{flags:{cor79BBridgeOpenMeeting:true}},no:{flags:{cor79BBridgeMeetingPending:true}},next:'V100'}]},
 {id:'P79B03',route:'B',after:'B206',place:'town',title:'심문실 밖의 기다리는 의자',npcs:['dorin','arin'],
 text:'발트하펜 회관의 좁은 복도에는 서류를 기다리는 사람들만 앉아 있다. 아린은 심문이 끝나도 숙박객의 임금이 당장 지급되는 것은 아니라며 빈 근무표를 펼쳤다. 도린은 자신이 확인할 수 있는 수문 기록과 확인할 수 없는 개인의 사정을 구분했다. 누구의 증언을 어떤 순서로 전달할 것인가.',
 choices:[
 {text:'아린의 근무표에 빠진 이름을 당사자와 직접 확인한다',auto:true,result:'아린이 누가 실제로 일했는지 다시 물었다. 확인되지 않은 칸에는 이름을 채우지 않았다.',ok:{flags:{cor79BWitnessList:true},relation:{arin:1}},next:'V100'},
 {text:'[심문에서 설명한 차이] 확인된 모순만 서류에 첨부한다',condition:'cor79MainB206Choice1Success',stat:'knowledge',diff:2,success:'도린이 수문 기록의 날짜와 심문록의 날짜를 연결했다. 심문관은 추가 제출을 허용했다.',fail:'증언 중 날짜를 기억하지 못하는 사람이 있었다.',ok:{flags:{cor79BProofToCourt:true}},no:{flags:{cor79BProofPending:true}},next:'V100'},
 {text:'[증언의 순서 존중] 아직 진술하지 못한 가족을 먼저 부른다',condition:'cor79MainB206Choice2Success',stat:'speech',diff:2,success:'심문관은 가족이 진술할 시간을 따로 배정했다. 그 말이 곧 승소를 보장하지는 않는다.',fail:'가족은 오늘 말할 준비가 되지 않았다.',ok:{flags:{cor79BFamilyTime:true}},no:{flags:{cor79BFamilyDeferred:true}},next:'V100'}]},
 {id:'P79C01',route:'C',after:'C202',place:'capital',title:'묘비 옆의 빈 줄',npcs:['rian'],
 text:'북쪽 초소에서 돌아온 기록이 왕도 문서실에 도착했다. 서기관은 묘비에 적힌 날짜와 초소의 보급 날짜 사이에 빈줄을 남겼다. “가족에게 설명할 내용과 조사 중인 내용은 별도여야 합니다.” 낡은 장부를 바로잡아도 누가 돌아올지는 알 수 없다.',
 choices:[
 {text:'아직 확인하지 못한 이름은 비워 두고 접수한다',auto:true,result:'문서에 공백이 남았다. 서기관은 모르는 것을 안다고 기록하지 않은 이유를 함께 남겼다.',ok:{flags:{cor79CBlankPreserved:true}},next:'V100'},
 {text:'[귀환자 증언] 라헤나의 진술 날짜를 정리한다',condition:'cor79MainC201Choice1Success',stat:'knowledge',diff:2,success:'증언마다 서로 다른 시각을 표기했다. 가족이 같은 날 세 곳에서 그를 봤다는 소문은 확인 자료에서 제외했다.',fail:'증언의 시간 순서를 확정할 수 없었다.',ok:{flags:{cor79CMiraStatement:true}},no:{flags:{cor79CMiraPending:true}},next:'V100'},
 {text:'[묘비 대조] 잘못 옮긴 보급일을 바로잡는다',condition:'cor79MainC202Choice1Success',stat:'knowledge',diff:3,success:'묘비의 사망 추정일과 실제 보급일을 별도 항목으로 적었다. 실종자를 사망자로 단정하지 않았다.',fail:'묘비 글자가 닳아 날짜 일부가 읽히지 않았다.',ok:{flags:{cor79CGraveDate:true}},no:{flags:{cor79CGraveOpen:true}},next:'V100'},
 {text:'[훼손 없는 기록] 묘비를 건드리지 않고 글과 간단한 약도로 상태를 설명한다',condition:'cor79MainC202Choice2Success',stat:'will',diff:2,success:'묘비의 상태를 목격자의 말과 함께 기록했다. 유족에게 무리한 재조사를 요구하지 않았다.',fail:'기록을 뒷받침할 사람이 부족했다.',ok:{flags:{cor79CNoDisturbance:true}},no:{flags:{cor79CWaitWitness:true}},next:'V100'}]},
 {id:'P79C02',route:'C',after:'C204',place:'road',title:'수레가 남긴 두 개의 길',npcs:['rowen','serin'],
 text:'북방 보급 수레의 바퀴는 눈 속에 서로 다른 자국을 남겼다. 타스린은 수색대를 재촉하는 대신 지도 위에 멈춘 지점을 적었다. 엘바는 현장에 오래 머무를 수 없는 가족들에게 돌아갈 길을 알려 주었다. 수색 기록과 안전한 귀환은 같은 일이 아니었다.',
 choices:[
 {text:'엘바와 돌아갈 사람의 이동 시간을 먼저 확인한다',auto:true,result:'현장 조사와 주민 귀환 일정을 나눴다. 돌아오지 못한 사람이 더 있다는 단정은 하지 않았다.',ok:{flags:{cor79CReturnPlan:true},relation:{serin:1}},next:'V100'},
 {text:'[바퀴 자국 추적] 추적한 갈림길에 새 표지를 세운다',condition:'cor79MainC204Choice1Success',stat:'agility',diff:2,success:'타스린이 다른 수색대도 알아볼 수 있도록 갈림길에 표식을 보탰다.',fail:'눈이 다시 내려 흔적이 지워졌다. 아직 확인되지 않은 방향은 지도에서 지웠다.',ok:{flags:{cor79CWheelTrace:true}},no:{flags:{cor79CTraceLost:true}},next:'V100'},
 {text:'[수레의 안전 표기] 표지한 위치를 보급대에 전달한다',condition:'cor79MainC204Choice2Success',stat:'speech',diff:2,success:'보급대가 파손된 수레를 다시 찾을 수 있도록 길을 표시했다. 실종자를 찾았다는 소식은 아니었다.',fail:'야간 이동이 불가능해 다음 보급 날짜로 미뤄졌다.',ok:{flags:{cor79CSupplyMarked:true}},no:{flags:{cor79CSupplyDelayed:true}},next:'V100'}]},
 {id:'P79C03',route:'C',after:'C207',place:'village',title:'그로엔이 고쳐 쓴 세 칸의 숫자',npcs:['rowen','serin'],
 text:'보급소의 그로엔은 옛날 장부 세 칸에 줄을 그었다. 첫째는 눈길에 소모한 식량, 둘째는 대피한 인원, 셋째는 아직 돌아오지 않은 사람의 몫이다. “모르는 숫자를 채우라면 잘못된 명단이 생깁니다.” 그로엔의 말을 듣고 간 당신이 무엇을 확인했는지에 따라 다음 보급소가 받을 정보가 달라진다.',
 choices:[
 {text:'그로엔과 식량 목록을 새로 정리하고 결손은 별도 표시한다',auto:true,result:'다음 보급대는 창고 안에 실제 남은 식량만 받아 적었다.',ok:{flags:{cor79CStoreCount:true}},next:'V100'},
 {text:'[우회로 진술] 그로엔이 택했던 이유를 기록한다',condition:'cor79MainC207Choice1Success',stat:'speech',diff:2,success:'그로엔은 당시 눈사태 소식을 누가 먼저 전했는지 설명했다. 우회로가 유일한 길이었다고 과장하지 않았다.',fail:'그로엔은 일부 순서를 여전히 기억하지 못했다.',ok:{flags:{cor79CDomaExplanation:true},relation:{rowen:1}},no:{flags:{cor79CDomaPending:true}},next:'V100'},
 {text:'[수정 장부 보존] 바뀐 숫자의 원본과 정정본을 보관한다',condition:'cor79MainC207Choice2Success',stat:'knowledge',diff:2,success:'기록 담당자는 변경 날짜를 따로 적었다. 숫자를 고친 사람을 처벌하기 위한 단정은 하지 않았다.',fail:'원본이 젖어 일부 칸은 복구되지 못했다.',ok:{flags:{cor79CRevisionFiled:true}},no:{flags:{cor79CRevisionOpen:true}},next:'V100'}]}
];
const COR79_DEST={A:{capital:'capital',village:'eastvillage',town:'easttown'},B:{capital:'capital',road:'southroad',town:'southtown'},C:{capital:'capital',road:'northroad',village:'northtown'}};
for(const story of COR79_STORIES){
 if(EVENT_MAP[story.id])throw Error('COR79 event collision '+story.id);
 const {route,after,place,npcs,...ev}=story;
 ev.choices.forEach(c=>{for(const kind of ['ok','no']){
  if(kind==='no'&&c.auto)continue;
  const effect=c[kind]||{};c[kind]={...effect,flags:{...(effect.flags||{}),['cor79Done'+ev.id]:true}};
 }});
 EVENTS.push(ev);EVENT_MAP[ev.id]=ev;EVENT_NPCS[ev.id]=npcs;
}
function cor79Offers(){
 if(!state?.flags||!state.route||state.event!=='V100'||state.pending||state.combat||state.days>=COR39_PACING.lastTurn)return [];
 const loc=cor60Ensure();return COR79_STORIES.filter(s=>s.route===state.route && !state.flags['cor79Done'+s.id] &&
  (state.flags['cor79Main'+s.after+'Choice1']||state.flags['cor79Main'+s.after+'Choice2']))
  .map(s=>({...s,node:COR79_DEST[s.route]?.[s.place],here:loc===COR79_DEST[s.route]?.[s.place]}));
}
const cor79OldHub=cor16RenderHub;
cor16RenderHub=function(list){
 cor79OldHub(list);if(!state?.route||state.event!=='V100'||state.pending||state.combat)return;
 const all=cor79Offers();if(!all.length)return;
 for(const e of all.filter(x=>x.here)){
  const b=document.createElement('button');b.type='button';b.className='choice cor16-hub-choice cor79-echo';
  const name=document.createElement('b'),desc=document.createElement('span');name.textContent=e.title;desc.textContent='앞선 결정이 실제 해결 방법을 바꿉니다 · 선택 사항';
  b.append(name,desc);b.onclick=()=>{if(!requireFresh()||!cor79Offers().some(x=>x.id===e.id&&x.here))return;cor16GoEvent(e.id,'free')};list.appendChild(b);
 }
 const elsewhere=all.filter(x=>!x.here);
 if(elsewhere.length){const note=document.createElement('p');note.className='cor16-travel-note';
  note.textContent='과거 결정의 후속을 찾아볼 장소: '+elsewhere.map(e=>e.title+' ('+(COR62_NODES[e.node]?.name||e.node)+')').join(' · ');list.appendChild(note);}
};
/* All 19 beats are consumed at least once by real future narrative, even if the
   player declines optional encounters. Success/failed differ from mere attempt. */
const COR79_REACTIONS={
 A203:[['A201',1,'마레나는 예전에 목걸이에 관해 질문했던 당신을 기억했다. “지금은 그 사람의 이름을 말할 수 있을 것 같아요.”'],['A201',2,'마레나는 같은 운송 번호를 찾으려던 당신에게 폐기된 영수증을 조심스레 내밀었다.']],
 A204:[['A202',1,'마레나는 약을 기다리는 사람들과 끝까지 함께 가겠다는 당신의 약속을 떠올렸다.'],['A202',2,'마레나는 당신이 동행할 사람들에게 위험과 품삯을 먼저 알렸던 일을 떠올렸다.']],
 A209:[['A203',1,'하벨은 전에 확인했던 인장 홈의 모양을 다시 설명했다.'],['A203',2,'창고로 향하던 수레의 표식이 검문소 옆에서 다시 보였다.']],
 A207:[['A206',1,'마부는 물소리에 말이 묻혔다는 자신의 증언을 당신이 별도 장부에 남겨 둔 일을 기억했다.'],['A206',2,'마레나는 당신이 다음 날 어디부터 확인할지 물었을 때 강변 통행소를 짚었던 일을 떠올렸다.']],
 A210:[['A204',1,'마레나는 라우트의 행방을 확인할 단서를 조심스럽게 펼쳤다.'],['A204',2,'이네스는 실종 조사보다 당장의 약품을 먼저 선택했던 사정을 기억했다.'],['A208',1,'이네스는 계약 해지를 위한 증거 수집 날짜를 확인해 달라고 했다.'],['A208',2,'운송인들은 약방 문에 요금표를 붙인 일을 기억했다. 공급은 유지하자는 당신의 의견을 다시 물었다.']],
 A212:[['A210',1,'마레나는 라우트의 이름을 되살리기로 했던 일을 조용히 떠올렸다.'],['A210',2,'마레나는 임시 허가가 영구적인 공급 보장이 아니라는 점을 알고 있었다.'],['A211',1,'연맹 기록소에 서한을 제출하려던 선택이 교역소의 다음 절차를 바꿨다.'],['A211',2,'당신이 만난 피해 주민들은 자기 사정을 서류보다 먼저 들어 준 일을 기억했다.']],
 B202:[['B201',1,'리안은 세 사람의 권리를 나눠 들었던 기록을 펼쳤다.'],['B201',2,'관리인은 자신의 열쇠를 빼앗지 않았던 당신에게 보관실 문을 열어 주었다.']],
 B204:[['B203',1,'도린은 돌다리 기초를 함께 확인했던 자리부터 설명했다.'],['B203',2,'도린은 위험한 물속으로 들어가지 않고 메모를 남긴 당신의 판단을 존중했다.']],
 B206:[['B202',1,'리안이 의문스러운 날짜를 베낀 사본을 심문관에게 보냈다.'],['B202',2,'리안은 원본 보관 경위를 먼저 설명해야 한다고 일렀다.']],
 B208:[['B206',1,'심문관은 현장 기록과 문서의 차이를 설명한 당신의 말을 참고했다.'],['B206',2,'심문관은 당신이 다른 증인에게 발언 순서를 양보한 일을 기억했다.']],
 C202:[['C201',1,'라헤나는 귀환자 세 사람의 증언을 구분해 두었던 당신의 기록을 다시 살폈다.'],['C201',2,'라헤나는 조사 날짜를 약속하고 떠난 당신을 기다렸다고 말했다.']],
 C205:[['C202',1,'묘비와 보급 날짜 사이의 어긋남이 타스린의 기록에 표시됐다.'],['C202',2,'초소 사람들은 묘비를 훼손하지 않고 기록한 방법을 기억했다.'],['C204',1,'수레의 바퀴 자국을 따라갔던 흔적이 다시 지도 위에 그려졌다.'],['C204',2,'수레의 위치를 기록하고 안전하게 돌아온 선택이 보급대에 전달됐다.']],
 C208:[['C207',1,'그로엔은 우회로를 택한 사정을 먼저 들어 줬던 일을 기억하고 설명을 보탰다.'],['C207',2,'그로엔은 고친 장부를 훼손하지 않도록 보관했던 일을 떠올렸다.']]
};
const COR79_FAILED_REACTIONS={
 A201:['마레나는 목걸이에 관해 아직 말할 준비가 되지 않았다고 했다. 이름을 확인했다고 적을 수는 없었다.','운송 번호 일부가 지워져 중복 여부를 확정하지 못했다.'],
 A203:['하벨은 새 인장 홈의 제작자를 특정하지 못했다. 그의 추측은 증언과 구별해 두었다.','창고로 향하는 사람을 놓쳤다. 누구의 수레였는지는 아직 알 수 없었다.'],
 A206:['마부의 말이 중간에 끊겨 사건의 순서는 아직 확인하지 못했다. 그의 말을 거짓으로 단정하지도 않았다.','젖은 장부를 지켰지만 빠진 항목까지 복구한 것은 아니었다.'],
 A208:['계약을 깨기 위한 증거는 아직 불완전했다. 이네스는 다음 자료를 기다렸다.','조금씩 공급을 바꾸자는 의견만으로 실제 운송 일정이 확정되지는 않았다.'],
 A211:['서한은 접수 전 확인을 요구받았다. 기록소가 정식으로 받아들인 것은 아니었다.','주민을 만났으나 그들이 모두 공개 증언에 동의한 것은 아니었다.'],
 B201:['세 사람의 권리를 비교했지만 문서와 증언이 완전히 맞지는 않았다.','관리인은 서류만으로는 자신의 권리를 증명할 수 없다고 말했다.'],
 B202:['장부의 날짜를 베끼려 했으나 일부가 빠져 있었다. 변조 시기는 확인되지 않았다.','원본을 보존해도 장부의 뜻까지 즉시 밝혀지는 것은 아니었다.'],
 B203:['물속 기초 조사는 물살 때문에 충분히 끝내지 못했다. 안전하다고 말할 근거가 없었다.','도린의 설명을 받아 적었지만 실제 보수 전까지 위험 표시는 남겨 두었다.'],
 B206:['심문에서 모순을 설명하려 했지만 모든 날짜가 일치하지 않았다. 확정된 증거로 삼지는 않았다.','다른 증인에게 자리를 양보했으나 그가 준비되지 않아 심문은 다음 날로 미뤄졌다.'],
 C201:['귀환자의 증언은 시간 순서가 맞지 않았다. 라헤나는 모르는 부분을 남겼다.','다음 조사 날짜를 약속했지만 모든 귀환자가 참석한다고 단정할 수는 없었다.'],
 C202:['묘비 글자가 닳아 보급 기록과 날짜를 확정하지 못했다.','묘비를 건드리지 않았지만 기록만으로 사망 시점을 입증할 수 없었다.'],
 C204:['눈이 흔적을 덮어 수레의 갈림길을 확인하지 못했다.','수레의 위치는 표시했지만 누가 어디로 갔는지는 알 수 없었다.'],
 C207:['그로엔의 진술만으로 우회로 선택의 이유를 완전히 밝히지 못했다.','고친 장부를 보존했지만 수정된 숫자가 모두 정확하다는 뜻은 아니었다.']
};
const cor79OldNarrative=eventNarrative;
eventNarrative=function(ev){
 let text=cor79OldNarrative(ev);if(!state?.flags)return text;
 const fragments=[];
 for(const [id,n,line] of COR79_REACTIONS[ev.id]||[]){
  if(cor79Picked(id,n,true))fragments.push(line);
  else if(cor79Picked(id,n)){
   const uncertain=COR79_FAILED_REACTIONS[id]?.[n-1];if(uncertain)fragments.push(uncertain);
  }
 }
 const f=state.flags;
 if(ev.id==='A211'){
  if(f.cor79ADriverProtected)fragments.push('마레나는 마부의 인수증에 남겨 둔 이의신청 번호를 확인했다.');
  if(f.cor79AContractSchedule)fragments.push('이네스가 공급을 멈추지 않으며 계약 심사를 기다릴 수 있도록 날짜가 적혀 있었다.');
  if(f.cor79ARouteSchedule)fragments.push('운송인들은 마을별 납품 순서를 더 자세히 적어 두었다.');
 }
 if(ev.id==='B207'){
  if(f.cor79BDateVerified)fragments.push('리안이 다시 확인한 날짜 사본이 증인 목록에 함께 들어갔다.');
  if(f.cor79BBridgeBraced)fragments.push('도린은 임시 보강한 다리 기초와 아직 남은 위험을 구별해 설명했다.');
 }
 if(ev.id==='C208'){
  if(f.cor79CMiraStatement)fragments.push('라헤나의 진술을 받은 날짜가 따로 표시됐다.');
  if(f.cor79CWheelTrace)fragments.push('수색대는 눈 속 갈림길에 남긴 흔적을 다음 교대에 전달했다.');
  if(f.cor79CDomaExplanation)fragments.push('그로엔이 다시 설명한 우회로의 사정을 보급 기록에 보탰다.');
 }
 if(ev.id==='E012'){
  if(cor79Picked('A212',1))fragments.push('마레나는 당신이 남긴 약속을 한 번 더 읽고, 끝내 지키지 못한 항목에도 표시를 남겼다.');
  else if(cor79Picked('A212',2))fragments.push('마레나는 당신이 다른 삶으로 떠나려는 뜻을 존중했다. 돌아올 것을 강요하지 않았다.');
 }
 if(ev.id==='B004'){
  if(cor79Picked('B208',1))fragments.push('아린은 당신이 누가 계속 살아갈 수 있을지 먼저 묻던 일을 기억했다.');
  else if(cor79Picked('B208',2))fragments.push('도린과 엘스의 서로 다른 의견이 마지막 서류에 함께 실렸다.');
 }
 if(ev.id==='C004'){
  if(cor79Picked('C208',1))fragments.push('수색대가 생존자의 이름을 다시 대조하는 절차를 남겼다.');
  else if(cor79Picked('C208',2))fragments.push('엘바와 라르크는 대피 행렬이 다 지난 뒤에야 요새 문을 닫았다.');
 }
 return fragments.length?text+'\n\n'+fragments.join('\n\n'):text;
};
const cor79OldLifeRecord=cor34Consequences;
cor34Consequences=function(){
 const base=cor79OldLifeRecord();if(!state?.flags)return base;
 const f=state.flags,lines=[];
 const effects=[
 ['cor79AMarenaConsent','마레나는 라우트의 사연을 자기 의사로 말했고, 당신은 그 설명과 증거를 구분해 기록했다.'],
 ['cor79ADuplicateCopied','약상자 중복 번호의 사본을 따로 보존했다.'],
 ['cor79ADriverProtected','한 마부는 자신이 서명하지 않은 인수증에 정식으로 이의를 남겼다.'],
 ['cor79AContractSchedule','약방 계약의 심사를 공급 중단과 별도 일정으로 진행하도록 했다.'],
 ['cor79ARouteSchedule','약방의 여러 납품 차례를 공개 목록으로 남겼다.'],
 ['cor79ARautRecordSent','연맹행 서한에 라우트의 이름을 보존했다.'],
 ['cor79ASupplyTerm','임시 공급 허가의 만료 시점을 함께 확인했다.'],
 ['cor79AGuildReceipt','연맹 기록소의 접수번호를 운송인에게 돌려주었다.'],
 ['cor79AWitnessDelivered','황금 들판 주민들의 직접 증언을 서한에 보탰다.'],
 ['cor79BRoomsMapped','저택을 둘러싼 권리의 차이를 도면과 함께 확인했다.'],
 ['cor79BDateVerified','리안과 함께 조작이 의심되는 수로 계약 날짜를 대조했다.'],
 ['cor79BArchiveIntact','저택 문서의 발견 당시 상태가 훼손되지 않도록 보관했다.'],
 ['cor79BBridgeBraced','도린과 돌다리의 약한 기초 한 곳을 임시로 보강했다.'],
 ['cor79BBridgeOpenMeeting','도린의 설명을 주민 대표와 함께 검토했다.'],
 ['cor79BProofToCourt','심문관에게 현장 기록과 서류의 차이를 추가로 제출했다.'],
 ['cor79BFamilyTime','발트하펜의 가족 증인에게 자기 말로 설명할 시간을 남겼다.'],
 ['cor79CMiraStatement','라헤나와 귀환자의 진술 날짜를 분리하여 기록했다.'],
 ['cor79CGraveDate','묘비와 보급 기록의 날짜를 혼동하지 않도록 바로잡았다.'],
 ['cor79CNoDisturbance','묘비를 훼손하지 않고 조사 사유를 남겼다.'],
 ['cor79CWheelTrace','북방 수레의 바퀴 흔적을 지도에 남겨 수색대에 전했다.'],
 ['cor79CSupplyMarked','북방 파손 수레의 위치를 보급대가 다시 찾도록 기록했다.'],
 ['cor79CDomaExplanation','그로엔이 우회로를 택한 이유를 본인의 말로 남겼다.'],
 ['cor79CRevisionFiled','보급 장부의 원본과 정정본을 함께 보관했다.']
 ];
 for(const [k,line] of effects)if(f[k])lines.push(line);
 if(!lines.length)return base;
 return base+'\n\n길 위의 선택이 남긴 작은 기록\n'+lines.join('\n');
};
window.__COR79_QA__=()=>({version:VERSION,events:EVENTS.length,main:COR79_IDS,registered:COR79_STORIES.map(s=>s.id),offers:cor79Offers().map(e=>({id:e.id,here:e.here,node:e.node})),flags:Object.keys(state?.flags||{}).filter(k=>k.startsWith('cor79'))});


/* COR v0.0.110 — three original COR-only multi-day story arcs.
   Approved canon is an unaltered backdrop. No unfinished novel ideas/IF nodes have been imported.
   Each arc is optional, one-shot per life, choice branching into three local epilogues. */
const COR110_STORIES={"scenes":[{"id":"Q110A01","title":"장날을 하루 앞두고","region":"황금 들판 · 길목의 장날","type":"COR 작품 전용 서브스토리","text":"황금 들판의 작은 장터에 사람들이 모였다. 지난번 비로 바닥이 패인 길목에 수레가 두 대나 멈춰 있다. 수선공 한결은 장을 옮겨야 한다고 주장하고, 천막 상인들은 지금 자리를 떠나면 하루 품삯을 잃는다고 맞선다. 누구도 거창한 정치 문제를 꺼내지 않는다. 내일 장사가 열릴 수 있는지가 먼저였다.","choices":[{"text":"길의 위험을 먼저 확인한다","stat":"knowledge","diff":2,"success":"수레 바퀴가 빠진 자리는 배수로가 막힌 구간이라는 점을 확인한다.","fail":"확실한 결론을 얻지는 못했지만, 확인되지 않은 내용은 기록에 그대로 남겼다.","ok":{"flags":{"cor110_a_roadSurvey":true}},"next":"Q110A02"},{"text":"사람들의 영업 손실부터 듣는다","auto":true,"result":"천막 상인과 농부가 손해 보는 지점이 서로 다르다는 걸 알게 되었다.","ok":{"flags":{"cor110_a_listened":true}},"next":"Q110A02"}]},{"id":"Q110A02","title":"바퀴 자국 두 줄","region":"황금 들판 · 길목의 장날","type":"COR 작품 전용 서브스토리","text":"한결은 젖은 흙에 막대기를 그어 수레가 지나갈 폭을 표시한다. 맞은편에는 노점상 연오가 저울과 자루를 옮길 경로를 표시했다. 같은 길을 두고 한 사람은 수리를, 다른 사람은 장사가 끊기지 않을 우회로를 보고 있었다.","choices":[{"text":"수리 구간과 보행자 길을 구분해 그린다","stat":"knowledge","diff":2,"success":"지도에 사람과 수레가 각각 지나갈 자리를 나눠 표시했다.","fail":"확실한 결론을 얻지는 못했지만, 확인되지 않은 내용은 기록에 그대로 남겼다.","ok":{"flags":{"cor110_a_map":true}},"next":"Q110A03"},{"text":"장터 상인들과 좁은 길을 직접 걸어본다","auto":true,"result":"노점이 어느 지점에서 서로 부딪히는지 직접 확인했다.","ok":{"flags":{"cor110_a_walk":true}},"next":"Q110A03"}]},{"id":"Q110A03","title":"장정 한 명의 손목","region":"황금 들판 · 길목의 장날","type":"COR 작품 전용 서브스토리","text":"수레를 혼자 밀어내던 짐꾼이 손목을 붙든다. 한결은 일을 멈추라 하고, 연오는 장이 늦게 열리면 누군가 오늘 저녁을 굶는다고 말한다. 두 사람의 판단은 달라도 다친 사람에게 다시 짐을 들게 할 수 없다는 데에는 동의한다.","choices":[{"text":"짐을 나눠 싣고 지원 인력을 찾는다","stat":"speech","diff":2,"success":"힘을 합쳐 짐을 나누자 다친 짐꾼은 일을 쉬게 됐다.","fail":"확실한 결론을 얻지는 못했지만, 확인되지 않은 내용은 기록에 그대로 남겼다.","ok":{"flags":{"cor110_a_people":true}},"next":"Q110A04"},{"text":"우선 장정을 쉬게 하고 남은 일을 다시 계산한다","auto":true,"result":"장정이 손목을 감는 동안 작업량을 다시 나눠 적었다.","ok":{"flags":{"cor110_a_rest":true}},"next":"Q110A04"}]},{"id":"Q110A04","title":"빈 매대의 값","region":"황금 들판 · 길목의 장날","type":"COR 작품 전용 서브스토리","text":"연오가 장터 한쪽의 빈 매대를 가리킨다. 주인은 멀리서 오는 행상이라 하루만 매대를 쓰기로 했었다. 장날을 연기하면 이 약속부터 깨진다. 수선공 한결은 낡은 판자 몇 장으로 임시 발판을 만들 수 있지만 재료가 넉넉하지 않다고 덧붙인다.","choices":[{"text":"상인들의 순서를 다시 기록한다","stat":"knowledge","diff":2,"success":"한 번만 온 행상과 오래 머무는 상인을 구분하자 혼선이 줄었다.","fail":"확실한 결론을 얻지는 못했지만, 확인되지 않은 내용은 기록에 그대로 남겼다.","ok":{"flags":{"cor110_a_order":true}},"next":"Q110A05"},{"text":"임시 발판을 쓸 구역을 주민들과 합의한다","auto":true,"result":"누구도 새 발판을 혼자 차지하지 않기로 했다.","ok":{"flags":{"cor110_a_bridge":true}},"next":"Q110A05"}]},{"id":"Q110A05","title":"일정표에 없는 사람","region":"황금 들판 · 길목의 장날","type":"COR 작품 전용 서브스토리","text":"마을 회의에는 상점 주인과 운송인만 앉아 있었다. 한결이 밖에 기다리던 노인과 물동이를 든 주민을 부른다. “우리가 편하게 장을 보게 하자고 하는 일이면 길을 걸을 사람에게도 물어봐야죠.” 회의록에는 상인들이 예상하지 못한 작은 요청이 두 가지 더 적혔다.","choices":[{"text":"주민의 요청을 회의록에 추가한다","auto":true,"result":"회의록은 길을 실제로 쓰는 사람들의 말까지 담았다.","ok":{"flags":{"cor110_a_residents":true}},"next":"Q110A06"},{"text":"경비·수선공의 안전 판단을 따로 적는다","auto":true,"result":"운송상의 편의보다 안전 판단을 별도 항목에 올렸다.","ok":{"flags":{"cor110_a_safety":true}},"next":"Q110A06"}]},{"id":"Q110A06","title":"세 개의 장날","region":"황금 들판 · 길목의 장날","type":"COR 작품 전용 서브스토리","text":"결정을 미룰 시간은 많지 않다. 내일 장날을 그대로 열되 차로를 좁히는 방법, 장날을 하루 늦추고 바닥부터 고치는 방법, 장터를 작은 구역으로 나누어 여는 방법이 남아 있다. 어느 쪽도 모두의 손실을 없애지는 못한다.","choices":[{"text":"운송 통로를 한쪽으로 모아 예정대로 장을 연다","auto":true,"result":"연오는 상인들에게 임시 이동표를 나눠 주고 한결은 수레 길에 줄을 친다.","ok":{"flags":{"cor110_a_outcome":"lane"}},"next":"Q110A07"},{"text":"장날을 미루고 위험 구간을 먼저 고친다","auto":true,"result":"한결은 수리에 필요한 판자 수를 적고 연오는 손해를 볼 행상에게 소식을 보낸다.","ok":{"flags":{"cor110_a_outcome":"repair"}},"next":"Q110A08"},{"text":"작은 장터 세 곳으로 분산해 연다","auto":true,"result":"상인들은 사람과 수레를 나눠 배치하기로 한다.","ok":{"flags":{"cor110_a_outcome":"split"}},"next":"Q110A09"}]},{"id":"Q110A07","title":"한 줄로 지나간 수레","region":"황금 들판 · 길목의 장날","type":"COR 작품 전용 서브스토리","text":"아침 장터에서는 마차가 한 대씩 지나갔다. 장은 예정대로 열렸지만 줄이 길어졌다. 연오는 먼 길의 행상에게 먼저 매대를 내줬고, 한결은 수리하려던 길을 다음 주까지 막아 두었다. 당신의 선택은 시간을 아낀 대신 기다리는 사람을 만들었다.","choices":[{"text":"장터가 끝난 뒤 도로 수리 담당에게 기록을 남긴다","auto":true,"result":"사람들은 오늘 일을 임시방편으로 남겨 두지 않았다.","ok":{"flags":{"cor110_a_done":"lane"}},"next":"@side"}]},{"id":"Q110A08","title":"장터가 열리지 않은 아침","region":"황금 들판 · 길목의 장날","type":"COR 작품 전용 서브스토리","text":"장터가 하루 늦춰졌다. 일부 행상은 불평했고 한 가족은 그날의 장사를 놓쳤다. 그러나 새 판자가 깔린 길을 따라 처음으로 손수레를 밀어본 노인은 “이제 혼자서도 다니겠구나”라고 말했다. 연오는 손해를 기록했고, 한결은 수리가 끝났음을 확인했다.","choices":[{"text":"연기된 장날의 보완 일정에 서명한다","auto":true,"result":"손해를 보았던 행상들에게도 새 장날을 알렸다.","ok":{"flags":{"cor110_a_done":"repair"}},"next":"@side"}]},{"id":"Q110A09","title":"다른 곳에서 만난 장터","region":"황금 들판 · 길목의 장날","type":"COR 작품 전용 서브스토리","text":"매대는 세 곳으로 흩어졌다. 처음 온 손님은 가게를 찾느라 헤맸지만 길이 막히는 일은 줄었다. 연오는 안내판에 오래된 상호와 새 가게 이름을 함께 적었다. 한결은 임시 발판을 모아 다음 수리에 쓸 자재를 남겼다.","choices":[{"text":"세 구역을 잇는 안내표를 남긴다","auto":true,"result":"흩어진 장터도 서로 길을 잃지 않게 되었다.","ok":{"flags":{"cor110_a_done":"split"}},"next":"@side"}]},{"id":"Q110B01","title":"교대 장부의 끝줄","region":"발트하펜 · 평상시 수로 관리","type":"COR 작품 전용 서브스토리","text":"발트하펜의 작은 수로관리소. 밤 교대장부에는 마지막 순찰자의 이름이 빠져 있다. 기술자 이본은 낡은 수문을 손보는 일이 급하다고 하고, 하역인 네르는 짐을 실은 배를 계속 묶어 둘 수 없다고 한다. 물이 넘치는 재난은 아니다. 오늘은 누가 어느 시간에 일을 맡을지가 문제다.","choices":[{"text":"마지막 교대자의 작업 기록을 확인한다","stat":"knowledge","diff":2,"success":"이름은 빠졌지만 사용한 도구와 시간은 남아 있었다.","fail":"확실한 결론을 얻지는 못했지만, 확인되지 않은 내용은 기록에 그대로 남겼다.","ok":{"flags":{"cor110_b_ledger":true}},"next":"Q110B02"},{"text":"이본과 네르의 이야기를 따로 듣는다","auto":true,"result":"서로 다른 불편이 한 장부에 겹쳐 있는 걸 알았다.","ok":{"flags":{"cor110_b_voices":true}},"next":"Q110B02"}]},{"id":"Q110B02","title":"걸리지 않는 빗장","region":"발트하펜 · 평상시 수로 관리","type":"COR 작품 전용 서브스토리","text":"수문 옆의 작은 보조 빗장이 끝까지 내려가지 않는다. 이본은 물길을 끊지 않아도 수리할 수 있을지 시험 중이다. 네르는 보통보다 무거운 화물을 싣고 들어오는 배가 오늘 늦게 도착한다고 알려 준다.","choices":[{"text":"하중과 빗장 상태를 먼저 점검한다","stat":"knowledge","diff":2,"success":"빗장을 무리하게 내리면 걸쇠가 손상될 위험이 확인됐다.","fail":"확실한 결론을 얻지는 못했지만, 확인되지 않은 내용은 기록에 그대로 남겼다.","ok":{"flags":{"cor110_b_risk":true}},"next":"Q110B03"},{"text":"배의 도착 시간을 재확인한다","auto":true,"result":"늦게 도착하는 배를 위해 임시 정박구역이 필요하다는 점을 알았다.","ok":{"flags":{"cor110_b_ship":true}},"next":"Q110B03"}]},{"id":"Q110B03","title":"쇠못을 세는 장인","region":"발트하펜 · 평상시 수로 관리","type":"COR 작품 전용 서브스토리","text":"이본은 수리 재료를 다시 센다. 세 도시에서 물건이 왔다고 하여 모두 같은 규격은 아니었다. 구멍이 맞지 않는 쇠못을 억지로 박으면 당장은 괜찮아 보여도 다음 교대가 곤란해진다. 젊은 견습생은 다른 도시 기술자의 의견도 듣자고 제안한다.","choices":[{"text":"규격이 맞는 재료만 분리한다","stat":"knowledge","diff":2,"success":"쓰면 안 되는 못이 제외되고 실제 수리 가능 분량이 드러났다.","fail":"확실한 결론을 얻지는 못했지만, 확인되지 않은 내용은 기록에 그대로 남겼다.","ok":{"flags":{"cor110_b_material":true}},"next":"Q110B04"},{"text":"인근 작업소에 교환 가능한 부품을 묻는다","auto":true,"result":"다른 작업소가 동일한 규격의 부품을 보관하고 있었다.","ok":{"flags":{"cor110_b_exchange":true}},"next":"Q110B04"}]},{"id":"Q110B04","title":"항구의 빈자리","region":"발트하펜 · 평상시 수로 관리","type":"COR 작품 전용 서브스토리","text":"네르는 가장자리의 빈 선석을 가리킨다. 배를 잠시 그곳에 대면 하역 인부는 먼 거리를 걸어야 하고, 수문 쪽 작업자는 더 안전하게 일할 수 있다. 누구도 부두 전체를 독단적으로 닫을 권한은 없다. 작은 운영 변경에도 담당자들의 동의가 필요하다.","choices":[{"text":"하역 동선과 수리 구역을 나누어 표시한다","stat":"agility","diff":2,"success":"작업자와 행인의 길이 겹치지 않게 표시했다.","fail":"확실한 결론을 얻지는 못했지만, 확인되지 않은 내용은 기록에 그대로 남겼다.","ok":{"flags":{"cor110_b_route":true}},"next":"Q110B05"},{"text":"교대조의 의견을 기록해 관리소에 제출한다","auto":true,"result":"이본은 작업자가 동의한 범위부터 수리하겠다고 말했다.","ok":{"flags":{"cor110_b_workers":true}},"next":"Q110B05"}]},{"id":"Q110B05","title":"물을 보는 사람들","region":"발트하펜 · 평상시 수로 관리","type":"COR 작품 전용 서브스토리","text":"수로변에는 작은 상점과 주거지가 이어져 있었다. 배를 빨리 통과시키라는 목소리와 밤 작업의 소음을 줄여 달라는 목소리가 함께 들린다. 네르는 “수문은 우리 것만이 아니에요”라고 말한다. 이본도 마찬가지로 고개를 끄덕였다.","choices":[{"text":"작업 공지를 주민에게 먼저 전달한다","auto":true,"result":"주민들이 언제 통행이 달라지는지 확인했다.","ok":{"flags":{"cor110_b_notice":true}},"next":"Q110B06"},{"text":"반대 의견을 회의록에 빠짐없이 적는다","auto":true,"result":"상인과 주민의 손실이 한쪽 주장만으로 지워지지 않게 됐다.","ok":{"flags":{"cor110_b_assembly":true}},"next":"Q110B06"}]},{"id":"Q110B06","title":"물길의 세 시간표","region":"발트하펜 · 평상시 수로 관리","type":"COR 작품 전용 서브스토리","text":"관리소는 법적 소유권을 바꾸지 않는 범위에서 세 방안을 검토한다. 작업자 안전을 위해 일부 시간 수로를 닫는 방식, 운송을 유지하면서 교대로 수리하는 방식, 인근 작업소에 부품을 먼저 조달해 수리를 늦추는 방식이다. 어느 쪽도 비용이 들지 않는 선택은 아니다.","choices":[{"text":"안전을 우선해 짧은 시간의 통행 제한을 요청한다","auto":true,"result":"수리공과 운송인은 제한 시간과 책임자를 적어 확인했다.","ok":{"flags":{"cor110_b_outcome":"safety"}},"next":"Q110B07"},{"text":"교대 수리로 운송을 이어 간다","auto":true,"result":"교대조가 늘었지만 일부 짐은 예정된 시간에 움직일 수 있었다.","ok":{"flags":{"cor110_b_outcome":"shift"}},"next":"Q110B08"},{"text":"부품을 확보한 뒤 다시 일정을 잡는다","auto":true,"result":"조달 시간이 늘어나는 대신 불확실한 수리는 피하기로 했다.","ok":{"flags":{"cor110_b_outcome":"supply"}},"next":"Q110B09"}]},{"id":"Q110B07","title":"잠시 멈춘 물길","region":"발트하펜 · 평상시 수로 관리","type":"COR 작품 전용 서브스토리","text":"약속된 시간에 수문이 닫혔다. 배 한 척의 선장은 불만을 말했지만, 하역인들은 정박 공간을 함께 비워 주었다. 이본은 마지막 빗장을 두 번 점검했고 문제를 발견한 견습생의 이름도 기록했다. 시간 손실은 남았지만 다친 사람은 없었다.","choices":[{"text":"점검 결과를 다음 교대조에 넘긴다","auto":true,"result":"같은 조치가 필요할 때 확인할 기록을 남겼다.","ok":{"flags":{"cor110_b_done":"safety"}},"next":"@side"}]},{"id":"Q110B08","title":"교대하는 손","region":"발트하펜 · 평상시 수로 관리","type":"COR 작품 전용 서브스토리","text":"수리조와 하역조는 서로 교대를 기다리며 일을 이어 갔다. 운송은 대부분 유지됐지만 늦은 시간까지 근무한 기술자들은 다음 날 휴식이 필요했다. 네르는 비용을 장부에 적었고 이본은 수리 상태를 확인했다. 오늘의 편의를 미래의 무급 노동으로 돌리지 않기로 했다.","choices":[{"text":"교대 인력의 휴식과 추가 임금을 기록한다","auto":true,"result":"사람의 시간도 시설 수리만큼 중요한 비용으로 남았다.","ok":{"flags":{"cor110_b_done":"shift"}},"next":"@side"}]},{"id":"Q110B09","title":"늦춰진 수리의 이유","region":"발트하펜 · 평상시 수로 관리","type":"COR 작품 전용 서브스토리","text":"동일 규격의 부품이 도착할 때까지 보조 빗장은 제한적으로만 쓰기로 했다. 이본은 고장 표시를 남겼고 네르는 배의 경로를 다시 조정했다. 수리가 늦어졌다고 문제가 없던 것은 아니지만, 부품을 기다린 이유가 다음 담당자에게 명확하게 전해졌다.","choices":[{"text":"재점검 날짜를 기록으로 남긴다","auto":true,"result":"다음 교대자는 무엇을 확인해야 할지 알고 있었다.","ok":{"flags":{"cor110_b_done":"supply"}},"next":"@side"}]},{"id":"Q110C01","title":"지워진 고개 표식","region":"로스반트 북부 · 변경의 산길","type":"COR 작품 전용 서브스토리","text":"북방 길목 마을의 석공 루진은 낡은 표지석을 손으로 문질렀다. 오래된 길 안내가 눈과 흙에 닳아, 초행자는 남쪽 마을로 가는 길과 높은 산길을 자주 혼동한다. 마부 하야는 어제 물건을 실은 수레 하나가 잘못된 언덕으로 올라갔다며 새 표식이 필요하다고 했다.","choices":[{"text":"길 표식이 지워진 위치를 기록한다","stat":"knowledge","diff":2,"success":"갈림길에서 보이지 않는 부분이 어느 방향인지 확인했다.","fail":"확실한 결론을 얻지는 못했지만, 확인되지 않은 내용은 기록에 그대로 남겼다.","ok":{"flags":{"cor110_c_map":true}},"next":"Q110C02"},{"text":"길을 이용하는 마부들의 불편을 듣는다","auto":true,"result":"자주 다니는 사람도 눈이 오면 다른 길로 들어선다는 걸 알았다.","ok":{"flags":{"cor110_c_voices":true}},"next":"Q110C02"}]},{"id":"Q110C02","title":"돌을 세우는 사람","region":"로스반트 북부 · 변경의 산길","type":"COR 작품 전용 서브스토리","text":"루진은 돌을 옮길 사람보다 먼저 지도에 표시할 기준점을 찾자고 했다. 원래 석공이었던 그의 손에는 짧고 둔한 끌이 들려 있었다. 하야는 표지석을 새로 깎는 동안 수레를 한 번 더 돌아가야 한다며 고개를 저었다.","choices":[{"text":"실제 길의 폭과 경사를 재어 본다","stat":"agility","diff":2,"success":"수레바퀴가 빠지기 쉬운 낮은 구간을 찾았다.","fail":"확실한 결론을 얻지는 못했지만, 확인되지 않은 내용은 기록에 그대로 남겼다.","ok":{"flags":{"cor110_c_slope":true}},"next":"Q110C03"},{"text":"늦게 오는 사람을 위한 임시 안내를 만든다","auto":true,"result":"나뭇판에 현재 통행 가능한 길만 적어 세웠다.","ok":{"flags":{"cor110_c_temp":true}},"next":"Q110C03"}]},{"id":"Q110C03","title":"세 번 돌아온 발자국","region":"로스반트 북부 · 변경의 산길","type":"COR 작품 전용 서브스토리","text":"길가에 같은 크기의 발자국이 세 번 돌아와 찍혀 있다. 어젯밤 한 행인이 길을 잘못 들었다가 해가 지기 전에 돌아왔다고 한다. 길을 잘 아는 경비도 밤에는 한 번쯤 헤맨다. 루진은 발자국을 지우지 않고 구체적인 위험 지점부터 기록한다.","choices":[{"text":"실패한 길과 안전한 길을 따로 표시한다","stat":"knowledge","diff":2,"success":"위험한 길이 왜 위험한지 확인할 수 있는 안내가 됐다.","fail":"확실한 결론을 얻지는 못했지만, 확인되지 않은 내용은 기록에 그대로 남겼다.","ok":{"flags":{"cor110_c_safe":true}},"next":"Q110C04"},{"text":"야간에 길을 나서지 말자는 안내를 더한다","auto":true,"result":"서둘러 출발하던 상인들도 날이 밝기를 기다렸다.","ok":{"flags":{"cor110_c_night":true}},"next":"Q110C04"}]},{"id":"Q110C04","title":"초소가 아닌 우물","region":"로스반트 북부 · 변경의 산길","type":"COR 작품 전용 서브스토리","text":"안전한 길을 묻는 사람들은 먼저 군 초소를 찾았지만, 실제로 이 갈림길을 매일 지나는 건 우물로 물을 길으러 오는 주민들이었다. 하야가 우물지기에게 길의 이름을 물었다. 주민은 여행자들이 쓰는 이름과 자신들이 오래 써 온 이름이 다르다고 했다.","choices":[{"text":"두 이름을 모두 적어 혼동을 줄인다","auto":true,"result":"주민과 여행자가 모두 알아보는 표기가 생겼다.","ok":{"flags":{"cor110_c_names":true}},"next":"Q110C05"},{"text":"확실하지 않은 지명은 새기지 않도록 한다","auto":true,"result":"미정 부분을 빈칸으로 남겨 불필요한 오해를 피했다.","ok":{"flags":{"cor110_c_blank":true}},"next":"Q110C05"}]},{"id":"Q110C05","title":"눈 아래 숨은 물길","region":"로스반트 북부 · 변경의 산길","type":"COR 작품 전용 서브스토리","text":"눈이 조금 녹자 표지석 앞의 낮은 도랑이 드러났다. 돌을 아무 데나 세우면 봄마다 물이 막힌다는 뜻이었다. 루진은 작업 날짜를 늦추더라도 물길은 피하겠다고 말한다. 하야는 이제 주민들에게 어떤 비용을 설명해야 하는지 알겠다고 했다.","choices":[{"text":"도랑을 막지 않을 위치를 정한다","stat":"knowledge","diff":2,"success":"봄철의 물길과 길 표식이 서로 방해하지 않게 됐다.","fail":"확실한 결론을 얻지는 못했지만, 확인되지 않은 내용은 기록에 그대로 남겼다.","ok":{"flags":{"cor110_c_drain":true}},"next":"Q110C06"},{"text":"표지석 기초를 세울 날을 다시 잡는다","auto":true,"result":"날씨가 나쁠 때 무리하게 돌을 들지 않기로 했다.","ok":{"flags":{"cor110_c_weather":true}},"next":"Q110C06"}]},{"id":"Q110C06","title":"표지석을 남기는 법","region":"로스반트 북부 · 변경의 산길","type":"COR 작품 전용 서브스토리","text":"루진은 간결한 글자를 새겨 오래 남기는 방법, 나무 안내판을 여러 곳에 설치하는 방법, 주민이 직접 길을 안내하는 방식을 차례로 설명했다. 하야는 초행 상인에게는 안내가 빨리 보이는 것이 중요하고 주민에게는 유지할 수 있는 방식이 중요하다고 말했다.","choices":[{"text":"한 개의 견고한 돌 표지석을 세운다","auto":true,"result":"루진이 높은 곳에 돌을 세우고 발밑의 물길을 피했다.","ok":{"flags":{"cor110_c_outcome":"stone"}},"next":"Q110C07"},{"text":"여러 갈림길에 나무 안내판을 둔다","auto":true,"result":"하야가 길을 걷는 사람의 눈높이에 맞춰 판을 달았다.","ok":{"flags":{"cor110_c_outcome":"sign"}},"next":"Q110C08"},{"text":"주민 안내와 임시 표식부터 운영한다","auto":true,"result":"우물지기와 마부들이 지도 없이 온 사람도 돕겠다고 했다.","ok":{"flags":{"cor110_c_outcome":"guide"}},"next":"Q110C09"}]},{"id":"Q110C07","title":"오래 남을 돌","region":"로스반트 북부 · 변경의 산길","type":"COR 작품 전용 서브스토리","text":"새 표지석은 바람이 부는 고개에서도 멀리 보였다. 다만 돌 하나만으로 작은 갈림길까지 설명할 수는 없었다. 루진은 이름을 새긴 뒤 여백을 조금 남겼다. 하야는 표지석을 처음 본 마부가 방향을 다시 확인하는 모습을 보고 고개를 끄덕였다.","choices":[{"text":"작은 갈림길의 추가 안내 필요성을 기록한다","auto":true,"result":"표지석이 해답의 전부가 아니라는 사실도 남았다.","ok":{"flags":{"cor110_c_done":"stone"}},"next":"@side"}]},{"id":"Q110C08","title":"바람에 흔들리는 글자","region":"로스반트 북부 · 변경의 산길","type":"COR 작품 전용 서브스토리","text":"작은 나무 안내판을 여러 곳에 세우자 길손들이 더 일찍 방향을 확인했다. 한편 밤바람에 한 판자가 삐걱거렸다. 하야는 빠르게 설치한 만큼 앞으로 수리할 사람이 필요하다고 말했다. 루진은 판자의 방향을 다시 맞췄다.","choices":[{"text":"정기 점검에 참여할 주민을 정한다","auto":true,"result":"쉽게 고칠 수 있는 표식은 돌보는 사람 덕분에 길을 지킨다.","ok":{"flags":{"cor110_c_done":"sign"}},"next":"@side"}]},{"id":"Q110C09","title":"사람이 알려 주는 길","region":"로스반트 북부 · 변경의 산길","type":"COR 작품 전용 서브스토리","text":"길을 자주 다니는 주민들이 교대로 물길과 돌길의 상황을 알려 주었다. 처음엔 친절하다는 칭찬이 많았지만 누군가는 일을 해야 할 시간에 길을 설명하느라 늦었다. 하야는 안내를 맡은 사람의 시간을 따로 정해야 한다고 했다.","choices":[{"text":"안내를 맡는 시간과 쉬는 시간을 정한다","auto":true,"result":"사람에게 기대는 길 안내에도 사람의 몫이 있다는 걸 기록했다.","ok":{"flags":{"cor110_c_done":"guide"}},"next":"@side"}]}],"arcs":[{"route":"A","key":"A:cor34:cor110-market","name":"장날이 열리는 길","start":"Q110A01","nodes":["Q110A01","Q110A02","Q110A03","Q110A04","Q110A05","Q110A06","Q110A07","Q110A08","Q110A09"],"place":"village"},{"route":"B","key":"B:cor34:cor110-water","name":"빗장 너머의 목소리","start":"Q110B01","nodes":["Q110B01","Q110B02","Q110B03","Q110B04","Q110B05","Q110B06","Q110B07","Q110B08","Q110B09"],"place":"road"},{"route":"C","key":"C:cor34:cor110-waymark","name":"표지석이 가리킨 곳","start":"Q110C01","nodes":["Q110C01","Q110C02","Q110C03","Q110C04","Q110C05","Q110C06","Q110C07","Q110C08","Q110C09"],"place":"village"}]};
for(const e of COR110_STORIES.scenes){if(EVENT_MAP[e.id])throw Error('COR110 duplicate scene '+e.id);EVENTS.push(e);EVENT_MAP[e.id]=e;}
for(const a of COR110_STORIES.arcs){if(!COR17_THREAD_DATA[a.route])throw Error('COR110 missing route '+a.route);COR17_THREAD_DATA[a.route].push({key:a.key,name:a.name,start:a.start,nodes:a.nodes,place:a.place});}
// Status report uses approved EH34 and reads completed novels as canon per user's latest decision.
// Do not rewrite older historical editorial records or mutate original worldbook story data.
window.__COR110_QA__=()=>({version:VERSION,events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length,arcs:COR110_STORIES.arcs.map(a=>({key:a.key,start:a.start,nodes:a.nodes.length})),audit:audit()});


/* COR v0.0.112 -- self-contained route narratives; no shared canon or completed novel mutation. */
const COR112_STORIES={"scenes":[{"id":"Q112A01","title":"서로 다른 파랑","region":"황금 들판 · 새벽 염색장","type":"COR 작품 전용 선택형 서브스토리","text":"시냇가의 염색장에서는 같은 천 두 필이 서로 다른 파랑으로 말라가고 있다. 장인 수리온은 물때가 달랐을 뿐이라고 말하지만, 직조공 하슬은 그 천을 같은 축제 기치로 팔기로 했다고 주장한다. 물건의 문제인지 약속의 문제인지 아직 모른다.","choices":[{"text":"두 천을 번갈아 빛에 비춰 본다","auto":true,"result":"햇살 아래서만 드러나는 차이가 보인다.","next":"Q112A02","ok":{"flags":{"cor112_a_1_a":true}}},{"text":"하슬에게 약속한 색을 묻는다","auto":true,"result":"색 이름보다 처음 보여 준 견본이 중요했다.","next":"Q112A02","ok":{"flags":{"cor112_a_1_b":true}}}]},{"id":"Q112A02","title":"어머니의 실꾸리","region":"황금 들판 · 새벽 염색장","type":"COR 작품 전용 선택형 서브스토리","text":"수리온의 견습생 누이는 색이 달라진 날 어머니에게서 받은 실꾸리를 염색대 옆에 두었다고 한다. 하슬은 견습생을 탓하려는 것이 아니라, 무엇이 달라졌는지 확인하고 싶다고 한다. 마을에서는 물과 장작을 함께 쓰지만 누구의 솥인지는 명확하다.","choices":[{"text":"견습생의 작업 순서를 기록한다","auto":true,"result":"서툴렀던 순서가 사고의 원인일 수도 있다는 걸 알았다.","next":"Q112A03","ok":{"flags":{"cor112_a_2_a":true}}},{"text":"염료가 묻은 실 끝을 살펴본다","auto":true,"result":"천마다 다른 세척 흔적이 보였다.","next":"Q112A03","ok":{"flags":{"cor112_a_2_b":true}}}]},{"id":"Q112A03","title":"못 쓰는 천은 없다","region":"황금 들판 · 새벽 염색장","type":"COR 작품 전용 선택형 서브스토리","text":"천을 다시 염색하려면 장작이 더 들고, 그대로 팔면 주문자의 기치 두 장이 서로 달라진다. 하슬은 축제까지 시간이 남았지만 새 천을 구하려면 다른 마을로 가야 한다고 말한다. 수리온은 누구도 잘못을 뒤집어쓰지 않도록 자신이 설명하겠다고 한다.","choices":[{"text":"주문자가 원하는 쓰임부터 확인한다","auto":true,"result":"무대 위에서 먼 거리로 보면 차이가 작을 수도 있다.","next":"Q112A04","ok":{"flags":{"cor112_a_3_a":true}}},{"text":"다시 염색할 수 있는지 작은 천 조각으로 시험한다","auto":true,"result":"천 한 조각의 올이 거칠어져 무리한 재염색의 위험을 알았다.","next":"Q112A04","ok":{"flags":{"cor112_a_3_b":true}}}]},{"id":"Q112A04","title":"계약 밖의 선물","region":"황금 들판 · 새벽 염색장","type":"COR 작품 전용 선택형 서브스토리","text":"기치를 주문한 마을 악사가 염색장을 찾아온다. 그에게는 돌아오지 못한 형의 낡은 공연복이 있었다. 그는 그 옷의 색을 닮게 하려 했지만, 기억이 정확한지는 스스로도 확신하지 못한다. 이제 갈등은 비싼 염료값보다 누구의 기억을 닮을 것인지에 있다.","choices":[{"text":"악사의 기억을 있는 그대로 듣는다","auto":true,"result":"악사는 형이 남겼던 작은 매듭을 보여 주었다.","next":"Q112A05","ok":{"flags":{"cor112_a_4_a":true}}},{"text":"실제 공연복의 남은 색을 확인한다","auto":true,"result":"빛바랜 옷감에는 어느 쪽 파랑과도 다른 결이 있었다.","next":"Q112A05","ok":{"flags":{"cor112_a_4_b":true}}}]},{"id":"Q112A05","title":"장터의 저울이 아니라 무대의 빛","region":"황금 들판 · 새벽 염색장","type":"COR 작품 전용 선택형 서브스토리","text":"축제 준비가 시작됐다. 수리온은 두 색을 모두 쓸 방법이 있다고 하고, 하슬은 약속한 견본을 존중해야 한다고 말한다. 악사는 원래 두 벌의 천이 필요한 이유가 서로 다른 길로 떠난 형제의 이야기를 연기하기 위해서였다고 털어놓는다.","choices":[{"text":"악사에게 두 색이 어울리는 무대를 제안한다","auto":true,"result":"악사는 처음 생각했던 노래의 순서를 바꿔 본다.","next":"Q112A06","ok":{"flags":{"cor112_a_5_a":true}}},{"text":"기존 계약대로 고칠 수 있는 최소 작업을 묻는다","auto":true,"result":"수리온과 하슬은 비용을 다시 계산했다.","next":"Q112A06","ok":{"flags":{"cor112_a_5_b":true}}}]},{"id":"Q112A06","title":"두 색의 마지막 손질","region":"황금 들판 · 새벽 염색장","type":"COR 작품 전용 선택형 서브스토리","text":"어느 쪽이든 마을의 결정을 대신 내리지는 않는다. 수리온과 하슬, 악사가 동의할 만한 방법을 고르도록 도울 수 있다.","choices":[{"text":"두 색을 서로 다른 장면에 쓰도록 돕는다","auto":true,"result":"무대가 두 색의 차이를 이야기로 받아들였다.","next":"Q112A07","ok":{"flags":{"cor112_a_outcome":"pair"}}},{"text":"견본에 맞는 한 벌만 다시 만들어 준다","auto":true,"result":"수리온과 하슬은 손해와 작업 시간을 나눠 부담했다.","next":"Q112A08","ok":{"flags":{"cor112_a_outcome":"renew"}}},{"text":"천의 차이를 설명하고 주문자의 판단을 존중한다","auto":true,"result":"악사는 원래의 계획에 자기 기억을 덧붙이기로 했다.","next":"Q112A09","ok":{"flags":{"cor112_a_outcome":"keep"}}}]},{"id":"Q112A07","title":"서로 다른 두 폭","region":"황금 들판 · 새벽 염색장","type":"COR 작품 전용 선택형 서브스토리","text":"두 개의 파랑은 무대의 앞과 뒤에서 다른 빛을 받는다. 악사는 같은 노래를 두 번 부르지 않았다. 수리온은 처음에는 자신의 실수를 들킬까 걱정했지만, 끝내 사람들은 색보다 장면을 기억했다. 남겨 둔 견본은 다음 작업자의 기준이 되었다.","choices":[{"text":"축제 뒤 두 견본을 함께 보관한다","auto":true,"result":"누구도 손해를 숨기지 않았다.","next":"@side","ok":{"flags":{"cor112_a_done":"pair"}}}]},{"id":"Q112A08","title":"한 벌의 정확한 색","region":"황금 들판 · 새벽 염색장","type":"COR 작품 전용 선택형 서브스토리","text":"다시 만든 천 한 벌은 견본에 가까웠다. 축제 준비는 하루 늦어졌고 수리온의 손에는 작은 물집이 남았다. 하슬은 작업비 일부를 대신 냈다. 악사는 완벽한 색이 아니라 서로가 약속을 지키려 했다는 사실을 기억했다.","choices":[{"text":"재작업 비용을 명확히 적는다","auto":true,"result":"이번의 비용은 다음 계약에 도움이 됐다.","next":"@side","ok":{"flags":{"cor112_a_done":"renew"}}}]},{"id":"Q112A09","title":"기억과 다른 파랑","region":"황금 들판 · 새벽 염색장","type":"COR 작품 전용 선택형 서브스토리","text":"악사는 두 천을 모두 받았다. 형의 옷과 똑같지는 않았다. 축제가 끝난 뒤 그는 그 사실을 웃으며 말했다. 수리온은 값을 조금 낮췄고 하슬은 다른 주문자의 기대를 헷갈리지 않도록 견본표를 새로 썼다.","choices":[{"text":"두 사람에게 축제가 끝났음을 알린다","auto":true,"result":"각자는 자신에게 필요한 책임을 다했다.","next":"@side","ok":{"flags":{"cor112_a_done":"keep"}}}]},{"id":"Q112B01","title":"밤의 세 번째 종","region":"발트하펜 · 야간 도선장","type":"COR 작품 전용 선택형 서브스토리","text":"발트하펜의 작은 도선장에서 밤마다 같은 종이 세 번 울린다. 뱃사공 오렌은 두 번만 울려야 한다고 말하고, 도선장 기록원 비아는 셋째 소리를 들었다고 적는다. 강 건너에 기다리는 사람들은 왜 나룻배가 늦는지 모른다. 오렌은 자신의 손이 아니라 다른 곳에서 울린 것 같다고 한다.","choices":[{"text":"종이 매달린 곳을 확인한다","auto":true,"result":"두 번째 종의 줄이 축축하게 젖어 있었다.","next":"Q112B02","ok":{"flags":{"cor112_b_1_a":true}}},{"text":"마지막 배의 승선기록을 살펴본다","auto":true,"result":"기록에는 배가 떠나지 않은 시간이 정확히 적혀 있었다.","next":"Q112B02","ok":{"flags":{"cor112_b_1_b":true}}}]},{"id":"Q112B02","title":"밧줄의 물자국","region":"발트하펜 · 야간 도선장","type":"COR 작품 전용 선택형 서브스토리","text":"오렌은 도선장 아래 낡은 밧줄을 보여 준다. 평소에는 배를 매는 줄이지만 누군가 줄 끝을 종틀 옆에 놓아 두었다. 비아는 장부에 지운 이름이 있다며 가리킨다. 비밀 조직의 암호처럼 보였지만, 지워진 것은 오렌의 이름이 아니라 휴무한 뱃사공의 교대 표시였다.","choices":[{"text":"종틀을 흔들어 울림을 비교한다","auto":true,"result":"바람만으로는 셋째 소리가 나지 않는 것을 확인했다.","next":"Q112B03","ok":{"flags":{"cor112_b_2_a":true}}},{"text":"교대 장부를 날짜대로 펼친다","auto":true,"result":"비아가 지운 표시의 이유를 정확히 설명했다.","next":"Q112B03","ok":{"flags":{"cor112_b_2_b":true}}}]},{"id":"Q112B03","title":"강 건너 켜진 작은 등","region":"발트하펜 · 야간 도선장","type":"COR 작품 전용 선택형 서브스토리","text":"물 건너편 물레방앗간 아래에서 작은 등이 흔들린다. 마중 나온 아이가 있었다. 아이는 어머니의 일이 늦어 돌아오지 못한 줄 알고 매일 같은 시간 등을 올렸다고 한다. 배가 안 오면 등을 한 번 더 흔들었다. 도선장 사람들은 그 신호를 보지 못했다.","choices":[{"text":"도선장에 아이가 있는 곳을 알려 준다","auto":true,"result":"서로 기다리는 두 자리가 드디어 연결됐다.","next":"Q112B04","ok":{"flags":{"cor112_b_3_a":true}}},{"text":"등불이 실제 어디서 잘 보이는지 살펴본다","auto":true,"result":"강물의 굽이 때문에 등불이 가려지는 곳이 드러났다.","next":"Q112B04","ok":{"flags":{"cor112_b_3_b":true}}}]},{"id":"Q112B04","title":"종을 고치는 일","region":"발트하펜 · 야간 도선장","type":"COR 작품 전용 선택형 서브스토리","text":"오렌은 새 종을 달면 끝날 일이라고 하지만 비아는 종의 수를 맞춰도 배가 못 뜨는 날의 신호는 여전히 없다고 한다. 나루에는 기상 때문에 운항하지 못하는 날도 있다. 아이가 잘못한 일은 아니다. 오렌은 가끔 밤길이 위험해 배를 띄우지 못했다고 고백한다.","choices":[{"text":"운항 중지 신호를 따로 정한다","auto":true,"result":"사람들이 기다리지 않아도 되는 밤의 조건을 적었다.","next":"Q112B05","ok":{"flags":{"cor112_b_4_a":true}}},{"text":"도선객이 볼 수 있는 안내 위치를 찾는다","auto":true,"result":"등불 아래 마른 나무판을 달 수 있는 곳을 찾았다.","next":"Q112B05","ok":{"flags":{"cor112_b_4_b":true}}}]},{"id":"Q112B05","title":"오늘은 건너갈 수 없다","region":"발트하펜 · 야간 도선장","type":"COR 작품 전용 선택형 서브스토리","text":"강물 위로 안개가 깊다. 오늘도 배는 쉬어야 한다. 오렌은 모험을 하지 않겠다고 결심했고, 비아는 줄을 덜컹거리게 하는 오래된 추를 찾아냈다. 종의 세 번째 소리는 고장과 사람들의 기다림이 겹쳐 생긴 일이었다. 안전하게 소식을 전할 수 있는 길이 필요하다.","choices":[{"text":"강 양쪽의 안내를 같은 기준으로 맞춘다","auto":true,"result":"도선장과 건너편 안내가 같은 시간에 바뀌도록 했다.","next":"Q112B06","ok":{"flags":{"cor112_b_5_a":true}}},{"text":"도선장 밖에서 종소리를 다시 들어 본다","auto":true,"result":"새로 달 표시와 종의 소리가 서로 헷갈리지 않게 되었다.","next":"Q112B06","ok":{"flags":{"cor112_b_5_b":true}}}]},{"id":"Q112B06","title":"강 양쪽의 약속","region":"발트하펜 · 야간 도선장","type":"COR 작품 전용 선택형 서브스토리","text":"오렌과 비아는 작게 고친 종틀 옆에서 세 가지 방법을 논의한다. 어느 방식도 강물의 위험을 없애지는 못한다.","choices":[{"text":"양쪽에 등불 신호를 정식으로 알린다","auto":true,"result":"안개 속에서도 운항 여부를 알 수 있게 됐다.","next":"Q112B07","ok":{"flags":{"cor112_b_outcome":"lamp"}}},{"text":"마지막 배의 시간을 앞당긴다","auto":true,"result":"늦은 승객은 불편하지만 밤 운항 위험은 줄어든다.","next":"Q112B08","ok":{"flags":{"cor112_b_outcome":"schedule"}}},{"text":"마을별 연락 담당을 정한다","auto":true,"result":"사람이 확인하는 방식은 손이 많이 가지만 오해를 줄인다.","next":"Q112B09","ok":{"flags":{"cor112_b_outcome":"watch"}}}]},{"id":"Q112B07","title":"강 건너 같은 빛","region":"발트하펜 · 야간 도선장","type":"COR 작품 전용 선택형 서브스토리","text":"등불은 두 강변에서 같은 색으로 올라왔다. 밤마다 종이 세 번 울린다는 소문은 오래 가지 못했다. 오렌은 배가 쉬는 날에도 자신의 이름이 왜 장부에 남는지 알게 됐다. 건너편 아이는 이제 등불을 올리고 집에 돌아가 저녁을 먹는다.","choices":[{"text":"정지 신호도 기록에 남긴다","auto":true,"result":"도선장은 두 강변의 신호를 맞추었다.","next":"@side","ok":{"flags":{"cor112_b_done":"lamp"}}}]},{"id":"Q112B08","title":"조금 이른 마지막 배","region":"발트하펜 · 야간 도선장","type":"COR 작품 전용 선택형 서브스토리","text":"마지막 배가 일찍 떠나자 장사꾼의 불평이 늘었다. 하지만 오렌은 어둠 속에서 억지로 강을 건너는 일을 그만둘 수 있었다. 비아는 못 탄 사람이 다음 날 첫 배를 탈 수 있도록 별도 명단을 만들었다. 기다림은 남았으나 이유는 알 수 있었다.","choices":[{"text":"새 시간표를 강 건너에도 보낸다","auto":true,"result":"안전과 불편을 함께 기록했다.","next":"@side","ok":{"flags":{"cor112_b_done":"schedule"}}}]},{"id":"Q112B09","title":"누군가의 손으로 전하는 소식","region":"발트하펜 · 야간 도선장","type":"COR 작품 전용 선택형 서브스토리","text":"두 마을의 연락 담당이 번갈아 강을 살폈다. 종은 여전히 울리지만 아무도 셋째 소리에 모든 의미를 걸지 않는다. 대신 연락 담당의 하루 일과가 늘었다. 오렌은 일을 공짜로 떠넘길 수 없다며 작은 보수를 합의했다.","choices":[{"text":"연락 담당의 보수를 장부에 적는다","auto":true,"result":"사람의 시간이 무료인 것은 아니었다.","next":"@side","ok":{"flags":{"cor112_b_done":"watch"}}}]},{"id":"Q112C01","title":"눈 위의 작은 발자국","region":"로스반트 북부 · 겨울 숲 가장자리","type":"COR 작품 전용 선택형 서브스토리","text":"북방 마을의 땔감꾼 소베는 낮은 숲길에서 작은 발자국이 사라진 자리를 보여 준다. 주민들은 마물이 나타난 것이 아니냐고 걱정한다. 하지만 숲지기 리셀은 눈 위에 남은 흔적이 한쪽 날개를 다친 겨울 새의 것이라고 말한다. 두 사람은 어느 쪽도 섣불리 확신하지 않는다.","choices":[{"text":"새의 이동 방향을 따라간다","auto":true,"result":"눈을 헤치지 않고 발자국만 살펴보았다.","next":"Q112C02","ok":{"flags":{"cor112_c_1_a":true}}},{"text":"주민에게 최근 들은 소리를 묻는다","auto":true,"result":"큰 울음소리보다 작은 날갯짓이 들렸다고 했다.","next":"Q112C02","ok":{"flags":{"cor112_c_1_b":true}}}]},{"id":"Q112C02","title":"연기 나는 나무 구멍","region":"로스반트 북부 · 겨울 숲 가장자리","type":"COR 작품 전용 선택형 서브스토리","text":"굵은 고목 아래 움푹 파인 자리에 희미한 김이 오른다. 나무 자체가 타는 것은 아니다. 겨울 동안 작은 짐승이 쉬는 굴과 땔감꾼이 모아 둔 잔가지가 겹친 자리다. 소베는 따뜻한 굴을 부수고 싶지 않지만 땔감이 얼마 남지 않았다.","choices":[{"text":"굴 주변의 안전한 나뭇가지를 모은다","auto":true,"result":"동물의 숨을 막지 않고도 일부 장작을 챙겼다.","next":"Q112C03","ok":{"flags":{"cor112_c_2_a":true}}},{"text":"리셀에게 다른 땔감 경로를 묻는다","auto":true,"result":"오래전 쓰던 작은 공터의 바람길을 알게 됐다.","next":"Q112C03","ok":{"flags":{"cor112_c_2_b":true}}}]},{"id":"Q112C03","title":"하얀 깃 하나","region":"로스반트 북부 · 겨울 숲 가장자리","type":"COR 작품 전용 선택형 서브스토리","text":"고목 옆에는 하얀 깃 하나가 떨어져 있었다. 리셀은 이것이 마물의 징조가 아니라 흔한 겨울 철새의 흔적이라고 말한다. 소베는 사람들에게 그렇게 설명해도 믿을지 걱정한다. 나무 사이에 두려움이 번지면 누군가 숲에 불을 놓을지 모른다.","choices":[{"text":"실제로 본 것과 짐작한 것을 나눠 알린다","auto":true,"result":"모르는 부분은 모른다고 적었다.","next":"Q112C04","ok":{"flags":{"cor112_c_3_a":true}}},{"text":"주민들을 데리고 가까운 곳에서 발자국을 보게 한다","auto":true,"result":"눈의 흔적을 직접 본 사람들이 소문을 고쳐 말했다.","next":"Q112C04","ok":{"flags":{"cor112_c_3_b":true}}}]},{"id":"Q112C04","title":"눈에 가린 물웅덩이","region":"로스반트 북부 · 겨울 숲 가장자리","type":"COR 작품 전용 선택형 서브스토리","text":"새가 깃을 떨어뜨린 곳에는 얕은 물이 얼어 있다. 아이들이 그 위를 가로지르다 미끄러진 일이 있었다. 숲지기는 울타리를 만들지, 다른 길을 알려 줄지 고민한다. 소베는 마을의 땔감 길까지 막히면 더 먼 곳으로 가야 한다고 말한다.","choices":[{"text":"아이들이 지나갈 길에 표시를 세운다","auto":true,"result":"숲의 위험한 구간이 눈에 띄기 시작했다.","next":"Q112C05","ok":{"flags":{"cor112_c_4_a":true}}},{"text":"숲지기와 땔감꾼의 동선을 나눈다","auto":true,"result":"장작 수레가 얼음 위를 지나가지 않게 됐다.","next":"Q112C05","ok":{"flags":{"cor112_c_4_b":true}}}]},{"id":"Q112C05","title":"숲에 남길 약속","region":"로스반트 북부 · 겨울 숲 가장자리","type":"COR 작품 전용 선택형 서브스토리","text":"리셀은 새가 살아 있는지 끝까지 확인하지 못했다. 하지만 마을에는 해야 할 일이 남았다. 안전한 땔감 길을 열고, 아이들의 발을 지키고, 불필요한 공포가 번지지 않게 하는 일이다. 소베는 영웅도 마법사도 부르지 않겠다고 웃었다.","choices":[{"text":"새를 쫓지 않고 지낼 공간을 남겨 둔다","auto":true,"result":"조용한 구역이 숲에 남았다.","next":"Q112C06","ok":{"flags":{"cor112_c_5_a":true}}},{"text":"내년을 위한 땔감 길을 표시한다","auto":true,"result":"눈이 녹아도 이어질 길이 정리됐다.","next":"Q112C06","ok":{"flags":{"cor112_c_5_b":true}}}]},{"id":"Q112C06","title":"겨울 숲의 세 길","region":"로스반트 북부 · 겨울 숲 가장자리","type":"COR 작품 전용 선택형 서브스토리","text":"숲지기와 주민들은 숲 전체를 소유하겠다고 나서는 대신 이번 겨울에 지킬 규칙을 정하려 한다. 지나치게 엄격한 금지도, 아무 조치 없는 방치도 모두 비용이 든다.","choices":[{"text":"고목 주변만 조용히 보호한다","auto":true,"result":"새와 짐승이 쉬는 장소를 남겼다.","next":"Q112C07","ok":{"flags":{"cor112_c_outcome":"quiet"}}},{"text":"안전한 땔감 길을 먼저 연다","auto":true,"result":"주민들이 먼길을 돌아가지 않아도 된다.","next":"Q112C08","ok":{"flags":{"cor112_c_outcome":"road"}}},{"text":"겨울 숲길 안내를 주민들과 함께 만든다","auto":true,"result":"아이들도 위험 구간을 기억할 수 있게 됐다.","next":"Q112C09","ok":{"flags":{"cor112_c_outcome":"guide"}}}]},{"id":"Q112C07","title":"고목에 돌아온 새","region":"로스반트 북부 · 겨울 숲 가장자리","type":"COR 작품 전용 선택형 서브스토리","text":"마을 사람들은 고목 근처의 작은 가지를 자르지 않았다. 열흘쯤 지나 한 아이가 하얀 깃 하나를 더 주워 왔다. 같은 새인지는 알 수 없었지만, 리셀은 웃으며 깃을 돌려주었다. 소베는 조금 더 먼 곳에서 장작을 구했고 그 수고를 주민들이 나눴다.","choices":[{"text":"겨울 숲 기록에 관찰 사실만 남긴다","auto":true,"result":"새의 생사와 마법의 존재는 추측하지 않았다.","next":"@side","ok":{"flags":{"cor112_c_done":"quiet"}}}]},{"id":"Q112C08","title":"장작 수레가 돌아온 길","region":"로스반트 북부 · 겨울 숲 가장자리","type":"COR 작품 전용 선택형 서브스토리","text":"작은 공터에서 마을까지 이어지는 안전한 길이 열렸다. 얼음 위로 미끄러지던 수레는 이제 더 멀리 돌아가지만 정해진 곳에서 멈춘다. 숲지기는 겨울 새를 내쫓지 않도록 일부 구간에 표식을 붙였다. 소베는 새 길의 눈을 먼저 치웠다.","choices":[{"text":"통행 표식의 관리자를 정한다","auto":true,"result":"주민의 생계와 숲의 안전을 모두 고려했다.","next":"@side","ok":{"flags":{"cor112_c_done":"road"}}}]},{"id":"Q112C09","title":"아이들이 그린 숲 지도","region":"로스반트 북부 · 겨울 숲 가장자리","type":"COR 작품 전용 선택형 서브스토리","text":"숲길을 자주 걷는 주민이 모여 지도에 나무와 웅덩이를 표시했다. 아이들은 고목 옆에 하얀 새를 그렸다. 리셀은 그림이 마물의 모습으로 바뀌지 않도록 실제로 본 특징만 덧붙였다. 오래된 공포보다 유용한 겨울 지도가 남았다.","choices":[{"text":"눈이 녹으면 지도를 다시 확인하자고 한다","auto":true,"result":"도움을 받은 아이도 다음 안내자가 됐다.","next":"@side","ok":{"flags":{"cor112_c_done":"guide"}}}]},{"id":"Q112D01","title":"부러진 노란 말뚝","region":"로스반트 북부 · 현행 순찰로","type":"COR 작품 전용 선택형 서브스토리","text":"라헤나가 사람을 찾고 있다는 초소의 말을 듣고, 길잡이 아달은 북쪽 순찰길의 노란 표지 말뚝을 보여 준다. 말뚝은 눈에 부러진 채 잠겨 있었다. 그날 순찰대의 이동 기록에는 말뚝이 정상이라고 적혀 있다. 누군가 기록을 거짓으로 썼다는 뜻일까, 기록 이후 날씨가 바뀐 것일까. 둘 다 가능했다.","choices":[{"text":"말뚝이 부러진 방향을 살핀다","auto":true,"result":"바람과 수레바퀴가 함께 남긴 흔적을 구분했다.","next":"Q112D02","ok":{"flags":{"cor112_d_1_a":true}}},{"text":"순찰 기록의 작성 시각을 확인한다","auto":true,"result":"실제 통과 시각과 기록 시각 사이에 차이가 있었다.","next":"Q112D02","ok":{"flags":{"cor112_d_1_b":true}}}]},{"id":"Q112D02","title":"보이는 길과 갈 수 있는 길","region":"로스반트 북부 · 현행 순찰로","type":"COR 작품 전용 선택형 서브스토리","text":"타스린은 다리에서 루벨을 마지막으로 본 장소를 가리킨다. 멀리서는 건널 수 있을 듯하지만 가까이 가면 눈 아래에 무너진 돌이 보인다. 아달은 무턱대고 길을 건너지 않는다. 라헤나는 이름보다 지형부터 확인하자고 한다. 이들이 찾는 것은 십 년 전 전쟁의 진상이 아니라, 이번 겨울에 사라진 순찰대가 지나간 길이었다.","choices":[{"text":"밧줄을 걸 수 있는 단단한 나무를 찾는다","auto":true,"result":"병사를 더 위험에 보내지 않을 지점을 확인했다.","next":"Q112D03","ok":{"flags":{"cor112_d_2_a":true}}},{"text":"안전한 우회로를 돌아 본다","auto":true,"result":"우회로는 멀지만 무너진 다리를 건너지 않아도 됐다.","next":"Q112D03","ok":{"flags":{"cor112_d_2_b":true}}}]},{"id":"Q112D03","title":"세 번 울린 쇠 조각","region":"로스반트 북부 · 현행 순찰로","type":"COR 작품 전용 선택형 서브스토리","text":"눈밭에 걸려 있는 쇠 조각을 두드리면 멀리까지 소리가 울린다. 그로엔은 보급품이 든 수레가 길을 잃으면 이런 소리를 쓰기도 했다고 한다. 하지만 그날 누가 울렸는지는 누구도 확신하지 못한다. 아달은 구조 신호를 조난 신호로 오인하지 않도록 기준이 필요하다고 말한다.","choices":[{"text":"울림이 닿는 거리를 재 본다","auto":true,"result":"바람이 반대 방향이면 소리가 거의 닿지 않았다.","next":"Q112D04","ok":{"flags":{"cor112_d_3_a":true}}},{"text":"사람들이 쓰던 신호의 의미를 묻는다","auto":true,"result":"같은 소리를 부대마다 다르게 받아들였다는 사실을 알았다.","next":"Q112D04","ok":{"flags":{"cor112_d_3_b":true}}}]},{"id":"Q112D04","title":"어제의 안전","region":"로스반트 북부 · 현행 순찰로","type":"COR 작품 전용 선택형 서브스토리","text":"엘바는 얼어붙은 손을 녹이면서도 다리를 건너겠다는 사람을 말린다. 라르크의 경계병들도 복구가 끝나기 전에는 건널 수 없다고 한다. 라헤나는 동생 루벨의 이름을 꺼내다가 멈춘다. 아직 살아 있는 다른 수색대까지 잃어버리고 싶지는 않다. 타스린은 자신이 겁을 먹고 돌아왔다는 말을 되풀이하지만 아무도 이를 판결하지 않는다.","choices":[{"text":"추가 수색대의 안전 조건을 기록한다","auto":true,"result":"구조의 의지만큼 철수 기준도 중요하다는 걸 확인했다.","next":"Q112D05","ok":{"flags":{"cor112_d_4_a":true}}},{"text":"엘바에게 보온 물품부터 정리하도록 돕는다","auto":true,"result":"당장 출발할 수 없는 동안 사람을 돌볼 방법을 찾았다.","next":"Q112D05","ok":{"flags":{"cor112_d_4_b":true}}}]},{"id":"Q112D05","title":"수색 이전의 약속","region":"로스반트 북부 · 현행 순찰로","type":"COR 작품 전용 선택형 서브스토리","text":"아달이 지도를 펼쳤다. 부러진 말뚝을 다시 세울 수도 있고, 다리가 얼어 있는 동안 우회로로 순찰할 수도 있다. 혹은 길을 잘 아는 주민과 경비가 함께 신호 규칙을 새로 맞출 수도 있다. 무엇을 고르더라도 일곱 명의 운명을 단정할 증거는 아직 없다.","choices":[{"text":"경비병과 주민이 함께 지도를 보게 한다","auto":true,"result":"민간인이 알고 있던 안전한 구간이 지도에 더해졌다.","next":"Q112D06","ok":{"flags":{"cor112_d_5_a":true}}},{"text":"현장 사실과 소문을 따로 적는다","auto":true,"result":"수색을 계속하되 근거 없는 소문은 줄였다.","next":"Q112D06","ok":{"flags":{"cor112_d_5_b":true}}}]},{"id":"Q112D06","title":"선택해야 하는 것은 수색의 방식","region":"로스반트 북부 · 현행 순찰로","type":"COR 작품 전용 선택형 서브스토리","text":"라헤나는 루벨의 생사를 대신 확정해 달라고 하지 않는다. 그 대신 지금 살아 있는 사람에게 안전한 길을 마련해 달라고 부탁한다. 기존 C노선의 수색·보고·피난민 보호 결말은 여기서 바뀌지 않는다.","choices":[{"text":"말뚝을 다시 세우되 위험한 다리는 막는다","auto":true,"result":"표지 말뚝이 현재 가능한 길만 가리키게 됐다.","next":"Q112D07","ok":{"flags":{"cor112_d_outcome":"mark"}}},{"text":"새로운 우회 순찰로를 먼저 점검한다","auto":true,"result":"사람들이 무너진 다리에서 멀어졌다.","next":"Q112D08","ok":{"flags":{"cor112_d_outcome":"bypass"}}},{"text":"주민과 경비의 공동 신호 기준을 정한다","auto":true,"result":"조난 소식을 서로 다르게 해석하는 일을 줄였다.","next":"Q112D09","ok":{"flags":{"cor112_d_outcome":"signal"}}}]},{"id":"Q112D07","title":"노란 말뚝의 새 자리","region":"로스반트 북부 · 현행 순찰로","type":"COR 작품 전용 선택형 서브스토리","text":"새 노란 말뚝은 무너진 다리로 가는 길 대신 안전한 갈림길에 세워졌다. 타스린은 표지 앞에 서서 지난번 자신이 본 것과 오늘 본 것이 다른 이유를 조금 이해했다. 라헤나는 실종자 명단을 품에 넣고 계속 수색할 것이라고 말했다. 어떤 이름도 찾았다고 거짓으로 적지 않았다.","choices":[{"text":"표지의 변경 시각을 남긴다","auto":true,"result":"순찰 사건의 진상은 성급하게 확정하지 않았다.","next":"@side","ok":{"flags":{"cor112_d_done":"mark"}}}]},{"id":"Q112D08","title":"눈길을 돌아가는 사람들","region":"로스반트 북부 · 현행 순찰로","type":"COR 작품 전용 선택형 서브스토리","text":"새 우회로는 멀고 경사가 완만했다. 라르크는 순찰 시간을 다시 배치했고 엘바는 보온 물품을 나눠 실었다. 라헤나는 누군가 조급하다고 탓할 때마다 사람들이 돌아올 길부터 마련해야 한다고 답했다. 루벨의 행방은 여전히 확인되지 않았다.","choices":[{"text":"우회로의 한계를 함께 기록한다","auto":true,"result":"구조보다 앞서 구조자 안전을 지켰다.","next":"@side","ok":{"flags":{"cor112_d_done":"bypass"}}}]},{"id":"Q112D09","title":"다르게 울리지 않는 신호","region":"로스반트 북부 · 현행 순찰로","type":"COR 작품 전용 선택형 서브스토리","text":"아달과 경비병들은 같은 쇳소리를 세 번 반복하는 대신, 누가 어느 상황에서 어떤 신호를 보낼지 정했다. 주민은 멀리서 신호를 듣는 법을 배웠다. 타스린은 직접 연습에 나섰고 라헤나는 그가 과거를 모두 설명하지 않아도 도울 수 있다고 말했다. 일곱 명의 행방은 별도 수색으로 남았다.","choices":[{"text":"공동 연습 일정을 남긴다","auto":true,"result":"실종자의 진상을 바꾸지 않고 현장의 안전을 바꿨다.","next":"@side","ok":{"flags":{"cor112_d_done":"signal"}}}]}],"arcs":[{"route":"A","key":"A:cor34:cor112-a","name":"옷감에 남은 두 색","start":"Q112A01","nodes":["Q112A01","Q112A02","Q112A03","Q112A04","Q112A05","Q112A06","Q112A07","Q112A08","Q112A09"],"place":"village","blurb":"염색장 장인과 직조공의 소박한 약속을 따라가 보는 이야기","kind":"A"},{"route":"B","key":"B:cor34:cor112-b","name":"세 번 울린 배종","start":"Q112B01","nodes":["Q112B01","Q112B02","Q112B03","Q112B04","Q112B05","Q112B06","Q112B07","Q112B08","Q112B09"],"place":"road","blurb":"배를 부르는 종소리 뒤에 숨은 작은 오해를 풀어보는 조사극","kind":"B"},{"route":"C","key":"C:cor34:cor112-c","name":"겨울 새의 흰 깃","start":"Q112C01","nodes":["Q112C01","Q112C02","Q112C03","Q112C04","Q112C05","Q112C06","Q112C07","Q112C08","Q112C09"],"place":"village","blurb":"북부 전쟁이나 실종병과 무관한 마을의 한겨울 생태·생계 이야기","kind":"C"},{"route":"C","key":"C:cor34:cor112-d","name":"돌아오지 않은 발자국의 길","start":"Q112D01","nodes":["Q112D01","Q112D02","Q112D03","Q112D04","Q112D05","Q112D06","Q112D07","Q112D08","Q112D09"],"place":"road","blurb":"COR C노선 최근 순찰 실종 사건의 구조·신호 문제를 추가 조사하는 이야기","kind":"D"}],"descriptions":[{"route":"A","name":"옷감에 남은 두 색","region":"황금 들판 · 새벽 염색장","people":"수리온(염색장 장인)·하슬(직조공)·누이(견습생)·마을 악사","summary":"새로운 시민 질서에서 계약과 기억의 가치가 충돌하는 지역 생활극. 거대 혁명사와 무관.","endings":[["서로 다른 두 폭","두 개의 파랑은 무대의 앞과 뒤에서 다른 빛을 받는다. 악사는 같은 노래를 두 번 부르지 않았다. 수리온은 처음에는 자신의 실수를 들킬까 걱정했지만, 끝내 사람들은 색보다 장면을 기억했다. 남겨 둔 견본은 다음 작업자의 기준이 되었다."],["한 벌의 정확한 색","다시 만든 천 한 벌은 견본에 가까웠다. 축제 준비는 하루 늦어졌고 수리온의 손에는 작은 물집이 남았다. 하슬은 작업비 일부를 대신 냈다. 악사는 완벽한 색이 아니라 서로가 약속을 지키려 했다는 사실을 기억했다."],["기억과 다른 파랑","악사는 두 천을 모두 받았다. 형의 옷과 똑같지는 않았다. 축제가 끝난 뒤 그는 그 사실을 웃으며 말했다. 수리온은 값을 조금 낮췄고 하슬은 다른 주문자의 기대를 헷갈리지 않도록 견본표를 새로 썼다."]],"source":"EH34 정사: 황금 들판의 일상 상업·기술·계약. 모두 COR 전용 신규 인물·사건"},{"route":"B","name":"세 번 울린 배종","region":"발트하펜 · 야간 도선장","people":"오렌(뱃사공)·비아(도선장 기록원)·강 건너 아이","summary":"야간 나룻배 소동의 생활 미스터리. 도시동맹 전체의 수문 재난·정치적 IF와 별개.","endings":[["강 건너 같은 빛","등불은 두 강변에서 같은 색으로 올라왔다. 밤마다 종이 세 번 울린다는 소문은 오래 가지 못했다. 오렌은 배가 쉬는 날에도 자신의 이름이 왜 장부에 남는지 알게 됐다. 건너편 아이는 이제 등불을 올리고 집에 돌아가 저녁을 먹는다."],["조금 이른 마지막 배","마지막 배가 일찍 떠나자 장사꾼의 불평이 늘었다. 하지만 오렌은 어둠 속에서 억지로 강을 건너는 일을 그만둘 수 있었다. 비아는 못 탄 사람이 다음 날 첫 배를 탈 수 있도록 별도 명단을 만들었다. 기다림은 남았으나 이유는 알 수 있었다."],["누군가의 손으로 전하는 소식","두 마을의 연락 담당이 번갈아 강을 살폈다. 종은 여전히 울리지만 아무도 셋째 소리에 모든 의미를 걸지 않는다. 대신 연락 담당의 하루 일과가 늘었다. 오렌은 일을 공짜로 떠넘길 수 없다며 작은 보수를 합의했다."]],"source":"EH34 정사: 발트하펜 수상교통·자치도시 생활. COR 전용 신규 인물·사건"},{"route":"C","name":"겨울 새의 흰 깃","region":"로스반트 북부 · 겨울 숲 가장자리","people":"소베(땔감꾼)·리셀(숲지기)·마을 주민","summary":"전쟁과 무관한 북방 겨울 생태·생계 이야기. 평범한 주민과 비영웅적 결말.","endings":[["고목에 돌아온 새","마을 사람들은 고목 근처의 작은 가지를 자르지 않았다. 열흘쯤 지나 한 아이가 하얀 깃 하나를 더 주워 왔다. 같은 새인지는 알 수 없었지만, 리셀은 웃으며 깃을 돌려주었다. 소베는 조금 더 먼 곳에서 장작을 구했고 그 수고를 주민들이 나눴다."],["장작 수레가 돌아온 길","작은 공터에서 마을까지 이어지는 안전한 길이 열렸다. 얼음 위로 미끄러지던 수레는 이제 더 멀리 돌아가지만 정해진 곳에서 멈춘다. 숲지기는 겨울 새를 내쫓지 않도록 일부 구간에 표식을 붙였다. 소베는 새 길의 눈을 먼저 치웠다."],["아이들이 그린 숲 지도","숲길을 자주 걷는 주민이 모여 지도에 나무와 웅덩이를 표시했다. 아이들은 고목 옆에 하얀 새를 그렸다. 리셀은 그림이 마물의 모습으로 바뀌지 않도록 실제로 본 특징만 덧붙였다. 오래된 공포보다 유용한 겨울 지도가 남았다."]],"source":"EH34 정사: 북방의 민간 생활·숲길·겨울. COR 전용 신규 인물·사건"},{"route":"C","name":"돌아오지 않은 발자국의 길","region":"로스반트 북부 · 현행 순찰로","people":"라헤나(실종병 가족)·타스린(귀환병)·루벨(실종병, 미등장)·그로엔(보급담당)·엘바(의료담당)·라르크(군관)·아달(신규 길잡이)","summary":"현재 겨울 순찰대 10명 중 3명 귀환·7명 미확인의 실종 자체와 생사를 건드리지 않고, 수색 방식과 신호·안전망을 다룬 현장 사건. 완성 소설 L01 역사·진상 별개.","endings":[["노란 말뚝의 새 자리","새 노란 말뚝은 무너진 다리로 가는 길 대신 안전한 갈림길에 세워졌다. 타스린은 표지 앞에 서서 지난번 자신이 본 것과 오늘 본 것이 다른 이유를 조금 이해했다. 라헤나는 실종자 명단을 품에 넣고 계속 수색할 것이라고 말했다. 어떤 이름도 찾았다고 거짓으로 적지 않았다."],["눈길을 돌아가는 사람들","새 우회로는 멀고 경사가 완만했다. 라르크는 순찰 시간을 다시 배치했고 엘바는 보온 물품을 나눠 실었다. 라헤나는 누군가 조급하다고 탓할 때마다 사람들이 돌아올 길부터 마련해야 한다고 답했다. 루벨의 행방은 여전히 확인되지 않았다."],["다르게 울리지 않는 신호","아달과 경비병들은 같은 쇳소리를 세 번 반복하는 대신, 누가 어느 상황에서 어떤 신호를 보낼지 정했다. 주민은 멀리서 신호를 듣는 법을 배웠다. 타스린은 직접 연습에 나섰고 라헤나는 그가 과거를 모두 설명하지 않아도 도울 수 있다고 말했다. 일곱 명의 행방은 별도 수색으로 남았다."]],"source":"EH34 정사: 1790 종전·1800 북부 방어·주민. L01 실종 후위조는 등장시키지 않음. COR C 전용 재구성의 후속"}],"focus":{"C003":"그로엔은 장부의 서명보다 먼저 그날 보급 수레가 실제로 어느 눈길을 통과했는지 확인해야 한다고 덧붙였다. 보고서에는 이동 시간과 날씨가 빠져 있었다. 그 공백을 누군가의 죄로 단정할 수는 없었다.","C004":"이날의 봉화는 십 년 전 전쟁의 마지막 신호가 아니었다. 아직 끝나지 않은 이번 겨울의 구조와 방어를 위한 불이었다. 어느 결정을 내리든 실종된 일곱 사람의 운명을 이미 안다고 적어서는 안 된다.","C208":"라헤나는 숫자를 거듭 세기보다는 마지막으로 목격된 길과 신호를 따로 적자고 했다. 아직 답을 찾지 못했다는 사실은 수색을 중단할 이유도, 누구를 유죄로 확정할 근거도 아니었다."}};
for(const item of COR112_STORIES.scenes){if(EVENT_MAP[item.id])throw Error('COR112 duplicate '+item.id);EVENTS.push(item);EVENT_MAP[item.id]=item;}
for(const item of COR112_STORIES.arcs){COR17_THREAD_DATA[item.route].push({key:item.key,name:item.name,start:item.start,nodes:item.nodes,place:item.place,hint:item.blurb});}
for(const [id,extra] of Object.entries(COR112_STORIES.focus)){const scene=EVENT_MAP[id];if(!scene)throw Error('COR112 focus missing '+id);scene.text+='\n\n'+extra;}
const cor112PrevNarrative=cor17NarrativeForEvent;
cor17NarrativeForEvent=function(ev){
 let desc=cor112PrevNarrative(ev);
 if(!ev?.id?.startsWith('Q112')||!state?.flags)return desc;
 // Early player choices are recalled in subsequent scenes, without mutating main canon.
 const code=ev.id.slice(4,5).toLowerCase();
 if(ev.id.endsWith('05')||ev.id.endsWith('06')){
   let previous=state.flags['cor112_'+code+'_1_a']?'처음 현장을 살펴본 당신의 태도':state.flags['cor112_'+code+'_1_b']?'처음 사람들의 말을 들어 준 당신의 태도':'앞서 함께 확인한 사실';
   desc+='\n\n그들은 '+previous+'를 기억하며 지금의 결정을 당신에게 다시 물었다.';
 }
 return desc;
};
const cor112PrevThreadResume=cor17ResumeThread;
cor17ResumeThread=function(key){if(key==='C:cor34:cor112-d'&&!state?.eventsSeen?.includes('C001')){notify('이 후속 수색 이야기는 C노선의 초소 조사를 진행한 뒤 열립니다.');return;}return cor112PrevThreadResume(key);};
window.__COR112_QA__=()=>({version:VERSION,events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length,arcs:COR112_STORIES.arcs.map(a=>({key:a.key,route:a.route,nodes:a.nodes.length})),audit:audit()});


/* COR113: narrowly scoped continuity edits, no game state changes. */
const COR113_CONTINUITY=[["B004","재판이 끝난 아침에도","장부와 현장 증언을 모은 다음 날 아침에도","선택 전에 재판 종료로 단정되는 시제 충돌"],["B004","도린이 고친 다리에는","도린이 안전을 확인한 돌다리에는","수리 여부를 선택하지 않은 경우에도 이미 고쳤다고 묘사"],["Q110B01","밤 교대장부에는 마지막 순찰자의 이름이 빠져 있다.","밤 교대장부에는 마지막 순찰자의 서명이 빗물에 번져 있다.","본문 전체에서 실종 인물 조사로 이어지지 않는 가짜 실종 암시"],["Q110B03","구멍이 맞지 않는 쇠못을 억지로 박으면","교대장부의 번진 서명은 별도로 복구하기로 했다. 구멍이 맞지 않는 쇠못을 억지로 박으면","교대 장부 복구 단서 미수습"],["Q112B04","오렌은 새 종을 달면 끝날 일이라고 하지만 비아는 종의 수를 맞춰도","오렌은 종틀만 수리하면 끝날 일이라고 하지만 비아는 울리는 횟수를 바로잡아도","단일 종인데 새로운 종 개수로 오독되는 문제"],["Q112B05","비아는 줄을 덜컹거리게 하는 오래된 추를 찾아냈다. 종의 세 번째 소리는 고장과 사람들의 기다림이 겹쳐 생긴 일이었다.","비아는 배를 매던 젖은 줄이 종틀에 걸려 흔들릴 때, 오래된 추가 종을 한 번 더 치는 것을 확인했다. 세 번째 소리는 기계적 고장에서 비롯됐고, 운항 중단을 알릴 신호가 없어 기다림과 오해가 커졌다.","세 번째 소리의 물리적 원인과 운항 중단의 사회적 문제 분리"],["Q112D06","기존 C노선의 수색·보고·피난민 보호 결말은 여기서 바뀌지 않는다.","이 자리에서 바로잡을 수 있는 것은 위험한 길과 뒤섞인 신호뿐이었다. 아직 돌아오지 않은 이들의 행방과 피난민에게 필요한 선택은 별개의 문제로 남아 있었다.","극중 대사에 게임 외부 메타 설명 노출"]];
for(const [id,from,to] of COR113_CONTINUITY){const e=EVENT_MAP[id];if(!e||!e.text.includes(from))throw Error("COR113 continuity expected source missing "+id+":"+from);e.text=e.text.replace(from,to);}
window.__COR113_AUDIT__=()=>({version:VERSION,changes:COR113_CONTINUITY.map(x=>x[0]),events:EVENTS.length,issues:audit()});
