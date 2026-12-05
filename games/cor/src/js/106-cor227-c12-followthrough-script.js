
/* Private local handoff. It changes no existing choice, gate, cost or route. */
(()=>{
 'use strict';
 const previous=renderGame,id='cor227-c12-followthrough',key='cor227C12Followthrough';
 const actions=Object.freeze({
  care:{
   hint:'수색병이 기억한 퇴로',prompt:'수색병이 알려 준 길로 부상자들이 먼저 빠져나갔다. 뒤따를 들것이 같은 곳을 지나도록, 확인된 구간과 아직 모르는 구간을 나눠 인계할 수 있다.',
   button:'수색병이 알려 준 대피로의 인계를 확인한다',done:'들것이 지나는 구간',
   observed:'들것이 지나는 구간을 비워 뒀다. 교대한 인원이 표지를 보고 같은 길을 쓰기로 했다.',
   missing:'아직 확인하지 못한 구간은 대피로에 넣지 않았다.',
   state:'evacuation-corridor-kept-clear',outstanding:'unverified-route-beyond-corridor'
  },
  survey:{
   hint:'순찰에 남길 표식',prompt:'발자국과 목격 동선을 대조해 실제로 확인한 표식이 있다. 다른 순찰대가 같은 곳을 다시 추측부터 하지 않도록 거기까지만 넘길 수 있다.',
   button:'확인한 표식을 다음 순찰에 맡긴다',done:'확인한 표식만 인계',
   observed:'다음 순찰에는 확인한 표식만 넘겼다. 표식이 끝나는 곳에 표시를 하고, 그 너머는 새로 확인하도록 남겼다.',
   missing:'표식 너머는 확인되지 않음. 사라진 사람의 행방도 미확인이다.',
   state:'verified-marks-handed-to-patrol',outstanding:'route-beyond-last-observed-mark'
  }
 });
 function branch(){
  if(screen!=='game'||state?.status!=='active'||state.route!=='C'||state.event!=='P46C12'||
     state.travel?.cor60Node!==COR64_HERO_PLACES.P46C12||!state.eventsSeen?.includes('P46C08')||
     state.pending||state.queuedRoll||state.combat||state.autoBattle||cor227Finalizing||cor227EndingActive())return null;
  const care=Boolean(state.flags?.cor46C08_1),survey=Boolean(state.flags?.cor46C08_2);
  return care===survey?null:care?'care':'survey';
 }
 function check(expected){
  if(!requireFresh()||branch()!==expected||state.flags[key])return;
  const a=actions[expected];
  state.flags[key]={kind:expected,action:'handed-over',localState:a.state,outstanding:a.outstanding};
  logText('[북방 현장 인계] '+a.done+' — '+a.missing);
  if(commit()){render();document.querySelector('#'+id+' strong')?.focus();}
 }
 function render(){
  document.getElementById(id)?.remove();
  const kind=branch(),list=document.getElementById('choice-list');
  if(!kind||!list)return;
  const a=actions[kind],saved=state.flags?.[key];
  if(saved&&saved.kind!==kind)return;
  const pane=document.createElement('section'),title=document.createElement('strong'),p=document.createElement('p');
  pane.id=id;pane.setAttribute('aria-label','북방의 현장 인계');title.tabIndex=-1;
  title.textContent=saved?a.done:a.hint;p.textContent=saved?a.observed:a.prompt;
  pane.append(title,p);
  if(saved){const n=document.createElement('p');n.textContent=a.missing;pane.append(n);}
  else{const b=document.createElement('button');b.type='button';b.textContent=a.button;b.onclick=()=>check(kind);pane.append(b);}
  list.before(pane);
 }
 renderGame=function(...args){const r=previous(...args);render();return r;};
})();
