
/* COR v0.0.81 — Narrative recovery for the three ordinary main routes.
   The D4+D6 roll and its immediate cost remain real. Nothing forces a perfect ending.
   A failed final is now an informed choice to accept the partial result or collect
   testimony once, after several independent steps. Heroic endings are NOT altered. */
const COR81_META={
 A:{final:'E012',route:'A',site:'eastvillage',place:'황금 들판의 길목 마을',title:'운송 허가의 재심',person:'마레나',
 intro:'인장은 찍혔지만, 당신이 바라던 결론은 나오지 않았다. 마레나는 서류를 접어 품에 넣는다.\n\n“끝난 일이라고 해도 틀린 말은 아니겠죠. 하지만 운송인과 약방 주인에게 확인할 이야기가 조금 더 있어요.”\n\n그녀는 최선의 결과를 약속하지 않는다. 다만 마을에서 며칠 동안 다른 일도 보면서 증언을 정리해 오면, 보류된 부분을 한 번 더 심사해 볼 수 있다고 한다.',
 review:'길목 마을의 낡은 여관방에 마레나와 운송인 두 사람이 모인다. 최초 판정에서 확인하지 못한 운송료와 약품 인도 기록을 서로 대조한다.\n\n“새로운 증거는 운 좋게 생겨나지 않아요. 실제로 보았던 사람들끼리 기억을 맞춰야죠.” 마레나가 장부를 펼친다.',
 settle:'마레나가 최종 확인서를 내민다. 재조사의 결과가 충분했다면 지난번에 이루지 못한 목표를 다시 주장할 수 있다. 부족했다면 이미 얻어 낸 부분적 성과만 남는다.\n\n이 여정에서 무엇을 얻었든, 사람들은 자기 생업으로 돌아갈 것이다.',
 try1:'운송인들의 기록을 교차 검증한다',stat1:'knowledge',try2:'운송인과 약방 사람들의 증언을 중재한다',stat2:'speech'},
 B:{final:'B004',route:'B',site:'southvillage',place:'발트하펜 수로 마을',title:'수로 계약의 추가 심리',person:'도린',
 intro:'위원회는 결정적 근거가 부족하다고 판단했고, 모든 청구가 받아들여지지는 않았다. 도린은 회의장을 나서며 당신에게 물눈금이 새겨진 돌을 가리킨다.\n\n“서류가 틀린 건지, 저 돌이 틀린 건지 현장 사람들은 알고 있소. 며칠쯤 지나면 수로 마을에서 일을 마친 이들의 말을 다시 들을 수 있겠지.”\n\n이 사건을 부분적인 해결로 마무리할 수도 있다. 아니면 마을에서 평범한 일들을 하며 새로운 진술을 모아 재심을 신청할 수 있다.',
 review:'수로 마을에 모인 노동자들은 장부의 공백과 물길의 흔적을 하나씩 확인한다. 증언은 완벽하게 같지 않다. 다만 일부가 왜 다른지 설명할 단서를 얻었다.\n\n도린은 “확인되지 않은 걸 확인됐다고 적진 맙시다”라고 말한다.',
 settle:'추가 심리가 열렸다. 새 근거가 설득력을 얻었다면 당신이 처음 시도한 해결책을 다시 제안할 수 있다. 아니라면 이번에는 이미 확보한 사람들의 권리와 기록을 지키는 것이 현실적인 결론이다.',
 try1:'노동자의 근무 기록과 수위 기록을 대조한다',stat1:'knowledge',try2:'증언이 다른 사람들을 차례로 만나 중재한다',stat2:'speech'},
 C:{final:'C004',route:'C',site:'northvillage',place:'재의 변경백령 관문 마을',title:'북방 생존자의 두 번째 보고',person:'타스린',
 intro:'봉화는 꺼지지 않았으나 대피와 기록 확보는 계획대로 이루어지지 않았다. 타스린은 생존자들이 내린 이름표를 다시 세어 본다.\n\n“아직 돌아오지 않은 사람이 있습니다. 무작정 다시 뛰어들진 않겠어요. 관문 마을에서 피난길을 아는 이들의 이야기를 듣겠습니다.”\n\n현재의 불완전한 결과를 받아들이거나, 며칠 뒤 귀환자들과 보고서를 정리해 마지막으로 상황을 바로잡아 볼 수 있다.',
 review:'관문 마을로 돌아온 병사들과 피난민이 한자리에 모인다. 라르크가 수송 시간을 기록하고 엘바가 부상자 명부를 살핀다.\n\n“사람이 어디에 있었는지 정확히 알면, 한 번 더 위험을 줄일 수 있습니다.” 타스린은 침착하게 당신에게 말한다.',
 settle:'북방 수비대에 두 번째 보고가 올라간다. 충분한 근거가 모였으면 처음 선택한 임무를 다시 완수할 수 있다. 그렇지 않다면 생존자의 안전을 우선한 불완전한 결말도 가치 없는 것은 아니다.',
 try1:'피난민의 이동 동선을 재구성한다',stat1:'agility',try2:'생존자들과 함께 우선순위를 정한다',stat2:'will'}
};
for(const [route,meta] of Object.entries(COR81_META)){
 const k='P81'+route;
 const events=[
  {id:k+'1',title:meta.title+' · 남은 이야기',region:meta.place,type:'관계',text:meta.intro,choices:[
   {text:'이미 지켜 낸 부분을 받아들이고 여정을 마무리한다',auto:true,result:'완벽하지는 않았지만, 여기까지의 기록과 사람들의 삶을 지키기로 했다.'},
   {text:'며칠 동안 마을 일도 하며 증언을 더 모으기로 한다',auto:true,result:'급히 같은 판정을 반복하지 않는다. 사람들은 저마다 맡은 일을 마친 뒤 다시 만나기로 약속한다.',next:'V100'}
  ]},
  {id:k+'2',title:meta.title+' · 다시 모인 증언',region:meta.place,type:'조사',text:meta.review,choices:[
   {text:meta.try1,stat:meta.stat1,diff:2,success:'새로 확인한 기록이 공식 재검토에 쓰일 만큼 충분하다.',fail:'자료를 대조했지만 결정적 불일치를 증명하지 못했다. 현재의 부분적 성과는 지킬 수 있다.',next:k+'3'},
   {text:meta.try2,stat:meta.stat2,diff:2,success:'서로 달랐던 진술이 정리되면서 핵심 쟁점을 설명할 수 있게 됐다.',fail:'사람들의 말을 끝까지 들었지만 모두가 동의하는 결론에는 이르지 못했다.',next:k+'3'},
   {text:'새로운 증거를 주장하지 않고 확인된 사실만 정리한다',auto:true,result:'당신은 알지 못하는 사실을 꾸며내지 않았다. 함께한 사람들은 그 태도를 기억한다.',next:k+'3'}
  ]},
  {id:k+'3',title:meta.title+' · 마지막 결정',region:meta.place,type:'결말',text:meta.settle,choices:[
   {text:'추가로 확인된 증거를 제출해 처음의 목표를 다시 추진한다',condition:'cor81ReviewSuccess'+route,auto:true,result:'다시 정리한 증거와 협의가 받아들여졌다. 처음 이루지 못한 목표를 마침내 완수했다.'},
   {text:'확인된 사실과 부분적인 성과만 남긴다',auto:true,result:'더 이상 무리한 주장을 덧붙이지 않는다. 이곳에 남을 결과는 충분하지는 않아도 거짓은 아니다.'}
  ]}
 ];
 for(const e of events){if(EVENT_MAP[e.id])throw Error('COR81 duplicate event '+e.id);EVENTS.push(e);EVENT_MAP[e.id]=e;COR11_STORY_IDS.add(e.id);COR11_CLIMAX.add(e.id);}
}
function cor81Redirect(event,choice,passed){
 if(!state?.pending||!state.flags)return;
 const id=event.id,route=Object.keys(COR81_META).find(k=>COR81_META[k].final===id);
 if(route&&!passed&&choice.endFail&&!state.flags.cor81Recovery && state.days<=COR39_PACING.lastTurn-12){
  state.flags.cor81Recovery={route,partial:choice.endFail,goal:choice.endSuccess,phase:'offer',due:0,attempts:0,day:state.days};
  state.pending.end=null;state.pending.next='P81'+route+'1';
  state.pending.result+='\n\n이번 판정은 실패했다. 다만 관계자들이 완전히 일을 접지는 않았다. 부분적인 결과를 받아들일 수도, 몇 행보 뒤 자료를 다시 모을 수도 있다.';
  logText('[여정의 여지] 첫 결정은 실패했으며, 그 선택을 바꾸지 않고 추가 자료를 확인할 기회가 남았다.');
  return;
 }
 const r=state.flags.cor81Recovery;
 if(!r||!id.startsWith('P81'+r.route))return;
 const m='P81'+r.route;
 if(id===m+'1'){
  if(choice===event.choices[0]){r.phase='resolved';state.pending.end=r.partial;state.pending.next=null;}
  else {r.phase='waiting';r.due=state.days+3;state.pending.end=null;state.pending.next='V100';}
 }
 if(id===m+'2'){
  r.attempts++;r.recheckSuccess=passed&&!choice.auto;
  if(r.recheckSuccess)state.flags['cor81ReviewSuccess'+r.route]=true;
  r.phase='resolution';
 }
 if(id===m+'3'){
  r.phase='resolved';state.pending.end=(choice===event.choices[0]&&r.recheckSuccess)?r.goal:r.partial;
  state.pending.next=null;
 }
}
const cor81OldHub=cor16RenderHub;
cor16RenderHub=function(list){
 cor81OldHub(list);
 const r=state?.flags?.cor81Recovery;
 if(!r || r.phase!=='waiting'||state.event!=='V100'||state.pending ||state.combat)return;
 const m=COR81_META[r.route],place=COR62_NODES[m.site]?.name||m.place;
 const box=document.createElement('section');box.className='cor81-review-guide cor80-help';
 const h=document.createElement('strong');h.textContent='지난 선택의 후속 · '+m.title;box.appendChild(h);
 const p=document.createElement('p');p.textContent='첫 번째 결말 판정은 실패했습니다. 결과가 지워지지 않았으며, '+place+'에서 관계자들과 한 번 더 확인할 수 있습니다. 현재 '+(state.days<r.due?(r.due-state.days)+'행보 후 재심 가능':'재심을 신청할 수 있음')+' · 방문 장소: '+place+'.';box.appendChild(p);
 if(state.days>=r.due&&state.days<COR39_PACING.lastTurn&&cor60Ensure()===m.site){
  const b=document.createElement('button');b.type='button';b.className='choice cor16-hub-choice cor81-recheck';b.textContent='증언을 더 모아 재심을 신청한다 — '+m.title;
  b.onclick=()=>{if(!requireFresh()||state.pending||state.event!=='V100')return;const check=state.flags?.cor81Recovery;if(!check||check.phase!=='waiting'||state.days<check.due||cor60Ensure()!==m.site)return;check.phase='inReview';cor16GoEvent('P81'+r.route+'2','story');};
  box.appendChild(b);
 }
 list.prepend(box);
};
window.__COR81_QA__=()=>({events:EVENTS.length,recovery:state?.flags?.cor81Recovery||null,check:audit(),build:OFFICE_BUILD?'office':'full'});

/* COR v0.0.82 — Weapon attack scaling & second ordinary-story review.
   Game-local rules; the shared Edanhar canon is unchanged. */
const COR82_POWER_PER_POINT=Object.freeze({0:0.044,1:0.073,2:0.102});
function cor82WeaponStat(base){return base?.stat&&STATS.includes(base.stat)?base.stat:'strength';}
// The current gear model still chooses the grade, but never infers the fighting stat
// from a name fragment: a spear with strength data uses strength, not agility.
const cor82PreviousGearModel=cor23GearModel;
cor23GearModel=function(){
 const model=cor82PreviousGearModel();
 const weapon=cor23Equipped('weapon');
 model.stat=weapon?cor82WeaponStat(weapon.base):'strength';
 return model;
};
function cor82HitPower(statScore,grade,uniqueBonus=0){
 const factor=(COR82_POWER_PER_POINT[grade]??COR82_POWER_PER_POINT[1])+(uniqueBonus?0.010:0);
 return Math.max(1,Math.round(Math.max(0,statScore)*factor));
}
function cor82WeaponGrade(base){
 if(!base)return 0;
 const name=base.name||'',id=base.id||'';
 const magic=/마법봉|지팡이/.test(name);
 return magic?1:(id==='IT-G30B'||/(장검|철퇴|손도끼|사냥창|쇠뇌|강철|장궁)/.test(name))?2:1;
}
function cor82PreviewWeapon(base,inst){
 if(!base||base.kind!=='gear'||base.slot!=='weapon')return null;
 const stat=cor82WeaponStat(base);
 if(!state)return {stat,score:null,power:null};
 // Equip in the preview calculation only, without modifying the actual run.
 let extra=0;
 for(const [slot,uid] of Object.entries(state.equipped||{})){
  if(slot==='weapon')continue;
  const it=gearItem(uid);if(it)extra+=cor20EffectPoints(it,ITEM_MAP[it.id],stat);
 }
 if(inst)extra+=cor20EffectPoints(inst,base,stat);
 else extra+=(base.bonus||0)*5;
 const score=clamp((state.base[stat]||0)+clamp(extra,-8,12),0,100);
 return {stat,score,power:cor82HitPower(score,cor82WeaponGrade(base),base.unique?1:0)};
}
// Combat damage always derives from the CURRENT combat stat * weapon coefficient.
// Quality die, armor, special affixes and vulnerability still modify the actual hit.
cor23Attack=function(b,roll,gear,enemyArmor){
 if(!roll.success)return {damage:0,absorbed:0,element:0};
 if(b.behavior==='ethereal'&&!cor21SpiritWeapon())return {damage:0,absorbed:0,element:0,ethereal:true};
 let base=cor82HitPower(actualStat(gear.stat),gear.grade,gear.bonus);
 const strike=(gear.strike>0&&roll.d4>=3?1:0)-(gear.strike<0&&roll.d4<=2?1:0);
 base=Math.max(1,base+strike+(roll.d4===4?1:0));
 const element=gear.element.includes('fire')&&['frost','regen','tangle','ethereal'].includes(b.behavior)?1:0;
 const absorbed=Math.min(base,enemyArmor>0?1:0);
 return {damage:Math.max(0,base+element-absorbed),absorbed,element};
};
const cor82OldFormatItem=formatItem;
formatItem=function(inst){
 const body=cor82OldFormatItem(inst),base=ITEM_MAP[inst?.id];
 if(base?.slot!=='weapon')return body;
 const preview=cor82PreviewWeapon(base,inst);
 return body+' · 공격 능력치 '+LABEL[preview.stat]+(preview.power===null?'':' · 장착 시 기본 피해 '+preview.power);
};
const cor82OldDetails=itemDetailsData;
itemDetailsData=function(base,inst){
 const rows=cor82OldDetails(base,inst);
 if(base?.slot!=='weapon')return rows;
 const preview=cor82PreviewWeapon(base,inst);
 rows.splice(2,0,['전투 적용 능력치',LABEL[preview.stat]]);
 if(preview.power!==null){
  const equipped=cor23GearModel();
  const current=cor82HitPower(actualStat(equipped.stat),equipped.grade,equipped.bonus);
  rows.splice(3,0,['장착 시 기본 피해',String(preview.power)+(state?' (현재 '+current+')':'')]);
 }
 rows.push(['피해 안내','기본 피해는 명중할 때의 기준값입니다. 상대 방어, 주사위 눈, 속성 등에 따라 실제 피해가 달라집니다.']);
 return rows;
};
const cor82OldRenderGame=renderGame;
renderGame=function(){
 cor82OldRenderGame();
 if(!state||state.flags?.prologueViewed===false)return;
 const model=cor23GearModel(),el=$('hero-tech');
 if(el){const power=cor82HitPower(actualStat(model.stat),model.grade,model.bonus);
  el.textContent+=' · 무기 '+LABEL[model.stat]+' / 기본 피해 '+power;}
};
// After the first failed review the player can collect NEW evidence one final time.
// Each review is separate, at least 3 turns apart. A second review failure keeps
// the incomplete resolution. The ordinary route does not permit infinite retries.
for(const route of ['A','B','C']){
 EVENT_MAP['P81'+route+'3'].choices.splice(1,0,{
  text:'다른 목격자와 기록을 더 확인한 뒤 마지막으로 한 번만 다시 심리받는다',
  auto:true,result:'재심에서도 충분한 근거를 얻지 못했다. 이번에는 처음 만나지 못했던 사람과 다른 자료를 확인하기로 했다. 관계자들은 무리한 확신 대신 한 번의 마지막 심리만 허락했다.',
  cor82SecondReview:true,next:'V100'
 });
}
const cor82PreviousValidChoice=validChoice;
validChoice=function(c){
 if(c?.cor82SecondReview){
  const r=state?.flags?.cor81Recovery;
  if(!r||r.phase!=='resolution'||r.recheckSuccess||r.attempts!==1||state.days>COR39_PACING.lastTurn-7)return false;
 }
 return cor82PreviousValidChoice(c);
};
const cor82PreviousRedirect=cor81Redirect;
cor81Redirect=function(event,choice,passed){
 const r=state?.flags?.cor81Recovery;
 if(r&&event.id==='P81'+r.route+'3'&&choice?.cor82SecondReview){
  if(r.phase!=='resolution'||r.attempts!==1||r.recheckSuccess)return;
  r.phase='waiting';r.due=state.days+3;r.recheckSuccess=false;r.cor82LastChance=true;
  state.pending.end=null;state.pending.next='V100';
  logText('[추가 재심] 첫 재심 실패 후 3행보 뒤 마지막 자료 조사를 신청하기로 했다.');
  return;
 }
 // Near the normal life limit, allow one shortened but feasible evidence review
 // instead of silently converting a failed last roll into an immediate partial ending.
 const lateRoute=Object.keys(COR81_META).find(k=>COR81_META[k].final===event?.id);
 if(lateRoute&&!passed&&choice?.endFail&&!r&&state.days>COR39_PACING.lastTurn-12&&state.days<=COR39_PACING.lastTurn-2){
  state.flags.cor81Recovery={route:lateRoute,partial:choice.endFail,goal:choice.endSuccess,phase:'offer',due:0,attempts:0,day:state.days,cor82Late:true};
  state.pending.end=null;state.pending.next='P81'+lateRoute+'1';
  state.pending.result+='\n\n여정이 막바지지만, 가까운 곳에서 확인할 증언 한 번은 남아 있다. 지금까지 얻은 결과는 사라지지 않는다.';
  logText('[막바지 재심] 부분적 결과를 확정하기 전, 남은 시간에 가능한 확인을 한 번 더 제안받았다.');
  return;
 }
 cor82PreviousRedirect(event,choice,passed);
 const current=state?.flags?.cor81Recovery;
 if(current?.cor82Late&&event?.id==='P81'+current.route+'1'&&current.phase==='waiting'){
  current.due=Math.min(current.due,COR39_PACING.lastTurn-1);
 }
};
// v0.0.81 owns the travel-hub action; clarify the number of opportunities there.
const cor82PriorHub=cor16RenderHub;
cor16RenderHub=function(list){
 cor82PriorHub(list);
 if(state?.event!=='V100')return;
 const r=state?.flags?.cor81Recovery,box=list.querySelector('.cor81-review-guide');
 if(!r||!box)return;
 const p=box.querySelector('p');
 if(p&&r.cor82LastChance)p.textContent+=' 현재는 마지막 재심입니다. 이 조사마저 실패하면 처음의 부분 해결 결과를 받아들이게 됩니다.';
};
window.__COR82_QA__=()=>({version:VERSION,events:EVENTS.length,items:ITEMS.length,damageCoefficients:COR82_POWER_PER_POINT,review:state?.flags?.cor81Recovery||null,actualWeapon:state?cor23GearModel().stat:null,audit:audit()});


