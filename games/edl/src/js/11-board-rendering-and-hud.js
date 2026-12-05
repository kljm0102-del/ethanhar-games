function drawBackground(){
 const palette={winter:['#445964','#657680','#879aa0','#354954'],blizzard:['#567682','#829da4','#b8cbd0','#456576'],forest:['#334e43','#587a61','#81927a','#263d36'],rock:['#625e58','#888579','#ae9c85','#494640'],dusk:['#5b5260','#85777e','#a68a87','#3b3846']}[currentMap.terrain]||['#445964','#657680','#879aa0','#354954'];
 ctx.fillStyle=palette[0];ctx.fillRect(0,0,W,H);
 // Mount the embedded field illustration under existing terrain and slot markings.
 const art=$('reworkMapArt').querySelector('img');
 if(art?.complete&&art.naturalWidth&&$('reworkMapArt').dataset.mapId===currentMap.id){
  const scale=Math.max(W/art.naturalWidth,H/art.naturalHeight),w=art.naturalWidth*scale,h=art.naturalHeight*scale;
  ctx.save();ctx.globalAlpha=.34;ctx.drawImage(art,(W-w)/2,(H-h)/2,w,h);ctx.restore();
 }
 let seed=17+currentMap.year*71;const rr=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 // Short stone, grass, snow and gravel marks remain fixed during animation.
 for(let i=0;i<2300;i++){const x=rr()*W,y=rr()*H,size=1+rr()*7;ctx.globalAlpha=.10+rr()*.25;ctx.fillStyle=i%3===0?palette[2]:i%3===1?palette[1]:palette[3];ctx.fillRect(x,y,size,size*(.2+rr()*.6));}
 ctx.globalAlpha=1;
 if(compactMapActive){
  // Compact broad-field staging: two sheltered 3-column wings flank the central ravine.
  for(const [x,w] of [[273,164],[463,164]]){
   ctx.fillStyle=currentMap.terrain==='forest'?'#36534b9c':'#344951b8';ctx.fillRect(x,104,w,381);
   ctx.strokeStyle='#91a99a65';ctx.lineWidth=2;ctx.strokeRect(x+1,105,w-2,379);
  }
  // Visible rock gully across the middle provides map structure without taking build slots.
  ctx.fillStyle=currentMap.terrain==='blizzard'?'#a1b3ae':'#273a40';ctx.fillRect(438,111,24,367);
  for(let y=123;y<472;y+=36){ctx.fillStyle=y%2?'#70807670':'#88958d70';ctx.fillRect(442,y,16,16);}
  // Outer landscape differs between snow/forest/stone/dusk settings.
  for(let i=0;i<90;i++){
   const x=i%2?650+rr()*220:24+rr()*220,y=50+rr()*510,r=5+rr()*12;
   ctx.fillStyle=currentMap.terrain==='forest'?'#1b382b':currentMap.terrain==='blizzard'?'#dce3d4':currentMap.terrain==='rock'?'#756d60':'#35494b';
   ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x-r*.65,y+r*.8);ctx.lineTo(x+r*.65,y+r*.8);ctx.closePath();ctx.fill();
  }
  // Stone braces on the upper and lower passage, visual only.
  for(const x of [438,462])for(const y of [84,502]){ctx.fillStyle='#b5a27d';ctx.fillRect(x-7,y-8,14,17);}
  return;
 }
 if(!legacyMapActive){
  for(const [x,w] of [[238,132],[498,132]]){ctx.fillStyle='#29465295';ctx.fillRect(x,135,w,326);ctx.strokeStyle='#c4c5a27a';ctx.lineWidth=2;ctx.strokeRect(x,135,w,326);}
  ctx.fillStyle=currentMap.terrain==='rock'?'#5c5350b0':'#263c40b0';ctx.fillRect(422,120,31,371);
  for(let y=134;y<480;y+=31){ctx.fillStyle='#82928e67';ctx.fillRect(428,y,18,14);}
  for(let i=0;i<88;i++){const x=i%2?764+rr()*110:20+rr()*100,y=56+rr()*482,r=7+rr()*12;ctx.fillStyle=currentMap.terrain==='forest'?'#173527':currentMap.terrain==='blizzard'?'#dce8e6':currentMap.terrain==='rock'?'#776c5e':'#38535a';ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x-r*.6,y+r*.8);ctx.lineTo(x+r*.6,y+r*.8);ctx.closePath();ctx.fill();}
  return;
 }
 // Two defensive banks flank the mountain passage. Their nine orderly
 // placements are unmovable and clearly separate from the enemy route.
 for(const [left,w] of [[306,98],[496,98]]){
  ctx.fillStyle='#253b45b8';ctx.fillRect(left,42,w,504);
  ctx.strokeStyle='#86999372';ctx.lineWidth=4;ctx.strokeRect(left+2,44,w-4,500);
  for(let x=left+8;x<left+w-6;x+=23)for(let y=48;y<538;y+=26){ctx.fillStyle=(x+y)%2?'#7e999226':'#b2b6a321';ctx.fillRect(x,y,19,21);}
 }
 // Fortification edges (stone, rope palisades, occasional lanterns)
 for(const x of [298,606]){
  ctx.strokeStyle='#25363a';ctx.lineWidth=11;ctx.beginPath();ctx.moveTo(x,40);ctx.lineTo(x,550);ctx.stroke();
  for(let y=53;y<546;y+=26){ctx.fillStyle='#938976';ctx.fillRect(x-5,y,9,4);}
 }
 for(const [x,y] of [[288,51],[600,51],[288,536],[600,536]]){
  ctx.fillStyle='#91806a';ctx.fillRect(x-9,y-11,21,21);ctx.strokeStyle='#c1af8d';ctx.lineWidth=2;ctx.strokeRect(x-9,y-11,21,21);
 }
 // Scenic cliffs, timber works and dwarfed northern vegetation outside the combat board.
 const paintPine=(x,y,r)=>{ctx.fillStyle='#162d2f77';ctx.beginPath();ctx.ellipse(x+5,y+4,r*.65,r*.36,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=palette[3];for(let k=0;k<3;k++){ctx.beginPath();ctx.moveTo(x,y-r*(1.15-k*.25));ctx.lineTo(x-r*(.58-k*.09),y+r*(k*.08));ctx.lineTo(x+r*(.58-k*.09),y+r*(k*.08));ctx.fill();}};
 const forest=currentMap.terrain==='forest';
 for(let i=0;i<(forest?115:78);i++){
  const side=i%2,xx=side?640+rr()*245:18+rr()*245,yy=35+rr()*535;
  const size=forest?11+rr()*14:8+rr()*12;
  if(i%5===0){ctx.fillStyle=palette[3]+'e8';ctx.beginPath();ctx.ellipse(xx,yy,size*1.3,size*.65,rr(),0,Math.PI*2);ctx.fill();ctx.strokeStyle=palette[2];ctx.lineWidth=1;ctx.stroke();}
  else paintPine(xx,yy,size);
 }
 // Supply caches and the small visual landmarks vary across campaign years.
 for(const [x,y] of [[267,208],[628,412],[267,465],[625,145]]){
  ctx.fillStyle='#393c38';ctx.fillRect(x-13,y+6,28,9);
  ctx.fillStyle='#796c55';ctx.fillRect(x-11,y-2,24,13);
  ctx.strokeStyle='#bb9b73';ctx.lineWidth=1.5;ctx.strokeRect(x-11,y-2,24,13);
  ctx.beginPath();ctx.moveTo(x-11,y-2);ctx.lineTo(x+13,y+11);ctx.moveTo(x+13,y-2);ctx.lineTo(x-11,y+11);ctx.stroke();
 }
}
const ROUTE_HINT_COLORS={boss:'#e7ba77',left:'#d7a377',right:'#96c5c5'};
function routeHintLanes(){return legacyMapActive||compactMapActive?['boss']:['boss','left','right'];}
function drawTrack(){
 ctx.save();ctx.lineWidth=2;ctx.lineCap='round';ctx.lineJoin='round';
 for(const lane of routeHintLanes()){
  const [x,y]=pathAt(0,lane),[nx,ny]=pathAt(20,lane);
  ctx.save();ctx.translate(nx,ny);ctx.rotate(Math.atan2(ny-y,nx-x));
  ctx.strokeStyle=ROUTE_HINT_COLORS[lane];ctx.beginPath();
  ctx.moveTo(-20,0);ctx.lineTo(0,0);ctx.moveTo(-5,-4);ctx.lineTo(0,0);ctx.lineTo(-5,4);ctx.stroke();ctx.restore();
 }
 ctx.restore();
}
function drawRangeRoutes(x,y,r){
 ctx.save();ctx.lineWidth=2;ctx.globalAlpha=.74;ctx.setLineDash([5,5]);
 ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.clip();
 for(const lane of routeHintLanes()){
  ctx.strokeStyle=ROUTE_HINT_COLORS[lane];ctx.beginPath();
  ROUTES[lane].points.forEach(([px,py],i)=>i?ctx.lineTo(px,py):ctx.moveTo(px,py));
  ctx.closePath();ctx.stroke();
 }
 ctx.restore();
}
// 1~5 symbolic troop silhouettes; this communicates increasing formation size,
// NOT exact soldiers. Every fighting class has a distinct weapon/staff/kit silhouette.
const TROOP_OFFSETS={
 1:[[0,0]], 2:[[-5,1],[5,1]], 3:[[0,-6],[-7,6],[7,6]],
 4:[[-7,-6],[7,-6],[-7,6],[7,6]],
 5:[[0,-9],[-9,-3],[9,-3],[-6,8],[6,8]]
};

