
/* v1.10.22: codex organization, match-only ban view, and direct drag-to-move */
(function(){
  'use strict';
  const VERSION='1.10.22';
  const $=id=>document.getElementById(id);
  document.title=`브린홀트의 유희 · v${VERSION} OPERATOR`;
  const badge=document.querySelector('.version');if(badge)badge.textContent=`ver. ${VERSION} OPERATOR`;
  const heading=document.querySelector('h1');if(heading)heading.innerHTML=heading.innerHTML.replace(/1\.10\.\d+/g,VERSION);
  const changelog=$('changelog-box');
  if(changelog&&!$('v122-changelog-entry')){
    const e=document.createElement('div');e.id='v122-changelog-entry';e.style.cssText='padding:8px 0 12px;border-bottom:1px solid #334155';
    e.innerHTML='<b>ver. 1.10.22 · 도감 탭/밴 필터·직접 드래그 이동</b><br>• 도감을 몬스터 목록, 전투 확률 계산기, 규칙·예산 탭으로 분리했습니다. 이번 판에는 사용 가능/밴/전체 보기 필터를 제공합니다.<br>• 밴된 몬스터의 스탯과 특수능력은 계속 볼 수 있고, 도감을 정렬·분류해도 밴 표시가 유지됩니다. 대기화면에서는 이전 경기 밴 표식을 숨깁니다.<br>• 전투 중 행동 가능한 아군 무리를 길 칸으로 드래그해 이동할 수 있습니다. 유효하지 않은 칸은 이동을 취소하고 이유를 안내합니다. 기존 클릭 후 이동 방식도 유지합니다.<br>• 몬스터나 특수능력 자체와 밴 규칙은 변경하지 않았습니다.';
    changelog.insertBefore(e,changelog.firstChild);
  }

  // ----- Codex: separate roster, combat calculator and rules/budget explanation -----
  let codexObserver=null;
  let codexTab='roster';
  function isMatchLive(){
    return !!($('game-screen')?.classList.contains('active') && Array.isArray(window.__v214BannedNames) && window.__v214BanSummary);
  }
  function liveRoster(){try{return typeof MONSTER_TYPES!=='undefined'?MONSTER_TYPES:(window.MONSTER_TYPES||[]);}catch(_){return window.MONSTER_TYPES||[];}}
  function isBannedName(name){return isMatchLive()&&(window.__v214BannedNames||[]).includes(String(name||''));}
  function activeBudgetText(){
    return `<div class="v122-rule-section"><h4>스탯 예산 계산</h4><p><b>계산 점수</b> = HP + ATK + 방어 비용 + 이동 비용 + 사거리 비용</p><ul><li>방어 비용: Lv.1~5는 DEF × 1.5, Lv.6 이상은 max(0, DEF − 1) × 1.5</li><li>이동 비용: (MOV − 1) × 이동 가중치. Lv.1~2 ×1, Lv.3 ×1.5, Lv.4 이상 ×2</li><li>일반 사거리 비용: RNG × 기본 가중치 + 할증. 기본 가중치 Lv.1~3 ×1, Lv.4~5 ×1.5, Lv.6 이상 ×2. RNG 3부터 +1, RNG 4부터 추가 +2</li><li>영창 몬스터 사거리 비용: RNG × 기본 가중치. 사거리 4에서만 +1 할증</li></ul><p>목표 예산은 Lv.1~9 순서로 <b>4.0 / 8.0 / 11.1 / 14.0 / 17.0 / 19.8 / 22.4 / 24.8 / 27.0</b>입니다. HP는 공격력·방어·이동·사거리 비용을 뺀 나머지를 정수 내림해 산출합니다. 영창의 절약 점수는 공격력 증가가 아니라 HP 보정에 쓰입니다.</p></div>
    <div class="v122-rule-section"><h4>이번 경기의 밴 방식</h4><p>밴은 P1/P2 공통입니다. Lv.1·2·3은 각 1종 제외하고, Lv.4 제외 수는 Lv.5 밴 수에 따라 정해집니다. Lv.5~9는 정해진 출전 가능 종 수를 유지하도록 나머지가 제외됩니다. 대군체 슬라임은 융합 전용이라 일반 밴 풀에서 빠집니다.</p><p>도감 목록은 경기 중에도 스탯·특성 확인을 위해 밴된 몬스터를 완전히 삭제하지 않습니다. ‘사용 가능’, ‘밴된 몬스터’, ‘전체’ 보기로 전략 정보를 확인합니다.</p></div>
    <div class="v122-rule-section"><h4>소환 방식 구간</h4><p>방식 판정용 비용 1~2는 기존 길 위 즉시 소환, 3~5는 즉시 소환 또는 간이 전개도, 6~7은 간이 또는 정식 전개도, 8 이상은 정식 전개도입니다. 2마리 이상 무리 소환은 방식 판정에서만 실제 비용보다 1 낮게 취급합니다. 실제 소환력은 할인되지 않습니다.</p><p>간이 전개도는 개척력 4개, 정식 전개도는 개척력 5개를 사용합니다. 이 문서는 현행 규칙 설명이며, 아래 텍스트로 제공한 신규 몬스터·특수능력 제안은 아직 게임에 적용하지 않았습니다.</p></div>`;
  }
  function ensureCodexLayout(){
    const modal=document.querySelector('#roster-modal .modal-box');
    const table=$('roster-table-content');
    if(!modal||!table)return;
    const p=modal.querySelector('p');
    if(p){p.textContent='몬스터 목록에서 스탯·역할·특수능력을 확인하세요. 경기 중에는 출전 가능한 몬스터와 밴된 몬스터를 분리해 볼 수 있습니다.';}
    let nav=$('v122-codex-tabs');
    if(!nav){
      nav=document.createElement('div');nav.id='v122-codex-tabs';nav.setAttribute('role','tablist');
      nav.innerHTML='<button type="button" data-tab="roster" role="tab">몬스터 도감</button><button type="button" data-tab="odds" role="tab">전투 계산기</button><button type="button" data-tab="rules" role="tab">규칙 · 예산</button>';
      if(p)p.insertAdjacentElement('afterend',nav);else modal.insertBefore(nav,modal.firstChild);
      nav.addEventListener('click',e=>{const b=e.target.closest('button[data-tab]');if(!b)return;codexTab=b.dataset.tab;showCodexTab();});
    }
    let rosterPanel=$('v122-codex-roster');
    let oddsPanel=$('v122-codex-odds');
    let rulesPanel=$('v122-codex-rules');
    if(!rosterPanel){rosterPanel=document.createElement('section');rosterPanel.id='v122-codex-roster';rosterPanel.className='v122-codex-panel';}
    if(!oddsPanel){oddsPanel=document.createElement('section');oddsPanel.id='v122-codex-odds';oddsPanel.className='v122-codex-panel';}
    if(!rulesPanel){rulesPanel=document.createElement('section');rulesPanel.id='v122-codex-rules';rulesPanel.className='v122-codex-panel';rulesPanel.innerHTML=activeBudgetText();}
    const controls=$('v201-roster-controls');
    const scroller=table.parentElement;
    if(controls&&controls.parentElement!==rosterPanel)rosterPanel.appendChild(controls);
    if(scroller&&scroller.parentElement!==rosterPanel)rosterPanel.appendChild(scroller);
    const odds=$('v195-combat-prob');if(odds&&odds.parentElement!==oddsPanel)oddsPanel.appendChild(odds);
    // Keep the main close button as the final child and place the three panels immediately before it.
    const closeBtn=Array.from(modal.querySelectorAll('button')).find(b=>/닫기/.test(b.textContent||''));
    for(const panel of [rosterPanel,oddsPanel,rulesPanel])if(panel.parentElement!==modal){if(closeBtn)modal.insertBefore(panel,closeBtn);else modal.appendChild(panel);}
    if(rulesPanel.dataset.v122Built!=='1'){rulesPanel.innerHTML=activeBudgetText();rulesPanel.dataset.v122Built='1';}
    let availability=$('v122-roster-availability');
    if(controls&&!availability){
      const label=document.createElement('label');label.id='v122-roster-availability-label';label.textContent='출전 상태 ';
      availability=document.createElement('select');availability.id='v122-roster-availability';availability.setAttribute('aria-label','출전 상태별 도감 보기');
      availability.innerHTML='<option value="available">사용 가능</option><option value="banned">밴된 몬스터</option><option value="all">전체</option>';
      label.appendChild(availability);controls.appendChild(label);
      availability.addEventListener('change',refreshCodexCards);
    }
    const match=isMatchLive();
    const label=$('v122-roster-availability-label');if(label)label.style.display=match?'flex':'none';
    if(availability){
      for(const opt of availability.options)if(opt.value==='banned')opt.disabled=!match;
      if(!match)availability.value='all';else if(!availability.dataset.v122Initialized){availability.value='available';availability.dataset.v122Initialized='1';}
    }
    showCodexTab();
    const wrap=$('v195-roster-compact');
    if(wrap&&!wrap.dataset.v122Observer){
      wrap.dataset.v122Observer='1';
      if(codexObserver)codexObserver.disconnect();
      codexObserver=new MutationObserver(()=>refreshCodexCards());
      codexObserver.observe(wrap,{childList:true,subtree:true});
    }
    refreshCodexCards();
  }
  function showCodexTab(){
    for(const [tab,id] of [['roster','v122-codex-roster'],['odds','v122-codex-odds'],['rules','v122-codex-rules']]){const el=$(id);if(el)el.style.display=codexTab===tab?'block':'none';}
    document.querySelectorAll('#v122-codex-tabs button').forEach(b=>{const active=b.dataset.tab===codexTab;b.setAttribute('aria-selected',active?'true':'false');b.classList.toggle('active',active);});
  }
  let refreshingCards=false;
  function refreshCodexCards(){
    if(refreshingCards)return;refreshingCards=true;
    try{
      const roster=liveRoster();const match=isMatchLive();const bannedNames=new Set(match?(window.__v214BannedNames||[]):[]);
      const wrap=$('v195-roster-compact');if(!wrap){refreshingCards=false;return;}
      for(const card of wrap.querySelectorAll('.v195-roster-card')){
        const title=card.querySelector('.v195-roster-name');if(!title)continue;
        const titleText=title.textContent||'';const m=roster.slice().sort((a,b)=>b.name.length-a.name.length).find(x=>titleText.includes(x.name));if(!m)continue;
        const banned=bannedNames.has(m.name);card.dataset.v122Ban=banned?'banned':'available';card.classList.toggle('v122-banned-card',banned);
        let badge=title.querySelector('.v122-ban-badge');
        if(match&&banned){
          if(!badge){badge=document.createElement('span');badge.className='v122-ban-badge';title.appendChild(badge);}if(badge.textContent!==' ⛔ 이번 판 밴')badge.textContent=' ⛔ 이번 판 밴';
          card.style.opacity='.54';card.style.filter='grayscale(.75)';card.style.borderColor='#991b1b';card.style.background='#180f16';
        }else{
          badge?.remove();card.querySelector('.v214-ban-badge')?.remove();card.style.opacity='';card.style.filter='';card.style.borderColor='';card.style.background='';
          const status=card.querySelector('.v195-roster-status');if(status){status.style.color='';if(!match){const next='경기 중 사용 현황은 게임을 시작한 뒤 표시됩니다.';if(status.textContent!==next)status.textContent=next;delete status.dataset.v122Previous;}}
        }
        // Cards regenerated by sort/category controls should continue to show actual implemented abilities.
        if(m.specialAbility){let ability=card.querySelector('.v213-roster-ability,.v122-roster-ability');if(!ability){ability=document.createElement('div');ability.className='v122-roster-ability';card.querySelector('.v195-roster-main')?.appendChild(ability);}const next=fieldAbility(m);if(ability.textContent!==next)ability.textContent=next;}
        else card.querySelector('.v122-roster-ability')?.remove();
      }
      const mode=match?($('v122-roster-availability')?.value||'available'):'all';
      const banBanner=$('v214-roster-banner');if(banBanner){banBanner.style.display='block';const next=match?`이번 경기 출전 가능: ${window.__v214BanSummary?.[5]?.allowed||0} / ${window.__v214BanSummary?.[6]?.allowed||0} / ${window.__v214BanSummary?.[7]?.allowed||0} / ${window.__v214BanSummary?.[8]?.allowed||0} / ${window.__v214BanSummary?.[9]?.allowed||0}종 (Lv.5~9) · 밴 몬스터는 흐리게 표시됩니다.`:'경기 시작 전: 새 게임을 시작하면 출전 명단이 정해집니다. 도감에서는 전체 몬스터를 확인할 수 있습니다.';if(banBanner.textContent!==next)banBanner.textContent=next;}
      for(const group of wrap.querySelectorAll('.v195-roster-level')){
        let visible=0;
        for(const card of group.querySelectorAll('.v195-roster-card')){
          const banned=card.dataset.v122Ban==='banned';const show=mode==='all'||(mode==='banned'?banned:!banned);card.hidden=!show;if(show)visible++;
        }
        group.hidden=visible===0;
      }
      const count=$('v201-roster-count');if(count){const visible=wrap.querySelectorAll('.v195-roster-card:not([hidden])').length;count.textContent=`표시 ${visible} / ${roster.length}종${match?` · 밴 ${bannedNames.size}종`:''}`;}
    }finally{refreshingCards=false;}
  }
  const previousOpenRoster=window.openRosterModal;
  if(typeof previousOpenRoster==='function'){
    window.openRosterModal=function(){codexTab='roster';const out=previousOpenRoster.apply(this,arguments);setTimeout(()=>{ensureCodexLayout();refreshCodexCards();},0);return out;};
    try{openRosterModal=window.openRosterModal;}catch(_){}
  }
  const previousInitRoster=window.initRosterTable;
  if(typeof previousInitRoster==='function'){
    window.initRosterTable=function(){const out=previousInitRoster.apply(this,arguments);setTimeout(()=>{ensureCodexLayout();refreshCodexCards();},0);return out;};
    try{initRosterTable=window.initRosterTable;}catch(_){}
  }
  const previousStart=window.startGame;
  if(typeof previousStart==='function'){
    window.startGame=function(){const out=previousStart.apply(this,arguments);setTimeout(()=>{const v=$('v122-roster-availability');if(v){v.value='available';v.dataset.v122Initialized='1';}refreshCodexCards();},80);return out;};
    try{startGame=window.startGame;}catch(_){}
  }
  const previousSwitch=window.switchScreen;
  if(typeof previousSwitch==='function'){
    window.switchScreen=function(){const out=previousSwitch.apply(this,arguments);setTimeout(()=>{if(!isMatchLive()){const v=$('v122-roster-availability');if(v)v.value='all';}refreshCodexCards();},0);return out;};
    try{switchScreen=window.switchScreen;}catch(_){}
  }

  const style=document.createElement('style');style.id='v122-codex-drag-style';style.textContent=`
    #v122-codex-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 12px;border-bottom:1px solid #334155;padding-bottom:8px}
    #v122-codex-tabs button{margin:0;padding:8px 11px;font-size:12px;background:#1e293b;border:1px solid #475569;color:#cbd5e1}
    #v122-codex-tabs button.active{background:#075985;border-color:#38bdf8;color:#f0f9ff}
    .v122-codex-panel{min-height:40px}
    #v122-codex-roster > #v201-roster-controls{margin-top:0}
    #v122-codex-roster > div[style*="overflow-y"]{max-height:min(54vh,520px)!important;overflow:auto}
    #v122-roster-availability-label{display:flex;align-items:center;gap:4px}
    #v122-roster-availability{max-width:148px!important}
    .v122-ban-badge{display:inline-block;margin:2px 0 2px 4px;padding:2px 5px;border-radius:4px;background:#7f1d1d;color:#fecaca;font-size:10px;font-weight:900;white-space:nowrap}
    .v122-roster-ability{font-size:10px;line-height:1.38;color:#c4b5fd;margin-top:5px;padding-top:4px;border-top:1px solid #334155}
    .v122-rule-section{background:#0f172a;border:1px solid #334155;border-radius:9px;padding:10px 12px;margin:8px 0;font-size:12px;line-height:1.6;color:#cbd5e1}
    .v122-rule-section h4{margin:0 0 6px;color:#7dd3fc;font-size:14px}
    .v122-rule-section p{margin:5px 0}.v122-rule-section ul{padding-left:20px;margin:5px 0}
    .v122-banned-card .v195-roster-name{color:#fca5a5!important}
    #game-grid .cell.v122-can-drag{cursor:grab!important;touch-action:none;user-select:none;-webkit-user-select:none}
    #game-grid .cell.v122-drag-origin{outline:3px solid #facc15!important;outline-offset:-4px;box-shadow:0 0 14px #facc2488!important;cursor:grabbing!important;z-index:20}
    #game-grid .cell.v122-drag-target{outline:3px solid #4ade80!important;outline-offset:-4px;box-shadow:inset 0 0 14px #4ade8077!important}
    #game-grid .cell.v122-drag-invalid{outline:3px dashed #fb7185!important;outline-offset:-4px}
    @media(max-width:900px){#roster-modal .modal-box{max-height:88dvh!important;padding:12px!important}#v122-codex-tabs button{flex:1;padding:8px 5px;font-size:11px}#v122-roster-availability{max-width:120px!important}.v122-rule-section{font-size:11px;padding:8px}}
  `;document.head.appendChild(style);

  // ----- Direct drag-and-drop movement, layered over the existing click-to-move command -----
  const grid=$('game-grid');
  if(grid&&!grid.dataset.v122DragBound){
    grid.dataset.v122DragBound='1';
    let drag=null;let suppressCellClickUntil=0;
    function clearDragMarks(){document.querySelectorAll('#game-grid .v122-drag-origin,#game-grid .v122-drag-target,#game-grid .v122-drag-invalid').forEach(el=>el.classList.remove('v122-drag-origin','v122-drag-target','v122-drag-invalid'));}
    function sourceCanDrag(r,c){
      if(window.dttWatch?.active())return false;
      if(phase!=='combat'||activeCombatMode)return false;
      if(isAI&&currentPlayer===2)return false;
      const source=board?.[r]?.[c];if(!source?.units?.length)return false;
      if(!source.units.every(u=>Number(u.owner)===Number(currentPlayer)))return false;
      if(source.units.some(u=>u.hasAttackedThisTurn||(u.isSummonTurn&&!u.canActOnSummonTurn)))return false;
      const index=source.units.findIndex(u=>Number(u.owner)===Number(currentPlayer)&&!u.isSummonTurn&&canUnitMove(u,source));
      return index>=0&&getStackRemainingMove(source)>0;
    }
    function markDraggableCells(){
      const can=phase==='combat'&&!activeCombatMode&&!(isAI&&currentPlayer===2);
      for(const el of document.querySelectorAll('#game-grid .cell')){
        const r=Number(el.dataset.r),c=Number(el.dataset.c);el.classList.remove('v122-can-drag');
        if(can&&sourceCanDrag(r,c))el.classList.add('v122-can-drag');
      }
    }
    const priorRender=window.renderBoard;
    if(typeof priorRender==='function'){
      window.renderBoard=function(){const out=priorRender.apply(this,arguments);markDraggableCells();return out;};
      try{renderBoard=window.renderBoard;}catch(_){}
    }
    grid.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return;
      const cell=e.target.closest?.('.cell.v122-can-drag');if(!cell)return;
      const r=Number(cell.dataset.r),c=Number(cell.dataset.c),source=board?.[r]?.[c];if(!sourceCanDrag(r,c))return;
      const index=source.units.findIndex(u=>Number(u.owner)===Number(currentPlayer)&&!u.isSummonTurn&&canUnitMove(u,source));
      drag={pointerId:e.pointerId,startX:e.clientX,startY:e.clientY,sr:r,sc:c,index,moved:false,lastTarget:null};
    },{passive:true});
    document.addEventListener('pointermove',e=>{
      if(!drag||e.pointerId!==drag.pointerId)return;
      if(!drag.moved&&Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<8)return;
      drag.moved=true;
      const src=document.querySelector(`#game-grid .cell[data-r="${drag.sr}"][data-c="${drag.sc}"]`);src?.classList.add('v122-drag-origin');
      const target=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('#game-grid .cell');
      document.querySelectorAll('#game-grid .v122-drag-target,#game-grid .v122-drag-invalid').forEach(el=>el.classList.remove('v122-drag-target','v122-drag-invalid'));
      drag.lastTarget=target?{r:Number(target.dataset.r),c:Number(target.dataset.c)}:null;
      if(target){
        const tr=Number(target.dataset.r),tc=Number(target.dataset.c),dest=board?.[tr]?.[tc],srcData=board?.[drag.sr]?.[drag.sc];
        const d=getPathDistance(drag.sr,drag.sc,tr,tc),rem=getStackRemainingMove(srcData);
        const mergeOk=!!dest?.units?.length&&typeof v196StackCanMerge==='function'&&v196StackCanMerge(srcData.units,dest.units,currentPlayer);
        const windStack=!!srcData?.units?.length&&srcData.units.every(u=>u.name==='실반 바람 독수리'||u.abilityWindWalk);const valid=!!dest&&(dest.type==='path'||(windStack&&dest.type==='empty'))&&d>0&&Number.isFinite(d)&&d<=rem&&(!dest.units?.length||mergeOk)&&!srcData.units.some(u=>u.hasAttackedThisTurn);
        target.classList.add(valid?'v122-drag-target':'v122-drag-invalid');
      }
      if(e.cancelable)e.preventDefault();
    },{passive:false});
    document.addEventListener('pointerup',e=>{
      if(!drag||e.pointerId!==drag.pointerId)return;
      const done=drag;drag=null;
      if(!done.moved){clearDragMarks();return;}
      suppressCellClickUntil=performance.now()+900;
      const dropCell=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('#game-grid .cell');
      const dest=dropCell?{r:Number(dropCell.dataset.r),c:Number(dropCell.dataset.c)}:null;
      clearDragMarks();
      if(!dest){renderBoard();if(typeof window.showGameToast==='function')window.showGameToast('유효한 필드 칸 위에 놓아 주세요.');else alert('유효한 필드 칸 위에 놓아 주세요.');return;}
      if(dest.r===done.sr&&dest.c===done.sc){renderBoard();return;}
      const src=board?.[done.sr]?.[done.sc],target=board?.[dest.r]?.[dest.c];
      let reason='해당 칸으로 이동할 수 없습니다.';
      const d=getPathDistance(done.sr,done.sc,dest.r,dest.c),rem=src?getStackRemainingMove(src):0,windStack=!!src?.units?.length&&src.units.every(u=>u.name==='실반 바람 독수리'||u.abilityWindWalk);
      if(!src?.units?.length)reason='출발 칸에 이동할 무리가 없습니다.';
      else if(src.units.some(u=>u.hasAttackedThisTurn))reason='공격한 무리는 같은 턴에 이동할 수 없습니다.';
      else if(src.units.some(u=>u.isSummonTurn&&!u.canActOnSummonTurn))reason='이번 턴에 소환된 무리는 다음 자기 턴부터 이동할 수 있습니다. (기습 제외)';
      else if(!target||!(target.type==='path'||(windStack&&target.type==='empty')))reason='길이 없는 칸이나 본진으로는 이동할 수 없습니다.';
      else if(d<=0||!Number.isFinite(d))reason=target.units?.length?'해당 무리와 합체할 수 없거나 이동 경로가 막혀 있습니다.':'이동 가능한 경로가 아닙니다.';
      else if(d>rem)reason=`이동력 초과: 남은 이동력은 ${rem}칸, 필요한 이동력은 ${d}칸입니다.`;
      else if(target.units?.length&&!(typeof v196StackCanMerge==='function'&&v196StackCanMerge(src.units,target.units,currentPlayer)))reason='같은 종류·레벨의 아군 무리만 합칠 수 있으며, 합체 한도를 넘길 수 없습니다.';
      const valid=!!src?.units?.length&&!!target&&(target.type==='path'||(windStack&&target.type==='empty'))&&d>0&&Number.isFinite(d)&&d<=rem&&!src.units.some(u=>u.hasAttackedThisTurn||(u.isSummonTurn&&!u.canActOnSummonTurn))&&(!target.units?.length||(typeof v196StackCanMerge==='function'&&v196StackCanMerge(src.units,target.units,currentPlayer)));
      if(!valid){selectedUnitCell=null;selectedUnitIndex=null;activeCombatMode=null;$('combat-selection-bar')&&($('combat-selection-bar').style.display='none');renderBoard();if(typeof window.showGameToast==='function')window.showGameToast(reason);else alert(reason);return;}
      selectedUnitCell={r:done.sr,c:done.sc};selectedUnitIndex=done.index;activeCombatMode='move';
      const bar=$('combat-selection-bar');if(bar)bar.style.display='flex';
      const hint=$('combat-selection-hint');if(hint)hint.textContent='드래그한 목적지로 이동합니다.';
      onCellClick(dest.r,dest.c);
      setTimeout(markDraggableCells,0);
    },{passive:true});
    document.addEventListener('pointercancel',e=>{if(drag&&e.pointerId===drag.pointerId){drag=null;clearDragMarks();renderBoard();}},{passive:true});
    document.addEventListener('click',e=>{
      if(performance.now()>suppressCellClickUntil)return;
      if(e.target.closest?.('#game-grid .cell')){e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation();suppressCellClickUntil=0;}
    },true);
    const dragObserver=new MutationObserver(()=>markDraggableCells());dragObserver.observe(grid,{childList:true,subtree:true});
  }
})();

