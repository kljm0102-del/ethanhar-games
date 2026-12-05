

/* COR 0.0.97 — independent six-scene literary tutorials. No state changes. */
const COR97_TUTORIAL=Object.freeze({
 wanderer:[
 ['안개가 걷히기 전','왕도에 닿기 전, 작은 나루터의 짚단 위에서 낡은 망토를 여민다. 길잡이 노파가 젖은 돌다리를 가리킨다. “길은 누가 대신 걸어 주지 않아. 하지만 길을 읽는 법은 가르쳐 줄 수 있지.”','출신별 프롤로그 이후에도 캐릭터의 운명은 이미 정해져 있습니다. 튜토리얼은 그 운명을 바꾸지 않는 연습입니다.'],
 ['흔들리는 돌다리','노파가 손을 내민다. “건너기 전에 물살을 볼래, 아니면 돌의 마모를 살펴볼래?” 발밑 물빛이 어둡다. 한 걸음을 정하는 데에도 저마다 다른 능력이 필요하다.','선택에 따라 힘·민첩·지식·화술·의지 중 하나로 판정합니다. D4와 D6의 눈 합계 및 보정으로 성공/실패를 결정합니다. 실패에도 다음 이야기가 이어질 수 있습니다.'],
 ['들개와 사람의 거리','숲 바깥에서 들개의 낮은 숨소리가 들린다. 노파가 당신의 팔을 붙잡는다. “칼을 빼는 건 쉽다. 싸우지 않는 방법이 있다면 먼저 살피거라.”','위험한 만남에서는 선택으로 교전을 피할 수 있습니다. 실제 자동전투가 시작되면 공격을 매번 클릭하지 않아도 전투가 진행되고, 전투 스킵은 같은 결과를 보여 줍니다.'],
 ['가벼워진 배낭','나루터 상인은 짐을 하나만 더 실으라 한다. “언젠가 쓸 물건보다 지금 꼭 필요한 물건을 남겨 두렴.” 동전은 허리춤 주머니로 옮겨 둔다.','가방은 기본 20칸이며 같은 물건도 1개당 1칸입니다. 착용 장비와 금화는 별도입니다. 필요 없는 일반 물건은 버리거나 시장에서 팔 수 있습니다.'],
 ['지도에 없는 지름길','노파는 두 갈래 길을 가리킨다. 하나는 오래된 마을로, 다른 하나는 아직 방문하지 않은 숲으로 이어진다. “어느 길에서도 이야기는 생겨. 다만 사람의 일은 기다려 주지 않을 때가 있단다.”','메인 여정 A/B/C는 선택하지만 서브 이야기는 반드시 시작할 필요가 없습니다. 분량에 따라 0~4개를 고를 수 있고, 어떤 이야기는 정해진 때가 지나면 새로 시작할 수 없습니다.'],
 ['한 사람의 길','성문이 보인다. 노파는 더 이상 따라오지 않는다. “되돌릴 수 없는 건 길 자체가 아니라, 그 길에서 살아온 한 사람의 세월이지.”','진행 중인 생애는 자동저장됩니다. 죽음·포기·은퇴·엔딩 후에는 이전 세이브로 부활하지 못합니다. 이 연습은 저장이나 명예의 전당에 어떤 기록도 남기지 않습니다.']],
 merchant:[
 ['열리지 않은 장부','왕도 장터 앞, 집안의 오래된 거래 상대가 포장끈을 묶는다. “네가 가져온 장부는 문을 열 수도 있지만, 남의 물건을 빼앗을 권리를 주진 않는다.”','출신의 장비와 금화는 게임 시작 시 지급됩니다. 튜토리얼로 추가 품삯이나 물건을 받지 않습니다.'],
 ['봉인된 운송장','상인은 날짜와 인장을 가린 운송장을 내민다. “서명부터 읽을래? 아니면 마부의 말을 먼저 들을래?” 모두들 답을 기다리지만, 종이 한 장에 진실이 다 적혀 있지는 않다.','지식·화술 같은 능력치 선택도 중요합니다. 판정은 D4+D6 합계가 기준이며, 성공한 후 눈의 조합은 일부 추가 보상 품질에만 영향을 줍니다.'],
 ['장터 뒤의 위협','뒤골목의 누군가가 운송 상자를 밀어 넘어뜨린다. 동료 상인이 속삭인다. “지키는 방법이 꼭 칼을 드는 것뿐은 아니야.”','교전을 선택하면 자동전투가 진행됩니다. 전투를 지켜보거나 스킵해도 승패·피해·전리품은 같은 계산 결과여야 합니다.'],
 ['남은 물건의 값','상인이 황동 고리를 집어 든다. “비싼 물건이라고 다 좋은 물건은 아니야. 아무리 값져도 네 짐이 무거우면 다음 거래를 놓치겠지.”','가방 20칸. 재료와 포션도 수량 1개당 1칸입니다. 상점 가격과 매각가는 다르며 일반 장비는 기준가의 40%로 판매합니다.'],
 ['떠나지 않는 계약','상인은 세 도로의 표식을 보여 준다. “필요하면 상점에 들르렴. 하지만 그 길에서 만나는 인연은 장부처럼 정해진 순서로 오지 않아.”','메인 A/B/C를 선택하고, 마을·도시·숲 사이를 이동합니다. 서브는 자유 선택이며 어떤 거점은 지역 의뢰로 길이 열립니다.'],
 ['마지막 줄의 빈칸','계약의 마지막 칸에는 아직 이름이 없다. 상인은 펜을 돌려준다. “어떤 상인이 될지는 거래가 끝나야 알 수 있겠지.”','한 번 생성한 캐릭터의 출신과 능력치는 다시 뽑을 수 없습니다. 게임은 진행 중 자동저장, 생애가 끝나면 영구 종료됩니다.']],
 squire:[
 ['계약서에 없는 약속','용병 대기소의 문을 열자 나이 든 교관이 검집을 건넨다. “검을 든다고 모두 기사가 되는 건 아니야. 돌아갈 수 있는 길을 먼저 배워라.”','출신 장비는 튜토리얼 보상과 무관하게 기존 게임 생성 규칙대로 받습니다.'],
 ['미끄러운 훈련장','교관이 쓰러진 표적을 가리킨다. “힘으로 들어 올릴래, 빠르게 몸을 돌릴래?” 실수한 견습생도 훈련장에서 쫓겨나지 않는다.','주사위 D4+D6의 합과 능력치 보정으로 결과를 판단합니다. 실패하더라도 이야기가 계속되거나 작은 교훈을 얻는 사건이 있습니다.'],
 ['검을 뽑기 전에','울타리 밖에서 무장한 사람이 달려오자 교관이 한 걸음 막아선다. “싸울지, 물러날지는 먼저 판단할 수 있지. 하지만 싸움이 시작되면 손을 떼도 전투는 흐른다.”','전투는 장비와 능력치, 속성·저항 등에 따라 자동 계산합니다. 전투 스킵은 같은 승패와 체력 결과를 유지해야 합니다.'],
 ['갑옷의 무게','교관은 검집과 여벌 장화를 동시에 들어 보인다. “장비는 몸에 갖추고, 쓰지 않는 물건은 주머니에 남겨라.”','착용 슬롯과 가방은 별도입니다. 가방은 20칸, 포션·재료도 한 개당 한 칸. 필요 없는 비착용 물건은 버릴 수 있습니다.'],
 ['깃발 없는 길','왕실군의 깃발과 변경백령의 표식이 나란히 걸려 있다. 교관은 한쪽을 가리키지 않는다. “이 길에 정답인 주인은 없어.”','메인 A/B/C 중 하나를 택하되 전투만 반복해야 하는 게임은 아닙니다. 지역 의뢰·거점 여행·평범한 삶도 가능합니다.'],
 ['살아 돌아오는 계약','교관은 계약서에 날짜 대신 빈칸을 남긴다. “용맹을 기록하기 전에 살아 돌아왔는지부터 적겠다.”','사망·포기·은퇴·결말로 생애가 영구 종료됩니다. 자동저장 중인 한 생애만 이어할 수 있습니다.']],
 fallen:[
 ['잊힌 문장의 문턱','성문 앞에서 문지기는 낡은 문장 반지를 한 번 살피고는 시선을 거둔다. “성보다 지금 무엇을 하려는지가 중요하겠지.”','몰락한 가문의 과거는 출신 이야기입니다. 튜토리얼에서 그 가문의 지위가 회복되거나 보상을 받지는 않습니다.'],
 ['서명 없는 청원','서기는 문서의 빈자리를 짚는다. “법을 찾아볼래요, 당사자에게 말을 걸래요?” 문지기는 둘 중 어느 선택에도 얼굴을 찌푸리지 않는다.','능력치에 따른 판정은 D4+D6 합계와 보정을 사용합니다. 판정 실패도 생애의 한 장면이 됩니다.'],
 ['명예와 목숨','옛 동료가 사사로운 결투를 권한다. 문지기는 창문을 닫으며 말한다. “이름을 지키려고 목숨을 거는 게 늘 옳은 건 아니야.”','적과 교전할지 선택하거나 회피할 수 있습니다. 교전이 시작되면 자동전투이며 스킵 결과도 동일해야 합니다.'],
['남은 유품','가문의 문장 장신구를 닦으며 당신은 그 물건이 가진 기억과 시장에서의 값이 다름을 알아차린다.','착용 장비는 별도 슬롯, 미착용 물건·소모품·재료는 개별 1칸입니다. 가방은 최대 20칸, 판매와 버리기는 각기 다른 선택입니다.'],
 ['이름 없는 마을','도시의 높은 집들과 변두리 농촌의 낮은 지붕 사이, 누가 당신을 알아볼지는 아직 모른다.','세 가지 메인 여정 중 하나를 고를 수 있습니다. 모든 서브를 할 필요는 없고, 일부 마을은 인연과 의뢰를 통해 열립니다.'],
 ['돌아갈 수 없는 이름','문지기는 통행 기록의 마지막 줄을 넘긴다. “이름은 남더라도 같은 날이 돌아오지는 않지.”','진행 중 자동저장. 사망·은퇴·포기·결말 후에는 그 캐릭터로 다시 시작하지 못합니다.']],
 scholar:[
 ['지도 밖의 각주','왕도 작은 서고에서 견습 필경사가 해진 지도를 펼친다. “책은 길의 이름을 알려주지만, 돌부리에 걸려 넘어지는 느낌까지 적어 주지는 않아요.”','학술원이나 마법과 관련된 이름을 안다고 주문을 무제한 사용할 수 있는 세계는 아닙니다. 튜토리얼은 게임 수치에 영향을 주지 않습니다.'],
 ['흐린 필사본','필경사는 모호한 글자를 내민다. “문맥으로 읽을래요, 인근 주민에게 물을래요?” 기록과 목격담은 늘 같은 이야기를 하지 않는다.','판정은 D4+D6 합계와 관련 능력의 보정을 사용합니다. 두 주사위 개별 눈은 성공 자체를 바꾸지 않습니다.'],
 ['폐허의 낯선 그림자','서고 아래 폐창고에 발자국이 남았다. 필경사가 등불을 내린다. “아직 모르는 것을 꼭 오늘 알아야 할까요?”','모든 기이한 현상에 맞설 의무는 없습니다. 전투가 시작되면 자동 진행하고 스킵과 관전 결과는 동일하게 계산합니다.'],
 ['책과 물병','서고 주인은 귀한 필사본보다 오늘 밤 마실 물을 먼저 챙기라고 충고한다. “지식도 손에 들고 다니려면 자리가 필요하죠.”','가방 20칸. 동일 소모품도 1개당 1칸, 착용 장비와 금화는 별도. 필요 없는 물건은 버리거나 팔 수 있습니다.'],
 ['갈라진 지도선','고지도에는 세 방향의 낡은 길이 그려져 있다. 필경사는 어느 길에 진실이 있는지 말하지 않는다.','A/B/C 메인 여정은 선택형, 서브는 0~4개 선택할 수 있습니다. 새로운 의뢰에는 시기가 있고 지역마다 출입 조건이 다를 수 있습니다.'],
 ['닫히지 않은 책','필경사는 책갈피를 남긴다. “이 다음 문장은 당신이 살아서 돌아온 뒤에나 쓸 수 있겠네요.”','자동저장은 한 생애의 진행만 보관합니다. 죽음과 결말은 영구 종료이고, 튜토리얼은 저장과 보상에 영향을 주지 않습니다.']]
});
let cor97Session=null;
function cor97Open(source='title',origin){
 const from=['title','prologue','game','help','create','settings','hall'].includes(source)?source:'title';
 const chosen=ORIGINS.some(o=>o.id===origin)?origin:(state?.origin||selectedOrigin||'wanderer');
 cor97Session={from,origin:chosen,step:0,feedback:''};cor97Render();showScreen('cor97-tutorial');
}
function cor97Render(){
 const t=cor97Session;if(!t)return;
 const scenes=COR97_TUTORIAL[t.origin]||COR97_TUTORIAL.wanderer;
 const chapter=scenes[t.step];
 $('cor97-origin-label').textContent=(ORIGINS.find(o=>o.id===t.origin)?.name||'여행자')+' · 출신별 연습 이야기';
 $('cor97-title').textContent=chapter[0];$('cor97-counter').textContent='연습 '+(t.step+1)+' / '+scenes.length;
 $('cor97-story').textContent=chapter[1];$('cor97-lesson').textContent=chapter[2];$('cor97-feedback').textContent=t.feedback||'';
 $('cor97-progress').innerHTML=scenes.map((_,i)=>'<span'+(i<=t.step?' class="done"':'')+'></span>').join('');
 $('cor97-prev').disabled=t.step===0;
 $('cor97-next').textContent=t.step===scenes.length-1?'튜토리얼 마치기':'다음 장면';
 const chooser=$('cor97-origins');chooser.replaceChildren();
 if(t.from==='title'||t.from==='help')for(const o of ORIGINS){const b=document.createElement('button');b.type='button';b.className='ghost'+(t.origin===o.id?' active':'');b.textContent=o.name;b.onclick=()=>{t.origin=o.id;t.step=0;t.feedback='';cor97Render();};chooser.appendChild(b);}
 const demo=$('cor97-demo');demo.replaceChildren();
 if(t.step===1){for(const [title,res] of [['현장을 살핀다','눈을 크게 뜨는 것은 좋은 출발입니다. 실제 게임이라면 능력과 주사위로 판정하지만, 이 연습에는 판정이나 보상이 없습니다.'],['사람에게 물어본다','먼저 말을 건네어 단서를 얻는 방법도 있겠지요. 연습 선택만으로 NPC 관계나 소문은 변하지 않습니다.']]){
 const b=document.createElement('button');b.className='ghost';b.type='button';b.textContent=title;b.onclick=()=>{t.feedback=res;$('cor97-feedback').textContent=res;};demo.appendChild(b);}}
}
function cor97Exit(){
 if(!cor97Session)return;const from=cor97Session.from;cor97Session=null;
 if(from==='prologue'){
   if(state?.flags?.prologueViewed===false){beginWorld();return;}
   if(state){renderGame();return;}
   showScreen('title');return;
 }
 if(from==='game'){if(state)renderGame();else showScreen('title');return;}
 if(from==='create'&&state){renderGame();return;}
 showScreen(from==='cor97-tutorial'?'title':from);
}
$('cor97-prev').onclick=()=>{if(cor97Session?.step>0){cor97Session.step--;cor97Session.feedback='';cor97Render();}};
$('cor97-next').onclick=()=>{if(!cor97Session)return;const total=COR97_TUTORIAL[cor97Session.origin].length;if(cor97Session.step<total-1){cor97Session.step++;cor97Session.feedback='';cor97Render();}else cor97Exit();};
$('cor97-skip').onclick=cor97Exit;
$('btn-enter-world').textContent='이야기로 배우고 시작';
$('btn-enter-world').onclick=()=>cor97Open('prologue',state?.origin);
$('btn-cor97-skip-prologue').onclick=beginWorld;
$('btn-cor97-preview').onclick=()=>cor97Open('title');
$('btn-cor97-nav').onclick=()=>cor97Open(screen==='game'?'game':screen==='prologue'?'prologue':screen==='create'?'create':screen==='help'?'help':'title');
$('btn-cor97-help').onclick=()=>cor97Open('help');
/* Continue the opening road battle instead of treating an unfinished round as a resolved chapter. */
const cor97PreviousNextEvent=nextEvent;
nextEvent=function(){
 if(state?.event==='E007' && state?.travel?.mode==='story' && state?.combat?.enemyHp>0 && state.pending && !state.pending.next){
   state.pending=null;
   if(!commit())return;
   renderGame();return;
 }
 return cor97PreviousNextEvent();
};
window.__COR97_QA__=()=>({version:VERSION,originCount:Object.keys(COR97_TUTORIAL).length,steps:Object.values(COR97_TUTORIAL).map(a=>a.length),tutorial:cor97Session?{...cor97Session}:null,events:EVENTS.length,items:ITEMS.length,audit:audit()});

