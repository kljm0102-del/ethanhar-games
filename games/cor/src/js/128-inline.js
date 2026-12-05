
(()=>{
 const render=renderGame;
 renderGame=function(...args){
  const result=render.apply(this,args);
  document.querySelector('#scene-canvas')?.parentElement.classList.toggle('cor-g15-pier',screen==='game' && state?.event==='P172B01' && state.cor146?.story==='B-black-sails');
  return result;
 };
})();
