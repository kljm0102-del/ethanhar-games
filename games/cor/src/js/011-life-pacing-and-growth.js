/* COR v0.0.44: stage-one life rhythm manager. "days" is a legacy save key,
   NOT literal Earth/calendar days. "행보" represents variable-length story steps. */
const COR44_BRIDGES=[{"id":"P44A1","title":"길드 게시판 아래의 빈칸","region":"황금 들판으로 이어지는 역참","type":"여정의 단서","text":"역참 게시판에는 밀가루 수송표와 실종된 짐수레의 인상착의가 나란히 붙었다. 젊은 서기는 표의 빈칸을 손가락으로 짚었다. “물건을 찾는 사람은 많지만, 누구에게 마지막으로 건넸는지는 아무도 안 적었어요.”","choices":[{"text":"수송표를 대조해 빠진 인계 장소를 적는다","auto":true,"result":"서기와 함께 수송표를 한 줄씩 확인했다. 중요한 것은 값비싼 화물이 아니라 그날 길에 남은 사람의 기록이었다.","ok":{},"next":"@resume"},{"text":"짐꾼들에게 누가 마지막 수레를 보았는지 묻는다","auto":true,"result":"해 질 무렵까지 서로 다른 증언을 들었다. 누구도 거짓말을 한다고 몰아붙일 근거는 없었다.","ok":{},"next":"@resume"}]},{"id":"P44A2","title":"곡물창고의 닫힌 옆문","region":"마을 공동 창고","type":"여정의 단서","text":"창고지기 레아가 잘 마르지 않은 곡물 자루를 한쪽으로 옮기고 있었다. “저걸 그냥 같이 쌓으면 다음 물량도 썩어요.” 창고 밖에서는 새 배급표를 보겠다는 사람들이 기다렸다.","choices":[{"text":"배급표와 남은 자루 수를 함께 확인한다","auto":true,"result":"레아가 빈 칸 옆에 작은 물음표를 그렸다. 장부는 그날 바로 완성되지 않았지만 틀린 숫자를 그냥 넘기지 않았다.","ok":{},"next":"@resume"},{"text":"기다리던 사람들에게 창고 상황을 설명한다","auto":true,"result":"굶주린 사람에게 기다리라는 말은 쉬운 대답이 아니었다. 그들은 적어도 왜 문이 닫혔는지 직접 들었다.","ok":{},"next":"@resume"}]},{"id":"P44A3","title":"국도의 낡은 경계석","region":"비에 젖은 옛 국도","type":"여정의 단서","text":"비바람에 쓰러진 경계석에는 구왕정 시기의 문장이 희미하게 남아 있었다. 한 농부가 웃으며 말했다. “혁명이 지났어도 돌은 혼자 안 걷지. 이 길이 누구 땅인지는 또 싸워야 할 거야.”","choices":[{"text":"현재의 통행 규칙을 확인하고 표시한다","auto":true,"result":"길을 이용하는 상인과 농부 모두가 볼 수 있도록 확인된 통행 범위만 적어 두었다. 확실하지 않은 땅은 확정된 것처럼 색칠하지 않았다.","ok":{},"next":"@resume"},{"text":"농부와 상인의 서로 다른 이야기를 듣는다","auto":true,"result":"두 사람은 같은 경계석을 보고도 다른 해를 떠올렸다. 어느 쪽의 말을 믿을지 급히 결정하지 않았다.","ok":{},"next":"@resume"}]},{"id":"P44B1","title":"운하의 물때 자국","region":"발트하펜 외항 수문","type":"여정의 단서","text":"낡은 수문에는 높은 물이 닿았던 자국이 두 줄 남아 있다. 견습 아델이 자국의 높이를 재며 중얼거렸다. “계약서의 안전수위는 이 아래인데, 어젯밤엔 누구도 문을 안 닫았어요.”","choices":[{"text":"밤 근무 기록과 수위 표시를 맞춘다","auto":true,"result":"아델이 기록지를 접었다. 확인되지 않은 사람의 이름을 적어 넣지는 않았지만 빠진 교대 시간은 남겼다.","ok":{},"next":"@resume"},{"text":"현장 일꾼이 본 물의 흐름을 듣는다","auto":true,"result":"일꾼들은 기록보다 물소리를 먼저 기억하고 있었다. 말이 다른 지점은 표에 따로 남겼다.","ok":{},"next":"@resume"}]},{"id":"P44B2","title":"저울 앞의 짧은 정지","region":"선착장 하역장","type":"여정의 단서","text":"짐꾼들이 수레를 세우고 젖은 자루의 무게를 다퉜다. 계약서는 총중량만 적고 있었고, 비를 맞은 자루는 더 무거웠다. 누구도 이 시간의 손해를 맡고 싶어 하지 않았다.","choices":[{"text":"젖은 자루만 따로 달아 기록한다","auto":true,"result":"큰 돈을 당장 돌려받지는 못했다. 그러나 다음 거래에서 같은 이유로 싸우지 않도록 자료를 남겼다.","ok":{},"next":"@resume"},{"text":"하역 책임자에게 모두가 들을 수 있게 설명한다","auto":true,"result":"사람들은 화를 내면서도 손을 멈추고 들었다. 말로 풀 수 없는 부분은 그 자리에서 기록했다.","ok":{},"next":"@resume"}]},{"id":"P44B3","title":"막힌 연락선의 등불","region":"구 운하 연락로","type":"여정의 단서","text":"비가 깊어질수록 건너편 연락선의 등불은 희미해졌다. 뱃사공은 노를 내려놓았다. “급하다고 출항하면 우리 둘 다 못 돌아올 수도 있소.”","choices":[{"text":"안전한 우회 운항 정보를 확인한다","auto":true,"result":"그들은 지도를 펼쳐 얕은 물길을 표시했다. 늦게 도착하더라도 살아서 도착하는 길을 택했다.","ok":{},"next":"@resume"},{"text":"건너편에 기다리는 사람에게 지연 사실을 알린다","auto":true,"result":"늦은 소식에 투덜대는 목소리가 들렸지만, 이유를 숨긴 채 떠나는 배는 없었다.","ok":{},"next":"@resume"}]},{"id":"P44C1","title":"불 꺼진 초소의 장부","region":"북방 작은 관문","type":"여정의 단서","text":"초소지기 타스린은 오래된 보급표를 돌돌 말아 두고 있었다. “보냈다는 기록은 있는데, 받은 쪽의 서명은 없네.” 곁의 빈 화덕에는 젖은 장작만 남았다.","choices":[{"text":"물품 인계 기록을 찾아 대조한다","auto":true,"result":"타스린이 빈 장부 칸을 보여 주었다. 증거 없는 의심을 적는 대신 다음 호송대에 확인할 사항을 남겼다.","ok":{},"next":"@resume"},{"text":"초소 주민에게 실제로 받은 물품을 묻는다","auto":true,"result":"장부와 달리 도착하지 않은 자루가 있었다. 누구도 곧장 범인으로 지목하지 않고 남은 수량부터 다시 셌다.","ok":{},"next":"@resume"}]},{"id":"P44C2","title":"눈이 지운 발자국","region":"북방 숲으로 가는 좁은 길","type":"여정의 단서","text":"마차 바퀴 하나가 얼어붙은 진창에 깊게 박혀 있었다. 주민 오르만은 땅을 짚었다. “눈이 오기 전이면 몰라도, 지금은 어느 방향으로 갔는지 잘 모르겠군.”","choices":[{"text":"마차의 파손 흔적을 먼저 조사한다","auto":true,"result":"바퀴를 억지로 움직였던 흔적만 확인했다. 숲속으로 달아났다는 소문은 아직 근거가 없었다.","ok":{},"next":"@resume"},{"text":"주변 길목에서 사람들의 목격담을 모은다","auto":true,"result":"각기 다른 시간에 보았다는 마차가 모두 같은 것인지는 알 수 없었다. 지도를 접으며 다음 확인 장소를 고른다.","ok":{},"next":"@resume"}]},{"id":"P44C3","title":"새벽 봉화의 심지","region":"재의 변경백령 외곽 봉화대","type":"여정의 단서","text":"봉화지기 라헤나는 젖은 심지를 바꾸고 있었다. “큰 불보다 제대로 된 신호가 중요해요.” 먼 산에 뜬 연기는 사람을 겁먹게 했지만 아직 침공의 증거는 아니었다.","choices":[{"text":"신호 절차와 보급 상태를 확인한다","auto":true,"result":"기름통과 심지를 세고 사용할 수 없는 물품에는 표시를 했다. 적이 온다는 소문에 장부가 흔들릴 필요는 없었다.","ok":{},"next":"@resume"},{"text":"지나가는 행상인에게 산길 소식을 묻는다","auto":true,"result":"행상인은 늑대 울음과 무장한 사람을 구분해서 설명했다. 들은 것과 직접 본 것을 섞지 않았다.","ok":{},"next":"@resume"}]}];
for(const ev of COR44_BRIDGES){
 if(EVENT_MAP[ev.id])throw Error('COR44 event ID collision '+ev.id);
 EVENTS.push(ev);EVENT_MAP[ev.id]=ev;
}
const COR44_RULES=Object.freeze({sideLimit:4,sideOffers:3,sideIntakeCloses:82,storyFocus:87,roamingCloses:118,closureOffered:90,finalChapter:138,softClosure:148,storyGrace:174});
// Keep old saves, ending flags, and old combat/day-gate key intact.
Object.assign(COR39_PACING,{
 sideIntakeCloses:COR44_RULES.sideIntakeCloses,
 storyFocus:COR44_RULES.storyFocus,
 roamingCloses:COR44_RULES.roamingCloses,
 closureOffered:COR44_RULES.closureOffered,
 finalChapter:COR44_RULES.finalChapter
});
Object.defineProperty(COR39_PACING,'lastTurn',{configurable:true,enumerable:true,get:function(){
 const legacy=state?.status==='active' && (state.cor44Legacy || (state?.version && !['0.0.44','0.0.45','0.0.46','0.0.47','0.0.48','0.0.49','0.0.50','0.0.51'].includes(state.version) && (state.days||0)>COR44_RULES.softClosure && !state.cor44));
 if(legacy)return state.travel?.storyNext?230:212; // earlier lives do not lose progress on loading
 const storyOpen=state?.status==='active'&&!state?.flags?.cor42MainCompleted&&
   (state?.travel?.storyNext||state?.travel?.mode==='story'||(state?.event&&COR11_STORY_IDS.has(state.event)));
 return storyOpen?COR44_RULES.storyGrace:COR44_RULES.softClosure;
}});
function cor44State(){
 if(!state)return null;
 const p=state.cor44??={mainEpisodes:0,beats:0,seenBetween:[],bridgeSeen:[],sideStarts:[]};
 p.mainEpisodes??=0;p.beats??=0;p.seenBetween??=[];p.bridgeSeen??=[];p.sideStarts??=[];
 return p;
}
function cor44Required(){
 if(!state?.route||state.flags?.cor42MainCompleted||!state.travel?.storyNext)return 0;
 const p=cor44State();
 if(!p.mainEpisodes||state.days>=COR39_PACING.sideIntakeCloses)return 0;
 if(state.days>=65)return 1;  // narrative accelerates naturally near the end
 return p.mainEpisodes<3?2:3;
}
function cor44Remaining(){const p=cor44State();return Math.max(0,cor44Required()-(p?.beats||0));}
function cor44Credit(id,mode){
 if(!state||!state.route)return;
 const p=cor44State();
 if(mode==='story'){
  p.mainEpisodes++;p.beats=0;p.seenBetween=[];return;
 }
 if(!['free','thread','reunion'].includes(mode)||id==='E003')return;  // visiting the market is not a new adventure
 // Repeatedly reopening the same encounter does not shorten the story every time.
 if(p.seenBetween.includes(id))return;
 p.seenBetween.push(id);p.beats=Math.min(5,p.beats+1);
 if(id.startsWith('P44')&&!p.bridgeSeen.includes(id))p.bridgeSeen.push(id);
}
const cor44OldCommit=commit;
commit=function(){if(state?.version && !['0.0.44','0.0.45','0.0.46','0.0.47','0.0.48','0.0.49','0.0.50','0.0.51'].includes(state.version) && (state.days||0)>COR44_RULES.softClosure)state.cor44Legacy=true;return cor44OldCommit();};
const cor44OldGoEvent=cor16GoEvent;
cor16GoEvent=function(id,mode){
 if(state?.event==='V100'&&!state.pending&&!state.combat&&EVENT_MAP[id]&&state.days<COR39_PACING.lastTurn)
   cor44Credit(id,mode);
 return cor44OldGoEvent(id,mode);
};
const cor44OldResume=cor16Resume;
cor16Resume=function(kind){
 if(kind==='story'&&cor44Remaining()>0){notify('아직 본편의 다음 단서가 모이지 않았습니다. 다른 이야기나 지역 조사를 진행해 주세요.');return;}
 return cor44OldResume(kind);
};
// Favour 2–3 complete sub-stories instead of offering 27 at once. Existing active/done threads are never erased.
function cor44StartedThreads(){
 const t=cor16Travel();const tracked=new Set(cor44State()?.sideStarts||[]);
 for(const [key,q] of Object.entries(t.threads||{}))if(q.status==='active'||q.status==='done')tracked.add(key);
 return tracked;
}
const cor44OldResumeThread=cor17ResumeThread;
cor17ResumeThread=function(key){
 const t=cor16Travel(),q=t.threads?.[key];
 if(!q)return;
 const started=cor44StartedThreads();
 if(q.status==='available'&& !started.has(key)&& (!cor96CanStart(key)||state.days>=COR39_PACING.sideIntakeCloses)){
  notify('새로운 긴 의뢰보다 이미 시작한 이야기를 마무리할 차례입니다.');return;
 }
 if(q.status==='available' && state.days>=(q.readyDay||0) && (!COR17_THREAD_DATA[state.route]||COR17_THREAD_DATA[state.route].some(x=>x.key===key&&(!x.requiresThread||t.threads[x.requiresThread]?.status==='done')))){
  const p=cor44State();if(!p.sideStarts.includes(key))p.sideStarts.push(key);
  q.status='active';
 }
 return cor44OldResumeThread(key);
};
cor17RenderThreads=function(section,btn){
 const t=cor16Travel(),metas=COR17_THREAD_DATA[state.route]||[],started=cor44StartedThreads();
 const unlocked={A:{'A:herbal':'E006','A:warehouse':'E009','A:errand':'E006'},B:{'B:mill':'B001','B:inn':'B003','B:errand':'B002'},C:{'C:shepherd':'C001','C:beacon':'C003','C:errand':'C002'}};
 const active=[],offers=[];
 for(const m of metas){
  const q=t.threads[m.key];if(!q||q.status==='done'||(m.requiresThread&&t.threads[m.requiresThread]?.status!=='done'))continue;
  if(q.status==='active'){active.push(m);continue;}
  if(state.days>=COR39_PACING.sideIntakeCloses||!cor96CanStart(m.key))continue;
  if(state.eventsSeen.includes(unlocked[state.route]?.[m.key]) || ((/:(?:cor34|cor36|cor37|cor38):/.test(m.key))&&state.wildernessUnlocked))offers.push(m);
 }
 const visible=[...active,...offers.slice(0,Math.max(0,COR44_RULES.sideOffers-active.length))];
 if(!visible.length)return;
 section(active.length?'이어 가는 부탁과 새로운 의뢰':'새로운 지역 의뢰');
 for(const m of visible){
  const q=t.threads[m.key],ready=state.days>=(q.readyDay||0);
  const place=COR16_PLACES[state.route]?.find(p=>p.id===m.place)?.name||'다른 길목';
  btn(m.name,(q.status==='active'?'이어지는 이야기':'새롭게 시작할 수 있는 부탁')+' · '+place+(ready?'':' · 다른 일을 진행한 뒤 후속 소식 도착'),()=>cor17ResumeThread(m.key),'cor17-thread',!ready);
 }
};
function cor44Bridge(){
 if(!state||!state.route||state.event!=='V100'||state.pending||state.combat)return;
 const p=cor44State();const choices=COR44_BRIDGES.filter(e=>e.id.startsWith('P44'+state.route)&&!p.bridgeSeen.includes(e.id));
 if(!choices.length){notify('새로운 단서가 필요한 때입니다. 지역 의뢰나 탐험에서 사람들을 만나 보세요.');return;}
 cor16GoEvent(choices[0].id,'free');
}
const cor44PreviousHub=cor16RenderHub;
cor16RenderHub=function(list){
 cor44PreviousHub(list);
 if(!state?.route)return;
 const p=cor44State(),remaining=cor44Remaining();
 const main=[...list.querySelectorAll('button')].find(b=>b.textContent?.includes('이전에 맺은 인연을 찾아간다'));
 const info=document.createElement('p');info.className='cor16-travel-note cor44-progress-note';
 const done=cor44StartedThreads().size;
 if(remaining>0){
  if(main){main.disabled=true;main.title='진행 중인 다른 이야기와 지역 조사로 다음 본편의 단서를 찾습니다';}
  info.textContent='다음 본편 소식까지 경험 '+remaining+'건이 필요합니다. 자유 모험·이미 진행 중인 의뢰·주변 인물과의 재회가 도움이 됩니다. (서브 시작 개수는 이야기 분량·플레이 선택에 따라 달라집니다)';
  const available=COR44_BRIDGES.some(e=>e.id.startsWith('P44'+state.route)&&!p.bridgeSeen.includes(e.id));
  if(available){
   const b=document.createElement('button');b.className='choice cor16-hub-choice cor44-prep-choice';
   b.innerHTML='<b>지역의 소식과 단서를 조사한다</b><span>기존 이야기로 이어질 인물·소문·기록을 찾아본다 · 전투 의무 없음</span>';
   b.onclick=()=>cor44Bridge();
   list.insertBefore(b,list.firstChild);
  }
 }else if(state.travel?.storyNext){
  info.textContent='본편의 다음 이야기가 열렸습니다. 지금 이어갈 수도 있고, 다른 삶을 먼저 경험할 수도 있습니다.';
 }else if(state.flags?.cor42MainCompleted){
  info.textContent='주요 여정을 이미 완수했습니다. 원한다면 새로운 삶을 시작하거나 남은 인연을 돌아볼 수 있습니다.';
 }else{
  info.textContent='이 여정의 길이는 실제 날짜와 다릅니다. 이동과 일상 사이에는 여러 날이나 계절이 흐를 수 있습니다.';
 }
 list.insertBefore(info,list.firstChild);
 $('scene-title').textContent='여정의 갈림길';
 // Rename only player-facing step counters; narrative dialogues retain real time references.
 for(const b of list.querySelectorAll('button')){
  const span=b.querySelector('span');if(span && span.textContent.includes('이동 시 하루 경과'))span.textContent=span.textContent.replace('이동 시 하루 경과','이동하면 행보 +1');
 }
};
const cor44PreviousRender=renderGame;
renderGame=function(){
 cor44PreviousRender();
 if(!state)return;
 const r=$('run-step');if(r)r.textContent=(state.route?ROUTE_LABELS[state.route]+' · ':'')+'행보 '+(state.days||1)+(state.days>=COR39_PACING.sideIntakeCloses?' · 마무리를 준비하는 여정':'');
};
cor39StatusNote=function(){
 if(!state)return '';
 const d=state.days||1;
 if(d>=COR39_PACING.lastTurn)return '이 생애의 마지막 갈림길이 열렸다.';
 if(d>=COR39_PACING.finalChapter)return '길게 이어진 여정을 정리할 때입니다. 미완료 본편과 의뢰가 우선입니다.';
 if(d>=COR39_PACING.roamingCloses)return '새로운 무작위 탐험보다는 맺은 약속과 결말을 살필 시기입니다.';
 if(d>=COR39_PACING.sideIntakeCloses)return '새로운 긴 서브 의뢰는 접수하지 않습니다. 이미 시작한 이야기의 후속 장면은 이어집니다.';
 if(d>=65)return '여정이 깊어졌습니다. 남은 본편과 관계가 서서히 결말을 향해 움직입니다.';
 return '';
};
window.__COR44_QA__=()=>({version:VERSION,steps:state?.days||null,units:'행보',rules:COR44_RULES,remaining:state?.route?cor44Remaining():0,mainEpisodes:state?.cor44?.mainEpisodes||0,beats:state?.cor44?.beats||0,sideStarted:state?.route?cor44StartedThreads().size:0,events:EVENTS.length,endings:Object.keys(ENDINGS).length,errors:audit()});

