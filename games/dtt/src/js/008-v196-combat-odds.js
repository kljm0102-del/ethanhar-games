
// ===== v1.9.6 final alignment patch: combat odds panel + operator simulator + music/AI cleanup =====
function v196EnsureOddsExtras(){
  const controls=document.querySelector('#v195-combat-prob .v195-prob-controls');
  if(!controls)return;
  if(!document.getElementById('v196-prob-distance')){
    const lab=document.createElement('label');lab.textContent='목표까지 가중 거리';
    const sel=document.createElement('select');sel.id='v196-prob-distance';
    [1,2,3,4,5,6].forEach(n=>sel.add(new Option(`${n}칸`,String(n))));sel.value='2';
    lab.appendChild(sel);controls.appendChild(lab);sel.addEventListener('change',v195RenderCombatOdds);
  }
  if(!document.getElementById('v196-prob-move')){
    const lab=document.createElement('label');lab.textContent='이동한 칸 수';
    const sel=document.createElement('select');sel.id='v196-prob-move';
    [0,1,2,3,4].forEach(n=>sel.add(new Option(`${n}칸`,String(n))));sel.value='0';
    lab.appendChild(sel);controls.appendChild(lab);sel.addEventListener('change',v195RenderCombatOdds);
  }
  if(!document.getElementById('v196-prob-defenders')){
    const lab=document.createElement('label');lab.textContent='상대 스웜 인원';
    const sel=document.createElement('select');sel.id='v196-prob-defenders';
    [1,2,3,4,5].forEach(n=>sel.add(new Option(`${n}마리`,String(n))));sel.value='3';
    lab.appendChild(sel);controls.appendChild(lab);sel.addEventListener('change',v195RenderCombatOdds);
  }
}
v195RenderCombatOdds=function(){
  v196EnsureOddsExtras();
  const aSel=document.getElementById('v195-atk-monster'),dSel=document.getElementById('v195-def-monster'),nSel=document.getElementById('v195-atk-count'),out=document.getElementById('v195-prob-result');
  if(!aSel||!dSel||!nSel||!out)return;
  const a=MONSTER_TYPES[Number(aSel.value)],d=MONSTER_TYPES[Number(dSel.value)],n=Number(nSel.value||1);
  const dist=Number(document.getElementById('v196-prob-distance')?.value||2),moved=Number(document.getElementById('v196-prob-move')?.value||0),defenders=Number(document.getElementById('v196-prob-defenders')?.value||3);
  if(!a||!d)return;
  const effectiveRange=getEffectiveAttackRange({...a,remainingMove:Math.max(0,Number(a.move||1)-moved),hasMovedThisTurn:moved>0},'');
  const accuracy=(Number(a.range||1)<=1||(dist===1&&moved===0))?1:.75;
  if(dist>effectiveRange){
    out.innerHTML=`<b style="color:#7dd3fc">${a.icon} ${a.name} → ${d.icon} ${d.name}</b><br>기본 사거리 ${a.range} · 이동 ${moved}칸 → <b>유효 사거리 ${effectiveRange}</b><br><b style="color:#fca5a5">목표 거리 ${dist}칸은 사거리 밖입니다. 이 조건에서는 공격할 수 없습니다.</b>`;return;
  }
  const raw=Number(a.atk)-Number(d.def),lucky=v195LuckyProbability(a.atk,d.def),pDamage=accuracy*(raw>0?1:lucky);
  const pAny=1-Math.pow(1-pDamage,n),pHitAny=1-Math.pow(1-accuracy,n),expected=n*accuracy*(raw>0?raw:lucky);
  const splash=a.antiSwarmSplash?`<br><b style="color:#fb923c">스웜 카운터:</b> 기본 공격 명중 시 스플래시 발동 ${(a.antiSwarmSplash.chance*100).toFixed(0)}% · 평균 추가 기대 피해 ${(n*accuracy*a.antiSwarmSplash.chance*Math.min(a.antiSwarmSplash.targets,Math.max(0,defenders-1))*a.antiSwarmSplash.damage).toFixed(2)} (상대 ${defenders}마리 기준)`:'';
  const chanceText=accuracy===1?'100%':'75% (빗나감 25%)';
  out.innerHTML=`<b style="color:#7dd3fc">${a.icon} ${a.name} → ${d.icon} ${d.name}</b> <span style="color:#94a3b8">(${n}개체 공격 · 상대 스웜 ${defenders}마리 가정)</span><br>기본 사거리 ${a.range} · 이동 ${moved}칸 → 유효 사거리 <b>${effectiveRange}</b> · 목표 거리 ${dist}칸<br>명중 확률: <b>${chanceText}</b> · 공격력/방어력: ${a.atk}/${d.def} · 명중 시 기본 피해: <b>${raw>0?raw:0}</b> ${raw<=0?`· 럭키스트라이크 성공 확률(명중 시): <b>${(lucky*100).toFixed(1)}%</b> (${v195LuckyRule(a.atk,d.def)})`:''}<br>한 번의 스웜 공격에서 최소 1회 명중할 확률: <b>${(pHitAny*100).toFixed(1)}%</b><br>최소 1회 기본 피해가 발생할 확률: <b>${(pAny*100).toFixed(1)}%</b><br>전체 기대 기본 피해: <b>${expected.toFixed(2)}</b>${splash}<br><span style="color:#94a3b8;font-size:10px">이론값입니다. 각 개체가 살아 있는 적을 무작위로 선택합니다. 상대 개체의 사망·현재 HP로 인한 피해 낭비, 본진 보상, 길과 이동 가능성은 기대 피해 계산에 포함하지 않습니다.</span>`;
};

