let game, selected=-1,pair=-1,mergeSlots=[],selectedReserve=null,confirmOpen=false,recallOpen=false,menuOpen=true,endOpen=false,lastFrame=performance.now(),noticeUntil=0,noticeText='';
let reformArmedSlot=-1,reformTargetSlot=-1; // UI-only pending choice; not saved as a half-complete action
let nextEnemyId=1,nextReserveId=1,logEntries=[];let reserveFilter=0;let vBranchChoice='A',mergeRecipePreference='special'; // UI-only; legacy default preserved
// Read-only presentation state. Excluded from progressSnapshot and battle random stream.
let legendCodexType='archer',legendRevealUntil=0,visualEffectsOn=true;
// v0.48: new runs always exclude exactly one elective class; old saves stay on legacy recruiting rules.
const BAN_OPTIONS=Object.freeze(['crossbow','engineer','scout','dwarf']);
function validBan(id){return BAN_OPTIONS.includes(id)?id:'scout';}
function selectedBan(){return validBan($('banSelect')?.value);}
function availableTypes(){return game?.fusionReworkVersion===1?UNIT_TYPES.filter(x=>REWORK_BASE_IDS.includes(x.id)):game?.recruitRules==='v048'?UNIT_TYPES.filter(x=>x.id!==game.bannedClass):UNIT_TYPES;}
function classAvailable(id){return game?.fusionReworkVersion===1?REWORK_BASE_IDS.includes(id):!!type(id)&&!(game?.recruitRules==='v048'&&game.bannedClass===id);}
// New v1.17 sorties: first five PAID random recruits exclude supply; resumed v1.16 battles retain their 10-recruit guard.
// Preserve the original 2:1 regular-to-mage weights; ban and historical saves stay intact.
function openingPaidRecruit(n){if(game?.fusionReworkVersion===1)return false;return !!game&&game.openingSupplyGuard===true&&game.recruitRules==='v048'&&Number.isInteger(n)&&n>=1&&n<=game.openingSupplyGuardCount;}
function recruitmentWeights(opening=false){if(game?.fusionReworkVersion===1)return REWORK_BASE_IDS.map(id=>({id,weight:1}));const a=availableTypes().filter(t=>!(opening&&t.id==='supply'));return a.map(t=>({id:t.id,weight:game?.recruitRules==='v048'?(t.id==='supply'||t.id==='mage'?1:2):t.p}));}
function refreshRecruitOptions(){
 if(!game)return;
 for(const id of ['conversionClass','ticketClass']){
   const box=$(id),old=box.value,types=availableTypes(),html=types.map(t=>'<option value="'+t.id+'">'+escapeHtml(t.name)+'</option>').join('');
   if(box.dataset.pool!==types.map(t=>t.id).join(',')){box.innerHTML=html;box.dataset.pool=types.map(t=>t.id).join(',');}
   if(types.some(t=>t.id===old))box.value=old;
 }
 const opening=openingPaidRecruit(game.summons+1),w=recruitmentWeights(opening),sum=w.reduce((a,b)=>a+b.weight,0),pct=(id)=>((w.find(x=>x.id===id)?.weight||0)/sum*100);
 $('recruitComposition').textContent=game?.fusionReworkVersion===1?'기본타워 5종 각 20% · 모집 보정 없음 · 등급은 보급강화 확률 적용':game.recruitRules==='v048'?'출전 7종 · 제외 '+type(game.bannedClass).short+(opening?' · 일반 모집 '+(game.summons+1)+'/'+game.openingSupplyGuardCount+'회차 보급조 제외':' · 일반 모집 정상 확률')+' · 공격 병종 각 '+pct('archer').toFixed(2)+'% · 마법 '+pct('mage').toFixed(2)+'% · 보급 '+pct('supply').toFixed(2)+'%':'구버전 이어하기 · 기존 8종 모집 확률 유지 (신규 경기부터 1종 밴)';
 $('summonBtn').title=w.map(x=>type(x.id).short+' '+(x.weight/sum*100).toFixed(2)+'%').join(' · ');
}
function newGame(mapId=currentMap.id,difficulty='normal',banId='scout',stairStage=selectedStage()){const group=STAIR_BY_ID[stairStage]?.group||'n';stairStage=group+'_'+fieldForMap(mapId);difficulty=STAIR_BY_ID[stairStage].base;const rules=difficultyRules(difficulty),growth=growthForNewRun(),runId=makeRunId();const hasMythic=metaProfile?.equipped?.[0]==='gear_mortal_vow_plate'&&metaProfile?.equipped?.[1]==='__TWO_SLOT_RESERVED__';return {normalPressureVersion:1,killSupplyCarry:0,eliteRallyUntil:0,endlessTrialVersion:1,endlessCheckpoint:0,checkpointRhythmVersion:1,stairRulesVersion:2,stairStage:STAIR_BY_ID[stairStage]?stairStage:'n_easy',wave50Cleared:false,frontlineReform:{eligible:hasMythic,used:0},fusionReworkVersion:1,legendCraftedCountRework:0,openingSupplyGuard:false,openingSupplyGuardCount:0,fusionBalanceVersion:1,engineerProjectileRecoveryVersion:1,legendOverkillRecoveryVersion:1,version:105,mapRewardRuleVersion:1,engineerSupportRuleVersion:0,specialSynergyVersion:1,specialBalanceVersion:1,mageLegendBalanceVersion:1,legendAidRuleVersion:1,legendAidGranted:false,endlessCurveVersion:2,endlessVeterancy:((difficulty==='extreme'||['vh','x'].includes(STAIR_BY_ID[stairStage]?.group))?(metaProfile.endlessVeterancy||0):0),endlessDrillEnabled:true,endlessTierResearch:[0,0,0,0,0,0,0],easyMidPressureScale:.25,layoutVersion:'split32',hordeRulesEnabled:true,metaRunId:runId,combatLedger:blankCombatLedger(),runMissions:newRunMissions(runId),fieldTraits:{enabled:false,version:1,slots:[]},growth,recruitRules:'v120',bannedClass:null,legendHistory:{},difficulty:DIFFICULTIES[difficulty]?difficulty:'normal',supplyResearch:0,mapId,status:'playing',seed:(Date.now()>>>0),quickSpeedEnabled:true,waveCadenceSeconds:36,wave:0,untilNext:32,elapsed:0,waveStarts:0,supply:supplyWhole(Math.max(500,rules.startingSupply)*growth.startingSupply+(growth.flatStart||0)),summons:0,kills:0,bossKills:0,danger:0,speed:1,units:INIT.map(u=>({...u,cd:0})),reserveExpansion:0,reserves:[],tickets:{2:0,3:0,4:0},choiceTokens:0,conversionTokens:0,conversionUses:0,tierResearch:[0,0,0,0,0,0,0],enemies:[],shots:[],fx:[],waves:[],bossRewardCount:0,eliteKills:0,enemyCap:200,spawned:0,bossSkillsUsed:0};}
function rng(){game.seed=(Math.imul(1664525,game.seed)+1013904223)>>>0;return game.seed/4294967296;}
function rint(a,b){return a+Math.floor(rng()*(b-a+1));}
function type(id){return UNIT_TYPES.find(u=>u.id===id)||REWORK_UPPER_TYPES[id]||REWORK_LEGEND_TYPES[id]||SPECIAL_TYPES[id]||null;}
function pathAt(progress,lane='boss'){
 const route=ROUTES[lane]||ROUTES.boss,len=route.length;
 let n=((progress%len)+len)%len;
 for(const g of route.seg){if(n>=g.s&&n<g.s+g.d){const t=(n-g.s)/g.d;return [g.a[0]+(g.b[0]-g.a[0])*t,g.a[1]+(g.b[1]-g.a[1])*t];}}
 return route.points[0];
}
function enemyPoint(e){return pathAt(e.p,e.lane||'boss');}
function enemyCircuit(e){return ROUTES[e?.lane||'boss']?.length||TRACKLEN;}
function routeCompletion(e){return e.p/enemyCircuit(e);}
function nearOnMap(a,b,d){const aa=enemyPoint(a),bb=enemyPoint(b);return Math.hypot(aa[0]-bb[0],aa[1]-bb[1])<d;}

function cap(n){return Math.max(0,Math.min(1,n));}
function showToast(msg){noticeText=msg;noticeUntil=performance.now()+2300;const t=$('toast');t.textContent=msg;t.classList.add('on');}
function addLog(msg){logEntries.unshift(msg);if(logEntries.length>6)logEntries.pop();$('log').innerHTML=logEntries.map(a=>'<div>'+escapeHtml(a)+'</div>').join('');}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
// All spendable expedition balances and prices are multiples of 10 engine ticks = 1 supply.
// Sub-unit kill accrual is a separate, non-spendable remainder; it is preserved across saves.
function supplyText(v){return Number.isFinite(v)?Math.floor((v+1e-8)/10).toLocaleString("ko-KR",{maximumFractionDigits:0}):"—";}
function supplyWhole(v){return Number.isFinite(v)?Math.max(0,Math.round(v/10)*10):v;}
function supplyDown(v){return Math.max(0,Math.floor((v+1e-8)/10)*10);}
function killSupplyCredit(raw){const total=Math.max(0,raw)+(game.killSupplyCarry||0),credit=supplyDown(total);game.killSupplyCarry=Math.max(0,total-credit);return credit;}
function getCost(){return 100;}
function freeSlots(){return POS.map((p,i)=>i).filter(i=>!isSlotBlocked(i)&&!game.units.some(u=>u.slot===i));}
function pickType(opening=false){const w=recruitmentWeights(opening),total=w.reduce((s,t)=>s+t.weight,0);let n=rng()*total;for(const t of w){n-=t.weight;if(n<0)return t.id;}return w[w.length-1].id;}

