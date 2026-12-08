const __module19=(()=>{
const {identified}=__module6;
const B=__module11;
const A=__module15;
const {RECORDS,UPGRADES}=__module4;
const X=__module13;
const {ALL_CARDS,CARDS:BASE_CARDS}=ADO_CARDS;
const RELICS=ADO_RELICS;
const {DRAFT_CARD_POOL,availableCard,splitCardPool}=__module7;
const {STORY_RECORDS}=__module5;
const {hasStoryRecords}=__module14;
const {BESTIARY_LAYOUT,NEW_MONSTERS,maneuver,turnPattern}=__module2;
const {EXPANSION_MONSTERS,MONSTER_TACTICS,tracksStrikes}=__module1;
const {MONSTERS,EXPEDITION_EVENTS,journey,makeMap,stageCount,expeditionFloor,descentCampaign,DESCENT_CAMPAIGN,DESCENT_EVENT_FLOOR,DESCENT_BATTLE_FLOOR,DESCENT_ROUTES}=__module3;
const {ENEMIES,BIOMES,EVENTS}=__module0;
const {newRun,modern,enableJourney}=__module17;
const {DIFFICULTIES,VARIANTS,ELEMENTS,enemyTemplate,effectRange}=__module8;
const CARDS=ALL_CARDS;
const HEROES=ADO_HEROES;
const PROFILE_KEY='arkenia-profile-v2';
function emptyProfile(){return {format:'arkenia-profile',schema:2,hero:null,run:null,codex:{seen:[],slain:[]},tutorialSeen:false,archive:A.emptyArchive()};}
function heroRun(id,seed,difficulty='standard'){if(!HEROES[id])throw new Error('존재하지 않는 방문자입니다.');let r=newRun(seed,difficulty);r.heroId=id;r.deck=HEROES[id].deck.map((card,i)=>({id:card,uid:i+1,up:false}));return r;}
function trackDiscovery(profile,run){let key=run?.combat?.key;if(!MONSTERS[key])return;if(!profile.codex.seen.includes(key))profile.codex.seen.push(key);if(run.combat.enemy.hp<=0&&!profile.codex.slain.includes(key))profile.codex.slain.push(key);}
function profileAssert(value,message){if(!value)throw new Error(message||'저장 파일의 구성이 올바르지 않습니다.');}
function safeTree(value,depth=0,isRun=false){profileAssert(depth<14);if(typeof value==='string')profileAssert(value.length<4000&&!/[<>]/.test(value));else if(typeof value==='number')profileAssert(Number.isFinite(value)&&Math.abs(value)<=1e12);else if(Array.isArray(value)){profileAssert(value.length<=1000);for(let item of value)safeTree(item,depth+1);}else if(value&&typeof value==='object'){profileAssert(Object.getPrototypeOf(value)===Object.prototype);profileAssert(Object.keys(value).length<(isRun?96:80));for(let [key,item]of Object.entries(value)){profileAssert(!['__proto__','constructor','prototype'].includes(key));safeTree(item,depth+1,depth===0&&key==='run');}}else profileAssert(value===null||typeof value==='boolean');}
function integer(value,min=0,max=1000000){return Number.isInteger(value)&&value>=min&&value<=max;}
function stats(entity){profileAssert(entity&&['hp','maxHp','block','burn','weak'].every(k=>integer(entity[k]))&&entity.maxHp>0&&entity.hp<=entity.maxHp);}
function cards(list){profileAssert(Array.isArray(list));for(let c of list)profileAssert(c&&Object.hasOwn(CARDS,c.id)&&integer(c.uid,1)&&typeof c.up==='boolean');profileAssert(new Set(list.map(c=>c.uid)).size===list.length);}
function validateProfile(input){let p=typeof input==='string'?JSON.parse(input):JSON.parse(JSON.stringify(input));safeTree(p);if(p.archive===undefined)p.archive=A.emptyArchive();if(p.run?.balance!==undefined)profileAssert(B.balanced(p.run)&&A.archived(p.run));validateArchive(p);profileAssert(p.format==='arkenia-profile'&&[1,2].includes(p.schema),'지원하지 않는 저장 형식입니다.');profileAssert(p.hero===null||Object.hasOwn(HEROES,p.hero));profileAssert(typeof p.tutorialSeen==='boolean');profileAssert(p.codex&&Array.isArray(p.codex.seen)&&Array.isArray(p.codex.slain));for(let ids of [p.codex.seen,p.codex.slain])profileAssert(ids.every(id=>Object.hasOwn(MONSTERS,id))&&new Set(ids).size===ids.length);profileAssert(p.codex.slain.every(id=>p.codex.seen.includes(id)));
 if(p.run){let r=p.run;if(r.monsterTactics!==undefined)profileAssert(r.monsterTactics===MONSTER_TACTICS&&r.bestiaryLayout===BESTIARY_LAYOUT);if(r.regionalLayout!==undefined)profileAssert(r.regionalLayout===true&&r.terrainSupply===true&&descentCampaign(r));if(r.terrainSupply!==undefined)profileAssert(r.terrainSupply===true&&r.expandedTerrain===true);if(r.expandedTerrain!==undefined)profileAssert(r.expandedTerrain===true&&r.extendedTerrain===true);if(r.extendedTerrain!==undefined)profileAssert(r.extendedTerrain===true&&descentCampaign(r));if(r.archiveDistrict!==undefined)profileAssert(r.archiveDistrict===true&&r.workshopDistrict===true);if(r.workshopDistrict!==undefined)profileAssert(r.workshopDistrict===true&&['deep','forbidden'].includes(r.difficulty)&&descentCampaign(r)&&r.finalApproach===X.FINAL_APPROACH);if(r.finalShopKits!==undefined)profileAssert(r.finalShopKits===true&&['deep','forbidden'].includes(r.difficulty)&&r.finalApproach===X.FINAL_APPROACH&&descentCampaign(r));if(r.goldEliteSupply!==undefined)profileAssert(r.goldEliteSupply===true&&r.difficulty==='forbidden'&&r.finalApproach===X.FINAL_APPROACH&&descentCampaign(r));if(r.finalApproach!==undefined)profileAssert(descentCampaign(r)&&['deep','forbidden'].includes(r.difficulty)&&r.finalApproach===X.FINAL_APPROACH);if(r.bossRhythm!==undefined)profileAssert(descentCampaign(r)&&r.bossRhythm===B.BLOOM_WINDOW);if(r.campaign!==undefined)profileAssert(descentCampaign(r)&&journey(r)&&X.economic(r)&&r.cardPool===DRAFT_CARD_POOL);if(r.identity!==undefined)profileAssert(identified(r)&&B.balanced(r)&&X.economic(r));if(p.schema===1){r.rules='legacy';r.difficulty='standard';}profileAssert(['legacy','range-v1'].includes(r.rules)&&Object.hasOwn(DIFFICULTIES,r.difficulty));if(modern(r))profileAssert(integer(r.mapRng,0,4294967295)&&integer(r.rewardRng,0,4294967295));profileAssert(p.hero&&r.heroId===p.hero,'방문자와 탐험의 정보가 일치하지 않습니다.');profileAssert(['map','combat','reward','event','eventResult','rest','shop','won','lost'].includes(r.screen));profileAssert(integer(r.seed,0,4294967295)&&integer(r.rng,0,4294967295)&&integer(r.seq,100));profileAssert(integer(r.node,-1,stageCount(r)-1)&&Object.hasOwn(BIOMES,r.biome)&&integer(r.kills));stats(r.player);cards(r.deck);profileAssert(Array.isArray(r.relics)&&r.relics.every(id=>Object.hasOwn(RELICS,id))&&Array.isArray(r.encounters)&&r.encounters.every(id=>MONSTERS[id]));profileAssert(Array.isArray(r.history)&&r.history.every(h=>integer(h.node,0,stageCount(r)-1)&&BIOMES[h.biome]&&['battle','elite','midboss','boss','rest','event','shop'].includes(h.type)));profileAssert(Array.isArray(r.rewards)&&r.rewards.every(id=>CARDS[id]));profileAssert(r.event===null||integer(r.event,0,(journey(r)?EXPEDITION_EVENTS:EVENTS).length-1));if(['event','eventResult'].includes(r.screen))profileAssert(r.event!==null);
 if(r.combat){let c=r.combat;if(identified(r)){profileAssert(Array.isArray(c.heroElements)&&c.heroElements.length<=Object.keys(ELEMENTS).length&&new Set(c.heroElements).size===c.heroElements.length&&c.heroElements.every(k=>Object.hasOwn(ELEMENTS,k)));profileAssert(typeof c.heroTriggered==='boolean');if(c.identitySettled!==undefined)profileAssert(typeof c.identitySettled==='boolean');}validateJournal(c);profileAssert(MONSTERS[c.key]&&['battle','elite','midboss','boss'].includes(c.type)&&integer(c.turn,1));stats(c.enemy);profileAssert(integer(c.tunes)&&integer(c.instability)&&typeof c.forced==='boolean');for(let k of ['draw','hand','discard','exhaust'])cards(c[k]);let pileIds=['draw','hand','discard','exhaust'].flatMap(k=>c[k].map(x=>x.uid));profileAssert(new Set(pileIds).size===pileIds.length);profileAssert(Array.isArray(c.dice)&&(r.rerollSupply||c.dice.length<=(X.economic(r)?6:4)));for(let d of [...c.dice,...(c.observed?[c.observed]:[])])profileAssert(integer(d.id,1)&&integer(d.value,1,6)&&typeof d.carried==='boolean');profileAssert(new Set([...c.dice,...(c.observed?[c.observed]:[])].map(d=>d.id)).size===c.dice.length+(c.observed?1:0));profileAssert(Array.isArray(c.log)&&c.log.every(s=>typeof s==='string'));let enemy;if(modern(r)){profileAssert(c.instability<5);profileAssert(c.scaling&&integer(c.scaling.floor,1,24)&&Object.hasOwn(VARIANTS,c.scaling.variant));enemy=B.enemyFor(r,c.key,c.scaling.floor,c.scaling.variant);profileAssert(c.enemy.maxHp===enemy.maxHp);if(c.maneuverCountered!==undefined)profileAssert(r.bestiaryLayout===BESTIARY_LAYOUT&&c.maneuverCountered===true&&maneuver({...c,enemy},r.player.block));if(NEW_MONSTERS[c.key]||EXPANSION_MONSTERS[c.key])profileAssert(r.bestiaryLayout===BESTIARY_LAYOUT&&enemy.rank===(c.type==='battle'?'normal':c.type));if(EXPANSION_MONSTERS[c.key])profileAssert(r.monsterTactics===MONSTER_TACTICS);
 if(r.monsterTactics===MONSTER_TACTICS&&tracksStrikes(enemy)){
  const t=c.tactics;
  profileAssert(t&&integer(t.strikes,0,3)&&(t.strikes?Object.hasOwn(ELEMENTS,t.lastElement):t.lastElement===null));
 }else profileAssert(c.tactics===undefined);
 if(enemy.pattern.some(action=>action.interrupt!==undefined)){profileAssert(integer(c.interruptDamage,0,c.enemy.maxHp));if(turnPattern({...c,enemy}).interrupt===undefined)profileAssert(c.interruptDamage===0);}else profileAssert(c.interruptDamage===undefined);let armor=c.enemy.armor;profileAssert(integer(armor)&&armor<=(enemy.ability.kind==='armor'?effectRange(enemy.ability.power)[1]:0));enemy.armor=armor;}else enemy=structuredClone(ENEMIES[c.key]);c.enemy={...enemy,hp:c.enemy.hp,maxHp:c.enemy.maxHp,block:c.enemy.block,burn:c.enemy.burn,weak:c.enemy.weak};}
 if(r.combat?.turnRetainedBlock!==undefined)profileAssert(r.signatureRoles===true&&r.heroId==='envoy'&&integer(r.combat.turnRetainedBlock,0,8));
 if(r.combat?.prepareHigh!==undefined)profileAssert(r.signatureRoles===true&&r.heroId==='cartographer'&&r.combat.prepareHigh===true);
 if(r.guardDraw!==undefined)profileAssert(r.guardDraw===true&&r.natureSpells===true);
 if(r.combat?.guardDrawReady!==undefined)profileAssert(r.guardDraw===true&&r.combat.guardDrawReady===true);
 if(r.rerollSupply!==undefined)profileAssert(r.rerollSupply===true&&r.fixedSupply===true);
 if(r.fixedSupply!==undefined)profileAssert(r.fixedSupply===true&&r.directDraw===undefined&&r.cardEdition==='dice-options-v1');
 if(r.directDraw!==undefined)profileAssert(r.directDraw===1&&r.cardEdition==='dice-options-v1');
 if(r.cardEdition!==undefined)profileAssert(r.cardEdition==='dice-options-v1'&&ADO_PRISMATIC.enabled(r));
 if(r.combat?.lastDiceBand!==undefined)profileAssert(r.cardEdition==='dice-options-v1'&&['lowPair','highPair'].includes(r.combat.lastDiceBand));
 if(r.combat?.indexRefundUsed!==undefined)profileAssert(r.cardEdition==='dice-options-v1'&&r.combat.indexRefundUsed===true);
 if(r.relicEdition!==undefined)profileAssert(ADO_PRISMATIC.enabled(r)&&r.regionalLayout===true&&r.monsterTactics===MONSTER_TACTICS&&r.cardPool===DRAFT_CARD_POOL);
 if(r.standaloneTiers!==undefined)profileAssert([true,2].includes(r.standaloneTiers)&&r.expandedGrowth===true);
 if(r.expandedGrowth!==undefined)profileAssert(r.expandedGrowth===true&&r.prismaticGrowth===true);
 if(r.expandedGrowth)for(const line of Object.values(RELIC_LINES))profileAssert(line.filter(id=>r.relics.includes(id)).length<=1);
 if(!r.expandedGrowth)profileAssert(!r.relics.some(id=>['fernThorn','kilnStar','keptPearl','keptJoker'].includes(id)));
 if(r.prismaticGrowth!==undefined)profileAssert(r.prismaticGrowth===true&&r.relicRoster===true&&ADO_PRISMATIC.enabled(r));
 const prismaticRelics=r.relics.filter(ADO_PRISMATIC.isRelic);
 profileAssert(prismaticRelics.length<=(ADO_PRISMATIC.enabled(r)?1:0));
 if(r.combat?.prismaticTriggered!==undefined)profileAssert(ADO_PRISMATIC.enabled(r)&&ADO_PRISMATIC.stage(r)>=2&&r.combat.prismaticTriggered===true);
 if(r.cardPool!==undefined)profileAssert(splitCardPool(r)&&r.identity==='identity-v2');
 if(r.signatureDraft!==undefined)profileAssert(r.signatureDraft===true&&r.heroLinks===true);
 if(r.specialRelics!==undefined)profileAssert(r.specialRelics===true&&r.firstVictoryRelic===true);
 if(r.forceHpCost!==undefined)profileAssert(r.forceHpCost===1&&r.forceInstability===3);
 if(r.forceInstability!==undefined)profileAssert(r.forceInstability===3&&r.monsterPhases===true);
 if(r.observatoryOverload!==undefined)profileAssert(r.observatoryOverload===true&&r.monsterPhases===true);
 if(r.combat?.overloadTurn!==undefined)profileAssert(r.observatoryOverload&&r.combat.key==='boss'&&integer(r.combat.overloadTurn,4,r.combat.turn)&&(r.combat.overloadTurn-4)%4===0);
 if(r.gatheringBells!==undefined)profileAssert(r.gatheringBells===true&&r.monsterPhases===true);
 if(r.furnaceBurnRevision!==undefined)profileAssert(r.furnaceBurnRevision===1&&r.monsterPhases===true);
 if(r.monsterPhases!==undefined)profileAssert(r.monsterPhases===true&&r.relicRoster===true);
 if(r.combat?.coreOpenedTurn!==undefined)profileAssert(r.monsterPhases&&r.combat.key==='furnaceheart'&&r.combat.type==='midboss'&&integer(r.combat.coreOpenedTurn,2,r.combat.turn));
 if(r.relicRoster!==undefined)profileAssert(r.relicRoster===true&&r.specialRelics===true);
 if(r.relicChoices!==undefined)profileAssert(r.relicRoster&&r.screen==='reward'&&Array.isArray(r.relicChoices)&&r.relicChoices.length===(r.combat?.type==='midboss'?3:1)&&new Set(r.relicChoices).size===r.relicChoices.length&&r.relicChoices.every(id=>tierAllowed(r,id,expeditionFloor(r))&&!r.relics.includes(id)&&(EXPANDED_RELICS.includes(id)||(r.prismaticGrowth&&id===ADO_PRISMATIC.eligible(r,expeditionFloor(r)))||r.relics.some(base=>nextGrowth(r,base)===id))));
 if(r.offeredRelic!==undefined)profileAssert(r.specialRelics&&r.screen==='reward'&&SPECIAL_RELICS.includes(r.offeredRelic)&&!r.relics.includes(r.offeredRelic));
 if(r.firstVictoryRelic!==undefined)profileAssert(r.firstVictoryRelic===true&&r.signatureDraft===true&&r.relics.length<=(r.specialRelics?3:1)&&new Set(r.relics).size===r.relics.length&&r.relics.every(id=>FIRST_RELICS.includes(id)||(r.specialRelics&&SPECIAL_RELICS.includes(id))||((r.prismaticGrowth&&ADO_PRISMATIC.isRelic(id))||r.relicRoster&&(EXPANDED_RELICS.includes(id)||Object.values(GROWTH_RELICS).includes(id)))));
 if(r.openingPicks!==undefined){
  profileAssert(!r.firstVictoryRelic);
  profileAssert(r.signatureDraft&&r.node===-1&&r.screen==='map'&&integer(r.openingPicks,0,2));
  const picked=r.deck.slice(10);
  profileAssert(r.deck.length===12-r.openingPicks&&OPENING_BASE.every((id,i)=>r.deck[i].id===id)&&picked.every(c=>CARDS[c.id].hero===r.heroId)&&new Set(picked.map(c=>c.id)).size===picked.length);
 }
 if(r.followupReward!==undefined)profileAssert(r.cardPool===DRAFT_CARD_POOL&&r.screen==='reward'&&['pending','active'].includes(r.followupReward));
 let permitted=id=>availableCard(r,id);profileAssert([...r.deck,...(r.combat?['draw','hand','discard','exhaust'].flatMap(k=>r.combat[k]):[])].every(c=>permitted(c.id))&&r.rewards.every(permitted),'이 방문자가 사용할 수 없는 전용 공식입니다.');if(r.shop)profileAssert(r.shop.stock.every(c=>permitted(c.id)),'다른 방문자의 전용 상품입니다.');
 let identities=[...r.deck.map(c=>c.uid),...(r.combat?['draw','hand','discard','exhaust'].flatMap(k=>r.combat[k].map(c=>c.uid)):[]),...(r.combat?.dice||[]).map(d=>d.id),...(r.combat?.observed?[r.combat.observed.id]:[])];profileAssert(identities.every(id=>id<=r.seq),'저장된 카드·주사위의 일련번호가 올바르지 않습니다.');
 if(!X.economic(r))profileAssert(r.screen!=='shop'&&!r.history.some(h=>h.type==='shop'));if(!X.economic(r))profileAssert([...r.deck,...(r.combat?['draw','hand','discard','exhaust'].flatMap(k=>r.combat[k]):[])].every(c=>BASE_CARDS[c.id])&&r.rewards.every(id=>BASE_CARDS[id]));if(r.economy!==undefined)validateEconomy(r);if(r.journey!==undefined){profileAssert(journey(r)&&modern(r));validateJourney(r);}if(['combat','reward','won','lost'].includes(r.screen))profileAssert(r.combat);if(r.screen==='reward')profileAssert(r.rewards.length===(firstRelicPending(r)?0:r.signatureDraft&&r.combat.type==='battle'?3:r.frontierSpells?5:X.economic(r)?4:3));}
 return {format:p.format,schema:2,hero:p.hero,run:p.run||null,codex:p.codex,tutorialSeen:p.tutorialSeen,archive:p.archive};}
function createProfileStore(storage){let data=emptyProfile(),status='저장 준비 중',loaded=false;try{let raw=storage.getItem(PROFILE_KEY)||storage.getItem('arkenia-profile-v1');if(raw){data=validateProfile(raw);loaded=true;status='불러오기 완료';}else status='자동 저장 준비됨';}catch{status='저장소를 읽을 수 없습니다 · 백업 파일을 이용하세요';}if(loaded)status=data.run?.rules==='legacy'?'이전 저장 이관 · 현재 탐험은 이전 규칙으로 계속됩니다':'저장한 탐험을 불러왔습니다';return {get data(){return data;},get status(){return status;},save(next=data){data=next;try{storage.setItem(PROFILE_KEY,JSON.stringify(data));status='자동 저장 완료';return true;}catch{status='자동 저장 불가 · 백업을 내려받아 보관하세요';return false;}},replace(raw){let next=validateProfile(raw);data=next;this.save();return data;},export(){return JSON.stringify(data,null,2);}};}

function journeyRun(id,seed,difficulty='standard'){return enableJourney(heroRun(id,seed,difficulty));}
function validateJourney(r){
 profileAssert(JSON.stringify(r.graph)===JSON.stringify(r.regionalLayout?X.regionalMap(r.seed,r.difficulty,r.encounterRules,r.bestiaryLayout,r.monsterTactics,r.graph.version===7?r.history:null,X.rareMapMode(r.version)):descentCampaign(r)?X.campaignMap(r.seed,r.difficulty,r.finalApproach,r.workshopDistrict,r.archiveDistrict,r.extendedTerrain,r.expandedTerrain):X.economic(r)?X.economyMap(r.seed,r.difficulty):makeMap(r.seed,r.difficulty)),'탐사 지도 정보가 올바르지 않습니다.');
 profileAssert(integer(r.risk,0,6)&&r.history.length===r.node+1);
 let previous=null;for(let [i,h]of r.history.entries()){
  let n=r.graph.rows[i].find(n=>n.id===h.route);profileAssert(n&&h.node===i&&h.biome===n.biome&&(h.type===n.type||n.type==='battle'&&!n.enemy&&h.type==='elite'));
  if(h.freeRefine!==undefined)profileAssert(r.firstVictoryRelic&&h.type==='rest'&&r.history.find(v=>v.type==='rest')===h&&h.freeRefine===true);
  if(h.arrival!==undefined){
   const a=h.arrival;
   profileAssert(descentCampaign(r)&&a&&integer(a.hp,1,r.player.maxHp)&&integer(a.risk,0,6)&&integer(a.gold,0,9999));
   profileAssert(Array.isArray(a.cards)&&a.cards.length<=2&&a.cards.every(id=>Object.hasOwn(CARDS,id)));
  }
  if(previous)profileAssert(previous.next.includes(n.id));previous=n;
 }
 profileAssert(r.route===(previous?.id||null));
 const prefix=r.regionalLayout?2:0;
 const eventNode=DESCENT_EVENT_FLOOR-1+prefix,battleNode=DESCENT_BATTLE_FLOOR-1+prefix;
 const routeChosen=descentCampaign(r)&&(r.node>eventNode||r.node===eventNode&&r.screen!=='event');
 if(routeChosen)profileAssert(DESCENT_ROUTES.some(option=>option.id===r.descentRoute));
 else profileAssert(r.descentRoute===undefined);
 if(descentCampaign(r)&&r.node>=battleNode)profileAssert(r.history[battleNode]?.route===r.descentRoute);
 if(r.screen==='lost')profileAssert(r.player.hp===0);else profileAssert(r.player.hp>0);
 if(r.screen==='combat')profileAssert(r.combat.enemy.hp>0);
 if(r.screen==='reward')profileAssert(r.combat.enemy.hp===0&&r.combat.type!=='boss');
 if(r.screen==='map'&&r.node>=0){profileAssert(r.node<stageCount(r)-1);if(['battle','elite','midboss'].includes(previous.type))profileAssert(r.combat&&r.combat.enemy.hp===0&&r.combat.scaling.floor===Math.max(1,expeditionFloor(r)));}
 if(r.node<0)profileAssert(r.screen==='map'&&!r.combat);
 else{let n=previous;if(r.screen==='shop')profileAssert(X.economic(r)&&n.type==='shop'&&r.shop?.node===r.node);if(r.screen==='rest')profileAssert(n.type==='rest');if(['event','eventResult'].includes(r.screen))profileAssert(n.type==='event'&&r.event===n.event);
  if(['combat','reward','won','lost'].includes(r.screen)){profileAssert(r.combat.scaling.floor===Math.max(1,expeditionFloor(r)));
   const scout=r.combat.scout;
   if(scout){
    profileAssert(r.graph.version===7&&r.node===8&&n.regionEntry&&r.combat.type==='battle'&&r.combat.key===__module17.scoutEnemy(r,n,r.encounters.at(-2)));
    profileAssert(MONSTERS[scout.key]&&scout.key!==r.combat.key&&Object.hasOwn(VARIANTS,scout.variant)&&integer(scout.rng,0,0xffffffff)&&integer(scout.rewardRng,0,0xffffffff));
   }else profileAssert(r.combat.type===r.history.at(-1).type);if(n.enemy)profileAssert(r.combat.key===n.enemy);if(n.variant)profileAssert(r.combat.scaling.variant===n.variant);}
  if(r.screen==='won')profileAssert(r.node===stageCount(r)-1&&r.combat.type==='boss'&&r.combat.enemy.hp===0&&r.player.hp>0);
 }
}

function researchRun(id,seed,difficulty='standard'){return X.enableEconomy(journeyRun(id,seed,difficulty));}
function validateEconomy(r){if(r.bestiaryLayout!==undefined)profileAssert(r.regionalLayout===true&&r.bestiaryLayout===BESTIARY_LAYOUT);if(r.terrainBriefing!==undefined)profileAssert(r.regionalLayout===true&&r.terrainBriefing===true);if(r.encounterRules!==undefined)profileAssert(r.regionalLayout===true&&r.encounterRules==='district-v1');if(r.resourceRules!==undefined)profileAssert(r.regionalLayout===true&&r.resourceRules==='cross-v2');profileAssert(X.economic(r)&&journey(r)&&modern(r));profileAssert(integer(r.gold,0,9999)&&integer(r.gates,0,3)&&integer(r.purged,0,8)&&integer(r.lastCoins,0,200));
 let cleared=r.history.filter(h=>h.type==='midboss'&&(h.node<r.node||r.combat?.enemy.hp===0&&r.player.hp>0)).length;profileAssert(r.gates===cleared);
 if(r.combat){let c=r.combat;profileAssert(integer(c.nextDice,0,12)&&integer(c.nextDraw,0,12)&&typeof c.converted==='boolean'&&typeof c.paid==='boolean'&&typeof c.curseGiven==='boolean');if(!r.rerollSupply)profileAssert(c.hand.length<=X.resourceBase(r).handCap&&c.dice.length+(c.observed?1:0)<=6);if(c.supply)profileAssert(['dice','draw','carried','totalDice','fromHand','fromDice','baseDice','baseDraw','diceCap','handCap'].every(k=>integer(c.supply[k],0,80)));}
 if(r.combat?.retainedCard!==undefined){
  const card=r.combat.hand.find(item=>item.uid===r.combat.retainedCard);
  profileAssert(r.regionalLayout===true&&r.screen==='combat'&&card&&!CARDS[card.id].curse);
 }
 if(r.shop!==null){
  const q=r.shop;
  profileAssert(q&&integer(q.node,0,stageCount(r)-1)&&r.graph.rows[q.node].some(n=>n.type==='shop')&&q.node<=r.node);
  profileAssert(Array.isArray(q.stock)&&q.stock.length>=6&&q.stock.length<=6+X.terrainShopPreparations(r,q.node+1,r.history[q.node].route).length);
  const shopRoom=r.graph.rows[q.node].find(n=>n.id===r.history[q.node].route);
  if(q.relic!==undefined)profileAssert(['0.23.7','0.23.8','0.23.9'].includes(r.version)&&shopRoom?.discount&&tierAllowed(r,q.relic.id,expeditionFloor(r,shopRoom.floor))&&X.shopTiers(r).some(t=>t.ids.includes(q.relic.id))&&typeof q.relic.bought==='boolean');
  profileAssert(q.stock.every(x=>x&&Object.hasOwn(CARDS,x.id)&&!CARDS[x.id].curse&&x.price===X.stockPrice(x.id,shopRoom)&&typeof x.bought==='boolean'));
  const ids=q.stock.map(x=>x.id);
  profileAssert(new Set(ids).size===ids.length);
  const extra=X.terrainShopExtras(r,ids.slice(0,6),q.node+1,r.history[q.node].route);
  profileAssert(ids.length===6+extra.length&&extra.every((id,i)=>ids[i+6]===id));
  if(q.finalKitChoice!==undefined)profileAssert(r.finalShopKits===true&&expeditionFloor(r,q.node+1)===22&&['boss','field'].includes(q.finalKitChoice)&&Boolean(X.finalKit(r)));
  profileAssert(typeof q.healBought==='boolean'&&integer(q.removals,0,2));
 }
}


function chronicleRun(profile,seed,difficulty='standard'){return A.enableArchive(researchRun(profile.hero,seed,difficulty),profile.archive);}
function validateArchive(p){
 const a=p.archive;
 if(a?.storyRecords!==undefined){
  profileAssert(Array.isArray(a.storyRecords)&&new Set(a.storyRecords).size===a.storyRecords.length);
  profileAssert(a.storyRecords.every(id=>STORY_RECORDS.some(record=>record.id===id)));
 }
 if(p.run?.story!==undefined){
  const r=p.run;
  profileAssert(descentCampaign(r)&&r.story&&typeof r.story.hidden==='boolean');
  profileAssert(!r.story.hidden||(r.difficulty==='forbidden'&&hasStoryRecords(a)));
 }
 profileAssert(a&&integer(a.currency,0,100000000)&&integer(a.earned,0,100000000)&&integer(a.spent,0,100000000)&&a.currency+a.spent===a.earned&&integer(a.runs,0,1000000));
 profileAssert(a.upgrades&&Object.keys(a.upgrades).length===3);
 let spent=0;
 for(const [id,u] of Object.entries(UPGRADES)){profileAssert(integer(a.upgrades[id],0,u.prices.length));spent+=u.prices.slice(0,a.upgrades[id]).reduce((sum,n)=>sum+n,0);}
 profileAssert(a.spent===spent);
 const recordExists=id=>RECORDS.some(x=>x.id===id),has=id=>a.records.includes(id);
 profileAssert(Array.isArray(a.records)&&a.records.length<=30&&new Set(a.records).size===a.records.length&&a.records.every(recordExists));
 const eligible={codex:p.codex,archive:{records:a.records.filter(id=>RECORDS.find(r=>r.id===id).kind!=='synthesis')}};
 for(let i=0;i<6;i++)if(!A.reconstruct(eligible).length)break;
 profileAssert(a.records.every(id=>eligible.archive.records.includes(id)));
 if(p.run?.archive===undefined)return;
 const r=p.run,x=r.archive;
 profileAssert(A.archived(r)&&X.economic(r)&&integer(x.id,1,a.runs)&&x.id===a.runs&&integer(x.rng,0,4294967295)&&typeof x.crystalBought==='boolean');
 profileAssert(x.snapshot&&Object.keys(x.snapshot).length===3);
 for(const id of Object.keys(UPGRADES))profileAssert(integer(x.snapshot[id],0,a.upgrades[id]));
 profileAssert(DIFFICULTIES[r.difficulty]&&r.player?.maxHp===B.difficultyFor(r).hp+x.snapshot.vitality*2);
 profileAssert(Array.isArray(x.known)&&new Set(x.known).size===x.known.length&&x.known.length<=30&&x.known.every(recordExists));
 profileAssert(Array.isArray(x.ledger)&&x.ledger.length<=stageCount(r)*2+4&&new Set(x.ledger.map(k=>k.key)).size===x.ledger.length);
 let shopCount=0;
 const bossRecords={gatekeeper:'gate1',furnaceheart:'gate2',rootchoir:'gate3',boss:'final1',dragon:'final2',bloom:'final3'};
 for(const e of x.ledger){
  profileAssert(typeof e.key==='string'&&/^(route|win|shop):(?:0|[1-9][0-9]?)$/.test(e.key)&&integer(e.amount,0,3)&&(e.record===null||recordExists(e.record))&&typeof e.source==='string');
  const [kind,raw]=e.key.split(':'),node=Number(raw),h=r.history?.[node],n=r.graph?.rows[node]?.find(n=>n.id===h?.route),record=RECORDS.find(k=>k.id===e.record);
  profileAssert(node<=r.node&&h&&n);
  if(record)profileAssert(x.known.includes(record.id));
  if(kind==='win'){
   profileAssert(['battle','elite','midboss','boss'].includes(h.type));
   if(node===r.node)profileAssert(r.combat?.enemy.hp===0&&r.player.hp>0);
   profileAssert(e.amount===(h.type==='midboss'?1:h.type==='boss'?3:0));
   if(record&&['midboss','boss'].includes(h.type))profileAssert(record.id===bossRecords[n.enemy]);
   else if(record)profileAssert((node+1)%3===1&&record.kind==='field'&&record.biome===h.biome&&record.floor<=node+1);
  }else if(kind==='shop'){
   shopCount++;profileAssert(h.type==='shop'&&e.amount===1&&e.record===null&&x.crystalBought);
  }else{
   profileAssert(['event','rest'].includes(h.type)&&[0,2].includes(e.amount));
   if(e.amount)profileAssert(h.type==='event'&&EXPEDITION_EVENTS[n.event]?.tone==='positive');
   if(record)profileAssert(record.kind==='field'&&record.biome===h.biome&&record.floor<=node+1);
  }
 }
 if(x.recovered!==undefined)profileAssert(Array.isArray(x.recovered)&&new Set(x.recovered).size===x.recovered.length&&x.recovered.every(id=>has(id)||a.storyRecords?.includes(id)));
 profileAssert(shopCount===(x.crystalBought?1:0));
 profileAssert(Array.isArray(x.claimed)&&new Set(x.claimed).size===x.claimed.length&&x.claimed.every(k=>x.ledger.some(e=>e.key===k)));
 let paid=0;
 for(const key of x.claimed){const e=x.ledger.find(e=>e.key===key);paid+=e.amount;profileAssert(!e.record||has(e.record));}
 profileAssert(paid<=a.earned);
 profileAssert(x.known.every(id=>has(id)||x.ledger.some(e=>e.record===id&&!x.claimed.includes(e.key))));
}

const EXPLORATION_DECKS={
 scholar:['bolt','shield','flame','frost','correct','forbidden','freefocus','lucid','afterglow','reserveguard'],
 alchemist:['bolt','shield','flame','ember','stable','forbidden','mend','freeember','shadowlance','cinderstorm'],
 envoy:['bolt','shield','frost','coldwall','wall','mend','needle','winterseal','pulseguard','freeward'],
 cartographer:['bolt','shield','correct','record','lens','needle','echo','bookmark','quill','moonbook']
};
function startingDeck(id){const signature={scholar:['theorem','synthesis'],alchemist:['crucible','ashguard'],envoy:['glacier','frostlance'],cartographer:['waypoint','starpath']};return [...EXPLORATION_DECKS[id].slice(0,8),...signature[id]];}
const OPENING_BASE=['rippleThread','rootWeave','ashLance','ironShell','duskNeedle','dawnVeil','bolt','bolt','shield','shield'];
// Each row contains a low-face spell, a high-face spell, and two flexible spells.
const visitorSpells={
 scholar:['prismSeed','spectrumFall','theorem','tidalProof'],
 alchemist:['cinderSiphon','flashIgnition','ashguard','spillway'],
 envoy:['paleBriar','winterHammer','rimeBlade','sleetMantle'],
 cartographer:['starSuture','cometTurn','markedExit','returnRoute']
};
function visitorStartingDeck(hero){
 return ['bolt','shield','rippleThread','rootWeave','ashLance','ironShell',...visitorSpells[hero]];
}
function openingOptions(r){
 if(r.screen!=='map'||r.node!==-1||!(r.openingPicks>0))return [];
 return Object.keys(ALL_CARDS).filter(id=>ALL_CARDS[id].hero===r.heroId&&availableCard(r,id)&&!r.deck.some(c=>c.id===id));
}
function pickOpening(r,id){
 if(!openingOptions(r).includes(id))return false;
 r.deck.push({id,uid:++r.seq,up:false});
 r.openingPicks--;
 return true;
}
function finishOpening(r,uid){
 if(r.screen!=='map'||r.node!==-1||r.openingPicks!==0)return false;
 if(uid!==null){
  const index=r.deck.findIndex(c=>c.uid===uid&&!ALL_CARDS[c.id].hero);
  if(index<0)return false;
  r.deck.splice(index,1);
 }
 delete r.openingPicks;
 return true;
}
function observationRun(profile,seed,difficulty='standard'){let r=B.enableBalance(chronicleRun(profile,seed,difficulty));r.identity='identity-v2';r.version='0.16.1';r.cardPool=DRAFT_CARD_POOL;r.deck=startingDeck(profile.hero).map((id,i)=>({id,uid:i+1,up:false}));return r;}

function campaignRun(profile,seed,difficulty='standard',regional=false,tactics=false,prismatic=false,opening=false){
 const run=observationRun(profile,seed,difficulty);
 run.version='0.18.1';
 run.terrainSupply=true;
 run.expandedTerrain=true;
 run.extendedTerrain=true;
 if(['deep','forbidden'].includes(difficulty)){run.workshopDistrict=true;run.archiveDistrict=true;}
 if(['deep','forbidden'].includes(difficulty))run.finalShopKits=true;
 if(difficulty==='forbidden')run.goldEliteSupply=true;
 run.story={hidden:difficulty==='forbidden'&&hasStoryRecords(profile.archive)};
 if(['deep','forbidden'].includes(difficulty))run.finalApproach=X.FINAL_APPROACH;
 run.bossRhythm=B.BLOOM_WINDOW;
 run.campaign=DESCENT_CAMPAIGN;
 if(regional){
  run.version='0.21.1';
  run.bestiaryLayout=BESTIARY_LAYOUT;
  run.terrainBriefing=true;
  run.encounterRules='district-v1';
  run.resourceRules='cross-v2';
  run.regionalLayout=true;
  if(tactics){
   run.version='0.23.3';
   run.monsterTactics=MONSTER_TACTICS;
   if(prismatic){
    run.version='0.23.4';
    run.relicEdition=ADO_PRISMATIC.EDITION;
    if(!ADO_RELICS_ACTIVE){run.cardEdition='dice-options-v1';run.fixedSupply=true;run.rerollSupply=true;run.specialistSpells=true;run.natureSpells=true;run.guardDraw=true;run.focusSpells=true;run.signatureRoles=true;run.heroLinks=true;}
   }
  }
  run.graph=X.regionalMap(run.seed,difficulty,run.encounterRules,run.bestiaryLayout,run.monsterTactics,opening&&run.heroLinks?run.history:null,opening&&run.heroLinks?'spaced-visits':false);
 }else run.graph=X.campaignMap(run.seed,difficulty,run.finalApproach,run.workshopDistrict,run.archiveDistrict,run.extendedTerrain,run.expandedTerrain);
 if(opening&&run.heroLinks){
  run.version=['deep','forbidden'].includes(difficulty)?'0.23.9':'0.23.5';
  run.signatureDraft=true;
  run.firstVictoryRelic=true;
  run.specialRelics=true;
  run.relicRoster=true;
  run.prismaticGrowth=true;
  run.expandedGrowth=true;
  run.standaloneTiers=2;
  run.monsterPhases=true;
  run.furnaceBurnRevision=1;
  run.gatheringBells=true;
  run.observatoryOverload=true;
  run.forceInstability=3;
  run.forceHpCost=1;
  run.frontierSpells=true;
  run.signatureTwelve=true;
  run.saferDistill=true;
  run.temperedBloom=true;

  run.deck=visitorStartingDeck(profile.hero).map((id,i)=>({id,uid:i+1,up:false}));
 }
 return run;
}

function validateJournal(c){if(c.logSerial!==undefined)profileAssert(integer(c.logSerial));if(c.journal===undefined)return;profileAssert(Array.isArray(c.journal)&&c.journal.length<=200,'전투 기록 개수가 올바르지 않습니다.');for(let row of c.journal){profileAssert(row&&integer(row.serial,-200)&&integer(row.turn)&&typeof row.detail==='string'&&row.detail.length<4000);let e=row.event;if(e===null)continue;profileAssert(e&&['cast','basic','guard','enemy'].includes(e.kind));if(e.kind==='cast')profileAssert(Object.hasOwn(CARDS,e.card));if(e.element!==undefined)profileAssert(Object.hasOwn(ELEMENTS,e.element));if(e.label!==undefined)profileAssert(typeof e.label==='string');for(let k of ['force','attacking'])if(e[k]!==undefined)profileAssert(typeof e[k]==='boolean');for(let k of ['hpDamage','enemyBefore','enemyHp','enemyMax','block','draw','heal','burn','weak','playerHp','damage','hits'])if(e[k]!==undefined)profileAssert(integer(e[k]));if(e.dice!==undefined)profileAssert(Array.isArray(e.dice)&&e.dice.length<=6&&e.dice.every(v=>integer(v,1,6)));}}

return {HEROES,PROFILE_KEY,emptyProfile,heroRun,trackDiscovery,validateProfile,createProfileStore,journeyRun,researchRun,chronicleRun,EXPLORATION_DECKS,OPENING_BASE,visitorStartingDeck,openingOptions,pickOpening,finishOpening,startingDeck,observationRun,campaignRun};
})();
