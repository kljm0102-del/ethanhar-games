
(function(){
'use strict';
const VERSION='1.10.73';
const badge=document.querySelector('.version');if(badge)badge.textContent='ver. '+VERSION+' · 와이번 동일 종 제물 허용';
document.title='브린홀트의 유희 · v'+VERSION+' · 와이번 동일 종 제물 허용';
const log=document.getElementById('changelog-box');
if(log&&!document.getElementById('v173-changelog')){const e=document.createElement('div');e.id='v173-changelog';e.style.cssText='padding:8px 0 12px;border-bottom:1px solid #334155';e.innerHTML='<b>ver. 1.10.73 · 재앙날개 와이번 제물 규칙 명확화</b><br>• 네 모서리에 레벨 2 이상 아군 생존 몬스터가 각각 1마리씩 있어야 합니다. 같은 종의 몬스터 4마리도 사용할 수 있습니다.<br>• 제물은 실제로 네 모서리에 있는 네 개체이며, 소환력 8·개척력 8을 지불합니다. 본진 체력 소모는 없습니다.';log.insertBefore(e,log.firstChild);}
window.__v173Audit={version:VERSION,wyvern:{fourPlayableCornersRequired:true,minLevel:2,oneEligibleFriendlyUnitPerCorner:true,sameSpeciesAllowed:true,distinctCornerUnitsConsumed:true,baseHpCost:0,summonPower:8,earthPower:8}};
})();