/* COR v0.0.83: weapon concept profiles & rarity-scaled damage.
   Local COR game design; no changes to shared Edanhar canon.
   The combined dual-stat factor (0.95) is always below the
   single-stat factor (1.05) for an equal-grade weapon. */
const COR83_WEAPON_PROFILES=Object.freeze({
 'IT-W01':['agility'],                 // 가벼운 단검: 손놀림
 'IT-W02':['strength'],                // 병사의 장검: 완력
 'IT-W03':['will','speech'],           // 상인의 지팡이: 끈기와 교섭/위압
 'IT-W04':['agility'],                 // 사냥꾼의 활: 기민한 조준
 'IT-W05':['strength'],                // 단단한 철퇴: 강한 타격
 'IT-W06':['strength','agility'],      // 여행자의 창: 힘과 간격 조절
 'IT-W07':['knowledge'],               // 수련생의 마법봉: 마법 지식
 'IT-W08':['speech','agility'],        // 관문의 서약검: 의례와 검술
 'IT-W09':['strength','agility'],      // 계곡의 손도끼: 힘과 손놀림
 'IT-W10':['agility','strength'],      // 짧은 사냥창: 빠른 찌르기와 완력
 'IT-W11':['strength'],                // 청동 곤봉: 단순 강타
 'IT-W12':['agility','knowledge'],     // 길잡이의 단궁: 거리/풍향 판단
 'IT-G30B':['agility'],                // 산행 사냥칼: 정교한 손놀림
 'IT-U49A':['strength','will'],        // 붉은 이삭의 호송장검: 의지로 지키는 검
 'IT-R70B':['agility','knowledge'],    // 흰고개 정찰대의 장궁: 감각과 지형 지식
 'IT-R70D':['will','knowledge'],       // 여명 신관의 백목 지팡이: 기도와 문헌
 'IT-U70C':['strength'],               // 성문을 지킨 아스렌의 장검: 단독 완력
 'IT-L70A':['strength','speech']       // 황금 맹약의 강철 사냥창: 힘과 맹약의 권위
});
const COR83_SINGLE_FACTOR=1.05;
const COR83_DUAL_MAIN_FACTOR=0.70;
const COR83_DUAL_SUB_FACTOR=0.25;
const COR83_RARITY_POWER=Object.freeze({
 '저급':0.90,'일반':1.00,'보통':1.00,'고급':1.22,'희귀':1.42,
 '유니크':1.75,'고유':1.75,'전설':2.10,'유물':2.60,'신화':3.15
});
function cor83Profile(base){
 if(!base)return {main:'strength',sub:null};
 const a=COR83_WEAPON_PROFILES[base.id]||[cor82WeaponStat(base)];
 return {main:a[0],sub:a[1]||null};
}
// Weapon TYPE grade is authored explicitly for three exceptions, rather than
// inferred from the Korean name: full-size spear, ceremonial sword, priest staff.
const cor83PreviousWeaponGrade=cor82WeaponGrade;
cor82WeaponGrade=function(base){
 if(base&&['IT-W06','IT-W08','IT-R70D'].includes(base.id))return 2;
 return cor83PreviousWeaponGrade(base);
};
function cor83Rarity(base){
 return COR83_RARITY_POWER[base?.rarity]||1;
}
function cor83ProjectedStat(stat,base,inst){
 if(!state)return null;
 let extra=0;
 for(const [slot,uid] of Object.entries(state.equipped||{})){
  if(slot==='weapon')continue;
  const it=gearItem(uid);if(it)extra+=cor20EffectPoints(it,ITEM_MAP[it.id],stat);
}
 if(inst)extra+=cor20EffectPoints(inst,base,stat);
 else if(base?.stat===stat)extra+=(base.bonus||0)*5;
 return clamp((state.base[stat]||0)+clamp(extra,-8,12),0,100);
}
function cor83Power(base,primary,secondary){
 const grade=base?cor82WeaponGrade(base):0;
 const coeff=COR82_POWER_PER_POINT[grade]??COR82_POWER_PER_POINT[1];
 const profile=cor83Profile(base);
 const weighted=profile.sub?
  primary*COR83_DUAL_MAIN_FACTOR+secondary*COR83_DUAL_SUB_FACTOR:
  primary*COR83_SINGLE_FACTOR;
 return Math.max(1,Math.round(Math.max(0,weighted)*coeff*cor83Rarity(base)));
}
function cor83CurrentPower(){
 const weapon=cor23Equipped('weapon');
 const base=weapon?.base||null;
 const profile=cor83Profile(base);
 return cor83Power(base,actualStat(profile.main),profile.sub?actualStat(profile.sub):0);
}
// Retain the v0.0.82 function name for existing UI and extensions,
// but calculate both contributing stats without equipping the previewed item.
cor82PreviewWeapon=function(base,inst){
 if(!base||base.kind!=='gear'||base.slot!=='weapon')return null;
 const profile=cor83Profile(base);
 if(!state)return {stat:profile.main,subStat:profile.sub,score:null,subScore:null,power:null};
 const score=cor83ProjectedStat(profile.main,base,inst);
 const subScore=profile.sub?cor83ProjectedStat(profile.sub,base,inst):null;
 return {stat:profile.main,subStat:profile.sub,score,subScore,
  power:cor83Power(base,score,subScore??0)};
};
// The existing success roll remains tied to the MAIN stat, while successful
// hit damage uses the TWO-stat profile. Combat playback and skip share this.
const cor83OldGearModel=cor23GearModel;
cor23GearModel=function(){
 const m=cor83OldGearModel();
 const profile=cor83Profile(cor23Equipped('weapon')?.base||null);
 m.stat=profile.main;m.subStat=profile.sub;
 return m;
};
cor23Attack=function(b,roll,gear,enemyArmor){
 if(!roll.success)return {damage:0,absorbed:0,element:0};
 if(b.behavior==='ethereal'&&!cor21SpiritWeapon())return {damage:0,absorbed:0,element:0,ethereal:true};
 let base=cor83CurrentPower();
 const strike=(gear.strike>0&&roll.d4>=3?1:0)-(gear.strike<0&&roll.d4<=2?1:0);
 base=Math.max(1,base+strike+(roll.d4===4?1:0));
 const element=gear.element.includes('fire')&&['frost','regen','tangle','ethereal'].includes(b.behavior)?1:0;
 const absorbed=Math.min(base,enemyArmor>0?1:0);
 return {damage:Math.max(0,base+element-absorbed),absorbed,element};
};
function cor83StatLabel(profile){
 return '주 '+LABEL[profile.main]+(profile.sub?' · 부 '+LABEL[profile.sub]:' (단일)');
}
formatItem=function(inst){
 const body=cor82OldFormatItem(inst),base=ITEM_MAP[inst?.id];
 if(base?.slot!=='weapon')return body;
 const profile=cor83Profile(base),preview=cor82PreviewWeapon(base,inst);
 return body+' · 공격 '+cor83StatLabel(profile)+(preview.power===null?'':' · 장착 시 기본 피해 '+preview.power);
};
itemDetailsData=function(base,inst){
 const rows=cor82OldDetails(base,inst);
 if(base?.slot!=='weapon')return rows;
 const profile=cor83Profile(base),preview=cor82PreviewWeapon(base,inst);
 rows.splice(2,0,['공격 적용 능력치',cor83StatLabel(profile)]);
 rows.splice(3,0,['공격 특성',profile.sub?'주 능력치 중심·부 능력치 보조. 적중은 주 능력치로 판정':'단일 능력치 집중. 혼합형보다 높은 합산 계수']);
 if(preview.power!==null)rows.splice(4,0,['장착 시 기본 피해',String(preview.power)+' (현재 '+cor83CurrentPower()+')']);
 rows.push(['피해 안내','기본 피해는 명중 시 기준값입니다. 상대 방어, 주사위, 속성으로 실제 피해가 달라집니다.']);
 return rows;
};
// Replace only v0.0.82's additive hero-stat label to avoid double entries.
renderGame=function(){
 cor82OldRenderGame();
 if(!state||state.flags?.prologueViewed===false)return;
 const model=cor23GearModel(),el=$('hero-tech');
 if(el)el.textContent+=' · 무기 '+cor83StatLabel({main:model.stat,sub:model.subStat})+' / 기본 피해 '+cor83CurrentPower();
};
// Elite creature toughness uses authored threat tier, NOT elapsed days.
// Keeping tiers 1-2 unchanged avoids escalating ordinary local wildlife.
const COR83_MONSTER_HP_SCALING=Object.freeze({3:1.20,4:1.60});
const COR83_MONSTER_HP_AUDIT=[];
for(const [id,monster] of Object.entries(COR11_ENEMIES)){
 const factor=COR83_MONSTER_HP_SCALING[monster?.tier];
 if(!factor||!Number.isFinite(monster.hp))continue;
 const oldHp=monster.hp;
 monster.hp=Math.ceil(oldHp*factor);
 const authored=COR18_BY_ID[id];
 if(authored)authored.hp=monster.hp;
 COR83_MONSTER_HP_AUDIT.push({id,tier:monster.tier,oldHp,newHp:monster.hp});
}
window.__COR83_QA__=()=>({version:VERSION,events:EVENTS.length,items:ITEMS.length,
 profileCount:Object.keys(COR83_WEAPON_PROFILES).length,monsterBuffs:COR83_MONSTER_HP_AUDIT.length,
 profiles:ITEMS.filter(i=>i.slot==='weapon').map(i=>({...cor83Profile(i),id:i.id,name:i.name,rarity:i.rarity,grade:cor82WeaponGrade(i)})),
 factors:{single:COR83_SINGLE_FACTOR,dualSum:COR83_DUAL_MAIN_FACTOR+COR83_DUAL_SUB_FACTOR,rarity:COR83_RARITY_POWER},
 audit:audit()});


/* COR v0.0.84 — Regional thread completion carries small, capped practical experience.
   Keeps ordinary daily encounters, unfinished stories and battle XP unchanged.
   Re-entry and old save completion flags prevent repeated rewards. */
const COR84_SIDE_XP_LIMIT=6;
const cor84PriorThreadResult=cor17ThreadResult;
cor17ThreadResult=function(next){
 const travel=state?.travel,key=travel?.activeThread,meta=(COR17_THREAD_DATA[state?.route]||[]).find(x=>x.key===key);
 const thread=travel?.threads?.[key],isCompleting=meta&&thread&&thread.status!=='done'&&Number(thread.visits||0)>=1&&(next==='@side'||next==='V100'||!meta.nodes.includes(next));
 if(isCompleting){
   state.flags??={};state.flags.cor84SideXp??={};
   const awarded=state.flags.cor84SideXp;
   if(!awarded[key]&&Object.keys(awarded).length<COR84_SIDE_XP_LIMIT){
     awarded[key]=true;
     cor52AddXp(1,meta.name+'의 이야기를 마무리한 경험','quest');
   }
 }
 return cor84PriorThreadResult(next);
};
window.__COR84_QA__=()=>({version:VERSION,limit:COR84_SIDE_XP_LIMIT,
  rewarded:state?.flags?.cor84SideXp||{},earned:state?.cor52?.totalXp||0,
  level:state?.level||0,events:EVENTS.length,items:ITEMS.length,
  enemies:Object.keys(COR11_ENEMIES).length,audit:audit()});


/* COR v0.0.85 — new lives begin with ordinary arms; exceptional gear is discovered in play.
   Encounter offers are pre-decided by run/day/location hash (no battle RNG consumed when not triggered).
   Fixed quest awards, item lore, canonical setting, store and permadeath remain unchanged. */
gear('IT-W85A','가문의 낡은 의장검','weapon',12,'speech',1,
 '문장판이 떨어진 평범한 의장검. 귀족 가문의 흔적이 있지만 유명 유물도 마법 무기도 아니다.','일반');
