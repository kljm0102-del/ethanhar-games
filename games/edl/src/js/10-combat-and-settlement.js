// v0.80: new easy runs retain a mid-wave challenge without overtaking normal HP.
// v0.79-and-older save games keep their original +60% pressure. Boss data unchanged.
const LATE_WAVE_ENDURANCE=Object.freeze({easy:1.40,general:1.40,normal:1.45,challenge:1.23});
function midWavePressure(w,mode,retainBossPressure=false){if(mode!=='easy'||w<25||w>44)return 1;const ramp=w<=32?(w-24)/8:w<=39?1:(45-w)/6;const peak=retainBossPressure?.60:(Number.isFinite(+game?.easyMidPressureScale)?game.easyMidPressureScale:.60);return 1+peak*Math.max(0,ramp);}
function lateEndurance(w,mode){const m=LATE_WAVE_ENDURANCE[mode]||LATE_WAVE_ENDURANCE.normal;return w<=40?1:1+(m-1)*Math.min(1,(w-40)/10);}
// v0.90 new EXTREME runs only. Exact old curve preserved for imported/in-progress saved runs.
 // 50-100: v0.89 unchanged. Beyond 100: geometric increase accelerates every 50 waves.
 // Each stage multiplies by its per-five-wave factor, capped to avoid Infinity in very long runs.
 const ENDLESS_HP_STAGES=Object.freeze([{until:100,ratio:1.055},{until:150,ratio:1.10},{until:200,ratio:1.14},{until:Infinity,ratio:1.18}]);
 function extremeEnduranceMultiplier(w){
  if(w<=50)return 1;
  if(![1,2].includes(game?.endlessCurveVersion))return Math.min(50,Math.pow(1.055,(w-50)/5));
  let factor=1,prev=50;
  for(const s of ENDLESS_HP_STAGES){
   const steps=Math.max(0,(Math.min(w,s.until)-prev)/5);
   if(steps>0)factor*=Math.pow(s.ratio,steps);
   if(factor>=1e10)return 1e10;
   prev=s.until;
   if(w<=s.until)break;
  }
  return factor;
 }
 function spawnDuration(w,mapId=currentMap.id){const base=29;return game?.endlessTrialVersion===1&&w>50?base*waveCadence(w)/36:base;}
function spawnWave(){if(!hasNextWave())return;game.wave++;game.waveStarts++;const w=game.wave;const rules=difficultyRules(game.difficulty);const baseCount=Math.max(1,Math.round((18+Math.min(w,75)*3.88+rint(0,7))*rules.count*(game.stairRulesVersion===2?(STAIR_BY_ID[game.stairStage]?.countFactor||1):1)*checkpointCountFactor(w)));const boss=w%10===0,elite=w===45||(game.endlessTrialVersion===1&&w>=75&&w<=275&&w%50===25);const horde=game.hordeRulesEnabled===true;const baseNormal=baseCount-(boss||elite?1:0);const normal=Math.max(0,Math.round(baseNormal*(horde?2:1)*endlessCountRatio(w)));const count=normal+(boss||elite?1:0);const interval=spawnDuration(w)/Math.max(normal,1);
 // New split32 sorties: each six-spawn pulse puts three on each flank. This
 // forms small crowds in both lanes; new runs also multiply normal enemies,
 // normalized rewards and HP only for new horde trash. Bosses remain original.
 // Existing unfinished waves from <=v0.77 keep their old spawn schedule.
 const pairedPulse=!legacyMapActive&&!compactMapActive&&w<=40;
 game.waves.push({remaining:normal,timer:0.15,interval,w,laneTurn:0,hordeScale:horde?2:1,
  ...(pairedPulse?{spawnStyle:'paired_pulse',pulseIndex:0,pulseSize:6,pulseGap:Math.min(.09,interval*.70),pulseSpan:interval*6}:{}),
  bossDue:boss,bossTime:game.endlessTrialVersion===1&&w>50?13*waveCadence(w)/36:13,eliteDue:elite,eliteTime:13});game.untilNext=waveCadence(w);game.supply+=supplyWhole(Math.round((20+Math.floor(w*2.1))*rules.waveSupply*(validGrowthSnapshot(game.growth)?game.growth.waveSupply:1))+(w%10===0?(game.growth?.flatPer10||0):0));if(game.legendAidRuleVersion===1&&!game.legendAidGranted&&game.difficulty==='extreme'&&w===75){game.legendAidGranted=true;game.tickets[4]=(game.tickets[4]||0)+1;game.choiceTokens=(game.choiceTokens||0)+1;addLog('75공세 전설 조달 보조 · IV등급 지원권 1장 + 병종 지정권 1장 (이번 원정 1회)');showToast('75공세 조달 지원 · Ⅳ등급 1장 · 병종 지정권 1장');}addLog(currentMap.year+'년 제'+w+'공세 · 마물 '+count+'개체 접근'+(boss?' · '+(game.checkpointRhythmVersion===1&&w<=50?checkpointName(w)+' · ':'')+'주요 보스 포함':elite?' · 정예 선봉 포함':''));if(boss)showToast('경보! 제'+w+'공세 '+(game.checkpointRhythmVersion===1&&w<=50?checkpointName(w)+' · ':'')+'주요 보스 접근');else if(elite)showToast('경보! 제45공세 정예 선봉 접근');else if(w===1)showToast(currentMap.name+' · 첫 공세 접근');save(false);}
// v1.18 new-sortie-only wave pressure: maintains 50-wave challenge after
// stronger stage-wise merges. Affects normal/hard new sorties after wave 16.
// Old saved expeditions and easy/extreme monster health curves are unchanged.
function fusionEnemyPressure(w){
 if(!fusionBalanceEnabled()||!['normal','hard'].includes(game.difficulty))return 1;
 return 1+(game.fusionReworkVersion===1?.30:.90)*Math.min(1,Math.max(0,(w-16)/24));
}
const BOSS_TIME_LIMIT=180;
function nextBossDeadline(){
 if(EDL_WATCH_CHILD)return null;
 let first=null;
 for(const e of game.enemies){
  if(!e.boss||e.hp<=0||!Number.isFinite(e.bossDeadline))continue;
  if(!first||e.bossDeadline<first.bossDeadline||
     (e.bossDeadline===first.bossDeadline&&e.sourceWave<first.sourceWave))first=e;
 }
 return first;
}
function createEnemy(w,boss,elite=false,assignedLane=null,horde=false){
 if(game.enemies.length>=game.enemyCap)return false; // v0.88: never create beyond 200; pending waves retain non-spawned members.
 let kind='raider',n=rng()*100;
 for(const [id,weight] of Object.entries(currentMap.enemyWeights)){n-=weight;if(n<0){kind=id;break;}}
 let k=ENEMY_KINDS[kind];
 if(boss){kind='boss';k={label:activeBoss().bossName,color:activeBoss().bossColor,speed:31,hp:28,armor:.78,r:20};}
 if(elite){kind='elite';k={label:w+'공세 정예 선봉',color:'#e8c37a',speed:36,hp:8.5,armor:.86,r:16};}
 // EDL v0.23: forest-only late ordinary swarm endurance; keep wave counts, bosses and enemy cap intact.
 // v1.27: the new 5/10/12 system receives a modest forest late-wave HP adjustment on easy/normal/hard; legacy and endless extreme retain the original 1.25 multiplier.
 const forestLateHp=1;
 const rules=difficultyRules(game.difficulty);const baseHp=Math.round((17+(game.endlessTrialVersion===1?trialEndlessBaseWave(w):w)*6.5)*k.hp*(w<=20?1:1+0.28*Math.min(1,(w-20)/25))*forestLateHp*rules.hp);const hp=Math.max(1,Math.round(baseHp*lateEndurance(w,game.difficulty)*midWavePressure(w,game.difficulty,boss||elite)*fusionEnemyPressure(w)*(game.endlessTrialVersion===1?trialEndlessHp(w,STAIR_BY_ID[game.stairStage]?.group):((game.difficulty==='extreme'||(game.stairRulesVersion===2&&['vh','x'].includes(STAIR_BY_ID[game.stairStage]?.group)&&w>50))?extremeEnduranceMultiplier(w):1))*stairEnemyFactor(w)*fieldPenalty(game.mapId).hp*checkpointHpFactor(w,boss||elite)*(horde&&!boss&&!elite?.60:1)));game.enemies.push({hordeEra:!!(horde&&!boss&&!elite),rewardShare:(!boss&&!elite?(horde?.5:1)/endlessCountRatio(w):1),id:nextEnemyId++,lane:(legacyMapActive||compactMapActive?'boss':boss?'boss':assignedLane==='right'?'right':'left'),p:0,hp,max:hp,speed:k.speed*(1+Math.min(w,50)*.008)*rules.speed*fieldPenalty(game.mapId).speed,type:kind,name:k.label,color:k.color,armor:k.armor,r:k.r,slow:0,mark:0,shredTime:0,shredStrength:0,boss,elite,sourceWave:w,abilityTime:boss?7:0,abilityActive:0,abilityUses:0});game.spawned++;recordWaveEnemySpawn(game.enemies.at(-1));if(boss)addLog('주요 보스 출현 · '+activeBoss().bossName+' / '+activeBoss().bossSkill);else if(elite)addLog(w+'공세 정예 선봉 출현 · 격퇴 시 전열 돌파'+(w===45?' · Ⅳ등급 지원권':''));}
