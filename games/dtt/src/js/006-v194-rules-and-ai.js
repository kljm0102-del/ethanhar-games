
// ===== v1.9.4 operator patch: rules, AI emergency priorities, round-aware log and audio =====
// Gentle high-level stat curve reduction: re-run the existing budget rebalance so all units stay within the new target.
const v194OldBudgetMultiplier=getMonsterBudgetMultiplier;
getMonsterBudgetMultiplier=function(level){return ({1:4.0,2:4.0,3:3.7,4:3.5,5:3.4,6:3.2,7:3.0,8:2.9,9:2.8})[level]||2.8;};
rebalanceMonsterRoster();
const v194OriginalSummonCost = calculateSummonCost;
calculateSummonCost = function(monster,count) {
  const raw=Number(monster.cost)*Number(count), lv=Number(monster.level);
  if(lv===4) return count<=2?raw:Infinity;
  if(lv===1 && count===5) return raw; // five Lv.1 swarm costs exactly five stars
  if(lv===2 && count===4) return Math.max(1,Math.round(raw*0.85)); // e.g. 8 -> 7 stars
  if(lv===3 && count===3) return Math.max(1,Math.round(raw*0.85)); // e.g. 9 -> 8 stars
  const discounted=count>1?Math.max(1,Math.round(raw*0.75)):raw;
  return discounted+(count===4?lv:0);
};
// Ensure the selector can actually offer five Lv.1 units and validates that same rule.
const v194OriginalConfirmSummon = confirmSummonModal;
confirmSummonModal = function() {
  const idx=Number(document.getElementById('summon-monster-select')?.value);
  const m=MONSTER_TYPES[idx]; const n=Number(document.getElementById('summon-count-select')?.value||1);
  if(m && n>(m.level===1?5:4)){alert(`이 레벨의 일괄 소환은 최대 ${m.level===1?5:4}마리입니다.`);return;}
  return v194OriginalConfirmSummon();
};
const v194OriginalUpdateCount = updateSummonCountOptions;
updateSummonCountOptions = function() {
  const sel=document.getElementById('summon-monster-select'),count=document.getElementById('summon-count-select');
  if(!sel||!count)return;
  const m=MONSTER_TYPES[Number(sel.value)];if(!m)return;
  const old=Number(count.value||1),max=Math.min(m.level===1?5:4,getSwarmLimit(m.level));
  count.innerHTML=Array.from({length:max},(_,i)=>{const n=i+1;let note='';if(m.level===1&&n===5)note=' · ⭐5 고정';else if(m.level===2&&n===4)note=' · 15% 할인';else if(m.level===3&&n===3)note=' · 15% 할인';else if(n>1)note=' · 스웜 할인';return `<option value="${n}">${n}마리${note}</option>`;}).join('');
  count.value=String(Math.min(old,max));
};
updateSummonCostPreview = function(){
  const select=document.getElementById('summon-monster-select');if(!select||!select.options.length)return;
  const m=MONSTER_TYPES[Number(select.value)];if(!m||select.value===''||select.selectedOptions[0]?.disabled)return;
  const count=Number(document.getElementById('summon-count-select')?.value||1),cost=calculateSummonCost(m,count),available=getAvailableStars(getActivePlayerObject());
  const card=document.getElementById('summon-monster-card-preview');
  if(card)card.innerHTML=`<div style="display:flex;align-items:center;gap:10px"><span style="font-size:26px">${window.dttPiece(m)}</span><div><b style="color:#38bdf8">[Lv.${m.level}] ${m.name}</b><br><span style="font-size:12px;color:#cbd5e1">❤️ HP:${m.hp} | ⚔️ ATK:${m.atk} | 🛡️ DEF:${m.def} | 👟 MOV:${m.move} | 🎯 RNG:${m.range}</span><br><span style="font-size:11px;color:#cbd5e1">역할: ${m.role||m.description||'기본 전투형'} · 예산 ${getMonsterBudgetText(m)}</span></div></div>`;
  let note='단일 소환은 정가입니다.';
  if(m.level===1&&count===5)note='Lv.1 5마리 소환: 별 5개, 할인 없음.';
  else if(m.level===2&&count===4)note='Lv.2 4마리 소환: 15% 할인(별 8개 → 7개).';
  else if(m.level===3&&count===3)note='Lv.3 3마리 소환: 15% 할인(별 9개 → 8개).';
  else if(m.level===4)note='Lv.4는 한 번에 최대 2마리, 2마리 소환 시 기본 합계에서 ⭐1 할인.';
  else if(count>1&&count===4)note=`25% 할인 후 레벨 ${m.level}만큼 추가 비용이 적용됩니다.`;
  else if(count>1)note='다중 소환은 기본 25% 할인(반올림)이 적용됩니다.';
  const preview=document.getElementById('summon-cost-preview');if(preview)preview.innerHTML=`보유 별: <b style="color:#facc15">⭐${formatPlayerStars(getActivePlayerObject())}</b>　선택: <b>Lv.${m.level} ${m.name} ×${count}</b><br>총 비용: <b style="color:${cost<=available?'#facc15':'#f87171'};font-size:16px">⭐${cost}</b> <span style="font-size:12px;color:${cost<=available?'#86efac':'#f87171'}">${cost<=available?'소환 가능':`별 부족 (${available}/${cost})`}</span><br><span style="font-size:11px;color:#94a3b8">${note}</span>`;
  const btn=document.getElementById('btn-confirm-summon');if(btn){btn.disabled=cost>available;btn.style.opacity=btn.disabled?'.45':'1';btn.title=btn.disabled?'보유 별이 부족합니다.':'';}
};
function v194LuckySuccess(atk,def,roll){const gap=Number(def)-Number(atk);if(gap<=0&&gap>=-0.0001)return roll>=4;if(gap===1)return roll>=5;return roll===6;}
function v194LuckyRule(atk,def){const gap=Number(def)-Number(atk);if(gap<=0)return 'ATK=DEF: 4~6';if(gap===1)return 'DEF가 ATK보다 1 높음: 5~6';return 'DEF가 ATK보다 2 이상 높음: 6만';}
v19ExpectedDamage=function(attackers,defender){
  let dist=[1];
  for(const a of attackers){const raw=a.atk-defender.def;if(raw>0){const next=Array(dist.length+raw).fill(0);for(let i=0;i<dist.length;i++)next[i+raw]+=dist[i];dist=next;}else{const p=raw===0?0.5:raw===-1?1/3:1/6;const next=Array(dist.length+2).fill(0);for(let i=0;i<dist.length;i++){next[i]+=dist[i]*(1-p);next[i+1]+=dist[i]*p;}dist=next;}}
  let expected=0,ko=0;for(let d=0;d<dist.length;d++){expected+=Math.min(d,Math.max(0,defender.hp))*dist[d];if(d>=defender.hp)ko+=dist[d];}return {expectedDamage:expected,koProbability:ko};
};
// Override final live combat resolver so the conditional Lucky Strike rule and sound apply to player and AI.
resolveUnitAttack = function(unit,sr,sc,tr,tc,player=currentPlayer,allowFriendly=false){
  const src=board[sr]?.[sc],target=board[tr]?.[tc];if(!src?.units?.length||!target)return false;
  const isEnemyBase=(player===1&&target.type==='base_p2')||(player===2&&target.type==='base_p1');
  const isOwnBase=(player===1&&target.type==='base_p1')||(player===2&&target.type==='base_p2');if(isOwnBase)return false;
  const distance=getAttackDistance(sr,sc,tr,tc,target.type);
  const stackActors=src.units.filter(u=>u.owner===player);
  const attackers=stackActors.filter(u=>(!isEnemyBase||!(u.isSummonTurn&&window.v140IsAmbushUnit(u)))&&getEffectiveAttackRange(u,target.type)>=distance&&getUnitRemainingAttacks(u)>0);
  if(!attackers.length)return false;
  if(isEnemyBase&&src.units.some(u=>u.baseAttackUsedThisTurn)){logMessage('이 스웜은 이번 턴에 이미 본진을 공격했습니다.',player);return false;}
  let defender=null,friendly=false;
  if(!isEnemyBase){const eligible=(target.units||[]).filter(u=>allowFriendly?u.owner===player:u.owner!==player);if(!eligible.length)return false;defender=eligible[Math.floor(Math.random()*eligible.length)];friendly=defender.owner===player;}
  // One click = one target cell. Every available member of the attacking stack resolves separately.
  stackActors.filter(u=>getUnitRemainingAttacks(u)>0).forEach(u=>{u.remainingAttacks=Math.max(0,getUnitRemainingAttacks(u)-1);u.hasAttackedThisTurn=true;u.actionUsedThisTurn=true;});
  playGameSfx('attack',unit.name);
  if(isEnemyBase){const enemy=player===1?p2:p1;enemy.hp=Math.max(0,enemy.hp-1);enemy.baseRewardStars=Math.min(2,Math.max(0,Number(enemy.baseRewardStars||0))+1);src.units.forEach(u=>u.baseAttackUsedThisTurn=true);const reward=enemy.baseRewardStars<2?'별도 본진 보상 +1⭐':'별도 본진 보상 별 한도(2)에 도달';logMessage(`🚨 본진 피격! P${player===1?2:1} 본진 HP ${enemy.hp}/3 · ${reward} (${formatPlayerStars(enemy)})`,player);}
  else {
    let totalDamage=0;const detail=[];
    for(const attacker of attackers){const raw=attacker.atk-defender.def;if(raw>0){totalDamage+=raw;detail.push(`${attacker.name} ${attacker.atk}−${defender.def}=+${raw}`);}else{const roll=Math.floor(Math.random()*6)+1,success=v194LuckySuccess(attacker.atk,defender.def,roll),rule=v194LuckyRule(attacker.atk,defender.def);if(success){totalDamage+=1;detail.push(`${attacker.name} ${attacker.atk}−${defender.def}=${raw}, 럭키 ${roll}=+1 (${rule})`);}else detail.push(`${attacker.name} ${attacker.atk}−${defender.def}=${raw}, 럭키 ${roll}=+0 (${rule})`);}}
    defender.hp-=totalDamage;logMessage(`${friendly?'🟠 아군 공격':'⚔️ 스웜 단일 대상 공격'}: ${defender.name}에게 총 피해 ${totalDamage} · ${detail.join(' | ')}`,player);
    if(defender.hp<=0){playGameSfx('death',defender.name);logMessage(`💀 ${friendly?'아군 ':''}${defender.name} 파괴`,player);const st=uniqueMonsterStates[defender.name];if(st){st.isAlive=MONSTER_TYPES.some(m=>m.name===defender.name&&board.some(row=>row.some(cell=>cell.units?.some(u=>u.name===defender.name))));st.cooldown=0;}const ix=target.units.indexOf(defender);if(ix>=0)target.units.splice(ix,1);}
  }
  updateHUD();renderBoard();dttDeferAttack(sr,sc,tr,tc);checkWinConditions();return true;
};
// More forceful combat motion cue: keep the existing highlight and add a quick lunge/impact flash.
if(!document.getElementById('v194-motion-style')){const st=document.createElement('style');st.id='v194-motion-style';st.textContent=`.attack-source{animation:v194-lunge .24s ease-in-out 2;z-index:4!important}.attack-target{animation:v194-impact .34s ease-out 2;z-index:4!important}@keyframes v194-lunge{0%{transform:translate(0,0) scale(1)}45%{transform:translate(var(--lunge-x,4px),var(--lunge-y,-4px)) scale(1.08)}100%{transform:translate(0,0) scale(1)}}@keyframes v194-impact{0%{filter:brightness(1);box-shadow:0 0 0 rgba(248,113,113,0)}35%{filter:brightness(1.8);box-shadow:0 0 22px rgba(248,113,113,.9)}100%{filter:brightness(1);box-shadow:0 0 0 rgba(248,113,113,0)}}`;document.head.appendChild(st);}
// Round-aware log headers. Each player action+combat turn receives a visible separator.
let v194LogPlayer=null,v194Round=1,v194OriginalLogMessage=logMessage;
logMessage=function(msg,type='sys'){
  const box=document.getElementById('game-log');if(!box)return;
  if(v194LogPlayer===null){v194LogPlayer=currentPlayer;}
  else if(currentPlayer!==v194LogPlayer){if(v194LogPlayer===2&&currentPlayer===1)v194Round++;v194LogPlayer=currentPlayer;box.innerHTML+=`<div class="v194-turn-divider">━━━━━━━━ 라운드 ${v194Round} · P${currentPlayer} 턴 시작 ━━━━━━━━</div>`;}
  v194OriginalLogMessage(msg,type);
};
if(!document.getElementById('v194-log-style')){const st=document.createElement('style');st.id='v194-log-style';st.textContent=`.v194-turn-divider{position:sticky;top:0;background:#24364d;color:#fde68a;border-top:1px solid #64748b;border-bottom:1px solid #64748b;padding:7px 5px;margin:8px 0 5px;text-align:center;font-weight:800;font-size:12px;z-index:2}`;document.head.appendChild(st);}
// Increase effect sound level while retaining individual sound design.
const v194OldTone=sfxTone,v194OldNoise=sfxNoise;
sfxTone=function(ctx,frequency,offset,duration,wave='sine',volume=0.02,endFrequency=null){return v194OldTone(ctx,frequency,offset,duration,wave,Math.min(0.075,volume*2.15),endFrequency);};
sfxNoise=function(ctx,offset=0,duration=.07,volume=.007){return v194OldNoise(ctx,offset,duration,Math.min(.028,volume*2.0));};
const v194OldPlaySfx=playGameSfx;
playGameSfx=function(kind,detail=''){if(kind==='summon'){const ctx=getGameSfxContext();if(ctx){sfxTone(ctx,330,0,.09,'triangle',.035,440);sfxTone(ctx,495,.07,.11,'sine',.026,660);sfxTone(ctx,660,.14,.1,'triangle',.018,520);}return;}if(kind==='dice'){const ctx=getGameSfxContext();if(ctx){sfxNoise(ctx,0,.12,.014);sfxTone(ctx,420,.02,.08,'triangle',.025,720);}return;}return v194OldPlaySfx(kind,detail);};
// A lightweight original tavern-style loop synthesized locally; no external copyrighted music files.
let v194BgmEnabled=false,v194BgmTimer=null,v194BgmStep=0,v194BgmVolume=.12,v194BgmContext=null;
const v194Melody=[392,494,587,494,440,523,659,523,392,494,587,784,659,587,494,440,392,330,392,494,440,392,330,294];
function v194PlayBgmNote(){if(!v194BgmEnabled)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;try{if(!v194BgmContext)v194BgmContext=new AC();const ctx=v194BgmContext;if(ctx.state==='suspended')ctx.resume().catch(()=>{});const t=ctx.currentTime;const freq=v194Melody[v194BgmStep%v194Melody.length];const o=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();o.type='triangle';o.frequency.setValueAtTime(freq,t);f.type='lowpass';f.frequency.value=1500;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v194BgmVolume*.40,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+.30);o.connect(f);f.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.32);
    if(v194BgmStep%2===0){const bass=ctx.createOscillator(),bg=ctx.createGain();bass.type='triangle';bass.frequency.value=[98,130.8,146.8,110][Math.floor(v194BgmStep/2)%4];bg.gain.setValueAtTime(.0001,t);bg.gain.linearRampToValueAtTime(v194BgmVolume*.28,t+.02);bg.gain.exponentialRampToValueAtTime(.0001,t+.38);bass.connect(bg);bg.connect(ctx.destination);bass.start(t);bass.stop(t+.4);}v194BgmStep++;v194BgmTimer=setTimeout(v194PlayBgmNote,310);}catch(_){}}
