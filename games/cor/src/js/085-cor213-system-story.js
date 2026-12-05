
/* COR v0.0.213 — system-authored story assignment; narrative choices remain player's.
   Existing active/saved story assignments are preserved. No event/ending rewrites. */
(()=>{
 'use strict';
 const el=id=>document.getElementById(id);
 const getPool=region=>Array.isArray(COR146_STORIES[region])?COR146_STORIES[region]:[];
 const chooseForRegion=region=>{const pool=getPool(region);return pool.length?pool[randomInt(pool.length)].id:null;};
 function hideCreationPicker(){
   const story=el('cor146-stories');
   if(story){
      story.hidden=true;story.setAttribute('aria-hidden','true');story.setAttribute('inert','');
      story.style.setProperty('display','none','important');
      const help=story.previousElementSibling;
      const title=help?.previousElementSibling;
      if(help&&help.tagName==='P')help.hidden=true;
      if(title?.classList.contains('creation-section-title'))title.hidden=true;
   }
   const create=el('screen-create');
   if(create){
      let notice=el('cor213-start-note');
      if(!notice){
         notice=document.createElement('p');notice.id='cor213-start-note';notice.className='small';
         const at=el('cor146-jobs')?.closest('.cor146-design');
         if(at)at.appendChild(notice);
      }
      if(notice)notice.textContent='시작할 이야기는 세계의 상황에 따라 정해집니다. 이야기가 시작되면 제시되는 행동을 선택하고, 그 결과에 맞는 다음 상황을 만나게 됩니다.';
      const begin=el('btn-create');if(begin)begin.textContent='새 인생 시작';
      const text=create.querySelector('h2+p.small');
      if(text)text.textContent='출발 지역과 직업을 정하면, 이야기는 시스템이 시작합니다. 그 안에서 내리는 선택이 다음 상황을 바꿉니다.';
      const hint=el('char-name')?.closest('.field')?.querySelector('p.tiny');
      if(hint)hint.textContent='운명 다시 뽑기는 인물·능력과 출발 조건을 새로 만듭니다. 시작 이야기는 직접 고르지 않습니다.';
      const quick=create.querySelector('.reroll-quick');
      if(quick)quick.title='인물의 출발 조건을 다시 뽑습니다. 다음 이야기는 게임이 정합니다.';
      const toolbar=create.querySelector('.creation-toolbar .tiny');
      if(toolbar)toolbar.textContent='출발 조건을 다시 뽑을 수 있습니다. 시작할 사건은 시스템이 정합니다.';
   }
 }
 function hideProloguePicker(){
   const pro=el('prologue-text');
   for(const line of pro?.querySelectorAll('.story-narration')||[]){
      if(line.textContent.includes('누구의 말에 귀를 기울이느냐에 따라 이번 생애의 중심 이야기가 달라질 것이다.')){
         line.textContent=line.textContent.replace('누구의 말에 귀를 기울이느냐에 따라 이번 생애의 중심 이야기가 달라질 것이다.','이곳에서 마주친 사연은 네가 내리는 결정에 따라 다른 방향으로 이어질 것이다.');
      }
   }
   const grid=el('cor150-story-selection');
   if(grid){
      grid.hidden=true;grid.setAttribute('aria-hidden','true');grid.setAttribute('inert','');
      grid.style.setProperty('display','none','important');
      const head=grid.previousElementSibling;if(head?.classList.contains('cor150-story-heading'))head.hidden=true;
   }
   if(state?.cor150?.storyChosen){
      const story=cor146ById(state.cor146.region,state.cor146.story);
      let msg=el('cor150-story-message');
      if(!msg&&el('prologue-text')){msg=document.createElement('p');msg.id='cor150-story-message';msg.className='cor150-story-message';el('prologue-text').appendChild(msg);}
      if(msg)msg.textContent='이 지역에서 마주한 첫 사건: 「'+story.name+'」';
      const go=el('btn-enter-world');if(go&&!go.disabled)go.textContent='이야기 시작';
      const skip=el('btn-cor97-skip-prologue');if(skip&&!skip.disabled)skip.textContent='바로 이야기 시작';
   }
 }
 const oldRender=cor146Render;
 cor146Render=function(...args){const result=oldRender(...args);hideCreationPicker();return result;};
 const oldFix=cor150FixCreationCopy;
 cor150FixCreationCopy=function(...args){const result=oldFix(...args);hideCreationPicker();return result;};
 let creating=false;
 const oldStart=startRun;
 startRun=function(...args){
    if(state)return oldStart(...args);
    const next=chooseForRegion(cor146Region);
    if(next)cor146Story=next;
    creating=true;
    let out;try{out=oldStart(...args);}finally{creating=false;}
    hideCreationPicker();hideProloguePicker();
    return out;
 };
 // COR161 bound its earlier startRun to the button; rebind to the system allocator.
 el('btn-create').onclick=startRun;
 const oldPrologue=showPrologue;
 showPrologue=function(...args){
    const ret=oldPrologue(...args);
    if(!creating&&state?.cor150&&!state.cor150.storyChosen&&state.flags?.prologueViewed===false&&state.cor146){
       const assigned=chooseForRegion(state.cor146.region);
       if(assigned)cor150SelectMain(assigned); // only for an unassigned old draft; never overwrite chosen stories
    }
    hideProloguePicker();
    return ret;
 };
 hideCreationPicker();
 window.__COR213_QA__=()=>({
    version:VERSION,region:state?.cor146?.region||cor146Region,
    savedStory:state?.cor146?.story||null,
    storiesByRegion:Object.fromEntries(Object.entries(COR146_STORIES).map(([region,list])=>[region,list.map(x=>x.id)])),
    creationPickerVisible:!!(el('cor146-stories')&&el('cor146-stories').getClientRects().length),
    prologuePickerVisible:!!(el('cor150-story-selection')&&el('cor150-story-selection').getClientRects().length),
    selected:!!state?.cor150?.storyChosen,
    event:state?.event||null,errors:typeof audit==='function'?audit():null
 });
})();
