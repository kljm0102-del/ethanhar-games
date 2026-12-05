
(function(){
  'use strict';
  const VERSION='1.10.45';
  document.title='브린홀트의 유희 · v'+VERSION+' OPERATOR · AI 전투·시드 수정';
  const badge=document.querySelector('.version');if(badge)badge.textContent='ver. '+VERSION+' OPERATOR · AI 전투·시드 수정';
  const h=document.querySelector('h1');if(h)h.innerHTML=h.innerHTML.replace(/1\.10\.\d+/g,VERSION);
  const change=document.getElementById('changelog-box');
  if(change&&!document.getElementById('v145-ai-combat-note')){const d=document.createElement('div');d.id='v145-ai-combat-note';d.style.cssText='padding:8px 0;border-bottom:1px solid #334155';d.innerHTML='<b>ver. 1.10.45 (2026-10-14) · AI 대전 전투 판단·시드 자동 갱신</b><br>• 진격보다 위험 회피에 과도한 점수를 주던 관전 모드 이동 평가를 보정했습니다.<br>• 관전 중 직접 공격이 유효하면 이동 점수에 밀려 계속 회피하지 않도록 가장 가치가 높은 직접 공격을 우선합니다.<br>• 이동 평가에 적 유닛·상대 본진으로의 접근 및 중앙 공격로 보너스를 추가했습니다.<br>• AI 대국 시작 클릭 때 새 시드를 자동 생성합니다. 체크를 끄면 입력한 시드를 재사용해 같은 실행을 재현할 수 있습니다.<br><br>';change.insertBefore(d,change.firstChild);}
  const oldStart=window.operatorAiLabStartWatch;
  if(typeof oldStart==='function'&&!oldStart.__v145SeedWrapped){
    const wrapped=async function(){
      const auto=document.getElementById('lab-auto-seed');
      const input=document.getElementById('lab-seed');
      if(auto?.checked&&input){
        let seed=0;try{const a=new Uint32Array(1);crypto.getRandomValues(a);seed=(a[0]%2147483646)+1;}catch(_){seed=Math.floor(Math.random()*2147483646)+1;}
        input.value=String(seed);
      }
      window.__operatorAiLabActive=true;
      try{const result=await oldStart.apply(this,arguments);return result;}finally{window.__operatorAiLabActive=false;}
    };
    wrapped.__v145SeedWrapped=true;window.operatorAiLabStartWatch=wrapped;
  }
  const oldStop=window.operatorAiLabStopWatch;
  if(typeof oldStop==='function'&&!oldStop.__v145ActiveWrapped){const wrappedStop=function(){window.__operatorAiLabActive=false;return oldStop.apply(this,arguments);};wrappedStop.__v145ActiveWrapped=true;window.operatorAiLabStopWatch=wrappedStop;}
  // Keep the current game's AI scorer, but make the observer mode attack instead of evading whenever a legal, valued attack exists.
  if(typeof window.v19FindBestCombatAction==='function'&&!window.v19FindBestCombatAction.__v145AttackPriority){
    const oldFind=window.v19FindBestCombatAction;
    const wrapped=function(player,threatMaps){
      const current=oldFind.apply(this,arguments);
      if(!window.__operatorAiLabActive)return current;
      let bestAttack=null;
      for(let r=0;r<10;r++)for(let c=0;c<8;c++){
        const source=board?.[r]?.[c];if(!source?.units?.some(u=>Number(u.owner)===Number(player)))continue;
        if((source.units||[]).some(u=>u.isSummonTurn))continue;
        for(let tr=0;tr<10;tr++)for(let tc=0;tc<8;tc++){
          if(r===tr&&c===tc)continue;const target=board?.[tr]?.[tc];if(!target)continue;
          const enemyBase=(Number(player)===1&&target.type==='base_p2')||(Number(player)===2&&target.type==='base_p1');
          const hasEnemy=(target.units||[]).some(u=>Number(u.owner)!==Number(player));if(!enemyBase&&!hasEnemy)continue;
          const score=window.v19GetAttackActionValue(r,c,tr,tc,player);
          if(!Number.isFinite(score)||score<=0)continue;
          // Ambush may hit monsters on the summon turn, but may not attack a base yet.
          if(enemyBase&&(source.units||[]).some(u=>u.__labAmbushSummonTurn))continue;
          if(!bestAttack||score>bestAttack.score)bestAttack={type:'attack',sr:r,sc:c,tr,tc,score,description:`공격 (${r},${c})→(${tr},${tc})`};
        }
      }
      return bestAttack||current;
    };
    wrapped.__v145AttackPriority=true;window.v19FindBestCombatAction=wrapped;try{v19FindBestCombatAction=wrapped;}catch(_){}
  }
  window.__v145Audit={version:VERSION,attackPriority:!!window.v19FindBestCombatAction?.__v145AttackPriority,seedOnStart:typeof window.operatorAiLabStartWatch==='function',seedToggle:!!document.getElementById('lab-auto-seed')};
})();
