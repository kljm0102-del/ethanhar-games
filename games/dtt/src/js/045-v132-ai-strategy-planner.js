
(function(){
  'use strict';
  if(window.__v132AIPlannerInstalled)return;
  window.__v132AIPlannerInstalled=true;
  const VERSION='1.10.34';
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,Number(n)||0));
  const getRoster=()=>{try{return typeof MONSTER_TYPES!=='undefined'?MONSTER_TYPES:(window.MONSTER_TYPES||[]);}catch(_){return window.MONSTER_TYPES||[];}};
  const getP2=()=>{try{return Number(currentPlayer)===1?p1:p2;}catch(_){return window.p2;}};
  const getBoard=()=>{try{return typeof board!=='undefined'?board:window.board||[];}catch(_){return window.board||[];}};
  const getProfile=()=>String(window.__v130AIProfileName||'balanced');
  const getStars=p=>{try{return typeof getAvailableStars==='function'?Math.max(0,Number(getAvailableStars(p)||0)):Math.max(0,Number(p?.stars||0));}catch(_){return Math.max(0,Number(p?.stars||0));}};
  function collectBoard(){
    const b=getBoard(),own=[],enemy=[];
    for(let r=0;r<10;r++)for(let c=0;c<8;c++)for(const u of (b?.[r]?.[c]?.units||[])){
      const item={u,r,c};(Number(u.owner)===Number(currentPlayer)?own:enemy).push(item);
    }
    return {own,enemy};
  }
  function role(m){
    const t=[m?.role,m?.specialAbility,m?.ability,m?.description,m?.name].filter(Boolean).join(' ').toLowerCase();
    if(m?.antiSwarmSplash||/광역|범위 공격|인접 대상|무리 처치|스플래시|area|splash/.test(t))return 'area';
    if(m?.isSpellcaster||/영창|마법|마도|주문|원거리|궁수|저격|투석|공성/.test(t)||Number(m?.range)>=3)return 'range';
    if(/방어|수호|호위|회복|보호|반격|도발|방패|치유/.test(t)||Number(m?.def)>=2||Number(m?.hp)>=Number(m?.level||1)*5)return 'defense';
    if(/무리|스웜|분대|소환 수|다수|떼/.test(t))return 'swarm';
    return 'other';
  }
  function currentThreat(){
    const {own,enemy}=collectBoard();
    const ownBaseRow=Number(currentPlayer)===1?9:0;
    const nearOwn=enemy.filter(x=>Math.abs(x.r-ownBaseRow)<=3).length;
    const high=enemy.filter(x=>Number(x.u.level||1)>=6);
    const enemyLow=enemy.filter(x=>Number(x.u.level||1)<=2).length;
    const enemyRanged=enemy.filter(x=>Number(x.u.range||1)>=2).length;
    const ownLow=own.filter(x=>Number(x.u.level||1)<=2).length;
    const ownHigh=own.filter(x=>Number(x.u.level||1)>=5).length;
    const maxEnemyLevel=Math.max(0,...enemy.map(x=>Number(x.u.level)||0));
    return {own,enemy,nearOwn,high,enemyLow,enemyRanged,ownLow,ownHigh,maxEnemyLevel,ownBaseRow};
  }
  function augmentCandidateList(arr){
    const p=getP2();if(!p||!Array.isArray(arr))return arr||[];
    const profile=getProfile(),stars=getStars(p),earth=Math.max(0,Number(p.earth||0));
    const t=currentThreat();
    const highSummons=arr.filter(c=>c?.type==='summon'&&Number(c.monster?.level||0)>=4);
    const highSummonAvailable=highSummons.length>0;
    const eliteHighAvailable=arr.some(c=>c?.type==='summon'&&Number(c.monster?.level||0)>=6&&Number(c.monster?.level||0)<=8);
    const lowResources=stars<=3;
    for(const c of arr){
      if(!c||!Number.isFinite(Number(c.score)))continue;
      let add=0;
      if(c.type==='summon'&&c.monster){
        const m=c.monster,lv=Math.max(1,Number(m.level)||1),count=Math.max(1,Number(c.count)||1),cost=Math.max(0,Number(c.cost)||0);
        const undiscounted=Math.max(0,Number(m.cost||lv)*count);
        const saved=Math.max(0,undiscounted-cost);
        const unitRole=role(m);
        // Explicitly value the actual multi-unit discount without letting it override a chosen archetype.
        const savingWeight=profile==='swarm'?4.1:profile==='balanced'?2.8:profile==='counter'?2.5:1.6;
        add+=Math.min(18,saved*savingWeight);
        if(lv<=2&&count>=3){
          if(profile==='swarm')add+=7+Math.min(5,(count-3)*1.5);
          else if(profile==='balanced')add-=2+Math.max(0,t.ownLow-3)*1.2;
          else if(profile==='elite')add-=stars>=6?(count>=4?25:count===3?19:12):(count>=4?14:count===3?9:4);
          else if(profile==='counter')add-=t.enemyLow>=4&&unitRole!=='area'?8:4;
        } else if(lv<=2&&profile==='elite') {
          add-=stars>=6?(count===2?8:5):(count===2?4:1.5);
        }
        // At a high resource stock, high-tier profiles should save/use resources for stronger units
        // rather than repeatedly selecting discounted low-level batches just because they are efficient.
        if(profile==='elite'){
          // 'Elite/high-level' specifically means Lv.6–8. Lv.5 and Lv.9 receive no automatic elite bonus.
          if(lv>=7&&lv<=8)add+=stars>=6?22:16;
          else if(lv===6)add+=stars>=6?16:10;
          if(stars>=6&&lv<=2){add-=count>=3?12:5;if(eliteHighAvailable)add-=count>=3?8:4;}
          if(stars>=7&&lv===3)add-=5;
        } else if(profile==='nine_hunter'){
          if(lv>=7&&lv<=8)add+=stars>=6?21:15;
          else if(lv===6)add+=stars>=6?15:9;
          if(stars>=6&&lv<=2){add-=count>=3?10:4;if(eliteHighAvailable)add-=count>=3?6:3;}
        } else if(profile==='balanced'){
          if(lv>=5&&stars>=5)add+=5+(t.ownHigh===0?4:0);
          if(lv>=3&&lv<=6&&stars>=4&&t.ownHigh===0)add+=3;
          if(lv<=2&&t.ownLow>=5)add-=Math.min(12,(t.ownLow-4)*2.2);
        } else if(profile==='swarm'){
          if(count>=4&&lv<=2)add+=5;
          // The swarm profile still takes a stronger unit when the enemy threat makes it necessary.
          if(lv>=5&&t.maxEnemyLevel>=6)add+=5;
          if(lv>=6&&stars>=6)add+=2;
          if(t.ownLow>=9&&lv<=2)add-=Math.min(9,(t.ownLow-8)*1.5);
        } else if(profile==='counter'){
          if(t.maxEnemyLevel>=6&&lv>=Math.min(6,t.maxEnemyLevel-1))add+=8+Math.min(6,lv);
          if(t.enemyLow>=4){if(unitRole==='area')add+=12;else if(unitRole==='range')add+=5;else if(lv<=2)add-=6;}
          if(t.enemyRanged>=3&&(['defense','range'].includes(unitRole)||Number(m.move||1)>=3))add+=5;
          if(t.nearOwn>=2&&(['defense','area'].includes(unitRole)||Number(m.def||0)>=2))add+=7;
        }
        // Situation-based utility: protect the base, answer the opponent, and avoid redundant role picks.
        if(t.nearOwn>=2&&Number(m.def||0)>=2)add+=8;
        if(t.maxEnemyLevel>=7&&lv>=5)add+=6;
        if(t.enemyLow>=5&&m.antiSwarmSplash)add+=10;
        if(t.enemyRanged>=3&&Number(m.hp||0)>=Number(m.level||1)*4)add+=3;

        // Official net summons retain their board-expansion value, but no longer grant stars.
        if(c.method==='net'){
          const shape=c.placement?.shape||[];
          if(shape.length){const maxR=Math.max(...shape.map(pt=>(Number(currentPlayer)===1?9-(Number(c.placement.r)+Number(pt.r||0)):Number(c.placement.r)+Number(pt.r||0))));add+=2+clamp(maxR/9,0,1)*5;}
        } else if(c.method==='mininet'){
          const shape=c.placement?.shape||[];
          if(shape.length){const maxR=Math.max(...shape.map(pt=>(Number(currentPlayer)===1?9-(Number(c.placement.r)+Number(pt.r||0)):Number(c.placement.r)+Number(pt.r||0))));add+=1+clamp(maxR/9,0,1)*3;}
        }
        c.v132CounterBonus=(profile==='counter'&&t.maxEnemyLevel>=6&&lv>=4?8:0)+(profile==='counter'&&t.enemyLow>=4&&unitRole==='area'?12:0);
        c.v132StrategyAdd=add;
        c.score=Number(c.score||0)+add;
      } else if(c.type==='path2'||c.type==='path'||c.type==='expand'){
        const raw=Number(c.v132RawScore||0),n=(c.cells||[]).length||1;
        add+=profile==='swarm'?-3:profile==='balanced'?2:profile==='elite'?4:3;
        if(profile==='elite'&&stars>=6&&!highSummonAvailable)add+=8;
        if(profile==='elite'&&stars>=6&&!eliteHighAvailable)add+=5;
        if(profile==='balanced'&&t.ownLow>=5&&stars>=5)add+=3;
        if(profile==='counter'&&t.nearOwn>=2)add+=4;
        if(profile==='counter'&&t.maxEnemyLevel>=6&&raw>80)add+=3;
        // Longer useful extensions are not merely decorative: they open future approaches/engagement lanes.
        add+=Math.min(5,Math.max(0,n-1)*1.5);
        c.v132StrategyAdd=add;c.score=Number(c.score||0)+add;
      } else if(c.type==='destroy'){
        add+=profile==='counter'?3:profile==='elite'?-1:0;
        if(t.nearOwn>=2)add-=8; // avoid severing routes at the expense of urgent defense
        if(t.maxEnemyLevel>=6)add-=3; // high-level threats are usually better answered directly
        c.v132StrategyAdd=add;c.score=Number(c.score||0)+add;
      }
    }
    return arr;
  }
  const oldCandidates=window.v19GetActionCandidates;
  if(typeof oldCandidates==='function')window.v19GetActionCandidates=function(player,threatMaps){
    const arr=oldCandidates.apply(this,arguments)||[];
    if(!window.__qaCPU(player)||!window.isAI&&!(typeof isAI!=='undefined'&&isAI)||!(window.v215State?.stage==='spend'))return arr;
    try{return augmentCandidateList(arr);}catch(e){console.warn('v1.10.34 AI strategy scores',e);return arr;}
  };
  try{v19GetActionCandidates=window.v19GetActionCandidates;}catch(_){}

  // Patch the resource exchange hook as a safety net for cases where the old closure's policy is bypassed.
  // The v1.10.19 closure above also uses this same candidate comparison and normally handles the exchange.
  const badge=document.querySelector('.version');if(badge)badge.textContent='ver. '+VERSION+' OPERATOR (AI 전략 개선 실험)';
  if(document.title)document.title=document.title.replace(/1\.10\.\d+/g,VERSION);
  const h1=document.querySelector('h1');if(h1)h1.innerHTML=h1.innerHTML.replace(/1\.10\.\d+/g,VERSION);
  const log=document.getElementById('changelog-box');
  if(log&&!document.getElementById('v132-changelog')){
    const d=document.createElement('div');d.id='v132-changelog';d.style.cssText='padding:8px 0 12px;border-bottom:1px solid #334155';
    d.innerHTML='<b>ver. 1.10.34 · AI 전략 선택·자원 효율 개선 실험</b><br>• v1.10.34에서 소환·지형 후보를 매번 함께 비교했으나, 과도한 재귀 탐색이 발생할 수 있어 v1.10.35에서 합법 소환 후보가 있으면 소환 후보를 우선 반환하도록 복구했습니다.<br>• 프로필 적용 조건도 수정했습니다. 기존 검사에서 전역 객체가 아닌 AI 상태 변수를 확인하지 못할 수 있어, 4가지 성향의 소환 선호도가 실제 후보 점수에 적용되도록 보강했습니다.<br>• 기존 몬스터 감사 스크립트의 IIFE 간 함수 참조 오류를 수정해, 도감 감사 배열과 후속 잠금 메타데이터가 생성되도록 연결했습니다.<br>• 4가지 전술 성향(저비용 압박/균형 전개/고급 전력 중심/상대 대응)에 따라 무리 할인, 고레벨 선택, 상대 무리·고레벨·원거리 위협 대응의 가치를 다르게 적용합니다.<br>• 정식 전개도의 진출용 길 확장 가치와 무리 소환 할인액을 후보 점수에 반영합니다. (일반 정식 전개도 별 보너스 평가는 v1.10.35에서 폐지했습니다.)<br>• v1.10.34의 교환 판단은 가상 자원 상태로 전체 행동 후보를 반복 계산했으나, v1.10.35에서 소환 후보만 제한적으로 비교하도록 단순화했습니다. 소환력→개척력 교환은 성능·전술 검증 전까지 비활성화했습니다.<br>• 휴리스틱 기반 실험입니다. 실제 브라우저 대국·승률·각 특수능력 활용은 별도 검증이 필요합니다.';
    log.insertBefore(d,log.firstChild);
  }
})();
