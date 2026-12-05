
/* COR v0.0.165 — Random encounters and side stories at genuine story interludes.
 * No changes to EH34 canon, authored episode prose, endings, monsters or master data.
 * A discovered side story starts automatically: the player chooses how to RESPOND
 * to the incident, not which incident to obtain. Interludes can have several slots.
 * 170 encounter and 24 side-story OUTLINES are not silently treated as implemented.
 */
(function(){
'use strict';
const GAP_PROFILE=Object.freeze({
 'S_W15102':{min:3,max:5,side:true,label:'다음 계절의 물길 — 다음 장 사이의 여정'},
 'S_W15105':{min:2,max:4,side:true,label:'다음 계절의 물길 — 다음 장 사이의 여정'},
 'S_S15302':{min:3,max:5,side:true,label:'씨앗을 남기는 사람들 — 다음 장 사이의 여정'},
 'S_S15305':{min:2,max:4,side:true,label:'씨앗을 남기는 사람들 — 다음 장 사이의 여정'},
 'S_S156A02':{min:3,max:5,side:true,label:'들판의 마지막 경계 — 다음 장 사이의 여정'},
 'S_S156A05':{min:2,max:4,side:true,label:'들판의 마지막 경계 — 다음 장 사이의 여정'},
 'S_S15402':{min:3,max:5,side:true,label:'닫힌 수문의 밤 — 다음 장 사이의 여정'},
 'S_S15405':{min:2,max:4,side:true,label:'닫힌 수문의 밤 — 다음 장 사이의 여정'},
 'S_S15502':{min:3,max:5,side:true,label:'세 번째 장부의 빚 — 다음 장 사이의 여정'},
 'S_S15505':{min:2,max:4,side:true,label:'세 번째 장부의 빚 — 다음 장 사이의 여정'},
 'S_S156B02':{min:3,max:5,side:true,label:'부두 끝에 남은 노래 — 다음 장 사이의 여정'},
 'S_S156B05':{min:2,max:4,side:true,label:'부두 끝에 남은 노래 — 다음 장 사이의 여정'},
 'S_S157T02':{min:3,max:5,side:true,label:'눈길의 보급 계약 — 다음 장 사이의 여정'},
 'S_S157T05':{min:2,max:4,side:true,label:'눈길의 보급 계약 — 다음 장 사이의 여정'},
 'S_S157R02':{min:3,max:5,side:true,label:'겨울의 약상자 — 다음 장 사이의 여정'},
 'S_S157R05':{min:2,max:4,side:true,label:'겨울의 약상자 — 다음 장 사이의 여정'},
 'S_S157V02':{min:3,max:5,side:true,label:'명부의 빈칸 — 다음 장 사이의 여정'},
 'S_S157V05':{min:2,max:4,side:true,label:'명부의 빈칸 — 다음 장 사이의 여정'},
 C2:{min:2,max:4,side:true,label:'북부로 향하는 길목의 이야기'},
 C3:{min:2,max:4,side:true,label:'첫 증언 이후의 짧은 여정'},
 C4:{min:4,max:9,side:true,label:'산길에 오르기 전 여러 날의 여정'},
 C5:{min:2,max:4,side:true,label:'봉화대 조사 뒤의 이동'},
 C6:{min:1,max:4,side:true,label:'부상자 후송 뒤의 정비'},
 C7:{min:2,max:5,side:true,label:'다음 수색에 앞선 길과 야영'},
 N_A5_01:{min:1,max:2,side:false,label:'풍차 밖에서 탐사 준비를 하는 짧은 틈'},
 'N_W15103':{min:3,max:5,side:true,label:'다음 계절의 물길 — 다음 장 이전의 안전한 자유 활동'},
 'N_W15106':{min:4,max:6,side:true,label:'다음 계절의 물길 — 다음 장 이전의 안전한 자유 활동'},
 'N_S15303':{min:3,max:5,side:true,label:'씨앗을 남기는 사람들 — 다음 장 이전의 안전한 자유 활동'},
 'N_S15306':{min:3,max:6,side:true,label:'씨앗을 남기는 사람들 — 다음 장 이전의 안전한 자유 활동'},
 'N_S156A03':{min:1,max:2,side:false,label:'들판의 마지막 경계 — 다음 장 이전의 안전한 자유 활동'},
 'N_S156A06':{min:2,max:4,side:true,label:'들판의 마지막 경계 — 다음 장 이전의 안전한 자유 활동'},
 'N_S15503':{min:3,max:6,side:true,label:'세 번째 장부의 빚 — 다음 장 이전의 안전한 자유 활동'},
 'N_S15506':{min:3,max:5,side:true,label:'세 번째 장부의 빚 — 다음 장 이전의 안전한 자유 활동'},
 'N_S156B03':{min:3,max:5,side:true,label:'부두 끝에 남은 노래 — 다음 장 이전의 안전한 자유 활동'},
 'N_S156B06':{min:3,max:6,side:true,label:'부두 끝에 남은 노래 — 다음 장 이전의 안전한 자유 활동'},
 'N_S157T03':{min:1,max:3,side:false,label:'눈길의 보급 계약 — 다음 장 이전의 안전한 자유 활동'},
 'N_S157T06':{min:3,max:5,side:true,label:'눈길의 보급 계약 — 다음 장 이전의 안전한 자유 활동'},
 'N_S157R03':{min:1,max:2,side:false,label:'겨울의 약상자 — 다음 장 이전의 안전한 자유 활동'},
 'N_S157R06':{min:2,max:4,side:true,label:'겨울의 약상자 — 다음 장 이전의 안전한 자유 활동'},
 'N_S157V03':{min:3,max:5,side:true,label:'명부의 빈칸 — 다음 장 이전의 안전한 자유 활동'},
 'N_S157V06':{min:3,max:5,side:true,label:'명부의 빈칸 — 다음 장 이전의 안전한 자유 활동'},
 N_B5_PRE:{min:2,max:4,side:true,label:'검은 돛 출항 전의 항구 준비 시간'},
 N_C5_PRE:{min:2,max:4,side:true,label:'눈보라가 심해지기 전의 초소 준비 시간'},
 A2:{min:2,max:4,side:true,label:'약품 운송길의 마을과 길목'},
 A3:{min:3,max:6,side:true,label:'약품을 전한 뒤 이어지는 길'},
 A4:{min:2,max:5,side:true,label:'국도에서 창고까지 가는 도중'},
 A5:{min:2,max:5,side:true,label:'증언을 들은 뒤의 며칠'},
 B1:{min:1,max:3,side:true,label:'첫 수문 소식을 듣고 이어지는 길'},
 B2:{min:2,max:4,side:true,label:'물길 마을에 머무는 짧은 여정'},
 B3:{min:3,max:6,side:true,label:'수로에 들어가기 전 여러 날의 이동'},
 B4:{min:2,max:5,side:true,label:'수문 조사와 정비 사이의 길'},
 B5:{min:2,max:5,side:true,label:'수로 작업과 피난 준비 사이'}
});
const SCENE_UNIQUE=/^P(?:108|109|114|115)\d+$|^P(?:70|71|72|73|74)\w+$/;
let suppressOldSideDiscovery=false, randomRoll=false;
const ownSideCandidates=cor130SideCandidates;
cor130SideCandidates=function(){return suppressOldSideDiscovery?[]:ownSideCandidates();};
function gapKey(){
 if(!state||state.status!=='active'||state.event!=='V100'||state.pending||state.combat)return null;
 const t=cor16Travel(),c=state.cor162;
 const soc=state.cor170;
 if(soc?.enabled&&soc.activeKey&&t.storyNext===soc.next&&GAP_PROFILE[soc.activeKey])return soc.activeKey;
 if(c?.started&&!c.completed&&state.cor146?.story==='C-legacy'&&[2,3,4,5,6,7].includes(c.interludeAt)&&t.storyNext==='Q162'+String(c.interludeAt+1).padStart(2,'0'))return 'C'+c.interludeAt;
 const x=state.cor175;
 if(x?.activeKey&&x?.story===state.cor146?.story&&t.storyNext===x.resume&&GAP_PROFILE[x.activeKey])return x.activeKey;
 const pre=state.cor174;
 if(pre?.activeGap==='N_A5_01'&&t.storyNext==='P172A02'&&state.cor146?.story==='A-windmill')return 'N_A5_01';
 const a=state.cor164;
 if(a?.started&&!a.completed&&a.interludes?.includes(a.scene)&&t.cor164Interlude&&t.storyNext==='Q164'+a.code+String(a.scene+1).padStart(2,'0'))return a.code+a.scene;
 return null;
}
function ledger(){
 state.cor165??={completedSide:[],lastEncounter:null,history:[],gaps:{},activeSide:null};
 state.cor165.completedSide??=[];state.cor165.history??=[];state.cor165.gaps??={};
 // Prior saves may contain already-started side quests without the v165 tracker.
 if(!state.cor165.activeSide&&state.route){
   const t=cor16Travel();
   const unfinished=(COR17_THREAD_DATA[state.route]||[]).find(m=>t.threads?.[m.key]?.status==='active');
   if(unfinished)state.cor165.activeSide=unfinished.key;
 }
 return state.cor165;
}
function gap(){
 const key=gapKey();if(!key)return null;
 const l=ledger(),p=GAP_PROFILE[key];if(!p)return null;
 if(!l.gaps[key]){
   const baseline=p.min+(draw(p.max-p.min+1)-1);
   // The SYSTEM chooses when the main resumes, not a player skip/extend control.
   // Existing saved lives retain their previously agreed interval budgets.
   const auto=!!(state.cor176?.enabled&&state.cor176.story===state.cor146?.story);
   const rate=auto?draw(100):50;
   const offset=!auto?0:rate<=24?-1:rate<=74?0:rate<=91?1:2;
   const slots=Math.max(1,Math.min(p.max+2,baseline+offset));
   l.gaps[key]={key,label:p.label,slots,remaining:slots,history:[],finished:false,sideReservation:null,
     autoSchedule:auto?{baseline,offset,result:offset<0?'early':offset>0?'late':'normal',build:176}:null};
   logText('[여정] '+p.label+' — 거리와 시간에 맞는 짧은 사건만 발생할 수 있다.');commit();
 }
 const previous=l.gaps[key];
 if(!Object.prototype.hasOwnProperty.call(previous,'sideReservation')){
   const side=l.activeSide;
   const record=side&&previous.history?.find(x=>x.kind==='side'&&x.id===side);
   const meta=side&&(COR17_THREAD_DATA[state.route]||[]).find(x=>x.key===side);
   if(record&&meta){const slots=sideSlotCost(meta);previous.remaining=Math.max(0,previous.remaining-(slots-1));previous.sideReservation={key:side,slots,migratedFrom165:true};}
   else previous.sideReservation=null;
   commit();
 }
 return l.gaps[key];
}
// Reserve the full length of an existing authored side story up front.
// Most short errands have 2 stages; three-/four-stage arcs may only start in a longer gap.
function sideSlotCost(m){
 // Time is a game pacing unit: authored chapters, not actual map kilometres.
 const nodes=Array.isArray(m?.nodes)?m.nodes:[];
 return Math.max(2,nodes.length);
}
function safeEligibleSide(){
 if(!state||state.status!=='active'||state.event!=='V100'||state.pending||state.combat||state.days>=COR39_PACING.sideIntakeCloses)return [];
 const l=ledger(),t=cor16Travel(),seen=new Set(l.completedSide);
 const k=gapKey(),g=k?l.gaps[k]:null;
 if(l.activeSide||(k&&!GAP_PROFILE[k]?.side)|| (g&&g.remaining<2))return [];
 const candidates=[...(ownSideCandidates()||[]), ...(k==='C4'?(COR17_THREAD_DATA.C||[]).filter(m=>m.key==='C:shepherd'&&state.wildernessUnlocked):[]),
  ...(typeof cor131SideLeads==='function'?cor131SideLeads():[])];
 return [...new Map(candidates.map(m=>[m.key,m])).values()].filter(m=>{
   if(m.place!==cor16Where().id)return false;
   const required=cor60EventDestination(t.threads?.[m.key]?.next||m.start,'thread');
   if(required&&required!==cor60Ensure())return false;
   // This is only a filter on actual known time, not a hard-coded list of one quest.
   if(g&&sideSlotCost(m)>g.remaining)return false;
   const q=t.threads?.[m.key];return q?.status==='available'&&!seen.has(m.key)&&cor96CanStart(m.key);
 });
}
function readyExistingSide(){
 const t=cor16Travel(),metas=COR17_THREAD_DATA[state.route]||[];
 return metas.filter(m=>t.threads?.[m.key]?.status==='active' && state.days>=(t.threads[m.key].readyDay||0) &&
   (!m.requiresThread||t.threads[m.requiresThread]?.status==='done') &&
   (cor60EventDestination(t.threads[m.key].next||m.start,'thread')===cor60Ensure()));
}
function randomSide(m,alreadyActive=false){
 const t=cor16Travel(),q=t.threads?.[m.key];if(!q)return false;
 const l=ledger();
 if(!alreadyActive){
   if(q.status!=='available'||!cor96CanStart(m.key)||l.completedSide.includes(m.key))return false;
   q.status='active';q.readyDay=state.days;q.next??=m.start;
   const p=cor44State();if(!p.sideStarts.includes(m.key))p.sideStarts.push(m.key);
   t.cor130Leads??=[];if(!t.cor130Leads.includes(m.key))t.cor130Leads.push(m.key);
   l.completedSide.push(m.key);l.activeSide=m.key;
   logText('[무작위 서브 사건] '+m.name+' — 사건이 벌어졌다. 이제 그 이야기 안에서 대응한다.');
 }else logText('[서브 사건 후속] '+m.name+'의 일이 이어졌다.');
 const previousEvent=state.event;
 cor17ResumeThread(m.key);
 if(state.event!==previousEvent)return true;
 // Do not silently abandon an unresolved story if the existing route guard blocks it.
 logText('[서브 진행 대기] '+m.name+'의 다음 장면이 현재 위치·선행 조건 때문에 보류되었다.');commit();renderGame();
 return false;
}
const oldWander=cor16Wander;
// An optional act of ordinary travel still exists outside authored interludes,
// but the incident drawn is random, and a discovered side quest is not opt-in.
cor16Wander=function(type){
 if(!state||state.status!=='active'||state.event!=='V100'||state.pending||state.combat)return oldWander(type);
 if(!gapKey()&&!ledger().activeSide&&state.days<COR39_PACING.sideIntakeCloses){
   const available=safeEligibleSide();
   if(available.length&&draw(100)<=30){
     const chosen=available[draw(available.length)-1];
     if(randomSide(chosen))return;
   }
 }
 randomRoll=true;suppressOldSideDiscovery=true;
 try{return oldWander(type);}finally{randomRoll=false;suppressOldSideDiscovery=false;}
};
function alternatives(original){
 const seen=new Set(state?.eventsSeen||[]),place=cor16Where()?.id,route=state?.route;
 const recent=new Set(ledger().history.filter(x=>x.kind==='encounter').slice(-6).map(x=>x.id));
 const src=[...(typeof COR115_CONTENT!=='undefined'?COR115_CONTENT.scenes:[]),
   ...(typeof COR114_DATA!=='undefined'?COR114_DATA.scenes:[]),
   ...(typeof COR109_CONTENT!=='undefined'?COR109_CONTENT.scenes:[]),
   ...(typeof COR108_NEW_EVENTS!=='undefined'?COR108_NEW_EVENTS:[])];
 let ids=src.filter(e=>{
   const m=(COR115_INFO?.[e.id]||COR114_INFO?.[e.id]||COR109_INFO?.[e.id]||COR108_INFO?.[e.id]);
   return m && m.place===place&&(m.route===route||m.route==='*')&&!seen.has(e.id);
 }).map(e=>e.id);
 if(place==='road'||place==='woods')ids=ids.concat(COR11_DAILY_IDS.filter(x=>EVENT_MAP[x]));
 else ids=ids.concat(COR11_DAILY_IDS.filter(x=>EVENT_MAP[x]));
 const choices=[...new Set(ids)].filter(x=>x!==original&&x!==ledger().lastEncounter&&EVENT_MAP[x]?.choices?.length &&
  !(SCENE_UNIQUE.test(x)&&seen.has(x)) && !(state.travel?.cor165OneShot||[]).includes(x));
 return choices.filter(x=>!recent.has(x)).length?choices.filter(x=>!recent.has(x)):choices;
}
const oldGoEvent=cor16GoEvent;
cor16GoEvent=function(id,mode){
 if(randomRoll&&mode==='free'&&state?.event==='V100'&&state.status==='active'){
   const l=ledger(),oneShot=SCENE_UNIQUE.test(id),seen=(state.eventsSeen||[]).includes(id);
   const repeated=l.history.filter(x=>x.kind==='encounter').slice(-5).some(x=>x.id===id);
   if(id===l.lastEncounter||repeated||(oneShot&&seen)||(state.travel?.cor165OneShot||[]).includes(id)){
     const alt=alternatives(id);
     if(!alt.length){logText('[길 위] 비슷한 사건이 이어질 뻔했지만 별다른 일 없이 지나갔다.');commit();renderGame();return false;}
     id=alt[draw(alt.length)-1];
   }
   l.lastEncounter=id;
   l.history.push({day:state.days+1,kind:'encounter',id});l.history=l.history.slice(-120);
   if(SCENE_UNIQUE.test(id)){
     state.travel.cor165OneShot??=[];
     if(!state.travel.cor165OneShot.includes(id))state.travel.cor165OneShot.push(id);
   }
 }
 return oldGoEvent(id,mode);
};
function progressActiveSide(){
 const l=ledger();if(!l.activeSide)return false;
 const m=(COR17_THREAD_DATA[state.route]||[]).find(x=>x.key===l.activeSide);
 const q=cor16Travel().threads?.[l.activeSide];
 if(!m||!q||q.status==='done'){l.activeSide=null;const gg=gapKey()?l.gaps[gapKey()]:null;if(gg)gg.sideReservation=null;return false;}
 if(q.status!=='active'){l.activeSide=null;const gg=gapKey()?l.gaps[gapKey()]:null;if(gg)gg.sideReservation=null;return false;}
 const stageKey=m.key+':'+(q.next||m.start);
 l.sideStageChecks??=[];
 l.sideEncounterCount??={};
 // A side chapter may be followed by its own random roadside incident (max 2 per side).
 // One trial per stage avoids repeat-click farming; no canon story content is altered.
 if(!l.sideStageChecks.includes(stageKey)){
   l.sideStageChecks.push(stageKey);
   const used=l.sideEncounterCount[m.key]||0;
   if(used<2 && state.days<COR39_PACING.roamingCloses && draw(100)<=55){
     const wasDay=state.days;
     if(randomEncounter()){
       l.sideEncounterCount[m.key]=used+1;
       l.history.push({kind:'side-chapter-encounter',id:m.key,stage:q.next||m.start,day:wasDay});
       commit();if(state.event==='V100')renderGame();return true;
     }
   }
 }
 const target=cor60EventDestination(q.next||m.start,'thread');
 if(target&&cor60Ensure()!==target&&state.days>=(q.readyDay||0)){
  const here=cor60Ensure(),previous={[here]:null},queue=[here];
  for(let i=0;i<queue.length&&!(target in previous);i++){
   for(const near of COR62_NODES[queue[i]]?.neighbors||[]){if(!(near in previous)&&cor62Unlocked(near)){previous[near]=queue[i];queue.push(near);}}
  }
  if(!(target in previous)){notify('현재 장소에서 이어질 서브 이야기까지 연결된 길이 없습니다.');return false;}
  let step=target;while(previous[step]!==here&&previous[step]!=null)step=previous[step];
  logText('[서브 여정] 후속 장면이 있는 거점까지 지도상의 연결도로로 이동한다.');
  return !!cor61Journey(step);
 }
 if(state.days<(q.readyDay||0)){
   // A short chance encounter may take place on a genuine day between two acts;
   // the side's plot itself is never randomized or interrupted mid-dialogue.
   const gg=gapKey()?ledger().gaps[gapKey()]:null;
   if((!gg||gg.remaining>0)&&state.days<COR39_PACING.roamingCloses && draw(100)<=35){
     const pool=COR11_DAILY_IDS.filter(x=>EVENT_MAP[x]&&x!==ledger().lastEncounter);
     if(pool.length){
       randomRoll=true;suppressOldSideDiscovery=true;
       const next=pool[draw(pool.length)-1];
       try{cor16GoEvent(next,'free');}finally{randomRoll=false;suppressOldSideDiscovery=false;}
       if(state.event!=='V100'){
         if(gg){gg.remaining--;gg.history.push({day:state.days,kind:'encounter-during-side',id:next});}
         return true;
       }
     }
   }
   state.days++;
   logText('[서브 진행] 다음 장면을 기다리며 하루가 흘렀다.');
   commit();renderGame();return true;
 }
 return randomSide(m,true);
}
function randomEncounter(){
 const before=state.days;
 randomRoll=true;suppressOldSideDiscovery=true;
 try{oldWander(draw(100)<=60?'explore':'town');}
 finally{randomRoll=false;suppressOldSideDiscovery=false;}
 if(state.event!=='V100'||state.days>before)return true;
 return false;
}
function advanceGap(){
 if(!requireFresh()||state.pending||state.combat||state.event!=='V100')return;
 const g=gap();if(!g)return;
 const l=ledger();
 // Once a side story is encountered, it must be resolved before returning to the main plot.
 if(l.activeSide){const moved=progressActiveSide();if(!moved&&!ledger().activeSide){commit();renderGame();}return;}
 if(g.remaining<=0||state.days>=COR39_PACING.roamingCloses || state.days>=COR39_PACING.lastTurn-2){
   if(g.finished)return;
   const next=cor16Travel().storyNext;
   const destination=next?cor60EventDestination(next,'story'):null;
   const here=cor60Ensure();
   if(destination&&destination!==here){
     // The prior COR163/164 gap can be in a different mapped settlement from its
     // next authored scene. Traverse real connected roads instead of teleporting.
     const parent={[here]:null},todo=[here];
     for(let i=0;i<todo.length&&!(destination in parent);i++){
       for(const n of (COR62_NODES[todo[i]]?.neighbors||[])){
         if(!(n in parent)){parent[n]=todo[i];todo.push(n);}
       }
     }
     if(!(destination in parent)){notify('다음 이야기의 목적지까지 연결된 길이 없습니다.');return;}
     let step=destination;
     while(parent[step]!==here&&parent[step]!==null)step=parent[step];
     const before=state.days;
     cor60Move(step);
     if(state.days===before){notify('다음 이야기의 길목으로 이동하지 못했습니다.');return;}
     return;
   }
   g.finished=true;
   cor16Resume('story');
   if(state.event==='V100'&&cor16Travel().storyNext===next){g.finished=false;commit();renderGame();}
   return;
 }
 const available=safeEligibleSide();
 if(available.length&&draw(100)<=58){
   const chosen=available[draw(available.length)-1],cost=sideSlotCost(chosen);
   // A side's entire known arc is accounted for; unreserved time can still host encounters.
   if(cost<=g.remaining){
     const entry={kind:'side',day:state.days,id:chosen.key,slots:cost};
     g.remaining-=cost;g.sideReservation={key:chosen.key,slots:cost};g.history.push(entry);
     if(randomSide(chosen))return;
     g.remaining+=cost;g.sideReservation=null;g.history.pop();
   }
 }
 const before=state.days;
 g.remaining--;g.history.push({kind:'encounter-roll',day:state.days});
 if(randomEncounter())return;
 g.history[g.history.length-1].kind='quiet';
 if(state.days===before)state.days++;
 logText('[여정] 이 구간은 별다른 사건 없이 지나갔다.');commit();renderGame();
}
// Older side stories can run over several stages. No pick-list is shown;
// if a stage finishes and a later stage awaits another day, an ordinary encounter
// may occur during the next available gap or ordinary journey activity.
const priorNarrative=cor16Narrative;
cor16Narrative=function(){
 const k=gapKey();
 if(k){return GAP_PROFILE[k].label+'에 접어들었다. 앞선 이야기를 마무리하고 다음 목적지로 움직일 시간이 흘렀다.\n\n이 길에서 누구를 만나고 어떤 일을 겪을지는 미리 고를 수 없다. 사건이 벌어지면 가능한 대응으로 끝낸 뒤, 본래 여정으로 돌아간다.';}
 return priorNarrative();
};
const oldRender=renderGame;
renderGame=function(){
 const result=oldRender();
 if(!state||state.status!=='active'||state.event!=='V100'||state.flags?.prologueViewed===false)return result;
 const list=$('choice-list');if(!list)return result;
 const g=gap();
 if(g){
   const travelButtons=(ledger().activeSide||g.remaining>0)?[...list.querySelectorAll('button.cor62-move, button.cor60-move, button.cor61-move')]:[];
   list.replaceChildren();
   $('scene-title').textContent='이야기 사이의 여정';
   const storyLine=document.createElement('p');storyLine.className='cor16-travel-note';
   // 진행 기회·사건 추첨·재개 조건을 플레이 화면에서 설명하지 않는다.
   const b=document.createElement('button');b.className='choice cor16-hub-choice cor165-advance';
   const heading=document.createElement('b');heading.textContent=ledger().activeSide?'진행 중인 사건을 이어 간다':g.remaining?'여정을 이어 간다':'다음 본편을 이어 간다';
   const hint=document.createElement('span');hint.textContent=ledger().activeSide?'진행 중인 서브스토리가 해결되기 전에는 본편으로 돌아가지 않습니다.':g.remaining?'지역·시간 조건에 맞는 사건이 무작위로 시작됩니다.':'필요하면 다음 이야기의 장소까지 실제 길을 이동합니다.';
   b.append(heading,hint);b.onclick=advanceGap;list.appendChild(b);


   for(const move of travelButtons)list.appendChild(move);
   if(!travelButtons.length)cor167AppendConnectedMoves(list,g);
   return result;
 }
 if(ledger().activeSide){
   const moves=[...list.querySelectorAll('button.cor62-move, button.cor60-move, button.cor61-move')];
   list.replaceChildren();
   const n=document.createElement('p');n.className='cor16-travel-note';
   n.textContent='이미 마주친 서브스토리가 아직 끝나지 않았습니다. 사건을 해결한 다음 다른 모험으로 진행합니다.';
   list.appendChild(n);
   const b=document.createElement('button');b.className='choice cor16-hub-choice cor165-advance';b.textContent='진행 중인 서브스토리를 이어 간다';
   b.onclick=()=>{if(!requireFresh()||state.event!=='V100'||state.pending||state.combat)return;progressActiveSide();renderGame();};
   list.appendChild(b);for(const m of moves)list.appendChild(m);
   return result;
 }
 // Elsewhere the existing exploration controls remain, but the named side/encounter
 // selectors must not contradict the new random discovery rule.
 for(const selector of ['button.cor17-thread','button.cor53-side-extra','button.cor110-feature','button.cor112-feature',
   'button.cor95-free','button.cor61-job','button.cor95-culture','button.cor102-local','button.cor131-accept','button.cor131-decline','section.cor131-lead-box','details.cor53-side-picker']){
   for(const element of list.querySelectorAll(selector))element.remove();
 }
 return result;
};
/* COR v0.0.167 — exact connected-route travel costs in story gaps. */
function cor167AppendConnectedMoves(list,g){
 if(!g||(g.remaining<=0&&!ledger().activeSide))return;
 const here=cor60Ensure(),local=COR62_NODES[here];if(!local)return;
 const heading=document.createElement('div');heading.className='cor16-hub-label';heading.textContent='다른 길로 향한다';
 list.appendChild(heading);
 for(const dest of local.neighbors){
  if(!cor62Unlocked(dest))continue;
  const edge=cor61Edge(here,dest);if(!edge)continue;
  const to=COR62_NODES[dest],b=document.createElement('button');
  b.className='choice cor16-hub-choice cor167-connected-move';
  const t=document.createElement('b');t.textContent=to.name+'(으)로 이동';
  const h=document.createElement('span');h.textContent=edge.name;
  b.append(t,h);b.onclick=()=>cor61Journey(dest);list.appendChild(b);
 }
}
const cor167JourneyBase=cor61Journey;
cor61Journey=function(dest){
 const id=state?.runId,day=state?.days,where=state?.route?cor60Ensure():null;
 const g=gapKey()?gap():null,edge=where?cor61Edge(where,dest):null;
 const charge=!!(g&&g.remaining>0&&!ledger().activeSide&&state?.event==='V100');
 // Local route length is not an absolute bar to a game-paced interlude.
 const ok=cor167JourneyBase(dest);
 if(ok&&charge&&state?.runId===id&&state.days>day){
  const cost=Math.min(g.remaining,1);
  g.remaining=Math.max(0,g.remaining-cost);
  g.history.push({kind:'travel',day,from:where,to:dest,slots:cost});
  commit();if(state.event==='V100')renderGame();
 }
 return ok;
};
cor60Move=cor61Journey;

/* COR v0.0.169 — authorized COR-only short encounters and authored two-scene side stories.
   No changes to EH34; not sourced from unpublished novels or TH candidates. */
const COR169_CONTENT={"micro":[{"id":"D169A01","title":"젖은 씨앗 자루","region":"곡창 마을의 짧은 비","type":"일상","text":"비를 피해 창고로 옮기던 씨앗 자루 하나가 찢어졌다. 창고지기는 젖은 씨앗을 마른 씨앗과 섞어 두면 나중에 어느 쪽이 상했는지 알 수 없다고 말한다. 바쁜 사람들은 다음 수레가 오기 전에 바닥을 치워야 한다.","choices":[{"text":"젖은 씨앗을 따로 담아 표시한다","auto":true,"result":"창고지기와 자루마다 새 표식을 달았다. 손이 더 갔지만 남은 수량을 확인할 수 있게 됐다.","ok":{"flags":{"cor169_D169A01_0":true}},"next":"V100"},{"text":"주변 사람들과 젖은 자루를 먼저 옮긴다","auto":true,"result":"우선 씨앗을 비에서 지켰다. 상한 양은 다음 날 다시 세기로 했다.","ok":{"flags":{"cor169_D169A01_1":true}},"next":"V100"}],"cor169Route":"A","cor169Place":"village"},{"id":"D169A02","title":"두 장의 인수표","region":"국도 옆 중계 창고","type":"일상","text":"운송인 둘이 똑같은 식량 자루를 서로 자신의 인수품이라 말한다. 마차가 떠난 뒤에는 확인할 길이 없다. 두 종이의 서명이 닮았어도 기록된 수레바퀴 수는 서로 다르다.","choices":[{"text":"화물 묶음과 운송표를 맞대어 본다","auto":true,"result":"묶음끈에 남은 표식을 확인해 잘못 옮겨 적은 줄을 찾아냈다.","ok":{"flags":{"cor169_D169A02_0":true}},"next":"V100"},{"text":"마차가 떠나지 않게 잠시 길을 비운다","auto":true,"result":"잠시 시간이 걸렸으나 어느 쪽도 물건을 잃지 않았다.","ok":{"flags":{"cor169_D169A02_1":true}},"next":"V100"}],"cor169Route":"A","cor169Place":"road"},{"id":"D169A03","title":"비탈길의 부러진 바퀴","region":"완만한 곡창 비탈길","type":"일상","text":"바퀴살 하나가 부러져 수레가 기울었다. 주인은 혼자서 짐을 들어 올리려 한다. 옆쪽 풀밭에는 짐을 잠깐 내려놓을 공간이 있다.","choices":[{"text":"짐을 내려 무게를 덜어 준다","auto":true,"result":"수레는 다시 똑바로 섰고, 주인은 무거운 자루를 둘로 나눠 실었다.","ok":{"flags":{"cor169_D169A03_0":true}},"next":"V100"},{"text":"안전한 길을 먼저 살피고 수리인을 부른다","auto":true,"result":"빠른 해결은 아니지만 더 큰 사고 없이 수리할 수 있었다.","ok":{"flags":{"cor169_D169A03_1":true}},"next":"V100"}],"cor169Route":"A","cor169Place":"road"},{"id":"D169A04","title":"좁은 다리의 두 수레","region":"마을과 마을 사이 작은 다리","type":"일상","text":"마주 온 두 수레가 다리 한가운데서 멈췄다. 누구도 일부러 밀어붙이지 않았지만, 뒤따라오던 사람들의 불평이 커진다.","choices":[{"text":"짐이 적은 수레부터 뒤로 빼도록 돕는다","auto":true,"result":"두 마차가 안전하게 엇갈렸고, 기다리던 행렬도 다시 움직였다.","ok":{"flags":{"cor169_D169A04_0":true}},"next":"V100"},{"text":"다리 아래 우회로가 안전한지 살펴본다","auto":true,"result":"짧은 우회로를 확인하고 사람들을 나누어 보냈다.","ok":{"flags":{"cor169_D169A04_1":true}},"next":"V100"}],"cor169Route":"A","cor169Place":"road"},{"id":"D169A05","title":"산림 가장자리의 널빤지","region":"숲 가장자리 임시 작업장","type":"일상","text":"며칠 전 비바람으로 길가 판자가 휘었다. 목수는 마른 나무를 구하기 전까지 큰 수레가 지나갈 수 없다고 한다.","choices":[{"text":"남은 판자를 정리하고 튼튼한 곳부터 고친다","auto":true,"result":"가장 위험했던 가장자리가 다시 고정됐다.","ok":{"flags":{"cor169_D169A05_0":true}},"next":"V100"},{"text":"수레에 위험한 부분을 표시해 우회시킨다","auto":true,"result":"누구도 다치지 않고 길을 돌아갔다.","ok":{"flags":{"cor169_D169A05_1":true}},"next":"V100"}],"cor169Route":"A","cor169Place":"woods"},{"id":"D169A06","title":"추수 뒤의 식사","region":"마을 공동 부엌","type":"일상","text":"추수에 참여한 일꾼들이 늦은 식사를 기다린다. 급히 만든 수프는 묽지만, 모두에게 돌아갈 만큼은 된다.","choices":[{"text":"국을 나르고 빈 그릇을 거둔다","auto":true,"result":"부엌이 한결 한가해졌다. 다음 차례도 자리에 앉을 수 있었다.","ok":{"flags":{"cor169_D169A06_0":true}},"next":"V100"},{"text":"남은 식량을 다음 날까지 보관하도록 돕는다","auto":true,"result":"남은 식재료를 분류해 낭비를 줄였다.","ok":{"flags":{"cor169_D169A06_1":true}},"next":"V100"}],"cor169Route":"A","cor169Place":"village"},{"id":"D169B01","title":"수문 앞의 젖은 장부","region":"도시동맹 수로 곁","type":"일상","text":"수문 작업자의 기록장이 물에 빠져 숫자가 번졌다. 몇 시에 문을 열었는지 서로 기억이 다르다. 수위표와 선박 출입표는 아직 젖지 않았다.","choices":[{"text":"수위표와 출입표의 시각을 대조한다","auto":true,"result":"두 기록을 맞대어 누락된 시간을 좁혔다.","ok":{"flags":{"cor169_D169B01_0":true}},"next":"V100"},{"text":"젖은 장부를 먼저 말리고 새 표지를 붙인다","auto":true,"result":"읽을 수 있는 부분을 최대한 살렸다.","ok":{"flags":{"cor169_D169B01_1":true}},"next":"V100"}],"cor169Route":"B","cor169Place":"road"},{"id":"D169B02","title":"물레방앗간의 빈 자루","region":"작은 물길 마을","type":"일상","text":"방앗간 주인이 곡물을 담을 자루가 부족해 손님을 돌려보내려 한다. 옆 창고에는 오래됐지만 깨끗한 천이 남아 있다.","choices":[{"text":"천을 확인해 임시 자루를 만드는 일을 돕는다","auto":true,"result":"방앗간이 오늘 맡은 곡물은 빠짐없이 담아냈다.","ok":{"flags":{"cor169_D169B02_0":true}},"next":"V100"},{"text":"다른 마을의 자루를 빌릴 수 있는지 알아본다","auto":true,"result":"반나절 뒤 자루를 빌려 와 급한 손님부터 처리했다.","ok":{"flags":{"cor169_D169B02_1":true}},"next":"V100"}],"cor169Route":"B","cor169Place":"village"},{"id":"D169B03","title":"선착장의 바뀐 번호표","region":"운하 중간 선착장","type":"일상","text":"수송선 두 척의 화물 번호표가 서로 바뀌었다. 물건은 그대로지만 인수처가 달라지면 작은 상인들이 손해를 볼 수 있다.","choices":[{"text":"묶음에 적힌 원래 수취인을 확인한다","auto":true,"result":"잘못 붙은 표를 바르게 정리했다.","ok":{"flags":{"cor169_D169B03_0":true}},"next":"V100"},{"text":"선주들과 함께 목록을 새로 작성한다","auto":true,"result":"선주들은 서로의 서명 아래 정정 내역을 남겼다.","ok":{"flags":{"cor169_D169B03_1":true}},"next":"V100"}],"cor169Route":"B","cor169Place":"road"},{"id":"D169B04","title":"돛줄에 걸린 나뭇가지","region":"하천을 따르는 낮은 수로","type":"일상","text":"비바람에 꺾인 나뭇가지가 작은 배의 줄을 붙들었다. 물살은 빠르지 않지만 선주가 무리하게 잡아당기면 돛대가 손상될 수 있다.","choices":[{"text":"배를 고정한 뒤 가지를 잘라 낸다","auto":true,"result":"돛줄을 손상하지 않고 배가 풀려났다.","ok":{"flags":{"cor169_D169B04_0":true}},"next":"V100"},{"text":"주변 배들에게 돌아가는 물길을 알린다","auto":true,"result":"배 몇 척이 잠시 돌아갔지만 더 큰 사고는 없었다.","ok":{"flags":{"cor169_D169B04_1":true}},"next":"V100"}],"cor169Route":"B","cor169Place":"road"},{"id":"D169B05","title":"서명란이 비어 있는 계약서","region":"발트하펜의 시장 회랑","type":"일상","text":"두 상인이 계약 내용을 읽었지만 마지막 서명란은 비어 있다. 서두르면 오늘 거래를 마칠 수 있으나 납품 날짜에 서로 다른 말을 하고 있다.","choices":[{"text":"납품일과 대금 지급일을 다시 읽어 준다","auto":true,"result":"서로의 착오가 풀려 문서를 고쳐 썼다.","ok":{"flags":{"cor169_D169B05_0":true}},"next":"V100"},{"text":"중립 서기에게 확인을 부탁한다","auto":true,"result":"상인들은 거래를 미루는 대신 분쟁의 위험을 줄였다.","ok":{"flags":{"cor169_D169B05_1":true}},"next":"V100"}],"cor169Route":"B","cor169Place":"capital"},{"id":"D169B06","title":"정박한 배의 등불","region":"물길 마을 선착장","type":"일상","text":"저녁이 되자 배 하나의 등불이 꺼졌다. 선원은 기름을 절약하고 싶지만 수로를 오가는 다른 배는 위치를 알아야 한다.","choices":[{"text":"남은 기름을 나눠 안전등을 켠다","auto":true,"result":"좁은 물길에서 다른 배가 미리 속도를 줄였다.","ok":{"flags":{"cor169_D169B06_0":true}},"next":"V100"},{"text":"임시 반사 표지를 달아 놓는다","auto":true,"result":"등불이 약해도 배의 위치를 알 수 있게 됐다.","ok":{"flags":{"cor169_D169B06_1":true}},"next":"V100"}],"cor169Route":"B","cor169Place":"village"},{"id":"D169C01","title":"눈길의 잘못된 표식","region":"북쪽 초소 연결길","type":"일상","text":"눈이 내린 뒤 길목 표지판의 방향이 바뀌어 있다. 일부러 손댄 것인지 바람에 느슨해진 것인지는 알 수 없다. 수레는 이미 그쪽으로 향하려 한다.","choices":[{"text":"표지의 못과 오래된 발자국을 확인한다","auto":true,"result":"돌아가는 길이 아니라 초소로 가는 길임을 확인하고 표지를 바로 세웠다.","ok":{"flags":{"cor169_D169C01_0":true}},"next":"V100"},{"text":"수레를 멈춰 안전한 길을 다시 확인한다","auto":true,"result":"수레는 조금 늦게 출발했지만 길을 잃지 않았다.","ok":{"flags":{"cor169_D169C01_1":true}},"next":"V100"}],"cor169Route":"C","cor169Place":"road"},{"id":"D169C02","title":"추위 속의 빈 화로","region":"북방 길목 마을","type":"일상","text":"피난민이 쉬어 가던 작은 쉼터의 화로가 꺼졌다. 마을 사람들은 장작을 아끼면서도 손이 언 사람들을 돌봐야 한다.","choices":[{"text":"장작을 나누고 바람막이를 고친다","auto":true,"result":"불이 오래 유지되자 사람들은 차례로 손을 녹였다.","ok":{"flags":{"cor169_D169C02_0":true}},"next":"V100"},{"text":"근처 여관의 빈 방을 알아본다","auto":true,"result":"노약자 몇 명이 따뜻한 곳으로 옮겨 갔다.","ok":{"flags":{"cor169_D169C02_1":true}},"next":"V100"}],"cor169Route":"C","cor169Place":"village"},{"id":"D169C03","title":"보급품의 흐린 도장","region":"변경 초소 창고 앞","type":"일상","text":"식량이 든 상자 몇 개의 도장이 흐려졌다. 경비병은 도장이 보이지 않는다고 바로 폐기하자고 하고, 보급 담당은 출고 장부부터 확인하자고 말한다.","choices":[{"text":"창고 기록과 상자 속 품목을 대조한다","auto":true,"result":"누락된 도장을 정정하고 쓸 수 있는 식량을 지켰다.","ok":{"flags":{"cor169_D169C03_0":true}},"next":"V100"},{"text":"의심스러운 상자만 따로 두고 새 표식을 만든다","auto":true,"result":"확인되지 않은 물품이 섞이지 않도록 보관했다.","ok":{"flags":{"cor169_D169C03_1":true}},"next":"V100"}],"cor169Route":"C","cor169Place":"road"},{"id":"D169C04","title":"바람에 덮인 자국","region":"산길의 낮은 소나무 숲","type":"일상","text":"새 눈이 오래된 발자국을 덮었다. 한쪽에서는 사람 발자국이 끊기고 다른 쪽에는 짐승 자국이 난다. 어느 방향으로 누가 지나갔는지 단정할 수 없다.","choices":[{"text":"발자국을 구별해 위험한 구간을 표시한다","auto":true,"result":"길손들이 깊은 눈에 빠지지 않을 길을 찾았다.","ok":{"flags":{"cor169_D169C04_0":true}},"next":"V100"},{"text":"괜히 추적하지 않고 마을에 알린다","auto":true,"result":"마을의 순찰대가 안전한 곳부터 확인했다.","ok":{"flags":{"cor169_D169C04_1":true}},"next":"V100"}],"cor169Route":"C","cor169Place":"woods"},{"id":"D169C05","title":"불침번 교대의 지각","region":"북방 보루 인근 길목","type":"일상","text":"초소의 불침번 하나가 잠을 설쳤다며 교대 시간에 늦었다. 다른 병사는 자신의 몫이 늘었다고 불평한다. 서로의 불만이 커지기 전에 안전을 확인해야 한다.","choices":[{"text":"근무표를 정리하고 교대를 돕는다","auto":true,"result":"밤새 비어 있던 구간 없이 교대가 마무리됐다.","ok":{"flags":{"cor169_D169C05_0":true}},"next":"V100"},{"text":"지친 병사가 쉬도록 근처 숙영지를 살핀다","auto":true,"result":"경비 담당이 교대 인원을 다시 배치했다.","ok":{"flags":{"cor169_D169C05_1":true}},"next":"V100"}],"cor169Route":"C","cor169Place":"road"},{"id":"D169C06","title":"돌아온 장갑 한 짝","region":"북방의 작은 여관","type":"일상","text":"여관 탁자에 낡은 장갑 하나가 놓였다. 여관주인은 주인을 찾지 못해 물건을 보관하고 있다. 값비싼 물건도 아니지만 누군가는 추운 길에서 잃어버렸을 것이다.","choices":[{"text":"여관 출입 장부를 살펴 주인을 수소문한다","auto":true,"result":"그날 밤 묵었던 여행자가 돌아와 장갑을 찾아갔다.","ok":{"flags":{"cor169_D169C06_0":true}},"next":"V100"},{"text":"눈에 띄는 곳에 보관 안내를 남긴다","auto":true,"result":"며칠 뒤 주인이 장갑을 찾아갔다는 소식을 들었다.","ok":{"flags":{"cor169_D169C06_1":true}},"next":"V100"}],"cor169Route":"C","cor169Place":"village"}],"sides":[{"id":"A169S01","title":"도착하지 않은 자루","region":"곡창 마을 창고","type":"서브","text":"어제 들어왔어야 할 작은 수레의 자루 넷이 목록에서 빠졌다. 창고 서기는 수레가 사라졌다고 단정하지 않고, 마지막 중계소의 영수증을 보여 준다.\n\n“이상한 건 도착 수량보다 서명 시간입니다. 같은 수레가 같은 오후에 두 곳에 있었다고 쓰여 있어요.”","choices":[{"text":"영수증의 시간을 차근차근 대조한다","auto":true,"result":"시각을 잘못 적은 줄이 드러났다. 자루들은 아직 중계소에 있다.","ok":{"flags":{"cor169_A169S01_0":true}},"next":"A169S02"},{"text":"중계소로 가는 사람에게 확인을 부탁한다","auto":true,"result":"확인 편지를 받은 서기가 기다리기로 했다. 어디에서도 분실이 확정된 것은 아니었다.","ok":{"flags":{"cor169_A169S01_1":true}},"next":"A169S02"}]},{"id":"A169S02","title":"수레가 돌아오는 아침","region":"곡창 마을 창고","type":"서브","text":"다음 날 중계소에서 짐수레가 왔다. 빠졌던 자루는 모두 남아 있었지만, 늦어진 배송 때문에 기다린 사람들이 있었다. 서기는 영수증의 잘못을 지우지 않고 고친 이유를 옆에 적었다.\n\n“늦은 이유를 남겨야 다음에는 덜 늦을 테니까요.”","choices":[{"text":"기록과 실물을 다시 세어 인수한다","auto":true,"result":"물품은 빠짐없이 전달됐고, 서기도 다음 출발 시간을 기록했다.","ok":{"flags":{"cor169_A169S02_0":true}},"next":"V100"},{"text":"늦게 받은 사람들에게 먼저 상황을 설명한다","auto":true,"result":"불평이 사라지지는 않았지만 어디서 지연됐는지 모두 알게 됐다.","ok":{"flags":{"cor169_A169S02_1":true}},"next":"V100"}]},{"id":"B169S01","title":"서로 다른 수위표","region":"운하 곁 수문","type":"서브","text":"마른 날에는 같은 숫자를 가리키던 두 수위표가 오늘은 다르게 표시된다. 작업자들은 어느 쪽이 맞는지 의논한다. 잘못 읽으면 배가 바닥에 닿을 수도 있다.\n\n한 젊은 일꾼이 부러진 자의 끝을 보여 준다. 그 부분부터 눈금이 어긋난 모양이다.","choices":[{"text":"부러진 자의 길이를 다시 재어 본다","auto":true,"result":"바닥이 아니라 수위표 한쪽의 길이가 달라져 있었다.","ok":{"flags":{"cor169_B169S01_0":true}},"next":"B169S02"},{"text":"선주들에게 잠시 정박을 요청한다","auto":true,"result":"배들은 기다리기로 했다. 그 사이 작업자들이 표식을 비교했다.","ok":{"flags":{"cor169_B169S01_1":true}},"next":"B169S02"}]},{"id":"B169S02","title":"새 표식과 오래된 표식","region":"운하 곁 수문","type":"서브","text":"같은 수로를 두 번 재자 차이가 좁혀졌다. 문제는 조그만 표식 하나였지만, 모두가 서둘러 건너려 했다면 더 큰 손실이 생길 뻔했다. 작업자는 새 나무판을 세우면서도 옛 표식을 바로 버리지는 않았다.","choices":[{"text":"두 판의 차이를 운항 장부에 남긴다","auto":true,"result":"나중에 같은 혼란이 일어나지 않도록 확인 기록이 남았다.","ok":{"flags":{"cor169_B169S02_0":true}},"next":"V100"},{"text":"수로를 처음 지나가는 선장에게 표시를 알려 준다","auto":true,"result":"선장은 새 눈금을 확인하고 안전하게 출항했다.","ok":{"flags":{"cor169_B169S02_1":true}},"next":"V100"}]},{"id":"C169S01","title":"벽틈으로 들어오는 밤바람","region":"북방 길목 마을","type":"서브","text":"장터와 초소 사이 쉼터의 창틀이 벌어져 밤마다 찬 바람이 들어온다. 머무는 사람들 가운데 목수는 없지만, 남은 판자와 천조각은 있다.\n\n누군가는 내일 정식 수리를 기다리자고 하고 다른 이는 당장 손을 움직이자고 한다.","choices":[{"text":"창틀을 임시로 막고 새벽에 확인한다","auto":true,"result":"바람이 줄었지만 다음 날에는 틈을 다시 살펴야 한다.","ok":{"flags":{"cor169_C169S01_0":true}},"next":"C169S02"},{"text":"자재를 분류해 수리할 사람에게 넘긴다","auto":true,"result":"쓸 수 있는 못과 판자를 정리해 두었다.","ok":{"flags":{"cor169_C169S01_1":true}},"next":"C169S02"}]},{"id":"C169S02","title":"아침에 남은 작은 온기","region":"북방 길목 마을","type":"서브","text":"동이 틀 때 쉼터의 바닥이 아직 따뜻했다. 벽에 댄 판자가 흔들리지 않자 사람들은 다시 잠자리를 정리했다. 모두에게 넉넉한 장소가 된 것은 아니지만, 하룻밤의 추위를 조금 덜었다.\n\n아침을 먹은 사람 하나가 남은 못을 상자에 돌려놓았다.","choices":[{"text":"수리한 부분을 살피고 관리표를 남긴다","auto":true,"result":"다음에 손볼 곳이 무엇인지 기록에 남겼다.","ok":{"flags":{"cor169_C169S02_0":true}},"next":"V100"},{"text":"머문 사람들과 함께 정리한 뒤 떠난다","auto":true,"result":"쉴 곳이 필요한 다음 여행자를 위해 자리를 비워 두었다.","ok":{"flags":{"cor169_C169S02_1":true}},"next":"V100"}]}],"meta":[{"route":"A","key":"A:cor169:cart","name":"잊힌 수레의 수량","start":"A169S01","nodes":["A169S01","A169S02"],"place":"village","hint":"주변 사람들이 작은 일을 해결할 동행을 찾고 있다."},{"route":"B","key":"B:cor169:marker","name":"물높이의 두 눈금","start":"B169S01","nodes":["B169S01","B169S02"],"place":"road","hint":"주변 사람들이 작은 일을 해결할 동행을 찾고 있다."},{"route":"C","key":"C:cor169:stove","name":"함께 고친 쉼터","start":"C169S01","nodes":["C169S01","C169S02"],"place":"village","hint":"주변 사람들이 작은 일을 해결할 동행을 찾고 있다."}]};
for (const e of [...COR169_CONTENT.micro,...COR169_CONTENT.sides]){
 if(EVENT_MAP[e.id])throw Error('COR169 duplicate '+e.id);
 EVENTS.push(e);EVENT_MAP[e.id]=e;
}
for (const m of COR169_CONTENT.meta){
 COR17_THREAD_DATA[m.route].push({key:m.key,name:m.name,start:m.start,nodes:m.nodes,place:m.place,hint:m.hint});
}
// Add bounded route/location-sensitive encounters into existing random travel flow.
// Existing wilderness combat and historical encounter pools remain reachable.
const cor169PriorEncounter=randomEncounter;
randomEncounter=function(){
 const here=cor16Where(),l=ledger(),recent=new Set(l.history.filter(x=>x.kind==='encounter').slice(-7).map(x=>x.id));
 let pool=COR169_CONTENT.micro.filter(e=>e.cor169Route===state.route&&e.cor169Place===here.id &&
    !(e.id==='D169A01'&&(state.eventsSeen||[]).includes(e.id)));
 if(pool.length&&draw(100)<=52){
  let fresh=pool.filter(e=>!recent.has(e.id)&&!(state.eventsSeen||[]).includes(e.id));
  if(!fresh.length)fresh=pool.filter(e=>!recent.has(e.id));
  if(!fresh.length)fresh=pool;
  const event=fresh[draw(fresh.length)-1];
  const before=state.event;
  randomRoll=true;suppressOldSideDiscovery=true;
  try{cor16GoEvent(event.id,'free');}finally{randomRoll=false;suppressOldSideDiscovery=false;}
  if(state.event!==before)return true;
 }
 return cor169PriorEncounter();
};
window.__COR169_QA__=()=>({version:VERSION,addedEncounters:COR169_CONTENT.micro.length,addedSideStories:COR169_CONTENT.meta.map(x=>x.key),addedSideScenes:COR169_CONTENT.sides.length,totalEvents:EVENTS.length,totalItems:ITEMS.length,totalEndings:Object.keys(ENDINGS).length,audit:audit(),event:state?.event,route:state?.route,place:state?.route?cor16Where().id:null,activeSide:state?.cor165?.activeSide||null,gap:gapKey()});

window.__COR168_QA__=()=>({version:VERSION,profiles:Object.fromEntries(Object.entries(GAP_PROFILE).map(([k,p])=>[k,{min:p.min,max:p.max,side:p.side}])),gapKey:gapKey(),gap:gapKey()?gap():null,history:state?.cor165?.history?.slice(-15)||[],activeSide:state?.cor165?.activeSide||null,events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length,audit:audit()});
window.__COR167_QA__=()=>({version:VERSION,event:state?.event,day:state?.days,
 gap:gapKey()?gap():null,node:state?.route?cor60Ensure():null,
 mainNext:state?.travel?.storyNext,activeSide:state?.cor165?.activeSide,
 activeThreads:state?.route?(COR17_THREAD_DATA[state.route]||[]).filter(m=>state.travel?.threads?.[m.key]?.status==='active').map(m=>m.key):[],
 eventCount:EVENTS.length,itemCount:ITEMS.length,endingCount:Object.keys(ENDINGS).length,audit:audit()});
window.__COR166_QA__=()=>({
 gapInfo:gapKey()?ledger().gaps[gapKey()]:null,
 sideSlotExamples:{short2:sideSlotCost({nodes:['a','b']}),medium3:sideSlotCost({nodes:['a','b','c']}),long4:sideSlotCost({nodes:['a','b','c','d']})},
 twoShortSideMinimumSlots:4,
 integratedInMain:['C1','A1','B1'],otherMain12Implemented:false,
 events:EVENTS.length,items:ITEMS.length,lifetimeEndings:Object.keys(ENDINGS).length,audit:audit()
});
window.__COR165_QA__=()=>({
 route:state?.route,day:state?.days,event:state?.event,gap:gapKey(),
 remaining:gapKey()?gap()?.remaining:null,
 usedSide:state?.cor165?.completedSide||[],lastEncounter:state?.cor165?.lastEncounter||null,
 encounterHistory:state?.cor165?.history?.slice(-10)||[],
 existingSideCount:state?.route?(COR17_THREAD_DATA[state.route]||[]).length:0,
 implementedNewSide24:false,implementedNewEncounter170:false,
 events:EVENTS.length,items:ITEMS.length,lifetimeEndings:Object.keys(ENDINGS).length,
 audit:audit()
});
})();