// v0.46: independent recruit TIER odds, NOT legendary hero appearance odds.
// Exact endpoints: Level 0 = 100/0/0/0/0; Level 20 = 30/52.5/12.5/4/1.
// Tier IV begins at level 14; direct Tier V at level 18.
// Anchors are [level, I, II, III, IV, V]. Interpolate all intermediate levels.
const SUPPLY_CHANCE_ANCHORS=[
 [0,100,0,0,0,0],
 [5,85,14,1,0,0],
 [10,62,33,5,0,0],
 [13,51,39,10,0,0],
 [14,48,40,11.5,.5,0],
 [15,45,42,12,1,0],
 [17,38,46.5,12.5,3,0],
 [18,35,49,12.5,3.25,.25],
 [20,30,52.5,12.5,4,1]
];
function supportOdds(level=game?.supplyResearch||0){if(game?.fusionReworkVersion===1)return reworkOdds(level);
 const lv=Math.max(0,Math.min(20,Math.floor(+level||0)));
 const hi=SUPPLY_CHANCE_ANCHORS.findIndex(a=>a[0]>=lv);
 if(hi===0)return SUPPLY_CHANCE_ANCHORS[0].slice(1);
 const low=SUPPLY_CHANCE_ANCHORS[hi-1],high=SUPPLY_CHANCE_ANCHORS[hi],t=(lv-low[0])/(high[0]-low[0]);
 const odds=low.slice(1).map((n,i)=>+(n+(high[i+1]-n)*t).toFixed(3));
 odds[4]=Math.max(0,+(100-odds[0]-odds[1]-odds[2]-odds[3]).toFixed(3));
 return odds;
}
// Retain proven v0.45 upgrade cost curve: 20 upgrades cost 2,620 supply, 40 -> 222.
const RECRUIT_RESEARCH_STEPS=Object.freeze([0,2,4,6,8,10,12,14,16,18,20]);
function unifiedUpgradeRules(){return game?.endlessTrialVersion===1&&game?.stairRulesVersion===2;}
function recruitResearchDisplay(lv=game.supplyResearch){return unifiedUpgradeRules()?RECRUIT_RESEARCH_STEPS.filter(x=>x<=lv).length-1:lv;}
function recruitResearchMax(){return unifiedUpgradeRules()?10:20;}
function recruitResearchNext(){return unifiedUpgradeRules()?(RECRUIT_RESEARCH_STEPS.find(x=>x>game.supplyResearch)??20):Math.min(20,game.supplyResearch+1);}
function supplyUpgradeCost(){const lv=game.supplyResearch;if(lv>=20)return Infinity;if(!unifiedUpgradeRules())return supplyWhole(40+8*lv+10*Math.floor(lv/5));return [70,100,130,160,190,220,250,280,330,370][recruitResearchDisplay()]??Infinity;}
function upgradeSupply(){if(!game||game.status!=='playing'||menuOpen||endOpen||game.supplyResearch>=20)return false;
 const price=supplyUpgradeCost();if(game.supply<price){showToast('보급이 부족합니다.');return false;}
 game.supply-=price;game.supplyResearch=recruitResearchNext();showToast('모집 확률 강화 '+recruitResearchDisplay()+'/'+recruitResearchMax()+' · 지원 등급 확률 상승');addLog('모집 확률 강화 '+recruitResearchDisplay()+'/'+recruitResearchMax()+' · 보급 -'+supplyText(price));sfx('upgrade');save(false);refreshUI();return true;}
function pickTier(){let n=rng()*100;const odds=supportOdds();for(let i=0;i<5;i++){n-=odds[i];if(n<0)return i+1;}return 5;}
// v0.65 sale: recognize the paid cost OR a support-ticket's ordinary recruitment cost
// at redemption time; preserve investment through all merges, including special units.
// A discount, if ever introduced, must record its *actual paid* cost.
// Tiers I..VI: 70%, 65%, 60%, 55%, 50%, 45%; always floor to whole supply.
const SELL_REFUND_RATE=Object.freeze([0,.70,.65,.60,.55,.50,.45]);
function sellRefund(u){
 const tier=Math.floor(Number(u?.tier));
 const amount=Number(u?.invested);
 if(!Number.isInteger(tier)||tier<1||tier>6||!Number.isFinite(amount)||amount<=0)return 0;
 return supplyDown(amount*SELL_REFUND_RATE[tier]);
}
function sellReserve(id,quiet=false){if(!game||game.status!=='playing'||menuOpen||endOpen||confirmOpen||recallOpen)return false;
 const idx=game.reserves.findIndex(v=>v.id===id);if(idx<0)return false;
 const u=game.reserves.splice(idx,1)[0],refund=sellRefund(u);game.supply+=refund;
 if(selectedReserve===id)selectedReserve=null;
 addLog(type(u.type).short+' '+toRoman(u.tier)+' 대기 해산 · 보급 +'+supplyText(refund));
 if(!quiet){showToast('대기 부대 해산 · 보급 +'+supplyText(refund));sfx('sell');save(false);refreshUI();}return true;}

