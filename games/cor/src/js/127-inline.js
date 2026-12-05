
(()=>{
 const previous=renderGame;
 renderGame=function(...args){
  const result=previous.apply(this,args);
  document.getElementById('cor-g14-contract')?.remove();
  if(screen==='game' && state?.event==='B301' && !state.pending &&
     state.cor146?.story==='B-black-sails' && state.travel?.cor223PreviousScene==='P172B01' &&
     state.cor175?.resume==='P172B02'){
   const choice=state.cor172?.decisions?.[1];
   if(choice==='safe' || choice==='cargo'){
    const note=document.createElement('p');
    note.id='cor-g14-contract';
    note.textContent=choice==='safe'?'호송 계약 · 선원의 안전을 우선하기로 했다.':'호송 계약 · 계약금과 화물 인수 조건을 확인했다.';
    document.getElementById('scene-title').before(note);
   }
  }
  return result;
 };
})();
