
/* COR 0.0.224 — scene-first choice consequences and early-life closure clarity.
   UI/flow correction only. Existing events, numerical rules, story and save keys remain unchanged. */
(()=>{
 'use strict';
 const style=document.createElement('style');
 style.textContent=`
 .cor223-answer {margin:22px 0 8px;padding:17px 18px;border-left:4px solid var(--accent,#b79965);border-radius:0 10px 10px 0;background:rgba(129,125,106,.12)}
 .cor223-answer .cor223-choice {margin:0 0 15px;font-weight:700;line-height:1.65}
 .cor223-answer .cor223-choice-label{display:block;font-size:.77rem;opacity:.7;font-weight:500;margin-bottom:5px}
 .cor223-answer .cor223-result-title{font-weight:750;font-size:1.03rem;margin:0 0 13px}
 .cor223-answer .cor223-result-text{line-height:1.9;white-space:pre-wrap;margin:0 0 12px}
 .cor223-answer .cor223-actual-effects{border-top:1px solid rgba(127,127,127,.24);padding-top:10px;margin-top:15px;font-size:.88rem;opacity:.94}
 .cor223-answer .cor223-actual-effects .outcome{padding:0;border:0;box-shadow:none;background:none}
 .cor223-answer .cor223-actual-effects .chosen-action{display:none}
 .cor223-answer .cor223-actual-effects .roll-details {margin-top:9px}
 #cor223-scene-copy{padding:0 2px 12px;line-height:1.85} #cor223-scene-copy p{margin:0 0 14px;white-space:pre-wrap} #cor223-scene-copy .story-dialogue{padding-left:12px;border-left:2px solid rgba(120,120,120,.3)}
 #cor192-ending .cor192-eyebrow {font-weight:700}
 #cor192-ending .cor223-afterword{padding:12px 0 15px;line-height:1.65;font-size:.93rem;opacity:.87}
 #cor192-ending .cor192-buttons button:not(.secondary){background:#bba075!important;color:#182022!important}
 `;
 document.head.appendChild(style);
 function keepLiving(){
  if(!state?.cor192Closing)return;
  state.cor192Closing.ack=true;
  const old=state.event;
  if(old==='L42AFTER'){
   state.event='V100';state.travel??={};state.travel.storyNext=null;
   state.travel.mode=null;state.travel.activeEvent=null;
  }
  if(!commit())return;
  document.getElementById('cor192-ending')?.remove();
  if(old==='L42AFTER')cor16Hub();else renderGame();
 }
 function fixEarlyClosure(){
  const overlay=document.getElementById('cor192-ending');if(!overlay)return;
  const buttons=overlay.querySelector('.cor192-buttons');if(!buttons||buttons.dataset.cor225Done)return;
  const arr=[...buttons.querySelectorAll('button')];
  let keep=arr.find(b=>(b.textContent||'').includes('이후의 삶도')||(b.textContent||'').includes('삶을 계속한다'));
  const finish=arr.find(b=>b!==keep);
  if(!finish)return;
  if(!keep){
    // Legacy COR193 removed the continuation button completely on A5/C5.
    // The existing v192 continuation semantics are restored without altering the episode outcome.
    keep=document.createElement('button');keep.type='button';keep.onclick=keepLiving;
    buttons.prepend(keep);
  }
  keep.textContent='이 이야기를 마치고, 삶을 계속한다';keep.classList.remove('secondary');
  finish.textContent='여기서 생애를 끝낸다';finish.classList.add('secondary');
  if(buttons.firstElementChild!==keep)buttons.prepend(keep);
  if(!buttons.dataset.cor223){
   const note=document.createElement('p');note.className='cor223-afterword';
   note.textContent='여기까지가 이번 이야기의 결말입니다. 이 캐릭터의 생애 자체는 계속될 수 있습니다. 생애 종료는 별도로 선택할 때만 확정됩니다.';
   buttons.before(note);buttons.dataset.cor223='yes';
  }
 }
 // A free encounter must not quietly teleport a character between unrelated settings.
 const COR223_REACTIONS={
  A750:{yes:'책상 위에 놓인 장부만으로는 물이 흐르지 않는다. 사람들은 표시된 순서를 손가락으로 짚어 가며, 다음에 실제 물길을 확인할 자리를 정했다.',no:'답이 적혀 있어야 할 칸은 여전히 비어 있었다. 그러나 섣불리 옛 권리나 현재의 사정을 지우지는 않았다. 다음에는 직접 확인할 것이 남았다.'},
  A770:{yes:'창고 앞에서 기다리던 사람들은 당장 나눌 몫과 봄까지 남겨야 할 씨앗이 서로 다른 문제라는 것을 알아차렸다. 누군가 자루를 옮기기 전에 배분표를 다시 들여다봤다.',no:'문을 열어 달라는 사람들과 씨앗을 지키려는 사람들은 한동안 자리를 떠나지 않았다. 숫자가 틀렸다는 사실 자체는 밝혀졌으니, 지금 필요한 것은 성급한 배급이 아니라 재확인이었다.'},
  A790:{yes:'목동은 울타리 끝을 다시 살폈다. 눈앞의 흔적만으로 누군가를 탓하지 않고, 밤을 지킬 방법을 찾을 여지가 생겼다.',no:'어둠이 내려오자 울타리 너머가 다시 조용해졌다. 원인을 알지 못하는 일과 위험이 사라졌다는 말은 달랐다. 내일 확인해야 할 자리가 남았다.'},
  B760:{yes:'통행을 기다리는 사람들은 서로 앞서 나가겠다고 다투다가도, 수문을 잘못 열면 모두가 물길에 갇힌다는 말을 들었다. 판단의 근거를 한 장씩 맞출 시간이 생겼다.',no:'선주와 하류 주민의 불만은 그대로였다. 원인을 확인하지 못한 채 수문을 움직이는 것은 다른 사고를 불러올 수 있었다. 사람들은 누가 먼저 점검할지 물었다.'},
  B780:{yes:'두 장부를 겹쳐 놓자 서로 다른 시각에 기록된 줄이 드러났다. 선주와 창고 측의 말이 곧바로 일치한 것은 아니지만, 무엇부터 따져야 할지는 분명해졌다.',no:'도장 두 개가 찍혀 있다는 이유만으로 어느 쪽을 믿을 수는 없었다. 임금을 기다리는 일꾼들의 질문도 그대로 남았다. 다음 확인에는 당사자들의 증언이 필요했다.'},
  B800:{yes:'젖은 악보 위에 다시 순서를 적는 사람이 생겼다. 공연은 아직 열리지 않았지만, 서로의 기대를 확인하자 다시 맞춰 볼 수 있는 부분이 보였다.',no:'악단원은 젖은 악보를 들고 한숨을 쉬었다. 관객 앞에서 연주하는 일보다 당장 악보와 무대를 안전하게 복구하는 일이 먼저일지도 몰랐다.'},
  C710:{yes:'책상 위의 납품표에 표시가 하나둘 늘었다. 산길을 건너는 마차는 장부의 숫자가 아니라 사람이 끌고 가야 한다는 말이 다시 나왔다.',no:'눈 덮인 길에서는 하루의 착오가 사람의 식량을 늦출 수 있었다. 누군가 출발을 재촉했지만, 바로잡지 않은 숫자를 그대로 넘길 수도 없었다.'},
  C720:{yes:'기다리는 사람들의 이름이 적혔다. 약품을 똑같이 나누는 것보다 누가 당장 돌봄을 필요로 하는지 확인하는 과정이 더 어려웠다.',no:'낯선 병에 손이 멈췄다. 확신 없는 처방은 도움이 아니라 피해가 될 수 있었다. 물과 담요를 건네는 사람 옆에서 다시 도움을 구했다.'},
  C730:{yes:'귀환자는 서류를 넘기는 손을 끝까지 바라봤다. 확인된 사실만 전달되자, 말하고 싶지 않은 과거를 모두 설명하지 않아도 다음 절차를 밟을 수 있었다.',no:'배급소의 줄은 길었고 담당자의 질문은 짧지 않았다. 귀환자가 어디까지 말할지는 여전히 그가 정해야 하는 일이었다.'},
  'P172A01':{yes:'풍차 위에서는 바람이 지나갔지만 아래쪽에서는 움직이는 소리가 끊이지 않았다. 이 일은 사람을 먼저 지킬지, 시설을 얼마나 위험에 노출할지를 계속 묻게 될 것이다.',no:''},
  'P172B01':{yes:'잔잔해 보이는 수면 아래에도 암초가 남아 있었다. 계약서의 한 줄과 선원 한 사람의 안전이 나중에 같은 문제로 돌아올 수 있었다.',no:''},
  'P172C01':{yes:'목책 밖에서 바람이 불 때마다 안쪽 사람들은 불빛을 확인했다. 초소에는 피난민도 수비병도 있었지만, 아직 누구도 이 밤이 어떻게 끝날지 알지 못했다.',no:''}
 };
 const oldHub=cor16Hub;
 cor16Hub=function(...args){
  if(state?.event && state.event!=='V100'){
    const tr=cor16Travel();tr.cor223PreviousScene=state.event;
  }
  return oldHub(...args);
 };
 const oldWander=cor16Wander;
 cor16Wander=function(type){
  if(!state||state.event!=='V100'||state.pending)return oldWander(type);
  const tr=cor16Travel(),prev=EVENT_MAP[tr.cor223PreviousScene],place=cor16Where();
  const background=(String(prev?.region||'')+' '+String(prev?.title||'')+' '+String(prev?.text||'').slice(0,100));
  const water=/배|선착|갑판|항만|수로|운하|선원|하구|수문|물길/.test(background);
  const north=state.route==='C';
  const mapping={
    capital:['D204','D206','D213','D202'],village:['D202','D204','D206','D209','D213'],
    woods:['D205','D207','D208','D210','D211','D214'],road:['D201','D203','D206','D209','D212']
  };
  const chosenPool=water?['D203','D204','D206','D212']:
    north?(['D201','D207','D210','D211','D213']):mapping[place.id]||mapping.road;
  let id;
  const enemyChance=type==='explore'?[0,8,32,48][place.risk]:0;
  if(enemyChance>0&&draw(100)<=enemyChance)id=cor18RandomEnemy(place);
  else{
    let pool=chosenPool.filter(x=>(tr.counts?.[x]||0)<3);
    if(!pool.length){for(const x of chosenPool)tr.counts[x]=0;pool=chosenPool;}
    id=pool[draw(pool.length)-1];
  }
  if((!id||!EVENT_MAP[id])&&cor225LateDaily())id=chosenPool[draw(chosenPool.length)-1];
  if(!id||!EVENT_MAP[id])return oldWander(type);
  tr.counts[id]=(tr.counts[id]||0)+1;
  if(COR11_DAILY_IDS.includes(id)){
    tr.cor102RecentDaily??=[];tr.cor102RecentDaily=[...tr.cor102RecentDaily.filter(x=>x!==id),id].slice(-3);
  }
  // The bridge signals an actual change in scene without claiming instant travel or an invented event.
  const lead=water?'앞선 물길의 일이 일단락됐다. 선착장을 떠나 짧게 걸음을 옮긴 뒤, 다른 사람들의 하루와 마주쳤다.':
   north?'앞선 사건을 마친 뒤에도 북부의 찬 공기는 쉽게 가시지 않았다. 길을 이어 가던 중 새로운 일이 눈에 들어왔다.':
   '앞선 사건이 일단락된 뒤 길을 옮겼다. 이번에는 다른 사람이 겪는 작은 일이 눈에 들어왔다.';
  cor16GoEvent(id,'free');
  if(state?.event===id){tr.lastPassage={forEvent:id,text:lead};commit();renderGame();}
 };
 const oldTypeStory=typeStory;
 typeStory=function(content,key){
  // The prose remains the current scene even during a pending decision.
  if(state?.pending&&screen==='game'&&EVENT_MAP[state.event])content=cor17NarrativeForEvent(EVENT_MAP[state.event]);
  return oldTypeStory(content,key);
 };
 const previousRender=renderGame;
 renderGame=function(...args){
  document.getElementById('cor223-inline-result')?.remove();
  document.getElementById('cor223-scene-copy')?.remove();
  const priorStory=document.getElementById('story');if(priorStory)priorStory.hidden=false;
  const val=previousRender(...args);fixEarlyClosure();
  if(!state?.pending||state.autoBattle||state.flags?.prologueViewed===false||screen!=='game')return val;
  const ev=EVENT_MAP[state.event];const story=document.getElementById('story');
  const out=document.getElementById('outcome-wrap');if(!ev||!story||!out)return val;
  if(storyTimer!==null){clearTimeout(storyTimer);storyTimer=null;}
  // This is the original scene, already read before the choice. Reveal it instantly.
  story.classList.add('instant-reveal');story.dataset.complete='yes';
  story.querySelectorAll('.ink-fragment').forEach(x=>x.classList.add('ink-visible'));
  document.getElementById('skip-story')?.classList.add('hide');
  document.getElementById('screen-game')?.classList.remove('reading-in-progress');
  const reading=document.getElementById('reading-status');if(reading)reading.textContent='이 장면의 선택 결과';
  const p=state.pending;const box=document.createElement('section');box.className='cor223-answer';box.id='cor223-inline-result';
  const chosen=document.createElement('p');chosen.className='cor223-choice';
  const small=document.createElement('span');small.className='cor223-choice-label';small.textContent='당신이 선택한 행동';
  chosen.append(small,document.createTextNode(p.choice||'행동'));
  const title=document.createElement('h3');title.className='cor223-result-title';
  title.textContent=p.combatResult?({victory:'전투에서 살아남았다',death:'전투에서 패배했다',retreat:'교전을 끝내고 물러났다'}[p.combatResult]||'전투의 결과'):
   p.roll?(p.passed?'시도가 결실을 맺었다':'뜻대로 되지는 않았다'):'그 선택 뒤에 일어난 일';
  box.append(chosen,title);
  for(const paragraph of String(p.result||'').split(/\n\s*\n/g).filter(Boolean)){
   const q=document.createElement('p');q.className='cor223-result-text';q.textContent=paragraph;box.append(q);
  }
  const extra=COR223_REACTIONS[ev.id]?.[p.passed?'yes':'no'];
  if(extra && String(p.result||'').length<175){
    const q=document.createElement('p');q.className='cor223-result-text cor223-reaction';q.textContent=extra;box.append(q);
  }
  if(out.children.length){
    const impacts=document.createElement('div');impacts.className='cor223-actual-effects';
    const label=document.createElement('p');label.textContent='이번 선택으로 실제 달라진 것';impacts.append(label);
    while(out.firstChild)impacts.appendChild(out.firstChild);
    const oldHeader=impacts.querySelector('.outcome > b');if(oldHeader)oldHeader.remove();
    box.append(impacts);
  }
  // The dice renderer may asynchronously replace #story on the colored build.
  // Put a stable, noninteractive copy of the current scene beside the result.
  const scene=document.createElement('div');scene.id='cor223-scene-copy';scene.className='cor223-scene-copy';
  for(const item of storyParts(cor17NarrativeForEvent(ev))){
    const q=document.createElement('p');q.className=item.dialogue?'story-dialogue':'story-narration';q.textContent=item.text;scene.appendChild(q);
  }
  story.hidden=true;story.insertAdjacentElement('afterend',scene);scene.insertAdjacentElement('afterend',box);
  const next=document.querySelector('#choice-list > button.primary');
  if(next){next.textContent=p.end?'이 선택으로 생애가 마무리된다 · 확인':'이 결과를 안고 다음 장면으로';}
  // Keep the selected action and its result in the same scene, not a replacement result page.
  if(!box.dataset.cor223Shown){box.dataset.cor223Shown='1';requestAnimationFrame(()=>{if(box.isConnected)box.scrollIntoView({behavior:'instant',block:'nearest'});});}
  return val;
 };
 window.__COR223_QA__=()=>({version:VERSION,event:state?.event||null,pending:!!state?.pending,
  inline:!!document.getElementById('cor223-inline-result'),scenePreserved:!!document.querySelector('#story .story-narration'),
  prematureFinishPrimary:!!document.querySelector('#cor192-ending .cor192-buttons button:first-child.secondary'),audit:audit()});
})();

