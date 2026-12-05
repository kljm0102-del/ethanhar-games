
(function(){
  // Align live-game Lv.1 batch prices with the existing player rulebook and simSummonCost.
  // The older calculateSummonCost body remains as the fallback for every other rule.
  const priorCost = window.calculateSummonCost || (typeof calculateSummonCost === 'function' ? calculateSummonCost : null);
  if (typeof priorCost === 'function') {
    const alignedCost = function(monster, count) {
      const n = Number(count), lv = Number(monster?.level);
      if (!monster || !Number.isInteger(n) || n < 1) return Infinity;
      if (lv === 1 && n === 4) return 3;
      if (lv === 1 && n === 5) return 4;
      return priorCost.apply(this, arguments);
    };
    alignedCost.__v11065RulebookSwarmCost = true;
    window.calculateSummonCost = alignedCost;
    try { calculateSummonCost = alignedCost; } catch (_) {}
  }

  // Show the actual exception prices in the quantity selector, not the old 5-star label.
  const priorCount = window.updateSummonCountOptions || (typeof updateSummonCountOptions === 'function' ? updateSummonCountOptions : null);
  if (typeof priorCount === 'function') {
    const alignedCount = function() {
      const result = priorCount.apply(this, arguments);
      try {
        const select = document.getElementById('summon-monster-select');
        const count = document.getElementById('summon-count-select');
        const rosterData = typeof MONSTER_TYPES !== 'undefined' ? MONSTER_TYPES : (window.MONSTER_TYPES || window.roster || []);
        const m = select && select.value !== '' ? rosterData[Number(select.value)] : null;
        if (m && Number(m.level) === 1 && count) {
          for (const option of Array.from(count.options)) {
            const n = Number(option.value);
            if (n === 4) option.textContent = '4마리 (⭐3 · 스웜 할인)';
            if (n === 5) option.textContent = '5마리 (⭐4 · 스웜 할인)';
          }
        }
      } catch (_) {}
      return result;
    };
    alignedCount.__v11065RulebookSwarmCost = true;
    window.updateSummonCountOptions = alignedCount;
    try { updateSummonCountOptions = alignedCount; } catch (_) {}
  }

  // Keep the explanation below the price synchronized with the final live amount.
  const priorPreview = window.updateSummonCostPreview || (typeof updateSummonCostPreview === 'function' ? updateSummonCostPreview : null);
  if (typeof priorPreview === 'function') {
    const alignedPreview = function() {
      const result = priorPreview.apply(this, arguments);
      try {
        const select = document.getElementById('summon-monster-select');
        const count = document.getElementById('summon-count-select');
        const preview = document.getElementById('summon-cost-preview');
        const rosterData = typeof MONSTER_TYPES !== 'undefined' ? MONSTER_TYPES : (window.MONSTER_TYPES || window.roster || []);
        const m = select && select.value !== '' ? rosterData[Number(select.value)] : null;
        const n = Number(count?.value || 1);
        if (preview && m && Number(m.level) === 1 && n === 4) {
          preview.innerHTML = preview.innerHTML.replace('25% 할인 후 레벨 1만큼 추가 비용이 적용됩니다.', 'Lv.1 4마리 소환: 별 3개(스웜 할인 적용, 추가 비용 없음).');
        }
        if (preview && m && Number(m.level) === 1 && n === 5) {
          preview.innerHTML = preview.innerHTML.replace('Lv.1 5마리 소환: 별 5개, 할인 없음.', 'Lv.1 5마리 소환: 별 4개(스웜 할인 적용).');
        }
      } catch (_) {}
      return result;
    };
    alignedPreview.__v11065RulebookSwarmCost = true;
    window.updateSummonCostPreview = alignedPreview;
    try { updateSummonCostPreview = alignedPreview; } catch (_) {}
  }

  const log = document.getElementById('changelog-box');
  if (log && !document.getElementById('v11065-swarm-cost-changelog')) {
    const item = document.createElement('div');
    item.id = 'v11065-swarm-cost-changelog';
    item.style.cssText = 'padding:8px 0 12px;border-bottom:1px solid #334155';
    item.innerHTML = '<b>ver. 1.10.65 · Lv.1 스웜 비용을 룰북과 일치</b><br>• 일반 대국의 Lv.1 4마리 소환 비용을 ⭐4에서 ⭐3으로, 5마리 비용을 ⭐5에서 ⭐4로 바로잡았습니다.<br>• 기존 룰북과 대량 시뮬레이터의 Lv.1 가격표를 기준으로 정합화했습니다. 다른 레벨의 할인·추가 비용, 소환 한도, 전투 규칙은 변경하지 않았습니다.<br>• Lv.9 소환 방식은 설계 검토 단계이며 이번 버전에서 변경하지 않았습니다.';
    log.insertBefore(item, log.firstChild);
  }
  document.title = '브린홀트의 유희 · v1.10.65 · 스웜 비용 정합화';
  const version = document.querySelector('.version');
  if (version) version.textContent = 'ver. 1.10.65 · 스웜 비용 정합화';
  const heading = document.querySelector('h1');
  if (heading) heading.innerHTML = heading.innerHTML.replace(/1\.10\.\d+/g, '1.10.65');
  const rosterData = typeof MONSTER_TYPES !== 'undefined' ? MONSTER_TYPES : (window.MONSTER_TYPES || window.roster || []);
  const lv1 = rosterData.find(m => Number(m.level) === 1 && m.name !== '녹슨창 해골병');
  window.__v11065SwarmCostAudit = {
    version: '1.10.65',
    installed: true,
    lv1FourCost: lv1 && typeof window.calculateSummonCost === 'function' ? window.calculateSummonCost(lv1, 4) : null,
    lv1FiveCost: lv1 && typeof window.calculateSummonCost === 'function' ? window.calculateSummonCost(lv1, 5) : null,
    rulebookTarget: { fourUnits: 3, fiveUnits: 4 },
    gameplayRuleChanged: false,
    codePriceCorrected: true,
    level9DesignImplemented: false
  };
  try { if (typeof updateSummonCountOptions === 'function') updateSummonCountOptions(); } catch (_) {}
  try { if (typeof updateSummonCostPreview === 'function') updateSummonCostPreview(); } catch (_) {}
})();
