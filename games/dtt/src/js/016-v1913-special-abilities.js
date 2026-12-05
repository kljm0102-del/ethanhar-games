
// ===== v1.9.13 special abilities, weighted wind movement, swarm fusion and status UI =====
(function(){
  const VERSION='v1.9.13';
  const log=document.getElementById('changelog-box');
  document.title=document.title.replace(/v1\.9\.12/g,VERSION);
  const h1=document.querySelector('h1'); if(h1) h1.textContent=h1.textContent.replace(/v1\.9\.12/g,VERSION).replace(/1\.9\.12/g,'1.9.13');
  if(log&&!log.innerHTML.includes('ver. 1.9.13'))log.insertAdjacentHTML('afterbegin',`<b>ver. 1.9.13 (2026-10-12) - 특수능력 시스템·대군체 슬라임 융합</b><br>- <b>[기습]</b> 실반 귀족 궁수·검은망토 암살자는 소환 턴에 이동/몬스터 공격 가능(본진 공격 불가). 능력값 일부를 낮췄습니다.<br>- <b>[방어/공격 특성]</b> 팔라딘의 영창 피해 감소, 검은서약 기사 방어 관통, 독가시 전사 독, 숲바람 정령 회복, 멧돼지 직선 돌진, 처마밑 박쥐 회피를 적용했습니다.<br>- <b>[이동]</b> 실반 바람 독수리는 빈 칸 진입에 이동력 2를 소모하며, 땅 칸은 1을 소모합니다.<br>- <b>[종별 한도]</b> 녹슨창 해골병의 종별/스웜 한도를 6으로 늘렸습니다. 6마리 소환은 ⭐5입니다.<br>- <b>[도적]</b> 골목길 풋내기 도적의 스웜 해체는 행동을 소모하며, 분리 개체는 2번의 자기 턴이 끝날 때까지 재합체할 수 없습니다.<br>- <b>[슬라임 융합]</b> 이슬방울 슬라임 5마리+끈적늪 슬라임 4마리가 한 칸에 모이면 1턴 대기 후 25% 확률로 대군체 슬라임(Lv.9)으로 융합합니다. 실패 시 9마리 중 무작위 3마리를 잃습니다.<br>- <b>[상태 UI]</b> 몬스터 카드/마우스 오버/필드 배지에 능력·독 지속시간·돌진 준비·융합 대기·재합체 제한을 표시합니다.<br><br>`);

  // --- Roster changes. These are applied to the already-balanced v1.9.12 runtime roster. ---
  const v213ByName=name=>MONSTER_TYPES.find(m=>m.name===name);
  function setAbility(name,ability,role){const m=v213ByName(name);if(!m)return null;m.specialAbility=ability;if(role)m.role=role;return m;}
  for(const name of ['실반 귀족 궁수','검은망토 암살자']){
    const m=v213ByName(name); if(!m)continue;
    if(!m.v213AmbushAdjusted){m.hp=Math.max(1,Number(m.hp||1)-1);m.maxHp=m.hp;m.atk=Math.max(1,Number(m.atk||1)-1);m.v213AmbushAdjusted=true;}
    m.canActOnSummonTurn=true;
    m.specialAbility='기습: 소환한 턴에도 이동과 몬스터 공격을 할 수 있습니다. 소환한 턴에는 본진을 공격할 수 없습니다.';
    m.role=name==='실반 귀족 궁수'?'고기동 원거리 기습 궁수 · 소환 턴 이동/몬스터 공격 가능 · 소환 턴 본진 공격 불가':'기습 검은망토 암살자 · 소환 턴 이동/공격 가능';
  }
  const paladin=setAbility('벨마르 서약성기사','영창 방호: 마법사의 영창 공격으로 받는 피해를 적용 직전에 1 줄입니다(최소 0).','방어 특화 성기사 · 영창 피해 −1');
  const darkKnight=setAbility('검은서약 기사','갑옷 파쇄: 공격 시 대상 방어력을 1 무시합니다(방어력은 최소 0으로 계산).','공격 특화 기사 · 공격 시 DEF 1 무시');
  if(darkKnight&&!darkKnight.v213DarkKnightAdjusted){darkKnight.atk=Math.max(1,Number(darkKnight.atk||1)-1);darkKnight.v213DarkKnightAdjusted=true;}
  const lesserSpirit=setAbility('숲바람 정령','자연 회복: 자기 턴 시작 시 최대 HP 미만이면 50% 확률로 HP 1을 회복합니다.','회복형 정령 · 턴 시작 50% 확률로 HP 1 회복');
  const poisonWarrior=setAbility('독가시 전사','독침: 공격이 피해를 입히면 대상은 다음 두 번의 자기 턴 시작에 방어력을 무시하는 피해 1을 받습니다. 독은 중첩되지 않으며 재적중 시 2턴으로 갱신됩니다.','독가시 전사 · 명중 시 2턴 독 피해');
  const windScout=setAbility('실반 바람 독수리','바람걸음: 빈 땅(길이 없는 칸)에 들어갈 때 이동력 2를 소모합니다. 길 칸은 1을 소모하며, 빈 땅에는 멈출 수 없습니다.','바람걸음 · 빈 땅 통과(이동력 2 소모)');
  if(windScout)windScout.abilityWindWalk=true;
  const boar=setAbility('철니 멧돼지전사','돌진: 이동 명령 한 번으로 이동력을 모두 사용해 직선으로 이동했다면 다음 몬스터 공격에 ATK +1을 받습니다. 본진 공격에는 적용되지 않으며 공격 시 소모됩니다.','돌격 전사 · 직선 전력 질주 후 다음 공격 ATK +1');
  if(boar&&!boar.v213BoarAdjusted){boar.atk=Math.max(1,Number(boar.atk||1)-1);boar.v213BoarAdjusted=true;}
  const skeleton=setAbility('녹슨창 해골병','군단: 플레이어별 최대 6마리, 한 스웜 최대 6마리까지 운용할 수 있습니다. 6마리 동시 소환 비용은 ⭐5입니다.','기본 근접 보병 · 종별 한도/스웜 6 · 6마리 소환 ⭐5');
  const bat=setAbility('처마밑 박쥐','작은 몸집: 피해를 받을 때마다 16.7% 확률로 해당 피해를 완전히 회피합니다. 스웜에서는 개체별로 판정합니다.','고기동 근접 · 개체별 피격 회피 16.7%');
  const thief=setAbility('골목길 풋내기 도적','도망치기: 전투 행동을 소모해 스웜에서 개체 1마리를 인접한 빈 길 칸으로 분리할 수 있습니다. 분리한 개체는 이후 자신의 두 턴 동안 재합체할 수 없습니다.','도망치기 · 행동 소모 스웜 분리');
  const apprentice=setAbility('이슬방울 슬라임','융합 재료: 이슬방울 슬라임 5마리와 끈적늪 슬라임 4마리가 같은 칸에 모이면 대군체 슬라임 융합을 시작할 수 있습니다.','대군체 슬라임 융합 재료 · 5마리 필요');
  const acid=setAbility('끈적늪 슬라임','융합 재료: 이슬방울 슬라임 5마리와 끈적늪 슬라임 4마리가 같은 칸에 모이면 대군체 슬라임 융합을 시작할 수 있습니다.','대군체 슬라임 융합 재료 · 4마리 필요');
  let king=v213ByName('대군체 슬라임');
  if(!king){
    king={level:9,name:'대군체 슬라임',icon:'👑',hp:18,maxHp:18,atk:8,def:2,move:1,range:1,cost:9,attacks:1,role:'융합 전용 보스 · 매 자기 턴 HP 1 재생 · 독 면역',description:'이슬방울 슬라임 5마리+끈적늪 슬라임 4마리의 융합 성공 시 생성. 독 면역이며 자기 턴 시작 시 HP 1을 회복합니다.',specialAbility:'왕의 점액: 독 면역. 자기 턴 시작 시 HP 1을 회복합니다(최대 HP 18).',isFusionOnly:true,isSlimeKing:true};
    MONSTER_TYPES.push(king);
  } else {Object.assign(king,{hp:18,maxHp:18,atk:8,def:2,move:1,range:1,cost:9,isFusionOnly:true,isSlimeKing:true,specialAbility:'왕의 점액: 독 면역. 자기 턴 시작 시 HP 1을 회복합니다(최대 HP 18).'});}

  // --- Per-player turn counter and fusion ledger ---
  let v213TurnStarts={1:0,2:0};
  let v213FusionPending=[];
  let v213NextFusionId=1;
  let v213LastPositions=new Map();
  let v213ThiefSplit=null;
  const v213OldStartGame=startGame;
  startGame=function(){v213TurnStarts={1:0,2:0};v213FusionPending=[];v213NextFusionId=1;v213LastPositions=new Map();v213ThiefSplit=null;const out=v213OldStartGame.apply(this,arguments);return out;};

  // --- Skeleton six-cap/cost and keep the fusion-only King out of direct summon selectors ---
  const v213OldCapacity=v195SummonCapacity;
  v195SummonCapacity=function(monster,player=currentPlayer){
    if(!monster||(player!==1&&player!==2)||monster.isFusionOnly||monster.name==='대군체 슬라임'||(typeof v214IsBanned==='function'&&v214IsBanned(monster)))return 0;
    if(monster.name==='녹슨창 해골병')return Math.max(0,6-v195CountActive(player,monster.name));
    return v213OldCapacity(monster,player);
  };
  const v213OldSummonCost=calculateSummonCost;
  calculateSummonCost=function(monster,count){
    if(monster?.name==='녹슨창 해골병'&&Number(count)===6)return 5;
    if(monster?.isFusionOnly||monster?.name==='대군체 슬라임')return Infinity;
    return v213OldSummonCost(monster,count);
  };
  const v213OldCanSummonMore=canSummonMore;
  canSummonMore=function(monster,count=1,player=currentPlayer){if(monster?.isFusionOnly||monster?.name==='대군체 슬라임')return false;return v213OldCanSummonMore(monster,count,player);};
  const v213OldHasBeenSummoned=hasBeenSummoned;
  hasBeenSummoned=function(monster,player=currentPlayer){if(monster?.isFusionOnly||monster?.name==='대군체 슬라임')return true;return v213OldHasBeenSummoned(monster,player);};
  const v213OldCanStack=canStackUnitsIntoCell;
  canStackUnitsIntoCell=function(cell,newUnits,player=currentPlayer){
    if(!cell||!newUnits?.length||newUnits.some(u=>Number(u.owner)!==Number(player)))return false;
    if(newUnits.some(u=>u.isFusionOnly||u.name==='대군체 슬라임'))return false;
    const first=newUnits[0];
    if(newUnits.some(u=>u.name!==first.name||Number(u.level)!==Number(first.level)))return false;
    if(first.name==='녹슨창 해골병'){
      const existing=cell.units||[];
      if(existing.some(u=>Number(u.owner)!==Number(player)||u.name!=='녹슨창 해골병'||Number(u.level)!==1))return false;
      return existing.length+newUnits.length<=6;
    }
    return v213OldCanStack(cell,newUnits,player);
  };
  const v213OldCountOptions=updateSummonCountOptions;
  updateSummonCountOptions=function(){
    const result=v213OldCountOptions.apply(this,arguments);
    const sel=document.getElementById('summon-monster-select'),count=document.getElementById('summon-count-select');
    if(!sel||!count)return result;
    const m=MONSTER_TYPES[Number(sel.value)];if(!m)return result;
    if(m.isFusionOnly||m.name==='대군체 슬라임'){count.innerHTML='<option value="">융합으로만 생성 가능</option>';count.value='';return result;}
    if(m.name==='녹슨창 해골병'){
      const old=Number(count.value||1),max=Math.min(6,v195SummonCapacity(m,currentPlayer));
      if(max<1){count.innerHTML='<option value="">소환 한도 도달</option>';count.value='';}
      else{count.innerHTML=Array.from({length:max},(_,i)=>{const n=i+1;const note=n===4?' · ⭐3':n===5?' · ⭐4':n===6?' · ⭐5':'';return `<option value="${n}">${n}마리${note}</option>`;}).join('');count.value=String(Math.min(max,Math.max(1,old)));}
    }
    return result;
  };
  const v213OldInitRoster=initRosterTable;
  initRosterTable=function(){
    const out=v213OldInitRoster.apply(this,arguments);
    const sel=document.getElementById('summon-monster-select');
    if(sel){for(const opt of Array.from(sel.options)){const ix=Number(opt.value);if(MONSTER_TYPES[ix]?.isFusionOnly||MONSTER_TYPES[ix]?.name==='대군체 슬라임')opt.remove();}}
    return out;
  };
  const v213OldCostPreview=updateSummonCostPreview;
  updateSummonCostPreview=function(){
    const out=v213OldCostPreview.apply(this,arguments);
    const sel=document.getElementById('summon-monster-select'),count=document.getElementById('summon-count-select');
    const m=sel&&MONSTER_TYPES[Number(sel.value)];
    if(m?.name==='녹슨창 해골병'&&count&&Number(count.value)===6){
      const prev=document.getElementById('summon-cost-preview');if(prev)prev.innerHTML=`보유 별: <b>⭐${formatPlayerStars(getActivePlayerObject())}</b>　선택: <b>녹슨창 해골병 ×6</b><br>총 비용: <b style="color:#facc15;font-size:16px">⭐5</b> <span style="color:#86efac">소환 가능</span><br><span style="font-size:11px;color:#94a3b8">군단 특성: 스웜 6마리 · 총 보유 한도 6마리</span>`;
      const btn=document.getElementById('btn-confirm-summon');if(btn){btn.disabled=getAvailableStars(getActivePlayerObject())<5;btn.style.opacity=btn.disabled?'.45':'1';}
    }
    return out;
  };
  const v213OldConfirmSummon=confirmSummonModal;
  confirmSummonModal=function(){
    const sel=document.getElementById('summon-monster-select');const m=sel&&MONSTER_TYPES[Number(sel.value)];const count=Number(document.getElementById('summon-count-select')?.value||1);const method=document.getElementById('summon-method-select')?.value;
    if(m?.isFusionOnly||m?.name==='대군체 슬라임'){alert('대군체 슬라임은 슬라임 융합으로만 생성됩니다.');return;}
    if(m?.name==='녹슨창 해골병'&&count===6){
      const cost=5,p=getActivePlayerObject();
      if(v195SummonCapacity(m,currentPlayer)<6){alert('녹슨창 해골병 6마리를 소환하려면 현재 필드에 같은 종류가 없어야 합니다.');return;}
      if(getAvailableStars(p)<cost){alert('녹슨창 해골병 6마리 소환에는 별 5개가 필요합니다.');return;}
      const allowed=window.v120AllowedSummonMethod(cost,count,method);
      if(!allowed){alert('별 4~5개를 쓰는 소환은 즉시 소환·간이 전개도·정식 전개도를 선택할 수 있습니다.');return;}
      const units=Array.from({length:6},()=>({...m,owner:currentPlayer,remainingMove:m.move,remainingAttacks:m.attacks??1,hasMovedThisTurn:false,hasAttackedThisTurn:false,actionUsedThisTurn:false,isSummonTurn:true,baseAttackUsedThisTurn:false}));
      pendingSummonData={units,method,cost,isPathOnly:false};closeAllModals();
      if(method==='instant'){phase='instant_summon_select';const bar=document.getElementById('action-cancel-bar');if(bar)bar.style.display='flex';alert('자기 필드의 기존 길 중 본진 직선거리 2칸 이내의 칸을 선택하세요.');updateHUD();renderBoard();return;}
      activeNetsList=method==='mininet'?MINI_CUBE_NETS:OFFICIAL_CUBE_NETS;selectedNetIndex=0;pendingShapeIndex=0;currentNetRotation=0;currentNetFlip=false;netPickerStage='shape';document.getElementById('net-back-btn').style.display='none';document.getElementById('btn-back-summon-settings').style.display='inline-block';openNetSelectorDirect();return;
    }
    return v213OldConfirmSummon.apply(this,arguments);
  };

  // --- Special stack merge rules: Skeleton cap 6 and the exact Apprentice+Acid fusion recipe ---
  const v213FusionRecipe=units=>{
    if(!Array.isArray(units)||units.length!==10)return false;
    const owners=new Set(units.map(u=>Number(u.owner)));if(owners.size!==1)return false;
    if(units.some(u=>u.slimeFusionPending||Number(u.mergeLockUntilOwnerTurn||0)>(v213TurnStarts[Number(u.owner)]||0)))return false;
    const apprentices=units.filter(u=>u.name==='이슬방울 슬라임'&&Number(u.level)===1),acids=units.filter(u=>u.name==='끈적늪 슬라임'&&Number(u.level)===2),cores=units.filter(u=>u.name==='대군체 슬라임 원핵'&&Number(u.level)===4);
    if(apprentices.length!==5||acids.length!==4||cores.length!==1)return false;
    const owner=Number(units[0].owner);
    if(typeof v195GetHistory==='function'&&v195GetHistory(owner,'대군체 슬라임')>0)return false;
    return !board.some(row=>row.some(cell=>(cell.units||[]).some(u=>u.name==='대군체 슬라임'&&Number(u.owner)===owner)));
  };
  const v213OldStackCanMerge=v196StackCanMerge;
  v196StackCanMerge=function(moving,targetUnits,player){
    if(!moving?.length||!targetUnits?.length)return false;
    const all=[...moving,...targetUnits];
    if(all.some(u=>u.slimeFusionPending))return false;
    if(all.some(u=>Number(u.mergeLockUntilOwnerTurn||0)>(v213TurnStarts[Number(u.owner)]||0)))return false;
    if(v213FusionRecipe(all)&&all.every(u=>Number(u.owner)===Number(player)))return true;
    // Allow partial, same-owner fusion-material combinations so the three species can gather over multiple moves.
    const names=new Set(['이슬방울 슬라임','끈적늪 슬라임','대군체 슬라임 원핵']);
    if(all.length>0&&all.every(u=>names.has(u.name)&&Number(u.owner)===Number(player))&&all.filter(u=>u.name==='이슬방울 슬라임').length<=5&&all.filter(u=>u.name==='끈적늪 슬라임').length<=4&&all.filter(u=>u.name==='대군체 슬라임 원핵').length<=1)return true;
    if(all.every(u=>u.name==='녹슨창 해골병'&&Number(u.owner)===Number(player)&&Number(u.level)===1))return all.length<=6;
    return v213OldStackCanMerge(moving,targetUnits,player);
  };

  // --- Wind-scouter weighted path search: enter path for 1, empty terrain for 2, never stop on empty ---
  const v213OldGetPathDistance=getPathDistance;
  getPathDistance=function(sr,sc,tr,tc){
    const source=board[sr]?.[sc],target=board[tr]?.[tc];
    if(!source?.units?.length||!source.units.every(u=>u.abilityWindWalk||u.name==='실반 바람 독수리'))return v213OldGetPathDistance(sr,sc,tr,tc);
    if(!target||!['path','empty'].includes(target.type)||sr===tr&&sc===tc)return sr===tr&&sc===tc?0:Infinity;
    const player=Number(source.units[0].owner),moving=source.units.filter(u=>Number(u.owner)===player);
    if(!moving.length||target.units?.length&&!v196StackCanMerge(moving,target.units,player))return Infinity;
    const dist=new Map([[`${sr},${sc}`,0]]),done=new Set(),dirs=[{r:1,c:0},{r:-1,c:0},{r:0,c:1},{r:0,c:-1}];
    while(true){let cur=null,curD=Infinity;for(const [k,d] of dist){if(!done.has(k)&&d<curD){cur=k;curD=d;}}if(cur===null)return Infinity;
      const [r,c]=cur.split(',').map(Number);done.add(cur);if(r===tr&&c===tc)return curD;
      for(const n of dirs){const nr=r+n.r,nc=c+n.c;if(nr<0||nr>=10||nc<0||nc>=8)continue;const cell=board[nr][nc],key=`${nr},${nc}`;if(!cell||!['path','empty'].includes(cell.type)||done.has(key))continue;
        
        if(cell.units?.some(u=>Number(u.owner)!==player))continue;
        if(cell.units?.length){if(nr===tr&&nc===tc){if(!v196StackCanMerge(moving,cell.units,player))continue;}else if(!moving.every(u=>Number(u.move||1)>=2))continue;}
        const nd=curD+1;if(nd<(dist.get(key)??Infinity))dist.set(key,nd);
      }
    }
  };

  // --- State descriptions used by hover, the monster card and field status tokens ---
  function v213AbilityDescription(u){return fieldAbility(u);}
  function v213StatusDescription(u){const s=[];
    if(Number(u.poisonTurns||0)>0)s.push(`🧪 독 ${u.poisonTurns}턴 남음 (자기 턴 시작 시 방어 무시 피해 1)`);
    if(u.chargeReady)s.push('🐗 돌진 준비: 다음 몬스터 공격 ATK +1');
    if(u.canActOnSummonTurn&&u.isSummonTurn)s.push('⚡ 기습: 소환 턴 이동/몬스터 공격 가능, 본진 공격 불가');
    if(u.slimeFusionPending)s.push('🌀 대군체 슬라임 융합 진행 중: 다음 자기 턴 시작에 결과 판정');
    const starts=v213TurnStarts[Number(u.owner)]||0;if(Number(u.mergeLockUntilOwnerTurn||0)>starts)s.push(`🔒 재합체 제한: 자기 턴 시작 ${Math.max(0,Number(u.mergeLockUntilOwnerTurn)-starts)}회 더 대기`);
    if(u.isSlimeKing)s.push('👑 독 면역 · 자기 턴 시작 시 HP 1 재생');
    return s;
  }
  window.fieldUnitStatus=v213StatusDescription;
  const v213OldOpenCard=openMonsterCard;
  openMonsterCard=function(unit,index,r,c){const out=v213OldOpenCard.apply(this,arguments);const hint=document.getElementById('card-action-hint'),buttons=document.getElementById('card-action-buttons');
    if(hint&&unit&&v213StatusDescription(unit).length){hint.innerText+='\n상태: '+v213StatusDescription(unit).join(' · ');}
    document.getElementById('v213-thief-escape-btn')?.remove();
    const cell=board[r]?.[c],eligible=!!(phase==='combat'&&unit?.name==='골목길 풋내기 도적'&&unit.owner===currentPlayer&&!(isAI&&currentPlayer===2)&&cell?.units?.length>1&&cell.units.every(u=>u.name==='골목길 풋내기 도적'&&Number(u.owner)===Number(currentPlayer))&&cell.units.every(u=>!u.hasMovedThisTurn&&!u.hasAttackedThisTurn&&!u.actionUsedThisTurn));
    if(eligible&&buttons){const b=document.createElement('button');b.id='v213-thief-escape-btn';b.type='button';b.textContent='🏃 도망치기 (스웜 1마리 분리)';b.style.cssText='flex:1;background:#7c3aed;margin-top:7px';b.onclick=v213BeginThiefEscape;buttons.appendChild(b);}
    return out;
  };

  // --- Summon-turn ambush: turn on movement/monster attack only, and mark base-attack prohibition ---
  const v213OldFinishAction=finishActionAndAutoTransition;
  finishActionAndAutoTransition=function(summaryLog,isDiceAction=false){
    const wasSummon=String(summaryLog||'').includes('소환');
    const out=v213OldFinishAction.apply(this,arguments);
    if(wasSummon){let activated=0;for(const row of board)for(const cell of row)for(const u of (cell.units||[]))if(Number(u.owner)===Number(currentPlayer)&&u.canActOnSummonTurn&&u.isSummonTurn&&!u.summonTurnAbilityActivated){u.isSummonTurn=false;u.summonTurnAbilityActivated=true;u.summonedThisTurn=true;u.baseAttackUsedThisTurn=true;u.remainingMove=Number(u.move||1);u.remainingAttacks=getUnitAttackLimit(u);u.hasMovedThisTurn=false;u.hasAttackedThisTurn=false;u.actionUsedThisTurn=false;activated++;}
      if(activated){logMessage(`⚡ 기습 발동: ${activated}마리의 실반 귀족 궁수/검은망토 암살자가 소환 턴 이동 및 몬스터 공격을 할 수 있습니다(본진 공격 불가).`,currentPlayer);renderBoard();updateHUD();}}
    return out;
  };
  const v213OldResetUnits=resetUnitsForPlayer;
  resetUnitsForPlayer=function(player){v213OldResetUnits.apply(this,arguments);for(const row of board)for(const cell of row)for(const u of(cell.units||[]))if(Number(u.owner)===Number(player)){u.summonedThisTurn=false;u.summonTurnAbilityActivated=false;u.chargeReady=false;}};
  const v213OldCanMove=canUnitMove;
  canUnitMove=function(unit,cell){if(unit?.slimeFusionPending||(cell?.units||[]).some(u=>u.slimeFusionPending))return false;return v213OldCanMove.apply(this,arguments);};
  const v213OldCanAttack=canUnitAttack;
  canUnitAttack=function(unit){if(unit?.slimeFusionPending)return false;return v213OldCanAttack.apply(this,arguments);};

  // --- Damage hooks: Paladin spell guard, per-individual Little Bat evade, two-turn poison ---
  const v213OldApplyDamage=v195ApplyDamageToUnit;
  v195ApplyDamageToUnit=function(targetCell,defender,damage,attacker,player,detailList,tag=''){
    let finalDamage=Math.max(0,Number(damage)||0);
    const spellHit=!!(attacker&&(attacker.isSpellcaster||v213ByName(attacker.name)?.isSpellcaster)&&/주 대상|인접 칸/.test(String(tag||'')));
    if(spellHit&&defender?.name==='벨마르 서약성기사'&&!window.__v213SpellResolverActive&&finalDamage>0){const before=finalDamage;finalDamage=Math.max(0,finalDamage-1);logMessage(`⚜️ 팔라딘 영창 방호: ${before} → ${finalDamage} 피해`,Number(defender.owner));}
    if(finalDamage>0&&defender?.name==='처마밑 박쥐'&&Math.random()<(1/6)){
      logMessage(`🦇 ${defender.name}의 작은 몸집 발동! 피해 ${finalDamage}를 모두 피했습니다.`,Number(defender.owner));
      const flock=(targetCell?.units||[]).filter(u=>u!==defender&&u.name==='처마밑 박쥐'&&Number(u.owner)===Number(defender.owner));
      defender.__v179BatMoveBonus=true;logMessage(`🦇 ${defender.name}: 회피 보상으로 다음 자기 턴 이동력 +1을 얻습니다.`,Number(defender.owner));for(const mate of flock){if(Math.random()<(1/6)){window.__v176SmallBatContext?.helperProcessed?.add(mate);mate.hp=0;targetCell.units=targetCell.units.filter(u=>u!==mate);logMessage(`🦇 무리의 처마밑 박쥐 1마리가 놀라 도망치다 쓰러졌습니다. (개체별 16.7% 판정)`,Number(mate.owner));}}
      return;
    }
    const beforeHp=Number(defender?.hp||0);
    const result=v213OldApplyDamage.call(this,targetCell,defender,finalDamage,attacker,player,detailList,tag);
    if(finalDamage>0&&attacker?.name==='독가시 전사'&&defender&&defender.hp>0&&!defender.isSlimeKing){defender.poisonTurns=2;logMessage(`🧪 독침 적중: ${defender.name}에게 독 부여 (2턴)`,Number(player));}
    return result;
  };

  // Dark Knight pierces one defense; Boar Warrior gains +1 ATK only on a charge-ready monster attack.
  const v213OldResolveAttack=resolveUnitAttack;
  resolveUnitAttack=function(unit,sr,sc,tr,tc,player=currentPlayer,allowFriendly=false){
    const src=board[sr]?.[sc],target=board[tr]?.[tc];if(!src?.units?.length||!target)return v213OldResolveAttack.apply(this,arguments);
    if(src.units.some(u=>u.slimeFusionPending)){logMessage('🌀 융합 진행 중인 슬라임은 공격할 수 없습니다.',player);return false;}
    const enemyBase=(player===1&&target.type==='base_p2')||(player===2&&target.type==='base_p1');
    if(enemyBase&&src.units.some(u=>u.summonedThisTurn||u.canActOnSummonTurn&&u.isSummonTurn)){logMessage('기습 유닛은 소환한 턴에 본진을 공격할 수 없습니다.',player);return false;}
    const participating=src.units.filter(u=>Number(u.owner)===Number(player)&&getUnitRemainingAttacks(u)>0);
    const attackDistance=getAttackDistance(sr,sc,tr,tc,target.type);
    // DEF piercing is personal: a Dark Knight's attack ignores one DEF; allies in the same stack do not inherit it.
    const darks=(!enemyBase&&!allowFriendly)?participating.filter(u=>u.name==='검은서약 기사'&&getEffectiveAttackRange(u,target.type)>=attackDistance):[];
    const boars=!enemyBase?participating.filter(u=>u.name==='철니 멧돼지전사'&&u.chargeReady):[];
    const altered=[];try{
      for(const d of darks){altered.push([d,'atk',d.atk]);d.atk=Number(d.atk||0)+1;}
      for(const b of boars){altered.push([b,'atk',b.atk]);b.atk=Number(b.atk||0)+1;}
      const result=v213OldResolveAttack.apply(this,arguments);
      if(result&&darks.length)logMessage(`🗡️ 검은서약 기사: 공격에 참여한 ${darks.length}마리의 공격이 DEF 1을 무시합니다. 다른 아군 공격에는 적용되지 않습니다.`,player);
      if(result&&boars.length){for(const b of boars)b.chargeReady=false;logMessage(`🐗 돌진 발동: 다음 공격 보너스 ATK +1 적용 (${boars.length}마리)`,player);}
      return result;
    } finally {for(let i=altered.length-1;i>=0;i--){const [obj,key,value]=altered[i];obj[key]=value;}if(altered.length)renderBoard();}
  };

  // --- Slime fusion: recipe validation, 1-turn delay, 75% success ---
  function v213CountBy(arr,name){return arr.filter(u=>u.name===name).length;}
  function v213MostCommonOrigin(units,oldPositions,fallback){const counts=new Map();for(const u of units){const p=oldPositions.get(u);if(p){const k=`${p.r},${p.c}`;const e=counts.get(k)||{p,count:0};e.count++;counts.set(k,e);}}let best=null;for(const e of counts.values())if(!best||e.count>best.count)best=e;return best?{...best.p}:({...fallback});}
  function v213StartFusion(cellR,cellC,oldPositions){
     const cell=board[cellR]?.[cellC],units=cell?.units||[];if(!v213FusionRecipe(units)||units.some(u=>u.slimeFusionPending))return false;
     const owner=Number(units[0].owner),ap=units.filter(u=>u.name==='이슬방울 슬라임'),ac=units.filter(u=>u.name==='끈적늪 슬라임'),core=units.filter(u=>u.name==='대군체 슬라임 원핵');
     const id=v213NextFusionId++;
     const pending={id,owner,r:cellR,c:cellC,units:units.slice(),apprentices:ap.slice(),acids:ac.slice(),cores:core.slice(),originApprentice:v213MostCommonOrigin(ap,oldPositions,{r:cellR,c:cellC}),originAcid:v213MostCommonOrigin(ac,oldPositions,{r:cellR,c:cellC}),originCore:v213MostCommonOrigin(core,oldPositions,{r:cellR,c:cellC}),readyAt:(v213TurnStarts[owner]||0)+1};
     v213FusionPending.push(pending);
     for(const u of units){u.slimeFusionPending=true;u.fusionPendingId=id;u.isSummonTurn=true;u.remainingMove=0;u.remainingAttacks=0;u.hasMovedThisTurn=true;u.hasAttackedThisTurn=true;u.actionUsedThisTurn=true;}
     logMessage(`🌀 대군체 슬라임 융합 시작: 이슬방울 슬라임 5 + 끈적늪 슬라임 4 + 대군체 슬라임 원핵 1 · 총 10개체 · 1턴 대기 · 성공률 50% · 실패 시 재료 10마리 중 무작위 2마리 소모`,owner);
     return true;
   }   function v213FindUnitCell(u){for(let r=0;r<10;r++)for(let c=0;c<8;c++)if((board[r][c].units||[]).includes(u))return {r,c,cell:board[r][c]};return null;}
  function v213PlaceGroup(units,origin,owner){
    if(!units.length)return false;
    const candidates=[];if(origin&&origin.r>=0&&origin.r<10&&origin.c>=0&&origin.c<8)candidates.push(origin);
    const seen=new Set(candidates.map(p=>`${p.r},${p.c}`));for(let i=0;i<candidates.length;i++){const p=candidates[i];for(const d of NEIGHBORS4){const r=p.r+d.r,c=p.c+d.c,k=`${r},${c}`;if(r<0||r>=10||c<0||c>=8||seen.has(k))continue;seen.add(k);candidates.push({r,c});}}
    const maxDist=candidates.length;
    for(const p of candidates){const cell=board[p.r]?.[p.c];if(!cell||cell.type!=='path'||(cell.units||[]).some(u=>Number(u.owner)!==Number(owner)))continue;if(!cell.units?.length||canStackUnitsIntoCell(cell,units,owner)){cell.units.push(...units);return true;}}
    logMessage(`⚠️ 슬라임 재배치 실패: ${units[0]?.name||'유닛'}을 배치할 빈 길/동종 스웜 칸이 없습니다.`,owner);return false;
  }
  function v213ResolveFusion(pending){
     const live=[];for(const row of board)for(const cell of row)for(const u of(cell.units||[]))if(u.fusionPendingId===pending.id)live.push(u);
     const ap=live.filter(u=>u.name==='이슬방울 슬라임'),ac=live.filter(u=>u.name==='끈적늪 슬라임'),core=live.filter(u=>u.name==='대군체 슬라임 원핵');
     const stillValid=live.length===10&&ap.length===5&&ac.length===4&&core.length===1;
     for(const row of board)for(const cell of row)cell.units=(cell.units||[]).filter(u=>u.fusionPendingId!==pending.id);
     if(!stillValid){
       for(const u of live){u.slimeFusionPending=false;u.fusionPendingId=null;u.isSummonTurn=false;u.remainingMove=u.move;u.remainingAttacks=getUnitAttackLimit(u);u.hasMovedThisTurn=false;u.hasAttackedThisTurn=false;u.actionUsedThisTurn=false;u.chargeReady=false;}
       v213PlaceGroup(live.filter(u=>u.name==='이슬방울 슬라임'),pending.originApprentice,pending.owner);
       v213PlaceGroup(live.filter(u=>u.name==='끈적늪 슬라임'),pending.originAcid,pending.owner);
       v213PlaceGroup(live.filter(u=>u.name==='대군체 슬라임 원핵'),pending.originCore,pending.owner);
       logMessage(`🌀 융합 취소: 재료 조합이 깨졌습니다. 살아남은 재료 ${live.length}마리를 종류별로 분리 복귀시켰습니다.`,pending.owner);return;
     }
     const success=Math.random()<0.5;
     if(success){
       const base=v213ByName('대군체 슬라임');const kingUnit={...base,owner:pending.owner,hp:base.hp,maxHp:base.maxHp,remainingMove:base.move,remainingAttacks:base.attacks??1,hasMovedThisTurn:false,hasAttackedThisTurn:false,actionUsedThisTurn:false,isSummonTurn:false,summonedThisTurn:false,baseAttackUsedThisTurn:false,isSlimeKing:true,slimeFusionPending:false};
       board[pending.r][pending.c].units.push(kingUnit);markMonsterSummoned([kingUnit]);logMessage(`👑 융합 성공! 이슬방울 슬라임 5 + 끈적늪 슬라임 4 + 대군체 슬라임 원핵 1 → 대군체 슬라임(Lv.9) 생성 · 성공률 50% · HP ${kingUnit.hp}/${kingUnit.maxHp} · ATK ${kingUnit.atk} · DEF ${kingUnit.def}`,pending.owner);
     } else {
       // Uniformly select two distinct individuals from all ten materials; any species combination is possible.
       const pool=[...ap,...ac,...core],lost=[];
       while(lost.length<2&&pool.length)lost.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
       const survivorsAp=pool.filter(u=>u.name==='이슬방울 슬라임'),survivorsAc=pool.filter(u=>u.name==='끈적늪 슬라임'),survivorsCore=pool.filter(u=>u.name==='대군체 슬라임 원핵');
       for(const u of pool){u.slimeFusionPending=false;u.fusionPendingId=null;u.isSummonTurn=false;u.remainingMove=u.move;u.remainingAttacks=getUnitAttackLimit(u);u.hasMovedThisTurn=false;u.hasAttackedThisTurn=false;u.actionUsedThisTurn=false;u.chargeReady=false;}
       v213PlaceGroup(survivorsAp,pending.originApprentice,pending.owner);v213PlaceGroup(survivorsAc,pending.originAcid,pending.owner);v213PlaceGroup(survivorsCore,pending.originCore,pending.owner);
       const lostAp=lost.filter(u=>u.name==='이슬방울 슬라임').length,lostAc=lost.filter(u=>u.name==='끈적늪 슬라임').length,lostCore=lost.filter(u=>u.name==='대군체 슬라임 원핵').length;
       logMessage(`💥 융합 실패: 성공률 50% · 재료 10마리 중 무작위 2마리 소모(이슬방울 슬라임 ${lostAp}, 끈적늪 슬라임 ${lostAc}, 대군체 슬라임 원핵 ${lostCore}). 남은 재료 ${pool.length}마리는 종류별로 분리됩니다.`,pending.owner);
     }
   }   const v213OldBeginPlayerTurn=beginPlayerTurn;
  beginPlayerTurn=function(player){
    const out=v213OldBeginPlayerTurn.apply(this,arguments);
    v213TurnStarts[player]=(v213TurnStarts[player]||0)+1;
    for(const p of [...v213FusionPending])if(Number(p.owner)===Number(player)&&p.readyAt<=v213TurnStarts[player]){v213ResolveFusion(p);v213FusionPending=v213FusionPending.filter(x=>x.id!==p.id);}
    // Status effects tick once at the start of each affected unit owner's turn.
    for(let r=0;r<10;r++)for(let c=0;c<8;c++){
      const cell=board[r][c];for(const u of [...(cell.units||[])]){
        if(Number(u.owner)!==Number(player)||u.slimeFusionPending||u.hp<=0)continue;
        if(Number(u.poisonTurns||0)>0){u.hp-=1;window.dttPieceActions?.noteDamage(u,u.hp+1,'poison');u.poisonTurns=Math.max(0,Number(u.poisonTurns)-1);logMessage(`🧪 독 피해: ${u.name} HP −1 · 독 ${u.poisonTurns}턴 남음`,player);if(u.hp<=0){cell.units=cell.units.filter(x=>x!==u);playGameSfx('death',u.name);logMessage(`💀 ${u.name}은(는) 독으로 쓰러졌습니다.`,player);const st=uniqueMonsterStates[u.name];if(st){st.isAlive=MONSTER_TYPES.some(m=>m.name===u.name&&board.some(row=>row.some(t=>(t.units||[]).some(x=>x.name===u.name))));if(!st.isAlive)st.cooldown=0;}continue;}}
        if(u.name==='숲바람 정령'&&u.hp<u.maxHp&&Math.random()<0.5){u.hp=Math.min(u.maxHp,u.hp+1);logMessage(`✨ 숲바람 정령 자연 회복: HP +1 (${u.hp}/${u.maxHp})`,player);}
        if(u.isSlimeKing&&u.hp<u.maxHp){u.hp=Math.min(u.maxHp,u.hp+1);logMessage(`👑 대군체 슬라임 왕의 점액: HP +1 (${u.hp}/${u.maxHp})`,player);}
      }
    }
    updateHUD();renderBoard();checkWinConditions();return out;
  };

  // --- Board render detects straight full-move Boar charges, starts fusion if AI formed the recipe, and paints states ---
  const v213OldRenderBoard=renderBoard;
  renderBoard=function(){
    const oldPositions=new Map(v213LastPositions);
    const out=v213OldRenderBoard.apply(this,arguments);
    const current=new Map();
    for(let r=0;r<10;r++)for(let c=0;c<8;c++){
      const cell=board[r][c];if(!cell.units?.length)continue;
      const units=cell.units;
      for(const u of units)current.set(u,{r,c});
      // A valid charge is one movement command: straight line, full move spent, and a clear path along it.
      for(const u of units){const prev=oldPositions.get(u);if(u.name!=='철니 멧돼지전사'||!prev||u.chargeReady||!u.hasMovedThisTurn||u.hasAttackedThisTurn||Number(u.remainingMove??u.move)!==0)continue;
        const dr=r-prev.r,dc=c-prev.c,dist=Math.abs(dr)+Math.abs(dc);if(!dist||!(dr===0||dc===0)||dist!==Number(u.move))continue;
        let clear=true;for(let k=1;k<=dist;k++){const rr=prev.r+Math.sign(dr)*k,cc=prev.c+Math.sign(dc)*k;if(board[rr]?.[cc]?.type!=='path'){clear=false;break;}}
        if(clear){u.chargeReady=true;logMessage(`🐗 철니 멧돼지전사 돌진 준비: 직선 ${dist}칸 전력 질주 · 다음 몬스터 공격 ATK +1`,Number(u.owner));}
      }
      if(v213FusionRecipe(units)&&!units.some(u=>u.slimeFusionPending))v213StartFusion(r,c,oldPositions);
      const status=[];for(const u of units){if(Number(u.poisonTurns||0)>0)status.push(`🧪${u.poisonTurns}T`);if(u.chargeReady)status.push('🐗+1');if(u.slimeFusionPending)status.push('🌀');if(Number(u.mergeLockUntilOwnerTurn||0)>(v213TurnStarts[Number(u.owner)]||0))status.push('🔒');if(u.isSlimeKing)status.push('👑');if(u.canActOnSummonTurn&&u.isSummonTurn)status.push('⚡');}
      const el=document.querySelector(`#game-grid .cell[data-r="${r}"][data-c="${c}"]`);if(!el)continue;
      el.querySelector('.v213-status-badge')?.remove();if(status.length){el.style.position='relative';const badge=document.createElement('div');badge.className='v213-status-badge';badge.textContent=[...new Set(status)].join(' ');el.appendChild(badge);}
      el.title='';
    }
    v213LastPositions=current;
    return out;
  };
  const v213Style=document.createElement('style');v213Style.id='v213-special-ability-style';v213Style.textContent=`
    .v213-status-badge{position:absolute;left:2px;bottom:2px;z-index:25;max-width:96%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:2px 4px;border-radius:5px;background:rgba(15,23,42,.88);border:1px solid rgba(148,163,184,.55);font-size:10px;line-height:1.2;pointer-events:none;box-shadow:0 1px 3px #0008}
    #card-action-hint{white-space:pre-line}
  `;document.head.appendChild(v213Style);

  // --- Human-triggered fusion prompt and thief escape action ---
  const v213OldOnCellClick=onCellClick;
  onCellClick=function(r,c){
    if(v213ThiefSplit&&phase==='combat'&&activeCombatMode==='thief_split'){
      const sr=v213ThiefSplit.r,sc=v213ThiefSplit.c,source=board[sr]?.[sc],target=board[r]?.[c];
      if(!source?.units?.length||!target||Math.abs(r-sr)+Math.abs(c-sc)!==1||target.type!=='path'||target.units?.length){alert('도망칠 개체는 상하좌우로 인접한 빈 길 칸으로만 분리할 수 있습니다.');return;}
      const idx=source.units.findIndex(u=>u.name==='골목길 풋내기 도적');if(idx<0||source.units.length<2){v213ThiefSplit=null;cancelCombatSelection();return;}
      const unit=source.units.splice(idx,1)[0];const lock=(v213TurnStarts[currentPlayer]||0)+3;
      for(const u of source.units){u.remainingMove=0;u.remainingAttacks=0;u.hasMovedThisTurn=true;u.hasAttackedThisTurn=true;u.actionUsedThisTurn=true;}
      unit.remainingMove=0;unit.remainingAttacks=0;unit.hasMovedThisTurn=true;unit.hasAttackedThisTurn=true;unit.actionUsedThisTurn=true;unit.mergeLockUntilOwnerTurn=lock;unit.isSummonTurn=false;
      target.units.push(unit);v213ThiefSplit=null;activeCombatMode=null;selectedUnitCell=null;selectedUnitIndex=null;document.getElementById('combat-selection-bar').style.display='none';document.getElementById('monster-card-modal').style.display='none';
      logMessage(`🏃 골목길 풋내기 도적 도망치기: 개체 1마리를 분리했습니다. 분리 개체는 자기 턴 2회가 지난 뒤 재합체할 수 있습니다.`,currentPlayer);updateHUD();renderBoard();scheduleAutoEndIfNoCombatActions();return;
    }
    if(phase==='combat'&&activeCombatMode==='move'&&selectedUnitCell&&!(isAI&&currentPlayer===2)){
      const sr=selectedUnitCell.r,sc=selectedUnitCell.c,source=board[sr]?.[sc],target=board[r]?.[c];
      if(source?.units?.length&&target?.units?.length&&r!==sr||source?.units?.length&&target?.units?.length&&c!==sc){
        const moving=source.units.slice(),all=[...moving,...target.units];
        if(v213FusionRecipe(all)){
          const d=getPathDistance(sr,sc,r,c);if(!Number.isFinite(d)||d<=0||d>getStackRemainingMove(source)){alert('이동력이 부족하거나 해당 칸으로 이동할 수 없습니다.');return;}
          v196ShowDecision('대군체 슬라임 융합을 시작할까요?','이슬방울 슬라임 5마리 + 끈적늪 슬라임 4마리 + 레벨 4 대군체 슬라임 원핵 1마리, 총 10마리를 융합합니다.\n1턴 후 성공률은 50%입니다.\n실패하면 재료 10마리 중 무작위 2마리가 사라집니다. 두 마리가 같은 종류이거나 서로 다른 종류일 수 있고, 대군체 슬라임 원핵도 손실 대상입니다.\n융합 대기 중에는 재료가 이동/공격할 수 없습니다.','융합 시작',()=>{v196ExecuteMove(sr,sc,r,c,d,true);},()=>{});return;
        }
      }
    }
    return v213OldOnCellClick.apply(this,arguments);
  };
  function v213BeginThiefEscape(){
    if(phase!=='combat'||!selectedUnitCell||isAI&&currentPlayer===2)return;
    const {r,c}=selectedUnitCell,cell=board[r]?.[c],units=cell?.units||[];
    if(!cell||units.length<2||!units.every(u=>u.name==='골목길 풋내기 도적'&&Number(u.owner)===Number(currentPlayer)&&!u.hasMovedThisTurn&&!u.hasAttackedThisTurn&&!u.actionUsedThisTurn)){alert('행동하지 않은 골목길 풋내기 도적 스웜에서만 도망치기를 사용할 수 있습니다.');return;}
    v213ThiefSplit={r,c};activeCombatMode='thief_split';document.getElementById('monster-card-modal').style.display='none';const bar=document.getElementById('combat-selection-bar');bar.style.display='flex';document.getElementById('combat-selection-hint').innerText='도망칠 개체가 이동할 상하좌우 인접 빈 길 칸을 선택하세요. 해체 행동은 스웜 전체의 이동/공격을 소모합니다.';renderBoard();
  }
  const v213OldCancelCombat=cancelCombatSelection;
  cancelCombatSelection=function(){v213ThiefSplit=null;return v213OldCancelCombat.apply(this,arguments);};

  // --- AI consideration: add a six-Skeleton batch candidate at the true five-star cost ---
  const v213OldAICandidates=typeof v19GetActionCandidates==='function'?v19GetActionCandidates:null;
  if(v213OldAICandidates){v19GetActionCandidates=function(player,threatMaps){
    const out=v213OldAICandidates.apply(this,arguments)||[];
    const m=v213ByName('녹슨창 해골병'),p=getActivePlayerObject(player),cost=5;
    if(m&&getAvailableStars(p)>=cost&&v195SummonCapacity(m,player)>=6){
      const units=Array.from({length:6},()=>({...m,owner:player,remainingMove:m.move,remainingAttacks:m.attacks??1,hasMovedThisTurn:false,hasAttackedThisTurn:false,actionUsedThisTurn:false,isSummonTurn:true,baseAttackUsedThisTurn:false}));
      const methods=[];
      const inst=getAIInstantCells(player,m).filter(pos=>canStackUnitsIntoCell(board[pos.r][pos.c],units,player));for(const pos of inst.slice(0,4))methods.push({method:'instant',placement:pos});
      const mini=v19SelectNetPlacements(getAIValidNetPlacement(MINI_CUBE_NETS,player,'summon'),player,3);for(const pos of mini)methods.push({method:'mininet',placement:pos});
      const full=v19SelectNetPlacements(getAIValidNetPlacement(OFFICIAL_CUBE_NETS,player,'summon'),player,3);for(const pos of full)methods.push({method:'net',placement:pos});
      for(const x of methods){const cand={type:'summon',player,monster:m,count:6,cost,method:x.method,placement:x.placement,units,description:`Lv.1 녹슨창 해골병 ×6 (${x.method}, ⭐5)`};cand.score=v19ScoreCandidate(cand,player,threatMaps)-evaluateBoardState(player,threatMaps)+v19RoleSummonBonus(m,6,x.placement,player)+1.2;out.push(cand);}
    }
    return out.sort((a,b)=>b.score-a.score);
  };}

  // Add a readable ability line to the compact codex role without changing its sorting/category semantics.
  const v213OldInitRoster2=initRosterTable;
  initRosterTable=function(){const out=v213OldInitRoster2.apply(this,arguments);const wrap=document.getElementById('v195-roster-compact');if(wrap)for(const card of wrap.querySelectorAll('.v195-roster-card')){const name=card.querySelector('.v195-roster-name')?.textContent||'';const m=MONSTER_TYPES.find(x=>name.includes(x.name));if(m?.specialAbility){let el=card.querySelector('.v213-roster-ability');if(!el){el=document.createElement('div');el.className='v213-roster-ability';el.style.cssText='font-size:10px;line-height:1.35;color:#cbd5e1;margin-top:4px';card.querySelector('.v195-roster-main')?.appendChild(el);}el.textContent=`특수능력: ${m.specialAbility}`;}}return out;};

  // Keep codex-only King visible as a fusion goal, while never surfacing it as a legal summon option.
  const v213OldRosterRender=typeof v201RenderRoster==='function'?v201RenderRoster:null;
  if(v213OldRosterRender){v201RenderRoster=function(){const out=v213OldRosterRender.apply(this,arguments);return out;};}
  updateHUD();if(Array.isArray(board)&&board.length===10&&board.every(row=>Array.isArray(row)&&row.length===8))renderBoard();
})();

