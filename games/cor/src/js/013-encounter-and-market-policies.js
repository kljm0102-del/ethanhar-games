/* COR v0.0.70 — encounters remain chance events, while dangerous enemies and
   costly ordinary supplies become more likely in later phases.
   COR authored content; world-canon implications are not introduced here. */
const COR58_SETTINGS=Object.freeze({merchantRoadChance:12,merchantVillageChance:8,offerSteps:3,qualityHorizon:100});
const COR58_TRADER_EVENT={id:'P58TRADER',title:'길가에 잠시 멈춘 행상인',region:'교역로의 수레',type:'우연한 만남',
 text:'멀리서 수레바퀴가 자갈을 밟는 소리가 들린다. 낡은 천막을 걷은 행상인이 마차 옆에 작은 저울을 내놓았다. 그가 가져온 물건 중에는 지금 가진 금화로는 살 수 없는 것도 있다.\n\n“손님이 준비될 때까지 길 위의 장사가 기다려 주지는 않지요. 그렇지만 다음 길에서 또 만날 수도 있습니다.”\n\n행상인은 서두르지 않고 물건을 펼쳤다. 좋은 물건이 보인다고 당장 그 값을 낼 수 있는 것은 아니다.',
 choices:[
  {text:'행상인의 물품을 살펴보겠다고 말한다',auto:true,result:'그는 잠시 수레를 세우고 물건을 볼 자리를 내주었다. 다음 행보를 계속하기 전에 장터 목록을 확인할 수 있다.',next:'@resume'},
  {text:'금화를 아끼고 길을 계속 간다',auto:true,ok:{flags:{cor58Declined:true}},result:'행상인은 억지로 물건을 권하지 않았다. 수레가 멀어지자 길 위에는 바퀴 자국만 남았다.',next:'@resume'}
 ]};
