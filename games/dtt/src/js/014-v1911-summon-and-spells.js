
// ===== v1.9.11 patch: instant-summon preview, consistent range, apprentice mage & spellcasting, roster filters =====
(function(){
  'use strict';

  // ---------- 1) Spellcaster identity and one low-level apprentice ----------
  const v201MageSpecs = {
    '아르케니아 견습술사':       {level:2, hp:2, atk:5, def:0, move:1, range:2, cost:2, icon:'🧙‍♀️'},
    '실반 룬지기':         {level:6, hp:5, atk:9, def:0, move:1, range:3, cost:6, icon:'🔮'},
    '아르케니아 전투술사':     {level:6, hp:4, atk:10, def:0, move:1, range:3, cost:6, icon:'🧙'},
    '실반 달그늘 궁수': {level:6, hp:3, atk:9, def:0, move:1, range:4, cost:6, icon:'🌑'},
    '아르케니아 잿불술사':   {level:7, hp:4, atk:10, def:0, move:1, range:4, cost:7, icon:'🔥'}
  };
  if(!MONSTER_TYPES.some(m=>m.name==='아르케니아 견습술사')){
    MONSTER_TYPES.push({level:2,name:'아르케니아 견습술사',icon:'🧙‍♀️',hp:3,maxHp:3,atk:3,def:0,move:1,range:2,cost:2,attacks:1,role:'초급 마법사 · 영창'});
  }
  for(const [name,spec] of Object.entries(v201MageSpecs)){
    const m=MONSTER_TYPES.find(x=>x.name===name);if(!m)continue;
    Object.assign(m,{...spec,maxHp:spec.hp,attacks:1,isSpellcaster:true,role:name==='실반 달그늘 궁수'?'마법사 · 마도궁수 · 영창':name==='아르케니아 잿불술사'?'마법사 · 화염 영창':name==='실반 룬지기'?'마법사 · 룬 영창':name==='아르케니아 전투술사'?'마법사 · 전투 영창':'마법사 · 영창'});
    m.spellChance=.75;
    m.description='영창: 주 대상은 사거리 안에 있어야 합니다. 주 대상 상하좌우 인접 칸은 사거리와 무관하게 선택할 수 있으며, 두 칸의 성공 확률은 각각 75% × 해당 칸까지의 원거리 명중률로 독립 판정합니다. 각 칸에 ⌊공격력/2⌋−방어력(최소 0) 피해를 줍니다.';
  }
  // Range now counts normally in the budget. Its extra cost is already offset by lower HP values in v201MageSpecs.

  function v201IsMage(unit){
    if(!unit)return false;
    if(unit.isSpellcaster)return true;
    const m=MONSTER_TYPES.find(x=>x.name===unit.name);
    return !!m?.isSpellcaster;
  }
  // Spell splash uses orthogonal distance so a target two cells forward plus one sideways is range 3.
  // Ordinary attacks keep the base game's weighted-diagonal distance.
  function v201SpellDistance(sr,sc,tr,tc){return Math.abs(Number(tr)-Number(sr))+Math.abs(Number(tc)-Number(sc));}
  function v201MageCategories(m){return v201IsMage(m)||m?.isSpellcaster?['마법사','원거리']:[];}
  function v201Categories(m){
    const cats=[];
    if(v201IsMage(m))cats.push('마법사');
    if(/공성|투석|화포|드워프 거석 투석기|발리스타/.test(`${m.name} ${m.role||''}`))cats.push('공성');
    if(/방어 특화|수호|골렘|방패|철갑|중장갑|곰|기사|용비늘/.test(`${m.name} ${m.role||''}`))cats.push('방어');
    if(/지원|회복|치유|사제/.test(`${m.name} ${m.role||''}`))cats.push('지원');
    if(Number(m.range)>=2||/궁수|사수|저격|투척|원거리|투석|마도/.test(`${m.name} ${m.role||''}`))cats.push('원거리');
    if(Number(m.move)>=3)cats.push('기동');
    if(!cats.includes('마법사')&&!cats.includes('공성')&&Number(m.range)<=1)cats.push('근접');
    return [...new Set(cats.length?cats:['기본 전투'])];
  }

  // ---------- 2) Correct effective range: subtract movement first, then cap base range at 2 ----------
  getEffectiveAttackRange=function(unit,targetType=''){
    if(!unit)return 1;
    const spent=typeof v196MovementSpent==='function'?v196MovementSpent(unit):Math.max(0,Number(unit.move||1)-Number(unit.remainingMove ?? (unit.move || 1)));
    const afterMove=Math.max(1,Number(unit.range||1)-v185MovementRangePenalty(spent));
    if(targetType==='base_p1'||targetType==='base_p2')return Math.max(1,Math.min(2,afterMove));
    return afterMove;
  };

  // ---------- 3) Correct Lv.1 swarm price and show the actual cost in count selector ----------
  const v201PreviousSummonCost=calculateSummonCost;
  calculateSummonCost=function(monster,count){
    if(monster&&Number(monster.level)===1&&Number.isInteger(Number(count))){
      const n=Number(count);
      if(n===4)return 3;
      if(n===5)return 4;
    }
    return v201PreviousSummonCost(monster,count);
  };
  const v201PreviousCountOptions=updateSummonCountOptions;
  updateSummonCountOptions=function(){
    v201PreviousCountOptions();
    const sel=document.getElementById('summon-monster-select'),count=document.getElementById('summon-count-select');
    if(!sel||!count||!sel.options.length)return;
    const m=MONSTER_TYPES[Number(sel.value)];if(!m)return;
    Array.from(count.options).forEach(opt=>{
      const n=Number(opt.value);if(!n)return;
      let label=`${n}마리`;
      if(m.level===1&&n===4)label+=' · ⭐3';
      else if(m.level===1&&n===5)label+=' · ⭐4';
      else if(m.level===2&&n===4)label+=' · ⭐7';
      else if(m.level===3&&n===3)label+=' · ⭐8';
      else if(m.level===4&&n===2)label+=' · ⭐8';
      else {const cost=calculateSummonCost(m,n);label+=Number.isFinite(cost)?` · ⭐${cost}`:'';}
      opt.textContent=label;
    });
    const cost=calculateSummonCost(m,Number(count.value||1));
    const preview=document.getElementById('summon-cost-preview');
    if(preview&&m.level===1&&(Number(count.value)===4||Number(count.value)===5)){
      preview.innerHTML=preview.innerHTML.replace(/Lv\.1 (?:4|5)마리 소환:[^<]*/,'');
      const note=Number(count.value)===4?'Lv.1 4마리 소환: ⭐3개.':'Lv.1 5마리 소환: ⭐4개.';
      preview.insertAdjacentHTML('beforeend',`<br><span style="font-size:11px;color:#93c5fd">${note}</span>`);
    }
  };

  // ---------- 4) Refined range overlays and instant-summon availability preview ----------
  if(!document.getElementById('v201-style')){
    const style=document.createElement('style');style.id='v201-style';style.textContent=`
      .v201-summon-spot{outline:3px solid rgba(74,222,128,.95)!important;outline-offset:-4px!important;box-shadow:inset 0 0 13px rgba(34,197,94,.24)!important;cursor:pointer!important;animation:v201SummonPulse 1.1s ease-in-out infinite alternate}
      .v201-range-in{outline:2px dashed rgba(56,189,248,.98)!important;outline-offset:-4px!important;box-shadow:inset 0 0 0 2px rgba(34,211,238,.13)!important}
      .v201-range-target{outline:3px solid #fb923c!important;outline-offset:-3px!important;box-shadow:inset 0 0 13px rgba(249,115,22,.32)!important}
      .v201-range-out-target{outline:3px dashed rgba(248,113,113,.92)!important;outline-offset:-4px!important;box-shadow:inset 0 0 12px rgba(248,113,113,.16)!important}
      @keyframes v201SummonPulse{from{filter:brightness(.94)}to{filter:brightness(1.2)}}
      #v201-spell-modal{position:fixed;inset:0;z-index:32000;display:none;align-items:center;justify-content:center;background:rgba(2,6,23,.8);padding:14px}
      #v201-spell-modal .v201-spell-panel{width:min(550px,97vw);max-height:88vh;overflow:auto;background:#111827;border:1px solid #7c3aed;border-radius:14px;padding:16px;color:#e5e7eb;box-shadow:0 20px 65px #000b}
      #v201-spell-modal .v201-spell-choices{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:7px;margin:12px 0}
      #v201-spell-modal button{padding:9px 10px;font-size:12px;white-space:normal;min-height:45px}
      #v195-roster-compact.v201-roster-grid{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px;align-items:stretch}
      #v195-roster-compact.v201-roster-grid .v195-roster-card{margin:0;min-width:0}
      #v201-roster-controls{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:9px 0;padding:9px;background:#0f172a;border:1px solid #334155;border-radius:9px}
      #v201-roster-controls label{font-size:11px;color:#cbd5e1;display:flex;align-items:center;gap:5px}
      #v201-roster-controls select{max-width:190px;font-size:11px;padding:5px;background:#111827;color:#e5e7eb;border:1px solid #475569;border-radius:5px}
      .v201-category-pill{display:inline-block;font-size:9px;color:#ddd6fe;background:rgba(124,58,237,.2);border:1px solid rgba(167,139,250,.35);padding:1px 5px;border-radius:5px;margin:0 3px 3px 0}
    `;document.head.appendChild(style);
  }
  let v201SpellPending=null;
  function v201ClearSpellModal(){const el=document.getElementById('v201-spell-modal');if(el)el.style.display='none';v201SpellPending=null;}
  function v201GetSpellTargets(r,c,player){
    const out=[];for(const n of NEIGHBORS4){const rr=r+n.r,cc=c+n.c;if(rr<0||rr>=10||cc<0||cc>=8)continue;const cell=board[rr]?.[cc];if(!cell||cell.type==='void'||cell.type==='base_p1'||cell.type==='base_p2')continue;out.push({r:rr,c:cc,cell});}return out;
  }
  function v201OpenSpellPicker(sr,sc,tr,tc,player){
    const source=board[sr]?.[sc],main=board[tr]?.[tc];if(!source||!main)return;
    const distance=v201SpellDistance(sr,sc,tr,tc);
    const casters=(source.units||[]).filter(u=>Number(u.owner)===Number(player)&&!u.isSummonTurn&&getUnitRemainingAttacks(u)>0&&v201IsMage(u)&&Math.floor(Number(u.atk||0)/2)>=1&&getEffectiveAttackRange(u,main.type)>=distance);
    if(!casters.length){alert('영창 가능한 마법사가 없거나 사거리를 벗어났습니다.');return;}
    // A side cell is offered only when at least one ready mage can reach that cell too.
    const choices=v201GetSpellTargets(tr,tc,player);
    if(!choices.length){v201ResolveSpellAttack(casters[0],sr,sc,tr,tc,player,null);return;}
    let modal=document.getElementById('v201-spell-modal');if(!modal){modal=document.createElement('div');modal.id='v201-spell-modal';document.body.appendChild(modal);}
    const list=choices.map((p,i)=>{
      const enemies=(p.cell.units||[]).filter(u=>Number(u.owner)!==Number(player));
      const friendly=(p.cell.units||[]).some(u=>Number(u.owner)===Number(player));
      const chance=Math.max(...casters.map(u=>.75*(typeof v196HitChance==='function'?v196HitChance(u,v201SpellDistance(sr,sc,p.r,p.c),p.cell.type):(v201SpellDistance(sr,sc,p.r,p.c)===1&&!u.hasMovedThisTurn?1:.75))));
      const desc=friendly?`⚠️ 아군 피해 가능 · ${(p.cell.units||[]).length}마리`:enemies.length?`적 ${enemies.length}마리 · ${enemies.map(u=>u.name).slice(0,2).join(', ')}`:'빈 칸 · 피해 없음';
      return `<button data-v201-choice="${i}" style="background:${friendly?'#7f1d1d':enemies.length?'#6d28d9':'#334155'};border:1px solid ${friendly?'#f87171':enemies.length?'#a78bfa':'#64748b'}">(${p.r}, ${p.c})<br>${desc}<br>보조 칸은 사거리 무시</button>`;
    }).join('');
    const mainChance=Math.max(...casters.map(u=>.75*(typeof v196HitChance==='function'?v196HitChance(u,distance,main.type):(distance===1&&!u.hasMovedThisTurn?1:.75))));
    modal.innerHTML=`<div class="v201-spell-panel"><h3 style="margin:0 0 6px;color:#c4b5fd;font-size:17px">🔮 영창 공격 · 보조 칸 선택</h3><div style="font-size:12px;line-height:1.55;color:#cbd5e1">주 대상만 사거리 안에 있으면 됩니다. 상하좌우 인접 보조 칸은 사거리와 무관하게 선택 가능하며, 빈 칸은 피해가 없고 아군 칸은 아군에게 피해를 줄 수 있습니다. 명중 판정은 각 칸별로 적용됩니다. 성공하면 각 칸에서 ⌊공격력/2⌋−방어력(최소 0) 피해를 줍니다.</div><div style="margin-top:7px;font-size:12px;color:#e9d5ff">${casters[0].icon} ${casters[0].name} · 기본 사거리 ${casters[0].range} · 주 대상 거리 ${distance} · 주 대상 명중 ${(mainChance*100).toFixed(1)}%</div><div class="v201-spell-choices">${list}</div><div style="display:flex;justify-content:flex-end"><button id="v201-spell-cancel" style="background:#475569">취소</button></div></div>`;
    modal.style.display='flex';v201SpellPending={sr,sc,tr,tc,player};
    modal.querySelectorAll('[data-v201-choice]').forEach(btn=>btn.addEventListener('click',()=>{
      const p=choices[Number(btn.dataset.v201Choice)];if(!p)return;const pending=v201SpellPending;v201ClearSpellModal();
      const u=board[pending.sr]?.[pending.sc]?.units?.find(x=>Number(x.owner)===Number(pending.player)&&v201IsMage(x)&&getUnitRemainingAttacks(x)>0&&getEffectiveAttackRange(x,board[pending.tr]?.[pending.tc]?.type)>=v201SpellDistance(pending.sr,pending.sc,pending.tr,pending.tc));
      const ok=u?v201ResolveSpellAttack(u,pending.sr,pending.sc,pending.tr,pending.tc,pending.player,{r:p.r,c:p.c}):false;
      if(ok){activeCombatMode=null;selectedUnitCell=null;selectedUnitIndex=null;document.getElementById('combat-selection-bar').style.display='none';closeMonsterCard();updateHUD();scheduleAutoEndIfNoCombatActions();}
    }));
    document.getElementById('v201-spell-cancel').onclick=()=>{v201ClearSpellModal();renderBoard();};
  }

  function v201PickAISplash(tr,tc,player,attackers,sr,sc){
    const options=v201GetSpellTargets(tr,tc,player);
    if(!options.length)return null;
    let best=null;
    for(const pos of options){const enemies=(pos.cell.units||[]).filter(u=>Number(u.owner)!==Number(player));const friends=(pos.cell.units||[]).filter(u=>Number(u.owner)===Number(player));let score=0;
      const distance=v201SpellDistance(sr,sc,pos.r,pos.c);
      for(const a of attackers){const chance=.75*(typeof v196HitChance==='function'?v196HitChance(a,distance,pos.cell.type):(distance===1&&!a.hasMovedThisTurn?1:.75));
        for(const d of enemies){const dpm=Math.max(0,Math.floor(Number(a.atk||0)/2)-Number(d.def||0));score+=chance*(dpm*(Number(d.hp||1)<=dpm?2.3:1)+.15);}}
      score+=Math.min(5,enemies.length)*.2;
      // Prefer an empty/no-damage tile over avoidable friendly fire when scores otherwise tie.
      score-=friends.length*100;
      if(!best||score>best.score)best={r:pos.r,c:pos.c,score};
    }
    return best;
  }
  function v201MageHalfDamage(attacker,defender){return Math.max(0,Math.floor(Number(attacker.atk||0)/2)-Number(defender.def||0));}
  function v201ResolveSpellAttack(...args){
    const run = () => v201ResolveSpellAttackCore(...args);
    return window.dttPieceActions ? window.dttPieceActions.spell(run,...args.slice(1,5)) : run();
  }
  function v201ResolveSpellAttackCore(unit,sr,sc,tr,tc,player=currentPlayer,splashPos=null){
    const src=board[sr]?.[sc],target=board[tr]?.[tc];if(!src?.units?.length||!target)return false;
    const isBase=(player===1&&target.type==='base_p2')||(player===2&&target.type==='base_p1');
    const isOwnBase=(player===1&&target.type==='base_p1')||(player===2&&target.type==='base_p2');
    if(isBase||isOwnBase)return false;
    const spellDistance=v201SpellDistance(sr,sc,tr,tc),ordinaryDistance=getAttackDistance(sr,sc,tr,tc,target.type);
    const actors=src.units.filter(u=>Number(u.owner)===Number(player)&&!u.isSummonTurn&&getUnitRemainingAttacks(u)>0);
    const inRangeActors=actors.filter(u=>(!v201IsMage(u)||Math.floor(Number(u.atk||0)/2)>=1)&&getEffectiveAttackRange(u,target.type)>=(v201IsMage(u)?spellDistance:ordinaryDistance));
    const casters=inRangeActors.filter(v201IsMage);
    const enemies=(target.units||[]).filter(u=>Number(u.owner)!==Number(player));
    if(!inRangeActors.length||!enemies.length||!casters.length)return false;
    const validSideTargets=v201GetSpellTargets(tr,tc,player);
    if(splashPos){
      const reachable=validSideTargets.some(p=>p.r===splashPos.r&&p.c===splashPos.c);
      if(!reachable)splashPos=null;
    }
    // A swarm commits as one action: every ready unit in the stack spends its attack, while only in-range units contribute.
    actors.forEach(u=>{u.remainingAttacks=Math.max(0,getUnitRemainingAttacks(u)-1);u.hasAttackedThisTurn=true;u.actionUsedThisTurn=true;});
    playGameSfx('spell',unit?.name||'');
    let totalDamage=0,mainHits=0,mainMisses=0,sideHits=0,sideMisses=0,ordinaryHits=0,ordinaryMisses=0;
    const stories=[],details=[];window.dttRecordUI?.begin(stories);
    const livingEnemies=cell=>(cell?.units||[]).filter(u=>Number(u.owner)!==Number(player));
    const livingForSpell=(cell,label)=>label==='인접 칸'?(cell?.units||[]):livingEnemies(cell);
    const applySpellToCell=(cell,attacker,label)=>{
      const living=livingForSpell(cell,label);if(!living.length)return false;
      const defender=living[Math.floor(Math.random()*living.length)];
      const raw=Math.floor(Number(attacker.atk||0)/2)-Number(defender.def||0);
      let damage=Math.max(0,raw),luckyRoll=null,lucky=false;
      if(raw<=0){luckyRoll=Math.floor(Math.random()*6)+1;lucky=typeof v195LuckyRollSucceeds==='function'?v195LuckyRollSucceeds(Math.floor(Number(attacker.atk||0)/2),Number(defender.def||0),luckyRoll,Math.random):luckyRoll===6;damage=lucky?1:0;}
      const before=defender.hp,revived=defender.phoenixRevived;if(damage>0){v195ApplyDamageToUnit(cell,defender,damage,attacker,player,null,label);totalDamage+=damage;}dttBattleReport.capture(stories,attacker,defender,before,luckyRoll,damage,"hit",revived);
      details.push(`${label} ${attacker.name}→${defender.name} ${damage} 피해 (⌊ATK/2⌋ ${Math.floor(attacker.atk/2)}−DEF ${defender.def}${luckyRoll!==null?`, 럭키 D6=${luckyRoll} ${lucky?'성공':'실패'}`:''})`);
      if(label==='주 대상')mainHits++;else sideHits++;
      return true;
    };
    const secondary=splashPos?board[splashPos.r]?.[splashPos.c]:null;
    for(const attacker of inRangeActors){window.__qaAttemptObserver?.(attacker,'spell-stack-loop');
      if(v201IsMage(attacker)){
        // Each target cell gets an independent roll using that cell's own distance/range.
        if(livingEnemies(target).length){
          const chance=.75*(typeof v196HitChance==='function'?v196HitChance(attacker,spellDistance,target.type):(spellDistance===1&&!attacker.hasMovedThisTurn?1:.75));
          if(Math.random()<chance){applySpellToCell(target,attacker,'주 대상');}else{dttBattleReport.capture(stories,attacker,null,0,null,0,"miss",false,target,livingEnemies(target));mainMisses++;details.push(`${attacker.name} 주 대상 영창 빗나감 (${(chance*100).toFixed(1)}%)`);}
        }
        if(secondary){
          const sideDistance=v201SpellDistance(sr,sc,splashPos.r,splashPos.c);
          {
            const chance=.75*(typeof v196HitChance==='function'?v196HitChance(attacker,sideDistance,secondary.type):(sideDistance===1&&!attacker.hasMovedThisTurn?1:.75));
            if(Math.random()<chance){if(!applySpellToCell(secondary,attacker,'인접 칸'))details.push(`${attacker.name} 인접 칸 명중 (${(chance*100).toFixed(1)}%) · 대상 없음`);}
            else{dttBattleReport.capture(stories,attacker,null,0,null,0,"miss",false,secondary,secondary.units||[]);sideMisses++;details.push(`${attacker.name} 인접 칸 영창 빗나감 (${(chance*100).toFixed(1)}%)`);}
          }
        }
      } else {
        // A non-mage in a mixed Lv.2 swarm still performs its normal attack on the main cell.
        const living=livingEnemies(target);if(!living.length)continue;
        const defender=living[Math.floor(Math.random()*living.length)];
        const chance=typeof v196HitChance==='function'?v196HitChance(attacker,ordinaryDistance,target.type):(ordinaryDistance===1&&!attacker.hasMovedThisTurn?1:.75);
        if(Math.random()>=chance){dttBattleReport.capture(stories,attacker,defender,defender.hp,null,0,"miss");ordinaryMisses++;details.push(`${attacker.name}→${defender.name} 일반 빗나감 (${(chance*100).toFixed(0)}%)`);continue;}
        ordinaryHits++;
        const raw=Number(attacker.atk)-Number(defender.def);let damage=0,roll=null;
        if(raw>0)damage=raw;else{roll=Math.floor(Math.random()*6)+1;damage=v195LuckyRollSucceeds(attacker.atk,defender.def,roll,Math.random)?1:0;}
        const before=defender.hp,revived=defender.phoenixRevived;if(damage>0){v195ApplyDamageToUnit(target,defender,damage,attacker,player,null,'일반 공격');totalDamage+=damage;}dttBattleReport.capture(stories,attacker,defender,before,roll,damage,"hit",revived);
        details.push(`${attacker.name}→${defender.name} 일반 ${damage}${roll!==null?` (럭키 D6=${roll})`:''}`);
      }
    }
    dttBattleReport.write(stories,`🔮 영창/스웜 공격: 주 대상 명중 ${mainHits} · 주 대상 실패 ${mainMisses} · 인접 칸 명중 ${sideHits} · 인접 칸 실패 ${sideMisses} · 일반 명중 ${ordinaryHits} · 일반 빗나감 ${ordinaryMisses} · 피해 합계 ${totalDamage} · ${details.join(' | ')}`,player);
    updateHUD();renderBoard();dttDeferAttack(sr,sc,tr,tc);
    if(splashPos){const el=document.querySelector(`#game-grid .cell[data-r="${splashPos.r}"][data-c="${splashPos.c}"]`);if(el){el.classList.add('v201-spell-impact');setTimeout(()=>el.classList.remove('v201-spell-impact'),380);}}
    checkWinConditions();return true;
  }

  // Preserve ordinary attacks/base interactions, but let AI casters choose a useful adjacent cell automatically.
  const v201PreviousResolveAttack=resolveUnitAttack;
  resolveUnitAttack=function(unit,sr,sc,tr,tc,player=currentPlayer,allowFriendly=false){
    const target=board[tr]?.[tc],isBase=target&&((player===1&&target.type==='base_p2')||(player===2&&target.type==='base_p1'));
    if(target&&!isBase&&!allowFriendly){
      const source=board[sr]?.[sc],distance=v201SpellDistance(sr,sc,tr,tc);
      const casters=(source?.units||[]).filter(u=>Number(u.owner)===Number(player)&&!u.isSummonTurn&&getUnitRemainingAttacks(u)>0&&v201IsMage(u)&&Math.floor(Number(u.atk||0)/2)>=1&&getEffectiveAttackRange(u,target.type)>=distance);
      if(casters.length&&(target.units||[]).some(u=>Number(u.owner)!==Number(player))){
        const splash=v201PickAISplash(tr,tc,player,casters,sr,sc);
        return v201ResolveSpellAttack(casters[0],sr,sc,tr,tc,player,splash);
      }
      // A freshly summoned mage is not allowed to fall through to the ordinary
      // attack resolver when no eligible spellcaster can act. The card/UI already
      // rejects this action; enforce the same rule at the engine entry point.
      // Keep an existing ready caster in a mixed-age stack able to act normally.
      if(v201IsMage(unit)&&unit.isSummonTurn&&!window.v140IsAmbushUnit?.(unit)&&!casters.length)return false;
      if(v201IsMage(unit)&&Math.floor(Number(unit.atk||0)/2)<1){if(!(isAI&&Number(player)===2))alert('공격력 1인 마법사는 영창 공격을 할 수 없습니다. 영창에는 공격력 2 이상이 필요합니다.');return false;}
    }
    return v201PreviousResolveAttack(unit,sr,sc,tr,tc,player,allowFriendly);
  };

  // User-facing two-step spell target selection. Normal units still use the existing click handler.
  const v201PreviousOnCellClick=onCellClick;
  onCellClick=function(r,c){
    if(v201SpellPending){return;}
    if(phase==='combat'&&activeCombatMode==='attack'&&selectedUnitCell&&!(isAI&&currentPlayer===2)){
      const {r:sr,c:sc}=selectedUnitCell,source=board[sr]?.[sc],target=board[r]?.[c],unit=source?.units?.[selectedUnitIndex??0];
      const isBase=target&&((currentPlayer===1&&target.type==='base_p2')||(currentPlayer===2&&target.type==='base_p1'));
      const hasEnemy=!!target?.units?.some(u=>Number(u.owner)!==Number(currentPlayer));
      if(unit&&target&&hasEnemy&&!isBase){
        const dist=isBase?getAttackDistance(sr,sc,r,c,target.type):v201SpellDistance(sr,sc,r,c);
        const ready=(source?.units||[]).some(u=>Number(u.owner)===Number(currentPlayer)&&!u.isSummonTurn&&getUnitRemainingAttacks(u)>0&&v201IsMage(u)&&Math.floor(Number(u.atk||0)/2)>=1&&getEffectiveAttackRange(u,target.type)>=dist);
        if(ready){v201OpenSpellPicker(sr,sc,r,c,currentPlayer);return;}
        if(v201IsMage(unit)&&Math.floor(Number(unit.atk||0)/2)<1){alert('공격력 1인 마법사는 영창 공격을 할 수 없습니다. 영창에는 공격력 2 이상이 필요합니다.');return;}
        if(v201IsMage(unit)&&!(source?.units||[]).some(u=>Number(u.owner)===Number(currentPlayer)&&!u.isSummonTurn&&getUnitRemainingAttacks(u)>0&&v201IsMage(u)&&Math.floor(Number(u.atk||0)/2)>=1&&getEffectiveAttackRange(u,target.type)>=dist)){alert(`영창 사거리 초과: 거리 ${dist}칸입니다. 이동 후 유효 사거리를 확인하세요.`);return;}
      }
    }
    return v201PreviousOnCellClick(r,c);
  };

  // Better range overlay. Out-of-range occupied cells are explicitly marked, avoiding a misleading silent target.
  const v201PreviousRenderBoard=renderBoard;
  renderBoard=function(){
    const result=v201PreviousRenderBoard.apply(this,arguments);
    const cells=Array.from(document.querySelectorAll('#game-grid .cell'));
    for(const el of cells){
      el.classList.remove('v198-range-in','v198-range-target','v201-range-in','v201-range-target','v201-range-out-target','v201-summon-spot');
      if(el.dataset.v201Title){el.title=el.dataset.v201OldTitle||'';delete el.dataset.v201Title;delete el.dataset.v201OldTitle;}
    }
    if(phase==='instant_summon_select'&&pendingSummonData?.units?.length){
      for(const el of cells){const r=Number(el.dataset.r),c=Number(el.dataset.c),cell=board[r]?.[c];if(!cell||cell.type!=='path'||!territoryContains(r,currentPlayer)||getStraightDistanceFromBase(r,c,currentPlayer)>2)continue;
        if(!canStackUnitsIntoCell(cell,pendingSummonData.units,currentPlayer))continue;
        el.classList.add('v201-summon-spot');el.dataset.v201OldTitle=el.title;el.dataset.v201Title='1';el.title='✅ 즉시 소환 가능 위치 · 클릭하면 선택한 몬스터/스웜을 소환합니다.';
      }
      return result;
    }
    if(phase!=='combat'||activeCombatMode!=='attack'||!selectedUnitCell)return result;
    const {r:sr,c:sc}=selectedUnitCell,source=board[sr]?.[sc];if(!source?.units?.length)return result;
    const shooters=source.units.filter(u=>Number(u.owner)===Number(currentPlayer)&&!u.isSummonTurn&&getUnitRemainingAttacks(u)>0);if(!shooters.length)return result;
    for(const el of cells){
      const r=Number(el.dataset.r),c=Number(el.dataset.c),target=board[r]?.[c];if(!target||target.type==='void'||(r===sr&&c===sc))continue;
      const dist=getAttackDistance(sr,sc,r,c,target.type);
      const isBase=(currentPlayer===1&&target.type==='base_p2')||(currentPlayer===2&&target.type==='base_p1');
      const distFor=u=>v201IsMage(u)&&!isBase?v201SpellDistance(sr,sc,r,c):dist;
      const inRangeShooters=shooters.filter(u=>getEffectiveAttackRange(u,target.type)>=distFor(u));
      const reachable=inRangeShooters.length>0;
      const hasEnemy=(target.units||[]).some(u=>Number(u.owner)!==Number(currentPlayer));
      const isTarget=isBase||hasEnemy;
      const maxR=Math.max(0,...shooters.map(u=>getEffectiveAttackRange(u,target.type)));
      const caster=inRangeShooters.find(v201IsMage);
      const displayDist=caster&&!isBase?v201SpellDistance(sr,sc,r,c):dist;
      let note=reachable?`사거리 안 · 거리 ${displayDist} / 유효 사거리 ${maxR}`:`사거리 밖 · 거리 ${Math.min(...shooters.map(distFor))} / 유효 사거리 ${maxR}`;
      if(caster&&!isBase){const spellDist=v201SpellDistance(sr,sc,r,c);const rangeChance=typeof v196HitChance==='function'?v196HitChance(caster,spellDist,target.type):((spellDist===1&&!caster.hasMovedThisTurn)?1:.75);note+=` · 주 대상 영창 명중 ${(rangeChance*.75*100).toFixed(1)}% · 보조 칸은 상하좌우 인접이면 사거리 무관, 명중은 별도 판정`}
      else if(reachable&&shooters.some(u=>Number(u.range)>1)){const shooter=inRangeShooters[0],chance=typeof v196HitChance==='function'?v196HitChance(shooter,distFor(shooter),target.type):((distFor(shooter)===1&&!shooter.hasMovedThisTurn)?1:.75);note+=` · 명중 ${(chance*100).toFixed(0)}% / 빗나감 ${((1-chance)*100).toFixed(0)}%`}
      el.dataset.v201OldTitle=el.title;el.dataset.v201Title='1';el.title=note;
      if(reachable){el.classList.add('v201-range-in');if(isTarget)el.classList.add('v201-range-target');}
      else if(isTarget)el.classList.add('v201-range-out-target');
    }
    return result;
  };
  // Spell impact animation only, separate from the main attack cue.
  const v201SpellStyle=document.getElementById('v201-style');if(v201SpellStyle){v201SpellStyle.textContent+='\n.v201-spell-impact{animation:v201SpellBurst .36s ease-out 1!important}@keyframes v201SpellBurst{0%{filter:brightness(1);box-shadow:inset 0 0 0 rgba(196,181,253,0)}45%{filter:brightness(1.8);box-shadow:inset 0 0 18px rgba(196,181,253,.95)}100%{filter:brightness(1);box-shadow:inset 0 0 0 rgba(196,181,253,0)}}';}

  // ---------- 5) Spell audio: a soft magical swell, respecting existing SFX enable/disable ----------
  const v201PreviousPlaySfx=playGameSfx;
  playGameSfx=function(kind,detail=''){
    if(kind==='spell'){
      const ctx=getGameSfxContext();if(!ctx)return;
      sfxTone(ctx,245,0,.23,'sine',.012,480);sfxTone(ctx,370,.045,.21,'triangle',.009,740);sfxTone(ctx,620,.10,.18,'sine',.006,990);sfxNoise(ctx,.13,.055,.0018);return;
    }
    return v201PreviousPlaySfx(kind,detail);
  };

  // ---------- 6) Monster codex: level/order sorting and category filter ----------
  function v201GetStatus(m){
    const active1=typeof v195CountActive==='function'?v195CountActive(1,m.name):0;
    const active2=typeof v195CountActive==='function'?v195CountActive(2,m.name):0;
    const cap=typeof v195MaxActive==='function'?v195MaxActive(m.level):(m.level===1?5:m.level===2?4:3);
    let status=`P1 ${active1}/${cap} · P2 ${active2}/${cap}`;
    const h1=typeof v195GetHistory==='function'?v195GetHistory(1,m.name):0;
    const h2=typeof v195GetHistory==='function'?v195GetHistory(2,m.name):0;
    if(m.level===4)status+=` · 누계 ${h1}/3·${h2}/3`;
    else if(m.level>=5)status+=` · P1 ${h1?'사용 완료':'가능'} / P2 ${h2?'사용 완료':'가능'}`;
    return status;
  }
  function v201EnsureRosterControls(){
    let wrap=document.getElementById('v195-roster-compact'),table=document.getElementById('roster-table-content');if(!wrap&&table){wrap=document.createElement('div');wrap.id='v195-roster-compact';table.parentElement.insertBefore(wrap,table);table.style.display='none';}
    if(!wrap)return null;
    wrap.classList.add('v201-roster-grid');
    let controls=document.getElementById('v201-roster-controls');
    if(!controls){controls=document.createElement('div');controls.id='v201-roster-controls';const scroller=wrap.parentElement;scroller.parentElement.insertBefore(controls,scroller);controls.innerHTML=`<label>정렬 <select id="v201-roster-sort"><option value="level-asc">레벨 낮은순</option><option value="level-desc">레벨 높은순</option><option value="name-asc">이름순</option><option value="atk-desc">공격력 높은순</option><option value="range-desc">사거리 긴순</option></select></label><label>분류 <select id="v201-roster-category"><option value="all">전체 몬스터</option><option value="마법사">마법사</option><option value="공성">공성무기</option><option value="원거리">원거리</option><option value="근접">근접</option><option value="기동">기동</option><option value="방어">방어</option><option value="지원">지원</option><option value="기본 전투">기본 전투</option></select></label><label>레벨 <select id="v139-roster-level"><option value="all">전체 레벨</option><option value="1">Lv.1</option><option value="2">Lv.2</option><option value="3">Lv.3</option><option value="4">Lv.4</option><option value="5">Lv.5</option><option value="6">Lv.6</option><option value="7">Lv.7</option><option value="8">Lv.8</option><option value="9">Lv.9</option></select></label><span id="v201-roster-count" style="font-size:10px;color:#94a3b8"></span>`;
      controls.querySelectorAll('select').forEach(sel=>sel.addEventListener('change',v201RenderRoster));
    }
    return wrap;
  }
  function v201RenderRoster(){
    const wrap=v201EnsureRosterControls();if(!wrap)return;
    const sort=document.getElementById('v201-roster-sort')?.value||'level-asc';
    const category=document.getElementById('v201-roster-category')?.value||'all';
    const levelFilter=document.getElementById('v139-roster-level')?.value||'all';
    let list=MONSTER_TYPES.filter(m=>(category==='all'||v201Categories(m).includes(category))&&(levelFilter==='all'||Number(m.level)===Number(levelFilter)));
    list.sort((a,b)=>{
      if(sort==='level-desc')return b.level-a.level||a.name.localeCompare(b.name,'ko');
      if(sort==='name-asc')return a.name.localeCompare(b.name,'ko');
      if(sort==='atk-desc')return b.atk-a.atk||b.level-a.level;
      if(sort==='range-desc')return b.range-a.range||b.level-a.level;
      return a.level-b.level||a.name.localeCompare(b.name,'ko');
    });
    wrap.innerHTML='';
    for(const m of list){
      const cats=v201Categories(m);const pills=cats.map(c=>`<span class="v201-category-pill">${c}</span>`).join('');
      const spell=m.isSpellcaster?`<div class="v195-roster-role" style="color:#c4b5fd">특성: 주 대상만 사거리 제한 · 상하좌우 인접 보조 칸은 사거리 무관 · 칸별 영창 75% × 원거리 명중률 · 공격력 1은 영창 불가 · ⌊ATK/2⌋−DEF가 0 이하이면 럭키 판정</div>`:'';
      const card=document.createElement('div');card.className='v195-roster-card';
      card.innerHTML=`<div class="v195-roster-icon">${window.dttPiece(m)}</div><div class="v195-roster-main"><div class="v195-roster-name">Lv.${m.level} ${m.name} <span style="color:#fbbf24;font-size:10px">⭐${m.cost}</span></div><div style="margin:2px 0 4px">${pills}</div><div class="v195-roster-role">${m.role||m.description||'기본 전투형'}</div><div class="v195-roster-stats"><span>HP ${m.hp}</span><span>ATK ${m.atk}</span><span>DEF ${m.def}</span><span>MOV ${m.move}</span><span>RNG ${m.range}</span></div>${spell}<div class="v195-roster-status">${v201GetStatus(m)}</div></div>`;
      wrap.appendChild(card);
    }
    const count=document.getElementById('v201-roster-count');if(count)count.textContent=`${list.length} / ${MONSTER_TYPES.length}종`;
  }
  const v201PreviousInitRoster=initRosterTable;
  initRosterTable=function(){v201PreviousInitRoster();v201RenderRoster();};
  const v201PreviousOpenCard=openMonsterCard;
  openMonsterCard=function(unit,index,r,c){
    const result=v201PreviousOpenCard(unit,index,r,c);
    if(v201IsMage(unit)){
      const hint=document.getElementById('card-action-hint');if(hint)hint.innerText=`🔮 영창 공격: 주 대상만 기본/유효 사거리 검사를 받습니다. 주 대상 상하좌우 인접 보조 칸은 사거리와 무관하게 선택할 수 있습니다. 두 칸은 각각 75% × 해당 거리의 원거리 명중률로 독립 판정되며 각 칸에 ⌊공격력/2⌋−방어력(최소 0) 피해를 줍니다. 본진 공격은 일반 본진 공격 규칙을 따릅니다.`;
    }
    return result;
  };
  const v201PreviousCostPreview=updateSummonCostPreview;
  updateSummonCostPreview=function(){
    const result=v201PreviousCostPreview();
    const idx=Number(document.getElementById('summon-monster-select')?.value),m=MONSTER_TYPES[idx];
    const card=document.getElementById('summon-monster-card-preview');
    card?.querySelector('.v201-mage-preview')?.remove();
    if(m?.isSpellcaster&&card)card.insertAdjacentHTML('beforeend',`<div class="v201-mage-preview" style="margin-top:5px;padding-top:5px;border-top:1px solid #475569;color:#c4b5fd;font-size:11px">🔮 마법사 · 영창: 주 대상만 사거리 제한 · 인접 보조 칸은 사거리 무관 · 칸별 75% × 원거리 명중률</div>`);
    return result;
  };

  // ---------- 7) AI tactical scoring understands split-power spell attacks ----------
  const v201PreviousAttackValue=v19GetAttackActionValue;
  v19GetAttackActionValue=function(sr,sc,tr,tc,player){
    const source=board[sr]?.[sc],target=board[tr]?.[tc];
    const enemyBase=target&&((player===1&&target.type==='base_p2')||(player===2&&target.type==='base_p1'));
    if(!source?.units?.length||!target||enemyBase)return v201PreviousAttackValue(sr,sc,tr,tc,player);
    const dist=v201SpellDistance(sr,sc,tr,tc);
    const casters=source.units.filter(u=>Number(u.owner)===Number(player)&&(!u.isSummonTurn||window.v140IsAmbushUnit(u))&&getUnitRemainingAttacks(u)>0&&v201IsMage(u)&&Math.floor(Number(u.atk||0)/2)>=1&&getEffectiveAttackRange(u,target.type)>=dist);
    const defenders=(target.units||[]).filter(u=>Number(u.owner)!==Number(player));
    const ordinaryReady=source.units.some(u=>Number(u.owner)===Number(player)&&(!u.isSummonTurn||window.v140IsAmbushUnit(u))&&getUnitRemainingAttacks(u)>0&&!v201IsMage(u)&&getEffectiveAttackRange(u,target.type)>=getAttackDistance(sr,sc,tr,tc,target.type));
    if(!casters.length&&!ordinaryReady)return 0;
    if(!casters.length||!defenders.length)return v201PreviousAttackValue(sr,sc,tr,tc,player);
    const chanceFor=(a,d,type)=>.75*(typeof v196HitChance==='function'?v196HitChance(a,d,type):(d===1&&!a.hasMovedThisTurn?1:.75));
    const damagePer=(a,d)=>v201MageHalfDamage(a,d);
    let main=0,mainKo=0;
    for(const a of casters)for(const d of defenders){const dm=damagePer(a,d),chance=chanceFor(a,dist,target.type);main+=chance*dm/defenders.length;if(dm>=d.hp&&dm>0)mainKo+=chance/defenders.length;}
    let bestSide=0,bestSideKo=0;
    for(const pos of v201GetSpellTargets(tr,tc,player)){
      const sideDistance=v201SpellDistance(sr,sc,pos.r,pos.c);
      const adjacent=(pos.cell.units||[]).filter(u=>Number(u.owner)!==Number(player));if(!adjacent.length)continue;
      let exp=0,ko=0;for(const a of casters){const chance=chanceFor(a,sideDistance,pos.cell.type);for(const d of adjacent){const dm=damagePer(a,d);exp+=chance*dm/adjacent.length;if(dm>=d.hp&&dm>0)ko+=chance/adjacent.length;}}
      if(exp>bestSide){bestSide=exp;bestSideKo=ko;}
    }
    const value=(main+bestSide)*2.6+(mainKo+bestSideKo)*8+Math.min(4,defenders.length)*.35;
    return Math.max(0.1,value);
  };

  // Start UI hint after the document is live, and keep spell-modal closing safe across turns.
  const v201PreviousEndCombat=endCombatPhase;
  endCombatPhase=function(){v201ClearSpellModal();return v201PreviousEndCombat.apply(this,arguments);};

  document.title=document.title.replace(/v1\.9\.10/g,'v1.9.11');
  const h1=document.querySelector('h1');if(h1)h1.textContent=h1.textContent.replace(/v1\.9\.10/g,'v1.9.11').replace(/1\.9\.10/g,'1.9.11');
  const log=document.getElementById('changelog-box');
  if(log&&!log.innerHTML.includes('ver. 1.9.11'))log.insertAdjacentHTML('afterbegin',`<b>ver. 1.9.11 (2026-10-11) - 소환 위치 표시·사거리 판정 정합성·마법사 영창</b><br>- <b>[즉시 소환]</b> 본진 앞 소환 선택 시 실제 배치 가능한 길 칸을 녹색으로 표시합니다. 같은 스웜 합체 가능 여부도 표시 조건에 반영합니다.<br>- <b>[사거리]</b> 이동 후 유효 사거리를 먼저 계산하고, 본진 공격의 최대 사거리 2 제한을 그 다음 적용합니다. 사거리 밖의 적/본진 칸도 붉은 점선으로 표시해 이동하기 전에 확인할 수 있습니다.<br>- <b>[Lv.1 위니 스웜]</b> 4마리 소환 ⭐3, 5마리 소환 ⭐4로 조정했습니다.<br>- <b>[마법사]</b> 아르케니아 잿불술사, 실반 룬지기, 아르케니아 전투술사, 실반 달그늘 궁수, 아르케니아 견습술사를 마법사 계열로 분류했습니다. 영창 성공률 75%와 원거리 명중률을 곱해 성공 여부를 판정하고, 주 대상과 선택한 상하좌우 인접 칸에서 각각 ⌊ATK/2⌋−DEF(최소 0) 피해를 적용합니다. 기존 원거리 공격보다 공격/사거리/내구도를 재분배하고 사거리 +1 보너스는 예산 계산에서 제외합니다.<br>- <b>[도감]</b> 레벨 낮은순/높은순, 이름순, 공격력순, 사거리순 정렬과 마법사/공성/원거리/근접/기동/방어/지원 분류 필터를 추가했습니다.<br><br>`);
})();
