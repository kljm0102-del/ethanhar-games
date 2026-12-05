
(()=>{
 'use strict';
 const button=document.getElementById('r23-inspect');
 const grid=document.getElementById('game-grid');
 const status=document.getElementById('r22-placement');
 const boardReturn=document.getElementById('r24-board-return');
 const panel=document.getElementById('rotation-panel');
 const compact=matchMedia('(max-width:520px) and (max-height:720px)');
 let inspecting=false;
 const syncBoardReturn=()=>{boardReturn.hidden=!inspecting||!compact.matches||phase!=='place_path_select'||panel.style.display==='none';};
 compact.addEventListener('change',syncBoardReturn);
 new MutationObserver(syncBoardReturn).observe(panel,{attributes:true,attributeFilter:['style']});
 function showBoard(){
   const banners=['v1108-status-strip','turn-banner'].map(id=>document.getElementById(id));
   const occlusion=Math.max(0,...banners.map(e=>e?.getBoundingClientRect().height||0));
   window.scrollTo({top:window.scrollY+grid.getBoundingClientRect().top-occlusion-8,behavior:'instant'});
 }
 function setMode(value){
   inspecting=value;
   button.setAttribute('aria-pressed',String(value));
   button.textContent=value?'배치로 돌아가기':'배치 미리보기';
   syncBoardReturn();
 }
 window.dttR23PlacementInspect=function(formal){setMode(false);button.hidden=!formal;};
 button.addEventListener('click',()=>{
   if(button.hidden||phase!=='place_path_select')return;
   setMode(!inspecting);
   status.textContent=inspecting?' · 칸을 눌러도 배치하지 않습니다.':' · 배치할 칸을 고르세요.';
   if(inspecting&&compact.matches){showBoard();boardReturn.focus({preventScroll:true});}
 });
 boardReturn.addEventListener('click',()=>{
   if(!inspecting||phase!=='place_path_select')return;
   button.click();
   showBoard();
   grid.setAttribute('tabindex','-1');
   grid.focus({preventScroll:true});
 });
 grid.addEventListener('click',event=>{
   if(!inspecting||button.hidden||phase!=='place_path_select')return;
   const cell=event.target.closest?.('.cell[data-r][data-c]');
   if(!cell||!grid.contains(cell))return;
   event.stopImmediatePropagation();
   event.preventDefault();
   showCubeNetPreview(Number(cell.dataset.r),Number(cell.dataset.c));
 },true);
})();
