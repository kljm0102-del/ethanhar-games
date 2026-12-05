/* COR v0.0.70 — 첫 거점 네트워크. 전역 1개 메인 여정 유지; 방문은 모든 지역 가능.
 * `travel.place` remains a legacy terrain class; `travel.cor60Node` is the real place.
 * Each move is one directly connected leg, not a free teleport. */
const COR60_NODES=Object.freeze({
 home:{name:'첫 여정의 마을',area:'village',region:'HOME',risk:0,desc:'출발한 길목 · 작은 생업과 주민들의 생활',neighbors:['capital'],passage:'초라한 지붕과 익숙한 우물 곁에서 사람들이 하루를 보낸다.'},
 capital:{name:'로스반트 왕도',area:'capital',region:'CORE',risk:0,desc:'광장·여관·길드와 드문 장터 · 왕궁은 별도의 특별 장소',neighbors:['home','eastroad','southroad','northroad'],passage:'여러 지방의 마차와 방문객이 성문으로 들어선다. 왕궁은 높은 담 너머로 보일 뿐이다.'},
 eastroad:{name:'동부 곡물 교역로',area:'road',region:'A',risk:2,desc:'황금 들판 방면 호송과 교역',neighbors:['capital','eastvillage'],passage:'밀 냄새가 묻은 바람 사이로 수레가 오고 간다.'},
 eastvillage:{name:'황금 들판 접경 마을',area:'village',region:'A',risk:1,desc:'곡물 시장·주민 이야기·지역 의뢰',neighbors:['eastroad','eastwoods'],passage:'곡식 창고의 문이 열리고, 서로 다른 깃발의 여행객들이 인사를 나눈다.'},
 eastwoods:{name:'동부 변두리 숲',area:'woods',region:'A',risk:3,desc:'사냥·폐허 조사·고위험 탐험',neighbors:['eastvillage'],passage:'마을 밖 마지막 밭고랑 너머로 짙은 수풀이 이어진다.'},
 southroad:{name:'남부 수로 교역길',area:'road',region:'B',risk:2,desc:'수문과 뱃사공, 육상 운송',neighbors:['capital','southvillage'],passage:'습기를 머금은 길을 따라 멀리 하역장의 종소리가 들린다.'},
 southvillage:{name:'발트하펜 수로 마을',area:'village',region:'B',risk:1,desc:'물레방앗간·수문 기술자·지역 의뢰',neighbors:['southroad','southwoods'],passage:'좁은 수로 양쪽에서 기술자와 주민들이 짧은 인사를 건넨다.'},
 southwoods:{name:'발트하펜 강변 숲길',area:'woods',region:'B',risk:3,desc:'폐수로 탐험·야생의 위험',neighbors:['southvillage'],passage:'물풀과 축축한 흙 사이로 오래된 나무다리의 흔적이 남았다.'},
 northroad:{name:'북방 방어령 관문길',area:'road',region:'C',risk:2,desc:'왕국군과 변경백군의 물자 호송',neighbors:['capital','northvillage'],passage:'바람이 더 차가워지고 군수 마차가 비탈을 천천히 오른다.'},
 northvillage:{name:'재의 변경백령 관문 마을',area:'village',region:'C',risk:1,desc:'보급·수선·숙식·초소 소식',neighbors:['northroad','northwoods'],passage:'담장 곁 수리공들과 병사의 가족들이 장작을 옮긴다.'},
 northwoods:{name:'북방 잿빛 산길',area:'woods',region:'C',risk:3,desc:'실종자 수색·험한 원정·강적',neighbors:['northvillage'],passage:'변경의 마지막 집을 지나면 잿빛 바위와 바람만 이어진다.'}
});
const COR60_DEST=Object.freeze({A:{road:'eastroad',village:'eastvillage',woods:'eastwoods'},B:{road:'southroad',village:'southvillage',woods:'southwoods'},C:{road:'northroad',village:'northvillage',woods:'northwoods'}});
const cor60OldCreateState=createState;
createState=function(name,origin){const next=cor60OldCreateState(name,origin);next.cor60NewLife='home';return next;};
function cor60Ensure(){
 if(!state?.route)return null;
 const t=cor16Travel();
 if(COR60_NODES[t.cor60Node])return t.cor60Node;
 const tr=COR60_DEST[state.route]||COR60_DEST.A;
 const legacy={capital:'capital',road:tr.road,village:tr.village,woods:tr.woods};
 t.cor60Node=state.cor60NewLife==='home'?'home':(legacy[t.place]||'capital');
 t.cor60Visited=Array.isArray(t.cor60Visited)?t.cor60Visited:[t.cor60Node];
 t.cor60History=Array.isArray(t.cor60History)?t.cor60History:[];
 t.cor60LastJourney=null;
 t.place=COR60_NODES[t.cor60Node].area;
 return t.cor60Node;
}
function cor60Location(){const id=cor60Ensure();return id?COR60_NODES[id]:null;}
function cor60AtQuestRegion(){return !!state?.route && cor60Location()?.region===state.route;}
function cor60EventDestination(id,mode){
 if(mode==='story'){
  const p=cor17PlaceForEvent(id);
  if(p==='capital')return 'capital';
  if(p&&COR60_DEST[state.route]?.[p])return COR60_DEST[state.route][p];
  return (COR60_DEST[state.route]||COR60_DEST.A).village;
 }
 if(mode==='thread'){
  const m=cor17MetaForEvent(id);
  if(m)return COR60_DEST[state.route]?.[m.place]||'capital';
 }
 return null;
}
function cor60Allowed(id,mode){const dest=cor60EventDestination(id,mode);return !dest||cor60Ensure()===dest;}
function cor60Hint(id,mode){const dest=cor60EventDestination(id,mode);return dest?('이 사건은 '+COR60_NODES[dest].name+'에서 이어집니다. 현재 거점에서 연결된 길을 따라 이동하세요.'):'현재 위치에서 진행할 수 없는 의뢰입니다.';}
const cor60OriginalWhere=cor16Where;
cor16Where=function(){if(!state?.route)return cor60OriginalWhere();const loc=cor60Location();if(!loc)return cor60OriginalWhere();return {...cor60OriginalWhere(),id:loc.area,name:loc.name,desc:loc.desc,risk:loc.risk};};
const cor60OriginalAlign=cor17AlignStoryPlace;
cor17AlignStoryPlace=function(id,mode){if(!state?.route||!state.travel?.cor60Node)return cor60OriginalAlign(id,mode);
 // Place changes only after choosing a connected road. A dialogue does not silently teleport.
 state.travel.lastPassage=null;
};
const cor60PreviousGo=cor16GoEvent;
cor16GoEvent=function(id,mode){
 if(state?.route&&state.event==='V100'&&!(state?.cor150?.storyChosen&&mode==='story')&&!cor60Allowed(id,mode))return notify(cor60Hint(id,mode));
 if(state?.route&&/^P(4[5-9]|5[0-7])[ABC]/.test(id)&&!(state?.cor150?.storyChosen&&mode==='story')&&!cor60AtQuestRegion()&&id!=='P45'+state.route+'0')return notify('이 사건의 사람과 단서는 다른 거점에 있습니다. 해당 장소로 이동한 뒤 이어 가세요.');
 if(state?.route&&id==='P59SHOP'&&state.cor59Market)state.cor59Market.cor60Node=cor60Ensure();
 return cor60PreviousGo(id,mode);
};
const cor60PrevResume=cor16Resume;
cor16Resume=function(kind){if(kind==='story'&&state?.travel?.storyNext&&!state?.cor150?.storyChosen&&!cor60Allowed(state.travel.storyNext,'story'))return notify(cor60Hint(state.travel.storyNext,'story'));return cor60PrevResume(kind);};
const cor60PrevThread=cor17ResumeThread;
cor17ResumeThread=function(key){const m=(COR17_THREAD_DATA[state?.route]||[]).find(x=>x.key===key);if(m){const ev=state?.travel?.threads?.[key]?.next||m.start;if(!cor60Allowed(ev,'thread'))return notify(cor60Hint(ev,'thread'));}return cor60PrevThread(key);};
function cor60Move(dest){
 if(!requireFresh()||!state?.route||state.status!=='active'||state.event!=='V100'||state.pending||state.combat)return false;
 if(state.days>=COR39_PACING.finalChapter)return notify('지금은 새 지역으로 출발하기보다 진행 중인 삶을 마무리할 시기입니다.'),false;
 const start=cor60Ensure(),old=COR60_NODES[start],next=COR60_NODES[dest];
 if(!next||!old.neighbors.includes(dest))return notify('직접 연결된 길만 이동할 수 있습니다. 경유지를 먼저 방문해 주세요.'),false;
 const t=cor16Travel();t.cor60Node=dest;t.place=next.area;t.cor60Visited??=[start];if(!t.cor60Visited.includes(dest))t.cor60Visited.push(dest);
 t.cor60History??=[];t.cor60History.push({from:start,to:dest,step:state.days+1});t.cor60History=t.cor60History.slice(-80);
 t.visited??=[];t.visited.push(next.area);
 t.cor60LastJourney='[이동] '+old.name+'에서 '+next.name+'(으)로 이동했다. '+next.passage;
 t.lastPassage=null;t.daysRoaming=(t.daysRoaming||0)+1;state.days++;
 // Any stall met at the previous location expires on travelling.
 state.cor59Market=null;state.cor58Trader=null;
 logText('[여정] '+old.name+' → '+next.name+'.');
 if(state.days>=COR39_PACING.lastTurn){cor39Finale();return true;}
 if(!commit())return false;renderGame();return true;
}
// Match merchant encounters to the settlement where the encounter actually happened.
const cor60PreviousMarketOpen=cor59MarketOpen;
cor59MarketOpen=function(){const old=cor60PreviousMarketOpen();if(!old)return false;const x=state?.cor59Market;if(x?.cor60Node&&x.cor60Node!==cor60Ensure())return false;return true;};
// Each visited region has its own mundane stock list. No high-end wares are guaranteed.
const COR60_HOME_STALL=Object.freeze({name:'첫 여정 마을의 작은 장터',desc:'먼 길용 기본 물건을 어쩌다 펼쳐 놓는 간이 가판.',core:['IT-W01','IT-B01','IT-C01','IT-C02'],other:['IT-H01','IT-F01','IT-O01'],rotation:2});
const cor60PrevMarketInfo=cor47MarketInfo;
cor47MarketInfo=function(route,place){
 if(!state?.route||!cor59MarketOpen())return null;
 const loc=cor60Location();
 if(loc?.region==='HOME')return place==='village'?COR60_HOME_STALL:null;
 if(loc?.region==='A'||loc?.region==='B'||loc?.region==='C')return COR47_MARKETS[loc.region]?.[place]||null;
 return cor60PrevMarketInfo(route,place);
};
// Do not share one town's market stock with another even when both are 'village'.
const cor60PreviousMarketKey=cor47Key;
cor47Key=function(){return cor60PreviousMarketKey()+'@'+(cor60Ensure()||'legacy');};
const cor60PrevNarrative=cor16Narrative;
cor16Narrative=function(){const old=cor60PrevNarrative(),loc=cor60Location(),t=state?.travel;
 return (loc?loc.passage+'\n\n':'')+(t?.cor60LastJourney?t.cor60LastJourney+'\n\n':'')+old;
};
const cor60PreviousHub=cor16RenderHub;
cor16RenderHub=function(list){
 cor60Ensure();cor60PreviousHub(list);
 if(!state?.route||state.event!=='V100')return;
 const id=cor60Ensure(),loc=COR60_NODES[id];
 // Replace the four terrain-teleport buttons supplied by the legacy hub.
 const legacyNames=(COR16_PLACES[state.route]||COR16_PLACES.A).map(p=>p.name);
 for(const b of [...list.querySelectorAll('button.cor16-hub-choice')]){
  let head=(b.querySelector('b')?.textContent||'').replace(/^●\s*/,'');
  if(legacyNames.includes(head))b.remove();
 }
 const head=document.createElement('div');head.className='cor16-hub-label';head.textContent='현재 거점 · '+loc.name;
 const info=document.createElement('p');info.className='cor16-travel-note cor60-travel-info';
 info.textContent=loc.desc+' · 방문 '+(state.travel.cor60Visited?.length||1)+'개 거점 · 이동은 연결된 길만 가능하며 1행보를 사용합니다.';
 list.prepend(info);list.prepend(head);
 if(state.days<COR39_PACING.finalChapter){
  const section=document.createElement('div');section.className='cor16-hub-label';section.textContent='다음 목적지 · 되돌아갈 수도 있습니다.';
  list.insertBefore(section,info.nextSibling);
  let anchor=section;
  for(const dest of loc.neighbors){const node=COR60_NODES[dest],b=document.createElement('button');
   b.className='choice cor16-hub-choice cor60-travel-button';
   b.innerHTML='<b>'+escapeHTML(node.name)+'(으)로 이동</b><span>'+escapeHTML(node.desc)+' · 이동 1행보'+((state.travel.cor60Visited||[]).includes(dest)?' · 재방문':'')+'</span>';
   // Deliberately a single connected leg. No encounter on the road is guaranteed.
   b.onclick=()=>cor60Move(dest);anchor.after(b);anchor=b;
  }
 }
 // Generic route-specific main quests and side quests can only start at their scene's settlement.
 for(const b of [...list.querySelectorAll('button.cor17-thread')]){
  const label=b.querySelector('b')?.textContent||'';
  const meta=(COR17_THREAD_DATA[state.route]||[]).find(x=>x.name===label);
  const next=meta?(state.travel.threads?.[meta.key]?.next||meta.start):null;
  if(next&&!cor60Allowed(next,'thread')){b.disabled=true;b.title=cor60Hint(next,'thread');b.querySelector('span')?.append(' · '+COR60_NODES[cor60EventDestination(next,'thread')].name+'에서 진행');}
 }
 for(const b of [...list.querySelectorAll('button.cor16-hub-choice')]){
  if((b.querySelector('b')?.textContent||'').includes('이전에 맺은 인연을 찾아간다')&&state.travel.storyNext&&!cor60Allowed(state.travel.storyNext,'story')){
   b.disabled=true;b.title=cor60Hint(state.travel.storyNext,'story');
  }
 }
 // v0.0.70 does NOT unlock B/C main quests inside an A playthrough. Travel and minor encounters work everywhere.
 const note=document.createElement('p');note.className='cor16-travel-note cor60-scope-note';
 note.textContent=loc.region==='HOME'?'작은 고향길 거점입니다. 지역 의뢰와 큰 사건은 다른 마을·도시를 직접 방문해야 찾을 수 있습니다.':loc.region==='CORE'?'왕도에서는 소문과 교역을 찾을 수 있지만, 왕궁 입장은 특별한 사건이어야 가능합니다.':loc.region!==state.route?'다른 지역을 방문했습니다. 이곳에서는 탐험과 일상 사건을 만날 수 있습니다. 다른 지역의 메인 여정은 아직 이번 생애에 추가로 시작할 수 없습니다.':'현재 선택한 여정의 지역입니다. 진행 중인 사건을 이어갈 수 있습니다.';
 list.appendChild(note);
};
const cor60PreviousRender=renderGame;
renderGame=function(){if(state?.route)cor60Ensure();cor60PreviousRender();if(state?.route&&$('run-step'))$('run-step').textContent+=' · '+COR60_NODES[cor60Ensure()].name;};
window.__COR60_QA__=()=>({version:VERSION,node:state?.route?cor60Ensure():null,visited:state?.travel?.cor60Visited||[],history:state?.travel?.cor60History||[],route:state?.route,events:EVENTS.length,endings:Object.keys(ENDINGS).length,items:ITEMS.length,audit:audit()});

/* COR v0.0.70 — canonical-world grounded organic settlement network.
 * Added to untouched v0.0.60 release. New toponyms are COR-local inventions,
 * NOT new nations or established shared-world canon.
 * Legacy story anchors stay at the original four area/route positions.
 */