if(EVENT_MAP[COR58_TRADER_EVENT.id])throw Error('COR58 id collision');
EVENTS.push(COR58_TRADER_EVENT);EVENT_MAP[COR58_TRADER_EVENT.id]=COR58_TRADER_EVENT;
function cor58Progress(){return Math.min(1,Math.max(0,((state?.days||1)-1)/COR58_SETTINGS.qualityHorizon));}
function cor58MerchantOpen(){const o=state?.cor58Trader;return !!(o&&state.route===o.route&&cor16Where().id===o.place&&(state.days||1)<=o.until&&!state.flags?.cor58Declined);}
function cor58TraderChance(place){return place?.id==='road'?COR58_SETTINGS.merchantRoadChance:place?.id==='village'?COR58_SETTINGS.merchantVillageChance:0;}
const cor58PrevWander=cor16Wander;
cor16Wander=function(type){
 if(!requireFresh()||!state||state.pending||state.event!=='V100')return;
 if(state.days>=COR39_PACING.roamingCloses)return cor58PrevWander(type);
 const place=cor16Where(),chance=cor58TraderChance(place);
 // A road merchant can arrive before the player earns any money. A merchant is
 // never forced to appear. An offer expires when travelling or time passes.
 if(chance&&draw(100)<=chance){
  state.cor58Trader={route:state.route,place:place.id,until:state.days+COR58_SETTINGS.offerSteps};
  state.flags.cor58Declined=false;
  cor16GoEvent(COR58_TRADER_EVENT.id,'free');return;
 }
 return cor58PrevWander(type);
};
// Low-risk villages remain safe; deep wilderness can very rarely reveal a
// difficult encounter even in an early life. Danger still belongs to the
// location and remains escapable; tiers 4+ and unique defeated foes are barred.
cor31TierCap=function(place){const risk=place?.risk||0;return risk<2?1:risk<3?2:3;};
cor31SpawnPool=function(place){
 if((place.risk||0)<1)return [];
 const route=state.route,pos=place.id,risk=place.risk,cap=cor31TierCap(place),p=cor58Progress();
 const ledger=cor31Ledger(),d=state.days||1;
 const allowed=COR18_CREATURES.filter(c=>{
  if(!(c.weight>0)||c.tier>cap||c.tier>=4)return false;
  if(!c.habitats.includes(pos)||c.routes&&!c.routes.includes(route))return false;
  if(c.gate==='wanted'&&(state.reputation?.guard||0)>-3)return false;
  if(route==='C'&&c.id==='skeleton'&&d<9)return false;
  if(c.tier>=3 && (ledger.defeated[c.event]||ledger.tier3Kills>=2||d-(ledger.seen[c.event]||-999)<6))return false;
  if(c.tier===2 && d-(ledger.seen[c.event]||-999)<2)return false;
  return true;
 }).map(c=>{
  const mult=c.tier>=3?(0.004+1.1*p*p):c.tier===2?(0.08+1.55*p):(1.25-0.50*p);
  return {...c,weight:Math.max(0.001,Math.round(c.weight*mult*1000)/1000)};
 });
 const originals=Object.entries(COR18_DEFAULT_ENEMIES).filter(([id])=>['wolf','dog','goblin','bandit'].includes(id))
  .map(([id,x])=>({id,weight:(pos==='woods'?(id==='bandit'?4:9):(id==='bandit'?10:6))*(x.tier>=2?0.08+1.55*p:1.25-0.50*p),tier:x.tier}))
  .filter(x=>x.tier<=cap);
 return [...allowed,...originals];
};
const cor58PrevMarketInfo=cor47MarketInfo;
cor47MarketInfo=function(route,place){
 // Permanent city/village markets are part of settlements. Moving traders on
 // remote roads are available only after a random encounter, not on demand.
 if(place==='road'&&!cor58MerchantOpen())return null;
 return cor58PrevMarketInfo(route,place);
};
function cor58ItemWeight(id,p){
 const b=ITEM_MAP[id];if(!b)return 0.0001;
 if(b.kind==='consumable')return 1.2;
 const price=b.price||0;
 if(price>=24)return 0.35+4.8*p*p;
 if(price>=13)return 0.7+2.0*p;
 return 3.2-1.9*p;
}
const cor58PrevCatalogue=cor47Catalogue;
cor47Catalogue=function(){
 if(!state)return [];
 const place=cor16Where().id,market=cor47MarketInfo(state.route,place);
 if(!market)return [];
 const seed=(state.runId||'legacy')+'|'+cor47Key()+'|'+cor47Epoch();
 const p=Math.min(1,cor47Epoch()*12/COR58_SETTINGS.qualityHorizon);
 const extras=market.other.map(id=>{
  // Deterministic weighted sampling without replacement: opening/closing the
  // shop or reloading the same save cannot reroll its inventory.
  const u=(cor47Hash(seed+'|'+id)+1)/4294967297;
  return {id,priority:-Math.log(u)/cor58ItemWeight(id,p)};
 }).sort((a,b)=>a.priority-b.priority).slice(0,market.rotation).map(x=>x.id);
 return [...new Set([...market.core,...extras])].filter(id=>{
  const v=ITEM_MAP[id];return v&&(id==='IT-C05'&&place==='capital'||v.kind==='gear'&&!v.unique&&v.rarity==='일반'||v.kind==='consumable');
 });
};
// The stock still renews in fixed 12-step periods; merchant inventory remains
// stable throughout its encounter and no gold is silently granted on failure.
window.__COR58_QA__=()=>({version:VERSION,day:state?.days,merchant:state?.cor58Trader,merchantOpen:state?.route?cor58MerchantOpen():false,market:state?.route?cor47MarketInfo(state.route,cor16Where().id)?.name:null,events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length,settings:COR58_SETTINGS,audit:audit()});


/* v0.0.70: urban encounters and genuinely chance-based basic settlement stalls.
   Risk comes from choices and location, not arbitrary level-up of every wolf. */
