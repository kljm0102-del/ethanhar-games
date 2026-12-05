/* COR v0.0.17: journey board; existing authored events retain their effects, dice, records. */
const COR16_PLACES={
 A:[{id:'capital',name:'왕도와 여관',risk:0,desc:'숙박·거래·사람들'},{id:'village',name:'길목 마을',risk:1,desc:'장터·작은 의뢰'},{id:'woods',name:'근교 숲',risk:3,desc:'탐험·야생의 위협'},{id:'road',name:'동쪽 교역로',risk:2,desc:'마차·행상인·낯선 여행자'}],
 B:[{id:'capital',name:'왕도와 여관',risk:0,desc:'숙박·거래·사람들'},{id:'village',name:'물길 마을',risk:1,desc:'농가·물레방아'},{id:'woods',name:'강가 숲길',risk:3,desc:'탐험·짐승의 위협'},{id:'road',name:'남쪽 수로',risk:2,desc:'선착장·수문·일꾼들'}],
 C:[{id:'capital',name:'왕도와 여관',risk:0,desc:'숙박·거래·사람들'},{id:'village',name:'북방 길목 마을',risk:1,desc:'피난민·보급 상점'},{id:'woods',name:'잿빛 산길',risk:3,desc:'늑대·도적·눈보라'},{id:'road',name:'북쪽 초소',risk:2,desc:'병사·불침번·호송대'}]
};
const COR16_SIDE={A:['V310','V311'],B:['V320','V321'],C:['V330','V331']};
const COR16_REUNION={A:'V201',B:'V202',C:'V203'};
/* COR v0.0.17: independent story threads, implicit journey rest, roaming NPCs. */
const COR17_THREAD_DATA={
 A:[
 {key:'A:herbal',name:'나디아의 약솥',start:'A301',nodes:['A301','A302','A303'],place:'village',hint:'약초꾼 나디아가 먼 마을까지 약재를 찾고 있다는 이야기가 들려온다.'},
 {key:'A:warehouse',name:'도적들의 창고',start:'A311',nodes:['A311','A312','A321','A313'],place:'road',hint:'옛 국도의 비어 있는 창고에 수상한 사람들이 모인다는 소식이 돈다.'},
 {key:'A:errand',name:'버드나무 아래의 부탁',start:'V310',nodes:['V310','V311'],place:'village',hint:'장터로 향하는 길에서 약재 꾸러미를 맡아줄 사람을 찾는다.'}
 ],
 B:[
 {key:'B:mill',name:'물레방앗간의 물',start:'B301',nodes:['B301','B302','B303'],place:'village',hint:'방앗간 사람들이 수로의 물을 두고 다툰다는 소식이 전해진다.'},
 {key:'B:inn',name:'아린의 여관',start:'B311',nodes:['B311','B312','B321','B313'],place:'road',hint:'운하 곁 작은 여관이 빚 때문에 문을 닫을 위기에 놓였다.'},
 {key:'B:errand',name:'잠긴 수문의 부탁',start:'V320',nodes:['V320','V321'],place:'road',hint:'수문을 살피는 일꾼이 일손을 구한다.'}
 ],
 C:[
 {key:'C:shepherd',name:'양치기 베라의 겨울',start:'C301',nodes:['C301','C302','C303'],place:'village',hint:'북쪽 마을로 피신한 양치기가 남은 가축을 걱정하고 있다.'},
 {key:'C:beacon',name:'두 번째 봉화',start:'C311',nodes:['C311','C312','C321','C313'],place:'road',hint:'오래된 봉화대의 불빛을 보았다는 병사의 말이 퍼진다.'},
 {key:'C:errand',name:'잃어버린 가방',start:'V330',nodes:['V330','V331'],place:'village',hint:'호송대가 잃어버린 보급 가방을 찾는다.'}
 ]
};
function cor17MetaForEvent(id){return (COR17_THREAD_DATA[state?.route]||[]).find(m=>m.nodes.includes(id))||null;}
function cor17SetupThreads(t){
 if(!t.threads)t.threads={};
 for(const m of COR17_THREAD_DATA[state.route]||[]){
  if(t.threads[m.key])continue;
  const visited=m.nodes.filter(id=>state.eventsSeen?.includes(id));
  const finished=visited.includes(m.nodes[m.nodes.length-1]) && state.event!==m.nodes[m.nodes.length-1];
  // Legacy visits: never discard a player's established progress.
  let next=m.start;
  if(visited.length){const furthest=Math.max(...visited.map(id=>m.nodes.indexOf(id)));next=m.nodes[Math.min(furthest+1,m.nodes.length-1)];}
  const complete=finished || (visited.includes(m.nodes[m.nodes.length-1]) && state.event!==m.nodes[m.nodes.length-1]);
  const legacy=t.sideNext&&m.nodes.includes(t.sideNext);
  t.threads[m.key]={next:legacy?t.sideNext:next,status:complete?'done':visited.length?'active':'available',readyDay:0,visits:visited.length};
 }
 if(t.mode==='side'&&t.activeEvent){const m=cor17MetaForEvent(t.activeEvent);if(m){t.mode='thread';t.activeThread=m.key;}}
 t.npcMeetings??={}; t.lastPassage??=null;
}
function cor17Passage(from,to,route){
 const code=from+'>'+to;
 const passages={
  'capital>village':'성벽을 뒤로한 뒤 첫날 밤은 길가의 작은 민가에서 보냈다. 이튿날, 처마에서 떨어지는 물방울 소리를 들으며 다시 신발 끈을 조였다.',
  'capital>road':'도시의 불빛이 보이지 않을 무렵, 일행은 마른 풀 위에 자리를 펴고 밤을 보냈다. 새벽에는 수레 자국을 따라 다시 걸음을 옮겼다.',
  'capital>woods':'그날 밤은 먼 마을의 헛간에서 몸을 녹였다. 다음 날 길이 숲으로 접어들자 도끼질 소리마저 희미해졌다.',
  'village>road':'작은 마을에서 물과 식량을 보충한 뒤 길을 이었다. 낯선 상인과 짧은 말을 섞는 사이, 지평선에는 다음 숙영지의 연기가 피어올랐다.',
  'village>capital':'길모퉁이의 민가에서 하룻밤을 보낸 뒤 다시 왕도의 성벽을 보았다. 시장에서는 어제 없던 상인이 새로운 자리를 차지하고 있었다.',
  'road>village':'걷는 날과 잠드는 밤이 몇 번인가 교차하고, 마침내 지붕들이 보이기 시작했다. 우물가에는 낯선 여행자의 얼굴을 살피는 아이들이 모여 있었다.',
  'road>woods':'큰길이 끝나는 곳에서 일행은 숲 가장자리의 초막에 기대 잠을 청했다. 동틀 무렵 나무 사이로 이어진 좁은 길을 찾았다.',
  'woods>road':'숲을 벗어나기까지 몇 번이나 구불거리는 길을 돌아야 했다. 길가 모닥불에서 옷을 말린 다음 날, 바퀴 자국이 다시 눈에 들어왔다.',
  'woods>village':'숲 가장자리를 돌아 작은 마을의 첫 굴뚝을 찾았다. 밤새 말렸던 망토에는 아직 나뭇잎 냄새가 남아 있었다.',
  'road>capital':'긴 여정을 마친 수레들이 도시로 향했다. 당신도 중간 숙영지에서 밤을 보낸 뒤 성문을 통과했다.',
  'village>woods':'여행길의 소박한 아침 식사를 마치고 숲길로 들어섰다. 뒤로는 농가의 지붕이 차츰 낮아졌다.',
  'woods>capital':'이튿날 아침 숲을 빠져나오자 멀리 왕도의 탑이 보였다. 숙소를 찾아 저녁을 보내고 나서야 사람들을 만날 수 있었다.'
 };
 return passages[code]||'여정에는 걷는 날과 밤을 보내는 시간이 자연스럽게 따라붙었다. 멀고 가까운 마을을 거쳐, 약속한 장소에 닿았다.';
}
function cor17PlaceForEvent(id){
 const m=cor17MetaForEvent(id);if(m)return m.place;
 if(id==='V100')return null;
 if(['E001','E002','E003','E004','A000','B000','C000','R000','A201','A202','A203','B201','B202','C201','C202','B001','C001'].includes(id))return 'capital';
 if(/^E00[5-9]$/.test(id)||['A204','A205','A206','B203','B204','C203','C204','A401','A402','C401','C402'].includes(id))return 'road';
 if(['E010','E011','E012','E021','E022','A207','A208','A209','A210','A211','A212','B205','B206','B207','B208','C205','C206','C207','C208','B002','B003','B004','C002','C003','C004'].includes(id))return 'village';
 const region=EVENT_MAP[id]?.region||'';
 if(/숲|습지|산길|절벽/.test(region))return 'woods';
 if(/여관|약방|마을|물레|농장/.test(region))return 'village';
 if(/왕도|궁전|저택/.test(region))return 'capital';
 if(/교역|국도|길목|운하|초소|다리|국경|도로/.test(region))return 'road';
 return null;
}
function cor17AlignStoryPlace(id,mode){
 if(!state?.route||!['story','thread'].includes(mode))return;
 const t=cor16Travel(),next=cor17PlaceForEvent(id);
 if(!next||next===t.place){t.lastPassage=null;return;}
 const from=t.place;t.place=next;t.visited.push(next);
 t.lastPassage={forEvent:id,text:cor17Passage(from,next,state.route)};
 logText('[이동] '+cor16Where().name+'에 도착했다.');
}
function cor17NarrativeForEvent(ev){
 const raw=ev.id==='V100'?cor16Narrative():ev.id.startsWith('V20')?cor16ReunionText(ev):eventNarrative(ev);
 const note=state.travel?.lastPassage;
 const narrative=cor35Context(ev,raw);return note?.forEvent===ev.id?note.text+'\n\n'+narrative:narrative;
}
function cor17RenderThreads(section,btn){
 const t=cor16Travel(),metas=COR17_THREAD_DATA[state.route]||[];
 const unlocked={A:{'A:herbal':'E006','A:warehouse':'E009','A:errand':'E006'},B:{'B:mill':'B001','B:inn':'B003','B:errand':'B002'},C:{'C:shepherd':'C001','C:beacon':'C003','C:errand':'C002'}};
 const todo=metas.filter(m=>t.threads[m.key]?.status!=='done' && (!m.requiresThread||t.threads[m.requiresThread]?.status==='done')&&(t.threads[m.key]?.status==='active'||(state.days<COR39_PACING.sideIntakeCloses&&(state.eventsSeen.includes(unlocked[state.route]?.[m.key])||((m.key.includes(':cor34:')||m.key.includes(':cor36:')||m.key.includes(':cor37:')||m.key.includes(':cor38:'))&&state.wildernessUnlocked)))));
 if(!todo.length)return;
 section('길 위에서 이어지는 이야기');
 for(const m of todo){
  const q=t.threads[m.key],ready=state.days>=(q.readyDay||0);
  const progress=q.status==='active'?'전에 만난 사람의 소식 · 이어지는 사건':'새로운 부탁 · 원할 때 시작';
  const place=COR16_PLACES[state.route]?.find(p=>p.id===m.place)?.name||'다른 길목';
  const availability=ready?' · 여행하다 들려온 소식을 따라갈 수 있음':' · 다른 일을 하며 하루를 보내면 다시 만날 수 있음';
  btn(m.name,progress+' · '+place+availability,()=>cor17ResumeThread(m.key),'cor17-thread',!ready);
 }
}
function cor17ResumeThread(key){
 const t=cor16Travel(),m=(COR17_THREAD_DATA[state.route]||[]).find(x=>x.key===key),q=t.threads[key];
 if(!m||!q||q.status==='done'||(q.status==='available'&&state.days>=COR39_PACING.sideIntakeCloses)||state.days<(q.readyDay||0)||(m.requiresThread&&t.threads[m.requiresThread]?.status!=='done'))return;
 t.activeThread=key;t.sideNext=null;
 cor16GoEvent(q.next||m.start,'thread');
}
function cor17ThreadResult(next){
 const t=cor16Travel(),m=(COR17_THREAD_DATA[state.route]||[]).find(x=>x.key===t.activeThread);
 if(!m)return false;
 const q=t.threads[m.key];q.visits=(q.visits||0)+1;
 if(next==='@side'||next==='V100'||!m.nodes.includes(next)){
  q.status='done';q.next=null;q.readyDay=0;
 }else{
  q.status='active';q.next=next;q.readyDay=state.days>=COR39_PACING.storyFocus?state.days:state.days+1;
 }
 t.mode=null;t.activeEvent=null;t.activeThread=null;state.storyReturn=null;state.sideQuestActive=false;
 cor16Hub();return true;
}
function cor17MainOffersSide(next,pending){
 const m=cor17MetaForEvent(next);
 if(!m||!pending.sideReturn)return false;
 const t=cor16Travel();if(t.threads[m.key]?.status==='available'&&!cor96CanStart(m.key))return false;
 if(t.threads[m.key]?.status==='available'){const p=cor44State();if(!p.sideStarts.includes(m.key))p.sideStarts.push(m.key);}
 t.storyNext=pending.sideReturn;t.activeThread=m.key;t.mode='thread';t.activeEvent=next;
 t.threads[m.key].status='active';t.threads[m.key].next=next;
 state.storyReturn=null;state.sideQuestActive=false;
 cor17AlignStoryPlace(next,'thread');
 state.event=next;state.days++;if(!state.eventsSeen.includes(next))state.eventsSeen.push(next);
 logText('— '+EVENT_MAP[next].title+' —');if(!commit())return true;renderGame();window.scrollTo(0,0);return true;
}
function cor17NPCPlace(){const route=state.route;const lists={A:['road','village','capital'],B:['road','capital','village'],C:['village','road','capital']};return (lists[route]||lists.A)[Math.floor(state.days/3)%3];}
function cor17NPCReady(){const t=cor16Travel();return t.place===cor17NPCPlace() && state.days-(t.npcMeetings[state.route]||0)>=2;}
function cor17NPCHint(){const place=cor17NPCPlace();const p=(COR16_PLACES[state.route]||COR16_PLACES.A).find(x=>x.id===place);return p?.name||'여행길';}