const COR61_EXTRA=Object.freeze({
 wayside:{name:'왕국 서가도 초입 마을',area:'village',region:'HOME',risk:1,desc:'방앗간·호송객 숙소·왕도 남쪽으로 우회하는 샛길',passage:'풍차보다 작은 물레방아가 돌아간다. 왕도에서 남쪽으로 가던 마부들이 이곳에서 짐과 말을 바꾼다.'},
 easttown:{name:'황금 들판 곡창 소도시',area:'village',region:'A',risk:1,desc:'연맹 안의 곡물 집산지 · 농가와 중간상인의 장터',passage:'광장에는 곡물의 품질을 매기는 길드 서기와 농가 대표가 함께 서 있다. 혁명 이후 새 계약서가 돌지만, 오랜 부채는 저절로 사라지지 않았다.'},
 southtown:{name:'발트하펜 수문 장터',area:'village',region:'B',risk:1,desc:'도시동맹의 수운 교역 거점 · 기술자와 하역 일꾼',passage:'물살을 조절하는 철제 톱니와 삐걱거리는 화물 수레가 뒤섞인다. 이곳은 발트하펜 도시동맹의 여러 도시를 잇는 중간 장터이지 독립된 새 국가가 아니다.'},
 northtown:{name:'재의 변경백령 군수 관문촌',area:'village',region:'C',risk:1,desc:'왕국군·변경백군의 공동 방어 보급로 · 수리와 숙박',passage:'갑옷을 고치는 망치질과 솥에서 끓는 수프 냄새가 섞인다. 왕실 병사와 변경백의 병사가 같은 관문을 지키고 민간 수선공이 물자를 댄다.'},
 crossford:{name:'내륙 낮은 돌나루',area:'road',region:'B',risk:2,desc:'황금 들판과 남쪽 수운 교역의 민간 지름길 · 계절마다 수위 변동',passage:'낮은 돌나루에는 장마로 닳아버린 수위 눈금이 남았다. 넓은 왕도 대신 남쪽으로 곡물을 보내려는 마차들이 이곳에 모인다.'},
 ridgepass:{name:'북동 구릉길',area:'road',region:'C',risk:3,desc:'북방 보급로와 동부 곡물길을 잇는 험한 지름길 · 순찰 드묾',passage:'산맥 아래 구릉을 따라 길이 급하게 휘어진다. 경비대 초소에서는 보이지 않는 골짜기지만, 북방에 곡물을 빨리 보내려는 이들은 이 길을 기억한다.'}
});
const COR61_NODES=Object.freeze(Object.fromEntries([...Object.entries(COR60_NODES),...Object.entries(COR61_EXTRA)].map(([k,v])=>[k,{...v,neighbors:[]}])));
const COR61_EDGE_ROWS=[
 ['home','capital',1,3,'왕도 순찰로','“성문으로 가는 큰길은 왕실 순찰대가 자주 살피지요.” 여관 주인이 낡은 통행증을 접어 돌려준다.'],
 ['home','wayside',1,9,'방앗간 샛길','“밀가루를 실은 마차와 같이 가세요. 비가 오면 흙길이 질척입니다.” 방앗간 주인이 당부한다.'],
 ['wayside','capital',1,7,'서가도 합류길','왕도의 길을 표시한 작은 돌비가 있다. 마부가 “큰길로 다시 합류하면 초소의 눈이 닿아요.” 하고 손짓한다.'],
 ['wayside','southroad',2,19,'마차 샛길','“남쪽 수운 길까지 돌아가지 않아도 되지요. 대신 여긴 호위가 드뭅니다.” 여행 상인이 말했다.'],
 ['capital','eastroad',1,4,'왕실 동부 대로','“동문 근처는 왕실 순찰이 잦아요. 느린 수레 때문에 길이 막혀도 밤이 덜 무섭습니다.” 역참지기가 설명한다.'],
 ['eastroad','eastvillage',2,8,'호송대가 다니는 곡물길','“하루 이틀 여유를 잡으세요. 농민의 수레와 길드 호송대가 같은 길을 씁니다.” 마부가 말했다.'],
 ['eastvillage','eastwoods',1,30,'농경지 밖 숲길','“창고에서 멀어질수록 표지판이 없어요. 저녁 전에 나올 자신이 없으면 들어가지 마세요.” 농부가 경고한다.'],
 ['eastvillage','easttown',1,9,'연맹 농가 연결길','“이곳에서 곡물을 계량받아 가면 동쪽 소도시의 길드 창고가 값을 매겨 줍니다.” 농가 대표가 말한다.'],
 ['easttown','eastwoods',1,26,'초지와 숲의 경계','“지름길이라고 숲을 가로지르는 상인도 있어요. 하지만 수레 바퀴를 몇 개나 잃었는지 물어보세요.”'],
 ['capital','southroad',1,4,'왕실 남부 대로','“여긴 왕실 표지가 계속 보이는 길입니다. 동맹의 세관까지는 돌아가도 길이 안정적이지요.” 세관 서기가 말한다.'],
 ['southroad','southvillage',2,9,'물길 교역로','“큰 화물은 배로, 작은 짐은 수레로 갑니다. 나루마다 운임을 확인하세요.” 선장이 설명한다.'],
 ['southroad','southtown',1,10,'정비된 둑길','“수문 장터에 들르면 강을 건너는 배와 육상 화물 둘 다 구할 수 있어요.” 하역장이 말한다.'],
 ['southvillage','southwoods',1,29,'강변 수풀길','“흙바닥이 단단해 보인다고 믿지 마세요. 지난주에도 나무다리 하나가 내려앉았어요.”'],
 ['southvillage','southtown',1,8,'수로촌 생활길','“아델의 기술자들이 장터를 자주 오가요. 사고 보고도 이 길로 올라갑니다.” 주민이 말한다.'],
 ['easttown','crossford',2,24,'곡물 나루 지름길','“왕도를 거치면 편하지만 훨씬 멀어요. 물때가 좋을 땐 돌나루가 빠르지요. 잘못 맞추면 짐을 젖게 합니다.” 마차꾼이 말한다.'],
 ['crossford','southtown',2,25,'남부 사잇나루','“저 강만 지나면 남쪽 장터예요. 대신 물살이 높으면 오늘 건너는 사람은 우리도 말립니다.” 뱃사공이 말했다.'],
 ['capital','northroad',1,3,'왕실 북방 군수대로','“왕실군 호송이 붙는 날에는 조금 늦어도 안전합니다. 병사들 먹을 빵도 실려 갑니다.” 역참지기가 말했다.'],
 ['northroad','northvillage',2,6,'관문 보급로','“칼레드 경의 수비대와 왕실군이 함께 길을 지켜요. 다만 늦겨울엔 눈 때문에 속도가 나지요.” 짐꾼이 말했다.'],
 ['northvillage','northwoods',1,32,'북방 폐전장 산길','“수비령 바깥으로 더 가면 구조대조차 길을 잃습니다.” 병사가 목소리를 낮춘다.'],
 ['northvillage','northtown',1,5,'군수 수리길','“도끼 자루와 신발을 수선하려면 관문촌으로 가시오. 이 길엔 왕실 병사도 다니니까.” 대장장이가 말한다.'],
 ['northtown','northwoods',1,29,'석실 접근로','“순찰대가 돌아오지 않은 길이 저쪽입니다. 적어도 등불 두 개는 챙기세요.” 야경꾼이 말한다.'],
 ['northtown','ridgepass',2,28,'북동 돌비탈','“동쪽 곡물을 빨리 가져오자고 만든 길이지요. 왕실 대로처럼 관리할 병력이 넉넉하진 않습니다.” 호송대장이 말했다.'],
 ['ridgepass','easttown',2,33,'연맹 북방 산기슭길','“거리로는 지름길이지만 바위 사면이 험해요. 왕도로 돌아가는 편이 안전할 때도 있습니다.” 행상이 말했다.'],
 ['ridgepass','eastroad',2,27,'동부 장터 샛길','“장터로 우회하면 좀 멀지만 마차가 지나갈 수 있는 길이 있지요. 대신 순찰 초소가 드뭅니다.”']
];
const COR61_EDGES=Object.freeze(Object.fromEntries(COR61_EDGE_ROWS.map(([a,b,steps,danger,name,guide])=>[[a,b].sort().join('|'),Object.freeze({a,b,steps,danger,name,guide})])));
function cor61Edge(a,b){return COR61_EDGES[[a,b].sort().join('|')]||null;}
for(const e of Object.values(COR61_EDGES)){COR61_NODES[e.a].neighbors.push(e.b);COR61_NODES[e.b].neighbors.push(e.a);}
for(const n of Object.values(COR61_NODES))Object.freeze(n.neighbors);
const cor61OldEnsure=cor60Ensure;
cor60Ensure=function(){
 if(!state?.route)return null;
 const t=cor16Travel();if(COR61_NODES[t.cor60Node])return t.cor60Node;
 return cor61OldEnsure();
};
cor60Location=function(){const id=cor60Ensure();return id?COR61_NODES[id]:null;};
function cor61ActiveJobs(){return COR61_JOBS.filter(j=>state?.flags?.['cor61_'+j.id+'_carry']&&!state.flags['cor61_'+j.id+'_done']);}
function cor61Journey(dest){
 if(!requireFresh()||!state?.route||state.status!=='active'||state.event!=='V100'||state.pending||state.combat)return false;
 if(state.days>=COR39_PACING.finalChapter)return notify('이제는 머나먼 새 여행보다 진행 중인 삶을 정리할 때입니다.'),false;
 const from=cor60Ensure(),edge=cor61Edge(from,dest),a=COR61_NODES[from],b=COR61_NODES[dest];
 if(!edge||!b)return notify('이어진 길이 아닙니다. 주변 거점을 통해 이동해 주세요.'),false;
 const tr=cor16Travel(),roll=draw(100),hazard=roll<=edge.danger;
 tr.cor60Node=dest;tr.place=b.area;
 tr.cor60Visited??=[from];if(!tr.cor60Visited.includes(dest))tr.cor60Visited.push(dest);
 tr.visited??=[];tr.visited.push(b.area);tr.daysRoaming=(tr.daysRoaming||0)+edge.steps;
 state.days+=edge.steps;state.cor59Market=null;state.cor58Trader=null;
 const prior=tr.cor61LastNode;tr.cor61LastNode=from;
 const note='[길] '+edge.name+' · '+a.name+' → '+b.name+' · '+edge.steps+'행보. '+edge.guide+'\n\n'+b.passage;
 tr.cor60LastJourney=note;tr.cor61LastGuide=edge.guide;tr.cor61LastEdge=edge.name;
 tr.cor60History??=[];tr.cor60History.push({from,to:dest,step:state.days,steps:edge.steps,danger:edge.danger,hazard});tr.cor60History=tr.cor60History.slice(-120);
 tr.lastPassage=null;
 logText('[여정] '+a.name+' → '+b.name+' ('+edge.name+', '+edge.steps+'행보)');
 if(state.days>=COR39_PACING.lastTurn){cor39Finale();return true;}
 if(hazard&&state.days<COR39_PACING.roamingCloses){
  tr.cor61HazardText=edge.danger>=20?'좁은 길에서 짐을 나르던 이들이 멈춘다. 길 한쪽에 무너진 흙과 낯선 발자국이 섞여 있다.':'마차 바퀴가 돌부리에 걸린다. 걱정할 만큼 큰 사고는 아닐지 몰라도 잠시 모두의 손이 필요하다.';
  if(!commit())return false;
  cor16GoEvent('P61ROAD','local');return true;
 }
 if(!commit())return false;renderGame();return true;
}
cor60Move=cor61Journey;
const COR61_MARKETS=Object.freeze({
 wayside:{name:'서가도 방앗간 가판',desc:'먼저 팔린 물품의 빈자리가 눈에 띈다.',core:['IT-W01','IT-F01','IT-C01'],other:['IT-B01','IT-C02'],rotation:2},
 easttown:{name:'곡창 소도시 가판',desc:'주민과 길드 서기가 기본 장비와 일상용품을 소량 내놓는다.',core:['IT-W03','IT-F05','IT-C01'],other:['IT-H01','IT-O03','IT-C02'],rotation:3},
 southtown:{name:'수문 장터 가판',desc:'하역 일꾼들의 저렴한 작업 장비가 가끔 나온다.',core:['IT-O04','IT-C01','IT-C02'],other:['IT-F05','IT-W03','IT-H04'],rotation:3},
 northtown:{name:'군수 관문촌 가판',desc:'수선한 방한 물건과 소모품을 드물게 판매한다.',core:['IT-H06','IT-C01','IT-C03'],other:['IT-W01','IT-F01','IT-B01'],rotation:3},
 crossford:{name:'돌나루 노점',desc:'마차에 실린 적은 양의 기본 생활품.',core:['IT-C01','IT-C02'],other:['IT-W01','IT-F01'],rotation:2},
 ridgepass:{name:'구릉길 행상인',desc:'멀고 험한 길을 건너온 행상인의 기초 물품.',core:['IT-C01','IT-C02'],other:['IT-F01','IT-B01'],rotation:2}
});
const cor61OldMarketInfo=cor47MarketInfo;
cor47MarketInfo=function(route,place){if(!state?.route||!cor59MarketOpen())return null;const id=cor60Ensure();if(COR61_MARKETS[id])return COR61_MARKETS[id];return cor61OldMarketInfo(route,place);};
const COR61_JOBS=Object.freeze([
 {id:'H',from:'home',to:'capital',start:'P61H00',finish:'P61H01',label:'새벽 방앗간의 도장',hint:'고향의 방앗간 주인이 왕도 서기에게 전달할 곡물 계량증을 맡기려 한다.'},
 {id:'A',from:'easttown',to:'southtown',start:'P61A00',finish:'P61A01',label:'곡창과 수문 사이의 약속',hint:'연맹의 곡물 조합이 발트하펜 기술자들에게 보낼 물길 검사 기록을 기다린다.'},
 {id:'B',from:'southtown',to:'northtown',start:'P61B00',finish:'P61B01',label:'북방에 도착해야 할 쇠못',hint:'발트하펜 수로 장인들이 북방 관문촌에서 쓸 수리품 영수증을 부탁한다.'},
 {id:'C',from:'northtown',to:'easttown',start:'P61C00',finish:'P61C01',label:'눈을 넘을 곡물 주문서',hint:'변경백령 보급병이 연맹의 곡창에 안전한 곡물 조달 요청을 전달하려 한다.'}
]);
const COR61_EVENT_DATA=[
 {id:'P61H00',title:'방앗간 앞의 아침',region:'로스반트 근교',type:'지역 인연',text:'방앗간 주인이 문틀에 기대 먼지 묻은 장부를 턴다. 왕도 가까운 곳이라 물건은 잘 팔릴 것 같지만, 실제 거래에는 수레와 사람의 수고가 먼저 들어간다.\n\n“이 계량증은 누구에게라도 맡길 수 있는 종이가 아니에요.” 그가 기름 묻은 손으로 도장을 가리킨다. “왕도 서기에게 직접 보여줘야 농가의 몫을 제대로 받을 수 있지요. 가는 길에 마차꾼이 말을 바꾸거나 비를 피해 돌아갈 수도 있겠지만, 그건 당신이 판단하세요.”\n\n당장 떠나지 않아도 괜찮다. 다만 이곳에만 머물면 서류는 아무 데도 도착하지 않는다.',choices:[{text:'계량증을 맡아 왕도로 전달한다',auto:true,ok:{flags:{cor61_H_carry:true}},result:'“언제 오든 종이를 제대로 전하기만 해요.” 주인이 접힌 가죽 주머니를 건넸다.',next:'@resume'},{text:'지금은 다른 일을 하겠다고 말한다',auto:true,result:'주인은 이해한다는 듯 장부를 다시 펼쳤다. 먼 길을 나서는 일도 생업도 모두 선택이다.',next:'@resume'}]},
 {id:'P61H01',title:'왕도 서기의 잉크병',region:'로스반트 왕도',type:'지역 인연',text:'왕도의 서류방은 생각보다 작다. 밖에서는 마차와 짐꾼이 밀려들지만, 안에서는 서기가 농가의 계량증을 한 장씩 펼치며 잉크를 말린다.\n\n“이렇게 작은 종이 하나가 농민의 한 계절을 바꾸지요.” 서기는 방앗간 주인의 서명을 보고 누군가의 빚이 과장되어 적히지 않았는지 살핀다. 당신은 길 위에서 들은 사정을 조심스럽게 전한다. 서기는 장부를 고치고 다시 도장을 찍었다.\n\n왕궁을 만나지도, 거창한 정치 문제에 개입하지도 않았지만 한 마을의 거래가 제대로 끝났다.',choices:[{text:'서류의 사정을 설명하고 정확히 처리한다',stat:'speech',diff:2,success:'서기는 해당 장부를 다시 대조했다. 농가의 몫을 지키는 처리까지 마치고 당신에게 품삯을 건넸다.',fail:'서기는 바쁜 손으로 일단 장부에 접수 도장을 찍었다. 완전한 확인은 미뤄졌지만 전달은 끝났다.',ok:{gold:7,flags:{cor61_H_done:true}},no:{gold:3,flags:{cor61_H_done:true}},next:'@resume'},{text:'계량증을 건네고 접수증만 받아 나온다',auto:true,ok:{gold:3,flags:{cor61_H_done:true}},result:'서기는 접수증을 건넸다. 이 일이 어떻게 정리됐는지는 언젠가 방앗간을 다시 찾으면 알 수도 있다.',next:'@resume'}]},
 {id:'P61A00',title:'곡창 서기의 불편한 부탁',region:'황금 들판 연맹의 곡창',type:'지역 인연',text:'연맹 곡창의 새 장부는 지난 왕정의 세금 장부와 생김새부터 다르다. 서기와 농가 대표가 한 탁자에 앉아 서명을 확인하지만, 물길이 막히면 종이 위의 숫자는 곧 쌓인 곡식이 된다.\n\n“남쪽 수문 장터에 이 검사 기록을 전해 주실래요?” 젊은 서기가 묻는다. “왕도 대로로 돌아가면 순찰 덕분에 안전해요. 대신 시간이 걸리죠. 내륙 돌나루를 건너면 빠르지만 장마 뒤엔 수위가 달라졌을 수도 있고요.”\n\n그녀는 지름길을 강요하지 않는다. 다만 늦은 배송으로 곡물이 썩는 일과 무리한 여정에서 사람이 다치는 일을 같은 표정으로 걱정한다.',choices:[{text:'검사 기록을 맡아 남쪽 수문 장터로 향한다',auto:true,ok:{flags:{cor61_A_carry:true}},result:'서기는 기록을 밀랍으로 봉했다. 당신은 왕도 대로와 낮은 돌나루 중 어떤 길이 자신에게 맞을지 생각했다.',next:'@resume'},{text:'이번에는 운송을 맡지 않는다',auto:true,result:'서기는 다른 호송대를 알아보기로 했다. 당신을 나무라지는 않았다.',next:'@resume'}]},
 {id:'P61A01',title:'남쪽 장터의 오래된 수위표',region:'발트하펜 도시동맹 수문 장터',type:'지역 인연',text:'장터의 수문 기술자는 연맹의 밀랍 봉인을 보고 먼저 사람을 들여보낸다. 두 지역은 정치 체제부터 다르지만, 수로에 곡물이 묶이면 둘 다 손해를 본다.\n\n“그래서 저쪽에서 정말 이 수치를 보냈군요.” 기술자는 돌나루의 수위표와 운송량을 번갈아 살핀다. “도시마다 도장을 찍는 사람이 달라 기록도 제각각이지요. 큰 금융 계약에 올라가는 숫자와 실제 물살은 늘 같지가 않거든요.”\n\n그는 수문 폐쇄 시간을 조정할지 고민하며 당신의 말을 기다린다. 여기서 해결한 작은 운송 문제가 훗날 더 큰 수로 사건을 이해하는 열쇠가 될 수도 있다.',choices:[{text:'길에서 본 징후까지 자세히 전달한다',stat:'knowledge',diff:3,success:'기술자가 검사 기록의 오차를 찾아냈다. 지체될 화물을 다른 나루로 돌리고 두 지역의 손실을 줄였다.',fail:'기록은 전달됐지만 수치의 오차는 판단하기 어려웠다. 기술자는 우선 임시 점검표를 만들었다.',ok:{gold:10,flags:{cor61_A_done:true}},no:{gold:5,flags:{cor61_A_done:true}},next:'@resume'},{text:'서류만 넘기고 하역 일을 돕는다',auto:true,ok:{gold:5,flags:{cor61_A_done:true}},result:'그는 서류에 접수 도장을 찍고 하역장 품삯 일부를 건넸다. 당신은 둘 사이의 약속을 지켰다.',next:'@resume'}]},
 {id:'P61B00',title:'수문 장인의 쇠못 상자',region:'발트하펜 수문 장터',type:'지역 인연',text:'수문 장터의 장인은 송곳으로 나무 상자의 못머리를 하나씩 두드린다. 물을 다루는 사람의 손기술은 멀리 북쪽 관문에서도 쓸모가 있다. 겨울에 수레와 초소 문짝을 수리할 쇠못과 경첩 목록이 이곳에서 정리되고 있다.\n\n“북방 군수 관문촌까지 이 내역을 전해 줄 사람이 필요해요.” 그녀가 장부를 건넨다. “왕도 쪽은 군수대로와 경비가 있어요. 북동 구릉길로 가면 빠를 수 있지만 돌사면에서 장비를 잃을 위험이 큽니다.”\n\n발트하펜의 상인과 로스반트 북방 수비대는 같은 국가가 아니어도 서로의 물건을 쓴다. 위험을 감수할지는 당신의 몫이다.',choices:[{text:'북방 관문촌에 물품 인수증을 전달한다',auto:true,ok:{flags:{cor61_B_carry:true}},result:'장인은 못 상자를 봉하고 목록을 따로 내밀었다. 분실이 생기더라도 무엇이 사라졌는지 알 수 있도록 한 것이다.',next:'@resume'},{text:'현재 장터에 머무르기로 한다',auto:true,result:'장인은 호송대의 다음 출발을 알아보러 갔다. 당신은 당장 길을 떠나지 않아도 된다.',next:'@resume'}]},
 {id:'P61B01',title:'관문촌의 못 하나',region:'재의 변경백령 군수 관문촌',type:'지역 인연',text:'관문촌의 수리공은 못 상자를 내려놓는 소리에 쌓아 둔 판자를 치운다. 왕실군 군복을 입은 병사와 변경백령 수비대 병사가 같은 작업대에 놓인 경첩을 살핀다.\n\n“도시동맹에서 여기까지 운반했소? 다들 서로를 멀리 있는 사람이라고 생각하지만, 전쟁터의 문짝 하나는 멀고 가까움을 가리지 않지.” 수리공이 말했다.\n\n상자의 수량을 세는 동안 병사 한 명이 흘러내린 외투를 여민다. 멋진 검보다 당장 필요한 것은 초소의 문을 겨울 내내 닫히게 하는 작은 쇠못이라는 사실이 눈에 들어온다.',choices:[{text:'인수 내역을 함께 검수한다',stat:'knowledge',diff:2,success:'필요한 물량을 정확히 확인해 수리 지연을 막았다. 수리공은 다음 보급 일정을 알려 준다.',fail:'상자와 목록은 전달했지만 일부 경첩의 규격이 달라 교환이 필요해졌다.',ok:{gold:10,flags:{cor61_B_done:true}},no:{gold:5,flags:{cor61_B_done:true}},next:'@resume'},{text:'상자를 넘기고 병사들과 잠시 쉰다',auto:true,ok:{gold:5,flags:{cor61_B_done:true}},result:'수리공은 감사 인사를 했다. 잠깐의 휴식 동안 초소의 다음 순찰 경로에 관한 일상적인 이야기를 들었다.',next:'@resume'}]},
 {id:'P61C00',title:'눈길의 곡물 주문서',region:'재의 변경백령 군수 관문촌',type:'지역 인연',text:'군수 관문촌의 작은 사무실에 보급병이 앉아 있다. 그는 수선한 장화의 밑창을 말리며 지난 겨울의 곡물 수령 장부를 펼친다. 왕국군과 변경백군이 함께 지키는 관문이지만, 식량이 생겨나는 곳은 멀리 남동쪽의 밭과 창고다.\n\n“연맹의 곡창 소도시까지 주문서를 전해 주실 수 있습니까?” 병사가 묻는다. “왕도 대로를 타면 순찰과 숙소가 꾸준합니다. 북동 구릉길은 거리를 줄이지만 눈 녹은 흙이 무너질 수 있지요.”\n\n그는 영웅이나 기사에게 부탁하는 말투가 아니다. 돌아올 병사들이 제대로 먹을 수 있게 해 달라는 평범한 부탁이다.',choices:[{text:'곡창 소도시로 주문서를 전달한다',auto:true,ok:{flags:{cor61_C_carry:true}},result:'보급병이 주문서에 관문 도장을 찍었다. 왕실의 통행로로 갈지, 구릉길을 택할지 지도 위에서 살핀다.',next:'@resume'},{text:'이 원정은 다른 사람에게 맡긴다',auto:true,result:'병사는 고개를 끄덕였다. 그는 다른 호송대를 찾으러 나갔다.',next:'@resume'}]},
 {id:'P61C01',title:'곡창의 북방 계약',region:'황금 들판 곡창 소도시',type:'지역 인연',text:'곡창 소도시의 농가 대표와 길드 서기는 관문에서 온 주문서를 함께 읽는다. 황금 들판 연맹과 로스반트 왕국 사이에는 제도적인 경계가 있지만, 북방 보급의 식량과 농가의 판로는 서로에게 절실하다.\n\n“지난번엔 왕실 군수관이 수량만 고치고 농가 이름은 빼려고 했지요.” 농가 대표가 말한다. 서기는 곧바로 답한다. “이번엔 농가 몫과 운송비를 따로 적습니다. 장부를 한 사람이 감출 수 없게요.”\n\n당신은 왕도 대로를 탔든 험한 구릉길을 건넜든, 이 계약을 온전히 도착시켰다. 먼 길이 이어지는 까닭은 결국 서로 만나야 할 사람들이 있기 때문이다.',choices:[{text:'농가의 몫과 군수 보급량을 함께 확인한다',stat:'speech',diff:3,success:'서기는 농가 대표와 보급량을 각각 확인하고 계약을 바로잡았다. 작은 거래가 두 지역의 신뢰로 남았다.',fail:'서류는 접수됐지만 운송비 조정은 장터 회의로 넘어갔다.',ok:{gold:10,flags:{cor61_C_done:true}},no:{gold:5,flags:{cor61_C_done:true}},next:'@resume'},{text:'주문서를 접수하고 장터를 떠난다',auto:true,ok:{gold:5,flags:{cor61_C_done:true}},result:'농가 대표가 당신에게 짧게 고개 숙였다. 모든 협상을 해결하지 않아도 필요한 서류는 제자리로 갔다.',next:'@resume'}]}
];
const COR61_STORY_DETAIL={
 P61H00:'방앗간 처마 아래에는 이미 먼 길을 다녀온 행상이 기다리고 있었다. 그는 멀쩡한 종이에도 젖은 모서리가 생기면 서기가 다시 받으라 한다며 가죽 주머니를 빌려주겠다고 한다. 방앗간 주인은 그런 작은 배려에 잠시 웃고, 당신이 처음 떠나는 마을을 오래 바라본다.',
 P61H01:'밖으로 나오자 갓 구운 빵을 파는 아이가 접수증의 붉은 잉크를 신기한 듯 본다. 아이는 자신도 나중에 왕도에 장부를 맡기러 올 수 있을지 묻는다. 당신은 곡물을 세는 숫자 뒤에 실제 사람의 겨울이 걸려 있음을 새삼 느낀다.',
 P61A00:'농가 대표는 창고 옆에서 발을 구르며 “빨리 가라는 말이 안전을 포기하라는 말은 아니오”라고 덧붙인다. 서기는 잿빛 비구름이 몰려오는 남서쪽을 보고 물길이 변하면 하역장을 통해 먼저 소식을 남겨 달라고 부탁한다. 거래는 기록보다 신뢰로 이어진다는 생각이 드는 순간이다.',
 P61A01:'하역장 너머에서는 물에 젖은 포대를 말리는 사람들이 눈에 들어온다. 당신이 건네는 수치는 단순한 회계 숫자가 아니라 이 사람들이 밤새 몇 번이나 수문을 열어야 하는지 정하는 정보다. 기술자는 그것을 설명하고, 도움이 필요한 사람부터 먼저 배에 태우라고 견습생에게 지시한다.',
 P61B00:'장인은 새로 만든 경첩 옆에 실패작을 일부러 함께 늘어놓았다. “어디가 틀렸는지 모르면 다음번에도 같은 데서 부러져요.” 그녀는 왕실과 도시동맹의 계약 책임이 서로 다르다는 것을 설명하면서도, 못 하나에 어느 깃발이 찍혀 있는지는 중요하지 않다고 말한다.',
 P61B01:'병사는 문짝을 밀어 보고 다시 한 번 당긴다. 수리공의 손가락에는 찬물에 튼 자국이 가득하고, 둘 사이에는 누가 이 물건을 팔았는지 따지는 말이 없다. 잠시 뒤 한 병사가 남쪽 사람들에게 감사한다는 말을 전해 달라며 찻잔을 내민다.',
 P61C00:'보급병은 주문서 뒷면에 겨울을 견딘 병사들의 서명을 남기려다 결국 빈칸을 지운다. “농부에게는 필요한 양만 전하면 됩니다. 누군가의 영웅담 대신 정확한 수량이 낫겠지요.” 그는 당신에게 북방 사람들이 거래를 약속대로 지키려 애쓴다는 것만 전해 달라고 한다.',
 P61C01:'회의를 마친 뒤 농가 대표는 적힌 날짜를 다시 읽는다. 북쪽까지 보낼 곡물이라고 해서 농민에게 무리한 값을 강요할 수는 없다. 서기는 값을 낮추는 대신 하역과 운송의 낭비를 줄이자고 제안한다. 서로 다른 지역 사람들이 정면으로 의견을 나누는 드문 순간이었다.'
};
for(const e of COR61_EVENT_DATA)e.text+='\n\n'+COR61_STORY_DETAIL[e.id];
COR61_EVENT_DATA.push({id:'P61ROAD',title:'길 위의 뜻밖의 장애',region:'험로 또는 교역길',type:'이동 중 인카운터',text:'길을 따라 마차가 서고 짐꾼들이 발걸음을 늦춘다. 사전에 들었던 말처럼, 길의 안전은 지도 위의 선 하나만으로 정해지지 않는다. 왕도 대로는 순찰과 역참의 덕을 보지만 느린 수레 때문에 돌아갈 수도 있다. 작은 산길과 나루는 빨리 목적지에 닿을 수 있어도 뜻밖의 위험을 감수해야 한다.\n\n옆을 걷던 행인이 낮은 목소리로 말했다. “모험을 잘한다는 건 칼만 잘 쓰는 게 아니죠. 때로는 다칠 길을 피하는 것도 실력입니다.”\n\n당신은 빠져나갈 방법을 살핀다.',choices:[{text:'걸음을 늦추고 안전한 발판을 찾는다',stat:'agility',diff:2,success:'미끄러운 곳을 돌아 무사히 다시 길에 올랐다.',fail:'발을 헛디뎌 체력 1을 잃었다. 그래도 일행은 함께 길을 빠져나왔다.',no:{hp:-1},next:'@resume'},{text:'지도와 길 흔적을 대조한다',stat:'knowledge',diff:2,success:'갈림길에 남은 마차 자국을 찾아 안전한 쪽으로 움직였다.',fail:'잘못된 길을 되짚으며 식량과 이동비 1G를 잃었다.',no:{gold:-1},next:'@resume'},{text:'짐을 나눠 들고 위험이 지나갈 때까지 기다린다',auto:true,result:'당신은 위험을 조용히 넘길 때까지 곁 사람의 짐을 함께 들었다. 빠른 길이라도 언제나 빠르게 끝나지는 않는다.',next:'@resume'}]});
for(const e of COR61_EVENT_DATA){if(EVENT_MAP[e.id])throw Error('COR61 duplicate event '+e.id);EVENTS.push(e);EVENT_MAP[e.id]=e;}
const cor61PriorNarrative=cor17NarrativeForEvent;
cor17NarrativeForEvent=function(ev){let s=cor61PriorNarrative(ev);if(ev.id==='P61ROAD')return (state.travel?.cor61HazardText||'길 한쪽에서 작은 문제가 생겼다.')+'\n\n'+s;
 if(/^P61[HABC]01$/.test(ev.id)){const h=state.travel?.cor60History||[];if(h.length){const last=h[h.length-1],edge=cor61Edge(last.from,last.to);s+='\n\n마지막으로 건넌 길은 '+(edge?.name||'이어진 길')+'이었다. 여행의 선택과 비용은 당신의 연대기에 그대로 남았다.';}}
 return s;};