// v0.34: retain the v0.33 A4 recruitment bias unchanged; late-wave spawn-rate change is map-specific and does not alter enemies per wave.
function economyCompletionType(tier,opening=false){
 if(tier>4||tier<1)return null;
 const req=requiredMergeCount(tier);
 const freq=new Map();
 for(const u of [...game.units,...game.reserves]){
  if(u.tier!==tier||u.type==='supply'&&tier===5)continue;
  freq.set(u.type,(freq.get(u.type)||0)+1);
 }
 const qualified=availableTypes().filter(u=>(!opening||u.id!=='supply')&&(freq.get(u.id)||0)>=req-1);
 if(!qualified.length)return null;
 qualified.sort((a,b)=>(freq.get(b.id)||0)-(freq.get(a.id)||0)||(game.recruitRules==='v048'?((b.id==='supply'||b.id==='mage'?1:2)-(a.id==='supply'||a.id==='mage'?1:2)):b.p-a.p));
 return qualified[0].id;
}
function summon(tier=null,fixed=null,free=false,nominalInvestment=0){if(game?.fusionReworkVersion===1&&free)fixed=null;
 if(!game||game.status!=='playing'||endOpen||confirmOpen||recallOpen)return false;
 if(game.reserves.length>=reserveCapacity()){showToast('지원군 대기 목록이 가득 찼습니다. 먼저 배치하세요.');return false;}
 if(fixed&&!classAvailable(fixed)&&!(game.fusionReworkVersion===1&&(tier===3||tier===4)))return false;
 let invested=free?(Number.isFinite(nominalInvestment)?Math.max(0,nominalInvestment):0):0;if(!free){const price=getCost();if(game.supply<price){showToast('보급이 부족합니다.');return false;}game.supply-=price;game.summons++;invested=price;
   if(game.fusionReworkVersion!==1&&game.summons%8===0&&game.conversionUses+game.conversionTokens<4){game.conversionTokens=Math.min(2,game.conversionTokens+1);}}
 const opening=(!free&&!fixed&&openingPaidRecruit(game.summons));const drawn=fixed||pickType(opening);if(tier==null)tier=pickTier();const backed=(game.fusionReworkVersion!==1&&!free&&!fixed&&game.summons%4===0)?economyCompletionType(tier,opening):null;const id=game.fusionReworkVersion===1&&tier>=3?REWORK_UPPER_IDS[Math.floor(rng()*REWORK_UPPER_IDS.length)]:backed||drawn;const reserveId=nextReserveId++;const vBranch=game.fusionReworkVersion===1?null:tier===5?(rng()<.5?'A':'B'):null;game.reserves.push({id:reserveId,type:id,tier,vBranch,invested});sfx('summon');
 addLog(type(id).short+' '+toRoman(tier)+(tier===5?'-'+vBranch:'')+'등급 대기 전력 도착');showToast(type(id).short+' '+toRoman(tier)+(tier===5?'-'+vBranch:'')+'등급 대기 등록 · 직접 배치');save(false);refreshUI();return true;
}
// v0.36 opt-in economy: never rerolls the RNG, never creates a unit, never changes tier.
// A single correction consumes one earned token plus supply; no refunds of that fee.
function conversionPrice(tier){return tier===1?20:tier===2?40:Infinity;}
function convertReserve(id,targetType){
 if(game?.fusionReworkVersion===1){showToast('신규 무보정 모집 규칙에서는 전환권이 없습니다.');return false;}
 if(!game||game.status!=='playing'||menuOpen||endOpen||confirmOpen||recallOpen)return false;
 const u=game.reserves.find(x=>x.id===id);
 if(!u||!classAvailable(targetType)||u.type===targetType||![1,2].includes(u.tier))return false;
 const price=conversionPrice(u.tier);
 if(game.conversionTokens<1||game.supply<price)return false;
 const prev=type(u.type).short;game.supply-=price;game.conversionTokens--;game.conversionUses++;
 u.type=targetType;addLog('대기 '+toRoman(u.tier)+' '+prev+' → '+type(targetType).short+' · 전환권 1장 · 보급 -'+supplyText(price));
 showToast(type(targetType).short+' 병종 전환 성공 · 등급·투자액 유지');sfx('upgrade');save(false);refreshUI();return true;
}
// v0.37: purely read-only planning. This never recruits, changes RNG, or executes a conversion.
// Field and reserve materials are shown separately: reserve materials must be deployed first.
function conversionForecast(queued,targetType){if(game?.fusionReworkVersion===1)return {valid:false,reason:'신규 체계는 확률 보정 및 병종 전환권을 사용하지 않습니다.'};
 if(!queued)return {valid:false,reason:'대기 지원군을 선택하면 전환 전후 합성 재료를 비교합니다.'};
 if(![1,2].includes(queued.tier))return {valid:false,reason:'Ⅰ·Ⅱ등급 부대만 전환 가능합니다.'};
 if(!type(targetType))return {valid:false,reason:'전환할 병종을 선택해 주세요.'};
 if(queued.type===targetType)return {valid:false,reason:'선택한 병종과 현재 병종이 같습니다.'};
 const req=requiredMergeCount(queued.tier);
 const others=game.units.concat(game.reserves.filter(u=>u.id!==queued.id));
 const fromCount=others.filter(u=>u.tier===queued.tier&&u.type===queued.type).length;
 const fieldCount=game.units.filter(u=>u.tier===queued.tier&&u.type===targetType).length;
 const reserveCount=game.reserves.filter(u=>u.id!==queued.id&&u.tier===queued.tier&&u.type===targetType).length;
 const before=fromCount+1,targetTotal=fieldCount+reserveCount+1;
 const immediatelyReady=(fieldCount>=req-1)&&freeSlots().length>0;
 const sourceLost=Math.floor(before/req)>Math.floor(fromCount/req);
 const cost=conversionPrice(queued.tier),reserveAfter=game.supply-cost;
 const flags=[];
 if(sourceLost)flags.push('원래 병종도 합성 재료 '+req+'개에 도달하던 상황입니다. 기존 조합을 깨뜨립니다.');
 if(!immediatelyReady)flags.push(targetTotal>=req?'대기 재료 배치나 합성 정리가 필요합니다.':'이번 전환만으로 합성 재료가 완성되지 않습니다.');
 if(!freeSlots().length)flags.push('빈 진지가 없습니다. 먼저 합성·철수로 배치 공간을 확보하세요.');
 if(reserveAfter<getCost())flags.push('전환 후 보급이 다음 유료 모집 비용보다 적습니다.');
 return {valid:true,from:queued.type,to:targetType,tier:queued.tier,req,sourceCountBefore:before,sourceCountAfter:fromCount,fieldCount,reserveCount,targetTotal,immediatelyReady,sourceLost,cost,reserveAfter,flags};
}
function renderConversionForecast(queued,targetType){
 const el=$('conversionForecast');if(!el)return;
 const p=conversionForecast(queued,targetType);
 if(!p.valid){el.textContent=p.reason;return;}
 const field=p.fieldCount+'개 진지 · '+p.reserveCount+'개 다른 대기';
 const headline=p.immediatelyReady?'전환 후 바로 합성 재료가 충족될 수 있음':'전환 직후 바로 합성되는 상태는 아님';
 const notes=p.flags.map(t=>'<div class="forecastWarning">• '+escapeHtml(t)+'</div>').join('');
 el.innerHTML='<div><strong>'+escapeHtml(type(p.from).short)+' → '+escapeHtml(type(p.to).short)+' · '+toRoman(p.tier)+'</strong></div>'+
  '<div class="'+(p.immediatelyReady?'forecastPositive':'')+'">'+escapeHtml(headline)+'</div>'+
  '<div>목표 병종 '+p.targetTotal+'/'+p.req+'개 ('+field+' + 전환 1개)</div>'+
  '<div>원래 병종 '+p.sourceCountBefore+' → '+p.sourceCountAfter+'개 · 보급 '+supplyText(game.supply)+' → '+supplyText(p.reserveAfter)+'</div>'+notes+
  '<div>참고: 재료 수만 계산하며 사거리·상성·시너지·승률은 예측하지 않습니다.</div>';
}
function updateConversionUI(canPlay,queued){
 const tokens=game.conversionTokens||0;
 $('conversionCount').textContent=tokens+' / 2권';
 const target=$('conversionClass').value;
 const eligible=!!queued&&[1,2].includes(queued.tier),price=eligible?conversionPrice(queued.tier):0;
 const same=eligible&&queued.type===target;
 $('conversionBtn').disabled=!canPlay||!eligible||!tokens||game.supply<price||same||!classAvailable(target);
 $('conversionBtn').textContent=eligible?'전환권 1장 + 보급 '+supplyText(price)+' 사용':'대기 Ⅰ·Ⅱ등급 선택 필요';
 renderConversionForecast(queued,target);
 $('conversionStatus').textContent=!queued?'대기 지원군을 선택해 주세요.':!eligible?'Ⅲ·Ⅳ등급은 전환할 수 없습니다.':same?'이미 해당 병종입니다.':!tokens?'전환권 부족: 유료 모집 8회마다 1장, 경기당 최대 4장':game.supply<price?'보급 부족: '+supplyText(price)+' 필요':'현재 '+type(queued.type).short+' → '+(type(target)?.short||'선택 없음')+' · 실제 전환은 버튼 확정 시 수행';
}
function deployReserve(slot){
 if(selectedReserve==null||isSlotBlocked(slot)||getUnit(slot)||menuOpen||endOpen||confirmOpen||recallOpen||game.status!=='playing')return false;
 const i=game.reserves.findIndex(x=>x.id===selectedReserve);if(i<0){selectedReserve=null;return false;}
 const u=game.reserves.splice(i,1)[0];game.units.push({slot,type:u.type,tier:u.tier,vBranch:u.vBranch||null,cd:0,invested:u.invested||0,...(u.tier===6?{heroName:u.heroName,heroVariant:u.heroVariant,heroRecipe:u.heroRecipe}:{})});towerTraceCreate(game.units.at(-1));
 addLog(type(u.type).short+' '+toRoman(u.tier)+'등급 · 진지 '+(slot+1)+' 수동 배치');
 selectedReserve=null;selected=slot;pair=-1;mergeSlots=[];touchPreviewSlot=-1;touchPreviewKey='';applyRunMissions();save(false);refreshUI();return true;
}
const LEGEND_ENHANCE_COSTS=Object.freeze([10000,20000,30000,45000,65000]);
function legendEnhanceMax(){return unifiedUpgradeRules()?3:5;}
function legendEnhanceStep(){return unifiedUpgradeRules()?10:6;}
function legendEnhanceLevel(u){return u?.tier===6&&REWORK_LEGEND_IDS.includes(u.type)&&Number.isInteger(u.legendEnhance)&&u.legendEnhance>=0&&u.legendEnhance<=legendEnhanceMax()?u.legendEnhance:0;}
function legendEnhanceMultiplier(u){return game?.fusionReworkVersion===1?1+legendEnhanceStep()/100*legendEnhanceLevel(u):1;}
function legendEnhanceCost(u){return (unifiedUpgradeRules()?[3000,6500,12000]:LEGEND_ENHANCE_COSTS)[legendEnhanceLevel(u)]??Infinity;}
function legendEnhanceReady(u){return reserveBatchReady()&&(!unifiedUpgradeRules()||endlessInvestmentUnlocked())&&game.fusionReworkVersion===1&&!!u&&game.units.includes(u)&&u.tier===6&&REWORK_LEGEND_IDS.includes(u.type)&&legendEnhanceLevel(u)<legendEnhanceMax()&&Number.isFinite(game.supply)&&game.supply>=legendEnhanceCost(u);}
function enhanceLegend(slot){if(!Number.isInteger(slot))return false;const u=getUnit(slot);if(!legendEnhanceReady(u))return false;const cost=legendEnhanceCost(u);game.supply-=cost;u.legendEnhance=legendEnhanceLevel(u)+1;addLog('전설 개별 강화 · '+type(u.type).short+' +'+u.legendEnhance+' · 보급 -'+supplyText(cost));showToast(type(u.type).short+' +'+u.legendEnhance+'강 · 기본 피해 +'+(u.legendEnhance*legendEnhanceStep())+'%');sfx('upgrade');save(false);refreshUI();return true;}
function legendEnhanceMarkup(){const u=selectedReserve==null&&selected>=0?getUnit(selected):null;if(!u||u.tier!==6||!REWORK_LEGEND_IDS.includes(u.type))return '';if(unifiedUpgradeRules()&&!endlessInvestmentUnlocked())return '<div class="micro">전설 개별 강화 · 50공세 정복 후 51공세부터 가능</div>';const lv=legendEnhanceLevel(u),cost=legendEnhanceCost(u),support=['legend_04','legend_09'].includes(u.type);return '<div class="micro">전설 개별 강화 · '+escapeHtml(type(u.type).short)+' +'+lv+'/'+legendEnhanceMax()+' · 피해 +'+lv*legendEnhanceStep()+'%'+(support?' · 기본 공속 지원 효과 '+(100+lv*legendEnhanceStep())+'%':'')+' · 해당 원정만 유지 · 강화비 환급 없음</div>'+(lv===legendEnhanceMax()?'<span class="micro">최대 강화 완료</span>':'<button type="button" data-legend-enhance="'+u.slot+'" '+(legendEnhanceReady(u)?'':'disabled')+'>+'+(lv+1)+'강 · 보급 '+supplyText(cost)+' · 피해 +'+(lv+1)*legendEnhanceStep()+'%</button>');}
function groupTier(t){return t<=3?3:t<=5?4:6;}function tierLevel(tier){tier=groupTier(tier);return game.tierResearch[tier]||0;}
function totalTierLevel(tier){tier=groupTier(tier);return tierLevel(tier)+(unifiedUpgradeRules()?(game.endlessTierResearch?.[tier]||0):0);}
function tierBonusPercent(tier){tier=groupTier(tier);return unifiedUpgradeRules()?tierLevel(tier)*6+(game.endlessTierResearch?.[tier]||0)*10:tierLevel(tier)*5;}
function groupLabel(t){return ({3:"Ⅰ~Ⅲ",4:"Ⅳ~Ⅴ",6:"Ⅵ·전설"})[groupTier(t)];}function tierLimit(tier=6){return unifiedUpgradeRules()?(endlessInvestmentUnlocked()?({3:10,4:15,6:20})[groupTier(tier)]:5):5;}
function tierNextPercent(tier){tier=groupTier(tier);return unifiedUpgradeRules()?(tierLevel(tier)>=5?10:6):5;}
// EDL v1.18 separate trial: for NEW sorties only, 3-to-1 and 2-to-1 merges
// have explicit nominal output > sum of source rank power, plus freed slots.
// Old saves stay on their original multipliers through fusionBalanceVersion=0.
const TIER_MERGE_POWER=2.55;const TIER_TWO_POWER=2.16;const TIER_LEGEND_POWER=2.28;const TIER_UPGRADE_STEP=.05;
const V118_TIER_THREE_POWER=3.20, V118_TIER_TWO_POWER=2.28;
const V118_SUPPORT_SPEED_STEP=.10, V118_SUPPORT_RANGE_STEP=15;
function fusionBalanceEnabled(){return game?.fusionBalanceVersion===1;}
// Slow-shot classes get smaller, more frequent shots at the higher grade.
// Aggregate listed/nominal DPS is unchanged by this rhythm conversion.
// It mitigates the high overkill of 2-3 slow towers condensed into one.
function fusionShotRhythm(u){
 if(!fusionBalanceEnabled()||!u||u.tier<=1||u.tier>=6||isSpecial(u))return 1;
 return ['crossbow','engineer','dwarf'].includes(u.type)?Math.pow(1.18,u.tier-1):1;
}
// 3,3,2,2,2 => 72 base tier-I of one type to reach a legendary (without higher-tier tickets).
// Standard grade IV and V are intentionally useful without ever acquiring a legendary.
// General waves 21-45 grow by 0-28%; woods 1788 ordinary enemies receive an additional +25% starting wave 21.
// New v0.97 sortie only. Saved v0.96 sorties preserve historical base damage.
function baseDamageFor(u){const d=type(u?.type)?.dmg||0;let out=game?.specialBalanceVersion===1?(u.type==='formation'?d*19/11:u.type==='runic_marksman'?d*23/20:d):d;if(game?.fusionReworkVersion===1&&u?.tier>=3)out*=({watch_line:1.05,precision_support:1.10,field_engineer:1.02}[u.type]||1);return out*legendEnhanceMultiplier(u);}
function tierScale(tier){if(game?.fusionReworkVersion===1){return (({1:1,2:2.15,3:4.5,4:12.0,5:27.5,5.5:60.0,6:55.0})[tier]||1)*stairTierPower(tier);}const three=fusionBalanceEnabled()?V118_TIER_THREE_POWER:TIER_MERGE_POWER,two=fusionBalanceEnabled()?V118_TIER_TWO_POWER:TIER_TWO_POWER;
 const t2=three,t3=t2*three,t4=t3*two,t5=t4*two;
 return tier>=6?t5*TIER_LEGEND_POWER:tier===5?t5:tier===4?t4:tier===3?t3:tier===2?t2:1;}