function drawTrooper(x,y,unitType,c){
 ctx.save();ctx.translate(Math.round(x),Math.round(y));
 // miniature shadow, boots, tunic and helmet; 1 canvas unit = a pixel on source canvas
 ctx.fillStyle='#091b24b7';ctx.fillRect(-4,5,9,3);
 ctx.fillStyle='#273b43';ctx.fillRect(-3,3,2,4);ctx.fillRect(1,3,2,4);
 ctx.fillStyle=c;ctx.fillRect(-3,-4,7,8);
 ctx.fillStyle='#f2dcba';ctx.fillRect(-2,-9,5,5);
 ctx.fillStyle=unitType==='mage'?'#8667af':unitType==='scout'?'#28695f':'#57626e';
 ctx.fillRect(-3,-10,7,3);
 ctx.strokeStyle='#e5d6b2';ctx.lineWidth=1.3;
 if(unitType==='archer'||unitType==='scout'||unitType==='formation'||unitType==='runic_marksman'){
  ctx.beginPath();ctx.arc(6,-1,4,-Math.PI/2,Math.PI/2);ctx.stroke();
  ctx.beginPath();ctx.moveTo(6,-5);ctx.lineTo(6,3);ctx.moveTo(3,-1);ctx.lineTo(10,-1);ctx.stroke();
  if(unitType==='runic_marksman'){ctx.fillStyle='#b8d5ff';ctx.fillRect(9,-6,3,3);ctx.fillRect(-5,-11,4,3);}
 }else if(unitType==='spear'||unitType==='vanguard_supply'){
  ctx.beginPath();ctx.moveTo(6,6);ctx.lineTo(6,-11);ctx.stroke();
  ctx.fillStyle='#d8e5dd';ctx.beginPath();ctx.moveTo(6,-15);ctx.lineTo(3,-10);ctx.lineTo(9,-10);ctx.fill();
  ctx.fillStyle='#7789a3';ctx.fillRect(-6,-1,4,6);
  if(unitType==='vanguard_supply'){ctx.fillStyle='#e1b781';ctx.fillRect(-7,-3,5,7);ctx.fillStyle='#e9daba';ctx.fillRect(-5,-1,2,4);}
 }else if(unitType==='crossbow'){
  ctx.beginPath();ctx.moveTo(2,-1);ctx.lineTo(10,-1);ctx.moveTo(6,-5);ctx.lineTo(6,3);ctx.stroke();
  ctx.fillStyle='#bb9169';ctx.fillRect(3,-2,7,3);
 }else if(unitType==='engineer'){
  ctx.fillStyle='#bd8e68';ctx.fillRect(3,0,8,5);ctx.fillStyle='#ded0b3';ctx.fillRect(8,-4,5,6);
 }else if(unitType==='dwarf'){
  ctx.fillStyle='#4e6068';ctx.fillRect(-3,-10,8,4);ctx.fillStyle='#d2ba91';ctx.fillRect(-4,-10,10,2);ctx.strokeStyle='#8c654b';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(5,6);ctx.lineTo(9,-9);ctx.stroke();ctx.fillStyle='#c3c9c7';ctx.fillRect(5,-11,9,6);ctx.strokeStyle='#80929b';ctx.strokeRect(5,-11,9,6);
 }else if(unitType==='supply'){
  ctx.fillStyle='#ba996e';ctx.fillRect(4,-3,8,9);ctx.fillStyle='#f3d2a5';ctx.fillRect(7,-3,2,9);
 }else if(unitType==='mage'||unitType==='arcane_support'){
  ctx.strokeStyle='#d9b2f4';ctx.beginPath();ctx.moveTo(7,5);ctx.lineTo(7,-10);ctx.stroke();
  ctx.fillStyle='#edd7fc';ctx.fillRect(5,-12,4,4);ctx.fillStyle='#9d78cb';ctx.fillRect(-4,4,9,3);
 }
 ctx.restore();
}
// The commander is a single visually dominant hero, flanked by two retainers.
// A unique class crest, pennant and mantle distinguish it from generic tier-V formations.
function drawLegendCommander(x,y,u){
 const c=type(u.type).c,crest=LEGEND_SIGILS[u.type]||'✦';
 ctx.save();ctx.translate(x,y);
 const pulse=0.5+0.5*Math.sin(performance.now()/650);
 ctx.globalAlpha=.20+.16*pulse;ctx.fillStyle='#ffdf9b';ctx.beginPath();ctx.ellipse(0,0,24,20,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
 // two small retainers place the central hero in a recognizable formation
 ctx.globalAlpha=.62;drawTrooper(-13,7,u.type,c);drawTrooper(13,7,u.type,c);ctx.globalAlpha=1;
 ctx.fillStyle='#e6bb78';ctx.beginPath();ctx.moveTo(-7,-8);ctx.lineTo(-15,7);ctx.lineTo(0,12);ctx.lineTo(15,7);ctx.lineTo(7,-8);ctx.closePath();ctx.fill();
 ctx.save();ctx.translate(0,-3);ctx.scale(1.34,1.34);drawTrooper(0,0,u.type,c);ctx.restore();
 // distinct head crest and gold trim
 ctx.fillStyle='#ffe4a8';ctx.fillRect(-5,-17,10,3);ctx.fillRect(-1,-21,3,5);
 ctx.strokeStyle='#ffdf9b';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(-19,-23);ctx.lineTo(-19,8);ctx.stroke();
 ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(-19,-23);ctx.lineTo(-9,-20);ctx.lineTo(-19,-15);ctx.closePath();ctx.fill();
 ctx.font='bold 16px system-ui';ctx.fillStyle='#ffe5ad';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(crest,17,-16);
 ctx.restore();
}
// v0.72: one immutable-by-convention positional snapshot for all visual badges in a frame.
// Memoize the isolation check by enemy identity; combat rules and actual targeting are untouched.
function buildSpecialCombatFrame(){
 const alive=game.enemies.filter(e=>e.hp>0),points=new Map(alive.map(e=>[e,enemyPoint(e)]));
 const isolatedCache=new Map();
 function isolated(e){
  if(isolatedCache.has(e))return isolatedCache.get(e);
  const xy=points.get(e);if(!xy)return false;
  const result=!alive.some(t=>{if(t===e)return false;const p=points.get(t);return Math.hypot(p[0]-xy[0],p[1]-xy[1])<90;});
  isolatedCache.set(e,result);return result;
 }
 return {alive,points,isolated};
}
// Read-only instantaneous conditions; a projectile can still resolve differently on impact.
function specialCombatView(u,frame=null){
 if(!game||!isSpecial(u)||!POS[u.slot])return null;
 const state=frame||buildSpecialCombatFrame(),alive=state.alive;
 const range=unitRange(u),anchor=POS[u.slot];
 const near=(e,pos,r)=>{const xy=state.points.get(e);return Math.hypot(xy[0]-pos[0],xy[1]-pos[1])<r;};
 const attackers=game.units.filter(a=>a!==u&&POS[a.slot]&&type(a.type)?.dmg>0&&Math.hypot(POS[a.slot][0]-anchor[0],POS[a.slot][1]-anchor[1])<range);
 if(u.type==='formation'){
  const fired=Math.max(0,Math.floor(u.volleyShots||0))%3,left=3-fired;
  return {badge:'제압 '+fired+'/3',active:false,ready:left===1,
   title:'제압탄 준비',detail:'세 번째 발사까지 '+left+'발 · 맞은 적 주변 최대 '+(game?.specialSynergyVersion===1&&u.tier>=4?5:4)+'개체 제압 시도'+(game?.specialSynergyVersion===1&&u.tier>=3?' · 추가 화살 '+(u.tier>=5?2:1)+'발':''),
   note:'실제 제압은 투사체 명중 시 적용하며, 이미 제압 면역 중인 적은 제외됩니다.'};
 }
 if(u.type==='arcane_support'){
  const focused=attackers.filter(a=>alive.some(e=>(e.slow>0||e.suppressed>0||e.mark>0)&&near(e,POS[a.slot],unitRange(a))));
  return {badge:focused.length?'공명 '+focused.length:'지원 '+attackers.length,active:focused.length>0,
   title:focused.length?'공명 조건 충족':'기본 지원',
   detail:'사거리 내 공격 아군 '+attackers.length+'기 · 공명 조건 충족 '+focused.length+'기',
   note:'아군의 사거리 안에 둔화·제압·표식 적이 있어야 추가 공명이 붙습니다. 같은 계열의 지원 효과는 단순 합산되지 않습니다.'};
 }
 if(u.type==='runic_marksman'){
  const inside=alive.filter(e=>near(e,anchor,range));
  const isolated=inside.filter(state.isolated);
  return {badge:isolated.length?'고립 '+isolated.length:'고립 0',active:isolated.length>0,
   title:isolated.length?'고립 목표 포착':'고립 목표 없음',
   detail:'사거리 내 적 '+inside.length+'개체 · 현재 고립 조건 '+isolated.length+'개체',
   note:'반경 90 내 적이 없는 고립 대상에 추가 피해. '+(game?.specialSynergyVersion===1?'근처 적 1~2기에는 작은 마력 잔향을 가합니다. ':'')+'최종 판정은 명중 순간입니다.'};
 }
 if(u.type==='vanguard_supply'){
  const nearRadius=125+8*Math.max(0,Math.min(3,u.tier-2));
  const threat=alive.some(e=>near(e,anchor,nearRadius));
  return {badge:threat&&attackers.length?'전열 ON':'전열 대기',active:threat&&attackers.length>0,
   title:threat&&attackers.length?'전열 지원 조건 충족':'전열 지원 대기',
   detail:'전열 접근 적 '+(threat?'있음':'없음')+' · 지원 범위 내 공격 아군 '+attackers.length+'기',
   note:(game?.specialSynergyVersion===1?'타격 둔화·낮은 상시 공속 지원을 유지하며, ':'')+'근처 적 접근 시 아군 피해 강화. 자신 제외, 동종 중복 불가.'};
 }
 return null;
}
function specialCombatHtml(u,view=null){const v=view||specialCombatView(u);if(!v)return '';
 return '<div class="specialCombatStatus '+(v.active?'live':v.ready?'ready':'waiting')+'"><strong>'+escapeHtml(v.title)+'</strong><div>'+escapeHtml(v.detail)+'</div><small>'+escapeHtml(v.note)+'</small></div>';
}
// A read-only mobile summary. Retains <details> open state across updates; no new battle state or RNG.
function refreshMobileSpecialPeek(u,status){
 const el=$('mobileSpecialPeek');if(!el)return;
 const visible=!menuOpen&&!endOpen&&selectedReserve==null&&u&&isSpecial(u)&&status;
 el.hidden=!visible;
 if(!visible)return;
 el.classList.toggle('live',!!status.active);
 el.classList.toggle('ready',!!status.ready);
 const fields=[['mobileSpecialName',type(u.type).short+' '+toRoman(u.tier)],['mobileSpecialBadge',status.badge],['mobileSpecialDetail',status.detail],['mobileSpecialNote',status.note]];
 for(const [id,value] of fields){const target=$(id);if(target.textContent!==value)target.textContent=value;}
}
function drawSpecialCombatBadges(){
 if(!game)return;
 const specials=game.units.filter(u=>isSpecial(u)&&POS[u.slot]);
 if(!specials.length)return;
 const frame=buildSpecialCombatFrame();
 for(const u of specials){
  const status=specialCombatView(u,frame),pos=POS[u.slot];if(!status)continue;
  const left=u.slot%2===0?pos[0]-88:pos[0]+30,top=pos[1]-8;
  ctx.save();ctx.fillStyle=status.active?'#17473a':status.ready?'#58452b':'#273944';
  ctx.strokeStyle=status.active?'#9debd3':status.ready?'#ebd19e':'#82a4ab';ctx.lineWidth=1;
  ctx.fillRect(left,top,58,16);ctx.strokeRect(left,top,58,16);
  ctx.fillStyle=status.active?'#e1fff4':status.ready?'#ffedc1':'#c0d6d9';
  ctx.font='bold 10px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(status.badge,left+29,top+8);ctx.restore();
 }
}
function drawSlot(i){
 const [x,y]=POS[i],u=getUnit(i),sel=selected===i,compat=selected>=0&&pairable(getUnit(selected),u)&&selected!==i;
 ctx.save();
 if(!legacyMapActive){ctx.translate(x,y);ctx.scale(.77,.77);ctx.translate(-x,-y);}
 if(isSlotBlocked(i)){
  ctx.fillStyle='#202a2b';ctx.fillRect(x-28,y-25,56,53);
  ctx.fillStyle=currentMap.terrain==='blizzard'?'#849aab':currentMap.terrain==='forest'?'#375b49':'#7c7167';
  ctx.beginPath();ctx.moveTo(x-25,y+20);ctx.lineTo(x-14,y-9);ctx.lineTo(x-2,y+6);ctx.lineTo(x+9,y-23);ctx.lineTo(x+26,y+20);ctx.closePath();ctx.fill();
  ctx.strokeStyle='#ded6bb';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-17,y-8);ctx.lineTo(x-13,y-15);ctx.moveTo(x+5,y-10);ctx.lineTo(x+9,y-23);ctx.stroke();
  ctx.fillStyle='#efe6d2';ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.fillText('×',x,y+12);ctx.restore();return;
 }
 ctx.fillStyle='#0b232eaa';ctx.fillRect(x-28,y-25,56,53);ctx.fillStyle=u?'#32464b':'#334d5088';ctx.fillRect(x-24,y-21,48,45);
 ctx.strokeStyle=sel?'#f8d89f':mergeSlots.includes(i)?'#81f0ae':compat?'#83d4b0':u?'#79949b':'#71878b80';ctx.lineWidth=sel?3:compat?2:1.5;ctx.strokeRect(x-24,y-21,48,45);
 const specialField=slotFieldTrait(i);if(specialField){ctx.save();ctx.strokeStyle=specialField.color;ctx.lineWidth=3;ctx.setLineDash([5,3]);ctx.strokeRect(x-29,y-26,58,55);ctx.setLineDash([]);ctx.fillStyle='#0f2327';ctx.fillRect(x-29,y-31,58,15);ctx.fillStyle=specialField.color;ctx.font='bold 10px system-ui';ctx.textAlign='center';ctx.fillText(specialField.name,x,y-20);ctx.restore();}
 if(!u){
  if(selectedReserve!=null&&game.reserves.some(r=>r.id===selectedReserve)){
   if(slotHintIds.includes(i)){ctx.strokeStyle='#e5bf77';ctx.lineWidth=3;ctx.strokeRect(x-26,y-23,52,49);}
   ctx.fillStyle='#66ba8d30';ctx.beginPath();ctx.arc(x,y,21,0,Math.PI*2);ctx.fill();
   ctx.strokeStyle='#a3eabb';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,22,0,Math.PI*2);ctx.stroke();
   ctx.fillStyle='#d7f4df';ctx.textAlign='center';ctx.font='bold 12px system-ui';ctx.fillText(String(i+1),x,y+4);
  }else{ctx.strokeStyle='#bdcec5';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x-7,y);ctx.lineTo(x+7,y);ctx.moveTo(x,y-7);ctx.lineTo(x,y+7);ctx.stroke();}
  ctx.restore();return;}
 const t=type(u.type),offsets=TROOP_OFFSETS[Math.min(u.tier,5)]||TROOP_OFFSETS[1];
 ctx.fillStyle=t.c+'38';ctx.beginPath();ctx.arc(x,y,19,0,Math.PI*2);ctx.fill();if(u.tier===6){ctx.save();ctx.strokeStyle='#ffe0a0';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,25,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#fff3b4';ctx.font='bold 16px system-ui';ctx.textAlign='center';ctx.fillText('★',x,y-31);ctx.restore();}
 if(u.tier>=4){ctx.strokeStyle=u.tier===6?'#e6c37d':'#91cbb9';ctx.lineWidth=u.tier===6?2:1.4;ctx.beginPath();ctx.arc(x,y,20,0,Math.PI*2);ctx.stroke();}
 // Rear soldiers first, front soldiers last. Each unit remains inside its own saved numbered field slot.
 if(!reworkDrawUnit(u,x,y)){if(u.tier===6)drawLegendCommander(x,y,u);else for(const [dx,dy] of offsets.slice().sort((a,b)=>a[1]-b[1]))drawTrooper(x+dx,y+dy,u.type,t.c);}
 if(u.tier>=3&&u.tier<6){ctx.fillStyle='#5b4330';ctx.fillRect(x+16,y-28,2,15);ctx.fillStyle=u.tier>=5?'#efd39b':t.c;ctx.beginPath();ctx.moveTo(x+18,y-28);ctx.lineTo(x+28,y-25);ctx.lineTo(x+18,y-20);ctx.fill();}
 ctx.fillStyle='#071b20e8';ctx.fillRect(x-17,y+18,34,13);
 ctx.fillStyle='#f2deb6';ctx.font='bold 10px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(toRoman(u.tier),x,y+25);
 if(u.tier===5&&game.fusionReworkVersion!==1){
  const isB=u.vBranch==='B';ctx.save();ctx.translate(x+19,y-17);
  ctx.fillStyle=isB?'#9adbe3':'#f1c683';ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=2;
  if(isB){ctx.beginPath();ctx.arc(0,0,7,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.moveTo(-11,0);ctx.lineTo(-5,0);ctx.moveTo(5,0);ctx.lineTo(11,0);ctx.moveTo(0,-11);ctx.lineTo(0,-5);ctx.moveTo(0,5);ctx.lineTo(0,11);ctx.stroke();}
  else{ctx.beginPath();ctx.moveTo(-8,6);ctx.lineTo(0,-9);ctx.lineTo(8,6);ctx.closePath();ctx.fill();ctx.fillStyle='#654d30';ctx.fillRect(-2,-3,4,5);}
  ctx.restore();}

 ctx.restore();
}
// Strongly differentiated silhouettes at small scales. No third-party character sprites required.
// Stable mapping to the five already implemented abilities. These texts do not grant new powers.
const BOSS_TELL={
 charge:{icon:'➤',effect:'보스 이동속도 ×1.45 · 약 3.5초',shape:'돌진형'},
 ice:{icon:'❄',effect:'보스 받는 피해 ×0.82 · 약 4초',shape:'빙갑형'},
 hunt:{icon:'◈',effect:'보스 속도 ×1.25 · 주변 야수/잠복형 ×1.23',shape:'수림 추적형'},
 crack:{icon:'◆',effect:'보스 받는 피해 ×1.45 · 인근 중갑 마물 ×1.22',shape:'암반 균열형'},
 march:{icon:'⚑',effect:'근처 마물 진군속도 ×1.18 · 약 3.5초',shape:'침공 지휘형'}
};
function bossTelegraphModel(timedBoss){
 if(!game||(game.status!=='playing'&&!(timedBoss&&game.status==='paused')))return null;
 const e=timedBoss||game.enemies.find(x=>x.boss&&x.hp>0);
 const skill=BOSS_TELL[activeBoss().bossTrait];
 if(e){
  const active=+(e.abilityActive||0)>0;
  const left=Math.max(0,Number.isFinite(e.abilityTime)?e.abilityTime:7);
  const duration=(e.abilityUses||0)?13:7;
  const warn=!active&&left<=3;
  return {stage:active?'active':warn?'warning':'ready',name:activeBoss().bossName,skill:activeBoss().bossSkill,effect:skill.effect,icon:skill.icon,remaining:active?Math.max(0,e.abilityActive):left,progress:active?Math.min(1,e.abilityActive/(activeBoss().bossTrait==='crack'?5:activeBoss().bossTrait==='ice'?4:3.5)):Math.min(1,1-left/duration),uses:e.abilityUses||0};
 }
 const approaching=game.waves.find(q=>q.bossDue);
 if(approaching)return {stage:'incoming',name:activeBoss().bossName,skill:activeBoss().bossSkill,effect:skill.effect,icon:skill.icon,remaining:Math.max(0,approaching.bossTime),progress:Math.min(1,1-approaching.bossTime/13)};
 return null;
}
function refreshBossClock(boss=nextBossDeadline()){
 const hud=$('bossLimitHud');if(!hud||EDL_WATCH_CHILD)return;
 hud.hidden=menuOpen||endOpen||!boss;
 if(!hud.hidden){
  const left=Math.max(0,Math.ceil(boss.bossDeadline-game.elapsed-1e-8));
  const label=boss.sourceWave+'공세 보스 · 체력 '+Math.ceil(100*boss.hp/boss.max)+'%';
  const time='격퇴 제한 '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+(left<=30?' · 임박':'');
  if(hud.firstElementChild.textContent!==label)hud.firstElementChild.textContent=label;
  if(hud.lastElementChild.textContent!==time)hud.lastElementChild.textContent=time;
  hud.dataset.urgent=String(left<=30);
 }
}
function refreshResultView(){
 const result=$('endOverlay'),again=$('reopenEndBtn');
 if(!again||EDL_WATCH_CHILD)return;
 const finished=game.status==='defeat'||game.status==='victory';
 again.hidden=menuOpen||endOpen||!finished;
 if(!endOpen){delete result.dataset.cause;return;}
 const defeated=game.status==='defeat'&&!game.voluntaryWithdrawal;
 const timedOut=defeated&&Number.isInteger(game.bossTimeoutWave);
 const cause=timedOut?'boss-time':defeated&&game.enemies.length>=game.enemyCap?'enemy-cap':'other';
 if(result.dataset.cause===cause)return;
 result.dataset.cause=cause;result.querySelector('.dialog').scrollTop=0;
 const summary=$('endOutcome');summary.hidden=cause==='other';
 if(summary.hidden)return;
 const completed=confirmedCompletedWave();
 $('endTag').textContent=timedOut?'보스 시간 초과':'마물 한도 도달';
 summary.textContent=(timedOut?game.bossTimeoutWave+'공세 보스 생존':'생존 마물 '+game.enemies.length+' / '+game.enemyCap+'기')+
  ' · 완료 '+completed+'공세 · 도달 '+game.wave+'공세';
 if(timedOut){
  $('endDesc').textContent=game.bossTimeoutWave+'공세 보스가 제한 시간까지 살아 있었습니다. 완료 공세 '+
   completed+' (도달 '+game.wave+'공세) / 처치 '+game.kills+' / 보스 격퇴 '+game.bossKills+
   (game.wave50Cleared?' · 50공세 방어 성공 기록 보존.':'');
 }
}
function refreshBossTelegraph(){
 const timedBoss=nextBossDeadline();
 refreshBossClock(timedBoss);
 const panel=$('bossTelegraph'),m=bossTelegraphModel(timedBoss);panel.hidden=!m;
 if(!m)return;
 panel.classList.toggle('warning',m.stage==='warning'||m.stage==='incoming'&&m.remaining<=3);
 panel.classList.toggle('active',m.stage==='active');
 $('bossTelegraphTitle').textContent=m.name;
 $('bossTelegraphIcon').textContent=m.icon;
 $('bossTelegraphSkill').textContent=m.skill;
 $('bossTelegraphEffect').textContent=m.effect;
 $('bossTelegraphTimer').textContent=m.stage==='incoming'?'보스 출현까지 '+m.remaining.toFixed(1)+'초':m.stage==='active'?'능력 발동 중 · '+m.remaining.toFixed(1)+'초 남음':m.stage==='warning'?'주의! 능력 발동까지 '+m.remaining.toFixed(1)+'초':'다음 능력까지 '+m.remaining.toFixed(1)+'초';
 $('bossTelegraphFill').style.width=(Math.min(1,Math.max(0,m.progress))*100).toFixed(1)+'%';
}
// Each silhouette is independently recognizable even without its hue.
// Draws only Canvas pixels; e.r/hp/hitboxes and ability timer are unchanged.
function drawBossSilhouette(e,polygon){
 const r=e.r,trait=activeBoss().bossTrait;
 if(trait==='charge'){
  // Broad charging wedge, downward tusks and heavy shoulder plates.
  polygon([[-r*1.45,-r*.12],[-r*.9,-r*.85],[0,-r*1.1],[r*.8,-r*.7],[r*1.65,r*.18],[r*.8,r*.75],[-r*.6,r*.84]],'#b87053');
  polygon([[-r*.9,-r*.42],[-r*1.3,-r*1.55],[-r*.33,-r*.9]],'#f2b977');polygon([[r*.7,-r*.5],[r*1.28,-r*1.4],[r*.34,-r*.8]],'#f2b977');
  polygon([[-r*.63,r*.25],[-r*.97,r*1.25],[-r*.1,r*.64]],'#ead9b7');polygon([[r*.55,r*.3],[r*1.02,r*1.17],[r*.16,r*.6]],'#ead9b7');
  polygon([[-r*.43,-r*.55],[r*.43,-r*.55],[r*.25,r*.11],[-r*.24,r*.11]],'#5c3e3e');
 }else if(trait==='ice'){
  // Radial shield blocks and long crystalline spines.
  polygon([[0,-r*1.6],[r*.65,-r*.95],[r*1.25,-r*.33],[r*.85,r*.92],[0,r*1.15],[-r*.85,r*.92],[-r*1.25,-r*.33],[-r*.65,-r*.95]],'#76b4c5');
  polygon([[-r*.35,-r*.25],[-r*.95,-r*1.65],[0,-r*.75]],'#d7f7ff');polygon([[r*.23,-r*.35],[r*.95,-r*1.65],[r*.85,-r*.18]],'#eefaff');
  polygon([[-r*.6,-r*.65],[0,-r*1.2],[r*.6,-r*.65],[r*.57,r*.5],[0,r*.88],[-r*.57,r*.5]],'#c2e8f6');
  ctx.strokeStyle='#6797bb';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(-r*.34,0);ctx.lineTo(0,r*.8);ctx.lineTo(r*.37,r*.18);ctx.stroke();
 }else if(trait==='hunt'){
  // Low quadruped with long hooked claws and antler-like tracking feelers.
  polygon([[-r*1.5,r*.15],[-r*.85,-r*.72],[r*.3,-r*.62],[r*1.45,-r*.1],[r*.72,r*.5],[-r*.7,r*.6]],'#99616e');
  polygon([[r*.58,-r*.55],[r*1.33,-r*1.45],[r*.45,-r*.95]],'#e8b7bd');polygon([[-r*.4,-r*.6],[-r*1.07,-r*1.42],[-r*.78,-r*.44]],'#dcb1b2');
  for(const x of [-r*.9,0,r*.9])polygon([[x,r*.2],[x-r*.3,r*1.12],[x+r*.12,r*.55]],'#e9c8ab');
  ctx.strokeStyle='#e0bbba';ctx.lineWidth=2.1;ctx.beginPath();ctx.moveTo(-r*.5,-r*.6);ctx.lineTo(-r*.8,-r*1.8);ctx.lineTo(-r*1.4,-r*1.95);ctx.moveTo(r*.5,-r*.6);ctx.lineTo(r*.8,-r*1.7);ctx.lineTo(r*1.33,-r*1.9);ctx.stroke();
 }else if(trait==='crack'){
  // Square, armored walker. Strong angular shell and a glowing fracture.
  polygon([[-r*1.24,-r*.85],[r*1.2,-r*.85],[r*1.3,r*.84],[-r*1.28,r*.84]],'#8d7a68');
  for(const x of [-r*.85,r*.48]){ctx.fillStyle='#68594c';ctx.fillRect(x,-r*.32,r*.38,r*1.2);}
  polygon([[-r*1.1,-r*.65],[0,-r*1.3],[r*1.1,-r*.65],[r*.85,r*.4],[-r*.9,r*.4]],'#b29a83');
  ctx.strokeStyle='#ffe3a6';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-r*.27,-r*1.15);ctx.lineTo(r*.25,-r*.5);ctx.lineTo(-r*.15,-r*.05);ctx.lineTo(r*.52,r*.8);ctx.stroke();
 }else{
  // Command standard on a giant marcher, red double banners and oversized shield.
  polygon([[-r*1.03,-r*.7],[-r*.34,-r*1.1],[r*.75,-r*.88],[r*1.13,r*.73],[-r*1.07,r*.73]],'#aa7161');
  polygon([[-r*.7,-r*.48],[-r*.4,-r*1.3],[r*.37,-r*1.3],[r*.72,-r*.48]],'#e6ad89');
  polygon([[r*.25,-r*.4],[r*1.1,-r*.66],[r*1.3,r*.9],[r*.38,r*.92]],'#774749');
  ctx.strokeStyle='#ecd7b0';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(-r*1.18,-r*1.65);ctx.lineTo(-r*1.18,r*.8);ctx.moveTo(r*1.26,-r*1.64);ctx.lineTo(r*1.26,r*.73);ctx.stroke();
  polygon([[-r*1.18,-r*1.65],[-r*.43,-r*1.38],[-r*1.18,-r*.96]],'#db795e',false);polygon([[r*1.26,-r*1.64],[r*.43,-r*1.36],[r*1.26,-r*.94]],'#f3be7d',false);
 }
 // Eyes and command insignia remain anchored on common collision center.
 ctx.fillStyle='#151a22';ctx.fillRect(-9,-4,6,4);ctx.fillRect(4,-4,6,4);
 ctx.fillStyle='#f9e8c0';ctx.fillRect(-8,-3,3,2);ctx.fillRect(5,-3,3,2);
 ctx.fillStyle='#fff0c5';ctx.font='bold 14px system-ui';ctx.textAlign='center';ctx.fillText('♛',0,12);
}
function drawBossTimingRing(e){
 if(!e.boss)return;
 const r=e.r,active=e.abilityActive>0,remaining=Math.max(0,+e.abilityTime||0);
 const warn=!active&&remaining<=3;
 if(!active&&!warn)return;
 const radius=r+12,progress=active?Math.min(1,e.abilityActive/(activeBoss().bossTrait==='crack'?5:activeBoss().bossTrait==='ice'?4:3.5)):1-remaining/3;
 ctx.strokeStyle='#1b2930';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.stroke();
 ctx.strokeStyle=active?'#fce6b7':'#ff9e72';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,radius,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.max(.02,Math.min(1,progress)));ctx.stroke();
 ctx.font='bold 11px system-ui';ctx.fillStyle=active?'#fff2c7':'#ffe2b3';ctx.textAlign='center';ctx.fillText(active?'발동':Math.max(1,Math.ceil(remaining))+'초',0,-r-22);
}
// Each map has a recognisable accessory that sits on top of the unchanged type silhouette.
// This is visual-only: it does not alter the enemy's class, attack, speed, armor or hit circle.
function drawOrdinaryMapDetail(e){
 const r=e.r;
 ctx.lineWidth=1.6;ctx.lineCap='round';
 if(currentMap.id==='pass1786'){
  // Pale, snow-frosted shoulder lining; identifying collar on every species.
  ctx.strokeStyle='#d5e5d9';ctx.beginPath();ctx.moveTo(-r*.7,r*.3);ctx.lineTo(-r*.3,r*.55);ctx.lineTo(r*.25,r*.6);ctx.lineTo(r*.65,r*.25);ctx.stroke();
 }else if(currentMap.id==='supply1787'){
  // Twin crystalline ice spurs, distinct from the species silhouette.
  ctx.strokeStyle='#d2f6ff';ctx.beginPath();ctx.moveTo(-r*.52,-r*.8);ctx.lineTo(-r*.84,-r*1.27);ctx.lineTo(-r*.32,-r*1.03);ctx.moveTo(r*.45,-r*.77);ctx.lineTo(r*.8,-r*1.27);ctx.lineTo(r*.22,-r*.98);ctx.stroke();
 }else if(currentMap.id==='woods1788'){
  // Forked foliage streak on backs, readable by shape not color alone.
  ctx.strokeStyle='#a5e5a6';ctx.beginPath();ctx.moveTo(-r*.52,r*.4);ctx.lineTo(0,r*.12);ctx.lineTo(r*.46,r*.48);ctx.moveTo(0,r*.12);ctx.lineTo(.5,-r*.45);ctx.stroke();
 }else if(currentMap.id==='stone1789'){
  // Two iron-stone plate rivets.
  ctx.fillStyle='#eddbb7';ctx.fillRect(-r*.6,r*.1,3,4);ctx.fillRect(r*.26,r*.1,3,4);
  ctx.strokeStyle='#9e8b72';ctx.strokeRect(-r*.65,-r*.2,r*1.3,r*.75);
 }else{
  // Invasion-front knot and insignia, not a claim of organized canon units.
  ctx.strokeStyle='#f4ad94';ctx.beginPath();ctx.moveTo(-r*.42,-r*.45);ctx.lineTo(r*.35,r*.45);ctx.moveTo(r*.45,-r*.45);ctx.lineTo(-r*.38,r*.45);ctx.stroke();
 }
}
// v0.27's elite branch had no body. The five distinct v0.28 silhouettes fix it.
function drawEliteSilhouette(e,polygon){
 const r=e.r,kind=currentMap.id;
 if(kind==='pass1786'){
  polygon([[-r*1.17,r*.75],[-r*1.03,-r*.6],[-r*.22,-r*1.3],[r*.5,-r*.85],[r*1.15,-r*.1],[r*.78,r*.8]],'#b9846b');
  polygon([[-r*.92,-r*.64],[-r*1.1,-r*1.55],[-r*.13,-r*.94]],'#eee2bd');
  polygon([[r*.6,-r*.48],[r*1.2,-r*1.51],[r*.95,r*.3]],'#efc2a1');
  polygon([[-r*.62,r*.1],[0,-r*.17],[r*.56,r*.17],[0,r*.91]],'#74565c');
 }else if(kind==='supply1787'){
  polygon([[0,-r*1.5],[r*.95,-r*.7],[r*1.17,r*.56],[0,r*1.2],[-r*1.17,r*.56],[-r*.95,-r*.7]],'#c4e1ee');
  polygon([[0,-r*1.56],[r*.3,-r*.5],[0,r*.42],[-r*.3,-r*.5]],'#75b9d2');
  polygon([[-r*.62,-r*.43],[-r*1.5,-r*1.3],[-r*.87,r*.2]],'#f3fcff');
  polygon([[r*.62,-r*.43],[r*1.5,-r*1.3],[r*.87,r*.2]],'#f3fcff');
 }else if(kind==='woods1788'){
  polygon([[-r*1.05,r*.6],[-r*.66,-r*.7],[0,-r*1.12],[r*.8,-r*.48],[r*1.11,r*.83]],'#7c9b7b');
  for(const side of [-1,1]){ctx.strokeStyle='#b8d49e';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(side*r*.4,-r*.4);ctx.lineTo(side*r*1.3,-r*1.62);ctx.lineTo(side*r*1.5,-r*1.7);ctx.moveTo(side*r*1.3,-r*1.55);ctx.lineTo(side*r*1.6,-r*.9);ctx.stroke();}
  polygon([[-r*.78,r*.15],[r*.8,r*.15],[r*.45,r*.75],[-r*.3,r*.8]],'#4b6b61');
 }else if(kind==='stone1789'){
  polygon([[-r*1.2,-r*1.07],[r*1.14,-r*1.07],[r*1.25,r*.91],[-r*1.28,r*.91]],'#a99277');
  polygon([[-r*1.18,-r*.7],[0,-r*1.45],[r*1.18,-r*.7],[r*.79,r*.65],[-r*.79,r*.65]],'#d3b9a0');
  ctx.strokeStyle='#f5d8ab';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-r*.1,-r*1.18);ctx.lineTo(r*.28,-r*.43);ctx.lineTo(-r*.22,.4);ctx.lineTo(r*.5,r*.9);ctx.stroke();
 }else{
  polygon([[-r*1.1,-r*.88],[r*.4,-r*1.25],[r*1.11,-r*.53],[r*.92,r*.85],[-r*.91,r*.85]],'#c47c6b');
  polygon([[-r*.72,-r*.62],[r*.32,-r*.8],[r*.74,r*.08],[r*.32,r*.72],[-r*.66,r*.47]],'#5c4852');
  ctx.strokeStyle='#e6c19e';ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(r*.95,-r*1.57);ctx.lineTo(r*.95,r*.86);ctx.stroke();
  polygon([[r*.95,-r*1.48],[r*1.82,-r*1.18],[r*.95,-r*.9]],'#f3be85',false);
 }
 // Large crest gives a common, position-stable elite class cue on every terrain.
 ctx.fillStyle='#ffe6a9';ctx.font='bold 15px system-ui';ctx.textAlign='center';ctx.fillText('✦',0,6);
 ctx.fillStyle='#24303c';ctx.fillRect(-7,-r*.45,5,3);ctx.fillRect(3,-r*.45,5,3);
}
function refreshThreatLevel(){
 const count=game?.enemies?.length||0,max=game?.enemyCap||100,ratio=Math.min(100,Math.max(0,Math.round(count*100/max))),critical=ratio>=80,caution=ratio>=60;
 const bar=$('aliveStat');bar.classList.toggle('critical',critical);bar.classList.toggle('caution',caution&&!critical);
 const meter=$('aliveMeter');meter.setAttribute('aria-valuenow',String(ratio));$('aliveFill').style.width=ratio+'%';
 const alert=$('threatAlert');alert.hidden=!caution||game?.status!=='playing';alert.classList.toggle('critical',critical);
 const label=critical?'위험 · 붕괴 임박':'주의 · 생존 마물 급증';if($('threatAlertLabel').textContent!==label)$('threatAlertLabel').textContent=label;
 $('threatAlertText').textContent=count+'/'+max+'마리 · 남은 '+Math.max(0,max-count)+'마리';
}
function drawEnemy(e){
 const [x,y]=enemyPoint(e),r=e.r;
 ctx.save();ctx.translate(Math.round(x),Math.round(y));
 ctx.fillStyle='#10192399';ctx.beginPath();ctx.ellipse(2,r*.65,r+4,r*.48,0,0,Math.PI*2);ctx.fill();
 ctx.lineWidth=e.boss?2.8:e.elite?2.2:1.2;ctx.lineJoin='round';ctx.strokeStyle=e.boss?'#ffe0a2':e.elite?'#f0cb78':'#24343c';
 const polygon=(pts,fill,stroke=true)=>{ctx.fillStyle=fill;ctx.beginPath();pts.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.closePath();ctx.fill();if(stroke)ctx.stroke();};
 if(e.boss){
  drawBossSilhouette(e,polygon);
  if(e.abilityActive>0){
   const pulse=.65+.35*Math.sin((game?.elapsed||0)*8);
   ctx.strokeStyle=activeBoss().bossTrait==='crack'?'#f4e6aa':'#a9e9ff';ctx.globalAlpha=pulse;ctx.lineWidth=2.5;
   ctx.beginPath();ctx.arc(0,0,r+6+3*pulse,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;
  }
  drawBossTimingRing(e);
 }else if(e.elite){
  drawEliteSilhouette(e,polygon);
 }else if(e.type==='raider'){
  polygon([[-7,-6],[-3,-r],[r*.7,-7],[r,-1],[r*.65,6],[-r*.7,7],[-r,0]],e.color);
  polygon([[-6,-5],[-9,-r*1.55],[-1,-r*.85]],'#d8b596');polygon([[6,-5],[9,-r*1.55],[1,-r*.85]],'#d8b596');
  ctx.fillStyle='#f8dcb0';ctx.fillRect(-5,-2,3,2);ctx.fillRect(3,-2,3,2);
 }else if(e.type==='hound'){
  polygon([[-r,-3],[-r*1.5,-r*1.45],[-1,-r*.8],[r*.5,-r*.95],[r+3,2],[r*.3,r]],e.color);
  polygon([[r*.3,-1],[r+5,1],[r*.5,5]],'#ecd6ac');
  ctx.fillStyle='#282627';ctx.fillRect(-2,-3,3,2);
  ctx.strokeStyle='#dfc1a0';ctx.beginPath();ctx.moveTo(-3,r*.6);ctx.lineTo(-5,r+3);ctx.moveTo(r*.6,r*.45);ctx.lineTo(r*.75,r+3);ctx.stroke();
 }else if(e.type==='brute'){
  polygon([[-r*.9,-r*.7],[-r*.35,-r*1.15],[r*.7,-r],[r*1.25,-r*.25],[r*1.15,r*.65],[0,r],[-r*1.2,r*.6]],e.color);
  polygon([[-r,-r*.52],[-r*.38,-r*.85],[r*.45,-r*.82],[r,-r*.4],[r*.55,0],[-r*.6,0]],'#aca0b0');
  ctx.strokeStyle='#55495c';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-r*.35,-r*.65);ctx.lineTo(-r*.1,-.1);ctx.lineTo(r*.48,-r*.5);ctx.stroke();
  ctx.fillStyle='#ecd2be';ctx.fillRect(-5,3,4,3);ctx.fillRect(3,3,4,3);
 }else if(e.type==='scuttler'){
  ctx.strokeStyle='#d5c3a0';ctx.lineWidth=2;
  for(const side of [-1,1])for(let n=-1;n<=1;n++){ctx.beginPath();ctx.moveTo(side*4,n*3);ctx.lineTo(side*(r+5),n*6);ctx.stroke();}
  polygon([[-r*.7,-r*.65],[r*.5,-r*.7],[r,0],[r*.4,r*.7],[-r*.8,r*.5]],e.color);
  ctx.fillStyle='#fff1ce';ctx.fillRect(-4,-2,3,2);ctx.fillRect(2,-2,3,2);
 }else if(e.type==='frost'){
  polygon([[-r,-r*.1],[-r*.4,-r*1.17],[r*.4,-r*1.14],[r,r*.05],[r*.4,r],[-r*.7,r*.6]],e.color);
  polygon([[-r*.9,-r*.2],[-r*.55,-r*1.5],[0,-r*.6]],'#eefaff');
  polygon([[r*.2,-r*.65],[r*.6,-r*1.4],[r*.85,-r*.13]],'#d7f5fc');
  ctx.strokeStyle='#577e94';ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(-r*.25,-r*.6);ctx.lineTo(r*.2,0);ctx.lineTo(-r*.15,r*.7);ctx.stroke();
  ctx.fillStyle='#294858';ctx.fillRect(-3,0,6,2);
 }else if(e.type==='skulk'){
  polygon([[0,-r*1.45],[r,-r*.4],[r*.68,r*.85],[-r*.86,r*.85],[-r,-r*.4]],e.color);
  polygon([[0,-r*1.4],[r*.5,-r*.6],[-r*.5,-r*.6]],'#405b51');
  ctx.fillStyle='#dfffc0';ctx.fillRect(-4,-1,3,2);ctx.fillRect(2,-1,3,2);
 }
 if(!e.boss&&!e.elite)drawOrdinaryMapDetail(e);
 reworkDrawEnemy(e);
 const bw=e.boss?48:e.elite?36:Math.max(17,r*2.3);
 if(e.boss||e.elite||!game||game.enemies.length<70||e.hp<e.max*.95){
  ctx.fillStyle='#2a1e23';ctx.fillRect(-bw/2,-r-15,bw,4);
  ctx.fillStyle=(e.boss||e.elite)?'#ffcb7b':'#e98885';ctx.fillRect(-bw/2,-r-15,bw*cap(e.hp/e.max),4);
 }
 if(e.boss||e.elite||!game||game.enemies.length<60){const w=weaknessFor(e);if(w){ctx.fillStyle=w.kind==='magic'?'#d6b8ff':'#f4ca89';ctx.beginPath();ctx.arc(r+4,-r-6,(e.boss||e.elite)?4:2.7,0,Math.PI*2);ctx.fill();}}
 if(e.shredTime>0){ctx.strokeStyle='#f8c783';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-r-6,-r-6);ctx.lineTo(-r,-r-12);ctx.lineTo(-r+4,-r-6);ctx.stroke();}
 if(e.mark>0){ctx.strokeStyle='#9fe4df';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,r+5,0,Math.PI*2);ctx.stroke();}
 ctx.restore();
}
let hoverSlot=-1,dragReserveId=null,dragOrigin=-1,dragCoord=null,touchPreviewSlot=-1,touchPreviewKey='';
function selectedPreview(){if(!game)return null;return game.reserves.find(u=>u.id===(dragReserveId??selectedReserve))||null;}
function drawPlacementPreview(){const previewSlot=hoverSlot>=0?hoverSlot:touchPreviewSlot;if(!game||menuOpen||endOpen||previewSlot<0)return;
 if(isSlotBlocked(previewSlot))return;
 const res=selectedPreview(),u=getUnit(previewSlot),[x,y]=POS[previewSlot];
 if(res&&!u&&type(res.type).dmg)drawRangeRoutes(x,y,unitRange(res));
 if(res&&!u){const ut=type(res.type);ctx.save();ctx.globalAlpha=.55;ctx.fillStyle=ut.c+'55';ctx.fillRect(x-23,y-21,46,45);
  (reworkDrawUnit(res,x,y)||drawTrooper(x,y,res.type,ut.c));if(ut.dmg||res.type==='supply'){ctx.strokeStyle=ut.c+'99';ctx.fillStyle=ut.c+'16';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,unitRange(res),0,Math.PI*2);ctx.fill();ctx.stroke();}ctx.restore();}
 else if(!res&&!u&&dragOrigin>=0){ctx.strokeStyle='#ef8e81';ctx.strokeRect(x-26,y-24,52,49);}
 if(dragCoord&&dragOrigin>=0){const moving=getUnit(dragOrigin);if(moving){ctx.save();ctx.globalAlpha=.55;drawTrooper(dragCoord[0],dragCoord[1],moving.type,type(moving.type).c);ctx.restore();}}
}
function unitStats(u){const t=type(u.type),atk=baseDamageFor(u)*tierScale(u.tier)*tierDamageBonus(u.tier)*vDamageMultiplier(u)*heroDamageMultiplier(u)*unitFieldDamage(u)*frontlineDamageBuff(u)*engineerFieldBuff(u)/fusionShotRhythm(u),speed=t.cd?(t.cd/(buffFor(u)*heroRate(u)*roleRate232(u)*unitFieldRate(u)*growthArcherRate(u.type)*(u.tier===5&&u.vBranch==='A'&&u.type==='archer'?1.05:1)*(growthMagicTarget(u.type)?1+(game?.growth?.magicRate||0):1)*fusionShotRhythm(u))):0;
 return {t,atk,speed,range:unitRange(u),dps:speed?atk/speed:0};}

