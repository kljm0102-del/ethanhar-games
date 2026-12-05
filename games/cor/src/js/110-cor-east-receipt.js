
/* Only carry facts earned at one warehouse to one actual connected village. No main-story links. */
(()=>{
 'use strict';
 const id='corEastReceipt',key='corEastReceiptRoad',old='cor227A08WarehouseResponse',from='easttown',to='eastvillage';
 const routes={
   evidence:{
     source:'P227A08E',dispatch:'verified-only',receipt:'confirmed-counter-time',flag:'cor46A08_1',other:'cor144ASideRecalledFailed',
     receiptLine:'[곡창 창고] 첫 장터 종이 울리면 확인된 몫만 내준다고 적었다.',
     travel:'확인된 인계 시각을 접경 마을에 가져간다',
     send:'서기가 장터 첫 종을 가리킨다. 이름이 확인된 몫만 창구에 나온다. 우리는 짐이 아니라 이 소식만 가져간다. 접경 마을까지 하루, 거기서 이 사실만 건네는 데 하루가 든다. 모든 짐이 나왔다고 전하면 안 된다.',
     scene:'P227A08VE',title:'첫 장터 종이 울리기 전에',
     invite:'접경 마을 수레 앞에서 인계 시각을 알린다',
     arrive:'제일 먼저 길 어귀로 나온 사람이 빈 수레의 손잡이를 쥐고 묻는다. “그럼 우리도 전부 데리러 가면 됩니까?” 이곳에서 들은 말과 창고에서 확인한 말을 나눠 전할 수 있다.',
     prose:'바퀴 하나가 앞쪽으로 기운 빈 수레가 우물 옆에 서 있었다. 짐꾼은 길바닥에 손바닥만 한 돌을 모아 놓았다. 당신이 한 집을 말할 때마다 돌을 하나씩 뒤집을 참이었다. “수레를 덜 끌고 가도 됩니까?” 당신이 창고의 시각을 말하자 그는 아직 확인되지 않은 집의 돌도 뒤집으려다 손을 멈췄다.',
     choices:[
      ['confirmed-board','확인된 몫과 첫 장터 종 시각만 게시한다','짐꾼은 뒤집힌 돌만 골라 수레 앞에 놓았다. 아직 확인 안 된 몫은 출발 안내에 들지 않았다.','수레 앞에 첫 장터 종 시각과 확인된 몫만 붙었다. 미확인 몫은 아직 창고에 남아 있다.'],
      ['confirmed-helper','요청한 짐꾼에게 확인된 몫을 받을 순서만 맡긴다','짐꾼은 동행을 자청한 사람만 불러 순서를 맞췄다. 이름이나 더 넓은 출고 약속을 게시하지 않았다.','동행을 원하는 이들은 수레를 같이 기다린다. 확인되지 않은 짐의 출고 약속은 없다.']]
   },
   partial:{
     source:'P227A08M',dispatch:'held-all',receipt:'next-delivery-recheck',flag:'cor144ASideRecalledFailed',other:'cor46A08_1',
     receiptLine:'[곡창 창고] 다음 운송을 맡은 사람이 수령표와 이 표식을 함께 대조하게 됐다.',
     travel:'출고가 멈춘 이유를 접경 마을에 가져간다',
     send:'하역인이 뒤집힌 표식을 내민다. 오늘 창고에서는 아무 짐도 내주지 않는다. 짐은 가져가지 않는다. 접경 마을까지 하루, 거기서 이 사실만 전하는 데 하루가 든다. 빈칸에 다른 사람의 이름을 적어 줄 수도 없다.',
     scene:'P227A08VM',title:'뒤집어 놓은 수령표',
     invite:'접경 마을의 빈 짐자리에 보류 사유를 알린다',
     arrive:'수레에 짐을 싣지 못했다는 소식에 몇 사람이 말없이 고삐를 푼다. 확인하지 못한 표식만 모을 자리를 찾을 수 있다.',
     prose:'두 사람이 빈 짐자리를 가운데 두고 앉아 있었다. 밧줄 한 가닥이 돌 위에 풀려 있었다. “내 표를 맡으면 다음에 꼭 나옵니까?” 한 사람이 물었다. 당신이 고개를 젓자 그는 자기 표를 한 번 뒤집었다. 오늘 확인할 수 있는 건 이 표를 어디에서 받았는지뿐이다.',
     choices:[
      ['pending-anonymous','이름 없이 표식을 남길 접수 자리를 정한다','짐꾼은 빈 판자를 엎어 놓았다. 접수할 표식과 장소만 정했고, 이름이 없는 빈칸은 그대로 뒀다.','다음 운송 전에 일치하지 않는 표식을 받는 자리가 마련됐다. 짐 전부는 출고 보류 중이다.'],
      ['pending-witness','직접 말하겠다는 수령인만 다음 대조에 부른다','직접 나타난 사람 둘은 창고에서 들은 말을 저마다 적었다. 빠진 이름을 남의 짐에 붙이지 않고 당사자에게 맡겼다.','직접 확인을 원하는 사람만 다음 대조에 온다. 맞는 이름과 출고 여부는 아직 확인 전이다.']]
   }
 };
 for(const [kind,r] of Object.entries(routes)){
  const choices=r.choices.map(([decision,text,result])=>({text,auto:true,next:'@resume',result,ok:{flags:{[key+'Decision']:decision}}}));
  choices.push({text:'아무것도 맡지 않고 오늘은 마을로 돌아간다',auto:true,next:'@resume',result:'맡긴 물건도, 확인한 사실도 늘지 않았다. 필요하면 다시 들를 수 있다.'});
  if(EVENT_MAP[r.scene])throw Error('duplicate local receipt scene');
  const ev={id:r.scene,title:r.title,region:'황금 들판 접경 마을',type:'운송 기록의 후속 확인',text:r.prose,choices};EVENT_MAP[ev.id]=ev;EVENTS.push(ev);
 }
 const oldRender=renderGame,oldHold=window.cor227HeroJourneyHolding,go=cor16GoEvent;
 let paused='',inTransit=null;
 const turn=()=>JSON.stringify([state.runId,state.days,state.travel.cor60Node]);
 function route(){
  const s=state,p=s?.flags?.[old],r=p&&Object.hasOwn(routes,p.kind)&&routes[p.kind];
  if(!r||s.route!=='A'||s.cor146?.story!=='A-legacy'||p.phase!=='confirmed'||!p.read||p.dispatch!==r.dispatch||p.receipt!==r.receipt||
    !s.eventsSeen?.includes('P46A08')||!s.eventsSeen.includes(r.source)||!s.flags[r.flag]||s.flags[r.other])return null;
  return {r,kind:p.kind};
 }
 function safe(done=false){
  const s=state,t=s?.travel;
  return screen==='game'&&s?.status==='active'&&(s.event==='V100'||done&&/^[DM]\d+$/.test(s.event))&&!s.pending&&!s.combat&&!s.autoBattle&&!s.queuedRoll&&!cor227Finalizing&&!cor227EndingActive()&&
    !cor227HasOngoingSide()&&!t?.storyNext&&!t?.cor64Deferred&&!s.cor142WorkStage&&!s.cor143Stage;
 }
 function local(){
  const q=route();if(!q||!safe(Boolean(state?.flags?.[key+'Decision']))||paused===turn())return null;const s=state,t=s.travel,c=s.flags[key];
  if(!c&&t.cor60Node===from&&s.days<COR39_PACING.finalChapter&&s.log.some(x=>typeof x==='string'&&x.startsWith(q.r.receiptLine)))return {...q,phase:'send'};
  if(c?.kind!==q.kind||t.cor60Node!==to||!(s.days>=c.arrive&&c.arrive>c.depart)||
    !t.cor60History?.some(e=>e.from===from&&e.to===to&&e.step===c.arrive&&e.steps===c.arrive-c.depart))return null;
  const done=q.r.choices.find(x=>x[0]===s.flags[key+'Decision']);
  if(done&&s.eventsSeen.includes(q.r.scene))return {...q,phase:'done',done};
  if(!s.flags[key+'Decision']&&s.days<COR39_PACING.finalChapter)return {...q,phase:'arrive'};
  return null;
 }
 window.cor227HeroJourneyHolding=()=>Boolean((()=>{const x=local();return x&&(x.phase!=='done'||!state.flags[key+'Readback']);})()||oldHold?.());
 // Stamp inside the tested road engine's own transaction so a second tab never observes an uncommitted itinerary.
 window.corEastReceiptStamp=(origin,destination,day,elapsed)=>{
  const m=inTransit;
  if(m&&m.s===state&&origin===from&&destination===to&&day===m.depart+elapsed&&elapsed>0&&state.travel.cor60Node===to)
    state.flags[key]={kind:m.kind,depart:m.depart,arrive:day};
 };
 function move(){
  if(!requireFresh())return;const q=local();if(q?.phase!=='send')return;
  const before=state,rev=before.revision;inTransit={s:before,kind:q.kind,depart:before.days};
  let moved=false;try{moved=cor61Journey(to);}finally{inTransit=null;}
  if(!moved){if(state===before&&state.revision===rev)delete state.flags[key];return;}
  document.querySelector('#'+id+' h3')?.focus({preventScroll:true});
 }
 function visit(){
  if(!requireFresh())return;const q=local();if(q?.phase!=='arrive')return;
  go(q.r.scene,'local');
 }
 // Do not expose an event through a generic encounter or story invocation.
 cor16GoEvent=function(e,mode){
  if(Object.values(routes).some(x=>x.scene===e))return false;
  return go(e,mode);
 };
 function draw(){
  document.getElementById(id)?.remove();const x=local(),list=document.querySelector('#choice-list');if(!x||!list)return;
  const p=document.createElement('section');p.id=id;p.setAttribute('aria-labelledby',id+'-heading');
  const el=(tag,t,parent=p)=>{const n=document.createElement(tag);n.textContent=t;parent.append(n);return n;};
  const option=(t,f)=>{const b=el('button',t);b.type='button';b.onclick=f;};
  if(x.phase==='done'){
    const details=el('details','');const sum=el('summary','접경 마을의 운송 게시판',details);sum.id=id+'-heading';el('p',x.done[3],details);
    if(!state.flags[key+'Readback']){
      details.open=true;
      option('게시판을 확인하고 오늘의 일을 본다',()=>{
        if(!requireFresh()||local()?.phase!=='done')return;
        const s=state,rev=s.revision;s.flags[key+'Readback']=true;
        if(commit())renderGame();else if(state===s){delete s.flags[key+'Readback'];s.revision=rev;}
      });
    }
  }else{
    el('small',x.phase==='send'?'곡창 소도시 · 접경 마을로 이어지는 길':'황금 들판 접경 마을 · 수레가 떠나기 전');
    const h=el('h3',x.phase==='send'?'창고에서 가져갈 소식':x.r.title);h.id=id+'-heading';h.tabIndex=-1;
    el('p',x.r[x.phase]);if(x.phase==='send')option(x.r.travel+' · 이동 1일',move);else option(x.r.invite+' · 현장 1일',visit);
    option('이 소식은 나중에 전하고 일상을 계속한다',()=>{if(requireFresh()){paused=turn();renderGame();}});
  }
  list.before(p);
 }
 document.addEventListener('corEastWarehouseReceipt',draw);
 renderGame=function(...a){const r=oldRender(...a);draw();return r;};
})();
