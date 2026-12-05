
/* Private local fiction. No global calendar, map, main story or existing quest changes. */
(()=>{
 'use strict';
 const key='cor227FerryPilot20',start='cor227FerryStart20',scene='P227FERRY20',box='cor227-ferry-pilot';
 const ford='crossford',market='southtown';
 const data={
  id:scene,title:'종이 울리지 않은 밤',region:'내륙 낮은 돌나루',type:'나루에서 만난 일',
  text:'해가 지면 나루지기가 종을 두 번 쳤다. 첫소리는 마지막 배가 떠난다는 뜻이었고, 두 번째는 모두 건너왔다는 뜻이었다. 오늘은 첫소리도 나지 않았다.\n\n건너편에 매인 마지막 배 곁으로 등불 셋이 모였다. 밧줄이 비틀려 나루지기 혼자서는 배를 밀 수 없었다. 이쪽에도 물가에 매 둔 빈 배 한 척이 있었다. 짐꾼이 배를 내보낼 밧줄을 잡았다가, 물살을 보고 멈췄다.\n\n“사람하고 짐을 한꺼번에 태우진 못해요. 빈 배를 보내려면 무엇부터 건널지 정해야 해요.” 늙은 나루지기의 목소리가 물 위로 짧게 건너왔다.',
  choices:[
   {text:'빈 배를 돌려보내 사람부터 건너오게 한다',auto:true,next:'@resume',
    ok:{flags:{[key]:{choice:'ferry',people:'returned',cargo:'far-bank'}}},
    result:'빈 배가 먼저 나루지기 손에 닿았다. 돌아오는 배에는 등불을 들었던 사람들만 탔다. 두 번째 불빛이 강 한가운데서 흔들릴 때마다 이쪽 사람들이 밧줄을 당겼다. 마지막 사람이 뭍을 밟고 나서야 짐꾼이 종을 두 번 쳤다. 오늘 밤 나룻배는 더 뜨지 않는다. 곡물 자루는 건너편 처마에 그대로 남았다.'},
   {text:'상류로 올라가 건널 곳을 찾는다',auto:true,next:'@resume',
    ok:{flags:{[key]:{choice:'scout',people:'waiting',cargo:'far-bank'}}},
    result:'상류에서 물이 얕은 곳을 찾았다. 낮이라면 디딤돌을 따라 농가에서 쓰는 둑길까지 돌아갈 수 있다. 지금은 발밑이 보이지 않아 누구도 건너지 않았다. 당신은 돌아오는 길에 갈대 세 대를 돌무더기 옆에 꽂았다. 나루지기는 새벽에 표지를 다시 확인하겠다고 건너편에 소리쳤다.'},
   {text:'나루의 일을 맡지 않고 떠난다',auto:true,next:'@resume',
    ok:{flags:{[key]:{choice:'leave',people:'unresolved',cargo:'far-bank'}}},
    result:'당신이 등불에서 물러서자 짐꾼은 더 부르지 않았다. 대신 뒤에 선 두 사람에게 나루를 지킬 차례를 정하자고 했다. 강은 여전히 어두웠고 사람들은 그들끼리 다음 일을 정했다.'}
  ]
 };
 if(EVENT_MAP[scene])throw Error('duplicate private ferry scene');
 EVENTS.push(data);EVENT_MAP[scene]=data;
 const priorRender=renderGame, priorHold=window.cor227HeroJourneyHolding, baseEdge=cor61Edge;
 // Scoped to the explicit ford action, including the existing engine's travel log and cost calculation.
 let fordTravel=false,skip=null;
 const altEdge=Object.freeze({a:ford,b:market,steps:1,danger:9,name:'상류의 얕은 여울',guide:'갈대 표지 옆 디딤돌을 밟아 둑길로 돌아간다.'});
 cor61Edge=function(a,b){return fordTravel&&a===ford&&b===market?altEdge:baseEdge(a,b);};
 const mark=()=>state.runId+'|'+(state.travel?.cor60History?.at(-1)?.step??'')+'|'+state.travel?.cor60Node;
 function available(){
  return screen==='game'&&state?.status==='active'&&state.route&&state.event==='V100'&&state.flags?.prologueViewed!==false&&
   !state.pending&&!state.combat&&!state.autoBattle&&!state.queuedRoll&&!cor227Finalizing&&!cor227EndingActive()&&
   !cor227HasOngoingSide()&&!state.cor143Stage&&!state.travel?.storyNext&&!state.travel?.cor64Deferred&&
   (!state.cor142WorkStage||state.cor142WorkStage.step==='choose')&&
   state.days+2<COR39_PACING.lastTurn&&state.days<COR39_PACING.finalChapter;
 }
 const record=()=>state.flags?.[key];
 const nextDay=()=>Number.isInteger(state.flags?.[start])&&state.days>state.flags[start];
 function returned(){
  const since=state.flags?.[start],history=state.travel?.cor60History||[];
  if(!Number.isInteger(since))return false;
  const left=history.findIndex(t=>t.from===ford&&t.to!==ford&&t.step>since);
  return left>=0&&history.slice(left+1).some(t=>t.to===ford&&t.from!==ford&&t.step>history[left].step);
 }
 function phase(){
  if(!available()||skip===mark())return null;
  const at=state.travel?.cor60Node, r=record();
  if(at===market){
   if(!baseEdge(market,ford))return null;
   if(!r||r.choice==='leave'&&!r.responseRead)return 'approach';
  }
  if(at!==ford||!baseEdge(ford,market))return null;
  if(!r)return 'enter';
  if(r.choice==='ferry')return 'ferry';
  if(r.choice==='scout')return nextDay()?'low-water':'first-light';
  if(r.choice==='leave')return r.responseRead?'locals-read':returned()?'locals':'depart';
  return null;
 }
 function settled(){
  const r=record();
  return r?.choice==='leave'&&!r.localResponse&&returned()
   ?{...r,people:'returned-next-day',cargo:'kept-ashore',localResponse:'kept-ashore'}:r;
 }
 function watchReturn(journey){
  return function(...args){
   const run=state?.runId, from=state?.travel?.cor60Node;
   const ok=journey.apply(this,args);
   if(ok&&run===state?.runId&&from!==ford&&state.travel?.cor60Node===ford){
    const outcome=settled();
    if(outcome!==record()){
     // Locals act independently; dialogue only reveals this outcome.
     state.flags[key]=outcome;
     if(commit()&&state.event==='V100')paint();
    }
   }
   return ok;
  };
 }
 cor61Journey=watchReturn(cor61Journey);
 cor60Move=watchReturn(cor60Move);
 window.cor227HeroJourneyHolding=()=>Boolean(phase()||priorHold?.());
 function saveChange(fn){
  fn();
  const focus=document.getElementById(box)?.contains(document.activeElement);
  if(commit()){paint();if(focus)document.getElementById(box)?.querySelector('strong')?.focus();}
 }
 function action(expected,which){
  if(!requireFresh()||phase()!==expected)return;
  if(which==='enter'){
   delete state.cor142WorkStage;
   state.flags[start]=state.days+1;
   cor16GoEvent(scene,'local');return;
  }
  if(which==='stay'){
   skip=mark();renderGame();return;
  }
  if(which==='wait'){
   if(!nextDay())saveChange(()=>{state.days++;logText('[나루] 여울은 날이 밝은 뒤에 살펴보기로 했다.');});return;
  }
  if(which==='ask'){
   const outcome=settled();
   if(outcome?.localResponse&&returned())saveChange(()=>{state.flags[key]={...outcome,responseRead:true};logText('[나루] 마을 사람들이 새벽에 승객을 건너게 했고, 짐은 마른 곳에 옮겨 놓았다고 들었다.');});return;
  }
  if(which==='approach'||which==='ordinary'||which==='ford'){
   if(state.cor142WorkStage&&!cor142WorkBack())return;
   const dest=which==='approach'?ford:market;
   fordTravel=which==='ford';
   try{cor61Journey(dest);}finally{fordTravel=false;}
  }
 }
 function paint(){
  document.getElementById(box)?.remove();
  const part=phase(), list=document.getElementById('choice-list');
  if(!part||!list)return;
  const pane=document.createElement('section'),heading=document.createElement('strong'),p=document.createElement('p');
  pane.id=box;pane.setAttribute('aria-label','돌나루에서');heading.tabIndex=-1;
  pane.append(heading,p);
  const add=(label,which)=>{
   const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>action(part,which);pane.append(b);
  };
  if(part==='approach'){
   heading.textContent='수문 장터의 길목';
   p.textContent=record()?'돌나루에서 헤어진 사람들이 그 뒤에 어떻게 지냈는지 알아볼 수 있다.':'가판이 문을 닫는다. 저녁에 돌아올 사공을 기다리던 짐꾼이 돌나루 쪽을 바라본다.';
   add('돌나루로 간다 · 2행보','approach');add('수문 장터에 남는다','stay');
  }else{
   if(part==='enter'){
    heading.textContent='종이 들려오지 않는 나루';
    p.textContent='나루에 닿자 날이 어두워졌다. 마지막 배가 돌아올 무렵인데, 건너편 등불이 한곳에 멈춰 있다.';
    add('나루의 등불 쪽으로 간다','enter');
   }else if(part==='ferry'){
    heading.textContent='돌아온 사람들';
    p.textContent='사람들이 마른 겉옷을 나눠 입는다. 짐은 아직 건너편 처마 아래에 있다.';
   }else if(part==='first-light'){
    heading.textContent='어둠 속에 남겨 둔 표지';
    p.textContent='날이 밝아야 디딤돌이 보인다. 오늘은 여울로 건너지 않는다.';
    add('날이 밝을 때까지 기다린다 · 1일','wait');
   }else if(part==='low-water'){
    heading.textContent='갈대 표지가 보이는 아침';
    p.textContent='표지 아래로 디딤돌이 드러났다. 물이 낮을 때는 걸어서 장터 쪽 둑길로 갈 수 있다. 수레는 이 길을 지날 수 없다.';
    add('상류 여울로 건넌다 · 1행보','ford');
   }else if(part==='locals'){
    heading.textContent='다시 찾은 돌나루';
    p.textContent='그날의 짐꾼이 나루에 새 밧줄을 걸고 있다. 당신을 알아보고 손을 들어 인사한다.';
    add('돌아온 뒤의 일을 묻는다','ask');
   }else if(part==='locals-read'){
    heading.textContent='남아서 해결한 사람들';
    p.textContent='마을 사람들이 나루 양쪽에서 등불을 들어 올렸다. 건너편 사람들은 그곳 농가에서 밤을 보내고 이튿날 이쪽 나루로 건너왔다. 그날 짐은 마른 곳에 옮겨 두었다고 했다.';
   }else{
    heading.textContent='마을 사람들이 남은 나루';
    p.textContent='등불을 든 사람들이 나루에서 각자의 자리를 찾는다. 더 묻지 않고 장터로 돌아갈 수 있다.';
   }
   add('수문 장터로 돌아간다 · 2행보','ordinary');
   add('나루에 남는다','stay');
  }
  (document.getElementById('cor227-hero-journey')||list).before(pane);
 }
 renderGame=function(...args){const result=priorRender(...args);paint();return result;};
})();