const cor61BaseHub=cor60PreviousHub; // original v0.0.59 hub (before star-map extension)
cor16RenderHub=function(list){
 cor60Ensure();cor61BaseHub(list);
 if(!state?.route||state.event!=='V100')return;
 const id=cor60Ensure(),loc=COR61_NODES[id],t=cor16Travel();
 // Remove the legacy instant-teleport controls; retain all existing story/shop/hunt controls.
 const labels=(COR16_PLACES[state.route]||COR16_PLACES.A).map(p=>p.name);
 for(const b of [...list.querySelectorAll('button.cor16-hub-choice')]){const head=(b.querySelector('b')?.textContent||'').replace(/^●\s*/,'');if(labels.includes(head))b.remove();}
 $('scene-loc').textContent=loc.name;
 const head=document.createElement('div');head.className='cor16-hub-label';head.textContent='현재 거점 · '+loc.name;
 const info=document.createElement('p');info.className='cor16-travel-note';info.textContent=loc.desc+' · 방문 '+(t.cor60Visited?.length||1)+'개 거점 · 떠나온 길도 다시 이용할 수 있음.';
 list.prepend(info);list.prepend(head);
 const homecoming=COR61_JOBS.filter(j=>j.from===id&&state.flags?.['cor61_'+j.id+'_done']);
 for(const j of homecoming){const p=document.createElement('p');p.className='cor16-travel-note cor61-homecoming';p.textContent=(j.id==='H'?'방앗간 주인은 계량증이 제대로 접수됐다는 연락을 듣고 조용히 고개를 숙였다.':j.id==='A'?'곡창 서기는 발트하펜 장터에서 온 답신을 펼치며 운송이 끝난 뒤의 물길 사정을 물었다.':j.id==='B'?'수문 장인은 북방에서 도착한 고마움의 편지를 보여 주었다.':'보급병은 곡창에서 온 계약 확인서를 다시 읽고, 다음 겨울의 식량 계획을 고치고 있었다.')+' 전에 맡았던 「'+j.label+'」이 이제 이곳 사람들의 일상으로 돌아왔다.';list.appendChild(p);}
 if(state.days<COR39_PACING.finalChapter){
  const title=document.createElement('div');title.className='cor16-hub-label';title.textContent='이어진 길 · 마부와 주민에게 들은 길 사정';info.after(title);
  let at=title;
  for(const dest of loc.neighbors){const other=COR61_NODES[dest],edge=cor61Edge(id,dest),been=t.cor60Visited?.includes(dest);
   const b=document.createElement('button');b.className='choice cor16-hub-choice cor61-move';
   const risk=edge.danger<10?'순찰·보급이 비교적 안정된 길':edge.danger<23?'빠르지만 경비가 적은 길':'험로·나루 · 뜻밖의 장애 가능성';
   b.innerHTML='<b>'+escapeHTML(other.name)+'(으)로 간다'+(been?' · 재방문':'')+'</b><span>'+escapeHTML(edge.name+' · '+edge.steps+'행보 · '+risk)+'\n'+escapeHTML(edge.guide)+'</span>';
   b.onclick=()=>cor61Journey(dest);at.after(b);at=b;
  }
 }
 const local=COR61_JOBS.filter(j=>j.from===id&&!state.flags?.['cor61_'+j.id+'_carry']&&!state.flags?.['cor61_'+j.id+'_done']||j.to===id&&state.flags?.['cor61_'+j.id+'_carry']&&!state.flags?.['cor61_'+j.id+'_done']);
 const active=cor61ActiveJobs();
 if(local.length||active.length){const title=document.createElement('div');title.className='cor16-hub-label';title.textContent='이 거점과 이어지는 사람들의 부탁';list.appendChild(title);
 for(const j of local){const finishing=!!state.flags['cor61_'+j.id+'_carry'];const b=document.createElement('button');b.className='choice cor16-hub-choice cor61-job';b.innerHTML='<b>'+escapeHTML(j.label+(finishing?' · 전달 완료하러 간다':' · 부탁을 들어본다'))+'</b><span>'+escapeHTML(finishing?'목적지에 도착했다. 짐을 건네고 이야기를 마무리할 수 있다.':j.hint+' · 목적지 '+COR61_NODES[j.to].name)+'</span>';b.onclick=()=>cor16GoEvent(finishing?j.finish:j.start,'local');list.appendChild(b);}
 for(const j of active.filter(j=>j.to!==id)){const p=document.createElement('p');p.className='cor16-travel-note cor61-active-job';p.textContent='진행 중 · '+j.label+' → '+COR61_NODES[j.to].name+'. 왕도 대로 또는 여러 지역을 잇는 직접 길 중 원하는 길로 가세요.';list.appendChild(p);}}
 if(state.travel?.storyNext){const e=cor60EventDestination(state.travel.storyNext,'story');if(e&&e!==id){const p=document.createElement('p');p.className='cor16-travel-note';p.textContent='남겨 둔 본편 「'+(EVENT_MAP[state.travel.storyNext]?.title||'다음 이야기')+'」은 '+COR61_NODES[e].name+'에서 이어집니다. 경로는 자유롭게 정할 수 있습니다.';list.appendChild(p);}}
 for(const b of [...list.querySelectorAll('button.cor17-thread')]){const label=b.querySelector('b')?.textContent||'';const meta=(COR17_THREAD_DATA[state.route]||[]).find(x=>x.name===label);const next=meta?(t.threads?.[meta.key]?.next||meta.start):null;if(next&&!cor60Allowed(next,'thread')){b.disabled=true;b.title=cor60Hint(next,'thread');const target=cor60EventDestination(next,'thread');b.querySelector('span')?.append(' · '+(COR61_NODES[target]?.name||'해당 마을')+'에서 진행');}}
 for(const b of [...list.querySelectorAll('button.cor16-hub-choice')])if((b.querySelector('b')?.textContent||'').includes('이전에 맺은 인연을 찾아간다')&&t.storyNext&&!cor60Allowed(t.storyNext,'story')){b.disabled=true;b.title=cor60Hint(t.storyNext,'story');}
 const foot=document.createElement('p');foot.className='cor16-travel-note';foot.textContent='추가 거점 이름과 소규모 거래는 COR 내부 창작입니다. 왕국의 왕도와 왕궁은 별개 장소이며, 황금 들판 연맹·발트하펜 도시동맹·재의 변경백령의 정치적 소속은 기존 설정을 따릅니다.';list.appendChild(foot);
};
const cor61BaseRender=cor60PreviousRender; // original v0.0.59 renderer, before v060 star-label
renderGame=function(){if(state?.route)cor60Ensure();cor61BaseRender();if(state?.route&&$('run-step'))$('run-step').textContent+=' · '+COR61_NODES[cor60Ensure()].name;};
window.__COR61_QA__=()=>({version:VERSION,node:state?.route?cor60Ensure():null,nodes:Object.keys(COR61_NODES).length,edges:COR61_EDGE_ROWS.length,jobs:COR61_JOBS.map(j=>({id:j.id,from:j.from,to:j.to})),events:EVENTS.length,endings:Object.keys(ENDINGS).length,items:ITEMS.length,audit:audit()});

