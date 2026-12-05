
/* COR v0.0.176. All additions are COR-only and preserve approved A2 story direction,
   existing event IDs, choice effects, awards, endings and old-save chronology. */
(function(){
'use strict';
const prevSelect=cor150SelectMain;
cor150SelectMain=function(id){
 const ok=prevSelect(id);
 if(ok&&state?.cor146?.story===id){
  state.cor176={enabled:true,story:id,version:176};commit();
 }
 return ok;
};
// Stage 3: small editorial batch, not all 15 mains. Avoid inventing named characters
// or promoting a game-specific sentence to shared EH34 canon.
const MAIN={
 W15102:{
   body:'제방 밑으로 내려가 보니 흙이 생각보다 물렀다. 윗밭의 성숙한 이삭은 바람에 무겁게 흔들렸고, 아랫밭의 여린 싹은 아직 뿌리를 깊이 내리지 못했다. 똑같은 물 한 바가지라도 이 두 밭에 남기는 결과는 달랐다. 일꾼 한 명이 삽자루를 고쳐 쥐며 말했다. “물을 고치면 좋지요. 다만 이 일을 하는 동안 우리 밭은 누가 돌봅니까?”',
   outcomes:[
    ['해가 기울자 먼저 보강한 부분만 흙빛이 달라졌다. 집으로 돌아간 일꾼들은 아직 해야 할 일이 남았다는 걸 알고 있었다.','늦게 부른 일꾼들이 돌아가지 못하고 횃불을 구했다. 무너진 둑의 틈은 그대로였고, 내일의 품삯을 누가 낼 것인지 물음이 남았다.'],
    ['밭머리에서 서로 이름도 부르지 않던 사람들이 삽을 맞잡았다. 긴 작업 끝에 물길은 조금 단단해졌지만 지친 손의 대가는 사라지지 않았다.','멀리서 온 사람은 끝내 삽을 들지 못하고 돌아섰다. 도움을 청한 일이 잘못은 아니었으나 내일의 작업표에는 빈 칸이 생겼다.']
   ]
 },
 W15103:{
   body:'운송인은 수레바퀴에 낀 마른 진흙을 신발로 털어 냈다. 수레에 남은 한 자리를 두고 돌 자루와 곡식 주머니가 서로 다른 방향을 가리켰다. 윗밭의 사람은 무너질 둑을 걱정했고, 아랫밭의 사람은 빈 그릇을 보였다. 물자가 부족한 것은 누구의 악의 때문이 아니라 수레가 한 대뿐이라는 사실 때문이었다.',
   outcomes:[
    ['돌 자루를 내린 사람들의 어깨가 내려앉았다. 공사에 필요한 것은 채웠지만, 다른 길로 돌아간 곡식 수레의 빈자리는 저녁 식탁에서 느껴질 터였다.','수리 현장의 사람들은 남은 돌을 다시 세었다. 보충 약속을 적어 두는 것만으로는 오늘 빠진 자재를 메울 수 없었다.'],
    ['늦게나마 곡식을 받아 든 농가에서 안도의 기색이 번졌다. 반대편에선 제방 수리 날짜를 다시 적어야 했다.','식량을 나누는 일은 미뤄졌고, 수리 현장에도 자재가 모자랐다. 선택을 내렸다는 것과 문제가 해결됐다는 것은 달랐다.']
   ]
 },
 W15104:{
   body:'물가에서는 작은 소리가 먼저 커졌다. 횃불의 불빛에 젖은 흙덩이가 무너지는 것이 보였고, 아직 말을 배우지 못한 어린아이를 업은 사람이 둑 위를 지나갔다. 위쪽 밭을 지키면 아래쪽 고랑이 마르고, 아래쪽으로 물을 빼면 위쪽에서 기다리는 일손의 하루가 줄어든다. 누구도 두 곳의 수확을 동시에 약속할 수 없었다.'
 },
 W15105:{
   body:'회의를 앞두고 두 농가의 사람들이 각자 밭에서 가져온 것을 놓았다. 윗밭에서는 덜 여문 이삭을, 아랫밭에서는 살아남은 어린잎을 가져왔다. 누구의 말이 옳았는지 따지는 사이에도 손실은 실제 밭에 남아 있었다. 오늘 나눌 것은 명예가 아니라 물을 쓸 차례, 일꾼의 품삯, 다음 보수에 드는 수고였다.'
 },
 W15106:{
   body:'다음 급수 차례를 정하려고 말뚝을 세우자 손에 묻은 흙이 물에 씻겨 내려갔다. 이번 일을 도왔던 이가 얼마를 받았는지 묻는 소리가 들렸다. 수로는 흐르지만 지켜볼 사람의 손이 없다면 금세 막힌다. 주인공이 떠나고 난 뒤에도 남을 약속을 생각할 때였다.'
 },
 W15108:{
   body:'물은 어느 밭에도 똑같은 기적을 주지 않았다. 살아난 싹 옆에는 이미 말라버린 줄기가 있었고, 간신히 지킨 이삭 아래에는 밀린 품삯을 계산하는 사람이 있었다. 그러나 오늘 밭머리에 남긴 표시와 공동 작업의 흔적은 다음 차례를 준비할 사람들에게 작은 기준이 되어 줄 수 있었다.'
 }
};
const SIDE={
 A169S01:{body:'서기는 맨 위의 인수표를 펼쳤다. 먹물이 마르기도 전에 적은 시각은 다른 창고의 기록과 겹쳤다. 어느 수레가 사라졌다는 말은 아직 누구도 하지 않았지만, 뒤에 줄을 선 농가의 얼굴에는 기다림이 쌓였다. “잘못 적었다면 고치면 됩니다. 다만 어느 쪽에서 잘못됐는지는 밝혀야겠지요.”'},
 A169S02:{body:'자루마다 묶인 끈의 색은 중계소의 인수표와 일치했다. 사라진 물자는 없었다. 그러나 도착이 하루 늦어지며 끼니를 나누던 집들이 있었고, 서기는 장부 한쪽에 지연 사유를 따로 적었다. 물건을 되찾은 것과 기다리게 한 시간을 돌려주는 것은 다른 일이었다.'}
};
const ENCOUNTER={
 D169A01:{body:'비가 심해지자 창고 문턱에 모인 물이 자루 아래를 적셨다. 마른 씨앗과 젖은 씨앗을 섞으면 지금은 쌓을 공간이 생기겠지만, 파종할 때 상한 것부터 골라 낼 수는 없다. 창고지기는 빈 꼬리표를 내밀었다. 급한 손에는 작은 일도 오래 걸렸다.'},
 D169A02:{body:'수레 두 대가 먼지를 일으키며 교차로에 멈췄다. 자루 위의 묶음끈은 비슷했지만, 인수표의 도착 시각과 바퀴자국은 서로 맞지 않았다. 운송인들은 누가 거짓말한다고 몰아붙이기보다 다음 마차가 떠나기 전에 증거를 확인하자고 했다.'}
};
const targets={...MAIN,...SIDE,...ENCOUNTER};
const touched=[];
for(const [id,patch] of Object.entries(targets)){
 const event=EVENT_MAP[id];if(!event||!Array.isArray(event.choices))throw Error('COR176 missing event '+id);
 event.text+='\n\n'+patch.body;
 for(let i=0;i<(patch.outcomes||[]).length;i++){
  const [succ,fail]=patch.outcomes[i],c=event.choices[i];if(!c)throw Error('COR176 missing choice '+id+':'+i);
  if(c.success)c.success+=' '+succ;if(c.fail)c.fail+=' '+fail;
 }
 touched.push(id);
}
window.__COR176_QA__=()=>({version:VERSION,systemPacing:!!state?.cor176?.enabled,story:state?.cor146?.story,
 gap:typeof window.__COR168_QA__==='function'?window.__COR168_QA__()?.gap:null,
 editedMain:Object.keys(MAIN),editedSide:Object.keys(SIDE),editedEncounter:Object.keys(ENCOUNTER),
 count:touched.length,skipButtonCount:document.querySelectorAll('.cor175-skip').length,
 events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length,audit:audit()});
})();
