
(()=>{
  const account='납품 확인표와 짐꾼의 보고를 함께 제출해 도착 물량을 대조한다';
  const recovery='추가 운송을 보류하고 초소에 먼저 도착해야 할 짐부터 다시 확인한다';
  const recoveryLabel='초소에 먼저 도착해야 할 짐부터 다시 확인한다';
  const reasons={
    [account]:'앞서 초소 몫을 남겨 두고 추가 운송을 따로 협의함',
    [recovery]:'앞서 보류한 추가 주문은 그대로 둔다'
  };
  const render=renderGame;
  renderGame=function(...args){
    const value=render(...args);
    if(screen!=='game'||state?.event!=='C713'||state?.cor146?.story!=='C-trade'||
      document.body.matches('.office-build,.office-mode,.text-preview'))return value;
    if(state.pending){
      if(state.pending.choice===recovery){
        const text=document.querySelector('#cor223-inline-result .cor223-choice')?.lastChild;
        if(text?.nodeType===Node.TEXT_NODE)text.textContent=recoveryLabel;
      }
      return value;
    }
    if(state.queuedRoll){
      const caption=document.querySelector('#choice-list .roll-panel > p.small');
      if(caption?.textContent===recovery)caption.textContent=recoveryLabel;
      return value;
    }
    for(const title of document.querySelectorAll('#choice-list button.choice > b')){
      const label=title.textContent;
      const source=reasons[label];
      if(!source)continue;
      if(label===recovery)title.textContent=recoveryLabel;
      const detail=document.createElement('span');
      detail.className='cor-g03-source';
      detail.textContent=source;
      title.after(detail);
    }
    return value;
  };
})();
