
/* COR v0.0.125 — user-directed continuation of the 0.0.123 baseline.
   No reconnaissance mechanic, no unapproved 100+ mastery-slope change, no EH34 canon edits.
   Fix attack stat parity and reward real, diverse life skills (not repeated grinding). */
const COR125_FIELD_XP_CAP = 16;
const COR125_FIELD_IDS = /^P(?:98|108|109|114|115)\d/;
const cor125PriorQuestReward = cor52OnHeroQuest;
function cor125RecordFieldPractice(event,choice,passed,roll){
 if(!state||state.status!=='active'||!event||!choice||!passed||!roll||choice.auto)return 0;
 if(!COR125_FIELD_IDS.test(event.id))return 0;
 const difficulty=Number(choice.diff);
 if(!Number.isFinite(difficulty)||difficulty<2)return 0;
 const ledger=cor52Ledger();
 ledger.cor125Field??={xp:0,solved:{}};
 const field=ledger.cor125Field;
 if(field.solved[event.id]||(field.xp||0)>=COR125_FIELD_XP_CAP)return 0;
 // Rewards a *successful roll* on a distinct authored life event, not a visit or free choice.
 const nominal=difficulty>=4?3:difficulty>=3?2:1;
 const award=Math.min(nominal,COR125_FIELD_XP_CAP-field.xp);
 field.solved[event.id]=true;
 field.xp+=award;
 cor52AddXp(award,'현장 경험 · '+event.title,'field');
 return award;
}
cor52OnHeroQuest=function(event,choice,passed,roll){
 const result=cor125PriorQuestReward(event,choice,passed,roll);
 cor125RecordFieldPractice(event,choice,passed,roll);
 return result;
};
// Automatic battle already uses cor23GearModel().stat. Match it in manual attack,
// without changing feint, negotiation, retreat, defense, monster HP or weapon damage.
const cor125PriorActionOptions=cor18ActionOptions;
cor18ActionOptions=function(b){
 const options=cor125PriorActionOptions(b);
 const primary=cor23GearModel().stat;
 return options.map(o=>o.id==='attack'?{...o,stat:primary}:o);
};
// The pre-existing payout is 40G/90G; only correct a misleading displayed 4G/9G.
const cor125PriorVictory=cor52OnBattleVictory;
cor52OnBattleVictory=function(plan){
 const hadContract=!!(state?.cor52?.contract&&state.cor52.contract.event===state.event);
 const result=cor125PriorVictory(plan);
 if(hadContract&&state?.log)for(let i=Math.max(0,state.log.length-3);i<state.log.length;i++){
  if(typeof state.log[i]==='string')state.log[i]=state.log[i].replace(/(\[위험지역 토벌 의뢰\][^\n]*보수 )(4|9)G 지급/,(_,prefix,n)=>prefix+(Number(n)*10)+'G 지급');
 }
 return result;
};
const cor125PriorHub=cor16RenderHub;
cor16RenderHub=function(list){
 cor125PriorHub(list);
 if(!state||state.event!=='V100'||state.pending||state.combat)return;
 const field=state.cor52?.cor125Field;
 const p=document.createElement('p');p.className='cor16-travel-note cor125-field-progress';
 p.textContent='생활·현장 숙련 '+(field?.xp||0)+'/'+COR125_FIELD_XP_CAP+' 경험 · 실제 판정에 성공한 서로 다른 일상·직업 사건만 인정합니다. 반복 수행이나 자동 해결은 추가 숙련이 없습니다.';
 list.appendChild(p);
};
window.__COR125_QA__=()=>({version:VERSION,fieldCap:COR125_FIELD_XP_CAP,fieldXp:state?.cor52?.cor125Field?.xp||0,unique:Object.keys(state?.cor52?.cor125Field?.solved||{}).length,events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length,audit:audit()});

