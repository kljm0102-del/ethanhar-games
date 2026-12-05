
/* COR v0.0.127 — existing six optional battlefield preparations, data-linked correction.
 * No reconnaissance, no new economy or combat bonuses, no difficulty change, no lore.
 * Diagnostic-only read of player inventory / valid actions before consent to fight.
 */
const COR127_READINESS_PREVIOUS=cor123Readiness;
cor123Readiness=function(d){
 const info=COR127_READINESS_PREVIOUS(d);
 const enemyType=EVENT_MAP[d.event]?.enemyType;
 const enemy=enemyType&&COR11_ENEMIES[enemyType];
 // Actual enemies are indexed by enemyType, never by their story event ID.
 if(enemy){
  info.enemyName=enemy.name||info.enemyName;
  info.enemyHp=Number.isFinite(enemy.hp)?enemy.hp:null;
  info.enemyDamage=Number.isFinite(enemy.damage)?enemy.damage:null;
 }
 return info;
};
function cor127Preparation(d){
 if(!state||!EVENT_MAP[d.event])return null;
 const b=cor18CombatInit(d.event);
 const actions=b?cor18ActionOptions(b):[];
 const chances={};
 for(const id of ['attack','feint','flee','sneak']){
  const a=actions.find(x=>x.id===id);
  if(a)chances[id]={name:a.name,stat:LABEL[a.stat]||a.stat,score:actualStat(a.stat),diff:a.diff,pct:randChance(a.stat,a.diff).pct};
 }
 const usable=(state.inventory||[]).map(i=>ITEM_MAP[i.id]).filter(x=>x&&x.kind==='consumable'&&x.heal>0);
 const missingHp=Math.max(0,state.maxHp-state.hp);
 const supplies=cor122SupplyInfo();
 const here=COR62_NODES[cor60Ensure()];
 const settled=here&&['capital','village'].includes(here.area);
 const restCost=settled?20:10,restHeal=settled?missingHp:Math.min(missingHp,1);
 return {enemyType:b?.enemyId||null,enemyHp:b?.enemyHp??null,enemyDamage:b?.damage??null,
  chance:chances,missingHp,healItems:usable.length,healPotential:usable.reduce((n,x)=>n+x.heal,0),
  supply:supplies,restCost,restHeal,settled,location:here?.name||'',gold:state.gold};
}
const COR127_CONFIRM_PREVIOUS=cor123ConfirmTrial;
cor123ConfirmTrial=function(d,button){
 const ok=COR127_CONFIRM_PREVIOUS(d,button);
 if(!ok)return ok;
 const box=document.getElementById('cor123-trial-confirm'),p=cor127Preparation(d);
 if(!box||!p)return ok;
 const actions=box.querySelector('.actions');
 const section=document.createElement('div');section.className='muted-box cor127-prep';
 const heading=document.createElement('h4');heading.textContent='이번 전투에 들어가기 전 알아둘 것';section.append(heading);
 const chance=document.createElement('p');chance.className='small';
 const format=(key)=>{const x=p.chance[key];return x?x.name+' '+x.pct+'% ('+x.stat+' '+x.score+'점, 난도 '+x.diff+')':null;};
 chance.textContent=[format('attack'),format('flee')||format('sneak')].filter(Boolean).join(' · ');
 section.append(chance);
 const limitation=document.createElement('p');limitation.className='tiny';
 limitation.textContent='표시된 수치는 현재 능력치·장비로 시도하는 한 번의 행동 판정 확률입니다. 적을 처치하거나 살아서 귀환할 전체 확률이 아닙니다. 전투 중 부상·행동 변화로 달라질 수 있습니다.';
 section.append(limitation);
 const recovery=document.createElement('p');recovery.className='small';
 const own=p.healItems?'보유 회복 물품 '+p.healItems+'개 (효과 합계 최대 '+p.healPotential+'HP)': '보유 회복 물품 없음';
 let service='원정 보급 이용 불가';
 if(p.supply.available)service='원정 보급 '+p.supply.cost+'G / '+p.supply.healing+'HP / 1행보'+(p.supply.enough?'':' (금화 부족)');
 else if(p.supply.settled&&p.supply.cooldown>0)service='원정 보급 재이용까지 '+p.supply.cooldown+'행보';
 recovery.textContent='전투 전에 회복할 필요가 있다면: 체력 부족 '+p.missingHp+'HP · '+own+' · 추가 휴식 '+p.restCost+'G / '+p.restHeal+'HP / 1행보 · '+service+'. 현재 '+p.gold+'G.';
 section.append(recovery);
 const detail=document.createElement('p');detail.className='tiny';
 detail.textContent='보유 아이템 사용·숙박·보급·장비 교체는 기존 화면에서 할 수 있습니다. 이 정보창은 자동으로 금화를 쓰거나 전투 난도를 낮추지 않습니다.';section.append(detail);
 if(actions)box.insertBefore(section,actions);else box.append(section);
 return ok;
};
window.__COR127_QA__=()=>({version:VERSION,trialInfo:Object.fromEntries(Object.values(COR121_TRIALS).flat().map(d=>[d.key,cor123Readiness(d)])),audit:audit(),events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length,scouting:typeof window.cor124Scout==='function'});


/* COR v0.0.128 — Optional lodging is now a genuine full recovery in settlements.
   Outside camps, old progression, item healing, supply cooldown, and story remain untouched. */
window.__COR128_QA__=()=>({version:VERSION,level:state?.level||null,hp:state?.hp||null,maxHp:state?.maxHp||null,
 location:state?.event==='V100'?cor16Where()?.id:null,
 recovery:state?.event==='V100'?{missing:Math.max(0,state.maxHp-state.hp),settlement:['capital','village'].includes(cor16Where().id)}:null,
 scouting:typeof window.cor124Scout==='function',audit:audit()});
