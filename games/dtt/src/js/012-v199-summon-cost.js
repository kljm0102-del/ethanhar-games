
// v1.9.9: Cost-first summon placement rules. This final override intentionally supersedes older level-only UI rules.
(function(){
  function v199MethodOptions(m,cost){
    const out=[];
    if(cost>=6){out.push({value:'net',label:'정식 전개도 소환 · ⭐6개 이상은 정식 전개도만 가능'});return out;}
    if(cost>=4 && cost<=5){
      if(m.level<=4)out.push({value:'instant',label:'본진 앞 즉시 소환 (기존 길 위)'});
      out.push({value:'mininet',label:'간이 전개도 소환 · ⭐4~5'});
      out.push({value:'net',label:'정식 전개도 소환 · ⭐4~5'});
      return out;
    }
    if(m.level<=4)out.push({value:'instant',label:'본진 앞 즉시 소환 (기존 길 위)'});
    else if(m.level>=5)out.push({value:'net',label:'정식 전개도 소환'});
    return out;
  }
  function v199RefreshMethodOptions(){
    const sel=document.getElementById('summon-monster-select'),cnt=document.getElementById('summon-count-select'),method=document.getElementById('summon-method-select');
    if(!sel||!cnt||!method||!sel.options.length)return;
    const m=MONSTER_TYPES[Number(sel.value)];if(!m)return;
    const count=Number(cnt.value||1),cost=calculateSummonCost(m,count),old=method.value;
    const options=v199MethodOptions(m,cost);
    method.innerHTML=options.map(o=>`<option value="${o.value}">${o.label}</option>`).join('');
    if(options.some(o=>o.value===old))method.value=old;
    else if(cost>=6)method.value='net';
    else if(cost>=4&&cost<=5)method.value=m.level<=4&&options.some(o=>o.value==='instant')?'instant':(options.some(o=>o.value==='mininet')?'mininet':'net');
    else method.value=options[0]?.value||'';
  }
  updateSummonMethodOptions=function(){v199RefreshMethodOptions();};
  const v199PrevCostPreview=updateSummonCostPreview;
  updateSummonCostPreview=function(){const r=v199PrevCostPreview();v199RefreshMethodOptions();return r;};
  const v199PrevCountOptions=updateSummonCountOptions;
  updateSummonCountOptions=function(){const r=v199PrevCountOptions();v199RefreshMethodOptions();return r;};
  const v199PrevConfirm=confirmSummonModal;
  confirmSummonModal=function(){
    const idx=Number(document.getElementById('summon-monster-select')?.value),m=MONSTER_TYPES[idx];
    const count=Number(document.getElementById('summon-count-select')?.value||1),method=document.getElementById('summon-method-select')?.value;
    if(!m||!Number.isInteger(count)||count<1){alert('소환할 몬스터와 수량을 올바르게 선택하세요.');return;}
    const cost=calculateSummonCost(m,count),p=getActivePlayerObject();
    if(!Number.isFinite(cost)||getAvailableStars(p)<cost){alert(`별 부족: 필요 ⭐${cost}, 보유 ⭐${formatPlayerStars(p)}`);return;}
    const allowed=window.v120AllowedSummonMethod(cost,count,method);
    if(!allowed){alert('선택한 방식은 실제 소환 비용 구간과 맞지 않습니다. 무리 소환은 방식 계산에서만 비용 1을 빼며 실제 소모량은 같습니다.');v199RefreshMethodOptions();return;}
    if(m.level===4&&count>2){alert('Lv.4는 한 번에 최대 2마리까지만 소환할 수 있습니다.');return;}
    if(m.level>=5&&count!==1){alert('Lv.5 이상은 한 번에 1마리만 소환할 수 있습니다.');return;}
    const capacity=typeof v195SummonCapacity==='function'?v195SummonCapacity(m,currentPlayer):getSwarmLimit(m.level);
    if(count>capacity){alert(`${m.name}의 현재 소환 가능 수량은 ${capacity}마리입니다.`);return;}
    const units=Array.from({length:count},()=>({...m,owner:currentPlayer,remainingMove:m.move,remainingAttacks:m.attacks??1,hasMovedThisTurn:false,hasAttackedThisTurn:false,actionUsedThisTurn:false,isSummonTurn:true,baseAttackUsedThisTurn:false}));
    pendingSummonData={units,method,cost,isPathOnly:false};closeAllModals();
    if(method==='instant'){
      phase='instant_summon_select';const bar=document.getElementById('action-cancel-bar');if(bar)bar.style.display='flex';
      alert(m.level===4?'Lv.4 즉시 소환: 자원이 충분하면 연속 사용할 수 있습니다. 본진 직선거리 2칸 이내의 기존 길을 선택하세요.':'기존 자기 길의 본진 직선거리 2칸 이내를 선택하세요.');updateHUD();renderBoard();return;
    }
    activeNetsList=method==='mininet'?MINI_CUBE_NETS:OFFICIAL_CUBE_NETS;selectedNetIndex=0;pendingShapeIndex=0;currentNetRotation=0;currentNetFlip=false;netPickerStage='shape';
    document.getElementById('net-back-btn').style.display='none';document.getElementById('btn-back-summon-settings').style.display='inline-block';openNetSelectorDirect();
  };
  // Count low-level units locally: v198OwnLowUnits is private to a previous IIFE and cannot be referenced here.
  function v199CountOwnLowUnits(player){let n=0;for(const row of board||[])for(const cell of row||[])for(const u of cell.units||[])if(Number(u.owner)===Number(player)&&Number(u.level)<=2)n++;return n;}
  // Keep the AI on the same cost-first rules and add mini-net batch candidates costing exactly 4 or 5 stars.
  const v199PrevCandidates=v19GetActionCandidates;
  v19GetActionCandidates=function(player,threatMaps){
    let candidates=v199PrevCandidates(player,threatMaps)||[];
    candidates=candidates.filter(c=>{
      if(c.type!=='summon')return true;
      const method=c.method==='mini'?'mininet':c.method,cost=Number(c.cost||calculateSummonCost(c.monster,c.count||1)),level=Number(c.monster?.level||9);
      return window.v120AllowedSummonMethod(cost,Number(c.count||1),method);
    });
    const p=getActivePlayerObject(player),available=getAvailableStars(p),baseline=evaluateBoardState(player,threatMaps),miniPlaces=v19SelectNetPlacements(getAIValidNetPlacement(MINI_CUBE_NETS,player,'summon'),player,2);
    if(miniPlaces.length){
      for(const monster of MONSTER_TYPES){
        const level=Number(monster.level);if(level>5)continue;
        const maxBatch=Math.min(getSwarmLimit(level),level===1?(monster.name==='녹슨창 해골병'?6:5):level===2?4:level===3?3:level===4?3:1,typeof v195SummonCapacity==='function'?v195SummonCapacity(monster,player):getSwarmLimit(level));
        const miniBatchCounts=Array.from(new Set([1,Math.min(2,maxBatch),Math.min(3,maxBatch),maxBatch])).filter(n=>n>=1).sort((a,b)=>a-b);
        for(const count of miniBatchCounts){
          const cost=calculateSummonCost(monster,count);if(cost<4||cost>5||cost>available||!canSummonMore(monster,count,player))continue;
          if(level===4&&count>2)continue;if(level>=5&&count!==1)continue;
          const units=Array.from({length:count},()=>({...monster,owner:player,remainingMove:monster.move,remainingAttacks:monster.attacks??1,hasMovedThisTurn:false,hasAttackedThisTurn:false,actionUsedThisTurn:false,isSummonTurn:true,baseAttackUsedThisTurn:false}));
          for(const placement of miniPlaces.slice(0,2)){
            const cand={type:'summon',player,monster,count,cost,method:'mininet',placement,units,description:`Lv.${level} ${monster.name} ×${count} (간이 전개도 · ⭐${cost})`};
            cand.v198StrategyBonus=(v199CountOwnLowUnits(player)>=2?1.4:0)+(count>=3?0.7:0)+(player===2?placement.r/9:(9-placement.r)/9)*.5;
            cand.score=v19ScoreCandidate(cand,player,threatMaps)-baseline+v19RoleSummonBonus(monster,count,placement,player);
            candidates.push(cand);
          }
        }
      }
    }
    return candidates.sort((a,b)=>b.score-a.score);
  };
  document.title=document.title.replace(/v1\.9\.8/g,'v1.9.9');
  const title=document.querySelector('h1');if(title)title.textContent=title.textContent.replace(/1\.9\.8/g,'1.9.9');
  const log=document.getElementById('changelog-box');if(log&&!log.innerHTML.includes('ver. 1.9.9'))log.insertAdjacentHTML('afterbegin',`<b>ver. 1.9.9 (2026-10-11) - 비용 기준 전개도 선택 규칙 통일</b><br>- <b>[소환 규칙]</b> 실제 소모 비용 ⭐4~5는 가능한 경우 본진 앞 즉시 소환(레벨 1~4), 간이 전개도, 정식 전개도를 선택할 수 있습니다. ⭐6 이상은 레벨·스웜 수량과 관계없이 정식 전개도만 허용합니다. ⭐4 미만은 기존 즉시 소환 규칙을 유지합니다.<br>- <b>[AI]</b> 플레이어와 동일한 비용 구간을 적용하고, ⭐4~5 비용의 스웜 소환에 간이 전개도 후보를 추가했습니다.<br><br>`);
  setTimeout(()=>{try{v199RefreshMethodOptions();}catch(e){}},0);
})();
