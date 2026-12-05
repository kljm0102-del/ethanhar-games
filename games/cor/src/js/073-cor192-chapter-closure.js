/* COR v0.0.192 candidate: display authored-story conclusions before any town hub.
   No approved outline or shared EH34 canon is edited. */
(function(){
'use strict';
const IDs={
 'A-water':['A755','A756'], 'A-seed':['A775','A776'], 'A-field':['A795','A796'],
 'A-windmill':['P172A10'], 'B-gate':['B765','B766'], 'B-credit':['B785','B786'],
 'B-song':['B805','B806'], 'C-trade':['C715','C716'], 'C-relief':['C725','C726'],
 'C-civic':['C735','C736'], 'C-last-wall':['P172C10']
};
// Original A1/B1/C1 already have distinct outcomes in their approved outlines.
const LEGACY_FINALS={'A-legacy':'Q164A10','B-legacy':'Q164B10','C-legacy':'Q16212'};
const LEGACY_NAMES={
 A:{T:'붉은 방패가 꺾인 새벽',N1:'검을 내려놓게 한 사람',N2:'창고 밖의 영웅',N3:'끝내 싸우지 않은 운송인',B1:'붉은 길의 지배자',B2:'빼앗긴 새벽'},
 B:{T:'철갑을 가른 물길',N1:'물과 맞선 기술자',N2:'배를 택한 사람',B1:'물난리의 부자',B2:'잠긴 이름'},
 C:{T:'검은 투구가 물러선 밤',N1:'검을 꺾었으나 문은 남았다',N2:'이름을 지키고 돌아온 자',B1:'검은 길을 판 자',B2:'눈 속의 두 번째 실종'}
};
// These nine story conclusions use only their established, authored themes.
// Branch-specific last action and actual recorded consequences are retained independently.
const authored={
 'A-water':{name:'다음 계절의 물길',title:'물길을 맡길 사람들',story:'밭에 물이 흐르기 시작하자 농가 사람들은 제방 곁에서 한동안 자리를 떠나지 않았다. 이 물길을 지키는 일은 오늘의 한 사람으로 끝나지 않는다. 누구와 기록을 나누었는지, 부족한 물자를 어떻게 설명했는지, 마지막에 어떤 책임을 맡았는지가 다음 계절의 출발점으로 남았다.\n\n당신이 지나온 길에는 이곳을 함께 고친 손길도, 아직 풀리지 않은 불만도 남아 있었다. 누구도 그날의 선택을 지워 주지는 않았다.'},
 'A-seed':{name:'씨앗을 남기는 사람들',title:'창고에 남은 씨앗',story:'창고 문이 다시 닫힐 때 사람들은 곡식 자루보다 먼저 내년 밭을 떠올렸다. 오늘 먹을 것을 남길지 내일 심을 것을 지킬지, 그 어려운 계산에는 저마다의 삶이 걸려 있었다.\n\n당신은 장부에 남은 숫자만으로 사람들의 허기와 걱정을 모두 설명할 수 없다는 사실을 배웠다. 그래도 함께 내린 결정은 다음 봄, 창고 문을 다시 여는 이들에게 전해질 것이다.'},
 'A-field':{name:'들판의 마지막 경계',title:'울타리 너머에도 봄은 온다',story:'마지막 순찰을 마친 사람들은 울타리가 부서진 자리와 새로 고친 자리를 함께 돌아보았다. 곡식을 지키는 일에는 사람과 가축의 안전이 걸려 있었고, 들판에 사는 짐승도 하룻밤 사이 사라지지 않았다.\n\n당신이 무엇을 막았고 무엇을 남겨 두었는지는 길을 걸었던 사람들의 기억에 남았다. 앞으로도 경계가 필요하겠지만 그날의 선택은 헛되이 지나가지 않았다.'},
 'B-gate':{name:'닫힌 수문의 밤',title:'물이 돌아온 자리',story:'수문 바깥의 물살이 다시 움직이자 일꾼들은 밤새 붙잡았던 손잡이에서 손을 뗐다. 누가 먼저 위험을 알렸는지, 누구에게 고된 교대가 돌아갔는지, 안전을 위해 어떤 일을 미루었는지는 아직 사람들의 이야기 속에 남아 있다.\n\n수문 하나가 열려도 도시의 모든 빚과 불만이 사라지는 것은 아니다. 당신이 내린 판단은 다음 당직자가 기록을 펼쳤을 때 다시 확인될 것이다.'},
 'B-credit':{name:'세 번째 장부의 빚',title:'마지막 장부의 빈칸',story:'장부를 덮은 뒤에도 상인들의 질문은 끝나지 않았다. 계약서의 서명과 실제로 옮겨진 화물, 돈을 내야 하는 사람과 그 일을 대신 떠안은 사람의 사정은 한 줄로 정리되지 않았다.\n\n당신이 모아 둔 기록은 적어도 무엇이 확인되었고 무엇이 여전히 다투어지는지를 구분하게 했다. 신용은 다시 쌓아야 하는 것이고, 오늘의 선택이 그 시작을 바꾸었다.'},
 'B-song':{name:'부두 끝에 남은 노래',title:'무대가 비운 자리',story:'노래가 끝나자 부두의 소음이 다시 돌아왔다. 잠시 같은 후렴을 부르던 사람들은 각자의 일을 찾아 흩어졌지만, 누가 무대를 마련했고 누가 그 대가를 치렀는지는 남았다.\n\n당신이 지킨 것은 공연의 한 순간일 수도, 앞으로 노래할 사람들의 자리일 수도 있다. 그 밤의 선택은 박수가 멎은 뒤에야 의미를 드러냈다.'},
 'C-trade':{name:'눈길의 보급 계약',title:'보급로에 남은 이름',story:'눈에 덮인 길 위로 다음 수레가 지나갔다. 초소에 필요한 물건은 실어 나르는 동안 여러 사람의 손을 거쳤다. 장부에는 숫자가 적혔지만 실제로 그 수레를 움직인 것은 추위 속에서 일한 사람들이었다.\n\n당신이 어떤 계약을 지키고 누구의 어려움을 들었는지는 다음 겨울에도 이 길을 걷는 사람들에게 영향을 남길 것이다.'},
 'C-relief':{name:'겨울의 약상자',title:'추위가 지나간 진료소',story:'진료소 문 앞의 발자국은 밤새 쌓인 눈에도 쉽게 지워지지 않았다. 약상자에 남은 것은 약병 몇 개와 기록뿐이었지만, 그 기록의 빈칸마다 누군가의 기다림이 있었다.\n\n당신은 모두를 한 번에 낫게 할 수 없었다. 누구를 먼저 돌보고 누구에게 도움을 청했는지가 사람들의 다음 겨울을 준비하는 방식으로 남았다.'},
 'C-civic':{name:'명부의 빈칸',title:'지워지지 않는 이름',story:'명부의 마지막 장을 넘기자, 잉크가 번진 자리와 다시 적은 이름들이 드러났다. 한 사람을 찾는 일과 그 사람에 관한 모든 소문을 사실로 확정하는 일은 다르다.\n\n당신이 확인한 사실은 적힌 대로 남았고, 알 수 없는 일은 여전히 빈칸이었다. 사람들은 그 명부를 나누어 읽으며 서로의 기억을 다시 물을 수 있게 되었다.'}
};
// The five A5/C5 outcome names and causal requirements are taken from the APPROVED v03 outline.
const combatEndings={
 A:{
  T:['풍차가 다시 도는 날','우두머리가 쓰러지고 위험한 통로가 막히자 탐사대는 지상으로 돌아왔다. 곡물과 저장실 일부를 잃었고, 풍차를 다시 돌리기까지 수리와 시간이 필요했다. 그러나 돌아온 일꾼들은 서로의 이름을 부르며 무너진 문밖으로 나왔다. 승리는 아무 대가도 치르지 않은 날이 아니었다.'],
  N1:['닫힌 지하의 문','깊은 굴의 우두머리를 끝내 처리하지 못했지만, 위험한 통로는 막았다. 당장의 습격을 피한 주민들은 안도의 숨을 쉬었고 풍차는 당분간 문을 닫았다. 안에 남은 어둠을 완전히 없앴다고 말할 수는 없었다.'],
  N2:['곡물보다 무거운 것','무너지는 시설과 곡물을 뒤로하고 사람들을 먼저 끌어냈다. 창고의 손실을 확인한 관리인은 침묵했지만, 밖에서 서로를 붙드는 일꾼들은 살아 있었다. 당신은 지키지 못한 것과 지킨 것을 같은 무게로 셀 수 없었다.'],
  B1:['무너진 풍차','무리한 돌파 끝에 풍차 아래 구조물이 무너졌다. 잃은 사람과 시설의 피해를 확인하는 일은 전투가 멎은 뒤에도 이어졌다. 누구도 그날의 판단을 간단한 승리로 기록할 수 없었다.\n\n지상으로 올라온 사람들은 곡물 자루 대신 무너진 지지목을 옮겼다. 늦게 돌아온 이들을 세는 동안 관리인은 누구에게 먼저 소식을 전해야 할지 묻지 못했다. 당신이 보고 온 어둠은 땅 아래에만 남은 것이 아니었다.'],
  B2:['어둠에서 건진 금화','탐사에서 챙긴 개인의 이익은 남았지만 숨긴 위험도 함께 남았다. 곡식과 일터를 잃은 주민들은 무너진 풍차 앞에서 설명을 기다렸다. 그 금화가 누구의 피해 위에 놓였는지 당신은 알고 있었다.\n\n누군가 창고의 문을 다시 열어 보려 했지만 보수할 곳은 많고 나설 사람은 적었다. 잃어버린 곡물과 일자리를 계산하는 소리가 들리는 동안, 당신은 손에 남은 돈을 감추었다. 누구도 그 선택의 책임까지 대신 져 주지는 않았다.']
 },
 C:{
  T:['눈 속에 남은 방벽','마지막 강적이 쓰러지는 동안 피난민들은 마련한 길로 빠져나갔다. 초소와 수비대에는 심한 손상이 남았고 다시 쓸 수 있게 고치려면 오래 걸릴 것이다. 이곳에 남아 버틴 사람들은 눈이 그친 뒤에도 서로를 찾아 이름을 불렀다.'],
  N1:['꺼지지 않은 초소의 불','강적까지 모두 물리치지는 못했어도 방어 설비와 사람들의 협력으로 남은 마물 무리를 막아냈다. 초소의 불은 꺼지지 않았지만, 피로한 경비병들은 부서진 목책을 바라보며 다음 날의 위험을 걱정했다.'],
  N2:['눈길을 벗어난 사람들','초소를 지키는 대신 사람들을 눈길 밖으로 이끌었다. 뒤로 남은 목책은 더는 누구를 막아 줄 수 없었지만, 살아 돌아온 사람들은 서로의 손을 놓지 않았다. 초소를 떠난 것이 곧 배신은 아니었다.'],
  B1:['무너진 목책의 밤','물러날 길이 충분히 마련되지 않은 채 방어선이 무너졌다. 피난민과 수비대가 입은 피해는 눈이 그친 뒤에야 드러났다. 끝까지 버텼다는 말만으로 그 선택의 값을 덮을 수 없었다.\n\n아침이 되어 눈에 덮인 목책을 다시 찾은 사람들은 부러진 기둥 사이에서 누가 마지막으로 남았는지를 서로 물었다. 적이 물러났다는 소식보다 먼저, 돌아오지 않은 동료의 이름이 오갔다. 전투의 끝과 구조의 끝은 같지 않았다.'],
  B2:['혼자 돌아온 겨울','공동의 물자와 동료를 외면한 대가로, 눈길에서 돌아온 당신의 곁에는 빈자리가 많았다. 무엇을 챙겨 왔는지보다 누구를 두고 왔는지가 사람들의 기억에 남았다.\n\n초소로 돌아간 이들은 비어 있는 자리에서 젖은 장갑과 남은 식량을 세었다. 어느 순간 누구를 도울 수 있었는지, 어떤 물자를 자신의 짐에 숨겼는지 묻는 목소리가 뒤따랐다. 눈길은 발자국을 지웠어도 그 선택까지 지우지는 못했다.']
 }
};
function lastRecordedResult(){return state?.pending?.result||'';}
function legacyOutcome(){
 if(!state||state.event!=='L42AFTER'||!state.flags?.cor42MainEnding)return null;
 const e=ENDINGS[state.flags.cor42MainEnding];if(!e)return null;
 return {key:state.cor146?.story||'old',title:e.name,body:e.story,ending:state.flags.cor42MainEnding,source:'L42AFTER'};
}
function finishAfterChapter(){
 if(!state?.cor192Closing||state.cor192Closing.ack)return false;
 const e=state.cor192Closing;
 if(!ENDINGS[e.ending])ENDINGS[e.ending]={name:e.title,story:e.body};
 finish(e.ending,'ending');if(!state){document.getElementById('cor192-ending')?.remove();return true;}return false;
}
function continueLife(){
 if(!state?.cor192Closing)return;
 state.cor192Closing.ack=true;const at=state.event;
 if(at==='L42AFTER'){
  state.event='V100';state.travel??={};state.travel.storyNext=null;state.travel.mode=null;state.travel.activeEvent=null;
 }
 commit();document.getElementById('cor192-ending')?.remove();
 if(at==='L42AFTER')cor16Hub();else renderGame();
}
function restoreEarnedEndingNames(){
 for(const record of hallData()||[]){
  if(typeof record?.ending==='string'&&record.ending.startsWith('COR192_')&&!ENDINGS[record.ending]&&typeof record.title==='string'&&typeof record.story==='string'){
   ENDINGS[record.ending]={name:record.title,story:record.story};
  }
 }
}
restoreEarnedEndingNames();
const CSS=document.createElement('style');CSS.textContent=`
 #cor192-ending{position:fixed;inset:0;z-index:9999;display:flex;justify-content:center;align-items:center;background:rgba(5,12,17,.94);padding:20px;overflow:auto}
 #cor192-ending .cor192-page{width:min(760px,100%);max-height:92vh;overflow:auto;background:#172527;color:#f4efdf;border:1px solid #b99b6b;box-shadow:0 15px 70px #0009;border-radius:14px;padding:clamp(22px,4vw,46px)}
 #cor192-ending .cor192-eyebrow{color:#c7ab75;letter-spacing:.12em;font-size:.75rem;margin:0 0 14px}
 #cor192-ending h2{font-size:clamp(1.55rem,3vw,2.15rem);line-height:1.3;color:#f4d9a2;margin:0 0 24px}
 #cor192-ending .cor192-prose{white-space:pre-line;font-size:1.04rem;line-height:1.95;margin-bottom:28px}
 #cor192-ending .cor192-buttons{display:flex;flex-wrap:wrap;gap:12px}
 #cor192-ending button{flex:1 1 230px;padding:14px 20px;border-radius:8px;border:1px solid #8d7a5c;background:#a98956;color:#111e20;font-weight:750;font-size:1rem}
 #cor192-ending button.secondary{background:#2b3b3d;color:#f0ece0}
 `;document.head.appendChild(CSS);
function showChapterOutcome(){
 cor227FinishHandler=finishAfterChapter;
 cor227RenderOutcome();
}
// In the two newly approved action routes, open on the danger, not a developer menu.
// Introductory prose is COR-only candidate material, not a new EH34 fact.
const ACTION_PROLOGUES={
 'A-windmill':{
  title:'멈춰 선 풍차',
  paragraphs:[
   '황금 들판의 풍차는 원래 새벽부터 움직였다. 그런데 오늘은 날개가 돌아가지 않았다. 창고를 드나들던 일꾼들이 문 앞에 모여 있었고, 지하 계단에서는 젖은 흙과 깨진 곡식 자루 냄새가 올라왔다.',
   '무너진 벽 뒤에서 무언가가 움직였다는 말이 돌았다. 다친 일꾼을 부축한 사람은 계단을 다시 내려가지 말라고 했고, 풍차 관리인은 저장실에 남은 곡물을 걱정했다. 이곳이 문을 닫으면 다음 수확을 준비하는 일도 멈춘다.',
   '곁에 있던 석공이 손바닥에 묻은 흙을 털었다. “아래쪽 지지목부터 봐야 합니다. 저걸 잘못 건드리면 땅이 아니라 풍차가 무너질 겁니다.” 그는 밧줄과 횃불을 살폈다.',
   '당신은 아직 계단 아래에서 무엇을 만나게 될지 모른다. 하지만 다친 사람과 남겨진 곡식을 보며, 누군가 내려가야 한다는 사실은 알 수 있었다.'
  ]
 },
 'C-last-wall':{
  title:'눈이 가로막은 산길',
  paragraphs:[
   '북쪽 산길에 눈이 들이치기 시작했을 때, 당신은 이미 초소의 불빛을 보고 있었다. 목책 안으로 들어온 여행자들은 젖은 외투를 벗지도 못한 채 서로의 이름을 불렀다. 누군가는 뒤처진 동행을 기다리고 있었다.',
   '초소 책임자는 경비병의 수를 세다가 말을 멈췄다. 화덕 곁에는 아픈 사람을 돌보는 손길이 있었고, 창고에는 오래 버티기 어려울 만큼의 물자만 남아 있었다. 바깥에서는 눈보라가 길의 표식을 하나씩 지워 가고 있었다.',
   '목책 가까이에서 나무를 긁는 소리가 들렸다. 경비병이 창을 잡자 책임자가 낮게 말했다. “지금은 사람부터 안으로 들이세요. 밖에 남겨 두면 적이 오기도 전에 얼어 죽습니다.”',
   '당신은 문 쪽으로 몸을 돌렸다. 이곳에 모인 이들이 모두 무사히 밤을 건널지는 알 수 없었다. 먼저 해야 할 일은 눈앞의 사람을 놓치지 않는 것이었다.'
  ]
 }
};
const previousPrologue=showPrologue;
showPrologue=function(...args){
 const result=previousPrologue(...args);
 if(!state||state.flags?.prologueViewed!==false)return result;
 const data=ACTION_PROLOGUES[state.cor146?.story];if(!data||!state.cor150?.storyChosen)return result;
 const target=document.getElementById('prologue-text');if(!target)return result;
 target.replaceChildren();for(const line of data.paragraphs){const p=document.createElement('p');p.className='story-narration';p.textContent=line;target.appendChild(p);}
 document.getElementById('prologue-title').textContent=data.title;
 const skip=document.getElementById('btn-cor97-skip-prologue');if(skip){skip.hidden=false;skip.disabled=false;skip.textContent='이야기를 시작한다';}
 const start=document.getElementById('btn-enter-world');if(start){start.disabled=false;start.textContent='조작법을 먼저 익힌다';}
 return result;
};
const oldSelectMain=cor150SelectMain;
cor150SelectMain=function(storyId){
 const r=oldSelectMain(storyId);
 if(r && storyId==='C-last-wall' && state?.status==='active' && state.event==='V100' && state.travel?.storyNext==='P172C01'){
  state.event='P172C01';state.travel.storyNext=null;state.travel.mode='story';state.travel.activeEvent='P172C01';
  const c=state.cor175;if(c){c.activeKey=null;c.resume=null;}
  if(!state.eventsSeen.includes('P172C01'))state.eventsSeen.push('P172C01');
  commit();showPrologue();
 }
 return r;
};
const oldNext=nextEvent;nextEvent=function(...args){
 if(state?.cor192Closing&&!state.cor192Closing.ack)return;
 const before=state?.event,source=state?.cor146?.story;
 const candidate=state?.pending?.next==='V100'&&(IDs[source]||[]).includes(before)?{k:source,id:before}:null;
 const legacyCandidate=LEGACY_FINALS[source]===before&&!!state?.pending;
 const legacyText=legacyCandidate?cor17NarrativeForEvent(EVENT_MAP[before]):null;
 let res;
 const wasFinalizing=cor227Finalizing;
 const originalResult=state?.pending?.result;
 if(candidate||legacyCandidate||cor42IsMainPending())cor227Finalizing=true;
 try{res=oldNext(...args);}
 finally{cor227Finalizing=wasFinalizing;}
 if(!state||state.status!=='active')return res;
 let value=null;
 if(candidate&&state.event==='V100'){
  // Use the established COR172 verdict AFTER its existing nextEvent hook executes.
  const sourceData=authored[candidate.k];
  if(sourceData){
   // The authored final scenes already distinguish an achieved outcome from a failed one.
   // Preserve that distinction instead of forcing one generic ending on both branches.
   const original=EVENT_MAP[before];
   const narrative=original?.text||'';
   const body=narrative.length<180?narrative+'\n\n'+sourceData.story:narrative;
   value={key:candidate.k,title:original?.title||sourceData.title,body,ending:'COR192_'+candidate.k.replace(/[^A-Za-z0-9]/g,'_')+'_'+before,source:before};
  }else if(combatEndings[state.route]){
   const decision=state.cor172?.episodeEnding||'B1',selected=combatEndings[state.route][decision];
   let resolved=selected[1];
   if(candidate.k==='C-last-wall'&&decision==='N1'&&state.cor172?.battles?.[9]==='victory'){
    const d=state.cor172.decisions?.[4];
    resolved='우두머리가 쓰러진 자리에도 새벽까지 발자국이 찍혔다. 경비는 불을 끄지 않았다. 부러진 말뚝 사이로 바람이 불었다.'+
     (d==='care'&&state.flags.cor172C4_care?' 의무소의 두 사람은 아직 들것을 내려놓지 못했다. 마을에 가면 그 뒷자리를 맡을 사람이 필요했다.':d==='wall'&&state.flags.cor172C4_wall?' 목책을 지킨 경비들이 교대했다. 다음 사람에게 등불을 건네자 해진 멜빵이 한 뼘 더 풀렸다.':'');
   }
   if(candidate.k==='C-last-wall'&&decision==='T'&&state.flags.corC5VolunteerAccount===true&&state.flags.corC5ReserveShared===true&&state.cor172?.battles?.[9]==='victory')
    resolved+='\n\n돌아온 짐꾼이 피난대에 잔을 건넨 당신을 알아봤다. 서로 본 자리만 나눠 적은 것을 그는 마을로 가져갔다. 눈 속에 가려진 갈림길은 여전히 빈칸이었다.';
   value={key:candidate.k,title:selected[0],body:resolved,ending:'COR192_'+state.route+'5_'+decision,source:before};
  }
 }else if(legacyCandidate&&state.event==='V100'&&state.flags?.cor42MainCompleted){
  const route=state.route;
  const result=route==='C'?state.flags?.cor162EpisodeEnding:state.flags?.['cor164'+route+'EpisodeEnding'];
  const title=LEGACY_NAMES[route]?.[result];
  if(title){
   let body=(legacyText||'').replace(/이 결과는 이 에피소드의 결말이며 생애 전체의 결말이나 EH34의 확정 역사가 아니다\./g,'').replace('루벨의 생사는 미확정이었다.','루벨이 살아 있는지, 어디에 있는지 그날도 끝내 알지 못했다.').trim();
   // Do not assert a missing person's fate or invent a result when the source is incomplete.
   if(!body||body.length<50)body=EVENT_MAP[before]?.text||title;
   value={key:source,title,body,ending:'COR192_'+route+'1_'+result,source:before};
  }
 }else if(before!=='L42AFTER'&&state.event==='L42AFTER')value=legacyOutcome();
 if(value){state.cor192Closing={...value,ack:false,cor227FinalResult:typeof originalResult==='string'?originalResult:''};state.flags.cor42MainCompleted=true;state.flags.cor42MainRoute=state.route;state.flags.cor146StoryFinished=true;state.flags.cor42MainEnding=value.ending;commit();showChapterOutcome();}
 return res;
};
const oldRender=renderGame;renderGame=function(){
 const result=oldRender();
 if(state?.status==='active'){
  document.querySelectorAll('.cor126-life-hub-note').forEach(x=>x.remove());
  for(const note of document.querySelectorAll('#choice-list .cor16-travel-note')){
   if(/(?:막간|서브스토리|무작위|본편 후속|사건이 벌어지면|기회 [0-9]+회)/.test(note.textContent||''))note.remove();
  }
 }
 showChapterOutcome();return result;
};
// If the page reopens while the player is reading the conclusion, keep the record and resume the same choice.
showChapterOutcome();
window.__COR192_QA__=()=>({status:state?.status,story:state?.cor146?.story,closing:state?.cor192Closing||null,overlay:!!document.getElementById('cor192-ending'),events:EVENTS.length,items:ITEMS.length,audit:audit()});
})();
