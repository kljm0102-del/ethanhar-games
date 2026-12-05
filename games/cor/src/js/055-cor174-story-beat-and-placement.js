
/* v0.0.174 — stage 2. Chapters are narrative beats, not mandatory days.
   New-run-only pacing compatibility, no EH34/source synopsis edits. */
(function(){
'use strict';
const SOCIAL=['A-water','A-seed','A-field','B-gate','B-credit','B-song','C-trade','C-relief','C-civic'];
const SAFE_PROFILE={
 'A-legacy':{group:'multi',protected:'battle/urgent rescue'},
 'A-water':{group:'multi',protected:'water gate immediate emergency'},
 'A-seed':{group:'multi',protected:'distribution decision in progress'},
 'A-field':{group:'multi',protected:'animal attack'},
 'A-windmill':{group:'one-short',protected:'once underground, fights and collapsing tunnels'},
 'B-legacy':{group:'multi',protected:'water monster confrontation'},
 'B-gate':{group:'none',protected:'single night; no time for external incidents'},
 'B-credit':{group:'multi',protected:'debt hearing/confrontation'},
 'B-song':{group:'multi',protected:'live performance in progress'},
 'B-black-sails':{group:'none',protected:'at-sea continuous chase and rescue'},
 'C-legacy':{group:'multi',protected:'active pursuit and confrontation'},
 'C-trade':{group:'multi',protected:'emergency supply transfer'},
 'C-relief':{group:'multi',protected:'urgent patient treatment'},
 'C-civic':{group:'multi',protected:'privacy hearing'},
 'C-last-wall':{group:'none',protected:'continuous blizzard siege'}
};
const prevSelect=cor150SelectMain;
cor150SelectMain=function(id){
 const res=prevSelect(id);
 if(res&&state?.cor146?.story===id&&SAFE_PROFILE[id]){
  state.cor174={enabled:true,story:id,storyBeats:1,activeGap:null,gapSeen:[],lastStoryEvent:state.event,version:174};commit();
 }
 return res;
};
const prevNext=nextEvent;
nextEvent=function(){
 const c=state?.cor174;
 const before=state?{day:state.days,event:state.event,to:state.pending?.next,story:state.cor146?.story,run:state.runId,active:state.status==='active'}:null;
 const isSocial=!!(before&&c?.enabled&&c.story===before.story&&SOCIAL.includes(before.story)
  &&before.story!=='B-gate'&&COR150_SOCIAL_IDS[before.story]?.includes(before.event)
  &&COR150_SOCIAL_IDS[before.story]?.includes(before.to));
 const isWindmill=!!(before&&c?.enabled&&c.story==='A-windmill'&&before.event==='P172A01'&&before.to==='P172A02'
  &&!c.gapSeen.includes('N_A5_01'));
 const result=prevNext();
 if(!before||!state||state.runId!==before.run||state.status!=='active'||!c?.enabled)return result;
 if(isSocial&&state.days===before.day+1){
  // Old seven-scene social script charged one full day per next chapter; release that coupling.
  // Separate jobs, rests, movement and optional gap actions still advance life pacing normally.
  state.days=before.day;logText('[이야기 진행] 장면은 이어졌으며 별도 생애 회차는 소비하지 않았다.');
 }
 if(before.event!==state.event&&before.event!=='V100'&&before.to){
  c.storyBeats=(c.storyBeats||1)+1;c.lastStoryEvent=before.event;
 }
 if(isWindmill&&((state.event==='P172A02'&&!state.pending&&!state.combat)||(state.event==='V100'&&state.travel?.storyNext==='P172A02'))){
  const t=cor16Travel();
  c.activeGap='N_A5_01';c.gapSeen.push('N_A5_01');
  t.storyNext='P172A02';t.mode=null;t.activeEvent=null;t.activeThread=null;
  state.event='V100';
  logText('[탐사 준비] 지하로 들어가기 전, 주변의 짧은 사건을 겪을 여유가 생겼다. 서브퀘스트는 시작하지 않는다.');
 }
 if(c.activeGap&&state.event===c.lastStoryEvent)c.activeGap=null;
 commit();renderGame();
 return result;
};
const prevRender=renderGame;
renderGame=function(){const x=prevRender();
 if(state?.cor174?.activeGap&&state.event==='P172A02'&&!state.travel?.storyNext){state.cor174.activeGap=null;commit();}
 const subtitle=document.querySelector('#screen-title .hero .tiny');if(subtitle)subtitle.textContent='v0.0.174 · 메인 15편 · 장간 배치 및 진행 회차 분리';
 if(!state?.cor174?.enabled)return x;
 const step=document.querySelector('#run-step');
 if(step){const chosen=(COR146_STORIES[state?.cor146?.region]||[]).find(s=>s.id===state?.cor146?.story);
  if(chosen)step.textContent=step.textContent.replace(/^[^·]+(?=\s*·)/,chosen.name+' ');
  step.textContent=step.textContent.replace(/모험\s*(\d+)일째/g,'생애 진행 $1회차').replace(/행보\s*(\d+)/g,'생애 진행 $1회차');
  step.title='생애 진행은 게임 내부 회차입니다. 메인/서브의 장면 전환과 실제 날짜 경과는 별개입니다.';
 }
 return x;
};
window.__COR174_QA__=()=>({version:VERSION,story:state?.cor174?.story||null,pacing:state?.cor174||null,lifeTurn:state?.days||null,
  configured:Object.keys(SAFE_PROFILE).length,all:Object.keys(SAFE_PROFILE),gap:window.__COR168_QA__?.()?.gapKey||null,
  profile:SAFE_PROFILE[ state?.cor174?.story ]||null,
  events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length,audit:audit()});
})();
