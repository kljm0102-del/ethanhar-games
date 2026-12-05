
(()=>{
  const prompts={
    C720:'북방 길목 마을 · 돌봄에 필요한 첫 단서를 찾는다',
    C721:'북부 임시 쉼터 · 부족한 일손을 어디에 보탤까',
    C723:'북부 임시 쉼터 · 다음 교대를 어떻게 꾸릴까'
  };
  const evidence={
    cor146ReliefKnowledge:'앞서 남긴 약품 목록을 사용',
    cor214ReliefTriage:'먼저 돌본 환자와 남은 약품을 다시 확인'
  };
  const traces={
    cor146ReliefKnowledge:'남긴 단서 · 임시 쉼터에서 쓸 약품 목록',
    cor146ReliefTrust:'들은 이야기 · 임시 쉼터에서 다시 확인할 돌봄 사정',
    cor214ReliefTriage:'남긴 기록 · 교대 근무에 쓸 환자와 약품 정보'
  };
  function textElement(tag,style,text){
    const item=document.createElement(tag);
    item.className=style;
    item.textContent=text;
    return item;
  }
  const render=renderGame;
  renderGame=function(...args){
    const value=render(...args);
    const event=state?.event, prompt=prompts[event];
    if(screen!=='game'||!prompt||state.cor146?.story!=='C-relief'||
      document.body.matches('.office-build,.office-mode,.text-preview'))return value;
    const choices=EVENT_MAP[event].choices;
    if(state.pending){
      const result=document.getElementById('cor223-inline-result');
      if(!result||!state.pending.passed||event==='C723')return value;
      const outcome=choices.find(choice=>choice.text===state.pending.choice)?.ok?.flags;
      const trace=Object.keys(outcome||{}).find(flag=>Object.hasOwn(traces,flag)&&state.flags[flag]&&
        (event==='C720'||flag==='cor214ReliefTriage'));
      if(trace)Array.from(result.querySelectorAll('.cor223-result-text')).at(-1)?.after(
        textElement('p','cor-g01-result',traces[trace]));
      return value;
    }
    if(state.queuedRoll)return value;
    const list=document.getElementById('choice-list');
    const buttons=list.querySelectorAll('button.choice > b');
    if(!buttons.length)return value;
    list.prepend(textElement('p','cor-g01-prompt',prompt));
    for(const label of buttons){
      const choice=choices.find(option=>option.text===label.textContent);
      if(!choice?.stat)continue;
      const cause=evidence[choice.condition];
      const name=LABEL[choice.stat]+' 판정';
      if(cause)label.parentElement.dataset.corG01Linked='true';
      label.after(textElement('span','cor-g01-hint',cause?name+' · '+cause:name));
    }
    return value;
  };
})();
