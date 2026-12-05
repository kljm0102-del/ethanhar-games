
(()=>{
 const journal='[data-side="journal"]', choices='#choice-list button.choice';
 let departure, opening, previousTab;
 const bookmark=()=>({y:scrollY,focus:document.activeElement,run:state?.runId,event:state?.event});
 const current=mark=>mark && mark.run===state?.runId && mark.event===state?.event;
 function restore(){
  const mark=opening;
  opening=departure=null;
  if(!current(mark))return;
  if(mark.focus?.isConnected && mark.focus.getClientRects().length)mark.focus.focus({preventScroll:true});
  window.scrollTo({top:mark.y,behavior:'instant'});
 }
 document.addEventListener('pointerdown',e=>{
  if(e.target.closest('#btn-open-side'))opening=bookmark();
  else if(e.target.closest(journal) && !document.body.classList.contains('mobile-sheet-open'))departure=bookmark();
  else if(!e.target.closest('#side-panel,#side-scrim'))departure=null;
 },true);
 document.addEventListener('keydown',e=>{
  if(e.key==='Tab' && document.activeElement.matches(choices))departure=bookmark();
  if(e.key==='Escape' && current(opening) && sideTab==='journal'){
   if(!document.body.classList.contains('mobile-sheet-open')){
    if(!document.activeElement.closest('#side-panel'))return;
    sideTab=previousTab||'gear';renderSide();
   }else closeMobileSide();
   restore();
  }
 },true);
 document.addEventListener('click',e=>{
  if(e.target.closest('#btn-open-side')){
   if(!current(opening))opening=current(departure)?departure:bookmark();
  }else if(e.target.closest(journal)){
   if(!document.body.classList.contains('mobile-sheet-open'))opening=current(departure)?departure:bookmark();
   if(sideTab!=='journal')previousTab=sideTab;
  }
 },true);
 document.addEventListener('click',e=>{
  if(e.target.closest('#btn-close-side,#side-scrim')){
   if(sideTab==='journal')restore();
   else opening=departure=null;
  }
 });
})();
