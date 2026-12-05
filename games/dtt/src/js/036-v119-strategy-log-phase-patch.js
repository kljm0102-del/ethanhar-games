
(function(){
'use strict';
if(window.__v119PatchInstalled)return;window.__v119PatchInstalled=true;
const VERSION='1.10.20';
const $=id=>document.getElementById(id);
const BUILD_COST={1:1,2:3,3:5,4:8},DESTROY_COST={1:1,2:3,3:4,4:6,5:8};
const escapeHtml=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const visible=s=>String(s??'').replace(/스웜/g,'무리');
const coord=(r,c)=>Number.isInteger(Number(r))&&Number.isInteger(Number(c))&&Number(r)>=0&&Number(r)<10&&Number(c)>=0&&Number(c)<8?`${String.fromCharCode(65+Number(c))}${Number(r)+1}`:'알 수 없는 위치';
const coordText=s=>String(s??'').replace(/\((\d+)\s*,\s*(\d+)\)/g,(_,r,c)=>coord(Number(r),Number(c)));
const neighbors=[{r:1,c:0},{r:-1,c:0},{r:0,c:1},{r:0,c:-1}];
// The source game keeps these as top-level let/const bindings; bridge them without assuming window properties.
function gameBoard(){try{return typeof board!=='undefined'?board:[];}catch(_){return [];}}
function gamePlayerObject(n){try{return Number(n)===1?(typeof p1!=='undefined'?p1:undefined):(typeof p2!=='undefined'?p2:undefined);}catch(_){return undefined;}}
function gameCurrentPlayer(){try{return Number(currentPlayer);}catch(_){return 1;}}
function gamePhase(){try{return String(phase);}catch(_){return '';}}
function gameAI(){try{return !!isAI;}catch(_){return false;}}
function gameMonsters(){try{return typeof MONSTER_TYPES!=='undefined'?MONSTER_TYPES:[];}catch(_){return [];}}
function gameOfficialNets(){try{return typeof OFFICIAL_CUBE_NETS!=='undefined'?OFFICIAL_CUBE_NETS:[];}catch(_){return [];}}
function gameMiniNets(){try{return typeof MINI_CUBE_NETS!=='undefined'?MINI_CUBE_NETS:[];}catch(_){return [];}}
function availableStarsFor(p){try{if(typeof getAvailableStars==='function')return Number(getAvailableStars(p)||0);}catch(_){}return Number(p?.stars||0);}

// More restrained range advantage: adjacent, unmoved ranged attacks keep their normal advantage.
try{
  if(typeof window.v196HitChance==='function')window.v196HitChance=function(unit,distance,targetType=''){
    const range=Math.max(1,Number(unit?.range||1));
    if(range<=1)return 1;
    if(Number(distance)===1&&!unit.hasMovedThisTurn)return 1;
    return 0.75;
  };
  if(typeof window.v196HitDescription==='function')window.v196HitDescription=function(unit,distance,targetType=''){
    const p=window.v196HitChance(unit,distance,targetType);return p>=1?'명중 100%':`명중 ${(p*100).toFixed(0)}% (빗나감 ${((1-p)*100).toFixed(0)}%)`;
  };
}catch(e){console.warn('v1.10.19 range balance',e);}
// Keep the operator odds preview's displayed hit rate and expected damage in sync with live combat.
const oldOddsRender=window.v195RenderCombatOdds;
if(typeof oldOddsRender==='function')window.v195RenderCombatOdds=function(){
  if(typeof window.v196EnsureOddsExtras==='function')window.v196EnsureOddsExtras();
  const aSel=$('v195-atk-monster'),dSel=$('v195-def-monster'),nSel=$('v195-atk-count'),out=$('v195-prob-result');
  if(!aSel||!dSel||!nSel||!out)return oldOddsRender.apply(this,arguments);
  const a=gameMonsters()[Number(aSel.value)],d=gameMonsters()[Number(dSel.value)],n=Number(nSel.value||1);
  if(!a||!d)return oldOddsRender.apply(this,arguments);
  const distance=Number($('v196-prob-distance')?.value||2),moved=Number($('v196-prob-move')?.value||0),defenders=Number($('v196-prob-defenders')?.value||3);
  const effectiveRange=getEffectiveAttackRange({...a,remainingMove:Math.max(0,Number(a.move||1)-moved),hasMovedThisTurn:moved>0},''),probe={...a,hasMovedThisTurn:moved>0};
  const accuracy=typeof window.v196HitChance==='function'?window.v196HitChance(probe,distance,d.type):((Number(a.range||1)<=1||(distance===1&&moved===0))?1:.75);
  if(distance>effectiveRange){out.innerHTML=`<b style="color:#7dd3fc">${a.icon||''} ${escapeHtml(a.name)} → ${d.icon||''} ${escapeHtml(d.name)}</b><br>기본 사거리 ${a.range} · 이동 ${moved}칸 → <b>유효 사거리 ${effectiveRange}</b><br><b style="color:#fca5a5">목표 거리 ${distance}칸은 사거리 밖입니다. 이 조건에서는 공격할 수 없습니다.</b>`;return;}
  const raw=Number(a.atk||0)-Number(d.def||0),lucky=typeof window.v195LuckyProbability==='function'?window.v195LuckyProbability(a.atk,d.def):0,pDamage=accuracy*(raw>0?1:lucky),pAny=1-Math.pow(1-pDamage,n),pHitAny=1-Math.pow(1-accuracy,n),expected=n*accuracy*(raw>0?raw:lucky);
  const splash=a.antiSwarmSplash?`<br><b style="color:#fb923c">무리 카운터:</b> 기본 공격 명중 시 스플래시 발동 ${(a.antiSwarmSplash.chance*100).toFixed(0)}% · 평균 추가 기대 피해 ${(n*accuracy*a.antiSwarmSplash.chance*Math.min(a.antiSwarmSplash.targets,Math.max(0,defenders-1))*a.antiSwarmSplash.damage).toFixed(2)} (상대 ${defenders}마리 기준)`:'';
  const chanceText=accuracy>=1?'100%':`${(accuracy*100).toFixed(0)}% (빗나감 ${((1-accuracy)*100).toFixed(0)}%)`;
  const luckyRule=typeof window.v195LuckyRule==='function'?` (${window.v195LuckyRule(a.atk,d.def)})`:'';
  out.innerHTML=`<b style="color:#7dd3fc">${a.icon||''} ${escapeHtml(a.name)} → ${d.icon||''} ${escapeHtml(d.name)}</b> <span style="color:#94a3b8">(${n}개체 공격 · 상대 무리 ${defenders}마리 가정)</span><br>기본 사거리 ${a.range} · 이동 ${moved}칸 → 유효 사거리 <b>${effectiveRange}</b> · 목표 거리 ${distance}칸<br>명중 확률: <b>${chanceText}</b> · 공격력/방어력: ${a.atk}/${d.def} · 명중 시 기본 피해: <b>${raw>0?raw:0}</b> ${raw<=0?`· 럭키스트라이크 성공 확률(명중 시): <b>${(lucky*100).toFixed(1)}%</b>${escapeHtml(luckyRule)}`:''}<br>한 번의 무리 공격에서 최소 1회 명중할 확률: <b>${(pHitAny*100).toFixed(1)}%</b><br>최소 1회 기본 피해가 발생할 확률: <b>${(pAny*100).toFixed(1)}%</b><br>전체 기대 기본 피해: <b>${expected.toFixed(2)}</b>${splash}<br><span style="color:#94a3b8;font-size:10px">이론값입니다. 각 개체가 살아 있는 적을 무작위로 선택합니다. 상대 개체의 사망·현재 HP로 인한 피해 낭비, 본진 보상, 길과 이동 가능성은 기대 피해 계산에 포함하지 않습니다.</span>`;
};

// User-facing terminology: replace text nodes only, never identifiers or game logic.
// User-facing terminology pass. Do not traverse or mutate inline script/style source.
const v119SkipTextTags='script,style,textarea,pre,code,template';
function v119IsCodeNode(node){const el=node&&node.nodeType===1?node:node?.parentElement;return !!(el&&(el.matches?.(v119SkipTextTags)||el.closest?.(v119SkipTextTags)));}
function replaceVisibleTerms(root){
  if(!root||v119IsCodeNode(root))return;
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode(node){return v119IsCodeNode(node)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT;}});
  const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
  for(const n of nodes){const old=String(n.nodeValue||'');if(old.includes('스웜')){const next=old.replace(/스웜/g,'무리');if(next!==old)n.nodeValue=next;}}
  if(root.querySelectorAll)for(const el of root.querySelectorAll('[title],[aria-label],[alt]')){
    if(v119IsCodeNode(el))continue;
    for(const attr of ['title','aria-label','alt'])if(el.hasAttribute(attr)){const old=el.getAttribute(attr);if(old&&old.includes('스웜')){const next=old.replace(/스웜/g,'무리');if(next!==old)el.setAttribute(attr,next);}}
  }
}
replaceVisibleTerms(document.body);

function progress(player,r){return typeof window.v19BaseProgress==='function'?window.v19BaseProgress(Number(player),Number(r)):(Number(player)===2?Number(r)/9:(9-Number(r))/9);}
function getOwnConnected(player){try{if(typeof window.v19ConnectedPathSet==='function')return window.v19ConnectedPathSet(Number(player));}catch(_){}const out=new Set(),q=[];const br=Number(player)===1?9:0;for(const c of [3,4]){const k=`${br},${c}`;out.add(k);q.push({r:br,c});}for(let i=0;i<q.length;i++)for(const d of neighbors){const r=q[i].r+d.r,c=q[i].c+d.c,k=`${r},${c}`;if(r<0||r>=10||c<0||c>=8||out.has(k)||gameBoard()?.[r]?.[c]?.type!=='path')continue;out.add(k);q.push({r,c});}return out;}
function aiCandidateUtility(monster,count,cost,placement,player,tacticalContext=null){
  const lvl=Number(monster.level||1),hp=Number(monster.hp||1),atk=Number(monster.atk||0),def=Number(monster.def||0),mov=Number(monster.move||1),range=Number(monster.range||1);
  const raw=Math.max(1,((monster.cost||1)*count)-cost);
  let score=50+lvl*9+hp*2+atk*4+def*2.5+mov*1.1+Math.max(0,range-1)*0.9;
  score+=count*8+(count-1)*4.5+raw*7-cost*2.5;
  if(placement&&Number.isFinite(Number(placement.r))){score+=progress(player,placement.r)*4+(1-Math.abs(Number(placement.c)-3.5)/4)*1.5;}
  score+=Number(window.__v125AIStrategy?.placementScore(player,placement?.r,placement?.c,tacticalContext)||0);
  if(v181Enabled(Number(player)))score+=v185Reinforcement(monster,count,placement,Number(player),tacticalContext);
  return score;
}
function liveSummonLimit(monster){const lvl=Number(monster.level||1);if(lvl===1)return monster.name==='녹슨창 해골병'?6:5;if(lvl===2)return 4;if(lvl===3)return 3;if(lvl===4)return 2;return 1;}
function legalChargeBatch(monster,count,player){
  const lv=Number(monster?.level||1),n=Number(count),who=Number(player)===2?2:1;
  if((lv===1||lv===2)&&window.__v1110ChargePools){const pool=Number(window.__v1110ChargePools[who]?.[lv]||0),needed=lv===1&&monster.name==='녹슨창 해골병'&&n===6?5:n;if(needed>pool)return false;}
  if(lv===3&&Number(window.__v1110Lv3Used?.[who]?.[monster.name]||0)+n>4)return false;
  if(typeof window.canSummonMore==='function'&&!window.canSummonMore(monster,n,who))return false;
  return true;
}
function validCandidateCounts(monster,available,player=2){
  const lvl=Number(monster.level||1),used=typeof window.getSummonedCount==='function'?Number(window.getSummonedCount(monster.name,player)||0):0;
  let remaining=lvl===4?Math.max(0,3-used):(lvl===5||lvl===6?3:lvl>=7?Math.max(0,1-used):lvl===1?(monster.name==='녹슨창 해골병'?6:5):lvl===2?4:lvl===3?Math.max(0,Math.min(3,4-Number(window.__v1110Lv3Used?.[Number(player)]?.[monster.name]||0))):3);
  let max=Math.min(liveSummonLimit(monster),remaining);
  const set=[1,2,3,4,5,Math.max(1,max-1),max];
  return [...new Set(set)].filter(n=>n>=1&&n<=max&&legalChargeBatch(monster,n,player)&&window.calculateSummonCost(monster,n)<=available).sort((a,b)=>a-b);
}
function buildSummonCandidates(player){
  const tacticalContext=window.__v125AIStrategy?.context(player);
  const placementValue=(r,c)=>Number(window.__v125AIStrategy?.placementScore(player,r,c,tacticalContext)||0);
  const out=[],p=gamePlayerObject(player),stars=availableStarsFor(p),earth=Number(p?.earth||0),state=window.v215State;
  if(!p||state?.summonUsed||stars<=0)return out;
  let mini=[],official=[],miniLoaded=false,officialLoaded=false;
  const selectPlacements=(raw)=>{
    const xs=[...(raw||[])];xs.sort((a,b)=>{
      const va=(typeof window.v19PlacementHeuristic==='function'?window.v19PlacementHeuristic(player,b.r,b.c,null):progress(player,b.r));
      const vb=(typeof window.v19PlacementHeuristic==='function'?window.v19PlacementHeuristic(player,a.r,a.c,null):progress(player,a.r));return va-vb+placementValue(b.r,b.c)-placementValue(a.r,a.c);
    });
    const picked=[],seen=new Set();for(const x of xs){if(!x||!Number.isInteger(Number(x.r))||!Number.isInteger(Number(x.c)))continue;const key=`${x.r},${x.c}|${(x.shape||[]).map(y=>`${y.r},${y.c}`).sort().join(';')}`;if(seen.has(key))continue;seen.add(key);picked.push(x);if(picked.length>=2)break;}return picked;
  };
  // The source helper enumerates every board anchor × face × rotation. Search the useful frontier first and cap work.
  const boundedNetPlacements=(shapeList,who,limit,maxChecks)=>{
    const variants=[];
    for(const net of (shapeList||[])){
      if(!Array.isArray(net?.shape)||!net.shape.length)continue;
      for(let faceIdx=0;faceIdx<net.shape.length;faceIdx++){
        const face=net.shape[faceIdx],rooted=net.shape.map(pt=>({r:Number(pt.r)-Number(face.r),c:Number(pt.c)-Number(face.c)}));
        let shape=rooted;
        for(let rot=0;rot<4;rot++){
          variants.push({net:{...net,name:`${net.name||'전개도'} · 시작 면 ${faceIdx+1}`},shape:shape.map(pt=>({...pt})),rot});
          shape=shape.map(pt=>({r:pt.c,c:-pt.r}));
        }
      }
    }
    const b=gameBoard(),anchors=[];
    for(let r=1;r<=8;r++)for(let c=0;c<8;c++){
      if(b?.[r]?.[c]?.type!=='empty')continue;
      if(!neighbors.some(d=>{const rr=r+d.r,cc=c+d.c;return rr>=0&&rr<10&&cc>=0&&cc<8&&['path','base_p1','base_p2'].includes(b?.[rr]?.[cc]?.type);}))continue;
      anchors.push({r,c});
    }
    anchors.sort((a,b)=>placementValue(b.r,b.c)-placementValue(a.r,a.c)||progress(who,b.r)-progress(who,a.r)||Math.abs(a.c-3.5)-Math.abs(b.c-3.5));
    const out=[],seen=new Set();let checks=0;
    for(const anchor of anchors)for(const v of variants){
      if(++checks>maxChecks)return selectPlacements(out).slice(0,limit);
      let valid=false;try{valid=typeof window.checkNetValidityForPlayer==='function'&&window.checkNetValidityForPlayer(anchor.r,anchor.c,v.shape,who,'summon');}catch(_){valid=false;}
      if(!valid)continue;
      const key=`${anchor.r},${anchor.c}|${v.shape.map(y=>`${y.r},${y.c}`).sort().join(';')}`;if(seen.has(key))continue;seen.add(key);
      const score=typeof window.v19PlacementHeuristic==='function'?window.v19PlacementHeuristic(who,anchor.r,anchor.c,v.shape):(progress(who,anchor.r)*10-Math.abs(anchor.c-3.5));
      out.push({r:anchor.r,c:anchor.c,shape:v.shape,net:v.net,rot:v.rot,score});
      if(out.length>=Math.max(limit*3,12))return selectPlacements(out).slice(0,limit);
    }
    return selectPlacements(out).slice(0,limit);
  };
  for(const monster of gameMonsters()){
    if(Number(monster.level)===9||(typeof window.v214IsBanned==='function'&&window.v214IsBanned(monster))||window.__v214BannedNames?.includes?.(monster.name)||monster.isFusionOnly||monster.name==='대군체 슬라임')continue;
    const counts=validCandidateCounts(monster,stars,player);if(!counts.length)continue;
    let instant=[];try{instant=(typeof window.getAIInstantCells==='function'?window.getAIInstantCells(player,monster):[])||[];}catch(_){instant=[];}
    for(const count of counts){
      const cost=Number(window.calculateSummonCost(monster,count));if(!legalChargeBatch(monster,count,player))continue;
      const units=Array.from({length:count},()=>({...monster,owner:Number(player),remainingMove:monster.move,remainingAttacks:monster.attacks??1,hasMovedThisTurn:false,hasAttackedThisTurn:false,actionUsedThisTurn:false,isSummonTurn:true,baseAttackUsedThisTurn:false}));
      const legalInstant=instant.filter(place=>{
        try{return typeof window.canStackUnitsIntoCell!=='function'||window.canStackUnitsIntoCell(gameBoard()?.[place.r]?.[place.c],units,Number(player));}catch(_){return false;}
      });
      const add=(method,places)=>{for(const place of places||[]){const cand={type:'summon',player:Number(player),monster,count,cost,method,placement:place,units,description:`Lv.${monster.level} ${monster.name} ×${count} (${method})`};cand.score=aiCandidateUtility(monster,count,cost,place,player,tacticalContext);out.push(cand);}};
      const tierCost=window.v120SummonTierCost(cost,count);
      const loadMini=()=>{if(earth<4)return [];if(!miniLoaded){miniLoaded=true;try{mini=boundedNetPlacements(gameMiniNets(),player,4,3200);}catch(_){mini=[];}}return mini;};
      const loadOfficial=()=>{if(earth<5)return [];if(!officialLoaded){officialLoaded=true;try{official=boundedNetPlacements(gameOfficialNets(),player,4,6500);}catch(_){official=[];}}return official;};
      if(tierCost<=2){add('instant',legalInstant);continue;}
      if(tierCost<=5){add('instant',legalInstant);add('mininet',loadMini());continue;}
      if(tierCost<=7){add('mininet',loadMini());add('net',loadOfficial());continue;}
      add('net',loadOfficial());
    }
  }
  return out.sort((a,b)=>b.score-a.score).slice(0,40);
}
// Pure one-turn landings, shared by construction lookahead and later movement planning.
function bridgeHopEnds(b,who,at,budget,pass,source,added,tick){
  const queue=[{r:at.r,c:at.c,d:0}],seen=new Set([at.r*8+at.c]),out=[];
  for(let i=0;i<queue.length;i++){
    const p=queue[i];if(p.d>=budget)continue;
    for(const[dr,dc]of [[1,0],[-1,0],[0,1],[0,-1]]){
      if(!tick())return null;const r=p.r+dr,c=p.c+dc,k=r*8+c,cell=b[r]?.[c];
      if(r<1||r>8||c<0||c>7||seen.has(k)||!cell||(cell.type!=='path'&&!(added&&r===added.r&&c===added.c)))continue;
      const occupants=r===source.r&&c===source.c?[]:(cell.units||[]);
      if(occupants.some(u=>Number(u.owner)!==who))continue;seen.add(k);
      if(occupants.length){if(pass)queue.push({r,c,d:p.d+1});continue;}
      out.push({r,c});queue.push({r,c,d:p.d+1});
    }
  }return out;
}
function bridgeIntentAllows(ctx){return !!ctx&&!ctx.campaignWithdrawn&&!['defend','assemble'].includes(ctx.mode);}
function makeBaseBridgeProbe(player,baseThreat){
  if(baseThreat||!['normal','hard'].includes(typeof aiDifficulty==='undefined'?'':aiDifficulty))return ()=>false;
  const intent=window.__v125AIStrategy?.context?.(Number(player));if(!bridgeIntentAllows(intent))return ()=>false;
  const b=gameBoard(),who=Number(player),br=who===1?0:9,baseType=who===1?'base_p2':'base_p1',sources=[];
  for(let r=1;r<9;r++)for(let c=0;c<8;c++){
    const units=b[r][c].units||[];
    if(!units.length||units.some(u=>Number(u.owner)!==who||!(u.hp>0)||u.isSummonTurn||u.slimeFusionPending||u.lv9FusionPending||u.hasAttackedThisTurn||u.actionUsedThisTurn||Number(u.remainingMove??u.move??0)<=0||u.abilityWindWalk||u.name==='실반 바람 독수리'))continue;
    const move=Math.floor(Number(window.getStackRemainingMove?.(b[r][c])||0));if(move<1)continue;
    const range=Math.max(...units.map(u=>Number(getEffectiveAttackRange(u,baseType))||0));if(range<1)continue;
    sources.push({r,c,move:Math.min(8,move),range,hp:units.reduce((n,u)=>n+Number(u.hp),0),names:units.map(u=>u.name).sort().join('|'),pass:units.every(u=>Number(u.move||0)>=2)});
  }
  sources.sort((a,b)=>b.range-a.range||b.hp-a.hp||Math.abs(a.r-br)-Math.abs(b.r-br));
  const chosen=sources.slice(0,12);let work=0;const tick=()=>++work<=24000;
  function route(src,added){const queue=[{r:src.r,c:src.c}],seen=new Set([src.r*8+src.c]);
    for(let i=0;i<queue.length;i++){
      if(!tick())return null;const at=queue[i];if(getAttackDistance(at.r,at.c,br,3,baseType)<=src.range)return {goal:{r:at.r,c:at.c}};
      const next=bridgeHopEnds(b,who,at,src.move,src.pass,src,added,tick);if(next===null)return null;
      for(const p of next){const k=p.r*8+p.c;if(!seen.has(k)){seen.add(k);queue.push(p);}}
    }return false;
  }
  for(const src of chosen)if(route(src,null)!==false)return ()=>false;
  return added=>{for(const src of chosen){const next=route(src,added);if(next)return {source:{r:src.r,c:src.c},goal:next.goal,names:src.names};if(next===null)return false;}return false;};
}
let bridgePlans=new WeakMap();const bridgeGoalMaps=new WeakMap();
function bridgeGoalInRange(who,goal,units){
  const br=Number(who)===1?0:9,type=Number(who)===1?'base_p2':'base_p1',distance=getAttackDistance(goal.r,goal.c,br,3,type);
  return units.some(u=>Number(u.owner)===Number(who)&&u.hp>0&&getEffectiveAttackRange(u,type)>=distance);
}
function bridgePlanView(who){
  const b=gameBoard(),plan=bridgePlans.get(b)?.get(Number(who));if(!plan)return {stored:false,usable:false,reason:'none'};
  const raw={stored:true,goal:{...plan.goal},createdSerial:plan.serial,expiresSerial:plan.serial+12};
  if(Number(window.__v11086TurnSerial||0)>plan.serial+12)return {...raw,usable:false,reason:'expired'};
  const goal=b[plan.goal.r]?.[plan.goal.c];if(goal?.type!=='path'||goal.units.some(u=>Number(u.owner)!==Number(who)))return {...raw,usable:false,reason:'blocked'};
  let current=null;for(let r=1;r<9;r++)for(let c=0;c<8;c++){const units=b[r][c].units.filter(u=>plan.members.has(u)&&Number(u.owner)===Number(who)&&u.hp>0);if(units.length&&(!current||units.reduce((n,u)=>n+u.hp,0)>current.hp))current={r,c,hp:units.reduce((n,u)=>n+u.hp,0)};}
  if(!current)return {...raw,usable:false,reason:'recipient-lost'};
  if(!bridgeGoalInRange(who,plan.goal,b[current.r][current.c].units.filter(u=>plan.members.has(u))))return {...raw,from:{r:current.r,c:current.c},usable:false,reason:'range-lost'};
  return {...raw,from:{r:current.r,c:current.c},usable:current.r!==plan.goal.r||current.c!==plan.goal.c,reason:current.r===plan.goal.r&&current.c===plan.goal.c?'arrived':'following'};
}
function rememberBridge(who,info){
  who=Number(who);if(!info||gameCurrentPlayer()!==who||!gameAI()||!window.__qaCPU?.(who)||window.v215State?.stage!=='spend')return false;
  const b=gameBoard(),units=b[info.source?.r]?.[info.source?.c]?.units,goal=b[info.goal?.r]?.[info.goal?.c];
  if(!units?.length||goal?.type!=='path'||units.some(u=>Number(u.owner)!==who||!(u.hp>0)||u.slimeFusionPending||u.lv9FusionPending)||units.map(u=>u.name).sort().join('|')!==info.names)return false;
  const br=who===1?0:9,type=who===1?'base_p2':'base_p1',range=Math.max(...units.map(u=>getEffectiveAttackRange(u,type)));
  if(getAttackDistance(info.goal.r,info.goal.c,br,3,type)>range)return false;
  let table=bridgePlans.get(b);if(!table){table=new Map();bridgePlans.set(b,table);}table.set(who,{goal:{...info.goal},members:new Set(units),serial:Number(window.__v11086TurnSerial||0)});return true;
}
function bridgeMoveBonus(ctx,from,to,stack,metrics={}){
  const who=Number(ctx?.who),b=gameBoard(),plan=bridgePlans.get(b)?.get(who);
  if(!plan||gameCurrentPlayer()!==who||gamePhase()!=='combat'||!bridgeIntentAllows(ctx)||Number(window.__v11086TurnSerial||0)>plan.serial+12||!stack.some(u=>plan.members.has(u)))return 0;
  if(stack.some(u=>Number(u.owner)!==who||!(u.hp>0)||u.isSummonTurn||u.slimeFusionPending||u.lv9FusionPending||Number(u.remainingMove??u.move??0)<=0))return 0;
  if(!bridgeGoalInRange(who,plan.goal,stack.filter(u=>plan.members.has(u))))return 0;
  const hp=stack.reduce((n,u)=>n+Number(u.hp),0);if(Number(metrics.threat||0)>=hp*.75)return 0;
  const goal=b[plan.goal.r]?.[plan.goal.c];if(goal?.type!=='path'||goal.units.some(u=>Number(u.owner)!==who)||goal.units.length&&!(from.r===plan.goal.r&&from.c===plan.goal.c))return 0;
  const budget=Math.min(8,...stack.map(u=>Number(u.move??0)));if(budget<1)return 0;const pass=stack.every(u=>Number(u.move)>=2),key=from.r+','+from.c+':'+budget+':'+pass;
  let cache=bridgeGoalMaps.get(ctx);if(!cache){cache=new Map();bridgeGoalMaps.set(ctx,cache);}let distances=cache.get(key);
  if(distances===undefined){let work=0;const tick=()=>++work<=8000,queue=[{...plan.goal}],dist=new Map([[plan.goal.r*8+plan.goal.c,0]]);let complete=true;
    for(let i=0;i<queue.length;i++){const at=queue[i],next=bridgeHopEnds(b,who,at,budget,pass,from,null,tick);if(next===null){complete=false;break;}for(const p of next){const k=p.r*8+p.c;if(!dist.has(k)){dist.set(k,dist.get(at.r*8+at.c)+1);queue.push(p);}}}
    distances=complete?dist:null;cache.set(key,distances);
  }
  if(!distances)return 0;const a=distances.get(from.r*8+from.c),z=distances.get(to.r*8+to.c);
  return Number.isFinite(a)&&Number.isFinite(z)&&a>z?12+Math.min(3,a-z)*18:0;
}
window.__dttBridgePlan={remember:rememberBridge,inspect:bridgePlanView,bonus:bridgeMoveBonus,reset:()=>{bridgePlans=new WeakMap();}};

