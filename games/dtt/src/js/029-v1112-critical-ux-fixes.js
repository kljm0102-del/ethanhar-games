
(function(){
'use strict';
const VERSION='v1.10.12';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));

// Compact cell UI: keep icon/HP visible; detailed movement and attack counts remain in the hover/card UI.
const style=document.createElement('style');style.id='v1112-ux-style';style.textContent=`
.v1112-die-life{color:#c4b5fd;text-shadow:0 0 12px #a78bfa99;margin-right:18px}.v1112-die-earth{color:#7dd3fc;text-shadow:0 0 12px #38bdf899}
#game-grid .cell .unit-counter{display:none!important}
#game-grid .cell{overflow:visible;position:relative}
#game-grid .cell.isolation-warning-cell{background:#4c1d2b!important;box-shadow:inset 0 0 0 2px #fb7185,0 0 10px #fb718544!important;z-index:3}
#game-grid .cell.isolation-warning-cell::after{content:'고립';position:absolute;top:1px;left:1px;padding:1px 3px;border-radius:3px;background:#9f1239;color:#fff1f2;font-size:8px;line-height:1.2;font-weight:900;pointer-events:none;z-index:8}
#info-panel .v1112-isolation-alert{display:block;margin:0 0 6px;padding:7px 9px;border-radius:6px;background:#7f1d1d;border-left:4px solid #fb7185;color:#fff1f2;font-size:14px;font-weight:900;line-height:1.35}
#info-panel .v1112-cell-coord{display:block;color:#93c5fd;font-size:11px;font-weight:900;margin-bottom:4px}
#game-coordinate-frame .v1112-ban-info{width:22px;height:22px;padding:0;margin:0;border-radius:50%;font-size:14px;line-height:20px;background:#334155;border:1px solid #94a3b8;color:#e2e8f0;cursor:pointer}
#v1107-ban-toast{pointer-events:auto!important;inset:0!important;top:0!important;left:0!important;transform:none!important;width:100vw!important;max-height:100vh!important;display:none;overflow:auto;background:rgba(2,6,23,.25)}
#v1107-ban-toast .v1107-ban-card{pointer-events:auto;width:min(760px,94vw);margin:3.5vh auto 0;max-height:88vh;overflow:auto}
#v1112-ban-help{position:relative;z-index:12001}
#v1112-spell-hint{padding:8px 10px;margin:5px 0;border:1px solid #a78bfa;border-radius:8px;background:#2e1065;color:#ede9fe;font-size:12px;font-weight:800;line-height:1.45}
#game-grid .cell.spell-secondary-target{outline:3px solid #c4b5fd!important;outline-offset:-4px;background:#5b21b6!important;cursor:crosshair!important;box-shadow:inset 0 0 10px #c4b5fd66!important}
#game-grid .cell .v1112-hit-shake{display:inline-block;animation:v1112-hit-shake .32s ease-in-out 1}
#game-grid .cell.v1112-ground-hit{outline:3px solid #fbbf24!important;outline-offset:-4px;animation:v1112-ground-flash .32s ease-out 1}
@keyframes v1112-hit-shake{0%,100%{transform:translateX(0) rotate(0)}20%{transform:translateX(-3px) rotate(-5deg)}45%{transform:translateX(3px) rotate(5deg)}70%{transform:translateX(-2px) rotate(-3deg)}}
@keyframes v1112-ground-flash{0%{filter:brightness(1)}35%{filter:brightness(1.8)}100%{filter:brightness(1)}}
#v1112-match-end{position:fixed;inset:0;z-index:40000;display:none;align-items:center;justify-content:center;padding:16px;background:#020617d9}
#v1112-match-end .panel{width:min(520px,96vw);max-height:88vh;overflow:auto;padding:20px;border-radius:16px;border:1px solid #475569;background:linear-gradient(145deg,#111827,#0f172a);color:#e5e7eb;box-shadow:0 25px 80px #000b}
#v1112-match-end h2{margin:0 0 12px;font-size:24px}
#v1112-match-end .stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:12px 0 18px}
#v1112-match-end .stat{padding:9px;border-radius:8px;background:#1e293b;font-size:12px;color:#cbd5e1}
#v1112-match-end .stat b{display:block;margin-top:3px;font-size:16px;color:#f8fafc}
#v1112-match-end .actions{display:grid;grid-template-columns:1fr;gap:8px}
#v1112-records-modal{position:fixed;inset:0;z-index:40001;display:none;align-items:center;justify-content:center;padding:14px;background:#020617d9}
#v1112-records-modal .panel{width:min(760px,97vw);max-height:88vh;overflow:auto;padding:16px;border-radius:14px;border:1px solid #475569;background:#111827;color:#e5e7eb}
#v1112-records-modal .record{padding:10px 0;border-bottom:1px solid #334155;font-size:12px;line-height:1.6}
#v1108-menu-extras #v1108-rematch-same,#v1108-menu-extras #v1108-rematch-new,#v1108-menu-extras #v1108-records-btn,#v1108-menu-extras #v1108-records-body{display:none!important}
#v1112-recent-records-button{width:100%;margin-top:8px;background:#334155;border:1px solid #64748b}
@media(max-width:560px){#v1112-match-end .panel{padding:15px}#v1112-match-end h2{font-size:21px}.v1112-die-life{color:#c4b5fd;text-shadow:0 0 12px #a78bfa99;margin-right:18px}.v1112-die-earth{color:#7dd3fc;text-shadow:0 0 12px #38bdf899}
#game-grid .cell .unit-counter{display:none!important}}
`;document.head.appendChild(style);

