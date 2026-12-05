
/* COR v0.0.126: make already-earned life paths and consequences legible.
 * No new canon, events, endings, XP, combat, scouting, difficulty or retirement deadline changes.
 * All numbers derive from actual saved state, never from a guessed profession.
 */
const COR126_CAT_IDS=['L41REGION','L41ORIGIN','L41RARE'];
function cor126EndingsAvailable(){
  if(!state)return {regional:0,origin:0,rare:0,other:0,choices:[],all:0};
  const endings=COR39_END.choices.filter(c=>c.endSuccess&&validChoice(c));
  const groups=COR126_CAT_IDS.map(id=>COR41_SCENES.find(e=>e.id===id));
  const lists=groups.map(g=>(g?.choices||[]).filter(c=>c.endSuccess&&validChoice(c)));
  const names=[...endings,...lists.flat()].map(c=>c.endSuccess);
  return {regional:lists[0].length,origin:lists[1].length,rare:lists[2].length,
    other:endings.length,all:new Set(names).size,choices:[...new Set(names)]};
}
function cor126Metrics(){
 if(!state)return null;
 const tr=state.travel||{},f=state.flags||{},xp=state.cor52||{},field=xp.cor125Field||{};
 const level=Number(state.level||1),gold=Number(state.gold||0),days=Number(state.days||0);
 const visits=new Set((state.eventsSeen||[]).filter(id=>EVENT_MAP[id]&&id!=='V100'&&!/^L\d+/.test(id)&&!/^OP\d+/.test(id))).size;
 const victories=Object.values(xp.prey||{}).reduce((n,v)=>n+(Number(v)||0),0);
 const distinct=Object.keys(xp.prey||{}).filter(k=>Number(xp.prey[k])>0).length;
 const quests=Object.keys(xp.quests||{}).filter(k=>xp.quests[k]).length;
 const doneThreads=Object.values(tr.threads||{}).filter(t=>t?.status==='done').length;
 const completed=f.cor42MainCompleted&&ENDINGS[f.cor42MainEnding]?.name;
 const career=cor126EndingsAvailable();
 return {route:state.route||'',level,gold,days,visits,victories,distinct,quests,doneThreads,
   fieldXp:Number(field.xp||0),fieldEvents:Object.keys(field.solved||{}).length,
   hero:state.route?cor46Seen():0,heroResult:f.cor46HeroEnding||'',completed:completed||'',career};
}
function cor126LifeBrief(){
 const m=cor126Metrics();if(!m)return '';
 const facts=[m.level+'단계 성장',m.visits+'종류의 사건과 만남'];
 if(m.fieldEvents)facts.push('서로 다른 현장 일 '+m.fieldEvents+'건 성공');
 if(m.victories)facts.push('전투 '+m.victories+'승 (상대 '+m.distinct+'종)');
 if(m.quests)facts.push('영웅 여정의 판정 성과 '+m.quests+'건');
 if(m.doneThreads)facts.push('마무리한 주변 인연 '+m.doneThreads+'건');
 if(m.hero)facts.push('영웅 서사 '+m.hero+'/13장면 경험');
 if(m.completed)facts.push('이미 맺은 본편의 결과 「'+m.completed+'」');
 return '당신이 실제로 남긴 기록: '+facts.join(' · ')+'.';
}
const cor126PreviousNarrative=eventNarrative;
eventNarrative=function(e){
 const old=cor126PreviousNarrative(e);
 if(!state || !['L39END','L42AFTER'].includes(e.id))return old;
 const m=cor126Metrics();if(!m)return old;
 const note='\n\n[걸어온 삶의 기록]\n'+cor126LifeBrief();
 if(e.id==='L42AFTER')return old+note;
 const a=m.career;
 return old+note+'\n현재 실제 선택 가능한 생활형 결말은 '+a.all+'가지입니다. (지역의 삶 '+a.regional+' · 출신의 삶 '+a.origin+' · 특별한 인연 '+a.rare+' · 기본/직접 선택 '+a.other+'개의 선택지, 겹침 제외)\n이 숫자는 성공·방문·보유 자원과 출신 조건에 따라 달라집니다. 어떤 직업을 자동으로 강요하거나, 본편의 결과를 지우지는 않습니다.';
};
function cor126ChoiceEvidence(choice){
 if(choice.conditionAll?.length)return '연결된 여러 사건에서 실제로 충족한 조건';
 if(choice.conditionAny?.length)return '이전에 내린 사건 속 선택';
 if(choice.conditionOrigin)return '캐릭터 출신';
 if(choice.minGold)return '보유 금화 '+choice.minGold+'G 이상';
 if(choice.conditionRoute)return '살아온 주된 지역';
 return '누구에게나 열려 있는 삶';
}
const cor126PreviousRender=renderGame;
renderGame=function(){
 const r=cor126PreviousRender();
 if(!state||state.pending||state.combat||!['L39END',...COR126_CAT_IDS].includes(state.event))return r;
 const ev=EVENT_MAP[state.event],choices=cor105Choices(ev).filter(validChoice);
 const nodes=[...document.querySelectorAll('#choice-list button.choice')];
 // addChoice and the menu handlers preserve order; append only an explanatory span.
 for(let i=0;i<Math.min(choices.length,nodes.length);i++){
   const choice=choices[i];if(!choice.endSuccess)continue;
   if(!ENDINGS[choice.endSuccess])continue;
   const caption=document.createElement('span');caption.className='cor126-earned-note';
   caption.textContent='이 삶을 선택할 근거: '+cor126ChoiceEvidence(choice)+' · 실제 결과는 선택 후 확정';
   nodes[i].appendChild(caption);
 }
 return r;
};
const cor126PreviousHub=cor16RenderHub;
cor16RenderHub=function(list){
 cor126PreviousHub(list);
 if(!state||state.event!=='V100'||!state.route)return;
 const m=cor126Metrics();if(!m)return;
 const note=document.createElement('p');note.className='cor16-travel-note cor126-life-hub-note';
 note.textContent='삶의 기록 · 성장 '+m.level+'단계 · 현장 숙련 '+m.fieldXp+'/16XP · 서로 다른 만남 '+m.visits+'종 · 본편 '+(m.completed?'마무리됨':'진행 또는 미해결')+' · 결말은 지금까지의 행동에 따라 선택할 수 있습니다.';
 list.appendChild(note);
};
// Retain existing authored ending narratives and append only provably observed life facts
// to the immutable Hall-of-Fame snapshot. Never change the story of a death/retirement bug.
const cor126PreviousFinish=finish;
finish=function(id,kind='ending'){
 if(!state||kind!=='ending')return cor126PreviousFinish(id,kind);
 const target=state.flags?.cor39LifeClosure?id:cor40MainEnding(cor41EnhanceMainEnding(id));
 const source=ENDINGS[target];
 if(!source)return cor126PreviousFinish(id,kind);
 const evidence=cor126LifeBrief();
 const prior=source;
 ENDINGS[target]={...source,story:source.story+'\n\n[이 생애에서 실제로 경험한 일]\n'+evidence};
 try{return cor126PreviousFinish(id,kind);}finally{ENDINGS[target]=prior;}
};
window.__COR126_QA__=()=>({version:VERSION,metrics:cor126Metrics(),endingCount:Object.keys(ENDINGS).length,audit:audit()});

