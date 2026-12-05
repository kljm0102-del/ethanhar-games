
// ===== v1.10.1 patch: mobile HUD, confirmations, safe modal minimize, terrain rules =====
(function(){
  const VERSION='1.10.4';
  document.title=document.title.replace(/v1\.10\.0/g,VERSION);
  const vh=document.querySelector('.version');if(vh)vh.textContent=`ver. ${VERSION} OPERATOR (운영자 분석 빌드)`;
  // Spellcaster balancing is authored in v201MageSpecs: preserve attack and range, and charge the range budget against HP.
  // Do not apply an additional generic stat decrement here; it used to reduce apprentice mage ATK by mistake.
  const ch=document.getElementById('changelog-box');
  if(ch&&!ch.innerHTML.includes('ver. 1.10.2'))ch.insertAdjacentHTML('afterbegin',`<b>ver. 1.10.2 (2026-10-12) - 영창 예산·전투 규칙 보정</b><br>- <b>[영창 밸런스]</b> 표기 사거리와 공격력은 유지하고 사거리 가중치 예산만 HP에서 부담합니다. 무료 사거리 예산 예외를 제거했습니다.<br>- <b>[영창 보조 칸]</b> 플레이어와 AI 모두 주 대상의 사거리만 검사하고, 상하좌우 인접 보조 칸은 거리 제한 없이 선택합니다. 빈 칸은 피해가 없으며, 아군 칸은 경고 후 피해를 받을 수 있습니다.<br>- <b>[전개도]</b> 앵커는 자기 영역 안에서 길/본진 어느 쪽 소유와도 인접할 수 있고, 나머지 전개도 칸은 상대 영역으로 넘어갈 수 있습니다(모두 빈칸이어야 함).<br>- <b>[공성/길 파괴]</b> 공성 공격은 사거리 내 빈 일반 길을 75% 확률로 파괴합니다. 개척력의 눈은 1~4칸 비용 2/3/5/6, 연결성 및 점유/강화/파괴 불가 조건을 적용합니다.<br><br>`);
  if(ch&&!ch.innerHTML.includes('ver. 1.10.4'))ch.insertAdjacentHTML('afterbegin',`<b>ver. 1.10.4 (2026-10-12) - 확인창·AI 공격 선택 보정</b><br>- <b>[길 생성 확인]</b> 1~2칸 길 생성은 칸을 찍을 때가 아니라 최종 생성 버튼을 누를 때 확인합니다. 유효하지 않은 소환/전개 위치에서는 확인창을 띄우지 않고 기존 오류 안내를 유지합니다.<br>- <b>[AI 공격 선택]</b> 사거리 내 공격자를 직접 선택하고, 영창 몬스터는 영창 거리 기준으로 후보를 평가합니다. 첫 스웜 개체가 사거리 밖인데도 그 개체로 공격하는 경우를 방지합니다.<br><br>`);
  const style=document.createElement('style');style.id='v1101-style';style.textContent=`
    @media(max-width:900px){.turn-banner{position:sticky;top:0;z-index:1200;padding:8px 10px;font-size:14px;box-shadow:0 5px 14px #020617aa}.container,.side-panel{padding:9px!important}.control-panel{padding:7px!important;gap:3px!important}.control-panel button,button{margin:3px;padding:9px 10px;font-size:13px}.hud-container{gap:5px}.player-status-card{padding:7px;font-size:11px}.log-box-side{height:150px!important;max-height:24vh!important}.board-wrapper{margin:5px 0}.combat-readout{font-size:12px;padding:6px}.modal-box{padding:13px!important;max-height:82dvh!important}.net-grid{gap:6px!important}}
    .v1101-minimize{position:sticky;top:0;float:right;z-index:10;background:#475569!important;padding:7px 9px!important;margin:0 0 8px 8px!important;font-size:12px!important}
    #v1101-restore-dock{position:fixed;right:10px;bottom:10px;z-index:10000;display:none;max-width:85vw;background:#0f172a;border:1px solid #38bdf8;border-radius:12px;padding:8px;box-shadow:0 8px 30px #0009}
    #v1101-restore-dock button{margin:2px;padding:8px 10px;font-size:12px}
    .v1101-confirm-banner{background:#422006;color:#fef3c7;border:1px solid #d97706;border-radius:8px;padding:8px;font-size:12px;margin:6px 0}
  `;document.head.appendChild(style);
  // The log is a chronological feed: keep newest actions visible.
  const log=document.getElementById('game-log');if(log){/* Scroll following is handled by the reading-aware observer. */}
  // Generic minimize/restore for fixed modal dialogs; game state is untouched.
  const dock=document.createElement('div');dock.id='v1101-restore-dock';dock.innerHTML='<span style="font-size:12px;color:#cbd5e1;margin-right:6px">최소화된 창</span>';document.body.appendChild(dock);
  let minimized=[];
  function minimizeModal(modal){if(!modal||modal.style.display==='none')return;modal.dataset.v1101WasVisible='1';modal.style.display='none';minimized=minimized.filter(x=>x!==modal);minimized.push(modal);renderDock();}
  function restoreModal(modal){if(!modal)return;minimized=minimized.filter(x=>x!==modal);modal.style.display='flex';renderDock();}
  function renderDock(){dock.querySelectorAll('[data-restore-modal]').forEach(x=>x.remove());minimized.forEach((m,i)=>{const b=document.createElement('button');b.dataset.restoreModal='1';b.textContent=(m.querySelector('h2,h3,#net-modal-title')?.textContent||m.id||'창').trim().slice(0,18)+' 복원';b.onclick=()=>restoreModal(m);dock.appendChild(b);});dock.style.display=minimized.length?'block':'none';}
  const modalIds=['dice-modal','rulebook-modal','summon-modal','net-modal','monster-card-modal','ai-select-modal','roster-modal','v201-spell-modal'];
  function attachModalControls(){modalIds.forEach(id=>{const m=document.getElementById(id);if(!m||m.dataset.v1101MinBtn) return;const box=m.querySelector('.modal-box,.v201-spell-panel')||m.firstElementChild||m;if(!box)return;const b=document.createElement('button');b.className='v1101-minimize';b.type='button';b.textContent='▁ 최소화';b.onclick=e=>{e.preventDefault();e.stopPropagation();minimizeModal(m);};box.insertBefore(b,box.firstChild);m.dataset.v1101MinBtn='1';});}
  attachModalControls();new MutationObserver(attachModalControls).observe(document.body,{childList:true,subtree:true});
  const oldCloseAllModalsForDock=window.closeAllModals;
  if(typeof oldCloseAllModalsForDock==='function')window.closeAllModals=function(){const result=oldCloseAllModalsForDock.apply(this,arguments);minimized=[];renderDock();return result;};
  // Confirm before final board-changing taps. The original handler still performs all validation.
  const originalCellClick=window.onCellClick;
  if(typeof originalCellClick==='function')window.onCellClick=function(r,c){
    const cell=board?.[r]?.[c];
    if(['net_path_only_select','place_path_select','mininet_summon_select'].includes(phase)){
      const net=activeNetsList?.[selectedNetIndex];const shape=net?getCurrentNetShape(net.shape):[];
      const pathOnly=phase==='net_path_only_select';
      const validity=net&&shape.length?checkNetValidityDetailed(r,c,shape,{purpose:pathOnly?'pathOnly':'summon'}):null;
      const stackOK=pathOnly||!pendingSummonData?.units||canStackUnitsIntoCell(board?.[r]?.[c],pendingSummonData.units,currentPlayer);
      if(validity?.isValid&&stackOK){
        const kind=pathOnly?'전개도 길 생성':phase==='mininet_summon_select'?'간이전개도 소환':'정식 전개도 소환';
        if(!confirm(`${kind}\n앵커 위치: ${String.fromCharCode(65+c)}${r+1} (열 ${String.fromCharCode(65+c)} · 행 ${r+1})\n선택한 위치에 적용할까요?`))return;
      }
    }else if(phase==='instant_summon_select'){
      const data=pendingSummonData,u=data?.units?.[0];
      const valid=!!u&&cell?.type==='path'&&territoryContains(r,currentPlayer)&&getStraightDistanceFromBase(r,c,currentPlayer)<=2&&canStackUnitsIntoCell(cell,data.units,currentPlayer);
      if(valid&&!confirm(`${u.name} ${data.units.length}마리를 ${String.fromCharCode(65+c)}${r+1} (열 ${String.fromCharCode(65+c)} · 행 ${r+1})에 소환할까요?`))return;
    }
    // Siege path attack: consumes the stack's attack opportunity even on a miss.
    if(phase==='combat'&&activeCombatMode==='attack'&&selectedUnitCell){
      const src=board[selectedUnitCell.r]?.[selectedUnitCell.c],target=cell;
      const stack=(src?.units||[]).filter(u=>Number(u.owner)===Number(currentPlayer)&&!u.isSummonTurn&&getUnitRemainingAttacks(u)>0);
      const siegePattern=/공성|투석|화포|드워프 거석 투석기|발리스타/;
      const siegeAttackers=stack.filter(u=>siegePattern.test(`${u.name} ${u.role||''}`));
      const pathDistance=getAttackDistance(selectedUnitCell.r,selectedUnitCell.c,r,c,target?.type||'');
      const inRangeSiege=siegeAttackers.filter(u=>getEffectiveAttackRange(u,target?.type||'')>=pathDistance);
      if(inRangeSiege.length&&target?.type==='path'&&!(target.units||[]).length&&!target.fortified&&!target.unbreakable){
        if(!confirm(`공성 공격으로 ${String.fromCharCode(65+c)}${r+1}의 길을 공격할까요?\n거리 ${pathDistance} · 공성 사거리 내 · 성공 확률 75% · 실패해도 공격 기회는 소모됩니다.`))return;
        const commitSiege=()=>{inRangeSiege.forEach(u=>{u.remainingAttacks=Math.max(0,getUnitRemainingAttacks(u)-1);u.hasAttackedThisTurn=true;u.actionUsedThisTurn=true;});return true;};
        if(window.dttPieceActions?.spell)window.dttPieceActions.spell(commitSiege,selectedUnitCell.r,selectedUnitCell.c,r,c);else commitSiege();
        const siegeHit=Math.random()<0.75;
        window.dttPieceActions.voice(inRangeSiege[0],siegeHit,selectedUnitCell.r,selectedUnitCell.c,r,c);
        if(siegeHit){target.type='empty';target.createdBy=null;target.lastCreated=false;target.fortified=false;target.unbreakable=false;logMessage(`[공성 파괴 성공] ${inRangeSiege.map(u=>u.name).join('·')}가 길 ${String.fromCharCode(65+c)}${r+1}을 파괴했습니다.`,currentPlayer);}else logMessage(`[공성 파괴 실패] 길 ${String.fromCharCode(65+c)}${r+1} · 명중률 75%`,currentPlayer);
        activeCombatMode=null;selectedUnitCell=null;selectedUnitIndex=null;const bar=document.getElementById('combat-selection-bar');if(bar)bar.style.display='none';updateHUD();renderBoard();if(typeof scheduleAutoEndIfNoCombatActions==='function')scheduleAutoEndIfNoCombatActions();return;
      }
    }
    return originalCellClick.apply(this,arguments);
  };
  // Path building is a multi-click selection; confirmation belongs on the final action button,
  // not on the first/second tile tap.
  const v1103OriginalConfirmPathBuild=window.v196ConfirmPathBuild;
  if(typeof v1103OriginalConfirmPathBuild==='function')window.v196ConfirmPathBuild=function(){
    if(phase==='single_path_select'&&Array.isArray(v196PendingPathCells)&&v196PendingPathCells.length>=1){
      const coords=v196PendingPathCells.map(pos=>({r:Number(pos.r),c:Number(pos.c)}));
      const player=getActivePlayerObject();
      const inBounds=coords.every(pos=>pos.r>0&&pos.r<9&&pos.c>=0&&pos.c<8);
      const empty=coords.every(pos=>board[pos.r]?.[pos.c]?.type==='empty');
      const enoughEarth=Number(player?.earth||0)>=coords.length;
      const firstConnected=coords.length>0&&v196CellTouchesPathOrBase(coords[0].r,coords[0].c);
      const adjacent=coords.length<2||(Math.abs(coords[0].r-coords[1].r)+Math.abs(coords[0].c-coords[1].c)===1);
      if(inBounds&&empty&&enoughEarth&&firstConnected&&adjacent){
        const label=coords.length===1?'1칸':'인접한 2칸';
        const where=coords.map(pos=>`(${pos.r+1},${pos.c+1})`).join(' + ');
        if(!confirm(`${label} 길을 생성할까요?\n선택 위치: ${where}\n개척력 자원 ${coords.length}개 사용`))return;
      }
    }
    return v1103OriginalConfirmPathBuild.apply(this,arguments);
  };
  // Destruction action: costs 2/3/5/6 Earth for 1/2/3/4 paths.
  const oldUpdateDestroy=window.updateDestroySelectionUI;
  if(typeof oldUpdateDestroy==='function')window.updateDestroySelectionUI=function(){oldUpdateDestroy();const text=document.getElementById('destroy-selection-text');const btn=document.getElementById('btn-confirm-destroy');if(text)text.innerText=`파괴 선택: ${destroySelection.length}/4칸 · 비용 ${destroySelection.length===1?2:destroySelection.length===2?3:destroySelection.length===3?5:destroySelection.length===4?6:0} 개척력 · 모두 첫 칸과 연결된 연속 경로`;if(btn)btn.disabled=destroySelection.length<1;};
  const oldCellClick=window.onCellClick;
  // Selection cap/adjacency uses one connected set, not just adjacent to the immediately previous selection.
  if(typeof oldCellClick==='function')window.onCellClick=function(r,c){
    if(phase==='destroy_path'){
      const cell=board?.[r]?.[c];if(!isDestructiblePath(r,c)){alert('몬스터가 서 있거나 강화/파괴 불가인 길은 선택할 수 없습니다.');return;}
      const idx=destroySelection.findIndex(x=>x.r===r&&x.c===c);if(idx>=0){destroySelection.splice(idx,1);updateDestroySelectionUI();renderBoard();return;}
      if(destroySelection.length>=4){alert('한 번에 최대 4칸까지 선택할 수 있습니다.');return;}
      if(destroySelection.length){const seen=new Set(destroySelection.map(x=>`${x.r},${x.c}`));let changed=true;while(changed){changed=false;for(const x of destroySelection)for(const n of NEIGHBORS4){const rr=x.r+n.r,cc=x.c+n.c,k=`${rr},${cc}`;if(destroySelection.some(y=>y.r===rr&&y.c===cc))continue;if(rr===r&&cc===c){seen.add(k);changed=false;break;}}}
        const connected=destroySelection.some(x=>Math.abs(x.r-r)+Math.abs(x.c-c)===1);if(!connected){alert('선택한 모든 칸은 상하좌우로 이어진 하나의 경로여야 합니다.');return;}}
      destroySelection.push({r,c});updateDestroySelectionUI();renderBoard();return;
    }
    return oldCellClick.apply(this,arguments);
  };
  // Final Earth Eye resolver avoids the older fixed-cost (2 Earth) wrapper, which rejected
  // a correctly paid 1-cell/2-cell destruction once the remaining Earth dropped below 2.
  window.confirmDestroySelection=function(){
    if(phase!=='destroy_path'||!Array.isArray(destroySelection)||destroySelection.length<1)return;
    const p=getActivePlayerObject(),n=destroySelection.length,cost=({1:2,2:3,3:5,4:6})[n];
    if(typeof v215State!=='undefined'&&v215State.pathMode==='create'){alert('이번 턴에는 길 생성을 선택했으므로 길 파괴는 할 수 없습니다.');return;}
    if(Number(p.destroyCooldown||0)>0){alert(`길 파괴 쿨타임 중입니다 (${p.destroyCooldown}턴 남음).`);return;}
    if(!Number.isFinite(cost)){alert('1~4칸을 선택하세요.');return;}
    const selected=destroySelection.map(pos=>({r:Number(pos.r),c:Number(pos.c)}));
    if(selected.some(pos=>!isDestructiblePath(pos.r,pos.c))){alert('몬스터가 있거나 강화/파괴 불가인 길은 파괴할 수 없습니다.');return;}
    const keys=new Set(selected.map(pos=>`${pos.r},${pos.c}`));
    const reached=new Set(selected.length?[[selected[0].r,selected[0].c].join(',')]:[]);let changed=true;
    while(changed){changed=false;for(const pos of selected){const key=`${pos.r},${pos.c}`;if(reached.has(key))continue;for(const seenKey of reached){const [rr,cc]=seenKey.split(',').map(Number);if(Math.abs(rr-pos.r)+Math.abs(cc-pos.c)===1){reached.add(key);changed=true;break;}}}}
    if(reached.size!==keys.size){alert('선택한 모든 길은 상하좌우로 연결되어야 합니다.');return;}
    if(Number(p.earth||0)<cost){alert(`개척력 자원이 부족합니다. ${n}칸 파괴에는 ${cost}개가 필요합니다.`);return;}
    if(!confirm(`선택한 ${n}칸의 길을 파괴할까요? 개척력 자원 ${cost}개를 사용합니다.`))return;
    p.earth=Number(p.earth||0)-cost;
    selected.forEach(({r,c})=>{board[r][c].type='empty';board[r][c].createdBy=null;board[r][c].lastCreated=false;board[r][c].fortified=false;board[r][c].unbreakable=false;});
    lastCreatedCells=lastCreatedCells.filter(pos=>!selected.some(q=>q.r===pos.r&&q.c===pos.c));
    p.destroyCooldown=3;destroySelection=[];const panel=document.getElementById('destroy-selection-panel');if(panel)panel.style.display='none';
    window.__v1101DestroyCostAlreadyPaid=true;
    finishActionAndAutoTransition(`[길 파괴] ${n}칸 파괴 (개척력 ${cost}개 사용 · 다음 2번의 내 턴은 길 파괴 불가)`);
    window.__v1101DestroyCostAlreadyPaid=false;updateHUD();
  };
  // Spell splash: friendly target requires a warning before resolver consumes the attack.
  document.addEventListener('click',e=>{const b=e.target.closest?.('[data-v201-choice]');if(!b)return;if(!document.getElementById('v201-spell-modal'))return;const idx=Number(b.dataset.v201Choice);const root=document.getElementById('v201-spell-modal');const choices=root?Array.from(root.querySelectorAll('[data-v201-choice]')):[];const text=b.textContent||'';if(text.includes('아군 피해')&&!confirm('보조 칸에 아군이 있습니다. 아군에게 피해를 줄 수 있습니다. 그래도 선택할까요?')){e.stopPropagation();e.preventDefault();return;}} ,true);
  // AI: do not end combat while a legal direct attack exists. This guard fixes path-only AI turns.
  const prevAIStep=window.v19AICombatStep;
  if(typeof prevAIStep==='function')window.v19AICombatStep=function(iteration=0){
    if(isAI&&Number(currentPlayer)===2&&phase==='combat'&&iteration<35){
      for(let r=0;r<10;r++)for(let c=0;c<8;c++){
        const src=board[r][c],stack=(src.units||[]).filter(u=>Number(u.owner)===2&&!u.isSummonTurn&&getUnitRemainingAttacks(u)>0);if(!stack.length)continue;
        let candidate=null;
        for(let tr=0;tr<10;tr++)for(let tc=0;tc<8;tc++){
          const target=board[tr][tc];if(!(target.units||[]).some(u=>Number(u.owner)===1))continue;
          const defenders=(target.units||[]).filter(u=>Number(u.owner)===1);
          const attackers=stack.filter(u=>{
            const dist=(typeof v201IsMage==='function'&&v201IsMage(u)&&target.type!=='base_p1'&&target.type!=='base_p2')?v201SpellDistance(r,c,tr,tc):getAttackDistance(r,c,tr,tc,target.type);
            return getEffectiveAttackRange(u,target.type)>=dist;
          });if(!attackers.length)continue;
          const targetDef=Math.min(...defenders.map(d=>Number(d.def||0)));
          const value=attackers.reduce((sum,u)=>sum+Math.max(0,(typeof v201IsMage==='function'&&v201IsMage(u)?Math.floor(Number(u.atk||0)/2):Number(u.atk||0))-targetDef),0)+attackers.length*.25;
          if(!candidate||value>candidate.value)candidate={tr,tc,value,attacker:attackers[0]};
        }
        if(candidate){logMessage(`[AI 직접 공격 우선] (${r},${c}) → (${candidate.tr},${candidate.tc})`,2);resolveUnitAttack(candidate.attacker||stack[0],r,c,candidate.tr,candidate.tc,2,false);updateHUD();renderBoard();setTimeout(()=>window.v19AICombatStep(iteration+1),220);return;}
      }
    }
    return prevAIStep.apply(this,arguments);
  };
  // Compact sticky turn/action hint and accessible minimize state for the active game screen.
  const banner=document.querySelector('.turn-banner');if(banner){banner.setAttribute('aria-live','polite');}
})();
