// Select difficulty before battle. It is locked in each run and persisted in the save.
const DIFFICULTIES=Object.freeze({
 extreme:Object.freeze({name:'극한 · 엔드리스',hp:1.78,count:1.11,speed:1.035,startingSupply:300,waveSupply:.92,info:'하드 50공세 클리어 + 희귀 장비 2종 필요. 신규 엔드리스: 300공세 시험 상한, 후반 공세 시간 및 체력 상승 완화.'}),
 easy:Object.freeze({name:'초보 · 중반공세 성장형',hp:1.0956,count:1.02,speed:.98,startingSupply:360,waveSupply:1.10,info:'25~44공세에 집중 위협이 등장합니다. 30~40공세 실패도 미션·보급을 받고, 몇 차례 강화 후 재도전할 수 있습니다.'}),
 normal:Object.freeze({name:'일반 · 성장형 시험',hp:1.40,count:1.07,speed:1.01,startingSupply:320,waveSupply:1,info:'뽑기에서 정예 장비 조각이 30% 확률로 나옵니다. 50공세를 클리어하면 하드 해금 조건을 달성합니다.'}),
 hard:Object.freeze({name:'하드 · 희귀 수집 시험',hp:1.78,count:1.11,speed:1.035,startingSupply:300,waveSupply:.92,info:'일반 50공세 클리어 후 도전 가능. 하드 25공세 도달 시 희귀 등급(15%) 뽑기 해금. 전투 난도는 여전히 시험 중입니다.'}),
 general:Object.freeze({name:'일반형',hp:.83,count:1,speed:.98,startingSupply:360,waveSupply:1.10,info:'기본 규칙을 배우고 여러 조합을 시험하기 위한 난이도입니다. 후반 공세와 보스전의 위협은 남아 있습니다.'}),
 challenge:Object.freeze({name:'도전형',hp:1.14,count:1.06,speed:1.025,startingSupply:300,waveSupply:.97,info:'마물 체력과 규모가 높고 보급 여유가 줄어듭니다. 숙련된 운영과 좋은 모집 운이 일부 필요합니다.'})
});

