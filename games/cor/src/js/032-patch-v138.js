
/* COR v0.0.138 — Encounter decisions, player-initiated chance dice and two recoveries.
   Approved design: all battle rounds remain automatic. COR-only fiction, EH34 canon untouched. */
const COR137_MAX_RESCUES=2;
function cor137Rescues(){
 if(!state)return 0;
 if(!Number.isInteger(state.cor137Rescues))state.cor137Rescues=COR137_MAX_RESCUES;
 state.cor137Rescues=clamp(state.cor137Rescues,0,COR137_MAX_RESCUES);
 return state.cor137Rescues;
}
function cor137Encounter(){return !!(state&&state.combat&&!state.autoBattle&&!state.pending&&COR11_MONSTER_IDS.includes(state.event));}
const cor137PriorActionOptions=cor18ActionOptions;
cor18ActionOptions=function(b){return cor137PriorActionOptions(b).map(o=>o.id==='feint'?{...o,name:'상대를 유인해 우회로를 만든다'}:o);};
function cor137Decide(id){
 if(!requireFresh()||!cor137Encounter())return false;
 if(!['attack','feint','talk','sneak','flee'].includes(id))return false;
 state.cor137Choice=id;
 if(!commit())return false;
 renderGame();return true;
}
function cor137Cancel(){if(!requireFresh()||!cor137Encounter())return false;state.cor137Choice=null;if(!commit())return false;renderGame();return true;}
function cor137Condition(d4,d6){const total=d4+d6;return total>=8?1:total<=4?-1:0;}
let cor137ActiveAttackMod=0;
const cor137OldRollStat=rollStat;
rollStat=function(stat,diff,action=''){
 const r=cor137OldRollStat(stat,diff,action);
 if(cor137ActiveAttackMod && action==='교전'){
  r.bonus+=cor137ActiveAttackMod;
  r.player+=cor137ActiveAttackMod;
  r.success=r.player>=r.trial||(r.d4===4&&r.d6===6);
  r.margin=r.player-r.trial;
  r.cor137Condition=cor137ActiveAttackMod;
 }
 return r;
};
const cor137OldBattlePlan=cor22PlanBattle;
cor22PlanBattle=function(ambushed=false){
 cor137ActiveAttackMod=state?.cor137BattleCondition||0;
 try{
  const plan=cor137OldBattlePlan(ambushed);
  plan.cor137BattleCondition=cor137ActiveAttackMod;
  return plan;
 }finally{cor137ActiveAttackMod=0; if(state){delete state.cor137BattleCondition;delete state.cor137Choice;}}
};
function cor137Battle(skip=false,ambushed=false,modifier=0){
 if(!requireFresh()||!cor137Encounter())return false;
 state.cor137BattleCondition=modifier;
 state.cor137Choice=null;
 logText('[조우 준비] 전투 전 컨디션 '+(modifier>0?'+1':modifier<0?'-1':'±0')+' · 전투 라운드는 자동 처리');
 cor22BeginBattle(skip,ambushed);
 return true;
}
function cor137ResolveDice(throwDice){
 if(!requireFresh()||!cor137Encounter())return false;
 const chosen=state.cor137Choice;
 const option=cor18ActionOptions(state.combat).find(c=>c.id===chosen);
 if(!option)return false;
 if(!throwDice){
  if(state.flags)delete state.flags.cor137LastDice;
  logText('[조우] '+option.name+' — 주사위 판정을 포기하고 자동 전투를 선택했다.');
  return cor137Battle(false,false,0);
 }
 if(chosen==='attack'){
  const a=draw(4),b=draw(6),mod=cor137Condition(a,b);
  state.flags??={};state.flags.cor137LastDice={kind:'condition',d4:a,d6:b,mod,event:state.event,day:state.days};
  logText('[전투 전 컨디션 주사위] D4 '+a+' + D6 '+b+' = '+(a+b)+' · 명중 보정 '+(mod>0?'+1':mod));
  return cor137Battle(false,false,mod);
 }
 const before=eventSnapshot();
 const roll=rollStat(option.stat,option.diff,option.name);
 state.flags??={};state.flags.cor137LastDice={kind:'avoid',d4:roll.d4,d6:roll.d6,success:roll.success,event:state.event,day:state.days,action:chosen};
 if(roll.success){
  const output={talk:'상대의 움직임을 읽고 긴장을 누그러뜨렸다. 불필요한 충돌 없이 길이 열렸다.',sneak:'발소리를 죽이고 사각을 이용해 위험한 자리를 지나갔다.',flee:'물러날 때를 놓치지 않고 안전한 거리까지 달아났다.',feint:'상대가 지키는 쪽을 피하도록 지형을 이용했다. 정면 충돌을 하지 않고 길을 벗어났다.'}[chosen];
  if(chosen==='talk')state.flags.parley=true;
  else state.flags.fled=true;
  // This authored combat stage already names C03 after avoiding the fight; keep ordinary interludes unchanged.
  const next=state.event==='P172C02' && state.cor146?.story==='C-last-wall' &&
    state.travel?.mode==='story' && state.travel?.activeEvent==='P172C02' && !state.interludeReturn
      ? 'P172C03' : '@resume';
  state.pending={choice:option.name,passed:true,result:output,roll,next,changes:eventChanges(before)};
  delete state.cor137Choice;
  logText('[조우 해결] '+option.name+' — '+output);
  if(!commit())return false;renderGame();return true;
 }
 logText('[조우 판정 실패] '+option.name+' — 주사위 '+roll.d4+'+'+roll.d6+'. 교전으로 이어졌다.');
 const ambush=chosen==='flee'||chosen==='sneak';
 return cor137Battle(false,ambush,0);
}
function cor137RenderDecision(){
 if(!cor137Encounter())return;
 const list=$('choice-list');if(!list)return;
 list.replaceChildren();
 const b=state.combat;
 const hdr=document.createElement('div');hdr.className='muted-box cor-battle-box';
 hdr.innerHTML=battleMarkup(b)+'<p class="cor22-small">상대의 움직임을 살피며 다음 행동을 결정한다.</p>';
 list.appendChild(hdr);
 // 생환 횟수·내부 적용 조건은 전투 선택 장면에 노출하지 않는다.
 const opts=cor18ActionOptions(b);
 const chosen=state.cor137Choice;
 if(!chosen){
  for(const o of opts){
   const btn=document.createElement('button');btn.className='choice';
   const isAttack=o.id==='attack';
   btn.innerHTML='<b>'+escapeHTML(isAttack?'무기를 들어 맞선다':o.name)+'</b><span>'+escapeHTML(isAttack?'주사위를 굴릴지 결정할 수 있습니다.':'교전 전 '+LABEL[o.stat]+' 판정 · 예상 성공률 '+randChance(o.stat,o.diff,o.name).pct+'%')+'</span>';
   btn.onclick=()=>cor137Decide(o.id);list.appendChild(btn);
  }
 }else{
  const o=opts.find(a=>a.id===chosen);
  if(!o){state.cor137Choice=null;return;}
  const box=document.createElement('div');box.className='roll-panel';
  box.innerHTML='<h3>주사위를 굴릴까요?</h3><p>'+escapeHTML(o.name)+'</p><p class="small">'+(chosen==='attack'?'D4+D6로 그 순간의 컨디션을 확인합니다. 합계 8~10은 명중 보정 +1, 5~7은 0, 2~4는 -1입니다. 굴리지 않으면 중립 0입니다.':'직접 굴리면 '+LABEL[o.stat]+' 판정이 진행됩니다. 성공하면 싸우지 않습니다. 실패하면 자동전투로 넘어갑니다. 굴리지 않으면 판정을 포기하고 바로 자동전투를 진행합니다.')+'</p>';
  list.appendChild(box);
  const yes=document.createElement('button');yes.className='choice cor194-combat-choice cor194-dice';yes.innerHTML='<b>🎲 D4 + D6을 굴린다</b><span>행동에 앞서 주사위로 결과를 확인한다.</span>';yes.onclick=()=>cor137ResolveDice(true);list.appendChild(yes);
  const no=document.createElement('button');no.className='choice cor194-combat-choice';no.innerHTML='<b>주사위 없이 싸운다</b><span>바로 무기를 들고 맞선다.</span>';no.onclick=()=>cor137ResolveDice(false);list.appendChild(no);
  const cancel=document.createElement('button');cancel.className='choice cor194-combat-choice';cancel.innerHTML='<b>다른 방법을 찾는다</b><span>싸움 외의 길을 다시 살핀다.</span>';cancel.onclick=cor137Cancel;list.appendChild(cancel);
 }
}
const cor137OldRenderGame=renderGame;
renderGame=function(){
 cor137OldRenderGame();
 if(state?.status==='active'&&cor137Encounter())cor137RenderDecision();
};
const cor137OldCheckDeath=checkDeath;
checkDeath=function(){
 if(state?.hp<=0 && state?.pending?.combatResult==='death' && state?.combat?.enemyId && COR11_MONSTER_IDS.includes(state.event)){
  const remaining=cor137Rescues();
  if(remaining>0){
   const oldGold=state.gold;const cost=Math.min(60,Math.floor(oldGold*.2));
   state.cor137Rescues=remaining-1;
   state.gold=Math.max(0,state.gold-cost);
   state.hp=Math.max(1,Math.min(state.maxHp,Math.ceil(state.maxHp*.3)));
   state.flags??={};state.flags.cor137EscapedDeaths=(state.flags.cor137EscapedDeaths||0)+1;
   state.pending.combatResult='rescued';state.pending.passed=false;
   const story='의식을 되찾았을 때 이미 한참 시간이 흘러 있었다. 간신히 빠져나왔지만 깊은 상처와 손실이 남았다. 위험에서 살아날 수 있는 기회 '+state.cor137Rescues+'/'+COR137_MAX_RESCUES+'회. 금화 '+cost+'G 손실.';
   state.pending.result=story;state.pending.changes=[{title:'생존 기회',from:remaining,to:state.cor137Rescues},{title:'금화',from:oldGold,to:state.gold,suffix:'G'},{title:'체력',from:0,to:state.hp,suffix:'HP'}];
   logText('[빈사 생환] '+story);
   if(!commit())return true;
   renderGame();return true;
  }
 }
 return cor137OldCheckDeath();
};
const cor137OldFinishBattle=cor22Finish;
cor22Finish=function(){
 const previous=state?.flags?.cor137LastDice;
 cor137OldFinishBattle();
 if(!state||!state.pending?.combatResult||!previous||previous.event!==state.event||previous.day!==state.days||state.pending.cor137DiceNoted||(previous.kind==='avoid'&&previous.success))return;
 const sum=previous.d4+previous.d6;
 const label=previous.kind==='condition'?'[전투 전 컨디션] D4 '+previous.d4+' + D6 '+previous.d6+' = '+sum+' · 명중 보정 '+(previous.mod>0?'+1':previous.mod):
  '[교전 전 대응 실패] D4 '+previous.d4+' + D6 '+previous.d6+' = '+sum+' · 자동전투 진행';
 state.pending.result+='\n\n'+label;
 state.pending.cor137DiceNoted=true;
 if(commit())renderGame();
};
window.__COR137_QA__=()=>({version:VERSION,rescues:cor137Rescues(),max:COR137_MAX_RESCUES,choice:state?.cor137Choice||null,dice:state?.flags?.cor137LastDice||null,ordinaryEncounter:cor137Encounter(),audit:audit()});

