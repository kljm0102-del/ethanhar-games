const __module13=(()=>{
const {MONSTER_TACTICS,EXPANSION_ENCOUNTERS}=__module1;
const {BESTIARY_LAYOUT,bestiaryPick}=__module2;
const {REGIONS,REGIONAL_NEW_ENCOUNTERS}=__module12;
const {identified}=__module6;
const {difficultyFor}=__module11;
const {ALL_CARDS}=ADO_CARDS;
const {cardPrice,rewardPool,splitCardPool}=__module7;
const {makeMap,campaignLength,expeditionFloor,DESCENT_EVENT,DESCENT_EVENT_FLOOR,DESCENT_BATTLE_FLOOR,DESCENT_ROUTES}=__module3;
const {DIFFICULTIES,effectRange}=__module8;
const fail=reason=>({ok:false,reason}),ok=extra=>({ok:true,...extra});
function economic(r){return r?.economy==='cross-v1';}
function economyMap(seed,difficulty){let g=makeMap(seed,difficulty);g.version=2;for(let i of [3,9,15,21])for(let n of g.rows[i])n.type='shop';return g;}
const FINAL_APPROACH='final-approach-v1';
const FINAL_KIT_PRICE=28;
const FINAL_FIELD_HEAL=12;
const FINAL_KITS={
 boss:{name:'예비 공식 묶음',draw:2,detail:'중앙 관측 장치 전투에서 첫 손패에 카드 2장 추가 · 손패 상한 적용'},
 dragon:{name:'비늘 억제 인장',weak:1,detail:'기록룡 전투 시작 시 적 약화 1턴'},
 echoReactor:{name:'반향 흡수 인장',weak:1,detail:'잔향 반응로 전투 시작 시 적 약화 1턴'},
 fracturedMeridian:{name:'예비 방호 도식',block:8,detail:'부서진 자오환 전투 시작 시 방어 +8'},
 bloom:{name:'건조 화종',burn:4,detail:'개화체 전투 시작 시 적 화상 4'}
};

function finalKit(r){
 if(!r?.finalShopKits||r.finalApproach!==FINAL_APPROACH)return null;
 return FINAL_KITS[r.graph.rows.at(-1)[0].enemy]??null;
}

function buyFinalKit(r,choice='boss'){
 const kit=finalKit(r);
 if(!kit||!inShop(r)||expeditionFloor(r)!==22)return fail('22구역 최종 관측 교역소에서만 구입할 수 있습니다.');
 if(choice!=='boss'&&choice!=='field')return fail('준비품을 골라 주세요.');
 if(r.shop.finalKitChoice)return fail('최종 관측 준비품은 한 가지를 고를 수 있습니다.');
 if(r.gold<FINAL_KIT_PRICE)return fail(`은화 ${FINAL_KIT_PRICE}개가 필요합니다.`);
 if(choice==='field'&&r.player.hp===r.player.maxHp)return fail('생명력이 가득 차 있습니다.');
 r.gold-=FINAL_KIT_PRICE;
 r.shop.finalKitChoice=choice;
 if(choice==='field')r.player.hp=Math.min(r.player.maxHp,r.player.hp+FINAL_FIELD_HEAL);
 return ok();
}

const GOLD_ELITE_RECOVERY=26;
const DEEP_ELITE_RECOVERY=12;
function deepEliteSupply(r){return ['0.22.6','0.22.7','0.22.8','0.23.0','0.23.1','0.23.2','0.23.3','0.23.4'].includes(r?.version)&&r.difficulty==='deep'&&r.finalApproach===FINAL_APPROACH;}
const GOLD_ELITE_OPENING_BLOCK=12;

function goldEliteSupplyRoute(r){
 return r?.goldEliteSupply===true&&r.history[22+(r.regionalLayout?2:0)]?.route==='s23-1';
}

const WORKSHOP_ROUTE='s21-workshop';
const WORKSHOP_REWARDS=['frost','reserveguard'];
const SEALED_STACKS_ROUTE='s21-sealed-stacks';
const SEALED_STACKS_REWARDS=['tidePulse','lucid'];

const TERRAIN_ROUTES={
 's08-echo-vault':{floor:8,name:'잔향 기록실',biome:'echo',exitBiome:'archive',enemy:'owl',rewards:['foldedIndex','moonbook'],openingDrawLoss:1,expanded:true,detail:'첫 손패가 1장 줄어듭니다. 양피지 올빼미의 공격을 막으면서 남은 주사위로 다음 턴 손패를 확보하세요.'},
 's11-glass-yard':{floor:11,name:'유리 파쇄장',biome:'shards',exitBiome:'forge',enemy:'scorpion',rewards:['precision','ember'],victoryRisk:-1,expanded:true,detail:'산성 유리 전갈은 직접 HP 피해를 받을 때마다 반사합니다. 큰 일격이나 화상으로 타격 횟수를 줄이세요. 승리 시 경로 위험 −1.'},
 's14-flooded-canal':{floor:14,name:'침수 수로',biome:'canal',exitBiome:'garden',enemy:'serpent',rewards:['reserveguard','copperring'],tuneLoss:1,detail:'물살로 첫 턴 조율이 1회 줄고, 가시덩굴 뱀이 약화를 겁니다.'},
 's15-containment':{floor:15,name:'마력 차폐실',biome:'containment',exitBiome:'forge',enemy:'rift',rewards:['stable','lucid'],instability:2,detail:'첫 턴 불안정이 2 쌓인 상태로 시작합니다. 봉인 균열체가 일으키는 추가 불안정에 대비하세요.'},
 's21-greenhouse':{floor:21,name:'배수 온실',biome:'garden',exitBiome:'garden',enemy:'pitcher',rewards:['ember','pulseguard'],detail:'식충화 의태체가 직접 HP 피해를 주면 회복합니다. 공격을 막으면 흡수를 피하고, 화상으로 체력을 계속 깎을 수 있습니다.'}
};

const TERRAIN_SHOP_PREPARATIONS={
 4:[{route:'s08-echo-vault',card:'record',text:'손패 보충',matches:c=>c.draw>=2&&c.need<=1}],
 10:[
  {route:'s11-glass-yard',card:'emberLine',text:'화상으로 직접 타격 줄이기',matches:c=>c.burn>=3&&c.need<=1},
  {route:'s15-containment',card:'stable',text:'불안정 완화',matches:c=>c.reduce>=2&&c.need<=1}
 ]
};

function terrainShopPreparations(r,floor=r.node+1,route=r.route){
 if(!r.terrainSupply)return [];
 if(!r.regionalLayout)return TERRAIN_SHOP_PREPARATIONS[floor]??[];
 const region=r.graph.rows[floor-1]?.find(n=>n.id===route)?.region;
 if(r.graph.version!==7)return (REGIONAL_PREPARATIONS[expeditionFloor(r,floor)]??[]).filter(p=>
  (!p.briefingOnly||r.terrainBriefing===true)&&r.graph.rows.some(row=>row.some(n=>n.id===p.route&&n.region===region))
 );
 const candidates=Object.values(REGIONAL_PREPARATIONS).flat();
 return [...new Map(candidates.map(p=>[p.route,p])).values()].filter(p=>
  (!p.briefingOnly||r.terrainBriefing===true)&&r.graph.rows.slice(floor,floor+2).some(row=>row.some(n=>n.id.split(':')[0]===p.route&&n.region===region))
 );
}

function terrainShopExtras(r,stock,floor=r.node+1,route=r.route){
 return terrainShopPreparations(r,floor,route)
  .filter(preparation=>!stock.some(id=>ALL_CARDS[id]&&preparation.matches(ALL_CARDS[id])))
  .map(preparation=>preparation.card);
}

const REGIONAL_PREPARATIONS={
 4:TERRAIN_SHOP_PREPARATIONS[4],
 10:[
  TERRAIN_SHOP_PREPARATIONS[10][0],
  {route:'s14-flooded-canal',card:'freeward',text:'주사위 없이 방어',matches:c=>c.need===0&&c.block>=4,briefingOnly:true}
 ],
 16:TERRAIN_SHOP_PREPARATIONS[10].slice(1)
};

function regionPairs(seed,history){
 const remaining=REGIONS.flat(),pairs=[];
 for(let block=0;block<3;block++){
  const salt=(seed+7919*(block+1))>>>0;
  const first=bestiaryPick(salt,remaining);
  const second=bestiaryPick(salt^0x85ebca6b,remaining.filter(region=>region!==first));
  const pair=[first,second];
  pairs.push(pair);
  const entry=history[2+6*block];
  const chosen=entry?.route===`region-${1+6*block}-1`?second:first;
  remaining.splice(remaining.indexOf(chosen),1);
 }
 return pairs;
}
const RARE_ROUTES=[
 {title:'추를 삼킨 문지기',type:'elite',enemy:'pendulumWarden',hint:'특수 보스 · 추 낙하를 저지할 수 있습니다. 승리 시 정예 보상.'},
 {title:'재의 성가대장',type:'elite',enemy:'ashCantor',hint:'특수 보스 · 후렴을 끊으면 화상을 막습니다. 승리 시 정예 보상.'},
 {title:'밤길 필사상',type:'shop',discount:'common',hint:'특수 상점 · 공용 주문 가격 30% 할인.'},
 {title:'무명의 사사실',type:'shop',discount:'signature',hint:'특수 상점 · 내 캐릭터 전용 주문 가격 50% 할인.'},
 {title:'봉인된 맥동 샘',type:'event',event:6,hint:'특수 사건 · 체력을 회복하거나 경로 위험을 낮춥니다.'},
 {title:'소실된 번개 도식',type:'event',event:7,hint:'특수 사건 · HP로 번개 주문을 복원하거나 그냥 떠납니다.'}
];
function addRareRoutes(rows,seed){
 if(bestiaryPick(seed^0x4f1a,[0,1,2,3])!==0)return;
 const floor=bestiaryPick(seed^0x793b,[8,9,10,11,14,15,16,17,21]);
 const spec=bestiaryPick(seed^0x9851,RARE_ROUTES);
 const row=rows[floor+1];
 for(const region of new Set(row.map(n=>n.region))){
  const base=row.find(n=>n.region===region);
  row.push({...spec,id:'rare-'+floor+'-'+region,lane:row.length,floor:base.floor,region,regionName:base.regionName??base.title,biome:base.biome,next:[]});
 }
}
// Separate map rolls from combat and reward RNG; reopening a save cannot reroll a visit.
function visitHash(seed,floor,salt){
 let h=(seed^Math.imul(floor,0x9e3779b1)^salt)>>>0;
 h=Math.imul(h^(h>>>16),0x85ebca6b);
 h=Math.imul(h^(h>>>13),0xc2b2ae35);
 return (h^(h>>>16))>>>0;
}
function rareMapMode(version){
 if(version==='0.23.9')return 'spaced-visits';
 if(version==='0.23.8')return 'two-visits';
 return version==='0.23.7'?'visits':version==='0.23.6';
}
function applyVisitEncounter(rows,seed,history,mode=false){
 const spaced=mode==='spaced-visits';
 const twoVisits=spaced||mode===true||mode==='two-visits';
 let lastSpecialFloor=-Infinity;
 let encounters=0,eligible=0,lastBoss=null;
 const limit=twoVisits?2:1;
 for(const [index,visit] of history.entries()){
  const floor=index-1;
  if(!visit||floor<7||floor>21)continue;
  const room=rows[index]?.find(n=>n.id===visit.route);
  if(room?.hint){
   lastSpecialFloor=floor;
   if(room.enemy)lastBoss=room.enemy;
   eligible++;
   if(++encounters>=limit)return;
   continue;
  }
  if(!room)continue;
  if(room.regionEntry||['midboss','boss'].includes(room.type)){lastBoss=null;continue;}
  if(!['battle','elite'].includes(room.type))continue;
  if(spaced&&floor-lastSpecialFloor<=3){lastBoss=null;continue;}
  const chance=twoVisits?(eligible===0?.037:.006):.0033;
  eligible++;
  if(visitHash(seed,floor,0x41ca)/4294967296>=chance){lastBoss=null;continue;}
  let special=RARE_ROUTES[visitHash(seed,floor,0x720b)%RARE_ROUTES.length];
  if(special.enemy&&special.enemy===lastBoss)special=RARE_ROUTES.find(n=>n.enemy&&n.enemy!==lastBoss);
  if(special.enemy)lastBoss=special.enemy;
  delete room.enemy;
  delete room.variant;
  Object.assign(room,special);
  lastSpecialFloor=floor;
  if(++encounters>=limit)return;
 }
}
const SHOP_RELIC_TIERS=[
 {label:'일반',price:38,ids:['shard','lowRibbon','wovenBand','keptShell','coolBead']},
 {label:'희귀',price:55,ids:['thornMirror','stoneFold','weaveClasp','bandBridge','twinHammer']},
 {label:'유니크',price:72,ids:['deepScale','firstStar','gatePlate','redGlass']}
];
const POWER_SHOP_TIERS=SHOP_RELIC_TIERS.map((tier,index)=>({
 ...tier,ids:SHOP_RELIC_TIERS.flatMap(group=>group.ids).filter(id=>(STANDALONE_TIERS[id]||1)===index+1)
}));
function shopTiers(r){return r.standaloneTiers===2?POWER_SHOP_TIERS:SHOP_RELIC_TIERS;}
function shopRelic(r,room){
 if(!['0.23.7','0.23.8','0.23.9'].includes(r.version)||!room?.discount)return null;
 const floor=expeditionFloor(r,room.floor);
 if(visitHash(r.seed,floor,0x54ab)/4294967296>=.60)return null;
 const roll=visitHash(r.seed,floor,0x32ac)%100;
 const [common,legend]=floor<=12?[75,5]:floor<=18?[55,10]:[35,20];
 const rolledTier=roll<common?1:roll>=100-legend?3:2;
 const tier=shopTiers(r)[(r.standaloneTiers?Math.min(rolledTier,unlockedRelicTier(floor)):rolledTier)-1];
 const start=visitHash(r.seed,floor,0xdf65)%tier.ids.length;
 const ids=tier.ids.slice(start).concat(tier.ids.slice(0,start));
 const id=ids.find(id=>r.expandedGrowth?!ownsRelicLine(r,id):!r.relics.includes(id));
 return id?{id,bought:false}:null;
}
function regionalMap(seed,difficulty,encounterRules,bestiaryLayout,monsterTactics,history=null,rareRoutes=false){
 const varied=monsterTactics===MONSTER_TACTICS;
 const expanded=bestiaryLayout===BESTIARY_LAYOUT;
 const end=campaignLength(difficulty);
 const rows=[];
 function append(floor,rooms){
  rows.push(rooms.map((room,lane)=>({id:`region-${floor}-${lane}`,floor:floor+2,lane,next:[],...room})));
 }
 append(-1,[{title:'학술원 지하 입구',type:'battle',biome:'archive',enemy:'orb',variant:'regular'}]);
 append(0,[{title:'출입 점검소',type:'event',biome:'archive',event:1}]);
 const pairs=history?regionPairs(seed,history):REGIONS;
 for(const [block,regions] of pairs.entries()){
  for(let step=1;step<=6;step++){
   const floor=block*6+step,closing=step===6;
   append(floor,regions.flatMap(region=>{
    const phase=step>3?1:0,biome=region.biomes[phase],title=region.places[phase],battles=region.terrain[history?REGIONS.findIndex(pair=>pair.includes(region))*6+step:floor];
    const base={region:region.id,regionName:region.name,biome,title};
    if(closing){
     const terminal=floor===end;
     const gate=encounterRules==='district-v1'&&region.id==='glass'?'gatekeeper':region.boss;
     const alternate={archive:'pendulum',canal:'waterorgan',containment:'seamkeeper'}[region.id];
     const extraGate=varied?{archive:'disposalWrit',canal:'drainWeir'}[region.id]:null;
     const middle=expanded&&alternate?bestiaryPick(seed+floor,[gate,alternate,...(extraGate?[extraGate]:[])]):gate;
     const originalFinal=gate==='rootchoir'?'bloom':gate==='furnaceheart'?'boss':'dragon';
     const boss=expanded?bestiaryPick(seed+floor,[originalFinal,'dragon',region.id==='garden'?'fracturedMeridian':'echoReactor']):originalFinal;
     return [{...base,title:`${region.name} 관문`,type:terminal?'boss':'midboss',enemy:terminal?boss:middle,...(terminal?{}:{regionalRewards:region.rewards})}];
    }
    if(battles){
     const terrain=TERRAIN_ROUTES[battles];
     return [{...base,id:history?`${battles}:${floor}`:battles,biome:terrain.biome,title:terrain.name,type:'battle',enemy:terrain.enemy}];
    }
    if([4,10,16].includes(floor))return [{...base,type:'shop',title:`${region.name} 교역소`}];
    if(step===1)return [{...base,title:region.name,regionEntry:true,preview:region.preview,...(block*6+6===end?{}:{regionalRewards:region.rewards}),type:'battle'}];
    if(expanded&&step===2){
     const eliteBiome=region.biomes[1];
     const freshElite=REGIONAL_NEW_ENCOUNTERS[eliteBiome].elite;
     const candidates=varied?[...freshElite,...EXPANSION_ENCOUNTERS[eliteBiome].elite]:freshElite;
     const enemy=bestiaryPick(seed+floor,candidates);
     return [{...base,type:'battle'},{...base,biome:eliteBiome,type:'elite',enemy,title:`${region.name} 정예 관측`}];
    }
    if(step===3)return [{...base,type:'event',event:region.events[seed%2]},{...base,type:'rest',title:`${title} 쉼터`}];
    return [{...base,type:'battle'}];
   }));
  }
 }
 if(end===24){
  append(19,[{id:'s19-0',title:'심층 진입 관측소',type:'event',biome:'archive',event:DESCENT_EVENT}]);
  const [workshop,stacks]=DESCENT_ROUTES;
  const pick=(key,alternates,salt)=>varied?bestiaryPick(seed+salt,[key,...alternates]):key;
  const lateEnemies=[pick(workshop.enemy,['ventMite','kilnHusk'],20),pick(stacks.enemy,['echoCat','rehearsalQuill'],31)];
  append(20,DESCENT_ROUTES.map((route,index)=>({id:route.id,title:route.name,region:route.id,type:'battle',biome:route.biome,enemy:lateEnemies[index]})));
  const rooms=[
   {id:WORKSHOP_ROUTE,title:'열 교환실',region:workshop.id,type:'battle',biome:'forge',enemy:pick('salamander',['ballastGolem','slagcrawler'],43)},
   {id:SEALED_STACKS_ROUTE,title:'봉인 열람실',region:stacks.id,type:'battle',biome:'archive',enemy:pick('golem',['grimoire','paperkite'],57)}
  ];
  if(varied){
   const terrain=TERRAIN_ROUTES['s21-greenhouse'];
   rooms.push({id:'s21-greenhouse',title:terrain.name,region:workshop.id,type:'battle',biome:terrain.biome,enemy:pick(terrain.enemy,['pressureSap','capillaryLeech'],71)});
  }
  append(21,rooms);
  append(22,[{title:'중심부 보급소',type:'shop',biome:'containment'}]);
  append(23,[
   {id:'s23-0',title:'중심부 안전 연구실',type:'rest',biome:'containment'},
   {id:'s23-1',title:'중심부 정예 관측',type:'elite',biome:'containment',enemy:expanded?bestiaryPick(seed,['minotaur','shellbreaker']):'minotaur',variant:'regular'}
  ]);
  append(24,[{title:'폭발 중심부',type:'boss',biome:'containment',enemy:expanded?bestiaryPick(seed,['boss','echoReactor','fracturedMeridian']):'boss'}]);
 }
 if(end===24&&history){
  if(rareRoutes===true)addRareRoutes(rows,seed);
  if(['visits','two-visits','spaced-visits'].includes(rareRoutes))applyVisitEncounter(rows,seed,history,rareRoutes);
 }
 for(const [i,row] of rows.entries()){
  const next=rows[i+1]??[];
  const sameRegion=!next[0]?.regionEntry&&row[0].region&&next.some(room=>room.region===row[0].region);
  for(const room of row)room.next=next.filter(dest=>!sameRegion||dest.region===room.region).map(dest=>dest.id);
 }
 return {version:history?7:varied?6:5,rows};
}

function campaignMap(seed,difficulty,approach,district,archiveDistrict,extendedTerrain,expandedTerrain){

 const graph=economyMap(seed,difficulty), {rows}=graph;
 graph.version=3;
 if(extendedTerrain){
  for(const [id,terrain] of Object.entries(TERRAIN_ROUTES)){
   if(terrain.floor>campaignLength(difficulty)||(terrain.expanded&&!expandedTerrain))continue;
   const row=rows[terrain.floor-1];
   const exit=row.find(node=>node.biome===terrain.exitBiome)??row[0];
   row.push({id,floor:terrain.floor,lane:row.length,type:'battle',biome:terrain.biome,next:[...exit.next],enemy:terrain.enemy});
   // The late split is rebuilt below, including the new greenhouse node among its exits.
   for(const previous of rows[terrain.floor-2])previous.next.push(id);
  }
 }
 const end=campaignLength(difficulty);
 if(end===18){
  rows.length=end;
  rows.at(-1)[0].type='boss';
  rows.at(-1)[0].next=[];
  return graph;
 }
 const eventId=`s${DESCENT_EVENT_FLOOR}-0`;
 rows[DESCENT_EVENT_FLOOR-2][0].next=[eventId];
 rows[DESCENT_EVENT_FLOOR-1]=[{id:eventId,floor:DESCENT_EVENT_FLOOR,lane:0,
  type:'event',biome:'archive',next:DESCENT_ROUTES.map(route=>route.id),event:DESCENT_EVENT}];
 const exits=rows[DESCENT_BATTLE_FLOOR].map(node=>node.id);
 rows[DESCENT_BATTLE_FLOOR-1]=DESCENT_ROUTES.map(({id,enemy,biome},lane)=>({
  id,floor:DESCENT_BATTLE_FLOOR,lane,type:'battle',biome,next:[...exits],enemy
 }));
 if(district){
  const row=rows[20];
  row.push({id:WORKSHOP_ROUTE,floor:21,lane:row.length,type:'battle',biome:'forge',
   next:[...(row.find(node=>node.biome==='forge')??row[0]).next],enemy:'salamander'});
  rows[19][0].next.push(WORKSHOP_ROUTE);
 }
 if(archiveDistrict){
  const row=rows[20];
  const exit=row.find(node=>node.biome==='archive')??row[0];
  row.push({id:SEALED_STACKS_ROUTE,floor:21,lane:row.length,type:'battle',biome:'archive',
   next:[...exit.next],enemy:'golem'});
  rows[19][1].next.push(SEALED_STACKS_ROUTE);
 }
 if(approach===FINAL_APPROACH){
  const boss=rows[23][0];
  const elite={boss:'minotaur',dragon:'librarian',bloom:'queen'}[boss.enemy];
  rows[22]=[
   {id:'s23-0',floor:23,lane:0,type:'rest',biome:boss.biome,next:[boss.id]},
   {id:'s23-1',floor:23,lane:1,type:'elite',biome:boss.biome,next:[boss.id],enemy:elite,variant:'regular'}
  ];
  for(const shop of rows[21])shop.next=rows[22].map(node=>node.id);
  graph.version=4;
 }
 return graph;
}
function enableEconomy(r){r.version='0.6.0';r.economy='cross-v1';r.graph=economyMap(r.seed,r.difficulty);r.gold=25;r.gates=0;r.purged=0;r.shop=null;r.lastCoins=0;return r;}
function resourceBase(r){
 if(r.rerollSupply)return {baseDice:3+(r.identity==='identity-v2'&&r.heroId==='cartographer'?1:0),baseDraw:3,diceCap:5,handCap:6};
 const base=r.resourceRules==='cross-v2'&&!r.fixedSupply?2:3;
 return {baseDice:base+(r.gates>=2?1:0)+(r.identity==='identity-v2'&&r.heroId==='cartographer'?1:0),baseDraw:3+(r.gates>=1?1:0),diceCap:6,handCap:r.gates>=3?10:8};
}
function resourcePlan(r){
 const b=resourceBase(r),c=r.combat,carried=c?.observed?1:0;
 if(r.rerollSupply){
  const prepared=c?.prepareHigh&&c.observed?.value>=5?1:0;
  let limit=0;
  if(r.relicRoster&&c?.turn>0&&c.turn%2===0){
   if(r.relics.includes('deepScale'))limit=Infinity;
   else if(r.relics.includes('smallScale'))limit=1;
  }
  const fromHand=Math.min(limit,c?.hand.filter(h=>!ALL_CARDS[h.id].curse).length||0);
  const fromDice=Math.min(limit,c?.dice.length||0);
  const dice=b.baseDice+Math.min(b.diceCap,(c?.dice.length||0)-fromDice+fromHand)+(c?.nextDice||0)+prepared;
  const observationDraw=identified(r)&&r.heroId==='cartographer'?carried:0;
  return {...b,dice,draw:b.baseDraw+(c?.nextDraw||0)+observationDraw+Math.min(6,fromDice),carried,totalDice:dice+carried,fromHand,fromDice,keptCard:0,tradeDice:0};
 }
 const fromHand=c?.hand.filter(x=>!ALL_CARDS[x.id].curse&&x.uid!==c.retainedCard).length??0;
 const fromDice=c?.dice.filter(d=>!d.carried).length??0;
 const keptCard=c?.hand.some(x=>x.uid===c.retainedCard)?1:0;
 const tradeDice=r.fixedSupply?0:Math.max(0,fromHand-(r.resourceRules==='cross-v2'?1:0));
 const dice=Math.min(b.diceCap-carried,b.baseDice+tradeDice+(c?.nextDice||0));
 const draw=Math.min(b.handCap-keptCard,b.baseDraw+(r.fixedSupply?0:fromDice)+(c?.nextDraw||0)+(identified(r)&&r.heroId==='cartographer'&&carried?1:0));
 return {...b,dice,draw,carried,totalDice:dice+carried,fromHand,fromDice,keptCard,tradeDice};
}
function rewardRandom(r){r.rewardRng=(Math.imul(r.rewardRng,1664525)+1013904223)>>>0;return r.rewardRng/4294967296;}
function rewardPick(r,list,count){let a=[...list];for(let i=a.length-1;i>0;i--){let j=Math.floor(rewardRandom(r)*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a.slice(0,count);}
function shopCards(r){
 const pool=rewardPool(r);
 if(!splitCardPool(r))return rewardPick(r,pool,6);
 const stock=[
  ...rewardPick(r,pool.filter(id=>!ALL_CARDS[id].hero),5),
  ...rewardPick(r,pool.filter(id=>ALL_CARDS[id].hero),1)
 ];
 return [...stock,...terrainShopExtras(r,stock)];
}

function stockPrice(id,room){
 const price=cardPrice(id);
 if(room?.discount==='common'&&!ALL_CARDS[id].hero)return Math.ceil(price*.7);
 if(room?.discount==='signature'&&ALL_CARDS[id].hero)return Math.ceil(price*.5);
 return price;
}
function openShop(r){if(!economic(r)||r.screen!=='shop')return fail('상점에서만 거래할 수 있습니다.');if(r.shop?.node===r.node)return ok();const room=r.graph?.rows[r.node]?.find(n=>n.id===r.route);r.shop={node:r.node,stock:shopCards(r).map(id=>({id,price:stockPrice(id,room),bought:false})),healBought:false,removals:0};const relic=shopRelic(r,room);if(relic)r.shop.relic=relic;return ok();}
function inShop(r){return economic(r)&&r.screen==='shop'&&r.shop?.node===r.node;}
function buyCard(r,index){if(!inShop(r))return fail('상점에서만 구매하세요.');let s=Number.isInteger(index)?r.shop.stock[index]:null;if(!s||s.bought)return fail('이미 구매했거나 없는 상품입니다.');if(r.gold<s.price)return fail(`은화 ${s.price}개가 필요합니다. 현재 ${r.gold}개입니다.`);r.gold-=s.price;s.bought=true;r.deck.push({id:s.id,uid:++r.seq,up:false});return ok();}
function removalPrice(r){return 20+r.purged*8;}
function removeCard(r,uid){if(!inShop(r))return fail('상점에서만 카드를 처분하세요.');let index=r.deck.findIndex(c=>c.uid===uid),price=removalPrice(r);if(index<0)return fail('덱에서 처분할 카드를 고르세요.');if(r.deck.length<=5)return fail('덱은 최소5장을 유지해야 합니다.');if(r.shop.removals>=2)return fail('한 상점에서 최대2장까지 처분할 수 있습니다.');if(r.gold<price)return fail(`처분 수수료 은화 ${price}개가 필요합니다.`);r.gold-=price;r.deck.splice(index,1);r.purged++;r.shop.removals++;return ok();}
function buyHeal(r){if(!inShop(r)||r.shop.healBought)return fail('이 상점의 응급 약품은 이미 사용했습니다.');if(r.gold<18)return fail('은화18개가 필요합니다.');if(r.player.hp===r.player.maxHp)return fail('생명력이 가득 차 있습니다.');let range=effectRange(18,difficultyFor(r).heal),amount=range[0]+Math.floor(rewardRandom(r)*(range[1]-range[0]+1));r.gold-=18;r.shop.healBought=true;let healed=Math.min(r.player.maxHp-r.player.hp,amount);r.player.hp+=healed;return ok({healed});}
function leaveShop(r){if(!inShop(r))return fail('상점 화면이 아닙니다.');r.screen='map';return ok();}
function payVictory(r){let c=r.combat;if(!economic(r)||c.paid)return;c.paid=true;let floor=c.scaling.floor,base=c.type==='boss'?60:c.type==='midboss'?30:c.type==='elite'?18:8,spread=c.type==='boss'?21:c.type==='midboss'?11:7,n=base+Math.floor(rewardRandom(r)*spread)+Math.floor(floor/4);r.lastCoins=n;r.gold=Math.min(9999,r.gold+n);if(c.type==='midboss')r.gates=Math.min(3,r.gates+1);}
function curseDamage(r){return economic(r)?r.combat.hand.reduce((sum,x)=>sum+(ALL_CARDS[x.id].curseDamage||0),0):0;}

return {economic,economyMap,FINAL_APPROACH,FINAL_KIT_PRICE,FINAL_FIELD_HEAL,finalKit,buyFinalKit,GOLD_ELITE_RECOVERY,DEEP_ELITE_RECOVERY,deepEliteSupply,GOLD_ELITE_OPENING_BLOCK,goldEliteSupplyRoute,WORKSHOP_ROUTE,WORKSHOP_REWARDS,SEALED_STACKS_ROUTE,SEALED_STACKS_REWARDS,TERRAIN_ROUTES,terrainShopPreparations,terrainShopExtras,regionalMap,campaignMap,enableEconomy,resourceBase,resourcePlan,rewardRandom,stockPrice,SHOP_RELIC_TIERS,shopTiers,shopRelic,rareMapMode,applyVisitEncounter,openShop,buyCard,removalPrice,removeCard,buyHeal,leaveShop,payVictory,curseDamage};
})();
