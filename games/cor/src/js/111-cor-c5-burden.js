
/* Surviving was the verdict; choosing whom to equip before the fight is an additional local responsibility. */
(()=>{
 'use strict';
 const item='IT-C02',paid='corC5ReserveShared',helped='corC5VolunteerAccount';
 const ev8='P172C08',ev10='P172C10';
 const s8='약초 차 1개를 피난대에 건네고 마지막 방어선에 남는다';
 const s10='돌아온 짐꾼과 안전하게 지나온 길목을 대조한다';
 function north(){
  return state?.status==='active'&&state.route==='C'&&state.cor146?.story==='C-last-wall'&&state.cor172?.code==='C';
 }
 function evidence(){
  return north()&&state.flags?.cor172C3_escape===true&&state.cor172.decisions?.[3]==='escape'&&
    state.flags.cor172C7_cover===true&&state.cor172.decisions?.[7]==='cover'&&
    state.eventsSeen?.includes('P172C03')&&state.eventsSeen.includes('P172C07');
 }
 // Use the world's actual consumable and the established ordinary "fight" decision.
 // The two effects and the pending transition are written with the base game's single choice save.
 EVENT_MAP[ev8].choices.push({
  text:s8,auto:true,conditionItem:item,corC5Burden:'share',cor172Choice:'fight',
  result:'찻잔을 받은 짐꾼은 자기 입에 대지 않고 마른 천으로 덮었다. “뒤쪽까지 가져가겠습니다.” 당신은 마지막 방어선에 남았다. 가방에는 쓸 수 있는 차가 하나 줄었다.',
  ok:{consume:item,flags:{cor172C8_fight:true,[paid]:true}},next:'P172C09'
 });
 EVENT_MAP[ev10].choices.push({
  text:s10,auto:true,corC5Burden:'account',
  result:'짐꾼이 빈 잔을 돌려놓으며 어디까지 대열과 걸었는지 알려 준다. 당신이 뒤쪽에서 본 자리와 그가 앞에서 본 자리를 맞췄다. 닿지 못한 갈림길에는 확인했다는 표식을 달지 않았다.',
  ok:{flags:{cor172CFinished:true,[helped]:true}},next:'V100'
 });
 const oldChoices=cor105Choices;
 cor105Choices=function(ev){
  const list=oldChoices(ev);if(ev?.id!==ev8&&ev?.id!==ev10)return list;
  return list.filter(c=>{
    if(!c.corC5Burden)return true;
    if(!evidence())return false;
    if(c.corC5Burden==='share')return !state.flags[paid];
    return state.flags[paid]===true&&state.flags.cor172C8_fight===true&&state.cor172.decisions?.[8]==='fight'&&
      state.cor172.battles?.[9]==='victory'&&state.eventsSeen.includes('P172C09')&&
      state.log.some(l=>typeof l==='string'&&l.startsWith('['+EVENT_MAP[ev8].title+'] '+s8+' — '));
  });
 };
 const oldNarrative=cor17NarrativeForEvent;
 cor17NarrativeForEvent=function(ev){
  const prose=oldNarrative(ev);
  if(!north()||typeof prose!=='string')return prose;
  if(ev?.id==='P172C03')return prose+'\n\n경비가 갈라진 판자를 발로 짚었다. “여길 막으면 지금은 버틸 겁니다.” 문 뒤에서 그 말을 듣던 사람이 물었다. “나중에 떠나야 하면요? 뒤쪽 눈길은 누가 먼저 봐 두죠?”';
  if(ev?.id===ev8&&evidence()){
   const has=state.inventory.some(x=>x.id===item);
   return prose+(has?'\n\n뒤의 눈길을 아는 짐꾼이 당신의 가방을 가리킨다. “그 약초 차를 맡기면 맨 뒤까지 가져갈게요.” 차는 두고 갈 수도, 뒤에 다친 자신에게 쓰려고 가지고 있을 수도 있다. 어느 쪽이든 여기 남으면 맞서 싸워야 한다.':'\n\n눈길을 아는 짐꾼은 피난 대열 쪽으로 돌아섰다. 맡길 약초 차는 가방에 없다.');
  }
  return prose;
 };
})();
