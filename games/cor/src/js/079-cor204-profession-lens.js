
/* COR v0.0.204 — Optional profession-sensitive narrative perspective for three
 * existing social-main openings. No new events, choices, flags, checks, RNG,
 * inventory changes, profession locks, endings, or save-schema changes.
 * This is character viewpoint, NOT proof that the occupation alone grants mastery.
 */
(()=>{
 'use strict';
 const LENSES={
  'A-seed':{
   start:'A770',
   intro:{
    merchant:'거래를 해 본 당신은 자루의 개수 못지않게 그 곡식이 누구 몫으로 약속됐는지를 살폈다. 물건이 있어도 약속을 잘못 적으면 다툼이 생긴다.',
    adventurer:'길 위에서는 하루치 식량을 놓치는 것만으로 다음 날의 선택이 바뀌곤 했다. 당신은 창고 앞에서 기다리는 사람들의 시간을 먼저 생각했다.',
    medic:'약초를 보관하던 버릇으로 자루가 놓인 곳의 습기와 손상부터 눈여겨봤다. 지금 먹을 곡식도, 봄에 남길 씨앗도 상해 버리면 소용이 없다.',
    farmer:'개척지에서 봄을 준비하는 일이 무엇인지 떠올렸다. 오늘의 끼니를 지켜도 뿌릴 씨앗이 없다면 다음 계절은 더 고달파진다.',
    clerk:'기록을 다뤄 온 당신에게 같은 수량도 용도에 따라 서로 다른 줄에 적혀야 했다. 배분 기록과 파종분 기록을 섞어서는 안 된다.',
    carrier:'짐을 옮기던 경험으로 창고와 각 집 사이의 거리부터 가늠했다. 가장 가까운 곳이 반드시 가장 먼저 곡식을 받아야 할 곳은 아닐 것이다.'
   },
   pass:'당신은 첫 확인에서 얻은 사실을 다음 배분을 위한 단서로 남겨 두었다. 누구에게 얼마나 줄 것인지는 아직 더 살펴야 한다.',
   fail:'익숙한 눈으로 살핀다고 모든 사정이 드러나는 것은 아니었다. 확인하지 못한 몫은 그대로 남겨 두고 다시 알아보기로 했다.'
  },
  'B-song':{
   start:'B800',
   intro:{
    merchant:'거래 일을 하던 당신은 오늘 공연이 취소되면 연주자뿐 아니라 주변 가게들도 하루 벌이를 잃을 수 있겠다고 생각했다. 그렇다고 위험한 무대를 억지로 열 수는 없었다.',
    adventurer:'거친 길에서는 일행의 호흡이 어긋날 때 먼저 걸음을 늦춰야 했다. 당신은 악단의 엇박자를 듣고 모두가 다시 시작할 자리를 살폈다.',
    medic:'약재를 젖지 않게 챙기던 기억이 나서 악보와 악기를 말리는 사람들의 손을 보았다. 공연의 기세보다 먼저 물건과 사람을 다치지 않게 해야 했다.',
    farmer:'개척지에서 여러 손이 한꺼번에 움직이던 날이 떠올랐다. 무대를 세우는 일도 누가 어느 판자를 들지부터 맞춰야 한다.',
    clerk:'서류를 정리하던 습관으로 누가 공연을 계속하자고 했고 누가 취소를 원하는지 차분히 구분했다. 말이 엇갈린 채로는 일을 맡기기 어려웠다.',
    carrier:'수레에 짐을 싣던 눈으로 젖은 판자와 통로의 폭을 재 보았다. 악사가 설 자리까지 안전하게 옮기는 일도 공연 준비의 일부였다.'
   },
   pass:'첫 준비에서 확인한 사실은 다음 합주를 시작할 실마리가 됐다. 공연이 무사히 열릴지는 아직 사람들과 함께 결정해야 했다.',
   fail:'하나를 챙기자 다른 문제가 남았다. 누구의 실수라고 서둘러 단정하기보다 다음 준비에서 먼저 확인할 일을 정했다.'
  },
  'C-relief':{
   start:'C720',
   intro:{
    merchant:'물자를 세어 본 경험은 약상자 앞에서도 쓸모가 있었다. 한 상자가 도착했다는 사실과 모두에게 약을 나눌 수 있다는 말은 달랐다.',
    adventurer:'험한 길을 건너온 이들이 어디서부터 지쳤을지 생각했다. 가장 큰 목소리를 낼 수 있는 사람만 먼저 도와서는 안 될 것이다.',
    medic:'약재를 다루던 경험으로 먼저 약품의 표기와 보관 상태를 살폈다. 익숙하지 않은 처치는 혼자 단정하지 않고 도움을 구해야 했다.',
    farmer:'추운 곳에서 일하다 손이 굳어 본 기억이 났다. 약뿐 아니라 몸을 녹일 자리와 움직일 수 있는 사람이 얼마나 남았는지도 중요했다.',
    clerk:'명부를 적어 본 경험으로 같은 이름이나 빠진 항목이 없는지 보았다. 기록이 매끄럽다고 환자의 사정까지 제대로 적힌 것은 아니었다.',
    carrier:'물자를 나르던 당신은 약상자가 어느 쉼터에 먼저 닿아야 할지를 생각했다. 작은 물건도 제때 도착하지 못하면 무거운 짐이 된다.'
   },
   pass:'당신이 첫 번째로 확인한 사정은 다음 돌봄 순서를 정할 근거가 됐다. 한 번의 판단으로 모든 환자를 돌볼 수는 없었다.',
   fail:'서두른 만큼 놓친 것도 있었다. 알고 있는 범위와 모르는 범위를 구별한 뒤, 필요한 사람에게 다시 물어보기로 했다.'
  }
 };
 function getLens(){
   if(!state?.cor146||state.status!=='active')return null;
   const spec=LENSES[state.cor146.story];
   if(!spec||state.event!==spec.start)return null;
   const intro=spec.intro[state.cor146.job];
   return intro?{spec,intro}:null;
 }
 const previousNarrative=cor17NarrativeForEvent;
 cor17NarrativeForEvent=function(ev){
   const prose=previousNarrative(ev),lens=getLens();
   if(!lens||ev.id!==lens.spec.start)return prose;
   return prose+'\n\n'+lens.intro;
 };
 const previousTypeStory=typeStory;
 typeStory=function(prose,key){
   const lens=getLens();
   if(lens&&state.pending&&typeof prose==='string'){
     prose+='\n\n'+(state.pending.passed?lens.spec.pass:lens.spec.fail);
   }
   return previousTypeStory(prose,key);
 };
 window.__COR204_QA__=()=>({
   version:VERSION,
   story:state?.cor146?.story||null,
   job:state?.cor146?.job||null,
   event:state?.event||null,
   active:!!getLens(),
   stories:Object.keys(LENSES),
   events:EVENTS.length,
   items:ITEMS.length,
   endings:Object.keys(ENDINGS).length,
   audit:audit()
 });
})();

