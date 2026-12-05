
/* A772 display only. Do not infer an S15303 outcome from shared flags. */
(()=>{
 const prior=renderGame,id='cor227-seed-previous-choice';
 function refresh(){
  document.getElementById(id)?.remove();
  if(screen!=='game'||state?.event!=='A772'||state.pending||state.combat||cor227EndingActive()||
     state.route!=='A'||!cor153SeedCurrent()||state.flags?.cor148SeedSwitched||
     state.travel?.mode!=='story'||state.travel?.activeEvent!=='A772'||
     !state.eventsSeen?.includes('S15303')||!Array.isArray(state.log))return;
  const from=EVENT_MAP.S15303, prefix='['+from.title+'] ';
  const records=state.log.filter(line=>typeof line==='string'&&line.startsWith(prefix));
  if(records.length!==1)return;
  const matches=[];
  for(const choice of from.choices){
   for(const result of (choice.auto?[choice.result]:[choice.success,choice.fail])){
    if(typeof result==='string'&&result&&records[0]===prefix+choice.text+' — '+result)
      matches.push(result);
   }
  }
  const list=document.getElementById('choice-list');if(matches.length!==1||!list)return;
  const sentences=matches[0].split('. ');
  const excerpt=sentences.length>2?sentences.slice(0,2).join('. ')+'.':matches[0];
  const p=document.createElement('p'), label=document.createElement('strong');
  p.id=id;label.textContent='앞서 내린 선택';
  p.append(label,document.createTextNode(excerpt));list.before(p);
 }
 renderGame=function(...args){const value=prior(...args);refresh();return value;};
})();