// v0.68: a support detachment retains a modest basic aura, but additionally
// relays fire control when an ally can actually shoot a marked/slowed enemy.
// This tactical boost coexists with the ordinary supply aura but never stacks
// across several arcane-support detachments. It cannot apply to itself.
function buffFor(u){const pos=POS[u.slot];if(!pos)return 1;let bonus=0,command=0,arcaneFocus=0;
 for(const b of game.units){if(b===u)continue;
  const d=Math.hypot(POS[b.slot][0]-pos[0],POS[b.slot][1]-pos[1]);
  if(game?.fusionReworkVersion===1){const aura=reworkSupportSpeed(b);if(aura>0&&d<unitRange(b))bonus=Math.max(bonus,aura);}
  if(b.type==='arcane_support'&&d<unitRange(b)){
   bonus=Math.max(bonus,(.065+.012*Math.max(0,b.tier-2))*unitFieldSupport(b));
   arcaneFocus=Math.max(arcaneFocus,(.06+.01*Math.max(0,Math.min(3,b.tier-2)))*unitFieldSupport(b));
  }
  if(game?.specialSynergyVersion===1&&b.type==='vanguard_supply'&&d<unitRange(b))
   bonus=Math.max(bonus,(.07+.01*Math.max(0,Math.min(3,b.tier-2)))*unitFieldSupport(b));
  if(b.type==='supply'&&(d<unitRange(b)||(fusionBalanceEnabled()&&Array.isArray(b.supportRelays)&&b.supportRelays.some(idx=>Number.isInteger(idx)&&idx>=0&&idx<POS.length&&!!POS[idx]&&Math.hypot(POS[idx][0]-pos[0],POS[idx][1]-pos[1])<unitRange(b)))))
   bonus=Math.max(bonus,unitFieldSupport(b)*(b.tier===6?(heroTrait(b)==='aura'?.72+LEGEND_SUPPLY_AURA_BONUS:heroTrait(b)==='hybrid'?.64+LEGEND_SUPPLY_AURA_BONUS:.60+LEGEND_SUPPLY_AURA_BONUS):.15+(b.tier-1)*(fusionBalanceEnabled()?V118_SUPPORT_SPEED_STEP:.05)+(b.tier===5&&b.vBranch==='A'?.04:0))+(game?.growth?.supplyRate||0));
  if(heroTrait(b)==='command'&&d<165)command=.09;
 }
 const tacticalTarget=arcaneFocus>0&&game.enemies.some(e=>e.hp>0&&(e.slow>0||e.suppressed>0||e.mark>0)&&Math.hypot(enemyPoint(e)[0]-pos[0],enemyPoint(e)[1]-pos[1])<unitRange(u));
 return 1+bonus+command+(tacticalTarget?arcaneFocus:0);}
// v0.96: Combat engineers provide a small local construction / fire-control boost.
// Enabled only for newly created v0.96 sorties. Previous saves retain their own combat rules.
// Best engineer only: no stacking, no benefit to the engineer itself, no benefit to nonattackers.
function engineerFieldBuff(u){
 if(!game||game.engineerSupportRuleVersion!==1||!u||!POS[u.slot]||!(type(u.type)?.dmg>0))return 1;
 const p=POS[u.slot];let best=0;
 for(const b of game.units){
  if(b===u||b.type!=='engineer'||!POS[b.slot])continue;
  const radius=b.tier===6?136:120;
  if(Math.hypot(POS[b.slot][0]-p[0],POS[b.slot][1]-p[1])>=radius)continue;
  const contribution=.020+.003*Math.max(0,Math.min(5,b.tier-1));
  best=Math.max(best,contribution);
 }
 return 1+best;
}
// Rally support is dynamic: when enemies are in the supporting unit's frontline,
// nearby other attacking units gain damage. Best rally only; not applied to self.
// This does not alter recruit odds, ordinary supply speed aura, or arcane resonance.
function frontlineDamageBuff(u){
 if(!game||!u||!POS[u.slot]||u.type==='vanguard_supply'||!(type(u.type)?.dmg>0))return 1;
 const pos=POS[u.slot];let best=0;
 for(const b of game.units){
  if(b===u||b.type!=='vanguard_supply'||!POS[b.slot])continue;
  const anchor=POS[b.slot],supportRange=unitRange(b);
  if(Math.hypot(pos[0]-anchor[0],pos[1]-anchor[1])>=supportRange)continue;
  const near=125+8*Math.max(0,Math.min(3,b.tier-2));
  if(!game.enemies.some(e=>e.hp>0&&Math.hypot(enemyPoint(e)[0]-anchor[0],enemyPoint(e)[1]-anchor[1])<near))continue;
  best=Math.max(best,(.075+.012*Math.max(0,Math.min(3,b.tier-2)))*unitFieldSupport(b));
 }
 return 1+best;
}

// v1.29: per-tower-type/tier combat contribution ledger. EDL-specific and observational.
// Data persists with THIS candidate's battle save only; prior saves are never rewritten.
function blankCombatLedger(){return {version:1,units:{},waves:{},lastWave:0,totalEffective:0,totalKills:0,samples:0,coverage:{},instances:{},nextTraceSeq:1,traceOverflow:0,pressureWaves:{},enemySources:{}};}
function validCombatLedger(v){return !!v&&v.version===1&&v.units&&typeof v.units==='object'&&!Array.isArray(v.units)&&v.waves&&typeof v.waves==='object'&&!Array.isArray(v.waves)&&Number.isFinite(v.totalEffective)&&v.totalEffective>=0;}

// v1.30: one identity per placement/merge stage. No combat or RNG side effects.
// A merged unit is a NEW stage with links to its parent trace IDs.
function towerTraceCreate(u,parents=[]){
 if(!game||game.fusionReworkVersion!==1||!u)return null;
 const l=game.combatLedger;if(!validCombatLedger(l))return null;
 if(!l.instances)l.instances={};
 if(Object.keys(l.instances).length>=4096){l.traceOverflow=(l.traceOverflow||0)+1;u.traceUid=null;return null;}
 const uid='t'+(l.nextTraceSeq||1);l.nextTraceSeq=(l.nextTraceSeq||1)+1;
 u.traceUid=uid;l.instances[uid]={uid,id:u.type,tier:u.tier,slot:u.slot,parents:parents.slice(0,2),startWave:game.wave,endWave:null,retiredReason:null,invested:Math.max(0,+u.invested||0),shots:0,hits:0,kills:0,effective:0,coverageSamples:0,coverageLinks:0};
 return uid;
}
function towerTraceEnsure(u){if(!u)return null;const l=game?.combatLedger;if(!validCombatLedger(l))return null;
 if(u.traceUid&&l.instances?.[u.traceUid])return u.traceUid;return towerTraceCreate(u);}
function towerTraceRetire(uid,reason){const rec=game?.combatLedger?.instances?.[uid];if(rec&&rec.endWave===null){rec.endWave=game.wave;rec.retiredReason=reason;}}
function towerTraceShot(uid){const r=game?.combatLedger?.instances?.[uid];if(r)r.shots++;}
function towerTraceHit(uid,e,before){const r=game?.combatLedger?.instances?.[uid];if(!r)return;
 const actual=Math.max(0,Math.min(Math.max(0,before),before-e.hp));if(!(actual>0))return;r.effective+=actual;r.hits++;if(before>0&&e.hp<=0)r.kills++;}

// v1.31: wave-pressure telemetry. Read-only observation; does not alter RNG, spawn, damage or rewards.
function enemySourceRecord(sourceWave){
 const l=game?.combatLedger;if(!validCombatLedger(l))return null;
 if(!l.enemySources)l.enemySources={};
 const wave=Math.max(1,Math.floor(+sourceWave||game.wave||1)),key=String(wave);
 if(!l.enemySources[key])l.enemySources[key]={wave,spawned:0,killed:0,spawnByType:{},killByType:{},damageByType:{}};
 return l.enemySources[key];
}
function recordWaveEnemySpawn(e){
 if(!e||game?.fusionReworkVersion!==1)return;
 const r=enemySourceRecord(e.sourceWave);if(!r)return;
 r.spawned++;r.spawnByType[e.type]=(r.spawnByType[e.type]||0)+1;
}
function recordWaveEnemyDamage(e,oldHp,amount){
 if(!e||!(amount>0)||game?.fusionReworkVersion!==1)return;
 const r=enemySourceRecord(e.sourceWave);if(!r)return;
 r.damageByType[e.type]=(r.damageByType[e.type]||0)+amount;
 if(oldHp>0&&e.hp<=0){r.killed++;r.killByType[e.type]=(r.killByType[e.type]||0)+1;}
}
function combatWaveUnitRecord(typeId,tier){
 const l=game?.combatLedger;if(!validCombatLedger(l))return null;
 const wave=Math.max(0,Math.floor(game.wave)),key=typeId+'|'+tier;
 if(wave!==l.lastWave){l.lastWave=wave;const old=Object.keys(l.waves).map(Number).sort((a,b)=>a-b);while(old.length>49)delete l.waves[old.shift()];}
 const w=l.waves[wave]||(l.waves[wave]={});
 return w[key]||(w[key]={effective:0,kills:0,shots:0});
}
function sampleWavePressure(dt){
 if(!game||game.fusionReworkVersion!==1||game.wave<1||!validCombatLedger(game.combatLedger))return;
 const l=game.combatLedger;if(!l.pressureWaves)l.pressureWaves={};
 const wave=Math.max(1,Math.floor(game.wave)),key=String(wave);
 const r=l.pressureWaves[key]||(l.pressureWaves[key]={wave,samples:0,peakAlive:0,peakHeavy:0,peakHorde:0,peakBoss:0,peakElite:0,peakHp:0,peakPending:0,timeAtCap:0,timeAt180:0,timeAt150:0,peakByType:{},peakHpByType:{},lastAlive:0,lastHp:0,lastPending:0});
 const alive=(game.enemies||[]).filter(e=>e.hp>0),byType={},hpByType={};let hp=0,heavy=0,horde=0,boss=0,elite=0;
 for(const e of alive){const ehp=Math.max(0,e.hp);byType[e.type]=(byType[e.type]||0)+1;hpByType[e.type]=(hpByType[e.type]||0)+ehp;hp+=ehp;if(e.type==='brute'||e.type==='frost')heavy++;if(e.hordeEra)horde++;if(e.boss)boss++;if(e.elite)elite++;}
 const pending=(game.waves||[]).reduce((n,q)=>n+Math.max(0,q.remaining||0)+(q.bossDue?1:0)+(q.eliteDue?1:0),0);
 const d=Number.isFinite(dt)?Math.max(0,dt):0;
 r.samples++;r.peakAlive=Math.max(r.peakAlive,alive.length);r.peakHeavy=Math.max(r.peakHeavy,heavy);r.peakHorde=Math.max(r.peakHorde,horde);r.peakBoss=Math.max(r.peakBoss,boss);r.peakElite=Math.max(r.peakElite,elite);r.peakHp=Math.max(r.peakHp,hp);r.peakPending=Math.max(r.peakPending,pending);
 for(const [id,count] of Object.entries(byType))r.peakByType[id]=Math.max(r.peakByType[id]||0,count);
 for(const [id,value] of Object.entries(hpByType))r.peakHpByType[id]=Math.max(r.peakHpByType[id]||0,value);
 if(alive.length>=game.enemyCap)r.timeAtCap+=d;if(alive.length>=180)r.timeAt180+=d;if(alive.length>=150)r.timeAt150+=d;
 r.lastAlive=alive.length;r.lastHp=hp;r.lastPending=pending;r.lastByType=byType;r.lastHpByType=hpByType;
 const waves=Object.keys(l.pressureWaves).map(Number).sort((a,b)=>a-b);while(waves.length>50)delete l.pressureWaves[waves.shift()];
 if(l.enemySources){const origins=Object.keys(l.enemySources).map(Number).sort((a,b)=>a-b);while(origins.length>50)delete l.enemySources[origins.shift()];}
}

