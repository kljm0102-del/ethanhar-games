
(()=>{
 const render=renderGame;
 renderGame=function(...args){
  const result=render(...args);
  if(state?.cor146?.story!=='A-water'||state.pending||state.queuedRoll) return result;
  const event=state.event;
  if(event!=='A750'&&event!=='A751') return result;
  const list=document.getElementById('choice-list');
  const titles=[...list.querySelectorAll('button.choice>b')];
  const title=text=>titles.find(node=>node.textContent===text);
  if(event==='A750'){
   const record=title('과거 장부와 현재 이용 실태를 나란히 적는다');
   const visit=title('농가를 직접 찾아 물 사용 시간을 묻는다');
   if(!record||!visit) return result;
   record.textContent='장부와 지금 물 쓰는 방식을 대조한다';
   visit.textContent='농가를 찾아 물 쓰는 시간을 묻는다';
   record.parentElement.classList.add('cor-ui01-opening');
   visit.parentElement.classList.add('cor-ui01-opening');
   const question=document.createElement('p');
   question.className='cor-ui01-question';
   question.textContent='올해 물을 나눌 근거는 어디서 찾을까요?';
   list.prepend(question);
  }else if(state.flags.cor147WaterRecord){
   const action=title('장부와 현재 수위 기록을 대조해 누수 구간부터 함께 정한다');
   if(!action) return result;
   const note=document.createElement('span');
   note.className='cor-ui01-memory';
   note.textContent='앞선 장부 대조로 열린 선택';
   action.after(note);
  }
  return result;
 };
})();
