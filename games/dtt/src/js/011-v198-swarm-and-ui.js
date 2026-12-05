
// ===== v1.9.8 operator patch: turn-end confirmation, swarm cap, range overlay, and adaptive AI =====
(function(){
  // ---------- 1) Ask before ending a human combat turn with useful actions remaining ----------
  function v198StackMoveAvailable(r,c,cell,player){
    const stack=(cell.units||[]).filter(u=>Number(u.owner)===Number(player));
    if(!stack.length||stack.some(u=>u.isSummonTurn)||cell.units.some(u=>u.hasAttackedThisTurn))return false;
    const remaining=Number(getStackRemainingMove(cell)||0);if(remaining<=0)return false;
    for(let tr=0;tr<10;tr++)for(let tc=0;tc<8;tc++){
      if(tr===r&&tc===c)continue;
      const dst=board[tr]?.[tc];if(!dst||dst.type!=='path')continue;
      const d=getPathDistance(r,c,tr,tc);if(!Number.isFinite(d)||d<=0||d>remaining)continue;
      if(!(dst.units||[]).length)return true;
      if(typeof v196StackCanMerge==='function'&&v196StackCanMerge(stack,dst.units,player))return true;
    }
    return false;
  }
  function v198StackAttackAvailable(r,c,cell,player){
    const stack=(cell.units||[]).filter(u=>Number(u.owner)===Number(player)&&!u.isSummonTurn&&getUnitRemainingAttacks(u)>0);
    if(!stack.length)return false;
    for(let tr=0;tr<10;tr++)for(let tc=0;tc<8;tc++){
      if(tr===r&&tc===c)continue;
      const target=board[tr]?.[tc];if(!target)continue;
      const isEnemyBase=(player===1&&target.type==='base_p2')||(player===2&&target.type==='base_p1');
      const hasEnemy=(target.units||[]).some(u=>Number(u.owner)!==Number(player));
      if(!isEnemyBase&&!hasEnemy)continue;
      if(isEnemyBase&&cell.units.some(u=>u.baseAttackUsedThisTurn))continue;
      const d=getAttackDistance(r,c,tr,tc,target.type);
      if(stack.some(u=>getEffectiveAttackRange(u,target.type)>=d))return true;
    }
    return false;
  }
  function v198GetUnspentStacks(player){
    const out=[];
    for(let r=0;r<10;r++)for(let c=0;c<8;c++){
      const cell=board[r][c],stack=(cell.units||[]).filter(u=>Number(u.owner)===Number(player));
      if(!stack.length||stack.some(u=>u.isSummonTurn))continue;
      const canMove=v198StackMoveAvailable(r,c,cell,player),canAttack=v198StackAttackAvailable(r,c,cell,player);
      if(!canMove&&!canAttack)continue;
      const hasMoved=stack.some(u=>u.hasMovedThisTurn);
      const actions=[];
      if(canMove)actions.push(hasMoved?'이동 추가 가능':'이동하지 않음');
      if(canAttack)actions.push('공격하지 않음');
      out.push({r,c,stack,canMove,canAttack,actions});
    }
    return out;
  }
  function v198CloseEndTurnModal(){const modal=document.getElementById('v198-endturn-modal');if(modal)modal.style.display='none';}
  function v198ShowEndTurnModal(stacks){
    let modal=document.getElementById('v198-endturn-modal');
    if(!modal){modal=document.createElement('div');modal.id='v198-endturn-modal';modal.style.cssText='position:fixed;inset:0;z-index:31000;background:rgba(2,6,23,.78);display:none;align-items:center;justify-content:center;padding:16px';document.body.appendChild(modal);}
    const cards=stacks.map(item=>{
      const u=item.stack[0],count=item.stack.length,iconLine=item.stack.map(x=>`<span title="${x.name}" style="font-size:19px;line-height:1.15">${x.icon||'👾'}</span>`).join('');
      const badges=item.actions.map(a=>`<span style="display:inline-block;margin:2px;padding:3px 6px;border-radius:5px;background:${a.includes('공격')?'rgba(249,115,22,.17)':'rgba(34,211,238,.15)'};color:${a.includes('공격')?'#fdba74':'#67e8f9'};font-size:11px">${a}</span>`).join('');
      return `<div style="display:flex;align-items:center;gap:10px;padding:9px 10px;background:#0f172a;border:1px solid #334155;border-radius:9px;margin:6px 0"><div style="min-width:72px;max-width:98px;display:flex;gap:1px;align-items:center;flex-wrap:wrap">${iconLine}</div><div style="flex:1;min-width:0"><b style="font-size:13px;color:#e2e8f0">Lv.${u.level} ${u.name}${count>1?` · 스웜 ×${count}`:''}</b><div style="margin-top:3px">${badges}</div><div style="font-size:10px;color:#94a3b8">위치 (${item.r}, ${item.c})</div></div></div>`;
    }).join('');
    modal.innerHTML=`<div style="width:min(520px,97vw);max-height:85vh;overflow:auto;background:#111827;border:1px solid #475569;border-radius:14px;padding:17px;color:#e5e7eb;box-shadow:0 20px 70px #000a"><h3 style="margin:0 0 7px;color:#7dd3fc;font-size:17px">아직 행동할 수 있는 몬스터가 있어요</h3><div style="font-size:12px;line-height:1.6;color:#cbd5e1">이동 또는 공격 가능한 몬스터가 아래에 표시됩니다. 그래도 턴을 종료할까요? 스웜은 분리하지 않고 하나의 묶음으로 표시됩니다.</div><div style="margin:9px 0">${cards}</div><div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px"><button id="v198-endturn-confirm" style="background:#0284c7">그래도 턴 종료</button><button id="v198-endturn-cancel" class="secondary">계속 전투</button></div></div>`;
    modal.style.display='flex';
    document.getElementById('v198-endturn-confirm').onclick=()=>{v198CloseEndTurnModal();endCombatPhase();};
    document.getElementById('v198-endturn-cancel').onclick=v198CloseEndTurnModal;
  }
  window.requestEndCombatPhase=function(){
    if(phase!=='combat'||p1.hp<=0||p2.hp<=0)return;
    if(isAI&&currentPlayer===2){endCombatPhase();return;}
    const outstanding=v198GetUnspentStacks(currentPlayer);
    if(outstanding.length){v198ShowEndTurnModal(outstanding);return;}
    endCombatPhase();
  };
  const v198CombatEndButton=document.querySelector('#combat-controls button[onclick="endCombatPhase()"]');
  if(v198CombatEndButton)v198CombatEndButton.setAttribute('onclick','requestEndCombatPhase()');

  // ---------- 2) Level 4 can be summoned in batches of 1 or 2, never 3 ----------
  const v198OriginalUpdateSummonCountOptions=updateSummonCountOptions;
  updateSummonCountOptions=function(){
    const sel=document.getElementById('summon-monster-select'),count=document.getElementById('summon-count-select');
    if(!sel||!count||!sel.options.length)return v198OriginalUpdateSummonCountOptions();
    const m=MONSTER_TYPES[Number(sel.value)];if(!m)return v198OriginalUpdateSummonCountOptions();
    const capacity=typeof v195SummonCapacity==='function'?v195SummonCapacity(m,currentPlayer):getSwarmLimit(m.level);
    const old=Number(count.value||1),batchLimit=m.name==='녹슨창 해골병'?6:(m.level===4?2:(m.level>=5?1:getSwarmLimit(m.level)));
    const max=Math.max(0,Math.min(capacity,batchLimit));
    if(max<=0){count.innerHTML='<option value="">추가 소환 불가</option>';count.value='';return;}
    const opts=[];
    for(let n=1;n<=max;n++){
      let note='';
      if(m.level===4&&n===2)note=' (한 번에 최대 2마리)';
      else if(m.name==='녹슨창 해골병'&&n===6)note=' (특성: 충전 5개 소모)';
      else if(m.level===1&&n===5)note=' (별 5개 · 할인 없음)';
      else if(m.level===2&&n===4)note=' (15% 할인)';
      else if(m.level===3&&n===3)note=' (15% 할인)';
      opts.push(`<option value="${n}">${n}마리${note}</option>`);
    }
    count.innerHTML=opts.join('');count.value=String(Math.min(max,Math.max(1,old)));
  };
  const v198OriginalConfirmSummon=confirmSummonModal;
  confirmSummonModal=function(){
    const idx=Number(document.getElementById('summon-monster-select')?.value),m=MONSTER_TYPES[idx];
    const count=Number(document.getElementById('summon-count-select')?.value||1),method=document.getElementById('summon-method-select')?.value;
    if(!m||!Number.isInteger(count)||count<1){alert('소환할 몬스터와 수량을 올바르게 선택하세요.');return;}
    const capacity=typeof v195SummonCapacity==='function'?v195SummonCapacity(m,currentPlayer):getSwarmLimit(m.level);
    if(count>capacity){alert(`${m.name}의 현재 소환 가능 수량은 ${capacity}마리입니다. 필드 운용 한도와 기존 스웜 수를 확인하세요.`);updateSummonCountOptions();updateSummonCostPreview();return;}
    if(m.level===4&&count>2){alert('Lv.4 몬스터는 한 번에 1마리 또는 2마리만 소환할 수 있습니다. 남은 별로 나눠 소환해 최대 3마리 스웜을 만들 수 있습니다.');updateSummonCountOptions();return;}
    if(m.level>=5&&count!==1){alert('Lv.5 이상은 한 번에 1마리만 소환할 수 있습니다.');return;}
    const cost=calculateSummonCost(m,count),p=getActivePlayerObject();
    if(!Number.isFinite(cost)||getAvailableStars(p)<cost){alert(`별 부족: 필요 ⭐${cost}, 보유 ⭐${formatPlayerStars(p)}`);return;}
    const netAllowed=method==='net'&&(m.level>=4||cost>=4);
    const methodAllowed=window.v120AllowedSummonMethod(cost,count,method);
    if(!methodAllowed){alert('선택한 방식은 실제 소환 비용 구간과 맞지 않습니다. 무리 소환은 방식 계산에서만 비용 1을 빼며 실제 소모량은 같습니다.');updateSummonMethodOptions();return;}
    /* repeated Lv.4 instant summons are allowed */
    const units=Array.from({length:count},()=>({...m,owner:currentPlayer,remainingMove:m.move,remainingAttacks:m.attacks??1,hasMovedThisTurn:false,hasAttackedThisTurn:false,actionUsedThisTurn:false,isSummonTurn:true,baseAttackUsedThisTurn:false}));
    pendingSummonData={units,method,cost,isPathOnly:false};closeAllModals();
    if(method==='instant'){
      phase='instant_summon_select';const bar=document.getElementById('action-cancel-bar');if(bar)bar.style.display='flex';
      alert(m.level===4?'Lv.4 즉시 소환: 자원이 충분하면 연속 사용할 수 있습니다. 본진 직선거리 2칸 이내의 기존 길을 선택하세요.':'기존 자기 길의 본진 직선거리 2칸 이내를 선택하세요.');updateHUD();renderBoard();return;
    }
    activeNetsList=method==='mininet'?MINI_CUBE_NETS:OFFICIAL_CUBE_NETS;selectedNetIndex=0;pendingShapeIndex=0;currentNetRotation=0;currentNetFlip=false;netPickerStage='shape';
    document.getElementById('net-back-btn').style.display='none';document.getElementById('btn-back-summon-settings').style.display='inline-block';openNetSelectorDirect();
  };

  // ---------- 3) Show target range over empty and occupied cells ----------
  const v198BaseRenderBoard=renderBoard;
  (function(){
    if(document.getElementById('v198-style'))return;
    const style=document.createElement('style');style.id='v198-style';style.textContent=`
      .v198-range-in{outline:2px dashed rgba(56,189,248,.92)!important;outline-offset:-4px;box-shadow:inset 0 0 0 2px rgba(34,211,238,.12)!important;}
      .v198-range-target{outline:3px solid #fb923c!important;outline-offset:-3px;box-shadow:inset 0 0 13px rgba(249,115,22,.28)!important;}
      .v198-range-in.base-p1,.v198-range-in.base-p2{outline-color:#f87171!important;}
      #v198-endturn-modal button{min-width:105px;padding:8px 11px}
      #v198-endturn-modal .secondary{background:#334155}
    `;document.head.appendChild(style);
  })();
  renderBoard=function(){
    v198BaseRenderBoard();
    const cells=document.querySelectorAll('#game-grid .cell');cells.forEach(el=>{el.classList.remove('v198-range-in','v198-range-target');if(el.dataset.v198Title){el.title=el.dataset.v198Title;delete el.dataset.v198Title;}});
    if(phase!=='combat'||activeCombatMode!=='attack'||!selectedUnitCell)return;
    const {r:sr,c:sc}=selectedUnitCell,source=board[sr]?.[sc];if(!source?.units?.length)return;
    const shooters=source.units.filter(u=>Number(u.owner)===Number(currentPlayer)&&!u.isSummonTurn&&getUnitRemainingAttacks(u)>0);if(!shooters.length)return;
    for(const el of cells){
      const r=Number(el.dataset.r),c=Number(el.dataset.c),target=board[r]?.[c];if(!target||r===sr&&c===sc||target.type==='void')continue;
      const dist=getAttackDistance(sr,sc,r,c,target.type);
      const reachable=shooters.some(u=>getEffectiveAttackRange(u,target.type)>=dist);
      const isEnemyBase=(currentPlayer===1&&target.type==='base_p2')||(currentPlayer===2&&target.type==='base_p1');
      const isTarget=isEnemyBase||(target.units||[]).some(u=>Number(u.owner)!==Number(currentPlayer));
      const maxR=Math.max(...shooters.map(u=>getEffectiveAttackRange(u,target.type)));
      const rangeNote=reachable?`사거리 안 · 거리 ${dist}칸 / 현재 유효 사거리 최대 ${maxR}칸 · ${shooters.some(u=>Number(u.range)>1)?(dist===1&&shooters.some(u=>Number(u.range)>1&&!u.hasMovedThisTurn)?'근거리 조건이면 명중 100%; 이동 후/원거리 공격은 명중 75%':'명중 75% · 빗나감 25%'): '명중 100%'}`:`사거리 밖 · 거리 ${dist}칸 / 현재 유효 사거리 최대 ${maxR}칸`;
      el.title=rangeNote;
      if(reachable){el.classList.add('v198-range-in');if(isTarget)el.classList.add('v198-range-target');}
    }
  };

  // ---------- 4) Make the 75% hit / 25% miss rule unmistakable in the selection UI and logs ----------
  v196HitChance=function(unit,distance,targetType=''){
    const baseRange=Math.max(1,Number(unit?.range||1));
    if(baseRange<=1)return 1;
    if(Number(distance)===1&&!unit.hasMovedThisTurn)return 1;
    return .75; // 75% hit, 25% miss.
  };
  const v198OriginalChooseCombatAction=chooseCombatAction;
  chooseCombatAction=function(mode){
    v198OriginalChooseCombatAction(mode);
    if(mode==='attack'&&activeCombatMode==='attack'){
      const hint=document.getElementById('combat-selection-hint');
      const source=selectedUnitCell?board[selectedUnitCell.r]?.[selectedUnitCell.c]:null;
      const u=source?.units?.[selectedUnitIndex??0];
      if(hint&&u)hint.innerHTML=`사거리 ${getEffectiveAttackRange(u,'')}칸 · 총 이동 1~2칸 −1 / 3~4칸 −2(최소 1, 공성 포함). <b>명중 75% / 빗나감 25%</b> (기본 RNG 2+는 미이동 상태에서 거리 1일 때만 100%). 빈칸도 청록색 점선 안이면 현재 사거리 안입니다.`;
    }
  };

  // ---------- 5) Explicitly enforce that a occupied summon tile is legal only for same-swarm merge ----------
  const v198OriginalCanStack=canStackUnitsIntoCell;
  canStackUnitsIntoCell=function(cell,newUnits,player=currentPlayer){
    if(!cell||!newUnits?.length)return false;
    const incoming=newUnits[0];
    if(newUnits.some(u=>Number(u.owner)!==Number(player)||u.name!==incoming.name||Number(u.level)!==Number(incoming.level)))return false;
    if((cell.units||[]).length){
      if((cell.units||[]).some(u=>Number(u.owner)!==Number(player)||u.name!==incoming.name||Number(u.level)!==Number(incoming.level)))return false;
    }
    return v198OriginalCanStack(cell,newUnits,player);
  };
  const v198OriginalCheckNetValidity=checkNetValidityDetailed;
  checkNetValidityDetailed=function(r,c,shape,options={}){
    const result=v198OriginalCheckNetValidity(r,c,shape,options);
    if(!result?.isValid)return result;
    const pathOnly=options.purpose==='pathOnly'||pendingSummonData?.isPathOnly;
    for(const off of shape||[]){
      const rr=r+off.r,cc=c+off.c,cell=board[rr]?.[cc];if(!cell)continue;
      if((cell.units||[]).length){
        // A net footprint occupies six previously empty cells. A monster may only be merged on the anchor,
        // and only if the same species/level and the swarm cap permit it.
        const anchor=off.r===0&&off.c===0;
        if(pathOnly||!anchor||!pendingSummonData?.units||!canStackUnitsIntoCell(cell,pendingSummonData.units,currentPlayer))return {...result,isValid:false};
      }
    }
    return result;
  };

  // ---------- 6) Adaptive AI: advance paths for swarms, use full nets for 4+ star low-tier batches, evade threat ----------
  const v198OriginalSimulateCandidate=v19WithSimulatedCandidate;
  v19WithSimulatedCandidate=function(candidate,callback){
    if(candidate?.type!=='path2')return v198OriginalSimulateCandidate(candidate,callback);
    const originalBoard=board,originalLast=lastCreatedCells,p1Snapshot={...p1},p2Snapshot={...p2};
    board=originalBoard.map(row=>row.map(cell=>({...cell,units:(cell.units||[]).map(u=>({...u}))})));
    try{
      for(const pos of candidate.cells||[]){const cell=board[pos.r]?.[pos.c];if(!cell||cell.type!=='empty')return -Infinity;cell.type='path';cell.createdBy=candidate.player;cell.lastCreated=true;}
      return callback();
    }finally{board=originalBoard;lastCreatedCells=originalLast;Object.assign(p1,p1Snapshot);Object.assign(p2,p2Snapshot);}
  };
  const v198OriginalScoreCandidate=v19ScoreCandidate;
  v19ScoreCandidate=function(candidate,player,threatMaps=null){
    const score=v198OriginalScoreCandidate(candidate,player,threatMaps);
    return score+(Number(candidate?.v198StrategyBonus)||0);
  };
  function v198OwnLowUnits(player){
    const out=[];for(let r=0;r<10;r++)for(let c=0;c<8;c++)for(const u of (board[r][c].units||[]))if(Number(u.owner)===Number(player)&&Number(u.level)<=2)out.push({u,r,c});return out;
  }
  function v198PathBonus(player,r,lowCount,extra=0){
    if(lowCount<2)return extra;
    const progress=player===2?r/9:(9-r)/9;
    return extra+Math.min(8,lowCount*.95)+3.8+progress*3.2;
  }
  const v198OriginalGetActionCandidates=v19GetActionCandidates;
  v19GetActionCandidates=function(player,threatMaps){
    const candidates=v198OriginalGetActionCandidates(player,threatMaps);
    const baseline=evaluateBoardState(player,threatMaps),lowUnits=v198OwnLowUnits(player),lowCount=lowUnits.length;
    // Existing one-cell expansion candidates now become more valuable when the AI has several weak units to advance.
    for(const cand of candidates){
      if(cand.type==='path'){
        cand.v198StrategyBonus=v198PathBonus(player,cand.r,lowCount,0);
        cand.score+=cand.v198StrategyBonus;
      }
    }
    // The rules allow two contiguous path cells in one action. Add a small number of high-value two-cell expansions.
    const connected=v19ConnectedPathSet(player),pairPool=[],seenPairs=new Set();
    for(let r=1;r<=8;r++)for(let c=0;c<8;c++){
      if(board[r][c].type!=='empty'||(board[r][c].units||[]).length)continue;
      const touchesOwn=NEIGHBORS4.some(n=>{const rr=r+n.r,cc=c+n.c;return rr>=0&&rr<10&&cc>=0&&cc<8&&connected.has(`${rr},${cc}`);});
      if(!touchesOwn)continue;
      for(const n of NEIGHBORS4){const rr=r+n.r,cc=c+n.c;if(rr<1||rr>8||cc<0||cc>7||rr===r&&cc===c)continue;const second=board[rr][cc];if(second.type!=='empty'||(second.units||[]).length)continue;
        const key=[`${r},${c}`,`${rr},${cc}`].sort().join('|');if(seenPairs.has(key))continue;seenPairs.add(key);
        const prog1=player===2?r/9:(9-r)/9,prog2=player===2?rr/9:(9-rr)/9;
        if(prog2<prog1-.23)continue;
        const center1=1-Math.abs(c-3.5)/4,center2=1-Math.abs(cc-3.5)/4;
        let nearby=0;for(const x of lowUnits){const d1=Math.abs(x.r-r)+Math.abs(x.c-c),d2=Math.abs(x.r-rr)+Math.abs(x.c-cc);if(Math.min(d1,d2)<=3)nearby++;}
        const rank=(prog1+prog2)*4+(center1+center2)*.8+Math.min(3,nearby)*.4;
        pairPool.push({cells:[{r,c},{r:rr,c:cc}],rank,r,c});
      }
    }
    pairPool.sort((a,b)=>b.rank-a.rank);
    for(const pair of pairPool.slice(0,28)){
      const progress=player===2?pair.r/9:(9-pair.r)/9;
      const cand={type:'path2',player,cells:pair.cells,r:pair.r,c:pair.c,description:`인접한 길 2칸 확장 (${pair.cells.map(x=>`${x.r},${x.c}`).join(')·(')})`};
      cand.v198StrategyBonus=v198PathBonus(player,pair.r,lowCount,1.5+progress*2.0);
      cand.score=v19ScoreCandidate(cand,player,threatMaps)-baseline;
      candidates.push(cand);
    }
    // When a low-level batch costs at least four stars, AI can place a full net and open six connected cells at once.
    // Limit placement samples to keep decision time manageable and always respect per-player active swarm limits.
    const activePlayer=getActivePlayerObject(player),available=getAvailableStars(activePlayer);
    const netPlaces=v19SelectNetPlacements(getAIValidNetPlacement(OFFICIAL_CUBE_NETS,player,'summon'),player,5);
    if(netPlaces.length){
      for(const monster of MONSTER_TYPES.filter(m=>Number(m.level)<=3)){
        if(!canSummonMore(monster,1,player))continue;
        const maxBatch=Math.min(getSwarmLimit(monster.level),monster.level===1?5:monster.level===2?4:3,typeof v195SummonCapacity==='function'?v195SummonCapacity(monster,player):getSwarmLimit(monster.level));
        for(let count=1;count<=maxBatch;count++){
          const cost=calculateSummonCost(monster,count);if(!Number.isFinite(cost)||cost<4||cost>available||!canSummonMore(monster,count,player))continue;
          const units=Array.from({length:count},()=>({...monster,owner:player,remainingMove:monster.move,remainingAttacks:monster.attacks??1,hasMovedThisTurn:false,hasAttackedThisTurn:false,actionUsedThisTurn:false,isSummonTurn:true,baseAttackUsedThisTurn:false}));
          for(const placement of netPlaces.slice(0,3)){
            const cand={type:'summon',player,monster,count,cost,method:'net',placement,units,description:`Lv.${monster.level} ${monster.name} ×${count} (정식 전개도 · ⭐${cost})`};
            cand.v198StrategyBonus=(lowCount>=2?Math.min(4,lowCount*.45):0)+(count>=3?1.1:0)+(player===2?placement.r/9: (9-placement.r)/9)*1.3;
            cand.score=v19ScoreCandidate(cand,player,threatMaps)-baseline+v19RoleSummonBonus(monster,count,placement,player);
            candidates.push(cand);
          }
        }
      }
    }
    return candidates.sort((a,b)=>b.score-a.score);
  };
  const v198OriginalApplyAIAction=v19ApplyAIAction;
  v19ApplyAIAction=function(candidate){
    if(candidate?.type==='path2'){
      const valid=(candidate.cells||[]).every(p=>board[p.r]?.[p.c]?.type==='empty'&&!(board[p.r][p.c].units||[]).length);
      if(!valid){logMessage('[AI 길 확장] 선택한 두 칸 중 빈칸이 아닌 곳이 있어 한 칸 확장으로 대체합니다.','sys');const p=candidate.cells?.[0];if(p&&board[p.r]?.[p.c]?.type==='empty'){markNewPathCells([p],2);finishActionAndAutoTransition(`[AI 전술 확장] 길 1칸 (${p.r},${p.c})`);}else finishActionAndAutoTransition('[AI 대기] 유효한 길 확장 칸이 없습니다.');return;}
      markNewPathCells(candidate.cells,2);finishActionAndAutoTransition(`[AI 적극 확장] 인접한 길 2칸 생성 · ${candidate.cells.map(p=>`(${p.r},${p.c})`).join(' + ')}${v198OwnLowUnits(2).length>=2?' · 위니 스웜 진군로 확장':''}`);return;
    }
    return v198OriginalApplyAIAction(candidate);
  };
  const v198OriginalMoveScore=v19MoveScore;
  v19MoveScore=function(sr,sc,tr,tc,distance,player,baseScore,threatMaps){
    const base=v198OriginalMoveScore(sr,sc,tr,tc,distance,player,baseScore,threatMaps);
    const dangerMap=threatMaps?.enemy;if(!dangerMap)return base;
    const source=board[sr]?.[sc],stack=source?.units?.filter(u=>Number(u.owner)===Number(player))||[];if(!stack.length)return base;
    const before=Math.max(0,Number(dangerMap[sr]?.[sc]||0)),after=Math.max(0,Number(dangerMap[tr]?.[tc]||0));
    const valueFactor=1+Math.min(2,stack.length*.35)+Math.min(1.4,Math.max(...stack.map(u=>Number(u.hp)||1))*.12);
    // Keep normal matches on the original scorer; the calibrated approach score is for operator observation only.
    if(!window.__operatorAiLabActive)return base+(before-after)*2.8*valueFactor-Math.max(0,after-before)*.7;
    // The old uncapped risk bonus could reach dozens of points for a crowded swarm, so moving away
    // from danger routinely outranked a legal attack and caused both AI sides to kite indefinitely.
    // Retain evasive positioning, but cap it to the same order of magnitude as a tactical action.
    const escapeBonus=Math.min(5,Math.max(0,before-after)*1.15*valueFactor);
    const exposePenalty=Math.min(3,Math.max(0,after-before)*.7);
    const enemyBaseType=player===1?'base_p2':'base_p1';
    const moving=stack;
    const engagementGap=(rr,cc)=>{
      let bestGap=Infinity;
      for(let ar=0;ar<10;ar++)for(let ac=0;ac<8;ac++){
        const target=board[ar]?.[ac];if(!target)continue;
        const enemy=Array.isArray(target.units)&&(target.units||[]).some(u=>Number(u.owner)!==Number(player));
        const baseTarget=target.type===enemyBaseType;
        if(!enemy&&!baseTarget)continue;
        const dist=getAttackDistance(rr,cc,ar,ac,target.type);
        const range=Math.max(0,...moving.map(u=>getEffectiveAttackRange(u,target.type)));
        const gap=Math.max(0,dist-range);if(gap<bestGap)bestGap=gap;
      }
      return Number.isFinite(bestGap)?bestGap:99;
    };
    const gapGain=engagementGap(sr,sc)-engagementGap(tr,tc);
    const approachBonus=Math.max(-2,Math.min(2,gapGain))*2.5;
    const forwardSteps=player===1?sr-tr:tr-sr;
    const forwardBonus=Math.max(-2,Math.min(2,forwardSteps))*.45;
    const centerBefore=1-Math.abs(sc-3.5)/4,centerAfter=1-Math.abs(tc-3.5)/4;
    const centerBonus=(centerAfter-centerBefore)*1.2;
    // Preserve the original board-state score and threat judgement, adding a bounded incentive to close on targets.
    return base+escapeBonus-exposePenalty+approachBonus+forwardBonus+centerBonus;
  };

  // ---------- 7) Clear labels: 75% means hit, 25% means miss; explain net option for 4+ star batches ----------
  const v198OriginalUpdateMethodOptions=updateSummonMethodOptions;
  updateSummonMethodOptions=function(){
    v198OriginalUpdateMethodOptions();v198UpdateSummonMethodHint();
  };
  function v198UpdateSummonMethodHint(){
    const sel=document.getElementById('summon-monster-select'),cnt=document.getElementById('summon-count-select'),method=document.getElementById('summon-method-select');
    if(!sel||!cnt||!method)return;
    const m=MONSTER_TYPES[Number(sel.value)];if(!m||sel.value==='')return;
    const count=Number(cnt.value||1),cost=calculateSummonCost(m,count);
    let net=Array.from(method.options).find(o=>o.value==='net');
    if(m.level<=3&&Number.isFinite(cost)&&cost>=4&&!net){net=new Option('', 'net');method.add(net);}
    if(m.level<=3&&(!Number.isFinite(cost)||cost<4)&&net){const wasSelected=method.value==='net';net.remove();if(wasSelected)method.value='instant';}
    net=Array.from(method.options).find(o=>o.value==='net');
    if(net)net.textContent=m.level<=3?`정식 전개도 소환 · ⭐${cost} 소모 (6칸 길 확장)`:`정식 전개도 소환 (6칸 길 확장)`;
  }
  const v198OriginalUpdateCostPreview=updateSummonCostPreview;
  updateSummonCostPreview=function(){const ret=v198OriginalUpdateCostPreview();v198UpdateSummonMethodHint();return ret;};

  // Title/changelog.
  document.title=document.title.replace(/v1\.9\.7/g,'v1.9.8');
  const h1=document.querySelector('h1');if(h1)h1.textContent=h1.textContent.replace(/1\.9\.7/g,'1.9.8');
  const changelog=document.getElementById('changelog-box');
  if(changelog&&!changelog.innerHTML.includes('ver. 1.9.8')){
    changelog.insertAdjacentHTML('afterbegin',`<b>ver. 1.9.8 (2026-10-11) - 전투 턴 확인·스웜 한도·사거리 표시·AI 전술 확장</b><br>- <b>[턴 종료]</b> 이동 또는 공격이 가능한 몬스터가 있으면 스웜 단위 아이콘과 남은 행동을 보여주고, 확인 후 턴 종료하도록 했습니다. 자동 종료와 AI의 턴 종료는 확인창을 거치지 않습니다.<br>- <b>[Lv.4 소환]</b> 수량 선택은 1/2마리만 제공하며, 최종 검증에서도 한 번에 최대 2마리를 강제합니다. 필드 한도 3마리는 별을 모아 나눠 소환한 뒤 합체할 수 있습니다.<br>- <b>[사거리]</b> 공격 모드에서 빈칸·몬스터 칸·본진에 현재 유효 사거리를 청록 점선으로 표시하고, 칸 위에 거리와 명중/빗나감 확률을 표시합니다. 원거리 공격은 명중 60%, 빗나감 40% 규칙입니다.<br>- <b>[소환 위치]</b> 같은 이름·레벨·소유자의 유효 스웜 합체 외에는 점유된 칸에 소환할 수 없도록 공통 검증을 보강했습니다.<br>- <b>[AI 전술]</b> 저레벨 유닛이 여러 마리 있으면 1칸/인접 2칸 길 확장을 더 적극적으로 평가합니다. 4⭐ 이상을 쓰는 Lv.1~3 스웜도 정식 전개도 소환 후보로 추가하고, 원거리 위협 구역에서 빠져나오는 이동을 더 높게 평가합니다.<br><br>`);
  }
  setTimeout(()=>{try{v198UpdateSummonMethodHint();}catch(_){}},0);
})();
