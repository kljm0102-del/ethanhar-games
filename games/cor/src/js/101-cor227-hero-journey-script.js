
/* Offer the existing itinerary only. A voluntary view pauses automatic mediation; it never writes the save. */
(()=>{
 'use strict';
 const previous=renderGame, id='cor227-hero-journey';
 let viewing=null;
 function itinerary(){
  if(screen!=='game'||state?.event!=='V100'||!cor46Eligible()||state.pending||state.combat||state.autoBattle||
     state.queuedRoll||cor227Finalizing||cor227EndingActive()||cor227HasOngoingSide()||
     state.cor143Stage||state.travel?.storyNext||state.travel?.cor64Deferred||
     (state.cor142WorkStage&&state.cor142WorkStage.step!=='choose')||state.days>=COR39_PACING.lastTurn)return null;
  const n=cor46Seen();
  if(n>=13||(n===8&&!state.flags?.cor42MainCompleted))return null;
  if((n===4||n===8)&&(state.cor46?.gates?.[n]==null||cor46OtherSeen()-state.cor46.gates[n]<2))return null;
  const scene='P46'+state.route+String(n+1).padStart(2,'0');
  const target=cor64DestinationInfo(scene,'free');
  const here=state.travel?.cor60Node;
  return target&&COR62_NODES[here]?{scene,target,here}:null;
 }
 function nextStop(from,to){
  if(state.days>=COR39_PACING.finalChapter)return null;
  const seen=new Set([from]),queue=[[from,null]];
  while(queue.length){
   const [here,first]=queue.shift();
   if(here===to)return first;
   for(const v of COR62_NODES[here].neighbors){
    if(seen.has(v)||!cor62Unlocked(v)||!cor61Edge(here,v))continue;
    seen.add(v);queue.push([v,first||v]);
   }
  }
  return null;
 }
 // At this one existing road junction, let people and places carry the lead.
 const roadKey='cor227RoadContact20', roadScene='P61ROAD', clerkScene='P61A00';
 const contact=()=>state.flags?.[roadKey]||{};
 function roadPart(j){
  if(!j||j.scene!=='P46A05'||state.status!=='active')return null;
  const c=contact();
  if(j.here==='eastvillage'&&state.days<COR39_PACING.finalChapter&&cor61Edge(j.here,'easttown')){
   if(!c.wagon)return 'wagon';
   if(!c.rumor)return 'rumor';
   return 'departure';
  }
  if(j.here==='easttown'&&c.wagon)return 'arrival';
  return null;
 }
 function roadAction(expected,action){
  if(!requireFresh())return;
  const j=itinerary();
  if(roadPart(j)!==expected)return;
  const c=contact();
  const saveChange=(change)=>{
   const keyboardArea=document.getElementById(id)?.contains(document.activeElement);
   state.flags[roadKey]={...c,...change};
   if(commit()){update();if(keyboardArea)document.getElementById(id)?.querySelector('strong')?.focus();}
  };
  if(action==='help'){
   delete state.cor142WorkStage; // this explicit action replaces only an unaccepted choose-stage work offer
   state.flags[roadKey]={...c,wagon:'help'};
   state.travel.cor61HazardText='접경 마을을 나서는 곡물길. 수레 한 대가 돌부리에 걸려 길을 막았다. 짐꾼들이 내려 바퀴 둘레를 살핀다.';
   cor16GoEvent(roadScene,'local');
  }else if(action==='pass')saveChange({wagon:'pass'});
  else if(action==='ask'||action==='leave')saveChange({rumor:action});
  else if(action==='travel'){
   viewing=state.runId;
   if(state.cor142WorkStage&&!cor142WorkBack())return;
   cor61Journey('easttown');
  }else if(action==='clerk'){
   if(c.rumor!=='ask'||state.flags.cor61_A_carry||state.flags.cor61_A_done)return;
   delete state.cor142WorkStage;
   state.flags[roadKey]={...c,rumor:'spoke'};
   cor16GoEvent(clerkScene,'local');
  }else if(action==='dismiss'){
   if(c.rumor==='ask')saveChange({rumor:'dismissed'});
  }else if(action==='hero'){
   viewing=state.runId;
   runExplicit(j.scene,false);
  }
 }
 function roadPane(pane,part){
  const c=contact();
  const title=document.createElement('strong'), p=document.createElement('p');
  const add=(name,action)=>pane.append(tap(name,()=>roadAction(part,action)));
  pane.setAttribute('aria-label','곡물길에서');
  title.tabIndex=-1;pane.append(title,p);
  if(part==='wagon'){
   title.textContent='곡물길을 막은 수레';
   p.textContent='수레바퀴가 돌부리에 걸렸다. 뒤따르던 짐꾼 하나가 당신 쪽을 돌아본다.';
   add('수레 곁으로 간다','help');
   add('일행이 해결하도록 두고 지나친다','pass');
  }else if(part==='rumor'){
   title.textContent='짐꾼이 흘린 말';
   p.textContent='“곡창 서기가 남쪽 수문으로 보낼 기록을 들고 있대요. 사람을 구하고 있다던데.”';
   add('어느 서기인지 묻는다','ask');
   add('묻지 않고 떠난다','leave');
  }else if(part==='departure'){
   title.textContent='다시 열린 곡물길';
   p.textContent=c.rumor==='ask'?'“소도시 곡창에 가면 서기가 있어요.” 짐꾼은 그 말만 남기고 수레 쪽으로 돌아간다.':'수레가 옆으로 비켜나고 소도시로 가는 길이 열렸다.';
   add('곡창 소도시로 간다 · 1행보','travel');
  }else{
   const clue=c.rumor==='ask'&&!state.flags.cor61_A_carry&&!state.flags.cor61_A_done;
   title.textContent=clue?'곡창 문 앞의 서기':'곡창 소도시 장터';
   p.textContent=clue?'곡창 문 앞, 서기가 봉인한 서류를 품에 끼고 있다. 짐꾼이 말했던 사람인 듯하다.':'장터 쪽에서 당신이 찾던 후원인을 만날 수 있다.';
   if(clue){
    add('곡창 서기에게 말을 건다','clerk');
    add('서기에게 말을 걸지 않는다','dismiss');
   }
   add('장터에서 후원인을 찾아본다','hero');
  }
 }
 // The proved east-road gap: permit a deliberate, safe V100 stop for A07/A08 only.
 // Never create a stop if the existing itinerary is ineligible or offers no usable road.
 let waivedJunction=null;
 function junction(j){
  if(!j||state.cor142WorkStage||state.flags?.prologueViewed===false)return null;
  if(j.scene!=='P46A07'&&j.scene!=='P46A08')return null;
  if(!['eastroad','eastvillage','easttown'].includes(j.here))return null;
  if(j.here!==j.target.id&&!nextStop(j.here,j.target.id))return null;
  return [state.runId,state.days,j.here,j.scene].join('|');
 }
 function heldJunction(j){const mark=junction(j);return Boolean(mark&&mark!==waivedJunction);}
 function continueOrdinary(){
  if(!requireFresh())return;
  const mark=junction(itinerary());
  if(!mark||mark===waivedJunction)return;
  waivedJunction=mark;viewing=null;
  renderGame(); // The original automatic dispatcher chooses the usual encounter.
 }
 window.cor227HeroJourneyHolding=()=>{const j=itinerary();return Boolean(roadPart(j)||heldJunction(j)||(viewing===state?.runId&&j));};
 function tap(text,fn){
  const b=document.createElement('button');b.type='button';b.textContent=text;b.addEventListener('click',fn);return b;
 }
 function runExplicit(expected,travel){
  if(viewing!==state?.runId||!requireFresh())return;
  const j=itinerary();
  if(!j||j.scene!==expected)return;
  const hop=travel?nextStop(j.here,j.target.id):null;
  if(travel?(!hop||j.here===j.target.id):j.here!==j.target.id)return;
  // A displayed ordinary work offer is optional; explicitly leaving dismisses it using its existing action.
  if(state.cor142WorkStage&&!cor142WorkBack())return;
  if(travel)cor61Journey(hop);
  else cor16GoEvent(j.scene,'free');
 }
 function update(){
  document.getElementById(id)?.remove();
  const j=itinerary();
  if(!j){viewing=null;return;}
  const list=document.getElementById('choice-list');if(!list)return;
  const pane=document.createElement('section');pane.id=id;pane.setAttribute('aria-label','다음 여정');
  const part=roadPart(j);
  if(part){roadPane(pane,part);list.before(pane);return;}
  const hold=heldJunction(j);
  pane.classList.toggle('cor227-held-junction',hold);
  if(viewing!==state.runId){
   const open=tap('다음 여정 보기',()=>{
    if(!itinerary())return;
    viewing=state.runId;update();document.getElementById(id+'-detail')?.focus();
   });
   open.setAttribute('aria-expanded','false');pane.append(open);
  }else{
   const heading=document.createElement('strong');heading.id=id+'-detail';heading.tabIndex=-1;heading.textContent=j.target.title;
   const place=document.createElement('p');place.textContent='이어지는 곳: '+j.target.name;
   pane.append(heading,place);
   if(j.here===j.target.id)pane.append(tap('이 여정으로 들어간다',()=>runExplicit(j.scene,false)));
   else{
    const hop=nextStop(j.here,j.target.id);
    if(hop){
     const road=cor61Edge(j.here,hop);
     pane.append(tap(COR62_NODES[hop].name+' 이동 · '+road.steps+'행보',()=>runExplicit(j.scene,true)));
    }
   }
   pane.append(tap('닫기',()=>{
    viewing=null;renderGame();document.getElementById(id)?.querySelector('button')?.focus();
   }));
  }
  if(hold)pane.append(tap('일상을 계속한다',continueOrdinary));
  list.before(pane);
 }
 renderGame=function(...args){const value=previous(...args);update();return value;};
})();
