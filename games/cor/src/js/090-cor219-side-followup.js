
/* COR v0.0.219: six existing side stories — earlier evidence changes later actions.
   COR work-only candidate, no EH34 canon promotion. Preserve all pre-existing choices,
   reward rules, event IDs, paths, and old saves. */
(function(){
'use strict';
const defs=[
 {key:'A:cor36:seeds',mid:'Y36A4',end:'Y36A6',route:'A',good:'a36Register',poor:'a36Clue',ready:'cor219A36Ready',outcome:'cor219A36Archived',
  goodText:'하르빈이 찾은 운송표를 배정표와 대조해, 빠진 가족의 몫을 다시 확인한다',goodResult:'운송표와 배정표에서 같은 시점의 누락을 확인했다. 하르빈과 레아는 원본에 손대지 않고 차이를 따로 적었다.',
  poorText:'운송표가 불완전하니 레아와 농가의 입회 기록을 따로 모아 누락을 확인한다',poorResult:'구두 증언은 모두 같지 않았지만, 함께 확인한 날짜와 가구를 적어 두니 다시 살필 근거가 생겼다.',
  nextText:'레아와 하르빈이 원본과 현장 확인서를 나중에도 대조할 수 있도록 사본을 맡긴다',nextResult:'레아는 사본을 자루에 숨기지 않고 창고의 열람 장부에 넣었다. 이듬해 다시 물을 사람이 생겼다.',
  legacy:'씨앗 창고에 남긴 원본 대조 기록은 주민들이 다음 봄의 배정표를 직접 확인하는 데 쓰였다.'},
 {key:'B:cor36:nightlock',mid:'Y36B4',end:'Y36B6',route:'B',good:'b36Roster',poor:'b36Unclear',ready:'cor219B36Ready',outcome:'cor219B36Shift',
  goodText:'교대표와 실제 입항 시각을 대조해 베사의 야간 근무를 다시 적는다',goodResult:'베사와 로미가 서로 다른 시간표를 한 장에 놓고 빠진 교대 시간을 확인했다. 누구의 실수인지 단정하지 않았다.',
  poorText:'불분명한 교대 시간은 당사자들의 증언을 따로 기록해 맞춰 본다',poorResult:'교대마다 기억이 달랐으나 모두가 확인한 수위와 배의 시간은 일치했다. 다음 조사에 쓸 기준이 생겼다.',
  nextText:'베사와 로미가 함께 확인한 야간 근무 기준을 다음 교대조에 넘긴다',nextResult:'수문 관리실에는 다음 야간 근무자도 읽을 수 있는 일지가 놓였다. 베사는 자신의 시간을 지울 필요가 없어졌다.',
  legacy:'수문 야간 근무의 공동 확인서는 다음 교대조가 위험한 일을 혼자 떠안지 않는 근거가 되었다.'},
 {key:'C:cor36:linen',mid:'Y36C4',end:'Y36C6',route:'C',good:'c36CostProof',poor:'c36CostClue',ready:'cor219C36Ready',outcome:'cor219C36Wage',
  goodText:'세탁량과 땔감값을 바탕으로 니벨의 실제 작업비를 다시 계산한다',goodResult:'니벨은 한 벌마다 들어가는 물과 장작을 적었다. 보급 담당자도 그 숫자를 보고 지급표를 다시 펼쳤다.',
  poorText:'흩어진 영수증과 주민들의 작업 시간을 모아 비용을 처음부터 다시 적는다',poorResult:'모든 영수증을 찾지는 못했다. 그래도 어느 날 누가 몇 벌을 고쳤는지는 주민들이 서로 확인해 주었다.',
  nextText:'니벨에게 다음 겨울에도 쓸 수 있는 장작·임금 산정표를 남긴다',nextResult:'니벨은 표를 벽에 걸었다. 날씨가 다시 추워져도 누군가의 일손이 장부에서 빠지지 않도록 하려는 약속이었다.',
  legacy:'북방 세탁장에 남긴 작업비 산정표는 주민들의 임금과 필요한 장작을 계산하는 기준이 되었다.'},
 {key:'A:cor48:grain',mid:'P48A04',end:'P48A05',route:'A',good:'cor48ARecord',poor:'cor48AUnclear',ready:'cor219A48Ready',outcome:'cor219A48Public',
  goodText:'숙소와 출입 기록에서 확인한 날짜를 공개 배정표에 표시한다',goodResult:'이네스는 날짜 옆에 임시 지급 사유를 적었다. 명부를 잃은 가족도 자신이 어떤 근거로 곡식을 받았는지 알 수 있었다.',
  poorText:'명부가 사라진 가족의 사정을 서로 다른 이웃에게 따로 확인한다',poorResult:'이웃의 말에는 차이가 있었지만 누구도 한 가족을 즉시 밀어내자고 하지는 않았다. 다시 물을 사람과 날짜를 남겼다.',
  nextText:'이네스와 레노에게 공개 배정표의 다음 확인 담당자와 순서를 맡긴다',nextResult:'레노는 수레에 묶었던 끈으로 배정표를 걸었다. 주민들은 다음 번에도 이름과 받은 양을 직접 확인할 수 있게 됐다.',
  legacy:'창고 두 자루의 배정표는 이네스와 레노가 관리하며, 주민들도 배분을 직접 확인할 수 있게 남았다.'},
 {key:'B:cor48:sluice',mid:'P48B04',end:'P48B05',route:'B',good:'cor48BLog',poor:'cor48BUnclear',ready:'cor219B48Ready',outcome:'cor219B48Register',
  goodText:'번진 잉크를 복구한 기록에 대조해 아델의 실제 근무 시각을 남긴다',goodResult:'아델이 자신의 작업을 다시 확인했다. 젖은 일지는 새 장부에 옮겨졌지만 무엇이 불확실했는지도 함께 남았다.',
  poorText:'기록이 흐릿한 시간은 교대자들의 증언을 따로 적어 책임을 섣불리 돌리지 않는다',poorResult:'아델의 말과 다른 일꾼의 기억을 구분한 뒤, 관리자는 확인되지 않은 부분에 빈칸을 남기기로 했다.',
  nextText:'수아·아델·도린과 다음 점검의 서명 순서를 다시 정한다',nextResult:'점검표에는 견습생의 이름도 기록됐다. 다음 물때가 오면 누구에게 먼저 물어야 하는지 모두 알 수 있었다.',
  legacy:'발트하펜의 수문 점검표에는 견습생의 근무와 다음 서명 순서가 함께 남았다.'},
 {key:'C:cor48:supply',mid:'P48C04',end:'P48C05',route:'C',good:'cor48CTruth',poor:'cor48CUnclear',ready:'cor219C48Ready',outcome:'cor219C48Priority',
  goodText:'납품 도장과 수선 날짜를 나눠 실제 부족한 외투 수량을 다시 확인한다',goodResult:'니벨과 보급병이 같은 수량표에 서명했다. 두 번 찍힌 도장이 곧 두 벌의 외투를 뜻하지는 않는다는 사실을 확인했다.',
  poorText:'수선공과 보급병의 설명을 분리해 확인할 물자부터 목록으로 적는다',poorResult:'판정이 끝난 것은 아니지만 부족한 외투가 어디로 가야 하는지는 먼저 정할 수 있었다.',
  nextText:'니벨과 보급병이 함께 확인할 겨울 물자 우선순위 표를 맡긴다',nextResult:'외투를 받는 사람과 수선할 사람의 이름을 나란히 적자, 니벨은 다음 추위에 무엇을 먼저 준비할지 알게 됐다.',
  legacy:'북방 보급창고에는 수선한 외투와 새 외투의 수량을 구분한 우선순위 표가 남았다.'}
];
const registry=[];
for(const d of defs){
  const mid=EVENT_MAP[d.mid],last=EVENT_MAP[d.end];
  if(!mid||!last||!COR17_THREAD_DATA[d.route]?.some(t=>t.key===d.key && t.nodes.includes(d.mid) && t.nodes.includes(d.end)))throw Error('COR219 missing original thread '+d.key);
  const newMid=(text,condition,stat,diff,result,noText,label)=>({
   text,condition,stat,diff,success:result,fail:noText,
   ok:{flags:{[d.ready]:true}},no:{flags:{['cor219'+label+'Attempted']:true}},next:mid.choices[0]?.next||d.end
  });
  const midNext=mid.choices[0]?.next;
  if(!midNext||!EVENT_MAP[midNext])throw Error('COR219 missing mid next '+d.mid);
  mid.choices.push(newMid(d.goodText,d.good,'knowledge',2,d.goodResult,'표와 증언을 다시 맞출 근거가 충분하지 않았다. 확인할 항목을 남기고 일은 계속했다.',d.route+'Proof'+d.mid));
  mid.choices.push(newMid(d.poorText,d.poor,'speech',3,d.poorResult,'서로 다른 기억을 좁히지 못했다. 누군가를 억지로 몰아세우지 않고 확인되지 않은 부분을 남겼다.',d.route+'Recover'+d.mid));
  last.choices.push({text:d.nextText,condition:d.ready,stat:'knowledge',diff:3,
    success:d.nextResult,fail:'확인한 기록을 한데 모으려 했지만 정리가 끝나지 않았다. 주민들은 맡을 사람과 다시 살필 날짜를 정했다.',
    ok:{flags:{[d.outcome]:true},gold:2},no:{flags:{[d.outcome+'Pending']:true}},next:'@side'});
  registry.push({key:d.key,mid:d.mid,end:d.end,good:d.good,poor:d.poor,ready:d.ready,outcome:d.outcome});
}
const prior=cor38Consequences;
cor38Consequences=function(){const old=prior();if(!state)return old;
 const notes=defs.filter(d=>!!state.flags?.[d.outcome]).map(d=>d.legacy);
 return notes.length?old+'\n\n'+notes.join('\n\n'):old;
};
window.__COR219_QA__=()=>({version:VERSION,stories:registry,events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length,audit:audit()});
})();

