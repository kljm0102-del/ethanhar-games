
(function(){
  'use strict';
  const state=window.v215State;
  if(!state)return;
  document.title=String(document.title||'').replace(/v1\.9\.\d+/g,'v1.10.3');
  const versionBadge=document.querySelector('.version');if(versionBadge)versionBadge.textContent='ver. 1.10.9 OPERATOR (운영자 분석 빌드)';

  // Exchange is a one-time, one-direction emergency valve per turn.
  const baseExchange=window.v215Exchange;
  window.v215Exchange=function(which){
    if(state.stage!=='exchange'||state.exchangeUsed)return;
    const p=currentPlayer===1?p1:p2;
    const beforeLife=Number(p.stars||0),beforeEarth=Number(p.earth||0);
    if(which==='life-earth'&&(beforeLife<2||beforeEarth>=8))return;
    if(which!=='life-earth'&&(beforeEarth<4||beforeLife>=8))return;
    if(typeof baseExchange==='function')baseExchange(which);
    const changed=Number(p.stars||0)!==beforeLife||Number(p.earth||0)!==beforeEarth;
    if(changed){state.exchangeUsed=true;updateHUD();}
  };
  const baseHud=updateHUD;
  const baseOpenNetSelector=actionOpenNetSelector;
  actionOpenNetSelector=function(isForPathOnly=false){
    if(isForPathOnly){const p=currentPlayer===1?p1:p2;if((p.earth||0)<6){alert('정식 전개도로 길 6칸을 생성하려면 개척력 자원 6개가 필요합니다.');return;}}
    return baseOpenNetSelector.apply(this,arguments);
  };
  const baseUpdateActionButtons=updateActionButtons;
  updateActionButtons=function(){
    if(typeof baseUpdateActionButtons==='function')baseUpdateActionButtons.apply(this,arguments);
    const p=currentPlayer===1?p1:p2,btn=document.getElementById('btn-net-path');
    if(btn){btn.disabled=state.stage!=='spend'||(isAI&&currentPlayer===2)||(p.earth||0)<6||state.pathMode==='destroy';btn.title='정식 전개도 길 생성은 6칸에 개척력 6개가 필요하며, 길 파괴와 같은 턴에 할 수 없습니다.';}
  };
  function styleExchangePanel(){
    const panel=document.getElementById('v215-resource-panel');if(!panel)return;
    panel.style.background='linear-gradient(135deg,#111827 0%,#101a2e 65%,#172554 100%)';
    panel.style.border='1px solid #334155';panel.style.boxShadow='0 8px 20px #02061755';
    const b1=document.getElementById('v215-ex-life-earth'),b2=document.getElementById('v215-ex-earth-life'),skip=document.getElementById('v215-skip-exchange');
    if(b1){b1.textContent='✨ −2  →  🌿 +1';b1.style.background='linear-gradient(100deg,#7c3aed,#6d28d9)';b1.style.border='1px solid #a78bfa';}
    if(b2){b2.textContent='🌿 −4  →  ✨ +1';b2.style.background='linear-gradient(100deg,#0e7490,#155e75)';b2.style.border='1px solid #67e8f9';}
    if(skip){skip.textContent='교환 없이 계속';skip.style.background='#334155';skip.style.border='1px solid #475569';}
    const note=document.getElementById('v215-resource-note');
    if(note&&state.stage==='exchange')note.textContent=state.exchangeUsed?'이번 턴 교환 완료. 더 교환할 수 없습니다. 필요 없다면 그대로 다음 단계로 가도 불이익은 없습니다.':'교환 비율: 소환력 2개 → 개척력 1개 / 개척력 4개 → 소환력 1개. 한 턴에 한 번, 한 방향만 가능합니다.';
    for(const [id,disabled] of [['v215-ex-life-earth',state.stage!=='exchange'||state.exchangeUsed||(currentPlayer===1?p1:p2).stars<2||(currentPlayer===1?p1:p2).earth>=8],['v215-ex-earth-life',state.stage!=='exchange'||state.exchangeUsed||(currentPlayer===1?p1:p2).earth<4||(currentPlayer===1?p1:p2).stars>=8]]){
      const el=document.getElementById(id);if(el){el.disabled=!!disabled;el.style.opacity=el.disabled?'.42':'1';el.title=state.exchangeUsed?'이번 턴 교환은 이미 사용했습니다.':'교환은 선택 사항이며 한 턴에 한 번만 가능합니다.';}
    }
  }
  updateHUD=function(){if(typeof baseHud==='function')baseHud.apply(this,arguments);styleExchangePanel();};
  const baseEnsureUI=window.v215EnsureUI;
  document.addEventListener('DOMContentLoaded',()=>setTimeout(styleExchangePanel,0),{once:true});
  setTimeout(styleExchangePanel,0);

  // Make AI's real executed action pay the same earth cost that its candidate evaluator sees.
  if(typeof v19ApplyAIAction==='function'){
    const originalApplyAI=v19ApplyAIAction;
    v19ApplyAIAction=function(cand){
      if(cand&&cand.type==='summon')state.pendingSummonEarth=cand.method==='net'?5:cand.method==='mininet'?4:0;
      return originalApplyAI.apply(this,arguments);
    };
  }
  // Keep candidate legality consistent with resource caps, once-per-turn summon and create/destroy exclusivity.
  if(typeof v19GetActionCandidates==='function'){
    const originalCandidates=v19GetActionCandidates;
    v19GetActionCandidates=function(player,maps){
      const p=player===1?p1:p2;
      let arr=(originalCandidates.apply(this,arguments)||[]).filter(c=>{
        if(c.type==='dice')return false;
        if(c.type==='destroy')return (p.earth||0)>=1&&state.pathMode==null;
        if(c.type==='path2')return (p.earth||0)>=3&&state.pathMode==null;
        if(c.type==='path'||c.type==='expand')return (p.earth||0)>=1&&state.pathMode==null;
        if(c.type==='summon'){
          const total=Number(c.cost||calculateSummonCost(c.monster,c.count));
          const allowed=window.v120AllowedSummonMethod(total,Number(c.count||1),c.method);
          const earthCost=c.method==='net'?5:c.method==='mininet'?4:0;
          return allowed&&!state.summonUsed&&(p.earth||0)>=earthCost;
        }
        return true;
      });
      if(aiDifficulty!=='hard'){
        const unitCost=(p.earth||0)<=1?2.1:(p.earth||0)<=3?1.35:(p.earth||0)<=5?.7:.25;
        for(const c of arr){
          const earthCost=c.type==='summon'?(c.method==='net'?5:c.method==='mininet'?4:0):c.type==='destroy'?({1:1,2:3,3:4,4:6,5:8}[Math.min(5,c.cells?.length||1)]||8):c.type==='path2'?({1:1,2:3,3:5,4:8}[Math.min(4,c.cells?.length||2)]||8):(c.type==='path'||c.type==='expand')?1:0;
          c.score=Number(c.score||0)-earthCost*unitCost;
        }
      }
      return arr.sort((a,b)=>Number(b.score||0)-Number(a.score||0));
    };
  }

  // Deterministic tutorial: a separate scripted board, never touches the live match and never rolls randomness.
  const TUT_STEPS=[
    {cat:'시작',title:'전술 훈련소에 온 걸 환영해요',icon:'🧭',focus:'#tut-callout',text:'이 화면은 실제 전투와 분리된 고정 시나리오입니다. 위의 전장은 설명용 복제 보드이며, 이 훈련을 반복해도 실전 보드·자원·전투 기록은 바뀌지 않습니다.',detail:'아래 “다음 단계”를 누르면 장면과 강조 위치가 바뀝니다. “이전”으로 돌아갈 수 있고 언제든 나갈 수 있어요.',tip:'튜토리얼은 매번 같은 순서와 같은 예시를 보여줍니다.',life:0,earth:0},
    {cat:'기본 용어',title:'HP · ATK · DEF · MOV · RNG 뜻 알아보기',icon:'📖',focus:'#tut-callout',text:'몬스터 카드와 도감에는 영어 약어로 능력치가 표시됩니다. HP는 체력, ATK는 공격력, DEF는 방어력, MOV는 이동력, RNG는 사거리입니다. Lv.는 레벨을 뜻합니다.',detail:'예를 들어 ATK 3인 몬스터가 DEF 1인 적을 공격하면 기본 피해 계산은 3−1=2가 됩니다(특수능력·확률 효과 등은 별도 적용). MOV 2는 연결된 길을 따라 최대 2칸 이동할 수 있다는 뜻이며, RNG 2는 규칙상 사거리 2 이내의 목표를 공격할 수 있다는 뜻입니다. HP가 0이 되면 몬스터는 전장에서 제거됩니다.',tip:'RNG는 이 게임의 몬스터 능력치에서는 사거리(Range)입니다. 난수 시드의 Random Number Generator와는 다른 뜻이에요.',life:0,earth:0},
    {cat:'승리 조건',title:'먼저 상대 본진을 무너뜨리세요',icon:'🏰',focus:'#tut-callout',text:'내 본진과 상대 본진은 각각 체력 3으로 시작합니다. 상대 본진의 체력을 0으로 만들면 승리합니다. 내 본진이 파괴되면 패배하므로 공격과 방어를 함께 봐야 합니다.',detail:'실전처럼 본진 칸 자체에 현재 체력/최대 체력(3/3)이 표시됩니다. 위쪽 빨간 본진은 상대, 아래쪽 파란 본진은 내 본진입니다.',tip:'본진 칸에 표시된 3/3을 확인해 보세요. 길을 확보해야 공격 기회를 만들기 쉽습니다.',life:0,earth:0},
    {cat:'자원',title:'턴 시작: 버튼을 눌러 자원을 얻어 보세요',icon:'🎲',focus:'#tut-action-panel',text:'실제 게임처럼 자원 굴리기 버튼을 눌러 보세요. 이 훈련에서는 길 1칸과 정식 전개도 소환을 연습할 수 있도록 결과를 고정해 생명 8개와 개척력 6개를 지급합니다.',detail:'생명은 몬스터 소환에, 개척력은 길 생성과 전개도 비용에 사용합니다. 자원 굴리기 버튼을 눌러야 숫자가 바뀌며, 이 화면의 자원은 실전 경기와 분리되어 있습니다.',tip:'자원을 획득한 뒤 다음 단계로 넘어가세요. 실제 전개도 소환에는 생명 6개와 개척력 5개가 필요합니다. 길 1칸을 먼저 만들 수 있도록 이 훈련에서는 개척력 6개를 지급합니다.',action:'roll',life:8,earth:5},
    {cat:'자원 교환',title:'교환은 필요할 때만 사용하는 선택 사항',icon:'🔁',focus:'#tut-resources',text:'소환력 2개를 내고 개척력 1개를 받거나, 개척력 4개를 내고 소환력 1개를 받을 수 있습니다. 한 턴에 한 번만 선택할 수 있으며 교환하지 않아도 불이익은 없습니다.',detail:'이번 훈련은 이후 길 생성과 전개도 소환까지 이어집니다. 생명→개척력 교환은 선택해도 실습에 필요한 자원이 남지만, 생명이 부족해질 정도로 교환하지 않는 편이 좋습니다.',tip:'원하지 않으면 교환하지 말고 다음 단계로 넘어가도 됩니다.',life:8,earth:5,action:'exchange'},
    {cat:'길 생성',title:'빈칸을 눌러 내 길을 한 칸 늘려요',icon:'🧱',focus:'#tut-action-panel',text:'길 생성 버튼을 누른 다음, 보드에서 노란색으로 표시된 빈칸을 직접 선택해 보세요. 이 연습에서는 내 길과 상하좌우로 연결된 (6,3)에 길을 만듭니다.',detail:'길 한 칸에는 개척력 1개가 필요합니다. 대각선으로만 닿은 칸은 연결된 것으로 보지 않습니다. 이번 길은 다음 레슨에서 전개도 소환의 연결 기준으로도 쓰입니다.',tip:'먼저 길 생성 버튼을 누르고, 이어서 보드의 노란 목표 칸을 클릭하세요.',life:0,earth:0,action:'path'},
    {cat:'전개도 소환',title:'전개도를 펼쳐 유닛과 땅을 함께 배치해요',icon:'📐',focus:'#tut-action-panel',text:'이번 훈련에서는 전개도를 사용하는 유닛을 골라 실제 순서를 따라갑니다. 몬스터 소환 → 레벨 → 몬스터 → 마릿수 → 소환 방식 → 전개도 모양 → 시작 면 → 보드 위치 순서로 직접 선택하세요.',detail:'정식 전개도는 여섯 칸의 땅을 펼치고, 선택한 시작 면에 유닛을 배치하는 방식입니다. 이번 예시는 아르케니아 전투술사 1마리(생명 6)와 개척력 5개를 사용합니다. 같은 종류를 한 칸에 겹쳐 운용하면 ‘스웜’이 됩니다.',tip:'전개도 그림에서 노란 1번 칸이 시작 면입니다. 마지막에는 보드의 금색 앵커 칸 (6,4)을 클릭하세요.',life:0,earth:0,action:'summon'},
    {cat:'특수능력',title:'몬스터마다 특수효과가 있습니다',icon:'✨',focus:'[data-cell="7,3"]',text:'처마밑 박쥐의 특수능력은 “작은 몸집”입니다. 피해를 받을 때마다 16.7% 확률로 해당 피해를 완전히 회피하며, 스웜에서는 개체마다 따로 판정합니다.',detail:'이 페이지에서는 규칙을 설명하기 위해 회피 효과를 고정된 문장으로만 보여 줍니다. 실제 16.7% 확률 판정을 튜토리얼에서 굴리거나 적용하지 않으므로 장면은 항상 동일합니다.',tip:'각 몬스터의 역할·스탯·특수능력을 확인하고, 나머지 몬스터도 도감에서 읽어보세요.',life:2,earth:1,action:'ability'},
    {cat:'소환 방식',title:'소환 방법은 레벨이 아니라 총 생명 비용으로 정해져요',icon:'🧭',focus:'#tut-action-panel',text:'몬스터의 레벨만 보는 대신, 선택한 마릿수까지 합쳐 소환 창에 표시되는 총 생명 비용을 확인하세요.',detail:'방식 계산용 비용 1~2는 기존 길, 3~5는 기존 길 또는 간이 전개도(개척력 4개), 6~7은 간이 또는 정식 전개도(개척력 5개), 8 이상은 정식 전개도입니다. 2마리 이상 무리 소환은 방식 계산에서만 비용 1을 빼며 실제 소모량은 그대로입니다.',tip:'이번 아르케니아 전투술사 예시는 총 비용이 6이므로 정식 전개도를 선택했습니다. 비용이 낮은 유닛은 기존 길 위 소환이나 간이 전개도를 사용할 수 있습니다.',life:0,earth:0,action:'nets'},
    {cat:'턴 흐름',title:'자원 사용을 마치면 전투 단계로',icon:'⚔️',focus:'#tut-action-panel',text:'한 턴은 자원 굴림 → 선택형 교환 → 자원 사용 → 전투 단계 순서입니다. 자원 사용 단계에서는 소환과 길 작업을 원하는 순서로 할 수 있지만, 소환은 한 번이고 길 생성·파괴는 서로 양립하지 않습니다.',detail:'전투 단계에서는 내 몬스터를 선택해 이동하거나 공격합니다. 이번 턴에 가능한 전투 행동이 없다면 자동으로 턴이 넘어갈 수 있습니다.',tip:'소환 직후 몬스터의 행동 가능 여부에는 예외 규칙이 있으니 소환 방식과 특수 이동 능력을 확인하세요.',life:2,earth:0,action:'phase'},
    {cat:'턴 종료',title:'전투 행동을 마쳤다면 턴을 종료합니다',icon:'⏭️',focus:'#tut-callout',text:'내 몬스터의 이동·공격을 마치면 “전투 턴 종료”를 눌러 상대 차례로 넘어갑니다. 이동과 공격 횟수, 남은 이동력 표시를 확인하면 어떤 유닛이 더 행동할 수 있는지 알기 쉽습니다.',detail:'이 버튼은 실전 경기를 바꾸지 않는 훈련용 복제 보드에서 고정된 턴 종료를 재현합니다. 실제 경기에서는 게임 화면의 전투 제어 영역에서 행동을 선택하고 종료합니다.',tip:'행동을 남겨 두고 끝내지 않았는지 확인하고, 상대가 공격할 수 있는 위치에 아군을 과하게 노출하지 마세요.',life:2,earth:0,action:'end'},
    {cat:'상대 차례',title:'상대 AI도 자원을 얻고 전장을 준비합니다',icon:'🤖',focus:'[data-cell="5,3"]',text:'상대 차례에는 AI도 자원을 얻고, 길을 연결한 뒤 해골 병사를 배치합니다. 이번 예시에서는 생명 2개와 개척력 3개를 얻고, 생명 1개와 개척력 2개를 사용해 해골 병사를 길 위에 배치했습니다.',detail:'실전 AI는 자원과 소환 가능 여부를 살펴 행동합니다. 방금 만들어진 길 위의 해골 병사는 다음 레슨에서 내 처마밑 박쥐가 다가가 공격할 목표가 됩니다.',tip:'상대가 유닛을 배치한 위치뿐 아니라 그 유닛이 서 있는 길과 이어지는 이동 경로도 살펴보세요.',life:2,earth:0,action:'ai',aiLife:2,aiEarth:3},
    {cat:'이동',title:'이동력만큼 연결된 길을 따라 이동합니다',icon:'👟',focus:'[data-cell="6,3"]',text:'몬스터마다 이동력(MOV)이 달라 한 번에 갈 수 있는 거리가 다릅니다. 한 칸은 상하좌우로 바로 맞닿은 타일 하나이며, 대각선은 한 칸 이동으로 세지 않습니다.',detail:'이번 처마밑 박쥐의 이동력은 2지만, 예시에서는 연결된 길을 따라 한 칸만 이동합니다. 길이 이어져 있어야 하고, 유닛이 서 있는 칸을 뛰어넘을 수 없습니다.',tip:'이동력은 최대 거리입니다. 한 칸만 이동하면 남은 이동력을 다음 행동에 쓸 수 있습니다.',life:2,earth:0,action:'move'},
    {cat:'공격',title:'사거리 안의 적을 공격하세요',icon:'💥',focus:'[data-cell="5,3"]',text:'사거리(RNG)는 공격할 수 있는 범위를 정합니다. 처마밑 박쥐와 해골 병사는 상하로 한 칸 떨어져 있어 사거리 1의 공격 대상입니다.',detail:'고정 예시에서는 처마밑 박쥐 ATK 2 − 해골 병사 DEF 0 = 피해 2로 해골 병사를 처치합니다. 몬스터가 사라져도 그 아래 길은 남습니다. 유닛 처치와 길 파괴는 서로 다른 규칙입니다.',tip:'공격 후 보드의 빨간 길이 그대로 남는 것을 확인하세요. 길을 없애려면 별도의 길 파괴 행동 등이 필요합니다.',life:2,earth:0,action:'attack'},
    {cat:'본진 공격',title:'몬스터는 상대 본진도 공격할 수 있습니다',icon:'🎯',focus:'[data-cell="0,3"]',text:'본진도 HP 3을 가진 목표물입니다. 적 본진을 공격해 체력을 줄일 수 있고, 본진 바로 앞 칸에 적 몬스터가 들어오면 전투 턴에 본진 방어 공격으로 반격할 수도 있습니다.',detail:'이번 예시에서는 궁수가 상대 본진을 공격해 HP가 3/3에서 2/3으로 내려가는 모습을 확인합니다. 방어 공격은 본진 바로 앞의 적을 대상으로 하며, 별도 행동 버튼을 사용합니다.',tip:'공격할 때는 적 본진에 피해를 주는 것뿐 아니라, 내 본진 바로 앞까지 적이 들어왔는지도 확인하세요.',life:2,earth:0,action:'base'},
    {cat:'도감',title:'다른 몬스터도 꼭 확인해 보세요',icon:'📚',focus:'#tut-action-panel',text:'처마밑 박쥐는 회피 예시일 뿐입니다. 독·치유·돌진·방어 관통·소환 턴 행동 등 몬스터마다 효과가 다릅니다. 도감에서 능력 설명과 스탯을 확인한 뒤 조합을 고르세요.',detail:'아래 버튼을 눌러 실제 몬스터 도감을 열어볼 수 있습니다. 닫으면 이 튜토리얼의 현재 단계로 돌아옵니다.',tip:'“레벨이 가장 높은 몬스터”가 항상 정답은 아닙니다. 이동력·사거리·효과가 전장 상황과 맞는지 살펴보세요.',life:2,earth:0,action:'codex'},
    {cat:'마무리',title:'이제 기본 전술을 익혔어요',icon:'🏆',focus:'#tut-callout',text:'자원 획득과 교환, 몬스터 소환, 길 확장, 이동·공격, 본진 압박의 기본 흐름을 살펴봤습니다. 실전에서는 상대의 전략을 읽고 남은 자원을 어디에 투자할지 판단하는 것이 중요합니다.',detail:'완료 후 다시 튜토리얼을 열면 첫 장면부터 똑같이 재생됩니다. 중간에 나가도 언제든 처음부터 다시 시작할 수 있습니다.',tip:'어려운 난이도에 도전하기 전, 소환 비용과 이동·공격 범위를 도감/룰북에서도 다시 확인해 보세요.',life:2,earth:0,action:'finish'}
  ];
  let tutIndex=0;
  const tutFreshState=()=>({life:0,earth:0,rolled:false,exchangeUsed:false,summoned:false,summonFlow:0,summonLevel:'',summonMonster:'',summonCount:'',summonMethod:'',summonShape:'',summonFace:'',summonLocation:'',netSummoned:false,pathFlow:0,pathBuilt:false,turnEnded:false,aiRolled:false,aiActed:false,moveFlow:0,moved:false,attackFlow:0,attacked:false,baseFlow:0,baseAttacked:false,p1BaseHp:3,p2BaseHp:3,aiLife:0,aiEarth:0,message:''});
  let tutDemo=tutFreshState();
  function tutCellKey(r,c){return `${r},${c}`;}
  function tutScene(action){
    const s={pathsP1:[[8,3],[7,3]],pathsP2:[[1,3],[2,3],[3,3]],unitsP1:[],unitsP2:[],netCells:[]};
    if(tutDemo.pathBuilt)s.pathsP1.push([6,3]);
    // The selected tutorial net is the actual six-face geometry for "십자 날개형", rooted at face 1.
    if(action==='summon'&&(tutDemo.summonFlow===7||tutDemo.netSummoned)){
      s.netCells=[{r:5,c:4},{r:6,c:4},{r:7,c:4},{r:6,c:5},{r:6,c:6},{r:6,c:7}];
    }
    if(action==='summon'&&tutDemo.netSummoned)s.unitsP1.push({r:6,c:4,icon:'🧙',name:'아르케니아 전투술사',hp:8,maxHp:8,atk:8,def:1,move:3,range:3,remainingMove:0,remainingAttacks:0});
    // Combat lessons return to a short, simple example: a little bat advances toward a skeleton.
    if(tutDemo.summoned&&['ability','nets','phase','end','ai','move','attack'].includes(action)&&!tutDemo.moved)s.unitsP1.push({r:7,c:3,icon:'🦇',name:'처마밑 박쥐',hp:1,maxHp:1,atk:2,def:0,move:2,range:1,remainingMove:2,remainingAttacks:1});
    if(['ai','move','attack','base','codex','finish'].includes(action)&&tutDemo.aiActed){
      // The AI extends two connected red path cells; the skeleton stands on the new path, not on empty ground.
      s.pathsP2.push([4,3],[5,3]);
      if(!tutDemo.attacked)s.unitsP2.push({r:5,c:3,icon:'💀',name:'녹슨창 해골병',hp:2,maxHp:2,atk:2,def:0,move:1,range:1,remainingMove:0,remainingAttacks:0});
    }
    if(tutDemo.moved&&['move','attack'].includes(action)&&tutDemo.summoned){
      s.unitsP1.push({r:6,c:3,icon:'🦇',name:'처마밑 박쥐',hp:1,maxHp:1,atk:2,def:0,move:2,range:1,remainingMove:1,remainingAttacks:tutDemo.attacked?0:1});
    }
    if(['base','codex','finish'].includes(action)){
      s.unitsP1=[];
      s.pathsP1.push([2,3]);
      s.unitsP1.push({r:2,c:3,icon:'🏹',name:'들개 궁수',hp:3,maxHp:3,atk:2,def:0,move:2,range:3,remainingMove:2,remainingAttacks:1});
      // Do not erase the enemy path just because the unit was defeated in the previous lesson.
      s.unitsP2=s.unitsP2.filter(u=>!(u.r===5&&u.c===3));
    }
    return s;
  }
  function tutorialRenderBoard(action){
    const grid=document.getElementById('tut-grid');if(!grid)return;grid.innerHTML='';grid.classList.add('grid');
    const sc=tutScene(action),key=(r,c)=>tutCellKey(r,c),keyset=(arr)=>new Set(arr.map(x=>tutCellKey(x.r??x[0],x.c??x[1]))),ownPaths=keyset(sc.pathsP1),enemyPaths=keyset(sc.pathsP2),netKeys=keyset(sc.netCells||[]),ownUnits=new Map(sc.unitsP1.map(u=>[key(u.r,u.c),u])),enemyUnits=new Map(sc.unitsP2.map(u=>[key(u.r,u.c),u]));
    const unitInfo=name=>{try{return MONSTER_TYPES.find(m=>m.name===name)||{};}catch(_){return {};}};
    const bindClick=(el,fn)=>{el.style.cursor='pointer';el.addEventListener('click',fn);};
    for(let r=0;r<10;r++)for(let c=0;c<8;c++){
      if((r===0||r===9)&&c===4)continue;
      const el=document.createElement('div');el.className=`tut-cell cell ${(r+c)%2===0?'light':'dark'}`;el.dataset.cell=`${r},${c}`;el.dataset.r=String(r);el.dataset.c=String(c);
      if((r===0||r===9)&&c===3){
        el.style.gridColumn='4 / span 2';el.classList.add(r===0?'base-p2':'base-p1');
        const hp=r===0?tutDemo.p2BaseHp:tutDemo.p1BaseHp;
        el.innerHTML=`<span style="font-size:25px">🏰</span><span class="base-hp">${Math.max(0,hp)}/3</span>`;
      } else if(r===0||r===9){el.classList.add('void');}
      else if(netKeys.has(key(r,c))){
        if(tutDemo.netSummoned){el.classList.add('path','path-p1','last-created-path');}
        else if(r===6&&c===4){el.classList.add('preview-anchor');el.textContent='⚓';}
        else el.classList.add('preview-net');
      } else if(ownPaths.has(key(r,c))){el.classList.add('path','path-p1');if(tutDemo.pathBuilt&&r===6&&c===3)el.classList.add('last-created-path');}
      else if(enemyPaths.has(key(r,c))){el.classList.add('path','path-p2');}
      const uk=key(r,c),unit=ownUnits.get(uk)||enemyUnits.get(uk);
      if(unit){
        const def=unitInfo(unit.name),hp=unit.hp??def.hp??1,maxHp=unit.maxHp??def.maxHp??hp,move=unit.move??def.move??1,remainingMove=unit.remainingMove??move,remainingAttacks=unit.remainingAttacks??1,attacks=unit.attacks??def.attacks??1;
        const owner=ownUnits.has(uk)?1:2;
        el.innerHTML=`<span title="${unit.name}" style="font-size:21px;color:${owner===1?'#bfdbfe':'#fecaca'}">${unit.icon}</span><span style="font-size:9px;color:${owner===1?'#60a5fa':'#f87171'}">${hp}/${maxHp}</span><span class="unit-counter">👟${remainingMove}/${move} ⚔️${remainingAttacks}/${attacks}</span>`;
        el.dataset.unit=unit.name;
      }
      // Lesson 4: start path mode, then choose the connected empty board cell.
      if(action==='path'&&tutDemo.pathFlow===1){
        if(r===6&&c===3)el.classList.add('tut-target-cell');
        bindClick(el,()=>{
          if(r===6&&c===3&&!tutDemo.pathBuilt){
            if(tutDemo.earth<1)tutDemo.message='개척력이 부족합니다. 이 레슨을 건너뛰거나 자원 레슨으로 돌아가세요.';
            else{tutDemo.earth-=1;tutDemo.pathBuilt=true;tutDemo.pathFlow=2;tutDemo.message='길 생성 완료! (6,3)에 개척력 1개를 사용해 내 길을 한 칸 늘렸습니다.';}
          }else tutDemo.message='이번 예시에서는 노란색으로 표시된 빈칸 (6,3)을 눌러 주세요.';
          renderTutorial();
        });
      }
      // Lesson 6: the six-cell real cube-net layout appears before the gold anchor is clicked.
      if(action==='summon'&&tutDemo.summonFlow===7&&!tutDemo.netSummoned){
        if(r===6&&c===4)el.classList.add('tut-target-cell','tut-net-anchor');
        bindClick(el,()=>{
          if(r===6&&c===4){
            const cells=[{r:5,c:4},{r:6,c:4},{r:7,c:4},{r:6,c:5},{r:6,c:6},{r:6,c:7}];
            const valid=cells.every(p=>p.r>0&&p.r<9&&p.c>=0&&p.c<8&&!ownPaths.has(key(p.r,p.c))&&!enemyPaths.has(key(p.r,p.c))&&!(p.r===9||p.r===0));
            if(!valid)tutDemo.message='이번 예시 전개도가 놓일 공간을 확인하지 못했습니다. 다시 시도해 주세요.';
            else if(tutDemo.life<6||tutDemo.earth<5)tutDemo.message='전개도 소환에는 생명 6개와 개척력 5개가 필요합니다. 현재 자원을 확인하거나 이 단계를 건너뛰세요.';
            else{tutDemo.life-=6;tutDemo.earth-=5;tutDemo.summoned=true;tutDemo.netSummoned=true;tutDemo.summonLocation='6,4';tutDemo.summonFlow=8;tutDemo.message='전개도 소환 완료! 실제 전장처럼 여섯 칸이 파란 길로 펼쳐지고, 시작 면 (6,4)에 아르케니아 전투술사가 배치됐습니다.';}
          }else tutDemo.message='이번 예시에서는 금색 앵커 칸 (6,4)을 눌러 전개도를 펼쳐 주세요.';
          renderTutorial();
        });
      }
      // Lesson 12: select the example unit, then its destination.
      if(action==='move'&&tutDemo.moveFlow===1){
        if(r===7&&c===3)el.classList.add('tut-target-cell');
        bindClick(el,()=>{if(r===7&&c===3){tutDemo.moveFlow=2;tutDemo.message='처마밑 박쥐를 선택했습니다. 이제 한 칸 위의 연결된 길 (6,3)을 눌러 이동하세요.';}else tutDemo.message='처마밑 박쥐가 있는 칸 (7,3)을 먼저 선택하세요.';renderTutorial();});
      } else if(action==='move'&&tutDemo.moveFlow===2){
        if(r===6&&c===3)el.classList.add('tut-target-cell');
        bindClick(el,()=>{if(r===6&&c===3&&tutDemo.pathBuilt){tutDemo.moved=true;tutDemo.moveFlow=3;tutDemo.message='이동 완료! 처마밑 박쥐가 연결된 길을 따라 (7,3)에서 (6,3)으로 한 칸 이동했습니다.';}else tutDemo.message='이동할 수 있는 연결된 길 (6,3)을 눌러 주세요.';renderTutorial();});
      }
      // Lesson 13: select the attacker, then the enemy in range. Killing a unit never deletes its path.
      if(action==='attack'&&tutDemo.attackFlow===1){
        if(r===6&&c===3)el.classList.add('tut-target-cell');
        bindClick(el,()=>{if(r===6&&c===3){tutDemo.attackFlow=2;tutDemo.message='처마밑 박쥐를 선택했습니다. 사거리 1 안에 있는 해골 병사 (5,3)를 눌러 공격하세요.';}else tutDemo.message='공격할 처마밑 박쥐가 있는 (6,3)을 먼저 선택하세요.';renderTutorial();});
      } else if(action==='attack'&&tutDemo.attackFlow===2){
        if(r===5&&c===3)el.classList.add('tut-target-cell');
        bindClick(el,()=>{if(r===5&&c===3&&tutDemo.moved&&tutDemo.aiActed){tutDemo.attacked=true;tutDemo.attackFlow=3;tutDemo.message='공격 완료! ATK 2 − DEF 0 = 피해 2로 해골 병사를 처치했습니다. 빨간 길은 그대로 남습니다.';}else tutDemo.message='사거리 안의 해골 병사 (5,3)를 눌러 주세요.';renderTutorial();});
      }
      // Lesson 14: choose the archer before clicking the enemy base.
      if(action==='base'&&tutDemo.baseFlow===1){
        if(r===2&&c===3)el.classList.add('tut-target-cell');
        bindClick(el,()=>{if(r===2&&c===3){tutDemo.baseFlow=2;tutDemo.message='궁수를 선택했습니다. 이제 위쪽 빨간 상대 본진 (0,3)을 눌러 공격하세요.';}else tutDemo.message='먼저 궁수가 있는 (2,3)을 선택하세요.';renderTutorial();});
      } else if(action==='base'&&tutDemo.baseFlow===2){
        if(r===0&&c===3)el.classList.add('tut-target-cell');
        bindClick(el,()=>{if(r===0&&c===3){tutDemo.baseAttacked=true;tutDemo.baseFlow=3;tutDemo.p2BaseHp=2;tutDemo.message='본진 공격 완료! 상대 본진 체력이 3/3에서 2/3으로 줄었습니다.';}else tutDemo.message='상대 본진이 있는 보드 맨 위의 빨간 칸 (0,3)을 눌러 주세요.';renderTutorial();});
      }
      grid.appendChild(el);
    }
    if(action==='move'){const a=grid.querySelector('[data-cell="7,3"]'),b=grid.querySelector('[data-cell="6,3"]');if(a&&tutDemo.moveFlow===0)a.classList.add('tut-move-route');if(b&&tutDemo.moveFlow===2)b.classList.add('tut-move-route');}
    if(action==='attack'){const t=grid.querySelector('[data-cell="5,3"]');if(t&&tutDemo.attackFlow===2)t.classList.add('tut-target-cell');}
    const bs=document.getElementById('tut-base-status');if(bs)bs.innerHTML=`<span>🔵 내 본진 <b>${tutDemo.p1BaseHp}/3</b></span><span>🔴 상대 본진 <b>${tutDemo.p2BaseHp}/3</b></span>`;
  }
  function tutRequiredDone(s){if(!s)return true;switch(s.action){case'roll':return tutDemo.rolled;case'path':return tutDemo.pathBuilt;case'summon':return tutDemo.summoned;case'end':return tutDemo.turnEnded;case'ai':return tutDemo.aiActed;case'move':return tutDemo.moved;case'attack':return tutDemo.attacked;case'base':return tutDemo.baseAttacked;default:return true;}}
  function tutHandleAction(action){
    const s=TUT_STEPS[tutIndex];if(!s)return;
    switch(action){
      case'roll':
        if(tutDemo.rolled){tutDemo.message='이미 자원을 획득했습니다. 생명 8개와 개척력 6개가 표시되는지 확인하세요.';break;}
        tutDemo.rolled=true;tutDemo.life=8;tutDemo.earth=6;tutDemo.message='자원 획득 완료: 생명 +8, 개척력 +6. 길 생성 1개와 정식 전개도 소환 비용을 연습할 수 있도록 고정 지급했습니다.';break;
      case'path-start':
        if(tutDemo.pathBuilt){tutDemo.message='길을 이미 생성했습니다.';break;}
        tutDemo.pathFlow=1;tutDemo.message='이제 보드에서 노란색 목표 칸 (6,3)을 직접 클릭하세요. 개척력 1개가 사용됩니다.';break;
      case'summon-open':
        if(tutDemo.summoned){tutDemo.message='아르케니아 전투술사를 이미 전개도에 소환했습니다.';break;}
        if(!tutDemo.pathBuilt){tutDemo.message='먼저 길 생성 레슨을 완료해 전개도 앵커가 연결될 길을 만들어 주세요.';break;}
        if(tutDemo.life<6||tutDemo.earth<5){tutDemo.message='이 예시 전개도에는 생명 6개와 개척력 5개가 필요합니다. 필요한 자원을 확보하거나 이 단계를 건너뛰세요.';break;}
        tutDemo.summonFlow=1;tutDemo.message='소환 설정을 열었습니다. 이번에는 전개도를 사용하는 고정 예시를 따라가 봅니다.';break;
      case'summon-level-next': {
        const v=document.getElementById('tut-summon-level')?.value||'';
        if(v!=='6'){tutDemo.message='이번 예시는 생명 비용 6인 Lv.6 아르케니아 전투술사입니다. Lv.6을 선택해 주세요.';break;}
        tutDemo.summonLevel=v;tutDemo.summonFlow=2;tutDemo.message='Lv.6을 선택했습니다. 이제 몬스터 목록에서 아르케니아 전투술사를 선택하세요.';break;
      }
      case'summon-monster-next': {
        const v=document.getElementById('tut-summon-monster')?.value||'';
        if(v!=='아르케니아 전투술사'){tutDemo.message='이번 훈련은 아르케니아 전투술사 1마리로 진행합니다. 목록에서 아르케니아 전투술사를 골라 주세요.';break;}
        tutDemo.summonMonster=v;tutDemo.summonFlow=3;tutDemo.message='아르케니아 전투술사를 선택했습니다. 이제 소환할 마릿수를 정합니다.';break;
      }
      case'summon-count-next': {
        const v=document.getElementById('tut-summon-count')?.value||'';
        if(v!=='1'){tutDemo.message='이번 예시는 계산을 쉽게 하도록 아르케니아 전투술사 1마리만 소환합니다.';break;}
        tutDemo.summonCount=v;tutDemo.summonFlow=4;tutDemo.message='1마리를 선택했습니다. 총 생명 비용은 6입니다. 따라서 정식 전개도를 사용합니다.';break;
      }
      case'summon-method-next': {
        const v=document.getElementById('tut-summon-method')?.value||'';
        if(v!=='net'){tutDemo.message='총 생명 비용 6 이상은 정식 전개도를 선택합니다.';break;}
        tutDemo.summonMethod=v;tutDemo.summonFlow=5;tutDemo.message='정식 전개도를 선택했습니다. 이번 훈련에서 사용할 모양을 골라 주세요.';break;
      }
      case'summon-shape-next': {
        const v=document.getElementById('tut-summon-shape')?.value||'';
        if(v!=='cross'){tutDemo.message='이번 고정 장면에서는 모양 1번 “십자 날개형”을 사용합니다. 해당 모양을 선택해 주세요.';break;}
        tutDemo.summonShape=v;tutDemo.summonFlow=6;tutDemo.message='십자 날개형을 선택했습니다. 이제 시작 면(바닥면)을 선택합니다.';break;
      }
      case'summon-face-next': {
        const v=document.getElementById('tut-summon-face')?.value||'';
        if(v!=='1'){tutDemo.message='그림의 노란 1번 칸이 이번 예시의 시작 면입니다. 1번을 선택해 주세요.';break;}
        tutDemo.summonFace=v;tutDemo.summonFlow=7;tutDemo.message='1번 시작 면을 선택했습니다. 이제 보드에 표시된 여섯 칸 중 금색 앵커 (6,4)를 클릭하세요.';break;
      }
      case'exchange-life-earth':
        if(tutDemo.exchangeUsed){tutDemo.message='이번 턴 교환은 이미 끝났습니다.';break;}
        if(tutDemo.life<2||tutDemo.earth>=8){tutDemo.message='생명 2개가 필요하고 개척력 보유량이 8개 미만이어야 합니다.';break;}
        tutDemo.life-=2;tutDemo.earth+=1;tutDemo.exchangeUsed=true;tutDemo.message='교환 완료: 생명 −2, 개척력 +1. 이후 전개도 비용을 낼 수 있도록 생명 자원도 확인해 주세요.';break;
      case'exchange-earth-life':
        if(tutDemo.exchangeUsed){tutDemo.message='이번 턴 교환은 이미 끝났습니다.';break;}
        if(tutDemo.earth<4||tutDemo.life>=8){tutDemo.message='개척력 4개가 필요하고 소환력 보유량이 8개 미만이어야 합니다. 소환력이 최대치라면 이 방향은 사용할 수 없습니다.';break;}
        tutDemo.earth-=4;tutDemo.life+=1;tutDemo.exchangeUsed=true;tutDemo.message='교환 완료: 개척력 −4, 소환력 +1. 이번 훈련에서 이어질 전개도 실습에 필요한 자원은 다음 단계에서 다시 확인할 수 있습니다.';break;
      case'ability':tutDemo.message='특수능력 확인: 처마밑 박쥐의 16.7% 피해 회피는 설명용으로만 표시했고, 확률 판정은 하지 않았습니다.';break;
      case'method-instant':tutDemo.message='확인: 총 생명 비용 1~3은 기존 길 위에 바로 소환합니다.';break;
      case'method-mini':tutDemo.message='확인: 총 생명 비용 4~5는 기존 길 또는 간이 전개도(개척력 4개)를 사용할 수 있습니다.';break;
      case'method-net':tutDemo.message='확인: 총 생명 비용 6 이상은 정식 정육면체 전개도(개척력 5개)를 사용합니다.';break;
      case'phase-resource':tutDemo.message='확인: 자원 굴림 뒤 필요하면 자원 교환을 선택하고, 이후 자원 사용 단계로 갑니다.';break;
      case'phase-combat':tutDemo.message='확인: 소환 방식에 필요한 생명·개척력 비용을 낸 뒤, 전투 페이즈로 넘어갑니다.';break;
      case'end':tutDemo.turnEnded=true;tutDemo.message='훈련용 턴 종료를 실행했습니다. 다음 단계에서 고정된 상대 차례를 재현합니다.';break;
      case'ai-roll':tutDemo.aiRolled=true;tutDemo.aiLife=2;tutDemo.aiEarth=3;tutDemo.message='고정 AI 자원 적용: 생명 2, 개척력 3. 무작위 굴림은 사용하지 않았습니다.';break;
      case'ai-act':
        if(!tutDemo.aiRolled){tutDemo.message='먼저 고정 AI 자원 버튼을 눌러 주세요.';break;}
        if(tutDemo.aiActed){tutDemo.message='상대의 고정 행동은 이미 실행했습니다.';break;}
        tutDemo.aiLife-=1;tutDemo.aiEarth-=1;tutDemo.aiActed=true;tutDemo.message='고정 AI 행동 완료: 개척력 1개로 길을 잇고 생명 1개로 해골 병사를 소환했습니다.';break;
      case'move-start':
        if(!tutDemo.summoned||!tutDemo.pathBuilt){tutDemo.message='먼저 자원을 얻고 길 생성 및 소환 레슨을 확인해 주세요.';break;}
        tutDemo.moveFlow=1;tutDemo.message='보드에서 처마밑 박쥐가 있는 칸 (7,3)을 클릭하세요.';break;
      case'attack-start':
        if(!tutDemo.moved||!tutDemo.aiActed){tutDemo.message='먼저 이동 레슨과 상대의 고정 행동 레슨을 완료해 주세요.';break;}
        tutDemo.attackFlow=1;tutDemo.message='보드에서 공격할 처마밑 박쥐가 있는 칸 (6,3)을 클릭하세요.';break;
      case'base-start':tutDemo.baseFlow=1;tutDemo.message='보드에서 궁수가 있는 칸 (2,3)을 클릭하세요.';break;
      case'codex-open':openRosterModal();tutDemo.message='도감이 열렸습니다. 닫은 뒤 현재 레슨으로 돌아오세요.';break;
    }
    renderTutorial();
  }
  function tutAction(s){
    const el=document.getElementById('tut-action-content');if(!el)return;let html='';
    if(s.action==='roll'){
      html=`<div class="tutorial-card-label">턴 시작 · 자원 굴림</div><div class="tut-demo-step"><b>현재 단계: 자원 획득</b><p class="tut-demo-help">실전과 같은 흐름으로 버튼을 눌러 보세요. 훈련 전용 고정 결과는 생명 +8 · 개척력 +6입니다.</p><div class="tutorial-resource-top" style="padding:7px;background:#081321;border-radius:7px;margin:5px 0"><span>❤️ 생명 <b>${tutDemo.life}</b>/8</span><span>🌿 개척력 <b>${tutDemo.earth}</b>/8</span></div><button class="tut-demo-button orange" data-tut-do="roll" ${tutDemo.rolled?'disabled':''}>${tutDemo.rolled?'✅ 자원 획득 완료':'🎲 자원 굴리기'}</button><p class="tut-demo-help">${tutDemo.rolled?'고정 결과: ❤️ +8 · 🌿 +4.':'버튼을 눌러 자원을 받은 다음, 숫자가 바뀌는 것을 확인하세요.'}</p></div>`;
    } else if(s.action==='path') {
      html=tutDemo.pathBuilt?`<div class="tutorial-card-label">✅ 길 생성 완료</div><div class="tut-demo-step"><b>(6,3)에 길을 만들었습니다</b><p class="tut-demo-help">개척력 1개를 사용해 연결된 빈칸을 길로 바꿨습니다. 다음 레슨에서 이 길은 전개도 앵커가 연결될 발판이 됩니다.</p></div>`:
        tutDemo.pathFlow===0?`<div class="tutorial-card-label">길 생성 · 1/2</div><div class="tut-demo-step"><b>먼저 길 생성 모드 시작</b><p class="tut-demo-help">실전에서는 길 생성 버튼을 누른 다음, 보드에서 연결된 빈칸을 선택합니다.</p><button class="tut-demo-button orange" data-tut-do="path-start">🌿 길 1칸 생성 시작</button></div>`:
        `<div class="tutorial-card-label">길 생성 · 2/2</div><div class="tut-demo-step"><b>보드에서 위치 선택</b><p class="tut-demo-help">노란색으로 표시된 빈칸 (6,3)을 눌러 주세요. 성공하면 개척력 1개를 사용하고 길이 추가됩니다.</p><div style="padding:7px;background:#172554;border-radius:7px;color:#fde68a">👇 보드의 노란 목표 칸 (6,3)을 클릭하세요.</div></div>`;
    } else if(s.action==='summon') {
      const flow=tutDemo.summonFlow;
      if(tutDemo.netSummoned||flow===8){html=`<div class="tutorial-card-label">✅ 전개도 소환 완료</div><div class="tut-demo-step"><b>아르케니아 전투술사가 전개도에 배치되었습니다</b><p class="tut-demo-help">정사각형 여섯 칸으로 이루어진 전개도가 펼쳐졌습니다. 생명 6개와 개척력 5개를 사용했고, 몬스터는 시작 면(6,4)에 놓였습니다.</p><p class="tut-demo-help">다음 전투 레슨에서는 규칙을 쉽게 익히도록 별도의 처마밑 박쥐 예시로 이동·공격을 연습합니다.</p></div>`;}
      else if(flow===0){html=`<div class="tutorial-card-label">전개도 소환 · 1/8</div><div class="tut-demo-step"><b>몬스터 소환 버튼 누르기</b><p class="tut-demo-help">실전의 “몬스터 소환”과 같은 첫 단계입니다. 이 훈련 화면에서는 실제 경기를 바꾸지 않고 선택 과정을 재현합니다.</p><button class="tut-demo-button" data-tut-do="summon-open">🧙 몬스터 소환</button></div>`;}
      else if(flow===1){html=`<div class="tutorial-card-label">전개도 소환 · 2/8</div><div class="tut-demo-step"><b>1. 레벨 선택</b><p class="tut-demo-help">이번 예시는 총 생명 비용 6인 Lv.6 아르케니아 전투술사입니다.</p><select id="tut-summon-level" class="tut-demo-select"><option value="">레벨을 선택하세요</option>${Array.from({length:9},(_,i)=>`<option value="${i+1}">Lv.${i+1}</option>`).join('')}</select><button class="tut-demo-button" data-tut-do="summon-level-next">레벨 확인 →</button></div>`;}
      else if(flow===2){html=`<div class="tutorial-card-label">전개도 소환 · 3/8</div><div class="tut-demo-step"><b>2. 몬스터 선택</b><p class="tut-demo-help">선택한 레벨의 목록에서 아르케니아 전투술사를 고릅니다.</p><select id="tut-summon-monster" class="tut-demo-select"><option value="">몬스터를 선택하세요</option><option value="아르케니아 전투술사">🧙 아르케니아 전투술사</option><option value="깃발엄니 오크족장">🧌 깃발엄니 오크족장</option><option value="검은서약 기사">🤺 검은서약 기사</option><option value="이끼바위 골렘">🗿 이끼바위 골렘</option></select><button class="tut-demo-button" data-tut-do="summon-monster-next">몬스터 확인 →</button></div>`;}
      else if(flow===3){html=`<div class="tutorial-card-label">전개도 소환 · 4/8</div><div class="tut-demo-step"><b>3. 마릿수 선택</b><p class="tut-demo-help">이번에는 아르케니아 전투술사 1마리만 소환합니다.</p><select id="tut-summon-count" class="tut-demo-select"><option value="">마릿수를 선택하세요</option><option value="1">1마리 (Lv.5 이상 종별 경기당 1마리)</option></select><p class="tut-demo-help">계산: 생명 비용 6 × 1마리 = 총 비용 6</p><button class="tut-demo-button" data-tut-do="summon-count-next">마릿수 확인 →</button></div>`;}
      else if(flow===4){html=`<div class="tutorial-card-label">전개도 소환 · 5/8</div><div class="tut-demo-step"><b>4. 소환 방식 선택</b><p class="tut-demo-help">총 생명 비용이 6이므로 정식 정육면체 전개도를 선택합니다. 전개도는 땅 여섯 칸을 펼치고 시작 면에 유닛을 놓습니다.</p><select id="tut-summon-method" class="tut-demo-select"><option value="net">정식 전개도 소환 · 개척력 5개</option></select><button class="tut-demo-button" data-tut-do="summon-method-next">정식 전개도 선택 →</button></div>`;}
      else if(flow===5){html=`<div class="tutorial-card-label">전개도 소환 · 6/8</div><div class="tut-demo-step"><b>5. 전개도 모양 선택</b><p class="tut-demo-help">실전에서는 11개 정식 전개도 중 하나를 고릅니다. 이 기초 훈련에서는 십자 날개형 한 가지를 사용합니다.</p><select id="tut-summon-shape" class="tut-demo-select"><option value="">전개도 모양을 선택하세요</option><option value="cross">1. 십자 날개형</option><option value="stair">2. 장계단형 · 이후 연습</option><option value="branch">3. 갈래 계단형 · 이후 연습</option></select><button class="tut-demo-button" data-tut-do="summon-shape-next">모양 확인 →</button></div>`;}
      else if(flow===6){html=`<div class="tutorial-card-label">전개도 소환 · 7/8</div><div class="tut-demo-step"><b>6. 시작 면(바닥면) 선택</b><p class="tut-demo-help">그림의 노란 1번 칸이 시작 면입니다. 이 칸이 보드의 금색 앵커와 연결되고, 몬스터가 여기에 배치됩니다.</p><div class="tut-net-diagram" role="img" aria-label="실전 십자 날개형 전개도. 노란색 1번 칸이 시작 면"><span>5</span><i></i><i></i><i></i><span class="start">1</span><span>2</span><span>3</span><span>4</span><span>6</span><i></i><i></i><i></i></div><div class="tut-demo-help">노란 1번 면을 시작 면으로 선택합니다.</div><select id="tut-summon-face" class="tut-demo-select"><option value="">시작 면을 선택하세요</option><option value="1">1번 시작 면 (노란 칸)</option></select><button class="tut-demo-button" data-tut-do="summon-face-next">시작 면 확인 · 배치 위치 선택 →</button></div>`;}
      else if(flow===7){html=`<div class="tutorial-card-label">전개도 소환 · 8/8 · 보드 배치</div><div class="tut-demo-step"><b>금색 앵커 칸을 선택하세요</b><p class="tut-demo-help">1번 밑면을 고정한 예시입니다. 회전·뒤집기 없이 배치합니다. 내 길 (6,3)과 상하좌우로 연결된 금색 시작 면 (6,4)을 클릭하세요.</p><div style="padding:7px;border-radius:7px;background:#422006;color:#fde68a;font-size:10px">👇 금색 앵커 (6,4)를 클릭하면 땅과 몬스터가 함께 배치됩니다.</div></div>`;}
    } else {
      const common={
        exchange:'<div class="tutorial-card-label">선택형 자원 교환</div><button class="tut-demo-button purple" data-tut-do="exchange-life-earth">❤️ −2 → 🌿 +1 <span style="float:right">선택 사항</span></button><button class="tut-demo-button" data-tut-do="exchange-earth-life">🌿 −4 → ✨ +1 <span style="float:right">선택 사항</span></button><p class="tut-demo-help">한 턴 최대 1회 · 교환하지 않아도 불이익은 없습니다. 소환력이 8개라면 개척력→소환력 교환은 사용할 수 없습니다.</p>',
        ability:'<div class="tutorial-card-label">특수능력 예시 · 작은 몸집</div><button class="tut-demo-button purple" data-tut-do="ability">🦇 피해를 받을 때마다 16.7% 회피</button><p class="tut-demo-help">스웜에서는 개체별 판정. 이 훈련에서는 확률을 굴리지 않습니다.</p>',
        nets:'<div class="tutorial-card-label">비용에 맞는 소환 방식</div><button class="tut-demo-button" data-tut-do="method-instant">방식 비용 1~2 · 기존 길 위 즉시 소환</button><button class="tut-demo-button purple" data-tut-do="method-mini">방식 비용 3~5 · 즉시 소환 또는 간이 전개도(🌿4)</button><button class="tut-demo-button orange" data-tut-do="method-mini">방식 비용 6~7 · 간이 전개도(🌿4) 또는 정식 전개도(🌿5)</button><button class="tut-demo-button orange" data-tut-do="method-net">방식 비용 8 이상 · 정식 전개도(🌿5)</button><p class="tut-demo-help">간이 전개도는 4칸·개척력 4개, 정식 전개도는 6칸·개척력 5개를 사용합니다. 2마리 이상 무리는 방식 선택을 위한 비용 구간만 실제 총비용보다 1 낮게 계산하며, 실제 소모 소환력은 줄지 않습니다. 정식 전개도 소환 자체로 소환력이 추가 지급되지는 않습니다.</p>',
        phase:'<div class="tutorial-card-label">턴 순서</div><button class="tut-demo-button" data-tut-do="phase-resource">1. 자원 굴림 → 2. 선택형 교환</button><button class="tut-demo-button" data-tut-do="phase-combat">3. 자원 사용 → 4. 전투 페이즈</button><p class="tut-demo-help">생명·개척력 비용을 확인한 후 사용할 수 있는 행동을 고릅니다.</p>',
        end:'<div class="tutorial-card-label">턴 마무리</div><button class="tut-demo-button orange" data-tut-do="end">⏭️ 훈련용 턴 종료</button><p class="tut-demo-help">실전 경기를 건드리지 않는 고정 시연입니다.</p>',
        ai:`<div class="tutorial-card-label">상대 AI · 고정 예시</div><div class="tut-demo-step"><b>🤖 상대 차례 행동 완료</b><p class="tut-demo-help">AI는 생명 2개·개척력 3개를 얻고, 생명 1개·개척력 2개를 사용해 빨간 길을 연결하고 해골 병사를 배치했습니다.</p><p class="tut-demo-help">다음 레슨에서는 내 처마밑 박쥐가 연결된 길을 따라 이동합니다. 이 화면은 실전 경기를 바꾸지 않는 고정 예시입니다.</p></div>`,
        move:tutDemo.moved?'<div class="tutorial-card-label">이동 완료</div><p class="tut-demo-help">처마밑 박쥐가 (7,3)에서 (6,3)으로 한 칸 이동했습니다.</p>':tutDemo.moveFlow===0?'<div class="tutorial-card-label">이동 · 1/3</div><button class="tut-demo-button" data-tut-do="move-start">👟 이동 시연 시작</button><p class="tut-demo-help">먼저 이동할 유닛을 보드에서 선택하고, 이동할 길 칸을 선택합니다.</p>':tutDemo.moveFlow===1?'<div class="tutorial-card-label">이동 · 2/3</div><p class="tut-demo-help">처마밑 박쥐가 있는 칸 (7,3)을 클릭하세요.</p>':'<div class="tutorial-card-label">이동 · 3/3</div><p class="tut-demo-help">이동할 목적지 (6,3)을 클릭하세요.</p>',
        attack:tutDemo.attacked?'<div class="tutorial-card-label">공격 완료</div><p class="tut-demo-help">ATK 2 − DEF 0 = 피해 2로 해골 병사를 처치했습니다.</p>':tutDemo.attackFlow===0?'<div class="tutorial-card-label">공격 · 1/3</div><button class="tut-demo-button orange" data-tut-do="attack-start">💥 공격 시연 시작</button><p class="tut-demo-help">공격할 유닛을 고른 다음, 사거리 안의 적 칸을 선택합니다.</p>':tutDemo.attackFlow===1?'<div class="tutorial-card-label">공격 · 2/3</div><p class="tut-demo-help">처마밑 박쥐가 있는 칸 (6,3)을 클릭하세요.</p>':'<div class="tutorial-card-label">공격 · 3/3</div><p class="tut-demo-help">사거리 1 안의 해골 병사 (5,3)를 클릭하세요.</p>',
        base:tutDemo.baseAttacked?'<div class="tutorial-card-label">본진 공격 완료</div><p class="tut-demo-help">상대 본진 HP가 3에서 2로 줄었습니다.</p>':tutDemo.baseFlow===0?'<div class="tutorial-card-label">본진 공격 · 1/3</div><button class="tut-demo-button orange" data-tut-do="base-start">🎯 본진 공격 시연 시작</button><p class="tut-demo-help">궁수를 선택한 다음, 상대 본진을 선택합니다.</p>':tutDemo.baseFlow===1?'<div class="tutorial-card-label">본진 공격 · 2/3</div><p class="tut-demo-help">궁수가 있는 칸 (2,3)을 선택하세요.</p>':'<div class="tutorial-card-label">본진 공격 · 3/3</div><p class="tut-demo-help">보드 맨 위의 빨간 상대 본진 (0,3)을 선택하세요.</p>',
        codex:'<div class="tutorial-card-label">도감 둘러보기</div><button class="tut-demo-button purple" data-tut-do="codex-open">📚 몬스터 도감 열기</button><p class="tut-demo-help">특수능력과 스탯·역할을 비교해 보세요. 도감을 닫으면 튜토리얼로 돌아옵니다.</p>',
        finish:'<div class="tutorial-card-label">훈련 완료</div><button class="tut-demo-button" data-tut-do="restart">🏆 처음부터 다시 훈련할 수 있습니다</button>'
      };
      html=common[s.action]||'<div class="tutorial-card-label">규칙 설명</div><p>장면을 보고 다음 단계로 넘어가세요.</p>';
    }
    el.innerHTML=html;
    const status=document.createElement('p');status.id='tut-action-status';status.style.cssText='margin:7px 0 0;padding:7px 8px;border-radius:7px;background:#081321;color:#a7f3d0;font-size:10px;line-height:1.5';status.textContent=tutDemo.message||'이 카드의 안내에 따라 버튼·선택 항목·보드 칸을 직접 눌러 보세요. 모든 결과는 훈련용이며 실전 경기 상태는 바뀌지 않습니다.';el.appendChild(status);
    el.querySelectorAll('[data-tut-do]').forEach(btn=>{
      const action=btn.dataset.tutDo;
      if(action==='restart'){btn.title='튜토리얼 처음부터 다시 보기';btn.addEventListener('click',restartTutorial);return;}
      if(action==='exchange-life-earth')btn.disabled=tutDemo.exchangeUsed||(tutDemo.life<2||tutDemo.earth>=8);
      if(action==='exchange-earth-life')btn.disabled=tutDemo.exchangeUsed||(tutDemo.earth<4||tutDemo.life>=8);
      if(action==='roll')btn.disabled=tutDemo.rolled;
      if(action==='summon-open')btn.disabled=tutDemo.summoned||!tutDemo.pathBuilt||tutDemo.life<6||tutDemo.earth<5;
      if(action==='path-start')btn.disabled=tutDemo.pathBuilt||tutDemo.earth<1;
      if(action==='end')btn.disabled=tutDemo.turnEnded;
      if(action==='ai-roll')btn.disabled=tutDemo.aiRolled;
      if(action==='ai-act')btn.disabled=!tutDemo.aiRolled||tutDemo.aiActed;
      if(action==='move-start')btn.disabled=tutDemo.moved||!tutDemo.summoned||!tutDemo.pathBuilt;
      if(action==='attack-start')btn.disabled=tutDemo.attacked||!tutDemo.moved||!tutDemo.aiActed;
      if(action==='base-start')btn.disabled=tutDemo.baseAttacked;
      if(action==='summon-open'&&tutDemo.summoned)btn.textContent='✅ 전개도 소환 완료';
      if(action==='path-start'&&tutDemo.pathBuilt)btn.textContent='✅ 길 생성 완료';
      btn.addEventListener('click',()=>tutHandleAction(action));
    });
  }
  function clearSpotlights(){document.querySelectorAll('.tutorial-spotlight').forEach(el=>el.classList.remove('tutorial-spotlight'));}
  function tutHighlight(selector){clearSpotlights();if(!selector)return;const root=document.getElementById('tutorial-screen');const target=root?.querySelector(selector);if(target)target.classList.add('tutorial-spotlight');}
  function tutorialSkipCurrent(){
    const s=TUT_STEPS[tutIndex];if(!s||tutRequiredDone(s))return;
    if(!confirm('이 단계의 클릭 동작을 건너뛰고 예시 상태로 넘어갈까요?'))return;
    switch(s.action){
      case'roll':tutDemo.rolled=true;tutDemo.life=8;tutDemo.earth=6;break;
      case'path':if(!tutDemo.pathBuilt&&tutDemo.earth>0)tutDemo.earth-=1;tutDemo.pathBuilt=true;tutDemo.pathFlow=2;break;
      case'summon':tutDemo.summoned=true;tutDemo.netSummoned=true;tutDemo.summonLevel='6';tutDemo.summonMonster='아르케니아 전투술사';tutDemo.summonCount='1';tutDemo.summonMethod='net';tutDemo.summonShape='cross';tutDemo.summonFace='1';tutDemo.summonLocation='6,4';tutDemo.life=Math.max(0,tutDemo.life-6);tutDemo.earth=Math.max(0,tutDemo.earth-5);tutDemo.summonFlow=8;break;
      case'end':tutDemo.turnEnded=true;break;
      case'ai':tutDemo.aiRolled=true;tutDemo.aiLife=1;tutDemo.aiEarth=1;tutDemo.aiActed=true;break;
      case'move':tutDemo.moved=true;tutDemo.moveFlow=3;break;
      case'attack':tutDemo.attacked=true;tutDemo.attackFlow=3;break;
      case'base':tutDemo.baseAttacked=true;tutDemo.baseFlow=3;tutDemo.p2BaseHp=2;break;
    }
    tutDemo.message='이 단계는 건너뛰었습니다. 다음 예시를 계속 볼 수 있습니다.';renderTutorial();
  }
  function renderTutorial(){
    const s=TUT_STEPS[tutIndex];if(!s)return;
    if(s.action==='ai'&&!tutDemo.aiActed){tutDemo.aiRolled=true;tutDemo.aiActed=true;tutDemo.aiLife=1;tutDemo.aiEarth=1;tutDemo.message='AI 예시 완료: 생명 2·개척력 3을 얻은 뒤 생명 1·개척력 2를 사용해 길을 잇고 해골 병사를 배치했습니다.';}
    tutorialRenderBoard(s.action);
    const set=(id,v)=>{const el=document.getElementById(id);if(el)el.textContent=String(v);};
    set('tut-step-count',`${tutIndex+1} / ${TUT_STEPS.length}`);set('tut-current-counter',`${tutIndex+1} / ${TUT_STEPS.length}`);set('tut-step-category',s.cat);set('tut-step-title',s.title);set('tut-callout-eyebrow',`LESSON ${String(tutIndex+1).padStart(2,'0')} · ${s.cat.toUpperCase()}`);set('tut-callout-icon',s.icon);set('tut-callout-title',s.title);set('tut-callout-text',s.text);set('tut-callout-detail',s.detail);set('tut-tip-title','기억할 점');set('tut-tip-text',s.tip);
    set('tut-life',tutIndex>=2?tutDemo.life:0);set('tut-earth',tutIndex>=2?tutDemo.earth:0);set('tut-resource-caption',s.action==='roll'?(tutDemo.rolled?'획득 완료: 생명 +8 · 개척력 +6':'자원 굴리기 버튼을 눌러 획득하세요'):s.action==='ai'?`상대 고정 예시 자원: 생명 ${tutDemo.aiLife} · 개척력 ${tutDemo.aiEarth}`:'고정 시나리오 자원 · 실전 경기와 별개');
    const progress=document.getElementById('tut-progress-bar');if(progress)progress.style.width=`${(tutIndex+1)/TUT_STEPS.length*100}%`;
    const prev=document.getElementById('tut-prev'),next=document.getElementById('tut-next');
    if(prev)prev.disabled=tutIndex===0;
    if(next){next.textContent=tutIndex===TUT_STEPS.length-1?'↺ 처음부터 다시 보기':'다음 단계 →';next.onclick=tutIndex===TUT_STEPS.length-1?restartTutorial:tutorialNext;const done=tutRequiredDone(s);next.disabled=tutIndex<TUT_STEPS.length-1&&!done;next.title=next.disabled?'훈련 행동을 완료하거나 아래 건너뛰기를 선택하세요.':'다음 단계로 이동';}
    let skip=document.getElementById('tut-skip');const controls=document.querySelector('#tutorial-screen .tutorial-controls');
    if(!skip&&controls){skip=document.createElement('button');skip.id='tut-skip';skip.type='button';skip.textContent='이번 단계 건너뛰기';skip.onclick=tutorialSkipCurrent;controls.appendChild(skip);}
    if(skip){skip.style.display=(!tutRequiredDone(s)&&['roll','path','summon','end','ai','move','attack','base'].includes(s.action))?'inline-block':'none';}
    tutAction(s);
    const oldSwarmNote=document.getElementById('tut-swarm-note');if(oldSwarmNote)oldSwarmNote.remove();
    if(s.action==='summon'){const note=document.createElement('div');note.id='tut-swarm-note';note.className='tut-swarm-note';note.innerHTML='<b>🐾 스웜과 소환 한도</b><div>스웜은 같은 종류 몬스터를 한 칸에 겹쳐 운용하는 것입니다.</div><div><b>한 칸의 스웜 한도</b> · Lv.1 최대 5마리 / Lv.2 최대 4마리 / Lv.3 이상 최대 3마리 (녹슨창 해골병 특례 6마리)</div><div><b>한 게임 소환 한도</b> · Lv.1~2는 전장 한도·충전량 적용 / Lv.3은 플레이어별 종당 누적 4마리 / Lv.4는 양측 합산 누적 3마리(한 번에 최대 2마리, 동종 생존 중에만 보충·전멸 후 재소환 불가) / Lv.5는 플레이어별 종당 1마리 / Lv.6~8은 양측 합산 종당 1마리 / 일반 Lv.9는 직접 소환 잠금</div><div class="tut-demo-help">Lv.4는 한 번에 최대 2마리까지 소환할 수 있습니다.</div>';document.getElementById('tut-action-panel')?.appendChild(note);}
    let spotlight=s.focus;
    if(s.action==='roll')spotlight='#tut-action-panel';
    if(s.action==='path')spotlight=tutDemo.pathFlow===1?'[data-cell="6,3"]':'#tut-action-panel';
    if(s.action==='summon')spotlight=tutDemo.summonFlow===7?'[data-cell="6,4"]':'#tut-action-panel';
    if(s.action==='move')spotlight=tutDemo.moveFlow===1?'[data-cell="7,3"]':tutDemo.moveFlow===2?'[data-cell="6,3"]':'#tut-action-panel';
    if(s.action==='attack')spotlight=tutDemo.attackFlow===1?'[data-cell="6,3"]':tutDemo.attackFlow===2?'[data-cell="5,3"]':'#tut-action-panel';
    if(s.action==='base')spotlight=tutDemo.baseFlow===1?'[data-cell="2,3"]':tutDemo.baseFlow===2?'[data-cell="0,3"]':'#tut-action-panel';
    if(s.cat==='승리 조건'){clearSpotlights();['[data-cell="0,3"]','[data-cell="9,3"]'].forEach(sel=>{const e=document.querySelector(`#tutorial-screen ${sel}`);if(e)e.classList.add('tutorial-spotlight');});}
    else tutHighlight(spotlight);
    const target=document.querySelector(`#tutorial-screen ${spotlight}`);
    if(target&&['path','summon','move','attack','base'].includes(s.action)&&((s.action==='path'&&tutDemo.pathFlow===1)||(s.action==='summon'&&tutDemo.summonFlow===7)||(s.action==='move'&&tutDemo.moveFlow>0&&tutDemo.moveFlow<3)||(s.action==='attack'&&tutDemo.attackFlow>0&&tutDemo.attackFlow<3)||(s.action==='base'&&tutDemo.baseFlow>0&&tutDemo.baseFlow<3))){setTimeout(()=>{if(target.isConnected)target.scrollIntoView({block:'nearest',behavior:'smooth'});},30);}
  }
  function tutEnterStep(index){tutIndex=Math.max(0,Math.min(TUT_STEPS.length-1,index));tutDemo.message='';renderTutorial();}
  window.openTutorial=function(){tutDemo=tutFreshState();tutIndex=0;const screen=document.getElementById('tutorial-screen');if(screen){switchScreen('tutorial-screen');renderTutorial();}};
  window.exitTutorial=function(){clearSpotlights();switchScreen('main-menu');};
  window.restartTutorial=function(){tutDemo=tutFreshState();tutIndex=0;renderTutorial();};
  window.tutorialPrev=function(){if(tutIndex>0)tutEnterStep(tutIndex-1);};
  window.tutorialNext=function(){if(tutIndex<TUT_STEPS.length-1){if(!tutRequiredDone(TUT_STEPS[tutIndex])){tutDemo.message='먼저 강조된 훈련 행동 버튼을 눌러 예시를 실행하세요. 언제든 튜토리얼을 나갈 수 있습니다.';renderTutorial();return;}tutEnterStep(tutIndex+1);}else restartTutorial();};
  document.addEventListener('DOMContentLoaded',()=>{const screen=document.getElementById('tutorial-screen');if(screen)screen.addEventListener('keydown',e=>{if(e.key==='Escape')exitTutorial();if(e.key==='ArrowRight')tutorialNext();if(e.key==='ArrowLeft')tutorialPrev();});});
})();
