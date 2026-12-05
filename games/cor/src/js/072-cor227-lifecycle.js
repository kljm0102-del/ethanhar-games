
/* COR 0.0.227: one mandatory end-of-main reading sequence; no story or rewards authored here. */
const COR227_ORDER=['ending','credits','epilogue','choice'];
let cor227Finalizing=false, cor227FinishHandler=null, cor227ArchiveRun=null, cor227Stash=null;
function cor227EndingActive(){return state?.status==='active' && !!state.cor192Closing && !state.cor192Closing.ack;}
function cor227Phase(){const p=state?.cor192Closing?.cor227Stage;return COR227_ORDER.includes(p)?p:'ending';}
function cor227SideKeys(){
 const threads=state?.travel?.threads||{};
 return Object.entries(threads).filter(([,t])=>t?.status==='active'&&typeof t.next==='string'&&!!EVENT_MAP[t.next]).map(([key])=>key);
}
function cor227HasOngoingSide(){return cor227SideKeys().length>0 || Boolean(state?.cor165?.activeSide);}
function cor227ParkSide(){
 const t=state?.travel||{};
 const side=state?.cor165||{};
 return {active:side.activeSide||t.activeThread||null, completed:[...(side.completedSide||[])],
  thread:cor227SideKeys(),returnEvent:state?.storyReturn||null,
  next:t.sideNext||null, activeThread:t.activeThread||null, activeEvent:t.activeEvent||null,
  sideQuestActive:!!state?.sideQuestActive,
  threads:Object.fromEntries(Object.entries(t.threads||{}).filter(([k,v])=>v?.status==='active'||k===side.activeSide).map(([k,v])=>[k,JSON.parse(JSON.stringify(v))]))};
}
function cor227AttachArchive(record){
 if(state?.runId!==cor227ArchiveRun || !cor227EndingActive())return;
 const c=state.cor192Closing, side=cor227ParkSide();
 record.cor227Archive={authoredBody:c.body,source:c.source||null,side};
 // The approved result is the record's prose. Do not graft an invented retirement,
 // death or destination onto a player's explicit, neutral choice to start again.
 record.story=c.body;
}
function cor227PostMainStoryAllowed(id){
 if(!cor225MainDone())return cor225CanResumeMain(id);
 return state?.cor146?.story==='B-black-sails' && state.flags?.cor224PortAftermathStarted &&
  !state.flags?.cor224PortAftermathDone && /^P224B1[123]$/.test(id||'');
}
function cor227Afterword(){
 if(cor227EndingActive()||cor227Finalizing||!state?.cor192Closing?.ack||!cor225MainDone()||
    cor227HasOngoingSide())return false;
 const a=cor149Available();
 if(!a)return false;
 return cor149OpenAfter(a.story);
}
function cor227Unlock(){
 if(!cor227Stash)return;
 const {app,inert,hidden}=cor227Stash;cor227Stash=null;
 if(app){app.inert=inert;if(hidden===null)app.removeAttribute('aria-hidden');else app.setAttribute('aria-hidden',hidden);}
}
function cor227Hide(){
 document.getElementById('cor192-ending')?.remove();
 cor227Unlock();
}
function cor227Move(was,to){
 if(!cor227EndingActive()||cor227Phase()!==was||!requireFresh())return;
 const c=state.cor192Closing;const old=c.cor227Stage;c.cor227Stage=to;
 if(!commit()){if(old===undefined)delete c.cor227Stage;else c.cor227Stage=old;return;}
 cor227RenderOutcome();
}
function cor227CommitKeep(){
 if(!cor227EndingActive()||cor227Phase()!=='choice'||!requireFresh())return;
 const s=state,c=s.cor192Closing,was=s.event;
 const t=s.travel||{};
 const before={mode:t.mode,storyNext:t.storyNext,activeEvent:t.activeEvent};
 c.ack=true;
 if(was==='L42AFTER'){
  s.event='V100';s.travel=t;
  t.mode=null;t.storyNext=null;t.activeEvent=null;
 }
 if(!commit()){
  c.ack=false;s.event=was;Object.assign(t,before);
  return;
 }
 cor227Hide();
 renderGame();
}
function cor227ConfirmNew(){
 if(!cor227EndingActive()||cor227Phase()!=='choice'||!requireFresh())return;
 confirmModal('새 인물로 처음부터 시작할까요?',
  '기존 인물의 모험과 그 결말을 명예의 전당에 남깁니다. 정리하지 않은 의뢰를 완료한 것으로 기록하지 않습니다.',
  '기존 기록을 남기고 새 인물 만들기',()=>{
   if(!cor227EndingActive()||cor227Phase()!=='choice'||!requireFresh())return;
   cor227ArchiveRun=state.runId;
   try{cor227FinishHandler?.();}
   finally {cor227ArchiveRun=null;}
   if(!state){cor227Hide();clickNew();}
  });
}
function cor227RenderOutcome(){
 if(!cor227EndingActive()||screen!=='game'){cor227Hide();return;}
 const c=state.cor192Closing, phase=cor227Phase(), id=state.runId;
 const old=document.getElementById('cor192-ending');
 if(old?.dataset?.cor227Stage===phase && old.dataset.run===id)return;
 old?.remove();
 const app=document.querySelector('body > .app');
 if(app&&!cor227Stash){
  cor227Stash={app,inert:app.inert,hidden:app.getAttribute('aria-hidden')};
  app.inert=true;app.setAttribute('aria-hidden','true');
 }
 const host=document.createElement('div');
 host.id='cor192-ending';host.dataset.cor227Stage=phase;host.dataset.run=id;
 host.setAttribute('role','dialog');host.setAttribute('aria-modal','true');host.setAttribute('aria-labelledby','cor227-title');
 const page=document.createElement('section');page.className='cor192-page';
 const eyebrow=document.createElement('p');eyebrow.className='cor192-eyebrow';
 const h=document.createElement('h2');h.id='cor227-title';
 const prose=document.createElement('div');prose.className='cor192-prose';prose.id='cor227-authored';
 const actions=document.createElement('div');actions.className='cor227-controls';
 const b=(label,cb,second=false)=>{const el=document.createElement('button');el.type='button';el.textContent=label;if(second)el.className='secondary';el.onclick=cb;actions.appendChild(el);return el;};
 if(phase==='ending'){
  eyebrow.textContent='본편의 마지막 장면';h.textContent=(c.title||EVENT_MAP[c.source]?.title||'본편 결말');
  // Replay the actual authored choice consequence, not a second copy of the
  // epilogue. An old save lacking the consequence shows its stored ending title.
  if(c.cor227FinalResult && c.cor227FinalResult!==c.body)prose.textContent=c.cor227FinalResult;
  b('결말 설명 읽기',()=>cor227Move('ending','credits'));
 }else if(phase==='credits'){
  eyebrow.textContent='로스반트 연대기';h.textContent='본편 결말';
  const title=(COR146_STORIES[state.route]||[]).find(x=>x.id===c.key)?.name;
  prose.textContent=[title,c.title].filter(Boolean).join(' · ');
  b('에필로그 읽기',()=>cor227Move('credits','epilogue'));
  b('이전 화면',()=>cor227Move('credits','ending'),true);
 }else if(phase==='epilogue'){
  eyebrow.textContent='에필로그';h.textContent=c.title||'본편 결말';
  prose.textContent=c.body||'';
  b('에필로그 다 읽음',()=>cor227Move('epilogue','choice'));
  b('이전 화면',()=>cor227Move('epilogue','credits'),true);
 }else {
  eyebrow.textContent='에필로그 이후';h.textContent='다음 모험';
  b('기존 인물로 계속',cor227CommitKeep);
  b('새 인물로 처음부터',cor227ConfirmNew,true);
 }
 page.append(eyebrow,h,prose,actions);host.append(page);document.body.append(host);
 h.tabIndex=-1;h.focus({preventScroll:true});
}

