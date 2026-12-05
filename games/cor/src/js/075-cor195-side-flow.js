
/* COR v0.0.195 — side-episode continuity, verified against 40 authored side arcs.
   Game-only runtime repair; no event decisions, economy, endings or EH34 canonical changes. */
(function(){'use strict';
 const findActive=()=>{
  if(!state||state.status!=='active'||!state.route)return null;
  const tr=cor16Travel(),metas=COR17_THREAD_DATA[state.route]||[];
  const entries=metas.filter(m=>tr.threads?.[m.key]?.status==='active');
  if(entries.length!==1)return null;
  const meta=entries[0],q=tr.threads[meta.key];
  return q?.next&&meta.nodes.includes(q.next)?{meta,q,tr}:null;
 };
 // For three older five-part arcs, the legacy hub/resume chain drops the next
 // scene. Retain the original branch choice and earned rewards: only repair
 // navigation AFTER the game's own transition has tried to resume normally.
 function resumeScene(){
  if(cor227Finalizing||cor227EndingActive()||!state||state.status!=='active'||state.event!=='V100'||state.pending||state.combat||state.autoBattle)return false;
  const arc=findActive();if(!arc)return false;
  const {meta,q,tr}=arc,next=q.next;
  if(!EVENT_MAP[next]||state.days>=COR39_PACING.lastTurn)return false;
  const dest=cor60EventDestination(next,'thread');
  if(dest&&COR60_NODES[dest]){
   const from=tr.cor60Node;
   tr.cor60Node=dest;tr.place=COR60_NODES[dest].area;
   tr.cor60Visited??=[];
   if(!tr.cor60Visited.includes(dest))tr.cor60Visited.push(dest);
   if(from!==dest)logText('일행과 함께 '+COR60_NODES[dest].name+'에 도착했다.');
  }
  // The existing event's content/choices/outcomes are never reconstructed.
  tr.mode='thread';tr.activeThread=meta.key;tr.activeEvent=next;tr.sideNext=null;
  state.event=next;state.days++;
  if(!state.eventsSeen.includes(next))state.eventsSeen.push(next);
  if(COR11_MONSTER_IDS.includes(next))state.combat=cor18CombatInit(next);
  logText('— '+EVENT_MAP[next].title+' —');
  if(!commit())return false;
  renderGame();return true;
 }
 const priorNext=nextEvent;
 nextEvent=function(...args){
  const was=state?.travel?.activeThread;
  const r=priorNext(...args);
  if(was && state?.event==='V100' && !state.pending && !state.combat && findActive())resumeScene();
  return r;
 };
 const priorRender=renderGame;
 renderGame=function(...args){
  const r=priorRender(...args);
  if(state?.event==='V100'&&!state.pending&&findActive()){
   const btn=[...document.querySelectorAll('#choice-list button')].find(b=>b.textContent.includes('일행에게 돌아간다'));
   if(btn)btn.onclick=()=>{if(!resumeScene())notify('일행의 다음 행선지를 확인할 수 없습니다.');};
  }
  return r;
 };
 // Convert developer-style Korean placeholder particles in the activity log.
 const priorLog=logText;
 logText=function(line){
  if(typeof line==='string')line=line.replace(/([가-힣]+)(을\(를\)|이\(가\)|은\(는\)|과\(와\))/g,(whole,word,particle)=>{
   const tail=word.charCodeAt(word.length-1),hasJong=tail>=0xAC00&&tail<=0xD7A3&&(tail-0xAC00)%28!==0;
   const pair={'을(를)':['을','를'],'이(가)':['이','가'],'은(는)':['은','는'],'과(와)':['과','와']}[particle];
   return word+pair[hasJong?0:1];
  });
  return priorLog(line);
 };
 window.__COR195_QA__=()=>({version:VERSION,event:state?.event,side:findActive()?.meta.key||null,audit:audit()});
})();
