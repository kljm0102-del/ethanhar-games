
(function(){
  'use strict';
  const VERSION='1.10.21';
  document.title='브린홀트의 유희 · v'+VERSION+' OPERATOR';
  const badge=document.querySelector('.version');if(badge)badge.textContent='ver. '+VERSION+' OPERATOR';
  const heading=document.querySelector('h1');if(heading)heading.innerHTML=heading.innerHTML.replace(/1\.10\.\d+/g,VERSION);
  const log=document.getElementById('changelog-box');
  if(log&&!document.getElementById('v121-changelog-entry')){
    const e=document.createElement('div');e.id='v121-changelog-entry';e.style.cssText='padding:8px 0 12px;border-bottom:1px solid #334155';
    e.innerHTML='<b>ver. 1.10.21 · 영창 사거리 예산 보정·전투 문구 다양화</b><br>• 영창 몬스터는 사거리 3까지 추가 할증을 없애고, 사거리 4에서만 +1 할증을 적용합니다. 일반 원거리 유닛의 사거리 비용은 변경하지 않았습니다.<br>• 영창의 절약 예산은 공격력 증가 대신 HP로 반영했습니다. 기존 일반 예산으로 먼저 조정한 ATK/MOV/DEF/RNG를 유지하고, 절약된 점수만 HP에 더해 공격 성능이 과도하게 올라가지 않도록 했습니다.<br>• 영창 피해식은 기존 ⌊ATK/2⌋−DEF 및 럭키스트라이크 규칙을 유지했습니다. 방어 무시 +1은 영창에 추가하지 않았습니다.<br>• 공격 성공/실패, 피해량 구간, 영창, 무리 공격, 공성, 본진 공격의 서술 후보를 늘려 동일한 문장 반복을 줄였습니다. 전투 판정과 피해 계산은 변경하지 않았습니다>';
    log.insertBefore(e,log.firstChild);
  }
})();