function pathCandidates(player){
  const p=Number(player)===1?gamePlayerObject(1):gamePlayerObject(2),state=window.v215State;
  if(!p||state?.pathMode!=null)return [];
  const earth=Math.max(0,Number(p.earth||0));if(earth<1)return [];
  const maxN=[1,2,3,4].filter(n=>Number(BUILD_COST[n]||Infinity)<=earth).pop()||0;if(!maxN)return [];
  const connected=getOwnConnected(player),enemyBaseRow=Number(player)===2?9:0;
  const oldPaths=[];
  for(let r=1;r<=8;r++)for(let c=0;c<8;c++)if(gameBoard()?.[r]?.[c]?.type==='path'&&connected.has(`${r},${c}`))oldPaths.push({r,c});
  if(!oldPaths.length)return [];
  const currentFront=Math.max(...oldPaths.map(x=>progress(player,x.r)));
  const currentDist=Math.min(...oldPaths.map(x=>Math.min(Math.abs(x.r-enemyBaseRow)+Math.abs(x.c-3),Math.abs(x.r-enemyBaseRow)+Math.abs(x.c-4))));
  const enemies=[];
  for(let r=0;r<10;r++)for(let c=0;c<8;c++)for(const u of (gameBoard()?.[r]?.[c]?.units||[]))if(Number(u.owner)!==Number(player))enemies.push({r,c,u});
  // Value a small forward exit for an otherwise immobile ready stack, without new path search.
  const releaseSources=[],ownBaseRow=Number(player)===1?9:0,releaseDir=Number(player)===1?-1:1;
  const baseThreat=enemies.some(e=>Math.abs(e.r-ownBaseRow)+Math.min(Math.abs(e.c-3),Math.abs(e.c-4))<=Math.max(0,Number(e.u.move)||0)+(e.u.__v179BatMoveBonus?1:0)+Math.max(1,Number(e.u.range)||1));
  if(typeof aiDifficulty!=='undefined'&&aiDifficulty==='normal'&&!baseThreat&&typeof window.getStackRemainingMove==='function'&&typeof window.v19ReachableCells==='function'){
    releaseScan:for(let r=1;r<=8;r++)for(let c=0;c<8;c++){
      const cell=gameBoard()[r][c],stack=(cell.units||[]).filter(u=>Number(u.owner)===Number(player));
      if(!stack.length||stack.some(u=>Number(u.hp)<=0||u.isSummonTurn||u.hasAttackedThisTurn||u.actionUsedThisTurn))continue;
      const move=window.getStackRemainingMove(cell);if(!(move>0)||window.v19ReachableCells(r,c,move,player).some(x=>x.d>0))continue;
      releaseSources.push({r,c});if(releaseSources.length>=8)break releaseScan;
    }
  }
  const firsts=[];
  for(let r=1;r<=8;r++)for(let c=0;c<8;c++){
    if(gameBoard()?.[r]?.[c]?.type!=='empty')continue;
    if(neighbors.some(d=>connected.has(`${r+d.r},${c+d.c}`)))firsts.push({r,c});
  }
  firsts.sort((a,b)=>progress(player,b.r)-progress(player,a.r)||Math.abs(a.c-3.5)-Math.abs(b.c-3.5));
  const out=[],seenLayouts=new Set();let bridgeProbe=null;
  function evaluate(cells){
    const n=cells.length,cost=BUILD_COST[n];if(!cost||cost>earth)return null;
    const layoutKey=cells.map(x=>`${x.r},${x.c}`).sort().join('|');if(seenLayouts.has(layoutKey))return null;seenLayouts.add(layoutKey);
    const maxFront=Math.max(currentFront,...cells.map(x=>progress(player,x.r))),progressGain=Math.max(0,maxFront-currentFront);
    const newDist=Math.min(...cells.map(x=>Math.min(Math.abs(x.r-enemyBaseRow)+Math.abs(x.c-3),Math.abs(x.r-enemyBaseRow)+Math.abs(x.c-4))));
    const distanceGain=Math.max(0,currentDist-newDist);
    const threatBonus=enemies.reduce((best,e)=>{const d=Math.min(...cells.map(x=>Math.abs(x.r-e.r)+Math.abs(x.c-e.c)));return Math.max(best,d<=1?11:d===2?3:0);},0);
    const baseApproachBonus=newDist<=2&&newDist<currentDist?15:0;
    const released=releaseSources.filter(src=>cells.some(x=>x.c===src.c&&x.r===src.r+releaseDir&&!enemies.some(e=>Math.abs(e.r-x.r)+Math.abs(e.c-x.c)<=Math.max(1,Number(e.u.range)||1))));
    const releaseBonus=Math.min(2,released.length)*14;
    let breakthrough=false,bridgePlan=null;
    if(n===1&&newDist<=2&&currentDist<=2&&!baseThreat){
      if(!bridgeProbe)bridgeProbe=makeBaseBridgeProbe(player,baseThreat);
      bridgePlan=bridgeProbe(cells[0])||null;breakthrough=!!bridgePlan;
    }
    const raw=progressGain*220+distanceGain*5+threatBonus+baseApproachBonus+releaseBonus+(breakthrough?40:0)-cost*5-n*2;
    // Keep genuinely useful advances in contention with summons, but don't let an empty tile routinely beat a good unit.
    if(raw<5)return null;
    const score=Math.max(8,Math.min(145,32+raw*2.05));
    return {type:'path2',player:Number(player),cells:cells.map(x=>({...x})),r:cells[0].r,c:cells[0].c,description:`연속 길 ${n}칸 생성`,v132RawScore:raw,breakthrough,bridgePlan,score};
  }
  let frontier=firsts.slice(0,64).map(x=>[x]);
  const BEAM_WIDTH=36;
  for(let depth=1;depth<=maxN&&frontier.length;depth++){
    const next=[];
    for(const cells of frontier){
      const cand=evaluate(cells);if(cand)out.push(cand);
      if(depth>=maxN)continue;
      const last=cells[cells.length-1];
      for(const d of neighbors){
        const r=last.r+d.r,c=last.c+d.c;
        if(r<1||r>8||c<0||c>7||gameBoard()?.[r]?.[c]?.type!=='empty'||cells.some(x=>x.r===r&&x.c===c))continue;
        if(Number(BUILD_COST[depth+1]||Infinity)>earth)continue;
        next.push([...cells,{r,c}]);
      }
    }
    const ranked=next.map(cells=>({cells,rank:(Math.max(currentFront,...cells.map(x=>progress(player,x.r)))-currentFront)*180+Math.min(...cells.map(x=>Math.abs(x.r-enemyBaseRow)+Math.min(Math.abs(x.c-3),Math.abs(x.c-4))))*-1.4-Math.abs(cells[cells.length-1].c-3.5)*.35}));
    ranked.sort((a,b)=>b.rank-a.rank);
    const kept=[],fingerprints=new Set();
    for(const item of ranked){const fp=item.cells.map(x=>`${x.r},${x.c}`).join('|');if(fingerprints.has(fp))continue;fingerprints.add(fp);kept.push(item.cells);if(kept.length>=BEAM_WIDTH)break;}
    frontier=kept;
  }
  return out.sort((a,b)=>b.score-a.score).slice(0,12);
}
function destroyCandidates(player){
  const p=Number(player)===1?gamePlayerObject(1):gamePlayerObject(2),state=window.v215State;if(!p||state?.pathMode!=null||Number(p.destroyCooldown||0)>0||Number(p.earth||0)<1||typeof window.v19EvaluateDestroyImpact!=='function')return [];
  const candidates=[];let examined=0;
  for(let r=1;r<=8;r++)for(let c=0;c<8;c++){
    const cell=gameBoard()?.[r]?.[c];if(!cell||cell.type!=='path'||Number(cell.createdBy)===Number(player)||(cell.units||[]).length||cell.fortified||cell.unbreakable)continue;
    if(++examined>18)break;
    const cand={type:'destroy',player:Number(player),cells:[{r,c}],description:`상대 길 파괴 ${coord(r,c)}`};let impact;try{impact=window.v19EvaluateDestroyImpact(cand,Number(player));}catch(_){continue;}
    if(!impact?.worthwhile||Number(impact.disconnectedOwnUnits||0)>0)continue;
    cand.score=22+Number(impact.bonus||0)*5+Number(impact.disconnectedEnemyUnits||0)*8+Number(impact.detachedEnemyPaths||0)*1.5;
    if(cand.score>20)candidates.push(cand);
  }
  return candidates.sort((a,b)=>b.score-a.score).slice(0,3);
}
(function(){const cl=document.getElementById('changelog-box');if(cl&&!cl.innerHTML.includes('v1.10.35 · 메모리')){const e=document.createElement('div');e.id='v11035-memory-changelog';e.style.cssText='padding:8px 0 12px;border-bottom:1px solid #334155';e.innerHTML='<b>ver. 1.10.35 · 메모리 사용량·자원 교환·정식 전개도 규칙 수정</b><br>• AI가 행동 후보를 고를 때 합법 소환이 있으면 재귀 지형 탐색을 실행하지 않도록 복구했습니다. 교환 판단도 전체 후보를 반복 평가하지 않고 소환 후보만 제한적으로 비교합니다.<br>• 모든 일반 정식 전개도 소환에 붙어 있던 별 추가 지급 규칙을 폐지했습니다. 정식 전개도의 이점은 6칸 경로 확장과 배치이며, 무리 소환 할인은 별도 규칙입니다.<br>• HTML/JavaScript 정적 검사 완료. 실제 브라우저 대국 및 OOM 재현 검사는 환경 제약으로 완료하지 못했으며 사용자 환경에서 재시험이 필요합니다.';cl.insertBefore(e,cl.firstChild);}})();

const oldCandidateBuilder=window.v19GetActionCandidates;
function fastCandidateBuilder(player,threatMaps){
  if(!window.__qaCPU(player)||!gameAI()||!window.__qaCPU(gameCurrentPlayer())||window.v215State?.stage!=='spend')return typeof oldCandidateBuilder==='function'?oldCandidateBuilder.apply(this,arguments):[];
  const p=gamePlayerObject(gameCurrentPlayer());if(!p)return [];
  // Full strategic comparison restored. Summons, useful path extensions, and high-impact enemy path cuts
  // compete in one bounded score list; path search itself uses a fixed-width beam instead of recursive DFS.
  const summons=typeof window.buildSummonCandidates==='function'?window.buildSummonCandidates(gameCurrentPlayer()):buildSummonCandidates(gameCurrentPlayer());
  const paths=pathCandidates(gameCurrentPlayer());
  const destroys=destroyCandidates(gameCurrentPlayer());
  const list=[...summons,...paths,...destroys];
  const legacyRoute=v161RouteConstruction(Number(player));
  if(v181Enabled(Number(player))){
    const route=v181PathPressure(Number(player),list,legacyRoute);
    if(route)list.push(route);
    const cut=v184DefensiveCut(Number(player));
    if(cut)list.push(cut);
    v189NetExposure(Number(player),list);
  }else if(legacyRoute){
    legacyRoute.score=Math.max(0,...list.map(c=>Number(c.score)||0))+1;
    list.push(legacyRoute);
  }
  const stars=Math.max(0,availableStarsFor(p));
  // Resource dice are rolled once at turn start for BOTH summon power and exploration power.
  // Do not offer a second summon-only dice action during the spend stage.
  return list.sort((a,b)=>Number(b.score||0)-Number(a.score||0));
}
window.v19GetActionCandidates=fastCandidateBuilder;try{v19GetActionCandidates=fastCandidateBuilder;}catch(_){}

// Record the exact candidate action while the existing action executor applies it.
const oldApplyAI=typeof window.v19ApplyAIAction==='function'?window.v19ApplyAIAction:(typeof v19ApplyAIAction==='function'?v19ApplyAIAction:null);
window.v19ApplyAIAction=function(cand){
  // The stock executor understands one-cell `path`, not the bounded multi-cell `path2` candidates.
  // Apply a path2 through the same terrain writer/turn transition, with final legality checks.
  if(cand?.type==='path2'){
    const who=gameCurrentPlayer(),p=gamePlayerObject(who),cells=(cand.cells||[]).map(x=>({r:Number(x.r),c:Number(x.c)})),cost=BUILD_COST[cells.length];
    const b=gameBoard(),connected=getOwnConnected(who),unique=new Set(cells.map(x=>`${x.r},${x.c}`));
    const contiguous=cells.every((x,i)=>x.r>=1&&x.r<=8&&x.c>=0&&x.c<8&&b?.[x.r]?.[x.c]?.type==='empty'&&(i===0?neighbors.some(d=>connected.has(`${x.r+d.r},${x.c+d.c}`)):Math.abs(x.r-cells[i-1].r)+Math.abs(x.c-cells[i-1].c)===1));
    if(!p||!cost||unique.size!==cells.length||!contiguous||Number(p.earth||0)<cost||gameCurrentPlayer()!==who||window.v215State?.stage!=='spend'||window.v215State?.pathMode!=null||typeof markNewPathCells!=='function'||typeof finishActionAndAutoTransition!=='function'){
      // Avoid '길 확장/생성' in an unsuccessful finisher log: older finishers interpret those words as a paid action.
      if(typeof finishActionAndAutoTransition==='function')finishActionAndAutoTransition('[AI 대기] 선택한 길 후보가 유효하지 않아 개척력을 사용하지 않았습니다.');
      return;
    }
    const meta={kind:'path',player:who,cells,cost},previous=window.__v119ActionMeta;window.__v119ActionMeta=meta;
    const previousPaid=window.__v1109BuildCostAlreadyPaid;
    try{
      markNewPathCells(cells,who);
      p.earth-=cost;
      if(cand.routePlan)v163RememberRoute(who,cand.routePlan);
      if(cand.breakthrough&&cand.bridgePlan)rememberBridge(who,cand.bridgePlan);
      // The terrain writer is already paid: suppress the legacy finisher's extra cost, as in the player path action.
      window.__v1109BuildCostAlreadyPaid=true;
      finishActionAndAutoTransition(`[AI 적극 확장] 연속 길 ${cells.length}칸 생성 · 개척력 ${cost}개 사용`);
    }
    finally{window.__v1109BuildCostAlreadyPaid=previousPaid;setTimeout(()=>{if(window.__v119ActionMeta===meta)window.__v119ActionMeta=previous||null;},0);}
    return;
  }
  let meta=null;
  if(cand?.type==='summon')meta={kind:'summon',player:Number(cand.player||2),monster:cand.monster,count:Number(cand.count||1),cost:Number(cand.cost||0),method:cand.method,placement:cand.placement?{r:Number(cand.placement.r),c:Number(cand.placement.c)}:null,earthCost:cand.method==='net'?5:cand.method==='mininet'?4:0};
  else if(cand?.type==='path'||cand?.type==='path2') {const cells=(cand.cells||[{r:cand.r,c:cand.c}]).map(x=>({r:Number(x.r),c:Number(x.c)}));meta={kind:'path',player:Number(cand.player||2),cells,cost:BUILD_COST[cells.length]||1};}
  else if(cand?.type==='destroy'){const cells=(cand.cells||[]).map(x=>({r:Number(x.r),c:Number(x.c)}));meta={kind:'destroy',player:Number(cand.player||2),cells,cost:DESTROY_COST[cells.length]||1};}
  const previous=window.__v119ActionMeta; if(meta)window.__v119ActionMeta=meta;
  try{return typeof oldApplyAI==='function'?oldApplyAI.apply(this,arguments):undefined;}
  finally{setTimeout(()=>{if(meta&&window.__v119ActionMeta===meta)window.__v119ActionMeta=previous||null;},0);}
};

// Exchange only when spending four earth creates a materially better legal summon option.
function chooseAIExchange(){
  const p=gamePlayerObject(gameCurrentPlayer());if(!p||Number(p.earth||0)<4||availableStarsFor(p)>=8)return null;
  const current=availableStarsFor(p),after=current+1;
  function bestInstant(life){
    let best=-Infinity;
    for(const monster of gameMonsters()){
      const counts=validCandidateCounts(monster,life,gameCurrentPlayer());if(!counts.length)continue;
      let spots=[];try{spots=typeof window.getAIInstantCells==='function'?(window.getAIInstantCells(gameCurrentPlayer(),monster)||[]):[];}catch(_){}
      if(!spots.length)continue;
      for(const count of counts){const cost=Number(window.calculateSummonCost(monster,count));if(cost>life||cost>5)continue;
        const place=spots[0];best=Math.max(best,aiCandidateUtility(monster,count,cost,place,gameCurrentPlayer()));
      }
    }
    return best;
  }
  const currentBest=bestInstant(current),afterBest=bestInstant(after);
  // Three earth could build a two-cell route; exchange only when it unlocks a noticeably better immediate summon.
  return afterBest>currentBest+5?'earth-life':null;
}
const oldFinishExchange=window.v215FinishExchange;
window.v215FinishExchange=function(){
  if(gameAI()&&window.__qaCPU(gameCurrentPlayer())&&window.v215State?.stage==='exchange'&&!window.v215State.exchangeUsed){
    try{const choice=chooseAIExchange();if(choice&&typeof window.v215Exchange==='function')window.v215Exchange(choice);}catch(e){console.warn('v1.10.19 exchange evaluation',e);}
  }
  return typeof oldFinishExchange==='function'?oldFinishExchange.apply(this,arguments):undefined;
};

// Accuracy-aware attack scoring and bounded combat search prevent late-turn board simulations from monopolizing the UI.
// Repeated Normal counter idle: prove a small rear reposition on existing paths, not an immediate attack.
function v142SafeRouteAdvance(entries,player,enemies,spend){
  const b=gameBoard(),enemy=3-player,p=gamePlayerObject(enemy),life=Math.min(8,Math.max(0,Number(p?.stars||0))+3),earth=Math.min(8,Math.max(0,Number(p?.earth||0))+3),reward=Math.max(0,Number(p?.baseRewardStars||0)),resources=[[life,earth]];
  if(!spend()||window.__dttNineMode?.effective(player)==='nine_hunter')return null;
  if(life>=2)resources.push([life-2,Math.min(8,earth+1)]);if(earth>=4)resources.push([Math.min(8,life+1),earth-4]);
  const corners=[[1,0],[1,7],[8,0],[8,7]],enemyCorners=corners.every(([r,c])=>b[r][c].units.some(u=>Number(u.owner)===enemy&&u.hp>0&&Number(u.level)>=2));
  if(resources.some(([l,e])=>Number(p?.hp)===2&&l+reward>=6&&e>=6||enemyCorners&&l+reward>=8&&e>=8))return null;
  // Refuse the fallback whenever a standard single ambush may be jointly affordable; no placement optimism.
  for(const m of gameMonsters()){
    if(!window.v140IsAmbushUnit?.(m))continue;if(!spend())return null;if(Number(m.level)>=9||window.__v214BannedNames?.includes(m.name)||!window.canSummonMore?.(m,1,enemy))continue;
    const cost=Number(window.calculateSummonCost?.(m,1));if(!Number.isFinite(cost))return null;
    for(const method of ['instant','mininet','net'])if(window.v120AllowedSummonMethod?.(cost,1,method)&&resources.some(([l,e])=>l+reward>=cost&&e>=(method==='net'?5:method==='mininet'?4:0)))return null;
  }
  const hostile=new Map();for(const e of enemies)hostile.set(e.r*8+e.c,{r:e.r,c:e.c});
  const dirs=[[-1,0],[1,0],[0,-1],[0,1]],plain=u=>Number(u.owner)===player&&u.hp>0&&!u.hasAttackedThisTurn&&!u.isSummonTurn&&!u.summonedThisTurn&&!isMage(u)&&!u.specialAbility&&(!u.abilityId||u.abilityId==='none')&&!u.abilityWindWalk&&!u.poisonTurns&&!u.burnTurns&&!u.movementSlowTurns&&!u.coldSlowActive&&!u.slowMovementBudgetPenalty&&!u.lv9FusionPending;
  const ranked=[...entries].sort((a,z)=>z.score-a.score),seen=new Set();let checked=0;
  for(const e of ranked){
    if(!spend())return null;const key=[e.from.r,e.from.c,e.pos.r,e.pos.c].join(',');if(seen.has(key))continue;seen.add(key);
    const source=b[e.from.r]?.[e.from.c],to=b[e.pos.r]?.[e.pos.c],units=source?.units||[];
    if(corners.some(([r,c])=>r===e.from.r&&c===e.from.c))continue;
    if(!(e.score>.3&&e.score<=2.5&&e.metrics?.threat===0&&e.pos.d>0&&!e.pos.merge&&to?.type==='path'&&!to.units.length&&units.length&&units.every(plain)&&units.every(u=>Number(u.remainingMove??u.move)>=e.pos.d)))continue;
    if(++checked>4)break;
    let safe=true;
    for(const at of hostile.values()){
      if(!spend())return null;const stack=b[at.r][at.c].units;
      if(stack.some(u=>isMage(u)||u.abilityWindWalk||u.name==='실반 바람 독수리'||u.__v179BatMoveBonus||u.__v179BatMoveBonusActive||u.slimeFusionPending||u.lv9FusionPending||u.abilityId&&!['none','dogPack'].includes(u.abilityId))){safe=false;break;}
      const envelope=Math.max(...stack.map(u=>Math.max(0,Number(u.move||0),Number(u.remainingMove||0))+Math.max(Number(u.range||1),Number(window.getEffectiveAttackRange({...u,isSummonTurn:false,hasMovedThisTurn:false,remainingMove:Number(u.move||0)},'path')))));
      // Chebyshev is a lower bound even for diagonal movement; assume terrain can be opened.
      if(Math.max(Math.abs(at.r-e.pos.r),Math.abs(at.c-e.pos.c))<=envelope){safe=false;break;}
    }
    if(!safe)continue;
    const pass=units.every(u=>Number(u.move||0)>=2),distance=new Map(),queue=[];
    for(const at of hostile.values())for(const[dr,dc]of dirs){
      if(!spend())return null;const r=at.r+dr,c=at.c+dc,cell=b[r]?.[c],k=r*8+c;
      if(r<1||r>8||c<0||c>7||cell?.type!=='path'||cell.units.length||distance.has(k))continue;distance.set(k,0);queue.push({r,c});
    }
    const fromKey=e.from.r*8+e.from.c,toKey=e.pos.r*8+e.pos.c,move=Math.min(...units.map(u=>Number(u.move||0)));
    if(!(move>=1&&move<=3))continue;
    // An ally may be crossed but cannot be used as a turn-ending landing. Compare whole legal moves.
    for(let i=0;i<queue.length&&(!distance.has(fromKey)||!distance.has(toKey));i++){
      const reach=[{r:queue[i].r,c:queue[i].c,d:0}],visited=new Set([queue[i].r*8+queue[i].c]);
      for(let j=0;j<reach.length;j++){
        if(!spend())return null;const at=reach[j];if(at.d>=move)continue;
        for(const[dr,dc]of dirs){
          const r=at.r+dr,c=at.c+dc,k=r*8+c,cell=b[r]?.[c];
          if(r<1||r>8||c<0||c>7||visited.has(k)||cell?.type!=='path'||cell.units.some(u=>Number(u.owner)!==player))continue;
          const open=!cell.units.length||k===fromKey;if(!open&&!pass)continue;visited.add(k);reach.push({r,c,d:at.d+1});
          if(open&&!distance.has(k)){distance.set(k,distance.get(queue[i].r*8+queue[i].c)+1);queue.push({r,c});}
        }
      }
    }
    const before=distance.get(fromKey),after=distance.get(toKey);
    if(Number.isFinite(before)&&Number.isFinite(after)&&after<before)return{type:'move',sr:e.from.r,sc:e.from.c,dr:e.pos.r,dc:e.pos.c,distance:e.pos.d,score:e.score,safeApproach:true,routeAdvance:true,routeProgress:before-after,routeTurnsBefore:before,routeTurnsAfter:after,description:'safe route advance'};
  }
  return null;
}

// Bounded confirmed extra exposure from one new net-summoned ambush; not an exhaustive safety proof.
function v140NetAmbushMovePenalty(candidate,player,spend,difficulty){
  const b=gameBoard(),src=b[candidate.sr]?.[candidate.sc],dst=b[candidate.dr]?.[candidate.dc],enemy=3-player;
  if(!src?.units?.length||dst?.type!=='path'||dst.units.length||src.units.some(u=>Number(u.owner)!==player||isMage(u)||u.abilityId&&u.abilityId!=='none'||u.specialAbility))return 0;
  const wallet=gamePlayerObject(enemy),life=Math.min(8,Math.max(0,Number(wallet?.stars||0))+3),earth=Math.min(8,Math.max(0,Number(wallet?.earth||0))+3),reward=Math.max(0,Number(wallet?.baseRewardStars||0));
  const resources=[[life,earth]];
  if(life>=2)resources.push([life-2,Math.min(8,earth+1)]);
  if(earth>=4)resources.push([Math.min(8,life+1),earth-4]);
  const monsters=[];
  for(const m of gameMonsters()){
    if(!spend())return 0;
    if(Number(m.level)>=9||m.isFusionOnly||isMage(m)||!window.v140IsAmbushUnit?.(m)||window.__v214BannedNames?.includes(m.name))continue;
    const cost=Number(window.calculateSummonCost?.(m,1));if(!Number.isFinite(cost)||!resources.some(([l,e])=>l+reward>=cost&&e>=4)||!window.canSummonMore?.(m,1,enemy))continue;
    monsters.push({m,cost});
  }
  if(!monsters.length)return 0;monsters.sort((a,b)=>Number(b.m.range)-Number(a.m.range));
  const anchors=[],dirs=[[-1,0],[1,0],[0,-1],[0,1]];
  for(let r=1;r<9;r++)for(let c=0;c<8;c++){
    if(!spend())return 0;if(b[r][c].type!=='empty'||!territoryContains(r,enemy))continue;
    if(dirs.some(([dr,dc])=>['path','base_p1','base_p2'].includes(b[r+dr]?.[c+dc]?.type)))anchors.push({r,c});
  }
  const distance=a=>Math.abs(a.r-candidate.dr)+Math.abs(a.c-candidate.dc);
  anchors.sort((a,z)=>distance(a)-distance(z)||Math.abs(a.r-candidate.dr)-Math.abs(z.r-candidate.dr));
  const source=src.units,destination=dst.units,moved=source.map(u=>({...u,remainingMove:Math.max(0,Number(u.remainingMove??u.move??0)-candidate.distance),hasMovedThisTurn:true}));
  function utilityAt(anchor,monster,after){
    const target=after?{r:candidate.dr,c:candidate.dc}:{r:candidate.sr,c:candidate.sc};
    const born={...monster,owner:enemy,hp:monster.hp,maxHp:monster.hp,isSummonTurn:true,remainingMove:Number(monster.move||0),remainingAttacks:Number(monster.attacks??1),hasMovedThisTurn:false,hasAttackedThisTurn:false,actionUsedThisTurn:false,baseAttackUsedThisTurn:false};
    const spawn=b[anchor.r][anchor.c],savedSpawn=spawn.units;let best=0;
    try{
      if(after){src.units=[];dst.units=moved;}
      spawn.units=[born];
      // Charge the board-size BFS upper bound before running the live helper.
      for(let i=0;i<256;i++)if(!spend())return null;
      const landings=window.v19ReachableCells?.(anchor.r,anchor.c,born.remainingMove,enemy);if(!Array.isArray(landings))return null;
      for(const pos of landings){
        if(!spend())return null;const cell=b[pos.r]?.[pos.c];if(!cell||pos.merge||pos.d>0&&cell.units.length)continue;
        const fresh={...born,remainingMove:Math.max(0,born.remainingMove-pos.d),hasMovedThisTurn:pos.d>0};
        if(window.getAttackDistance(pos.r,pos.c,target.r,target.c,'path')>window.getEffectiveAttackRange(fresh,'path'))continue;
        const saved=cell.units;
        try{
          spawn.units=[];cell.units=[fresh];if(!spend())return null;
          const value=Number(window.v19GetAttackActionValue?.(pos.r,pos.c,target.r,target.c,enemy));
          if(Number.isFinite(value)&&value>0){const commitment=difficulty==='hard'?(value>=4?14:value>=1?3:0):(value>=6?8:value>=2?1.5:0);best=Math.max(best,value+commitment);}
        }finally{cell.units=saved;spawn.units=[born];}
      }
      return best;
    }finally{spawn.units=savedSpawn;src.units=source;dst.units=destination;}
  }
  let placements=0;
  for(const {m,cost}of monsters)for(const method of ['net','mininet']){
    const terrainCost=method==='net'?5:4;
    if(!window.v120AllowedSummonMethod?.(cost,1,method)||!resources.some(([l,e])=>l+reward>=cost&&e>=terrainCost))continue;
    const nets=method==='net'?OFFICIAL_CUBE_NETS:MINI_CUBE_NETS;
    for(const anchor of anchors){
      if(!spend())return 0;
      // Chebyshev is a lower bound on live physical attack distance plus ground movement.
      if(Math.max(Math.abs(anchor.r-candidate.dr),Math.abs(anchor.c-candidate.dc))>Number(m.move||0)+Number(m.range||1))continue;
      const seen=new Set();
      const rotations=candidate.dr<anchor.r?[2,3,0,1]:[0,1,2,3];
      for(const net of nets)for(let flip=0;flip<2;flip++)for(const rot of rotations){
        let shape=net.shape.map(p=>({r:p.r,c:(flip?-1:1)*p.c}));for(let i=0;i<rot;i++)shape=shape.map(p=>({r:p.c,c:-p.r}));
        for(const root of shape){
          if(!spend())return 0;const offsets=shape.map(p=>({r:p.r-root.r,c:p.c-root.c})),key=offsets.map(p=>p.r+','+p.c).sort().join(';');if(seen.has(key))continue;seen.add(key);
          const cells=[];let fits=true;
          for(const p of offsets){if(!spend())return 0;const r=anchor.r+p.r,c=anchor.c+p.c;if(r<1||r>8||c<0||c>7||b[r][c].type!=='empty'){fits=false;break;}cells.push(b[r][c]);}
          if(!fits||!window.checkNetValidityForPlayer?.(anchor.r,anchor.c,offsets,enemy,'summon'))continue;
          if(++placements>3)return 0;
          try{
            for(const cell of cells)cell.type='path';
            const after=utilityAt(anchor,m,true);if(after===null)return 0;if(!(after>0))continue;
            const before=utilityAt(anchor,m,false);if(before===null)return 0;
            // One witnessed legal response is enough to penalize; never sum hypothetical opponents.
            if(after>before)return after-before;
          }finally{for(const cell of cells)cell.type='empty';}
        }
      }
    }
  }
  return 0;
}

