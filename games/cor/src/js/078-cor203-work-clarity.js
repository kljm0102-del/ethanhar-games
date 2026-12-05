
/* COR 0.0.203: choosing a day's existing wage work now shows the
   character's current skill and the PRE-EXISTING exact chance display.
   No job restriction, extra payment, additional roll, or save-schema change.
   These labels only appear in the choose-task stage; the existing roll stage
   still uses the original cor142WorkFinish/rollStat unchanged. */
(()=>{
 const previousWorkRender=cor142WorkRender;
 cor142WorkRender=function(...args){
  const result=previousWorkRender(...args);
  if(state?.status!=='active'||state.cor142WorkStage?.step!=='choose'||
     state.pending||state.event!=='V100')return result;
  const list=document.getElementById('choice-list');
  if(!list)return result;
  for(const role of COR142_WORK_ROLES){
   const button=[...list.querySelectorAll('button.choice')].find(el=>
    el.querySelector('b')?.textContent===role.name);
   if(!button)continue;
   const note=button.querySelector('span');
   if(!note)continue;
   const pct=randChance(role.stat,2,role.name).pct;
   const skill=actualStat(role.stat);
   // textContent avoids HTML interpretation and preserves the old click handler.
   note.textContent=LABEL[role.stat]+' '+skill+' · 현재 성공 확률 약 '+pct+
     '% · 성공 4G / 실패 1G';
  }
  return result;
 };
 window.__COR203_QA__=()=>({version:VERSION,workStage:state?.cor142WorkStage?.step||null,
  job:state?.cor146?.job||null,workDays:state?.flags?.cor142WorkDays||0,
  gold:state?.gold,events:EVENTS.length,items:ITEMS.length,
  endings:Object.keys(ENDINGS).length,audit:audit()});
})();