ITEM_MAP['IT-W85A']=ITEMS[ITEMS.length-1];
const COR85_EXTRA_ITEM='IT-W85A';
const COR85_MERCHANT_POOLS=Object.freeze({
 A:{good:['IT-R70A','IT-R70C','IT-R70B'],rare:['IT-W08','IT-R70D','IT-R69A'],unique:['IT-U70A']},
 B:{good:['IT-R70A','IT-R70C','IT-R70B'],rare:['IT-R70E','IT-R69B','IT-O05'],unique:['IT-U70D','IT-U70B']},
 C:{good:['IT-R70A','IT-R70B','IT-R70C'],rare:['IT-R70F','IT-R69C','IT-R05'],unique:['IT-U70C']}
});
const COR85_STRANGER_POOLS=Object.freeze({
 A:{rare:['IT-R70D','IT-R69A','IT-W08'],unique:['IT-U70A'],legend:['IT-L70A']},
 B:{rare:['IT-R70E','IT-R69B','IT-O05'],unique:['IT-U70B','IT-U70D'],legend:['IT-L70B']},
 C:{rare:['IT-R70F','IT-R69C','IT-R05'],unique:['IT-U70C'],legend:['IT-L70C']}
});
const COR85_EVENTS=[
 {id:'P85MERCHANT',title:'마차 밑의 작은 나무궤',region:'교역로의 임시 행상',type:'거래',
 text:'여행 행상인이 물에 젖지 않도록 천을 몇 번이나 접어 덮은 궤짝을 꺼냈다. “재고가 하나뿐이오. 값이 맞으면 팔겠지만, 어디에서 왔는지 전부 보증할 수는 없소.” 그는 물건의 제작 흔적과 알 수 없는 전승을 구분해 설명한다.',
 choices:[{text:'실물을 확인한 뒤 값을 치르고 구매한다',auto:true,result:'상인은 받은 금화를 세고 영수표 한 장을 건넸다. 물건의 이름과 실제 유래가 완전히 일치하는지는 아직 알 수 없다.',next:'@resume'},
 {text:'이야기만 듣고 다음 길로 떠난다',auto:true,result:'상인은 물건을 다시 천으로 감싼다. “당신과 인연이 없는 물건이었겠지요.” 바퀴가 천천히 움직였다.',next:'@resume'}]},
 {id:'P85STRANGER',title:'길 위에 서 있던 이름 없는 기인',region:'숲길의 낮은 돌담',type:'기이한 만남',
 text:'낡은 지도통을 든 노인이 길목에 멈춰 서 있었다. 그는 자신이 돌보던 사람들의 옛 이야기를 하면서도 물건의 주인이 누구였는지는 쉽게 단정하지 않았다. “믿지 않아도 좋소. 다만 저 아래에서 돌아오지 못한 이들의 길을 기억해 주시오.”',
 choices:[{text:'흩어진 기록과 표식을 차근차근 대조해 준다',stat:'knowledge',diff:3,success:'노인은 빛바랜 표식과 남은 기록을 비교하고, 당신에게 오래 보관했던 물건을 건넸다. “이건 당신이 판단한 대가가 아니라 함께 확인한 사실에 대한 감사요.”',fail:'노인은 답이 나지 않은 칸을 지우지 않았다. 그와 함께 길을 고쳐 표시한 것만으로도 누군가에게는 도움이 될 것이다.',next:'@resume'},
 {text:'길 잃은 사람들의 사정을 끝까지 듣고 돕는다',stat:'will',diff:3,success:'노인은 험한 길을 견디는 사람에게 필요하겠다며 물건 하나를 건넸다. 그 의미까지 믿으라고 강요하지는 않았다.',fail:'쉽게 결론 내릴 수 없었다. 노인은 미소 지으며 먼저 안전한 길로 돌아가라 말했다.',next:'@resume'},
 {text:'감사 인사만 남기고 조용히 떠난다',auto:true,result:'노인은 고개를 숙이고 돌담 너머로 걸어갔다. 숲길에는 사람의 발자국만 남았다.',next:'@resume'}]}
];
for(const e of COR85_EVENTS){if(EVENT_MAP[e.id])throw Error('COR85 duplicate '+e.id);EVENTS.push(e);EVENT_MAP[e.id]=e;}
function cor85Selection(kind,route,day,seed){
 const pool=(kind==='merchant'?COR85_MERCHANT_POOLS:COR85_STRANGER_POOLS)[route];if(!pool)return null;
 const rarityRoll=cor47Hash(seed+'|rarity')%1000;
 let tier;
 if(kind==='merchant')tier=day>=100&&rarityRoll<10?'unique':rarityRoll<280?'rare':'good';
 else tier=day>=100&&rarityRoll<5?'legend':day>=65&&rarityRoll<65?'unique':'rare';
 const choices=pool[tier].filter(id=>{
  const it=ITEM_MAP[id];return it&&it.kind==='gear'&&
   !state?.inventory?.some(x=>x.id===id)&&!state?.flags?.['cor85Found_'+id];
 });
 if(!choices.length)return null;
 const item=choices[cor47Hash(seed+'|pick')%choices.length];
 const price=tier==='good'?Math.max(18,ITEM_MAP[item].price||24):tier==='rare'?Math.max(400,ITEM_MAP[item].price||540):1150;
 return {kind,item,tier,price,route,at:day};
}
function cor85Potential(kind,route,place,day,runId,last=-100,received=0){
 if(day>=(COR39_PACING?.roamingCloses||180)||received>=3||day-last<20)return false;
 if(kind==='merchant'&&day>=25&&['road','village'].includes(place)){
   const threshold=place==='road'?28:8;
   return cor47Hash(runId+'|85|merchant|'+route+'|'+place+'|'+day)%1000<threshold;
 }
 return kind==='stranger'&&day>=38&&place==='woods'&&
     cor47Hash(runId+'|85|stranger|'+route+'|'+place+'|'+day)%1000<12;
}
const cor85PreviousWander=cor16Wander;
cor16Wander=function(type){
 if(state?.status==='active'&&state.event==='V100'&&!state.pending&&!state.combat&&state.route){
  const area=cor16Where().id,day=state.days,route=state.route;
  const count=state.flags?.cor85Encounters||0,last=state.flags?.cor85LastAt??-100;
  const kind=area==='woods'?'stranger':'merchant';
  if(cor85Potential(kind,route,area,day,state.runId,last,count)){
   const seed=state.runId+'|85|'+kind+'|'+route+'|'+area+'|'+day;
   const offer=cor85Selection(kind,route,day,seed);
   if(offer){
    state.cor85Offer=offer;state.flags??={};state.flags.cor85LastAt=day;
    state.flags.cor85Encounters=count+1;
    cor16GoEvent(kind==='merchant'?'P85MERCHANT':'P85STRANGER','free');return;
   }
  }
 }
 return cor85PreviousWander(type);
};
const cor85PreviousNarrative=eventNarrative;
eventNarrative=function(e){
 let story=cor85PreviousNarrative(e);
 if(e?.id==='P85MERCHANT'&&state?.cor85Offer?.kind==='merchant'){
  const a=state.cor85Offer;
  story+='\n\n행상이 내민 물건: '+ITEM_MAP[a.item].name+' ('+ITEM_MAP[a.item].rarity+') · 가격 '+a.price+' G. 현재 가진 돈 '+state.gold+' G. 돈이 부족해도 이야기를 듣고 그냥 떠날 수 있다.';
 }
 return story;
};
const cor85PreviousApplyChoice=applyChoice;
applyChoice=function(index){
 if(state&&!state.pending&&!state.combat&&(state.event==='P85MERCHANT'||state.event==='P85STRANGER')){
  const offer=state.cor85Offer;
  if(!offer||!ITEM_MAP[offer.item]||!cor85Selection){return notify('물건의 내역을 확인할 수 없습니다.');}
  const e=EVENT_MAP[state.event],cho=e.choices.filter(validChoice)[index];
  if(!cho)return;
  for(const c of e.choices){delete c.ok;delete c.no;}
  if(state.event==='P85MERCHANT'&&index===0){
   if(state.gold<offer.price)return notify('금화가 부족합니다. 다른 선택을 해주세요.');
   if(state.inventory.some(it=>it.id===offer.item)||state.flags?.['cor85Found_'+offer.item])return notify('이미 소유했거나 받은 기록이 있는 물건입니다.');
   cho.ok={gold:-offer.price,cor89Exact:true,item:offer.item,flags:{['cor85Found_'+offer.item]:true}};
   cho.result='행상인이 '+ITEM_MAP[offer.item].name+'을(를) 포장해 건넸다. 금화 '+offer.price+'G를 지불했다. 전승이 사실인지는 여전히 확인되지 않았다.';
  }
  if(state.event==='P85STRANGER'&&index<2){
   cho.ok={item:offer.item,flags:{['cor85Found_'+offer.item]:true}};
  }
 }
 return cor85PreviousApplyChoice(index);
};
window.__COR85_QA__=()=>({version:VERSION,birth:ORIGINS.map(o=>({origin:o.id,gear:o.items.map(id=>({id,rarity:ITEM_MAP[id]?.rarity}))})),events:EVENTS.length,items:ITEMS.length,
  offer:state?.cor85Offer||null,counter:state?.flags?.cor85Encounters||0,
  rarityWeights:{merchant:{good:72,rare:27,unique:1},stranger:{rare:93.5,unique:6,legend:0.5}},audit:audit()});


/* COR v0.0.86 — midgame gear access with modest rare finds.
  These are COR-local equipment rumours, not additions to shared Edanhar canon.
  Rare is a classification of scarcity/history, not a guaranteed damage multiplier.
  Existing saves, unique quests, all monster stats, and fixed outcome rules remain unchanged. */
const COR86_SOFT_RARES=[
 {id:'IT-R86A',name:'갈대빛 역풍 활',slot:'weapon',price:32,stat:'agility',bonus:1,rarity:'희귀',traits:{stat:'knowledge',points:1},desc:'물가에서 휘어졌다가 다시 펴진 활대. 바람을 거슬러 쏠 때 중심을 잡기 쉽지만 유명 장궁만큼 강하게 날아가지는 않는다.',lore:{title:'역풍에 남은 이름',text:'황금 들판 강가에서 여러 사냥꾼이 함께 고쳐 썼다는 활. 누군가 오래된 용사의 물건이라 주장하지만 목재에 남은 수선 자국은 세대가 다르다. 기민한 사냥꾼에게 유용한 독특한 물건이지 기적의 활은 아니다.',evidence:'COR 지역 창작 전승',status:'진품·소유자 미확정'}},
 {id:'IT-R86B',name:'젖은 종의 경비장검',slot:'weapon',price:35,stat:'strength',bonus:1,rarity:'희귀',traits:{stat:'will',points:1},desc:'발트하펜 수문 경비대 사이에 여러 번 주인이 바뀐 장검. 오래 버티는 데 좋은 균형이나 날이 묵직하지는 않다.',lore:{title:'종이 울리지 않던 밤',text:'수문이 잠겼던 폭우의 밤, 경비가 종 대신 칼집을 두드려 사람들을 깨웠다는 전승이 있다. 이 검이 그날의 실물이라는 증거는 없다. 수로 경비의 생활에서 나온 이야기로 남았다.',evidence:'COR 지역 창작 구전',status:'사건 및 소유자 미확정'}},
 {id:'IT-R86C',name:'성에 낀 꺼진 봉화봉',slot:'weapon',price:34,stat:'will',bonus:1,rarity:'희귀',traits:{resist:'frost'},desc:'북방 폐봉화터 근처에서 수리했다는 기도용 지팡이. 타격 위력은 평범한 고급 지팡이에 가깝지만 추위에 대한 저항이 있다.',lore:{title:'눈 속에 남은 불씨',text:'봉화지기가 지녔다는 얇은 나무봉이지만 본래 봉화대의 부품이었다는 설도 있다. 신성한 무기인지 확인되지 않으며, 북방의 겨울에 쓰기 편하도록 손잡이를 감쌌다.',evidence:'COR 북방 민간 전승',status:'마법·신성력 미확인'}}
];
for(const w of COR86_SOFT_RARES){if(ITEM_MAP[w.id])throw Error('COR86 duplicate '+w.id);const b={...w,kind:'gear',unique:false};ITEMS.push(b);ITEM_MAP[b.id]=b;}
gear('IT-R86D','여울길 정찰병의 은선 장궁','weapon',47,'agility',1,
 '습한 교역길에서 활줄의 장력을 일정하게 유지하도록 만든 숙련 사냥꾼의 장궁. 특별한 마법보다 제작 기술이 뛰어나다.','희귀');
ITEM_MAP['IT-R86D']=ITEMS[ITEMS.length-1];
ITEM_MAP['IT-R86D'].traits={stat:'knowledge',points:1};
ITEM_MAP['IT-R86D'].lore={title:'은빛 실의 소문',text:'동쪽 강가에서 물길을 인도하던 정찰병들이 만든 개선형 장궁이라는 설이 있다. 제작자의 개인 공방을 알 수 없고 왕국 군의 공식 제식품이라는 증거도 없다. 실용성은 활 제작법에서 나온다.',evidence:'COR 지역 창작 장비',status:'공식 군제·제작자 미확정'};
const cor86OldProfile=cor83Profile;
cor83Profile=function(base){if(base?.id==='IT-R86A')return {main:'agility',sub:'knowledge'};if(base?.id==='IT-R86B')return {main:'strength',sub:'will'};if(base?.id==='IT-R86C')return {main:'will',sub:'knowledge'};return cor86OldProfile(base);};
const COR86_MODEST_DAMAGE=1.24; // near 고급 1.22, rather than normal 희귀 1.42
const cor86PrevGrade=cor82WeaponGrade;
cor82WeaponGrade=function(base){if(base&&['IT-R86A','IT-R86B'].includes(base.id))return 2;return cor86PrevGrade(base);};
const cor86OldRarityPower=cor83Rarity;
cor83Rarity=function(base){return COR86_SOFT_RARES.some(w=>w.id===base?.id)?COR86_MODEST_DAMAGE:cor86OldRarityPower(base);};
for(const route of ['A','B','C']){
 const w='IT-R86'+route;
 COR85_MERCHANT_POOLS[route].rare.push(w);
 if(route==='A')COR85_MERCHANT_POOLS[route].rare.push('IT-R86D');
 COR85_STRANGER_POOLS[route].rare.push(w);
 if(route==='A')COR85_STRANGER_POOLS[route].rare.push('IT-R86D');
}
const cor86PrevPotential=cor85Potential;
cor85Potential=function(kind,route,place,day,runId,last=-100,received=0){
 if(day<70)return cor86PrevPotential(kind,route,place,day,runId,last,received);
 if(day>=(COR39_PACING?.roamingCloses||170)||received>=3||day-last<20)return false;
 const rate=kind==='merchant'?(place==='road'?(day>=110?85:60):place==='village'?(day>=110?38:24):0):place==='woods'?(day>=110?20:16):0;
 if(!rate)return false;
 return cor47Hash(runId+'|85|'+kind+'|'+route+'|'+place+'|'+day)%1000<rate;
};
const cor86PrevSelection=cor85Selection;
cor85Selection=function(kind,route,day,seed){
 if(day<70)return cor86PrevSelection(kind,route,day,seed);
 const p=(kind==='merchant'?COR85_MERCHANT_POOLS:COR85_STRANGER_POOLS)[route];if(!p)return null;
 const roll=cor47Hash(seed+'|rarity')%1000;
 const tier=kind==='merchant'?(day>=120&&roll<10?'unique':roll<560?'rare':'good'):(day>=110&&roll<5?'legend':roll<65?'unique':'rare');
 const items=(p[tier]||[]).filter(id=>ITEM_MAP[id]?.kind==='gear'&&!state?.inventory?.some(x=>x.id===id)&&!state?.flags?.['cor85Found_'+id]);
 if(!items.length)return null;
 const item=items[cor47Hash(seed+'|pick')%items.length];
 // The ordinary trader's high-rarity surcharge is reduced after experience grows,
 // not waived: scarce items still require currency, and equipment isn't handed out in a shop.
 const price=tier==='good'?Math.max(18,ITEM_MAP[item].price||24):tier==='rare'?Math.max(28,Math.min(46,ITEM_MAP[item].price||36)):115;
 return {kind,item,tier,price,route,at:day};
};
const COR86_ROUTE_STORIES={
 A:{region:'동부 작은 수선 마을',person:'이사르',title:'길을 잇는 손길',good:'IT-R86D',modest:'IT-R86A',stat:'agility',pre:'마을의 활 제작자 이사르는 젖은 활줄과 길 잃은 짐꾼들이 그린 지도를 나란히 말리고 있다. “마법이 아니라 길을 제대로 읽는 손이 필요하지요. 동쪽 여울을 함께 확인해 줄 수 있겠소?”',mid:'당신이 남긴 지형 메모를 본 이사르는 작업대 위에 활 두 자루를 올려놓는다. 한 자루는 오래 보관해 온 우수한 장궁이고, 다른 하나는 역풍을 견디도록 수선한 기이한 물건이다.'},
 B:{region:'남쪽 수로의 수선소',person:'렌지',title:'물높이를 기억하는 사람',good:'IT-R70E',modest:'IT-R86B',stat:'knowledge',pre:'수로 기술자 렌지가 오래된 여관 물높이 기록과 잠긴 수문의 쇳소리를 비교한다. “잘못 적힌 수치를 고치려면 직접 한 번 둘러봐야겠지요. 내 일을 조금만 도와주겠소?”',mid:'렌지는 함께 확인한 수위를 서류에 옮기고 창고의 물건을 꺼낸다. “이쪽은 기록용 주해서, 저쪽은 수문 경비들이 오래 써 온 검이오. 글자만으로 값어치를 매기지는 않겠소.”'},
 C:{region:'북방 관문 수선 초소',person:'타멜',title:'차가운 손잡이의 내력',good:'IT-R70F',modest:'IT-R86C',stat:'will',pre:'북방 수선공 타멜이 눈에 젖은 물품을 말린다. “경비병이 추위를 버티지 못하면 누가 사람을 데려옵니까? 먼 초소를 다니며 어떤 보급이 먼저 필요한지 함께 살펴 주세요.”',mid:'타멜은 돌아온 보급표를 펴고 북방의 물건 둘을 보여 준다. “하나는 오래된 순찰 장식이고, 하나는 손잡이를 새로 감은 낡은 지팡이요. 이름보다 쓸모를 먼저 봐 주시오.”'}
};
const COR86_EVENTS=[];
for(const [route,s] of Object.entries(COR86_ROUTE_STORIES)){
 COR86_EVENTS.push({id:'P86'+route+'1',title:s.title+' — 첫 부탁',region:s.region,type:'지역 일',text:s.pre+'\n\n필요한 물건을 가져오라는 부탁은 아니다. 주변 길과 주민의 사정을 살피면 된다.',choices:[
  {text:'현장을 찾아 함께 기록한다',stat:s.stat,diff:2,success:s.person+'은(는) 당신이 확인한 부분에 표시를 남겼다. 다음 교대 이후 돌아오라고 말했다.',fail:'길 일부를 확인하지 못했지만 '+s.person+'은(는) 찾을 수 있었던 정보부터 기록했다. 며칠 뒤 다시 이야기를 나누기로 했다.',ok:{flags:{['cor86Prep'+route]:true}},no:{flags:{['cor86Prep'+route]:false}},next:'@resume'},
  {text:'안전한 구간의 작은 일부터 돕는다',auto:true,result:'당신은 위험한 곳까지 억지로 가지 않고 수선에 쓸 물품을 나르며 시간을 보냈다. '+s.person+'이(가) 다음 교대에 다시 들르라고 일러 주었다.',ok:{flags:{['cor86Prep'+route]:false}},next:'@resume'}
 ]});
 COR86_EVENTS.push({id:'P86'+route+'2',title:s.title+' — 돌려받은 약속',region:s.region,type:'지역 일',text:s.mid+'\n\n당신이 앞서 도운 일을 마무리하면 보수를 받을 수 있다. 오래된 물건의 이야기까지 진품이라는 보장은 없다.',choices:[
  {text:'추가 작업을 맡아 좋은 물건을 보수로 받는다',stat:s.stat,diff:3,success:'수선공이 당신이 완수한 작업을 확인하고 '+ITEM_MAP[s.good].name+'을(를) 건넸다. 물건은 당신 손에 맞도록 다시 정리돼 있었다.',fail:'마지막 손질은 계획대로 되지 않았다. 그래도 '+s.person+'은(는) 당신이 도운 시간을 인정하고 '+ITEM_MAP[s.modest].name+'을(를) 내놓았다.',ok:{item:s.good,flags:{['cor86Done'+route]:true}},no:{item:s.modest,flags:{['cor86Done'+route]:true}},next:'@resume'},
  {text:'화려한 물건보다 손에 익는 수선품을 받는다',auto:true,result:s.person+'은(는) '+ITEM_MAP[s.modest].name+'을(를) 건넸다. “희귀하다고 반드시 좋은 무기인 건 아니오. 그래도 이 물건을 만든 사람들의 수고는 남아 있지요.”',ok:{item:s.modest,flags:{['cor86Done'+route]:true}},next:'@resume'}
 ]});
}
for(const e of COR86_EVENTS){if(EVENT_MAP[e.id])throw Error('COR86 duplicate '+e.id);EVENTS.push(e);EVENT_MAP[e.id]=e;}
const cor86OldApply=applyChoice;
applyChoice=function(index){
 if(state?.event&&/^P86[ABC]1$/.test(state.event)&&!state.pending){
  state.flags??={};const r=state.event[3];state.flags['cor86Started'+r]=state.days;
 }
 const ev=EVENT_MAP[state?.event],choice=ev?.choices?.filter(validChoice)[index];
 if(ev&&/^P86[ABC]2$/.test(ev.id)&&choice){
  const previousOk=choice.ok,previousNo=choice.no;
  const adapt=(e)=>{if(!e?.item||!state.inventory.some(i=>i.id===e.item))return e;
    const {item,...rest}=e;return {...rest,gold:(rest.gold||0)+18};};
  choice.ok=adapt(previousOk);choice.no=adapt(previousNo);
  try{return cor86OldApply(index);}finally{choice.ok=previousOk;choice.no=previousNo;}
 }
 return cor86OldApply(index);
};
function cor86WorkshopStatus(){
 if(!state||state.status!=='active'||state.event!=='V100'||state.pending||state.combat||!state.route||cor16Where()?.id!=='village')return null;
 const r=state.route,day=state.days,start=state.flags?.['cor86Started'+r];
 if(day<70||day>=COR39_PACING.sideIntakeCloses||state.flags?.['cor86Done'+r])return null;
 // One two-scene commission in a lifetime; requires no hidden item and never blocks A/B/C.
 if(start==null)return {id:'P86'+r+'1',ready:true,desc:'중반 이후 수선공의 작은 의뢰 · 추가 재료 제출 없음'};
 return {id:'P86'+r+'2',ready:day>=start+3,desc:day>=start+3?'며칠 전 도왔던 수선소로 돌아가 보수를 받는다':'다른 일을 하며 '+Math.max(0,start+3-day)+'행보를 보내면 다시 만날 수 있다'};
}
const cor86OldHub=cor16RenderHub;
cor16RenderHub=function(list){cor86OldHub(list);const q=cor86WorkshopStatus();if(!q)return;
 const b=document.createElement('button');b.className='choice cor16-hub-choice cor86-commission';b.disabled=!q.ready;
 b.innerHTML='<b>'+escapeHTML(q.id.endsWith('1')?'마을 수선공을 돕는다':'약속한 수선공을 다시 찾아간다')+'</b><span>'+escapeHTML(q.desc)+'</span>';
 b.onclick=()=>cor16GoEvent(q.id,'free');list.appendChild(b);
};
window.__COR86_QA__=()=>({version:VERSION,events:EVENTS.length,items:ITEMS.length,
 modest:COR86_SOFT_RARES.map(b=>({id:b.id,rarity:ITEM_MAP[b.id]?.rarity,power:cor83Rarity(ITEM_MAP[b.id]),profile:cor83Profile(ITEM_MAP[b.id])})),
 commission:cor86WorkshopStatus(),sellerRates:{roadAt80:60,roadAt120:85,villageAt80:24,villageAt120:38},
 encounterCap:3,cooldown:20,audit:audit()});


