
// v1.10.86: engine turn identity for the per-turn dimensional ward.
(function(){
  'use strict';
  if(window.__v11086StabilityInstalled)return;
  window.__v11086StabilityInstalled=true;
  window.__v11086TurnSerial=1;
  const previousBegin=window.beginPlayerTurn;
  if(typeof previousBegin==='function'){
    const begin=function(){window.__v11086TurnSerial=(Number(window.__v11086TurnSerial)||1)+1;return previousBegin.apply(this,arguments);};
    window.beginPlayerTurn=begin;try{beginPlayerTurn=begin;}catch(_){}
  }
  const previousStart=window.startGame;
  if(typeof previousStart==='function'){
    const start=function(){window.__v11086TurnSerial=1;return previousStart.apply(this,arguments);};
    window.startGame=start;try{startGame=start;}catch(_){}
  }
  const stamp=()=>{
    document.title='브린홀트의 유희 · v1.10.92 · 라운드 기록 정합성';
    const version=document.querySelector('.version');
    if(version)version.textContent='ver. 1.10.88 · 실행 안정화·QA 비용 검증 분리';
    const head=document.querySelector('h1');
    if(head)head.textContent=head.textContent.replace(/1\.10\.\d+/g,'1.10.88');
    const qaTitle=document.querySelector('#qa-test-lab-v183 h2');
    if(qaTitle)qaTitle.textContent=qaTitle.textContent.replace('v1.10.85','v1.10.92');
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',stamp,{once:true});else stamp();
  window.__v11086QAInfo={version:'1.10.88',rosterObserver:'new roster cards only',wardTurnSerial:true,qaL1L2CellOnly:true,qaSpecialIgnoreAiPolicy:true};
})();