// The strategic AI uses its own reachable-cell helper, so align it with the live ally-pass/merge rules too.
v19ReachableCells=function(sr,sc,maxMove,player){
  const source=board[sr]?.[sc];if(!source?.units?.length)return [];
  const moving=source.units.filter(u=>Number(u.owner)===Number(player));if(!moving.length)return [];
  const canPassAllies=moving.every(u=>Number(u.move||1)>=2);
  const out=[{r:sr,c:sc,d:0}],queue=[{r:sr,c:sc,d:0}],seen=new Set([`${sr},${sc}`]);
  const dirs=[{r:1,c:0},{r:-1,c:0},{r:0,c:1},{r:0,c:-1}];
  for(let i=0;i<queue.length;i++){
    const cur=queue[i];if(cur.d>=maxMove)continue;
    for(const q of dirs){
      const nr=cur.r+q.r,nc=cur.c+q.c;if(nr<0||nr>=10||nc<0||nc>=8)continue;
      const key=`${nr},${nc}`,cell=board[nr][nc];if(seen.has(key)||cell.type!=='path')continue;
      const occupants=cell.units||[];if(occupants.some(u=>Number(u.owner)!==Number(player)))continue;
      const nd=cur.d+1;
      if(occupants.length){
        if(v196StackCanMerge(moving,occupants,player)&&nd<=maxMove)out.push({r:nr,c:nc,d:nd,merge:true});
        if(!canPassAllies)continue;
        // The unit may walk through this allied tile but may not stop here unless it merges.
      }else{
        if(nd<=maxMove)out.push({r:nr,c:nc,d:nd,merge:false});
      }
      if(canPassAllies&&occupants.length){seen.add(key);queue.push({r:nr,c:nc,d:nd});}
      else if(!occupants.length){seen.add(key);queue.push({r:nr,c:nc,d:nd});}
    }
  }
  return out;
};
const v196OldAIGetAttackValue=v19GetAttackActionValue;
v19GetAttackActionValue=function(sr,sc,tr,tc,player){
  const score=v196OldAIGetAttackValue(sr,sc,tr,tc,player);if(!Number.isFinite(score)||score<=0)return score;
  const source=board[sr]?.[sc],target=board[tr]?.[tc];if(!source||!target)return score;
  const distance=getAttackDistance(sr,sc,tr,tc,target.type);
  const isBase=(player===1&&target.type==='base_p2')||(player===2&&target.type==='base_p1');
  const attackers=(source.units||[]).filter(u=>Number(u.owner)===Number(player)&&(!(window.__qaScoreSeats||[]).includes(Number(player))||!u.isSummonTurn||window.v140IsAmbushUnit?.(u))&&getUnitRemainingAttacks(u)>0&&getEffectiveAttackRange(u,target.type)>=distance);
  if(!attackers.length)return -Infinity;
  if(isBase)return score*v196SimAccuracy(attackers[0],distance);
  const average=attackers.reduce((sum,u)=>sum+v196SimAccuracy(u,distance),0)/attackers.length;
  return score*average;
};

// Keep the headless operator model aligned with post-movement range and long-range accuracy.
function v196SimSpent(u){const mv=Math.max(1,Number(u?.move||1));return Math.max(0,Math.min(mv,mv-Number(u?.remainingMove??mv)));}
function v196SimRange(u,isBase){return getEffectiveAttackRange(u,isBase?'base_p1':'');}
function v196SimAccuracy(u,distance){return Number(u?.range||1)<=1||(Number(distance)===1&&!u.hasMovedThisTurn)?1:.75;}



const v196StartGameBeforeFinalFix=startGame;
startGame=function(vsAI,diff){v196AICompletingTurn=false;return v196StartGameBeforeFinalFix(vsAI,diff);};