/* COR v0.0.70 — local travel gates / story-localization / lived-in places.
   All new names and individuals are COR-internal episode fiction, NOT shared-world canon.
   Preserve the v0.0.61 graphs, save schema, encounter generator and battle engine.
*/
const COR62_SECRET_NODES=Object.freeze({
 easthamlet:{name:'황금 들판 두렁 농가촌',area:'village',region:'A',risk:1,desc:'연맹 소도시 밖 작황이 들쭉날쭉한 작은 농가 공동체 · 농가의 안내가 필요한 길',passage:'밀밭 너머의 좁은 흙둑 사이에서 어린아이의 웃음과 물레방아 소리가 들린다. 구왕정 시대의 징수표를 뒤집어 쓴 새 계약서가 집집마다 걸려 있다.',locked:true,unlockFlag:'cor62_A_unlocked',gateLabel:'농가 대표가 관리하는 두렁길',gateHint:'외지인에게 함부로 소개하지 않는 농가촌이다. 곡창 소도시에서 주민의 사정을 듣고 안내를 부탁해야 한다.'},
 southhamlet:{name:'발트하펜 여울 물레촌',area:'village',region:'B',risk:1,desc:'도시동맹의 작은 수리시설과 물레방앗간 숙소 · 교대 작업 허가가 필요한 수로',passage:'여울을 껴안은 목조 수리교 아래서 물레 소리가 규칙적으로 울린다. 창고주는 배의 시간을 묻고 기술자들은 물이 차오르는 소리부터 듣는다.',locked:true,unlockFlag:'cor62_B_unlocked',gateLabel:'교대 명부에 없는 여울 수로',gateHint:'수리 작업 중인 수로라 방문객을 받지 않는다. 수문 장터 기술자에게 맡은 일과 출입 확인이 필요하다.'},
 northhamlet:{name:'재의 변경백령 솔바람 수선촌',area:'village',region:'C',risk:1,desc:'왕국 북부 방어령의 초소 세탁·수리·부상자 보살핌 작은 정착촌 · 보급 확인증 필요',passage:'좁은 방풍벽 아래에 장화와 외투가 걸려 있다. 먼지와 진흙을 털어 내는 사람의 손이 군용 창고의 쇠문보다 더 바쁘다.',locked:true,unlockFlag:'cor62_C_unlocked',gateLabel:'초소 물자 관리 구역의 갈림길',gateHint:'민간 거주지지만 초소 보급로 안쪽에 있다. 관문촌에서 물품 확인증과 안내를 받은 방문객만 받아 준다.'}
});
const COR62_NEW_EDGE_ROWS=[
 ['easttown','easthamlet',1,12,'농가 둑길','“두렁길은 밭 사이로 좁아요. 허락을 받아 들어가면 농민이 작황이 나쁜 쪽도 알려 줄 겁니다.” 길드 서기가 말한다.'],
 ['easthamlet','eastvillage',2,18,'곡물 짐수레 뒷길','“수레를 안 몰고 간다면 접경마을로 금방 닿지만, 비가 오면 흙둑은 미끄러워요.” 농부가 당부한다.'],
 ['southtown','southhamlet',1,13,'하류 물레 수선길','“여울 쪽에는 정규 경비대 대신 수리 조합 사람이 길을 봐요. 명부에 이름부터 쓰세요.” 기술자가 설명한다.'],
 ['southhamlet','southvillage',2,17,'운하 작업선 둑길','“나루터로 돌아가면 물살이 조용할 때는 빠르지만, 교대시간을 놓치면 오래 기다려야 해요.” 견습생이 말한다.'],
 ['northtown','northhamlet',1,12,'관문 안쪽 수선길','“병사만 사는 데는 아닙니다. 하지만 초소 물자길이니 누구를 만나러 가는지 적어 놓으시오.” 보급병이 말한다.'],
 ['northhamlet','northvillage',2,16,'솔바람 방풍벽길','“마을로 내려가는 데는 더 쉽지만 바람이 세면 수레를 못 움직여요. 순찰 시간엔 잠깐 기다리시오.” 병사가 설명한다.']
];
const COR62_NODES=Object.freeze(Object.fromEntries([...Object.entries(COR61_NODES),...Object.entries(COR62_SECRET_NODES)].map(([k,v])=>[k,{...v,neighbors:[...(COR61_NODES[k]?.neighbors||[])]}])));
const COR62_EDGES=Object.freeze(Object.fromEntries([...Object.entries(COR61_EDGES),...COR62_NEW_EDGE_ROWS.map(([a,b,steps,danger,name,guide])=>[[a,b].sort().join('|'),Object.freeze({a,b,steps,danger,name,guide})]) ]));
for(const e of COR62_NEW_EDGE_ROWS){COR62_NODES[e[0]].neighbors.push(e[1]);COR62_NODES[e[1]].neighbors.push(e[0]);}
for(const x of Object.values(COR62_NODES))Object.freeze(x.neighbors);
const COR62_SITE_QUESTS=Object.freeze([
 {route:'A',base:'easttown',site:'easthamlet',offer:'P62A00',onsite:'P62A01',returnEvent:'P62A02',daily:'P62A03',title:'작황표에 없는 집',unlock:'cor62_A_unlocked',carry:'cor62_A_carry',done:'cor62_A_done',returned:'cor62_A_returned'},
 {route:'B',base:'southtown',site:'southhamlet',offer:'P62B00',onsite:'P62B01',returnEvent:'P62B02',daily:'P62B03',title:'물레바퀴가 멈춘 밤',unlock:'cor62_B_unlocked',carry:'cor62_B_carry',done:'cor62_B_done',returned:'cor62_B_returned'},
 {route:'C',base:'northtown',site:'northhamlet',offer:'P62C00',onsite:'P62C01',returnEvent:'P62C02',daily:'P62C03',title:'한 벌 남은 외투',unlock:'cor62_C_unlocked',carry:'cor62_C_carry',done:'cor62_C_done',returned:'cor62_C_returned'}
]);
function cor62Unlocked(id){const n=COR62_SECRET_NODES[id];return !n||!!state?.flags?.[n.unlockFlag]||!!state?.travel?.cor60Visited?.includes(id);}
const cor62OldEnsure=cor60Ensure;
cor60Ensure=function(){if(!state?.route)return null;const t=cor16Travel();if(COR62_NODES[t.cor60Node])return t.cor60Node;return cor62OldEnsure();};
cor60Location=function(){const id=cor60Ensure();return id?COR62_NODES[id]:null;};
cor61Edge=function(a,b){return COR62_EDGES[[a,b].sort().join('|')]||null;};
const cor62PreviousDest=cor60EventDestination;
const COR62_THREAD_SITES=Object.freeze({
 'A:cor34:1':'easttown','A:cor48:grain':'easttown',
 'B:cor34:1':'southtown','B:cor48:sluice':'southtown',
 'C:cor34:1':'northtown','C:cor48:supply':'northtown'
});
cor60EventDestination=function(id,mode){
 if(mode==='thread'){const m=cor17MetaForEvent(id);if(m&&COR62_THREAD_SITES[m.key])return COR62_THREAD_SITES[m.key];}
 return cor62PreviousDest(id,mode);
};
cor60Hint=function(id,mode){const dest=cor60EventDestination(id,mode);return dest?('「'+(EVENT_MAP[id]?.title||'지역 의뢰')+'」은 '+(COR62_NODES[dest]?.name||'해당 거점')+'에서 진행할 수 있습니다. 지도에 표시된 길을 따라 방문해 주세요.'):'현재 위치에서는 이 의뢰를 진행할 수 없습니다.';};
const cor62PreviousLastTurn=Object.getOwnPropertyDescriptor(COR39_PACING,'lastTurn').get;
const cor62PreviousFinalChapter=COR39_PACING.finalChapter;
function cor62JourneyTime(){if(!state||state.status!=='active')return null;
 const active=COR62_SITE_QUESTS.some(q=>state.flags?.[q.carry]&&!state.flags?.[q.done]);
 const latest=Number(state.flags?.cor62MostRecentDoneStep||0);
 if(active)return {limit:205,travelTo:204,reason:'맡은 지역 의뢰의 여행을 마칠 수 있도록 일시 연장'};
 if(latest>0&&latest>=135){const limit=Math.min(205,Math.max(148,latest+12));return {limit,travelTo:Math.max(138,limit-1),reason:'최근 지역 의뢰를 끝낸 뒤 귀환하거나 은퇴를 준비할 시간'};}
 return null;
}
Object.defineProperty(COR39_PACING,'lastTurn',{configurable:true,enumerable:true,get:function(){return Math.max(cor62PreviousLastTurn.call(COR39_PACING),cor62JourneyTime()?.limit||0);}});
Object.defineProperty(COR39_PACING,'finalChapter',{configurable:true,enumerable:true,get:function(){return Math.max(cor62PreviousFinalChapter,cor62JourneyTime()?.travelTo||0);}});
function cor62HistoryReason(dest){const found=COR62_SITE_QUESTS.find(q=>q.site===dest&&state.flags?.[q.carry]&&!state.flags?.[q.done]);
 if(found)return '「'+found.title+'」의 현장을 직접 확인하러';
 const ending=COR62_SITE_QUESTS.find(q=>q.base===dest&&state.flags?.[q.done]&&!state.flags?.[q.returned]);
 if(ending)return '「'+ending.title+'」 뒤 남겨진 이들과 이야기하러';
 const relay=COR61_JOBS.find(j=>j.to===dest&&state.flags?.['cor61_'+j.id+'_carry']&&!state.flags?.['cor61_'+j.id+'_done']);
 if(relay)return '「'+relay.label+'」의 서류와 물품을 전하려고';
 return '여행과 탐험, 다른 사람의 삶을 찾아';
}
cor61Journey=function(dest){
 if(!requireFresh()||!state?.route||state.status!=='active'||state.event!=='V100'||state.pending||state.combat)return false;
 if(state.days>=COR39_PACING.finalChapter)return notify('마지막 생애 장면이 가까워졌습니다. 지금은 이 지역의 남은 일을 정리할 때입니다.'),false;
 const from=cor60Ensure(),edge=cor61Edge(from,dest),a=COR62_NODES[from],b=COR62_NODES[dest];
 if(!edge||!b)return notify('직접 이어진 길이 없습니다. 인근 거점을 통해 이동해 주세요.'),false;
 if(!cor62Unlocked(dest))return notify((COR62_SECRET_NODES[dest]?.gateHint||'이 장소에 갈 수 있는 안내가 아직 없습니다.')),false;
 const tr=cor16Travel(),hazard=draw(100)<=edge.danger,reason=cor62HistoryReason(dest);
 tr.cor60Node=dest;tr.place=b.area;tr.cor60Visited??=[from];if(!tr.cor60Visited.includes(dest))tr.cor60Visited.push(dest);
 tr.visited??=[];tr.visited.push(b.area);tr.daysRoaming=(tr.daysRoaming||0)+edge.steps;state.days+=edge.steps;
 state.cor59Market=null;state.cor58Trader=null;tr.cor61LastNode=from;
 tr.cor60LastJourney='[길] '+edge.name+' · '+a.name+' → '+b.name+' · '+edge.steps+'행보. '+edge.guide+'\n\n'+b.passage;
 tr.cor61LastGuide=edge.guide;tr.cor61LastEdge=edge.name;
 tr.cor60History??=[];tr.cor60History.push({from,to:dest,step:state.days,steps:edge.steps,danger:edge.danger,hazard,reason});tr.cor60History=tr.cor60History.slice(-120);window.corEastReceiptStamp?.(from,dest,state.days,edge.steps);window.corEastPersonalWitnessStamp?.(from,dest,state.days,edge.steps);
 tr.cor62ArrivalReason=reason;tr.lastPassage=null;
 logText('[여정] '+a.name+' → '+b.name+' ('+edge.name+', '+edge.steps+'행보) · '+reason);
 if(state.days>=COR39_PACING.lastTurn){cor39Finale();return true;}
 if(hazard&&state.days<COR39_PACING.roamingCloses){tr.cor61HazardText=edge.danger>=20?'좁은 길에서 짐을 나르던 이들이 멈춘다. 흙과 낯선 발자국이 뒤섞인 길이다.':'마차가 돌부리에 걸려 멈춘다. 행인들과 협력할 방법을 살핀다.';if(!commit())return false;cor16GoEvent('P61ROAD','local');return true;}
 if(!commit())return false;renderGame();return true;
};
cor60Move=cor61Journey;
const COR62_SHOP=Object.freeze({
 easthamlet:{name:'두렁 농가의 작은 가판',desc:'곡물과 일손에 필요한 물건을 몇 개 내놓았다.',core:['IT-C01','IT-W01'],other:['IT-F01','IT-C02'],rotation:2},
 southhamlet:{name:'여울 물레촌 작업 가판',desc:'물레 수리에 쓰이는 기초 소모품과 옷가지.',core:['IT-C01','IT-C02'],other:['IT-F05','IT-W01'],rotation:2},
 northhamlet:{name:'솔바람 수선촌 작은 판매대',desc:'병사와 주민의 수선품 중 여분을 가끔 내놓는다.',core:['IT-C01','IT-H06'],other:['IT-B01','IT-C03'],rotation:2}
});
const cor62MarketBefore=cor47MarketInfo;
cor47MarketInfo=function(route,place){if(!state?.route||!cor59MarketOpen())return null;const here=cor60Ensure();return COR62_SHOP[here]||cor62MarketBefore(route,place);};
const COR62_EVENTS=[
 {id:'P62A00',title:'작황표에 없는 집',region:'황금 들판 곡창 소도시',type:'마을 의뢰',text:'저울을 정리하던 곡창 서기가 장부를 덮자, 옆에서 기다리던 늙은 농부가 헛기침을 했다. “요즘 두렁 쪽 밭에선 사람이 셋이나 줄었는데, 길드 장부에는 수확이 늘었다고 쓰였소. 도대체 누구네 밀을 세는 거요?”\n\n서기는 손에 묻은 잉크를 닦는다. “두렁 농가촌에 들어가려면 누구한테 부탁받고 왔는지 알아야 해요. 농가 사람들이 낯선 상인을 무조건 믿지는 않거든요. 저 대신 밭을 확인해 주실래요?”\n\n“굳이 그 길에 들 필요는 없어요.” 서기가 덧붙인다. “여기서 계속 장사를 하셔도 되고, 북쪽 큰길로 가셔도 됩니다. 다만 못 맞춘 숫자 때문에 누군가는 올겨울 몫을 잃겠죠.”\n\n농부는 먼 곳의 권력자를 입에 올리지 않는다. 그는 그저 다음 식탁에 놓일 빵을 걱정하고 있었다.',choices:[{text:'농가 대표의 소개장을 받고 두렁길을 찾아간다',auto:true,ok:{flags:{cor62_A_unlocked:true,cor62_A_carry:true}},result:'“길드와 농부가 같이 확인하도록 해 주세요.” 서기가 간단한 소개장을 건넸다. 지도에 두렁 농가촌으로 가는 길이 표시되었다.',next:'@resume'},{text:'지금은 그 부탁을 맡지 않는다',auto:true,result:'서기는 고개를 끄덕였다. 농가의 일은 남아 있지만 당신에게 그 일을 억지로 맡길 권한은 없다.',next:'@resume'}]},
 {id:'P62A01',title:'두렁 농가촌의 빈 곡식 통',region:'황금 들판 두렁 농가촌',type:'마을 의뢰',text:'두렁 농가촌의 큰 마당에는 비를 피하려 엎어 놓은 빈 곡식 통이 줄지어 있다. 소개장을 본 여인 헤사는 창고 안으로 당신을 들이지만, 문을 열기 전에 먼저 묻는다. “곡식이 많다는 말만 듣고 오셨나요, 아니면 사람을 보러 오셨나요?”\n\n농가의 장부에는 땔감 대신 빵을 받았던 가구가 빠져 있었다. 물자가 사라졌다는 소문은 커졌지만, 실제로는 가난한 가정에 곡식이 먼저 나간 흔적이었다. 한 청년은 이를 숨기려 했고, 다른 이는 장부를 고쳐 모두에게 보여 주어야 한다고 주장했다.\n\n헤사는 두 사람의 말을 조용히 듣는다. “새 연맹이니 누구나 공정해야 한다고 말하죠. 그래도 올해 가을은 저마다 다르잖아요. 적힌 숫자와 배고픈 사람을 둘 다 못 지키면, 우린 뭘 바꾼 걸까요?”\n\n이 마을의 문제는 검을 뽑아서 해결할 일이 아니다. 그러나 길을 찾아온 사람에게는 정확한 기록과 타인의 체면을 함께 살필 책임이 남는다.',choices:[{text:'농가별 실제 수확과 배급을 대조한다',stat:'knowledge',diff:3,success:'헤사가 사람들의 이름을 하나씩 읽었고 누락된 몫이 밝혀졌다. 농가들은 공개 장부를 다시 쓰기로 했다.',fail:'수치를 완전히 맞추지는 못했다. 그래도 어려움을 겪은 집을 가려낼 수 있었고 서기에게 보낼 사본을 챙겼다.',ok:{gold:7,flags:{cor62_A_done:true,cor62_A_better:true}},no:{gold:3,flags:{cor62_A_done:true}},next:'@resume'},{text:'공동 부엌을 도와 저녁 식사부터 준비한다',auto:true,ok:{gold:3,flags:{cor62_A_done:true,cor62_A_helped:true}},result:'“장부는 내일 다시 봐요.” 헤사가 웃었다. 문제를 다 해결하지 못했어도 사람들은 그날 한 끼를 함께했다.',next:'@resume'}]},
 {id:'P62A02',title:'다시 찾아온 곡창의 계량대',region:'황금 들판 곡창 소도시',type:'재방문 후속',text:'곡창 소도시로 돌아오자 서기가 당신을 먼저 알아본다. 엊그제 보낸 수레의 바퀴가 달라졌고, 새로운 장부에는 두렁 농가촌의 이름이 한 줄 더 적혀 있었다. 헤사가 보낸 봉투에는 한 번 접었다 펴진 빵 종이까지 끼워져 있다.\n\n“당신이 저쪽 사람들을 직접 봤다니 다행이에요.” 서기가 말했다. “우리 눈에는 숫자가 먼저 보이거든요. 그 숫자를 안 지우면서도 사람을 지킬 수 있는지, 아직 배우는 중이죠.”\n\n당신이 두렁길을 건넜던 까닭을 묻자 그는 수정한 장부를 보여 준다. 이 여정은 반드시 왕도로 돌아와야 마무리되는 일이 아니었다. 같은 연맹 안의 두 작은 마을이 서로의 기록을 이해하게 된 것으로도 의미가 있었다.',choices:[{text:'사람들의 몫이 제대로 적혔는지 마지막으로 확인한다',auto:true,ok:{flags:{cor62_A_returned:true}},result:'서기는 두렁의 새 장부 사본을 조심스럽게 접었다. 함께 확인한 기억이 곡창의 일상에 남았다.',next:'@resume'},{text:'긴 길에서 있었던 일을 들려주고 인사한다',auto:true,ok:{flags:{cor62_A_returned:true}},result:'“다음에는 마을 사람들이 먼저 왕도로 장을 보러 갈지도 모르죠.” 서기가 웃었다.',next:'@resume'}]},
 {id:'P62A03',title:'두렁길의 늦은 오후',region:'황금 들판 두렁 농가촌',type:'지역 일상',text:'작은 방앗간 옆에서는 두 사람이 낡은 멍석을 꿰매고 있다. 한 소년이 누군가를 향해 “앞마당 수레는 이제 못 빌리나요?”라고 묻자 노인이 고개를 저었다. “빌려야 하면 꼭 이름을 남기렴. 빌려주고도 까먹는 사람은 없어도, 못 돌려주는 사람은 있거든.”\n\n낯선 이의 방문을 경계하던 마을도 저녁에는 담장 너머로 국 한 그릇을 건넨다. 누군가는 혁명 이후 규칙이 바뀌었다고 말하고, 누군가는 흙을 갈고 씨앗을 뿌리는 법은 그대로라고 대답한다. 거창한 사건은 없지만 매년 돌아오는 고민도 사람에겐 이야기다.',choices:[{text:'멍석 수선을 잠깐 거든다',auto:true,result:'마을 사람들은 길손의 이름을 한 번 더 물어 보았다. 그날 오후는 영웅담 없이 지나갔다.',next:'@resume'},{text:'농가의 옛날 이야기를 듣는다',auto:true,result:'노인은 불황이 심했던 때도 곡식 한 줌을 남기는 법을 배웠다고 이야기했다.',next:'@resume'}]},
 {id:'P62B00',title:'물레바퀴가 멈춘 밤',region:'발트하펜 수문 장터',type:'마을 의뢰',text:'수문 장터의 기술자 아델이 작은 톱니바퀴를 손가락으로 돌려 보인다. 금속이 한 번 걸리자 작업대 끝에 앉아 있던 견습생이 눈썹을 찌푸린다. “저 여울의 물레촌을 이번 주 안에 점검하지 않으면 곡물 빻는 기계가 멈출 겁니다.”\n\n기술자는 방문 명부를 꺼낸다. 도시동맹의 수로는 여러 도시가 나눠 관리하고, 각 작업 구간에는 책임자가 있다. 아무에게나 수문을 열게 할 수 없는 이유다. “여울 물레촌은 작업 중이라 지금은 방문객을 받지 않아요. 제 이름으로 보내면 현장 안으로 들어갈 수는 있겠지만, 대가 없이 위험한 일을 해 달라는 말은 아닙니다.”\n\n견습생은 낮은 목소리로 덧붙인다. “큰 도시들이 수리비 때문에 다투는 동안, 저 작은 마을에서는 밀을 못 빻고 있어요.”\n\n당신은 자신의 하루를 무엇에 쓸지 결정할 수 있다. 의뢰를 거절해도 발트하펜을 여행할 권리까지 잃는 것은 아니다.',choices:[{text:'작업 확인증을 받아 여울 물레촌으로 간다',auto:true,ok:{flags:{cor62_B_unlocked:true,cor62_B_carry:true}},result:'아델은 현장 감독에게 보낼 서명서를 적었다. 지도에 물레촌 수선길이 표시되었다.',next:'@resume'},{text:'이번 수리는 기술자들에게 맡긴다',auto:true,result:'“그래야죠. 이건 원래 우리의 일입니다.” 아델은 작업반을 다시 불렀다.',next:'@resume'}]},
 {id:'P62B01',title:'여울 물레촌의 두 교대표',region:'발트하펜 여울 물레촌',type:'마을 의뢰',text:'여울 물레촌의 물레는 천천히 돌고 있었지만 축받이 아래에는 물이 고여 있었다. 현장 감독 루사는 아델의 확인증을 받아 들고 얼굴을 찌푸렸다. “기술자는 하나뿐이고, 장부에 기록된 수리 예정일은 두 장이 서로 달라요.”\n\n견습생은 물이 차오르는 계단을 가리킨다. “저녁 물때가 오면 우리가 작업할 공간도 없어질 거예요.” 하역장 상인은 오늘 굳이 수리할 필요가 없다고 주장한다. 그러나 물레방아를 쓰는 마을 사람들은 내일 아침 빻을 곡식이 쌓여 있다고 말한다.\n\n루사는 선택지를 숨기지 않는다. “당장 수리할 수 있는 곳부터 손봐도 됩니다. 완벽한 계약 기록을 찾는 동안 사람이 다치게 할 수는 없으니까요. 다만 어설픈 작업을 했다는 책임은 누군가가 져야겠지요.”\n\n당신이 손을 댄다면 기계를 살리는 쪽이든 안전을 우선하는 쪽이든 후속 보고가 남는다.',choices:[{text:'작업 순서를 다시 확인하고 위험 구역을 막는다',stat:'knowledge',diff:3,success:'루사가 다른 도시의 교대표까지 비교했다. 안전한 시간대를 확보하고 물레를 멈추지 않은 채 수리를 마쳤다.',fail:'완전한 수리는 다음 교대로 미뤄졌지만 다칠 자리에는 출입 금지 표식을 남겼다.',ok:{gold:8,flags:{cor62_B_done:true,cor62_B_better:true}},no:{gold:4,flags:{cor62_B_done:true}},next:'@resume'},{text:'작업자들을 도와 주민에게 임시 배급을 전달한다',auto:true,ok:{gold:4,flags:{cor62_B_done:true,cor62_B_helped:true}},result:'루사는 임시 운행표를 붙였다. 수리의 끝은 아니었지만 그날 밤 마을에 밀가루가 떨어지지는 않았다.',next:'@resume'}]},
 {id:'P62B02',title:'장터로 돌아온 두 장의 수리 기록',region:'발트하펜 수문 장터',type:'재방문 후속',text:'수문 장터로 돌아오자 아델이 두 장의 수리 명세서를 책상에 펼쳐 놓았다. 잉크가 번진 교대표 한 장은 여울 물레촌에서 직접 건네준 것이다. 도시동맹의 여러 상인은 계약서와 책임 소재를 두고 여전히 다투지만, 적어도 물레가 왜 멈췄는지 설명할 수 있게 되었다.\n\n“누구 책임인지만 묻는 사람은 많아요.” 아델이 말했다. “하지만 제일 먼저 물에 들어간 사람이 누구였는지는 장부의 제일 아래에 적혀 있죠.”\n\n견습생은 물레촌의 주민들이 감사 인사를 전하라고 했다며 사소한 수선 도구를 보여 준다. 함께 다녀온 곳이 있으니 수로 한 줄도 이제는 지도의 무표정한 선처럼 보이지 않는다.',choices:[{text:'수리 기록에 현장 작업자의 이름을 남긴다',auto:true,ok:{flags:{cor62_B_returned:true}},result:'아델은 빠진 이름을 채우고 장부를 닫았다. 다음 교대에도 그 사람이 만든 안전 조치가 전해질 것이다.',next:'@resume'},{text:'견습생과 함께 다음 교대의 준비를 돕는다',auto:true,ok:{flags:{cor62_B_returned:true}},result:'그날 저녁의 일은 소란 없이 끝났다. 물레촌을 다녀온 경험은 다음 여행에도 남았다.',next:'@resume'}]},
 {id:'P62B03',title:'여울가에서 듣는 물소리',region:'발트하펜 여울 물레촌',type:'지역 일상',text:'여울가의 작은 식당에서는 하역꾼과 수문 견습생이 같은 국을 먹는다. 물레방앗간이 잠깐 멈출 때마다 식당의 주인은 일부러 이야기를 끊는다. 귀를 기울이면 물이 빠져나가는 소리가 다르다고 한다.\n\n“수문이 움직이면 손님들이 먼저 알아차려요.” 여인은 웃었다. “큰 도시의 회의보다 이 소리가 오늘 장사를 결정하니까요.” 밖에서는 물고기를 잡은 아이들이 소리를 지르고, 수선공은 젖은 장화의 안감을 펼친다. 작은 마을도 도시동맹과 떨어진 공간이 아니다. 단지 사람들이 쓰는 말이 정치가 아니라 교대 시간과 밥상일 뿐이다.',choices:[{text:'식당 주인에게 수로 생활을 물어본다',auto:true,result:'여인은 물의 속도가 계절마다 얼마나 달라지는지 손짓으로 설명했다.',next:'@resume'},{text:'젖은 장화를 말리며 쉬어 간다',auto:true,result:'작은 식당의 화덕에 장화를 가까이 놓았다. 짧은 쉼도 여정의 일부였다.',next:'@resume'}]},
 {id:'P62C00',title:'한 벌 남은 외투',region:'재의 변경백령 군수 관문촌',type:'마을 의뢰',text:'군수 관문촌의 수리공이 바늘을 털어 내려놓았다. 같은 작업대에서 왕실 병사의 장화와 변경백의 수비병 외투를 손보고 있다. 그러나 오늘 들어온 목록에는 마을 사람에게 돌아가야 할 외투가 한 벌 빠져 있었다.\n\n“솔바람 수선촌으로 가는 길에 이 장부를 전해 줄 사람을 찾고 있소.” 보급병이 말한다. “그곳은 초소 물자길 안쪽이라 아무 길손이나 돌려보내지 않습니다. 하지만 군용 물품만 쌓아 둔 창고는 아니지요. 사람들이 살고 있으니까.”\n\n그는 길을 가리킨다. “왕실과 칼레드 경의 병사들이 함께 길을 지켜도 눈보라를 막을 수는 없소. 그쪽 사람들에겐 통행 확인증이 있어야 하니, 맡겠다면 하나 써 드리겠소.”\n\n외투 한 벌을 찾는 일이 영웅의 이름을 남기진 않을 것이다. 그러나 어느 가족의 밤은 더 따뜻해질 수 있다.',choices:[{text:'보급 확인증을 받아 솔바람 수선촌으로 향한다',auto:true,ok:{flags:{cor62_C_unlocked:true,cor62_C_carry:true}},result:'보급병이 서명을 남겼다. 솔바람 수선촌으로 들어가는 초소 물자길이 지도에 표시되었다.',next:'@resume'},{text:'지금은 다른 일을 하기로 한다',auto:true,result:'보급병은 외투를 바느질하던 사람에게 다시 맡겼다. 수리공은 당신을 나무라지 않았다.',next:'@resume'}]},
 {id:'P62C01',title:'솔바람 수선촌의 빈 옷걸이',region:'재의 변경백령 솔바람 수선촌',type:'마을 의뢰',text:'솔바람 수선촌의 세탁장 문을 열자 말린 장작 냄새가 차가운 공기 사이로 번진다. 수선공 타멜은 관문촌의 확인증을 보고 바느질을 멈췄다. 벽에는 왕실군과 변경백군의 외투가 섞여 걸려 있다. 그 아래에는 외투를 기다리는 마을 아이의 작은 장화가 놓여 있었다.\n\n“군복을 먼저 돌려보내야 한다는 말도 맞아요.” 타멜이 말했다. “밖에서 경비를 서는 사람이 얼면 모두 위험하니까요. 그런데 남은 바느질실이 겨우 한 벌 분량이면 누구 것을 고쳐야 합니까?”\n\n밤 교대 전까지 고칠 옷과 돌아가는 수레를 동시에 정해야 한다. 타멜은 당신이 병사의 지위를 모른다고 비난하지 않는다. 그는 오히려 두 사람의 사정을 듣고 기록을 남겨 달라고 부탁한다.\n\n모든 국경을 막는 거대한 마법도, 왕궁의 명령도 이 작은 문제를 대신 풀어주지는 못한다.',choices:[{text:'남은 실과 손상 부위를 확인해 두 벌을 나눠 고친다',stat:'knowledge',diff:3,success:'타멜이 수선 순서를 바꿔 병사와 아이가 모두 추위를 피하게 했다. 이름을 장부에 정확히 남겼다.',fail:'실이 모자라 다른 수선공의 도움을 요청했다. 우선 가장 추운 사람에게 외투를 돌려주고 남은 일은 기록했다.',ok:{gold:8,flags:{cor62_C_done:true,cor62_C_better:true}},no:{gold:4,flags:{cor62_C_done:true}},next:'@resume'},{text:'아이와 병사에게 우선 필요한 물품을 각각 전한다',auto:true,ok:{gold:4,flags:{cor62_C_done:true,cor62_C_helped:true}},result:'“수리가 늦는다고 먼저 말해 줄 사람이 필요했어요.” 타멜이 고맙다고 했다.',next:'@resume'}]},
 {id:'P62C02',title:'관문촌의 다시 쓴 보급표',region:'재의 변경백령 군수 관문촌',type:'재방문 후속',text:'솔바람 수선촌에서 내려온 수레에는 찢어진 옷감 대신 수선 목록이 실려 있다. 보급병은 목록을 읽다가 맨 끝에 쓰인 작은 장화 크기를 보고 멈췄다. 어느 나라의 경비대가 아니라 이 땅에서 겨울을 나는 사람의 크기였다.\n\n“관문을 지키는 일은 문을 닫는 것만이 아니군요.” 병사가 말했다. “내가 보내라고 적은 물품이 어디서 기다리는지 이제는 좀 알 것 같습니다.”\n\n왕실군과 변경백령의 군인이 서로 다른 관등을 썼지만 그날 저녁 같은 물품을 나눠 들었다. 당신은 두 군대의 중요한 비밀을 알아낸 것이 아니고, 지휘관을 만난 것도 아니다. 다만 사람과 물자가 실제로 이어져 있다는 사실을 확인했다.',choices:[{text:'빠진 외투의 사정을 최종 보급표에 기록한다',auto:true,ok:{flags:{cor62_C_returned:true}},result:'보급병은 다음 수리 요청부터 마을 주민 몫을 분리해 기재하기로 했다.',next:'@resume'},{text:'솔바람 수선공의 인사를 대신 전한다',auto:true,ok:{flags:{cor62_C_returned:true}},result:'병사는 머쓱하게 웃었다. 초소 사람들 사이에도 그날의 작은 소문이 남을 것이다.',next:'@resume'}]},
 {id:'P62C03',title:'수선촌의 겨울 등불',region:'재의 변경백령 솔바람 수선촌',type:'지역 일상',text:'수선촌에 밤이 오면 집들이 서로 멀리 떨어져 있다는 사실이 드러난다. 작은 창마다 등불 하나가 켜지고, 늙은 재봉사는 늦게 돌아오는 순찰병에게 들려줄 수프를 끓인다. 어린아이는 젖은 장갑을 말리면서 병사들의 이름을 따라 써 본다.\n\n“큰 사람들 이름만 외우는 게 역사가 아니에요.” 재봉사가 말했다. “우리가 오늘 함께 먹은 것도 내일은 잊힐 수 있거든요.” 그녀는 오래된 외투 안감을 펼쳐 손바느질된 이름을 보여 준다. 아주 오래된 전쟁의 기록이 아니라 작년 겨울에 이 마을을 지났던 누군가의 이름이었다.',choices:[{text:'외투에 적힌 이름의 사연을 듣는다',auto:true,result:'재봉사는 실종된 사람이 아니라 무사히 고향으로 돌아간 마부의 이야기를 해 주었다.',next:'@resume'},{text:'국을 나르는 일을 돕는다',auto:true,result:'마을 사람들이 작은 그릇을 받아 든다. 한 번의 저녁은 어떤 업적도 아니지만 여러 삶이 겹치는 순간이다.',next:'@resume'}]}
];
for(const e of COR62_EVENTS){if(EVENT_MAP[e.id])throw Error('COR62 duplicate ID '+e.id);EVENTS.push(e);EVENT_MAP[e.id]=e;}
const cor62PriorNarrative=cor17NarrativeForEvent;
cor17NarrativeForEvent=function(ev){let s=cor62PriorNarrative(ev);if(/^P62[ABC]0[12]$/.test(ev.id)){const h=state.travel?.cor60History||[];if(h.length){const last=h[h.length-1];s+='\n\n이곳에 오기까지 마지막으로 건넌 길은 '+(cor61Edge(last.from,last.to)?.name||'이어진 길')+'이었다. '+(last.reason||'사람을 만나기 위해')+'라는 선택도 여행 기록에 남았다.';}}return s;};
const cor62PriorChoice=applyChoice;
applyChoice=function(i){const before=state?.event;const result=cor62PriorChoice(i);if(/^P62[ABC]01$/.test(before)&&state?.flags?.['cor62_'+before[3]+'_done']){state.flags.cor62MostRecentDoneStep=state.days;}return result;};
/* Deliberately do not retarget the whole 30-thread roster at once. Six already-authored,
   semantically matching threads now begin/resume at the corresponding trading towns.
   Their own progression/ID/rewrites are preserved. */
