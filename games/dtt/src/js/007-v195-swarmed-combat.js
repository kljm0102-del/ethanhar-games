
/* v1.9.5 operator patch: swarm accounting, splash counter, turn labels, AI route progress and UI compacting */
const V195_VERSION = '1.9.5';
let v195SummonHistory = {1:Object.create(null),2:Object.create(null)};
const v195OldStartGame = startGame;
const v195OldMarkMonsterSummoned = markMonsterSummoned;
const v195OldGetSummonedCount = getSummonedCount;
const v195OldHasBeenSummoned = hasBeenSummoned;
const v195OldCanSummonMore = canSummonMore;
const v195OldCanStackUnitsIntoCell = canStackUnitsIntoCell;
const v195OldUpdateSummonCountOptions = updateSummonCountOptions;
const v195OldUpdateSummonCostPreview = updateSummonCostPreview;
const v195OldInitRosterTable = initRosterTable;
const v195OldConfirmDestroySelection = confirmDestroySelection;
const v195OldActionStartDestroyPath = actionStartDestroyPath;
const v195OldUpdateActionButtons = updateActionButtons;
const v195OldLogMessage = logMessage;
const v195OldOpenRulebook = openRulebook;

function v195CountActive(player, name) {
  let n=0;
  if (!Array.isArray(board)) return 0;
  for (const row of board) for (const cell of row) for (const u of (cell.units||[])) {
    if (u.owner===player && u.name===name) n++;
  }
  return n;
}
function v195CountActiveInCell(player, name, r, c) {
  return (board[r]?.[c]?.units||[]).filter(u=>u.owner===player&&u.name===name).length;
}
function v195GetHistory(player, name) {
  return Number(v195SummonHistory[player]?.[name]||0);
}
function v195MaxActive(level) { return level===1?5:level===2?4:3; }
function v195SummonCapacity(monster, player=currentPlayer) {
  if (!monster || (player!==1&&player!==2)) return 0;
  const active=v195CountActive(player,monster.name), used=v195GetHistory(player,monster.name), cap=v195MaxActive(monster.level);
  if (monster.level<=3) return Math.max(0,cap-active);
  if (monster.level===4) {
    // Lv.4 can fill a swarm up to 3 while at least one member survives; after a wipe it cannot be revived.
    if (active===0 && used>0) return 0;
    return Math.max(0,Math.min(cap-active,3-used));
  }
  return used===0&&active===0?1:0;
}
getSummonedCount = function(name, player=currentPlayer) { return v195GetHistory(player,name); };
hasBeenSummoned = function(monster, player=currentPlayer) {
  return !monster || v195SummonCapacity(monster,player)<=0;
};
canSummonMore = function(monster,count=1,player=currentPlayer) {
  return Number.isInteger(Number(count)) && Number(count)>=1 && v195SummonCapacity(monster,player)>=Number(count);
};
markMonsterSummoned = function(units) {
  const list=Array.isArray(units)?units:[];
  v195OldMarkMonsterSummoned(list);
  for(const u of list) {
    if(!v195SummonHistory[u.owner]) v195SummonHistory[u.owner]=Object.create(null);
    v195SummonHistory[u.owner][u.name]=(v195SummonHistory[u.owner][u.name]||0)+1;
  }
};
canStackUnitsIntoCell = function(cell,newUnits,player=currentPlayer) {
  if(!cell||!newUnits?.length||newUnits.some(u=>u.owner!==player)) return false;
  const first=newUnits[0];
  if(newUnits.some(u=>u.level!==first.level||u.name!==first.name)) return false;
  if(newUnits.length>v195MaxActive(first.level)) return false;
  if(!cell.units?.length) return newUnits.length<=v195MaxActive(first.level);
  if(cell.units.some(u=>u.owner!==player||u.level!==first.level||u.name!==first.name)) return false;
  return cell.units.length+newUnits.length<=v195MaxActive(first.level);
};

// Start-of-game resets are player-specific; the existing start function still handles the board and first/second choice.
startGame = function(vsAI,diff) {
  v195SummonHistory={1:Object.create(null),2:Object.create(null)};
  v195TurnNumber=1; v195TurnSeenPlayers=new Set(); v195TurnFirstLog=true; v195TurnLastPlayer=null;
  return v195OldStartGame(vsAI,diff);
};

// Multi-summon limits and cost messaging now use available field capacity, not old per-game flags for Lv.1-3.
updateSummonCountOptions = function() {
  const sel=document.getElementById('summon-monster-select'), count=document.getElementById('summon-count-select');
  if(!sel||!count)return;
  const m=MONSTER_TYPES[Number(sel.value)]; if(!m||sel.value===''){count.innerHTML='';return;}
  const max=v195SummonCapacity(m,currentPlayer), old=Number(count.value||1);
  const options=[];
  for(let n=1;n<=max;n++) {
    let desc='';
    if(m.level===1&&n===5) desc=' · 별 5개';
    else if(m.level===2&&n===4) desc=' · 15% 할인';
    else if(m.level===3&&n===3) desc=' · 15% 할인';
    else if(m.level===4&&n===2) desc=' · 할인 없음';
    options.push(`<option value="${n}">${n}마리${desc}</option>`);
  }
  count.innerHTML=options.join('');
  if(max>0) count.value=String(Math.min(max,Math.max(1,old)));
  else count.value='';
};
updateSummonCostPreview = function() {
  const select=document.getElementById('summon-monster-select'); if(!select||!select.options.length)return;
  const m=MONSTER_TYPES[Number(select.value)]; if(!m||select.value==='')return;
  const count=Number(document.getElementById('summon-count-select')?.value||1);
  const cost=calculateSummonCost(m,count), available=getAvailableStars(getActivePlayerObject());
  const capacity=v195SummonCapacity(m,currentPlayer);
  const card=document.getElementById('summon-monster-card-preview');
  const special=m.name==='잿불날개 박쥐'?' · 특성: 25% 확률로 다른 적 최대 2체에 방어 무시 1 피해':'';
  if(card)card.innerHTML=`<div style="display:flex;align-items:flex-start;gap:9px"><span style="font-size:26px">${window.dttPiece(m)}</span><div><b style="color:#38bdf8">[Lv.${m.level}] ${m.name}</b><br><span style="font-size:12px;color:#cbd5e1">❤️ HP:${m.hp} | ⚔️ ATK:${m.atk} | 🛡️ DEF:${m.def} | 👟 MOV:${m.move} | 🎯 RNG:${m.range}</span><br><span style="font-size:11px;color:#cbd5e1">${m.role||m.description||'기본 전투형'}${special}</span></div></div>`;
  const preview=document.getElementById('summon-cost-preview');
  if(preview)preview.innerHTML=`보유 별: <b style="color:#facc15">⭐${formatPlayerStars(getActivePlayerObject())}</b>　선택: <b>Lv.${m.level} ${m.name} ×${count}</b><br>총 비용: <b style="color:${cost<=available?'#facc15':'#f87171'};font-size:16px">⭐${cost}</b> <span style="color:${cost<=available?'#86efac':'#f87171'}">${cost<=available?'소환 가능':`별 부족 (${available}/${cost})`}</span><br><span style="font-size:11px;color:#94a3b8">필드 운용 한도 ${v195MaxActive(m.level)}마리 · 현재 ${v195CountActive(currentPlayer,m.name)}마리 · 추가 소환 가능 ${capacity}마리${m.level>=5?' · 단일 소환, 스웜 할인 없음':m.level===4?' · 최대 3회까지 생존 중 보충, 전멸 후 재사용 불가':''}</span>`;
  const btn=document.getElementById('btn-confirm-summon');if(btn){btn.disabled=cost>available||capacity<count;btn.style.opacity=btn.disabled?'.45':'1';btn.title=capacity<count?'해당 몬스터의 추가 운용 한도에 도달했습니다.':cost>available?'보유 별이 부족합니다.':'';}
};

// Fix the last-v1.9.4 summon-cost helper so no higher-tier discount/surcharge can reappear.
calculateSummonCost = function(monster,count) {
  if(!monster||!Number.isInteger(Number(count))||count<1)return Infinity;
  count=Number(count); const raw=monster.cost*count;
  if(monster.level>=5)return count===1?raw:Infinity;
  if(monster.level===4)return count<=2?raw:Infinity;
  if(monster.level===1&&count===5)return raw;
  if(monster.level===2&&count===4)return Math.max(1,Math.round(raw*0.85));
  if(monster.level===3&&count===3)return Math.max(1,Math.round(raw*0.85));
  return count>1?Math.max(1,Math.round(raw*0.75))+(count===4?monster.level:0):raw;
};

// One existing Lv.3 unit becomes the accessible anti-swarm answer: lower ATK to pay for a situational splash trait.
const v195FlameBat=MONSTER_TYPES.find(m=>m.name==='잿불날개 박쥐');
if(v195FlameBat&&!v195FlameBat.v195SplashAdjusted) {
  v195FlameBat.atk=Math.max(1,Number(v195FlameBat.atk||1)-1);
  v195FlameBat.maxHp=v195FlameBat.maxHp||v195FlameBat.hp;
  v195FlameBat.antiSwarmSplash={chance:0.25,targets:2,damage:1,ignoreDefense:true};
  v195FlameBat.role='스웜 카운터 · 25% 확률로 다른 적 최대 2체에 방어 무시 1 피해';
  v195FlameBat.v195SplashAdjusted=true;
}
function v195LuckyProbability(atk,def) {
  const gap=Number(def)-Number(atk);
  if(gap<0)return 1;
  if(gap===0)return 2/6;
  if(gap===1)return 1/4;
  return 1/6;
}
function v195LuckyRule(atk,def) {
  const gap=Number(def)-Number(atk);
  if(gap<0)return 'ATK가 DEF보다 높음: 일반 피해';
  if(gap===0)return '동일 능력치: 주사위 5·6 (33.3%)';
  if(gap===1)return 'DEF +1: 주사위 5면 50%, 6이면 100% (실질 25%)';
  return 'DEF가 ATK보다 2 이상 높음: 주사위 6 (16.7%)';
}
function v195LuckyRollSucceeds(atk,def,roll,rng=Math.random) {
  const gap=Number(def)-Number(atk);
  if(gap<0)return true;
  if(gap===0)return roll>=5;
  if(gap===1)return roll===6||(roll===5&&rng()<0.5);
  return roll===6;
}
v194LuckySuccess = function(atk,def,roll) { return v195LuckyRollSucceeds(atk,def,roll,Math.random); };
v194LuckyRule = v195LuckyRule;
v19ExpectedDamage = function(attackers,defender) {
  let dist=[1];
  for(const a of attackers||[]) {
    const raw=Number(a.atk)-Number(defender.def);
    if(raw>0) { const next=Array(dist.length+raw).fill(0); for(let i=0;i<dist.length;i++)next[i+raw]+=dist[i]; dist=next; }
    else { const p=v195LuckyProbability(a.atk,defender.def);const next=Array(dist.length+2).fill(0);for(let i=0;i<dist.length;i++){next[i]+=dist[i]*(1-p);next[i+1]+=dist[i]*p;}dist=next; }
  }
  let expected=0,ko=0;for(let d=0;d<dist.length;d++){expected+=Math.min(d,Math.max(0,defender.hp))*dist[d];if(d>=defender.hp)ko+=dist[d];}
  return {expectedDamage:expected,koProbability:ko};
};

