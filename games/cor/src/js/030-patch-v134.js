
/* COR v0.0.134 — first refusal is free; thematic random middle/finale rewards.
   Existing quests and canon untouched. New gear is COR-only, nonmagical local craft.
   Final rewards keep existing success and prerequisite checks; the roll determines
   which item, not whether the character solved the original quest. */
const COR134_FIRST_REFUSAL_FREE=1;
// Replace a single historical refusal's contribution to the 4-story / 7-slot budgets.
// The refusal still remains in the history and can never be redrawn this life.
const cor134PreviousSideState=cor96SideState;
cor96SideState=function(){
 const old=cor134PreviousSideState();if(!state?.route)return {...old,freeDeclines:0,chargedDeclines:0,freeDeclinedKey:null};
 const accepted=new Set(cor44StartedThreads()),seen=new Set(),declined=(cor16Travel().cor131Declined||[]).filter(k=>{
  if(seen.has(k)||accepted.has(k)||!(COR17_THREAD_DATA[state.route]||[]).some(m=>m.key===k))return false;
  seen.add(k);return true;
 });
 const free=declined.slice(0,COR134_FIRST_REFUSAL_FREE),charged=declined.slice(COR134_FIRST_REFUSAL_FREE);
 const used=old.used-free.reduce((n,k)=>n+cor96SideCost(k),0);
 return {...old,count:old.count-free.length,used,freeDeclines:free.length,chargedDeclines:charged.length,freeDeclinedKey:free[0]||null,
  discoveredDecisions:old.accepted+declined.length,declined:declined.length,declinedUsed:charged.reduce((n,k)=>n+cor96SideCost(k),0)};
};
// Old cor96CanStart/previous wrappers already call cor96SideState() dynamically.
// A refused key is always unavailable, whether or not that refusal was free.
const cor134PreviousSideHub=cor16RenderHub;
cor16RenderHub=function(list){
 cor134PreviousSideHub(list);
 if(!state?.route||state.event!=='V100'||state.status!=='active')return;
 const p=cor96SideState();
 for(const elem of list.querySelectorAll('button.cor131-decline span')){
  const key=elem.parentElement?.dataset?.sideKey;
  const isFree=p.freeDeclines===0;
  elem.textContent=isFree?'첫 거절 무료 · 서브 한도·부담 0칸 · 해당 의뢰는 이번 생애 재등장하지 않음':
   '추가 거절 · 기회 1건·부담 '+cor96SideCost(key)+'칸 소모 · 이번 생애 재등장하지 않음';
 }
 for(const elem of list.querySelectorAll('.cor96-side-budget,.cor50-progress')){
  elem.textContent='지역 이야기: 수락 '+p.accepted+'건 · 거절 '+p.declined+'건(첫 거절 '+(p.freeDeclines?'사용':'무료 가능')+') · 한도 적용 '+p.count+'/'+COR96_SIDE_RULES.maxStarts+'건 · 부담 '+p.used+'/'+p.limit+'칸';
 }
};
const COR134_GEAR=[
 {id:'IT-R134A1',name:'곡창 서기의 견고한 필사도구함',slot:'offhand',stat:'knowledge',bonus:1,price:180,desc:'곡물 인수 기록을 바람에 흩날리지 않게 고정하는 튼튼한 도구함.'},
 {id:'IT-R134A2',name:'농가 공동장부의 봉인함',slot:'offhand',stat:'speech',bonus:1,price:180,desc:'농가가 공동으로 쓰는 씨앗 배분표와 확인 도장을 보관하는 장부함.'},
 {id:'IT-R134B1',name:'여울 교대기록의 방수 서류함',slot:'offhand',stat:'knowledge',bonus:1,price:190,desc:'젖은 손으로도 교대 장부를 꺼낼 수 있게 만든 수로 실무자의 방수함.'},
 {id:'IT-R134B2',name:'하역 노동자의 방수 덧옷',slot:'body',stat:'will',bonus:1,price:190,desc:'긴 물길 근무 중에도 쉽게 움직이도록 기름 먹인 천으로 만든 작업복.'},
 {id:'IT-R134C1',name:'서리언덕 수색대의 단궁',slot:'weapon',stat:'agility',bonus:1,price:210,desc:'얼어붙은 길에서도 휴대하기 편한 가벼운 사냥·경계용 활.'},
 {id:'IT-R134C2',name:'북방 귀환길의 긴 사냥창',slot:'weapon',stat:'strength',bonus:1,price:210,desc:'길목을 지키는 사냥꾼이 튼튼한 자루를 골라 맞춘 생활용 장창.'}
];
for(const i of COR134_GEAR){
 if(ITEM_MAP[i.id])throw Error('COR134 item collision '+i.id);
 const item={...i,rarity:'고급',kind:'gear',unique:false,traits:{},
  lore:{title:'제작과 사용',text:i.desc+' 특정 유명 인물의 전용 소장품이라는 기록은 없다.',evidence:'COR 지역 생활·제작 소재',status:'COR 작품 전용·공통 정사 아님'}};
 ITEMS.push(item);ITEM_MAP[item.id]=item;
}
const COR134_REWARD_PATHS={
 Y36A4:{mid:['IT-C02','IT-C03'],quest:'A:cor36:seeds'},
 Y36B4:{mid:['IT-C02','IT-O06'],quest:'B:cor36:nightlock'},
 Y38C3:{mid:['IT-C30A','IT-C03'],quest:'C:cor38:lantern'},
 Y36A6:{final:['IT-R70A','IT-R134A1','IT-R134A2'],flag:'cor133ASeedArchive'},
 Y36B6:{final:['IT-R70C','IT-R134B1','IT-R134B2'],flag:'cor133BShiftPact'},
 Y38C4:{final:['IT-R70B','IT-R134C1','IT-R134C2'],flag:'cor133CNorthPath'}
};
// Do not change the authored final choice's condition, difficulty or endings.
// Original static item is replaced by one random high-quality item after success.
for(const [evId,config] of Object.entries(COR134_REWARD_PATHS)){
 if(!EVENT_MAP[evId])throw Error('COR134 missing original quest scene '+evId);
 for(const id of (config.mid||config.final))if(!ITEM_MAP[id])throw Error('COR134 unknown prize '+id);
 if(config.final){
  const old=COR133_SIDE_PRIZES[evId],choice=EVENT_MAP[evId].choices.find(c=>c.text===old.text);
  if(!choice?.ok||choice.ok.item!==old.item)throw Error('COR134 cannot safely migrate finale '+evId);
  delete choice.ok.item;delete choice.cor133NoItem;
  choice.success=choice.success.replace(/왕도 기록관에게서 오래 쓰던 정교한 필사함을 받았다\.|항만 사람들이 비바람에도 기록을 지키라며 방수 여행망토를 건넸다\.|경비대는 눈길에서 쓰던 장궁을 여행길의 호신 장비로 내주었다\./g,
    '현장의 사람들이 보답으로 쓸 만한 물건 하나를 골라 건넸다.');
 }
}
// A run receives one middle reward and one optional successful final reward.
// Use the game's seeded RNG for real per-run random draws, not a fake UI display.
const cor134PreviousApplyChoice=applyChoice;
applyChoice=function(index){
 const eventId=state?.event,mode=state?.travel?.mode,config=COR134_REWARD_PATHS[eventId];
 const prev=state?.pending;const choices=config&&!prev&&!state?.combat?cor105Choices(EVENT_MAP[eventId]).filter(validChoice):null;
 const selected=choices?.[index];
 cor134PreviousApplyChoice(index);
 if(!state||!config||prev||!selected||!state.pending?.passed||state.status!=='active'||mode!=='thread')return;
 const pool=config.final?config.final:config.mid,flag='cor134Reward_'+eventId;
 if(state.flags[flag])return;
 if(config.final && selected.text!==COR133_SIDE_PRIZES[eventId].text)return;
 if(config.mid && state.travel?.activeThread!==config.quest)return;
 const chosen=pool[draw(pool.length)-1];
 state.inventory.push(newInstance(chosen));state.flags[flag]=chosen;
 const msg=ITEM_MAP[chosen].name+'을(를) 건네받았다.';
 logText(msg);state.pending.result+='\n\n'+msg;state.pending.changes=[...(state.pending.changes||[]),msg];
 if(commit())renderGame();
};
window.__COR134_QA__=()=>({version:VERSION,side:cor96SideState(),rewardPools:COR134_REWARD_PATHS,
  items:ITEMS.length,events:EVENTS.length,endings:Object.keys(ENDINGS).length,audit:audit()});

