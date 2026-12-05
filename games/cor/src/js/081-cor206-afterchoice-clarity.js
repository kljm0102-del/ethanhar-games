
/* COR v0.0.206 — show the already-existing follow-up preparation benefit at
   the choice, using the exact current randChance values. Pure UI adjustment:
   no changes to rules, RNG, story, rewards, save or player flags. */
(()=>{
 'use strict';
 const FOLLOW = {
  F14901:'A-seed', F14902:'A-field',
  F14904:'B-credit', F14905:'B-song',
  F14907:'C-relief', F14908:'C-civic'
 };
 function applyClarity(){
  if(!state||state.status!=='active'||state.pending||state.combat||state.queuedRoll)return;
  const id=state.event,story=FOLLOW[id];
  if(!story||state.cor146?.story!==story)return;
  const ev=EVENT_MAP[id],choice=ev&&cor105Choices(ev)?.[1],unprepared=ev?.choices?.[1];
  if(!choice||!unprepared||choice.auto||!choice.stat||!Number.isFinite(choice.diff))return;
  const list=document.getElementById('choice-list');
  const btn=[...(list?.querySelectorAll('button.choice')||[])].find(el=>
   el.querySelector('b')?.textContent===choice.text);
  if(!btn)return;
  const now=randChance(choice.stat,choice.diff,choice.text).pct;
  const old=randChance(choice.stat,unprepared.diff,choice.text).pct;
  if(!Number.isFinite(now)||!Number.isFinite(old))return;
  const prepared=choice.diff<unprepared.diff;
  const pct=n=>`${Number(n).toFixed(1).replace(/\.0$/,'')}%`;
  const note=prepared
   ?`이전 조사·기록 활용 · 성공 예상 ${pct(now)} (준비 없을 때 ${pct(old)})`
   :`현재 성공 예상 ${pct(now)} · 앞선 조사 보너스 없음`;
  let sub=btn.querySelector('span');
  if(!sub){sub=document.createElement('span');btn.appendChild(sub);}
  sub.hidden=false;
  sub.removeAttribute('hidden');
  sub.classList.add('cor206-probability');
  sub.textContent=note;
  btn.title=note;
  btn.dataset.cor206Visible='true';
 }
 // Multiple legacy versions override renderGame; decorate after their last pass.
 const oldRender=renderGame;
 renderGame=function(...args){const result=oldRender(...args);applyClarity();return result;};
 const oldNext=nextEvent;
 nextEvent=function(...args){const result=oldNext(...args);applyClarity();return result;};
 // The existing rendering CSS contains a stronger 'span[hidden]' hiding rule.
 // Unsetting [hidden] ensures this information is visible on touch as well.
 const style=document.createElement('style');
 style.id='cor206-choice-clarity-style';
 style.textContent='#choice-list button.choice .cor206-probability{display:block;white-space:normal;line-height:1.5;margin-top:5px;font-size:.87em;opacity:.88}';
 document.head.appendChild(style);
 applyClarity();
 window.__COR206_QA__=()=>{
  const id=state?.event,ev=EVENT_MAP[id];
  const current=ev?cor105Choices(ev)?.[1]:null,prior=ev?.choices?.[1];
  const btn=[...document.querySelectorAll('#choice-list button.choice')].find(b=>b.querySelector('b')?.textContent===current?.text);
  return {version:VERSION,event:id,story:state?.cor146?.story||null,
   applicable:!!(FOLLOW[id]&&state?.cor146?.story===FOLLOW[id]),
   effectiveDiff:current?.diff??null,baseDiff:prior?.diff??null,
   expected:current?.stat?randChance(current.stat,current.diff,current.text).pct:null,
   original:prior?.stat?randChance(prior.stat,prior.diff,current.text).pct:null,
   visible:!!btn?.dataset.cor206Visible,shown:btn?.querySelector('span')?.textContent||null,
   events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length,audit:audit()};
 };
})();