function tierDamageBonus(tier){const core=(1+TIER_UPGRADE_STEP*tierLevel(tier))*(game&&validGrowthSnapshot(game.growth)?game.growth.damage:1);const v=game?.endlessCurveVersion===2&&(game?.difficulty==='extreme'||(game?.stairRulesVersion===2&&['vh','x'].includes(STAIR_BY_ID[game?.stairStage]?.group)&&game?.wave>100))?GROWTH.endlessVeterancyMultiplier(game.endlessVeterancy||0,game.wave):1;if(unifiedUpgradeRules())return (1+tierBonusPercent(tier)/100)*(game&&validGrowthSnapshot(game.growth)?game.growth.damage:1)*v*endlessSetDamage(game?.wave||0);return core*(1+((game?.endlessTrialVersion===1?.05:.03)*(game?.endlessDrillEnabled===true?(game.endlessTierResearch?.[tier]||0):0)))*v*endlessSetDamage(game?.wave||0);}
// v0.81 EDL trial: voluntary extreme-endless reinvestment, never affects normal 1-50 or older saves.
// Each +3 percentage points applies to deployed attackers of the chosen tier, including VI legends.
const ENDLESS_BASE_COST=Object.freeze([0,500,700,950,1450,2300,3500]);
function endlessInvestmentUnlocked(){return !!game&&game.endlessDrillEnabled===true&&(game.endlessTrialVersion===1||game.difficulty==='extreme'||(game.stairRulesVersion===2&&['vh','x'].includes(STAIR_BY_ID[game.stairStage]?.group)))&&(game.endlessTrialVersion===1&&game.stairRulesVersion===2?game.wave50Cleared===true&&game.wave>=51:game.wave>=75)&&game.status==='playing';}
function endlessInvestmentCost(tier){tier=groupTier(tier);if((!Number.isInteger(tier)&&tier!==5.5)||tier<1||tier>6)return Infinity;const lv=game?.endlessTierResearch?.[tier]||0;if(game?.endlessTrialVersion===1&&lv>=(unifiedUpgradeRules()?tierLimit(tier)-5:12))return Infinity;const revised=game?.endlessTrialVersion===1&&game?.stairRulesVersion===2;return Math.ceil((({3:750,4:2000,5.5:2750,6:4500})[tier])*(revised?Math.pow(1.26,Math.min(lv,7))*Math.pow(1.18,Math.max(0,lv-7)):Math.pow(game?.endlessTrialVersion===1?1.30:1.85,lv))*(revised?1.20:1)/10)*10;}
// Current four-invasion rule: price is fixed by tier and purchase count, never by wave.
function endlessInvestmentReserve(){if(game?.endlessTrialVersion===1&&game?.stairRulesVersion===2)return 0;return game?.endlessTrialVersion===1?Math.max(1200,(game?.fusionReworkVersion===1&&REWORK_LEGEND_IDS.every(id=>game.legendHistory?.[id]?.length)?0:legendForgeCost())+500):Math.max(20000,legendForgeCost()+6000);}
function purchaseEndlessInvestment(tier){tier=groupTier(tier);
 if(!endlessInvestmentUnlocked()||menuOpen||endOpen||confirmOpen||recallOpen||(!Number.isInteger(tier)&&tier!==5.5)||tier<1||tier>6)return false;
 if(unifiedUpgradeRules()&&tierLevel(tier)<5)return false;
 const hasAttacker=game.units.some(u=>u.tier===tier&&(type(u.type)?.dmg||0)>0);
 if(!hasAttacker&&!unifiedUpgradeRules()){showToast('현재 공격 기물이 없는 등급입니다.');return false;}
 const cost=endlessInvestmentCost(tier),reserve=endlessInvestmentReserve();
 if(!Number.isFinite(cost)||game.supply<cost+reserve){showToast(!Number.isFinite(cost)?'최대 강화 상태입니다.':reserve>0?'잔여 보급 '+supplyText(reserve)+'을 보존한 뒤 강화할 수 있습니다.':'강화에 필요한 보급이 부족합니다.');return false;}
 game.supply-=cost;game.endlessTierResearch[tier]=(game.endlessTierResearch[tier]||0)+1;
 addLog(groupLabel(tier)+' '+(unifiedUpgradeRules()?'전체 강화 '+totalTierLevel(tier)+'/'+tierLimit(tier):'전술 강화 '+game.endlessTierResearch[tier]+'회')+' · 보급 -'+supplyText(cost));
 showToast(toRoman(tier)+'등급 공격 피해 +'+(unifiedUpgradeRules()?tierBonusPercent(tier):game.endlessTierResearch[tier]*(game.endlessTrialVersion===1?5:3))+'%');save(false);refreshUI();return true;
}