function v195ApplyDamageToUnit(targetCell,defender,damage,attacker,player,detailList,tag='') {
  defender.hp-=damage;
  if(detailList)detailList.push(`${attacker.name} → ${defender.name}${tag?`(${tag})`:''}: ${damage} 피해`);
  if(defender.hp<=0) {
    playGameSfx('death',defender.name);
    logMessage(`💀 ${defender.name} 파괴`,player);
    // DT-004: remove the deceased piece before calculating its species' remaining live status.
    const ix=targetCell.units.indexOf(defender);if(ix>=0)targetCell.units.splice(ix,1);
    const st=uniqueMonsterStates[defender.name];
    if(st){st.isAlive=board.some(row=>row.some(cell=>(cell.units||[]).some(u=>u.name===defender.name&&Number(u.hp)>0)));st.cooldown=0;}
  }
}
resolveUnitAttack = function(unit,sr,sc,tr,tc,player=currentPlayer,allowFriendly=false) {
  const src=board[sr]?.[sc],target=board[tr]?.[tc];if(!src?.units?.length||!target)return false;
  const isEnemyBase=(player===1&&target.type==='base_p2')||(player===2&&target.type==='base_p1');
  const isOwnBase=(player===1&&target.type==='base_p1')||(player===2&&target.type==='base_p2');if(isOwnBase)return false;
  const distance=getAttackDistance(sr,sc,tr,tc,target.type), stackActors=src.units.filter(u=>u.owner===player);
  const attackers=stackActors.filter(u=>(!isEnemyBase||!(u.isSummonTurn&&window.v140IsAmbushUnit(u)))&&getEffectiveAttackRange(u,target.type)>=distance&&getUnitRemainingAttacks(u)>0);
  if(!attackers.length)return false;
  if(isEnemyBase&&src.units.some(u=>u.baseAttackUsedThisTurn)){logMessage('이 스웜은 이번 턴에 이미 본진을 공격했습니다.',player);return false;}
  const friendly=!isEnemyBase&&((target.units||[]).some(u=>u.owner===player));
  if(!isEnemyBase&&!((target.units||[]).some(u=>allowFriendly?u.owner===player:u.owner!==player)))return false;
  // One selected target cell still consumes one stack attack action; every participating actor independently picks a living target in that stack.
  stackActors.filter(u=>getUnitRemainingAttacks(u)>0).forEach(u=>{u.remainingAttacks=Math.max(0,getUnitRemainingAttacks(u)-1);u.hasAttackedThisTurn=true;u.actionUsedThisTurn=true;});
  playGameSfx('attack',unit.name);
  if(isEnemyBase) {
    const enemy=player===1?p2:p1;enemy.hp=Math.max(0,enemy.hp-1);enemy.baseRewardStars=Math.min(2,Math.max(0,Number(enemy.baseRewardStars||0))+1);src.units.forEach(u=>u.baseAttackUsedThisTurn=true);
    const reward=enemy.baseRewardStars<2?'별도 본진 보상 +1⭐':'별도 본진 보상 별 한도(2)에 도달';
    logMessage(`🚨 본진 피격! P${player===1?2:1} 본진 HP ${enemy.hp}/3 · ${reward} (${formatPlayerStars(enemy)})`,player);
  } else {
    const detail=[]; let totalDamage=0, hits=0, splashHits=0;
    const eligible=()=> (target.units||[]).filter(u=>allowFriendly?u.owner===player:u.owner!==player);
    for(const attacker of attackers) {
      const living=eligible(); if(!living.length)break;
      const defender=living[Math.floor(Math.random()*living.length)];
      const raw=Number(attacker.atk)-Number(defender.def); let damage=0,roll=null,secondaryRoll=null;
      if(raw>0)damage=raw;
      else {roll=Math.floor(Math.random()*6)+1;const rng=()=>Math.random();damage=v195LuckyRollSucceeds(attacker.atk,defender.def,roll,rng)?1:0;}
      totalDamage+=damage;hits++;
      const rollText=roll===null?'':` · D6=${roll}${roll===5&&Number(defender.def)-Number(attacker.atk)===1?` + 50% 판정 ${damage?'성공':'실패'}`:''}`;
      detail.push(`${attacker.name}→${defender.name} ${raw>0?`일반 ${damage}`:`럭키 ${damage}`}${rollText}`);
      if(damage>0)v195ApplyDamageToUnit(target,defender,damage,attacker,player,null);
      // Flame Bat: 25% proc, up to two different secondary defenders, one defense-ignoring damage each.
      const splash=attacker.antiSwarmSplash;
      if(splash&&eligible().some(u=>u!==defender)&&Math.random()<splash.chance) {
        const splashed=new Set([defender]);
        for(let i=0;i<splash.targets;i++) {
          const others=eligible().filter(u=>!splashed.has(u));if(!others.length)break;
          const secondary=others[Math.floor(Math.random()*others.length)];splashed.add(secondary);
          v195ApplyDamageToUnit(target,secondary,splash.damage,attacker,player,null,'스플래시');
          totalDamage+=splash.damage;splashHits++;detail.push(`${attacker.name} 스플래시→${secondary.name} +${splash.damage}`);
        }
      }
    }
    logMessage(`${friendly?'🟠 아군 공격':'⚔️ 스웜 분산 공격'}: ${hits}개체 공격 · 총 피해 ${totalDamage}${splashHits?` (스플래시 ${splashHits}회)`:''} · ${detail.join(' | ')}`,player);
  }
  updateHUD();renderBoard();dttDeferAttack(sr,sc,tr,tc);checkWinConditions();return true;
};

// Keep the probability/expected-value model aligned with the live roll rules and per-attacker random targeting.



// Operator simulator summon rules now mirror each player's active swarm cap; no mixed-name stacks.


// Patch the older candidate builder's batch cap to use per-player lifetime counts and active field count.


// Keep cooldown rules identical in the live game and the independent operator simulator.
confirmDestroySelection = function() {
  if(phase!=='destroy_path'||destroySelection.length<1)return;
  const p=getActivePlayerObject();if(p.destroyCooldown>0){cancelDestroySelection();return;}
  const selected=[...destroySelection];let destroyed=0;
  selected.forEach(({r,c})=>{if(isDestructiblePath(r,c)){board[r][c].type='empty';board[r][c].createdBy=null;board[r][c].lastCreated=false;destroyed++;}});
  if(!destroyed){cancelDestroySelection();return;}
  lastCreatedCells=lastCreatedCells.filter(pos=>!selected.some(q=>q.r===pos.r&&q.c===pos.c));
  // Counter ticks down at the start of each own turn: 3 -> 2 -> 1 -> 0 means two full own turns are blocked.
  p.destroyCooldown=3;destroySelection=[];document.getElementById('destroy-selection-panel').style.display='none';
  finishActionAndAutoTransition(`[길 파괴] ${destroyed}칸 파괴 (다음 2번의 내 턴은 길 파괴 불가)`);
  updateHUD();
};


// The count is decremented at the start of a player's own turn, never on the opponent's turn.

// Smaller turn separator: one continuous fine rule with a gold TURN label; a turn consists of both players acting once.
let v195TurnNumber=1, v195TurnSeenPlayers=new Set(), v195TurnFirstLog=true, v195TurnLastPlayer=null;
logMessage=function(msg,type='sys') {
  const box=document.getElementById('game-log');if(!box)return;
  const p=currentPlayer;
  if(v195TurnFirstLog) {
    v195TurnFirstLog=false;v195TurnSeenPlayers=new Set([p]);v195TurnLastPlayer=p;
    box.insertAdjacentHTML('beforeend',`<div class="v195-turn-divider"><span></span><b>TURN ${v195TurnNumber}</b><span></span></div>`);
  } else if(p!==v195TurnLastPlayer) {
    if(v195TurnSeenPlayers.size===2) {
      v195TurnNumber++;v195TurnSeenPlayers=new Set([p]);
      box.insertAdjacentHTML('beforeend',`<div class="v195-turn-divider"><span></span><b>TURN ${v195TurnNumber}</b><span></span></div>`);
    } else v195TurnSeenPlayers.add(p);
    v195TurnLastPlayer=p;
  }
  v194OriginalLogMessage(msg,type);
};

// Non-blocking in-game notices keep the audio context from being paused by native alert dialogs.
(function installV195Notice(){
  const style=document.createElement('style');style.id='v195-style';style.textContent=`
    .v195-turn-divider{display:flex;align-items:center;gap:10px;margin:9px 2px 6px;color:#fde68a;font-size:11px;font-weight:800;letter-spacing:1.4px;line-height:1;white-space:nowrap;background:transparent}
    .v195-turn-divider span{height:1px;flex:1;min-width:12px;background:linear-gradient(90deg,rgba(100,116,139,.12),rgba(148,163,184,.8),rgba(100,116,139,.12))}
    #v195-notice{position:fixed;z-index:20000;top:16px;left:50%;transform:translateX(-50%);width:min(680px,calc(100vw - 24px));display:none;background:rgba(15,23,42,.97);border:1px solid #64748b;border-left:4px solid #38bdf8;border-radius:10px;padding:12px 40px 12px 14px;color:#e2e8f0;box-shadow:0 12px 40px rgba(0,0,0,.4);font-size:13px;line-height:1.45;white-space:pre-wrap}
    #v195-notice button{position:absolute;right:8px;top:6px;background:transparent;padding:3px 7px;color:#cbd5e1;font-size:17px}
    #roster-modal .modal-box{width:min(1020px,96vw)!important;max-width:1020px!important}
    #v195-roster-compact{max-height:390px;overflow-y:auto;padding:2px 4px 7px}
    .v195-roster-level{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:7px;margin-bottom:11px}
    .v195-roster-level-title{grid-column:1/-1;padding:4px 7px;border-bottom:1px solid #334155;color:#93c5fd;font-size:12px;font-weight:800;margin-top:5px}
    .v195-roster-card{min-width:0;background:rgba(15,23,42,.75);border:1px solid #334155;border-radius:8px;padding:7px 8px;display:flex;gap:7px;align-items:flex-start}
    .v195-roster-icon{font-size:22px;line-height:1.2;flex:0 0 24px;text-align:center}
    .v195-roster-main{min-width:0;flex:1;font-size:11px;line-height:1.35;color:#e2e8f0}
    .v195-roster-name{font-size:12px;font-weight:800;color:#f8fafc;overflow-wrap:anywhere}
    .v195-roster-role{font-size:10px;color:#94a3b8;margin:2px 0 4px;line-height:1.3}
    .v195-roster-stats{display:flex;gap:3px;flex-wrap:wrap}
    .v195-roster-stats span{background:#1e293b;border-radius:4px;padding:2px 4px;white-space:nowrap}
    .v195-roster-status{margin-top:4px;color:#86efac;font-size:10px}
    #v195-combat-prob{border:1px solid #334155;border-radius:9px;padding:9px;margin:7px 0 10px;background:rgba(15,23,42,.55)}
    #v195-combat-prob .v195-prob-controls{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
    #v195-combat-prob label{font-size:10px;color:#94a3b8;display:block}
    #v195-combat-prob select{width:100%;margin-top:3px;background:#0f172a;color:#e2e8f0;border:1px solid #475569;border-radius:5px;padding:5px;font-size:11px}
    #v195-prob-result{font-size:12px;line-height:1.45;color:#e2e8f0;margin-top:7px}
    .v195-bgm-row{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
    @media(max-width:600px){#v195-combat-prob .v195-prob-controls{grid-template-columns:1fr}#v195-roster-compact{max-height:340px}.v195-roster-level{grid-template-columns:1fr}}
  `;document.head.appendChild(style);
  if(!document.getElementById('v195-notice')){const el=document.createElement('div');el.id='v195-notice';el.setAttribute('role','status');el.innerHTML='<button type="button" aria-label="닫기">×</button><div class="v195-notice-text"></div>';document.body.appendChild(el);el.querySelector('button').onclick=()=>{el.style.display='none';};}
  const notice=document.getElementById('v195-notice');let noticeTimer=null;
  window.alert=function(message){
    if(!notice)return;
    notice.querySelector('.v195-notice-text').textContent=String(message??'');notice.style.display='block';
    if(noticeTimer)clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>{notice.style.display='none';},6500);
  };
})();