// v1.33: clear any field variant to unlock next campaign group, then continue endless in same run.
// HP multipliers are design candidates; the nine tiers share all pre-existing combat and gear functions.
// EDL v1.33: 3 major campaigns x 3 independent battlefield settings.
const STAIR_GROUPS=Object.freeze([
 {id:'n',name:'제1 침공 · 협곡의 거수',base:'normal',hp:.86,bossMap:'pass1786'},
 {id:'h',name:'제2 침공 · 설원 돌격 거수',base:'hard',hp:1.24,bossMap:'supply1787'},
 {id:'vh',name:'제3 침공 · 수림의 포식 거수',base:'hard',hp:1.63,bossMap:'woods1788'},
 {id:'x',name:'제4 침공 · 침공로 선봉 거수',base:'hard',hp:2.10,bossMap:'front1790'}
]);
const FIELD_LEVELS=Object.freeze([
 {id:'easy',name:'쉬움',hp:.95,count:1,drop:.80,supply:.90},
 {id:'normal',name:'보통',hp:.95,count:1,drop:1,supply:1},
 {id:'hard',name:'어려움',hp:.95,count:1,drop:1.22,supply:1.20}
]);
const STAIR_DEFS=Object.freeze(STAIR_GROUPS.flatMap(g=>FIELD_LEVELS.map(f=>Object.freeze({
 id:g.id+'_'+f.id,name:g.name+' · '+f.name,group:g.id,field:f.id,base:g.base,
 hp:g.hp*f.hp,countFactor:f.count,dropFactor:f.drop
}))));
const STAIR_BY_ID=Object.fromEntries(STAIR_DEFS.map(x=>[x.id,x]));
const GROUP_BY_ID=Object.fromEntries(STAIR_GROUPS.map(x=>[x.id,x]));
const FIELD_BY_ID=Object.fromEntries(FIELD_LEVELS.map(x=>[x.id,x]));
const ENDLESS_LOOT_NAMES=Object.freeze({n:'제1 침공 엔드리스 전리품',h:'제2 침공 엔드리스 전리품',vh:'제3 침공 엔드리스 전리품'});
const ENDLESS_RESEARCH_DAMAGE=Object.freeze({n:.008,h:.012,vh:.016});
const ENDLESS_RESEARCH_COSTS=Object.freeze([3,6,10,15,21]);
function endlessResearchCost(level){return Number.isInteger(level)&&level>=0&&level<5?ENDLESS_RESEARCH_COSTS[level]:null;}
function stairEnsure(p){
 if(!p)return p;
 GROWTH.ensureCommonRewards(p);
 if(!p.stairClears||typeof p.stairClears!=='object'||Array.isArray(p.stairClears))p.stairClears={};
 if(!p.stairBest||typeof p.stairBest!=='object'||Array.isArray(p.stairBest))p.stairBest={};
 if(!p.groupClears||typeof p.groupClears!=='object'||Array.isArray(p.groupClears))p.groupClears={};
 if(!p.clearRunIds||!Array.isArray(p.clearRunIds))p.clearRunIds=[];
 if(!p.endlessLoot||typeof p.endlessLoot!=='object'||Array.isArray(p.endlessLoot))p.endlessLoot={};
 if(!p.endlessResearch||typeof p.endlessResearch!=='object'||Array.isArray(p.endlessResearch))p.endlessResearch={};
 for(const stage of STAIR_DEFS){
  if(!Number.isInteger(p.stairClears[stage.id])||p.stairClears[stage.id]<0)p.stairClears[stage.id]=0;
  if(!Number.isInteger(p.stairBest[stage.id])||p.stairBest[stage.id]<0)p.stairBest[stage.id]=0;
 }
 for(const g of STAIR_GROUPS){
  if(!Number.isInteger(p.groupClears[g.id])||p.groupClears[g.id]<0)p.groupClears[g.id]=0;
  if(!Number.isInteger(p.endlessLoot[g.id])||p.endlessLoot[g.id]<0)p.endlessLoot[g.id]=0;
  if(!Number.isInteger(p.endlessResearch[g.id])||p.endlessResearch[g.id]<0||p.endlessResearch[g.id]>5)p.endlessResearch[g.id]=0;
 }
 return p;
}
function groupUnlocked(p,g){const i=STAIR_GROUPS.findIndex(x=>x.id===g);return i===0||(i>0&&(p?.groupClears?.[STAIR_GROUPS[i-1].id]||0)>0);}
const FIELD_BY_MAP=Object.freeze({pass1786:'easy',supply1787:'normal',woods1788:'normal',stone1789:'hard',front1790:'hard'});
const FIELD_PENALTIES=Object.freeze({pass1786:Object.freeze({hp:1,speed:1,label:'불리 효과 없음'}),supply1787:Object.freeze({hp:1.06,speed:1,label:'적 체력 +6%'}),woods1788:Object.freeze({hp:1,speed:1.06,label:'적 이동속도 +6%'}),stone1789:Object.freeze({hp:1.12,speed:1,label:'적 체력 +12%'}),front1790:Object.freeze({hp:1,speed:1.12,label:'적 이동속도 +12%'})});
function fieldPenalty(id){return FIELD_PENALTIES[id]||FIELD_PENALTIES.pass1786;}
function fieldPenaltyLabel(id){return fieldPenalty(id).label;}
function fieldForMap(id){return FIELD_BY_MAP[id]||'easy';}
function bossForStage(stage){return MAPS.find(m=>m.id===GROUP_BY_ID[STAIR_BY_ID[stage]?.group]?.bossMap)||MAPS[0];}
function activeBoss(){return bossForStage(game?.stairStage||selectedStage());}
function rewardGroup(g){return g==='x'?'vh':g;}
function stairUnlocked(p,stage){return groupUnlocked(p,STAIR_BY_ID[stage]?.group||stage);}
function selectedStage(){
 const g=$('difficultySelect')?.value||'n',f=fieldForMap($('mapSelect')?.value||currentMap.id);
 const id=g+'_'+f;
 return STAIR_BY_ID[id]&&stairUnlocked(metaProfile,id)?id:'n_'+f;
}
function stageName(x){return STAIR_BY_ID[x]?.name||'제1 침공';}
function refreshStageOptions(){
 const sel=$('difficultySelect');if(!sel)return;
 const intro=$('startOverlay').querySelector('.introFlow');
 if(metaProfile&&intro){
  let row=$('openingPlan');
  if(!row){row=intro.appendChild(document.createElement('div'));row.id='openingPlan';row.setAttribute('aria-live','polite');}
  const g=growthForNewRun(),s=supplyWhole(Math.max(500,difficultyRules(selectedDifficulty()).startingSupply)*g.startingSupply+(g.flatStart||0)),c=getCost();
  const gear=metaProfile.equipped.filter(Boolean).map(k=>workEqName(metaProfile,k)).join(' / ')||'장착 장비 없음';
  row.textContent=`신규 출전 · ${gear} · 전체 피해 보정 ${((g.damage-1)*100).toFixed(2)}% · 시작 보급 ${supplyText(s)} · 모집 ${supplyText(c)}씩 → ${Math.floor(s/c)}회 · ${supplyText(s%c)} 남음 (임무 보급 전)`;
 }
 for(const opt of sel.options){
  const g=GROUP_BY_ID[opt.value];if(!g)continue;
  const open=groupUnlocked(metaProfile,g.id),done=(metaProfile?.groupClears?.[g.id]||0)>0;
  opt.disabled=!open;
  opt.textContent=g.name+(done?' · 50공세 완주':open?' · 도전 가능':' · 이전 큰 난이도 50공세 완주 필요');
 }
 renderEarlyCollection();
 renderBucklePreview();
 renderRationChoice();
}
function collectionMissionText(m){
 return GROWTH.STAGE3_MISSIONS.slice(0,3).includes(m)?m.condition.replace('(이지) ',' · 전장 난도 무관 · '):m.condition;
}
function renderEarlyCollection(){
 const plan=$('openingPlan');if(!plan||!GROWTH.validate(metaProfile))return;
 const goal=GROWTH.STAGE3_MISSIONS.slice(0,3).find(m=>!metaProfile.stage3Claims.includes(m.id));
 let box=$('openingCollection');
 if(!goal){if(box)box.hidden=true;return;}
 if(!box){
  box=document.createElement('div');plan.after(box);
  box.id='openingCollection';
  box.innerHTML='<span></span> <button type="button">확정 수집 목표 보기</button>';
  box.lastElementChild.onclick=()=>{
   for(let d=$('stage3MissionList').closest('details');d;d=d.parentElement.closest('details'))d.open=true;
   openNextBreakpointShop('stage3MissionList');
  };
 }
 box.hidden=false;
 const item=(goal.type==='gear'?GROWTH.STAGE3_GEARS:GROWTH.STAGE3_TRADS)[goal.tier];
 box.firstElementChild.textContent='다음 확정 수집 · '+item.name+' · '+collectionMissionText(goal)+' 후 정산'+
  (STAIR_BY_ID[selectedStage()].group==='n'?'':' · 제1 침공 선택 필요');
}
function renderBucklePreview(){
 const p=metaProfile, key='gear159_t0_08';
 let box=$('g04Buckle');
 if(!p?.newGearOwned?.includes(key)){if(box)box.hidden=true;return;}
 if(!box){
  box=document.createElement('details');box.id='g04Buckle';
  box.innerHTML='<summary>철제 버클 · 다음 원정 장착 비교</summary><p></p>';
  $('openingPlan').after(box);
 }
 box.hidden=false;
 const worn=p.equipped.indexOf(key),slot=worn>=0?worn:p.equipped.indexOf(null);
 if(slot<0){box.lastElementChild.textContent='장비 슬롯이 모두 찼습니다. 장비 창에서 교체할 슬롯을 확인하세요.';return;}
 const values=[null,key].map(id=>{
  const equipped=p.equipped.slice();equipped[slot]=id;
  return Number(((GROWTH.growth({...p,equipped}).damage-1)*100).toFixed(3));
 });
 box.lastElementChild.textContent=(worn>=0?'장착 중':'미장착')+' · '+(slot+1)+'번 슬롯 · 수집 피해 보정 +'+values[0]+'% → +'+values[1]+'% (원정 연구 전). 보급과 진지 수는 같고, 배치한 공격조의 피해에 적용됩니다.';
}
function renderRationChoice(){
 const plan=$('openingPlan'),p=metaProfile;
 if(!plan||!GROWTH.validate(p))return;
 const item=GROWTH.STAGE3_GEARS.T0,owned=p.newGearOwned.includes(item.id);
 let box=$('g01RationChoice');
 if(!owned&&p.stage3Claims.includes('s3_gear_t0')){if(box)box.hidden=true;return;}
 if(!box){
  box=document.createElement('div');box.id='g01RationChoice';
  box.innerHTML='<strong></strong><span></span><button type="button" id="g01RationGear">장비 슬롯 보기</button>';
  plan.after(box);
  box.lastElementChild.onclick=()=>{
   if(!menuOpen||metaStorageProblem)return;
   const choices=metaProfile.equipped,active=choices.indexOf(item.id),empty=choices.indexOf(null);
   openNextBreakpointShop('metaEquipment');
   const pick=$('metaEquipment').querySelector('[data-equip-slot="'+(active>=0?active:Math.max(0,empty))+'"]');
   if(pick&&!pick.disabled){pick.scrollIntoView({block:'center'});pick.focus({preventScroll:true});}
  };
 }
 box.hidden=false;
 const equipped=p.equipped.indexOf(item.id),empty=p.equipped.indexOf(null),slot=equipped>=0?equipped:empty;
 const title=box.firstElementChild,detail=title.nextElementSibling,link=box.lastElementChild;
 title.textContent=item.name+' · '+(owned?(equipped>=0?'장착 중':'보유 · 미장착'):'수집 목표');
 link.hidden=!owned;link.disabled=!!metaStorageProblem;
 if(!owned){
  detail.textContent='제1 침공 10공세 완료 후 정산 · 최초 1회 · '+item.effect+' (장착 시)';
  return;
 }
 if(slot<0){detail.textContent='빈 장비 슬롯 필요 · 장착 효과는 다음 신규 원정부터 적용';return;}
 const supplies=[null,item.id].map(id=>{
  const equipment=p.equipped.slice();equipment[slot]=id;
  const g=GROWTH.growth({...p,equipped:equipment});
  return supplyWhole(Math.max(500,difficultyRules(selectedDifficulty()).startingSupply)*g.startingSupply+(g.flatStart||0));
 });
 const [a,b]=supplies,c=getCost();
 detail.textContent='다음 신규 원정 · 미장착 → 장착 (임무 보급 전) · 시작 보급 '+supplyText(a)+' → '+supplyText(b)+
  ' · 즉시 모집 '+Math.floor(a/c)+' → '+Math.floor(b/c)+'회 · 남는 보급 '+supplyText(a%c)+' → '+supplyText(b%c);
}
const ENDLESS_FINAL_WAVE=300;
function endlessRunActive(){return !!game&&(game.stairRulesVersion===2||game.difficulty==='extreme');}
function finalWave(){return endlessRunActive()?(game.endlessTrialVersion===1?ENDLESS_FINAL_WAVE:Infinity):50;}
function hasNextWave(){return !!game&&game.wave<finalWave()&&!(game.endlessTrialVersion===1&&game.stairRulesVersion===2&&game.wave===50&&!game.wave50Cleared);}
function endlessBand(w){return Math.max(0,Math.min(5,Math.ceil((w-50)/50)));}
function waveCadence(w){return game?.endlessTrialVersion===1?((w>50&&w<=100&&game.stairStage?.startsWith("vh_"))?36:[36,30,26,23,21,20][endlessBand(w)]):(game?.waveCadenceSeconds===36?36:38);}
function endlessCountRatio(w){return game?.endlessTrialVersion===1?[1,.90,.83,.77,.72,.70][endlessBand(w)]:1;}
function trialEndlessHp(w,group){return Math.pow(({n:1.002,h:1.006,vh:1.012}[group]||1.012),Math.max(0,w-50)/5);}
function trialEndlessBaseWave(w){return w<=50?w:50+(w-50)*.65;}
function largeSetEndlessBonus(p){return Math.min(.32,GROWTH.collectionSets(p).filter(x=>x.active).reduce((v,x)=>v+({6:.004,8:.008,10:.015}[x.parts.length]||0)*x.scale,0));}
function endlessSetDamage(w){return game?.endlessTrialVersion===1?1+Math.min(.32,Math.max(0,game.growth?.endlessSetBonus||0))*Math.max(0,Math.min(1,(w-50)/250)):1;}