function combatUnitRecord(typeId,tier){if(!game||game.fusionReworkVersion!==1)return null;
 if(!validCombatLedger(game.combatLedger))game.combatLedger=blankCombatLedger();
 const key=typeId+'|'+tier,r=game.combatLedger.units;
 if(!r[key])r[key]={id:typeId,tier,shots:0,hits:0,kills:0,effective:0,boss:0,elite:0,heavy:0,horde:0,other:0};
 return r[key];}
function recordCombatShot(typeId,tier,uid=null){const a=combatUnitRecord(typeId,tier);if(a)a.shots++;const w=combatWaveUnitRecord(typeId,tier);if(w)w.shots=(w.shots||0)+1;towerTraceShot(uid);}
function recordCombatHit(e,oldHp,kind,tier,uid=null){const a=combatUnitRecord(kind,tier);if(!a)return;towerTraceHit(uid,e,oldHp);
 const amount=Math.max(0,Math.min(Math.max(0,oldHp),oldHp-e.hp));if(!(amount>0))return;
 a.hits++;a.effective+=amount;const died=oldHp>0&&e.hp<=0;if(died)a.kills++;
 const category=e.boss?'boss':e.elite?'elite':(e.type==='brute'||e.type==='frost')?'heavy':e.hordeEra===true?'horde':'other';a[category]+=amount;
 const ledger=game.combatLedger;ledger.totalEffective+=amount;if(died)ledger.totalKills++;recordWaveEnemyDamage(e,oldHp,amount);
 const v=combatWaveUnitRecord(kind,tier);if(v){v.effective+=amount;if(died)v.kills++;}
}
function sampleCombatCoverage(dt){if(game?.fusionReworkVersion!==1)return;
 // A range-match sample, NOT estimated causal damage. Recorded no more than every five game seconds.
 const ledger=game.combatLedger;if(!validCombatLedger(ledger)||game.wave<1)return;
 ledger.sampleElapsed=(ledger.sampleElapsed||0)+dt;if(ledger.sampleElapsed<5)return;ledger.sampleElapsed=0;ledger.samples++;
 for(const b of game.units){if(!['watch_line','field_engineer','precision_support','legend_04','legend_09'].includes(b.type)||!POS[b.slot])continue;
  const reach=b.type==='precision_support'?188:unitRange(b),origin=POS[b.slot];
  const links=game.units.filter(u=>u!==b&&type(u.type)?.dmg>0&&POS[u.slot]&&Math.hypot(POS[u.slot][0]-origin[0],POS[u.slot][1]-origin[1])<reach).length;
  const key=b.type+'|'+b.tier;const rec=ledger.coverage[key]||(ledger.coverage[key]={samples:0,links:0,activeSamples:0});rec.samples++;rec.links+=links;if(links)rec.activeSamples++;const trace=ledger.instances?.[towerTraceEnsure(b)];if(trace){trace.coverageSamples++;trace.coverageLinks+=links;}
 }
}
function combatContributionRows(){const l=game?.combatLedger;if(!validCombatLedger(l))return [];
 return Object.values(l.units).map(x=>({...x,share:l.totalEffective>0?x.effective/l.totalEffective*100:0}))
  .sort((a,b)=>b.effective-a.effective||b.kills-a.kills||a.id.localeCompare(b.id));}