// Correct isolation by the unit owner's own base, not by whichever player happens to be taking a turn.
function isolatedForOwner(r,c,owner){
  const cell=board?.[r]?.[c];if(!cell||cell.type!=='path')return false;
  const dirs=[[-1,0],[1,0],[0,-1],[0,1]];
  for(const [dr,dc] of dirs){const rr=r+dr,cc=c+dc;if(rr<0||rr>=10||cc<0||cc>=8)continue;const t=board[rr]?.[cc];if(!t)continue;
    if(t.type==='path')return false;
    if(t.type===(Number(owner)===1?'base_p1':'base_p2'))return false;
  }
  return true;
}
window.isolatedForOwner=isolatedForOwner;
window.applyIsolationDamage=function(){
  if(!Array.isArray(board)||!window.v215State)return;
  const owner=Number(currentPlayer),toDamage=[];
  for(let r=0;r<10;r++)for(let c=0;c<8;c++){const cell=board[r]?.[c];if(cell?.type!=='path'||!cell.units?.some(u=>Number(u.owner)===owner))continue;if(isolatedForOwner(r,c,owner))toDamage.push({r,c,cell});}
  for(const x of toDamage){for(const u of [...x.cell.units]){if(Number(u.owner)!==owner||!x.cell.units.includes(u)||Number(u.hp||0)<=0)continue;const dmg=Math.max(1,Math.floor(Number(u.level||1)/2));u.hp=Number(u.hp||0)-dmg;
    if(u.hp<=0){if(window.__v1108RecordState&&!window.__v1108RecordState.done)window.__v1108RecordState.deaths++;x.cell.units.splice(x.cell.units.indexOf(u),1);if(Number(u.level)>=4&&typeof uniqueMonsterStates!=='undefined')uniqueMonsterStates[u.name]={...(uniqueMonsterStates[u.name]||{}),isAlive:false,cooldown:2};logMessage(`☠️ 고립 피해: ${u.name} 사망 (HP −${dmg}, ${String.fromCharCode(65+x.c)}${x.r+1})`,owner);}
    else logMessage(`⚠️ 고립 피해: ${u.name} HP −${dmg} → ${u.hp} (${String.fromCharCode(65+x.c)}${x.r+1})`,owner);
  }}
  renderBoard();updateHUD();
};

// Fix hover warnings and show proper A1-style coordinates, never zero-based (r,c).
const oldHover=window.onCellHover;
if(typeof oldHover==='function')window.onCellHover=function(r,c){const result=oldHover.apply(this,arguments);const panel=$('info-panel'),cell=board?.[r]?.[c];if(!panel||!cell)return result;
  const coord=`${String.fromCharCode(65+Number(c))}${Number(r)+1}`;
  panel.querySelector('.v1112-cell-coord')?.remove();panel.querySelector('.v1112-isolation-alert')?.remove();
  const header=document.createElement('div');header.className='v1112-cell-coord';header.textContent=coord;panel.prepend(header);
  const owners=[...new Set((cell.units||[]).map(u=>Number(u.owner)))];
  if(window.v215State?.stage==='spend'&&cell.type==='path'&&owners.some(o=>isolatedForOwner(r,c,o))){
    const activeOwner=owners.find(o=>isolatedForOwner(r,c,o));const units=(cell.units||[]).filter(u=>Number(u.owner)===activeOwner);const values=[...new Set(units.map(u=>Math.max(1,Math.floor(Number(u.level||1)/2))))];
    const warning=document.createElement('div');warning.className='v1112-isolation-alert';warning.textContent=values.length===1?`고립됨 · 전투 시작 시 각 몬스터 HP −${values[0]}`:`고립됨 · 전투 시작 시 몬스터별 HP −${values.join('/')} `;panel.prepend(warning);
  }
  return result;
};

