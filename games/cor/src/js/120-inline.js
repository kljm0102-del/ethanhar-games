
(()=>{
 const game=document.getElementById('screen-game');
 const render=renderGame;
 renderGame=function(...args){
  const result=render(...args);
  if(game.dataset.corUi02!=='choice'||state.event!=='A751'){
   delete game.dataset.corF02;
   return result;
  }
  game.dataset.corF02='choices';
  const list=document.getElementById('choice-list');
  const heading=list.querySelector('.cor-f01-memory p');
  if(heading) heading.textContent='이 제방까지 이어진 기록';
  const proof=list.querySelector('button.choice>.cor-ui01-memory');
  if(proof&&state.flags.cor147WaterRecord){
   const button=proof.parentElement;
   const title=button.querySelector('b');
   if(title?.textContent==='장부와 현재 수위 기록을 대조해 누수 구간부터 함께 정한다'){
    title.textContent='누수 구간부터 함께 정한다';
    proof.textContent='앞서 대조한 장부와 현재 수위를 비교';
    button.classList.add('cor-f02-open');
   }
  }
  return result;
 };
})();