function isMage(u){return !!(u?.isSpellcaster||(gameMonsters()||[]).find(m=>m.name===u?.name)?.isSpellcaster);}
// Reconstructed research candidate: range opportunity after movement, not guaranteed damage.
function v133InRangeAfterMove(stack,to,target){
  const base=target.type==='base_p1'||target.type==='base_p2',spent=Math.max(0,Number(to.d)||0);
  return stack.some(u=>{
    if(u.isSummonTurn&&(!window.v140IsAmbushUnit?.(u)||base))return false;
    const attacks=typeof window.getUnitRemainingAttacks==='function'?Number(window.getUnitRemainingAttacks(u)):Number(u.remainingAttacks??u.attacks??1);if(!(attacks>0))return false;
    const future={...u,remainingMove:Math.max(0,Number(u.remainingMove??u.move??0)-spent),hasMovedThisTurn:!!u.hasMovedThisTurn||spent>0};
    const spell=isMage(u)&&!base;
    const distance=spell?(typeof window.v201SpellDistance==='function'?window.v201SpellDistance(to.r,to.c,target.r,target.c):Math.abs(to.r-target.r)+Math.abs(to.c-target.c)):window.getAttackDistance(to.r,to.c,target.r,target.c,target.type||'');
    return distance<=window.getEffectiveAttackRange(future,target.type||'')&&(!['드워프 성벽깨미','드워프 거석 투석기'].includes(u.name)||distance>=2);
  });
}
// Normal/Hard: bounded immediate move -> strike evaluation without executing attacks in search.
// Prove absence of distant ground replies; unknown cases retain the original threat.
// Plain kills can open an instant summon tile. Forecast one single ambush reply, including movement on current paths.
function v138ClearedPathAmbushPenalty(sr,sc,tr,tc,player,spend,difficulty){
  const b=gameBoard(),source=b[sr]?.[sc],target=b[tr]?.[tc],enemy=3-player;
  if(!source?.units?.length||target?.type!=='path'||!target.units?.length||typeof territoryContains!=='function'||!territoryContains(tr,enemy)||typeof getStraightDistanceFromBase!=='function'||getStraightDistanceFromBase(tr,tc,enemy)>2)return 0;
  const plain=u=>!isMage(u)&&!(u.abilityId&&u.abilityId!=='none')&&!u.specialAbility;
  const attackers=source.units.filter(u=>Number(u.owner)===player&&u.hp>0&&v133InRangeAfterMove([u],{r:sr,c:sc,d:0},{...target,r:tr,c:tc}));
  if(!attackers.length||attackers.some(u=>!plain(u))||target.units.some(u=>Number(u.owner)!==enemy||!plain(u)))return 0;
  const minDef=Math.min(...target.units.map(u=>Number(u.def||0))),maxDamage=attackers.reduce((n,u)=>n+Math.max(1,Number(u.atk||0)-minDef),0);
  if(target.units.reduce((n,u)=>n+Math.max(0,Number(u.hp||0)),0)>maxDamage)return 0;
  const p=gamePlayerObject(enemy),stars=Number(p?.stars),earth=Number(p?.earth),reward=Number(p?.baseRewardStars||0);
  if(!Number.isFinite(stars)||!Number.isFinite(earth)||!Number.isFinite(reward))return null;
  const futureEarth=Math.min(8,Math.max(0,earth)+3),futurePower=Math.min(8,Math.max(0,stars)+3+(futureEarth>=4?1:0))+Math.max(0,reward);
  const saved=target.units;let penalty=0;
  try{
    target.units=[];
    for(const m of gameMonsters()){
      if(!spend())return null;
      if(!window.v140IsAmbushUnit?.(m)||Number(m.level)>=9||m.isFusionOnly||window.__v214BannedNames?.includes(m.name))continue;
      const cost=Number(window.calculateSummonCost?.(m,1));if(!Number.isFinite(cost)||cost>futurePower||!window.v120AllowedSummonMethod?.(cost,1,'instant')||!window.canSummonMore?.(m,1,enemy))continue;
      if(!spend())return null;
      const places=window.getAIInstantCells?.(enemy,m);if(!Array.isArray(places))return null;
      // Account for the live placement helper's fixed 10x8 scan in the same work budget.
      for(let i=0;i<80;i++)if(!spend())return null;
      if(!places.some(p=>p.r===tr&&p.c===tc))continue;
      const born={...m,owner:enemy,hp:m.hp,maxHp:m.hp,isSummonTurn:true,remainingMove:Number(m.move||0),remainingAttacks:Number(m.attacks??1),hasMovedThisTurn:false,hasAttackedThisTurn:false,actionUsedThisTurn:false,baseAttackUsedThisTurn:false};
      try{
        const spawned=[born];target.units=spawned;let landings=[{r:tr,c:tc,d:0}];
        // An already adjacent plain melee ambush has the same attack value without moving.
        if(window.getAttackDistance(tr,tc,sr,sc,'path')>window.getEffectiveAttackRange(born,'path')){
          if(!spend())return null;
          const move=Number(window.getStackRemainingMove?.(target)??born.remainingMove);if(!Number.isFinite(move)||move<0)return null;
          landings=window.v19ReachableCells?.(tr,tc,move,enemy);if(!Array.isArray(landings))return null;
          // The board has at most 64 traversable inner cells, each with four neighbors.
          for(let i=0;i<256;i++)if(!spend())return null;
        }
        for(const pos of landings){
          if(!spend())return null;const at=b[pos.r]?.[pos.c];if(!at||pos.merge||pos.d>0&&at.units.length)continue;
          const moved={...born,remainingMove:Math.max(0,born.remainingMove-Number(pos.d||0)),hasMovedThisTurn:pos.d>0};
          if(window.getAttackDistance(pos.r,pos.c,sr,sc,'path')>window.getEffectiveAttackRange(moved,'path'))continue;
          const previous=at.units;
          try{
            target.units=[];at.units=[moved];if(!spend())return null;
            const value=Number(window.v19GetAttackActionValue?.(pos.r,pos.c,sr,sc,enemy));
            if(Number.isFinite(value)&&value>0){const commitment=difficulty==='hard'?(value>=4?14:value>=1?3:0):(value>=6?8:value>=2?1.5:0);penalty=Math.max(penalty,value+commitment);}
          }finally{at.units=previous;target.units=spawned;}
        }
      }finally{target.units=[];}
    }
    return penalty;
  }finally{target.units=saved;}
}

function v135UnreachableReplyThreat(entry,player,spend,target){
  const b=gameBoard(),enemy=3-player;let removed=0;
  const moving=b[entry.pos.r]?.[entry.pos.c]?.units||[];
  if(!moving.length||moving.some(u=>isMage(u)||u.abilityId&&u.abilityId!=='none'))return 0;
  const targetCell=b[target?.tr]?.[target?.tc];if(!targetCell)return null;const targetUnits=targetCell.units,roadChanges=[];
  // Removing the attacked stack widens access if the shot kills a blocker; it does not claim a kill.
  try{targetCell.units=[];
  // Future die <=3 and one exchange <=1: consider possibilities, never the future random result.
  const reserve=Number(gamePlayerObject(enemy)?.earth);if(!Number.isFinite(reserve))return null;
  const futureEarth=Math.min(8,Math.max(0,reserve)+4),maxNew=[1,2,3,4].filter(n=>BUILD_COST[n]<=futureEarth).pop()||0;
  const home=enemy===1?9:0,costs=new Map(),layers=Array.from({length:maxNew+1},()=>[]),dirs=[[1,0],[-1,0],[0,1],[0,-1]];
  for(const c of [3,4]){costs.set(home*8+c,0);layers[0].push({r:home,c});}
  // The union over-approximates separate legal builds; uncertainty retains the original threat.
  for(let cost=0;cost<=maxNew;cost++)for(let i=0;i<layers[cost].length;i++){
    const at=layers[cost][i];if(costs.get(at.r*8+at.c)!==cost)continue;
    for(const[dr,dc]of dirs){
      if(!spend())return null;const r=at.r+dr,c=at.c+dc,cell=b[r]?.[c];if(r<1||r>8||c<0||c>7||!cell||!['path','empty'].includes(cell.type))continue;
      const next=cost+(cell.type==='empty'?1:0),key=r*8+c;if(next>maxNew||next>=(costs.get(key)??Infinity))continue;costs.set(key,next);layers[next].push({r,c});
    }
  }
  for(const[key,cost]of costs){if(!spend())return null;const cell=b[Math.floor(key/8)]?.[key%8];if(cost>0&&cell?.type==='empty'){roadChanges.push([cell,cell.type]);cell.type='path';}}

  // Read original terrain for net legality: ordinary hypothetical roads are not real anchors.
  const originalTypes=new Map(roadChanges.map(([cell,type])=>[cell,type])),netCoverCache=new Map();let netShapes=null,netAnchors=null;
  const originalType=(r,c)=>{const cell=b[r]?.[c];return originalTypes.get(cell)??cell?.type;};
  function netCanCover(r,c){
    const key=r*8+c;if(netCoverCache.has(key))return netCoverCache.get(key);
    if(netAnchors===null){
      if(typeof territoryContains!=='function')return null;netAnchors=[];
      for(let ar=1;ar<9;ar++)for(let ac=0;ac<8;ac++){
        if(!spend())return null;if(originalType(ar,ac)!=='empty'||!territoryContains(ar,enemy))continue;
        for(const[dr,dc]of dirs){if(!spend())return null;if(['path','base_p1','base_p2'].includes(originalType(ar+dr,ac+dc))){netAnchors.push({r:ar,c:ac});break;}}
      }
    }
    // A connected four/six-cell net cannot span more than five orthogonal steps.
    let nearAnchor=false;for(const a of netAnchors){if(!spend())return null;if(Math.abs(a.r-r)+Math.abs(a.c-c)<=5){nearAnchor=true;break;}}
    if(!nearAnchor){netCoverCache.set(key,false);return false;}
    if(netShapes===null){
      const lists=[];if(futureEarth>=4)lists.push(typeof MINI_CUBE_NETS==='undefined'?null:MINI_CUBE_NETS);if(futureEarth>=5)lists.push(typeof OFFICIAL_CUBE_NETS==='undefined'?null:OFFICIAL_CUBE_NETS);
      if(lists.some(x=>!Array.isArray(x)||!x.length))return null;
      netShapes=[];const seen=new Set();
      for(const list of lists)for(const net of list)for(let flip=0;flip<2;flip++){
        if(!Array.isArray(net?.shape)||!net.shape.length)return null;
        let shape=net.shape.map(p=>({r:Number(p.r),c:(flip?-1:1)*Number(p.c)}));
        for(let rot=0;rot<4;rot++){
          if(!spend())return null;const mr=Math.min(...shape.map(p=>p.r)),mc=Math.min(...shape.map(p=>p.c)),norm=shape.map(p=>({r:p.r-mr,c:p.c-mc}));
          if(norm.some(p=>!Number.isInteger(p.r)||!Number.isInteger(p.c)))return null;
          const k=norm.map(p=>p.r+','+p.c).sort().join(';');if(!seen.has(k)){seen.add(k);netShapes.push(norm);}shape=shape.map(p=>({r:p.c,c:-p.r}));
        }
      }
    }
    for(const shape of netShapes)for(const face of shape){
      if(!spend())return null;const cells=[];let fits=true;
      for(const p of shape){
        if(!spend())return null;const nr=r+p.r-face.r,nc=c+p.c-face.c;
        if(nr<1||nr>8||nc<0||nc>7||originalType(nr,nc)!=='empty'){fits=false;break;}cells.push({r:nr,c:nc});
      }
      if(!fits)continue;
      // Any face can be chosen as the anchor; its territory matters, tile ownership does not.
      for(const p of cells){
        if(!spend())return null;if(typeof territoryContains!=='function')return null;if(!territoryContains(p.r,enemy))continue;
        for(const[dr,dc]of dirs){if(!spend())return null;if(['path','base_p1','base_p2'].includes(originalType(p.r+dr,p.c+dc))){netCoverCache.set(key,true);return true;}}
      }
    }
    netCoverCache.set(key,false);return false;
  }
  function netMayOpenReply(r,c,move,landings,fresh){
    // If even an empty, fully traversable board cannot provide a firing position, a net cannot help.
    let geometricallyPossible=false;
    for(let nr=Math.max(1,r-move);nr<=Math.min(8,r+move)&&!geometricallyPossible;nr++)for(let nc=Math.max(0,c-move);nc<=Math.min(7,c+move);nc++){
      const used=Math.abs(nr-r)+Math.abs(nc-c);if(used>move)continue;if(!spend())return null;
      for(const u of fresh){if(!spend())return null;const future={...u,remainingMove:Math.max(0,Number(u.move||0)-used),hasMovedThisTurn:used>0};if(window.getAttackDistance(nr,nc,entry.pos.r,entry.pos.c,'path')<=window.getEffectiveAttackRange(future,'path')){geometricallyPossible=true;break;}}
    }
    if(!geometricallyPossible)return false;
    const gaps=new Set();
    for(const pos of [{r,c,d:0},...landings]){
      if(!(Number(pos.d)<move))continue;
      for(const[dr,dc]of dirs){if(!spend())return null;const nr=pos.r+dr,nc=pos.c+dc;if(nr<1||nr>8||nc<0||nc>7||b[nr][nc].type!=='empty')continue;gaps.add(nr*8+nc);}
    }
    // Any route through newly created terrain must first enter one of these empty frontier cells.
    // Covering it need not complete a shot: that uncertainty conservatively retains the original threat.
    for(const key of gaps){const possible=netCanCover(Math.floor(key/8),key%8);if(possible!==false)return possible;}
    return false;
  }

  for(let r=1;r<9;r++)for(let c=0;c<8;c++){
    if(!spend())return null;const cell=b[r][c],units=cell.units||[];if(!units.length)continue;
    const d=dist({r,c},entry.pos);
    if(!units.every(u=>Number(u.owner)===enemy&&u.hp>0&&Number(u.range)>1&&d>Number(u.range)&&d<=Number(u.range)+Number(u.move||0)))continue;
    if(units.some(u=>isMage(u)||u.abilityWindWalk||u.name==='실반 바람 독수리'||u.name==='들개 무리궁수'||u.slimeFusionPending||u.lv9FusionPending||u.__v179BatMoveBonus||u.__v179BatMoveBonusActive||u.movementSlowTurns||u.coldSlowActive||u.slowMovementBudgetPenalty||u.abilityId&&u.abilityId!=='none'))continue;
    const fresh=units.map(u=>({...u,isSummonTurn:false,summonedThisTurn:false,hasMovedThisTurn:false,hasAttackedThisTurn:false,actionUsedThisTurn:false,baseAttackUsedThisTurn:false,remainingMove:Number(u.move||0),remainingAttacks:Number(u.attacks??1)}));
    let canReply=false,unknown=false;
    try{
      cell.units=fresh;const move=Math.max(0,Math.min(...fresh.map(u=>Number(u.move||0))));
      // Occupants can vacate or die before this group acts; never use them as proof of no access.
      for(let ar=Math.max(1,r-move);ar<=Math.min(8,r+move)&&!unknown;ar++)for(let ac=Math.max(0,c-move);ac<=Math.min(7,c+move);ac++){
        if(Math.abs(ar-r)+Math.abs(ac-c)>move)continue;if(!spend())return null;
        if((ar!==r||ac!==c)&&!(ar===entry.pos.r&&ac===entry.pos.c)&&b[ar][ac].units.length){unknown=true;break;}
      }
      if(unknown)continue;
      const landings=window.v19ReachableCells?.(r,c,move,enemy);if(!Array.isArray(landings)){unknown=true;continue;}
      for(const pos of landings){
        if(!spend())return null;if(pos.d>0&&(pos.merge||b[pos.r]?.[pos.c]?.units.length)){unknown=true;continue;}
        for(const u of fresh){
          if(!spend())return null;if(!(u.remainingAttacks>0))continue;
          const future={...u,remainingMove:Math.max(0,Number(u.move||0)-Number(pos.d||0)),hasMovedThisTurn:pos.d>0},distance=window.getAttackDistance(pos.r,pos.c,entry.pos.r,entry.pos.c,'path');
          if(distance<=window.getEffectiveAttackRange(future,'path')){canReply=true;break;}
        }
        if(canReply)break;
      }
      if(!canReply&&!unknown){const net=netMayOpenReply(r,c,move,landings,fresh);if(net===null)return null;unknown=net;}
    }finally{cell.units=units;}
    if(!canReply&&!unknown)removed+=units.length*.35;
  }
  return removed;
  }finally{for(const[cell,type]of roadChanges)cell.type=type;targetCell.units=targetUnits;}
}
function v134MoveAttack(entry,player,spend,difficulty='hard'){
  const b=gameBoard(),src=b[entry.from.r]?.[entry.from.c],dst=b[entry.pos.r]?.[entry.pos.c];
  if(!src||!dst||dst.units.length||src.units.some(u=>Number(u.owner)!==player))return null;
  const sourceUnits=src.units,destinationUnits=dst.units;
  const moved=sourceUnits.map(u=>({...u,remainingMove:Math.max(0,Number(u.remainingMove??u.move??0)-entry.pos.d),hasMovedThisTurn:true}));
  let best=null;
  try{
    src.units=[];dst.units=moved;
    for(let r=1;r<9;r++)for(let c=0;c<8;c++){
      const target=b[r][c];if(!(target.units||[]).some(u=>Number(u.owner)!==player))continue;
      if(!spend())return best;
      if(!v133InRangeAfterMove(moved,{...entry.pos,d:0},{...target,r,c}))continue;
      const mage=moved.some(isMage);
      let value=typeof window.v19GetAttackActionValue==='function'?window.v19GetAttackActionValue(entry.pos.r,entry.pos.c,r,c,player):-Infinity;
      if(mage){const spell=spellAttackValue(entry.pos.r,entry.pos.c,r,c,player);if(Number.isFinite(spell))value=Math.max(value,spell);}
      if(!(value>0)||!Number.isFinite(value))continue;
      if(!mage)value*=normalAccuracyCorrection(moved,entry.pos,{...target,r,c},player);
      const commitment=difficulty==='normal'?(value>=6?8:value>=2?1.5:0):(value>=4?14:value>=1?3:0);
      const utility=value+commitment;
      if(!best||utility>best.utility)best={tr:r,tc:c,utility};
    }
    if(best){
      best.unreachableThreat=v135UnreachableReplyThreat(entry,player,spend,best);
      best.instantAmbushPenalty=v138ClearedPathAmbushPenalty(entry.pos.r,entry.pos.c,best.tr,best.tc,player,spend,difficulty);
      if(best.instantAmbushPenalty===null)return null;
    }
    return best;
  }finally{src.units=sourceUnits;dst.units=destinationUnits;}
}
function dist(a,b){return Math.abs(a.r-b.r)+Math.abs(a.c-b.c);}
function targetIsEnemyBase(cell,player){return !!cell&&((player===1&&cell.type==='base_p2')||(player===2&&cell.type==='base_p1'));}
function targetIsOwnBase(cell,player){return !!cell&&((player===1&&cell.type==='base_p1')||(player===2&&cell.type==='base_p2'));}
function attackDistance(from,target,isSpell=false){
  if(isSpell&&typeof window.v201SpellDistance==='function')return window.v201SpellDistance(from.r,from.c,target.r,target.c);
  if(typeof window.getAttackDistance==='function')return window.getAttackDistance(from.r,from.c,target.r,target.c,target.type||'');
  return dist(from,target);
}
function approximateAttackChance(stack,from,target,player){
  const base=targetIsEnemyBase(target,player),ready=(stack||[]).filter(u=>Number(u.owner)===Number(player)&&!u.isSummonTurn&&(typeof window.getUnitRemainingAttacks!=='function'||window.getUnitRemainingAttacks(u)>0));if(!ready.length)return 0;
  let sum=0,n=0;for(const u of ready){const spell=isMage(u)&&!base,d=attackDistance(from,target,spell);const p=typeof window.v196HitChance==='function'?window.v196HitChance(u,d,target.type):(Number(u.range)>1&&d>1?.75:1);sum+=p*(spell?.75:1);n++;}return n?sum/n:0;
}
function normalAccuracyCorrection(stack,from,target,player){
  const ready=(stack||[]).filter(u=>Number(u.owner)===Number(player)&&!u.isSummonTurn&&(typeof window.getUnitRemainingAttacks!=='function'||window.getUnitRemainingAttacks(u)>0));
  if(!ready.length||ready.some(u=>isMage(u)))return 1; // The spell scorer already uses the live hit chance.
  let old=0,now=0,n=0;for(const u of ready){const d=attackDistance(from,target,false),prev=(Number(u.range||1)<=1||(d===1&&!u.hasMovedThisTurn))?1:.75,live=typeof window.v196HitChance==='function'?window.v196HitChance(u,d,target.type):prev;old+=prev;now+=live;n++;}
  return n&&old>0?now/old:1;
}
function spellAttackValue(sr,sc,tr,tc,player){
  const source=gameBoard()?.[sr]?.[sc],main=gameBoard()?.[tr]?.[tc];if(!source||!main||main.type==='base_p1'||main.type==='base_p2')return -Infinity;
  const casters=(source.units||[]).filter(u=>Number(u.owner)===Number(player)&&isMage(u)&&!u.isSummonTurn&&(typeof window.getUnitRemainingAttacks!=='function'||window.getUnitRemainingAttacks(u)>0)&&Math.floor(Number(u.atk||0)/2)>=1);
  if(!casters.length)return -Infinity;
  const mainD=typeof window.v201SpellDistance==='function'?window.v201SpellDistance(sr,sc,tr,tc):dist({r:sr,c:sc},{r:tr,c:tc});
  const eligible=casters.filter(u=>mainD<=(typeof window.getEffectiveAttackRange==='function'?window.getEffectiveAttackRange(u,main.type):Number(u.range||1)));if(!eligible.length)return -Infinity;
  const cells=[{r:tr,c:tc,cell:main,side:false},...neighbors.map(d=>({r:tr+d.r,c:tc+d.c,cell:gameBoard()?.[tr+d.r]?.[tc+d.c],side:true})).filter(x=>x.r>=0&&x.r<10&&x.c>=0&&x.c<8&&x.cell)];
  let expected=0,kills=0,targets=0;
  for(const item of cells){const defenders=(item.cell.units||[]).filter(u=>Number(u.owner)!==Number(player));if(!defenders.length)continue;
    for(const a of eligible){const d=item.side?(typeof window.v201SpellDistance==='function'?window.v201SpellDistance(sr,sc,item.r,item.c):dist({r:sr,c:sc},{r:item.r,c:item.c})):mainD;const chance=.75*(typeof window.v196HitChance==='function'?window.v196HitChance(a,d,item.cell.type):((d===1&&!a.hasMovedThisTurn)?1:.75));
      for(const def of defenders){const raw=typeof window.v201MageHalfDamage==='function'?window.v201MageHalfDamage(a,def):Math.max(0,Math.floor(Number(a.atk||0)/2)-Number(def.def||0));expected+=chance*raw;kills+=raw>=Number(def.hp||1)&&raw>0?chance:0;targets++;}
    }
  }
  return targets?expected*2.5+kills*9+targets*.15:-Infinity;
}
function endAICombatSafely(){
  // The base game intentionally blocks manual end-turn while AI is active; open its internal completion gate.
  try{if(typeof v196AICompletingTurn!=='undefined')v196AICompletingTurn=true;}catch(_){}
  try{if(typeof window.endCombatPhase==='function')window.endCombatPhase();}
  finally{try{if(typeof v196AICompletingTurn!=='undefined')v196AICompletingTurn=false;}catch(_){}}
}
function v129TryWithdrawal(tactics,who,spend){
  let checks=0;const tick=()=>++checks<=512&&(!spend||spend());
  if(!tactics?.campaignWithdrawn||tactics.mode!=='assemble'||typeof window.__v125AIStrategy?.withdrawalScore!=='function')return false;
  const b=gameBoard(),own=[];for(let r=0;r<10;r++)for(let c=0;c<8;c++)if((b[r]?.[c]?.units||[]).some(u=>Number(u.owner)===who))own.push({r,c});
  // Preserve an immediately available winning base attack.
  if(tactics.enemyBaseHp<=1)for(const pos of own){
    const src=b[pos.r][pos.c];if(src.units[(window.__qaGateSeats||[]).includes(Number(gameCurrentPlayer()))?'every':'some'](u=>u.isSummonTurn&&!window.v140IsAmbushUnit?.(u)))continue;
    for(const c of [3,4])if(targetIsEnemyBase(b[who===1?0:9]?.[c],who)&&Number(window.v19GetAttackActionValue?.(pos.r,pos.c,who===1?0:9,c,who))>0)return false;
  }
  let best=null;
  for(const from of own){
    const cell=b[from.r][from.c],stack=(cell.units||[]).filter(u=>Number(u.owner)===who);
    if(cell.units.some(u=>u.hasAttackedThisTurn)||stack.some(u=>u.isSummonTurn&&!window.v140IsAmbushUnit?.(u)))continue;
    const move=typeof window.getStackRemainingMove==='function'?window.getStackRemainingMove(cell):Math.min(...stack.map(u=>Number(u.remainingMove??u.move??1)));if(move<=0)continue;
    for(const to of window.v19ReachableCells?.(from.r,from.c,move,who)||[]){
      if(!to||!(to.d>0))continue;const score=window.__v125AIStrategy.withdrawalScore(tactics,from,to,stack,tick);
      if(score>0&&(!best||score>best.score))best={from,to,score};
    }
  }
  if(!best||typeof window.v19MoveStackActual!=='function')return false;
  const moving=b[best.from.r][best.from.c].units.slice(),moved=window.v19MoveStackActual(best.from.r,best.from.c,best.to.r,best.to.c,best.to.d);if(moved===false)return false;
  if(typeof window.playGameSfx==='function')window.playGameSfx('move');if(typeof window.animateMove==='function')window.animateMove(best.from.r,best.from.c,best.to.r,best.to.c);
  window.__v119ActionMeta={kind:'move',player:who,from:best.from,to:{r:best.to.r,c:best.to.c},distance:best.to.d,names:[...new Set(moving.map(u=>u.name))],count:moving.length};
  if(typeof window.updateHUD==='function')window.updateHUD();if(typeof window.renderBoard==='function')window.renderBoard();
  if(typeof window.logMessage==='function')window.logMessage('[AI 위치 선정] 실제 이동을 완료했습니다.',who);
  setTimeout(()=>{window.__v119ActionMeta=null;},0);return true;
}