const cor62BaseHub=cor61BaseHub; // direct v059 renderer, to avoid old 17-node assumptions
cor16RenderHub=function(list){
 cor60Ensure();cor62BaseHub(list);
 if(!state?.route||state.event!=='V100')return;
 const id=cor60Ensure(),loc=COR62_NODES[id],t=cor16Travel();
 const labels=(COR16_PLACES[state.route]||COR16_PLACES.A).map(p=>p.name);
 for(const b of [...list.querySelectorAll('button.cor16-hub-choice')]){const head=(b.querySelector('b')?.textContent||'').replace(/^●\s*/,'');if(labels.includes(head))b.remove();}
 if($('scene-loc'))$('scene-loc').textContent=loc.name;
 const head=document.createElement('div');head.className='cor16-hub-label';head.textContent='현재 거점 · '+loc.name;
 const info=document.createElement('p');info.className='cor16-travel-note';info.textContent=loc.desc+' · 지금까지 방문 '+(t.cor60Visited?.length||1)+'곳 · 여행 이유: '+(t.cor62ArrivalReason||'새로운 삶과 이야기를 찾아');
 list.prepend(info);list.prepend(head);
 const phase=cor62JourneyTime();if(phase){const p=document.createElement('p');p.className='cor16-travel-note cor62-pacing';p.textContent=phase.reason+' · 종료 가능 시점은 여정 상황에 따라 유연하게 조정됩니다. 떠나거나 은퇴할 자유는 그대로입니다.';list.appendChild(p);}
 if(state.days<COR39_PACING.finalChapter){const title=document.createElement('div');title.className='cor16-hub-label';title.textContent='다음 길 · 주민의 안내와 여행 경험';info.after(title);let at=title;
  for(const dest of loc.neighbors){const other=COR62_NODES[dest],edge=cor61Edge(id,dest),been=t.cor60Visited?.includes(dest),locked=!cor62Unlocked(dest);const b=document.createElement('button');b.className='choice cor16-hub-choice cor62-move';
   const risk=edge.danger<10?'순찰과 역참이 갖춰진 길':edge.danger<23?'경비가 적어 주의할 길':'빠르지만 험한 지름길';
   b.innerHTML='<b>'+escapeHTML(locked?(other.gateLabel+' · 안내가 필요'):other.name+'(으)로 간다'+(been?' · 재방문':''))+'</b><span>'+escapeHTML(locked?other.gateHint:edge.name+' · '+edge.steps+'행보 · '+risk+'\n'+edge.guide)+'</span>';
   b.disabled=locked;b.title=locked?other.gateHint:'';b.onclick=()=>cor61Journey(dest);at.after(b);at=b;
  }
 }
 for(const j of COR61_JOBS){const f=!!state.flags?.['cor61_'+j.id+'_carry'],done=!!state.flags?.['cor61_'+j.id+'_done'];
  if(j.from===id&&done){const p=document.createElement('p');p.className='cor16-travel-note';p.textContent='되돌아온 길에서 듣는 소식 · 「'+j.label+'」을 마친 뒤 이곳 주민들도 일상의 일을 계속해 나간다.';list.appendChild(p);}
  if(done)continue;
  if(j.from===id&&!f||j.to===id&&f){const finish=f,b=document.createElement('button');b.className='choice cor16-hub-choice cor61-job';b.innerHTML='<b>'+escapeHTML(j.label+(finish?' · 전달을 마무리한다':' · 이야기를 듣는다'))+'</b><span>'+escapeHTML(finish?'실제로 목적지까지 왔으니 맡은 사람과 대화를 끝맺을 수 있습니다.':j.hint+' · 목적지 '+COR62_NODES[j.to].name)+'</span>';b.onclick=()=>cor16GoEvent(finish?j.finish:j.start,'local');list.appendChild(b);}
  else if(f){const p=document.createElement('p');p.className='cor16-travel-note';p.textContent='진행 중 의뢰 · '+j.label+' → '+COR62_NODES[j.to].name;list.appendChild(p);}
 }
 for(const q of COR62_SITE_QUESTS){const f=!!state.flags?.[q.carry],done=!!state.flags?.[q.done],back=!!state.flags?.[q.returned];
  let ev=null,desc='';if(id===q.base&&!f&&!done){ev=q.offer;desc='주민의 사정부터 듣고 길 안내를 받을 수 있습니다. 이 의뢰를 받지 않아도 다른 여행은 가능합니다.';}
  else if(id===q.site&&f&&!done){ev=q.onsite;desc='현장 주민과 만나 의뢰를 마무리합니다. 떠났다가 다시 돌아와도 계속할 수 있습니다.';}
  else if(id===q.base&&done&&!back){ev=q.returnEvent;desc='현장을 다녀온 뒤 주민에게 그곳에서 있었던 일을 전합니다. 귀환은 선택 사항입니다.';}
  if(ev){const b=document.createElement('button');b.className='choice cor16-hub-choice cor62-quest';b.innerHTML='<b>'+escapeHTML(q.title+(f?' · 방문 후속':' · 주민에게 부탁을 듣는다'))+'</b><span>'+escapeHTML(desc)+'</span>';b.onclick=()=>cor16GoEvent(ev,'local');list.appendChild(b);}
  if(id===q.site&&state.flags?.[q.unlock]&&!state.eventsSeen.includes(q.daily)){const b=document.createElement('button');b.className='choice cor16-hub-choice cor62-daily';b.innerHTML='<b>이곳 사람들의 평범한 하루를 지켜본다</b><span>개별 마을의 생활과 대화 · 일회성 일상 인카운터</span>';b.onclick=()=>cor16GoEvent(q.daily,'local');list.appendChild(b);}
  if(id===q.site&&done){const p=document.createElement('p');p.className='cor16-travel-note';p.textContent='여기서 해결했던 「'+q.title+'」의 이야기는 끝났지만 마을 사람들의 생활은 계속되고 있습니다.';list.appendChild(p);}
 }
 if(state.travel?.storyNext){const target=cor60EventDestination(state.travel.storyNext,'story');if(target&&target!==id){const p=document.createElement('p');p.className='cor16-travel-note';p.textContent='진행 중인 본편 「'+(EVENT_MAP[state.travel.storyNext]?.title||'다음 사건')+'」은 '+COR62_NODES[target].name+'에서 이어집니다. 도착하려면 연결된 길을 선택해야 합니다.';list.appendChild(p);}}
 for(const b of [...list.querySelectorAll('button.cor17-thread')]){const label=b.querySelector('b')?.textContent||'';const meta=(COR17_THREAD_DATA[state.route]||[]).find(x=>x.name===label),next=meta?(t.threads?.[meta.key]?.next||meta.start):null;
  if(next&&!cor60Allowed(next,'thread')){b.disabled=true;b.title=cor60Hint(next,'thread');b.querySelector('span')?.append(' · '+(COR62_NODES[cor60EventDestination(next,'thread')]?.name||'해당 지역')+'에서 진행');}
 }
 for(const b of [...list.querySelectorAll('button.cor16-hub-choice')])if((b.querySelector('b')?.textContent||'').includes('이전에 맺은 인연을 찾아간다')&&t.storyNext&&!cor60Allowed(t.storyNext,'story')){b.disabled=true;b.title=cor60Hint(t.storyNext,'story');}
};
const cor62BaseRender=cor61BaseRender;
renderGame=function(){if(state?.route)cor60Ensure();cor62BaseRender();if(state?.route&&$('run-step'))$('run-step').textContent+=' · '+COR62_NODES[cor60Ensure()].name;};
window.__COR62_QA__=()=>({version:VERSION,node:state?.route?cor60Ensure():null,sites:Object.keys(COR62_NODES).length,roads:Object.keys(COR62_EDGES).length,locked:COR62_SITE_QUESTS.map(q=>({id:q.site,unlocked:cor62Unlocked(q.site),done:!!state?.flags?.[q.done]})),endings:Object.keys(ENDINGS).length,events:EVENTS.length,stories:COR62_THREAD_SITES,timeout:state?COR39_PACING.lastTurn:null,audit:audit()});



/* COR v0.0.70: localize all 30 pre-existing side threads and representative main resume anchors;
   reunion scenes respond to fulfilled local commitments, not automatic page counts.
   All additions are COR internal local fiction. Underlying scripts, rolls, battle and shops untouched. */
const COR63_THREAD_LOCAL=Object.freeze({
 'A:herbal':'eastwoods','A:warehouse':'eastroad','A:errand':'eastvillage',
 'A:cor34:1':'easttown','A:cor34:2':'easttown','A:cor34:3':'eastroad',
 'A:cor36:seeds':'easthamlet','A:cor37:neighbour':'eastvillage','A:cor38:bridge':'crossford','A:cor48:grain':'easttown',
 'B:mill':'southvillage','B:inn':'southtown','B:errand':'southroad',
 'B:cor34:1':'southtown','B:cor34:2':'southtown','B:cor34:3':'southtown',
 'B:cor36:nightlock':'southhamlet','B:cor37:shifts':'southtown','B:cor38:stair':'southwoods','B:cor48:sluice':'southtown',
 'C:shepherd':'northvillage','C:beacon':'northroad','C:errand':'northtown',
 'C:cor34:1':'northtown','C:cor34:2':'northwoods','C:cor34:3':'northtown',
 'C:cor36:linen':'northhamlet','C:cor37:stitch':'northvillage','C:cor38:lantern':'northwoods','C:cor48:supply':'northtown'
});
/* These anchors are used when an already-suspended chapter is resumed from the travel board.
   They never silently teleport a character, and don't add hard gates inside a climax. */