/* COR v0.0.87 — mandatory-in-main mid-journey compensation.
   Routes A/B/C grant a usable rare object only after the player has taken the
   main plot to its middle crossroads. No random success, hidden item puzzle,
   or royal/historical canon asserted. Current endings and save keys preserved. */
const COR87_REWARDS={
 A:{trigger:'E010',altTrigger:'A207',items:[
  {id:'IT-R87A1',name:'우회로 길잡이의 뿔장식 장검',stat:'strength',sub:'will',price:45,desc:'비 내린 옛 국도에서 짐과 사람을 함께 끌어낸 길잡이의 견고한 장검.',text:'옛 역참에서 호송을 맡던 길잡이들이 서로 고쳐 썼다는 검. 특정 영웅의 검이었다는 말은 입증되지 않았다.'},
  {id:'IT-R87A2',name:'비에 젖지 않은 잉크의 활',stat:'agility',sub:'knowledge',price:44,desc:'약품 운반 짐꾼이 길 표시를 남기며 사용하던 정찰용 활.',text:'강을 건넌 짐꾼들이 남긴 실용적인 물건. 활에 새긴 작고 불규칙한 표식은 이동 경로를 가리킨다.'}],
 title:'먼지를 턴 운송 장부',intro:'마레나가 길목 작은 장부를 펼쳤다. 당신이 함께 움직여 준 덕분에 늦어진 약품 상자의 인계 기록을 맞출 수 있었다. 그는 정식 품삯을 모두 마련하지 못했지만, 이전 호송대가 정당한 보수로 남긴 무기 둘을 보여 준다. “이 물건을 남기고 떠난 이들의 이름은 적혀 있어요. 어디서 전해졌는지는 과장된 이야기가 많지만요.”',
 c:['남은 길에서 호송대를 지키는 장검을 품삯으로 받는다','지름길과 우회로의 표시를 더 확인하고 정찰용 활을 받는다'],
 line:['상자 주인의 납품 확인을 한 번 더 돕고 장검을 받았다. 그 물건은 누군가의 목숨을 구한 전리품이 아니라 당신이 한 일의 보수였다.','젖은 지도를 다시 펼쳐 길을 고쳐 적고 활을 받았다. 약은 예정된 곳으로 갔고, 다음 행상인은 새로운 지도를 보게 되었다.']},
 B:{trigger:'B003',altTrigger:'B205',items:[
  {id:'IT-R87B1',name:'하류 계측공의 수문봉',stat:'knowledge',sub:'will',price:47,desc:'수위 측정과 간단한 주문 기록에 쓰였다고 전해지는 단단한 지팡이.',text:'발트하펜 수로 기술자들의 기록과 함께 전해진 보조 도구. 특정 마도사나 신비한 제작법과 직접 연결하는 증거는 없다.'},
  {id:'IT-R87B2',name:'남쪽 물길의 교대검',stat:'agility',sub:'speech',price:44,desc:'잠긴 수문을 드나들던 교대 인부들이 쓰던 가볍고 좁은 검.',text:'야간 경비와 계약 중재를 돕던 이들의 사용 흔적. 귀족의 가보라거나 신성한 검이라는 소문은 확인되지 않았다.'}],
 title:'수위표를 다시 쓴 대가',intro:'도린은 하류 수위표의 빈칸을 당신 앞에 놓았다. “문서가 맞는지 모르겠으면 사람들에게 묻고 다시 재면 됩니다. 오늘 함께 확인한 수치는 확실하군요.” 함께 한 현장 확인의 보수로, 오래전 기술자들에게 돌아가지 못한 보관품 가운데 사용 가능한 두 물건을 내놓는다. 물건의 임자는 정당한 기록에 따라 정리되었다.',
 c:['남은 수위 기록을 정돈하고 측정용 수문봉을 받는다','다리의 통행 순서를 협의하고 교대검을 받는다'],
 line:['도린과 작업자들의 기록을 대조하고 수문봉을 받았다. 이제 다음 다리를 조사할 도구가 생겼다.','수문이 열리는 시각을 사람들에게 설명하고 교대검을 받았다. 값비싼 보물보다 교대 시간을 지킨 약속이 남았다.']},
 C:{trigger:'C003',altTrigger:'C205',items:[
  {id:'IT-R87C1',name:'피난 길목의 은못 창',stat:'strength',sub:'agility',price:46,desc:'눈길 수레를 밀어 주던 호송인이 남겼다는 은빛 못 장식의 튼튼한 창.',text:'재의 변경백령 병참 기록에 유사한 제작 방식이 남아 있다. 이름 없는 생존자들의 무기로 보는 편이 자연스럽다.'},
  {id:'IT-R87C2',name:'겨울 장부의 호송지팡이',stat:'will',sub:'knowledge',price:46,desc:'보급 목록에 잘못 적힌 인명을 확인하며 쓰던 지팡이.',text:'실종자를 기다리는 가족이 남긴 기록과 함께 보관되었다. 특별한 신성력은 확인되지 않았으며 북방의 일상과 연결된 도구다.'}],
 title:'이름이 적힌 물품 보관함',intro:'타스린은 실종자 물품 보관함을 열기 전에 기록을 소리 내어 읽었다. “돌아오지 못한 사람의 물건을 함부로 나눠 가질 수는 없지요.” 가족에게 전달할 물품을 정리하고, 보급관이 이미 출처를 확인한 공용 물건 둘 중 하나를 길을 돕는 당신에게 건넬 수 있도록 허가를 받았다.',
 c:['대피 길을 함께 점검하고 경비용 창을 맡는다','남은 이름표를 대조하고 기록용 지팡이를 받는다'],
 line:['피난 수레의 뒤를 살핀 뒤 창을 받았다. 타스린은 누구의 유품도 동의 없이 건네지 않았다고 다시 확인했다.','행방을 모르는 사람의 이름을 다시 적고 지팡이를 받았다. 아직 찾지 못한 사람은 여전히 찾아야 한다.']}
};
const COR87_ITEM_IDS=[];
for(const [route,info] of Object.entries(COR87_REWARDS)){
 info.items.forEach((obj,i)=>{
  if(ITEM_MAP[obj.id])throw Error('duplicate COR87 item '+obj.id);
  const it={id:obj.id,name:obj.name,slot:'weapon',kind:'gear',stat:obj.stat,bonus:1,
    price:obj.price,rarity:'희귀',unique:false,
    desc:obj.desc,lore:{title:'길에서 남은 도구',text:obj.text,evidence:'COR 전용 지역 전승',status:'역사적 특정 소유자 미확정'}};
  ITEMS.push(it);ITEM_MAP[it.id]=it;COR87_ITEM_IDS.push(it.id);
 });
 const ev={id:'P87'+route,title:info.title,region:route==='A'?'황금 들판으로 가는 길목':route==='B'?'남쪽 수로 조사길':'재의 변경백령 피난길',type:'본편의 작은 보수',
  text:info.intro+'\n\n앞서 맡은 일을 확인한 대가다. 값비싼 물건을 따로 준비하거나 주사위를 성공시킬 필요 없이 둘 중 하나를 선택할 수 있다.',
  choices:info.items.map((it,i)=>({text:info.c[i],auto:true,result:info.line[i]+'\n\n[보수] '+it.name+'을(를) 받았다.',
    ok:{item:it.id,flags:{['cor87MainReward'+route]:true,cor87MainRewardReceived:true,cor87MainRewardItem:it.id}},
    next:info.trigger}))};
 if(EVENT_MAP[ev.id])throw Error('duplicate COR87 scene');EVENTS.push(ev);EVENT_MAP[ev.id]=ev;
}
const cor87PreviousProfile=cor83Profile;
cor83Profile=function(base){for(const spec of Object.values(COR87_REWARDS))for(const it of spec.items)if(it.id===base?.id)return {main:it.stat,sub:it.sub};return cor87PreviousProfile(base);};
const cor87PreviousGrade=cor82WeaponGrade;
cor82WeaponGrade=function(base){return COR87_ITEM_IDS.includes(base?.id)?2:cor87PreviousGrade(base);};
// Intervene precisely when a real main-story choice would enter the middle
// segment. Continuing P87 restores the original next event and all old gates.
const cor87PreviousNextEvent=nextEvent;
nextEvent=function(){
 const p=state?.pending;
 if(p&&state?.status==='active'&&state.route&&!state.flags?.cor87MainRewardReceived&&state.travel?.mode!=='free'&&state.travel?.mode!=='thread'){
  const spec=COR87_REWARDS[state.route];
  if(spec&&[spec.trigger,spec.altTrigger].includes(p.next)&&!state.flags['cor87MainReward'+state.route]){
   p.next='P87'+state.route;
   state.flags['cor87RewardOffered'+state.route]=true;
  }
 }
 return cor87PreviousNextEvent();
};
window.__COR87_QA__=()=>({version:VERSION,events:EVENTS.length,items:ITEMS.length,itemsAdded:COR87_ITEM_IDS,
 story:state?.event,received:state?.flags?.cor87MainRewardReceived,saveKey:KEYS.active,limits:{...COR39_PACING},audit:audit()});


/* COR v0.0.88 — specific, non-defective mid-journey reward provenance.
   The six established reward IDs, routes and grant effects are deliberately stable
   for saved lives; all are standard-quality rare weapons, never the modest COR86 set.
   These are COR-local records, NOT additions to shared Edanhar canon. */
const COR88_REWARD_REFINEMENT={
 A:{title:'봉인된 약상자의 정산',intro:'마레나는 약상자에 남은 붉은 밀랍 봉인과 영수증의 숫자를 하나씩 맞춰 보았다. “당신이 이 짐을 여기까지 함께 지켜 준 덕분에, 약을 기다리는 이들에게 무엇이 도착했는지 설명할 수 있게 됐어요.”\n\n그가 꺼낸 것은 호송 조합의 정산 장부에 품삯으로 등록되어 있던 두 가지 실용적인 무기였다. 수송에 참여한 길잡이와 정찰병에게 맡겼던 물건으로, 제작자와 주인은 장부로 확인할 수 있다. 마레나는 그중 하나를 정당한 보수로 고르라고 했다.',
 items:[
  {name:'붉은 봉인 호송대의 우회로 장검',desc:'약상자 호송대가 막힌 길을 우회할 때 앞장을 선 길잡이의 장검. 버티는 힘을 돕도록 무게중심을 조절했다.',lore:'약품 배송 장부에 수령인과 호송인 이름이 남아 있는 검. 특정 영웅의 유품이 아니라 길잡이들이 여러 차례 손잡이를 고쳐 쓴 무기로 확인된다.',trait:{stat:'will',points:1}},
  {name:'빗속 약상자를 지킨 청깃 정찰궁',desc:'약품을 실은 마차보다 먼저 길과 하천 표식을 확인하던 정찰병의 활. 길눈과 거리 판단에 도움이 된다.',lore:'상자에 남은 청색 깃 매듭과 정찰궁의 표식이 같은 호송 장부에서 확인된다. 비범한 마법의 활이라는 주장은 증거가 없다.',trait:{stat:'knowledge',points:1}}
 ],choices:['약상자를 지켰던 길잡이의 장검을 보수로 받는다','다음 운송로를 먼저 살폈던 정찰궁을 보수로 받는다'],lines:['운송 장부의 호송인 이름에 서명하고 장검을 받았다. 뒤늦게라도 약상자와 사람을 함께 지킨 품삯이었다.','새 정찰 표식을 마레나에게 전한 뒤 활을 받았다. 다음 호송대는 이전보다 정확한 길을 건너게 될 것이다.']},
 B:{title:'수문 측량 뒤의 공동 정산',intro:'도린은 오늘 새로 측정한 수위와 과거 통행료 장부의 숫자를 노동자와 함께 확인했다. “이 수치 덕분에 누구 몫의 임금이 밀렸는지 따질 수 있겠군요. 수문을 다시 잠그는 일은 없을 겁니다.”\n\n기술조와 야간 경비가 함께 관리하는 공용장비는 임의로 처분할 수 없었다. 도린은 정식 정산 절차를 거쳐 폐역 작업반의 예비 무기 두 점을 보수로 지급해도 된다는 허가를 받아 왔다. 측량 작업과 통행 순서 조정 중 어느 일에 더 힘을 보탰는지에 따라 하나를 고를 수 있다.',
 items:[
  {name:'하류 열두 수위표의 청동 눈금봉',desc:'발트하펜 하류 수문 작업반이 실제 수위표를 재측정하던 견고한 눈금봉. 지식 판정을 돕는 작은 표시가 있다.',lore:'수문 작업반의 공용장비 번호와 정산 기록이 남아 있다. 아르케니아 마도사가 만들었다는 소문은 기록상 확인되지 않는다.',trait:{stat:'knowledge',points:1}},
  {name:'남쪽 수문의 교대경비 협정검',desc:'수문 개방 시각을 놓고 다투던 경비·노동자 사이에 교대 순서를 지키던 실전용 검.',lore:'교대 협의서 뒷장에 이 검을 보관했던 작업반의 이름이 기록되어 있다. 특정 귀족의 명검이었다는 증거는 없다.',trait:{stat:'speech',points:1}}
 ],choices:['수위를 재던 청동 눈금봉을 정산 보수로 받는다','교대 시각을 지키던 경비용 협정검을 정산 보수로 받는다'],lines:['도린이 눈금 한 칸을 직접 확인한 뒤 수문봉을 건넸다. 함께 측정한 수치는 장부에 남았다.','노동자 대표와 경비가 확인 서명을 마친 뒤 협정검을 받았다. 물길의 문은 약속한 시각에 열렸다.']},
 C:{title:'피난 명부와 공동 보급품',intro:'타스린은 눈 속에서 되찾은 이름표들을 가족에게 전달할 명부와 아직 주인을 찾지 못한 보관함으로 나눴다. “돌아오지 않은 사람의 물건은 함부로 나누지 않겠습니다. 하지만 이건 피난대를 보호하려고 따로 모아 둔 공용 보급품입니다.”\n\n명부를 확인한 보급관과 피난대 대표가 동의해, 경비용 장창과 기록관용 지팡이 가운데 하나를 피난길을 돕는 사람에게 맡기기로 했다. 둘 다 겨울길에서 실제로 사용하도록 수리한 장비다.',
 items:[
  {name:'재의 관문 피난대의 은못 수호창',desc:'재의 변경백령 피난 수레 후미를 지키던 장창. 험한 눈길에서 방향을 바꿀 수 있도록 균형을 맞췄다.',lore:'피난대 공동 보급 기록에 은못을 박은 수호창의 수리 내역이 남아 있다. 실종자의 개인 유품이 아니라 피난대 소유임이 확인된다.',trait:{stat:'agility',points:1}},
  {name:'돌아오지 않은 이름의 백목 기록봉',desc:'눈보라 속에서 실종자의 이름과 부상자의 위치를 다시 적던 기록관의 흰목 지팡이.',lore:'북방 보급관 명부에 기록된 공용 물품. 봉화의 기적이나 성직자의 유물이라는 소문은 있지만 확인된 사실은 아니다.',trait:{resist:'frost'}}
 ],choices:['피난대 후미를 지킨 은못 수호창을 맡는다','실종자 명부를 끝까지 확인하고 기록봉을 맡는다'],lines:['피난대 대표 앞에서 공동 장비 인수 기록을 남기고 수호창을 받았다. 아직 찾지 못한 사람의 물건은 보관함에 남았다.','이름표를 명부와 대조하고 기록봉을 받았다. 타스린은 다음 눈보라에도 사람의 이름을 빼먹지 않겠다고 말했다.']}
};
for(const [route,info] of Object.entries(COR88_REWARD_REFINEMENT)){
 const src=COR87_REWARDS[route],ev=EVENT_MAP['P87'+route];
 if(!src||!ev||src.items.length!==2||ev.choices.length!==2)throw Error('COR88 reward linkage '+route);
 src.title=info.title;src.intro=info.intro;src.c=info.choices;src.line=info.lines;
 ev.title=info.title;
 ev.text=info.intro+'\n\n약속한 일의 대가로 지급하는 공용 보수다. 둘 중 하나를 고르면 주사위 판정이나 별도 금화 지불 없이 받을 수 있다.';
 info.items.forEach((spec,i)=>{
  const item=src.items[i],base=ITEM_MAP[item.id],choice=ev.choices[i];
  if(!base||base.rarity!=='희귀'||COR86_SOFT_RARES.some(x=>x.id===item.id))throw Error('COR88 nonstandard reward '+item.id);
  item.name=base.name=spec.name;item.desc=base.desc=spec.desc;item.text=spec.lore;
  base.traits=spec.trait;
  base.lore={title:info.title,text:spec.lore,evidence:'COR 노선별 인수·보수 기록',status:'해당 장비 소유 경위는 지역 기록에 근거한 COR 창작'};
  choice.text=info.choices[i]+' (주: '+({strength:'힘',agility:'민첩',knowledge:'지식',speech:'화술',will:'의지'})[item.stat]+' / 부: '+({strength:'힘',agility:'민첩',knowledge:'지식',speech:'화술',will:'의지'})[item.sub]+')';choice.result=info.lines[i]+'\n\n[보수] '+spec.name+'을(를) 받았다.';
  if(cor82WeaponGrade(base)!==2||Math.abs(cor83Rarity(base)-1.42)>1e-8)throw Error('COR88 incomplete rare power '+item.id);
 });
}
window.__COR88_QA__=()=>({version:VERSION,rewards:Object.fromEntries(Object.entries(COR87_REWARDS).map(([k,x])=>[k,x.items.map(i=>({id:i.id,name:ITEM_MAP[i.id].name,rarity:ITEM_MAP[i.id].rarity,grade:cor82WeaponGrade(ITEM_MAP[i.id]),coefficient:cor83Rarity(ITEM_MAP[i.id]),trait:ITEM_MAP[i.id].traits}))])),audit:audit()});


