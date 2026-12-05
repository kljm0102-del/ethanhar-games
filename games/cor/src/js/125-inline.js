
(()=>{
  const stockRecap='쉼터 담당자는 당신이 남겼던 약품 점검 기록과 돌봄 순서를 다시 펼쳤다.';
  const narrative=cor17NarrativeForEvent;
  cor17NarrativeForEvent=function(event){
    const text=narrative(event);
    if(event?.id!=='F14907'||state?.cor146?.story!=='C-relief')return text;
    const flags=state.flags;
    if(flags.cor214ReliefTriage||flags.cor214ReliefRoster)return text;
    if(flags.cor146ReliefKnowledge)return text.replace(stockRecap,
      '쉼터 담당자는 당신이 처음 남겼던 약품 점검 기록을 다시 펼쳤다.');
    if(flags.cor146ReliefTrust)return text.replace(stockRecap,
      '쉼터 담당자는 당신이 먼저 들었던 돌봄 사정을 다시 확인했다.');
    return text;
  };
  function rememberedOutcome(event){
    const stamp='['+event.title+'] ';
    const entry=state.log?.findLast(line=>line.startsWith(stamp));
    if(!entry)return null;
    for(const action of event.choices){
      const prefix=stamp+action.text+' — ';
      if(!entry.startsWith(prefix))continue;
      const text=entry.slice(prefix.length);
      if(text===action.success||text===action.fail)return text;
    }
    return null;
  }
  const render=renderGame;
  renderGame=function(...args){
    const value=render(...args);
    if(screen!=='game'||state?.cor146?.story!=='C-relief'||state.pending||
      state.queuedRoll||document.body.matches('.office-build,.office-mode,.text-preview'))return value;
    const event=EVENT_MAP.C724;
    const list=document.getElementById('choice-list');
    if(state.event==='C724'){
      for(const title of list.querySelectorAll('button.choice > b')){
        const option=event.choices.find(choice=>choice.text===title.textContent);
        if(!option?.stat)continue;
        const label=document.createElement('span');
        label.className='cor-g02-judgment';
        label.textContent=LABEL[option.stat]+' 판정';
        if(option.condition==='cor214ReliefRoster')label.textContent+=' · 앞서 남긴 약품·교대 기록 사용';
        title.after(label);
      }
    }else if(state.event==='S157R07'&&list.querySelector('button.choice')){
      const previous=rememberedOutcome(event);
      if(!previous)return value;
      const card=document.createElement('section'),heading=document.createElement('h3'),message=document.createElement('p');
      card.className='cor-g02-recap';
      heading.textContent='앞선 운영 논의';
      message.textContent=previous;
      card.append(heading,message);
      list.prepend(card);
    }
    return value;
  };
})();
