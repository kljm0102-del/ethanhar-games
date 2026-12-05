
(function(){
'use strict';
const VERSION='v1.10.16';
const $=id=>document.getElementById(id);
const safeText=v=>String(v??'');

// 1) Four-cell tetromino-like mini nets. Every shape is connected by orthogonal edges.
try{
  if(typeof MINI_CUBE_NETS!=='undefined'&&Array.isArray(MINI_CUBE_NETS)){
    MINI_CUBE_NETS.splice(0,MINI_CUBE_NETS.length,
      {name:'간이 직선형 (4칸)',shape:[{r:0,c:0},{r:1,c:0},{r:2,c:0},{r:3,c:0}]},
      {name:'간이 정사각형 (4칸)',shape:[{r:0,c:0},{r:0,c:1},{r:1,c:0},{r:1,c:1}]},
      {name:'간이 T자형 (4칸)',shape:[{r:0,c:0},{r:0,c:-1},{r:0,c:1},{r:1,c:0}]},
      {name:'간이 L자형 (4칸)',shape:[{r:0,c:0},{r:1,c:0},{r:2,c:0},{r:2,c:1}]},
      {name:'간이 S자형 (4칸)',shape:[{r:0,c:0},{r:0,c:1},{r:1,c:1},{r:1,c:2}]}
    );
  }
}catch(e){console.warn('4-cell mini net data could not be installed',e);}

// 2) Per-player active field caps by monster species: Lv.1 5 (Skeleton 6), Lv.2 4.
// A death frees one slot, but the independent shared charge pool still has to afford the replacement.
function countLivingSpecies(player,name){
  let total=0;
  try{for(const row of (typeof board!=='undefined'?board:[])||[])for(const cell of row||[])for(const u of cell?.units||[])if(Number(u.owner)===Number(player)&&String(u.name)===String(name)&&Number(u.hp??1)>0)total++;}catch(_){}
  return total;
}
function activeCap(monster){
  if(!monster)return 0;
  const lv=Number(monster.level);
  if(lv===1)return monster.name==='녹슨창 해골병'?6:5;
  if(lv===2)return 4;
  return Infinity;
}
function activeRemaining(monster,player){
  const cap=activeCap(monster);if(!Number.isFinite(cap))return cap;
  return Math.max(0,cap-countLivingSpecies(player,monster.name));
}
const oldCapacity=window.v195SummonCapacity||((typeof v195SummonCapacity==='function')?v195SummonCapacity:null);
if(oldCapacity){
  window.v195SummonCapacity=function(monster,player=currentPlayer){
    if(!monster)return 0;
    const lv=Number(monster.level),who=Number(player)===2?2:1;
    if((typeof v214IsBanned==='function'&&v214IsBanned(monster))||monster.isFusionOnly||monster.name==='대군체 슬라임')return 0;
    if(lv===1||lv===2)return activeRemaining(monster,who);
    return oldCapacity.apply(this,arguments);
  };
}
function chargePool(player,level){return Number(window.__v1110ChargePools?.[Number(player)===2?2:1]?.[Number(level)]||0);}
function requiredCharge(monster,count){return Number(monster?.level)===1&&monster?.name==='녹슨창 해골병'&&Number(count)===6?5:Number(count||0);}
function lowSummonAllowed(monster,count,player,showAlert){
  if(!monster)return false;
  const lv=Number(monster.level),who=Number(player)===2?2:1,n=Math.max(1,Number(count)||1);
  if(lv!==1&&lv!==2)return true;
  const remaining=activeRemaining(monster,who);
  if(n>remaining){if(showAlert)alert(`${monster.name}의 전장 생존 한도는 ${activeCap(monster)}마리입니다. 현재 ${countLivingSpecies(who,monster.name)}마리가 살아 있어 ${remaining}마리만 더 소환할 수 있습니다.`);return false;}
  const charge=requiredCharge(monster,n),pool=chargePool(who,lv);
  if(charge>pool){if(showAlert)alert(`Lv.${lv} 충전이 부족합니다. 이번 소환에는 충전 ${charge}개가 필요하고 현재 ${pool}개입니다.`);return false;}
  return true;
}
const oldConfirm=window.confirmSummonModal;
if(typeof oldConfirm==='function')window.confirmSummonModal=function(){
  const sel=$('summon-monster-select'),cnt=$('summon-count-select');
  const m=sel&&sel.value!==''?((typeof MONSTER_TYPES!=='undefined')?MONSTER_TYPES[Number(sel.value)]:null):null;
  const n=Number(cnt?.value||1);
  if(m&&(Number(m.level)===1||Number(m.level)===2)&&!lowSummonAllowed(m,n,currentPlayer,true))return;
  return oldConfirm.apply(this,arguments);
};
const oldCandidates=window.v19GetActionCandidates||((typeof v19GetActionCandidates==='function')?v19GetActionCandidates:null);
if(oldCandidates){
  const wrappedCandidates=function(player,maps){
    const list=oldCandidates.apply(this,arguments)||[];
    return list.filter(c=>{
      if(c?.type!=='summon'||!c.monster)return true;
      const lv=Number(c.monster.level);if(lv!==1&&lv!==2)return true;
      return lowSummonAllowed(c.monster,Number(c.count||c.units?.length||1),player,false);
    });
  };
  window.v19GetActionCandidates=wrappedCandidates;
}
const oldApply=window.v19ApplyAIAction||((typeof v19ApplyAIAction==='function')?v19ApplyAIAction:null);
if(oldApply)window.v19ApplyAIAction=function(cand){
  if(cand?.type==='summon'&&cand.monster&&(Number(cand.monster.level)===1||Number(cand.monster.level)===2)){
    if(!lowSummonAllowed(cand.monster,Number(cand.count||cand.units?.length||1),Number(cand.player||currentPlayer),false)){
      logMessage(`[AI 규칙 확인] ${cand.monster.name}은(는) 전장 생존 한도 또는 충전 한도에 도달해 이번 소환 후보에서 제외했습니다.`,2);
      if(typeof finishActionAndAutoTransition==='function')finishActionAndAutoTransition('[AI 판단] 소환 한도에 맞는 다른 행동을 선택합니다.');
      return false;
    }
  }
  return oldApply.apply(this,arguments);
};

// 3) Resource HUD: Earth immediately follows summon power. Keep cooldown because path destruction still has it.
const oldHUD=window.updateHUD;
if(typeof oldHUD==='function')window.updateHUD=function(){
  const out=oldHUD.apply(this,arguments);
  for(const [who,p] of [[1,window.p1||((typeof p1!=='undefined')?p1:null)],[2,window.p2||((typeof p2!=='undefined')?p2:null)]]){
    const e=$(`p${who}-earth`);if(e&&p)e.textContent=String(Number(p.earth||0));
    const cd=$(`p${who}-cd`);if(cd&&p)cd.textContent=String(Number(p.destroyCooldown||0));
  }
  return out;
};

// 4) A new match always starts with Auto Roll off, including both kinds of rematch.
const oldStart=window.startGame;
if(typeof oldStart==='function')window.startGame=function(){
  if(window.v215State)window.v215State.autoRoll=false;
  const check=$('v215-auto-roll');if(check)check.checked=false;
  const out=oldStart.apply(this,arguments);
  if(window.v215State)window.v215State.autoRoll=false;
  const toggle=$('v215-auto-roll');if(toggle)toggle.checked=false;
  if(typeof window.v215UpdateUI==='function')window.v215UpdateUI();
  return out;
};

// 5) Watchdog for an AI resource/action phase or combat phase that stops changing state.
// It is automatic and only applies to P2 AI; it never adds a manual skip-turn control.
let watchMode='',watchStamp='',stalledSince=0,recoveryStep=0;
function aiStamp(){
  let units=0,hp=0,paths=0,details='';
  try{for(let r=0;r<(board||[]).length;r++)for(let c=0;c<(board[r]||[]).length;c++){
    const cell=board[r][c];if(cell?.type==='path')paths++;
    for(const u of cell?.units||[]){units++;hp+=Number(u.hp||0);details+=`${r},${c}:${u.owner}:${u.name}:${u.hp}:${u.remainingMove??u.move}:${u.hasMovedThisTurn?1:0}:${u.hasAttackedThisTurn?1:0};`}
  }}catch(_){}
  const ai=typeof p2!=='undefined'?p2:{};const st=window.v215State||{};
  return `${st.stage}|${phase}|${currentPlayer}|${st.aiActions}|${ai.stars}|${ai.earth}|${ai.destroyCooldown}|${p1?.hp}|${p2?.hp}|${units}|${hp}|${paths}|${details}`;
}
function safeAIRecovery(mode,reason){
  try{
    logMessage(`[AI 안전 복구] ${reason} 진행이 멈춘 것으로 보여 자동 복구합니다. 수동 턴 넘기기는 추가하지 않았습니다.`,2);
    if(mode==='spend'){
      logMessage('[AI 안전 복구] 자원 사용 행동을 보류하고 전투 페이즈로 이동합니다. 보유 자원은 그대로 유지됩니다.',2);
      if(typeof window.v215StartCombat==='function')window.v215StartCombat();
      else if(typeof window.endCombatPhase==='function'&&phase==='combat')window.endCombatPhase();
    }else if(mode==='combat'){
      logMessage('[AI 안전 복구] 재시도 뒤에도 전투 행동이 멈춰 전투 페이즈를 안전하게 종료합니다.',2);
      if(typeof window.endCombatPhase==='function')window.endCombatPhase();
    }
  }catch(e){console.error('AI watchdog fallback failed',e);}
}
window.__v114WatchdogTimer=setInterval(()=>{
  try{
    const st=window.v215State;const mode=(typeof isAI!=='undefined'&&isAI&&Number(currentPlayer)===2&&(st?.stage==='spend'||st?.stage==='combat'))?st.stage:'';
    if(!mode){watchMode='';watchStamp='';stalledSince=0;recoveryStep=0;return;}
    const stamp=aiStamp(),now=Date.now();
    if(mode!==watchMode||stamp!==watchStamp){watchMode=mode;watchStamp=stamp;stalledSince=now;recoveryStep=0;return;}
    if(now-stalledSince<8500)return;
    if(recoveryStep===0){recoveryStep=1;stalledSince=now;logMessage(`[AI 안전 복구] ${mode==='spend'?'자원 사용':'전투'} 단계에서 진행이 확인되지 않아 판단을 한 번 다시 시도합니다.`,2);
      if(mode==='spend'&&typeof window.runAITurn==='function')window.runAITurn();
      else if(mode==='combat'&&typeof window.runAICombatPhase==='function')window.runAICombatPhase();
    }else if(recoveryStep===1){recoveryStep=2;safeAIRecovery(mode,mode==='spend'?'자원 판단':'전투 판단');watchStamp=aiStamp();stalledSince=Date.now();}
  }catch(e){console.warn('AI watchdog iteration failed',e);}
},1000);

// 6) Current rules note and version labeling; clarify cooldown semantics rather than deleting the real mechanic.
document.title=String(document.title||'브린홀트의 유희').replace(/v1\.10\.\d+/g,VERSION).replace(/ver\.\s*1\.10\.\d+/gi,'ver. 1.10.14');
const badge=document.querySelector('.version');if(badge)badge.textContent='ver. 1.10.14 OPERATOR';
const changelog=$('changelog-box');if(changelog&&!$('v114-changelog-entry')){
  const e=document.createElement('div');e.id='v114-changelog-entry';e.style.cssText='padding:8px 0;border-bottom:1px solid #334155';
  e.innerHTML='<b>ver. 1.10.14 · 저레벨 생존 상한·4칸 간이 전개도·AI 안전 복구</b><br>• Lv.1 종별 필드 생존 한도 5마리(스켈레톤 6마리), Lv.2 종별 필드 생존 한도 4마리를 추가했습니다. 사망 시 슬롯은 비지만 레벨별 충전량은 별도로 필요합니다.<br>• 간이 전개도를 3칸에서 4칸으로 확대하고 직선·정사각형·T·L·S형을 제공합니다. 개척력 비용은 2개 유지, 파괴 대기 페널티도 유지합니다.<br>• AI 자원 판단의 예외를 잡아 자원을 보존한 채 전투 단계로 전환하며, 단계가 장시간 정지하면 한 번 재시도 후 자동 안전 복구합니다. 후기 턴 멈춤의 원인이던 간이 전개도 후보의 범위 오류 참조를 수정하고, AI는 대표 스웜 수·상위 배치 후보와 캐시된 보드 점수를 활용합니다. 수동 턴 넘기기 버튼은 추가하지 않았습니다.<br>• 전투 서술은 피해 구간별 문장과 공격 도입부를 여러 표현 중 조합하도록 바꿨습니다.<br>• 전황판은 소환력 바로 아래 개척력을 표시하고, 실제 존재하는 쿨타임은 ‘길 파괴 대기’로 명확히 표기합니다. 새 대국마다 자동 굴림은 해제됩니다.';
  changelog.insertBefore(e,changelog.firstChild);
}
const oldRules=window.openRulebook;
if(typeof oldRules==='function')window.openRulebook=function(){
  const out=oldRules.apply(this,arguments);
  setTimeout(()=>{const body=$('rulebook-content');if(!body)return;let n=$('v114-current-rules');if(!n){n=document.createElement('section');n.id='v114-current-rules';body.appendChild(n);}n.innerHTML='<hr><h3 style="color:#fde68a">현재 규칙 · v1.10.16</h3><p>• Lv.1 전장 생존 한도: 몬스터 종별 5마리, 녹슨창 해골병는 6마리. Lv.2는 종별 4마리입니다. 사망하면 해당 종의 생존 슬롯이 비지만, 소환에는 공유 충전량이 별도로 필요합니다.</p><p>• Lv.1 충전은 최대 5, 시작 5, 자신의 턴마다 +2. Lv.2는 최대 4, 시작 4, 자신의 턴마다 +1. 녹슨창 해골병 6마리 소환은 충전 5개를 사용합니다.</p><p>• Lv.3는 몬스터 종별·플레이어당 경기 전체 4마리 제한입니다. 사망해도 경기당 사용 횟수는 돌아오지 않습니다.</p><p>• 간이 전개도는 연결된 4칸 모양(직선·정사각형·T·L·S형)이며 개척력 4개를 사용합니다. 정식 전개도는 6칸이고 개척력 5개를 사용합니다. 전개도 안의 칸은 모두 빈칸이어야 합니다.</p><p>• 길 파괴 대기는 여전히 적용됩니다. 간이 전개도의 추가 페널티도 남아 있으므로 전황판에는 이를 ‘길 파괴 대기’로 표시합니다.</p><p>• AI 판단이 예외로 멈추면 한 번 재시도하고, 계속 진행되지 않을 때에만 자원을 보존하고 AI 전투 단계로 넘어갑니다. 전투 단계 자체가 멈추면 재시도 후 종료합니다.</p>';},0);
  return out;
};
})();