// Refresh isolated-cell color without placing long text over the tile.
const oldRender=window.renderBoard;
if(typeof oldRender==='function')window.renderBoard=function(){const out=oldRender.apply(this,arguments);const grid=$('game-grid');if(!grid)return out;
  grid.querySelectorAll('.cell').forEach(el=>{el.classList.remove('isolation-warning-cell');const r=Number(el.dataset.r),c=Number(el.dataset.c),cell=board?.[r]?.[c];if(window.v215State?.stage==='spend'&&cell?.type==='path'&&(cell.units||[]).some(u=>isolatedForOwner(r,c,Number(u.owner))))el.classList.add('isolation-warning-cell');el.querySelector('.v1108-isolated-badge')?.remove();});return out;};

// Restore the six-face hover preview for mini and official nets; use coordinate selectors because base cells are visually merged.
window.showCubeNetPreview=function(centerR,centerC){
  document.querySelectorAll('#game-grid .cell').forEach(el=>el.classList.remove('preview-net','preview-anchor','preview-invalid'));
  const net=activeNetsList?.[selectedNetIndex];if(!net?.shape)return;
  let shape=typeof getCurrentNetShape==='function'?getCurrentNetShape(net.shape,currentNetRotation,currentNetFlip):getRotatedShape(net.shape,currentNetRotation||0);
  const valid=typeof checkNetValidityDetailed==='function'?checkNetValidityDetailed(centerR,centerC,shape,{purpose:'summon'}):{isValid:false};
  if(phase==='place_path_select'){
    r22PlacementCell=[centerR,centerC];
    let result='배치 가능';
    if(!valid.isValid){
      let reason='길·본진과 상하좌우로 붙여야 함';
      if(shape.some(({r,c})=>!board[centerR+r]?.[centerC+c]))reason='전개도가 판 밖으로 나감';
      else if(!territoryContains(centerR,currentPlayer))reason='바닥면이 내 영역 밖';
      else if(shape.some(({r,c})=>board[centerR+r][centerC+c].type!=='empty'))reason='빈칸이 아닌 면이 있음';
      result='배치 불가 · '+reason;
    }
    const name=String.fromCharCode(65+centerC)+(centerR+1);
    document.getElementById('r22-placement').textContent=' · '+name+' · '+result;
  }
  for(const off of shape){const r=centerR+off.r,c=centerC+off.c;if(r<0||r>=10||c<0||c>=8)continue;const el=document.querySelector(`#game-grid .cell[data-r="${r}"][data-c="${c}"]`);if(!el)continue;if(off.r===0&&off.c===0)el.classList.add('preview-anchor');else el.classList.add(valid.isValid?'preview-net':'preview-invalid');}
};
// Strictly preserve the cube-net rule: all six faces must be empty; no allied path reuse.
window.checkNetValidityDetailed=function(r,c,shape,options={}){let fits=true,anchor=false;for(const o of shape||[]){const rr=r+o.r,cc=c+o.c;if(rr<0||rr>=10||cc<0||cc>=8){fits=false;continue;}const t=board[rr]?.[cc];if(!t||t.type!=='empty')fits=false;if(o.r===0&&o.c===0){if(!territoryContains(rr,currentPlayer))fits=false;for(const [dr,dc] of [[-1,0],[1,0],[0,-1],[0,1]]){const ar=rr+dr,ac=cc+dc;if(ar<0||ar>=10||ac<0||ac>=8)continue;const n=board[ar]?.[ac];if(n&&(n.type==='path'||n.type==='base_p1'||n.type==='base_p2'))anchor=true;}}}return {isValid:fits&&anchor,anchorTouchesOwnField:anchor};};
window.checkNetValidityForPlayer=function(r,c,shape,player,purpose='summon'){let fits=true,anchor=false;for(const o of shape||[]){const rr=r+o.r,cc=c+o.c;if(rr<0||rr>=10||cc<0||cc>=8){fits=false;continue;}const t=board[rr]?.[cc];if(!t||t.type!=='empty')fits=false;if(o.r===0&&o.c===0){if(!territoryContains(rr,player))fits=false;for(const [dr,dc] of [[-1,0],[1,0],[0,-1],[0,1]]){const ar=rr+dr,ac=cc+dc;if(ar<0||ar>=10||ac<0||ac>=8)continue;const n=board[ar]?.[ac];if(n&&(n.type==='path'||n.type==='base_p1'||n.type==='base_p2'))anchor=true;}}}return fits&&anchor;};

