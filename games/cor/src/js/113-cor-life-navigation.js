
/* View-only anchors. No scenario button is clicked, no selection text or game record is written. */
(()=>{
 'use strict';
 const by=x=>document.getElementById(x),game=by('screen-game'),old=renderGame;
 let routeNav,note,entries,sub,open=false,lastTurn=null,timer=null;
 const knows=state=>new Set(state.eventsSeen||[]);
 const lines=()=>(state.log||[]).filter(l=>typeof l==='string');
 const lastLine=(title,choice)=>{
  const start='['+title+'] ';
  return lines().filter(l=>l.startsWith(start)&&(!choice||l.startsWith(start+choice+' — '))).at(-1);
 };
 const fromLine=(line)=>line?.slice(line.indexOf('] ')+2);
 function verified(){
  const f=state.flags||{},seen=knows(state);
  if(state.route==='A'&&f.corEastPersonalWitness){
   const t=f.corEastPersonalWitness;
   const cases={'confirmed-helper':['counter-order','P227A08WE','수레 뒤에서 온 사람','동부 곡물 교역로 · 짐꾼이 본 순서'],
    'pending-witness':['tag-origin','P227A08WM','종이를 돌려받으러 온 사람','동부 곡물 교역로 · 수령인이 말한 표의 출처']};
   const x=Object.hasOwn(cases,t.choice)&&cases[t.choice];
   if(x&&f.corEastPersonalWitnessResult===x[0]&&seen.has(x[1])){
    const p=lastLine(x[2]);if(p)return {place:x[3],text:fromLine(p)};
   }
  }
  if(state.route==='C'&&state.cor192Closing?.ack===true&&state.cor146?.story==='C-last-wall'&&seen.has('P172C10')){
   const trial=state.cor172?.episodeEnding;
   if(trial==='T'&&f.corC5ReserveShared&&f.corC5VolunteerAccount){
    const p=lastLine(EVENT_MAP.P172C10.title,'돌아온 짐꾼과 안전하게 지나온 길목을 대조한다');
    if(p)return {place:'북부 초소 · 짐꾼과 대조한 길목',text:fromLine(p)};
   }
   if(trial==='N1'&&f.corC5VillageRelay?.done){
    const c=f.corC5VillageRelay;const title=c.branch==='care'?'문턱에서 끊긴 들것 자국':c.branch==='wall'?'한쪽 어깨로 메는 등불':null;
    const p=title&&lastLine(title);if(p)return {place:'북부 마을 · '+title,text:fromLine(p)};
   }
   if(trial==='N2'&&f.corC5VillageArrival?.done){
    const p=lastLine('먼저 들어온 사람들');if(p)return {place:'북부 마을 · 피난 뒤에 남은 일',text:fromLine(p)};
   }
  }
  return null;
 }
 const visible=e=>Boolean(e&&e.isConnected&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'&&!e.disabled);
 function within(el){
   if(!el)return null;
   return [...el.querySelectorAll('button')].find(visible)||null;
 }
 function task(){
  const roll=by('btn-roll');
  if(visible(roll))return {el:roll,label:'주사위로'};
  if(state.pending){
   const outcome=by('cor223-inline-result')||by('outcome-wrap');if(visible(outcome)&&outcome.textContent.trim())return {el:outcome,label:state.pending.roll?'판정 결과로':'선택 결과로'};
  }
  const skip=by('skip-story');
  if(game.classList.contains('reading-in-progress')&&visible(skip))return {el:skip,label:'읽기로'};
  const candidates=['corEastWitness','corEastReceipt','corC5Arrival','corC5relay','cor227-a08-response','cor227-water-aftercare','cor227-main-guide'].map(by);
  for(const c of candidates){const b=within(c);if(b)return {el:b,label:'할 일로'};}
  const b=within(by('choice-list'));
  return b?{el:b,label:'선택으로'}:null;
 }
 function jump(el){
  if(!el)return;const off=matchMedia('(max-width:720px)').matches?routeNav.getBoundingClientRect().height+(document.body.classList.contains('reader-focus-mode')?0:by('mobile-game-bar').getBoundingClientRect().height)+12:18;
  const y=el.getBoundingClientRect().top+window.scrollY-off;
  window.scrollTo({top:Math.max(0,y),behavior:'instant'});
  const borrowed=!el.matches('button,a,input,[tabindex]');if(borrowed)el.setAttribute('tabindex','-1');
  el.focus({preventScroll:true});if(borrowed)el.addEventListener('blur',()=>el.removeAttribute('tabindex'),{once:true});
 }
 const elt=(tag,txt)=>{const e=document.createElement(tag);e.textContent=txt;return e;};
 function write(){
  const today=state.days,where=COR62_NODES[state.travel?.cor60Node]?.name;sub.textContent=where?today+'일째 · '+where:today+'일째';
  const v=verified();entries.replaceChildren();
  if(v){
   const item=elt('li',''),name=elt('strong',v.place);item.append(name,elt('p',v.text));entries.append(item);
  }
  const other=lines().filter(x=>/^\[[^\]]+\] .* — /.test(x)&&!/^\[(숙련|마을 품일|경험|여정|자동 전투|다이스|성장)\]/.test(x)).at(-1);
  if(other){
   const t=fromLine(other);
   if(t!==v?.text){const li=elt('li',''),name=elt('strong','마지막에 남긴 선택');li.append(name,elt('p',t));entries.append(li);}
  }
  if(!entries.childElementCount)entries.append(elt('li','아직 이곳에 남긴 선택 기록은 없습니다.'));
 }
 function ensure(){
  if(routeNav)return;
  routeNav=elt('nav','');routeNav.id='corLifeNav';routeNav.setAttribute('aria-label','현재 장면 안에서 이동');
  note=elt('section','');note.id='corLifeNote';note.hidden=true;note.setAttribute('aria-labelledby','corLifeNoteTitle');
  const head=elt('h3','지나온 일');head.id='corLifeNoteTitle';head.tabIndex=-1;sub=elt('small','');entries=elt('ul','');
  const hide=elt('button','기록 닫기');hide.type='button';hide.onclick=()=>{open=false;note.hidden=true;by('corLifeRemember').setAttribute('aria-expanded','false');by('corLifeRemember').focus();};
  note.append(head,sub,entries,hide);
  const b=(id,label,fn)=>{const n=elt('button',label);n.id=id;n.type='button';n.onclick=fn;routeNav.append(n);return n;};
  b('corLifeRead','본문으로',()=>{jump(by('scene-title'));});
  b('corLifeTask','선택으로',()=>{jump(task()?.el);});
  const memo=b('corLifeRemember','지나온 일',()=>{open=!open;note.hidden=!open;memo.setAttribute('aria-expanded',String(open));if(open){write();jump(head);}});
  memo.setAttribute('aria-controls',note.id);memo.setAttribute('aria-expanded','false');
  const a=by('mobile-game-bar');a.after(routeNav,note);
  if(typeof ResizeObserver==='function')new ResizeObserver(()=>{routeNav.style.setProperty('--cor-life-top',(a.getBoundingClientRect().height+5)+'px');}).observe(a);
 }
 function sync(){
  ensure();
  const ok=screen==='game'&&state?.status==='active'&&!cor227EndingActive()&&!cor227Finalizing;
  routeNav.hidden=!ok;if(!ok){note.hidden=true;return;}
  const key=[state.runId,state.event,state.days].join('|');if(lastTurn!==key){lastTurn=key;open=false;}
  note.hidden=!open;by('corLifeRemember').setAttribute('aria-expanded',String(open));if(open)write();
  const target=task(),b=by('corLifeTask');b.textContent=target?.label||'할 일로';b.disabled=!target;
 }
 renderGame=function(...a){const out=old(...a);sync();clearTimeout(timer);timer=setTimeout(sync,150);return out;};
 // Reading animations finish without running a full game render.
 if(typeof MutationObserver==='function')new MutationObserver(()=>{if(routeNav&&!routeNav.hidden&&state?.status==='active'){const q=task(),b=by('corLifeTask');if(b.textContent!==(q?.label||'할 일로'))b.textContent=q?.label||'할 일로';if(b.disabled!==!q)b.disabled=!q;}})
  .observe(game,{subtree:true,attributes:true,attributeFilter:['class','disabled']});
})();