const COR63_STORY_LOCAL=Object.freeze({
 A201:'capital',A202:'capital',A203:'capital',A204:'eastroad',A205:'eastroad',A206:'eastroad',
 A207:'eastvillage',A208:'eastvillage',A209:'eastroad',A210:'easttown',A211:'easttown',A212:'easttown',
 B201:'capital',B202:'capital',B203:'southroad',B204:'southroad',B205:'southtown',B206:'southtown',B207:'southtown',B208:'southtown',
 C201:'capital',C202:'capital',C203:'northroad',C204:'northroad',C205:'northtown',C206:'northwoods',C207:'northtown',C208:'northtown'
});
const cor63OldDestination=cor60EventDestination;
cor60EventDestination=function(id,mode){
 if(mode==='thread'){
  const m=cor17MetaForEvent(id),location=m&&COR63_THREAD_LOCAL[m.key];
  if(location)return location;
 }
 if(mode==='story'&&COR63_STORY_LOCAL[id])return COR63_STORY_LOCAL[id];
 return cor63OldDestination(id,mode);
};
const COR63_REVISITS=[
 {id:'P63A01',route:'A',node:'easttown',depends:'A:cor48:grain',flag:'cor63_A_town',label:'곡창에 남은 그날의 이름',
 text:'곡창 소도시의 창고 문을 지나자 이네스가 장부를 꺼내 들었다. 지난번 당신과 함께 확인했던 곡식 자루에는 새 표식이 붙어 있었다. 다만 숫자가 맞는다고 모두가 웃을 수 있는 것은 아니었다.\n\n“저 사람은 물건을 훔친 게 아니라 빚 독촉을 피하려고 밤에 옮겼어요.” 이네스가 작은 글씨를 짚었다. “그날 일을 다른 사람들에게도 그렇게 말할 겁니까?” 레노는 문밖에서 새 운송 품삯을 적고 있었다. 당신이 떠난 동안에도 이곳 사람들은 서로 다른 이해를 조율해야 했다.\n\n이번에는 누군가를 구하러 서두를 필요가 없다. 고쳐 놓은 장부가 누구에게 어떤 하루를 남겼는지 물어볼 수 있을 뿐이다.',
 choices:[['이네스와 실제 배급 명단을 대조한다','이네스가 며칠 전보다 편해진 얼굴로 새 표식을 내보였다. 숫자가 아니라 사람의 이름부터 읽기 시작했다.'],['레노에게 다음 호송의 사정을 듣는다','“이번에는 우리도 계약을 제대로 읽을 겁니다.” 레노가 새 품삯을 짚어 보였다.']]},
 {id:'P63A02',route:'A',node:'eastwoods',depends:'A:herbal',flag:'cor63_A_herbal',label:'나디아의 약솥에 다시 피어오른 연기',
 text:'동부 숲 가장자리의 약초 길은 당신이 기억한 것보다 훨씬 좁아져 있었다. 나디아는 비에 젖은 잎을 말리고 있었고, 약솥 바닥에는 이름 모를 꽃가루가 조금 남았다. 그는 먼저 당신의 발을 살폈다.\n\n“지난번에는 급한 사람을 살리려고 왔죠. 오늘은 그러지 않아도 되나요?” 그가 물었다. 약방에는 병에 걸린 사람 외에도 겨울에 불을 지필 수 없는 노인과 길을 잃은 짐꾼이 드나들었다. 나디아는 마법 같은 치료법을 팔지 않았다. 주머니에 남은 약재를 누구에게 먼저 나눌지 고민했다.\n\n숲을 다시 찾아온 이유는 더 값비싼 보물을 찾으려는 것만은 아닐 것이다. 한 번 도왔던 사람이 어떻게 살아가는지 듣는 것도 여행의 일부였다.',
 choices:[['낡은 약초 지도를 함께 정리한다','나디아는 숲에서 절대로 혼자 가지 말아야 할 자리를 표시했다. 장부 한쪽에 당신의 이름이 남았다.'],['환자들의 안부를 듣고 조용히 떠난다','나디아가 문밖까지 배웅했다. “다음엔 아무도 아프지 않을 때 오세요.”']]},
 {id:'P63A03',route:'A',node:'easthamlet',dependsFlag:'cor62_A_done',flag:'cor63_A_hamlet',label:'헤사가 다시 차린 밥상',
 text:'두렁 농가촌의 아침 밥상에는 지난번보다 한 그릇이 더 놓여 있었다. 헤사는 당신을 보더니 빈 그릇을 치우지 않았다. 낯선 손님에게 길을 내주던 첫날과 달리, 이번에는 농부들이 먼저 어제의 작황을 이야기했다.\n\n“장부에 이름을 올려도 빵이 갑자기 자라는 건 아니더군요.” 헤사가 말했다. 그래도 누가 굶고 있는지 모르는 것보다는 낫다고 덧붙였다. 젊은 농부는 길드 서기의 방문을 자랑스럽게 이야기했지만, 옆의 노인은 작황이 나쁜 해가 다시 올 것을 걱정했다.\n\n당신은 이들이 영웅이 아니어도 서로의 겨울을 돕는 사람이라는 걸 보았다. 다음 길로 떠날지, 남아서 이야기를 들을지 선택할 수 있다.',
 choices:[['새 배급표를 함께 읽는다','헤사가 다음 수확을 대비해 남겨 두어야 할 곡식을 표시했다. 당신은 그 이름들을 기억했다.'],['밥상을 치우며 마을 이야기를 듣는다','아이들이 나르는 그릇 사이에서 다음 여행길에 관한 소문을 들었다.']]},
 {id:'P63B01',route:'B',node:'southtown',depends:'B:inn',flag:'cor63_B_town',label:'아린의 여관에 켜진 두 번째 등불',
 text:'수문 장터로 돌아오자 아린의 여관 창가에 작은 등이 하나 더 걸렸다. 아린은 흥정하던 손님에게 장부를 넘기고는 당신에게 다가왔다. 한때는 빚 독촉 때문에 문을 닫을 뻔한 곳이었지만, 지금은 누가 다음 교대에 머무를지 적는 손이 더 바빠 보였다.\n\n“우리가 빚을 다 갚았다는 얘기는 아니에요.” 아린이 웃었다. “그래도 오늘 밤은 빈방이 남고, 내일은 누가 들어올지 알고 있어요.” 탁자에 앉은 뱃사공은 다른 도시에서 온 수리공의 이름을 아린에게 알려 주었다. 발트하펜의 여러 도시가 계약으로 연결된다는 것은 종이만의 문제가 아니었다.\n\n당신이 떠난 뒤에도 이 집은 다음 손님을 맞고 있었다. 이제 그 일상을 어떻게 기억할지 당신에게 달렸다.',
 choices:[['아린에게 새 계약서를 읽어 준다','“이번에는 나도 서명할 문장을 알아요.” 아린이 손등으로 불빛을 가리며 말했다.'],['뱃사공과 다음 길의 물때를 묻는다','오래된 나루에 다시 물이 올랐다는 소식을 들었다. 멀리 돌아가는 길에도 사연은 있었다.']]},
 {id:'P63B02',route:'B',node:'southvillage',depends:'B:mill',flag:'cor63_B_mill',label:'다시 돌아간 방앗간의 작은 소송',
 text:'강가 마을의 방앗간은 지난번보다 느리게 돌아갔지만, 그 대신 물이 넘치는 소리는 줄었다. 방앗간 주인은 당신이 문으로 들어오는 것을 보고 도면을 들었다. “그날 해결했다고 끝난 건 아니었어요. 물은 계속 흐르니까요.”\n\n지난 분쟁에서 자기 몫을 주장했던 농부는 이제 수리 비용의 일부를 맡고 있었다. 다른 주민은 작은 둑을 고쳐도 강 하류에 부담이 간다는 사실을 알게 됐다. 누구도 모든 문제를 한 번의 재판으로 끝낼 수 없었다.\n\n수로를 다루는 사람들은 서로 다른 도시의 법률보다 당장 떨어지는 수위 눈금에 더 익숙했다. 그들의 이야기를 듣는 동안, 당신은 발트하펜이 왜 풍요롭고 동시에 복잡한지 다시 이해하게 되었다.',
 choices:[['새 수위 눈금을 함께 살펴본다','방앗간 주인은 다음 계절의 수리 계획을 보여 주었다. 적어도 갑자기 물을 여는 일은 줄어들 것이다.'],['농부들과 다음 거래에 대해 이야기한다','농부들은 물의 몫을 다투는 대신 곡물의 품질을 먼저 확인하기로 했다.']]},
 {id:'P63B03',route:'B',node:'southhamlet',dependsFlag:'cor62_B_done',flag:'cor63_B_hamlet',label:'루사가 남긴 작업자 명부',
 text:'여울 물레촌으로 돌아오자 루사가 문 위에 새 교대표를 붙이고 있었다. 당신이 처음 방문했을 때는 두 장의 수리 예정일이 서로 달랐지만, 오늘 붙인 종이에는 현장 작업자의 이름이 가장 먼저 보였다.\n\n“어떤 도시에 세금을 냈는지보다 누가 물속에 들어가는지가 중요하다고 했죠.” 루사가 종이를 편다. 견습생은 이제 큰 톱니바퀴를 손대기 전에 옆 사람에게 소리 내어 시간을 확인했다. 큰 도시들의 계약 문제는 여전히 남아 있었다. 하지만 작은 마을의 현장에서는 먼저 지킬 수 있는 약속이 생겼다.\n\n당신이 그날 선택한 방법이 무엇이든, 이곳의 사람들은 계속 물레를 돌린다. 그 사실을 확인하고 다시 길을 선택할 수 있다.',
 choices:[['명부에 빠진 작업자가 없는지 확인한다','루사는 누락된 견습생의 이름을 추가했다. 작은 장부 한 줄이 사람의 안전과 이어져 있었다.'],['물레가 도는 소리를 듣고 떠난다','물레에서 흘러나온 물소리는 지난번보다 일정했다.']]},
 {id:'P63C01',route:'C',node:'northtown',depends:'C:cor34:1',flag:'cor63_C_town',label:'녹은 눈과 새 보급표',
 text:'군수 관문촌에는 아직 눈이 남아 있었지만, 보급 수레가 지나간 자리는 검은 흙이 드러났다. 수리공은 지난번 함께 맞춰 보았던 보급 장부를 다시 꺼냈다. 왕실군과 변경백군의 물자 목록은 여전히 따로 관리되고 있었다.\n\n“도장이 두 개라 불편하긴 하죠.” 보급병이 웃었다. “그래도 같은 길에서 굶는 사람이 없게 해야 하니까요.” 한 병사는 자신의 담요를 민가에 보내는 데 이의를 제기했고, 다른 병사는 가족에게 보내는 편지가 밀리지 않도록 우편 말에 짐을 나눠 실었다.\n\n전쟁이 끝난 북방은 싸움만으로 유지되는 곳이 아니었다. 길을 닦는 손과 옷을 꿰매는 손, 보급표를 지우고 다시 적는 손이 관문을 지켰다.',
 choices:[['군수 장부의 빠진 항목을 확인한다','보급병은 잘못 적힌 상자의 위치를 고쳤다. 크지 않은 도움이지만 내일의 혼선을 줄였다.'],['수선공에게 멀리서 온 소식을 전한다','수선공은 남쪽 도시의 날씨를 물었다. 전쟁 밖의 이야기도 그의 일상이었다.']]},
 {id:'P63C02',route:'C',node:'northvillage',depends:'C:shepherd',flag:'cor63_C_shepherd',label:'베라의 양떼가 지나간 길',
 text:'북방 길목 마을에 돌아오자 베라는 여전히 울타리를 고치고 있었다. 지난겨울에 잃어버린 양의 종소리 대신, 새끼 양들이 제각기 다른 소리로 울었다. 베라는 당신을 알아보고 울타리 안쪽을 가리켰다.\n\n“그때는 어떻게든 내일을 넘기려 했는데, 막상 넘기고 나니 할 일이 더 생겼어요.” 베라는 털을 깎을 때를 알려 주는 손짓을 했다. 도와줄 사람이 줄어든 마을에는 작은 걱정이 끊이지 않았다. 겨울에 떠났던 가족이 돌아올지도 모르고, 어쩌면 또 다른 길로 이사를 갈 수도 있었다.\n\n그날의 구조나 거래가 그들의 생애를 대신 결정하지는 않았다. 다만 베라는 누가 자신을 도왔는지 기억하고 있었다.',
choices:[['양떼 울타리의 빈 틈을 막는다','베라는 양들이 조금 덜 빠져나가겠다며 고맙다고 말했다.'],['베라에게 다음 계절의 계획을 묻는다','베라는 양털을 남쪽 장터에 팔 생각이라고 했다. 무척 평범한 미래였다.']]},
 {id:'P63C03',route:'C',node:'northhamlet',dependsFlag:'cor62_C_done',flag:'cor63_C_hamlet',label:'타멜의 바느질 마지막 매듭',
 text:'솔바람 수선촌으로 돌아오자 타멜이 새 외투를 햇볕에 펼쳐 놓았다. 이전에 당신과 함께 고민했던 군복과 주민의 옷은 모두 제 주인을 찾아가지는 못했지만, 그 뒤로 수선촌에는 새 바느질실이 도착했다고 했다.\n\n“어느 쪽 손이 더 필요했는지를 그날 모두 알게 됐죠.” 타멜이 말했다. 그가 가리킨 벽에는 왕실군과 변경백군의 장갑이 함께 걸려 있었다. 문밖에서 누군가 어린아이의 장화를 들고 기다렸다.\n\n이 작은 곳에도 이름을 남긴 사람이 많다. 누군가는 이곳을 지도에 표시하지 않을지 몰라도 당신에게는 벌써 두 번이나 걸어온 길이었다. 다음 행선지를 정하는 동안 타멜은 다시 바늘을 들었다.',
 choices:[['수선할 외투의 순서를 같이 정한다','타멜이 고개를 끄덕이며 작은 장부에 몇 사람의 이름을 더 적었다.'],['재봉틀 옆에서 사람들의 안부를 묻는다','수선촌 사람들은 각자의 자리로 돌아갔다. 당신이 떠나도 불은 꺼지지 않았다.']]}
];
/* A revisit means actually leaving a settlement and later coming back, not just reloading the board. */
function cor63WasRevisited(node){const history=state?.travel?.cor60History||[];return history.some(h=>h.from===node)&&history.some(h=>h.to===node);}
function cor63ThreadDone(key){return state?.travel?.threads?.[key]?.status==='done';}
function cor63CanReunion(def){return !!state&&state.route===def.route&&cor60Ensure()===def.node&&cor63WasRevisited(def.node)&&!state.flags?.[def.flag]&&!state.eventsSeen.includes(def.id)&&
 (def.dependsFlag?!!state.flags?.[def.dependsFlag]:cor63ThreadDone(def.depends));}
for(const d of COR63_REVISITS){const e={id:d.id,title:d.label,region:COR62_NODES[d.node].name,type:'재방문·후일담',text:d.text,choices:d.choices.map(([text,result])=>({text,auto:true,ok:{flags:{[d.flag]:true}},result,next:'@resume'}))};if(EVENT_MAP[e.id])throw Error('COR63 duplicate '+e.id);EVENTS.push(e);EVENT_MAP[e.id]=e;}
const cor63PreviousHub=cor16RenderHub;
cor16RenderHub=function(list){
 cor63PreviousHub(list);
 if(!state?.route||state.event!=='V100')return;
 const here=cor60Ensure(),t=cor16Travel();
 const buttons=[...list.querySelectorAll('button.cor17-thread')];
 const other=document.createElement('details');other.className='cor63-distant';
 const summary=document.createElement('summary');summary.textContent='다른 거점에서 이어지는 의뢰';other.appendChild(summary);
 let otherCount=0,hereCount=0;
 for(const b of buttons){
  const label=b.querySelector('b')?.textContent||'';
  const m=(COR17_THREAD_DATA[state.route]||[]).find(x=>x.name===label);
  if(!m)continue;
  const id=t.threads?.[m.key]?.next||m.start,target=cor60EventDestination(id,'thread');
  if(target&&target!==here){
   b.disabled=true;b.title=cor60Hint(id,'thread');other.appendChild(b);otherCount++;
  }else{hereCount++;b.disabled=b.disabled||!cor60Allowed(id,'thread');}
 }
 if(otherCount){summary.textContent='다른 거점의 의뢰 '+otherCount+'개 · 위치 확인';list.appendChild(other);}
 const matching=COR63_REVISITS.filter(cor63CanReunion);
 if(matching.length){const title=document.createElement('div');title.className='cor16-hub-label';title.textContent='다시 만난 사람들의 이야기';list.appendChild(title);
  for(const def of matching){const b=document.createElement('button');b.className='choice cor16-hub-choice cor63-reunion';
   b.innerHTML='<b>'+escapeHTML(def.label)+'</b><span>'+escapeHTML('이전에 해결한 일이 그곳 사람들의 일상에 어떤 변화를 남겼는지 듣는다. · 일회성 후속 이야기')+'</span>';
   b.onclick=()=>cor16GoEvent(def.id,'local');list.appendChild(b);
  }
 }
 const story=t.storyNext,storyDest=story&&cor60EventDestination(story,'story');
 if(story&&storyDest&&storyDest!==here){const hint=document.createElement('p');hint.className='cor16-travel-note cor63-main-hint';hint.textContent='본편 다음 이야기 「'+(EVENT_MAP[story]?.title||'새 단서')+'」의 목적지는 '+COR62_NODES[storyDest].name+'입니다. 반드시 왕도를 경유할 필요는 없으며, 지도에 보이는 직접 길과 안전한 우회길을 비교하세요.';list.appendChild(hint);}
 const context=document.createElement('p');context.className='cor16-travel-note cor63-story-marker';context.textContent='현재 머무는 곳: '+COR62_NODES[here].name+' · 이 거점에서 이어지는 의뢰 '+hereCount+'개 · 방문한 길 '+(t.cor60History?.length||0)+'구간. 지역과 인물의 기본 기록은 COR 별도 설정 자료를 따릅니다.';list.appendChild(context);
};
/* A record on the journey screen, not a new completion flag that can be exploited for rewards. */
window.__COR63_QA__=()=>({version:VERSION,threads:Object.keys(COR63_THREAD_LOCAL).length,mainAnchors:Object.keys(COR63_STORY_LOCAL).length,reunions:COR63_REVISITS.length,nodes:Object.keys(COR62_NODES).length,events:EVENTS.length,endingCount:Object.keys(ENDINGS).length,items:ITEMS.length,audit:audit()});


/* COR 0.0.70 — physical continuity for story/climax and authored hero expeditions.
   This patch adds NO invisible teleports, no guaranteed shop, no stat/reward/roll tweaks.
   Existing A/B/C, item/enemy and endings are preserved. */
const COR64_HERO_PLACES=Object.freeze({"P46A01":"eastroad","P46A02":"easttown","P46A03":"eastvillage","P46A04":"easttown","P46A05":"easttown","P46A06":"eastroad","P46A07":"eastvillage","P46A08":"easttown","P46A09":"eastroad","P46A10":"eastwoods","P46A11":"eastroad","P46A12":"easttown","P46A13":"easttown","P46B01":"southroad","P46B02":"southwoods","P46B03":"southtown","P46B04":"southwoods","P46B05":"southtown","P46B06":"southroad","P46B07":"southvillage","P46B08":"southwoods","P46B09":"southroad","P46B10":"southwoods","P46B11":"southroad","P46B12":"southtown","P46B13":"southvillage","P46C01":"northroad","P46C02":"northroad","P46C03":"northwoods","P46C04":"northvillage","P46C05":"northwoods","P46C06":"northtown","P46C07":"northwoods","P46C08":"northvillage","P46C09":"northroad","P46C10":"northwoods","P46C11":"northwoods","P46C12":"northtown","P46C13":"northwoods","P55A01":"easttown","P55A02":"eastroad","P55A03":"eastroad","P55A04":"easttown","P55A05":"eastvillage","P55A06":"eastroad","P55A07":"eastvillage","P55A08":"easttown","P55A09":"eastroad","P55A10":"easttown","P55A11":"eastroad","P55A12":"easttown","P55B01":"southtown","P55B02":"southroad","P55B03":"southwoods","P55B04":"southtown","P55B05":"southwoods","P55B06":"southtown","P55B07":"southvillage","P55B08":"southroad","P55B09":"southtown","P55B10":"southwoods","P55B11":"southroad","P55B12":"southtown","P55C01":"northtown","P55C02":"northroad","P55C03":"northwoods","P55C04":"northtown","P55C05":"northroad","P55C06":"northwoods","P55C07":"northvillage","P55C08":"northtown","P55C09":"northwoods","P55C10":"northroad","P55C11":"northwoods","P55C12":"northtown","P56A01":"easttown","P56A02":"eastroad","P56A03":"eastroad","P56A04":"eastvillage","P56A05":"eastwoods","P56A06":"easttown","P56B01":"southtown","P56B02":"southroad","P56B03":"southwoods","P56B04":"southvillage","P56B05":"southwoods","P56B06":"southtown","P56C01":"northtown","P56C02":"northroad","P56C03":"northwoods","P56C04":"northvillage","P56C05":"northwoods","P56C06":"northtown"});
const COR64_THREAD_PLACES=Object.freeze({"P48A01":"easttown","P48A02":"easttown","P48A03":"eastroad","P48A04":"easttown","P48A05":"easttown","P48B01":"southtown","P48B02":"southtown","P48B03":"southwoods","P48B04":"southtown","P48B05":"southvillage","P48C01":"northtown","P48C02":"northtown","P48C03":"northwoods","P48C04":"northvillage","P48C05":"northtown","A301":"eastwoods","A302":"eastwoods","A303":"eastwoods","B301":"southvillage","B302":"southvillage","B303":"southvillage","C301":"northvillage","C302":"northwoods","C303":"northvillage"});
function cor64Site(id,mode){
 if(COR64_HERO_PLACES[id])return COR64_HERO_PLACES[id];
 if(mode==='thread'&&COR64_THREAD_PLACES[id])return COR64_THREAD_PLACES[id];
 return cor60EventDestination(id,mode);
}
function cor64DestinationInfo(id,mode){
 const node=cor64Site(id,mode);
 const def=node&&COR62_NODES[node];
 return def?{id:node,name:def.name,title:EVENT_MAP[id]?.title||id}:null;
}
/* Per-scene detours for existing multi-location subthreads. The player must actually
   visit the other settlement; the thread's progress/flags survive departure. */
const cor64BeforeDestination=cor60EventDestination;
cor60EventDestination=function(id,mode){
 if(mode==='thread'&&COR64_THREAD_PLACES[id])return COR64_THREAD_PLACES[id];
 return cor64BeforeDestination(id,mode);
};
/* Historical P46/P55/P56 scenes were all accessible from ANY node in their region.
   Physically ground these story scenes; never move the hero without a road choice. */
const cor64BeforeGo=cor16GoEvent;
cor16GoEvent=function(id,mode){
 const dest=COR64_HERO_PLACES[id];
 if(dest&&state?.event==='V100'&&!(state?.cor150?.storyChosen&&mode==='story')&&cor60Ensure()!==dest){
  const where=COR62_NODES[dest];
  notify('「'+(EVENT_MAP[id]?.title||'다음 원정')+'」은 '+where.name+'에서 이어집니다. 이동 메뉴의 길을 따라 직접 찾아가세요.');return;
 }
 return cor64BeforeGo(id,mode);
};
/* Major climax links were sometimes automatically played despite their different
   mapped destinations. Safely hold the already-computed pending result at the hub;
   re-enter original nextEvent on arrival, so no reward/roll/rewrite is repeated. */
const COR64_CRITICAL_LINKS=Object.freeze({A210:'E011',A212:'E012',B208:'B004',C208:'C004'});
const cor64BeforeNext=nextEvent;
nextEvent=function(){
 const from=state?.event,pending=state?.pending,to=pending?.next,t=state?.travel;
 if(t&&state.route&&state.status==='active'&&t.mode==='story'&&!state?.cor150?.storyChosen&&!t.cor64Deferred&&
    COR64_CRITICAL_LINKS[from]===to&&!pending.end&&!pending.sideReturn&&
    !state.combat&&COR11_CLIMAX.has(to)){
  const dest=cor60EventDestination(to,'story'),here=cor60Ensure();
  if(dest&&dest!==here){
   t.cor64Deferred={from,pending:JSON.parse(JSON.stringify(pending)),destination:dest};
   t.storyNext=to;t.mode=null;t.activeEvent=null;
   state.pending=null;state.event='V100';state.combat=null;t.lastPassage=null;
   logText('[여정 대기] '+EVENT_MAP[to].title+' — '+COR62_NODES[dest].name+'까지 직접 이동해야 한다.');
   if(!commit())return;renderGame();return;
  }
 }
 return cor64BeforeNext();
};
const cor64BeforeResume=cor16Resume;
cor16Resume=function(kind){
 const t=state?.travel,defer=kind==='story'&&t?.cor64Deferred;
 if(!defer)return cor64BeforeResume(kind);
 if(!requireFresh()||state.event!=='V100'||state.pending||state.combat)return;
 if(cor60Ensure()!==defer.destination){
  notify('앞서 확인한 다음 목적지 '+COR62_NODES[defer.destination].name+'까지 이동해야 합니다.');return;
 }
 // All selection outcomes were applied before nextEvent. Resume ONLY the continuation.
 t.cor64Deferred=null;t.storyNext=null;t.mode='story';t.activeEvent=defer.from;
 state.event=defer.from;state.pending=defer.pending;
 return cor64BeforeNext();
};
/* The journey board explains rather than offers a teleport.
   Disabled scenes remain visible with exact locations and reasons to go there. */
const cor64BeforeHub=cor16RenderHub;
cor16RenderHub=function(list){
 cor64BeforeHub(list);
 if(!state?.route||state.event!=='V100')return;
 const here=cor60Ensure(),t=cor16Travel();
 const locator=[['.cor46-next',()=>{const n=cor46Seen()+1;return n<=13?'P46'+state.route+String(n).padStart(2,'0'):null;}],
 ['.cor55-journey',()=>cor55NextEpisode()?.id],['.cor56-expedition',()=>cor56Current()?.id]];
 const upcoming=[];
 for(const [selector,getId] of locator){
  const el=list.querySelector(selector),id=getId();if(!el||!id)continue;
  const info=cor64DestinationInfo(id,'free');if(!info)continue;
  el.dataset.cor64Next=id;el.dataset.cor64Site=info.id;
  const existing=el.querySelector('span');
  if(existing)existing.textContent+=' · 장면 장소: '+info.name;
  if(info.id!==here){el.disabled=true;el.title=info.name+'까지 실제 길을 따라 이동해야 진행 가능';upcoming.push(info);}
 }
 if(t.cor64Deferred){const d=t.cor64Deferred;upcoming.unshift(cor64DestinationInfo(t.storyNext,'story'));}
 const note=document.createElement('p');note.className='cor16-travel-note cor64-place-note';
 const recent=(t.cor60History||[]).at(-1);
 const seen=recent?('방금 지나온 길: '+COR62_NODES[recent.from].name+' → '+COR62_NODES[recent.to].name+'. '):'';
 const guide=upcoming.filter(Boolean).slice(0,3).map(k=>'「'+k.title+'」은 '+k.name+'에서 진행').join(' · ');
 note.textContent=seen+(guide||'지금 있는 장소에서 일상과 의뢰를 살피거나, 다른 거점으로 여행할 수 있습니다.')+' · 의뢰가 멀리 있어도 순간 이동하지 않으며, 왕도를 돌아가는 안전한 길 또는 가까운 지름길을 선택할 수 있습니다.';
 list.appendChild(note);
};
/* Previously the v044 closure-phase movement limit was 138 even when a long
   accepted heroic investigation remained active. Allow only that pending hero arc
   a bounded travel window; never extend an ordinary life or remove the finale. */
