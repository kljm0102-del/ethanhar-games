
/* COR v0.0.159 — UI-only quality patch.
 * No EVENTS, ITEMS, ENDINGS, world map, game rules, save keys or canon changes.
 */
(()=>{
 'use strict';
 const $id=id=>document.getElementById(id);
 const STORY_GUIDE={
  'A-legacy':'약품 운송에서 시작해 무장대와 강적을 상대하는 전투·모험',
  'B-legacy':'오래된 서명과 수로의 비밀을 쫓아 강적과 마주하는 전투·모험',
  'C-legacy':'북부의 실종과 봉인 흔적을 따라 강적과 결전하는 전투·모험',
  'A-water':'물길 배분과 공동체의 약속을 지키며 살아가는 이야기',
  'A-seed':'구호와 다음 농사의 씨앗 사이에서 자신의 삶을 선택하는 이야기',
  'A-field':'가축·마을을 보호하고 순찰·사냥·경비업을 선택하는 이야기',
  'B-gate':'기술·안전·보수 계약을 통해 수문 장인으로 성장하는 이야기',
  'B-credit':'채무·임금·계약을 다루며 중재인이나 상인으로 성장하는 이야기',
  'B-song':'연습·공연·후원 사이에서 예술가나 흥행업자가 되는 이야기',
  'C-trade':'폭설의 운송·보급·거래 속에서 상인의 길을 결정하는 이야기',
  'C-relief':'치료·약품·구호를 선택하며 의원으로 성장하는 이야기',
  'C-civic':'귀환자 명부와 배급권을 다루며 행정의 책임을 짊어지는 이야기'
 };
 const kind=id=>id.endsWith('-legacy')?'전투·탐험':'생활·인생';
 function refreshStatic(){
  const home=$id('screen-title');
  const build=home?.querySelector('.hero .tiny');
  if(build)build.textContent='v0.0.172 · 메인 15편 · 전투 모험 6편 + 생활 이야기 9편 · 기존 저장 유지';
  // Previously an obsolete 0.0.146 teaser was visible even though all 12 mains exist.
  const region=$id('cor146-regions');
  for(const b of region?.querySelectorAll('button')||[]){
   const sub=b.querySelector('span');
   if(sub)sub.textContent='해당 지역의 다섯 이야기 중 하나를 시스템이 배정합니다';
  }
  const hidden=$id('cor146-stories');
  if(hidden){
   const help=hidden.previousElementSibling;
   const title=help?.previousElementSibling;
   if(title?.classList.contains('creation-section-title')){
    title.hidden=false;
    const h=title.querySelector('h3');if(h)h.textContent='이야기는 프롤로그에서 선택';
    if(help){help.hidden=false;help.textContent='지금은 지역·직업·능력을 정합니다. 다음 화면에서 전투 모험 또는 생활 이야기 네 편 중 하나를 고르고 출발할 수 있습니다.';}
   }
  }
  const footer=document.querySelector('.app>footer');
  if(footer){const text=footer.textContent; if(text.includes('v0.0.146')) footer.textContent=text.replace('v0.0.146','v0.0.159');}
 }
 function prologueHelp(){
  if(!state?.cor150||state.flags?.prologueViewed!==false)return;
  const grid=$id('cor150-story-selection');if(!grid)return;
  const initial=[...$id('prologue-text').querySelectorAll('p.story-narration')];
  const arrival=initial.find(p=>p.textContent.startsWith('이제 '+COR146_REGION_NAMES[state.cor146.region]+'에 도착했다.'));
  if(arrival)arrival.textContent=arrival.textContent.replace('이제 '+COR146_REGION_NAMES[state.cor146.region]+'에 도착했다.', '이제 '+COR146_REGION_NAMES[state.cor146.region]+'에서 벌어진 사건을 마주할 차례다.');
  const stories=COR146_STORIES[state.cor146.region];
  [...grid.children].forEach((card,i)=>{
   const st=stories[i];if(!st)return;
   const title=card.querySelector('b');if(!title)return;
   let label=card.querySelector('.cor159-kind');
   if(!label){label=document.createElement('small');label.className='cor159-kind';title.insertAdjacentElement('afterend',label);}
   label.textContent=kind(st.id);
   const h=card.querySelector('span');if(h){h.textContent=STORY_GUIDE[st.id]||COR150_STORY_HOOKS[st.id]||st.desc;}
   card.setAttribute('aria-pressed',String(!!(state.cor150.storyChosen&&state.cor150.choice===st.id)));
  });
  let notice=$id('cor159-prologue-note');
  if(!notice){notice=document.createElement('p');notice.id='cor159-prologue-note';notice.className='cor159-note';grid.insertAdjacentElement('afterend',notice);}
  notice.textContent='전투·탐험은 전투·강적·성장·결전이 중심이며 현재 게임에서는 왕도에서 첫 단서를 접하고 지역으로 향합니다. 생활·인생은 해당 지역에서 시작해 거래·기술·의료·예술 등 삶의 선택을 경험합니다. 어느 길에서도 일상과 여행을 즐길 수 있습니다.';
  const chosen=state.cor150.choice;
  const msg=$id('cor150-story-message');
  if(msg){
   const st=chosen?stories.find(x=>x.id===chosen):null;
   msg.textContent=st?`선택: ${st.name} (${kind(st.id)}). 지금 출발하면 이 생애의 중심 이야기가 됩니다. 이후에도 다른 지역을 여행하고 의뢰를 받을 수 있습니다.`:'먼저 아래 이야기 하나를 선택하세요. 고른 뒤 「선택한 이야기로 출발」을 누르면 실제 이야기가 시작됩니다.';
  }
  const title=grid.previousElementSibling;
  if(title?.classList.contains('cor150-story-heading'))title.textContent='어떤 삶을 시작할까? · 한 생애의 중심 이야기 하나';
 }
 const prevCreation=cor146Render;
 cor146Render=function(){const v=prevCreation();refreshStatic();return v;};
 const prevPrologue=showPrologue;
 showPrologue=function(){const v=prevPrologue();prologueHelp();return v;};
 const prevRenderGame=renderGame;
 renderGame=function(){const v=prevRenderGame();addQuickRead();addMainClueHint();return v;};
 function addMainClueHint(){
  if(!state||state.event!=='V100'||!state.travel?.storyNext||typeof cor44Remaining!=='function')return;
  const remain=cor44Remaining();if(remain<=0)return;
  const card=document.querySelector('#choice-list .cor117-life-card');if(!card)return;
  let box=$id('cor159-clue-hint');
  if(!box){box=document.createElement('p');box.id='cor159-clue-hint';box.className='cor159-clue-hint';card.appendChild(box);}
  const need=cor44Required(),done=Math.max(0,need-remain);
  box.textContent=`다음 본편 단서 준비 ${done}/${need}건 · 서로 다른 지역 사건 ${remain}건이 더 필요합니다. 주변 탐험이나 지역 의뢰·새로운 일상에서 단서를 모은 뒤 본편을 계속하세요. 같은 사건만 반복해도 진도가 빨라지지는 않습니다.`;
 }

 function addQuickRead(){
  if(!state||state.flags?.prologueViewed===false)return;
  const head=document.querySelector('#screen-game .scene-head');if(!head)return;
  let button=$id('cor159-quickread');
  if(!button){button=document.createElement('button');button.id='cor159-quickread';button.type='button';button.className='cor159-quickread';button.textContent='본문 바로 읽기';button.addEventListener('click',()=>{const skip=$id('skip-story');if(skip&&!skip.classList.contains('hide')&&!skip.disabled)skip.click();button.hidden=true;});head.appendChild(button);}
  const skip=$id('skip-story');
  button.hidden=!skip||skip.classList.contains('hide')||skip.disabled;
 }
 // Keep both body click-to-skip and the original animated-text setting.
 // This extra high-visibility control never changes a story choice.
 const gameStory=$id('story');
 if(gameStory){
  const obs=new MutationObserver(()=>{const b=$id('cor159-quickread'),skip=$id('skip-story');if(b)b.hidden=!skip||skip.classList.contains('hide')||skip.disabled;});
  const skip=$id('skip-story');if(skip)obs.observe(skip,{attributes:true,attributeFilter:['class','disabled']});
 }
 refreshStatic();
 window.__COR159_UX_QA__=()=>({version:VERSION,storyCount:Object.values(COR146_STORIES).reduce((n,a)=>n+a.length,0),prologueCards:$id('cor150-story-selection')?.children.length||0,quickRead:!!$id('cor159-quickread'),event:state?.event||null,story:state?.cor146?.story||null,activeScreen:[...document.querySelectorAll('.screen.active')].map(x=>x.id),audit:audit()});
})();