function markFiftyClear(){
 if(!game||game.stairRulesVersion!==2||game.wave50Cleared||game.wave<50)return false;
 if(game.waves.some(q=>q.w<=50)||game.enemies.some(e=>(e.sourceWave||game.wave)<=50))return false;
 const p=stairEnsure(metaProfile),id=game.stairStage,def=STAIR_BY_ID[id];
 if(!def)return false;
 if(!p.clearRunIds.includes(game.metaRunId)){
  p.clearRunIds.push(game.metaRunId);
  if(p.clearRunIds.length>1000)p.clearRunIds.splice(0,p.clearRunIds.length-1000);
  p.stairClears[id]++;
  p.groupClears[def.group]++;
 }
 if(!saveMetaProfile(p))return false;
 game.wave50Cleared=true;
 addLog(def.name+' 50공세 방어 성공 · '+(def.group==='n'?'제2 침공':def.group==='h'?'제3 침공':def.group==='vh'?'제4 침공':'최상위 정복')+' 도전 조건 달성 · 같은 원정에서 엔드리스 계속 진행');
 refreshStageOptions();
 renderMetaPanel();
 save(false);
 return true;
}
function lootPseudoRandom(key){let h=2166136261;for(let i=0;i<key.length;i++){h^=key.charCodeAt(i);h=Math.imul(h,16777619);}h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);h^=h>>>16;return (h>>>0)/4294967296;}
// v1.42: one NORMAL 1..50 roll at settlement; endless starts ONLY after wave 50.
// The normal roll remains one roll even when the run continues to wave 300.
const ORDINARY_REWARD_WEIGHTS=Object.freeze({
 n:Object.freeze({easy:[1,0,0],normal:[.83,.17,0],hard:[.65,.30,.05]}),
 h:Object.freeze({easy:[.74,.22,.04],normal:[.62,.30,.08],hard:[.50,.36,.14]}),
 vh:Object.freeze({easy:[.53,.34,.13],normal:[.46,.36,.18],hard:[.40,.37,.23]})
});
function ordinaryLootChance(def,completed){
 const wave=Math.max(0,Math.min(50,Math.floor(completed)));
 const groupFactor={n:1,h:1.22,vh:1.40,x:1.40}[def.group]||1;
 // 25 waves -> one quarter of the 50-wave rate. No item is guaranteed.
 return Math.min(.34,.13*groupFactor*def.dropFactor*(wave/50)**2);
}
function awardOrdinaryLoot(p,run,completed){
 const def=STAIR_BY_ID[run.stairStage];if(!def)return null;
 const probability=ordinaryLootChance(def,completed);
 const key=run.metaRunId+'|v142|normal|'+run.stairStage;
 if(lootPseudoRandom(key+'|roll')>=probability)return null;
 const weights=ORDINARY_REWARD_WEIGHTS[rewardGroup(def.group)][def.field];
 const r=lootPseudoRandom(key+'|grade');
 const grade=r<weights[0]?'G1':r<weights[0]+weights[1]?'G2':'G3';
 const pool=grade==='G1'?GROWTH.EASY_ITEMS:grade==='G2'?GROWTH.NORMAL_ITEMS:GROWTH.HARD_ITEMS;
 const item=pool[Math.min(pool.length-1,Math.floor(lootPseudoRandom(key+'|item')*pool.length))];
 if(!item)return null;
 // A directly obtained gear shard; it never consumes tickets and is not counted as a PAID draw.
 p.fragments[item.id]=(p.fragments[item.id]||0)+1;
 return {id:item.id,name:item.name,grade,fragments:1,probability};
}
function awardEndlessLoot(p,run,completed){
 const def=STAIR_BY_ID[run.stairStage],loot=[];
 if(!def)return loot;
 const maxWave=Math.max(0,Math.min(100000,Math.floor(completed)));
 const nativeGroup=rewardGroup(def.group);const stageIndex={n:0,h:1,vh:2}[nativeGroup];
 const lower=['n','h','vh'].slice(0,stageIndex);
 // A higher NORMAL campaign has a small single chance for LOWER-tier endless materials.
 // The same roll happens once at settlement, even if this run continues to wave 100+.
 for(const kind of lower){
  const base=(kind==='n'?.035:.025)*def.dropFactor*(Math.min(maxWave,50)/50)**2;
  if(lootPseudoRandom(run.metaRunId+'|v142|lower|'+def.group+'|'+kind)<base){
   p.endlessLoot[kind]++;loot.push({kind,name:ENDLESS_LOOT_NAMES[kind],count:1,source:'higher-normal'});
  }
 }
 // Each completed wave 51..59 adds a proportional chance toward checkpoint 60.
 // 60,70,... are full checkpoints. Wave 50 contributes ZERO.
 const extra=Math.max(0,maxWave-50);
 const ticks=Math.floor(extra/10),partial=(extra%10)/10;
 if(extra===0)return loot;
 for(const kind of [...lower,nativeGroup]){
  let won=0;
  for(let i=0;i<ticks+(partial>0?1:0);i++){
   const native=kind===nativeGroup;
   const base=native?.075:.029;
   const increment=native?.010:.0035;
   const prob=Math.min(native?.42:.14,(base+(i+1)*increment)*def.dropFactor);
   const ratio=i<ticks?1:partial;
   if(lootPseudoRandom(run.metaRunId+'|v142|endless|'+def.group+'|'+kind+'|'+i)<prob*ratio)won++;
  }
  if(won){p.endlessLoot[kind]+=won;loot.push({kind,name:ENDLESS_LOOT_NAMES[kind],count:won,source:'endless'});}
 }
 return loot;
}
function renderRewardDropGuide(){
 const el=$('rewardDropGuideText');if(!el)return;
 const def=STAIR_BY_ID[selectedStage()]||STAIR_BY_ID.n_easy;
 const c25=(ordinaryLootChance(def,25)*100).toFixed(2),c50=(ordinaryLootChance(def,50)*100).toFixed(2);
 const ranks=ORDINARY_REWARD_WEIGHTS[rewardGroup(def.group)][def.field];
 el.textContent='선택 난이도 '+def.name+' · 1~50공세 장비 조각 1개 직접 추첨: 25공세 완수 '+c25+'%, 50공세 완수 '+c50+'% (한 원정에 최대 1회, 미당첨 가능). 등급 구성: 일반 '+(ranks[0]*100).toFixed(0)+'% / 고급 '+(ranks[1]*100).toFixed(0)+'% / 희귀 '+(ranks[2]*100).toFixed(0)+'%. 50공세 완주 시 최초 달성/반복 보급·뽑기권을 별도로 지급. 51공세부터 추가 일반 장비 조각 추첨 없음. 엔드리스 전용 전리품은 51공세부터 획득 가능(51~59는 비례 확률), 60·70·80…공세마다 완전한 추첨 기회를 누적하며 높은 구간일수록 확률 상승 (각 추첨 확률은 상한이 있으나 10공세 단위 추첨 횟수는 계속 증가). 상위 난이도는 하위 엔드리스 전리품도 낮은 확률로 포함. 엔드리스 재화 추가 지급은 기존 규칙 유지. 영구 강화 비용은 초반 낮고 이후 크게 증가하며, 연구 전리품 비용은 3→6→10→15→21개.';
}

