
/* COR 0.0.212 — one-life compass: current story, threads, career thresholds,
   actual work prospects and life trail. A read-only bridge to existing actions.
   Does not alter save state, chance, items, story flags, endings or dialogue. */
(()=>{
 'use strict';
 const html=escapeHTML;
 const num=x=>Number.isFinite(Number(x))?Math.max(0,Math.floor(Number(x))):0;
 const routeName=()=>COR146_REGION_NAMES[state?.route]||'현재 여정';
 const storyName=()=>{const c=state?.cor146;return c?(cor146ById(c.region,c.story)?.name||'기존 메인 이야기'):'기존 모험';};
 const panel=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x;};
 const take=(n,max)=>Math.max(0,Math.min(n,max));
 function metrics(){
  const tr=state?.travel||{}, f=state?.flags||{},threads=tr.threads||{};
  const side=Object.keys(threads).filter(k=>k.startsWith((state.route||'A')+':'));
  const done=side.filter(k=>threads[k]?.status==='done');
  const active=side.filter(k=>threads[k]?.status==='active');
  const work=f.cor143WorkSuccesses||{};
  const trade=(work.carry||0)+(work.records||0)+(work.customers||0);
  const civic=(work.records||0)+(work.customers||0)+(work.watch||0);
  const actualCivic=Math.max(actualStat('knowledge'),actualStat('speech'),actualStat('will'));
  const tradeSkill=Math.max(actualStat('knowledge'),actualStat('speech'),actualStat('strength'));
  return {tr,f,threads,side,done,active,trade,civic,actualCivic,tradeSkill,
   works:COR142_WORK_ROLES.map(r=>({id:r.id,name:r.label||r.name,chance:randChance(r.stat,2,r.name).pct,score:actualStat(r.stat)})).sort((a,b)=>b.chance-a.chance)};
 }
 function scrollToChoice(cls,text){
  const list=document.getElementById('choice-list');if(!list)return;
  const target=cls?[...list.querySelectorAll(cls)].find(b=>!b.disabled):[...list.querySelectorAll('button')].find(b=>!b.disabled&&(b.textContent||'').includes(text));
  if(!target){notify('현재 위치나 진행 상태에서 이 행동을 선택할 수 없습니다.');return;}
  target.scrollIntoView({behavior:'smooth',block:'center'});
  target.classList.remove('cor212-focus');void target.offsetWidth;target.classList.add('cor212-focus');
  target.focus({preventScroll:true});
 }
 function jump(name,desc,cls,text){
  const b=panel('button','cor212-jump');b.type='button';
  const a=panel('b','',name),s=panel('small','',desc);b.append(a,s);
  const list=document.getElementById('choice-list');
  const candidate=cls?[...list.querySelectorAll(cls)].some(x=>!x.disabled):[...list.querySelectorAll('button')].some(x=>!x.disabled&&(x.textContent||'').includes(text));
  b.disabled=!candidate;
  if(candidate)b.onclick=()=>scrollToChoice(cls,text);
  return b;
 }
 function marker(text){return panel('span','cor212-pill',text);}
 function meter(title,cur,max,note){
  const row=panel('div','cor212-progress');row.append(panel('span','',title),panel('span','',cur+' / '+max));
  const m=panel('div','cor212-meter'),fill=panel('i');fill.style.width=(100*take(cur,max)/max)+'%';m.append(fill);
  return {row,m,note:panel('div','cor212-muted',note)};
 }
 function render(){
  const old=document.getElementById('cor212-guide');if(old)old.remove();
  if(!state||state.status!=='active'||state.event!=='V100'||state.pending||state.cor142WorkStage||state.cor143Stage||state.combat)return;
  const list=document.getElementById('choice-list');if(!list)return;
  const v=metrics(),last=Math.max(0,COR39_PACING.lastTurn-state.days);
  const box=panel('section','cor212-guide');box.id='cor212-guide';box.setAttribute('aria-label','현재 생애와 가능한 활동');
  const head=panel('div','cor212-top');head.append(panel('strong','','지금까지의 삶 · 다음 행보'),panel('small','',routeName()+' · '+state.days+'번째 행보'));
  box.append(head);
  const lead=panel('p','', '「'+storyName()+'」'+(v.tr.storyNext?'의 다음 장을 이어 갈 수 있어.':state.cor192Closing?'의 결말을 확인할 차례야.':'에서 벗어나 잠시 다른 삶을 살아볼 수 있어.'));
  box.append(lead);
  const status=panel('div','cor212-highlights');
  status.append(marker('이어갈 이야기 · '+(v.tr.storyNext?'이어갈 장면 있음':state.cor192Closing?'결말 확인':'현재 선택에 따라 진행')),
                marker('마친 부탁 '+v.done.length+'건'),
                marker('품일 '+num(v.f.cor142WorkDays)+'일'),
                marker('앞으로 남은 행보 '+last));
  box.append(status);
  if(state.hp<=Math.ceil(state.maxHp/3)){
   const caution=panel('p','cor212-warning','현재 체력 '+state.hp+'/'+state.maxHp+'. 위험 지역을 탐험하기 전에 체력과 생환 기회를 확인해.');box.append(caution);
  }
  box.append(panel('p','cor212-muted','아래 길잡이는 현재 화면에서 선택할 수 있는 행동으로만 이동해. 잠겨 있는 활동은 여정 진행에 따라 다시 열려.'));
  const acts=panel('div','cor212-actions');
  acts.append(jump('여정 이어가기',v.tr.storyNext?'다음 장이나 길 위의 사건':'길에서 마주한 사건', 'button.cor16-story,button.cor165-advance', ''),
              jump('이어지는 의뢰',v.active.length?'진행 중 '+v.active.length+'편':'현재 갈 수 있는 길 확인','button.cor17-thread',''),
              jump('생업·진로','품일·거래·공공활동','button.cor142-work,button.cor143-offer,button.cor143-trade,button.cor143-civic',''),
              jump('자유 탐험','지역·능력에 따른 위험',null,'길과 숲을 탐험한다'));
  box.append(acts);
  const journal=panel('details','cor212-journal');
  const sum=panel('summary','', '살아온 이야기 · 진행 기록');journal.append(sum);
  const story=panel('p','cor212-muted', '처음 맺은 이야기: '+storyName()+(v.tr.storyNext?' · 다음 장: '+(EVENT_MAP[v.tr.storyNext]?.title||'이야기 이어가기'):'')+'.');journal.append(story);
  const list1=panel('ul');
  for(const key of v.active.slice(0,6)){
   const meta=(COR17_THREAD_DATA[state.route]||[]).find(x=>x.key===key);
   const next=v.threads[key]?.next;
   list1.append(panel('li','', (meta?.name||'이어진 의뢰')+' · 진행 중'+(EVENT_MAP[next]?' · 다음: '+EVENT_MAP[next].title:'')));
  }
  for(const key of v.done.slice(-5)){
   const meta=(COR17_THREAD_DATA[state.route]||[]).find(x=>x.key===key);
   list1.append(panel('li','',(meta?.name||'완료한 의뢰')+' · 완료'));
  }
  if(!list1.children.length)list1.append(panel('li','','아직 기록에 남은 부탁이 없어. 여행 중 선택에 따라 발견할 수 있어.'));
  journal.append(list1);
  const recent=[];for(const id of [...(state.eventsSeen||[])].reverse()){
   const e=EVENT_MAP[id];if(!e||id==='V100'||recent.includes(e.title))continue;
   recent.push(e.title);if(recent.length===4)break;
  }
  if(recent.length)journal.append(panel('p','cor212-muted','최근 거친 장면: '+recent.join(' · ')));
  box.append(journal);
  const career=panel('details','cor212-career');career.append(panel('summary','','진로·경력 현황과 다음 기회'));
  const job=COR146_JOBS.find(x=>x.id===state.cor146?.job)?.name||'여행자';
  career.append(panel('p','cor212-muted','시작 직업 '+job+' · 현재까지 품일 '+num(v.f.cor142WorkDays)+'일, 품삯 '+num(v.f.cor142WorkEarnings)+'G. 시작 직업과 무관하게 다른 일을 선택할 수 있어.'));
  for(const o of [meter('거래 관련 품일 성공',v.trade,3,'운반·장부·손님 안내 3회 이상, 관련 능력치 조건과 제안 추첨이 별도로 필요'),
                  meter('공공업무 관련 성공',v.civic,6,'장부·손님 안내·경계 업무 6회 이상과 지식/화술/의지 40 이상, 이후 제안 추첨')]){
   career.append(o.row,o.m,o.note);
  }
  const lines=[];
  if(v.f.cor143Offer)lines.push('현재 '+(v.f.cor143Offer.kind==='trade'?'소규모 거래':'주민 의견 전달')+' 제안을 확인할 수 있어.');
  if(v.f.cor143TradeActive)lines.push('독립 거래 진행 중 · 다음 거래는 기존 7일 간격을 적용해.');
  else if(v.f.cor143TradeAttempts===1){
   const d=Number(v.f.cor143TradeLastFailedDay),base=Number(v.f.cor209TradeRetryBase)||0;
   lines.push('첫 거래 실패 후 재도전: '+(Number.isFinite(d)?'경과 '+Math.max(0,state.days-d)+'/7일':'재도전 대기 시작 전')+' · 추가 관련 품일 성공 '+Math.max(0,v.trade-base)+'/4회.');
  }
  if(v.f.cor143CivicRole)lines.push('주민 의견을 전달하는 실무에 참여하고 있어.');
  else if(v.f.cor143CivicOffered)lines.push('공공업무 제안 이력이 있어. 진행 상태와 다음 선택을 확인해.');
  else lines.push('현재 공공업무 관련 최고 능력 '+v.actualCivic+' / 요구 40. 조건을 갖춰도 제안은 확률적으로 도착해.');
  lines.forEach(l=>career.append(panel('p','cor212-muted',l)));
  const work=panel('p','cor212-muted','지금 능력치 기준 품일 성공 예상: '+v.works.map(x=>x.name+' '+x.chance+'%').join(' · ')+'.');career.append(work);
  box.append(career);
  if(state.days>=COR39_PACING.sideIntakeCloses)box.append(panel('p','cor212-muted','이제 새 의뢰를 시작하는 시기가 지나고 있어. 기존에 진행한 이야기와 마지막 삶의 선택을 확인해.'));
  list.prepend(box);
 }
 const oldRender=renderGame;
 renderGame=function(...args){const r=oldRender(...args);try{render();}catch(e){console.error('여정 안내 표시 실패',e);}return r;};
 window.__COR212_QA__=()=>{if(!state)return {version:VERSION,visible:false};const v=metrics();return {version:VERSION,visible:!!document.getElementById('cor212-guide'),region:state.route,day:state.days,story:storyName(),sideActive:v.active.length,sideDone:v.done.length,sideTotal:v.side.length,workDays:num(v.f.cor142WorkDays),civicSkill:v.actualCivic,buttons:[...document.querySelectorAll('#cor212-guide .cor212-jump')].map(b=>({label:b.textContent,enabled:!b.disabled})),events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length,audit:audit()};};
})();
