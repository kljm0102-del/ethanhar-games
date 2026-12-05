
/* COR v0.0.130 — three-layer narrative lifecycle (main / discovered side / repeatable encounters).
   Only existing authored quest arcs & local encounter content; no changes to EH34 or story text.
   A discovered side quest becomes ACTIVE as a persistent lead, starts only on player choice,
   advances via the existing authored linear thread graph, and never resets once completed.
   Normal local encounters stay re-eligible, with a strict last-event duplicate guard where
   an alternate of the same local encounter pool exists. */
const COR130_DISCOVERY_RATE=20; // provisional 20% of ordinary explore/town activities, only when eligible.
function cor130SideLedger(){
 if(!state?.route)return null;
 const t=cor16Travel();t.cor130Leads??=[];t.cor130DiscoveryHistory??=[];
 return t;
}
function cor130SideCandidates(){
 if(!state || state.status!=='active'||state.event!=='V100'||state.pending||state.combat||!state.route ||
    !state.wildernessUnlocked||state.days>=COR39_PACING.sideIntakeCloses)return [];
 const t=cor130SideLedger(),here=cor60Ensure();if(!here)return [];
 // Keep the player from receiving a large pile of unfinished quests at once.
 const queued=(COR17_THREAD_DATA[state.route]||[]).filter(m=>t.cor130Leads.includes(m.key) && t.threads?.[m.key]?.status==='active' && !(t.threads[m.key]?.visits>0));
 if(queued.length>=2)return [];
 return (COR17_THREAD_DATA[state.route]||[]).filter(m=>{
  const q=t.threads?.[m.key];
  if(!q||q.status!=='available'||t.cor130Leads.includes(m.key)||!cor96CanStart(m.key))return false;
  if(m.requiresThread&&t.threads[m.requiresThread]?.status!=='done')return false;
  if(m.place!==cor16Where().id)return false;
  const dest=cor60EventDestination(q.next||m.start,'thread');
  if(dest&&dest!==here)return false;
  const special=COR62_SITE_QUESTS.find(s=>s.site===dest);
if(special&&!cor62Unlocked(dest))return false;
  // Existing C-north special story requires the original main precondition.
  if(COR112_STORIES?.arcs?.some(a=>a.key===m.key && a.kind==='D')&&!state.eventsSeen?.includes('C001'))return false;
  return true;
 });
}
function cor130DiscoverSide(m){
 const t=cor130SideLedger();if(!t||!m||!cor130SideCandidates().some(x=>x.key===m.key))return false;
 const q=t.threads[m.key];
 q.status='active';q.next??=m.start;q.readyDay=state.days+1;q.visits??=0;
 const p=cor44State();if(!p.sideStarts.includes(m.key))p.sideStarts.push(m.key);
 t.cor130Leads.push(m.key);t.cor130DiscoveryHistory.push({key:m.key,day:state.days+1,location:cor16Where().name});
 const area=cor16Where();state.days++;t.daysRoaming=(t.daysRoaming||0)+1;
 state.flags??={};state.flags.cor130LastDiscovery={key:m.key,name:m.name,day:state.days,place:area.name};
 logText('['+area.name+'] '+m.name+' — '+(m.hint||'새로운 사람의 부탁이 전해졌다.'));
 if(state.days>=COR39_PACING.lastTurn){cor39Finale();return true;}
 if(!commit())return false;renderGame();return true;
}
const cor130PriorWander=cor16Wander;
cor16Wander=function(type){
 if(['town','explore'].includes(type) && cor130SideCandidates().length && draw(100)<=COR130_DISCOVERY_RATE){
  const pool=cor130SideCandidates();const choice=pool[draw(pool.length)-1];
  if(cor130DiscoverSide(choice))return;
 }
 return cor130PriorWander(type);
};
// The prior game displayed all unstarted quests even without an encounter.
// Preserve previously started/finished threads, but require real discovery for NEW starts.
const cor130PriorResumeThread=cor17ResumeThread;
cor17ResumeThread=function(key){
 if(state?.route){
  const q=cor16Travel().threads?.[key];
  if(q?.status==='available'&&!cor44StartedThreads().has(key)){
    notify('아직 발견하지 않은 서브스토리입니다. 해당 지역에서 생활하거나 탐험하며 소식을 만나 보세요.');return;
  }
 }
 return cor130PriorResumeThread(key);
};
const cor130PriorHub=cor16RenderHub;
cor16RenderHub=function(list){
 cor130PriorHub(list);
 if(!state?.route||state.event!=='V100')return;
 const t=cor130SideLedger(),metas=COR17_THREAD_DATA[state.route]||[];
 for(const b of [...list.querySelectorAll('button.cor17-thread,button.cor53-side-extra,button.cor110-feature,button.cor112-feature')]){
  const label=b.querySelector('b')?.textContent?.trim()||'';
  let m=metas.find(m=>label===m.name || label.includes(' · '+m.name));
  if(!m && b.dataset.cor112){const a=COR112_STORIES.arcs.find(a=>a.kind===b.dataset.cor112&&a.route===state.route);m=metas.find(x=>x.key===a?.key);}
  if(!m)continue;
  if(t.threads?.[m.key]?.status==='available'&&!cor44StartedThreads().has(m.key))b.remove();
  else if(t.cor130Leads?.includes(m.key)&&!(t.threads[m.key]?.visits>0)){
   const span=b.querySelector('span');if(span)span.textContent=span.textContent;
  }
 }
 const details=list.querySelector('details.cor53-side-picker');if(details&&!details.querySelector('button'))details.remove();
 const note=document.createElement('p');note.className='cor16-travel-note cor130-discovery-hint';
 // 무작위 편성과 사건 재등장 규칙은 플레이어에게 안내하지 않는다.
 const last=state.flags?.cor130LastDiscovery;
 if(last?.day===state.days){const div=document.createElement('div');div.className='muted-box cor130-side-found';div.textContent=last.name+'에 얽힌 소식이 전해졌다.';list.prepend(div);}
};
// One-scene ordinary free encounters may repeat in the same life, but avoid
// identical immediate consecutive narrative encounters if a genuine local alternative exists.
const cor130PriorGoEvent=cor16GoEvent;
cor16GoEvent=function(id,mode){
 if(mode==='free'&&state?.route&&state.event==='V100'&&state.status==='active'&&!state.pending&&!state.combat){
  const t=cor16Travel(),last=t.cor130LastNormal;
  const isNormal=(x)=>/^P(?:108|109|114|115)\d+$/.test(x) && !!EVENT_MAP[x]?.choices?.length;
  if(id===last&&isNormal(id)){
   const localRegion=typeof cor117LocalRegion==='function'?cor117LocalRegion():state.route;
   const choices=cor117LocalScenes(localRegion,cor16Where().id).filter(e=>e.id!==id&&isNormal(e.id));
   if(choices.length){const alt=choices[draw(choices.length)-1];id=alt.id;}
  }
  if(isNormal(id))t.cor130LastNormal=id;
  else if(id!==last)t.cor130LastNormal=null;
 }
 return cor130PriorGoEvent(id,mode);
};
window.__COR130_QA__=()=>({version:VERSION,mainRoute:state?.route||null,sideCandidates:state?.event==='V100'?cor130SideCandidates().map(m=>m.key):[],
 discovered:state?.travel?.cor130Leads||[],threads:state?.route?(COR17_THREAD_DATA[state.route]||[]).length:0,
 lastNormal:state?.travel?.cor130LastNormal||null,discoveryRate:COR130_DISCOVERY_RATE,
 events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length,scouting:typeof window.cor124Scout==='function',audit:audit()});

