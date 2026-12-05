
/* COR v0.0.202 -- restore ACCESS to six pre-existing social aftermaths, and
   keep the 5-day contact bonus in the existing wage ledger. No new
   events/NPC/endings, no changed payouts, no save-schema migration. */
(()=>{
 const six=new Set(['A-water','A-field','B-gate','B-song','C-trade','C-civic']);
 function offer(){
  const closing=state?.cor192Closing;
  if(state?.status!=='active'||!closing||closing.ack||state.event!=='V100')return;
  const item=cor149Available();
  if(!item||!six.has(item.story)||item.story!==state.cor146?.story)return;
  const panel=document.getElementById('cor192-ending');
  const actions=panel?.querySelector('.cor192-buttons');
  if(!actions||actions.querySelector('button.cor201-aftermath,button.cor202-aftermath'))return;
  const button=document.createElement('button');
  button.className='secondary cor202-aftermath';
  button.textContent='남은 부탁을 한 번 더 들어본다';
  button.onclick=()=>{
   if(!state?.cor192Closing||state.cor192Closing.ack||cor149Available()?.story!==item.story)return;
   state.cor192Closing.ack=true;
   if(!commit()){state.cor192Closing.ack=false;return;}
   panel.remove();
   if(!cor149OpenAfter(item.story)){
    state.cor192Closing.ack=false;
    commit();renderGame();
   }
  };
  actions.appendChild(button);
 }
 const previousRender=renderGame;
 renderGame=function(...args){const result=previousRender(...args);offer();return result;};
 const previousNext=nextEvent;
 nextEvent=function(...args){const result=previousNext(...args);offer();return result;};
 const previousFinish=cor142WorkFinish;
 cor142WorkFinish=function(useDice){
  const before=state?.flags?.cor149ContactBonus||0;
  const result=previousFinish(useDice);
  const gained=(state?.flags?.cor149ContactBonus||0)-before;
  if(result!==true||gained<=0)return result;
  // Previous code paid gold correctly but omitted contact income from the wage ledger.
  state.flags.cor142WorkEarnings=(state.flags.cor142WorkEarnings||0)+gained;
  if(state.flags.cor142LastWork?.day===state.days){
   state.flags.cor142LastWork.pay+=gained;
  }
  // Keep the visible 'gold before → after' line consistent with the granted bonus.
  const line=state.pending?.changes?.find(x=>x&&typeof x==='object'&&x.title==='금화');
  if(line&&typeof line.to==='number')line.to+=gained;
  // The existing pending result already contains a separate +1G explanation.
  commit();renderGame();return result;
 };
 offer();
 window.__COR202_QA__=()=>({version:VERSION,events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length,
  story:state?.cor146?.story||null,aftermathAvailable:!!cor149Available(),earnings:state?.flags?.cor142WorkEarnings||0,
  bonus:state?.flags?.cor149ContactBonus||0,contacts:state?.flags?.cor149ActiveContacts||{},audit:audit()});
})();
