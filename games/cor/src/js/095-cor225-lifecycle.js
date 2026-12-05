
/* COR 0.0.226 candidate: calendar eligibility is separate from a life and
   from the authored ending of an adventure already underway. */
const COR225_NEW_MAIN_CUTOFF = 199;
function cor225Late(){return !!state && state.days >= COR225_NEW_MAIN_CUTOFF;}
function cor225MainDone(){return Boolean(state?.flags?.cor42MainCompleted || state?.flags?.cor146StoryFinished || state?.cor192Closing?.ending);}
function cor225MainStarted(){
 if(state?.cor150)return state.cor150.storyChosen===true && !!state.cor146?.story;
 // Pre-COR150 saves may lack the explicit modern field. Reuse positive evidence from the legacy story graph.
 return Boolean(state?.cor146?.story && state.flags?.prologueViewed!==false ||
  state?.route && (state.travel?.mode==='story' || state.travel?.storyNext ||
  MAIN_IDS.has(state.event) || COR11_STORY_IDS.has(state.event)));
}
function cor225CanResumeMain(id=state?.travel?.storyNext){
 if(!cor225Late())return true;
 if(!cor225MainDone())return cor225MainStarted();
 // B5's earned port aftermath uses the old story transport but is not a new main.
 return state?.cor146?.story==='B-black-sails' && state.flags?.cor224PortAftermathStarted &&
   !state.flags?.cor224PortAftermathDone && /^P224B1[123]$/.test(id||'');
}
function cor225LateDaily(){return !!state && state.days>=COR39_PACING.roamingCloses;}
function cor225RecordPeriod(){
 if(!cor225Late() || state.status!=='active' || state.cor225MainPeriod?.closedDay===COR225_NEW_MAIN_CUTOFF)return;
 if(!requireFresh())return;
 state.cor225MainPeriod={closedDay:COR225_NEW_MAIN_CUTOFF};
 commit();
}
(()=>{
 'use strict';
 // The historical clock is consumed broadly by the legacy code. Preserve normal
 // early pacing, but remove its capacity to auto-terminate active lives near and
 // after the old limit (including current stories, ordinary scenes and afterwords).
 const legacy=Object.getOwnPropertyDescriptor(COR39_PACING,'lastTurn').get;
 Object.defineProperty(COR39_PACING,'lastTurn',{configurable:true,enumerable:true,get(){
  return state?.status==='active' && state.days>=177 ? Infinity : legacy.call(COR39_PACING);
 }});
 const previousSelect=cor150SelectMain;
 cor150SelectMain=function(...args){
  if(cor225Late())return false;
  return previousSelect(...args);
 };
 const priorResume=cor16Resume, priorGoEvent=cor16GoEvent;
 cor16Resume=function(kind){
  if(kind==='story'&&!cor225CanResumeMain())return false;
  return priorResume(kind);
 };
 cor16GoEvent=function(id,mode){
  if(mode==='story'&&!cor225CanResumeMain(id))return false;
  return priorGoEvent(id,mode);
 };
 const priorPrologue=showPrologue;
 showPrologue=function(...args){
  if(cor225Late() && !cor225MainStarted() && state.flags?.prologueViewed===false && state.event==='V100'){
   if(!requireFresh())return;
   state.flags.prologueViewed=true;
   if(commit())return renderGame();
  }
  return priorPrologue(...args);
 };
 function setClosingChoices(){
  const panel=document.getElementById('cor192-ending');
  const group=panel?.querySelector('.cor192-buttons');
  if(!group || !state?.cor192Closing || state.cor192Closing.ack)return;
  if(group.dataset.cor225Done){group.querySelector('.cor201-aftermath,.cor202-aftermath')?.remove();return;}
  const buttons=[...group.querySelectorAll('button')];
  const keep=buttons.find(b=>b.textContent==='이 이야기를 마치고, 삶을 계속한다');
  const end=buttons.find(b=>b.textContent==='여기서 생애를 끝낸다');
  if(!keep||!end)return;
  group.dataset.cor225Done='yes';
  const follow=buttons.find(b=>b.classList.contains('cor201-aftermath')||b.classList.contains('cor202-aftermath'));
  const oldKeep=keep.onclick, oldEnd=end.onclick;
  keep.textContent='같은 인물로 더 모험하기';
  if(follow) {
   // Preserve the already-authored one-time afterword and its latest normal handler.
   const playFollow=follow.onclick;
   follow.remove();
   keep.onclick=()=>{if(requireFresh()&&playFollow)playFollow();};
  } else if(oldKeep) {
   keep.onclick=()=>{if(requireFresh())oldKeep();};
  }
  end.textContent='새 인물로 새 모험 시작하기';
  end.onclick=()=>confirmModal('새 인물로 모험을 시작할까요?',
   '현재 인물의 생애는 여기서 마무리되고 기존 연대기는 명예의 전당에 남습니다. 취소하면 지금 인물을 계속 플레이할 수 있습니다.',
   '현재 생애를 기록하고 새 인물 만들기',()=>{
    if(!requireFresh()||!state.cor192Closing||state.cor192Closing.ack||!oldEnd)return;
    oldEnd();
    if(!state)clickNew();
   });
  const note=panel.querySelector('.cor223-afterword');
  if(note)note.textContent='이번 이야기의 결말입니다. 지금 인물의 삶을 더 이어가거나, 이 생애를 연대기에 남긴 뒤 새 인물로 시작할 수 있습니다.';
 }
 function lifeActions(){
  document.getElementById('cor225-life-action')?.remove();
  if(state?.status!=='active'||state.days<177||state.pending||state.combat||state.autoBattle||
     state.cor142WorkStage||state.cor143Stage||state.cor192Closing&&!state.cor192Closing.ack||screen!=='game')return;
  const closing=state.event==='L39END';
  if(!closing && !cor225MainDone() && !(cor225Late()&&!cor225MainStarted()))return;
  const anchor=document.getElementById('btn-giveup');
  if(!anchor)return;
  const b=document.createElement('button');b.type='button';b.id='cor225-life-action';b.className='ghost';
  b.textContent=closing?'같은 인물로 계속 살기':'생애 마무리 살펴보기';
  b.onclick=()=>{
   if(!requireFresh()||state.pending||state.combat)return;
   if(!closing){
    if(state.event==='L39END')return;
    const t=cor16Travel();
    state.cor225LifeReturn={event:state.event,mode:t.mode,activeThread:t.activeThread,activeEvent:t.activeEvent,lastPassage:t.lastPassage};
    if(!cor39Finale())delete state.cor225LifeReturn;
    return;
   }
   if(state.event!=='L39END')return;
   const c=state.cor225LifeReturn,t=cor16Travel();
   delete state.flags.cor39LifeClosure;delete state.cor225LifeReturn;
   if(c?.event&&EVENT_MAP[c.event]&&c.event!=='L39END'){
    state.event=c.event;t.mode=c.mode;t.activeThread=c.activeThread;t.activeEvent=c.activeEvent;t.lastPassage=c.lastPassage;
   }else{
    // Recover only a still-active save. An already archived/ended ID remains closed.
    state.event='V100';t.mode=null;t.activeThread=null;t.activeEvent=null;
   }
   if(commit())renderGame();
  };
  anchor.before(b);
 }
 const priorRender=renderGame;
 renderGame=function(...args){
  cor225RecordPeriod();
  const result=priorRender(...args);
  setClosingChoices();lifeActions();
  return result;
 };
 const priorNext=nextEvent;
 nextEvent=function(...args){
  const result=priorNext(...args);
  setClosingChoices();return result;
 };
 const badge=document.querySelector('#screen-title .hero .tiny');
 if(badge)badge.textContent='v0.0.226 · 개발 후보';
 window.__COR225_QA__=()=>({
  date:state?.days,period:state?.cor225MainPeriod||null,
  alreadyStarted:cor225MainStarted(),mainDone:cor225MainDone(),
  canResume:cor225CanResumeMain(),active:state?.status==='active',
  ending:state?.cor192Closing?.ending||null,audit:audit()
 });
})();

