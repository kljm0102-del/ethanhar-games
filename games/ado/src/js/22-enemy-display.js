const __module21=(()=>{
const {turnPattern}=__module2;
const {enemyFor}=__module11;
const {loreFor}=__module15;
const {MONSTER_TACTICS,actionTacticsText}=__module1;
const {MONSTERS}=__module3;
const {ELEMENTS,abilityText,enemyTemplate,effectRange,rangeText}=__module8;
const {HEROES}=__module19;
const {CARDS}=ADO_CARDS;
const {BIOMES,ENEMIES}=__module0;
function sprite(slot,cls='',label=''){let x=slot%6,y=Math.floor(slot/6);return `<span class="pixel-sprite ${cls}" style="--sx:${x*20}%;--sy:${y*20}%" ${label?`role="img" aria-label="${label}"`:'aria-hidden="true"'}></span>`;}
function scenery(biome='archive',cls=''){let b=BIOMES[biome]||BIOMES.archive;return `<span class="pixel-backdrop ${cls}" style="--bx:${b.index*50}%" aria-hidden="true"></span>`;}
function enemyPose(r,intent,burst=null){
 if(!r.monsterTactics||r.screen!=='combat')return '';
 const c=r.combat,action=turnPattern(c);
 if(c.key==='echoCat'&&action.warding==='first'){
  if(!c.tactics?.strikes)return 'phantom';
  if(burst?.phantomBroke)return 'phantom-fading';
 }
 if(c.key==='pressureSap'){
  if(action.opening)return 'shell-open';
  if(!intent?.burnKills)return action.attack?'pressure-high':'pressure-rising';
 }
 if(c.key==='fracturedMeridian'&&!intent?.burnKills){
  if(action.brace)return intent?.checked?'meridian-disrupted':'meridian-closing';
  if(action.opening)return 'meridian-exposed';
 }
 if(c.key==='echoReactor'&&!intent?.burnKills){
  if(action.interrupt)return intent?.checked?'reactor-disrupted':'reactor-charging';
  if(action.opening)return 'reactor-exposed';
  if(action.stabilize!==undefined)return intent?.checked?'reactor-calm':'reactor-release';
 }
 if(c.key==='boss'&&!intent?.burnKills){
  if(action.label==='봉인 재구축')return 'central-rebuild';
  if(action.stabilize!==undefined)return intent?.checked?'central-calm':'central-resonance';
 }
 if(c.key==='golem'&&action.tell)return 'plates-apart';
 if(c.key==='disposalWrit'&&action.scorchDraw&&!intent?.burnKills){
  if(intent?.checked)return intent.scorchDraw?'embers-low':'embers-faint';
  return 'embers';
 }
 return '';
}

function poseArt(enemy,pose){
 if(pose.startsWith('phantom'))return `<span class="enemy-pose-art" aria-hidden="true">${monsterSprite(enemy,'actor-sprite phantom-copy')}</span>`;
 if(pose)return '<span class="enemy-pose-art" aria-hidden="true"><i></i><i></i><i></i></span>';
 return '';
}

function battleStage(r,burst=null,intent=null){let c=r.combat,b=BIOMES[r.biome]||BIOMES.archive,enemy=c.enemy,pose=enemyPose(r,intent,burst),rareBoss=c.type==='elite'&&enemy.rank==='midboss';return `<section class="battle-stage ${rareBoss||['boss','midboss'].includes(c.type)?'boss-stage':''} ${burst?'fx-'+burst.kind:''} terrain-${r.biome}" style="--bx:${b.index*50}%" aria-label="${b.name} 도트 전투 화면"><div class="stage-vignette"></div><div class="stage-caption"><span>${b.name}</span><b>${rareBoss?'특수 보스':['boss','midboss'].includes(c.type)?'BOSS ENCOUNTER':c.type==='elite'?'ELITE ENCOUNTER':'FIELD OBSERVATION'}</b></div><div class="actor player-actor"><span class="hero-sprite actor-sprite" style="background-position:${(HEROES[r.heroId]?.slot||0)%2*100}% ${Math.floor((HEROES[r.heroId]?.slot||0)/2)*100}%" role="img" aria-label="${HEROES[r.heroId]?.name||'연구원'}"></span><span class="actor-shadow"></span><span class="actor-label">${HEROES[r.heroId]?.name||'현장 연구 마법사'}<b>HP ${r.player.hp} / ${r.player.maxHp} · 방어 ${r.player.block}</b></span>${burst?.block?`<span class="floating-number guard">방어 +${burst.block}</span>`:''}${burst?.heal?`<span class="floating-number healing">HP +${burst.heal}</span>`:''}${burst?.hurt?`<span class="floating-number hurt">−${burst.hurt}</span>`:''}</div><div class="spell-trail"></div><div class="actor enemy-actor" data-pose="${pose}">${monsterSprite(enemy,'actor-sprite')}${poseArt(enemy,pose)}<span class="actor-shadow"></span><span class="actor-label">${enemy.name}<b>HP ${enemy.hp} / ${enemy.maxHp} · 방어 ${enemy.block}</b></span>${burst?.burn||burst?.weak?`<span class="floating-status">${burst.burn?'♨ 화상 +'+burst.burn:''}${burst.weak?' ❄ 약화 +'+burst.weak:''}</span>`:''}${burst?.damage?`<span class="floating-number">−${burst.damage}</span>`:''}</div><div class="stage-footer"><span>${enemy.rank==='boss'&&!r.monsterTactics?'⚠ 보스는 HP 절반 이하에서 과부하':''}</span><span>클릭으로 주문과 주사위 배분</span></div></section>`;}
function spellArt(card){let cls={충격:'arcane',방호:'ward',조율:'tuning',원소:card.burn?'flame':'frost',금제:'forbidden'}[card.type];return `<span class="spell-art art-${cls}" aria-hidden="true"><i></i><i></i><i></i><b>${card.icon}</b></span>`;}
function routeArt(biome,type='battle'){let b=BIOMES[biome];return `<span class="route-art">${scenery(biome)}${sprite(type==='boss'?ENEMIES[b.boss].sprite:0,'route-character')}</span>`;}
function monsterGallery(codex={seen:[],slain:[]},profile=null){return `<h2>심층 관측 도감 · ${Object.keys(MONSTERS).length}종</h2><p>발견 ${codex.seen.length} / 처치 ${codex.slain.length} · 만나면 외형, 처치하면 관측 정보가 열립니다. 연습 전투는 기록하지 않습니다.</p><div class="monster-gallery">${Object.entries(MONSTERS).map(([id,e],index)=>{let seen=codex.seen.includes(id),slain=codex.slain.includes(id);const specimen=enemyFor({balance:'depth-v2',difficulty:'standard',monsterTactics:MONSTER_TACTICS},id);return `<article class="monster-entry ${seen?'discovered':'undiscovered'}" data-monster="${id}">${seen?monsterSprite(e,'codex-sprite'):'<span class="codex-unknown" aria-label="미발견 외형 잠김">?</span>'}<div><small>관측 기록 ${String(index+1).padStart(2,'0')} · ${slain?'처치 완료':seen?'발견 · 상세 잠김':'미발견'}</small><h3>${seen?e.name:'알 수 없는 존재'}</h3>${profile&&seen?`<p class="monster-story-short">${loreFor(profile,id).short}</p>${slain?`<details class="monster-story"><summary>이 존재의 이야기</summary><p>${loreFor(profile,id).detail}</p>${loreFor(profile,id).truth?`<p class="restored-truth">${loreFor(profile,id).truth}</p>`:id==='dragon'?'<p>더 깊은 진실은 탐사기록을 모아 복원하세요.</p>':''}</details>`:''}`:''}${slain?`<p>${e.rank==='boss'?'보스':e.rank==='midboss'?'중간보스':e.rank==='elite'?'정예':'일반'} · ${e.biomes.map(k=>BIOMES[k].name).join(' / ')}</p><p>기본 종 기록 · 실제 개체는 난이도·심층 마력에 따라 강화됩니다.</p><p>${ELEMENTS[specimen.element].name} · 약점 ${specimen.weakness.map(k=>ELEMENTS[k].name).join('/')||'없음'} ×1.30 · 강점 ${specimen.resistance.map(k=>ELEMENTS[k].name).join('/')||'없음'} ×0.75</p><p>기준 HP ${specimen.maxHp} (정식 연구·입구·안정 마력)<br>${specimen.tacticsTrait??e.trait}</p><p><b>${specimen.ability.name}</b>: ${abilityText(specimen)}</p><ol>${specimen.pattern.map(p=>`<li>${p.label}: ${[p.attack?'공격 '+rangeText(effectRange(p.attack))+(p.hits?' ×'+p.hits:'' ):'',p.block?'방어 +'+rangeText(effectRange(p.block)):'',p.heal?'회복 '+rangeText(effectRange(p.heal)):'',p.weak?'약화 '+p.weak+'턴':'',p.burn?'화상 +'+rangeText(effectRange(p.burn)):'',p.unstable?'불안정 +'+p.unstable:'',p.interrupt?'직접 HP 피해 '+p.interrupt+'에 저지':'',p.brace?'방어 '+p.brace+'에 저지':'',p.stabilize!==undefined?'불안정 '+p.stabilize+' 이하에 저지':'',p.opening?'직접 피해 +'+p.opening+' 받음':'',p.strikes?'직접 타격 '+p.strikes+'회로 저지':'',actionTacticsText(p)].filter(Boolean).join(' · ')}</li>`).join('')}</ol>`:`<p>${seen?'처치하면 능력과 행동 기록을 확인할 수 있습니다.':'탐험 중 직접 만나 외형을 관측하세요.'}</p>`}</div></article>`;}).join('')}</div>`;}

function monsterSprite(enemy,cls=''){
 if(Number.isInteger(enemy.variantArt))return `<span class="bestiary-sprite expansion-sprite ${cls}" style="background-position:${enemy.variantArt%4*100/3}% ${Math.floor(enemy.variantArt/4)*50}%" role="img" aria-label="${enemy.name} 도트 몬스터"></span>`;
 return Number.isInteger(enemy.art)?`<span class="bestiary-sprite ${cls}" style="background-position:${enemy.art%5*25}% ${Math.floor(enemy.art/5)*50}%" role="img" aria-label="${enemy.name} 도트 몬스터"></span>`:Number.isInteger(enemy.atlas)?`<span class="midboss-sprite ${cls}" style="background-position:${enemy.atlas*50}% 50%" role="img" aria-label="${enemy.name} 도트 몬스터"></span>`:sprite(enemy.sprite,cls,enemy.name+' 도트 몬스터');}

return {sprite,scenery,enemyPose,battleStage,spellArt,routeArt,monsterGallery,monsterSprite};
})();
