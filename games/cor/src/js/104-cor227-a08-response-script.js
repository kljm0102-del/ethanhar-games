
/* Private optional follow-up: local dispatch status only, never a main-story requirement. */
(()=>{
 'use strict';
 const key='cor227A08WarehouseResponse',id='cor227-a08-response';
 const held=window.cor227HeroJourneyHolding,originalRender=renderGame;
 const plans=Object.freeze({
  evidence:{
   event:'P227A08E',heading:'확인된 이름이 남은 장부',
   invite:'창고 서기에게 확인된 서류를 보여 준다 · 1일',
   offer:'창고 문 옆에 어제 본 서기가 앉아 있다. 눈에 익은 장부 한 장이 펼쳐져 있다. 확인한 수령분을 어떻게 내줄지 물어볼 수 있다.',
   text:'서기는 대조 기록을 상자 위에 펼쳤다. 확인된 수령인 몫과 아직 누구에게 줘야 할지 모르는 몫이 한곳에 쌓여 있다. 전부를 기다리게 하지 않고 먼저 내줄 수는 있지만, 장부에 확인 표시가 있는 짐만 건드리겠다고 했다.',
   action:'확인된 수령분만 따로 내달라고 한다',
   result:'서기가 확인 표시가 있는 짐만 수령 창구 쪽으로 옮기도록 했다. 다른 짐은 창고에 남긴다. 정해진 시간에 누구에게 알려야 할지는 창구에서 확인할 수 있다.',
   dispatch:'verified-only',receipt:'확인된 수령분의 인계 시간을 받아 적는다',
   receiptNote:'확인된 몫만 창구로 옮겼다. 아직 이름이 맞지 않는 짐은 나오지 않는다.',
   done:'첫 장터 종이 울리면 확인된 몫만 내준다고 적었다. 미확인 짐은 창고에 남아 있다.',
   receiptCode:'confirmed-counter-time'
  },
  partial:{
   event:'P227A08M',heading:'짝을 찾지 못한 수령 표식',
   invite:'하역인과 남은 수령 표식을 살펴본다 · 1일',
   offer:'창고 앞의 하역인이 어제 고친 표식을 펼쳐 놓았다. 배송에서 빠진 몫은 돌아오지 않았다. 표식 중 어디가 맞지 않는지는 함께 확인해 볼 수 있다.',
   text:'하역인이 맞지 않는 표식들을 창고 바닥에 늘어놓았다. 표식이 붙은 주머니와 장부를 대조할 수는 있어도, 빈칸에 적힐 이름은 아무도 확신하지 못했다. 동의 없이 짐을 내주면 같은 일이 또 생긴다.',
   action:'출고는 보류하고 빈칸이 난 수령표를 대조한다',
   result:'하역인이 맞지 않는 표식을 골라 따로 묶었다. 그 짐은 출고하지 않는다. 다음 운송이 오면 누가 무엇을 다시 확인할지 창고에 표식을 맡길 수 있다.',
   dispatch:'held-all',receipt:'다음 운송에서 다시 볼 표식을 맡긴다',
   receiptNote:'맞지 않는 표식만 골라냈다. 맞는 수령인을 확인하기 전까지는 이 짐을 내주지 않는다.',
   done:'다음 운송을 맡은 사람이 수령표와 이 표식을 함께 대조하게 됐다. 누락 배송과 출고는 아직 해결되지 않았다.',
   receiptCode:'next-delivery-recheck'
  }
 });
 for(const [kind,plan] of Object.entries(plans)){
  const ev={id:plan.event,title:plan.heading,region:'황금 들판 곡창 소도시',type:'창고의 후속 확인',text:plan.text,
   choices:[
    {text:plan.action,auto:true,next:'@resume',result:plan.result,ok:{flags:{[key]:{kind,phase:'confirmed',dispatch:plan.dispatch}}}},
    {text:'오늘은 여기까지 듣고 창고를 나온다',auto:true,next:'@resume',
     result:'창고 일은 기존 상태로 남았다. 맡거나 가져간 것은 없다.',
     ok:{flags:{[key]:{kind,phase:'left'}}}}
   ]};
  if(EVENT_MAP[ev.id])throw Error('duplicate A08 local response');
  EVENT_MAP[ev.id]=ev;EVENTS.push(ev);
 }
 const mark=()=>state.runId+'|'+state.days+'|'+state.travel?.cor60Node;
 let waived=null,recentRead=null;
 function phase(){
  if(screen!=='game'||state?.status!=='active'||state.route!=='A'||state.event!=='V100'||state.travel?.cor60Node!=='easttown'||
   state.flags?.prologueViewed===false||state.pending||state.combat||state.autoBattle||state.queuedRoll||cor227Finalizing||cor227EndingActive()||
   cor227HasOngoingSide()||state.travel.storyNext||state.travel.cor64Deferred||state.cor142WorkStage||state.cor143Stage||
   state.days+1>=COR39_PACING.lastTurn||state.days>=COR39_PACING.finalChapter||waived===mark())return null;
  const record=state.flags?.[key];
  if(record){
   const plan=plans[record.kind];
   if(!plan||record.phase!=='confirmed')return null;
   if(record.read)return recentRead===mark()?{mode:'done',plan}:null;
   return {mode:'receipt',plan};
  }
  if(state.travel.cor223PreviousScene!=='P46A08'||!state.eventsSeen?.includes('P46A08')||
     state.flags?.cor142LastWork?.day!==state.days||!cor46Eligible())return null;
  const evidence=!!state.flags.cor46A08_1,partial=!!state.flags.cor144ASideRecalledFailed;
  if(evidence===partial)return null;
  return {mode:'offer',plan:evidence?plans.evidence:plans.partial};
 }
 window.cor227HeroJourneyHolding=()=>Boolean(phase()||held?.());
 function choose(action){
  if(!requireFresh())return;
  const p=phase();if(!p)return;
  if(action==='continue'){waived=mark();renderGame();return;}
  if(action==='enter'&&p.mode==='offer'){cor16GoEvent(p.plan.event,'local');return;}
  if(action==='receipt'&&p.mode==='receipt'){
   state.flags[key]={...state.flags[key],read:true,receipt:p.plan.receiptCode};
   logText('[곡창 창고] '+p.plan.done);
   if(commit()){recentRead=mark();paint();document.querySelector('#'+id+' strong')?.focus();document.dispatchEvent(new Event('corEastWarehouseReceipt'));}
  }
 }
 function paint(){
  document.getElementById(id)?.remove();
  const p=phase(),list=document.getElementById('choice-list');
  if(!p||!list)return;
  const panel=document.createElement('section');panel.id=id;panel.setAttribute('aria-label','곡창 창고에 남은 일');
  const h=document.createElement('strong');h.tabIndex=-1;h.textContent=p.plan.heading;
  const text=document.createElement('p');text.textContent=p.plan[p.mode==='offer'?'offer':p.mode==='receipt'?'receiptNote':'done'];
  panel.append(h,text);
  const add=(label,action)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>choose(action);panel.append(b);};
  if(p.mode==='offer')add(p.plan.invite,'enter');
  if(p.mode==='receipt')add(p.plan.receipt,'receipt');
  add(p.mode==='offer'?'창고 일에 들르지 않고 일상을 계속한다':'일상을 계속한다','continue');
  list.before(panel);
 }
 renderGame=function(...args){const result=originalRender(...args);paint();return result;};
})();
