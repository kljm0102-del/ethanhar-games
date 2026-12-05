
/* v0.0.173 - synopsis adherence for five legacy beats and B2 one-night structure.
   COR-only; preserve old IDs, existing ending calculation and existing save shape.
   No general prose expansion, new side quests, or EH34 canon alteration. */
(function(){
'use strict';
function tune(id,title,body,options){
 const e=EVENT_MAP[id];if(!e)throw Error('COR173 event missing '+id);
 e.title=title;e.text=body;
 if(options)e.choices=options;
}
const auto=(text,result,flags,next,gold=0)=>({text,auto:true,result,ok:{...(gold?{gold}:{}),flags},next});
// B2: a single overnight mechanical repair, not an investigation or a switch to B1.
tune('B762','마모된 축과 임시 부품',
 '수문의 덮개를 들어 올리자 마모된 축과 젖은 나무 받침이 드러났다. 규격 부품을 기다리면 안전하지만 배의 출항은 늦어진다. 손에 있는 재료로 응급 수리를 하면 시간을 절약하되 다음 시험에서 철판이 흔들릴 위험이 남는다. 누군가의 범행을 찾는 일이 아니라 현장 기술자의 판단이다.',[
 auto('규격 부품을 구하고 걸쇠를 다시 맞춘다','규격 부품을 기다리는 대가로 시간과 비용을 들였지만 점검할 근거를 확보했다.',{cor147GateEvidence:true,cor154Parts:true,cor154Repair:true},'B763',-3),
 auto('기존 부품을 다듬어 밤 안에 응급 수리한다','작업은 빨라졌으나 후속 시험에서 축과 받침의 균열에 더 주의해야 한다.',{cor154Rush:true,cor154Repair:true},'B763')
]);
tune('S15404','한밤의 교대와 발판',
 '철판을 고정하던 작업자의 손이 떨렸다. 밤이 깊어지자 한 사람이 그만 넘어질 뻔했다. 지금 교대시킬 사람을 부르면 마지막 배의 물때를 놓칠 수 있다. 그대로 밀어붙이면 속도는 내겠지만 추락이나 수문 오조작의 위험이 커진다.',[
 auto('일손을 교대시키고 미끄러운 구간을 밧줄로 막는다','작업 속도는 늦어졌지만 떨어질 위험이 있던 구간에 안전 조치를 세웠다.',{cor154Brace:true,cor154Shift:true},'B763',-2),
 auto('숙련자에게 마지막 점검을 맡기고 나머지를 쉬게 한다','작업 순서를 조정하여 검수 책임과 휴식 시간을 함께 확보했다.',{cor154Diagram:true,cor154Shift:true,cor154OpenBooks:true},'B763'),
 auto('교대 없이 수리 속도를 높여 통항을 서두른다','작업 시간을 줄였지만 피로와 작은 실수를 방치한 책임이 남았다.',{cor154Rush:true,cor154Unfair:true},'B763',3)
]);
const shift=EVENT_MAP.S15406;shift.text=shift.text.replace('하루만 더 버티면','남은 밤을 계속 버티면');
tune('S15408','새벽 직전 마지막 개방',
 '수문이 몇 뼘씩 움직이자 마지막 작은 배의 선주가 통항을 요청했다. 하류의 목재 방벽은 물살을 겨우 견디고 있었고 작업자들은 밤샘으로 지쳐 있었다. 느리게 한 척씩 통과시키거나, 위험을 감수하고 크게 열거나, 오늘은 닫고 다음 날 다시 고칠 수 있다. 그날 밤의 비용과 피해는 다음 계약에서도 사라지지 않는다.',[
 auto('하류에 알리고 작은 배 한 척씩 제한적으로 통과시킨다','일부 선박은 기회를 놓쳤지만 하류 주민의 안전과 작업 기록을 지켰다.',{cor154Consult:true,cor154OpenBooks:true,cor154TestSafe:true,cor154EvacNotice:true},'B765'),
 auto('배를 한꺼번에 보내 통항 보상을 확보한다','금화와 운송 실적을 챙겼지만 무리한 개방으로 하류 방벽과 작업자의 안전을 위협했다.',{cor154Shipping:true,cor154Business:true,cor154Rush:true,cor154TestRisk:true},'B765',6),
 auto('문을 닫고 다음 날 보수를 이어 가기로 한다','선주는 손실을 감수해야 했지만 무리한 시험을 멈춰 추가 사고를 막았다.',{cor154ModestLife:true,cor154Consult:true,cor154Delay:true},'B766')
]);
// Remove obsolete investigation subplots from chapter bones, keep previously approved outcome IDs.
tune('S156B04','빈자리에서 다시 맞춘 합주',
 '부두 공연을 앞둔 마지막 합주에서 두 연주자의 박자가 어긋났다. 함께 연습해 서로의 음을 맞출지, 악사에게 일당을 공정하게 나눌지, 후원자의 높은 계약금을 받고 한 사람의 이름만 무대에 올릴지 결정해야 한다.',[
 auto('악사 모두의 일당과 무대 역할을 함께 확인한다','연주자들은 다음 합주에 안심하고 참여했지만 비용을 줄일 여지는 적어졌다.',{cor156B4_fair:true},'B803'),
 auto('편곡을 나누어 맡고 마지막 합주를 반복한다','곡의 빈틈이 채워지고 작은 실수들을 공연 전에 바로잡았다.',{cor156B4_craft:true},'B803'),
 auto('높은 후원금을 받고 공연 수익을 독점한다','당장의 계약금은 늘었지만 함께 무대를 준비한 사람들의 신뢰를 잃었다.',{cor156B4_exploit:true},'B803',4)
]);
tune('S157T05','눈길 위에 다시 매겨진 값',
 '초소 납품을 위해 운송해 온 물자에 다른 상인이 더 높은 가격을 제시했다. 계약을 어기고 화물을 돌리면 돈은 남지만 물자를 기다리는 사람들은 겨울을 견뎌야 한다. 마부들은 위험한 길을 다시 건너기 전에 지급과 안전을 함께 확정해 달라고 요구한다.',[
 auto('마부와 약속을 지키며 물자를 초소로 운송한다','동행인에게 지급할 대가를 마련하고 수령자를 찾아 계약을 지켰다.',{cor157T5_rescue:true,cor157T5_deliver:true},'S157T06'),
 auto('실물과 납품 수량을 대조하고 안전한 우회로를 택한다','길은 멀어졌지만 초소에 보낼 물자와 동행인의 안전을 함께 확인했다.',{cor157T5_safe:true,cor157T5_deliver:true},'S157T06'),
 auto('웃돈을 받고 계약 물자를 사적으로 돌린다','금화는 얻었지만 초소의 납품 계약과 동행인의 신뢰를 훼손했다.',{cor157T5_smuggle:true},'S157T06',8)
]);
tune('S157R04','병상 사이의 교대',
 '쉼터의 환자들은 차도가 제각각이었다. 열이 떨어진 사람도 곧바로 길을 나설 수 없고, 담당자가 쉬지 못하면 다음 환자의 처치가 위험해진다. 외부의 새로운 소문을 쫓기보다 이곳에 남은 사람들의 회복과 간병을 어떻게 이어 갈지 결정해야 한다.',[
 auto('남은 간병인에게 역할을 나누고 교대를 확보한다','치료진이 한 사람에게 몰리지 않아 다음 환자도 맞을 수 있게 됐다.',{cor157R4_team:true},'C723'),
 auto('숙련자에게 중증 환자의 처치를 배우고 확인받는다','무리하게 혼자 치료하지 않고 필요한 기술을 실제 현장에서 익혔다.',{cor157R4_skill:true},'C723'),
 auto('보호자에게 회복 후유증과 대기 순서를 설명한다','환자와 가족이 차도가 더딘 사람을 함께 돌볼 준비를 했다.',{cor157R4_care:true},'C723')
]);
tune('S157V01','돌아온 사람에게 남은 권리',
 '전사로 기록된 주민이 살아 돌아왔다. 그러나 그는 자신의 과거와 거처가 공개되는 것을 원하지 않는다. 가족의 배급 권리와 행정 기록의 정확성을 회복하는 일은 중요하지만 당사자의 사생활까지 마음대로 드러낼 권리는 누구에게도 없다. 지금 확인할 것은 범인이 아니라 권리를 회복할 방법이다.',EVENT_MAP.S157V01.choices);
// Explicitly do not interpolate unrelated interludes into B2's single night.
const previousSelect=cor150SelectMain;
cor150SelectMain=function(storyId){
 const result=previousSelect(storyId);
 if(result&&storyId==='B-gate'&&state?.cor146?.story===storyId){
  state.cor173Night={startDay:state.days,concluded:false};
  if(state.cor170)state.cor170.enabled=false;
  commit();
 }
 return result;
};
const previousNext=nextEvent;
nextEvent=function(){
 const isNight=state?.cor146?.story==='B-gate'&&state?.cor173Night&&!state.cor173Night.concluded;
 const before=isNight?{day:state.days,event:state.event,pending:state.pending?.next}:null;
 const result=previousNext();
 if(!isNight||!state||state.status!=='active')return result;
 const after=state.event;
 const storyScene=/^(B76[0-6]|S154(?:0[1-8]|E[1-5]))$/.test(after);
 // Internal beats within one night are not separate calendar days.
 if(storyScene&&state.days!==state.cor173Night.startDay){state.days=state.cor173Night.startDay;commit();renderGame();}
 if(after==='V100'&&before.event!==after&&!state.travel?.storyNext){
  state.days=Math.max(state.days,state.cor173Night.startDay+1);
  state.cor173Night.concluded=true;commit();renderGame();
 }
 return result;
};
const oldRender=renderGame;
renderGame=function(){oldRender();if(state?.cor173Night&&!state.cor173Night.concluded&&state.cor146?.story==='B-gate'&&state.event!=='V100'){
 const line=document.querySelector('#hero-origin');if(line)line.title='「닫힌 수문의 밤」은 한밤의 연속된 작업이다. 장면 전환은 별도 날짜로 계산되지 않는다.';
}};
const el=document.querySelector('#screen-title .hero .tiny');if(el)el.textContent='v0.0.173 · 메인 15편 · 승인 초록/진행 정합성 1차 교정';
window.__COR173_AUDIT__=()=>({version:VERSION,stories:Object.fromEntries(Object.entries(COR146_STORIES).map(([r,v])=>[r,v.map(s=>s.id)])),night:state?.cor173Night||null,day:state?.days||null,breakEnabled:state?.cor170?.enabled??null,events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length,audit:audit()});
})();
