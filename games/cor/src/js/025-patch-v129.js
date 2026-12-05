
/* COR v0.0.129 — narrative branch rewards + outdoor camp encounter.
   Story remains a largely linear choice graph: branch rewards and flags differ,
   while the authored next scene is preserved. No new shared canon or IF.
   Encounter changes HP only inside a resolved, narratively logged camp action.
   Archived scouting branch and unapproved stat >100 slope remain absent. */
const COR129_STORY_REWARDS = Object.freeze([
  {event:'A201',stat:'speech',item:'IT-C02',note:'마레나는 당신이 이야기를 차분히 들어 준 데 감사하며 약초 차를 건넸다.'},
  {event:'A201',stat:'knowledge',item:'IT-O03',note:'운송 기록을 짚어 준 대가로 현장에서 사용할 낡은 가죽 장부를 받았다.'},
  {event:'B001',stat:'knowledge',item:'IT-O03',note:'확인에 도움을 준 대가로 참고용 가죽 장부를 받았다.'},
  {event:'B001',stat:'speech',item:'IT-B02',note:'중재에 감사한 관계자가 작은 상단 작업복을 건넸다.'},
  {event:'C002',stat:'strength',item:'IT-C03',note:'수레를 끌어낸 수고에 피난민 가족이 비상용 붕대 묶음을 건넸다.'},
  {event:'C002',stat:'speech',item:'IT-C02',note:'휴식을 얻은 뒤 치료사 엘바가 감사의 뜻으로 약초 차를 나눴다.'}
]);
for(const rule of COR129_STORY_REWARDS){
 const event=EVENT_MAP[rule.event];
 const choice=event?.choices?.find(c=>c.stat===rule.stat && !c.auto && c.next === ({A201:'A202',B001:'B002',C002:'C003'}[rule.event]));
 if(!choice||!ITEM_MAP[rule.item])throw Error('COR129 missing story reward contract '+rule.event+'/'+rule.stat+'/'+rule.item);
 if(choice.ok?.item && choice.ok.item!==rule.item)throw Error('COR129 refuses to overwrite existing story item '+rule.event);
 choice.ok={...choice.ok,item:rule.item};
 choice.success=(choice.success||'')+'\n\n'+rule.note;
}
// Explicit bridge registry: this version does NOT reclassify the full catalogue
// of events merely based on historical type labels.
const COR129_NARRATIVE_BRIDGES=Object.freeze({
 A201:{kind:'main-story',route:'A',join:'A202'},
 B001:{kind:'main-story',route:'B',join:'B002'},
 C002:{kind:'main-story',route:'C',join:'C003'}
});
function cor129StoryContract(id){
 const spec=COR129_NARRATIVE_BRIDGES[id];if(!spec)return null;
 const event=EVENT_MAP[id];
 return {id,route:spec.route,kind:spec.kind,join:spec.join,
   options:event.choices.filter(c=>c.next===spec.join).map(c=>({text:c.text,stat:c.stat||null,auto:!!c.auto,
   rewardItem:c.ok?.item||null,rewardName:c.ok?.item?ITEM_MAP[c.ok.item]?.name:null,next:c.next}))};
}
const COR129_CAMP_TEXT=Object.freeze({
 '-1': ['차가운 밤','차가운 바람과 잠을 설친 밤 때문에 몸 상태가 나빠졌다.'],
 '0':  ['뒤척인 밤','특별한 변화는 없지만 밤을 보내고 다음 길을 맞았다.'],
 '1':  ['고요한 밤','바람이 잦아들자 상처가 조금 아물었다.'],
 '2':  ['깊은 휴식','모닥불 곁에서 충분히 자고 몸을 회복했다.']
});
function cor129CampEncounter(){
 if(!requireFresh()||!state||state.pending||state.combat||state.event!=='V100')return false;
 if(state.days>=COR39_PACING.lastTurn){cor39Finale();return false;}
 const area=cor16Where(),outside=['road','woods'].includes(area.id);
 if(!outside)return false;
 // Four equally likely outcomes (-1,0,+1,+2); bounded by actual HP limits.
 const roll=Math.floor(Math.random()*4)-1;
 const old=state.hp;
 state.hp=clamp(state.hp+roll,0,state.maxHp);
 state.days++;
 const t=cor16Travel();t.daysRoaming++;
 t.cor129Camps=(t.cor129Camps||0)+1;
 state.flags??={};state.flags.cor129LastCamp={place:area.name,roll,before:old,after:state.hp,day:state.days};
 const [title,detail]=COR129_CAMP_TEXT[String(roll)];
 logText('[야외 인카운터 · '+area.name+'] '+title+' — '+detail+' 체력 '+old+' → '+state.hp+' (원래 결과 '+(roll>0?'+':'')+roll+'HP, 비용 없음).');
 if(checkDeath())return true;
 if(state.days>=COR39_PACING.lastTurn){cor39Finale();return true;}
 if(!commit())return false;
 renderGame();return true;
}
const cor129PriorRest=cor16Rest;
cor16Rest=function(){
 const area=state?.event==='V100'?cor16Where():null;
 if(area&&['road','woods'].includes(area.id))return cor129CampEncounter();
 return cor129PriorRest();
};
// Camps are actual wilderness encounters, not a paid healing menu.
// Conservative pilot frequency: 1/8 of outdoor "explore" actions only.
const COR129_CAMP_CHANCE=1/8;
const cor129PriorWander=cor16Wander;
cor16Wander=function(type){
 const outside=state?.event==='V100'&&['road','woods'].includes(cor16Where().id);
 if(type==='explore'&&outside&&!state.pending&&!state.combat&&state.days<COR39_PACING.roamingCloses && Math.random()<COR129_CAMP_CHANCE){
   return cor129CampEncounter();
 }
 return cor129PriorWander(type);
};
const cor129PriorHub=cor16RenderHub;
cor16RenderHub=function(list){
 cor129PriorHub(list);
 if(!state||state.event!=='V100')return;
 const outside=['road','woods'].includes(cor16Where().id);
 for(const b of [...list.querySelectorAll('button.cor16-hub-choice')]){
  if(outside && b.textContent.includes('길가에서 추가로 야영한다'))b.remove();
 }
 const p=[...list.querySelectorAll('p.cor16-travel-note')].find(el=>el.textContent.includes('위의 숙박·야영'));
 if(p)p.textContent=outside?'야영은 야외 탐험 중 무작위로 만나는 무료 생활 인카운터입니다. 체력이 가득해도 발생하고, 체력이 감소할 수도 있습니다.':'여관은 정착지에서 이용하는 유료 완전 회복 서비스입니다. 야외 야영은 별도의 랜덤 인카운터입니다.';
 const last=state.flags?.cor129LastCamp;
 if(last&&last.day===state.days){
  const [title,detail]=COR129_CAMP_TEXT[String(last.roll)]||[];
  const outcome=document.createElement('div');outcome.className='muted-box cor129-camp-result';
  outcome.textContent='[야영 인카운터] '+title+' — '+detail+' 체력 '+last.before+' → '+last.after+' HP (비용 없음)';
  list.prepend(outcome);
 }
};
// Keep the preflight display faithful; no invented guaranteed camp healing.
if(typeof cor127Preparation==='function'){
 const cor129PriorPreparation=cor127Preparation;
 cor127Preparation=function(d){
  const p=cor129PriorPreparation(d);if(p&&!p.settled){p.restCost=0;p.restHeal='-1~+2 무작위';}return p;
 };
}
window.__COR129_QA__=()=>({version:VERSION,bridges:Object.keys(COR129_NARRATIVE_BRIDGES).map(cor129StoryContract),
 camp:state?.flags?.cor129LastCamp||null,campChance:COR129_CAMP_CHANCE,scouting:typeof window.cor124Scout==='function',
 events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length,audit:audit()});