/* COR v0.0.89 — tenfold denomination, finite travel pack, merchant-accepted keepsakes.
   This is COR-specific content; it does not add people or history to Edanhar canon. */
const COR89_FACTOR=10, COR89_CAPACITY=20;
for(const o of ORIGINS)o.gold*=COR89_FACTOR;
for(const item of ITEMS)if(Number.isFinite(item.price))item.price*=COR89_FACTOR;
for(const r of COR30_RECIPES)r.gold*=COR89_FACTOR;
for(const c of COR18_CREATURES)if(c.loot)c.loot*=COR89_FACTOR;
for(const c of Object.values(COR11_ENEMIES))if(c.loot)c.loot*=COR89_FACTOR;
for(const ev of EVENTS)for(const ch of ev.choices||[]){if(ch.minGold)ch.minGold*=COR89_FACTOR;if(ch.cor54MinGold)ch.cor54MinGold*=COR89_FACTOR;}
// Most story rewards pass through eff(), while shops and battle drops operate on scaled catalog prices.
const cor89OriginalEff=eff;
eff=function(e){if(!e)return cor89OriginalEff(e);return cor89OriginalEff(typeof e.gold==='number'&&!e.cor89Exact?{...e,gold:e.gold*COR89_FACTOR}:e);};
const cor89OriginalCreate=createState;
createState=function(name,origin){const s=cor89OriginalCreate(name,origin);s.flags??={};s.flags.cor89Denomination=true;s.cor89Reserve=[];s.cor89BagLimit=COR89_CAPACITY;return s;};
// Migrate only active pre-89 lives once. Previous gear, gold and accomplishments are preserved.
const cor89OriginalRestore=initStateFromStore;
initStateFromStore=function(){cor89OriginalRestore();if(!state)return;
 state.flags??={};
 if(!state.flags.cor89Denomination){state.gold=Math.max(0,Math.round((state.gold||0)*COR89_FACTOR));state.flags.cor89Denomination=true;state.cor89BagLimit=Math.max(COR89_CAPACITY,cor89Used());state.cor89Reserve??=[];state.revision++;if(!safeWrite(KEYS.active,state)){state=null;return;}}
 state.cor89Reserve??=[];state.cor89BagLimit??=COR89_CAPACITY;
};
function cor89Counted(x){const b=ITEM_MAP[x?.id];return b&&b.kind!=='quest'&&!Object.values(state.equipped||{}).includes(x.uid);}
function cor89Used(){return state?.inventory?.filter(cor89Counted).length||0;}
function cor89Room(){return Math.max(0,(state?.cor89BagLimit||COR89_CAPACITY)-cor89Used());}
function cor89SaleValue(b){if(!b||!Number.isFinite(b.price)||b.price<=0||b.kind==='quest'||b.kind==='rename'||b.unique)return 0;
 if(b.kind==='valuable')return Math.max(1,Math.ceil(b.price*(b.sentimental?0.1:0.75)));
 if(b.kind==='material')return b.price;
 if(b.kind==='consumable')return Math.max(1,Math.ceil(b.price*.35));
 if(b.kind==='gear')return cor32GearResale(b);
 return 0;
}
const COR89_VALUABLES=[
 {id:'IT-V89A',name:'강가의 금빛 로켓',kind:'valuable',slot:'',price:160,rarity:'일반',desc:'작은 초상화가 빠진 금빛 로켓 목걸이. 겉면에는 오래 지워진 연월과 두 글자의 일부만 보인다. 장착할 수 없고 상점에 팔 수 있다.',lore:{title:'물가에 남은 빈 자리',text:'안쪽 덮개에는 작은 초상화를 떼어낸 듯한 흔적이 남아 있다. 버린 것인지 잃어버린 것인지 알 수 없지만, 덮개를 오래 닫아 두었던 손길만은 느껴진다.',evidence:'COR 지역 우연한 발견',status:'주인 및 사건의 진상 미정'}},
 {id:'IT-V89B',name:'푸른 유리돌이 박힌 은제 장식',kind:'valuable',slot:'',price:210,rarity:'일반',desc:'도적이 훔친 짐꾸러미에서 나온 장식. 귀한 보석으로 보였지만 감정 결과 대부분은 푸른 유리다. 매각용.',lore:{title:'수레 밑의 주머니',text:'도적의 짐에 있던 물건. 주인이 누구인지는 밝혀지지 않았고 왕실의 보물이나 귀족의 유물이라는 소문은 확인되지 않는다.',evidence:'COR 도적 사건 창작',status:'소유자 미상'}},
 {id:'IT-V89C',name:'낡은 매듭의 조각 펜던트',kind:'valuable',slot:'',price:80,rarity:'일반',sentimental:true,desc:'한쪽에 작은 이름이 새겨진 나무 장신구. 간직할 만하지만 팔면 10G밖에 받지 못한다.',lore:{title:'짧은 이름 하나',text:'끊어진 끈을 누군가 여러 번 이어 맨 흔적이 있다. 주인을 찾아 주어야 한다는 단서는 없지만, 함부로 가치를 결정하기 어려운 물건이다.',evidence:'COR 생활물품 창작',status:'개인의 소장품'}},
];
for(const item of COR89_VALUABLES){if(ITEM_MAP[item.id])throw Error('COR89 duplicate item '+item.id);ITEMS.push(item);ITEM_MAP[item.id]=item;}
// This exceptionally well-funded bandit is physically weak. Only the authored encounter spawns it.
COR11_ENEMIES.rich_bandit={name:'약탈품이 가득한 허약한 도적',hp:2,damage:1,loot:0};
COR18_BY_ID.rich_bandit={id:'rich_bandit',event:'M89RICH',name:'약탈품이 가득한 허약한 도적',tier:1,behavior:'quick',hp:2,damage:1,loot:0,dropId:'IT-V89B',weight:0,gate:'scripted'};
COR19_DROP_MAP.rich_bandit='IT-V89B';
COR11_MONSTER_IDS.push('M89RICH');
const COR89_EVENTS=[
 {id:'M89RICH',title:'약탈품으로 가득한 도적의 봇짐',region:'교역로의 으슥한 모퉁이',type:'전투',enemyType:'rich_bandit',text:'그는 여러 짐을 등에 맨 탓에 빠르게 달리지 못한다. 짐 속에는 낯선 사람들의 물품표와 작은 은장식이 보인다. 싸우면 다칠 수 있고, 물러날 수도 있다.',choices:[]},
 {id:'P89RIVER',title:'강가에 걸린 작은 로켓',region:'하천을 따라 난 길',type:'우연한 발견',text:'모래 위로 반짝임 하나가 드러나 있었다. 작은 금빛 로켓 안은 텅 비었고, 덮개 끝에는 작은 초상화를 오래 끼워 두었던 흔적이 남았다. 얕은 풀 사이에는 끈이 끊어진 작은 나무 펜던트도 걸려 있다. 떠내려온 물건인지, 누군가 일부러 놓고 간 것인지 알 수 없다.\n\n사람이 남기고 간 물건에도 때로는 쉽게 값으로 매길 수 없는 시간이 묻어 있다.',choices:[
  {text:'물에 다시 쓸려가지 않도록 주워 보관한다',auto:true,ok:{item:'IT-V89A',flags:{cor89RiverFound:true}},result:'초상화가 빠진 로켓을 천으로 감싸 넣었다. 장터에서 팔 수 있지만, 잊힌 이름을 생각하며 그냥 간직해도 좋다.',next:'@resume'},
  {text:'금빛 로켓은 남겨 두고 나무 펜던트만 소장한다',auto:true,ok:{item:'IT-V89C',flags:{cor89RiverLeft:true}},result:'금빛 로켓은 잘 보이는 돌 위에 두고, 낡은 나무 펜던트만 가져왔다. 시장에서는 큰돈이 되지 않지만 이름의 흔적이 남아 있다.',next:'@resume'},
  {text:'강가의 눈에 띄는 마른 돌 위에 올려 둔다',auto:true,ok:{flags:{cor89RiverLeft:true}},result:'지나가는 누군가가 찾을지도 모른다. 당신은 물가를 떠났다.',next:'@resume'}]},
 {id:'P89BANDIT',title:'짐이 무거운 길목의 도적',region:'사람들의 왕래가 많은 길',type:'도적 사건',text:'얼굴에 멍이 든 길목 도적 하나가 작은 주머니를 황급히 숨긴다. 낯선 상단의 물품표가 주머니 밖으로 삐져나와 있다. 힘은 세 보이지 않지만, 수레와 사람을 잇달아 털었다는 소문이 떠돌았다.\n\n도적은 다급히 돈을 내밀며 놓아 달라고 말한다. 이 물건이 누구의 것인지는 확인되지 않았다.',choices:[
  {text:'물건을 더 털기 전에 맞서 싸운다',auto:true,result:'도적이 보따리를 떨어뜨리고 무기를 움켜쥔다. 싸움은 이미 시작되었지만, 상대의 전리품이 본래 누구의 것인지는 아직 알 수 없다.',ok:{flags:{cor89BanditTaken:true}},next:'M89RICH'},
  {text:'물품표만 확보해 가까운 경비대에 신고한다',stat:'speech',diff:2,success:'경비가 물품표를 확인하고 신고 포상금을 지급했다. 피해자를 찾아 물건을 돌려주는 일은 그들의 몫이다.',fail:'경비대는 일단 접수만 했다. 도적은 틈을 타 숲으로 사라졌다.',ok:{gold:12,rep:{guard:1}},next:'@resume'},
  {text:'위험을 피하고 다른 행인에게 도적을 경고한다',auto:true,result:'도적이 손에 쥔 물건보다 행인의 안전이 중요했다. 가까이 오던 상단이 길을 돌렸다.',next:'@resume'}]},
 {id:'P89LEVY',title:'허가 없는 통행세',region:'작은 장터의 끝',type:'지역 분쟁',text:'세금 징수원이라고 주장하는 사내가 낡은 종이를 흔들며 행인에게 통행료를 걷고 있었다. 인장은 보이지 않고, 뒤에서 기다리던 농부는 두 번째 돈을 내야 하느냐고 묻는다.\n\n돈을 빼앗아 되갚아 주겠다는 생각은 유혹적이지만, 그 방식으로 얻은 물건은 여전히 남의 것이고 이 지역 경비의 의심을 피하기 어렵다.',choices:[
  {text:'징수 허가와 증서를 확인해 장터 대표에게 알린다',stat:'knowledge',diff:2,success:'정당한 허가가 없음을 밝혀냈다. 장터 대표가 대신 걷은 돈을 돌려주고 작은 사례금을 건넸다.',fail:'서류가 모호해 당장 결론을 내릴 수 없었다. 대표는 다음 날 다시 점검하겠다고 했다.',ok:{gold:9,rep:{guard:1}},next:'@resume'},
  {text:'징수원의 돈주머니를 힘으로 빼앗는다',stat:'strength',diff:2,success:'주머니는 차지했지만, 겁먹은 주변 사람들은 당신이 정당한 증거를 갖고 있는지는 알 수 없었다. 경비가 당신을 찾기 시작했다.',fail:'다툼은 크게 번졌고, 경비가 당신을 위험한 사람으로 적었다.',ok:{gold:26,rep:{guard:-2},flags:{cor89Wanted:true,cor89WantedAt:1}},no:{hp:-1,rep:{guard:-2},flags:{cor89Wanted:true,cor89WantedAt:1}},next:'@resume'},
  {text:'농부와 함께 장터 대표를 찾아가 중재를 요청한다',auto:true,result:'돈주머니의 주인이 누군지보다 앞으로 이 길에서 누가 세금을 걷을 수 있는지가 먼저 논의되었다.',next:'@resume'}]},
 {id:'P89GUARDS',title:'장터 순찰의 수배 기록',region:'순찰대가 지나는 길목',type:'경비와의 마찰',text:'경비병은 길을 막았지만 곧장 무기를 뽑지는 않았다. “장터에서 돈을 빼앗아 간 사람이 당신이라는 말이 있소. 무슨 일이 있었는지 확인하겠소.”\n\n그날 무슨 동기로 나섰든, 사람들 앞에서 돈주머니를 빼앗은 사실이 남아 있다.',choices:[
  {text:'사정을 설명하고 빼앗은 돈 일부를 배상한다',cor54MinGold:180,auto:true,ok:{gold:-18,flags:{cor89Wanted:false}},result:'경비는 일부 배상을 접수했다. 의심은 완전히 사라지지 않았지만 더 큰 충돌은 피했다.',next:'@resume'},
  {text:'목격자의 진술과 장터 기록으로 정황을 설명한다',stat:'speech',diff:3,success:'경비가 기록을 대조한 뒤 추가 추격을 중단했다.',fail:'설명이 통하지 않았다. 순찰 기록에 이름이 계속 남았다.',ok:{flags:{cor89Wanted:false},rep:{guard:1}},no:{rep:{guard:-1}},next:'@resume'},
  {text:'순찰을 피해 돌아선다',stat:'agility',diff:2,success:'골목으로 빠져나왔지만 장터의 소문은 아직 가라앉지 않았다.',fail:'급히 돌아서다 짐을 떨어뜨려 상처를 입었다.',no:{hp:-1},next:'@resume'}]}
];
for(const e of COR89_EVENTS){if(EVENT_MAP[e.id])throw Error('COR89 duplicate event '+e.id);EVENTS.push(e);EVENT_MAP[e.id]=e;}
// Chance is checked on a true roam action. Guard risk is localized to an explicitly criminal choice.
const cor89OldWander=cor16Wander;
cor16Wander=function(type){if(state?.status==='active'&&state.event==='V100'&&!state.pending&&!state.combat&&state.route&&state.days<COR39_PACING.roamingCloses){
 const place=cor16Where().id,d=state.days,f=state.flags||{},s=state.runId+'|89|'+state.route+'|'+place+'|'+d+'|'+type;
 const roll=cor47Hash(s)%1000;
 if(f.cor89Wanted&&['road','village','capital'].includes(place)&&d-(f.cor89LastGuard||0)>=5&&roll<220){f.cor89LastGuard=d;cor16GoEvent('P89GUARDS','free');return;}
 if(type==='explore'&&['road','woods'].includes(place)&&d>=15&&!f.cor89RiverFound&&!f.cor89RiverLeft&&roll<14){cor16GoEvent('P89RIVER','free');return;}
 if(type==='explore'&&['road','woods'].includes(place)&&d>=28&&!f.cor89BanditTaken&&roll>=14&&roll<39){cor16GoEvent('P89BANDIT','free');return;}
 if(type==='town'&&['capital','village'].includes(place)&&d>=24&&!f.cor89LevySeen&&roll<15){f.cor89LevySeen=true;cor16GoEvent('P89LEVY','free');return;}
 }return cor89OldWander(type);};
