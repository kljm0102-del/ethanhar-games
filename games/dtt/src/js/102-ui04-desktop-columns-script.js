
(()=>{
  const screen=document.getElementById('game-screen');
  const rail=screen.querySelector('.dtt-rail'),banner=document.getElementById('turn-banner');
  const stage=screen.querySelector('.dtt-stage'),caption=stage.querySelector('.dtt-stage-caption');
  const book=screen.querySelector('.record-book');
  const desktop=matchMedia('(min-width:930px)');
  // The board and its legend determine the dock height, including on narrow desktop layouts.
  function alignDock(){
    if(!desktop.matches||!screen.classList.contains('active'))return;
    const height=caption.getBoundingClientRect().bottom-banner.getBoundingClientRect().top+1;
    if(height>0)book.style.setProperty('--ui04-record-height',height+'px');
  }
  const sizes=new ResizeObserver(alignDock);
  for(const el of [stage,caption,banner])sizes.observe(el);
  let lastPhase;
  function controlsPhase(){
    if(!desktop.matches||!screen.classList.contains('active'))return;
    const key=[window.__v11086TurnSerial,window.v215State?.stage].join('/');
    if(key!==lastPhase){
      lastPhase=key;
      rail.scrollTop=0;
    }
  }
  function active(){
    if(desktop.matches)rail.tabIndex=0;
    else rail.removeAttribute('tabindex');
    if(!screen.classList.contains('active'))lastPhase=undefined;
    controlsPhase();
    alignDock();
  }
  desktop.addEventListener('change',active);
  new MutationObserver(active).observe(screen,{attributes:true,attributeFilter:['class']});
  new MutationObserver(controlsPhase).observe(banner,{subtree:true,childList:true,characterData:true});
  active();
})();
