/* COR v0.0.14 — real polyhedral Canvas renderer (no static-face substitution).
   Geometry: a regular tetrahedron and a cube, quaternion camera projection;
   cube opposing faces are 1–6 / 2–5 / 3–4. Canvas dice results never
   determine the roll; they only depict already committed rollStat outcomes. */
const COR14_PIPS={1:[[.5,.5]],2:[[.29,.29],[.71,.71]],3:[[.27,.27],[.5,.5],[.73,.73]],4:[[.28,.28],[.72,.28],[.28,.72],[.72,.72]],5:[[.26,.26],[.74,.26],[.5,.5],[.26,.74],[.74,.74]],6:[[.26,.22],[.74,.22],[.26,.5],[.74,.5],[.26,.78],[.74,.78]]};
function cor14Add(a,b){return a.map((x,i)=>x+b[i]);}
function cor14Scale(a,s){return a.map(x=>x*s);}
function cor14Dot(a,b){return a.reduce((s,x,i)=>s+x*b[i],0);}
function cor14Cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
function cor14Unit(v){return cor14Scale(v,1/(Math.hypot(...v)||1));}
function cor14Qmul(a,b){return [a[0]*b[0]-a[1]*b[1]-a[2]*b[2]-a[3]*b[3],a[0]*b[1]+a[1]*b[0]+a[2]*b[3]-a[3]*b[2],a[0]*b[2]-a[1]*b[3]+a[3]*b[1]+a[2]*b[0],a[0]*b[3]+a[1]*b[2]+a[2]*b[1]-a[3]*b[0]];}
function cor14Qaxis(axis,angle){const a=cor14Unit(axis),s=Math.sin(angle/2);return [Math.cos(angle/2),...a.map(x=>x*s)];}
function cor14Qrot(q,v){const u=q.slice(1),t=cor14Scale(cor14Cross(u,v),2);return cor14Add(v,cor14Add(cor14Scale(t,q[0]),cor14Cross(u,t)));}
function cor14FromTo(a,b){a=cor14Unit(a);b=cor14Unit(b);const d=cor14Dot(a,b);if(d<-.99999){const axis=cor14Unit(cor14Cross(a,Math.abs(a[0])<.9?[1,0,0]:[0,1,0]));return cor14Qaxis(axis,Math.PI);}return cor14Unit([1+d,...cor14Cross(a,b)]);}
function cor14Qmix(a,b,t){let dp=a.reduce((s,x,i)=>s+x*b[i],0);if(dp<0){b=b.map(x=>-x);dp=-dp;}if(dp>.999){return cor14Unit(a.map((x,i)=>x*(1-t)+b[i]*t));}const angle=Math.acos(Math.max(-1,Math.min(1,dp))),sin=Math.sin(angle);return a.map((x,i)=>x*Math.sin((1-t)*angle)/sin+b[i]*Math.sin(t*angle)/sin);}
const COR14_CUBE_FACES=[
  {num:1,n:[0,0,1],u:[1,0,0],v:[0,1,0]},
  {num:6,n:[0,0,-1],u:[-1,0,0],v:[0,1,0]},
  {num:2,n:[1,0,0],u:[0,0,-1],v:[0,1,0]},
  {num:5,n:[-1,0,0],u:[0,0,1],v:[0,1,0]},
  {num:3,n:[0,1,0],u:[1,0,0],v:[0,0,-1]},
  {num:4,n:[0,-1,0],u:[1,0,0],v:[0,0,1]}
];
const COR14_TETRA_V=[[1,1,1],[-1,-1,1],[-1,1,-1],[1,-1,-1]].map(v=>cor14Scale(v,.83));
const COR14_TETRA_FACES=[0,1,2,3].map((missing,i)=>{const corners=COR14_TETRA_V.filter((_,idx)=>idx!==missing);return {num:i+1,corners,n:cor14Unit(cor14Scale(COR14_TETRA_V[missing],-1))};});
function cor14Faces(sides){if(sides===4)return COR14_TETRA_FACES;return COR14_CUBE_FACES.map(f=>({...f,corners:[[1,1],[-1,1],[-1,-1],[1,-1]].map(([a,b])=>cor14Add(cor14Scale(f.n,.82),cor14Add(cor14Scale(f.u,.82*a),cor14Scale(f.v,.82*b))))}));}
function cor14Project(v,mid){const f=31;return [mid[0]+v[0]*f,mid[1]-v[1]*f];}
function cor14DrawDie(canvas,sides,result,q,bounce=0){
  if(!canvas)return;
  const scale=Math.min(2.5,window.devicePixelRatio||1);if(canvas.width!==Math.round(166*scale)){canvas.width=Math.round(166*scale);canvas.height=Math.round(156*scale);}
  const g=canvas.getContext('2d');g.setTransform(scale,0,0,scale,0,0);g.clearRect(0,0,166,156);
  const center=[83,79+Math.max(-3,Math.min(3,bounce))];g.fillStyle='rgba(0,0,0,.23)';g.beginPath();g.ellipse(83,142,46,7,0,0,Math.PI*2);g.fill();
  const isOffice=OFFICE_BUILD||PREVIEW_MODE;
  const all=cor14Faces(sides).map(f=>{const n=cor14Qrot(q,f.n);return {...f,n,corner3:f.corners.map(v=>cor14Qrot(q,v)),centerZ:cor14Dot(cor14Scale(f.corners.reduce(cor14Add,[0,0,0]),1/f.corners.length),[0,0,1])};});
  const visible=all.filter(f=>f.n[2]>.015).sort((a,b)=>{
    const za=a.corner3.reduce((v,x)=>v+x[2],0)/a.corner3.length,zb=b.corner3.reduce((v,x)=>v+x[2],0)/b.corner3.length;return za-zb;
  });
  const light=cor14Unit([-0.55,.75,1.3]);
  for(const f of visible){
    const polygon=f.corner3.map(v=>cor14Project(v,center));g.beginPath();polygon.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();
    const intensity=Math.max(0,cor14Dot(f.n,light)),shade=Math.round(187+intensity*55),r=shade,gc=Math.round(shade*.94),b=Math.round(shade*.81);
    g.fillStyle=isOffice?`rgb(${shade},${shade},${shade})`:`rgb(${r},${gc},${b})`;g.fill();g.lineWidth=f.num===result?3.2:2;g.strokeStyle=isOffice?'#242424':(f.num===result?'#b49353':'#51402e');g.lineJoin='round';g.stroke();
    g.save();g.beginPath();polygon.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.clip();
    const points=sides===6?COR14_PIPS[f.num]:(f.num===1?[[1/3,1/3,1/3]]:f.num===2?[[.58,.21,.21],[.21,.58,.21]]:f.num===3?[[.62,.19,.19],[.19,.62,.19],[.19,.19,.62]]:[[.64,.18,.18],[.18,.64,.18],[.18,.18,.64],[1/3,1/3,1/3]]);
    if(sides===6){
      const tl=polygon[1],tr=polygon[0],br=polygon[3],bl=polygon[2];
      for(const [x,y] of points){
        // Bilinear interpolation INSIDE the visible quadrilateral; never clip pips off-face.
        const px=tl[0]*(1-x)*(1-y)+tr[0]*x*(1-y)+bl[0]*(1-x)*y+br[0]*x*y;
        const py=tl[1]*(1-x)*(1-y)+tr[1]*x*(1-y)+bl[1]*(1-x)*y+br[1]*x*y;
        g.fillStyle='#302820';g.beginPath();g.arc(px,py,3.7,0,Math.PI*2);g.fill();
      }
    }else{
      for(const bary of points){
        const px=bary.reduce((sum,w,i)=>sum+polygon[i][0]*w,0),py=bary.reduce((sum,w,i)=>sum+polygon[i][1]*w,0);
        g.fillStyle='#302820';g.beginPath();g.arc(px,py,3.75,0,Math.PI*2);g.fill();
      }
    }
    g.restore();
  }
  canvas.dataset.sides=String(sides);canvas.dataset.targetFace=String(result);
}
function cor14TargetQuat(sides,result){const f=cor14Faces(sides).find(f=>f.num===result);return cor14FromTo(f.n,cor14Unit([.56,.48,.67]));}
function cor14RollingQuat(t,sides){return cor14Qmul(cor14Qaxis([1,.44,.19],(sides===4?17:15)*t+1.8),cor14Qaxis([.15,1,.34],(sides===4?22:19)*t+.6));}
function cor14DieFrame(canvas,sides,value,t){const cutoff=.7,q=t<cutoff?cor14RollingQuat(t,sides):cor14Qmix(cor14RollingQuat(cutoff,sides),cor14TargetQuat(sides,value),1-Math.pow(1-(t-cutoff)/(1-cutoff),3));cor14DrawDie(canvas,sides,value,q,t<.93?(-2.5*Math.abs(Math.sin(t*18))*(1-t)):0);}

