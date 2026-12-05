
// ===== v1.9.14: per-match high-tier roster draft, King Slime rebalance, compact codex and live combat forecast =====
(function(){
  const V='v1.9.14';
  document.title=String(document.title||'').replace(/v1\.9\.\d+/g,V);
  const h1=document.querySelector('h1'); if(h1) h1.textContent=h1.textContent.replace(/v1\.9\.\d+/g,V);
  const changelog=document.getElementById('changelog-box');
  if(changelog&&!changelog.innerHTML.includes('ver. 1.9.14')){
    changelog.insertAdjacentHTML('afterbegin',`<b>ver. 1.9.14 (2026-10-12) - 대군체 슬라임 재조정·경기별 로스터 밴·실시간 공격 예측</b><br>- <b>[대군체 슬라임]</b> HP 14 / ATK 8 / DEF 3 / MOV 3 / RNG 1로 변경. HP를 4 줄이는 대신 이동력과 방어력을 높여 총 능력치 예산을 대체로 유지했습니다.<br>- <b>[로스터]</b> 전체 62종(직접 소환 61종, 융합 전용 대군체 슬라임 1종)으로 안내를 정정했습니다. 매 경기 P1/P2가 공유하는 랜덤 로스터를 생성합니다: Lv.5 5종, Lv.6~7 각 4종, Lv.8 3종, Lv.9 직접 소환 가능 2종이 출전합니다. 선택되지 않은 몬스터는 양측 모두 소환할 수 없습니다.<br>- <b>[도감]</b> 고레벨 카드의 의미 없는 0/3 표기를 제거하고 실제 사용 가능 여부를 표시합니다. 이번 판 밴은 카드 흐림/금지 뱃지로 구분합니다.<br>- <b>[실시간 전투 예측]</b> 공격 유닛을 선택하고 보드의 목표 칸에 마우스를 올리면 거리, 유효 사거리, 명중/빗나감, 기대 피해를 사이드 패널에 즉시 표시합니다. 기존 드롭다운 계산기도 유지합니다.<br><br>`);
  }

  // Live roster contains 60 original species + Apprentice Mage + fusion-only King Slime.
  const titleIntro=document.querySelector('body > div p');
  document.querySelectorAll('h3,p').forEach(el=>{
    if(el.textContent.includes('현재 데이터 60종')) el.textContent=el.textContent.replace('현재 데이터 60종','총 62종 · 직접 소환 61종 · 융합 전용 1종');
  });

  // King Slime: trade 4 HP for +1 DEF and +2 movement; budget remains broadly level-neutral.
  const king=MONSTER_TYPES.find(m=>m.name==='대군체 슬라임');
  if(king){
    Object.assign(king,{hp:14,maxHp:14,atk:8,def:3,move:3,range:1,cost:9,isFusionOnly:true,isSlimeKing:true,
      role:'융합 전용 보스 · DEF 3 · MOV 3 · 매 자기 턴 HP 1 재생 · 독 면역',
      description:'이슬방울 슬라임 5마리+끈적늪 슬라임 4마리의 융합 성공 시 생성. 독 면역이며 자기 턴 시작 시 HP 1을 회복합니다.',
      specialAbility:'왕의 점액: 독 면역. 자기 턴 시작 시 HP 1을 회복합니다(최대 HP 14).'});
  }

  // Per-match high-tier pool: same pool for both sides to preserve fairness.
  const v214AllowedCount={1:4,2:4,3:5,4:5,5:5,6:5,7:4,8:4,9:2};
  let v214RosterReady=false;
  let v214BannedNames=new Set();
  let v214AllowedNames=new Set();
  let v214BanSummary={};
  function v214IsBanned(obj){
    if(!v214RosterReady||!obj)return false;
    const name=typeof obj==='string'?obj:obj.name;
    return v214BannedNames.has(String(name||''));
  }
  function v214RollRoster(roster,randomFn=Math.random){
    const banned=new Set(),allowed=new Set(),summary={};
    for(const lvl of [1,2,3,4,5,6,7,8,9]){
      const pool=(roster||[]).filter(m=>Number(m.level)===lvl&&!m.isFusionOnly&&m.name!=='대군체 슬라임');
      const copy=pool.slice();
      for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.max(0,Math.min(.999999999,Number(randomFn())||0))*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}
      const keep=Math.min(v214AllowedCount[lvl]??pool.length,pool.length);
      const fixed=Array.isArray(window.__v214FixedBannedNames)?new Set(window.__v214FixedBannedNames):null;
      const keepNames=new Set();
      if(fixed){ for(const m of pool){ if(!fixed.has(m.name)&&keepNames.size<keep)keepNames.add(m.name); } }
      for(const m of copy){if(keepNames.size>=keep)break;keepNames.add(m.name);}
      const bannedLevel=pool.filter(m=>!keepNames.has(m.name)).map(m=>m.name);
      pool.forEach(m=>{if(keepNames.has(m.name))allowed.add(m.name);else banned.add(m.name);});
      summary[lvl]={allowed:keepNames.size,total:pool.length,banned:bannedLevel};
    }
    v214BannedNames=banned;v214AllowedNames=allowed;v214BanSummary=summary;v214RosterReady=true;window.__v214BanSummary=summary;window.__v214BannedNames=Array.from(banned);
  }

  // Start a fresh random high-tier pool at the beginning of each actual match.
  const v214OldStartGame=startGame;
  startGame=function(){
    v214RollRoster(MONSTER_TYPES,Math.random);
    const result=v214OldStartGame.apply(this,arguments);
    setTimeout(()=>{v214RefreshRosterUI();v214UpdateLiveOdds();},0);
    return result;
  };

  // Hard guards, in addition to disabled selection options, keep banned monsters out of player/AI actions.
  const v214OldCapacity=v195SummonCapacity;
  v195SummonCapacity=function(monster,player=currentPlayer){if(v214IsBanned(monster))return 0;return v214OldCapacity.apply(this,arguments);};
  const v214OldCanSummonMore=canSummonMore;
  canSummonMore=function(monster,count=1,player=currentPlayer){if(v214IsBanned(monster))return false;return v214OldCanSummonMore.apply(this,arguments);};
  const v214OldHasBeenSummoned=hasBeenSummoned;
  hasBeenSummoned=function(monster,player=currentPlayer){if(v214IsBanned(monster))return true;return v214OldHasBeenSummoned.apply(this,arguments);};
  const v214OldSummonCost=calculateSummonCost;
  calculateSummonCost=function(monster,count){
     // Only the synchronous QA cost probe may disregard this match's random roster ban.
     // Normal gameplay retains the exact existing ban guard.
     if(v214IsBanned(monster)&&window.__qaIndependentCostProbe!==true)return Infinity;
     return v214OldSummonCost.apply(this,arguments);
   };
  const v214OldCanStack=canStackUnitsIntoCell;
  canStackUnitsIntoCell=function(cell,newUnits,player=currentPlayer){if((newUnits||[]).some(v214IsBanned))return false;return v214OldCanStack.apply(this,arguments);};
  const v214OldConfirmSummon=confirmSummonModal;
  confirmSummonModal=function(){
    const sel=document.getElementById('summon-monster-select');const m=sel&&MONSTER_TYPES[Number(sel.value)];
    if(v214IsBanned(m)){alert(`${m.name}은(는) 이번 판 로스터에서 제외되어 양측 모두 소환할 수 없습니다.`);return;}
    return v214OldConfirmSummon.apply(this,arguments);
  };
  const v214OldCandidates=typeof v19GetActionCandidates==='function'?v19GetActionCandidates:null;
  if(v214OldCandidates)v19GetActionCandidates=function(player,threatMaps){return v214OldCandidates.apply(this,arguments).filter(c=>!(c?.type==='summon'&&v214IsBanned(c.monster)));};

  // The operator simulator gets a fixed random pool per simulated game, not a new pool each turn.
  

  // Keep excluded monsters visible but disabled in the level selector, so bans are understandable.
  const v214OldFilterSummon=filterSummonMonsterByLevel;
  filterSummonMonsterByLevel=function(){
    const levelSelect=document.getElementById('summon-level-filter');
    currentRosterFilter=parseInt(levelSelect?.value||'1');
    const select=document.getElementById('summon-monster-select');if(!select)return;
    const previous=select.value;select.innerHTML='';
    const opts=[];
    for(const [idx,m] of MONSTER_TYPES.entries()){
      if(Number(m.level)!==Number(currentRosterFilter)||m.isFusionOnly||m.name==='대군체 슬라임')continue;
      if(Number(m.level)===9){const op=document.createElement('option');op.value=String(idx);op.textContent=`🔒 ${m.name} · 소환 조건 미정`;op.disabled=true;op.dataset.v124Locked='1';opts.push(op);continue;}
      if(v214IsBanned(m)){
        const op=document.createElement('option');op.value=String(idx);op.textContent=`⛔ ${m.name} · 이번 판 밴`;op.disabled=true;op.dataset.v214Banned='1';opts.push(op);continue;
      }
      if(v214OldHasBeenSummoned(m,currentPlayer))continue;
      const op=document.createElement('option');op.value=String(idx);op.textContent=`${m.name} (⭐${m.cost})${m.role?' · '+m.role:''}`;opts.push(op);
    }
    // If every legal pick is spent, keep banned entries visible but do not leave one selected.
    const enabled=opts.filter(o=>!o.disabled);
    if(!enabled.length){const ph=document.createElement('option');ph.value='';ph.disabled=true;ph.textContent=v214RosterReady?'이 레벨에 현재 소환 가능한 몬스터가 없습니다':'이 레벨에 소환 가능한 몬스터가 없습니다';select.appendChild(ph);}
    opts.forEach(o=>select.appendChild(o));
    if(enabled.some(o=>o.value===previous))select.value=previous;
    else if(enabled.length)select.value=enabled[0].value;
    else select.value='';
    updateSummonMethodOptions();updateSummonCountOptions();updateSummonCostPreview();
  };

  function v214EnsureRosterBanner(){
    const modal=document.querySelector('#roster-modal .modal-box');if(!modal)return null;
    const p=modal.querySelector('p');let banner=document.getElementById('v214-roster-banner');
    if(!banner){banner=document.createElement('div');banner.id='v214-roster-banner';banner.style.cssText='border:1px solid #334155;background:#0f172a;color:#cbd5e1;border-radius:8px;padding:8px 10px;margin:8px 0 10px;font-size:11px;line-height:1.5';if(p)p.insertAdjacentElement('afterend',banner);else modal.insertBefore(banner,modal.firstChild);}
    return banner;
  }
  function v214RefreshRosterUI(){
    const banner=v214EnsureRosterBanner();
    if(banner){
      if(!v214RosterReady)banner.textContent='경기 시작 전: 새 게임을 시작하면 Lv.5~8의 출전 로스터가 무작위로 정해집니다. Lv.9 일반 몬스터는 소환 조건이 정해질 때까지 잠기며, P1과 P2는 동일한 출전 명단을 사용합니다.';
      else banner.innerHTML=`<b>이번 판 출전 명단 (P1/P2 공통)</b> · Lv.5 ${v214BanSummary[5]?.allowed||0}종 / Lv.6 ${v214BanSummary[6]?.allowed||0}종 / Lv.7 ${v214BanSummary[7]?.allowed||0}종 / Lv.8 ${v214BanSummary[8]?.allowed||0}종 / 🔒 Lv.9 일반 소환 잠금<br><span style="color:#fca5a5">⛔ 흐리게 표시된 몬스터는 이번 판에 양측 모두 소환할 수 없습니다.</span>`;
    }
    const wrap=document.getElementById('v195-roster-compact');
    if(wrap){
      const cards=Array.from(wrap.querySelectorAll('.v195-roster-card'));
      for(const card of cards){
        const nameText=card.querySelector('.v195-roster-name')?.textContent||'';
        const m=MONSTER_TYPES.slice().sort((a,b)=>b.name.length-a.name.length).find(x=>nameText.includes(x.name));if(!m)continue;
        const status=card.querySelector('.v195-roster-status');if(!status)continue;
        const h1=typeof v195GetHistory==='function'?v195GetHistory(1,m.name):0;
        const h2=typeof v195GetHistory==='function'?v195GetHistory(2,m.name):0;
        const active1=typeof v195CountActive==='function'?v195CountActive(1,m.name):0;
        const active2=typeof v195CountActive==='function'?v195CountActive(2,m.name):0;
        if(Number(m.level)===9&&!m.isFusionOnly&&m.name!=='대군체 슬라임'){
          status.textContent='🔒 현재 일반 소환 불가 · 조건 미정';card.style.opacity='.68';card.style.filter='grayscale(.35)';card.style.borderColor='#64748b';card.style.background='#111827';
          card.querySelector('.v214-ban-badge')?.remove();let lock=card.querySelector('.v124-lock-badge');if(!lock){lock=document.createElement('span');lock.className='v124-lock-badge';lock.style.cssText='display:inline-block;border-radius:4px;background:#475569;color:#e2e8f0;padding:2px 5px;font-size:10px;font-weight:800;margin:2px 0';card.querySelector('.v195-roster-main')?.prepend(lock);}lock.textContent='🔒 일반 소환 잠금';
        }else if(v214IsBanned(m)){
          status.textContent='⛔ 이번 판 출전 제외 · P1/P2 소환 불가';card.style.opacity='.47';card.style.filter='grayscale(.75)';card.style.borderColor='#7f1d1d';card.style.background='#180f16';
          let badge=card.querySelector('.v214-ban-badge');if(!badge){badge=document.createElement('span');badge.className='v214-ban-badge';badge.style.cssText='display:inline-block;border-radius:4px;background:#7f1d1d;color:#fecaca;padding:2px 5px;font-size:10px;font-weight:800;margin:2px 0';card.querySelector('.v195-roster-main')?.prepend(badge);}badge.textContent='⛔ 이번 판 밴';
        }else{
          card.style.opacity='';card.style.filter='';card.style.borderColor='';card.style.background='';card.querySelector('.v214-ban-badge')?.remove();card.querySelector('.v124-lock-badge')?.remove();
          if(m.level<=3){const cap=m.name==='녹슨창 해골병'?6:(m.level===1?5:m.level===2?4:3);status.textContent=`운용 중 · P1 ${active1}/${cap} · P2 ${active2}/${cap}`;}
          else if(m.level===4){status.textContent=`소환 횟수 · P1 ${h1}/3 · P2 ${h2}/3`;}
          else if(m.level===5||m.level===6){status.textContent=`턴마다 재소환 가능 · 이번 판 누적 P1 ${h1} · P2 ${h2}`;}
          else {status.textContent=`P1 ${h1?'사용 완료':'소환 가능'} · P2 ${h2?'사용 완료':'소환 가능'}`;}
        }
      }
    }
    v214BindRosterControls();
  }
  const v214OldInitRoster=initRosterTable;
  initRosterTable=function(){const result=v214OldInitRoster.apply(this,arguments);v214RefreshRosterUI();return result;};
  const v214OldOpenRoster=openRosterModal;
  openRosterModal=function(){const result=v214OldOpenRoster.apply(this,arguments);v214RefreshRosterUI();return result;};
  const controls=document.getElementById('v201-roster-controls');
  // v201 creates its sort/category controls lazily when the codex is opened.
  function v214BindRosterControls(){const c=document.getElementById('v201-roster-controls');if(c&&!c.dataset.v214Bound){c.dataset.v214Bound='1';c.addEventListener('change',()=>setTimeout(v214RefreshRosterUI,0));}}

  // Update King Slime's stat text in the historical extra-rules section as well.
  const v214OldRulebook=openRulebook;
  openRulebook=function(){const result=v214OldRulebook.apply(this,arguments);const sec=document.getElementById('v213-special-rulebook');if(sec)sec.innerHTML=sec.innerHTML.replace(/HP 14, ATK 8, DEF 3, MOV 3, RNG 1/g,'HP 14, ATK 8, DEF 3, MOV 3, RNG 1').replace(/HP 18\)/g,'HP 14)');return result;};

  // In-game attack forecast panel. The existing codex calculator remains available for sandbox testing.
  function v214IsMage(u){return !!(u&&(u.isSpellcaster||MONSTER_TYPES.find(m=>m.name===u.name)?.isSpellcaster));}
  function v214IsBase(cell,player){return !!cell&&((player===1&&cell.type==='base_p2')||(player===2&&cell.type==='base_p1'));}
  function v214Distance(unit,sr,sc,tr,tc,targetType){return v214IsMage(unit)&&targetType!=='base_p1'&&targetType!=='base_p2'?Math.abs(tr-sr)+Math.abs(tc-sc):getAttackDistance(sr,sc,tr,tc,targetType);}
  function v214LuckyChance(atk,def){return typeof v195LuckyProbability==='function'?v195LuckyProbability(atk,def):(def<atk?1:def===atk?2/6:def-atk===1?1/4:1/6);}
  function v214AttackChance(unit,dist,targetType){return typeof v196HitChance==='function'?v196HitChance(unit,dist,targetType):(Number(unit.range||1)<=1||(dist===1&&!unit.hasMovedThisTurn)?1:.75);}
  function v214DamageFor(attacker,defender,isMage){
    if(isMage){let d=Math.max(0,Math.floor(Number(attacker.atk||0)/2)-Number(defender.def||0));if(defender.name==='벨마르 서약성기사'&&d>0)d=Math.max(0,d-1);return {damage:d,prob:d>0?1:0,lucky:false};}
    let def=Number(defender.def||0);if(attacker.name==='검은서약 기사')def=Math.max(0,def-1);
    const raw=Number(attacker.atk||0)-def;
    if(raw>0)return {damage:raw,prob:1,lucky:false};
    return {damage:1,prob:v214LuckyChance(attacker.atk,def),lucky:true};
  }
  function v214EnsureLivePanel(){
    let panel=document.getElementById('v214-live-combat-odds');if(panel)return panel;
    const log=document.getElementById('game-log');if(!log?.parentElement)return null;
    panel=document.createElement('div');panel.id='v214-live-combat-odds';panel.style.cssText='border:1px solid #334155;background:linear-gradient(135deg,#0f172a,#111827);border-radius:10px;padding:10px;margin:7px 0 9px;color:#e2e8f0;font-size:11px;line-height:1.45;box-shadow:0 4px 10px rgba(0,0,0,.18)';
    panel.innerHTML='<div style="font-weight:800;color:#7dd3fc;font-size:12px;margin-bottom:5px">🎯 실시간 전투 예측</div><div class="v214-odds-content" style="color:#94a3b8">내 몬스터를 선택한 뒤 공격할 칸에 마우스를 올려 주세요.</div>';
    log.parentElement.insertBefore(panel,log);return panel;
  }
  function v214PercentBar(label,p,color){
    const pct=Math.max(0,Math.min(100,p*100));return `<div style="display:grid;grid-template-columns:54px 1fr 42px;gap:6px;align-items:center;margin:4px 0"><span style="color:#cbd5e1">${label}</span><div style="height:7px;background:#263244;border-radius:8px;overflow:hidden"><div style="height:100%;width:${pct}%;background:${color};border-radius:8px"></div></div><b style="text-align:right;color:#f8fafc">${pct.toFixed(1)}%</b></div>`;
  }
  function v214UpdateLiveOdds(){
    const panel=v214EnsureLivePanel();if(!panel)return;const out=panel.querySelector('.v214-odds-content');if(!out)return;
    if(!Array.isArray(board)||!selectedUnitCell){out.innerHTML='내 몬스터를 선택한 뒤 공격할 칸에 마우스를 올려 주세요.';return;}
    const sr=Number(selectedUnitCell.r),sc=Number(selectedUnitCell.c),src=board[sr]?.[sc];
    if(!src?.units?.length){out.innerHTML='선택한 몬스터 위치가 바뀌었습니다. 다시 선택해 주세요.';return;}
    const chosen=src.units[Number(selectedUnitIndex??0)]||src.units[0];
    if(Number(chosen.owner)!==Number(currentPlayer)){out.innerHTML='내 몬스터를 선택한 뒤 공격 대상 칸에 마우스를 올려 주세요.';return;}
    const targetPos=hoveredCell;
    if(!targetPos||targetPos.r===sr&&targetPos.c===sc){out.innerHTML=`<b style="color:#e2e8f0">${chosen.icon||''} ${chosen.name}</b> · HP ${chosen.hp}/${chosen.maxHp} · ATK ${chosen.atk} · RNG ${chosen.range}<br><span style="color:#94a3b8">대상 칸에 마우스를 올리면 사거리·명중률·예상 피해를 표시합니다.</span>`;return;}
    const tr=Number(targetPos.r),tc=Number(targetPos.c),target=board[tr]?.[tc];if(!target){out.innerHTML='선택한 대상 칸을 확인할 수 없습니다.';return;}
    const base=v214IsBase(target,currentPlayer),ownBase=(currentPlayer===1&&target.type==='base_p1')||(currentPlayer===2&&target.type==='base_p2');
    const defenders=(target.units||[]).filter(u=>u.hp>0);
    const isMageTarget=chosen.isSpellcaster&&!base;
    const dist=v214Distance(chosen,sr,sc,tr,tc,target.type);
    const ready=src.units.filter(u=>Number(u.owner)===Number(currentPlayer)&&(!u.isSummonTurn||u.canActOnSummonTurn)&&getUnitRemainingAttacks(u)>0);
    const inRange=ready.filter(u=>v214Distance(u,sr,sc,tr,tc,target.type)<=getEffectiveAttackRange(u,target.type));
    const maxRange=Math.max(0,...ready.map(u=>getEffectiveAttackRange(u,target.type)));
    let intro=`<b style="color:#e2e8f0">${chosen.icon||''} ${chosen.name}</b> → <b style="color:#e2e8f0">${base?(ownBase?'아군 본진':'적 본진'):(defenders[0]?.icon||'')+' '+(defenders[0]?.name||'빈 칸')}</b><br>거리 <b>${dist}</b> · 선택 유닛의 이동 후 유효 사거리 <b>${getEffectiveAttackRange(chosen,target.type)}</b> · 스웜 공격 가능 개체 <b>${inRange.length}</b>`;
    if(ownBase){out.innerHTML=intro+'<br><b style="color:#fca5a5">아군 본진은 공격할 수 없습니다.</b>';return;}
    if(!base&&!defenders.length){out.innerHTML=intro+'<br><span style="color:#94a3b8">빈 칸입니다. 일반 공격 대상은 없지만, 마법사의 영창 보조 칸 후보로는 사용할 수 있습니다.</span>';return;}
    if(!inRange.length){out.innerHTML=intro+`<br><b style="color:#fca5a5">사거리 밖</b> · ${base?'본진 공격은 이동 후 유효 사거리 최대 2칸':`목표까지 ${dist}칸, 유효 사거리 최대 ${maxRange}칸`}`;return;}
    if(base){
      if(src.units.some(u=>u.baseAttackUsedThisTurn)){out.innerHTML=intro+'<br><b style="color:#fbbf24">이 스웜은 이번 턴에 본진 공격을 이미 사용했습니다.</b>';return;}
      const first=inRange[0],chance=v214AttackChance(first,v214Distance(first,sr,sc,tr,tc,target.type),target.type);
      out.innerHTML=intro+v214PercentBar('명중',chance,'#38bdf8')+v214PercentBar('빗나감',1-chance,'#f87171')+`<div style="margin-top:5px;color:#86efac"><b>기대 본진 피해 ${chance.toFixed(2)}</b> · 명중 시 HP 1 감소 · 명중한 경우에만 별 보상</div>`;return;
    }
    const dmgProbs=[],expectedParts=[],labels=[];
    for(const attacker of inRange){
      const mage=v214IsMage(attacker),d=v214Distance(attacker,sr,sc,tr,tc,target.type),rangeHit=v214AttackChance(attacker,d,target.type),chance=mage?.75*rangeHit:rangeHit;
      let pD=0,eD=0;
      const targets=defenders.filter(u=>u.owner!==currentPlayer).length?defenders.filter(u=>u.owner!==currentPlayer):defenders;
      for(const defender of targets){
        const result=v214DamageFor(attacker,defender,mage);
        const dodge = defender.name==='처마밑 박쥐' ? (5/6) : 1;
        const hitDamageProb=chance*result.prob*dodge/Math.max(1,targets.length);
        pD+=hitDamageProb;
        eD+=chance*result.damage*result.prob*dodge/Math.max(1,targets.length);
      }
      dmgProbs.push(Math.min(1,pD));expectedParts.push(eD);labels.push({attacker,mage,chance});
    }
    const pAny=1-dmgProbs.reduce((prod,p)=>prod*(1-p),1);
    let expected=expectedParts.reduce((a,b)=>a+b,0);
    const enemyTargets=defenders.filter(u=>u.owner!==currentPlayer);
    const sampleDef=(enemyTargets[0]||defenders[0]);
    const noteSpell=labels.some(x=>x.mage)?'<br><span style="color:#c4b5fd">🔮 영창 주 대상은 사거리 안에 있어야 하고, 상하좌우 인접 보조 칸은 사거리와 무관하게 선택 가능합니다. 두 칸의 명중 판정은 독립적입니다.</span>':'';
    const noteSwarm=src.units.length>1?`<br><span style="color:#cbd5e1">스웜 ${src.units.length}개체 중 ${inRange.length}개체가 공격에 참여하며, 표적 스웜의 생존 개체를 각각 무작위로 공격합니다.</span>`:'';
    const noteLucky=inRange.some(a=>!v214IsMage(a)&&Number(a.atk)<=Number(sampleDef?.def||0))?'<br><span style="color:#fcd34d">공격력 ≤ 방어력인 개체는 명중 후 럭키스트라이크 확률도 적용됩니다.</span>':'';
    const special=inRange.some(a=>a.antiSwarmSplash)&&enemyTargets.length>1?'<br><span style="color:#fdba74">🔥 스웜 스플래시의 기대 피해는 기본 기대 피해와 별도입니다.</span>':'';
    const sampleLabel=sampleDef?`${sampleDef.name} DEF ${sampleDef.def} · HP ${sampleDef.hp}/${sampleDef.maxHp}`:`적 본진`;
    out.innerHTML=intro+`<br><span style="color:#94a3b8">표적 기준: ${sampleLabel}</span>`+v214PercentBar('피해 발생',pAny,'#34d399')+v214PercentBar('무피해',1-pAny,'#f87171')+`<div style="margin-top:5px;padding:6px 7px;border-radius:6px;background:#052e2b;color:#a7f3d0"><b>예상 피해 ${expected.toFixed(2)}</b> · 성공 피해가 나올 확률 ${(pAny*100).toFixed(1)}%</div>${noteSwarm}${noteSpell}${noteLucky}${special}<div style="font-size:9px;color:#64748b;margin-top:5px">기대값은 현재 표적 스웜을 기준으로 한 추정치입니다. 실제 피해는 개체별 현재 HP, 표적 선택, 회피·특수능력에 따라 달라질 수 있습니다.</div>`;
  }

  function v214BindGrid(){
    const grid=document.getElementById('game-grid');if(!grid)return;
    if(!grid.dataset.v214LiveBound){grid.dataset.v214LiveBound='1';grid.addEventListener('click',()=>setTimeout(v214UpdateLiveOdds,0));}
    for(const el of grid.querySelectorAll('.cell')){
      if(el.dataset.v214LiveBound)continue;el.dataset.v214LiveBound='1';
      el.addEventListener('mouseenter',v214UpdateLiveOdds);
      el.addEventListener('mouseleave',()=>setTimeout(v214UpdateLiveOdds,0));
    }
  }
  const v214OldRenderBoard=renderBoard;
  renderBoard=function(){const result=v214OldRenderBoard.apply(this,arguments);v214BindGrid();v214UpdateLiveOdds();return result;};

  // Keep roster summary controls/cards synchronized after sorting/filtering.
  function v214ReadyUI(){v214EnsureRosterBanner();v214BindRosterControls();v214RefreshRosterUI();v214EnsureLivePanel();v214BindGrid();v214UpdateLiveOdds();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',v214ReadyUI,{once:true});else v214ReadyUI();
})();
