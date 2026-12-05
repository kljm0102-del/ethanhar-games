
(()=>{
 const game=document.getElementById('screen-game'),list=document.getElementById('choice-list');
 const narrow=matchMedia('(max-width:630px)');
 function measure(){
  if(game.dataset.corF03) game.style.setProperty('--cor-f03-continue',list.offsetHeight+'px');
 }
 function layout(){
  if(narrow.matches&&screen==='game'&&state?.event==='W15101'&&game.dataset.corUi02==='result'&&list.querySelector(':scope>button.primary')){
   game.dataset.corF03='continue';
   measure();
  }else{
   delete game.dataset.corF03;
   game.style.removeProperty('--cor-f03-continue');
  }
 }
 new ResizeObserver(measure).observe(list);
 narrow.addEventListener('change',layout);
 const render=renderGame;
 renderGame=function(...args){
  const result=render(...args);
  layout();
  return result;
 };
})();