function upgradeEndlessResearch(group){
 if(!GROUP_BY_ID[group]||metaStorageProblem)return false;
 const p=stairEnsure(metaProfile);
 const cost=endlessResearchCost(p.endlessResearch[group]);
 if(cost===null||p.endlessLoot[group]<cost)return false;
 const n=JSON.parse(JSON.stringify(p));n.endlessLoot[group]-=cost;n.endlessResearch[group]++;
 if(!GROWTH.validate(n)||!saveMetaProfile(n))return false;
 showToast(ENDLESS_LOOT_NAMES[group]+' '+cost+'개 사용 · 영구 연구 '+n.endlessResearch[group]+'/5');
 renderMetaPanel();return true;
}
function renderEndlessLootPanel(){
 const host=$('endlessLootPanel');if(!host||!metaProfile)return;
 stairEnsure(metaProfile);
 host.replaceChildren();
 const heading=document.createElement('div');heading.className='guideHeading';heading.textContent='엔드리스 전용 전리품 · 영구 연구';host.append(heading);
 const info=document.createElement('p');info.className='micro';info.textContent='각 난이도 51공세 이후 전용 전리품이 추가됩니다. 하드 일반 공세에서는 노말 엔드리스 보상, 제3 침공 일반 공세에서는 노말·하드 엔드리스 보상도 낮은 확률로 등장합니다. 상위의 보상 범위는 하위를 포함합니다. 3개를 사용하면 다음 원정의 전체 기물 피해를 강화합니다. 수치는 시험용입니다.';host.append(info);
 for(const g of STAIR_GROUPS.filter(g=>g.id!=='x')){
  const line=document.createElement('div');line.className='guideRow';
  const name=document.createElement('span');name.textContent=ENDLESS_LOOT_NAMES[g.id]+' '+metaProfile.endlessLoot[g.id]+'개 · 연구 '+metaProfile.endlessResearch[g.id]+'/5 · 단계당 전체 공격력 +'+(ENDLESS_RESEARCH_DAMAGE[g.id]*100).toFixed(1)+'%';
  const btn=document.createElement('button');btn.type='button';const cost=endlessResearchCost(metaProfile.endlessResearch[g.id]);btn.textContent=cost===null?'연구 완료':'전리품 '+cost+'개로 연구';btn.dataset.endlessResearch=g.id;
  btn.disabled=cost===null||metaProfile.endlessLoot[g.id]<cost||!!metaStorageProblem;
  line.append(name,btn);host.append(line);
 }
}
// Relative to the ORIGINAL SAME-WAVE HP: opening softened, late-wave multiplier returns to 100%.
// This is smooth rather than locking any recipe behind a wave number.
function stairEarlyRatio(w){
 if(w<=1)return .62;
 if(w<=10)return .62+(w-1)*(.11/9);
 if(w<=20)return .73+(w-10)*(.13/10);
 if(w<=30)return .86+(w-20)*(.14/10);
 return 1;
}
// v1.34 experimental defence rhythm. The base v1.33 3x3 campaign remains intact.
// A wave is not a separate stage: 10-wave bosses already exist, and no pause/loot screen is added.
// Modest pressure bumps test whether a planned upper-tower surge can visibly clear a crowd.
// Preserve the gradual ease of the opening and the originally strong 41-50 late waves.
const CHECKPOINT_GATES=Object.freeze({10:1.035,20:1.06,30:1.035,40:1.075,50:1.08});
const CHECKPOINT_BOSS_HP=Object.freeze({10:1.025,20:1.04,30:1.025,40:1.06,50:1.065});
function checkpointCountFactor(w){
 if(game?.checkpointRhythmVersion!==1||w>50||w<1)return 1;
 return CHECKPOINT_GATES[w]||1;
}
function checkpointHpFactor(w,bossOrElite=false){
 if(game?.checkpointRhythmVersion!==1||w>50||w<1)return 1;
 if(w%10===0)return (bossOrElite?CHECKPOINT_BOSS_HP[w]:CHECKPOINT_GATES[w])||1;
 // v1.37: softer second pressure allows human decision time, but still precedes the likely first legend; avoid a hard wave unlock.
 // Original first checkpoint remains 15-20. Mid ramp 27-31, taper 32-35, recovery 36-39.
 // 40 is still a separate boss checkpoint; the immediate 41-46 respite is temporary.
 if(w>=15&&w<=19)return 1+.01*(w-14);
 if(w>=21&&w<=26)return 1+.035*Math.max(0,(27-w)/6);
 if(w>=27&&w<=31)return 1+.013*(w-26);
 if(w>=32&&w<=35)return 1+.065*Math.max(0,(36-w)/4);
 if(w>=36&&w<=39)return 1-.035*Math.max(0,(40-w)/4);
 if(w>=41&&w<=46)return 1-.06*Math.max(0,(47-w)/6);
 return 1;
}
function checkpointName(w){return w===20?'1차 주요 관문':w===40?'2차 주요 관문':w===50?'최종 방어 관문':'방어 관문';}
// v1.80: normal campaign pressure rises after the opening. Other groups unchanged.
function normalTrialPressure(w){
 if(STAIR_BY_ID[game?.stairStage]?.group!=='n'||game?.normalPressureVersion!==1)return 1;
 return 1.04+.36*Math.max(0,Math.min(1,(w-5)/25));
}
function stairEnemyFactor(w){
 if(game?.stairRulesVersion!==2)return 1;
 return (STAIR_BY_ID[game.stairStage]?.hp||1)*stairEarlyRatio(w)*normalTrialPressure(w);
}
function stairTierPower(tier){
 if(game?.stairRulesVersion!==2)return 1;
 return tier===4?1.24:tier>=6?1.38:1;
}

