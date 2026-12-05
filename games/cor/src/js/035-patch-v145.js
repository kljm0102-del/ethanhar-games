
/* COR v0.0.145 — Shared near-death rescue for camp, modest safe wage work.
 * Canon remains EH34; both additions are COR game-only rules.
 * Preserve all pre-existing choices and combat engine. */
const COR142_WORK_PAY=Object.freeze({success:4,failure:1,noDice:1});
const COR142_WORK_ROLES=Object.freeze([
 {id:'carry',name:'짐수레 상하차를 돕는다',stat:'strength',label:'수레와 상자 운반',success:'짐수레를 무사히 정리하고 정해진 품삯을 받았다.',fail:'짐을 옮기는 속도가 더뎌 작은 수고비만 받았다.'},
 {id:'mend',name:'옷감과 생활용품을 수선한다',stat:'agility',label:'기본 수선',success:'망가진 물건을 손질해 맡긴 사람의 수고를 덜었다.',fail:'수선이 끝나지 않아 준비를 도운 몫만 받았다.'},
 {id:'records',name:'물품 수량과 기록을 대조한다',stat:'knowledge',label:'장부 정리',success:'수량 차이를 찾아 기록을 가지런히 바로잡았다.',fail:'기록 일부를 다시 확인해야 해 기초 정리 품삯만 받았다.'},
 {id:'customers',name:'길손과 손님을 안내한다',stat:'speech',label:'시장 안내',success:'손님과 짐꾼의 요청을 순서대로 연결해 일을 마쳤다.',fail:'일이 서툴렀지만 안내를 거든 만큼 수고비를 받았다.'},
 {id:'watch',name:'마을 공동시설의 야간 당번을 돕는다',stat:'will',label:'야간 당번',success:'공동시설을 지키는 당번 일을 차분히 마쳤다.',fail:'당번 교대가 꼬였지만 지킨 시간만큼 수고비를 받았다.'}
]);
// Same survival resources and costs as regular wilderness combat; dying elsewhere retains its existing rules.
const cor142PriorCheckDeath=checkDeath;
checkDeath=function(){
 const camp=state?.flags?.cor129LastCamp;
 const isFatalCamp=!!(state?.status==='active' && state.hp<=0 && state.event==='V100' && !state.pending && !state.combat && camp && camp.day===state.days && camp.roll===-1 && camp.after===0 && !camp.cor142Handled);
 if(!isFatalCamp)return cor142PriorCheckDeath();
 camp.cor142Handled=true;
 const left=cor137Rescues();
 if(left<=0){
  logText('[야영 객사] 상처를 돌보지 못한 채 야외에서 몸이 더 나빠졌다. 살아날 기회는 이미 남아 있지 않았다.');
  return cor142PriorCheckDeath();
 }
 const prevGold=state.gold;
 const loss=Math.min(60,Math.floor(prevGold*.2));
 state.cor137Rescues=left-1;
 state.gold=Math.max(0,prevGold-loss);
 state.hp=Math.max(1,Math.min(state.maxHp,Math.ceil(state.maxHp*.3)));
 state.flags.cor137EscapedDeaths=(state.flags.cor137EscapedDeaths||0)+1;
 state.flags.cor142CampRescues=(state.flags.cor142CampRescues||0)+1;
 camp.cor142CollapsedHp=0;
 camp.after=state.hp;
 camp.cor142Rescued=true;
 camp.cor142RescueCost=loss;
 const story='야영 중 정신을 잃었다가 한참 뒤 가까스로 눈을 떴다. 깊은 상처와 잃어버린 금화가 남았다. 빈사 생환 '+left+' → '+state.cor137Rescues+'회, 금화 '+loss+'G 손실, 체력 '+state.hp+'HP로 복귀.';
 logText('[야영 빈사 생환] '+story);
 state.flags.cor142LastCampRescue={day:state.days,place:camp.place,used:1,before:left,after:state.cor137Rescues,goldLost:loss,hpRestored:state.hp};
 if(!commit())return true;
 renderGame();
 return true;
};
const cor142PreviousHub=cor16RenderHub;
cor16RenderHub=function(list){
 cor142PreviousHub(list);
 if(!state || state.event!=='V100')return;
 const loc=cor16Where();
 if(['capital','village'].includes(loc.id) && state.days<Math.min(COR39_PACING.roamingCloses,COR39_PACING.lastTurn)){
  const b=document.createElement('button');b.className='choice cor16-hub-choice cor142-work';
  b.innerHTML='<b>마을에서 하루 품일을 한다</b><span>안전한 소액 생업 · 하루 경과 · 직접 주사위 여부 선택 · 성공 4G, 미달/생략 1G</span>';
  b.onclick=cor142WorkOpen;
  const first=[...list.querySelectorAll('button.cor16-hub-choice')].find(x=>x.textContent.includes('마을에서 작은 일을 찾아본다'));
  if(first)first.before(b);else list.appendChild(b);
 }
 const explore=[...list.querySelectorAll('button')].find(b=>(b.textContent||'').includes('길과 숲을 탐험한다'));
 if(explore && ['road','woods'].includes(loc.id) && state.hp<=3){
  const remaining=cor137Rescues();
  const detail=explore.querySelector('span');
  if(state.hp===1){
   const consequence=remaining>0?'HP 0이 되면 빈사 생환 기회 1회가 소모됩니다.':'생환 기회가 없어 HP 0이 되면 객사합니다.';
   if(detail)detail.textContent+=' · [치명적 야영 위험] 야영에서 -1HP가 나올 수 있습니다. '+consequence;
   const notice=document.createElement('p');notice.className='cor22-small cor145-camp-warning';
   notice.textContent='현재 HP 1 · 남은 생환 '+remaining+'회. 야영 -1HP 발생 시 '+consequence+' 회복·귀환·다른 행동도 선택할 수 있습니다.';
   explore.before(notice);
  }else if(detail){
   detail.textContent+=' · [야영 위험] 무작위 야영에서 체력이 1 감소할 수 있습니다.';
  }
 }
 const last=state.flags?.cor142LastCampRescue;
 if(last?.day===state.days){
  const n=document.createElement('div');n.className='muted-box cor142-rescue-note';
  n.textContent='[야영 생환] 체력 '+last.hpRestored+'HP, 생환 기회 '+last.before+'→'+last.after+'회, 금화 '+last.goldLost+'G 손실.';
  list.prepend(n);
 }
};
function cor142WorkOpen(){
 if(!requireFresh()||!state||state.pending||state.combat||state.event!=='V100'||!['capital','village'].includes(cor16Where().id)||state.days>=Math.min(COR39_PACING.roamingCloses,COR39_PACING.lastTurn))return false;
 state.cor142WorkStage={step:'choose'};
 if(!commit())return false;
 renderGame();return true;
}
function cor142WorkBack(){
 if(!requireFresh()||!state?.cor142WorkStage)return false;
 delete state.cor142WorkStage;
 if(!commit())return false;
 renderGame();return true;
}
function cor142WorkChoose(id){
 if(!requireFresh()||!state?.cor142WorkStage||!COR142_WORK_ROLES.some(r=>r.id===id))return false;
 state.cor142WorkStage={step:'roll',id};
 if(!commit())return false;
 renderGame();return true;
}
function cor142WorkFinish(useDice){
 if(!requireFresh()||!state?.cor142WorkStage||state.cor142WorkStage.step!=='roll'||state.event!=='V100'||!['capital','village'].includes(cor16Where().id)||state.days>=Math.min(COR39_PACING.roamingCloses,COR39_PACING.lastTurn))return false;
 const role=COR142_WORK_ROLES.find(x=>x.id===state.cor142WorkStage.id);
 if(!role)return false;
 const before=eventSnapshot();
 const result=useDice?rollStat(role.stat,2,role.name):null;
 const success=!!result?.success;
 const pay=useDice?(success?COR142_WORK_PAY.success:COR142_WORK_PAY.failure):COR142_WORK_PAY.noDice;
 state.gold+=pay;state.days++;
 state.flags??={};state.flags.cor142WorkDays=(state.flags.cor142WorkDays||0)+1;
 state.flags.cor142WorkEarnings=(state.flags.cor142WorkEarnings||0)+pay;
 state.flags.cor142LastWork={day:state.days,task:role.name,pay,rolled:!!useDice,success};
 const narrative=useDice?(success?role.success:role.fail):'주사위를 굴리지 않고 부담 없는 보조 업무만 하여 작은 품삯을 받았다.';
 logText('[마을 품일] '+role.label+' — '+narrative+' '+pay+'G 획득, 하루 경과.');
 delete state.cor142WorkStage;
 state.pending={choice:'마을 품일 · '+role.name,passed:!useDice||success,result:narrative+' 품삯 '+pay+'G를 받았다. (안전한 일거리 · 하루 경과)',roll:result,next:'V100',cor142WorkCompleted:true,changes:eventChanges(before)};
 // A job returns to the current location without adding a second day.
 if(state.days>=COR39_PACING.lastTurn){cor39Finale();return true;}
 if(!commit())return false;
 renderGame();return true;
}
function cor142WorkRender(){
 if(!state)return;
 const list=$('choice-list');if(!list)return;
 if(state.event!=='V100')return;
 if(state.days>=Math.min(COR39_PACING.roamingCloses,COR39_PACING.lastTurn) || !['capital','village'].includes(cor16Where().id))for(const b of list.querySelectorAll('button.cor142-work'))b.remove();
 if(!state.cor142WorkStage || state.pending)return;
 list.replaceChildren();
 const stage=state.cor142WorkStage;
 const heading=document.createElement('div');heading.className='muted-box';heading.innerHTML='<b>오늘의 마을 품일</b><p>안전한 생업이지만 하루를 소모합니다. 직접 굴려 성공하면 4G, 판정 실패나 주사위 생략은 1G입니다. 전투 토벌에 비해 소액 보수입니다.</p>';
 list.appendChild(heading);
 const btn=(title,note,click)=>{const el=document.createElement('button');el.className='choice';el.innerHTML='<b>'+escapeHTML(title)+'</b><span>'+escapeHTML(note||'')+'</span>';el.onclick=click;list.appendChild(el);};
 if(stage.step==='choose'){
  for(const role of COR142_WORK_ROLES)btn(role.name,LABEL[role.stat]+' 능력치로 성공 판정',()=>cor142WorkChoose(role.id));
 }else{
  const role=COR142_WORK_ROLES.find(x=>x.id===stage.id);
  if(role){
   const chance=randChance(role.stat,2,role.name);
   btn('🎲 D4 + D6 직접 굴리기','성공 확률 약 '+chance.pct+'% · 성공 4G / 실패 1G',()=>cor142WorkFinish(true));
   btn('주사위를 굴리지 않고 기본 일만 한다','확정 1G · 하루 소모 · 다치지 않음',()=>cor142WorkFinish(false));
  }
 }
 btn('품일 취소','하루·금화·생환 기회 소모 없음',cor142WorkBack);
}
const cor142PreviousNextEvent=nextEvent;
nextEvent=function(){
 if(state?.pending?.cor142WorkCompleted){
  if(!requireFresh())return;
  state.pending=null;state.event='V100';state.combat=null;
  if(!commit())return;renderGame();return;
 }
 return cor142PreviousNextEvent();
};
const cor142PreviousRenderGame=renderGame;
renderGame=function(){cor142PreviousRenderGame();cor142WorkRender();};
window.__COR142_QA__=()=>({version:VERSION,rescues:state?cor137Rescues():null,workDays:state?.flags?.cor142WorkDays||0,workGold:state?.flags?.cor142WorkEarnings||0,lastCamp:state?.flags?.cor129LastCamp||null,workStages:state?.cor142WorkStage||null,events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length,audit:audit()});

