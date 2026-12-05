
/* COR v0.0.170: 9 social main routes join the same time-budgeted random interludes.
 * Only new v170 social-story lives opt in; prior saves retain exact existing flow.
 * A complete chapter resolves through the existing nextEvent chain BEFORE we pause;
 * no authored choices, evidence, endings or original scenes are rewritten. */
(function(){
'use strict';
const BREAKS={"A-water":["W15102","W15105"],"A-seed":["S15302","S15305"],"A-field":["S156A02","S156A05"],"B-gate":["S15402","S15405"],"B-credit":["S15502","S15505"],"B-song":["S156B02","S156B05"],"C-trade":["S157T02","S157T05"],"C-relief":["S157R02","S157R05"],"C-civic":["S157V02","S157V05"]};
const allIDs=new Set(Object.values(BREAKS).flat());
const oldSelect=cor150SelectMain;
cor150SelectMain=function(storyId){
 const ok=oldSelect(storyId);
 if(ok&&state?.cor150&&BREAKS[storyId]&&state?.cor146?.story===storyId){
   state.cor170={enabled:true,activeKey:null,next:null,history:[],completed:[]};
   commit();
 }
 return ok;
};
const oldNext=nextEvent;
nextEvent=function(){
 const e=state?.event,p=state?.pending,story=state?.cor146?.story,c=state?.cor170;
 const intercept=!!(c?.enabled&&BREAKS[story]?.includes(e)&&p&&!state.combat&&!c.completed.includes(e));
 const rv=oldNext();
 if(!intercept||!state||state.status!=='active'||state.pending||state.combat)return rv;
 const next=state.event;
 // Only break after a confirmed chapter transition, never after an incomplete roll or failure.
 if(next===e||next==='V100'||!EVENT_MAP[next]||state.cor146?.story!==story)return rv;
 const t=cor16Travel();
 c.activeKey='S_'+e;c.next=next;c.completed.push(e);
 c.history.push({after:e,next,day:state.days});
 t.storyNext=next;t.activeEvent=null;t.activeThread=null;t.mode=null;t.lastPassage=null;
 state.event='V100';
 logText('[장 사이의 여정] '+EVENT_MAP[e].title+' 이후 잠시 다른 일을 겪을 시간이 생겼다.');
 commit();renderGame();
 return rv;
};
window.__COR170_QA__=()=>({version:VERSION,breaks:BREAKS,story:state?.cor146?.story||null,
 active:state?.cor170?.activeKey||null,completed:state?.cor170?.completed||[],
 next:state?.travel?.storyNext||null,main:state?.flags?.cor42MainCompleted||false,
 events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length,
 audit:audit()});
})();