const cor64PrevFinalChapter=Object.getOwnPropertyDescriptor(COR39_PACING,'finalChapter').get;
Object.defineProperty(COR39_PACING,'finalChapter',{configurable:true,enumerable:true,get:function(){
 const base=cor64PrevFinalChapter.call(COR39_PACING);
 if(!state?.status||state.status!=='active'||!cor46Eligible()||cor46Seen()>=13)return base;
 return Math.max(base,Math.min(183,COR39_PACING.lastTurn-1));
}});
window.__COR64_QA__=()=>({version:VERSION,events:EVENTS.length,heroMapped:Object.keys(COR64_HERO_PLACES).length,threadStages:Object.keys(COR64_THREAD_PLACES).length,nodes:Object.keys(COR62_NODES).length,endings:Object.keys(ENDINGS).length,items:ITEMS.length,threads:Object.values(COR17_THREAD_DATA).flat().length,audit:audit()});


/* COR v0.0.70: authored narrative, optional local investigation scenes and
 * reactive dialogue. Local incidents only: no newly asserted shared canon.
 * No combat/dice/save/loot formulas or existing event branching are altered. */
const COR66_SCENES=[{"id":"P66A01","route":"A","phase":2,"node":"easttown","title":"장부에서 지워진 사람","region":"황금 들판 곡창 소도시","type":"지역 조사","text":"시장 종이 울리기 전, 이네스가 접힌 배급 장부를 품에서 꺼낸다. 마침 새벽 배급을 받으러 온 사람들 사이에서 한 소년이 세 번째로 자신의 이름을 찾는다. 서기는 어제도, 오늘도 그 집이 명단에 없다고 대답한다.\n\n“혁명이 끝났는데도 누구는 종이 한 장이 없어 밥을 못 먹나요?” 소년의 어머니가 묻자, 레노가 말없이 장부를 받아 든다. 누군가 잉크로 지운 흔적 옆에는 낯선 운송 번호가 적혀 있다. 그 번호는 앞서 들었던 수레 이야기와도 어딘가 닮았다.\n\n이네스는 목소리를 낮춘다. “번호가 같다고 같은 범인인 건 아니에요. 그래도 누군가 일부러 지운 거라면, 이 사람을 다시 명단에 적는 일만으론 끝나지 않겠죠.” 장부 뒤편의 흰 여백에는 아직 잉크가 마르지 않았다.","choices":[{"text":"가족에게 먼저 임시 배급을 연결하고 증언을 청한다","stat":"speech","diff":2,"success":"어머니는 배급표의 빈칸을 가리키며 해당 날짜에 수레가 바뀌었다고 털어놓는다. 이네스는 가족의 이름을 공개하지 않겠다고 약속한다.","fail":"가족은 낯선 사람 앞에서 더 말하기 어렵다고 했다. 레노는 배급을 받을 창구와 담당자 이름만 조용히 적어 준다.","ok":{"flags":{"cor66A01_1":true}},"no":{"flags":{"cor66A01Fail1":true}},"next":"@resume"},{"text":"지운 번호와 창고의 입출고 표시를 대조한다","stat":"knowledge","diff":2,"success":"물품이 사라진 시각과 명단이 바뀐 시각이 일치했다. 이네스는 장부 한 쪽을 따로 봉해 보관했다.","fail":"번호는 비슷했지만 결정적으로 같은 것인지는 알 수 없었다. 이네스는 추측을 정식 기록에 적지 않기로 했다.","ok":{"flags":{"cor66A01_2":true}},"no":{"flags":{"cor66A01Fail2":true}},"next":"@resume"}]},{"id":"P66A02","route":"A","phase":5,"node":"eastvillage","title":"밭두렁의 두 증언","region":"황금 들판 접경 마을","type":"주민과의 약속","text":"비가 그친 밭두렁에서 서로 다른 방향을 가리키는 두 사람이 언성을 높인다. 한쪽은 무장한 낯선 사람들이 곡물 창고 쪽으로 갔다고 했고, 다른 쪽은 그날 군복을 입은 사람을 본 적이 없다며 고개를 젓는다. 레노가 먼저 입을 열려 하자 수지가 팔꿈치로 그를 살짝 건드린다.\n\n“두 사람 말이 다를 때는 둘 중 하나를 거짓말쟁이로 만들기가 쉬워요.” 수지가 말한다. 그러자 마차 수리를 맡는 노인이 당신을 옆으로 부른다. “그날 빛이 어두웠소. 옷 색보다 수레바퀴 한쪽이 덜컹거린 소리가 더 기억나.” 노인은 오래전 전쟁에서 소문 하나가 마을을 갈라놓았던 일을 기억하고 있었다.\n\n마을 회관에는 서로 이름을 적지 않으려는 사람들이 앉아 있다. 조사가 커질수록 누군가 보복을 두려워한다는 사실도 선명해진다. 당신이 무엇을 기록하느냐에 따라 다음 사람이 입을 열지 결정할지 모른다.","choices":[{"text":"서로 다른 증언을 구분하여 익명 기록으로 보관한다","stat":"knowledge","diff":3,"success":"노인의 바퀴 자국 설명과 주민의 시간 기록이 서로 이어졌다. 수지는 이름을 숨긴 진술서에 서명했다.","fail":"진술 내용은 어긋난 채 남았다. 수지는 누구의 말을 더 믿는지 지금 결정하지 말자고 당부했다.","ok":{"flags":{"cor66A02_1":true}},"no":{"flags":{"cor66A02Fail1":true}},"next":"@resume"},{"text":"주민들이 직접 안전한 증언 방식을 정하게 한다","stat":"speech","diff":3,"success":"마을 사람들은 이름을 기록하지 않는 공동 회의에 동의했다. 레노는 이제야 침묵했던 마부 한 명이 다가오는 것을 보았다.","fail":"회의는 쉽게 성사되지 않았다. 그러나 노인은 다음 날 다시 이야기할 마음은 남겨 두었다.","ok":{"flags":{"cor66A02_2":true}},"no":{"flags":{"cor66A02Fail2":true}},"next":"@resume"}]},{"id":"P66A03","route":"A","phase":8,"node":"eastroad","title":"마차가 멈춘 길","region":"동부 곡물 교역로","type":"길목에서의 판단","text":"교역로 끝에 수레 세 대가 멈춰 있다. 한 대는 곡식, 한 대는 낡은 농기구, 나머지 한 대는 천으로 덮여 내용물을 알 수 없다. 유안은 마부들이 서로의 얼굴을 피하는 모습을 보고 고삐를 늦춘다. “저 사람들 전부가 나쁜 일에 가담한 건 아닐 거예요. 그래도 지금은 말을 걸기조차 무서워하네요.”\n\n수지가 물이 담긴 주전자를 건네자 맨 뒤 마부가 겨우 입을 연다. 운송장이 바뀐 것은 사실이지만, 바꾸라고 명령한 사람의 이름은 모른다는 이야기다. 레노는 그 말을 즉시 반란의 증거로 삼으려는 민병에게 손을 들어 기다려 달라고 한다.\n\n멀리 보이는 창고 지붕 아래로 사람들이 모이고 있다. 경계병의 수는 늘었지만, 곡물을 기다리는 가족의 수도 줄지 않았다. 오늘 길을 어떻게 지나느냐에 따라 며칠 뒤 양쪽에 설 사람의 숫자가 달라질 것이다.","choices":[{"text":"마부들이 빠져나갈 통로를 열고 운송장을 받는다","stat":"will","diff":3,"success":"마부들은 짐을 내려놓고 집으로 돌아갔다. 유안은 이름 없는 진술서를 증거 꾸러미에 넣었다.","fail":"겁에 질린 마부들이 쉽게 움직이지 못했다. 레노는 무장대와 주민의 거리를 더 벌렸다.","ok":{"flags":{"cor66A03_1":true}},"no":{"flags":{"cor66A03Fail1":true}},"next":"@resume"},{"text":"화물과 인원을 구분하여 안전한 검문을 제안한다","stat":"knowledge","diff":3,"success":"수상한 화물만 분리되어 조사됐다. 식량 수레는 마을로 계속 갈 수 있었다.","fail":"화물 구분이 늦어 길이 막혔다. 수지는 식량을 실은 수레부터 우회시키기 위해 뛰어갔다.","ok":{"flags":{"cor66A03_2":true}},"no":{"flags":{"cor66A03Fail2":true}},"next":"@resume"}]},{"id":"P66B01","route":"B","phase":2,"node":"southtown","title":"계단 아래의 교대장","region":"발트하펜 수문 장터","type":"지역 조사","text":"수문 장터 뒤 계단 아래에는 벽에 걸린 교대장이 두 장 있다. 한 장은 젖어서 모서리가 찢어졌고, 다른 장에는 같은 밤 같은 시간에 서로 다른 감독의 서명이 남아 있다. 수아는 장갑을 벗어 잉크가 번진 자리를 가리킨다. “누가 일부러 고쳤을 수도 있지만, 물에 젖은 종이를 옮겨 적다가 틀렸을 수도 있어요.”\n\n도린은 서둘러 고발장을 적으려는 사람에게 연필을 내려놓으라고 말한다. “사고가 났으니 누군가 책임져야 해요. 하지만 책임자를 정하려고 사실을 거꾸로 만들 수는 없죠.” 그때 작업자 한 사람이 문밖에서 기다리고 있다며 아델이 당신을 부른다. 그는 막내 견습생의 손등에 남은 밧줄 자국을 보여 준다.\n\n시장에선 평소처럼 생선값을 흥정하지만, 수로 아래 작업실에는 밤새 누가 남았는지조차 기록되지 않았다. 한 사람의 작은 실수가 아니라, 몇 도시가 공유하는 시설의 오래된 허점일지도 모른다.","choices":[{"text":"실제 작업자들의 교대 시간을 별도로 받아 적는다","stat":"speech","diff":2,"success":"작업자들은 감독의 서명보다 한 시간 먼저 수위가 올랐다고 말했다. 수아는 누가 벌을 받을지보다 먼저 물길의 시간을 적었다.","fail":"일꾼들은 추가 근무 수당이 끊길까 봐 말하기를 꺼렸다. 도린은 무리하게 이름을 요구하지 않았다.","ok":{"flags":{"cor66B01_1":true}},"no":{"flags":{"cor66B01Fail1":true}},"next":"@resume"},{"text":"두 기록의 잉크와 시간 순서를 대조한다","stat":"knowledge","diff":2,"success":"복사된 기록 한 장이 원래 기록보다 늦게 작성됐다는 사실이 드러났다. 도린은 아직 범인을 지목하지 않았다.","fail":"젖은 글씨는 충분한 증거가 아니었다. 수아는 다음 점검에 사용할 빈 기록지를 더 가져왔다.","ok":{"flags":{"cor66B01_2":true}},"no":{"flags":{"cor66B01Fail2":true}},"next":"@resume"}]},{"id":"P66B02","route":"B","phase":5,"node":"southvillage","title":"빌린 배의 주인","region":"발트하펜 수로 마을","type":"구조와 계약","text":"수로 마을 선착장에 낡은 구조선이 한 척 묶여 있다. 아델은 배를 고치는 데 자신의 저축을 썼지만, 장부에는 배의 주인이 다른 도시의 대출 조합으로 적혀 있다. 물이 차오르면 주민을 옮길 배가 필요하고, 계약 날짜가 지나면 배를 빼앗길 수도 있다.\n\n“사람을 구하자고 남의 배를 훔칠 수는 없잖아요.” 수아가 말한다. 아델은 그 말이 틀리지 않아서 더 화가 난 듯 닳은 뱃전을 손으로 쓸어내린다. “배가 내 것이 아닌 건 알아. 그렇다고 물이 들어오는데 서류를 가진 사람이 오기만 기다릴 수도 없잖아.” 도린은 계약서의 표지를 닫는다.\n\n강 건너에선 방앗간 주인이 며칠째 멈춘 물레를 바라보고 있다. 이 배가 한 번 움직이면 누구를 먼저 태울지, 그 뒤 수리비를 누가 낼지 아직 아무도 합의하지 못했다.","choices":[{"text":"배 소유자와 마을 사람을 함께 만나 긴급 사용 동의를 구한다","stat":"speech","diff":3,"success":"대출 조합 직원도 주민 대표 앞에서 긴급 사용과 복구 비용을 구분해 적었다. 아델은 당장 항해 준비를 시작했다.","fail":"소유자 측은 즉답하지 않았다. 아델은 먼저 배에 물이 새는 곳부터 고쳤다.","ok":{"flags":{"cor66B02_1":true}},"no":{"flags":{"cor66B02Fail1":true}},"next":"@resume"},{"text":"운항 가능한 배와 선원을 먼저 조사해 대체 구조선을 확보한다","stat":"knowledge","diff":3,"success":"작은 배 두 척을 묶어 최소한의 대피 순서를 만들었다. 아델은 배가 한 척뿐이라는 생각에서 벗어났다.","fail":"낡은 배들은 바람이 강하면 쓸 수 없었다. 수아는 잠시 피할 수 있는 높은 건물도 표시했다.","ok":{"flags":{"cor66B02_2":true}},"no":{"flags":{"cor66B02Fail2":true}},"next":"@resume"}]},{"id":"P66B03","route":"B","phase":8,"node":"southroad","title":"강 건너의 세 번의 불빛","region":"남부 수로 교역길","type":"피난 준비","text":"비가 짙어지는 저녁, 강 건너 작은 마을에서 등불이 세 번 켜졌다 꺼진다. 누군가는 그것을 평범한 배의 신호라 하고, 다른 사람은 갑문 사고를 알리는 약속된 경고라고 말한다. 수아가 낡은 신호표를 펼치자 거기에는 같은 세 번의 불빛이 서로 다른 뜻으로 쓰여 있다.\n\n“우리가 고장 난 쇠붙이만 고치면 될 줄 알았죠.” 도린이 물기 묻은 종이를 내려놓는다. 아델은 강 건너에 남아 있을 사람을 세느라 대답하지 않는다. 뱃사공은 건너편으로 바로 가는 길이 빠르지만 물살이 거세고, 왕도 쪽 큰길로 돌아가면 안전하되 시간이 더 걸린다고 설명한다.\n\n누군가는 오늘 밤 배를 띄우고, 누군가는 연락을 기다리며 둑 위에 남아야 한다. 누구의 이름이 명령서에 쓰이든, 구조를 기다리는 사람들에게는 그 차이가 보이지 않는다.","choices":[{"text":"서로 다른 세 신호의 뜻을 통일해 주변 거점에 알린다","stat":"knowledge","diff":3,"success":"경고가 어디에서 오든 같은 대응을 하도록 약속이 정리됐다. 아델은 건너편 주민들에게도 신호를 보내기 시작했다.","fail":"서로 쓰던 약속이 달라 정리가 늦었다. 도린은 모든 배가 먼저 멈춰 서도록 지시했다.","ok":{"flags":{"cor66B03_1":true}},"no":{"flags":{"cor66B03Fail1":true}},"next":"@resume"},{"text":"강가 선원과 주민 대표가 직접 대피 순서를 정하게 한다","stat":"speech","diff":3,"success":"이동이 어려운 사람의 이름이 먼저 적혔다. 수아는 구조 순서표를 방앗간에도 붙였다.","fail":"이웃 마을 사이에 책임 다툼이 남았다. 아델은 더 늦기 전에 대기선을 높은 곳으로 옮겼다.","ok":{"flags":{"cor66B03_2":true}},"no":{"flags":{"cor66B03Fail2":true}},"next":"@resume"}]},{"id":"P66C01","route":"C","phase":2,"node":"northtown","title":"돌아오지 않은 세 번째 이름","region":"재의 변경백령 군수 관문촌","type":"실종 기록","text":"북방 관문촌의 막사에서 타스린이 이름표 두 개와 빈 나무판 하나를 책상에 올린다. 실종된 순찰병 셋 중 둘은 마지막 목격자가 있지만, 세 번째 이름 옆에는 이탈 시간조차 적혀 있지 않다. 니벨은 왕실군의 보고서와 변경백군의 보급 기록을 나란히 펼친다. 같은 방어선에 섰어도 기록을 남기는 방식이 달랐던 것이다.\n\n“둘이 서로를 의심할 이유는 없습니다. 하지만 이대로면 같은 산길에 수색대가 두 번 들어갑니다.” 니벨의 말에 보급병이 고개를 숙인다. 라헤나는 젖은 외투 한 벌을 들고 들어온다. 주인이 누군지는 모르지만 안감에 아이가 바느질한 작은 별이 있다고 한다.\n\n마을 사람들은 괴물의 이름을 말하기 시작했다. 타스린은 그 소문에 반박하기보다, 아직 살아 있을지 모를 사람의 이름부터 정확히 남기자고 한다.","choices":[{"text":"서로 다른 두 부대의 기록을 맞춰 실종자의 마지막 위치를 확인한다","stat":"knowledge","diff":2,"success":"양쪽 장부에 빠진 시간을 채워 한 명의 마지막 행방을 좁혔다. 니벨은 수색대에 중복 없는 구간을 배정했다.","fail":"기록의 빈칸은 여전히 남았다. 니벨은 빈칸을 임의로 메우지 않겠다고 했다.","ok":{"flags":{"cor66C01_1":true}},"no":{"flags":{"cor66C01Fail1":true}},"next":"@resume"},{"text":"실종자의 가족을 찾아 외투의 주인과 연결될 단서를 모은다","stat":"speech","diff":2,"success":"라헤나는 별무늬를 알아보는 사람을 찾았다. 타스린은 이름표가 아닌 사람의 삶부터 기억하기로 했다.","fail":"가족들이 아직 문을 열지 않았다. 라헤나는 외투를 말려 두고 아무 이름도 적지 않았다.","ok":{"flags":{"cor66C01_2":true}},"no":{"flags":{"cor66C01Fail2":true}},"next":"@resume"}]},{"id":"P66C02","route":"C","phase":5,"node":"northvillage","title":"밤새 꺼지지 않은 화덕","region":"재의 변경백령 북방 마을","type":"겨울의 약속","text":"눈 내린 북방 마을의 수선집은 늦도록 불이 켜져 있다. 라헤나와 타멜은 병사의 장갑을 꿰매고, 옆방에서는 겨울을 나려는 주민들이 아이의 신발을 고친다. 타스린은 전장에 나갈 수 없는 늙은 목수에게서 낡은 봉화대 도면을 받아 왔다. 목수는 말을 덧붙인다. “그때는 여길 순찰하던 사람이 길을 다 알았지. 지금은 그 사람들 이름도 가물가물해.”\n\n한 병사가 순찰대 장비를 먼저 고쳐 달라고 부탁하자 아이 어머니가 고개를 든다. 둘 다 필요한 일이라는 걸 알면서도 수선집에 남은 가죽은 한 장뿐이다. 니벨은 명령서로 결론을 내기 전에 주민의 이야기를 듣자고 한다.\n\n이 작은 마을에서 마련한 물건들이 며칠 뒤 산길에서 누군가를 살릴지도 모른다. 그러나 수선할 가죽이 부족하다는 사정만으로 살아 있는 사람을 포기할 수는 없다.","choices":[{"text":"부대와 주민의 장비를 함께 점검해 우선순위를 세운다","stat":"knowledge","diff":3,"success":"오래된 보호구를 고쳐 재사용하고 아이 신발에 쓸 가죽도 남겼다. 라헤나는 출발 명단에 실제 필요한 물품을 적었다.","fail":"손볼 장비가 예상보다 많았다. 타멜은 가죽을 나누기 전에 새 보급품을 요청했다.","ok":{"flags":{"cor66C02_1":true}},"no":{"flags":{"cor66C02Fail1":true}},"next":"@resume"},{"text":"보급 담당자와 주민이 직접 수선 작업을 나누도록 돕는다","stat":"speech","diff":3,"success":"수선집의 밤이 길어졌지만 모두 자기 몫의 일을 맡았다. 타스린은 수색대에 가져갈 여분 장갑을 받았다.","fail":"서로 피곤해 작업이 늦어졌다. 니벨은 오늘 안에 모든 일을 끝내라는 명령을 취소했다.","ok":{"flags":{"cor66C02_2":true}},"no":{"flags":{"cor66C02Fail2":true}},"next":"@resume"}]},{"id":"P66C03","route":"C","phase":8,"node":"northwoods","title":"쇳소리보다 먼저 들린 발소리","region":"재의 변경백령 잿빛 산길","type":"위험 지역 조사","text":"폐전장 외곽의 눈 위로 두 종류의 발자국이 겹쳐 있다. 한쪽은 오래된 철제 장화 같은 깊은 자국이고, 다른 쪽은 짐을 끈 사람이 남긴 얕은 자국이다. 타스린은 불길한 전설을 떠올리지만 곧 말을 멈춘다. “이걸 보고 무슨 기사가 되살아났다고 쓸 수는 없겠지요.”\n\n니벨은 오른쪽 골짜기의 길이 짧지만 낙석을 피하기 어렵다고 설명한다. 우회로는 관문 순찰대가 관리하지만 수색이 늦어질 수 있다. 라헤나는 누군가 지나가며 떨어뜨린 작은 붕대를 발견한다. 아직 마르지 않은 피가 묻어 있다.\n\n“누군가 살아서 지나갔어요.” 라헤나가 말한다. 소리가 들리는 곳을 향해 무턱대고 돌진할 것인지, 살아 있는 사람의 흔적부터 좇을 것인지. 그 차이를 다음 수색대가 기억하게 될 것이다.","choices":[{"text":"얕은 발자국과 붕대의 흔적을 따라 생존자를 먼저 찾는다","stat":"agility","diff":3,"success":"바위 그늘의 부상자를 발견해 관문으로 보낼 수 있었다. 타스린은 낡은 갑주와 살아 있는 사람의 이야기를 분리해 기록했다.","fail":"바람이 발자국을 지워 더 나아가지 못했다. 니벨은 마지막 확인 지점을 지도에 남겼다.","ok":{"flags":{"cor66C03_1":true}},"no":{"flags":{"cor66C03Fail1":true}},"next":"@resume"},{"text":"우회로에 구조 표식을 남겨 수색대가 돌아올 길을 확보한다","stat":"will","diff":3,"success":"위험한 골짜기를 지나지 않고도 구조대가 오갈 수 있는 길을 표시했다. 라헤나는 붕대를 추가로 준비했다.","fail":"일부 표식이 눈에 묻혔다. 타스린은 사람을 더 보내기 전에 봉화대 연락부터 확인했다.","ok":{"flags":{"cor66C03_2":true}},"no":{"flags":{"cor66C03Fail2":true}},"next":"@resume"}]}];
const COR66_CORE_APPEND={"P46A01":"유안이 마차 바퀴에 묻은 흙을 떼어 작은 종이에 싼다. “곡물을 실었다면 이런 쇳가루가 남을 리 없어요. 다만 저도 눈으로 화물 안을 보지는 못했습니다.” 레노는 그의 말을 그대로 받아 적는다. 문장이 낡았다는 사실이 무장대의 정체를 증명하지는 않는다. 당신이 지금 확인할 수 있는 건 이 길을 오간 사람의 행적뿐이다.","P46A04":"수지는 창고의 대기줄을 가리키며 말한다. “누가 옳은지 따지는 동안에도 저 사람들은 오늘 먹을 게 필요해요.” 레노는 배급을 줄이지 않으면서도 수상한 화물을 조사할 수 있는지 묻는다. 문서와 사람의 생계가 같은 탁자 위에 놓인다. 어느 쪽을 먼저 선택하느냐는 내일의 증언에도 영향을 줄 것이다.","P46A07":"유안은 길목에서 낯익은 수레를 보고도 곧바로 범인을 지목하지 않는다. “저 마부는 두 아이를 키워요. 그날 누구에게 길을 내줘야 했는지부터 물어야 해요.” 전령의 붉은 실과 목격자의 기억이 어긋나는 곳이 보인다. 실 하나가 사람을 묶을 수도, 불필요한 누명을 막을 수도 있다.","P46A10":"사람들이 무장대의 깃발을 보고 멈춰 선다. 처음엔 몇 장의 운송 문서에 불과했던 조사가 이제 배급 창고와 주민의 안전을 건드린다. 레노가 낮은 목소리로 말한다. “상대가 어느 왕가를 들먹이든, 여기 있는 주민은 그들의 증거가 아닙니다.” 무장대의 실체에 대한 결론은 아직 남아 있지만, 오늘의 선택을 미룰 수는 없다.","P46A13":"문을 닫은 회관 바깥에서 배급을 기다리는 아이들의 목소리가 들린다. 수지는 잉크가 번진 기록과 남은 곡물 자루를 나란히 놓는다. “이번 일을 해결한다 해도 수확은 다시 해야 해요.” 레노는 누구의 이름을 공적에 남기든, 거짓 혐의로 끌려간 사람의 이름을 먼저 바로잡자고 한다. 이 자리의 결단은 승리의 별명보다 오래 남을 것이다.","P46B01":"수아는 물에 잠긴 발판에서 발을 떼고, 어두운 틈새로 손전등 대신 등불을 비춘다. “저 소리는 물이 들면 나는 소리예요. 그런데 아직 이쪽 수위는 낮아야 해요.” 도린은 그녀를 뒤로 물린다. 사고가 우연이 아니라고 의심할 만한 징후지만, 누구의 의도였는지는 아직 알 수 없다.","P46B04":"계단에는 조개껍질과 진흙이 섞여 있다. 아델이 남겼다는 분필 화살표를 따라가자 관리표에 없는 문이 나온다. 수아가 이를 악문다. “도망쳤다고 적을 거면, 저 사람을 찾고 나서 적어요.” 베사는 구조용 밧줄을 먼저 확인한다. 잘못된 한 걸음은 실종자를 더 늘릴 수 있다.","P46B07":"주민들은 수문 기계의 이름보다 집에 물이 들어오는 시간을 알고 싶어 한다. 도린은 정치인들의 책임 공방을 듣다가 빈 지도 위에 연필로 대피선을 긋는다. “누가 비용을 낼지는 살아남아서 따집시다.” 선창 일꾼과 금융 조합 직원까지 같은 골목으로 모인다. 서로 이해관계가 다르다는 사실만큼 같은 물을 피해야 한다는 사실도 분명해진다.","P46B10":"도린은 여러 도시에서 가져온 지도를 바닥에 늘어놓는다. 각 지도는 자기 관할 구역을 자세히 그렸지만, 물길이 경계를 넘는 지점에서는 모두 비어 있다. 아델이 젖은 손으로 빈 공간을 짚는다. “저기에 배 한 척이 있다고 적어 놓으면, 정말 누군가를 태울 수 있어요?” 종이에 그은 선과 실제 사람의 이동이 일치해야 할 때가 왔다.","P46B13":"뒤편에 선 수아는 마지막 지시를 기다리면서도 당신을 바라보지 않는다. 그녀의 눈은 물살과 계산표를 오가고 있다. 아델은 선원들을 대피선에 태울 준비를 마쳤지만 모두를 구할 배는 없다. 도린이 목소리를 낮춘다. “확신이 없으면 없다고 말해 주세요. 그 말까지 포함해 우리가 결정해야 합니다.” 이번 선택을 마친 뒤에도 도시에는 사람이 살아갈 것이다.","P46C01":"라헤나는 이름표가 놓인 천의 가장자리를 펴고 묻는다. “이걸 발견한 분은 돌아왔나요?” 타스린은 대답하지 못하다가, 이름표를 가져온 젊은 병사 역시 행방을 보고했는지 확인한다. 소문은 점점 무서운 이름을 얻지만, 관문 밖의 첫 수색은 아직 사람을 찾는 일이다.","P46C04":"니벨은 불길한 소문을 확인하러 나온 병사들이 서로 다른 군복을 입었다는 사실에 신경 쓰지 않는다. 대신 같은 길을 중복 탐색하지 않도록 초소 지도를 다시 나눈다. 타스린은 오래된 전투가 떠오른다며 미간을 찌푸리지만, 그 기억을 현재의 적과 단정적으로 연결하지 않는다. 눈 위의 흔적만이 오늘 얻은 사실이다.","P46C07":"보급품을 싣고 온 마부는 돌길 너머에 짐을 놓지 않겠다며 손을 내젓는다. “사람이 살아 돌아올 곳인지도 모르는데 왜 물건부터 보내라는 겁니까?” 라헤나가 지친 눈으로 타스린을 바라본다. 이 원정은 칼 한 자루뿐 아니라 돌아올 여분 신발, 붕대, 남겨진 사람에게 전할 말을 필요로 한다.","P46C10":"석실 근처에서 비로소 오래전의 금속 소리가 선명해진다. 타스린은 그 정체를 정했다고 말하지 않는다. 니벨은 물러날 길이 열려 있는지 다시 확인하고, 라헤나는 바닥에 남은 작은 천 조각을 주워 넣는다. “이건 유물보다 먼저 주인을 찾아야 할 물건이에요.” 사람들은 이름 모를 강적보다 자신이 알던 사람을 떠올리며 들어간다.","P46C13":"밖에는 아직 봉화를 지켜야 할 병사들이 남아 있다. 라헤나는 기록되지 못한 부상자에게서 받은 단추를 손에 쥔다. 타스린은 무서운 적에게 멋진 이름을 붙이는 대신 어떻게 살아 돌아왔는지를 보고서에 남겨 달라고 부탁한다. 싸울지, 봉인할지, 물러날지의 결정은 이 자리에 없는 사람들에게도 닿을 것이다."};
const COR66_REACTIONS={"A":[["레노가 장부에서 지워진 이름을 다시 꺼낸다. “그 가족이 오늘 배급을 받는지 확인하고 가죠. 수상한 수레도 그 뒤에 찾아볼 수 있어요.”","수지는 곡물 창고의 빈칸에 새로 적힌 이름을 보여 준다. 그 가족은 작은 증언 덕분에 배급을 받았고, 사람들은 숨기지 않아도 되는 기록부터 다시 쓰기 시작했다.","이네스는 서로 다른 두 번호가 여전히 결론을 내리지 못했다고 말한다. “틀린 확신보다 정확한 빈칸이 낫겠죠.”"],["수지가 밭두렁에서 들은 서로 다른 증언을 가져온다. “어느 쪽 말이 맞는지 아직 모르지만, 사람을 함부로 범인이라고 부를 수는 없겠어요.”","레노는 익명으로 남긴 증언에 힘입어 새로운 마부가 찾아왔다고 말한다. “사람들이 말을 시작했어요. 아직 싸울 필요는 없을지도 몰라요.”","마을 회의가 결론을 내리지 못했어도 증인들이 무사했다. 레노는 불확실한 내용을 깃발처럼 흔들지 않기로 했다."],["유안은 수레를 가리키며 “저 안에 곡물만 있었다면 좋겠어요. 그래도 먼저 길을 막은 이유를 밝혀야죠”라고 말한다.","곡물 수레가 마을로 돌아왔다는 소식에 수지가 길게 숨을 내쉰다. 증거와 주민의 식량을 둘 다 지킬 방법이 있었다.","검문이 늦어 장터에 빈 진열대가 늘었다. 수지는 무장대의 정체를 밝히는 일 못지않게 먹을 것을 다시 들여오는 일이 급하다고 말한다."]],"B":[["도린은 두 장의 교대장을 접어 탁자 위에 올린다. “서명 하나로 사람을 죄인으로 만들지 않겠습니다. 먼저 언제 물이 들어왔는지부터 봅시다.”","수아는 새로 정리한 시간표가 경고를 앞당기는 데 도움이 됐다고 말한다. “이번에는 종이 위 시간이 실제 물의 시간과 조금 더 가까워졌어요.”","도린은 아직 설명되지 않은 서명이 있다는 사실을 숨기지 않는다. “모르는 것을 안다고 쓸 수는 없어요.”"],["아델은 낡은 구조선의 줄을 다시 조인다. “누구 배인지는 중요하죠. 하지만 그걸 알아볼 동안 사람을 강에 남겨 놓을 순 없잖아요.”","주민 대표가 협의한 배의 사용 순서를 읽자 아델의 표정이 조금 풀린다. 이번에는 선원이 누구를 먼저 태워야 할지 알고 있었다.","대체 구조선은 아직 충분하지 않았다. 도린은 하류 대피 지점을 먼저 확보하자고 말했다."],["수아는 강 건너 세 번의 불빛을 다시 본다. “저게 배의 신호인지 위험한 물길의 경고인지, 이젠 모두 같은 뜻으로 알아야 해요.”","아델은 강 건너 작은 집에서도 경고에 맞춰 짐을 싸기 시작했다고 보고한다. 구조선이 도착하기 전에 움직일 수 있는 사람이 늘었다.","경고를 통일하지 못한 마을은 여전히 불안해했다. 도린은 먼저 안전한 대피 위치부터 알렸다."]],"C":[["타스린은 두 부대의 기록을 나란히 놓는다. “이름 하나를 빼먹으면 또 한 사람이 사라집니다. 그 사람에게 무슨 일이 일어났는지는 아직 몰라요.”","라헤나는 수선집에서 알아본 별무늬가 실종된 병사의 가족에게 닿았다고 알려 준다. 찾는 사람들은 여전히 소식을 기다리고 있었다.","니벨은 불완전한 수색 명단을 숨기지 않는다. “어디서 마지막으로 봤는지 모르면, 그 말부터 정직하게 적어야 합니다.”"],["라헤나가 외투 자락을 들어 보인다. “누가 입을 물건인지 알면 한 땀을 더 꼼꼼히 꿰매게 되죠.”","타멜이 수선한 장갑이 눈길에서 돌아온 병사의 손을 지켰다. 타스린은 순찰대뿐 아니라 마을 사람도 원정에 참여했다고 적었다.","재료가 부족했지만 수선집은 문을 닫지 않았다. 라헤나는 기다리는 사람들의 이름을 잊지 않으려 종이에 남겼다."],["니벨은 눈길 위 서로 다른 두 발자국을 다시 확인한다. “적의 이름보다 돌아오지 않은 사람의 흔적을 먼저 찾읍시다.”","구조 표식과 수색 기록 덕분에 늦게 도착한 병사들이 헤매지 않았다. 타스린은 그 길을 공식 보고서에 남겼다.","골짜기의 위험은 여전히 남아 있다. 니벨은 사람을 더 보내기 전에 퇴로부터 점검하자고 말했다."]]};
const COR66_HINTS={"A":["레노가 내민 운송장의 서명은 평범하지만, 같은 번호가 다른 장부에도 남아 있다. 당장 결론을 낼 수 없으니 사람들을 더 만나 보아야 한다.","수지는 곡물 창고의 기록을 놓지 않고 있다. 서로 다른 증언 사이에서 누가 다칠 수 있는지부터 생각해 달라고 부탁한다.","마부들이 길을 피하기 시작했다. 하르빈과 주민들은 창고를 지킬 방법을 묻고 있다. 다음 증거가 나오기 전에도 사람들은 배급을 받아야 한다."],"B":["수아가 이상한 교대장을 보여 준다. 단순한 기계 고장일지도 모르지만 기록의 시간이 맞지 않는다.","도린은 다른 수문에서도 비슷한 문제가 있는지 확인하고 싶어 한다. 현장에서는 계약보다 주민의 안전이 먼저다.","강 하류의 작은 등불이 예상보다 빠르게 켜졌다. 구조선과 기계실의 결정이 서로 영향을 주기 시작했다."],"C":["타스린이 실종 병사의 이름표를 보며 잠시 말을 잃는다. 병사들의 행방부터 확인해야 한다.","라헤나는 수색대 장비를 손보면서 위험한 길의 이야기를 듣는다. 봉화를 지킬 사람과 떠날 사람 모두 필요하다.","어두운 산길에 오래된 금속 소리가 들린다. 정체를 속단하지 말고, 돌아올 길과 부상자를 위한 준비부터 확인하자."]};
for(const ev of COR66_SCENES){if(EVENT_MAP[ev.id])throw Error('COR66 duplicate '+ev.id);EVENTS.push(ev);EVENT_MAP[ev.id]=ev;}
for(const [id,extra] of Object.entries(COR66_CORE_APPEND)){
 const ev=EVENT_MAP[id];if(!ev)throw Error('COR66 missing main '+id);
 ev.text=ev.text+'\n\n'+extra;
}
function cor66Success(r,n){return [1,2].some(j=>!!state?.flags?.['cor66'+r+String(n).padStart(2,'0')+'_'+j]);}
function cor66Completed(r,n){return !!state?.eventsSeen?.includes('P66'+r+String(n).padStart(2,'0'));}
function cor66Count(r=state?.route){return r?[1,2,3].filter(n=>cor66Success(r,n)).length:0;}
const cor66OldScore=cor46Score;
cor46Score=function(route=state?.route){return cor66OldScore(route)+(state?.route===route&&cor66Count(route)>=2?1:0);};
const cor66OldNarrative=cor17NarrativeForEvent;
cor17NarrativeForEvent=function(ev){
 let text=cor66OldNarrative(ev);if(!state?.route||!ev)return text;
 const r=state.route;
 if(ev.id==='P66'+r+'01'){
  const f=r==='A'?'cor46A02_1':r==='B'?'cor46B02_1':'cor46C02_1';
  if(state.flags[f])text+='\n\n앞서 확보한 작은 기록이 있다. 사람들은 아직 결론을 내리지 못했지만, 그 종이 덕분에 이번에는 같은 질문부터 반복할 필요가 없다.';
 }
 const links={4:1,7:2,10:3};
 const match=new RegExp('^P46'+r+'(04|07|10)$').exec(ev.id);
 if(match){let n=links[Number(match[1])];if(cor66Completed(r,n)){
  const pair=COR66_REACTIONS[r][n-1];text+='\n\n'+(cor66Success(r,n)?pair[1]:pair[2]);
 }}
 if(ev.id==='P46'+r+'13'&&cor66Count(r)>=2){
  text+='\n\n사람들이 건넨 기록과 서로에게 했던 약속이 마지막 논의의 근거가 되었다. 그동안 확인한 사실은 결정적인 선택에서 아주 조금 힘이 되어 줄 수 있지만, 결과를 대신 결정해 주지는 않는다.';
 }
 return text;
};
const cor66OldHub=cor16RenderHub;
cor16RenderHub=function(list){
 cor66OldHub(list);
 if(!state?.route||state.status!=='active'||state.event!=='V100'||state.pending||state.combat||!cor46Eligible())return;
 const r=state.route,step=cor46Seen(r),here=cor60Ensure();
 const active=COR66_SCENES.filter(e=>e.route===r&&step>=e.phase&&!state.eventsSeen.includes(e.id));
 if(!active.length)return;
 const title=document.createElement('p');title.className='cor16-travel-note cor66-note';
 title.textContent='전에 들었던 이야기와 연결되는 지역 소식이 있습니다. 조사해도 좋고, 지금 하던 일을 이어 가도 됩니다.';
 list.insertBefore(title,list.firstChild);
 let marker=title;
 for(const e of active){
  const dest=COR62_NODES[e.node],local=e.node===here,b=document.createElement('button');
  b.className='choice cor16-hub-choice cor66-trace';b.dataset.cor66Id=e.id;
  b.disabled=!local;
  b.innerHTML='<b>'+escapeHTML(e.title)+'</b><span>'+escapeHTML(local?'근처 사람에게 직접 듣는 이야기 · 원하는 때에 조사할 수 있음':dest.name+'에서 이어지는 소식 · 길을 따라 찾아갈 수 있음')+'</span>';
  b.onclick=()=>{if(cor60Ensure()!==e.node){notify('이 이야기는 '+dest.name+'에서 이어집니다.');return;}cor16GoEvent(e.id,'free');};
  marker.after(b);marker=b;
 }
};
/* COR66: apply chapter gate insertion BEFORE checking cross-site travel.
 * Old COR64 deferred E011/E012/B004/C004 even when the actual next chapter was A411/A211/B411/C411.
 * Outcomes and rolls are already applied: retain pending object verbatim. */
