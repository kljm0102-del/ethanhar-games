
(function(){
  const V='1.10.40';
  document.title=String(document.title||'').replace(/v1\.10\.\d+/, 'v'+V);
  const h=document.querySelector('h1'); if(h)h.textContent=h.textContent.replace(/v1\.10\.\d+/, 'v'+V);
  const b=document.querySelector('.version'); if(b)b.textContent='ver. '+V+' OPERATOR · 소환 턴 예외·간이전개도 비용 수정';
  const log=document.getElementById('changelog-box');
  if(log&&!document.getElementById('v140-changelog')){
    const d=document.createElement('div');d.id='v140-changelog';d.style.cssText='padding:8px 0 12px;border-bottom:1px solid #334155';
    d.innerHTML='<b>ver. 1.10.40 · 소환 턴 예외 및 간이전개도 비용 수정</b><br>• 소환 턴 행동 제한을 일반 유닛과 기습 특수능력 보유 유닛으로 구분했습니다. 기습 유닛은 소환 턴 몬스터 이동·공격 가능, 본진 공격은 불가합니다.<br>• 간이전개도 소환의 개척력 비용을 4로 적용하고, 자원 부족 시 배치 전 중단하도록 했습니다.<br>• 실제 브라우저 대국 검증 전까지 AI 본진 방어 사격과 포기 전적 저장은 미검증 항목입니다.';
    log.insertBefore(d,log.firstChild);
  }
  window.__v140PatchAudit={version:V,mininetEarthCost:4,ambushSummonTurnException:true};
})();
