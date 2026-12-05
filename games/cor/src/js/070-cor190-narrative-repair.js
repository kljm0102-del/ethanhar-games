
/* COR v0.0.191 — narrative-first repair of B5, no EH canon edits. */
(function(){
'use strict';
const ID='B-black-sails', PREFIX='P172B';
const sceneNames=[
 '호송 계약서의 마지막 줄','검은 돛이 나타난 아침','피 묻은 갑판','물이 갈라지는 곳',
 '흔들리는 밧줄 위에서','남겨진 사람과 떠내려간 상자','검은 돛의 제안',
 '되돌릴 수 없는 항로','선상 결전','돌아온 배, 남은 이름'
];
const stageText=[
 `부두에는 새벽 물안개가 내려앉아 있었다. 출항을 기다리는 호송선 곁으로 짐꾼들이 밧줄을 당겼고, 갑판 아래에서는 아직도 나무를 두드리는 소리가 났다. 배가 완전히 준비되지 않았다는 뜻이었다.\n\n호송 책임자는 계약서를 펼쳐 보였다. 밀봉된 화물, 항해에 필요한 선원, 그리고 돌아오지 못할 경우 누구에게 소식을 전할지까지 적혀 있었다. 조타수는 조류가 바뀌는 시각을 손가락으로 가리켰다. “오늘 나가면 얕은 수로를 피해 갈 수 있습니다. 늦으면 저쪽 물길에 밀릴 겁니다.”\n\n계약서 맨 아래에는 작은 빈칸이 남아 있었다. 당신의 서명을 기다리는 자리였다.`,
 `물이 좁아지는 지점에서 뱃전 너머로 검은 돛이 솟았다. 처음에는 지나가는 배처럼 보였지만, 그 선박은 바람을 등지고 갑자기 방향을 꺾었다. 조타수가 고함쳤다. “충돌합니다! 오른쪽 줄을 끊으세요!”\n\n철제 갈고리가 난간을 긁고 올라왔다. 선원들이 밧줄에 매달려 버티는 동안 첫 번째 습격자가 갑판으로 뛰어들었다. 멀리서 화물을 실은 작은 배가 떨어져 나가는 것이 보였다. 선원의 비명과 나무가 부서지는 소리 사이에서, 물러서면 누군가를 빼앗기게 된다는 사실만큼은 분명했다.`,
 `갈고리를 떼어 낸 뒤에야 갑판의 피해가 눈에 들어왔다. 부상자는 돛대 뒤에 기대 있었고, 동료 한 명은 사라진 선원들의 이름을 떨리는 목소리로 불렀다. 물에 젖은 화물 명세서는 절반쯤 찢어져 있었다.\n\n호송 책임자는 적선이 멀어지는 방향을 가리켰다. “지금 쫓으면 따라붙을 수 있습니다.” 조타수는 피가 배어 나오는 선원의 소매를 붙잡았다. “하지만 이 사람을 지금 묶어 주지 않으면 다음 물살을 버티지 못해요.”\n\n당신은 두 사람을 번갈아 보았다. 어떤 선택을 하든, 다른 쪽에서는 시간을 잃게 된다.`,
 `큰 호송선은 암초가 드러난 좁은 물길 앞에서 멈췄다. 적선은 그 사이를 이미 빠져나가고 있었다. 조타수가 작은 추격정의 바닥을 두드렸다. “이 배라면 통과할 수 있지만 짐과 사람을 다 태우지는 못합니다.”\n\n그는 물빛이 검게 깊어지는 바깥 수로와, 바위 끝이 수면 아래를 할퀴는 안쪽 지름길을 차례로 가리켰다. 빠른 쪽이 반드시 살아 돌아오는 길은 아니었다.`,
 `추격정이 적선의 후미에 닿자 바닷물이 한 번에 두 배 사이로 밀려들었다. 밧줄이 팽팽해지고, 저쪽 선원들이 서로에게 고함을 질렀다. 누군가 칼로 매듭을 끊으려 했다.\n\n앞서 빼앗긴 호송선의 물건이 갑판 아래로 내려가는 것이 보였다. 당신이 난간을 넘어서는 순간, 저쪽에서도 무기를 든 사람이 달려왔다. 이 싸움은 화물만의 문제가 아니었다.`,
 `짧은 충돌이 끝나자 바다는 마치 아무 일도 없었던 것처럼 배들을 멀리 밀어 냈다. 나무 상자 몇 개는 물에 떠 있었고, 뒤집힌 작은 배에서는 누군가 구조를 요청했다. 검은 돛의 주력선은 다시 속도를 내고 있었다.\n\n호송 책임자는 물에 떠 있는 계약 화물을 바라봤다. 조타수는 구조를 요청하는 목소리에 고개를 돌렸다. “둘 다 붙잡을 시간은 없습니다.”\n\n물살은 누구의 결정을 기다려 주지 않았다.`,
 `해가 낮아지자 검은 돛에서 작은 깃발이 올라왔다. 잠시 뒤 물 위로 봉한 주머니가 떠내려왔다. 그 안에는 금화 한 줌과 짧은 쪽지가 들어 있었다.\n\n약탈선장은 일부 화물을 돌려주겠다며 추격을 그만두라고 제안했다. 하지만 쪽지에는 붙잡힌 선원들의 이름이 없었다. 조타수는 문장을 한 번 읽고 찢어 버리려 했다. “저 사람 말을 믿으면 다음에 누구를 잃을지 모릅니다.”\n\n그럴듯한 거래는 때로 칼보다 위험했다.`,
 `적선이 마지막 좁은 물길을 향했다. 당신의 배에서는 고장 난 키를 붙잡은 선원이 이를 악물었다. 조금 더 밀어붙이면 적선에 닿을 수 있다. 반대로 지금 뱃머리를 돌리면 아직 살아 있는 사람과 남은 화물을 지킬 수도 있다.\n\n호송 책임자는 더 이상 명령하지 않았다. “이제는 선택해야 합니다. 뭘 되찾으려는 겁니까? 사람입니까, 물건입니까, 아니면 약탈선장입니까?”\n\n멀어지는 검은 돛 아래에서 누군가가 난간을 붙잡고 있는 모습이 작게 보였다.`,
 `파도가 갑판을 비스듬히 들이쳤다. 적선의 사다리가 선체에 부딪힐 때마다 부서진 나무 조각이 튀었다. 약탈선장은 남은 선원을 방패처럼 세우려다 당신의 접근을 보고 물러섰다.\n\n당신의 뒤에서는 호송선 선원들이 추격정의 밧줄을 붙잡고 있었다. 이미 부서진 배를 더 망가뜨릴 수는 없었다. 사람을 살리면서 싸워야 한다. 물러설 길을 잃으면 전투에서 이겨도 돌아갈 배가 남지 않을 것이다.`,
 `항구의 밧줄이 선체에 닿자, 부두에 서 있던 사람들은 먼저 배의 깃발을 보았다. 그리고 하나씩, 돌아온 사람들의 얼굴을 세었다. 누군가는 가족을 찾았고 누군가는 빈자리 앞에서 말을 잃었다.\n\n호송 책임자는 젖은 계약서와 남은 화물 명세서를 책상에 펼쳤다. 잃은 것과 지킨 것을 같은 줄에 적을 수는 없었다. 당신은 그날 바다에서 내린 선택들이 누구에게 어떤 몫으로 남았는지 마주해야 한다.`
];
const replies={
 1:[`호송 책임자는 계약서에 선원의 안전을 우선한다는 문장을 추가했다. 조타수는 그 말을 듣고서야 항로에 표시된 암초를 하나씩 짚어 주었다. 부두에서는 마지막 짐의 무게를 재기 시작했다.`,`계약금과 화물의 인수 조건을 확인한 뒤 서명했다. 책임자는 손가락으로 대금 항목을 짚었지만, 조타수는 여전히 선원 수가 빠듯하다고 말했다. 선원 수를 다시 세는 동안 그의 표정은 굳어 있었다.`],
 3:[`부상자의 팔을 묶는 동안 적선의 돛이 작아졌다. 피를 멈춘 선원은 고통을 참으며 남은 사람들의 이름을 불렀다. 살아 있는 사람을 지킨 대신 추격할 거리는 벌어졌다.`,`키를 돌려 추격 방향을 잡자 선원들이 돛을 끌어올렸다. 적선을 놓치지 않았지만 부상자 곁에는 아직 손이 부족했다. 당신은 그들이 견뎌 주기를 바라며 물길을 살폈다.`],
 4:[`조타수는 깊은 수로에서 바람을 읽고 우회했다. 적선은 잠시 멀어졌지만 추격정의 바닥에는 물이 거의 차지 않았다.`,`추격정이 얕은 물길로 뛰어들자 선체 밑에서 돌 긁는 소리가 울렸다. 거리는 좁혀졌으나 조타수는 바닥이 한 번 더 부딪히면 돌아갈 수 없다고 경고했다.`],
 6:[`구조한 선원은 물을 토해 낸 뒤 당신의 손목을 놓지 않았다. 떠내려간 상자들은 저 멀리 흩어졌지만, 적어도 한 명의 이름을 빈칸에 적지 않아도 됐다.`,`갈고리로 끌어올린 상자의 봉인은 훼손되지 않았다. 그러나 구조 신호를 보내던 목소리는 점점 작아졌다. 남은 선원들이 아무 말 없이 그쪽 바다를 바라봤다.`,`돛을 올려 적선을 따라붙었다. 멀어진 뒤편에는 사람과 상자가 함께 남았다. 조타수는 아무 말도 하지 않았지만, 망설임 없이 잡아당긴 밧줄에 손이 다쳤다.`,`사람들이 놓친 상자에서 값비싼 물건을 챙겨 숨겼다. 동료들이 구조를 요청하는 동안 당신의 외투 안쪽은 무거워졌다. 그 무게가 어떤 사람의 부재에서 비롯됐는지 알 수 있었다.`],
 7:[`주머니를 물에 던져 버렸다. 약탈선장의 깃발이 내려갔고, 저쪽 배에서는 무기를 든 사람들이 난간으로 몰려왔다.`,`조타수를 옆에 두고 돌려받을 사람과 화물의 명단을 요구했다. 약탈선장은 화물은 말했지만 선원의 이름에는 끝내 답하지 않았다.`,`금화를 숨기자 호송 책임자는 돌려받은 물건의 수량이 왜 맞지 않는지 물었다. 당신은 그 질문에 답하지 않았다. 뒤쪽 갑판에서는 구조된 선원이 동료를 찾고 있었다.`],
 8:[`선원들이 남은 줄과 갈고리를 묶었다. 다친 사람이 물러날 자리부터 확보하자 조타수는 당신에게 짧게 고개를 끄덕였다. 검은 돛이 가까워졌다.`,`키를 돌려 항구 쪽으로 뱃머리를 잡았다. 남은 선원들은 살아 돌아갈 수 있었지만, 배 아래의 빈 화물칸과 사라진 이름들이 발목을 붙잡았다.`,`상자를 실은 뒤 추격을 멈췄다. 계약에서 돌려받을 수 있는 몫은 남았지만, 적선에 갇힌 사람들이 어디로 갔는지 확인할 길은 멀어졌다.`]
};
const code = (n)=>PREFIX+String(n).padStart(2,'0');
for(let n=1;n<=10;n++){
 const ev=EVENT_MAP[code(n)];if(!ev)throw Error('COR190 B5 missing '+code(n));
 ev.title=sceneNames[n-1];ev.text=stageText[n-1];
 if(replies[n]){
  if(replies[n].length!==ev.choices.length)throw Error('COR190 choice drift '+n);
  ev.choices.forEach((c,i)=>{c.result=replies[n][i];});
 }
 if(n===10){ev.choices[0].text='돌아온 사람들과 남은 이야기를 마주한다';ev.choices[0].result='부두 위의 장부가 덮였다. 그러나 사람들의 얼굴에 남은 그날의 기억은 쉽게 지워지지 않았다.';}
}
function isB5(){return !!state?.cor146?.story&&state.cor146.story===ID;}
function verdict(){
 const x=state?.cor172||{},d=x.decisions||{},b=x.battles||{};
 if(d[7]==='loot'&&d[6]==='exploit')return 'B2';
 if(d[8]==='retreat')return 'N2';
 if(d[8]==='recover')return 'N1';
 if(b[9]==='victory'&&d[3]==='rescue'&&d[6]==='rescue'&&d[7]!=='loot')return 'T';
 if(b[9]==='victory')return 'N1';
 return 'B1';
}
const EPILOGUES={
 T:{title:'파도를 가른 추격자',story:`돌아온 선원들이 줄지어 배에서 내렸다. 서로의 어깨에 손을 얹은 사람들이 부두를 걸어 나갈 때, 기다리던 가족들의 울음과 웃음이 뒤섞였다.\n\n약탈선장은 더는 그날의 사람들을 붙잡아 둘 수 없었다. 하지만 바다에 잠긴 화물과 수리해야 할 배는 남았다. 호송 책임자는 손실 명세서 끝에 당신의 이름을 적으며 말했다. “값을 매길 수 있는 것과 없는 것을 구별해 주셨군요.”\n\n당신은 배가 다시 물에 뜰 때까지 부두에 머물렀다. 검은 돛은 사라졌지만, 이 항해를 함께 건넌 사람들은 각자의 삶으로 돌아갔다.`},
 N1:{title:'되찾은 화물',story:`회수한 화물은 부두 창고에 쌓였다. 봉인을 확인한 상인은 계약의 일부가 지켜졌다며 안도의 숨을 내쉬었다. 그러나 호송 책임자의 명부에는 아직 지워지지 않은 이름들이 있었다.\n\n바다에서 되찾은 것은 분명했다. 그 대신 되찾지 못한 것도 있었다. 당신은 보상 장부에 서명했고, 빈자리 곁에서 기다리던 가족의 시선을 오래 피할 수 없었다.\n\n추격을 멈춘 순간의 판단은 항구에 남았다. 사람들이 그날을 어떻게 기억할지는 당신 혼자 정할 수 없었다.`},
 N2:{title:'돌아온 선원들',story:`배는 손상된 돛을 낮춘 채 항구에 들어왔다. 계약 화물의 상당 부분은 돌아오지 못했지만, 살아남은 선원들은 서로 부축하며 땅을 밟았다.\n\n호송 책임자는 손실액을 계산하는 상인 앞에서 먼저 선원들의 임금을 지급하겠다고 말했다. 누군가는 그것이 어리석은 선택이었다고 했고, 다른 누군가는 오늘 돌아온 얼굴들을 바라보았다.\n\n당신은 물에 젖은 외투를 말리며 생각했다. 놓친 배가 있었지만, 돌려보낸 사람도 있었다.`},
 B1:{title:'가라앉은 호송선',story:`부두에 돌아온 것은 멀쩡한 배가 아니었다. 파도에 부서진 널빤지와 젖은 명부가 먼저 닿았다. 호송 책임자는 빈 이름들 앞에서 펜을 들지 못했다.\n\n추격은 끝났지만 바다는 잃은 화물을 돌려주지 않았다. 남겨진 사람들이 계약서를 펼칠 때마다 그날의 선택이 다시 이야기됐다.\n\n당신은 보상보다 먼저 책임을 물어야 하는 자리에 섰다. 승리했다고 말할 수 없는 항해였다.`},
 B2:{title:'검은 돛 아래의 몫',story:`부두 창고의 작은 상자 안에는 남몰래 받은 금화가 남아 있었다. 당신은 자신의 몫을 지킬 수 있었지만, 다른 사람들의 장부에는 설명할 수 없는 공백이 생겼다.\n\n돌아오지 않은 선원을 묻는 사람에게는 내놓을 답이 없었다. 약탈선과의 거래가 밖으로 드러날지 아직 알 수 없었으나, 그날 함께한 사람들은 당신이 무엇을 외면했는지 기억했다.\n\n당신의 손에 남은 금화는 무거웠다. 그것은 성공의 증표라기보다, 누구의 피해를 딛고 얻었는지를 잊지 못하게 하는 흔적이었다.`}
};
function b5Finish(){
 if(!isB5()||!state||state.status!=='active')return false;
 const outcome=verdict(),ep=EPILOGUES[outcome];const current=state;
 current.cor172??={code:'B',decisions:{},battles:{}};
 current.cor172.completed=true;current.cor172.episodeEnding=outcome;
 current.flags??={};current.flags.cor172BEnding=outcome;
 current.flags.cor42MainCompleted=true;current.flags.cor42MainRoute='B';current.flags.cor146StoryFinished=true;
 // A chapter's conclusion is not the end of the character's entire life.
 // Save exactly the prior authored outcome and allow an explicit life-ending choice.
 const ending='COR_B5_'+outcome;
 const body=ep.story+(current.cor193EpisodeRescues?.B?('\n\n'+window.COR193_RESCUE_B):'');
 current.cor192Closing={key:'B-black-sails',title:ep.title,body,ending,source:code(10),ack:false,cor227FinalResult:current.pending?.result||''};
 current.pending=null;current.combat=null;
 const travel=cor16Travel();travel.storyNext=null;travel.mode=null;travel.activeEvent=null;travel.activeThread=null;travel.cor223PreviousScene=code(10);
 current.event='V100';
 if(!commit())return false;
 renderGame();return true;
}

const priorSelect=cor150SelectMain;
cor150SelectMain=function(storyId){
 const ok=priorSelect(storyId);
 if(ok&&storyId===ID&&state?.flags?.prologueViewed===false&&state.event==='V100'&&state.travel?.storyNext===code(1)){
  // Start with the story itself; relocate the allowed pre-departure pause to after the contract scene.
  state.event=code(1);state.travel.storyNext=null;
  const prep=state.cor175;if(prep){prep.activeKey=null;prep.resume=null;prep.used=(prep.used||[]).filter(k=>k!=='N_B5_PRE');}
  state.cor190PrepareAfterContract=true;
  commit();showPrologue();
 }
 return ok;
};
const priorNext=nextEvent;
nextEvent=function(){
 if(isB5()&&state?.event===code(10)&&state.pending&&!state.combat)return b5Finish();
 const prepare=isB5()&&state?.event===code(1)&&state.pending?.next===code(2)&&state.cor190PrepareAfterContract;
 const run=state?.runId;
 const ret=priorNext();
 if(prepare&&state&&state.runId===run&&state.status==='active'&&(state.event===code(2)||(state.event==='V100'&&state.travel?.storyNext===code(2)))&&!state.pending&&!state.combat){
  const c=state.cor175;if(c){c.activeKey='N_B5_PRE';c.resume=code(2);if(!c.used.includes('N_B5_PRE'))c.used.push('N_B5_PRE');}
  const tr=cor16Travel();tr.storyNext=code(2);tr.mode=null;tr.activeEvent=null;tr.activeThread=null;
  state.event='V100';delete state.cor190PrepareAfterContract;
  commit();renderGame();
 }
 // Once the ship leaves, the chase is continuous. Never interrupt it with a generic town hub.
 if(isB5()&&state?.status==='active'&&state.event==='V100'&&state.travel?.storyNext?.startsWith(PREFIX)
    &&!state.cor175?.activeKey&&!state.cor165?.activeSide){
  return cor16Resume('story');
 }
 return ret;
};
// The approved B5 sea chase remains continuous after departure; the system may arrange a short preparation interval beforehand.
const oldNarrative=cor17NarrativeForEvent;
cor17NarrativeForEvent=function(ev){
 if(isB5()&&ev?.id===code(10))return stageText[9];
 return oldNarrative(ev);
};
const oldPrologue=showPrologue;
showPrologue=function(){
 const result=oldPrologue();
 if(!isB5()||state?.flags?.prologueViewed!==false)return result;
 const target=$('prologue-text');if(!target)return result;
 const parts=[
 `발트하펜에 도착한 날, 당신은 부두에서 소란을 들었다. 돌아와야 할 호송선의 소식이 끊겼고, 이번에는 새 배가 그 항로로 나갈 사람을 구하고 있었다.`,
 `당신은 처음부터 약탈선을 쫓으려던 사람이 아니었다. 저마다의 일을 찾아 이곳에 왔다. 하지만 부두에는 가족을 기다리는 사람과 항해를 망설이는 선원들이 함께 모여 있었다.`,
 `호송 책임자는 빈 계약서를 내밀었다. “돈만 벌자고 부르는 게 아닙니다. 배에 탄 사람들을 살아 돌아오게 해야 합니다.” 조타수는 별말 없이 바닷물에 젖은 항로도를 펼쳤다.`,
 `당신은 바다를 아직 보지 못한 사람처럼 잠시 망설였다. 검은 돛은 소문 속의 이름에 지나지 않았다. 그러나 누군가가 그 소문을 따라 나서야 한다는 사실은 분명했다.`,
 `출항을 알리는 종이 한 번 울렸다. 당신이 무엇을 지키고 돌아올지는 아직 정해지지 않았다.`
 ];
 target.replaceChildren();for(const p of parts){const node=document.createElement('p');node.className='story-narration';node.textContent=p;target.appendChild(node);}
 $('prologue-title').textContent='출항을 알리는 종';
 const b=$('btn-cor97-skip-prologue');if(b){b.hidden=false;b.textContent='호송선에 오른다';b.disabled=false;}
 const begin=$('btn-enter-world');if(begin){begin.textContent='조작법을 먼저 익힌다';begin.disabled=false;}
 return result;
};
// Keep prologue mandatory for new adventures. Existing saved characters remain unaffected.
const oldStart=startRun;
startRun=function(){const skip=$('cor161-skip');if(skip)skip.checked=false;const result=oldStart();if(isB5()&&state?.flags?.prologueViewed===false){const b=$('btn-cor97-skip-prologue');if(b){b.hidden=false;b.textContent='호송선에 오른다';}const t=$('btn-enter-world');if(t)t.textContent='조작법을 먼저 익힌다';}return result;};
const oldCreation=cor150FixCreationCopy;
cor150FixCreationCopy=function(){const v=oldCreation();const w=$('cor161-skip-wrap');if(w)w.hidden=true;return v;};
const oldChoice=addChoice;
addChoice=function(container,title,stat,diff,onClick){
 const button=document.createElement('button');button.type='button';button.className='choice';
 const b=document.createElement('b');b.textContent=title;button.appendChild(b);
 if(stat&&LABEL[stat]){const meta=document.createElement('span');const chance=randChance(stat,diff,title);meta.textContent=LABEL[stat]+' 판정 · '+(Number.isFinite(chance.pct)?chance.pct+'%':'결과는 선택 후 확인');button.append(meta);}
 button.onclick=onClick;container.append(button);
};
const oldChanges=changesMarkup;
changesMarkup=function(rows){return oldChanges((rows||[]).filter(r=>r&&((r.description!=null&&r.description!=='')||(r.from!=null&&r.to!=null&&Number.isFinite(r.from)&&Number.isFinite(r.to)))));};
const oldHubNarrative=cor16Narrative;
cor16Narrative=function(){
 if(state?.event==='V100'&&isB5())return `부두를 떠나기 전, 호송 책임자가 마지막 짐을 점검한다. 조타수는 물때를 살피며 선원들에게 필요한 일을 나누어 맡긴다. 준비가 끝나면 다시 출항을 재촉할 것이다.`;
 if(state?.event==='V100'){
  return state.route==='B'?'흐린 하늘 아래 선착장이 붐빈다. 젖은 밧줄 냄새가 바람을 타고 오고, 항해를 앞둔 사람들이 빠진 짐이 없는지 확인한다.'
   :state.route==='C'?'산길에는 흩날리던 눈이 잦아들었다. 길잡이들은 흔들린 표지석을 살피고, 피곤한 동행은 잠시 불가에서 쉬어 간다.'
   :'길목의 장터가 천천히 문을 연다. 먼 길에서 돌아온 이들과 이제 길을 나설 사람들이 지나가며 서로의 소식을 묻는다.';
 }
 return oldHubNarrative();
};
const oldRender=renderGame;
renderGame=function(){
 const result=oldRender();if(!state||state.status!=='active'||state.flags?.prologueViewed===false)return result;
 const list=$('choice-list');if(!list)return result;
 if(isB5()){
  if(state.event.startsWith(PREFIX)){
   const num=Number(state.event.slice(-2));
   if(num>=1&&num<=10){$('scene-title').textContent=sceneNames[num-1];}
  }
  if(state.event==='V100'){
   const h=$('scene-title');if(h)h.textContent='출항을 기다리는 부두';
   // No direct travel/exits while an unfinished side story is active.
   for(const node of list.querySelectorAll('.cor167-connected-move,.cor62-move,.cor60-move,.cor61-move,.cor161-life-menu'))node.remove();
  }
 }
 const label=list.querySelector('.cor16-hub-label');if(label)label.textContent=state.route==='B'?'길목의 사람들':'여정에서 만난 사람들';
 if(state.event==='V100'&&!isB5())$('scene-title').textContent=state.route==='C'?'눈길의 쉼터':state.route==='A'?'장터와 길목':'다음 항해를 기다리며';
 for(const button of list.querySelectorAll('.cor167-connected-move')){const h=button.querySelector('span');if(h)h.textContent='길을 따라 움직인다';}
 for(const b of list.querySelectorAll('button.cor165-advance')){const h=b.querySelector('span');if(h)h.remove();const main=b.querySelector('b');if(main)main.textContent='주변에서 들려온 소식을 살핀다';} 
 for(const elem of list.querySelectorAll('.cor16-travel-note')){
  const txt=elem.textContent||'';
  if(/사건과 서브의 종류|무작위|막간|서브스토리|시스템|본편은 상황/.test(txt)){
   elem.textContent=isB5()?'조타수가 항로도를 접었다. 아직 떠나지 않은 배들 사이로 종소리가 울린다.':'낯선 길목에서 잠시 머물자, 저마다의 사연을 지닌 사람들이 지나간다.';
  }
 }
 for(const btn of list.querySelectorAll('button.cor165-advance')){
  const b=btn.querySelector('b'),t=btn.querySelector('span');
  if(b)b.textContent=isB5()?'부두의 다음 소식을 듣는다':'길에서 다음 일을 마주한다';
  if(t)t.remove();
 }
 // Story-thread lock: once entered, the next authored scene must run before any unrelated movement or other story.
 if(state?.cor165?.activeSide&&state.event==='V100'){
  for(const node of list.querySelectorAll('button:not(.cor165-advance),details,section.cor161-hub'))node.remove();
 }
 const step=$('run-step');if(step&&isB5())step.textContent='발트하펜 · '+state.days+'번째 행보';
 return result;
};
// Avoid exposing internal source tags in the journal and reward messages.
const oldLog=logText;
logText=function(raw){
 let msg=String(raw??'');
 msg=msg.replace(/^\[서브스토리 (?:중간|최종) (?:추가 )?보상\] ([^（(]+?)(?: 획득)? \(.*$/, '의뢰를 도운 답례로 $1을(를) 건네받았다.');
 if(/^\[(?:준비 시간|자유 활동|여정)\]/.test(msg)&&/(?:막간|무작위|본편|자유 활동|지역 활동)/.test(msg))return;
 return oldLog(msg);
};
// A free roadside encounter should still give the player a reason to care.
const mail=EVENT_MAP.P109012;if(mail){
 mail.title='흐린 봉투 두 장';
 mail.text='강가의 역참에서 돌아서려던 순간, 서기가 당신을 불렀다. 며칠째 비가 내려 하류 나루터의 목재 다리가 흔들리고 있었다. 역참에는 이름이 같은 두 사람 앞으로 온 봉투가 있었는데, 하나는 다리의 파손을 알리는 급보였고 다른 하나는 운송 대금에 관한 서류였다. 잘못 전하면 위험을 모른 채 수레가 길을 나설 수 있다. 봉투를 뜯지 않고도 주소와 발신지를 대조할 수 있을까?';
 if(mail.choices?.length>=2){
  mail.choices[0].success='발신지의 도장과 주소를 차근차근 비교해 경고문을 나루터 관리인에게 먼저 전달했다. 그가 작은 종을 치자 막 출발하려던 수레가 멈췄다. 대금 서류도 정확한 상인에게 돌아갔다.';
  mail.choices[0].fail='봉투의 필체와 번진 주소만으로는 수취인을 확신할 수 없었다. 당신은 전달을 멈추고 역참 서기에게 재확인을 요청했다. 출발을 늦춘 수레가 불평했지만 잘못된 경고를 보내는 일은 피했다.';
  mail.choices[1].text='주소를 재확인하고 나루터에 위험을 먼저 알린다';
  mail.choices[1].result='서기는 다리 관리인에게 사람을 보내 출발을 늦추게 했다. 손에 있던 봉투는 수취인을 정확히 확인한 다음 전달하기로 했다.';
 }
}
// Contrast independent of light/dark modes for action buttons.
const style=document.createElement('style');style.id='cor190-readable-actions';style.textContent=`
 #choice-list button.choice,#choice-list .roll-panel button,#choice-list .cor22-actions button,
 #choice-list button.ghost,#choice-list button.primary {opacity:1!important;visibility:visible!important;}
 #choice-list button.choice b,#choice-list button.choice span {color:inherit!important;opacity:1!important;}
 ${OFFICE_BUILD ? '#choice-list button.choice {background:#ffffff!important;color:#171717!important;border:1px solid #666!important;} #choice-list button.choice:hover {background:#eee!important;}' : '#choice-list button.choice {background:#23313f!important;color:#f7f7f7!important;border:1px solid #7795ac!important;} #choice-list button.choice:hover {background:#344b5d!important;}'}
 #choice-list .roll-panel,#choice-list .cor22-actions {position:relative;z-index:1;}
 #choice-list .cor22-actions button {min-height:44px;}
 ${OFFICE_BUILD ? 'body.office-mode #screen-game #side-panel,body.office-mode #screen-game #side-panel .panel,body.office-mode #screen-game #side-panel .panel * {color:#171717!important;} body.office-mode #screen-game #side-panel .panel {background:#fff!important;border:1px solid #999!important;} body.office-mode #screen-game #side-panel button {background:#f5f5f5!important;border:1px solid #777!important;}' : ''}
  `;document.head.appendChild(style);
window.__COR190_QA__=()=>({version:VERSION,focus:ID,sceneTitles:Array.from({length:10},(_,i)=>EVENT_MAP[code(i+1)].title),sourceEnding:EVENT_MAP[code(10)].choices[0].next,ending:state?.cor172?.episodeEnding||null,counts:{events:EVENTS.length,items:ITEMS.length,normalEndings:Object.keys(ENDINGS).length},audit:audit()});
})();
