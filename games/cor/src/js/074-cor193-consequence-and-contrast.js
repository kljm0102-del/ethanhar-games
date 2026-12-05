/* COR v0.0.193 — story-first conclusion, survival consequence and readable choices.
   Candidate only. Approved outlines and shared EH34 canon untouched. */
(function(){
'use strict';
const ACTION_IDS=/^P172[ABC](?:0[1-9]|10)$/;
const closingScene=/^P172[ABC]10$/;
const RESCUE_PROSE={
 A:'그 싸움에서 당신 역시 목숨을 잃을 뻔했다. 정신을 차렸을 때는 이미 동료들이 위험한 곳에서 당신을 옮긴 뒤였다. 깊은 상처를 안고 다시 풍차를 보니, 되찾지 못한 것들과 살아 돌아온 사람들이 전과는 다르게 보였다.',
 B:'마지막 교전에서 당신은 갑판에 쓰러졌다. 동료들의 도움으로 가까스로 의식을 되찾았을 때, 바다는 이미 전투의 흔적을 멀리 흘려보내고 있었다. 살아남았다고 해서 선원과 호송선에 남은 피해까지 사라진 것은 아니었다.',
 C:'목책 앞의 마지막 싸움에서 당신은 끝내 쓰러졌다. 가까스로 다시 눈을 떴을 때 몸에는 상처가 남아 있었고, 수비대는 이미 부서진 방벽과 피난민을 살피고 있었다. 살아 돌아온 사실과 지키지 못한 것들을 함께 마주해야 했다.'
};
function episode(){return state?.cor146?.story==='A-windmill'?'A':state?.cor146?.story==='B-black-sails'?'B':state?.cor146?.story==='C-last-wall'?'C':null;}
function rescueInfo(){const r=episode();return r&&state?.cor193EpisodeRescues?.[r]>0?r:null;}
// Preserve all original combat mechanics and rescue consumptions. Only remember
// which APPROVED main episode actually experienced rescue after dropping to 0 HP.
const previousBattleFinish=cor22Finish;
cor22Finish=function(...args){
 const before=state?.flags?.cor137EscapedDeaths||0;
 const event=state?.event;
 const route=episode();
 const ret=previousBattleFinish(...args);
 if(route&&ACTION_IDS.test(event||'')&&state?.status==='active'){
  const after=state.flags?.cor137EscapedDeaths||0;
  if(after>before){
   state.cor193EpisodeRescues??={};
   state.cor193EpisodeRescues[route]=(state.cor193EpisodeRescues[route]||0)+(after-before);
   // The on-screen scene already reflects the existing injury/recovery rule.
   // Persist the episode consequence for its eventual conclusion.
   commit();
  }
 }
 return ret;
};
// B5 stores its ending via a private b5Finish function in COR190 instead of
// the shared finish() function. The single-line build change there reads this
// explicit text, without modifying other endings or the shared lore.
window.COR193_RESCUE_B=RESCUE_PROSE.B;
// A5/C5 use v192's ending overlay. Once an episode has concluded, the
// player must not be sent back to an unrelated hub instead of ending this life.
function finalizeVisibleClosing(){
 const closing=state?.cor192Closing;
 if(!closing||closing.ack)return;
 const region=rescueInfo();
 if(region&&region!=='B'&&!closing.cor193RescueShown){
  closing.body+='\n\n'+RESCUE_PROSE[region];
  closing.cor193RescueShown=true;
  commit();
 }
 const panel=document.getElementById('cor192-ending');
 if(!panel)return;
 const text=panel.dataset.cor227Stage?null:panel.querySelector('.cor192-prose');if(text&&text.textContent!==closing.body)text.textContent=closing.body;
 /* COR223: continuation is a normal choice after this episode. */
 /* COR223: preserve the original ending and continuation options. */
}
const previousNext=nextEvent;
nextEvent=function(...args){const result=previousNext(...args);finalizeVisibleClosing();return result;};
const previousNarrative=cor17NarrativeForEvent;
cor17NarrativeForEvent=function(ev){
 const text=previousNarrative(ev);
 if(!ev||!closingScene.test(ev.id||'')||typeof text!=='string')return text;
 return text.replace(/\n\n이 이야기에서 남은 결과: 「[^」]*」\. 전투의 승리와 주민·시설의 안전은 별도로 계산된다\. 이것은 COR 게임 내 에피소드 결과이며 생애가 끝난 것은 아니다\./g,'');
};
for(const id of ['P172A10','P172C10']){
 const ev=EVENT_MAP[id];if(ev)for(const c of ev.choices||[]){
  if(c.text==='이 이야기의 결과를 받아들이고 삶을 이어 간다')c.text='함께 살아남은 사람들 앞에서 마지막 결과를 마주한다';
 }
}
// Existing v190 choice renderer already omits '선택 후 이야기가 이어집니다'.
// Also ensure new themes never wash out non-primary choice labels in battle.
const style=document.createElement('style');style.id='cor193-accessibility';style.textContent=`
 #screen-game #choice-list button.ghost,
 #screen-game #choice-list button.cor137-advance {
   color:#f6f2e7!important;background:#2a4242!important;
   border:2px solid #c5ac80!important;opacity:1!important;
   font-size:1rem!important;font-weight:650;line-height:1.55!important;
   min-height:52px;text-shadow:none!important;
 }
 #screen-game #choice-list button.choice b,
 #screen-game #choice-list button.choice span {color:#f8f5ed!important;opacity:1!important;}
 #screen-game #choice-list button.choice {min-height:56px;}
 #screen-game #choice-list p.cor22-small {color:#dae1dd!important;opacity:1!important;}
 #screen-game #choice-list button:focus-visible {outline:3px solid #e9c47d!important;outline-offset:2px;}
 `;document.head.appendChild(style);
const previousRender=renderGame;
renderGame=function(...args){
 const result=previousRender(...args);
 finalizeVisibleClosing();
 return result;
};
finalizeVisibleClosing();
window.__COR193_QA__=()=>({version:VERSION,story:state?.cor146?.story||null,event:state?.event||null,rescue:state?.cor193EpisodeRescues||{},closing:state?.cor192Closing?.title||null,continuedLifeButton:!!document.querySelector('#cor192-ending button.secondary'),audit:audit()});
})();
