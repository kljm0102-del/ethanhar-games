
/* COR v0.0.145 — employment experience in the existing, authored stories.
   All characters/locations below come from prior COR scenes. Game-only additions;
   no new EH34 canon, new power structures, new items, or ending replacement. */
const COR144_BRANCHES = {
 P46A08:[
  {cor144Need:'trade',text:'직접 겪은 납품 정산을 근거로 운송비의 허수를 찾아낸다',stat:'knowledge',diff:4,next:'@resume',
   success:'작은 거래를 하며 겪은 납품 시각과 지급 조건을 맞춰 보자 누락된 대금의 구간이 드러났다. 서기관은 확인된 사실만 장부에 남겼다.',
   fail:'스스로 거래를 해봤어도 모든 숫자를 증명하지는 못했다. 확인되지 않은 대금은 미확정으로 남겼다.',
   ok:{flags:{cor144ATradeProof:true},gold:5},no:{flags:{cor144ATradeProofFailed:true}}},
  {cor144Need:'records',text:'품일 중 배운 기록 대조로 농가의 인계표를 바로잡는다',stat:'knowledge',diff:3,next:'@resume',
   success:'장부 정리로 익힌 손길이 빠진 인계 날짜를 찾아냈다. 수지는 누구에게 약품이 먼저 가야 하는지 확인할 수 있었다.',
   fail:'기록에 남지 않은 날짜까지 알아낼 수는 없었다. 틀린 정보를 억지로 채우지 않았다.',
   ok:{flags:{cor144AWorkRecord:true},gold:3},no:{flags:{cor144AWorkFailed:true}}},
  {cor144Need:'sideA',text:'장터의 안내표 경험을 살려 약품 운송의 엇갈린 수령 지점을 정리한다',stat:'speech',diff:3,next:'@resume',
   success:'연오와 장터에서 나눴던 표기 방식으로 운송 표를 다시 썼다. 상인과 짐꾼이 같은 지점을 확인할 수 있게 됐다.',
   fail:'안내표를 고쳐도 누락된 배송 전부를 돌려놓을 수는 없었다. 다음 운송에 필요한 표시는 남겼다.',
   ok:{flags:{cor144ASideRecalled:true},gold:3},no:{flags:{cor144ASideRecalledFailed:true}}}
 ],
 P46B08:[
  {cor144Need:'trade',text:'직접 겪은 계약 손실을 바탕으로 수문 부속 납품 시각을 다시 계산한다',stat:'knowledge',diff:4,next:'@resume',
   success:'납품 지연을 겪은 경험으로 실제 필요한 부품과 비용을 분리했다. 베사는 위험한 임시 수리를 줄일 수 있었다.',
   fail:'거래 경험만으로 도면의 모든 결함을 설명할 수는 없었다. 확인되지 않은 비용을 확정하지 않았다.',
   ok:{flags:{cor144BTradeRepair:true},gold:5},no:{flags:{cor144BTradeFailed:true}}},
  {cor144Need:'civic',text:'마을에서 모은 주민 의견을 이용해 안전 조치의 우선순위를 조정한다',stat:'speech',diff:4,next:'@resume',
   success:'이본의 기록과 주민의 요구를 비교해 당장 물길을 멈춰야 하는 곳을 정했다. 작은 의견 전달 경험이 실제 안전 조치에 보탬이 됐다.',
   fail:'모두가 같은 순서에 찬성하지는 않았다. 엇갈린 의견은 삭제하지 않고 기술자에게 넘겼다.',
   ok:{flags:{cor144BCivicRepair:true},gold:3},no:{flags:{cor144BCivicFailed:true}}},
  {cor144Need:'sideB',text:'빗장 수리 기록을 근거로 임시 통행을 중지하고 재점검을 요청한다',stat:'will',diff:3,next:'@resume',
   success:'이본이 남긴 재점검 날짜를 꺼내 보이자 기술자는 무리하게 빗장을 움직이지 않았다. 늦추는 판단이 더 큰 피해를 막았다.',
   fail:'재점검 기록은 확인했지만 수문을 완전히 멈추게 하지는 못했다. 위험한 구간을 따로 표시했다.',
   ok:{flags:{cor144BSideRecalled:true},gold:3},no:{flags:{cor144BSideRecalledFailed:true}}}
 ],
 P46C08:[
  {cor144Need:'watch',text:'야간 시설 당번의 경험으로 수색병의 야간 교대와 보온 순서를 정한다',stat:'will',diff:3,next:'@resume',
   success:'마을의 야간 당번에서 배운 교대 순서로 치료와 불침번을 나눴다. 엘바가 부상자의 체온을 살필 시간을 확보했다.',
   fail:'사람 손이 모자라 교대를 끝까지 유지하지는 못했다. 누가 가장 지쳤는지부터 기록했다.',
   ok:{flags:{cor144CWatchCare:true},gold:3},no:{flags:{cor144CWatchFailed:true}}},
  {cor144Need:'civic',text:'피난민과 주민의 진술을 구분해 경비대에 전달한다',stat:'knowledge',diff:4,next:'@resume',
   success:'주민의 말을 모아 정리하던 경험으로 전해 들은 소문과 직접 목격한 흔적을 분리했다. 타스린은 무리한 추격을 늦췄다.',
   fail:'증언이 모순되어 결론을 내리지 못했다. 확인되지 않은 위험은 그대로 표시했다.',
   ok:{flags:{cor144CCivicTestimony:true},gold:3},no:{flags:{cor144CCivicFailed:true}}},
  {cor144Need:'sideC',text:'길 안내 당번의 휴식표를 참고해 겨울 수색의 교대 시간을 짠다',stat:'will',diff:3,next:'@resume',
   success:'하야와 함께 정했던 길 안내의 교대 규칙이 눈길 수색에도 도움이 됐다. 수색병은 쉬지 못해 쓰러질 위험을 줄였다.',
   fail:'수색 인원이 적어 휴식을 충분히 확보하지는 못했다. 최소한의 교대 시간을 명시했다.',
   ok:{flags:{cor144CSideRecalled:true},gold:3},no:{flags:{cor144CSideRecalledFailed:true}}}
 ]
};
const COR144_SIDE_OPTIONS={
 Q110A09:{cor144Need:'trade',cor144Supporting:true,text:'거래 경험을 바탕으로 세 장터의 운송 비용과 안내를 함께 정리한다',stat:'knowledge',diff:3,next:'@side',
  success:'연오의 표에 실제 운송 비용을 덧붙이자 손님과 짐꾼이 이동 계획을 세우기 쉬워졌다. 연오는 다음 장날에도 사용할 사본을 남겼다.',
  fail:'비용을 일일이 확인하지 못해 새 요금표를 확정하지는 않았다. 확인된 출입구만 먼저 기록했다.',
  ok:{flags:{cor110_a_done:'split',cor144ASideTrade:true},gold:4},no:{flags:{cor110_a_done:'split',cor144ASideTradeFailed:true}}},
 Q110B09:{cor144Need:'records',cor144Supporting:true,text:'장부 품일에서 익힌 방식으로 수리 부품과 재점검 날짜를 함께 남긴다',stat:'knowledge',diff:3,next:'@side',
  success:'이본은 수리할 부품 번호와 재점검 날짜를 나란히 적었다. 누가 뒤에 와도 같은 고장 경위를 읽을 수 있게 됐다.',
  fail:'모든 부품을 대조하지는 못했다. 이본은 확인된 규격부터 적고 다음 점검을 약속했다.',
  ok:{flags:{cor110_b_done:'supply',cor144BSideRecords:true},gold:3},no:{flags:{cor110_b_done:'supply',cor144BSideRecordsFailed:true}}},
 Q110C09:{cor144Need:'watch',cor144Supporting:true,text:'시설 당번 경험으로 길 안내 주민의 교대·휴식 시간을 조정한다',stat:'will',diff:3,next:'@side',
  success:'하야는 일손을 모두 안내에 빼앗기지 않는 교대표를 받아들였다. 길을 안내하는 일도 누군가의 정식 노동임을 인정받았다.',
  fail:'교대할 사람이 부족해 온전한 휴식을 약속하지는 못했다. 누가 언제 나오는지는 남겼다.',
  ok:{flags:{cor110_c_done:'guide',cor144CSideWatch:true},gold:3},no:{flags:{cor110_c_done:'guide',cor144CSideWatchFailed:true}}}
};
function cor144Eligible(need){
 const f=state?.flags||{},jobs=f.cor143WorkSuccesses||{};
 switch(need){
  case 'trade':return !!(f.cor143TradeActive && (f.cor143TradeDeals||0)>=1);
  case 'records':return (jobs.records||0)>=2;
  case 'watch':return (jobs.watch||0)>=2;
  case 'civic':return !!f.cor143CivicRole;
  case 'sideA':return !!f.cor144ASideTrade;
  case 'sideB':return !!f.cor144BSideRecords;
  case 'sideC':return !!f.cor144CSideWatch;
  default:return false;
 }
}
for(const [id,choices] of Object.entries(COR144_BRANCHES)){
 const ev=EVENT_MAP[id];if(!ev||!Array.isArray(ev.choices))throw Error('COR144 missing main '+id);
 for(const c of choices){if(ev.choices.some(o=>o.text===c.text))throw Error('COR144 duplicate option '+id);ev.choices.push(c);}
}
for(const [id,c] of Object.entries(COR144_SIDE_OPTIONS)){
 const ev=EVENT_MAP[id];if(!ev||!Array.isArray(ev.choices)||!COR135_BY_SCENE[id]||COR135_BY_SCENE[id].stage!=='final')throw Error('COR144 missing side '+id);
 if(ev.choices.some(o=>o.text===c.text))throw Error('COR144 duplicate side '+id);
 ev.choices.push(c);
}
const cor144OldValidChoice=validChoice;
validChoice=function(c){return cor144OldValidChoice(c)&&(!c.cor144Need||cor144Eligible(c.cor144Need));};
const COR144_LATER_CONTEXT={
 A:{cor144ATradeProof:'납품 계약의 누락분을 정리한 덕에 다음 인계에는 비용이 명시됐다.',cor144AWorkRecord:'품일에서 배운 기록 대조로 약품 인계의 빈칸을 줄였다.',cor144ASideRecalled:'연오의 장터 안내를 운송표에 옮겼던 경험이 이 결정에도 남아 있다.'},
 B:{cor144BTradeRepair:'직접 겪은 거래 손실을 떠올리며 수문 부속의 실제 납기부터 확인했다.',cor144BCivicRepair:'평소 주민의 의견을 듣던 일은 수문을 지키는 판단에 작은 근거가 됐다.',cor144BSideRecalled:'이본의 재점검 기록을 뒤늦게나마 안전 결정에 사용했다.'},
 C:{cor144CWatchCare:'야간 당번을 맡았던 경험으로 부상자의 휴식과 교대를 살폈다.',cor144CCivicTestimony:'서로 다른 진술을 구분하며 섣부른 추격을 피하도록 했다.',cor144CSideRecalled:'하야와 짰던 길 안내 교대가 수색병을 쉬게 하는 데 참고가 되었다.'}
};
const cor144OldNarrative=cor17NarrativeForEvent;
cor17NarrativeForEvent=function(ev){
 let t=cor144OldNarrative(ev);if(!ev||!state?.route)return t;
 const late={A:'P46A13',B:'P46B13',C:'P46C13'};
 if(ev.id!==late[state.route])return t;
 const notes=Object.entries(COR144_LATER_CONTEXT[state.route]||{}).filter(([k])=>state.flags?.[k]).map(([,v])=>v);
 return notes.length?t+'\n\n[생업과 선택이 남긴 흔적] '+notes.join(' '):t;
};
window.__COR144_QA__=()=>({version:VERSION,mainBranches:Object.values(COR144_BRANCHES).reduce((n,a)=>n+a.length,0),sideBranches:Object.keys(COR144_SIDE_OPTIONS).length,events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length,audit:audit()});

