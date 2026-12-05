
/* COR v0.0.220 — prior-action-based choices for three established combat mains.
   COR work-specific candidate; no common-canon, endings, rewards or battle balancing edits.
   The opening decision unlocks an actionable method later, without preventing any
   of the pre-existing options. Existing saved campaigns keep their original choice. */
(()=>{
'use strict';
const entries=[
 {code:'A',stage:4,to:5,first:'close',flag:'cor172A1_close',choice:'safe',
  text:'풍차를 닫기 전에 일꾼들이 남긴 작업 표식을 따라 안전한 길을 찾는다',
  result:'처음 사람을 대피시키던 때 남겨진 작업 표시가 갈라진 굴에서 길을 알려 주었다. 일꾼들은 먼저 빠져나갈 수 있는 쪽을 표시했다.',
  earned:'cor214A4_closurePath',original:'cor172A4_safe'},
 {code:'A',stage:4,to:5,first:'rescue',flag:'cor172A1_rescue',choice:'safe',
  text:'앞서 부상자가 알려 준 균열 위치를 피하면서 돌아갈 길을 표시한다',
  result:'부상자의 증언과 벽의 흔적이 일치했다. 탐사대는 위험한 틈을 피해 돌아갈 길을 찾아냈다.',
  earned:'cor214A4_testimonyPath',original:'cor172A4_safe'},
 {code:'B',stage:3,to:4,first:'safe',flag:'cor172B1_safe',choice:'rescue',
  text:'출항 전에 정해 둔 안전 신호로 도움을 청하고 부상자를 먼저 옮긴다',
  result:'출항 전에 약속해 둔 신호를 알아본 선원이 부상자를 옮기는 데 가세했다. 멀어지는 돛을 보며도 사람을 남기지 않기로 했다.',
  earned:'cor214B3_signalRescue',original:'cor172B3_rescue'},
 {code:'B',stage:3,to:4,first:'cargo',flag:'cor172B1_cargo',choice:'rescue',
  text:'처음 대조한 화물 명부와 선원 명단으로 구조할 사람을 다시 확인한다',
  result:'계약서의 수취인과 실종 선원을 서로 혼동하지 않고 확인했다. 명부에 빠진 사람부터 찾아 나섰다.',
  earned:'cor214B3_manifestRescue',original:'cor172B3_rescue'},
 {code:'C',stage:3,to:4,first:'shelter',flag:'cor172C1_shelter',choice:'escape',
  text:'앞서 안으로 모아 둔 주민들에게 길을 묻고 후방 대피로를 확보한다',
  result:'초소 안에서 쉼터를 찾았던 사람 중 몇이 뒤편 눈길의 지형을 알려 주었다. 떠날 길을 미리 열어 두었다.',
  earned:'cor214C3_shelterExit',original:'cor172C3_escape'},
 {code:'C',stage:3,to:4,first:'supply',flag:'cor172C1_supply',choice:'repair',
  text:'처음 점검해 둔 보급품을 나누어 목책의 약한 구간부터 보강한다',
  result:'초기에 정리한 보급품 목록 덕분에 부족한 자재를 찾는 시간을 아꼈다. 목책을 버틸 수 있도록 손을 보탰다.',
  earned:'cor214C3_supplyWall',original:'cor172C3_repair'}
];
let inserted=0;
for(const item of entries){
 const eventId='P172'+item.code+String(item.stage).padStart(2,'0');
 const ev=EVENT_MAP[eventId];
 if(!ev||!Array.isArray(ev.choices))throw new Error('COR220 missing main '+eventId);
 if(ev.choices.some(c=>c.condition===item.flag&&c.cor214Branch))throw new Error('COR220 duplicate '+eventId);
 ev.choices.push({
   text:item.text, auto:true, result:item.result,
   condition:item.flag, cor172Choice:item.choice,
   cor214Branch:item.earned,
   ok:{flags:{[item.earned]:true,[item.original]:true}},
   next:'P172'+item.code+String(item.to).padStart(2,'0')
 });
 inserted++;
}
// An earlier prepared action can also unlock a follow-through decision near the climax.
// Use the same core outcome categories as existing choices so approved endings remain intact.
const followUps=[
 {code:'A',requires:'cor214A4_closurePath',choice:'block',earned:'cor214A7_closedRoute',original:'cor172A7_block',
  text:'대피한 일꾼들의 작업 표식을 따라 창고로 이어지는 위험 통로를 차단한다',
  result:'처음 문을 닫을 때부터 남긴 표식을 따라 돌을 쌓았다. 다시 일터로 돌아올 사람을 위한 길을 막지 않으면서 위험한 갈래만 닫았다.'},
 {code:'A',requires:'cor214A4_testimonyPath',choice:'block',earned:'cor214A7_informedSeal',original:'cor172A7_block',
  text:'부상자가 알려 준 균열의 반대편을 따라 위험 통로를 막는다',
  result:'부상자의 말과 통로의 바람 방향을 맞춰 붕괴하기 쉬운 지점을 피했다. 탐사대는 뒤에서 위험이 번지는 길을 막았다.'},
 {code:'B',requires:'cor214B3_signalRescue',choice:'refuse',earned:'cor214B7_rescueRefusal',original:'cor172B7_refuse',
  text:'앞서 구조한 선원들과 상의하고 약탈선장의 거래를 거절한다',
  result:'구조한 사람들의 증언을 듣고 그들을 팔아넘기는 듯한 제안을 거절했다. 호송 책임자는 동료들이 들을 수 있도록 결정의 이유를 설명했다.'},
 {code:'B',requires:'cor214B3_manifestRescue',choice:'bargain',earned:'cor214B7_manifestTerms',original:'cor172B7_bargain',
  text:'처음 대조한 선원 명부를 근거로 반환 조건과 책임을 따져 묻는다',
  result:'명부에 실종자와 실제 화물 주인을 따로 적어 두었다. 대화를 하더라도 누가 받을 몫인지 먼저 확인하기로 했다.'},
 {code:'C',requires:'cor214C3_shelterExit',choice:'safe',earned:'cor214C7_shelterLine',original:'cor172C7_safe',
  text:'쉼터에서 만난 주민들과 미리 확보한 눈길로 피난 대열을 이끈다',
  result:'길을 먼저 확인한 사람들이 어린이와 부상자의 속도에 맞춰 앞장을 섰다. 뒤쪽의 수비병도 어느 길로 물러날지 알게 됐다.'},
 {code:'C',requires:'cor214C3_supplyWall',choice:'cover',earned:'cor214C7_supplyCover',original:'cor172C7_cover',
  text:'미리 보강한 목책을 활용해 주민들이 빠져나갈 시간을 번다',
  result:'처음 세어 둔 물자와 보강해 둔 목책이 마지막 방어에 쓰였다. 경비병들은 피난민이 길목을 통과할 때까지 자리를 지켰다.'}
];
for(const item of followUps){
 const ev=EVENT_MAP['P172'+item.code+'07'];
 if(!ev||!Array.isArray(ev.choices))throw new Error('COR220 missing follow-up P172'+item.code+'07');
 if(ev.choices.some(c=>c.cor214Branch===item.earned))throw new Error('COR220 duplicate follow-up '+item.earned);
 ev.choices.push({text:item.text,auto:true,result:item.result,condition:item.requires,
  cor172Choice:item.choice,cor214Branch:item.earned,
  ok:{flags:{[item.earned]:true,[item.original]:true}},next:'P172'+item.code+'08'});
 inserted++;
}
const later={
 A:{event:'P172A07',a:'cor214A4_closurePath',aText:'처음 풍차를 닫으며 일꾼들을 빼낸 덕에 돌아갈 길을 표시할 시간이 있었다. 그 길을 지킬 것인지 이제 선택해야 했다.',
   b:'cor214A4_testimonyPath',bText:'부상자가 알려 준 균열을 피한 길이 뒤쪽에 남아 있었다. 탐사대는 그 길로 다친 사람을 데려갈 수 있을지 다시 살폈다.'},
 B:{event:'P172B07',a:'cor214B3_signalRescue',aText:'출항 전에 합의한 구조 신호가 통했고, 구조를 도운 선원들이 아직 갑판에 남아 있었다. 약탈선장의 제안을 들을 때에도 그들이 먼저 떠올랐다.',
   b:'cor214B3_manifestRescue',bText:'실종 선원을 다시 대조한 명부를 아직 갖고 있었다. 상대가 내민 화물과 금화가 누구의 손실에서 나온 것인지 명부에 비추어 생각할 수 있었다.'},
 C:{event:'P172C07',a:'cor214C3_shelterExit',aText:'초소에 모였던 사람들이 알려 준 길이 피난 행렬 뒤에 남아 있었다. 남아서 시간을 벌지, 확보한 길로 질서 있게 옮겨 갈지 판단해야 했다.',
   b:'cor214C3_supplyWall',bText:'초기에 정리한 물자로 보강한 목책이 아직 일부 버티고 있었다. 그 자리에 더 남을 것인지 사람들과 철수할 것인지의 판단이 남았다.'}
};
const prior=cor17NarrativeForEvent;
cor17NarrativeForEvent=function(ev){
 const result=prior(ev);if(typeof result!=='string'||!state||!ev)return result;
 const record=later[state.route];
 if(!record||ev.id!==record.event)return result;
 const words=state.flags?.[record.a]?record.aText:state.flags?.[record.b]?record.bText:null;
 return words?result+'\n\n'+words:result;
};
window.__COR220_COMBAT_QA__=()=>({
 version:VERSION,addedConditionalChoices:inserted,
 keys:entries.map(x=>({story:x.code,event:'P172'+x.code+String(x.stage).padStart(2,'0'),requires:x.flag,gives:x.earned})).concat(followUps.map(x=>({story:x.code,event:'P172'+x.code+'07',requires:x.requires,gives:x.earned}))),
 storyPickerVisible:!!document.getElementById('cor146-stories')?.getClientRects().length,
 stories:Object.fromEntries(Object.entries(COR146_STORIES).map(([r,s])=>[r,s.length])),
 eventCount:EVENTS.length,itemCount:ITEMS.length,endingCount:Object.keys(ENDINGS).length,
 audit:audit()
});
})();