const COR59_CHANCES=Object.freeze({capital:{shop:32,drunk:15,thug:12,guard:7},village:{shop:25,drunk:11,thug:10,guard:3},road:{shop:12,drunk:0,thug:7,guard:4}});
const COR59_SHOP={id:'P59SHOP',title:'오늘 열린 작은 장터',region:'장터와 골목길',type:'상점 조우',
 text:'소란한 거리 끝에서 손수레에 묶어 둔 천막이 보인다. 물건을 펼친 상인은 해진 덧옷과 일상적인 여행 장비부터 손질해 두었다. 자리가 좁아 원하는 물건이 모두 있지는 않다.\n\n“필요한 물건이 꼭 오늘 들어온다는 보장은 없지요.” 상인이 손에 묻은 먼지를 털며 말한다. “급한 일이면 다른 시장이나 다음 행상을 기다려 보셔야겠소.”\n\n값을 치를 금화가 있다 하더라도, 오늘 팔 물건이 없다면 어쩔 수 없는 일이다.',
 choices:[{text:'오늘 진열된 물건을 살펴본다',auto:true,result:'상인은 수레를 세워 두고 진열된 물품을 가리켰다. 물품의 종류와 수량은 이번 만남 동안만 유지된다.',next:'@resume'},
 {text:'지금은 지나간다',auto:true,ok:{flags:{cor59Declined:true}},result:'당신은 물건의 가격표만 눈여겨보고 길을 떠났다. 같은 자리에 다시 같은 상인이 있으리란 보장은 없다.',next:'@resume'}]};
const COR59_DRUNK={id:'P59DRUNK',title:'주점 앞 뒤엉킨 발걸음',region:'시가지의 주점 앞',type:'도시의 일상',
 text:'저녁 장사를 마친 주점 앞에서 목소리가 높아진다. 술에 취한 손님 하나가 길을 잘못 들어선 사람에게 어깨를 부딪쳤다. 아이를 데리고 지나가던 여인은 서둘러 골목 안쪽으로 몸을 피한다.\n\n“네가 먼저 시비를 걸었잖아!” 취객이 소리친다. 주점 주인은 문지방에 서서 곤혹스러운 눈으로 당신과 그를 번갈아 바라본다.\n\n싸움을 만들 수도 있고, 지나갈 길을 열어 달라고 부탁할 수도 있다.',
 choices:[{text:'차분히 말을 걸어 길을 비켜 달라고 부탁한다',stat:'speech',diff:2,success:'취객은 몇 번 투덜대더니 주인의 부축을 받고 안으로 들어갔다.',fail:'취객은 말귀를 알아듣지 못했지만 주인이 한참 달랜 뒤 길이 열렸다.',ok:{reputation:{merchant:1}},no:{},next:'@resume'},
 {text:'소란에 끼어들지 않고 다른 골목으로 간다',auto:true,result:'발걸음이 조금 늦어졌지만 다투는 사람들을 굳이 자극할 필요는 없었다.',next:'@resume'}]};
const COR59_THUG={id:'P59THUG',title:'장터 뒤편의 통행료',region:'마을과 시가지의 좁은 골목',type:'위험한 만남',
 text:'낮은 담장 뒤편에서 두 청년이 걸어 나온다. 한 명은 장터 바깥길을, 다른 한 명은 돌아갈 만한 샛길을 막는다. 그들이 쥔 몽둥이에는 길 위의 흙이 아직 남아 있다.\n\n“여길 지나가려면 우리에게도 한 푼은 줘야지.” 앞선 사람이 손을 내민다. 이곳 주민 누구도 정식 통행료라 말한 적 없는 길이다.\n\n돈으로 상황을 피할 수도, 뒤로 물러날 수도, 자신이 준비한 무기로 맞설 수도 있다.',
 choices:[{text:'다툼을 피하려고 2G를 건넨다',auto:true,ok:{gold:-2},result:'그들은 돈을 세어 보고 물러났다. 당신이 손해 본 금화는 되찾지 못했다.',next:'@resume'},
 {text:'틈을 보고 다른 골목으로 돌아간다',stat:'agility',diff:2,success:'바쁜 수레 행렬에 섞여 뒤따르는 발소리에서 벗어났다.',fail:'팔을 붙잡혔지만 소란을 듣고 나온 주민 덕분에 겨우 빠져나왔다.',no:{hp:-1},next:'@resume'},
 {text:'몽둥이를 든 불량배에게 무기로 맞선다',auto:true,result:'당신은 무기를 들고 길을 막은 자를 향해 섰다.',next:'@resume'}]};
