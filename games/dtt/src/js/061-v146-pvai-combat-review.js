
(function(){
  'use strict';
  const VERSION='1.10.46';
  document.title='브린홀트의 유희 · v'+VERSION+' OPERATOR · 사람 대 AI 전투 보완';
  const badge=document.querySelector('.version');if(badge)badge.textContent='ver. '+VERSION+' OPERATOR · 사람 대 AI 전투 보완';
  const heading=document.querySelector('h1');if(heading)heading.innerHTML=heading.innerHTML.replace(/1\.10\.\d+/g,VERSION);
  const change=document.getElementById('changelog-box');
  if(change&&!document.getElementById('v146-pvai-note')){
    const d=document.createElement('div');d.id='v146-pvai-note';d.style.cssText='padding:8px 0;border-bottom:1px solid #334155';
    d.innerHTML='<b>ver. 1.10.46 (2026-10-14) · 사람 대 AI 전투 판단 보완</b><br>• 사람 대 AI의 실제 전투 경로를 별도로 점검했습니다. 실험실에 남아 있는 구형 위험 회피 평가식과 실제 대전 AI의 평가식을 구분했습니다.<br>• 중급·상급 AI는 가치 있는 직접 공격이 작은 위치 점수에 밀리는 경향을 줄였으며, 상급은 유효 공격·처치 기회와 목표 접근을 더 높게 평가합니다.<br>• 초급 AI도 직접 공격 대상이 없을 때 전투를 바로 끝내지 않고, 적 또는 상대 본진 쪽으로 조심스럽게 이동합니다. 초급은 가끔 차선 위치를 고를 수 있습니다.<br>• 소환 턴 제한, 기습의 본진 공격 제한, 본진 방어 사격 및 기존 특수 지원 처리는 유지했습니다.';
    change.insertBefore(d,change.firstChild);
  }
  window.__v146PvAiReview={version:VERSION,attackTuning:'live-fastCombatStep',easyFallbackMove:true};
})();
