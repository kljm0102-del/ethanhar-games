
// v1.10.67: Lv.4 triple summon gate, Lv.9 recipe fusion, and new Dimensional Gatekeeper.
(function(){
  'use strict';
  const roster = (typeof MONSTER_TYPES !== 'undefined' && Array.isArray(MONSTER_TYPES)) ? MONSTER_TYPES : (window.MONSTER_TYPES || []);
  const byName = name => roster.find(m => m && m.name === name);

  // Replace the old fire-themed dragonkin with a distinctly non-fire defensive concept.
  const gatekeeper = byName('지옥불 용군주');
  if(gatekeeper&&!window.__v11086LegacyDragonkinSnapshot)window.__v11086LegacyDragonkinSnapshot={...gatekeeper};
  if (gatekeeper) {
    gatekeeper.name='차원문 거신'; gatekeeper.icon='🌀';
    gatekeeper.hp=12; gatekeeper.maxHp=12; gatekeeper.atk=9; gatekeeper.def=1;
    gatekeeper.move=2; gatekeeper.range=1; gatekeeper.cost=9; gatekeeper.coldImmune=false;
    gatekeeper.role='차원 방벽 · 최초 피해 억제형 최상위 수호자';
    gatekeeper.description='거울의 틈과 룬의 경계를 지켜 내는 차원 수호자';
    gatekeeper.specialAbility='차원 방벽: 적 몬스터의 직접 공격으로 경기 중 처음 HP 피해를 받을 때 피해를 2 줄입니다(최소 0). 발동 후 방벽은 소모됩니다. 본진 공격·상태/지속 피해에는 발동하지 않습니다.';
    gatekeeper.abilityId='dimensionalWard'; gatekeeper.traitBudgetCost=2; gatekeeper.v11067Renamed=true;
  }

  // The requested economy ceiling: ordinary spend costs stay at or below 7, except gated Lv.4 x3.
  for(const m of roster){if(Number(m.level)===8)m.cost=7;}
  const oldCost = window.calculateSummonCost || (typeof calculateSummonCost==='function' ? calculateSummonCost : null);
  if (typeof oldCost==='function') {
    const costFix=function(monster,count){
      const n=Number(count);
      if(monster && Number(monster.level)===4){ if(n===1)return 4; if(n===2)return 7; if(n===3)return 10; if(n>3)return Infinity; }
      if(monster && Number(monster.level)===3 && n===3)return 7;
      if(monster && Number(monster.level)===8 && n===1)return 7;
      return oldCost.apply(this,arguments);
    };
    window.calculateSummonCost=costFix; try{calculateSummonCost=costFix;}catch(_){}
  }

  // One-time dimensional ward. Apply only to direct enemy-monster attack damage.
  const damageFn = window.v195ApplyDamageToUnit || (typeof v195ApplyDamageToUnit==='function'?v195ApplyDamageToUnit:null);
  if(typeof damageFn==='function' && !damageFn.__v11067WardWrapped){
    const wardDamage=function(targetCell,defender,damage,attacker,player,detailList,tag=''){
      let applied=Number(damage)||0;
      const directTag=String(tag||'');
      const direct=attacker && Number(attacker.owner)!==Number(defender?.owner) && applied>0 && !/독|고립|화상|상태|지속|연쇄|반사|차원 방벽|드워프 거석 투석기 파편/i.test(directTag);
      if(!window.__v11086PerTurnWardInstalled && defender && defender.name==='차원문 거신' && !defender.dimensionalWardUsed && direct){
        defender.dimensionalWardUsed=true;
        const before=applied; applied=Math.max(0,applied-2);
        if(detailList)detailList.push(`차원 방벽: 피해 ${before} → ${applied}`);
        if(typeof logMessage==='function')logMessage(`🌀 차원 방벽: 차원문 거신이 처음 받는 직접 공격 피해를 ${before-applied} 줄였습니다.`,Number(defender.owner));
      }
      return damageFn.apply(this,[targetCell,defender,applied,attacker,player,detailList,tag]);
    };
    wardDamage.__v11067WardWrapped=true;
    window.v195ApplyDamageToUnit=wardDamage; try{v195ApplyDamageToUnit=wardDamage;}catch(_){}
  }

  // Recipe set: exactly one Lv.8 + one Lv.6 of the same owner.
  const recipes=[
    {a:'아르케니아 거울술사',b:'드워프 룬방패병',result:'차원문 거신'},
    {a:'불사조 서약기사',b:'아르케니아 폭풍술사',result:'태고불꽃의 지배자'}
  ];
  const recipeFor = units => {
    if(!Array.isArray(units)||units.length!==2)return null;
    if(Number(units[0].owner)!==Number(units[1].owner))return null;
    const names=units.map(u=>u.name);
    return recipes.find(r=>names.includes(r.a)&&names.includes(r.b)&&units.some(u=>u.name===r.a&&Number(u.level)===8)&&units.some(u=>u.name===r.b&&Number(u.level)===6))||null;
  };
  const fs=window.__v11067FusionState={pending:[],turns:{1:0,2:0},positions:new Map(),nextId:1,recipes,blockedPairs:[]};

  // Permit just the three designed mixed-level pairs; ordinary mixed stacks remain forbidden.
  const oldMerge=window.v196StackCanMerge || (typeof v196StackCanMerge==='function'?v196StackCanMerge:null);
  if(typeof oldMerge==='function'){
    const mergeFix=function(moving,targetUnits,player){
      const all=[...(moving||[]),...(targetUnits||[])];
      if(all.length===2 && all.every(u=>Number(u.owner)===Number(player)) && recipeFor(all))return true;
      return oldMerge.apply(this,arguments);
    };
    window.v196StackCanMerge=mergeFix; try{v196StackCanMerge=mergeFix;}catch(_){}
  }

  const unitPositions=()=>{
    const m=new Map();
    if(Array.isArray(board))for(let r=0;r<board.length;r++)for(let c=0;c<(board[r]||[]).length;c++)for(const u of (board[r][c]?.units||[]))m.set(u,{r,c});
    return m;
  };
  const cellHasUnit=(cell,u)=>!!cell&&(cell.units||[]).includes(u);
  const clearPending=u=>{if(u)u.lv9FusionPending=false;};
  const resetUnitForPlay=u=>{
    u.remainingMove=Number(u.move||1); u.remainingAttacks=typeof getUnitAttackLimit==='function'?getUnitAttackLimit(u):Number(u.attacks||1);
    u.hasMovedThisTurn=false; u.hasAttackedThisTurn=false; u.actionUsedThisTurn=false; u.isSummonTurn=false; u.baseAttackUsedThisTurn=false; clearPending(u);
  };
  const findReturnCell=(origin,ignoreUnits)=>{
    if(origin && board[origin.r]?.[origin.c]?.type==='path'){
      const cell=board[origin.r][origin.c];
      if(!(cell.units||[]).length || (cell.units||[]).every(u=>ignoreUnits.includes(u)))return cell;
    }
    for(let r=0;r<board.length;r++)for(let c=0;c<(board[r]||[]).length;c++){
      const cell=board[r][c]; if(cell?.type==='path'&&!(cell.units||[]).length)return cell;
    }
    return null;
  };
  const removeUnitEverywhere=u=>{for(const row of board)for(const cell of row){if(cell.units){const i=cell.units.indexOf(u);if(i>=0)cell.units.splice(i,1);}}};
  // DT-035: a paid ritual is interrupted by ANY actual displacement, even if the
  // materials remain adjacent or later return. Neither paid resources nor spent
  // actions are restored. Keep a cancelled pair blocked from render-only restart.
  const cancelInterrupted=(job,reason)=>{
    if(!fs.pending.includes(job))return false;
    fs.pending=fs.pending.filter(x=>x!==job);
    for(const u of job.units)clearPending(u);
    if(!fs.blockedPairs.some(pair=>pair[0]===job.units[0]&&pair[1]===job.units[1]))fs.blockedPairs.push([...job.units]);
    if(typeof logMessage==='function')logMessage(`융합 방해·취소: ${reason}. 이미 지불한 소환력 4·개척력 3은 반환되지 않습니다.`,job.owner);
    return true;
  };
  const checkInterrupted=(positions=unitPositions())=>{
    for(const job of [...fs.pending]){
      const moved=job.units.some(u=>{const original=job.origins?.get(u),now=positions.get(u);return !!original&&!!now&&(original.r!==now.r||original.c!==now.c);});
      if(moved)cancelInterrupted(job,'대기 중 재료의 위치 변경');
    }
  };
  fs.checkInterrupted=checkInterrupted;
  const isBlockedPair=(a,b)=>fs.blockedPairs.some(pair=>pair.includes(a)&&pair.includes(b));
  const pruneBlockedPairs=(positions)=>{
    fs.blockedPairs=fs.blockedPairs.filter(pair=>{
      const a=positions.get(pair[0]),b=positions.get(pair[1]);
      return !!a&&!!b&&Math.abs(a.r-b.r)+Math.abs(a.c-b.c)===1;
    });
  };
  const resolveFusion=(job)=>{
    const pair=job.units, pos=unitPositions();
    checkInterrupted(pos);
    if(!fs.pending.includes(job))return;
    const valid=pair.every(u=>{const q=pos.get(u);return q&&Number(u.hp)>0&&board[q.r]?.[q.c]?.type==='path';});
    const p0=pos.get(pair[0]),p1=pos.get(pair[1]);
    const adjacent=!!p0&&!!p1&&Math.abs(p0.r-p1.r)+Math.abs(p0.c-p1.c)===1;
    if(!valid||!adjacent){cancelInterrupted(job,'재료 사망·정상 길 또는 인접 조건 상실');return;}
    const dest=board[job.r]?.[job.c];
    const success=Math.random()<0.75;
    if(success){
      pair.forEach(removeUnitEverywhere);
      const proto=byName(job.result);
      if(proto&&dest&&dest.type==='path'){
        const hp=Math.max(1,Number(proto.maxHp||proto.hp||1));
        const result=Object.assign({},proto,{owner:job.owner,hp,maxHp:hp,remainingMove:Number(proto.move||1),remainingAttacks:typeof getUnitAttackLimit==='function'?getUnitAttackLimit(proto):Number(proto.attacks||1),hasMovedThisTurn:false,hasAttackedThisTurn:false,actionUsedThisTurn:false,isSummonTurn:false,baseAttackUsedThisTurn:false,lv9FusionPending:false,dimensionalWardUsed:false,phoenixRevived:false,mirrorUsed:false,cataclysmBurnUsed:false,abyssDebuffUsed:false,fireLordDebuffUsed:false});
        dest.units=dest.units||[];dest.units.push(result);if(typeof markMonsterSummoned==='function')markMonsterSummoned([result]);if(typeof uniqueMonsterStates!=='undefined'&&Number(result.level)>=4)uniqueMonsterStates[result.name]={isAlive:true,cooldown:0};
        if(typeof logMessage==='function')logMessage(`✨ Lv.9 융합 성공: ${job.a} + ${job.b} → ${job.result} (성공률 75%). 더 높은 레벨 재료가 있던 칸에 생성되었습니다.`,job.owner);
      } else if(typeof logMessage==='function')logMessage('융합 성공 판정은 났지만 생성 위치가 비어 있지 않아 생성하지 못했습니다. 운영자 확인이 필요합니다.',job.owner);
    } else {
      for(const u of pair){const loss=Math.ceil(Number(u.maxHp||u.hp||1)*0.5);u.hp=Number(u.hp||0)-loss;clearPending(u);const q=pos.get(u);if(u.hp>0){resetUnitForPlay(u);if(q)u.__v180FusionBlockedPos={r:q.r,c:q.c};}else removeUnitEverywhere(u);}
      if(typeof logMessage==='function')logMessage(`💥 Lv.9 융합 실패: ${job.a}와 ${job.b}가 각각 최대 HP의 50%(${pair.map(u=>Math.ceil(Number(u.maxHp||1)*0.5)).join('/')}) 피해를 받았습니다. HP 0 이하는 파괴됩니다. 재료는 원래 칸에 남으며, 움직이기 전에는 같은 조합이 자동 재시작되지 않습니다.`,job.owner);
    }
    fs.pending=fs.pending.filter(x=>x.id!==job.id);
  };

  const oldRender=window.renderBoard || (typeof renderBoard==='function'?renderBoard:null);
  if(typeof oldRender==='function'){
    const renderFix=function(){
      const before=fs.positions; const out=oldRender.apply(this,arguments);
      const checkedPositions=unitPositions();checkInterrupted(checkedPositions);pruneBlockedPairs(checkedPositions);
      // Detect designed Lv.9 fusion pairs on adjacent normal/path cells (not stacked in one cell).
      const now=unitPositions(),entries=[...now.entries()];
      for(let i=0;i<entries.length;i++)for(let j=i+1;j<entries.length;j++){
        const [u1,p1]=entries[i],[u2,p2]=entries[j];
        if(Math.abs(p1.r-p2.r)+Math.abs(p1.c-p2.c)!==1)continue;
        if(board[p1.r]?.[p1.c]?.type!=='path'||board[p2.r]?.[p2.c]?.type!=='path')continue;
        for(const [u,q] of [[u1,p1],[u2,p2]])if(u.__v180FusionBlockedPos&&(u.__v180FusionBlockedPos.r!==q.r||u.__v180FusionBlockedPos.c!==q.c))delete u.__v180FusionBlockedPos;
        const recipe=recipeFor([u1,u2]);if(!recipe||window.v215State?.summonUsed||u1.__v180FusionBlockedPos&&u1.__v180FusionBlockedPos.r===p1.r&&u1.__v180FusionBlockedPos.c===p1.c||u2.__v180FusionBlockedPos&&u2.__v180FusionBlockedPos.r===p2.r&&u2.__v180FusionBlockedPos.c===p2.c||fs.pending.some(job=>job.units.includes(u1)||job.units.includes(u2))||isBlockedPair(u1,u2))continue;
        const owner=Number(u1.owner),origins=new Map([[u1,{r:p1.r,c:p1.c}],[u2,{r:p2.r,c:p2.c}]]);
        const high=Number(u1.level)>=Number(u2.level)?{u:u1,p:p1}:{u:u2,p:p2};
        // DT-033: preserve each material's spent movement/attack rights before fusion staging.
        // A rejected resource check must not grant fresh actions to either material.
        const actionKeys=['lv9FusionPending','remainingMove','remainingAttacks','hasMovedThisTurn','hasAttackedThisTurn','actionUsedThisTurn'];
        const priorActionStates=new Map([u1,u2].map(u=>[u,actionKeys.map(key=>({key,hadOwn:Object.prototype.hasOwnProperty.call(u,key),value:u[key]}))]));
        const job={id:fs.nextId++,owner,r:high.p.r,c:high.p.c,units:[u1,u2],a:recipe.a,b:recipe.b,result:recipe.result,origins,priorActionStates,readyAt:Number(fs.turns[owner]||0)+1};
        for(const u of job.units){u.lv9FusionPending=true;u.remainingMove=0;u.remainingAttacks=0;u.hasMovedThisTurn=true;u.hasAttackedThisTurn=true;u.actionUsedThisTurn=true;}
        fs.pending.push(job);if(typeof logMessage==='function')logMessage(`🔷 Lv.9 융합 준비 시작: ${recipe.a} + ${recipe.b}가 정상 지형의 인접 칸에 배치되었습니다. 더 높은 레벨 재료 위치에서 생성되며, 다음 자신의 턴 시작에 75% 확률로 완성됩니다.`,owner);
      }
      fs.positions=unitPositions();
      return out;
    };
    window.renderBoard=renderFix; try{renderBoard=renderFix;}catch(_){}
  }

  const oldBegin=window.beginPlayerTurn || (typeof beginPlayerTurn==='function'?beginPlayerTurn:null);
  if(typeof oldBegin==='function'){
    const beginFix=function(player){
      fs.turns[player]=Number(fs.turns[player]||0)+1;
      checkInterrupted();
      const out=oldBegin.apply(this,arguments);
      checkInterrupted();
      const ready=fs.pending.filter(j=>j.owner===Number(player)&&j.readyAt<=Number(fs.turns[player]));
      ready.forEach(resolveFusion);
      fs.positions=unitPositions();
      return out;
    };
    window.beginPlayerTurn=beginFix; try{beginPlayerTurn=beginFix;}catch(_){}
  }
  const oldStart=window.startGame || (typeof startGame==='function'?startGame:null);
  if(typeof oldStart==='function'){
    const startFix=function(){fs.pending=[];fs.blockedPairs=[];fs.turns={1:0,2:0};fs.positions=new Map();fs.nextId=1;const out=oldStart.apply(this,arguments);fs.positions=unitPositions();return out;};
    window.startGame=startFix; try{startGame=startFix;}catch(_){}
  }
  const oldMove=window.canUnitMove || (typeof canUnitMove==='function'?canUnitMove:null);
  if(typeof oldMove==='function'){
    const moveFix=function(unit,cell){if(unit?.lv9FusionPending||(cell?.units||[]).some(u=>u.lv9FusionPending))return false;return oldMove.apply(this,arguments);};
    window.canUnitMove=moveFix; try{canUnitMove=moveFix;}catch(_){}
  }
  const oldAttack=window.resolveUnitAttack || (typeof resolveUnitAttack==='function'?resolveUnitAttack:null);
  if(typeof oldAttack==='function'){
    const attackFix=function(unit,sr,sc,tr,tc,player,allowFriendly){if((board[sr]?.[sc]?.units||[]).some(u=>u.lv9FusionPending)){if(typeof logMessage==='function')logMessage('융합 준비 중인 재료는 이동·공격할 수 없습니다.',player||currentPlayer);return false;}return oldAttack.apply(this,arguments);};
    window.resolveUnitAttack=attackFix; try{resolveUnitAttack=attackFix;}catch(_){}
  }

  // Lv.4 x3 is a special full-resource summon: normal life 8/8 + base-hit bonus 2/2 + earth 5.
  const oldCount=window.updateSummonCountOptions || (typeof updateSummonCountOptions==='function'?updateSummonCountOptions:null);
  if(typeof oldCount==='function'){
    const countFix=function(){const out=oldCount.apply(this,arguments);try{
      const ms=document.getElementById('summon-monster-select'),cs=document.getElementById('summon-count-select');
      const m=ms&&ms.value!==''?roster[Number(ms.value)]:null;
      if(m&&Number(m.level)===3&&cs){for(const o of Array.from(cs.options)){if(Number(o.value)===3)o.textContent='3마리 (⭐7 · 별 2개 할인)';}}
      if(m&&Number(m.level)===4&&cs){
        const cap=typeof v195SummonCapacity==='function'?v195SummonCapacity(m,currentPlayer):3;
        const allowed=Math.min(3,cap); const old=Number(cs.value||1);
        cs.innerHTML=Array.from({length:allowed},(_,i)=>i+1).map(n=>`<option value="${n}">${n===1?'1마리 (⭐4)':n===2?'2마리 (⭐7 · 별 1개 할인)':'3마리 (⭐10 · 생명 8 + 본진 보상 2)'}</option>`).join('');
        if(allowed)cs.value=String(Math.min(allowed,Math.max(1,old)));else cs.value='';
      }
    }catch(_){}return out;};
    window.updateSummonCountOptions=countFix; try{updateSummonCountOptions=countFix;}catch(_){}
  }
  const oldPreview=window.updateSummonCostPreview || (typeof updateSummonCostPreview==='function'?updateSummonCostPreview:null);
  if(typeof oldPreview==='function'){
    const previewFix=function(){const out=oldPreview.apply(this,arguments);try{
      const ms=document.getElementById('summon-monster-select'),cs=document.getElementById('summon-count-select'),preview=document.getElementById('summon-cost-preview'),method=document.getElementById('summon-method-select'),btn=document.getElementById('btn-confirm-summon');
      const m=ms&&ms.value!==''?roster[Number(ms.value)]:null,n=Number(cs?.value||1);
      if(m&&Number(m.level)===4&&n===3){
        if(method&&Array.from(method.options).some(o=>o.value==='net'))method.value='net';
        const p=currentPlayer===1?p1:p2,cap=typeof v195SummonCapacity==='function'?v195SummonCapacity(m,currentPlayer):3;
        const ok=Number(p.stars||0)>=8&&Number(p.baseRewardStars||0)>=2&&Number(p.earth||0)>=5&&cap>=3&&window.v215State?.stage==='spend'&&!window.v215State?.summonUsed;
        if(preview)preview.innerHTML=`<b>Lv.4 3마리 무리 소환: ⭐10</b><br>필수 조건: 일반 생명력 8/8 + 본진 피격 보상 2/2 + 개척력 5개(정식 전개도) + 소환 가능한 Lv.4 충전량 3개체.<br><span style="color:${ok?'#86efac':'#f87171'}">${ok?'조건 충족 · 정식 전개도만 사용 가능':'필수 자원/충전량/턴 조건 부족'}</span>`;
        if(btn){btn.disabled=!ok;btn.style.opacity=ok?'1':'.45';btn.title=ok?'Lv.4 3마리 특별 소환 조건 충족':'생명 8 + 보상 2 + 개척력 5 + 충전량 3개체 필요';}
      }
    }catch(_){}return out;};
    window.updateSummonCostPreview=previewFix; try{updateSummonCostPreview=previewFix;}catch(_){}
  }
  const oldConfirm=window.confirmSummonModal || (typeof confirmSummonModal==='function'?confirmSummonModal:null);
  if(typeof oldConfirm==='function'){
    const confirmFix=function(){
      const ms=document.getElementById('summon-monster-select'),cs=document.getElementById('summon-count-select'),sel=document.getElementById('summon-method-select');
      const m=ms&&ms.value!==''?roster[Number(ms.value)]:null,n=Number(cs?.value||1);
      if(!(m&&Number(m.level)===4&&n===3))return oldConfirm.apply(this,arguments);
      const p=currentPlayer===1?p1:p2,cap=typeof v195SummonCapacity==='function'?v195SummonCapacity(m,currentPlayer):0;
      if(window.v215State?.stage!=='spend'||window.v215State?.summonUsed){alert('현재 턴의 자원 사용 단계에서만 소환할 수 있습니다.');return;}
      if(Number(p.stars||0)<8||Number(p.baseRewardStars||0)<2){alert('Lv.4 3마리 소환에는 일반 생명력 8개와 본진 피격 보상 생명력 2개가 모두 필요합니다.');return;}
      if(Number(p.earth||0)<5){alert('Lv.4 3마리 소환은 정식 전개도 방식이므로 개척력 5개가 필요합니다.');return;}
      if(cap<3){alert('Lv.4 충전량/누적 소환 한도가 부족합니다. 한 번에 3개체를 소환할 수 있는 상태여야 합니다.');return;}
      if(!sel||sel.value!=='net'){alert('Lv.4 3마리 소환은 정식 전개도 방식만 가능합니다.');return;}
      const units=Array.from({length:3},()=>Object.assign({},m,{owner:currentPlayer,hp:Number(m.maxHp||m.hp),maxHp:Number(m.maxHp||m.hp),remainingMove:Number(m.move||1),remainingAttacks:typeof getUnitAttackLimit==='function'?getUnitAttackLimit(m):Number(m.attacks||1),hasMovedThisTurn:false,hasAttackedThisTurn:false,actionUsedThisTurn:false,isSummonTurn:true,baseAttackUsedThisTurn:false}));
      pendingSummonData={units,method:'net',cost:10,isPathOnly:false,earthCost:5};
      window.v215State.pendingSummonEarth=5;
      closeAllModals(); activeNetsList=OFFICIAL_CUBE_NETS; selectedNetIndex=0; pendingShapeIndex=0; currentNetRotation=0; currentNetFlip=false; netPickerStage='shape';
      const back=document.getElementById('net-back-btn'),backSettings=document.getElementById('btn-back-summon-settings'),rot=document.getElementById('rotation-panel');
      if(back)back.style.display='none';if(backSettings)backSettings.style.display='inline-block';if(rot)rot.style.display='none';
      openNetSelectorDirect();
    };
    window.confirmSummonModal=confirmFix; try{confirmSummonModal=confirmFix;}catch(_){}
  }

  // Keep direct Lv.9 summoning locked; only recipe resolution creates these units. Calamity Wyvern remains reserved.
  const oldOpen=window.openRulebook || (typeof openRulebook==='function'?openRulebook:null);
  if(typeof oldOpen==='function'){
    const openFix=function(){const out=oldOpen.apply(this,arguments);try{
      const content=document.getElementById('rulebook-content');if(content){
        const replaceChapter=(id,body)=>{const sec=content.querySelector('#'+id);if(!sec)return;const heading=sec.querySelector('h3');sec.innerHTML='';if(heading)sec.appendChild(heading);sec.insertAdjacentHTML('beforeend',body);};
        replaceChapter('rb-summon',`<h4>현재 소환 비용</h4><p>일반적인 소환 비용은 ⭐7 이하입니다. 일반 소환력과 본진 피격 보상 생명력은 합산해 총비용을 지불하지만, Lv.4 3마리 특별 소환은 두 자원을 구분해서 모두 요구합니다.</p><div class="rb-table-wrap"><table><thead><tr><th>유형</th><th>현재 비용</th></tr></thead><tbody><tr><td>Lv.1 예외 묶음</td><td>4마리 ⭐3 / 5마리 ⭐4. 녹슨창 해골병 6마리 특례는 ⭐5.</td></tr><tr><td>Lv.2 4마리</td><td>⭐7</td></tr><tr><td>Lv.3 3마리</td><td>⭐7</td></tr><tr><td>Lv.4 1마리 / 2마리</td><td>⭐4 / ⭐7</td></tr><tr><td>Lv.4 3마리 특별 소환</td><td>⭐10 · 조건부 예외</td></tr><tr><td>Lv.5~7 단일</td><td>⭐5~⭐7</td></tr><tr><td>Lv.8 단일</td><td>⭐7</td></tr></tbody></table></div><h4>Lv.4 3마리 특별 소환 조건</h4><ul><li>일반 생명력 8/8을 보유해야 합니다.</li><li>본진 피격 보상 생명력 2/2를 보유해야 합니다.</li><li>개척력 5개와 Lv.4 종별 충전량/잔여 한도 3개체가 필요합니다.</li><li>자원 사용 단계여야 하고, 이번 턴에 소환을 이미 하지 않았어야 합니다.</li><li>정식 전개도 방식만 허용합니다. 조건 중 하나라도 부족하면 실행되지 않습니다.</li></ul><p>Lv.4 종별 누적 한도는 양측 합산 3개체입니다. 같은 종의 생존 무리가 남아 있을 때만 보충할 수 있고, 전멸 후 재소환할 수 없습니다.</p><h4>Lv.3 최대 소환</h4><p>한 번에 최대 3마리이며, 플레이어별 필드 동시 운용 한도도 3마리입니다. 현재 4마리 동시 소환은 불가능합니다. 3마리 비용은 ⭐7입니다.</p>`);
        replaceChapter('rb-level-limits',`<div class="rb-table-wrap"><table><thead><tr><th>레벨</th><th>현재 소환 규칙</th><th>사망/보충</th></tr></thead><tbody><tr><td>Lv.1</td><td>종별 필드 상한 5마리, 녹슨창 해골병 6마리 특례.</td><td>생존 슬롯/충전량 규칙 적용.</td></tr><tr><td>Lv.2</td><td>종별 필드 상한 4마리.</td><td>공유 충전량과 필드 상한 적용.</td></tr><tr><td>Lv.3</td><td>플레이어별 필드 동시 상한 3마리, 한 번에 최대 3마리.</td><td>필드 빈자리는 다시 사용할 수 있음. 3마리 비용 ⭐7.</td></tr><tr><td>Lv.4</td><td>양측 합산 종별 누적 최대 3마리. 한 번에 1/2/3마리 비용 ⭐4/⭐7/⭐10.</td><td>생존 무리 중 보충 가능, 전멸 후 재소환 불가. 3마리는 특별 자원 조건 필요.</td></tr><tr><td>Lv.5</td><td>플레이어별 종당 경기당 1마리.</td><td>소환 기회 재생성 없음.</td></tr><tr><td>Lv.6~8</td><td>양측 합산 종당 경기당 1마리. Lv.8 단일 비용 ⭐7.</td><td>사망해도 같은 종 재소환 불가.</td></tr><tr><td>Lv.9</td><td>일반 직접 소환 잠금.</td><td>지정 융합식으로만 생성. 대군체 슬라임은 기존 융합 전용.</td></tr></tbody></table></div>`);
        replaceChapter('rb-swarms',`<h4>무리와 동시 공격</h4><p>같은 종·레벨·소유자의 몬스터만 일반 무리로 합칠 수 있습니다. 개체별 HP는 각각 유지되며, 공격 행동에서 조건을 만족하는 생존 개체들이 개별 공격을 수행합니다.</p><ul><li>Lv.1: 일반 필드 상한 5마리, 녹슨창 해골병 특례 6마리.</li><li>Lv.2: 필드 상한 4마리.</li><li>Lv.3~4: 필드 무리 상한 3마리. Lv.3는 1회 최대 3마리, Lv.4도 일반적으로 3마리 필드 무리를 만들 수 있지만 3마리 동시 소환은 ⭐10과 별도 자원 조건이 필요합니다.</li><li>Lv.4는 양측 합산 종별 경기 누적 3마리, 동종 생존 중에만 보충하고 전멸 후에는 재소환할 수 없습니다.</li></ul><h4>Lv.9 공통 융합식</h4><p>일반 직접 소환은 잠겨 있습니다. 동일 소유자의 지정 Lv.8+Lv.6 재료 한 쌍을 같은 칸에 합치면 1턴 준비 후 해당 소유자의 다음 턴 시작 때 75% 확률로 결과가 생성됩니다. 실패하면 각 재료가 최대 HP의 50%(올림) 피해를 받고, HP 0 이하는 파괴됩니다.</p><p>• 아르케니아 거울술사 + 드워프 룬방패병 → 차원문 거신</p><p>• 불사조 서약기사 + 아르케니아 폭풍술사 → 태고불꽃의 지배자</p><p>• 검은갑주 집행자 + 깃발엄니 오크족장 → 심연의 대군주</p><p>재앙날개 와이번은 이 공통식에서 제외하고 별도 소환 규칙용으로 예약했습니다. 대군체 슬라임의 기존 재료 및 융합 규칙은 변경하지 않았습니다.</p>`);
        const footer=content.parentElement?.querySelector('.rb-version');if(footer)footer.textContent='플레이 룰북 · ver. 1.10.67 · 현행 비용·융합 규칙';
        content.querySelector('#v11067-rulebook-addendum')?.remove();content.insertAdjacentHTML('beforeend',`<section id="v11067-rulebook-addendum"><hr><h3 style="color:#38bdf8">v1.10.67 · Lv.4 3마리 소환 및 Lv.9 융합</h3><p><b>Lv.4 비용:</b> 1마리 ⭐4, 2마리 ⭐7, 3마리 ⭐10. 3마리 소환은 일반 생명력 8/8, 본진 피격 보상 2/2, 개척력 5개, Lv.4 충전량 3개체를 모두 요구하며 정식 전개도만 쓸 수 있습니다. 본진 보상은 본진이 피격되어 얻는 별도 자원입니다. 양측 합산 종별 누적 한도 3개체와 전멸 후 재소환 불가 규칙은 유지됩니다.</p><p><b>Lv.3 현재 규칙:</b> 한 번에 최대 3마리, 플레이어별 필드 동시 운용 한도도 3마리입니다. 이 버전에서는 다른 일반 소환 비용을 ⭐7 이하로 맞추기 위해 Lv.3 3마리 비용을 ⭐8에서 ⭐7로 조정했습니다. 4마리 동시 소환은 불가능합니다.</p><p><b>일반 비용 상한:</b> Lv.8 단일 소환 비용도 ⭐8에서 ⭐7로 조정했습니다. Lv.4 3마리의 ⭐10만 특별 조건부 예외이며, Lv.9는 일반 직접 소환이 잠겨 있어 비용을 지불하는 일반 소환 대상이 아닙니다.</p><p><b>Lv.9 공통 융합:</b> 일반 직접 소환은 잠금입니다. 지정된 Lv.8 + Lv.6 재료를 같은 소유자의 한 칸에 합치면 1턴 준비에 들어가며, 해당 소유자의 다음 턴 시작 때 75% 확률로 완성됩니다. 성공하면 두 재료를 결과 몬스터로 대체합니다. 실패하면 재료 둘 모두 각자 최대 HP의 50%(소수점은 올림) 피해를 받고, HP 0 이하는 파괴됩니다. 살아남은 재료는 융합 전 위치가 비어 있으면 돌아갑니다.</p><p>• 아르케니아 거울술사 + 드워프 룬방패병 → 차원문 거신(🌀, 차원 방벽).</p><p>• 불사조 서약기사 + 아르케니아 폭풍술사 → 태고불꽃의 지배자.</p><p>• 검은갑주 집행자 + 깃발엄니 오크족장 → 심연의 대군주.</p><p><b>재앙날개 와이번:</b> 위의 공통 Lv.8+Lv.6 조합식에서 제외하고 별도 소환 규칙을 위해 예약했습니다. 별도 조건이 정해질 때까지 일반 직접 소환은 잠금입니다. 대군체 슬라임은 기존 슬라임 재료 융합 규칙을 유지합니다.</p><p><b>차원문 거신:</b> 기존 지옥불 용군주을 전혀 다른 차원 수호 콘셉트로 교체했습니다. HP 12 / ATK 9 / DEF 1 / MOV 2 / RNG 1. 적 몬스터의 직접 공격으로 처음 받는 HP 피해 1회에 피해 2를 줄입니다(최소 0). 본진 공격과 상태/지속 피해는 방벽 대상이 아닙니다.</p></section>`);}
    }catch(_){}return out;};
    window.openRulebook=openFix; try{openRulebook=openFix;}catch(_){}
  }
  const changelog=document.getElementById('changelog-box');
  if(changelog&&!document.getElementById('v11067-changelog-entry')){
    const item=document.createElement('div');item.id='v11067-changelog-entry';item.style.cssText='padding:8px 0 12px;border-bottom:1px solid #334155';
    item.innerHTML='<b>ver. 1.10.67 · Lv.4 3마리 특수 소환 및 Lv.9 융합식</b><br>• Lv.4 3마리 소환 비용 ⭐10과 엄격한 자원 조건(일반 생명력 8 + 본진 보상 2 + 개척력 5 + 충전량 3)을 추가했습니다. 정식 전개도만 허용합니다. 다른 일반 비용은 ⭐7 이하로 맞추기 위해 Lv.3 3마리·Lv.8 단일 비용을 ⭐7로 조정했습니다.<br>• Lv.9 일반 직접 소환은 계속 잠그고 세 가지 Lv.8+Lv.6 융합식을 추가했습니다. 준비 1턴, 성공률 75%, 실패 시 각 재료 최대 HP 50% 피해 규칙을 적용합니다.<br>• 재앙날개 와이번은 별도 소환 조건 예정으로 공통 융합식에서 제외했습니다. 지옥불 용군주은 차원문 거신으로 이름·역할·능력치를 변경했습니다.';
    changelog.insertBefore(item,changelog.firstChild);
  }
  document.title='브린홀트의 유희 · v1.10.67 · Lv.4 3마리 및 Lv.9 융합';
  const ver=document.querySelector('.version');if(ver)ver.textContent='ver. 1.10.67 · Lv.4 3마리 및 Lv.9 융합';
  const h=document.querySelector('h1');if(h)h.innerHTML=h.innerHTML.replace(/1\.10\.\d+/g,'1.10.67');
  try{if(typeof updateSummonCountOptions==='function')updateSummonCountOptions();}catch(_){}
  try{if(typeof updateSummonCostPreview==='function')updateSummonCostPreview();}catch(_){}
  window.__v11067Audit={version:'1.10.67',loaded:true,lv4Costs:{one:4,two:7,three:10},ordinaryCostCeiling:7,lv3TripleCost:7,lv8SingleCost:7,lv4TripleRequires:{normalLife:8,baseRewardLife:2,earth:5,capacity:3,method:'net'},lv3MaximumChanged:false,lv3TripleCostChanged:true,lv9Recipes:recipes,calamityWyvernReserved:true,kingSlimeRuleChanged:false};
})();
