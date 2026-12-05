
(function(){
'use strict';
const state=window.v215State;
const BUILD={1:1,2:3,3:5,4:8};
const DESTROY={1:1,2:3,3:4,4:6,5:8};
const player=()=>Number(currentPlayer)===1?p1:p2;
const oldBar=document.getElementById('action-cancel-bar');
const defaultBarHTML=oldBar?oldBar.innerHTML:'';
const inBounds=(r,c)=>Number.isInteger(r)&&Number.isInteger(c)&&r>0&&r<9&&c>=0&&c<8;
const neighbors=typeof NEIGHBORS4!=='undefined'?NEIGHBORS4:[{r:1,c:0},{r:-1,c:0},{r:0,c:1},{r:0,c:-1}];
function hasBuildAnchor(r,c,p){
  return neighbors.some(n=>{const rr=r+n.r,cc=c+n.c;if(rr<0||rr>=10||cc<0||cc>=8)return false;const t=board[rr]?.[cc];return !!t&&(t.type==='path'||t.type===(Number(p)===1?'base_p1':'base_p2'));});
}
function isAdjacent(a,b){return Math.abs(a.r-b.r)+Math.abs(a.c-b.c)===1;}
function getChosenPath(){return Array.isArray(v196PendingPathCells)?v196PendingPathCells:[];}
function resetBuildBar(){const el=document.getElementById('action-cancel-bar');if(el){el.innerHTML=defaultBarHTML;el.style.display='none';}}
function clearTerrainHighlights(){document.querySelectorAll('#game-grid .cell.v1109-build-selected,#game-grid .cell.v1109-destroy-selected').forEach(el=>el.classList.remove('v1109-build-selected','v1109-destroy-selected'));}
function highlightTerrainSelection(list,kind){clearTerrainHighlights();for(const pos of list||[]){const el=document.querySelector(`#game-grid .cell[data-r="${pos.r}"][data-c="${pos.c}"]`);if(el)el.classList.add(kind==='build'?'v1109-build-selected':'v1109-destroy-selected');}}
function showBuildControls(){
  const bar=document.getElementById('action-cancel-bar');if(!bar)return;
  const list=getChosenPath(),n=list.length,cost=BUILD[n]||0,earth=Number(player().earth||0);
  const options=Object.entries(BUILD).map(([k,v])=>`${k}칸 ${v}`).join(' · ');
  bar.style.display='flex';bar.style.flexWrap='wrap';bar.style.gap='7px';
  bar.innerHTML=`<span class="v1109-terrain-help">길 생성 · 최대 4칸 · 비용: ${options} 개척력<br>${n?`선택 ${n}칸 · 필요 <b class="v1109-terrain-cost">개척력 ${cost}</b> / 보유 ${earth}. 마지막 칸을 다시 누르면 취소됩니다.`:'첫 칸은 기존 길 또는 내 본진에 연결된 빈칸을 선택하세요.'} 다음 칸은 직전 선택 칸에 상하좌우로 이어야 합니다.</span>${n?`<button type="button" onclick="v1109ConfirmBuild()">선택한 ${n}칸 생성 · 개척력 ${cost}</button>`:''}<button type="button" class="secondary" onclick="v1109CancelBuild()">취소</button>`;
  highlightTerrainSelection(list,'build');
}
function showDestroyControls(){
  const panel=document.getElementById('destroy-selection-panel');if(!panel)return;
  const list=Array.isArray(destroySelection)?destroySelection:[],n=list.length,cost=DESTROY[n]||0,earth=Number(player().earth||0);
  const text=document.getElementById('destroy-selection-text'),btn=document.getElementById('btn-confirm-destroy');
  if(text)text.innerHTML=`길 파괴 · 최대 5칸 · 비용 1/3/4/6/8 개척력<br>${n?`선택 ${n}칸 · 필요 <b class="v1109-terrain-cost">개척력 ${cost}</b> / 보유 ${earth}. 마지막 칸을 다시 누르면 취소됩니다.`:'첫 칸은 파괴 가능한 길 중 어디서나 선택할 수 있습니다.'} 다음 칸은 직전 선택 칸에 상하좌우로 이어야 합니다.`;
  if(btn){btn.disabled=n===0;btn.textContent=n?`선택한 ${n}칸 파괴 · 개척력 ${cost}`:'파괴할 길을 선택하세요';}
  highlightTerrainSelection(list,'destroy');
}
function renderSelection(){try{renderBoard();}catch(e){}if(phase==='single_path_select')showBuildControls();if(phase==='destroy_path')showDestroyControls();updateHUD();}
window.v1109CancelBuild=function(){v196PendingPathCells.length=0;phase='action';resetBuildBar();clearTerrainHighlights();renderBoard();updateHUD();};
window.v1109ConfirmBuild=function(){
  if(phase!=='single_path_select')return;
  const selected=getChosenPath().map(pos=>({r:Number(pos.r),c:Number(pos.c)}));
  if(!selected.length){alert('먼저 생성할 칸을 선택하세요.');return;}
  if(selected.length>4){alert('한 번에 최대 4칸까지 생성할 수 있습니다.');return;}
  const cost=BUILD[selected.length],p=player();
  if(Number(p.earth||0)<cost){alert(`${selected.length}칸 생성에는 개척력 ${cost}개가 필요합니다.`);return;}
  if(selected.some(pos=>!inBounds(pos.r,pos.c)||board[pos.r]?.[pos.c]?.type!=='empty')){alert('선택한 칸 중 생성할 수 없는 칸이 있습니다. 선택을 다시 해주세요.');return;}
  if(!hasBuildAnchor(selected[0].r,selected[0].c,currentPlayer)){alert('첫 칸은 기존 길 또는 내 본진에 상하좌우로 연결되어야 합니다. 상대 본진만으로는 연결 조건을 충족하지 않습니다.');return;}
  for(let i=1;i<selected.length;i++)if(!isAdjacent(selected[i-1],selected[i])){alert(`선택한 ${i+1}번째 칸은 바로 앞 칸과 상하좌우로 연결되어야 합니다.`);return;}
  p.earth=Number(p.earth||0)-cost;
  v196PendingPathCells.length=0;phase='action';resetBuildBar();clearTerrainHighlights();
  markNewPathCells(selected,currentPlayer);
  const where=selected.map(pos=>`${String.fromCharCode(65+pos.c)}${pos.r+1}`).join(' → ');
  window.__v1109BuildCostAlreadyPaid=true;
  try{finishActionAndAutoTransition(`[길 생성] ${selected.length}칸 생성 · 개척력 ${cost}개 사용 · ${where}`);}finally{window.__v1109BuildCostAlreadyPaid=false;}
};
window.v1109CancelDestroy=function(){destroySelection=[];phase='action';const panel=document.getElementById('destroy-selection-panel');if(panel)panel.style.display='none';clearTerrainHighlights();renderBoard();updateHUD();};
window.actionStartSinglePath=function(){
  if(state?.stage!=='spend'||(isAI&&window.__qaCPU(currentPlayer)))return;
  if(phase==='single_path_select'||phase==='destroy_path'){alert('현재 길 선택을 먼저 확정하거나 취소하세요.');return;}
  if(state.pathMode==='create'){alert('이번 턴에는 이미 길 생성 행동을 했습니다.');return;}
  if(state.pathMode==='destroy'){alert('이번 턴에는 길 파괴를 선택했으므로 길 생성은 할 수 없습니다.');return;}
  if(Number(player().earth||0)<1){alert('길 생성에는 개척력이 최소 1개 필요합니다.');return;}
  closeAllModals();phase='single_path_select';v196PendingPathCells.length=0;const rp=document.getElementById('rotation-panel');if(rp)rp.style.display='none';const dp=document.getElementById('destroy-selection-panel');if(dp)dp.style.display='none';showBuildControls();renderBoard();updateHUD();
};
window.actionStartDestroyPath=function(){
  if(state?.stage!=='spend'||(isAI&&window.__qaCPU(currentPlayer)))return;
  if(phase==='single_path_select'||phase==='destroy_path'){alert('현재 길 선택을 먼저 확정하거나 취소하세요.');return;}
  if(state.pathMode==='destroy'){alert('이번 턴에는 이미 길 파괴 행동을 했습니다.');return;}
  if(state.pathMode==='create'){alert('이번 턴에는 길 생성을 선택했으므로 길 파괴는 할 수 없습니다.');return;}
  if(Number(player().destroyCooldown||0)>0){alert(`길 파괴 쿨타임 중입니다 (${player().destroyCooldown}턴 남음).`);return;}
  if(Number(player().earth||0)<1){alert('길 파괴에는 개척력이 최소 1개 필요합니다.');return;}
  closeAllModals();phase='destroy_path';destroySelection=[];const rp=document.getElementById('rotation-panel');if(rp)rp.style.display='none';const bar=document.getElementById('action-cancel-bar');if(bar)bar.style.display='none';const panel=document.getElementById('destroy-selection-panel');if(panel)panel.style.display='flex';showDestroyControls();renderBoard();updateHUD();
};
window.cancelDestroySelection=window.v1109CancelDestroy;
window.updateDestroySelectionUI=showDestroyControls;
window.confirmDestroySelection=function(){
  if(phase!=='destroy_path'||!Array.isArray(destroySelection)||!destroySelection.length)return;
  const selected=destroySelection.map(pos=>({r:Number(pos.r),c:Number(pos.c)})),n=selected.length,cost=DESTROY[n],p=player();
  if(n>5||!cost){alert('한 번에 1~5칸을 선택하세요.');return;}
  if(Number(p.destroyCooldown||0)>0){alert(`길 파괴 쿨타임 중입니다 (${p.destroyCooldown}턴 남음).`);return;}
  if(Number(p.earth||0)<cost){alert(`${n}칸 파괴에는 개척력 ${cost}개가 필요합니다. 현재 ${p.earth||0}개입니다.`);return;}
  for(let i=0;i<selected.length;i++){
    const pos=selected[i];if(!inBounds(pos.r,pos.c)||!isDestructiblePath(pos.r,pos.c)){alert('몬스터가 있거나 강화·파괴 불가인 길은 선택할 수 없습니다.');return;}
    if(i>0&&!isAdjacent(selected[i-1],pos)){alert(`선택한 ${i+1}번째 칸은 바로 앞 칸과 상하좌우로 연결되어야 합니다.`);return;}
  }
  p.earth=Number(p.earth||0)-cost;
  selected.forEach(({r,c})=>{const cell=board[r][c];cell.type='empty';cell.createdBy=null;cell.lastCreated=false;cell.fortified=false;cell.unbreakable=false;});
  if(Array.isArray(lastCreatedCells))lastCreatedCells=lastCreatedCells.filter(pos=>!selected.some(q=>q.r===pos.r&&q.c===pos.c));
  p.destroyCooldown=3;destroySelection=[];phase='action';const panel=document.getElementById('destroy-selection-panel');if(panel)panel.style.display='none';clearTerrainHighlights();
  window.__v1101DestroyCostAlreadyPaid=true;
  try{finishActionAndAutoTransition(`[길 파괴] ${n}칸 파괴 · 개척력 ${cost}개 사용 · 다음 2번의 내 턴은 길 파괴 불가`);}
  finally{window.__v1101DestroyCostAlreadyPaid=false;}
  updateHUD();renderBoard();
};
// Intercept only terrain-selection clicks. The normal game click router still handles every other action.
const previousCellClick=window.onCellClick;
window.onCellClick=function(r,c){
  if(phase==='single_path_select'){
    const selected=getChosenPath(),at=selected.findIndex(pos=>Number(pos.r)===Number(r)&&Number(pos.c)===Number(c));
    if(at>=0){if(at!==selected.length-1){alert('중간 칸은 바로 취소할 수 없습니다. 가장 마지막에 선택한 칸부터 취소하세요.');return;}selected.pop();renderSelection();return;}
    const pos={r:Number(r),c:Number(c)};
    if(!inBounds(pos.r,pos.c)||board[r]?.[c]?.type!=='empty'){alert('길을 만들 수 있는 빈칸을 선택하세요.');return;}
    if(selected.length>=4){alert('한 번에 최대 4칸까지 생성할 수 있습니다.');return;}
    if(!selected.length){if(!hasBuildAnchor(r,c,currentPlayer)){alert('첫 칸은 기존 길 또는 내 본진에 상하좌우로 연결되어야 합니다.');return;}}
    else if(!isAdjacent(selected[selected.length-1],pos)){alert('다음 칸은 가장 마지막에 선택한 칸과 상하좌우로 인접해야 합니다.');return;}
    const n=selected.length+1,cost=BUILD[n];if(Number(player().earth||0)<cost){alert(`${n}칸 생성에는 개척력 ${cost}개가 필요합니다. 현재 ${player().earth||0}개라 더 선택할 수 없습니다.`);return;}
    selected.push(pos);renderSelection();return;
  }
  if(phase==='destroy_path'){
    const selected=destroySelection,idx=selected.findIndex(pos=>Number(pos.r)===Number(r)&&Number(pos.c)===Number(c));
    if(idx>=0){if(idx!==selected.length-1){alert('중간 칸은 바로 취소할 수 없습니다. 가장 마지막에 선택한 칸부터 취소하세요.');return;}selected.pop();renderSelection();return;}
    if(!isDestructiblePath(r,c)){alert('파괴 가능한 빈 길을 선택하세요. 몬스터가 있거나 강화·파괴 불가인 길은 대상이 아닙니다.');return;}
    if(selected.length>=5){alert('한 번에 최대 5칸까지 파괴할 수 있습니다.');return;}
    const pos={r:Number(r),c:Number(c)};if(selected.length&&!isAdjacent(selected[selected.length-1],pos)){alert('다음 칸은 가장 마지막에 선택한 칸과 상하좌우로 인접해야 합니다.');return;}
    const n=selected.length+1,cost=DESTROY[n];if(Number(player().earth||0)<cost){alert(`${n}칸 파괴에는 개척력 ${cost}개가 필요합니다. 현재 ${player().earth||0}개라 더 선택할 수 없습니다.`);return;}
    selected.push(pos);renderSelection();return;
  }
  return typeof previousCellClick==='function'?previousCellClick.apply(this,arguments):undefined;
};
// A single terrain action per turn. Repeated path/destroy choices and mixed create+destroy are blocked for AI too.
function liveEarthCost(method){return method==='net'?5:method==='mininet'?4:0;}
const prevCandidates=window.v19GetActionCandidates;
if(typeof prevCandidates==='function')window.v19GetActionCandidates=function(who,maps){
  let arr=prevCandidates.apply(this,arguments)||[];const p=Number(who)===1?p1:p2;const mode=state?.pathMode;
  arr=arr.filter(c=>{
    if(c.type==='destroy'){const n=Math.min(5,Math.max(1,c.cells?.length||1));return mode==null&&(p.earth||0)>=DESTROY[n];}
    if(c.type==='path2'){const n=Math.min(4,Math.max(2,c.cells?.length||2));return mode==null&&(p.earth||0)>=BUILD[n];}
    if(c.type==='path'||c.type==='expand')return mode==null&&(p.earth||0)>=1;
    if(c.type==='summon')return (p.earth||0)>=liveEarthCost(c.method)&&!state?.summonUsed;
    return true;
  });
  if(mode!=null)return arr.sort((a,b)=>Number(b.score||0)-Number(a.score||0));
  if(typeof v19ScoreCandidate==='function'&&typeof evaluateBoardState==='function'&&typeof v19EvaluateDestroyImpact==='function'){
    const baseline=evaluateBoardState(Number(who),maps);
    // Seed 2-cell chains from the existing single-cell legal candidates; keep the first cell anchored to existing terrain/base.
    if(Number(p.earth||0)>=BUILD[2]){
      const singles=arr.filter(c=>c.type==='path'&&Number.isInteger(c.r)&&Number.isInteger(c.c));
      const pairSeen=new Set();
      for(const base of singles){
        const first={r:base.r,c:base.c};
        for(const d of neighbors){
          const rr=first.r+d.r,cc=first.c+d.c;
          if(!inBounds(rr,cc)||board[rr]?.[cc]?.type!=='empty'||(rr===first.r&&cc===first.c))continue;
          const cells=[first,{r:rr,c:cc}],key=cells.map(q=>`${q.r},${q.c}`).join('>');
          if(pairSeen.has(key))continue;pairSeen.add(key);
          const cand={type:'path2',player:Number(who),cells,r:first.r,c:first.c,description:`연속 길 2칸 생성 (${cells.map(q=>`${q.r},${q.c}`).join(' → ')})`};
          cand.score=v19ScoreCandidate(cand,Number(who),maps)-baseline+(Number(base.score)||0)*.04;
          arr.push(cand);
        }
      }
    }
    // Extend a small set of high-ranking connected two-cell candidates into 3- and 4-cell creation actions.
    let frontier=arr.filter(c=>c.type==='path2'&&Array.isArray(c.cells)&&c.cells.length===2).sort((a,b)=>Number(b.score||0)-Number(a.score||0)).slice(0,10);
    for(let n=3;n<=4;n++){
      const next=[];
      for(const base of frontier){const cells=base.cells.map(x=>({r:x.r,c:x.c})),last=cells[cells.length-1];
        for(const d of neighbors){const rr=last.r+d.r,cc=last.c+d.c;if(!inBounds(rr,cc)||board[rr]?.[cc]?.type!=='empty'||cells.some(q=>q.r===rr&&q.c===cc))continue;
          const newCells=[...cells,{r:rr,c:cc}],cand={type:'path2',player:Number(who),cells:newCells,r:newCells[0].r,c:newCells[0].c,description:`연속 길 ${n}칸 생성 (${newCells.map(q=>`${q.r},${q.c}`).join(' → ')})`};
          cand.score=v19ScoreCandidate(cand,Number(who),maps)-baseline+(Number(base.score)||0)*.04;
          next.push(cand);
        }
      }
      next.sort((a,b)=>Number(b.score||0)-Number(a.score||0));const keep=next.slice(0,10);
      keep.forEach(c=>{if(Number(p.earth||0)>=BUILD[n])arr.push(c);});frontier=keep;
    }
    // Extend opponent-owned, destructible paths so the AI can choose the same 1–5 cell action sizes.
    frontier=arr.filter(c=>c.type==='destroy'&&Array.isArray(c.cells)&&c.cells.length===2).slice(0,8);
    for(let n=3;n<=5;n++){
      const next=[];
      for(const base of frontier){const cells=base.cells.map(x=>({r:x.r,c:x.c})),last=cells[cells.length-1];
        for(const d of neighbors){const rr=last.r+d.r,cc=last.c+d.c;if(!inBounds(rr,cc)||cells.some(q=>q.r===rr&&q.c===cc)||!isDestructiblePath(rr,cc))continue;
          const newCells=[...cells,{r:rr,c:cc}],cand={type:'destroy',player:Number(who),cells:newCells,description:`전술적 길 ${n}칸 파괴 (${newCells.map(q=>`${q.r},${q.c}`).join(' → ')})`};
          const impact=v19EvaluateDestroyImpact(cand,Number(who));if(!impact?.worthwhile)continue;
          cand.score=v19ScoreCandidate(cand,Number(who),maps)-baseline+(Number(impact.bonus)||0);
          next.push(cand);
        }
      }
      next.sort((a,b)=>Number(b.score||0)-Number(a.score||0));const keep=next.slice(0,8);
      keep.forEach(c=>{if(Number(p.earth||0)>=DESTROY[n])arr.push(c);});frontier=keep;
    }
  }
  return arr.sort((a,b)=>Number(b.score||0)-Number(a.score||0));
};
const prevApplyAI=window.v19ApplyAIAction;
if(typeof prevApplyAI==='function')window.v19ApplyAIAction=function(cand){
  if(cand&&(cand.type==='path2'||cand.type==='destroy')){
    const cells=(cand.cells||[]).map(pos=>({r:Number(pos.r),c:Number(pos.c)})),n=cells.length,p=Number(cand.player||currentPlayer)===1?p1:p2;
    if(state?.pathMode!=null){logMessage('[AI 대기] 이번 턴의 길 생성/파괴 행동은 이미 사용했습니다.',Number(cand.player||currentPlayer));return;}
    if(cand.type==='path2'){
      const cost=BUILD[n];if(!cost||n>4||Number(p.earth||0)<cost||cells.some(pos=>!inBounds(pos.r,pos.c)||board[pos.r]?.[pos.c]?.type!=='empty')||!hasBuildAnchor(cells[0]?.r,cells[0]?.c,cand.player)||cells.slice(1).some((pos,i)=>!isAdjacent(cells[i],pos))){logMessage('[AI 대기] 길 생성 후보가 현재 규칙을 충족하지 않습니다.',Number(cand.player||currentPlayer));finishActionAndAutoTransition('[AI 대기] 규칙에 맞는 길 생성 후보 없음');return;}
      p.earth=Number(p.earth||0)-cost;markNewPathCells(cells,Number(cand.player));window.__v1109BuildCostAlreadyPaid=true;try{finishActionAndAutoTransition(`[AI 적극 확장] 연속 길 ${n}칸 생성 · 개척력 ${cost}개 사용`);}finally{window.__v1109BuildCostAlreadyPaid=false;}return;
    }
    const cost=DESTROY[n];if(!cost||n>5||Number(p.earth||0)<cost||cells.some((pos,i)=>!isDestructiblePath(pos.r,pos.c)||(i>0&&!isAdjacent(cells[i-1],pos)))){logMessage('[AI 대기] 길 파괴 후보가 현재 규칙을 충족하지 않습니다.',Number(cand.player||currentPlayer));finishActionAndAutoTransition('[AI 대기] 규칙에 맞는 길 파괴 후보 없음');return;}
    p.earth=Number(p.earth||0)-cost;cells.forEach(pos=>{const t=board[pos.r][pos.c];t.type='empty';t.createdBy=null;t.lastCreated=false;t.fortified=false;t.unbreakable=false;});if(Array.isArray(lastCreatedCells))lastCreatedCells=lastCreatedCells.filter(pos=>!cells.some(q=>q.r===pos.r&&q.c===pos.c));p.destroyCooldown=3;window.__v1101DestroyCostAlreadyPaid=true;try{finishActionAndAutoTransition(`[AI 전술 길 파괴] ${n}칸 파괴 · 개척력 ${cost}개 사용 · 다음 2번의 내 턴은 길 파괴 불가`);}finally{window.__v1101DestroyCostAlreadyPaid=false;}return;
  }
  return prevApplyAI.apply(this,arguments);
};
// Make method selection/confirmation and the AI's legacy path obey the revised net costs.
const oldUpdateMethods=window.updateSummonMethodOptions;
if(typeof oldUpdateMethods==='function')window.updateSummonMethodOptions=function(){const out=oldUpdateMethods.apply(this,arguments);const sel=document.getElementById('summon-method-select');if(sel){for(const o of sel.options){if(o.value==='mininet')o.textContent=o.textContent.replace(/개척력\s*1/g,'개척력 2');if(o.value==='net')o.textContent=o.textContent.replace(/개척력\s*3/g,'개척력 4');}}return out;};
const oldPreview=window.updateSummonCostPreview;if(typeof oldPreview==='function')window.updateSummonCostPreview=function(){const out=oldPreview.apply(this,arguments);const sel=document.getElementById('summon-method-select');if(sel)for(const o of sel.options){if(o.value==='mininet')o.textContent=o.textContent.replace(/개척력\s*1/g,'개척력 2');if(o.value==='net')o.textContent=o.textContent.replace(/개척력\s*3/g,'개척력 4');}return out;};
// Update live button legality after the previous rule/UI wrappers run.
function updateTerrainButtons(){const p=player(),mode=state?.pathMode,spend=state?.stage==='spend',human=!(isAI&&window.__qaCPU(currentPlayer)),selecting=phase==='single_path_select'||phase==='destroy_path';const set=(id,disabled,title)=>{const el=document.getElementById(id);if(el){el.disabled=!!disabled;el.title=title;}};set('btn-single-path',!spend||!human||selecting||mode!=null||(p.earth||0)<1,'한 턴에 길 생성 또는 길 파괴 중 하나만 가능합니다. 길 생성 비용은 1/3/5/8 개척력입니다.');set('btn-destroy',!spend||!human||selecting||mode!=null||(p.earth||0)<1||Number(p.destroyCooldown||0)>0,'길 파괴 1~5칸 비용은 1/3/4/6/8 개척력입니다. 쿨타임 중에는 사용할 수 없습니다.');set('btn-net-path',true,'정식 전개도는 몬스터 소환용입니다. 기존 아군 길 재사용은 허용하지 않습니다.');set('btn-summon',!spend||!human||selecting||state?.summonUsed||getAvailableStars(p)<1,'길 선택을 먼저 확정하거나 취소하세요.');const combat=document.getElementById('v215-start-combat');if(combat)combat.disabled=selecting||!spend||(isAI&&window.__qaCPU(currentPlayer));}
const oldButtons=window.updateActionButtons;if(typeof oldButtons==='function')window.updateActionButtons=function(){const out=oldButtons.apply(this,arguments);updateTerrainButtons();return out;};
const oldHud=window.updateHUD;if(typeof oldHud==='function')window.updateHUD=function(){const out=oldHud.apply(this,arguments);updateTerrainButtons();return out;};
const oldRender=window.renderBoard;if(typeof oldRender==='function')window.renderBoard=function(){const out=oldRender.apply(this,arguments);if(phase==='single_path_select')showBuildControls();if(phase==='destroy_path')showDestroyControls();if(state?.stage==='spend'){
  for(let r=0;r<10;r++)for(let c=0;c<8;c++){const cell=board[r]?.[c];if(cell?.type!=='path'||!cell.units?.length)continue;let linked=false;for(const n of neighbors){const rr=r+n.r,cc=c+n.c;if(rr<0||rr>=10||cc<0||cc>=8)continue;const near=board[rr]?.[cc];if(near&&(near.type==='path'||near.type===(Number(currentPlayer)===1?'base_p1':'base_p2'))){linked=true;break;}}const el=document.querySelector(`#game-grid .cell[data-r="${r}"][data-c="${c}"]`);if(!linked&&el){let badge=el.querySelector('.v1108-isolated-badge');if(!badge){badge=document.createElement('span');badge.className='v1108-isolated-badge';el.appendChild(badge);}badge.textContent='고립 · 전투 전 개체별 HP −⌊레벨/2⌋ (최소 1)';}else if(linked&&el){const stale=el.querySelector('.v1108-isolated-badge');if(stale)stale.remove();}}
}return out;};
// Isolation: at the start of the owner's combat phase, each living isolated monster loses floor(level/2) HP (minimum 1).
window.applyIsolationDamage=function(){
  if(!Array.isArray(board)||!state)return;const isolated=[];
  for(let r=0;r<10;r++)for(let c=0;c<8;c++){
    const cell=board[r]?.[c];if(cell?.type!=='path'||!Array.isArray(cell.units)||!cell.units.some(u=>Number(u.owner)===Number(currentPlayer)))continue;
    const owner=Number(cell.units.find(u=>Number(u.owner)===Number(currentPlayer))?.owner||currentPlayer);let linked=false;
    for(const n of neighbors){const rr=r+n.r,cc=c+n.c;if(rr<0||rr>=10||cc<0||cc>=8)continue;const near=board[rr]?.[cc];if(near&&(near.type==='path'||near.type===(owner===1?'base_p1':'base_p2'))){linked=true;break;}}
    if(!linked)isolated.push({r,c,cell});
  }
  for(const x of isolated){const victims=x.cell.units.filter(u=>Number(u.owner)===Number(currentPlayer));for(const u of victims){if(!x.cell.units.includes(u)||Number(u.hp||0)<=0)continue;const dmg=Math.max(1,Math.floor(Number(u.level||1)/2));u.hp=Number(u.hp||0)-dmg;if(u.hp<=0){if(window.__v1108RecordState&&!window.__v1108RecordState.done)window.__v1108RecordState.deaths++;x.cell.units.splice(x.cell.units.indexOf(u),1);if(Number(u.level)>=4&&typeof uniqueMonsterStates!=='undefined')uniqueMonsterStates[u.name]={...(uniqueMonsterStates[u.name]||{}),isAlive:false,cooldown:2};logMessage(`☠️ 고립 피해: ${u.name} 사망 (HP −${dmg}, ${String.fromCharCode(65+x.c)}${x.r+1})`,Number(u.owner));}else logMessage(`⚠️ 고립 피해: ${u.name} HP −${dmg} → ${u.hp} (${String.fromCharCode(65+x.c)}${x.r+1})`,Number(u.owner));}}
};
// Confirm first, then apply isolation once at the combat boundary; a canceled confirmation must not cause damage.
const v1109PriorStartCombat=window.v215StartCombat;
window.v215StartCombat=function(){
  if(state?.stage!=='spend')return;
  const didSpend=!!state.summonUsed||!!state.pathMode;
  if(!didSpend&&!(isAI&&window.__qaCPU(currentPlayer))){
    const ok=confirm('이번 턴에는 몬스터 소환이나 길 생성·파괴를 하지 않았습니다. 자원을 남겨 둔 채 전투 페이즈로 넘어갈까요?');
    if(!ok)return;
  }
  window.__v1109SkipCombatConfirm=true;
  window.__v1109IsolationHandled=true;
  try{
    window.applyIsolationDamage();
    if(p1.hp<=0||p2.hp<=0){if(typeof checkWinConditions==='function')checkWinConditions();return;}
    return typeof v1109PriorStartCombat==='function'?v1109PriorStartCombat.apply(this,arguments):undefined;
  }finally{window.__v1109SkipCombatConfirm=false;window.__v1109IsolationHandled=false;}
};
// In-game rulebook gets a single current-rules section so older historical notes cannot masquerade as current rules.
const oldOpenRules=window.openRulebook;if(typeof oldOpenRules==='function')window.openRulebook=function(){const out=oldOpenRules.apply(this,arguments);const body=document.getElementById('rulebook-content');if(body&&!body.querySelector('#v1109-current-rules')){const sec=document.createElement('div');sec.id='v1109-current-rules';sec.innerHTML='<hr><h3 style="color:#facc15">현재 규칙 · v1.10.16</h3><p>• 일반 길 생성: 한 턴에 길 생성 또는 길 파괴 중 하나만 선택. 생성은 1~4칸, 비용은 1/3/5/8 개척력. 첫 칸은 빈칸이며 기존 길 또는 자기 본진에 연결되어야 하고, 이후 칸은 직전 선택 칸에 상하좌우로 연결해야 합니다.</p><p>• 길 파괴: 한 턴에 1~5칸, 비용은 1/3/4/6/8 개척력. 첫 칸은 파괴 가능한 길 중 어디서나 선택할 수 있고, 이후 칸은 직전 선택 칸에 상하좌우로 연결해야 합니다. 중간 칸을 취소하려면 마지막 선택 칸부터 거꾸로 취소하세요. 기존 파괴 쿨타임은 유지합니다.</p><p>• 전개도 소환: 정식 전개도는 개척력 5개, 간이 전개도는 개척력 4개입니다. 정식 전개도의 여섯 칸과 간이 전개도의 네 칸은 모두 빈칸이어야 하며, 기존 아군 길을 면으로 재사용할 수 없습니다.</p><p>• 고립: 전투 시작 전, 그 칸의 상하좌우에 길 또는 자기 본진이 없으면 해당 칸의 각 몬스터가 ⌊레벨/2⌋ 피해(최소 1)를 받습니다. 상대 본진은 연결로 인정되지 않습니다.</p><p>• 영창: 공격력이 1인 마법사는 영창 공격을 할 수 없습니다. 공격력 2 이상이어도 ⌊ATK/2⌋−DEF 피해가 0이면 럭키스트라이크 판정을 시도합니다.</p>';body.prepend(sec);}return out;};
// Start screen version/date labels.
document.title=String(document.title||'').replace(/v1\.10\.\d+/g,'v1.10.9').replace(/ver\.\s*1\.10\.\d+/gi,'ver. 1.10.9');const finalVersionBadge=document.querySelector('.version');if(finalVersionBadge)finalVersionBadge.textContent='ver. 1.10.9 OPERATOR (운영자 분석 빌드)';for(const el of document.querySelectorAll('h1,h2,.sim-muted'))el.textContent=el.textContent.replace(/v1\.10\.\d+/g,'v1.10.9').replace(/ver\.\s*1\.10\.\d+/gi,'ver. 1.10.9');
})();
