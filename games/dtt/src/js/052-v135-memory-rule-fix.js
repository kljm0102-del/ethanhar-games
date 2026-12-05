
(function(){
  'use strict';
  const VERSION='1.10.36';
  document.title='브린홀트의 유희 · v'+VERSION+' OPERATOR';
  const h=document.querySelector('h1');if(h)h.innerHTML=h.innerHTML.replace(/1\.10\.\d+/g,VERSION);
  const badge=document.querySelector('.version');if(badge)badge.textContent='ver. '+VERSION+' OPERATOR (메모리 오류 수정)';
  const oldOpen=window.openRulebook;
  if(typeof oldOpen==='function'&&!oldOpen.__v135RuleWrapped){
    const wrapped=function(){
      const result=oldOpen.apply(this,arguments);
      setTimeout(()=>{
        const body=document.getElementById('rulebook-content');if(!body)return;
        let section=document.getElementById('v135-rule-clarification');
        if(!section){section=document.createElement('section');section.id='v135-rule-clarification';body.appendChild(section);}
        section.innerHTML='<hr><h3 style="color:#fde68a">현재 규칙 정정 · v1.10.35</h3><p>• 일반 정식 전개도 소환은 별(소환력)을 추가 지급하지 않습니다. 이전 버전의 Lv.1~5 정식 전개도 주사위 보너스는 폐지되었습니다.</p><p>• 일반 소환력은 기본 최대 8개입니다. 본진 피격 보상 소환력은 별도로 저장되며 최대 2개입니다.</p><p>• 무리 소환의 비용 할인은 유지됩니다. 할인은 소환 비용을 줄이는 규칙이지, 별을 별도로 생성하는 규칙이 아닙니다.</p><p>• Lv.9 특수능력으로 별 획득 효과를 추가하는 것은 향후 별도 설계 후보이며, 현재 일반 규칙에는 포함되지 않습니다.</p>';
      },0);
      return result;
    };
    wrapped.__v135RuleWrapped=true;window.openRulebook=wrapped;try{openRulebook=wrapped;}catch(_){}
  }
  const log=document.getElementById('changelog-box');
  if(log&&!document.getElementById('v136-changelog')){const d=document.createElement('div');d.id='v136-changelog';d.style.cssText='padding:8px 0 12px;border-bottom:1px solid #334155';d.innerHTML='<b>ver. 1.10.36 · 시작 직후 Out of Memory 수정</b><br>• 중복 화면 문구 감시기 중 하나가 제거되었습니다. 초기 감시기는 뒤에서 실행되는 규칙 문구 보정이 스크립트 본문을 수정할 때 동일 문자열을 계속 다시 써서 MutationObserver가 무한 반복에 빠질 수 있었습니다.<br>• 스크립트·스타일 본문은 문구 교정 대상에서 제외하고, 변경 결과가 실제로 달라질 때만 텍스트를 쓰도록 변경했습니다.<br>• v1.10.34에서 추가된 AI 지형 후보 평가는 실제 AI 턴에서만 호출되도록 유지했으며, 이 시작 화면의 메모리 오류 원인과는 별도로 성능/전략 테스트가 필요합니다.';log.insertBefore(d,log.firstChild);}
  if(log&&!document.getElementById('v135-changelog')){
    const d=document.createElement('div');d.id='v135-changelog';d.style.cssText='padding:8px 0 12px;border-bottom:1px solid #334155';
    d.innerHTML='<b>ver. 1.10.35 · AI 후보 계산 안정화 및 정식 전개도 보너스 규칙 정리</b><br>• AI가 합법 소환 후보를 가진 경우, 최대 900개 분기의 재귀적 길 탐색을 매번 수행하지 않도록 수정했습니다. 지형 탐색은 합법 소환 후보가 없을 때만 실행합니다.<br>• 자원 교환 판단에서 가상 자원을 바꿔 전체 AI 후보 평가기를 여러 차례 재호출하던 경로를 이전의 제한된 정책으로 되돌렸습니다.<br>• 일반 정식 전개도 소환 별 보너스를 실제 실행 함수뿐 아니라 AI의 가상 보드 평가와 별도 시뮬레이터에서도 제거했습니다. 이 경로가 남아 있으면 실제 경기 규칙과 AI 기대값이 불일치합니다. 향후 Lv.9 특수능력은 별도 규칙으로 설계해야 합니다.<br>• 4가지 AI 성향, 자원 주사위 보정 옵션, 무리 할인 점수 평가는 유지했습니다. 실제 브라우저 실행과 승률 테스트는 별도 확인이 필요합니다.';
    log.insertBefore(d,log.firstChild);
  }
})();