function upgradeCost(tier){tier=groupTier(tier);
 // Tier V remains legacy-only; new 5/10/12 combination sorties use I/II/III/IV/VI.
 const base=({3:180,4:600,5.5:850,6:1350})[tier];
 if((!Number.isInteger(tier)&&tier!==5.5)||tier<1||tier>6||!Number.isFinite(base))return Infinity;
 if(unifiedUpgradeRules()&&tierLevel(tier)>=5)return endlessInvestmentUnlocked()?endlessInvestmentCost(tier):Infinity;
 return Math.ceil(base*Math.pow(unifiedUpgradeRules()?1.35:1.60,tierLevel(tier))/10)*10;
}
function upgradeTier(tier){tier=groupTier(tier);
 if(!game||(!Number.isInteger(tier)&&tier!==5.5)||(game.fusionReworkVersion===1?![1,2,3,4,5,5.5,6].includes(tier):tier<1||tier>5)||game.status!=='playing'||endOpen||menuOpen||confirmOpen||recallOpen)return false;
 if(unifiedUpgradeRules()&&tierLevel(tier)>=5)return purchaseEndlessInvestment(tier);
 if(tierLevel(tier)>=5){showToast('해당 등급은 강화 완료입니다.');return false;}
 const price=upgradeCost(tier);if(!Number.isFinite(price)||game.supply<price){showToast('강화할 보급이 부족합니다.');return false;}
 game.supply-=price;game.tierResearch[tier]++;addLog(groupLabel(tier)+' 전체 공격력 강화 '+tierLevel(tier)+'/'+tierLimit(tier)+' · 보급 -'+supplyText(price));
 sfx('upgrade');showToast(groupLabel(tier)+' 공격력 +'+tierBonusPercent(tier)+'%');save(false);refreshUI();return true;
}
function rewardTier(w){return w>=40?4:w>=30?3:2;}

// Keep opening and midgame income; taper by enemy source wave, not current wave.
function lateKillSupplyFactor(w){return game?.endlessTrialVersion===1&&Number.isFinite(w)?(w<=50?.90:.95)*(1-.4*Math.min(100,Math.max(0,w-200))/100)*(1-(STAIR_BY_ID[game?.stairStage]?.group==='vh'?.45:.25)*Math.min(1,Math.max(0,w-200)/100)):1;}
function rewardSupply(w){return supplyWhole(100+Math.floor(w/10)*25);}
function grantBossReward(w){
 // The last boss is the victory condition, not a source of unusable postgame tickets.
 if(w>=50){if(game.endlessTrialVersion!==1||w>=300||w%10!==0)return false;const t=w%50===0?4:3;game.tickets[t]=(game.tickets[t]||0)+1;addLog(w+'공세 보스 격퇴 · '+toRoman(t)+'등급 무작위 지원권 1장');sfx('boss');showToast('보스 격퇴! '+toRoman(t)+'등급 지원권 1장');save(false);return true;}
 const tier=rewardTier(w);game.tickets[tier]=(game.tickets[tier]||0)+1;
 const amount=rewardSupply(w);game.supply+=amount;
 if(w===20||w===40)game.choiceTokens++;
 addLog('보스 보상 '+toRoman(tier)+'등급 무작위 지원권 1장 · 보급 +'+supplyText(amount)+(w===20||w===40?' · 병종 지정권 1장':''));
 sfx('boss');showToast('보스 격퇴! 지원권 '+toRoman(tier)+' 1장 · 보급 +'+supplyText(amount));save(false);return true;
}
function eliteRallyRemaining(){return Math.max(0,(game?.eliteRallyUntil||0)-(game?.elapsed||0));}
function eliteRallyMultiplier(e){return game?.endlessTrialVersion===1&&!e.boss&&!e.elite&&eliteRallyRemaining()>0?1.20:1;}
function grantEliteReward(w=45){
 if(game.endlessTrialVersion===1){game.eliteRallyUntil=game.elapsed+45;addLog(w+'공세 정예 격퇴 · 45초간 일반 마물 피해 +20%');showToast('전열 돌파! 일반 마물 피해 +20% · 45초');if(w!==45){save(false);return;}}
 game.tickets[4]=(game.tickets[4]||0)+1;
 game.supply+=150;
 addLog('45공세 정예 선봉 격퇴 · Ⅳ등급 무작위 지원권 1장 · 보급 +15');
 showToast('45공세 선봉 격퇴! Ⅳ등급 지원권 1장 · 보급 +15');
 save(false);
}
function useTierTicket(tier,specified=false){
 if(!game||game.status!=='playing'||menuOpen||endOpen||confirmOpen||recallOpen||game.reserves.length>=reserveCapacity())return false;
 if(![2,3,4].includes(tier)||(game.tickets[tier]||0)<=0)return false;
 if(specified&&game.choiceTokens<=0)return false;
 let fixed=null;if(specified){fixed=$('ticketClass').value;if(!classAvailable(fixed))return false;}
 // Debit only if new reserve unit is successfully created.
 // A support ticket consumes no supply but confers the resale basis of one
 // ordinary recruit at the *current* recruit price. It does not count as a summon.
 const ordinaryPrice=supplyWhole(Math.min(66,24+Math.floor(game.summons/10)*2));
 if(!summon(tier,fixed,true,ordinaryPrice))return false;
 game.tickets[tier]--;if(specified)game.choiceTokens--;
 addLog('보스 지원권 '+toRoman(tier)+' 사용'+(specified?' · 지정권 사용':''));save(false);refreshUI();return true;
}
function toRoman(n){if(n===5.5)return 'Ⅵ';return ['','Ⅰ','Ⅱ','Ⅲ','Ⅳ','Ⅴ','전설'][n]||'?';}
function getUnit(slot){return game.units.find(u=>u.slot===slot);}
function countUnit(){return game.units.length;}
// A legend identity can be crafted at most once per battle, including after recall/sale.
// A class can therefore yield two different heroes, but never a third or a duplicate.
function legendHistoryFor(typeId){
 const history=game?.legendHistory?.[typeId];
 const ids=Array.isArray(history)?history.filter(v=>v===0||v===1):[];
 const live=(game?.units||[]).concat(game?.reserves||[]).filter(u=>u.tier===6&&u.type===typeId&&u.heroName)
   .map(u=>Number.isInteger(u.heroVariant)?u.heroVariant:Math.max(0,legendPair(typeId).findIndex(h=>h.name===u.heroName)))
   .filter(v=>v===0||v===1);
 return [...new Set(ids.concat(live))];
}

function canCraftLegend(typeId){return legendHistoryFor(typeId).length<2;}

function requiredMergeCount(tier){if(game?.fusionReworkVersion===1)return 2;return tier===3||tier===4||tier===5?2:3;}
// v0.49: each listed recipe has one predetermined output. The first SELECTED unit
// is the recipe owner and remains in its original field slot. Order matters for
// cross-class matches; no generic unrestricted mixing, no magic cross-class recipe.
const LEGEND_CROSS_PARTNERS=Object.freeze({
 archer:['spear','scout'],spear:['archer','dwarf'],
 crossbow:['archer','engineer'],engineer:['spear','crossbow'],
 scout:['archer','dwarf'],supply:['archer','engineer'],
 mage:[],dwarf:['spear','engineer']
});
function legendPartnerNames(t){return t==='mage'?'마법':(LEGEND_CROSS_PARTNERS[t]||[]).filter(id=>classAvailable(id)).map(id=>type(id)?.short||id).join(' 또는 ');}
function legendRecipeFor(a,b){
 if(isSpecial(a)||isSpecial(b))return null;
 if(!a||!b||a===b||a.tier!==5||!type(a.type)||!type(b.type))return null;
 if(a.type==='mage'){
  if(b.type!=='mage'||b.tier!==4)return null;
  const history=legendHistoryFor('mage');
  if(history.length>=2)return null;
  // null variant: must be rolled ONLY upon a successfully confirmed merge.
  // After first craft, the still-missing identity is guaranteed.
  return {typeId:'mage',variant:history.length===1?1-history[0]:null,kind:'mage-five-four',other:'mage',label:'마법 Ⅴ + 마법 Ⅳ'};
 }
 if(b.tier!==5||b.type==='mage')return null;
 let variant=null,kind=null;
 if(a.type===b.type){
  const aa=a.vBranch==='B'?'B':'A',bb=b.vBranch==='B'?'B':'A';
  if(aa!==bb){variant=0;kind='same-opposite';}
 }else if((LEGEND_CROSS_PARTNERS[a.type]||[]).includes(b.type)){
  variant=1;kind='cross';
 }
 if(variant===null||legendHistoryFor(a.type).includes(variant))return null;
 if(!HERO_POOLS[a.type]?.[variant])return null;
 return {typeId:a.type,variant,kind,other:b.type,label:kind==='cross'?type(a.type).short+' Ⅴ + '+type(b.type).short+' Ⅴ':type(a.type).short+' Ⅴ-'+(a.vBranch||'A')+' + '+type(b.type).short+' Ⅴ-'+(b.vBranch||'A')};
}

function legendCraftedCount(){return Object.values(game?.legendHistory||{}).reduce((n,a)=>n+(Array.isArray(a)?new Set(a.filter(v=>v===0||v===1)).size:0),0);}
function legendForgeCost(){return game?.fusionReworkVersion===1?250+Math.max(0,game.legendCraftedCountRework||0)*250:Math.max(0,legendCraftedCount()*750);}

