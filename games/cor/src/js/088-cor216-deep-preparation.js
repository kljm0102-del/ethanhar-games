
/* COR v216 — meaningful consequences from existing early+mid-story decisions.
   Works only on the nine EXISTING regional follow-up risk contracts.
   Main story is system-assigned; all original actions, endings and rewards persist. */
(()=>{
 'use strict';
 const specs={"F14900":{"story":"A-water","flag":"cor215WaterShared","early":"cor147WaterRecord","name":"농가와 함께 맞춘 급수 순서","text":"전에 농가들과 맞춘 누수 위치와 급수 순서가 남아 있다. 물길 관리 담당자는 이미 합의한 범위부터 점검 계약을 논의하기로 했다."},"F14901":{"story":"A-seed","flag":"cor214SeedAllocation","name":"공개된 시험 파종 기록","text":"시험 밭에 남겨 둔 종자의 수량과 배분표를 다시 펼쳤다. 이번 보관 계약은 누가 얼마를 맡을지 처음부터 묻지 않아도 된다."},"F14902":{"story":"A-field","flag":"cor215FieldWatch","name":"야간 순찰과 동선 기록","text":"목동이 첫밤의 순찰 기록을 꺼냈다. 사람과 가축이 피할 길을 확인해 두었으므로 위험한 순찰 구역을 좀 더 구체적으로 정할 수 있다."},"F14903":{"story":"B-gate","flag":"cor215GateTest","early":"cor147GateProof","name":"부품 대금과 수위 시험 기록","text":"하류 주민에게 알린 수위 변화와 실제 부품 대금이 한 장부에 남아 있다. 다음 점검에서 누가 책임질지 더 명확하게 이야기할 수 있다."},"F14904":{"story":"B-credit","flag":"cor214CreditWitness","name":"구분한 미지급 임금과 보호한 증언","text":"지급 내역과 증인의 신원을 구분해 둔 문서가 남아 있다. 새로운 청구서를 보더라도 누군가의 일삯과 불확실한 채무를 섞지 않을 수 있다."},"F14905":{"story":"B-song","flag":"cor215SongAgreement","name":"악단이 함께 정한 공연 조건","text":"악사들이 동의한 선곡과 품삯을 다시 확인했다. 새로운 무대를 준비할 때도 예전의 합의를 출발점으로 삼을 수 있다."},"F14906":{"story":"C-trade","flag":"cor215SupplyAccounted","early":"cor146SupplyProof","name":"초소 납품과 추가 운송의 분리 기록","text":"초소에 실제 도착한 수량과 추가 운송 내역이 구분돼 있다. 다음 겨울 수송을 약속할 때 먼저 지켜야 할 몫을 증명할 수 있다."},"F14907":{"story":"C-relief","flag":"cor214ReliefRoster","name":"환자와 교대 근무의 점검표","text":"쉼터에서 확인한 약품 잔량과 교대표를 그대로 가져왔다. 새로운 돌봄 계약을 맡더라도 누구에게 일을 부탁할지 근거가 남아 있다."},"F14908":{"story":"C-civic","flag":"cor215CivicMessage","name":"귀환자가 허락한 전달 내용","text":"귀환자가 허락한 말과 지원 요청 서류를 별도로 묶어 두었다. 다른 마을의 명부를 다루더라도 당사자의 동의 없이 사연을 넓히지 않을 수 있다."}};
 const previousChoices=cor105Choices, previousNarrative=cor17NarrativeForEvent;
 function status(ev){
  const entry=specs[ev?.id];
  if(!entry||state?.status!=='active'||state.cor146?.story!==entry.story)return null;
  const deep=state.flags?.[entry.flag]===true;
  const basic=deep||!!(entry.early&&state.flags?.[entry.early]===true);
  return {entry,deep,basic};
 }
 cor105Choices=function(ev){
  const options=previousChoices(ev),s=status(ev);
  if(!s||!Array.isArray(options))return options;
  return options.map((c,i)=>{
   if(i!==1||!c||c.auto||ev?.choices?.[i]?.diff!==3)return c;
   // The existing six first-stage bonuses have already been applied to options.
   // Add a first-stage bonus only for the other three, never double-count it.
   if(s.deep&&c.diff>=2)return {...c,diff:1};
   if(s.basic&&c.diff===3)return {...c,diff:2};
   return c;
  });
 };
 cor17NarrativeForEvent=function(ev){
  const base=previousNarrative(ev),s=status(ev);
  if(!s)return base;
  if(s.deep)return base+'\n\n'+s.entry.text;
  if(s.basic&&s.entry.early)return base+'\n\n첫 조사에서 확인한 자료를 토대로 이번 부탁의 시작 지점을 더 정확하게 잡을 수 있었다.';
  return base;
 };
 window.__COR216_QA__=()=>{
  const ev=EVENT_MAP[state?.event],s=status(ev),choices=ev?cor105Choices(ev):[];
  return {version:VERSION,story:state?.cor146?.story||null,event:ev?.id||null,
   earned:!!s?.deep,early:!!s?.basic,milestone:s?.deep?s.entry.name:null,
   risk:choices[1]?.diff??null,baseRisk:ev?.choices?.[1]?.diff??null,
   storyPickerVisible:!!document.getElementById('cor146-stories')?.getClientRects()?.length,
   events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length,errors:audit()};
 };
})();
