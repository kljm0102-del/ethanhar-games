
/* COR v0.0.151 — character creation → background prologue → authored regional main.
   Old internal origin IDs, gear, old saves, combat, 12 mains, side and random pools unchanged.
   New COR150 state is added only to freshly created characters. */
const COR150_BIRTH_REGIONS=['A','B','C'];
const COR150_GROWTH={
 wanderer:{name:'길 위에서 자란 아이',short:'여러 마을을 오가며 사람과 길을 배웠다.',past:'익숙한 집보다 낯선 길이 많았다. 어떤 마을에서는 품을 팔고, 어떤 마을에서는 낯선 사람의 호의에 기대었다. 길 위의 삶은 넉넉하지 않았지만 새로운 곳에서 살아가는 법을 가르쳤다.'},
 merchant:{name:'장사를 하던 집안',short:'물건의 값보다 약속의 무게를 먼저 배웠다.',past:'어릴 적부터 집안의 작은 거래를 도왔다. 장부는 깔끔하게 정리해도 늘 사람이 뜻대로 움직이지는 않았다. 좋은 거래와 나쁜 거래가 남긴 기억은 지금도 선명하다.'},
 squire:{name:'무장한 이들 곁에서',short:'훈련과 고단한 생활 속에서 자랐다.',past:'창고 옆의 좁은 훈련장에서 오래된 장비를 닦고 선배들의 말을 들었다. 검을 쥐는 법만큼 언제 검을 거둘지 아는 일도 어렵다는 것을 배웠다.'},
 fallen:{name:'몰락한 귀족 집안',short:'남은 이름과 사라진 재산 사이에서 성장했다.',past:'가문의 이름은 남았지만 그 이름으로 할 수 있는 일은 많지 않았다. 잃어버린 것을 되찾으라는 말보다, 이제 무엇을 할 것인지 스스로 정해야 한다는 침묵이 더 오래 기억에 남았다.'},
 scholar:{name:'책과 기록 가까이에서',short:'오래된 문서와 남의 이야기에 익숙한 환경이었다.',past:'책이 귀한 곳에서도 낡은 기록은 버려지는 법이 없었다. 당신은 잊힌 이름과 흩어진 사실을 맞춰 보는 데 익숙해졌지만, 글 밖의 사람들은 언제나 더 복잡했다.'}
};
const COR150_BIRTH_TEXT={A:'햇볕이 오래 머무는 황금 들판',B:'물길과 부두가 만나는 발트하펜',C:'눈과 먼지가 함께 날리는 북부 변경'};
const COR150_STORY_HOOKS={
 'A-legacy':'낯선 약품 꾸러미를 실은 운송 의뢰가 사람을 찾고 있다. 길 위에서는 예상보다 큰 위험이 기다릴지 모른다.',
 'A-water':'다음 수확을 앞두고 물길을 다시 정해야 한다. 서로 다른 밭과 사람의 사정이 얽혀 있다.',
 'A-seed':'남은 씨앗을 먹을지, 내년에 뿌릴지. 작은 창고 앞에서 사람들은 쉽게 결정을 내리지 못한다.',
 'A-field':'경계 울타리 밖에서 낯선 발자국이 발견됐다. 농가의 안전과 들판의 생명을 함께 생각해야 한다.',
 'B-legacy':'물 아래 남은 서명이 도시의 오래된 약속을 흔들고 있다. 확인하러 갈 사람을 찾는다.',
 'B-gate':'닫힌 수문 너머로 물이 불어난다. 어느 누구도 책임을 선뜻 맡으려 하지 않는다.',
 'B-credit':'서로 다른 장부에 같은 빚이 적혀 있다. 숫자 뒤의 사람들을 만나야 한다.',
 'B-song':'부두 끝에서 노랫소리가 들린다. 무대에 서는 사람과 그것을 떠받치는 사람의 사정은 다르다.',
 'C-legacy':'북부에서 돌아오지 않은 정찰대의 소문이 퍼지고 있다. 그 흔적을 찾는 일은 위험하다.',
 'C-trade':'겨울이 오기 전에 보급 수레를 보내야 한다. 계약의 이익과 사람의 생존이 함께 걸렸다.',
 'C-relief':'약상자 앞에 기다리는 사람이 늘었다. 누구부터 돌볼지 정하는 일에 도움이 필요하다.',
 'C-civic':'젖은 명부에 한 사람의 이름이 빠져 있다. 기록을 바로잡는 데에도 용기가 필요하다.'
};
let cor150BirthRegion=COR150_BIRTH_REGIONS[randomInt(3)];
function cor150FixCreationCopy(){
 const create=$('screen-create');if(!create)return;
 const top=create.querySelector('h2+p.small');if(top)top.textContent='태어난 지역·성장 배경·능력치는 운명에 맡깁니다. 일할 지역과 시작 직업, 배운 기술은 직접 고릅니다.';
 const reroll=create.querySelector('.reroll-quick');if(reroll)reroll.title='출생 지역·성장 배경·능력치와 이름을 다시 뽑습니다. 선택한 지역·직업·기술은 유지됩니다.';
 const nameHelp=$('char-name')?.closest('.field')?.querySelector('p.tiny');if(nameHelp)nameHelp.textContent='이름은 직접 고칠 수 있습니다. 운명 다시 뽑기는 출생·성장 배경과 능력치를 새로 만듭니다.';
 const sub=create.querySelector('#cor146-jobs')?.previousElementSibling;if(sub&&sub.classList.contains('small'))sub.textContent='직업은 첫걸음일 뿐입니다. 어떤 길을 걷게 될지는 앞으로의 선택에 달렸습니다.';
 // The main is chosen after the authored prologue, not on the create screen.
 const st=$('cor146-stories');if(st){st.setAttribute('aria-hidden','true');st.setAttribute('inert','');st.hidden=true;
  const head=st.previousElementSibling;const h=head?.previousElementSibling;
  if(head&&head.tagName==='P')head.hidden=true;if(h?.classList.contains('creation-section-title'))h.hidden=true;}
 const origin=$('origin-options');if(origin){const hd=origin.previousElementSibling?.querySelector('h3');if(hd)hd.textContent='무작위 성장 배경';}
 const region=$('cor146-regions');if(region){const hd=region.previousElementSibling?.querySelector('h3');if(hd)hd.textContent='이야기를 시작할 지역 — 직접 선택';}
 const stat=$('cor146-stat-note');if(stat)stat.hidden=true;
 const tech=$('tech-options');if(tech){const p=tech.previousElementSibling;if(p&&p.classList.contains('small'))p.textContent='과거에 배운 작은 기술 하나를 선택하세요.';}
 const btn=$('btn-create');if(btn)btn.textContent='프롤로그로 들어간다';
 const display=origin?.parentElement;if(display){let birth=$('cor150-birth');if(!birth){birth=document.createElement('p');birth.id='cor150-birth';birth.className='small';origin.insertAdjacentElement('beforebegin',birth);}birth.textContent='태어난 곳: '+COR146_REGION_NAMES[cor150BirthRegion]+' · 성장 환경은 무작위';}
}
function cor150RenderBackground(){
 const box=$('origin-options');if(!box||!creationStats)return;
 const legacy=ORIGINS.find(x=>x.id===selectedOrigin)||ORIGINS[0],v=COR150_GROWTH[legacy.id];
 box.innerHTML='<div class="cor150-background"><b>'+escapeHTML(v.name)+'</b><span>'+escapeHTML(v.short)+'</span><small>초기 자금 '+legacy.gold+'G · 떠나올 때 지닌 물품과 작은 경험이 남습니다.</small></div>';
 cor150FixCreationCopy();
}
function cor150RenderTechniques(){
 const box=$('tech-options');if(!box)return;box.replaceChildren();
 for(const tech of TECHNIQUES){const b=document.createElement('button');b.type='button';b.className='cor150-tech'+(selectedTech===tech.id?' selected':'');b.innerHTML='<b>'+escapeHTML(tech.name)+'</b><span>'+escapeHTML(tech.desc)+'</span>';b.onclick=()=>{selectedTech=tech.id;cor150RenderTechniques();saveCreationDraft();};box.appendChild(b);}
}
const COR150_PREVIOUS_RENDER_ORIGIN=renderOrigins;
renderOrigins=function(){COR150_PREVIOUS_RENDER_ORIGIN();cor150RenderBackground();};
const COR150_PREVIOUS_RENDER_TECH=renderTechs;
renderTechs=function(){COR150_PREVIOUS_RENDER_TECH();cor150RenderTechniques();};
const COR150_PREVIOUS_FRESH=freshLife;
freshLife=function(){const job=cor146Job,region=cor146Region,tech=selectedTech;cor150BirthRegion=COR150_BIRTH_REGIONS[randomInt(3)];COR150_PREVIOUS_FRESH();cor146Job=job;cor146Region=region;selectedTech=tech;cor146ShiftStats();renderTechs();cor146Render();cor150RenderBackground();saveCreationDraft();};
const COR150_PREVIOUS_RESTORE=restoreLife;
restoreLife=function(){const d=creationDraft||safeRead(KEYS.draft,null);const result=COR150_PREVIOUS_RESTORE();if(!result)return false;cor150BirthRegion=COR150_BIRTH_REGIONS.includes(d?.cor150BirthRegion)?d.cor150BirthRegion:COR150_BIRTH_REGIONS[randomInt(3)];cor150RenderBackground();renderTechs();return true;};
const COR150_PREVIOUS_SAVE_DRAFT=saveCreationDraft;
saveCreationDraft=function(){COR150_PREVIOUS_SAVE_DRAFT();if(state)return;const d=safeRead(KEYS.draft,null);if(d){d.cor150BirthRegion=cor150BirthRegion;safeWrite(KEYS.draft,d);creationDraft=d;}};
const COR150_PREVIOUS_COR146_RENDER=cor146Render;
cor146Render=function(){COR150_PREVIOUS_COR146_RENDER();cor150FixCreationCopy();cor150RenderBackground();};
function cor150SelectMain(storyId){
 if(!state?.cor150||state.flags?.prologueViewed!==false||!state?.cor146)return false;
 const story=cor146ById(state.cor146.region,storyId);
 if(story.id!==storyId)return false;
 state.cor150.storyChosen=true;state.cor150.choice=storyId;state.cor146.story=storyId;
 state.event=story.start;state.eventsSeen=[story.start];
 const t=cor16Travel(),place=cor17PlaceForEvent(story.start);
 const startNode=place==='capital'?'capital':(COR60_DEST[state.route]?.[place]||COR60_DEST[state.route]?.village||'capital');
 if(COR60_NODES[startNode]){t.cor60Node=startNode;t.place=COR60_NODES[startNode].area;t.cor60Visited=[startNode];}
 state.log.push('[시작된 이야기] '+story.name+' — '+COR150_STORY_HOOKS[storyId]);
 if(!commit())return false;showPrologue();return true;
}
const COR150_OLD_PROLOGUE=showPrologue;
showPrologue=function(){
 if(!state?.cor150||state?.flags?.prologueViewed!==false||!state?.cor146){return COR150_OLD_PROLOGUE();}
 const c=state.cor150,j=COR146_JOBS.find(x=>x.id===state.cor146.job);
 const bg=COR150_GROWTH[state.origin]||COR150_GROWTH.wanderer;
 const p=$('prologue-text');p.replaceChildren();
 $('prologue-title').textContent='길이 갈라지는 날';
 const intro=[
  state.name+'의 고향은 '+COR150_BIRTH_TEXT[c.birthplace]+'이다.',
  bg.past,
  '지금까지 '+(j?.name||'여행자')+'의 일을 배우거나 겪어 왔다. 그렇다고 그 길을 평생 따라가야 하는 것은 아니다. 준비한 짐과 배운 기술은 지금 이곳에서 도움이 될지도 모른다.',
  '이제 '+COR146_REGION_NAMES[state.cor146.region]+'에 도착했다. 서로 다른 사연을 가진 사람들이 도움을 구한다. 누구의 말에 귀를 기울이느냐에 따라 이번 생애의 중심 이야기가 달라질 것이다.'
 ];
 for(const paragraph of intro){const el=document.createElement('p');el.className='story-narration';el.textContent=paragraph;p.appendChild(el);}
 const title=document.createElement('h3');title.className='cor150-story-heading';title.textContent='어디에서 첫 발을 내디딜까?';p.appendChild(title);
 const grid=document.createElement('div');grid.id='cor150-story-selection';grid.className='cor150-story-selection';
 for(const st of COR146_STORIES[state.cor146.region]){const b=document.createElement('button');b.type='button';b.className='cor150-story-btn'+(state.cor150.storyChosen&&state.cor150.choice===st.id?' active':'');
  b.innerHTML='<b>'+escapeHTML(st.name)+'</b><span>'+escapeHTML(COR150_STORY_HOOKS[st.id]||'한 사람의 삶이 얽힌 부탁이 당신을 기다린다.')+'</span>';
  b.onclick=()=>cor150SelectMain(st.id);grid.appendChild(b);
 }
 p.appendChild(grid);
 const message=document.createElement('p');message.className='cor150-story-message';message.id='cor150-story-message';message.textContent=c.storyChosen?'배정된 이야기를 시작할 수 있습니다.':'이 지역의 첫 이야기를 준비하고 있습니다.';p.appendChild(message);
 $('btn-enter-world').disabled=!c.storyChosen;
 $('btn-cor97-skip-prologue').disabled=!c.storyChosen;
 $('btn-enter-world').textContent='이야기 시작';
 $('btn-cor97-skip-prologue').textContent='연습 없이 시작';
 showScreen('prologue');
};
const COR150_OLD_START=startRun;
startRun=function(){
 if(state)return;COR150_OLD_START();if(!state?.cor146)return;
 state.cor150={birthplace:cor150BirthRegion,background:state.origin,storyChosen:false,choice:null,created:'v0.0.150'};
 state.log[0]='[서장] '+state.name+'의 이야기는 '+COR146_REGION_NAMES[cor150BirthRegion]+'에서 시작됐다.';
 state.log.push('[성장 배경] '+COR150_GROWTH[state.origin].name+' · 출생지 '+COR146_REGION_NAMES[cor150BirthRegion]);
 if(!commit())return;showPrologue();
};
const COR150_OLD_BEGIN=beginWorld;
beginWorld=function(){
 if(state?.cor150&&!state?.cor150.storyChosen&&state.flags.prologueViewed===false){notify('이야기의 시작을 먼저 골라 주세요.');return false;}
 return COR150_OLD_BEGIN();
};
const COR150_OLD_TUTORIAL_CLICK=$('btn-enter-world').onclick;
$('btn-enter-world').onclick=()=>{if(state?.cor150&&!state.cor150.storyChosen){notify('어떤 이야기를 시작할지 먼저 선택해 주세요.');return;}COR150_OLD_TUTORIAL_CLICK();};
const COR150_OLD_SKIP_CLICK=$('btn-cor97-skip-prologue').onclick;
$('btn-cor97-skip-prologue').onclick=()=>{if(state?.cor150&&!state.cor150.storyChosen){notify('이야기를 먼저 선택해 주세요.');return;}COR150_OLD_SKIP_CLICK();};
// One tap/click first finishes currently animated event text; never commits choices.
const COR150_STORY_BOX=$('story');
if(COR150_STORY_BOX){COR150_STORY_BOX.addEventListener('pointerup',event=>{
 if(!state||!event.isPrimary||event.target.closest('button,a,input'))return;
 const skip=$('skip-story');if(skip&&!skip.classList.contains('hide')&&!skip.disabled){skip.click();}
 });}