function registerLegend(typeId,variant){
 if(!canCraftLegend(typeId)||legendHistoryFor(typeId).includes(variant))throw Error('duplicate legend identity');
 if(!game.legendHistory||typeof game.legendHistory!=='object')game.legendHistory={};
 game.legendHistory[typeId]=legendHistoryFor(typeId).concat(variant);
}
function legendPair(typeId){return HERO_POOLS[typeId]?.slice(0,2)||[];}
function legendProgress(typeId){
 const f5=game.units.filter(u=>u.type===typeId&&u.tier===5),r5=game.reserves.filter(u=>u.type===typeId&&u.tier===5);
 const f4=game.units.filter(u=>u.type===typeId&&u.tier===4).length,r4=game.reserves.filter(u=>u.type===typeId&&u.tier===4).length;
 return {field:f5.length,waiting:r5.length,total:f5.length+r5.length,fieldA:f5.filter(u=>u.vBranch==='A').length,fieldB:f5.filter(u=>u.vBranch==='B').length,waitingA:r5.filter(u=>u.vBranch==='A').length,waitingB:r5.filter(u=>u.vBranch==='B').length,ivField:f4,ivWaiting:r4,ready:f5.some(u=>u.vBranch==='A')&&f5.some(u=>u.vBranch==='B')&&canCraftLegend(typeId)};
}
function legendCandidates(typeId){
 const h=legendPair(typeId),c=type(typeId);if(h.length<2)return '';
 return (typeId==='mage'?'마법 Ⅴ + Ⅳ → '+(legendHistoryFor('mage').length?'미제작 영웅 확정':'Ⅰ형 '+h[0].name+' / Ⅱ형 '+h[1].name+' 중 50:50'):
 c.short+' Ⅴ-A+B → Ⅰ형 '+h[0].name+' / '+c.short+' Ⅴ + ('+legendPartnerNames(typeId)+') Ⅴ → Ⅱ형 '+h[1].name)
 +' (영웅별 게임당 1회 · 교차는 먼저 선택한 병종의 전설)';
}

// v0.99: A V+V pair may be both a valid special entrance and a cross-class legend.
// Keep old special-first behavior unless the player explicitly selects the legend.
function dualMergeRecipes(a,b){const special=specialRecipeFor(a,b);const legend=special&&a?.tier===5?legendRecipeFor(a,b):null;return special&&legend?{special,legend}:null;}
function selectedSpecialRecipe(a,b){const special=specialRecipeFor(a,b);return special&&dualMergeRecipes(a,b)&&mergeRecipePreference==='legend'?null:special;}

function vLabel(u){return isSpecial(u)?type(u.type).short:(u?.tier===5?vBranchName(u.type,u.vBranch):type(u.type).short);}
function normalMergeValueLabel(tier,typeId){
 if(!fusionBalanceEnabled()||tier<1||tier>4)return '';
 const req=requiredMergeCount(tier),gain=tierScale(tier+1)/tierScale(tier)/req;
 return ' · '+(typeId==='supply'?'지원 효율 성장':'명목 통합 화력 '+Math.round((gain-1)*100)+'% 우위')+' · 빈자리 '+(req-1)+'칸';
}
function mergeRequired(){if(game?.fusionReworkVersion===1)return 2;if(!mergeSlots.length)return 3;const a=getUnit(mergeSlots[0]),b=mergeSlots.length>1?getUnit(mergeSlots[1]):null;return isSpecial(a)||specialRecipeFor(a,b)?2:requiredMergeCount(a?.tier);}
function pairable(a,b){if(game?.fusionReworkVersion===1)return reworkPairable(a,b);return !!a&&!!b&&a!==b&&(!!specialRecipeFor(a,b)||hybridUpgradePair(a,b)||(!isSpecial(a)&&!isSpecial(b)&&a.tier<6&&(a.tier===5?!!legendRecipeFor(a,b):a.tier===b.tier&&a.type===b.type)));}
// v0.35 UI-only coaching. These functions neither recruit/merge nor change numerical game rules.
let mergeAssistCursor=0,slotHintIds=[];
function readyMergeGroups(){
 if(!game)return [];
 if(game.fusionReworkVersion===1){const out=[];const taken=new Set();for(const a of game.units){if(taken.has(a.slot))continue;const b=game.units.find(x=>!taken.has(x.slot)&&x!==a&&reworkPairable(a,x)&&game.supply>=(a.tier===5.5?legendForgeCost():0));if(b){out.push({type:a.type,tier:a.tier,slots:[a.slot,b.slot],kind:a.tier===5.5?'legend':'new-combo'});taken.add(a.slot);taken.add(b.slot);}}return out.sort((a,b)=>b.tier-a.tier||a.slots[0]-b.slots[0]);}
 const groups=[];
 const five=game.units.filter(u=>u.tier===5&&!isSpecial(u));
 for(const a of five){for(const b of (a.type==='mage'?game.units.filter(u=>u.type==='mage'&&u.tier===4):five)){if(a===b)continue;
  const r=legendRecipeFor(a,b);if(r)groups.push({type:a.type,tier:5,slots:[a.slot,b.slot],variant:r.variant,kind:r.kind});
 }}
 // Special recipes are always visibly 2-to-1, never selected for ordinary 3-to-1.
 for(const specialId of Object.keys(SPECIAL_PAIRS)){
  const recipe=SPECIAL_PAIRS[specialId];
  for(let tier=5;tier>=2;tier--){
   const aa=game.units.filter(u=>u.type===recipe[0]&&u.tier===tier),bb=game.units.filter(u=>u.type===recipe[1]&&u.tier===tier);
   for(let i=0;i<Math.min(aa.length,bb.length);i++)groups.push({type:specialId,tier,slots:[aa[i].slot,bb[i].slot],kind:'special-entrance'});
  }
  for(let t=4;t>=2;t--){const arr=game.units.filter(u=>u.type===specialId&&u.tier===t);for(let k=0;k+2<=arr.length;k+=2)groups.push({type:specialId,tier:t,slots:[arr[k].slot,arr[k+1].slot],kind:'special-upgrade'});}
 }
 // Older saved runs may already have legacy arcane-support units.
 // Preserve their 2-to-1 progression without offering the deleted entrance recipe.
 for(let t=4;t>=2;t--){const arr=game.units.filter(u=>isLegacySpecial(u)&&u.tier===t);
  for(let k=0;k+2<=arr.length;k+=2)groups.push({type:LEGACY_SPECIAL_ID,tier:t,slots:[arr[k].slot,arr[k+1].slot],kind:'legacy-special-upgrade'});}
 for(const t of UNIT_TYPES){for(let tier=4;tier>=1;tier--){
  const arr=game.units.filter(u=>u.type===t.id&&u.tier===tier);
  const req=requiredMergeCount(tier);
  for(let k=0;k+req<=arr.length;k+=req)groups.push({type:t.id,tier,slots:arr.slice(k,k+req).map(u=>u.slot)});
 }}
 return groups.filter(g=>g.tier!==5||g.kind==='special-entrance'||game.supply>=legendForgeCost()).sort((a,b)=>b.tier-a.tier||a.slots[0]-b.slots[0]||a.slots[1]-b.slots[1]);
}
function suggestReadyMerge(){
 if(!game||game.status!=='playing'||menuOpen||endOpen||confirmOpen||recallOpen)return false;
 const candidates=readyMergeGroups();
 if(!candidates.length){showToast('진지에 합성 가능한 조합이 없습니다.');return false;}
 const c=candidates[mergeAssistCursor%candidates.length];mergeAssistCursor++;
 selectedReserve=null;mergeSlots=c.slots.slice();selected=mergeSlots[0];pair=mergeSlots[1]??-1;mergeRecipePreference=c.kind==='cross'?'legend':'special';
 if(c.tier===4){const fives=game.units.filter(u=>u.type===c.type&&u.tier===5);
  vBranchChoice=fives.filter(u=>u.vBranch==='A').length<=fives.filter(u=>u.vBranch==='B').length?'A':'B';}
 showToast(type(c.type).short+' '+toRoman(c.tier)+' 합성 재료 선택 · 합성 버튼으로 확정');
 refreshUI();return true;
}
// v0.44: read-only geometric proxy for dwarf armor-shred coordination.
// Counts shared enemy-route slices in range of a reserve unit and at least one complementary field tower.
// It is NOT a predicted damage bonus, synergy aura, auto-placement rule, or win-rate estimate.

