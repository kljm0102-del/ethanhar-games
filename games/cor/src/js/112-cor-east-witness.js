
/* One person's testimony travels only when that person actually offered to take it. */
(()=>{
 'use strict';
 const id='corEastWitness',key='corEastPersonalWitness',old='cor227A08WarehouseResponse',receipt='corEastReceiptRoad',from='eastvillage',to='eastroad';
 const paths={
  'confirmed-helper':{
   kind:'evidence',branch:'P227A08VE',record:'P227A08E',dispatch:'verified-only',receiptCode:'confirmed-counter-time',flag:'cor46A08_1',other:'cor144ASideRecalledFailed',
   choice:'요청한 짐꾼에게 확인된 몫을 받을 순서만 맡긴다', scene:'P227A08WE', title:'수레 뒤에서 온 사람',
   departure:'순서를 함께 정한 짐꾼을 동부 곡물 교역로에서 만난다',offer:'수레 순서를 맡았던 짐꾼이 맞은편에서 손을 든다. 안 불러도 알아보는 얼굴이다.',
   visit:'짐꾼이 직접 본 인계 순서를 듣는다',text:'“그날 사람을 전부 부르지 않으셨죠.” 그는 갈라진 바퀴 테를 손끝으로 짚었다. “기다릴 사람만 기다렸습니다.” 그가 본 것은 수레 앞에 선 사람의 순서뿐이다. 창고 안에 남은 상자의 개수나 주인은 보지 못했다.',
   act:'짐꾼과 본 사람의 수만 확인하고 이름은 빼 둔다', done:'짐꾼은 자신이 본 줄의 순서만 증언했다. 절차는 확인됐지만, 각 짐의 주인과 인계가 끝났는지는 아직 모른다.',
   type:'counter-order',label:'짐꾼이 본 순서'
  },
  'pending-witness':{
   kind:'partial',branch:'P227A08VM',record:'P227A08M',dispatch:'held-all',receiptCode:'next-delivery-recheck',flag:'cor144ASideRecalledFailed',other:'cor46A08_1',
   choice:'직접 말하겠다는 수령인만 다음 대조에 부른다',scene:'P227A08WM',title:'종이를 돌려받으러 온 사람',
   departure:'직접 말하겠다는 수령인을 동부 곡물 교역로에서 만난다',offer:'접경 마을에서 직접 말하겠다고 했던 수령인이 낡은 종이를 들어 보인다. 남의 입으로 알리지 않겠다고 약속한 사람을 그는 골라 찾았다.',
   visit:'수령인이 자기 표를 받은 곳만 확인한다',text:'수령인이 표를 폈다가 두 손으로 눌렀다. “빈칸에 제 이름을 붙이러 온 게 아닙니다. 어디서 이걸 받았는지만 말할게요.” 그는 수레가 있던 우물을 말했다. 다른 사람의 표가 바뀐 시각은 보지 못했다.',
   act:'수령인이 말한 출처만 적고 표는 돌려준다',done:'표를 받은 곳에 대한 증언은 남았다. 빈칸의 이름과 실제 수령인은 대조하지 못했다. 출고 보류는 그대로다.',
   type:'tag-origin',label:'수령인이 말한 표의 출처'
  }
 };
 for(const [decision,w] of Object.entries(paths)){
  if(EVENT_MAP[w.scene])throw Error('duplicate personal witness scene');
  const ev={id:w.scene,title:w.title,region:'동부 곡물 교역로',type:'동부 운송의 관계·증언',text:w.text,
    choices:[
     {text:w.act,auto:true,next:'@resume',result:w.done,ok:{flags:{[key+'Result']:w.type}}},
     {text:'들은 것을 싣지 않고 오늘은 헤어진다',auto:true,next:'@resume',result:'상대의 말을 기록할 권리는 맡지 않았다. 나중에 확인을 다시 요청할 수 있다.'}
    ]};
  EVENTS.push(ev);EVENT_MAP[ev.id]=ev;
 }
 const drawBefore=renderGame,oldHold=window.cor227HeroJourneyHolding,go=cor16GoEvent;let inTransit=null,waiver='';
 function first(w){
  const s=state,t=s?.travel,c=s?.flags?.[receipt];
  return c?.kind===w.kind&&t?.cor60History?.some(e=>e.from==='easttown'&&e.to===from&&e.step===c.arrive&&e.steps===c.arrive-c.depart);
 }
 function evidence(){
  const s=state,f=s?.flags,c=f?.[old],choice=f?.[receipt+'Decision'];
  if(!Object.hasOwn(paths,choice))return null;const w=paths[choice];
  if(s.route!=='A'||s.cor146?.story!=='A-legacy'||c?.kind!==w.kind||c.phase!=='confirmed'||c.read!==true||c.dispatch!==w.dispatch||c.receipt!==w.receiptCode||
    f[w.flag]!==true||f[w.other]||!s.eventsSeen?.includes('P46A08')||!s.eventsSeen.includes(w.record)||!s.eventsSeen.includes(w.branch)||!first(w))
    return null;
  return {w,choice};
 }
 function at(node){
  return screen==='game'&&state?.status==='active'&&state.event==='V100'&&state.travel?.cor60Node===node&&!state.pending&&!state.combat&&!state.autoBattle&&
   !state.queuedRoll&&!state.travel.storyNext&&!state.travel.cor64Deferred&&!state.cor142WorkStage&&!state.cor143Stage&&!cor227Finalizing&&!cor227EndingActive()&&!cor227HasOngoingSide();
 }
 const token=()=>[state.runId,state.days,state.travel.cor60Node].join('|');
 function departure(){
  if(!at(from)||state.flags[key]||state.days>=COR39_PACING.finalChapter)return null;
  const x=evidence();if(!x)return null;
  if(!state.log.some(r=>typeof r==='string'&&r.startsWith('['+EVENT_MAP[x.w.branch].title+'] '+x.w.choice+' — ')))return null;
  return x;
 }
 function visiting(){
  if(!at(to)||waiver===token())return null;
  const x=evidence(),c=state.flags[key];if(!x||c?.choice!==x.choice||!(c.arrival>c.depart&&state.days>=c.arrival)||
    !state.travel.cor60History.some(e=>e.from===from&&e.to===to&&e.step===c.arrival&&e.steps===c.arrival-c.depart))return null;
  if(state.flags[key+'Result']===x.w.type&&state.eventsSeen.includes(x.w.scene))return state.flags[key+'Read']?null:{...x,stage:'done'};
  return state.flags[key+'Result']||state.days>=COR39_PACING.finalChapter?null:{...x,stage:'meet'};
 }
 window.cor227HeroJourneyHolding=()=>Boolean(visiting()||oldHold?.());
 window.corEastPersonalWitnessStamp=(origin,dest,step,elapsed)=>{
  const x=inTransit;
  if(x&&x.s===state&&origin===from&&dest===to&&elapsed>0&&step===x.depart+elapsed&&!state.flags[key]){
    state.flags[key]={choice:x.choice,depart:x.depart,arrival:step};
    state.flags[receipt+'Readback']=true;
  }
 };
 function travel(){
  if(!requireFresh())return;const x=departure();if(!x)return;
  const s=state;inTransit={s,depart:s.days,choice:x.choice};
  try{cor61Journey(to);}finally{inTransit=null;}
  document.querySelector('#'+id+' h3')?.focus({preventScroll:true});
 }
 cor16GoEvent=function(event,mode){
  if(Object.values(paths).some(w=>w.scene===event))return false;
  return go(event,mode);
 };
 function paint(){
  document.getElementById(id)?.remove();
  for(const old of document.querySelectorAll('.corEastWitnessTravel'))old.remove();
  const add=(parent,label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;parent.append(b);return b;};
  const panel=document.getElementById('corEastReceipt'),x=departure();
  if(x&&panel&&!state.flags[receipt+'Readback']){
   const b=add(panel,x.w.departure+' · 이동 2일',travel);b.className='corEastWitnessTravel';
  }
  const y=visiting(),list=document.querySelector('#choice-list');if(!y||!list)return;
  const host=document.createElement('section');host.id=id;host.setAttribute('aria-labelledby',id+'-title');
  const h=document.createElement('h3');h.id=id+'-title';h.tabIndex=-1;h.textContent=y.stage==='done'?y.w.label:y.w.title;host.append(h);
  const t=document.createElement('p');t.textContent=y.stage==='done'?y.w.done:y.w.offer;host.append(t);
  if(y.stage==='done')add(host,'증언을 확인하고 원래의 길을 간다',()=>{
   if(!requireFresh()||visiting()?.stage!=='done')return;
   const s=state,rev=s.revision;s.flags[key+'Read']=true;
   if(commit())renderGame();else if(state===s){delete s.flags[key+'Read'];s.revision=rev;}
  });
  else{
   add(host,y.w.visit+' · 현장 1일',()=>{if(requireFresh()&&visiting()?.stage==='meet')go(y.w.scene,'local');});
   add(host,'증언은 나중에 듣고 일상을 계속한다',()=>{if(requireFresh()){waiver=token();renderGame();}});
  }
  list.before(host);
 }
 renderGame=function(...a){const r=drawBefore(...a);paint();return r;};
})();
