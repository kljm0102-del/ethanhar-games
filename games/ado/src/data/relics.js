// Temporarily suspend relic acquisition and effects during card/die balancing.
const ADO_RELICS_ACTIVE = false;
const RELIC_GRADE=['','일반','희귀','유니크'];
const FIRST_RELICS=['echo','coil','compass'];
const SPECIAL_RELICS=['compassPin','weaveClasp','mossSeal'];
const EXPANDED_RELICS=[...SPECIAL_RELICS,'thornMirror','stoneFold','fernSeed','smallScale','deepScale','bandBridge','twinHammer','wovenBand','keptShell','redGlass','gatePlate','firstStar','lowRibbon','coolBead','shard','tablet','lens','kilnChip'];
const INITIAL_STANDALONE_TIERS={
 echo:1,coil:1,compass:1,shard:1,lowRibbon:1,wovenBand:1,coolBead:1,
 compassPin:2,weaveClasp:2,thornMirror:2,stoneFold:2,smallScale:2,bandBridge:2,twinHammer:2,tablet:2,
 mossSeal:3,lens:3,deepScale:3,firstStar:3,gatePlate:3,redGlass:3
};
// Tier reflects practical impact and the commitment required to realize it.
const STANDALONE_TIERS={
 echo:1,coil:1,compass:1,lowRibbon:1,wovenBand:1,coolBead:1,bandBridge:1,twinHammer:1,
 shard:2,compassPin:2,thornMirror:2,stoneFold:2,smallScale:2,tablet:2,mossSeal:2,lens:2,gatePlate:2,redGlass:2,
 firstStar:3,deepScale:3,weaveClasp:3
};
function standaloneTier(run,id){
 return (run.standaloneTiers===true?INITIAL_STANDALONE_TIERS:STANDALONE_TIERS)[id];
}
function unlockedRelicTier(floor){return floor>=12?3:floor>=7?2:1;}
function tierAllowed(run,id,floor){
 return !run.standaloneTiers||!standaloneTier(run,id)||standaloneTier(run,id)<=unlockedRelicTier(floor);
}
const RELIC_LINES={
 자연:['fernSeed','fernCrown','fernThorn'],화염:['kilnChip','kilnHeart','kilnStar'],보관:['keptShell','keptPearl','keptJoker']
};
const GROWTH_RELICS=Object.fromEntries(Object.values(RELIC_LINES).flatMap(line=>line.slice(1).map((next,i)=>[line[i],next])));
function nextGrowth(r,id){
 if(!r.expandedGrowth&&!['fernSeed','kilnChip'].includes(id))return undefined;
 return GROWTH_RELICS[id];
}
function ownsRelicLine(r,id){
 const line=Object.values(RELIC_LINES).find(line=>line.includes(id));
 return r.relics.includes(id)||Boolean(line?.some(key=>r.relics.includes(key)));
}
function relicOffers(r){return r.relicChoices||(r.offeredRelic?[r.offeredRelic]:[]);}
function firstRelicPending(r){
 return r.firstVictoryRelic&&r.screen==='reward'&&r.kills===1&&!r.relics.length;
}
function relicOnlyOption(option, opensRoute=false){
 return !ADO_RELICS_ACTIVE && Boolean(option.relic) && !opensRoute && !option.heal && !option.card;
}
const ADO_RELICS={
 thornMirror:{name:'가시 거울',icon:'◇',text:'적 행동 뒤 남은 방어 4마다 피해 1을 돌려줍니다.'},
 stoneFold:{name:'겹돌 문장',icon:'◇',text:'턴이 바뀔 때 사라질 방어의 25%를 남깁니다.'},
 fernThorn:{name:'가시수관',icon:'❦',text:'자연 주문은 방어 +3. 이미 방어가 있으면 가시 피해 3도 줍니다.'},
 kilnStar:{name:'화로별',icon:'✦',text:'화염 공격의 기본 피해 +1, 화상 +1. 5·6 눈만 쓴 정상 화염 공격은 기존 화상을 최대 2 소모해 소모량의 두 배만큼 추가 피해를 줍니다.'},
 keptPearl:{name:'달진주',icon:'◈',text:'보관했던 눈으로 주문을 쓰면 방어 +5.'},
 keptJoker:{name:'무지갯빛 진주',icon:'✧',text:'보관했던 눈은 주문 조건에서 조커 한 개로 쓸 수 있습니다. 이 눈으로 주문을 쓰면 방어 +5.'},
 fernSeed:{name:'고사리 씨앗',icon:'◇',text:'자연 주문을 시전하면 방어 +1.'},
 fernCrown:{name:'고사리 화관',icon:'◇',text:'자연 주문을 시전하면 방어 +3.'},
 kilnHeart:{name:'가마 심장',icon:'◇',text:'직접 공격하는 화염 주문의 기본 피해 +1, 화상 +1.'},
 smallScale:{name:'한 칸 저울',icon:'◇',text:'짝수 턴 종료 시 가장 오래된 일반 손패와 미사용 주사위를 각각 최대 하나씩 반대 자원으로 바꿉니다.'},
 deepScale:{name:'뒤집힌 저울',icon:'◇',text:'짝수 턴 종료 시 일반 손패와 미사용 주사위를 모두 반대 자원으로 바꿉니다(추가 공급은 눈 5개·주문 6장까지).'},
 bandBridge:{name:'경계의 다리',icon:'◇',text:'저눈만 쓴 정상 주문 직후 고눈만 쓰는 정상 공격 주문의 기본 피해 +2.'},
 twinHammer:{name:'쌍성 망치',icon:'◇',text:'고눈 두 개를 요구하는 공격을 정상 시전하면 기본 피해 +3.'},
 wovenBand:{name:'버들 팔찌',icon:'◇',text:'저눈 두 개를 요구하는 주문을 정상 시전하면 방어 +3.'},
 keptShell:{name:'별조개',icon:'◇',text:'보관했던 주사위로 주문을 시전하면 방어 +3.'},
 redGlass:{name:'핏빛 유리',icon:'◇',text:'현재 체력이 절반 이하이면 공격 주문의 기본 피해 +2.'},
 gatePlate:{name:'관문 견갑',icon:'◇',text:'정예·중간보스·최종보스 전투 시작 시 방어 +8.'},
 firstStar:{name:'첫별',icon:'◇',text:'각 전투 첫 턴에 주사위 1개를 더 굴립니다.'},
 lowRibbon:{name:'물결 리본',icon:'◇',text:'전투 중 처음 저눈 조건 주문을 정상 시전하면 다음 턴 주문 +1장.'},
 coolBead:{name:'냉각 구슬',icon:'◇',text:'주문으로 불안정을 실제 2 이상 낮추면 방어 +3.'},
 compassPin:{name:'극성침',icon:'↕',text:'전투당 한 번, 조율 1회를 써서 눈을 원하는 방향으로 한 칸 옮깁니다.'},
 weaveClasp:{name:'직조의 매듭',icon:'⌘',text:'매 턴 처음으로 범용 주문을 정상 시전하면 방어 +2. 주사위 1개를 쓰는 임의·홀수·짝수·4 또는 6 주문에 적용됩니다.'},
 mossSeal:{name:'이끼 인장',icon:'❦',text:'적의 직접 공격을 모두 막으면 남은 방어 20마다 체력 1을 회복합니다.'},
 lens:{name:'정밀 보정 렌즈',icon:'⊙',text:'매 턴 조율 횟수 +1. ±1 또는 재굴림을 한 번 더 사용할 수 있다.'},
 echo:{name:'잔향 보존기',icon:'⌁',text:'관측 슬롯에 주사위를 보관하면 방어도 2 획득.'},
 coil:{name:'안정화 코일',icon:'◎',text:'반동의 방어 무시 HP 피해가 4에서 2로 감소.'},
 shard:{name:'학술원의 방패 파편',icon:'⬡',text:'각 전투 첫 턴에 방어도 6 획득.'},
 compass:{name:'마력 측정 나침반',icon:'✧',text:'눈 6을 포함한 공격 카드의 피해 +2.'},
 kilnChip:{name:'가마 유리편',icon:'◇',text:'직접 공격하는 화염 카드의 기본 피해 +1.'},
 indexTab:{name:'서고 교환표',icon:'▤',text:'눈 1·2를 카드로 변환하면 2장을 뽑습니다(남은 카드·손패 한도까지).'},
 tablet:{name:'고대 기록판',icon:'▤',text:'각 전투 첫 턴에 카드 1장 추가 드로우.'},
 zLinelight1:{name:'채광석',icon:'◇',rarity:'일반',text:'빛 공격 카드의 기본 피해 +1. 공격이 없는 빛 카드 시전 시 방어 +1.'},
 zLinelight2:{name:'분광 받침',icon:'◇',rarity:'희귀',text:'채광석 효과 유지. 매 턴 첫 빛 카드 시전 시 조율 +1.'},
 zLinelight3:{name:'여명의 왕관',icon:'◇',rarity:'유니크',text:'분광 받침 효과 유지. 매 턴 첫 빛 카드 시전 시 지불 후 남은 가장 낮은 눈을 6으로 변경.'}
};