function toggleV194Bgm(){v194BgmEnabled=!v194BgmEnabled;const b=document.getElementById('v194-bgm-toggle');if(b)b.textContent=v194BgmEnabled?'🎻 선술집 BGM 켜짐':'🎵 선술집 BGM 꺼짐';if(v194BgmTimer)clearTimeout(v194BgmTimer);if(v194BgmEnabled){v194BgmStep=0;v194PlayBgmNote();}}
function setV194BgmVolume(v){v194BgmVolume=Math.max(0,Math.min(.45,Number(v)/100));}
// Dice roll sound when the user initiates a roll; AI rolls remain represented in the action log.
const v194OldFinishAction=finishActionAndAutoTransition;
finishActionAndAutoTransition=function(summaryLog,isDiceAction=false){
  const text=String(summaryLog||'');
  if(/AI.*주사위|\[주사위\]/.test(text))playGameSfx('dice');
  else if(/AI.*소환|\[(?:AI 전술 소환|AI 즉시 소환|AI 전개도 소환|AI 간이 전개도 소환)/.test(text))playGameSfx('summon',text);
  else if(/\[즉시소환\]|\[전개도 소환\]|\[간이 전개도 소환\]/.test(text))playGameSfx('summon',text);
  return v194OldFinishAction(summaryLog,isDiceAction);
};
const v194OldActionRollDice=actionRollDice;
actionRollDice=function(){playGameSfx('dice');return v194OldActionRollDice();};
// Adjust AI action scores: path destruction is an emergency/last-resort action, never a reflex.
const v194OldGetCandidates=v19GetActionCandidates;
v19GetActionCandidates=function(player,threatMaps){
  let list=v194OldGetCandidates(player,threatMaps)||[];const own=player===1?p1:p2,enemy=player===1?p2:p1;
  const ownBaseRow=player===1?9:0,enemyBaseRow=player===1?0:9;
  let enemyNearOwn=0,highThreat=0,ownHigh=0;
  for(let r=0;r<10;r++)for(let c=0;c<8;c++)for(const u of (board[r][c].units||[])){if(u.owner!==player){if(Math.abs(r-ownBaseRow)<=3)enemyNearOwn++;if(u.level>=7&&Math.abs(r-ownBaseRow)<=5)highThreat++;}else if(u.level>=6)ownHigh++;}
  // If the base is endangered, remove destruction candidates entirely; spend the action on economy or defense.
  const emergency=own.hp<=1||enemyNearOwn>=2||highThreat>0;
  list=list.filter(c=>!(c.type==='destroy'&&(emergency||own.hp<=2)));
  for(const c of list){
    if(c.type==='destroy')c.score-=24; // strong last-resort penalty even if the cut has some value
    if(c.type==='dice'&&own.hp<=2&&own.stars<5)c.score+=18;
    if(c.type==='dice'&&enemy.stars>=4&&own.stars<3)c.score+=7;
    if(c.type==='summon'){
      if(c.monster.level>=6)c.score+= (own.hp<=2?15:4)+(highThreat?12:0);
      if(c.monster.level<=2&&highThreat&&c.monster.atk<=Math.max(0,...MONSTER_TYPES.filter(m=>m.level>=7).map(m=>m.def)))c.score-=9;
      if(own.hp<=1&&c.monster.def>=2)c.score+=13;
    }
    if(c.type==='path'&&enemyNearOwn>0)c.score+=5;
  }
  // Prefer a real high-level counter to an inexpensive swarm if the opponent has already deployed a boss.
  if(highThreat){for(const c of list){if(c.type==='summon'&&c.monster.level>=6)c.score+=8;if(c.type==='destroy')c.score-=20;}}
  return list.sort((a,b)=>b.score-a.score);
};
// Keep the existing AI's tactical movement/combat routine, but prevent destroy actions during imminent danger.
// Starting order selection: AI is always P2 internally; selecting 'second' simply lets its P2 turn open first.
const v194OldStartGame=startGame;
startGame=function(vsAI,diff){
  v194LogPlayer=null;v194Round=1;v194BgmEnabled=false;if(v194BgmTimer)clearTimeout(v194BgmTimer);const bgmBtn=document.getElementById('v194-bgm-toggle');if(bgmBtn)bgmBtn.textContent='🎵 선술집 BGM 꺼짐';
  v194OldStartGame(vsAI,diff);
  const order=document.getElementById('player-order-select')?.value||'first';
  if(vsAI&&order==='second'){
    currentPlayer=2;phase='action';hasActedThisTurn=false;updateHUD();renderBoard();
    logMessage('선공 설정: AI(P2)가 먼저 행동합니다. 플레이어(P1)는 후공입니다.','sys');
    setTimeout(()=>{if(isAI&&currentPlayer===2&&phase==='action')runAITurn();},450);
  } else if(vsAI){logMessage('선공 설정: 플레이어(P1)가 먼저 행동합니다.','sys');}
  // Put optional music and volume controls next to existing SFX toggle.
  const host=document.getElementById('sfx-toggle')?.parentElement;
  if(host&&!document.getElementById('v194-bgm-toggle')){const b=document.createElement('button');b.id='v194-bgm-toggle';b.textContent='🎵 선술집 BGM 꺼짐';b.style.cssText='background:#6d28d9;padding:4px 8px;margin:0;font-size:11px;white-space:nowrap';b.onclick=toggleV194Bgm;host.insertBefore(b,host.firstChild);const lab=document.createElement('label');lab.title='배경음 음량';lab.style.cssText='display:flex;align-items:center;gap:3px;color:#cbd5e1;font-size:10px;white-space:nowrap';lab.innerHTML='BGM <input id="v194-bgm-volume" type="range" min="0" max="45" value="12" style="width:58px;margin:0" />';lab.querySelector('input').addEventListener('input',e=>setV194BgmVolume(e.target.value));host.insertBefore(lab,host.firstChild);}
};
// Log headings should be present immediately when a new game starts.
