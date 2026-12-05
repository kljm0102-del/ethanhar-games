
/* COR v0.0.131 — opt-in discovered side-story leads and non-repeating routine encounters.
 * A lead is not the same as accepting a quest. Declined leads never charge the life
 * side-story budget; already-active/completed legacy quests are left untouched.
 * No new worldbuilding, rewards, NPCs, item definitions, or core stat formulas.
 */
const cor131PreviousSideCandidates=cor130SideCandidates;
cor130SideCandidates=function(){
 const t=cor130SideLedger();
 if(!t)return [];
 t.cor131Declined??=[];
 const awaiting=(COR17_THREAD_DATA[state.route]||[]).filter(m=>t.cor130Leads?.includes(m.key)&&t.threads?.[m.key]?.status==='available');
 if(awaiting.length>=2)return [];
 return cor131PreviousSideCandidates().filter(m=>!t.cor131Declined.includes(m.key));
};
// Discovery consumes only the actual discovery activity, never an optional quest slot.
cor130DiscoverSide=function(m){
 const t=cor130SideLedger();
 if(!t||!m||!cor130SideCandidates().some(x=>x.key===m.key))return false;
 if(t.cor130Leads.includes(m.key))return false;
 const q=t.threads?.[m.key];if(!q||q.status!=='available')return false;
 const place=cor16Where();t.cor130Leads.push(m.key);
 t.cor130DiscoveryHistory.push({key:m.key,day:state.days+1,location:place.name});
 state.days++;t.daysRoaming=(t.daysRoaming||0)+1;
 state.flags??={};state.flags.cor130LastDiscovery={key:m.key,name:m.name,day:state.days,place:place.name};
 logText('['+place.name+'] '+m.name+' — '+(m.hint||'한 사람의 사연을 들었다.'));
 if(state.days>=COR39_PACING.lastTurn){cor39Finale();return true;}
 if(!commit())return false;renderGame();return true;
};
function cor131SideLeads(){
 const t=cor130SideLedger();if(!t)return [];
 return (COR17_THREAD_DATA[state.route]||[]).filter(m=>t.cor130Leads.includes(m.key)&&t.threads?.[m.key]?.status==='available'&&!t.cor131Declined?.includes(m.key));
}
function cor131DeclineSide(key){
 if(!requireFresh()||state.pending||state.event!=='V100'||state.combat)return false;
 const t=cor130SideLedger();if(!t||!cor131SideLeads().some(m=>m.key===key))return false;
 t.cor131Declined??=[];t.cor131Declined.push(key);t.cor130Leads=t.cor130Leads.filter(x=>x!==key);
 const m=(COR17_THREAD_DATA[state.route]||[]).find(x=>x.key===key);
 logText('[지역 이야기 사양] '+m.name+' — 이 생애에서는 관여하지 않기로 했다.');
 if(!commit())return false;renderGame();return true;
}
const cor131PreviousResumeThread=cor17ResumeThread;
cor17ResumeThread=function(key){
 if(state?.event==='V100'&&state.status==='active'&&!state.pending&&!state.combat){
  const t=cor130SideLedger(),q=t?.threads?.[key];
  if(q?.status==='available'&&cor131SideLeads().some(m=>m.key===key)){
   if(!cor96CanStart(key)){notify('다른 일들이 많아 지금은 새 의뢰를 수락할 수 없습니다.');return;}
   q.status='active';q.readyDay=state.days; // Acceptance happens here, not on discovery.
   const p=cor44State();if(!p.sideStarts.includes(key))p.sideStarts.push(key);
   logText('[약속] '+(COR17_THREAD_DATA[state.route]||[]).find(m=>m.key===key).name);
  }
 }
 return cor131PreviousResumeThread(key);
};
const cor131PreviousHub=cor16RenderHub;
cor16RenderHub=function(list){
 cor131PreviousHub(list);
 if(!state?.route||state.event!=='V100'||state.status!=='active')return;
 const offers=cor131SideLeads();if(!offers.length)return;
 const box=document.createElement('section');box.className='cor131-lead-box';
 const heading=document.createElement('p');heading.className='cor16-hub-label';
 heading.textContent='새로 전해진 부탁';box.appendChild(heading);
 for(const m of offers){
  const info=document.createElement('p');info.className='cor16-travel-note';
  info.textContent=m.name+' — '+(m.hint||'지역에서 들은 이야기');box.appendChild(info);
  const yes=document.createElement('button');yes.type='button';yes.className='choice cor16-hub-choice cor131-accept';yes.dataset.sideKey=m.key;
  const yesTitle=document.createElement('b');yesTitle.textContent='의뢰를 받아 이야기를 시작한다';
  const yesDetail=document.createElement('span');yesDetail.textContent='이때부터 서브 진행 한도에 포함 · 이야기는 순서대로 이어짐';yes.append(yesTitle,yesDetail);
  yes.onclick=()=>cor17ResumeThread(m.key);box.appendChild(yes);
  const no=document.createElement('button');no.type='button';no.className='choice cor16-hub-choice cor131-decline';no.dataset.sideKey=m.key;
  const noTitle=document.createElement('b');noTitle.textContent='이번 생애에는 관여하지 않는다';
  const noDetail=document.createElement('span');noDetail.textContent='비용·진행 한도 소비 없음 · 이번 생애에 다시 등장하지 않음';no.append(noTitle,noDetail);
  no.onclick=()=>cor131DeclineSide(m.key);box.appendChild(no);
 }
 list.appendChild(box);
};
// Only random day-to-day / natural monster spawns are eligible for this guard.
// Explicitly selected story, quest, market, named duel or boss events are never rerouted.
const cor131PreviousGoEvent=cor16GoEvent;
cor16GoEvent=function(id,mode){
 if(mode==='free'&&state?.route&&state.event==='V100'&&state.status==='active'&&!state.pending&&!state.combat&&EVENT_MAP[id]){
  const t=cor16Travel();const isDaily=COR11_DAILY_IDS.includes(id);const isMonster=COR11_MONSTER_IDS.includes(id)||COR18_CREATURES.some(c=>c.event===id);
  if((isDaily||isMonster)&&t.cor131LastRandomId===id){
   if(isDaily){
    const eligible=COR11_DAILY_IDS.filter(x=>x!==id&&EVENT_MAP[x]);
    if(eligible.length)id=eligible[draw(eligible.length)-1];
   }else{
    const available=cor31SpawnPool(cor16Where()).map(c=>c.event||({wolf:'M201',bandit:'M202',goblin:'M203',dog:'M204'}[c.id]));
    const eligible=[...new Set(available)].filter(x=>x!==id&&EVENT_MAP[x]);
    if(eligible.length)id=eligible[draw(eligible.length)-1];
   }
  }
  if(isDaily||isMonster)t.cor131LastRandomId=id;
  else if(!/^P(?:108|109|114|115)\d+$/.test(id))t.cor131LastRandomId=null;
 }
 return cor131PreviousGoEvent(id,mode);
};
window.__COR131_QA__=()=>({version:VERSION,route:state?.route||null,
 leads:state?.event==='V100'?cor131SideLeads().map(m=>m.key):[],declined:state?.travel?.cor131Declined||[],
 active:state?.route?(COR17_THREAD_DATA[state.route]||[]).filter(m=>state.travel?.threads?.[m.key]?.status==='active').map(m=>m.key):[],
 started:state?.route?[...cor44StartedThreads()]:[],lastRandom:state?.travel?.cor131LastRandomId||null,
 events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length,audit:audit()});