function renderTowerContribution(){const node=$('endTowerContribution');if(!node)return;
 const l=game?.combatLedger;if(!validCombatLedger(l)){node.textContent='이전 저장에는 전투 기여도 기록이 없습니다.';return;}
 const rows=combatContributionRows();if(!rows.length){node.textContent='아직 발사·명중 기록이 없습니다.';return;}
 const fmt=n=>Math.round(n||0).toLocaleString('ko-KR');let html='<div class="micro">누적 실제 유효 피해 '+fmt(l.totalEffective)+' · 처치 '+fmt(l.totalKills)+' · 타워별 직접 피해만 집계. 둔화·표식·방어력 약화의 간접 기여는 포함하지 않습니다.</div>';
 if(l.legendOverkill?.targets)html+='<div class="micro">전설 과잉 피해 회수 · 주변 일반 마물 추가 명중 '+fmt(l.legendOverkill.targets)+'회 · 추가 실효 피해 '+fmt(l.legendOverkill.effective)+' · 추가 처치 '+fmt(l.legendOverkill.kills)+' (직접 피해 합계에 포함, 별도 가산 금지)</div>';
 html+='<div style="max-height:235px;overflow:auto"><table style="width:100%;border-collapse:collapse;font-size:12px"><thead><tr><th>타워</th><th>피해</th><th>비중</th><th>처치</th><th>발사</th></tr></thead><tbody>';
 for(const x of rows){html+='<tr><td>'+escapeHtml(type(x.id)?.name||x.id)+' '+toRoman(x.tier)+'</td><td>'+fmt(x.effective)+'</td><td>'+x.share.toFixed(1)+'%</td><td>'+fmt(x.kills)+'</td><td>'+fmt(x.shots)+'</td></tr>';}
 html+='</tbody></table></div>';
 const support=Object.entries(l.coverage||{}).sort((a,b)=>b[1].links-a[1].links);if(support.length){html+='<div class="micro" style="margin-top:6px">지원 범위 관측(5초 간격, 버프 피해량 아님): '+support.map(([key,v])=>{const [id,tier]=key.split('|');return escapeHtml(type(id)?.name||id)+' '+tier+'단계 '+v.activeSamples+'/'+v.samples+'회 활성 · 범위 내 공격조 접점 '+v.links+'회';}).join(' / ')+'</div>';}
 html+='<div class="micro">합성 전 피해도 보존됩니다. 개체별 표는 배치·합성 단계별 기록입니다.</div>';
 const instanceRows=Object.values(l.instances||{}).sort((a,b)=>b.effective-a.effective||b.kills-a.kills).slice(0,25);
 if(instanceRows.length){html+='<details style="margin-top:6px"><summary>개별 타워 기록 · 피해 상위 '+instanceRows.length+'개 단계</summary><div style="max-height:175px;overflow:auto"><table style="width:100%;font-size:12px"><thead><tr><th>개체</th><th>타워</th><th>피해</th><th>처치</th><th>기록 공세</th></tr></thead><tbody>';
 for(const x of instanceRows){html+='<tr><td>'+escapeHtml(x.uid)+'</td><td>'+escapeHtml(type(x.id)?.short||x.id)+' '+toRoman(x.tier)+'</td><td>'+fmt(x.effective)+'</td><td>'+fmt(x.kills)+'</td><td>'+x.startWave+'~'+(x.endWave===null?'현역':x.endWave)+'</td></tr>';}
 html+='</tbody></table></div></details>';}
 const pressure=Object.values(l.pressureWaves||{}).sort((a,b)=>a.wave-b.wave).slice(-10);
 if(pressure.length){
  html+='<details style="margin-top:6px"><summary>공세별 압박·타워 활동 기록 · 최근 '+pressure.length+'공세</summary><div class="micro">최고 동시 생존·마물 체력은 해당 공세 진행 중 관측한 최댓값입니다. 잔여 소환은 해당 공세 종료 시 대기 중인 수입니다. 타워 피해·발사는 해당 공세에서 발생한 직접 기록이며 간접 지원 피해는 미포함입니다.</div>';
  html+='<div style="max-height:230px;overflow:auto"><table style="width:100%;font-size:11px"><thead><tr><th>공세</th><th>최고 생존</th><th>중장형</th><th>최고 잔여 HP</th><th>종료 대기</th><th>200 도달</th><th>상위 타워</th></tr></thead><tbody>';
  for(const w of pressure){
   const tw=l.waves?.[w.wave]||{},entries=Object.entries(tw).sort((a,b)=>(b[1].effective||0)-(a[1].effective||0));
   const top=entries[0],topParts=top?top[0].split('|'):[],topName=top?((type(topParts[0])?.short||topParts[0])+' '+topParts[1]+'단계'): '—';
   const src=l.enemySources?.[String(w.wave)],spawnText=src?Object.entries(src.spawnByType||{}).sort((a,b)=>b[1]-a[1]).map(([id,n])=>(ENEMY_KINDS[id]?.label||id)+' '+n).join(' · '):'출현 기록 없음';
   const killText=src?Object.entries(src.killByType||{}).sort((a,b)=>b[1]-a[1]).map(([id,n])=>(ENEMY_KINDS[id]?.label||id)+' '+n).join(' · '):'';
   html+='<tr><td>'+w.wave+'</td><td>'+w.peakAlive+'/200</td><td>'+w.peakHeavy+'</td><td>'+fmt(w.peakHp)+'</td><td>'+fmt(w.lastPending)+'</td><td>'+((w.timeAtCap||0)>0?(w.timeAtCap).toFixed(1)+'초':'—')+'</td><td>'+escapeHtml(topName)+' '+fmt(top?.[1]?.effective)+'</td></tr>';
   html+='<tr><td colspan="7"><div class="micro">마물 출현: '+escapeHtml(spawnText)+' · 처치: '+escapeHtml(killText||'—')+' · 타워 발사 '+fmt(entries.reduce((n,x)=>n+(x[1].shots||0),0))+'회</div></td></tr>';
  }
  html+='</tbody></table></div></details>';
 }
 if(l.traceOverflow)html+='<div class="micro">개체별 최대 기록 4,096개를 초과한 '+l.traceOverflow+'개는 개별 추적에서 제외되었으나 병종별 총계는 유지됩니다.</div>';
 node.innerHTML=html;
 const line=document.createElement('div'),pick=document.createElement('select'),amount=document.createElement('span');
 pick.setAttribute('aria-label','피해를 비교할 병종과 등급');
 amount.setAttribute('aria-live','polite');
 for(const row of rows)pick.add(new Option(type(row.id).short+' '+toRoman(row.tier)));
 const show=()=>{
  const row=rows[pick.selectedIndex];
  amount.textContent=Number.isFinite(row.boss)?' 비보스 '+fmt(row.effective-row.boss)+' · 보스 '+fmt(row.boss):' 대상별 기록 없음';
 };
 pick.onchange=show;show();
 line.append('직접 피해 ',pick,amount);node.firstElementChild.after(line);
}
function fireShot(u,e,base,auxiliary=false){recordCombatShot(u.type,u.tier,towerTraceEnsure(u));const pos=POS[u.slot],p=type(u.type),trait=heroTrait(u);
 if(u.type==='formation'&&!auxiliary)u.volleyShots=(Math.max(0,Math.floor(u.volleyShots||0))+1)%3;
 game.shots.push({x:pos[0],y:pos[1],tar:e.id,speed:u.type==='crossbow'?680:570,dmg:base,sourceTraceId:u.traceUid||null,
 // v1.19 trial: reclaim a *fraction of already wasted* high-tier engineer fire.
 // No additional firing, normal shot DPS buff, or boss splash. Old saves opt out.
 engineerRecovery:game?.engineerProjectileRecoveryVersion===1&&u.type==='engineer'&&u.tier>=3,
 sourceSlot:u.slot,sourceRange:unitRange(u),retargetCount:0,
 suppressionPulse:u.type==='formation'&&!auxiliary&&u.volleyShots===0,
 dwarfCount:u.type==='dwarf'&&u.tier>=3?(trait==='hammermaster'||(u.tier===5&&u.vBranch==='B')?2:1):0,dwarfRadius:u.type==='dwarf'?42:0,dwarfShare:u.type==='dwarf'?.43:0,
 r:u.type==='blast_arrow'||u.type==='legend_12'?36+(game?.fusionReworkVersion===1&&u.type==='blast_arrow'?roleStep232(u.tier):Math.max(0,u.tier-3))*4+(game?.fusionReworkVersion===1&&game?.growth?.breakthroughMagic===true?8:0):u.type==='arcane_support'?40+4*(u.tier-2):(u.type==='mage'?((trait==='blast'?86:(u.tier===5?(u.vBranch==='A'?60:52):46))+(game?.growth?.breakthroughMagic===true?8:0)):0),pierce:['crossbow','piercer','wall_crossbow','legend_08'].includes(u.type)?1:0,reworkChainCount:game?.fusionReworkVersion===1&&u.type==='legend_08'?2:1,
 pierceShare:game?.fusionReworkVersion===1&&u.type==='crossbow'?(u.tier===1?.45:.55):game?.fusionReworkVersion===1&&['piercer','wall_crossbow'].includes(u.type)?(.50+.05*roleStep232(u.tier)):game?.fusionReworkVersion===1&&u.type==='legend_08'?.46:trait==='pierce'?.72:(u.tier===5&&u.vBranch==='A'?.65:.55),
 armorPierceExtra:game?.fusionReworkVersion===1?(['piercer','wall_crossbow','legend_08'].includes(u.type)&&game?.growth?.breakthroughHeavy===true?1:0):(u.type==='crossbow'&&u.tier>=3&&game?.growth?.breakthroughHeavy===true?1:0),
 runicEchoCount:game?.specialSynergyVersion===1&&u.type==='runic_marksman'?(u.tier>=4?2:1):0,
 runicEchoShare:u.tier>=4?.23:.24,heroTrait:trait,vBranch:u.tier===5?u.vBranch:null,
 c:u.tier===5&&u.vBranch==='B'?'#9fe5f0':u.tier===5&&u.vBranch==='A'?'#f4c17b':p.proj,kind:u.type,tier:u.tier,ttl:2.4});
 game.fx.push({x:pos[0],y:pos[1],life:.17,kind:'fire',c:p.c});}
