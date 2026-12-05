
(function(){
  document.title='브린홀트의 유희 · v1.10.43 OPERATOR · AI 실험실';
  const badge=document.querySelector('.version');if(badge)badge.textContent='ver. 1.10.43 OPERATOR · AI 실험실';
  const h=document.querySelector('h1');if(h)h.innerHTML=h.innerHTML.replace(/1\.10\.\d+/g,'1.10.43');
  const log=document.getElementById('changelog-box');
  if(log&&!document.getElementById('v143-ai-lab-final-note')){const d=document.createElement('div');d.id='v143-ai-lab-final-note';d.style.cssText='padding:8px 0;border-bottom:1px solid #334155';d.innerHTML='<b>ver. 1.10.43 · AI 실험실 후보 연결·검증 보완</b><br>• 관전 화면을 열기 전 보드가 생성되지 않은 상태를 처리합니다.<br>• 기존 AI 후보 생성기의 내부 스코프를 실험실에 연결하고, 길 후보 검증 시 아군 연결망을 정확히 참조합니다.<br>• 무효 후보 검증 후에 자원을 차감하도록 소환 적용 순서를 보완했습니다.';log.insertBefore(d,log.firstChild);}
})();