// A consciously chosen fight starts immediately after the outcome is read, not via a new main-quest clue.
const cor89OldNextEvent=nextEvent;
nextEvent=function(){if(state?.status==='active'&&state.event==='P89BANDIT'&&state.pending?.next==='M89RICH'){
 if(!requireFresh())return;
 state.pending=null;state.event='M89RICH';state.days++;
 if(!state.eventsSeen.includes('M89RICH'))state.eventsSeen.push('M89RICH');
 const tr=cor16Travel();tr.mode='free';tr.activeEvent='M89RICH';
 state.combat=cor18CombatInit('M89RICH');
 if(!state.combat)throw Error('COR89 rich bandit battle missing');
 logText('— '+EVENT_MAP.M89RICH.title+' —');
 if(!commit())return;renderGame();return;
 }return cor89OldNextEvent();};
// A full bag cannot be bypassed by buying supplies. Quest records and equipped gear occupy different storage.
const cor89OldBuy=buy;
buy=function(id){if(state&&cor89Room()===0&&ITEM_MAP[id]?.kind!=='quest')return notify('가방이 가득 찼습니다. 물건을 팔거나 기존 물품을 사용해 주세요.');return cor89OldBuy(id);};
const cor89OldPurchase=cor47Purchase;
cor47Purchase=function(id){if(state&&cor89Room()===0&&ITEM_MAP[id]?.kind!=='quest')return notify('가방이 가득 찼습니다.');return cor89OldPurchase(id);};
// Guaranteed story rewards are preserved in an inaccessible claim queue if the pack is full.
const cor89OldCommit=commit;
commit=function(){if(state?.status==='active'){
 state.cor89Reserve??=[];state.cor89BagLimit??=COR89_CAPACITY;
 let excess=cor89Used()-(state.cor89BagLimit||COR89_CAPACITY);
 while(excess-->0){let ix=state.inventory.length-1;
  while(ix>=0&&!cor89Counted(state.inventory[ix]))ix--;
  if(ix<0)break;
  const item=state.inventory.splice(ix,1)[0];state.cor89Reserve.push(item);
  state.log??=[];state.log.push('[가방 가득 참] '+(ITEM_MAP[item.id]?.name||item.id)+'은 인수 대기함에 보관했습니다. 자리를 비운 뒤 가방에서 회수하세요.');
 }
 }return cor89OldCommit();};
function cor89Claim(uid){if(!requireFresh()||state.pending||cor89Room()<1)return notify('가방에 빈칸이 필요합니다.');const i=state.cor89Reserve?.findIndex(x=>x.uid===uid)??-1;if(i<0)return;
 const ins=state.cor89Reserve.splice(i,1)[0];state.inventory.push(ins);if(!commit())return;renderSide();}
const cor89OldRenderSide=renderSide;
renderSide=function(){cor89OldRenderSide();if(!state||sideTab!=='inventory')return;
 const el=$('side-detail'),info=document.createElement('section');info.className='muted-box';
 info.innerHTML='<b>가방 '+cor89Used()+' / '+(state.cor89BagLimit||COR89_CAPACITY)+'</b><p class="tiny">착용 장비와 사건 문서는 별도 보관됩니다. 아이템 한 개마다 한 칸을 사용합니다.</p>';
 for(const row of el.querySelectorAll('.item-row')){
  const btn=[...row.querySelectorAll('button')].find(b=>b.textContent==='장착');
  if(!btn)continue;const uid=[...state.inventory].find(inst=>ITEM_MAP[inst.id]?.kind==='valuable'&&row.textContent.includes(ITEM_MAP[inst.id].name))?.uid;
  if(uid){btn.textContent='정보';btn.onclick=()=>{const x=state.inventory.find(i=>i.uid===uid);if(x)openItemDetailsById(x.id,x.uid);};}
 }
 const reserved=state.cor89Reserve||[];
 if(reserved.length){const txt=document.createElement('p');txt.className='small';txt.textContent='가방이 가득 찼을 때 들어온 물품 '+reserved.length+'개가 인수 대기 중입니다. 보관 중인 물품은 사용할 수 없습니다.';info.appendChild(txt);
  for(const inst of reserved){const b=document.createElement('button');b.textContent='인수: '+(ITEM_MAP[inst.id]?.name||inst.id);b.disabled=!cor89Room()||!!state.pending;b.onclick=()=>cor89Claim(inst.uid);info.appendChild(b);}
 }
 el.prepend(info);
};
function cor89Sell(uid){if(!requireFresh()||state.pending||!state||!['V100','E003'].includes(state.event))return false;
 if(state.event==='V100'&&!cor47CanTrade())return notify('이 지역에서는 지금 물품을 매입하는 상인을 만날 수 없습니다.'),false;
 const inst=state.inventory.find(x=>x.uid===uid),base=inst&&ITEM_MAP[inst.id],amount=cor89SaleValue(base);
 if(!amount||Object.values(state.equipped||{}).includes(uid))return notify('이 물건은 판매할 수 없습니다.'),false;
 state.inventory=state.inventory.filter(x=>x.uid!==uid);state.gold+=amount;
 logText('[물품 매각] '+base.name+' · '+amount+'G');if(!commit())return false;
 if(state.event==='E003')renderShop();else renderGame();return true;
}
const cor89OldSellMaterial=cor19SellMaterial;
const cor89OldSellGear=cor32SellGear;
cor19SellMaterial=function(uid){return cor89Sell(uid);};
cor32SellGear=function(uid){return cor89Sell(uid);};
cor47Sell=function(uid){return cor89Sell(uid);};
function cor89RenderSales(){if(!state)return;
 let holder=state.event==='E003'?$('shop-list'):(state.event==='V100'?document.querySelector('.cor47-market'):null);
 if(!holder)return;
 document.querySelectorAll('.cor89-resale').forEach(n=>n.remove());
 const items=state.inventory.filter(x=>!Object.values(state.equipped||{}).includes(x.uid)&&cor89SaleValue(ITEM_MAP[x.id])>0);
 const p=document.createElement('section');p.className='muted-box cor89-resale';
 p.innerHTML='<details><summary>잡화·소모품·판매용 장신구 매각 ('+items.length+'개)</summary><p class="small">장비·재료 매각도 가능합니다. 사건 물품, 착용 장비, 고유 장비는 판매하지 않습니다. 사연이 담긴 소장품은 낮은 값을 받을 수 있습니다.</p>'+items.map(inst=>'<div class="item-row"><span>'+escapeHTML(itemLabel(inst))+' · '+cor89SaleValue(ITEM_MAP[inst.id])+'G</span><button data-cor89-sale="'+inst.uid+'">판매</button></div>').join('')+'</details>';
 holder.after(p);p.querySelectorAll('[data-cor89-sale]').forEach(b=>b.onclick=()=>cor89Sell(b.dataset.cor89Sale));
}
const cor89OldRenderShop=renderShop;
renderShop=function(){cor89OldRenderShop();if(state?.event==='E003')cor89RenderSales();};
const cor89OldStore=cor47RenderStore;
cor47RenderStore=function(list){cor89OldStore(list);cor89RenderSales();};
const cor89OldDetails=itemDetailsData;
itemDetailsData=function(base,inst){const rows=cor89OldDetails(base,inst);if(base?.kind==='valuable')rows.unshift(['사용 분류','판매용 또는 소장용 · 장착 효과 없음']);if(base?.lore?.text)rows.push(['전해지는 사연',base.lore.text]);return rows;};
// The shop button was bound during base startup, before renderShop was extended. Rebind it.
$('btn-shop').onclick=renderShop;
window.__COR89_QA__=()=>({version:VERSION,gold:state?.gold,used:state?cor89Used():null,room:state?cor89Room():null,reserve:state?.cor89Reserve?.length||0,scale:COR89_FACTOR,events:EVENTS.length,items:ITEMS.length,prices:COR89_VALUABLES.map(x=>[x.id,cor89SaleValue(x)]),audit:audit()});


/* COR v0.0.91 — Restore standard equipment resale to 40% of catalog price; the original cor32GearResale() implements this rounding and exclusions. */
/* COR v0.0.90 — manual discard from the real inventory. Does not sell or consume an item. */
function cor90CanDiscard(uid){
 if(!state||state.status!=='active'||state.pending||state.combat)return false;
 const ins=state.inventory.find(x=>x.uid===uid);
 if(!ins||!ITEM_MAP[ins.id])return false;
 if(ITEM_MAP[ins.id].kind==='quest')return false;
 if(Object.values(state.equipped||{}).includes(uid))return false;
 return true;
}
function cor90Discard(uid){
 if(!requireFresh()||!cor90CanDiscard(uid))return false;
 const ix=state.inventory.findIndex(x=>x.uid===uid);
 if(ix<0)return false;
 const inst=state.inventory[ix],b=ITEM_MAP[inst.id];
 const before=state.inventory.slice(),logBefore=state.log.slice(),prevRev=state.revision;
 state.inventory.splice(ix,1);
 logText('[버림] '+b.name+' 1개를 가방에서 꺼내 두고 떠났다. 금화는 받지 않았다.');
 if(!commit()){if(state&&state.status==='active'){
   state.inventory=before;state.log=logBefore;state.revision=prevRev;
 }return false;}
 renderSide();return true;
}
function cor90AskDiscard(uid){
 if(!cor90CanDiscard(uid))return;
 const inst=state.inventory.find(x=>x.uid===uid),b=ITEM_MAP[inst.id];
 const special=!!b.unique||['유니크','전설','유물','신화'].includes(b.rarity)||!!b.lore;
 confirmModal('물품을 버릴까요?',
  (special?'주의: 전승·귀중품입니다. 다시 얻을 수 없을 수 있습니다. ':'')+
  b.name+' 1개를 버립니다. 판매 대금은 지급되지 않으며 취소하거나 되찾을 수 없습니다.',
  '1개 버리기',()=>cor90Discard(uid));
}
const cor90PreviousRenderSide=renderSide;
renderSide=function(){
 cor90PreviousRenderSide();
 if(!state||sideTab!=='inventory')return;
 const el=$('side-detail');if(!el)return;
 const rows=[...el.children].filter(n=>n.classList?.contains('item-row'));
 const instances=state.inventory.filter(x=>!!ITEM_MAP[x.id]);
 for(let i=0;i<Math.min(rows.length,instances.length);i++){
  const inst=instances[i],b=ITEM_MAP[inst.id],actions=rows[i].querySelector('.item-row-actions');
  if(!actions)continue;
  if(b.kind==='quest'){
   const note=document.createElement('span');note.className='tiny';note.textContent='사건 물품 보호';actions.appendChild(note);continue;
  }
  const btn=document.createElement('button');btn.type='button';btn.className='warn';btn.textContent='버리기';
  btn.disabled=!!state.pending||!!state.combat||Object.values(state.equipped||{}).includes(inst.uid);
  if(btn.disabled)btn.title='착용 장비는 먼저 해제해야 버릴 수 있습니다.';
  btn.onclick=()=>cor90AskDiscard(inst.uid);actions.appendChild(btn);
 }
 const tip=document.createElement('p');tip.className='tiny';
 tip.textContent='판매는 상점에서, 버리기는 여행 중에도 가능합니다. 버린 물건은 회수하거나 환불받을 수 없습니다.';
 el.prepend(tip);
};
window.__COR90_QA__=()=>({version:VERSION,gold:state?.gold,used:state?cor89Used():null,room:state?cor89Room():null,reserve:state?.cor89Reserve?.length||0,canDiscard:state?.inventory?.filter(x=>cor90CanDiscard(x.uid)).length||0,events:EVENTS.length,items:ITEMS.length,audit:audit()});


/* COR v0.0.92 — coins retain single-G precision; local paid work supports quieter lives.
   Monetary migration from v0.0.89 must NOT run again.  Origin, catalog and legacy
   story monetary scales stay x10; only final transaction rounding is corrected. */
const COR92_JOB_COOLDOWN=6;
const COR92_JOB_LIMIT=8;
const COR92_JOB_IDS=['P92V01','P92C01'];
const COR92_JOB_EVENTS=[
 {id:'P92V01',title:'마을 창고의 하루 품삯',region:'마을의 작은 일터',type:'생활·노동',
 text:'장터 옆 창고에서 수레를 밀던 농부가 앞치마를 털었다. “사람 손 하나가 부족해요. 큰일은 아니지만 곡식이 젖기 전에 자루를 들여놔야 하거든요.”\n\n서기는 자루 수를 잘못 적으면 농가의 몫이 줄어든다고 덧붙였다. 품삯은 일이 끝나면 현금으로 지급한다고 했다.',
 choices:[
 {text:'수레에서 곡식 자루를 옮기는 일을 맡는다',stat:'strength',diff:2,success:'무거운 자루가 제시간에 들어왔다. 농부가 굳은 손을 주무르며 품삯을 건넨다.',fail:'생각보다 힘든 일이었다. 절반만 도왔지만 농부는 일한 몫을 계산해 준다.',ok:{gold:47,cor89Exact:true,cor92JobPaid:true},no:{gold:19,cor89Exact:true,cor92JobPaid:true},next:'@resume'},
 {text:'농가의 계량 기록을 함께 맞춘다',stat:'knowledge',diff:2,success:'빠진 자루 수를 바로잡고 이웃 농가의 몫도 맞췄다.',fail:'오래된 장부를 모두 대조하지는 못했지만 우선 숫자를 다시 적었다.',ok:{gold:49,cor89Exact:true,cor92JobPaid:true},no:{gold:21,cor89Exact:true,cor92JobPaid:true},next:'@resume'},
 {text:'나르는 사람들에게 물과 도구를 챙겨 준다',auto:true,result:'일이 끝나자 서기는 한 사람 몫의 적은 품삯이라며 동전을 건넸다.',ok:{gold:27,cor89Exact:true,cor92JobPaid:true},next:'@resume'},
 {text:'오늘은 일을 맡지 않고 떠난다',auto:true,result:'농부는 고개를 끄덕이고 다시 자루를 셌다.',next:'@resume'}]},
 {id:'P92C01',title:'도시 서류방의 임시 일손',region:'도시의 서류방',type:'생활·노동',
 text:'서류방 문 앞에 사람들이 줄을 서 있다. 서기는 잉크가 마르기도 전에 장부를 덮었다. “오늘은 배달된 물품 목록이 엉망입니다. 기록을 돕든, 줄을 정리하든 일한 만큼 드리겠습니다.”\n\n일을 맡을지 말지는 당신이 정할 수 있다. 오늘 받는 품삯이 큰 상단을 차릴 만큼은 아니지만, 다음 여정의 식량을 사는 데는 보탬이 된다.',
 choices:[
 {text:'배송 장부의 숫자를 대조한다',stat:'knowledge',diff:3,success:'겹쳐 적힌 수량을 발견해 정산이 한결 빨라졌다.',fail:'기록 일부는 다음날 다시 확인하기로 했다. 그래도 일한 시간을 인정받았다.',ok:{gold:61,cor89Exact:true,cor92JobPaid:true},no:{gold:23,cor89Exact:true,cor92JobPaid:true},next:'@resume'},
 {text:'기다리는 이들의 순서를 중재한다',stat:'speech',diff:3,success:'각자 급한 일을 이야기하자 줄이 두 갈래로 정리됐다.',fail:'몇 사람은 불평했으나 다툼이 커지지 않도록 도왔다.',ok:{gold:57,cor89Exact:true,cor92JobPaid:true},no:{gold:25,cor89Exact:true,cor92JobPaid:true},next:'@resume'},
 {text:'봉투를 분류하고 바닥을 정리한다',auto:true,result:'서기는 작은 동전 주머니를 건넸다. 중요한 장부는 여전히 그가 직접 맡았다.',ok:{gold:33,cor89Exact:true,cor92JobPaid:true},next:'@resume'},
 {text:'바쁜 서류방을 지나 다른 일을 찾는다',auto:true,result:'뒷사람이 서류를 내밀자 서기는 다시 책상 앞으로 돌아갔다.',next:'@resume'}]}
];
for(const ev of COR92_JOB_EVENTS){if(EVENT_MAP[ev.id])throw Error('COR92 duplicate event '+ev.id);EVENTS.push(ev);EVENT_MAP[ev.id]=ev;}
function cor92WorkAvailable(){
 if(!state||state.status!=='active'||state.pending||state.combat||state.event!=='V100'||!state.route)return false;
 if(state.days>=COR39_PACING.roamingCloses)return false;
 const where=cor16Where().id;
 if(where!=='capital'&&where!=='village')return false;
 const f=state.flags||{};
 return (f.cor92JobsDone||0)<COR92_JOB_LIMIT&&state.days-(f.cor92LastWork??-100)>=COR92_JOB_COOLDOWN;
}
function cor92StartWork(){
 if(!requireFresh()||!cor92WorkAvailable())return false;
 cor16GoEvent(cor16Where().id==='capital'?'P92C01':'P92V01','local');
 return true;
}
// Payout flags are attached only to completed job choices.  Opening/declining the
// scene does not consume a work opportunity; all payout values are exact integers.
const cor92PreviousEff=eff;
eff=function(effect){
 const paid=!!effect?.cor92JobPaid;
 const result=cor92PreviousEff(effect);
 if(paid&&state){
  state.flags??={};
  const key=state.event+':'+state.days;
  if(state.flags.cor92LastPayment!==key){
   state.flags.cor92LastPayment=key;
   state.flags.cor92JobsDone=(state.flags.cor92JobsDone||0)+1;
   state.flags.cor92LastWork=state.days;
  }
 }
 return result;
};
const cor92PreviousHub=cor16RenderHub;
cor16RenderHub=function(list){
 cor92PreviousHub(list);
 if(!cor92WorkAvailable())return;
 const p=document.createElement('button');
 p.type='button';p.className='choice cor16-hub-choice cor92-job';
 p.innerHTML='<b>주변에서 하루 품삯을 벌어 본다</b><span>마을의 짐 나르기·도시 서류방 · 일이 끝난 만큼 받는 금화 · 1행보</span>';
 p.onclick=cor92StartWork;
 const next=list.querySelector('.cor16-hub-choice');
 if(next)list.insertBefore(p,next);else list.appendChild(p);
};
// Financial QA observes integer amounts without changing the live save schema.
window.__COR92_QA__=()=>({version:VERSION,events:EVENTS.length,sale180:cor32GearResale({kind:'gear',price:180}),sale120:cor32GearResale({kind:'gear',price:120}),consumable150:cor89SaleValue({kind:'consumable',price:150}),jobs:state?.flags?.cor92JobsDone||0,last:state?.flags?.cor92LastWork??null,available:cor92WorkAvailable(),audit:audit()});


