
(()=>{
 const nav=document.querySelector('.app>header>nav');
 const menu=document.createElement('button');
 menu.id='cor-ui01-mobile-menu';menu.className='ghost';menu.type='button';menu.textContent='메뉴';
 nav.id='cor-ui01-main-nav';menu.setAttribute('aria-controls',nav.id);
 const setOpen=open=>menu.setAttribute('aria-expanded',String(open));
 setOpen(false);nav.before(menu);
 menu.addEventListener('click',()=>setOpen(menu.getAttribute('aria-expanded')!=='true'));
 nav.addEventListener('click',()=>setOpen(false));
 matchMedia('(max-width:630px)').addEventListener('change',()=>setOpen(false));
 document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&menu.getClientRects().length&&menu.getAttribute('aria-expanded')==='true'){
   setOpen(false);menu.focus();event.preventDefault();
  }
 });
 const canvas=document.getElementById('scene-canvas');
 const accessible=canvas.getAttribute('aria-hidden');
 let vista=null;
 const draw=drawScene;
 drawScene=function(tag){
  const result=draw(tag);
  const template=state?.cor146?.story==='A-water'&&(tag==='A750'||tag==='A751')&&document.getElementById('cor-ui01-'+tag);
  if(vista&&template&&vista.dataset.scene===tag) return result;
  vista?.remove();vista=null;
  if(template){
   vista=template.content.firstElementChild.cloneNode(true);
   canvas.after(vista);canvas.setAttribute('aria-hidden','true');
  }else if(accessible===null) canvas.removeAttribute('aria-hidden');
  else canvas.setAttribute('aria-hidden',accessible);
  return result;
 };
})();
