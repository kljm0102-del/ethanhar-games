
(function(){
'use strict';
if(window.__v171AILevel9Installed)return;
window.__v171AILevel9Installed=true;
const VERSION='1.10.71';
const COMMON_PROFILES=['swarm','balanced','elite','counter'];
function profileFromRoll(raw){
  const r=Math.max(0,Math.min(0.999999999,Number(raw)||0));
  const q=r;
  return q<0.25?'swarm':q<0.50?'balanced':q<0.75?'elite':'counter';
}
function pickProfile(){return profileFromRoll(Math.random());}
function profileForPlayer(player,preparation=false){
  if(window.__dttNineMode)return preparation?window.__dttNineMode.effective(Number(player)):window.__dttNineMode.base(Number(player));
  if(window.__operatorAiLabActive&&window.__v171AILabProfiles?.[Number(player)])return window.__v171AILabProfiles[Number(player)];
  return String(window.__v130AIProfileName||'balanced');
}
function getBoard(){try{return typeof window.gameBoard==='function'?window.gameBoard():(typeof board!=='undefined'?board:(window.board||[]));}catch(_){return window.board||[];}}
// Work e3: normal play keeps p1/p2 in lexical bindings; QA may supply its own reader.
function getPlayer(player){try{return typeof window.gamePlayerObject==='function'?window.gamePlayerObject(Number(player)):(Number(player)===1?(typeof p1!=='undefined'?p1:window.p1):(typeof p2!=='undefined'?p2:window.p2));}catch(_){return Number(player)===1?window.p1:window.p2;}}
function getRoster(){try{return typeof MONSTER_TYPES!=='undefined'?MONSTER_TYPES:(window.MONSTER_TYPES||[]);}catch(_){return window.MONSTER_TYPES||[];}}
function unitPower(player){let score=0;for(const row of getBoard())for(const cell of row||[])for(const u of cell?.units||[])if(Number(u.owner)===Number(player)&&Number(u.hp||0)>0)score+=Math.max(1,Number(u.level)||1)*1.8+Math.max(0,Number(u.atk)||0)*0.8+Math.max(0,Number(u.def)||0)*0.7+Math.max(0,Number(u.hp)||0)*0.22;return score;}
function opponentBaseHp(player){const p=getPlayer(Number(player)===1?2:1);return Math.max(0,Number(p?.hp)||0);}
function baseContext(player){
  const p=getPlayer(player),b=getBoard(),baseRow=Number(player)===1?9:0,opponent=Number(player)===1?2:1;
  const enemies=[];
  for(let r=0;r<b.length;r++)for(let c=0;c<(b[r]||[]).length;c++)for(const u of (b[r][c]?.units||[]))if(Number(u.owner)===opponent&&Number(u.hp||0)>0)enemies.push({r,c,u});
  const warning=enemies.filter(e=>Math.abs(e.r-baseRow)<=3);
  const imminent=enemies.filter(e=>Math.abs(e.r-baseRow)<=1&&Math.min(Math.abs(e.c-3),Math.abs(e.c-4))<=1);
  const ownPower=unitPower(player),enemyPower=unitPower(opponent);
  return {p,b,baseRow,opponent,enemies,warning,imminent,ownPower,enemyPower,advantage:ownPower-enemyPower,enemyBaseHp:opponentBaseHp(player)};
}
// v125: read-only tactical preferences shared by the live resource and combat paths.
// Bounded heuristics; campaign memory changes only at real combat entry, is not saved or logged.
function v125Power(u){return Math.max(1,Number(u.level)||1)*1.8+Math.max(0,Number(u.atk)||0)*.8+Math.max(0,Number(u.def)||0)*.7+Math.max(0,Number(u.hp)||0)*.22;}
function v125Distance(a,b){return Math.abs(a.r-b.r)+Math.abs(a.c-b.c);}
// Per-live-board, per-player attack commitment. Queries do not create or update entries.
let v126Campaigns=new WeakMap();
function v126EffectivePower(u){
  const hp=Math.max(0,Number(u.hp)||0),max=Math.max(hp,Number(u.maxHp)||hp||1);
  return hp>0?v125Power(u)*(.35+.65*Math.min(1,hp/max)):0;
}
function v126SupportTurns(ctx,item,target){
  const speed=Math.max(0,Number(item.u.move)||0),wait=item.u.isSummonTurn&&!window.v140IsAmbushUnit?.(item.u)?1:0;
  const reach=Math.max(2,Number(item.u.range)||1),limit=Math.max(0,2-wait)*speed;
  const queue=[{r:item.r,c:item.c,d:0}],seen=new Set([`${item.r},${item.c}`]);
  for(let i=0;i<queue.length;i++){
    const at=queue[i];if(v125Distance(at,target)<=reach)return wait+(at.d?Math.ceil(at.d/Math.max(1,speed)):0);
    if(!speed||at.d>=limit)continue;
    for(const d of [{r:1,c:0},{r:-1,c:0},{r:0,c:1},{r:0,c:-1}]){
      const r=at.r+d.r,c=at.c+d.c,key=`${r},${c}`,cell=ctx.b[r]?.[c];
      if(seen.has(key)||!cell||cell.type!=='path'||(cell.units||[]).some(u=>Number(u.owner)!==ctx.who&&Number(u.hp)>0))continue;
      seen.add(key);queue.push({r,c,d:at.d+1});
    }
  }
  return Infinity;
}
const v126RecoveryInputs=new WeakMap();
function v126RecoveryAllowed(ctx,own,readyCore,ready,commit){
  if(!commit||!ready||!readyCore.length||ctx.warning.length)return false;
  if(ctx.enemies.some(e=>Math.abs(e.r-ctx.baseRow)+Math.min(Math.abs(e.c-3),Math.abs(e.c-4))<=Math.max(0,Number(e.u.move)||0)+Math.max(1,Number(e.u.range)||1)))return false;
  if(!readyCore.some(x=>own.some(y=>y.u!==x.u&&(!y.u.isSummonTurn||!!window.v140IsAmbushUnit?.(y.u))&&v125Distance(x,y)<=2)))return false;
  const input=v126RecoveryInputs.get(ctx.b)?.get(ctx.who);
  return !!input&&input.blocked&&input.serial===Number(window.__v11086TurnSerial)&&input.stars===Number(ctx.p.stars||0)&&input.earth===Number(ctx.p.earth||0);
}
function v126Campaign(ctx,own,readyCore,ready,depth,commit){
  const preparing=ctx.profile==='elite'||ctx.profile==='nine_hunter',table=v126Campaigns.get(ctx.b);
  const old=table?.get(ctx.who),state=old?.profile===ctx.profile?old:null;
  const able=x=>!x.u.isSummonTurn||!!window.v140IsAmbushUnit?.(x.u);
  const forward=xs=>xs.slice().sort((a,b)=>depth(b.r)-depth(a.r)||v126EffectivePower(b.u)-v126EffectivePower(a.u))[0];
  let next=state,active=!!state?.active,front=[],target=state?.target||null,incoming=0;
  if(!preparing){if(commit)table?.delete(ctx.who);return{campaignActive:false,campaignWithdrawn:false,reinforcementTarget:null,campaignMembers:new Set(),incomingSupportPower:0};}
  if(!active){
    const regrouped=readyCore.some(x=>depth(x.r)<=3&&own.some(y=>y.u!==x.u&&able(y)&&v125Distance(x,y)<=2));
    const rebuilt=!state?.withdrawn||ctx.ownPower>=state.withdrawPower*1.25||ctx.enemyPower<=state.withdrawEnemyPower*.75||regrouped||(!!state?.withdrawn&&v126RecoveryAllowed(ctx,own,readyCore,ready,commit));
    if(ready&&rebuilt){
      const candidates=readyCore.length?readyCore:own.filter(able);
      const nearbyPower=a=>own.filter(x=>able(x)&&v125Distance(x,a)<=2).reduce((s,x)=>s+v126EffectivePower(x.u),0);
      const anchor=candidates.slice().sort((a,b)=>nearbyPower(b)-nearbyPower(a)||depth(b.r)-depth(a.r))[0];
      if(anchor){front=own.filter(x=>able(x)&&v125Distance(x,anchor)<=2);target={r:anchor.r,c:anchor.c};active=front.length>0;
        next={profile:ctx.profile,active,members:new Set(front.map(x=>x.u)),referencePower:front.reduce((s,x)=>s+v126EffectivePower(x.u),0),target};}
    }
  }else{
    const surviving=own.filter(x=>state.members.has(x.u)),leader=forward(surviving);
    if(leader)target={r:leader.r,c:leader.c};
    const joined=own.filter(x=>!state.members.has(x.u)&&able(x)&&target&&v125Distance(x,target)<=2);
    front=[...surviving.filter(x=>target&&v125Distance(x,target)<=2),...joined];
    const frontUnits=new Set(front.map(x=>x.u)),frontPower=front.reduce((s,x)=>s+v126EffectivePower(x.u),0);
    for(const x of own)if(!frontUnits.has(x.u)&&target){const eta=v126SupportTurns(ctx,x,target);if(eta<=2)incoming+=v126EffectivePower(x.u)/(1+.25*eta);}
    const opposition=target?ctx.enemies.filter(e=>v125Distance(e,target)<=Math.max(3,(Number(e.u.move)||0)+(Number(e.u.range)||1))).reduce((s,x)=>s+v126EffectivePower(x.u),0):ctx.enemyPower;
    const reference=Math.max(state.referencePower,frontPower),largeLoss=frontPower<reference*.45;
    const stillCompetitive=frontPower>0&&frontPower>=opposition*.8;
    const meaningfulSupport=incoming>0&&frontPower+incoming>=opposition*.8;
    const canTryProduction=typeof phase!=='undefined'&&phase==='action'&&window.v215State?.stage==='spend'&&!window.v215State.summonUsed&&Number(typeof window.getAvailableStars==='function'?window.getAvailableStars(ctx.p):ctx.p?.stars||0)>0;
    if(largeLoss&&!stillCompetitive&&!meaningfulSupport&&!canTryProduction){active=false;next={profile:ctx.profile,active:false,withdrawn:true,withdrawPower:ctx.ownPower,withdrawEnemyPower:ctx.enemyPower,target};}
    else next={...state,active:true,members:new Set([...surviving,...joined].map(x=>x.u)),referencePower:reference,target};
  }
  if(commit&&next){let t=table;if(!t){t=new Map();v126Campaigns.set(ctx.b,t);}t.set(ctx.who,next);}
  return{campaignActive:active,campaignWithdrawn:!active&&!!next?.withdrawn,reinforcementTarget:active?target:null,campaignMembers:active?(next?.members||new Set()):new Set(),incomingSupportPower:incoming,campaignMode:active?'advance':'assemble'};
}
// Research: conservative future-path envelope for an already active campaign.
// Occupants are ignored; empty interior cells are allowed to cover possible path construction.
// Missing data keeps defense. No board mutation, RNG, campaign writes, or persistent cache.
function v132TerrainBaseThreat(ctx,includePendingMoveBonus=false){
  if(!Array.isArray(ctx.b)||typeof window.getAttackDistance!=='function'||typeof window.getEffectiveAttackRange!=='function')return true;
  const baseType=ctx.who===1?'base_p1':'base_p2',seenSources=new Set(),dirs=[[1,0],[-1,0],[0,1],[0,-1]];
  for(const e of ctx.enemies){
    const key=e.r+','+e.c;if(seenSources.has(key))continue;seenSources.add(key);
    const stack=(ctx.b[e.r]?.[e.c]?.units||[]).filter(u=>Number(u.owner)!==ctx.who&&Number(u.hp)>0);
    if(!stack.length)return true;
    if(stack.some(u=>!Number.isFinite(Number(u.move))||!Number.isFinite(Number(u.range))||Number(u.move)<0||Number(u.move)>ctx.b.length*8))return true;
    // Pending evasion rewards apply once on the next enemy reset; an active reward expires.
    const moveBudget=u=>Number(u.move)+(includePendingMoveBonus&&u.__v179BatMoveBonus?1:0);
    const maxMove=Math.max(...stack.map(moveBudget));
    const queue=[{r:e.r,c:e.c,d:0}],visited=new Set([key]);
    for(let i=0;i<queue.length;i++){
      const pos=queue[i],distance=window.getAttackDistance(pos.r,pos.c,ctx.baseRow,3,baseType);
      for(const u of stack){
        if(pos.d>moveBudget(u))continue;
        const future={...u,isSummonTurn:false,summonedThisTurn:false,remainingMove:moveBudget(u)-pos.d,remainingAttacks:Number(u.attacks??1),hasMovedThisTurn:pos.d>0,hasAttackedThisTurn:false,baseAttackUsedThisTurn:false};
        const range=Number(window.getEffectiveAttackRange(future,baseType));if(!Number.isFinite(range)||!Number.isFinite(distance))return true;
        if(distance<=range&&(!['드워프 성벽깨미','드워프 거석 투석기'].includes(u.name)||distance>=2))return true;
      }
      if(pos.d>=maxMove)continue;
      for(const [dr,dc] of dirs){const r=pos.r+dr,c=pos.c+dc,k=r+','+c,cell=ctx.b[r]?.[c];if(!cell||visited.has(k)||!['path','empty'].includes(cell.type))continue;visited.add(k);queue.push({r,c,d:pos.d+1});}
    }
  }
  return false;
}
function v125Context(player,commitCampaign=false){
  const who=Number(player),ctx=baseContext(who),own=[];
  for(let r=0;r<ctx.b.length;r++)for(let c=0;c<(ctx.b[r]||[]).length;c++)for(const u of ctx.b[r][c]?.units||[])if(Number(u.owner)===who&&Number(u.hp)>0)own.push({r,c,u});
  const profile=profileForPlayer(who),dir=who===2?1:-1,depth=r=>(r-ctx.baseRow)*dir;
  const readyCore=own.filter(x=>Number(x.u.level)>=6&&(!x.u.isSummonTurn||!!window.v140IsAmbushUnit?.(x.u)));
  const canSupport=readyCore.some(x=>own.some(y=>y.u!==x.u&&v125Distance(x,y)<=2));
  const hasFutureCore=getRoster().some(m=>Number(m.level)>=6&&Number(m.level)<=8&&!banned(m)&&!alreadyUsed(m.name,ctx.b));
  const viableFallback=!hasFutureCore&&own.length>=3;
  const ready=(readyCore.length>0&&(canSupport||ctx.ownPower>=ctx.enemyPower*1.6)||viableFallback)&&ctx.ownPower>=ctx.enemyPower*1.10;
  const checkedCombat=typeof phase!=='undefined'&&phase==='combat';
  const danger=ctx.warning.length>0||ctx.enemies.some(e=>Math.min(Math.abs(e.r-ctx.baseRow)+Math.abs(e.c-3),Math.abs(e.r-ctx.baseRow)+Math.abs(e.c-4))<=Math.max(0,Number(e.u.move)||0)+(checkedCombat&&e.u.__v179BatMoveBonus?1:0)+Math.max(1,Number(e.u.range)||1));
  const mayCommit=commitCampaign&&typeof isAI!=='undefined'&&isAI&&typeof currentPlayer!=='undefined'&&Number(currentPlayer)===who&&typeof phase!=='undefined'&&phase==='combat';
  const campaign=v126Campaign({...ctx,who,profile},own,readyCore,ready,depth,mayCommit);
  // Confirm a provisional row warning in Normal/Hard combat, including next-turn evasion rewards.
  const confirmBaseDanger=(campaign.campaignActive&&['elite','nine_hunter'].includes(profile))||checkedCombat;
  const mode=danger&&!(confirmBaseDanger&&!v132TerrainBaseThreat({...ctx,who},checkedCombat))?'defend':profile==='elite'||profile==='nine_hunter'?campaign.campaignMode:profile==='swarm'?'pressure':profile==='counter'?'respond':'balanced';
  return {...ctx,...campaign,who,own,profile,dir,mode,readyCore,rally:{r:ctx.baseRow+dir*2,c:3.5},depth};
}
// v127: value a legal melee approach to enemies already able to threaten the base.
// Cache only within this combat evaluation context; never change board/unit/save state.
const v127DefensePaths=new WeakMap();
function v127DefenseApproach(ctx,from,to,stack){
  if(ctx.mode!=='defend'||!['elite','nine_hunter'].includes(ctx.profile)||!stack.length||stack.some(u=>Number(u.range||1)>1||u.abilityWindWalk||u.name==='실반 바람 독수리'))return 0;
  const pass=stack.every(u=>Number(u.move||1)>=2),key=pass?'pass':'blocked';
  let maps=v127DefensePaths.get(ctx);if(!maps){maps=new Map();v127DefensePaths.set(ctx,maps);}
  let data=maps.get(key);
  if(!data){
    const baseType=ctx.who===1?'base_p1':'base_p2';
    const threats=ctx.enemies.filter(e=>{
      const d=Math.abs(e.r-ctx.baseRow)+Math.min(Math.abs(e.c-3),Math.abs(e.c-4));
      const range=typeof window.getEffectiveAttackRange==='function'?Number(window.getEffectiveAttackRange(e.u,baseType)):Math.min(2,Number(e.u.range||1));
      return d<=Math.max(1,range);
    });
    const distances=new Map(),queue=[],dirs=[{r:1,c:0},{r:-1,c:0},{r:0,c:1},{r:0,c:-1}];
    for(let r=1;r<9;r++)for(let c=0;c<8;c++){
      const cell=ctx.b[r]?.[c];if(cell?.type==='path'&&!(cell.units||[]).length&&threats.some(e=>v125Distance(e,{r,c})<=1)){distances.set(`${r},${c}`,0);queue.push({r,c,d:0});}
    }
    for(let i=0;i<queue.length;i++)for(const step of dirs){
      const r=queue[i].r+step.r,c=queue[i].c+step.c,k=`${r},${c}`,cell=ctx.b[r]?.[c];
      if(distances.has(k)||cell?.type!=='path'||(cell.units||[]).some(u=>Number(u.owner)!==ctx.who))continue;
      const d=queue[i].d+1;distances.set(k,d);
      if(pass||!(cell.units||[]).length)queue.push({r,c,d});
    }
    data={distances,threats};maps.set(key,data);
  }
  const distance=pos=>data.threats.some(e=>v125Distance(e,pos)<=1)?0:(data.distances.get(`${pos.r},${pos.c}`)??Infinity);
  const before=distance(from),after=distance(to);
  return Number.isFinite(before)&&Number.isFinite(after)?Math.min(3,Math.max(0,before-after))*6:0;
}

// v128: permit a committed melee core to take a real, legal detour around congestion.
const v128AdvancePaths=new WeakMap();
function v128AdvancePathProgress(ctx,from,to,stack){
  if(ctx.mode!=='advance'||!ctx.campaignActive||!['elite','nine_hunter'].includes(ctx.profile)||!stack.some(u=>ctx.campaignMembers.has(u))||stack.some(u=>Number(u.level||1)<6||Number(u.move||1)>1||Number(u.range||1)>1||u.abilityWindWalk||u.name==='실반 바람 독수리'))return null;
  const pass=stack.every(u=>Number(u.move||1)>=2),key=pass?'pass':`blocked:${from.r},${from.c}`,enemyBase=ctx.who===1?0:9;
  let maps=v128AdvancePaths.get(ctx);if(!maps){maps=new Map();v128AdvancePaths.set(ctx,maps);}
  let distances=maps.get(key);
  const attacksFrom=pos=>ctx.enemies.some(e=>v125Distance(e,pos)<=1)||(Math.abs(pos.r-enemyBase)+Math.min(Math.abs(pos.c-3),Math.abs(pos.c-4))<=1);
  if(!distances){
    distances=new Map();const queue=[],dirs=[{r:1,c:0},{r:-1,c:0},{r:0,c:1},{r:0,c:-1}];
    for(let r=1;r<9;r++)for(let c=0;c<8;c++){
      const cell=ctx.b[r]?.[c];if(cell?.type==='path'&&!(cell.units||[]).length&&attacksFrom({r,c})){distances.set(`${r},${c}`,0);queue.push({r,c,d:0});}
    }
    for(let i=0;i<queue.length;i++)for(const step of dirs){
      const r=queue[i].r+step.r,c=queue[i].c+step.c,k=`${r},${c}`,cell=ctx.b[r]?.[c];
      if(distances.has(k)||cell?.type!=='path'||(cell.units||[]).some(u=>Number(u.owner)!==ctx.who))continue;
      const d=queue[i].d+1;distances.set(k,d);if(pass||(r===from.r&&c===from.c)||!(cell.units||[]).length)queue.push({r,c,d});
    }
    maps.set(key,distances);
  }
  const distance=pos=>attacksFrom(pos)?0:(distances.get(`${pos.r},${pos.c}`)??Infinity),before=distance(from),after=distance(to);
  return Number.isFinite(before)&&Number.isFinite(after)?before-after:null;
}
function v128AdvanceDetour(ctx,from,to,stack,metrics){
  const advance=Number(metrics.advance);if(metrics.allowDetour!==true||!(advance<=0))return 0;
  const progress=v128AdvancePathProgress(ctx,from,to,stack);
  return progress>0?-advance+Math.min(3,progress)*6:0;
}

// v129: rescue a threatened wounded slow core only after an actual withdrawal.
// Distances are private to one evaluation context. Exposure is the existing movement heuristic.
const v129HomePaths=new WeakMap();
// Bounded guard for a lethal melee chase on current terrain after a slow-core retreat.
// This is a conservative veto, not a complete opponent-turn or ability simulation.
function v146WithdrawalPursuitSafe(ctx,from,to,stack,spend){
  let work=0;const tick=()=>++work<=512&&(!spend||spend());
  const b=ctx.b,src=b[from.r]?.[from.c],dst=b[to.r]?.[to.c];
  if(!src||!dst||dst.units.length||!tick())return false;
  const hp=Math.min(...stack.map(u=>Number(u.hp)||0)),defense=Math.min(...stack.map(u=>Number(u.def)||0));
  const savedSource=src.units,savedDestination=dst.units,seen=new Set();
  try{
    src.units=[];dst.units=stack.map(u=>({...u,remainingMove:Math.max(0,Number(u.remainingMove??u.move)-Number(to.d||1)),hasMovedThisTurn:true}));
    for(const item of ctx.enemies){
      if(!tick())return false;const key=item.r*8+item.c;if(seen.has(key))continue;seen.add(key);
      const cell=b[item.r]?.[item.c],saved=cell?.units;if(!saved?.length)continue;
      const enemies=saved.filter(u=>Number(u.owner)!==ctx.who&&Number(u.hp)>0);
      if(!enemies.some(u=>Number(u.range)===1&&Number(u.atk)-defense>=hp&&Number(u.attacks??1)>0))continue;
      const fresh=enemies.map(u=>({...u,isSummonTurn:false,summonedThisTurn:false,remainingMove:Math.max(0,Number(u.move)||0)+(u.__v179BatMoveBonus?1:0),remainingAttacks:Number(u.attacks??1),hasMovedThisTurn:false,hasAttackedThisTurn:false,actionUsedThisTurn:false}));
      try{
        cell.units=fresh;
        const move=window.getStackRemainingMove(cell),positions=window.v19ReachableCells(item.r,item.c,move,3-ctx.who)||[];
        for(const pos of positions){
          if(!tick())return false;
          for(const u of fresh){
            if(!tick())return false;if(Number(u.range)!==1||Number(u.atk)-defense<hp||Number(u.attacks??1)<=0)continue;
            const future={...u,remainingMove:Math.max(0,u.remainingMove-Number(pos.d||0)),hasMovedThisTurn:Number(pos.d)>0};
            const distance=window.getAttackDistance(pos.r,pos.c,to.r,to.c,dst.type),range=window.getEffectiveAttackRange(future,dst.type);
            if(Number.isFinite(distance)&&Number.isFinite(range)&&distance>0&&distance<=range)return false;
          }
        }
      }finally{cell.units=saved;}
    }
    return true;
  }finally{src.units=savedSource;dst.units=savedDestination;}
}
function v129WithdrawalScore(ctx,from,to,stack,spend){
  if(!ctx.campaignWithdrawn||ctx.mode!=='assemble'||!['elite','nine_hunter'].includes(ctx.profile)||!stack.length||stack.some(u=>Number(u.level||1)<6||Number(u.move||1)>1||Number(u.range||1)>1||u.abilityWindWalk||u.name==='실반 바람 독수리'))return 0;
  const hp=Math.min(...stack.map(u=>Number(u.hp)||0));
  if(hp<=0||!stack.some(u=>Number(u.hp)<=Number(u.maxHp||u.hp)*.5))return 0;
  const exposure=pos=>ctx.enemies.reduce((sum,e)=>{
    const d=v125Distance(e,pos),range=Number(e.u.range||1);
    return sum+(d<=range?Math.max(0,Number(e.u.atk||0)-Math.min(...stack.map(u=>Number(u.def||0))))*(range>1&&d>1?.75:1):d<=range+Number(e.u.move||1)?.35:0);
  },0);
  const risk=exposure(from),afterRisk=exposure(to);
  if(risk<hp||afterRisk>=hp||afterRisk>=risk)return 0;
  const dst=ctx.b[to.r]?.[to.c];if(dst?.type!=='path'||(dst.units||[]).length)return 0;
  let maps=v129HomePaths.get(ctx);if(!maps){maps=new Map();v129HomePaths.set(ctx,maps);}
  const key=`${from.r},${from.c}`;let distances=maps.get(key);
  if(!distances){
    distances=new Map();const queue=[],dirs=[{r:1,c:0},{r:-1,c:0},{r:0,c:1},{r:0,c:-1}];
    const open=(r,c)=>ctx.b[r]?.[c]?.type==='path'&&(!(ctx.b[r][c].units||[]).length||(r===from.r&&c===from.c));
    for(let r=1;r<9;r++)for(let c=0;c<8;c++)if(open(r,c)&&ctx.depth(r)<=3){distances.set(`${r},${c}`,0);queue.push({r,c,d:0});}
    for(let i=0;i<queue.length;i++)for(const step of dirs){const r=queue[i].r+step.r,c=queue[i].c+step.c,k=`${r},${c}`;if(distances.has(k)||!open(r,c))continue;const d=queue[i].d+1;distances.set(k,d);queue.push({r,c,d});}
    maps.set(key,distances);
  }
  const before=distances.get(key),after=distances.get(`${to.r},${to.c}`);
  if(!Number.isFinite(before)||!Number.isFinite(after)||after>=before||!v146WithdrawalPursuitSafe(ctx,from,to,stack,spend))return 0;
  return (risk-afterRisk)/hp+.05*(before-after);
}

// v147: do not newly expose one wounded slow core to a stationary lethal ranged shot.
// Current terrain only; includes possible 1-HP lucky damage, not guaranteed damage.
// v149 adds bounded lethal melee pursuit and combined stationary shots; no splash/new terrain/summons/full abilities.
function v147NewLethalRangedExposure(ctx,from,to,stack,spend){
  // v148: preserve base style; share this narrow guard during committed nine preparation.
  const preparing=window.__dttNineMode?.committedActive?.(ctx.who)===true;
  if(stack.length!==1||ctx.mode==='defend'||!(ctx.mode==='advance'&&ctx.campaignActive||preparing))return false;
  const core=stack[0],hp=Number(core.hp),dst=ctx.b[to.r]?.[to.c];
  if(!(Number(core.level)>=6&&Number(core.move)<=1&&Number(core.range)<=1&&hp>0&&hp<=Number(core.maxHp||hp)*.5)||!dst||dst.type!=='path'||dst.units.length)return false;
  const moved={...core,remainingMove:Math.max(0,Number(core.remainingMove??core.move)-Number(to.d||0)),hasMovedThisTurn:true};
  let beforeVolley=0,afterVolley=0;const pursuers=[];
  for(const e of ctx.enemies){
    if(spend&&!spend())return true;
    if(Number(e.u.attacks??1)<=0||!(Number(e.u.hp)>0))continue;
    const mage=!!(e.u.isSpellcaster||monsterByName(e.u.name)?.isSpellcaster),power=mage?Math.floor(Number(e.u.atk)/2):Number(e.u.atk);
    if(!Number.isFinite(power)||power<=0)continue;
    const damage=Math.max(1,power-Number(core.def||0));
    if(Number(e.u.range)===1){
      // Only a newly reachable, individually lethal basic melee response is forecast.
      const reach=Math.max(0,Number(e.u.move)||0)+(e.u.__v179BatMoveBonus?1:0)+1;
      if(!mage&&power-Number(core.def||0)>=hp&&v125Distance(e,from)>reach&&v125Distance(e,to)<=reach)pursuers.push(e);
      continue;
    }
    if(Number(e.u.range)<=1)continue;
    const fresh={...e.u,isSummonTurn:false,summonedThisTurn:false,remainingMove:Number(e.u.move)||0,hasMovedThisTurn:false};
    const distance=pos=>mage?Math.abs(e.r-pos.r)+Math.abs(e.c-pos.c):window.getAttackDistance(e.r,e.c,pos.r,pos.c,ctx.b[pos.r]?.[pos.c]?.type);
    const before=distance(from),after=distance(to),range=Number(window.getEffectiveAttackRange(fresh,dst.type));
    const minimum=['siege','skySiege'].includes(e.u.abilityId)?2:1;
    const beforeIn=before>=minimum&&before<=range,afterIn=after>=minimum&&after<=range;
    if(beforeIn)beforeVolley=Math.min(hp,beforeVolley+damage);
    if(!afterIn)continue;
    // Preserve a move that can immediately answer that shooter rather than a pure approach.
    const answer=window.getAttackDistance(to.r,to.c,e.r,e.c,ctx.b[e.r]?.[e.c]?.type);
    if(answer<=Number(window.getEffectiveAttackRange(moved,ctx.b[e.r]?.[e.c]?.type)))continue;
    afterVolley=Math.min(hp,afterVolley+damage);
    if(damage>=hp&&!beforeIn)return true;
  }
  // Actual stationary shooters may all act; do not sum incompatible hypothetical positions.
  if(beforeVolley<hp&&afterVolley>=hp)return true;
  if(pursuers.length){
    if(!v146WithdrawalPursuitSafe({...ctx,enemies:pursuers},from,to,stack,spend))return true;
  }
  return false;
}
// v151: bounded escape for two/three ordinary single-shot ranged enemies.
// Respect live command/debuff attack order. A planned plain move is checked too.
// Before: sequential legal-position witness. After: widened paths (enemy origins
// and friendly blockers vacated), so clearing/endpoint conflicts cannot imply safety.
function v150VolleyEscape(ctx,spend,planned=null){
  if(!ctx||ctx.mode==='defend'||!(ctx.mode==='advance'&&ctx.campaignActive||window.__dttNineMode?.committedActive?.(ctx.who)))return null;
  const b=ctx.b,foes=ctx.enemies;
  const changing=(u,allowAttack=false)=>['commandBuff','attackDebuffTurns','poisonTurns','burnTurns','coldSlowActive','movementSlowTurns','__v179BatMoveBonus','__v179BatMoveBonusActive','slimeFusionPending','lv9FusionPending'].some(k=>!(allowAttack&&(k==='commandBuff'||k==='attackDebuffTurns'))&&!!u[k]);
  if(foes.length<2||foes.length>3||foes.some(e=>b[e.r]?.[e.c]?.units.length!==1||changing(e.u,true)||(e.u.isSpellcaster||monsterByName(e.u.name)?.isSpellcaster)||e.u.abilityId&&e.u.abilityId!=='none'||e.u.specialAbility||Number(e.u.attacks??1)!==1||Number(e.u.range)<=1||!Number.isFinite(Number(e.u.atk))||Number(e.u.hp)<=0))return null;
  let work=0;const tick=()=>++work<=4096&&(!spend||spend());
  const fresh=e=>({...e.u,isSummonTurn:false,summonedThisTurn:false,remainingMove:Number(e.u.move)||0,remainingAttacks:1,hasMovedThisTurn:false,hasAttackedThisTurn:false,actionUsedThisTurn:false});
  function options(e){
    for(let i=0;i<256;i++)if(!tick())return null;
    return window.v19ReachableCells(e.r,e.c,window.getStackRemainingMove(b[e.r][e.c]),3-ctx.who)||[];
  }
  const canShoot=(u,pos,target)=>{
    const future={...u,remainingMove:Math.max(0,u.remainingMove-Number(pos.d||0)),hasMovedThisTurn:Number(pos.d)>0};
    const distance=window.getAttackDistance(pos.r,pos.c,target.r,target.c,'path');
    return distance>0&&distance<=window.getEffectiveAttackRange(future,'path');
  };
  for(const from of ctx.own){
    if(!tick())return null;
    if(planned&&(from.r!==planned.sr||from.c!==planned.sc))continue;
    const src=b[from.r]?.[from.c],stack=src?.units,core=from.u,hp=Number(core.hp);
    if(stack?.length!==1||changing(core)||Number(core.level)<6||Number(core.move)>1||Number(core.range)>1||!(hp>0&&hp<=Number(core.maxHp||hp)*.5)||core.hasAttackedThisTurn||core.isSummonTurn||!(window.getStackRemainingMove(src)>0))continue;
    const damage=foes.map(e=>{let atk=Number(e.u.atk);if(Number(e.u.commandBuff)>0)atk+=1;if(Number(e.u.attackDebuffTurns)>0&&atk>0)atk=Math.max(1,atk-1);return Math.max(1,atk-Number(core.def||0));});
    const lethalHp=hp+(core.name==='드워프 룬방패병'&&!core.runeGuardUsed?1:0);
    if(damage.reduce((sum,d)=>sum+d,0)<lethalHp)continue;
    const target=planned&&!planned.atRest?{r:planned.dr,c:planned.dc}:from,targetCell=b[target.r]?.[target.c];
    if(planned&&!planned.atRest&&(targetCell?.type!=='path'||targetCell.units.length||!(planned.distance>0)))continue;
    // Guardian interception depends on its HP and each hit; defer this mitigation case.
    let guarded=false;for(const x of ctx.own){if(!tick())return null;if(x.u.name==='실반 고룡 방패기사'&&Number(x.u.hp)>0&&v125Distance(x,target)===1){guarded=true;break;}}
    if(guarded)continue;
    function witness(order,index,total){
      if(total>=lethalHp)return true;if(index>=order.length)return false;
      const k=order[index],e=foes[k],cell=b[e.r][e.c],saved=cell.units,u=fresh(e);
      try{
        cell.units=[u];const positions=options(e);if(!positions)return null;
        for(const pos of positions){
          if(!tick())return null;const at=b[pos.r]?.[pos.c];if(!at||pos.merge||pos.d>0&&at.units.length||!canShoot(u,pos,target))continue;
          const old=at.units;
          try{cell.units=[];at.units=[{...u,remainingMove:0,hasAttackedThisTurn:true}];const result=witness(order,index+1,total+damage[k]);if(result!==false)return result;}
          finally{at.units=old;cell.units=[u];}
        }
        return false;
      }finally{cell.units=saved;}
    }
    const orders=foes.length===2?[[0,1],[1,0]]:[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
    const sourceBefore=src.units,targetBefore=targetCell.units;let lethal=false;
    try{
      if(planned&&!planned.atRest){src.units=[];targetCell.units=[{...core,remainingMove:0,hasMovedThisTurn:true}];}
      for(const order of orders){lethal=witness(order,0,0);if(lethal!==false)break;}
    }finally{src.units=sourceBefore;targetCell.units=targetBefore;}
    if(lethal===null)return null;if(!lethal)continue;
    if(!tick())return null;
    const destinations=window.v19ReachableCells(from.r,from.c,window.getStackRemainingMove(src),ctx.who)||[];
    for(const to of destinations){
      if(!tick())return null;const dst=b[to.r]?.[to.c];if(!(to.d>0)||to.merge||dst?.type!=='path'||dst.units.length||planned&&to.r===target.r&&to.c===target.c)continue;
      // Base free fire is outside the ordinary shooter forecast: never certify its front tiles.
      if(to.r===(ctx.who===1?1:8)&&(to.c===3||to.c===4))continue;
      const savedSource=src.units,savedDestination=dst.units,savedFoes=foes.map(e=>b[e.r][e.c].units),cleared=new Map();let upper=0,complete=true;
      try{
        src.units=[];dst.units=[{...core,remainingMove:0,hasMovedThisTurn:true}];for(const e of foes)b[e.r][e.c].units=[];
        // With three shooters, one could clear an ally and open a path for the other two.
        for(const x of ctx.own){
          if(!tick()){complete=false;break;}const cell=b[x.r]?.[x.c];if(!cell||cell===src||cell===dst||cleared.has(cell))continue;cleared.set(cell,cell.units);cell.units=[];
        }
        if(complete)for(let k=0;k<foes.length;k++){
          const e=foes[k],cell=b[e.r][e.c],u=fresh(e);
          try{
            cell.units=[u];const positions=options(e);if(!positions){complete=false;break;}
            let shot=false;for(const pos of positions){if(!tick()){complete=false;break;}if(!pos.merge&&canShoot(u,pos,to)){shot=true;break;}}
            if(!complete)break;if(shot)upper+=damage[k];
          }finally{cell.units=[];}
          if(upper>=hp)break;
        }
      }finally{for(const[cell,units]of cleared)cell.units=units;src.units=savedSource;dst.units=savedDestination;foes.forEach((e,k)=>{b[e.r][e.c].units=savedFoes[k];});}
      if(!complete)return null;
      if(upper<hp)return{type:'move',sr:from.r,sc:from.c,dr:to.r,dc:to.c,distance:to.d,score:3,volleyEscape:true,description:'escape moving ranged volley'};
    }
  }
  return null;
}
// v152: compare a provably nonlethal ordinary strike against a certified escape.
// Only the three existing slow melee cores with defensive-only traits are modeled.
// Another ally with actions, a possible kill, and every base strike keep their priority.
function v152AttackEscape(ctx,action,spend){
  if(!ctx||!action||!(action.type==='attack'||action.type==='move'&&action.followup))return null;
  if(spend&&!spend())return null;
  const src=ctx.b[action.sr]?.[action.sc],stack=src?.units;
  if(stack?.length!==1)return null;
  const core=stack[0];
  if(Number(core.owner)!==ctx.who||!['dtt-piece-051','dtt-piece-055','dtt-piece-066'].includes(core.unitId)||Number(core.attacks??1)!==1||Number(window.getUnitRemainingAttacks(core))<=0||core.isSummonTurn)return null;
  const targetPos=action.followup?{r:action.followup.tr,c:action.followup.tc}:{r:action.tr,c:action.tc},target=ctx.b[targetPos.r]?.[targetPos.c];
  if(target?.type!=='path'||target.units.length!==1)return null;
  const defender=target.units[0];if(Number(defender.owner)===ctx.who||!(Number(defender.hp)>0))return null;
  const at=action.followup?{r:action.dr,c:action.dc}:{r:action.sr,c:action.sc};
  const moved=action.followup?{...core,remainingMove:Math.max(0,Number(core.remainingMove??core.move)-Number(action.distance||0)),hasMovedThisTurn:true}:core;
  const distance=window.getAttackDistance(at.r,at.c,targetPos.r,targetPos.c,target.type);
  if(!(distance>0&&distance<=window.getEffectiveAttackRange(moved,target.type)))return null;
  // Read the existing passive aura at the actual attacking position, including a move.
  let aura=0,leaders=0,friendlyLeader=false;
  for(const group of [ctx.own,ctx.enemies])for(const x of group){
    if(spend&&!spend())return null;
    if(Number(x.u.hp)>0&&['깃발엄니 오크족장','재의 변경 흑기사단장'].includes(x.u.name)){leaders++;if(Number(x.u.owner)===ctx.who)friendlyLeader=true;}
  }
  if(friendlyLeader){
    if(typeof window.__v152GetAuraBonus!=='function')return null;
    const units=ctx.own.length+ctx.enemies.length,cost=80+units+leaders*(80+units);
    for(let i=0;i<cost;i++)if(spend&&!spend())return null;
    const destination=ctx.b[at.r]?.[at.c];if(!destination||action.followup&&(destination.type!=='path'||destination.units.length))return null;
    const savedSource=src.units,savedDestination=destination.units;
    try{
      if(action.followup){src.units=[];destination.units=[core];}
      aura=Number(window.__v152GetAuraBonus(core));if(!Number.isFinite(aura)||aura<0||aura>1)return null;
    }finally{src.units=savedSource;destination.units=savedDestination;}
  }
  // Include native aura; changing one-shot attacker states remain excluded below.
  const maxDamage=Math.max(1,Number(core.atk)+aura-Number(defender.def||0));
  if(!Number.isFinite(maxDamage)||Number(defender.hp)<=maxDamage)return null;
  for(const x of ctx.own){
    if(spend&&!spend())return null;if(x.u===core)continue;
    if(x.u.isSummonTurn&&!window.v140IsAmbushUnit?.(x.u))continue;
    const cell=ctx.b[x.r]?.[x.c];
    if(Number(window.getUnitRemainingAttacks(x.u))>0||Number(window.getStackRemainingMove(cell))>0)return null;
  }
  const forecast=action.followup?{...action}:{sr:action.sr,sc:action.sc,dr:action.sr,dc:action.sc,distance:0,atRest:true};
  return v150VolleyEscape(ctx,spend,forecast);
}
// v154: a new friendly primary can expose a nearby ally to spell splash.
// Score a stationary caster's newly opened lethal side hit once per caster.
// This is an expected-risk heuristic, not a guaranteed enemy-turn outcome.
function v154CollateralSpellRisk(ctx,from,to,stack,spend){
  if(!ctx||ctx.mode==='defend'||!stack?.length||!spend)return 0;
  const b=ctx.b,dst=b[to.r]?.[to.c];
  if(dst?.type!=='path'||(from.r===to.r&&from.c===to.c))return 0;
  const moving=new Set(stack),dirs=[{r:1,c:0},{r:-1,c:0},{r:0,c:1},{r:0,c:-1}];
  let total=0;
  for(const e of ctx.enemies){
    if(!(e.u.isSpellcaster||monsterByName(e.u.name)?.isSpellcaster)||!(Number(e.u.hp)>0)||Number(e.u.attacks??1)!==1||b[e.r]?.[e.c]?.units.length!==1||e.u.commandBuff||e.u.attackDebuffTurns)continue;
    const fresh={...e.u,isSummonTurn:false,summonedThisTurn:false,remainingMove:Number(e.u.move)||0,hasMovedThisTurn:false};
    const range=Number(window.getEffectiveAttackRange(fresh,dst.type));
    if(!Number.isFinite(range)||v125Distance(e,to)>range)continue;
    let worst=0;
    for(const d of dirs){
      const at={r:to.r+d.r,c:to.c+d.c},cell=b[at.r]?.[at.c];
      if(cell?.type!=='path'||v125Distance(e,at)<=range)continue;
      const protectedUnits=(cell.units||[]).filter(u=>Number(u.owner)===ctx.who&&Number(u.hp)>0&&!moving.has(u));
      if(!protectedUnits.length)continue;
      // The native resolver splits side-hit damage through adjacent guardians.
      // Preserve the old score for this unsupported post-move arrangement.
      const guarded=dirs.some(n=>{
        const p={r:at.r+n.r,c:at.c+n.c},original=b[p.r]?.[p.c]?.units||[];
        const units=p.r===to.r&&p.c===to.c?original.concat(stack):p.r===from.r&&p.c===from.c?original.filter(u=>!moving.has(u)):original;
        return units.some(u=>u.name==='\uC2E4\uBC18 \uACE0\uB8E1 \uBC29\uD328\uAE30\uC0AC'&&Number(u.owner)===ctx.who&&Number(u.hp)>0);
      });
      if(guarded)continue;
      // Preserve existing exposure, including a primary at the vacated origin.
      const exposed=dirs.some(n=>{const p={r:at.r+n.r,c:at.c+n.c},c=b[p.r]?.[p.c];return c?.type==='path'&&v125Distance(e,p)<=range&&(c.units||[]).some(u=>Number(u.owner)===ctx.who&&Number(u.hp)>0);});
      if(exposed)continue;
      if(!spend())return 0;
      let value=0,lethal=false;
      for(const u of protectedUnits){
        if(!spend())return 0;
        // Unsupported defensive traits retain the old evaluation.
        const m=monsterByName(u.name),spider=u.unitId==='dtt-piece-009'&&u.abilityId==='spiderPoison'&&u.specialAbility===m?.specialAbility;
        if((u.abilityId&&u.abilityId!=='none'&&!spider)||(u.specialAbility&&!spider)||u.runeGuardUsed||u.commandBuff||u.attackDebuffTurns)continue;
        const damage=Math.max(0,Math.floor(Number(fresh.atk||0)/2)-Number(u.def||0)),hp=Number(u.hp);
        if(!Number.isFinite(damage)||!Number.isFinite(hp)||damage<=0)continue;
        const ko=damage>=hp;lethal=lethal||ko;
        value+=Math.min(damage,hp)*2.5+(ko?9:0);
      }
      if(!lethal)continue;
      const chance=.75*Number(window.v196HitChance(fresh,v125Distance(e,at),cell.type));
      if(Number.isFinite(chance)&&chance>0)worst=Math.max(worst,chance*value/protectedUnits.length);
    }
    // One cast has one side cell, even if several new side targets exist.
    total+=worst;
  }
  return total;
}

function v125MoveScore(ctx,from,to,stack,score,metrics={}){
  if(!ctx||!Number.isFinite(score))return score;
  if(v147NewLethalRangedExposure(ctx,from,to,stack,metrics.spend))return -Infinity;
  const moving=new Set(stack),hp=stack.reduce((s,u)=>s+Math.max(0,Number(u.hp)||0),0),power=stack.reduce((s,u)=>s+v125Power(u),0);
  const friends=ctx.own.filter(x=>!moving.has(x.u)),support=friends.filter(x=>v125Distance(x,to)<=2).reduce((s,x)=>s+v125Power(x.u),0);
  const dangerous=ctx.enemies.filter(e=>v125Distance(e,to)<=Math.max(0,Number(e.u.move)||0)+Math.max(1,Number(e.u.range)||1));
  const hostilePower=dangerous.reduce((s,x)=>s+v125Power(x.u),0),threat=Math.max(0,Number(metrics.threat)||0);
  if(ctx.mode==='assemble'){
    score-=Number(metrics.advance)||0;
    score+=(v125Distance(from,ctx.rally)-v125Distance(to,ctx.rally))*4;
    if(ctx.depth(to.r)>3&&ctx.depth(to.r)>ctx.depth(from.r))score-=40;
  }else if(ctx.mode==='defend'){
    score-=Number(metrics.advance)||0;
    const home={r:ctx.baseRow,c:3.5};score+=(v125Distance(from,home)-v125Distance(to,home))*5;
    if(ctx.warning.length){const nearest=p=>Math.min(...ctx.warning.map(e=>v125Distance(p,e)));score+=(nearest(from)-nearest(to))*3;}
  }else if(ctx.mode==='pressure')score+=(ctx.depth(to.r)-ctx.depth(from.r))*1.5;
  else if(ctx.mode==='respond')score-=threat*.35;
  if(ctx.mode==='advance'&&ctx.campaignActive&&ctx.reinforcementTarget&&!stack.some(u=>ctx.campaignMembers.has(u))){
    score+=(v125Distance(from,ctx.reinforcementTarget)-v125Distance(to,ctx.reinforcementTarget))*5;
  }else if(ctx.readyCore.length&&ctx.mode!=='defend'){
    const cores=ctx.readyCore.filter(x=>!moving.has(x.u));
    if(cores.length){const nearest=p=>Math.min(...cores.map(x=>v125Distance(p,x)));score+=(nearest(from)-nearest(to))*2;}
  }
  if(friends.length&&dangerous.length){
    const before=Math.min(...friends.map(x=>v125Distance(x,from))),after=Math.min(...friends.map(x=>v125Distance(x,to)));
    if(before<=2&&after>2)score-=12+(after-before)*4;
  }
  score+=v127DefenseApproach(ctx,from,to,stack);
  score+=v128AdvanceDetour(ctx,from,to,stack,metrics);
  score+=window.__dttBridgePlan?.bonus(ctx,from,to,stack,metrics)||0;
  // Do not turn fast pressure into unsupported movement into overwhelming immediate fire.
  if(threat>=hp*.75&&hostilePower>power+support)score-=40+Math.max(0,threat-hp*.5)*3;
  if(threat>0&&support<power*.25&&hostilePower>power*1.2)score-=18;
  score-=v154CollateralSpellRisk(ctx,from,to,stack,metrics.spend);
  return score;
}
// v153: reconsider a certain singleton melee removal without erasing surviving threats.
// Hard counter/respond only. A heuristic improvement, not a full opponent-turn proof.
function v153PostKillMoveScore(ctx,entry,followup,spend){
  if(!ctx||ctx.mode!=='respond'||!spend||!entry?.metrics||Number(followup?.instantAmbushPenalty)!==0||Number(followup?.unreachableThreat)!==0)return null;
  const b=ctx.b,src=b[entry.from.r]?.[entry.from.c],dst=b[entry.pos.r]?.[entry.pos.c],target=b[followup.tr]?.[followup.tc];
  if(src?.type!=='path'||dst?.type!=='path'||target?.type!=='path'||dst.units.length||src.units.length!==1||target.units.length!==1)return null;
  const core=src.units[0],victim=target.units[0],changing=u=>['commandBuff','attackDebuffTurns','poisonTurns','burnTurns','coldSlowActive','movementSlowTurns','slowMovementBudgetPenalty','__v179BatMoveBonus','__v179BatMoveBonusActive','slimeFusionPending','lv9FusionPending'].some(k=>!!u[k]);
  const plain=u=>{const m=monsterByName(u.name),bat=u.unitId==='dtt-piece-040'&&m?.unitId==='dtt-piece-040'&&u.specialAbility===m.specialAbility;return !!m&&!(u.isSpellcaster||m.isSpellcaster)&&Number(u.level)>=1&&Number(u.level)<=5&&Number(u.range)===1&&Number(u.attacks??1)===1&&(!u.abilityId||u.abilityId==='none')&&(!u.specialAbility||bat)&&!u.abilityWindWalk&&!changing(u)&&!u.isSummonTurn&&!u.summonedThisTurn;};
  if(Number(core.owner)!==ctx.who||Number(victim.owner)!==3-ctx.who||!plain(core)||!plain(victim)||core.hasAttackedThisTurn||!(Number(window.getUnitRemainingAttacks(core))>0)||Number(core.level)>Number(victim.level)||Number(core.hp)>Number(victim.hp))return null;
  const amount=Number(entry.pos.d),move=Number(window.getStackRemainingMove(src)),future={...core,remainingMove:Math.max(0,Number(core.remainingMove??core.move)-amount),hasMovedThisTurn:true};
  const distance=Number(window.getAttackDistance(entry.pos.r,entry.pos.c,followup.tr,followup.tc,target.type)),damage=Number(core.atk)-Number(victim.def||0);
  if(![amount,move,distance,damage,Number(victim.hp),Number(core.hp),Number(entry.rawScore),Number(entry.metrics.threat)].every(Number.isFinite)||amount<=0||amount>move||distance!==1||Number(window.getEffectiveAttackRange(future,target.type))<distance||Number(window.v196HitChance(future,distance,target.type))!==1||damage<=0||damage<Number(victim.hp)||!(Number(core.hp)>0))return null;
  const removed=Math.max(0,Number(victim.atk)-Number(core.def||0));
  if(!(removed>0)||removed>Number(entry.metrics.threat)+.000001||!spend())return null;
  let beforeFire=0,afterFire=0;
  const primaries=at=>[at,...ctx.own.filter(x=>x.u!==core&&Math.abs(x.r-at.r)+Math.abs(x.c-at.c)===1).map(x=>({r:x.r,c:x.c}))];
  for(const e of ctx.enemies){
    if(!spend())return null;if(e.u===victim)continue;
    if(e.u.name==='실반 고룡 방패기사'&&Number(e.u.hp)>0&&Math.abs(e.r-followup.tr)+Math.abs(e.c-followup.tc)===1)return null;
    if(!(Number(e.u.hp)>0&&Number(e.u.attacks??1)>0))continue;
    const mage=!!(e.u.isSpellcaster||monsterByName(e.u.name)?.isSpellcaster),fresh={...e.u,isSummonTurn:false,hasMovedThisTurn:false,remainingMove:Number(e.u.move||0)},range=Number(window.getEffectiveAttackRange(fresh,'path'));
    if(!Number.isFinite(range))return null;
    const power=mage?Math.floor((Number(e.u.atk)+1)/2):Number(e.u.atk)+1,hit=Math.max(1,power-Number(core.def||0));
    if(!Number.isFinite(hit))return null;
    const canReach=at=>(mage?primaries(at):[at]).some(q=>{const d=mage?Math.abs(e.r-q.r)+Math.abs(e.c-q.c):window.getAttackDistance(e.r,e.c,q.r,q.c,'path');return d<=range&&(!['siege','skySiege'].includes(e.u.abilityId)||d>=2);});
    if(canReach(entry.from))beforeFire+=hit;if(canReach(entry.pos))afterFire+=hit;
  }
  if(afterFire>=Number(core.hp)&&afterFire>beforeFire)return null;
  const saved=target.units;
  try{
    target.units=[];
    const next={...ctx,enemies:ctx.enemies.filter(e=>e.u!==victim),warning:(ctx.warning||[]).filter(e=>e.u!==victim),enemyPower:Math.max(0,Number(ctx.enemyPower||0)-v125Power(victim))};
    const metrics={...entry.metrics,threat:Math.max(0,Number(entry.metrics.threat)-removed),spend};
    const score=v125MoveScore(next,entry.from,entry.pos,[core],Number(entry.rawScore)+removed*1.6,metrics);
    return Number.isFinite(score)?score:null;
  }finally{target.units=saved;}
}

function v125AttackScore(ctx,action,score){
  if(!ctx||!Number.isFinite(score)||score<=0)return score;
  const target=ctx.b[action.tr]?.[action.tc],enemyBase=target&&((ctx.who===1&&target.type==='base_p2')||(ctx.who===2&&target.type==='base_p1'));
  if(enemyBase&&ctx.enemyBaseHp<=1)return score+100000;
  if(ctx.mode==='defend'&&!enemyBase&&Math.abs(action.tr-ctx.baseRow)<=3)return score+20;
  return score+(ctx.mode==='pressure'?3:ctx.mode==='assemble'?1:2);
}
function v125PlacementScore(player,r,c,snapshot=null){
  const ctx=snapshot||v125Context(player),at={r:Number(r),c:Number(c)};
  if(!Number.isFinite(at.r)||!Number.isFinite(at.c))return 0;
  if(ctx.mode==='assemble'||ctx.mode==='defend')return -v125Distance(at,ctx.rally)*5;
  if(ctx.mode==='advance'&&ctx.campaignActive&&ctx.reinforcementTarget)return -v125Distance(at,ctx.reinforcementTarget)*3;
  const near=ctx.own.length?Math.min(...ctx.own.map(x=>v125Distance(at,x))):0;
  return ctx.depth(at.r)*1.5-Math.max(0,near-2)*2;
}
window.__v125AIStrategy={context:v125Context,beginCombat:player=>v125Context(player,true),moveScore:v125MoveScore,detourProgress:v128AdvancePathProgress,withdrawalScore:v129WithdrawalScore,attackScore:v125AttackScore,placementScore:v125PlacementScore,volleyEscape:v150VolleyEscape,attackEscape:v152AttackEscape,postKillMoveScore:v153PostKillMoveScore,collateralSpellRisk:v154CollateralSpellRisk};

function banned(m){try{return !!(window.v214IsBanned&&window.v214IsBanned(m))||!!window.__v214BannedNames?.includes?.(m?.name);}catch(_){return false;}}
function monsterByName(name){return getRoster().find(m=>String(m?.name)===name)||null;}
function alreadyUsed(name,b){
  try{
    const st=typeof uniqueMonsterStates!=='undefined'?uniqueMonsterStates?.[name]:window.uniqueMonsterStates?.[name];
    if(Number(st?.countSummoned||0)>0||st?.hasBeenSummoned)return true;
  }catch(_){}
  for(const row of b||[])for(const cell of row||[])if((cell?.units||[]).some(u=>u.name===name))return true;
  return false;
}
function ownSpawnCells(player,b){
  const out=[];for(let r=0;r<b.length;r++)for(let c=0;c<(b[r]||[]).length;c++){
    const cell=b[r][c];if(!cell||cell.type!=='path'||(cell.units||[]).length)continue;
    if(Number(cell.createdBy||0)!==Number(player))continue;
    if(Number(player)===1?r<6:r>3)continue;
    out.push({r,c});
  }
  const forward=(x)=>Number(player)===2?x.r/9:(9-x.r)/9;
  const placementContext=v125Context(player);
  return out.sort((a,b)=>v125PlacementScore(player,b.r,b.c,placementContext)-v125PlacementScore(player,a.r,a.c,placementContext)||forward(b)-forward(a)||Math.abs(a.c-3.5)-Math.abs(b.c-3.5));
}
function cornersFor(b){return typeof window.__v172PlayableCornerCoords==='function'?window.__v172PlayableCornerCoords(b):(()=>{const h=b.length,w=Math.max(0,...b.map(row=>(row||[]).length));return h>=3&&w>=2?[[1,0],[1,w-1],[h-2,0],[h-2,w-1]]:[];})();}
function wyvernSacrifices(player,b){const out=[];for(const [r,c] of cornersFor(b)){const cell=b[r]?.[c],u=(cell?.units||[]).find(x=>Number(x.owner)===Number(player)&&Number(x.level)>=2&&Number(x.hp||0)>0);if(!u)return null;out.push({r,c,name:u.name,level:Number(u.level)});}if(new Set(out.map(x=>`${x.r},${x.c}`)).size!==4)return null;return out;}
function abyssSacrifices(player,b){const out=[],h=b?.length||0;for(let r=0;r<h;r++)for(let c=0;c<(b[r]||[]).length;c++){const cell=b[r][c],inMyRegion=Number(player)===1?r>=Math.max(0,h-4):r<Math.min(4,h);if(!inMyRegion||cell?.type!=='path')continue;for(const u of cell.units||[])if(Number(u.owner)===Number(player)&&Number(u.level)>=5&&Number(u.hp||0)>0)out.push({r,c,name:u.name,level:Number(u.level)});}out.sort((a,b)=>a.level-b.level||a.r-b.r||a.c-b.c);return out.length?[out[0]]:null;}
function closestEnemyDistance(pos,ctx){let best=99;for(const e of ctx.enemies)best=Math.min(best,Math.abs(pos.r-e.r)+Math.abs(pos.c-e.c));return best;}
function maySpecialSummon(player,kind,options={}){
  const ignoreAiPolicy=options?.ignoreAiPolicy===true;
  const who=Number(player),p=getPlayer(who),b=getBoard(),st=window.v215State;
  if(!p||!Array.isArray(b)||b.length<10||!st||st.stage!=='spend'||st.summonUsed)return null;
  const availableStars=typeof window.getAvailableStars==='function'?window.getAvailableStars(p):Math.max(0,Number(p.stars||0))+Math.max(0,Number(p.baseRewardStars||0));
  const needStars=kind==='abyss'?6:8,needEarth=kind==='abyss'?6:8;
  if(availableStars<needStars||Number(p.earth||0)<needEarth)return null;
  const name=kind==='abyss'?'심연의 대군주':'재앙날개 와이번',m=monsterByName(name);
  if(!m||banned(m)||alreadyUsed(name,b))return null;
  const places=ownSpawnCells(who,b),ctx=baseContext(who),hunter=profileForPlayer(who,true)==='nine_hunter';
  let sacrifices=null,place=null;
  if(kind==='abyss'){
    if(Number(p.hp)!==2||(!ignoreAiPolicy&&ctx.warning.length===0))return null;
    sacrifices=abyssSacrifices(who,b);if(!sacrifices)return null;
    place={r:sacrifices[0].r,c:sacrifices[0].c};
  }else{
    if(!places.length)return null;
    sacrifices=wyvernSacrifices(who,b);
    if(!sacrifices||(!ignoreAiPolicy&&ctx.warning.length>0))return null;
    place=places[0];
  }
  const dist=closestEnemyDistance(place,ctx),reachable=ctx.enemies.filter(e=>Math.abs(place.r-e.r)+Math.abs(place.c-e.c)<=Number(m.move||1)+Number(m.range||1)+1).length;
  if(kind==='wyvern'){
    const ordinaryVeryFavorable=(ctx.advantage>=15&&(reachable>0||ctx.enemyBaseHp<=1))||(ctx.enemyBaseHp<=1&&reachable>0&&ctx.advantage>=6);
    const hunterFavorable=ctx.advantage>=8||(ctx.enemyBaseHp<=1&&ctx.advantage>=2)||(reachable>=2&&ctx.advantage>=0);
    if(!ignoreAiPolicy&&(hunter?!hunterFavorable:!ordinaryVeryFavorable))return null;
  }
  let score;
  if(kind==='abyss')score=178+Math.min(28,ctx.warning.length*9)+Math.min(18,ctx.imminent.length*12)+(hunter?4:0);
  else if(hunter)score=132+Math.min(34,Math.max(0,ctx.advantage)*0.85)+Math.min(24,reachable*8)+(ctx.enemyBaseHp<=1?12:0);
  else score=82+Math.min(14,Math.max(0,ctx.advantage-15)*0.25)+Math.min(12,reachable*4)+(ctx.enemyBaseHp<=1?5:0);
  return {type:'specialSummon',kind,player:who,monster:m,placement:place,sacrifices,score,description:kind==='abyss'?'심연의 대군주 특수 소환 · Lv.5+ 제물 · 13칸 충격파 · 본진 대속': '재앙날개 와이번 특수 소환 · 사방의 제물 · 상하좌우 충격파',aiProfile:profileForPlayer(who),diagnostics:{advantage:Math.round(ctx.advantage),baseWarnings:ctx.warning.length,imminent:ctx.imminent.length,reachable,enemyBaseHp:ctx.enemyBaseHp,nearestEnemy:dist}};
}

function addCandidates(list,player){
  const out=Array.isArray(list)?list.slice():[];
  if(!window.v215State||window.v215State.stage!=='spend'||window.v215State.summonUsed)return out;
  if(!window.__operatorAiLabActive&&!window.__qaCPU(player))return out;
  for(const kind of ['abyss','wyvern']){const c=maySpecialSummon(player,kind);if(c)out.push(c);}
  return out.sort((a,b)=>Number(b.score||0)-Number(a.score||0));
}
function createSpecialSummon(cand,player,isLab,legalOnly=false){
  if(typeof window.__v182ApplySummonShockwave!=='function')return {ok:false,summary:'충격파 처리 기능이 준비되지 않아 특수 소환을 취소했습니다. 자원과 제물은 소모되지 않았습니다.'};
  const who=Number(player??cand?.player),kind=String(cand?.kind||''),p=getPlayer(who),b=getBoard();
  const fresh=maySpecialSummon(who,kind,legalOnly?{ignoreAiPolicy:true}:{});
  if(!fresh||!p||!b?.[Number(cand?.placement?.r)]?.[Number(cand?.placement?.c)])return {ok:false,summary:'특수 소환 조건이 실행 직전에 바뀌었습니다.'};
  const place={r:Number(cand.placement.r),c:Number(cand.placement.c)},cell=b[place.r][place.c];
  if(cell.type!=='path'||(kind==='wyvern'&&(Number(cell.createdBy||0)!==who||(cell.units||[]).length))||(kind==='abyss'&&!(fresh.sacrifices||[]).some(s=>s.r===place.r&&s.c===place.c))||Math.abs(place.r-fresh.placement.r)+Math.abs(place.c-fresh.placement.c)>0)return {ok:false,summary:'특수 소환 위치가 더 이상 유효하지 않습니다.'};
  let sacrifices=[];
  if(kind==='abyss'){sacrifices=abyssSacrifices(who,b)||[];if(!sacrifices||!sacrifices.length||sacrifices[0].r!==place.r||sacrifices[0].c!==place.c)return {ok:false,summary:'심연의 대군주를 위한 내 지역의 Lv.5 이상 제물 조건을 충족하지 않습니다.'};}
  else if(kind==='wyvern'){sacrifices=wyvernSacrifices(who,b)||[];if(sacrifices.length!==4)return {ok:false,summary:'재앙날개 와이번을 위한 플레이 영역 네 모서리의 제물 조건을 충족하지 않습니다.'};}
  const availableStars=typeof window.getAvailableStars==='function'?window.getAvailableStars(p):Math.max(0,Number(p.stars||0))+Math.max(0,Number(p.baseRewardStars||0));
  const needStars=kind==='abyss'?6:8,needEarth=kind==='abyss'?6:8;
  if(availableStars<needStars||Number(p.earth||0)<needEarth||window.v215State?.summonUsed)return {ok:false,summary:kind==='abyss'?'심연의 대군주 특수 소환에는 소환력 6·개척력 6·미사용 소환 기회가 필요합니다.':'재앙날개 와이번 특수 소환에는 소환력 8·개척력 8·미사용 소환 기회가 필요합니다.'};
  // Validate every sacrifice before spending resources, so a failed check cannot partially charge the player.
  for(const s of sacrifices){const sc=b[s.r]?.[s.c],minLevel=kind==='abyss'?5:2;const u=(sc?.units||[]).find(x=>Number(x.owner)===who&&Number(x.level)>=minLevel&&Number(x.hp||0)>0&&String(x.name)===String(s.name));if(!u)return {ok:false,summary:kind==='abyss'?'심연의 대군주의 제물 목록이 변경되었습니다.':'재앙날개 와이번의 제물 목록이 변경되었습니다.'};s.unit=u;}
  // Recheck the per-game unique flag by name without calling the ordinary Lv.9 lock guard.
  if(alreadyUsed(fresh.monster.name,b))return {ok:false,summary:'해당 특수 몬스터의 경기당 소환 기회를 이미 사용했습니다.'};
  if(typeof window.spendStars==='function'){if(!window.spendStars(p,needStars))return {ok:false,summary:'소환력 차감에 실패했습니다.'};}else p.stars=Number(p.stars||0)-needStars;
  p.life=p.stars;p.earth=Number(p.earth||0)-needEarth;if(kind==='abyss')p.hp=Math.max(0,Number(p.hp||0)-1);
  for(const s of sacrifices){const sc=b[s.r]?.[s.c],u=s.unit;if(sc&&u){const i=sc.units.indexOf(u);if(i>=0)sc.units.splice(i,1);}}
  const m=fresh.monster,u={...m,owner:who,hp:Number(m.maxHp||m.hp),maxHp:Number(m.maxHp||m.hp),remainingMove:Number(m.move||1),remainingAttacks:Number(m.attacks??1),hasMovedThisTurn:false,hasAttackedThisTurn:false,actionUsedThisTurn:false,isSummonTurn:false,baseAttackUsedThisTurn:false};
  cell.units=cell.units||[];cell.units.push(u);
  if(typeof window.markMonsterSummoned==='function')window.markMonsterSummoned([u]);else try{markMonsterSummoned([u]);}catch(_){}
  window.v215State.summonUsed=true;window.v215State.pendingSummonEarth=0;p.lastActionWasDice=false;p.lastDiceGain=0;
  window.__v182ApplySummonShockwave(u,kind,place.r,place.c);
  const summary=kind==='abyss'?'👁️ AI 심연의 대군주 소환 · Lv.5+ 제물 · 본진 HP −1 · 소환력 6·개척력 6 · 13칸 충격파':'🐉 AI 재앙날개 와이번 소환 · 네 모서리 제물 4마리 · 소환력 8·개척력 8 · 상하좌우 충격파';
  if(!isLab){
    if(typeof window.finishActionAndAutoTransition==='function')window.finishActionAndAutoTransition(summary);
    else {try{window.updateHUD?.();window.renderBoard?.();}catch(_){} }
  }
  return {ok:true,summary,unit:u};
}
// Replace the common picker with deterministic-cutoff selection for diagnostics and independent lab-side profiles.
window.__v171AIProfileDebug={pickFromRoll:profileFromRoll,commonProfiles:COMMON_PROFILES.slice(),rareProfile:null,rareProbability:0,commonProbability:0.25};
window.__v171SpecialWasUsed=(name)=>alreadyUsed(String(name||''),getBoard());
const previousStart=window.startGame;
if(typeof previousStart==='function'&&!previousStart.__v171ProfileWrap){
  const wrapped=function(vsAI,diff){const result=previousStart.apply(this,arguments);if(vsAI){const pick=String(window.__v130AIProfileName||window.__v130AIProfile?.profile||pickProfile());window.__v130AIProfileName=pick;if(window.__v130AIProfile)window.__v130AIProfile.profile=pick;}else {window.__v130AIProfileName=null;}return result;};
  wrapped.__v171ProfileWrap=true;window.startGame=wrapped;try{startGame=wrapped;}catch(_){}
}
// Wrap the shared live/observer candidate builder. In the observer, give each side its own profile and preference weights.
const previousBuild=window.buildSummonCandidates;
if(typeof previousBuild==='function'&&!previousBuild.__v171SpecialCandidates){
  const wrapped=function(player){
    let list=previousBuild.apply(this,arguments)||[];
    if(window.__operatorAiLabActive){
      const prof=profileForPlayer(player),p=getPlayer(player),stars=Number(p?.stars||0)+Number(p?.baseRewardStars||0);
      for(const c of list){if(c?.type!=='summon'||!c.monster)continue;const lv=Number(c.monster.level||1),count=Number(c.count||1);let add=0;
        if(prof==='swarm'){if(lv<=2&&count>=3)add+=10+Math.min(5,(count-3)*1.5);if(lv>=6&&lv<=8&&Number(c.monster.level)>=6)add-=2;}
        else if(prof==='balanced'){if(lv>=5&&lv<=8&&stars>=5)add+=8;if(lv<=2&&count>=3)add-=2;}
        else if(prof==='elite'){if(lv>=7&&lv<=8)add+=stars>=6?22:16;else if(lv===6)add+=stars>=6?16:10;if(stars>=6&&lv<=2)add-=count>=3?16:7;}
        else if(prof==='counter'){const ctx=baseContext(player);if(ctx.enemies.some(e=>Number(e.u.level)>=6)&&lv>=6&&lv<=8)add+=10;if(ctx.warning.length&&Number(c.monster.def||0)>=2)add+=7;}
        else if(prof==='nine_hunter'){if(lv>=7&&lv<=8)add+=stars>=6?21:15;else if(lv===6)add+=stars>=6?15:9;if(stars>=6&&lv<=2)add-=count>=3?13:6;}
        c.score=Number(c.score||0)+add;
      }
    }
    list=addCandidates(list,player);
    return list;
  };
  wrapped.__v171SpecialCandidates=true;window.buildSummonCandidates=wrapped;try{buildSummonCandidates=wrapped;}catch(_){}
}
window.__v171ApplySpecialSummon=(cand,player,isLab=false,legalOnly=false)=>createSpecialSummon(cand,player,isLab,legalOnly);
const previousApply=window.v19ApplyAIAction;
if(typeof previousApply==='function'&&!previousApply.__v171SpecialApply){
  const wrapped=function(cand){if(cand?.type==='specialSummon'){
    const r=createSpecialSummon(cand,cand.player||2,false);
    if(!r.ok){try{window.finishActionAndAutoTransition?.('[AI 판단] 실행 조건 재확인 후 다음 단계로 이동');}catch(_){} }
    return r.ok;
  }return previousApply.apply(this,arguments);};
  wrapped.__v171SpecialApply=true;window.v19ApplyAIAction=wrapped;try{v19ApplyAIAction=wrapped;}catch(_){}
}
// The observer has a separate executor, so teach it to apply the same special summon action type.
function profileFromSeed(seed,player){let x=((Number(seed)>>>0)^Math.imul(Number(player)||1,0x9e3779b9))>>>0;if(!x)x=0x6d2b79f5;x^=x<<13;x^=x>>>17;x^=x<<5;return profileFromRoll((x>>>0)/4294967296);}
function profileLabel(profile){return ({swarm:'저비용 압박형',balanced:'균형 전개형',elite:'고급 전력 중심형',counter:'상대 대응형',nine_hunter:'9레벨 적극 공략형'})[profile]||String(profile||'미확인');}
function freshLabProfileSeed(){try{const a=new Uint32Array(1);crypto.getRandomValues(a);return (a[0]%2147483646)+1;}catch(_){return Math.floor(Math.random()*2147483646)+1;}}
const previousWatchStart=window.operatorAiLabStartWatch;
if(typeof previousWatchStart==='function'&&!previousWatchStart.__v172ProfileWrap){
  const wrapped=async function(){
    const auto=document.getElementById('lab-auto-seed'),input=document.getElementById('lab-seed'),restoreAuto=!!auto?.checked;
    if(restoreAuto&&input){input.value=String(freshLabProfileSeed());auto.checked=false;}
    const seed=Number(input?.value)||104210;
    window.__v171AILabProfiles={1:profileFromSeed(seed,1),2:profileFromSeed(seed,2)};
    window.__v171AIProfileLabels={1:profileLabel(window.__v171AILabProfiles[1]),2:profileLabel(window.__v171AILabProfiles[2])};
    try{const pending=previousWatchStart.apply(this,arguments);if(restoreAuto&&auto)auto.checked=true;return await pending;}finally{if(restoreAuto&&auto)auto.checked=true;}
  };
  wrapped.__v172ProfileWrap=true;window.operatorAiLabStartWatch=wrapped;
}
// Work e6: a bounded live-game saving choice, independent of difficulty.
// Expected summon power is +2 per roll, never promised. Elite can look ahead within two waits.
const reserveCounts={1:0,2:0};
function reserveCost(c){return c.type==='specialSummon'?(c.kind==='abyss'?6:8):Number(c.cost||0);}
function reserveCandidate(player,list){
  const who=Number(player),st=window.v215State,p=getPlayer(who);
  if(!window.__qaCPU(player)||!(typeof isAI!=='undefined'&&isAI)||Number(currentPlayer)!==who||st?.stage!=='spend'||st.summonUsed||!p)return null;
  const profile=profileForPlayer(who,true),ctx=baseContext(who),own=[];
  for(const row of ctx.b)for(const cell of row||[])for(const u of cell?.units||[])if(Number(u.owner)===who&&Number(u.hp)>0)own.push(u);
  const stars=typeof getAvailableStars==='function'?Number(getAvailableStars(p)):Number(p.stars||0)+Number(p.baseRewardStars||0);
  const canReachBase=ctx.enemies.some(e=>Math.min(Math.abs(e.r-ctx.baseRow)+Math.abs(e.c-3),Math.abs(e.r-ctx.baseRow)+Math.abs(e.c-4))<=Math.max(0,Number(e.u.move)||0)+Math.max(1,Number(e.u.range)||1));
  if(profile==='swarm'||canReachBase||ctx.warning.length||!own.length||stars<2||stars>=8||reserveCounts[who]>=2||list.some(c=>c.type==='specialSummon'))return null;
  const supportPlan=v125Context(who);
  if((profile==='elite'||profile==='nine_hunter')&&supportPlan.campaignActive&&supportPlan.mode==='advance'&&list.some(c=>c.type==='summon'))return null;
  const ownLow=own.filter(u=>Number(u.level)<=2).length,ownHigh=own.some(u=>Number(u.level)>=4);
  const enemyHigh=ctx.enemies.some(e=>Number(e.u.level)>=6),enemyLow=ctx.enemies.filter(e=>Number(e.u.level)<=2).length;
  if(profile==='balanced'&&(ownLow<3||ownHigh))return null;
  if(profile==='counter'&&!enemyHigh&&enemyLow<4)return null;
  function goal(c){
    const lv=Number(c.monster?.level||0);
    if(profile==='nine_hunter')return c.type==='specialSummon';
    if(c.type!=='summon'||Number(c.count)!==1)return false;
    if(profile==='balanced')return lv>=4&&lv<=8;
    if(profile==='counter')return (enemyHigh&&lv>=6&&lv<=8)||(enemyLow>=4&&!!c.monster?.antiSwarmSplash);
    return lv>=6&&lv<=8;
  }
  const savedStars=p.stars,savedLife=p.life,savedEarth=p.earth,hadEarth=Object.prototype.hasOwnProperty.call(p,'earth');
  // Elite may start a two-roll plan, but only within the existing remaining wait budget.
  // +2 summon power is an estimate; +1 earth is the minimum next die gain. Neither is granted here.
  const preparing=profile==='elite'||profile==='nine_hunter';
  const horizons=preparing?[1,2].filter(n=>n<=2-Number(reserveCounts[who]||0)):[1];
  let target=null;
  try{
    for(const rolls of horizons){
      const gain=2*rolls;
      p.stars=Math.min(8,Number(savedStars||0)+gain);p.life=p.stars;
      if(preparing)p.earth=Math.min(8,Math.max(0,Number(savedEarth)||0)+rolls);
      const future=window.buildSummonCandidates(who)||[];
      target=future.filter(c=>goal(c)&&reserveCost(c)>stars&&reserveCost(c)<=stars+gain).sort((a,b)=>(Number(b.type==='specialSummon')-Number(a.type==='specialSummon'))||Number(b.score)-Number(a.score))[0]||null;
      if(target)break;
    }
  }finally{
    p.stars=savedStars;p.life=savedLife;
    if(preparing){if(hadEarth)p.earth=savedEarth;else delete p.earth;}
  }
  if(!target)return null;
  if(target.type!=='specialSummon'&&list.some(c=>goal(c)))return null; // Use an available regular goal; feasible special9 may still justify saving.
  const best=Math.max(0,...list.map(c=>Number(c.score)||0));
  return {type:'reserve',player:who,score:best+1,target:{name:target.monster.name,level:Number(target.monster.level),cost:reserveCost(target),method:target.method||target.kind},profile,description:`${target.monster.name} 준비 · 소환력 ${stars} 유지 · 다음 자원 굴림 뒤 재평가`};
}
const beforeReserveCandidates=window.v19GetActionCandidates;
if(typeof beforeReserveCandidates==='function'){
  const wrapped=function(player){const list=beforeReserveCandidates.apply(this,arguments)||[];const reserve=reserveCandidate(player,list);return reserve?[reserve,...list].sort((a,b)=>Number(b.score)-Number(a.score)):list;};
  window.v19GetActionCandidates=wrapped;try{v19GetActionCandidates=wrapped;}catch(_){}
}
const beforeReserveApply=window.v19ApplyAIAction;
if(typeof beforeReserveApply==='function'){
  const wrapped=function(cand){
    const who=Number(currentPlayer);
    if(cand?.type==='reserve'){
      if(Number(cand.player)!==who||!(typeof isAI!=='undefined'&&isAI)||phase!=='action'||window.v215State?.stage!=='spend'||window.v215State.summonUsed)return false;
      const list=beforeReserveCandidates.call(this,who,null)||[],fresh=reserveCandidate(who,list);
      if(!fresh||fresh.target.name!==cand.target?.name){
        const fallback=list.filter(c=>c&&Number.isFinite(Number(c.score))).sort((a,b)=>Number(b.score)-Number(a.score))[0];
        if(fallback)return wrapped.call(this,fallback);
        if(window.v215State?.stage==='spend')window.v215StartCombat?.();
        return false;
      }
      reserveCounts[who]++;
      // Work e8: keep future targets out of public match logs; external QA probes record plans.
      window.v215StartCombat();return true;
    }
    const beforeUnits=cand?.type==='summon'?new Set(getBoard().flatMap(row=>row.flatMap(cell=>cell?.units||[]))):null;
    const result=beforeReserveApply.apply(this,arguments);
    const summoned=beforeUnits&&getBoard().some(row=>row.some(cell=>(cell?.units||[]).some(u=>Number(u.owner)===who&&!beforeUnits.has(u))));
    if(summoned||(cand?.type==='specialSummon'&&result===true))reserveCounts[who]=0;
    return result;
  };
  window.v19ApplyAIAction=wrapped;try{v19ApplyAIAction=wrapped;}catch(_){}
}
// Research recovery input: sample real available actions once at the resource/combat boundary.
// Candidate queries are outside context evaluation, avoiding recursive strategy queries.
const beforeRecoveryCombat=window.v215StartCombat;
if(typeof beforeRecoveryCombat==='function')window.v215StartCombat=function(){
  const who=Number(currentPlayer),b=getBoard();
  let table=v126RecoveryInputs.get(b);if(!table){table=new Map();v126RecoveryInputs.set(b,table);}table.delete(who);
  if(isAI&&window.v215State?.stage==='spend'&&!window.v215State.summonUsed){
    const c=v125Context(who,false);
    if(c.campaignWithdrawn&&c.mode==='assemble'&&c.readyCore.length&&c.ownPower>=c.enemyPower*1.10){
      const list=window.v19GetActionCandidates(who)||[];
      table.set(who,{serial:Number(window.__v11086TurnSerial),stars:Number(c.p.stars||0),earth:Number(c.p.earth||0),blocked:!list.some(x=>['summon','specialSummon','build'].includes(x.type))});
    }
  }
  return beforeRecoveryCombat.apply(this,arguments);
};
const beforeReserveStart=window.startGame;
if(typeof beforeReserveStart==='function'){
  const wrapped=function(){reserveCounts[1]=reserveCounts[2]=0;v126Campaigns=new WeakMap();return beforeReserveStart.apply(this,arguments);};
  window.startGame=wrapped;try{startGame=wrapped;}catch(_){}
}

// Append AI-specific rules to the rulebook and a version note without overwriting previous history.
const previousRules=window.openRulebook;
if(typeof previousRules==='function'&&!previousRules.__v171Rulebook){const wrapped=function(){const result=previousRules.apply(this,arguments);const box=document.getElementById('rulebook-content');if(box&&!box.querySelector('#v171-ai-lv9-rules')){const sec=document.createElement('section');sec.id='v171-ai-lv9-rules';sec.innerHTML='<hr><h3>v1.10.71 · AI 성향과 특수 9레벨 소환</h3><p><b>성향 확률:</b> 저비용 압박형·균형 전개형·고레벨 전력 중심형(Lv.6~8)·상대 대응형은 각각 23.75%로 동일하게 선택됩니다. 신규 9레벨 적극 공략형은 5% 확률로만 선택됩니다. 난이도와 관계없이 이 성향 분포는 같습니다.</p><p><b>9레벨 적극 공략형:</b> 일반 소환 제한은 바꾸지 않고, 조건을 충족하면 재앙날개 와이번·심연의 대군주 특수 소환을 더 적극적으로 평가합니다. 다른 네 성향도 9레벨을 완전히 배제하지는 않지만, 매우 유리한 전황에서만 고려합니다.</p><p><b>전황 판단:</b> 재앙날개 와이번은 본진 체력을 소모하지 않습니다. AI는 적이 자기 본진 가까이 진입해 있으면 공격용 소환을 보류하고, 성향과 전황에 따라 유리한 공격 기회에서 소환을 검토합니다. 심연의 대군주는 본진 HP가 정확히 2이고 적이 전진해 있을 때 방어 목적을 우선 평가합니다.</p><p><b>공통 조건:</b> 양쪽 모두 자기 본진에 가까운 4줄의 빈 아군 생성 길 한 곳을 사용합니다. 재앙날개 와이번은 소환력 8·개척력 8과 플레이 영역 네 모서리의 아군 Lv.2 이상 몬스터 4마리를 소모하며 본진 체력은 소모하지 않습니다. 심연의 대군주는 본진 HP가 정확히 2일 때 본진 HP 1·소환력 6·개척력 6을 지불합니다. 특수 소환은 해당 턴의 소환 기회를 사용하며, 소환 턴 행동은 기존 특수 소환 규칙을 유지합니다.</p>';box.appendChild(sec);}return result;};wrapped.__v171Rulebook=true;window.openRulebook=wrapped;try{openRulebook=wrapped;}catch(_){} }
const log=document.getElementById('changelog-box');if(log&&!document.getElementById('v171-changelog')){const e=document.createElement('div');e.id='v171-changelog';e.style.cssText='padding:8px 0 12px;border-bottom:1px solid #334155';e.innerHTML='<b>ver. 1.10.71 · AI 9레벨 전략과 희귀 성향</b><br>• 기존 네 성향은 각각 23.75%로 균등 선택, 신규 9레벨 적극 공략형은 5%로 낮게 선택합니다. 난이도별 확률 편향은 제거했습니다.<br>• 고레벨 전력 중심형의 고레벨 보너스는 Lv.6~8에만 적용합니다. Lv.9는 다른 성향에서 평상시 자동 가점을 받지 않고, 전황이 매우 유리할 때만 전략 후보가 됩니다.<br>• AI가 특수 9레벨 소환의 조건·본진 안전·전황을 평가하고 실제 실행합니다. AI 대 AI 관전 모드에도 플레이어별 성향과 특수 소환을 연결했습니다.<br>• 재앙날개 와이번은 소환 뒤 본진 HP 2 이하가 되는 선택(소환 전 HP 4 이하)을 피하고 본진 근처에 적이 침투한 상황을 피합니다. 심연의 대군주는 본진 HP 2에서 적이 다가올 때 방어 후보로 평가합니다.';log.insertBefore(e,log.firstChild);}
const ver=document.querySelector('.version');if(ver)ver.textContent='ver. '+VERSION+' OPERATOR · AI 9레벨 전략';document.title='브린홀트의 유희 · v'+VERSION+' · AI 9레벨 전략';const h=document.querySelector('h1');if(h)h.innerHTML=h.innerHTML.replace(/1\.10\.\d+/g,VERSION);
window.__v171Audit={version:VERSION,profileDistribution:{nineHunter:0.10,eachCommon:0.225},eliteLevels:[6,7,8],mainSpecialSummon:true,labProfilesPerPlayer:true,batchSimulatorSpecialSummon:false};
})();
