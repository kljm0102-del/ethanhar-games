
/* Control all in-game entrances, including first generation of the ending and continue after reload. */
(()=>{
 const prior=renderGame;
 renderGame=function(...args){
  if(cor227Finalizing){
   if(cor227EndingActive()){showScreen('game',false);cor227RenderOutcome();}
   return;
  }
  if(cor227EndingActive()){
   if(state.flags?.prologueViewed===false)return prior(...args);
   showScreen('game',false);
   cor227RenderOutcome();
   return;
  }
  cor227Hide();
  return prior(...args);
 };
 const head=document.querySelector('#screen-title .hero .tiny');
 if(head)head.textContent='v0.0.227 · 개발 후보';
 window.__COR227_QA__=()=>({stage:cor227EndingActive()?cor227Phase():null,finalizing:cor227Finalizing,side:state?cor227ParkSide():null,errors:audit()});
})();