// Hard-only fallback: create a new next-own-turn shot when the normal scorer waits.
// Forecasts current terrain and one enemy move/attack; never executes an attack.
// Private per-board memory, committed only by a real Hard combat entry.
// A single purposeful wait or duplicate callback must not trigger preparation.
const v135IdleBoards=new WeakMap();
// AI intent only: a preparation move must survive the remainder of this own turn.
// Unit identities and turn serials stay private; attacks and next-turn movement are unaffected.
const v136PreparationHolds=new WeakMap();
function v135ClearIdle(player){v135IdleBoards.get(gameBoard())?.delete(player);}
function v135RepeatedIdle(player,serial,idle,spend){
 const b=gameBoard();let table=v135IdleBoards.get(b);
 if(!idle){table?.delete(player);return false;}
 if(!table){table=new Map();v135IdleBoards.set(b,table);}
 const cells=[];
 for(let r=0;r<b.length;r++)for(let c=0;c<b[r].length;c++){
  if(!spend())return false;const cell=b[r][c];cells.push([cell.type,cell.createdBy,(cell.units||[]).map(u=>[u.name,u.owner,u.hp,!!u.isSummonTurn,!!u.summonedThisTurn,Number(u.poisonTurns||0),Number(u.burnTurns||0),Number(u.movementSlowTurns||0),!!u.coldSlowActive,Number(u.slowMovementBudgetPenalty||0),!!u.lv9FusionPending])]);
 }
 const state=JSON.stringify({cells,players:[gamePlayerObject(1),gamePlayerObject(2)].map(p=>[p.hp,p.stars,p.earth,p.baseRewardStars])}),previous=table.get(player);
 if(previous?.serial===serial)return false;
 table.set(player,{state,serial});return !!previous&&previous.serial===serial-2&&previous.state===state;
}

function v135FindPreparation(entries,player,spend){
 let exhausted=false;const tick=()=>{if(!spend()){exhausted=true;return false;}return true;};
 const b=gameBoard(),enemy=3-player,baseRow=player===1?9:0,targets=[];
 for(let r=1;r<9;r++)for(let c=0;c<8;c++){if(!tick())return null;if(b[r][c].units.some(u=>Number(u.owner)===enemy&&u.hp>0))targets.push({r,c,type:b[r][c].type});}
 if(!targets.length)return null;
 // Ignore blockers and use full printed move/range: a conservative base-defense guard.
 for(const t of targets)for(const u of b[t.r][t.c].units){if(!tick())return null;if(Number(u.owner)!==enemy)continue;const d=Math.abs(t.r-baseRow)+Math.min(Math.abs(t.c-3),Math.abs(t.c-4)),range=Math.min(['siege','skySiege'].includes(u.abilityId)?3:2,Math.max(1,Number(u.range)||1));if(d<=Math.max(0,Number(u.move)||0)+range)return null;}
 const fresh=u=>({...u,isSummonTurn:false,summonedThisTurn:false,remainingMove:Number(u.move)||0,remainingAttacks:Number(u.attacks??1),hasMovedThisTurn:false,hasAttackedThisTurn:false,actionUsedThisTurn:false,baseAttackUsedThisTurn:false});
 const shot=(units,pos,t,mageOnly=false)=>units.some(u=>{
  if(mageOnly&&!isMage(u))return false;
  const next={...fresh(u),remainingMove:Math.max(0,Number(u.move||0)-Number(pos.d||0)),hasMovedThisTurn:pos.d>0};
  const spell=isMage(next),d=attackDistance(pos,t,spell);
  return Number(next.attacks??1)>0&&d<=window.getEffectiveAttackRange(next,t.type)&&(!['siege','skySiege'].includes(next.abilityId)||d>=2);
 });
 const danger=at=>{
  const primaries=[{...at,type:'path'}];
  // Spell splash needs an occupied hostile primary, including another adjacent ally.
  for(const d of [{r:1,c:0},{r:-1,c:0},{r:0,c:1},{r:0,c:-1}]){const r=at.r+d.r,c=at.c+d.c;if(b[r]?.[c]?.units.some(u=>Number(u.owner)===player))primaries.push({r,c,type:b[r][c].type,side:true});}
  for(const t of targets){const units=b[t.r][t.c].units.filter(u=>Number(u.owner)===enemy),move=Math.min(...units.map(u=>Number(u.move)||0));
   for(const pos of window.v19ReachableCells(t.r,t.c,move,enemy)||[]){if(!tick())return true;for(const primary of primaries)if(shot(units,pos,primary,!!primary.side))return true;}
  }return false;
 };
 const opportunities=(from,sourceUnits,omit)=>{
  const src=b[from.r][from.c],saved=src.units,units=sourceUnits.map(fresh),out=new Map();
  try{src.units=units;const move=Math.min(...units.map(u=>Number(u.move)||0));
   for(const pos of window.v19ReachableCells(from.r,from.c,move,player)||[]){
    const dst=b[pos.r]?.[pos.c];if(!dst||pos.merge||(pos.d>0&&dst.units.length))continue;if(!tick())break;
    for(const t of targets){if(!tick())return out;const key=t.r+','+t.c;if(omit?.has(key)||!shot(units,pos,t))continue;
     const dstSaved=dst.units,moved=units.map(u=>({...u,remainingMove:Math.max(0,u.move-pos.d),hasMovedThisTurn:pos.d>0}));
     try{src.units=[];dst.units=moved;let value=window.v19GetAttackActionValue(pos.r,pos.c,t.r,t.c,player);if(moved.some(isMage))value=Math.max(value,spellAttackValue(pos.r,pos.c,t.r,t.c,player));
      if(value>0&&Number.isFinite(value)){const utility=value+(value>=4?14:value>=1?3:0);if(!out.has(key)||utility>out.get(key).utility)out.set(key,{utility,tr:t.r,tc:t.c,next:{r:pos.r,c:pos.c,d:pos.d}});}
     }finally{dst.units=dstSaved;src.units=units;}
    }
   }
  }finally{src.units=saved;}return out;
 };
 const eligible=[];
 for(const e of entries){
  if(!tick())return null;const cell=b[e.from.r]?.[e.from.c],s=cell?.units||[];
  if(!(s.length&&e.pos.d>0&&window.getStackRemainingMove(cell)>=e.pos.d&&s.every(u=>Number(u.owner)===player&&Number(u.remainingMove??u.move)>=e.pos.d&&!u.isSummonTurn&&!u.summonedThisTurn&&!u.hasAttackedThisTurn&&!u.abilityWindWalk&&u.name!=='실반 바람 독수리'&&!u.movementSlowTurns&&!u.coldSlowActive&&!u.slowMovementBudgetPenalty&&!u.poisonTurns&&!u.burnTurns&&!u.lv9FusionPending)&&!b[e.pos.r][e.pos.c].units.length))continue;
  let nearest=Infinity;for(const t of targets){if(!tick())return null;nearest=Math.min(nearest,Math.abs(t.r-e.pos.r)+Math.abs(t.c-e.pos.c));}
  const priority=nearest+.01*Math.abs(e.pos.r-(player===1?0:9));eligible.push({...e,priority});eligible.sort((a,z)=>a.priority-z.priority||a.pos.d-z.pos.d);if(eligible.length>24)eligible.pop();
 }
 const wait=new Map();let best=null;
 // Keep the original first-eight choice; search overflow only when that batch fails.
 let checked=0;
 for(const e of eligible.slice(0,24)){
  if(checked++===8&&best)break;
  if(!tick())break;const src=b[e.from.r][e.from.c],dst=b[e.pos.r][e.pos.c],source=src.units,destination=dst.units,key=e.from.r+','+e.from.c;
  if(!wait.has(key))wait.set(key,opportunities(e.from,source));
  try{src.units=[];dst.units=source.map(u=>({...u,remainingMove:Math.max(0,Number(u.remainingMove??u.move)-e.pos.d),hasMovedThisTurn:true}));
   if(danger(e.pos))continue;const future=opportunities(e.pos,source,wait.get(key));
   for(const plan of future.values()){const score=plan.utility-Number(e.pos.d)*.1+.001*(player===1?9-e.pos.r:e.pos.r);if(!best||score>best.score)best={type:'move',sr:e.from.r,sc:e.from.c,dr:e.pos.r,dc:e.pos.c,distance:e.pos.d,score,preparation:true,description:'prepare attack'};}
  }finally{src.units=source;dst.units=destination;}
 }
 return exhausted?null:best;
}
window.v135FindPreparation=v135FindPreparation;

// Limited ordinary-unit relief estimate. Remaining shooters still count; no survival guarantee.
function v144WaitReliefCredit(ctx,entry,followup,player,spend){
  if(!ctx||!['respond','balanced'].includes(ctx.mode)||!spend()||Number(followup.instantAmbushPenalty)!==0)return 0;
  const b=gameBoard(),moving=b[entry.from.r]?.[entry.from.c]?.units||[],target=b[followup.tr]?.[followup.tc],enemies=target?.units||[];
  const plain=u=>u.hp>0&&Number(u.level)<9&&!u.isSummonTurn&&!u.summonedThisTurn&&!isMage(u)&&!u.specialAbility&&(!u.abilityId||u.abilityId==='none')&&!u.abilityWindWalk&&!u.attackDebuffTurns&&!u.commandBuff&&!u.poisonTurns&&!u.burnTurns&&!u.coldSlowActive&&!u.movementSlowTurns&&!u.__v179BatMoveBonus&&!u.__v179BatMoveBonusActive&&!u.slimeFusionPending&&!u.lv9FusionPending;
  if(moving.length!==1||!enemies.length||enemies.length>8||moving.some(u=>Number(u.owner)!==player||!plain(u))||enemies.some(u=>Number(u.owner)!==3-player||!plain(u)||Number(u.range)<=1||Number(u.attacks??1)!==1))return 0;
  const actor=moving[0],first=enemies[0],hp=Number(actor.hp),threat=Number(entry.metrics?.threat),remainingAttacks=Number(window.getUnitRemainingAttacks?.(actor)),killDamage=Number(actor.atk)-Number(first.def);
  if(!Number.isFinite(threat)||threat<0||threat>=hp*.5||!Number.isFinite(remainingAttacks)||remainingAttacks<=0)return 0;
  for(const enemy of enemies){if(!spend())return 0;if(enemy.name!==first.name||['hp','atk','def','range','move'].some(k=>Number(enemy[k])!==Number(first[k])))return 0;}
  const left=Number(actor.remainingMove??actor.move)-Number(entry.pos.d),future={...actor,remainingMove:left,hasMovedThisTurn:true};
  const shotDistance=Number(window.getAttackDistance?.(entry.pos.r,entry.pos.c,followup.tr,followup.tc,target.type)),range=Number(window.getEffectiveAttackRange?.(future,target.type));
  const chance=Number(window.v196HitChance?.(future,shotDistance,target.type));
  if(!Number.isFinite(left)||left<0||!Number.isFinite(shotDistance)||!Number.isFinite(range)||shotDistance>range||!Number.isFinite(chance)||chance<=0||chance>1||!Number.isFinite(killDamage)||!Number.isFinite(Number(first.hp))||killDamage<Number(first.hp))return 0;
  const near=(a,z)=>Math.max(Math.abs(a.r-z.r),Math.abs(a.c-z.c))<=2,hazards=[];
  for(const item of [...(ctx.own||[]),...(ctx.enemies||[])]){if(!spend())return 0;if(!plain(item.u)){if(near(item,entry.pos)||near(item,{r:followup.tr,c:followup.tc}))return 0;hazards.push(item);}}
  const seen=new Set();let relief=0;
  for(const friend of ctx.own||[]){
    if(!spend())return 0;const key=friend.r*8+friend.c;if(seen.has(key))continue;seen.add(key);
    const units=b[friend.r]?.[friend.c]?.units||[];if(units.length!==1||moving.includes(units[0])||Number(units[0].owner)!==player||!plain(units[0]))continue;
    let uncertain=false;for(const item of hazards){if(!spend())return 0;if(near(item,friend)){uncertain=true;break;}}if(uncertain)continue;
    const victim=units[0],distance=Number(window.getAttackDistance?.(followup.tr,followup.tc,friend.r,friend.c,b[friend.r][friend.c].type));
    const enemyRange=Number(window.getEffectiveAttackRange?.({...first,hasMovedThisTurn:false,remainingMove:Number(first.move)},b[friend.r][friend.c].type)),damage=Number(first.atk)-Number(victim.def||0);
    if(!Number.isFinite(distance)||distance<=0||!Number.isFinite(enemyRange)||distance>enemyRange||!(damage>0))continue;
    // Compare capped possible incoming damage before/after one kill. A surviving lethal shooter gives no credit.
    const before=Math.min(Number(victim.hp),enemies.length*damage),after=Math.min(Number(victim.hp),(enemies.length-1)*damage);
    relief=Math.max(relief,Math.min(6,Math.max(0,before-after))*chance);
  }
  return relief;
}

const v181History=new WeakMap();
const v181Enabled=player=>aiDifficulty==='hard'&&window.__qaV181Seats?.includes(player)!==false;
const v181PointKey=point=>point.r*8+point.c;

function v181Moves(player,serial){
  const b=gameBoard();
  let records=v181History.get(b);
  if(!records){records=new Map();v181History.set(b,records);}
  let state=records.get(player);
  const units=b.flatMap(row=>row.flatMap(cell=>cell.units.map(u=>[u.owner,u.unitId||u.name,u.hp].join(':')))).sort();
  const terrain=b.flatMap(row=>row.map(cell=>[cell.type,cell.createdBy,!!cell.fortified]));
  const signature=JSON.stringify([gamePlayerObject(1).hp,gamePlayerObject(2).hp,terrain,units]);
  if(!state||state.signature!==signature||serial<state.serial){
    state={signature,serial,quietSince:serial,pairs:new Map()};
    records.set(player,state);
  }
  state.serial=serial;
  return state;
}

function v181Reversal(state,from,to){
  return state?.pairs.get(v181PointKey(to)*80+v181PointKey(from))||0;
}

function v181TrackMove(state,action){
  if(!state)return;
  const key=(action.sr*8+action.sc)*80+action.dr*8+action.dc;
  state.pairs.set(key,Math.min(4,(state.pairs.get(key)||0)+1));
}

function v181PathPressure(player,list,legacy){
  const b=gameBoard(),base=player===1?0:9,home=9-base;
  const now=Date.now();
  let budget=1200;
  const spend=()=>--budget>=0&&Date.now()-now<32;
  const enemies=[],sources=[];
  const ownDanger=b.some((row,r)=>Math.abs(r-home)<=3&&row.some(cell=>cell.units.some(u=>Number(u.owner)===3-player)));
  if(ownDanger)return null;
  for(let r=1;r<9;r++)for(let c=0;c<8;c++){
    const cell=b[r][c],stack=cell.units;
    if(!stack.length)continue;
    if(Number(stack[0].owner)!==player){enemies.push({r,c,type:cell.type});continue;}
    const move=window.getStackRemainingMove(cell);
    if(move>0&&stack.every(u=>!u.isSummonTurn&&!u.hasAttackedThisTurn&&!u.actionUsedThisTurn)){
      sources.push({r,c,stack,move,old:new Set(window.v19ReachableCells(r,c,move,player).map(v181PointKey))});
    }
  }
  if(!sources.length)return null;
  const baseTargets=[3,4].map(c=>({r:base,c,type:b[base][c].type,base:true}));
  const normalList=list.filter(action=>action.type==='path2').slice().sort((a,z)=>z.score-a.score);
  const eligible=[...new Set([...(legacy?[legacy]:[]),...normalList.slice(0,12)])];
  let best=null;
  for(const action of eligible){
    if(!spend())break;
    const altered=action.cells.map(({r,c})=>b[r][c]);
    if(altered.some(cell=>cell.type!=='empty'||cell.units.length))continue;
    const previous=altered.map(cell=>cell.type);
    try{
      for(const cell of altered)cell.type='path';
      for(const source of sources){
        if(!spend())break;
        if(!action.cells.some(cell=>dist(source,cell)<=source.move))continue;
        for(const goal of window.v19ReachableCells(source.r,source.c,source.move,player)){
          if(!spend())break;
          if(!goal.d||goal.merge||source.old.has(v181PointKey(goal)))continue;
          if(goal.r===(player===1?1:8)&&[3,4].includes(goal.c))continue;
          const targets=[...baseTargets,...enemies.filter(t=>dist(goal,t)<=10)];
          if(!targets.some(t=>v133InRangeAfterMove(source.stack,goal,t)))continue;
          const move={sr:source.r,sc:source.c,dr:goal.r,dc:goal.c,distance:goal.d};
          let followup=null,utility=0;
          const baseTarget=baseTargets.find(t=>v133InRangeAfterMove(source.stack,goal,t));
          if(baseTarget){
            followup={tr:baseTarget.r,tc:baseTarget.c,base:true};
            utility=34;
          }else{
            followup=v134MoveAttack({from:source,pos:goal},player,spend,'hard');
            if(followup)utility=followup.utility-followup.instantAmbushPenalty;
          }
          if(!followup||utility<7||budget<=0)continue;
          const target={...b[followup.tr][followup.tc],r:followup.tr,c:followup.tc};
          if(v133InRangeAfterMove(source.stack,{r:source.r,c:source.c,d:0},target))continue;
          let complete=true;
          const risk=v140NetAmbushMovePenalty(move,player,()=>{if(spend())return true;complete=false;return false;},'hard');
          if(!complete||risk>0)continue;
          const score=Number(action.score||0)+utility*.35-goal.d-action.cells.length*2;
          if(!best||score>best.score)best={...action,score,routeBuild:true,
            routePlan:{source:{r:source.r,c:source.c},goal:{r:goal.r,c:goal.c},target:{r:followup.tr,c:followup.tc,base:!!followup.base},
              immediate:true,followup,utility}};
        }
      }
    }finally{
      altered.forEach((cell,index)=>{cell.type=previous[index];});
    }
  }
  return best;
}

function v181RouteStrike(plan,player,serial,spend){
  if(!plan?.immediate||plan.serial!==serial)return null;
  const b=gameBoard(),{source,goal,followup}=plan;
  const src=b[source.r][source.c],dst=b[goal.r][goal.c];
  const target=b[followup.tr][followup.tc];
  if(dst.type!=='path'||dst.units.length||src.units.length!==plan.members.size||
    !src.units.every(u=>plan.members.has(u)&&!u.isSummonTurn&&!u.hasAttackedThisTurn&&!u.actionUsedThisTurn))return null;
  if(followup.base?!targetIsEnemyBase(target,player):!target.units.some(u=>Number(u.owner)!==player))return null;
  const pos=window.v19ReachableCells(source.r,source.c,window.getStackRemainingMove(src),player)
    .find(p=>p.d>0&&!p.merge&&p.r===goal.r&&p.c===goal.c);
  if(!pos||!v133InRangeAfterMove(src.units,pos,{...target,r:followup.tr,c:followup.tc}))return null;
  const move={type:'move',sr:source.r,sc:source.c,dr:goal.r,dc:goal.c,distance:pos.d};
  let complete=true;
  const risk=v140NetAmbushMovePenalty(move,player,()=>{if(spend())return true;complete=false;return false;},'hard');
  if(!complete||risk>0)return null;
  if(!followup.base){
    const live=v134MoveAttack({from:source,pos},player,spend,'hard');
    if(!live||live.utility-live.instantAmbushPenalty<5)return null;
    return {...move,score:18+live.utility,followup:live,routeFollow:true,description:'exploit newly opened firing lane'};
  }
  return {...move,score:44,followup,routeFollow:true,description:'exploit newly opened base lane'};
}

function v181PressureReply(player,from,to,stack,utility,spend){
  if(utility<8)return 0;
  const b=gameBoard(),source=b[from.r][from.c],target=b[to.r][to.c],original=target.units;
  const hp=stack.reduce((sum,u)=>sum+Math.max(0,Number(u.hp)),0);
  const armor=Math.min(...stack.map(u=>Number(u.def||0)));
  let pressure=0;
  source.units=[];target.units=stack;
  try{
    for(let r=1;r<9;r++)for(let c=0;c<8;c++){
      const enemies=b[r][c].units;
      if(!enemies.length||Number(enemies[0].owner)!==3-player)continue;
      if(!spend())return 0;
      const fresh=enemies.map(u=>({...u,remainingMove:Number(u.move||0),remainingAttacks:Number(u.attacks??1),
        isSummonTurn:false,summonedThisTurn:false,hasMovedThisTurn:false,hasAttackedThisTurn:false,actionUsedThisTurn:false}));
      if(!fresh.some(u=>dist({r,c},to)<=u.remainingMove+Number(u.range||1)+2))continue;
      const landings=window.v19ReachableCells(r,c,Math.min(...fresh.map(u=>u.remainingMove)),3-player);
      for(const unit of fresh){
        if(!spend())return 0;
        if(!landings.some(at=>v133InRangeAfterMove([unit],at,{...to,type:target.type})))continue;
        const damage=Math.max(1,Number(unit.atk||0)-armor)*Number(unit.attacks??1);
        pressure+=isMage(unit)||unit.specialAbility||unit.abilityId&&unit.abilityId!=='none'?damage*1.35:damage;
      }
      if(pressure>=hp)return -Math.min(10,pressure/Math.max(1,hp)*5);
    }
    return pressure<hp*.5?Math.min(6,utility*.20):0;
  }finally{
    source.units=stack;
    target.units=original;
  }
}

function v182StrikeValue(stack,to,target,player,spend){
  if(target.type==='base_p1'||target.type==='base_p2')return 0;
  const defenders=target.units.filter(u=>Number(u.owner)===3-player);
  if(!defenders.length||defenders.length>8)return 0;
  const distance=window.getAttackDistance(to.r,to.c,target.r,target.c,target.type);
  const attackers=[];
  for(const unit of stack){
    if(!spend())return 0;
    const moved=Number(to.d||0);
    const future={...unit,hasMovedThisTurn:unit.hasMovedThisTurn||moved>0,
      remainingMove:Math.max(0,Number(unit.remainingMove??unit.move)-moved)};
    if(!v133InRangeAfterMove([unit],to,target)||isMage(unit))continue;
    const accuracy=Number(window.v196HitChance(future,distance,target.type));
    if(Number.isFinite(accuracy)&&accuracy>0)attackers.push({atk:Number(unit.atk),accuracy});
  }
  let value=0;
  for(const defender of defenders){
    if(!spend())return 0;
    const hp=Number(defender.hp),armor=Number(defender.def||0);
    if(!(hp>0)||!Number.isFinite(armor))continue;
    // For a stack, only credit a likely KO when an individual hit can remove a member.
    // The full certainty calculation is restricted to one ordinary defender.
    const reliable=defenders.length===1&&!defender.specialAbility&&
      (!defender.abilityId||defender.abilityId==='none')&&!defender.commandBuff&&!defender.runeGuardUsed;
    let certainDamage=0,miss=1,expected=0;
    for(const actor of attackers){
      if(!spend())return 0;
      const damage=Math.max(0,actor.atk-armor);
      if(!Number.isFinite(damage))continue;
      expected+=Math.min(hp,damage)*actor.accuracy;
      if(damage>=hp)miss*=1-actor.accuracy;
      if(actor.accuracy===1)certainDamage+=damage;
    }
    const ko=reliable&&certainDamage>=hp?1:1-miss;
    const threat=Number(defender.range||1)>=3?4:0;
    value+=Math.min(hp,expected)*.45+ko*(4+Number(defender.level||1)*.6+threat);
  }
  return Math.min(13,value/defenders.length);
}

function v184ThreatLanes(player,spend){
  const b=gameBoard(),home=player===1?9:0,enemy=3-player;
  const bases=[3,4].map(c=>({r:home,c,type:b[home][c].type}));
  const threats=new Map();
  for(let r=1;r<9;r++)for(let c=0;c<8;c++){
    const cell=b[r][c],units=cell.units;
    if(!units.length||Number(units[0].owner)!==enemy)continue;
    const fresh=units.map(u=>({...u,remainingMove:Number(u.move||0)+(u.__v179BatMoveBonus?1:0),
      remainingAttacks:Number(u.attacks??1),isSummonTurn:false,summonedThisTurn:false,
      hasMovedThisTurn:false,hasAttackedThisTurn:false,actionUsedThisTurn:false,baseAttackUsedThisTurn:false}));
    if(!fresh.some(u=>bases.some(base=>dist({r,c},base)<=u.remainingMove+Number(u.range||1)+1)))continue;
    if(!spend())return null;
    const move=Math.max(0,Math.min(...fresh.map(u=>u.remainingMove)));
    let landings;
    try{
      cell.units=fresh;
      landings=window.v19ReachableCells(r,c,Math.min(8,move*2),enemy);
    }finally{cell.units=units;}
    const launch=new Set();
    for(const at of landings){
      if(!spend())return null;
      if(bases.some(base=>v133InRangeAfterMove(fresh,at,base)))launch.add(v181PointKey(at));
    }
    if(launch.size)threats.set(r*8+c,{launch,standing:launch.has(r*8+c),count:units.length});
  }
  return threats;
}

function v184ScreenDefense(from,to,player,initial,spend){
  if(!initial)return 0;
  const home=player===1?9:0;
  const departure=dist(from,{r:home,c:3})<=4||dist(from,{r:home,c:4})<=4;
  const intercept=[...initial.values()].some(threat=>!threat.standing&&threat.launch.has(v181PointKey(to)));
  if(!departure&&!intercept)return 0;
  const b=gameBoard(),src=b[from.r][from.c],dst=b[to.r][to.c],stack=src.units;
  if(dst.units.length)return 0;
  const previous=dst.units;
  let after;
  try{src.units=[];dst.units=stack;after=v184ThreatLanes(player,spend);}
  finally{src.units=stack;dst.units=previous;}
  if(!after)return 0;
  const removed=[...initial.keys()].filter(key=>!after.has(key)).length;
  const opened=[...after.keys()].filter(key=>!initial.has(key)).length;
  const critical=gamePlayerObject(player).hp===1;
  return Math.min(47,removed*(critical?34:22))-Math.min(85,opened*(critical?70:36));
}

function v184DefensiveCut(player){
  const obj=gamePlayerObject(player),b=gameBoard(),home=player===1?9:0;
  if(obj.earth<1||obj.destroyCooldown>0||window.v215State?.pathMode!=null)return null;
  const started=Date.now();
  let checks=550;
  const spend=()=>--checks>=0&&Date.now()-started<24;
  const before=v184ThreatLanes(player,spend);
  if(!before?.size||[...before.values()].every(t=>t.standing))return null;
  const near=[];
  for(let r=1;r<9;r++)for(let c=0;c<8;c++){
    const cell=b[r][c],key=r*8+c;
    if(cell.type!=='path'||cell.units.length||cell.fortified||cell.unbreakable||
      Number(cell.createdBy)===player||Math.abs(r-home)>4)continue;
    const land=[...before.values()].some(t=>t.launch.has(key));
    near.push({r,c,land});
  }
  near.sort((a,z)=>Number(z.land)-Number(a.land)||Math.abs(a.r-home)-Math.abs(z.r-home));
  let best=null;
  for(const cell of near.slice(0,12)){
    if(!spend())break;
    const action={type:'destroy',player,cells:[{r:cell.r,c:cell.c}]};
    const impact=window.v19EvaluateDestroyImpact(action,player);
    if(!impact||impact.disconnectedOwnUnits>0)continue;
    let after;
    try{b[cell.r][cell.c].type='empty';after=v184ThreatLanes(player,spend);}
    finally{b[cell.r][cell.c].type='path';}
    if(!after||after.size>=before.size)continue;
    const score=200+(before.size-after.size)*30+Math.max(0,Number(impact.disconnectedEnemyUnits))*2;
    if(!best||score>best.score)best={...action,score,defensiveCut:true,description:'본진 공격로 긴급 차단'};
  }
  return best;
}