// Add a persistent ⓘ button in the blank coordinate corner. The ban list now closes only on X or outside click.
function ensureBanInfo(){const frame=$('game-coordinate-frame');if(!frame)return;const corner=frame.firstElementChild;if(!corner)return;let btn=corner.querySelector('.v1112-ban-info');if(!btn){btn=document.createElement('button');btn.className='v1112-ban-info';btn.type='button';btn.textContent='ⓘ';btn.title='이번 판 밴 목록 보기';btn.setAttribute('aria-label','이번 판 밴 목록 보기');corner.appendChild(btn);btn.addEventListener('click',e=>{e.stopPropagation();const root=$('v1107-ban-toast');if(root)root.style.display='block';});}}
const banRootObserver=new MutationObserver(()=>ensureBanInfo());banRootObserver.observe(document.body,{childList:true,subtree:true});
function dismissBanOutside(e){const root=$('v1107-ban-toast');if(!root||root.style.display==='none'||!root.style.display)return;if(e.target===root){root.style.display='none';return;}if(e.target.closest?.('#v1107-ban-toast')||e.target.closest?.('.v1112-ban-info'))return;root.style.display='none';}
document.addEventListener('click',dismissBanOutside,true);

// Clear color-coded dice results 0.2s sooner; clicking the modal backdrop dismisses the result immediately.
window.__v1112DiceResultReady=false;window.__v1112DiceDismiss=null;
window.actionRollDice=function(){
  if(!window.v215State||window.v215State.stage!=='roll'||window.v215State.rollInProgress)return;
  const p=currentPlayer===1?p1:p2,qaActor=Number(currentPlayer),qaTurn=window.__v11086TurnSerial;const qaIsCurrent=()=>Number(currentPlayer)===qaActor&&window.__v11086TurnSerial===qaTurn&&(qaActor===1?p1:p2)===p;window.v215State.rollInProgress=true;const token=window.v215State.rollToken=(Number(window.v215State.rollToken)||0)+1;
  closeAllModals();const modal=$('dice-modal'),face=$('dice-rolling-face'),result=$('dice-result-text');if(!modal||!face||!result){window.v215State.rollInProgress=false;return;}
  const h=modal.querySelector('h3');if(h)h.textContent=`P${currentPlayer} 자원 주사위 굴리는 중…`;
  modal.style.display='flex';window.__v1112DiceResultReady=false;window.v215UpdateUI?.();
  const faces=['⚀','⚁','⚂'];let count=0;const qaRollTimer=window.v215State.rollTimer=setInterval(()=>{
    if(!qaIsCurrent()){clearInterval(qaRollTimer);return;}
    if(token!==window.v215State.rollToken||!window.v215State.rollInProgress){clearInterval(window.v215State.rollTimer);window.v215State.rollTimer=null;return;}
    face.innerHTML=`<span class="v1112-die-life">${faces[Math.floor(window.dttPresentationRandom()*3)]}</span><span class="v1112-die-earth">${faces[Math.floor(window.dttPresentationRandom()*3)]}</span>`;
    if(++count>5){clearInterval(window.v215State.rollTimer);window.v215State.rollTimer=null;const __v131IsAiRoll=!!(isAI&&window.__qaCPU(currentPlayer)),__v131BiasMode=window.__v131AIResourceDiceBias?.mode||'off';const life=window.v131RollResourceDie(aiDifficulty,__v131BiasMode,__v131IsAiRoll),earth=window.v131RollResourceDie(aiDifficulty,__v131BiasMode,__v131IsAiRoll),oldLife=Number(p.stars||0),oldEarth=Number(p.earth||0);p.lastLifeRoll=life;p.lastEarthRoll=earth;p.stars=Math.min(8,oldLife+life);p.life=p.stars;p.earth=Math.min(8,oldEarth+earth);
      face.innerHTML=`<span class="v1112-die-life">${faces[life-1]}</span><span class="v1112-die-earth">${faces[earth-1]}</span>`;
      result.innerHTML=`<span style="color:#c4b5fd;font-weight:900">소환력 +${life}</span> <span style="color:#7dd3fc;font-weight:900">개척력 +${earth}</span><br><small style="color:#cbd5e1">보유 ${p.stars}/8 · 개척력 ${p.earth}/8</small>`;window.__v1112DiceResultReady=true;
      const dismiss=()=>{if(!qaIsCurrent()||token!==window.v215State.rollToken||!window.v215State.rollInProgress)return;clearTimeout(window.v215State.rollCompleteTimer);window.v215State.rollCompleteTimer=null;window.v215State.rollInProgress=false;window.__v1112DiceResultReady=false;modal.style.display='none';window.v215State.rollDone=true;window.v215ShowStage('exchange');logMessage(`[자원 굴림] P${currentPlayer}: 소환력 ${life}, 개척력 ${earth} (보유 소환력 ${p.stars}/8 · 개척력 ${p.earth}/8)`,currentPlayer);window.dttRecordUI?.gained(p.stars-oldLife,p.earth-oldEarth,p);if(isAI&&window.__qaCPU(currentPlayer))window.v215QueueTurn(window.v215FinishExchange,180);};
      window.__v1112DiceDismiss=dismiss;window.dttWatch.note('자원 굴림');window.v215State.rollCompleteTimer=window.dttWatch.schedule(dismiss,1600);
    }
  },45);
};
// Separate dice colors and support immediate dismissal by tapping the modal backdrop.
document.addEventListener('click',e=>{if(e.target?.id==='dice-modal'&&window.__v1112DiceResultReady&&typeof window.__v1112DiceDismiss==='function')window.__v1112DiceDismiss();});