const COR59_GUARD={id:'P59GUARD',title:'검문소에서 요구한 사적인 돈',region:'도시 성문 앞 검문소',type:'법과 평판',
 text:'검문소의 한 경비병이 짐을 다시 열어 보라고 한다. 서류에는 문제가 없다. 그런데 그는 도장을 내리찍지 않은 채 작은 금화 주머니를 바라본다. 옆의 동료 경비병은 이쪽을 보고도 시선을 돌린다.\n\n“줄을 빨리 통과하고 싶으면 수고비쯤은 있겠지.” 경비병은 기록에도 없는 액수를 요구한다.\n\n그의 행동이 정당하다는 뜻은 아니다. 하지만 제복 입은 사람에게 손을 대면, 누가 먼저 잘못했는지와 별개로 당신의 이름이 경비대 기록에 남을 수 있다.',
 choices:[{text:'분쟁을 피하기 위해 3G를 건넨다',auto:true,ok:{gold:-3},result:'그는 기록 없이 금화를 받고 통행을 허락했다. 누군가의 사적인 부정이었을 뿐 정식 통행료가 아니었다.',next:'@resume'},
 {text:'금품 요구를 거절하고 정식 기록을 요구한다',stat:'speech',diff:3,success:'당직 서기가 장부를 들고 나오자 경비병은 마지못해 서류에 도장을 찍었다.',fail:'검문이 길어졌다. 결국 들어왔지만 그 경비병은 당신의 이름을 기억하겠다고 중얼거렸다.',ok:{reputation:{guard:1}},no:{reputation:{guard:-1}},next:'@resume'},
 {text:'제복 입은 경비병에게 무력으로 맞선다',auto:true,result:'무기를 꺼내 드는 순간 주변 사람들이 비명을 질렀다.',next:'@resume'}]};
