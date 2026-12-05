
(function(){
'use strict';
const VERSION='1.10.56';
const roster=(typeof MONSTER_TYPES!=='undefined'&&Array.isArray(MONSTER_TYPES))?MONSTER_TYPES:(Array.isArray(window.MONSTER_TYPES)?window.MONSTER_TYPES:[]);
if(!roster.length){window.__v156Audit={version:VERSION,loaded:false,reason:'MONSTER_TYPES unavailable'};return;}
const find=name=>roster.find(m=>m&&m.name===name);
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const levelMult={1:4,2:4,3:3.7,4:3.5,5:3.4,6:3.32,7:3.25,8:3.22,9:3.24};
const traitWeight={1:.75,2:.75,3:.8,4:.9,5:1,6:1.1,7:1.2,8:1.3,9:0};
function rangeCost(m){try{if(typeof window.v120RangeBudgetCostForMonster==='function')return Number(window.v120RangeBudgetCostForMonster(m));}catch(_){}const r=Math.max(1,Number(m.range)||1),l=Number(m.level)||1;return r*(l<=3?1:l<=5?1.5:2)+(r>=3?1:0)+(r>=4?2:0);}
function rawTrait(m){return Math.max(0,Number(m.traitBudgetCost||0)-Number(m.traitBudgetCredit||0));}
function budgetHP(m,minHP=1){
 const l=Number(m.level)||1,t=l*(levelMult[l]||3),tax=rawTrait(m)*(traitWeight[l]??1),defCost=l>=6?Math.max(0,Number(m.def||0)-1)*1.5:Number(m.def||0)*1.5,movCost=(Math.max(1,Number(m.move)||1)-1)*(l<=2?1:l===3?1.5:2),rc=rangeCost(m);
 const raw=Math.floor(t-(Number(m.atk||1)+defCost+movCost+rc+tax)+1e-8);
 m.hp=Math.max(minHP,raw);m.maxHp=m.hp;
 return {raw,hp:m.hp,target:t,used:m.hp+Number(m.atk||1)+defCost+movCost+rc+tax};
}
// Preserve each low-level unit's budget, but assign an intentional battlefield role instead of copying one generic stat line.
const profiles={
 '녹슨창 해골병':{atk:1,def:0,move:1,range:1,role:'무리 보병 · 다수 전개'},
 '골목길 풋내기 도적':{atk:2,def:0,move:1,range:1,role:'기동형 도적 · 개체 분리'},
 '이슬방울 슬라임':{atk:1,def:1,move:1,range:1,role:'저공격 방어형 · 낮은 이동력'},
 '이끼모자 정찰꾼':{atk:1,def:0,move:2,range:1,role:'정찰·기동형'},
 '주머니돌 투척꾼':{atk:1,def:0,move:1,range:2,role:'단거리 투척수'},
 '처마밑 박쥐':{atk:1,def:0,move:2,range:1,role:'회피형 기동병'},
 '변경 견습 사냥꾼':{atk:1,def:0,move:2,range:2,role:'기동 사냥꾼 · 약한 원거리 견제'},
 '녹슨칼 고블린':{atk:2,def:0,move:2,range:1,role:'균형형 보병'},
 '끈적늪 슬라임':{atk:2,def:0,move:1,range:1,role:'느린 근접 압박형'},
 '들개 무리궁수':{atk:1,def:0,move:1,range:3,role:'무리 사냥 궁수 · 4개체 협공'},
 '아르케니아 견습술사':{atk:3,def:0,move:1,range:2,role:'영창형 마법사 · 낮은 이동력'},
 '가시활 고블린':{atk:2,def:0,move:1,range:2,role:'저기동 궁수'},
 '갱도 코볼트 창병':{atk:2,def:0,move:2,range:1,role:'기동 보병 · 창병'},
 '진흙등 두꺼비':{atk:1,def:1,move:1,range:1,role:'수비형 · 저공격 탱커'},
 '소매칼 투척도적':{atk:1,def:0,move:2,range:2,role:'기동 투척수'},
 '뼈활 오크궁수':{atk:3,def:0,move:2,range:2,role:'공격형 궁수 · 중간 사거리'},
 '철니 멧돼지전사':{atk:2,def:0,move:2,range:1,role:'돌격병 · 돌진 준비형'},
 '검은등 독거미':{atk:3,def:0,move:3,range:1,role:'독성 검은망토 암살자 · 근접 기동'},
 '아쉬란 길잡이':{atk:2,def:0,move:3,range:2,role:'기동 정찰 사수'},
 '잿갈기 늑대기수':{atk:2,def:0,move:3,range:1,role:'기마 돌격병 · 기동·내구 균형'},
 '실반 숲지기 궁수':{atk:2,def:0,move:2,range:2,role:'안정형 궁수 · 낮은 이동력'},
 '잿불날개 박쥐':{atk:2,def:0,move:3,range:1,role:'기동형 무리 파괴자 · 화염 파편'}
};
const minimumHP={'녹슨창 해골병':2,'끈적늪 슬라임':3,'녹슨칼 고블린':3,'가시활 고블린':3,'갱도 코볼트 창병':3,'소매칼 투척도적':3,'뼈활 오크궁수':3,'철니 멧돼지전사':3,'검은등 독거미':2,'아쉬란 길잡이':3,'잿갈기 늑대기수':4,'실반 숲지기 궁수':4,'잿불날개 박쥐':2,'아르케니아 견습술사':2,'들개 무리궁수':2};
const statAudit={};
for(const [name,p] of Object.entries(profiles)){
 const m=find(name);if(!m)continue;
 Object.assign(m,{atk:p.atk,def:p.def,move:p.move,range:p.range,role:p.role,cost:Number(m.level)});
 const prior=Number(m.traitBudgetCost||0)-Number(m.traitBudgetCredit||0);
 const res=budgetHP(m,minimumHP[name]||1);
 // Do not allow non-glass-cannon profiles to keep over-budget attack/mobility if the minimum HP floor forces an extreme excess.
 // The listed profiles have been selected so only deliberate Lv.1 DEF trade-off and trait-heavy Lv.2/3 roles can exceed by a small amount.
 statAudit[name]={level:m.level,hp:m.hp,atk:m.atk,def:m.def,move:m.move,range:m.range,weightedAbilityCost:Math.max(0,prior)*(traitWeight[Number(m.level)]??1),scoreEstimate:Number(res.used.toFixed(2)),target:Number(res.target.toFixed(2))};
}
// Specific durability fix requested for the Lv.4 healing spirit; range 2 is preserved from the in-game stat line.
const spirit=find('숲바람 정령');if(spirit){Object.assign(spirit,{hp:4,maxHp:4,atk:3,def:0,move:2,range:2,role:'지원 · 회복형 정령',specialAbility:'자연 회복: 자기 턴 시작 시 최대 HP 미만이면 50% 확률로 HP 1을 회복합니다.'});statAudit['숲바람 정령']={level:4,hp:4,atk:3,def:0,move:2,range:2,manualRoleTrade:true};}
// Level 4 anti-swarm tank. It is added late in prior builds, so explicitly give it a complete, summonable record.
let phalanx=find('황금 들판 방패지기');
if(!phalanx){phalanx={level:4,name:'황금 들판 방패지기',icon:'🛡️',hp:8,maxHp:8,atk:2,def:1,move:1,range:1,cost:4,attacks:1};roster.push(phalanx);}
Object.assign(phalanx,{level:4,cost:4,hp:8,maxHp:8,atk:2,def:1,move:1,range:1,traitBudgetCost:1.5,traitBudgetCredit:0,role:'수호자 · 위니덱 대응 탱커',specialAbility:'진형 방어: 한 번의 적 무리 공격에서 첫 번째 공격 개체의 피해는 그대로 받지만, 같은 공격 행동의 두 번째 공격 개체부터 받는 일반 공격 피해를 각각 1 줄입니다(최소 0). 독·화상·고립·연쇄·반사 피해에는 발동하지 않습니다.',abilityId:'phalanxGuard',attacks:1,category:'수호자'});
// The three shield units already had their HP/ATK reduced once in v1.10.55. Keep the final values and avoid a second subtraction.
const shieldStats={
 '로스반트 큰방패병':{hp:7,atk:2,def:1,move:1,range:1,level:4},
 '드워프 뿔방패병':{hp:10,atk:3,def:2,move:2,range:1,level:6},
 '로스반트 용비늘 기사':{hp:10,atk:5,def:2,move:2,range:1,level:7}
};
for(const [name,stats] of Object.entries(shieldStats)){
 const m=find(name);if(!m)continue;
 // Keep any pre-existing fitted HP if different; only clamp the requested one-point reduction to the roster's actual expected final values.
 Object.assign(m,{...stats,maxHp:stats.hp,cost:stats.level,traitBudgetCost:Math.max(Number(m.traitBudgetCost||0),.75),traitBudgetCredit:0,role:name==='로스반트 용비늘 기사'?'기마병 · 반격 수호자':'수호자 · 반격 방패',specialAbility:'반격 방패: 기본 사거리가 1인 적의 몬스터 공격으로 피해를 받으면, 공격권을 사용한 공격에 한해 16.7% 확률로 공격자에게 방어 무시 피해 1을 반사합니다. 무리 공격은 공격 개체마다 별도로 판정하며, 반사 피해로 공격자가 쓰러질 수 있습니다. 반사 피해는 다시 반사되지 않습니다.',abilityId:'shieldReflect'});
}
// Charge labels and roster roles are consistent with the requested taxonomy.
const roleMap={
 '녹슨창 해골병':'무리 사냥','골목길 풋내기 도적':'기동병','이슬방울 슬라임':'수호자','이끼모자 정찰꾼':'기동병','주머니돌 투척꾼':'투척수','처마밑 박쥐':'기동병','변경 견습 사냥꾼':'궁수',
 '녹슨칼 고블린':'보병','끈적늪 슬라임':'독성','들개 무리궁수':'무리 사냥','아르케니아 견습술사':'영창','가시활 고블린':'궁수','갱도 코볼트 창병':'보병','진흙등 두꺼비':'수호자','소매칼 투척도적':'투척수',
 '뼈활 오크궁수':'궁수','철니 멧돼지전사':'돌격병','검은등 독거미':'독성','아쉬란 길잡이':'기동병','잿갈기 늑대기수':'기마병','실반 숲지기 궁수':'궁수','잿불날개 박쥐':'기동병',
 '검은망토 암살자':'검은망토 암살자','철갑 병사':'수호자','숲바람 정령':'지원','그늘송곳니 늑대':'검은망토 암살자','독가시 전사':'독성','황금 들판 방패지기':'수호자','로스반트 큰방패병':'수호자','발트하펜 계약창병':'보병','드워프 쇠활사수':'궁수',
 '드워프 성문 골렘':'수호자','늪비늘 창전사':'보병','미궁뿔 황소전사':'돌격병','실반 바람 독수리':'기동병','서리등 땅벌레':'제어병','아르케니아 전투술사':'영창','깃발엄니 오크족장':'지휘관','검은서약 기사':'검은망토 암살자','이끼바위 골렘':'수호자',
 '드워프 뿔방패병':'수호자','철엄니 코끼리기병':'기마병','실반 달그늘 궁수':'영창','쌍도끼 트롤':'강습병','아르케니아 잿불술사':'영창','로스반트 철갑기병':'기마병','로스반트 용비늘 기사':'기마병','드워프 성벽깨미':'공성무기','드워프 거석 투석기':'공성무기','새벽빛 축복사':'지원',
 '늪안개 주술사':'지원','녹슨검 망령':'검은망토 암살자','북방 눈길 사냥꾼':'기동병','발트하펜 사슬사수':'궁수','드워프 룬방패병':'수호자','아르케니아 폭풍술사':'마법사','절벽날개 와이번':'비행 기동병','빙하어깨 거인':'강습병','재의 변경 흑기사단장':'지휘관','틈새걸음 검사':'기동병','불사조 서약기사':'수호자','아르케니아 거울술사':'영창','재앙날개 와이번':'비행 돌격병','심연의 대군주':'지휘관',
 '바위등 바실리스크':'돌격병','실반 무쇠곰':'수호자','아쉬란 바람사수':'기동병','실반 룬지기':'영창','드워프 강철파수꾼':'수호자','흉터가죽 트롤':'강습병','금강주먹 골렘':'수호자','실반 고룡 방패기사':'수호자','검은갑주 집행자':'검은망토 암살자','태고불꽃의 지배자':'마법사','지옥불 용군주':'비행 돌격병'
};
for(const m of roster){
 if(!m||m.isFusionOnly||m.name==='대군체 슬라임')continue;
 m.category=roleMap[m.name]||(m.isSpellcaster?'영창':/독|산성|독침|거미/.test(`${m.name} ${m.role||''}`)?'독성':/궁수|사수|사냥꾼/.test(`${m.name} ${m.role||''}`)?'궁수':/투석|화포|공성/.test(`${m.name} ${m.role||''}`)?'공성무기':/방패|골렘|철갑|수호/.test(`${m.name} ${m.role||''}`)?'수호자':/기병|기수|기사/.test(`${m.name} ${m.role||''}`)?'기마병':/사제|회복|지원/.test(`${m.name} ${m.role||''}`)?'지원':'밸런스');
}
// Correct charge recovery through the public turn-transition boundary. The old +1 constant was local to another IIFE,
// so assigning CHARGE_REGEN[2] in v1.10.55 did not change the actual pool update.
const oldEnd=window.endCombatPhase||(typeof endCombatPhase==='function'?endCombatPhase:null);
if(typeof oldEnd==='function'&&!oldEnd.__v156Charge075){
 const wrappedEnd=function(){
  const beforePlayer=Number(typeof currentPlayer!=='undefined'?currentPlayer:(window.currentPlayer||1));
  const nextPlayer=beforePlayer===1?2:1;
  const pool=window.__v1110ChargePools;
  const beforeLv2=Number(pool?.[nextPlayer]?.[2]??4);
  let p1hp=Infinity,p2hp=Infinity;try{p1hp=Number(p1.hp);p2hp=Number(p2.hp);}catch(_){}
  const result=oldEnd.apply(this,arguments);
  const afterPlayer=Number(typeof currentPlayer!=='undefined'?currentPlayer:(window.currentPlayer||beforePlayer));
  let alive=true;try{alive=Number(p1.hp)>0&&Number(p2.hp)>0;}catch(_){}
  if(alive&&afterPlayer===nextPlayer&&beforePlayer!==afterPlayer&&window.__v1110ChargePools?.[nextPlayer]){
   window.__v1110ChargePools[nextPlayer][2]=Math.min(4,beforeLv2+(window.__qaCharge2??.75));
   window.__v156ChargeAudit={lastPlayer:nextPlayer,before:beforeLv2,after:window.__v1110ChargePools[nextPlayer][2],regen:.75};
  }
  refreshChargeLabel();return result;
 };
 wrappedEnd.__v156Charge075=true;window.endCombatPhase=wrappedEnd;try{endCombatPhase=wrappedEnd;}catch(_){}
}
function refreshChargeLabel(){
 const pools=window.__v1110ChargePools;const panel=document.getElementById('v1110-charge-display');
 if(panel&&pools){const who=Number(typeof currentPlayer!=='undefined'?currentPlayer:(window.currentPlayer||1))===2?2:1;let html=panel.innerHTML;
  html=html.replace(/(Lv\.1\s*<b>)[^<]*(<\/b>\s*\()\+1\.5(\/내 턴\))/,'$1'+`${Number(pools[who]?.[1]??5)}/5`+'$2+1.5$3');
  html=html.replace(/(Lv\.2\s*<b>)[^<]*(<\/b>\s*\()\+1(\/내 턴\))/,'$1'+`${Number(pools[who]?.[2]??4)}/4`+'$2+0.75$3');
  if(!/Lv\.2[^<]*<b>[^<]*<\/b>/.test(html))html=html.replace(/\+1\/내 턴/g,'+0.75/내 턴');
  panel.innerHTML=html;
 }
 for(const el of document.querySelectorAll('#summon-cost-preview,#rulebook-content,#changelog-box')){
  if(el.innerHTML&&(/Lv\.2|Lv\.2 충전/.test(el.innerHTML)))el.innerHTML=el.innerHTML.replace(/(Lv\.2[^<\n]{0,100}?)(\+1(?:\/내 턴|\s*\/\s*턴|\s*회복))/g,'$1+0.75$2'.replace('+0.75+1','+0.75'));
 }
}
const oldUpdateHUD=window.updateHUD||(typeof updateHUD==='function'?updateHUD:null);
if(typeof oldUpdateHUD==='function'&&!oldUpdateHUD.__v156ChargeLabel){const u=function(){const r=oldUpdateHUD.apply(this,arguments);refreshChargeLabel();return r;};u.__v156ChargeLabel=true;window.updateHUD=u;try{updateHUD=u;}catch(_){}}
// The support ability was hidden from v1.10.55's first beginPlayerTurn wrapper and is implemented once here.
const oldBegin=window.beginPlayerTurn||(typeof beginPlayerTurn==='function'?beginPlayerTurn:null);
if(typeof oldBegin==='function'&&!oldBegin.__v156HeraldFix){
 const wrappedBegin=function(player){
  const hidden=[];const liveBefore=typeof liveUnits==='function'?liveUnits():[];
  for(const x of liveBefore){if(x.u?.name==='새벽빛 축복사'){hidden.push([x.u,x.u.name]);x.u.name='__v156_hidden_herald__';}}
  let out;try{out=oldBegin.apply(this,arguments);}finally{for(const [u,n] of hidden)u.name=n;}
  const who=Number(player);if(![1,2].includes(who))return out;
  const b=typeof gameBoard==='function'?gameBoard():(typeof board!=='undefined'?board:window.board);if(!b)return out;
  const units=typeof liveUnits==='function'?liveUnits():[];
  for(const x of units.filter(q=>q.u?.name==='새벽빛 축복사'&&Number(q.u.owner)===who&&Number(q.u.hp)>0)){
   const herald=x.u;if(Math.random()>=.5)continue;
   const adjacent=[];for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]]){const r=x.r+dr,c=x.c+dc;if(!b[r]?.[c])continue;for(const ally of b[r][c].units||[])if(ally!==herald&&Number(ally.owner)===who&&Number(ally.hp)>0)adjacent.push({u:ally,r,c,cell:b[r][c]});}
   if(!adjacent.length){const before=Number(herald.hp||0);herald.hp=Math.min(Number(herald.maxHp||before),before+1);if(herald.hp>before&&typeof logMessage==='function')logMessage(`🪽 천상의 축복: 인접한 아군이 없어 새벽빛 축복사 자신을 회복했습니다. HP +1 (${herald.hp}/${herald.maxHp})`,who);continue;}
   const t=adjacent[Math.floor(Math.random()*adjacent.length)],before=Number(t.u.hp||0),max=Number(t.u.maxHp||before);t.u.hp=Math.min(max,before+1);
   const healed=t.u.hp>before;
   if(typeof logMessage==='function')logMessage(healed?`🪽 천상의 축복: ${t.u.name} (${typeof coord==='function'?coord(t.r,t.c):''}) HP +1 (${t.u.hp}/${t.u.maxHp})`:`🪽 천상의 축복: ${t.u.name}은(는) 이미 최대 HP여서 회복되지 않았습니다.`,who);
   if(healed&&Math.random()<.5){const ownBefore=Number(herald.hp||0);herald.hp=Math.min(Number(herald.maxHp||ownBefore),ownBefore+1);if(herald.hp>ownBefore&&typeof logMessage==='function')logMessage(`✨ 천상의 잔광: 아군 회복 후 새벽빛 축복사도 HP +1 (${herald.hp}/${herald.maxHp})`,who);}
  }
  try{if(typeof updateHUD==='function')updateHUD();if(typeof renderBoard==='function')renderBoard();}catch(_){}
  return out;
 };
 wrappedBegin.__v156HeraldFix=true;window.beginPlayerTurn=wrappedBegin;try{beginPlayerTurn=wrappedBegin;}catch(_){}
}
// Context tracks the single spent attack action and the number of participating individual attackers.
// Shield reflection is limited to a real, direct attack action; each swarm member that actually damages a shield rolls separately.
const oldResolve=window.resolveUnitAttack||(typeof resolveUnitAttack==='function'?resolveUnitAttack:null);
if(typeof oldResolve==='function'&&!oldResolve.__v156AttackContext){
 const wrappedResolve=function(unit,sr,sc,tr,tc,player,allowFriendly=false){
  const b=typeof board!=='undefined'?board:window.board,src=b?.[Number(sr)]?.[Number(sc)],target=b?.[Number(tr)]?.[Number(tc)];
  const who=Number(player??(typeof currentPlayer!=='undefined'?currentPlayer:1));
  let actors=[];
  if(src&&target){let dist=typeof getAttackDistance==='function'?getAttackDistance(sr,sc,tr,tc,target.type):Math.abs(Number(sr)-Number(tr))+Math.abs(Number(sc)-Number(tc));
   // DT-024 보완01: downstream shield/phalanx rules must see only real, legal attackers.
   const enemyBase=(target.type==='base_p1'||target.type==='base_p2');
   actors=(src.units||[]).filter(u=>Number(u.owner)===who&&(!u.isSummonTurn||(!enemyBase&&typeof window.v140IsAmbushUnit==='function'&&window.v140IsAmbushUnit(u)))&&typeof getUnitRemainingAttacks==='function'&&getUnitRemainingAttacks(u)>0&&typeof getEffectiveAttackRange==='function'&&getEffectiveAttackRange(u,target.type)>=dist);
  }
  const prior=window.__v156AttackContext;const ctx={sourceCell:src,targetCell:target,player:who,actors,actorCount:actors.length,directHits:0};window.__v156AttackContext=ctx;
  try{return oldResolve.apply(this,arguments);}finally{window.__v156AttackContext=prior;}
 };
 wrappedResolve.__v156AttackContext=true;window.resolveUnitAttack=wrappedResolve;try{resolveUnitAttack=wrappedResolve;}catch(_){}
}
// Override v1.10.55's tag-guessing reflection and first-hit-per-turn phalanx behavior with action-aware rules.
const oldDamage=window.v195ApplyDamageToUnit||(typeof v195ApplyDamageToUnit==='function'?v195ApplyDamageToUnit:null);
if(typeof oldDamage==='function'&&!oldDamage.__v156DamageRules){
 const wrappedDamage=function(cell,defender,damage,attacker,player,detailList,tag=''){
  let amount=Math.max(0,Number(damage)||0);const original=amount,ctx=window.__v156AttackContext;
  const directTag=String(tag||'');const direct=directTag===''||directTag==='일반 공격';
  const directAction=!!(ctx&&ctx.targetCell===cell&&Number(ctx.player)===Number(attacker?.owner)&&direct&&attacker&&Number(attacker.range||1)===1&&Number(attacker.owner)!==Number(defender?.owner)&&amount>0);
  // The phalanx's first hit is unmodified. Subsequent individual hits in the same stack action each lose 1 damage.
  if(defender?.name==='황금 들판 방패지기'&&ctx&&ctx.targetCell===cell&&ctx.actorCount>=2&&direct&&attacker&&Number(attacker.owner)!==Number(defender.owner)&&amount>0){
   const hitNo=ctx.directHits++;if(hitNo>=1){amount=Math.max(0,amount-1);if(detailList)detailList.push(`진형 방어: 같은 무리 공격의 ${hitNo+1}번째 개체 피해 ${original} → ${amount}`);if(typeof logMessage==='function')logMessage(`🛡️ 황금 들판 방패지기의 진형 방어: ${hitNo+1}번째 공격 개체 피해 ${original} → ${amount}`,Number(defender.owner));}
  }
  const previousFlag=!!window.__v155Reflecting;window.__v155Reflecting=true;let result;try{result=oldDamage.apply(this,[cell,defender,amount,attacker,player,detailList,tag]);}finally{window.__v155Reflecting=previousFlag;}
  const shield=defender&&['로스반트 큰방패병','드워프 뿔방패병','로스반트 용비늘 기사'].includes(defender.name);
  const reflectChance=defender?.name==='로스반트 용비늘 기사'?1/3:1/6;
  if(shield&&directAction&&!window.__v156Reflecting&&Number(attacker?.hp)>0&&Math.random()<reflectChance){
   const pos=typeof positionOfUnit==='function'?positionOfUnit(attacker):(()=>{const live=typeof board!=='undefined'?board:window.board;if(!Array.isArray(live))return null;for(let r=0;r<live.length;r++)for(let c=0;c<(live[r]||[]).length;c++){const cell=live[r][c];if((cell?.units||[]).includes(attacker))return {r,c,cell,u:attacker};}return null;})();
   if(pos&&pos.cell&&Number(attacker.hp)>0){window.__v156Reflecting=true;const flag=!!window.__v155Reflecting;window.__v155Reflecting=true;try{if(detailList)detailList.push(`${defender.name} 반격 방패: ${(reflectChance*100).toFixed(1)}% 성공 · ${attacker.name}에게 방어 무시 피해 1`);if(typeof logMessage==='function')logMessage(`🛡️ ${defender.name}의 반격 방패 발동! ${attacker.name}에게 방어 무시 피해 1을 반사했습니다. (${(reflectChance*100).toFixed(1)}%)`,Number(defender.owner));window.v195ApplyDamageToUnit(pos.cell,attacker,1,defender,Number(defender.owner),detailList,'반사 피해');}finally{window.__v155Reflecting=flag;window.__v156Reflecting=false;}}
  }
  return result;
 };
 wrappedDamage.__v156DamageRules=true;window.v195ApplyDamageToUnit=wrappedDamage;try{v195ApplyDamageToUnit=wrappedDamage;}catch(_){}
}
// Category-first filter: primary role plus useful secondary tags; spellcasting is explicitly called "영창".
function categoriesOf(m){
 const out=[];const add=x=>{if(x&&!out.includes(x))out.push(x);};add(m.category);
 const s=`${m.name||''} ${m.role||''} ${m.specialAbility||''}`;
 if(m.isSpellcaster)add('영창');
 if(Number(m.range)>=2||/궁수|사수|투척|투석|원거리|마도/.test(s))add('원거리');
 if(Number(m.move)>=3)add('기동');
 if(Number(m.def)>0||/골렘|방패|철갑|중장갑|수호자|수호병|기사/.test(s))add('방어');
 if(/지원|회복|치유|사제|축복|저주|버프|약화/.test(s))add('지원');
 if(Number(m.range)<=1&&!['공성무기'].includes(m.category))add('근접');
 if(/독|산성|독침|거미/.test(s))add('독성');
 if(/무리|스웜/.test(s))add('무리 사냥');
 return [...new Set(out.length?out:['밸런스'])];
}
try{v201Categories=categoriesOf;window.v201Categories=categoriesOf;}catch(_) {window.v201Categories=categoriesOf;}
function updateCategorySelect(){
 const sel=document.getElementById('v201-roster-category');if(!sel)return;
 const oldVal=sel.value;
 for(const o of [...sel.options])if(o.value==='공성'){o.value='공성무기';o.textContent='공성무기';}
 const existing=new Set([...sel.options].map(o=>o.value));
 const opts=new Set(['영창','검은망토 암살자','궁수','수호자','기마병','기마궁수','독성','지원','무리 사냥','공성무기','투척수','보병','돌격병','강습병','기동병','비행 기동병','비행 돌격병','마법사','지휘관','제어병','밸런스','원거리','근접','기동','방어']);
 for(const m of roster)for(const c of categoriesOf(m))opts.add(c);
 for(const v of [...opts].sort((a,b)=>a.localeCompare(b,'ko')))if(!existing.has(v)){const o=document.createElement('option');o.value=v;o.textContent=v;sel.appendChild(o);existing.add(v);}
 if([...sel.options].some(o=>o.value===oldVal))sel.value=oldVal;
}
function addAbilityDescriptions(){
 const wrap=document.getElementById('v195-roster-compact');if(!wrap)return;
 for(const card of wrap.querySelectorAll('.v195-roster-card')){
  if(card.dataset.v156AbilityAdded==='1')continue;
  const nameEl=card.querySelector('.v195-roster-name');if(!nameEl)continue;
  const name=roster.map(m=>String(m.name||'')).sort((a,b)=>b.length-a.length).find(n=>n&&nameEl.textContent.includes(n));
  const m=name&&find(name);if(!m)continue;
  const d=document.createElement('div');d.className='v156-ability-description';d.textContent=fieldAbility(m);d.style.cssText='margin-top:4px;color:#cbd5e1;font-size:10px;line-height:1.4';
  if(d.textContent)card.querySelector('.v195-roster-main')?.appendChild(d);
  card.dataset.v156AbilityAdded='1';
 }
}
const codexObserver=new MutationObserver(()=>{updateCategorySelect();addAbilityDescriptions();});
codexObserver.observe(document.body,{childList:true,subtree:true});
updateCategorySelect();
try{if(typeof window.v201RenderRoster==='function')window.v201RenderRoster();}catch(_){}
// Make the charging explanation match the actual +0.75 turn pool.
const chargeStyle=document.createElement('style');chargeStyle.id='v156-codex-style';chargeStyle.textContent=`#v201-roster-controls{display:flex;flex-wrap:wrap;gap:8px;align-items:center}#v201-roster-controls label{display:flex;gap:4px;align-items:center;flex-wrap:wrap}.v156-ability-description{border-left:2px solid #475569;padding-left:6px}`;document.head.appendChild(chargeStyle);
const changelog=document.getElementById('changelog-box');if(changelog&&!document.getElementById('v156-changelog')){const d=document.createElement('div');d.id='v156-changelog';d.style.cssText='padding:8px 0;border-bottom:1px solid #334155';d.innerHTML='<b>ver. 1.10.56 · 로스터 역할 재배치·Lv.2 충전 판정 수정</b><br>• Lv.1~3 스탯을 역할별로 다시 배분해 궁수/투척수/기동/무리 사냥/독성/돌격 역할이 구별되도록 했습니다. HP가 매우 낮아지는 Lv.3 일부 유닛은 사거리·공격력·기동력 비용을 낮춰 생존력을 확보했습니다.<br>• 숲바람 정령 HP 4 / ATK 3 / MOV 2 / RNG 2. 황금 들판 방패지기은 같은 스웜 공격 행동의 두 번째 공격 개체부터 피해를 1 줄입니다.<br>• 로스반트 큰방패병/드워프 뿔방패병/로스반트 용비늘 기사의 반격은 공격 행동 컨텍스트를 확인하며 개체별 1/6 확률로 처리됩니다.<br>• Lv.2 충전의 실제 턴 회복을 +0.75로 수정했습니다. 이전 버전은 함수 내부의 지역 상수를 외부에서 바꾸려 했기 때문에 실제 충전 증가량이 +1로 남을 수 있었습니다.<br>• 도감에 주 역할 분류, 분류 필터, 몬스터별 특수능력 설명을 추가했습니다.';changelog.insertBefore(d,changelog.firstChild);}
document.title=`브린홀트의 유희 · v${VERSION} OPERATOR · 로스터 밸런스`;
const h=document.querySelector('h1');if(h)h.innerHTML=h.innerHTML.replace(/1\.10\.\d+/g,VERSION);
const badge=document.querySelector('.version');if(badge)badge.textContent=`ver. ${VERSION} OPERATOR · 로스터 밸런스 점검`;
window.__v156Audit={version:VERSION,loaded:true,rosterCount:roster.length,profiles:Object.keys(statAudit).length,stats:statAudit,level2ChargeRegen:.75,heraldAtk:find('새벽빛 축복사')?.atk,heraldFixInstalled:!!window.beginPlayerTurn?.__v156HeraldFix,reflectionInstalled:!!window.v195ApplyDamageToUnit?.__v156DamageRules,attackContextInstalled:!!window.resolveUnitAttack?.__v156AttackContext,categories:new Set(roster.map(m=>m.category)).size,phalanx:find('황금 들판 방패지기')?{hp:phalanx.hp,atk:phalanx.atk,def:phalanx.def,move:phalanx.move,range:phalanx.range}:null};
try{if(typeof renderBoard==='function')renderBoard();}catch(_){}
})();