// v1.38 EDL-only tactical recovery: single-target legends recover only a bounded
// fraction of damage ALREADY wasted on an ordinary enemy. No new shots, no
// boss/elite transfer, no chaining, no guarantee of a wave clear; AoE legends
// keep their existing distinct roles. All follow-up damage uses the same combat ledger.
function reworkLegendOverkill(shot,defeated,beforeHp,hitX,hitY){
 if(game?.fusionReworkVersion!==1||game.legendOverkillRecoveryVersion!==1||shot?.tier!==6||
    !REWORK_LEGEND_TYPES[shot.kind]||shot.kind==='legend_08'||shot.kind==='legend_12'||
    !defeated||beforeHp<=0||defeated.hp>=0||defeated.boss||defeated.elite)return;
 const unused=Math.max(0,-defeated.hp);
 const total=Math.min(shot.dmg*.20,unused*.15);
 if(total<=1)return;
 const near=game.enemies.filter(e=>e!==defeated&&e.hp>0&&!e.boss&&!e.elite&&
   Math.hypot(enemyPoint(e)[0]-hitX,enemyPoint(e)[1]-hitY)<82)
  .sort((a,b)=>Math.hypot(enemyPoint(a)[0]-hitX,enemyPoint(a)[1]-hitY)-
                   Math.hypot(enemyPoint(b)[0]-hitX,enemyPoint(b)[1]-hitY)||a.id-b.id)
  .slice(0,2);
 if(!near.length)return;
 const each=total/near.length;
 const r=game.combatLedger.legendOverkill||(game.combatLedger.legendOverkill={triggers:0,targets:0,effective:0,kills:0});
 r.triggers++;
 for(const e of near){const old=e.hp;damage(e,each,shot.kind,shot.heroTrait,shot.vBranch,shot.tier,shot.sourceTraceId);
   const actual=Math.max(0,Math.min(old,old-e.hp));r.targets++;r.effective+=actual;if(old>0&&e.hp<=0)r.kills++;
 }
}
// v1.47: conditional bonuses from the equipped growth snapshot, not from collection ownership.
function rareGearDamageMultiplier(e){
 const g=game?.growth;let m=1;
 if(g?.bossFinish>0&&e.boss&&e.max>0&&e.hp<=e.max*.5)m*=1+Math.min(.20,g.bossFinish);
 if(g?.clusterStrike>0&&!e.boss&&!e.elite){let count=0;const circuit=enemyCircuit(e);for(const other of game.enemies){if(other===e||other.hp<=0||other.boss||other.elite||(other.lane||'boss')!==(e.lane||'boss'))continue;const d=Math.abs(other.p-e.p)%circuit;if(Math.min(d,circuit-d)<=80&&++count>=3){m*=1+Math.min(.24,g.clusterStrike);break;}}}
 if(g?.lastStand>0&&routeCompletion(e)%1>=.75)m*=1+Math.min(.36,g.lastStand);
 return m;
}
function damage(e,damage,kind,trait=null,vBranch=null,sourceTier=2,sourceTraceId=null){if(e.hp<=0)return;const combatHpBefore=e.hp;let roleBonus=['engineer','siege_artillery','legend_01','legend_07'].includes(kind)?(e.boss?1.55:e.type==='brute'?1.22:1):1;
 // Stone-bridge weakness system stays unchanged; new horde rules apply only to tagged trash.
 // No map-specific tower damage multiplier in ordinary expeditions.
 let skillMult=1;
 if(e.boss){if(activeBoss().bossTrait==='ice'&&e.abilityActive>0)skillMult=.82;else if(activeBoss().bossTrait==='crack'&&e.abilityActive>0)skillMult=1.45;}
 if(activeBoss().bossTrait==='crack'&&!e.boss&&(e.type==='brute'||e.type==='frost')&&game.enemies.some(b=>b.boss&&b.hp>0&&b.abilityActive>0&&Math.abs(b.p-e.p)<240))skillMult*=1.22;
 if(kind==='dwarf'&&(e.type==='brute'||e.type==='frost'||e.boss||e.elite))roleBonus*=1.18;
 if(kind==='engineer'&&vBranch==='A'&&e.boss)roleBonus*=1.08;
 if(kind==='runic_marksman'){
  const [ex,ey]=enemyPoint(e);
  const isolated=!game.enemies.some(other=>other!==e&&other.hp>0&&Math.hypot(enemyPoint(other)[0]-ex,enemyPoint(other)[1]-ey)<90);
  if(isolated)roleBonus*=(game?.specialBalanceVersion===1?1.40:1.22)+.02*Math.max(0,Math.min(3,sourceTier-2));
 }
 if(game?.fusionReworkVersion===1){const k=roleStep232(sourceTier);if(kind==='engineer'&&e.boss)roleBonus=(sourceTier===1?1.40:1.55);if(kind==='siege_artillery'&&e.boss)roleBonus=1.55+.05*k;if(kind==='siege_guard'&&(e.boss||e.elite||e.type==='brute'||e.type==='frost'))roleBonus*=1.12+.04*k;}
 if(trait==='armor'&&(e.type==='brute'||e.type==='frost'))roleBonus*=1.10;
 if(trait==='boss'&&e.boss)roleBonus*=1.12;
 if(trait==='arcane'&&e.boss)roleBonus*=1.65;
 const shredAmp=(attackKindOf(kind)==='physical'&&e.shredTime>0)?(1+(e.shredStrength||0)):1;
 // v1.27: preserve the original horde focus bonus and carry it through the new 5/10/12 recipe lineage.
 const focusBoost=e.hordeEra===true&&!e.boss&&!e.elite?((['crossbow','engineer','scout','spear','dwarf','runic_marksman','formation','vanguard_supply'].includes(kind)||(game?.fusionReworkVersion===1&&['crossbow','engineer','scout','spear'].some(base=>reworkHasBase(kind,base))))?1.40:(kind==='archer'||(game?.fusionReworkVersion===1&&reworkHasBase(kind,'archer'))?1.13:1)):1;
 const g=game?.growth;
 if(e.type==='brute'||e.type==='frost'){
  const heavyCrossbowTarget=game?.fusionReworkVersion===1?(reworkHasBase(kind,'crossbow')||reworkHasBase(kind,'engineer')):['engineer','crossbow'].includes(kind);
  const heavyEngineerTarget=game?.fusionReworkVersion===1?reworkHasBase(kind,'engineer'):['engineer','dwarf'].includes(kind);
  if(heavyCrossbowTarget)roleBonus*=1+(g?.heavyCrossbow||0);
  if(heavyEngineerTarget)roleBonus*=1+(g?.heavyEngineerDwarf||0);
 }
 if(e.boss&&growthMagicBossTarget(kind))roleBonus*=1+(g?.magicBoss||0);
 const baseDealt=Math.max(1,damage*rareGearDamageMultiplier(e)*focusBoost*targetFieldDamage(e)*roleBonus*reworkLegendModifier(kind,e)*skillMult*e.armor*shredAmp*(e.mark>0?1+(e.markStrength||.16):1));
 const weakness=weaknessFor(e),attackType=attackKindOf(kind);
 const weakHit=!!(weakness&&attackType===weakness.kind);
 const dealt=baseDealt*(weakHit?1+weakness.bonus:1)*eliteRallyMultiplier(e);
 e.hp-=dealt;recordCombatHit(e,combatHpBefore,kind,sourceTier,sourceTraceId);
 if(weakHit&&game.fx.length<75&&game.elapsed>=(e.nextWeakFlashAt||0)){
  const [wx,wy]=enemyPoint(e);game.fx.push({x:wx,y:wy,life:.32,kind:'weak',c:attackType==='magic'?'#dfc4ff':'#f6cb86'});
  e.nextWeakFlashAt=game.elapsed+.58;
 }
 if(kind==='dwarf'&&(e.type==='brute'||e.type==='frost'||e.boss||e.elite)){const incoming=trait==='hammermaster'?.16:vBranch==='A'?.16:.09;e.shredStrength=Math.max(e.shredTime>0?(e.shredStrength||0):0,incoming);e.shredTime=2.6;}
 if(kind==='formation'){e.slow=Math.max(e.slow,game?.fusionReworkVersion===1?1.05+.12*roleStep232(sourceTier):(game?.specialSynergyVersion===1?1.05:.90)+.12*Math.max(0,Math.min(3,sourceTier-2)));}
 if(kind==='vanguard_supply'&&game?.specialSynergyVersion===1){e.slow=Math.max(e.slow,.75);}
 if(kind==='arcane_support'){e.slow=Math.max(e.slow,.78);}
 if(game?.fusionReworkVersion===1&&kind==='wall_crossbow'&&(e.type==='brute'||e.type==='frost'||e.boss||e.elite)){e.shredStrength=Math.max(e.shredTime>0?(e.shredStrength||0):0,.035+.015*roleStep232(sourceTier));e.shredTime=2.0;}
 reworkLegendAfterDamage(kind,e);
 if(kind==='spear'){e.slow=Math.max(e.slow,game?.fusionReworkVersion===1?(sourceTier===1?1.10:1.35):trait==='hold'?2:vBranch==='A'?1.8:1.3);if(trait==='hold'||vBranch==='A')e.holdSlow=Math.max(e.holdSlow||0,trait==='hold'?2:1.3);}
 if(kind==='scout'){const prior=e.mark>0?(e.markStrength||0):0;e.mark=2.3;e.markStrength=game?.fusionReworkVersion===1?Math.max(prior,sourceTier===1?.12:.16):trait==='mark'?.22:vBranch==='A'?.20:.16;
  if(trait==='trail')e.slow=Math.max(e.slow,.7);}if(e.hp<=0){if(game?.fusionReworkVersion===1&&kind==='legend_03'){const lord=game.units.find(u=>u.type==='legend_03');if(lord)lord.reworkEliminations=Math.min(10,Math.max(0,lord.reworkEliminations||0)+1);}game.kills++;if(!(e.boss&&e.sourceWave>=50))game.supply+=killSupplyCredit((2+Math.floor(e.sourceWave/15))*(Number.isFinite(e.rewardShare)?e.rewardShare:(e.hordeEra===true?.5:1))*lateKillSupplyFactor(e.sourceWave));game.fx.push({x:enemyPoint(e)[0],y:enemyPoint(e)[1],life:.35,kind:'hit',c:(e.boss||e.elite)?'#ffcf79':'#ead8ba'});if(e.boss){game.bossKills++;if(grantBossReward(e.sourceWave))game.bossRewardCount++;}else if(e.elite){game.eliteKills++;grantEliteReward(e.sourceWave);}}}