function selectedDifficulty(){return STAIR_BY_ID[selectedStage()]?.base||'easy';}
function difficultyRules(mode){return DIFFICULTIES[mode]||DIFFICULTIES.normal;}
function mapSaveKey(id,mode=selectedStage()){return SAVEKEY+'_'+id+'_'+(STAIR_BY_ID[mode]?mode:selectedStage());}

function savedForMap(id,mode=selectedStage()){
 try{return !!edlStorage().getItem(mapSaveKey(id,mode));}catch(e){return false;}
}
function refreshMapDescription(){
 refreshStageOptions();
 
 const id=$('mapSelect').value,map=MAPS.find(m=>m.id===id)||MAPS[0];
 const def=STAIR_BY_ID[selectedStage()],boss=bossForStage(def.id);
 $('mapDescription').textContent=FIELD_BY_ID[def.field].name+' 전장 · 32곳 모두 배치 가능 · 특수 강화 진지 없음 · '+fieldPenaltyLabel(map.id)+' · 정산 보급 '+Math.round(FIELD_BY_ID[def.field].supply*100)+'% · 일반 전리품 확률 배율 '+Math.round(FIELD_BY_ID[def.field].drop*100)+'% · '+map.desc+' · 주요 보스: '+boss.bossName+' / '+boss.bossSkill+' / 약점 '+weaknessText(BOSS_WEAKNESS[boss.id])+' · '+Object.entries(map.enemyWeights).map(([k,v])=>ENEMY_KINDS[k].label+' '+v+'%').join(' / ');
 $('difficultyDescription').textContent=stageName(selectedStage())+' · 어느 전장/세부 난도에서든 50공세 방어 성공으로 다음 큰 난이도 해금 · 51공세부터 엔드리스 · 시험 최종 300공세 · 100/200공세 자동 저장(중단 없음) · 10공세 단위 관문(20·40공세 주요 압박) · 초반 체력 완화·관문 전후 압박 완급 시험 · 상급Ⅳ/전설 합성 시 돌파감 점검 · 영구 장비 필수 잠금 없음 · 최고 완료 공세 '+(metaProfile.stairBest?.[selectedStage()]||0)+'공세.';
 $('banDescription').textContent=game?.fusionReworkVersion===1?'신규 5종 기본타워 각 20% · 모집 확률 보정 및 병종 제외 없음. 상급 10종·전설 12종 조합시험.':'이전 게임 설정';
  $('mapSaveStatus').textContent=savedForMap(map.id,selectedStage())?'선택한 전장·난이도의 저장 기록이 있습니다.':'선택한 전장·난이도의 저장 기록이 없습니다.';
 $('loadBtn').disabled=!savedForMap(map.id,selectedStage());
}