function roleText236(u){const k=roleStep232(u.tier),pct=x=>Math.round(x*100)+'%',a={archer:'자체 공속 +'+(u.tier===1?6:12)+'%',spear:'둔화 '+(u.tier===1?'1.10':'1.35')+'초',crossbow:'관통 추가 피해 '+(u.tier===1?45:55)+'%',engineer:'보스 추가 피해 +'+(u.tier===1?40:55)+'%',scout:'표식 피해 증가 +'+(u.tier===1?12:16)+'%',formation:'둔화 '+(1.05+.12*k).toFixed(2)+'초 · 광역 제압',piercer:'관통 추가 피해 '+(50+5*k)+'%',blast_arrow:'광역 추가 피해 '+(50+2.5*k)+'% · 최대 6대상',skirmish_archer:'자체 공속 +'+(4+3*k)+'%',wall_crossbow:'강적 방어 약화 '+(3.5+1.5*k)+'% · 관통 '+(50+5*k)+'%',siege_guard:'강적 추가 피해 +'+(12+4*k)+'%',watch_line:'아군 공속 +'+(10+3*k)+'%',siege_artillery:'보스 추가 피해 +'+(55+5*k)+'%',precision_support:'아군 사거리 +'+(12+4*k),field_engineer:'아군 공속 +'+(8+3*k)+'%',legend_04:'아군 공속 기본 +25%',legend_09:'아군 공속 기본 +30%'};return a[u.type]||type(u.type).description||'';}
function reworkComboInfo(u){if(!game||!u)return '';let text='<div class="reworkHoverTitle">특수능력</div><div class="reworkHoverNote">'+escapeHtml(roleText236(u))+'</div>';if(u.tier<=5){const next=u.tier===5?5.5:u.tier+1,pool=u.tier===1?REWORK_BASE_IDS:REWORK_UPPER_IDS;return text+'<div class="reworkHoverTitle">동일 타워 2기 · 무료 랜덤 '+toRoman(next)+'</div><div class="reworkHoverNote">'+pool.map(id=>escapeHtml(type(id).short)).join(' / ')+' · 각 '+(100/pool.length)+'%</div>';}if(u.tier!==5.5)return text+'<div class="reworkHoverNote">최종 등급 · 합성 없음</div>';return text+'<div class="reworkHoverTitle">전설 지정 조합 · 보급 '+supplyText(legendForgeCost())+'</div>'+REWORK_LEGEND_IDS.filter(id=>type(id).heroRecipe.includes(u.type)).map(id=>'<div class="reworkHoverItem">'+reworkArtHtml({type:id,tier:6},33)+'<span>'+escapeHtml(type(type(id).heroRecipe.find(t=>t!==u.type)).short)+' Ⅵ → '+escapeHtml(type(id).short)+(game.legendHistory?.[id]?.length?' · 제작 완료':'')+'</span></div>').join('');}
function refreshReworkCodex(){if(!game||!$('reworkRecipeBook').open)return;let rows=['<div class="reworkRecipeSubtitle">같은 종류·등급 2기 → 랜덤 상위 등급 (Ⅰ~Ⅴ 무료) · Ⅵ 지정 조합 → 전설</div>'];for(const [tier,pool] of [[1,REWORK_BASE_IDS],[2,REWORK_BASE_IDS],[3,REWORK_UPPER_IDS],[4,REWORK_UPPER_IDS],[5,REWORK_UPPER_IDS],[5.5,REWORK_UPPER_IDS]]){rows.push('<div class="reworkRecipeSubtitle">'+toRoman(tier)+'등급 · '+pool.length+'종</div><div class="reworkRecipeGrid">'+pool.map(id=>'<div class="reworkRecipeCard">'+reworkArtHtml({type:id,tier},42)+'<div><b>'+escapeHtml(type(id).short)+'</b><small>'+escapeHtml(roleText236({type:id,tier}))+'</small></div></div>').join('')+'</div>');}rows.push('<div class="reworkRecipeSubtitle">전설 12종 · 지정 Ⅵ+Ⅵ</div><div class="reworkRecipeGrid">'+REWORK_LEGEND_IDS.map(id=>'<div class="reworkRecipeCard">'+reworkArtHtml({type:id,tier:6},53)+'<div><b>'+escapeHtml(type(id).short)+'</b><small>'+type(id).heroRecipe.map(k=>escapeHtml(type(k).short)+' Ⅵ').join(' + ')+'</small><small>'+escapeHtml(roleText236({type:id,tier:6}))+'</small></div></div>').join('')+'</div>');updateMarkupIfChanged('reworkRecipeContents',rows.join(''));}
function refreshReworkMapArt(){const el=$('reworkMapArt');if(!el||!currentMap)return;let f=V121_ART_LINKS['map:'+currentMap.id],url=f&&V121_ART_DATA[f];if(url){const html='<img alt="'+escapeHtml(currentMap.name||'북방 전장')+' 분위기 참고 일러스트" src="'+url+'"/>';if(el.dataset.mapId!==currentMap.id){el.innerHTML=html;el.dataset.mapId=currentMap.id;}}else el.innerHTML='';}

