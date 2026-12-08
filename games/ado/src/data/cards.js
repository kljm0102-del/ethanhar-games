const ADO_CARDS=(()=>{
const CARDS = {
 bolt:{name:'공명탄',type:'충격',icon:'✦',condition:'any',need:1,damage:6},
 shield:{name:'보호 인장',type:'방호',icon:'⬡',condition:'any',need:1,block:5},
 flame:{name:'화염 각인',type:'원소',icon:'♨',condition:'even',need:1,damage:8,burn:2},
 frost:{name:'냉기 고리',type:'원소',icon:'❄',condition:'high',need:1,damage:7,weak:2},
 correct:{name:'교정식',type:'조율',icon:'⌘',condition:'odd',need:1,draw:2,tune:1},
 burst:{name:'마력 방출',type:'충격',icon:'✹',condition:'sum',need:2,damage:17},
 wall:{name:'학술원의 방벽',type:'방호',icon:'⬢',condition:'different',need:2,block:14},
 stable:{name:'안정화 주문',type:'조율',icon:'◎',condition:'any',need:1,reduce:3,block:3},
 record:{name:'관측 기록',type:'조율',icon:'▤',condition:'any',need:1,draw:2,block:2},
 forbidden:{name:'금제 파동',type:'금제',icon:'☍',condition:'high',need:1,damage:14,instability:1},
 ember:{name:'잔불 문장',type:'원소',icon:'♨',condition:'odd',need:1,burn:5},
 mirror:{name:'거울 방벽',type:'방호',icon:'◇',condition:'even',need:1,block:9},
 needle:{name:'마력 바늘',type:'충격',icon:'⟐',condition:'low',need:1,damage:9},
 mend:{name:'회복 공식',type:'방호',icon:'✚',condition:'high',need:1,heal:5,exhaust:true},
 lens:{name:'초점 조정',type:'조율',icon:'⊙',condition:'high',need:1,tune:2,draw:2},
 fracture:{name:'균열의 맥동',type:'금제',icon:'☍',condition:'different',need:2,damage:24,instability:2},
 coldwall:{name:'서리 장막',type:'원소',icon:'❄',condition:'odd',need:1,block:5,weak:1},
 echo:{name:'이월 공명',type:'충격',icon:'⌁',condition:'any',need:1,damage:5,carryBonus:7},
 siphon:{name:'잔향 회수',type:'금제',icon:'◈',condition:'even',need:1,damage:7,reduce:2},
 precision:{name:'완전 관측',type:'충격',icon:'✧',condition:'six',need:1,damage:16}
};
const CONDITIONS={upper:'고눈 1개 (5·6)',lower:'저눈 1개 (1~4)',lowPair:'저눈 2개 (각각 1~4)',highPair:'고눈 2개 (각각 5·6)',any:'임의 1개',even:'짝수 1개 (2·4·6)',highEven:'눈 4 또는 6 · 1개',odd:'홀수 1개 (1·3·5)',high:'4 이상 1개',low:'3 이하 1개',sum:'합계 8 이상 · 2개',different:'서로 다른 눈 · 2개',six:'눈 6 · 1개'};
const STARTER=['bolt','bolt','bolt','shield','shield','shield','flame','frost','correct','forbidden'];
const ORIGINAL_NEW_CARDS={
 theorem:{name:'분광 정리',hero:'scholar',type:'조율',icon:'△',condition:'even',need:1,damage:7,tune:1,element:'light'},
 synthesis:{name:'연쇄 증명',hero:'scholar',type:'충격',icon:'∴',condition:'different',need:2,damage:13,block:7,nextDraw:1,element:'metal'},
 crucible:{name:'진홍의 도가니',hero:'alchemist',type:'원소',icon:'♨',condition:'high',need:1,damage:6,burn:4,instability:1,element:'fire'},
 ashguard:{name:'재를 두른 외투',hero:'alchemist',type:'방호',icon:'♧',condition:'odd',need:1,block:7,burn:2,reduce:1,element:'fire'},
 glacier:{name:'빙하의 성채',hero:'envoy',type:'방호',icon:'❄',condition:'different',need:2,block:18,weak:1,element:'ice'},
 frostlance:{name:'서약의 얼음창',hero:'envoy',type:'원소',icon:'❅',condition:'highEven',need:1,damage:8,block:4,element:'ice'},
 waypoint:{name:'여명 이정표',hero:'cartographer',type:'조율',icon:'⌖',condition:'odd',need:1,draw:2,nextDice:1,exhaust:true,element:'light'},
 starpath:{name:'별길 궤적',hero:'cartographer',type:'충격',icon:'✧',condition:'low',need:1,damage:5,carryBonus:6,nextDraw:1,element:'light'},
 spark:{name:'손끝 섬광',type:'충격',icon:'✧',condition:'any',need:0,damage:3,exhaust:true,element:'light'},
 freeward:{name:'접힌 보호문',type:'방호',icon:'▱',condition:'any',need:0,block:4,exhaust:true},
 freeember:{name:'재의 흔적',type:'원소',icon:'♨',condition:'any',need:0,burn:2,exhaust:true,element:'fire'},
 freefocus:{name:'찰나의 통찰',type:'조율',icon:'⊙',condition:'any',need:0,draw:1,tune:1,exhaust:true},
 reserveguard:{name:'예비 방호식',type:'방호',icon:'⌁',condition:'low',need:1,block:5,nextDice:1},
 bookmark:{name:'접어 둔 페이지',type:'조율',icon:'▤',condition:'odd',need:1,block:3,nextDraw:2},
 conjure:{name:'마력 결정화',type:'조율',icon:'◇',condition:'high',need:1,gainDice:2,exhaust:true},
 prism:{name:'삼면 프리즘',type:'조율',icon:'△',condition:'even',need:1,gainDice:1,draw:2,exhaust:true},
 starguard:{name:'별자리 방진',type:'방호',icon:'✶',condition:'sum',need:2,block:17,nextDraw:2},
 nova:{name:'백야 폭발',type:'충격',icon:'☀',condition:'sum',need:2,damage:22,exhaust:true,element:'light'},
 cinderstorm:{name:'잿불 폭풍',type:'원소',icon:'♨',condition:'different',need:2,damage:12,burn:5,element:'fire'},
 winterseal:{name:'동결 봉인',type:'원소',icon:'❄',condition:'even',need:1,block:7,weak:1,element:'ice'},
 stoneedge:{name:'석영의 날',type:'충격',icon:'◆',condition:'low',need:1,damage:10,element:'earth'},
 leafblade:{name:'잎맥 절단',type:'충격',icon:'❧',condition:'odd',need:1,damage:8,block:3,element:'wood'},
 shadowlance:{name:'그림자 창',type:'금제',icon:'☾',condition:'high',need:1,damage:16,instability:2,element:'shadow'},
 copperring:{name:'구리 공명환',type:'충격',icon:'◎',condition:'highEven',need:1,damage:7,nextDice:1,element:'metal'},
 quill:{name:'은빛 깃펜',type:'충격',icon:'✎',condition:'low',need:1,damage:5,draw:1,element:'metal'},
 moonbook:{name:'월광 사본',type:'조율',icon:'☽',condition:'high',need:1,draw:2,nextDraw:1,exhaust:true},
 pulseguard:{name:'반향 인장',type:'방호',icon:'⬡',condition:'odd',need:1,block:8,reduce:1},
 lifebloom:{name:'생명의 교정',type:'방호',icon:'✚',condition:'even',need:1,heal:8,block:3,exhaust:true},
 lucid:{name:'명징한 공식',type:'조율',icon:'⌘',condition:'low',need:1,block:4,reduce:4,tune:1,nextDraw:1},
 dualstar:{name:'쌍성 관측',type:'충격',icon:'✦',condition:'different',need:2,damage:15,draw:2,element:'arcane'},
 anchor:{name:'차원의 닻',type:'방호',icon:'⚓',condition:'six',need:1,block:12,nextDice:1},
 afterglow:{name:'잔광의 약속',type:'충격',icon:'⌁',condition:'high',need:1,damage:6,nextDraw:1,element:'light'},
 inkblot:{name:'살아 있는 잉크 얼룩',type:'저주',icon:'◼',condition:'any',need:0,curse:true,curseDamage:1,text:'사용 불가 · 손패에 있으면 턴 종료 HP −1 · 주사위로 전환 안 됨'},
 crackedseal:{name:'금 간 봉인문',type:'저주',icon:'☍',condition:'any',need:0,curse:true,curseTune:1,text:'사용 불가 · 뽑을 때 조율 −1회 · 주사위로 전환 안 됨'}
};
const EXPANSION_CARDS={
  spectrumIndex: {name:'분광 색인',hero:'scholar',type:'조율',icon:'△',condition:'low',need:1,draw:1,tune:1,element:'arcane'},
  tidalProof: {name:'물결의 논증',hero:'scholar',type:'충격',icon:'∴',condition:'odd',need:1,damage:6,block:3,element:'wood'},
  convergence: {name:'합류의 정리',hero:'scholar',type:'충격',icon:'◇',condition:'sum',need:2,damage:17,nextDice:1,element:'earth'},
  counterExample: {name:'반례의 인장',hero:'scholar',type:'방호',icon:'▱',condition:'different',need:2,block:14,nextDraw:2,element:'metal'},
  slowFurnace: {name:'꺼지지 않는 화로',hero:'alchemist',type:'원소',icon:'♨',condition:'even',need:1,burn:4,nextDraw:1,element:'fire'},
  embershell: {name:'잔불의 껍질',hero:'alchemist',type:'방호',icon:'♧',condition:'low',need:1,block:6,burn:2,element:'fire'},
  flashDistill: {name:'과열 증류',hero:'alchemist',type:'금제',icon:'☾',condition:'high',need:1,damage:13,burn:2,instability:2,element:'fire'},
  coolant: {name:'냉각 시약',hero:'alchemist',type:'조율',icon:'◇',condition:'any',need:1,reduce:3,block:4,element:'ice'},
  snowRampart: {name:'설벽의 맹세',hero:'envoy',type:'방호',icon:'❄',condition:'high',need:1,block:10,element:'ice'},
  winterCamp: {name:'서리 야영',hero:'envoy',type:'방호',icon:'▱',condition:'low',need:1,block:6,nextDice:1,element:'ice'},
  rimeBlade: {name:'서릿날 반격',hero:'envoy',type:'충격',icon:'❅',condition:'odd',need:1,damage:10,weak:1,element:'ice'},
  northwind: {name:'북풍의 선고',hero:'envoy',type:'원소',icon:'✦',condition:'different',need:2,damage:15,block:7,element:'ice'},
  farMark: {name:'먼길 표식',hero:'cartographer',type:'충격',icon:'⌖',condition:'low',need:1,damage:5,carryBonus:4,element:'light'},
  starBearing: {name:'별자리 방위각',hero:'cartographer',type:'충격',icon:'✧',condition:'different',need:2,damage:12,carryBonus:7,element:'arcane'},
  chartMargin: {name:'지도 여백',hero:'cartographer',type:'조율',icon:'▤',condition:'even',need:1,draw:2,block:3,element:'metal'},
  returnRoute: {name:'되돌아오는 길',hero:'cartographer',type:'방호',icon:'⌁',condition:'odd',need:1,block:6,nextDraw:1,nextDice:1,element:'light'},
  traceGlyph: {name:'흔적 문자',type:'충격',icon:'✧',condition:'low',need:1,damage:5,tune:1,element:'light'},
  copperWard: {name:'구리 보호막',type:'방호',icon:'▱',condition:'even',need:1,block:7,reduce:1,element:'metal'},
  emberLine: {name:'불씨 한 줄',type:'원소',icon:'♨',condition:'any',need:1,burn:3,element:'fire'},
  thawingSeal: {name:'해빙 인장',type:'방호',icon:'❄',condition:'low',need:1,block:5,weak:1,element:'ice'},
  tidePulse: {name:'조류의 맥동',type:'충격',icon:'∴',condition:'sum',need:2,damage:13,block:5,element:'wood'},
  spareLens: {name:'예비 렌즈',type:'조율',icon:'◇',condition:'low',need:1,draw:1,nextDice:1,element:'arcane'},
  surveyBolt: {name:'측량 광선',type:'충격',icon:'⌖',condition:'high',need:1,damage:7,carryBonus:3,element:'light'},
  stabilizer: {name:'진정의 고리',type:'조율',icon:'◎',condition:'any',need:0,reduce:2,exhaust:true},
};
const DRAFT_CARDS={
  triuneNote:{name:'삼색 주석',hero:'scholar',type:'충격',icon:'△',condition:'any',need:1,damage:5,nextDraw:1,element:'metal'},
  hingedProof:{name:'경첩 논증',hero:'scholar',type:'방호',icon:'◇',condition:'sum',need:2,block:12,tune:1,nextDice:1,element:'wood'},
  patientCoal:{name:'기다리는 숯불',hero:'alchemist',type:'원소',icon:'♨',condition:'low',need:1,burn:3,block:4,element:'fire'},
  spillway:{name:'압력 배출구',hero:'alchemist',type:'충격',icon:'∴',condition:'even',need:1,damage:7,reduce:2,element:'metal'},
  iceBastion:{name:'빙벽 받침대',hero:'envoy',type:'방호',icon:'❄',condition:'even',need:1,block:8,nextDraw:1,element:'ice'},
  frostBreak:{name:'서리 깨기',hero:'envoy',type:'충격',icon:'❅',condition:'high',need:1,damage:9,block:3,element:'ice'},
  markedExit:{name:'미리 그은 출구',hero:'cartographer',type:'충격',icon:'⌖',condition:'any',need:1,damage:6,carryBonus:3,element:'arcane'},
  foldedRoute:{name:'접어 둔 항로',hero:'cartographer',type:'방호',icon:'▤',condition:'low',need:1,block:5,draw:1,nextDice:1,element:'wood'},
  fieldQuill:{name:'현장 필기구',type:'조율',icon:'✎',condition:'even',need:1,draw:1,block:5,element:'wood'},
  ironPrimer:{name:'철필의 첫 획',type:'충격',icon:'∴',condition:'odd',need:1,damage:8,element:'metal'},
  lowTideWard:{name:'돌비늘 방패',type:'방호',icon:'▱',condition:'low',need:1,block:8,element:'earth'},
  warmSigil:{name:'온기의 인장',type:'방호',icon:'◇',condition:'high',need:1,block:6,reduce:2,element:'fire'},
  kiteSpark:{name:'번지는 불티',type:'원소',icon:'♨',condition:'odd',need:1,damage:4,burn:2,element:'fire'},
  surveyLine:{name:'눈금 없는 측선',type:'충격',icon:'⌖',condition:'even',need:1,damage:6,carryBonus:3,element:'arcane'},
  foldedIndex:{name:'접이식 색인',type:'조율',icon:'▤',condition:'any',need:1,nextDraw:2,element:'light'},
  prismRay:{name:'집광선',type:'충격',icon:'✧',condition:'any',need:1,damage:4,tunePower:2,element:'light'},
  stonePair:{name:'겹돌의 공식',type:'충격',icon:'✦',condition:'different',need:2,damage:13,block:7,element:'earth'},
};
const DICE_OPTIONS={
 zenithCrush:{name:'중력 붕괴',type:'충격',icon:'✷',condition:'highPair',need:2,damage:27,bandDamage:4},
 twinFlares:{name:'쌍염 폭발',type:'원소',icon:'♨',condition:'highPair',need:2,damage:15,burn:5,element:'fire'},
 basaltGate:{name:'현무암 장벽',type:'방호',icon:'⬢',condition:'highPair',need:2,block:19,damage:5,element:'earth'},
 nibVolley:{name:'파편 연사',type:'충격',icon:'✎',condition:'lowPair',need:2,damage:10,draw:1,bandDamage:3,element:'metal'},
 foldedRampart:{name:'중첩 방벽',type:'방호',icon:'▤',condition:'lowPair',need:2,block:10,nextDraw:1},
 sluiceSeal:{name:'반향 결계',type:'조율',icon:'◇',condition:'lowPair',need:2,damage:6,block:5,nextDice:1},
 oddJab:{name:'마력 견제탄',type:'충격',icon:'✦',condition:'odd',need:1,damage:5,block:1},
 evenWard:{name:'마력 완충막',type:'방호',icon:'◇',condition:'even',need:1,block:4,damage:1}
};
const REROLL_SPELLS={
 rippleThread:{name:'잔물결 화살',type:'원소',icon:'❄',condition:'lower',need:1,damage:3,draw:1,element:'ice'},
 rootWeave:{name:'새순 엮기',type:'방호',icon:'❧',condition:'lower',need:1,block:3,nextDraw:1,element:'wood'},
 orbitPrimer:{name:'궤도 공명',type:'조율',icon:'✦',condition:'lowPair',need:2,draw:2,nextDice:1,element:'arcane'},
 ashLance:{name:'잿불 창',type:'원소',icon:'♨',condition:'upper',need:1,damage:8,burn:2,element:'fire'},
 ironShell:{name:'철갑 결계',type:'방호',icon:'⬡',condition:'upper',need:1,block:11,element:'metal'},
 glacialRupture:{name:'빙하 파열',type:'원소',icon:'❄',condition:'highPair',need:2,damage:19,weak:2,element:'ice'},
 duskNeedle:{name:'황혼의 바늘',type:'충격',icon:'☾',condition:'odd',need:1,damage:3,reduce:1,element:'shadow'},
 dawnVeil:{name:'새벽의 장막',type:'방호',icon:'✧',condition:'even',need:1,block:3,tune:1,element:'light'}
};
const SPECIALIST_SPELLS={
 mistStep:{name:'안개 걸음',type:'조율',icon:'❄',condition:'lower',need:1,draw:1,weak:1,element:'ice'},
 rootMend:{name:'뿌리의 숨결',type:'방호',icon:'❧',condition:'lowPair',need:2,heal:3,nextDraw:2,exhaust:true,element:'wood'},
 skyHarpoon:{name:'별벼림 작살',type:'충격',icon:'✦',condition:'upper',need:1,damage:8,carryBonus:6,element:'metal'},
 faultRing:{name:'단층의 고리',type:'방호',icon:'◆',condition:'highPair',need:2,block:15,weak:2,element:'earth'}
};
const NATURE_SPELLS={
 briarSnare:{name:'가시덩굴 매듭',type:'조율',icon:'❦',condition:'lower',need:1,damage:2,weak:1,nextDraw:1,element:'nature'},
 wildwoodWard:{name:'고목의 파수',type:'방호',icon:'❦',condition:'highPair',need:2,block:16,damage:7,element:'nature'}
};
const FOCUS_SPELLS={
 emberCoil:{name:'불씨 엮기',type:'원소',icon:'♨',condition:'lowPair',need:2,burn:3,draw:2,element:'fire'},
 thunderSpire:{name:'낙뢰의 창',type:'충격',icon:'ϟ',condition:'six',need:1,damage:15,element:'arcane'}
};
const HERO_LINK_SPELLS={
 rainThread:{name:'빗결 직조',hero:'scholar',type:'조율',icon:'❄',condition:'lower',need:1,block:2,draw:1,element:'ice'},
 spectrumFall:{name:'분광 낙성',hero:'scholar',type:'충격',icon:'✧',condition:'upper',need:1,damage:8,thirdElement:true,element:'light'},
 coldCrucible:{name:'도가니 급랭',hero:'alchemist',type:'조율',icon:'❄',condition:'lower',need:1,reduce:2,nextDraw:1,block:2,element:'ice'},
 flashIgnition:{name:'임계 점화',hero:'alchemist',type:'원소',icon:'♨',condition:'upper',need:1,damage:8,burn:1,instability:1,criticalHeat:true,element:'fire'}
};
const FRONTIER_SPELLS={
 frostThorn:{name:'서리가시',hero:'envoy',type:'충격',icon:'❅',condition:'lower',need:1,element:'ice',damage:3,guardDamage:5},
 paleBriar:{name:'흰가시 울타리',hero:'envoy',type:'방호',icon:'❦',condition:'lower',need:1,element:'nature',block:4,weak:1},
 winterHammer:{name:'한겨울의 망치',hero:'envoy',type:'충격',icon:'❄',condition:'upper',need:1,element:'ice',damage:9,weakDamage:6},
 sleetMantle:{name:'진눈깨비 망토',hero:'envoy',type:'방호',icon:'◇',condition:'even',need:1,element:'ice',block:7,guardDrawBonus:1},
 starSuture:{name:'별길 꿰매기',hero:'cartographer',type:'조율',icon:'⌖',condition:'lower',need:1,element:'arcane',draw:1,tune:1},
 cometTurn:{name:'혜성 선회',hero:'cartographer',type:'충격',icon:'☄',condition:'upper',need:1,element:'light',damage:9,afterLowDamage:6},
 moonWake:{name:'달빛 항적',hero:'cartographer',type:'방호',icon:'☾',condition:'lower',need:1,element:'light',block:4,afterHighDraw:2},
 starfallGate:{name:'낙성 관문',hero:'cartographer',type:'충격',icon:'✧',condition:'highPair',need:2,element:'arcane',damage:18,carryBonus:9}
};
const FINAL_SIGNATURES={
 prismSeed:{name:'무지개 씨앗',hero:'scholar',type:'조율',icon:'❦',condition:'lower',need:1,element:'nature',block:3,draw:1,newElementTune:true},
 prismAegis:{name:'교차광 방패',hero:'scholar',type:'방호',icon:'◇',condition:'upper',need:1,element:'light',block:9,elementGuard:5},
 cinderSiphon:{name:'재 빨아들이기',hero:'alchemist',type:'조율',icon:'♨',condition:'lower',need:1,element:'shadow',damage:3,reduce:1,burningDraw:true},
 sealedFurnace:{name:'봉화로의 결계',hero:'alchemist',type:'방호',icon:'⬡',condition:'upper',need:1,element:'metal',block:10,heatShield:5,reduce:2}
};
const NEW_CARDS={...FINAL_SIGNATURES,...FRONTIER_SPELLS,...HERO_LINK_SPELLS,...FOCUS_SPELLS,...NATURE_SPELLS,...SPECIALIST_SPELLS,...REROLL_SPELLS,...DICE_OPTIONS,...ORIGINAL_NEW_CARDS,...EXPANSION_CARDS,...DRAFT_CARDS};

const ALL_CARDS={...CARDS,...NEW_CARDS};
return {FINAL_SIGNATURES,FRONTIER_SPELLS,HERO_LINK_SPELLS,FOCUS_SPELLS,NATURE_SPELLS,SPECIALIST_SPELLS,REROLL_SPELLS,DICE_OPTIONS,CARDS,CONDITIONS,STARTER,EXPANSION_CARDS,DRAFT_CARDS,NEW_CARDS,ALL_CARDS};
})();