// v0.75 game-only per-run field missions. Waiting reserves NEVER count.
const RUN_MISSION_DEFS=Object.freeze([
 {id:'early_three',phase:'초반',name:'전열의 시작',desc:'등급·병종에 관계없이 타워 3기를 진지에 동시 배치',target:3,reward:200,kind:'fieldAnyCount'},
 {id:'early_five',phase:'초반',name:'전열의 완성',desc:'등급·병종에 관계없이 타워 5기를 진지에 동시 배치',target:5,reward:200,kind:'fieldAnyCount'},
 {id:'early_second',phase:'초반',name:'첫 합성 전력',desc:'Ⅱ등급 이상 타워 1기를 진지에 배치',target:1,reward:200,kind:'fieldAtLeastTier',tier:2},
 {id:'early_variety',phase:'초반',name:'다섯 병종의 전열',desc:'서로 다른 기본 Ⅰ등급 타워 5종을 진지에 동시 배치',target:5,reward:300,kind:'fieldBaseTierVariety',tier:1},
 {id:'early_first',phase:'초반',name:'신병 집결',desc:'기본 Ⅰ등급 기물 5기를 진지에 동시 배치',target:5,reward:100,kind:'fieldBaseTierCount',tier:1},
 {id:'early_field',phase:'초반',name:'전열 확충',desc:'기본 Ⅰ·Ⅱ등급 기물 7기를 진지에 동시 배치',target:7,reward:120,kind:'fieldBaseCount'},
 {id:'mid_variety',phase:'중반',name:'다채로운 정예',desc:'서로 다른 기본 Ⅱ등급 타워 4종을 진지에 동시 배치',target:4,reward:400,kind:'fieldBaseTierVariety',tier:2},
 {id:'mid_upper_variety',phase:'중반',name:'상급 편성',desc:'서로 다른 상급 Ⅲ등급 타워 3종을 진지에 동시 배치',target:3,reward:600,kind:'fieldUpperTierVariety',tier:3},
 {id:'mid_fourth',phase:'중반',name:'상급 강화의 결실',desc:'상급 Ⅲ등급 타워 2기를 합성해 Ⅳ등급으로 승급',target:1,reward:120,kind:'upperTier4'},
 {id:'mid_support',phase:'중반',name:'지원선 구축',desc:'전열 보급대·야전 공병대·정밀 지원대 중 1기를 진지에 배치',target:1,reward:140,kind:'fieldSupportUpper'},
 {id:'late_upper_variety',phase:'후반',name:'상급 삼각편대',desc:'서로 다른 상급 타워 3종을 진지에 동시 배치',target:3,reward:160,kind:'fieldUpperVariety'},
 {id:'late_upper4',phase:'후반',name:'최상급 전열',desc:'상급 Ⅳ등급 타워 2기를 진지에 동시 배치',target:2,reward:150,kind:'fieldUpperTierCount',tier:4},
 {id:'late_legend',phase:'후반',name:'전설의 탄생',desc:'전설 타워 제작 1회 성공',target:1,reward:200,kind:'legend'},
 {id:'late_support',phase:'후반',name:'지원 지휘망',desc:'상급 지원 타워 또는 지원형 전설 2기를 진지에 동시 배치',target:2,reward:140,kind:'fieldSupportAny'}
]);
const RUN_MISSION_BY_ID=Object.fromEntries(RUN_MISSION_DEFS.map(m=>[m.id,m]));
function newRunMissions(runId){
 let h=2166136261;for(const c of String(runId)+'|v123-rework-missions'){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0;}
 const rand=()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return h>>>0;};
 const pick=(phase)=>{const a=RUN_MISSION_DEFS.filter(m=>m.phase===phase&&!['mid_variety','mid_upper_variety'].includes(m.id)).map(m=>m.id);for(let i=a.length-1;i>0;i--){const j=rand()%(i+1);[a[i],a[j]]=[a[j],a[i]];}return a.slice(0,2);};
 return {version:3,assigned:['early_three','early_five','early_second','early_variety','mid_variety','mid_upper_variety',...pick('중반'),...pick('후반')],claimed:[],counts:{upperTier4:0,legend:0}};
}
function validRunMissions(x){return !!x&&x.version===3&&Array.isArray(x.assigned)&&x.assigned.length===10&&new Set(x.assigned).size===10&&
 x.assigned.every(id=>!!RUN_MISSION_BY_ID[id])&&Array.isArray(x.claimed)&&new Set(x.claimed).size===x.claimed.length&&x.claimed.every(id=>x.assigned.includes(id))&&
 !!x.counts&&['upperTier4','legend'].every(k=>Number.isInteger(x.counts[k])&&x.counts[k]>=0);}
