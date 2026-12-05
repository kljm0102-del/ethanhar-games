
(()=>{
 const screen=document.getElementById('game-screen'),layout=screen.closest('.main-layout');
 const stage=screen.querySelector('.dtt-stage'),wrapper=stage.querySelector('.board-wrapper');
 const header=document.getElementById('turn-banner'),desktop=matchMedia('(min-width:930px)');
 let frame=0;
 function fit(){
   frame=0;
   if(!desktop.matches||!screen.classList.contains('active'))return;
   const end=document.documentElement.clientHeight-12;
   const stageRect=stage.getBoundingClientRect(),boardRect=wrapper.getBoundingClientRect();
   const remaining=rect=>end-(rect.top+window.scrollY);
   const set=(name,n)=>{
     const value=Math.floor(n)+'px';
     if(layout.style.getPropertyValue(name)!==value)layout.style.setProperty(name,value);
   };
   set('--ui06-stage-space',remaining(stageRect));
   set('--ui06-board-space',remaining(boardRect)-(stageRect.bottom-boardRect.bottom));
   set('--ui06-book-space',Math.max(250,remaining(header.getBoundingClientRect())));
 }
 function queue(){if(!frame)frame=requestAnimationFrame(fit)}
 const sizes=new ResizeObserver(queue);
 for(const el of [layout,stage,header,stage.querySelector('.dtt-stage-caption'),document.getElementById('ui05-inspection')])sizes.observe(el);
 new MutationObserver(queue).observe(screen,{attributes:true,attributeFilter:['class']});
 desktop.addEventListener('change',queue);window.addEventListener('resize',queue);
 queue();
})();
