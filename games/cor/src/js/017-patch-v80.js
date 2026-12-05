
/* COR v0.0.80 - Quest clarity, no forced correct-item gates.
 * Rarity: first legendary discovery remains random and region-specific.
 * After a player has met the first witness, follow-up investigation is a voluntary,
 * explicit action in the proper location, rather than an opaque random roll.
 * Existing outcomes, item rarity, rewards, encounter stats are unchanged.
 */
const COR80_QUEST_META = {
 P71A1:'동부 숲의 옛길과 돌표석',P71B1:'남부 숲길의 낡은 물눈금',P71C1:'북방 산길의 차단막',
 P72A1:'황금 들판 마을의 오래된 이삭 문양',P72B1:'발트하펜 수로 마을의 붉은 실',
 P72S1:'남부 물길의 바닷소금 화물상자',P72T1:'발트하펜의 첫 종탑',
 P72F1:'북방의 오래된 설원 깃발',P71L1:'북방 폐봉화대의 봉화 기록'
};
const COR80_REGION_HELP = {
 A:'마을에 들러 옛길 이야기를 듣고, 이후 동부 숲을 조사할 수 있습니다.',
 B:'수로 마을과 남부 숲을 오가며 물눈금과 운항 기록에 관해 물어보세요.',
 C:'북방 마을에 들러 보급과 관문의 옛 기록을 듣고 산길을 살펴보세요.'
};
// Only visible after player has *personally experienced* the first scene;
// never reveal rare, unencountered relic locations or histories through the guide.
function cor80ProgressPaths() {
 if(!state || !state.route || state.event!=='V100' || state.pending || state.combat)return [];
 const paths=[];
 const v71=COR71_PATHS[state.route]||[];
 const v72=COR72_PATHS[state.route]||[];
 for(const [kind, entries] of [['71',v71],['72',v72]]) {
  const segmentMap=new Map();
  for(const raw of entries){
   const e=kind==='71'?{node:raw[0],id:raw[1],day:raw[2],chance:raw[3],requires:raw[4],done:raw[5],tier:(raw[1]==='P71L1'||raw[1]==='P71L2')?1:0}:raw;
   const family=e.id.match(/^P(?:71|72)([A-Z])/)[1];
   if(!segmentMap.has(family))segmentMap.set(family,[]);
   segmentMap.get(family).push(e);
  }
  // Each independent heritage thread needs its own first random discovery.
  for(const seg of segmentMap.values()){
   if(!seg.some(e=>state.eventsSeen?.includes(e.id)))continue;
   const next=seg.find(e=>!state.flags?.[e.done] && !state.flags?.[COR71_COMPLETED[e.id]]);
   if(!next)continue;
   const node=COR62_NODES[next.node]?.name||COR60_NODES[next.node]?.name||next.node;
   const isPrior=!!state.eventsSeen?.includes(next.id);
   const missing=[];
   if(state.days<next.day)missing.push('며칠 뒤 다시 살펴볼 수 있음 ('+(next.day-state.days)+'행보 후)');
   if(next.requires&&!state.flags?.[next.requires])missing.push('앞선 기록·조사를 먼저 마무리');
   if(next.tier && (cor31Ledger()?.tier3Kills||0)<next.tier)missing.push('위험도 3의 강적 토벌 기록 '+next.tier+'회 필요');
   if(next.id==='P72B1'&&!cor16Travel().cor60Visited?.includes('southwoods'))missing.push('남부 숲길을 먼저 방문');
   if(next.id==='P72A1'&&!cor16Travel().cor60Visited?.includes('eastwoods'))missing.push('동부 숲을 먼저 방문');
   const label=isPrior?'기존 현장을 다시 조사한다':'앞서 들은 이야기를 조사한다';
   paths.push({kind,id:next.id,node:next.node,nodeName:node,label,title:EVENT_MAP[next.id]?.title||'이어지는 조사',missing,ready:!missing.length&&cor60Ensure()===next.node});
  }
 }
 return paths;
}
const cor80OldHub=cor16RenderHub;
cor16RenderHub=function(list){
 cor80OldHub(list);
 if(!state?.route||state.event!=='V100'||state.pending||state.combat)return;
 const paths=cor80ProgressPaths();
 const threadRecords=Object.values(cor16Travel().threads||{}).filter(x=>x.status==='active');
 const box=document.createElement('section');box.className='cor80-help';
 const title=document.createElement('strong');title.textContent='조사의 실마리 · 막히면 확인';box.appendChild(title);
 const desc=document.createElement('p');desc.textContent='대부분의 의뢰는 지정된 물건을 외워서 가져갈 필요가 없습니다. 지문에 나온 사람·장소를 따라가거나, 가능한 다른 해결책을 선택해도 이야기는 계속됩니다. 희귀 전승은 처음 발견할 때에는 운이 따릅니다.';box.appendChild(desc);
 if(threadRecords.length){const p=document.createElement('p');p.textContent='이어지는 의뢰 '+threadRecords.length+'건 · 위의 「길 위에서 이어지는 이야기」에서 다음 장면을 선택할 수 있습니다. 특정 물건이 없어도 의뢰 자체는 진행할 수 있습니다.';box.appendChild(p);}
 if(paths.length){
  const sub=document.createElement('p');sub.textContent='직접 발견했던 전승의 다음 실마리';box.appendChild(sub);
  for(const item of paths){
   const p=document.createElement('p');p.className='cor80-help-line';p.textContent='「'+item.title+'」 · '+item.nodeName+(item.missing.length?' · '+item.missing.join(' / '):' · 현장 조사가 가능');box.appendChild(p);
   if(item.ready && state.days<COR39_PACING.roamingCloses){
    const btn=document.createElement('button');btn.className='choice cor16-hub-choice cor80-followup';btn.type='button';
    btn.textContent=item.label+' — '+item.title;btn.onclick=()=>{
     if(!requireFresh()||state.event!=='V100'||state.pending)return;
     const now=cor80ProgressPaths().find(x=>x.id===item.id);
     if(!now?.ready)return notify('현장의 조건이 달라졌습니다. 조사 기록을 다시 살펴보세요.');
     cor16GoEvent(item.id,'free');
    };box.appendChild(btn);
   }
  }
 }
 const before=list.querySelector('.cor16-hub-label');if(before)before.before(box);else list.prepend(box);
};
// Explain optional evidence without giving it the status of a mandatory puzzle key.
for(const [id,note] of Object.entries({
 E010:'\n\n약이 있다면 기부할 수도 있지만, 없어도 환자를 돕거나 주민과 이야기하며 다음 단계로 갈 수 있다.',
 E011:'\n\n원본 장부가 있다면 증거로 제시할 수 있다. 장부를 얻지 못했다면 관계자들의 이야기를 듣고 중재하는 방법도 남아 있다.',
 E012:'\n\n서류의 진위를 입증하지 못했더라도 이곳에서 생애를 마무리하거나 다른 길을 고를 수 있다.'
})){
 const e=EVENT_MAP[id];if(e && !e.text.includes(note.trim()))e.text+=note;
}
window.__COR80_QA__=()=>({version:VERSION,events:EVENTS.length,items:ITEMS.length,progress:cor80ProgressPaths(),status:'quest hints, witnessed path only',audit:audit()});