const COR150_OLD_STYLE=cor147Style;
cor147Style=function(){const o=COR150_OLD_STYLE();const labels={'마법사형':'지팡이','궁수형':'활','도적형':'단검','전사형':'근접무기','여행자형':'여행 장비','기본형':'기본 장비'};return {...o,name:labels[o.name]||o.name};};
const COR150_OLD_RENDERGAME=renderGame;
renderGame=function(){COR150_OLD_RENDERGAME();if(!state?.cor150||state.flags?.prologueViewed===false)return;
 const status=document.getElementById('hero-origin');if(status){const bg=COR150_GROWTH[state.origin];if(bg)status.title='성장 배경: '+bg.name+' · 태어난 곳: '+COR146_REGION_NAMES[state.cor150.birthplace];}
};
// First-run story selection and all existing systems can be inspected without adding visible QA text.
window.__COR150_QA__=()=>({birth:state?.cor150?.birthplace,background:state?.cor150?.background,chosen:state?.cor150?.storyChosen,story:state?.cor146?.story,event:state?.event,day:state?.days,regions:Object.fromEntries(Object.entries(COR146_STORIES).map(([k,v])=>[k,v.length])),events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length,audit:audit()});
cor150FixCreationCopy();
// Core and v146 wired handlers before this final patch; re-bind to the new entry contract.
$('btn-create').onclick=startRun;
document.querySelectorAll('.reroll-quick').forEach(b=>b.onclick=()=>{freshLife();window.scrollTo({top:window.scrollY,behavior:'instant'});});
/* COR150 seamless main: authored social chapters are consecutive. The optional
   side/random hub remains available after finishing, not forced between every page.
   A voluntary switch to the existing heroic route still uses the original engine. */
