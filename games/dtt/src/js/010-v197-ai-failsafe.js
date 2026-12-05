
// ===== v1.9.7 stability patch: live BGM volume + AI combat-turn fail-safe =====
(function(){
  // --- BGM volume: always edit the currently playing HTMLAudioElement directly; do not restart playback. ---
  const v197ClampVolume = value => Math.max(0, Math.min(0.45, Number.isFinite(Number(value)) ? Number(value) : 0.20));
  const v197SyncVolume = value => {
    const volume = v197ClampVolume(value);
    v195BgmVolume = volume;
    if (typeof v196RealMusicAudio !== 'undefined' && v196RealMusicAudio) {
      try { v196RealMusicAudio.volume = volume; } catch (_) {}
    }
    // The rendered MP3 is the only active music source. Retire any voices left from the older synth BGM.
    try { if (typeof v196StopLegacySynth === 'function') v196StopLegacySynth(); } catch (_) {}
    return volume;
  };

  const v197OldPlayEmbeddedTheme = v196PlayEmbeddedTheme;
  v196PlayEmbeddedTheme = function(){
    const result = v197OldPlayEmbeddedTheme.apply(this, arguments);
    // The old helper used `value || default`, which incorrectly turns zero volume back on.
    v197SyncVolume(v195BgmVolume);
    return result;
  };
  v196ToggleBgm = function(){
    v196BgmEnabled = !v196BgmEnabled;
    v195BgmEnabled = v196BgmEnabled;
    if (v196BgmTimer) { clearTimeout(v196BgmTimer); v196BgmTimer = null; }
    if (typeof v195BgmTimer !== 'undefined' && v195BgmTimer) { clearTimeout(v195BgmTimer); v195BgmTimer = null; }
    const btn = document.getElementById('v196-bgm-toggle');
    if (v196BgmEnabled) {
      try { if (typeof v196StopLegacySynth === 'function') v196StopLegacySynth(); } catch (_) {}
      v196PlayEmbeddedTheme();
      if (btn) btn.textContent = '⏸ 배경음 끄기';
    } else {
      v196StopMusicNotes();
      if (btn) btn.textContent = '▶ 배경음 켜기';
    }
  };
  v196InstallBgmControls = function(){
    const host = document.getElementById('sfx-toggle')?.parentElement;
    if (!host) return;
    document.getElementById('v194-bgm-toggle')?.remove();
    document.getElementById('v194-bgm-volume')?.parentElement?.remove();
    document.getElementById('v195-bgm-toggle')?.remove();
    document.getElementById('v195-bgm-volume')?.parentElement?.remove();
    document.getElementById('v196-bgm-controls')?.remove();
    const wrap = document.createElement('div');
    wrap.id = 'v196-bgm-controls';
    wrap.style.cssText = 'display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-right:3px';
    const select = document.createElement('select');
    select.id = 'v196-bgm-theme'; select.title = '배경음악 테마';
    select.style.cssText = 'max-width:155px;padding:4px 5px;margin:0;background:#0f172a;color:#e2e8f0;border:1px solid #475569;border-radius:5px;font-size:10px';
    Object.entries(v196MusicThemes).forEach(([key, theme]) => select.add(new Option(theme.label, key)));
    select.value = v196BgmTheme;
    select.addEventListener('change', () => v196ChooseTheme(select.value));
    const btn = document.createElement('button');
    btn.id = 'v196-bgm-toggle'; btn.textContent = v196BgmEnabled ? '⏸ 배경음 끄기' : '▶ 배경음 켜기';
    btn.title = '선택한 배경음 재생/정지';
    btn.style.cssText = 'background:#6d28d9;padding:4px 7px;margin:0;font-size:10px;white-space:nowrap';
    btn.onclick = v196ToggleBgm;
    const lab = document.createElement('label');
    lab.title = '배경음 음량';
    lab.style.cssText = 'display:flex;align-items:center;gap:3px;color:#cbd5e1;font-size:10px;white-space:nowrap';
    lab.innerHTML = '♫ <input id="v196-bgm-volume" type="range" min="0" max="45" step="1" style="width:58px;margin:0" />';
    const slider = lab.querySelector('input');
    const saved = v197ClampVolume(v195BgmVolume);
    slider.value = String(Math.round(saved * 100));
    slider.addEventListener('input', event => v197SyncVolume(Number(event.currentTarget.value) / 100));
    slider.addEventListener('change', event => v197SyncVolume(Number(event.currentTarget.value) / 100));
    wrap.append(select, btn, lab);
    host.insertBefore(wrap, host.firstChild);
  };
  v195InstallBgmControls = v196InstallBgmControls;

  // --- AI/P2 turn progression ---
  // v1.9.6 put an extra permission gate in front of endCombatPhase. If the AI callback failed,
  // the UI was hidden AND even a recovery call could be blocked. Use the original turn transition
  // directly, while the UI continues to hide/disable P2's manual control in an AI game.
  let v197AICombatRunning = false;
  let v197AICombatWatchdog = null;
  let v197AIActionFallbackToken = 0;
  const v197DirectEndCombatPhase = v196OldEndCombatPhase;

  endCombatPhase = function(){
    if (phase !== 'combat' || p1.hp <= 0 || p2.hp <= 0) return;
    if (v197AICombatWatchdog) { clearTimeout(v197AICombatWatchdog); v197AICombatWatchdog = null; }
    v197AICombatRunning = false;
    v196AICompletingTurn = false;
    const result = v197DirectEndCombatPhase();
    v196SyncCombatControls();
    return result;
  };

  const v197DirectAICombatStep = v19AICombatStep;
  v19AICombatStep = function(iteration = 0){
    try { return v197DirectAICombatStep(iteration); }
    catch (error) {
      logMessage(`[AI 전투 복구] 전투 단계 오류로 턴을 종료합니다: ${String(error?.message || error)}`, 'sys');
      if (isAI && currentPlayer === 2 && phase === 'combat') endCombatPhase();
    }
  };

  runAICombatPhase = function(){
    if (!isAI || currentPlayer !== 2 || phase !== 'combat' || p1.hp <= 0 || p2.hp <= 0) return;
    if (v197AICombatRunning) return;
    v197AICombatRunning = true;
    v196AICompletingTurn = true;
    v196SyncCombatControls();
    if (v197AICombatWatchdog) clearTimeout(v197AICombatWatchdog);
    // Normal search takes at most 35 steps × 220 ms. This recovers from any missed async callback.
    v197AICombatWatchdog = setTimeout(() => {
      if (isAI && currentPlayer === 2 && phase === 'combat' && p1.hp > 0 && p2.hp > 0) {
        logMessage('[AI 전투 복구] 전투 단계가 예상보다 오래 지속되어 턴을 자동 종료합니다.', 'sys');
        endCombatPhase();
      }
    }, 10500);
    try { v19AICombatStep(0); }
    catch (error) {
      logMessage(`[AI 전투 복구] AI 전투를 시작하지 못했습니다: ${String(error?.message || error)}`, 'sys');
      if (phase === 'combat' && currentPlayer === 2) endCombatPhase();
    }
  };

  // Independent transition fallback: if the regular 450 ms phase-change callback or the AI combat
  // callback is lost, bring P2 from action -> combat and let the AI finish. A token prevents stale timers.
  const v197DirectFinishAction = finishActionAndAutoTransition;
  finishActionAndAutoTransition = function(summaryLog, isDiceAction = false){
    const isAITurnAction = !!(isAI && currentPlayer === 2 && phase === 'action');
    const result = v197DirectFinishAction(summaryLog, isDiceAction);
    if (isAITurnAction) {
      const token = ++v197AIActionFallbackToken;
      setTimeout(() => {
        if (token !== v197AIActionFallbackToken || !isAI || currentPlayer !== 2 || p1.hp <= 0 || p2.hp <= 0) return;
        if (phase === 'action') {
          // Recover the standard action -> combat UI transition if its scheduled callback did not complete.
          phase = 'combat'; hasActedThisTurn = false; activeCombatMode = null;
          selectedUnitCell = null; selectedUnitIndex = null;
          ['rotation-panel','destroy-selection-panel','combat-selection-bar','action-controls'].forEach(id => {
            const el = document.getElementById(id); if (el) el.style.display = 'none';
          });
          const combatControls = document.getElementById('combat-controls'); if (combatControls) combatControls.style.display = 'none';
          logMessage('[AI 턴 복구] 행동 종료 후 전투 페이즈로 자동 전환했습니다.', 'sys');
          updateHUD(); renderBoard();
        }
        if (phase === 'combat' && !v197AICombatRunning) runAICombatPhase();
      }, 1100);
    }
    return result;
  };

  // Keep the live audio at the saved volume after a game starts and controls are rebuilt.
  const v197OriginalStartGame = startGame;
  startGame = function(vsAI, diff){
    const result = v197OriginalStartGame(vsAI, diff);
    v196InstallBgmControls();
    v196SyncCombatControls();
    const slider = document.getElementById('v196-bgm-volume');
    if (slider) slider.value = String(Math.round(v197ClampVolume(v195BgmVolume) * 100));
    return result;
  };

  document.title = document.title.replace(/v1\.9\.6/g, 'v1.9.7');
  const h1 = document.querySelector('h1'); if (h1) h1.textContent = h1.textContent.replace(/1\.9\.6/g, '1.9.7');
  const changelog = document.getElementById('changelog-box');
  if (changelog && !changelog.innerHTML.includes('v1.9.7')) {
    changelog.insertAdjacentHTML('afterbegin', '<b>ver. 1.9.7 (2026-10-11) - 실시간 음량 조절 및 AI 턴 안정화</b><br>- <b>[BGM]</b> 재생 중에도 슬라이더를 움직이는 즉시 실제 재생 중인 오디오 음량에 반영합니다. 0 음량도 정확히 유지하며 재생을 재시작하지 않습니다.<br>- <b>[AI 턴]</b> AI의 전투 종료 권한 게이트를 정리하고, 비동기 전투 오류 복구와 종료 감시 장치를 추가했습니다. AI 행동 후 전투 단계 전환이 누락되어도 자동 복구합니다.<br><br>');
  }
  setTimeout(() => { v196InstallBgmControls(); v196SyncCombatControls(); }, 0);
})();