const v185ReinforcementCache=new WeakMap();

function v185Reinforcement(monster,count,placement,player,context){
  if(!context||!placement||!context.enemies.length)return 0;
  const depth=context.depth,near=context.enemies.filter(e=>depth(e.r)<=5);
  if(!near.length)return 0;
  let map=v185ReinforcementCache.get(context);
  if(!map){map=new Map();v185ReinforcementCache.set(context,map);}
  const pos={r:Number(placement.r),c:Number(placement.c)};
  const range=Math.max(1,Number(monster.range||1)),move=Math.min(4,Number(monster.move||0));
  const key=JSON.stringify([pos,placement.shape||[],move]);
  let stands=map.get(key);
  if(!stands){
    const b=context.b,added=new Set((placement.shape||[]).map(p=>(pos.r+Number(p.r))*8+pos.c+Number(p.c)));
    stands=[{...pos,d:0}];
    const seen=new Set([v181PointKey(pos)]);
    for(let i=0;i<stands.length;i++){
      const at=stands[i];if(at.d>=move)continue;
      for(const n of neighbors){
        const point={r:at.r+n.r,c:at.c+n.c,d:at.d+1},cell=b[point.r]?.[point.c],id=v181PointKey(point);
        if(!cell||seen.has(id)||cell.units.length||cell.type!=='path'&&!added.has(id))continue;
        seen.add(id);
        stands.push(point);
      }
    }
    map.set(key,stands);
  }
  let value=0;
  const armor=Number(monster.def||0),hp=Number(monster.hp||1)*Math.sqrt(count);
  const exposure=near.reduce((sum,e)=>dist(pos,e)<=Number(e.u.range||1)?sum+Math.max(1,Number(e.u.atk||0)-armor):sum,0);
  for(const target of near){
    const canRespond=stands.some(at=>dist(at,target)<=range);
    if(!canRespond)continue;
    const damage=Math.max(0,Number(monster.atk||0)-Number(target.u.def||0));
    const urgency=depth(target.r)<=3?12:5;
    const threat=Number(target.u.range||1)>=3?4:0;
    value=Math.max(value,urgency+Math.min(14,damage*Math.sqrt(count)*2)+threat);
  }
  if(context.mode==='defend'&&!value&&depth(pos.r)>3)value=-10;
  return value-Math.min(13,Math.max(0,exposure-hp*.5)*1.75);
}

function v189NetExposure(player,list){
  const home=player===1?9:0,enemy=3-player,b=gameBoard();
  const sources=[];
  for(let r=1;r<9;r++)for(let c=0;c<8;c++){
    const cell=b[r][c];
    if(Math.abs(r-home)>5||!cell.units.length||Number(cell.units[0].owner)!==enemy)continue;
    const fresh=cell.units.map(u=>({...u,remainingMove:Number(u.move||0)+(u.__v179BatMoveBonus?1:0),
      isSummonTurn:false,summonedThisTurn:false,hasMovedThisTurn:false,hasAttackedThisTurn:false,actionUsedThisTurn:false}));
    const move=Math.max(0,Math.min(...fresh.map(u=>u.remainingMove)));
    if(move)sources.push({r,c,cell,fresh,move});
  }
  if(!sources.length)return;
  const started=Date.now();
  let work=1800;
  function evaluate(){
    const result=[];
    for(const source of sources){
      if(--work<0||Date.now()-started>25)return null;
      const {r,c,cell,fresh,move}=source,units=cell.units;
      let landings;
      try{cell.units=fresh;landings=window.v19ReachableCells(r,c,Math.min(8,move*2),enemy);}
      finally{cell.units=units;}
      let first=Infinity,second=Infinity;
      for(const at of landings){
        if(--work<0)return null;
        const gap=Math.abs(at.r-home)+Math.min(Math.abs(at.c-3),Math.abs(at.c-4));
        if(at.d<=move)first=Math.min(first,gap);
        second=Math.min(second,gap);
      }
      result.push({first,second});
    }
    return result;
  }
  const initial=evaluate();
  if(!initial)return;
  const top=list.slice().sort((a,z)=>z.score-a.score);
  const floor=top.find(action=>action.type!=='summon'||action.method==='instant')?.score??-Infinity;
  const cache=new Map();
  for(const action of top){
    if(action.score<floor||work<0||Date.now()-started>25)break;
    if(action.type!=='summon'||action.method==='instant'||!action.placement?.shape?.length)continue;
    const place=action.placement,shape=place.shape.map(p=>({r:place.r+p.r,c:place.c+p.c}));
    const key=shape.map(v181PointKey).sort((a,z)=>a-z).join(',')+'@'+v181PointKey(place);
    if(!cache.has(key)){
      const anchor=b[place.r][place.c],previousUnits=anchor.units;
      const touched=shape.map(p=>b[p.r][p.c]),types=touched.map(cell=>cell.type);
      let next;
      try{
        for(const cell of touched)cell.type='path';
        anchor.units=action.units;
        next=evaluate();
      }finally{
        anchor.units=previousUnits;
        touched.forEach((cell,index)=>{cell.type=types[index];});
      }
      if(!next)break;
      const penalty=next.reduce((total,distance,index)=>{
        const old=initial[index];
        const first=distance.first<old.first&&distance.first<=3
          ?distance.first===1?52:distance.first===2?34:18
          :0;
        const second=distance.second<old.second&&distance.second<=3
          ?distance.second===1?36:distance.second===2?25:14
          :0;
        return total+Math.max(first,second);
      },0);
      cache.set(key,Math.min(105,penalty));
    }
    action.score-=cache.get(key);
  }
}

function v161RouteConstruction(player){
  const b=gameBoard(),p=gamePlayerObject(player),serial=Number(window.__v11086TurnSerial);
  const pending=v161IdleRoutes.get(b)?.get(player);
  if(!pending?.repeated||pending.serial!==serial-2||window.v215State?.pathMode!=null||p.hp<=1)return null;
  const home=player===1?9:0,base=9-home,starts=[],dirs=[[-1,0],[0,-1],[0,1],[1,0]];
  const targets=[3,4].map(c=>({r:base,c,type:b[base][c].type,base:true}));
  for(let r=1;r<9;r++)for(let c=0;c<8;c++){
    const units=b[r][c].units;
    if(Math.abs(r-base)<=2&&units.some(u=>Number(u.owner)!==player))targets.push({r,c,type:b[r][c].type,base:false});
    for(const u of units){
      if(Number(u.owner)!==player&&Math.abs(r-home)+Math.min(Math.abs(c-3),Math.abs(c-4))<=Number(u.move||0)+Math.max(1,Number(u.range||1)))return null;
    }
    if(units.length&&Math.abs(r-base)<=4&&units.every(u=>Number(u.owner)===player&&u.hp>0&&!u.isSummonTurn)){
      const move=Math.min(...units.map(u=>Number(u.remainingMove??u.move)));
      if(move>0)starts.push({r,c,units,move});
    }
  }
  if(!starts.length)return null;
  const connected=getOwnConnected(player),plans=[];
  const empty=(r,c)=>r>0&&r<9&&b[r]?.[c]?.type==='empty';
  const baseGap=(r,c)=>Math.abs(r-base)+Math.min(Math.abs(c-3),Math.abs(c-4));
  for(let r=1;r<9;r++)for(let c=0;c<8;c++){
    if(!empty(r,c)||baseGap(r,c)>4||!dirs.some(([dr,dc])=>connected.has((r+dr)+','+(c+dc))))continue;
    if(baseGap(r,c)<=3)plans.push([{r,c}]);
    if(p.earth>=BUILD_COST[2])for(const [dr,dc] of dirs){
      if(empty(r+dr,c+dc)&&baseGap(r+dr,c+dc)<=3)plans.push([{r,c},{r:r+dr,c:c+dc}]);
    }
  }
  let best=null;
  for(const cells of plans){
    const cost=BUILD_COST[cells.length];
    if(!(p.earth>=cost))continue;
    let value=0,routePlan=null;
    try{
      for(const c of cells)b[c.r][c.c].type='path';
      for(const source of starts){
        const positions=window.v19ReachableCells(source.r,source.c,Math.min(8,source.move*2),player);
        for(const c of cells){
          if(c.r===(player===1?1:8)&&(c.c===3||c.c===4))continue;
          const pos=positions.find(x=>x.r===c.r&&x.c===c.c);
          if(!pos)continue;
          const shots=targets.filter(t=>v133InRangeAfterMove(source.units,{...pos,d:0},t));
          if(!shots.length)continue;
          const score=(shots.some(t=>t.base)?15:0)+(pos.d<=source.move?20:10)+Math.min(10,source.units.reduce((s,u)=>s+u.hp,0))-pos.d-cost*2;
          if(score>value){value=score;routePlan={source:{r:source.r,c:source.c},goal:{...c},target:shots[0]};}
        }
      }
    } finally {for(const c of cells)b[c.r][c.c].type='empty';}
    if(value>0&&(!best||value>best.value))best={type:'path2',player,cells,r:cells[0].r,c:cells[0].c,
      value,routeBuild:true,routePlan,description:'교착 대응: 본진 공격로 개척'};
  }
  return best;
}

const v161IdleRoutes=new WeakMap();

function v161FindBreakthrough(player,serial,tactics,enemy){
  const b=gameBoard(),other=3-player;
  let records=v161IdleRoutes.get(b);
  if(!records){records=new Map();v161IdleRoutes.set(b,records);}
  const signature=JSON.stringify([gamePlayerObject(1).hp,gamePlayerObject(2).hp,
    b.map(row=>row.map(cell=>[cell.type,cell.units.map(u=>[u.unitId||u.name,u.owner,u.hp])]))]);
  const previous=records.get(player);
  const debug=window.__v161RouteDiagnostics={serial,player,stage:'idle'};
  if(previous?.serial===serial)return null;
  const recent=previous?.recent||[];
  const repeated=previous?.serial===serial-2&&previous.signature===signature;
  records.set(player,{serial,signature,recent,repeated});
  if(previous?.serial!==serial-2||previous.signature!==signature||tactics?.mode==='defend')return null;

  debug.stage='defense';
  const homeRow=player===1?9:0,baseRow=9-homeRow;
  const bases=[3,4].map(c=>({r:baseRow,c,type:b[baseRow][c].type}));
  const home=[3,4].map(c=>({r:homeRow,c,type:b[homeRow][c].type}));
  const key=(r,c)=>r*8+c;
  const dirs=[[-1,0],[0,-1],[0,1],[1,0]];
  const baseDistance=(r,c)=>Math.abs(r-baseRow)+Math.min(Math.abs(c-3),Math.abs(c-4));
  const refreshed=u=>({...u,isSummonTurn:false,summonedThisTurn:false,remainingMove:Number(u.move||0),
    remainingAttacks:Number(u.attacks??1),hasMovedThisTurn:false,hasAttackedThisTurn:false,
    actionUsedThisTurn:false,baseAttackUsedThisTurn:false});
  const targets=new Map(enemy.map(e=>[key(e.r,e.c),{r:e.r,c:e.c,type:b[e.r][e.c].type}]));

  // Protect the home base before looking for a way through.
  for(const {r,c} of targets.values()){
    const stack=b[r][c].units.map(refreshed);
    if(!stack.some(u=>home.some(t=>dist({r,c},t)<=u.move+window.getEffectiveAttackRange(u,t.type))))continue;
    const positions=window.v19ReachableCells(r,c,Math.min(...stack.map(u=>u.move)),other);
    if(positions.some(pos=>home.some(t=>v133InRangeAfterMove(stack,pos,t))))return null;
  }

  // A terrain route can pass defenders, but reaching one costs more than open ground.
  const distance=new Map(bases.map(t=>[key(t.r,t.c),0]));
  const queue=bases.map(t=>({...t,cost:0}));
  while(queue.length){
    queue.sort((a,z)=>z.cost-a.cost);
    const at=queue.pop();
    if(distance.get(key(at.r,at.c))!==at.cost)continue;
    for(const [dr,dc] of dirs){
      const r=at.r+dr,c=at.c+dc,cell=b[r]?.[c];
      if(cell?.type!=='path')continue;
      const cost=at.cost+1+Number(at.cost>0&&b[at.r][at.c].units.some(u=>Number(u.owner)===other))*2;
      const id=key(r,c);
      if(cost>=(distance.get(id)??Infinity))continue;
      distance.set(id,cost);
      queue.push({r,c,cost});
    }
  }

  const candidates=[];
  for(let r=1;r<9;r++)for(let c=0;c<8;c++){
    const cell=b[r][c],stack=cell.units,from=key(r,c),start=distance.get(from);
    if(!Number.isFinite(start)||!stack.length||stack.some(u=>Number(u.owner)!==player||u.isSummonTurn||
      u.summonedThisTurn||u.hasAttackedThisTurn||u.actionUsedThisTurn||u.lv9FusionPending))continue;
    const move=window.getStackRemainingMove(cell);
    if(!(move>0))continue;
    const fresh=stack.map(refreshed);
    const attacksFrom=(at,t)=>v133InRangeAfterMove(fresh,{...at,d:0},t);
    const oldTargets=new Set([...targets.values(),...bases].filter(t=>attacksFrom({r,c},t)).map(t=>key(t.r,t.c)));
    for(const pos of window.v19ReachableCells(r,c,move,player)){
      const dest=b[pos.r][pos.c],to=key(pos.r,pos.c),cost=distance.get(to);
      if(!pos.d||pos.merge||dest.type!=='path'||dest.units.length||!Number.isFinite(cost)||cost>=start||
        recent.some(x=>x.from===to&&x.to===from))continue;
      const newTargets=[...targets.values(),...bases].filter(t=>!oldTargets.has(key(t.r,t.c))&&attacksFrom(pos,t));
      const opensBase=newTargets.some(t=>t.r===baseRow);
      // Keep the front-of-base volley out of a discretionary maneuver.
      if(pos.r===(player===1?1:8)&&(pos.c===3||pos.c===4))continue;
      const score=(opensBase?7:0)+newTargets.length*2+(start-cost)*1.6-baseDistance(pos.r,pos.c)*.2-pos.d*.1;
      candidates.push({type:'move',sr:r,sc:c,dr:pos.r,dc:pos.c,distance:pos.d,
        score,routeProgress:start-cost,opensBase,newTargets:newTargets.length,from,to,
        breakthrough:true,preparation:true,description:'open base attack route'});
    }
  }
  debug.stage='candidates';debug.candidates=candidates.length;debug.tested=[];
  candidates.sort((a,z)=>z.score-a.score);
  let checks=0;
  const spend=()=>++checks<=2400;
  let best=null;
  for(const c of candidates.slice(0,22)){
    const src=b[c.sr][c.sc],dst=b[c.dr][c.dc],stack=src.units;
    const hp=stack.reduce((n,u)=>n+Number(u.hp||0),0),armor=Math.min(...stack.map(u=>Number(u.def||0)));
    if(!spend())break;
    let reply=0,complete=true,volley=false;
    const replyByTile=new Map();
    try {
      src.units=[];dst.units=stack;
      volley=window.v200ValidBaseTargets(other).some(p=>p.r===c.dr&&p.c===c.dc);
      if(!volley)for(const t of targets.values()){
        if(!spend()){complete=false;break;}
        const attackers=b[t.r][t.c].units.map(refreshed);
        if(!attackers.some(u=>dist(t,{r:c.dr,c:c.dc})<=u.move+Math.max(1,Number(u.range||1))+1))continue;
        const reach=window.v19ReachableCells(t.r,t.c,Math.min(...attackers.map(u=>u.move)),other);
        for(const u of attackers){
          if(!spend()){complete=false;break;}
          if(reach.some(pos=>v133InRangeAfterMove([u],pos,{r:c.dr,c:c.dc,type:dst.type}))){
            const damage=Math.max(1,Number(u.atk||0)-armor)*Number(u.attacks??1);
            reply+=damage;
            const id=key(t.r,t.c);
            replyByTile.set(id,(replyByTile.get(id)||0)+damage);
          }
        }
        if(!complete)break;
      }
    } finally {src.units=stack;dst.units=[];}
    if(!complete)break;
    debug.tested.push({from:c.from,to:c.to,hp,reply,volley,checks});
    if(volley)continue;
    let followup=null;
    if(reply>hp*(2/3)){
      // A proven melee kill can remove a reply. Other attacks keep their full risk.
      if(stack.length!==1||isMage(stack[0])||Number(stack[0].range)!==1||stack[0].specialAbility||stack[0].abilityId&&stack[0].abilityId!=='none')continue;
      const unit=stack[0],future={...unit,remainingMove:Math.max(0,Number(unit.remainingMove??unit.move)-c.distance),hasMovedThisTurn:true};
      const strike=v134MoveAttack({from:{r:c.sr,c:c.sc},pos:{r:c.dr,c:c.dc,d:c.distance}},player,spend,'hard');
      const target=strike&&b[strike.tr][strike.tc],defender=target?.units[0];
      if(!strike||!defender||target.units.length!==1||strike.instantAmbushPenalty!==0||
        defender.specialAbility||defender.abilityId&&defender.abilityId!=='none'||
        !v133InRangeAfterMove([future],{r:c.dr,c:c.dc,d:0},{...target,r:strike.tr,c:strike.tc})||
        Number(unit.atk)-Number(defender.def||0)<Number(defender.hp))continue;
      const reduction=replyByTile.get(key(strike.tr,strike.tc))||0;
      if(reply-reduction>hp*(2/3))continue;
      followup=strike;
      reply=Math.max(0,reply-reduction);
    }
    let fullRisk=true;
    const ambush=v140NetAmbushMovePenalty(c,player,()=>{if(spend())return true;fullRisk=false;return false;},'hard');
    debug.tested.at(-1).ambush=ambush;debug.tested.at(-1).fullRisk=fullRisk;
    if(!fullRisk)break;
    if(ambush>0)continue;
    const adjusted=c.score+(followup?4:0)-reply/Math.max(1,hp)*5;
    if(!best||adjusted>best.adjusted)best={...c,adjusted,reply,followup,score:3};
  }
  if(best)recent.push({from:best.from,to:best.to});
  if(recent.length>6)recent.shift();
  return best;
}