// Keep both resources in the side-panel battlefield status.
function addEarthReadout(){for(const who of [1,2]){const card=$(`status-p${who}`);if(!card||card.querySelector(`#p${who}-earth`))continue;const row=document.createElement('div');row.className='v1112-earth-row';row.innerHTML=`🌿 개척력: <span id="p${who}-earth">${Number((who===1?p1:p2).earth||0)}</span>`;card.appendChild(row);}}
const oldHud=window.updateHUD;if(typeof oldHud==='function')window.updateHUD=function(){const out=oldHud.apply(this,arguments);addEarthReadout();for(const who of [1,2]){const e=$(`p${who}-earth`);if(e)e.textContent=String(Number((who===1?p1:p2).earth||0));}return out;};

// Fix phase ownership/state handoff: the outgoing player's combat button cannot be reused in the next player's resource phase.
const oldEndCombat=window.endCombatPhase;
if(typeof oldEndCombat==='function')window.endCombatPhase=function(){
  if(phase!=='combat'||p1.hp<=0||p2.hp<=0)return;
  const wasAI=isAI,previous=Number(currentPlayer);let result;
  try{isAI=false;result=oldEndCombat.apply(this,arguments);}finally{isAI=wasAI;}
  const next=Number(currentPlayer);if(next===previous)return result;
  if(window.v215State){window.v215State.stage='roll';window.v215State.rollDone=false;window.v215State.rollInProgress=false;window.v215State.summonUsed=false;window.v215State.pathMode=null;window.v215State.createdThisTurn=0;window.v215State.aiActions=0;window.v215State.pendingSummonEarth=0;window.v215State.exchangeUsed=false;}
  phase='action';hasActedThisTurn=false;const ac=$('action-controls'),cc=$('combat-controls');if(ac)ac.style.display='flex';if(cc)cc.style.display='none';const roll=$('v215-roll');if(roll)roll.disabled=!!(wasAI&&window.__qaCPU(next));const label=$('v215-stage-label');if(label)label.textContent='자원 굴림 대기';const note=$('v215-resource-note');if(note)note.textContent=`P${next} 차례: 먼저 소환력과 개척력 자원을 굴리세요.`;updateHUD();renderBoard();
  if(wasAI&&window.__qaCPU(next))window.v215QueueTurn(()=>{if(window.__qaCPU(currentPlayer)&&window.v215State.stage==='roll')actionRollDice();},220);
  return result;
};
// Start-combat must belong to the active human turn, never the AI's turn.
const oldStartCombat=window.v215StartCombat;
window.v215StartCombat=function(){if(!window.v215State||window.v215State.stage!=='spend')return;return oldStartCombat.apply(this,arguments);};

// Siege path attacks count as available combat actions, so movement alone does not auto-end the turn prematurely.
const oldHasActions=window.hasAnyCombatActions;
if(typeof oldHasActions==='function')window.hasAnyCombatActions=function(player){if(oldHasActions.apply(this,arguments))return true;const siege=/공성|투석|화포|발리스타|드워프 거석 투석기/;
  for(let r=0;r<10;r++)for(let c=0;c<8;c++){const cell=board[r]?.[c];if(!cell?.units?.length)continue;const attackers=cell.units.filter(u=>Number(u.owner)===Number(player)&&!u.isSummonTurn&&getUnitRemainingAttacks(u)>0&&siege.test(`${u.name||''} ${u.role||''}`));if(!attackers.length)continue;
    for(let tr=0;tr<10;tr++)for(let tc=0;tc<8;tc++){const t=board[tr]?.[tc];if(t?.type!=='path'||t.units?.length||t.fortified||t.unbreakable)continue;const d=getAttackDistance(r,c,tr,tc,t.type);if(attackers.some(u=>getEffectiveAttackRange(u,t.type)>=d))return true;}
  }return false;};

