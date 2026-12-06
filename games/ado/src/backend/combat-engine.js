const __module17=(()=>{
const {EXPANSION_MONSTERS,EXPANSION_ENCOUNTERS,MONSTER_TACTICS,strikePower,tracksStrikes,actionTacticsText,enemyTell,strikeReaction}=__module1;
const {BESTIARY_LAYOUT,maneuver,meetsManeuver,turnPattern}=__module2;
const {REGIONAL_ENCOUNTERS,REGIONAL_NEW_ENCOUNTERS}=__module12;
const I=__module16;
const {recordFeedback}=__module9;
const {difficultyFor,enemyFor}=__module11;
const A=__module15;
const X=__module13;
const {ALL_CARDS,CARDS:BASE_CARDS,CONDITIONS}=ADO_CARDS;
const RELICS=ADO_RELICS;
const {DRAFT_CARD_POOL,rewardPool,splitCardPool}=__module7;
const {MONSTERS,EXPEDITION_EVENTS,makeMap,journey,routeChoices,expeditionFloor,descentCampaign,descentEvent,DESCENT_ROUTES,routeRisk,riskOdds}=__module3;
const L=__module10;
const {ENEMIES,EVENTS,NODES,BIOMES}=__module0;
const {DIFFICULTIES,VARIANTS,MONSTER_RULES,monsterRule,CARD_ELEMENTS,HERO_AFFINITIES,ELEMENTS,effectRange,rangeText,enemyTemplate,elementMultiplier:affinityMultiplier}=__module8;
const CARDS=ALL_CARDS;
// Support spells improve one effect. Extra supply arrives next turn to avoid a free casting loop.
const supportUpgrade={
 correct:'condition',lens:'tune',freefocus:'tune',spectrumIndex:'tune',
 ember:'burn',freeember:'burn',slowFurnace:'burn',emberLine:'burn',
 waypoint:'nextDraw',conjure:'nextDraw',prism:'nextDraw',moonbook:'nextDraw',
 spareLens:'nextDraw',foldedIndex:'nextDraw',stabilizer:'reduce'
};
function canUpgrade(r,inst){
 const card=CARDS[inst?.id];
 return Boolean(card&&!inst.up&&!card.curse&&(card.damage||card.block||card.heal||(modern(r)&&supportUpgrade[inst.id])));
}
function upgradedSpell(id,up){
 const card=CARDS[id];
 const field=up&&supportUpgrade[id];
 if(field==='condition')return {...card,condition:'any'};
 return field?{...card,[field]:(card[field]||0)+1}:card;
}
const traitFor=I.traitFor;
const traitProgress=I.traitProgress;
const fail=L.fail;
const ok=extra=>({ok:true,...extra});
function modern(r){return r?.rules==='range-v1';}
function legacyRun(seed){let r=L.newRun(seed);r.rules='legacy';r.difficulty='standard';return r;}
function newRun(seed=Date.now(),difficulty='standard'){if(!Object.hasOwn(DIFFICULTIES,difficulty))throw new Error('난이도를 확인하세요.');let r=L.newRun(seed),d=DIFFICULTIES[difficulty];return {...r,version:'0.4.0',rules:'range-v1',difficulty,mapRng:(r.rng^0x9e3779b9)>>>0,rewardRng:(r.rng^0x243f6a88)>>>0,player:{...r.player,hp:d.hp,maxHp:d.hp}};}
function random(r){return L.random(r);}
function shuffle(r,a){return L.shuffle(r,a);}
function routeRandom(r){r.mapRng=(Math.imul(r.mapRng,1664525)+1013904223)>>>0;return r.mapRng/4294967296;}
function rewardShuffle(r,a){let rr={rng:r.rewardRng},out=L.shuffle(rr,a);r.rewardRng=rr.rng;return out;}
function roll(r,bounds){return bounds[0]===bounds[1]?bounds[0]:bounds[0]+Math.floor(random(r)*(bounds[1]-bounds[0]+1));}
function mean(a){return (a[0]+a[1])/2;}
function rollRepeated(r,bounds,count){let total=0;for(let i=0;i<count;i++)total+=roll(r,bounds);return total;}
function mapRange(a,fn){return [fn(a[0]),fn(a[1])];}
function sumRange(a,b){return [a[0]+b[0],a[1]+b[1]];}
function elementMultiplier(element,target){return affinityMultiplier(element,target);}
function playerAffinity(r){return HERO_AFFINITIES[r.heroId]||{element:'neutral',weakness:[],resistance:[]};}
function has(r,id){return L.has(r,id);}
function addLog(r,text,event=null){L.addLog(r,text,event);}
function logEnemyTell(r){
 if(!r.monsterTactics)return;
 const next=intent(r);
 const tell=next.burnKills?'':enemyTell(r.combat,next);
 if(tell)addLog(r,`관찰 · ${tell}`);
}
function grantRelic(r,id){if(!modern(r))return L.grantRelic(r,id);if(!has(r,id)){r.relics.push(id);return RELICS[id].name;}let amount=roll(r,effectRange(6,difficultyFor(r).heal));r.player.hp=Math.min(r.player.maxHp,r.player.hp+amount);return `중복 유물 대신 HP 최대 ${amount} 회복`;}
function encounterPool(biome,type='battle',r=null){if(!r||!modern(r)||type==='boss')return L.encounterPool(biome,type);let floor=Math.max(1,r.node+2),minLevel=floor>=22?4:floor>=19?3:1,maxLevel=Math.min(7,4+Math.floor(floor/5)+(r.difficulty==='forbidden'?1:0));const monsters=r.bestiaryLayout===BESTIARY_LAYOUT?MONSTERS:ENEMIES;return Object.keys(monsters).filter(id=>{const rule=monsterRule(id);return (!EXPANSION_MONSTERS[id]||r.monsterTactics===MONSTER_TACTICS)&&monsters[id].rank===(type==='elite'?'elite':'normal')&&(type==='elite'||rule.level>=minLevel&&rule.level<=maxLevel);});}
function weighted(r,entries){let total=entries.reduce((s,x)=>s+x.weight,0),pick=routeRandom(r)*total;for(let e of entries){pick-=e.weight;if(pick<0)return e.id;}return entries.at(-1).id;}
function pickVariant(r){let w=difficultyFor(r).variantWeights;return weighted(r,Object.keys(VARIANTS).map((id,i)=>({id,weight:w[i]})));}
function enterNode(r,type,biome=r.biome||'archive'){if(!modern(r))return L.enterNode(r,type,biome);if(journey(r))return fail('지도에서 연결된 구역을 선택하세요.');if(r.screen!=='map')return fail('경로 화면에서 선택하세요.');let node=NODES[r.node+1];if(!node||!node.choices.includes(type)||!Object.hasOwn(BIOMES,biome))return fail('지금 갈 수 없는 경로입니다.');let pool=encounterPool(biome,type,r);r.node++;r.biome=biome;r.history.push({node:r.node,type,biome});if(type==='event'){r.event=Math.floor(routeRandom(r)*EVENTS.length);r.screen='event';return ok();}if(type==='rest'){r.screen='rest';A.routeArchive(r);return ok();}let preferred=1+(r.node+1)/6+(r.difficulty==='deep'?.7:r.difficulty==='forbidden'?1.3:0);let key=weighted(r,pool.map(id=>({id,weight:(ENEMIES[id].biomes.includes(biome)?4:1)*(r.encounters.includes(id)?.45:1)/(1+Math.abs(MONSTER_RULES[id].level-preferred))})));let variant=pickVariant(r);r.encounters.push(key);startCombat(r,key,type,{floor:r.node+1,variant});return ok();}
function startCombat(r,key,type='battle',options={}){if(!modern(r))return L.startCombat(r,key,type);let floor=options.floor??Math.max(1,r.node+1),variant=options.variant||'regular',enemy=enemyFor(r,key,floor,variant);r.player.block=has(r,'shard')?roll(r,effectRange(6)):0;r.player.burn=0;r.player.weak=0;r.screen='combat';r.combat={key,type,turn:0,scaling:{floor:enemy.floor,variant},enemy,draw:shuffle(r,r.deck.map(c=>({...c}))),hand:[],discard:[],exhaust:[],dice:[],observed:null,tunes:0,forced:false,instability:0,log:[]};if(r.monsterTactics===MONSTER_TACTICS&&tracksStrikes(enemy))r.combat.tactics={strikes:0,lastElement:null};if(enemy.pattern.some(action=>action.interrupt!==undefined))r.combat.interruptDamage=0;if(enemy.ability.kind==='ward')enemy.block=roll(r,effectRange(enemy.ability.power));if(enemy.ability.kind==='armor')enemy.armor=roll(r,effectRange(enemy.ability.power));if(X.economic(r))Object.assign(r.combat,{nextDice:0,nextDraw:0,converted:false,paid:false,curseGiven:false});startTurn(r,true);if(A.archived(r))r.player.block+=r.archive.snapshot.kit*2;addLog(r,`${enemy.name} 출현 · ${VARIANTS[variant].name}${floor>1?' · 심층 마력 강화':''}.`);if(enemy.block)addLog(r,`${enemy.ability.name} → 등장 방어 ${enemy.block}.`);if(enemy.armor)addLog(r,`${enemy.ability.name} → ${r.monsterTactics?'등장 외피 '+enemy.armor:'직접 피해마다 외피 '+enemy.armor+' 감소'}.`);logEnemyTell(r);}
function drawCards(r,n,scorch=0){if(!X.economic(r))return L.drawCards(r,n);let c=r.combat,drawn=0;for(let i=0;i<n&&c.hand.length<X.resourceBase(r).handCap;i++){if(!c.draw.length){c.draw=shuffle(r,c.discard);c.discard=[];}if(!c.draw.length)break;let card=c.draw.pop();if(scorch>0&&i>0){
  c.exhaust.push(card);
  addLog(r,`폐기 명령 · ${CARDS[card.id].name} 이번 전투에서 소각.`);
  scorch--;
  continue;
 }c.hand.push(card);recordFeedback(r,{type:"draw",uid:card.uid,id:card.id,up:card.up});c.tunes=Math.max(0,c.tunes-(CARDS[card.id].curseTune||0));drawn++;}return drawn;}
function startTurn(r,first=false,scorch=0){if(!X.economic(r))return L.startTurn(r,first);let c=r.combat,b=X.resourceBase(r),p=first?{dice:b.baseDice,draw:Math.min(b.handCap,b.baseDraw+2),carried:0}:c.supply;let observed=c.observed;c.turn++;delete c.maneuverCountered;if(c.tactics)c.tactics={strikes:0,lastElement:null};if(c.interruptDamage!==undefined)c.interruptDamage=0;if(!first&&!I.activeIdentity(r))r.player.block=0;I.beginIdentityTurn(r,first);c.dice=Array.from({length:p.dice},()=>({id:++r.seq,value:1+Math.floor(random(r)*6),carried:false}));if(observed)c.dice.push({...observed,carried:true});c.observed=null;c.tunes=1+(has(r,'lens')?1:0);c.forced=false;c.converted=false;c.nextDice=0;c.nextDraw=0;const openingLoss=first?X.TERRAIN_ROUTES[r.route]?.openingDrawLoss??0:0;drawCards(r,p.draw+(first&&has(r,'tablet')?1:0)+I.openingDraw(r,first)-openingLoss,scorch);if(openingLoss)addLog(r,`잔향 기록실 · 시작 손패 −${openingLoss}장.`);addLog(r,`${c.turn}턴 · 새 주사위 ${p.dice}개${observed?' + 관측 이월1개':''} · 카드 ${c.hand.length}장. 다음 공급은 남긴 자원에 따라 변합니다.`);if(!first)logEnemyTell(r);}
function meets(card,values){return L.meets(card,values);}
function combinations(dice,need){return need===0?[[]]:L.combinations(dice,need);}
function tune(r,id,mode){return L.tune(r,id,mode);}
function observe(r,id){return L.observe(r,id);}
function undoObserve(r){return L.undoObserve(r);}
function effectText(card,up=false,r=null){if(r&&!modern(r))return L.effectText(card,up);let d=difficultyFor(r),v=[],id=Object.keys(CARDS).find(k=>CARDS[k]===card),element=CARD_ELEMENTS[id]||'neutral';if(id){const base=card;card=upgradedSpell(id,up);if(card.condition!==base.condition)v.push('아무 주사위 1개');}if(card.curse)return card.text;if(card.damage)v.push(`${ELEMENTS[element].name} 피해 ${rangeText(effectRange(card.damage,d.damage,up?3:0))}${card.carryBonus?` · 이월 +${card.carryBonus}`:''}`);if(card.block)v.push(`방어 ${rangeText(effectRange(card.block,d.block,up?3:0))}`);if(card.burn)v.push(`화상 ${rangeText(effectRange(card.burn,d.damage))}`);if(card.weak)v.push(`약화 ${card.weak}턴`);if(card.heal)v.push(`HP ${rangeText(effectRange(card.heal,d.heal,up?3:0))} 회복`);if(card.draw)v.push(`지금 ${card.draw}장 뽑기`);if(card.tune)v.push(`조율 +${card.tune}회`);if(card.reduce)v.push(`불안정 −${card.reduce}`);if(card.instability)v.push(`불안정 +${card.instability}`);if(card.gainDice)v.push(`새 주사위 +${card.gainDice}개 `);if(card.nextDice)v.push(`다음 턴 주사위 +${card.nextDice}`);if(card.nextDraw)v.push(`다음 턴 시작에 ${card.nextDraw}장 더 뽑기`);if(card.exhaust)v.push('소진');return v.join(' · ');}
function backlashRange(r){if(!modern(r)){let n=has(r,'coil')?2:4;return [n,n];}return effectRange(has(r,'coil')?2:4,r.difficulty==='forbidden'?1.25:r.difficulty==='deep'?1.10:1);}
function directRange(r,base,element,extra=0,diceUsed=1){
 const c=r.combat;
 const bounds=effectRange(base,difficultyFor(r).damage,extra);
 const factor=elementMultiplier(element,c.enemy)*(r.player.weak?.75:1);
 return mapRange(bounds,value=>{
  const power=Math.max(0,Math.floor(value*factor)-(c.enemy.armor||0)+(base>0?(turnPattern(c).opening??0):0));
  return c.tactics&&base>0?strikePower(c,power,element,diceUsed,r.player.block):power;
 });
}
function reflects(combat){
 return combat.enemy.ability.kind==='thorns'&&!turnPattern(combat).quietThorns;
}
function preview(r,uid,ids,force=false){if(!modern(r))return L.preview(r,uid,ids,force);if(r.screen!=='combat')return fail('현재 전투 중이 아닙니다.');let c=r.combat,instance=c.hand.find(x=>x.uid===uid);if(!instance)return fail('사용할 카드를 선택하세요.');if(c.retainedCard===uid)return fail('저장한 카드를 쓰려면 먼저 저장을 취소하세요.');let card=upgradedSpell(instance.id,instance.up);if(card.curse)return fail('저주 카드는 사용할 수 없으며 다음 주사위로 전환되지 않습니다. 상점에서 유료 처분할 수 있습니다.');if(!X.economic(r)&&!BASE_CARDS[instance.id])return fail('이전 탐험에서 사용할 수 없는 공식입니다.');if(!Array.isArray(ids)||ids.length!==card.need)return fail(`주사위 ${card.need}개를 선택하세요. 현재 ${ids?.length||0}개입니다.`);if(new Set(ids).size!==ids.length)return fail('같은 주사위를 두 번 배정할 수 없습니다.');let dice=ids.map(id=>c.dice.find(d=>d.id===id));if(dice.some(d=>!d))return fail('이미 사용했거나 보관한 주사위입니다.');let match=meets(card,dice.map(d=>d.value));if(force&&c.forced)return fail('강행 시전은 턴마다 1회입니다.');if(!match&&!force)return fail(`조건 불충족: ${CONDITIONS[card.condition]}. 조율 또는 강행을 선택할 수 있습니다.`);if(force&&match)return fail('이미 조건을 충족합니다. 일반 시전을 사용하세요.');let element=CARD_ELEMENTS[instance.id],affinity=elementMultiplier(element,c.enemy),d=difficultyFor(r),extra=(element==='fire'&&card.damage&&has(r,'kilnChip')?1:0)+(instance.up&&card.damage?3:0)+(card.carryBonus&&dice.some(d=>d.carried)?card.carryBonus:0)+(card.damage&&has(r,'compass')&&dice.some(d=>d.value===6)?2:0)+I.carriedPower(r,card,dice),damage=directRange(r,card.damage||0,element,extra,ids.length),enemyHp=mapRange(damage,n=>Math.min(c.enemy.hp,Math.max(0,n-c.enemy.block))),heal=mapRange(effectRange(card.heal||0,d.heal,instance.up?3:0),n=>Math.min(r.player.maxHp-r.player.hp,n)),total=Math.max(0,c.instability+(force?2:0)+(card.instability||0)+(I.burnCatalyst(r,card)?1:0)-(card.reduce||0)),backlashCount=Math.floor(total/5),backlash=backlashCount?mapRange(backlashRange(r),n=>n*backlashCount):[0,0],thorns=reflects(c)&&enemyHp[1]>0?effectRange(c.enemy.ability.power):[0,0];if(enemyHp[0]===0)thorns=[0,thorns[1]];let ranges={damage,block:effectRange(card.block||0,d.block,instance.up?3:0),heal,burn:mapRange(effectRange(card.burn||0,d.damage),n=>Math.floor(n*affinity)+I.burnCatalyst(r,card)),backlash,thorns};return ok({card,instance,element,affinity,ranges,damage:mean(damage),block:mean(ranges.block),heal:mean(heal),burn:mean(ranges.burn),weak:card.weak||0,enemyHpDamage:mean(enemyHp),enemyHpDamageRange:enemyHp,selfHpDamageRange:[Math.min(r.player.hp,backlash[0]+thorns[0]-heal[1]),Math.min(r.player.hp,backlash[1]+thorns[1]-heal[0])],delta:total-c.instability,backlash:mean(backlash),backlashCount,afterInstability:total%5});}
function deal(target,amount,bypass=false){let before=target.hp,absorbed=bypass?0:Math.min(target.block,amount);target.block-=absorbed;target.hp=Math.max(0,target.hp-amount+absorbed);return before-target.hp;}
function hitEnemy(r,damage,element=null,diceUsed=1){
 const c=r.combat,dealt=deal(c.enemy,damage);
 if(r.monsterTactics&&element){
  const reaction=strikeReaction(c,dealt,element,diceUsed,r.player.block);
  if(reaction)addLog(r,`관찰 · ${reaction}`);
 }
 if(c.tactics&&element){
  c.tactics.strikes=Math.min(3,c.tactics.strikes+1);
  c.tactics.lastElement=element;
 }
 if(turnPattern(c).interrupt!==undefined)c.interruptDamage+=dealt;
 return dealt;
}
function rollCardRewards(r,followup=false){
 if(!X.economic(r))return rewardShuffle(r,Object.keys(BASE_CARDS)).slice(0,3);
 const pool=rewardPool(r);
 if(!splitCardPool(r))return rewardShuffle(r,pool).slice(0,4);
 const common=rewardShuffle(r,pool.filter(id=>!CARDS[id].hero)).slice(0,3);
 if(r.route===X.WORKSHOP_ROUTE&&!followup){
  const featured=X.WORKSHOP_REWARDS[(r.seed>>>8)%X.WORKSHOP_REWARDS.length];
  if(!common.includes(featured))common[0]=featured;
 }
 if(r.route===X.SEALED_STACKS_ROUTE&&!followup){
  const featured=X.SEALED_STACKS_REWARDS[(r.rewardRng>>>8)%X.SEALED_STACKS_REWARDS.length];
  if(!common.includes(featured))common[0]=featured;
 }
 const regionalRewards=r.graph?.rows[r.node]?.find(n=>n.id===r.route&&!n.regionEntry)?.regionalRewards;
 const featuredPool=X.TERRAIN_ROUTES[r.route]?.rewards??regionalRewards;
 if(featuredPool&&!followup){
  const featured=featuredPool[(r.rewardRng>>>8)%featuredPool.length];
  if(!common.includes(featured))common[0]=featured;
 }
 const signature=rewardShuffle(r,pool.filter(id=>CARDS[id].hero)).slice(0,1);
 return [...common,...signature];
}

function drawRelic(r,pool){
 if(!pool.length)return 'coil';
 const floor=expeditionFloor(r);
 if(!r.regionalLayout||floor<1||floor>6)return rewardShuffle(r,pool)[0];
 const room=r.graph.rows[r.node]?.find(n=>n.id===r.route);
 const favored=null;
 const total=2*pool.length+Number(pool.includes(favored));
 let ticket=Math.floor(X.rewardRandom(r)*total);
 for(const id of pool){
  ticket-=id===favored?3:2;
  if(ticket<0)return id;
 }
}
function settle(r){if(r.player.hp<=0){r.screen='lost';return;}if(r.combat.enemy.hp<=0){let recovered=I.victoryRecovery(r);if(recovered)addLog(r,`불멸의 서리 · 잔여 방어 ${r.player.block} → HP +${recovered} (10% 내림 · 최대${I.recoveryLimit(r)}).`);X.payVictory(r);A.victory(r);r.kills++;const victoryRisk=X.TERRAIN_ROUTES[r.route]?.victoryRisk;if(victoryRisk){const previous=r.risk;r.risk=routeRisk(r.risk,victoryRisk);addLog(r,`유리 파쇄장 · 경로 위험 ${previous} → ${r.risk}.`);}if(r.combat.type==='boss'){r.screen='won';return;}r.screen='reward';r.rewards=rollCardRewards(r);if(r.cardPool===DRAFT_CARD_POOL&&(r.kills%2===0||r.combat.type==='midboss'))r.followupReward='pending';if(!splitCardPool(r)&&I.activeIdentity(r)&&!r.rewards.some(id=>CARDS[id].hero===r.heroId)){let own=rewardShuffle(r,rewardPool(r).filter(id=>CARDS[id].hero===r.heroId));r.rewards[r.rewards.length-1]=own[0];}if(['elite','midboss'].includes(r.combat.type)){let pool=Object.keys(RELICS).filter(id=>!has(r,id));r.lastRelic=grantRelic(r,drawRelic(r,pool));if(r.combat.type==='midboss'){let recovered=Math.min(r.player.maxHp-r.player.hp,roll(r,recoveryRange(r,18)));r.player.hp+=recovered;r.lastRelic+=' · 관문 보급 HP +'+recovered;}else if(expeditionFloor(r)===23&&(X.goldEliteSupplyRoute(r)||(X.deepEliteSupply(r)&&r.route==='s23-1'))){const healed=Math.min(r.player.maxHp-r.player.hp,X.deepEliteSupply(r)?X.DEEP_ELITE_RECOVERY:X.GOLD_ELITE_RECOVERY);r.player.hp+=healed;addLog(r,`정예 보급 · HP +${healed}.`);}}else r.lastRelic=null;}}
function cast(r,uid,ids,force=false){if(!modern(r))return L.cast(r,uid,ids,force);let p=preview(r,uid,ids,force);if(!p.ok)return p;let c=r.combat,usedDice=ids.map(id=>c.dice.find(d=>d.id===id).value),enemyBefore=c.enemy.hp,actual={...p};for(let k of ['damage','block','heal','burn','backlash'])actual[k]=k==='backlash'?rollRepeated(r,backlashRange(r),p.backlashCount):roll(r,p.ranges[k]);c.dice=c.dice.filter(d=>!ids.includes(d.id));c.hand=c.hand.filter(x=>x.uid!==uid);(p.card.exhaust?c.exhaust:c.discard).push(p.instance);let dealt=hitEnemy(r,actual.damage,p.card.damage?p.element:null,ids.length);r.player.block+=actual.block;r.player.hp+=actual.heal;c.enemy.burn+=actual.burn;c.enemy.weak+=p.weak;c.tunes+=p.card.tune||0;if(force)c.forced=true;c.instability=p.afterInstability;let reflected=dealt>0&&reflects(c)?roll(r,effectRange(c.enemy.ability.power)):0;let reflectedLoss=reflected?deal(r.player,reflected,true):0,backlashLoss=actual.backlash?deal(r.player,actual.backlash,true):0;if(X.economic(r)){c.nextDice=Math.min(12,c.nextDice+(p.card.nextDice||0));c.nextDraw=Math.min(12,c.nextDraw+(p.card.nextDraw||0));for(let i=0;i<(p.card.gainDice||0)&&c.dice.length+(c.observed?1:0)<6;i++)c.dice.push({id:++r.seq,value:1+Math.floor(random(r)*6),carried:false});}let drawn=drawCards(r,p.card.draw||0),traitLog=I.afterIdentityCast(r,p.element,p.card);if(traitLog)addLog(r,traitLog);addLog(r,`${p.card.name}${force?' [강행]':''} → ${[p.card.damage?`${ELEMENTS[p.element].name} 피해 ${actual.damage} (상성 ×${p.affinity}) · 방어 후 적 HP −${dealt}`:'',actual.block?`방어 +${actual.block}`:'',actual.burn?`화상 +${actual.burn}`:'',p.weak?`적 약화 +${p.weak}턴`:'',actual.heal?`HP +${actual.heal}`:'',p.card.draw?`${X.economic(r)?drawn:p.card.draw}장 뽑음`:'',p.card.tune?`조율 +${p.card.tune}회`:'',p.card.gainDice?`주사위 +${p.card.gainDice} `:'',p.card.nextDice?`다음 주사위 +${p.card.nextDice}`:'',p.card.nextDraw?`다음 드로우 +${p.card.nextDraw}`:'',p.delta?`불안정 ${p.delta>0?'+':''}${p.delta}`:'',reflected?`반사 HP −${reflectedLoss} (굴림 ${reflected})`:'',actual.backlash?`반동 HP −${backlashLoss} (굴림 ${actual.backlash})`:''].filter(Boolean).join(' · ')}.`,{kind:'cast',card:p.instance.id,dice:usedDice,force,element:p.element,hpDamage:dealt,enemyBefore,enemyHp:c.enemy.hp,enemyMax:c.enemy.maxHp,block:actual.block,draw:drawn,heal:actual.heal,burn:actual.burn,weak:p.weak,playerHp:r.player.hp});settle(r);return ok({preview:actual,forecast:p,reflected});}
function intent(r,assumeCounter=false){if(!modern(r))return L.intent(r);let c=r.combat;if(!c)return null;let e=c.enemy,action=turnPattern(c),challenge=maneuver(c,r.player.block),checked=Boolean(challenge&&(assumeCounter||c.maneuverCountered||meetsManeuver(challenge))),a=checked?(action.scorchDraw&&(assumeCounter||c.maneuverCountered)&&!meetsManeuver(challenge)?{...action,scorchDraw:1,label:'폐기 명령 일부 차단'}:action.checked):action,ability=e.ability,trigger=c.turn%ability.period===0,enraged=e.hp<=e.maxHp/2&&(e.rank==='boss'||ability.kind==='frenzy'),enrageBonus=enraged?(ability.kind==='frenzy'?Math.max(e.rank==='boss'?3:0,ability.power):3):0,hits=a.hits||1,factor=elementMultiplier(e.element,playerAffinity(r))*(e.weak?.75:1),attack=mapRange(effectRange(a.attack||0,1,a.attack?enrageBonus:0),n=>Math.floor(n*factor)),block=effectRange(a.block||0),heal=effectRange(a.heal||0),burn=effectRange(a.burn||0),weak=a.weak||0,unstable=a.unstable||0;if(ability.kind==='regen'&&!a.pauseRegen)heal=sumRange(heal,effectRange(ability.power));if(ability.kind==='scorch'&&trigger)burn=sumRange(burn,effectRange(ability.power));if(ability.kind==='pressure'&&trigger)weak+=Math.min(2,ability.power);if(ability.kind==='volatile'&&trigger&&!a.calm)unstable+=ability.power;let burnKills=e.burn>=e.hp,backlashCount=!burnKills&&unstable?Math.floor((unstable+c.instability)/5):0,backlash=backlashCount?mapRange(backlashRange(r),n=>n*backlashCount):[0,0],direct=burnKills?[0,0]:mapRange(attack,n=>Math.max(0,n*hits-r.player.block)),hpDamage=mapRange(sumRange(direct,backlash),n=>Math.min(r.player.hp,n+r.player.burn));let baseHeal=heal,leech=ability.kind==='leech'&&!burnKills&&r.player.burn<r.player.hp&&direct[1]>0?effectRange(ability.power):[0,0];if(direct[0]===0)leech=[0,leech[1]];heal=mapRange(sumRange(baseHeal,leech),n=>Math.min(n,e.maxHp-Math.max(0,e.hp-e.burn)));let curseDamage=X.curseDamage(r);if(curseDamage)hpDamage=mapRange(hpDamage,n=>Math.min(r.player.hp,n+curseDamage));return {...a,tacticsText:actionTacticsText({...a,warding:action.warding},c),challenge,checked,countered:c.maneuverCountered===true,opening:action.opening,curseDamage,attack:mean(attack),block:mean(block),heal:mean(heal),burn:mean(burn),weak,unstable,hits,ranges:{attack,block,heal,baseHeal,leech,burn,backlash},enrageBonus,enraged,totalAttack:mean(attack)*hits,directDamage:mean(direct),directDamageRange:direct,backlash:mean(backlash),backlashCount,tickBurn:r.player.burn,hpDamage:mean(hpDamage),hpDamageRange:hpDamage,burnKills,affinity:elementMultiplier(e.element,playerAffinity(r))};}
function counterManeuver(r,ids){
 if(r?.screen!=='combat'||r.bestiaryLayout!==BESTIARY_LAYOUT)return fail('탐험 전투에서만 사용할 수 있습니다.');
 const c=r.combat;
 const challenge=maneuver(c,r.player.block);
 if(!challenge||c.enemy.burn>=c.enemy.hp)return fail('이번 턴에 저지할 행동이 없습니다.');
 if(c.maneuverCountered||meetsManeuver(challenge))return fail('이미 적의 행동을 저지했습니다.');
 if(!Array.isArray(ids)||ids.length!==challenge.dice||new Set(ids).size!==ids.length
  ||!ids.every(id=>c.dice.some(die=>die.id===id)))return fail(`아직 쓰지 않은 주사위 ${challenge.dice}개가 필요합니다.`);
 c.dice=c.dice.filter(die=>!ids.includes(die.id));
 c.maneuverCountered=true;
 addLog(r,`${challenge.counter} · 주사위 ${challenge.dice}개 소모 · ${intent(r).label}로 변경.`);
 return ok();
}

function retainCard(r,uid){
 if(!r.regionalLayout||!X.economic(r)||r.screen!=='combat')return fail('탐험 전투에서만 카드를 저장할 수 있습니다.');
 const c=r.combat;
 if(uid===null){delete c.retainedCard;return ok();}
 const card=c.hand.find(item=>item.uid===uid);
 if(!card||CARDS[card.id].curse)return fail('손패에서 저주가 아닌 카드 한 장을 고르세요.');
 c.retainedCard=uid;
 return ok();
}
function endTurn(r){if(!modern(r))return L.endTurn(r);if(r.screen!=='combat')return fail('현재 전투 중이 아닙니다.');let c=r.combat,e=c.enemy,p=intent(r);if(X.economic(r))c.supply=X.resourcePlan(r);const kept=c.hand.find(card=>card.uid===c.retainedCard);c.discard.push(...c.hand.filter(card=>card!==kept));c.hand=[];delete c.retainedCard;if(e.burn){let n=deal(e,e.burn,true);e.burn--;addLog(r,`적 화상 → HP −${n}.`);}if(r.player.burn){let n=deal(r.player,r.player.burn,true);r.player.burn--;addLog(r,`내 화상 → HP −${n}.`);}if(p.curseDamage){let n=deal(r.player,p.curseDamage,true);addLog(r,`잉크 오염 → HP −${n}.`);}settle(r);if(r.screen!=='combat')return ok();e.block=0;let actualAttacks=[],hurt=0;for(let i=0;i<p.hits;i++){let n=roll(r,p.ranges.attack);actualAttacks.push(n);hurt+=deal(r.player,n);}e.block+=roll(r,p.ranges.block);let recovery=roll(r,p.ranges.baseHeal);if(e.ability.kind==='leech'&&hurt>0)recovery+=roll(r,effectRange(e.ability.power));let healed=Math.min(e.maxHp-e.hp,recovery);e.hp+=healed;if(p.purge&&e.burn){
 const cleared=Math.min(e.burn,p.purge);e.burn-=cleared;
 addLog(r,`${e.name} · 화상 ${cleared} 제거.`);
}if(r.player.weak)r.player.weak--;if(e.weak)e.weak--;r.player.weak+=p.weak;r.player.burn+=roll(r,p.ranges.burn);let backlash=0,backlashLoss=0;if(p.unstable){c.instability+=p.unstable;if(c.instability>=5){backlash=rollRepeated(r,backlashRange(r),Math.floor(c.instability/5));backlashLoss=deal(r.player,backlash,true);c.instability%=5;}}addLog(r,`${p.label} → ${[p.ranges.attack[1]?`공격 ${actualAttacks.join(' + ')} (${ELEMENTS[e.element].name} ×${p.affinity}) · 방어 후 HP −${hurt}`:'',e.block?`적 방어 +${e.block}`:'',healed?`적 회복 ${healed}`:'',p.weak?`내 약화 +${p.weak}턴`:'',p.ranges.burn[1]?`내 화상 총 ${r.player.burn}`:'',p.unstable?`불안정 +${p.unstable}`:'',backlash?`반동 HP −${backlashLoss} (굴림 ${backlash})`:''].filter(Boolean).join(' · ')}.`,{kind:'enemy',attacking:p.ranges.attack[1]>0,label:p.label,damage:hurt,block:e.block,heal:healed,playerHp:r.player.hp,enemyHp:e.hp,hits:p.hits});if(X.economic(r)&&!c.curseGiven&&['grimoire','librarian','dragon'].includes(c.key)&&c.turn%3===0&&r.player.hp>0){c.curseGiven=true;let id=c.key==='librarian'?'crackedseal':'inkblot',card={id,uid:++r.seq,up:false};r.deck.push({...card});c.discard.push(card);addLog(r,`금서 오염: ${CARDS[id].name}이 탐험 덱에 남았습니다. 상점에서 유료 처분할 수 있습니다.`);}settle(r);if(r.screen==='combat'){if(kept)c.hand.push(kept);startTurn(r,false,p.scorchDraw??0);}else if(kept)c.discard.push(kept);return ok();}
function basicPreview(r,kind){if(!modern(r))return {damage:r.player.weak?2:3,block:3};let damage=kind==='attack'?directRange(r,3,'neutral'):[0,0],block=kind==='block'?effectRange(3,difficultyFor(r).block):[0,0],enemyHp=mapRange(damage,n=>Math.min(r.combat.enemy.hp,Math.max(0,n-r.combat.enemy.block))),thorns=reflects(r.combat)&&enemyHp[1]>0?effectRange(r.combat.enemy.ability.power):[0,0];if(enemyHp[0]===0)thorns=[0,thorns[1]];return {damage:mean(damage),block:mean(block),ranges:{damage,block,thorns},enemyHpDamageRange:enemyHp};}
function basic(r,id,kind){if(!modern(r))return L.basic(r,id,kind);if(r.screen!=='combat')return fail('전투 중이 아닙니다.');let c=r.combat;if(!c.dice.some(d=>d.id===id))return fail('미사용 주사위 1개를 선택하세요.');if(!['attack','block'].includes(kind))return fail('기본 행동을 선택하세요.');let usedDie=c.dice.find(d=>d.id===id).value,enemyBefore=c.enemy.hp,p=basicPreview(r,kind),n=roll(r,p.ranges[kind==='attack'?'damage':'block']);c.dice=c.dice.filter(d=>d.id!==id);if(kind==='attack'){let dealt=hitEnemy(r,n,'neutral'),reflected=dealt&&reflects(c)?roll(r,effectRange(c.enemy.ability.power)):0;let reflectedLoss=reflected?deal(r.player,reflected,true):0;addLog(r,`기본 마력탄 · 무속성 피해 ${n} → 적 HP −${dealt}${reflected?` · 반사 HP −${reflectedLoss} (굴림 ${reflected})`:''}.`,{kind:'basic',dice:[usedDie],hpDamage:dealt,enemyBefore,enemyHp:c.enemy.hp,enemyMax:c.enemy.maxHp,element:'neutral',playerHp:r.player.hp});}else{r.player.block+=n;addLog(r,`기본 방어 · 방어 +${n}.`,{kind:'guard',dice:[usedDie],block:n,playerHp:r.player.hp});}settle(r);return ok();}
function takeReward(r,id){
 const followup=r.followupReward;
 const result=L.takeReward(r,id);
 const visit=r.history.at(-1);
 if(result.ok&&id&&visit?.arrival)visit.arrival.cards.push(id);
 if(!result.ok||!followup)return result;
 delete r.followupReward;
 if(followup==='pending'){
  r.rewards=rollCardRewards(r,true);
  r.followupReward='active';
  r.screen='reward';
 }
 return result;
}
function recoveryRange(r,n){return modern(r)?effectRange(n,difficultyFor(r).heal):[n,n];}
function rest(r,kind,uid){if(kind==='upgrade'&&r.screen==='rest'&&!canUpgrade(r,r.deck.find(c=>c.uid===uid)))return fail('강화할 수 있는 미강화 주문을 선택하세요.');if(!modern(r))return L.rest(r,kind,uid);if(r.screen!=='rest')return fail('안전 구역이 아닙니다.');if(kind==='heal'){let heal=roll(r,recoveryRange(r,22));r.player.hp=Math.min(r.player.maxHp,r.player.hp+heal);r.screen='map';return ok({heal});}return L.rest(r,kind,uid);}
function chooseEvent(r,i){if(!modern(r))return L.chooseEvent(r,i);if(r.screen!=='event')return fail('이벤트 화면이 아닙니다.');let o=(journey(r)?EXPEDITION_EVENTS:EVENTS)[r.event]?.options[i];if(!o)return fail('선택지를 확인하세요.');if(o.cost&&r.player.hp<=o.cost)return fail(`HP ${o.cost+1} 이상이 필요합니다. 안전한 선택지를 이용하세요.`);if(descentEvent(r))r.descentRoute=DESCENT_ROUTES[i].id;let heal=roll(r,recoveryRange(r,o.heal||0));if(journey(r))r.risk=routeRisk(r.risk,o.risk||0);r.player.hp=Math.min(r.player.maxHp,r.player.hp-(o.cost||0)+heal);if(o.card)r.deck.push({id:o.card,uid:++r.seq,up:false});r.eventResult=o.relic?grantRelic(r,o.relic):`${o.label}${o.heal?` · 실제 회복 최대 ${heal}`:''}${journey(r)?` · 경로 위험 ${r.risk}/6`:''}`;r.screen='eventResult';return ok();}
function available(r,uid){let inst=r.combat?.hand.find(x=>x.uid===uid);if(!inst||r.screen!=='combat')return null;return combinations(r.combat.dice,CARDS[inst.id].need).find(ids=>preview(r,uid,ids).ok)||null;}

function enableJourney(r){r.version='0.5.0';r.journey='web-24-v1';r.graph=makeMap(r.seed,r.difficulty);r.route=null;r.risk=0;return r;}
function archivePractice(r,n){
 return r.regionalLayout&&r.monsterTactics===MONSTER_TACTICS&&r.difficulty==='standard'&&n?.region==='archive'&&n.id==='region-2-0';
}
function earlyInterrupt(enemy){return enemy.pattern.slice(0,2).some(action=>action.checked&&action.interrupt);}
function earlyPracticeEnemy(r,n,type,floor,key,variant,pool){
 if(type!=='battle'||variant==='charged'||!archivePractice(r,n)||r.history.at(-2)?.route!=='region-1-0')return key;
 const baseline=enemyFor(r,key,floor,variant);
 const opening=baseline.pattern[0];
 if(opening.attack||!opening.purge||baseline.pattern.some(action=>action.checked))return key;
 if(r.combat?.enemy&&earlyInterrupt(r.combat.enemy))return key;
 const peak=enemy=>Math.max(...enemy.pattern.map(action=>(action.attack||0)*(action.hits||1)));
 const limit=Math.max(peak(baseline),10);
 const eligible=pool.filter(id=>{
  const enemy=enemyFor(r,id,floor,variant);
  return earlyInterrupt(enemy)&&enemy.hp<=baseline.hp+8&&peak(enemy)<=limit;
 });
 return eligible.length?eligible[Math.floor((r.mapRng>>>0)/4294967296*eligible.length)]:key;
}
function earlyArchiveStudy(r,n){return r.regionalLayout&&r.monsterTactics===MONSTER_TACTICS&&r.difficulty==='standard'&&n?.id==='region-1-0'&&n.regionEntry;}
function earlyStudyEnemy(r,n,type,floor,key,pool){
 if(type!=='battle'||!earlyArchiveStudy(r,n))return key;
 const baseline=enemyFor(r,key,floor,'regular');
 const elite=r.graph.rows[n.floor]?.find(room=>room.region===n.region&&room.type==='elite');
 if(elite&&earlyInterrupt(baseline)&&earlyInterrupt(enemyFor(r,elite.enemy,floor+1,'regular')))return key;
 const hit=p=>(p.attack||0)*(p.hits||1);
 if(hit(baseline.pattern[0])<6)return key;
 const peak=foe=>Math.max(...foe.pattern.map(hit));
 const staged=pool.filter(id=>{
  const enemy=enemyFor(r,id,floor,'regular'),[first]=enemy.pattern;
  return first.block>0&&!first.attack&&peak(enemy)>0&&enemy.hp<=baseline.hp&&peak(enemy)<=peak(baseline);
 });
 return staged.length?staged[(r.mapRng>>>0)%staged.length]:key;
}
function enterRoute(r,id){
 if(!journey(r)||r.screen!=='map')return fail('경로 화면에서 연결된 구역을 선택하세요.');
 let n=routeChoices(r).find(n=>n.id===id);if(!n)return fail('현재 위치에서 연결된 다음 구역만 방문할 수 있습니다.');
 let type=n.type,odds=riskOdds(r.risk);if(type==='battle'&&!n.enemy&&routeRandom(r)*100<odds.eliteBonus)type='elite';
 r.node=n.floor-1;r.route=n.id;r.biome=n.biome;const visit={node:r.node,type,biome:n.biome,route:n.id};
 if(descentCampaign(r))visit.arrival={hp:r.player.hp,risk:r.risk,gold:r.gold,cards:[]};
 r.history.push(visit);
 if(type==='event'){r.event=n.event;r.screen='event';A.routeArchive(r);return ok();}
 if(type==='shop'){r.screen='shop';X.openShop(r);return ok();}if(type==='rest'){r.risk=routeRisk(r.risk,1);r.screen='rest';A.routeArchive(r);return ok();}
 if(type==='elite')r.risk=routeRisk(r.risk,-1);
 const floor=Math.max(1,expeditionFloor(r,n.floor));
 let key=n.enemy,studyKey,practicePool;
 if(!key){
  const all=encounterPool(n.biome,type,{...r,node:floor-2});
  const existing=r.encounterRules==='district-v1'?REGIONAL_ENCOUNTERS[n.biome]?.[type]:null;
  const varied=r.monsterTactics===MONSTER_TACTICS;
  const additions=varied?(EXPANSION_ENCOUNTERS[n.biome]?.[type]??[]):[];
  const district=r.bestiaryLayout===BESTIARY_LAYOUT&&existing?[...existing,...(REGIONAL_NEW_ENCOUNTERS[n.biome]?.[type]??[]),...additions]:existing;
  const regional=district?all.filter(enemy=>district.includes(enemy)):all;
  const pool=regional.length?regional:all;
  const fresh=district?pool.filter(enemy=>!r.encounters.slice(-2).includes(enemy)):pool;
  const available=fresh.length?fresh:pool;
  const unseen=varied?available.filter(enemy=>!r.encounters.includes(enemy)):[];
  // Keep an ordinary encounter from using a specimen already assigned to a later room.
  const reserved=varied?new Set(r.graph.rows.slice(r.node+1).flatMap(row=>row.map(room=>room.enemy).filter(Boolean))):null;
  const unreserved=reserved?unseen.filter(enemy=>!reserved.has(enemy)):[];
  const candidates=unreserved.length?unreserved:unseen.length?unseen:available;
  const preferred=1+floor/6+(r.difficulty==='deep'?.7:r.difficulty==='forbidden'?1.3:0)+r.risk*.12;
  key=weighted(r,candidates.map(id=>({
   id,weight:(MONSTERS[id].biomes.includes(n.biome)?4:1)*(r.encounters.includes(id)?.45:1)/(1+Math.abs(monsterRule(id).level-preferred))
  })));
  studyKey=earlyStudyEnemy(r,n,type,floor,key,candidates);
  practicePool=candidates;
 }
 let variant=n.variant??pickVariant(r);if(['midboss','boss'].includes(type)&&routeRandom(r)*100<odds.bossBonus)variant='charged';
 if(variant==='gentle'&&studyKey)key=studyKey;
 if(practicePool)key=earlyPracticeEnemy(r,n,type,floor,key,variant,practicePool);
 r.encounters.push(key);startCombat(r,key,type,{floor,variant});
 const terrain=X.TERRAIN_ROUTES[n.id];
 if(terrain?.tuneLoss){
  r.combat.tunes=Math.max(0,r.combat.tunes-terrain.tuneLoss);
  addLog(r,`${terrain.name} · 시작 조율 −${terrain.tuneLoss}회.`);
 }
 if(terrain?.instability){
  r.combat.instability=terrain.instability;
  addLog(r,`${terrain.name} · 시작 불안정 +${terrain.instability}.`);
 }
 if(floor===24&&type==='boss'&&r.shop?.finalKitChoice==='boss'){
  const kit=X.finalKit(r);
  if(kit){
   if(kit.block){r.player.block+=kit.block;addLog(r,`${kit.name} · 시작 방어 +${kit.block}.`);}
   if(kit.draw){const drawn=drawCards(r,kit.draw);addLog(r,`${kit.name} · 카드 ${drawn}장 추가.`);}
   if(kit.weak){r.combat.enemy.weak+=kit.weak;addLog(r,`${kit.name} · 적 약화 ${kit.weak}턴.`);}
   if(kit.burn){r.combat.enemy.burn+=kit.burn;addLog(r,`${kit.name} · 적 화상 +${kit.burn}.`);}
  }
 }
 if(floor===24&&type==='boss'&&X.goldEliteSupplyRoute(r)){
  r.player.block+=X.GOLD_ELITE_OPENING_BLOCK;
  addLog(r,`정예 보급 · 시작 방어 +${X.GOLD_ELITE_OPENING_BLOCK}.`);
 }
 return ok();
}
function matchingDice(r,uid,selected=[]){
 if(r?.screen!=='combat'||!Array.isArray(selected)||new Set(selected).size!==selected.length)return [];
 let inst=r.combat.hand.find(c=>c.uid===uid);if(!inst)return [];let need=CARDS[inst.id].need;
 if(selected.length>need||selected.some(id=>!r.combat.dice.some(d=>d.id===id)))return [];
 let matches=combinations(r.combat.dice,need).filter(ids=>selected.every(id=>ids.includes(id))&&preview(r,uid,ids).ok);
 return r.combat.dice.filter(d=>matches.some(ids=>ids.includes(d.id))).map(d=>d.id);
}
function matchesSelection(r,uid,ids){return Boolean(ids?.length&&preview(r,uid,ids).ok);}

const economic=X.economic;
const resourcePlan=X.resourcePlan;
const openShop=X.openShop;
const buyCard=X.buyCard;
const buyFinalKit=X.buyFinalKit;
const buyHeal=X.buyHeal;
const removeCard=X.removeCard;
const removalPrice=X.removalPrice;
const leaveShop=X.leaveShop;
function convertDie(r,id){if(!X.economic(r)||r.screen!=='combat')return fail('새 자원 규칙의 전투에서만 변환할 수 있습니다.');let c=r.combat,d=c.dice.find(d=>d.id===id);if(c.converted)return fail('주사위→카드 변환은 턴당1회입니다.');if(!d)return fail('변환할 주사위1개를 선택하세요.');if(c.hand.length>=X.resourceBase(r).handCap)return fail('손패가 가득 찼습니다. 먼저 카드를 사용하세요.');if(!c.draw.length&&!c.discard.length)return fail('뽑을 카드가 없습니다.');c.dice=c.dice.filter(x=>x.id!==id);c.converted=true;let n=1+Math.floor(random(r)*6),drawn=drawCards(r,n>=4||(d.value<=2&&has(r,'indexTab'))?2:1);addLog(r,`주사위 변환 · 새 눈 ${n} → 카드 ${drawn}장. 턴당1회.`);return ok({face:n,drawn});}

const enableEconomy=X.enableEconomy;
const resourceBase=X.resourceBase;

const buyCrystal=A.buyCrystal;

return {canUpgrade,upgradedSpell,traitFor,traitProgress,fail,modern,legacyRun,newRun,random,shuffle,routeRandom,roll,mean,elementMultiplier,playerAffinity,has,addLog,grantRelic,encounterPool,pickVariant,enterNode,startCombat,drawCards,startTurn,meets,combinations,tune,observe,undoObserve,effectText,backlashRange,preview,cast,intent,counterManeuver,retainCard,endTurn,basicPreview,basic,takeReward,recoveryRange,rest,chooseEvent,available,enableJourney,enterRoute,earlyArchiveStudy,archivePractice,matchingDice,matchesSelection,economic,resourcePlan,openShop,buyCard,buyFinalKit,buyHeal,removeCard,removalPrice,leaveShop,convertDie,enableEconomy,resourceBase,buyCrystal};
})();
