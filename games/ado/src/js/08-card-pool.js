const __module7=(()=>{
const {CARDS}=__module0;
const {identified}=__module6;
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
  lowTideWard:{name:'썰물 방진',type:'방호',icon:'▱',condition:'low',need:1,block:8,element:'earth'},
  warmSigil:{name:'온기의 인장',type:'방호',icon:'◇',condition:'high',need:1,block:6,reduce:2,element:'fire'},
  kiteSpark:{name:'번지는 불티',type:'원소',icon:'♨',condition:'odd',need:1,damage:4,burn:2,element:'fire'},
  surveyLine:{name:'눈금 없는 측선',type:'충격',icon:'⌖',condition:'even',need:1,damage:6,carryBonus:3,element:'arcane'},
  foldedIndex:{name:'접이식 색인',type:'조율',icon:'▤',condition:'any',need:1,nextDraw:2,element:'light'},
  stonePair:{name:'겹돌의 공식',type:'충격',icon:'✦',condition:'different',need:2,damage:13,block:7,element:'earth'},
};
const NEW_CARDS={...ORIGINAL_NEW_CARDS,...EXPANSION_CARDS,...DRAFT_CARDS};

const ALL_CARDS={...CARDS,...NEW_CARDS};
const REWARD_POOL=Object.keys(ALL_CARDS).filter(id=>!ALL_CARDS[id].curse);
const EXPANDED_CARD_POOL='expanded-v1';
const DRAFT_CARD_POOL='expanded-v2';

function splitCardPool(r){
 return r?.cardPool===EXPANDED_CARD_POOL || r?.cardPool===DRAFT_CARD_POOL;
}

function availableCard(r,id){
 const card=Object.hasOwn(ALL_CARDS,id)?ALL_CARDS[id]:null;
 return !!card && (!Object.hasOwn(EXPANSION_CARDS,id) || splitCardPool(r))
   && (!Object.hasOwn(DRAFT_CARDS,id) || r?.cardPool===DRAFT_CARD_POOL)
   && (!card.hero || (identified(r) && card.hero===r.heroId));
}

function rewardPool(r){return REWARD_POOL.filter(id=>availableCard(r,id));}
// Keep prior shop prices for adjusted cards, including stock in existing saves.
const CARD_PRICE_OVERRIDES={correct:14,lens:14,lucid:13,warmSigil:15};
function cardPrice(id){let c=ALL_CARDS[id];return CARD_PRICE_OVERRIDES[id]??( 12+Math.round(((c.damage||0)+(c.block||0)+(c.heal||0)*1.5+(c.burn||0)*2+(c.draw||0)*3+(c.gainDice||0)*5+(c.nextDice||0)*3+(c.nextDraw||0)*2)*.6)+(c.need===2?3:0));}

return {EXPANSION_CARDS,DRAFT_CARDS,NEW_CARDS,ALL_CARDS,REWARD_POOL,EXPANDED_CARD_POOL,DRAFT_CARD_POOL,splitCardPool,availableCard,rewardPool,cardPrice};
})();