function hoverInfo(slot,clientX,clientY){const el=$('unitTooltip');if(slot<0||menuOpen||endOpen){el.hidden=true;return;}
 let u=getUnit(slot),r=selectedPreview();if(!u&&r)u=r;if(!u){el.innerHTML='<strong>'+escapeHtml(fieldSlotText(slot))+'</strong>';const br=$('battle').getBoundingClientRect();el.hidden=false;el.style.left=Math.min(br.width-193,Math.max(6,clientX-br.left+14))+'px';el.style.top=Math.min(br.height-95,Math.max(8,clientY-br.top-55))+'px';return;}
 const v=unitStats(u),a=v.t.attack?ATTACK_NAMES[v.t.attack]:'지원';el.innerHTML='<strong>'+escapeHtml(u.heroName||((u.tier===5&&game.fusionReworkVersion!==1)?vLabel(u):v.t.name))+' '+toRoman(u.tier)+'</strong><div>'+a+' · '+(v.t.dmg?'공격 '+v.atk.toFixed(0)+' / '+v.speed.toFixed(2)+'초':'주변 공격속도 지원')+'</div><div>사거리 '+v.range+(v.t.dmg?' · 초당 약 '+v.dps.toFixed(1):'')+'</div><div class="sub">'+escapeHtml(fieldSlotText(slot))+'</div>'+(u.type==='supply'&&fusionBalanceEnabled()&&u.supportRelays?.length?'<div class="sub">보급 거점 승계 '+u.supportRelays.length+'곳 · 빈자리 사용 가능</div>':'')+'<div class="sub">'+escapeHtml(heroProfile(u)?heroProfile(u).skill+' · '+heroProfile(u).desc:(vSpecialty(u)?vSpecialty(u):v.t.description))+'</div>'+(isSpecial(u)?'<div class="sub">'+escapeHtml(specialCombatView(u)?.title||'')+'</div>':'')+reworkComboInfo(u);
 const br=$('battle').getBoundingClientRect();el.hidden=false;el.style.left=Math.min(br.width-193,Math.max(6,clientX-br.left+14))+'px';el.style.top=Math.min(br.height-123,Math.max(8,clientY-br.top-92))+'px';}