/* COR v0.0.93 — small choices leave consequences in ordinary working lives.
   This is COR-only fiction, not a shared-canon addition.  Scenes are optional,
   do not require undisclosed items, and never block the A/B/C main story. */
const COR93_FOLLOWUPS=[
 {id:'P93V01',title:'창고에서 다시 센 자루',region:'마을 창고 앞',type:'생활·후일담',
  text:'창고 앞에서 지난번 일을 맡겼던 농부가 당신을 알아보고 부른다.\n\n“그날 자루를 나르느라 정신이 없었지요. 그런데 오늘 아침, 이웃집 몫이 두 자루 모자란다고 합니다.”\n\n농부는 낡은 계량표와 젖은 포대끈을 함께 내민다. 누구의 실수인지 단정하기 전에, 마을 사람들이 당장 저녁거리를 받아야 한다.',
  choices:[
   {text:'계량표를 다시 확인하고 빠진 몫을 공개적으로 정리한다',stat:'knowledge',diff:2,
    success:'숫자가 두 번 옮겨 적힌 줄을 찾아냈다. 농부가 이웃에게 부족했던 자루를 옮겨 주고, 서기는 수정한 기록에 서로의 이름을 함께 적는다.',
    fail:'숫자를 끝까지 맞추지는 못했다. 농부는 포대끈에 적힌 표식을 따로 보관하고, 내일 두 집이 함께 다시 세기로 했다.',
    ok:{gold:31,cor89Exact:true,flags:{cor93VillageDone:true,cor93VillageOutcome:'open'}},
    no:{gold:13,cor89Exact:true,flags:{cor93VillageDone:true,cor93VillageOutcome:'recount'}},next:'@resume'},
   {text:'급한 집부터 곡식을 나눠 주고 나중에 차이를 정산한다',stat:'will',diff:2,
    success:'먼저 돌아가야 할 가족들이 자루를 챙긴다. 농부는 저녁 무렵 이웃들을 다시 모아 부족한 양을 자기 창고에서 메웠다.',
    fail:'일부 사람은 순서에 불만을 표했다. 그래도 아무도 빈손으로 돌아가지 않도록 작은 자루부터 나눴다.',
    ok:{gold:25,cor89Exact:true,flags:{cor93VillageDone:true,cor93VillageOutcome:'shared'}},
    no:{gold:11,cor89Exact:true,flags:{cor93VillageDone:true,cor93VillageOutcome:'partial'}},next:'@resume'},
   {text:'이 일의 당사자들이 직접 결정하도록 장부만 건넨다',auto:true,
    result:'농부는 한참 장부를 내려다보다 이웃집 문을 두드린다. 돌아오는 길에 “누군가 대신 답을 정해 주지 않아도 되는 일이었네요”라고 말한다.',
    ok:{flags:{cor93VillageDone:true,cor93VillageOutcome:'neighbors'}},next:'@resume'}]},
 {id:'P93C01',title:'서류방에 돌아온 봉투',region:'도시의 서류방',type:'생활·후일담',
  text:'도시 서류방의 서기가 낯익은 봉투를 책상 위에 내려놓는다. 당신이 일손을 도왔던 날 잘못 분류된 물품 통지서다.\n\n“돈보다 곤란한 건 기다리던 사람들이 서로 다른 날짜를 들었다는 거예요.”\n\n봉투 겉면에는 수취인 둘의 이름이 적혀 있다. 두 사람은 지금 복도에서 서로 먼저 받겠다고 다투는 중이다.',
  choices:[
   {text:'배송기록을 대조해 원래 수취 날짜를 바로잡는다',stat:'knowledge',diff:2,
    success:'같은 물품을 두 번 적은 장부를 찾았다. 서기가 새 통지서 두 장을 쓰고, 기다리던 사람들에게 서로 다른 배송일을 설명한다.',
    fail:'서류 한 장은 젖어 읽을 수 없다. 서기는 발송인에게 확인 편지를 쓰기로 하고, 오늘은 분쟁을 임시 보류한다.',
    ok:{gold:37,cor89Exact:true,flags:{cor93CityDone:true,cor93CityOutcome:'verified'}},
    no:{gold:15,cor89Exact:true,flags:{cor93CityDone:true,cor93CityOutcome:'pending'}},next:'@resume'},
   {text:'당사자들에게 사정을 듣고 임시 수령 순서를 조정한다',stat:'speech',diff:2,
    success:'먼저 물품이 필요한 집의 사정이 전해진다. 뒤로 미룬 사람에게는 서기가 직접 새 도착일을 적어 준다.',
    fail:'두 사람은 쉽게 양보하지 않는다. 그래도 서로의 말을 끊지 않기로 약속하고 다음날 다시 만나기로 한다.',
    ok:{gold:29,cor89Exact:true,flags:{cor93CityDone:true,cor93CityOutcome:'agreement'}},
    no:{gold:13,cor89Exact:true,flags:{cor93CityDone:true,cor93CityOutcome:'delayed'}},next:'@resume'},
   {text:'서기에게 판단을 맡기고 복도의 말다툼에서 물러난다',auto:true,
    result:'서기는 두 사람에게 서류를 차례로 보여 준다. 복도에서 들리던 목소리가 조금 낮아진다. 일은 느리게 끝났지만 서류방은 그날 문을 닫지 않았다.',
    ok:{flags:{cor93CityDone:true,cor93CityOutcome:'clerk'}},next:'@resume'}]}
];
for(const ev of COR93_FOLLOWUPS){
 if(EVENT_MAP[ev.id])throw Error('COR93 duplicate '+ev.id);
 EVENTS.push(ev);EVENT_MAP[ev.id]=ev;
}
const cor93PreviousEff=eff;
eff=function(effect){
 const event=state?.event,wasPaid=!!effect?.cor92JobPaid;
 const result=cor93PreviousEff(effect);
 if(wasPaid&&state){
  state.flags??={};
  if(event==='P92V01'){state.flags.cor93VillageWorked=true;state.flags.cor93VillageWorkDay=state.days;}
  if(event==='P92C01'){state.flags.cor93CityWorked=true;state.flags.cor93CityWorkDay=state.days;}
 }
 return result;
};
function cor93FollowupReady(place){
 if(!state||state.status!=='active'||state.event!=='V100'||state.pending||state.combat||state.days>=COR39_PACING.lastTurn)return false;
 const f=state.flags||{};
 if(place==='village')return !!f.cor93VillageWorked&&!f.cor93VillageDone&&state.days-(f.cor93VillageWorkDay??state.days)>=6;
 if(place==='capital')return !!f.cor93CityWorked&&!f.cor93CityDone&&state.days-(f.cor93CityWorkDay??state.days)>=6;
 return false;
}
const cor93PrevHub=cor16RenderHub;
cor16RenderHub=function(list){
 cor93PrevHub(list);
 if(!state||state.event!=='V100')return;
 const place=cor16Where().id;
 if(!cor93FollowupReady(place))return;
 const id=place==='village'?'P93V01':'P93C01';
 const b=document.createElement('button');b.type='button';b.className='choice cor16-hub-choice cor93-followup';
 const strong=document.createElement('b');strong.textContent=place==='village'?'지난번 창고에서 다시 연락이 왔다':'지난번 서류방에서 다시 연락이 왔다';
 const description=document.createElement('span');description.textContent='예전에 맡았던 일의 작은 후일담 · 선택 사항 · 필요한 물품 없음';
 b.append(strong,description);b.onclick=()=>cor16GoEvent(id,'local');
 const anchor=list.querySelector('.cor75-guide')||list.querySelector('button.cor92-job');
 if(anchor)anchor.after(b);else list.prepend(b);
};
const cor93PrevNarrative=eventNarrative;
eventNarrative=function(ev){
 const raw=cor93PrevNarrative(ev);
 if(ev.id==='P92V01'&&state?.flags?.cor93VillageDone){
  return raw+'\n\n창고 사람들이 다시 만났다. 그날 부족한 곡식 자루를 어떻게 처리했는지는 각자의 장부와 기억에 남았다.';
 }
 if(ev.id==='P92C01'&&state?.flags?.cor93CityDone){
  return raw+'\n\n서기는 당신을 알아보고 잘못 배달된 봉투를 치웠다. “지난번엔 도움을 받았지요. 이번엔 실수를 줄여 보겠습니다.”';
 }
 return raw;
};
function cor93LifeLine(){
 if(!state?.flags)return '';
 const f=state.flags,lines=[];
 if(f.cor93VillageDone){
  lines.push({open:'마을 창고에서 두 번 적힌 자루를 바로잡은 날, 농부들이 수정한 계량표를 서로 확인했다.',recount:'자루 수를 다 맞추지는 못했지만 농부들이 다시 셀 약속을 했다.',shared:'곡식이 모자란 저녁, 서류보다 먼저 이웃들의 식탁을 챙겼다.',partial:'곡식 배분을 둘러싼 불만은 남았으나 아무도 빈손으로 돌려보내지 않으려 했다.',neighbors:'창고 장부의 문제는 그곳에서 살아가는 농부들이 직접 결정하게 두었다.'}[f.cor93VillageOutcome]||'마을 창고의 곡식 배분을 다시 살핀 적이 있다.');
 }
 if(f.cor93CityDone){
  lines.push('도시 서류방에서 '+({verified:'겹친 배송 날짜를 바로잡고 서로 다른 통지서를 건넸다.',pending:'서류가 손상된 탓에 분쟁을 임시 보류하고 발송인의 확인을 기다렸다.',agreement:'복도에서 서로 다른 사정을 듣고 수령 순서를 조정했다.',delayed:'다투던 이들의 말이 엇갈려 다음날 다시 만나기로 했다.',clerk:'분쟁을 그 일을 맡은 서기에게 돌려주었다.'}[f.cor93CityOutcome]||'돌아온 봉투의 뒷일을 살폈다.'));
 }
 return lines.length?'\n\n'+lines.join(' '):'';
}
const cor93PreviousConsequences=cor11Consequences;
cor11Consequences=function(){return cor93PreviousConsequences()+cor93LifeLine();};
window.__COR93_QA__=()=>({version:VERSION,events:EVENTS.length,rounding:{gear:cor32GearResale({kind:'gear',price:123}),consumable:cor89SaleValue({kind:'consumable',price:150}),sentimental:cor89SaleValue({kind:'valuable',price:99,sentimental:true})},workFollowups:COR93_FOLLOWUPS.map(e=>e.id),audit:audit()});


/* COR v0.0.94 — unfinished cross-region delivery may be completed after the normal travel cutoff.
 * COR-local life-flow adjustment; no common EH32 canon promotion.
 * Not retroactive to a life already permanently ended.
 */
const cor94OldCreateState=createState;
createState=function(name,origin){const s=cor94OldCreateState(name,origin);s.cor94NativeLife=true;return s;};
const cor94PreviousLastTurn=Object.getOwnPropertyDescriptor(COR39_PACING,'lastTurn').get;
const cor94PreviousFinalChapter=Object.getOwnPropertyDescriptor(COR39_PACING,'finalChapter').get;
function cor94CourierPending(){
 return !!(state&&state.status==='active'&&state.flags&&cor61ActiveJobs().length);
}
Object.defineProperty(COR39_PACING,'lastTurn',{configurable:true,enumerable:true,get:function(){
 const previous=cor94PreviousLastTurn.call(COR39_PACING);
 // v0.0.44 old-save migration can set cor44Legacy even for a NEW life once past 148.
 // Only freshly created v0.0.94 lives get the intended 148/174 thresholds;
 // genuinely older active saves keep their historic grace behavior.
 if(state?.cor94NativeLife){
  const storyOpen=!state?.flags?.cor42MainCompleted &&
   (state?.travel?.storyNext || state?.travel?.mode==='story' ||
    (state?.event&&COR11_STORY_IDS.has(state.event)));
  const original=storyOpen?174:148;
  return Math.max(original,cor62JourneyTime()?.limit||0,cor94CourierPending()?174:0);
 }
 return cor94CourierPending()?Math.max(previous,174):previous;
}});
Object.defineProperty(COR39_PACING,'finalChapter',{configurable:true,enumerable:true,get:function(){
 const previous=cor94PreviousFinalChapter.call(COR39_PACING);
 return cor94CourierPending()?Math.max(previous,173):previous;
}});
function cor94ShortestTravel(from,to){
 if(!COR62_NODES[from]||!COR62_NODES[to])return null;
 const dist={[from]:0},done=new Set();
 while(true){
  const next=Object.keys(dist).filter(k=>!done.has(k)).sort((a,b)=>dist[a]-dist[b])[0];
  if(!next)return null;
  if(next===to)return dist[next];
  done.add(next);
  for(const n of COR62_NODES[next].neighbors){
   if(!cor62Unlocked(n))continue;
   const e=cor61Edge(next,n);if(!e)continue;
   const d=dist[next]+e.steps;
   if(d<(dist[n]??Infinity))dist[n]=d;
  }
 }
}
function cor94CourierSummary(){
 if(!state||state.status!=='active')return [];
 const here=cor60Ensure();
 return cor61ActiveJobs().map(j=>({id:j.id,title:j.label,destination:COR62_NODES[j.to]?.name||j.to,steps:cor94ShortestTravel(here,j.to),remaining:COR39_PACING.lastTurn-state.days}));
}
const cor94PreviousHub=cor16RenderHub;
cor16RenderHub=function(list){
 cor94PreviousHub(list);
 if(!state?.route||state.status!=='active'||state.event!=='V100')return;
 const unfinished=cor94CourierSummary();if(!unfinished.length)return;
 const box=document.createElement('p');box.className='cor16-travel-note cor94-courier-guide';
 const parts=unfinished.map(j=>'「'+j.title+'」 → '+j.destination+(j.steps===null?' (현재 지도에서 이동 경로 확인 필요)':' (최단 이동 '+j.steps+'행보)'));
 box.textContent='맡은 전달을 마무리할 시간입니다. '+parts.join(' / ')+' · 진행 중인 전달이 있으면 최대 174행보까지 연결된 길로 이동할 수 있습니다. 전달 완료 후에는 기존 생애 마무리 규칙을 따릅니다.';
 list.prepend(box);
};
window.__COR94_QA__=()=>({version:VERSION,active:cor94CourierPending(),couriers:cor94CourierSummary(),lastTurn:COR39_PACING.lastTurn,finalChapter:COR39_PACING.finalChapter,events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length,audit:audit()});


