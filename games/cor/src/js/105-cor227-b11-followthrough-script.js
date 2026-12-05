
/* Private optional B11 verification. The original decision and every B13 gate are unchanged. */
(()=>{
 'use strict';
 const previous=renderGame, id='cor227-b11-followthrough',key='cor227B11Followthrough';
 const checks=Object.freeze({
  water:{
   title:'도면 끝에 남은 수위',
   prompt:'앞서 우회 방류를 설계한 도면이 남아 있다. 레버를 움직이기 전에 우회로의 눈금과 맞는지 볼 수 있다.',
   button:'도면과 현재 수위를 다시 대조한다',
   label:'우회로 수위 확인',
   fact:'물은 우회로 쪽의 눈금까지 올라와 있었다. 기술자가 계측값을 옮겨 적고 하류 경보를 확인할 때까지 손을 멈췄다.',
   open:'하류 수문 개폐는 아직 결정하지 않음',
   observed:'bypass-mark-observed',outstanding:'downstream-opening'
  },
  crew:{
   title:'아직 다 돌아오지 않은 대피반',
   prompt:'앞서 인부와 주민을 나눠 대피시켰다. 오래된 도면보다 먼저 출입구마다 누가 돌아왔는지 확인할 수 있다.',
   button:'복귀한 대피반의 인원을 확인한다',
   label:'대피반 복귀 명단 확인',
   fact:'한 출입구의 복귀 명단은 인원과 맞았다. 다른 출입구로 간 대피반은 아직 답이 없어, 담당자가 미회신임을 따로 표시했다.',
   open:'미회신 대피반 때문에 개폐는 아직 결정하지 않음',
   observed:'one-roster-confirmed',outstanding:'crew-response'
  }
 });
 function direction(){
  if(screen!=='game'||state?.status!=='active'||state.route!=='B'||state.event!=='P46B11'||
     state.travel?.cor60Node!==COR64_HERO_PLACES.P46B11||!state.eventsSeen?.includes('P46B10')||
     state.pending||state.queuedRoll||state.combat||state.autoBattle||cor227Finalizing||cor227EndingActive())return null;
  const water=Boolean(state.flags?.cor46B10_1),crew=Boolean(state.flags?.cor46B10_2);
  return water===crew?null:water?'water':'crew';
 }
 function act(expected){
  if(!requireFresh()||direction()!==expected||state.flags[key])return;
  const info=checks[expected];
  state.flags[key]={kind:expected,action:'checked',observed:info.observed,outstanding:info.outstanding};
  logText('[수로 현장 확인] '+info.label+' — '+info.open+'.');
  if(commit()){paint();document.querySelector('#'+id+' strong')?.focus();}
 }
 function paint(){
  document.getElementById(id)?.remove();
  const kind=direction(),list=document.getElementById('choice-list');
  if(!kind||!list)return;
  const info=checks[kind],saved=state.flags?.[key];
  if(saved&&saved.kind!==kind)return;
  const pane=document.createElement('section'),title=document.createElement('strong'),line=document.createElement('p');
  pane.id=id;pane.setAttribute('aria-label','기존 선택 전 확인할 일');
  title.textContent=saved?info.label:info.title;title.tabIndex=-1;line.textContent=saved?info.fact:info.prompt;
  pane.append(title,line);
  if(saved){const next=document.createElement('p');next.textContent=info.open;pane.append(next);}
  else{
   const b=document.createElement('button');b.type='button';b.textContent=info.button;b.onclick=()=>act(kind);pane.append(b);
  }
  list.before(pane);
 }
 renderGame=function(...args){const x=previous(...args);paint();return x;};
})();
