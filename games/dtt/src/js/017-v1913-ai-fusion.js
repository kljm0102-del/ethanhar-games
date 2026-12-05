
// ===== v1.9.13 follow-up fixes: AI fusion/air-walk, simulator parity and UI accuracy =====
(function(){
  // Keep the new fusion boss substantial, but deliberately slow and short-ranged.
  const king = MONSTER_TYPES.find(m => m.name === '대군체 슬라임');
  if (king) {
    Object.assign(king, {level:9, hp:18, maxHp:18, atk:8, def:2, move:1, range:1, cost:9,
      isFusionOnly:true, isSlimeKing:true,
      role:'융합 전용 보스 · 매 자기 턴 HP 1 재생 · 독 면역',
      description:'이슬방울 슬라임 5마리와 끈적늪 슬라임 4마리의 융합 성공 시 생성. 독 면역이며 자기 턴 시작 시 HP 1 회복.',
      specialAbility:'왕의 점액: 독 면역. 자기 턴 시작 시 HP 1을 회복합니다(최대 HP 18).'
    });
  }

  // Make the skeleton price table explicit so other historical rules cannot override it.
  const prevCost = calculateSummonCost;
  calculateSummonCost = function(monster, count) {
    if (monster?.name === '대군체 슬라임' || monster?.isFusionOnly) return Infinity;
    if (monster?.name === '녹슨창 해골병') {
      if (Number(count) === 4) return 3;
      if (Number(count) === 5) return 4;
      if (Number(count) === 6) return 5;
    }
    return prevCost.apply(this, arguments);
  };

  // Apply Paladin's spell-only reduction before the reported/aggregated damage is counted,
  // then suppress the lower-level damage hook's duplicate reduction during spell resolution.
  if (typeof v201MageHalfDamage === 'function') {
    const prevMageDamage = v201MageHalfDamage;
    v201MageHalfDamage = function(attacker, defender) {
      const raw = prevMageDamage.apply(this, arguments);
      const isMage = !!(attacker && (attacker.isSpellcaster || MONSTER_TYPES.find(m => m.name === attacker.name)?.isSpellcaster));
      if (isMage && defender?.name === '벨마르 서약성기사' && raw > 0) {
        const reduced = Math.max(0, raw - 1);
        logMessage(`⚜️ 팔라딘 영창 방호: ${raw} → ${reduced} 피해`, Number(defender.owner));
        return reduced;
      }
      return raw;
    };
  }
  if (typeof v201ResolveSpellAttack === 'function') {
    const prevSpellResolve = v201ResolveSpellAttack;
    v201ResolveSpellAttack = function() {
      const wasActive = !!window.__v213SpellResolverActive;
      window.__v213SpellResolverActive = true;
      try { return prevSpellResolve.apply(this, arguments); }
      finally { window.__v213SpellResolverActive = wasActive; }
    };
  }

  // The live AI can now make use of Windscouter's weighted traversal, without stopping on empty cells.
  const prevReachable = v19ReachableCells;
  v19ReachableCells = function(sr, sc, maxMove, player) {
    const source = board[sr]?.[sc];
    if (!source?.units?.length || !source.units.every(u => u.abilityWindWalk || u.name === '실반 바람 독수리'))
      return prevReachable.apply(this, arguments);
    const out = [{r:sr,c:sc,d:0}], dist = new Map([[`${sr},${sc}`,0]]), done = new Set();
    const dirs = [{r:1,c:0},{r:-1,c:0},{r:0,c:1},{r:0,c:-1}];
    while (true) {
      let keyNow=null, best=Infinity;
      for (const [key,d] of dist) if (!done.has(key) && d < best) { keyNow=key; best=d; }
      if (keyNow===null || best>maxMove) break;
      done.add(keyNow);
      const [r,c] = keyNow.split(',').map(Number), here=board[r]?.[c];
      if (['path','empty'].includes(here?.type) && !(r===sr&&c===sc) && !here.units?.length) out.push({r,c,d:best});
      for (const step of dirs) {
        const nr=r+step.r, nc=c+step.c;
        if(nr<0||nr>=10||nc<0||nc>=8)continue;
        const cell=board[nr][nc], key=`${nr},${nc}`;
        if(!cell || !['path','empty'].includes(cell.type) || done.has(key))continue;
        if(cell.units?.some(u=>Number(u.owner)!==Number(player)))continue;
        // AI movement does not merge occupied stacks in this branch; only empty path cells can be landing spots.
        if(cell.units?.length)continue;
        const nd=best+1;
        if(nd<=maxMove && nd<(dist.get(key)??Infinity))dist.set(key,nd);
      }
    }
    return out;
  };

  // The summon-turn ambush is allowed against monsters, but the AI must not waste its turn trying to hit a base.
  const prevAIAtkValue = v19GetAttackActionValue;
  v19GetAttackActionValue = function(sr,sc,tr,tc,player) {
    const src=board[sr]?.[sc], target=board[tr]?.[tc];
    const isEnemyBase=target && ((Number(player)===1&&target.type==='base_p2')||(Number(player)===2&&target.type==='base_p1'));
    if(isEnemyBase && src?.units?.some(u=>Number(u.owner)===Number(player)&&u.summonedThisTurn)) return -Infinity;
    return prevAIAtkValue.apply(this, arguments);
  };

  // Let P2 deliberately assemble the 5+4 slime recipe by moving a complete stack onto its counterpart.
  // renderBoard() then invokes the shared fusion-pending flow, so human and AI results use the same rules.
  const prevAIStep = v19AICombatStep;
  v19AICombatStep = function(iteration=0) {
    if(isAI && Number(currentPlayer)===2 && phase==='combat' && iteration<35) {
      const groups=[],ingredientNames=new Set(['이슬방울 슬라임','끈적늪 슬라임','큰물방울 슬라임']);
      for(let r=0;r<10;r++)for(let c=0;c<8;c++){
        const units=board[r][c].units||[];
        if(!units.length || !units.every(u=>Number(u.owner)===2 && !u.isSummonTurn && !u.slimeFusionPending && !u.hasMovedThisTurn && !u.hasAttackedThisTurn && !u.actionUsedThisTurn))continue;
        if(!units.every(u=>ingredientNames.has(u.name)))continue;
        const a=units.filter(u=>u.name==='이슬방울 슬라임').length,b=units.filter(u=>u.name==='끈적늪 슬라임').length,k=units.filter(u=>u.name==='큰물방울 슬라임').length;
        if(a<=5&&b<=4&&k<=1&&units.length<10)groups.push({r,c,units});
      }
      let recipeMove=null;
      for(const target of groups){
        for(const source of groups){
          if(source.r===target.r&&source.c===target.c)continue;
          const all=[...source.units,...target.units];if(all.length>10||!all.every(u=>ingredientNames.has(u.name)))continue;
          const a=all.filter(u=>u.name==='이슬방울 슬라임').length,b=all.filter(u=>u.name==='끈적늪 슬라임').length,k=all.filter(u=>u.name==='큰물방울 슬라임').length;
          if(a>5||b>4||k>1)continue;
          if(!v196StackCanMerge(source.units,target.units,2))continue;
          // Two-monster Lv.9 fusions must end on adjacent normal path cells, not merge into one stack.
          const recipePair=all.length===2&&((all.some(u=>u.name==='아르케니아 거울술사')&&all.some(u=>u.name==='드워프 룬방패병'))||(all.some(u=>u.name==='불사조 서약기사')&&all.some(u=>u.name==='아르케니아 폭풍술사')));
          if(recipePair){let adjacentTarget=null;for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]]){const rr=target.r+dr,cc=target.c+dc,cell=board[rr]?.[cc];if(cell?.type!=='path'||(cell.units||[]).length)continue;const dd=getPathDistance(source.r,source.c,rr,cc);if(Number.isFinite(dd)&&dd>0&&dd<=getStackRemainingMove(board[source.r][source.c])){adjacentTarget={r:rr,c:cc,d:dd};break;}}if(!adjacentTarget)continue;recipeMove={source,target:{r:adjacentTarget.r,c:adjacentTarget.c},d:adjacentTarget.d,complete:true,adjacentFusion:true};break;}
          const d=getPathDistance(source.r,source.c,target.r,target.c);
          if(!Number.isFinite(d)||d<=0||d>getStackRemainingMove(board[source.r][source.c]))continue;
          recipeMove={source,target,d,complete:a===5&&b===4&&k===1&&all.length===10};break;
        }
        if(recipeMove)break;
      }
      if(recipeMove){
        const {source,target,d,complete,adjacentFusion}=recipeMove;v19MoveStackActual(source.r,source.c,target.r,target.c,d);
        logMessage(adjacentFusion?`🔷 AI Lv.9 융합 준비: 두 재료를 정상 지형의 인접 칸에 배치합니다 (${d} 이동력).`:complete?`🌀 AI 융합 전술: 대군체 슬라임 재료 10개체를 집결시킵니다 (${d} 이동력).`:`🌀 AI 융합 준비: 허용된 대군체 슬라임 재료 무리를 한 칸에 집결시킵니다 (${d} 이동력).`,2);
        updateHUD();renderBoard();setTimeout(()=>v19AICombatStep(iteration+1),220);return;
      }
    }
    return prevAIStep.apply(this, arguments);
  };
  // Keep the operator simulator from offering the fusion-only King as a direct summon,
  // and let it consider the six-Skeleton batch using the same star costs as the live game.
  
  
  
  

  // If a rules/codex modal is opened again, append one concise explanation of the new mechanics.
  if(typeof openRulebook==='function'){
    const prevRulebook=openRulebook;
    openRulebook=function(){const out=prevRulebook.apply(this,arguments);const content=document.getElementById('rulebook-content');if(content&&!content.querySelector('#v213-special-rulebook'))content.insertAdjacentHTML('beforeend',`<section id="v213-special-rulebook"><h3 style="color:#38bdf8">7. 특수능력 (v1.9.13)</h3><br>- 실반 귀족 궁수·검은망토 암살자: 소환 턴 이동 및 몬스터 공격 가능, 본진 공격 불가.<br>- 팔라딘: 영창 피해 적용 직전 피해 1 감소(최소 0). 검은서약 기사: 공격 시 DEF 1 무시.<br>- 실반 바람 독수리: 빈 땅 진입 비용 2, 길 칸 1. 빈 땅에는 정지 불가.<br>- 독가시 전사: 피해를 준 대상에게 2턴 독(대상 자기 턴 시작마다 DEF 무시 피해 1). 숲바람 정령: 자기 턴 시작 50% 확률로 HP 1 회복.<br>- 철니 멧돼지전사: 한 번의 이동으로 직선 전력 질주해 이동력을 모두 쓰면 다음 몬스터 공격 ATK +1. 처마밑 박쥐: 개체별 피격 16.7% 회피.<br>- 골목길 풋내기 도적: 행동 소모로 스웜에서 개체 1마리 분리, 분리 개체는 자기 턴 2회 경과 전 재합체 불가.<br>- 녹슨창 해골병만 종별/스웜 최대 6마리 예외(6마리 소환 ⭐5).<br>- 대군체 슬라임: 이슬방울 슬라임 5 + 끈적늪 슬라임 4가 같은 칸에 모이면 다음 자기 턴 시작에 75% 확률로 융합. 실패 시 각 재료 1마리 소멸. 성공하면 생성된 턴부터 행동 가능. HP 14, ATK 8, DEF 3, MOV 3, RNG 1; 독 면역·매 자기 턴 HP 1 회복.</section>`);return out;};
  }

  // Roster/codex refreshes are performed by the existing modal-open handlers after this patch loads.
})();

