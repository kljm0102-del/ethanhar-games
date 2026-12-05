
/* COR 0.0.222: system-led onward story; player chooses only actions in presented scenes.
   No legacy hub navigation in the player's decision list. Original scenes and systems preserved.
   The automated dispatcher only uses existing authorized engines, never an invented event ID. */
(()=>{
 'use strict';
 const oldRender=renderGame;
 let scheduled=false, running=false, blocked=null, silentSteps=0, hubButtons=[];
 const stats={autoSteps:0,story:0,gap:0,side:0,career:0,encounter:0,finale:0,failures:0};
 const visibleChoices=()=>[...document.querySelectorAll('#choice-list button')].filter(b=>!b.disabled);
 const canDispatch=()=>!cor227Finalizing&&!cor227EndingActive()&&state?.status==='active'&&state.event==='V100'&&!state.pending&&!state.combat&&
   !state.cor142WorkStage&&!state.cor143Stage&&!(state.cor192Closing&&!state.cor192Closing.ack)&&
   state.flags?.prologueViewed!==false;
 function sceneMark(){return state?.runId+'|'+state?.days+'|'+state?.event+'|'+(state?.travel?.storyNext||'')+'|'+(state?.cor165?.activeSide||'')+'|'+(state?.flags?.cor42MainCompleted||false);}
 function message(msg){
  const list=document.getElementById('choice-list');if(!list)return;
  const p=document.createElement('p');p.className='cor222-system-transition';p.textContent=msg;list.replaceChildren(p);
 }
 function queue(){if(scheduled||running||!canDispatch())return;scheduled=true;queueMicrotask(run);}
 function run(){
  scheduled=false;
  if(running||!canDispatch()||window.cor227HeroJourneyHolding?.())return;
  running=true;
  let before=sceneMark(),kind='';
  try{
   const list=document.getElementById('choice-list');
   const buttons=hubButtons;
   const advance=buttons.find(b=>b.classList.contains('cor165-advance'));
   const tr=cor16Travel();
   const hasActiveSide=!!(state.cor165?.activeSide || Object.values(tr.threads||{}).some(x=>x?.status==='active'));
   if(blocked?.mark===before){message('다음 장면으로 연결되지 않았습니다. 해당 진행 정보를 보존한 채 오류를 보고해 주세요.');return;}
   message('길 위에서 다음 상황이 이어집니다…');
   if(advance&&(hasActiveSide||!cor225MainDone()&&cor225CanResumeMain())){kind=hasActiveSide?'side':'gap';advance.click();}
   else if(cor227Afterword()){kind='encounter';}
   else if(state.flags?.cor143Offer && cor143Eligible()){kind='career';cor143OpenOffer();}
   else if(tr.storyNext&&cor227PostMainStoryAllowed(tr.storyNext)){kind='story';cor16Resume('story');}
   else if(state.days>=COR39_PACING.lastTurn){kind='finale';cor39Finale();}
   else if((state.days%8===0||state.days%8===1)&&['capital','village'].includes(cor16Where().id)&&state.days<120){
     // A work scene is offered by the system, not selected from a career menu.
     kind='career';cor142WorkOpen();
   }else{kind='encounter';cor16Wander(state.days%3===0?'explore':'town');}
   stats.autoSteps++;stats[kind]++;
   if(state?.event==='V100' && !state?.pending&&!state?.combat&&!state?.cor142WorkStage&&!state?.cor143Stage){
     const after=sceneMark();
     if(after===before){
       stats.failures++;blocked={mark:before,kind};
       message('이야기의 다음 장면으로 이동하지 못했습니다. 기존 저장은 유지됩니다.');
     }else if(++silentSteps>24){
       stats.failures++;blocked={mark:after,kind:'excessive-transition'};
       message('연속 자동 진행이 길어 중단했습니다. 기존 저장은 유지됩니다.');
     }else setTimeout(()=>{if(canDispatch())renderGame();},0);
   }else{silentSteps=0;blocked=null;}
  }catch(e){stats.failures++;blocked={mark:before,kind:String(e)};console.error('COR222 다음 장면 배정 실패',e);message('다음 장면 연결 오류가 발생했습니다. 현재 저장을 보존하고 오류를 보고해 주세요.');}
  finally{running=false;}
 }
 renderGame=function(...args){
  const result=oldRender(...args);
  document.getElementById('cor212-guide')?.remove();
  if(canDispatch()){
    // Do not expose the old route / profession / exploration hub even momentarily.
    const list=document.getElementById('choice-list');
    if(list){hubButtons=visibleChoices();const p=document.createElement('p');p.className='cor222-system-transition';p.textContent='이야기가 이어집니다…';list.replaceChildren(p);}
    queue();
  }
  return result;
 };
 // The routing choices are not available to old-save players either. At load renderGame() drives the same rule.
 window.__COR222_QA__=()=>({version:VERSION,route:state?.route||null,event:state?.event||null,
    days:state?.days,oldJourneyGuide:!!document.getElementById('cor212-guide'),
    hubNavigationVisible:!![...document.querySelectorAll('#choice-list button')].find(b=>
      /여정 이어가기|이어지는 의뢰|생업·진로|자유 탐험|이번 행보에서 할 일/.test(b.textContent||'')),
    blocked,stats:{...stats},data:{events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length},audit:audit()});
})();
