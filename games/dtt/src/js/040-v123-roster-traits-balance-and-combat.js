
(function(){
'use strict';
const VERSION='1.10.25';
const monsters=typeof MONSTER_TYPES!=='undefined'?MONSTER_TYPES:(window.MONSTER_TYPES||[]);
const byName=name=>monsters.find(m=>m&&m.name===name);
const col=c=>String.fromCharCode(65+Number(c||0));
const coord=(r,c)=>`${col(c)}${Number(r)+1}`;
const dirs=[[-1,0],[1,0],[0,-1],[0,1]];
const valid=(r,c)=>Number.isInteger(r)&&Number.isInteger(c)&&r>=0&&r<10&&c>=0&&c<8;
function gameBoard(){try{return typeof board!=='undefined'?board:(window.board||[]);}catch(_){return window.board||[];}}
function liveUnits(){const b=gameBoard(),out=[];for(let r=0;r<b.length;r++)for(let c=0;c<(b[r]||[]).length;c++)for(const u of(b[r][c]?.units||[]))out.push({u,r,c,cell:b[r][c]});return out;}
function getPlayerObj(p){try{return Number(p)===1?p1:p2;}catch(_){return Number(p)===1?window.p1:window.p2;}}
function addIfMissing(spec){let m=byName(spec.name);if(!m){m={...spec};monsters.push(m);}else Object.assign(m,spec);return m;}
function putAbility(name,ability,role){const m=byName(name);if(m){m.specialAbility=ability;if(role)m.role=role;}return m;}

// --- Roster reshuffle: one level-6 spellcaster becomes level 5; one vanilla level-5 fighter becomes level 6.
const rune=byName('실반 룬지기');
if(rune){Object.assign(rune,{level:5,cost:5,atk:7,def:0,move:1,range:2,isSpellcaster:true,icon:'🔮',role:'마법사 · 룬 영창 · 중급 지원',description:'영창: 주 대상과 상하좌우 인접 칸을 각각 독립 판정합니다.',specialAbility:'룬 영창: 공격력의 절반에서 대상 방어력을 뺀 피해를 각 영창 대상 칸에 적용합니다.'});}
const mino=byName('미궁뿔 황소전사');
if(mino){Object.assign(mino,{level:6,cost:6,atk:4,def:1,move:2,range:1,role:'강타형 근접 전사 · 고레벨 기본형',specialAbility:'기본 전투형: 특수 효과 없이 높은 체력과 안정적인 근접 공격을 갖춘 전사.'});}

// --- Proposed new monsters (all enter the shared random ban pool). Stats are fitted to the level budget below.
const NEW_MONSTERS=[
 {level:4,name:'늪안개 주술사',icon:'🪷',atk:4,def:0,move:2,range:2,cost:4,traitBudgetCost:1.25,role:'약화 지원 · 공격권을 늪의 저주로 전환',specialAbility:'늪의 저주: 공격권 1회를 포기하고 사거리 2 이내의 몬스터 1마리를 지정합니다. 50% 확률로 대상의 다음 자기 턴 이동력을 1 줄입니다. 아군도 지정할 수 있으며, 냉기 둔화 면역 대상에는 효과가 없습니다.',abilityId:'swampCurse'},
 {level:4,name:'녹슨검 망령',icon:'👻',atk:4,def:0,move:2,range:1,cost:4,traitBudgetCost:1.25,role:'생명력 흡수 근접 전사',specialAbility:'망령 흡수: 자기 턴에 처음 몬스터에게 실제 HP 피해를 주면 HP 1을 회복합니다(최대 HP 제한).',abilityId:'wraithHeal'},
 {level:5,name:'북방 눈길 사냥꾼',icon:'❄️',atk:5,def:0,move:3,range:1,cost:5,traitBudgetCost:1.5,role:'기동 약화 전사',specialAbility:'서리 상처: 몬스터에게 처음 실제 HP 피해를 줄 때 25% 확률로 대상의 다음 자기 턴 이동력을 1 줄입니다. 냉기 둔화 면역에는 효과가 없습니다.',abilityId:'frostTracker'},
 {level:5,name:'발트하펜 사슬사수',icon:'⛓️',atk:4,def:0,move:2,range:3,cost:5,traitBudgetCost:1.5,role:'원거리 제압 사수',specialAbility:'사슬 화살: 몬스터에게 실제 HP 피해를 주면 25% 확률로 대상의 다음 자기 턴 이동력을 1 줄입니다. 이동 불가 상태로 만들지는 않습니다.',abilityId:'chainArcher'},
 {level:6,name:'드워프 룬방패병',icon:'🔰',atk:5,def:1,move:1,range:1,cost:6,traitBudgetCost:2.0,role:'마법 룬 중갑 수호자',specialAbility:'룬 방벽: 자기 턴마다 처음 받는 몬스터 공격 피해를 1 줄입니다(최소 0).',abilityId:'runeGuard'},
 {level:6,name:'아르케니아 폭풍술사',icon:'⚡',atk:6,def:1,move:2,range:2,cost:6,traitBudgetCost:3.0,role:'연쇄 번개 · 낮은 내구력의 광역 딜러',specialAbility:'연쇄 번개: 몬스터 공격으로 실제 피해를 주면 추가 연쇄를 최대 3회 시도합니다. 각 연쇄 확률은 차례대로 50%, 33.3%, 16.7%입니다. 우선 같은 칸의 아직 맞지 않은 개체를 공격하고, 없으면 상하좌우 인접한 몬스터 중 무작위로 고릅니다. 아군도 맞을 수 있고 연쇄 피해는 1이며 다시 연쇄되지 않습니다.',abilityId:'stormChain'},
 {level:6,name:'절벽날개 와이번',icon:'🪽',atk:6,def:1,move:3,range:1,cost:6,traitBudgetCost:1.5,role:'기동 회피형 비행 괴수',specialAbility:'공중 선회: 직접 몬스터 공격으로 실제 HP 피해를 받을 때마다 독립적으로 25% 확률로 해당 피해 전부를 회피합니다. 횟수 제한은 없고, 럭키스트라이크 HP 피해 1에도 발동합니다. 독·화상·고립·반사 등 간접 피해에는 발동하지 않습니다.',abilityId:'wyvernDodge'},
 {level:7,name:'빙하어깨 거인',icon:'🧊',atk:8,def:1,move:2,range:1,cost:7,traitBudgetCost:3.0,role:'둔화 압박형 중갑 거인',specialAbility:'빙하 강타: 몬스터에게 실제 HP 피해를 주면 대상의 다음 자기 턴 이동력을 1 줄입니다. 냉기 둔화 면역에는 효과가 없습니다.',abilityId:'frostGiant'},
 {level:7,name:'재의 변경 흑기사단장',icon:'🛡️',atk:6,def:2,move:3,range:1,cost:7,traitBudgetCost:2.25,role:'인접 아군 공격력 강화 지휘관',specialAbility:'흑기사의 명령: 전투 중 공격권 1회를 포기하고 상하좌우 인접 아군 1명을 지정해 다음 몬스터 공격에 ATK +1을 부여할 수 있습니다.',abilityId:'allyBuff'},
 {level:7,name:'틈새걸음 검사',icon:'🌀',atk:7,def:1,move:4,range:1,cost:7,traitBudgetCost:0.5,role:'고기동 둔화 저항자',specialAbility:'균열 육체: 냉기·이동력 감소 효과에 면역입니다.',abilityId:'coldImmune'},
 {level:8,name:'불사조 서약기사',icon:'🔥',atk:7,def:1,move:3,range:1,cost:8,traitBudgetCost:5.0,role:'1회 부활형 전선 기사',specialAbility:'불사조의 귀환: 독·고립·일반 공격 등 어떤 피해로든 처음 사망할 때 한 번만 최대 HP의 50%로 부활합니다. 부활 후 다시 사망하면 쓰러집니다.',abilityId:'phoenix'},
 {level:8,name:'아르케니아 거울술사',icon:'🪞',atk:7,def:1,move:1,range:3,cost:8,traitBudgetCost:2.5,role:'영창 반사 마도사',isSpellcaster:true,specialAbility:'거울 반사: 자기 턴마다 처음으로 몬스터 공격 피해를 받으면 공격자에게 방어 무시 피해 1을 되돌립니다. 반사 피해는 연쇄·재반사되지 않습니다.',abilityId:'mirror'},
 {level:8,name:'새벽빛 축복사',icon:'🪽',atk:6,def:2,move:3,range:1,cost:8,traitBudgetCost:1.5,role:'주변 아군을 회복하는 지원자',specialAbility:'천상의 축복: 자기 턴 시작 시 50% 확률로 상하좌우 인접한 아군 중 하나의 HP를 1 회복합니다.',abilityId:'herald'},
 {level:9,name:'재앙날개 와이번',icon:'🐉',atk:10,def:1,move:3,range:2,cost:9,traitBudgetCost:0.0,role:'고위험 화상 돌격 괴수',specialAbility:'재앙의 화상: 자기 턴에 이동한 뒤 몬스터 공격으로 실제 피해를 주면 대상에게 다음 자기 턴 시작에 방어 무시 피해 1을 주는 화상을 1회 부여합니다. 화상은 중첩되지 않습니다.',abilityId:'cataclysmWyvern'},
 {level:9,name:'심연의 대군주',icon:'👁️',atk:8,def:2,move:2,range:1,cost:9,traitBudgetCost:0.0,role:'적 공격 약화형 최상위 지휘 괴수',specialAbility:'심연의 저주: 자기 턴마다 처음 몬스터에게 실제 HP 피해를 주면 대상은 다음 몬스터 공격 1회에 ATK −1을 받습니다(최소 ATK 1).',abilityId:'abyssLord'}
];
for(const spec of NEW_MONSTERS){const m=addIfMissing({...spec,hp:1,maxHp:1,attacks:1,isFusionOnly:false});m.newV123=true;}

// Existing roster abilities adjusted per request. Do not double-charge penalties already paid in earlier versions.
function setTrait(name,cost,credit,ability,props={}){const m=byName(name);if(!m)return null;Object.assign(m,props);m.traitBudgetCost=Number(m.traitBudgetCost||0)+cost;m.traitBudgetCredit=Number(m.traitBudgetCredit||0)+credit;if(ability)m.specialAbility=ability;return m;}
// Mainline existing traits
setTrait('녹슨창 해골병',0.5,0.5,'군단: 플레이어별 최대 6마리, 한 칸의 무리 최대 6마리까지 운용할 수 있습니다. 6마리 동시 소환 비용은 ⭐5입니다.');
setTrait('처마밑 박쥐',0.5,0.5,'작은 몸집: 피해를 받을 때 16.7% 확률로 해당 피해를 완전히 회피합니다. 무리에서는 피격 개체별로 판정합니다.',{evadeChance:1/6});
// Spider poison is a lower-cost, weaker alternative to Poison Warrior: 25% chance, one tick only.
const spider=byName('검은등 독거미');if(spider){spider.traitBudgetCost=0.5;spider.traitBudgetCredit=0;spider.specialAbility='약독: 몬스터 공격으로 실제 HP 피해를 주면 25% 확률로 대상에게 다음 자기 턴 시작 피해 1을 부여합니다. 한 번만 피해를 주며 중첩되지 않습니다. 독가시 전사보다 발동률·지속 피해가 낮습니다.';spider.abilityId='spiderPoison';}
// Small Bat's D6-like 1/6 evasion trades one attack point for a memorable defensive identity.
const smallBat=byName('처마밑 박쥐');if(smallBat){smallBat.atk=1;smallBat.move=2;smallBat.traitBudgetCost=0.75;smallBat.traitBudgetCredit=0.75;}
setTrait('골목길 풋내기 도적',0.5,0.5,null);
setTrait('철니 멧돼지전사',1.0,1.0,'돌진: 이동 명령 한 번으로 이동력을 모두 사용해 직선으로 이동하면 다음 몬스터 공격에 ATK +1을 받습니다. 본진 공격에는 적용되지 않으며, 발동한 자기 턴이 끝날 때까지 사용하지 않으면 사라집니다.');
setTrait('독가시 전사',1.25,0,'독침: 공격이 실제 HP 피해를 주면 대상은 다음 두 번의 자기 턴 시작에 방어 무시 피해 1을 받습니다. 독은 중첩되지 않으며 재적중 시 지속시간만 2턴으로 갱신됩니다.');
setTrait('숲바람 정령',0.75,0,null);
setTrait('벨마르 서약성기사',1.25,0,null);
setTrait('검은서약 기사',1.25,1.0,null);
setTrait('실반 바람 독수리',0.75,0,null);
setTrait('검은망토 암살자',1.25,1.25,null);
setTrait('실반 귀족 궁수',1.25,1.25,null);
setTrait('잿불날개 박쥐',1.5,0,'화염 파편: 같은 칸의 적 무리를 공격할 때, 잿불날개 박쥐의 공격마다 25% 확률로 주 대상 외 다른 적 최대 2체에 방어 무시 피해 1을 줍니다. 연쇄되지 않습니다.',{antiSwarmSplash:{chance:0.25,targets:2,damage:1}});
setTrait('깃발엄니 오크족장',1.5,1.0,'족장의 명령: 전투 중 공격권 1회를 포기하고 사거리 2 이내 아군 1명을 지정해 다음 몬스터 공격에 ATK +1을 부여합니다.',{abilityId:'allyBuff',commandRange:2,atk:5});
// Dog archers gain a three-unit conditional pack bonus instead of an adjacent-ally buff.
const dogs=byName('들개 무리궁수');if(dogs){dogs.atk=1;dogs.specialAbility='무리 사냥: 같은 칸의 들개 무리궁수가 정확히 4마리일 때만, 네 개체가 함께하는 몬스터 공격에서 각 개체의 ATK가 +1 됩니다. 1~3마리일 때는 보너스가 없습니다.';dogs.abilityId='dogPack';dogs.traitBudgetCost=1.5;dogs.traitBudgetCredit=0.5;}
// Iron Bear: lower baseline investment pays for a conditional two-stat awakening.
const bear=byName('실반 무쇠곰');if(bear){bear.atk=Math.max(1,Number(bear.atk||4));bear.traitBudgetCost=2.0;bear.traitBudgetCredit=0;bear.specialAbility='격노: HP가 최대 HP의 절반 이하가 되면 한 번만 ATK +1과 MOV +1을 얻습니다. 전투 중 다시 회복해도 보너스는 사라지지 않습니다.';bear.abilityId='ironBearRage';}
// Troll attack trade-off: less ATK, two monster attacks; the extra attack has a meaningful trait budget.
const troll=byName('쌍도끼 트롤');if(troll){troll.atk=6;troll.attacks=2;troll.traitBudgetCost=3.0;troll.traitBudgetCredit=1.0;troll.specialAbility='쌍타: 기본 공격력 7에서 6으로 낮아지는 대신 턴마다 몬스터 공격을 2회 할 수 있습니다. 추가 공격은 방어력을 각 타격마다 적용받으며, 본진 공격 횟수 제한은 별도 규칙을 따릅니다.';troll.abilityId='doubleStrike';}
// Unlimited adjacent guardian interception, paid with a severe HP reduction through trait budget.
const guardian=byName('실반 고룡 방패기사');if(guardian){guardian.atk=2;guardian.def=2;guardian.move=2;guardian.range=1;guardian.traitBudgetCost=6.25;guardian.traitBudgetCredit=0;guardian.coldImmune=false;guardian.specialAbility='고룡의 호위: 상하좌우로 인접한 아군이 받는 직접 몬스터 공격의 방어 계산 후 피해를 방패기사와 절반씩 나눕니다. 홀수 피해의 남는 1점은 방패기사가 받습니다. 각자에게 배분된 뒤 적용되는 별도 피해 감소 효과는 따로 판정합니다. 독·고립·화상·연쇄·반사 등 지속/특수 피해는 분담하지 않습니다. 횟수 제한은 없으며 방패기사가 쓰러지면 호위도 끝납니다.';guardian.abilityId='dragonGuardian';}
// Siege options are real traits, not just roles.
for(const name of ['드워프 성벽깨미','드워프 거석 투석기']){const m=byName(name);if(m){m.traitBudgetCost=Number(m.traitBudgetCost||0)+1.0;m.specialAbility='공성 투석: 몬스터 및 사거리 내 적 지형(길)을 공격할 수 있습니다. 지형 공격은 75% 확률로 파괴합니다. 몬스터 및 지형을 공격한 뒤 25% 확률로 상하좌우 무작위 한 칸의 몬스터에게 피해 1을 줍니다. 아군도 피해를 입을 수 있습니다. 빈칸이면 피해가 없습니다. 추가 투석은 지형을 파괴하지 않고 연쇄되지 않습니다.';m.abilityId=name==='드워프 거석 투석기'?'skySiege':'siege';}}
// Cold resistance is a small targeted passive on several thematic fire/metal/void units.
for(const name of ['잿불날개 박쥐','아르케니아 잿불술사','지옥불 용군주','태고불꽃의 지배자','드워프 강철파수꾼','금강주먹 골렘','틈새걸음 검사']){
 const m=byName(name);if(!m)continue;m.coldImmune=true;m.traitBudgetCost=Number(m.traitBudgetCost||0)+0.5;
 const prior=m.specialAbility||'기본 전투형';if(!/냉기 둔화 면역/.test(prior))m.specialAbility=`${prior} 냉기 둔화 면역: 이동력 감소 효과를 받지 않습니다.`;
}
// Level-9 trait enhancement. Keep ordinary summon cost at 9 until the hard-to-summon condition is actually specified.
const dragonkin=byName('지옥불 용군주');if(dragonkin){dragonkin.atk=9;dragonkin.traitBudgetCost=0.5;dragonkin.specialAbility=`지옥불 잔향: 몬스터 공격으로 실제 피해를 주면 대상은 다음 자기 턴 시작에 방어 무시 피해 1을 받습니다. 화상은 중첩되지 않습니다. 냉기 둔화 면역.`;dragonkin.abilityId='dragonkinBurn';}
const firelord=byName('태고불꽃의 지배자');if(firelord){firelord.traitBudgetCost=0.5;firelord.specialAbility=`잿불 저주: 자기 턴마다 처음 몬스터에게 실제 HP 피해를 주면 대상은 다음 몬스터 공격 1회에 ATK −1을 받습니다(최소 ATK 1). 냉기 둔화 면역.`;firelord.abilityId='fireLordDebuff';}

// Rebuild stats with level-weighted special-ability costs. Low-level traits cost less; high-level control/resurrection/chain traits cost more.
const levelMult={1:4,2:4,3:3.7,4:3.5,5:3.4,6:3.32,7:3.25,8:3.22,9:3.24};
const TRAIT_LEVEL_WEIGHT={1:0.75,2:0.75,3:0.80,4:0.90,5:1.00,6:1.10,7:1.20,8:1.30,9:0};
function traitWeight(l){return Number(TRAIT_LEVEL_WEIGHT[Number(l)]??1);}
function rawTraitCost(m){return Math.max(0,Number(m?.traitBudgetCost||0)-Number(m?.traitBudgetCredit||0));}
function weightedTraitCost(m){return rawTraitCost(m)*traitWeight(m?.level);}
function statScore(m){const l=Number(m.level)||1,defCost=l>=6?Math.max(0,Number(m.def||0)-1)*1.5:Number(m.def||0)*1.5;const rw=typeof window.v120RangeBudgetCostForMonster==='function'?window.v120RangeBudgetCostForMonster(m):Number(m.range||1);const mw=l<=2?1:l===3?1.5:2;return Number(m.hp||0)+Number(m.atk||0)+defCost+(Number(m.move||1)-1)*mw+rw;}
function targetScore(m){return (Number(m.level)||1)*(levelMult[Number(m.level)]||3);}
function fitBudget(m){if(!m||m.isFusionOnly||m.isSlimeKing)return;const l=Number(m.level)||1;m.cost=l;m.traitBudgetCost=Math.max(0,Number(m.traitBudgetCost||0));m.traitBudgetCredit=Math.min(m.traitBudgetCost,Math.max(0,Number(m.traitBudgetCredit||0)));m.move=Math.max(1,Math.round(Number(m.move)||1));m.range=Math.max(1,Math.min(4,Math.round(Number(m.range)||1)));m.atk=Math.max(1,Math.round(Number(m.atk)||1));const mage=typeof window.v120IsSpellBudgetUnit==='function'?window.v120IsSpellBudgetUnit(m):!!m.isSpellcaster;const defFloor=mage?0:(l>=6?1:0);m.def=Math.max(defFloor,Math.round(Number(m.def)||0));const t=targetScore(m),tax=weightedTraitCost(m),defCost=()=>l>=6?Math.max(0,Number(m.def||0)-1)*1.5:Number(m.def||0)*1.5,movCost=()=> (Number(m.move||1)-1)*(l<=2?1:l===3?1.5:2),rangeCost=()=>typeof window.v120RangeBudgetCostForMonster==='function'?window.v120RangeBudgetCostForMonster(m):Number(m.range||1);for(let guard=0;guard<80;guard++){m.hp=Math.max(1,Math.floor(t-(m.atk+defCost()+movCost()+rangeCost()+tax)+1e-8));m.maxHp=m.hp;if(statScore(m)+tax<=t+1e-8)break;if(m.hp>1){m.hp--;m.maxHp=m.hp;}else if(m.move>1)m.move--;else if(m.atk>1)m.atk--;else if(m.range>1)m.range--;else if(m.def>defFloor)m.def--;else break;}m.maxHp=m.hp;}
// Spellcasters get an explicit budget for the second, independently resolved adjacent-cell attack.
for(const [name,cost] of [['아르케니아 견습술사',1.0],['실반 룬지기',1.5],['아르케니아 전투술사',1.75],['실반 달그늘 궁수',2.0],['아르케니아 잿불술사',2.5]]){const m=byName(name);if(m){m.traitBudgetCost=cost;m.traitBudgetCredit=0;m.isSpellcaster=true;}}
// A lvl-8 bodyguard should feel like a tank without cold immunity. Pay for split-damage protection through the trait budget and a lower attack stat.
const bodyguard=byName('실반 고룡 방패기사');if(bodyguard){bodyguard.atk=2;bodyguard.def=2;bodyguard.move=2;bodyguard.range=1;bodyguard.traitBudgetCost=6.25;bodyguard.traitBudgetCredit=0;bodyguard.coldImmune=false;}
// The bear's rage is a one-time, permanent awakening once HP first drops to half or less; healing cannot retrigger it.
const rageBear=byName('실반 무쇠곰');if(rageBear)rageBear.specialAbility='격노: 피해를 받아 처음으로 HP가 최대 HP의 절반 이하에 도달하면 ATK +1 · MOV +1을 영구 획득합니다. 이후 회복해도 유지되며, 다시 절반 이하로 내려가도 재발동하지 않습니다.';
// Cost audit v1.10.25: set raw ability costs explicitly after older wrappers have accumulated credits.
// Keep credits only for explicit stat trade-offs (small bat/dog/troll) and low-impact identity/utility exceptions (skeleton formation cap, thief split); powerful charge, command, control, and defense abilities pay their net cost.
const FINAL_TRAIT_COSTS={
 '녹슨창 해골병':[0.5,0.5], '처마밑 박쥐':[0.75,0.75], '골목길 풋내기 도적':[0.5,0.5],
 '철니 멧돼지전사':[1.0,0], '독가시 전사':[1.25,0], '검은등 독거미':[0.5,0], '숲바람 정령':[0.75,0],
 '벨마르 서약성기사':[1.25,0], '검은서약 기사':[1.25,0], '실반 바람 독수리':[0.75,0],
 '검은망토 암살자':[1.25,0], '실반 귀족 궁수':[1.25,0], '잿불날개 박쥐':[2.0,0], '깃발엄니 오크족장':[3.0,0],
 '들개 무리궁수':[1.5,0.5], '실반 무쇠곰':[2.0,0], '쌍도끼 트롤':[4.0,1.0], '실반 고룡 방패기사':[6.25,0],
 '아르케니아 견습술사':[1.0,0], '실반 룬지기':[1.5,0], '아르케니아 전투술사':[1.75,0], '실반 달그늘 궁수':[2.0,0],
 '아르케니아 잿불술사':[3.0,0], '드워프 성벽깨미':[1.0,0], '드워프 거석 투석기':[1.0,0],
 '늪안개 주술사':[1.25,0], '녹슨검 망령':[1.25,0], '북방 눈길 사냥꾼':[1.5,0], '발트하펜 사슬사수':[1.5,0],
 '드워프 룬방패병':[2.0,0], '아르케니아 폭풍술사':[3.0,0], '절벽날개 와이번':[1.5,0], '빙하어깨 거인':[3.0,0],
 '재의 변경 흑기사단장':[4.0,0], '틈새걸음 검사':[1.0,0], '불사조 서약기사':[5.0,0], '아르케니아 거울술사':[2.5,0], '새벽빛 축복사':[1.5,0],
 '지옥불 용군주':[1.0,0], '태고불꽃의 지배자':[1.0,0]
};
for(const [name,costPair] of Object.entries(FINAL_TRAIT_COSTS)){const m=byName(name);if(m){m.traitBudgetCost=costPair[0];m.traitBudgetCredit=costPair[1];}}
// Use the same weighted budget for existing and new monsters. Lv9 remains locked to players/AI; fitting here is display/audit-only until its special summoning condition exists.
for(const m of monsters){if(!m||m.isFusionOnly||m.name==='대군체 슬라임')continue;fitBudget(m);}
const phoenixForBudget=byName('불사조 서약기사');if(phoenixForBudget&&Number(phoenixForBudget.hp)<8){phoenixForBudget.traitBudgetCost=Math.max(0,Number(phoenixForBudget.traitBudgetCost||0)-1);fitBudget(phoenixForBudget);}
// Ensure the codex reports weighted special costs rather than treating every level identically.
window.getMonsterBudgetText=function(m){const stat=statScore(m),raw=rawTraitCost(m),tax=weightedTraitCost(m),weight=traitWeight(m?.level),target=targetScore(m);if(Number(m?.level)===9&&!m?.isFusionOnly&&m?.name!=='대군체 슬라임')return `🔒 일반 소환 잠금 · 참고용 스탯 ${(stat+tax).toFixed(1)} / 목표 ${target.toFixed(1)} · 특옵 가중치 0 (해금 전 재검토 필요)`;return `${(stat+tax).toFixed(1)} / 목표 ${target.toFixed(1)} (스탯 ${stat.toFixed(1)} + 특옵 ${tax.toFixed(2)} = 기본 ${raw.toFixed(2)} × 레벨 가중치 ${weight.toFixed(2)})`;};

// Unified special ability status / descriptions on spawned units.
function assignSpawnTrait(u){const m=byName(u?.name);if(!m)return;for(const k of ['abilityId','traitBudgetCost','traitBudgetCredit','coldImmune','antiSwarmSplash','isSpellcaster','specialAbility','description','attacks','commandRange'])if(m[k]!==undefined)u[k]=m[k];if(u.name==='실반 무쇠곰')u.rageAwakened=!!u.rageAwakened;}
const oldFinishAction=typeof window.finishActionAndAutoTransition==='function'?window.finishActionAndAutoTransition:null;
if(oldFinishAction)window.finishActionAndAutoTransition=function(){const r=oldFinishAction.apply(this,arguments);for(const x of liveUnits())if(Number(x.u.owner)===Number(window.currentPlayer||currentPlayer))assignSpawnTrait(x.u);return r;};
const oldReset=typeof window.resetUnitsForPlayer==='function'?window.resetUnitsForPlayer:resetUnitsForPlayer;
window.resetUnitsForPlayer=function(player){const before=liveUnits().filter(x=>Number(x.u.owner)===Number(player)).map(x=>({u:x.u,r:x.r,c:x.c,charge:!!x.u.chargeReady}));const out=oldReset.apply(this,arguments);for(const x of liveUnits()){const u=x.u;if(Number(u.owner)!==Number(player))continue;assignSpawnTrait(u);u.runeGuardUsed=false;u.wyvernDodgeUsed=false;u.mirrorUsed=false;u.wraithHealUsed=false;u.dogPackUsed=false;u.burnProcessedThisTurn=false;u.slowMovementBudgetPenalty=0;u.coldSlowActive=false;if(Number(u.movementSlowTurns||0)>0&&!u.coldImmune){u.remainingMove=Math.max(0,Number(u.move||1)-1);u.slowMovementBudgetPenalty=1;u.coldSlowActive=true;u.movementSlowTurns=Math.max(0,Number(u.movementSlowTurns)-1);logMessage(`❄️ ${u.name}의 이동력이 냉기 효과로 이번 턴 1 감소했습니다.`,Number(player));}else if(u.coldImmune)u.movementSlowTurns=0;}
 for(const x of before){if(x.charge&&x.u.name==='철니 멧돼지전사'&&!x.u.chargeReady)logMessage(`🐗 철니 멧돼지전사의 돌진 보너스가 사용되지 않아 사라졌습니다. (${coord(x.r,x.c)})`,Number(player));}
 return out;};try{resetUnitsForPlayer=window.resetUnitsForPlayer;}catch(_){}
// Slowed movement must not be mistaken for movement already spent when range is reduced after moving.
if(typeof window.v196MovementSpent==='function'){const oldSpent=window.v196MovementSpent;window.v196MovementSpent=function(u){return Math.max(0,Number(oldSpent.apply(this,arguments)||0)-Number(u?.slowMovementBudgetPenalty||0));};try{v196MovementSpent=window.v196MovementSpent;}catch(_){}}

function applySlow(u,source,chance,guaranteed=false){if(!u||Number(u.hp||0)<=0)return false;if(u.coldImmune){logMessage(`❄️ ${u.name} (${u.__v123LastCoord||''})는 냉기 둔화에 면역입니다.`,Number(u.owner));return false;}if(!guaranteed&&Math.random()>=chance)return false;u.movementSlowTurns=Math.max(Number(u.movementSlowTurns||0),1);logMessage(`❄️ ${source}: ${u.name}의 다음 자기 턴 이동력 −1`,Number(u.owner));return true;}
function totalHp(cell){return (cell?.units||[]).reduce((n,u)=>n+Math.max(0,Number(u.hp||0)),0);}
function positionOfUnit(u){return liveUnits().find(x=>x.u===u)||null;}
// DT-019: A new Phoenix life starts without ailments from the previous life.
// Never reset permanent stats, ability-use history, summon counts or action rights here.
function clearPhoenixTemporaryAilments(u){
 if(!u||u.name!=='불사조 서약기사')return;
 u.poisonTurns=0;
 u.burnTurns=0;
 u.movementSlowTurns=0;
 u.attackDebuffTurns=0;
 u.coldSlowActive=false;
 u.slowMovementBudgetPenalty=0;
 u.__v178ImmobilizedThisTurn=false;
}
function restorePhoenixSnapshot(snap,ownerFilter=null){const b=gameBoard();for(const p of snap){if(p.u.name!=='불사조 서약기사'||p.u.phoenixRevived||(ownerFilter!==null&&Number(p.u.owner)!==Number(ownerFilter)))continue;const present=liveUnits().some(x=>x.u===p.u);if(present)continue;if(!valid(p.r,p.c)||!b[p.r]?.[p.c])continue;const origin=b[p.r][p.c];origin.units=origin.units||[];let destination=null;if(origin.units.length<6)destination={cell:origin,r:p.r,c:p.c};else{outer:for(let r=0;r<b.length;r++)for(let c=0;c<(b[r]||[]).length;c++)if(b[r][c]?.type==='path'&&(b[r][c].units||[]).length<3){destination={cell:b[r][c],r,c};break outer;}}if(!destination)continue;p.u.hp=Math.max(1,Math.ceil(Number(p.u.maxHp||p.u.hp||1)*0.5));p.u.maxHp=Number(p.u.maxHp||p.u.hp);p.u.phoenixRevived=true;clearPhoenixTemporaryAilments(p.u);p.u.remainingMove=Number(p.u.move||1);p.u.remainingAttacks=Math.max(0,Number(p.u.attacks||1));p.u.hasMovedThisTurn=false;p.u.hasAttackedThisTurn=false;p.u.actionUsedThisTurn=false;destination.cell.units=destination.cell.units||[];destination.cell.units.push(p.u);if(typeof uniqueMonsterStates!=='undefined')uniqueMonsterStates[p.u.name]={isAlive:true,cooldown:0};logMessage(`🔥 불사조의 귀환: ${p.u.name}이(가) ${coord(destination.r,destination.c)}에서 최대 HP의 50%로 부활했습니다.`,Number(p.u.owner));}}

// --- Damage resolver: guard, Phoenix, runeguard, reflect, status procs, Lifesteal, bear awakening.
const oldDamage=window.v195ApplyDamageToUnit;
if(typeof oldDamage==='function')window.v195ApplyDamageToUnit=function(cell,defender,damage,attacker,player,detailList,tag=''){
 let amount=Math.max(0,Number(damage)||0);if(!defender||amount<=0)return oldDamage.apply(this,arguments);
 let loc=positionOfUnit(defender);
 // Unlimited adjacent guardian interception for direct unit-attack damage; no redirect for DOT/isolation/chain/reflection.
 const damageTag=String(tag||'');const isDirectMonsterAttack=damageTag===''||['일반 공격','주 대상','인접 칸'].includes(damageTag);
 if(isDirectMonsterAttack&&attacker&&defender.name!=='실반 고룡 방패기사'&&!window.__v123Redirecting&&Number(attacker.owner)!==Number(defender.owner)){const b=gameBoard();let found=null;for(const d of dirs){const rr=(loc?.r??-99)+d[0],cc=(loc?.c??-99)+d[1];if(!valid(rr,cc))continue;for(const g of (b[rr][cc].units||[])){if(g.name==='실반 고룡 방패기사'&&Number(g.owner)===Number(defender.owner)&&g.hp>0){found={u:g,r:rr,c:cc,cell:b[rr][cc]};break;}}if(found)break;}if(found){const guardianShare=Math.ceil(amount/2),allyShare=Math.floor(amount/2);logMessage(`🛡️ 고룡의 호위: ${found.u.name} (${coord(found.r,found.c)})와 ${defender.name} (${loc?coord(loc.r,loc.c):'위치 미상'})가 피해 ${amount}를 분담합니다. 방패기사 −${guardianShare}, 대상 −${allyShare}.`,Number(defender.owner));if(detailList)detailList.push(`호위 피해 분담: 총 ${amount} → 방패기사 ${guardianShare}, 대상 ${allyShare} (홀수 잔여 피해는 방패기사 부담)`);const prior=!!window.__v123Redirecting;window.__v123Redirecting=true;try{let targetResult;if(allyShare>0)targetResult=window.v195ApplyDamageToUnit(cell,defender,allyShare,attacker,player,detailList,`${tag||'몬스터 공격'} · 호위 분담 피해 (대상)`);let guardianResult;if(guardianShare>0)guardianResult=window.v195ApplyDamageToUnit(found.cell,found.u,guardianShare,attacker,player,detailList,`${tag||'몬스터 공격'} · 호위 분담 피해 (방패기사)`);return guardianResult===undefined?targetResult:guardianResult;}finally{window.__v123Redirecting=prior;}}
 }
 // DT-031: each direct monster attack that would remove HP gets an independent 25% evade roll.
 // Keep the legacy wyvernDodgeUsed field intact for older saves, but never gate new rolls on it.
 const directWyvernHit=isDirectMonsterAttack||(window.__v123Redirecting&&/호위 분담 피해 \(대상\)/.test(damageTag));
 if(defender.name==='절벽날개 와이번'&&directWyvernHit&&attacker&&Number(attacker.owner)!==Number(defender.owner)&&amount>0&&Math.random()<0.25){logMessage(`🪽 공중 선회: 절벽날개 와이번가 직접 몬스터 공격의 피해를 완전히 회피했습니다.`,Number(defender.owner));if (!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
 const loc=liveUnits().find(entry=>entry.u===defender);
 if(loc){
  const tile=document.querySelector(`#game-grid .cell[data-r="${loc.r}"][data-c="${loc.c}"]`);
  const rect=tile?.getBoundingClientRect();
  if(rect && rect.width>0 && document.getElementById('game-screen')?.classList.contains('active')){
   const arc=document.createElement('i');arc.className='dtt-wyvern-arc';arc.setAttribute('aria-hidden','true');
   Object.assign(arc.style,{left:(rect.left+rect.width*.22)+'px',top:(rect.top+rect.height*.34)+'px',width:rect.width*.52+'px',height:rect.height*.22+'px'});
   document.body.appendChild(arc);setTimeout(()=>arc.remove(),390);
  }
 }
}
if(detailList)detailList.push('공중 선회 25% 회피 · 피해 0');return;}
 if(defender.name==='드워프 룬방패병'&&!defender.runeGuardUsed&&!/독|고립|화상|연쇄|반사|드워프 거석 투석기 파편/i.test(String(tag||''))){defender.runeGuardUsed=true;const before=amount;amount=Math.max(0,amount-1);if(before>amount)logMessage(`🔰 룬 방벽: 드워프 룬방패병가 받는 피해를 ${before-amount} 줄였습니다.`,Number(defender.owner));if(amount<=0){if(detailList)detailList.push('룬 방벽으로 피해 0');return;}}
 // Phoenix revives once from any lethal direct damage which uses this damage function.
 if(defender.name==='불사조 서약기사'&&!defender.phoenixRevived&&amount>=Number(defender.hp||0)){const before=Number(defender.hp||0);defender.phoenixRevived=true;clearPhoenixTemporaryAilments(defender);defender.hp=Math.max(1,Math.ceil(Number(defender.maxHp||before)*0.5));if(detailList)detailList.push(`불사조의 귀환: 치명 피해 ${amount} 대신 HP ${before}에서 ${defender.hp}로 부활`);logMessage(`🔥 불사조의 귀환: 불사조 서약기사가 치명 피해를 견디고 HP ${defender.hp}/${defender.maxHp}로 부활했습니다.`,Number(defender.owner));return;}
 const beforeHp=Number(defender.hp||0),mirrorEligible=defender.name==='아르케니아 거울술사'&&!defender.mirrorUsed&&!window.__v123NoChain&&!window.__v123Reflecting&&attacker&&Number(attacker.owner)!==Number(defender.owner)&&amount>0&&!/독|고립|화상|연쇄|반사|드워프 거석 투석기 파편/i.test(String(tag||''));
 const result=oldDamage.apply(this,[cell,defender,amount,attacker,player,detailList,tag]);
 const afterHp=Number(defender.hp||0),actual=Math.max(0,beforeHp-afterHp);
 if(actual>0&&attacker&&attacker.name==='검은등 독거미'&&defender.hp>0&&Number(defender.poisonTurns||0)<=0&&Math.random()<0.25){defender.poisonTurns=1;logMessage(`🕷️ 검은등 독거미의 약독: ${defender.name}에게 다음 자기 턴 시작 피해 1을 부여했습니다. (25.0%)`,Number(attacker.owner));}
 if(actual>0&&attacker&&attacker.name==='녹슨검 망령'&&!attacker.wraithHealUsed){attacker.wraithHealUsed=true;const old=Number(attacker.hp||0);attacker.hp=Math.min(Number(attacker.maxHp||old),old+1);if(attacker.hp>old)logMessage(`👻 망령 흡수: 녹슨검 망령 HP +${attacker.hp-old} (${attacker.hp}/${attacker.maxHp})`,Number(attacker.owner));}
 if(actual>0&&attacker&&attacker.name==='북방 눈길 사냥꾼'&&!attacker.frostProcUsed){attacker.frostProcUsed=true;applySlow(defender,'서리 상처',0.5,false);}
 if(actual>0&&attacker&&attacker.name==='발트하펜 사슬사수'){applySlow(defender,'사슬 화살',0.25,false);}
 if(actual>0&&attacker&&attacker.name==='빙하어깨 거인'){applySlow(defender,'빙하 강타',1,true);}
 if(actual>0&&defender.name==='실반 무쇠곰'&&!defender.rageAwakened&&Number(defender.hp)>0&&Number(defender.hp)<=Math.ceil(Number(defender.maxHp||1)/2)){defender.rageAwakened=true;defender.atk=Number(defender.atk||1)+1;defender.move=Number(defender.move||1)+1;defender.remainingMove=Math.min(defender.move,Number(defender.remainingMove||0)+1);logMessage(`🐻 격노: 실반 무쇠곰이 HP 절반 이하에서 ATK +1 · MOV +1을 얻었습니다.`,Number(defender.owner));}
 if(actual>0&&mirrorEligible){defender.mirrorUsed=true;const ap=positionOfUnit(attacker);if(ap&&Number(attacker.hp)>0){window.__v123Reflecting=true;try{logMessage(`🪞 거울 반사: 아르케니아 거울술사가 ${attacker.name}에게 방어 무시 피해 1을 되돌립니다.`,Number(defender.owner));window.v195ApplyDamageToUnit(ap.cell,attacker,1,defender,Number(defender.owner),null,'거울 반사');}finally{window.__v123Reflecting=false;}}}
 return result;
};

// --- Turn-start effects: cold slow, burning, resurrection after poison/isolation, aura heal.
const oldBegin=typeof window.beginPlayerTurn==='function'?window.beginPlayerTurn:beginPlayerTurn;
window.beginPlayerTurn=function(player){const phoenix=liveUnits().map(x=>({...x,wasPhoenix:x.u.name==='불사조 서약기사'})).filter(x=>x.wasPhoenix&&!x.u.phoenixRevived);const out=oldBegin.apply(this,arguments);restorePhoenixSnapshot(phoenix,player);
 // One-point burn triggers at the burned unit's next owner turn. It does not chain.
 for(const x of liveUnits().filter(x=>Number(x.u.owner)===Number(player)&&Number(x.u.burnTurns||0)>0)){x.u.burnTurns=0;if(x.u.hp>0)window.v195ApplyDamageToUnit(x.cell,x.u,1,null,Number(player),null,'화상');}
 // Celestial Herald: 50% chance to heal one adjacent ally at the start of its own turn.
 for(const x of liveUnits().filter(x=>Number(x.u.owner)===Number(player)&&x.u.name==='새벽빛 축복사')){if(Math.random()>=0.5)continue;const b=gameBoard(),candidates=[];for(const d of dirs){const r=x.r+d[0],c=x.c+d[1];if(!valid(r,c))continue;for(const u of(b[r][c].units||[]))if(Number(u.owner)===Number(player)&&u.hp<u.maxHp)candidates.push({u,r,c});}if(candidates.length){const t=candidates[Math.floor(Math.random()*candidates.length)];t.u.hp=Math.min(t.u.maxHp,t.u.hp+1);logMessage(`🪽 천상의 축복: ${t.u.name} (${coord(t.r,t.c)}) HP +1 (${t.u.hp}/${t.u.maxHp})`,Number(player));}}
 // Reset once-per-turn trait flags that aren't handled by the classic reset function.
 for(const x of liveUnits().filter(x=>Number(x.u.owner)===Number(player))){x.u.frostProcUsed=false;x.u.cataclysmBurnUsed=false;x.u.dragonkinBurnUsed=false;x.u.fireLordDebuffUsed=false;x.u.abyssDebuffUsed=false;x.u.mirrorUsed=x.u.mirrorUsed||false;}
 return out;};try{beginPlayerTurn=window.beginPlayerTurn;}catch(_){}
const oldIsolation=window.applyIsolationDamage;
if(typeof oldIsolation==='function')window.applyIsolationDamage=function(){const snap=liveUnits().filter(x=>x.u.name==='불사조 서약기사'&&!x.u.phoenixRevived);const out=oldIsolation.apply(this,arguments);restorePhoenixSnapshot(snap,null);return out;};

// --- Resolve attacks: Dog pack, command buff, Abyss/Fire Lord debuff and Storm chain.
const oldResolve=typeof window.resolveUnitAttack==='function'?window.resolveUnitAttack:(typeof resolveUnitAttack==='function'?resolveUnitAttack:null);
function boardSnapshot(){return new Map(liveUnits().map(x=>[x.u,{hp:Number(x.u.hp||0),r:x.r,c:x.c,owner:Number(x.u.owner),cell:x.cell}]));}
function orthogonalCandidates(r,c,hitSet){const b=gameBoard(),out=[];for(const d of dirs){const rr=r+d[0],cc=c+d[1];if(!valid(rr,cc))continue;for(const u of(b[rr][cc].units||[]))if(u.hp>0&&!hitSet.has(u))out.push({u,r:rr,c:cc,cell:b[rr][cc]});}return out;}
function applyStormChain(storm,initialR,initialC,initialHits,owner){let r=initialR,c=initialC;const hitSet=new Set(initialHits||[]);const probs=[0.5,1/3,1/6];for(let i=0;i<3;i++){if(Math.random()>=probs[i])break;let b=gameBoard(),same=(b[r]?.[c]?.units||[]).filter(u=>u.hp>0&&!hitSet.has(u)).map(u=>({u,r,c,cell:b[r][c]})),choices=same.length?same:orthogonalCandidates(r,c,hitSet);if(!choices.length)break;const chosen=choices[Math.floor(Math.random()*choices.length)];hitSet.add(chosen.u);window.__v123NoChain=true;try{logMessage(`⚡ 연쇄 번개 ${i+1}: ${coord(chosen.r,chosen.c)}의 ${chosen.u.name}에게 피해 1 (확률 ${(probs[i]*100).toFixed(1)}%)`,Number(owner));window.v195ApplyDamageToUnit(chosen.cell,chosen.u,1,storm,Number(owner),null,'연쇄 번개');}finally{window.__v123NoChain=false;}r=chosen.r;c=chosen.c;}}
if(oldResolve){window.resolveUnitAttack=function(unit,sr,sc,tr,tc,player=currentPlayer,allowFriendly=false){const b=gameBoard(),src=b[sr]?.[sc],target=b[tr]?.[tc];if(!src||!target)return oldResolve.apply(this,arguments);const base=String(target.type||'').includes('base_');const dist=typeof getAttackDistance==='function'?getAttackDistance(sr,sc,tr,tc,target.type):Math.abs(sr-tr)+Math.abs(sc-tc);
 // DT-025: use the same legal attackers as the downstream attack-context wrapper.
 // A present but ineligible dog (summon-turn, spent attack, out of range) cannot grant Pack Hunt.
 const context=window.__v156AttackContext;
 const actors=(context?.sourceCell===src&&context?.targetCell===target&&Number(context.player)===Number(player)&&Array.isArray(context.actors))
   ?context.actors
   :(src.units||[]).filter(u=>Number(u.owner)===Number(player)&&(!u.isSummonTurn||(!base&&typeof window.v140IsAmbushUnit==='function'&&window.v140IsAmbushUnit(u)))&&getUnitRemainingAttacks(u)>0&&getEffectiveAttackRange(u,target.type)>=dist);const validUnitTarget=!base&&(target.units||[]).some(u=>allowFriendly?Number(u.owner)===Number(player):Number(u.owner)!==Number(player));if(!actors.length)return oldResolve.apply(this,arguments);
 const beforeBoard=boardSnapshot(),beforeTarget=totalHp(target),oldAtk=new Map();const dogStack=!base&&actors.filter(u=>u.name==='들개 무리궁수').length===4;const commandActors=actors.filter(u=>Number(u.commandBuff||0)>0&&!base);const debuffActors=actors.filter(u=>Number(u.attackDebuffTurns||0)>0&&!base);
 for(const a of actors){oldAtk.set(a,Number(a.atk??1));if(dogStack&&a.name==='들개 무리궁수')a.atk=Number(a.atk??1)+1;if(commandActors.includes(a))a.atk=Number(a.atk??1)+1;if(debuffActors.includes(a)&&Number(a.atk)>0)a.atk=Math.max(1,Number(a.atk)-1);}
 // The guardian's presence is announced before the roll resolves.
 if(validUnitTarget){let guard=null;for(const d of dirs){const rr=tr+d[0],cc=tc+d[1];if(!valid(rr,cc))continue;const g=b[rr][cc].units.find(u=>u.name==='실반 고룡 방패기사'&&Number(u.owner)!==Number(player));if(g){guard={u:g,r:rr,c:cc};break;}}if(guard)logMessage(`🛡️ 실반 고룡 방패기사 (${coord(guard.r,guard.c)})가 이 공격의 피해를 인접한 동료와 절반씩 분담할 준비를 합니다. 홀수 피해의 남는 1점은 방패기사가 받습니다.`,Number(player===1?2:1));}
 const storms=actors.find(u=>u.name==='아르케니아 폭풍술사');let result=false;try{result=oldResolve.apply(this,arguments);}finally{for(const [a,atk] of oldAtk)a.atk=atk;}
 if(result&&!base){for(const a of commandActors)a.commandBuff=0;for(const a of debuffActors)a.attackDebuffTurns=0;}
 if(result&&validUnitTarget){const afterTarget=totalHp(target),positive=beforeTarget>afterTarget;const afterBoard=boardSnapshot();const damaged=[];for(const [u,s] of beforeBoard){const now=afterBoard.get(u);if(s.r===tr&&s.c===tc&&(!now||now.hp<s.hp))damaged.push(u);}
   const didDamage=positive||damaged.length>0;
   if(didDamage&&storms&&!window.__v123NoChain){if(!damaged.length){for(const u of(target.units||[]))if(u.hp<Number(beforeBoard.get(u)?.hp||u.hp))damaged.push(u);}applyStormChain(storms,tr,tc,damaged,player);}
   if(didDamage){for(const a of actors){if(a.name==='재앙날개 와이번'&&!a.cataclysmBurnUsed&&a.hasMovedThisTurn){const victim=damaged.find(u=>u.hp>0&&liveUnits().some(x=>x.u===u));if(victim){victim.burnTurns=1;a.cataclysmBurnUsed=true;logMessage(`🔥 재앙의 화상: ${victim.name} (${positionOfUnit(victim)?coord(positionOfUnit(victim).r,positionOfUnit(victim).c):coord(tr,tc)})은(는) 다음 자기 턴 시작에 피해 1을 받습니다.`,Number(player));}}
      if(a.name==='지옥불 용군주'&&!a.dragonkinBurnUsed){const victim=damaged.find(u=>u.hp>0&&liveUnits().some(x=>x.u===u));if(victim){victim.burnTurns=1;a.dragonkinBurnUsed=true;logMessage(`🔥 지옥불 잔향: ${victim.name}은(는) 다음 자기 턴 시작에 방어 무시 피해 1을 받습니다.`,Number(player));}}
      if(a.name==='심연의 대군주'&&!a.abyssDebuffUsed){const victim=damaged.find(u=>u.hp>0&&liveUnits().some(x=>x.u===u));if(victim){victim.attackDebuffTurns=1;a.abyssDebuffUsed=true;logMessage(`👁️ 심연의 저주: ${victim.name}의 다음 몬스터 공격 ATK −1`,Number(player));}}
      if(a.name==='태고불꽃의 지배자'&&!a.fireLordDebuffUsed){const victim=damaged.find(u=>u.hp>0&&liveUnits().some(x=>x.u===u));if(victim){victim.attackDebuffTurns=1;a.fireLordDebuffUsed=true;logMessage(`🔥 잿불 저주: ${victim.name}의 다음 몬스터 공격 ATK −1`,Number(player));}}
   }}
 }
 return result;};try{resolveUnitAttack=window.resolveUnitAttack;}catch(_){}}

// --- Click-target abilities: Swamp Shaman sacrifices an attack, leaders buff an ally's next attack.
let pendingSupport=null;
// Support spends a combat attack and follows the same summon-turn restriction.
function supportCanAct(unit){return !!unit&&Number(unit.hp)>0&&Number(unit.owner)===Number(currentPlayer)&&!unit.isSummonTurn&&!unit.summonedThisTurn&&getUnitRemainingAttacks(unit)>0;}
function supportContextCurrent(p){return !!p&&p.serial===window.__v11086TurnSerial&&p.player===(Number(currentPlayer)===1?p1:p2)&&Number(p.unit.owner)===Number(currentPlayer);}
function beginSupportMode(kind,unit,r,c){if(!supportCanAct(unit))return;pendingSupport={kind,unit,r,c,serial:window.__v11086TurnSerial,player:Number(currentPlayer)===1?p1:p2};activeCombatMode=kind==='swampCurse'?'v123_swamp_curse':'v123_ally_buff';const hint=document.getElementById('card-action-hint');if(hint)hint.innerText=(hint.innerText||'')+`\n\n${kind==='swampCurse'?'대상 몬스터를 선택하세요(사거리 2, 아군/적군 가능).':`사거리 ${Number(unit.commandRange||1)} 이내의 아군을 선택하세요.`}`;document.getElementById('card-action-buttons')?.querySelectorAll('.v123-support-btn').forEach(b=>b.remove());}
const oldOpenCard=typeof window.openMonsterCard==='function'?window.openMonsterCard:(typeof openMonsterCard==='function'?openMonsterCard:null);
if(oldOpenCard){window.openMonsterCard=function(unit,idx,r,c){const out=oldOpenCard.apply(this,arguments);document.getElementById('v123-support-action')?.remove();const buttons=document.getElementById('card-action-buttons');if(!buttons||!unit||phase!=='combat'||Number(unit.owner)!==Number(currentPlayer)||(isAI&&Number(currentPlayer)===2)||!supportCanAct(unit))return out;
 let label=null,kind=null;if(unit.name==='늪안개 주술사'){label='🪷 늪의 저주 (공격권 소모)';kind='swampCurse';}else if(unit.abilityId==='allyBuff'||unit.name==='깃발엄니 오크족장'||unit.name==='재의 변경 흑기사단장'){label='⚔️ 아군에게 공격 명령';kind='allyBuff';}if(!label)return out;const b=document.createElement('button');b.id='v123-support-action';b.className='v123-support-btn';b.type='button';b.textContent=label;b.style.cssText='width:100%;margin-top:6px;background:#7c3aed;color:#fff';b.onclick=()=>beginSupportMode(kind,unit,Number(r),Number(c));buttons.appendChild(b);return out;};try{openMonsterCard=window.openMonsterCard;}catch(_){}}
const oldClick=typeof window.onCellClick==='function'?window.onCellClick:(typeof onCellClick==='function'?onCellClick:null);
// DT-031: target identity is held by object reference, not an index in a possibly reordered stack.
function clearSwampPicker(){document.getElementById('v131-swamp-target-picker')?.remove();}
function cancelSupportSelection(){clearSwampPicker();pendingSupport=null;activeCombatMode=null;document.getElementById('combat-selection-bar').style.display='none';}
function executeSupportChoice(p,r,c,victim){
 const src=gameBoard()[p.r]?.[p.c],target=gameBoard()[r]?.[c];
 const range=p.kind==='swampCurse'?Math.max(1,Number(p.unit.range||2)):Math.max(1,Number(p.unit.commandRange||1));
 const dist=Math.abs(Number(r)-p.r)+Math.abs(Number(c)-p.c);
 if(pendingSupport!==p||!supportContextCurrent(p)||phase!=='combat'||!supportCanAct(p.unit)||
    !src?.units?.includes(p.unit)||Number(p.unit.hp)<=0||getUnitRemainingAttacks(p.unit)<=0||
    !target?.units?.includes(victim)||Number(victim.hp)<=0||dist<1||dist>range||
    (p.kind==='allyBuff'&&Number(victim.owner)!==Number(currentPlayer))){
   clearSwampPicker();alert('대상이나 행동 상태가 바뀌어 능력을 사용하지 않았습니다. 다시 선택하세요.');return false;
 }
 if(p.kind==='swampCurse'&&Number(victim.owner)===Number(currentPlayer)&&
    !confirm('아군에게 늪의 저주를 사용하면 50% 확률로 다음 자기 턴 이동력이 1 감소합니다. 면역 개체에는 효과가 없습니다. 계속하시겠습니까?')){
   clearSwampPicker();return false;
 }
 // Charge the action ONLY after choosing and revalidating this exact living unit.
 p.unit.remainingAttacks=Math.max(0,getUnitRemainingAttacks(p.unit)-1);
 p.unit.hasAttackedThisTurn=true;p.unit.actionUsedThisTurn=true;
 if(p.kind==='swampCurse'){
   if(Math.random()<0.5){
     if(victim.coldImmune||byName(victim.name)?.coldImmune)logMessage(`🪷 늪의 저주: ${victim.name}은(는) 냉기 둔화 면역으로 이동력 감소를 무시했습니다.`,Number(currentPlayer));
     else{victim.movementSlowTurns=1;logMessage(`🪷 늪의 저주 성공: ${victim.name} (${coord(r,c)})의 다음 자기 턴 이동력 −1 (50.0%)`,Number(currentPlayer));}
   }else logMessage(`🪷 늪의 저주 실패: ${victim.name} (${coord(r,c)})는 약화되지 않았습니다. (50.0%)`,Number(currentPlayer));
 }else{victim.commandBuff=1;victim.commandBuffFrom=p.unit.name;logMessage(`⚔️ ${p.unit.name}의 명령: ${victim.name} (${coord(r,c)})의 다음 몬스터 공격 ATK +1`,Number(currentPlayer));}
 cancelSupportSelection();const bar=document.getElementById('combat-selection-bar');if(bar)bar.style.display='none';
 document.getElementById('card-action-buttons')?.querySelectorAll('.v123-support-btn,#v123-support-action').forEach(b=>b.remove());
 renderBoard();updateHUD();scheduleAutoEndIfNoCombatActions();return true;
}
function chooseSwampStackTarget(p,r,c,targets){
 clearSwampPicker();const overlay=document.createElement('div');overlay.id='v131-swamp-target-picker';
 overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','늪의 저주 개체 선택');
 overlay.style.cssText='position:fixed;inset:0;z-index:50000;background:#020617d9;display:flex;align-items:center;justify-content:center;padding:16px';
 const panel=document.createElement('div');panel.style.cssText='background:#101a2e;color:#f8fafc;border:1px solid #94a3b8;border-radius:12px;padding:16px;max-width:440px;width:96%;max-height:84vh;overflow:auto';
 const heading=document.createElement('h3');heading.textContent=`🪷 늪의 저주 — ${coord(r,c)}에서 한 마리 선택`;panel.appendChild(heading);
 const note=document.createElement('p');note.textContent='현재 HP와 상태를 확인해 정확한 개체를 선택하세요. 선택 전에 취소하면 공격권을 소비하지 않습니다.';panel.appendChild(note);
 targets.forEach((u,index)=>{const button=document.createElement('button');button.type='button';button.className='v131-swamp-unit-choice';
 button.style.cssText='display:block;width:100%;margin:8px 0;padding:10px;text-align:left;background:#283b57;color:white;border:1px solid #93c5fd;border-radius:6px;cursor:pointer';
 const flags=[Number(u.movementSlowTurns||0)>0?'둔화 예약':'',u.coldImmune||byName(u.name)?.coldImmune?'냉기 면역':'',getUnitRemainingAttacks(u)<=0?'공격권 없음':''].filter(Boolean).join(' · ')||'상태 이상 없음';
 button.textContent=`${index+1}. ${u.name} [P${u.owner}] · HP ${u.hp}/${u.maxHp||u.hp} · ${flags}`;
 button.onclick=()=>{clearSwampPicker();executeSupportChoice(p,r,c,u);};panel.appendChild(button);});
 const cancel=document.createElement('button');cancel.type='button';cancel.textContent='취소 (공격권 보존)';cancel.style.cssText='margin-top:10px;width:100%;padding:9px;background:#475569;color:#fff;border:0;border-radius:6px';
 cancel.onclick=()=>cancelSupportSelection();panel.appendChild(cancel);overlay.appendChild(panel);document.body.appendChild(overlay);cancel.focus();
}
if(oldClick){window.onCellClick=function(r,c){if(pendingSupport&&phase==='combat'&&['v123_swamp_curse','v123_ally_buff'].includes(activeCombatMode)){
 const p=pendingSupport,src=gameBoard()[p.r]?.[p.c],target=gameBoard()[r]?.[c];
 if(!supportContextCurrent(p)||!src?.units?.includes(p.unit)||!supportCanAct(p.unit)){cancelSupportSelection();return;}
 const dist=Math.abs(Number(r)-p.r)+Math.abs(Number(c)-p.c),range=p.kind==='swampCurse'?Math.max(1,Number(p.unit.range||2)):Math.max(1,Number(p.unit.commandRange||1));
 const targets=(target?.units||[]).filter(u=>Number(u.hp)>0);
 if(!targets.length){alert('대상이 있는 칸을 선택하세요.');return;}
 if(dist<1||dist>range){alert(`사거리 ${range} 이내의 몬스터를 선택하세요.`);return;}
 if(p.kind==='allyBuff'&&targets.every(u=>Number(u.owner)!==Number(currentPlayer))){alert('아군만 강화할 수 있습니다.');return;}
 if(p.kind==='swampCurse'&&targets.length>1){chooseSwampStackTarget(p,r,c,targets);return;}
 const eligible=p.kind==='allyBuff'?targets.filter(u=>Number(u.owner)===Number(currentPlayer)):targets;
 const victim=p.kind==='swampCurse'?eligible[0]:eligible[Math.floor(Math.random()*eligible.length)];
 executeSupportChoice(p,r,c,victim);return;
}
 // Detect a successful cannon or sky-bombardier attack after the existing click handler commits attack actions.
 let siege=null,source=null,beforeAttacks=new Map();if(phase==='combat'&&activeCombatMode==='attack'&&selectedUnitCell){source=gameBoard()[selectedUnitCell.r]?.[selectedUnitCell.c];if(source?.units?.some(u=>['드워프 성벽깨미','드워프 거석 투석기'].includes(u.name)&&Number(u.owner)===Number(currentPlayer))&&gameBoard()[r]?.[c]?.type==='path'){siege={sr:selectedUnitCell.r,sc:selectedUnitCell.c,tr:r,tc:c,owner:Number(currentPlayer)};for(const u of source.units)beforeAttacks.set(u,Number(getUnitRemainingAttacks(u)));}}
 const out=oldClick.apply(this,arguments);
 if(siege&&source){const fired=[...beforeAttacks].filter(([u,n])=>['드워프 성벽깨미','드워프 거석 투석기'].includes(u.name)&&Number(u.owner)===siege.owner&&Number(getUnitRemainingAttacks(u))<n).map(([u])=>u);if(fired.length&&Math.random()<0.25){const bombardier=fired[0];const neighbors=dirs.map(([dr,dc])=>({r:siege.tr+dr,c:siege.tc+dc})).filter(q=>valid(q.r,q.c));const next=neighbors[Math.floor(Math.random()*neighbors.length)],rr=next.r,cc=next.c,cell=gameBoard()[rr][cc],victims=(cell.units||[]).filter(u=>u.hp>0);const name=bombardier.name==='드워프 성벽깨미'?'드워프 성벽깨미 투석 파편':'드워프 거석 투석기 파편';if(victims.length){const victim=victims[Math.floor(Math.random()*victims.length)];logMessage(`🚀 ${name}: ${coord(rr,cc)}의 ${victim.name}에게 추가 피해 1 (25.0%, 아군도 피격 가능)`,siege.owner);window.__v123NoChain=true;try{window.v195ApplyDamageToUnit(cell,victim,1,bombardier,siege.owner,null,name);}finally{window.__v123NoChain=false;}}else logMessage(`🚀 ${name}은 ${coord(rr,cc)}에 떨어졌지만 대상이 없어 피해가 없었습니다.`,siege.owner);}}
 return out;};try{onCellClick=window.onCellClick;}catch(_){}}

// First-turn initialization applies trait fields to newly summoned units, not just roster templates.
const oldStart=typeof window.startGame==='function'?window.startGame:startGame;
window.startGame=function(){clearSwampPicker();pendingSupport=null;const out=oldStart.apply(this,arguments);for(const x of liveUnits())assignSpawnTrait(x.u);return out;};try{startGame=window.startGame;}catch(_){}
// Ensure card / board status displays latest trait information.
const oldRender=typeof window.renderBoard==='function'?window.renderBoard:renderBoard;
window.renderBoard=function(){const out=oldRender.apply(this,arguments);for(const x of liveUnits()){const el=document.querySelector(`#game-grid .cell[data-r="${x.r}"][data-c="${x.c}"]`);if(el&&x.u.coldImmune)el.title=(el.title?el.title+'\n':'')+'냉기 둔화 면역';if(el&&x.u.movementSlowTurns>0)el.title=(el.title?el.title+'\n':'')+'다음 자기 턴 이동력 −1';if(el&&x.u.burnTurns>0)el.title=(el.title?el.title+'\n':'')+'화상: 다음 자기 턴 시작에 피해 1';if(el&&x.u.rageAwakened)el.title=(el.title?el.title+'\n':'')+'격노: ATK +1 · MOV +1';}return out;};try{renderBoard=window.renderBoard;}catch(_){}

// CPU counterpart for attack-consuming support options. It uses the same costs and probabilities as the player abilities.
const oldAICombatWithSupport=window.runAICombatPhase;
if(typeof oldAICombatWithSupport==='function')window.runAICombatPhase=function(){
  if((typeof isAI==='undefined'||isAI)&&window.__qaCPU(currentPlayer)&&(typeof phase!=='undefined'?phase:window.phase)==='combat'){
    const who=Number(currentPlayer),baseRow=who===1?0:9,b=gameBoard();let usedSupport=false;
    const p2=liveUnits().filter(x=>Number(x.u.owner)===who&&supportCanAct(x.u));
    // Use one valid curse per AI combat phase, prioritising an enemy already threatening the human base.
    for(const x of p2){const u=x.u;if(u.name!=='늪안개 주술사'||usedSupport)continue;const candidates=liveUnits().filter(t=>Number(t.u.owner)!==who&&!t.u.coldImmune&&!byName(t.u.name)?.coldImmune&&Number(t.u.hp)>0&&Math.abs(t.r-x.r)+Math.abs(t.c-x.c)<=Math.max(1,Number(u.range||2))&&Number(t.u.movementSlowTurns||0)<=0).sort((a,b)=>(Math.abs(baseRow-a.r)+Math.abs(3.5-a.c))-(Math.abs(baseRow-b.r)+Math.abs(3.5-b.c)));if(!candidates.length)continue;const t=candidates[0];u.remainingAttacks=0;u.hasAttackedThisTurn=true;u.actionUsedThisTurn=true;usedSupport=true;if(Math.random()<0.5){t.u.movementSlowTurns=1;logMessage(`🪷 AI 늪의 저주: ${t.u.name} (${coord(t.r,t.c)})의 다음 자기 턴 이동력 −1 (50.0%)`,2);}else logMessage(`🪷 AI 늪의 저주 실패: ${t.u.name} (${coord(t.r,t.c)})는 약화되지 않았습니다. (50.0%)`,2);break;}
    // If no curse was used, empower the strongest available ally in range for its next attack.
    if(!usedSupport){for(const x of p2){const u=x.u;if(!(u.abilityId==='allyBuff')||getUnitRemainingAttacks(u)<=0)continue;const range=Math.max(1,Number(u.commandRange||1));const candidates=liveUnits().filter(t=>Number(t.u.owner)===who&&t.u!==u&&getUnitRemainingAttacks(t.u)>0&&Number(t.u.commandBuff||0)<=0&&Math.abs(t.r-x.r)+Math.abs(t.c-x.c)<=range).sort((a,b)=>Number(b.u.atk||1)-Number(a.u.atk||1));if(!candidates.length)continue;const t=candidates[0];u.remainingAttacks=0;u.hasAttackedThisTurn=true;u.actionUsedThisTurn=true;t.u.commandBuff=1;t.u.commandBuffFrom=u.name;usedSupport=true;logMessage(`⚔️ AI ${u.name}의 명령: ${t.u.name} (${coord(t.r,t.c)})의 다음 몬스터 공격 ATK +1`,2);break;}}
    if (usedSupport && window.dttWatch.active()) {
      window.dttWatch.note('지원 기술');
      return window.dttWatch.schedule(()=>oldAICombatWithSupport.apply(this,arguments),0);
    }
  }
  return oldAICombatWithSupport.apply(this,arguments);
};try{runAICombatPhase=window.runAICombatPhase;}catch(_){}

// Normalize user-facing terminology without renaming internal identifiers used by combat code.
for(const m of monsters){for(const k of ['name','role','description','specialAbility'])if(typeof m[k]==='string')m[k]=m[k].replace(/스웜/g,'무리');}
const oldVisibleLog=window.logMessage;
if(typeof oldVisibleLog==='function')window.logMessage=function(message,type,...rest){const msg=typeof message==='string'?message.replace(/스웜/g,'무리'):message;return oldVisibleLog.call(this,msg,type,...rest);};try{logMessage=window.logMessage;}catch(_){}
function normalizeVisibleText(root){if(!root)return;const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode()){const n=walker.currentNode;if(!n.parentElement?.closest('script,style,textarea,code'))nodes.push(n);}for(const n of nodes)if(n.nodeValue&&n.nodeValue.includes('스웜'))n.nodeValue=n.nodeValue.replace(/스웜/g,'무리');if(root.nodeType===1){for(const el of [root,...root.querySelectorAll('*')])for(const a of ['title','aria-label','placeholder'])if(el.hasAttribute?.(a)&&el.getAttribute(a).includes('스웜'))el.setAttribute(a,el.getAttribute(a).replace(/스웜/g,'무리'));}}
normalizeVisibleText(document.body);const termObserver=new MutationObserver(records=>{for(const rec of records){if(rec.type==='characterData'&&rec.target.nodeValue?.includes('스웜')&&!rec.target.parentElement?.closest('script,style,textarea,code'))rec.target.nodeValue=rec.target.nodeValue.replace(/스웜/g,'무리');for(const n of rec.addedNodes||[])if(n.nodeType===Node.ELEMENT_NODE)normalizeVisibleText(n);else if(n.nodeType===Node.TEXT_NODE&&n.nodeValue?.includes('스웜')&&!n.parentElement?.closest('script,style,textarea,code'))n.nodeValue=n.nodeValue.replace(/스웜/g,'무리');}});if(document.body)termObserver.observe(document.body,{subtree:true,childList:true,characterData:true});

// Add an explicit special-ability section to the existing rulebook.
const oldRulebook=window.openRulebook;
if(typeof oldRulebook==='function')window.openRulebook=function(){const out=oldRulebook.apply(this,arguments);const el=document.getElementById('rulebook-content');if(el&&!el.querySelector('#v123-rulebook'))el.insertAdjacentHTML('beforeend',`<section id="v123-rulebook"><hr><h3 style="color:#38bdf8">v1.10.24 특수능력·자원·소환 규칙</h3><p>• 무작위 출전 가능 수: Lv.5 5종, Lv.6 4종, Lv.7 4종, Lv.8 3종. Lv.9 일반 몬스터는 소환 조건이 정해질 때까지 완전 잠금이며 무작위 밴 대상이 아닙니다.</p><p>• Lv.4는 양측 합산 종별 경기 누적 최대 3개체이며, 한 번에 최대 2개체까지 가능합니다. 동종 생존 무리가 남아 있을 때만 보충할 수 있고 전멸 후 재소환할 수 없습니다. Lv.5는 플레이어별 종당 경기당 1개체, Lv.6~8은 양측 합산 종당 경기당 1개체입니다. 일반 Lv.9는 직접 소환할 수 없고 대군체 슬라임은 융합 전용입니다. 각 턴의 소환 행동·자원·지형·무리 상한은 별도로 적용됩니다.</p><p>• 늪안개 주술사는 공격권 1회를 포기하고 사거리 2 이내 몬스터에게 50% 확률로 다음 자기 턴 이동력 −1을 시도합니다. AI도 조건이 맞으면 이 능력 또는 지휘관의 공격 명령을 사용합니다.</p><p>• 검은등 독거미의 약독은 25% 확률로 다음 자기 턴 시작 피해 1을 한 번만 부여하며, 독가시 전사의 2턴 독과 중복 강화되지 않도록 별도 저비용 능력으로 구분했습니다.</p><p>• 아르케니아 폭풍술사의 연쇄는 50% → 33.3% → 16.7%, 최대 3회입니다. 각 연쇄 피해 1, 재연쇄 없음, 아군도 대상이 될 수 있습니다.</p><p>• 불사조 서약기사는 독·고립·일반 피해를 포함한 첫 치명 피해에서 HP 50%로 1회 부활합니다.</p><p>• 실반 고룡 방패기사는 상하좌우 인접 아군이 받는 몬스터 공격의 최종 피해를 절반씩 분담합니다. 피해가 홀수이면 남는 1점은 방패기사가 부담합니다. 독·고립·화상·연쇄·반사 등의 특수/지속 피해는 분담하지 않습니다.</p><p>• 드워프 거석 투석기는 지형을 공격한 뒤 25% 확률로 상하좌우 무작위 한 칸의 몬스터에게 피해 1을 줍니다. 추가 투석은 지형을 부수거나 연쇄하지 않습니다.</p><p>• 냉기 둔화 면역: 화염/중갑/공허 계열 일부 몬스터는 이동력 감소를 받지 않습니다.</p><p>• Lv.9 일반 몬스터는 현재 일반 소환·AI 소환·무작위 출전 풀에서 잠깁니다. 대군체 슬라임만 기존 융합 규칙으로 생성할 수 있습니다. 나머지 Lv.9는 별도의 고난도 소환 조건이 설계될 때까지 사용할 수 없습니다.</p></section>`);return out;};

// Version label, balance audit and test data for operator inspection.
document.title='브린홀트의 유희 · v'+VERSION+' OPERATOR';const heading=document.querySelector('h1');if(heading)heading.innerHTML=heading.innerHTML.replace(/1\.10\.\d+/g,VERSION);const ver=document.querySelector('.version');if(ver)ver.textContent='ver. '+VERSION+' OPERATOR';
// Add a readable current-version entry to the in-game changelog.
const v123Changelog=document.getElementById('changelog-box');if(v123Changelog&&!document.getElementById('v123-changelog-entry')){const e=document.createElement('div');e.id='v123-changelog-entry';e.style.cssText='padding:8px 0 12px;border-bottom:1px solid #334155';e.innerHTML='<b>ver. 1.10.23 · 특수능력·소환·출전 풀 밸런스 조정</b><br>• Lv.4 즉시 소환을 연속 제한에서 해제했습니다. 기존 자원/배치 제한과 Lv.5 이상 종별 경기당 소환 제한은 유지합니다.<br>• 실반 룬지기를 Lv.5, 미궁뿔 황소전사를 Lv.6으로 이동하고 스탯 예산을 재계산했습니다.<br>• 중·고레벨 신규 몬스터 15종을 추가했습니다. Lv.5/6/7/8/9의 무작위 출전 수는 각각 5/4/4/3/2종입니다.<br>• 스켈레톤 군단, 처마밑 박쥐 회피, 검은등 독거미 약독, 들개 무리 사냥, 실반 무쇠곰 격노, 트롤 쌍타, 고룡 호위, 공성 투석, 드워프 거석 투석기 파편을 조정했습니다.<br>• 아르케니아 폭풍술사 연쇄, 불사조 50% 부활, 냉기 둔화 면역, 늪안개 주술사 약화, 지휘관 지원을 추가했습니다. AI는 공격권을 소모하는 늪의 저주/지휘관 지원도 조건에 따라 사용합니다.<br>• 사용자 표시의 ‘스웜’을 ‘무리’로 통일했습니다.';v123Changelog.insertBefore(e,v123Changelog.firstChild);}
// v1.10.23: concise patch notes remain available in the rulebook and update history.
window.__v123BalanceAudit=monsters.filter(m=>m&&!m.isFusionOnly&&m.name!=='대군체 슬라임').map(m=>{const stat=statScore(m),raw=rawTraitCost(m),tax=weightedTraitCost(m),locked=Number(m.level)===9;return {name:m.name,level:m.level,statScore:Number(stat.toFixed(2)),traitNet:Number(tax.toFixed(2)),traitBase:Number(raw.toFixed(2)),traitWeight:traitWeight(m.level),total:Number((stat+tax).toFixed(2)),target:Number(targetScore(m).toFixed(2)),locked,withinBudget:locked?null:stat+tax<=targetScore(m)+1e-6};});
window.__v123SpecialAbilityVersion=VERSION;window.__v123TraitWeight=traitWeight;window.__v123StatScore=statScore;window.__v123TargetScore=targetScore;
})();
