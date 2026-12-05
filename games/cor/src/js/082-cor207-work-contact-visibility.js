
/* COR 0.0.207 — existing story contacts are now visible on related day-work.
   Rendering only: no additional contacts, salaries, rolls, events, offers or save fields.
   The original one-time contact bonus remains controlled by cor149WorkFinish. */
(()=>{
 'use strict';
 const previousWorkRender=cor142WorkRender;
 function showRelevantContact(){
  if(!state||state.status!=='active'||state.event!=='V100'||state.pending||
     state.cor142WorkStage?.step!=='choose')return;
  const list=document.getElementById('choice-list');if(!list)return;
  // This is an existing per-life earned benefit, not a special starting-job lock.
  const connections=COR149_FOLLOW.filter(x=>(state.flags?.cor149ActiveContacts?.[x.story]||0)>0);
  if(!connections.length)return;
  const live=connections.filter(x=>COR142_WORK_ROLES.some(y=>y.id===x.role));
  if(!live.length)return;
  for(const info of live){
   const remaining=state.flags.cor149ActiveContacts[info.story];
   const role=COR142_WORK_ROLES.find(r=>r.id===info.role);
   const button=[...list.querySelectorAll('button.choice')].find(el=>
     el.querySelector('b')?.textContent===role?.name);
   if(!button)continue;
   const note=document.createElement('span');
   note.className='cor207-contact-detail';
   note.textContent='「'+info.title+'」의 인연 · 이 일을 성공하면 추가 1G · 남은 소개 '+remaining+'회';
   button.appendChild(note);
   button.dataset.cor207Contact=info.story;
  }
 }
 cor142WorkRender=function(...args){
  const result=previousWorkRender(...args);
  showRelevantContact();
  return result;
 };
 const style=document.createElement('style');style.id='cor207-contact-style';
 style.textContent='#choice-list button.choice .cor207-contact-detail{display:block;white-space:normal;margin-top:6px;font-weight:650;line-height:1.5}';
 document.head.appendChild(style);
 window.__COR207_QA__=()=>({version:VERSION,event:state?.event||null,
  active:state?.flags?.cor149ActiveContacts||{},
  visible:[...document.querySelectorAll('#choice-list button[data-cor207-contact]')].map(b=>({story:b.dataset.cor207Contact,text:b.querySelector('.cor207-contact-detail')?.textContent||'',visible:!!b.offsetHeight})),
  counts:{events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length},audit:audit()});
})();