const cor66OldNext=nextEvent;
nextEvent=function(){
 const from=state?.event,p=state?.pending,to=p?.next,tr=state?.travel;
 const gate=to&&COR11_GATES[to],actual=gate&&!state.chapterSeen?.includes(to)?gate:to;
 if(p&&actual!==to&&COR64_CRITICAL_LINKS[from]===to&&tr?.mode==='story'&&
    state.status==='active'&&!p.end&&!p.sideReturn&&!state.combat&&COR11_CLIMAX.has(to)){
  const dest=cor60EventDestination(actual,'story'),here=cor60Ensure();
  if(dest&&dest!==here){
   tr.cor64Deferred={from,pending:JSON.parse(JSON.stringify({...p,next:actual})),destination:dest};
   tr.storyNext=actual;tr.mode=null;tr.activeEvent=null;
   state.pending=null;state.event='V100';state.combat=null;tr.lastPassage=null;
   logText('[여정 대기] '+EVENT_MAP[actual].title+' — '+COR62_NODES[dest].name+'까지 직접 이동해야 한다.');
   if(!commit())return;renderGame();return;
  }
  // Same settlement: proceed through the original chapter-gate logic, not COR64's raw-E012 deferral.
  return cor64BeforeNext();
 }
 return cor66OldNext();
};

// Replace genre labels and endgame spoilers in the quest-offer surface with in-world hints.
const cor66BeforeHubHints=cor16RenderHub;
cor16RenderHub=function(list){
 cor66BeforeHubHints(list);
 if(!state?.route||state.event!=='V100')return;
 const r=state.route,n=cor46Seen(r),hint=COR66_HINTS[r][n<4?0:n<9?1:2];
 const next=list.querySelector('.cor46-next');
 if(next){
  const nextId='P46'+r+String(n+1).padStart(2,'0'),ev=EVENT_MAP[nextId];
  const b=next.querySelector('b'),span=next.querySelector('span');
  if(b&&ev)b.textContent=ev.title;
  if(span)span.textContent=hint+' · 이전 선택은 남은 사건에 반영됩니다.';
 }
 const note=list.querySelector('.cor46-note');
 if(note&&n>=0&&n<13&&cor46Eligible()&&cor46GateMissing()===0){note.textContent=hint;}
 const old=list.querySelector('.cor46-withdraw span');
 if(old)old.textContent='먼 길에서 물러나 다른 일을 이어 가도 됩니다. 지금까지 확인한 사실과 만난 사람은 남습니다.';
};
window.__COR66_QA__=()=>({version:VERSION,events:EVENTS.length,authoredScenes:COR66_SCENES.length,expandedScenes:Object.keys(COR66_CORE_APPEND).length,nodes:Object.keys(COR62_NODES).length,endings:Object.keys(ENDINGS).length,audit:audit()});