function missionCurrentCount(m){const u=game?.units||[];
 if(m.kind==='fieldAnyCount')return u.length;
 if(m.kind==='fieldAtLeastTier')return u.filter(v=>v.tier>=m.tier).length;
 if(m.kind==='fieldBaseTierVariety')return new Set(u.filter(v=>REWORK_BASE_IDS.includes(v.type)&&v.tier===m.tier).map(v=>v.type)).size;
 if(m.kind==='fieldBaseTierCount')return u.filter(v=>REWORK_BASE_IDS.includes(v.type)&&v.tier===m.tier).length;
 if(m.kind==='fieldBaseCount')return u.filter(v=>REWORK_BASE_IDS.includes(v.type)&&v.tier<=2).length;
 if(m.kind==='fieldUpperTierVariety')return new Set(u.filter(v=>REWORK_UPPER_IDS.includes(v.type)&&v.tier===m.tier).map(v=>v.type)).size;
 if(m.kind==='fieldUpperTierCount')return u.filter(v=>REWORK_UPPER_IDS.includes(v.type)&&v.tier===m.tier).length;
 if(m.kind==='fieldUpperVariety')return new Set(u.filter(v=>REWORK_UPPER_IDS.includes(v.type)&&[3,4].includes(v.tier)).map(v=>v.type)).size;
 if(m.kind==='fieldSupportUpper')return u.filter(v=>['watch_line','field_engineer','precision_support'].includes(v.type)).length;
 if(m.kind==='fieldSupportAny')return u.filter(v=>['watch_line','field_engineer','precision_support','legend_04','legend_09'].includes(v.type)).length;
 return game?.runMissions?.counts?.[m.kind]||0;
}
function applyRunMissions(event=null){if(!game)return [];
 if(!validRunMissions(game.runMissions))game.runMissions=newRunMissions(game.metaRunId||'legacy');
 const c=game.runMissions.counts;
 if(event?.kind==='legend')c.legend++;
 if(event?.kind==='specialUpgrade'&&event.tier===4)c.upperTier4++;
 const earned=[];
 for(const id of game.runMissions.assigned){const m=RUN_MISSION_BY_ID[id];if(!game.runMissions.claimed.includes(id)&&missionCurrentCount(m)>=m.target){
  game.runMissions.claimed.push(id);game.supply+=m.reward;earned.push(m);addLog('작전임무 완료 · '+m.name+' · 보급 +'+supplyText(m.reward));
 }}
 if(earned.length)showToast('이번 판 임무 '+earned.map(m=>m.name).join(', ')+' · 보급 +'+supplyText(earned.reduce((a,m)=>a+m.reward,0)));
 return earned;
}
function refreshRunMissionUI(){const root=$('runMissionList');if(!game||!root)return;
 const ms=game.runMissions;if(!validRunMissions(ms)){root.textContent='임무 정보를 복구할 수 없습니다.';return;}
 $('runMissionSummary').textContent=ms.claimed.length+'/'+ms.assigned.length+' 완료';
 const next=ms.assigned.find(id=>!ms.claimed.includes(id));$('runMissionTeaser').textContent=next?('다음 목표 · '+RUN_MISSION_BY_ID[next].name+' ('+Math.min(missionCurrentCount(RUN_MISSION_BY_ID[next]),RUN_MISSION_BY_ID[next].target)+'/'+RUN_MISSION_BY_ID[next].target+')'):'이번 판 임무 모두 완료';
 updateMarkupIfChanged('runMissionList',ms.assigned.map(id=>{const m=RUN_MISSION_BY_ID[id],done=ms.claimed.includes(id),n=done?m.target:Math.min(m.target,missionCurrentCount(m));
  return '<div class="runMission '+(done?'finished':'')+'"><div class="runMissionHead"><b>'+(done?'✓ ':'')+escapeHtml(m.name)+'</b><span>'+escapeHtml(m.phase)+' · '+n+'/'+m.target+'</span></div><div>'+escapeHtml(m.desc)+'</div><div class="runMissionReward">'+(done?'수령 완료':'달성 시')+' · 보급 +'+supplyText(m.reward)+'</div></div>';}).join(''));
}
const SPEED_LEVELS=Object.freeze([.75,1,1.5,2,3,4,6]);const SIM_QUANTUM=0.025;let speedTimeRemainder=0;
let quickSlowEnabled=false,slowReturnSpeed=1;
let perfRealSeconds=0,perfGameSeconds=0,perfWarningText='';
function resetSpeedAssist(){quickSlowEnabled=false;slowReturnSpeed=1;perfRealSeconds=0;perfGameSeconds=0;perfWarningText='';}
function showSpeedAssist(){
 if(!game)return;
 const slow=game.speed===.75;
 for(const id of ['quickSlowBtn','mobileSlowBtn']){
  const btn=$(id);if(!btn)continue;
  btn.setAttribute('aria-pressed',String(quickSlowEnabled&&slow));
  const target=quickSlowEnabled?slowReturnSpeed:1;
  btn.textContent=slow?(id==='mobileSlowBtn'?'복귀':'복귀 ×'+target):(id==='mobileSlowBtn'?'저속':'빠른 저속 ×0.75');
  btn.title=slow?'눌러 '+target+'배속으로 돌아갑니다':'눌러 0.75배속으로 즉시 전환합니다';
 }
 for(const id of ['speedLimitInfo','mobileSpeedLimitInfo']){
  const el=$(id);if(!el)continue;el.hidden=!perfWarningText;el.textContent=perfWarningText;
 }
}
function setPlayerSpeed(value,manual=false){
 if(!game||!SPEED_LEVELS.includes(value))return false;
 if(manual){quickSlowEnabled=false;slowReturnSpeed=1;}
 game.speed=value;perfRealSeconds=0;perfGameSeconds=0;perfWarningText='';showSpeedAssist();refreshUI();save(false);return true;
}
function toggleQuickSlow(){
 if(!game||menuOpen||endOpen)return false;
 if(game.speed===.75){const target=quickSlowEnabled?slowReturnSpeed:1;quickSlowEnabled=false;return setPlayerSpeed(target);}
 slowReturnSpeed=game.speed;quickSlowEnabled=true;return setPlayerSpeed(.75);
}
function observeActualSpeed(realSeconds,ticks){
 if(!game||menuOpen||endOpen||confirmOpen||recallOpen||game.status!=='playing'||document.hidden){perfRealSeconds=0;perfGameSeconds=0;return;}
 if(realSeconds<=0||realSeconds>.6){perfRealSeconds=0;perfGameSeconds=0;return;}
 perfRealSeconds+=realSeconds;perfGameSeconds+=ticks*SIM_QUANTUM;
 if(perfRealSeconds>=3){
  const actual=perfGameSeconds/perfRealSeconds;
  const next=game.speed>=3&&actual<game.speed*.90?'선택 ×'+game.speed+' · 실제 약 ×'+actual.toFixed(1)+' (기기 처리 한계)':'';
  if(perfWarningText!==next){perfWarningText=next;showSpeedAssist();}
  perfRealSeconds=0;perfGameSeconds=0;
 }
}