// Every third formation projectile pulses through a small cluster. A per-enemy
// resistance window prevents perpetual strong suppression by multiple towers.
// Normal single-target slowing remains, but special suppression never freezes.
function applyFormationPulse(primary,tier){if(!primary||primary.hp<=0)return 0;
 const pos=enemyPoint(primary),radius=64+4*(game?.fusionReworkVersion===1?roleStep232(tier):Math.max(0,Math.min(3,tier-2)));
 const targets=game.enemies.filter(e=>e.hp>0&&Math.hypot(enemyPoint(e)[0]-pos[0],enemyPoint(e)[1]-pos[1])<=radius)
  .sort((a,b)=>(a===primary?-1:b===primary?1:Math.abs(a.p-primary.p)-Math.abs(b.p-primary.p))).slice(0,game?.specialSynergyVersion===1&&tier>=4?5:4);
 let count=0;
 for(const e of targets){if((e.suppressLock||0)>0)continue;
  e.suppressed=Math.max(e.suppressed||0,(game?.specialSynergyVersion===1?.85:.7)+.10*(game?.fusionReworkVersion===1?roleStep232(tier):Math.max(0,Math.min(3,tier-2))));
  e.suppressLock=3.2;count++;
 }
 if(count&&visualEffectsOn&&game.fx.length<75)game.fx.push({x:pos[0],y:pos[1],life:.34,kind:'suppressionPulse',c:'#f1d48c'});
 return count;
}
function update(dt){if(!game||game.status!=='playing'||confirmOpen||recallOpen||menuOpen||endOpen)return;dt=Math.min(dt,.065)*game.speed;game.elapsed+=dt;sampleCombatCoverage(dt);if(game.wave===0){game.untilNext-=dt;if(game.untilNext<=0)spawnWave();}else if(hasNextWave()){game.untilNext-=dt;if(game.untilNext<=0)spawnWave();}
 for(let i=game.waves.length-1;i>=0;i--){const q=game.waves[i];q.timer-=dt;let made=0;while(q.remaining>0&&q.timer<=0&&made<20&&game.enemies.length<game.enemyCap){
   if(q.spawnStyle==='paired_pulse'&&!legacyMapActive&&!compactMapActive){
    const pi=q.pulseIndex||0, group=Number.isInteger(q.pulseSize)?q.pulseSize:6;
    createEnemy(q.w,false,false,pi%2?'right':'left',q.hordeScale===2);q.laneTurn=(q.laneTurn||0)+1;q.remaining--;q.pulseIndex=pi+1;
    const gap=Number.isFinite(q.pulseGap)?q.pulseGap:Math.min(.09,q.interval*.70);
    const span=Number.isFinite(q.pulseSpan)?q.pulseSpan:q.interval*group;
    q.timer+=(pi%group===group-1)?Math.max(.001,span-(group-1)*gap):gap;
   }else{
    createEnemy(q.w,false,false,(!legacyMapActive&&!compactMapActive&&(q.laneTurn=(q.laneTurn||0)+1)%2===0)?'right':'left',q.hordeScale===2);q.remaining--;q.timer+=q.interval;
   }made++;}
if(q.bossDue){q.bossTime-=dt;if(q.bossTime<=0&&game.enemies.length<game.enemyCap){createEnemy(q.w,true);if(!EDL_WATCH_CHILD)game.enemies.at(-1).bossDeadline=game.elapsed+BOSS_TIME_LIMIT;q.bossDue=false;}}if(q.eliteDue){q.eliteTime-=dt;if(q.eliteTime<=0&&game.enemies.length<game.enemyCap){createEnemy(q.w,false,true,(!legacyMapActive&&!compactMapActive&&q.laneTurn%2===1)?'right':'left');q.eliteDue=false;}}if(!q.bossDue&&!q.eliteDue&&q.remaining<=0)game.waves.splice(i,1);}
 const activeBosses=[];
 for(const e of game.enemies){
  e.slow=Math.max(0,e.slow-dt);e.suppressed=Math.max(0,(e.suppressed||0)-dt);e.suppressLock=Math.max(0,(e.suppressLock||0)-dt);e.holdSlow=Math.max(0,(e.holdSlow||0)-dt);e.mark=Math.max(0,e.mark-dt);e.shredTime=Math.max(0,(e.shredTime||0)-dt);
  if(!e.boss||e.hp<=0)continue;
  e.abilityActive=Math.max(0,(e.abilityActive||0)-dt);
  e.abilityTime=(Number.isFinite(e.abilityTime)?e.abilityTime:7)-dt;
  if(e.abilityTime<=0){
   e.abilityTime=13;e.abilityActive=activeBoss().bossTrait==='crack'?5:activeBoss().bossTrait==='ice'?4:3.5;
   e.abilityUses=(e.abilityUses||0)+1;game.bossSkillsUsed=(game.bossSkillsUsed||0)+1;
   if(game.bossSkillsUsed<=30)addLog(activeBoss().bossName+' · '+activeBoss().bossSkill);
   game.fx.push({x:enemyPoint(e)[0],y:enemyPoint(e)[1],life:.58,kind:'boss',c:activeBoss().bossColor});
  }
  if(e.abilityActive>0)activeBosses.push(e);
 }
 for(const e of game.enemies){
  let speedMod=(e.suppressed||0)>0?.58:(e.slow>0?(e.holdSlow>0?.65:.72):1);
  if(e.boss&&e.abilityActive>0&&['charge','hunt'].includes(activeBoss().bossTrait))speedMod*=activeBoss().bossTrait==='charge'?1.45:1.25;
  if(!e.boss&&activeBosses.length){
   for(const boss of activeBosses){
    if(!nearOnMap(boss,e,240))continue;
    if(activeBoss().bossTrait==='hunt'&&(e.type==='hound'||e.type==='skulk'))speedMod*=1.23;
    else if(activeBoss().bossTrait==='march')speedMod*=1.18;
    break;
   }
  }
  e.p+=e.speed*dt*speedMod*(e.boss?1:1-(game?.growth?.nonbossSlow||0));
 }
 for(const u of game.units){const ut=type(u.type);if(!ut.dmg)continue;u.cd-=dt;const scale=tierScale(u.tier)*tierDamageBonus(u.tier)*vDamageMultiplier(u)*heroDamageMultiplier(u)*unitFieldDamage(u)*frontlineDamageBuff(u)*engineerFieldBuff(u)/fusionShotRhythm(u);if(u.cd<=0){const pos=POS[u.slot],range=unitRange(u);let targets=game.enemies.filter(e=>e.hp>0&&Math.hypot(enemyPoint(e)[0]-pos[0],enemyPoint(e)[1]-pos[1])<range);rankTargets(u,targets,pos);if(targets.length){let shots=1;if(u.type==='archer'&&u.tier>=3)shots=2;if(u.type==='archer'&&u.tier>=5)shots=3;for(let j=0;j<Math.min(shots,targets.length);j++)fireShot(u,targets[j],baseDamageFor(u)*scale*vHoldoverMultiplier(u,targets[j])/(shots===1?1:1.45));
 if(game?.specialSynergyVersion===1&&u.type==='formation'&&u.tier>=3){
  const echoes=u.tier>=5?2:1,share=u.tier>=5?.30:.35;
  for(let j=1;j<=Math.min(echoes,targets.length-1);j++)fireShot(u,targets[j],baseDamageFor(u)*scale*share,true);
 }
 u.cd=ut.cd/(buffFor(u)*heroRate(u)*roleRate232(u)*unitFieldRate(u)*growthArcherRate(u.type)*(u.tier===5&&u.vBranch==='A'&&u.type==='archer'?1.05:1)*(growthMagicTarget(u.type)?1+(game?.growth?.magicRate||0):1)*fusionShotRhythm(u));}else u.cd=.11;}}
 for(let i=game.shots.length-1;i>=0;i--){const s=game.shots[i];s.ttl-=dt;
 let t=game.enemies.find(e=>e.id===s.tar&&e.hp>0);
 // Previously an airborne shell vanished when its target died from another shot.
 // One spatially limited redirect preserves the already fired shell only.
 if(!t&&game?.engineerProjectileRecoveryVersion===1&&s.kind==='engineer'&&s.tier>=3&&s.engineerRecovery&&s.ttl>0&&(s.retargetCount||0)<1&&Number.isInteger(s.sourceSlot)&&s.sourceSlot>=0&&s.sourceSlot<POS.length){
   const home=POS[s.sourceSlot],range=Math.max(0,s.sourceRange||0);
   const alternatives=game.enemies.filter(e=>e.hp>0&&!e.boss&&Math.hypot(enemyPoint(e)[0]-home[0],enemyPoint(e)[1]-home[1])<range&&Math.hypot(enemyPoint(e)[0]-s.x,enemyPoint(e)[1]-s.y)<105)
     .sort((a,b)=>Math.hypot(enemyPoint(a)[0]-s.x,enemyPoint(a)[1]-s.y)-Math.hypot(enemyPoint(b)[0]-s.x,enemyPoint(b)[1]-s.y)||a.id-b.id);
   if(alternatives.length){t=alternatives[0];s.tar=t.id;s.retargetCount=1;}
 }
 if(s.ttl<=0||!t){game.shots.splice(i,1);continue;}const [tx,ty]=enemyPoint(t);const dx=tx-s.x,dy=ty-s.y,d=Math.hypot(dx,dy),step=s.speed*dt;if(d<=step+5){
   if(visualEffectsOn&&s.tier>=5&&game.fx.length<65)game.fx.push({x:tx,y:ty,life:.28,kind:s.tier===6?'legendImpact':s.kind==='mage'?'magicImpact':'eliteImpact',c:s.c});
   if(s.suppressionPulse)applyFormationPulse(t,s.tier);
   const hpBefore=t.hp;
   damage(t,s.dmg,s.kind,s.heroTrait,s.vBranch,s.tier,s.sourceTraceId);
   if(game?.legendOverkillRecoveryVersion===1)reworkLegendOverkill(s,t,hpBefore,tx,ty);
   // No full-damage extra shot: redirect only the capped unused overkill of an
   // engineer projectile, and never into bosses or elites. Adjacent enemies only.
   if(game?.engineerProjectileRecoveryVersion===1&&s.kind==='engineer'&&s.tier>=3&&s.engineerRecovery&&hpBefore>0&&t.hp<0&&!t.boss&&!t.elite){
     const waste=Math.min(s.dmg*.55,Math.max(0,-t.hp)*.45);
     if(waste>1){
       const near=game.enemies.filter(e=>e!==t&&e.hp>0&&!e.boss&&!e.elite&&Math.hypot(enemyPoint(e)[0]-tx,enemyPoint(e)[1]-ty)<72)
         .sort((a,b)=>Math.hypot(enemyPoint(a)[0]-tx,enemyPoint(a)[1]-ty)-Math.hypot(enemyPoint(b)[0]-tx,enemyPoint(b)[1]-ty)||a.id-b.id)[0];
       if(near)damage(near,waste,s.kind,s.heroTrait,s.vBranch,s.tier,s.sourceTraceId);
     }
   }
   if(s.pierce){
    if(s.armorPierceExtra>0&&(t.type==='brute'||t.type==='frost')){
      const secondary=game.enemies.filter(e=>e!==t&&e.hp>0&&nearOnMap(e,t,83)).sort((a,b)=>Math.hypot(enemyPoint(a)[0]-tx,enemyPoint(a)[1]-ty)-Math.hypot(enemyPoint(b)[0]-tx,enemyPoint(b)[1]-ty)).slice(0,2);
      for(const e of secondary)damage(e,s.dmg*(s.pierceShare??.55),s.kind,s.heroTrait,s.vBranch,s.tier,s.sourceTraceId);
    }else{const secondary=game.enemies.filter(e=>e!==t&&e.hp>0&&nearOnMap(e,t,83)).sort((a,b)=>Math.hypot(enemyPoint(a)[0]-tx,enemyPoint(a)[1]-ty)-Math.hypot(enemyPoint(b)[0]-tx,enemyPoint(b)[1]-ty)).slice(0,Math.max(1,Math.min(2,s.reworkChainCount||1)));for(const e of secondary)damage(e,s.dmg*(s.pierceShare??.55),s.kind,s.heroTrait,s.vBranch,s.tier,s.sourceTraceId);}}
if(s.r>0){const nearby=game.enemies.filter(e=>{if(e===t||e.hp<=0)return false;const [x,y]=enemyPoint(e);return Math.hypot(x-tx,y-ty)<s.r;}).sort((a,b)=>Math.hypot(enemyPoint(a)[0]-tx,enemyPoint(a)[1]-ty)-Math.hypot(enemyPoint(b)[0]-tx,enemyPoint(b)[1]-ty)||a.id-b.id).slice(0,s.kind==='blast_arrow'?5:8);for(const e of nearby)damage(e,s.dmg*(game?.fusionReworkVersion===1&&s.kind==='blast_arrow'?(.50+.025*roleStep232(s.tier)):s.kind==='mage'&&s.heroTrait==='blast'?.82:s.kind==='mage'&&s.vBranch==='A'?.62:.54),s.kind,s.heroTrait,s.vBranch,s.tier,s.sourceTraceId);}
   if(s.runicEchoCount>0){const nearby=game.enemies.filter(e=>e!==t&&e.hp>0&&Math.hypot(enemyPoint(e)[0]-tx,enemyPoint(e)[1]-ty)<72).sort((a,b)=>Math.hypot(enemyPoint(a)[0]-tx,enemyPoint(a)[1]-ty)-Math.hypot(enemyPoint(b)[0]-tx,enemyPoint(b)[1]-ty)||a.id-b.id).slice(0,s.runicEchoCount);for(const e of nearby)damage(e,s.dmg*s.runicEchoShare,s.kind,s.heroTrait,s.vBranch,s.tier,s.sourceTraceId);}
   if(s.dwarfCount>0){const nearby=game.enemies.filter(e=>{if(e===t||e.hp<=0)return false;const [x,y]=enemyPoint(e);return Math.hypot(x-tx,y-ty)<s.dwarfRadius;}).sort((a,b)=>Math.hypot(enemyPoint(a)[0]-tx,enemyPoint(a)[1]-ty)-Math.hypot(enemyPoint(b)[0]-tx,enemyPoint(b)[1]-ty)||a.id-b.id).slice(0,s.dwarfCount);for(const e of nearby)damage(e,s.dmg*s.dwarfShare,s.kind,s.heroTrait,s.vBranch,s.tier,s.sourceTraceId);}
   game.shots.splice(i,1);}else{s.x+=dx/d*step;s.y+=dy/d*step;}}
 game.enemies=game.enemies.filter(e=>e.hp>0);sampleWavePressure(dt);for(const f of game.fx)f.life-=dt;game.fx=game.fx.filter(f=>f.life>0);if(game.enemies.length>=game.enemyCap){game.danger=0;endGame(false);return;}if(game.stairRulesVersion===2&&game.wave>=50){markFiftyClear();}
 // Resolve all hits in the deadline tick before deciding whether the boss survived.
 const expired=nextBossDeadline();
 if(expired&&game.elapsed+1e-8>=expired.bossDeadline){
  game.bossTimeoutWave=expired.sourceWave;endGame(false);refreshBossClock();return;
 }
 if(game.endlessTrialVersion===1&&endlessRunActive()){
  const completed=confirmedCompletedWave();const cp=completed>=200?200:completed>=100?100:0;
  if(cp>(game.endlessCheckpoint||0)){game.endlessCheckpoint=cp;addLog(cp+'공세 완료 · 자동 저장 (중단 없음)');save(false);}
 }
 if(game.wave===finalWave()&&game.waves.length===0&&game.enemies.length===0){endGame(true);return;}
 }

