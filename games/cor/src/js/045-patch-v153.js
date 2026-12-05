
/* COR v0.0.153 candidate — player-facing endings and first social-main expansion.
 * User approved distinct earned heroic/noncombat outcomes. Existing IDs are stable.
 * Applies A-seed deepening ONLY to newly created lives; previous saves retain old 7 scenes.
 * No new TH-ID factions, common canon, novel plots, or unrelated UI changes.
 */
const COR153_ENDING_LABELS=Object.freeze({
 H46AWIN:{name:'창고의 문이 다시 열린 날',story:'기록과 주민들의 협력을 바탕으로 곡물창고의 방어를 지켜 내고 무장대의 강압을 막았다. 붉은 방패의 호위대장을 직접 제압한 기록은 없으며, 연맹 전체의 갈등도 여전히 남아 있다.'},
 H46BWIN:{name:'수문을 지킨 사람들의 밤',story:'수문 기록과 현장의 협력을 통해 이 구역의 위험한 수위를 제어하고 주민들의 피난길을 지켰다. 구수로의 철갑 점액거수를 직접 쓰러뜨린 공적은 아니며, 후속 보수와 조사는 계속된다.'},
 H46CWIN:{name:'석실에 돌아온 고요',story:'동료들과 봉인석의 안전 조치를 완수하고 생존자들의 철수를 도왔다. 검은 투구를 직접 제압한 기록은 없으며 그 정체나 영구적인 소멸은 확인되지 않았다.'},
 H152AWIN:{name:'붉은 방패가 꺾인 새벽'},
 H152BWIN:{name:'철갑을 가른 물길'},
 H152CWIN:{name:'검은 투구가 물러선 밤'}
});
for(const [id,entry] of Object.entries(COR153_ENDING_LABELS)){
 if(!ENDINGS[id])throw Error('COR153 unknown ending '+id);
 Object.assign(ENDINGS[id],entry);
}
// Keep the previously approved player-facing original titles for all SAVE/LOSS branches.
// Never show internal category labels such as "regional resolution" or "heroic victory" as ending titles.
const COR153_SEED_EVENTS=[
 {id:'S15301',title:'장부 밖의 저녁',region:'황금 들판 · 종자 창고',type:'생활 메인 · COR 작품 전용',
 text:'창고 관리인은 종자 자루의 개수를 적어 두었지만 곡식이 떨어진 가구의 저녁까지는 기록하지 못했다. 가구의 대변인은 사람들이 배를 곯는 동안 숫자부터 세냐고 따졌다. 두 사람 중 누구도 거짓말을 했다는 근거는 없다.',choices:[
 {text:'장부와 구호 대상의 빠진 기록을 함께 맞춘다',stat:'knowledge',diff:2,success:'실물 자루와 가구의 필요한 몫을 나란히 적었다. 결정할 근거가 늘었다.',fail:'차이를 모두 설명하지 못했지만 빠진 줄을 표시했다.',ok:{flags:{cor153SeedEvidence:true,cor153SeedReliefKnown:true}},no:{flags:{cor153SeedUnknown:true}},next:'S15302'},
 {text:'먼저 굶는 집을 방문해 상황을 적는다',stat:'speech',diff:2,success:'말을 아끼던 집에서도 지금 필요한 식량을 알렸다.',fail:'모두 이야기하지는 않았다. 확인 못 한 집은 명부에 남겼다.',ok:{flags:{cor153SeedReliefKnown:true}},no:{flags:{cor153SeedUnknown:true}},next:'S15302'}]},
 {id:'S15302',title:'씨앗을 구별하는 손',region:'황금 들판 · 공동 헛간',type:'생활 메인 · COR 작품 전용',
 text:'낡은 자루의 매듭을 풀자 먹을 곡식과 뿌릴 씨앗이 섞여 있었다. 쌀 한 줌의 값을 잘 아는 사람과 씨앗 한 줌의 무게를 아는 농민이 서로 다른 걱정을 꺼냈다. 작은 확인조차 시간과 인력을 요구한다.',choices:[
 {text:'표본을 살펴 파종에 쓸 종자를 따로 보관한다',stat:'knowledge',diff:2,success:'상태가 좋은 종자를 구분했다. 모든 자루를 구한 것은 아니지만 다음 파종의 밑천을 확보했다.',fail:'확인하지 못한 자루는 남겨 두었다.',ok:{flags:{cor153SeedQuality:true}},no:{flags:{cor153SeedUncertain:true}},next:'A771'},
 {text:'일꾼을 모아 자루를 다시 묶고 분배 표시를 남긴다',stat:'will',diff:2,success:'일손을 모아 혼입을 줄였다. 발아 상태까지 알 수는 없어도 잘못 나눌 위험은 낮아졌다.',fail:'일손이 부족해 일부 자루만 나누었다.',ok:{flags:{cor153SeedSorted:true}},no:{flags:{cor153SeedUncertain:true}},next:'A771'},
 {text:'급한 집에 쓸 몫을 남기고 확인은 다음으로 미룬다',auto:true,result:'오늘의 배급은 조금 빨라졌다. 대신 파종용 씨앗의 상태는 아직 불확실하다.',ok:{flags:{cor153SeedFastRelief:true,cor153SeedUncertain:true}},next:'A771'}]},
 {id:'S15303',title:'빈 솥 앞의 약속',region:'황금 들판 · 공동 부엌',type:'생활 메인 · COR 작품 전용',
 text:'공동 부엌에서는 오늘 끓일 곡식의 양을 세고 있다. 멀리서 온 상인이 약속한 가격과, 아직 굶주리는 가족들이 기다리는 시간을 같은 저울에 올릴 수는 없다. 누구에게 먼저 나눌지 선택해야 한다.',choices:[
 {text:'긴급 구호부터 시행하고 다음 배분일을 공지한다',stat:'speech',diff:2,success:'필요한 집이 우선 식량을 받았다. 식량의 총량은 여전히 줄었다.',fail:'배분이 지체됐지만 어떤 집이 먼저 필요한지 남겼다.',ok:{flags:{cor153SeedRelief:true,cor153SeedPeopleTrust:true}},no:{flags:{cor153SeedReliefEffort:true}},next:'A772'},
 {text:'마차 운송과 일손을 제공하는 공동 구호 계약을 만든다',stat:'knowledge',diff:3,success:'도울 수 있는 이들과 부담할 몫을 구체적으로 정했다. 모두에게 공짜 곡식이 생긴 것은 아니다.',fail:'동의하지 못한 집이 있어 계약은 작게 시작됐다.',ok:{flags:{cor153SeedSharedAid:true,cor153SeedDebt:true}},no:{flags:{cor153SeedUncertain:true}},next:'A772'},
 {text:'파종용 종자를 우선 보호하고 식량 배급은 최소화한다',auto:true,result:'다음 농사를 위한 씨앗은 남았다. 하지만 오늘 빈 솥 앞에서 기다린 사람은 잊지 않을 것이다.',ok:{flags:{cor153SeedProtected:true,cor153SeedHunger:true}},next:'A772'}]},
 {id:'S15304',title:'돌아오지 않은 수레의 길',region:'황금 들판 · 교역로 옆',type:'생활 메인 · COR 작품 전용',
 text:'바퀴 자국은 젖은 길에서 두 방향으로 갈린다. 수레가 늦은 까닭이 도적이라고 단정할 근거는 없다. 사람을 먼저 찾으면 화물은 늦어지고, 짐부터 회수하면 마부가 남을 수 있다.',choices:[
 {text:'사람의 흔적을 먼저 찾아 마부의 안전을 확인한다',stat:'agility',diff:2,success:'마부와 길 안내자를 확인했다. 곡식 자루 일부의 행방은 남았다.',fail:'돌아오는 길은 늦었지만 헛된 의심을 퍼뜨리지 않았다.',ok:{flags:{cor153SeedDriverSafe:true,cor153SeedRelief:true}},no:{flags:{cor153SeedRoadDelay:true}},next:'A773'},
 {text:'바퀴 자국과 운송 장부를 맞춰 화물을 먼저 추적한다',stat:'knowledge',diff:2,success:'늦은 수레의 짐을 일부 회수했다. 사람들의 안전은 돌아와 재확인해야 한다.',fail:'짐을 다 찾지는 못했다. 경로를 남겼다.',ok:{flags:{cor153SeedCargo:true}},no:{flags:{cor153SeedRoadDelay:true}},next:'A773'},
 {text:'지급할 수 있는 운송료로 현지의 안내와 인력을 구한다',auto:true,result:'협력자를 찾는 대신 비용을 치렀다. 모두의 일을 혼자 할 수는 없다.',ok:{flags:{cor153SeedDriverSafe:true,cor153SeedCargo:true,cor153SeedDebt:true},gold:-5},next:'A773'}]},
 {id:'S15305',title:'밭을 빌리는 값',region:'황금 들판 · 공동 시범밭',type:'생활 메인 · COR 작품 전용',
 text:'시험밭의 경계를 정하고 나니 다른 문제가 남았다. 실패하면 누가 씨앗을 갚고, 곡식이 나면 누가 먼저 가져갈까. 소농과 창고 관리인이 각자 계산을 꺼내 놓았다.',choices:[
 {text:'작게 시작해 종자 손실 위험을 낮춘다',stat:'knowledge',diff:2,success:'남은 종자를 아껴 계획을 계속할 수 있었다.',fail:'수확을 장담할 수는 없지만 무리한 확대는 막았다.',ok:{flags:{cor153SeedFieldSafe:true}},no:{flags:{cor153SeedFieldRisk:true}},next:'S15306'},
 {text:'일손과 씨앗을 함께 모아 넓은 공동구획에 도전한다',stat:'will',diff:3,success:'농민들이 뜻을 모았다. 다음번 실패의 부담은 모두가 나눠야 한다.',fail:'준비가 부족한 밭은 미뤘다. 일손의 피로가 쌓였다.',ok:{flags:{cor153SeedFieldTeam:true}},no:{flags:{cor153SeedFieldRisk:true}},next:'S15306'},
 {text:'노동과 종자 반환 책임부터 계약에 적는다',stat:'speech',diff:2,success:'누가 얼마를 부담할지 확실해졌다. 일부는 계약 자체를 불편해했다.',fail:'이견이 남아 작은 범위만 먼저 적었다.',ok:{flags:{cor153SeedFieldTerms:true}},no:{flags:{cor153SeedDispute:true}},next:'S15306'}]},
 {id:'S15306',title:'첫 손실의 기록',region:'황금 들판 · 종자 선별 자리',type:'생활 메인 · COR 작품 전용',
 text:'보관 중 상한 자루가 나오고, 운송이 늦은 집은 일손을 다시 계산해야 했다. 누구에게도 이번 문제를 마지막 주사위 한 번으로 없던 일처럼 만들 권리는 없다.',choices:[
 {text:'손실을 공개하고 다음 작업 규모를 줄인다',auto:true,result:'있는 그대로의 손실이 장부에 남았다. 당장의 평가보다 다음에 같은 일이 반복되지 않도록 택했다.',ok:{flags:{cor153SeedHonest:true,cor153SeedFieldSafe:true}},next:'S15307'},
 {text:'추가로 빌려 부족분을 메우고 일을 유지한다',stat:'speech',diff:3,success:'추가 계약으로 작업은 계속된다. 그러나 채무도 남았다.',fail:'필요한 돈을 모두 구하지 못했다. 빚의 일부는 이미 약속했다.',ok:{flags:{cor153SeedDebt:true,cor153SeedFieldTeam:true}},no:{flags:{cor153SeedDebt:true,cor153SeedDispute:true}},next:'S15307'},
 {text:'남은 종자를 지키기 위해 지원 범위를 줄인다',auto:true,result:'파종분은 확보했지만 도움을 기다리던 집의 몫이 줄었다.',ok:{flags:{cor153SeedProtected:true,cor153SeedHunger:true}},next:'S15307'}]},
 {id:'S15307',title:'창고 문 앞의 회의',region:'황금 들판 · 공동 회의장',type:'생활 메인 · COR 작품 전용',
 text:'창고 밖에 모인 사람들은 “누가 더 가져갔는가”보다 “누가 더 기다려야 하는가”를 묻는다. 그동안 확인한 자루와 수레의 행방, 빚 문서를 어디까지 밝힐지 정해야 한다.',choices:[
 {text:'개인 사정은 가리고 수량·채무·분배 근거를 공개한다',stat:'knowledge',diff:2,success:'정보를 들은 사람들이 서로 다른 대안을 내놓았다.',fail:'빠진 기록은 있었지만 공개한 범위가 분명했다.',ok:{flags:{cor153SeedPublicTrust:true}},no:{flags:{cor153SeedDispute:true}},next:'S15308'},
 {text:'당사자와 먼저 책임을 협의하고 결과를 공개한다',stat:'speech',diff:2,success:'상인이든 농민이든 각자 부담할 범위를 확인했다.',fail:'합의는 늦어졌지만 누군가를 공개적으로 몰아세우지는 않았다.',ok:{flags:{cor153SeedPrivateTrust:true}},no:{flags:{cor153SeedDispute:true}},next:'S15308'},
 {text:'비난을 막기 위해 자신의 금화로 일부 손실을 갚는다',auto:true,result:'논쟁은 잠시 잦아들었으나 장부를 살피는 일은 남았다.',ok:{gold:-7,flags:{cor153SeedPersonalCost:true,cor153SeedPublicTrust:true}},next:'S15308'}]},
 {id:'S15308',title:'세 가지 결산',region:'황금 들판 · 공동 창고',type:'생활 메인 · COR 작품 전용',
 text:'창고 관리인은 새 장부에 세 칸을 만들었다. 오늘 나눈 식량, 파종할 수 있는 종자, 아직 갚아야 할 빚. 셋 중 하나의 합계가 높다고 나머지 칸의 불행이 사라지지는 않았다.',choices:[
 {text:'빠진 물품과 증언을 마지막으로 확인한다',stat:'knowledge',diff:2,success:'결산에 남은 오차를 줄이고 주민에게 설명할 자료를 갖췄다.',fail:'전부 확인하지 못한 부분을 별도로 표시했다.',ok:{flags:{cor153SeedFinalEvidence:true}},no:{flags:{cor153SeedUnknown:true}},next:'A774'},
 {text:'확인된 자료만으로 결산하고 모르는 것은 모른다고 적는다',auto:true,result:'더 얻을 수 없는 사실까지 꾸며 내지는 않았다. 최종 결정에는 불확실성도 남는다.',ok:{flags:{cor153SeedHonest:true}},next:'A774'}]},
 {id:'S153E1',title:'두 계절의 약속',region:'황금 들판 · 종자 창고',type:'생활 메인 · 결말',text:'배고픈 집이 식량을 받았고, 다음 파종을 위한 씨앗도 남았다. 주민들이 공동 창고의 문을 닫으며 다음 배분을 맡을 사람의 이름을 함께 적었다. 어느 한 사람이 모든 것을 이룬 것이 아니라 각자 감당할 몫을 선택한 결과였다.',choices:[{text:'함께 지켜 낸 약속을 기록하고 자신의 삶을 이어 간다',auto:true,result:'구호와 파종의 기반을 함께 남긴 당신을 몇몇 집이 믿고 찾게 되었다.',ok:{flags:{cor153SeedResultE1:true}},next:'A775'}]},
 {id:'S153E2',title:'빚으로 산 봄',region:'황금 들판 · 공동 헛간',type:'생활 메인 · 결말',text:'먹을 곡식도 남았고 뿌릴 씨앗도 지켰다. 다만 종자와 일손을 구한 대가를 갚아야 한다. 주민들은 살아남을 수 있다는 안도와 다음 장부가 두렵다는 마음을 동시에 품었다.',choices:[{text:'채무를 기록하고 남은 계절의 일을 계획한다',auto:true,result:'완전한 승리는 아니지만 충분한 시간을 벌었다. 빚의 책임은 다음 날에도 남는다.',ok:{flags:{cor153SeedResultE2:true}},next:'A775'}]},
 {id:'S153E3',title:'오늘의 밥, 내일의 빈 밭',region:'황금 들판 · 공동 부엌',type:'생활 메인 · 결말',text:'굶주린 집들은 우선 식량을 받았다. 하지만 파종용 씨앗이 충분하지 않아 다음 계절의 농사를 시작할 준비는 모자란다. 사람을 구했다는 사실과 큰 비용을 남겼다는 사실은 함께 기억될 것이다.',choices:[{text:'다음 파종분을 다시 마련할 길을 찾아 떠난다',auto:true,result:'오늘의 구호는 헛되지 않았다. 다만 내일의 준비는 아직 당신과 주민들의 몫이다.',ok:{flags:{cor153SeedResultE3:true}},next:'A776'}]},
 {id:'S153E4',title:'씨앗은 남고, 사람들이 떠났다',region:'황금 들판 · 비어 가는 마을길',type:'생활 메인 · 결말',text:'파종용 종자는 지켰지만 당장 식량이 필요했던 몇몇 집은 떠날 채비를 한다. 내년의 밭을 지키려다 그 밭을 일굴 사람의 신뢰를 충분히 돌보지 못했다.',choices:[{text:'떠난 사람의 몫도 장부에 남기고 다시 시작한다',auto:true,result:'씨앗만으로 공동체가 유지되지 않는다는 사실을 뒤늦게 배웠다.',ok:{flags:{cor153SeedResultE4:true}},next:'A776'}]},
 {id:'S153E5',title:'빈 자루의 계절',region:'황금 들판 · 공동 창고',type:'생활 메인 · 결말',text:'긴급 구호도 파종분도 충분하지 않았다. 누군가의 성급함만으로 설명할 수 없는 실패였지만, 기록을 감춘다면 다음 계절에도 같은 일을 반복할 것이다. 주민들은 남은 빈 자루를 다시 세기 시작했다.',choices:[{text:'실패한 계약과 기록을 보존하고 새로운 일을 찾는다',auto:true,result:'모두를 구하지 못했지만 빈 자루의 이유를 남겼다. 새로운 생애의 길이 닫힌 것은 아니다.',ok:{flags:{cor153SeedResultE5:true}},next:'A776'}]}
];
for(const ev of COR153_SEED_EVENTS){if(EVENT_MAP[ev.id])throw Error('COR153 duplicate event '+ev.id);EVENTS.push(ev);EVENT_MAP[ev.id]=ev;}
COR150_SOCIAL_IDS['A-seed'].push(...COR153_SEED_EVENTS.map(x=>x.id));
const COR153_SEED_BRIDGE={A770:{A771:'S15301'},A771:{A772:'S15303'},A772:{A773:'S15304'},A773:{A774:'S15305'}};
function cor153SeedCurrent(){return !!(state?.cor153SeedEligible&&state?.cor150?.storyChosen&&state?.cor146?.story==='A-seed'&&state?.status==='active');}
function cor153SeedOutcome(){
 const f=state?.flags||{};
 const relief=[f.cor148SeedPeople,f.cor153SeedReliefKnown,f.cor153SeedRelief,f.cor153SeedSharedAid,f.cor153SeedDriverSafe,f.cor153SeedReliefEffort].filter(Boolean).length;
 const seeds=[f.cor148SeedReserve,f.cor148SeedTrials,f.cor153SeedQuality,f.cor153SeedSorted,f.cor153SeedProtected,f.cor153SeedFieldSafe,f.cor153SeedFieldTeam].filter(Boolean).length;
 const debt=[f.cor148SeedRisk,f.cor153SeedDebt,f.cor153SeedPersonalCost].filter(Boolean).length;
 const trust=[f.cor153SeedEvidence,f.cor153SeedPeopleTrust,f.cor153SeedPublicTrust,f.cor153SeedPrivateTrust,f.cor153SeedFinalEvidence,f.cor153SeedHonest].filter(Boolean).length;
 const strain=[f.cor153SeedHunger,f.cor153SeedDispute,f.cor153SeedFieldRisk,f.cor153SeedRoadDelay,f.cor153SeedUncertain].filter(Boolean).length;
 let outcome=5;
 if(relief>=2&&seeds>=2&&trust>=1&&strain<=2)outcome=debt>=1?2:1;
 else if(relief>=2&&seeds<2)outcome=3;
 else if(relief<2&&seeds>=2)outcome=4;
 else if(relief>=2&&seeds>=2&&strain>2)outcome=debt>=1?2:3;
 return {outcome,relief,seeds,debt,trust,strain};
}
const cor153PreviousStart=startRun;
startRun=function(){cor153PreviousStart();if(state?.cor150){state.cor153SeedEligible=true;commit();}};
$('btn-create').onclick=startRun;
const cor153PreviousNext=nextEvent;
nextEvent=function(){
 if(cor153SeedCurrent()&&state.pending&&!state.pending.end&&!state.combat){
  const p=state.pending,id=state.event;
  if(id==='A774'&&['A775','A776'].includes(p.next)){
   const res=cor153SeedOutcome();state.cor153Seed={...res,endingTitle:EVENT_MAP['S153E'+res.outcome].title};
   state.flags.cor153SeedOutcome=res.outcome;
   if(res.outcome<=2){state.flags.cor148SeedMajor=true;delete state.flags.cor148SeedModest;}
   else{state.flags.cor148SeedModest=true;delete state.flags.cor148SeedMajor;}
   p.next='S153E'+res.outcome;
   logText('[종자·구호 결산] '+state.cor153Seed.endingTitle);
  }else if(COR153_SEED_BRIDGE[id]?.[p.next])p.next=COR153_SEED_BRIDGE[id][p.next];
 }
 return cor153PreviousNext();
};
const cor153PreviousNarrative=cor17NarrativeForEvent;
cor17NarrativeForEvent=function(ev){let t=cor153PreviousNarrative(ev);if(!cor153SeedCurrent()||!ev)return t;
 const f=state.flags;
 if(ev.id==='S15306')t+='\n\n'+(f.cor153SeedQuality?'앞서 분류한 자루 덕분에 일부 종자는 남았다. 손실의 원인을 아는 것과 비용을 없애는 일은 다르다.':'선별하지 못한 자루까지 다시 살펴야 한다. 종자의 상태가 아직 온전히 확인된 것은 아니다.');
 if(ev.id==='S15307')t+='\n\n'+(f.cor153SeedRelief||f.cor153SeedSharedAid?'며칠 전 받은 곡식을 기억하는 주민이 회의에 나왔다. 구호가 공짜였다는 말은 하지 않았다.':'식량을 제때 받지 못한 집이 회의장 밖에서 기다린다. 그들의 불편은 종자의 양과 별개로 남았다.');
 if(ev.id==='A774')t+='\n\n지금까지의 선택이 식량, 종자, 채무, 주민의 신뢰를 나눠 남겼다. 마지막 결정 한 번만으로 전의 손실을 모두 되돌릴 수는 없다.';
 if(ev.id==='A775'||ev.id==='A776')t+='\n\n이번 종자 이야기에서 당신이 남긴 결과: 「'+(state.cor153Seed?.endingTitle||'결과 확인 중')+'」. 이 일과 별개로 당신의 삶은 계속된다.';
 return t;};
window.__COR153_QA__=()=>({version:VERSION,events:EVENTS.length,endings:Object.keys(ENDINGS).length,audit:audit(),oldNewEndingTitles:Object.fromEntries(Object.entries(COR153_ENDING_LABELS).map(([id])=>[id,ENDINGS[id]?.name])),seedEligible:state?.cor153SeedEligible||false,seedDeepScenes:COR153_SEED_EVENTS.length,seedOutcome:state?.cor153Seed||null,seedStoryScenes:COR150_SOCIAL_IDS['A-seed'].length});

