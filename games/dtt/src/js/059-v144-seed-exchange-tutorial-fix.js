
(function(){
  'use strict';
  const VERSION='1.10.44';
  function freshSeed(){return Math.floor(Math.random()*2147483646)+1;}
  function populateFreshSeeds(){
    const seed=freshSeed();
    for(const id of ['lab-seed']){const input=document.getElementById(id);if(input)input.value=String(seed);}
  }
  // Refresh whenever the operator enters the lab; tab switches and a started run keep the chosen seed.
  if(typeof window.openOperatorAILab==='function'&&!window.__v144OpenLabWrapped){
    window.__v144OpenLabWrapped=true;
    const original=window.openOperatorAILab;
    window.openOperatorAILab=function(){populateFreshSeeds();return original.apply(this,arguments);};
  }
  // Keep the legacy modal consistent if reached through an older link or console command.

  document.title='브린홀트의 유희 · v'+VERSION+' OPERATOR';
  const heading=document.querySelector('h1');if(heading)heading.innerHTML=heading.innerHTML.replace(/1\.10\.\d+/g,VERSION);
  const badge=document.querySelector('.version');if(badge)badge.textContent='ver. '+VERSION+' OPERATOR';
  const changelog=document.getElementById('changelog-box');
  if(changelog&&!changelog.innerHTML.includes('ver. 1.10.44')){
    changelog.insertAdjacentHTML('afterbegin','<b>ver. 1.10.44 (2026-10-14) - 시드 자동 입력·자원 교환비·튜토리얼 약어 안내</b><br>- AI 실험실 진입 시 새 난수 시드를 자동 입력하며, 재현을 원하면 표시된 시드를 그대로 사용합니다.<br>- AI vs AI 양측의 시작 소환력 기본값을 0으로 변경했습니다.<br>- 개척력→소환력 교환만 4:1로 수정했습니다. 소환력→개척력 2:1 및 길/전개도 비용은 별도 규칙으로 유지됩니다.<br>- 튜토리얼 초반에 HP·ATK·DEF·MOV·RNG·Lv. 용어 설명을 추가했습니다.<br><br>');
  }
})();
