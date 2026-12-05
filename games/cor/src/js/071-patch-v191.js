
/* COR v0.0.191 experimental: player-first flow guardrails, based on v190 candidate.
   Canon and approved story outlines untouched. */
(function(){
'use strict';
const B5='B-black-sails', B5EVENT=/^P172B(0[1-9]|10)$/;
const focusObjectives={
 P172B01:'호송 책임자의 계약을 듣고, 누구를 지킬지 생각한다.',
 P172B02:'습격을 막고 갑판에 남은 사람들의 안전을 확보한다.',
 P172B03:'부상자와 사라진 선원들의 행방을 확인한다.',
 P172B04:'추격을 이어 갈 항로를 결정한다.',
 P172B05:'적선에 접근해 빼앗긴 것을 되찾을 길을 찾는다.',
 P172B06:'구조를 요청하는 사람과 떠내려가는 화물 중 무엇을 먼저 지킬지 결정한다.',
 P172B07:'약탈선장이 내민 제안에 어떻게 답할지 선택한다.',
 P172B08:'더 쫓을지, 남은 사람들과 돌아갈지 선택한다.',
 P172B09:'선원들을 잃지 않으면서 마지막 전투를 치른다.',
 P172B10:'돌아온 사람들과 항구에 남은 이들을 마주한다.'
};
// Replace obvious legacy staging labels with names grounded in the existing scenes.
// No changes to choices, lore, narrative, battle flags or story outcomes.
const titleRepairs={
 A:['풍차 문턱의 비명','밧줄과 지지목','무너진 저장실','갈라진 통로','풍차를 떠받치는 돌','굴 속의 경비','다른 쪽에서 불어온 바람','최심부로 가는 길','무너지는 지하','지상으로 돌아온 사람들'],
 C:['눈보라가 닥치기 전','목책에 부딪힌 그림자','세 가지 준비','돌아오지 않는 지원','두 번째 습격','무너진 목책','피난민의 행렬','어두운 밤의 발소리','마지막 방어선','눈이 그친 아침']
};
for(const [route,titles] of Object.entries(titleRepairs))for(let i=0;i<titles.length;i++){
 const id='P172'+route+String(i+1).padStart(2,'0');
 if(EVENT_MAP[id]&&/\d+번째 국면/.test(EVENT_MAP[id].title||''))EVENT_MAP[id].title=titles[i];
}
for(const id of ['E006','B002','C002']){
 const e=EVENT_MAP[id];if(e)for(const c of e.choices||[])c.text=c.text?.replace(/^\[서브스토리\]\s*/,'')||c.text;
}
const activeSide=()=>{
 if(!state||state.status!=='active'||!state.route)return null;
 const t=cor16Travel(); const m=(COR17_THREAD_DATA[state.route]||[]).find(x=>t.threads?.[x.key]?.status==='active');
 if(!m){if(state.cor165?.activeSide)state.cor165.activeSide=null;return null;}
 state.cor165??={completedSide:[],history:[],gaps:{},activeSide:m.key};
 state.cor165.activeSide=m.key;
 return {meta:m,progress:t.threads[m.key]};
};
// The original game treated an absent growth-point value as a change from zero,
// creating the actual '0 → undefined NaN' markup path. Reject invalid numeric
// snapshots at the source, not merely by hiding broken markup after rendering.
eventChanges=function(before){
 if(!state||!before)return [];
 const result=[];
 const add=(title,prev,next,suffix='')=>{
  if(Number.isFinite(prev)&&Number.isFinite(next)&&prev!==next)result.push({title,from:prev,to:next,suffix});
 };
 add('금화',before.gold,state.gold,'G');add('체력',before.hp,state.hp,' HP');
 for(const k of STATS)add(LABEL[k],before.stats?.[k],state.base?.[k]);
 for(const [k,val] of Object.entries(state.relations||{}))add(relationLabel(k),before.relations?.[k]??0,val);
 for(const item of state.inventory||[]){
  if(!before.inventory?.includes(item.uid)&&ITEM_MAP[item.id])result.push({title:'획득',description:itemLabel(item)});
 }
 add('성장 기회',before.growthPoints??0,state.growthPoints??0);
 return result;
};
changesMarkup=function(rows){
 const clean=(rows||[]).filter(x=>x&&(typeof x.description==='string'&&x.description.trim()||Number.isFinite(x.from)&&Number.isFinite(x.to)));
 if(!clean.length)return '';
 return '<div class="changes"><b>이번 일의 변화</b>'+clean.map(x=>{
  const body=typeof x.description==='string'&&x.description.trim()?escapeHTML(x.description):
   escapeHTML(x.from+' → '+x.to+(x.suffix||''))+' <span class="change-delta '+(x.to>x.from?'up':'down')+'">'+(x.to>x.from?'+':'')+(x.to-x.from)+'</span>';
  return '<div class="change-line"><span>'+escapeHTML(x.title||'변화')+'</span><strong>'+body+'</strong></div>';
 }).join('')+'</div>';
};
// The legacy route/inn/market selectors remained visible even while a named
// side episode was in progress. Internal continuation now owns that transition.
let internalSideTravel=false;
function prohibitSideExit(){return !!activeSide()&&!internalSideTravel;}
function sideWarning(){notify('지금 함께하고 있는 사람들의 일을 먼저 마무리해야 합니다.');return false;}
const oldMove=cor16Move;cor16Move=function(...args){if(prohibitSideExit())return sideWarning();return oldMove(...args);};
const oldMoveMap=cor60Move;cor60Move=function(...args){if(prohibitSideExit())return sideWarning();return oldMoveMap(...args);};
const oldJourney=cor61Journey;cor61Journey=function(...args){if(prohibitSideExit())return sideWarning();return oldJourney(...args);};
const oldWander=cor16Wander;cor16Wander=function(...args){if(prohibitSideExit())return sideWarning();return oldWander(...args);};
const oldResume=cor16Resume;cor16Resume=function(kind){if(prohibitSideExit()&&kind!=='side')return sideWarning();return oldResume(kind);};
const oldGo=cor16GoEvent;cor16GoEvent=function(id,mode){if(prohibitSideExit()&&mode!=='thread')return sideWarning();return oldGo(id,mode);};
const oldRest=cor16Rest;cor16Rest=function(...args){if(prohibitSideExit())return sideWarning();return oldRest(...args);};
// An authored side arc continues directly, without an unrelated free incident
// between scenes or a map-control panel appearing between its chapters.
function continueSide(){
 if(cor227Finalizing||cor227EndingActive()||!state||state.event!=='V100'||state.pending||state.combat)return false;
 const side=activeSide();if(!side)return false;
 const {meta,progress}=side,t=cor16Travel();
 const target=progress.next||meta.start;
 const where=cor60EventDestination(target,'thread');
 if(where&&COR60_NODES[where]&&cor60Ensure()!==where){
  const previous=cor60Location();t.cor60Node=where;t.place=COR60_NODES[where].area;
  t.cor60Visited??=[];if(!t.cor60Visited.includes(where))t.cor60Visited.push(where);
  // Explicitly travel in fiction without an unrelated travel/encounter menu.
  state.days++;logText('동행한 사람들과 '+COR60_NODES[where].name+'에 도착했다.');
 }
 if(state.days<(progress.readyDay||0))state.days=progress.readyDay;
 const was=state.event;
 internalSideTravel=true;
 try{cor17ResumeThread(meta.key);}finally{internalSideTravel=false;}
 if(state.event===was){notify('이 이야기의 다음 장면에 접근하지 못했습니다.');return false;}
 return true;
};
const oldNext=nextEvent;
nextEvent=function(...args){
 const wasSide=!!activeSide(),was=state?.event;
 const ret=oldNext(...args);
 if(wasSide&&state?.status==='active'&&state.event==='V100'&&!state.pending&&!state.combat&&activeSide()){
  // Avoid exposing the unrelated journey hub between an ongoing side story's scenes.
  continueSide();
 }
 return ret;
};
// Protect the UI at the source: a live side must not show exits even if an older
// renderer tries to reattach travel buttons after our original rendering.
const oldRender=renderGame;
renderGame=function(){
 activeSide();const ret=oldRender();document.querySelectorAll('.cor191-current-task').forEach(el=>el.remove());if(!state||state.status!=='active'||state.flags?.prologueViewed===false)return ret;
 const list=$('choice-list');if(!list)return ret;
 if(state.event==='V100'&&activeSide()){
  list.replaceChildren();
  const p=document.createElement('p');p.className='cor16-travel-note';p.textContent='아직 마무리하지 못한 약속이 있다. 일행이 당신을 기다리고 있다.';list.appendChild(p);
  const button=document.createElement('button');button.className='choice cor165-advance';
  const title=document.createElement('b');title.textContent='일행에게 돌아간다';button.append(title);button.onclick=()=>continueSide();list.append(button);
 }
 if(state.event==='V100'&&!activeSide()){
  const heading=list.querySelector('.cor16-hub-label');if(heading&&/막간|기회/.test(heading.textContent||''))heading.remove();
  for(const b of list.querySelectorAll('button.cor167-connected-move'))b.remove();
  for(const n of list.querySelectorAll('.cor16-travel-note')){
   if(/막간|무작위|시스템|본편|서브스토리|기회 [0-9]/.test(n.textContent||''))n.remove();
  }
  for(const b of list.querySelectorAll('.cor165-advance')){
   b.replaceChildren();const title=document.createElement('b');title.textContent=state.cor146?.story===B5?'선원들이 가져온 소식을 듣는다':'길에서 마주한 일에 귀를 기울인다';b.appendChild(title);
  }
 }
 if(state.cor146?.story===B5&&B5EVENT.test(state.event)&&!state.pending&&!state.combat){
  const goal=focusObjectives[state.event];
  const box=document.createElement('div');box.className='cor191-current-task';
  const tag=document.createElement('strong');tag.textContent='지금 할 일';const text=document.createElement('span');text.textContent=goal;
  box.append(tag,text);
  const story=$('story');if(story){story.parentNode.querySelector('.cor191-current-task')?.remove();story.before(box);}
 }
 // Some original events still contain a literal developer category in the visible choice title.
 for(const button of list.querySelectorAll('button.choice')){
  const title=button.querySelector('b');if(title)title.textContent=title.textContent.replace(/^\[(?:서브스토리|보조 사건|메인스토리)\]\s*/,'');
 }
 return ret;
};
const style=document.createElement('style');style.textContent=`
 .cor191-current-task{border-left:3px solid #a98956;background:rgba(157,132,87,.10);padding:10px 15px;margin-bottom:18px;display:flex;gap:6px;flex-direction:column;font-size:.94rem;line-height:1.5}
 .cor191-current-task strong{font-size:.77rem;letter-spacing:.02em;opacity:.72}
 #choice-list button.choice{min-height:48px;line-height:1.5}
 `;document.head.appendChild(style);
window.__COR191_QA__=()=>({version:VERSION,side:activeSide()?.meta.key||null,event:state?.event,bugs:{undefinedMarkup:changesMarkup([{title:'성장 기회',from:0,to:undefined}]).includes('NaN')},audit:audit()});
})();

