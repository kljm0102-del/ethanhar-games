
(function(){
  const V='1.10.39';
  document.title=String(document.title||'').replace(/v1\.10\.\d+/, 'v'+V);
  const h=document.querySelector('h1'); if(h)h.textContent=h.textContent.replace(/v1\.10\.\d+/, 'v'+V);
  const css=document.createElement('style');css.textContent=`
    #game-log{font-size:15px!important;line-height:1.55!important}
    #game-log .log-entry-p1,#game-log .log-entry-p2,#game-log .log-entry-sys{font-size:15px!important;line-height:1.55!important}
    #game-log details{font-size:15px!important;line-height:1.6!important}
    #game-log details summary{font-size:15px!important;font-weight:700;cursor:pointer}
    #game-log details div,#game-log details p,#game-log details li{font-size:14px!important;line-height:1.65!important}
    .v139-combat-narrative{font-size:16px;line-height:1.65;color:#e2e8f0;margin:3px 0}
  `;document.head.appendChild(css);
  // Combat narrative stays as the visible headline; raw mechanics remain behind the existing details disclosure.
  // Do not emit repetitive target-selection and empty adjacent-target bookkeeping as separate public log rows.
  const oldLog=window.logMessage;
  if(typeof oldLog==='function')window.logMessage=function(msg,type){
    const raw=String(msg??'');
    if(/공격 대상 선택/.test(raw))return;
    if(/인접.*대상.*없|대상 칸.*비어|공격 대상.*없음/.test(raw))return;
    return oldLog.apply(this,arguments);
  };
  // Ensure AI candidate generator cannot propose a move/attack for a unit summoned this turn.
  if(typeof window.v19GetActionCandidates==='function'&&!window.__v139CandidateGuard){
    const old=window.v19GetActionCandidates;
    window.v19GetActionCandidates=function(player,threatMaps){
      const result=old.apply(this,arguments)||[];
      return result.filter(c=>{
        const u=c?.unit||c?.sourceUnit||c?.attacker||c?.monster;
        if(!u||Number(u.owner)!==Number(player)||!u.isSummonTurn)return true;
        const ambush=typeof window.v140IsAmbushUnit==='function'&&window.v140IsAmbushUnit(u);
        return ambush || !/^(move|attack|baseAttack|strike)$/i.test(String(c.type||c.action||''));
      });
    };
    window.__v139CandidateGuard=true;
  }
  // A surrender is a real loss: show a result panel with winner/loser and return option instead of silently leaving the match.
  if(typeof window.skipActionPhase==='function'&&!window.__v139Surrender){
    const old=window.skipActionPhase;
    window.skipActionPhase=function(){
      if(!confirm('자원 행동을 포기하고 패배 처리하시겠습니까?'))return;
      const loser=Number(window.currentPlayer||1),winner=loser===1?2:1;
      const root=document.getElementById('v139-result-overlay')||document.createElement('div');root.id='v139-result-overlay';
      root.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(2,6,23,.86);display:flex;align-items:center;justify-content:center;padding:20px';
      root.innerHTML=`<div style="width:min(480px,100%);background:#111827;border:1px solid #475569;border-radius:16px;padding:24px;color:#f8fafc;text-align:center;box-shadow:0 20px 70px #0009"><div style="font-size:28px;font-weight:800;margin-bottom:12px">패배</div><div style="font-size:17px;margin-bottom:8px">P${loser} 포기 · P${winner} 승리</div><div style="color:#cbd5e1;margin-bottom:22px">이번 대국은 포기로 인해 패배 처리되었습니다.</div><button id="v139-result-home" style="padding:11px 20px;border-radius:8px;background:#2563eb;color:white;border:0;font-weight:700;cursor:pointer">메인 메뉴로</button></div>`;
      document.body.appendChild(root);
      document.getElementById('v139-result-home').onclick=()=>{root.remove();if(typeof window.switchScreen==='function')window.switchScreen('main-menu');};
      if(typeof window.logMessage==='function')window.logMessage(`[대국 결과] P${loser} 포기 패배 · P${winner} 승리`,'sys');
      window.__v139Surrender=true;
    };
  }
  // Distinctive semantic emoji map is applied at startup as well, including if the live roster has copied objects.
  const em={'철갑 병사':'🦾','철갑병사':'🦾','로스반트 큰방패병':'🛡️','드워프 뿔방패병':'🐲','녹슨칼 고블린':'🤺','뼈활 오크궁수':'🏹','아쉬란 길잡이':'🧭','드워프 쇠활사수':'🎯','발트하펜 계약창병':'🔱','검은망토 암살자':'🗡️','아쉬란 바람사수':'🌪️','실반 룬지기':'🔮','잿불날개 박쥐':'🦇','골목길 풋내기 도적':'🥷','실반 무쇠곰':'🐻','바위등 바실리스크':'🦎','철엄니 코끼리기병':'🐘'};
  function applyIcons(){for(const m of (window.MONSTER_TYPES||[])){if(em[m.name])m.icon=em[m.name];}}
  applyIcons();
  // Note: emoji availability is ultimately determined by the operating system/browser font; use standard Unicode emoji rather than private-use glyphs.
  const log=document.getElementById('changelog-box');if(log&&!log.innerHTML.includes('ver. 1.10.39'))log.insertAdjacentHTML('afterbegin',`<b>ver. 1.10.39 (2026-10-14) - 레벨별 로스터·도감 필터·로그 가독성</b><br>- [로스터] 레벨별 출전 종수를 Lv.1 4 / Lv.2 4 / Lv.3 5 / Lv.4 5 / Lv.5 5 / Lv.6 5 / Lv.7 4 / Lv.8 4 / Lv.9 2로 변경했습니다. 선정되지 않은 종은 양측 모두 소환할 수 없습니다.<br>- [도감] 기존 정렬/분류를 유지하면서 레벨 필터를 추가했습니다.<br>- [UI] 전투 로그 및 상세 내역 글자 크기를 키웠고, 반복적인 공격 대상 선택 로그를 숨깁니다.<br>- [포기] 포기 시 패배 결과창을 표시하도록 보완했습니다.<br><br>`);
})();