// v1.41 field withdrawal: only confirmed completed waves count; unfinished older enemy groups exclude later waves.
function canAdvanceWave(){return !!game&&game.status==='playing'&&!menuOpen&&!endOpen&&!confirmOpen&&!recallOpen&&game.wave>0&&game.untilNext>0&&hasNextWave()&&game.enemies.length===0&&game.waves.length===0&&confirmedCompletedWave()===game.wave;}
function advanceWaveManually(){if(!canAdvanceWave())return false;game.untilNext=0;return true;}
function confirmedCompletedWave(){
 if(!game)return 0;
 let earliest=game.wave+1;
 for(const q of game.waves||[])if(Number.isInteger(q.w))earliest=Math.min(earliest,q.w);
 for(const e of game.enemies||[])earliest=Math.min(earliest,Number.isInteger(e.sourceWave)?e.sourceWave:game.wave);
 return Math.max(0,Math.min(game.wave,earliest-1));
}
function withdrawCurrentRun(){
 if(!game||!['playing','paused'].includes(game.status)||menuOpen||endOpen||confirmOpen||recallOpen||metaStorageProblem)return false;
 const completed=confirmedCompletedWave();
 if(completed<10){showToast('완료한 공세가 10회 이상일 때 작전을 정산할 수 있습니다.');return false;}
 const hadClear=game.wave50Cleared===true;
 if(!window.confirm('현재 완료 '+completed+'공세까지 정산하고 귀환할까요?\n진행 중인 마물과 이후 공세는 보상에 포함되지 않으며, 이 원정은 종료되어 재개할 수 없습니다.\n50공세 클리어는 실제 방어 성공 기록이 있을 때만 인정합니다.'))return false;
 // Never mark the 50-wave group as cleared just because the player manually withdraws.
 if(hadClear!==!!game.wave50Cleared)return false;
 game.withdrawalCompletedWave=completed;
 game.voluntaryWithdrawal=true;
 endGame(false,true);
 return true;
}
function endGame(win,withdrew=false){const previousBest=metaProfile?.stairBest?.[game?.stairStage]||0;if(game?.strategyAudit?.version===1)game.strategyAudit.peakAlive=Math.max(game.strategyAudit.peakAlive||0,game.enemies.length);game.status=win?'victory':'defeat';const receipt=metaSettlement();renderTowerContribution();const completed=Number.isInteger(game.withdrawalCompletedWave)?game.withdrawalCompletedWave:(win?game.wave:(game.stairRulesVersion===2?confirmedCompletedWave():Math.max(0,game.wave-1)));const improved=!!receipt&&!receipt.duplicate&&completed>previousBest;renderMetaPanel();sfx(win?'victory':withdrew?'victory':'defeat');$('endArt').classList.toggle('win',win);endOpen=true;$('endOverlay').classList.add('show');$('endTag').textContent=withdrew?'자발적 작전 정산':win?'방어선 사수':'전선 붕괴';$('endTitle').textContent=withdrew?currentMap.name+' 작전 귀환':win?currentMap.name+' 방어 성공':currentMap.name+' 방어선 붕괴';$('endDesc').textContent=(withdrew?'완료 공세까지 보상을 정산하고 귀환했습니다. ':win?currentMap.year+'년 '+game.wave+'공세 방어 완료. ':'동시에 살아 있는 마물이 '+game.enemyCap+'마리에 도달했습니다. ')+'완료 공세 '+completed+' (도달 '+game.wave+'공세)'+(improved?' · 개인 최고 기록 +'+(completed-previousBest)+'공세':'')+' / 처치 '+game.kills+' / 보스 격퇴 '+game.bossKills+' / 정예 선봉 격퇴 '+game.eliteKills+' / 난이도 '+stageName(game.stairStage)+(game.difficulty==='extreme'?' · 극한 완료 공세 '+Math.max(0,game.wave-1)+' · 개인 최고 완료 공세 '+metaProfile.bestWave.extreme+' · 대표 칭호 '+(earnedTitle(metaProfile)?.name||'미획득'):'')+'. EDL v1.63 독립시험후보: 엔드리스 개편 시험. 이전 저장 원본은 유지됩니다.';
 if(game.stairRulesVersion===2&&game.wave50Cleared)$('endDesc').textContent+=win&&game.wave===ENDLESS_FINAL_WAVE?' · 최종 엔드리스 정복! 타임어택은 후속 개발 예정.':' · 50공세 방어 성공 기록 보존.';
 renderStrategyReview();
 $('endMetaReward').textContent=receipt?(receipt.duplicate?'이미 정산된 작전입니다.':('전투 정산 보급 +'+receipt.amount+'점'+(receipt.mapBonus?' (전장 추가 +'+receipt.mapBonus+'점 포함)':'')+' · 일반 소환권 +'+receipt.pullCredits+'장'+(receipt.premiumCredits?' · 상급 소환권 +'+receipt.premiumCredits+'장':'')+(receipt.progressEcho?' · 원정 잔향 +'+receipt.progressEcho+'개':'')+(receipt.earnedMapRelic?' · 전장 유물 획득: '+receipt.earnedMapRelic.name:'')+(receipt.clearFragment?' · 클리어 파편: '+[receipt.clearFragment,...(receipt.extraClearFragments||[])].map(x=>x.item.name+' +'+x.count+'개').join(', '):'')+(receipt.commonFragment&&(receipt.commonFragment.T6||receipt.commonFragment.T7)?' · 최초 달성 공용 파편: 유물 +'+receipt.commonFragment.T6+' / 신화 +'+receipt.commonFragment.T7:'')+(receipt.ordinaryLoot?' · 일반 공세 확률 보상: '+receipt.ordinaryLoot.name+' 조각 +'+receipt.ordinaryLoot.fragments+'개':' · 일반 공세 확률 보상 미당첨')+(receipt.endlessLoot?.length?' · 엔드리스 전용 전리품: '+receipt.endlessLoot.map(a=>a.name+' +'+a.count).join(', '):'')+(receipt.missions.length?' · 미션 완료 '+receipt.missions.map(m=>m.name).join(', '):'')+(receipt.stage3Missions?.length?' · 장비·전승 확정 보상 '+receipt.stage3Missions.map(m=>m.name).join(', '):'')+(receipt.missionCredit?' · 최초 달성 보상 지급 +'+receipt.missionCredit.currency+'점·'+receipt.missionCredit.tickets+'장 (전액 지급)':'')+' · 일반 공세 직접 조각 및 뽑기 조각은 보급 배분 화면에서 확인')):(metaStorageProblem||'정산 실패: 저장을 확인하세요.');
 $('chooseMapBtn').textContent=receipt?.starterSet?'첫 세트 획득 · 버클 장착 준비':'전장 선택 · 보급 배분';
 if(receipt?.starterSet){const r=receipt.starterSet;$('endMetaReward').textContent+='\n첫 원정 세트 완성 · '+r.name+' Lv.'+r.level+' · 전체 피해 +'+Number((r.bonus*100).toFixed(3))+'%p'+(r.granted.length?' · 확정 획득: '+r.granted.join(' / '):' · 기존 보유 구성품 유지')+'\n세트는 보유만으로 자동 적용됩니다. 보급 배분에서 철제 버클을 장착하면 장비 효과도 추가됩니다. 두 구성품을 강화하면 세트도 성장합니다. 다음 원정부터 적용됩니다.';}
 if(receipt?.starterUpgrade){const r=receipt.starterUpgrade;$('endMetaReward').textContent+='\n초병 세트 강화 안내 · '+(r.granted.length?r.granted.map(x=>x.name+' 파편 +'+x.count+'개').join(' / '):'추가 지급할 부족 파편 없음')+(r.ready?' · 이미 세트 Lv.2 이상입니다.':' · 보급 배분에서 각 구성품을 Lv.2로 강화하면 세트 피해 +'+Number((r.level2Bonus*100).toFixed(3))+'%p가 적용됩니다.');}
 refreshResultView();save(false);}

