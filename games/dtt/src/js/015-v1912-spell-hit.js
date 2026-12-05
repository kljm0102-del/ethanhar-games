
// ===== v1.9.12 patch: stronger fragile mages + per-cell spell range and hit rolls =====
(function(){
  document.title=document.title.replace(/v1\.9\.11/g,'v1.9.12');
  const h1=document.querySelector('h1');if(h1)h1.textContent=h1.textContent.replace(/v1\.9\.11/g,'v1.9.12');
  const log=document.getElementById('changelog-box');
  if(log&&!log.innerHTML.includes('ver. 1.9.12'))log.insertAdjacentHTML('afterbegin',`<b>ver. 1.9.12 (2026-10-12) - 마법사 화력·칸별 영창 명중률</b><br>- <b>[마법사 능력치]</b> 공격력을 높이고 HP를 1씩 낮춰, 방어와 내구도 대신 영역 공격 화력에 집중하도록 조정했습니다.<br>- <b>[영창 판정]</b> 주 대상 칸과 보조 칸은 명중률과 사거리 제한을 각각 독립 계산합니다. 두 칸의 명중 판정도 독립적이며, 보조 칸이 사거리를 벗어나면 선택할 수 없습니다.<br>- <b>[거리 계산]</b> 영창 범위는 직교 칸 수로 판단합니다. 예를 들어 주 대상이 앞쪽 2칸, 보조 칸이 한 칸 옆이면 사거리 3이 필요합니다. 일반 몬스터의 공격 거리 규칙은 변경하지 않았습니다.<br><br>`);
})();