// Rework spell splash selection into board-first interaction: choose main enemy cell, then one adjacent tile.
window.__v1112SpellPending=null;
function clearSpellBoardSelection(){window.__v1112SpellPending=null;document.querySelectorAll('#game-grid .cell.spell-secondary-target').forEach(el=>el.classList.remove('spell-secondary-target'));$('v1112-spell-hint')?.remove();}
function armSpellBoardSelection(sr,sc,tr,tc,player){const modal=$('v201-spell-modal');if(!modal)return;const buttons=[...modal.querySelectorAll('[data-v201-choice]')];const map=new Map();for(const b of buttons){const m=(b.textContent||'').match(/\((\d+)\s*,\s*(\d+)\)/);if(m)map.set(`${Number(m[1])},${Number(m[2])}`,b);}if(!map.size)return;
  window.__v1112SpellPending={sr,sc,tr,tc,player,map};modal.style.display='none';const bar=document.createElement('div');bar.id='v1112-spell-hint';bar.innerHTML=`🔮 영창 보조 칸 선택 · 주 대상 ${String.fromCharCode(65+tc)}${tr+1}의 상하좌우 중 한 칸 <button type="button" id="v1112-spell-cancel" style="float:right;padding:3px 8px;margin:0;background:#475569">취소</button>`;const wrap=$('game-screen')?.querySelector('.board-wrapper');if(wrap)wrap.parentElement.insertBefore(bar,wrap);$('v1112-spell-cancel').onclick=()=>{const cancel=$('v201-spell-cancel');clearSpellBoardSelection();if(cancel)cancel.click();renderBoard();};
  for(const key of map.keys()){const [r,c]=key.split(',').map(Number);const el=document.querySelector(`#game-grid .cell[data-r="${r}"][data-c="${c}"]`);if(el)el.classList.add('spell-secondary-target');}
}
const oldCellClick=window.onCellClick;
if(typeof oldCellClick==='function')window.onCellClick=function(r,c){
  const pending=window.__v1112SpellPending;if(pending){const key=`${Number(r)},${Number(c)}`,button=pending.map.get(key);if(!button){alert('주 대상의 상하좌우로 인접한 칸을 선택하세요.');return;}clearSpellBoardSelection();button.click();return;}
  const mode=activeCombatMode,selected=selectedUnitCell?{r:selectedUnitCell.r,c:selectedUnitCell.c}:null,wasTarget=board?.[r]?.[c];
  const out=oldCellClick.apply(this,arguments);
  if(mode==='attack'&&selected&&wasTarget?.units?.some(u=>Number(u.owner)!==Number(currentPlayer))&&$('v201-spell-modal')?.style.display==='flex'){
    setTimeout(()=>{if(!$('v201-spell-modal')||$('v201-spell-modal').style.display!=='flex'||window.__v1112SpellPending)return;armSpellBoardSelection(selected.r,selected.c,Number(r),Number(c),Number(currentPlayer));},0);
  }
  return out;
};

// Hit feedback shakes the struck monster icon, not the whole cell or neighboring terrain.
window.animateAttack=function(sr,sc,tr,tc){const target=document.querySelector(`#game-grid .cell[data-r="${tr}"][data-c="${tc}"]`);if(!target)return;const cell=board?.[tr]?.[tc];if(cell?.units?.length){const icon=[...target.children].find(el=>el.tagName==='SPAN'&&(el.textContent||'').trim()&&/[^0-9/]/.test(el.textContent));if(icon){icon.classList.remove('v1112-hit-shake');void icon.offsetWidth;icon.classList.add('v1112-hit-shake');setTimeout(()=>icon.classList.remove('v1112-hit-shake'),360);}}else if(cell?.type==='path'){target.classList.remove('v1112-ground-hit');void target.offsetWidth;target.classList.add('v1112-ground-hit');setTimeout(()=>target.classList.remove('v1112-ground-hit'),360);}};

// AI resource policy: strongly prefer legal summons and only consider empty path expansion when no summon is available or it is tactically necessary.
const oldCandidates=window.v19GetActionCandidates;
if(typeof oldCandidates==='function')window.v19GetActionCandidates=function(player,maps){const arr=oldCandidates.apply(this,arguments)||[];if(!window.__qaCPU(player)||!isAI||window.v215State?.stage!=='spend')return arr;
  const summons=arr.filter(c=>c?.type==='summon'&&c.monster);for(const c of arr){if(c?.type==='summon'&&c.monster){const lv=Number(c.monster.level||1);c.score=Number(c.score||0)+120+(lv>=6?8:lv>=4?4:0)+(Number(c.count||1)>1?3:0);}else if(['path','path2','expand'].includes(c?.type))c.score=Number(c.score||0)-(summons.length?180:70);else if(c?.type==='destroy')c.score=Number(c.score||0)-35;}
  return arr.sort((a,b)=>Number(b.score||0)-Number(a.score||0));};
