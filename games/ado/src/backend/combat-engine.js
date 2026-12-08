const __module17=(()=>{
const {EXPANSION_MONSTERS,EXPANSION_ENCOUNTERS,MONSTER_TACTICS,strikePower,tracksStrikes,actionTacticsText,enemyTell,strikeReaction}=__module1;
const {BESTIARY_LAYOUT,maneuver,meetsManeuver,turnPattern}=__module2;
const {REGIONAL_ENCOUNTERS,REGIONAL_NEW_ENCOUNTERS,REGION_WILDLIFE}=__module12;
const I=__module16;
const {recordFeedback}=__module9;
const {difficultyFor,enemyFor}=__module11;
const A=__module15;
const X=__module13;
const {ALL_CARDS,CARDS:BASE_CARDS,CONDITIONS}=ADO_CARDS;
const RELICS=ADO_RELICS;
const P=ADO_PRISMATIC;
const {DRAFT_CARD_POOL,rewardPool,splitCardPool}=__module7;
const {MONSTERS,EXPEDITION_EVENTS,makeMap,journey,routeChoices,expeditionFloor,descentCampaign,descentEvent,DESCENT_ROUTES,routeRisk,riskOdds}=__module3;
const L=__module10;
const {ENEMIES,EVENTS,NODES,BIOMES}=__module0;
const {DIFFICULTIES,VARIANTS,MONSTER_RULES,monsterRule,CARD_ELEMENTS,HERO_AFFINITIES,ELEMENTS,effectRange,rangeText,enemyTemplate,elementMultiplier:affinityMultiplier}=__module8;
const CARDS=ALL_CARDS;
// Support spells improve one effect. Extra supply arrives next turn to avoid a free casting loop.
const supportUpgrade={
 mistStep:'nextDraw',orbitPrimer:'nextDraw',correct:'condition',lens:'tune',freefocus:'tune',spectrumIndex:'tune',
 emberCoil:'burn',ember:'burn',freeember:'burn',slowFurnace:'burn',emberLine:'burn',
 waypoint:'nextDraw',conjure:'nextDraw',prism:'nextDraw',moonbook:'nextDraw',
 spareLens:'nextDraw',foldedIndex:'nextDraw',stabilizer:'reduce'
};
function canUpgrade(r,inst){
 const card=CARDS[inst?.id];
 return Boolean(card&&!inst.up&&!card.curse&&(card.damage||card.block||card.heal||(modern(r)&&supportUpgrade[inst.id])));
}
const flexibleSignatureStats={
 rimeBlade:{damage:7},returnRoute:{block:4,nextDraw:0},chartMargin:{draw:1}
};
const diceRevisions={
 quill:{damage:4},stoneedge:{condition:'upper',damage:13},moonbook:{draw:2,nextDraw:0,exhaust:false},
 lens:{condition:'lower'},conjure:{condition:'lower'}
};
function upgradedSpell(id,up,r=null){
 if(r?.cardEdition==='dice-options-v1'&&id==='spectrumIndex'){
  return {...CARDS[id],condition:'lower',draw:2,tune:up?1:0,indexRefund:true};
 }
 let card=CARDS[id];
 if(r?.temperedBloom&&id==='lifebloom')card={...card,heal:6};
 if(r?.saferDistill&&id==='flashDistill')card={...card,instability:1};
 if(r?.signatureTwelve&&flexibleSignatureStats[id])card={...card,...flexibleSignatureStats[id]};
 if(r?.signatureRoles&&id==='snowRampart')card={...card,retainedStrike:true};
 if(r?.signatureRoles&&id==='farMark')card={...card,carryBonus:0,prepareHigh:true};
 if(id==='ironShell'&&r?.guardDraw)card={...card,guardDraw:true};
 if(r?.cardEdition==='dice-options-v1'){
  const condition={low:'lower',high:'upper'}[card.condition];
  if(condition||diceRevisions[id])card={...card,condition:condition||card.condition,...diceRevisions[id]};
 }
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
function grantRelic(r,id){if(!ADO_RELICS_ACTIVE)return null;if(!modern(r))return L.grantRelic(r,id);if(!has(r,id)){r.relics.push(id);return RELICS[id].name;}let amount=roll(r,effectRange(6,difficultyFor(r).heal));r.player.hp=Math.min(r.player.maxHp,r.player.hp+amount);return `중복 유물 대신 HP 최대 ${amount} 회복`;}
function encounterPool(biome,type='battle',r=null){if(!r||!modern(r)||type==='boss')return L.encounterPool(biome,type);let floor=Math.max(1,r.node+2),minLevel=floor>=22?4:floor>=19?3:1,maxLevel=Math.min(7,4+Math.floor(floor/5)+(r.difficulty==='forbidden'?1:0));const monsters=r.bestiaryLayout===BESTIARY_LAYOUT?MONSTERS:ENEMIES;return Object.keys(monsters).filter(id=>{const rule=monsterRule(id);return (!EXPANSION_MONSTERS[id]||r.monsterTactics===MONSTER_TACTICS)&&monsters[id].rank===(type==='elite'?'elite':'normal')&&(type==='elite'||rule.level>=minLevel&&rule.level<=maxLevel);});}
function weighted(r,entries){let total=entries.reduce((s,x)=>s+x.weight,0),pick=routeRandom(r)*total;for(let e of entries){pick-=e.weight;if(pick<0)return e.id;}return entries.at(-1).id;}
function pickVariant(r){let w=difficultyFor(r).variantWeights;return weighted(r,Object.keys(VARIANTS).map((id,i)=>({id,weight:w[i]})));}
function enterNode(r,type,biome=r.biome||'archive'){if(!modern(r))return L.enterNode(r,type,biome);if(journey(r))return fail('지도에서 연결된 구역을 선택하세요.');if(r.screen!=='map')return fail('경로 화면에서 선택하세요.');let node=NODES[r.node+1];if(!node||!node.choices.includes(type)||!Object.hasOwn(BIOMES,biome))return fail('지금 갈 수 없는 경로입니다.');let pool=encounterPool(biome,type,r);r.node++;r.biome=biome;r.history.push({node:r.node,type,biome});if(type==='event'){r.event=Math.floor(routeRandom(r)*EVENTS.length);r.screen='event';return ok();}if(type==='rest'){r.screen='rest';A.routeArchive(r);return ok();}let preferred=1+(r.node+1)/6+(r.difficulty==='deep'?.7:r.difficulty==='forbidden'?1.3:0);let key=weighted(r,pool.map(id=>({id,weight:(ENEMIES[id].biomes.includes(biome)?4:1)*(r.encounters.includes(id)?.45:1)/(1+Math.abs(MONSTER_RULES[id].level-preferred))})));let variant=pickVariant(r);r.encounters.push(key);startCombat(r,key,type,{floor:r.node+1,variant});return ok();}
function startCombat(r,key,type='battle',options={}){if(!modern(r))return L.startCombat(r,key,type);let floor=options.floor??Math.max(1,r.node+1),variant=options.variant||'regular',enemy=enemyFor(r,key,floor,variant);r.player.block=has(r,'shard')?roll(r,effectRange(6)):0;r.player.burn=0;r.player.weak=0;r.screen='combat';r.combat={key,type,turn:0,scaling:{floor:enemy.floor,variant},enemy,draw:shuffle(r,r.deck.map(c=>({...c}))),hand:[],discard:[],exhaust:[],dice:[],observed:null,tunes:0,forced:false,instability:0,log:[]};
 if(options.openingUid){
  const pile=r.combat.draw,index=pile.findIndex(card=>card.uid===options.openingUid);
  if(index>=0)pile.push(...pile.splice(index,1));
 }
 if(r.monsterTactics===MONSTER_TACTICS&&tracksStrikes(enemy))r.combat.tactics={strikes:0,lastElement:null};if(enemy.pattern.some(action=>action.interrupt!==undefined))r.combat.interruptDamage=0;if(enemy.ability.kind==='ward')enemy.block=roll(r,effectRange(enemy.ability.power));if(enemy.ability.kind==='armor')enemy.armor=roll(r,effectRange(enemy.ability.power));if(X.economic(r))Object.assign(r.combat,{nextDice:0,nextDraw:0,converted:false,paid:false,curseGiven:false});startTurn(r,true);if(type!=='battle'&&has(r,'gatePlate'))r.player.block+=8;if(A.archived(r))r.player.block+=r.archive.snapshot.kit*2;addLog(r,`${enemy.name} 출현 · ${VARIANTS[variant].name}${floor>1?' · 심층 마력 강화':''}.`);if(enemy.block)addLog(r,`${enemy.ability.name} → 등장 방어 ${enemy.block}.`);if(enemy.armor)addLog(r,`${enemy.ability.name} → ${r.monsterTactics?'등장 외피 '+enemy.armor:'직접 피해마다 외피 '+enemy.armor+' 감소'}.`);logEnemyTell(r);}
function drawCards(r,n,scorch=0){if(!X.economic(r))return L.drawCards(r,n);let c=r.combat,drawn=0;for(let i=0;i<n&&(r.rerollSupply||c.hand.length<X.resourceBase(r).handCap);i++){if(!c.draw.length){c.draw=shuffle(r,c.discard);c.discard=[];}if(!c.draw.length)break;let card=c.draw.pop();if(scorch>0&&i>0){
  c.exhaust.push(card);
  addLog(r,`폐기 명령 · ${CARDS[card.id].name} 이번 전투에서 소각.`);
  scorch--;
  continue;
 }c.hand.push(card);recordFeedback(r,{type:"draw",uid:card.uid,id:card.id,up:card.up});c.tunes=Math.max(0,c.tunes-(CARDS[card.id].curseTune||0));drawn++;}return drawn;}
function startTurn(r,first=false,scorch=0){if(!X.economic(r))return L.startTurn(r,first);let c=r.combat,b=X.resourceBase(r),p=first?{dice:b.baseDice+Number(has(r,'firstStar')),draw:Math.min(b.handCap,b.baseDraw+2),carried:0}:c.supply;let observed=c.observed;c.turn++;
 if(!first&&r.monsterPhases&&c.type==='midboss'&&c.key==='furnaceheart'&&!c.coreOpenedTurn&&c.enemy.hp*2<=c.enemy.maxHp){
  c.coreOpenedTurn=c.turn;
  addLog(r,'2페이즈 · 노심이 열립니다. 이번 턴 직접 피해 +3, 다음 턴 노심 분출.');
 }
 delete c.maneuverCountered;delete c.prismaticTriggered;delete c.weaveUsed;delete c.lastDiceBand;delete c.indexRefundUsed;if(c.tactics)c.tactics={strikes:0,lastElement:null};if(c.interruptDamage!==undefined)c.interruptDamage=0;if(!first&&!I.activeIdentity(r))r.player.block=0;const residual=r.player.block;I.beginIdentityTurn(r,first);if(!first&&has(r,'stoneFold'))r.player.block+=Math.floor((residual-r.player.block)/4);if(r.signatureRoles&&r.heroId==='envoy')c.turnRetainedBlock=first?0:r.player.block;delete c.prepareHigh;c.dice=Array.from({length:p.dice},()=>({id:++r.seq,value:1+Math.floor(random(r)*6),carried:false}));if(observed)c.dice.push({...observed,carried:true});c.observed=null;c.tunes=1+(has(r,'lens')?1:0);c.forced=false;c.converted=false;c.nextDice=0;c.nextDraw=0;const openingLoss=first?X.TERRAIN_ROUTES[r.route?.split(':')[0]]?.openingDrawLoss??0:0;drawCards(r,p.draw+(first&&has(r,'tablet')?1:0)+I.openingDraw(r,first)-openingLoss,scorch);if(openingLoss)addLog(r,`잔향 기록실 · 시작 손패 −${openingLoss}장.`);addLog(r,`${c.turn}턴 · 새 주사위 ${p.dice}개${observed?' + 관측 이월1개':''} · 카드 ${c.hand.length}장. ${r.rerollSupply?'미사용 주사위는 최대 5개까지 다시 굴립니다.':r.fixedSupply?'기본 공급에 관문·주문 보너스를 더합니다.':'다음 공급은 남긴 자원에 따라 변합니다.'}`);if(!first)logEnemyTell(r);}
function meets(card,values){return L.meets(card,values);}
function combinations(dice,need){return need===0?[[]]:L.combinations(dice,need);}
function tune(r,id,mode){
 if(!r.specialRelics||mode==='reroll')return L.tune(r,id,mode);
 const c=r.combat;
 if(r.screen!=='combat'||!c||c.tunes<1)return fail('사용 가능한 조율이 없습니다.');
 const die=c.dice.find(d=>d.id===id);
 if(!die)return fail('주사위 1개를 선택하세요.');
 if(mode==='shift'){
  const before=die.value;
  die.value=before===1?2:before===6?5:before+(random(r)<.5?-1:1);
  c.tunes--;
  addLog(r,`무작위 한 칸 · ${before} → ${die.value}`);
  return ok();
 }
 if(!has(r,'compassPin')||c.pinUsed||![1,-1].includes(mode))return fail('방향 지정 조율을 사용할 수 없습니다.');
 const result=L.tune(r,id,mode);
 if(result.ok)c.pinUsed=true;
 return result;
}
function observe(r,id){return L.observe(r,id);}
function undoObserve(r){return L.undoObserve(r);}
function effectText(card,up=false,r=null){if(r&&!modern(r))return L.effectText(card,up);let d=difficultyFor(r),v=[],id=Object.keys(CARDS).find(k=>CARDS[k]===card),element=CARD_ELEMENTS[id]||'neutral';if(id){const base=card;card=upgradedSpell(id,up,r);if(card.condition==='any'&&card.condition!==base.condition)v.push('아무 주사위 1개');}if(card.curse)return card.text;if(card.damage)v.push(`${ELEMENTS[element].name} 피해 ${rangeText(effectRange(card.damage,d.damage,up?3:0))}${card.carryBonus?` · 이월 +${card.carryBonus}`:''}`);if(card.tunePower)v.push(`남은 조율 1회당 기본 피해 +${card.tunePower} (최대 +${3*card.tunePower})`);if(card.block)v.push(`방어 ${rangeText(effectRange(card.block,d.block,up?3:0))}`);if(card.burn)v.push(`화상 ${rangeText(effectRange(card.burn,d.damage))}`);if(card.weak)v.push(`약화 ${card.weak}턴`);if(card.heal)v.push(`HP ${rangeText(effectRange(card.heal,d.heal,up?3:0))} 회복`);if((card.damage||card.block)&&['lower','upper'].includes(card.condition))v.push(card.condition==='lower'?'4눈이면 기본 피해·방어 각각 +1 (있는 효과만)':'6눈이면 기본 피해·방어 각각 +2 (있는 효과만)');
if(card.guardDamage)v.push(`방어 5 이상에서 정상 시전하면 기본 피해 +${card.guardDamage}`);
if(card.weakDamage)v.push(`적이 약화 상태일 때 정상 시전하면 기본 피해 +${card.weakDamage}`);
if(card.guardDrawBonus)v.push('방어 5 이상에서 정상 시전하면 즉시 1장 뽑기');
if(card.afterLowDamage)v.push(`직전 주문을 저눈으로 정상 시전한 턴에 이어서 정상 시전하면 기본 피해 +${card.afterLowDamage}`);
if(card.afterHighDraw)v.push('직전 주문을 고눈으로 정상 시전한 턴에 이어서 정상 시전하면 즉시 2장 뽑기');
if(card.newElementTune)v.push('이번 턴 이미 다른 속성을 썼고 자연은 처음이면 정상 시전 시 조율 +1');
if(card.elementGuard)v.push('이번 턴 이미 두 가지 이상 속성을 썼다면 정상 시전 시 기본 방어 +5');
if(card.burningDraw)v.push('시전 전 적에게 화상이 있으면 정상 시전 시 1장 뽑기');
if(card.heatShield)v.push('시전 전 불안정 3 이상에서 정상 시전하면 기본 방어 +5');
if(card.thirdElement)v.push('이번 턴 세 번째 서로 다른 속성으로 정상 시전하면 기본 피해 +8');
if(card.criticalHeat)v.push('시전 전 불안정 3 이상에서 정상 시전하면 기본 피해 +6');
if(card.bandDamage)v.push(`직전 카드가 같은 눈 대역으로 정상 시전됐으면 기본 피해 +${card.bandDamage}`);
if(['lowPair','highPair'].includes(card.condition))v.push('두 눈 필요 · 강행 불가');
if(card.retainedStrike)v.push('정상 시전 시 이번 턴에 이월한 방어만큼 냉기 기본 피해 (최대 8)');
if(card.prepareHigh)v.push('정상 시전 후 고눈을 보관하고 턴을 끝내면 다음 턴 주사위 +1 (턴당 1회)');
if(card.guardDraw)v.push('이번 턴 적의 직접 공격을 모두 막으면 다음 턴 주문 +1장 (턴당 1회)');
if(card.indexRefund)v.push('턴 첫 정상 시전은 저눈 반환 및 1장 뽑기 · 그 밖에는 2장 뽑기');
if(card.draw&&!card.indexRefund)v.push(`지금 ${card.draw}장 뽑기`);if(card.tune)v.push(`조율 +${card.tune}회`);if(card.reduce)v.push(`불안정 −${card.reduce}`);if(card.instability)v.push(`불안정 +${card.instability}`);if(card.gainDice)v.push(`새 주사위 +${card.gainDice}개 `);if(card.nextDice)v.push(`다음 턴 주사위 +${card.nextDice}`);if(card.nextDraw)v.push(`다음 턴 시작에 ${card.nextDraw}장 더 뽑기`);if(card.exhaust)v.push('소진');return v.join(' · ');}
function forceHpCost(r){return r?.forceHpCost??0;}
function forceInstability(r){return r?.forceInstability??2;}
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
function preview(r,uid,ids,force=false){if(!modern(r))return L.preview(r,uid,ids,force);if(r.screen!=='combat')return fail('현재 전투 중이 아닙니다.');let c=r.combat,instance=c.hand.find(x=>x.uid===uid);if(!instance)return fail('사용할 카드를 선택하세요.');if(c.retainedCard===uid)return fail('저장한 카드를 쓰려면 먼저 저장을 취소하세요.');let card=upgradedSpell(instance.id,instance.up,r);if(card.curse)return fail('저주 카드는 사용할 수 없으며 다음 주사위로 전환되지 않습니다. 상점에서 유료 처분할 수 있습니다.');if(!X.economic(r)&&!BASE_CARDS[instance.id])return fail('이전 탐험에서 사용할 수 없는 공식입니다.');if(!Array.isArray(ids)||ids.length!==card.need)return fail(`주사위 ${card.need}개를 선택하세요. 현재 ${ids?.length||0}개입니다.`);if(new Set(ids).size!==ids.length)return fail('같은 주사위를 두 번 배정할 수 없습니다.');let dice=ids.map(id=>c.dice.find(d=>d.id===id));if(dice.some(d=>!d))return fail('이미 사용했거나 보관한 주사위입니다.');const values=dice.map(d=>d.value);
 const joker=dice.findIndex(d=>d.carried);
 const match=meets(card,values)||(joker>=0&&has(r,'keptJoker')&&[1,2,3,4,5,6].some(value=>meets(card,values.map((v,i)=>i===joker?value:v))));
 if(!match&&['lowPair','highPair'].includes(card.condition))return fail('두 눈 모두 카드 조건을 충족해야 합니다. 조율로 눈을 맞출 수 있습니다.');
 if(match&&!force){
  if(card.newElementTune&&c.heroElements?.length&&!c.heroElements.includes(card.element))card={...card,tune:1};
  if(card.elementGuard&&c.heroElements?.length>=2)card={...card,block:card.block+card.elementGuard};
  if(card.burningDraw&&c.enemy.burn>0)card={...card,draw:1};
  if(card.heatShield&&c.instability>=3)card={...card,block:card.block+card.heatShield};
  if(card.guardDamage&&r.player.block>=5)card={...card,damage:card.damage+card.guardDamage};
  if(card.weakDamage&&c.enemy.weak>0)card={...card,damage:card.damage+card.weakDamage};
  if(card.guardDrawBonus&&r.player.block>=5)card={...card,draw:card.guardDrawBonus};
  if(card.afterLowDamage&&c.lastDiceBand==='lowPair')card={...card,damage:card.damage+card.afterLowDamage};
  if(card.afterHighDraw&&c.lastDiceBand==='highPair')card={...card,draw:card.afterHighDraw};
  if(card.thirdElement&&c.heroElements?.length===2&&!c.heroElements.includes(card.element))card={...card,damage:card.damage+8};
  if(card.criticalHeat&&c.instability>=3)card={...card,damage:card.damage+6};
 }
 const refund=card.indexRefund&&match&&!force&&!c.indexRefundUsed;
 if(refund)card={...card,draw:1};
 if(match&&['lower','upper'].includes(card.condition)&&dice[0].value===(card.condition==='lower'?4:6)){
  const bonus=card.condition==='lower'?1:2;
  card={...card,damage:card.damage?card.damage+bonus:0,block:card.block?card.block+bonus:0};
 }
 if(match&&!force&&card.retainedStrike&&c.turnRetainedBlock)card={...card,damage:Math.min(8,c.turnRetainedBlock)};
 if(force&&c.forced)return fail('강행 시전은 턴마다 1회입니다.');if(!match&&!force)return fail(`조건 불충족: ${CONDITIONS[card.condition]}. 조율 또는 강행을 선택할 수 있습니다.`);if(force&&match)return fail('이미 조건을 충족합니다. 일반 시전을 사용하세요.');
 const hpCost=force?forceHpCost(r):0;
 if(hpCost&&r.player.hp<=hpCost)return fail('마나 역류로 HP 1을 지불하려면 HP가 2 이상이어야 합니다.');
 const element=CARD_ELEMENTS[instance.id];
 const thornsDamage=element==='nature'&&r.player.block>0&&has(r,'fernThorn')?3:0;
 const fuel=element==='fire'&&card.damage&&!force&&dice.length&&dice.every(d=>d.value>=5)&&has(r,'kilnStar')?Math.min(c.enemy.burn,2):0;
 let affinity=elementMultiplier(element,c.enemy),d=difficultyFor(r),prismatic=P.castEffects(r,element,card,ids),focusBonus=P.focusDamage(card,c.tunes),extra=(c.lastDiceBand===card.condition?(card.bandDamage||0):0)+focusBonus+(has(r,'redGlass')&&r.player.hp*2<=r.player.maxHp?2:0)+(!force&&card.condition==='highPair'&&has(r,'twinHammer')?3:0)+(!force&&c.lastDiceBand==='lowPair'&&dice.length&&dice.every(d=>d.value>=5)&&has(r,'bandBridge')?2:0)+(prismatic?.damage||0)+(element==='fire'&&card.damage&&(has(r,'kilnChip')||has(r,'kilnHeart')||has(r,'kilnStar'))?1:0)+(instance.up&&card.damage&&!card.retainedStrike?3:0)+(card.carryBonus&&dice.some(d=>d.carried)?card.carryBonus:0)+(card.damage&&has(r,'compass')&&dice.some(d=>d.value===6)?2:0)+I.carriedPower(r,card,dice),damage=mapRange(directRange(r,card.damage||0,element,extra,ids.length),n=>n+thornsDamage+2*fuel),enemyHp=mapRange(damage,n=>Math.min(c.enemy.hp,Math.max(0,n-c.enemy.block))),heal=mapRange(effectRange(card.heal||0,d.heal,instance.up?3:0),n=>Math.min(r.player.maxHp-r.player.hp+hpCost,n)),total=Math.max(0,c.instability+(force?forceInstability(r):0)+(card.instability||0)+(I.burnCatalyst(r,card)?1:0)-(card.reduce||0)),backlashCount=Math.floor(total/5),backlash=backlashCount?mapRange(backlashRange(r),n=>n*backlashCount):[0,0],thorns=reflects(c)&&enemyHp[1]>0?effectRange(c.enemy.ability.power):[0,0];if(enemyHp[0]===0)thorns=[0,thorns[1]];const weave=!force&&!c.weaveUsed&&has(r,'weaveClasp')&&card.need===1&&['any','even','odd','highEven'].includes(card.condition);const relicBlock=(element==='nature'?((has(r,'fernCrown')||has(r,'fernThorn'))?3:has(r,'fernSeed')?1:0):0)+(!force&&card.condition==='lowPair'&&has(r,'wovenBand')?3:0)+(dice.some(d=>d.carried)?(has(r,'keptPearl')||has(r,'keptJoker')?5:has(r,'keptShell')?3:0):0)+(card.reduce&&c.instability-total>=2&&has(r,'coolBead')?3:0);
let ranges={damage,block:mapRange(effectRange(card.block||0,d.block,instance.up?3:0),n=>n+(prismatic?.block||0)+(weave?2:0)+relicBlock),heal,burn:mapRange(effectRange(card.burn||0,d.damage),n=>Math.floor(n*affinity)+I.burnCatalyst(r,card)+(element==='fire'&&card.damage&&(has(r,'kilnHeart')||has(r,'kilnStar'))?1:0)),backlash,thorns};return ok({card,instance,element,affinity,ranges,...(fuel?{fuel}:{}),...(thornsDamage?{thornsDamage}:{}),...(hpCost?{hpCost}:{}),...(weave?{weave:true}:{}),...(refund?{refund:true}:{}),...(prismatic?{prismatic}:{}),...(card.tunePower?{focusBonus}:{}),damage:mean(damage),block:mean(ranges.block),heal:mean(heal),burn:mean(ranges.burn),weak:card.weak||0,enemyHpDamage:mean(enemyHp),enemyHpDamageRange:enemyHp,selfHpDamageRange:[Math.min(r.player.hp,hpCost+backlash[0]+thorns[0]-heal[1]),Math.min(r.player.hp,hpCost+backlash[1]+thorns[1]-heal[0])],delta:total-c.instability,backlash:mean(backlash),backlashCount,afterInstability:total%5});}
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
 const room=r.graph?.rows[r.node]?.find(n=>n.id===r.route);
 if(!room?.hint&&r.route===X.WORKSHOP_ROUTE&&!followup){
  const featured=X.WORKSHOP_REWARDS[(r.seed>>>8)%X.WORKSHOP_REWARDS.length];
  if(!common.includes(featured)&&(!r.signatureDraft||!CARDS[featured].hero))common[0]=featured;
 }
 if(!room?.hint&&r.route===X.SEALED_STACKS_ROUTE&&!followup){
  const featured=X.SEALED_STACKS_REWARDS[(r.rewardRng>>>8)%X.SEALED_STACKS_REWARDS.length];
  if(!common.includes(featured)&&(!r.signatureDraft||!CARDS[featured].hero))common[0]=featured;
 }
 const regionalRewards=r.graph?.rows[r.node]?.find(n=>n.id===r.route&&(!n.regionEntry||r.combat.scout))?.regionalRewards;
 const featuredPool=!room?.hint&&(X.TERRAIN_ROUTES[r.route?.split(':')[0]]?.rewards??regionalRewards);
 if(featuredPool&&!followup){
  const featured=featuredPool[(r.rewardRng>>>8)%featuredPool.length];
  if(!common.includes(featured)&&(!r.signatureDraft||!CARDS[featured].hero))common[0]=featured;
 }
 if(r.signatureDraft&&r.combat.type==='battle')return common;
 const signature=rewardShuffle(r,pool.filter(id=>CARDS[id].hero)).slice(0,r.frontierSpells?2:1);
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
function awardVictoryRelic(r){
 const next=P.eligible(r,expeditionFloor(r));
 if(!next){
  const pool=Object.keys(RELICS).filter(id=>!P.isRelic(id)&&!has(r,id));
  return grantRelic(r,drawRelic(r,pool));
 }
 r.relics=r.relics.filter(id=>!P.isRelic(id));
 r.relics.push(next);
 if(P.stage(r)===1&&!r.rewards.includes('prismRay')&&!r.deck.some(card=>card.id==='prismRay')){
  r.rewards[1]='prismRay';
 }
 return RELICS[next].name;
}
function applyPrismaticCast(r,effect){
 if(!effect?.tunes)return;
 const combat=r.combat;
 combat.prismaticTriggered=true;
 combat.tunes+=effect.tunes;
 const die=combat.dice.find(d=>d.id===effect.dieId);
 if(die)die.value=6;
 addLog(r,`${RELICS[effect.relic].name} · 조율 +${effect.tunes}회${die?` · 남은 눈 ${effect.dieValue} → 6`:''}.`);
}
function settle(r){if(r.player.hp<=0){r.screen='lost';return;}if(r.combat.enemy.hp<=0&&r.combat.scout){
 I.victoryRecovery(r);
 r.rewards=rollCardRewards(r);
 r.screen='reward';
 return;
}if(r.combat.enemy.hp<=0){let recovered=I.victoryRecovery(r);if(recovered)addLog(r,`불멸의 서리 · 잔여 방어 ${r.player.block} → HP +${recovered} (10% 내림 · 최대${I.recoveryLimit(r)}).`);X.payVictory(r);A.victory(r);r.kills++;const victoryRisk=!r.graph?.rows[r.node]?.find(n=>n.id===r.route)?.hint&&X.TERRAIN_ROUTES[r.route?.split(':')[0]]?.victoryRisk;if(victoryRisk){const previous=r.risk;r.risk=routeRisk(r.risk,victoryRisk);addLog(r,`유리 파쇄장 · 경로 위험 ${previous} → ${r.risk}.`);}if(r.combat.type==='boss'){r.screen='won';return;}if(r.firstVictoryRelic&&r.kills===1){
 r.screen='reward';r.rewards=[];r.lastRelic=null;return;
}if(r.signatureDraft&&r.combat.type==='battle'&&X.rewardRandom(r)>=2/3){
 r.cardDropMiss=r.node;r.lastRelic=null;r.rewards=[];r.screen='map';return;
}r.screen='reward';r.rewards=rollCardRewards(r);if(r.cardPool===DRAFT_CARD_POOL&&((!r.signatureDraft||r.combat.type!=='battle')&&r.kills%2===0||r.combat.type==='midboss'))r.followupReward='pending';if(!splitCardPool(r)&&I.activeIdentity(r)&&!r.rewards.some(id=>CARDS[id].hero===r.heroId)){let own=rewardShuffle(r,rewardPool(r).filter(id=>CARDS[id].hero===r.heroId));r.rewards[r.rewards.length-1]=own[0];}if(['elite','midboss'].includes(r.combat.type)){if(r.specialRelics){
 const eligible=SPECIAL_RELICS.filter(id=>!has(r,id));
 if(r.relicRoster){
  const upgrades=r.relics.map(id=>nextGrowth(r,id)).filter(Boolean);
  const pool=EXPANDED_RELICS.filter(id=>!ownsRelicLine(r,id)&&tierAllowed(r,id,expeditionFloor(r)));
  const light=r.prismaticGrowth&&P.eligible(r,expeditionFloor(r));
  const mid=r.combat.type==='midboss';
  if(mid&&(r.standaloneTiers||upgrades.length||light)){
   const reserved=light?[light]:[];
   if(upgrades.length)reserved.push(rewardShuffle(r,upgrades)[0]);
   const shuffled=rewardShuffle(r,pool);
   if(r.expandedGrowth){
    const standalone=shuffled.find(id=>!GROWTH_RELICS[id]);
    if(standalone)reserved.push(standalone);
    if(!upgrades.length){
     const starter=shuffled.find(id=>GROWTH_RELICS[id]);
     if(starter&&reserved.length<3)reserved.push(starter);
    }
   }
   r.relicChoices=[...reserved,...shuffled.filter(id=>!reserved.includes(id)).slice(0,3-reserved.length)];
  }else{
   if(light)pool.push(light);
   r.relicChoices=rewardShuffle(r,[...pool,...upgrades]).slice(0,mid?3:1);
  }
 }else if(eligible.length)r.offeredRelic=eligible[Math.floor(X.rewardRandom(r)*eligible.length)];
}r.lastRelic=ADO_RELICS_ACTIVE?awardVictoryRelic(r):null;if(r.combat.type==='midboss'){let recovered=Math.min(r.player.maxHp-r.player.hp,roll(r,recoveryRange(r,18)));r.player.hp+=recovered;const supply='관문 보급 HP +'+recovered;r.lastRelic=r.lastRelic?r.lastRelic+' · '+supply:supply;}else if(expeditionFloor(r)===23&&(X.goldEliteSupplyRoute(r)||(X.deepEliteSupply(r)&&r.route==='s23-1'))){const healed=Math.min(r.player.maxHp-r.player.hp,X.deepEliteSupply(r)?X.DEEP_ELITE_RECOVERY:X.GOLD_ELITE_RECOVERY);r.player.hp+=healed;addLog(r,`정예 보급 · HP +${healed}.`);}}else r.lastRelic=null;}}
function cast(r,uid,ids,force=false){if(!modern(r))return L.cast(r,uid,ids,force);let p=preview(r,uid,ids,force);if(!p.ok)return p;
 if(p.hpCost)r.player.hp-=p.hpCost;
 let c=r.combat,usedDice=ids.map(id=>c.dice.find(d=>d.id===id).value),enemyBefore=c.enemy.hp,actual={...p};for(let k of ['damage','block','heal','burn','backlash'])actual[k]=k==='backlash'?rollRepeated(r,backlashRange(r),p.backlashCount):roll(r,p.ranges[k]);if(!force&&!c.ribbonUsed&&['lower','low','lowPair'].includes(p.card.condition)&&has(r,'lowRibbon')){c.ribbonUsed=true;c.nextDraw=Math.min(12,c.nextDraw+1);}
 if(p.refund)c.indexRefundUsed=true;
 else c.dice=c.dice.filter(d=>!ids.includes(d.id));
 if(r.cardEdition==='dice-options-v1'){
  delete c.lastDiceBand;
  if(!force&&usedDice.length){
   if(usedDice.every(v=>v<=4))c.lastDiceBand='lowPair';
   if(usedDice.every(v=>v>=5))c.lastDiceBand='highPair';
  }
 }
 c.hand=c.hand.filter(x=>x.uid!==uid);(p.card.exhaust?c.exhaust:c.discard).push(p.instance);let dealt=hitEnemy(r,actual.damage,p.card.damage?p.element:null,ids.length);r.player.block+=actual.block;if(p.weave){c.weaveUsed=true;addLog(r,'직조의 매듭 · 방어 +2.');}if(p.card.guardDraw)c.guardDrawReady=true;if(p.card.prepareHigh&&!force)c.prepareHigh=true;r.player.hp+=actual.heal;c.enemy.burn+=actual.burn-(p.fuel||0);if(p.fuel)addLog(r,`화로별 · 기존 화상 ${p.fuel} 소모, 추가 피해 ${2*p.fuel}.`);if(p.thornsDamage)addLog(r,`가시수관 · 가시 피해 ${p.thornsDamage}.`);c.enemy.weak+=p.weak;c.tunes+=p.card.tune||0;applyPrismaticCast(r,p.prismatic);if(force)c.forced=true;c.instability=p.afterInstability;let reflected=dealt>0&&reflects(c)?roll(r,effectRange(c.enemy.ability.power)):0;let reflectedLoss=reflected?deal(r.player,reflected,true):0,backlashLoss=actual.backlash?deal(r.player,actual.backlash,true):0;if(X.economic(r)){c.nextDice=Math.min(12,c.nextDice+(p.card.nextDice||0));c.nextDraw=Math.min(12,c.nextDraw+(p.card.nextDraw||0));for(let i=0;i<(p.card.gainDice||0)&&(r.rerollSupply||c.dice.length+(c.observed?1:0)<6);i++)c.dice.push({id:++r.seq,value:1+Math.floor(random(r)*6),carried:false});}let drawn=drawCards(r,p.card.draw||0),traitLog=I.afterIdentityCast(r,p.element,p.card);if(traitLog)addLog(r,traitLog);addLog(r,`${p.card.name}${p.refund?' [저눈 반환]':''}${force?' [강행]':''} → ${[p.card.damage?`${ELEMENTS[p.element].name} 피해 ${actual.damage} (상성 ×${p.affinity}) · 방어 후 적 HP −${dealt}`:'',actual.block?`방어 +${actual.block}`:'',actual.burn?`화상 +${actual.burn}`:'',p.weak?`적 약화 +${p.weak}턴`:'',p.focusBonus?`남은 조율로 기본 피해 +${p.focusBonus}`:'',p.hpCost?`마나 역류 HP −${p.hpCost}`:'',actual.heal?`HP +${actual.heal}`:'',p.card.draw?`${X.economic(r)?drawn:p.card.draw}장 뽑음`:'',p.card.tune?`조율 +${p.card.tune}회`:'',p.card.gainDice?`주사위 +${p.card.gainDice} `:'',p.card.nextDice?`다음 주사위 +${p.card.nextDice}`:'',p.card.nextDraw?`다음 드로우 +${p.card.nextDraw}`:'',p.delta?`불안정 ${p.delta>0?'+':''}${p.delta}`:'',reflected?`반사 HP −${reflectedLoss} (굴림 ${reflected})`:'',actual.backlash?`반동 HP −${backlashLoss} (굴림 ${actual.backlash})`:''].filter(Boolean).join(' · ')}.`,{kind:'cast',card:p.instance.id,dice:usedDice,force,element:p.element,...(p.hpCost?{hpCost:p.hpCost}:{}),hpDamage:dealt,enemyBefore,enemyHp:c.enemy.hp,enemyMax:c.enemy.maxHp,block:actual.block,draw:drawn,heal:actual.heal,burn:actual.burn,weak:p.weak,playerHp:r.player.hp});settle(r);return ok({preview:actual,forecast:p,reflected});}
function intent(r,assumeCounter=false){if(!modern(r))return L.intent(r);let c=r.combat;if(!c)return null;let e=c.enemy,action=turnPattern(c),challenge=maneuver(c,r.player.block),checked=Boolean(challenge&&(assumeCounter||c.maneuverCountered||meetsManeuver(challenge))),a=checked?(action.scorchDraw&&(assumeCounter||c.maneuverCountered)&&!meetsManeuver(challenge)?{...action,scorchDraw:1,label:'폐기 명령 일부 차단'}:action.checked):action,ability=e.ability,trigger=c.turn%ability.period===0,enraged=e.hp<=e.maxHp/2&&(e.rank==='boss'||ability.kind==='frenzy'),enrageBonus=enraged?(ability.kind==='frenzy'?Math.max(e.rank==='boss'?3:0,ability.power):3):0,hits=a.hits||1,factor=elementMultiplier(e.element,playerAffinity(r))*(e.weak?.75:1),attack=mapRange(effectRange(a.attack||0,1,a.attack?enrageBonus:0),n=>Math.floor(n*factor)+(a.shatter?2*r.player.block:0)),block=effectRange(a.block||0),heal=effectRange(a.heal||0),burn=effectRange(a.burn||0),weak=a.weak||0,unstable=a.unstable||0;if(ability.kind==='regen'&&!a.pauseRegen)heal=sumRange(heal,effectRange(ability.power));if(ability.kind==='scorch'&&trigger)burn=sumRange(burn,effectRange(ability.power));if(ability.kind==='pressure'&&trigger)weak+=Math.min(2,ability.power);if(ability.kind==='volatile'&&trigger&&!a.calm)unstable+=ability.power;let burnKills=e.burn>=e.hp,backlashCount=!burnKills&&unstable?Math.floor((unstable+c.instability)/5):0,backlash=backlashCount?mapRange(backlashRange(r),n=>n*backlashCount):[0,0],direct=burnKills?[0,0]:mapRange(attack,n=>Math.max(0,n*hits-r.player.block)),hpDamage=mapRange(sumRange(direct,backlash),n=>Math.min(r.player.hp,n+r.player.burn));let baseHeal=heal,leech=ability.kind==='leech'&&!burnKills&&r.player.burn<r.player.hp&&direct[1]>0?effectRange(ability.power):[0,0];if(direct[0]===0)leech=[0,leech[1]];heal=mapRange(sumRange(baseHeal,leech),n=>Math.min(n,e.maxHp-Math.max(0,e.hp-e.burn)));let curseDamage=X.curseDamage(r);if(curseDamage)hpDamage=mapRange(hpDamage,n=>Math.min(r.player.hp,n+curseDamage));return {...a,tacticsText:actionTacticsText({...a,warding:action.warding},c),challenge,checked,countered:c.maneuverCountered===true,opening:action.opening,curseDamage,attack:mean(attack),block:mean(block),heal:mean(heal),burn:mean(burn),weak,unstable,hits,ranges:{attack,block,heal,baseHeal,leech,burn,backlash},enrageBonus,enraged,totalAttack:mean(attack)*hits,directDamage:mean(direct),directDamageRange:direct,backlash:mean(backlash),backlashCount,tickBurn:r.player.burn,hpDamage:mean(hpDamage),hpDamageRange:hpDamage,burnKills,affinity:elementMultiplier(e.element,playerAffinity(r))};}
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
 if(r.rerollSupply)return fail('손패는 턴 종료 시 최근 6장까지 남습니다.');
 if(!r.regionalLayout||!X.economic(r)||r.screen!=='combat')return fail('탐험 전투에서만 카드를 저장할 수 있습니다.');
 const c=r.combat;
 if(uid===null){delete c.retainedCard;return ok();}
 const card=c.hand.find(item=>item.uid===uid);
 if(!card||CARDS[card.id].curse)return fail('손패에서 저주가 아닌 카드 한 장을 고르세요.');
 c.retainedCard=uid;
 return ok();
}
function endTurn(r){if(!modern(r))return L.endTurn(r);if(r.screen!=='combat')return fail('현재 전투 중이 아닙니다.');let c=r.combat,e=c.enemy,p=intent(r);if(X.economic(r))c.supply=X.resourcePlan(r);const kept=c.hand.find(card=>card.uid===c.retainedCard);if(r.rerollSupply){if(c.supply.fromHand){
 const traded=c.hand.filter(card=>!CARDS[card.id].curse).slice(0,c.supply.fromHand);
 const ids=new Set(traded.map(card=>card.uid));c.hand=c.hand.filter(card=>!ids.has(card.uid));c.discard.push(...traded);
}c.discard.push(...c.hand.splice(0,Math.max(0,c.hand.length-6)));}else{c.discard.push(...c.hand.filter(card=>card!==kept));c.hand=[];}delete c.retainedCard;if(e.burn){let n=deal(e,e.burn,true);e.burn--;addLog(r,`적 화상 → HP −${n}.`);}if(r.player.burn){let n=deal(r.player,r.player.burn,true);r.player.burn--;addLog(r,`내 화상 → HP −${n}.`);}if(p.curseDamage){let n=deal(r.player,p.curseDamage,true);addLog(r,`잉크 오염 → HP −${n}.`);}settle(r);if(r.screen!=='combat')return ok();e.block=0;let actualAttacks=[],hurt=0;for(let i=0;i<p.hits;i++){let n=roll(r,p.ranges.attack);actualAttacks.push(n);hurt+=deal(r.player,n);}if(c.guardDrawReady){
 const blocked=actualAttacks.some(n=>n>0)&&hurt===0;
 delete c.guardDrawReady;
 if(blocked){c.supply.draw++;addLog(r,'철갑 결계 · 직접 공격 완전 방어, 다음 턴 주문 +1장.');}
}
e.block+=roll(r,p.ranges.block);let recovery=roll(r,p.ranges.baseHeal);if(e.ability.kind==='leech'&&hurt>0)recovery+=roll(r,effectRange(e.ability.power));let healed=Math.min(e.maxHp-e.hp,recovery);e.hp+=healed;if(p.purge&&e.burn){
 const cleared=Math.min(e.burn,p.purge);e.burn-=cleared;
 addLog(r,`${e.name} · 화상 ${cleared} 제거.`);
}if(r.player.weak)r.player.weak--;if(e.weak)e.weak--;r.player.weak+=p.weak;r.player.burn+=roll(r,p.ranges.burn);let backlash=0,backlashLoss=0;if(p.unstable){c.instability+=p.unstable;if(c.instability>=5){backlash=rollRepeated(r,backlashRange(r),Math.floor(c.instability/5));backlashLoss=deal(r.player,backlash,true);c.instability%=5;}}addLog(r,`${p.label} → ${[p.ranges.attack[1]?`공격 ${actualAttacks.join(' + ')} (${ELEMENTS[e.element].name} ×${p.affinity}) · 방어 후 HP −${hurt}`:'',e.block?`적 방어 +${e.block}`:'',healed?`적 회복 ${healed}`:'',p.weak?`내 약화 +${p.weak}턴`:'',p.ranges.burn[1]?`내 화상 총 ${r.player.burn}`:'',p.unstable?`불안정 +${p.unstable}`:'',backlash?`반동 HP −${backlashLoss} (굴림 ${backlash})`:''].filter(Boolean).join(' · ')}.`,{kind:'enemy',attacking:p.ranges.attack[1]>0,label:p.label,damage:hurt,block:e.block,heal:healed,playerHp:r.player.hp,enemyHp:e.hp,hits:p.hits});if(X.economic(r)&&!c.curseGiven&&['grimoire','librarian','dragon'].includes(c.key)&&c.turn%3===0&&r.player.hp>0){c.curseGiven=true;let id=c.key==='librarian'?'crackedseal':'inkblot',card={id,uid:++r.seq,up:false};r.deck.push({...card});c.discard.push(card);addLog(r,`금서 오염: ${CARDS[id].name}이 탐험 덱에 남았습니다. 상점에서 유료 처분할 수 있습니다.`);}if(has(r,'mossSeal')&&r.player.hp>0&&hurt===0&&actualAttacks.some(n=>n>0)){
 const heal=Math.min(r.player.maxHp-r.player.hp,Math.floor(r.player.block/20));
 if(heal){r.player.hp+=heal;addLog(r,`이끼 인장 · 체력 +${heal}.`);}
}if(has(r,'thornMirror')&&r.player.hp>0){const reflected=deal(e,Math.floor(r.player.block/4));if(reflected)addLog(r,`가시 거울 · 적 체력 −${reflected}.`);}
settle(r);if(r.screen==='combat'){if(p.releaseOverload){c.overloadTurn=c.turn+1;addLog(r,'봉인 재구축이 끊겨 장치가 폭주합니다. 다음 턴 중심축 노출.');}if(p.bellJoined)addLog(r,'경보를 들은 종 하나가 합류했습니다. 다음 울림 타격 +1.');if(kept)c.hand.push(kept);startTurn(r,false,p.scorchDraw??0);}else if(kept)c.discard.push(kept);return ok();}
function basicPreview(r,kind){if(!modern(r))return {damage:r.player.weak?2:3,block:3};let damage=kind==='attack'?directRange(r,3,'neutral'):[0,0],block=kind==='block'?effectRange(3,difficultyFor(r).block):[0,0],enemyHp=mapRange(damage,n=>Math.min(r.combat.enemy.hp,Math.max(0,n-r.combat.enemy.block))),thorns=reflects(r.combat)&&enemyHp[1]>0?effectRange(r.combat.enemy.ability.power):[0,0];if(enemyHp[0]===0)thorns=[0,thorns[1]];return {damage:mean(damage),block:mean(block),ranges:{damage,block,thorns},enemyHpDamageRange:enemyHp};}
function basic(r,id,kind){if(!modern(r))return L.basic(r,id,kind);if(r.screen!=='combat')return fail('전투 중이 아닙니다.');let c=r.combat;if(!c.dice.some(d=>d.id===id))return fail('미사용 주사위 1개를 선택하세요.');if(!['attack','block'].includes(kind))return fail('기본 행동을 선택하세요.');let usedDie=c.dice.find(d=>d.id===id).value,enemyBefore=c.enemy.hp,p=basicPreview(r,kind),n=roll(r,p.ranges[kind==='attack'?'damage':'block']);c.dice=c.dice.filter(d=>d.id!==id);if(kind==='attack'){let dealt=hitEnemy(r,n,'neutral'),reflected=dealt&&reflects(c)?roll(r,effectRange(c.enemy.ability.power)):0;let reflectedLoss=reflected?deal(r.player,reflected,true):0;addLog(r,`기본 마력탄 · 무속성 피해 ${n} → 적 HP −${dealt}${reflected?` · 반사 HP −${reflectedLoss} (굴림 ${reflected})`:''}.`,{kind:'basic',dice:[usedDie],hpDamage:dealt,enemyBefore,enemyHp:c.enemy.hp,enemyMax:c.enemy.maxHp,element:'neutral',playerHp:r.player.hp});}else{r.player.block+=n;addLog(r,`기본 방어 · 방어 +${n}.`,{kind:'guard',dice:[usedDie],block:n,playerHp:r.player.hp});}settle(r);return ok();}
function chooseFirstRelic(r,id){
 if(!firstRelicPending(r)||!FIRST_RELICS.includes(id))return fail('첫 승리 보상에서 유물 한 개를 선택하세요.');
 r.relics.push(id);
 r.screen='map';
 return {ok:true};
}
function resolveRelic(r,choice,id){
 const offers=relicOffers(r);
 if(r.screen!=='reward'||!offers.length)return fail('선택할 유물이 없습니다.');
 const selected=id??offers[0];
 if(!offers.includes(selected))return fail('제시된 유물을 고르세요.');
 const result=equipRelic(r,selected,choice);
 if(!result.ok)return result;
 if(choice!=='skip'&&selected==='zLinelight1'&&!r.deck.some(h=>h.id==='prismRay')&&!r.rewards.includes('prismRay')){
  const common=r.rewards.findIndex(key=>!CARDS[key].hero);
  if(common>=0)r.rewards[common]='prismRay';
 }
 delete r.offeredRelic;
 delete r.relicChoices;
 return ok();
}
function previousRelic(r,selected){
 return r.relics.find(key=>nextGrowth(r,key)===selected||(r.prismaticGrowth&&P.isRelic(key)&&P.next(r)?.id===selected));
}
function equipRelic(r,selected,choice){
 if(!tierAllowed(r,selected,expeditionFloor(r)))return fail('더 깊은 구역에서 얻을 수 있는 유물입니다.');
 const previous=previousRelic(r,selected);
 if(choice==='equip'&&previous)r.relics[r.relics.indexOf(previous)]=selected;
 else if(choice==='equip'&&r.relics.length<3)r.relics.push(selected);
 else if(!previous&&r.relics.length===3&&r.relics.includes(choice))r.relics[r.relics.indexOf(choice)]=selected;
 else if(choice!=='skip')return fail('교체할 유물을 고르세요.');
 if(r.combat&&P.stage(r)<2)delete r.combat.prismaticTriggered;
 return ok();
}
function buyShopRelic(r,choice){
 const offer=r.shop?.relic;
 if(r.screen!=='shop'||r.shop?.node!==r.node||!offer||offer.bought||r.relics.includes(offer.id))return fail('구매할 유물이 없습니다.');
 const tier=X.shopTiers(r).find(t=>t.ids.includes(offer.id));
 if(!tier||r.gold<tier.price||choice==='skip')return fail('유물을 구매할 수 없습니다.');
 const result=equipRelic(r,offer.id,choice);
 if(!result.ok)return result;
 r.gold-=tier.price;offer.bought=true;
 return ok();
}
function takeReward(r,id){
 if(relicOffers(r).length)return fail('먼저 유물을 선택하세요.');
 if(firstRelicPending(r))return fail('첫 승리 보상으로 유물을 선택하세요.');
 const followup=r.followupReward;
 const result=L.takeReward(r,id);
 const visit=r.history.at(-1);
 if(result.ok&&id&&visit?.arrival&&!r.combat?.scout)visit.arrival.cards.push(id);
 if(result.ok&&r.combat?.scout){
  const {key,variant,rng,rewardRng}=r.combat.scout;
  r.rng=rng;r.rewardRng=rewardRng;
  r.encounters.push(key);
  startCombat(r,key,visit.type,{floor:expeditionFloor(r),variant});
  return result;
 }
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
function freeRefine(r,uid){
 const visit=r.history.at(-1);
 if(r.screen!=='rest'||!r.firstVictoryRelic||!visit?.freeRefine)return fail('현재 무료 정제 기회가 없습니다.');
 const index=r.deck.findIndex(c=>c.uid===uid);
 if(index<0||r.deck.length<=5)return fail('정제할 카드를 고르세요. 최소 5장을 남겨야 합니다.');
 r.deck.splice(index,1);
 delete visit.freeRefine;
 return {ok:true};
}
function rest(r,kind,uid){if(kind==='upgrade'&&r.screen==='rest'&&!canUpgrade(r,r.deck.find(c=>c.uid===uid)))return fail('강화할 수 있는 미강화 주문을 선택하세요.');if(!modern(r))return L.rest(r,kind,uid);if(r.screen!=='rest')return fail('안전 구역이 아닙니다.');if(kind==='heal'){let heal=roll(r,recoveryRange(r,22));r.player.hp=Math.min(r.player.maxHp,r.player.hp+heal);r.screen='map';return ok({heal});}return L.rest(r,kind,uid);}
function eventOptions(r){
 const ev=(journey(r)?EXPEDITION_EVENTS:EVENTS)[r.event];
 if(!ev)return [];
 if(!r.signatureDraft||r.event!==2||descentEvent(r))return ev.options;
 const own=rewardPool(r).filter(id=>CARDS[id].hero===r.heroId);
 const card=own[r.rewardRng%own.length];
 return [...ev.options,{label:'전용 주문을 배운다',cost:5,card,risk:1}];
}
function chooseEvent(r,i){if(!modern(r))return L.chooseEvent(r,i);if(r.screen!=='event')return fail('이벤트 화면이 아닙니다.');let o=eventOptions(r)[i];if(!o)return fail('선택지를 확인하세요.');if(relicOnlyOption(o,descentEvent(r)))return fail('유물 보상이 비활성화되어 있습니다.');if(o.cost&&r.player.hp<=o.cost)return fail(`HP ${o.cost+1} 이상이 필요합니다. 안전한 선택지를 이용하세요.`);if(descentEvent(r))r.descentRoute=DESCENT_ROUTES[i].id;let heal=roll(r,recoveryRange(r,o.heal||0));if(journey(r))r.risk=routeRisk(r.risk,o.risk||0);r.player.hp=Math.min(r.player.maxHp,r.player.hp-(o.cost||0)+heal);if(o.card)r.deck.push({id:o.card,uid:++r.seq,up:false});r.eventResult=ADO_RELICS_ACTIVE&&o.relic?grantRelic(r,o.relic):`${o.label}${o.card?' · '+CARDS[o.card].name:''}${o.heal?` · 실제 회복 최대 ${heal}`:''}${journey(r)?` · 경로 위험 ${r.risk}/6`:''}`;r.screen='eventResult';return ok();}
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
function earlyArchiveStudy(r,n){return r.regionalLayout&&r.monsterTactics===MONSTER_TACTICS&&r.difficulty==='standard'&&n?.id==='region-1-0'&&n.region==='archive'&&n.regionEntry;}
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
function upcomingFixedEnemies(r,room){
 const fixed=new Set();
 let next=new Set(room.next);
 for(const row of r.graph.rows.slice(room.floor)){
  if(!next.size)break;
  const later=new Set();
  for(const n of row){
   if(!next.has(n.id))continue;
   if(n.enemy)fixed.add(n.enemy);
   else if(!['battle','elite','midboss','boss'].includes(n.type))
    for(const id of n.next)later.add(id);
  }
  next=later;
 }
 return fixed;
}
function scoutEnemy(r,room,previous=r.encounters.at(-1)){
 if(r.graph.version!==7||!room.regionEntry||room.floor!==9)return null;
 const local=['0.23.5','0.23.6','0.23.7','0.23.8','0.23.9'].includes(r.version)&&REGION_WILDLIFE[room.region];
 const pool=local?local.local.filter(id=>id!==previous):REGIONAL_ENCOUNTERS[room.biome]?.battle??[];
 return pool.length?__module2.bestiaryPick(r.seed+room.lane+701,pool):null;
}
function enterRoute(r,id,scout=false){
 if(r.openingPicks!==undefined)return fail('출발 준비를 마쳐 주세요.');
 if(!journey(r)||r.screen!=='map')return fail('경로 화면에서 연결된 구역을 선택하세요.');
 let n=routeChoices(r).find(n=>n.id===id);if(!n)return fail('현재 위치에서 연결된 다음 구역만 방문할 수 있습니다.');
 const specimen=scoutEnemy(r,n);
 if(scout&&!specimen)return fail('첫 관문 뒤에만 추가 전투를 선택할 수 있습니다.');
 if(['0.23.7','0.23.8','0.23.9'].includes(r.version))X.applyVisitEncounter(r.graph.rows,r.seed,[...r.history,{route:id}],X.rareMapMode(r.version));
 let type=n.type,odds=riskOdds(r.risk);if(type==='battle'&&!n.enemy&&routeRandom(r)*100<odds.eliteBonus)type='elite';
 r.node=n.floor-1;r.route=n.id;r.biome=n.biome;const visit={node:r.node,type,biome:n.biome,route:n.id};
 if(descentCampaign(r))visit.arrival={hp:r.player.hp,risk:r.risk,gold:r.gold,cards:[]};
 r.history.push(visit);
 if(r.graph.version===7&&n.regionEntry)r.graph=X.regionalMap(r.seed,r.difficulty,r.encounterRules,r.bestiaryLayout,r.monsterTactics,r.history,X.rareMapMode(r.version));
 if(type==='event'){r.event=n.event;r.screen='event';A.routeArchive(r);return ok();}
 if(type==='shop'){r.screen='shop';X.openShop(r);return ok();}if(type==='rest'){
  if(r.firstVictoryRelic&&r.history.find(h=>h.type==='rest')===visit&&X.rewardRandom(r)<0.5)visit.freeRefine=true;
  r.risk=routeRisk(r.risk,1);r.screen='rest';A.routeArchive(r);return ok();}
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
  const source=regional.length?regional:all;
  const wildlife=['0.23.5','0.23.6','0.23.7','0.23.8','0.23.9'].includes(r.version)&&type==='battle'&&REGION_WILDLIFE[n.region];
  let pool=wildlife?[...wildlife.local,...wildlife.shared].filter(id=>all.includes(id)):source;
  if(['0.23.5','0.23.6','0.23.7','0.23.8','0.23.9'].includes(r.version)){
   const excluded=upcomingFixedEnemies(r,n);
   excluded.add(r.encounters.at(-1));
   excluded.add(specimen);
   pool=pool.filter(id=>!excluded.has(id));
  }else if(specimen)pool=pool.filter(enemy=>enemy!==specimen);
  const fresh=district?pool.filter(enemy=>!r.encounters.slice(-2).includes(enemy)):pool;
  const available=fresh.length?fresh:pool;
  const unseen=varied?available.filter(enemy=>!r.encounters.includes(enemy)):[];
  // Keep an ordinary encounter from using a specimen already assigned to a later room.
  const reserved=varied?new Set(r.graph.rows.slice(r.node+1).flatMap(row=>row.map(room=>room.enemy).filter(Boolean))):null;
  const unreserved=reserved?unseen.filter(enemy=>!reserved.has(enemy)):[];
  const candidates=unreserved.length?unreserved:unseen.length?unseen:available;
  const preferred=1+floor/6+(r.difficulty==='deep'?.7:r.difficulty==='forbidden'?1.3:0)+r.risk*.12;
  key=weighted(r,candidates.map(id=>({
   id,weight:(wildlife?(wildlife.local.includes(id)?3:1):MONSTERS[id].biomes.includes(n.biome)?4:1)*(r.encounters.includes(id)?.45:1)/(1+Math.abs(monsterRule(id).level-preferred))
  })));
  studyKey=earlyStudyEnemy(r,n,type,floor,key,candidates);
  practicePool=candidates;
 }
 let variant=n.variant??pickVariant(r);if(['midboss','boss'].includes(type)&&routeRandom(r)*100<odds.bossBonus)variant='charged';
 if(variant==='gentle'&&studyKey)key=studyKey;
 if(practicePool)key=earlyPracticeEnemy(r,n,type,floor,key,variant,practicePool);
 if(scout){
  const checkpoint={key,variant,rng:r.rng,rewardRng:r.rewardRng};
  const learned=r.history.at(-2)?.arrival?.cards.at(-1);
  const openingUid=learned?[...r.deck].reverse().find(card=>card.id===learned)?.uid:null;
  r.encounters.push(specimen);
  startCombat(r,specimen,'battle',{floor,variant:'regular',openingUid});
  r.combat.scout=checkpoint;
  addLog(r,'추가 전투 · 승리하면 공용 주문 한 장을 선택합니다.');
  return ok();
 }
 r.encounters.push(key);startCombat(r,key,type,{floor,variant});
 const terrain=!n.hint&&X.TERRAIN_ROUTES[n.id.split(':')[0]];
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
function convertDie(r,id){if(r.fixedSupply)return fail('이 탐험에서는 주사위를 카드로 교환하지 않습니다.');if(!X.economic(r)||r.screen!=='combat')return fail('새 자원 규칙의 전투에서만 변환할 수 있습니다.');let c=r.combat,d=c.dice.find(d=>d.id===id);if(c.converted)return fail('주사위→카드 변환은 턴당1회입니다.');if(!d)return fail('변환할 주사위1개를 선택하세요.');if(c.hand.length>=X.resourceBase(r).handCap)return fail('손패가 가득 찼습니다. 먼저 카드를 사용하세요.');if(!c.draw.length&&!c.discard.length)return fail('뽑을 카드가 없습니다.');c.dice=c.dice.filter(x=>x.id!==id);c.converted=true;
 if(r.directDraw===1){
  const drawn=drawCards(r,1);
  addLog(r,`주사위 1개 사용 → 카드 ${drawn}장 뽑기 · 턴당 1회.`);
  return ok({drawn});
 }
 let n=1+Math.floor(random(r)*6),drawn=drawCards(r,n>=4||(d.value<=2&&has(r,'indexTab'))?2:1);addLog(r,`주사위 변환 · 새 눈 ${n} → 카드 ${drawn}장. 턴당1회.`);return ok({face:n,drawn});}

const enableEconomy=X.enableEconomy;
const resourceBase=X.resourceBase;

const buyCrystal=A.buyCrystal;

return {canUpgrade,upgradedSpell,traitFor,traitProgress,fail,modern,legacyRun,newRun,random,shuffle,routeRandom,roll,mean,elementMultiplier,playerAffinity,has,addLog,grantRelic,encounterPool,pickVariant,enterNode,startCombat,drawCards,startTurn,meets,combinations,tune,observe,undoObserve,effectText,forceHpCost,forceInstability,backlashRange,preview,cast,intent,counterManeuver,retainCard,endTurn,basicPreview,basic,previousRelic,resolveRelic,chooseFirstRelic,takeReward,recoveryRange,rest,freeRefine,eventOptions,chooseEvent,available,enableJourney,enterRoute,scoutEnemy,earlyArchiveStudy,archivePractice,matchingDice,matchesSelection,economic,resourcePlan,openShop,buyShopRelic,buyCard,buyFinalKit,buyHeal,removeCard,removalPrice,leaveShop,convertDie,enableEconomy,resourceBase,buyCrystal};
})();
