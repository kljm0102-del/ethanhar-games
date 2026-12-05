
(function(){
  const v215State=window.v215State={stage:'roll',autoRoll:false,rollDone:false,rollInProgress:false,rollTimer:null,rollCompleteTimer:null,rollToken:0,summonUsed:false,pathMode:null,createdThisTurn:0,aiActions:0,pendingSummonEarth:0,exchangeUsed:false};
  const v215OldStartGame=startGame;
  const v215OldEndCombatPhase=endCombatPhase;
  const v215OldOpenSummonModal=openSummonModal;
  const v215OldConfirmSummonModal=confirmSummonModal;
  const v215OldCancelPendingAction=typeof cancelPendingAction==='function'?cancelPendingAction:null;
  const v215OldUpdateActionButtons=updateActionButtons;
  const v215OldUpdateHUD=updateHUD;
  const v215OldRunAITurn=runAITurn;
  if(v215OldCancelPendingAction)cancelPendingAction=function(){v215State.pendingSummonEarth=0;return v215OldCancelPendingAction.apply(this,arguments);};
  const v215OldActionStartSinglePath=actionStartSinglePath;
  const v215OldActionStartDestroyPath=actionStartDestroyPath;
  const v215OldConfirmDestroySelection=confirmDestroySelection;
  const v215OldFinish=finishActionAndAutoTransition;
  let v215Finishing=false;
  function v215Player(p=currentPlayer){return p===1?p1:p2;}
  function v215InitPlayer(p){p.earth=0;p.life=p.stars||0;p.lastLifeRoll=0;p.lastEarthRoll=0;}
  function v215CancelRollAnimation(){
    if(v215State.rollTimer){clearInterval(v215State.rollTimer);v215State.rollTimer=null;}
    if(v215State.rollCompleteTimer){clearTimeout(v215State.rollCompleteTimer);v215State.rollCompleteTimer=null;}
    v215State.rollToken=(Number(v215State.rollToken)||0)+1;
    v215State.rollInProgress=false;
    const modal=document.getElementById('dice-modal');if(modal)modal.style.display='none';
  }
  function v215EnsureUI(){
    const controls=document.getElementById('action-controls');if(!controls)return;
    let panel=document.getElementById('v215-resource-panel');
    if(!panel){panel=document.createElement('div');panel.id='v215-resource-panel';panel.style.cssText='width:100%;display:flex;flex-direction:column;gap:8px;padding:10px;margin:6px 0;background:#0f172a;border:1px solid #334155;border-radius:10px;color:#e2e8f0;font-size:12px;';
      panel.innerHTML=`<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b style="color:#c4b5fd">✨ 소환력 <span id="v215-life-count">0</span>/8</b><b style="color:#fbbf24">🎁 보상 소환력 <span id="v215-bonus-count">0</span>/2</b><b style="color:#7dd3fc">🌿 개척력 <span id="v215-earth-count">0</span>/8</b><span id="v215-stage-label" style="color:#cbd5e1;margin-left:auto">자원 굴림 대기</span></div><div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap"><button id="v215-roll" onclick="actionRollDice()" style="margin:0">🎲 자원 굴리기</button><label style="display:flex;gap:5px;align-items:center;color:#cbd5e1"><input id="v215-auto-roll" type="checkbox" style="width:auto;margin:0"> 자동 굴림</label></div><div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap"><button id="v215-ex-life-earth" onclick="v215Exchange('life-earth')" style="margin:0;background:#7c3aed">✨ −2 → 🌿 +1</button><button id="v215-ex-earth-life" onclick="v215Exchange('earth-life')" style="margin:0;background:#0e7490">🌿 −4 → ✨ +1</button><button id="v215-skip-exchange" onclick="v215FinishExchange()" style="margin:0;background:#475569">교환 없이 계속</button><button id="v215-start-combat" onclick="v215StartCombat()" style="margin:0;background:#b45309">⚔️ 전투 페이즈 시작</button></div><div id="v215-resource-note" style="color:#94a3b8">턴 시작 시 두 자원을 각각 굴립니다. 자원 행동은 보유량 범위에서 여러 번 할 수 있습니다.</div>`;
      controls.appendChild(panel);
    }
    const toggle=document.getElementById('v215-auto-roll');if(toggle&&!toggle.dataset.bound){toggle.dataset.bound='1';toggle.checked=v215State.autoRoll;toggle.addEventListener('change',()=>{v215State.autoRoll=toggle.checked;if(v215State.autoRoll&&v215State.stage==='roll'&&!(isAI&&window.__qaCPU(currentPlayer)))actionRollDice();v215UpdateUI();});}
    v215UpdateUI();
  }
  function v215UpdateUI(){
    const p=v215Player();
    const set=(id,val)=>{const e=document.getElementById(id);if(e)e.textContent=String(val);};
    set('v215-life-count',p.stars||0);set('v215-bonus-count',p.baseRewardStars||0);set('v215-earth-count',p.earth||0);
    const labels={roll:'자원 굴림 대기',exchange:'자원 교환',spend:'자원 사용',combat:'전투 페이즈',selection:'배치 선택 중'};set('v215-stage-label',labels[v215State.stage]||'자원 사용');
    const roll=document.getElementById('v215-roll');if(roll){roll.disabled=v215State.stage!=='roll'||v215State.rollInProgress||(isAI&&window.__qaCPU(currentPlayer));roll.style.opacity=roll.disabled?'.45':'1';}
    const auto=document.getElementById('v215-auto-roll');if(auto)auto.checked=v215State.autoRoll;
    const ex1=document.getElementById('v215-ex-life-earth'),ex2=document.getElementById('v215-ex-earth-life'),skip=document.getElementById('v215-skip-exchange');
    if(ex1)ex1.disabled=v215State.stage!=='exchange'||p.stars<2||p.earth>=8;
    if(ex2)ex2.disabled=v215State.stage!=='exchange'||p.earth<4||p.stars>=8;
    if(skip)skip.disabled=v215State.stage!=='exchange';
    const combat=document.getElementById('v215-start-combat');if(combat)combat.disabled=v215State.stage!=='spend'||(isAI&&window.__qaCPU(currentPlayer));
    const note=document.getElementById('v215-resource-note');if(note){if(v215State.stage==='roll')note.textContent='생명의 주사위와 개척력의 주사위를 각각 굴려 1·2·3을 얻습니다. 자원별 최대 보유량은 8개입니다.';else if(v215State.stage==='exchange')note.textContent='교환 비율: 소환력 2개 → 개척력 1개 / 개척력 4개 → 소환력 1개. 교환을 마치면 자원을 사용할 수 있습니다.';else if(v215State.stage==='spend')note.textContent=`이번 턴 사용 현황: 소환 ${v215State.summonUsed?'완료':'가능'} · 길 작업 ${v215State.pathMode==='create'?'생성 선택':v215State.pathMode==='destroy'?'파괴 선택':'미사용'} · 남은 개척력 ${p.earth||0}`;else if(v215State.stage==='combat')note.textContent='전투 단계입니다. 가능한 몬스터 행동을 마친 뒤 전투 턴 종료를 누르세요.';}
    const rollBtn=document.getElementById('btn-roll');if(rollBtn)rollBtn.style.display='none';
    const skipAction=document.querySelector('#action-controls button[onclick="skipActionPhase()"]');if(skipAction)skipAction.style.display='none';
    if(typeof v215OldUpdateActionButtons==='function')v215OldUpdateActionButtons();
  }
  function v215QueueTurn(fn,delay){const actor=Number(currentPlayer),turn=window.__v11086TurnSerial,player=v215Player(actor);return window.dttWatch.schedule(()=>{if(Number(currentPlayer)===actor&&window.__v11086TurnSerial===turn&&v215Player(actor)===player)fn();},delay);}
  window.v215QueueTurn=v215QueueTurn;
  function v215ShowStage(stage){v215State.stage=stage;phase=stage==='combat'?'combat':'action';hasActedThisTurn=false;document.getElementById('action-controls').style.display=stage==='combat'?'none':'flex';document.getElementById('combat-controls').style.display=stage==='combat'?'flex':'none';v215UpdateUI();updateHUD();renderBoard();}
  window.v215ShowStage=v215ShowStage;window.v215UpdateUI=v215UpdateUI;
  startGame=function(vsAI,diff){v215CancelRollAnimation();v215OldStartGame.apply(this,arguments);v215InitPlayer(p1);v215InitPlayer(p2);v215State.stage='roll';v215State.rollDone=false;v215State.rollInProgress=false;v215State.summonUsed=false;v215State.pathMode=null;v215State.createdThisTurn=0;v215State.aiActions=0;v215State.pendingSummonEarth=0;v215State.exchangeUsed=false;v215EnsureUI();v215ShowStage('roll');if(isAI&&window.__qaCPU(currentPlayer))v215QueueTurn(v215BeginAITurn,350);else if(v215State.autoRoll)v215QueueTurn(actionRollDice,180);};
  actionRollDice=function(){
    if(v215State.stage!=='roll'||v215State.rollInProgress)return;
    const p=v215Player();v215State.rollInProgress=true;const token=v215State.rollToken=(Number(v215State.rollToken)||0)+1;
    closeAllModals();const modal=document.getElementById('dice-modal'),face=document.getElementById('dice-rolling-face'),result=document.getElementById('dice-result-text');
    if(!modal||!face||!result){v215State.rollInProgress=false;return;}
    modal.style.display='flex';v215UpdateUI();const faces=['⚀','⚁','⚂'];let count=0;
    v215State.rollTimer=setInterval(()=>{
      if(token!==v215State.rollToken||!v215State.rollInProgress){clearInterval(v215State.rollTimer);v215State.rollTimer=null;return;}
      face.innerText=faces[Math.floor(window.dttPresentationRandom()*faces.length)]+'  '+faces[Math.floor(window.dttPresentationRandom()*faces.length)];
      if(++count>5){clearInterval(v215State.rollTimer);v215State.rollTimer=null;
        const __v131IsAiRoll=!!(isAI&&window.__qaCPU(currentPlayer)),__v131BiasMode=window.__v131AIResourceDiceBias?.mode||'off';const life=window.v131RollResourceDie(aiDifficulty,__v131BiasMode,__v131IsAiRoll),earth=window.v131RollResourceDie(aiDifficulty,__v131BiasMode,__v131IsAiRoll),oldLife=p.stars||0,oldEarth=p.earth||0;
        p.lastLifeRoll=life;p.lastEarthRoll=earth;p.stars=Math.min(8,oldLife+life);p.life=p.stars;p.earth=Math.min(8,oldEarth+earth);
        face.innerText=['⚀','⚁','⚂'][life-1]+'  '+['⚀','⚁','⚂'][earth-1];result.innerText=`생명 +${life} ( ${oldLife}→${p.stars} ) · 개척력 +${earth} ( ${oldEarth}→${p.earth} )`;
        v215State.rollCompleteTimer=setTimeout(()=>{
          if(token!==v215State.rollToken||!v215State.rollInProgress||v215State.stage!=='roll'||v215Player()!==p)return;
          v215State.rollCompleteTimer=null;v215State.rollInProgress=false;modal.style.display='none';v215State.rollDone=true;
          v215ShowStage('exchange');logMessage(`[자원 굴림] P${currentPlayer}: 생명 ${life}, 개척력 ${earth} (보유 생명 ${p.stars}/8 · 개척력 ${p.earth}/8)`,currentPlayer);
          if(isAI&&window.__qaCPU(currentPlayer))v215QueueTurn(v215FinishExchange,180);
        },1800);
      }
    },45);
  };
  window.v215Exchange=function(which){if(v215State.stage!=='exchange')return;const p=v215Player();if(which==='life-earth'){if(p.stars<2||p.earth>=8)return;p.stars-=2;p.life=p.stars;p.earth=Math.min(8,p.earth+1);logMessage(`[자원 교환] 생명 2 → 개척력 1`,currentPlayer);}else{if(p.earth<4||p.stars>=8)return;p.earth-=4;p.stars=Math.min(8,p.stars+1);p.life=p.stars;logMessage(`[자원 교환] 개척력 4 → 소환력 1`,currentPlayer);}v215UpdateUI();updateHUD();};
  window.v215FinishExchange=function(){if(v215State.stage!=='exchange')return;v215ShowStage('spend');if(isAI&&window.__qaCPU(currentPlayer))v215QueueTurn(v215RunAIResourceActions,200);};
  window.v215StartCombat=function(){if(v215State.stage!=='spend')return;v215ShowStage('combat');logMessage(`[P${currentPlayer}] 전투 페이즈 시작`,currentPlayer);if(isAI&&window.__qaCPU(currentPlayer))v215QueueTurn(runAICombatPhase,200);else if(typeof scheduleAutoEndIfNoCombatActions==='function')scheduleAutoEndIfNoCombatActions();};
  window.v215BeginAITurn=window.v215BeginAITurn||function(){if(!isAI||!window.__qaCPU(currentPlayer))return;v215CancelRollAnimation();v215State.stage='roll';v215State.rollDone=false;v215State.summonUsed=false;v215State.pathMode=null;v215State.createdThisTurn=0;v215State.aiActions=0;v215ShowStage('roll');actionRollDice();};
  function v215BeginAITurn(){if(!isAI||!window.__qaCPU(currentPlayer))return;v215CancelRollAnimation();v215State.stage='roll';v215State.rollDone=false;v215State.summonUsed=false;v215State.pathMode=null;v215State.createdThisTurn=0;v215State.aiActions=0;v215ShowStage('roll');actionRollDice();}
  function v215RunAIResourceActions(){if(!isAI||!window.__qaCPU(currentPlayer)||v215State.stage!=='spend')return;v215State.aiActions=0;v215OldRunAITurn();}
  finishActionAndAutoTransition=function(summaryLog,isDiceAction=false){
    if(v215Finishing)return;v215Finishing=true;
    try{
      const p=v215Player();const msg=String(summaryLog||'');
      if(/소환/.test(msg)&&!isDiceAction){v215State.summonUsed=true;if(v215State.pendingSummonEarth>0){p.earth=Math.max(0,(p.earth||0)-v215State.pendingSummonEarth);v215State.pendingSummonEarth=0;}else if(isAI&&window.__qaCPU(currentPlayer)){if(/간이 전개도 소환|간이전개도 소환/.test(msg))p.earth=Math.max(0,(p.earth||0)-4);else if(/전개도 소환/.test(msg))p.earth=Math.max(0,(p.earth||0)-5);}}
      if(/길 파괴|전술 길 파괴/.test(msg)){if(!window.__v1101DestroyCostAlreadyPaid)p.earth=Math.max(0,(p.earth||0)-2);window.__v1101DestroyCostAlreadyPaid=false;v215State.pathMode='destroy';}
      else if(/길 생성|길 확장|전술 확장|积极扩展|인접한 길.*칸 생성|AI 적극 확장/.test(msg)&&!(/전개도 소환|간이 전개도 소환/.test(msg))){const mt=msg.match(/(?:생성|확장)\s*(\d+)\s*칸|(\d+)\s*칸\s*(?:생성|확장)|(?:인접한\s*)?(\d+)\s*칸/);const n=Math.max(1,Number(mt?.[1]||mt?.[2]||mt?.[3]||1));if(!window.__v1109BuildCostAlreadyPaid)p.earth=Math.max(0,(p.earth||0)-n);window.__v1109BuildCostAlreadyPaid=false;v215State.pathMode='create';v215State.createdThisTurn+=n;}
      if(!isDiceAction){p.lastActionWasDice=false;p.lastDiceGain=0;}
      hasActedThisTurn=false;phase='action';v215State.stage='spend';document.getElementById('action-cancel-bar').style.display='none';document.getElementById('rotation-panel').style.display='none';document.getElementById('destroy-selection-panel').style.display='none';document.getElementById('combat-selection-bar').style.display='none';document.getElementById('action-controls').style.display='flex';document.getElementById('combat-controls').style.display='none';logMessage(msg,currentPlayer);v215UpdateUI();updateHUD();renderBoard();
      if(isAI&&window.__qaCPU(currentPlayer)){v215State.aiActions++;v215QueueTurn(()=>{if(v215State.stage==='spend'&&v215State.aiActions<3&&((p.stars||0)>0||(p.earth||0)>0))v215OldRunAITurn();else v215StartCombat();},200);}
    }finally{v215Finishing=false;}
  };
  const v215OldActionOpenNetSelector=actionOpenNetSelector;
  actionOpenNetSelector=function(isForPathOnly=false){if(v215State.stage!=='spend')return;if(isForPathOnly){const p=v215Player();if(v215State.pathMode==='destroy'||(p.earth||0)<1){alert('길 생성에는 개척력 자원 1개가 필요하며, 길 파괴와 같은 턴에 할 수 없습니다.');return;}}return v215OldActionOpenNetSelector.apply(this,arguments);};
  actionStartSinglePath=function(){if(v215State.stage!=='spend')return;if(v215State.pathMode==='destroy'){alert('이번 턴에는 길 파괴를 선택했으므로 길 생성은 할 수 없습니다.');return;}const p=v215Player();if((p.earth||0)<1){alert('길 생성에는 개척력 자원 1개가 필요합니다.');return;}v215OldActionStartSinglePath();};
  actionStartDestroyPath=function(){if(v215State.stage!=='spend')return;if(v215State.pathMode==='create'){alert('이번 턴에는 길 생성을 선택했으므로 길 파괴는 할 수 없습니다.');return;}const p=v215Player();if((p.earth||0)<1){alert('길 파괴에는 개척력 자원 1개 이상이 필요합니다.');return;}v215OldActionStartDestroyPath();};
  confirmDestroySelection=function(){const p=v215Player();if(v215State.pathMode==='create'||(p.earth||0)<1){alert('길 파괴가 불가능합니다. 길 생성/파괴는 한 턴에 한 종류만 가능하며, 1칸 파괴에는 개척력 1개가 필요합니다.');return;}return v215OldConfirmDestroySelection.apply(this,arguments);};
  openSummonModal=function(){if(v215State.stage!=='spend')return;const p=v215Player();if(v215State.summonUsed){alert('이번 턴에는 이미 몬스터를 소환했습니다.');return;}if(getAvailableStars(p)<1){alert('사용 가능한 생명 자원(본진 보상 별 포함)이 부족합니다.');return;}v215OldOpenSummonModal.apply(this,arguments);setTimeout(v215RefreshSummonMethodOptions,0);};
  function v215RefreshSummonMethodOptions(){const sel=document.getElementById('summon-method-select'),ms=document.getElementById('summon-monster-select'),cs=document.getElementById('summon-count-select');if(!sel||!ms||!cs)return;const m=MONSTER_TYPES[Number(ms.value)],count=Number(cs.value);if(!m)return;const cost=calculateSummonCost(m,count),tier=window.v120SummonTierCost(cost,count);const old=sel.value;let opts=[];if(tier<=2)opts=[['instant','기존 길 위 즉시 소환']];else if(tier<=5)opts=[['instant','기존 길 위 즉시 소환'],['mininet','간이 전개도 소환 (개척력 4)']];else if(tier<=7)opts=[['mininet','간이 전개도 소환 (개척력 4)'],['net','정식 전개도 소환 (개척력 5)']];else opts=[['net','정식 전개도 소환 (개척력 5)']];sel.innerHTML=opts.map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('');if(opts.some(o=>o[0]===old))sel.value=old;const p=v215Player();for(const o of sel.options){const need=o.value==='net'?5:o.value==='mininet'?4:0;o.disabled=(p.earth||0)<need;}if(sel.selectedOptions[0]?.disabled){const first=[...sel.options].find(o=>!o.disabled);if(first)sel.value=first.value;} }
  const v215OldUpdateSummonMethodOptions=typeof updateSummonMethodOptions==='function'?updateSummonMethodOptions:null;
  const v215OldSummonPreview=typeof updateSummonCostPreview==='function'?updateSummonCostPreview:null;
  if(v215OldUpdateSummonMethodOptions)updateSummonMethodOptions=function(){v215OldUpdateSummonMethodOptions.apply(this,arguments);v215RefreshSummonMethodOptions();};
  confirmSummonModal=function(){const ms=document.getElementById('summon-monster-select'),cs=document.getElementById('summon-count-select'),sel=document.getElementById('summon-method-select');if(!ms||!cs||!sel)return v215OldConfirmSummonModal.apply(this,arguments);const m=MONSTER_TYPES[Number(ms.value)],count=Number(cs.value),cost=m?calculateSummonCost(m,count):999,p=v215Player(),method=sel.value;const earthCost=method==='net'?5:method==='mininet'?4:0;if(v215State.stage!=='spend'||v215State.summonUsed){alert('현재 소환할 수 없는 단계이거나 이번 턴에 이미 소환했습니다.');return;}if(!m||getAvailableStars(p)<cost){alert(`생명 자원 부족: 필요 ${cost}, 보유 ${formatPlayerStars(p)}`);return;}if((p.earth||0)<earthCost){alert(`개척력 자원 부족: 필요 ${earthCost}, 보유 ${p.earth||0}`);return;}if(!window.v120AllowedSummonMethod(cost,count,method)){alert('소환 방식은 실제 비용 등급에 따라 선택하세요. 무리 소환은 방식 계산에만 비용 1을 빼며 실제 소모 별은 유지됩니다.');return;}v215State.pendingSummonEarth=earthCost;v215OldConfirmSummonModal.apply(this,arguments);};
  updateSummonCostPreview=function(){if(v215OldSummonPreview)v215OldSummonPreview.apply(this,arguments);v215RefreshSummonMethodOptions();const p=v215Player(),el=document.getElementById('summon-resource-info');if(el)el.innerHTML=`생명: ❤️ ${p.stars||0}/8 · 본진 보상 별: 🎁 ${p.baseRewardStars||0}/2 · 개척력: 🌿 ${p.earth||0}/8`;};
  updateActionButtons=function(){if(v215OldUpdateActionButtons)v215OldUpdateActionButtons();v215UpdateUI();const p=v215Player();const set=(id,dis,title='')=>{const e=document.getElementById(id);if(e){e.disabled=!!dis;e.title=title;}};const inactive=v215State.stage!=='spend'||(isAI&&window.__qaCPU(currentPlayer));set('btn-single-path',inactive||v215State.pathMode==='destroy'||(p.earth||0)<1,'길 생성: 1~4칸, 개척력 1/3/5/8, 이번 턴 길 파괴와 양립 불가');set('btn-net-path',inactive||v215State.pathMode==='destroy'||(p.earth||0)<1,'전개도 길 생성: 개척력 자원 필요');set('btn-destroy',inactive||v215State.pathMode==='create'||(p.earth||0)<1||p.destroyCooldown>0,'길 파괴: 1~5칸, 개척력 1/3/4/6/8, 길 생성과 양립 불가');set('btn-summon',inactive||v215State.summonUsed||getAvailableStars(p)<1,'턴당 몬스터 소환은 1회');};
  updateHUD=function(){v215OldUpdateHUD.apply(this,arguments);v215EnsureUI();v215UpdateUI();const h=document.querySelector('#action-controls > div');if(h)h.innerHTML='<b>[자원 행동] 자원 범위 내에서 여러 행동 가능</b>';};
  endCombatPhase=function(){v215CancelRollAnimation();v215OldEndCombatPhase.apply(this,arguments);if(p1.hp<=0||p2.hp<=0)return;v215State.stage='roll';v215State.rollDone=false;v215State.rollInProgress=false;v215State.summonUsed=false;v215State.pathMode=null;v215State.createdThisTurn=0;v215State.aiActions=0;v215State.pendingSummonEarth=0;v215State.exchangeUsed=false;v215ShowStage('roll');if(isAI&&window.__qaCPU(currentPlayer))v215QueueTurn(v215BeginAITurn,250);else if(v215State.autoRoll)v215QueueTurn(actionRollDice,200);};
  // AI always rolls both resource dice automatically. Its tactical action selector remains the existing evaluator,
  // but resource affordability is enforced before human actions and in the UI; AI receives at most three resource actions per turn.
  const v215OldCandidateFn=typeof v19GetActionCandidates==='function'?v19GetActionCandidates:null;
  if(v215OldCandidateFn)v19GetActionCandidates=function(player,maps){let arr=v215OldCandidateFn.apply(this,arguments)||[];const p=v215Player(player);return arr.filter(c=>{if(c.type==='dice')return false;if(c.type==='destroy')return (p.earth||0)>=1&&v215State.pathMode==null;if(c.type==='path'||c.type==='expand'||c.type==='path2')return (p.earth||0)>=1&&v215State.pathMode==null;if(c.type==='summon'){const ec=c.method==='net'?5:c.method==='mininet'?4:0;return (p.earth||0)>=ec&&!v215State.summonUsed;}return true;});};
  // Resource rolls are automatic for the AI even when the human setting is manual.
  runAITurn=function(){if(v215State.stage==='spend'&&isAI&&window.__qaCPU(currentPlayer))v215OldRunAITurn();};
  document.addEventListener('DOMContentLoaded',v215EnsureUI,{once:true});
  if(document.readyState!=='loading')v215EnsureUI();
})();

