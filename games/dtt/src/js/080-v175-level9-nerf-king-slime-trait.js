
(function(){
'use strict';
const VERSION='1.10.75';
// Lv.9 uses the same budget formula as other levels. Its trait costs are deliberately modest;
// fused units receive a larger stat reduction than the two difficult special-summon units.
const changes={
 '재앙날개 와이번':{hp:11,atk:10,def:1,move:3,range:2,traitBudgetCost:1.0,traitBudgetCredit:0,role:'고기동 화상 괴수 · 모서리 제물 특수 소환'},
 '심연의 대군주':{hp:13,atk:7,def:3,move:2,range:1,isFusionOnly:false,traitBudgetCost:2.0,traitBudgetCredit:0,role:'특수 소환형 · 본진 위기 대속'},
 '차원문 거신':{hp:13,atk:5,def:3,move:2,range:1,traitBudgetCost:2.75,traitBudgetCredit:0,role:'융합형 차원 방벽 탱커'},
 '태고불꽃의 지배자':{hp:11,atk:9,def:2,move:2,range:2,traitBudgetCost:2.0,traitBudgetCredit:0,role:'융합형 화염 약화 마법사'},
 '대군체 슬라임':{hp:13,atk:7,def:3,move:2,range:1,traitBudgetCost:4.0,traitBudgetCredit:0,role:'융합 전용 탱커 · 재생·독 면역·점액 약화'}
};
const levelMultiplier={1:4,2:4,3:3.7,4:3.65,5:3.55,6:3.45,7:3.5,8:3.55,9:4};
const levelTraitWeights={1:.75,2:.75,3:.8,4:.9,5:1,6:1.1,7:1.2,8:1.3,9:1.0};
function getRoster(){return Array.isArray(window.MONSTER_TYPES)?window.MONSTER_TYPES:(typeof MONSTER_TYPES!=='undefined'?MONSTER_TYPES:[])}
function apply(){
 const roster=getRoster();
 for(const m of roster){const c=changes[m.name];if(!c)continue;Object.assign(m,c);m.maxHp=m.hp;m.cost=9;}
 const king=roster.find(m=>m.name==='대군체 슬라임');
 if(king){
   king.isSlimeKing=true;king.isFusionOnly=true;king.specialAbility='왕의 점액: 독 면역. 자기 턴 시작 시 HP 1 회복(최대 HP 13). 점액 약화: 사거리 1인 적이 거리 1에서 대군체 슬라임을 근접 공격하면 공격자의 ATK를 영구히 1 낮춥니다(최저 0, 음수 불가; 몬스터당 1회, 중첩 없음). 이 공격은 항상 럭키스트라이크 판정만 하며 피해는 0 또는 1입니다. 기본 사거리 2 이상인 유닛은 거리 1에서 공격해도 점액 약화가 발동하지 않습니다.';
 }
 // Keep the same formula for all levels, including Lv.9. Trait costs are lower where intended,
 // rather than disabling Lv.9 trait costs with a special zero-weight rule.
 window.__v175BudgetRules={levelMultiplier,levelTraitWeights,lv9UsesSameFormula:true};
 window.getMonsterBudgetMultiplier=(l)=>Number(levelMultiplier[Number(l)]||3.4);
 window.getTraitBudgetLevelWeight=(l)=>Number(levelTraitWeights[Number(l)]??1);
 const previousTraitItems=window.getMonsterTraitBudgetItems;
 window.getMonsterTraitBudgetItems=function(m){
   let items=typeof previousTraitItems==='function'?(previousTraitItems(m)||[]).map(x=>({...x})):[];
   const weight=Number(levelTraitWeights[Number(m?.level)]??1);
   // Same formula for every level: each trait keeps its own raw cost; only the level weight is shared.
   items=items.map(x=>({...x,weight,adjusted:Number(x.raw||0)*weight}));
   // DT-027: roster reinitialization can nest this historical budget wrapper; count this same trait once.
   if(m?.name==='대군체 슬라임'&&!items.some(x=>x.name==='점액 약화·근접 공격자의 영구 ATK−1 및 강제 럭키스트라이크'))items.push({name:'점액 약화·근접 공격자의 영구 ATK−1 및 강제 럭키스트라이크',raw:1.5,weight,adjusted:1.5*weight,reason:'경기 종료까지 유지되는 영구 약화이며, 근접 공격의 피해를 0 또는 1로 제한'});
   return items;
 };
 window.getMonsterTraitBudget=(m)=>window.getMonsterTraitBudgetItems(m).reduce((a,x)=>a+Number(x.adjusted||0),0);
 window.getMonsterBaseStatScore=function(m){const l=Number(m.level)||1,d=Number(m.def)||0;const dc=l>=6?Math.max(0,d-1)*1.5:d*1.5;const mw=l<=2?1:l===3?1.5:2;const rw=l<=3?1:l<=5?1.5:2;const r=Number(m.range)||1;const spell=!!m.isSpellcaster;const rangeCost=r*rw+(spell?(r>=4?1:0):((r>=3?1:0)+(r>=4?2:0)));return Number(m.hp||0)+Number(m.atk||0)+dc+(Number(m.move||1)-1)*mw+rangeCost;};
 window.getMonsterBudgetScore=(m)=>window.getMonsterBaseStatScore(m)+window.getMonsterTraitBudget(m);
 window.getMonsterBudgetText=function(m){const stat=window.getMonsterBaseStatScore(m),items=window.getMonsterTraitBudgetItems(m),tax=items.reduce((a,x)=>a+x.adjusted,0),raw=items.reduce((a,x)=>a+x.raw,0),w=levelTraitWeights[Number(m.level)]??1,target=Number(m.level)*levelMultiplier[Number(m.level)];return `스탯 ${stat.toFixed(2)} + 특옵 ${tax.toFixed(2)} (${raw.toFixed(2)}×가중치 ${w.toFixed(2)}) = ${(stat+tax).toFixed(2)} / 목표 ${target.toFixed(2)}`;};
 // Ensure live units inherit the new King Slime trait data.
 window.__v175Audit={version:VERSION,changes,levelMultiplier,levelTraitWeights,kingSlimeTrait:true};
 const badge=document.querySelector('.version');if(badge)badge.textContent='ver. '+VERSION+' · Lv.9 하향·대군체 슬라임 점액 약화';document.title='브린홀트의 유희 · v'+VERSION+' · Lv.9 하향·대군체 슬라임 점액 약화';
 const h=document.querySelector('h1');if(h)h.innerHTML=h.innerHTML.replace(/1\.10\.\d+/g,VERSION);
 const log=document.getElementById('changelog-box');if(log&&!document.getElementById('v175-changelog')){const e=document.createElement('div');e.id='v175-changelog';e.style.cssText='padding:8px 0 12px;border-bottom:1px solid #334155';e.innerHTML='<b>ver. 1.10.75 · Lv.9 전체 하향 및 대군체 슬라임 특수능력</b><br>• Lv.9 전체 스탯을 낮췄고, 융합형(차원문 거신·태고불꽃의 지배자·대군체 슬라임)은 특수 소환형보다 더 낮은 전투 스탯을 부여했습니다. 심연의 대군주는 융합형이 아닌 특수 소환형입니다.<br>• Lv.9도 다른 레벨과 동일한 목표 점수/특옵 예산 계산식을 사용합니다. Lv.9 특옵 가중치는 1.00이며, 부담을 줄일 능력은 개별 원가를 낮추는 방식으로 반영합니다.<br>• 대군체 슬라임: 독 면역·턴 시작 HP 1 회복 유지. 사거리 1인 적이 거리 1에서 공격하면 그 공격자의 ATK를 영구히 1 감소(몬스터당 1회, 중첩 없음)시키고, 해당 공격은 항상 럭키스트라이크 판정으로 피해 0 또는 1이 됩니다. 사거리 2 이상 유닛은 면역입니다.';log.insertBefore(e,log.firstChild);}
 const prev=window.openRulebook;if(typeof prev==='function'&&!prev.__v175Rules){const wrapped=function(){const out=prev.apply(this,arguments);const box=document.getElementById('rulebook-content');if(box&&!box.querySelector('#v175-current-rules')){const sec=document.createElement('section');sec.id='v175-current-rules';sec.innerHTML='<hr><h3>v1.10.75 · Lv.9 밸런스와 대군체 슬라임 특수능력</h3><p><b>Lv.9 공통 계산:</b> 목표 점수=레벨×배율(4.00). 스탯 점수와 각 특옵 원가×레벨 가중치 합계를 같은 방식으로 계산합니다. Lv.9 가중치는 1.00이며, 획득 방식별 차이는 별도 계산식이 아니라 개별 특옵 원가와 실제 능력치 조정으로 반영합니다.</p><p><b>융합형 하향:</b> 차원문 거신·태고불꽃의 지배자·대군체 슬라임은 높은 특수능력 가치를 유지하되 전투 스탯을 특수 소환형보다 낮게 조정했습니다. 심연의 대군주는 융합형이 아닌 조건부 특수 소환형입니다.</p><p><b>대군체 슬라임의 점액 약화:</b> 사거리 1인 적이 거리 1에서 대군체 슬라임을 공격하면, 공격자 개체의 ATK를 영구히 1 낮춥니다. 같은 공격자가 이미 약화되었다면 중복 감소하지 않습니다. 그 공격은 일반 ATK−DEF 피해 대신 항상 럭키스트라이크 판정으로 처리되어 피해 0 또는 1을 줍니다. 기본 사거리 2 이상인 유닛은 거리 1에서 공격해도 발동하지 않습니다. 감소한 ATK는 경기 종료까지 유지됩니다.</p>';box.appendChild(sec);}return out;};wrapped.__v175Rules=true;window.openRulebook=wrapped;try{openRulebook=wrapped;}catch(_){}}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',apply,{once:true});else apply();
// Wrap the final live attack resolver. Temporarily raising DEF forces the game's native lucky-strike roll,
// preserving the native 1-on-6 damage and 0 damage on failure. ATK reduction persists on the attacker.
const original=window.resolveUnitAttack;
if(typeof original==='function'&&!original.__v175KingSlimeWrap){
 const wrapped=function(unit,sr,sc,tr,tc,player,...rest){
   const liveBoard=window.board||(typeof globalThis.board!=='undefined'?globalThis.board:(typeof board!=='undefined'?board:null));
   const dist=Math.abs(Number(tr)-Number(sr))+Math.abs(Number(tc)-Number(sc));
   let target=null;
   try{target=liveBoard?.[tr]?.[tc]?.units?.find(u=>Number(u.owner)!==Number(player));}catch(_){}
   const meleeKing=target&&target.name==='대군체 슬라임'&&Number(unit?.range||1)===1&&dist===1;
   if(!meleeKing)return original.apply(this,[unit,sr,sc,tr,tc,player,...rest]);
   // A swarm's members attack individually. Each eligible melee attacker corrodes once;
   // keep the previous single-attacker behavior when the target cell mixes species.
   const sourceUnits=liveBoard?.[sr]?.[sc]?.units||[];
   const onlyKings=liveBoard?.[tr]?.[tc]?.units?.every(u=>Number(u.owner)===Number(player)||u.name==='대군체 슬라임');
   const candidates=onlyKings?sourceUnits.filter(u=>Number(u.owner)===Number(player)&&Number(u.range)===1&&
     (typeof getUnitRemainingAttacks!=='function'||getUnitRemainingAttacks(u)>0)&&
     (!u.isSummonTurn||(typeof window.v140IsAmbushUnit==='function'&&window.v140IsAmbushUnit(u)))):[unit];
   const changes=[];
   for(const a of candidates)if(a&&!a.kingSlimeMucusWeakened){
     changes.push({a,atk:a.atk});a.atk=Math.max(0,Number(a.atk??0)-1);a.kingSlimeMucusWeakened=true;
   }
   const oldDef=target.def;
   target.def=Math.max(Number(oldDef||0),1,...candidates.map(a=>Number(a.atk??0)+1));
   let completed=false;
   try{
     const result=original.apply(this,[unit,sr,sc,tr,tc,player,...rest]);completed=!!result;
     return result;
   }finally{
     target.def=oldDef;
     if(completed){for(const x of changes)try{window.logMessage?.(`👑 대군체 슬라임의 점액: ${x.a.name}의 공격력이 경기 종료까지 1 감소했습니다 (ATK ${x.a.atk}).`,Number(player));}catch(_){}}
     else for(const x of changes){x.a.atk=x.atk;delete x.a.kingSlimeMucusWeakened;}
   }
 };
 wrapped.__v175KingSlimeWrap=true;window.resolveUnitAttack=wrapped;
 try{resolveUnitAttack=wrapped;}catch(_){}
}
})();