// Base-defense volley was unintentionally blocked for P2 and the latest AI step no longer reached the old helper.
const oldAIStep=window.v19AICombatStep;
if(typeof oldAIStep==='function')window.v19AICombatStep=function(iteration=0){if(isAI&&window.__qaCPU(currentPlayer)&&phase==='combat'&&window.v200FireBaseVolley&&window.v200BaseVolleyUsed&&!window.v200BaseVolleyUsed[2]&&window.v200ValidBaseTargets){const targets=window.v200ValidBaseTargets(2);if(targets?.length){const target=targets.sort((a,b)=>{const score=p=>{const units=(board[p.r]?.[p.c]?.units||[]).filter(u=>Number(u.owner)===1);return units.reduce((n,u)=>n+(u.hp<=1?4:1)+(u.level>=4?2:0),0);};return score(b)-score(a);})[0];if(window.v200FireBaseVolley(2,target.r,target.c)){setTimeout(()=>window.v19AICombatStep(iteration+1),180);return;}}}return oldAIStep.apply(this,arguments);};

// Record killer identity by player as well as species for the match-end summary.
const oldDamageTrack=window.v195ApplyDamageToUnit;
if(typeof oldDamageTrack==='function')window.v195ApplyDamageToUnit=function(cell,defender,damage,attacker,player,detailList,tag=''){const before=Number(defender?.hp||0);const out=oldDamageTrack.apply(this,arguments);const after=Number(defender?.hp||0);const rec=window.__v1108RecordState;if(rec&&!rec.done&&before>0&&after<=0&&attacker&&Number(attacker.owner)!==Number(defender?.owner)){if(!rec.killsByPlayer)rec.killsByPlayer={};const key=`P${Number(attacker.owner)} · ${String(attacker.name||'알 수 없음')}`;rec.killsByPlayer[key]=(rec.killsByPlayer[key]||0)+1;}return out;};

// Result dialog: concise summary and only three choices; the main menu retains only a separate recent-records entry.
function readRecords(){try{return JSON.parse(localStorage.getItem('tacticsDiceBattle.records.v1')||'[]').slice(0,30);}catch(_){return [];}}
function ensureRecordsModal(){let root=$('v1112-records-modal');if(root)return root;root=document.createElement('div');root.id='v1112-records-modal';root.innerHTML='<div class="panel"><div style="display:flex;align-items:center;justify-content:space-between;gap:10px"><h2 style="margin:0">최근 전적</h2><button id="v1112-records-close" style="background:#475569">닫기</button></div><div id="v1112-records-list"></div></div>';document.body.appendChild(root);root.addEventListener('click',e=>{if(e.target===root)root.style.display='none';});$('v1112-records-close').onclick=()=>root.style.display='none';return root;}
function openRecords(){const root=ensureRecordsModal(),list=$('v1112-records-list'),records=readRecords();list.innerHTML=records.length?records.map((r,i)=>`<div class="record"><b>${i+1}. ${esc(r.result)}</b> · ${esc(new Date(r.date).toLocaleString())}<br>${Number.isFinite(Number(r.rounds))?`진행 라운드 ${esc(r.rounds)}`:`이전 기록(턴 기준 미확인) ${esc(r.turns)}`} · 상대 ${esc(r.opponent)} · 난이도 ${esc(r.difficulty)}<br>최다 처치: ${esc(r.topKiller||'없음')} · 처치 ${esc(r.kills||0)} · 사망 ${esc(r.deaths||0)} · 본진 피해 ${esc(r.baseDamage||0)}<br>밴: ${esc((r.bans||[]).join(', ')||'없음')}<br>소환: ${esc((r.summons||[]).map(x=>x.text).join(' / ')||'기록 없음')}</div>`).join(''):'저장된 전적이 없습니다.';root.style.display='flex';}
function ensureMenuRecordButton(){const panel=$('v1108-menu-extras');if(!panel)return;let b=$('v1112-recent-records-button');if(!b){b=document.createElement('button');b.id='v1112-recent-records-button';b.textContent=`📊 최근 전적 (${readRecords().length}/30)`;b.onclick=openRecords;panel.appendChild(b);}else {const label=`📊 최근 전적 (${readRecords().length}/30)`;if(b.textContent!==label)b.textContent=label;}}
const menuObs=new MutationObserver(()=>ensureMenuRecordButton());if($('main-menu'))menuObs.observe($('main-menu'),{childList:true,subtree:true});setTimeout(ensureMenuRecordButton,0);
function showEndDialog(winner){if($('v1112-match-end')?.dataset.shown==='1')return;let root=$('v1112-match-end');if(!root){root=document.createElement('div');root.id='v1112-match-end';document.body.appendChild(root);}root.dataset.shown='1';const rec=window.__v1108RecordState||{};const won=Number(winner)===1;const resultText=isAI&&!window.dttWatch.active()?(won?'승리':'패배'):`P${winner} 승리`;const headline=isAI&&!window.dttWatch.active()?(won?'🏆 승리!':'🏁 패배'):`🏆 P${winner} 승리!`;
  root.innerHTML=`<div class="panel"><h2>${headline}</h2><div style="color:#cbd5e1;font-size:13px">대국이 종료되었습니다.</div><div class="stats"><div class="stat">승리자<b>P${winner}</b></div><div class="stat">진행 라운드<b>${Math.max(1,Number(rec.rounds)||Math.ceil(Number(rec.playerTurns||rec.turns||1)/2))}</b></div><div class="stat">최다 처치 몬스터<b>${esc(rec.topKiller||'기록 정리 중')}</b></div><div class="stat">처치 / 사망<b>${Number(rec.kills||0)} / ${Number(rec.deaths||0)}</b></div><div class="stat">본진 피해<b>${Number(rec.baseDamage||0)}</b></div><div class="stat">상대<b>${isAI?'AI':'로컬 플레이'}</b></div></div><div class="actions"><button id="v1112-rematch-same">같은 밴으로 재시작</button><button id="v1112-rematch-new" style="background:#475569">다른 밴으로 재시작</button><button id="v1112-exit" style="background:#1f2937;border:1px solid #64748b">나가기</button></div></div>`;root.style.display='flex';
  $('v1112-rematch-same').onclick=()=>{root.style.display='none';root.dataset.shown='';window.__v1108NextBanMode='same';startGame(!!rec.vsAI,rec.difficulty||'normal');};
  $('v1112-rematch-new').onclick=()=>{root.style.display='none';root.dataset.shown='';window.__v1108NextBanMode='reroll';startGame(!!rec.vsAI,rec.difficulty||'normal');};
  $('v1112-exit').onclick=()=>{root.style.display='none';root.dataset.shown='';if(typeof switchScreen==='function')switchScreen('main-menu');else{document.querySelectorAll('.screen').forEach(x=>x.classList.remove('active'));$('main-menu')?.classList.add('active');}ensureMenuRecordButton();};
}
const oldWin=window.checkWinConditions;if(typeof oldWin==='function')window.checkWinConditions=function(){const winner=Number(p1?.hp||0)<=0?2:Number(p2?.hp||0)<=0?1:0;const out=oldWin.apply(this,arguments);if(winner)window.dttWatch.schedule(()=>showEndDialog(winner),180);return out;};
// Ensure the board returns to its own screen on exit and the main menu offers records only, not rematch buttons.
setTimeout(()=>{const panel=$('v1108-menu-extras');if(panel){const same=$('v1108-rematch-same'),fresh=$('v1108-rematch-new'),oldBtn=$('v1108-records-btn'),body=$('v1108-records-body');if(same)same.style.display='none';if(fresh)fresh.style.display='none';if(oldBtn)oldBtn.style.display='none';if(body)body.style.display='none';}ensureMenuRecordButton();},0);

