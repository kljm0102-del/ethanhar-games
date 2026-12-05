
/* S154E1 pre-ending UI only. Query recorded facts; no state write or narrative override. */
(()=>{
 const prior=renderGame;
 function refresh(){
  const id='cor227-water-result-note';
  document.getElementById(id)?.remove();
  if(screen!=='game'||state?.event!=='S154E1'||state.pending||state.combat||cor227EndingActive()||
    state.cor146?.story!=='B-gate'||!state.eventsSeen?.includes('S15405')||!Array.isArray(state.log))return;
  const event=EVENT_MAP.S15405,prefix='['+event.title+'] ';
  const records=state.log.filter(x=>typeof x==='string'&&x.startsWith(prefix)&&x.includes(' — '));
  if(records.length!==1)return; // never infer past action from shared flags or conflicting history
  const line=records[0],flags=state.flags||{};
  const paid=event.choices.find(c=>c.ok?.flags?.cor154QuickFee===true);
  const disclosure=event.choices.find(c=>c.auto&&c.ok?.flags?.cor154Evacuated&&c.ok?.flags?.cor154OpenBooks);
  let detail=null;
  if(paid?.success&&flags.cor154QuickFee===true&&line.startsWith(prefix+paid.text+' — '+paid.success))
   detail='빠른 통항 대금을 받았지만, 그때 하류 둑 점검은 뒤로 미뤘다.';
  else if(disclosure?.result&&flags.cor154Evacuated===true&&flags.cor154OpenBooks===true&&flags.cor154Delay===true
     &&line.startsWith(prefix+disclosure.text+' — '+disclosure.result))
   detail='배를 기다리게 하고 하류 주민에게 위험을 공개했다.';
  if(!detail)return;
  const options=document.getElementById('choice-list');if(!options)return;
  const p=document.createElement('p');p.id=id;
  const lead=document.createElement('strong');lead.id='cor227-water-result-label';lead.textContent='앞서 내린 선택';
  p.setAttribute('aria-labelledby',lead.id);p.append(lead,document.createTextNode(detail));options.before(p);
 }
 renderGame=function(...args){const result=prior(...args);refresh();return result;};
})();