const COR150_SOCIAL_IDS=Object.fromEntries(Object.values(COR146_STORIES).flat()
 .filter(x=>!x.id.endsWith('-legacy'))
 .map(st=>[st.id,Array.from({length:7},(_,i)=>st.start.slice(0,-1)+String(i))]));
const COR150_PREVIOUS_NEXT=nextEvent;
nextEvent=function(){
 const p=state?.pending,c=state?.cor150,story=state?.cor146?.story;
 const ids=COR150_SOCIAL_IDS[story];
 if(c?.storyChosen&&state.flags.prologueViewed!==false&&p&&!p.end&&!state.combat&&ids&&ids.includes(state.event)&&ids.includes(p.next)){
   if(!requireFresh())return;
   const dest=p.next;
   state.pending=null;
   state.travel??={};state.travel.storyNext=null;state.travel.mode='story';state.travel.activeEvent=dest;
   state.event=dest;state.days++;
   if(!state.eventsSeen.includes(dest))state.eventsSeen.push(dest);
   state.cor150.storyProgress=(state.cor150.storyProgress||0)+1;
   logText('[이야기] '+EVENT_MAP[dest].title);
   if(!commit())return;
   renderGame();window.scrollTo(0,0);return;
 }
 return COR150_PREVIOUS_NEXT();
};
// Show the correct selected main, not the hard-coded A/B/C legacy title on the hub.
const COR150_PREVIOUS_LIFE_PANEL=cor117RenderPanel;
cor117RenderPanel=function(list){
 COR150_PREVIOUS_LIFE_PANEL(list);
 if(!state?.cor150||!state.cor146||state.event!=='V100')return;
 const selected=cor146ById(state.cor146.region,state.cor146.story);
 const card=list.querySelector('.cor117-life-card');if(!card)return;
 const heading=card.querySelector('h3');if(heading)heading.textContent=selected.name;
 const eyebrow=card.querySelector('.cor117-eyebrow');if(eyebrow)eyebrow.textContent='이번 생애의 중심 이야기';
 // Long supplementary counters are kept in records, not repeated in the main choice panel.
 card.querySelectorAll('.cor118-arc-status,.cor119-readiness').forEach(el=>el.remove());
};
// Social main closure returns to ordinary free life, not an orphaned story-travel mode.
const COR150_BEFORE_FINISH_NEXT=nextEvent;
nextEvent=function(){
 const ids=COR150_SOCIAL_IDS[state?.cor146?.story],event=state?.event,to=state?.pending?.next;
 const closing=!!(state?.cor150&&ids&&ids.includes(event)&&to==='V100');
 if(closing&&state.travel){state.travel.mode=null;state.travel.activeEvent=null;state.travel.storyNext=null;}
 return COR150_BEFORE_FINISH_NEXT();
};

