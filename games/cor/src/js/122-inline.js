
(()=>{
 const game=document.getElementById('screen-game');
 const labels=new Map([
  ['초소의 배급을 우선하고 적은 이익을 받아들인다',['초소 보급을 우선한다','마을 상인의 높은 값은 포기']],
  ['추가 계약을 따내되 대체 수송을 마련한다',['마을 상인의 추가 계약을 추진한다','초소 보급은 다른 수송편을 마련']]
 ]);
 const render=renderGame;
 renderGame=function(...args){
  const value=render(...args);
  if(screen!=='game'||state?.event!=='C711'||state.cor146?.story!=='C-trade'||document.body.matches('.office-build,.office-mode,.text-preview')){
   delete game.dataset.corF04;
   return value;
  }
  game.dataset.corF04='trade';
  if(state.pending){
   const line=document.querySelector('#cor223-inline-result .cor223-choice'),target=labels.get(state.pending.choice);
   if(target&&line?.lastChild?.nodeType===Node.TEXT_NODE) line.lastChild.textContent=target[0];
   return value;
  }
  for(const title of document.querySelectorAll('#choice-list button.choice>b')){
   const target=labels.get(title.textContent);
   if(!target) continue;
   title.textContent=target[0];
   const detail=document.createElement('span');
   detail.className='cor-f04-action';detail.textContent=target[1];title.after(detail);
  }
  return value;
 };
})();
