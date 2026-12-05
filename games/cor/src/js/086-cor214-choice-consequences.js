
/* COR 0.0.214 — Prior actions unlock later options in three existing stories.
   No player-facing story picker, new canonical events, rewards, or ending IDs. */
(()=>{
 'use strict';
 const entries={
  A771:[{condition:'cor148SeedCount',text:'확인한 수량을 농가와 상인 앞에서 함께 대조한다',stat:'knowledge',diff:2,
    success:'창고에서 확인한 숫자를 모두가 보는 자리에서 맞춰 보았다. 봄 파종에 남길 몫과 거래할 몫을 서로 확인했다.',
    fail:'수량은 확인했지만 상인과 농가의 계산 기준이 달랐다. 합의되지 않은 부분은 그대로 기록했다.',
    ok:{flags:{cor214SeedVerified:true}},no:{flags:{cor214SeedDisputed:true}},next:'A772'}],
  A773:[{condition:'cor214SeedVerified',text:'함께 대조한 종자 수량을 시험 파종의 기준으로 삼는다',stat:'knowledge',diff:2,
    success:'공개해 둔 수량을 바탕으로 작은 시험 구획에 남길 종자를 정했다. 서로 다른 농가도 배분 근거를 볼 수 있었다.',
    fail:'시험 구획마다 필요한 씨앗이 달라 분배표를 확정하지 못했다. 농가별 의견을 더 확인하기로 했다.',
    ok:{flags:{cor214SeedAllocation:true}},no:{flags:{cor214SeedAllocationSetback:true}},next:'A774'}],
  A774:[{condition:'cor214SeedAllocation',text:'앞서 합의한 수량과 시험 밭 기록으로 공동 파종안을 확정한다',stat:'knowledge',diff:2,
    success:'수량 확인과 시험 파종 기록이 서로 맞아 떨어졌다. 농가들은 기준을 공유한 채 다음 봄의 씨앗을 나누기로 했다.',
    fail:'기록을 갖추고도 모두가 감당할 배분안을 만들지는 못했다. 작은 몫부터 나누며 합의를 이어 가기로 했다.',
    ok:{flags:{cor148SeedMajor:true},gold:12},no:{flags:{cor148SeedModest:true},gold:2},nextSuccess:'A775',nextFail:'A776'}],
  B781:[{condition:'cor148CreditProof',text:'두 청구서의 차액을 공개하고 밀린 일삯을 따로 계산한다',stat:'knowledge',diff:2,
    success:'선적과 하역 기록을 대조한 덕분에 다툼이 있는 청구액과 지급해야 할 임금을 분리해 적을 수 있었다.',
    fail:'장부의 수량 차이는 밝혔지만 지급 대상까지 모두 확인하지는 못했다. 누락된 이름을 남겨 두었다.',
    ok:{flags:{cor214CreditSeparated:true}},no:{flags:{cor214CreditDisputed:true}},next:'B782'}],
  B783:[{condition:'cor214CreditSeparated',text:'분리해 둔 지급 기록을 제시하고 증인의 이름은 보호한다',stat:'will',diff:2,
    success:'누가 임금을 받아야 하는지 확인할 자료를 공개하면서도 증인의 이름은 감췄다. 작업자는 증언을 이어 갈 수 있었다.',
    fail:'자료는 남겼지만 관계자들은 익명 증언의 효력을 다투었다. 확인되지 않은 책임은 단정하지 않았다.',
    ok:{flags:{cor214CreditWitness:true}},no:{flags:{cor214CreditWitnessRisk:true}},next:'B784'}],
  B784:[{condition:'cor214CreditWitness',text:'임금 장부와 보호한 증언을 함께 제출해 정산을 제안한다',stat:'knowledge',diff:2,
    success:'분리한 청구액과 증언이 서로 보완됐다. 임금 지급과 정산 방식을 함께 확인하는 합의를 얻었다.',
    fail:'증언과 장부를 모두 제출했지만 합의 범위가 좁아졌다. 당장 지급할 임금부터 처리하기로 했다.',
    ok:{flags:{cor148CreditMajor:true},gold:13},no:{flags:{cor148CreditModest:true},gold:2},nextSuccess:'B785',nextFail:'B786'}],
  C721:[{condition:'cor146ReliefKnowledge',text:'기록한 약품 목록을 바탕으로 급한 환자부터 함께 돌본다',stat:'knowledge',diff:2,
    success:'약품의 용도와 남은 양을 확인한 뒤 사람들의 손을 나눴다. 다급한 환자들이 필요한 처치를 먼저 받았다.',
    fail:'목록은 갖췄지만 환자 상태를 모두 가늠하기 어려웠다. 함부로 약을 쓰지 않고 도움을 청했다.',
    ok:{flags:{cor214ReliefTriage:true}},no:{flags:{cor214ReliefTriageSetback:true}},next:'C722'}],
  C723:[{condition:'cor214ReliefTriage',text:'확인한 환자 수와 약품 잔량을 토대로 교대 근무를 정한다',stat:'knowledge',diff:2,
    success:'환자 수와 남은 약품이 정리돼 교대 인원이 어떤 일을 맡을지 알 수 있었다. 쉼터를 지킬 준비가 갖춰졌다.',
    fail:'새 부상자가 계속 와 예정한 교대표를 유지하지 못했다. 우선할 처치부터 다시 적었다.',
    ok:{flags:{cor214ReliefRoster:true}},no:{flags:{cor146ReliefSetback:true}},next:'C724'}],
  C724:[{condition:'cor214ReliefRoster',text:'겨울 내내 남긴 약품·교대 기록으로 다음 계절의 운영을 설득한다',stat:'speech',diff:2,
    success:'누가 무엇을 돌봤는지 확인할 수 있는 기록이 남아 있었다. 협력자들은 쉼터를 다음 계절에도 돕기로 했다.',
    fail:'기록만으로 필요한 일손을 모두 얻지는 못했다. 긴급할 때 서로 연락할 최소한의 약속을 남겼다.',
    ok:{flags:{cor146ReliefWin:true},gold:8},no:{flags:{cor146ReliefModest:true}},nextSuccess:'C725',nextFail:'C726'}]
 };
 for(const [id,options] of Object.entries(entries)){
   const e=EVENT_MAP[id];
   if(!e?.choices?.length)throw Error('COR214 missing approved event '+id);
   for(const c of options){if(!e.choices.some(old=>old.text===c.text))e.choices.push(c);}
 }
 // Explain successful preparation inside the already-authored next scene;
 // no new scenes, automatic wins, or retroactive flag changes.
 const context={
  A772:['cor214SeedVerified','공개해 둔 종자 수량이 남아 있다. 사라진 수레를 찾는 동안 어떤 짐이 실렸는지 비교할 근거가 된다.'],
  A774:['cor214SeedAllocation','앞선 시험 밭에서 남길 종자의 수량을 확인했다. 이제 그 기록을 실제 배분에 어떻게 사용할지 결정해야 한다.'],
  B782:['cor214CreditSeparated','차액과 미지급 임금을 별도로 정리한 기록이 남아 있다. 사라진 방문 기록을 찾을 때 서로 다른 숫자를 혼동하지 않을 수 있다.'],
  B784:['cor214CreditWitness','임금 기록은 확보했고 증인의 이름은 보호했다. 이 두 자료로 어느 범위까지 합의할지 마지막 결정을 내려야 한다.'],
  C722:['cor214ReliefTriage','쉼터에는 약품 목록과 환자 우선순위가 남아 있다. 길로 나간 사람을 도울지 남은 사람을 지킬지 결정할 때 참고할 수 있다.'],
  C724:['cor214ReliefRoster','환자와 약품을 관리하며 작성한 교대 기록이 남아 있다. 다음 계절의 운영을 논의할 때 이 기록을 제시할 수 있다.']
 };
 const baseNarrative=cor17NarrativeForEvent;
 cor17NarrativeForEvent=function(ev){
  const base=baseNarrative(ev);const row=context[ev?.id];
  return row&&state?.flags?.[row[0]]?base+'\n\n'+row[1]:base;
 };
 window.__COR214_QA__=()=>({version:VERSION,added:Object.fromEntries(Object.entries(entries).map(([id,list])=>[id,list.length])),activeChoices:state?.event?(EVENT_MAP[state.event]?.choices||[]).filter(validChoice).map(c=>c.text):[],events:EVENTS.length,errors:audit()});
})();
