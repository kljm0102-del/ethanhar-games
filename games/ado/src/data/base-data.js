const __module0=(()=>{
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
const CONDITIONS={any:'임의 1개',even:'짝수 1개 (2·4·6)',highEven:'눈 4 또는 6 · 1개',odd:'홀수 1개 (1·3·5)',high:'4 이상 1개',low:'3 이하 1개',sum:'합계 8 이상 · 2개',different:'서로 다른 눈 · 2개',six:'눈 6 · 1개'};
const STARTER=['bolt','bolt','bolt','shield','shield','shield','flame','frost','correct','forbidden'];
const BIOMES={"archive": {"name": "봉인 서고", "subtitle": "잉크와 금서의 길", "index": 0, "boss": "dragon"}, "forge": {"name": "마력 공방", "subtitle": "태엽과 용광로의 길", "index": 1, "boss": "boss"}, "garden": {"name": "지하 온실", "subtitle": "균사와 뿌리의 길", "index": 2, "boss": "bloom"},
 "canal": {"name":"침수 수로","subtitle":"침수된 조율 통로","index":2},
 "containment": {"name":"마력 차폐실","subtitle":"역류하는 차폐 구획","index":1},
 "echo": {"name":"잔향 기록실","subtitle":"첫 손패 −1","index":0},
 "shards": {"name":"유리 파쇄장","subtitle":"피해 반사 · 승리 시 경로 위험 −1","index":1}
};
const BASE_BIOMES=['archive','forge','garden'];
const ENEMIES={
 "orb": {
  "name": "탈주한 관측 구체",
  "symbol": "◇",
  "sprite": 1,
  "rank": "normal",
  "biomes": [
   "archive",
   "forge",
   "garden"
  ],
  "hp": 30,
  "trait": "주기적으로 마력을 응집한 뒤 섬광을 방출한다.",
  "pattern": [
   {
    "label": "마력 섬광",
    "attack": 6
   },
   {
    "label": "진동 충격",
    "attack": 8
   },
   {
    "label": "마력 응집",
    "block": 5
   }
  ]
 },
 "doll": {
  "name": "오작동 방어 인형",
  "symbol": "◇",
  "sprite": 2,
  "rank": "normal",
  "biomes": [
   "archive",
   "forge"
  ],
  "hp": 32,
  "trait": "방패를 잠그고 큰 일격을 준비한다.",
  "pattern": [
   {
    "label": "관절 강타",
    "attack": 6
   },
   {
    "label": "외피 잠금",
    "block": 7
   },
   {
    "label": "봉쇄 장치",
    "attack": 9,
    "weak": 1
   }
  ]
 },
 "rift": {
  "name": "봉인 균열체",
  "symbol": "◇",
  "sprite": 3,
  "rank": "normal",
  "biomes": [
   "archive",
   "forge",
   "garden"
  ],
  "hp": 30,
  "trait": "불협화음으로 불안정을 올리고 균열을 넓힌다.",
  "pattern": [
   {
    "label": "불협화음",
    "attack": 4,
    "unstable": 1
   },
   {
    "label": "균열 파동",
    "attack": 9
   },
   {
    "label": "형상 복구",
    "block": 4
   }
  ]
 },
 "golem": {
  "name": "서고 수호 골렘",
  "symbol": "◇",
  "sprite": 4,
  "rank": "normal",
  "biomes": [
   "archive"
  ],
  "hp": 40,
  "trait": "두꺼운 석판을 두른 뒤 무거운 심판을 내린다.",
  "pattern": [
   {
    "label": "석판 방벽",
    "block": 8
   },
   {
    "label": "서고의 심판",
    "attack": 13
   },
   {
    "label": "파편 투척",
    "attack": 6
   }
  ]
 },
 "collector": {
  "name": "왜곡된 기록 수집기",
  "symbol": "◇",
  "sprite": 5,
  "rank": "normal",
  "biomes": [
   "archive",
   "forge"
  ],
  "hp": 34,
  "trait": "기록을 침식해 공격력을 낮추고 공식을 역류시킨다.",
  "pattern": [
   {
    "label": "기록 침식",
    "attack": 5,
    "weak": 1
   },
   {
    "label": "공식 역류",
    "attack": 9
   },
   {
    "label": "기록 봉합",
    "block": 6
   }
  ]
 },
 "grimoire": {
  "name": "굶주린 마도서",
  "symbol": "◇",
  "sprite": 6,
  "rank": "normal",
  "biomes": [
   "archive"
  ],
  "hp": 28,
  "trait": "날카로운 책장으로 연속 공격하고 잉크를 흡수한다.",
  "pattern": [
   {
    "label": "책장 물어뜯기",
    "attack": 3,
    "hits": 2
   },
   {
    "label": "잉크 흡수",
    "heal": 4
   },
   {
    "label": "금서의 속삭임",
    "attack": 5,
    "unstable": 1
   }
  ]
 },
 "candle": {
  "name": "꺼지지 않는 촛불 망령",
  "symbol": "◇",
  "sprite": 7,
  "rank": "normal",
  "biomes": [
   "archive"
  ],
  "hp": 30,
  "trait": "약한 일격에 화상을 섞는다. 불꽃은 방어를 무시한다.",
  "pattern": [
   {
    "label": "촛농 비산",
    "attack": 4,
    "burn": 1
   },
   {
    "label": "푸른 불기둥",
    "attack": 8
   },
   {
    "label": "잔불 장막",
    "block": 5
   }
  ]
 },
 "ink": {
  "name": "잉크 심연체",
  "symbol": "◇",
  "sprite": 8,
  "rank": "normal",
  "biomes": [
   "archive"
  ],
  "hp": 32,
  "trait": "오염된 촉수의 약화와 먹물 방어를 번갈아 쓴다.",
  "pattern": [
   {
    "label": "먹물 촉수",
    "attack": 4,
    "weak": 2
   },
   {
    "label": "검은 도막",
    "block": 6
   },
   {
    "label": "잉크 창",
    "attack": 10
   }
  ]
 },
 "owl": {
  "name": "양피지 올빼미",
  "symbol": "◇",
  "sprite": 9,
  "rank": "normal",
  "biomes": [
   "archive"
  ],
  "hp": 26,
  "trait": "가벼운 날개를 여러 번 휘두르고 찢어진 종이를 회복한다.",
  "pattern": [
   {
    "label": "종이깃 사출",
    "attack": 2,
    "hits": 3
   },
   {
    "label": "깃털 덧대기",
    "heal": 3,
    "block": 2
   },
   {
    "label": "금빛 눈부심",
    "attack": 7,
    "weak": 1
   }
  ]
 },
 "monk": {
  "name": "종을 든 봉인 수도자",
  "symbol": "◇",
  "sprite": 10,
  "rank": "normal",
  "biomes": [
   "archive"
  ],
  "hp": 34,
  "trait": "종소리로 불안정을 높이고 느린 봉인 타격을 가한다.",
  "pattern": [
   {
    "label": "침묵의 종",
    "unstable": 1,
    "block": 3
   },
   {
    "label": "봉인 타격",
    "attack": 10
   },
   {
    "label": "묵언의 장벽",
    "block": 7
   }
  ]
 },
 "shelf": {
  "name": "사슬 책장 의태체",
  "symbol": "◇",
  "sprite": 11,
  "rank": "normal",
  "biomes": [
   "archive"
  ],
  "hp": 38,
  "trait": "책장 틈으로 사슬을 뻗는다. 껍질을 닫을 때 공격 기회다.",
  "pattern": [
   {
    "label": "사슬 채찍",
    "attack": 4,
    "hits": 2
   },
   {
    "label": "책장 닫기",
    "block": 9
   },
   {
    "label": "서가 붕괴",
    "attack": 11
   }
  ]
 },
 "beetle": {
  "name": "태엽 청동 딱정벌레",
  "symbol": "◇",
  "sprite": 12,
  "rank": "normal",
  "biomes": [
   "forge"
  ],
  "hp": 31,
  "trait": "톱니 집게의 연타 후 외피를 재조립한다.",
  "pattern": [
   {
    "label": "톱니 집게",
    "attack": 2,
    "hits": 3
   },
   {
    "label": "외피 재조립",
    "block": 6
   },
   {
    "label": "드릴 돌진",
    "attack": 9
   }
  ]
 },
 "flask": {
  "name": "유리병 호문쿨루스",
  "symbol": "◇",
  "sprite": 13,
  "rank": "normal",
  "biomes": [
   "forge"
  ],
  "hp": 28,
  "trait": "약액을 뿌리고 스스로 액체를 보충한다.",
  "pattern": [
   {
    "label": "시약 분사",
    "attack": 4,
    "burn": 1
   },
   {
    "label": "용액 보충",
    "heal": 5
   },
   {
    "label": "유리 폭발",
    "attack": 11
   }
  ]
 },
 "lantern": {
  "name": "용접등 감시체",
  "symbol": "◇",
  "sprite": 14,
  "rank": "normal",
  "biomes": [
   "forge"
  ],
  "hp": 33,
  "trait": "불빛을 모아 약화 광선을 쏘는 부유 장치다.",
  "pattern": [
   {
    "label": "용접 섬광",
    "attack": 5,
    "weak": 1
   },
   {
    "label": "등불 충전",
    "block": 5
   },
   {
    "label": "집속 광선",
    "attack": 12
   }
  ]
 },
 "spider": {
  "name": "수정 태엽 거미",
  "symbol": "◇",
  "sprite": 15,
  "rank": "normal",
  "biomes": [
   "forge"
  ],
  "hp": 29,
  "trait": "세 번의 바늘 찌르기로 방어를 소모시킨다.",
  "pattern": [
   {
    "label": "수정 바늘",
    "attack": 3,
    "hits": 3
   },
   {
    "label": "태엽 후퇴",
    "block": 4
   },
   {
    "label": "마력 거미줄",
    "attack": 5,
    "unstable": 1
   }
  ]
 },
 "salamander": {
  "name": "소형 화로 도롱뇽",
  "symbol": "◇",
  "sprite": 16,
  "rank": "normal",
  "biomes": [
   "forge"
  ],
  "hp": 27,
  "trait": "짧은 불꽃과 화상을 반복하고 화로에서 숨을 고른다.",
  "pattern": [
   {
    "label": "잔불 숨결",
    "attack": 3,
    "burn": 2
   },
   {
    "label": "용광로 꼬리",
    "attack": 8
   },
   {
    "label": "화로 휴식",
    "heal": 3
   }
  ]
 },
 "gauntlet": {
  "name": "기어다니는 철제 장갑",
  "symbol": "◇",
  "sprite": 17,
  "rank": "normal",
  "biomes": [
   "forge"
  ],
  "hp": 35,
  "trait": "손가락을 접어 방어한 뒤 주먹을 내리친다.",
  "pattern": [
   {
    "label": "철 손가락",
    "attack": 5
   },
   {
    "label": "주먹 쥐기",
    "block": 8
   },
   {
    "label": "강철 압착",
    "attack": 12
   }
  ]
 },
 "scorpion": {
  "name": "산성 유리 전갈",
  "symbol": "◇",
  "sprite": 18,
  "rank": "normal",
  "biomes": [
   "forge"
  ],
  "hp": 30,
  "trait": "산성 꼬리로 화상을 부여하고 유리 집게로 연타한다.",
  "pattern": [
   {
    "label": "산성 꼬리",
    "attack": 5,
    "burn": 1
   },
   {
    "label": "유리 집게",
    "attack": 3,
    "hits": 2
   },
   {
    "label": "투명 껍질",
    "block": 6
   }
  ]
 },
 "ore": {
  "name": "살아 있는 광맥",
  "symbol": "◇",
  "sprite": 19,
  "rank": "normal",
  "biomes": [
   "forge"
  ],
  "hp": 37,
  "trait": "수정 껍질과 곡괭이 팔을 쓴다. 방어 주기를 읽어라.",
  "pattern": [
   {
    "label": "광맥 돌기",
    "attack": 6
   },
   {
    "label": "수정 껍질",
    "block": 10
   },
   {
    "label": "곡괭이 진동",
    "attack": 10,
    "unstable": 1
   }
  ]
 },
 "mushroom": {
  "name": "푸른 균사 요정",
  "symbol": "◇",
  "sprite": 20,
  "rank": "normal",
  "biomes": [
   "garden"
  ],
  "hp": 26,
  "trait": "버섯 포자가 공격력을 낮추며 균사를 회복시킨다.",
  "pattern": [
   {
    "label": "혼미 포자",
    "attack": 3,
    "weak": 2
   },
   {
    "label": "잎사귀 창",
    "attack": 8
   },
   {
    "label": "균사 회복",
    "heal": 4
   }
  ]
 },
 "serpent": {
  "name": "가시덩굴 뱀",
  "symbol": "◇",
  "sprite": 21,
  "rank": "normal",
  "biomes": [
   "garden"
  ],
  "hp": 31,
  "trait": "덩굴을 말아 방어하고 가시로 두 번 찌른다.",
  "pattern": [
   {
    "label": "가시 물기",
    "attack": 4,
    "hits": 2
   },
   {
    "label": "덩굴 감기",
    "block": 6
   },
   {
    "label": "감각 독",
    "attack": 5,
    "weak": 1
   }
  ]
 },
 "moth": {
  "name": "룬무늬 흰나방",
  "symbol": "◇",
  "sprite": 22,
  "rank": "normal",
  "biomes": [
   "garden"
  ],
  "hp": 27,
  "trait": "날개 가루로 불안정을 쌓고 흰빛을 방출한다.",
  "pattern": [
   {
    "label": "룬 인분",
    "attack": 3,
    "unstable": 1
   },
   {
    "label": "백광 날갯짓",
    "attack": 9
   },
   {
    "label": "흰 고치",
    "block": 5,
    "heal": 2
   }
  ]
 },
 "stag": {
  "name": "뿌리사슴 수호령",
  "symbol": "◇",
  "sprite": 23,
  "rank": "normal",
  "biomes": [
   "garden"
  ],
  "hp": 38,
  "trait": "뿌리로 버티며 사슴뿔의 묵직한 공격을 준비한다.",
  "pattern": [
   {
    "label": "뿌리 발굽",
    "attack": 6,
    "block": 2
   },
   {
    "label": "수액 회복",
    "heal": 5
   },
   {
    "label": "뿔의 심판",
    "attack": 12
   }
  ]
 },
 "pitcher": {
  "name": "식충화 의태체",
  "symbol": "◇",
  "sprite": 24,
  "rank": "normal",
  "biomes": [
   "garden"
  ],
  "hp": 29,
  "trait": "먹이를 삼킨 뒤 약액을 토해 화상을 남긴다.",
  "pattern": [
   {
    "label": "잎턱 물기",
    "attack": 7
   },
   {
    "label": "소화액 분출",
    "attack": 3,
    "burn": 2
   },
   {
    "label": "줄기 수복",
    "heal": 4,
    "block": 2
   }
  ]
 },
 "lily": {
  "name": "서리 백합 정령",
  "symbol": "◇",
  "sprite": 25,
  "rank": "normal",
  "biomes": [
   "garden"
  ],
  "hp": 30,
  "trait": "차가운 꽃잎이 약화와 보호막을 번갈아 만든다.",
  "pattern": [
   {
    "label": "서리 꽃잎",
    "attack": 4,
    "weak": 1
   },
   {
    "label": "얼음 봉오리",
    "block": 7
   },
   {
    "label": "백합 칼날",
    "attack": 5,
    "hits": 2
   }
  ]
 },
 "seed": {
  "name": "갑주 씨앗 골렘",
  "symbol": "◇",
  "sprite": 26,
  "rank": "normal",
  "biomes": [
   "garden"
  ],
  "hp": 36,
  "trait": "단단한 껍질 뒤의 씨앗이 주기적으로 발아한다.",
  "pattern": [
   {
    "label": "씨앗 방패",
    "block": 8
   },
   {
    "label": "도토리 탄환",
    "attack": 3,
    "hits": 3
   },
   {
    "label": "발아 수복",
    "heal": 4
   }
  ]
 },
 "sentinel": {
  "name": "봉인 감시자",
  "symbol": "◇",
  "sprite": 27,
  "rank": "elite",
  "biomes": [
   "archive",
   "forge"
  ],
  "hp": 54,
  "trait": "중장갑과 미늘창. 경고 후 큰 봉인 집행이 온다.",
  "pattern": [
   {
    "label": "경고 광선",
    "attack": 9
   },
   {
    "label": "금속 장갑",
    "block": 8
   },
   {
    "label": "봉인 집행",
    "attack": 16
   }
  ]
 },
 "librarian": {
  "name": "쌍두 금서 사서",
  "symbol": "◇",
  "sprite": 28,
  "rank": "elite",
  "biomes": [
   "archive"
  ],
  "hp": 51,
  "trait": "두 머리가 약화 주문과 금서 파동을 번갈아 외운다.",
  "pattern": [
   {
    "label": "이중 독경",
    "attack": 4,
    "hits": 2,
    "weak": 1
   },
   {
    "label": "금서 보호",
    "block": 9
   },
   {
    "label": "봉인 해석",
    "attack": 11,
    "unstable": 1
   }
  ]
 },
 "minotaur": {
  "name": "용광로 미노타우로스",
  "symbol": "◇",
  "sprite": 29,
  "rank": "elite",
  "biomes": [
   "forge"
  ],
  "hp": 58,
  "trait": "흉부 화로가 숨을 고른 다음 망치와 불꽃을 터뜨린다.",
  "pattern": [
   {
    "label": "청동 망치",
    "attack": 10
   },
   {
    "label": "화로 충전",
    "block": 6
   },
   {
    "label": "용광로 분출",
    "attack": 13,
    "burn": 2
   }
  ]
 },
 "mantis": {
  "name": "유리 낫 사마귀",
  "symbol": "◇",
  "sprite": 30,
  "rank": "elite",
  "biomes": [
   "forge"
  ],
  "hp": 49,
  "trait": "긴 낫의 삼연격과 굴절 방패를 갖춘 포식 기계다.",
  "pattern": [
   {
    "label": "유리 낫 삼연격",
    "attack": 4,
    "hits": 3
   },
   {
    "label": "굴절 장막",
    "block": 7
   },
   {
    "label": "집속 절단",
    "attack": 15
   }
  ]
 },
 "queen": {
  "name": "만개한 가시 여왕",
  "symbol": "◇",
  "sprite": 31,
  "rank": "elite",
  "biomes": [
   "garden"
  ],
  "hp": 52,
  "trait": "꽃잎 갑옷을 수복하고 가시를 연속으로 발사한다.",
  "pattern": [
   {
    "label": "꽃잎 갑주",
    "block": 7,
    "heal": 3
   },
   {
    "label": "가시 왕관",
    "attack": 3,
    "hits": 4
   },
   {
    "label": "여왕의 향기",
    "attack": 7,
    "weak": 2
   }
  ]
 },
 "tortoise": {
  "name": "온실등뿌리 거북",
  "symbol": "◇",
  "sprite": 32,
  "rank": "elite",
  "biomes": [
   "garden"
  ],
  "hp": 62,
  "trait": "등의 온실을 수복하며 느리지만 무거운 뿌리 공격을 한다.",
  "pattern": [
   {
    "label": "유리 온실",
    "block": 12
   },
   {
    "label": "뿌리 지진",
    "attack": 15
   },
   {
    "label": "생태계 회복",
    "heal": 7
   }
  ]
 },
 "boss": {
  "name": "폭주한 중앙 관측 장치",
  "symbol": "◇",
  "sprite": 33,
  "rank": "boss",
  "biomes": [
   "forge"
  ],
  "hp": 76,
  "trait": "HP 절반 이하에서 과부하. 광선·교란·방벽·공명을 순환한다.",
  "pattern": [
   {
    "label": "관측 광선",
    "attack": 9
   },
   {
    "label": "공식 교란",
    "attack": 6,
    "weak": 1
   },
   {
    "label": "봉인 재구축",
    "block": 8
   },
   {
    "label": "심층 공명",
    "attack": 16
   }
  ]
 },
 "dragon": {
  "name": "봉인지의 기록룡",
  "symbol": "◇",
  "sprite": 34,
  "rank": "boss",
  "biomes": [
   "archive"
  ],
  "hp": 78,
  "trait": "잊힌 기록의 용. HP 절반 이하 과부하, 종이날개 연타와 금서 숨결.",
  "pattern": [
   {
    "label": "종이날개",
    "attack": 3,
    "hits": 3
   },
   {
    "label": "금서 숨결",
    "attack": 7,
    "unstable": 1
   },
   {
    "label": "봉인지 겹침",
    "block": 10
   },
   {
    "label": "기록의 심판",
    "attack": 15
   }
  ]
 },
 "bloom": {
  "name": "심층 개화체",
  "symbol": "◇",
  "sprite": 35,
  "rank": "boss",
  "biomes": [
   "garden"
  ],
  "hp": 82,
  "trait": "중앙 장치와 연결된 거대 꽃. HP 절반 이하 과부하, 포자와 재생을 사용한다.",
  "pattern": [
   {
    "label": "포자 폭풍",
    "attack": 6,
    "burn": 1
   },
   {
    "label": "생장 방벽",
    "block": 6,
    "heal": 4
   },
   {
    "label": "뿌리 촉수",
    "attack": 4,
    "hits": 3
   },
   {
    "label": "심층 만개",
    "attack": 14,
    "weak": 1
   }
  ]
 }
};
const RELICS={
 lens:{name:'정밀 보정 렌즈',icon:'⊙',text:'매 턴 조율 횟수 +1. ±1 또는 재굴림을 한 번 더 사용할 수 있다.'},
 echo:{name:'잔향 보존기',icon:'⌁',text:'관측 슬롯에 주사위를 보관하면 방어도 2 획득.'},
 coil:{name:'안정화 코일',icon:'◎',text:'반동의 방어 무시 HP 피해가 4에서 2로 감소.'},
 shard:{name:'학술원의 방패 파편',icon:'⬡',text:'각 전투 첫 턴에 방어도 6 획득.'},
 compass:{name:'마력 측정 나침반',icon:'✧',text:'눈 6을 포함한 공격 카드의 피해 +2.'},
 kilnChip:{name:'가마 유리편',icon:'◇',text:'직접 공격하는 화염 카드의 기본 피해 +1.'},
 indexTab:{name:'서고 교환표',icon:'▤',text:'눈 1·2를 카드로 변환하면 2장을 뽑습니다(남은 카드·손패 한도까지).'},
 tablet:{name:'고대 기록판',icon:'▤',text:'각 전투 첫 턴에 카드 1장 추가 드로우.'}
};
const EVENTS=[
 {name:'망가진 관측 장치',text:'흔들리는 렌즈 안에 아직 빛이 남아 있다. 손을 대면 마력 파편에 다칠 수 있다.',options:[{label:'렌즈 복구 · HP 4 지불, 정밀 보정 렌즈 획득',cost:4,relic:'lens'},{label:'안전하게 기록 복사 · HP 3 회복',heal:3}]},
 {name:'봉인된 연구 일지',text:'금제 주문의 여백에 누군가 경고문을 남겼다. “조건이 맞지 않는다고, 결과가 없는 것은 아니다.”',options:[{label:'금제 연구 · HP 5 지불, 균열의 맥동 획득',cost:5,card:'fracture'},{label:'안정화 기록 필사 · 안정화 주문 획득',card:'stable'}]},
 {name:'폐쇄된 약품 보관실',text:'봉인된 약병 두 개와 작은 보존 장치가 남아 있다. 모두 가져가기에는 장비가 무겁다.',options:[{label:'보존 장치 회수 · 잔향 보존기 획득',relic:'echo'},{label:'응급 약품 사용 · HP 12 회복',heal:12}]},
 {name:'지워진 실험 기록',text:'자국을 덧그리면 마지막 관측 공식이 드러난다. 반동을 흡수하던 코일도 아직 쓸 만하다.',options:[{label:'코일 회수 · 안정화 코일 획득',relic:'coil'},{label:'회복 공식 필사 · 카드 획득',card:'mend'}]}
];
const NODES=[
 {name:'학술원 지하 입구',choices:['battle']},
 {name:'봉인 기록 구역',choices:['event','battle']},
 {name:'훼손된 서고',choices:['battle']},
 {name:'안전 연구 구역',choices:['rest']},
 {name:'심층 통로',choices:['elite','battle']},
 {name:'중앙 관측실',choices:['boss']}
];
const NODE_LABELS={battle:'⚔ 일반 전투',elite:'⚔ 정예 전투 · 유물 보상',event:'▤ 연구 이벤트',rest:'✚ 휴식 또는 카드 강화',boss:'☉ 최종 보스'};

return {CARDS,CONDITIONS,STARTER,BIOMES,BASE_BIOMES,ENEMIES,RELICS,EVENTS,NODES,NODE_LABELS};
})();
