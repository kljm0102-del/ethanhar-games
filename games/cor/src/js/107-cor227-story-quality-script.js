
/* Private continuity and aftermath work. Existing chapters, rewards and ending eligibility are unchanged. */
(()=>{
 'use strict';
 const mainId='cor227-main-guide',waterId='cor227-water-aftercare',key='cor227BHeroAftermath';
 const oldRender=renderGame,oldNext=nextEvent,oldNarrative=cor17NarrativeForEvent,oldFinish=finish,oldConsequences=cor11Consequences;
 const oldHold=window.cor227HeroJourneyHolding;
 let inspectRun=null,ordinaryWaiver=null,seenReceipt=null;
 const records=Object.freeze({
  rescue:{
   title:'대피선이 돌아올 자리',line:'구조선이 이미 태운 사람들을 임시 피난처에 인계할 차례다. 침수된 집부터 재개할 수는 없다.',
   step:'구조선이 돌아올 때 쓸 인계 명단을 맡긴다',state:'shelter-handoff',
   second:'피난처 인계 시간을 확인한다',queued:'인계 명단은 배를 맞을 사람에게 넘어갔다. 남은 침수 구역은 별도로 끝까지 확인해야 한다.',
   receipt:'구조선이 닿은 뒤 피난처에서 명단을 대조한다. 아직 모든 주민이 돌아왔다는 뜻은 아니다.'
  },
  warning:{
   title:'닫아 둔 물길의 경고 교대',line:'수문 조작을 멈춘 뒤 도시별로 경고와 구조를 나눴다. 다시 물길부터 열 일이 아니라, 어느 골목에 누구의 경고가 닿는지 인계할 차례다.',
   step:'닫은 물길의 경고표를 경비조에 맡긴다',state:'warning-watch',
   second:'다음 경고 교대의 담당을 확인한다',queued:'확인되지 않은 골목은 재개 대상에서 빼고 경고조에게 인계했다. 다른 도시의 경고 도착은 아직 확인 전이다.',
   receipt:'교대 경비조가 닫힌 물길을 확인한다. 이 기록은 수문을 열라는 허가가 아니다.',
   ending:'불확실한 조작을 중단하고 도시마다 경고와 구조를 맡겼다. 물은 저지대로 흘렀고 손실이 남았다. 확인하지 못한 설비를 억지로 움직이지는 않았다.'
  },
  'operation-failed':{
   title:'다시 움직이기 전 보조 수문 점검',line:'조작을 시도한 뒤 보조 수문이 밀려나 저지대가 잠겼다. 다음 조작은 파손 구간을 따로 확인한 뒤에만 논의할 수 있다.',
   step:'파손된 보조 수문의 점검을 요청한다',state:'inspection-hold',
   second:'점검 뒤 재개할 조건을 확인한다',queued:'파손된 쪽은 먼저 점검하도록 맡겼다. 기술자가 손상 정도를 확인하기 전까지 재개하지 않는다.',
   receipt:'수위와 보조 수문의 손상을 함께 확인해야 한다. 점검이 끝났거나 침수가 되돌아온 것은 아니다.',
   ending:'순차 조작을 시도했지만 예상보다 빠른 물살이 보조 수문을 밀었다. 하류 경보와 구조를 이어 갔다. 설비 조작은 실패했고 저지대 피해가 남았다.'
  },
  'funding-failed':{
   title:'도착한 자재와 남은 위험',line:'복구 자금을 써서 장비와 인부를 모았지만 시간 안에 수위를 잡지 못했다. 지급한 돈을 돌려받았다는 뜻은 아니다.',
   step:'도착한 자재를 재점검 담당에게 맡긴다',state:'funded-recheck',
   second:'아직 작업할 수 없는 구간을 확인한다',queued:'도착한 자재는 점검 담당에게 인계했다. 수위를 확인할 때까지 위험 구간은 열지 않는다.',
   receipt:'확인되지 않은 구간은 여전히 막혀 있다. 예비 자재가 모든 피해를 없애 주지는 않는다.',
   ending:'자재와 인부를 모아 방류를 시도했지만 수위가 더 빨리 올라왔다. 지출은 남았고 이미 시작된 구조부터 지켰다.'
  }
 });
 const freshTurn=()=>[state.runId,state.days,state.travel?.cor60Node].join('|');
 function safe(){
  return screen==='game'&&state?.status==='active'&&state.flags?.prologueViewed!==false&&!state.pending&&!state.combat&&!state.autoBattle
   &&!state.queuedRoll&&!cor227Finalizing&&!cor227EndingActive()&&!cor227HasOngoingSide()&&!state.cor143Stage;
 }
 function option(parent,text,fn){const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;parent.append(b);return b;}
 function pan(id,title,body){
  const n=document.createElement('section'),h=document.createElement('strong'),p=document.createElement('p');
  n.id=id;n.setAttribute('aria-label',title);h.textContent=title;h.tabIndex=-1;p.textContent=body;n.append(h,p);
  return n;
 }
 function proof(){
  const t=state.travel,d=t?.cor64Deferred,p=d?.pending;
  if(t?.storyNext||!d||!p||!['A210','A212'].includes(d.from)||!state.eventsSeen?.includes(d.from)
     ||p.end||p.sideReturn||!cor225CanResumeMain(p.next))return null;
  const from=EVENT_MAP[d.from],c=from?.choices.find(c=>c.text===p.choice),raw=COR64_CRITICAL_LINKS[d.from];
  const next=p.passed?(c?.nextSuccess||c?.next):(c?.nextFail||c?.next);
  const targetAllowed=p.next===raw||p.next===COR11_GATES[raw];
  if(!c||next!==raw||!targetAllowed||!EVENT_MAP[p.next]||state.eventsSeen.includes(p.next)
   ||cor60EventDestination(p.next,'story')!==d.destination||!COR62_NODES[d.destination])return null;
  if(!state.log?.some(l=>typeof l==='string'&&l.startsWith('['+from.title+'] '+p.choice+' — ')))return null;
  return d;
 }
 function main(){
  const t=state?.travel;
  if(!safe()||state.route!=='A'||state.cor146?.story!=='A-legacy'||!cor225MainStarted()||cor225MainDone()
    ||!t||!['V100'].includes(state.event)&&!/^D\d+$/.test(state.event)||t.storyNext)return null;
  const earned=proof();
  if(!earned&&cor46Seen()!==8)return null;
  return {earned};
 }
 function road(from,to){
  const q=[[from,null]],visited=new Set([from]);
  while(q.length){
   const [n,first]=q.shift();if(n===to)return first;
   for(const v of (COR62_NODES[n]?.neighbors||[])){
    if(visited.has(v)||!cor62Unlocked(v)||!cor61Edge(n,v))continue;
    visited.add(v);q.push([v,first||v]);
   }
  }
  return null;
 }
 function earnedStop(m){
  if(!m?.earned||state.event!=='V100'||state.cor142WorkStage||ordinaryWaiver===freshTurn())return null;
  const here=state.travel.cor60Node,dest=m.earned.destination;
  if(here===dest)return {here,dest,hop:null};
  if(state.days>=COR39_PACING.finalChapter)return null;
  const hop=road(here,dest);return hop?{here,dest,hop}:null;
 }
 function aftercare(){
  const c=state?.flags?.[key],r=c&&Object.hasOwn(records,c.cause)&&records[c.cause];
  if(!r||!c.continued||!safe()||state.route!=='B'||state.event!=='V100'||state.travel?.cor60Node!==COR64_HERO_PLACES.P46B13
   ||state.travel.storyNext||state.travel.cor64Deferred||!state.flags.cor46HeroCompleted||state.flags.cor46HeroEnding!==c.ending
   ||ordinaryWaiver===freshTurn()||c.received&&seenReceipt!==freshTurn())return null;
  return {c,r};
 }
 window.cor227HeroJourneyHolding=()=>Boolean(earnedStop(main())||aftercare()||oldHold?.());
 function ordinary(){
  if(!requireFresh())return;
  ordinaryWaiver=freshTurn();renderGame();
 }
 function actAfter(action){
  if(!requireFresh())return;
  const v=aftercare();if(!v)return;
  const {c,r}=v;
  if(action==='step'&&!c.stage)state.flags[key]={...c,stage:r.state};
  else if(action==='receipt'&&c.stage===r.state&&!c.received){state.flags[key]={...c,received:true};seenReceipt=freshTurn();}
  else return;
  logText('[수로 후일담] '+(action==='step'?r.queued:r.receipt));
  if(commit()){paint();document.querySelector('#'+waterId+' strong')?.focus();}
 }
 function cause(p){
  if(state?.route!=='B'||state.event!=='P46B13'||!p?.end)return null;
  const c=EVENT_MAP.P46B13.choices.find(o=>o.text===p.choice);
  if(!c)return null;
  if(p.end==='H46BSAVE'&&c.auto&&c.ok?.flags?.cor46BOutcome==='save')return 'rescue';
  if(p.end!=='H46BLOSS')return null;
  if(c.auto&&c.endSuccess===p.end&&c.ok?.flags?.cor46BOutcome==='loss')return 'warning';
  if(!p.passed&&p.roll&&c.endFail===p.end)return c.cor119Method==='B'?'funding-failed':'operation-failed';
  return null;
 }
 function stored(){
  const c=state?.flags?.[key];
  return state?.route==='B'&&c&&state.flags?.cor46HeroEnding===c.ending&&Object.hasOwn(records,c.cause)?c:null;
 }
 nextEvent=function(...args){
  const p=state?.pending,from=state?.event;
  const kind=cause(p),continueLife=from==='P46AFTER'&&p?.choice===EVENT_MAP.P46AFTER.choices[1].text?stored():null;
  if(kind||continueLife){
   if(!requireFresh())return;
   if(kind)state.flags[key]={cause:kind,ending:p.end};
   else state.flags[key]={...continueLife,continued:true};
  }
  return oldNext(...args);
 };
 function corrected(text){
  const c=stored(),r=c&&records[c.cause],legacy=c&&ENDINGS[c.ending];
  return r?.ending&&legacy?.story?text.replace(legacy.story,r.ending):text;
 }
 cor17NarrativeForEvent=function(ev){const t=oldNarrative(ev);return ev?.id==='P46AFTER'?corrected(t):t;};
 cor11Consequences=function(...args){return corrected(oldConsequences(...args));};
 finish=function(ending,kind='ending'){
  const c=stored(),r=c&&records[c.cause],base=ENDINGS[ending];
  if(kind!=='ending'||!base||c?.ending!==ending||!r?.ending)return oldFinish(ending,kind);
  // Original storage/archive mechanism stays in charge. This temporary scoped copy changes only its prose.
  ENDINGS[ending]={...base,story:r.ending};
  try{return oldFinish(ending,kind);}finally{ENDINGS[ending]=base;}
 };
 function paint(){
  document.getElementById(mainId)?.remove();document.getElementById(waterId)?.remove();
  const list=document.getElementById('choice-list');if(!list)return;
  const p=state?.pending;
  if(/^P46[ABC]13$/.test(state?.event||'')&&/^(H46[ABC]|H152[ABC])/.test(p?.end||'')){
   const confirm=list.querySelector('button.primary');if(confirm)confirm.textContent='이 사건의 후일담을 본다';
  }
  const m=main();
  if(m){
   const open=inspectRun===state.runId,ready=earnedStop(m),d=m.earned;
   const line=d?'앞서 완료한 장면에서 미뤄 둔 다음 목적지가 남아 있습니다.':
    '본편의 다음 장면을 찾을 수 없습니다. 현재 일상 진행과 본편 완료는 별개입니다.';
   const n=pan(mainId,'본편 이어가기',line);
   if(ready)n.classList.add('cor227-quality-hold');
   if(open){
    const desc=document.createElement('p');desc.textContent=d?
      '저장된 다음 장면: '+EVENT_MAP[d.pending.next].title+' · '+COR62_NODES[d.destination].name:
      '이어질 본편 장면이 저장되어 있지 않습니다. 영웅 여정 9장에는 본편 완료와 그 뒤 서로 다른 경험 두 가지가 필요합니다. 일상만 반복해도 본편 완료로 처리되지 않습니다.';
    n.append(desc);
   }
   option(n,open?'본편 조건 닫기':'이어갈 본편 조건 보기',()=>{
    if(!main())return;
    inspectRun=open?null:state.runId;paint();document.querySelector('#'+mainId+' strong')?.focus();
   });
   if(ready){
    option(n,ready.hop?COR62_NODES[ready.hop].name+' 방향으로 이동한다':'저장된 다음 본편으로 이어간다',()=>{
     if(!requireFresh())return;const validated=earnedStop(main());if(!validated)return;
     if(validated.hop)cor61Journey(validated.hop);else cor16Resume('story');
    });
    option(n,'본편에 들르지 않고 일상을 계속한다',ordinary);
   }
   list.before(n);
  }
  const w=aftercare();
  if(w){
   const {c,r}=w,n=pan(waterId,r.title,c.received?r.receipt:c.stage?r.queued:r.line);
   if(!c.stage)option(n,r.step,()=>actAfter('step'));
   else if(!c.received)option(n,r.second,()=>actAfter('receipt'));
   option(n,'수로 일을 미루고 일상을 계속한다',ordinary);
   list.before(n);
  }
 }
 renderGame=function(...args){const r=oldRender(...args);paint();return r;};
})();