function cor16Travel(){if(!state)return null;state.travel??={place:'capital',storyNext:null,sideNext:null,mode:null,visited:[],counts:{},reunions:0,daysRoaming:0};cor17SetupThreads(state.travel);return state.travel;}
function cor16Where(){const tr=cor16Travel();return (COR16_PLACES[state.route]||COR16_PLACES.A).find(x=>x.id===tr.place)||COR16_PLACES.A[0];}
function cor16CanRoam(){return !!state?.wildernessUnlocked && !!state?.route;}
function cor16StoryResumeLabel(){const id=state.travel?.storyNext;const ev=id&&EVENT_MAP[id];return ev?.title||'이야기의 다음 장';}
function cor16Hub(){if(state.days>=COR39_PACING.lastTurn){state.event='V100';if(cor39Finale())return;}const t=cor16Travel();t.mode=null;t.activeThread=null;state.event='V100';state.combat=null;t.lastPassage=null;/* Returning to the board is a menu choice, NOT another day of travel or mandatory lodging. */if(!commit())return;renderGame();window.scrollTo(0,0);}
function cor16GoEvent(id,mode){if(!requireFresh()||state.pending||state.event!=='V100'||!EVENT_MAP[id])return;if(state.days>=COR39_PACING.lastTurn){cor39Finale();return;}const t=cor16Travel();t.mode=mode;t.activeEvent=id;cor17AlignStoryPlace(id,mode);state.event=id;state.combat=null;state.days++;if(!state.eventsSeen.includes(id))state.eventsSeen.push(id);logText('— '+EVENT_MAP[id].title+' —');if(id==='E007'&&!state.combat)state.combat={enemyHp:2,round:0};if(id==='E010'&&state.flags.promiseMarena){state.flags.promiseReachedVillage=true;logText('[서약] 약방에 도착했다.');}if(id==='E022'&&state.flags.promiseVerified){state.flags.promiseFulfilled=true;}if(COR11_MONSTER_IDS.includes(id)||id==='P51C04'||/^P56[ABC](03|05)$/.test(id))state.combat=cor18CombatInit(id);
 if(!commit())return;renderGame();window.scrollTo(0,0);
}
function cor16Move(id){if(!requireFresh()||state.pending||state.event!=='V100')return;if(state.days>=COR39_PACING.lastTurn){cor39Finale();return;}const t=cor16Travel(),p=(COR16_PLACES[state.route]||COR16_PLACES.A).find(x=>x.id===id);if(!p||p.id===t.place)return;t.place=id;t.visited.push(id);t.lastPassage=null;state.days++;t.daysRoaming++;if(state.days>=COR39_PACING.lastTurn){cor39Finale();return;}logText('[이동] '+p.name+'에 도착했다.');if(!commit())return;renderGame();}
function cor16Rest(){if(!requireFresh()||state.pending||state.event!=='V100')return;if(state.days>=COR39_PACING.lastTurn){cor39Finale();return;}const t=cor16Travel(),area=cor16Where(),outdoors=area.id==='road'||area.id==='woods',price=outdoors?10:20,heal=outdoors?1:Math.max(0,state.maxHp-state.hp);if(state.hp>=state.maxHp){notify('체력이 가득해 추가 휴식으로 회복할 상처가 없습니다.');return;}if(state.gold<price){notify((outdoors?'야영 식량':'숙박비')+' '+price+'G가 부족합니다. 이야기 진행에는 숙박이 필요하지 않습니다.');return;}const before=state.hp;state.gold-=price;state.hp=Math.min(state.maxHp,state.hp+heal);state.days++;t.daysRoaming++;if(state.days>=COR39_PACING.lastTurn){cor39Finale();return;}logText('[추가 휴식] '+area.name+'에서 '+(outdoors?'야외 야영':'여관 숙박')+'으로 '+before+' → '+state.hp+' HP를 회복했다. (비용 '+price+'G)');if(!commit())return;renderGame();}