// A plucked folk-loop with strummed mandolin-like chords, oom-pah bass and a lilting 6/8 rhythm.
let v195BgmEnabled=false,v195BgmContext=null,v195BgmTimer=null,v195BgmTick=0,v195BgmVolume=0.33;
const v195Melody=[67,71,74,79,76,74,71,69,71,74,79,81,79,76,74,71,67,71,74,76,74,71,69,67,64,67,72,76,74,72,71,67,69,72,76,81,79,76,72,69,67,71,74,79,76,74,71,69];
const v195ChordProgression=[[55,59,62],[50,54,57],[52,55,59],[48,52,55],[55,59,62],[50,54,57],[48,52,55],[50,54,57]];
function v195MidiFreq(n){return 440*Math.pow(2,(n-69)/12);}
function v195Pluck(freq,when,dur,vol,flavor='triangle'){
  const ctx=v195BgmContext;if(!ctx)return;const osc=ctx.createOscillator(),osc2=ctx.createOscillator(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();
  osc.type=flavor;osc.frequency.setValueAtTime(freq,when);osc2.type='triangle';osc2.frequency.setValueAtTime(freq*1.004,when);
  filter.type='lowpass';filter.frequency.setValueAtTime(flavor==='sawtooth'?1900:2600,when);filter.Q.value=.6;
  gain.gain.setValueAtTime(.0001,when);gain.gain.linearRampToValueAtTime(Math.max(.0001,v195BgmVolume*vol),when+.008);gain.gain.exponentialRampToValueAtTime(Math.max(.0001,v195BgmVolume*vol*.34),when+.065);gain.gain.exponentialRampToValueAtTime(.0001,when+dur);
  osc.connect(filter);osc2.connect(filter);filter.connect(gain);gain.connect(ctx.destination);osc.start(when);osc2.start(when);osc.stop(when+dur+.015);osc2.stop(when+dur+.015);
}
function v195ScheduleBgmBar(){
  if(!v195BgmEnabled)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  try{
    if(!v195BgmContext)v195BgmContext=new AC();const ctx=v195BgmContext;if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    const beat=.285, barDuration=beat*6, start=ctx.currentTime+.045, bar=Math.floor(v195BgmTick/6)%v195ChordProgression.length;
    // Six eighth-note ticks per jig bar; each melody note is short and plucked.
    for(let i=0;i<6;i++){
      const idx=(v195BgmTick+i)%v195Melody.length, t=start+i*beat, note=v195Melody[idx];
      v195Pluck(v195MidiFreq(note),t,beat*.92,(i===0||i===3)?.29:.22,'triangle');
      // Add a quiet fifth/third harmony on the stronger beats for a pub-folk texture.
      if(i===0||i===3)v195Pluck(v195MidiFreq(note-12),t+.012,beat*1.25,.14,'sine');
      // Alternating bass and three-note lute chord strums.
      if(i===0||i===3){const chord=v195ChordProgression[bar],root=chord[0]-12;v195Pluck(v195MidiFreq(root),t,.42,.31,'triangle');}
      if(i===1||i===2||i===4||i===5){const chord=v195ChordProgression[bar];const tones=[chord[0]+12,chord[1]+12,chord[2]+12];tones.forEach((n,j)=>v195Pluck(v195MidiFreq(n),t+j*.022,.20,.065,'triangle'));}
    }
    v195BgmTick+=6;v195BgmTimer=setTimeout(v195ScheduleBgmBar,barDuration*1000-12);
  }catch(e){console.warn('BGM:',e);}
}
function toggleV195Bgm(){v195BgmEnabled=!v195BgmEnabled;const b=document.getElementById('v195-bgm-toggle');if(b)b.textContent=v195BgmEnabled?'🎻 선술집 BGM 켜짐':'🎵 선술집 BGM 꺼짐';if(v195BgmTimer)clearTimeout(v195BgmTimer);if(v195BgmEnabled){v195BgmTick=0;v195ScheduleBgmBar();}}
function setV195BgmVolume(value){v195BgmVolume=Math.max(0,Math.min(.4,Number(value)/100));}
function v195InstallBgmControls(){
  const host=document.getElementById('sfx-toggle')?.parentElement;if(!host)return;
  document.getElementById('v194-bgm-toggle')?.remove();document.getElementById('v194-bgm-volume')?.parentElement?.remove();
  if(!document.getElementById('v195-bgm-toggle')){
    const wrap=document.createElement('div');wrap.className='v195-bgm-row';wrap.style.cssText='display:flex;align-items:center;gap:5px';
    const btn=document.createElement('button');btn.id='v195-bgm-toggle';btn.textContent='🎵 선술집 BGM 꺼짐';btn.style.cssText='background:#6d28d9;padding:4px 8px;margin:0;font-size:11px;white-space:nowrap';btn.onclick=toggleV195Bgm;
    const label=document.createElement('label');label.style.cssText='display:flex;align-items:center;gap:3px;color:#cbd5e1;font-size:10px;white-space:nowrap';label.innerHTML='BGM <input id="v195-bgm-volume" type="range" min="0" max="40" value="12" style="width:58px;margin:0" />';label.querySelector('input').addEventListener('input',e=>setV195BgmVolume(e.target.value));
    wrap.append(btn,label);host.insertBefore(wrap,host.firstChild);
  }
}
// Install the sound controls for each new game.
const v195CurrentStartGame=startGame;
startGame=function(vsAI,diff){
  const res=v195CurrentStartGame(vsAI,diff);const old=document.getElementById('v195-bgm-toggle');if(old)old.textContent='🎵 선술집 BGM 꺼짐';v195InstallBgmControls();return res;
};

// Compact atlas grouped into responsive cards, with live per-player usage and an in-page duel odds calculator.
function v195RenderCombatOdds(){
  const aSel=document.getElementById('v195-atk-monster'),dSel=document.getElementById('v195-def-monster'),nSel=document.getElementById('v195-atk-count'),out=document.getElementById('v195-prob-result');
  if(!aSel||!dSel||!nSel||!out)return;
  const a=MONSTER_TYPES[Number(aSel.value)],d=MONSTER_TYPES[Number(dSel.value)],n=Number(nSel.value||1);if(!a||!d)return;
  const raw=a.atk-d.def,p=v195LuckyProbability(a.atk,d.def),pAny=raw>0?1:1-Math.pow(1-p,n),exp=n*(raw>0?raw:p);
  const splash=a.antiSwarmSplash?`<br><b style="color:#fb923c">스웜 특성:</b> 스플래시 발동 ${(a.antiSwarmSplash.chance*100).toFixed(0)}% · 발동 시 다른 적 최대 ${a.antiSwarmSplash.targets}체에 각각 ${a.antiSwarmSplash.damage} 피해 (방어 무시)`:'';
  out.innerHTML=`<b style="color:#7dd3fc">${a.icon} ${a.name} → ${d.icon} ${d.name}</b> <span style="color:#94a3b8">(${n}개체가 모두 사거리 내에 있다고 가정)</span><br>공격력/방어력: ${a.atk}/${d.def} · 기본 피해: <b>${raw>0?raw:0}</b> ${raw<=0?`· 럭키 1회 성공 확률: <b>${(p*100).toFixed(1)}%</b> (${v195LuckyRule(a.atk,d.def)})`:''}<br>한 번의 스웜 공격에서 적어도 1회 기본 피해가 발생할 확률: <b>${(pAny*100).toFixed(1)}%</b><br>전체 기대 피해(HP 초과·대상 사망에 따른 낭비 제외 전): <b>${exp.toFixed(2)}</b>${splash}<br><span style="color:#94a3b8;font-size:10px">실전에서는 대상이 무작위로 나뉘고 각 대상의 현재 HP·방어력·생존 여부에 따라 결과가 달라집니다. 확률은 이론값입니다.</span>`;
}
function v195EnsureOddsPanel(){
  const modal=document.querySelector('#roster-modal .modal-box');if(!modal||document.getElementById('v195-combat-prob'))return;
  const p=modal.querySelector('p');if(p)p.textContent='Lv.1~2는 각각 한 칸에 최대 5/4마리까지 둘 수 있고, 녹슨창 해골병는 6마리 특례가 있습니다. Lv.3은 플레이어별 종당 경기 누적 4개체입니다. Lv.4는 양측 합산 종당 누적 3개체(한 번에 최대 2마리)이며 동종 생존 무리 중에만 보충하고 전멸 후 재소환할 수 없습니다. Lv.5는 플레이어별 종당 1회, Lv.6~8은 양측 합산 종당 1회입니다. 일반 Lv.9는 직접 소환 잠금, 대군체 슬라임은 융합 전용입니다.';
  const wrap=document.createElement('div');wrap.id='v195-combat-prob';
  wrap.innerHTML=`<div style="font-weight:800;color:#38bdf8;font-size:12px;margin-bottom:6px">⚔️ 몬스터 대 몬스터 피격 확률 계산기</div><div class="v195-prob-controls"><label>공격 몬스터<select id="v195-atk-monster"></select></label><label>방어 몬스터<select id="v195-def-monster"></select></label><label>공격에 참여하는 스웜 수<select id="v195-atk-count"><option value="1">1마리</option><option value="2">2마리</option><option value="3">3마리</option><option value="4">4마리</option><option value="5">5마리</option></select></label></div><div id="v195-prob-result"></div>`;
  if(p)p.insertAdjacentElement('afterend',wrap);else modal.insertBefore(wrap,modal.firstChild);
  const a=wrap.querySelector('#v195-atk-monster'),d=wrap.querySelector('#v195-def-monster');
  MONSTER_TYPES.forEach((m,i)=>{const opt1=new Option(`Lv.${m.level} ${m.name} (ATK ${m.atk})`,String(i));a.add(opt1);const opt2=new Option(`Lv.${m.level} ${m.name} (DEF ${m.def}, HP ${m.hp})`,String(i));d.add(opt2);});
  const ai=MONSTER_TYPES.findIndex(m=>m.name==='잿불날개 박쥐'),di=MONSTER_TYPES.findIndex(m=>m.name==='드워프 강철파수꾼');if(ai>=0)a.value=String(ai);if(di>=0)d.value=String(di);
  [a,d,wrap.querySelector('#v195-atk-count')].forEach(el=>el.addEventListener('change',v195RenderCombatOdds));v195RenderCombatOdds();
}
initRosterTable=function(){
  // Retain the original table hidden as a compatibility fallback, and draw the compact grid beside it.
  v195OldInitRosterTable();
  const table=document.getElementById('roster-table-content');if(!table)return;
  table.style.display='none';
  let wrap=document.getElementById('v195-roster-compact');
  if(!wrap){wrap=document.createElement('div');wrap.id='v195-roster-compact';table.parentElement.insertBefore(wrap,table);}
  wrap.innerHTML='';
  for(let level=1;level<=9;level++){
    const group=document.createElement('div');group.className='v195-roster-level';
    const title=document.createElement('div');title.className='v195-roster-level-title';title.textContent=`레벨 ${level} · ${MONSTER_TYPES.filter(m=>m.level===level).length}종`;group.appendChild(title);
    MONSTER_TYPES.filter(m=>m.level===level).forEach(m=>{
      const p1=v195CountActive(1,m.name),p2=v195CountActive(2,m.name),cap=v195MaxActive(m.level),h1=v195GetHistory(1,m.name),h2=v195GetHistory(2,m.name);
      let status=`P1 ${p1}/${cap} · P2 ${p2}/${cap}`;
      if(m.level===4)status+=` · 소환 누계 P1 ${h1}/3 / P2 ${h2}/3`;
      else if(m.level>=5)status+=` · 사용 P1 ${h1? '완료':'가능'} / P2 ${h2?'완료':'가능'}`;
      const card=document.createElement('div');card.className='v195-roster-card';
      const special=m.name==='잿불날개 박쥐'?'<div class="v195-roster-role" style="color:#fb923c">특성: 25% 확률로 다른 적 최대 2체에 방어 무시 1 피해</div>':'';
      card.innerHTML=`<div class="v195-roster-icon">${window.dttPiece(m)}</div><div class="v195-roster-main"><div class="v195-roster-name">Lv.${m.level} ${m.name} <span style="color:#fbbf24;font-size:10px">⭐${m.cost}</span></div><div class="v195-roster-role">${m.role||m.description||'기본 전투형'}</div><div class="v195-roster-stats"><span>HP ${m.hp}</span><span>ATK ${m.atk}</span><span>DEF ${m.def}</span><span>MOV ${m.move}</span><span>RNG ${m.range}</span></div>${special}<div class="v195-roster-status">${status}</div></div>`;
      group.appendChild(card);
    });
    wrap.appendChild(group);
  }
  v195EnsureOddsPanel();
};
openRosterModal=function(){closeAllModals();initRosterTable();const modal=document.getElementById('roster-modal');if(modal)modal.style.display='flex';v195EnsureOddsPanel();v195RenderCombatOdds();};

// Rulebook description reflects the new swarm, odds and path-destroy rules without replacing the entire page help.
openRulebook=function(){v195OldOpenRulebook();const el=document.getElementById('rulebook-content');if(!el)return;const note=document.createElement('div');note.innerHTML=`<hr style="border-color:#334155;margin:12px 0"><h3 style="color:#38bdf8">v1.9.5 추가 규칙</h3><p>• 한 스웜은 같은 이름·같은 레벨·같은 소유자의 몬스터만 포함합니다. 일반 스웜의 레벨별 운용 한도는 Lv.1/2/3/4에서 각각 5/4/3/3마리이며, 녹슨창 해골병는 예외적으로 최대 6마리입니다. Lv.1~3은 전멸 후 다시 소환할 수 있고, Lv.4는 생존 중에만 최대 3마리까지 보충할 수 있습니다. Lv.5 이상은 양측 합산으로 종당 한 게임에 1회만 소환할 수 있습니다.</p><p>• 스웜 공격 시 각 공격 개체는 대상 스웜의 살아 있는 개체 중 무작위 대상을 따로 선택합니다. 공격력과 방어력이 같으면 럭키스트라이크는 주사위 5·6(33.3%), 방어력이 1 높으면 5에서 50% / 6에서 100%(실질 25%), 2 이상 높으면 6에서만 성공(16.7%)입니다.</p><p>• 길 파괴 후에는 다음 두 번의 내 턴 동안 다시 파괴할 수 없습니다. AI는 길이 꺾인 경우에도 실제 연결 경로를 따라 전진하며 본진 공격을 시도합니다.</p>`;el.appendChild(note);};

// Ensure ordinary sound control and a new tavern loop remain available after returning from modals.
setTimeout(v195InstallBgmControls,0);

// Version string and changelog title update.
document.title=document.title.replace(/v1\.9\.4/g,'v1.9.5');
const v195TopTitle=document.querySelector('h1');if(v195TopTitle)v195TopTitle.textContent=v195TopTitle.textContent.replace(/1\.9\.4/g,'1.9.5');
const v195Changelog=document.getElementById('changelog-box');
if(v195Changelog&&!v195Changelog.innerHTML.includes('ver. 1.9.5')){
  v195Changelog.insertAdjacentHTML('afterbegin',`<b>ver. 1.9.5 (2026-10-11) - 스웜 분산 공격·소환 한도·AI 전진·도감 정리</b><br>- <b>[전투]</b> 스웜 공격은 개체별로 방어 스웜의 생존 개체를 무작위로 선택합니다. 럭키 확률은 ATK=DEF 시 5·6(33.3%), DEF=ATK+1 시 5에서 50%·6에서 100%(실질 25%), DEF가 2 이상 높을 때는 6에서만(16.7%)입니다.<br>- <b>[스웜]</b> Lv.1/2/3/4의 플레이어별 종별 운용 한도 5/4/3/3, 모든 스웜은 같은 몬스터 이름만 허용. Lv.1~3은 전멸 후 재소환 가능, Lv.4는 생존 중 보충만 가능하고 전멸 후 재사용 불가, Lv.5+는 플레이어별 종당 1회입니다.<br>- <b>[카운터]</b> Lv.3 잿불날개 박쥐의 공격력을 1 낮추고, 공격마다 25% 확률로 대상 스웜의 다른 적 최대 2체에 방어 무시 1 피해를 주는 스플래시 특성을 추가했습니다.<br>- <b>[쿨타임]</b> 길 파괴 뒤 다음 두 번의 내 턴은 파괴 불가. Lv.5 간이 전개도는 기본 쿨타임보다 1회 더 긴 제한을 적용합니다.<br>- <b>[AI]</b> 꺾인 길을 따라 본진 방향으로 이동하는 경로 평가를 개선하고, 막히더라도 연결된 길을 우회하도록 전진 행동을 보완했습니다.<br>- <b>[화면/사운드]</b> 도감을 반응형 카드형으로 압축하고 전투 확률 계산기를 추가했습니다. 5마리 스웜은 아이콘 1개와 수량 뱃지로 표시해 칸 밖으로 튀어나오지 않습니다. 로그는 얇은 선과 TURN 번호로 구분하며, 안내는 비차단 알림으로 바꿔 BGM이 끊기는 현상을 줄였습니다. 합성 BGM은 더 리드미컬한 류트/만돌린풍 선술집 민속음악으로 교체했습니다.<br><br>`);
}

// AI summon choices must obey the live level-specific legal summon methods and player-specific limits.
getLegalSummonOptions = function(player,stars) {
  const out=[], nets=getAIValidNetPlacement(OFFICIAL_CUBE_NETS,player,'summon'), minis=getAIValidNetPlacement(MINI_CUBE_NETS,player,'summon');
  for(const m of MONSTER_TYPES) {
    if(m.cost>stars||!canSummonMore(m,1,player))continue;
    const methods=[];
    if(m.level<=3)methods.push({method:'instant',places:getAIInstantCells(player,m)});
    if(m.level===4){methods.push({method:'instant',places:getAIInstantCells(player,m)});methods.push({method:'net',places:nets});}
    if(m.level===5)methods.push({method:'mininet',places:minis},{method:'net',places:nets});
    if(m.level>=6)methods.push({method:'net',places:nets});
    for(const mt of methods) {
      const place=mt.places?.find(pos=>mt.method!=='instant'||canStackUnitsIntoCell(board[pos.r][pos.c],[{...m,owner:player}],player));
      if(!place)continue;
      let score=m.level*100+getMonsterBaseStatScore(m)+(mt.method==='instant'?8:mt.method==='net'?3:0);
      // The AI values actual counters and forward placements rather than repeatedly filling the same lane with cheap fodder.
      const enemyUnits=board.flat().flatMap(cell=>(cell.units||[]).filter(u=>u.owner!==player));
      const highThreat=Math.max(0,...enemyUnits.map(u=>u.level));
      if(highThreat>=7&&m.level>=6)score+=20+(m.level>=highThreat-1?8:0);
      if(m.name==='잿불날개 박쥐'&&enemyUnits.some(u=>v195MaxActive(u.level)>1))score+=9;
      if(mt.method==='net')score+=Math.max(0, (player===2?place.r:9-place.r))*0.12;
      out.push({monster:m,method:mt.method,placement:place,score});
    }
  }
  return out.sort((a,b)=>b.score-a.score);
};

// Fix route planning: compare candidates by path-graph distance to an attack position, not only Manhattan distance.
placeAISinglePath = function() {
  const connected=new Set(),queue=[];
  for(const c of [3,4]){const cell=board[0]?.[c];if(cell?.type==='base_p2'){const key=`0,${c}`;connected.add(key);queue.push({r:0,c});}}
  for(let i=0;i<queue.length;i++)for(const n of NEIGHBORS4){const r=queue[i].r+n.r,c=queue[i].c+n.c;if(r<0||r>=10||c<0||c>=8)continue;const cell=board[r][c],key=`${r},${c}`;if(cell.type==='path'&&!connected.has(key)){connected.add(key);queue.push({r,c});}}
  const options=[];
  for(let r=1;r<=8;r++)for(let c=0;c<8;c++){
    if(board[r][c].type!=='empty')continue;
    const feeds=NEIGHBORS4.some(n=>connected.has(`${r+n.r},${c+n.c}`));if(!feeds)continue;
    let flank=0;
    for(const n of NEIGHBORS4){const rr=r+n.r,cc=c+n.c;if(rr<0||rr>=10||cc<0||cc>=8)continue;if((board[rr][cc].units||[]).some(u=>u.owner===1))flank+=2;}
    options.push({r,c,score:r*100-Math.abs(c-3.5)*4+flank});
  }
  options.sort((a,b)=>b.score-a.score);if(!options.length)return false;
  const best=options[0];markNewPathCells([{r:best.r,c:best.c}],2);logMessage(`[AI 길 확장] 전진 경로 (${best.r},${best.c})`,2);return true;
};
runAICombatPhase = function() {
  if(!isAI||currentPlayer!==2||phase!=='combat')return;
  const base={r:9,c:3,type:'base_p1'};
  const positions=()=>{const out=[];for(let r=0;r<10;r++)for(let c=0;c<8;c++)if(board[r][c].units?.some(u=>u.owner===2))out.push({r,c});return out;};
  const targetFor=(stack,r,c)=>{
    const candidates=[];
    for(let tr=0;tr<10;tr++)for(let tc=0;tc<8;tc++){
      const t=board[tr][tc],isBase=t.type==='base_p1',hasEnemy=t.units?.some(u=>u.owner===1);if(!isBase&&!hasEnemy)continue;
      if(isBase&&stack.some(u=>u.baseAttackUsedThisTurn))continue;
      const d=getAttackDistance(r,c,tr,tc,t.type);const active=stack.filter(u=>getUnitRemainingAttacks(u)>0&&getEffectiveAttackRange(u,t.type)>=d);if(!active.length)continue;
      let score=isBase?1500:850;
      if(!isBase){const defs=t.units.filter(u=>u.owner===1);score+=Math.max(...defs.map(def=>Math.max(0,def.atk-def.def)*2+(def.hp<=Math.max(0,...active.map(u=>u.atk-def.def))?90:0)+(def.level>=5?20:0)));score+=Math.min(30,defs.length*6);}
      candidates.push({r:tr,c:tc,score,isBase});
    }
    candidates.sort((a,b)=>b.score-a.score);return candidates[0]||null;
  };
  const baseRangeFor=stack=>Math.max(1,...stack.map(u=>Math.min(2,u.range)));
  const goalDistances=stack=>{
    const dist=Array.from({length:10},()=>Array(8).fill(Infinity)),q=[];const range=baseRangeFor(stack);
    for(let r=1;r<=8;r++)for(let c=0;c<8;c++)if(board[r][c].type==='path'&&!board[r][c].units.length&&getAttackDistance(r,c,base.r,base.c,'base_p1')<=range){dist[r][c]=0;q.push({r,c});}
    for(let i=0;i<q.length;i++)for(const n of NEIGHBORS4){const r=q[i].r+n.r,c=q[i].c+n.c;if(r<0||r>=10||c<0||c>=8)continue;if(board[r][c].type!=='path'||board[r][c].units.length)continue;if(dist[r][c]>dist[q[i].r][q[i].c]+1){dist[r][c]=dist[q[i].r][q[i].c]+1;q.push({r,c});}}
    return dist;
  };
  for(const pos0 of positions()){
    let pos={...pos0},cell=board[pos.r][pos.c];if(!cell.units?.some(u=>u.owner===2))continue;
    let stack=cell.units.filter(u=>u.owner===2&&!u.isSummonTurn);if(!stack.length)continue;
    // If a real attack is already available, take it before losing the turn's movement opportunity.
    let target=targetFor(stack,pos.r,pos.c);
    if(target){let loops=0;while(target&&stack.some(u=>getUnitRemainingAttacks(u)>0)&&loops++<6){if(!resolveUnitAttack(stack[0],pos.r,pos.c,target.r,target.c,2,false))break;if(p1.hp<=0)return;cell=board[pos.r][pos.c];stack=cell.units.filter(u=>u.owner===2&&!u.isSummonTurn);if(!stack.length)break;target=targetFor(stack,pos.r,pos.c);}continue;}
    if(stack.some(u=>u.hasAttackedThisTurn||u.hasMovedThisTurn)||getStackRemainingMove(cell)<=0)continue;
    const rem=getStackRemainingMove(cell),distMap=goalDistances(stack);
    let currentGoal=Infinity;
    for(const n of NEIGHBORS4){const rr=pos.r+n.r,cc=pos.c+n.c;if(rr<0||rr>=10||cc<0||cc>=8)continue;if(board[rr][cc].type==='path'&&!board[rr][cc].units.length&&Number.isFinite(distMap[rr][cc]))currentGoal=Math.min(currentGoal,distMap[rr][cc]+1);}
    let best=null;const fallbackOld=Math.min(Math.abs(pos.r-9)+Math.abs(pos.c-3),Math.abs(pos.r-9)+Math.abs(pos.c-4));
    for(let r=0;r<10;r++)for(let c=0;c<8;c++){
      if(board[r][c].type!=='path'||board[r][c].units.length)continue;const d=getPathDistance(pos.r,pos.c,r,c);if(!Number.isFinite(d)||d<=0||d>rem)continue;
      const newGoal=distMap[r][c];const man=Math.min(Math.abs(r-9)+Math.abs(c-3),Math.abs(r-9)+Math.abs(c-4));
      let score=-Infinity;
      if(Number.isFinite(currentGoal)&&Number.isFinite(newGoal))score=(currentGoal-newGoal)*20-d*.25+(r-pos.r)*.05;
      else score=(fallbackOld-man)*4-d*.25;
      // Prefer advancing even on a route bend when the graph distance is tied.
      score+=(r-pos.r)*.6-Math.abs(c-3.5)*.025;
      if(score>0&&(!best||score>best.score))best={r,c,d,score};
    }
    if(!best)continue;
    const moving=cell.units.splice(0,cell.units.length);moving.forEach(u=>{u.remainingMove=Math.max(0,(u.remainingMove??u.move)-best.d);u.hasMovedThisTurn=true;});board[best.r][best.c].units.push(...moving);pos={r:best.r,c:best.c};
    logMessage(`🤖 AI 전진: ${moving.length>1?`스웜 ${moving.length}마리`:moving[0].name} → (${pos.r},${pos.c}), 경로 ${best.d}칸`,2);
    renderBoard();stack=board[pos.r][pos.c].units.filter(u=>u.owner===2&&!u.isSummonTurn);target=targetFor(stack,pos.r,pos.c);
    let loops=0;while(target&&stack.some(u=>getUnitRemainingAttacks(u)>0)&&loops++<6){if(!resolveUnitAttack(stack[0],pos.r,pos.c,target.r,target.c,2,false))break;if(p1.hp<=0)return;stack=board[pos.r][pos.c].units.filter(u=>u.owner===2&&!u.isSummonTurn);target=targetFor(stack,pos.r,pos.c);}
  }
  updateHUD();renderBoard();
};

// Simulator turn log counter and game-order start are reset around the existing start wrapper.
const v195StartWithBgm=v195CurrentStartGame;
startGame=function(vsAI,diff){
  const res=v195StartWithBgm(vsAI,diff);
  const order=document.getElementById('player-order-select')?.value||'first';
  v195TurnNumber=1;v195TurnSeenPlayers=new Set();v195TurnLastPlayer=null;v195TurnFirstLog=true;
  const old=document.getElementById('v195-bgm-toggle');if(old)old.textContent='🎵 선술집 BGM 꺼짐';v195InstallBgmControls();return res;
};

// ===== v1.9.6 operator patch: selectable cinematic music, fixed AI phase ending, ally traversal, range falloff, and 2-cell path build =====

// ---------- 1) Richer multi-theme soundtrack (procedural Web Audio; no external track/license dependency) ----------
let v196BgmEnabled = false;
let v196BgmTimer = null;
let v196BgmBar = 0;
let v196BgmTheme = 'byTheHearth';
let v196VoicesTracked = [];
const v196MusicThemes = {
  byTheHearth: {label:'난롯가의 빈자리'},
  livelyTavern: {
    label:'🍻 왁자지껄한 선술집', bpm:94, steps:6, voice:'lute', chordVoice:'warm',
    chords:[[55,59,62,67],[50,54,57,62],[52,55,59,64],[48,52,55,60]],
    melody:[79,76,74,71,74,76,81,79,76,74,72,74,76,74,71,67,72,76,79,76,74,71,69,67],
    bass:true, drone:false
  },
  darkTavern: {
    label:'🕯️ 음침한 선술집', bpm:58, steps:4, voice:'dark', chordVoice:'dark',
    chords:[[50,53,57,60],[46,50,53,57],[43,46,50,53],[45,49,52,57]],
    melody:[74,72,69,65,69,72,70,65,74,72,67,64,69,65,62,65],
    bass:true, drone:true
  },
  quietInn: {
    label:'🍵 조용한 여관', bpm:62, steps:4, voice:'flute', chordVoice:'warm',
    chords:[[55,59,62,67],[52,55,59,64],[48,52,55,60],[50,55,57,62]],
    melody:[74,71,69,67,69,71,74,76,74,72,69,67,64,67,69,71],
    bass:false, drone:false
  },
  mountain: {
    label:'🌲 산속 오두막', bpm:60, steps:4, voice:'flute', chordVoice:'airy',
    chords:[[50,57,62,66],[48,55,60,64],[45,52,57,62],[50,57,62,66]],
    melody:[74,76,79,76,74,69,71,74,79,81,79,76,74,71,69,74],
    bass:false, drone:true
  },
  grandTemple: {
    label:'🏛️ 웅장한 사원', bpm:48, steps:4, voice:'bell', chordVoice:'choir',
    chords:[[50,57,62,65],[46,53,58,62],[43,50,55,59],[45,52,57,62]],
    melody:[74,81,77,74,72,79,76,72,69,76,74,69,74,77,81,86],
    bass:true, drone:true
  }
};
function v196Freq(midi){return 440*Math.pow(2,(midi-69)/12);}
function v196Sound(freq, when, dur, volume, voice='warm') {
  const ctx=v195BgmContext; if(!ctx || !Number.isFinite(freq) || dur<=0)return;
  const out=ctx.createGain(), filter=ctx.createBiquadFilter();
  const oscA=ctx.createOscillator(), oscB=ctx.createOscillator();
  const v196VoiceRecord={out,oscA,oscB};
  v196VoicesTracked.push(v196VoiceRecord);
  oscA.onended=()=>{v196VoicesTracked=v196VoicesTracked.filter(v=>v.oscA!==oscA);};
  const amp=Math.max(0.0001, v195BgmVolume*volume);
  let attack=.12, release=.18, waveA='triangle', waveB='sine', cutoff=1500, detune=4;
  if(voice==='lute'){attack=.012;release=.10;waveA='triangle';waveB='sawtooth';cutoff=2200;detune=2;}
  else if(voice==='dark'){attack=.28;release=.32;waveA='sawtooth';waveB='triangle';cutoff=650;detune=7;}
  else if(voice==='flute'){attack=.16;release=.2;waveA='sine';waveB='triangle';cutoff=2500;detune=2;}
  else if(voice==='airy'){attack=.35;release=.3;waveA='sine';waveB='triangle';cutoff=1800;detune=3;}
  else if(voice==='choir'){attack=.45;release=.45;waveA='sawtooth';waveB='triangle';cutoff=950;detune=9;}
  else if(voice==='bell'){attack=.008;release=.5;waveA='sine';waveB='sine';cutoff=3200;detune=1;}
  filter.type='lowpass';filter.frequency.setValueAtTime(cutoff,when);filter.Q.setValueAtTime(.55,when);
  oscA.type=waveA;oscB.type=waveB;oscA.frequency.setValueAtTime(freq,when);oscB.frequency.setValueAtTime(freq,when);oscB.detune.setValueAtTime(detune,when);
  out.gain.setValueAtTime(.0001,when);
  out.gain.linearRampToValueAtTime(amp,when+Math.min(attack,Math.max(.015,dur*.35)));
  out.gain.setValueAtTime(amp*.86,Math.max(when+attack,when+Math.min(dur*.7,attack+.02)));
  out.gain.exponentialRampToValueAtTime(.0001,when+dur+release);
  oscA.connect(filter);oscB.connect(filter);filter.connect(out);out.connect(ctx.destination);
  oscA.start(when);oscB.start(when);oscA.stop(when+dur+release+.03);oscB.stop(when+dur+release+.03);
}
function v196StopMusicNotes(){
  const ctx=v195BgmContext;if(!ctx)return;
  const now=ctx.currentTime;
  const voices=v196VoicesTracked.slice();v196VoicesTracked=[];
  for(const v of voices){
    try{
      v.out.gain.cancelScheduledValues(now);
      v.out.gain.setValueAtTime(Math.max(.0001,Number(v.out.gain.value)||.0001),now);
      v.out.gain.linearRampToValueAtTime(.0001,now+.045);
      v.oscA.stop(now+.055);v.oscB.stop(now+.055);
    }catch(e){}
  }
}
function v196ScheduleMusicBar(){
  if(!v196BgmEnabled)return;
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  try{
    if(!v195BgmContext)v195BgmContext=new AC();
    const ctx=v195BgmContext;if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    const theme=v196MusicThemes[v196BgmTheme]||v196MusicThemes.quietInn;
    const step=60/theme.bpm, steps=theme.steps, barDur=step*steps, start=ctx.currentTime+.06;
    const chord=theme.chords[v196BgmBar%theme.chords.length];
    const chordVoice=theme.chordVoice||'warm';
    // Sustained harmony carries the tune so it feels more like background music than an 8-bit loop.
    chord.forEach((note,i)=>v196Sound(v196Freq(note),start,barDur*.91,i===0?.12:.065,chordVoice));
    if(theme.drone){v196Sound(v196Freq(chord[0]-12),start,barDur*.95,.11,theme.chordVoice==='choir'?'choir':'airy');}
    if(theme.bass){
      v196Sound(v196Freq(chord[0]-12),start,step*1.6,.14,theme.voice==='dark'?'dark':'warm');
      if(steps>=6)v196Sound(v196Freq(chord[2]-12),start+step*3,step*1.35,.10,theme.voice==='dark'?'dark':'warm');
      else v196Sound(v196Freq(chord[2]-12),start+step*2,step*1.65,.075,theme.voice==='dark'?'dark':'warm');
    }
    // A composed, repeating phrase sits above the harmony; some notes intentionally stretch across beats.
    const phraseLen=theme.melody.length;
    for(let i=0;i<steps;i++){
      const globalStep=v196BgmBar*steps+i;
      const phrasePos=globalStep%phraseLen;
      const note=theme.melody[phrasePos];
      if(note===null||note===undefined)continue;
      const accent=(i===0||i===Math.floor(steps/2));
      let duration=step*(theme.voice==='dark'?1.35:theme.voice==='bell'?1.45:1.08);
      if(theme.voice==='lute'&&i%3===2)duration=step*.62;
      const vol=theme.voice==='lute'?(accent?.25:.18):(theme.voice==='bell'?.17:.135);
      v196Sound(v196Freq(note),start+i*step,duration,vol,theme.voice);
      if(theme.voice==='lute'&&accent)v196Sound(v196Freq(note-12),start+i*step,step*.95,.09,'warm');
      if(theme.voice==='bell'&&accent)v196Sound(v196Freq(note-12),start+i*step,step*1.7,.09,'bell');
    }
    v196BgmBar++;
    v196BgmTimer=setTimeout(v196ScheduleMusicBar,Math.max(400,barDur*1000-35));
  }catch(e){console.warn('v1.9.6 BGM:',e);}
}
function v196ToggleBgm(){
  v196BgmEnabled=!v196BgmEnabled;v195BgmEnabled=v196BgmEnabled;
  const btn=document.getElementById('v196-bgm-toggle');
  if(btn)btn.textContent=v196BgmEnabled?'⏸ 배경음 끄기':'▶ 배경음 켜기';
  if(v196BgmTimer){clearTimeout(v196BgmTimer);v196BgmTimer=null;}
  if(v196BgmEnabled){v196BgmBar=0;v196ScheduleMusicBar();}else{v196StopMusicNotes();}
}
function v196ChooseTheme(theme){
  if(!v196MusicThemes[theme])return;
  v196BgmTheme=theme;v196BgmBar=0;
  if(v196BgmTimer){clearTimeout(v196BgmTimer);v196BgmTimer=null;}
  v196StopMusicNotes();
  if(v196BgmEnabled)v196ScheduleMusicBar();
}
function v196InstallBgmControls(){
  const host=document.getElementById('sfx-toggle')?.parentElement;if(!host)return;
  document.getElementById('v195-bgm-toggle')?.remove();document.getElementById('v195-bgm-volume')?.parentElement?.remove();
  let wrap=document.getElementById('v196-bgm-controls');
  if(!wrap){
    wrap=document.createElement('div');wrap.id='v196-bgm-controls';wrap.style.cssText='display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-right:3px';
    const select=document.createElement('select');select.id='v196-bgm-theme';select.title='배경음악 테마';select.style.cssText='max-width:146px;padding:4px 5px;margin:0;background:#0f172a;color:#e2e8f0;border:1px solid #475569;border-radius:5px;font-size:10px';
    Object.entries(v196MusicThemes).forEach(([key,t])=>select.add(new Option(t.label,key)));
    select.value=v196BgmTheme;select.addEventListener('change',()=>v196ChooseTheme(select.value));
    const btn=document.createElement('button');btn.id='v196-bgm-toggle';btn.textContent='▶ 배경음 켜기';btn.title='선택한 배경음 재생/정지';btn.style.cssText='background:#6d28d9;padding:4px 7px;margin:0;font-size:10px;white-space:nowrap';btn.onclick=v196ToggleBgm;
    const label=document.createElement('label');label.title='배경음 음량';label.style.cssText='display:flex;align-items:center;gap:3px;color:#cbd5e1;font-size:10px;white-space:nowrap';label.innerHTML='♫ <input id="v196-bgm-volume" type="range" min="0" max="45" value="20" style="width:54px;margin:0" />';label.querySelector('input').addEventListener('input',e=>{v195BgmVolume=Math.max(0,Math.min(.45,Number(e.target.value)/100));});
    wrap.append(select,btn,label);v195BgmVolume=.20;
  }
  host.insertBefore(wrap,host.firstChild);
  const sel=document.getElementById('v196-bgm-theme');if(sel)sel.value=v196BgmTheme;
}
// Replace the previous single-loop control with the five selectable themes.
v195InstallBgmControls=v196InstallBgmControls;

// ---------- 2) One player-controlled turn should never expose the AI's end-turn button ----------
function v196SyncCombatControls(){
  const combat=document.getElementById('combat-controls');
  if(!combat)return;
  if(phase==='combat'&&isAI&&currentPlayer===2)combat.style.display='none';
  else combat.style.display=phase==='combat'?'flex':'none';
  const buttons=combat.querySelectorAll('button');
  buttons.forEach(b=>{b.disabled=!!(isAI&&currentPlayer===2);});
}
const v196OldUpdateHUD=updateHUD;
updateHUD=function(){v196OldUpdateHUD();v196SyncCombatControls();};
const v196OldRenderBoard=renderBoard;
// A flag lets the AI complete its own turn internally without making the player click the end-turn control.
let v196AICompletingTurn=false;
const v196OldEndCombatPhase=endCombatPhase;
endCombatPhase=function(){
  if(isAI&&currentPlayer===2&&!v196AICompletingTurn){return;}
  const finishingAI=!!(isAI&&currentPlayer===2&&v196AICompletingTurn);
  const result=v196OldEndCombatPhase();
  if(finishingAI)v196AICompletingTurn=false;
  v196SyncCombatControls();
  return result;
};
const v196OldRunAICombatPhase=runAICombatPhase;
runAICombatPhase=function(){
  if(!isAI||currentPlayer!==2||phase!=='combat')return;
  // Keep the permission open across AI's 220ms asynchronous combat steps; it closes only when AI calls endCombatPhase itself.
  v196AICompletingTurn=true;
  v196SyncCombatControls();
  return v196OldRunAICombatPhase();
};

// ---------- 3) Hard enforcement of per-player, per-species active swarm caps ----------
function v196CountActive(player,name){
  let n=0;
  if(!Array.isArray(board))return 0;
  for(const row of board)for(const cell of row)for(const u of (cell.units||[])){
    if(Number(u.owner)===Number(player)&&String(u.name||'').trim()===String(name||'').trim())n++;
  }
  return n;
}
const v196MaxSwarm=level=>level===1?5:level===2?4:3;
v195CountActive=v196CountActive;
v195MaxActive=v196MaxSwarm;
v195SummonCapacity=function(monster,player=currentPlayer){
  if(!monster||(player!==1&&player!==2))return 0;
  const active=v196CountActive(player,monster.name),history=Number(v195SummonHistory[player]?.[monster.name]||0),cap=v196MaxSwarm(monster.level);
  if(monster.level<=3)return Math.max(0,cap-active);
  if(monster.level===4){if(active===0&&history>0)return 0;return Math.max(0,Math.min(cap-active,3-history));}
  return history===0&&active===0?1:0;
};
getSummonedCount=function(name,player=currentPlayer){return Number(v195SummonHistory[player]?.[name]||0);};
hasBeenSummoned=function(monster,player=currentPlayer){return !monster||v195SummonCapacity(monster,player)<=0;};
canSummonMore=function(monster,count=1,player=currentPlayer){
  count=Number(count);
  return Number.isInteger(count)&&count>=1&&v195SummonCapacity(monster,player)>=count;
};
// Preserve the existing summon-history wrapper: it already increments lifetime counts exactly once.
const v196OldConfirmSummon=confirmSummonModal;
confirmSummonModal=function(){
  const idx=Number(document.getElementById('summon-monster-select')?.value);
  const m=MONSTER_TYPES[idx];
  const raw=document.getElementById('summon-count-select')?.value;
  const count=Number(raw||1);
  if(!m||!Number.isInteger(count)||count<1){alert('소환할 몬스터와 수량을 올바르게 선택하세요.');return;}
  const capacity=v195SummonCapacity(m,currentPlayer);
  if(count>capacity){
    updateSummonCountOptions();updateSummonCostPreview();
    alert(`${m.name}의 현재 소환 가능 수량은 ${capacity}마리입니다. 필드에 있는 같은 종류의 몬스터 수까지 포함해 한도를 확인합니다.`);return;
  }
  if(m.level>=5&&count!==1){alert('Lv.5 이상은 한 번에 1마리만 소환할 수 있습니다.');return;}
  if(m.level===4&&count>2){alert('Lv.4는 한 번에 최대 2마리까지만 소환할 수 있습니다.');return;}
  return v196OldConfirmSummon();
};

// ---------- 4) Two connected path cells may be built in a single action ----------
let v196PendingPathCells=[];
let v196ChooseSecondPath=false;
let v196PathCancelOriginal='';
const v196PathCancelBar=document.getElementById('action-cancel-bar');
if(v196PathCancelBar)v196PathCancelOriginal=v196PathCancelBar.innerHTML;
function v196CellTouchesPathOrBase(r,c){
  return NEIGHBORS4.some(n=>{const rr=r+n.r,cc=c+n.c;if(rr<0||rr>=10||cc<0||cc>=8)return false;const t=board[rr][cc];return t.type==='path'||t.type==='base_p1'||t.type==='base_p2';});
}
function v196RenderPathBuildControls(){
  const bar=document.getElementById('action-cancel-bar');if(!bar)return;
  bar.style.display='flex';bar.style.flexWrap='wrap';bar.style.gap='7px';
  let content='<span style="flex:1;min-width:190px">';
  if(v196PendingPathCells.length===0)content+='빈칸을 선택하세요. 첫 칸은 기존 길 또는 본진에 상하좌우로 연결되어야 합니다.';
  else if(v196PendingPathCells.length===1)content+=`선택: (${v196PendingPathCells[0].r},${v196PendingPathCells[0].c}) · 1칸만 만들거나 인접한 1칸을 추가할 수 있습니다.`;
  else content+=`선택: (${v196PendingPathCells[0].r},${v196PendingPathCells[0].c}) + (${v196PendingPathCells[1].r},${v196PendingPathCells[1].c}) · 인접한 2칸`;
  content+='</span>';
  if(v196PendingPathCells.length===1&&!v196ChooseSecondPath)content+='<button type="button" onclick="v196ConfirmPathBuild()">선택한 1칸 생성</button><button type="button" style="background:#0d9488" onclick="v196ChoosePathSecond()">인접한 1칸 추가</button>';
  else if(v196PendingPathCells.length===1&&v196ChooseSecondPath)content+='<span style="font-size:11px;color:#67e8f9">두 번째 칸은 첫 칸과 상하좌우로 인접해야 합니다.</span><button type="button" onclick="v196ConfirmPathBuild()">1칸만 생성</button>';
  else if(v196PendingPathCells.length===2)content+='<button type="button" onclick="v196ConfirmPathBuild()">선택한 2칸 생성</button>';
  content+='<button type="button" class="secondary" onclick="v196CancelPathBuild()">취소</button>';
  bar.innerHTML=content;
}
actionStartSinglePath=function(){
  if(hasActedThisTurn||phase!=='action'||(isAI&&currentPlayer===2))return;
  phase='single_path_select';v196PendingPathCells=[];v196ChooseSecondPath=false;closeAllModals();
  document.getElementById('rotation-panel').style.display='none';document.getElementById('destroy-selection-panel').style.display='none';
  v196RenderPathBuildControls();logMessage('길 생성: 빈칸을 최대 2개 선택합니다. 두 칸이면 상하좌우로 인접해야 합니다.',currentPlayer);updateHUD();renderBoard();
};
function v196ChoosePathSecond(){if(phase!=='single_path_select'||v196PendingPathCells.length!==1)return;const active=currentPlayer===1?p1:p2;if((active.earth||0)<2){alert('두 칸 길 생성에는 개척력 자원 2개가 필요합니다. 보유량에 맞춰 1칸만 생성할 수 있습니다.');return;}v196ChooseSecondPath=true;v196RenderPathBuildControls();renderBoard();}
function v196CancelPathBuild(){
  v196PendingPathCells=[];v196ChooseSecondPath=false;phase='action';
  const bar=document.getElementById('action-cancel-bar');if(bar){bar.innerHTML=v196PathCancelOriginal;bar.style.display='none';}
  updateHUD();renderBoard();
}
function v196ConfirmPathBuild(){
  if(phase!=='single_path_select'||v196PendingPathCells.length<1)return;
  const coords=v196PendingPathCells.map(p=>({r:p.r,c:p.c}));
  const active=currentPlayer===1?p1:p2;if((active.earth||0)<coords.length){alert(`길 ${coords.length}칸 생성에는 개척력 자원 ${coords.length}개가 필요합니다.`);return;}
  if(coords.some(p=>board[p.r]?.[p.c]?.type!=='empty')){alert('선택한 칸 중 더 이상 빈칸이 아닌 곳이 있습니다. 다시 선택하세요.');v196PendingPathCells=[];v196ChooseSecondPath=false;v196RenderPathBuildControls();renderBoard();return;}
  if(!v196CellTouchesPathOrBase(coords[0].r,coords[0].c)){alert('첫 번째 칸은 기존 길 또는 본진에 상하좌우로 연결되어야 합니다.');return;}
  if(coords.length===2&&Math.abs(coords[0].r-coords[1].r)+Math.abs(coords[0].c-coords[1].c)!==1){alert('두 칸은 상하좌우로 인접해야 합니다.');return;}
  markNewPathCells(coords,currentPlayer);const label=coords.length===1?'1칸':'인접한 2칸';
  v196PendingPathCells=[];v196ChooseSecondPath=false;const bar=document.getElementById('action-cancel-bar');if(bar){bar.innerHTML=v196PathCancelOriginal;bar.style.display='none';}
  finishActionAndAutoTransition(`[길 생성] ${label} · ${coords.map(p=>`(${p.r},${p.c})`).join(' + ')} · 상하좌우 연결`,false);
}

// ---------- 5) Moving through friendly units, and merge-only destination rule ----------
function v196StackCanMerge(moving, targetUnits, player){
  if(!moving?.length||!targetUnits?.length)return false;
  const all=[...moving,...targetUnits];const first=all[0];
  if(Number(first.level)>4)return false;
  if(all.some(u=>Number(u.owner)!==Number(player)||u.level!==first.level||u.name!==first.name))return false;
  return all.length<=v196MaxSwarm(first.level);
}
getPathDistance=function(startR,startC,targetR,targetC){
  if(startR===targetR&&startC===targetC)return 0;
  if(targetR<0||targetR>=10||targetC<0||targetC>=8)return Infinity;
  const source=board[startR]?.[startC],target=board[targetR]?.[targetC];
  if(!source?.units?.length||!target||target.type!=='path')return Infinity;
  const player=Number(source.units.find(u=>u.owner===currentPlayer)?.owner??source.units[0].owner);
  const moving=source.units.filter(u=>Number(u.owner)===player);
  if(!moving.length)return Infinity;
  const allowTraverseAllies=moving.every(u=>Number(u.move||1)>=2);
  if(target.units?.length && !v196StackCanMerge(moving,target.units,player))return Infinity;
  const queue=[{r:startR,c:startC,d:0}],seen=new Set([`${startR},${startC}`]);
  const dirs=[{r:1,c:0},{r:-1,c:0},{r:0,c:1},{r:0,c:-1}];
  for(let i=0;i<queue.length;i++){
    const cur=queue[i];
    for(const n of dirs){
      const nr=cur.r+n.r,nc=cur.c+n.c;if(nr<0||nr>=10||nc<0||nc>=8)continue;
      const key=`${nr},${nc}`;if(seen.has(key))continue;const cell=board[nr][nc];if(cell.type!=='path')continue;
      const occupied=cell.units||[];
      if(occupied.some(u=>Number(u.owner)!==player))continue;
      if(occupied.length){
        const isDest=nr===targetR&&nc===targetC;
        if(isDest){if(!v196StackCanMerge(moving,occupied,player))continue;return cur.d+1;}
        if(!allowTraverseAllies)continue;
      }
      const nd=cur.d+1;if(nr===targetR&&nc===targetC)return nd;
      seen.add(key);queue.push({r:nr,c:nc,d:nd});
    }
  }
  return Infinity;
};
canUnitMove=function(unit,cell){
  return !!unit&&Number(unit.owner)===Number(currentPlayer)&&(!unit.isSummonTurn||window.v140IsAmbushUnit(unit))&&!(cell.units||[]).some(u=>Number(u.owner)===Number(currentPlayer)&&u.isSummonTurn&&!window.v140IsAmbushUnit(u))&&(!unit.hasAttackedThisTurn||canStreetThrowerStackMoveAfterAttack(cell))&&getStackRemainingMove(cell)>0&&(!(cell.units||[]).some(u=>u.hasAttackedThisTurn)||canStreetThrowerStackMoveAfterAttack(cell));
};
unitHasLegalMove=function(r,c,unit){
  const source=board[r]?.[c];if(!source||!canUnitMove(unit,source))return false;const rem=getStackRemainingMove(source);
  for(let tr=0;tr<10;tr++)for(let tc=0;tc<8;tc++){if(tr===r&&tc===c)continue;const d=getPathDistance(r,c,tr,tc);if(Number.isFinite(d)&&d>0&&d<=rem)return true;}
  return false;
};
function v196ExecuteMove(sr,sc,tr,tc,d,merge=false){
  const source=board[sr]?.[sc],target=board[tr]?.[tc];if(!source?.units?.length||!target)return false;
  const windStack=source.units.length>0&&source.units.every(u=>u.name==='실반 바람 독수리'||u.abilityWindWalk);
   if(!(target.type==='path'||(windStack&&target.type==='empty'))||d<=0||!Number.isFinite(d)||d>getStackRemainingMove(source))return false;
  const selectedUnit=source.units[selectedUnitIndex??0];if(!selectedUnit||selectedUnit.owner!==currentPlayer)return false;
  if(source.units.some(u=>u.hasAttackedThisTurn)&&!canStreetThrowerStackMoveAfterAttack(source)){alert('공격한 스웜은 이동할 수 없습니다.');cancelCombatSelection();return false;}
  const moving=source.units.slice();
  if(target.units?.length){
    if(!v196StackCanMerge(moving,target.units,currentPlayer)){alert('같은 종류·레벨의 스웜만 합칠 수 있고, 스웜 한도를 넘길 수 없습니다.');cancelCombatSelection();return false;}
    if(!merge)return false;
  }
  source.units.splice(0,source.units.length);
  for(const u of moving){u.remainingMove=Math.max(0,Number(u.remainingMove??u.move)-d);u.hasMovedThisTurn=true;}
  const targetExisting=target.units.slice();target.units.push(...moving);
  const selectedIndex=target.units.indexOf(selectedUnit);
  activeCombatMode=null;selectedUnitCell={r:tr,c:tc};selectedUnitIndex=selectedIndex;
  document.getElementById('combat-selection-bar').style.display='none';
  playGameSfx('move');animateMove(sr,sc,tr,tc,moving,d,false);
  logMessage(merge?`🤝 스웜 합체: ${target.units[0].name} · ${targetExisting.length} + ${moving.length}마리 → 총 ${target.units.length}마리 · ${d}칸 이동`:`👟 이동: ${moving.length>1?'스웜 '+moving.length+'마리':selectedUnit.name} → (${tr},${tc}) · ${d}칸 사용`,currentPlayer);
  updateHUD();renderBoard();openMonsterCard(selectedUnit,Math.max(0,selectedIndex),tr,tc);scheduleAutoEndIfNoCombatActions();return true;
}
function v196ShowDecision(title,message,acceptText,onAccept,onCancel){
  let modal=document.getElementById('v196-decision-modal');
  if(!modal){modal=document.createElement('div');modal.id='v196-decision-modal';modal.style.cssText='position:fixed;inset:0;z-index:30000;background:rgba(2,6,23,.76);display:flex;align-items:center;justify-content:center;padding:18px';document.body.appendChild(modal);}
  modal.innerHTML=`<div style="width:min(440px,96vw);background:#111827;border:1px solid #64748b;border-radius:13px;padding:18px;color:#e5e7eb;box-shadow:0 18px 60px #0009"><h3 style="margin:0 0 9px;color:#7dd3fc;font-size:16px">${title}</h3><div style="font-size:13px;line-height:1.6;white-space:pre-line">${message}</div><div style="display:flex;gap:8px;margin-top:17px;justify-content:flex-end"><button id="v196-decision-yes" style="background:#0d9488">${acceptText}</button><button id="v196-decision-no" class="secondary">취소</button></div></div>`;
  modal.style.display='flex';
  document.getElementById('v196-decision-yes').onclick=()=>{modal.style.display='none';onAccept?.();};
  document.getElementById('v196-decision-no').onclick=()=>{modal.style.display='none';onCancel?.();};
}
const v196OldOnCellClick=onCellClick;
onCellClick=function(r,c){
  if(phase==='single_path_select'){
    const cell=board[r]?.[c];if(!cell||cell.type!=='empty'||r===0||r===9){alert('빈 필드 칸에만 길을 만들 수 있습니다.');return;}
    if(v196PendingPathCells.length===0){
      if(!v196CellTouchesPathOrBase(r,c)){alert('첫 번째 칸은 어느 플레이어의 길 또는 본진에 상하좌우로 연결되어야 합니다.');return;}
      v196PendingPathCells=[{r,c}];v196ChooseSecondPath=false;v196RenderPathBuildControls();renderBoard();return;
    }
    if(v196PendingPathCells.length===1&&v196ChooseSecondPath){
      const first=v196PendingPathCells[0];if(Math.abs(first.r-r)+Math.abs(first.c-c)!==1){alert('두 번째 칸은 첫 번째 칸과 상하좌우로 인접해야 합니다.');return;}
      v196PendingPathCells.push({r,c});v196ChooseSecondPath=false;v196RenderPathBuildControls();renderBoard();return;
    }
    alert('선택을 확정하거나 “인접한 1칸 추가”를 먼저 눌러주세요.');return;
  }
  if(phase==='combat'&&activeCombatMode==='move'&&selectedUnitCell){
    const sr=selectedUnitCell.r,sc=selectedUnitCell.c,source=board[sr]?.[sc],target=board[r]?.[c];
    if(!source?.units?.length||!target){cancelCombatSelection();return;}
    const moving=source.units.filter(u=>Number(u.owner)===Number(currentPlayer));if(!moving.length){cancelCombatSelection();return;}
    const d=getPathDistance(sr,sc,r,c),rem=getStackRemainingMove(source);
    const windStack=moving.length>0&&moving.every(u=>u.name==='실반 바람 독수리'||u.abilityWindWalk);
     if(d<=0||!Number.isFinite(d)||!(target.type==='path'||(windStack&&target.type==='empty'))){alert('실반 바람 독수리 외에는 길 위로만 이동할 수 있습니다.');return;}
    if(source.units.some(u=>u.hasAttackedThisTurn)&&!canStreetThrowerStackMoveAfterAttack(source)){alert('공격한 스웜은 이동할 수 없습니다.');cancelCombatSelection();return;}
    if(d>rem){alert(`이동력 초과: 남은 이동력은 ${rem}칸입니다.`);return;}
    if(target.units?.length){
      if(!v196StackCanMerge(moving,target.units,currentPlayer)){alert('다른 종류의 아군/적군이 있는 칸으로 이동할 수 없습니다. 같은 종류·레벨의 스웜만 합칠 수 있습니다.');return;}
      activeCombatMode='move-confirm';
      const fusionStack=[...moving,...target.units],isFusionJoin=fusionStack.length<=10&&fusionStack.length>0&&fusionStack.every(u=>String(u.name||'').includes('슬라임')&&u.name!=='대군체 슬라임'&&Number(u.owner)===Number(currentPlayer));const fusionMessage=isFusionJoin?`대군체 슬라임 융합 재료를 집결합니다.\n슬라임 종류와 레벨은 상관없으며, 같은 소유자의 슬라임 총 10개체를 2×2 칸 안에 모으면 융합 조건을 충족합니다.\n성공률 50% · 1턴 대기 · 실패 시 재료 10개체 중 무작위 2개체 손실.\n합체 이후에는 재료를 분리할 수 없습니다.`:`같은 몬스터 스웜으로 합치시겠습니까?\n\n합체 이후에는 분리할 수 없습니다.\n합체 후 총 ${moving.length+target.units.length}마리 (한도 ${v196MaxSwarm(moving[0].level)}마리)`;v196ShowDecision(isFusionJoin?'대군체 슬라임 재료 집결':'스웜 합체 확인',fusionMessage, '합체',()=>{
        activeCombatMode='move';const actual=getPathDistance(sr,sc,r,c);
        if(Number.isFinite(actual)&&actual>0&&actual<=getStackRemainingMove(board[sr][sc]))v196ExecuteMove(sr,sc,r,c,actual,true);else{alert('합체할 수 있는 경로가 더 이상 유효하지 않습니다.');cancelCombatSelection();}
      },()=>{activeCombatMode='move';cancelCombatSelection();});
      return;
    }
    v196ExecuteMove(sr,sc,r,c,d,false);return;
  }
  if(phase==='combat'&&activeCombatMode==='move-confirm')return;
  // Keep the current attack handler, but replace its blocking friendly-fire confirm with an in-page dialog.
  if(phase==='combat'&&activeCombatMode==='attack'&&selectedUnitCell){
    const sr=selectedUnitCell.r,sc=selectedUnitCell.c,source=board[sr]?.[sc],target=board[r]?.[c],unit=source?.units?.[selectedUnitIndex??0];
    if(!source||!unit||!target||unit.owner!==currentPlayer||(unit.isSummonTurn&&!window.v140IsAmbushUnit(unit))){cancelCombatSelection();return;}
    if(r===sr&&c===sc){alert('자기 자신이 서 있는 칸은 공격할 수 없습니다.');return;}
    const isBase=(currentPlayer===1&&target.type==='base_p2')||(currentPlayer===2&&target.type==='base_p1');
    const enemyOrFriend=target.units?.some(u=>u.owner!==currentPlayer)||target.units?.some(u=>u.owner===currentPlayer);
    if(!isBase&&!enemyOrFriend){alert('공격 대상 몬스터 또는 적 본진을 선택하세요.');return;}
    const distance=getAttackDistance(sr,sc,r,c,target.type);
    const attackers=source.units.filter(u=>Number(u.owner)===Number(currentPlayer)&&getUnitRemainingAttacks(u)>0&&getEffectiveAttackRange(u,target.type)>=distance);
    if(!attackers.length){alert(`사거리 초과: 실제 이동 후 유효 사거리가 ${Math.max(1,...source.units.map(u=>getEffectiveAttackRange(u,target.type)))}칸입니다.`);return;}
    const friendly=!isBase&&target.units.some(u=>u.owner===currentPlayer);
    const doAttack=()=>{const ok=resolveUnitAttack(unit,sr,sc,r,c,currentPlayer,friendly);if(ok){activeCombatMode=null;selectedUnitCell=null;selectedUnitIndex=null;document.getElementById('combat-selection-bar').style.display='none';closeMonsterCard();updateHUD();scheduleAutoEndIfNoCombatActions();}};
    if(friendly){v196ShowDecision('아군 공격 확인','아군 스웜의 생존 개체 중 무작위 대상이 피격됩니다. 계속하시겠습니까?','공격',doAttack,()=>{cancelCombatSelection();});return;}
    doAttack();return;
  }
  return v196OldOnCellClick(r,c);
};

// ---------- 6) Movement reduces effective range, and long-range attacks hit at 75% ----------
// 2026-10-28: total actual movement 1/2 -> -1, 3/4 -> -2, 5/6 -> -3.
function v185MovementRangePenalty(spent){return Math.ceil(Math.max(0,Number(spent)||0)/2);}
function v196MovementSpent(unit){
  const move=Math.max(1,Number(unit?.move||1));
  const remaining=Number(unit?.remainingMove??move);
  return Math.max(0,Math.min(move,move-remaining));
}
getEffectiveAttackRange=function(unit,targetType=''){
  if(!unit)return 1;
  const spent=v196MovementSpent(unit);
  const startingRange=(targetType==='base_p1'||targetType==='base_p2')?Math.min(2,Math.max(1,Number(unit.range||1))):Math.max(1,Number(unit.range||1));
  return Math.max(1,startingRange-v185MovementRangePenalty(spent));
};
function v196HitChance(unit,distance,targetType=''){
  const baseRange=Math.max(1,Number(unit?.range||1));
  if(baseRange<=1)return 1;
  if(Number(distance)===1&&!unit.hasMovedThisTurn)return 1;
  return .75;
}
function v196HitDescription(unit,distance,targetType=''){
  const chance=v196HitChance(unit,distance,targetType);
  return chance>=1?'명중 100%':`명중 75% (빗나감 25%)`;
}
resolveUnitAttack=function(unit,sr,sc,tr,tc,player=currentPlayer,allowFriendly=false){
  const src=board[sr]?.[sc],target=board[tr]?.[tc];if(!src?.units?.length||!target)return false;
  const isEnemyBase=(player===1&&target.type==='base_p2')||(player===2&&target.type==='base_p1');
  const isOwnBase=(player===1&&target.type==='base_p1')||(player===2&&target.type==='base_p2');if(isOwnBase)return false;
  const distance=getAttackDistance(sr,sc,tr,tc,target.type),stackActors=src.units.filter(u=>Number(u.owner)===Number(player));
  // DT-024 보완01: exclude summon-turn members individually, not only the selected unit.
  // Ambush permits monster attacks on the summon turn, but never enemy-base attacks.
  const summonCanAttack=u=>!u.isSummonTurn||(!isEnemyBase&&typeof window.v140IsAmbushUnit==='function'&&window.v140IsAmbushUnit(u));
  const attackers=stackActors.filter(u=>summonCanAttack(u)&&getEffectiveAttackRange(u,target.type)>=distance&&getUnitRemainingAttacks(u)>0);
  if(!attackers.length)return false;
  if(isEnemyBase&&src.units.some(u=>u.baseAttackUsedThisTurn)){logMessage('이 스웜은 이번 턴에 이미 본진을 공격했습니다.',player);return false;}
  const friendly=!isEnemyBase&&(target.units||[]).some(u=>Number(u.owner)===Number(player));
  if(!isEnemyBase&&!((target.units||[]).some(u=>allowFriendly?Number(u.owner)===Number(player):Number(u.owner)!==Number(player))))return false;
  // One attack action consumes each available attack in the stack; only in-range actors contribute damage.
  stackActors.filter(u=>summonCanAttack(u)&&getUnitRemainingAttacks(u)>0).forEach(u=>{u.remainingAttacks=Math.max(0,getUnitRemainingAttacks(u)-1);u.hasAttackedThisTurn=true;u.actionUsedThisTurn=true;});
  if(isEnemyBase){
    const accuracyUnit=attackers[0],chance=v196HitChance(accuracyUnit,distance,target.type);
    src.units.forEach(u=>u.baseAttackUsedThisTurn=true);
    const roll=Math.random();
    window.dttPieceActions.voice(accuracyUnit, roll<chance, sr,sc,tr,tc);
    if(roll>=chance){logMessage(`🎯 본진 공격 빗나감: ${accuracyUnit.name} · 거리 ${distance} · ${v196HitDescription(accuracyUnit,distance,target.type)} · 본진 피해 없음`,player);}
    else{
      const enemy=player===1?p2:p1;enemy.hp=Math.max(0,enemy.hp-1);enemy.baseRewardStars=Math.min(2,Math.max(0,Number(enemy.baseRewardStars||0))+1);
      const reward=enemy.baseRewardStars<2?'별도 본진 보상 +1⭐':'별도 본진 보상 별 한도(2)에 도달';
      logMessage(`🚨 본진 피격! P${player===1?2:1} 본진 HP ${enemy.hp}/3 · ${reward} (${formatPlayerStars(enemy)}) · ${v196HitDescription(accuracyUnit,distance,target.type)}`,player);
    }
  } else {
    let voiceActor=attackers[0];
    const stories=[],details=[];window.dttRecordUI?.begin(stories);let totalDamage=0,hits=0,misses=0,splashHits=0;
    const eligible=()=> (target.units||[]).filter(u=>allowFriendly?Number(u.owner)===Number(player):Number(u.owner)!==Number(player));
    for(const attacker of attackers){
      const living=eligible();if(!living.length)break;
      const defender=living[Math.floor(Math.random()*living.length)];
      window.__qaAttemptObserver?.(attacker,'ordinary');const chance=v196HitChance(attacker,distance,target.type);
      if(Math.random()>=chance){dttBattleReport.capture(stories,attacker,defender,defender.hp,null,0,"miss");misses++;details.push(`${attacker.name}→${defender.name} 빗나감(${Math.round((1-chance)*100)}%)`);continue;}
      if(!hits)voiceActor=attacker;
      hits++;
      const raw=Number(attacker.atk)-Number(defender.def);let damage=0,roll=null;
      if(raw>0)damage=raw;else{roll=Math.floor(Math.random()*6)+1;damage=v195LuckyRollSucceeds(attacker.atk,defender.def,roll,Math.random)?1:0;}
      const before=defender.hp,revived=defender.phoenixRevived;if(damage>0){totalDamage+=damage;v195ApplyDamageToUnit(target,defender,damage,attacker,player,null);}dttBattleReport.capture(stories,attacker,defender,before,roll,damage,"hit",revived);
      details.push(`${attacker.name}→${defender.name} ${raw>0?`일반 ${damage}`:`럭키 ${damage}${roll!==null?`(D6=${roll})`:''}`}${chance<1?' · 명중':''}`);
      const splash=attacker.antiSwarmSplash;
      if(splash&&eligible().some(u=>u!==defender)&&Math.random()<splash.chance){
        const splashed=new Set([defender]);
        for(let i=0;i<splash.targets;i++){
          const others=eligible().filter(u=>!splashed.has(u));if(!others.length)break;
          const secondary=others[Math.floor(Math.random()*others.length)];splashed.add(secondary);
          const sideHp=secondary.hp,sideRevived=secondary.phoenixRevived;v195ApplyDamageToUnit(target,secondary,splash.damage,attacker,player,null,'스플래시');dttBattleReport.capture(stories,attacker,secondary,sideHp,null,splash.damage,'splash',sideRevived);totalDamage+=splash.damage;splashHits++;details.push(`${attacker.name} 스플래시→${secondary.name} +${splash.damage}`);
        }
      }
    }
    window.dttPieceActions.voice(voiceActor, hits>0, sr,sc,tr,tc);
    dttBattleReport.write(stories,`${friendly?'🟠 아군 공격':'⚔️ 스웜 분산 공격'}: 명중 ${hits}·미스 ${misses} · 총 피해 ${totalDamage}${splashHits?` (스플래시 ${splashHits}회)`:''} · ${details.join(' | ')}`,player);
  }
  updateHUD();renderBoard();dttDeferAttack(sr,sc,tr,tc);checkWinConditions();return true;
};

// ---------- UI feedback: path preview, post-movement range, cards/readout, and actual rule notes ----------
(function v196InstallVisualStyles(){
  if(document.getElementById('v196-style'))return;
  const s=document.createElement('style');s.id='v196-style';s.textContent=`
    .v196-path-preview{outline:3px solid #facc15!important;box-shadow:inset 0 0 0 3px rgba(250,204,21,.25)!important}
    .v196-range{display:inline-block;margin-left:3px;padding:1px 3px;border-radius:4px;background:rgba(14,116,144,.92);color:#cffafe;font-size:8px;font-weight:800;white-space:nowrap}
    #v196-decision-modal button{min-width:78px}
    #v196-bgm-theme{max-width:155px}
    @media(max-width:560px){#v196-bgm-controls{width:100%;margin-top:4px}#v196-bgm-theme{max-width:48vw;flex:1}}
  `;document.head.appendChild(s);
})();
renderBoard=function(){
  v196OldRenderBoard();
  document.querySelectorAll('#game-grid .cell').forEach(el=>{
    const r=Number(el.dataset.r),c=Number(el.dataset.c),cell=board[r]?.[c];if(!cell)return;
    el.classList.remove('v196-path-preview');
    if(phase==='single_path_select'&&v196PendingPathCells.some(p=>p.r===r&&p.c===c))el.classList.add('v196-path-preview');
    if(phase==='combat'&&activeCombatMode==='move'&&selectedUnitCell){
      const src=board[selectedUnitCell.r]?.[selectedUnitCell.c];
      if(src?.units?.length&&(cell.type==='path'||(cell.type==='empty'&&src.units.every(u=>u.name==='실반 바람 독수리'||u.abilityWindWalk)))&&!(r===selectedUnitCell.r&&c===selectedUnitCell.c)){
        const d=getPathDistance(selectedUnitCell.r,selectedUnitCell.c,r,c),rem=getStackRemainingMove(src);
        if(Number.isFinite(d)&&d>0&&d<=rem&&!src.units.some(u=>u.hasAttackedThisTurn)){
          if(!cell.units?.length||v196StackCanMerge(src.units,cell.units,currentPlayer)){el.classList.add('move-available');el.dataset.moveCost=String(d);if(cell.units?.length)el.dataset.r25Merge='1';}
        }
      }
    }
    const stack=cell.units||[];if(!stack.length)return;
    const counter=el.querySelector('.unit-counter');if(counter){
      const selected=selectedUnitCell?.r===r&&selectedUnitCell?.c===c?stack[selectedUnitIndex??0]:null;
      const unit=selected||stack.find(u=>Number(u.owner)===Number(currentPlayer)&&!u.isSummonTurn)||stack[0];
      const range=getEffectiveAttackRange(unit,'');
      const spent=v196MovementSpent(unit);
      counter.querySelector('.v196-range')?.remove();
      const badge=document.createElement('span');badge.className='v196-range';badge.textContent=`🎯${range}${spent>0?` (−${Math.max(0,Number(unit.range||1)-range)})`:''}`;badge.title=`기본 사거리 ${unit.range} · 이동 ${spent}칸 · 현재 사거리 ${range}`;counter.appendChild(badge);
    }
  });
  v196SyncCombatControls();
};
const v196OldOpenMonsterCard=openMonsterCard;
openMonsterCard=function(unit,idx,r,c){
  const result=v196OldOpenMonsterCard(unit,idx,r,c);
  const range=document.getElementById('card-rng');if(range&&unit){const eff=getEffectiveAttackRange(unit,'');const spent=v196MovementSpent(unit);range.textContent=`${eff}칸${spent>0?` (기본 ${unit.range} · 총 이동 ${spent}칸 · 사거리 −${Math.max(0,Number(unit.range||1)-eff)})`:''}`;}
  const hint=document.getElementById('card-action-hint');if(hint&&unit&&unit.range>=2)hint.textContent=`기본 사거리 ${unit.range}칸. 이번 턴 총 이동 1~2칸은 사거리 −1, 3~4칸은 −2, 5~6칸은 −3(최소 1). 공성 기물도 적용됩니다. 이동하지 않고 거리 1에서 공격하면 명중 100%, 그 외 원거리 공격은 명중 75%. 이동 후 공격 가능, 공격 후 이동 불가.`;
  return result;
};
const v196OldUpdateCombatReadout=updateCombatReadout;
updateCombatReadout=function(){
  v196OldUpdateCombatReadout();
  const readout=document.getElementById('combat-readout');if(!readout||phase!=='combat'||!selectedUnitCell)return;
  const cell=board[selectedUnitCell.r]?.[selectedUnitCell.c],unit=cell?.units?.[selectedUnitIndex??0];if(!unit)return;
  const eff=getEffectiveAttackRange(unit,'');const spent=v196MovementSpent(unit);
  readout.innerHTML+=`　🎯 유효 사거리 <b>${eff}</b>${spent>0?` <span style="color:#94a3b8">(기본 ${unit.range}, 이동 ${spent}칸)</span>`:''}`;
};
// Make card/listing data and rulebook reflect this version.
const v196OldOpenRulebook=openRulebook;
openRulebook=function(){
  v196OldOpenRulebook();
  const content=document.getElementById('rulebook-content');if(!content)return;
  const section=document.createElement('div');section.innerHTML=`<hr style="border-color:#334155;margin:12px 0"><h3 style="color:#38bdf8">v1.9.6 추가 규칙</h3>
  <p>• 1칸 길 생성 행동에서는 빈칸 1개 또는 상하좌우로 인접한 빈칸 2개를 만들 수 있습니다. 첫 칸은 기존 길 또는 어느 본진에 상하좌우로 연결되어야 합니다. 길 생성에는 쿨타임이 없습니다.</p>
  <p>• 이동 시 이동력(MOV)이 2 이상인 아군은 아군이 선 길 칸을 경로로 통과할 수 있지만, 그 칸에 따로 멈춰 설 수는 없습니다. 같은 이름·같은 레벨의 Lv.1~4 몬스터는 정해진 스웜 한도 안에서 합체할 수 있으며, 확인창에서 동의해야 합니다. 합체 후 분리할 수 없습니다.</p>
  <p>• 이번 턴의 총 이동 1~2칸은 유효 사거리 −1, 3~4칸은 −2, 5~6칸은 −3이며 최소 1입니다. 나누어 이동해도 총 이동량으로 계산하며 공성 기물에도 적용합니다. 이동 감쇠를 먼저 계산한 뒤 본진 사거리는 일반 기물 최대 2칸, 드워프 성벽깨미·드워프 거석 투석기 최대 3칸으로 제한합니다.</p>
  <p>• 기본 사거리가 1인 몬스터는 정상 명중합니다. 기본 사거리가 2 이상인 몬스터는 이동하지 않고 가중 거리 1칸에서 공격할 때만 명중 100%이고, 그 외의 공격(이동 후 거리가 1이 된 공격 포함)은 명중률 75%입니다. 본진 공격에도 동일하게 적용됩니다.</p>
  <p>• AI 대전에서 P2의 전투 페이즈는 AI가 자동 종료하며, 플레이어에게 P2 전투 턴 종료 버튼을 표시하지 않습니다. 소환 수 제한은 각 플레이어가 필드에서 운용 중인 같은 종류의 개체 수를 기준으로 재검사합니다.</p>`;
  content.appendChild(section);
};

// Update title and changelog without deleting the earlier operator history.
document.title=document.title.replace(/v1\.9\.5/g,'v1.9.6');
const v196Title=document.querySelector('h1');if(v196Title)v196Title.textContent=v196Title.textContent.replace(/1\.9\.5/g,'1.9.6');
const v196Changelog=document.getElementById('changelog-box');
if(v196Changelog&&!v196Changelog.innerHTML.includes('ver. 1.9.6')){
  v196Changelog.insertAdjacentHTML('afterbegin',`<b>ver. 1.9.6 (2026-10-11) - 음악 테마·아군 통과·이동 후 사거리·길 2칸 생성</b><br>- <b>[음악]</b> 왁자지껄한 선술집, 음침한 선술집, 조용한 여관, 산속 오두막, 웅장한 사원 등 5개 테마를 선택할 수 있습니다. 리듬 악기 위주의 단음 루프 대신 여러 악기 파트로 렌더링한 샘플 기반 BGM을 HTML에 내장했습니다. 외부 파일 연결 없이 재생됩니다.<br>- <b>[AI 턴]</b> AI(P2) 전투 루틴 종료 후 자동으로 상대 차례로 넘어가며, P1 화면에 P2 전투 턴 종료 버튼이 노출되지 않습니다.<br>- <b>[이동]</b> 이동력 2 이상은 아군이 있는 칸을 통과할 수 있습니다. 같은 종류·레벨의 Lv.1~4 스웜 한도 내 합체는 확인을 거치며, 취소 시 이동력을 사용하지 않습니다.<br>- <b>[소환 제한]</b> 소환 확정과 배치 경로에서 플레이어별로 필드에 살아 있는 같은 종류의 개체 수를 재검사합니다. Lv.1/2/3/4 한도는 5/4/3/3입니다.<br>- <b>[사거리·명중]</b> 이동한 칸마다 유효 사거리 1 감소(최소 1). 기본 사거리 2 이상은 이동하지 않은 상태에서 거리 1 공격만 100%, 나머지는 75% 명중하며 본진에도 적용됩니다. 보드·몬스터 카드에 이동 후 유효 사거리를 표시합니다.<br>- <b>[길]</b> 길 생성 행동에서 1칸 또는 서로 인접한 2칸을 선택할 수 있습니다. 두 번째 칸을 추가하지 않아도 1칸 생성이 가능합니다.<br><br>`);
}

// Ensure the final start-game wrapper uses the new music panel and leaves the AI control hidden correctly.
const v196PreviousStartGame=startGame;
startGame=function(vsAI,diff){
  v196AICompletingTurn=false;
  const result=v196PreviousStartGame(vsAI,diff);
  v196InstallBgmControls();v196SyncCombatControls();return result;
};
setTimeout(()=>{v196InstallBgmControls();v196SyncCombatControls();},0);