function locateSlot(x,y){let idx=-1,d=1e9;POS.forEach((p,i)=>{const a=Math.hypot(p[0]-x,p[1]-y);if(a<31&&a<d){idx=i;d=a;}});return idx;}
function eventPoint(e){const rect=$('battle').getBoundingClientRect();return [(e.clientX-rect.left)*W/rect.width,(e.clientY-rect.top)*H/rect.height];}

function render(){ctx.clearRect(0,0,W,H);if(!terrainCache){drawBackground();drawTrack();terrainCache=document.createElement('canvas');terrainCache.width=W;terrainCache.height=H;terrainCache.getContext('2d').drawImage(ctx.canvas,0,0);}else ctx.drawImage(terrainCache,0,0);if(selected>=0){const u=getUnit(selected);if(u){const [x,y]=POS[selected];ctx.strokeStyle=u.tier===5&&u.vBranch==='B'?'#93dff58a':'#a4e7d04a';ctx.lineWidth=1.3;ctx.fillStyle=u.tier===5&&u.vBranch==='B'?'#76d4f40a':'#a4e7d00a';ctx.beginPath();ctx.arc(x,y,unitRange(u),0,Math.PI*2);ctx.fill();ctx.stroke();}}drawBossPrepRoute();POS.forEach((_,i)=>drawSlot(i));drawSpecialCombatBadges();drawPlacementPreview();for(const e of game?game.enemies:[])drawEnemy(e);
 if(game&&selected>=0){const u=getUnit(selected);if(u&&POS[selected]){const [x,y]=POS[selected];ctx.save();ctx.strokeStyle='#f8ecc8';ctx.lineWidth=2.5;ctx.setLineDash([5,4]);ctx.strokeRect(x-27,y-25,54,50);ctx.setLineDash([]);ctx.restore();}}
 if(game){for(const b of game.shots){ctx.fillStyle=b.c;ctx.beginPath();ctx.arc(b.x,b.y,b.tier===6?5.4:b.tier===5?4.2:b.kind==='mage'?5:2.8,0,Math.PI*2);ctx.fill();}for(const p of game.fx){
 if(['legendImpact','magicImpact','eliteImpact','suppressionPulse'].includes(p.kind)){const k=cap(1-p.life/.28);ctx.globalAlpha=.72*(1-k);ctx.strokeStyle=p.kind==='legendImpact'?'#ffe3a8':p.c;ctx.lineWidth=p.kind==='legendImpact'?3:2;ctx.beginPath();ctx.arc(p.x,p.y,(p.kind==='legendImpact'?9:5)+k*(p.kind==='legendImpact'?22:13),0,Math.PI*2);ctx.stroke();if(p.kind==='legendImpact'){for(let j=0;j<4;j++){let a=j*Math.PI/2;ctx.beginPath();ctx.moveTo(p.x+Math.cos(a)*8,p.y+Math.sin(a)*8);ctx.lineTo(p.x+Math.cos(a)*(19+k*18),p.y+Math.sin(a)*(19+k*18));ctx.stroke();}}}else if(p.kind==='boss'){ctx.globalAlpha=cap(p.life/.58);ctx.strokeStyle=p.c;ctx.lineWidth=3;ctx.beginPath();ctx.arc(p.x,p.y,14+48*(1-p.life/.58),0,Math.PI*2);ctx.stroke();}else if(p.kind==='weak'){ctx.globalAlpha=cap(p.life/.32);ctx.strokeStyle=p.c;ctx.lineWidth=2.6;ctx.beginPath();ctx.arc(p.x,p.y,5+18*(1-p.life/.32),0,Math.PI*2);ctx.stroke();}else if(p.kind==='merge'){
  const k=cap(1-p.life/.88);ctx.globalAlpha=1-k;ctx.strokeStyle='#ffe0a0';ctx.lineWidth=3-k*2;
  ctx.beginPath();ctx.arc(p.x,p.y,9+k*34,0,Math.PI*2);ctx.stroke();
  ctx.strokeStyle=p.c;
  for(let j=0;j<8;j++){const angle=j*Math.PI/4;const inner=11+k*15,outer=inner+9;
   ctx.beginPath();ctx.moveTo(p.x+Math.cos(angle)*inner,p.y+Math.sin(angle)*inner);
   ctx.lineTo(p.x+Math.cos(angle)*outer,p.y+Math.sin(angle)*outer);ctx.stroke();}
 }else{ctx.strokeStyle=p.c;ctx.globalAlpha=cap(p.life/(p.kind==='hit'?.35:.17));ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(p.x,p.y,p.kind==='hit'?25*(1-p.life/.35):13*(1-p.life/.17),0,Math.PI*2);ctx.stroke();}
}ctx.globalAlpha=1;
 }
}
function updateMarkupIfChanged(id,html){const el=$(id);if(el._renderedHtml===html)return;const scroll=el.scrollTop;el.innerHTML=html;el._renderedHtml=html;el.scrollTop=scroll;}
function tierInvestmentSnapshot(){
 if(!game)return [];
 const arr=[];
 for(const tier of [3,4,6]){
  const deployed=game.units.filter(u=>groupTier(u.tier)===tier);
  const damageUnits=deployed.filter(u=>type(u.type)?.dmg>0);
  const directDps=damageUnits.reduce((n,u)=>n+unitStats(u).dps,0);
  const level=totalTierLevel(tier),limit=tierLimit(tier),cost=level>=limit?0:upgradeCost(tier);
  // Nominal direct-damage increment of this tier's NEXT +5 percentage point bonus.
  // Divide by the existing bonus to avoid overestimating at higher levels.
  const incremental=level>=limit?0:directDps*(tierNextPercent(tier)/100)/(1+tierBonusPercent(tier)/100);
  arr.push({tier,deployed:deployed.length,attackers:damageUnits.length,level,cost,directDps,incremental,per100:cost>0?incremental*100/cost:0});
 }
 return arr;
}
function updateTierInvestmentGuide(){
 const arr=tierInvestmentSnapshot(),inField=game.units.length;
 const attacking=arr.reduce((n,r)=>n+r.attackers,0);
 const canPay=arr.filter(r=>r.cost>0&&r.cost<=game.supply&&r.attackers>0);
 const best=canPay.slice().sort((a,b)=>b.per100-a.per100)[0];
 $('investmentHint').textContent='진지 '+inField+'/'+accessibleSlotCount()+' · 공격조 '+attacking+'개 · '+(best?'현재 명목 피해/보급 효율 1위 '+groupLabel(best.tier):'직접 효과가 있는 강화에 보급 또는 공격조 필요')+' · 자세한 비교는 펼쳐보기';
 if(!$('tierCoach').open)return;
 const rows=arr.map(r=>'<tr><td>'+groupLabel(r.tier)+'</td><td>'+r.attackers+'/'+r.deployed+'</td><td>'+(r.directDps?Math.round(r.directDps).toLocaleString('ko-KR'):'0')+'</td><td class="'+(r.attackers?'':'zero')+'">'+(r.level>=tierLimit(r.tier)?'MAX':'+'+r.incremental.toFixed(1))+'</td><td>'+(r.level>=tierLimit(r.tier)?'—':supplyText(r.cost))+'</td><td>'+(r.level>=tierLimit(r.tier)||r.attackers===0?'—':(r.per100*10).toFixed(2))+'</td></tr>').join('');
 updateMarkupIfChanged('tierCoachBody','<table class="coachTable" aria-label="현재 배치 기준 등급 강화별 명목 효과"><thead><tr><th>티어</th><th>공격/전체</th><th>현재 DPS</th><th>증가 DPS</th><th>비용</th><th>+DPS/100보급</th></tr></thead><tbody>'+rows+'</tbody></table><div class="coachInfo">비용은 다음 강화 1회분이며 현재 보급은 '+supplyText(game.supply)+'입니다. 지금 공격조가 없어도 미래 배치를 위한 선행 강화는 허용됩니다.</div>');
}
function refreshEndlessInvestmentUI(){
 const hint=$('endlessInvestmentHint'),controls=$('endlessInvestmentControls');if(!hint||!controls)return;
 $('endlessInvestment').hidden=unifiedUpgradeRules();if(unifiedUpgradeRules())return;
 const active=endlessInvestmentUnlocked();const enabled=game.endlessDrillEnabled===true&&(game.endlessTrialVersion===1||game.difficulty==='extreme'||(game.stairRulesVersion===2&&['vh','x'].includes(STAIR_BY_ID[game.stairStage]?.group)));
 hint.textContent=!enabled?'이 경기는 기존 규칙 유지 · 후반 전술 강화 미적용':!active?(game.endlessTrialVersion===1&&game.stairRulesVersion===2?'50공세 정복 후 51공세 해금 · 등급별 피해 +5%/회 · 최대 12회': '75공세 해금 · 기존 경기 규칙'):'해금 완료 · '+(game.endlessTrialVersion===1&&game.stairRulesVersion===2?'공세와 무관한 가격 · 강화마다 ×1.26 · 예비 보급 강제 없음':'기존 규칙 · 남겨두는 보급 '+supplyText(endlessInvestmentReserve()))+' · 기존 5단계 강화/전설 제작과 별개';
 if(!$('endlessInvestment').open)return;
 const rows=Array.from({length:6},(_,i)=>i+1).map(t=>{
  const lv=game.endlessTierResearch?.[t]||0,price=endlessInvestmentCost(t);
  const eligible=game.units.some(u=>u.tier===t&&(type(u.type)?.dmg||0)>0);
  const ready=active&&eligible&&game.supply>=price+endlessInvestmentReserve();
  return '<div class="row"><span>'+toRoman(t)+'등급 · '+lv+'회 · +'+(lv*(game.endlessTrialVersion===1?5:3))+'% · 공격조 '+game.units.filter(u=>u.tier===t&&(type(u.type)?.dmg||0)>0).length+'</span><button type="button" data-endless-tier="'+t+'" '+(ready?'':'disabled')+'>'+(Number.isFinite(price)?'강화 −'+supplyText(price):'최대 강화')+'</button></div>';
 }).join('');updateMarkupIfChanged('endlessInvestmentControls',rows);
}
// Show the actual recruitment budget and free posts before the next action.
function refreshFieldTicket(canPlay){
 const button=$('g02FieldTicket');
 if(!button)return;
 const tier=[4,3,2].find(n=>game.tickets[n]>0);
 button.hidden=!tier||!canPlay||menuOpen||confirmOpen||recallOpen||EDL_WATCH_CHILD;
 if(button.hidden)return;
 const full=game.reserves.length>=reserveCapacity();
 const label=toRoman(tier)+' 보스 지원권 '+game.tickets[tier]+'장 · '+(full?'대기 목록 가득 참':'사용 후 배치할 진지 선택');
 button.disabled=full;
 if(button.textContent!==label)button.textContent=label;
}
function refreshBossPrep(){
 const panel=$('g03BossPrep');
 if(!panel)return;
 const visible=!EDL_WATCH_CHILD&&!menuOpen&&!endOpen&&!confirmOpen&&!recallOpen&&
  game.status==='playing'&&game.wave>=3&&game.wave<10;
 panel.hidden=!visible;
 if(!visible){panel.open=false;return;}
 if(!panel.open)return;
 const arms=game.units.filter(u=>type(u.type).dmg>0).map(u=>[POS[u.slot],unitRange(u)]);
 let covered=0;const shooters=new Set(),route=ROUTES.boss,samples=96;
 for(let i=0;i<samples;i++){
  const [x,y]=pathAt(route.length*(i+.5)/samples,'boss');
  let reachable=false;
  arms.forEach(([[a,b],range],j)=>{
   if((x-a)**2+(y-b)**2<=range**2){shooters.add(j);reachable=true;}
  });
  if(reachable)covered++;
 }
 const field='현재 배치 '+shooters.size+'/'+arms.length+'개 공격조가 보스 길에 닿음 · 경로 약 '+
  Math.round(covered*100/samples)+'% 사거리 안 · 완료 '+confirmedCompletedWave()+'공세';
 const price=supplyUpgradeCost(),cost=getCost(),now=Math.floor(game.supply/cost);
 const odds=supportOdds(recruitResearchNext()).slice(1).reduce((a,b)=>a+b,0);
 const current=supportOdds().slice(1).reduce((a,b)=>a+b,0);
 const oddsText='새 모집 Ⅱ 이상 '+(+current.toFixed(2))+'% → '+(+odds.toFixed(2))+'% · 배치된 부대는 그대로';
 const cash=Number.isFinite(price)?'연구 '+supplyText(price)+' 보급 · '+(game.supply>=price?
  '지금 보급으로 모집 '+now+'회 → 연구 뒤 '+Math.floor((game.supply-price)/cost)+'회 · '+oddsText:
  '보급 부족 · 현재 보급으로 모집 '+now+'회 · '+oddsText):'모집 연구 완료';
 for(const [id,value] of [['g03BossField',field],['g03BossTradeoff',cash]]){
  const node=$(id);if(node.textContent!==value)node.textContent=value;
 }
}
function drawBossPrepRoute(){
 const panel=$('g03BossPrep');
 if(!panel?.open||panel.hidden)return;
 const points=ROUTES.boss.points;
 ctx.save();ctx.lineWidth=2;ctx.strokeStyle='#f9df92';ctx.setLineDash([4,5]);
 ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
 ctx.closePath();ctx.stroke();ctx.setLineDash([]);
 const [x,y]=points[0];ctx.fillStyle='#19313a';ctx.strokeStyle='#f9df92';
 ctx.beginPath();ctx.arc(x,y,8,0,Math.PI*2);ctx.fill();ctx.stroke();
 ctx.fillStyle='#fff3c8';ctx.textAlign='center';ctx.font='bold 11px sans-serif';ctx.fillText('입구',x,y-12);
 ctx.restore();
}
function refreshFirstRunGuide(canPlay,queued,openSlots,cost){
 refreshFieldTicket(canPlay);
 refreshBossPrep();
 const el=$('firstRunGuide');
 el.hidden=!canPlay||confirmOpen||recallOpen||EDL_WATCH_CHILD;
 if(el.hidden)return;
 const waiting=game.reserves.length,cap=reserveCapacity(),full=waiting>=cap,affordable=game.supply>=cost;
 el.classList.toggle('recruitBlocked',full||!openSlots||!affordable);
 const budget='보유 보급 '+supplyText(game.supply)+(full?' · 모집 불가':
  affordable?' → 모집 후 '+supplyText(game.supply-cost):' · 모집에 '+supplyText(cost)+' 필요');
 let capacity='대기 '+waiting+' / '+cap+' · 빈 진지 '+openSlots;
 if(game.enemies.length&&!legacyMapActive&&!compactMapActive){
  let left=0,right=0,prior=0;
  for(const enemy of game.enemies){
   if(enemy.hp<=0)continue;
   if(enemy.lane==='left')left++;
   if(enemy.lane==='right')right++;
   if(enemy.sourceWave<game.wave)prior++;
  }
  capacity+=' · 생존 좌 '+left+' / 우 '+right+(prior?' · 이전 공세 잔류 '+prior:'');
 }
 let step;
 if(full)step=openSlots?'대기 목록 가득 참 · 대기 부대를 먼저 배치하세요.':'대기 목록 가득 참 · 합성 또는 철수로 진지를 비우세요.';
 else if(!openSlots)step='빈 진지 없음 · 합성 또는 철수로 자리를 비우세요.';
 else if(touchPreviewSlot>=0)step='진지 '+(touchPreviewSlot+1)+' 미리보기 · 같은 칸을 다시 터치해 배치';
 else if(queued)step=type(queued.type).short+' '+toRoman(queued.tier)+' 선택 · '+
  (matchMedia('(pointer: coarse)').matches?'+ 진지를 터치해 확인, 같은 칸을 다시 터치해 배치':'+ 진지를 클릭해 배치');
 else if(waiting)step='대기 부대를 선택하세요 · 배치한 부대만 전투에 참여';
 else if(!affordable)step='보급이 부족합니다.';
 else step=game.units.length?'전장 배치 '+game.units.length+'기 · 지원 요청으로 추가 모집':'지원 요청으로 첫 부대를 모집하세요.';
 for(const [id,value] of [['recruitBudget',budget],['recruitCapacity',capacity],['recruitStep',step]]){
  const node=$(id);if(node.textContent!==value)node.textContent=value;
 }
}
// v1.14: read-only overview of field vs waiting materials, without treating reserves as mergeable.
// Only homogeneous ordinary I-IV / identical special II-IV progress is counted here.
// Cross-class special recipes and V-to-legend use the existing exact recipe system.
function tacticalMergeProgress(){
 if(!game)return {available:[],queued:null,rows:[],free:0};
 const free=freeSlots().length,groups=readyMergeGroups(),counts=new Map();
 for(const [origin,list] of [['field',game.units],['reserve',game.reserves]])for(const unit of list){
  if(unit.tier<1||unit.tier>5)continue;
  const key=unit.type+'|'+unit.tier;
  if(!counts.has(key))counts.set(key,{type:unit.type,tier:unit.tier,field:0,reserve:0,req:isSpecial(unit)?2:requiredMergeCount(unit.tier)});
  counts.get(key)[origin]++;
 }
 const rows=[...counts.values()].filter(v=>v.field+v.reserve>=Math.min(2,v.req))
  .sort((a,b)=>(b.field>=b.req)-(a.field>=a.req)||
     (b.field>=b.req-1&&b.reserve>0?1:0)-(a.field>=a.req-1&&a.reserve>0?1:0)||
     b.tier-a.tier||b.field+b.reserve-a.field-a.reserve).slice(0,6);
 const queued=game.reserves.find(v=>v.id===selectedReserve)||null;
 const selectedInfo=queued?counts.get(queued.type+'|'+queued.tier)||null:null;
 const fieldUnit=getUnit(selected),saleRisk=!!fieldUnit&&groups.some(g=>g.slots.includes(selected));
 return {available:groups,queued,selectedInfo,rows,free,saleRisk};
}
function updateTacticalDecision(){
 const el=$('tacticalDecisionBody'),tag=$('tacticalDecisionTag');if(!el||!game)return;
 const s=tacticalMergeProgress(),ready=s.available.length;
 tag.textContent='현장 합성 '+ready+'건 · 빈 진지 '+s.free+'칸';
 let lines=['<div class="tacticalRow">현장 <b>'+game.units.length+'</b>기 · 대기 <b>'+game.reserves.length+'</b>기 · 빈 진지 <b>'+s.free+'</b>칸'+
   (s.free===0?' <span class="tacticalWarn">· 만석: 창고 합성 가능 · 배치는 빈 진지 필요</span>':'')+'</div>'];
 if(ready){lines.push('<div class="tacticalRow tacticalGood">현재 진지에 합성 가능한 조합 '+ready+'건. 기존 「합성 가능 조합 찾기」로 재료를 선택할 수 있습니다(합성 확정은 별도).</div>');}
 else lines.push('<div class="tacticalRow">현재 진지에서 완성된 합성 조합은 없습니다.</div>');
 if(s.queued){const q=s.queued,info=s.selectedInfo;
  if(info){
   const can=info.field>=info.req-1&&s.free>0,part='선택 대기 '+escapeHtml(type(q.type).short)+' '+toRoman(q.tier)+' · 동일 재료 현장 '+info.field+' / 대기 '+info.reserve+' · '+info.req+'기 필요';
   let tip=info.field>=info.req?'현장 재료만으로도 이미 합성 가능합니다.':can?'빈 진지에 선택 기물을 배치하면 동일 재료 합성에 필요한 수량이 됩니다.':!s.free?'빈 진지가 없으므로 대기 재료를 지금 배치할 수 없습니다.':'현장 재료가 더 필요합니다. 창고 합성 가능 재료는 선택한 대기 부대 아래에 표시됩니다.';
   lines.push('<div class="tacticalRow"><b>'+part+'</b><div class="'+(can?'tacticalGood':'')+'">'+tip+'</div></div>');
  }else lines.push('<div class="tacticalRow">선택 대기 '+escapeHtml(type(q.type).short)+' '+toRoman(q.tier)+' · Ⅵ등급은 지정 전설 조합 · 전설 등급은 합성 불가.</div>');
 }
 if(s.saleRisk)lines.push('<div class="tacticalRow tacticalWarn">선택한 현장 기물은 현재 합성 가능한 조합에 포함됩니다. 판매 시 해당 재료가 사라집니다.</div>');
 if(s.rows.length){lines.push('<div class="tacticalRow"><b>동일 병종·등급 재료 현황</b> (상위 6개)</div>');
  for(const r of s.rows){let status=r.field>=r.req?'현장 합성 재료 충족':r.reserve>0&&r.field>=r.req-1&&s.free>0?'대기 배치 후 가능':r.reserve>0&&!s.free?'배치 공간 필요':'재료 수집 중';
   lines.push('<div class="tacticalRow">'+escapeHtml(type(r.type).short)+' '+toRoman(r.tier)+' · <b>현장 '+r.field+' / '+r.req+'</b> · 대기 '+r.reserve+' <span class="'+(r.field>=r.req?'tacticalGood':'')+'">· '+status+'</span></div>');
  }
 }else lines.push('<div class="tacticalRow">동일 재료 2기 이상은 아직 없습니다. 지정 전설 조합은 별도입니다.</div>');
 updateMarkupIfChanged('tacticalDecisionBody',lines.join(''));
}
function refreshUI(){if(!game)return;const weakKey=currentMap.id+'|'+game.stairStage;if(lastWeakGuideKey!==weakKey){lastWeakGuideKey=weakKey;refreshWeaknessGuide();}refreshReworkCodex();refreshReworkMapArt();if(['victory','defeat'].includes(game.status))renderStrategyReview();refreshEndlessInvestmentUI();refreshRunMissionUI();refreshFieldTraits();refreshRecruitOptions();refreshLegendCodex();refreshThreatLevel();
 refreshResultView();refreshBossTelegraph();const visibleBoss=game.enemies.find(e=>e.boss&&e.hp>0);$('bossStatus').textContent=visibleBoss?' ⚔ '+activeBoss().bossSkill+(visibleBoss.abilityActive>0?' · 발동 중':' · 대기'):'';
 $('wave').textContent=game.wave+' / '+(Number.isFinite(finalWave())?finalWave():'∞');$('timer').textContent=game.wave>=finalWave()?'최종':Math.max(0,Math.ceil(game.untilNext))+'초';$('supply').textContent=supplyText(game.supply);$('eliteRallyStatus').textContent=eliteRallyRemaining()>0?'전열 돌파 +20% · '+Math.ceil(eliteRallyRemaining())+'초':'';$('alive').textContent=game.enemies.length+' / '+game.enemyCap;$('kills').textContent=game.kills.toLocaleString('ko-KR');$('unitCount').textContent=countUnit()+' / '+accessibleSlotCount();
 const cost=getCost(),canPlay=!menuOpen&&!endOpen&&game.status==='playing';$('summonBtn').textContent='무작위 지원군 요청 · 보급 '+supplyText(cost);$('summonBtn').disabled=!canPlay||game.reserves.length>=reserveCapacity()||game.supply<cost;
 const openSlots=freeSlots().length;
 $('reserveCount').textContent='대기 '+game.reserves.length+' / '+reserveCapacity()+' · 빈 진지 '+openSlots+' · '+(game.fusionReworkVersion===1?'모집 보정 없음':'4회차 보유 병종 우선 보정');
 const odds=supportOdds(),pct=odds.map((p,i)=>toRoman(i+1)+' '+(p%1?p.toFixed(1):p)+'%');$('supplyOdds').textContent=pct.filter((v,i)=>odds[i]>0).join(' · ');$('supplyOdds').title='현재 지원군 등급 등장확률: '+pct.join(' · ');
 $('supplyLevelLabel').textContent=recruitResearchDisplay()+'/'+recruitResearchMax();$('supplyProgress').style.width=(recruitResearchDisplay()/recruitResearchMax()*100)+'%';
 const researchDone=game.supplyResearch>=20,supplyPrice=researchDone?0:supplyUpgradeCost();const nextOdds=supportOdds(recruitResearchNext());$('supplyNextOdds').textContent=researchDone?(game.fusionReworkVersion===1?'최대 확률 · Ⅰ 30% / Ⅱ 52.5% / Ⅲ 12.5% / Ⅳ 5%':'최대 확률 · Ⅰ 30% / Ⅱ 52.5% / Ⅲ 12.5% / Ⅳ 4% / Ⅴ 1%'):'다음 Lv.'+(recruitResearchDisplay()+1)+' · '+nextOdds.map((p,i)=>toRoman(i+1)+' '+p.toFixed(p%1?2:0)+'%').filter((v,i)=>nextOdds[i]>0).join(' · ');$('supplyUpgradeBtn').textContent=researchDone?(game.fusionReworkVersion===1?'보급 최대 강화 · 상급 Ⅳ 5%':'보급 최대 강화 · Ⅴ 1%'):'모집 강화 ('+supplyText(supplyPrice)+') · Lv.'+(recruitResearchDisplay()+1);$('supplyUpgradeBtn').disabled=!canPlay||researchDone||game.supply<supplyPrice;
 const tierCounts=Object.fromEntries([0,1,2,3,4,5,5.5,6].map(t=>[t,t?game.reserves.filter(u=>u.tier===t).length:game.reserves.length]));
 updateMarkupIfChanged('reserveFilters',[0,1,2,3,4,5,5.5,6].map(t=>'<button type="button" data-reserve-filter="'+t+'" class="'+(t===reserveFilter?'active':'')+'" aria-pressed="'+(t===reserveFilter)+'">'+(t?toRoman(t):'전체')+' <span class="sub">'+tierCounts[t]+'</span></button>').join(''));
 const visibleReserves=game.reserves.filter(u=>reserveFilter===0||u.tier===reserveFilter);
 if(dragReserveId==null)updateMarkupIfChanged('reserveList',visibleReserves.length?visibleReserves.map(u=>'<div role="button" tabindex="0" draggable="true" data-reserve="'+u.id+'" class="'+(selectedReserve===u.id?'active':'')+'" title="클릭 후 빈 진지 클릭 / 드래그하여 배치 · × 환급 철수" aria-pressed="'+(selectedReserve===u.id)+'"><span style="color:'+type(u.type).c+'">●</span> '+escapeHtml(type(u.type).short)+' <b>'+toRoman(u.tier)+(u.tier===5&&!isSpecial(u)?'·'+(u.vBranch||'A'):'')+'</b><button type="button" tabindex="-1" class="reserveSell" data-sell-reserve="'+u.id+'" title="판매 시 보급 +'+supplyText(sellRefund(u))+' 환급">×</button></div>').join(''):'<span class="micro">'+(game.reserves.length?'해당 등급 대기 없음':'대기 없음 · 지원 요청으로 모집')+'</span>');
 const queued=game.reserves.find(v=>v.id===selectedReserve);
 refreshFirstRunGuide(canPlay,queued,openSlots,cost);
 $('reserveHint').textContent=queued?type(queued.type).short+' '+toRoman(queued.tier)+(queued.tier===5&&game.fusionReworkVersion!==1?'·'+(queued.vBranch||'A'):'')+' · 빈 진지에 배치':'대기 부대 클릭 또는 드래그 → 전장';
 updateMarkupIfChanged('reserveExpandActions',reserveExpansionMarkup());updateMarkupIfChanged('reserveBatchActions',legendEnhanceMarkup()+reserveBatchMarkup());updateMarkupIfChanged('reserveMergeActions',reserveMergeMarkup());$('placementHint').textContent=queued?' · '+type(queued.type).short+' '+toRoman(queued.tier)+' 배치 준비'+(touchPreviewSlot>=0?' · '+fieldSlotText(touchPreviewSlot):''):'';updateTacticAssists(queued,canPlay);renderPlacementComparison(queued);updateTacticalDecision();updateConversionUI(canPlay,queued);
 if(game.fusionReworkVersion===1){
  $('choiceCount').textContent='Ⅳ등급 지원권 '+(game.tickets[4]||0)+'장 · 병종 지정 모집 미사용';
  const upperIV=game.units.concat(game.reserves).filter(x=>x.tier===5.5&&REWORK_UPPER_IDS.includes(x.type));
  $('legendTicketHint').textContent='현재 Ⅵ등급 '+upperIV.length+'기 · 지정된 서로 다른 Ⅵ등급 2기로 전설 제작';
  $('ticketPlan').textContent='Ⅰ~Ⅴ 동일 타워 두 기 → 랜덤 상위 등급 / 지정 Ⅵ+Ⅵ → 전설. 첫 전설 제작 보급 25, 이후 제작마다 +25보급. 합성은 모두 2기.';
  $('ticketClass').hidden=true;
 }else{
  $('choiceCount').textContent='병종 지정권 '+game.choiceTokens+'장 · Ⅳ등급 지원권 '+(game.tickets[4]||0)+'장';
  const choiceClass=$('ticketClass').value||'archer',legend=legendProgress(choiceClass);
  $('legendTicketHint').textContent='선택 병종 Ⅳ: 진지 '+legend.ivField+'개 · 대기 '+legend.ivWaiting+'개 / Ⅴ-A '+legend.fieldA+'개 · Ⅴ-B '+legend.fieldB+'개';
  $('ticketPlan').textContent=!canCraftLegend(choiceClass)?'선택한 병종의 전설 2종 제작 완료 · 다른 병종을 선택하세요':'조합법: '+legendCandidates(choiceClass)+' / Ⅳ 2개 → Ⅴ 전문화(A 또는 B). 첫 전설 추가 비용 0, 이후 전설 1명당 다음 합성비용 +25보급. 재료와 보급이 부족하면 제작할 수 없습니다.';
  $('ticketClass').hidden=false;
 }
 const totalTickets=[2,3,4].reduce((a,t)=>a+(game.tickets[t]||0),0);
 $('ticketSummary').textContent='지원권 '+totalTickets+' · 지정권 '+game.choiceTokens;
 updateMarkupIfChanged('ticketButtons',[2,3,4].map(t=>'<div class="row"><span>'+toRoman(t)+' ×'+(game.tickets[t]||0)+'</span><button data-ticket-tier="'+t+'" data-specified="0" '+(!game.tickets[t]||game.reserves.length>=reserveCapacity()||!canPlay?'disabled':'')+'>무작위</button>'+(game.fusionReworkVersion===1?'':'<button data-ticket-tier="'+t+'" data-specified="1" '+(!game.tickets[t]||!game.choiceTokens||game.reserves.length>=reserveCapacity()||!canPlay?'disabled':'')+'>지정권 사용</button>')+'</div>').join(''));
 // Stable DOM: never replace upgrade buttons while player attempts to click.
 $('tierPhaseHint').textContent=unifiedUpgradeRules()?(endlessInvestmentUnlocked()?'장기전 · 기초 10 / 상급 15 / 최상급 20 · 6단계부터 +10%p':'1~5단계 각 +6%p · 51공세부터 추가 강화'):'기존 5단계 강화';
 for(const t of [3,4,6]){const row=$('upgrade'+t),lv=totalTierLevel(t),done=lv>=tierLimit(t),price=done?0:upgradeCost(t);
  row.querySelector('.upgradeSummary').textContent=lv+'/'+({3:10,4:15,6:20})[t]+' · +'+tierBonusPercent(t)+'%';const btn=row.querySelector('button');btn.disabled=!canPlay||done||game.supply<price;btn.textContent=done?(unifiedUpgradeRules()&&!endlessInvestmentUnlocked()?'51공세 해금':'MAX'):'−'+supplyText(price);const target=game.units.filter(u=>groupTier(u.tier)===t&&type(u.type)?.dmg>0).length;btn.title=groupLabel(t)+' 강화 · 보급 '+supplyText(price)+' · 현재 직접 피해 수혜 공격조 '+target+'개';}
 updateTierInvestmentGuide();
 for(const id of ['nextWaveNow','mobileNextWaveNow']){const b=$(id),ok=canAdvanceWave();b.hidden=!ok;b.disabled=!ok;}
 $('waveProgress').style.width=Math.min(100,Math.max(0,100*(1-game.untilNext/(game.wave===0?32:waveCadence(game.wave)))))+'%';$('nextWaveDesc').textContent=game.wave>=finalWave()?'마지막 공세':'다음 공세 '+Math.max(0,Math.ceil(game.untilNext))+'초';$('pauseBtn').textContent=game.status==='paused'?'재개 ▶':'일시정지 II';for(const id of ['withdrawBtn','mobileWithdrawBtn']){const btn=$(id);if(btn)btn.disabled=menuOpen||endOpen||!['playing','paused'].includes(game.status)||game.wave<10||!!metaStorageProblem;}$('speedSelect').value=String(game.speed);$('mobileSpeedSelect').value=String(game.speed);showSpeedAssist();
 const u=getUnit(selected);const specialStatus=(u&&isSpecial(u)&&selectedReserve==null)?specialCombatView(u):null;refreshMobileSpecialPeek(u,specialStatus);if(selectedReserve!=null&&queued){updateMarkupIfChanged('selection','<div class="unitname">'+escapeHtml(type(queued.type).name)+' '+toRoman(queued.tier)+'</div><div class="micro">빈 진지로 끌어놓거나 클릭해 배치</div>');}
 else if(!u){updateMarkupIfChanged('selection',game.fusionReworkVersion===1?'<div class="micro">같은 종류·등급 2기 → 랜덤 상위 타워 (Ⅰ~Ⅴ 무료). Ⅵ 두 기 지정 조합 → 전설 12종. 타워 특수능력과 전설 조합은 도감을 확인하세요.</div>':'<div class="micro">특수 3종: 궁수+창병→방진 사수 / 창병+보급→전열 보급 / 궁수+마법→마궁 저격 (일반 Ⅱ~Ⅴ 같은 등급 조합). 같은 특수 2기씩 승급해 Ⅴ까지(전설 불가). 이전 저장의 마력 지원대는 보존하되 신규 합성 불가. 일반: Ⅳ 두 개 → Ⅴ 전문화 A/B · 같은 병종 Ⅴ-A+B → 전설 Ⅰ형 · 교차 Ⅴ+Ⅴ → 전설 Ⅱ형 · 마법은 마법 Ⅴ 먼저 선택 후 마법 Ⅳ: 최초 50:50, 둘째 남은 영웅 확정 · 재배치 불가</div>');}
 else{const v=unitStats(u),mates=game.units.filter(vv=>pairable(u,vv)).length;
  let txt='<div class="unitname">'+escapeHtml(u.heroName||((u.tier===5&&game.fusionReworkVersion!==1)?vLabel(u):v.t.name))+' <span class="tier">'+toRoman(u.tier)+'</span></div><div class="micro">'+(v.t.attack?ATTACK_NAMES[v.t.attack]+' · 피해 '+v.atk.toFixed(0)+' · '+v.speed.toFixed(2)+'초 · 사거리 '+v.range:'지원 조 · 공격 속도 강화')+'</div><div class="micro">합성 선택 '+mergeSlots.length+'/'+(isSpecial(u)?2:requiredMergeCount(u.tier))+' · 합성 가능한 상대 '+mates+'개'+(u.tier===5&&!isSpecial(u)?' · 전설 제작 시에만 보급 '+supplyText(legendForgeCost()):'')+' · 판매 환급 +'+supplyText(sellRefund(u))+'</div>';
  txt+='<div class="micro">'+escapeHtml(fieldSlotText(u.slot))+'</div>';
  if(isSpecial(u))txt+=specialCombatHtml(u,specialStatus);
  if(isLegacySpecial(u))txt+='<div class="micro">이전 시험판에서 제작한 보존 기물 · 신규 제작 불가 · 기존 동일 기물 승급 가능</div>';
  if(u.type==='engineer'&&game.engineerSupportRuleVersion===1)txt+='<div class="micro">공병 지휘: 주변 120(전설 136) 거리 아군 공격조 피해 +2~3.5% · 자신 제외 · 여러 공병은 최고치만 적용</div>';
  if(u.tier===5&&game.fusionReworkVersion!==1)txt+='<div class="good">'+escapeHtml(vSpecialty(u))+'</div>';
  if(u.tier===6)txt+='<div class="good">★ '+escapeHtml(heroProfile(u)?.skill||'전설')+' · '+escapeHtml(heroProfile(u)?.desc||'영웅 전투력')+escapeHtml(legendRarityText(u))+'</div><div class="micro">'+escapeHtml(u.heroStatus||'EDL 작품 전용')+'</div>';
  else if(u.tier===5&&!isSpecial(u)){const progress=legendProgress(u.type);
   txt+='<div class="micro">전설 재료: Ⅴ-A '+progress.fieldA+'개 · Ⅴ-B '+progress.fieldB+'개 · 대기 '+progress.waiting+'개'+(!canCraftLegend(u.type)?' · 해당 병종 전설 2종 제작 완료':'')+'</div>';
   txt+='<div class="micro">'+escapeHtml(legendCandidates(u.type))+'</div>';}
  else if(u.tier===4&&game.fusionReworkVersion!==1)txt+='<div class="micro">'+(game.fusionReworkVersion===1?'같은 상급 Ⅳ등급 1기와 조합하면 상급 Ⅴ등급 제작 가능':(isSpecial(u)?'같은 특수타워 2개 → 특수 Ⅴ (전설 불가)':'두 개 합성 시 Ⅴ-A/B 전문화 선택'))+'</div>';
  else if(mergeSlots.length===mergeRequired())txt+='<div class="good">'+(fieldMergeHint()||'합성 가능')+'</div>';txt+=reworkComboInfo(u);updateMarkupIfChanged('selection',txt);}
 const showV=game.fusionReworkVersion!==1&&!!u&&u.tier===4&&!isSpecial(u)&&selectedReserve==null;$('vChoice').hidden=!showV;if(showV){$('vChoiceA').textContent=vChoiceName(u.type,'A');$('vChoiceB').textContent=vChoiceName(u.type,'B');$('vChoiceA').classList.toggle('active',vBranchChoice==='A');$('vChoiceB').classList.toggle('active',vBranchChoice==='B');updateMarkupIfChanged('vChoiceCompare',vBranchTacticalHtml(u.type,u.slot));}
 const recipeA=getUnit(mergeSlots[0]),recipeB=getUnit(mergeSlots[1]);
 const dual=mergeSlots.length===2&&selectedReserve==null?dualMergeRecipes(recipeA,recipeB):null;
 $('mergeRecipeChoice').hidden=!dual;
 if(dual){
  $('recipeSpecialBtn').textContent='특수: '+type(dual.special).short+' Ⅴ';
  $('recipeLegendBtn').textContent='전설: '+(HERO_POOLS[dual.legend.typeId]?.[dual.legend.variant]?.name||type(dual.legend.typeId).short+' Ⅱ형');
  $('recipeSpecialBtn').classList.toggle('active',mergeRecipePreference==='special');
  $('recipeLegendBtn').classList.toggle('active',mergeRecipePreference==='legend');
  $('mergeRecipeInfo').textContent=mergeRecipePreference==='legend'?'전설 제작 · 보급 '+supplyText(legendForgeCost())+' 필요':'특수 Ⅴ 제작 · 전설 제작 기회는 소모하지만 별도 전설 조달 비용 없음';
 }
 const chosenSpecial=recipeA&&recipeB?selectedSpecialRecipe(recipeA,recipeB):null;
 const chosenLegend=recipeA?.tier===5&&!chosenSpecial&&recipeB?legendRecipeFor(recipeA,recipeB):null;
 const canMerge=!!canMergeRequired();$('mergeBtn').disabled=!canPlay||!canMerge||selectedReserve!=null;$('recallBtn').disabled=!canPlay||!u||selectedReserve!=null;
 const rr=game.frontlineReform||{eligible:false,used:0};$('reformBtn').disabled=!reformAvailable()||!getUnit(selected)||selectedReserve!=null||(!freeSlots().length&&reformArmedSlot<0);$('reformBtn').textContent=reformArmedSlot>=0?'재편 선택 취소':rr.used?'재편 사용 완료':rr.eligible?'전선 재편 · 1회':'재편 잠금 · 신화 2칸';$('reformHint').textContent=rr.used?'이번 원정 전선 재편 사용 완료':!rr.eligible?'서약판 2칸 장착 후 신규 출전 시 이용 가능':game.wave<25?'25공세 이후 개방 · 한 기만 빈 진지로 이동':reformArmedSlot>=0?'빈 진지를 한 곳 클릭하세요. 서로 자리 교환은 불가.':'옮길 기물 선택 → 버튼 → 빈 진지 클릭 → 확인. 원정당 1회';
 $('mergeBtn').textContent=game.fusionReworkVersion===1?(canMerge?(recipeA?.tier===5.5?type(reworkLegendFrom(recipeA,recipeB)).short+' 제작 · '+supplyText(legendForgeCost()):'랜덤 '+toRoman(recipeA?.tier===5?5.5:recipeA?.tier+1)+' 합성'):'합성 '+mergeSlots.length+'/2'):canMerge?(chosenLegend?'전설 '+(chosenLegend.variant===null?'Ⅰ/Ⅱ 무작위':chosenLegend.variant===0?'Ⅰ형':'Ⅱ형')+' 제작'+(legendForgeCost()?' (-'+supplyText(legendForgeCost())+'보급)':''):(chosenSpecial?'특수 '+type(chosenSpecial).short+' '+toRoman(u.tier)+' 제작':'합성 '+toRoman(u.tier)+' → '+toRoman(u.tier+1))):'합성 '+mergeSlots.length+'/'+mergeRequired();$('recallBtn').textContent=u?'판매 · +'+supplyText(sellRefund(u)):'판매';
 const counts={};for(const v of game.units){counts[v.type]??={};counts[v.type][v.tier]=(counts[v.type][v.tier]||0)+1;}
 updateMarkupIfChanged('roster',(game.fusionReworkVersion===1?[...UNIT_TYPES.filter(t=>REWORK_BASE_IDS.includes(t.id)),...Object.values(REWORK_UPPER_TYPES),...Object.values(REWORK_LEGEND_TYPES)]:[...UNIT_TYPES,...Object.keys(SPECIAL_PAIRS).map(id=>SPECIAL_TYPES[id]),...(counts[LEGACY_SPECIAL_ID]?[SPECIAL_TYPES[LEGACY_SPECIAL_ID]]:[])]).map(t=>'<div><span style="color:'+t.c+'">●</span> '+t.short+' <strong>'+(counts[t.id]?Object.entries(counts[t.id]).map(([tier,n])=>toRoman(+tier)+'×'+n).join(' '):'0')+'</strong></div>').join(''));refreshMobileDock();
}
$('tierUpgrades').innerHTML=[3,4,6].map(t=>'<div class="upgradeItem" id="upgrade'+t+'"><div class="row"><b>'+groupLabel(t)+'</b><span class="micro upgradeSummary">0/'+({3:10,4:15,6:20})[t]+'</span></div><button type="button" data-upgrade="'+t+'" aria-label="'+groupLabel(t)+' 전체 공격력 강화">강화</button></div>').join('');