/* COR v0.0.95 — optional encounters; all outcomes remain COR-local/variable, not EH32 shared canon. */
const COR95_EXTRA_SCENES=[{"id":"P95E01","title":"길가의 세 개 촛불","region":"에이렌의 길가 쉼터","type":"신앙·일상","text":"비를 피해 작은 길가 쉼터에 들어갔다. 먼 길을 걸어온 두 순례자가 촛불 셋을 나란히 놓는다. 하나는 돌아온 사람, 하나는 아직 걷는 사람, 마지막 하나는 길에서 잃은 사람을 위한 것이라고 했다.\n\n“기도가 길을 대신 걸어 주지는 않지요.” 늙은 순례자는 젖은 신발을 벗으며 웃었다. “그래도 낯선 사람에게 자리를 내줄 수는 있습니다.” 이곳이 정말 에이렌의 축복을 받았는지는 누구도 말하지 않는다.","choices":[{"text":"젖은 순례자의 불쏘시개를 함께 말린다","stat":"will","diff":2,"success":"불이 붙자 낯선 이들이 짧게 웃었다. 순례자는 다음 마을로 가는 안전한 여울을 알려 주었다.","fail":"불쏘시개는 젖었지만 당신이 내어 준 자리에서 순례자들은 잠시 쉴 수 있었다.","ok":{"flags":{"cor95E01":"fire"},"gold":9,"cor89Exact":true},"no":{"flags":{"cor95E01":"rest"}},"next":"@resume"},{"text":"자신의 길을 생각하며 촛불 하나를 밝힌다","auto":true,"result":"바람이 들어올 때마다 작은 불꽃이 흔들렸다. 누구도 당신에게 어떤 길을 선택하라고 말하지 않았다.","ok":{"flags":{"cor95E01":"candle"}},"next":"@resume"}]},{"id":"P95E02","title":"불완전한 주문의 값","region":"왕도 여관의 한구석","type":"마법·방문객","text":"자신을 아르케니아의 견습 기록가라고 소개한 여행자가 작은 철 고리를 탁자에 올려놓는다. 고리에는 마력의 흔적이 남아 있지만 뜨거운 찻잔조차 식히지 못한다.\n\n“학술원에서 들은 이야기를 따라 해 봤죠. 그런데 배운 적 없는 주문은 기록만으로 다룰 수 없더군요.” 그는 고리를 마법 장비처럼 팔 생각이 없다고 했다. 대신 숙식비를 벌기 위해 손으로 기하 도형을 그려 주고 있었다.","choices":[{"text":"기록가가 그려 놓은 도형을 함께 검토한다","stat":"knowledge","diff":2,"success":"도형의 모서리에 반복된 표기 오류를 발견했다. 기록가는 고맙다며 여관 주인에게 당신 몫의 저녁값을 대신 내 주었다.","fail":"기록은 더 읽어야 할 것 같다. 기록가는 고리를 상자에 넣고 무리하게 주문을 시도하지 않기로 했다.","ok":{"flags":{"cor95E02":"checked"},"gold":13,"cor89Exact":true},"no":{"flags":{"cor95E02":"left"}},"next":"@resume"},{"text":"주문보다 안전한 숙박 장소를 알려 준다","auto":true,"result":"여행자는 한숨을 돌렸다. “마법은 여전히 어렵지만 길 찾기는 누구에게나 어렵군요.”","ok":{"flags":{"cor95E02":"lodging"}},"next":"@resume"}]},{"id":"P95E03","title":"두 깃발 아래의 선원","region":"남쪽 선착장","type":"해양 문화","text":"벨마르에서 왔다는 선원이 바닷바람 냄새가 밴 외투를 널고 있었다. 그는 배의 축제에서는 여전히 왕가의 오래된 이름이 불리지만, 항로와 세금은 삼두정의 관리 아래 결정된다고 말했다.\n\n“육지에선 누가 다스리는지 한마디로 묻더군요. 바다에선 대답이 조금 길어집니다.” 선원은 낡은 밧줄의 마모를 살피며 웃었다. 그의 이야기는 항구 사람의 관찰이지 이곳에서 새로운 정치 사건이 일어났다는 증거는 아니다.","choices":[{"text":"끊어지기 쉬운 밧줄을 함께 손본다","stat":"agility","diff":2,"success":"매듭이 팽팽하게 조여졌다. 선원은 가볍게 고개를 숙이고 다음 항해에서도 쓸 수 있는 매듭법을 보여 줬다.","fail":"밧줄이 한 번 풀렸다. 선원은 직접 다시 묶어 보이며 바닷길에서는 빠른 손보다 확인이 중요하다고 했다.","ok":{"flags":{"cor95E03":"knot"},"gold":17,"cor89Exact":true},"no":{"flags":{"cor95E03":"lesson"}},"next":"@resume"},{"text":"육지로 올라온 선원의 이야기를 듣는다","auto":true,"result":"그는 삼두정의 이름보다 고향에 남긴 가족을 더 오래 이야기했다.","ok":{"flags":{"cor95E03":"story"}},"next":"@resume"}]},{"id":"P95E04","title":"서로 다른 사막의 항해","region":"교역로의 작은 주점","type":"문화·방문객","text":"남쪽 오아시스를 거쳐 왔다는 직물상과 북쪽 해항에서 도망쳤다는 뱃사람이 같은 탁자에 앉아 있었다. 직물상은 부족의 환대와 우물의 맹세를 이야기했고, 뱃사람은 해적영주의 배에서 몸값을 요구받았던 일을 떠올렸다.\n\n“둘 다 아쉬란에서 왔지만 우리가 섬기는 우두머리가 같지는 않소.” 직물상이 말했다. 서로의 삶을 한 이름으로 부르면 놓치게 되는 일이 있다.","choices":[{"text":"뱃사람에게 안전한 숙소를 안내한다","stat":"speech","diff":2,"success":"주점 주인이 뱃사람에게 하룻밤 묵을 자리를 내주었다. 직물상은 먼 곳의 소식을 무조건 믿지 말고 서로 확인하자고 했다.","fail":"주점 방은 이미 찼지만 뱃사람은 구석 자리에서 비를 피할 수 있었다.","ok":{"flags":{"cor95E04":"lodged"}},"no":{"flags":{"cor95E04":"shelter"}},"next":"@resume"},{"text":"남부의 우물 이야기를 더 듣는다","auto":true,"result":"직물상은 자신의 고향 우물 이름을 알려 줬지만, 그 이야기로 북부 해항 전체를 알 수는 없다고 덧붙였다.","ok":{"flags":{"cor95E04":"well"}},"next":"@resume"}]},{"id":"P95E05","title":"돌을 다루는 대장장이","region":"북방 길목의 대장간","type":"장인·교류","text":"산지에서 왔다는 드워프 장인이 갈라진 괭이날을 화덕 위에 올렸다. 그의 도구는 거창한 유물이 아니었다. 여러 번 손본 집게와 마모된 망치가 전부였다.\n\n“강철이 강해서 부러지지 않는 게 아니라, 어디서 부러질지 알아야 덜 다치지.” 그는 일을 배우려 찾아온 소년에게 제련의 비밀보다 먼저 뜨거운 쇳조각을 잡지 말라고 일렀다.","choices":[{"text":"장인의 손을 도와 뜨거운 쇳조각을 옮긴다","stat":"strength","diff":2,"success":"한 번에 들어 올리기보다 불안정한 받침을 먼저 고쳤다. 장인은 힘을 쓰는 순서를 잘 안다고 칭찬했다.","fail":"쇳조각이 생각보다 무거워 일을 나누어 들었다. 장인은 다치지 않은 것이 첫 번째 성공이라고 했다.","ok":{"flags":{"cor95E05":"helped"},"gold":19,"cor89Exact":true},"no":{"flags":{"cor95E05":"learned"}},"next":"@resume"},{"text":"소년 옆에서 대장간의 이야기를 듣는다","auto":true,"result":"드워프 장인은 씨족마다 쓰는 망치 모양도 조금씩 다르다며 자기 집안 이야기를 꺼냈다. 모든 드워프를 대표한다는 말은 하지 않았다.","ok":{"flags":{"cor95E05":"listened"}},"next":"@resume"}]},{"id":"P95E06","title":"이름 없는 돌의 노랫소리","region":"숲 가장자리의 오래된 돌무더기","type":"탐험·기이한 일","text":"안개가 얕게 깔린 돌무더기 사이에서 바람이 피리처럼 울렸다. 오래전 사람이 쌓았는지, 비와 뿌리가 우연히 밀어 올렸는지 알 수 없는 돌이었다.\n\n당신이 발을 멈추자 동행하던 짐꾼도 귀를 기울였다. “마법이라면 좀 무섭겠는데요.” 그가 속삭였다. 나뭇가지가 흔들릴 때마다 소리는 달라졌고, 그 소리를 설명하려는 사람도 각자 달랐다.","choices":[{"text":"발자국을 살피고 안전한 길을 돌아본다","stat":"agility","diff":2,"success":"돌 아래 빗물에 씻긴 틈을 발견해 발을 헛디딜 위험을 피했다. 소리의 정체는 확신할 수 없지만 길은 분명해졌다.","fail":"젖은 돌에 미끄러질 뻔했다. 짐꾼은 멀리서 보고도 돌아갈 수 있다고 말했다.","ok":{"flags":{"cor95E06":"safe"}},"no":{"flags":{"cor95E06":"retreated"}},"next":"@resume"},{"text":"소리의 원인을 억지로 밝히지 않고 잠시 듣는다","auto":true,"result":"바람이 멎자 노래도 그쳤다. 설명되지 않은 일을 모두 위협이나 계시로 기록할 필요는 없었다.","ok":{"flags":{"cor95E06":"heard"}},"next":"@resume"}]}];
for(const ev of COR95_EXTRA_SCENES){if(EVENT_MAP[ev.id])throw Error('COR95 duplicate event '+ev.id);EVENTS.push(ev);EVENT_MAP[ev.id]=ev;}
const COR95_EXTRA_RULES={
 P95E01:{places:['village'],routes:['A','B','C'],min:12},
 P95E02:{places:['capital'],routes:['A','B','C'],min:20},
 P95E03:{places:['road'],routes:['B'],min:22},
 P95E04:{places:['road'],routes:['A','B'],min:25},
 P95E05:{places:['village'],routes:['C'],min:18},
 P95E06:{places:['woods'],routes:['A','B','C'],min:16}
};
const cor95PreviousHub=cor16RenderHub;
cor16RenderHub=function(list){
 cor95PreviousHub(list);
 if(!state||state.status!=='active'||state.event!=='V100'||!state.route||state.days>135)return;
 const place=cor16Where().id;
 const available=COR95_EXTRA_SCENES.filter(ev=>{const r=COR95_EXTRA_RULES[ev.id];return r&&r.places.includes(place)&&r.routes.includes(state.route)&&state.days>=r.min&&!state.eventsSeen?.includes(ev.id);});
 if(!available.length)return;
 // One optional anecdote at a time. Never interrupt a continuing quest or main climax.
 const ev=available[(state.days||0)%available.length];
 const b=document.createElement('button');b.className='choice cor16-hub-choice cor95-culture';b.type='button';
 const strong=document.createElement('b');strong.textContent='길에서 들려온 이야기 · '+ev.title;
 const span=document.createElement('span');span.textContent=ev.region+' · 짧은 자율 인카운터 · 선택하지 않아도 진행 가능';
 b.append(strong,span);b.onclick=()=>cor16GoEvent(ev.id,'local');list.appendChild(b);
};
window.__COR95_QA__=()=>({version:VERSION,events:EVENTS.length,extras:COR95_EXTRA_SCENES.map(e=>e.id),climaxes:['A','B','C'].map(r=>({id:'P46'+r+'13',choices:EVENT_MAP['P46'+r+'13'].choices.map(x=>x.text)})),audit:audit()});


/* COR v0.0.96 — size-aware voluntary side stories, accurate destination hints.
 * EH32 remains shared canon; COR choices remain local to each life.
 * Existing side progress/IDs, dice, loot, save and finale methods are unchanged. */
const COR96_SIDE_RULES=Object.freeze({budget:7,maxStarts:4,cutoff:82});
function cor96SideCost(key){
 const m=(COR17_THREAD_DATA[state?.route]||[]).find(m=>m.key===key);
 if(!m)return 7;
 return m.nodes.length<=2?1:m.nodes.length>=5?3:2;
}
function cor96SideState(){
 if(!state?.route)return {keys:[],used:0,limit:7,count:0};
 const keys=[...cor44StartedThreads()];
 return {keys,used:keys.reduce((n,k)=>n+cor96SideCost(k),0),limit:COR96_SIDE_RULES.budget,count:keys.length};
}
function cor96CanStart(key){
 if(!state?.route||state.status!=='active')return false;
 const t=cor16Travel(),q=t.threads?.[key],m=(COR17_THREAD_DATA[state.route]||[]).find(x=>x.key===key);
 if(!m||!q||q.status==='done')return false;
 if(q.status==='active')return true;
 if(q.status!=='available'||state.days>=COR39_PACING.sideIntakeCloses)return false;
 if(m.requiresThread&&t.threads[m.requiresThread]?.status!=='done')return false;
 const p=cor96SideState();
 if(p.keys.includes(key))return true;
 return p.count<COR96_SIDE_RULES.maxStarts && p.used+cor96SideCost(key)<=COR96_SIDE_RULES.budget;
}
function cor96CanStartAny(){return !!state?.route && (COR17_THREAD_DATA[state.route]||[]).some(m=>cor96CanStart(m.key)&&cor16Travel().threads[m.key]?.status==='available');}
function cor96SideSizeText(key){return ({1:'짧은 이야기',2:'보통 길이 이야기',3:'긴 이야기'})[cor96SideCost(key)];}
const cor96PreviousHub=cor16RenderHub;
cor16RenderHub=function(list){
 cor96PreviousHub(list);
 if(!state?.route||state.status!=='active'||state.event!=='V100')return;
 const q=cor96SideState(),t=cor16Travel(),here=cor60Ensure();
 const p=list.querySelector('.cor50-progress');
 if(p)p.textContent='지역 의뢰 · 시작 '+q.count+'개 / 최대 4개 · 이야기 부담 '+q.used+'/'+q.limit+' · 진행 중 '+Object.values(t.threads||{}).filter(v=>v.status==='active').length+'개. 한 생애에 정해진 수를 반드시 시작할 필요는 없습니다.';
 const note=list.querySelector('.cor44-progress-note');
 if(note)note.textContent=note.textContent.replace(/\(새 서브 의뢰는 보통 최대 3개\)/,'(서브는 길이에 따라 0~4개까지 선택 가능)');
 const help=list.querySelector('.cor53-side-picker p');
 if(help)help.textContent='의뢰를 둘러보는 데 행보가 들지 않습니다. 짧은 의뢰 1칸·보통 2칸·긴 의뢰 3칸, 한 생애 부담 합계 7칸 및 최대 4개. 시작은 선택 사항이고 이미 받은 의뢰는 제한 이후에도 이어갈 수 있습니다.';
 for(const b of [...list.querySelectorAll('button.cor17-thread,button.cor53-side-extra')]){
  const label=b.querySelector('b')?.textContent?.trim();
  const m=(COR17_THREAD_DATA[state.route]||[]).find(x=>x.name===label);
  if(!m)continue;
  const td=t.threads?.[m.key];
  const next=td?.next||m.start,dest=cor60EventDestination(next,'thread');
  const name=COR62_NODES[dest]?.name||'목적지를 확인하세요';
  const legacy=COR16_PLACES[state.route]?.find(x=>x.id===m.place)?.name;
  const span=b.querySelector('span');
  if(span){
   // Remove the old vague place text in the optional-quest picker.
   if(b.classList.contains('cor53-side-extra'))span.textContent=span.textContent.replace(/^[^·]+ · /,'');
   if(legacy&&legacy!==name)span.textContent=span.textContent.replace(' · '+legacy,'');
   span.textContent+=' · '+cor96SideSizeText(m.key)+' · '+(td?.status==='active'?'이어갈 곳: ':'시작 장소: ')+name;
  }
  const secret=COR62_SITE_QUESTS.find(x=>x.site===dest);
  if(secret&&!cor62Unlocked(dest)){
   const base=COR62_NODES[secret.base]?.name||'인근 거점';
   const hint=base+'에서 「'+secret.title+'」에 관한 주민의 부탁을 먼저 들어야 출입할 수 있습니다.';
   b.disabled=true;b.title=hint;
   if(span)span.textContent+=' · '+hint;
  }
 }
 const secret=COR62_SITE_QUESTS.find(x=>x.route===state.route);
 if(secret&&!cor62Unlocked(secret.site)&&t.cor60Visited?.includes(secret.base)){
  const hint=document.createElement('p');hint.className='cor16-travel-note cor96-unlock-help';
  hint.textContent='주민 안내가 필요한 작은 마을: '+COR62_NODES[secret.base].name+'에서 「'+secret.title+'」을 듣고 안내를 수락하면 '+COR62_NODES[secret.site].name+'의 길이 열립니다. 출입은 선택 사항입니다.';
  list.appendChild(hint);
 }
 const summary=document.createElement('p');summary.className='cor16-travel-note cor96-side-budget';
 summary.textContent='선택형 지역 이야기 · '+q.count+'개 시작 / 부담 '+q.used+'·7 · 시작한 의뢰를 먼저 정리해도 되고, 본편과 자유 모험만으로 생애를 마칠 수도 있습니다.';
 list.insertBefore(summary,list.firstChild);
};
window.__COR96_QA__=()=>({version:VERSION,side:cor96SideState(),rules:COR96_SIDE_RULES,threads:state?.route?(COR17_THREAD_DATA[state.route]||[]).map(m=>({key:m.key,cost:cor96SideCost(m.key),canStart:cor96CanStart(m.key),dest:cor60EventDestination(state.travel?.threads?.[m.key]?.next||m.start,'thread')})):[],events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length,audit:audit()});

