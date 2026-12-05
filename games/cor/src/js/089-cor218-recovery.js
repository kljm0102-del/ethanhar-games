
/* COR v218 — recovery decisions after real setbacks in nine EXISTING social main stories.
   Branch alternatives are offered by the situation, never by selecting a story title.
   Keeps all existing choices, approved endings, events, NPCs and canonical history. */
(()=>{
'use strict';
const arcs=[{"key":"water","story":"A-water","mid":"A753","last":"A754","trigger":"cor215WaterMappedDelayed","skill":"knowledge","midtext":"누수 위치가 불확실한 구간을 다시 걸으며 농가가 직접 본 물높이를 확인한다","midok":"기록에 빠진 구간을 농가와 함께 다시 찾았다. 합의되지 않았던 물길도 확인 가능한 곳부터 나눠 적었다.","midno":"한 구간의 물높이를 끝내 확인하지 못했다. 억지로 합의하지 않고 임시 급수만 유지했다.","finaltext":"다시 확인한 농가의 물높이 기록으로 필요한 구간부터 공동 관리를 약속한다","finalok":"처음의 누락을 숨기지 않은 덕에 물길 관리의 범위를 새로 합의했다.","finalno":"일부 구간은 여전히 다툼이 남았다. 확인된 수로만 정리하고 다음 계절의 책임을 남겼다.","major":"cor147WaterMajor","minor":"cor147WaterModest","win":"A755","loss":"A756","reward":7,"role":"watch","consequence":"처음의 잘못된 물길 기록을 주민들과 다시 고쳐 실제 관리 범위를 좁혀 합의했다.","postloss":"수위가 확인되지 않은 밭에는 다음 비가 오기 전까지 임시 급수 순서를 적용하기로 했다.","middleflag":"cor218Recovered_water","finalflag":"cor218Resolved_water","finalfail":"cor218Unfinished_water","middlefail":"cor218Delayed_water"},{"key":"seed","story":"A-seed","mid":"A773","last":"A774","trigger":"cor214SeedDisputed","skill":"speech","midtext":"농가의 이견을 다시 듣고 아직 다투는 씨앗 수량만 따로 표시한다","midok":"서로 다른 셈법을 억지로 합치지 않았다. 어느 종자가 논란 중인지 확인하고 시험 파종을 진행했다.","midno":"몇 농가는 다시 확인할 시간을 요청했다. 불확실한 수량을 임시로 보류했다.","finaltext":"합의하지 못했던 종자부터 별도 분배해 남은 농가의 파종안을 마무리한다","finalok":"큰 합의를 서두르지 않고 씨앗의 몫을 다시 나눴다. 늦었지만 다음 파종이 가능해졌다.","finalno":"부족한 종자까지 채우지 못했으나 누구의 손실인지 분명히 적었다.","major":"cor148SeedMajor","minor":"cor148SeedModest","win":"A775","loss":"A776","reward":7,"role":"records","consequence":"종자 수량의 다툼을 다시 듣고 분쟁 중인 몫을 구분한 끝에 파종 기록을 남겼다.","postloss":"농가들은 여전히 다투는 종자의 몫을 다음 파종 전에 다시 확인하기로 했다.","middleflag":"cor218Recovered_seed","finalflag":"cor218Resolved_seed","finalfail":"cor218Unfinished_seed","middlefail":"cor218Delayed_seed"},{"key":"field","story":"A-field","mid":"A793","last":"A794","trigger":"cor215FieldRouteDelayed","skill":"will","midtext":"길을 잘못 짚은 순찰조를 다시 모아 사람과 가축의 피난 순서를 정한다","midok":"서둘러 좇다가 놓친 이동로를 다시 점검하고, 밤 순찰에 남을 사람을 정했다.","midno":"사람을 모았지만 숲길까지 확정하지는 못했다. 마을 안쪽의 경계부터 지켰다.","finaltext":"늦게 확보한 교대 기록을 공개하고 가능한 경계 구간부터 주민에게 맡긴다","finalok":"첫밤의 실수를 숨기지 않았다. 주민들은 감당할 순찰 범위를 분명히 정했다.","finalno":"넓은 경계를 지킬 여력은 부족했다. 피해를 줄이는 임시 울타리부터 남겼다.","major":"cor149AFieldMajor","minor":"cor149AFieldMinor","win":"A795","loss":"A796","reward":7,"role":"watch","consequence":"순찰 동선의 판단 오류를 인정하고 야간 경계를 다시 나눠 맡았다.","postloss":"해가 지기 전에 돌아갈 길과 임시 울타리의 책임부터 분명히 남겨 두었다.","middleflag":"cor218Recovered_field","finalflag":"cor218Resolved_field","finalfail":"cor218Unfinished_field","middlefail":"cor218Delayed_field"},{"key":"gate","story":"B-gate","mid":"B763","last":"B764","trigger":"cor215GateCostsDelayed","skill":"knowledge","midtext":"확정하지 못한 부품 비용을 작업자에게 다시 묻고 점검표를 고친다","midok":"일삯과 자재값을 섞어 적은 부분을 찾아냈다. 수위 점검에서 무엇을 확인할지 다시 정했다.","midno":"추가 손상이 발견돼 비용을 다시 확정하지 못했다. 안전 확인만 먼저 진행했다.","finaltext":"다시 확인한 수리 내역을 공개하고 하류 주민과 유지 범위를 좁혀 합의한다","finalok":"늦은 비용 대조 끝에 책임을 분리했다. 모든 수문은 아니어도 점검할 구간은 확정했다.","finalno":"부품 비용에는 여전히 이견이 있다. 위험 구간을 알리고 추가 개방은 미뤘다.","major":"cor147GateMajor","minor":"cor147GateModest","win":"B765","loss":"B766","reward":7,"role":"mend","consequence":"수문 수리비의 누락을 다시 확인해 하류 주민에게 알릴 유지 범위를 정했다.","postloss":"안전이 확인되지 않은 수문은 더 열지 않고 하류 주민에게 그 이유를 알리기로 했다.","middleflag":"cor218Recovered_gate","finalflag":"cor218Resolved_gate","finalfail":"cor218Unfinished_gate","middlefail":"cor218Delayed_gate"},{"key":"credit","story":"B-credit","mid":"B783","last":"B784","trigger":"cor214CreditDisputed","skill":"speech","midtext":"서로 어긋난 지급 장부를 다시 펼치고 당사자가 확인한 금액만 구분한다","midok":"기록이 불명확한 곳을 다시 물어 정당한 일삯과 다투는 청구액을 나눴다.","midno":"임금 일부는 끝내 확인할 수 없었다. 증인의 안전을 우선해 확인된 금액만 기록했다.","finaltext":"뒤늦게 구분한 임금부터 지급하도록 제안하고 남은 청구액은 별도 심의에 남긴다","finalok":"모든 빚을 한 번에 해결하지는 못했지만 지급할 일삯부터 합의했다.","finalno":"책임을 가리는 합의는 미뤄졌다. 노동자에게 확인된 지급 내역만 남겼다.","major":"cor148CreditMajor","minor":"cor148CreditModest","win":"B785","loss":"B786","reward":7,"role":"records","consequence":"초기의 장부 대조 오류를 다시 확인해 당사자가 받을 임금부터 정리했다.","postloss":"아직 합의되지 않은 청구액은 지급 가능한 일삯과 섞지 않고 별도로 남겨 두었다.","middleflag":"cor218Recovered_credit","finalflag":"cor218Resolved_credit","finalfail":"cor218Unfinished_credit","middlefail":"cor218Delayed_credit"},{"key":"song","story":"B-song","mid":"B803","last":"B804","trigger":"cor215SongPlanDelayed","skill":"speech","midtext":"합의하지 못한 악사들과 따로 이야기를 나누고 공연 순서를 다시 맞춘다","midok":"서로 다른 요구를 듣고 첫 무대에서 함께 부를 곡과 일삯을 다시 정했다.","midno":"모든 연주자의 동의를 얻지는 못했다. 준비된 사람들만으로 리허설을 이어 갔다.","finaltext":"작은 무대에서 다시 합의한 선곡으로 다음 공연을 무리 없이 이어가자고 제안한다","finalok":"첫 합주에서 놓친 목소리를 돌아봤다. 공연은 작지만 이어 갈 무대를 얻었다.","finalno":"정기 공연까지는 어려웠다. 함께 연주한 사람들에게 약속한 몫부터 지켰다.","major":"cor149BSongMajor","minor":"cor149BSongMinor","win":"B805","loss":"B806","reward":7,"role":"customers","consequence":"무대 준비에서 놓친 악사의 의견을 다시 듣고 작은 합주를 이어 갔다.","postloss":"이번 공연은 끝났지만 악사들이 다음 무대를 약속할 형편까지 마련된 것은 아니었다.","middleflag":"cor218Recovered_song","finalflag":"cor218Resolved_song","finalfail":"cor218Unfinished_song","middlefail":"cor218Delayed_song"},{"key":"supply","story":"C-trade","mid":"C713","last":"C714","trigger":"cor215SupplySeparatedDelayed","skill":"knowledge","midtext":"추가 운송을 보류하고 초소에 먼저 도착해야 할 짐부터 다시 확인한다","midok":"초소 물자부터 확보하고 남는 수레만 따로 표시해 분실 위험을 줄였다.","midno":"눈길이 막혀 추가 물량을 확정하지 못했다. 초소가 필요한 짐을 먼저 챙겼다.","finaltext":"재확인한 초소 보급표로 가능한 분량의 재계약만 정직하게 제안한다","finalok":"무리한 추가 주문 대신 책임질 수 있는 겨울 수송량을 확정했다.","finalno":"계약은 줄었지만 초소 물자를 빼돌리지 않았다. 도착 수량을 그대로 보고했다.","major":"cor146SupplyWin","minor":"cor146SupplyModest","win":"C715","loss":"C716","reward":8,"role":"carry","consequence":"뒤늦게 보급 수량을 다시 확인해 초소에 갈 물자를 우선 지켰다.","postloss":"다음 수송을 약속하지는 못했지만 이번 겨울 초소에 닿은 물자는 분명히 기록했다.","middleflag":"cor218Recovered_supply","finalflag":"cor218Resolved_supply","finalfail":"cor218Unfinished_supply","middlefail":"cor218Delayed_supply"},{"key":"relief","story":"C-relief","mid":"C723","last":"C724","trigger":"cor214ReliefTriageSetback","skill":"will","midtext":"판단을 미뤘던 환자들의 상태를 다시 살피고 약품과 교대 인원을 나눈다","midok":"부족했던 점검을 다시 수행해 급한 처치와 다음 당번을 구분했다.","midno":"돌봄 인력이 모자랐다. 위급한 사람에게 필요한 자리를 먼저 남겼다.","finaltext":"늦게 작성한 환자·약품 표를 근거로 최소한의 쉼터 운영 약속부터 얻는다","finalok":"처음의 혼란을 기록하고 바로잡았다. 다음 계절의 돌봄을 도울 사람들이 모였다.","finalno":"추가 지원을 충분히 얻지 못했다. 적어도 환자의 상태와 남은 약품은 기록했다.","major":"cor146ReliefWin","minor":"cor146ReliefModest","win":"C725","loss":"C726","reward":6,"role":"watch","consequence":"늦게나마 환자 상태와 약품의 우선순위를 다시 확인해 쉼터의 돌봄을 이어 갔다.","postloss":"쉼터는 늘어난 환자를 모두 맡기 어려워 위급한 돌봄과 임시 당번 순서를 먼저 남겼다.","middleflag":"cor218Recovered_relief","finalflag":"cor218Resolved_relief","finalfail":"cor218Unfinished_relief","middlefail":"cor218Delayed_relief"},{"key":"civic","story":"C-civic","mid":"C733","last":"C734","trigger":"cor215CivicConsentDelayed","skill":"will","midtext":"전달할 서류를 다시 확인하기 전에 귀환자의 허락부터 구한다","midok":"귀환자가 지금 말해도 된다고 한 내용만 따로 적었다. 가족에게 전할 말도 본인이 고르게 했다.","midno":"귀환자는 아직 답할 준비가 되지 않았다. 기다리는 것이 필요하다고 전했다.","finaltext":"새로 동의받은 사실만 전달하고 확인이 안 된 사연은 계속 남겨 둔다","finalok":"당사자의 뜻을 우선한 덕분에 필요한 지원과 확인 작업을 이어 갈 수 있었다.","finalno":"모든 사실을 확정하지 못했다. 귀환자의 선택을 존중하고 시간을 남겼다.","major":"cor146CivicWin","minor":"cor146CivicModest","win":"C735","loss":"C736","reward":6,"role":"records","consequence":"당사자의 동의를 얻지 못했던 말을 서두르지 않고 다시 확인했다.","postloss":"전하지 못한 말이 있어도 귀환자에게 더 답하라고 요구하지 않았다.","middleflag":"cor218Recovered_civic","finalflag":"cor218Resolved_civic","finalfail":"cor218Unfinished_civic","middlefail":"cor218Delayed_civic"}];
const existingCounts=Object.fromEntries(arcs.map(a=>[a.mid,EVENT_MAP[a.mid]?.choices?.length||0]));
for(const a of arcs){
 for(const e of [a.mid,a.last])if(!EVENT_MAP[e]||!Array.isArray(EVENT_MAP[e].choices))throw Error('COR218 missing original event '+e);
 if(!EVENT_MAP[a.mid].choices.some(x=>x.text===a.midtext))EVENT_MAP[a.mid].choices.push({
    condition:a.trigger,text:a.midtext,stat:a.skill,diff:2,
    success:a.midok,fail:a.midno,
    ok:{flags:{[a.middleflag]:true}},no:{flags:{[a.middlefail]:true},gold:-1},next:a.last
 });
 if(!EVENT_MAP[a.last].choices.some(x=>x.text===a.finaltext))EVENT_MAP[a.last].choices.push({
    condition:a.middleflag,text:a.finaltext,stat:a.skill,diff:2,
    success:a.finalok,fail:a.finalno,
    ok:{flags:{[a.major]:true,[a.finalflag]:true},gold:a.reward},
    no:{flags:{[a.minor]:true,[a.finalfail]:true}},nextSuccess:a.win,nextFail:a.loss
 });
}
// Existing aftermath risk already reflects successful preparation (v216). A genuinely
// recovered main result can give a partial but not maximum benefit, never stack.
const oldChoices=cor105Choices;
cor105Choices=function(ev){
 const found=COR149_FOLLOW.find(x=>x.id===ev?.id);
 const a=found&&arcs.find(s=>s.story===found.story);
 const choices=oldChoices(ev);
 if(!a||state?.cor146?.story!==a.story||state?.flags?.[a.finalflag]!==true)return choices;
 return choices.map((c,i)=>i===1&&!c?.auto&&c?.diff===3?{...c,diff:2}:c);
};
const oldNarrative=cor17NarrativeForEvent;
cor17NarrativeForEvent=function(ev){
 const original=oldNarrative(ev);
 const a=arcs.find(s=>s.win===ev?.id||s.loss===ev?.id);
 if(!a||state?.cor146?.story!==a.story)return original;
 if(state.flags?.[a.finalflag]===true)return original+'\n\n'+a.consequence;
 if(state.flags?.[a.finalfail]===true)return original+'\n\n'+a.postloss;
 return original;
};
// Use the game's EXISTING archived-life consequence hook. Append only actual outcomes.
const oldConsequences=cor38Consequences;
cor38Consequences=function(){
 const prior=oldConsequences(),active=arcs.find(s=>state?.flags?.[s.finalflag]===true||state?.flags?.[s.finalfail]===true);
 if(!active)return prior;
 const result=state.flags[active.finalflag]===true?active.consequence:active.postloss;
 return prior+'\n\n다시 이어 간 선택\n'+result;
};
const oldContext=cor39LifeContext;
cor39LifeContext=function(){
 const prior=oldContext(),active=arcs.find(s=>state?.flags?.[s.finalflag]===true||state?.flags?.[s.finalfail]===true);
 if(!active)return prior;
 return prior+'\n\n'+(state.flags[active.finalflag]?active.consequence:active.postloss);
};
window.__COR218_QA__=()=>({version:VERSION,arcs:arcs.length,addedChoices:arcs.length*2,
    midEvents:arcs.map(s=>({id:s.mid,old:existingCounts[s.mid],now:EVENT_MAP[s.mid].choices.length})),
    current:state?.event||null,story:state?.cor146?.story||null,
    recovered:arcs.filter(s=>state?.flags?.[s.finalflag]===true).map(s=>s.story),
    counts:{events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length},errors:audit()});
})();
