
// ===== v1.10.6 patch: live-style tutorial board, swarm/cap rules, path persistence and base defense note =====
(function(){
  const VERSION='1.10.6';
  document.title=document.title.replace(/v1\.10\.4|v1\.10\.3|v1\.10\.0/g,VERSION);
  const vh=document.querySelector('.version');if(vh)vh.textContent=`ver. ${VERSION} OPERATOR (운영자 분석 빌드)`;
  const changelog=document.getElementById('changelog-box');
  if(changelog&&!changelog.innerHTML.includes('ver. 1.10.5'))changelog.insertAdjacentHTML('afterbegin',`<b>ver. 1.10.5 (2026-10-12) - 전개도 중심 튜토리얼·AI 난이도 구분</b><br>- <b>[튜토리얼]</b> 자원 굴림 뒤 길 생성 칸을 직접 선택하고, 생명 비용 6인 유닛을 골라 정식 전개도 모양·시작 면·앵커 위치를 차례로 선택하도록 수정했습니다. 이후 이동·공격·본진 공격도 보드 칸 선택을 거칩니다.<br>- <b>[튜토리얼 UI]</b> 전체 화면을 크게 어둡게 만들던 스포트라이트 효과를 제거하고, 필요한 보드 칸으로 자동 스크롤합니다. 필수 동작이 막힌 경우 해당 레슨을 건너뛰는 복구 버튼을 추가했습니다.<br>- <b>[AI 초급]</b> 공격 사거리에 적이 없으면 적극적인 위치 이동을 하지 않고, 바로 공격 가능한 대상이 있을 때만 단순 공격합니다. 액션 페이즈도 낮은 전략 가치의 합법 후보를 우선합니다.<br>- <b>[AI 중급]</b> 기존 직접 공격 우선 및 단순 이동 전술을 유지합니다.<br>- <b>[AI 상급]</b> 보드 평가를 통해 공격·이동을 비교하고, 처치/즉시 승리/본진 압박을 반영한 공격 선택과 위험 회피 이동을 추가했습니다.<br><br>`);

  const style=document.createElement('style');style.id='v1105-tutorial-ai-style';style.textContent=`
    /* The tutorial spotlight only outlines its target; it must never darken/visually mask the other controls. */
    #tutorial-screen .tutorial-spotlight{z-index:5!important;position:relative!important;outline:3px solid #facc15!important;outline-offset:2px;box-shadow:0 0 0 5px rgba(250,204,21,.18)!important;isolation:isolate;}
    #tutorial-screen .tutorial-callout.tutorial-spotlight{z-index:6!important;outline:2px solid #facc15!important;box-shadow:0 8px 22px #02061755!important;}
    #tutorial-screen .tutorial-controls{position:sticky;bottom:0;z-index:20;background:rgba(11,18,32,.97);border:1px solid #334155;border-radius:10px;padding:8px;flex-wrap:wrap;backdrop-filter:blur(8px);}
    #tutorial-screen #tut-skip{flex:1 0 100%;width:100%;background:#475569;color:#f8fafc;border:1px solid #64748b;}
    #tutorial-screen #tut-next:disabled{opacity:.58;color:#cbd5e1;cursor:not-allowed;}
    #tutorial-screen .tut-net-preview{background:linear-gradient(135deg,#422006,#713f12)!important;border:2px solid #fbbf24!important;color:#fde68a!important;box-shadow:inset 0 0 0 1px #fcd34d55;}
    #tutorial-screen .tut-net-built{background:linear-gradient(135deg,#1d4ed8,#0f766e)!important;border:1px solid #67e8f9!important;color:#f8fafc!important;}
    #tutorial-screen .tut-net-anchor{outline:3px solid #facc15!important;outline-offset:-3px;background:#92400e!important;}
    #tutorial-screen .tut-target-cell{outline:3px solid #facc15!important;outline-offset:-3px;box-shadow:inset 0 0 14px rgba(250,204,21,.3)!important;cursor:pointer!important;}
    #tutorial-screen .tut-demo-button:disabled{opacity:.45;cursor:not-allowed;}
    @media(max-width:720px){#tutorial-screen .tutorial-controls{bottom:0;gap:5px;}#tutorial-screen #tut-skip{font-size:11px;padding:8px;}}
  `;document.head.appendChild(style);

  // Easy: simple direct attacks only; no proactive movement into the player's threat range.
  // Normal keeps the prior straightforward attack-first tactic. Hard compares tactical attacks with scored moves.
  const priorAIStep=window.v19AICombatStep;
  function v1105IsBaseTarget(cell,player){return !!cell&&((player===2&&cell.type==='base_p1')||(player===1&&cell.type==='base_p2'));}
  function v1105Distance(unit,sr,sc,tr,tc,targetType){
    const mage=typeof v201IsMage==='function'?v201IsMage(unit):!!unit?.isSpellcaster;
    if(mage&&targetType!=='base_p1'&&targetType!=='base_p2'&&typeof v201SpellDistance==='function')return v201SpellDistance(sr,sc,tr,tc);
    return getAttackDistance(sr,sc,tr,tc,targetType);
  }
  function v1105FindSimpleAttack(player){
    for(let r=0;r<10;r++)for(let c=0;c<8;c++){
      const src=board[r]?.[c];if(!src?.units?.length)continue;
      const stack=src.units.filter(u=>Number(u.owner)===player&&!u.isSummonTurn&&getUnitRemainingAttacks(u)>0);if(!stack.length)continue;
      for(let tr=0;tr<10;tr++)for(let tc=0;tc<8;tc++){
        if(tr===r&&tc===c)continue;const target=board[tr]?.[tc];if(!target)continue;
        const base=v1105IsBaseTarget(target,player),enemy=(target.units||[]).some(u=>Number(u.owner)!==player);if(!base&&!enemy)continue;
        const attackers=stack.filter(u=>getEffectiveAttackRange(u,target.type)>=v1105Distance(u,r,c,tr,tc,target.type));
        if(attackers.length)return {sr:r,sc:c,tr,tc,attacker:attackers[0],base};
      }
    }
    return null;
  }
  function v1105AttackScore(action,player){
    const {sr,sc,tr,tc}=action,source=board[sr]?.[sc],target=board[tr]?.[tc];if(!source||!target)return -Infinity;
    if(action.base){const hp=Number((player===2?p1:p2).hp||0);return hp<=1?100000:44+(3-hp)*18;}
    const defenders=(target.units||[]).filter(u=>Number(u.owner)!==player);if(!defenders.length)return -Infinity;
    const attackers=(source.units||[]).filter(u=>Number(u.owner)===player&&!u.isSummonTurn&&getUnitRemainingAttacks(u)>0&&getEffectiveAttackRange(u,target.type)>=v1105Distance(u,sr,sc,tr,tc,target.type));
    if(!attackers.length)return -Infinity;
    let expected=0,ko=0,value=0;
    for(const defender of defenders){
      const modeled=attackers.map(a=>{const mage=typeof v201IsMage==='function'?v201IsMage(a):!!a.isSpellcaster;return mage?{...a,atk:Math.floor(Number(a.atk||0)/2)}:a;});
      const d=typeof v19ExpectedDamage==='function'?v19ExpectedDamage(modeled,defender):{expectedDamage:Math.max(0,modeled.reduce((n,a)=>n+Number(a.atk||0),0)-defender.def),koProbability:0};
      expected+=d.expectedDamage/defenders.length;ko+=d.koProbability/defenders.length;value+=(typeof v19UnitValue==='function'?v19UnitValue(defender):defender.level||1)/defenders.length;
    }
    let tactical=0;if(player===2&&tr<=3)tactical+=3;if(player===2&&tr>=6)tactical+=1;
    return expected*2.6+ko*(15+value*.7)+tactical;
  }
  function v1105BestHardDirectAttack(player){
    let best=null;
    for(let r=0;r<10;r++)for(let c=0;c<8;c++){
      const src=board[r]?.[c];if(!src?.units?.length)continue;
      const stack=src.units.filter(u=>Number(u.owner)===player&&!u.isSummonTurn&&getUnitRemainingAttacks(u)>0);if(!stack.length)continue;
      for(let tr=0;tr<10;tr++)for(let tc=0;tc<8;tc++){
        if(tr===r&&tc===c)continue;const target=board[tr]?.[tc];if(!target)continue;
        const base=v1105IsBaseTarget(target,player),enemy=(target.units||[]).some(u=>Number(u.owner)!==player);if(!base&&!enemy)continue;
        const attackers=stack.filter(u=>getEffectiveAttackRange(u,target.type)>=v1105Distance(u,r,c,tr,tc,target.type));if(!attackers.length)continue;
        const action={type:'attack',sr:r,sc:c,tr,tc,player,attacker:attackers[0],base};
        let score=typeof v19GetAttackActionValue==='function'?v19GetAttackActionValue(r,c,tr,tc,player):-Infinity;
        const hasMage=attackers.some(u=>(typeof v201IsMage==='function'?v201IsMage(u):!!u.isSpellcaster));
        if(hasMage){score=v1105AttackScore(action,player);}
        if(base&&Number((player===2?p1:p2).hp||0)<=1)score=100000;
        else if(!base){
          const defenders=(target.units||[]).filter(u=>Number(u.owner)!==player);
          const canLikelyKill=defenders.some(d=>attackers.reduce((n,a)=>n+Math.max(0,(hasMage?Math.floor(Number(a.atk||0)/2):Number(a.atk||0))-Number(d.def||0)),0)>=Number(d.hp||1));
          if(canLikelyKill)score+=7;
          if(player===2&&tr<=3)score+=3;
        }
        action.score=score;if(!best||score>best.score)best=action;
      }
    }
    return best;
  }
  function v1105ExecuteAIAction(action,iteration){
    if(!action){endCombatPhase();return;}
    if(action.type==='attack'){
      const src=board[action.sr]?.[action.sc];const attacker=src?.units?.find(u=>Number(u.owner)===2&&!u.isSummonTurn&&getUnitRemainingAttacks(u)>0)||action.attacker;
      const ok=resolveUnitAttack(attacker,action.sr,action.sc,action.tr,action.tc,2,false);
      if(!ok){logMessage('[AI 전투] 선택한 공격을 실행할 수 없어 다음 판단으로 넘어갑니다.','sys');}
    }else if(action.type==='move'){
      v19MoveStackActual(action.sr,action.sc,action.dr,action.dc,action.distance);logMessage(`[AI 전술 이동] (${action.sr},${action.sc})→(${action.dr},${action.dc}) · 이동 ${action.distance}`,2);
    }else{endCombatPhase();return;}
    updateHUD();renderBoard();
    if(p1.hp<=0||p2.hp<=0)return;
    setTimeout(()=>window.v19AICombatStep(iteration+1),220);
  }
  window.v19AICombatStep=function(iteration=0){
    if(!isAI||Number(currentPlayer)!==2||phase!=='combat'||p1.hp<=0||p2.hp<=0)return;
    if(iteration>=35){logMessage('AI 전투 탐색 안전장치에 도달해 전투를 종료합니다.','sys');endCombatPhase();return;}
    if(aiDifficulty==='easy'){
      const direct=v1105FindSimpleAttack(2);
      if(!direct){logMessage('[초급 AI] 사거리 안에 바로 공격할 대상이 없어 이동하지 않고 전투를 종료합니다.','sys');endCombatPhase();return;}
      direct.type='attack';logMessage(`[초급 AI] 단순 직접 공격 (${direct.sr},${direct.sc}) → (${direct.tr},${direct.tc})`,2);v1105ExecuteAIAction(direct,iteration);return;
    }
    if(aiDifficulty!=='hard')return priorAIStep.apply(this,arguments);
    const maps=typeof v19ThreatMapPair==='function'?v19ThreatMapPair():null;
    let best=typeof v19FindBestCombatAction==='function'?v19FindBestCombatAction(2,maps):null;
    const specialAttack=v1105BestHardDirectAttack(2);
    if(specialAttack&&(!best||specialAttack.score>Number(best.score||-Infinity)+1.5||specialAttack.score>=100000))best=specialAttack;
    if(!best||Number(best.score||0)<0.35){logMessage('[상급 AI] 기대 전술 이득이 낮아 이번 전투 단계는 종료합니다.','sys');endCombatPhase();return;}
    if(best.type==='attack'){
      logMessage(`[상급 AI 전술 공격] (${best.sr},${best.sc}) → (${best.tr},${best.tc}) · 가치 ${Number(best.score||0).toFixed(1)}`,2);v1105ExecuteAIAction(best,iteration);return;
    }
    if(best.type==='move'){
      // Reward controlled advance and interception, but penalize a move into a stronger enemy threat map.
      const stack=board[best.sr]?.[best.sc]?.units||[];
      const beforeDanger=Number(maps?.enemy?.[best.sr]?.[best.sc]||0),afterDanger=Number(maps?.enemy?.[best.dr]?.[best.dc]||0);
      const nearest=(r,c)=>{let d=Infinity;for(let rr=0;rr<10;rr++)for(let cc=0;cc<8;cc++)if(board[rr][cc].units?.some(u=>Number(u.owner)===1))d=Math.min(d,Math.abs(rr-r)+Math.abs(cc-c));return d;};
      const advance=nearest(best.sr,best.sc)-nearest(best.dr,best.dc);
      const hardMoveScore=Number(best.score||0)+advance*.85+(beforeDanger-afterDanger)*1.8-(afterDanger>beforeDanger?1.5:0)+(p1.hp<=1&&best.dr>=5?2:0);
      if(hardMoveScore<0.45){logMessage('[상급 AI] 이동 위험이 예상 이득보다 커 전투를 종료합니다.','sys');endCombatPhase();return;}
      logMessage(`[상급 AI 전술 이동] (${best.sr},${best.sc})→(${best.dr},${best.dc}) · 이득 ${hardMoveScore.toFixed(1)} · 위험 ${beforeDanger.toFixed(1)}→${afterDanger.toFixed(1)}`,2);v1105ExecuteAIAction(best,iteration);return;
    }
    endCombatPhase();
  };

  // Easy action turns deliberately prefer low-scoring but legal/simple actions; avoid path destruction and 2-cell expansion.
  const priorCandidates=window.v19GetActionCandidates;
  if(typeof priorCandidates==='function')window.v19GetActionCandidates=function(player,maps){
    let candidates=priorCandidates.apply(this,arguments)||[];
    if(isAI&&Number(player)===2&&aiDifficulty==='easy'&&phase==='action'){
      let simple=candidates.filter(c=>!['destroy','path2'].includes(c.type));
      if(!simple.length)simple=candidates.filter(c=>c.type!=='destroy');
      if(!simple.length)simple=candidates;
      simple=simple.slice().sort((a,b)=>Number(a.score||0)-Number(b.score||0));
      simple.forEach((c,i)=>{c.__v1105WeakScore=Number(c.score||0);c.score=1000-i;});
      candidates=simple;
    }
    return candidates;
  };
})();
