const __module31=(()=>{
const {bindKey,resetKeys,keyPanel,shortcutButton,markKeys}=__module30;
const {enemyTell}=__module1;
const {HERO_STORIES}=__module5;
const {storyEnding}=__module14;
const {HERO_TRAITS}=__module6;
const {relicAward,relicCollection,relicDescription,relicMedallion,relicStrip}=__module29;
const {cardTheme,narrative}=__module28;
const {statusText,statusChip,statusLabel,cardEffectHelp,showStatusTooltip,hideStatusTooltip}=__module27;
const {withFeedback}=__module9;
const {FeedbackController,feedbackSnapshot,feedbackPlan,feedbackPositions}=__module26;
const {ExchangeAnimator,exchangeSnapshot,exchangePlan,exchangePositions}=__module25;
const {DEPTH_RULES,difficultyFor,balanced,enemyFor,BLOOM_PAUSE}=__module11;
const A=__module15;
const {archiveHome,archiveLinks,researchDesk,researchConfirm,recordShelf}=__module24;
const {MONSTERS,EXPEDITION_EVENTS,ROUTE_LABELS,journey,stageCount,campaignLength,expeditionFloor,descentCampaign,descentEvent,DESCENT_BATTLE_FLOOR,DESCENT_ROUTES,routeChoices,visibleMap,routeRisk,riskOdds}=__module3;
const {DIFFICULTIES,ELEMENTS,HERO_AFFINITIES,VARIANTS,abilityText,rangeText}=__module8;
const {HEROES,startingDeck,heroRun,journeyRun,researchRun,chronicleRun,campaignRun,PROFILE_KEY,createProfileStore,trackDiscovery,validateProfile}=__module19;
const {FINAL_APPROACH,WORKSHOP_ROUTE,WORKSHOP_REWARDS,SEALED_STACKS_ROUTE,SEALED_STACKS_REWARDS,TERRAIN_ROUTES,terrainShopPreparations,FINAL_KIT_PRICE,FINAL_FIELD_HEAL,finalKit,deepEliteSupply,DEEP_ELITE_RECOVERY,GOLD_ELITE_RECOVERY,GOLD_ELITE_OPENING_BLOCK,goldEliteSupplyRoute}=__module13;
const E=__module17;
const T=__module18;
const {ALL_CARDS,CARDS:BASE_CARDS,CONDITIONS}=ADO_CARDS;
const RELICS=ADO_RELICS;
const {EVENTS,NODES,NODE_LABELS,BIOMES,ENEMIES}=__module0;
const {HELP}=__module23;
const {createSound,SCORES}=__module20;
const {sprite,monsterSprite,scenery,battleStage,enemyPose,spellArt,routeArt,monsterGallery}=__module21;
const {coachTarget,placeCoach}=__module22;
const CARDS=ALL_CARDS;
const HERO_PLAY_TIPS={
 scholar:'서로 다른 속성 3종을 한 턴에 시전할 수 있는지 먼저 살펴보세요. 조합이 어렵다면 현재 턴의 공격과 방어를 우선하세요.',
 alchemist:'첫 화상 주문의 강화 효과와 불안정 증가를 함께 확인하세요. 적의 화상으로 마무리할 수 있을 때는 방어로 턴을 넘기는 방법도 있습니다.',
 envoy:'적의 공격을 막고 남길 방어를 계산하세요. 방어 유지에는 상한이 있으므로, 충분한 방어를 확보했다면 공격에 자원을 쓰세요.',
 cartographer:'지금 필요한 공격과 방어를 확보한 뒤 관측할 주사위를 고르세요. 다음 턴에는 이월 주사위를 공격 주문에 사용해 추가 피해를 활용하세요.'
};
const HERO_PLAY_DIFFICULTY={
 scholar:'보통',
 alchemist:'보통',
 envoy:'쉬움',
 cartographer:'어려움'
};
const motion=new ExchangeAnimator(document);
const sound=createSound();
let autoReveal=false;try{autoReveal=localStorage.getItem('arkenia-auto-reveal')==='on';}catch{}
const feedback=new FeedbackController(document,{sound:kind=>sound.effect(kind),onRollEnd:()=>{state.visualRolling=false;state.rollLog=null;render();}});
sound.set('music',false);sound.set('effects',false);
const CAMPAIGN_PROFILE_KEY='arkenia-g24-common';
const profileStore=createProfileStore({
 getItem:key=>key===PROFILE_KEY?localStorage.getItem(CAMPAIGN_PROFILE_KEY)??localStorage.getItem('arkenia-campaign-candidate-v1')??localStorage.getItem(PROFILE_KEY):localStorage.getItem(key),
 setItem:(_,value)=>localStorage.setItem(CAMPAIGN_PROFILE_KEY,value)
});
let profile=profileStore.data;
let pendingImport=null;
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(label,action,cls='',attrs='')=>`<button class="${cls}" data-action="${action}" ${attrs}>${label}</button>`;
const state={run:profile.run,practice:null,view:'opening',seed:'',card:null,dice:[],modal:null,notice:'',flash:'',first:!profile.tutorialSeen&&!readFlag(),openingReady:false,lastEnd:0,burst:null,coachKey:'',sceneKey:'',difficulty:'standard',awaitingRoll:false};
function readFlag(){try{return localStorage.getItem('arkenia-tutorial-v1')==='seen';}catch{return false;}}
function writeFlag(){profile.tutorialSeen=true;profileStore.save(profile);try{localStorage.setItem('arkenia-tutorial-v1','seen');}catch{/* Optional storage never blocks play. */}}
function saveProgress(){if(state.watch){const {run,guest}=state.watch;trackDiscovery(guest,run);A.syncArchive(guest,run);return;}profile.run=state.run;if(state.run){trackDiscovery(profile,state.run);let messages=A.syncArchive(profile,state.run);if(messages.length)state.notice=messages.join(' · ');}profileStore.save(profile);}
function active(){return state.watch?.run??(state.practice?state.practice.run:state.run);}
let watchTimer=0;
const entranceRollWidth=matchMedia('(max-width:430px)');
function placeEntranceRoll(){
 const r=active();
 if(state.view!=='run'||state.watch||state.practice||r?.route!=='region--1-0'||r.combat?.turn!==1||!state.awaitingRoll)return;
 const roll=$('#app .roll-button');
 const anchor=$(entranceRollWidth.matches?'.enemy-panel .intent':'.dice-panel .auto-reveal-quick');
 if(roll&&anchor&&anchor.nextElementSibling!==roll)anchor.after(roll);
}
entranceRollWidth.addEventListener('change',placeEntranceRoll);
function unveilRoll(r){
 if(!state.awaitingRoll||r?.screen!=='combat')return;
 const entranceRoll=$('.enemy-panel .roll-button');
 feedback.finish();motion.finish();state.awaitingRoll=false;state.visualRolling=feedback.active();
 state.rollLog=state.visualRolling?[...r.combat.log]:null;clearSelection();state.notice='';render();
 if(entranceRoll)$('.dice-zone')?.scrollIntoView({block:'center',behavior:'instant'});
 feedback.roll(r.combat.dice.filter(d=>!d.carried).map(d=>d.id));
}
function watchControls(){
 const w=state.watch;if(!w)return '';
 const r=w.run,inBattle=r.screen==='combat',phase=w.result==='won'?'전투 승리':w.result==='lost'?'전투 패배':w.result==='incomplete'?'관전 중단':w.paused?'일시정지':'자동 진행 중';
 return `<section class="ai-watch" data-ai-watch data-ai-steps="${w.steps}" data-ai-turn="${r.combat?.turn??0}"${w.result?` data-ai-result="${w.result}"`:''} aria-label="AI 관전 조작">
 <h2>AI 관전 · ${esc(inBattle?r.combat.enemy.name:({reward:'전투 보상',map:'다음 경로',event:'탐사 선택',eventResult:'탐사 결과'}[r.screen]??'탐사'))}</h2>
 <p role="status"><strong>${phase}</strong> · ${inBattle?r.combat.turn+'턴 · ':''}${esc(w.last)}</p><p>별도 전투입니다. 내 탐험과 저장에는 영향이 없습니다.</p>
 <div class="row">${w.result?'':button(w.paused?'관전 재개':'일시정지','watchPause')}${button('관전 종료 · 메뉴로','watchExit')}</div></section>`;
}
function startWatch(){
 if(state.watch||state.view!=='menu')return;
 const detached=__module19.emptyProfile();
 detached.hero='scholar';
 const run=campaignRun(detached,state.seed?Number(state.seed):1,'standard',true,true);
 const route=routeChoices(run).find(x=>x.type==='battle'||x.type==='elite');
 if(!route||!E.enterRoute(run,route.id).ok||run.screen!=='combat'){
  state.notice='관전 전투를 준비하지 못했습니다.';render();return;
 }
 const previous={...state};
 detached.run=run;
 state.watch={run,guest:detached,previous,battleStart:0,steps:0,paused:false,result:'',last:'대표 전투에 진입했습니다.'};
 state.practice=null;state.modal=null;state.view='run';state.first=false;state.notice='';state.visualRolling=false;
 state.awaitingRoll=true;state.routeArrival=false;state.sceneKey='';clearSelection();render();
 $('[data-action="watchPause"]')?.focus({preventScroll:true});queueWatch();
}
function exitWatch(){
 const w=state.watch;if(!w)return;
 clearTimeout(watchTimer);feedback.finish(true);motion.finish();
 for(const key of Object.keys(state))delete state[key];
 Object.assign(state,w.previous);
 state.sceneKey='';render();
 $('[data-action="watchStart"]')?.focus({preventScroll:true});
}
function toggleWatch(){
 const w=state.watch;if(!w||w.result)return;
 w.paused=!w.paused;clearTimeout(watchTimer);render();
 if(!w.paused)queueWatch();
}
function queueWatch(delay=720){
 clearTimeout(watchTimer);
 if(state.watch&&!state.watch.paused&&!state.watch.result)watchTimer=setTimeout(tickWatch,delay);
}
function watchDecision(r){
 const c=r.combat,p=E.intent(r),incoming=p.hpDamageRange?.[1]??p.hpDamage??0;
 let best={type:'endTurn',args:[],score:.15,label:'턴 종료'};
 const choose=(type,args,p,cost,label)=>{
  if(!p||p.ok===false)return;
  const avg=range=>Array.isArray(range)?range.reduce((a,b)=>a+b,0)/Math.max(1,range.length):0;
  const raw=p.enemyHpDamageRange??p.enemyHpDamage,damage=Array.isArray(raw)?avg(raw):raw??0, guaranteed=Array.isArray(raw)?raw[0]:raw??0;
  const self=(p.selfHpDamageRange?.[0]??0),safeBlock=Math.min(p.block||0,incoming),need=incoming>=r.player.hp?3.3:1.15;
  if(self>=r.player.hp)return;
  const value=(damage*1.5+Math.min(c.enemy.block,p.damage||0)*.43+safeBlock*need+(p.burn||0)*1.4+(p.weak||0)*Math.min(2.2,incoming*.35)+(p.heal||0)*1.35+(p.backlash||0)*-2+(p.card?.draw||0)*(c.dice.length>cost?.8:0)+(p.card?.gainDice||0)*2+(guaranteed>=c.enemy.hp?90:0))/Math.max(1,cost);
  if(value>best.score)best={type,args,score:value,label};
 };
 for(const card of c.hand){
  const spec=CARDS[card.id];if(!spec?.need||spec.curse)continue;
  for(const ids of E.combinations(c.dice,spec.need)){
   const preview=E.preview(r,card.uid,ids);
   choose('cast',[card.uid,ids,false],preview,ids.length,`${spec.name} 시전`);
  }
 }
 if(c.dice.length){
  const die=[...c.dice].sort((a,b)=>a.value-b.value)[0];
  for(const k of ['attack','block'])choose('basic',[die.id,k],E.basicPreview(r,k),1,k==='attack'?'기본 공격':'기본 방어');
 }
 return best;
}
function watchNext(r){
 if(r.screen==='reward'){
  const id=r.rewards[0];
  if(id)return {type:'takeReward',args:[id],label:CARDS[id].name+' · 덱에 추가'};
 }
 if(r.screen==='map'){
  const routes=routeChoices(r),node=routes.find(n=>n.type==='battle')??routes.find(n=>n.type==='event')??routes[0];
  if(node)return {type:'enterRoute',args:[node.id],label:node.title+' 진입'};
 }
 if(r.screen==='shop')return {type:'leaveShop',label:'구매 없이 다음 경로로'};
 if(r.screen==='rest')return {type:'rest',args:['heal'],label:'휴식 · HP 회복'};
 if(r.screen==='event'){
  const option=$('.choices [data-action="event"]:not(:disabled)');
  if(option)return {type:'chooseEvent',args:[Number(option.dataset.index)],label:option.textContent};
 }
 if(r.screen==='eventResult')return {type:'continue',label:'다음 경로로'};
}
function continueEvent(r){
 r.screen='map';state.notice='';if(!state.practice)saveProgress();render();
}
function tickWatch(){
 const w=state.watch;if(!w||w.paused||w.result)return;
 const r=w.run;
 if(document.hidden||feedback.rolling||state.visualRolling||motion.busy){queueWatch(220);return;}
 if(r.screen!=='combat'){
  const next=w.pending??watchNext(r);
  if(next){
   if(!w.pending){w.pending=next;w.last=next.label;render();queueWatch(2400);return;}
   w.pending=null;
   if(next.type==='continue')continueEvent(r);
   else act(next.type,next.args);
   if(!state.notice){
    if(r.screen==='combat')w.battleStart=w.steps;
    queueWatch(850);return;
   }
  }
  w.result=r.screen==='won'?'won':r.screen==='lost'?'lost':'incomplete';
  w.last=w.result==='won'?'탐험을 완주했습니다.':w.result==='lost'?'플레이어의 HP가 0이 되었습니다.':'진행 가능한 선택을 찾지 못했습니다.';
  render();$('[data-action="watchExit"]')?.focus({preventScroll:true});return;
 }
 if(r.combat.turn>30||w.steps-w.battleStart>=160){w.result='incomplete';w.last='관전 한도에 도달했습니다.';render();return;}
 if(state.awaitingRoll){w.last='이번 턴의 주사위 공개';unveilRoll(r);queueWatch();return;}
 const move=watchDecision(r);w.steps++;w.last=move.label;
 act(move.type,move.args);queueWatch();
}

function clearSelection(){state.card=null;state.dice=[];}
function act(type,args=[]){
 state.visualRolling=false;state.rollLog=null;feedback.finish();motion.finish();let r=active(),before=feedbackSnapshot(r),positions=feedbackPositions(document,before),exchangeBefore=exchangeSnapshot(r),exchangeFrom=exchangePositions(document,exchangeBefore);
 let hp=r?.player.hp,enemyHp=r?.combat?.enemy.hp,oldScreen=r?.screen,instance=type==='cast'?r?.combat?.hand.find(c=>c.uid===args[0]):null,card=instance?CARDS[instance.id]:null;
 if(type==='takeReward'){let e=document.querySelector('.rewards .card[data-id="'+args[0]+'"]');if(e){let b=e.getBoundingClientRect();positions.reward={x:b.left+b.width/2,y:b.top+b.height/2};}}
 const phantomBefore=r.monsterTactics&&r.combat?.key==='echoCat'&&r.combat.tactics?.strikes===0? r.combat.turn : null;
 let observed=withFeedback(r,()=>state.practice?T.tutorialAction(state.practice,type,args):E[type](r,...args)),res=observed.result;
 if(res.ok){state.routeArrival=type==='enterRoute';state.notice='';state.flash=type==='cast'?'spell':'';let kind=type==='cast'?(args[2]?'force':card.block?'block':card.burn?'fire':card.weak?'frost':'cast'):type==='endTurn'?'enemy':type==='basic'?(args[1]==='block'?'block':'cast'):type==='observe'?'observe':type==='tune'?'tune':type==='takeReward'?'reward':type==='enterNode'||type==='enterRoute'?'route':'select';
 if(type==='cast'||type==='endTurn'||type==='basic')state.burst={kind,phantomBroke:phantomBefore!==null&&phantomBefore===r.combat.turn&&r.combat.tactics.strikes===1,damage:Math.max(0,(enemyHp||0)-(r.combat?.enemy.hp||0)),hurt:Math.max(0,hp-r.player.hp),block:Math.max(0,r.player.block-before.player.block),heal:Math.max(0,r.player.hp-hp),burn:Math.max(0,(r.combat?.enemy.burn||0)-(before.enemy?.burn||0)),weak:Math.max(0,(r.combat?.enemy.weak||0)-(before.enemy?.weak||0))};
 sound.effect(kind);if(r.screen==='won'||r.screen==='reward'&&oldScreen==='combat')sound.effect('victory');if(r.screen==='lost')sound.effect('defeat');if(res.preview?.backlash)sound.effect('backlash');clearSelection();
 state.awaitingRoll=!autoReveal&&!state.practice&&r.screen==='combat'&&(before.screen!=='combat'||before.turn!==r.combat.turn);if(!state.practice)saveProgress();
 }else state.notice=res.reason;
 let after=feedbackSnapshot(r),plan=res.ok?feedbackPlan(before,after,type,args,observed.events):null;
 let auto=Boolean(plan?.rollIds.length&&(type==='tune'||type==='cast'||state.practice&&type==='endTurn'));if(state.practice&&type==='next'&&before.turn===1&&after.turn===1&&before.screen==='combat')auto=true;
 state.visualRolling=auto&&feedback.active();state.rollLog=state.visualRolling?before.log:null;if(state.practice?.complete)exitTutorial();render();
 if(res.ok){let xp=exchangePlan(exchangeBefore,exchangeSnapshot(active()),type,args);if(xp&&feedback.active())xp={...xp,arrivalCards:[]};feedback.play(plan?{...plan,drawTravel:!(xp&&type==='convertDie'&&motion.enabled&&!motion.reduced())}:null,positions);motion.play(xp,exchangeFrom);
 if(auto)feedback.roll(plan.rollIds.length?plan.rollIds:r.combat.dice.filter(d=>!d.carried).map(d=>d.id));
 }
}
function newExploration(){if(!profile.hero){state.view='characters';state.modal=null;state.first=false;render();return;}state.view='difficulty';state.modal=null;state.notice='';clearSelection();render();}
function beginExploration(difficulty){if(!profile.hero||!Object.hasOwn(DIFFICULTIES,difficulty))return;state.difficulty=difficulty;state.awaitingRoll=false;state.run=campaignRun(profile,state.seed?Number(state.seed):Date.now(),difficulty,true,true);state.view='run';state.modal=null;state.notice='';clearSelection();saveProgress();render();}
function difficultyScreen(){return `<section class="section-title"><span class="eyebrow">SELECT OBSERVATION DEPTH</span><h1>이번 탐험의 깊이를 정하세요.</h1><p>${HEROES[profile.hero].name}의 새 탐험입니다. 탐험 중에는 바꿀 수 없습니다.<br>깊어질수록 적은 강해지고, 내 생명력과 주문 효율은 낮아집니다. 표층·정식 연구는 귀환 관문까지, 심층·금제는 추가 구역까지 탐사합니다.</p></section><div class="difficulty-grid">${Object.entries(DEPTH_RULES).map(([id,d],i)=>`<article class="panel difficulty-card depth-${i}"><span class="eyebrow">${String(i+1).padStart(2,'0')} / ${d.en}</span><h2>${d.name}</h2><p>${d.text}</p><strong>입구 2층 + 본 탐험 ${campaignLength(id)}층 · 시작 HP ${d.hp+profile.archive.upgrades.vitality*2}</strong><small>${d.tag}</small><p>고조된 마력 개체 ${d.variantWeights[2]}%<br>완화된 개체 ${d.variantWeights[0]}% · 나머지는 안정된 개체<br>지역마다 열리는 사건과 휴식 장소가 다릅니다.</p>${button('이 깊이로 탐험 시작','chooseDifficulty','primary',`data-difficulty="${id}"`)}</article>`).join('')}</div><p class="subtle">지도에는 무작위 사건과 휴식이 나타납니다. 낮은 난이도에도 나쁜 사건이, 높은 난이도에도 회복 기회가 있습니다. 경로 위험은 정예·고조 보스 확률을 추가로 올립니다.</p>${button('돌아가기 · 현재 탐험 유지','menu')}`;}
function ruleLabel(r){return E.modern(r)?difficultyFor(r).name+(r.archive&&!balanced(r)?' · 이전 전투 균형':''):'이전 규칙 · 보존된 탐험';}
function valueText(p,key){return rangeText(p.ranges?.[key]??p[key]??0);}
function counterDice(r,count){
 const available=r.combat.dice;
 const chosen=state.dice.filter(id=>available.some(die=>die.id===id)).slice(0,count);
 const reserve=available.filter(die=>!chosen.includes(die.id))
  .sort((a,b)=>Number(a.carried)-Number(b.carried)||a.value-b.value||a.id-b.id);
 return [...chosen,...reserve.map(die=>die.id)].slice(0,count);
}
function maneuverMarkup(r,p){
 if(p.burnKills)return '';
 if(r.monsterTactics){
  const ch=p.challenge;
  const showBossGoal=r.combat?.type==='boss'&&Boolean(ch);
  const hintByMetric={
   '현재 방어':'겹고리가 차례로 밀려옵니다. 방어 자세를 단단히 하면 뒤따르는 충격이 힘을 잃습니다.',
   '이번 턴 직접 HP 피해':'파동이 모이는 동안 노심이 드러납니다. 응축이 흐트러지면 파동도 약해집니다.',
   '현재 불안정':'흐트러진 마력에 반향이 더 거세집니다. 흐름이 잠잠하면 충격도 누그러집니다.'
  };
  const phrase=showBossGoal?(p.checked?'적의 기세가 꺾였습니다.':hintByMetric[ch.metric]):'';
  const goal=phrase?`<small class="enemy-maneuver boss-current-goal">${esc(phrase)}</small>`:'';
  if(p.checked)return goal||'<small class="enemy-maneuver">적의 자세가 흔들렸다.</small>';
  if(!ch||r.screen!=='combat')return '';
  const cost=ch.dice;
  const ready=!state.awaitingRoll&&!state.visualRolling&&counterDice(r,cost).length===cost;
  return `${goal}<div class="enemy-counter">${button('흐름 끊기 · 주사위 '+cost+'개','counterManeuver','',ready?'':'disabled')}</div>`;
 }
 if(p.challenge){
  const {metric,value,target,atMost,counter,dice}=p.challenge;
  const progress=`<small class="enemy-maneuver">${metric} ${value} · 목표 ${target}${atMost?' 이하':' 이상'} · ${p.checked?(p.countered?counter+(p.scorchDraw?' · 일부 저지':' · 저지 성공'):'저지 성공'):'달성하면 행동 약화'}</small>`;
  if(p.checked||!r.bestiaryLayout||r.screen!=='combat')return progress;
  const ids=counterDice(r,dice);
  const ready=!state.awaitingRoll&&!state.visualRolling&&ids.length===dice;
  const eyes=ready?' ('+ids.map(id=>r.combat.dice.find(die=>die.id===id).value).join(', ')+')':'';
  const reduced=E.intent(r,true);
  return `${progress}<div class="enemy-counter">${button(counter+' · 주사위 '+dice+'개'+eyes,'counterManeuver','',ready?'':'disabled')}<small>아무 눈이나 사용 · 저지 후 턴 종료 예상 HP −${rangeText(reduced.hpDamageRange)}${reduced.scorchDraw?' · 소각 최대 '+reduced.scorchDraw+'장':''}</small></div>`;
 }
 return p.opening?`<small class="enemy-maneuver">지금 공격 기회 · 직접 피해 +${p.opening}</small>`:'';
}
const observationPhases={
 'meridian-closing':'폐쇄 예고', 'meridian-disrupted':'폐쇄 저지', 'meridian-exposed':'축 노출',
 'reactor-charging':'응축 예고', 'reactor-disrupted':'응축 중단', 'reactor-exposed':'노심 노출',
 'reactor-release':'잔향 방출 예고', 'reactor-calm':'잔향 진정',
 'central-rebuild':'봉인 재구축', 'central-resonance':'심층 공명 예고', 'central-calm':'공명 진정'
};
function observationPhase(r,intent){return observationPhases[enemyPose(r,intent)]??'';}
function turnRiskNote(r,p){
 const hp=r.player.hp,range=p.hpDamageRange??[p.hpDamage,p.hpDamage];
 if(hp<=0||!range.every(Number.isFinite)||range[1]<hp)return '';
 const certain=range[0]>=hp;
 return `<p class="ado-turn-risk" data-turn-risk="${certain?'certain':'possible'}"><strong>${certain?'턴 종료 패배 예상':'턴 종료 패배 가능'}</strong>지금 끝내면 남은 HP ${hp}에 피해 ${rangeText(range)}.${certain?'':' 높은 피해가 나오면 쓰러집니다.'}</p>`;
}
function hpLossText(value,label){const amount=rangeText(value);return amount==='0'?label+' 피해 없음':label+' −'+amount;}
function intentName(r,p){return observationPhase(r,p)||(r.monsterTactics?(p.attack?'공격':p.block||p.heal?'자세 정비':'준비'):p.label);}
function intentMarkup(r){let p=E.intent(r),tell=r.monsterTactics&&!p.burnKills?enemyTell(r.combat,p):'',attack=valueText(p,'attack'),direct=hpLossText(p.directDamageRange??p.directDamage,'직접 HP'),hp=hpLossText(p.hpDamageRange??p.hpDamage,'내 HP');return `<div class="intent" data-turn-point="intent" tabindex="-1"><b ${!p.burnKills&&p.attack>0?'class="intent-attack"':!p.burnKills&&p.block>0&&!p.heal?'class="intent-guard"':''}>다음 행동: ${intentName(r,p)}</b>${tell?`<p class="enemy-observation"><strong>관찰</strong> ${esc(tell)}</p>`:''}${maneuverMarkup(r,p)}${!r.monsterTactics&&!p.burnKills&&p.tacticsText?`<small class="enemy-maneuver">${p.tacticsText}</small>`:''}<span>${!r.monsterTactics&&p.label===BLOOM_PAUSE?'공격·재생 없음 · 다음 턴에 심층 만개 준비<br>':''}${p.burnKills?'♨ 화상으로 행동 전에 쓰러질 예정':`${p.attack?`⚔ ${attack}${p.hits>1?' ×'+p.hits:''} · ${direct}`:''}${p.block?` · 적 방어 +${valueText(p,'block')}`:''}${p.heal?` · 회복 최대 ${valueText(p,'heal')}`:''}${p.weak?` · 내 약화 +${p.weak}턴`:''}${p.burn?` · 내 화상 +${valueText(p,'burn')}`:''}${p.unstable?` · 불안정 +${p.unstable}`:''}${p.backlash?` · 반동 HP −${valueText(p,'backlash')}`:''}`}${p.tickBurn?` · 현재 화상 HP −${p.tickBurn}`:''}${p.curseDamage?` · 잉크 오염 HP −${p.curseDamage}`:''}<br><b>이번 턴 종료 예상 ${hp}</b></span></div>`;}
function playerInfo(r){let id=r.heroId||'scholar',h=HEROES[id],a=HERO_AFFINITIES[id];return `<h2>${h.name}</h2><p>${h.text}</p><p>${ruleLabel(r)}</p><h3>운용 난도 · ${HERO_PLAY_DIFFICULTY[id]}</h3><p>${E.traitFor(r)?HERO_PLAY_TIPS[id]:'이전 탐험의 효과와 수치는 아래 설명을 확인하세요.'}</p><h3>고유 효과 · ${HERO_TRAITS[id].name}</h3><p>${E.traitFor(r)?E.traitFor(r).text:'이전 탐험은 기존 규칙을 유지합니다. 고유 효과는 새 탐험부터 적용됩니다.'}</p>${E.modern(r)?`<p>${ELEMENTS[a.element].name} · 시작 HP ${r.player.maxHp}<br>취약: ${a.weakness.map(k=>ELEMENTS[k].name).join('/')} 피해 ×1.30<br>저항: ${a.resistance.map(k=>ELEMENTS[k].name).join('/')} 피해 ×0.75<br>무속성 공격은 상성 ×1입니다.</p>`:'<p>고정 수치/이전 규칙입니다. 방문자 속성 상성은 새 탐험부터 적용됩니다.</p>'}`;}
function enemyInfo(r){let e=r.combat.enemy;
 if(r.monsterTactics){
  const sighting=A.loreFor(profile,r.combat.key)?.short;
  const tell=enemyTell(r.combat,E.intent(r));
  return `<h2>${e.name}</h2>${sighting?`<p class="monster-flavor">${esc(sighting)}</p>`:''}<p>${ELEMENTS[e.element].name} · HP ${e.hp}/${e.maxHp}</p>${tell?`<p class="enemy-observation">${esc(tell)}</p>`:''}<p>전투 기록에서 관찰 내용과 행동의 결과를 확인할 수 있습니다.</p>`;
 }
 let known=profile.codex.slain.includes(r.combat.key);return `<h2>${e.name}</h2><p class="monster-flavor">${A.loreFor(profile,r.combat.key)?.short||''}</p>${E.modern(r)?`<p>${ELEMENTS[e.element].symbol} ${ELEMENTS[e.element].name} · ${VARIANTS[e.variant].name}${e.floor>1?' · 심층 마력 강화':''}</p>${e.tacticsTrait||Number.isInteger(e.art)||Number.isInteger(e.variantArt)?`<p>${e.tacticsTrait??e.trait}</p>`:''}<h3>${e.ability.name}</h3><p>${abilityText(e)}${e.armor?` 현재 외피 ${e.armor}.`:''}</p><p>다음 행동: ${E.intent(r).label} · 현재 HP ${e.hp}/${e.maxHp}</p>${known?`<p>약점: ${e.weakness.map(k=>ELEMENTS[k].name).join(' · ')||'없음'} ×1.30<br>강점: ${e.resistance.map(k=>ELEMENTS[k].name).join(' · ')||'없음'} ×0.75<br>무속성 공격의 상성 배율은 언제나1입니다.</p>`:'<p>처치하면 도감에 약점·강점과 종의 기본 정보가 기록됩니다.</p>'}`:`<p>${e.trait}</p><p>저장한 탐험을 보존하기 위해 이전 고정 수치 규칙으로 진행합니다. 새 탐험부터 범위형 규칙을 사용합니다.</p>`}`;}
function opening(){return `<section class="opening" data-action="openingContinue" tabindex="0" aria-label="아르케니아 오프닝"><div class="opening-world"></div><canvas id="opening-pixels" width="480" height="270" aria-hidden="true"></canvas><div class="opening-vignette"></div><div class="opening-title"><span>THE SEALED ACADEMY AWAITS</span><h1>ARKENIA</h1><div class="title-rule"></div><h2>DEEP OBSERVATION</h2><p>아르케니아 : 심층관측</p></div><div class="opening-bottom"><p class="opening-prompt ${state.openingReady?'ready':''}" aria-live="polite">${state.openingReady?'클릭 또는 Enter로 시작':'관측문이 열리고 있습니다…'}</p>${button(sound.prefs.music?'♫ 오프닝 BGM 끄기':'♫ 오프닝 BGM 듣기 · 기본 무음','openingMusic','opening-music')}<small>봉인된 학술원, 아직 기록되지 않은 당신의 이야기</small></div></section>`;}
function heroArt(id,cls=''){let h=HEROES[id]||HEROES.scholar;return `<span class="hero-sprite ${cls}" style="background-position:${h.slot%2*100}% ${Math.floor(h.slot/2)*100}%" role="img" aria-label="${h.name}"></span>`;}
function characterScreen(){return `<section class="section-title"><span class="eyebrow">WHO WILL ENTER ARKENIA?</span><h1>이번 기록의 ‘나’를 선택하세요.</h1><p>탐험이 중단되어도 같은 방문자로 다시 도전합니다. 메뉴에서 ‘모험을 포기하고 귀향’을 선택해야 다른 방문자를 고를 수 있습니다.</p><p class="character-difficulty-note">운용 난도는 각 방문자의 고유 효과를 활용하는 데 필요한 조작과 판단의 복잡도를 나타냅니다. 탐험 난이도는 다음 화면에서 선택합니다.</p></section><div class="character-grid">${Object.entries(HEROES).map(([id,h])=>`<article class="panel character-card" style="--hero-accent:${h.accent}">${heroArt(id)}<small>${h.title}</small><h2>${h.name}</h2><p class="hero-play-difficulty">운용 난도 <strong>${HERO_PLAY_DIFFICULTY[id]}</strong></p><p class="hero-description">${h.text}</p><p class="hero-play-tip">${HERO_PLAY_TIPS[id]}</p><div class="hero-trait"><strong>고유 효과 · ${HERO_TRAITS[id].name}</strong><p>${HERO_TRAITS[id].text}</p></div><p class="hero-affinity">${ELEMENTS[HERO_AFFINITIES[id].element].name} · 약점 ${HERO_AFFINITIES[id].weakness.map(k=>ELEMENTS[k].name).join('/')} · 강점 ${HERO_AFFINITIES[id].resistance.map(k=>ELEMENTS[k].name).join('/')}</p><details><summary>전용 시작 덱 10장 확인</summary><ul>${[...new Set(startingDeck(id))].map(card=>`<li>${CARDS[card].name} ×${startingDeck(id).filter(k=>k===card).length} · ${E.effectText(CARDS[card])}</li>`).join('')}</ul></details>${button('이 방문자로 시작','chooseHero','primary',`data-hero="${id}"`)}</article>`).join('')}</div>${button('메뉴로 돌아가기','menu')}`;}
let openingFrame=0,openingTimer=0,openingStart=performance.now();
function animateOpening(){if(typeof requestAnimationFrame!=='function')return;cancelAnimationFrame(openingFrame);let canvas=$('#opening-pixels');if(!canvas)return;let ctx=canvas.getContext('2d');if(!ctx)return;function draw(time){if(state.view!=='opening')return;let frame=Math.floor((time-openingStart)/65)%48;ctx.clearRect(0,0,480,270);for(let i=0;i<55;i++){let phase=frame/48*Math.PI*2,x=(i*89+Math.sin(phase+i)*5+480)%480,y=(i*47+Math.cos(phase+i)*6+270)%270;ctx.fillStyle=i%4===0?'#e6c98b':'#79d8e5';ctx.globalAlpha=.18+((i+frame)%9)/18;ctx.fillRect(x,y,i%6===0?2:1,1);}ctx.globalAlpha=.12+Math.sin(frame/48*Math.PI*2)*.05;ctx.fillStyle='#56d9df';ctx.fillRect(212,184,56,2);ctx.globalAlpha=1;openingFrame=requestAnimationFrame(draw);}openingFrame=requestAnimationFrame(draw);}
function showOpening(){state.view='opening';state.modal=null;state.openingReady=false;sound.set('music',false);sound.set('effects',false);openingStart=performance.now();clearTimeout(openingTimer);render();openingTimer=setTimeout(()=>{if(state.view==='opening'){state.openingReady=true;render();}},3000);}
function startTutorial(){if(!state.practice)state.practiceReturnRoll=state.awaitingRoll;state.awaitingRoll=false;state.practice=T.createTutorial();state.view='run';state.modal=null;state.first=false;state.notice='';clearSelection();render();}
function exitTutorial(){state.awaitingRoll=Boolean(state.practiceReturnRoll);state.practiceReturnRoll=false;feedback.finish();writeFlag();state.practice=null;state.view=state.run?'run':profile.hero?'menu':'characters';state.modal=null;state.notice='연습을 마쳤습니다. 탐험은 독립적으로 진행됩니다.';clearSelection();}
function selectedCard(){return active()?.combat?.hand.find(c=>c.uid===state.card);}
function restUpgradeText(card,run){
 const current=new Set(E.effectText(card,false,run).split(' · '));
 return E.effectText(card,true,run).split(' · ').map(part=>
  current.has(part)?part:`<strong>${part}</strong>`
 ).join(' · ');
}
function handCardRequirement(inst,r){
 const card=CARDS[inst.id];
 return card.curse?"저주 · 유료 처분":card.need===0?"주사위 없이 사용":(inst.up&&E.modern(r)&&E.upgradedSpell(inst.id,true).condition!==card.condition?'아무 주사위 1개':CONDITIONS[card.condition]);
}
function cardMarkup(inst,mode='hand'){let card=CARDS[inst.id],theme=cardTheme(inst.id),r=active(),selected=mode==='hand'&&state.card===inst.uid,avail=mode==='hand'&&!state.awaitingRoll&&!state.visualRolling&&E.available(r,inst.uid),p=mode==='hand'&&!state.awaitingRoll&&!state.visualRolling&&(state.dice.length||card.need===0)?E.preview(r,inst.uid,card.need===0?[]:state.dice):null;let status=mode==='hand'?(state.awaitingRoll?'◇ 먼저 주사위를 굴리세요':state.visualRolling?'◇ 굴림 결과 확인 중':card.curse?'⚠ 저주 · 사용/전환 불가':r.combat.retainedCard===inst.uid?'⌁ 저장 중 · 교환 제외':p?.ok?'✓ 선택한 눈으로 발동 가능':avail?(state.dice.length?'✓ 다른 눈으로 일반 시전 가능':'✓ 일반 시전 가능'):r.combat.dice.length<card.need?`◇ 주사위 ${card.need}개 필요 (남은 ${r.combat.dice.length}개)`:'◇ 일반 시전: 맞는 눈 없음'):inst.up?'강화 완료':mode==='upgrade'?'선택하면 이 카드 강화':'주문 공식';let action=mode==='reward'?'reward':mode==='upgrade'?'upgrade':mode==='hand'?'card':'noop';const tag=mode==='rewardOverview'?'article':'button';return `<${tag} class="card ${card.type==='금제'?'forbidden':''} ${selected?'selected':''} ${p?.ok&&state.dice.length&&card.need>0?'compatible':''} ${mode==='hand'&&!avail?'unavailable':''}" data-element="${theme.element}" data-role="${theme.role}" style="--card-tone:${theme.tone}" ${mode==='rewardOverview'?'':`data-action="${action}"`} data-uid="${inst.uid||''}" data-id="${inst.id}" ${mode==='upgrade'&&card.damage?'data-g04-attack':''} ${mode==='upgrade'&&card.block?'data-g04-guard':''} data-ado-card="${inst.id}" data-card-up="${Boolean(inst.up&&r&&E.modern(r))}" aria-pressed="${selected}" ${mode==='reference'?'aria-disabled="true"':''}><span class="card-top"><span >${theme.elementName} · ${theme.label}</span><span>${inst.up?'강화 + · ':''}${mode==='hand'?'눈 '+card.need+'개':card.need+' ◇'}</span></span>${spellArt(card)}<strong>${card.name}${inst.up?' +':''}</strong><span class="condition">${handCardRequirement(inst,r)}</span><span class="effect">${mode==='upgrade'?'현재 · ':''}${E.effectText(card,inst.up,mode==='reference'&&state.view==='menu'?{rules:'range-v1',balance:'depth-v2',difficulty:'standard'}:r||{rules:'range-v1',balance:'depth-v2',difficulty:'standard'})}</span>${mode==='upgrade'?`<span class="effect upgrade-preview">강화 후 · ${restUpgradeText(card,r)}</span>`:''}<span class="card-state">${selected?'● 선택됨 · ':''}${card.hero?HEROES[card.hero].name.split(' · ')[0]+' 전용 · ':''}${status}</span></${tag}>`;}
function health(entity,label){let side=label==='적 HP'?'enemy':'player',r=active();return `<div class="hp-label"><span>${label}</span><strong>${entity.hp} <small>/ ${entity.maxHp}</small></strong></div><div class="hp-track"><span style="width:${100*entity.hp/entity.maxHp}%"></span></div><div class="status">${['block','burn','weak'].map(key=>statusChip(key,entity[key],side,r)).join('')}</div>`;}
function header(){let r=active();return `<header><a class="wordmark" href="#" data-action="menu"><span class="mark">⌘</span><span>아르케니아<small>심층관측 <b>v0.23.3</b></small></span></a><nav aria-label="게임 메뉴">${button(sound.prefs.music||sound.prefs.effects?'♫ 소리 끄기':'♫ 소리 켜기','soundtoggle','audio-quick')}${button('설정','audio')}${button('저장·백업','save')}${button('몬스터 도감','codex')}${r?button('덱 · 유물','deck'):''}${button('서가 · 연구','formulas')}${button('도움말','help')}${button('메뉴','menu')}</nav></header>`;}
function menu(){return `<section class="landing"><div class="hero-copy"><span class="eyebrow">ARKENIA / FIELD RESEARCH 001</span><h1>심층에서,<br>가능성을 관측하다.</h1><p>예측할 수 없는 마력. 해석할 수 있는 주사위.<br>주문을 배분하고, 불리한 눈을 조율하고,<br>다음 턴의 가능성을 남겨 두세요.</p><div class="hero-actions">${state.run?button('진행 중인 탐험 계속 · '+(HEROES[state.run.heroId]?.name?.split(' · ')[0]||'방문자')+' · '+(state.run.screen==='combat'?state.run.combat.enemy.name:Math.max(1,expeditionFloor(state.run))+'층'),'resume','primary'):button('새 탐험 시작','new','primary')}${button('튜토리얼 시작','tutorial')}${button('새 수급 연습','resourceTutorial')}${button('AI 관전','watchStart')}</div>${state.run?button('같은 방문자로 새 탐험','restart','text-button'):''}${profile.hero?button('모험을 포기하고 귀향','retire','text-button'):''}${button('오프닝 다시 보기','replayOpening','text-button')}<label class="seed-label">탐험 시드 <input id="seed" type="number" value="${esc(state.seed)}" placeholder="비워 두면 무작위" inputmode="numeric"></label><p class="subtle">설치와 네트워크 없이 실행<br>${esc(profileStore.status)}<br>새 탐험은 네 깊이 중 선택 · 탐사 18~24구역<br>파일 이동·브라우저 변경 전에는 ‘저장·백업’에서 백업하세요.</p></div><div class="pixel-hero"><div class="hero-stage">${scenery('archive')}${heroArt(profile.hero||'scholar','menu-hero')}<span class="hero-stamp">FIELD OBSERVATION<br><b>아르케니아 지하 봉인 구획</b></span></div><p>서고 · 마력 공방 · 지하 온실 / 몬스터 ${Object.keys(MONSTERS).length}종</p></div></section>${archiveHome(profile)}<section class="principles"><article><b>01 / 배분</b><h3>주사위가 주문이 됩니다</h3><p>남긴 손패와 주사위가 다음 턴 공급을 바꿉니다. 지금과 다음 턴을 함께 고르세요.</p></article><article><b>02 / 조율</b><h3>운을 해석하는 선택</h3><p>눈을 바꾸거나 다음 턴에 보관해 새로운 가능성을 여세요.</p></article><article><b>03 / 강행</b><h3>대가를 아는 힘</h3><p>조건을 넘어서 시전할 수 있습니다. 반동은 행동 전에 보입니다.</p></article></section>`;}
function storyMapNote(r){
 if(!r.story)return '';
 const story=HERO_STORIES[r.heroId];
 if(r.node===-1)return `<section class="story panel" aria-label="탐사 목적"><h2>탐사 목적</h2><p>${story.intro}</p></section>`;
 if(expeditionFloor(r)===6)return '<section class="story panel" aria-label="상부 조사"><h2>상부 조사</h2><p>전시 지도에는 옛 대폭발이 바꾼 물길이 남아 있다. 다른 전시판에는 마법의 신 아르카스가 그려져 있다. 상부 회수 목록 끝에는 이번 사고의 하부 부록으로 이어지는 인계 번호가 적혀 있다.</p></section>';
 if(expeditionFloor(r)===20)return `<section class="story panel" aria-label="심층 조사"><h2>심층 조사</h2><p>${story.evidence}</p></section>`;
 return '';
}
function mapScreen(r){if(journey(r))return webMapScreen(r);let next=r.node+1;return `<section class="section-title"><span class="eyebrow">CHAPTER I / SEALED OBSERVATORY</span><h1>봉인된 관측실</h1><p>세 경로 중 하나로 내려가세요. 전투 구역에서 경로를 바꾸거나 같은 길을 따라갈 수 있습니다.</p></section><div class="map-layout"><section class="panel journey"><h2>탐사 경로 <span>${Math.max(0,r.node+1)} / 6 구역 진입</span></h2><ol class="map-nodes">${NODES.map((n,i)=>`<li class="${i===next?'current':i<=r.node?'visited':'locked'}"><span class="node-number">${i<=r.node?'✓':String(i+1).padStart(2,'0')}</span><div><strong>${n.name}</strong><small>${i===next?'지금 갈 수 있는 구역':i<=r.node?'탐사 완료':'앞으로의 경로'}</small>${i===next?`<div class="routes">${n.choices.map(type=>['battle','elite'].includes(type)?Object.keys(BIOMES).filter(key=>BIOMES[key].boss).map(biome=>button(`${routeArt(biome,type)}<strong>${BIOMES[biome].name}</strong><small>${NODE_LABELS[type]} · ${E.encounterPool(biome,type,r).length}종 중 무작위</small>`,'route','route-choice',`data-type="${type}" data-biome="${biome}"`)).join(''):button(type==='boss'?`${routeArt(r.biome,'boss')}<strong>${BIOMES[r.biome].name} 심층</strong><small>보스 · ${ENEMIES[BIOMES[r.biome].boss].name}</small>`:NODE_LABELS[type],'route',type==='boss'?'route-choice danger':'',`data-type="${type}"`)).join('')}</div>`:''}</div></li>`).join('')}</ol></section><aside><section class="panel"><span class="eyebrow">${HEROES[r.heroId]?.name||'현장 연구 마법사'}</span><h2>탐험 상태</h2>${health(r.player,'생명력')}<p>${ruleLabel(r)}<br>현재 경로: ${BIOMES[r.biome].name}<br>덱 ${r.deck.length}장 · 유물 ${r.relics.length}개<br>전투 승리 ${r.kills}회 · 시드 ${r.seed}</p>${button('덱과 유물 확인','deck')}</section><section class="panel journal-note"><h3>탐사 기록</h3><p>“관측할 때마다 값이 달라진다. 오류가 아니라면, 우리는 무엇을 측정하고 있는 걸까.”</p><small>지하 봉인 구획 · 현장 기록 초안</small></section></aside></div>`;}
function battleRecords(r){let key=r.seed+':'+r.heroId+':'+r.node+':'+r.combat.key;if(state.recordKey!==key){state.recordKey=key;state.recordExpanded=new Set();state.recordScroll=0;}let c=r.combat,entries=state.rollLog?state.rollLog.map((detail,i)=>({serial:-(i+1),detail,turn:c.turn})):c.journal||c.log.map((detail,i)=>({serial:-(i+1),detail,turn:c.turn})),visibleEntries=r.monsterTactics?entries.filter(entry=>entry.detail!==(c.enemy.tacticsTrait??c.enemy.trait)):entries,actor=(HEROES[r.heroId]?.name||'모험가').split(' · ')[0],open=state.recordsOpen??window.innerWidth>=1200;return `<details class="panel log-panel battle-records" ${open?'open':''}><summary>전투 기록 <small>최신순 · ${visibleEntries.length}/200</small></summary><p class="record-note">이번 전투의 최근 200건 · 자세히에서 계산 확인</p><ol class="combat-log">${visibleEntries.map((entry,i)=>{let e=entry.event,extra=e?`${e.card?'사용 공식: '+CARDS[e.card].name+(e.force?' · 강행':'')+'<br>':''}${e.dice?'사용 주사위: '+(e.dice.length?e.dice.join(' + '):'없음 · 주사위 없이 사용')+'<br>':''}${e.hpDamage!==undefined?'실제 적 HP 피해: '+e.hpDamage+'<br>':''}${e.enemyHp!==undefined?'적 남은 HP: '+e.enemyHp+'<br>':''}${e.playerHp!==undefined?'내 남은 HP: '+e.playerHp:''}`:'';return `<li class="${i===0?'latest':''}${entry.detail.startsWith('관찰 · ')?' observation-entry':''}" data-log-serial="${entry.serial||0}"><span class="log-turn">${entry.turn||'이전'}턴</span><p>${esc(narrative(entry,r,actor))}</p><details class="log-details" ${state.recordExpanded?.has(entry.serial)?'open':''}><summary>자세히</summary><div>${esc(entry.detail)}${extra?'<hr>'+extra:''}</div></details></li>`;}).join('')}</ol></details>`;}
function soleDicePair(r){
 const inst=selectedCard();
 if(!inst||state.dice.length||CARDS[inst.id].need<2||state.practice||state.awaitingRoll||state.visualRolling)return null;
 const ids=E.matchingDice(r,inst.uid);
 return ids.length===CARDS[inst.id].need?ids:null;
}
function basicPanelKey(r){
 return r?.screen==='combat'?JSON.stringify([Boolean(state.practice),r.seed??null,r.route??r.node??null,r.combat?.key,r.combat?.turn]):'';
}
function encounterPortNote(r,p){
 const c=r.combat;
 if(!E.modern(r)||!p||p.burnKills)return '';
 if(c.type==='boss'&&c.key==='boss'&&!p.enraged){
  const threshold=Math.floor(c.enemy.maxHp/2);
  const limit={...r,combat:{...c,enemy:{...c.enemy,hp:threshold}}};
  const atThreshold=E.intent(limit);
  if(atThreshold?.enraged&&atThreshold.enrageBonus>0){
   return `<p class="port-encounter-note" data-boss-threshold>과부하 조건 · 적 HP ${threshold} 이하에서 공격 +${atThreshold.enrageBonus}</p>`;
  }
 }
 if(c.key==='librarian'&&E.economic(r)&&!c.curseGiven){
  const turn=Math.ceil(c.turn/3)*3,curse=CARDS.crackedseal;
  return `<p class="port-encounter-note" data-curse-intent>${turn}턴 종료 · 사서가 행동하면 ${curse.name}이 탐험 덱에 남습니다. 뽑을 때 조율 −${curse.curseTune}회.</p>`;
 }
 return '';
}
function spellChoiceGuide(r,inst,hint){
 if(r.screen!=='combat'||!inst||state.awaitingRoll||state.visualRolling||state.watch)return '';
 const c=r.combat,spec=CARDS[inst.id],need=spec.need;
 if(spec.curse||!need)return '';
 const notice=(code,msg)=>`<span class="ado-spell-guide" data-spell-guide="${code}">${msg}</span>`;
 if(c.dice.length<need)return '';
 if(hint.length)return '';
 if(state.dice.length&&E.matchingDice(r,inst.uid,[]).length)return notice('repair','지금 고른 눈은 맞지 않습니다. 해제하면 가능한 눈이 표시됩니다.');
 const canForce=!c.forced&&E.combinations(c.dice,need).some(ids=>E.preview(r,inst.uid,ids,true).ok);
 return notice('noMatch',`일반 시전: 맞는 눈 조합 없음.${canForce?' 주사위를 선택하면 강행 가능.':''}`);
}
function eyeState(d,inst,hint){
 if(state.dice.includes(d.id))return ['selected','● 선택'];
 if(hint.includes(d.id))return ['compatible','✓ 가능'];
 if(inst)return ['unavailable','× 불가'];
 return ['normal',d.carried?'이월':'일반'];
}
function battleDie(d,inst,hint){
 if(state.awaitingRoll&&!d.carried)
  return `<button class="die unrolled" data-action="die" data-uid="${d.id}" aria-label="아직 굴리지 않은 주사위" disabled><span class="unrolled-mark">?</span><small>대기</small></button>`;
 const [kind,label]=eyeState(d,inst,hint),desc='eye-state-'+d.id;
 return `<button class="die ${d.carried?'carried':''} ${kind}" data-eye-state="${kind}" data-action="die" data-uid="${d.id}" aria-label="주사위 ${d.value}${d.carried?' 이월':''}" aria-pressed="${kind==='selected'}" aria-describedby="${desc}">${dicePips(d.value)}<b>${d.value}</b><small id="${desc}">${label}</small></button>`;
}
function quickBattleDie(d,inst,hint){
 const [kind,label]=eyeState(d,inst,hint);
 return `<button type="button" data-action="quickDie" data-eye-state="${kind}" data-uid="${d.id}" aria-label="주사위 눈 ${d.value} · ${label}" aria-pressed="${kind==='selected'}">${d.value}<small>${label}</small></button>`;
}
let basicEyeReturn=false;
function castRouteButton(target,label){
 return button(label,'castRoute','f03-route',`data-target="${target}"`);
}
function castNext(remaining,mode){
 if(state.practice||mode==='normal'||mode==='forced')return '';
 const eyes=remaining.length?`<span>남은 눈 ${remaining.map(d=>d.value).join(' · ')}</span>`:'';
 return `<div class="f03-next">${eyes}${remaining.length?castRouteButton('basic','기본 행동으로 이동'):castRouteButton('end','턴 종료로 이동')}</div>`;
}
function basicUsePath(r){
 if(r.screen!=='combat'||state.practice||state.watch||state.awaitingRoll||state.visualRolling)return '';
 const dice=r.combat.dice,selected=state.dice.length===1?dice.find(d=>d.id===state.dice[0]):null;
 const next=!dice.length?'기본 행동에 쓸 눈이 없습니다.':selected?`선택한 눈 ${selected.value}`:castRouteButton('dice','눈 1개 고르고 돌아오기');
 return `<div class="f03-basic-path">${next}</div>`;
}
function moveCastRoute(to){
 let target;
 if(to==='basic'){
  const details=$('.battle-footer details[data-basic-turn]');
  if(details){details.open=true;target=details.querySelector('summary');}
 }else if(to==='dice'){
  target=$('.dice-zone [data-action="die"][aria-pressed="true"]:enabled')||$('.dice-zone [data-action="die"]:enabled');
 }else if(to==='end')target=$('.battle-footer .end-turn:enabled');
 basicEyeReturn=Boolean(target&&to==='dice');
 target?.focus({preventScroll:true});
 target?.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
}
let turnForecastObserver;
function forecastNote(r,p,compact){
 const next=p.burnKills?'화상으로 행동 전 쓰러질 예정':intentName(r,p);
 const hp=hpLossText(p.hpDamageRange??p.hpDamage,'내 HP');
 return `<p class="${compact?'f04-forecast':'f01-intent'}"${compact?' hidden':''}><b>적 예고 · ${esc(next)}</b><span>지금 턴 종료 시 ${hp}</span></p>`;
}
function turnTools(r,p){
 if(r.screen!=='combat'||state.watch||state.practice)return '';
 const c=r.combat,ready=!state.awaitingRoll&&!state.visualRolling;
 const link=(to,label)=>button(label,'turnView','f04-jump',`data-target="${to}"`);
 return `<div class="f04-turn-tools"><div class="f04-turn-links">${link('intent','전체 적 예고')}${ready&&(c.dice.length||c.observed)?link('observe','관측으로 이동'):''}${ready&&c.dice.length&&c.tunes>0?link('tune','조율로 이동'):''}</div>${forecastNote(r,p,true)}</div>`;
}
function bindTurnForecast(){
 turnForecastObserver?.disconnect();
 const note=$('.f04-forecast'),full=$('[data-turn-point="intent"]');
 if(!note||!full)return;
 const sync=visible=>{note.hidden=visible;};
 const box=full.getBoundingClientRect();
 sync(box.bottom>0&&box.top<innerHeight&&box.right>0&&box.left<innerWidth);
 turnForecastObserver=new IntersectionObserver(([entry])=>sync(entry.intersectionRatio>0));
 turnForecastObserver.observe(full);
}
let turnReturn=null;
function renderTurnReturn(r){
 $('.f05-return')?.remove();
 if(!turnReturn||state.watch||!$('.f04-turn-tools')||turnReturn.key!==basicPanelKey(r)){turnReturn=null;return;}
 const target=$(`[data-turn-point="${turnReturn.point}"]`);
 target?.insertAdjacentHTML('beforeend',`<div class="f05-return">${button('시전 영역으로 돌아가기','turnBack','f04-jump')}</div>`);
}
function moveTurnView(point){
 const target=$(`[data-turn-point="${point}"]`);
 if(!target)return;
 const r=active();
 turnReturn={point,key:basicPanelKey(r)};
 renderTurnReturn(r);
 target.focus({preventScroll:true});
 target.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
}
function returnTurnView(){
 if(!turnReturn)return;
 const origin=$(`.f04-turn-tools [data-target="${turnReturn.point}"]`)||$('.f04-turn-tools [data-target="intent"]');
 turnReturn=null;
 renderTurnReturn(active());
 origin?.focus({preventScroll:true});
 origin?.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
}
function castContext(r,p,inst,normal,forced){
 if(r.screen!=='combat'||!inst||state.watch||state.awaitingRoll||state.visualRolling)return '';
 const card=CARDS[inst.id],remaining=r.combat.dice,condition=handCardRequirement(inst,r);
 const mode=normal?.ok?'normal':forced?.ok?'forced':remaining.length<card.need?'shortage':'waiting';
 const labels={normal:'✓ 일반 발동 가능',forced:'☍ 강행 발동 가능',shortage:'! 주사위 부족',waiting:'눈 선택 확인'};
 const eyes=remaining.filter(d=>state.dice.includes(d.id)).map(d=>d.value);
 const payment=mode==='normal'||mode==='forced'?(card.need?`눈 ${eyes.join(' · ')} 소모`:'주사위 소모 없음'):'';
 const cost=mode==='shortage'?`필요 ${card.need}개 · 남은 ${remaining.length}개`:[payment,`${mode==='forced'?'일반 조건 · ':''}${condition}`].filter(Boolean).join(' · ');
 return `<div class="f01-cast-context">${card.curse?'':`<div class="f01-cost"><b class="f02-mode" data-mode="${mode}">${labels[mode]}</b><span>${esc(cost)}</span></div>`}${castNext(remaining,mode)}${state.practice?forecastNote(r,p,false):''}</div>`;
}
function combatScreen(r,basicOpen=false){let c=r.combat,p=E.intent(r),inst=selectedCard(),hint=state.awaitingRoll||state.visualRolling?[]:E.matchingDice(r,state.card,state.dice),normal=inst&&!state.awaitingRoll&&!state.visualRolling?E.preview(r,inst.uid,state.dice):null,forced=inst&&!state.awaitingRoll&&!state.visualRolling?E.preview(r,inst.uid,state.dice,true):null;let forecast=q=>`<b class="f02-forecast-hp">${hpLossText(q.enemyHpDamageRange??q.enemyHpDamage,'적 HP')}</b> · 방어 +${valueText(q,'block')}${q.burn?` · 화상 +${valueText(q,'burn')}`:''}${q.weak?` · 약화 ${q.weak}턴`:''}${q.heal?` · HP +${valueText(q,'heal')}`:''}${q.card.draw?` · 지금 ${q.card.draw}장 뽑기`:''}${q.card.tune?` · 조율 +${q.card.tune}회`:''}${q.card.gainDice?` · 새 주사위 +${q.card.gainDice} (상한6)`:''}${q.card.nextDice?` · 다음 턴 주사위 +${q.card.nextDice}`:''}${q.card.nextDraw?` · 다음 턴 시작에 ${q.card.nextDraw}장 더 뽑기`:''}${E.modern(r)?` · ${ELEMENTS[q.element].name} ×${q.affinity}`:''}<br>불안정 ${q.delta>=0?'+':''}${q.delta} → ${q.afterInstability}${q.backlash?` <strong class="risk">⚠ 반동 HP −${valueText(q,'backlash')} (방어 무시)</strong>`:' · 반동 없음'}${q.ranges?.thorns[1]?` <strong class="risk">⚠ 반사 HP −${rangeText(q.ranges.thorns)} · 처치 일격에도 발생</strong>`:''}`;let info=normal?.ok?normal:forced?.ok?forced:null;const guide=info?'':spellChoiceGuide(r,inst,hint),lacking=inst&&c.dice.length<CARDS[inst.id].need;return `<div class="combat-title"><span class="eyebrow">${state.practice?'PRACTICE / 연습':'SECTOR '+String(r.node+1).padStart(2,'0')+' / '+(journey(r)?ROUTE_LABELS[r.history.at(-1).type]:NODES[r.node].name)} · ${ruleLabel(r)}</span><h1>${c.turn}턴 <small>주사위를 배분할 시간</small></h1>${E.traitFor(r)?`<button class="hero-trait combat-trait" data-action="playerinfo" title="${esc(E.traitFor(r).text)}"><strong>${E.traitFor(r).name} ⓘ</strong><small>${E.traitProgress(r)}</small></button>`:''}</div>${relicStrip(r)}<div class="combat-layout"><div class="battle-main">${battleStage(r,state.burst,p)}<section class="arena"><article class="player-panel panel"><span class="eyebrow">${button((HEROES[r.heroId]?.name||'연구 마법사')+(E.modern(r)?' · '+ELEMENTS[E.playerAffinity(r).element].name:'')+' ⓘ','playerinfo','enemy-name')}</span>${health(r.player,'내 HP')}<div class="instability">${statusChip('instability',c.instability,'player',r)}<small>5 이상이면 반동 HP ${rangeText(E.backlashRange(r))} 피해 · 방어 무시</small></div></article><article class="enemy-panel panel ${state.flash==='spell'?'spell-flash':''}"><div class="enemy-heading">${monsterSprite(c.enemy,'hud-sprite')}<div><span class="eyebrow">${p.enraged?'⚠ 과부하 · 공격 +'+(p.enrageBonus||3):'관측 대상'}</span><h2>${button(c.enemy.name+' ⓘ','enemyinfo','enemy-name')}</h2>${r.monsterTactics?'':`<small class="enemy-trait">${c.enemy.trait}</small>`}</div></div>${health(c.enemy,'적 HP')}${turnRiskNote(r,p)}${encounterPortNote(r,p)}${intentMarkup(r)}</article></section><section class="panel dice-panel"><div class="row between"><h2>${state.awaitingRoll?'굴림을 기다리는 마력':'관측한 마력'} <small>선택 ${state.dice.length} · ✓ 호환 / ● 선택 / × 일반 시전 불가</small></h2><label class="auto-reveal-quick"><input id="auto-reveal-quick" type="checkbox" data-action="autoRevealQuick" ${autoReveal?'checked':''}> 자동 공개</label>${state.awaitingRoll?button('⚄ 주사위 굴리기','roll','primary roll-button'):button('선택 취소','cancel','text-button')}</div><div class="dice-tools"><div class="dice-zone">${c.dice.map(d=>battleDie(d,inst,hint)).join('')||'<p>남은 주사위가 없습니다. 턴을 종료하세요.</p>'}</div><div class="observation" data-turn-point="observe" tabindex="-1"><b>⌁ 관측 슬롯 ${c.observed?`[ ${c.observed.value} ]`:'[ 비어 있음 ]'}</b><small>${r.relics.includes('echo')&&!c.observed&&state.dice.length===1&&c.dice.some(d=>d.id===state.dice[0]&&!d.carried)?'잔향 보존기 · 지금 방어 +2. 이 눈은 다음 턴에 사용합니다.':c.observed?'다음 턴에도 이 눈을 유지 · 이번 턴 사용 불가':'미사용 주사위 1개를 고른 뒤 보관할 수 있습니다.'}</small>${c.observed?button('보관 취소','unobserve'):button('다음 턴에 보관','observe')}</div></div>${E.economic(r)?resourcePreview(r):''}<div class="tuning" data-turn-point="tune" tabindex="-1"><span>조율 <b>${c.tunes}회</b> 남음</span>${button('눈 −1','tune','', 'data-mode="-1"')}${button('눈 +1','tune','','data-mode="1"')}${button('재굴림','tune','','data-mode="reroll"')}${E.economic(r)?button(c.converted?'변환 사용함':r.relics.includes('indexTab')&&state.dice.length===1&&c.dice.some(d=>d.id===state.dice[0]&&d.value<=2)?'카드 최대 2장으로 변환':'주사위 → 카드','convert','',c.converted?'disabled':''):''}<small>주사위 1개 선택 · 세 방식이 횟수 공유</small></div></section><section class="hand-section"><div class="row between"><h2>손패 <small>${c.hand.length}장</small></h2><div class="piles">${pileButton('덱',c.draw.length,'drawpile')}${pileButton('버림',c.discard.length,'discardpile')}${pileButton('제외',c.exhaust.length,'exhaustpile')}</div></div>${cardRetention(r)}<div class="hand">${c.hand.map(card=>cardMarkup(card)).join('')||'<p class="panel">손패가 비었습니다. 남은 주사위는 기본 행동이나 관측에 쓰세요.</p>'}</div></section><section class="panel casting"><div class="preview"><span class="eyebrow">시전 전 확인</span>${turnTools(r,p)}${castContext(r,p,inst,normal,forced)}${inst&&CARDS[inst.id].need>0&&!state.awaitingRoll&&!state.visualRolling?`<div class="quick-dice" role="group" aria-label="시전에 쓸 주사위"><small>주사위 ${state.dice.length}/${CARDS[inst.id].need}개 · 다시 눌러 해제</small>${c.dice.map(d=>quickBattleDie(d,inst,hint)).join('')}</div>`:''}<strong>${inst?button(CARDS[inst.id].name+(inst.up?' +':'')+' <small>상세</small>','cardInfo','card-effect-info',`aria-label="${esc(CARDS[inst.id].name)} 상세보기"`):'카드와 주사위를 선택하세요'}</strong><p>${guide}${info?forecast(info):guide||lacking?'':normal?normal.reason:'카드를 선택한 뒤 필요한 개수의 주사위를 누르세요. 순서를 바꿔도 됩니다.'}</p></div><div class="cast-buttons">${soleDicePair(r)?button('맞는 주사위 함께 선택','selectPair'): ''}${button('✦ 주문 발동','cast','primary',normal?.ok?'':'disabled')}${button(`☍ 강행 시전 ${c.forced?'(사용함)':'(+2)'}`,'force','danger',forced?.ok?'':'disabled')}<small>강행: 눈 조건 무시 · 턴당 1회</small></div></section><div class="battle-footer"><details data-basic-turn="${esc(basicPanelKey(r))}"${basicOpen?' open':''}><summary>카드 없이 기본 행동</summary>${basicUsePath(r)}<div class="row">${button('마력탄 · 피해 '+rangeText(E.basicPreview(r,'attack').ranges?.damage??E.basicPreview(r,'attack').damage),'basic','','data-kind="attack"')}${button('기본 방어 · 방어 '+rangeText(E.basicPreview(r,'block').ranges?.block??3),'basic','','data-kind="block"')}<small>선택한 주사위 1개 소모 · 무속성 · 반사 능력이 있다면 직접 HP 피해 시 반사 발생</small></div></details>${button('턴 종료 →','end','end-turn primary')}</div></div><aside class="battle-aside"><section class="panel quick-guide"><h3>이번 턴의 선택</h3><ol><li>적의 다음 행동 확인</li><li>카드와 주사위 선택</li><li>예상 결과 확인 → 발동</li><li>관측 보관 또는 턴 종료</li></ol>${button('규칙 다시 보기','help','text-button')}</section>${battleRecords(r)}</aside></div>`;}
function battleBackdrop(r){let html=combatScreen(r).replace(/data-action="[^"]*"/g,'').replace(/<button /g,'<button disabled tabindex="-1" ');return `<div class="victory-backdrop" inert aria-hidden="true">${html}</div>`;}
function rewardCursePortNote(r){
 if(r.combat?.key!=='librarian'||!r.combat.curseGiven||!r.deck.some(c=>c.id==='crackedseal'))return '';
 const curse=CARDS.crackedseal;
 return `<aside class="port-reward-curse" data-reward-curse aria-label="탐험에 남은 저주"><strong>${curse.name} · 다음 전투에도 남음</strong><p>사서가 탐험 덱에 남긴 저주입니다. 뽑을 때 조율 −${curse.curseTune}회.</p>${button('덱에서 저주 확인','portCurseDeck')}</aside>`;
}
function rewardScreen(r){return `<div class="victory-scene">${battleBackdrop(r)}<section class="victory-panel" aria-label="전투 보상"><section class="reward-title"><span class="eyebrow">ENCOUNTER COMPLETE</span><h1>관측 기록을 확보했습니다.</h1><p>${r.followupReward==='active'?'추가 카드 보상입니다.':r.followupReward==='pending'?'이 선택 뒤에 카드 보상이 한 번 더 열립니다.':''} <span class="wide-reward-pick-copy">공식 한 장을 고르거나 건너뛰세요.</span><span class="mobile-reward-skip-location">한 장 선택 · ‘카드 없이 계속’은 목록 아래</span></p>${TERRAIN_ROUTES[r.route]?.victoryRisk?'<p>유리 파쇄장 통과 · 경로 위험 '+r.risk+'/6</p>':''}${r.route===WORKSHOP_ROUTE&&r.followupReward!=='active'?'<p>열 교환실 보상 · 냉기 공격 또는 다음 턴을 준비하는 방호식 포함</p>':''}${r.route===SEALED_STACKS_ROUTE&&r.followupReward!=='active'?'<p>봉인 열람실 보상 · 조류의 맥동 또는 명징한 공식 포함</p>':''}${expeditionFloor(r)===23&&deepEliteSupply(r)&&r.route==='s23-1'?`<p>정예 보급 · HP 최대 ${DEEP_ELITE_RECOVERY} 회복 적용</p>`:expeditionFloor(r)===23&&goldEliteSupplyRoute(r)?`<p>정예 보급 · HP 최대 ${GOLD_ELITE_RECOVERY} 회복 적용 · 보스전 시작 방어 +${GOLD_ELITE_OPENING_BLOCK}</p>`:''}<p>내 HP ${r.player.hp} / ${r.player.maxHp}${E.economic(r)?` · 은화 +${r.lastCoins} (소지 ${r.gold})`:''}</p></section>${r.followupReward==='active'?'':relicAward(r)}${rewardCursePortNote(r)}<h2 class="card-reward-label">주문 공식 · 카드 1장 선택</h2><div class="rewards">${r.rewards.map(id=>`<div>${cardMarkup({id},'rewardOverview')}<button data-action="rewardDeck" data-id="${id}" aria-label="${esc(CARDS[id].name)} 내 덱과 비교">내 덱 ${r.deck.filter(c=>c.id===id).length}장 · 비교</button>${button('덱에 추가','reward','reward-pick',`data-id="${id}" aria-label="${esc(CARDS[id].name)} 덱에 추가"`)}</div>`).join('')}</div><div class="reward-actions">${button('카드 없이 계속','skipreward')}<small>${r.followupReward==='pending'?'다음 카드 보상으로 이어집니다.':'이 선택을 마치면 경로로 돌아갑니다.'}</small></div></section></div>`;}
function eventScreen(r){
 const ev=(journey(r)?EXPEDITION_EVENTS:EVENTS)[r.event], story=descentEvent(r);
 const detail=story?'끊어진 선 아래에서 렌즈 받침이 떨렸다. 짧게 두 번, 길게 한 번. 받침 아래에서 관이 두 갈래로 갈라졌다. 렌즈를 복구하면 공방 점검로를 열 수 있다. 서고 우회로의 문은 열려 있고, 안쪽에서도 기척이 난다.':ev.text;
 const options=ev.options.map((option,index)=>{
  const route=story?DESCENT_ROUTES[index]:null;
  const label=route?route.option:option.label;
  let outcome=journey(r)?`${option.cost?` · HP −${option.cost}`:''}${option.heal?` · HP +${rangeText(E.recoveryRange(r,option.heal))}`:''}${option.card?` · ${CARDS[option.card].name}`:''}${option.relic?(story&&r.relics.includes(option.relic)?` · 기존 렌즈 보유 / 대신 HP +${rangeText(E.recoveryRange(r,6))}`:` · ${RELICS[option.relic].name}`):''} · 위험 ${option.risk>0?'+':''}${option.risk||0}`:'';
  if(!journey(r)&&option.heal)return button(label.replace('HP '+option.heal,'HP '+rangeText(E.recoveryRange(r,option.heal))),'event','',`data-index="${index}"`);
  const disabled=story&&option.cost&&r.player.hp<=option.cost;
  const enemy=route?(r.graph?.rows[r.node+1]?.find(n=>n.id===route.id)?.enemy??route.enemy):null;
  const preview=enemy?`<br><small>${MONSTERS[enemy].name}${disabled?` · HP ${option.cost+1} 이상 필요`:''}</small>`:'';
  return button(label+outcome+preview,'event','',`data-index="${index}"${disabled?' disabled':''}`);
 }).join('');
 return `<section class="story panel"><span class="eyebrow">${story?'19구역 · 봉인 서고':'RESEARCH NOTE / '+(r.node+1)}</span><div class="story-sigil">▤</div><h1>${ev.name}</h1><p>${detail}</p><div class="choices">${options}</div></section>`;
}
function finalRestBrief(r){
 if(!r.regionalLayout||r.difficulty!=='standard'||expeditionFloor(r)!==15)return '';
 const region=r.graph.rows[r.node].find(n=>n.id===r.route)?.region;
 const gate=r.graph.rows.at(-1).find(n=>n.region===region&&n.type==='boss');
 if(!gate)return '';
 const boss=enemyFor(r,gate.enemy,18,'regular');
 const i=boss.pattern.findIndex(a=>a.checked&&(a.brace||a.interrupt));
 const a=boss.pattern[i];
 const tell=a?`${i+1}턴 ${a.label} · ${a.brace?'현재 방어':'직접 HP 피해'} ${a.brace||a.interrupt} 이상이면 저지`:boss.trait;
 return `<fieldset class="g04-rest"><legend>최종 관문 준비 · ${boss.name}</legend><p>${tell}</p><details><summary>보유 유물 ${r.relics.length}개 확인</summary>${r.relics.map(id=>`<p><b>${RELICS[id].name}</b> · ${RELICS[id].text}</p>`).join('')}</details>${[['all','전체'],['attack','공격'],['guard','방어']].map(([id,name])=>`<label><input type="radio" name="g04-role" value="${id}" ${id==='all'?'checked':''}>${name} ${r.deck.filter(c=>E.canUpgrade(r,c)&&(id==='all'||CARDS[c.id][id==='attack'?'damage':'block']>0)).length}장</label>`).join('')}</fieldset>`;
}
function restScreen(r){
 const missing=r.player.maxHp-r.player.hp;
 const healing=E.recoveryRange(r,22).map(n=>Math.min(missing,n));
 const label=missing?'휴식 · HP '+rangeText(healing)+' 회복':'휴식 · 현재 최대 HP (회복 0)';
 return `<section class="section-title"><span class="eyebrow">A QUIET MOMENT</span><h1>안전 연구 구역</h1><p>한 가지 행동만 가능합니다. 현재 HP ${r.player.hp} / ${r.player.maxHp}${journey(r)?` · 휴식 진입으로 경로 위험 +1 (현재 ${r.risk}/6)`:""}</p>${button(label,'heal','primary')}</section>${finalRestBrief(r)}<h2>또는 카드 1장 강화 <small>이번 탐험 동안 선택한 한 장에 적용 · 카드당 1회</small></h2><div class="hand upgrade-list">${r.deck.filter(c=>E.canUpgrade(r,c)).map(c=>cardMarkup(c,'upgrade')).join('')}</div>`;}
function resolvedEnding(r){
 const ending=storyEnding(r);
 if(ending)return ending;
 if(!descentCampaign(r)||r.screen!=='won')return null;
 if(stageCount(r)===18)return {title:'귀환로를 열었다',paragraphs:[
  '마지막 관측 대상을 제압하자 귀환로의 잠금쇠가 내려앉았다. 조사대는 채록함을 들고 지상으로 돌아왔다.',
  '반납대에서 구동을 멈춘 채록기의 바늘이 종이 위로 다시 내려왔다. 짧게 두 번, 길게 한 번. 종이는 접혀 봉투에 들어갔다.'
 ]};
 if(r.difficulty==='deep')return {title:'관측을 이어 갈 기록',paragraphs:[
  '마지막 관측 대상이 움직임을 멈추자 조사대는 관의 경로를 도면에 옮겼다. 지상에 남아 있던 첫 채록지에도 같은 간격의 자국이 찍혀 있었다.',
  '봉쇄선 아래까지 이어지는 관은 확인했다. 최초의 응답을 남긴 곳에는 아직 닿지 못했다.'
 ]};
 return null;
}
function finalPreparationNote(r){
 const kit=r.shop?.finalKitChoice==='boss'?finalKit(r):null;
 const packed=kit?`<p><b>구매한 준비품 · ${kit.name}</b> · ${kit.detail}</p>`:'';
 if(expeditionFloor(r)===23&&goldEliteSupplyRoute(r))return `<section class="panel" aria-label="정예 보급"><h2>정예 보급 확보</h2><p>다음 보스전은 방어 +${GOLD_ELITE_OPENING_BLOCK}로 시작합니다.</p>${packed}</section>`;
 if(expeditionFloor(r)===23&&packed)return `<section class="panel" aria-label="보스전 준비품">${packed}</section>`;
 if(r.finalApproach!==FINAL_APPROACH||expeditionFloor(r)!==22)return '';
 const boss=r.graph.rows.at(-1)[0].enemy;
 const hint={
  bloom:'관을 타고 돌아온 떨림이 뿌리의 움직임과 겹친다. 촉수를 막고, 만개가 오기 전에 남은 주사위를 어떻게 쓸지 정해 두자.',
  dragon:'회수한 기록의 여백에는 여러 타격과 큰 일격이 따로 표시돼 있다. 방어 공식이 손에 잡히지 않을 때도 대비할 수 있는지 살펴보자.',
  echoReactor:'반향 붕괴 전에 직접 피해를 주어 응축을 끊고, 노심이 역류하는 턴을 노리자.',
  fracturedMeridian:'자오환이 닫힐 때 방어를 쌓아 연타를 줄이고, 다음 턴 드러난 축에 공격을 집중하자.',
  boss:'관에서 돌아온 신호 사이로 같은 광선이 반복된다. 공격이 멎는 때를 보고, 방어와 다음 턴 준비에 쓸 주사위를 나눠 두자.'
 }[boss];
 return `<section class="panel" aria-label="최종 관측 준비"><h2>최종 관측 준비</h2><p>${hint}</p><p><b>안전 연구실</b>에서 회복 또는 카드 강화를 선택하면 위험 +1. <b>정예 관측</b>은 진입 시 위험 −1, 승리 시 유물·은화·카드 보상${deepEliteSupply(r)?`과 HP 최대 ${DEEP_ELITE_RECOVERY} 회복`:r.goldEliteSupply?`과 HP 최대 ${GOLD_ELITE_RECOVERY} 회복, 보스전 시작 방어 +${GOLD_ELITE_OPENING_BLOCK}`:''}.</p>${packed}</section>`;
}
function terrainMapNotes(r){
 return routeChoices(r).filter(n=>TERRAIN_ROUTES[n.id]&&!(r.monsterTactics&&['s21-greenhouse','s11-glass-yard'].includes(n.id))).map(n=>{
  const terrain=TERRAIN_ROUTES[n.id];
  const cards=terrain.rewards.map(id=>CARDS[id].name).join(' 또는 ');
  return `<section class="panel" aria-label="${terrain.name}"><h2>${terrain.name}</h2><p>${terrain.detail} 승리 시 ${cards} 중 한 장이 첫 카드 보상에 포함됩니다.</p></section>`;
 }).join('');
}
function districtMapNote(r){
 if(r.monsterTactics)return '';
 if(routeChoices(r).some(node=>node.id===SEALED_STACKS_ROUTE))return '<section class="panel" aria-label="봉인 열람실"><h2>서고 · 봉인 열람실</h2><p>서고의 골렘은 직접 공격을 받을 때마다 외피 수치만큼 피해를 줄입니다. 목 속성 약점을 노리거나, 눈을 조율해서 한 번에 큰 피해를 주는 공식을 준비하세요. 승리하면 조류의 맥동 또는 명징한 공식이 첫 카드 보상에 포함됩니다.</p></section>';

 return routeChoices(r).some(node=>node.id===WORKSHOP_ROUTE)? '<section class="panel" aria-label="열 교환실"><h2>공방 · 열 교환실</h2><p>용광로 도롱뇽은 저온에 약하고 행동 뒤 체력을 회복합니다. 다음 큰 공격을 버틸 방어와 회복 구간에 몰아칠 피해를 나눠 두세요. 승리하면 냉기 공격 또는 다음 턴 주사위를 준비하는 방호식이 카드 보상에 포함됩니다.</p></section>':'';
}
function descentMapNote(r){
 if(!descentCampaign(r))return '';
 if(r.node===-1)return '<p>조사대의 임무는 봉인 구획을 조사하고 기록을 회수하는 것입니다.</p>';
 if(descentEvent(r)){
  const route=DESCENT_ROUTES.find(route=>route.id===r.descentRoute);
  return route?`<p>확보한 경로 · ${route.name}. 지도에서 다음 관측 대상을 선택하세요.</p>`:'';
 }
 const observedRoute=r.history[DESCENT_BATTLE_FLOOR-1+(r.regionalLayout?2:0)];
 if(expeditionFloor(r)>=DESCENT_BATTLE_FLOOR&&observedRoute){
  const evidence=observedRoute.route===DESCENT_ROUTES[0].id
   ?'복구한 렌즈의 초점이 세 번의 떨림에 맞춰 흔들렸다. 점검로 끝의 관은 폐쇄 도면에서 비워 둔 아래층으로 이어졌다.'
   :'서가 뒤에 손을 대자 같은 간격의 떨림이 벽 너머에서 돌아왔다. 관의 방향을 채록지에 그리자 폐쇄 도면의 빈자리가 아래층으로 이어졌다.';
  return `<details class="panel" aria-label="현장 관측 기록"${expeditionFloor(r)===DESCENT_BATTLE_FLOOR?' open':''}><summary>응답의 경로 · 현장 관측 기록</summary><p>${evidence}</p></details>`;
 }
 return '';
}
function defeatRecord(r){
 if(r.screen!=='lost')return '';
 const recent=(r.combat?.journal||[]).filter(row=>row.event&&['cast','basic','enemy'].includes(row.event.kind)).slice(0,2).reverse();
 if(!recent.length)return '';
 return '<details class="panel"><summary>마지막 전투 기록 · '+esc(r.combat.enemy.name)+'</summary>'+recent.map(row=>'<p>'+esc(row.detail)+'</p>').join('')+'</details>';
}
function resultScreen(r){const archive=(state.watch?.guest??profile).archive;let won=r.screen==='won',ending=resolvedEnding(r);return `<div class="victory-scene result-scene">${battleBackdrop(r)}<section class="story panel"><span class="eyebrow">${won?'OBSERVATION COMPLETE':'SIGNAL LOST'}</span><div class="story-sigil">${won?'☉':'◇'}</div><h1>${ending?.title||(won?'심층관측 완료':'탐험이 중단되었습니다')}</h1>${ending?ending.paragraphs.map(line=>`<p>${line}</p>`).join(''):`<p>${won?'심층의 폭주가 가라앉았습니다. 회수한 기록에는 여섯 면의 기호가 있지만, 이것이 서부 변경의 주사위와 관련되는지는 아직 알 수 없습니다. 다음 조사는 학술원의 검토를 기다립니다.':'관측 신호가 끊겼습니다. 주사위 하나를 방어에 남겨 두거나, 적의 큰 공격 전에 약화를 사용해 보세요. 같은 방문자로 다시 도전할 수 있습니다. 다른 방문자는 메뉴에서 귀향한 뒤 선택하세요.'}</p>`}${defeatRecord(r)}<div class="result-stats"><b>${r.kills}회 승리</b><b>${r.node+1} / ${stageCount(r)} 구역</b><b>덱 ${r.deck.length}장</b><b>유물 ${r.relics.length}개</b></div>${A.archived(r)?`<p>남긴 관측 결정 ${archive.currency}개 · 탐사기록 ${archive.records.length}/30 · 회수 문서 ${archive.storyRecords?.length??0}/2</p><div class="row">${button('회수한 탐사기록','records')}${button('영구 연구 책상','research')}</div>`:''}<p class="subtle">시드 ${r.seed} · 신작 설정 초안</p><div class="row">${button('새 탐험 시작','restart','primary')}${button('튜토리얼 다시 하기','tutorial')}${button('메인 메뉴','menu')}</div></section></div>`;}
function tutorialBanner(){return `<div class="practice-ribbon"><b>현장 실습 ${state.practice.step+1} / ${practiceSteps().length}</b><span>빛나는 곳을 따라 조작하세요 · 실제 탐험과 분리됨</span></div>`;}
function pileButton(label,count,action){return button(`<span class="pile-stack ${count?'':'empty-pile'}" aria-hidden="true"><i></i><i></i><i>⌘</i></span><span>${label} <b>${count}</b></span>`,action,'pile-button',`aria-label="${label} 더미 ${count}장 확인"`);}
function dicePips(value){let map={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};return `<span class="pip-face" aria-hidden="true">${Array.from({length:9},(_,i)=>`<i class="${map[value].includes(i)?'pip-on':''}"></i>`).join('')}</span>`;}
function coachMarkup(){let t=state.practice,s=practiceSteps()[t.step];return `<svg class="coach-shade" width="100%" height="100%" aria-hidden="true"><defs><mask id="coach-mask"><rect width="100%" height="100%" fill="white"/><rect id="coach-cutout" rx="8" fill="black"/></mask></defs><rect width="100%" height="100%" fill="#020814" fill-opacity=".79" mask="url(#coach-mask)"/></svg><div class="coach-outline"></div><section class="tutorial coach-tip" aria-label="튜토리얼 단계별 안내"><span class="coach-arrow"></span><div class="coach-head">${sprite(0,'coach-mage')}<div><span class="eyebrow">학술원 현장 실습 ${t.step+1} / ${practiceSteps().length}</span><h2>${s.title}</h2></div></div><p>${s.text}</p>${state.notice?`<p class="coach-error" role="status">${esc(state.notice)}</p>`:''}<div class="coach-actions">${s.next?button(t.step===practiceSteps().length-1?'학습 완료 → 탐험':t.step===0?'주사위를 굴리며 시작':'이해했어요 · 다음','next','primary'):'<span>밝게 빛나는 곳을 클릭하세요</span>'}${button('연습 종료 · 건너뛰기','exitTutorial','text-button')}</div><div class="tutorial-progress"><span style="width:${(t.step+1)/practiceSteps().length*100}%"></span></div></section>`;}
let coachFrame=0;
function updateCoach(scroll=false){let root=$('#coach');if(!root||!state.practice||state.modal){if(root)root.hidden=true;return;}root.hidden=false;let selector=state.practice.kind==='resource'?resourceCoachTarget():coachTarget(state.practice.step,active(),state),target=$(selector)||$('main'),key=state.practice.step+selector;target.classList.add('tutorial-target');if(scroll&&state.coachKey!==key){target.scrollIntoView?.({block:'center',behavior:'instant'});state.coachKey=key;}let rect=target.getBoundingClientRect(),tip=root.querySelector('.coach-tip'),height=tip.getBoundingClientRect().height||240,v={width:innerWidth||1024,height:innerHeight||768},placement=placeCoach(rect,v,height);Object.assign(tip.style,{left:placement.left+'px',top:placement.top+'px',width:placement.width+'px'});tip.dataset.edge=placement.edge;let x=Math.max(4,rect.left-6),y=Math.max(4,rect.top-6),w=Math.max(10,Math.min(v.width-x-4,rect.width+12)),h=Math.max(10,Math.min(v.height-y-4,rect.height+12));let hole=root.querySelector('#coach-cutout');for(let [k,val]of Object.entries({x,y,width:w,height:h}))hole.setAttribute(k,val);Object.assign(root.querySelector('.coach-outline').style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});}
function renderCoach(){let root=$('#coach');if(!root)return;if(!state.practice||state.modal){root.hidden=true;root.innerHTML='';state.coachKey='';return;}root.innerHTML=coachMarkup();root.hidden=false;updateCoach(true);if(typeof requestAnimationFrame==='function'){cancelAnimationFrame(coachFrame);coachFrame=requestAnimationFrame(()=>updateCoach(false));}}
function cardInfoContents(r){
 const c=selectedCard(),data=c?CARDS[c.id]:null;
 return `<div class="ui02-card-header"><div><h2 id="ui02-card-title">${data?data.name:'선택한 카드'} · 효과 설명</h2>${data?`<p>눈 ${data.need}개 · ${handCardRequirement(c,r)}</p>`:''}</div>${button('✕ 닫기','close','close-button')}</div><div class="ui02-card-content" role="region" aria-label="카드 효과 본문" tabindex="0"><p>${data?E.effectText(data,c.up,r):'카드를 먼저 선택하세요.'}</p>${data?cardHelpLines(cardEffectHelp(E.upgradedSpell(c.id,c.up&&E.modern(r)))):''}</div>`;
}
function modalContents(){let r=active(),m=state.modal;if(m==='keys')return keyPanel();if(m==='first')return `<span class="eyebrow">첫 번째 관측에 오신 것을 환영합니다</span><h2>먼저 연습해 볼까요?</h2><p>고정 주사위로 공격·방어·조율·관측·강행을 직접 배웁니다. 연습 도중에도 언제든 종료할 수 있습니다.</p><div class="row">${button('튜토리얼 시작','tutorial','primary')}${button('AI 관전','watchStart')}${button('건너뛰고 새 탐험','skipfirst')}</div>`;if(m==='audio')return `${button('전투 키 설정','keys')}<h2>설정 · 조작과 연출</h2><p>오리지널 합성 BGM 5곡 · 행동별 효과음. 기본은 무음이며 직접 켠 뒤 재생됩니다.</p><div class="audio-options">${button('주사위 자동 공개: '+(autoReveal?'켜짐':'꺼짐'),'autoRevealToggle','',`aria-pressed="${autoReveal}"`)}<small>켜면 새 턴의 주사위를 받는 즉시 눈을 공개합니다. 굴리기 버튼을 누를 필요가 없습니다. 전투 수치와 난수는 동일합니다.</small>${button('배경음: '+(sound.prefs.music?'켜짐':'꺼짐'),'musicToggle','',`aria-pressed="${sound.prefs.music}"`)}${button('효과음: '+(sound.prefs.effects?'켜짐':'꺼짐'),'effectsToggle','',`aria-pressed="${sound.prefs.effects}"`)}${button('전투·카드 연출: '+(feedback.enabled?'켜짐':'꺼짐'),'feedbackToggle','',`aria-pressed="${feedback.enabled}"`)}${button('교환 연출: '+(motion.enabled?'켜짐':'꺼짐'),'exchangeToggle','',`aria-pressed="${motion.enabled}"`)}<small>주사위↔카드 교환은 짧은 변형·이동으로 표시합니다. 시스템의 동작 줄이기 설정도 따릅니다.</small><label>전체 음량 <output id="volume-label">${Math.round(sound.prefs.volume*100)}%</output><input id="audio-volume" type="range" min="0" max="100" value="${Math.round(sound.prefs.volume*100)}"></label></div><p>현재 테마: ${SCORES[sound.status().mode].name}</p>${sound.status().failed?'<p>이 브라우저에서 음향 장치를 시작할 수 없습니다. 게임은 계속 플레이할 수 있습니다.</p>':''}`;if(m==='relicInfo'){let id=state.relicId;return `<div class="relic-info">${relicMedallion(id)}<span class="eyebrow">유물 · 이번 탐험 동안 유지</span><h2>${RELICS[id].name}</h2><p>${relicDescription(id,r)}</p><p>덱에 섞이지 않으며, 조건에 따라 자동으로 효과가 적용됩니다.</p></div>`;}if(m==='cardInfo')return cardInfoContents(r);if(m==='statusInfo')return `<h2>${statusLabel(state.status?.key)} · ${state.status?.side==='enemy'?'적':'나'}</h2><p class="status-explanation">${esc(statusText(state.status?.key,r,state.status?.side))}</p><p class="subtle">아이콘 위에 마우스를 올리거나 키보드로 선택해도 설명을 볼 수 있습니다.</p>`;if(m==='playerinfo')return playerInfo(r);if(m==='enemyinfo')return enemyInfo(r);if(m==='research')return researchDesk(profile);if(m==='researchConfirm')return researchConfirm(profile,state.upgrade.id);if(m==='records')return recordShelf(profile,state.recordFilter||'all',state.recordId);if(m==='codex')return monsterGallery(profile.codex,profile);if(m==='retire')return `<h2>모험을 포기하고 고향으로 돌아갈까요?</h2><p>현재 방문자와 탐험 덱은 떠납니다. 발견·처치 도감·탐사기록·관측 결정·연구는 플레이어의 기록으로 남습니다. 귀향 후 다른 방문자를 고를 수 있습니다.</p><div class="row">${button('기록을 남기고 귀향','confirmRetire','danger')}${button('아직 머무르기','close')}</div>`;if(m==='save')return `<h2>관측 기록 저장·백업</h2><p class="save-status">${esc(profileStore.status)}</p><p>같은 브라우저와 같은 HTML 경로에서는 자동 저장을 시도합니다. 브라우저가 파일 저장을 허용하지 않거나, 파일을 옮기거나, 시크릿 창·다른 브라우저를 쓰면 유지되지 않을 수 있습니다.</p><p>확실히 보관하려면 JSON 백업을 내려받으세요. 새 HTML에서도 불러올 수 있습니다. 연습 진행과 오프닝 위치는 저장하지 않습니다. v0.3.0 백업은 방문자·도감·진행을 유지하며 이전 규칙으로 이어집니다. v0.4.0 탐험도 기존 6구역을 그대로 이어갑니다. 새 탐험부터 24구역 지도를 사용합니다.</p><p>방문자: ${profile.hero?HEROES[profile.hero].name:'아직 선택하지 않음'} · 발견 ${profile.codex.seen.length} / 처치 ${profile.codex.slain.length}</p><div class="row">${button('백업 파일 내려받기','exportSave','primary')}<label class="import-button">백업 불러오기<input id="import-save" type="file" accept=".json,application/json"></label></div>${pendingImport?`<div class="panel"><h3>백업 확인</h3><p>${pendingImport.hero?HEROES[pendingImport.hero].name:'방문자 미선택'} · 발견 ${pendingImport.codex.seen.length}종<br>현재 탐험을 이 백업으로 교체합니다.</p>${button('이 백업으로 복원','confirmImport','danger')}${button('취소','cancelImport')}</div>`:''}`;if(m==='formulas')return `${archiveLinks()}<h2>公式 서가 · 사용 카드${Object.values(CARDS).filter(c=>!c.curse).length}종 / 저주2종</h2><p>미사용 일반 손패는 다음 주사위로 바뀝니다. 저주는 전환되지 않습니다. 카드 수치는 현재 탐험 기준이며 메뉴에서는 새 정식 연구 기준입니다. 전용 공식은 해당 방문자의 새 탐험에서 획득합니다. 고유 효과의 추가 수치는 시전 예고에서 확인하세요.</p><div class="reference-cards">${Object.entries(CARDS).map(([id])=>cardMarkup({id},'reference')).join('')}</div>`;if(m==='removeConfirm'){let card=r.deck.find(c=>c.uid===state.removal);return `<h2>공식을 처분할까요?</h2><p>${card?CARDS[card.id].name:'선택한 카드'}을 덱에서 제거합니다. 은화를 받는 거래가 아니라 <b>수수료 ${E.removalPrice(r)}개를 지불</b>합니다.</p><div class="row">${button('수수료를 내고 제거','confirmRemove','danger')}${button('취소 · 유지','close')}</div>`;}if(m==='help')return `<h2>현장 연구 안내서</h2><p>필요한 항목만 펼쳐 보세요.</p>${HELP.map(([title,text],i)=>`<details ${i===0?'open':''}><summary>${title}</summary><p>${text}</p></details>`).join('')}<div class="row">${button('튜토리얼 다시 하기','tutorial','primary')}${button('새 수급 연습','resourceTutorial')}${button('닫기','close')}</div>`;if(m==='restart')return `<h2>새 탐험을 시작할까요?</h2><p>현재 탐험의 덱과 진행은 초기화됩니다. 방문자는 그대로 유지되며 도감도 보존됩니다.</p><div class="row">${button('새 탐험 시작','confirmnew','primary')}${button('돌아가기','close')}</div>`;if(m==='deck')return `${relicCollection(r)}<h2>탐험 덱 ${r.deck.length}장</h2><div class="reference-cards">${r.deck.map(c=>cardMarkup(c,'reference')).join('')}</div>`;if(['drawpile','discardpile','exhaustpile'].includes(m)){let key={drawpile:'draw',discardpile:'discard',exhaustpile:'exhaust'}[m];return `<h2>${{draw:'뽑을 덱 · 순서 비공개',discard:'버림 더미',exhaust:'전투 중 제외'}[key]}</h2><p>${key==='draw'?'아래 목록은 카드명 순이며 실제 드로우 순서가 아닙니다.':''}</p><div class="reference-cards">${[...r.combat[key]].sort((a,b)=>CARDS[a.id].name.localeCompare(CARDS[b.id].name)).map(c=>cardMarkup(c,'reference')).join('')||'<p>비어 있습니다.</p>'}</div>`;}return '';}
let modalReturnFocus=null,rewardDeckReadingY=null,rewardDeckId=null;
function restoreRemovalFocus(preferred){
 const candidates=[...document.querySelectorAll('.purge-list [data-action="remove"]:enabled')];
 const target=candidates.find(b=>b.dataset.uid===String(preferred))||candidates[0]||$('[data-action="leaveShop"]');
 target?.focus();
}
function cancelRemoval(){
 const uid=state.removal;
 state.modal=null;
 render();
 restoreRemovalFocus(uid);
}
function confirmRemoval(r){
 const uid=state.removal,idx=r.deck.findIndex(c=>c.uid===uid),adjacent=r.deck[idx+1]?.uid??r.deck[idx-1]?.uid;
 state.modal=null;
 const result=act('removeCard',[uid]);
 restoreRemovalFocus(r.deck.some(c=>c.uid===uid)?uid:adjacent);
 return result;
}
function placeRewardDeck(){
 const deck=$('#app [data-action="deck"]'),panel=$('#app .victory-panel'),list=panel?.querySelector('.card-reward-label');
 if(!deck||!list)return;
 const strip=panel.querySelector('.reward-deck-strip');
 const focused=document.activeElement===deck;
 if(narrowRewardDeck.matches&&!strip){
  const row=document.createElement('div');
  row.className='reward-deck-strip';
  list.before(row);
  row.append(deck);
 }else if(!narrowRewardDeck.matches&&strip){
  $('#app header [data-action="formulas"]').before(deck);
  strip.remove();
 }else return;
 if(focused)deck.focus({preventScroll:true});
}
const narrowRewardDeck=matchMedia('(max-width: 480px)');
narrowRewardDeck.addEventListener('change',placeRewardDeck);
const handCardSelector='.battle-main>.hand-section .hand>.card[data-action="card"]';
let handHover=null,handFocus=null,previewAnchor=null,previewLeave=0,previewDismissed=false;
function cardViewport(){
 const v=window.visualViewport;
 return {left:v?.offsetLeft??0,top:v?.offsetTop??0,width:v?.width??innerWidth,height:v?.height??innerHeight};
}
function closeHandPreview(){
 $('#ui01-card-preview')?.remove();
 if(previewAnchor?.getAttribute('aria-describedby')==='ui02-preview-body')previewAnchor.removeAttribute('aria-describedby');
 previewAnchor=null;
}
function cardHelpLines(text){
 return text.split('\n').filter(Boolean).map(line=>`<p>${esc(line)}</p>`).join('');
}
function makeHandPreview(card){
 const copy=card.cloneNode(true);
 const show=document.createElement('aside');
 show.id='ui01-card-preview';show.dataset.uid=card.dataset.uid;show.setAttribute('aria-hidden','true');
 const header=document.createElement('div');header.className='ui02-preview-header';
 header.append(copy.querySelector('.card-top'),copy.querySelector('strong'));
 const cue=document.createElement('small');cue.className='ui02-preview-scroll';cue.textContent='휠 · PgUp / PgDn';header.append(cue);
 const body=document.createElement('div');body.id='ui02-preview-body';body.className='ui02-preview-body';
 body.append(...copy.childNodes);
 body.insertAdjacentHTML('beforeend',cardHelpLines(cardEffectHelp(E.upgradedSpell(card.dataset.adoCard,card.dataset.cardUp==='true'))));
 show.append(header,body);document.body.append(show);
 card.setAttribute('aria-describedby',body.id);previewAnchor=card;
 return show;
}
function updateHandPreview(){
 const card=handFocus?.matches(':focus-visible')?handFocus:handHover;
 if(previewDismissed||!card?.isConnected||state.watch||state.modal){closeHandPreview();return;}
 const r=card.getBoundingClientRect(),strip=card.parentElement.getBoundingClientRect(),v=cardViewport();
 const x2=v.left+v.width,y2=v.top+v.height;
 const a={left:Math.max(r.left,strip.left,v.left),right:Math.min(r.right,strip.right,x2),top:Math.max(r.top,v.top),bottom:Math.min(r.bottom,y2)};
 if(a.left>=a.right||a.top>=a.bottom){closeHandPreview();return;}
 let panel=$('#ui01-card-preview');
 if(previewAnchor!==card||!panel){closeHandPreview();panel=makeHandPreview(card);}
 const gap=8, minX=v.left+gap,minY=v.top+gap,maxY=y2-gap;
 panel.style.width=Math.min(322,v.width-2*gap)+'px';
 panel.style.maxHeight=Math.max(0,v.height-2*gap)+'px';
 delete panel.dataset.scrollable;
 const w=panel.offsetWidth,h=panel.offsetHeight,maxX=x2-gap-w;
 const left=Math.max(minX,Math.min(maxX,a.left));
 const above=a.top-2*gap-v.top,below=y2-2*gap-a.bottom;
 let [x,y]=[left,minY];
 if(h<=above)y=a.top-gap-h;
 else if(h<=below)y=a.bottom+gap;
 else if(a.right+gap<=maxX){x=a.right+gap;y=Math.max(minY,Math.min(maxY-h,a.top));}
 else if(a.left-gap-w>=minX){x=a.left-gap-w;y=Math.max(minY,Math.min(maxY-h,a.top));}
 else if(Math.max(above,below)>=120){
  const useAbove=above>=below;
  panel.style.maxHeight=(useAbove?above:below)+'px';
  y=useAbove?a.top-gap-panel.offsetHeight:a.bottom+gap;
 }
 panel.style.left=x+'px';panel.style.top=y+'px';
 const body=panel.querySelector('.ui02-preview-body');
 if(body.scrollHeight>body.clientHeight+1){
  panel.dataset.scrollable='true';
  if(y+panel.offsetHeight>maxY)panel.style.top=Math.max(minY,maxY-panel.offsetHeight)+'px';
 }
 const box=panel.getBoundingClientRect();
 panel.toggleAttribute('data-pointer-scroll',body.scrollHeight>body.clientHeight+1&&(box.right<=a.left||box.left>=a.right||box.bottom<=a.top||box.top>=a.bottom));
}
function placeCardLayers(){
 const layer=$('.ui02-card-layer');
 if(layer){
  const {left,top,width,height}=cardViewport();
  Object.assign(layer.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'});
 }
 updateHandPreview();
}
function leaveHandPreview(){
 clearTimeout(previewLeave);
 previewLeave=setTimeout(()=>{handHover=null;updateHandPreview();},180);
}
document.addEventListener('pointerover',event=>{
 if(event.pointerType!=='mouse'||previewDismissed)return;
 if(event.target.closest('#ui01-card-preview')){clearTimeout(previewLeave);return;}
 const card=event.target.closest(handCardSelector);
 if(card){clearTimeout(previewLeave);if(card!==handHover){handHover=card;updateHandPreview();}}
});
document.addEventListener('pointermove',event=>{
 if(event.pointerType!=='mouse'||!(event.movementX||event.movementY))return;
 const card=event.target.closest(handCardSelector);
 if(previewDismissed||(card&&handFocus&&card!==handFocus)){
  previewDismissed=false;handFocus=null;handHover=card;updateHandPreview();
 }
},{passive:true});
document.addEventListener('pointerout',event=>{
 if(event.pointerType!=='mouse')return;
 const panel=$('#ui01-card-preview'),next=event.relatedTarget;
 if(!panel?.contains(next)&&!handHover?.contains(next)&&(handHover?.contains(event.target)||panel?.contains(event.target)))leaveHandPreview();
});
document.addEventListener('focusin',event=>{
 handFocus=event.target.matches(handCardSelector)?event.target:null;
 if(handFocus?.matches(':focus-visible'))handHover=null;
 updateHandPreview();
});
document.addEventListener('focusout',()=>{handFocus=null;updateHandPreview();});
document.addEventListener('keydown',event=>{
 if(event.key==='Tab')previewDismissed=false;
 const panel=$('#ui01-card-preview');
 if(!panel)return;
 if(event.key==='Escape'){previewDismissed=true;handHover=null;handFocus=null;closeHandPreview();return;}
 if(event.altKey||event.ctrlKey||event.metaKey||!handFocus?.matches(':focus-visible')||!panel.dataset.scrollable)return;
 const body=panel.querySelector('.ui02-preview-body');
 if(event.key==='PageDown'||event.key==='PageUp'){
  event.preventDefault();body.scrollTop+=(event.key==='PageDown'?1:-1)*body.clientHeight;
 }
},true);
document.addEventListener('wheel',event=>{
 const panel=$('#ui01-card-preview[data-scrollable]');
 if(event.ctrlKey||!panel||!handHover?.contains(event.target)||!event.deltaY||event.shiftKey)return;
 const body=panel.querySelector('.ui02-preview-body');
 const multiplier=event.deltaMode===1?18:event.deltaMode===2?body.clientHeight:1;
 event.preventDefault();body.scrollTop+=event.deltaY*multiplier;
},{passive:false});
document.addEventListener('scroll',event=>{
 if(!$('#ui01-card-preview')?.contains(event.target))updateHandPreview();
},{capture:true,passive:true});
window.addEventListener('resize',placeCardLayers);
window.visualViewport?.addEventListener('resize',placeCardLayers);
window.visualViewport?.addEventListener('scroll',placeCardLayers);
function render(preserveModalScroll=false){
 clearTimeout(previewLeave);handHover=null;handFocus=null;closeHandPreview();
 const previous=document.activeElement;
 const wasModal=!$('#modal').hidden;
 const hasFocus=previous?.matches('[data-action]');
 const previousAction=hasFocus?previous.dataset.action:null;
 const previousUid=previous?.dataset.uid;
 if(!wasModal&&state.modal==='deck'&&(previousAction==='portCurseDeck'||(previousAction==='deck'&&$('#app .reward-deck-strip'))))rewardDeckReadingY=window.scrollY;
 const restoreRewardDeckPosition=rewardDeckReadingY!==null&&(state.modal==='deck'||(wasModal&&!state.modal));
 const oldBasic=$('.battle-footer details[data-basic-turn]');
 const oldMap=$('.map-viewport');
 const mapOffset=oldMap?.scrollLeft;
 const oldScene=state.sceneKey;
 if(!wasModal && state.modal && previousAction)modalReturnFocus=previousAction;
 let modalScroll=preserveModalScroll?($('.modal-panel')?.scrollTop||0):0;let records=$('.battle-records');if(records){state.recordScroll=$('.combat-log')?.scrollTop||0;state.recordsOpen=records.open;state.recordExpanded=new Set([...records.querySelectorAll('li:has(.log-details[open])')].map(li=>Number(li.dataset.logSerial)));}let handLeft=$('.hand-section .hand')?.scrollLeft||0,previousHandKey=state.handViewKey;hideStatusTooltip(document);if(state.view==='opening'){$('#app').innerHTML=opening();$('#modal').hidden=true;$('#coach').hidden=true;document.body.classList.add('is-opening');sound.scene('menu');animateOpening();return;}document.body.classList.remove('is-opening');if(typeof cancelAnimationFrame==='function')cancelAnimationFrame(openingFrame);let r=active(),screen=['menu','characters','difficulty'].includes(state.view)?'menu':r?.screen;let body=state.view==='difficulty'?difficultyScreen():state.view==='characters'?characterScreen():screen==='menu'?menu():screen==='map'?storyMapNote(r)+mapScreen(r):screen==='combat'?combatScreen(r,Boolean(oldBasic?.open&&oldBasic.dataset.basicTurn===basicPanelKey(r))):screen==='reward'?rewardScreen(r):screen==='event'?eventScreen(r):screen==='eventResult'?`<section class="story panel"><h1>연구 기록 갱신</h1><p>${esc(r.eventResult)}</p>${relicAward(r)}<p>내 HP ${r.player.hp} / ${r.player.maxHp}</p>${button('다음 경로로','continue','primary')}</section>`:screen==='rest'?restScreen(r):screen==='shop'?shopScreen(r):resultScreen(r);$('#app').innerHTML=`${header()}<main>${watchControls()}${state.practice?tutorialBanner():''}${state.notice?`<div class="notice" role="status">${esc(state.notice)}</div>`:''}${state.view==='run'?routeVisit(r,screen):''}${body}</main><footer>아르케니아 마법 학술원 · 현장 관측 기록 <span>독립 실행 프로토타입 v0.23.3</span></footer>`;if(screen==='reward')placeRewardDeck();if(screen==='combat'){
  placeEntranceRoll();
  const field=$('#app .battle-main>.battle-stage'),hud=$('#app .battle-main>.arena');
  if(field&&hud&&field.parentElement===hud.parentElement)field.before(hud);
}state.routeArrival=false;if($('.combat-log'))$('.combat-log').scrollTop=state.recordScroll||0;let handKey=state.view==='run'&&screen==='combat'?[state.practice?.kind||'run',r.seed,r.node,r.combat.key,r.combat.turn].join(':'):null;if(handKey&&handKey===previousHandKey&&$('.hand-section .hand'))$('.hand-section .hand').scrollLeft=handLeft;state.handViewKey=handKey;let sceneKey=state.view+':'+screen+':'+(r?.node??'')+':'+!!state.practice;if(sceneKey!==state.sceneKey){state.sceneKey=sceneKey;if(typeof requestAnimationFrame==='function')window.scrollTo({top:0,left:0,behavior:'instant'});}if(state.practice){let focus=practiceSteps()[state.practice.step].focus;if(focus)$(focus)?.classList.add('tutorial-target');}if(state.first&&!['characters','difficulty'].includes(state.view)&&!state.modal)state.modal='first';let modal=$('#modal');if(state.modal){const cardInfo=state.modal==='cardInfo';modal.innerHTML=`<div class="modal-backdrop${cardInfo?' ui02-card-layer':''}"><section class="modal-panel${cardInfo?' ui02-card-dialog':''}" role="dialog" aria-modal="true" ${cardInfo?'aria-labelledby="ui02-card-title"':''} aria-label="${state.modal==='help'?'도움말':state.modal==='removeConfirm'?'공식 처분 확인':'게임 안내'}">${!cardInfo&&state.modal!=='first'?button('✕ 닫기','close','close-button'):''}${modalContents()}</section></div>`;modal.hidden=false;if(cardInfo)placeCardLayers();if(preserveModalScroll)modal.querySelector('.modal-panel').scrollTop=modalScroll;}else{modal.innerHTML='';modal.hidden=true;}state.flash='';state.burst=null;sound.scene(state.view==='menu'?'menu':r?.screen==='combat'&&r.combat.type==='boss'?'boss':r?.biome||'menu');if(journey(r)&&screen==='map'&&state.view==='run'){
  if(oldMap&&oldScene===state.sceneKey)$('.map-viewport').scrollLeft=mapOffset;
  else centerMap();
 }
 $('#app').inert=Boolean(state.modal);
 renderTurnReturn(r);
 if(state.modal){
  const next=previousAction&&Array.from(modal.querySelectorAll('[data-action]')).find(b=>b.dataset.action===previousAction);
  (next||modal.querySelector('button,select,input'))?.focus({preventScroll:true});
 }else if(wasModal&&rewardDeckId){
  $('.rewards [data-action="rewardDeck"][data-id="'+rewardDeckId+'"]')?.focus({preventScroll:true});rewardDeckId=null;modalReturnFocus=null;
 }else if(wasModal&&modalReturnFocus){
  document.querySelector('[data-action="'+modalReturnFocus+'"]')?.focus({preventScroll:true});modalReturnFocus=null;
 }else if(screen==='combat'&&previousAction){
  const targets=Array.from(document.querySelectorAll('[data-action="'+previousAction+'"]:not(:disabled)'));
  const same=targets.find(b=>b.dataset.uid===previousUid&&(previousAction!=='tune'||b.dataset.mode===previous.dataset.mode))||targets[0];
  const back=turnReturn&&previous.closest('[data-turn-point]')?.dataset.turnPoint===turnReturn.point?$('.f05-return button'):null;
  (same||back)?.focus({preventScroll:true});
 }
 if(restoreRewardDeckPosition){
  window.scrollTo({top:rewardDeckReadingY,left:0,behavior:'instant'});
  if(!state.modal)rewardDeckReadingY=null;
 }
 if(screen==='combat')markKeys();
 bindTurnForecast();
 if(state.watch)for(const control of $('#app').querySelectorAll('[data-action],input,select,textarea')){
  if(control.matches('[data-action="watchPause"],[data-action="watchExit"]'))continue;
  control.tabIndex=-1;control.setAttribute('aria-disabled','true');
 }
 renderCoach();}
function selectDie(id){let r=active();if(selectedCard()?.id&&CARDS[selectedCard().id].need===0)state.card=null;if(r?.screen!=='combat'||!r.combat.dice.some(d=>d.id===id))return;if(state.dice.includes(id))state.dice=state.dice.filter(x=>x!==id);else{let need=selectedCard()?CARDS[selectedCard().id].need:2;if(state.dice.length>=need)state.dice.shift();state.dice.push(id);}state.notice='';render();}
function handle(event){let b=event.target.closest('[data-action]');if(!b||b.disabled)return;event.preventDefault();if(event.detail>1)return;let a=b.dataset.action,id=Number(b.dataset.uid),r=active();
 if(state.watch){if(a==='watchPause')toggleWatch();else if(a==='watchExit')exitWatch();return;}
 if(a==='watchStart'){basicEyeReturn=false;startWatch();return;}
 if(a==='castRoute'){if(r?.screen==='combat'&&!state.modal)moveCastRoute(b.dataset.target);return;}
 if(a!=='die')basicEyeReturn=false;
 if(a==='turnView'||a==='turnBack'){
  if(r?.screen==='combat'&&!state.modal){
   if(a==='turnView')moveTurnView(b.dataset.target);
   else returnTurnView();
  }
  return;
 }
 if(a==='keys'||a==='resetKeys'){if(a==='resetKeys')resetKeys();state.modal='keys';render();return;}if(a==='quickDie')a='die';const combatInputs=['selectPair','die','card','cast','force','tune','observe','unobserve','retainCard','unretainCard','convert','basic','counterManeuver','end'];if(state.awaitingRoll&&combatInputs.includes(a)){state.notice='먼저 주사위 굴리기를 눌러 이번 턴의 눈을 확인하세요.';render();return;}if(feedback.rolling&&combatInputs.includes(a))return;if(a==='finishRoll'){feedback.finish(true);return;}if(a==='roll')return unveilRoll(r);state.visualRolling=false;state.rollLog=null;feedback.finish();if(a==='relicInfo'&&r?.relics.includes(b.dataset.relic)){state.relicId=b.dataset.relic;state.modal='relicInfo';render();return;}if(a==='cardInfo'){state.modal='cardInfo';render();return;}if(a==='statusInfo'){state.status={key:b.dataset.status,side:b.dataset.side};state.modal='statusInfo';render();return;}if(a==='autoRevealToggle'||a==='autoRevealQuick'){autoReveal=!autoReveal;try{localStorage.setItem('arkenia-auto-reveal',autoReveal?'on':'off');}catch{}if(autoReveal){state.awaitingRoll=false;state.practiceReturnRoll=false;}render();return;}if(a==='feedbackToggle'){feedback.setEnabled(!feedback.enabled);render();return;}if(a==='end'&&motion.busy&&motion.kind==='endTurn')return;motion.finish();if(a==='exchangeToggle'){motion.setEnabled(!motion.enabled);render();return;}if(a==='openingMusic'){sound.set('music',!sound.prefs.music);void sound.unlock();render();return;}if(a==='openingContinue'){if(state.openingReady){state.view='menu';render();}return;}if(a==='replayOpening')return showOpening();if(a==='chooseHero'){if(profile.hero||!HEROES[b.dataset.hero])return;profile.hero=b.dataset.hero;writeFlag();return newExploration();}if(a==='retire'){state.modal='retire';render();return;}if(a==='confirmRetire'){profile.hero=null;profile.run=null;state.run=null;state.practice=null;state.view='characters';state.modal=null;state.notice='귀향을 마쳤습니다. 도감·탐사기록·관측 결정·연구는 남아 있습니다.';profileStore.save(profile);render();return;}if(a==='exportSave'){saveProgress();let blob=new Blob([profileStore.export()],{type:'application/json'}),url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='arkenia-save-'+new Date().toISOString().slice(0,10)+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return;}if(a==='cancelImport'){pendingImport=null;render();return;}if(a==='confirmImport'&&pendingImport){profile=profileStore.replace(pendingImport);pendingImport=null;state.run=profile.run;state.practice=null;state.awaitingRoll=false;state.visualRolling=false;state.first=!profile.tutorialSeen;state.modal=null;state.view='menu';clearSelection();state.notice='백업을 복원했습니다.';render();return;}if(a==='soundtoggle'){let value=!(sound.prefs.music||sound.prefs.effects);sound.set('music',value);sound.set('effects',value);void sound.unlock();render();return;}if(a==='musicToggle'||a==='effectsToggle'){let key=a==='musicToggle'?'music':'effects';sound.set(key,!sound.prefs[key]);void sound.unlock();render();return;}void sound.unlock();if(['card','die','cancel'].includes(a))sound.effect('select');if(a==='selectPair'){const ids=soleDicePair(r);if(ids){state.dice=ids;render();}return;}if(a==='die'){
  selectDie(id);
  if(basicEyeReturn&&state.dice.length===1){
   basicEyeReturn=false;
   if($('.battle-footer details[data-basic-turn]')?.open)moveCastRoute('basic');
  }
  return;
 }if(a==='card'){state.card=state.card===id?null:id;let inst=selectedCard();if(inst&&CARDS[inst.id].need===0)state.dice=[];else if(inst&&state.dice.length>CARDS[inst.id].need)state.dice=state.dice.slice(-CARDS[inst.id].need);state.notice='';render();return;}if(a==='cancel'){clearSelection();state.notice='';render();return;}if(a==='chooseDifficulty'){beginExploration(b.dataset.difficulty);return;}if(a==='new'||a==='confirmnew')return newExploration();if(a==='restart'){state.modal='restart';render();return;}if(a==='resume'){state.view='run';render();return;}if(a==='tutorial')return startTutorial();if(a==='exitTutorial'){exitTutorial();render();return;}if(a==='skipfirst'){writeFlag();state.first=false;return newExploration();}if(a==='close'){if(state.modal==='removeConfirm')return cancelRemoval();if(state.modal==='first'){writeFlag();state.first=false;}state.modal=null;render();return;}if(a==='rewardDeck'&&r?.screen==='reward'&&r.rewards.includes(b.dataset.id)){rewardDeckId=b.dataset.id;rewardDeckReadingY=window.scrollY;state.modal='deck';render();return;}if(a==='portCurseDeck'){state.modal='deck';render();return;}if(['help','formulas','audio','codex','enemyinfo','playerinfo','save','deck','drawpile','discardpile','exhaustpile'].includes(a)){state.modal=a;render();return;}if(a==='menu'){state.modal=null;if(state.practice){exitTutorial();}state.view='menu';render();return;}if(a==='records'||a==='research'){state.modal=a;render();return;}if(a==='recordTop'){$('.modal-panel').scrollTop=0;return;}if(a==='recordFilter'){state.recordFilter=b.dataset.filter;render(true);return;}if(a==='readRecord'){if(profile.archive.records.includes(b.dataset.record)||profile.archive.storyRecords?.includes(b.dataset.record))state.recordId=b.dataset.record;render(true);return;}if(a==='buyResearch'){state.upgrade={id:b.dataset.upgrade,level:profile.archive.upgrades[b.dataset.upgrade]};state.modal='researchConfirm';render();return;}if(a==='confirmResearch'){let q=state.upgrade;if(!q)return;let res=A.buyUpgrade(profile,q.id,q.level);state.upgrade=null;state.notice=res.ok?'연구 완료 · 다음 새 탐험부터 적용됩니다.':res.reason;state.modal='research';profileStore.save(profile);render();return;}if(a==='buyCrystal')return act('buyCrystal');if(a==='next')return act('next');if(a==='convert')return act('convertDie',[state.dice.length===1?state.dice[0]:null]);if(a==='buy')return act('buyCard',[Number(b.dataset.index)]);if(a==='shopHeal')return act('buyHeal');if(a==='buyFinalKit')return act('buyFinalKit',[b.dataset.kit]);if(a==='leaveShop')return act('leaveShop');if(a==='remove'){state.removal=id;state.modal='removeConfirm';render();return;}if(a==='confirmRemove')return confirmRemoval(r);if(a==='resourceTutorial'){if(!state.practice)state.practiceReturnRoll=state.awaitingRoll;state.awaitingRoll=false;state.practice=T.createResourceTutorial();state.view='run';state.modal=null;state.first=false;clearSelection();render();return;}if(a==='cast'||a==='force')return act('cast',[state.card,[...state.dice],a==='force']);if(a==='tune')return act('tune',[state.dice.length===1?state.dice[0]:null,b.dataset.mode==='reroll'?'reroll':Number(b.dataset.mode)]);if(a==='observe')return act('observe',[state.dice.length===1?state.dice[0]:null]);if(a==='unobserve')return act('undoObserve');if(a==='retainCard'||a==='unretainCard')return act('retainCard',[a==='retainCard'?id:null]);if(a==='counterManeuver'){
 const demand=E.intent(r)?.challenge?.dice;
 if(demand)return act('counterManeuver',[counterDice(r,demand)]);
 return;
}if(a==='end')return act('endTurn');if(a==='basic')return act('basic',[state.dice.length===1?state.dice[0]:null,b.dataset.kind]);if(a==='mapLeft'||a==='mapRight'){let v=$('.map-viewport');if(v)v.scrollBy({left:a==='mapLeft'?-420:420,behavior:'smooth'});return;}if(a==='mapCurrent'){centerMap();return;}if(a==='route')return b.dataset.route?act('enterRoute',[b.dataset.route]):act('enterNode',[b.dataset.type,b.dataset.biome||r.biome]);if(a==='reward'||a==='skipreward')return act('takeReward',[a==='reward'?b.dataset.id:null]);if(a==='event')return act('chooseEvent',[Number(b.dataset.index)]);if(a==='continue')return continueEvent(r);if(a==='heal')return act('rest',['heal']);if(a==='upgrade')return act('rest',['upgrade',id]);}
document.addEventListener('change',event=>{
 const select=event.target.closest('select[data-binding]');
 if(!select)return;
 const slot=Number(select.dataset.binding);
 bindKey(slot,select.value);
 render(true);
 document.querySelector('select[data-binding="'+slot+'"]').focus();
});
document.addEventListener('input',event=>{if(event.target.id==='seed')state.seed=event.target.value;if(event.target.id==='audio-volume'){sound.set('volume',Number(event.target.value)/100);$('#volume-label').textContent=Math.round(sound.prefs.volume*100)+'%';}});
document.addEventListener('click',handle);
document.addEventListener('visibilitychange',()=>void sound.visibility(document.hidden));
window.addEventListener('resize',()=>{feedback.finish(true);motion.finish();updateCoach(false);});
window.addEventListener('scroll',()=>{if(state.practice&&typeof requestAnimationFrame==='function'){cancelAnimationFrame(coachFrame);coachFrame=requestAnimationFrame(()=>updateCoach(false));}}, {passive:true});
window.addEventListener('pagehide',()=>{clearTimeout(watchTimer);feedback.finish();sound.dispose();});
document.addEventListener('keydown',event=>{if(event.isComposing||event.defaultPrevented||event.ctrlKey||event.metaKey||event.altKey)return;
 if(state.watch){if(event.key==='Escape'){event.preventDefault();exitWatch();}return;}
 if(state.modal==='cardInfo'&&event.key==='Tab'){
  const [close,body]=$('#modal').querySelectorAll('button[data-action=close],.ui02-card-content');
  if(document.activeElement===(event.shiftKey?close:body)){event.preventDefault();(event.shiftKey?body:close).focus({preventScroll:true});}
  return;
 }
 if(state.modal==='removeConfirm'&&event.key==='Tab'){
  const buttons=$('#modal').querySelectorAll('button:enabled');
  if(buttons.length&&document.activeElement===(event.shiftKey?buttons[0]:buttons[buttons.length-1])){
   event.preventDefault();
   (event.shiftKey?buttons[buttons.length-1]:buttons[0]).focus();
  }
  return;
 }
 if(event.shiftKey||event.repeat)return;
 if(!state.modal&&state.view==='run'&&active()?.screen==='combat'&&!state.awaitingRoll&&!state.visualRolling&&!feedback.rolling&&!motion.busy&&!document.querySelector('dialog[open]')&&!event.target.closest?.('input,select,textarea,[contenteditable=true]')){
  const target=shortcutButton(event.code);
  if(target&&!target.disabled){event.preventDefault();target.focus({preventScroll:true});target.click();return;}
 }
 if(state.view==='opening'){if((event.key==='Enter'||event.key===' ')&&(event.target===document.body||event.target.matches?.('.opening'))&&state.openingReady){event.preventDefault();state.view='menu';render();}return;}if(event.key==='Escape'){basicEyeReturn=false;state.visualRolling=false;state.rollLog=null;feedback.finish();motion.finish();if(state.modal==='removeConfirm'){event.preventDefault();state.notice='';return cancelRemoval();}if(state.modal){if(state.modal==='first'){writeFlag();state.first=false;}state.modal=null;}else clearSelection();state.notice='';render();}});
showOpening();

document.addEventListener('change',async event=>{if(state.watch||event.target.id!=='import-save')return;let file=event.target.files?.[0];if(!file)return;try{if(file.size>2000000)throw new Error('백업 파일이 너무 큽니다.');pendingImport=validateProfile(await file.text());state.notice='백업 내용을 확인한 뒤 복원하세요.';}catch(error){pendingImport=null;state.notice='백업을 읽지 못했습니다. 현재 기록은 유지됩니다. '+error.message;}render();});

function centerMap(){let v=$('.map-viewport'),r=active();if(!v||!journey(r))return;v.scrollLeft=Math.max(0,Math.max(0,r.node)*190+90-v.clientWidth*.3);}
function routeTitle(n){
 return n.title??TERRAIN_ROUTES[n.id]?.name??(n.id===WORKSHOP_ROUTE?'열 교환실':n.id===SEALED_STACKS_ROUTE?'봉인 열람실':BIOMES[n.biome].name);
}
function routeFloorLabel(r,floor){
 return r.regionalLayout?(floor<=2?`입구 ${floor}층`:`본 탐험 ${expeditionFloor(r,floor)}층`):`${floor}구역`;
}
function regionBriefing(r,entry){
 const rooms=r.graph.rows.slice(entry.floor-1).flat().filter(n=>n.region===entry.region);
 const shop=rooms.find(n=>n.type==='shop');
 const preparations=shop?terrainShopPreparations(r,shop.floor,shop.id):[];
 return rooms.map(room=>{
  const terrain=TERRAIN_ROUTES[room.id];
  if(!terrain)return '';
  const special=terrain.openingDrawLoss?`첫 손패 −${terrain.openingDrawLoss}장`
   :terrain.tuneLoss?`첫 턴 조율 −${terrain.tuneLoss}회`
   :terrain.instability?`전투 시작 시 불안정 +${terrain.instability}`
   :terrain.enemy==='scorpion'?(r.monsterTactics?'전갈 꼬리의 가시가 유리 너머에서 반짝입니다.':'산성 유리 전갈이 직접 HP 피해를 받을 때마다 반사'):terrain.detail;
  const preparation=preparations.find(p=>p.route===room.id);
  const risk=terrain.victoryRisk?` · 경로 위험 ${terrain.victoryRisk}`:'';
  return `<p><b>${routeFloorLabel(r,room.floor)} · ${terrain.name}</b> · ${special}</p><p>승리 시 ${terrain.rewards.map(id=>CARDS[id].name).join(' 또는 ')} 중 한 장이 카드 보상에 등장${risk}</p>${preparation?`<p>${routeFloorLabel(r,shop.floor)} 교역소 · ${preparation.text} 카드 판매 (예: ${CARDS[preparation.card].name})</p>`:''}`;
 }).join('');
}
function studySequence(){
 return `<ol class="g01-study" aria-label="입구에서 첫 보상까지"><li><b>입구에서 배움</b><span>적 예고를 읽고 눈을 맞춰 공격하거나 방어합니다.</span></li><li><b>첫 전투에서 응용</b><span>서고에서 적의 준비를 읽고, 저지 예고가 나오면 쓸 눈을 고릅니다.</span></li><li><b>승리 후 보상</b><span>공식을 고르고, 잔향 기록실에서 줄어든 손패로 연타에 대비합니다.</span></li></ol>`;
}
function nextElitePreview(r,choices){
 if(!r.regionalLayout||!r.monsterTactics||r.difficulty!=='standard'||r.route!=='region-6-0')return '';
 const notes=choices.map(n=>{
  const room=r.graph.rows[n.floor]?.find(next=>n.next.includes(next.id)&&next.type==='elite');
  if(!room?.enemy)return '';
  const foe=enemyFor(r,room.enemy,expeditionFloor(r,room.floor),'regular');
  const turn=foe.pattern.findIndex(a=>a.checked&&(a.interrupt||a.brace));
  if(turn<0)return '';
  const action=foe.pattern[turn],reduced=action.checked,attack=Boolean(action.interrupt);
  const cards=[...new Set(r.deck.filter(c=>CARDS[c.id][attack?'damage':'block']>0).map(c=>CARDS[c.id].name))].slice(0,3);
  const prevent=[action.heal&&!reduced.heal&&'적 회복',action.weak&&!reduced.weak&&'약화',action.unstable&&!reduced.unstable&&'불안정',action.burn&&!reduced.burn&&'화상'].filter(Boolean);
  const effects=[...prevent.map(name=>name+' 차단'),(action.hits??1)>(reduced.hits??1)&&'연타 감소',action.attack>reduced.attack&&'공격 약화'].filter(Boolean).join(' · ');
  return `<article><h3>${n.regionName} · ${foe.name}</h3><p>${turn+1}턴 ${action.label} · <b>${attack?'이번 턴 직접 HP 피해':'현재 방어'} ${action.interrupt??action.brace} 이상</b></p><p>${effects}</p><p>내 덱 · ${cards.join(' · ')|| (attack?'기본 공격':'기본 방어')}</p></article>`;
 });
 if(notes.length!==2||notes.some(note=>!note))return '';
 return `<details class="g03-elite-preview"><summary>다음 정예의 저지법과 내 덱 비교</summary><div class="g03-elite-grid">${notes.join('')}</div><p class="g03-elite-note">지역 첫 전투를 마치면 정예 도전 여부를 고릅니다. 전투 중 흐름 끊기에는 주사위 2개를 쓸 수 있습니다.</p></details>`;
}
function routeComparison(r){
 const choices=routeChoices(r);
 if(!choices.length)return '';
 const study=choices.some(n=>E.earlyArchiveStudy(r,n));
 const cards=choices.map(n=>{
  const terrain=TERRAIN_ROUTES[n.id],pool=terrain?.rewards??(!n.regionEntry?n.regionalRewards:null)??(n.id===WORKSHOP_ROUTE?WORKSHOP_REWARDS:n.id===SEALED_STACKS_ROUTE?SEALED_STACKS_REWARDS:null);
  const change=n.type==='rest'?1:n.type==='elite'?-1:terrain?.victoryRisk;
  const risk=change?`위험 ${r.risk} → ${routeRisk(r.risk,change)}${terrain?.victoryRisk?' · 승리 시':' · 진입 시'}`:n.type==='event'?'위험 변화는 선택에 따라 달라짐':n.type==='battle'&&!n.enemy?`정예 전환 +${riskOdds(r.risk).eliteBonus}%p`:'';
  const reward=pool?`첫 카드 보상에 ${pool.map(id=>CARDS[id].name).join(' 또는 ')} 포함`:{
   battle:'은화 · 카드 보상',elite:deepEliteSupply(r)&&n.id==='s23-1'?`유물 · 카드 · HP 최대 ${DEEP_ELITE_RECOVERY} 회복`:r.goldEliteSupply&&n.id==='s23-1'&&expeditionFloor(r,n.floor)===23?`유물 · 카드 · HP 최대 ${GOLD_ELITE_RECOVERY} 회복 · 최종전 시작 방어 +${GOLD_ELITE_OPENING_BLOCK}`:'유물 · 은화 · 카드 보상',
   event:'진입 후 선택지 확인',shop:terrainShopPreparations(r,n.floor,n.id).map(p=>p.text).join(' · ')||'은화로 카드 구매·처분 또는 약품 구매',rest:'체력 회복 또는 카드 강화',midboss:'관문 보급과 유물',boss:'탐험 결말'
  }[n.type];
  const encounter=n.enemy?MONSTERS[n.enemy].name:ROUTE_LABELS[n.type];
  const gate=n.regionEntry&&r.bestiaryLayout?r.graph.rows[n.floor+4]?.find(room=>room.region===n.region&&['midboss','boss'].includes(room.type)):null;
  const region=n.regionEntry?`${regionBriefing(r,n)||`<p>${n.preview}</p>`}<p>${n.regionalRewards?'관문 카드 보상 · '+n.regionalRewards.map(id=>CARDS[id].name).join(' 또는 '):'지역 끝에서 귀환 관문에 도전합니다.'}</p>${gate?`<p>관문 관측 대상 · ${MONSTERS[gate.enemy].name}</p>`:''}`:'';
  const enemy=n.enemy?enemyFor(r,n.enemy,Math.max(1,expeditionFloor(r,n.floor)),n.variant):null;
  const brief=r.monsterTactics?'':enemy?.tacticsTrait??(Number.isInteger(enemy?.art)||Number.isInteger(enemy?.variantArt)?enemy.trait:'');
  const exits=r.graph.rows[n.floor]?.filter(next=>n.next.includes(next.id))??[];
  const connections=[...new Set(exits.map(next=>`${routeTitle(next)} · ${ROUTE_LABELS[next.type]}`))].join(' / ');
  return `<article class="route-option"><h3>${routeTitle(n)}</h3><p><b>${encounter}</b>${n.enemy?' · '+ROUTE_LABELS[n.type]:''}</p>${brief?`<p>${brief}</p>`:''}${terrain&&!r.monsterTactics?`<p>${terrain.detail}</p>`:''}${E.earlyArchiveStudy(r,n)?`<p class="g01-study-prepare"><b>첫 전투 예고</b> · 완화된 일반 개체의 강한 선공은 방어 준비 뒤 공격하는 기존 적으로 조정될 수 있습니다. 도착 후 실제 예고를 확인하세요.</p>`:''}${E.archivePractice(r,n)?`<p class="g01-study-prepare"><b>대응 연습</b> · 저지 예고가 뜨면 직접 피해를 누적하거나 주사위 2개를 써서 적 행동을 바꿀 수 있습니다.</p>`:''}${r.regionalLayout&&r.difficulty==='standard'&&n.id==='s08-echo-vault'?`<p class="g01-study-prepare"><b>잔향 기록실</b> · 첫 손패 −1장 · 양피지 올빼미 연타</p>`:''}${risk?`<p>${risk}</p>`:''}${region}<p>${reward}</p>${connections?`<small>이후 연결 · ${connections}</small>`:''}${button(n.regionEntry?`${n.regionName} 진입`:`${routeFloorLabel(r,n.floor)} 진입`,'route','',`data-route="${n.id}" aria-label="${routeFloorLabel(r,n.floor)} ${routeTitle(n)} ${encounter} 진입"`)}</article>`;
 }).join('');
 return `<section class="panel route-comparison" aria-label="다음 구역 선택"><h2>${choices[0].regionEntry?'다음 지역 선택':routeFloorLabel(r,r.node+2)+'으로'}</h2>${study?studySequence():''}${nextElitePreview(r,choices)}<div class="route-options">${cards}</div></section>`;
}
function routeVisit(r,screen){
 if(state.practice||!descentCampaign(r)||r.node<0)return '';
 const visit=r.history.at(-1),node=r.graph.rows[r.node].find(n=>n.id===r.route);
 const old=r.history.at(-2),previous=old&&r.graph.rows[old.node].find(n=>n.id===old.route);
 const completed=screen==='map'||screen==='won';
 const a=visit.arrival;
 const signed=n=>n>0?'+'+n:String(n);
 const report=completed&&a?`<small>HP ${signed(r.player.hp-a.hp)} · 위험 ${a.risk} → ${r.risk} · 은화 ${signed(r.gold-a.gold)}${a.cards.length?' · 선택한 카드 '+a.cards.map(id=>CARDS[id].name).join(', '):''}</small>`:'';
 return `<section class="route-visit ${state.routeArrival?'route-arrival':''}" aria-label="${completed?'직전 구역 결과':'현재 구역'}"><span>${completed?'통과 기록':previous?`${routeFloorLabel(r,previous.floor)} ${routeTitle(previous)}에서 이동`:'탐사 시작'}</span><b>${routeFloorLabel(r,node.floor)} · ${routeTitle(node)}</b>${report}</section>`;
}
function webMapScreen(r){
 let total=stageCount(r),mapWidth=total*190,gateText=r.regionalLayout?(total===20?'입구 2층 · 본 탐험 6층씩 3구간':'입구 2층 · 본 탐험 6층씩 3구간 · 심층 3층씩 2구간'):total===18?'6 / 12구역 필수 관문 · 18구역 귀환 관문':'6 / 12 / 18구역 필수 관문 · 24구역 최종 관측';
 const districtLanes=r.extendedTerrain?Math.max(...r.graph.rows.map(row=>row.length)):r.graph.rows[20]?.length??0;
 const laneSpan=r.extendedTerrain||r.archiveDistrict?Math.max(300,(districtLanes-1)*120):r.workshopDistrict&&districtLanes===5?480:300;
 const mapHeight=laneSpan+190;
 let v=visibleMap(r),odds=riskOdds(r.risk),pos=n=>({x:(n.floor-1)*190+90,y:95+(r.graph.rows[n.floor-1].length===1?laneSpan/2:n.lane*laneSpan/(r.graph.rows[n.floor-1].length-1))}),lookup=new Map(v.nodes.map(n=>[n.id,n]));
 let chance=DIFFICULTIES[r.difficulty].variantWeights[2],bossChance=Math.round(chance+(100-chance)*odds.bossBonus/100);
 return `<section class="section-title"><span class="eyebrow">CHAPTER I / THE CONVERGING PATHS</span><h1>봉인 아래, 갈라지는 길</h1><p>연결된 다음 구역 하나를 고르면 다른 길은 닫힙니다. 다음 두 구역까지만 관측할 수 있습니다.</p></section>${descentMapNote(r)}${finalPreparationNote(r)}${descentCampaign(r)?routeComparison(r):districtMapNote(r)+terrainMapNotes(r)}<div class="map-layout web-map-layout"><section class="panel journey"><div class="row between"><h2>탐사 ${r.node+1} / ${total}</h2><div class="row">${button('← 이전 구간','mapLeft')}${button('현재 위치','mapCurrent')}${button('다음 구간 →','mapRight')}</div></div><div class="map-legend">● 현재 위치 · ✓ 방문 · 청록 테두리: 지금 선택 가능 · 흐림: 두 구역 밖<br>${gateText}</div><div class="map-viewport" tabindex="0" role="region" aria-label="가로 탐사 지도 · 좌우 스크롤"><div class="web-map" style="width:${mapWidth}px;height:${mapHeight}px"><svg class="map-edges" width="${mapWidth}" height="${mapHeight-5}" aria-hidden="true">${v.edges.map(e=>{let a=pos(lookup.get(e.from)),b=pos(lookup.get(e.to));return `<path class="${e.visited?'path-visited':''}" d="M ${a.x} ${a.y} C ${a.x+75} ${a.y}, ${b.x-75} ${b.y}, ${b.x} ${b.y}"/>`;}).join('')}</svg>${Array.from({length:total},(_,i)=>`<div class="stage-marker" style="left:${i*190}px">${String(i+1).padStart(2,'0')}${(i+1)%6===0?' / 관문':''}</div>`).join('')}${v.nodes.map(n=>{let p=pos(n),content=`<small>${n.visited?'✓ 방문':n.available?'◇ 선택 가능':'⌁ 다음 관측'}</small><strong>${n.title??TERRAIN_ROUTES[n.id]?.name??(n.id===WORKSHOP_ROUTE?'열 교환실':n.id===SEALED_STACKS_ROUTE?'봉인 열람실':ROUTE_LABELS[n.type])}</strong><span>${TERRAIN_ROUTES[n.id]?.name===BIOMES[n.biome].name?BIOMES[n.biome].subtitle:BIOMES[n.biome].name}</span>${n.enemy?`<b>${MONSTERS[n.enemy].name}</b>`:''}<small>${n.type==='shop'?'은화로 복수 구매 · 유료 제거':n.type==='rest'?'위험 +1 · 회복/강화':n.type==='event'?'선택 전 비용 확인':n.type==='battle'?(n.enemy?'예정된 조우':`정예 전환 +${odds.eliteBonus}%p`):n.type==='elite'?(n.variant==='regular'?'안정 개체 · 유물 보상 · 위험 −1':'유물 보상 · 위험 −1'):`고조 개체 ${bossChance}%${n.type==='midboss'?' · 관문 보급':' · 최종전'}`}</small>`;return n.available?`<button class="map-stop available routes" data-action="route" data-route="${n.id}" data-type="${n.type}" data-biome="${n.biome}" data-map-floor="${n.floor}" style="left:${p.x}px;top:${p.y}px">${content}</button>`:`<div class="map-stop ${n.current?'current':n.visited?'visited':'preview'}" data-map-floor="${n.floor}" style="left:${p.x}px;top:${p.y}px">${n.current?'<em>● 현재 위치</em>':''}${content}</div>`;}).join('')}${Array.from({length:total},(_,i)=>i>r.node+2?`<div class="map-fog" style="left:${i*190}px;height:${mapHeight-90}px" aria-label="관측 범위 밖"><span>⌁</span><small>전장의 안개</small></div>`:'').join('')}</div></div></section><aside><section class="panel"><span class="eyebrow">${HEROES[r.heroId]?.name||'방문자'}</span><h2>${ruleLabel(r)}</h2>${health(r.player,'생명력')}<p>덱 ${r.deck.length}장 · 유물 ${r.relics.length}개<br>전투 승리 ${r.kills}회 · 시드 ${r.seed}</p>${E.economic(r)?`<p class="wallet">◈ 은화 ${r.gold} · 관문 성장 ${r.gates}/${campaignLength(r.difficulty)===18?2:3}</p><small>탐험 전용 · 귀향/새 탐험에서 초기화</small><p>${button('새 수급 연습','resourceTutorial')}</p>`:''}${button('덱과 유물 확인','deck')}</section><section class="panel route-risk"><h3>☍ 경로 위험 ${r.risk} / 6</h3><p>휴식·보급은 경보를 올립니다. 정예를 통과하면 1 낮아집니다.</p><p>일반 → 정예 전환 ${odds.eliteBonus}%<br>보스 고조 확률 ${bossChance}%<br><small>기본 ${chance}% + 남은 확률의 ${odds.bossBonus}% · 강화 배율은 한 번만 적용</small></p></section></aside></div>`;
}

function practiceSteps(){return state.practice?.kind==='resource'?T.RESOURCE_STEPS:T.STEPS;}
function resourceCoachTarget(){let t=state.practice;if(t.step===1)return coachTarget(1,t.run,state);if(t.step===2)return coachTarget(5,t.run,state);return T.RESOURCE_STEPS[t.step]?.focus||'.resource-preview';}
function cardRetention(r){
 if(!r.regionalLayout||state.practice)return '';
 const kept=r.combat.hand.find(item=>item.uid===r.combat.retainedCard);
 const selected=r.combat.hand.find(item=>item.uid===state.card);
 return `<div class="observation card-retention"><b>${kept?'저장한 카드 · '+CARDS[kept.id].name:'카드 저장 · 한 장'}</b><small>${kept?'다음 턴 손패로 가져옵니다. 교환에서 제외됩니다.':'손패에서 한 장을 고르면 다음 턴까지 보관할 수 있습니다.'}</small>${selected&&(!kept||selected.uid!==kept.uid)&&!CARDS[selected.id].curse?button('선택한 카드 저장','retainCard','',`data-uid="${selected.uid}"`):''}${kept?button('카드 저장 취소','unretainCard'):''}</div>`;
}
function resourcePreview(r){let p=E.resourcePlan(r);return `<div class="resource-preview" role="status"><b>다음 턴: 주사위 ${p.dice}${p.carried?' + 관측1':''} / 새 카드 최대 ${p.draw}${p.keptCard?' + 저장 1장':''}</b><small>기본 주사위 ${p.baseDice}개 · 카드 ${p.baseDraw}장<br>교환 카드 ${p.fromHand}장 → 주사위 ${p.tradeDice}개 · 주사위 ${p.fromDice}개 → 카드 ${p.fromDice}장 (상한 적용)</small></div>`;}
function finalKitShop(r){
 const kit=expeditionFloor(r)===22?finalKit(r):null;
 if(!kit)return '';
 const selected=r.shop.finalKitChoice;
 const blocked=selected||r.gold<FINAL_KIT_PRICE;
 const full=r.player.hp===r.player.maxHp;
 return `<section class="panel" aria-label="보스전 준비품"><h2>최종 관측 준비품</h2><p>두 가지 중 하나를 선택합니다. 각 은화 ${FINAL_KIT_PRICE}개.</p><div class="row between"><div><b>${kit.name}</b><p>${kit.detail}. 24구역에서 한 번 적용.</p></div>${button(selected==='boss'?'✓ 준비품 구매 완료':'보스 대비품 구매','buyFinalKit','',`data-kit="boss" ${blocked?'disabled':''}`)}</div><div class="row between"><div><b>현장 응급 보급</b><p>지금 HP를 최대 ${FINAL_FIELD_HEAL} 회복합니다.</p></div>${button(selected==='field'?'✓ 현장 보급 구매 완료':'현장 보급 구매','buyFinalKit','',`data-kit="field" ${blocked||full?'disabled':''}`)}</div></section>`;
}
function terrainShopNote(r){
 const preparations=terrainShopPreparations(r);
 if(!preparations.length)return '';
 const rows=preparations.map(preparation=>{
  const terrain=TERRAIN_ROUTES[preparation.route];
  const room=r.regionalLayout?r.graph.rows.flat().find(n=>n.id===preparation.route):null;
  const destination=room?`본 탐험 ${expeditionFloor(r,room.floor)}층`:`${terrain.floor}구역`;
  const cards=r.shop.stock.filter(item=>preparation.matches(CARDS[item.id])).map(item=>CARDS[item.id].name);
  return `<li><b>${destination} · ${terrain.name}</b> · ${preparation.text} · ${cards.join(', ')}</li>`;
 });
 return `<section class="panel" aria-label="앞 구역 대비"><h2>앞 구역 대비</h2><ul>${rows.join('')}</ul></section>`;
}
function shopScreen(r){return `<section class="section-title"><span class="eyebrow">THE TRAVELING FORMULA BROKER / ${r.node+1}</span><h1>길 위의 공식 교역소</h1><p>사고 싶은 만큼 고른 뒤 떠나세요. 판매 완료 재고는 다시 구매할 수 없습니다.</p><div class="row"><strong class="wallet">◈ 은화 ${r.gold}개</strong>${button('구매 마치고 다음 경로','leaveShop','primary')}${A.archived(r)?button(r.archive.crystalBought?'✓ 결정 교환 완료':'관측 결정1개 · 은화120','buyCrystal','',r.archive.crystalBought||r.gold<120?'disabled':''):''}${button('응급 약품18전 · HP '+rangeText(E.recoveryRange(r,18))+' 회복','shopHeal','',r.shop.healBought||r.gold<18||r.player.hp===r.player.maxHp?'disabled':'')}</div></section>${finalPreparationNote(r)}${finalKitShop(r)}${terrainShopNote(r)}<div class="shop-grid">${r.shop.stock.map((x,i)=>`<article class="panel shop-item">${cardMarkup({id:x.id},'reference')}<div class="row between"><b>◈ ${x.price}전</b>${button(x.bought?'✓ 구매 완료':'덱에 추가','buy',x.bought?'':'primary',`data-index="${i}" ${x.bought||r.gold<x.price?'disabled':''}`)}</div></article>`).join('')}</div><section class="panel"><h2>공식 정리 · 유료 처분</h2><p>현재 수수료 ${E.removalPrice(r)}전 · 이번 상점 ${r.shop.removals}/2회 · 덱 최소5장 유지. 저주를 포함한 카드1장을 골라 확인 후 제거합니다.</p><div class="purge-list">${r.deck.map(c=>button(`${CARDS[c.id].curse?'⚠ ':''}${CARDS[c.id].name}${c.up?' +':''}`,'remove',CARDS[c.id].curse?'danger':'',`data-uid="${c.uid}" ${r.gold<E.removalPrice(r)||r.shop.removals>=2||r.deck.length<=5?'disabled':''}`)).join('')}</div></section>`;}

const statusTipTarget='[data-action="statusInfo"], [data-ado-card]';
function statusTip(event){
 const target=event.target.closest?.(statusTipTarget);
 if(!target||target.matches(handCardSelector)||(event.relatedTarget?.nodeType&&target.contains(event.relatedTarget)))return;
 const {adoCard,status,side}=target.dataset;
 const text=adoCard?cardEffectHelp(E.upgradedSpell(adoCard,target.dataset.cardUp==='true')):statusText(status,active(),side);
 if(text)showStatusTooltip(document,target,text);else hideStatusTooltip(document);
}
document.addEventListener('focusin',statusTip);
document.addEventListener('pointerover',statusTip);
document.addEventListener('focusout',()=>hideStatusTooltip(document));
document.addEventListener('pointerout',event=>{
 const target=event.target.closest?.(statusTipTarget);
 if(target&&!(event.relatedTarget?.nodeType&&target.contains(event.relatedTarget)))hideStatusTooltip(document);
});

return {};
})();