// v1.13 minimal candidate: one manually confirmed move to ONE vacant, valid field slot.
// No swapping, no auto-suggestion, no supply, no RNG and no recruitment/merge changes.
function reformAvailable(){return !!game?.frontlineReform?.eligible&&game.frontlineReform.used===0&&game.wave>=25&&game.status==='playing'&&!menuOpen&&!endOpen&&!confirmOpen&&!recallOpen;}
function reformReady(from,to){return reformAvailable()&&Number.isInteger(from)&&Number.isInteger(to)&&from!==to&&!!getUnit(from)&&to>=0&&to<POS.length&&!isSlotBlocked(to)&&!getUnit(to)&&selectedReserve==null;}
function cancelReform(){reformArmedSlot=-1;reformTargetSlot=-1;$('reformOverlay').classList.remove('show');refreshUI();}
function armReform(){if(reformArmedSlot>=0){cancelReform();return false;}if(!reformAvailable()||!getUnit(selected)||selectedReserve!=null||freeSlots().length===0){showToast('재편은 25공세 이후 한 번, 현재 기물과 빈 진지가 있어야 합니다.');return false;}reformArmedSlot=selected;reformTargetSlot=-1;showToast('옮길 빈 진지 한 곳을 직접 선택하세요. 취소 가능.');refreshUI();return true;}
function chooseReformTarget(to){if(!reformReady(reformArmedSlot,to)){showToast('기물을 옮길 수 있는 빈 진지만 지정할 수 있습니다.');return false;}reformTargetSlot=to;const u=getUnit(reformArmedSlot);$('reformDesc').textContent=type(u.type).short+' '+toRoman(u.tier)+' · 진지 '+(reformArmedSlot+1)+' → '+(to+1)+' · 빈 진지로만 이동 · 원정당 1회 · 취소 가능';$('reformOverlay').classList.add('show');return true;}
function commitReform(from,to){if(!reformReady(from,to))return false;const u=getUnit(from);u.slot=to;game.frontlineReform.used=1;reformArmedSlot=-1;reformTargetSlot=-1;selected=to;pair=-1;mergeSlots=[];addLog('신화 전선 재편 · '+type(u.type).short+' 진지 '+(from+1)+' → '+(to+1)+' · 이번 원정 사용 완료');showToast('전선 재편 1회 사용 완료');save(false);refreshUI();return true;}
function confirmReform(){const from=reformArmedSlot,to=reformTargetSlot;const ok=commitReform(from,to);if(!ok)showToast('현재 조건이 바뀌어 이동을 취소했습니다.');$('reformOverlay').classList.remove('show');if(!ok)cancelReform();return ok;}
// v1.12 observation-only run journal. No random calls, combat outputs or spending actions.
function strategyAudit(){
 if(!game)return null;
 if(!game.strategyAudit||game.strategyAudit.version!==1){game.strategyAudit={version:1,startedAtWave:Math.max(0,game.wave||0),placements:0,merges:0,mergeCountingComplete:game.wave===0,fieldSales:0,reserveSales:0,supplyUpgrades:0,tierUpgrades:0,peakAlive:game.enemies?.length||0,waves:[]};}
 return game.strategyAudit;
}
function strategyRecord(action){const a=strategyAudit();if(a&&Object.prototype.hasOwnProperty.call(a,action))a[action]++;}
function strategyRecordWave(){const a=strategyAudit();if(!a||!game)return;if(a.waves.at(-1)?.wave===game.wave)return;
 a.waves.push({wave:game.wave,alive:game.enemies.length,field:game.units.length,bench:game.reserves.length,free:freeSlots().length,supply:Math.floor(game.supply)});
 if(a.waves.length>8)a.waves.shift();
}
function strategySummary(){if(!game)return null;
 const a=game.strategyAudit,valid=a?.version===1,free=freeSlots().length;
 const count=(k)=>valid&&Number.isFinite(a[k])?a[k]:null;
 return {wave:game.wave,kills:game.kills,spawned:game.spawned,alive:game.enemies.length,cap:game.enemyCap,field:game.units.length,free,bench:game.reserves.length,rangeResearch:recruitResearchDisplay(),tierResearch:[1,2,3,4,5,6].reduce((x,t)=>x+totalTierLevel(t),0),summons:game.summons,peakAlive:count('peakAlive'),placements:count('placements'),merges:count('merges'),mergeCountingComplete:a?.mergeCountingComplete===true,fieldSales:count('fieldSales'),reserveSales:count('reserveSales'),supplyUpgrades:count('supplyUpgrades'),tierUpgrades:count('tierUpgrades'),startedAtWave:valid?a.startedAtWave:null,waves:valid?a.waves.slice(-5):[]};
}
function renderStrategyReview(){
 if(!game)return;const ended=['victory','defeat'].includes(game.status),panel=$('strategyReviewPanel');
 panel.hidden=!ended;if(!ended)return;
 const r=strategySummary();const fmt=x=>x===null?'이전 출전 기록 없음':x+'회';
 const lines=['<div><b>확인된 종료 상태</b> · '+r.wave+'공세 / 처치 '+r.kills+' / 누적 출현 '+r.spawned+'</div>',
 '<div>최종 생존 마물 '+r.alive+'/'+r.cap+' · 경기 중 최대 생존 '+(r.peakAlive===null?'기록 없음':r.peakAlive)+'마리</div>',
 '<div>종료 시 배치 '+r.field+'기 / 빈 진지 '+r.free+'칸 / 대기 '+r.bench+'기</div>',
 '<div>최종 모집 '+r.summons+'회 · 보급 연구 Lv.'+r.rangeResearch+' · 등급 강화 합계 '+r.tierResearch+'단계</div>',
 '<div><b>v1.12부터 기록된 행동</b> · 배치 '+fmt(r.placements)+' / 합성 '+fmt(r.merges)+(r.mergeCountingComplete?'':' (이전 일부 미집계)')+' / 현장 철수 '+fmt(r.fieldSales)+' / 대기 판매 '+fmt(r.reserveSales)+'</div>',
 '<div>보급 연구 '+fmt(r.supplyUpgrades)+' / 등급 강화 '+fmt(r.tierUpgrades)+'</div>'];
 if(r.waves.length)lines.push('<div>최근 공세 시작 시 생존 마물 '+r.waves.map(w=>w.wave+'공세 '+w.alive+'기').join(' · ')+'</div>');
 lines.push('<div class="sub">기록은 관찰값이며 패배 원인이나 최적 전략의 판정이 아닙니다. 구버전 이어하기에서는 그 이전 행동이 집계되지 않습니다.</div>');
 const html=lines.join('');$('strategyReviewDetail').innerHTML=html;
 $('endStrategySummary').innerHTML='<b>전투 복기</b> · 종료 '+r.wave+'공세 · 마물 최대 '+(r.peakAlive===null?'미집계':r.peakAlive)+'/'+r.cap+' · 빈 진지 '+r.free+'칸 · 대기 '+r.bench+'기<div class="sub">자세한 기록은 전장 화면 보기 → 오른쪽 ‘이번 작전 복기’에서 확인하세요.</div>';
}
// Wrap only existing successful player actions; report counters never influence RNG or combat.
const v112DeployOriginal=deployReserve;deployReserve=function(...args){const ok=v112DeployOriginal(...args);if(ok){strategyRecord('placements');save(false);}return ok;};
const v112MergeOriginal=mergeDo;mergeDo=function(...args){const ok=v112MergeOriginal(...args);if(ok){strategyRecord('merges');save(false);}return ok;};
const v112RecallOriginal=recallDo;recallDo=function(...args){const ok=v112RecallOriginal(...args);if(ok){strategyRecord('fieldSales');save(false);}return ok;};
const v112SellReserveOriginal=sellReserve;sellReserve=function(...args){const ok=v112SellReserveOriginal(...args);if(ok){strategyRecord('reserveSales');if(!args[1])save(false);}return ok;};
const v112SupplyOriginal=upgradeSupply;upgradeSupply=function(...args){const ok=v112SupplyOriginal(...args);if(ok){strategyRecord('supplyUpgrades');save(false);}return ok;};
const v112TierOriginal=upgradeTier;upgradeTier=function(...args){const ok=v112TierOriginal(...args);if(ok){strategyRecord('tierUpgrades');save(false);}return ok;};
const v112WaveOriginal=spawnWave;spawnWave=function(...args){const out=v112WaveOriginal(...args);strategyRecordWave();return out;};
const v112UpdateOriginal=update;update=function(...args){const out=v112UpdateOriginal(...args);if(game?.strategyAudit?.version===1)game.strategyAudit.peakAlive=Math.max(game.strategyAudit.peakAlive||0,game.enemies.length);return out;};
// v1.13 confirmation window pauses game-time until a player makes a choice.
const v113UpdateOriginal=update;update=function(...args){if($('reformOverlay').classList.contains('show'))return;return v113UpdateOriginal(...args);};

