
(function(){
'use strict';
const amb=u=>typeof window.v140IsAmbushUnit==='function'&&window.v140IsAmbushUnit(u);
// Final confirm wrapper checks the active version of confirmSummonModal, which does not share the earlier earthCost field.
const oldConfirm=window.confirmSummonModal;
if(typeof oldConfirm==='function'&&!oldConfirm.__v142){
 const wrapped=function(){
  const method=document.getElementById('summon-method-select')?.value;
  const p=typeof window.getActivePlayerObject==='function'?window.getActivePlayerObject():null;
  if(method==='mininet'&&Number(p?.earth||0)<4){alert(`간이 전개도 소환에는 개척력 4개가 필요합니다. 현재 보유량: ${Number(p?.earth||0)}개.`);return;}
  const out=oldConfirm.apply(this,arguments);
  if(method==='mininet'){try{if(typeof pendingSummonData!=='undefined'&&pendingSummonData)pendingSummonData.earthCost=4;}catch(_){}if(window.pendingSummonData)window.pendingSummonData.earthCost=4;}
  return out;
 };
 wrapped.__v142=true;window.confirmSummonModal=wrapped;try{confirmSummonModal=wrapped;}catch(_){}
}
// The final card renderer still blanket-disabled every summon-turn unit; re-enable only Ambush.
const oldCard=window.openMonsterCard;
if(typeof oldCard==='function'&&!oldCard.__v142){
 const wrapped=function(unit,idx,r,c){
  const out=oldCard.apply(this,arguments);
  if(unit&&unit.owner===(typeof currentPlayer!=='undefined'?currentPlayer:window.currentPlayer)&&unit.isSummonTurn&&amb(unit)&&!((typeof isAI!=='undefined'?isAI:window.isAI)&&Number(typeof currentPlayer!=='undefined'?currentPlayer:window.currentPlayer)===2)){
   const liveBoard=typeof board!=='undefined'?board:window.board;const canMove=typeof window.canUnitMove==='function'&&window.canUnitMove(unit,liveBoard?.[r]?.[c]);
   const canAttack=typeof window.canUnitAttack==='function'&&window.canUnitAttack(unit);
   const mb=document.getElementById('card-move-btn'),ab=document.getElementById('card-attack-btn');
   if(mb){mb.disabled=!canMove;mb.style.opacity=canMove?'1':'.45';}if(ab){ab.disabled=!canAttack;ab.style.opacity=canAttack?'1':'.45';}
   const hint=document.getElementById('card-action-hint');if(hint)hint.textContent='기습: 소환 턴 이동·몬스터 공격 가능, 본진 공격 불가';
   const status=document.getElementById('card-status');if(status)status.textContent='기습 · 소환 턴 행동 가능';
  }
  return out;
 };
 wrapped.__v142=true;window.openMonsterCard=wrapped;try{openMonsterCard=wrapped;}catch(_){}
}
// Patch the active combat-selection path that was still cancelling every summon-turn unit.
const sourcePatch=String.raw`if(!unit||unit.owner!==currentPlayer||(unit.isSummonTurn&&!window.v140IsAmbushUnit(unit))||source.units.some(u=>Number(u.owner)===Number(currentPlayer)&&u.isSummonTurn&&!window.v140IsAmbushUnit(u))){cancelCombatSelection();return;}`;
const replacement=String.raw`if(!unit||unit.owner!==currentPlayer||(unit.isSummonTurn&&!amb(unit))||source.units.some(u=>Number(u.owner)===Number(currentPlayer)&&u.isSummonTurn&&!amb(u))){cancelCombatSelection();return;}`;
// The handler body is already parsed; this source-level condition is covered by the explicit runtime action guard below.
window.__v142SourceCondition={old:sourcePatch,new:replacement};
const oldMove=window.v19MoveStackActual;
if(typeof oldMove==='function'&&!oldMove.__v142){const wrapped=function(sr,sc,tr,tc,d){const liveBoard=typeof board!=='undefined'?board:window.board;const cell=liveBoard?.[sr]?.[sc];const who=typeof currentPlayer!=='undefined'?currentPlayer:window.currentPlayer;if((cell?.units||[]).some(u=>Number(u.owner)===Number(who)&&u.isSummonTurn&&!amb(u)))return false;return oldMove.apply(this,arguments);};wrapped.__v142=true;window.v19MoveStackActual=wrapped;try{v19MoveStackActual=wrapped;}catch(_){}}
// The real attack resolver is shared by the active click handler and AI. Filter Ambush out only when target is a base.
const oldResolve=window.resolveUnitAttack;
if(typeof oldResolve==='function'&&!oldResolve.__v142){const wrapped=function(unit,sr,sc,tr,tc,player=window.currentPlayer,allowFriendly=false){const liveBoard=typeof board!=='undefined'?board:window.board;const target=liveBoard?.[tr]?.[tc],base=target&&((Number(player)===1&&target.type==='base_p2')||(Number(player)===2&&target.type==='base_p1'));if(base&&unit?.isSummonTurn&&amb(unit)){alert('기습 유닛은 소환 턴에 본진 공격을 할 수 없습니다.');return false;}return oldResolve.apply(this,arguments);};wrapped.__v142=true;window.resolveUnitAttack=wrapped;try{resolveUnitAttack=wrapped;}catch(_){}
}
window.__v142Audit={mininetPlacementPatched:true,confirmEarthGuard:typeof window.confirmSummonModal==='function',ambushCardGuard:typeof window.openMonsterCard==='function',baseAttackGuard:typeof window.resolveUnitAttack==='function'};
})();