// v1.12 manual two-position comparison: calculated geometry only; never sorts or deploys.
let placementPinnedSlot=-1,placementLastInspectedSlot=-1;
function placementMeasures(unit,slot){
 if(!unit||!game||slot<0||isSlotBlocked(slot)||getUnit(slot))return null;
 const range=unitRange(unit),p=POS[slot],isSupport=['supply','arcane_support','vanguard_supply'].includes(unit.type);
 const allies=game.units.filter(x=>type(x.type)?.dmg>0);
 const nearSupport=game.units.filter(x=>['supply','arcane_support','vanguard_supply'].includes(x.type)&&Math.hypot(POS[x.slot][0]-p[0],POS[x.slot][1]-p[1])<unitRange(x));
 const supportTargets=allies.filter(x=>Math.hypot(POS[x.slot][0]-p[0],POS[x.slot][1]-p[1])<range);
 return {slot,range,coverage:isSupport?null:vRouteCoverage(slot,range),existingSupport:nearSupport.length,supportTargets:supportTargets.length,isSupport};
}
function renderPlacementComparison(queued){
 const summary=$('placementCompareSummary'),pin=$('placementPinBtn'),unpin=$('placementUnpinBtn');
 const current=touchPreviewSlot>=0?touchPreviewSlot:hoverSlot>=0?hoverSlot:placementLastInspectedSlot;
 const unit=queued?{type:queued.type,tier:queued.tier,vBranch:queued.vBranch||null}:null;
 const a=placementMeasures(unit,placementPinnedSlot),b=placementMeasures(unit,current);
 pin.disabled=!unit||!b||game.status!=='playing'||endOpen||menuOpen;
 unpin.disabled=placementPinnedSlot<0;
 if(!unit){summary.textContent='대기 지원군을 선택해야 진지 비교가 가능합니다.';return;}
 if(!a){summary.textContent=b?'진지 '+(b.slot+1)+'번을 살펴보는 중 · 기준 A로 지정하면 다른 진지와 직접 비교할 수 있습니다.':'빈 진지를 가리키거나 휴대폰에서 첫 터치로 미리보기하세요.';return;}
 if(!b||a.slot===b.slot){summary.textContent='기준 A: 진지 '+(a.slot+1)+'번 · 다른 빈 진지를 가리켜 B와 비교하세요.';return;}
 if(a.isSupport){summary.textContent='기준 A '+(a.slot+1)+'번: 현재 공격 아군 '+a.supportTargets+'기 지원 범위 · 비교 B '+(b.slot+1)+'번: '+b.supportTargets+'기 · 차이 '+(b.supportTargets-a.supportTargets)+'기 (조건부 효과·중복 여부 별도)';}
 else{summary.textContent='기준 A '+(a.slot+1)+'번 경로 '+(a.coverage*100).toFixed(1)+'%, 지원군 반경 '+a.existingSupport+'기 · B '+(b.slot+1)+'번 경로 '+(b.coverage*100).toFixed(1)+'%, 지원군 반경 '+b.existingSupport+'기 · 경로 차이 '+((b.coverage-a.coverage)*100).toFixed(1)+'%p (현재 배치 기하만)';}
}

// Read-only per-lane geometry for the manually inspected position.
let routePreviewLast=null;
function routePreviewSides(slot,range){
 if(legacyMapActive||compactMapActive||!POS[slot])return '';
 const key=currentMap.id+'|'+slot+'|'+range;
 if(routePreviewLast?.key===key)return routePreviewLast.text;
 const origin=POS[slot],steps=480;
 const pct=lane=>{let n=0;for(let i=0;i<steps;i++){const xy=pathAt(routeLengths[lane]*i/steps,lane);if(Math.hypot(xy[0]-origin[0],xy[1]-origin[1])<range)n++;}return (n*100/steps).toFixed(1);};
 const text='서부 '+pct('left')+'% · 동부 '+pct('right')+'%';
 routePreviewLast={key,text};return text;
}
function updateTacticAssists(queued,canPlay){
 const groups=readyMergeGroups();
 const pairHint=canPlay&&game.supply<getCost()&&!game.reserves.length&&groups.find(g=>g.tier<4&&g.slots.length===2);
 $('suggestMergeBtn').dataset.dockHint=pairHint?'합성 가능 · '+pairHint.slots.map(s=>s+1).join('·')+'번 진지 선택':'';
 $('suggestMergeBtn').disabled=!canPlay||!groups.length||selectedReserve!==null;
 $('mergeAssistStatus').textContent=groups.length?'진지 합성 가능 '+groups.length+'묶음 · 선택만 수행':'합성 가능 묶음 없음 · 대기 부대는 배치 후 합성';
 // v0.68: provide player-requested local preview only. Do NOT rank/highlight best three slots.
 slotHintIds=[];
 if(!queued){$('positionAdvice').textContent='대기 부대를 선택해 진지별 사거리를 직접 살펴보세요. 자동 최적 위치 추천은 없습니다.';return;}
 if(!freeSlots().length){$('positionAdvice').textContent='빈 진지가 없습니다. 합성 또는 판매로 자리를 확보하세요.';return;}
 const slot=touchPreviewSlot>=0?touchPreviewSlot:hoverSlot;
 if(slot>=0&&!getUnit(slot)){
  const r=unitRange(queued),view=slot+1;
  if(queued.type==='supply'||queued.type==='arcane_support'||queued.type==='vanguard_supply'){
   // Display the same actual support eligibility used in buffFor(): a non-attacking
   // supply tower does not gain meaningful attack speed. Do not rank or auto-place.
   const inRange=game.units.filter(u=>u.slot!==slot&&type(u.type)?.dmg>0&&Math.hypot(POS[u.slot][0]-POS[slot][0],POS[u.slot][1]-POS[slot][1])<r);
   const cross=inRange.filter(u=>POS[u.slot][0]!==POS[slot][0]).length;
   $('positionAdvice').textContent='진지 '+view+'번 미리보기 · 공격 가능한 아군 '+inRange.length+'조 (반대 열 '+cross+'조) · 지원 반경 '+r+(queued.type==='arcane_support'?' · 추가 공명은 감속·표식 적이 아군 사거리 안에 있을 때만 발동':queued.type==='vanguard_supply'?' · 기본 공속 약지원 + 근처 적 접근 시 피해 지원(신규 v0.98), 자신 제외·동종 중복 불가':' · 기본 지원 효과는 동일 종류 여러 기가 있어도 최대 효과만 적용')+' · 미래 배치는 포함하지 않음';
  }else{
   $('positionAdvice').textContent='진지 '+view+'번 미리보기 · 사거리 '+r+' · 경로 적용 비율 '+(vRouteCoverage(slot,r)*100).toFixed(1)+'%'+(routePreviewSides(slot,r)?' · '+routePreviewSides(slot,r):'')+' (피해량·승률 아님)';
  }
  return;
 }
 $('positionAdvice').textContent='선택한 지원군의 사거리를 진지에서 직접 확인하세요. 휴대폰은 첫 터치가 미리보기, 같은 진지 두 번째 터치가 배치입니다.';
}
function clearSelection(){selected=-1;pair=-1;mergeSlots=[];selectedReserve=null;touchPreviewSlot=-1;touchPreviewKey='';refreshUI();}
function selectForMerge(idx){const u=getUnit(idx);if(!u)return;
 if(mergeSlots.includes(idx)){mergeSlots=mergeSlots.filter(i=>i!==idx);}
 else if(!mergeSlots.length||!pairable(getUnit(mergeSlots[0]),u)){mergeSlots=[idx];}
 else if(mergeSlots.length<mergeRequired()){mergeSlots.push(idx);}
 else mergeSlots=[idx];
 selected=mergeSlots.length?mergeSlots[0]:-1;pair=mergeSlots.length>1?mergeSlots[1]:-1;mergeRecipePreference='special';
 if(mergeSlots.length===mergeRequired())showToast(mergeRequired()+'개 선택 완료 · 오른쪽 합성 버튼을 누르세요.');
}
function slotsSelectedClick(idx){if(menuOpen||endOpen||confirmOpen||recallOpen||game.status!=='playing')return;
 if(isSlotBlocked(idx)){showToast('이 진지는 산지·장애물로 봉쇄돼 배치할 수 없습니다.');return;}
 const cur=getUnit(idx);
 if(selectedReserve!=null){if(cur){showToast('지원군은 빈 진지에만 배치할 수 있습니다.');return;}deployReserve(idx);mergeSlots=[];return;}
 if(cur)selectForMerge(idx);else{selected=-1;pair=-1;mergeSlots=[];}
 refreshUI();}