/* Only the display is randomized: the underlying d4+d6 result is already committed by rollStat().
   Do not use the game RNG for decorative frames; do not change win/loss or reward outcomes. */
const COR29_DOTS={1:[[2,2]],2:[[1,1],[3,3]],3:[[1,1],[2,2],[3,3]],4:[[1,1],[1,3],[3,1],[3,3]],5:[[1,1],[1,3],[2,2],[3,1],[3,3]],6:[[1,1],[1,3],[2,1],[2,3],[3,1],[3,3]]};
function cor29FaceMarkup(sides,value){
 value=Math.max(1,Math.min(sides,Number(value)||1));
 if(sides===4){const eyes={1:[[50,63]],2:[[28,79],[72,79]],3:[[50,29],[28,79],[72,79]],4:[[50,29],[28,79],[72,79],[50,63]]};return '<div class="cor29-token cor29-four" aria-hidden="true"><div class="cor36-four-outer"><div class="cor36-four-inner">'+eyes[value].map(([x,y])=>'<span class="cor36-four-eye" style="left:'+x+'%;top:'+y+'%"></span>').join('')+'</div></div></div>'; }
 return '<div class="cor29-token cor29-square" aria-hidden="true"><div class="cor29-dots">'+COR29_DOTS[value].map(([r,c])=>'<span class="cor29-dot" style="grid-row:'+r+';grid-column:'+c+'"></span>').join('')+'</div></div>';
}
function diceDisplay(sides,value){return '<div class="cor14-die-group cor29-die-group" id="cor29-group-'+sides+'" role="img" aria-label="'+sides+'면체 주사위, 결과 '+value+'"><div class="cor29-face">'+cor29FaceMarkup(sides,value)+'</div><div class="cor14-die-caption">'+sides+'면체 <strong class="cor29-label">'+value+'</strong></div></div>';}
function cor29Show(sides,value,final=false){
 // COR v0.0.116: Preserve the physical dice and redraw ONLY their pips.
 // Rebuilding the entire die on every roll tick contributed to a disturbing jump.
 const el=document.getElementById('cor29-group-'+sides);if(!el)return;
 value=Math.max(1,Math.min(sides,Number(value)||1));
 const face=el.querySelector('.cor29-face');if(!face)return;
 if(sides===4){
  const positions={1:[[50,63]],2:[[28,79],[72,79]],3:[[50,29],[28,79],[72,79]],4:[[50,29],[28,79],[72,79],[50,63]]};
  const inner=face.querySelector('.cor36-four-inner');
  if(inner)inner.innerHTML=positions[value].map(([x,y])=>'<span class="cor36-four-eye" style="left:'+x+'%;top:'+y+'%"></span>').join('');
 }else{
  const dots=face.querySelector('.cor29-dots');
  if(dots)dots.innerHTML=COR29_DOTS[value].map(([r,c])=>'<span class="cor29-dot" style="grid-row:'+r+';grid-column:'+c+'"></span>').join('');
 }
 el.querySelector('.cor29-label').textContent=String(value);
 el.setAttribute('aria-label',sides+'면체 주사위, '+(final?'결과 ':'굴리는 중 ')+value);
}
let cor14RAF=0,cor14Hold=null;
function animationCleanup(){
 if(rollInterval!==null){clearInterval(rollInterval);rollInterval=null;}
 if(rollTimer!==null){clearTimeout(rollTimer);rollTimer=null;}
 if(cor14RAF){cancelAnimationFrame(cor14RAF);cor14RAF=0;}
 if(cor14Hold){clearTimeout(cor14Hold);cor14Hold=null;}
 document.body.classList.remove('rolling-active');const layer=$('roll-animation');if(layer)layer.remove();rolling=false;
 const story=$('story');if(story)story.style.visibility='';
 if(state?.pending&&screen==='game'&&story?.dataset?.complete==='waiting'){typedKey='';typeStory(state.pending.result,state.runId+':'+state.event+':'+JSON.stringify(state.pending));}
}
function animateRoll(outcome){
 animationCleanup();
 if(pref.motion||PREVIEW_MODE||OFFICE_BUILD||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
 const out=$('outcome-wrap'),story=$('story');if(!out||!out.parentNode)return;
 if(story){if(storyTimer!==null){clearInterval(storyTimer);storyTimer=null;}story.replaceChildren();story.dataset.complete='waiting';story.style.visibility='hidden';}
 const layer=document.createElement('div');layer.id='roll-animation';layer.className='dice-stage cor14-stage cor29-stage';
 layer.innerHTML='<p class="small">운명의 주사위</p><div class="cor14-dice-pair">'+diceDisplay(4,1)+'<span class="cor14-plus">+</span>'+diceDisplay(6,1)+'</div><p class="tiny cor29-caption">4면체와 6면체 모두 점의 개수로 표시됩니다.</p><button id="skip-roll" class="ghost">결과 바로 보기</button>';
 out.parentNode.insertBefore(layer,out);document.body.classList.add('rolling-active');rolling=true;
 const end=()=>{if(!layer.isConnected)return;cor29Show(4,outcome.d4,true);cor29Show(6,outcome.d6,true);layer.classList.remove('cor29-rolling');layer.classList.add('cor29-settled');if(rollInterval!==null){clearInterval(rollInterval);rollInterval=null;}cor14Hold=setTimeout(animationCleanup,440);};
 layer.classList.add('cor29-rolling');let frameCount=0;
 rollInterval=setInterval(()=>{frameCount++;cor29Show(4,(frameCount*3)%4+1);cor29Show(6,(frameCount*5)%6+1);},75);
 rollTimer=setTimeout(()=>{rollTimer=null;end();},820);
 $('skip-roll').onclick=()=>{end();animationCleanup();};
}
let typedKey='',typedSource='';
function storyParts(source){const result=[];for(const para of String(source||'').split(/\n\s*\n/)){if(!para.trim())continue;const pieces=para.split(/(“[^”]*”)/g);for(const p of pieces){if(!p.trim())continue;result.push({text:p.trim(),dialogue:p.trim().startsWith('“')});}}return result;}
function typeStory(text,key){
 const el=$('story'),skip=$('skip-story'),reading=$('reading-status'),scr=$('screen-game');
 if(typedKey===key&&typedSource===text&&(el.dataset.complete==='yes'||storyTimer!==null))return;
 if(storyTimer!==null)clearTimeout(storyTimer);storyTimer=null;
 typedKey=key;typedSource=text;el.classList.remove('instant-reveal');el.replaceChildren();
 const parts=storyParts(text),fragments=[];
 const immediate=pref.motion||pref.speed==='0'||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 for(const part of parts){
   const p=document.createElement('p');p.className=part.dialogue?'story-dialogue':'story-narration';el.appendChild(p);
   const chars=Array.from(part.text);
   for(let j=0;j<chars.length;j+=2){const span=document.createElement('span');span.className='ink-fragment';span.textContent=chars.slice(j,j+2).join('');p.appendChild(span);fragments.push(span);}
 }
 const done=()=>{if(storyTimer!==null)clearTimeout(storyTimer);storyTimer=null;el.classList.add('instant-reveal');for(const part of fragments)part.classList.add('ink-visible');el.dataset.complete='yes';skip.classList.add('hide');reading.textContent='읽기 완료';scr?.classList.remove('reading-in-progress');};
 skip.onclick=done;
 if(immediate){done();return;}
 scr?.classList.add('reading-in-progress');el.dataset.complete='no';skip.classList.remove('hide');reading.textContent='연대기를 적는 중';
 let i=0;
 const tick=()=>{if(i>=fragments.length){done();return;}fragments[i++].classList.add('ink-visible');if(i>=fragments.length){done();return;}
 const current=fragments[i-1]?.textContent||'';
 const pause=/[.!?。！？…]/.test(current)?2.0:/[,，;:]/.test(current)?1.3:1;
 const speed=Number(pref.speed)||55;storyTimer=setTimeout(tick,Math.max(25,speed*1.7)*pause);
 };
 tick();
}
function showPrologue(){if(!state)return;const org=ORIGINS.find(o=>o.id===state.origin);const prose=LIFE_PROLOGUES[state.origin]||LIFE_PROLOGUES.wanderer;const module=PROLOGUE_MODULES[state.origin];const choices=state.prologueParts||{past:0,purpose:0};const paragraphs=module?[prose[1],module.past[choices.past%module.past.length],module.purpose[choices.purpose%module.purpose.length],prose[2]]:prose.slice(1);$('prologue-title').textContent=prose[0];$('prologue-text').innerHTML='<p class="story-narration">'+escapeHTML(state.name)+' — '+escapeHTML(org?.name||'여행자')+'</p>'+paragraphs.map(x=>'<p class="story-narration">'+escapeHTML(x)+'</p>').join('');showScreen('prologue');}
function beginWorld(){if(!requireFresh()||state.flags.prologueViewed!==false)return;state.flags.prologueViewed=true;logText('[서장] '+(LIFE_PROLOGUES[state.origin]?.[0]||'삶의 출발'));if(!commit())return;renderGame();window.scrollTo(0,0);}
function battleSprite(enemyId){
 const shapes={
 wolf:'<path d="M8 44 L11 26 L17 17 L22 24 L32 21 L40 13 L48 7 L52 20 L57 27 L54 44 L46 48 L43 58 L37 58 L36 45 L26 45 L23 58 L17 58 L15 46 Z" fill="#6f7780" stroke="#273039" stroke-width="3"/><rect x="46" y="30" width="5" height="5" fill="#efc97a"/><rect x="53" y="39" width="5" height="4" fill="#29313c"/>',
 dog:'<path d="M5 42 L13 25 L25 28 L38 25 L43 14 L51 21 L59 18 L56 38 L46 44 L43 56 L37 56 L35 44 L23 44 L20 56 L14 56 L13 43 Z" fill="#ab7e58" stroke="#40342c" stroke-width="3"/><rect x="48" y="27" width="5" height="5" fill="#2f2920"/>',
 goblin:'<path d="M18 11 L8 19 L16 29 L15 44 L19 59 L27 59 L29 45 L39 45 L41 59 L49 59 L47 34 L57 19 L45 17 L41 8 L34 12 L23 8 Z" fill="#819968" stroke="#273b30" stroke-width="3"/><rect x="21" y="22" width="6" height="5" fill="#f2d38c"/><rect x="38" y="22" width="6" height="5" fill="#f2d38c"/><path d="M31 33 H39" stroke="#273b30" stroke-width="3"/>',
 bandit:'<path d="M22 7 H42 L48 21 L43 29 L50 56 H37 L34 39 L28 39 L25 56 H12 L20 29 L15 21 Z" fill="#655449" stroke="#352c2c" stroke-width="3"/><path d="M23 10 L41 10 L45 21 L18 21 Z" fill="#312e32"/><rect x="25" y="23" width="15" height="7" fill="#b59a81"/><path d="M50 28 L59 50" stroke="#c3c7bb" stroke-width="5"/>'};
 if(COR18_BY_ID[enemyId])return cor18Sprite(enemyId);return '<svg class="monster-art" viewBox="0 0 64 64" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'+(shapes[enemyId]||shapes.bandit)+'</svg>';
}


function cor19Sprite(id){
 const m=COR19_BY_ID[id];if(!m)return '';const tone={beast:['#8d785b','#373329'],bird:['#454f62','#202834'],insect:['#77795c','#333a28'],crab:['#a36d5b','#49372c'],serpent:['#6b927f','#2d453d'],ooze:['#78a99b','#2a5a4c'],spirit:['#b4b8d6','#5a6b91'],plant:['#71865b','#2d4734'],flame:['#ce8b50','#704634'],construct:['#969a94','#41464a'],human:['#6f737a','#32343c'],goblin:['#6c8756','#313d2f'],orc:['#758455','#334329'],skeleton:['#c5bea0','#605b56'],armored:['#838c95','#303e46'],demon:['#905b6a','#3e2432']}[m.form]||['#87938a','#3d4640'];
 const [a,b]=tone;let p='';
 switch(m.form){
 case 'serpent':p='<path d="M7 49Q14 24 30 38T56 30Q62 23 56 18L49 15 44 21" fill="none" stroke="'+a+'" stroke-width="13" stroke-linecap="round"/><path d="M7 49Q14 24 30 38T56 30" fill="none" stroke="'+b+'" stroke-width="2"/><circle cx="52" cy="19" r="2.3" fill="#f2d18c"/>';break;
 case 'bird':p='<path d="M28 33L5 17 14 42 29 48 47 37 60 14 39 29Z" fill="'+a+'" stroke="'+b+'" stroke-width="3"/><path d="M29 28L42 17 48 31" fill="'+b+'"/><circle cx="43" cy="30" r="2.4" fill="#e5c785"/>';break;
 case 'crab':p='<ellipse cx="31" cy="34" rx="18" ry="13" fill="'+a+'" stroke="'+b+'" stroke-width="4"/><path d="M14 29L6 14 15 18M48 29L59 13 48 20M16 40L5 54M47 42L57 55" fill="none" stroke="'+b+'" stroke-width="5"/><circle cx="25" cy="29" r="2"/><circle cx="37" cy="29" r="2"/>';break;
 case 'insect':p='<ellipse cx="32" cy="37" rx="18" ry="17" fill="'+a+'" stroke="'+b+'" stroke-width="3"/><path d="M15 27L4 12M48 27L60 12M13 38L4 40M49 38L60 40M18 47L6 59M46 47L57 58" stroke="'+b+'" stroke-width="4"/><path d="M29 18L24 6M36 18L42 6" stroke="'+b+'" stroke-width="3"/><circle cx="27" cy="31" r="3" fill="#efdc9b"/><circle cx="39" cy="31" r="3" fill="#efdc9b"/>';break;
 case 'plant':p='<path d="M29 59L29 25M38 60L38 25" stroke="'+b+'" stroke-width="9"/><path d="M31 26C7 13 13 7 21 11 39 3 55 10 48 27 58 46 38 49 31 35 15 48 5 31 22 24Z" fill="'+a+'" stroke="'+b+'" stroke-width="3"/><circle cx="27" cy="26" r="3" fill="#e6d691"/><circle cx="39" cy="26" r="3" fill="#e6d691"/>';break;
 case 'ooze':p='<path d="M10 52Q6 37 18 34 12 21 29 15 35 8 47 21 58 23 55 41L60 54Q44 60 34 55 22 60 10 52Z" fill="'+a+'" fill-opacity=".85" stroke="'+b+'" stroke-width="3"/><circle cx="25" cy="35" r="3" fill="#f6eaa8"/><circle cx="41" cy="34" r="3" fill="#f6eaa8"/>';break;
 case 'flame':p='<path d="M32 6Q13 31 20 42 5 34 12 54 22 65 39 58 60 52 50 32 44 40 41 28Z" fill="'+a+'" stroke="'+b+'" stroke-width="3"/><path d="M33 30Q20 47 31 55 47 59 43 45Z" fill="#f3d295"/>';break;
 case 'spirit':p='<path d="M22 13Q31 3 44 15L52 56 43 48 34 59 26 49 14 55Z" fill="'+a+'" fill-opacity=".82" stroke="'+b+'" stroke-width="3"/><path d="M25 26H30M38 26H44" stroke="#d5fafc" stroke-width="5"/>';break;
 case 'beast':p='<path d="M7 44L11 24 20 14 26 28 40 23 50 17 58 30 56 46 48 46 45 57 36 57 35 45 24 45 21 57 13 57 13 45Z" fill="'+a+'" stroke="'+b+'" stroke-width="3"/><circle cx="50" cy="28" r="2.7" fill="#f1e5a1"/>';break;
 default:p='<path d="M23 8H41L47 22 44 33 51 58H37L34 45H29L26 58H13L20 32 16 23Z" fill="'+a+'" stroke="'+b+'" stroke-width="3"/><path d="M19 15L45 15" stroke="'+b+'" stroke-width="5"/><rect x="24" y="24" width="15" height="6" fill="#e2cfad"/>';
 }
 return '<svg class="monster-art" viewBox="0 0 64 64" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'+p+'</svg>';
}

function cor18Sprite(id){
 if(COR19_BY_ID[id])return cor19Sprite(id);
 const m=COR18_BY_ID[id];if(!m)return '';
 const palettes={boar:['#80634d','#392d27'],rat:['#787b78','#35383e'],spiderling:['#4b535d','#262a33'],poacher:['#75816a','#333e35'],bear:['#71533e','#382f27'],giant_spider:['#635b6c','#28232c'],skeleton:['#c7c2a2','#66625c'],goblin_scout:['#819b67','#304736'],hobgoblin:['#657b54','#293d35'],orc:['#779167','#2c4139'],mercenary:['#627681','#252f42'],cultist:['#5b536d','#262635'],ghoul:['#7f8b78','#3c4540'],wraith:['#9bb6bd','#445b67'],ogre:['#877568','#453832'],troll:['#5f8175','#2e4e4a'],guardsman:['#8791a5','#364253'],knight:['#adb9c2','#445263'],necromancer:['#5b5273','#2b253b'],lich:['#a5a7b1','#344352'],high_demon:['#995b5c','#492932'],stone_golem:['#92938e','#484e49']};
 const [a,d]=palettes[id]||['#75817e','#38413c'];const isHuman=['poacher','mercenary','cultist','guardsman','knight','necromancer'].includes(id);
 const isSpider=['spiderling','giant_spider'].includes(id),isBeast=['boar','rat','bear'].includes(id);
 let body='';
 if(isSpider){body='<path d="M22 34 L5 16 M22 37 L3 34 M22 41 L5 56 M42 34 L59 16 M42 37 L61 34 M42 41 L59 56" stroke="'+d+'" stroke-width="5"/><ellipse cx="31" cy="34" rx="18" ry="15" fill="'+a+'" stroke="'+d+'" stroke-width="3"/><rect x="22" y="30" width="5" height="5" fill="#e8bc77"/><rect x="36" y="30" width="5" height="5" fill="#e8bc77"/>';}
 else if(isBeast){body='<path d="M7 42 L10 25 L19 18 L27 28 L44 25 L52 18 L58 31 L54 45 L45 46 L44 57 L36 57 L35 46 L21 46 L20 57 L13 57 L12 45 Z" fill="'+a+'" stroke="'+d+'" stroke-width="3"/><rect x="49" y="29" width="5" height="5" fill="#e2d398"/>';}
 else if(id==='wraith'||id==='lich'){body='<path d="M19 12 Q30 1 45 12 L51 52 L44 48 L38 57 L31 48 L23 57 L13 51 Z" fill="'+a+'" stroke="'+d+'" stroke-width="3"/><rect x="23" y="23" width="7" height="4" fill="#aaf2fb"/><rect x="37" y="23" width="7" height="4" fill="#aaf2fb"/>';}
 else if(id==='stone_golem'||id==='ogre'||id==='troll'){body='<path d="M20 7 H43 L54 27 L53 48 L45 48 L45 59 H36 L35 46 H28 L26 59 H16 L16 44 L8 37 L11 24 Z" fill="'+a+'" stroke="'+d+'" stroke-width="4"/><rect x="23" y="23" width="7" height="5" fill="#e4cc8c"/><rect x="39" y="23" width="6" height="5" fill="#e4cc8c"/>';}
 else if(isHuman){body='<path d="M20 7 H42 L47 24 L41 33 L49 58 H37 L33 43 L28 43 L25 58 H13 L21 33 L14 25 Z" fill="'+a+'" stroke="'+d+'" stroke-width="3"/><rect x="24" y="20" width="15" height="8" fill="#c8ac91"/><path d="M18 18 H46" stroke="'+d+'" stroke-width="6"/>';}
 else{body='<path d="M17 15 L9 24 L19 32 L17 56 H28 L28 44 H36 L37 56 H48 L45 30 L56 25 L46 15 L40 10 L35 16 L24 10 Z" fill="'+a+'" stroke="'+d+'" stroke-width="3"/><rect x="23" y="26" width="6" height="4" fill="#e6d390"/><rect x="36" y="26" width="6" height="4" fill="#e6d390"/>';}
 return '<svg class="monster-art" viewBox="0 0 64 64" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>';
}
function battleMarkup(b){const isMonster=!!b.enemyId,enemyName=b.enemyName||'교역로의 불청객';
 const art=!PREVIEW_MODE&&!OFFICE_BUILD&&isMonster?'<div class="battle-sprite" role="img" aria-label="'+escapeHTML(enemyName)+'의 픽셀풍 그림">'+battleSprite(b.enemyId)+'</div>':'';
 const info=cor18Definition(b),tier=b.tier||info.tier||1,feat=COR18_TRAITS[b.behavior]||'신중한 대응 필요';return '<div class="battle-arena"><div class="battle-intro"><b>야외 조우 — '+escapeHTML(enemyName)+'</b><p class="small">'+escapeHTML(COR18_TIER[tier]||'위험한 상대')+' · '+escapeHTML(feat)+'</p><p class="small">상대의 움직임: '+escapeHTML(cor21Advice(b))+'</p><p class="small">상대의 저항 '+b.enemyHp+'/'+(b.maxEnemyHp||2)+' · 행동 '+b.round+'/'+(isMonster?cor18MaxRounds(b):3)+' · 무조건 싸울 필요는 없습니다.</p><div class="battle-enemy-meter"><div style="width:'+(100*b.enemyHp/(b.maxEnemyHp||2))+'%"></div></div></div>'+art+'</div>';
}