function v162MobileBaseAttack(player,own,enemy,underThreat,direct,certainOnly=false){
  const b=gameBoard(),baseRow=player===1?0:9,enemyHp=Number(gamePlayerObject(3-player).hp);
  const targets=[3,4].map(c=>({r:baseRow,c,type:b[baseRow][c].type}));
  if(direct&&targets.some(t=>t.r===direct.tr&&t.c===direct.tc))return null;
  if(underThreat&&enemyHp>1)return null;
  const examined=new Set();
  let best=null;
  for(const {r,c} of own){
    const key=r*8+c;
    if(examined.has(key))continue;
    examined.add(key);
    const src=b[r][c],stack=src.units;
    if(stack.some(u=>Number(u.owner)!==player||u.isSummonTurn||u.hasAttackedThisTurn||u.baseAttackUsedThisTurn))continue;
    const move=window.getStackRemainingMove(src);
    if(!(move>0)||Math.abs(r-baseRow)+Math.min(Math.abs(c-3),Math.abs(c-4))>move+4)continue;
    for(const pos of window.v19ReachableCells(r,c,move,player)){
      const dst=b[pos.r][pos.c];
      if(!pos.d||pos.merge||dst.type!=='path'||dst.units.length)continue;
      const target=targets.find(t=>v133InRangeAfterMove(stack,pos,t));
      if(!target)continue;
      if(certainOnly){
        const attacker=stack.find(u=>v133InRangeAfterMove([u],pos,target));
        const distance=window.getAttackDistance(pos.r,pos.c,target.r,target.c,target.type);
        if(!attacker||window.v196HitChance?.({...attacker,hasMovedThisTurn:true},distance,target.type)!==1)continue;
      }
      const armor=Math.min(...stack.map(u=>Number(u.def||0)));
      const hp=stack.reduce((n,u)=>n+Number(u.hp||0),0);
      const reply=enemy.reduce((n,e)=>n+(dist(pos,e)<=Number(e.u.move||0)+Number(e.u.range||1)
        ?Math.max(1,Number(e.u.atk||0)-armor)*Number(e.u.attacks??1):0),0);
      if(enemyHp>1&&reply>hp)continue;
      let risk=0;
      if(enemyHp>1){
        let checks=0,complete=true;
        risk=v140NetAmbushMovePenalty({sr:r,sc:c,dr:pos.r,dc:pos.c,distance:pos.d},player,
          ()=>{if(++checks<=1300)return true;complete=false;return false;},'hard');
        if(!complete||risk>0)continue;
      }
      const score=(enemyHp<=1?100000:72)-reply*.3-pos.d*.1-risk;
      if(!best||score>best.score)best={type:'move',sr:r,sc:c,dr:pos.r,dc:pos.c,distance:pos.d,score,
        followup:{tr:target.r,tc:target.c,base:true},description:'move then base attack'};
    }
  }
  return best;
}
const v163RoutePlans=new WeakMap();
function v163RememberRoute(who,plan){
  const b=gameBoard(),members=b[plan.source.r][plan.source.c].units;
  if(!members.length||members.some(u=>Number(u.owner)!==who))return;
  let table=v163RoutePlans.get(b);
  if(!table){table=new Map();v163RoutePlans.set(b,table);}
  table.set(who,{...plan,members:new Set(members),serial:Number(window.__v11086TurnSerial)});
}
function v163GetRoute(who,serial,tactics,underThreat){
  const b=gameBoard(),plan=v163RoutePlans.get(b)?.get(who);
  if(!plan||underThreat||tactics?.mode==='defend'||serial>plan.serial+6)return null;
  const goal=b[plan.goal.r][plan.goal.c],target=b[plan.target.r][plan.target.c];
  if(goal.type!=='path'||goal.units.length||!plan.target.base&&!target.units.some(u=>Number(u.owner)!==who))return null;
  const queue=[{...plan.goal,d:0}],map=new Map([[plan.goal.r*8+plan.goal.c,0]]);
  for(let i=0;i<queue.length;i++){
    const at=queue[i];
    for(const [dr,dc] of [[-1,0],[0,-1],[0,1],[1,0]]){
      const r=at.r+dr,c=at.c+dc,cell=b[r]?.[c],key=r*8+c;
      if(cell?.type!=='path'||map.has(key)||cell.units.some(u=>!plan.members.has(u)))continue;
      map.set(key,at.d+1);queue.push({r,c,d:at.d+1});
    }
  }
  return {plan,map};
}
function v163RouteMoveBonus(route,stack,r,c,pos,metrics){
  if(!route||pos.merge||!stack.some(u=>route.plan.members.has(u)))return 0;
  const from=route.map.get(r*8+c),to=route.map.get(pos.r*8+pos.c);
  if(!Number.isFinite(from)||!Number.isFinite(to)||to>=from)return 0;
  const hp=stack.reduce((sum,u)=>sum+Number(u.hp||0),0);
  if(metrics.threat>=hp*.65)return 0;
  return Math.min(3,from-to)*9+(to===0?5:0);
}
const v159Weights={
 hard:[85,15],normal:[65,20,10,5],easy:[40,25,17.5,12.5,5]
};
const v159Key=a=>[a.type,a.sr,a.sc,a.dr,a.dc,a.tr,a.tc,a.followup?.tr,a.followup?.tc].join(':');
function v159RankedChoice(best,alternatives,difficulty,protectedTurn,roll){
 const weights=v159Weights[difficulty];
 if(!best||!weights||protectedTurn)return {action:best,rank:1,count:best?1:0};
 const maxGap=difficulty==='hard'?Math.max(2,Math.min(8,best.score*.10)):
              difficulty==='normal'?Math.max(4,best.score*.30):Math.max(6,best.score*.60);
 const seen=new Set([v159Key(best)]), ranked=[best];
 for(const action of alternatives.filter(a=>Number.isFinite(a.score)&&a.score<=best.score&&
   v165Comparable(best,a,difficulty)&&a.score>=Math.max(best.score-maxGap,a.type==='move'&&!a.safeApproach?2.5:.3)).sort((a,b)=>b.score-a.score)){
   const key=v159Key(action);
   if(seen.has(key))continue;
   seen.add(key);ranked.push(action);
   if(ranked.length===weights.length)break;
 }
 const eligibleWeights=weights.slice(0,ranked.length);
 let slot=roll*eligibleWeights.reduce((sum,w)=>sum+w,0);
 for(let i=0;i<ranked.length;i++){
  slot-=weights[i];
  if(slot<0||i===ranked.length-1)return {action:ranked[i],rank:i+1,count:ranked.length};
 }
}
// Separate deterministic draw: choosing a move does not spend a battle dice roll.
function v159CombatRoll(serial,iteration,player,board){
 let value=2166136261;
 const signature=JSON.stringify([serial,iteration,player,board.map(row=>row.map(c=>
  [c.type,c.units.map(u=>[u.name,u.owner,u.hp,u.remainingMove,u.remainingAttacks])]))]);
 for(let i=0;i<signature.length;i++)value=Math.imul(value^signature.charCodeAt(i),16777619);
 value=Math.imul(value^(value>>>16),0x7feb352d);
 value=Math.imul(value^(value>>>15),0x846ca68b);
 return ((value^(value>>>16))>>>0)/4294967296;
}
window.__v159RankedChoice=v159RankedChoice;
function v165Comparable(best,other,difficulty){
  if(best.type!==other.type)return false;
  const sameTarget=(a,b)=>a.tr===b.tr&&a.tc===b.tc;
  if(best.type==='attack'){
    if(best.tr===0||best.tr===9||other.tr===0||other.tr===9)return sameTarget(best,other);
    return difficulty!=='easy'?sameTarget(best,other):Math.abs(best.tr-other.tr)<=2;
  }
  if(best.followup||other.followup){
    if(!best.followup||!other.followup)return false;
    return difficulty!=='easy'?sameTarget(best.followup,other.followup):Math.abs(best.followup.tr-other.followup.tr)<=1;
  }
  if(difficulty!=='easy')return best.sr===other.sr&&best.sc===other.sc&&best.dr===other.dr;
  const advance=best.dr-best.sr,alternative=other.dr-other.sr;
  return Math.sign(advance)===Math.sign(alternative)&&Math.abs(advance-alternative)<=1&&Math.abs(best.dr-other.dr)<=2;
}
function fastCombatStep(iteration=0){
  if(!gameAI()||!window.__qaCPU(gameCurrentPlayer())||gamePhase()!=='combat'||Number(gamePlayerObject(1)?.hp||0)<=0||Number(gamePlayerObject(2)?.hp||0)<=0)return;
  const qaActor=gameCurrentPlayer(),qaTurn=window.__v11086TurnSerial,qaPlayer=gamePlayerObject(qaActor); const selectedDifficulty=typeof aiDifficulty!=='undefined'?aiDifficulty:(window.aiDifficulty||'normal');
  const humanPacing=window.dttHumanAiPacing?.()===true;
  const stillCurrent=()=>gameCurrentPlayer()===qaActor&&window.__v11086TurnSerial===qaTurn&&gamePlayerObject(qaActor)===qaPlayer&&gamePhase()==='combat';
  const diffMode='hard';
  const pressurePolicy=v181Enabled(qaActor);
  const rankedLimit=pressurePolicy?11:8;
  if(iteration>=45){window.__v119AiDiagnostics={...(window.__v119AiDiagnostics||{}),combatStop:'iteration-cap',iteration};endAICombatSafely();return;}
  // Free base defense has priority whenever an enemy is directly in front of the base.
  try{const used=baseVolleyAlreadyUsed(qaActor);const targets=!used&&typeof window.v200ValidBaseTargets==='function'?window.v200ValidBaseTargets(qaActor):[];if(targets?.length&&typeof window.v200FireBaseVolley==='function'){
    targets.sort((a,b)=>{const value=q=>(gameBoard()?.[q.r]?.[q.c]?.units||[]).filter(u=>Number(u.owner)!==qaActor).reduce((s,u)=>s+(Number(u.hp)<=1?8:3)+Number(u.level||1),0);return value(b)-value(a);});
    if(window.v200FireBaseVolley(qaActor,targets[0].r,targets[0].c)){if(diffMode==='hard'&&iteration===0)v135ClearIdle(qaActor);window.dttWatch.schedule(()=>{if(gameCurrentPlayer()===qaActor&&window.__v11086TurnSerial===qaTurn&&gamePlayerObject(qaActor)===qaPlayer)fastCombatStep(iteration+1);},humanPacing?760:200);return;}
  }}catch(e){console.warn('v1.10.19 base defense step',e);}
  const started=Date.now(),maxMs=115;let work=0,best=null;const workCap=3600,p=qaActor,ownBaseRow=p===1?9:0,enemyBaseRow=p===1?0:9;
  const enemy=[],own=[];for(let r=0;r<10;r++)for(let c=0;c<8;c++)for(const u of (gameBoard()?.[r]?.[c]?.units||[])){const item={r,c,u};(Number(u.owner)===p?own:enemy).push(item);}
  const enemyNearOwnBase=enemy.some(e=>Math.abs(e.r-ownBaseRow)<=3);
  const tactics=window.__v125AIStrategy?.beginCombat?.(p)||window.__v125AIStrategy?.context(p);
  // A guaranteed move-and-strike win also takes priority over campaign withdrawal.
  const winningMove=Number(gamePlayerObject(3-p).hp)===1&&tactics?.campaignWithdrawn&&tactics.mode==='assemble'
    ?v162MobileBaseAttack(p,own,enemy,enemyNearOwnBase,null,true):null;
  if(!winningMove&&v129TryWithdrawal(tactics,p,()=>{if(work>=workCap||Date.now()-started>maxMs)return false;work++;return true;})){window.__v119AiDiagnostics={...(window.__v119AiDiagnostics||{}),bestType:'withdrawal',lastCombatWork:work,lastCombatMs:Date.now()-started,iteration};if(diffMode==='hard'&&iteration===0)v135ClearIdle(p);window.dttWatch.schedule(()=>{if(gameCurrentPlayer()===qaActor&&window.__v11086TurnSerial===qaTurn&&gamePlayerObject(qaActor)===qaPlayer)fastCombatStep(iteration+1);},humanPacing?760:200);return;}
  const route=v163GetRoute(p,qaTurn,tactics,enemyNearOwnBase);
  const history=pressurePolicy?v181Moves(p,qaTurn):null;
  const mayPress=pressurePolicy&&!enemyNearOwnBase&&tactics?.mode!=='defend';
  const tick=()=>{if(work>=workCap||Date.now()-started>maxMs)return false;work++;return true;};
  const openedLane=mayPress?v181RouteStrike(route?.plan,p,qaTurn,tick):null;
  let safetyWork=0;
  const safetyTick=()=>++safetyWork<=420&&Date.now()-started<=maxMs;
  const baseRisk=pressurePolicy&&enemy.some(e=>Math.abs(e.r-ownBaseRow)<=5)?v184ThreatLanes(p,safetyTick):null;
  const v140NetMoves=[],v164Alternatives=[];let v140BestAttack=null;
  function consider(candidate){
    if(candidate.type==='attack'){
      if(tactics)candidate.score=window.__v125AIStrategy.attackScore(tactics,candidate,candidate.score);
      const risk=v138ClearedPathAmbushPenalty(candidate.sr,candidate.sc,candidate.tr,candidate.tc,p,()=>{if(work>=workCap||Date.now()-started>maxMs)return false;work++;return true;},diffMode);
      if(risk===null||(risk>0&&candidate.replyUtility<=risk))return;candidate.score-=risk;candidate.v164Safe=risk===0;
    }
    if(!Number.isFinite(candidate.score))return;
    if(candidate.type==='move')v140NetMoves.push(candidate);
    else{
      if(!v140BestAttack||candidate.score>v140BestAttack.score)v140BestAttack=candidate;
      if(candidate.v164Safe)v164Alternatives.push(candidate);
    }
    if(!best||candidate.score>best.score)best=candidate;
  }
  // Attack evaluation only enumerates occupied hostile cells and enemy base tiles; no simulated full-board copies.
  const seenAttackSources=new Set();
  const hardAttackTiles=[];
  if(hardAttackTiles){
    for(let row=0;row<10;row++)for(let col=0;col<8;col++){
      const cell=gameBoard()[row][col];
      if(targetIsEnemyBase(cell,p)||!targetIsOwnBase(cell,p)&&cell.units.some(unit=>Number(unit.owner)!==p))hardAttackTiles.push([row,col]);
    }
  }
  const attackTiles=hardAttackTiles||Array.from({length:80},(_,index)=>[Math.floor(index/8),index%8]);
  attackLoop: for(const srcPos of own){
    const sourceKey=srcPos.r*8+srcPos.c;if(seenAttackSources.has(sourceKey))continue;seenAttackSources.add(sourceKey);
    if(++work>workCap||Date.now()-started>maxMs)break attackLoop;
    const src=gameBoard()[srcPos.r][srcPos.c];if(src.units?.[(window.__qaGateSeats||[]).includes(Number(gameCurrentPlayer()))?'every':'some'](u=>u.isSummonTurn&&!window.v140IsAmbushUnit(u)))continue;
    for(const [r,c] of attackTiles){
      if(++work>workCap||Date.now()-started>maxMs)break attackLoop;
      const target=gameBoard()[r][c];if((r===srcPos.r&&c===srcPos.c)||targetIsOwnBase(target,p))continue;
      const hasEnemy=(target.units||[]).some(u=>Number(u.owner)!==p),isBaseTarget=targetIsEnemyBase(target,p),hasMage=(src.units||[]).some(u=>Number(u.owner)===p&&isMage(u)&&(!u.isSummonTurn||window.v140IsAmbushUnit(u)));
      if(isBaseTarget&&(src.units||[]).some(u=>Number(u.owner)===p&&u.isSummonTurn&&window.v140IsAmbushUnit(u))&&(src.units||[]).every(u=>Number(u.owner)!==p||u.isSummonTurn&&window.v140IsAmbushUnit(u)))continue;
      if(!isBaseTarget&&!hasEnemy)continue;
      let baseValue=typeof window.v19GetAttackActionValue==='function'?window.v19GetAttackActionValue(srcPos.r,srcPos.c,r,c,p):-Infinity;
      if(hasMage&&!isBaseTarget){const spellValue=spellAttackValue(srcPos.r,srcPos.c,r,c,p);if(Number.isFinite(spellValue))baseValue=Math.max(Number.isFinite(baseValue)?baseValue:-Infinity,spellValue);}
      if(!(baseValue>-Infinity)||baseValue<=0)continue;
      const accuracy=approximateAttackChance(src.units,{r:srcPos.r,c:srcPos.c},{...target,r,c},p);const correction=normalAccuracyCorrection(src.units,{r:srcPos.r,c:srcPos.c},{...target,r,c},p);
      const defenders=(target.units||[]).filter(u=>Number(u.owner)!==p);
      const ownBaseDefense=targetIsEnemyBase(target,p)?0:Math.max(0,4-Math.abs(r-ownBaseRow))*6;
      const targetVal=defenders.reduce((sum,u)=>sum+(Number(u.level||1)*1.8+Number(u.atk||0)*1.2+(Number(u.hp)<=1?5:0)),0);
      const urgentBase=targetIsEnemyBase(target,p)?(Number(gamePlayerObject(p===1?2:1)?.hp||3)<=1?40:Number(gamePlayerObject(p===1?2:1)?.hp||3)===2?18:0):0;
      const rangeIsAlreadyCalibrated=hasMage&&!isBaseTarget;
      const hardKillBonus=diffMode==='hard'?defenders.reduce((sum,u)=>sum+(Number(u.hp||0)<=Math.max(1,Number(u.atk||1)-Number(u.def||0))?3.5+Number(u.level||1)*.45:0),0):0;
      // In live human-vs-AI play, useful direct attacks should not routinely lose to small positional gains.
      // Keep weak chip attacks situational, but strongly prefer attacks with meaningful expected damage or KO value.
      const attackCommitment=diffMode==='hard'?(baseValue>=4?14:baseValue>=1?3:0):(baseValue>=6?8:baseValue>=2?1.5:0);
      const directBasePressure=isBaseTarget?(diffMode==='hard'?6:3):0;
      const urgentThreat=baseRisk?.get(r*8+c);
      const threatPriority=urgentThreat?(urgentThreat.standing?18:10)+(gamePlayerObject(p).hp===1?8:0):0;
      const strikeBonus=pressurePolicy&&baseValue<100000?v182StrikeValue(src.units,{...srcPos,d:0},{...target,r,c},p,tick):0;
      consider({type:'attack',sr:srcPos.r,sc:srcPos.c,tr:r,tc:c,replyUtility:baseValue*(rangeIsAlreadyCalibrated?1:correction)+attackCommitment,score:baseValue*(rangeIsAlreadyCalibrated?1:correction)+ownBaseDefense+targetVal*.15+urgentBase+(pressurePolicy?strikeBonus:hardKillBonus)+attackCommitment+directBasePressure+threatPriority,description:'attack'});
    }
  }
  const hardEnemyTiles=new Map();
  if(hardAttackTiles)for(const e of enemy){
    const key=e.r*8+e.c;
    const attackValue=Number(e.u.hp)<=1?12:5+Number(e.u.level||1);
    const existing=hardEnemyTiles.get(key);
    if(!existing||attackValue>existing.attackValue)hardEnemyTiles.set(key,{r:e.r,c:e.c,attackValue});
  }
  const moveAttackEntries=[],preparationEntries=[],safeRouteEntries=[];let moveAttackEvaluated=0,pressureApproach=null;
  // Cheap movement heuristic: advance, approach a useful target, protect an exposed base, and avoid obvious danger.
  moveLoop: for(let r=0;r<10;r++)for(let c=0;c<8;c++){
    if(++work>workCap||Date.now()-started>maxMs)break moveLoop;
    const cell=gameBoard()[r][c],stack=(cell.units||[]).filter(u=>Number(u.owner)===p);if(!stack.length||cell.units.some(u=>u.hasAttackedThisTurn)||stack.some(u=>u.isSummonTurn&&!window.v140IsAmbushUnit(u)))continue;
    const move=typeof window.getStackRemainingMove==='function'?window.getStackRemainingMove(cell):Math.min(...stack.map(u=>Number(u.remainingMove??u.move??1)));if(move<=0)continue;
    if(diffMode==='hard'&&stack.some(u=>v136PreparationHolds.get(u)===qaTurn))continue;
    const reachable=typeof window.v19ReachableCells==='function'?window.v19ReachableCells(r,c,move,p):[];if(!reachable.length)continue;
    const detourMoves=[];let usefulOrdinaryMove=false;
    const minEnemyNow=enemy.length?Math.min(...enemy.map(e=>Math.abs(r-e.r)+Math.abs(c-e.c))):20;
    const baseDistNow=Math.min(Math.abs(r-enemyBaseRow)+Math.abs(c-3),Math.abs(r-enemyBaseRow)+Math.abs(c-4));
    const ownBaseDistNow=Math.min(Math.abs(r-ownBaseRow)+Math.abs(c-3),Math.abs(r-ownBaseRow)+Math.abs(c-4));
    for(const pos of reachable){if(!pos||pos.d===0)continue;if(++work>workCap||Date.now()-started>maxMs)break moveLoop;
      const dNow=enemy.length?Math.min(...enemy.map(e=>Math.abs(pos.r-e.r)+Math.abs(pos.c-e.c))):20;
      const baseDist=Math.min(Math.abs(pos.r-enemyBaseRow)+Math.abs(pos.c-3),Math.abs(pos.r-enemyBaseRow)+Math.abs(pos.c-4));
      const ownBaseDist=Math.min(Math.abs(pos.r-ownBaseRow)+Math.abs(pos.c-3),Math.abs(pos.r-ownBaseRow)+Math.abs(pos.c-4));
      let threat=0,nextAttack=0,distantThreat=0;
      for(const e of enemy){const d=dist({r:pos.r,c:pos.c},e);const range=Number(e.u.range||1);if(d<=range){threat+=Math.max(0,Number(e.u.atk||0)-Math.min(...stack.map(u=>Number(u.def||0))))*(range>1&&d>1?.75:1);}else if(d<=range+Number(e.u.move||1)){threat+=.35;distantThreat+=.35;}}
      if(hardAttackTiles){
        for(const e of hardEnemyTiles.values()){
          if(e.attackValue<=nextAttack)continue;
          const target=gameBoard()[e.r][e.c];
          if(v133InRangeAfterMove(stack,pos,{...target,r:e.r,c:e.c}))nextAttack=e.attackValue;
        }
      }else{
      for(const e of enemy){const target=gameBoard()[e.r][e.c];if(v133InRangeAfterMove(stack,pos,{...target,r:e.r,c:e.c}))nextAttack=Math.max(nextAttack,Number(e.u.hp)<=1?12:5+Number(e.u.level||1));}
      }
      const forward=(progress(p,pos.r)-progress(p,r))*(diffMode==='hard'?22:20);
      const approach=(minEnemyNow-dNow)*(enemyNearOwnBase?5:(diffMode==='hard'?3.4:2.6));
      const attackBase=(baseDistNow-baseDist)*(diffMode==='hard'?4.0:3.2);
      const defend=enemyNearOwnBase?Math.max(0,ownBaseDistNow-ownBaseDist)*5.5:0;
      // Hard keeps threat awareness, but no longer pays an outsized penalty that discourages closing on an objective.
      let score=forward+approach+attackBase+defend+nextAttack*(diffMode==='hard'?1.2:.85)-threat*(diffMode==='hard'?1.6:1.45)-Number(pos.d||1)*.5+(diffMode==='hard'&&enemyNearOwnBase&&defend>0?3:0);
      const reversal=mayPress?v181Reversal(history,{r,c},pos):0;
      const rawScore=score,metrics={advance:forward+approach+attackBase,threat,distantThreat,spend:tick};
      const driftPenalty=mayPress&&nextAttack===0?Math.min(14,reversal*4):0;
      if(tactics)score=window.__v125AIStrategy.moveScore(tactics,{r,c},pos,stack,score,metrics);
      const routeBonus=v163RouteMoveBonus(route,stack,r,c,pos,metrics);
      score+=routeBonus-driftPenalty;
      detourMoves.push({pos,rawScore,metrics,driftPenalty});
      if(diffMode==='normal'&&tactics?.mode==='respond'&&score>.3&&score<=2.5&&threat===0&&!pos.merge&&!gameBoard()[pos.r][pos.c].units.length)safeRouteEntries.push({from:{r,c},pos,score,metrics});
      if(diffMode==='hard'&&!gameBoard()[pos.r][pos.c].units.length)preparationEntries.push({from:{r,c},pos,score});
      if(['normal','hard'].includes(diffMode)&&iteration<44&&nextAttack>0&&!gameBoard()[pos.r][pos.c].units.length)moveAttackEntries.push({from:{r,c},pos,score,nextAttack,rawScore,metrics});
      if(score>2.5){const route=window.__v125AIStrategy?.detourProgress?.(tactics,{r,c},pos,stack);if(route==null||route>=0)usefulOrdinaryMove=true;}
      if(score>2.5)consider({type:'move',sr:r,sc:c,dr:pos.r,dc:pos.c,distance:pos.d,score,routeFollow:routeBonus>0,description:'move'});
      // If all ordinary actions fail, Normal pressure may take a safe lateral approach.
      if(diffMode==='normal'&&tactics?.mode==='pressure'&&score>.3&&score<=2.5&&threat===0&&pos.r===r&&baseDist<=baseDistNow&&dNow<minEnemyNow&&(!pressureApproach||score>pressureApproach.score))pressureApproach={type:'move',sr:r,sc:c,dr:pos.r,dc:pos.c,distance:pos.d,score,safeApproach:true,description:'safe lateral approach'};
    }
    if(tactics&&!usefulOrdinaryMove)for(const entry of detourMoves){
      const score=window.__v125AIStrategy.moveScore(tactics,{r,c},entry.pos,stack,entry.rawScore,{...entry.metrics,allowDetour:true})-entry.driftPenalty;
      if(score>2.5)consider({type:'move',sr:r,sc:c,dr:entry.pos.r,dc:entry.pos.c,distance:entry.pos.d,score,description:'detour fallback'});
    }
  }
  if(['normal','hard'].includes(diffMode)){
    moveAttackEntries.sort((a,b)=>b.score-a.score);
    for(const entry of moveAttackEntries.slice(0,rankedLimit)){
      if(work>=workCap||Date.now()-started>maxMs)break;
      moveAttackEvaluated++;
      const followup=v134MoveAttack(entry,p,()=>{if(work>=workCap||Date.now()-started>maxMs)return false;work++;return true;},diffMode);
      if(!followup)continue;
      let positional=entry.score;
      if(followup.unreachableThreat>0&&tactics){
        const threat=Math.max(0,entry.metrics.threat-followup.unreachableThreat),metrics={...entry.metrics,threat};
        const raw=entry.rawScore+(entry.metrics.threat-threat)*(diffMode==='hard'?1.6:1.45);
        positional=window.__v125AIStrategy.moveScore(tactics,entry.from,entry.pos,gameBoard()[entry.from.r][entry.from.c].units,raw,metrics);
      }
      const postKill=window.__v125AIStrategy?.postKillMoveScore?.(tactics,entry,followup,()=>{if(work>=workCap||Date.now()-started>maxMs)return false;work++;return true;});
      if(postKill!=null&&Number.isFinite(postKill))positional=Math.max(positional,postKill);
      const utility=followup.utility-Number(followup.instantAmbushPenalty||0);if(utility<=0)continue;
      // Use the existing home-defense attack priority for the actual followup, as for a direct attack.
      // The positive risk-adjusted utility gate above still rejects unsafe/unknown instant ambush replies.
      const uncertainReply=Math.max(0,Number(entry.metrics.distantThreat||0)-Number(followup.unreachableThreat||0));
      const defenseHp=gameBoard()[entry.from.r][entry.from.c].units.reduce((n,u)=>n+Math.max(0,Number(u.hp||0)),0);
      const defenseCredit=tactics?.mode==='defend'&&Math.abs(followup.tr-ownBaseRow)<=3&&uncertainReply<.001&&entry.metrics.threat-Number(followup.unreachableThreat||0)<defenseHp
        ?Math.max(0,Number(window.__v125AIStrategy?.attackScore?.(tactics,{type:'attack',sr:entry.pos.r,sc:entry.pos.c,tr:followup.tr,tc:followup.tc},utility)??utility)-utility):0;
      const waitReliefCredit=v144WaitReliefCredit(tactics,entry,followup,p,()=>{if(work>=workCap||Date.now()-started>maxMs)return false;work++;return true;});
      const focus=pressurePolicy?v182StrikeValue(gameBoard()[entry.from.r][entry.from.c].units,entry.pos,{...gameBoard()[followup.tr][followup.tc],r:followup.tr,c:followup.tc},p,tick):0;
      const threatDelta=mayPress?v181PressureReply(p,entry.from,entry.pos,gameBoard()[entry.from.r][entry.from.c].units,utility,tick):0;
      const threatPriority=baseRisk?.has(followup.tr*8+followup.tc)?(gamePlayerObject(p).hp===1?22:12):0;
      const score=positional+Math.max(0,utility+defenseCredit+threatPriority-entry.nextAttack*(diffMode==='hard'?1.2:.85))+waitReliefCredit+focus+threatDelta;
      const homeDefenseBonus=score-waitReliefCredit-(positional+Math.max(0,utility-entry.nextAttack*(diffMode==='hard'?1.2:.85)));
      if(score>2.5)consider({type:'move',sr:entry.from.r,sc:entry.from.c,dr:entry.pos.r,dc:entry.pos.c,distance:entry.pos.d,score,followup,homeDefenseBonus,waitReliefCredit,description:'move then immediate attack'});
    }
  }
  if(openedLane)consider(openedLane);
  if(!best&&pressureApproach)best=pressureApproach;
  const idleForPreparation=!best||best.score<(best.type==='move'?2.5:.3);
  if(diffMode==='hard'&&iteration===0&&!idleForPreparation)v135ClearIdle(p);
  const preparationReady=diffMode==='hard'&&iteration===0&&idleForPreparation&&work<workCap&&Date.now()-started<=maxMs&&v135RepeatedIdle(p,qaTurn,!best||best.score<(best.type==='move'?2.5:.3),()=>{if(work>=workCap||Date.now()-started>maxMs)return false;work++;return true;});
  if(preparationReady&&work<workCap&&Date.now()-started<=maxMs){
    const preparation=v135FindPreparation(preparationEntries,p,()=>{if(work>=workCap||Date.now()-started>maxMs)return false;work++;return true;});if(preparation)best=preparation;
  }
  if(diffMode==='normal'&&iteration===0&&idleForPreparation&&tactics?.mode==='respond'&&safeRouteEntries.length&&work<workCap&&Date.now()-started<=maxMs){
    const tick=()=>{if(work>=workCap||Date.now()-started>maxMs)return false;work++;return true;};
    if(v135RepeatedIdle(p,qaTurn,true,tick)){const route=v142SafeRouteAdvance(safeRouteEntries,p,enemy,tick);if(route)best=route;}
  }
  let netAmbushEvaluated=0,netAmbushPenalty=0;
  if(['normal','hard'].includes(diffMode)){
    if(best?.safeApproach||best?.preparation)v140NetMoves.push(best);
    const unique=new Map();for(const c of v140NetMoves){const k=[c.sr,c.sc,c.dr,c.dc].join(',');if(!unique.has(k)||c.score>unique.get(k).score)unique.set(k,c);}
    const ranked=[...unique.values()].sort((a,b)=>b.score-a.score);best=v140BestAttack;
    for(const candidate of ranked.slice(0,rankedLimit)){
      let netRiskIncomplete=false;
      const risk=v140NetAmbushMovePenalty(candidate,p,()=>{if(work>=workCap||Date.now()-started>maxMs){netRiskIncomplete=true;return false;}work++;return true;},diffMode);
      netAmbushEvaluated++;netAmbushPenalty=Math.max(netAmbushPenalty,risk);
      const before={r:candidate.sr,c:candidate.sc};
      const after={r:candidate.dr,c:candidate.dc};
      const guard=baseRisk&&!netRiskIncomplete?v184ScreenDefense(before,after,p,baseRisk,safetyTick):0;
      const scored={...candidate,score:candidate.score+guard-risk-(risk>0?Number(candidate.homeDefenseBonus||0):0)-(risk>0||netRiskIncomplete?Number(candidate.waitReliefCredit||0):0)};if(!best||scored.score>best.score)best=scored;
      if(!netRiskIncomplete&&risk===0)v164Alternatives.push(scored);
    }
  }
  const volleyIdle=!best||best.score<(best.type==='move'&&!best.safeApproach?2.5:.3);
  const volleyPlainMove=best?.type==='move'&&!best.followup&&!best.preparation&&!best.safeApproach;
  const volleyStrike=best?.type==='attack'||best?.type==='move'&&!!best.followup;
  if(['normal','hard'].includes(diffMode)&&(volleyIdle||volleyPlainMove||volleyStrike)&&work<workCap&&Date.now()-started<=maxMs){
    const tick=()=>{if(work>=workCap||Date.now()-started>maxMs)return false;work++;return true;};
    const escape=volleyStrike?window.__v125AIStrategy?.attackEscape?.(tactics,best,tick):window.__v125AIStrategy?.volleyEscape?.(tactics,tick,volleyIdle?null:best);
    if(escape){
      let complete=true;const risk=v140NetAmbushMovePenalty(escape,p,()=>{if(!tick()){complete=false;return false;}return true;},diffMode);
      if(complete&&risk===0)best=escape;
    }
  }
  if(winningMove)best=winningMove;
  else if(!best||best.score<100000){
    const baseStrike=v162MobileBaseAttack(p,own,enemy,enemyNearOwnBase||tactics?.mode==='defend',v140BestAttack);
    if(baseStrike&&(!best||baseStrike.score>best.score))best=baseStrike;
  }
  if(iteration===0&&(!best||best.score<(best.type==='move'&&!best.safeApproach?2.5:.3))){
    const breakthrough=v161FindBreakthrough(p,qaTurn,tactics,enemy);
    if(breakthrough&&(!mayPress||breakthrough.followup||
      v181Reversal(history,{r:breakthrough.sr,c:breakthrough.sc},{r:breakthrough.dr,c:breakthrough.dc})<2))best=breakthrough;
  }
  const protectedTurn=enemyNearOwnBase||!tactics||tactics.mode==='defend'||!best||best.score>=100000||
    best.preparation||best.safeApproach||best.routeFollow||best.followup?.base||
    !v164Alternatives.some(a=>v159Key(a)===v159Key(best)&&a.score===best.score);
  if(best&&best.score>=(best.type==='move'&&!best.safeApproach?2.5:.3)){
    const pick=v159RankedChoice(best,v164Alternatives,selectedDifficulty,protectedTurn,
      protectedTurn?0:v159CombatRoll(qaTurn,iteration,p,gameBoard()));
    best=pick.action;
    window.__v159RankRecord?.({difficulty:selectedDifficulty,rank:pick.rank,count:pick.count,protectedTurn});
  }
  window.__v119AiDiagnostics={...(window.__v119AiDiagnostics||{}),netAmbushEvaluated,netAmbushPenalty,lastCombatWork:work,lastCombatMs:Date.now()-started,iteration,rankedLimit,moveAttackEvaluated,bestType:best?.routeFollow?'route-follow':best?.breakthrough?'breakthrough':best?.routeAdvance?'safe-route':best?.preparation?'preparation':best?.followup?.base?'mobile-base-attack':best?.followup?'move-attack':best?.type||'none'};
  if(!best||best.score<(best.type==='move'&&!best.safeApproach?2.5:.3)){endAICombatSafely();return;}
  if(diffMode==='hard'&&iteration===0)v135ClearIdle(p);
  let followupUsed=false;
  if(best.type==='attack'){
    const cell=gameBoard()?.[best.sr]?.[best.sc],targetCell=gameBoard()?.[best.tr]?.[best.tc],baseTarget=targetIsEnemyBase(targetCell,p),unit=(cell?.units||[]).find(u=>Number(u.owner)===p&&(!u.isSummonTurn||window.v140IsAmbushUnit(u))&&(!baseTarget||!u.isSummonTurn)&&(!window.getUnitRemainingAttacks||window.getUnitRemainingAttacks(u)>0));
    if(!unit||typeof window.resolveUnitAttack!=='function'){window.dttWatch.schedule(()=>{if(gameCurrentPlayer()===qaActor&&window.__v11086TurnSerial===qaTurn&&gamePlayerObject(qaActor)===qaPlayer)fastCombatStep(iteration+1);},0);return;}
    window.resolveUnitAttack(unit,best.sr,best.sc,best.tr,best.tc,p,false);
  }else{
    const src=gameBoard()?.[best.sr]?.[best.sc],dst=gameBoard()?.[best.dr]?.[best.dc];if(!src||!dst||typeof window.v19MoveStackActual!=='function'){window.dttWatch.schedule(()=>{if(gameCurrentPlayer()===qaActor&&window.__v11086TurnSerial===qaTurn&&gamePlayerObject(qaActor)===qaPlayer)fastCombatStep(iteration+1);},0);return;}
    const moving=(src.units||[]).slice();const moved=window.v19MoveStackActual(best.sr,best.sc,best.dr,best.dc,best.distance);if(moved===false){window.dttWatch.schedule(()=>{if(gameCurrentPlayer()===qaActor&&window.__v11086TurnSerial===qaTurn&&gamePlayerObject(qaActor)===qaPlayer)fastCombatStep(iteration+1);},0);return;}
    v181TrackMove(history,best);
    if(best.preparation)for(const u of moving)v136PreparationHolds.set(u,qaTurn);
    if(typeof window.playGameSfx==='function')window.playGameSfx('move');if(typeof window.animateMove==='function')window.animateMove(best.sr,best.sc,best.dr,best.dc);
    window.__v119ActionMeta={kind:'move',player:p,from:{r:best.sr,c:best.sc},to:{r:best.dr,c:best.dc},distance:best.distance,names:[...new Set(moving.map(u=>u.name))],count:moving.length};
    if(typeof window.updateHUD==='function')window.updateHUD();if(typeof window.renderBoard==='function')window.renderBoard();
    if(typeof window.logMessage==='function')window.logMessage('[AI 위치 선정] 실제 이동을 완료했습니다.',p);
    setTimeout(()=>{window.__v119ActionMeta=null;},0);
    const strikeAfterMove=()=>{
    if(best.followup&&stillCurrent()){
      const target=gameBoard()[best.followup.tr]?.[best.followup.tc],at={r:best.dr,c:best.dc,d:0};
      const actor=(dst.units||[]).find(u=>Number(u.owner)===p&&v133InRangeAfterMove([u],at,{...target,r:best.followup.tr,c:best.followup.tc}));
      if(actor&&(best.followup.base?targetIsEnemyBase(target,p):target?.units.some(u=>Number(u.owner)!==p))&&typeof window.resolveUnitAttack==='function'){window.__v119ActionMeta=null;followupUsed=window.resolveUnitAttack(actor,best.dr,best.dc,best.followup.tr,best.followup.tc,p,false)!==false;}
    }
    };
    if((humanPacing||window.dttWatch.active())&&best.followup){
      window.dttWatch.schedule(()=>{
        if(!stillCurrent())return;
        strikeAfterMove();
        window.dttWatch.schedule(()=>{if(stillCurrent())fastCombatStep(iteration+1+(followupUsed?1:0));},520);
      },380);
      return;
    }
    strikeAfterMove();
  }
  window.dttWatch.schedule(()=>{if(gameCurrentPlayer()===qaActor&&window.__v11086TurnSerial===qaTurn&&gamePlayerObject(qaActor)===qaPlayer)fastCombatStep(iteration+1+(followupUsed?1:0));},humanPacing?900:200);
}
window.v19AICombatStep=fastCombatStep;try{v19AICombatStep=fastCombatStep;}catch(_){}
function easyCombatStep(iteration=0){
  if(!gameAI()||!window.__qaCPU(gameCurrentPlayer())||gamePhase()!=='combat'||Number(gamePlayerObject(1)?.hp||0)<=0||Number(gamePlayerObject(2)?.hp||0)<=0)return;
  const qaActor=gameCurrentPlayer(),qaEnemy=qaActor===1?2:1,qaTurn=window.__v11086TurnSerial,qaPlayer=gamePlayerObject(qaActor),enemyBaseRow=qaActor===1?0:9;
  const resume=()=>{if(gameCurrentPlayer()===qaActor&&window.__v11086TurnSerial===qaTurn&&gamePlayerObject(qaActor)===qaPlayer)easyCombatStep(iteration+1);};
  if(iteration>=12){endAICombatSafely();return;}
  try{const targets=!baseVolleyAlreadyUsed(qaActor)&&typeof window.v200ValidBaseTargets==='function'?window.v200ValidBaseTargets(qaActor):[];if(targets?.length&&typeof window.v200FireBaseVolley==='function'&&window.v200FireBaseVolley(qaActor,targets[0].r,targets[0].c)){window.dttWatch.schedule(resume,200);return;}}catch(_){}
  let best=null;const own=[];
  const tactics=window.__v125AIStrategy?.beginCombat?.(qaActor)||window.__v125AIStrategy?.context(qaActor);
  if(v129TryWithdrawal(tactics,qaActor)){window.dttWatch.schedule(resume,200);return;}
  for(let r=0;r<10;r++)for(let c=0;c<8;c++)for(const u of (gameBoard()?.[r]?.[c]?.units||[]))if(Number(u.owner)===qaActor)own.push({r,c,u});
  for(const pos of own){const src=gameBoard()?.[pos.r]?.[pos.c];if(!src||src.units?.[(window.__qaGateSeats||[]).includes(Number(gameCurrentPlayer()))?'every':'some'](u=>u.isSummonTurn&&!window.v140IsAmbushUnit(u)))continue;
    for(let r=0;r<10;r++)for(let c=0;c<8;c++){
      if(r===pos.r&&c===pos.c)continue;const target=gameBoard()?.[r]?.[c];if(!target||targetIsOwnBase(target,qaActor))continue;
      const hostile=(target.units||[]).some(u=>Number(u.owner)!==qaActor),base=targetIsEnemyBase(target,qaActor);if(!hostile&&!base)continue;
      let score=typeof window.v19GetAttackActionValue==='function'?window.v19GetAttackActionValue(pos.r,pos.c,r,c,qaActor):-Infinity;
      if((src.units||[]).some(u=>Number(u.owner)===qaActor&&isMage(u)&&(!u.isSummonTurn||window.v140IsAmbushUnit(u)))&&!base){const sv=spellAttackValue(pos.r,pos.c,r,c,qaActor);if(Number.isFinite(sv))score=Math.max(Number.isFinite(score)?score:-Infinity,sv);}
      if(!Number.isFinite(score)||score<=0)continue;
      const defenders=(target.units||[]).filter(u=>Number(u.owner)!==qaActor);
      score+=defenders.reduce((sum,u)=>sum+(Number(u.hp||0)<=1?6:0)+Number(u.level||1),0)*.25;
      if(base)score+=Number(gamePlayerObject(qaEnemy)?.hp||3)<=1?10:0;
      if(tactics)score=window.__v125AIStrategy.attackScore(tactics,{sr:pos.r,sc:pos.c,tr:r,tc:c},score);
      if(!best||score>best.score)best={r,c,sr:pos.r,sc:pos.c,score};
    }
  }
  if(!best){
    // Beginner AI previously had no movement candidates at all; when no direct attack existed it simply ended combat.
    // Add conservative forward/engagement movement, with a small chance to choose a near-best (imperfect) position.
    const b=gameBoard(),enemyCells=[],moveCandidates=[];
    for(let rr=0;rr<10;rr++)for(let cc=0;cc<8;cc++)for(const u of (b?.[rr]?.[cc]?.units||[]))if(Number(u.owner)===qaEnemy)enemyCells.push({r:rr,c:cc,u});
    const baseDistance=(rr,cc)=>Math.min(Math.abs(rr-enemyBaseRow)+Math.abs(cc-3),Math.abs(rr-enemyBaseRow)+Math.abs(cc-4));
    const nearestDistance=(rr,cc)=>enemyCells.length?Math.min(...enemyCells.map(e=>Math.abs(rr-e.r)+Math.abs(cc-e.c))):baseDistance(rr,cc);
    for(let rr=0;rr<10;rr++)for(let cc=0;cc<8;cc++){
      const cell=b?.[rr]?.[cc],stack=(cell?.units||[]).filter(u=>Number(u.owner)===qaActor);if(!stack.length||cell.units.some(u=>u.hasAttackedThisTurn||u.actionUsedThisTurn)||stack.some(u=>u.isSummonTurn&&!window.v140IsAmbushUnit(u)))continue;
      const remaining=typeof window.getStackRemainingMove==='function'?window.getStackRemainingMove(cell):Math.min(...stack.map(u=>Number(u.remainingMove??u.move??0)));if(remaining<=0)continue;
      const reachable=typeof window.v19ReachableCells==='function'?window.v19ReachableCells(rr,cc,remaining,qaActor):[];if(!reachable.length)continue;
      const stackMoves=[];let usefulOrdinaryMove=false;
      const fromEnemy=nearestDistance(rr,cc),fromBase=baseDistance(rr,cc),centerBefore=1-Math.abs(cc-3.5)/4;
      for(const pos of reachable){if(!pos||pos.d<=0)continue;const toEnemy=nearestDistance(pos.r,pos.c),toBase=baseDistance(pos.r,pos.c),centerAfter=1-Math.abs(pos.c-3.5)/4;let threat=0;
        for(const e of enemyCells){const d=Math.abs(pos.r-e.r)+Math.abs(pos.c-e.c);if(d<=Math.max(1,Number(e.u.range||1)))threat+=Math.max(0,Number(e.u.atk||0)-Math.min(...stack.map(u=>Number(u.def||0))));else if(d<=Math.max(1,Number(e.u.range||1))+Number(e.u.move||1))threat+=.25;}
        const advance=(progress(qaActor,pos.r)-progress(qaActor,rr))*12+(fromEnemy-toEnemy)*1.8+(fromBase-toBase)*.35;
        let score=advance+(centerAfter-centerBefore)*.25-threat*.22-Number(pos.d||1)*.25;
        const rawScore=score,metrics={advance,threat};
        if(tactics)score=window.__v125AIStrategy.moveScore(tactics,{r:rr,c:cc},pos,stack,score,metrics);
        const candidate={sr:rr,sc:cc,dr:pos.r,dc:pos.c,distance:pos.d,score,description:'beginner approach'};stackMoves.push({candidate,pos,rawScore,metrics});
        if(score>-2){const route=window.__v125AIStrategy?.detourProgress?.(tactics,{r:rr,c:cc},pos,stack);if(route==null||route>=0)usefulOrdinaryMove=true;}
      }
      if(tactics&&!usefulOrdinaryMove)for(const entry of stackMoves)entry.candidate.score=window.__v125AIStrategy.moveScore(tactics,{r:rr,c:cc},entry.pos,stack,entry.rawScore,{...entry.metrics,allowDetour:true});
      moveCandidates.push(...stackMoves.map(x=>x.candidate));
    }
    moveCandidates.sort((a,b)=>b.score-a.score);let move=moveCandidates[0];
    if(move&&moveCandidates.length>1&&Math.random()<.12){const imperfect=moveCandidates.slice(1,Math.min(5,moveCandidates.length));if(imperfect.length)move=imperfect[Math.floor(Math.random()*imperfect.length)];}
    if(move&&move.score>-2&&typeof window.v19MoveStackActual==='function'){
      const moved=window.v19MoveStackActual(move.sr,move.sc,move.dr,move.dc,move.distance);
      if(moved&&moved.length){if(typeof window.updateHUD==='function')window.updateHUD();if(typeof window.renderBoard==='function')window.renderBoard();if(typeof window.logMessage==='function')window.logMessage(`초급 AI 위치 선정: ${String.fromCharCode(65+move.sc)}${move.sr+1} → ${String.fromCharCode(65+move.dc)}${move.dr+1}`,qaActor);window.dttWatch.schedule(resume,200);return;}
    }
    endAICombatSafely();return;
  }
  const source=gameBoard()?.[best.sr]?.[best.sc],baseTarget=targetIsEnemyBase(gameBoard()?.[best.r]?.[best.c],qaActor),unit=(source?.units||[]).find(u=>Number(u.owner)===qaActor&&(!u.isSummonTurn||window.v140IsAmbushUnit(u))&&(!baseTarget||!u.isSummonTurn)&&(!window.getUnitRemainingAttacks||window.getUnitRemainingAttacks(u)>0));
  if(!unit||typeof window.resolveUnitAttack!=='function'){endAICombatSafely();return;}
  window.resolveUnitAttack(unit,best.sr,best.sc,best.r,best.c,qaActor,false);
  window.dttWatch.schedule(resume,200);
}
window.runAICombatPhase=function(){if(!gameAI()||!window.__qaCPU(gameCurrentPlayer())||gamePhase()!=='combat')return;const d=typeof aiDifficulty!=='undefined'?aiDifficulty:(window.aiDifficulty||'normal');fastCombatStep(0);};try{runAICombatPhase=window.runAICombatPhase;}catch(_){}