// Current visible version labels and concise changelog entry.
document.title=String(document.title||'브린홀트의 유희').replace(/v1\.10\.\d+/g,VERSION).replace(/ver\.\s*1\.10\.\d+/gi,'ver. 1.10.12');
const vb=document.querySelector('.version');if(vb)vb.textContent='ver. 1.10.12 OPERATOR';
const cl=$('changelog-box');if(cl&&!$('v1112-changelog-entry')){const e=document.createElement('div');e.id='v1112-changelog-entry';e.style.cssText='padding:8px 0;border-bottom:1px solid #334155';e.innerHTML='<b>ver. 1.10.12 · 고립 표시·주사위 UI·턴 전환·보조 칸 선택 개선</b><br>• 고립 판정은 몬스터 소유자의 본진을 기준으로 하며, 타일 색과 호버 안내를 간결하게 정리했습니다.<br>• 밴 목록을 ⓘ로 다시 열 수 있고 X 또는 바깥 클릭으로 닫습니다.<br>• 간이/정식 전개도 미리보기 좌표 처리를 보정하고, 기존 아군 길 재사용은 금지합니다.<br>• 자원 주사위에 P1/P2와 소환력/개척력 색을 표시하고 결과 노출 시간을 줄였습니다.<br>• 전황 기록에 개척력을 추가하고, 전투 턴 종료 후 다음 플레이어의 자원 단계로 확실히 전환합니다.<br>• 영창 보조 칸은 보드에서 직접 선택하며, 공성 길 공격 가능 시 자동으로 전투 턴이 끝나지 않습니다.<br>• 본진 방어 사격의 AI 차단을 제거하고, 종료 요약창과 별도 최근 전적 화면을 추가했습니다.';cl.insertBefore(e,cl.firstChild);}
})();
