const __module1=(()=>{
const MONSTER_TACTICS = 'monster-tactics-v1';

// Each row gives the turn (zero-based) on which the enemy's signature is most visible.
const oldTactics = {
 orb: [2, '관측 구체가 방어막을 모으는 동안 외피가 열립니다.', {opening: 2}],
 doll: [1, '방어 인형의 관절을 누적 타격하면 외피 잠금을 방해할 수 있습니다.', {interrupt: 5, checked: {label: '관절 잠금 실패', block: 2}}],
 rift: [0, '불협화음 전에 불안정을 1 이하로 낮추면 추가 불안정을 피합니다.', {stabilize: 1, checked: {label: '갈라진 파동', attack: 5, calm: true}}],
 golem: [0, '무거운 석갑 덕분에 체력이 높습니다. 공격과 방벽을 번갈아 상대하세요.', {}, 1.10],
 collector: [0, '기록 침식을 방어로 받아내면 흡수 기회와 약화를 함께 줄입니다.', {brace: 6, checked: {label: '수집 바늘 빗나감', attack: 4}}],
 grimoire: [1, '잉크 흡수에 들어가기 전에 피해를 주면 회복을 줄입니다.', {interrupt: 6, checked: {label: '잉크병 엎어짐', pauseRegen: true, heal: 2}}],
 candle: [0, '촛농이 흩어지는 턴의 첫 타격은 피해가 줄어듭니다.', {warding: 'first'}],
 ink: [1, '검은 도막을 펼칠 때 직전 타격과 같은 속성의 연속 공격 피해를 줄입니다.', {warding: 'echo'}],
 owl: [0, '깃털을 뽑아 연달아 던지는 동안 몸통이 드러납니다.', {opening: 2}],
 monk: [0, '종을 울리기 전에 직접 피해를 넣으면 종소리와 장벽이 함께 약해집니다.', {interrupt: 7, checked: {label: '흐트러진 종소리', block: 3}}],
 shelf: [2, '서가가 앞으로 쏠릴 때 방어를 쌓으면 무거운 낙하를 흘려보냅니다.', {brace: 7, checked: {label: '옆으로 기운 서가', attack: 5}}],
 beetle: [0, '톱니 공격 준비 중 첫 타격 피해가 절반으로 줄어듭니다. 직접 HP 피해에는 반격하므로 한 방이 유리합니다.', {warding: 'first'}],
 flask: [2, '유리 몸체가 터지기 직전 금이 가서 일격에 더 큰 피해를 받습니다.', {opening: 3}],
 lantern: [2, '집속 광선 전에 방어를 갖추면 반사판이 깨지며 빛이 흩어집니다.', {brace: 7, checked: {label: '산란된 광선', attack: 5}}],
 spider: [2, '거미줄을 뻗는 동안 후속 타격의 피해를 줄입니다. 강한 주문부터 사용하는 편이 유리합니다.', {warding: 'repeat'}],
 salamander: [2, '화로에서 쉬는 동안 묻은 화상을 2만큼 털어냅니다. 쉬기 전 직접 공격할 타이밍을 보세요.', {purge: 2}],
 gauntlet: [1, '쇠주먹을 쥐고 있을 때 한 개 이하의 주사위를 쓴 공격을 흘립니다.', {warding: 'small'}],
 scorpion: [2, '투명 껍질을 접는 동안 반사 침을 숨깁니다. 이 턴의 직접 타격에는 반사하지 않습니다.', {quietThorns: true}],
 ore: [1, '수정이 솟는 동안 같은 속성의 연속 타격 피해를 줄입니다.', {warding: 'echo'}],
 mushroom: [2, '균사망 재생을 집중 공격으로 끊으면 회복이 줄고 포자막이 사라집니다.', {interrupt: 5, checked: {label: '균사망 끊김', pauseRegen: true, heal: 2}}],
 serpent: [1, '덩굴을 감을 때 첫 공격 뒤 몸을 조여 후속 타격 피해를 줄입니다.', {warding: 'repeat'}],
 moth: [0, '인분이 흩어지는 턴에 주사위를 관측해 두면 나방의 위치가 드러납니다.', {warding: 'observed'}],
 stag: [2, '뿔을 들고 돌진할 때 방어를 쌓으면 사슴이 몸을 낮추고 지나갑니다.', {brace: 8, checked: {label: '낮게 지나치는 뿔', attack: 6}}],
 pitcher: [0, '입을 벌리는 턴에 방어를 올리면 잎턱의 틈이 드러납니다. 생명 흡수를 막으면서 반격할 기회입니다.', {warding: 'cover'}],
 lily: [1, '얼음 봉오리에 첫 타격을 흘려보내고 꽃잎이 갈라집니다.', {warding: 'first'}],
 seed: [2, '발아 수복을 시도하며 화상을 2만큼 털어냅니다. 회복할 틈을 주지 않는 편이 유리합니다.', {purge: 2}],
 sentinel: [2, '봉인 집행 전에 직접 피해를 주면 집행 팔의 정렬을 끊습니다.', {interrupt: 9, checked: {label: '집행 팔 틀어짐', attack: 8}}],
 librarian: [1, '금서를 정리할 때 한 개 이하의 주사위를 쓴 공격을 서가로 흘립니다.', {warding: 'small'}],
 minotaur: [2, '용광로 분출 전에 방어를 쌓으면 몸 쪽으로 쏟아지는 잔불을 막습니다.', {brace: 10, checked: {label: '덮개 닫힌 분출', attack: 8}}],
 mantis: [1, '굴절 장막을 접는 턴에는 반사하지 않습니다. 작은 공격을 여러 번 쓰기 좋은 타이밍입니다.', {quietThorns: true}],
 queen: [0, '꽃잎 갑주를 닫기 전에 직접 피해를 넣으면 방어와 회복이 약해집니다.', {interrupt: 8, checked: {label: '흩어진 꽃잎', block: 4, heal: 2}}],
 tortoise: [1, '온실 껍질을 짊어진 묵직한 장기전입니다. 지진 직전 몸 아래가 드러납니다.', {opening: 2}, 1.10],
 boss: [3, '심층 공명을 낮은 불안정으로 맞이하면 공명의 추가 반동을 피합니다.', {stabilize: 1, checked: {label: '누그러진 심층 공명', attack: 12, calm: true}}],
 dragon: [2, '기록룡이 봉인지를 겹치는 동안 같은 속성의 연속 공격 피해를 줄입니다. 다른 속성이나 화상을 섞으세요.', {warding: 'echo'}],
 bloom: ['심층 만개', '심층 만개 전에 방어를 쌓으면 만개의 힘을 줄이고 약화를 막습니다.', {brace: 12, checked: {label: '흩어진 꽃가루', attack: 11}}],
 gatekeeper: [1, '별자리 낙하 전 관측한 주사위가 있으면 석문의 회전축이 드러납니다.', {warding: 'observed'}],
 furnaceheart: [1, '철제 격벽에 화상을 오래 붙여 두기 어렵습니다. 격벽이 닫히면 화상 2를 털어냅니다.', {purge: 2}],
 rootchoir: [1, '삼중 화음 전에 직접 피해를 주면 합창이 끊겨 큰 회복을 막습니다.', {interrupt: 9, checked: {label: '어긋난 뿌리 합창', block: 4, heal: 2}}],
 paperkite: [0, '접힌 종이날개가 후속 타격을 줄입니다. 날개를 펼치는 다음 턴을 노릴 수 있습니다.', {warding: 'repeat'}],
 slagcrawler: [0, '집게를 두드리는 동안 방어를 갖추면 집게 아래로 공격을 찔러 넣을 수 있습니다. 용재 분출은 피해로 저지됩니다.', {warding: 'cover'}],
 sluicegrazer: [0, '빠른 물살에서 첫 공격의 위력이 줄어듭니다. 역류 준비는 방어를 세워 저지할 수 있습니다.', {warding: 'first'}],
 seedlantern: [0, '발아광을 모으면서 화상을 2만큼 제거합니다. 껍질을 여는 턴이 공격 기회입니다.', {purge: 2}],
 prismmidge: [0, '빛을 굴절하는 동안 같은 속성의 연속 타격을 줄입니다. 다음 난반사는 피해로 줄일 수 있습니다.', {warding: 'echo'}],
 sealant: [2, '쐐기를 굳힐 때 한 개 이하의 주사위를 쓴 공격이 미끄러집니다. 이음매가 열린 턴이 공격 기회입니다.', {warding: 'small'}],
 indexbinder: [0, '철사를 당기는 동안 첫 타격이 약해집니다. 낙장 판결은 피해로 줄일 수 있습니다.', {warding: 'first'}],
 slagwarden: [2, '걸쇠를 내릴 때 기본 방어를 갖추면 지렛대 밑으로 공격이 더 깊이 들어갑니다.', {warding: 'cover'}],
 undertow: [0, '덫을 살피는 동안 관측 주사위를 예약하면 투망을 피해 약점을 노릴 수 있습니다.', {warding: 'observed'}],
 shellbreaker: [0, '예비 구동 중 후속 타격의 피해를 줄입니다. 충돌을 막은 뒤 차폐가 다시 열립니다.', {warding: 'repeat'}],
 pendulum: [0, '진자를 관측하면 훑는 궤도의 빈틈을 볼 수 있습니다. 낙하는 직접 피해로 저지합니다.', {warding: 'observed'}],
 waterorgan: [0, '물길을 맞출 때 한 개 이하의 주사위를 쓴 공격은 수압막에 약해집니다. 대취수에는 방어가 통합니다.', {warding: 'small'}],
 seamkeeper: [0, '강철 실을 당길 때 같은 속성의 연속 피해를 줄입니다. 봉합이 시작되면 직접 피해로 저지합니다.', {warding: 'echo'}],
 echoReactor: [0, '반향 흡입 때 주사위를 관측하면 노심의 틈이 드러납니다. 반향 붕괴와 방출에는 각기 다른 저지법이 있습니다.', {warding: 'observed'}],
 fracturedMeridian: [0, '축이 흔들릴 때 후속 타격 위력이 내려갑니다. 자오환이 닫힌 뒤에는 축을 노리세요.', {warding: 'repeat'}]
};

const creature = (art, name, rank, biomes, hp, level, element, ability, trait, pattern, hpMultiplier = 1) => ({
 variantArt: art, name, rank, biomes, hp, trait, pattern, hpMultiplier,
 rule: {level, element, weak: [], resist: [], period: 1, ...ability}
});
const plain = {kind: 'plain', name: '행동 패턴', power: 0};

const EXPANSION_MONSTERS = {
 echoCat: creature(0, '잔향 고양이', 'normal', ['archive','echo'], 23, 1, 'shadow', plain,
  '서가를 도는 고양이 모양의 투영. 환영을 펼친 턴에 처음 받는 직접 타격 피해만 절반으로 줄입니다.', [
   {label:'겹친 발자국', warding:'first'}, {label:'기습 할퀴기', attack:7}, {label:'선반 밑 질주', attack:5}]),
 pressureSap: creature(1, '압력 수액체', 'normal', ['garden','canal'], 31, 4, 'wood', plain,
  '배수구의 수액에 마력이 스며들었습니다. 부풀고 다음 턴에 분출한 뒤, 벌어진 껍질에 타격이 잘 들어갑니다.', [
   {label:'수액 부풀리기 · 다음 턴 분출'}, {label:'수액 분출', attack:12},
   {label:'갈라진 수액 껍질', opening:3, attack:3}]),
 ballastGolem: creature(2, '평형추 골렘', 'normal', ['forge','containment'], 33, 2, 'earth', plain,
  '공방의 무거운 평형추가 걸어 다닙니다. 체력이 높고, 같은 무게추 공격을 반복합니다.', [
   {label:'무게추 내리치기', attack:6}], 1.20),
 rehearsalQuill: creature(3, '연습용 필기깃', 'normal', ['archive','echo'], 24, 1, 'light', plain,
  '주문의 필체를 베끼는 교육 도구입니다. 따라 쓰는 턴에 같은 속성을 연달아 쓰면 후속 피해가 줄어듭니다.', [
   {label:'필체 베끼기', attack:4, warding:'echo'}, {label:'깃촉 휘젓기', attack:6}]),
 ventMite: creature(4, '배기구 눌음벌레', 'normal', ['forge','shards'], 27, 2, 'fire', plain,
  '배기구를 막고 있는 그을음색 벌레. 그을음 분사 전에 직접 피해를 주면 분사를 끊을 수 있습니다.', [
   {label:'그을음 분사', attack:6,burn:2,interrupt:5,checked:{label:'막힌 그을음 분사',attack:4}},
   {label:'배기구 숨기',block:4}, {label:'배기구 물기',attack:5}]),
 capillaryLeech: creature(5, '모세관 거머리', 'normal', ['garden','canal'], 25, 2, 'ice', {kind:'leech',name:'관 속 흡수',power:2},
  '수로의 유리관에 매달려 있습니다. 여러 번 가볍게 물고 HP 피해를 주면 회복합니다.', [
   {label:'얕은 흡착',attack:3,hits:2}, {label:'유리관 속으로',block:4}, {label:'깊은 흡착',attack:8}]),
 kilnHusk: creature(6, '식은 가마 껍질', 'normal', ['forge','shards'], 29, 3, 'metal', plain,
  '깨진 가마 덮개가 돌아다닙니다. 덮개를 닫은 턴에는 주사위를 한 개 이하 쓴 공격을 줄입니다.', [
   {label:'가마 덮개 닫기',warding:'small'}, {label:'가마 덮개 내려찍기',attack:9},
   {label:'재 털어내기',purge:2,attack:4}]),
 glassCrab: creature(7, '눈금 유리게', 'normal', ['shards','canal'], 30, 3, 'light', plain,
  '길을 비추던 수위 표식이 게 등에 붙어 있습니다. 관측 주사위를 준비하면 반짝이는 약점이 보입니다.', [
   {label:'수위 반사',warding:'observed',attack:5}, {label:'집게 연속 집기',attack:4,hits:2}, {label:'수위 숨기기',block:4}]),
 bellHarness: creature(8, '경보종 견인틀', 'elite', ['forge','containment'], 46, 5, 'metal', plain,
  '공방 경보를 전달하던 견인틀입니다. 종 울림에 맞춰 방어하면 충격과 불안정을 크게 줄입니다.', [
   {label:'경보 줄 당기기 · 다음 턴 울림',block:4},
   {label:'경보 일제 울림',attack:7,hits:2,unstable:2,brace:9,checked:{label:'갈라진 울림',attack:7}},
   {label:'느슨해진 종줄',opening:3,attack:5}]),
 vellumSwarm: creature(9, '장정지 떼', 'elite', ['archive','echo'], 38, 4, 'shadow', plain,
  '제본실에서 날아오른 종이 무리입니다. 모여들 때 타격을 세 번 이상 하면 떼가 흩어져 공격이 약해집니다.', [
   {label:'책등 떼몰이',attack:12,weak:1,strikes:3,checked:{label:'흩어진 장정지',attack:6}},
   {label:'공중 흩어지기',opening:2}, {label:'종이 모서리',attack:6}]),
 disposalWrit: creature(10, '폐기 명령서', 'midboss', ['archive','echo'], 51, 6, 'fire', plain,
  '서고의 보존 설비가 폐기를 잘못 명령했습니다. 예고 후 다음 손패의 새 카드 최대 2장을 전투 동안 소각합니다. 저장한 카드와 첫 새 카드는 지켜집니다.', [
   {label:'폐기 판독',attack:8},
   {label:'폐기 명령 · 다음 드로우 소각',attack:8,scorchDraw:2,interrupt:9,checked:{label:'폐기 명령 중단',attack:6}},
   {label:'빈 두루마리 드러남',opening:4}, {label:'말린 종이채찍',attack:9}]),
 drainWeir: creature(11, '쌍문 배수갑', 'midboss', ['canal','garden'], 60, 7, 'ice', plain,
  '수로의 두 갑문이 한 몸으로 움직입니다. 밸브를 열 때 같은 속성의 연속 피해를 줄이고, 큰 배수는 방어로 약화시킬 수 있습니다.', [
   {label:'쌍문 흡수',warding:'echo',attack:6}, {label:'쌍문 배수',attack:8,hits:2,brace:11,checked:{label:'절반 배수',attack:8}},
   {label:'밸브 축 노출',opening:4}, {label:'갑문 되감기',attack:8,block:4}])
};

function applyMonsterTactics(enemy, key) {
 const signature = oldTactics[key];
 if (!signature){
  if(enemy.hpMultiplier>1)enemy.hp=enemy.maxHp=Math.round(enemy.maxHp*enemy.hpMultiplier);
  return enemy;
 }
 const [turn, trait, adjustment, hpFactor] = signature;
 const action = typeof turn === 'number' ? enemy.pattern[turn] : enemy.pattern.find(a => a.label === turn);
 Object.assign(action, adjustment);
 if (hpFactor) enemy.hp = enemy.maxHp = Math.round(enemy.maxHp * hpFactor);
 enemy.tacticsTrait = trait;
 return enemy;
}

function tracksStrikes(enemy) {
 return enemy.pattern.some(action => action.warding || action.strikes);
}

function currentEnemyAction(combat){
 const pattern=combat.enemy.pattern;
 if(combat.key==='boss'&&combat.overloadTurn){
  if((combat.turn-combat.overloadTurn)%2===0)return {label:'폭주 · 중심축 노출',opening:3,calm:true,tell:'봉인이 깨져 중심축이 드러났습니다. 직접 피해 +3. 다음 턴 공명 방출.'};
  return {...pattern[3],label:'폭주 · 공명 방출',tell:'공명이 터집니다. 불안정을 낮추면 충격이 줄고, 다음 턴 중심축이 열립니다.'};
 }
 if(combat.key==='furnaceheart'&&combat.coreOpenedTurn){
  if((combat.turn-combat.coreOpenedTurn)%2===0)return {label:'노심 노출 · 다음 턴 분출',opening:3,calm:true,tell:'노심이 열려 직접 피해 +3. 다음 턴에는 불길이 분출합니다.'};
  return {...pattern[2],label:'열린 노심 분출'};
 }
 const index=(combat.turn-1)%pattern.length;
 const action=pattern[index];
 if(combat.enemy.gatheringBells){
  const extra=Math.min(2,Math.floor((combat.turn-1)/pattern.length));
  const hits=pattern[1].hits+extra;
  const next=Math.min(pattern[1].hits+2,hits+1);
  if(index===0)return {...action,tell:`종줄이 팽팽해집니다. 다음 턴 기본 ${hits}회 타격.`};
  if(index===1){
   const tell=next>hits?`전부 막아도 종 하나가 합류합니다. 다음 울림은 기본 ${next}회 타격.`:'모든 종이 합류했습니다. 다음 울림도 기본 4회 타격.';
   return {...action,hits,tell,bellJoined:next>hits,checked:{...action.checked,hits:1+extra,bellJoined:next>hits}};
  }
  return {...action,tell:`종줄이 느슨해졌습니다. 다음 울림은 기본 ${next}회 타격.`};
 }
 return action;
}

function strikeAdjustment(combat, element, diceUsed, block) {
 const {warding} = currentEnemyAction(combat);
 const {strikes, lastElement} = combat.tactics ?? {};
 const active = {
  first:!strikes, repeat:Boolean(strikes), echo:lastElement===element,
  small:diceUsed<=1, observed:Boolean(combat.observed), cover:block>=3
 };
 return active[warding]?warding:null;
}

function strikePower(combat, power, element, diceUsed, block) {
 const adjustment=strikeAdjustment(combat,element,diceUsed,block);
 if(adjustment==='first')return Math.ceil(power/2);
 const offsets={repeat:-2,echo:-3,small:-2,observed:2,cover:2};
 return Math.max(0,power+(offsets[adjustment]??0));
}

function actionTacticsText(action, combat = null) {
 const first = combat?.tactics?.strikes ? '첫 타격 방어 소진' : '첫 직접 타격 피해 절반';
 const ward = {
  first, repeat:'두 번째 직접 타격부터 피해 −2', echo:'같은 속성 연속 직접 타격 피해 −3',
  small:'주사위 1개 이하 공격 피해 −2', observed:'관측 주사위가 있으면 직접 피해 +2',
  cover:'현재 방어 3 이상이면 직접 피해 +2'
 }[action.warding];
 return [ward, action.purge && `행동 후 적 화상 최대 ${action.purge} 제거`,
  action.quietThorns && '이번 턴 직접 타격 반사 없음',
  action.scorchDraw && `다음 턴 첫 새 카드와 저장 카드 보호 · 나머지 최대 ${action.scorchDraw}장 이번 전투에서 소각`
 ].filter(Boolean).join(' · ');
}

const EXPANSION_ENCOUNTERS = {
 archive:{battle:['echoCat','rehearsalQuill'],elite:['vellumSwarm']},
 forge:{battle:['ballastGolem','ventMite','kilnHusk'],elite:['bellHarness']},
 garden:{battle:['pressureSap','capillaryLeech'],elite:[]},
 echo:{battle:['echoCat','rehearsalQuill'],elite:['vellumSwarm']},
 shards:{battle:['ventMite','kilnHusk','glassCrab'],elite:['bellHarness']},
 canal:{battle:['pressureSap','capillaryLeech','glassCrab'],elite:[]},
 containment:{battle:['ballastGolem'],elite:['bellHarness']}
};

const signatureTells = {
 orb:'빛을 한 점에 모으자 구체의 이음새가 벌어진다.',
 doll:'양팔을 거두고 외피를 맞물리려 한다. 관절은 아직 바깥에 나와 있다.',
 rift:'균열의 떨림이 주변의 흔들리는 마력을 따라 커진다.',
 golem:'돌몸을 천천히 끌고 온다. 몸 앞에는 서로 겹친 석판이 보인다.',
 collector:'채집 바늘이 곧게 뻗어 나온다. 바늘 끝이 닿을 곳을 가늠할 수 있다.',
 grimoire:'책등이 잉크를 빨아들이기 시작한다. 가느다란 잉크 줄기는 아직 드러나 있다.',
 candle:'촛불 앞에 얇은 촛농 막이 한 겹 솟는다.',
 ink:'검은 도막에 방금 쓴 주문의 빛깔이 오래 남는다.',
 owl:'깃털을 뽑느라 벌린 날개 아래로 몸통이 보인다.',
 monk:'종을 높이 들어 올린다. 종을 매단 끈이 팽팽히 당겨진다.',
 shelf:'묵직한 서가가 정면으로 기운다. 바닥에 길고 뚜렷한 그림자가 진다.',
 beetle:'청동 외피를 덮고 톱니를 돌린다. 그 위에 얇은 덮개가 한 겹 더 보인다.',
 flask:'병 안의 거품이 솟아오르고 유리 한복판에 금이 간다.',
 lantern:'흩어지던 광선이 좁아진다. 정면의 한 곳에 밝은 점이 맺힌다.',
 spider:'몸 둘레로 거미줄을 푼다. 느슨한 줄은 당겨지기 시작한다.',
 salamander:'불씨가 화로 쪽으로 끌려가자 등에 붙은 불꽃도 함께 흔들린다.',
 gauntlet:'쇠주먹을 꼭 쥔다. 가벼운 충격으로는 벌어질 틈이 보이지 않는다.',
 scorpion:'꼬리의 반짝이는 침을 투명한 껍질 안으로 접는다.',
 ore:'수정 표면에 마지막 타격의 빛깔이 되비친다.',
 mushroom:'몸 뒤로 흩어진 균사 가닥을 한곳에 모으려 한다.',
 serpent:'덩굴을 느슨하게 감는다. 건드리면 곧 조여들 것 같다.',
 moth:'흩어진 인분이 가라앉지 않는다. 같은 자리를 한동안 지켜보면 날갯짓이 어른거린다.',
 stag:'사슴이 발굽으로 바닥을 긁고 정면으로 뿔을 겨눈다.',
 pitcher:'잎턱을 열어 둔 채 들이민다. 맞부딪칠 때 안쪽이 드러날 듯하다.',
 lily:'한 겹의 얇은 얼음이 꽃잎을 덮는다.',
 seed:'씨앗 껍질이 갈라지자 걸려 있던 잔불도 함께 벗겨진다.',
 sentinel:'집행 팔을 올리고 맞춘다. 축은 아직 고정되지 않았다.',
 librarian:'사서가 책등 뒤로 몸을 숨긴다. 가벼운 충격은 두꺼운 서가가 받아낼 듯하다.',
 minotaur:'화로 뚜껑이 정면을 향해 들린다. 틈새에서 잔불이 샌다.',
 mantis:'사마귀가 빛을 되쏘던 낫을 안쪽으로 접는다.',
 queen:'꽃잎을 끌어모은다. 겹치기 전까지 꽃받침이 바깥에 드러나 있다.',
 tortoise:'거북이 지진을 일으키려 앞발을 들자 껍질 아래가 드러난다.',
 boss:'장치의 떨림이 주변의 흐트러진 마력에 맞춰 커진다.',
 dragon:'봉인지가 겹치고 그 위로 마지막 주문의 빛깔이 번진다.',
 bloom:'꽃잎이 한꺼번에 활짝 벌어지기 직전이다. 모든 꽃술이 이쪽을 향한다.',
 gatekeeper:'석문의 회전축이 별빛 뒤에 숨는다. 한 점을 오래 따라가면 축이 어른거린다.',
 furnaceheart:'격벽이 닫히며 표면을 훑는다. 밖에 묻은 불꽃이 밀려난다.',
 rootchoir:'뿌리 세 가닥이 서로 맞닿아 화음을 이루려 한다.',
 paperkite:'느슨한 종이날개가 접히기 시작한다. 건드릴수록 더 단단히 접힐 듯하다.',
 slagcrawler:'집게를 정면으로 두드린다. 집게를 받아내면 그 아래가 빈다.',
 sluicegrazer:'얇은 물막 한 겹을 두른 채 물살을 타고 흐른다.',
 seedlantern:'발아광이 번져 등불 표면의 잔불을 밀어낸다.',
 prismmidge:'유리 날개에 마지막 주문의 빛깔이 맺힌다.',
 sealant:'이음매에 쐐기를 박는다. 작게 흔들어서는 빠질 것 같지 않다.',
 indexbinder:'철사를 몸 앞에 한 겹 걸고 잡아당긴다.',
 slagwarden:'걸쇠가 정면으로 떨어진다. 걸쇠를 받아내면 지렛대 아래가 비어 보인다.',
 undertow:'덫의 위치가 물결 사이로 희미하게 비친다. 한 곳을 오래 보면 줄이 보인다.',
 shellbreaker:'차폐판이 충격을 받을수록 안쪽으로 맞물릴 듯하다.',
 pendulum:'진자가 어둠을 훑는다. 한 점을 오래 좇으면 궤도의 빈틈이 잡힐 듯하다.',
 waterorgan:'물줄기가 겹겹이 두꺼워져 가벼운 충격을 흘려보낼 듯하다.',
 seamkeeper:'강철 실에 마지막 공격의 빛깔이 남아 굳어 간다.',
 echoReactor:'반향이 돌아올 때 노심에 가는 틈이 보인다. 그 자리를 지켜볼 만하다.',
 fracturedMeridian:'흩어진 고리가 충격을 받으면 차례로 맞물릴 듯하다.',
 echoCat:'잔향 고양이의 앞을 본체와 똑같이 생긴 환영 하나가 가로막는다.',
 pressureSap:'압력 수액체가 둥글게 부푼다. 갈라진 껍질 사이로 수액이 밀려 나온다.',
 ballastGolem:'평형추 골렘이 무게추를 끌어올린다. 몸통의 돌덩이가 바닥을 누른다.',
 rehearsalQuill:'연습용 필기깃의 촉에 직전 주문의 빛깔이 남는다.',
 ventMite:'배기구 눌음벌레가 검은 숨을 모은다. 배기구 앞의 몸이 아직 드러나 있다.',
 capillaryLeech:'모세관 거머리의 투명한 관이 비어 있다. 몸을 붙일 곳을 더듬는다.',
 kilnHusk:'식은 가마 껍질이 두꺼운 덮개를 닫는다. 가벼운 충격에는 꿈쩍도 하지 않을 듯하다.',
 glassCrab:'눈금 유리게의 등 위에서 눈금이 어른거린다. 같은 눈금을 오래 따라가 보면 한 곳이 유난히 밝다.',
 bellHarness:'견인틀이 종을 정면으로 기울인다. 경보줄이 떨리기 시작한다.',
 vellumSwarm:'장정지 조각이 한곳에 모여든다. 여러 군데서 건드리면 다시 흩어질 듯하다.',
 disposalWrit:'폐기 명령서의 불꽃이 아직 펼치지 않은 공식 쪽으로 번지기 시작한다.',
 drainWeir:'두 갑문 사이로 직전 주문의 빛깔이 물결처럼 맴돈다.'
};

const reactions = {
 first:'겹쳐 있던 겉막이 타격을 받아내고 사라졌다.',
 repeat:'뒤이은 타격에 적의 외피가 더 단단히 맞물렸다.',
 echo:'같은 빛깔을 띤 연속 타격이 표면 위로 번져 흩어졌다.',
 small:'가벼운 타격이 두꺼운 표면을 타고 미끄러졌다.',
 observed:'지켜보던 자리에 틈이 드러나 타격이 깊이 들어갔다.',
 cover:'방어 자세를 잡자 적의 빈틈이 드러났다. 타격이 깊이 들어갔다.'
};

function enemyTell(combat,intent=null){
 const enemy=combat.enemy;
 const action=currentEnemyAction(combat);
 const key=combat.key;
 if(action.tell)return action.tell;
 if(key==='fracturedMeridian'){
  if(action.brace)return intent?.checked
   ?'먼저 닫히던 고리가 비틀렸다. 뒤따르던 고리는 닫히지 못한다.'
   :'고리 두 겹이 정면으로 차례로 닫히려 한다. 방어 자세를 단단히 잡을 때다.';
  if(action.opening)return '고리가 양옆으로 밀려난다. 가려져 있던 가운데 축이 그대로 보인다.';
  if(action.warding==='repeat')return '흩어진 고리가 진동한다. 서로 맞물리려는 고리 두 겹이 보인다.';
 }
 if(key==='boss'){
  if(action.label==='봉인 재구축')return '광선이 멎는다. 장치가 흩어진 봉인판을 다시 끌어모은다.';
  if(action.stabilize!==undefined){
   if(intent?.countered)return '잉여 마력이 배기구로 빠져나간다. 정면의 광선은 아직 남아 있다.';
   if(intent?.checked)return '마력의 떨림은 잦아들었다. 정면의 광선은 아직 남아 있다.';
   return '흔들리는 마력에 맞춰 장치의 진동이 커진다. 마력을 가라앉히고 남는 광선에는 방어를 준비할 때다.';
  }
 }
 if(key==='echoReactor'){
  if(action.interrupt)return intent?.checked
   ?'노심으로 이어지던 빛줄기가 끊겼다. 두 번째 파동이 일어나지 않는다.'
   :'빛줄기들이 노심으로 모여든다. 파동이 쌓이기 전에 밖으로 드러난 연결부를 칠 수 있다.';
  if(action.opening)return '마력이 거꾸로 쏟아져 나온다. 보호막 뒤에 있던 노심이 드러난다.';
  if(action.stabilize!==undefined){
   if(intent?.countered)return '방출될 잔향이 배기구 쪽으로 빠져나간다. 반응로의 떨림이 잦아든다.';
   if(intent?.checked)return '반응로의 떨림이 잦아들었다. 가느다란 잔향만 주위를 맴돈다.';
   return '반응로의 잔향이 내 마력의 흔들림에 맞춰 커진다. 마력을 진정시키면 번지는 파동을 줄일 수 있을 듯하다.';
  }
 }
 if(key==='pressureSap')return [
  '압력 수액체가 둥글게 부푼다. 안쪽에서 껍질을 밀어내는 소리가 난다.',
  signatureTells.pressureSap,
  '분출이 끝난 자리에 벌어진 껍질 사이로 내부가 그대로 보인다.'
 ][(combat.turn-1)%3];
 if(action.scorchDraw)return signatureTells.disposalWrit;
 if(action.label==='쌍문 배수')return '두 갑문이 정면을 향해 벌어지고 묵직한 물소리가 들려온다.';
 const signature=oldTactics[key]?.[0];
 if(signature===((combat.turn-1)%enemy.pattern.length)||signature===action.label)return signatureTells[key];
 if(EXPANSION_MONSTERS[key]&&(action.warding||action.brace||action.interrupt||action.strikes||key==='ballastGolem'||key==='capillaryLeech'&&action.attack))return signatureTells[key];
 if(action.interrupt)return '적이 힘을 모으는 동안 움직이는 부분이 바깥에 드러나 있다.';
 if(action.brace)return '적이 힘을 실어 정면 한 곳을 겨눈다.';
 if(action.stabilize!==undefined)return '적의 진동이 주변의 흐트러진 마력과 함께 커진다.';
 if(action.opening)return '움직임이 커지자 평소 가려져 있던 안쪽이 보인다.';
 if(action.purge)return '몸을 털어내려는 움직임에 붙어 있던 불꽃이 흔들린다.';
 return '';
}

function strikeReaction(combat,power,element,dice,block){
 const action=currentEnemyAction(combat);
 const kind=strikeAdjustment(combat,element,dice,block);
 if(kind)return reactions[kind];
 if(power>0&&action.quietThorns)return '타격이 닿았지만 접힌 가시는 움직이지 않았다.';
 return '';
}

return {currentEnemyAction,MONSTER_TACTICS,EXPANSION_MONSTERS,applyMonsterTactics,tracksStrikes,strikePower,actionTacticsText,EXPANSION_ENCOUNTERS,enemyTell,strikeReaction};
})();
