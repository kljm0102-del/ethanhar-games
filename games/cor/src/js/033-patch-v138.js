
/* COR v0.0.138 — very rare, unnamed encounter: replenish one recovery if available;
   at cap, offer another meaningful non-canon gameplay reward instead. */
const COR138_CHANCE=1/500; // Only eligible outdoor exploration; once per lifetime.
function cor138ChanceEncounter(){
 if(!requireFresh()||!state||state.pending||state.combat||state.event!=='V100'||state.flags?.cor138StrangerMet)return false;
 const place=cor16Where();if(!['woods','road'].includes(place.id))return false;
 if(state.days>=COR39_PACING.roamingCloses)return false;
 const before=cor137Rescues();
 const isFull=before>=COR137_MAX_RESCUES;
 const gain= isFull?0:1;
 const oldGold=state.gold,oldHp=state.hp;
 state.flags??={};state.flags.cor138StrangerMet=true;
 if(gain)state.cor137Rescues=before+1;
 else{state.hp=clamp(state.hp+2,1,state.maxHp);state.gold+=45;}
 state.days++;
 const t=cor16Travel();t.daysRoaming=(t.daysRoaming||0)+1;
 const text='희미한 아침빛 사이로 낯선 여인이 지나갔다. 얼굴은 기억나지 않았고 이름을 묻기 전에 길은 다시 조용해졌다. 오래된 상처가 한순간 가벼워진 듯했다.';
 const outcome=gain?'위험에서 살아날 기회가 한 번 더 생겼다. '+before+' → '+state.cor137Rescues+'회.':'이미 마음에 남겨 둔 기회는 충분했다. 대신 몸이 한결 가벼워지고, 길 가장자리에 놓인 작은 주머니에서 45G를 발견했다. 체력 '+oldHp+' → '+state.hp+'.';
 state.flags.cor138LastEncounter={day:state.days,place:place.name,changed:gain?'recovery':'other',before,after:cor137Rescues(),gold:state.gold-oldGold,hp:state.hp-oldHp};
 logText('[드문 만남] '+text+' '+outcome);
 if(state.days>=COR39_PACING.lastTurn){cor39Finale();return true;}
 if(!commit())return false;
 renderGame();return true;
}
const cor138OldWander=cor16Wander;
cor16Wander=function(type){
 if(type==='explore'&&state?.status==='active'&&state.event==='V100'&&!state.pending&&!state.combat&&['woods','road'].includes(cor16Where().id)&&!state.flags?.cor138StrangerMet && state.days<COR39_PACING.roamingCloses && Math.random()<COR138_CHANCE){
  return cor138ChanceEncounter();
 }
 return cor138OldWander(type);
};
const cor138OldRenderHub=cor16RenderHub;
cor16RenderHub=function(list){
 cor138OldRenderHub(list);
 if(state?.event==='V100'){
  const note=document.createElement('div');note.className='muted-box';
  const r=cor137Rescues();
  note.textContent='빈사 생환 기회 '+r+' / '+COR137_MAX_RESCUES+'회 · 일반 야외 전투·야영에서 HP 0일 때 1회 사용. 모두 소진하면 다음 패배는 생애 종료.';
  list.prepend(note);
  const last=state?.flags?.cor138LastEncounter;
  if(last&&last.day===state.days){
   const card=document.createElement('div');card.className='muted-box';
   card.textContent='[길에서의 드문 만남] 낯선 여행자와 스쳐 지나간 후 '+(last.changed==='recovery'?'빈사 생환 기회 +1회.':'체력 +'+last.hp+', 금화 +'+last.gold+'G.')+' 이름도 정체도 알 수 없었다.';
   list.prepend(card);
  }
 }
};
window.__COR138_QA__=()=>({version:VERSION,rareChance:COR138_CHANCE,met:!!state?.flags?.cor138StrangerMet,last:state?.flags?.cor138LastEncounter||null,recovery:cor137Rescues(),cap:COR137_MAX_RESCUES,audit:audit()});

