
(()=>{
 const game=document.getElementById('screen-game');
 const waterScenes=new Set(['A750','W15101','A751']);
 const render=renderGame;
 renderGame=function(...args){
  const value=render(...args);
  const archiveMode=document.body.matches('.office-build,.office-mode,.text-preview');
  if(archiveMode||screen!=='game'||state?.cor146?.story!=='A-water'||!waterScenes.has(state.event)){
   delete game.dataset.corUi02;
   return value;
  }
  const result=document.getElementById('cor223-inline-result');
  game.dataset.corUi02=result?'result':state.queuedRoll?'roll':'choice';
  if(result){
   result.dataset.outcome=state.pending.passed?'made':'miss';
   document.getElementById('btn-reader-focus').closest('.reader-footer').after(result);
  }
  return value;
 };
})();