// Clean categorical log renderer. The existing combat context is sampled during the actual resolution call.
const style=document.createElement('style');style.id='v119-log-style';style.textContent=`
#game-log .v119-log-row{padding:4px 1px 5px;line-height:1.55;border-bottom:1px solid rgba(100,116,139,.16);overflow-wrap:anywhere}
#game-log .v119-turn-divider{position:sticky;top:0;background:#24364d;color:#fde68a;border-top:1px solid #64748b;border-bottom:1px solid #64748b;padding:6px 5px;margin:8px 0 5px;text-align:center;font-weight:800;font-size:11px;z-index:2}
#game-log .v119-cat{font-size:10px;font-weight:800;letter-spacing:.1px;color:#cbd5e1;background:rgba(100,116,139,.18);padding:1px 4px;border-radius:3px;margin-right:4px;white-space:nowrap}
#game-log .v119-cat-combat{color:#fca5a5;background:rgba(127,29,29,.25)}#game-log .v119-cat-summon{color:#c4b5fd;background:rgba(91,33,182,.22)}#game-log .v119-cat-terrain{color:#7dd3fc;background:rgba(3,105,161,.2)}#game-log .v119-cat-resource{color:#fde68a;background:rgba(146,64,14,.2)}
#game-log .v119-player{font-weight:800;color:#94a3b8;margin-right:4px;white-space:nowrap}
#game-log .v119-summary{color:inherit}#game-log .v119-details{display:block;margin:3px 0 4px 2px;font-size:10px;color:#cbd5e1}
#game-log .v119-details summary{display:inline-block;color:#93c5fd;cursor:pointer;font-size:10px;font-weight:800;text-decoration:underline;text-underline-offset:2px;list-style:none}
#game-log .v119-details summary::-webkit-details-marker{display:none}#game-log .v119-details summary:before{content:'＋ ';font-size:9px}#game-log .v119-details[open] summary:before{content:'− '}
#game-log .v119-details-body{margin:5px 0 2px;padding:7px 9px;border-left:2px solid #475569;background:rgba(15,23,42,.7);border-radius:0 5px 5px 0;line-height:1.55;overflow-wrap:anywhere}
#turn-banner-text .v119-phase-title{font-weight:850}#turn-banner-text .v119-phase-note{display:block;margin-top:3px;font-size:11px;font-weight:600;line-height:1.3;color:#dbeafe}
`;
document.head.appendChild(style);
function snapUnits(cell){return (cell?.units||[]).map(u=>({name:String(u.name||'몬스터'),hp:Number(u.hp||0),maxHp:Number(u.maxHp??u.hp??0),owner:Number(u.owner),level:Number(u.level||1)}));}
function unitListText(units){return !units?.length?'대상 없음':units.map(u=>`${u.name} (HP ${u.hp}/${u.maxHp||'?'})`).join(' · ');}
function getCombatContext(){return window.__v113CombatContext||null;}
function parseDamageEvents(ctx){return Array.isArray(ctx?.damageEvents)?ctx.damageEvents:[];}
function buildAttackLog(raw,owner){
  const ctx=getCombatContext(),spell=/영창\/무리 공격|영창\/스웜 공격/.test(raw),base=/본진/.test(raw),partsMatch=raw.match(/(?:총 피해|피해 합계)\s*\d+(?:\s*\([^)]*\))?\s*·\s*([\s\S]*)$/);
  const segments=partsMatch?partsMatch[1].split(' | ').map(x=>x.trim()).filter(Boolean):[];
  const mainCoord=ctx?coord(ctx.tr,ctx.tc):'대상 칸',sideCoord=ctx?.spellSplash?coord(ctx.spellSplash.r,ctx.spellSplash.c):null;
  const srcNames=[...new Set((ctx?.sourceUnits||[]).map(u=>u.name))];const actor=srcNames.length?srcNames.join('·'):'공격 부대';
  const targets=[...new Set(segments.map(s=>{const m=s.match(/→\s*([^\s(]+)(?:\s|$)/);return m?.[1]||'';}).filter(Boolean))];
  const actual= parseDamageEvents(ctx).reduce((sum,e)=>sum+Math.max(0,Number(e.appliedDamage||0)),0);
  let summary='공격 결과를 기록했습니다.';
  if(spell)summary=`영창 · ${coord(ctx?.sr,ctx?.sc)} → 주 대상 ${mainCoord}${sideCoord?` / 인접 대상 ${sideCoord}`:''} · 실제 HP 감소 ${actual}`;
  else if(ctx)summary=`${actor}${ctx.sourceUnits?.length>1?' 무리':''}의 공격 · ${coord(ctx.sr,ctx.sc)} → ${mainCoord} · 실제 HP 감소 ${actual}`;
  else summary=coordText(raw.replace(/^[^:：]+[:：]\s*/,'').split(' · ')[0]);
  const details=[];
  if(ctx){details.push(`공격자 위치: ${coord(ctx.sr,ctx.sc)} · 공격자: ${(ctx.sourceUnits||[]).map(u=>u.name).join(' · ')||'확인 불가'}`);
    details.push(`주 대상 위치: ${mainCoord} · 공격 전 대상 칸: ${unitListText(ctx.targetUnits||[])}`);
    if(spell&&sideCoord)details.push(`인접 대상 위치: ${sideCoord} · 공격 전 대상 칸: ${unitListText(ctx.spellSplashCell?.units||[])}`);
    details.push(`공격 거리: ${spell?ctx.spellDistance:ctx.distance}`);
  }
  const events=parseDamageEvents(ctx),used=new Set();
  for(const seg of segments){
    const side=/인접 칸/.test(seg),main=/주 대상/.test(seg),at=side?(sideCoord||'인접 칸 좌표 없음'):main?mainCoord:mainCoord;
    const miss=/빗나감/.test(seg),noTarget=/대상 없음/.test(seg),arrow=seg.match(/([^|]+?)→([^\s]+)(?:\s+([^|]+))?/),chance=seg.match(/\((\d+(?:\.\d+)?)%\)/),damageMatch=seg.match(/(?:일반\s+|\s)(\d+)\s*피해|일반\s+(\d+)/);
    let line=`${side?'인접 대상':main?'주 대상':'대상'} ${at} · ${visible(seg)}`;
    if(chance)line+=` · 명중률 ${chance[1]}%`;
    if(miss)line+=' · 결과: 빗나감';
    else if(noTarget)line+=' · 결과: 대상 없음';
    else if(damageMatch){const d=Number(damageMatch[1]??damageMatch[2]);line+=` · 기록 피해 ${d}`;}
    if(arrow){const attacker=arrow[1].replace(/^(?:주 대상|인접 칸)\s*/,'').trim(),defender=arrow[2].trim();const idx=events.findIndex((e,i)=>!used.has(i)&&(!e.attacker||e.attacker===attacker)&&e.defender===defender);if(idx>=0){used.add(idx);const ev=events[idx];line+=` · HP ${ev.beforeHp} → ${ev.afterHp} (실제 감소 ${ev.appliedDamage})`;}}
    if((side||main)&&miss){const cell=side?ctx?.spellSplashCell:ctx?.targetCell;const units=snapUnits(cell);line+=units.length?` · 해당 칸의 대상: ${unitListText(units)} · 명중 실패로 개체별 피격 대상은 선택되지 않음`:' · 해당 칸에 공격 대상이 없었음';}
    else if((side||main)&&!arrow&&!noTarget){const cell=side?ctx?.spellSplashCell:ctx?.targetCell;line+=` · 해당 칸: ${unitListText(snapUnits(cell))}`;}
    details.push(line);
  }
  if(events.length){details.push('실제 피격 및 HP 변화');for(const ev of events){const at=Number.isInteger(ev.r)&&Number.isInteger(ev.c)?coord(ev.r,ev.c):'좌표 미기록';details.push(`${at} · ${visible(ev.attacker||'공격자')} → ${visible(ev.defender||'대상')} · HP ${Number(ev.beforeHp||0)} → ${Number(ev.afterHp||0)} · 실제 HP 감소 ${Math.max(0,Number(ev.appliedDamage||0))}${Number(ev.appliedDamage||0)===0?' (실제 감소 없음)':''}`);}}
  if(ctx){const recorded=events.reduce((s,e)=>s+Math.max(0,Number(e.appliedDamage||0)),0);const rawTotal=Number((raw.match(/(?:총 피해|피해 합계)\s*(\d+)/)||[])[1]||0);details.push(`로그상 피해 합계: ${rawTotal} · 실제 기록된 HP 감소 합계: ${recorded}`);}
  if(!segments.length)details.push(coordText(raw));
  return {summary,details};
}
function categoryOf(raw,meta){
  if(meta?.kind==='summon'||/\[AI 전술 소환\]|소환 완료|소환:|몬스터 소환/.test(raw))return '소환';
  if(meta?.kind==='destroy'||/길 파괴|전술 길 파괴|\[공성 파괴/.test(raw))return '지형 파괴';
  if(meta?.kind==='path'||/길 생성|길 확장|전술 확장|연속 길\s*\d*칸 생성|AI 적극 확장/.test(raw))return '지형 확장';
  if(/자원 교환/.test(raw))return '자원 교환';
  if(/자원 굴림|자원 획득|AI 자원 판단|생명 \+\d+.*개척력 \+\d+|소환력 \+\d+.*개척력 \+\d+/.test(raw))return '자원 획득';
  if(/자원 사용/.test(raw))return '자원 사용';
  if(/공격|피격|전투|영창|처치|쓰러졌|방어 공격|방어 사격|빗나감|피해|이동:|AI 위치 선정|본진/.test(raw))return '전투';
  return null;
}
function detailsCost(raw,meta){
  const out=[];
  if(meta?.kind==='path')out.push(`생성 위치: ${(meta.cells||[]).map(x=>coord(x.r,x.c)).join(' → ')} · 개척력 소모: ${meta.cost}`);
  if(meta?.kind==='destroy')out.push(`파괴 위치: ${(meta.cells||[]).map(x=>coord(x.r,x.c)).join(' → ')} · 개척력 소모: ${meta.cost} · 이후 내 턴 2회 동안 길 파괴 대기`);
  if(meta?.kind==='summon'){out.push(`소환력 소모: ${meta.cost} · 소환 방식: ${meta.method==='instant'?'기존 길 즉시 소환':meta.method==='mininet'?'간이 전개도':'정식 전개도'}`);if(meta.earthCost)out.push(`개척력 소모: ${meta.earthCost}`);if(meta.placement)out.push(`배치 위치: ${coord(meta.placement.r,meta.placement.c)}`);}
  const earth=raw.match(/개척력\s*(\d+)개\s*사용/);if(earth&&!out.some(x=>/개척력 소모/.test(x)))out.push(`개척력 소모: ${earth[1]}`);
  const stars=raw.match(/비용\s*[⭐✨]?\s*(\d+)/);if(stars&&!out.some(x=>/소환력 소모/.test(x)))out.push(`소환력 소모: ${stars[1]}`);
  return out;
}
let v119LogRound=1,v119LastLogOwner=null;
function appendLog(owner,category,summary,details=[],raw=''){
  const box=$('game-log');if(!box)return;
  if(window.dttRecordUI)window.dttRecordUI.turn(box);else if(owner===1||owner===2){
    if(v119LastLogOwner!==null&&owner!==v119LastLogOwner){if(v119LastLogOwner===2&&owner===1)v119LogRound++;const turn=document.createElement('div');turn.className='v119-turn-divider';turn.textContent=`━━━━━━━━ TURN ${v119LogRound} · P${owner} 차례 ━━━━━━━━`;box.appendChild(turn);}
    v119LastLogOwner=owner;
  }
  const row=document.createElement('div');row.className=`v119-log-row ${owner===1?'log-entry-p1':owner===2?'log-entry-p2':'log-entry-sys'}`;
  const catClass=category==='전투'?'v119-cat-combat':category==='소환'?'v119-cat-summon':category==='지형 확장'||category==='지형 파괴'?'v119-cat-terrain':category?.startsWith('자원')?'v119-cat-resource':'';
  row.innerHTML=`${category?`<span class="v119-cat ${catClass}">[${escapeHtml(category)}]</span>`:''}${owner===1||owner===2?`<span class="v119-player">[P${owner}]</span>`:''}<span class="v119-summary">${escapeHtml(visible(summary))}</span>`;
  if(details?.length){const det=document.createElement('details');det.className='v119-details';const s=document.createElement('summary');s.textContent='자세히';const body=document.createElement('div');body.className='v119-details-body';body.innerHTML=details.map(x=>`<div>${escapeHtml(visible(coordText(x)))}</div>`).join('');det.append(s,body);row.appendChild(det);}
  box.appendChild(row);
}
function tidyLog(msg,type='sys'){
  let raw=String(msg??'').trim();if(!raw)return;
  // Suppress internals; keep executed outcomes and genuine recovery notices.
  if(/^---\s*P[12] 차례\s*---$/.test(raw)||/^\[P[12]\]\s*전투 페이즈 시작$/.test(raw)||/^전투 페이즈 시작$/.test(raw))return;
  if(/^AI가 .*?(검토|비교|평가)합니다|^AI가 별·소환 조합|^AI가 소환 가능성|^\[AI 판단\]|^\[상급 AI\]|^\[AI 화력 집중\]|^\[AI 규칙 확인\]/.test(raw))return;
  const explicit=raw.match(/^\[(P[12]|SYS)\]\s*/);const explicitOwner=explicit?.[1]==='P1'?1:explicit?.[1]==='P2'?2:0;raw=raw.replace(/^(?:\[(?:P[12]|SYS)\]\s*)+/,'').trim();
  const owner=explicitOwner||(Number(type)===1||Number(type)===2?Number(type):0);
  const original=raw;
  let meta=window.__v119ActionMeta||null;
  if(meta&&/AI 전술 소환|AI 적극 확장|AI 전술 확장|AI 전술 길 파괴|길 생성|길 파괴|연속 길/.test(raw)){window.__v119ActionMeta=null;}
  // Duplicate base-fire calls are not attacks: show explicitly that this call caused no new shot or HP change.
  const already=raw.match(/P([12]) 본진은 이번 전투 턴의 방어 공격을 이미 사용했습니다/);
  if(already){appendLog(Number(already[1]),'전투',`본진 방어 사격은 이미 사용되어 추가 공격을 하지 않았습니다.`,['이번 요청에서는 새 탄환을 발사하지 않았습니다.','추가 명중 판정과 추가 HP 변화는 없습니다.','이전 방어 사격의 결과는 별도의 전투 기록에 표시됩니다.'],raw);return;}
  if(/^\[AI 안전 복구\]|^\[AI 자동 복구\]/.test(raw)){appendLog(owner,'시스템','AI 진행이 지연되어 안전 복구 절차를 실행했습니다.',[coordText(raw)],raw);return;}
  if(/^\[AI 대기\]/.test(raw)||/^\[AI 자원 판단\].*검토/.test(raw))return;
  if(/^\[AI 적극 확장\]|^\[AI 전술 확장\]/.test(raw)&&meta?.kind==='path'){
    appendLog(owner,'지형 확장',`${meta.cells.map(x=>coord(x.r,x.c)).join('·')}에 길을 만들었습니다.`,detailsCost(raw,meta),raw);return;
  }
  if(/^\[AI 전술 길 파괴\]|^\[길 파괴\]/.test(raw)&&meta?.kind==='destroy'){
    appendLog(owner,'지형 파괴',`${meta.cells.map(x=>coord(x.r,x.c)).join('·')}의 길을 파괴했습니다.`,detailsCost(raw,meta),raw);return;
  }
  if(/^\[AI 전술 소환\]/.test(raw)&&meta?.kind==='summon'){
    appendLog(owner,'소환',`Lv.${meta.monster?.level||'?'} ${meta.monster?.name||'몬스터'} ${meta.count}마리를 ${meta.placement?coord(meta.placement.r,meta.placement.c):'배치 위치'}에 소환했습니다.`,detailsCost(raw,meta),raw);return;
  }
  if((getCombatContext()&&/⚔️ 공격:|🟠 아군 공격|럭키스트라이크|빗나감/.test(raw))||/영창\/무리 공격|영창\/스웜 공격|스웜 분산 공격|스웜 단일 대상 공격|무리 분산 공격|무리 단일 대상 공격|아군 공격/.test(raw)){
    const r=buildAttackLog(raw,owner);appendLog(owner,'전투',r.summary,r.details,raw);return;
  }
  // Actual base-volley records include the intended cell and shot number.
  const baseMeta=window.__v119BaseVolleyMeta||null;
  if(/본진 방어 공격 시작/.test(raw)){
    const pos=raw.match(/\((\d+)\s*,\s*(\d+)\)/),target=pos?coord(Number(pos[1]),Number(pos[2])):baseMeta?coord(baseMeta.r,baseMeta.c):'표적 칸';
    appendLog(owner,'전투',`본진 방어 사격을 시작했습니다 · 대상 ${target}`,['방어 사격은 최대 2회이며 방어력을 무시한 피해 1을 줍니다.','표적 위치는 위 좌표로 고정됩니다.'],raw);return;
  }
  const shot=raw.match(/본진 공격\s*(\d+)\/(\d+):\s*(.+?)에게\s*방어 무시 피해\s*1\s*\((\d+)\/(\d+)\s*HP\)/);
  if(shot){appendLog(owner,'전투',`본진 방어 사격 ${shot[1]}/${shot[2]} · ${shot[3]}에게 피해 1 · HP ${shot[4]}/${shot[5]}`,baseMeta?[`대상 위치: ${coord(baseMeta.r,baseMeta.c)}`,'방어 무시 피해 1이 적용되었습니다.']:['방어 무시 피해 1이 적용되었습니다.'],raw);return;}
  if(/🎯 본진 공격 빗나감|🚨 본진 피격/.test(raw)){
    const ctx=getCombatContext();const hp1=Number(gamePlayerObject(1)?.hp||0),hp2=Number(gamePlayerObject(2)?.hp||0);const summary=/빗나감/.test(raw)?'본진을 향한 공격이 빗나갔습니다.':'본진이 공격을 받아 체력이 감소했습니다.';
    appendLog(owner,'전투',summary,[ctx?`공격 위치 ${coord(ctx.sr,ctx.sc)} · 본진 위치 ${coord(ctx.tr,ctx.tc)}`:'공격 좌표를 별도로 기록하지 않은 사건입니다.',`현재 본진 체력: P1 ${hp1}/3 · P2 ${hp2}/3`,coordText(raw)],raw);return;
  }
  if(meta?.kind==='move'||/^\[AI 위치 선정\]|^👟 이동:|^이동:/.test(raw)){
    if(meta?.kind==='move'){appendLog(owner,'전투',`${meta.names.join('·')||'유닛'} ${meta.count>1?'무리 ':''}${coord(meta.from.r,meta.from.c)}에서 ${coord(meta.to.r,meta.to.c)}로 이동했습니다.`,[`이동 거리: ${meta.distance}칸`,`이동 개체 수: ${meta.count}`],raw);return;}
    const coords=[...raw.matchAll(/\((\d+)\s*,\s*(\d+)\)/g)].map(m=>coord(Number(m[1]),Number(m[2])));let summary=coordText(raw.replace(/^\[AI 위치 선정\]\s*/,'').replace(/^👟 이동:\s*/,''));if(coords.length>=2)summary=`${coords[0]}에서 ${coords[1]}로 이동했습니다.`;
    appendLog(owner,'전투',summary,[coordText(raw)],raw);return;
  }
  if(meta?.kind==='path'){
    appendLog(owner,'지형 확장',`${meta.cells.map(x=>coord(x.r,x.c)).join('·')}에 길을 만들었습니다.`,detailsCost(raw,meta),raw);return;
  }
  if(meta?.kind==='destroy'){
    appendLog(owner,'지형 파괴',`${meta.cells.map(x=>coord(x.r,x.c)).join('·')}의 길을 파괴했습니다.`,detailsCost(raw,meta),raw);return;
  }
  if(meta?.kind==='summon'&&/소환/.test(raw)){
    appendLog(owner,'소환',`Lv.${meta.monster?.level||'?'} ${meta.monster?.name||'몬스터'} ${meta.count}마리를 소환했습니다.`,detailsCost(raw,meta),raw);return;
  }
  if(/자원 사용/.test(raw)){
    const summary=raw.replace(/^\[자원 사용\]\s*/,'').replace(/\s*[·,]\s*(?:소환력|생명|개척력)\s*[-+]?\d+.*$/,'').trim()||'자원을 사용했습니다.';
    appendLog(owner,'자원 사용',summary,[coordText(raw)],raw);return;
  }
  if(/자원 교환/.test(raw)){
    let summary=raw.replace(/^\[자원 교환\]\s*/,'');summary=summary.replace(/개척력\s*(\d+)\s*(?:개)?\s*→\s*(?:생명|소환력)\s*(\d+)/,'개척력 $1개를 소모해 소환력 $2개를 얻었습니다.').replace(/(?:생명|소환력)\s*(\d+)\s*→\s*개척력\s*(\d+)/,'소환력 $1개를 소모해 개척력 $2개를 얻었습니다.');appendLog(owner,'자원 교환',summary,[coordText(raw)],raw);return;
  }
  if(/자원 굴림|AI 자원 판단|자원 획득/.test(raw)){
    const nums=raw.match(/(?:생명|소환력)\s*(\d+)\s*[,·]\s*개척력\s*(\d+)/)||raw.match(/생명\s*\+(\d+).*?개척력\s*\+(\d+)/);
    let summary=nums?`소환력 +${nums[1]} · 개척력 +${nums[2]}`:raw.replace(/^\[(?:자원 굴림|AI 자원 판단|자원 획득)\]\s*/,'');
    const det=[];const lifeHold=raw.match(/보유 (?:생명|소환력)\s*([^·)]+)/),earthHold=raw.match(/개척력\s*([^)]*\/8)/);if(lifeHold)det.push(`소환력 보유: ${lifeHold[1].trim()}`);if(earthHold)det.push(`개척력 보유: ${earthHold[1].trim()}`);det.push(coordText(raw));appendLog(owner,'자원 획득',summary,det,raw);return;
  }
  if(/\[공성 파괴 성공\]|\[공성 파괴 실패\]/.test(raw)){
    const ok=/성공/.test(raw);appendLog(owner,'지형 파괴',ok?'공성 공격으로 길을 파괴했습니다.':'공성 공격이 빗나가 길이 남았습니다.',[coordText(raw),'공성 공격 결과: '+(ok?'성공':'실패')],raw);return;
  }
  if(/소환/.test(raw)&&!/^\[AI 판단\]/.test(raw)){
    let summary=coordText(raw.replace(/^\[(?:소환|AI 전술 소환)\]\s*/,''));summary=summary.replace(/\s*[·•]\s*(?:비용|개척력)\s*.*$/,'');appendLog(owner,'소환',summary,detailsCost(raw,meta).concat([coordText(raw)]),raw);return;
  }
  if(/길 생성|길 확장|지형 확장|AI 적극 확장/.test(raw)){
    let summary=coordText(raw.replace(/^\[(?:길 생성|지형 확장|AI 전술 확장|AI 적극 확장)\]\s*/,''));summary=summary.replace(/\s*[·•]\s*개척력\s*\d+개\s*사용.*$/,'').replace(/연속 길\s*\d+칸 생성/,'길을 확장했습니다.');appendLog(owner,'지형 확장',summary,detailsCost(raw,meta).concat([coordText(raw)]),raw);return;
  }
  if(/길 파괴/.test(raw)){
    let summary=coordText(raw.replace(/^\[(?:길 파괴|지형 파괴|AI 전술 길 파괴)\]\s*/,''));summary=summary.replace(/\s*[·•]\s*개척력\s*\d+개\s*사용.*$/,'');appendLog(owner,'지형 파괴',summary,detailsCost(raw,meta).concat([coordText(raw)]),raw);return;
  }
  if(/🎲|전투 단계|방어 공격|공격|피해|명중|빗나감|쓰러졌|처치|독으로/.test(raw)){
    appendLog(owner,'전투',coordText(visible(raw.replace(/^\[(?:전투)\]\s*/,''))),[coordText(raw)],raw);return;
  }
  const cat=categoryOf(raw,meta);appendLog(owner,cat,coordText(visible(raw)),[],raw);
}
window.logMessage=tidyLog;try{logMessage=tidyLog;}catch(_){}
// Add the selected board coordinate to each native base volley record while it is executing.
const oldBaseVolley=window.v200FireBaseVolley;
if(typeof oldBaseVolley==='function')window.v200FireBaseVolley=function(player,r,c){const old=window.__v119BaseVolleyMeta;window.__v119BaseVolleyMeta={player:Number(player),r:Number(r),c:Number(c)};try{return oldBaseVolley.apply(this,arguments);}finally{setTimeout(()=>{window.__v119BaseVolleyMeta=old||null;},0);}};