const COR59_GUARD_BATTLE={id:'P59GUARDFIGHT',title:'검문소에서의 무장 충돌',region:'도시 성문 앞',type:'자동전투',enemyType:'cor59_guard',text:'경비병이 검을 뽑아 들자 주위 사람들이 달아난다. 그가 부당하게 돈을 요구했다 해도, 공식 경비 임무 중인 사람을 공격한 사실까지 사라지지는 않는다.\n\n이 싸움에서 빠져나가더라도 경비대에는 당신에 대한 불리한 보고가 남을 수 있다.',choices:[]};
const COR59_THUG_BATTLE={id:'P59THUGFIGHT',title:'장터 뒷골목의 몸싸움',region:'시장 뒤편 골목',type:'자동전투',enemyType:'cor59_thug',text:'길을 막은 불량배가 몽둥이를 휘두른다. 시장의 소음이 멀어지는 사이, 좁은 골목에서 짧고 위태로운 공방이 시작된다.\n\n승리하면 몸을 지킬 수 있지만, 여기서 상처를 입으면 다음 모험까지 영향을 받는다.',choices:[]};
for(const ev of [COR59_SHOP,COR59_DRUNK,COR59_THUG,COR59_GUARD,COR59_GUARD_BATTLE,COR59_THUG_BATTLE]){if(EVENT_MAP[ev.id])throw Error('COR59 duplicate '+ev.id);EVENTS.push(ev);EVENT_MAP[ev.id]=ev;}
COR11_ENEMIES.cor59_guard={name:'금품을 요구한 경비병',hp:4,damage:2,loot:0};
COR11_ENEMIES.cor59_thug={name:'몽둥이를 든 불량배',hp:3,damage:1,loot:2};
COR18_DEFAULT_ENEMIES.cor59_guard={tier:2,behavior:'trained'};
COR18_DEFAULT_ENEMIES.cor59_thug={tier:1,behavior:'trained'};
// Suppress loot rolls for a law enforcement encounter: assault has consequences, not loot farming.
const cor59OldDrop=cor20EquipmentDrop;
cor20EquipmentDrop=function(def,b){if(b?.enemyId==='cor59_guard')return null;return cor59OldDrop(def,b);};
function cor59MarketOpen(){
 if(!state?.route||!['capital','village','road'].includes(cor16Where().id)||state.flags?.cor59Declined)return false;
 const x=state.cor59Market;
 if(x&&x.route===state.route&&x.place===cor16Where().id&&x.at===state.days)return true;
 // Old v0.0.58 saves can finish an already-discovered road-trader encounter.
 return !x&&cor16Where().id==='road'&&cor58MerchantOpen();
}
const cor59OldMarketInfo=cor47MarketInfo;
cor47MarketInfo=function(route,place){if(!cor59MarketOpen()||route!==state.route||place!==cor16Where().id)return null;return cor58PrevMarketInfo(route,place);};
function cor59LowStock(id){const v=ITEM_MAP[id];return !!v&&(v.kind==='consumable'||v.kind==='gear'&&!v.unique&&v.rarity==='일반');}
function cor59GearTier(id){
 const x=ITEM_MAP[id];if(!x||x.kind!=='gear')return 0;
 // Base weapon/armor capabilities, not an invented rarity tier for all items.
 if(x.slot==='weapon'&&(/장검|철퇴|손도끼|사냥창|강철|장궁|산행 사냥칼|사냥꾼의 활/.test(x.name)))return 2;
 if(x.slot==='body'&&(/사슬|판금|플레이트|재봉한 여행갑옷/.test(x.name)))return 2;
 return x.price>18?2:1;
}
const cor59OldCatalogue=cor47Catalogue;
cor47Catalogue=function(){
 if(!state||!cor59MarketOpen())return [];
 const place=cor16Where().id;
 if(place==='road')return cor59OldCatalogue(); // roaming trader can have better ordinary wares
 const market=cor47MarketInfo(state.route,place);if(!market)return [];
 const e=state.cor59Market;
 const seed=(state.runId||'legacy')+'|'+state.route+'|'+place+'|'+(e?.at||state.days);
 const all=[...new Set([...market.core,...market.other,'IT-W01','IT-B01','IT-F01','IT-H01','IT-C01','IT-C02'])].filter(cor59LowStock);
 const p=cor58Progress();
 // No permanently fixed catalog. A few basic items and an occasional early-tier 2.
 const pool=[];
 for(const id of all){const b=ITEM_MAP[id];if(b.kind==='gear'){
  const tier=cor59GearTier(id);
  if(tier>=2){if(b.price>21)continue;const prob=Math.round(1+Math.min(4,p*4));if(cor47Hash(seed+'|t2|'+id)%100>=prob)continue;}
  else if(b.price>14)continue;
  else if(cor47Hash(seed+'|gear|'+id)%100>=35)continue;
 }else if(cor47Hash(seed+'|cons|'+id)%100>=55)continue;
 pool.push({id,key:cor47Hash(seed+'|rank|'+id)});
 }
 const gear=pool.filter(x=>ITEM_MAP[x.id].kind==='gear').sort((a,b)=>a.key-b.key).slice(0,3);
 const consumables=pool.filter(x=>ITEM_MAP[x.id].kind==='consumable').sort((a,b)=>a.key-b.key).slice(0,2);
 const offerGear=(cor47Hash(seed+'|gearRoll')%100)>=18;
 return [...(offerGear?gear:[]),...consumables].map(x=>x.id);
};
const cor59OldStock=cor47Stock;
cor47Stock=function(){
 if(!state)return {amounts:{}};
 if(!cor59MarketOpen())return {amounts:{}};
 // A new encounter makes a new small stall, while reopening one encounter cannot reroll.
 state.cor47Stock??={};const key=cor47Key();const session=state.cor59Market?.at??state.days;
 const old=state.cor47Stock[key];
 if(!old||old.cor59Session!==session){const amounts={};for(const id of cor47Catalogue())amounts[id]=ITEM_MAP[id]?.kind==='consumable'?2:1;state.cor47Stock[key]={epoch:cor47Epoch(),cor59Session:session,amounts};}
 return state.cor47Stock[key];
};
// No persistent market shortcut or story-button bypass: only a discovered encounter grants shopping.
const cor59OldHub=cor16RenderHub;
cor16RenderHub=function(list){
 cor59OldHub(list);
 for(const b of [...list.querySelectorAll('button.cor16-hub-choice')])if(b.textContent.includes('왕도 시장을 둘러본다'))b.remove();
 if(['capital','village'].includes(cor16Where().id))for(const b of list.querySelectorAll('button.cor16-hub-choice'))if(b.textContent.includes('길과 숲을 탐험한다')){const hint=b.querySelector('span');if(hint)hint.textContent='야생 괴물보다 도시 사람들과의 우연한 분쟁·상점·일상 사건을 만납니다.';}
 if(!cor59MarketOpen()&&['capital','village'].includes(cor16Where().id)){
 const p=document.createElement('p');p.className='cor16-travel-note';p.textContent='장터가 열려 있더라도 오늘 물건을 내놓은 상인을 반드시 만나는 것은 아닙니다. 골목을 탐색해 보세요.';list.appendChild(p);
 }
};
const cor59OldRender=renderGame;
renderGame=function(){cor59OldRender();if(state){$('btn-shop')?.classList.toggle('hide',!(state.event==='E003'&&cor59MarketOpen()&&!state.pending));}};
const cor59OldRenderShop=renderShop;
renderShop=function(){if(!cor59MarketOpen())return notify('지금은 거래할 상인을 만나지 못했습니다.');return cor59OldRenderShop();};
function cor59StartFight(eid){
 if(!requireFresh()||!state||state.pending||state.combat||!['P59GUARD','P59THUG'].includes(state.event))return;
 const isGuard=eid==='P59GUARDFIGHT';
 if(isGuard){state.reputation.guard=clamp((state.reputation.guard||0)-2,-5,5);if(!state.rumors.includes('검문소 무장 충돌'))state.rumors.push('검문소 무장 충돌');logText('[법과 평판] 경비병에게 무력을 사용해 경비대 평판 -2.');}
 else logText('[골목] 불량배의 요구에 무기를 들고 맞섰다.');
 state.event=eid;state.days++;
 if(!state.eventsSeen.includes(eid))state.eventsSeen.push(eid);
 cor16Travel().activeEvent=eid;
 state.combat=cor18CombatInit(eid);
 if(!state.combat)throw Error('missing encounter opponent '+eid);
 if(!commit())return;renderGame();
}
const cor59OldApplyChoice=applyChoice;
applyChoice=function(index){
 if(state&&!state.pending&&!state.combat){
 if(state.event==='P59GUARD'){
  if(index===0&&state.gold<30)return notify('30G가 없어 돈을 건넬 수 없습니다. 다른 방법을 골라야 합니다.');
  if(index===2)return cor59StartFight('P59GUARDFIGHT');
 }
 if(state.event==='P59THUG'){
  if(index===0&&state.gold<20)return notify('20G가 없어 돈을 건넬 수 없습니다.');
  if(index===2)return cor59StartFight('P59THUGFIGHT');
 }
 }
 return cor59OldApplyChoice(index);
};
const cor59OldWander=cor16Wander;
cor16Wander=function(type){
 if(!requireFresh()||!state||state.pending||state.event!=='V100')return;
 if(state.days>=COR39_PACING.roamingCloses)return cor58PrevWander(type);
 const place=cor16Where(),id=cor99UrbanPick(place.id,type);
 if(id){
   if(id==='P59SHOP'){
    state.flags??={};state.flags.cor101RecentMarket={place:place.id,day:state.days+1};
     state.flags.cor104ShopVisits??={};state.flags.cor104ShopVisits[place.id]=(state.flags.cor104ShopVisits[place.id]||0)+1;
    state.cor59Market={route:state.route,place:place.id,at:state.days+1};state.flags.cor59Declined=false;
    state.cor58Trader=null;
   }
   cor16GoEvent(id,'free');return;
 }
 // The default explore probability still lets the road contain wild/hostile encounters.
 // Avoid the v0.0.58 trader second chance: encounter slots are already drawn above.
 return cor58PrevWander(type);
};
window.__COR59_QA__=()=>({version:VERSION,events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length,marketOpen:state?.route?cor59MarketOpen():false,marketStock:state?.route?cor47Catalogue():[],event:state?.event,day:state?.days,guardReputation:state?.reputation?.guard,audit:audit()});