function fieldMergeHint(){
 if(EDL_WATCH_CHILD||game?.fusionReworkVersion!==1||selectedReserve!=null||mergeSlots.length!==2||!canMergeRequired())return '';
 return (mergeSlots[0]+1)+'번 유지 · '+(mergeSlots[1]+1)+'번 비움';
}
function canMergeRequired(){if(game?.fusionReworkVersion===1){const p=mergeSlots.length===2&&new Set(mergeSlots).size===2?reworkMergePlan(getUnit(mergeSlots[0]),getUnit(mergeSlots[1])):null;return !!p&&game.supply>=p.cost;}return (!(mergeSlots.length&&getUnit(mergeSlots[0])?.tier===5&&!selectedSpecialRecipe(getUnit(mergeSlots[0]),getUnit(mergeSlots[1])))||game.supply>=legendForgeCost())&&mergeSlots.length===mergeRequired()&&new Set(mergeSlots).size===mergeRequired()&&mergeSlots.every((n,i)=>i===0||pairable(getUnit(mergeSlots[0]),getUnit(n)))&&getUnit(mergeSlots[0]);}
const LEGEND_SIGILS={archer:'➶',spear:'⚔',crossbow:'⟡',engineer:'⚒',scout:'◈',supply:'⚑',mage:'✧',dwarf:'◆'};
function refreshLegendCodex(){
 const root=$('legendCodex');if(!root||!game)return;
 if(game.fusionReworkVersion===1){const earned=game.units.concat(game.reserves).filter(u=>u.tier===6).length;$('legendCodexCount').textContent=earned+'명 배치 · 신규 전설 12종';if(root.open){updateMarkupIfChanged('legendCodexTabs','');updateMarkupIfChanged('legendCodexProfile','<div class="codexHeroHeader"><strong>EDL 전설 조합 12종 · Ⅵ+Ⅵ</strong></div>'+REWORK_LEGEND_IDS.map(id=>{const d=REWORK_LEGEND_TYPES[id],a=type(d.heroRecipe[0]),b=type(d.heroRecipe[1]);return '<div class="legendCandidate"><b>'+escapeHtml(d.name)+'</b> · '+escapeHtml(a.short)+' Ⅵ + '+escapeHtml(b.short)+' Ⅵ <span class="micro">'+(game.legendHistory?.[id]?.length?'제작 완료':'미제작')+'</span></div>';}).join(''));}return;}
 const owned=game.units.filter(u=>u.tier===6);
 const history=game.legendHistory||{};
 const totalMade=Object.values(history).reduce((n,v)=>n+(Array.isArray(v)?v.length:0),0);
 $('legendCodexCount').textContent=owned.length+'명 배치 · 제작 '+Math.max(totalMade,owned.length)+'/16';
 if(!root.open)return;
 const t=UNIT_TYPES.find(x=>x.id===legendCodexType)||UNIT_TYPES[0],profiles=legendPair(t.id),used=legendHistoryFor(t.id);
 const field=owned.filter(u=>u.type===t.id);
 updateMarkupIfChanged('legendCodexTabs',UNIT_TYPES.map(x=>{
  const n=legendHistoryFor(x.id).length;
  return '<button type="button" data-hero-class="'+x.id+'" class="'+(x.id===t.id?'active ':'')+(n?'owned':'')+'" aria-pressed="'+(x.id===t.id)+'">'+x.short+(n?' ★'+n:'')+'</button>';
 }).join(''));
 const comparison=profiles.map((p,i)=>'<div class="legendCandidate" role="listitem"><b>'+(i===0?'Ⅰ형':'Ⅱ형')+' · '+escapeHtml(p.name)+'</b> <span class="micro">['+(used.includes(i)?'제작 완료':t.id==='mage'?(used.length?'남은 유형 확정':'첫 제작 50%'):'조합 충족 시 확정')+']</span><div>'+escapeHtml(p.skill+' · '+p.desc)+'</div><div class="micro">'+escapeHtml(p.status)+'</div></div>').join('');
 const fieldNames=field.map(x=>escapeHtml(x.heroName||'이름 미정')).join(' · ');
 updateMarkupIfChanged('legendCodexProfile','<div class="codexHeroHeader"><div class="codexSigil" aria-hidden="true">'+LEGEND_SIGILS[t.id]+'</div><div><strong>'+escapeHtml(t.name)+' · Ⅵ 전설 후보</strong><span>'+(t.id==='mage'?'마법 최초 제작은 Ⅰ/Ⅱ 50:50, 두 번째는 남은 유형 확정':'제작 조합법에 따라 Ⅰ/Ⅱ형 결과 확정')+(!classAvailable(t.id)?' · 이번 경기 출전 제외':'')+'</span></div></div><div class="legendChoiceHint">전설은 합성 성공 시에만 등장합니다. 보장 지급은 없으며, 영웅을 철수해도 동일 인물을 다시 제작할 수 없습니다.</div><div class="legendChoiceOptions" role="list" aria-label="'+escapeHtml(t.short)+' 전설 후보 비교">'+comparison+'</div><div class="codexRecipe">제작: '+escapeHtml(legendCandidates(t.id))+' · 한 경기 전체 최대 16종</div><div class="codexOwned">'+(field.length?'★ 현재 배치: '+fieldNames:'현재 이 계열의 전설 미배치')+' · 이 계열 누적 제작 '+used.length+'/2'+(used.length===2?' · 추가 제작 불가':'')+'</div><div class="codexProvenance">이름 미정 인물은 EDL 전술 유형의 임시 표시입니다. 영웅 출현과 활약은 세계관의 확정 역사 사건이 아닌 게임 전용 표현입니다.</div>');
}

function revealLegend(u){if(!u||u.tier!==6||!u.heroName)return;
 const h=heroProfile(u)||legendPair(u.type)[0];
 $('legendRevealKicker').textContent='✦ 전설 지휘관 등장 · '+type(u.type).short+' · EDL 작품 전용';
 $('legendRevealName').textContent=u.heroName;
 $('legendRevealSkill').textContent=(h?.skill||'전설 특성')+' · '+(h?.desc||'고유 능력');
 $('legendRevealDisclaimer').textContent=(h?.status||'작품 전용')+' · 게임 속 활약은 세계관의 확정 사건이 아닙니다.';
 $('legendReveal').hidden=false;legendRevealUntil=performance.now()+5700;
 legendCodexType=u.type;refreshLegendCodex();
}
function hideLegendReveal(){legendRevealUntil=0;$('legendReveal').hidden=true;}
function mergeDo(){if(game?.fusionReworkVersion===1)return reworkMergeDo();if(!canMergeRequired())return false;
 const slots=mergeSlots.slice(),a=getUnit(slots[0]),victims=slots.slice(1).map(getUnit),name=type(a.type).short,from=a.tier,entry=selectedSpecialRecipe(a,victims[0]),upgradingSpecial=isSpecial(a);
 const recipe=from===5&&!entry?legendRecipeFor(a,victims[0]):null;
 if(from===5&&!entry&&!recipe)return false;
 const forgeCost=recipe?legendForgeCost():0;
 if(game.supply<forgeCost)return false;
 const invested=[a,...victims].reduce((sum,u)=>sum+Math.max(0,+u.invested||0),0);
 // v1.18: a same-class supply merge inherits the real formation's coverage
 // anchor slots. This protects support already given to distant allies while
 // opening 2/1 physical field slots. Deduplicate and cap to the 32 field slots.
 const supportAnchors=(!entry&&!upgradingSpecial&&from>=1&&from<=4&&a.type==='supply'&&fusionBalanceEnabled())
   ?Array.from(new Set([a,...victims].flatMap(u=>[u.slot,...(Array.isArray(u.supportRelays)?u.supportRelays:[])])
      .filter(idx=>Number.isInteger(idx)&&idx>=0&&idx<POS.length))).slice(0,POS.length)
   :null;
 if(forgeCost)game.supply-=forgeCost;
 game.units=game.units.filter(u=>!victims.includes(u));if(entry){a.type=entry;delete a.supportRelays;}else{a.tier++;}
 if(supportAnchors)a.supportRelays=supportAnchors.filter(idx=>idx!==a.slot);
 a.invested=invested;a.cd=0;
 if(a.tier===4){delete a.vBranch;delete a.ivBranch;}
 if(a.tier===5&&!isSpecial(a)){a.vBranch=vBranchChoice;addLog('Ⅴ티어 전문화 · '+vBranchName(a.type,a.vBranch));}
 if(isSpecial(a)){a.vBranch=null;addLog(type(a.type).short+' '+toRoman(a.tier)+' · 특수능력 유지'+(a.tier===5?' · 전설 제작 불가':''));}
 if(a.tier===6){const variant=recipe.kind==='mage-five-four'&&recipe.variant===null?(rng()<.5?0:1):recipe.variant;registerLegend(recipe.typeId,variant);if(forgeCost)addLog('전설 조달 비용 · 보급 -'+supplyText(forgeCost)); const candidate=HERO_POOLS[a.type][variant];
  a.heroVariant=variant;a.heroName=candidate.name;a.heroStatus=candidate.status;a.heroRecipe=recipe.label;a.vBranch=null;
  addLog('전설 제작 · '+recipe.label+' → '+(variant===0?'Ⅰ형 ':'Ⅱ형 ')+candidate.name+' · 동일 영웅 중복 불가');revealLegend(a);}
 selected=a.slot;pair=-1;mergeSlots=[];
 applyRunMissions({kind:a.tier===6?'legend':entry?'specialCraft':upgradingSpecial?'specialUpgrade':'normalMerge',tier:a.tier});
 game.fx.push({x:POS[a.slot][0],y:POS[a.slot][1],life:.88,kind:'merge',c:type(a.type).c,tier:a.tier});
 addLog((entry?'혼합 합성':upgradingSpecial?'특수 승급':'일반 합성')+' · '+name+' '+toRoman(from)+' 재료 '+slots.length+'개 → '+type(a.type).short+' '+toRoman(a.tier)+(entry||upgradingSpecial||a.tier===6?'':normalMergeValueLabel(from,a.type)));showToast(a.tier===6?'전설 영웅 제작: '+a.heroName:'합성 성공! '+name+' '+toRoman(a.tier));sfx('merge');save(false);refreshUI();return true;}
function openMerge(){if(!canMergeRequired()){showToast('합성법에 맞는 병종과 등급 '+mergeRequired()+'개를 선택하세요.');return false;}return mergeDo();}
function closeMerge(){confirmOpen=false;$('mergeOverlay').classList.remove('show');}

function openRecall(){return recallDo();}
function closeRecall(){recallOpen=false;$('recallOverlay').classList.remove('show');}
function recallDo(){const u=getUnit(selected);if(!u)return false;
 const refund=sellRefund(u);towerTraceRetire(towerTraceEnsure(u),'sell');game.supply+=refund;game.units=game.units.filter(x=>x!==u);
 addLog((u.heroName||type(u.type).short)+' '+toRoman(u.tier)+' 전장 철수 · 보급 +'+supplyText(refund));
 selected=-1;pair=-1;mergeSlots=[];showToast('전장 철수 · 보급 +'+supplyText(refund));sfx('sell');save(false);refreshUI();return true;}
