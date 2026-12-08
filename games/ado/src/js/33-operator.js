const __module32=(()=>{
const {ALL_CARDS,CONDITIONS}=ADO_CARDS;
const RELICS=ADO_RELICS;
const {BIOMES,EVENTS}=__module0;
const {REWARD_POOL,cardPrice}=__module7;
const {MONSTERS,EXPEDITION_EVENTS,DESCENT_ROUTES,DESCENT_CAMPAIGN,campaignLength}=__module3;
const {EXPANSION_ENCOUNTERS,MONSTER_TACTICS,actionTacticsText}=__module1;
const {BESTIARY_LAYOUT,maneuver}=__module2;
const {REGIONS,REGIONAL_ENCOUNTERS,REGIONAL_NEW_ENCOUNTERS}=__module12;
const {STORY_RECORDS}=__module5;
const {RECORDS,UPGRADES,LORE}=__module4;
const {HERO_TRAITS}=__module6;
const {abilityText,CARD_ELEMENTS,ELEMENTS,HERO_AFFINITIES,VARIANTS,effectRange,rangeText}=__module8;
const {DEPTH_RULES,BLOOM_WINDOW,enemyFor}=__module11;
const {effectText,recoveryRange}=__module17;
const {FINAL_APPROACH,FINAL_KIT_PRICE,FINAL_FIELD_HEAL,TERRAIN_ROUTES,finalKit,regionalMap,terrainShopPreparations,GOLD_ELITE_RECOVERY,GOLD_ELITE_OPENING_BLOCK}=__module13;
const {HEROES,visitorStartingDeck}=__module19;
const {HELP}=__module23;
const {monsterSprite,spellArt}=__module21;
const {relicDescription,relicMedallion}=__module29;

const GROUPS={
 cards:'카드',monsters:'몬스터·보스',relics:'유물',items:'아이템·상점',
 heroes:'캐릭터',areas:'지역·경로',events:'사건',records:'기록',rules:'규칙'
};
const RANKS={normal:'일반',elite:'정예',midboss:'중간보스',boss:'최종보스'};
const DIFFICULTY_LABELS={surface:'이지',standard:'노말',deep:'하드',forbidden:'베리하드'};
const texts=(keys,labels)=>keys.map(key=>labels[key]?.name??key).join(', ')||'없음';
const option=(id,label)=>`<option value="${id}">${label}</option>`;
const normalize=value=>value.normalize('NFKC').toLocaleLowerCase('ko');

function row(id,name,meta,body,icon=''){
 return {id,name,meta,body,icon};
}

function actionText(a){
 const attacks=a.attack?`타격 ${rangeText(effectRange(a.attack))}${a.hits>1?` × ${a.hits}`:''}`:'';
 return [
  attacks,a.block&&`방어 +${rangeText(effectRange(a.block))}`,
  a.heal&&`회복 ${rangeText(effectRange(a.heal))}`,a.burn&&`화상 +${rangeText(effectRange(a.burn))}`,
  a.weak&&`약화 ${a.weak}턴`,a.unstable&&`불안정 +${a.unstable}`,
  a.opening&&`받는 직접 피해 +${a.opening}`,a.pauseRegen&&'재생 일시 정지',actionTacticsText(a)
 ].filter(Boolean).join(' · ')||'준비 행동';
}

function patternNotes(e,index){
 const a=e.pattern[index];
 const check=maneuver({enemy:e,turn:index+1,instability:0},0);
 if(!check)return '';
 const dice=a.scorchDraw?`임의 눈 ${check.dice}개로 소각 1장까지 감소`:`임의 눈 ${check.dice}개로도 저지 가능`;
 return `<p>${check.metric} ${check.target} ${check.atMost?'이하':'이상'}으로 저지 → <b>${a.checked.label}</b> · ${actionText(a.checked)} · ${dice}</p>`;
}

function monsterRows(run,floor,variant){
 return Object.entries(MONSTERS).map(([id,specimen])=>{
  const e=enemyFor(run,id,floor,variant);
  const lore=LORE[id];
  const rank=RANKS[e.rank];
  return row(id,e.name,`${rank} · ${ELEMENTS[e.element].name} · HP ${e.maxHp}`,`
   <p>약점 ${texts(e.weakness,ELEMENTS)} · 저항 ${texts(e.resistance,ELEMENTS)} · 선호 지형 ${texts(e.biomes,BIOMES)}</p>
   <p>${e.tacticsTrait??e.trait}</p><p><b>${e.ability.name}</b> · ${abilityText(e)}</p>
   <p class="operator-muted">행동 수치는 플레이어 속성·약화·현재 방어·과부하 적용 전 기본 범위</p>
   <ol>${e.pattern.map((a,i)=>`<li><b>${a.label}</b> · ${actionText(a)}${patternNotes(e,i)}</li>`).join('')}</ol>
   ${lore?`<p>${lore.short}<br>${lore.detail}</p>`:''}`,monsterSprite(specimen,'operator-sprite'));
 });
}

function cardRows(run){
 return Object.entries(ALL_CARDS).map(([id,card])=>{
  const owner=card.hero?HEROES[card.hero].name:'공용';
  const condition=card.curse?'사용 불가':card.need===0?'주사위 0개':CONDITIONS[__module17.upgradedSpell(id,false,run).condition];
  const price=REWARD_POOL.includes(id)?`상점 기준 ${cardPrice(id)}전`:'저주 · 판매품 제외';
  return row(id,card.name,`${owner} · ${card.type} · ${condition}`,`
   <p><b>기본</b> · ${effectText(card,false,run)}</p>
   ${card.curse?'':`<p><b>강화</b> · ${effectText(card,true,run)}</p>`}
   <p>${ELEMENTS[CARD_ELEMENTS[id]??'neutral'].name} · ${price}</p>`,card.curse?'':spellArt(card));
 });
}

function itemRows(run){
 const kitRows=Object.entries(MONSTERS).filter(([,enemy])=>enemy.rank==='boss').flatMap(([id,enemy])=>{
  const kit=finalKit({finalShopKits:true,finalApproach:FINAL_APPROACH,graph:{rows:[[{enemy:id}]]}});
  return kit?[row(`kit-${id}`,kit.name,`22층 · ${FINAL_KIT_PRICE}전`,`<p>${kit.detail}<br>대상 ${enemy.name}</p>`)]:[];
 });
 const sample=regionalMap(42,run.difficulty,'district-v1',BESTIARY_LAYOUT,MONSTER_TACTICS);
 const terrainRun={regionalLayout:true,terrainSupply:true,terrainBriefing:true,graph:sample};
 const stock=sample.rows.flat().filter(n=>n.type==='shop').flatMap(n=>terrainShopPreparations(terrainRun,n.floor,n.id)
  .map(p=>row(`stock-${n.id}`,n.title,`본 탐험 ${n.floor-2}층 · 지역 대비품`,`<p>${TERRAIN_ROUTES[p.route].name} 대비 · ${p.text} · 예시 카드 ${ALL_CARDS[p.card].name}</p>`)));
 return [
  row('heal','응급 약품','일반 교역소 · 18전',`<p>현재 난이도에서 HP ${rangeText(recoveryRange(run,18))} 회복. 교역소마다 한 번 구매.</p>`),
  row('crystal','관측 결정','일반 교역소 · 120전','<p>탐험 중 한 번 교환. 귀환 후 연구를 올리는 데 쓰이는 재화.</p>'),
  row('remove','카드 유료 처분','일반 교역소 · 20전부터','<p>누적 처분마다 8전씩 증가. 교역소당 최대 2번, 덱은 최소 5장 유지.</p>'),
  row('field-kit','현장 응급 보급',`22층 · ${FINAL_KIT_PRICE}전`,`<p>즉시 HP 최대 ${FINAL_FIELD_HEAL} 회복. 보스 대비품과 하나를 골라 구매.</p>`),
  row('elite-supply','금제 정예 보급','23층 지정 정예 보상',`<p>승리 즉시 HP 최대 ${GOLD_ELITE_RECOVERY} 회복. 24층 전투 시작 방어 +${GOLD_ELITE_OPENING_BLOCK}.</p>`),
  ...kitRows,...stock,
  ...Object.entries(UPGRADES).map(([id,u])=>row(id,u.name,'귀환 후 영구 연구',`<p>${u.text}<br>단계별 가격 ${u.prices.join(' / ')} 관측 결정</p>`))
 ];
}

function areaRows(difficulty){
 const sample=regionalMap(42,difficulty,'district-v1',BESTIARY_LAYOUT,MONSTER_TACTICS);
 const rooms=sample.rows.flat();
 return [
  ...REGIONS.flatMap((group,i)=>group.map(region=>{
   const gate=rooms.find(n=>n.region===region.id&&['midboss','boss'].includes(n.type));
   return row(region.id,region.name,`본 탐험 ${i*6+1}~${i*6+6}층`,`
    <p>${region.preview}</p><p>${region.places.join(' → ')}</p>
    <p>관문 예시 · ${MONSTERS[gate.enemy].name} (시드 42)</p>
    <p>대표 카드 보상 · ${texts(region.rewards,ALL_CARDS)}</p>
    <p>지역 사건 · ${texts(region.events,EXPEDITION_EVENTS)}</p>`);
  })),
  ...Object.entries(REGIONAL_ENCOUNTERS).map(([id,pool])=>{
   const additions=REGIONAL_NEW_ENCOUNTERS[id];
   return row(`pool-${id}`,BIOMES[id].name,'무작위 조우 후보',`
    <p>일반 · ${texts([...pool.battle,...additions.battle,...EXPANSION_ENCOUNTERS[id].battle],MONSTERS)}</p>
    <p>정예 · ${texts([...pool.elite,...additions.elite,...EXPANSION_ENCOUNTERS[id].elite],MONSTERS)}</p>`);
  }),
  ...Object.entries(TERRAIN_ROUTES).map(([id,t])=>{
   const room=rooms.find(n=>n.id===id);
   return row(id,t.name,room?`본 탐험 ${room.floor-2}층`:'이전 지도 전용',`
    <p>시드 42 조우 · ${MONSTERS[room?.enemy??t.enemy].name}</p>
    <p>대표 카드 보상 · ${texts(t.rewards,ALL_CARDS)}</p>`);
  }),
  ...DESCENT_ROUTES.map(t=>row(t.id,t.name,'본 탐험 20층 · 심층·금제',`<p>${t.option}${rooms.find(n=>n.id===t.id)?' · 시드 42 '+MONSTERS[rooms.find(n=>n.id===t.id).enemy].name:''}</p>`)),
  row('core','폭발 중심부','본 탐험 24층 · 심층·금제',`<p>이 난이도의 본 탐험은 ${campaignLength(difficulty)}층까지 진행.</p>`)
 ];
}

function eventRows(){
 const effects=o=>[
  o.cost&&`HP ${o.cost} 지불`,o.heal&&`기본 회복 ${o.heal}`,o.risk&&`위험 ${o.risk>0?'+':''}${o.risk}`,
  o.card&&`카드 ${ALL_CARDS[o.card].name}`,o.relic&&`유물 ${RELICS[o.relic].name}`
 ].filter(Boolean).join(' · ');
 return [EXPEDITION_EVENTS,EVENTS].flatMap((events,group)=>events.map((e,i)=>row(`event-${group}-${i}`,e.name,
  group?'이전 탐험 사건':'현행 탐험 사건',`<p>${e.text}</p><ul>${e.options.map(o=>`<li>${o.label}${effects(o)?` · ${effects(o)}`:''}</li>`).join('')}</ul>`)));
}

function catalog(category,run,floor,variant){
 switch(category){
  case 'cards':return cardRows(run);
  case 'monsters':return monsterRows(run,floor,variant);
  case 'relics':return Object.entries(RELICS).map(([id,r])=>row(id,r.name,'탐험 중 장비',`<p>${relicDescription(id,run)}</p>`,relicMedallion(id)));
  case 'items':return itemRows(run);
  case 'areas':return areaRows(run.difficulty);
  case 'events':return eventRows();
  case 'records':return [...RECORDS,...STORY_RECORDS].map(r=>row(r.id,r.title,'기록 열람 · 스포일러',`<p><b>획득</b> · ${r.hint}</p><p>${r.text}</p>`));
  case 'rules':return HELP.map(([title,detail],i)=>row(`rule-${i}`,title,'게임 규칙',`<p>${detail}</p>`));
  case 'heroes':return Object.entries(HEROES).map(([id,h])=>{
   const trait=HERO_TRAITS[id],a=HERO_AFFINITIES[id];
   return row(id,h.name,h.title,`<p>${h.text}</p><p><b>${trait.name}</b> · ${trait.text}</p>
    <p>속성 ${ELEMENTS[a.element].name} · 약점 ${texts(a.weakness,ELEMENTS)} · 저항 ${texts(a.resistance,ELEMENTS)}</p>
    <p>시작 덱 · ${texts(visitorStartingDeck(id),ALL_CARDS)}</p>`);
  });
  default:return [];
 }
}

function mountOperator(){
 const app=document.querySelector('#app');
 const dialog=document.createElement('dialog');
 dialog.className='operator-view';
 dialog.setAttribute('aria-labelledby','operator-title');
 dialog.innerHTML=`
  <div class="operator-heading">
   <div><span class="operator-warning">운영자 전용 · 배포 금지</span><h2 id="operator-title">전체 정보 보기</h2></div>
   <button type="button" id="operator-close">닫기</button>
  </div>
  <nav class="operator-tabs" aria-label="정보 분류">${Object.entries(GROUPS).map(([id,name])=>`<button type="button" data-category="${id}" aria-pressed="false">${name}</button>`).join('')}</nav>
  <div class="operator-filters">
   <label>검색<input id="operator-query" type="search" placeholder="이름 · 효과 · 내부 ID"></label>
   <label>난이도<select id="operator-difficulty">${Object.entries(DEPTH_RULES).map(([id,d])=>option(id,DIFFICULTY_LABELS[id]+' · '+d.name)).join('')}</select></label>
   <label class="operator-monster-filter">비교용 층<select id="operator-floor">${Array.from({length:24},(_,i)=>option(i+1,`${i+1}층`)).join('')}</select></label>
   <label class="operator-monster-filter">개체<select id="operator-variant">${Object.entries(VARIANTS).map(([id,v])=>option(id,v.name)).join('')}</select></label>
  </div>
  <p id="operator-count" aria-live="polite"></p>
  <div class="operator-results"></div>`;
 document.body.append(dialog);

 const query=dialog.querySelector('#operator-query');
 const difficulty=dialog.querySelector('#operator-difficulty');
 const floor=dialog.querySelector('#operator-floor');
 const variant=dialog.querySelector('#operator-variant');
 const results=dialog.querySelector('.operator-results');
 const count=dialog.querySelector('#operator-count');
 const tabs=[...dialog.querySelectorAll('[data-category]')];
 let category='monsters',items=[],opener;
 difficulty.value='standard';
 variant.value='regular';

 function filter(){
  const terms=normalize(query.value.trim()).split(/\s+/).filter(Boolean);
  const matches=items.filter(item=>terms.every(term=>item.search.includes(term)));
  count.textContent=`${GROUPS[category]} ${matches.length} / ${items.length}`;
  results.innerHTML=matches.map(item=>`
   <details data-operator-entry="${item.id}"><summary>${item.icon}<span><b>${item.name}</b><small>${item.meta}</small></span></summary>
   <div class="operator-details">${item.body}<small class="operator-muted">ID · ${item.id}</small></div></details>`).join('')||'<p>검색 결과가 없습니다.</p>';
  results.scrollTop=0;
 }

 function refresh(){
  const run={version:'0.23.3',difficulty:difficulty.value,rules:'range-v1',balance:'depth-v2',campaign:DESCENT_CAMPAIGN,bossRhythm:BLOOM_WINDOW,monsterTactics:MONSTER_TACTICS};
  items=catalog(category,run,Number(floor.value),variant.value).map(item=>({
   ...item,search:normalize([item.name,item.meta,item.id,item.body.replace(/<[^>]*>/g,' ')].join(' '))
  }));
  tabs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category===category)));
  dialog.querySelectorAll('.operator-monster-filter').forEach(label=>label.hidden=category!=='monsters');
  filter();
 }

 function close(){
  dialog.close();
  opener?.focus();
 }
 dialog.querySelector('#operator-close').addEventListener('click',close);
 dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
 dialog.addEventListener('keydown',event=>{event.stopPropagation();});
 query.addEventListener('input',filter);
 [difficulty,floor,variant].forEach(input=>input.addEventListener('change',refresh));
 tabs.forEach(tab=>tab.addEventListener('click',()=>{
  category=tab.dataset.category;
  query.value='';
  refresh();
 }));

 function addEntry(){
  const actions=app.querySelector('.landing .hero-actions');
  if(!actions||actions.querySelector('#operator-open'))return;
  const entry=document.createElement('button');
  entry.type='button';
  entry.id='operator-open';
  entry.textContent='전체 정보 보기 (운영자 전용 · 배포 금지)';
  entry.addEventListener('click',()=>{
   opener=entry;
   refresh();
   dialog.showModal();
   query.focus();
  });
  actions.append(entry);
 }
 new MutationObserver(addEntry).observe(app,{childList:true});
 addEntry();
}

mountOperator();

return {};
})();

})();
