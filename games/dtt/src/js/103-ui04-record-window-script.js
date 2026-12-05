
(()=>{
 'use strict';
 const screen=document.getElementById('game-screen'),grid=document.getElementById('game-grid');
 const book=screen.querySelector('.record-book'),head=book.querySelector('.record-head');
 const log=document.getElementById('game-log'),latest=head.querySelector('button');
 const desktop=matchMedia('(min-width:930px)');
 function button(parent,cls,label,description){
   const el=document.createElement('button');el.type='button';el.className=cls;el.textContent=label;
   el.title=description;el.setAttribute('aria-label',description);parent.append(el);return el;
 }
 latest.title='최신 기록으로 이동';latest.setAttribute('aria-label',latest.title);
 latest.textContent='최신 ↓';
 const pop=button(head,'log-pop','분리','전투 기록을 화면 안에 띄우기');
 const fold=button(head,'log-fold','접기','전투 기록 접기');
 const launch=button(book,'log-launch','전투 기록','전투 기록 열기');
 const grip=button(book,'log-grip','','크기 조절 · 끌거나 방향키 사용');
 for(const el of [fold,launch])el.setAttribute('aria-controls',log.id);
 log.tabIndex=0;log.setAttribute('aria-label','전투 기록 내용');
 let mode,previous='dock',savedReading=null,geometry=null,origin=null,lastCell=null;
 function reading(){
   if(!log.clientHeight)return savedReading;
   const top=log.getBoundingClientRect().top;
   const row=latest.hidden?null:[...log.children].find(el=>!el.matches('.record-turn')&&el.getBoundingClientRect().bottom>top+2);
   return {follow:latest.hidden,row,offset:row?row.getBoundingClientRect().top-top:0,scroll:log.scrollTop};
 }
 function restore(s){
   if(!s||s.follow){latest.click();return}
   log.scrollTop=s.row?.parentElement===log ?
     log.scrollTop+s.row.getBoundingClientRect().top-log.getBoundingClientRect().top-s.offset : s.scroll;
 }
 function fit(g){
   const pad=6,watch=document.querySelector('#dtt-watch-controls');
   const bar=watch?.getBoundingClientRect(),top=bar?.height?Math.max(pad,bar.bottom+3):pad;
   const bound=(n,lo,hi)=>Math.min(Math.max(n,Math.min(lo,hi)),hi);
   const w=bound(g.w,265,innerWidth-pad*2),h=bound(g.h,155,innerHeight-pad-top);
   geometry={x:bound(g.x,pad,innerWidth-w-pad),y:bound(g.y,top,innerHeight-h-pad),w,h};
   for(const [key,value] of Object.entries(geometry))book.style.setProperty('--log-'+key,value+'px');
 }
 function paint(next){
   const focusHeading=next==='float',closed=next==='collapsed';
   mode=book.dataset.logMode=next;
   launch.hidden=!closed;fold.hidden=closed;pop.hidden=!desktop.matches||closed;grip.hidden=!focusHeading;
   launch.setAttribute('aria-expanded',String(!closed));fold.setAttribute('aria-expanded',String(!closed));
   const heading=head.querySelector('.dtt-log-heading');
   if(heading){
     if(focusHeading){heading.tabIndex=0;heading.title='위치 이동 · 끌거나 방향키 사용';heading.setAttribute('aria-label','전투 기록 위치 이동 · 방향키 사용')}
     else {heading.removeAttribute('tabindex');heading.removeAttribute('title');heading.removeAttribute('aria-label')}
   }
   pop.textContent=focusHeading?'원위치':'분리';pop.title=focusHeading?'기본 기록 칸으로 복귀':'전투 기록을 화면 안에 띄우기';
   pop.setAttribute('aria-label',pop.title);
   fold.textContent=next==='sheet'?'닫기':'접기';
   fold.setAttribute('aria-label',next==='sheet'?'전투 기록 닫기':'전투 기록 접기');
   fold.title=fold.getAttribute('aria-label');
 }
 function setMode(next){
   const closed=mode==='collapsed';
   if(!closed)savedReading=reading();
   if(next==='float'&&!geometry){
     const rect=book.getBoundingClientRect();
     fit({x:rect.right-360,y:Math.max(60,rect.top),w:360,h:Math.min(470,innerHeight*.65)});
   }
   paint(next);
   if(next==='collapsed')parkLauncher();else restore(savedReading);
 }
 function rememberCell(e){
   const cell=e.target.closest('.cell[data-r][data-c]');
   if(cell)lastCell={r:cell.dataset.r,c:cell.dataset.c};
 }
 grid.addEventListener('click',rememberCell,true);grid.addEventListener('focusin',rememberCell);
 // Park just above the board if a fixed launcher would intercept a board cell.
 function parkLauncher(){
   if(desktop.matches||mode!=='collapsed'||!screen.classList.contains('active'))return;
   const field=grid.getBoundingClientRect(),h=launch.offsetHeight||44,pad=9;
   const overlaps=field.height>0&&field.bottom>innerHeight-pad-h-4&&field.top<innerHeight-pad+4;
   const bar=document.getElementById('dtt-watch-controls').getBoundingClientRect();
   const bottom=overlaps?innerHeight-field.top+5:pad;
   book.toggleAttribute('data-launch-inline',overlaps&&innerHeight-bottom-h<Math.max(pad,bar.bottom+4));
   book.style.setProperty('--log-launch-bottom',bottom+'px');
 }
 window.addEventListener('scroll',parkLauncher,{passive:true});
 new ResizeObserver(parkLauncher).observe(grid);
 function rememberOrigin(e){
   if(desktop.matches)return;
   const active=e?.type==='focus'?e.relatedTarget:document.activeElement;
   if(active===launch&&origin)return;
   const selected=typeof selectedUnitCell==='object'&&selectedUnitCell;
   const field=active?.closest?.('.cell[data-r][data-c]');
   const other=active&&active!==document.body&&active!==launch&&active.getClientRects().length;
   const cell=selected?{r:selected.r,c:selected.c}:field?{r:field.dataset.r,c:field.dataset.c}:other?null:lastCell;
   origin={cell,active:other?active:launch,x:scrollX,y:scrollY};
 }
 launch.addEventListener('pointerdown',rememberOrigin);
 launch.addEventListener('focus',e=>{if(!origin)rememberOrigin(e)});
 launch.addEventListener('click',()=>{
   if(!desktop.matches&&!origin)rememberOrigin();
   setMode(desktop.matches?previous:'sheet');fold.focus({preventScroll:true});
 });
 function collapse(){
   const sheet=mode==='sheet';
   if(!sheet)previous=mode;
   setMode('collapsed');
   const cell=sheet&&origin?.cell?grid.querySelector('.cell[data-r="'+origin.cell.r+'"][data-c="'+origin.cell.c+'"]'):null;
   if(cell&&!cell.hasAttribute('tabindex'))cell.tabIndex=-1;
   const target=cell||(sheet&&origin?.active?.isConnected&&origin.active!==document.body?origin.active:launch);
   target.focus({preventScroll:true});
   if(sheet&&origin)window.scrollTo({left:origin.x,top:origin.y,behavior:'instant'});
   origin=null;
 }
 fold.addEventListener('click',collapse);
 pop.addEventListener('click',()=>{
   if(mode==='float'){setMode('dock');geometry=null}else setMode('float');
   pop.focus({preventScroll:true});
 });
 book.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&(mode==='sheet'||mode==='float')){e.preventDefault();collapse();return}
   if(mode!=='float'||!(e.target===grip||e.target.classList.contains('dtt-log-heading')))return;
   const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
   if(!delta)return;
   e.preventDefault();const step=e.shiftKey?32:8,g={...geometry},resize=e.target===grip;
   g[resize?'w':'x']+=step*delta[0];g[resize?'h':'y']+=step*delta[1];
   const s=resize?reading():null;fit(g);if(resize)restore(s);
 });
 function gesture(handle,resize){
   let start=null;
   handle.addEventListener('pointerdown',e=>{
     if(mode!=='float'||e.button!==0||(!resize&&e.target.closest('button')))return;
     start={pointer:e.pointerId,x:e.clientX,y:e.clientY,rect:{...geometry},reading:resize?reading():null};
     handle.setPointerCapture(e.pointerId);e.preventDefault();
   });
   handle.addEventListener('pointermove',e=>{
     if(!start||start.pointer!==e.pointerId)return;
     const g={...start.rect};g[resize?'w':'x']+=e.clientX-start.x;g[resize?'h':'y']+=e.clientY-start.y;
     fit(g);if(resize)restore(start.reading);
   });
   handle.addEventListener('lostpointercapture',()=>{start=null});
 }
 gesture(head,false);gesture(grip,true);
 function reset(){
   geometry=null;previous='dock';origin=null;lastCell=null;savedReading=null;
   paint(desktop.matches?'dock':'collapsed');
 }
 new MutationObserver(()=>{
   if(!screen.classList.contains('active'))reset();else parkLauncher();
 }).observe(screen,{attributes:true,attributeFilter:['class']});
 desktop.addEventListener('change',()=>{geometry=null;previous='dock';origin=null;setMode(desktop.matches?'dock':'collapsed')});
 window.addEventListener('resize',()=>{if(mode==='float'&&geometry)fit(geometry);else parkLauncher()});
 reset();
})();
