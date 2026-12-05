
(function(){
'use strict';
const COST_BUILD={1:1,2:3,3:5,4:8}, COST_DESTROY={1:1,2:3,3:4,4:6,5:8};
const state=window.v215State;
function ownPlayer(player){return Number(player)===1?p1:p2;}
function cellHasPathOrOwnBase(r,c,player){
  for(const n of (typeof NEIGHBORS4!=='undefined'?NEIGHBORS4:[{r:1,c:0},{r:-1,c:0},{r:0,c:1},{r:0,c:-1}])){
    const rr=r+n.r,cc=c+n.c;if(rr<0||rr>=10||cc<0||cc>=8)continue;
    const t=board[rr]?.[cc];if(!t)continue;
    if(t.type==='path'||t.type==='base_p1'||t.type==='base_p2')return true;
  }
  return false;
}
// Strict cube-net rule: all six cells must be empty. Allied path reuse is deliberately forbidden.
const strictNetCheck=(r,c,shape,player)=>{
  let fits=true,anchored=false;
  for(const off of shape||[]){
    const rr=r+off.r,cc=c+off.c;
    if(rr<0||rr>=10||cc<0||cc>=8){fits=false;continue;}
    const t=board[rr]?.[cc];if(!t||t.type!=='empty')fits=false;
    if(off.r===0&&off.c===0){
      if(typeof territoryContains==='function'&&!territoryContains(rr,player))fits=false;
      for(const n of (typeof NEIGHBORS4!=='undefined'?NEIGHBORS4:[{r:1,c:0},{r:-1,c:0},{r:0,c:1},{r:0,c:-1}])){
        const ar=rr+n.r,ac=cc+n.c;if(ar<0||ar>=10||ac<0||ac>=8)continue;
        const near=board[ar]?.[ac];if(near&&(near.type==='path'||near.type==='base_p1'||near.type==='base_p2'))anchored=true;
      }
    }
  }
  return {isValid:fits&&anchored,anchorTouchesOwnField:anchored};
};
const oldDetailed=window.checkNetValidityDetailed;
if(typeof oldDetailed==='function')window.checkNetValidityDetailed=function(r,c,shape,options={}){
  const purpose=options?.purpose||(pendingSummonData?.isPathOnly?'pathOnly':'summon');
  if(purpose!=='summon')return oldDetailed.apply(this,arguments);
  return strictNetCheck(r,c,shape,currentPlayer);
};
const oldForPlayer=window.checkNetValidityForPlayer;
if(typeof oldForPlayer==='function')window.checkNetValidityForPlayer=function(r,c,shape,player,purpose='pathOnly'){
  if(purpose!=='summon')return oldForPlayer.apply(this,arguments);
  return strictNetCheck(r,c,shape,Number(player)).isValid;
};

// Path creation is capped at four tiles per player turn. The cumulative schedule is 1 / 3 / 5 / 8 Earth.
// Since a full six-cell net cannot fit under that cap, terrain-only net expansion is disabled; summoning nets remain unchanged.
function buildCount(){return Math.max(0,Number(state?.createdThisTurn||0));}
function marginalBuildCost(n){const before=buildCount(),after=before+n;if(after>4)return Infinity;return (COST_BUILD[after]||0)-(COST_BUILD[before]||0);}
const oldSingle=window.actionStartSinglePath;
if(typeof oldSingle==='function')window.actionStartSinglePath=function(){
  if(state&&state.stage==='spend'&&buildCount()>=4){alert('이번 턴에는 길을 최대 4칸까지 만들 수 있습니다.');return;}
  return oldSingle.apply(this,arguments);
};
const oldNetPath=window.actionOpenNetSelector;
if(typeof oldNetPath==='function')window.actionOpenNetSelector=function(isForPathOnly=false){
  if(isForPathOnly){alert('길 생성은 이번 턴 최대 4칸까지입니다. 정식 6칸 전개도는 소환에만 사용할 수 있습니다.');return;}
  return oldNetPath.apply(this,arguments);
};
const oldClick=window.onCellClick;
if(typeof oldClick==='function')window.onCellClick=function(r,c){
  if(phase==='single_path_select'&&state&&state.stage==='spend'){
    if(buildCount()>=4){alert('이번 턴에는 길을 최대 4칸까지 만들 수 있습니다.');return;}
    const cost=marginalBuildCost(1),p=ownPlayer(currentPlayer),cell=board[r]?.[c];
    if(!cell||cell.type!=='empty'){return oldClick.apply(this,arguments);}
    if(!cellHasPathOrOwnBase(r,c,currentPlayer)){return oldClick.apply(this,arguments);}
    if((Number(p.earth)||0)<cost){alert(`길 ${buildCount()+1}번째 칸 생성에는 개척력 ${cost}개가 필요합니다. 현재 ${p.earth||0}개입니다.`);return;}
  }
  return oldClick.apply(this,arguments);
};
const oldFinish=window.finishActionAndAutoTransition;
if(typeof oldFinish==='function')window.finishActionAndAutoTransition=function(summaryLog,isDiceAction=false){
  const msg=String(summaryLog||'');
  if(state&&!window.__v1109BuildCostAlreadyPaid&&!isDiceAction&&/길\s*생성/.test(msg)&&!/전개도/.test(msg)){
    const n=Math.max(1,Number((msg.match(/(?:생성|확장)\s*(\d+)\s*칸|(\d+)\s*칸\s*(?:생성|확장)/)||[]).slice(1).find(Boolean)||1));
    const before=buildCount(),after=before+n;
    if(after>4){alert('이번 턴에는 길을 최대 4칸까지 만들 수 있습니다.');return;}
    const marginal=(COST_BUILD[after]||0)-(COST_BUILD[before]||0);
    // The legacy finisher deducts n Earth. Pre-adjust to make the net deduction equal the cumulative cost schedule.
    const p=ownPlayer(currentPlayer);p.earth=Number(p.earth||0)-(marginal-n);
  }
  return oldFinish.apply(this,arguments);
};

// Legacy fallback: charge terrain destruction by the same 1/3/4/6/8 function as the player action.
if(typeof oldFinish==='function'){
  const currentFinish=window.finishActionAndAutoTransition;
  window.finishActionAndAutoTransition=function(summaryLog,isDiceAction=false){
    const msg=String(summaryLog||'');
    if(state&&!isDiceAction&&/길 파괴|전술 길 파괴/.test(msg)&&!window.__v1101DestroyCostAlreadyPaid){
      const m=msg.match(/(\d+)\s*칸/);const n=Math.max(1,Math.min(5,Number(m?.[1]||1)));const cost=COST_DESTROY[n];
      const p=ownPlayer(currentPlayer);p.earth=Number(p.earth||0)-cost; // apply the same full cost as the human selection handler
      window.__v1101DestroyCostAlreadyPaid=true;
      try{return currentFinish.apply(this,arguments);}finally{window.__v1101DestroyCostAlreadyPaid=false;}
    }
    return currentFinish.apply(this,arguments);
  };
}

// Isolation damage is checked at the actual combat-phase boundary, after resource actions.
// Each living monster on a path with no orthogonal path/own-base neighbor loses exactly 1 current HP.
function applyIsolationDamage(){
  if(!Array.isArray(board)||!state)return;
  const isolated=[];
  for(let r=0;r<10;r++)for(let c=0;c<8;c++){
    const cell=board[r]?.[c];if(cell?.type!=='path'||!Array.isArray(cell.units)||!cell.units.some(u=>Number(u.owner)===Number(currentPlayer)))continue;
    const owner=Number(cell.units.find(u=>Number(u.owner)===Number(currentPlayer))?.owner||currentPlayer);
    let connected=false;
    for(const n of (typeof NEIGHBORS4!=='undefined'?NEIGHBORS4:[{r:1,c:0},{r:-1,c:0},{r:0,c:1},{r:0,c:-1}])){
      const rr=r+n.r,cc=c+n.c;if(rr<0||rr>=10||cc<0||cc>=8)continue;
      const t=board[rr]?.[cc];if(t&&(t.type==='path'||t.type===(owner===1?'base_p1':'base_p2'))){connected=true;break;}
    }
    if(!connected)isolated.push({r,c,cell});
  }
  for(const x of isolated){
    const victims=x.cell.units.filter(u=>Number(u.owner)===Number(currentPlayer));
    for(const u of victims){
      if(!x.cell.units.includes(u)||Number(u.hp||0)<=0)continue;
      u.hp=Number(u.hp||0)-1;
      if(u.hp<=0){
        if(window.__v1108RecordState&&!window.__v1108RecordState.done)window.__v1108RecordState.deaths++;
        x.cell.units.splice(x.cell.units.indexOf(u),1);
        if(Number(u.level)>=4&&typeof uniqueMonsterStates!=='undefined')uniqueMonsterStates[u.name]={...(uniqueMonsterStates[u.name]||{}),isAlive:false,cooldown:2};
        logMessage(`☠️ 고립 피해: ${u.name} 사망 (${x.r+1}, ${String.fromCharCode(65+x.c)})`,Number(u.owner));
      }else logMessage(`⚠️ 고립 피해: ${u.name} HP ${u.hp} (${x.r+1}, ${String.fromCharCode(65+x.c)})`,Number(u.owner));
    }
  }
}
const oldStartCombat=window.v215StartCombat;
if(typeof oldStartCombat==='function')window.v215StartCombat=function(){
  if(state?.stage!=='spend')return;
  if(!window.__v1109IsolationHandled)window.applyIsolationDamage();
  if(p1.hp<=0||p2.hp<=0){if(typeof checkWinConditions==='function')checkWinConditions();return;}
  return oldStartCombat.apply(this,arguments);
};

// Persistent status strip outside the board column, and a read-position-aware log that does not yank readers back down.
function ensureStatusStrip(){
  const game=document.getElementById('game-screen');if(!game)return;
  let strip=document.getElementById('v1108-status-strip');if(!strip){strip=document.createElement('div');strip.id='v1108-status-strip';const target=game.querySelector('.game-layout')||game.firstElementChild||game;game.insertBefore(strip,target);}
  const p=ownPlayer(currentPlayer),stage=state?.stage||phase||'action';
  const label=stage==='combat'?'전투 단계':stage==='spend'?'자원 사용 단계':stage==='roll'?'자원 굴림':'진행 중';
  strip.innerHTML=`P${currentPlayer} 차례 · ${label}<div class="sub">소환력 ${Number(p?.stars||0)} · 개척력 ${Number(p?.earth||0)}${stage==='spend'?' · 전투 시작 전에 자원 행동을 마치세요.':''}</div>`;
  strip.style.display='block';
}
const oldHUD=window.updateHUD;if(typeof oldHUD==='function')window.updateHUD=function(){const v=oldHUD.apply(this,arguments);ensureStatusStrip();return v;};
const oldRender=window.renderBoard;if(typeof oldRender==='function')window.renderBoard=function(){const out=oldRender.apply(this,arguments);ensureStatusStrip();
  if(state?.stage==='spend'){
    for(let r=0;r<10;r++)for(let c=0;c<8;c++){
      const cell=board[r]?.[c];if(cell?.type!=='path'||!cell.units?.length)continue;
      let connected=false;for(const n of (typeof NEIGHBORS4!=='undefined'?NEIGHBORS4:[{r:1,c:0},{r:-1,c:0},{r:0,c:1},{r:0,c:-1}])){const rr=r+n.r,cc=c+n.c;if(rr<0||rr>=10||cc<0||cc>=8)continue;const t=board[rr]?.[cc];if(t&&(t.type==='path'||t.type===(currentPlayer===1?'base_p1':'base_p2'))){connected=true;break;}}
      if(!connected){const el=document.querySelector(`#game-grid .cell[data-r="${r}"][data-c="${c}"]`);if(el&&!el.querySelector('.v1108-isolated-badge')){const b=document.createElement('span');b.className='v1108-isolated-badge';b.textContent='고립 · 전투 전 각 몬스터 HP −1';el.appendChild(b);}}
    }
  }
  return out;
};
const log=document.getElementById('game-log');
if(log){let wasAtBottom=true;const nearBottom=()=>log.scrollHeight-log.scrollTop-log.clientHeight<28;log.addEventListener('scroll',()=>{wasAtBottom=nearBottom();log.classList.toggle('v1108-reading',!wasAtBottom);},{passive:true});const obs=new MutationObserver(()=>{if(!window.dttRecordUI&&wasAtBottom&&!log.querySelector("details[open]"))log.scrollTop=log.scrollHeight;});obs.observe(log,{childList:true,subtree:true});}

// Correct known outdated wizard-range copy in the roster/rulebook/tutorial without touching combat rules.
function correctVisibleCopy(root=document){
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
  while((n=walker.nextNode())){
    if(!n.nodeValue)continue;
    const before=n.nodeValue;
    const after=before.replace(/사거리\s*\+1\s*보너스\s*적용/g,'이동 후 유효 사거리 적용').replace(/시작 면은 아군 길 또는 본진에 연결/g,'시작 면은 자기 영역 안에 두고, 상하좌우의 어느 플레이어 길 또는 본진에 연결').replace(/럭키스트라이크는 6만 성공/g,'럭키스트라이크 성공 확률은 공격력과 방어력 차이에 따라 달라집니다.');
    if(after!==before)n.nodeValue=after;
  }
}
correctVisibleCopy();
const copyObserver=new MutationObserver(()=>correctVisibleCopy());
if(document.body)copyObserver.observe(document.body,{childList:true,subtree:true,characterData:true});
})();
