
/* A village response to actually earned C5 retreat. Independent from the N1 relief relay. */
(()=>{
 'use strict';
 const id='corC5Arrival',key='corC5VillageArrival';
 const paths={
  families:{
   pick:'먼저 온 사람들에게 난롯불 자리를 내준다',
   now:'가족들이 신발도 벗지 못한 채 난롯불 앞에 모인다. 아이 하나가 자리 하나를 비워 둔다. “짐을 나르는 아저씨는 아직 밖에 있잖아요.”',
   next:'장작을 들고 온 짐꾼에게 마지막 자리를 내준다',
   tomorrow:'짐꾼은 마을 어귀에서 장작을 나르다 날이 밝아서야 도착했다. 난로 옆에 남겨 둔 자리에는 어린아이의 장갑이 놓여 있다.',
   result:'짐꾼이 앉고 나서야 아이가 자기 장갑을 가져간다. 다음 사람이 오면 장작을 찾느라 다시 바깥으로 나가지 않아도 된다.',
   hold:['가족들이 몸을 녹이는 중','마지막 짐꾼은 아직 돌아오는 길'],
   due:['가족이 난롯가에서 자리를 지키고 있다','장작을 들고 마지막 짐꾼이 돌아왔다'],
   settled:['난롯가에 장작 칸이 생겼다','짐꾼까지 마을 안에 들어왔다']
  },
  carriers:{
   pick:'마을 어귀에서 마지막 짐꾼을 기다린다',
   now:'당신이 어귀에서 등불을 들자 짐꾼이 마을 안까지 장작을 내려놓는다. 불가에 자리가 생기기 전, 자리가 없던 가족 한 집은 빈 처마 밑에 몸을 피했다.',
   next:'불가에 자리를 내지 못한 가족에게 따로 찾아간다',
   tomorrow:'짐꾼은 나무를 내려놓고 길을 잘못 든 사람이 없는지 보러 간다. 어제 처마에 있던 가족은 마른 담요를 돌돌 말아 다시 갈 채비를 한다.',
   result:'아이의 장갑이 아직 젖어 있다. 당신은 짐꾼이 찾은 따뜻한 방까지 가족을 데려갔다. 아이는 오늘은 신발부터 벗어도 되느냐고 묻는다.',
   hold:['한 가족은 처마에서 기다리는 중','장작과 뒤따라온 짐꾼이 도착했다'],
   due:['처마의 가족이 새로 잘 곳을 찾고 있다','짐꾼이 빈방을 찾고 어귀로 돌아갔다'],
   settled:['가족에게 따뜻한 방을 안내했다','짐꾼은 길에 남은 사람을 확인하러 갔다']
  }
 };
 const oldRender=renderGame;
 let waive='';
 const turn=()=>JSON.stringify([state.runId,state.days,state.event]);
 function ready(){
  const s=state,x=s?.cor172,c=s?.cor192Closing,f=s?.flags,t=s?.travel;
  if(screen!=='game'||s?.status!=='active'||s.route!=='C'||s.cor146?.story!=='C-last-wall'||x?.code!=='C'||!x.completed||x.episodeEnding!=='N2'||
    x.decisions?.[8]!=='retreat'||!f?.cor172C8_retreat||f.cor172C8_fight||f.cor172C8_abandon||
    x.battles?.[9]||s.eventsSeen?.includes('P172C09')||!f.cor42MainCompleted||f.cor42MainEnding!=='COR192_C5_N2'||
    c?.key!=='C-last-wall'||c.source!=='P172C10'||c.ending!=='COR192_C5_N2'||c.ack!==true||t?.cor60Node!=='northvillage'||
    !(s.event==='V100'||/^D\d+$/.test(s.event))||s.pending||s.combat||s.autoBattle||s.queuedRoll||t.storyNext||t.cor64Deferred||
    cor227Finalizing||cor227EndingActive()||cor227HasOngoingSide()||s.cor143Stage||s.cor142WorkStage||waive===turn())return null;
  const p=f[key];if(p&&(!Object.hasOwn(paths,p.order)||!Number.isInteger(p.day)||p.done!==undefined&&!Number.isInteger(p.done)))return null;
  return {p,x};
 }
 function change(choice){
  if(!requireFresh())return;
  const q=ready();if(!q)return;
  const {p}=q,s=state,priorLog=s.log.slice(),rev=s.revision;
  if(!p&&Object.hasOwn(paths,choice)){
   s.flags[key]={order:choice,day:s.days};
   logText('[먼저 들어온 사람들] '+paths[choice].now);
  }else if(p&&!p.done&&choice==='close'&&s.days>p.day){
   s.flags[key]={...p,done:s.days};
   logText('[먼저 들어온 사람들] '+paths[p.order].result);
  }else return;
  if(!commit()){if(state===s){if(p)s.flags[key]=p;else delete s.flags[key];s.log=priorLog;s.revision=rev;}return;}
  renderGame();document.querySelector('#'+id+' h3')?.focus({preventScroll:true});
 }
 function draw(){
  document.getElementById(id)?.remove();const q=ready(),list=document.querySelector('#choice-list');if(!q||!list)return;
  // Keep the fact visible at the point where it matters, not as a permanent interruption.
  const {p,x}=q;
  const el=document.createElement('section');el.id=id;el.setAttribute('aria-labelledby',id+'-heading');
  const make=(tag,txt,parent=el)=>{const e=document.createElement(tag);e.textContent=txt;parent.append(e);return e;};
  const button=(txt,cb)=>{const e=make('button',txt);e.type='button';e.onclick=cb;};const map=(statuses,parent=el)=>{
    const box=make('div','',parent);box.className='cor-c5-arrival-places';box.setAttribute('aria-label','북부 마을 현황');
    ['난롯가','마을 어귀'].forEach((title,i)=>{const n=make('div','',box);n.className='cor-c5-arrival-place';make('strong',title,n);make('span',statuses[i],n);});
  };
  if(p?.done&&state.days>p.done){const detail=make('details','');const h=make('summary','먼저 들어온 사람들 · 북부 마을 소식',detail);h.id=id+'-heading';map(paths[p.order].settled,detail);list.before(el);return;}
  make('small','북부 마을 · 초소를 떠난 사람들');
  const h=make('h3','먼저 들어온 사람들');h.id=id+'-heading';h.tabIndex=-1;
  if(!p){
   const past=x.decisions?.[7]==='cover'?'대열 뒤에서 시간을 벌었던 당신을 보고, 장작을 나르던 사람이 손을 든다.':x.decisions?.[7]==='safe'?'대열을 길까지 이끈 당신에게 누군가 남은 사람의 수를 묻는다.':'먼저 들어온 사람들이 뒤척이며 마을 어귀를 본다.';
   make('p',past+' 피난민 모두가 동시에 마을 안에 들어온 것은 아니다. 날이 저무는데 난롯가를 돌보는 손도, 어귀에서 길을 비추는 손도 모자란다.');
   map(['불을 붙였다. 들어올 자리가 빠듯하다','장작을 나른 짐꾼이 아직 돌아오지 않았다']);
   for(const type of Object.keys(paths))button(paths[type].pick,()=>change(type));
  }else{
   const v=paths[p.order],isLater=state.days>p.day;
   make('p',p.done?v.result:isLater?v.tomorrow:v.now);
   map(p.done?v.settled:isLater?v.due:v.hold);
   if(!p.done&&isLater)button(v.next,()=>change('close'));
   else if(!p.done)make('small','다른 일을 보고 다음 날부터 마을에 돌아오면 이 일을 마저 할 수 있다.');
  }
  button(p?'오늘의 일을 본다':'아직 정하지 않고 오늘의 일을 본다',()=>{
   if(requireFresh()){waive=turn();draw();list.querySelector('button:not([disabled])')?.focus({preventScroll:true});}
  });list.before(el);
 }
 renderGame=function(...a){const r=oldRender(...a);draw();return r;};
})();
