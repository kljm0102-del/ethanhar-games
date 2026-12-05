
(function(){
'use strict';
const roster=window.MONSTER_TYPES||(typeof MONSTER_TYPES!=='undefined'?MONSTER_TYPES:null);
if(!Array.isArray(roster))return;
const find=n=>roster.find(m=>m&&m.name===n);
// Low Spirit: trade one movement and one attack point for two durability points.
const spirit=find('숲바람 정령');if(spirit){Object.assign(spirit,{hp:4,maxHp:4,atk:3,move:2});spirit.role='회복 지원 정령';spirit.specialAbility='자연 회복: 자기 턴 시작 시 최대 HP 미만이면 50% 확률로 HP 1을 회복합니다.';}
// Level 4 anti-swarm anchor. Trait is implemented in the damage resolver below.
if(!find('황금 들판 방패지기')){
 const m={level:4,name:'황금 들판 방패지기',icon:'🛡️',hp:8,maxHp:8,atk:2,def:1,move:1,range:1,cost:4,traitBudgetCost:1.5,traitBudgetCredit:0,role:'수호자',specialAbility:'방진: 한 턴에 처음 받는 적 무리의 몬스터 공격 피해를 1 줄입니다(최소 0). 독·화상·고립 피해에는 발동하지 않습니다.',abilityId:'phalanxGuard',attacks:1};
 roster.push(m);
}
// Retaliation shields: reduce HP and ATK by one; each individual eligible attacker object has a 1/6 roll.
for(const n of ['로스반트 큰방패병','드워프 뿔방패병','로스반트 용비늘 기사']){const m=find(n);if(m){m.hp=Math.max(1,Number(m.hp||1)-1);m.maxHp=m.hp;m.atk=Math.max(1,Number(m.atk||1)-1);m.traitBudgetCost=Number(m.traitBudgetCost||0)+0.75;m.specialAbility=`반격 방패: 기본 사거리 1인 적의 몬스터 공격을 받으면 공격권을 사용한 공격에 한해, 공격자에게 방어 무시 피해 1을 16.7% 확률로 반사합니다. 무리 공격은 공격 개체마다 별도로 판정하며, 반사 피해로 공격자가 쓰러질 수 있습니다. 반사 피해는 다시 반사되지 않습니다.`;m.abilityId='shieldReflect';}}
// Level 2 charge regenerates +0.75, preserving fractional remainder.
try{if(typeof CHARGE_REGEN!=='undefined')CHARGE_REGEN[2]=0.75;}catch(_){}
// Add monster category data for codex filtering/sorting, without replacing existing labels.
const categories={
 '녹슨창 해골병':'무리 사냥','골목길 풋내기 도적':'검은망토 암살자','이슬방울 슬라임':'밸런스','녹슨칼 고블린':'밸런스','끈적늪 슬라임':'독성','들개 무리궁수':'무리 사냥','뼈활 오크궁수':'궁수','철니 멧돼지전사':'돌격병','검은등 독거미':'독성','아쉬란 길잡이':'궁수','잿갈기 늑대기수':'기마병','실반 숲지기 궁수':'궁수','잿불날개 박쥐':'기동병','검은망토 암살자':'검은망토 암살자','철갑 병사':'수호자','숲바람 정령':'지원','그늘송곳니 늑대':'검은망토 암살자','독가시 전사':'독성','황금 들판 방패지기':'수호자','로스반트 큰방패병':'수호자','발트하펜 계약창병':'보병','드워프 쇠활사수':'궁수','드워프 성문 골렘':'수호자','늪비늘 창전사':'밸런스','미궁뿔 황소전사':'돌격병','실반 바람 독수리':'기동병','서리등 땅벌레':'밸런스','아르케니아 전투술사':'마법사','깃발엄니 오크족장':'지휘관','검은서약 기사':'검은망토 암살자','이끼바위 골렘':'수호자','드워프 뿔방패병':'수호자','철엄니 코끼리기병':'기마병','실반 달그늘 궁수':'기마궁수','쌍도끼 트롤':'강습병','아르케니아 잿불술사':'마법사','로스반트 철갑기병':'기마병','로스반트 용비늘 기사':'기마병','드워프 성벽깨미':'공성무기','드워프 거석 투석기':'공성무기','새벽빛 축복사':'지원'};
for(const m of roster){if(!m.category)m.category=categories[m.name]||(/마법|사제|마도/.test(m.name)?'마법사':/궁수|사수/.test(m.name)?'궁수':/방패|골렘|수호/.test(m.name)?'수호자':/기병|기수|기사/.test(m.name)?'기마병':'밸런스');}
// Combat hook: reflection applies only to direct monster attacks by range-1 attackers; exclude chained/periodic/reflection damage.
const oldDamage=window.v195ApplyDamageToUnit;
if(typeof oldDamage==='function'&&!oldDamage.__v155ShieldReflect){
 const wrapped=function(cell,defender,damage,attacker,player,detailList,tag=''){
   const direct=!/독|고립|화상|연쇄|반사|天공 투석 파편|天공 투석 파편|드워프 거석 투석기 파편|회복/i.test(String(tag||''));
   const shield=defender&&['로스반트 큰방패병','드워프 뿔방패병','로스반트 용비늘 기사'].includes(defender.name);
   const eligible=shield&&attacker&&Number(attacker.owner)!==Number(defender.owner)&&Number(attacker.range||1)===1&&direct&&Number(damage)>0&&!window.__v155Reflecting;
   const result=oldDamage.apply(this,arguments);
   if(eligible&&Math.random()<1/6){const pos=(typeof positionOfUnit==='function')?positionOfUnit(attacker):null;if(pos&&Number(attacker.hp)>0){window.__v155Reflecting=true;try{if(detailList)detailList.push(`${defender.name} 반격 방패: 16.7% 성공 · ${attacker.name}에게 방어 무시 피해 1`);if(typeof logMessage==='function')logMessage(`🛡️ ${defender.name}의 반격 방패 발동! ${attacker.name}에게 방어 무시 피해 1을 반사했습니다. (16.7%)`,Number(defender.owner));window.v195ApplyDamageToUnit(pos.cell,attacker,1,defender,Number(defender.owner),detailList,'반사 피해');}finally{window.__v155Reflecting=false;}}}
   return result;
 };
 wrapped.__v155ShieldReflect=true;window.v195ApplyDamageToUnit=wrapped;try{v195ApplyDamageToUnit=wrapped;}catch(_){}
}
// Phalanx Guard is resolved per attack action in the later v1.10.56
// attack-context damage handler (systems/62). The obsolete once-per-turn
// damage hook and phalanxGuardUsed state must not run alongside that handler:
// otherwise an attacker carrying swarm-count metadata is deducted twice.
// Legacy saved phalanxGuardUsed values are harmless and are not consulted.
// Heavenly Herald: 50% choose an injured adjacent ally; if none, heal self. When ally is healed, 50% additional self-heal.
const herald=find('새벽빛 축복사');if(herald){herald.atk=Math.max(1,Number(herald.atk||6)-1);herald.specialAbility='천상의 축복: 자기 턴 시작 시 50% 확률로 상하좌우 인접한 부상당한 아군 한 명의 HP를 1 회복합니다. 인접한 부상당한 아군이 없다면 자신을 회복합니다. 아군을 회복했다면 추가로 50% 확률로 자신도 HP 1을 회복합니다.';}
const oldHeraldBegin=window.beginPlayerTurn;
if(typeof oldHeraldBegin==='function'&&!oldHeraldBegin.__v155Herald){const w=function(player){const hidden=[];for(const x of (typeof liveUnits==='function'?liveUnits():[]))if(x.u.name==='새벽빛 축복사'){hidden.push([x.u,x.u.name]);x.u.name='__v155_hidden_herald__';}let out;try{out=oldHeraldBegin.apply(this,arguments);}finally{for(const [u,n] of hidden)u.name=n;}const dirs2=typeof dirs!=='undefined'?dirs:[[1,0],[-1,0],[0,1],[0,-1]];const b=typeof gameBoard==='function'?gameBoard():null;const validFn=typeof valid==='function'?valid:(r,c)=>!!b?.[r]?.[c];const live=typeof liveUnits==='function'?liveUnits():[];for(const x of live.filter(x=>Number(x.u.owner)===Number(player)&&x.u.name==='새벽빛 축복사')){if(Math.random()>=0.5)continue;const candidates=[];for(const d of dirs2){const r=x.r+d[0],c=x.c+d[1];if(!validFn(r,c))continue;for(const u of (b?.[r]?.[c]?.units||[]))if(Number(u.owner)===Number(player)&&u.hp<u.maxHp)candidates.push({u,r,c});}let healedAlly=false;if(candidates.length){const t=candidates[Math.floor(Math.random()*candidates.length)];t.u.hp=Math.min(t.u.maxHp,t.u.hp+1);healedAlly=true;if(typeof logMessage==='function')logMessage(`🪽 천상의 축복: ${t.u.name} (${typeof coord==='function'?coord(t.r,t.c):''}) HP +1 (${t.u.hp}/${t.u.maxHp})`,Number(player));}else{const u=x.u;const before=u.hp;u.hp=Math.min(u.maxHp,u.hp+1);if(u.hp>before&&typeof logMessage==='function')logMessage(`🪽 천상의 축복: 인접한 부상당한 아군이 없어 새벽빛 축복사 자신을 회복했습니다. HP +1 (${u.hp}/${u.maxHp})`,Number(player));}if(healedAlly&&Math.random()<0.5){const u=x.u,before=u.hp;u.hp=Math.min(u.maxHp,u.hp+1);if(u.hp>before&&typeof logMessage==='function')logMessage(`✨ 천상의 잔광: 아군 회복 후 새벽빛 축복사도 HP +1 (${u.hp}/${u.maxHp})`,Number(player));}}return out;};w.__v155Herald=true;window.beginPlayerTurn=w;try{beginPlayerTurn=w;}catch(_){}}
// Best-effort codex category filter option update.
const filter=document.getElementById('v201-roster-category');if(filter){for(const c of [...new Set(roster.map(m=>m.category).filter(Boolean))].sort()){if(![...filter.options].some(o=>o.value===c)){const o=document.createElement('option');o.value=c;o.textContent=c;filter.appendChild(o);}}}
window.__v155BalanceAudit={version:'1.10.55',level2ChargeRegen:0.75,lowSpirit:{hp:4,atk:3,move:2},newMonster:'황금 들판 방패지기',shieldReflectChance:1/6,categoryCount:new Set(roster.map(m=>m.category)).size};
try{if(typeof window.renderBoard==='function')window.renderBoard();}catch(_){}
})();
