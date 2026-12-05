
// ===== v1.10.6 patch: match high-level summon limits across both players =====
(function(){
  const VERSION='1.10.6';
  document.title=document.title.replace(/v1\.10\.5|v1\.10\.4|v1\.10\.3/g,VERSION);
  const vh=document.querySelector('.version');if(vh)vh.textContent=`ver. ${VERSION} OPERATOR (운영자 분석 빌드)`;
  const changelog=document.getElementById('changelog-box');
  if(changelog&&!changelog.innerHTML.includes('ver. 1.10.6'))changelog.insertAdjacentHTML('afterbegin',`<b>ver. 1.10.6 (2026-10-12) - 인플레이와 같은 튜토리얼 전장·소환 한도 정합성</b><br>- <b>[튜토리얼 전장]</b> 인플레이 보드와 같은 10×8 타일, 본진 2칸 표시, P1/P2 길 색상, 최근 생성 길 테두리, 본진/유닛 HP 및 이동·공격 카운터를 적용했습니다. 본진 HP는 각 본진 칸 안에 3/3으로 표시됩니다.<br>- <b>[튜토리얼 레슨 6]</b> 실제 십자 날개형 전개도를 보드 미리보기와 그림으로 제시하고 시작 면을 눈으로 선택하게 했습니다. 스웜과 종별 운용/경기당 소환 한도를 간단히 추가했습니다.<br>- <b>[상대 차례]</b> 고정 AI 행동을 설명 문구로 자동 재생합니다. AI가 연결한 길 위에 해골 병사가 서며, 다음 레슨에서 박쥐가 이동해 공격할 수 있습니다.<br>- <b>[이동/처치/본진]</b> 이동력 설명을 바로잡고, 유닛 처치 후에도 길이 남도록 튜토리얼 장면을 수정했습니다. 본진 방어 공격으로 바로 앞의 적에게 반격할 수 있음을 안내합니다.<br>- <b>[소환 한도]</b> Lv.4는 양측 합산 종별 경기당 3마리, Lv.5 이상은 양측 합산 종별 경기당 1마리로 통합해 튜토리얼 안내와 실전 판정을 일치시켰습니다. Lv.1~3은 경기당 소환 이력 제한이 없으며, 스웜은 한 칸별 수량만 제한합니다.<br><br>`);

  function globalHistory(name){
    try{return Number(v195SummonHistory?.[1]?.[name]||0)+Number(v195SummonHistory?.[2]?.[name]||0);}catch(_){return 0;}
  }
  function globalActive(name){
    try{let n=0;for(const row of board||[])for(const cell of row||[])for(const u of cell.units||[])if(String(u.name)===String(name))n++;return n;}catch(_){return 0;}
  }
  // Lv.1-3: no match-wide count cap; the size cap is enforced per same-cell swarm.
  // Lv.4: one shared total of three summons per named monster across both sides.
  // Lv.5+: one shared summon per named monster across both sides.
  v195SummonCapacity=function(monster,player=currentPlayer){
    if(!monster||(player!==1&&player!==2)||monster.isFusionOnly||monster.name==='대군체 슬라임'||(typeof v214IsBanned==='function'&&v214IsBanned(monster)))return 0;
    if(monster.name==='녹슨창 해골병')return 6;
    const cap=monster.level===1?5:monster.level===2?4:3;
    if(monster.level<=3)return cap; // no lifetime/board-wide count cap; per-cell swarm rules validate placement.
    const used=globalHistory(monster.name),active=globalActive(monster.name);
    if(monster.level===4)return Math.max(0,Math.min(3-used,3-active)); // Species stock is 3; ordinary batch max 2 and the full-resource special batch are gated separately.
    return used===0&&active===0?1:0;
  };
  const previousGetSummonedCount=getSummonedCount;
  getSummonedCount=function(name,player=currentPlayer){
    const m=(MONSTER_TYPES||[]).find(x=>x.name===name);
    if(m&&m.level>=4)return globalHistory(name);
    return previousGetSummonedCount(name,player);
  };
  // Reword the in-game roster status so it reports the shared match allowance, not separate P1/P2 caps.
  function refreshRosterGlobalCaps(){
    const wrap=document.getElementById('v195-roster-compact');if(!wrap)return;
    for(const card of Array.from(wrap.querySelectorAll('.v195-roster-card'))){
      const label=card.querySelector('.v195-roster-name')?.textContent||'';
      const m=(MONSTER_TYPES||[]).slice().sort((a,b)=>b.name.length-a.name.length).find(x=>label.includes(x.name));
      const status=card.querySelector('.v195-roster-status');if(!m||!status||m.isFusionOnly)continue;
      const used=globalHistory(m.name),active=globalActive(m.name),p1=v195CountActive(1,m.name),p2=v195CountActive(2,m.name);
      const lv3P1=Number(window.__v1110Lv3Used?.[1]?.[m.name]||0),lv3P2=Number(window.__v1110Lv3Used?.[2]?.[m.name]||0);
      const nextStatus=m.level===1||m.level===2?`생존 P1 ${p1}/${m.name==='녹슨창 해골병'?6:(m.level===1?5:4)} · P2 ${p2}/${m.name==='녹슨창 해골병'?6:(m.level===1?5:4)} · 사망 시 슬롯 회복 · 공유 충전 별도`:m.level===3?`경기 소환 P1 ${lv3P1}/4 · P2 ${lv3P2}/4 · 사망해도 횟수 유지`:m.level===4?`이번 게임 사용 ${used}/3 · 필드 생존 ${active}마리 (양측 합산)`:(used?`이번 게임 소환 완료 · 양측 합산 1/1`:`이번 게임 소환 가능 · 양측 합산 0/1`);
      if(status.textContent!==nextStatus)status.textContent=nextStatus;
    }
  }
  const oldOpenRoster=openRosterModal;
  openRosterModal=function(){const r=oldOpenRoster.apply(this,arguments);setTimeout(refreshRosterGlobalCaps,0);return r;};
  const rosterWrap=document.getElementById('v195-roster-compact');
  if(rosterWrap){new MutationObserver(()=>refreshRosterGlobalCaps()).observe(rosterWrap,{childList:true,subtree:true,characterData:true});}

  // Append the current, definitive rule after older historical rules, and rewrite their stale per-player wording.
  const oldOpenRulebook=openRulebook;
  openRulebook=function(){
    const result=oldOpenRulebook.apply(this,arguments);const content=document.getElementById('rulebook-content');if(!content)return result;
    content.innerHTML=content.innerHTML.replace(/• 한 스웜은 같은 이름·같은 레벨·같은 소유자의 몬스터만 포함합니다\.[\s\S]*?<\/p>/,'• 한 스웜은 같은 이름·같은 레벨·같은 소유자의 몬스터만 포함합니다. Lv.1은 종별 전장 생존 한도 5마리(녹슨창 해골병 6마리), Lv.2는 4마리이며 사망 시 생존 슬롯은 회복됩니다. 재소환에는 레벨별 공유 충전량이 필요합니다. Lv.3는 종별·플레이어당 경기 전체 4마리, Lv.4는 양측 합산 종별 누적 3마리(한 번에 최대 2마리·동종 생존 중에만 보충·전멸 후 재소환 불가), Lv.5는 플레이어별 종당 1마리, Lv.6~8은 양측 합산 종당 1마리입니다. 일반 Lv.9는 직접 소환 잠금, 대군체 슬라임은 융합 전용입니다.</p>').replace(/Lv\.5 이상은 플레이어별 종당 한 게임에 1회만 소환할 수 있습니다\./g,'Lv.5는 각 플레이어별 종당 경기당 1회, Lv.6~8은 양측 합산 종당 경기당 1회만 소환할 수 있습니다.')
      .replace(/Lv\.4는 생존 중에만 최대 3마리까지 보충할 수 있습니다\./g,'Lv.4는 양측 합산 종당 누적 최대 3마리이며, 한 번에 최대 2마리까지 가능합니다. 동종 생존 무리 중에만 보충할 수 있고 전멸 후 재소환할 수 없습니다.')
      .replace(/Lv\.4는 생존 중 최대 3마리까지 보충할 수 있으나 전멸 후 재사용 불가/g,'Lv.4는 양측 합산 종당 누적 최대 3마리이며, 동종 생존 무리 중에만 보충할 수 있고 전멸 후 재소환할 수 없습니다.');
    if(!content.querySelector('#v1106-summon-limit-rule'))content.insertAdjacentHTML('beforeend',`<section id="v1106-summon-limit-rule" style="margin-top:12px;padding:10px;border:1px solid #f59e0b;border-radius:8px;background:#1c1917"><h3 style="color:#fbbf24">v1.10.6 종별 소환 한도 (현재 규칙)</h3><p>• Lv.1: 종별 전장 생존 한도는 5마리(녹슨창 해골병 6마리), Lv.2는 4마리입니다. 사망하면 생존 슬롯은 회복되지만 재소환에는 레벨별 공유 충전량이 필요합니다. Lv.3는 종별·플레이어당 경기 전체 4마리이며, 사망해도 소환 횟수는 회복되지 않습니다.</p><p>• Lv.4: 양측을 합쳐 같은 종은 한 게임에서 총 3마리까지 소환할 수 있습니다. 한 번에 최대 2마리입니다.</p><p>• Lv.5: 플레이어마다 같은 종을 경기당 1마리씩 소환할 수 있습니다. Lv.6~8: 양측을 합쳐 같은 종은 한 게임에서 총 1마리만 소환할 수 있습니다. 일반 Lv.9는 직접 소환할 수 없으며 대군체 슬라임은 융합 전용입니다.</p><p style="color:#cbd5e1;font-size:11px">Lv.4와 Lv.6~8은 P1·P2 합산 제한이며, Lv.5는 플레이어별 제한입니다.</p></section>`);
    return result;
  };
})();
