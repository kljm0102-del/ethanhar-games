
(()=>{
  const by=id=>document.getElementById(id),grid=by('game-grid'),screen=by('game-screen');
  const panel=document.createElement('section');
  panel.id='ui05-inspection';panel.tabIndex=-1;panel.setAttribute('aria-label','선택한 칸 정보');
  panel.innerHTML='<header><strong data-inspection-summary aria-live="polite"></strong></header><div class="inspection-scroll" tabindex="0" aria-label="칸과 기물 상세"><div data-inspection-units></div></div>';
  grid.closest('.board-wrapper').before(panel);
  const summary=panel.querySelector('strong'),scroll=panel.querySelector('.inspection-scroll'),list=panel.querySelector('[data-inspection-units]');
  const actions=by('card-action-buttons'),hint=by('card-action-hint'),modal=by('monster-card-modal');
  panel.append(actions);scroll.append(hint);
  const terrain={path:'길',empty:'빈 땅',base_p1:'P1 본진',base_p2:'P2 본진',void:'전장 밖'};
  const coordinate=(r,c)=>String.fromCharCode(65+c)+(r+1);
  let target=null,commandUnit=null,lastDisplay='';
  function unitRow(u){
    const bonus=window.__v152GetAuraBonus?.(u)||0;
    const range=getEffectiveAttackRange(u,'path'),status=window.fieldUnitStatus(u);
    if(u.isSummonTurn&&!window.v140IsAmbushUnit(u))status.push('소환 턴 · 행동 불가');
    if(u.hasMovedThisTurn)status.push('이동함');
    if(u.hasAttackedThisTurn)status.push('공격함');
    if(u.burnTurns>0)status.push('화상');
    if(u.movementSlowTurns>0)status.push('다음 턴 둔화');
    if(u.coldSlowActive||u.slowMovementBudgetPenalty>0)status.push(u.remainingMove===0?'둔화 · 이동 불가':'둔화');
    if(u.attackDebuffTurns>0)status.push('다음 몬스터 공격 −1');
    if(u.commandBuff>0)status.push('다음 몬스터 공격 +1');
    if(u.rageAwakened)status.push('격노');
    if(u.lv9FusionPending)status.push('융합 준비');
    return {name:'P'+u.owner+' · Lv.'+u.level+' '+u.name,art:u.unitId||u.name,
      stats:'체력 '+Math.max(0,u.hp)+'/'+(u.maxHp??MONSTER_TYPES.find(m=>m.name===u.name)?.hp??u.hp)+' · 공격력 '+(Number(u.atk)+bonus)+(bonus?' (오라 +'+bonus+')':'')+' · 방어력 '+u.def+' · 이동력 '+(u.remainingMove??u.move)+'/'+u.move+' · 사거리 '+range+(range!==u.range?' (기본 '+u.range+')':'')+' · 공격 횟수 '+getUnitRemainingAttacks(u)+'/'+getUnitAttackLimit(u),
      status:status.length?status.join(' · '):'',effect:fieldAbility(u)};
  }
  function showRows(rows,units,note){
    const signature=JSON.stringify([rows,note]);
    if(lastDisplay===signature)return;
    lastDisplay=signature;list.replaceChildren();
    if(units.length>1){
      const counts=new Map();
      for(const u of units)counts.set(u.name,(counts.get(u.name)||0)+1);
      const roster=document.createElement('p');roster.className='inspection-roster';
      roster.textContent=[...counts].map(([name,n])=>name+' ×'+n).join(' · ');
      list.append(roster);
    }
    rows.forEach((row,i)=>{
      const entry=document.createElement('article'),portrait=document.createElement('span'),body=document.createElement('div');
      portrait.innerHTML=window.dttPiece(units[i]);
      for(const [tag,cls,value] of [['b','',row.name],['p','unit-stats',row.stats],['p','unit-state',row.status],['p','unit-effect','특수 효과 · '+row.effect]]){
        if(!value)continue;
        const el=document.createElement(tag);el.className=cls;el.textContent=value;body.append(el);
      }
      entry.append(portrait,body);list.append(entry);
    });
    if(note){const el=document.createElement('div');el.textContent=note;list.append(el);}
  }
  function render(){
    const cell=target&&board===target.board&&board[target.r]?.[target.c],units=cell?.units||[];
    const canCommand=!!(commandUnit&&cell&&phase==='combat'&&!activeCombatMode&&!window.dttWatch?.active()&&!(isAI&&currentPlayer===2)&&commandUnit.owner===currentPlayer&&selectedUnitCell?.r===cell.r&&selectedUnitCell.c===cell.c&&units[selectedUnitIndex]===commandUnit);
    actions.hidden=!canCommand;hint.hidden=!canCommand;
    let heading='칸 정보',note='보드에서 칸을 선택하세요.';
    if(cell){
      const side=[1,2].find(n=>territoryContains(cell.r,n));
      heading=[coordinate(cell.r,cell.c),terrain[cell.type]||'지형',side?'P'+side+' 구역':'', '기물 '+units.length+'기'].filter(Boolean).join(' · ');
      const notes=[];
      if(!units.length)notes.push('기물 없음');
      if(cell.type==='path'&&cell.createdBy)notes.push('P'+cell.createdBy+' 생성');
      if(cell.fortified||cell.unbreakable)notes.push('파괴 불가');
      if(cell.type==='base_p1'||cell.type==='base_p2')notes.push('본진 체력 '+(cell.type==='base_p1'?p1.hp:p2.hp)+'/3');
      if(window.v215State?.stage==='spend'&&cell.type==='path'&&units.some(u=>!NEIGHBORS4.some(({r,c})=>['path','base_p'+u.owner].includes(board[cell.r+r]?.[cell.c+c]?.type))))notes.push('고립 · 전투 시작 시 피해');
      note=notes.join(' · ');
    }
    if(summary.textContent!==heading)summary.textContent=heading;
    showRows(units.map(unitRow),units,note);
  }
  function select(r,c){
    if(target?.r!==r||target?.c!==c||target.board!==board)scroll.scrollTop=0;
    target={r,c,board};
  }
  const previousOpen=window.openMonsterCard;
  window.openMonsterCard=openMonsterCard=function(unit,index,r,c){
    select(r,c);commandUnit=null;
    if(unit&&phase==='combat'&&unit.owner===currentPlayer&&!(isAI&&currentPlayer===2)&&!window.dttWatch?.active()){
      // Use the existing command checks and special-unit buttons, then present them inline.
      previousOpen.apply(this,arguments);modal.style.display='none';commandUnit=unit;
    }
    render();
  };
  function reveal(){
    const rect=panel.getBoundingClientRect();
    // Leave room for the mobile status strip and the spectator controls when the page is scrolled.
    const top=Math.max(0,...['v1108-status-strip','turn-banner','dtt-watch-controls'].map(id=>{
      const el=by(id);
      if(!el||!['sticky','fixed'].includes(getComputedStyle(el).position))return 0;
      return el.getBoundingClientRect().height+6;
    }));
    if(rect.top<top||rect.bottom>innerHeight)window.scrollBy({top:rect.top-top,behavior:'instant'});
  }
  const nativeClick=window.onCellClick;
  window.onCellClick=onCellClick=function(r,c){
    if(!board[r]?.[c])return nativeClick.apply(this,arguments);
    const inspecting=window.dttWatch?.active()||(!activeCombatMode&&['action','combat'].includes(phase));
    select(r,c);commandUnit=null;
    const result=nativeClick.apply(this,arguments);
    render();if(inspecting)reveal();return result;
  };
  actions.addEventListener('click',()=>{
    if(activeCombatMode==='v123_swamp_curse'||activeCombatMode==='v123_ally_buff'){
      by('combat-selection-hint').textContent=hint.innerText.trim().split('\n').at(-1);
      by('combat-selection-bar').style.display='flex';
    }
    render();
  });
  function accessibleTiles(){
    for(const el of grid.querySelectorAll('.cell')){
      const r=Number(el.dataset.r),c=Number(el.dataset.c),cell=board[r]?.[c];
      if(!cell||cell.type==='void')continue;
      el.tabIndex=0;el.setAttribute('role','button');el.setAttribute('aria-controls',panel.id);
      el.setAttribute('aria-label',[coordinate(r,c),terrain[cell.type],...cell.units.map(u=>'P'+u.owner+' '+u.name)].join(' · '));
      el.removeAttribute('title');el.querySelectorAll('[title]').forEach(n=>n.removeAttribute('title'));
    }
    render();
  }
  grid.addEventListener('keydown',e=>{
    const tile=e.target.closest('.cell[aria-controls="ui05-inspection"]');
    if(!tile||!['Enter',' '].includes(e.key))return;
    const inspecting=!activeCombatMode&&['action','combat'].includes(phase);
    e.preventDefault();tile.click();
    if(inspecting)panel.focus({preventScroll:true});
  });
  panel.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&target){
      const tile=grid.querySelector('.cell[data-r="'+target.r+'"][data-c="'+target.c+'"]');
      tile?.focus({preventScroll:true});
    }
  });
  new MutationObserver(accessibleTiles).observe(grid,{childList:true});
  new MutationObserver(()=>{
    if(!screen.classList.contains('active')){target=null;commandUnit=null;render();}
  }).observe(screen,{attributes:true,attributeFilter:['class']});
  render();
})();