// The base-volley object in the legacy code is rebound when a new game starts,
// leaving window.v200BaseVolleyUsed pointing at a stale object. Track it by turn token instead.
function baseTurnKey(player){return `${Number(player)}:${Number(window.v215State?.rollToken||0)}`;}
function baseVolleyAlreadyUsed(player){
  const rec=window.__v119BaseVolleyState?.[Number(player)];
  return !!rec&&rec.key===baseTurnKey(player)&&rec.used===true;
}
function markBaseVolleyUsed(player){
  const p=Number(player)===2?2:1;
  window.__v119BaseVolleyState=window.__v119BaseVolleyState||{};
  window.__v119BaseVolleyState[p]={key:baseTurnKey(p),used:true};
}
const latestBaseVolley=window.v200FireBaseVolley;
if(typeof latestBaseVolley==='function')window.v200FireBaseVolley=function(player,r,c){
  const old=window.__v119BaseVolleyMeta;
  window.__v119BaseVolleyMeta={player:Number(player),r:Number(r),c:Number(c)};
  let result=false;
  try{result=latestBaseVolley.apply(this,arguments);if(result===true)markBaseVolleyUsed(player);return result;}
  finally{setTimeout(()=>{window.__v119BaseVolleyMeta=old||null;},0);}
};

// Keep candidate exploration bounded even when the board is almost full.
// (The stable candidate scorer is deliberately not used for each terrain tile.)
const originalShowStage=window.v215ShowStage;
if(typeof originalShowStage==='function')window.v215ShowStage=function(stage){
  const out=originalShowStage.apply(this,arguments);
  if(stage==='roll')window.__v119BaseVolleyState={};
  return out;
};
const originalStartGame=window.startGame;
if(typeof originalStartGame==='function')window.startGame=function(){
  window.__v119BaseVolleyState={};window.__v119AiDiagnostics={};window.__v119ActionMeta=null;v119LogRound=1;v119LastLogOwner=null;
  return originalStartGame.apply(this,arguments);
};

// v1.10.35: bounded exchange policy. Do not call the v1.10.34 full-candidate scorer
// from the exchange phase: it re-ran recursive terrain exploration several times and could
// stall the UI. Compare only summon candidates before/after the trade.
chooseAIExchange=function(){
  const who=gameCurrentPlayer(),p=gamePlayerObject(who),st=window.v215State;
  if(!p||st?.stage!=='exchange'||st.exchangeUsed)return null;
  const stars0=Math.max(0,Number(p.stars||0)),earth0=Math.max(0,Number(p.earth||0));
  const available0=availableStarsFor(p);
  if(earth0<4||available0>=8||stars0>=8)return null;
  let before=[];
  try{before=buildSummonCandidates(who)||[];}catch(_){before=[];}
  const beforeTop=before.filter(x=>x&&Number.isFinite(Number(x.score))).sort((a,b)=>Number(b.score||0)-Number(a.score||0))[0]||null;
  const oldStars=p.stars,oldEarth=p.earth;
  let after=[];
  try{
    p.stars=Math.min(8,stars0+1);
    // Evaluate the real exchange cost, including whether a summon net is still affordable afterward.
    p.earth=earth0-4;
    after=buildSummonCandidates(who)||[];
  }catch(_){after=[];}
  finally{p.stars=oldStars;p.earth=oldEarth;}
  const afterTop=after.filter(x=>x&&Number.isFinite(Number(x.score))).sort((a,b)=>Number(b.score||0)-Number(a.score||0))[0]||null;
  if(!afterTop||afterTop.type!=='summon')return null;
  const profile=String(window.__v130AIProfileName||'balanced');
  const beforeLevel=Number(beforeTop?.monster?.level||0),afterLevel=Number(afterTop.monster?.level||0);
  const betterScore=Number(afterTop.score||0)>=Number(beforeTop?.score||0)+(profile==='swarm'?7:6);
  const unlocksHigh=afterLevel>= (profile==='elite'?5:4) && afterLevel>beforeLevel;
  const unlocksSwarm=profile==='swarm'&&Number(afterTop.count||1)>=3&&Number(afterTop.count||1)>Number(beforeTop?.count||0);
  if(betterScore||unlocksHigh||unlocksSwarm)return 'earth-life';
  // Reverse conversion remains deliberately disabled by default: stars are the main combat
  // resource and path search here used to cause repeated recursive work. Revisit after telemetry.
  return null;
};

// Capture user-initiated terrain selections before the game's own synchronous log call.
function selectedCoords(className){
  return [...document.querySelectorAll(`#game-grid .cell.${className}`)].map(el=>({r:Number(el.dataset.r),c:Number(el.dataset.c)})).filter(x=>Number.isInteger(x.r)&&Number.isInteger(x.c)).sort((a,b)=>a.r-b.r||a.c-b.c);
}
const originalConfirmBuild=window.v1109ConfirmBuild;
if(typeof originalConfirmBuild==='function')window.v1109ConfirmBuild=function(){
  const cells=selectedCoords('v1109-build-selected'),who=gameCurrentPlayer(),cost=BUILD_COST[cells.length];
  const meta=cells.length&&cost?{kind:'path',player:who,cells,cost}:null,old=window.__v119ActionMeta;
  if(meta)window.__v119ActionMeta=meta;
  try{return originalConfirmBuild.apply(this,arguments);}
  finally{setTimeout(()=>{if(meta&&window.__v119ActionMeta===meta)window.__v119ActionMeta=old||null;},0);}
};
try{v1109ConfirmBuild=window.v1109ConfirmBuild;}catch(_){}
const originalConfirmDestroy=window.confirmDestroySelection;
if(typeof originalConfirmDestroy==='function')window.confirmDestroySelection=function(){
  const cells=selectedCoords('v1109-destroy-selected'),who=gameCurrentPlayer(),cost=DESTROY_COST[cells.length];
  const meta=cells.length&&cost?{kind:'destroy',player:who,cells,cost}:null,old=window.__v119ActionMeta;
  if(meta)window.__v119ActionMeta=meta;
  try{return originalConfirmDestroy.apply(this,arguments);}
  finally{setTimeout(()=>{if(meta&&window.__v119ActionMeta===meta)window.__v119ActionMeta=old||null;},0);}
};
try{confirmDestroySelection=window.confirmDestroySelection;}catch(_){}
const originalCellClick=window.onCellClick;
if(typeof originalCellClick==='function')window.onCellClick=function(r,c){
  const ph=gamePhase();
  if(['instant_summon_select','place_path_select','mininet_summon_select'].includes(ph)){
    let pending=null;try{pending=typeof pendingSummonData!=='undefined'?pendingSummonData:null;}catch(_){}
    const charge=window.__v1110PendingCharge||null;
    const monsterName=String(charge?.name||pending?.monster?.name||'');
    const monster=gameMonsters().find(m=>m.name===monsterName)||pending?.monster||null;
    const count=Number(charge?.count||pending?.count||1);
    const method=ph==='instant_summon_select'?'instant':ph==='mininet_summon_select'?'mininet':'net';
    const earthCost=Number(window.v215State?.pendingSummonEarth||(method==='mininet'?4:method==='net'?5:0));
    const meta=monster?{kind:'summon',player:gameCurrentPlayer(),monster,count,method,placement:{r:Number(r),c:Number(c)},cost:Number(window.calculateSummonCost?.(monster,count)||0),earthCost}:null;
    const old=window.__v119ActionMeta;if(meta)window.__v119ActionMeta=meta;
    try{return originalCellClick.apply(this,arguments);}
    finally{setTimeout(()=>{if(meta&&window.__v119ActionMeta===meta)window.__v119ActionMeta=old||null;},0);}
  }
  return originalCellClick.apply(this,arguments);
};
try{onCellClick=window.onCellClick;}catch(_){}

// Actual HP-change events are augmented with their live board coordinate while damage is applied.
// This avoids guessing a target coordinate later from repeated monster names in a text log.
function findCellPosition(cell){
  const b=gameBoard();for(let r=0;r<b.length;r++)for(let c=0;c<(b[r]||[]).length;c++)if(b[r][c]===cell)return {r,c};
  return null;
}
const oldApplyDamageForCoords=window.v195ApplyDamageToUnit;
if(typeof oldApplyDamageForCoords==='function')window.v195ApplyDamageToUnit=function(cell,defender,damage,attacker,player,detailList,tag=''){
  const before=Number(defender?.hp||0),pos=findCellPosition(cell),ctx=window.__v113CombatContext;
  const result=oldApplyDamageForCoords.apply(this,arguments);
  const after=Number(defender?.hp||0),events=ctx?.damageEvents;
  if(Array.isArray(events)&&events.length){
    const ev=events[events.length-1];
    if(ev&&String(ev.defender||'')===String(defender?.name||'')){
      if(pos){ev.r=pos.r;ev.c=pos.c;}
      ev.beforeHp=Number(ev.beforeHp??before);ev.afterHp=Number(ev.afterHp??after);ev.appliedDamage=Math.max(0,Number(ev.appliedDamage??(before-after)));
      ev.owner=Number(defender?.owner);ev.tag=String(ev.tag||tag||'');
    }
  }
  return result;
};

// Phase instructions replace the vague all-purpose "액션 페이즈" label.
function refreshPhaseBanner(){
  const text=$('turn-banner-text');if(!text)return;
  const stage=String(window.v215State?.stage||'spend'),who=gameCurrentPlayer();
  const phases={
    roll:['① 자원 획득 페이즈','자원 주사위를 굴려 소환력과 개척력을 얻으세요.'],
    exchange:['② 자원 교환 페이즈','필요하면 소환력 2개 → 개척력 1개 또는 개척력 4개 → 소환력 1개로 교환하세요. 교환 없이 넘어가도 됩니다.'],
    spend:['③ 자원 사용 페이즈','소환, 전개도 배치, 길 생성·파괴 중 필요한 행동을 선택하세요.'],
    combat:['④ 전투 페이즈','몬스터를 이동·공격하고, 가능한 본진 방어 사격을 확인한 뒤 전투를 종료하세요.']
  };
  const pair=phases[stage]||phases.spend;
  let sel='';const ph=gamePhase();
  if(['instant_summon_select','place_path_select','mininet_summon_select','net_path_only_select'].includes(ph))sel=' · 전개도 배치 위치 선택 중';
  else if(ph==='single_path_select')sel=' · 길 생성 위치 선택 중';
  else if(ph==='destroy_path')sel=' · 파괴할 길 선택 중';
  text.innerHTML=`⚔️ <b>플레이어 ${who} (P${who}) 차례</b><span class="v119-phase-title">${pair[0]}${sel}</span><span class="v119-phase-note">${pair[1]}</span>`;
  const label=$('v215-stage-label');if(label)label.textContent=pair[0];
  const banner=$('turn-banner');if(banner)banner.setAttribute('aria-live','polite');
}
const originalHud=typeof updateHUD==='function'?updateHUD:window.updateHUD;
if(typeof originalHud==='function'){
  const updatedHud=function(){const out=originalHud.apply(this,arguments);refreshPhaseBanner();return out;};
  try{updateHUD=updatedHud;}catch(_){}window.updateHUD=updatedHud;
}
const originalUpdateUI=window.v215UpdateUI;
if(typeof originalUpdateUI==='function')window.v215UpdateUI=function(){const out=originalUpdateUI.apply(this,arguments);refreshPhaseBanner();return out;};
const phaseStyle=document.createElement('style');phaseStyle.id='v119-phase-style';phaseStyle.textContent=`#turn-banner-text{display:block;line-height:1.35}#turn-banner-text .v119-phase-title{display:block;margin-top:2px;color:#dbeafe;font-size:13px}#turn-banner-text .v119-phase-note{display:block;margin-top:3px;color:#bfdbfe;font-size:11px;font-weight:600;line-height:1.35}@media(max-width:900px){#turn-banner-text .v119-phase-note{font-size:10px;max-width:100%}}`;
document.head.appendChild(phaseStyle);

// Current rules shown to players must match the code, while old release notes remain historical.
const previousOpenRulebook=window.openRulebook;
if(typeof previousOpenRulebook==='function')window.openRulebook=function(){
  const result=previousOpenRulebook.apply(this,arguments);
  setTimeout(()=>{
    const body=$('rulebook-content');if(!body)return;
    ['v1109-current-rules','v114-current-rules','v115-current-rules','v116-current-rules','v117-current-rules','v119-current-rules'].forEach(id=>$(id)?.remove());
    const sec=document.createElement('section');sec.id='v119-current-rules';
    sec.innerHTML='<hr><h3 style="color:#fde68a">현재 규칙 · v1.10.20</h3><p>• 보드 좌표는 A1~H10입니다. 시작 길은 P2의 D2·E2, P1의 D9·E9에 각 2칸씩 있습니다.</p><p>• 간이 전개도는 4칸/개척력 4개, 정식 전개도는 6칸/개척력 5개입니다. 전개도에 사용하는 칸은 모두 빈칸이어야 하며 기존 아군 길을 재사용할 수 없습니다.</p><p>• 길 생성은 1~4칸에 개척력 1/3/5/8, 길 파괴는 1~5칸에 개척력 1/3/4/6/8이 필요합니다. 한 턴에 길 생성과 파괴를 함께 할 수 없습니다. 길 파괴 대기는 유지됩니다.</p><p>• 자원 교환은 한 턴에 한 번, 한 방향만 가능합니다. 소환력 2개 → 개척력 1개 또는 개척력 4개 → 소환력 1개입니다.</p><p>• 방식 계산용 소환 비용 1~2는 기존 길 즉시 소환, 3~5는 기존 길 또는 간이 전개도, 6~7은 간이 또는 정식 전개도, 8 이상은 정식 전개도입니다. 2마리 이상 무리 소환은 방식 계산에서 실제 소환력 비용보다 1 낮은 구간을 적용하되 실제 소비량은 그대로입니다. 저레벨 소환은 전장 생존 한도와 레벨별 충전량도 확인합니다.</p><p>• 장거리 공격의 기본 명중률은 75%입니다. 사거리 1 공격과 이동하지 않은 상태의 인접 공격은 기존 100% 조건을 유지합니다. 영창은 각 대상 칸에서 해당 거리의 명중률에 75% 계수를 적용하며, 주 대상과 인접 대상 칸은 독립적으로 판정합니다.</p><p>• 몬스터 예산 점수 = HP + ATK + 방어 비용 + 이동 비용 + 사거리 비용입니다. 방어 비용은 Lv.1~5에서 DEF×1.5, Lv.6 이상에서 max(0, DEF−1)×1.5입니다. 이동 비용은 (MOV−1)×이동 가중치(Lv.1~2 ×1, Lv.3 ×1.5, Lv.4 이상 ×2)입니다. 일반 유닛 사거리 비용은 기본 RNG 가중치(Lv.1~3 ×1, Lv.4~5 ×1.5, Lv.6 이상 ×2)에 RNG 3부터 +1, RNG 4부터 추가 +2를 더합니다. 영창 몬스터는 사거리 3까지 할증이 없고 사거리 4에서만 +1을 더하며, 절약된 점수는 공격력이 아닌 HP에 반영합니다.</p><p>• 본진 방어 사격은 소유자의 전투 턴에 한 번, 선택한 바로 앞 적 칸에 방어 무시 피해 1을 최대 두 번 적용합니다. 사용 후 다시 요청해도 추가 발사·피해는 발생하지 않습니다.</p><p>• AI는 합법적인 소환을 지형 채우기보다 우선 검토합니다. 길 확장은 상대 본진 방향의 전진·접근로·교전 가능성이 있을 때만 후보가 되며, 길 파괴는 적 진격 차단 또는 고립을 만들 때만 후보가 됩니다. 자원 판단 실패 시 보유 자원을 임의로 차감하지 않고 자동 안전 복구합니다.</p>';
    body.appendChild(sec);
  },0);return result;
};

// Stamp the actual shipped version after all legacy version-writing snippets have executed.
document.title='브린홀트의 유희 · v'+VERSION+' OPERATOR';
const versionBadge=document.querySelector('.version');if(versionBadge)versionBadge.textContent='ver. '+VERSION+' OPERATOR';
const changelog=$('changelog-box');
if(changelog&&!$('v119-changelog-entry')){
  const entry=document.createElement('div');entry.id='v119-changelog-entry';entry.style.cssText='padding:8px 0 12px;border-bottom:1px solid #334155';
  entry.innerHTML='<b>ver. 1.10.19 · AI 전술 선택·전투 로그·단계 안내 개선</b><br>• AI는 합법적인 소환과 할인 효율을 우선 검토하며, 저레벨 충전량/생존 한도를 후보 생성 단계부터 적용합니다. 확장은 본진 방향 전진·접근로·교전 목적이 있을 때만 선택하고, 고립/차단 효과가 없는 지형 파괴는 후보에서 제외합니다.<br>• AI의 길 생성/파괴/소환 비용 및 좌표는 접을 수 있는 ‘자세히’에 보존하고, 기본 로그는 행동 결과 중심으로 정리했습니다. 내부 AI 자기평가/전략 점수는 표시하지 않습니다.<br>• ‘스웜’의 플레이어 표시를 ‘무리’로 통일했습니다. 본진 방어 사격의 실제 표적 좌표와 타격 결과를 표시하며, 이미 사용한 경우에는 추가 공격이 없음을 명확히 기록합니다.<br>• 공격 상세에 주 대상·인접 대상 좌표, 대상 개체, 실제 HP 변화와 빗나감 여부를 추가했습니다. 사거리 스탯 비용은 3칸부터 단계별 할증을 적용하고, 원거리 기본 명중률은 75%로 복구했습니다.<br>• 턴 안내판을 자원 획득 → 자원 교환 → 자원 사용 → 전투의 4단계로 바꾸고, AI 전투 탐색의 후보/시간 상한과 기존 이동 실행기를 적용했습니다.';
  changelog.insertBefore(entry,changelog.firstChild);
}

// One guarded observer updates visible copy only. Script/style nodes are deliberately ignored.
function correctRangeRuleCopy(root){
  if(!root||v119IsCodeNode(root))return;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode(node){return v119IsCodeNode(node)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT;}});
  while(w.nextNode()){
    const n=w.currentNode,old=String(n.nodeValue||'');
    if(old.includes('기본 사거리가 2 이상')&&old.includes('75%')){
      const next=old.replace(/명중률\s*75%/g,'명중률 75%');
      if(next!==old)n.nodeValue=next;
    }
  }
}
replaceVisibleTerms(document.body);
correctRangeRuleCopy(document.body);
const existingObserver=window.__v119TermObserver;
if(existingObserver)existingObserver.disconnect();
window.__v119TermObserver=new MutationObserver(records=>{
  for(const rec of records){
    if(rec.type==='characterData'){
      if(v119IsCodeNode(rec.target))continue;
      const old=String(rec.target.nodeValue||'');let next=old;
      if(next.includes('스웜'))next=next.replace(/스웜/g,'무리');
      if(next.includes('기본 사거리가 2 이상')&&next.includes('75%'))next=next.replace(/명중률\s*75%/g,'명중률 75%');
      if(next!==old)rec.target.nodeValue=next;
    }else if(rec.type==='attributes'){
      const el=rec.target;if(v119IsCodeNode(el))continue;
      const value=el.getAttribute(rec.attributeName);if(value&&value.includes('스웜')){const next=value.replace(/스웜/g,'무리');if(next!==value)el.setAttribute(rec.attributeName,next);}
    }else for(const node of rec.addedNodes){
      if(node.nodeType===Node.TEXT_NODE){
        if(v119IsCodeNode(node))continue;
        const old=String(node.nodeValue||'');let next=old;
        if(next.includes('스웜'))next=next.replace(/스웜/g,'무리');
        if(next.includes('기본 사거리가 2 이상')&&next.includes('75%'))next=next.replace(/명중률\s*75%/g,'명중률 75%');
        if(next!==old)node.nodeValue=next;
      }else if(node.nodeType===Node.ELEMENT_NODE&&!v119IsCodeNode(node)){replaceVisibleTerms(node);correctRangeRuleCopy(node);}
    }
  }
});
if(document.body)window.__v119TermObserver.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['title','aria-label','alt']});
setTimeout(refreshPhaseBanner,0);
// Export the same bounded candidate builders to the isolated operator AI laboratory.
// The ordinary player-facing AI keeps using the same closure-scoped functions and scoring.
window.__operatorAiLabCandidateAPI={buildSummonCandidates,pathCandidates,destroyCandidates,getOwnConnected};
window.buildSummonCandidates=buildSummonCandidates;
window.pathCandidates=pathCandidates;
window.destroyCandidates=destroyCandidates;
})();

