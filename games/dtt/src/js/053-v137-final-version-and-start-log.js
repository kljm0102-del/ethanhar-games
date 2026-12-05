
(function(){
  'use strict';
  const VERSION='1.10.38';
  document.title='브린홀트의 유희 · v'+VERSION+' OPERATOR';
  const h=document.querySelector('h1');if(h)h.innerHTML=h.innerHTML.replace(/1\.10\.\d+/g,VERSION);
  const b=document.querySelector('.version');if(b)b.textContent='ver. '+VERSION+' OPERATOR · AI 탐색·실행 안정화';
  const changelog=document.getElementById('changelog-box');
  if(changelog&&!document.getElementById('v137-ai-changelog')){const item=document.createElement('div');item.id='v137-ai-changelog';item.style.cssText='padding:8px 0 12px;border-bottom:1px solid #334155';item.innerHTML='<b>ver. 1.10.39 · AI 후보 비교 복원·행동 적용 오류 수정</b><br>• AI가 소환 후보가 있다는 이유만으로 지형 후보를 제외하던 축소를 되돌렸습니다. 소환·길 확장·상대 길 파괴를 함께 점수 비교하며, 깊이/폭 제한 빔 탐색으로 계산량을 제한합니다.<br>• AI 행동 적용 래퍼의 잘못된 변수 참조를 수정해 후보 선택 후 실제 행동이 실행되도록 했습니다.<br>• 쉬움은 이동 없이 직접 공격 위주, 보통은 기존 전술 탐색, 어려움은 더 넓은 탐색과 처치/위협 평가를 사용합니다.<br>• 정식 전개도 소환에 별을 추가 지급하는 일반 규칙은 복구하지 않았습니다.';changelog.insertBefore(item,changelog.firstChild);}
  const prev=window.logMessage;
  if(typeof prev==='function'&&!prev.__v137StartVersion){
    const next=function(message,type,...rest){
      const m=typeof message==='string'?message.replace(/(게임 시작\s*\([^)]*\)\s*·\s*)v1\.10\.\d+/g,'$1v1.10.39'):message;
      return prev.call(this,m,type,...rest);
    };
    next.__v137StartVersion=true;window.logMessage=next;try{logMessage=next;}catch(_){}
  }
  window.__v137Audit={version:VERSION,actionExecutorPatched:true,beamSearch:true,categoryComparisonRestored:true,difficultySeparated:true};
})();
