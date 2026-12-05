
(()=>{
  const render=renderGame;
  renderGame=function(...args){
    const value=render(...args);
    if(screen!=='game'||!state?.pending||state.pending.end||
      document.body.matches('.office-build,.office-mode,.text-preview'))return value;
    const result=document.getElementById('cor223-inline-result');
    const list=document.getElementById('choice-list');
    if(!result||!list.querySelector(':scope > button.primary'))return value;
    if(state.event==='C711'&&state.cor146?.story==='C-trade'){
      result.dataset.corF05='trade';
      list.before(result);
    }else if(state.event==='W15101'&&state.cor146?.story==='A-water'){
      result.dataset.corF05='water';
    }
    return value;
  };
})();
