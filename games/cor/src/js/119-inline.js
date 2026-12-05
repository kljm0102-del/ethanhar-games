
(()=>{
 const recaps={
  A750:[
   ['장부 대조','물 쓴 시간을 확인했다.','장부의 빈틈은 남았고 근거를 모으기 시작했다.'],
   ['농가 면담','농가 사정을 듣고 물 쓸 순서를 정리했다.','약속은 엇갈렸지만 농가 의견을 모았다.']
  ],
  W15101:[
   ['기록과 증언 확인','낡은 서명과 수리 기록을 연결했다.','종이가 훼손돼 입증은 어려웠다.'],
   ['농가의 말 전달','분배 논의에 참여할 사람이 두 명 늘었다.','작은 농가를 다음 회의에 빼놓지 않겠다는 약속을 받았다.']
  ]
 };
 function recall(id){
  const event=EVENT_MAP[id], heading='['+event.title+'] ';
  const entry=state.log.findLast(line=>line.startsWith(heading));
  if(!entry) return null;
  for(const [i,[name,success,fail]] of recaps[id].entries()){
   const choice=event.choices[i], prefix=heading+choice.text+' — ';
   if(choice.success&&entry.startsWith(prefix+choice.success)) return [name,success];
   if(choice.fail&&entry.startsWith(prefix+choice.fail)) return [name,fail];
  }
  return null;
 }
 const render=renderGame;
 renderGame=function(...args){
  const result=render(...args);
  const game=document.getElementById('screen-game');
  if(game.dataset.corUi02!=='choice'||!['W15101','A751'].includes(state.event)) return result;
  const list=document.getElementById('choice-list');
  if(!list.querySelector('button.choice')) return result;
  const sources=state.event==='A751'?['A750','W15101']:['A750'];
  const records=sources.map(recall).filter(Boolean);
  if(!records.length) return result;
  const card=document.createElement('section'),label=document.createElement('p'),rows=document.createElement('ul');
  card.className='cor-f01-memory';card.setAttribute('aria-label','앞선 선택');label.textContent='앞선 선택';
  for(const [decision,outcome] of records){
   const row=document.createElement('li'),title=document.createElement('b'),detail=document.createElement('span');
   title.textContent=decision;detail.textContent=outcome;
   row.append(title,detail);rows.append(row);
  }
  card.append(label,rows);list.prepend(card);
  return result;
 };
})();
