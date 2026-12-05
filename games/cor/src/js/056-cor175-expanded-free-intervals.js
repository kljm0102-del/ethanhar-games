
/* COR v0.0.175 — user-approved stage 2: more interludes, not rewritten canon or authored scenes.
   16 additional safe social pauses + 2 pre-crisis preparation pauses.
   New characters only, prior saves retain existing time and flow. */
(function(){
'use strict';
const EXTRA={
  'A-water':{'W15103':'N_W15103','W15106':'N_W15106'},
  'A-seed':{'S15303':'N_S15303','S15306':'N_S15306'},
  'A-field':{'S156A03':'N_S156A03','S156A06':'N_S156A06'},
  'B-credit':{'S15503':'N_S15503','S15506':'N_S15506'},
  'B-song':{'S156B03':'N_S156B03','S156B06':'N_S156B06'},
  'C-trade':{'S157T03':'N_S157T03','S157T06':'N_S157T06'},
  'C-relief':{'S157R03':'N_S157R03','S157R06':'N_S157R06'},
  'C-civic':{'S157V03':'N_S157V03','S157V06':'N_S157V06'}
};
const PREP={
 'B-black-sails':{key:'N_B5_PRE',start:'P172B01'},
 'C-last-wall':{key:'N_C5_PRE',start:'P172C01'}
};
const safeList=Object.values(EXTRA).flatMap(x=>Object.keys(x));
if(new Set(safeList).size!==16)throw Error('COR175 gap manifest invalid');
function validState(s){return !!(s&&s.cor175?.enabled&&s.cor175.story===s.cor146?.story);}
function activate(key,next,source){
 if(!state||state.status!=='active'||state.pending||state.combat||state.event!==next)return false;
 const c=state.cor175;if(!c?.enabled||c.used?.includes(key))return false;
 const t=cor16Travel();if(!EVENT_MAP[next])return false;
 c.activeKey=key;c.resume=next;c.used.push(key);c.history.push({key,source,turn:state.days,next});
 t.storyNext=next;t.activeEvent=null;t.activeThread=null;t.mode=null;t.lastPassage=null;
 state.event='V100';
 logText('[자유 활동] 다음 메인 장면으로 돌아가기 전, 주변 생활과 무작위 사건을 경험할 수 있다. 원하면 곧바로 본편을 재개할 수 있다.');
 commit();renderGame();return true;
}
const select=cor150SelectMain;
cor150SelectMain=function(id){
 const ok=select(id);
 if(!ok||state?.cor146?.story!==id)return ok;
 state.cor175={enabled:true,story:id,used:[],history:[],activeKey:null,resume:null,version:175};
 const prep=PREP[id];
 if(prep&&state.event===prep.start){
  // The official synopsis allows activities BEFORE departure/defence, never during combat.
  const c=state.cor175,t=cor16Travel();c.activeKey=prep.key;c.resume=prep.start;c.used.push(prep.key);
  c.history.push({key:prep.key,source:'preparation',turn:state.days,next:prep.start});
  t.storyNext=prep.start;t.activeEvent=null;t.activeThread=null;t.mode=null;t.lastPassage=null;
  state.event='V100';logText('[준비 시간] 긴박한 사건이 시작되기 전 짧은 지역 활동이 가능하다.');
 }
 commit();return ok;
};
const previousNext=nextEvent;
nextEvent=function(){
 const before=state&&{run:state.runId,story:state.cor146?.story,event:state.event,next:state.pending?.next};
 const key=before&&EXTRA[before.story]?.[before.event];
 const eligible=!!(key&&validState(state)&&state.status==='active'&&!state.combat&&
   before.next&&before.next!=='V100'&&EVENT_MAP[before.next]&&!(state.cor175.used||[]).includes(key));
 const result=previousNext();
 if(eligible&&state&&state.runId===before.run&&state.cor146?.story===before.story&&state.event===before.next&&
   !state.pending&&!state.combat&&state.status==='active')activate(key,before.next,before.event);
 // Clear only when the return has actually reached the intended chapter.
 const c=state?.cor175;if(c?.activeKey&&state.event===c.resume&&!state.travel?.storyNext){c.activeKey=null;c.resume=null;commit();}
 return result;
};
const prevResume=cor16Resume;
cor16Resume=function(kind){
 const c=state?.cor175;const key=c?.activeKey,to=c?.resume;
 const result=prevResume(kind);
 if(kind==='story'&&key&&state?.event===to&&!state?.travel?.storyNext){c.activeKey=null;c.resume=null;commit();}
 return result;
};
const prevRender=renderGame;
renderGame=function(){const r=prevRender();
 const subtitle=document.querySelector('#screen-title .hero .tiny');if(subtitle)subtitle.textContent='v0.0.176 · 시스템 자동 막간 · 본문 심화 시작';
 return r;
};
window.__COR175_QA__=()=>({version:VERSION,story:state?.cor146?.story||null,active:state?.cor175?.activeKey||null,
  next:state?.travel?.storyNext||null,used:state?.cor175?.used||[],extra:EXTRA,prep:PREP,
  additional:16+Object.keys(PREP).length,baseline:32,totalProfiles:50,
  event:state?.event,turn:state?.days,gap:window.__COR168_QA__?.()?.gapKey||null,
  events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length,audit:audit()});
})();
