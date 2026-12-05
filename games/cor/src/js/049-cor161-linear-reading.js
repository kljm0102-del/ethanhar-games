/* COR v0.0.161 — user-directed text-choice-result-next narrative UX.
  Preserve all existing events, items, endings, encounter/side-story data and saves.
  The hero original capital starting point remains as a world-state fact but is not exposed in distracting UI. */
(()=>{
'use strict';
const el=(id)=>document.getElementById(id);
const pick=(arr)=>arr[Math.floor(Math.random()*arr.length)];
const validMain=()=>!!(state?.cor150?.storyChosen&&state?.cor146?.story);
const cleanCreation=()=>{
 const area=el('cor146-stories'),screen=el('screen-create');if(!area||!screen)return;
 area.hidden=false;area.removeAttribute('hidden');area.removeAttribute('inert');area.removeAttribute('aria-hidden');area.style.display='grid';
 const help=area.previousElementSibling,title=help?.previousElementSibling;
 if(help&&help.tagName==='P'){help.hidden=false;help.textContent='이름을 보고 원하는 이야기를 고르세요. 운명 다시 뽑기로도 선택되며, 다시 직접 변경할 수 있습니다.';}
 if(title?.classList.contains('creation-section-title')){title.hidden=false;const h=title.querySelector('h3');if(h)h.textContent='시작할 이야기 선택';}
 for(const b of area.querySelectorAll('button')){const span=b.querySelector('span');if(span)span.hidden=true;b.setAttribute('aria-pressed',String(b.classList.contains('cor146-selected')));}
 const msg=screen.querySelector('h2+p.small');if(msg)msg.textContent='운명을 뽑거나 직접 고른 뒤 이야기를 시작하세요. 선택한 내용은 언제든 시작 전 바꿀 수 있습니다.';
 const helpName=el('char-name')?.closest('.field')?.querySelector('p.tiny');if(helpName)helpName.textContent='이름, 출생·성장 배경, 지역, 직업, 기술, 이야기 모두 다시 뽑힙니다. 이후 직접 수정할 수 있습니다.';
 const rr=screen.querySelector('.reroll-quick');if(rr)rr.title='이름·출신·능력·지역·직업·기술·이야기를 모두 무작위로 선택합니다. 이후 직접 바꿀 수 있습니다.';
 const region=el('cor146-regions');const regionH=region?.previousElementSibling?.querySelector('h3');if(regionH)regionH.textContent='이야기를 시작할 지역';
 const job=el('cor146-jobs');const jobH=job?.previousElementSibling?.querySelector('h3');if(jobH)jobH.textContent='시작 직업';
 let opts=el('cor161-skip-wrap');if(!opts){opts=document.createElement('label');opts.id='cor161-skip-wrap';opts.innerHTML='<input id="cor161-skip" type="checkbox"><span>프롤로그 건너뛰고 바로 시작</span>';el('btn-create')?.closest('.actions')?.insertAdjacentElement('beforebegin',opts);}
 const begin=el('btn-create');if(begin)begin.textContent='새 인생 시작';
};
const previousFix=cor150FixCreationCopy;cor150FixCreationCopy=function(){previousFix();cleanCreation();};
const previousRenderTech=renderTechs;
renderTechs=function(){previousRenderTech();const box=el('tech-options');if(!box||state)return;box.replaceChildren();for(const tech of TECHNIQUES){const b=document.createElement('button');b.type='button';b.className='cor161-tech'+(selectedTech===tech.id?' selected':'');b.innerHTML='<b>'+escapeHTML(tech.name)+'</b><span>'+escapeHTML(tech.desc)+'</span>';b.setAttribute('aria-pressed',String(selectedTech===tech.id));b.onclick=()=>{selectedTech=tech.id;renderTechs();saveCreationDraft();};box.append(b);}};
const previousFresh=freshLife;
freshLife=function(){previousFresh();if(state)return;cor146Region=pick(Object.keys(COR146_STORIES));cor146Job=pick(COR146_JOBS).id;selectedTech=pick(TECHNIQUES).id;cor146Story=pick(COR146_STORIES[cor146Region]).id;cor146ShiftStats();renderTechs();cor146Render();cleanCreation();saveCreationDraft();};
const previousClickNew=clickNew;
clickNew=function(){previousClickNew();if(!state){renderTechs();cleanCreation();}};
const previousRenderCreation=cor146Render;
cor146Render=function(){previousRenderCreation();cleanCreation();};
const previousStart=startRun;
startRun=function(){if(state)return;const intended=cor146Story||COR146_STORIES[cor146Region][0].id;const skip=!!el('cor161-skip')?.checked;previousStart();if(!state?.cor150)return;
  // Reuse the original selection function: saves event, origin, route and chosen title.
  if(!cor150SelectMain(intended)){notify('이야기 선택을 저장할 수 없습니다.');return;}
  if(skip){beginWorld();}
  else{const p=el('prologue-text');const grid=el('cor150-story-selection');if(grid)grid.hidden=true;const title=grid?.previousElementSibling;if(title)title.hidden=true;
    const msg=el('cor150-story-message');if(msg)msg.textContent='세계가 건넨 이야기: 「'+(cor146ById(state.cor146.region,intended)?.name||'당신의 이야기')+'」';
    const learn=el('btn-enter-world'),no=el('btn-cor97-skip-prologue');if(learn)learn.textContent='튜토리얼을 거쳐 시작';if(no)no.textContent='지금 이야기 시작';
  }
};
el('btn-create').onclick=startRun;
for(const b of document.querySelectorAll('.reroll-quick'))b.onclick=()=>{freshLife();};
// Existing scene information and choices must remain truthful; hide extraneous advisor/route overlays.
const priorPrologue=showPrologue;
showPrologue=function(){const out=priorPrologue();const grid=el('cor150-story-selection');if(grid&&state?.cor150?.storyChosen){grid.hidden=true;const hd=grid.previousElementSibling;if(hd)hd.hidden=true;const msg=el('cor150-story-message');if(msg)msg.textContent='세계가 건넨 이야기: 「'+cor146ById(state.cor146.region,state.cor146.story).name+'」';}return out;};
// The former 2–3 unrelated encounter 'clue' gate does not fit a single main-story reading flow.
const previousRequired=cor44Required;
cor44Required=function(){return validMain()?0:previousRequired();};
const priorAllowed=cor118ChoiceRegionPermitted;
cor118ChoiceRegionPermitted=function(id){return validMain()&&/^P45[ABC][0-3]$/.test(id)?true:priorAllowed(id);};
const previousHubNarrative=cor16Narrative;
cor16Narrative=function(){if(validMain()&&state?.event==='V100'&&state?.travel?.storyNext)return '잠시 숨을 고른 뒤, 발걸음을 다시 옮긴다. 이야기는 아직 끝나지 않았다.';return previousHubNarrative();};
let extraVisible=false;
function addSingleStoryHub(){if(!state||state.flags?.prologueViewed===false||state.event!=='V100'||state.cor142WorkStage||state.cor143Stage||state.pending?.cor142WorkCompleted||!validMain())return;
 const list=el('choice-list');if(!list)return;
 const cached=[...list.children];list.replaceChildren();
 const wrap=document.createElement('section');wrap.className='cor161-hub';const title=document.createElement('h3');title.textContent=cor146ById(state.cor146.region,state.cor146.story).name;wrap.append(title);
 const upcoming=state.travel?.storyNext;const snap=typeof cor118MainSnapshot==='function'?cor118MainSnapshot():null;
 const candidate=upcoming||(state.cor146.story.endsWith('-legacy')?snap?.pending:null);
 if(candidate&&EVENT_MAP[candidate]){
  const desc=document.createElement('p');desc.textContent='앞서 내린 선택의 결과를 안고 다음 장면으로 이어진다.';wrap.append(desc);
  const button=document.createElement('button');button.type='button';button.className='choice cor161-continue';button.innerHTML='<b>계속</b>';
  button.onclick=()=>{
   if(!state||state.pending||state.event!=='V100')return;
   const id=state.travel?.storyNext||candidate;
   const dest=state.travel?.cor64Deferred?.destination||cor60EventDestination(id,'story')||(COR64_HERO_PLACES?.[id]);
   // Narrative transitions carry the player to the next authored location automatically.
   // The world-state still records the new place; no separate travel board or clue counter.
   if(dest&&COR60_NODES[dest]){
     const t=cor16Travel();t.cor60Node=dest;
     t.cor60Visited??=[];if(!t.cor60Visited.includes(dest))t.cor60Visited.push(dest);
   }
   if(state.travel?.storyNext||state.travel?.cor64Deferred)cor16Resume('story');else cor16GoEvent(candidate,'story');
  };wrap.append(button);
 }else{
  const done=!!(state.flags?.cor42MainCompleted||state.flags?.cor46HeroCompleted||state.flags?.cor46Withdrawn||state.cor150?.storyCompleted);
  const p=document.createElement('p');p.textContent=done?'이 이야기의 큰 고비를 넘겼다. 앞으로의 삶을 계속 살아갈 수 있다.':'이야기의 다음 장면을 준비하는 중이다. 원하는 경우 다른 일을 하거나 일상을 이어 갈 수 있다.';wrap.append(p);
 }
 const details=document.createElement('details');details.className='cor161-life-menu';details.open=extraVisible;
 const summary=document.createElement('summary');summary.textContent='다른 활동 보기 (선택 사항)';details.append(summary);
 for(const node of cached){if(node.id==='cor160-expedition'||node.id==='cor159-clue-hint'||node.classList?.contains('cor117-life-card'))continue;details.append(node);}
 details.addEventListener('toggle',()=>{extraVisible=details.open;});if(!candidate)wrap.append(details);
 list.append(wrap);
 const head=el('scene-title');if(head)head.textContent=cor146ById(state.cor146.region,state.cor146.story).name;
 const loc=el('scene-loc');if(loc)loc.textContent='이야기의 다음 장면';
}
const previousRender=renderGame;
renderGame=function(){const out=previousRender();for(const id of ['cor160-expedition','cor160-journey-marker','cor159-clue-hint'])el(id)?.remove();addSingleStoryHub();
  // Keep actionable wording visible; move supplementary dice odds/help into a hover tooltip.
  for(const button of document.querySelectorAll('#choice-list>button.choice')){
    const hint=button.querySelector(':scope>span');
    if(hint&&/(?:판정|성공 예상|이번 행보|이동 위험|다음 이야기)/.test(hint.textContent)){
      button.title=hint.textContent.trim();hint.hidden=true;
    }
  }
  return out;};
// Concise action-only labels instead of technical 'current route / chapter progress' labels.
const previousShowPro=showPrologue;
showPrologue=function(){const out=previousShowPro();el('cor160-departure-note')?.remove();el('cor159-prologue-note')?.remove();return out;};
const home=el('screen-title')?.querySelector('.hero .tiny');if(home)home.textContent='v0.0.172 · 메인 15편(기존 12 + 전투형 3) · 새 3편 뼈대 연결';
const footer=document.querySelector('.app>footer');if(footer)footer.textContent=footer.textContent.replace(/v0\.0\.160/g,'v0.0.162');
cleanCreation();
window.__COR161_QA__=()=>({version:VERSION,event:state?.event||null,story:state?.cor146?.story||null,selected:cor146Story,region:cor146Region,job:cor146Job,tech:selectedTech,clueRequirement:state?cor44Required():null,linear:!!el('cor161-skip-wrap'),card:!!document.querySelector('.cor161-hub'),events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length,audit:audit()});
})();