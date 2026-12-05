
    // Standard game rule: gain=floor(die/1.6). Expected gain is 1.67 regular stars per roll.
    // This helper defaults to the fixed standard rule; the operator simulator does not expose a divisor control.
    const GAME_DICE_DIVISOR = 1.6;
    function calculateDiceStarGain(roll, divisor = GAME_DICE_DIVISOR) {
      const safeDivisor = Number(divisor);
      return Math.floor(Number(roll) / (Number.isFinite(safeDivisor) && safeDivisor > 0 ? safeDivisor : GAME_DICE_DIVISOR));
    }

    // Small synthesised UI sounds: no external audio files, low volume, and a visible mute toggle.
    let gameSfxEnabled = true;
    let gameSfxContext = null;
    function toggleGameSfx() {
      gameSfxEnabled = !gameSfxEnabled;
      const button = document.getElementById('sfx-toggle');
      if (button) {
        button.textContent = gameSfxEnabled ? '🔊 효과음 켜짐' : '🔇 효과음 꺼짐';
        button.style.backgroundColor = gameSfxEnabled ? '#475569' : '#7f1d1d';
      }
      if (gameSfxEnabled) playGameSfx('move');
    }
    function getGameSfxContext() {
      if (!gameSfxEnabled) return null;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        if (!gameSfxContext) gameSfxContext = new AudioCtx();
        if (gameSfxContext.state === 'suspended') gameSfxContext.resume().catch(() => {});
        return gameSfxContext;
      } catch (_) { return null; }
    }
    function sfxTone(ctx, frequency, offset, duration, wave='sine', volume=0.02, endFrequency=null) {
      const osc = ctx.createOscillator(), gain = ctx.createGain(), start = ctx.currentTime + offset;
      osc.type = wave;
      osc.frequency.setValueAtTime(frequency, start);
      if (endFrequency && endFrequency > 0) osc.frequency.exponentialRampToValueAtTime(endFrequency, start + duration);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), start + Math.min(0.012, duration / 3));
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain); gain.connect(ctx.destination); osc.start(start); osc.stop(start + duration + 0.015);
    }
    function sfxNoise(ctx, offset=0, duration=0.07, volume=0.007) {
      const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate), data = buffer.getChannelData(0);
      for (let i=0; i<length; i++) data[i] = (window.dttPresentationRandom()*2-1) * (1-i/length);
      const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
      const start = ctx.currentTime + offset;
      filter.type = 'lowpass'; filter.frequency.value = 1000;
      gain.gain.setValueAtTime(volume, start); gain.gain.exponentialRampToValueAtTime(0.0001, start+duration);
      source.buffer=buffer; source.connect(filter); filter.connect(gain); gain.connect(ctx.destination); source.start(start); source.stop(start+duration);
    }
    function playGameSfx(kind, detail='') {
      const ctx = getGameSfxContext(); if (!ctx) return;
      if (kind === 'move') {
        sfxTone(ctx, 190, 0, .075, 'triangle', .012, 245);
        sfxTone(ctx, 270, .045, .055, 'sine', .008, 320);
      } else if (kind === 'attack') {
        sfxTone(ctx, 135, 0, .12, 'triangle', .028, 82);
        sfxTone(ctx, 220, .018, .055, 'square', .006, 145);
        sfxNoise(ctx, .005, .065, .009);
      } else if (kind === 'death' && /스켈레톤|해골|뼈/.test(String(detail))) {
        sfxTone(ctx, 610, 0, .075, 'square', .011, 390);
        sfxTone(ctx, 430, .05, .09, 'triangle', .014, 260);
        sfxTone(ctx, 295, .105, .11, 'sine', .012, 175);
        sfxNoise(ctx, .04, .085, .006);
      } else if (kind === 'death') {
        sfxTone(ctx, 125, 0, .17, 'triangle', .022, 58);
        sfxNoise(ctx, .015, .13, .012);
      }
    }
    function animateMove(sr, sc, tr, tc) {
      setTimeout(() => {
        const source=document.querySelector(`#game-grid .cell[data-r="${sr}"][data-c="${sc}"]`);
        const target=document.querySelector(`#game-grid .cell[data-r="${tr}"][data-c="${tc}"]`);
        if(source) source.classList.add('move-source'); if(target) target.classList.add('move-target');
        setTimeout(()=>{if(source)source.classList.remove('move-source');if(target)target.classList.remove('move-target');},360);
      }, 0);
    }

    let board = [];
    let currentPlayer = 1;
    let phase = 'action';
    let isAI = false;
    let aiDifficulty = 'normal';
    
    let p1 = { stars: 0, hp: 3, def: 1, destroyCooldown: 0, lastActionWasDice: false };
    let p2 = { stars: 0, hp: 3, def: 1, destroyCooldown: 0, lastActionWasDice: false };

    let selectedUnitIndex = null;
    let selectedUnitCell = null;
    let activeCombatMode = null; // 'move' or 'attack'; these actions are mutually exclusive per turn
    let hasActedThisTurn = false;
    let pendingSummonData = null;

    let uniqueMonsterStates = {};

    // The 11 distinct valid cube nets. Every shape contains (0,0), the gold anchor/ground face.
    const OFFICIAL_CUBE_NETS = [
        { name: '1. 십자 날개형', shape: [{r:-1,c:0}, {r:0,c:0}, {r:0,c:1}, {r:0,c:2}, {r:0,c:3}, {r:1,c:0}] },
        { name: '2. 장계단형', shape: [{r:-2,c:0}, {r:-1,c:0}, {r:0,c:0}, {r:0,c:1}, {r:1,c:1}, {r:2,c:1}] },
        { name: '3. 갈래 계단형', shape: [{r:-1,c:-1}, {r:-1,c:0}, {r:0,c:0}, {r:0,c:1}, {r:0,c:2}, {r:1,c:0}] },
        { name: '4. 꺾임 사슬형', shape: [{r:-1,c:0}, {r:0,c:0}, {r:0,c:1}, {r:1,c:-1}, {r:1,c:0}, {r:2,c:-1}] },
        { name: '5. 엇갈린 계단형', shape: [{r:-1,c:-1}, {r:-1,c:0}, {r:0,c:0}, {r:1,c:0}, {r:1,c:1}, {r:2,c:1}] },
        { name: '6. T자 갈래형', shape: [{r:-1,c:-1}, {r:-1,c:0}, {r:0,c:0}, {r:0,c:1}, {r:1,c:0}, {r:2,c:0}] },
        { name: '7. 지그재그형', shape: [{r:-1,c:-1}, {r:0,c:-1}, {r:0,c:0}, {r:1,c:0}, {r:1,c:1}, {r:2,c:1}] },
        { name: '8. ㄹ자 굴곡형', shape: [{r:-1,c:0}, {r:0,c:0}, {r:0,c:1}, {r:1,c:0}, {r:2,c:-1}, {r:2,c:0}] },
        { name: '9. 장갈고리형', shape: [{r:-1,c:-1}, {r:-1,c:0}, {r:0,c:0}, {r:1,c:0}, {r:2,c:0}, {r:2,c:1}] },
        { name: '10. 비대칭 십자형', shape: [{r:-2,c:-1}, {r:-1,c:-1}, {r:0,c:-2}, {r:0,c:-1}, {r:0,c:0}, {r:1,c:-1}] },
        { name: '11. 굽은 가지형', shape: [{r:-1,c:0}, {r:0,c:0}, {r:0,c:1}, {r:1,c:-1}, {r:1,c:0}, {r:2,c:0}] }
    ];

    const MINI_CUBE_NETS = [
        { name: '간이 직선형 (4칸)', shape: [{r:0,c:0}, {r:1,c:0}, {r:2,c:0}, {r:3,c:0}] },
        { name: '간이 정사각형 (4칸)', shape: [{r:0,c:0}, {r:0,c:1}, {r:1,c:0}, {r:1,c:1}] },
        { name: '간이 T자형 (4칸)', shape: [{r:0,c:0}, {r:0,c:-1}, {r:0,c:1}, {r:1,c:0}] },
        { name: '간이 L자형 (4칸)', shape: [{r:0,c:0}, {r:1,c:0}, {r:2,c:0}, {r:2,c:1}] },
        { name: '간이 S자형 (4칸)', shape: [{r:0,c:0}, {r:0,c:1}, {r:1,c:1}, {r:1,c:2}] }
    ];

    let selectedNetIndex = 0;
    let currentNetRotation = 0;
    let activeNetsList = OFFICIAL_CUBE_NETS;

    const MONSTER_TYPES = [
        { level: 1, name: '녹슨창 해골병', icon: '💀', hp: 2, maxHp: 2, atk: 2, def: 0, move: 1, range: 1, cost: 1 },
        { level: 1, name: '골목길 풋내기 도적', icon: '🏃', hp: 1, maxHp: 1, atk: 3, def: 0, move: 1, range: 1, cost: 1 },
        { level: 1, name: '이슬방울 슬라임', icon: '💧', hp: 3, maxHp: 3, atk: 1, def: 0, move: 1, range: 1, cost: 1 },
        { level: 2, name: '녹슨칼 고블린', icon: '♟️', hp: 3, maxHp: 3, atk: 3, def: 0, move: 2, range: 2, cost: 2 },
        { level: 2, name: '끈적늪 슬라임', icon: '🟢', hp: 4, maxHp: 4, atk: 4, def: 0, move: 1, range: 1, cost: 2 },
        { level: 2, name: '들개 무리궁수', icon: '🐕', hp: 3, maxHp: 3, atk: 2, def: 0, move: 2, range: 3, cost: 2 },
        { level: 3, name: '뼈활 오크궁수', icon: '♞', hp: 4, maxHp: 4, atk: 4, def: 0, move: 3, range: 3, cost: 3 },
        { level: 3, name: '철니 멧돼지전사', icon: '🐗', hp: 7, maxHp: 7, atk: 3, def: 0, move: 3, range: 1, cost: 3 },
        { level: 3, name: '검은등 독거미', icon: '🕷️', hp: 3, maxHp: 3, atk: 4, def: 0, move: 4, range: 3, cost: 3 },
        { level: 3, name: '아쉬란 길잡이', icon: '🏹', hp: 4, maxHp: 4, atk: 3, def: 0, move: 4, range: 3, cost: 3 },
        { level: 4, name: '검은망토 암살자', icon: '🗡️', hp: 5, maxHp: 5, atk: 6, def: 0, move: 3, range: 1, cost: 4 },
        { level: 4, name: '철갑 병사', icon: '🛡️', hp: 8, maxHp: 8, atk: 2, def: 1, move: 2, range: 1, cost: 4 },
        { level: 4, name: '숲바람 정령', icon: '✨', hp: 7, maxHp: 7, atk: 4, def: 0, move: 3, range: 1, cost: 4 },
        { level: 4, name: '그늘송곳니 늑대', icon: '🐺', hp: 4, maxHp: 4, atk: 5, def: 0, move: 4, range: 2, cost: 4 },
        { level: 4, name: '독가시 전사', icon: '🐍', hp: 5, maxHp: 5, atk: 4, def: 0, move: 3, range: 3, cost: 4 },
        { level: 5, name: '드워프 성문 골렘', icon: '♜', hp: 10, maxHp: 10, atk: 3, def: 1, move: 2, range: 1, cost: 5 },
        { level: 5, name: '늪비늘 창전사', icon: '🦎', hp: 9, maxHp: 9, atk: 5, def: 0, move: 3, range: 1, cost: 5 },
        { level: 5, name: '미궁뿔 황소전사', icon: '🐂', hp: 10, maxHp: 10, atk: 4, def: 0, move: 3, range: 1, cost: 5 },
        { level: 5, name: '실반 바람 독수리', icon: '🦅', hp: 7, maxHp: 7, atk: 5, def: 0, move: 4, range: 2, cost: 5 },
        { level: 5, name: '서리등 땅벌레', icon: '🐛', hp: 10, maxHp: 10, atk: 4, def: 0, move: 3, range: 1, cost: 5 },
        { level: 6, name: '아르케니아 전투술사', icon: '🧙', hp: 8, maxHp: 8, atk: 8, def: 1, move: 3, range: 3, cost: 6 },
        { level: 6, name: '깃발엄니 오크족장', icon: '🧌', hp: 11, maxHp: 11, atk: 6, def: 1, move: 3, range: 2, cost: 6 },
        { level: 6, name: '검은서약 기사', icon: '🤺', hp: 14, maxHp: 14, atk: 5, def: 1, move: 2, range: 1, cost: 6 },
        { level: 6, name: '이끼바위 골렘', icon: '🗿', hp: 14, maxHp: 14, atk: 4, def: 1, move: 2, range: 2, cost: 6 },
        { level: 7, name: '쌍도끼 트롤', icon: '🧌', hp: 13, maxHp: 13, atk: 7, def: 1, move: 3, range: 2, cost: 7 },
        { level: 7, name: '아르케니아 잿불술사', icon: '🔥', hp: 9, maxHp: 9, atk: 8, def: 1, move: 3, range: 5, cost: 7 },
        { level: 7, name: '로스반트 철갑기병', icon: '🐎', hp: 14, maxHp: 14, atk: 6, def: 1, move: 3, range: 2, cost: 7 },
        { level: 8, name: '벨마르 서약성기사', icon: '⚜️', hp: 16, maxHp: 16, atk: 7, def: 1, move: 3, range: 2, cost: 8 },
        { level: 8, name: '실반 귀족 궁수', icon: '🎯', hp: 11, maxHp: 11, atk: 10, def: 1, move: 3, range: 4, cost: 8 },
        { level: 9, name: '지옥불 용군주', icon: '🐲', hp: 15, maxHp: 15, atk: 10, def: 1, move: 3, range: 4, cost: 8 }
    ];

    function closeAllModals() {
        document.getElementById('dice-modal').style.display = 'none';
        document.getElementById('rulebook-modal').style.display = 'none';
        document.getElementById('summon-modal').style.display = 'none';
        document.getElementById('net-modal').style.display = 'none';
        document.getElementById('monster-card-modal').style.display = 'none';
        document.getElementById('ai-select-modal').style.display = 'none';
        document.getElementById('roster-modal').style.display = 'none';
    }

    function initRosterTable() {
        const table = document.getElementById('roster-table-content');
        table.innerHTML = `<tr>
            <th>Lv/비용</th>
            <th>이름</th>
            <th>HP/ATK/DEF</th>
            <th>MOV/RNG</th>
            <th>계산 점수</th>
            <th>소환 상태</th>
        </tr>`;

        MONSTER_TYPES.forEach(m => {
            let statusText = '<span style="color:#22c55e;">소환 가능</span>';
            if(m.level >= 4) {
                let state = uniqueMonsterStates[m.name];
                if(state && state.isAlive) {
                    statusText = '<span style="color:#f87171;">필드 생존 중 (소환 불가)</span>';
                } else if(state && state.cooldown > 0) {
                    statusText = `<span style="color:#fbbf24;">쿨타임 남음 (${state.cooldown}턴)</span>`;
                }
            }

            let tr = document.createElement('tr');
            tr.innerHTML = `
                <td><b>Lv.${m.level}</b> (⭐${m.cost})</td>
                <td>${window.dttPiece(m)} ${m.name}</td>
                <td>HP ${m.hp} / ATK ${m.atk} / DEF ${m.def}</td>
                <td>MOV ${m.move} / RNG ${m.range}</td>
                <td>${(m.hp + m.atk + m.def * 1.5 + (m.move - 1) + m.range).toFixed(1)} (${(m.level * 3).toFixed(0)}~${(m.level * 3.5).toFixed(1)})</td>
                <td>${statusText}</td>
            `;
            table.appendChild(tr);
        });

        const select = document.getElementById('summon-monster-select');
        select.innerHTML = '';
        MONSTER_TYPES.forEach((m, idx) => {
            let extraInfo = m.level <= 2 ? ' (즉시소환)' : (m.level === 3 ? ' (간이 전개도)' : ' (유니크)');
            let disabled = '';
            if(m.level >= 4) {
                let state = uniqueMonsterStates[m.name];
                if(state && (state.isAlive || state.cooldown > 0)) {
                    disabled = 'disabled';
                    extraInfo += ' [소환 불가]';
                }
            }
            select.innerHTML += `<option value="${idx}" ${disabled}>Lv.${m.level} ${m.name}${extraInfo} (비용:${m.cost})</option>`;
        });
        updateSummonCostPreview();
    }

    function updateSummonCostPreview() {
        let mIdx = parseInt(document.getElementById('summon-monster-select').value);
        let count = parseInt(document.getElementById('summon-count-select').value);
        let m = MONSTER_TYPES[mIdx];
        
        let totalCost = m.cost * count;
        if(count === 3) totalCost += m.level;

        let cardBox = document.getElementById('summon-monster-card-preview');
        cardBox.innerHTML = `
            <div style="display:flex; align-items:center; gap:10px;">
                <span style="font-size:26px;">${window.dttPiece(m)}</span>
                <div>
                    <b style="color:#38bdf8; font-size:14px;">[Lv.${m.level}] ${m.name}</b><br>
                    <span style="font-size:12px; color:#cbd5e1;">❤️ HP:${m.hp} | ⚔️ ATK:${m.atk} | 🛡️ DEF:${m.def} | 👟 MOV:${m.move} | 🎯 RNG:${m.range}</span>
                </div>
            </div>
        `;
        
        let previewBox = document.getElementById('summon-cost-preview');
        previewBox.innerHTML = `선택: <b>Lv.${m.level} ${m.name}</b> × <b>${count}마리</b> | 총 비용: <b style="color:#fbbf24; font-size:15px;">⭐${totalCost}</b>`;
    }

    function logMessage(msg, type='sys') {
        const box = document.getElementById('game-log');
        let cssClass = type === 1 ? 'log-entry-p1' : (type === 2 ? 'log-entry-p2' : 'log-entry-sys');
        let prefix = type === 1 ? '[P1]' : (type === 2 ? '[P2]' : '[SYS]');
        box.innerHTML += `<div class="${cssClass}">${prefix} ${msg}</div>`;
        
    }

    function openRulebook() { closeAllModals(); document.getElementById('rulebook-modal').style.display = 'flex'; }
    function closeRulebook() { document.getElementById('rulebook-modal').style.display = 'none'; }
    function openAiSelectModal() { closeAllModals(); document.getElementById('ai-select-modal').style.display = 'flex'; }
    function closeAiSelectModal() { document.getElementById('ai-select-modal').style.display = 'none'; }
    function openRosterModal() { closeAllModals(); initRosterTable(); document.getElementById('roster-modal').style.display = 'flex'; }
    function closeRosterModal() { document.getElementById('roster-modal').style.display = 'none'; }

    function startLocalGame() { startGame(false, 'normal'); }
    function startAiGame(diff) { closeAllModals(); startGame(true, diff); }

    function openMonsterCard(unit, unitIndex, cellR, cellC) {
        closeAllModals();
        document.getElementById('card-portrait').innerHTML=window.dttPiece(unit);
        document.getElementById('card-name').innerText = `[Lv.${unit.level}] ${unit.name}`;
        document.getElementById('card-owner').innerText = `소유자: P${unit.owner} | 비용: ⭐${unit.cost}`;
        document.getElementById('card-hp').innerText = `${unit.hp} / ${unit.maxHp}`;
        document.getElementById('card-atk').innerText = unit.atk;
        document.getElementById('card-def').innerText = unit.def;
        document.getElementById('card-mov').innerText = `${unit.remainingMove ?? unit.move}/${unit.move}`;
        document.getElementById('card-rng').innerText = `${unit.range}칸`;
        document.getElementById('card-status').innerText = unit.isSummonTurn ? '소환한 턴 (행동 불가)' : (unit.actionUsedThisTurn ? '이번 턴 행동 완료' : (unit.hasMovedThisTurn ? '이동 완료' : (unit.hasAttackedThisTurn ? '공격 완료' : '행동 대기')));

        selectedUnitIndex = unitIndex;
        selectedUnitCell = { r: cellR, c: cellC };
        const canAct = phase === 'combat' && unit.owner === currentPlayer && (!unit.isSummonTurn || window.v140IsAmbushUnit(unit)) && !unit.actionUsedThisTurn && !(isAI && currentPlayer === 2);
        const moveBtn = document.getElementById('card-move-btn');
        const attackBtn = document.getElementById('card-attack-btn');
        moveBtn.disabled = !canAct;
        attackBtn.disabled = !canAct;
        moveBtn.style.opacity = canAct ? '1' : '0.45';
        attackBtn.style.opacity = canAct ? '1' : '0.45';
        let hint = '전투 페이즈에서 [이동] 또는 [공격] 중 하나만 선택하세요.';
        if (phase !== 'combat') hint = '행동 선택은 전투 페이즈에서 가능합니다.';
        else if (unit.owner !== currentPlayer) hint = '상대 몬스터의 상태를 확인 중입니다.';
        else if (unit.isSummonTurn && !window.v140IsAmbushUnit(unit)) hint = '소환된 턴에는 이동과 공격을 할 수 없습니다.'; else if(unit.isSummonTurn) hint='기습: 소환 턴 이동·몬스터 공격 가능, 본진 공격 불가';
        else if (unit.actionUsedThisTurn) hint = '이번 턴에 이미 행동했습니다. 이동과 공격은 한 턴에 하나만 가능합니다.';
        document.getElementById('card-action-hint').innerText = hint;
        document.getElementById('monster-card-modal').style.display = 'flex';
        renderBoard();
    }

    function chooseCombatAction(mode) {
        if (phase !== 'combat' || !selectedUnitCell) return;
        const cell = board[selectedUnitCell.r][selectedUnitCell.c];
        const unit = cell && cell.units ? cell.units[selectedUnitIndex ?? 0] : null;
        if (!unit || unit.owner !== currentPlayer) { alert('내 몬스터만 행동시킬 수 있습니다.'); return; }
        if (unit.isSummonTurn && !window.v140IsAmbushUnit(unit)) { alert('소환한 턴에는 이동과 공격을 할 수 없습니다. (기습 특수능력 제외)'); return; }
        if (unit.actionUsedThisTurn) { alert('이번 턴에는 이미 행동했습니다. 이동과 공격 중 하나만 가능합니다.'); return; }
        activeCombatMode = mode;
        document.getElementById('monster-card-modal').style.display = 'none';
        document.getElementById('card-action-hint').innerText = mode === 'move'
            ? `이동할 빈 길 칸을 클릭하세요. 최대 ${unit.move}칸이며, 남은 이동력은 사용하지 않아도 됩니다.`
            : `사거리 ${unit.range}칸 안의 적 몬스터 또는 적 본진을 클릭하세요.`;
        logMessage(`${unit.name}: ${mode === 'move' ? '이동' : '공격'} 선택`, currentPlayer);
        renderBoard();
    }

    function cancelCombatSelection() {
        activeCombatMode = null;
        selectedUnitCell = null;
        selectedUnitIndex = null;
        activeCombatMode = null;
        document.getElementById('monster-card-modal').style.display = 'none';
        renderBoard();
    }

    function closeMonsterCard() {
        document.getElementById('monster-card-modal').style.display = 'none';
        renderBoard();
    }
    function onModalBgClick(event) { if(event.target.id === 'monster-card-modal') closeMonsterCard(); }

    function resetUnitsForPlayer(player) {
        for (let r=0; r<10; r++) {
            for (let c=0; c<8; c++) {
                const cell = board[r][c];
                if (!cell.units) continue;
                cell.units.forEach(u => {
                    if (u.owner === player) {
                        u.remainingMove = u.move;
                        u.hasMovedThisTurn = false;
                        u.hasAttackedThisTurn = false;
                        u.actionUsedThisTurn = false;
                        u.isSummonTurn = false;
                    }
                });
            }
        }
    }

    function startGame(vsAI, diff) {
        isAI = vsAI;
        aiDifficulty = diff;
        p1 = { stars: 0, hp: 3, def: 1, destroyCooldown: 0, lastActionWasDice: false };
        p2 = { stars: 0, hp: 3, def: 1, destroyCooldown: 0, lastActionWasDice: false };
        currentPlayer = 1;
        phase = 'action';
        hasActedThisTurn = false;
        uniqueMonsterStates = {};
        
        closeAllModals();
        initBoard();
        renderBoard();
        updateHUD();
        document.getElementById('action-controls').style.display = 'flex';
        document.getElementById('combat-controls').style.display = 'none';
        document.getElementById('rotation-panel').style.display = 'none';
        
        switchScreen('game-screen');
        logMessage(`게임 시작 (P1 차례 | AI: ${vsAI ? diff.toUpperCase() : '없음'})`, 'sys');
    }

    function switchScreen(screenId) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById(screenId).classList.add('active');
    }

    function initBoard() {
        board = [];
        for(let r=0; r<10; r++) {
            let row = [];
            for(let c=0; c<8; c++) {
                let cell = { r: r, c: c, type: 'empty', units: [], unbreakable: false };
                if(r === 0) {
                    if(c === 3 || c === 4) { cell.type = 'base_p2'; cell.unbreakable = true; }
                    else cell.type = 'void';
                } else if(r === 9) {
                    if(c === 3 || c === 4) { cell.type = 'base_p1'; cell.unbreakable = true; }
                    else cell.type = 'void';
                }
                row.push(cell);
            }
            board.push(row);
        }
    }

    function getRotatedShape(shape, rot) {
        let res = JSON.parse(JSON.stringify(shape));
        for(let i=0; i<rot; i++) {
            res = res.map(pt => ({ r: pt.c, c: -pt.r }));
        }
        return res;
    }

    function renderBoard() {
        const grid = document.getElementById('game-grid');
        grid.innerHTML = '';
        
        for(let r=0; r<10; r++) {
            for(let c=0; c<8; c++) {
                let cellData = board[r][c];
                let div = document.createElement('div');
                div.className = 'cell';
                
                if((r + c) % 2 === 0) div.classList.add('light');
                else div.classList.add('dark');

                div.dataset.r = r;
                div.dataset.c = c;

                if(cellData.type === 'void') div.classList.add('void');
                else if(cellData.type === 'base_p2') div.classList.add('base-p2');
                else if(cellData.type === 'base_p1') div.classList.add('base-p1');
                else if(cellData.type === 'path') div.classList.add('path');

                if(selectedUnitCell && selectedUnitCell.r === r && selectedUnitCell.c === c) {
                    div.classList.add('selected-unit');
                }

                if(cellData.units && cellData.units.length > 0) {
                    if(cellData.units.length === 1) {
                        let u = cellData.units[0];
                        div.innerHTML = `<span style="font-size:20px;">${window.dttPiece(u)}</span><span style="font-size:9px; color:${u.owner===1?'#60a5fa':'#f87171'}">${u.hp}/${u.maxHp}</span>`;
                    } else {
                        let iconsHtml = window.dttStack(cellData.units);
                        div.innerHTML = `<span style="font-size:16px;">${iconsHtml}</span><span style="font-size:10px; background:#0284c7; padding:1px 4px; border-radius:4px; color:white;">×${cellData.units.length}</span>`;
                    }
                }

                div.onclick = () => onCellClick(r, c);
                div.onmouseenter = () => {
                    onCellHover(r, c);
                    if(['net_path_only_select', 'place_path_select', 'mininet_summon_select'].includes(phase)) {
                        showCubeNetPreview(r, c);
                    }
                };
                grid.appendChild(div);
            }
        }
    }

    // The gold (0,0) face is the only contact/anchor face. Other faces may touch nothing.
    function showCubeNetPreview(centerR, centerC) {
        const cells = document.querySelectorAll('.cell');
        cells.forEach(el => {
            el.classList.remove('preview-net', 'preview-anchor', 'preview-invalid');
        });
        if (!activeNetsList[selectedNetIndex]) return;
        const shape = getRotatedShape(activeNetsList[selectedNetIndex].shape, currentNetRotation);
        const validityInfo = checkNetValidityDetailed(centerR, centerC, shape);
        shape.forEach(offset => {
            const nr = centerR + offset.r, nc = centerC + offset.c;
            if (nr < 0 || nr >= 10 || nc < 0 || nc >= 8) return;
            const idx = nr * 8 + nc;
            if (board[nr][nc].type === 'void') return;
            if (offset.r === 0 && offset.c === 0) {
                cells[idx].classList.add('preview-anchor');
            } else if (!validityInfo.isValid) {
                cells[idx].classList.add('preview-invalid');
            } else {
                cells[idx].classList.add('preview-net');
            }
        });
    }

    function checkNetValidityDetailed(r, c, shape) {
        let fitsOnGridAndEmpty = true;
        let anchorTouchesOwnField = false;
        const neighbors = [{r:1,c:0}, {r:-1,c:0}, {r:0,c:1}, {r:0,c:-1}];
        for (const offset of shape) {
            const nr = r + offset.r, nc = c + offset.c;
            if (nr < 0 || nr >= 10 || nc < 0 || nc >= 8) {
                fitsOnGridAndEmpty = false;
                continue;
            }
            const target = board[nr][nc];
            if (target.type !== 'empty') fitsOnGridAndEmpty = false;
            if (offset.r === 0 && offset.c === 0) {
                for (const n of neighbors) {
                    const ar = nr + n.r, ac = nc + n.c;
                    if (ar < 0 || ar >= 10 || ac < 0 || ac >= 8) continue;
                    const neighbor = board[ar][ac];
                    const ownBase = (currentPlayer === 1 && neighbor.type === 'base_p1') ||
                                    (currentPlayer === 2 && neighbor.type === 'base_p2');
                    if (neighbor.type === 'path' || ownBase) anchorTouchesOwnField = true;
                }
            }
        }
        return { isValid: fitsOnGridAndEmpty && anchorTouchesOwnField, anchorTouchesOwnField };
    }

    function updateHUD() {
        document.getElementById('p1-stars').innerText = p1.stars;
        document.getElementById('p2-stars').innerText = p2.stars;
        document.getElementById('p1-hp').innerText = '█'.repeat(Math.max(0, p1.hp));
        document.getElementById('p2-hp').innerText = '█'.repeat(Math.max(0, p2.hp));
        document.getElementById('p1-cd').innerText = p1.destroyCooldown;
        document.getElementById('p2-cd').innerText = p2.destroyCooldown;
        
        let pName = currentPlayer === 1 ? '플레이어 1 (P1)' : '플레이어 2 (P2)';
        let banner = document.getElementById('turn-banner');
        let bannerText = document.getElementById('turn-banner-text');
        
        banner.className = `turn-banner ${currentPlayer === 1 ? 'p1' : 'p2'}`;
        let phaseStr = phase === 'action' ? '액션 페이즈' : (phase.includes('select') ? '배치 중' : '전투 페이즈');
        bannerText.innerHTML = `⚔️ <b>${pName}</b> 차례 (${phaseStr})`;
        
        document.getElementById('status-p1').classList.toggle('active-p1', currentPlayer === 1);
        document.getElementById('status-p2').classList.toggle('active-p2', currentPlayer === 2);
    }

    function finishActionAndAutoTransition(summaryLog, isDiceAction = false) {
        hasActedThisTurn = true;
        let p = currentPlayer === 1 ? p1 : p2;
        if(!isDiceAction) p.lastActionWasDice = false;
        logMessage(summaryLog, currentPlayer);
        updateHUD();
        renderBoard();

        setTimeout(() => {
            phase = 'combat';
            hasActedThisTurn = false;
            activeCombatMode = null;
            selectedUnitCell = null;
            selectedUnitIndex = null;
            document.getElementById('rotation-panel').style.display = 'none';
            logMessage('전투 페이즈 전환', 'sys');
            document.getElementById('action-controls').style.display = 'none';
            document.getElementById('combat-controls').style.display = 'flex';
            updateHUD();
            renderBoard();
        }, 600);
    }

    function actionRollDice() {
        if(hasActedThisTurn) { alert('이미 이번 턴 행동을 마쳤습니다.'); return; }
        let p = currentPlayer === 1 ? p1 : p2;
        if(p.lastActionWasDice) {
            alert('⚠️ 별 획득(주사위)은 2번 연속으로 사용할 수 없습니다! 반드시 길 생성, 전개도 배치, 길 파괴, 몬스터 소환 등 다른 행동을 먼저 수행하세요.');
            return;
        }
        if(p.stars >= 8) { alert('별이 이미 가득 차있습니다 (최대 8개)'); return; }

        closeAllModals();
        const modal = document.getElementById('dice-modal');
        const face = document.getElementById('dice-rolling-face');
        const resultText = document.getElementById('dice-result-text');
        modal.style.display = 'flex';

        let faces = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
        let count = 0;
        let rollInterval = setInterval(() => {
            face.innerText = faces[Math.floor(window.dttPresentationRandom() * 6)];
            count++;
            if(count > 6) {
                clearInterval(rollInterval);
                let roll = Math.floor(Math.random() * 6) + 1;
                let gained = calculateDiceStarGain(roll);
                face.innerText = faces[roll - 1];
                resultText.innerText = `주사위 ${roll} -> +${gained}⭐ 획득`;
                
                setTimeout(() => {
                    modal.style.display = 'none';
                    p.stars = Math.min(8, p.stars + gained);
                    p.lastActionWasDice = true;
                    finishActionAndAutoTransition(`[주사위] 눈:${roll} -> +${gained}⭐`, true);
                }, 600);
            }
        }, 50);
    }

    function actionStartSinglePath() {
        if(hasActedThisTurn) return;
        closeAllModals();
        phase = 'single_path_select';
        alert('연결할 빈칸 1개를 클릭하세요.');
    }

    function actionOpenNetSelector(isForPathOnly = false) {
        if(hasActedThisTurn) return;
        closeAllModals();
        activeNetsList = OFFICIAL_CUBE_NETS;
        selectedNetIndex = 0;
        currentNetRotation = 0;
        document.getElementById('net-modal-title').innerText = isForPathOnly ? '📐 전개도 길 놓기 (모양 선택)' : '📐 전개도 선택 및 소환';
        pendingSummonData = isForPathOnly ? { isPathOnly: true } : null;
        openNetSelectorDirect();
    }

    function openSummonModal() {
        if(hasActedThisTurn) return;
        let p = currentPlayer === 1 ? p1 : p2;
        if(p.stars < 1) { alert('소환할 별이 부족합니다.'); return; }
        
        closeAllModals();
        const select = document.getElementById('summon-monster-select');
        select.innerHTML = '';
        MONSTER_TYPES.forEach((m, idx) => {
            let disabled = '';
            let extraInfo = m.level <= 2 ? ' (즉시소환)' : (m.level === 3 ? ' (간이 전개도)' : ' (유니크)');
            if(m.level >= 4) {
                let state = uniqueMonsterStates[m.name];
                if(state && (state.isAlive || state.cooldown > 0)) {
                    disabled = 'disabled';
                    extraInfo += ` [소환 불가(${state.isAlive ? '필드 생존' : state.cooldown + '턴 남음'})]`;
                }
            }
            select.innerHTML += `<option value="${idx}" ${disabled}>Lv.${m.level} ${m.name}${extraInfo} (비용:${m.cost})</option>`;
        });

        document.getElementById('summon-modal').style.display = 'flex';
        updateSummonCostPreview();
    }

    function closeSummonModal() { document.getElementById('summon-modal').style.display = 'none'; }

    function confirmSummonModal() {
        let mIdx = parseInt(document.getElementById('summon-monster-select').value);
        let count = parseInt(document.getElementById('summon-count-select').value);
        let method = document.getElementById('summon-method-select').value;
        let selectedType = MONSTER_TYPES[mIdx];

        if(selectedType.level >= 4) {
            let state = uniqueMonsterStates[selectedType.name];
            if(state && (state.isAlive || state.cooldown > 0)) {
                alert(`⚠️ ${selectedType.name}은(는) 유니크 몬스터로 현재 전장에 존재하거나 쿨타임 중입니다!`);
                return;
            }
        }

        if(method === 'instant' && selectedType.level > 2) {
            alert('⚠️ 즉시소환은 Lv.1~2 위니 몬스터만 가능합니다!');
            return;
        }
        if(method === 'mininet' && selectedType.level !== 3) {
            alert('⚠️ 간이 전개도는 Lv.3 몬스터만 사용 가능합니다!');
            return;
        }
        if(count === 3 && selectedType.level > 3) {
            alert('⚠️ 3마리 겹치기 소환은 Lv.3 이하만 가능합니다!');
            return;
        }

        let totalCost = selectedType.cost * count;
        if(count === 3) totalCost += selectedType.level;
        const earthCost = method === 'mininet' ? 4 : 0;
        if (earthCost > 0 && Number((currentPlayer === 1 ? p1 : p2).earth || 0) < earthCost) {
            alert(`⚠️ 개척력이 부족합니다! (필요: ${earthCost}, 보유: ${Number((currentPlayer === 1 ? p1 : p2).earth || 0)})`);
            return;
        }

        let p = currentPlayer === 1 ? p1 : p2;
        if(p.stars < totalCost) {
            alert(`⚠️ 별이 부족합니다! (필요: ⭐${totalCost}, 보유: ⭐${p.stars})`);
            return;
        }

        let unitsToSpawn = [];
        for(let i=0; i<count; i++) {
            unitsToSpawn.push({ 
                ...selectedType, 
                owner: currentPlayer, 
                remainingMove: selectedType.move, 
                hasMovedThisTurn: false,
                hasAttackedThisTurn: false,
                actionUsedThisTurn: false,
                isSummonTurn: true
            });
        }

        pendingSummonData = { units: unitsToSpawn, method: method, cost: totalCost, earthCost: earthCost };
        closeAllModals();

        if(method === 'instant') {
            phase = 'instant_summon_select';
            alert('기존 길 위에, 본진 기준 직선 거리 2칸 이내의 칸을 클릭하세요.');
        } else if(method === 'mininet') {
            activeNetsList = MINI_CUBE_NETS;
            selectedNetIndex = 0;
            currentNetRotation = 0;
            document.getElementById('net-modal-title').innerText = '📐 간이 전개도 선택 (4칸)';
            openNetSelectorDirect();
        } else {
            activeNetsList = OFFICIAL_CUBE_NETS;
            selectedNetIndex = 0;
            currentNetRotation = 0;
            document.getElementById('net-modal-title').innerText = '📐 정육면체 전개도 선택 (11종)';
            openNetSelectorDirect();
        }
    }

    function openNetSelectorDirect() {
        closeAllModals();
        const container = document.getElementById('net-card-container');
        container.innerHTML = '';

        activeNetsList.forEach((net, idx) => {
            let card = document.createElement('div');
            card.className = 'net-card';
            card.onclick = () => selectNetShape(idx);

            let miniGrid = document.createElement('div');
            miniGrid.className = 'net-preview-mini';
            
            for(let r=-3; r<=3; r++) {
                for(let c=-3; c<=3; c++) {
                    let div = document.createElement('div');
                    div.className = 'mini-cell';
                    const part = net.shape.find(p => p.r === r && p.c === c);
                    if(part) {
                        div.classList.add('active');
                        if(r === 0 && c === 0) div.classList.add('anchor');
                    }
                    miniGrid.appendChild(div);
                }
            }

            card.appendChild(miniGrid);
            card.innerHTML += `<span style="font-size:11px; font-weight:bold; color:#cbd5e1;">${net.name}</span>`;
            container.appendChild(card);
        });

        document.getElementById('net-modal').style.display = 'flex';
    }

    function closeNetSelector() { document.getElementById('net-modal').style.display = 'none'; pendingSummonData = null; phase = 'action'; }
    function closeNetSelectorAndBackToSummon() {
        document.getElementById('net-modal').style.display = 'none';
        if(pendingSummonData && !pendingSummonData.isPathOnly) {
            document.getElementById('summon-modal').style.display = 'flex';
        } else {
            pendingSummonData = null;
            phase = 'action';
        }
    }

    function selectNetShape(index) {
        selectedNetIndex = index;
        closeAllModals();
        if(pendingSummonData && pendingSummonData.isPathOnly) {
            phase = 'net_path_only_select';
        } else {
            phase = pendingSummonData.method === 'mininet' ? 'mininet_summon_select' : 'place_path_select';
        }
        currentNetRotation = 0;
        document.getElementById('rot-angle').innerText = '0°';
        document.getElementById('rotation-panel').style.display = 'flex';
        updateHUD();
        alert('금색 바닥면(앵커)이 내 길 또는 내 본진에 인접하도록 놓으세요. 다른 면의 인접 여부는 상관없습니다.');
    }

    function rotateNet() {
        currentNetRotation = (currentNetRotation + 1) % 4;
        document.getElementById('rot-angle').innerText = (currentNetRotation * 90) + '°';
    }

    function backToSummonModal() {
        document.getElementById('rotation-panel').style.display = 'none';
        document.getElementById('summon-modal').style.display = 'flex';
        phase = 'action';
    }

    function cancelNetPlacement() {
        phase = 'action';
        pendingSummonData = null;
        document.getElementById('rotation-panel').style.display = 'none';
        renderBoard();
    }

    function actionStartDestroyPath() {
        if(hasActedThisTurn) return;
        closeAllModals();
        let p = currentPlayer === 1 ? p1 : p2;
        if(p.destroyCooldown > 0) {
            alert(`쿨타임 중입니다 (${p.destroyCooldown}턴 남음)`);
            return;
        }
        phase = 'destroy_path';
        alert('파괴할 길을 클릭하세요.');
    }

    function skipActionPhase() {
        if(confirm('자원 행동을 포기하고 패배 처리하시겠습니까?')) {
            let loser = currentPlayer;
            let winner = loser === 1 ? 2 : 1;
            alert(`P${loser} 포기 -> P${winner} 승리!`);
            switchScreen('main-menu');
        }
    }

    function endCombatPhase() {
        for(let mName in uniqueMonsterStates) {
            let state = uniqueMonsterStates[mName];
            if(!state.isAlive && state.cooldown > 0) {
                state.cooldown--;
            }
        }

        if(currentPlayer === 1) {
            if(p1.destroyCooldown > 0) p1.destroyCooldown--;
            currentPlayer = 2;
            phase = 'action';
            hasActedThisTurn = false;
            resetUnitsForPlayer(2);
            activeCombatMode = null; selectedUnitCell = null; selectedUnitIndex = null;
            logMessage(`--- P2 차례 ---`, 'sys');
            document.getElementById('action-controls').style.display = 'flex';
            document.getElementById('combat-controls').style.display = 'none';
            updateHUD();
            closeMonsterCard();
            
            if(isAI) setTimeout(runAITurn, 600);
        } else {
            if(p2.destroyCooldown > 0) p2.destroyCooldown--;
            currentPlayer = 1;
            phase = 'action';
            hasActedThisTurn = false;
            resetUnitsForPlayer(1);
            activeCombatMode = null; selectedUnitCell = null; selectedUnitIndex = null;
            logMessage(`--- P1 차례 ---`, 'sys');
            document.getElementById('action-controls').style.display = 'flex';
            document.getElementById('combat-controls').style.display = 'none';
            updateHUD();
            closeMonsterCard();
        }
    }

    function getStraightDistanceFromBase(targetR, targetC, player) {
        let baseR = player === 1 ? 9 : 0;
        let baseCs = [3, 4];
        let minDist = 999;
        baseCs.forEach(bc => {
            let dist = Math.abs(targetR - baseR) + Math.abs(targetC - bc);
            if(dist < minDist) minDist = dist;
        });
        return minDist;
    }

    // Path-based movement distance. Occupied path squares block movement; the mover's own cell is the BFS start.
    function getPathDistance(startR, startC, targetR, targetC) {
        if (startR === targetR && startC === targetC) return 0;
        if (targetR < 0 || targetR >= 10 || targetC < 0 || targetC >= 8) return Infinity;
        const target = board[targetR][targetC];
        if (target.type !== 'path' || (target.units && target.units.length > 0)) return Infinity;
        const queue = [{r:startR,c:startC,d:0}];
        const seen = new Set([`${startR},${startC}`]);
        const neighbors = [{r:1,c:0},{r:-1,c:0},{r:0,c:1},{r:0,c:-1}];
        for (let i=0; i<queue.length; i++) {
            const cur = queue[i];
            for (const n of neighbors) {
                const nr=cur.r+n.r, nc=cur.c+n.c;
                if (nr<0 || nr>=10 || nc<0 || nc>=8) continue;
                const key=`${nr},${nc}`;
                if (seen.has(key)) continue;
                const next=board[nr][nc];
                if (next.type !== 'path') continue;
                if (next.units && next.units.length>0) continue;
                const nd=cur.d+1;
                if (nr===targetR && nc===targetC) return nd;
                seen.add(key); queue.push({r:nr,c:nc,d:nd});
            }
        }
        return Infinity;
    }

    function onCellClick(r, c) {
        const cell = board[r][c];
        if (cell.type === 'void') return;

        if (phase === 'single_path_select') {
            if (cell.type !== 'empty') return;
            let connected = false;
            const ns = [{r:1,c:0},{r:-1,c:0},{r:0,c:1},{r:0,c:-1}];
            for (const n of ns) {
                const rr=r+n.r, cc=c+n.c;
                if (rr>=0 && rr<10 && cc>=0 && cc<8 &&
                    (board[rr][cc].type === 'path' || board[rr][cc].type.includes('base'))) connected = true;
            }
            if (!connected) { alert('기존 길/기지에 연결되어야 합니다.'); return; }
            cell.type='path'; finishActionAndAutoTransition(`[길생성] (행:${r}, 열:${c})`); return;
        }
        if (phase === 'net_path_only_select' || phase === 'place_path_select' || phase === 'mininet_summon_select') {
            const nets = phase === 'mininet_summon_select' ? MINI_CUBE_NETS : OFFICIAL_CUBE_NETS;
            const shape = getRotatedShape(nets[selectedNetIndex].shape, currentNetRotation);
            const validity = checkNetValidityDetailed(r,c,shape);
            if (!validity.isValid) { alert('배치 불가: 금색 바닥면(앵커)만 자신의 길 또는 본진에 인접해야 하며, 전개도 칸은 모두 비어 있어야 합니다.'); return; }
            if (phase === 'place_path_select' && pendingSummonData && board[r][c].units.length + pendingSummonData.units.length > 3) {
                alert('소환 위치 유닛 초과'); return;
            }
            shape.forEach(o => { board[r+o.r][c+o.c].type='path'; });
            let logText = '[전개도 길 놓기] 성공';
            if (phase === 'place_path_select' && pendingSummonData) {
                const p = currentPlayer === 1 ? p1 : p2;
                p.stars -= pendingSummonData.cost;
                pendingSummonData.units.forEach(u => {
                    board[r][c].units.push(u);
                    if (u.level >= 4) uniqueMonsterStates[u.name] = {isAlive:true,cooldown:0};
                });
                logText = `[전개도 소환] ${pendingSummonData.units[0].name} × ${pendingSummonData.units.length} (⭐${pendingSummonData.cost})`;
            } else if (phase === 'mininet_summon_select') {
                const p = currentPlayer === 1 ? p1 : p2;
                if (pendingSummonData) {
                    p.stars -= pendingSummonData.cost;
                    p.earth = Math.max(0, Number(p.earth || 0) - Number(pendingSummonData.earthCost || 4));
                    pendingSummonData.units.forEach(u => {
                        board[r][c].units.push(u);
                        if (u.level >= 4) uniqueMonsterStates[u.name] = {isAlive:true,cooldown:0};
                    });
                }
                
                logText = `[간이 전개도 소환] ${pendingSummonData ? pendingSummonData.units[0].name : ''}`;
            }
            pendingSummonData = null;
            document.getElementById('rotation-panel').style.display='none';
            finishActionAndAutoTransition(logText); return;
        }
        if (phase === 'instant_summon_select') {
            if (cell.type !== 'path') { alert('기존 길 위에만 즉시 소환할 수 있습니다.'); return; }
            const dist = getStraightDistanceFromBase(r,c,currentPlayer);
            if (dist > 2) { alert(`본진 기준 직선 거리 2칸 이내만 가능합니다 (현재: ${dist}칸)`); return; }
            if (!pendingSummonData || cell.units.length + pendingSummonData.units.length > 3) { alert('한 칸 최대 3마리 제한'); return; }
            if (cell.units.length > 0 && cell.units[0].owner !== currentPlayer) { alert('적 유닛 칸 소환 불가'); return; }
            const p = currentPlayer === 1 ? p1 : p2;
            p.stars -= pendingSummonData.cost;
            pendingSummonData.units.forEach(u => {
                cell.units.push(u);
                if (u.level >= 4) uniqueMonsterStates[u.name] = {isAlive:true,cooldown:0};
            });
            const logMsg = `[즉시소환] ${pendingSummonData.units[0].name} × ${pendingSummonData.units.length}마리 (⭐${pendingSummonData.cost} 소모)`;
            pendingSummonData = null;
            finishActionAndAutoTransition(logMsg); return;
        }
        if (phase === 'destroy_path') {
            if (cell.type !== 'path' || cell.unbreakable || (cell.units && cell.units.length > 0)) return;
            cell.type='empty';
            const p = currentPlayer === 1 ? p1 : p2; p.destroyCooldown=2;
            finishActionAndAutoTransition(`[길파괴] (행:${r}, 열:${c})`); return;
        }
        if (phase === 'combat') {
            // When a mode is selected, resolve that mode first, before opening the clicked target's card.
            if (activeCombatMode && selectedUnitCell) {
                const sr=selectedUnitCell.r, sc=selectedUnitCell.c;
                const sourceCell=board[sr][sc];
                const unit=sourceCell.units ? sourceCell.units[selectedUnitIndex ?? 0] : null;
                if (!unit || unit.owner !== currentPlayer) { cancelCombatSelection(); return; }
                if (unit.isSummonTurn && !window.v140IsAmbushUnit(unit)) { alert('소환한 턴에는 이동과 공격을 할 수 없습니다. (기습 특수능력 제외)'); cancelCombatSelection(); return; }
                if (unit.actionUsedThisTurn) { alert('이번 턴에는 이미 행동했습니다.'); cancelCombatSelection(); return; }
                const dist = activeCombatMode === 'move'
                    ? getPathDistance(sr,sc,r,c)
                    : Math.abs(r-sr)+Math.abs(c-sc);
                if (activeCombatMode === 'move') {
                    if (dist === 0 || !Number.isFinite(dist) || cell.type !== 'path' || (cell.units && cell.units.length > 0)) {
                        alert('이동은 연결된 빈 길을 따라 이동해야 합니다.'); return;
                    }
                    if (dist > unit.move) { alert(`이동력 초과: 최대 ${unit.move}칸입니다.`); return; }
                    sourceCell.units.splice(selectedUnitIndex ?? 0,1);
                    cell.units.push(unit);
                    unit.remainingMove=Math.max(0,unit.move-dist);
                    unit.hasMovedThisTurn=true; unit.actionUsedThisTurn=true;
                    logMessage(`이동: ${unit.name} → (${r},${c}) [사용:${dist}/${unit.move}]`,currentPlayer);
                    activeCombatMode=null; selectedUnitCell=null; selectedUnitIndex=null;
                    closeMonsterCard(); renderBoard(); return;
                }
                if (activeCombatMode === 'attack') {
                    const enemyBase=(currentPlayer===1 && cell.type==='base_p2') || (currentPlayer===2 && cell.type==='base_p1');
                    if(enemyBase&&unit.isSummonTurn&&window.v140IsAmbushUnit(unit)){alert('기습 유닛은 소환 턴에 몬스터를 공격할 수 있지만 본진 공격은 할 수 없습니다.');return;}
                    const hasEnemy=cell.units && cell.units.length > 0 && cell.units[0].owner !== currentPlayer;
                    if (!enemyBase && !hasEnemy) { alert('공격 대상인 적 몬스터 또는 적 본진을 선택하세요.'); return; }
                    if (dist > unit.range) { alert(`사거리 초과: 최대 ${unit.range}칸입니다.`); return; }
                    unit.hasAttackedThisTurn=true; unit.actionUsedThisTurn=true;
                    if (enemyBase) {
                        const enemyPlayer=currentPlayer===1 ? p2 : p1;
                        enemyPlayer.hp -= 1;
                        logMessage(`🚨 기지 타격! (적 기지 HP:${enemyPlayer.hp}/3)`,currentPlayer);
                    } else {
                        const defender=cell.units[0];
                        const damage=unit.atk-defender.def;
                        if (damage > 0) defender.hp -= damage;
                        logMessage(`⚔️ 공격: ${defender.name}${damage>0 ? ` (-${damage} HP)` : ' (피해 없음)'}`,currentPlayer);
                        if (defender.hp <= 0) {
                            logMessage(`💀 ${defender.name} 파괴!`,currentPlayer);
                            if (defender.level >= 4) uniqueMonsterStates[defender.name]={isAlive:false,cooldown:2};
                            cell.units.shift();
                        }
                    }
                    activeCombatMode=null; selectedUnitCell=null; selectedUnitIndex=null;
                    closeMonsterCard(); renderBoard(); updateHUD(); checkWinConditions(); return;
                }
            }
            if (cell.units && cell.units.length > 0) {
                const idx=cell.units.findIndex(u => u.owner===currentPlayer);
                if (idx >= 0) openMonsterCard(cell.units[idx],idx,r,c);
                else openMonsterCard(cell.units[0],0,r,c);
            } else {
                closeMonsterCard();
                selectedUnitCell=null; selectedUnitIndex=null; activeCombatMode=null;
            }
            return;
        }
        if (phase === 'action' && cell.units && cell.units.length > 0) {
            openMonsterCard(cell.units[0],0,r,c);
        }
    }

    function onCellHover(r, c) {
        let cell = board[r][c];
        let panel = document.getElementById('info-panel');
        if(cell.units && cell.units.length > 0) {
            let names = cell.units.map(u => `[Lv.${u.level}] ${u.name}(P${u.owner}, HP:${u.hp}/${u.maxHp})`).join(', ');
            panel.innerHTML = `<span><b>유닛 스택(${cell.units.length}기):</b> ${names}</span>`;
        } else {
            panel.innerHTML = `<span>위치: (${r}, ${c}) | ${cell.type}</span>`;
        }
    }

    function checkWinConditions() {
        if (window.dttWatch?.active()) return;
        if(p1.hp <= 0) { alert('🔴 P2 승리!'); switchScreen('main-menu'); }
        else if(p2.hp <= 0) { alert('🔵 P1 승리!'); switchScreen('main-menu'); }
    }

    function giveUpGame() {
        if(confirm('게임을 포기하시겠습니까?')) {
            let loser = currentPlayer;
            let winner = loser === 1 ? 2 : 1;
            alert(`P${loser} 포기 -> P${winner} 승리!`);
            switchScreen('main-menu');
        }
    }

    function runAITurn() {
        logMessage('AI 행동 중...', 2);
        setTimeout(() => {
            const ai = p2;
            let actionDone = false;

            // The AI follows the same resource-action and consecutive-dice limits.
            if (!ai.lastActionWasDice && ai.stars < 6 && ai.stars < 8) {
                const roll = Math.floor(Math.random() * 6) + 1;
                const gained = calculateDiceStarGain(roll);
                ai.stars = Math.min(8, ai.stars + gained);
                ai.lastActionWasDice = true;
                finishActionAndAutoTransition(`[AI 주사위] 눈:${roll} -> +${gained}⭐`, true);
                actionDone = true;
            }

            if (!actionDone && ai.stars >= 1) {
                const candidates = MONSTER_TYPES
                    .filter(m => m.level <= 2 && m.cost <= ai.stars)
                    .sort((a, b) => b.level - a.level || b.cost - a.cost);
                const legalCells = [];
                for (let r = 0; r < 10; r++) for (let c = 0; c < 8; c++) {
                    const cell = board[r][c];
                    const dist = getStraightDistanceFromBase(r, c, 2);
                    if (cell.type === 'path' && dist <= 2 && cell.units.length < 3 &&
                        (cell.units.length === 0 || cell.units.every(u => u.owner === 2))) legalCells.push({r,c});
                }
                if (candidates.length && legalCells.length) {
                    const monster = candidates[0];
                    const spot = legalCells[Math.floor(Math.random() * legalCells.length)];
                    ai.stars -= monster.cost;
                    ai.lastActionWasDice = false;
                    board[spot.r][spot.c].units.push({ ...monster, owner: 2, remainingMove: monster.move,
                        hasMovedThisTurn: false, hasAttackedThisTurn: false, actionUsedThisTurn: false, isSummonTurn: true });
                    finishActionAndAutoTransition(`[AI 즉시소환] Lv.${monster.level} ${monster.name} (⭐${monster.cost})`);
                    actionDone = true;
                }
            }

            // Create a path adjacent to the AI's own path/base. Waiting does not clear the dice restriction.
            if (!actionDone) {
                const possible = [];
                const neighbors = [{r:1,c:0}, {r:-1,c:0}, {r:0,c:1}, {r:0,c:-1}];
                for (let r = 0; r < 10; r++) for (let c = 0; c < 8; c++) {
                    if (board[r][c].type !== 'empty') continue;
                    const connected = neighbors.some(n => {
                        const rr = r + n.r, cc = c + n.c;
                        return rr >= 0 && rr < 10 && cc >= 0 && cc < 8 &&
                            (board[rr][cc].type === 'path' || board[rr][cc].type === 'base_p2');
                    });
                    if (connected) possible.push({r,c});
                }
                if (possible.length) {
                    const spot = possible[Math.floor(Math.random() * possible.length)];
                    board[spot.r][spot.c].type = 'path';
                    ai.lastActionWasDice = false;
                    finishActionAndAutoTransition(`[AI 길 생성] (${spot.r},${spot.c})`);
                } else finishActionAndAutoTransition('[AI 대기] 가능한 행동 없음');
            }

            setTimeout(() => {
                runAICombatPhase();
                endCombatPhase();
            }, 1000);
        }, 800);
    }

    function runAICombatPhase() {
        if (!isAI || currentPlayer !== 2 || phase !== 'combat') return;
        const inBounds = (r,c) => r >= 0 && r < 10 && c >= 0 && c < 8;
        for (let r=0; r<10; r++) {
            for (let c=0; c<8; c++) {
                const cell = board[r][c];
                if (!cell.units || !cell.units.length) continue;
                const unit = cell.units.find(u => u.owner === 2 && !u.isSummonTurn && !u.actionUsedThisTurn);
                if (!unit) continue;
                let acted = false;
                // Attack a reachable enemy unit first, then the enemy base.
                for (let tr=0; tr<10 && !acted; tr++) for (let tc=0; tc<8 && !acted; tc++) {
                    const target = board[tr][tc];
                    const dist = Math.abs(tr-r) + Math.abs(tc-c);
                    if (dist > unit.range) continue;
                    const isEnemyBase = target.type === 'base_p1';
                    if (isEnemyBase) {
                        p1.hp -= 1;
                        unit.hasAttackedThisTurn = true; unit.actionUsedThisTurn = true;
                        logMessage(`🤖 AI가 플레이어 본진을 공격! (P1 HP:${p1.hp}/3)`, 2);
                        acted = true; checkWinConditions();
                    } else if (target.units && target.units.length && target.units[0].owner === 1) {
                        const defender = target.units[0];
                        const damage = unit.atk - defender.def;
                        unit.hasAttackedThisTurn = true; unit.actionUsedThisTurn = true;
                        if (damage > 0) defender.hp -= damage;
                        logMessage(`🤖 AI 공격: ${defender.name}${damage > 0 ? ` (-${damage} HP)` : ' (피해 없음)'}`, 2);
                        if (defender.hp <= 0) {
                            if (defender.level >= 4) uniqueMonsterStates[defender.name] = { isAlive: false, cooldown: 2 };
                            target.units.shift();
                        }
                        acted = true; checkWinConditions();
                    }
                }
                if (acted) { renderBoard(); updateHUD(); if (p1.hp <= 0) return; continue; }

                // If no attack is possible, move forward once using at most the unit's movement.
                const candidates = [];
                for (let tr=0; tr<10; tr++) for (let tc=0; tc<8; tc++) {
                    const target = board[tr][tc];
                    const dist = getPathDistance(r,c,tr,tc);
                    if (dist === 0 || !Number.isFinite(dist) || dist > unit.move || target.type !== 'path' || target.units.length) continue;
                    const score = Math.abs(tr-9) + Math.min(Math.abs(tc-3), Math.abs(tc-4));
                    const oldScore = Math.abs(r-9) + Math.min(Math.abs(c-3), Math.abs(c-4));
                    if (score < oldScore) candidates.push({r:tr,c:tc,dist,score});
                }
                if (candidates.length) {
                    candidates.sort((a,b) => a.score-b.score || a.dist-b.dist);
                    const to = candidates[0];
                    cell.units.splice(cell.units.indexOf(unit),1);
                    board[to.r][to.c].units.push(unit);
                    unit.remainingMove = Math.max(0, unit.move-to.dist);
                    unit.hasMovedThisTurn = true; unit.actionUsedThisTurn = true;
                    logMessage(`🤖 AI 이동: ${unit.name} → (${to.r},${to.c})`, 2);
                    renderBoard();
                }
            }
        }
        updateHUD();
    }


    // ===== v1.7.0 mechanics and UI overrides =====
    let lastCreatedCells = [];
    let netPickerStage = 'shape';
    let pendingShapeIndex = 0;
    let selectedAnchorFace = 0;
    let destroySelection = [];
    let hoveredCell = null;
    let autoEndScheduled = false;

    const PLAYER_TERRITORY = { 1: [5, 8], 2: [1, 4] };
    const NEIGHBORS4 = [{r:1,c:0},{r:-1,c:0},{r:0,c:1},{r:0,c:-1}];

    function territoryContains(r, player) {
        const range = PLAYER_TERRITORY[player];
        return !!range && r >= range[0] && r <= range[1];
    }
    function ownBaseType(player) { return player === 1 ? 'base_p1' : 'base_p2'; }
    function getActivePlayerObject(player=currentPlayer) { return player === 1 ? p1 : p2; }
    function getUnitAttackLimit(unit) { return Math.max(0, Number(unit.attacks ?? 1)); }
    function getUnitRemainingAttacks(unit) { return Math.max(0, Number(unit.remainingAttacks ?? getUnitAttackLimit(unit))); }
    function getBudgetMultiplier(level) {
        if (level === 1) return 5;
        if (level === 2) return 4.5;
        if (level === 3) return 4.3;
        return 3.4;
    }
    function getMonsterBudgetScore(monster) {
        const defenseBudget = monster.level >= 6 ? Math.max(0, monster.def - 1) * 2 : monster.def * 2;
        return monster.hp + monster.atk + defenseBudget + (monster.move - 1) + monster.range;
    }
    function getMonsterBudgetText(monster) {
        const score = getMonsterBudgetScore(monster);
        const target = monster.level * getBudgetMultiplier(monster.level);
        return `${score.toFixed(1)} / 목표 ${target.toFixed(1)} (×${getBudgetMultiplier(monster.level)})`;
    }

    function initBoard() {
        board = [];
        lastCreatedCells = [];
        for (let r=0; r<10; r++) {
            const row = [];
            for (let c=0; c<8; c++) {
                const cell = { r, c, type:'empty', units:[], unbreakable:false, fortified:false, createdBy:null, lastCreated:false };
                if (r === 0) {
                    if (c === 3 || c === 4) { cell.type='base_p2'; cell.unbreakable=true; }
                    else cell.type='void';
                } else if (r === 9) {
                    if (c === 3 || c === 4) { cell.type='base_p1'; cell.unbreakable=true; }
                    else cell.type='void';
                }
                row.push(cell);
            }
            board.push(row);
        }
    }

    function markNewPathCells(coords, player=currentPlayer) {
        for (const p of lastCreatedCells) {
            if (board[p.r] && board[p.r][p.c]) board[p.r][p.c].lastCreated = false;
        }
        lastCreatedCells = [];
        coords.forEach(({r,c}) => {
            const cell = board[r]?.[c];
            if (!cell) return;
            cell.type = 'path';
            cell.createdBy = player;
            cell.lastCreated = true;
            cell.fortified = !!cell.fortified;
            lastCreatedCells.push({r,c});
        });
    }

    function getStackIdentity(unit) { return `${unit.name}::${unit.level}`; }
    function canStackUnitsIntoCell(cell, newUnits, player=currentPlayer) {
        if (!newUnits || !newUnits.length || newUnits.some(u => u.owner !== player)) return false;
        if (!cell.units || cell.units.length === 0) return true;
        if (cell.units.length + newUnits.length > 3) return false;
        if (cell.units.some(u => u.owner !== player)) return false;
        const key = getStackIdentity(newUnits[0]);
        return newUnits.every(u => getStackIdentity(u) === key) && cell.units.every(u => getStackIdentity(u) === key);
    }

    function openRulebook() {
        closeAllModals();
        const content = document.getElementById('rulebook-content');
        if (content) content.innerHTML = `
          <h3 style="color:#38bdf8; font-size:15px;">1. 필드와 땅 생성</h3>
          - P1의 자기 필드는 행 5~8, P2의 자기 필드는 행 1~4입니다. 1칸 길 만들기는 자기 필드 안의 빈칸 중 자기 길/본진과 연결되는 칸에만 놓을 수 있습니다.<br>
          - 정육면체 전개도는 서로 다른 유효 모양 11종 중 하나를 고르고, 그 다음 시작 면(바닥면)을 고릅니다. 금색 시작 면만 연결 판정에 사용하며 나머지 면의 인접 여부는 상관없습니다.<br>
          - 전개도 길 놓기(땅만)는 자기 길 또는 상대 길과 연결되면 상대 필드까지 확장할 수 있습니다. 몬스터를 포함한 전개도 소환은 시작 면과 여섯 칸 전체가 자기 필드 안에 있어야 합니다. 전개도는 기존 길/기지/몬스터/다른 땅과 겹칠 수 없습니다.<br>
          - 가장 최근에 놓은 땅은 노란 테두리로 표시됩니다.<br><br>
          <h3 style="color:#38bdf8; font-size:15px;">2. 소환과 스웜</h3>
          - 같은 이름·같은 레벨·같은 소유자의 몬스터만 한 칸에 겹칠 수 있고 최대 3마리입니다. 다른 몬스터를 같은 칸에 합칠 수 없습니다.<br>
          - 스웜은 한 덩어리로 이동하며 나눠서 이동할 수 없습니다. 적의 공격은 기본적으로 스웜 중 한 마리에게만 적용됩니다. 스플래시 피해는 해당 특수효과가 구현된 경우에만 적용합니다.<br>
          - 새로 소환한 몬스터는 그 턴에 이동하거나 공격할 수 없습니다.<br><br>
          <h3 style="color:#38bdf8; font-size:15px;">3. 전투 행동</h3>
          - 몬스터는 이동력을 여러 번 나눠 쓸 수 있습니다. 최대 이동력을 넘을 수 없고, 몬스터가 서 있는 칸은 통과할 수 없습니다. 이동 후 공격할 수 있지만, 공격 후에는 이동할 수 없습니다.<br>
          - 기본 공격 횟수는 몬스터당 1회입니다. 공격 횟수가 2회인 특수효과 등을 나중에 추가하면 남은 공격/최대 공격 횟수가 표시됩니다.<br>
          - 공격력−방어력이 양수면 그 차이만큼 피해를 줍니다. 0 이하라면 럭키스트라이크 주사위를 굴립니다. 6이 나오면 방어력을 무시하고 피해 1을 주며, 성공/실패 여부가 전투 로그에 기록됩니다.<br>
          - 스웜이 본진을 공격할 때는 스웜 한 칸에서 턴당 본진 공격 1회만 가능합니다. 필드의 적 몬스터 공격은 각 개체의 공격 횟수를 따릅니다.<br><br>
          <h3 style="color:#38bdf8; font-size:15px;">4. 길 파괴</h3>
          - 한 행동에서 길 1~2칸을 파괴할 수 있습니다. 2칸을 파괴하려면 서로 상하좌우로 인접해야 합니다. 쿨타임 중에는 길 파괴 행동 자체를 선택할 수 없습니다.<br>
          - 몬스터가 올라가 있는 길, 본진 및 강화된 길은 파괴할 수 없습니다. 쿨타임은 각 플레이어의 턴 진입 기준으로 계산됩니다.<br><br>
          <h3 style="color:#38bdf8; font-size:15px;">5. 몬스터 스탯 예산</h3>
          - 계산식: HP + 공격력 + (방어력×2) + (이동력−1) + 사거리. 이동력은 반드시 1 이상입니다.<br>
          - 기준 배율: Lv.1 ×5, Lv.2 ×4.5, Lv.3 ×4.3, Lv.4 이상 ×3.4. 방어력은 저레벨 일반 몬스터에 거의 배정하지 않으며, 방어 특화형만 Lv.4~5에서 1을 사용합니다. Lv.6 이상은 기본 방어력 1을 예산 점수에서 제외합니다.<br>
          - 방어력 상한은 Lv.6에서 3, Lv.7 이상에서 4입니다. 방어력 2~3은 방어 특화·특수 콘셉트에만 제한적으로 사용하며, 방어력 4는 매우 단단한 유닛에만 허용합니다. 이는 허용 상한이지 해당 레벨의 일반 기본값이 아닙니다.<br><br>
          <h3 style="color:#38bdf8; font-size:15px;">6. 자동 전투 종료</h3>
          - 한 플레이어에게 가능한 이동과 공격이 모두 없으면 로그에 자동 종료를 기록하고 상대 차례로 넘어갑니다. 행동 가능한 몬스터가 남아 있으면 자동으로 턴을 끝내지 않습니다.`;
        document.getElementById('rulebook-modal').style.display='flex';
    }

    function initRosterTable() {
        const table = document.getElementById('roster-table-content');
        table.innerHTML = `<tr><th>Lv/비용</th><th>이름</th><th>HP/ATK/DEF</th><th>MOV/RNG</th><th>계산 점수</th><th>소환 상태</th></tr>`;
        MONSTER_TYPES.forEach(m => {
            let statusText = '<span style="color:#22c55e;">소환 가능</span>';
            if (m.level >= 4) {
                const state = uniqueMonsterStates[m.name];
                if (state?.isAlive) statusText = '<span style="color:#f87171;">필드 생존 중</span>';
                else if (state?.cooldown > 0) statusText = `<span style="color:#fbbf24;">쿨타임 남음 (${state.cooldown}턴)</span>`;
            }
            const tr = document.createElement('tr');
            tr.innerHTML = `<td><b>Lv.${m.level}</b> (⭐${m.cost})</td><td>${window.dttPiece(m)} ${m.name}</td><td>HP ${m.hp} / ATK ${m.atk} / DEF ${m.def}</td><td>MOV ${m.move} / RNG ${m.range}</td><td>${getMonsterBudgetText(m)}</td><td>${statusText}</td>`;
            table.appendChild(tr);
        });
        const select = document.getElementById('summon-monster-select');
        if (select) {
            select.innerHTML = '';
            MONSTER_TYPES.forEach((m, idx) => {
                const state = uniqueMonsterStates[m.name];
                const unavailable = m.level >= 4 && state && (state.isAlive || state.cooldown > 0);
                const extra = m.level <= 2 ? '즉시소환' : (m.level === 3 ? '간이 전개도 가능' : '유니크');
                select.innerHTML += `<option value="${idx}" ${unavailable ? 'disabled' : ''}>Lv.${m.level} ${m.name} (${extra}, 비용:${m.cost})</option>`;
            });
        }
        updateSummonCostPreview();
    }

    function updateSummonCostPreview() {
        const select = document.getElementById('summon-monster-select');
        if (!select || !select.options.length) return;
        const m = MONSTER_TYPES[parseInt(select.value)];
        if (!m) return;
        const countSelect = document.getElementById('summon-count-select');
        const count = parseInt(countSelect.value);
        const totalCost = m.cost * count + (count === 3 ? m.level : 0);
        document.getElementById('summon-monster-card-preview').innerHTML = `<div style="display:flex;align-items:center;gap:10px;"><span style="font-size:26px">${window.dttPiece(m)}</span><div><b style="color:#38bdf8">[Lv.${m.level}] ${m.name}</b><br><span style="font-size:12px;color:#cbd5e1">❤️ HP:${m.hp} | ⚔️ ATK:${m.atk} | 🛡️ DEF:${m.def} | 👟 MOV:${m.move} | 🎯 RNG:${m.range}</span><br><span style="font-size:11px;color:#fbbf24">스탯 예산: ${getMonsterBudgetText(m)}</span></div></div>`;
        document.getElementById('summon-cost-preview').innerHTML = `선택: <b>Lv.${m.level} ${m.name}</b> × <b>${count}마리</b> | 총 비용: <b style="color:#fbbf24;font-size:15px">⭐${totalCost}</b>`;
    }

    function updateActionButtons() {
        const p = getActivePlayerObject();
        const disabledAll = hasActedThisTurn || phase !== 'action' || (isAI && currentPlayer === 2);
        const setDisabled = (id, value, title='') => {
            const el = document.getElementById(id); if (!el) return;
            el.disabled = !!value; if (title) el.title = title;
        };
        setDisabled('btn-roll', disabledAll || p.lastActionWasDice || p.stars >= 8,
            p.lastActionWasDice ? '직전 별 생산 후 다른 행동을 해야 합니다.' : (p.stars >= 8 ? '별이 최대치입니다.' : ''));
        setDisabled('btn-single-path', disabledAll);
        setDisabled('btn-net-path', disabledAll);
        setDisabled('btn-destroy', disabledAll || p.destroyCooldown > 0,
            p.destroyCooldown > 0 ? `내 턴 기준 쿨타임 ${p.destroyCooldown}턴 남음` : '');
        setDisabled('btn-summon', disabledAll || p.stars < 1, p.stars < 1 ? '소환할 별이 부족합니다.' : '');
    }

    function updateHUD() {
        document.getElementById('p1-stars').innerText = p1.stars;
        document.getElementById('p2-stars').innerText = p2.stars;
        document.getElementById('p1-hp').innerText = `${Math.max(0,p1.hp)}/3`;
        document.getElementById('p2-hp').innerText = `${Math.max(0,p2.hp)}/3`;
        document.getElementById('p1-cd').innerText = p1.destroyCooldown;
        document.getElementById('p2-cd').innerText = p2.destroyCooldown;
        const banner = document.getElementById('turn-banner');
        const bannerText = document.getElementById('turn-banner-text');
        banner.className = `turn-banner ${currentPlayer === 1 ? 'p1' : 'p2'}`;
        const phaseStr = phase === 'action' ? '액션 페이즈' : (phase.includes('select') || phase==='destroy_path' ? '배치/선택 중' : '전투 페이즈');
        bannerText.innerHTML = `⚔️ <b>${currentPlayer===1?'플레이어 1 (P1)':'플레이어 2 (P2)'}</b> 차례 (${phaseStr})`;
        document.getElementById('status-p1').classList.toggle('active-p1', currentPlayer===1);
        document.getElementById('status-p2').classList.toggle('active-p2', currentPlayer===2);
        updateActionButtons();
        updateCombatReadout();
    }

    function updateCombatReadout() {
        const readout = document.getElementById('combat-readout');
        if (!readout) return;
        readout.style.display = phase === 'combat' ? 'block' : 'none';
        if (phase !== 'combat') return;
        if (selectedUnitCell && board[selectedUnitCell.r]?.[selectedUnitCell.c]?.units?.length) {
            const cell = board[selectedUnitCell.r][selectedUnitCell.c];
            const stack = cell.units;
            const u = stack[selectedUnitIndex ?? 0] || stack[0];
            const remaining = getUnitRemainingAttacks(u), total = getUnitAttackLimit(u);
            const moveText = stack.length > 1 ? `스웜 ${stack.length}마리(분리 이동 불가)` : u.name;
            readout.innerHTML = `선택: ${moveText}　👟 남은 이동력 <b>${u.remainingMove ?? u.move}/${u.move}</b>　⚔️ 남은 공격 <b>${remaining}/${total}</b>${(u.hasAttackedThisTurn && !canStreetThrowerStackMoveAfterAttack(cell)) ? '　(공격 완료: 추가 이동 불가)' : (u.hasAttackedThisTurn ? '　(투척꾼: 공격 후 이동 가능)' : '')}`;
        } else {
            const units = countPlayerUnits(currentPlayer);
            readout.innerText = `P${currentPlayer} 전투 턴 · 필드 몬스터 ${units}마리 · 행동 가능한 몬스터를 초록 테두리로 표시합니다.`;
        }
    }
    function countPlayerUnits(player) {
        let count=0; for (const row of board) for (const cell of row) if (cell.units) count += cell.units.filter(u=>u.owner===player).length; return count;
    }

    function initBoardRenderBaseHTML(div, cellData, r, c) {
        if (cellData.type === 'base_p1' || cellData.type === 'base_p2') {
            const hp = cellData.type === 'base_p1' ? p1.hp : p2.hp;
            div.innerHTML = `<span style="font-size:22px">🏰</span><span class="base-hp">${Math.max(0,hp)}/3</span>`;
        }
    }
    function canUnitMove(unit, cell) {
        if (!unit || unit.owner !== currentPlayer || (unit.isSummonTurn && !window.v140IsAmbushUnit(unit)) || (unit.hasAttackedThisTurn && unit.name!=='주머니돌 투척꾼')) return false;
        if ((unit.remainingMove ?? unit.move) <= 0) return false;
        // Only a homogeneous Street Thrower stack may retain movement after attacking.
        return !(cell.units || []).some(u => u.hasAttackedThisTurn) || canStreetThrowerStackMoveAfterAttack(cell);
    }
    function unitHasLegalMove(r,c,unit) {
        if (!canUnitMove(unit, board[r][c])) return false;
        for (let tr=0;tr<10;tr++) for (let tc=0;tc<8;tc++) {
            const d = getPathDistance(r,c,tr,tc);
            if (d > 0 && Number.isFinite(d) && d <= (unit.remainingMove ?? unit.move)) return true;
        }
        return false;
    }
    function canUnitAttack(unit) {
        return !!unit && unit.owner === currentPlayer && (!unit.isSummonTurn || window.v140IsAmbushUnit(unit)) && getUnitRemainingAttacks(unit) > 0;
    }
    function renderBoard() {
        const grid = document.getElementById('game-grid');
        grid.innerHTML='';
        for(let r=0;r<10;r++) for(let c=0;c<8;c++) {
            const cellData=board[r][c];
            const div=document.createElement('div'); div.className='cell';
            div.classList.add((r+c)%2===0?'light':'dark'); div.dataset.r=r; div.dataset.c=c;
            if(cellData.type==='void') div.classList.add('void');
            else if(cellData.type==='base_p2') div.classList.add('base-p2');
            else if(cellData.type==='base_p1') div.classList.add('base-p1');
            else if(cellData.type==='path') {
                div.classList.add('path');
                if(cellData.createdBy===1) div.classList.add('path-p1');
                if(cellData.createdBy===2) div.classList.add('path-p2');
                if(cellData.lastCreated) div.classList.add('last-created-path');
                if(cellData.fortified) div.style.boxShadow='inset 0 0 0 3px #c084fc';
            }
            if(selectedUnitCell && selectedUnitCell.r===r && selectedUnitCell.c===c) div.classList.add('selected-unit');
            if(cellData.type==='base_p1'||cellData.type==='base_p2') initBoardRenderBaseHTML(div,cellData,r,c);
            if(cellData.units?.length) {
                const stack=cellData.units;
                const iconHtml=window.dttStack(stack);
                const owner=stack[0].owner;
                const hpText=stack.length===1?`${stack[0].hp}/${stack[0].maxHp}`:`HP ${stack.map(u=>u.hp).join('/')}`;
                const unit=stack.find(u=>u.owner===currentPlayer && !u.isSummonTurn && (getUnitRemainingAttacks(u)>0 || (!u.hasAttackedThisTurn && (u.remainingMove??u.move)>0))) || stack[0];
                const displayedMove=(unit.isSummonTurn||(stack.some(x=>x.hasAttackedThisTurn)&&!canStreetThrowerStackMoveAfterAttack(stack)))?0:(unit.remainingMove??unit.move);
                const displayedAttacks=unit.isSummonTurn?0:getUnitRemainingAttacks(unit);
                div.innerHTML += `<span style="font-size:${stack.length===1?21:16}px;color:${owner===1?'#bfdbfe':'#fecaca'}">${iconHtml}</span><span style="font-size:9px;color:${owner===1?'#60a5fa':'#f87171'}">${hpText}</span><span class="unit-counter">👟${displayedMove}/${unit.move} ⚔️${displayedAttacks}/${getUnitAttackLimit(unit)}</span>`;
                if(phase==='combat' && stack.some(u=>u.owner===currentPlayer && !u.isSummonTurn && (getUnitRemainingAttacks(u)>0 || unitHasLegalMove(r,c,u)))) div.classList.add('actionable-unit');
            }
            if(phase==='combat' && activeCombatMode==='move' && selectedUnitCell) {
                const sr=selectedUnitCell.r, sc=selectedUnitCell.c;
                const source=board[sr][sc]; const u=source.units?.[selectedUnitIndex??0];
                if(u && (cellData.type==='path'||(cellData.type==='empty'&&u.name==='실반 바람 독수리')) && !cellData.units?.length) {
                    const d=getPathDistance(sr,sc,r,c);
                    if(d>0 && Number.isFinite(d) && d<=(u.remainingMove??u.move) && (!source.units.some(x=>x.hasAttackedThisTurn)||canStreetThrowerStackMoveAfterAttack(source))) div.classList.add('move-available');
                }
            }
            if(phase==='combat' && activeCombatMode==='attack' && selectedUnitCell && !(r===selectedUnitCell.r&&c===selectedUnitCell.c)) {
                const u=board[selectedUnitCell.r][selectedUnitCell.c].units?.[selectedUnitIndex??0];
                const enemyBase=(currentPlayer===1&&cellData.type==='base_p2')||(currentPlayer===2&&cellData.type==='base_p1');
                const enemy=cellData.units?.some(x=>x.owner!==currentPlayer);
                if(u && (enemyBase||enemy) && Math.abs(r-selectedUnitCell.r)+Math.abs(c-selectedUnitCell.c)<=u.range) div.style.outline='2px solid #f87171';
            }
            div.onclick=()=>onCellClick(r,c);
            div.onmouseenter=()=>{ hoveredCell={r,c}; onCellHover(r,c); if(['net_path_only_select','place_path_select','mininet_summon_select'].includes(phase)) showCubeNetPreview(r,c); if(activeCombatMode==='move') markMoveHover(r,c); };
            div.onmouseleave=()=>{ if(hoveredCell&&hoveredCell.r===r&&hoveredCell.c===c) hoveredCell=null; };
            grid.appendChild(div);
        }
        updateCombatReadout();
    }
    function markMoveHover(r,c) {
        document.querySelectorAll('.move-hover').forEach(el=>el.classList.remove('move-hover'));
        const cell=document.querySelector(`.cell[data-r="${r}"][data-c="${c}"]`);
        if(cell && cell.classList.contains('move-available')) cell.classList.add('move-hover');
        const panel=document.getElementById('info-panel');
        if(activeCombatMode==='move' && selectedUnitCell) {
            const sr=selectedUnitCell.r,sc=selectedUnitCell.c;
            const u=board[sr][sc].units?.[selectedUnitIndex??0];
            if(u) {
                const d=getPathDistance(sr,sc,r,c);
                const remaining=getStackRemainingMove(board[sr][sc]);
                const legal=d>0&&Number.isFinite(d)&&d<=remaining&&board[r][c].type==='path'&&!board[r][c].units.length&&(!board[sr][sc].units.some(x=>x.hasAttackedThisTurn)||canStreetThrowerStackMoveAfterAttack(board[sr][sc]));
                panel.innerHTML=`<span><b>${legal?'이동 가능':'이동 불가'}</b> · 예상 이동 ${legal?d:'—'}칸 · 이동 후 남음 ${legal?Math.max(0,remaining-d):remaining}칸</span>`;
            }
        }
    }

    function checkNetValidityDetailed(r,c,shape, options={}) {
        let fitsOnGridAndEmpty=true, anchorTouchesOwnField=false;
        const purpose = options.purpose || (pendingSummonData?.isPathOnly ? 'pathOnly' : 'summon');
        for(const offset of shape) {
            const nr=r+offset.r,nc=c+offset.c;
            if(nr<0||nr>=10||nc<0||nc>=8) { fitsOnGridAndEmpty=false; continue; }
            const target=board[nr][nc];
            if(target.type!=='empty') fitsOnGridAndEmpty=false;
            if(purpose==='summon' && !territoryContains(nr,currentPlayer)) fitsOnGridAndEmpty=false;
            if(offset.r===0&&offset.c===0) {
                for(const n of NEIGHBORS4) {
                    const ar=nr+n.r,ac=nc+n.c;
                    if(ar<0||ar>=10||ac<0||ac>=8) continue;
                    const neighbor=board[ar][ac];
                    const baseAllowed = neighbor.type===ownBaseType(currentPlayer);
                    const pathAllowed = neighbor.type==='path' && (neighbor.createdBy===currentPlayer || neighbor.createdBy==null);
                    if(pathAllowed||baseAllowed) anchorTouchesOwnField=true;
                }
            }
        }
        return {isValid:fitsOnGridAndEmpty&&anchorTouchesOwnField,anchorTouchesOwnField};
    }

    function showCubeNetPreview(centerR,centerC) {
        const cells=document.querySelectorAll('.cell'); cells.forEach(el=>el.classList.remove('preview-net','preview-anchor','preview-invalid'));
        if(!activeNetsList[selectedNetIndex]) return;
        const shape=getRotatedShape(activeNetsList[selectedNetIndex].shape,currentNetRotation);
        const v=checkNetValidityDetailed(centerR,centerC,shape);
        shape.forEach(offset=>{
            const nr=centerR+offset.r,nc=centerC+offset.c;
            if(nr<0||nr>=10||nc<0||nc>=8) return;
            const el=cells[nr*8+nc]; if(!el||board[nr][nc].type==='void') return;
            if(offset.r===0&&offset.c===0) el.classList.add('preview-anchor');
            else if(!v.isValid) el.classList.add('preview-invalid'); else el.classList.add('preview-net');
        });
    }

    function openNetSelectorDirect() {
        closeAllModals();
        const container=document.getElementById('net-card-container'); container.innerHTML='';
        const backBtn=document.getElementById('net-back-btn');
        if (backBtn) backBtn.style.display=netPickerStage==='anchor'?'inline-block':'none';
        if(netPickerStage==='shape') {
            document.getElementById('net-modal-title').innerText = pendingSummonData?.isPathOnly ? '📐 전개도 모양 선택 (땅만)' : '📐 전개도 모양 선택';
            const list=activeNetsList;
            list.forEach((net,idx)=>{
                const card=document.createElement('div'); card.className='net-card'; card.onclick=()=>selectNetShape(idx);
                const mini=document.createElement('div'); mini.className='net-preview-mini';
                for(let r=-3;r<=3;r++) for(let c=-3;c<=3;c++) {
                    const part=document.createElement('div'); part.className='mini-cell';
                    if(net.shape.some(p=>p.r===r&&p.c===c)) part.classList.add('active');
                    mini.appendChild(part);
                }
                card.appendChild(mini);
                const name=document.createElement('span'); name.className='net-card-caption'; name.innerText=net.name; card.appendChild(name);
                container.appendChild(card);
            });
            const explain=document.createElement('p'); explain.style.cssText='grid-column:1/-1;font-size:12px;color:#94a3b8;margin:4px 0;'; explain.innerText='1단계: 전개도 모양을 고르세요. 이후 6개 칸 중 시작 면(바닥면)을 선택합니다.'; container.appendChild(explain);
        } else {
            document.getElementById('net-modal-title').innerText='🟨 시작 면 선택';
            const source=activeNetsList[pendingShapeIndex] || OFFICIAL_CUBE_NETS[pendingShapeIndex] || OFFICIAL_CUBE_NETS[0];
            source.shape.forEach((face,faceIdx)=>{
                const shifted=source.shape.map(p=>({r:p.r-face.r,c:p.c-face.c}));
                const card=document.createElement('div'); card.className='net-card'; card.onclick=()=>selectNetAnchor(faceIdx);
                const minR=Math.min(...shifted.map(p=>p.r)),maxR=Math.max(...shifted.map(p=>p.r));
                const minC=Math.min(...shifted.map(p=>p.c)),maxC=Math.max(...shifted.map(p=>p.c));
                const scale= Math.max(maxR-minR+1,maxC-minC+1)>5 ? 9 : 12;
                const mini=document.createElement('div'); mini.className='net-preview-mini'; mini.style.gridTemplateColumns=`repeat(7, ${scale}px)`; mini.style.gridTemplateRows=`repeat(7, ${scale}px)`;
                const minRR=Math.min(...shifted.map(p=>p.r)), maxRR=Math.max(...shifted.map(p=>p.r));
                const minCC=Math.min(...shifted.map(p=>p.c)), maxCC=Math.max(...shifted.map(p=>p.c));
                const offR=Math.floor((7-(maxRR-minRR+1))/2), offC=Math.floor((7-(maxCC-minCC+1))/2);
                const mapped=shifted.map(p=>({r:p.r-minRR+offR,c:p.c-minCC+offC,anchor:p.r===0&&p.c===0}));
                for(let r=0;r<7;r++) for(let c=0;c<7;c++) {
                    const part=document.createElement('div'); part.className='mini-cell';
                    const found=mapped.find(p=>p.r===r&&p.c===c);
                    if(found) part.classList.add('active');
                    if(found?.anchor) part.classList.add('anchor');
                    mini.appendChild(part);
                }
                card.appendChild(mini);
                const caption=document.createElement('span'); caption.className='net-card-caption'; caption.innerText=`시작 면 ${faceIdx+1}${faceIdx===0?' (기준 면)':''}`; card.appendChild(caption);
                container.appendChild(card);
            });
            const explain=document.createElement('p'); explain.style.cssText='grid-column:1/-1;font-size:12px;color:#94a3b8;margin:4px 0;'; explain.innerText='노란색 칸이 시작 면입니다. 이 면만 기존 필드와 상하좌우로 닿아야 합니다.'; container.appendChild(explain);
        }
        document.getElementById('net-modal').style.display='flex';
    }
    function selectNetShape(index) {
        pendingShapeIndex=index; selectedNetIndex=index; netPickerStage='anchor'; openNetSelectorDirect();
    }
    function selectNetAnchor(faceIndex) {
        selectedAnchorFace=faceIndex;
        const source=activeNetsList[pendingShapeIndex] || OFFICIAL_CUBE_NETS[pendingShapeIndex] || OFFICIAL_CUBE_NETS[0];
        const face=source.shape[faceIndex];
        const normalized=source.shape.map(p=>({r:p.r-face.r,c:p.c-face.c}));
        activeNetsList=[{name:`${source.name} · 시작 면 ${faceIndex+1}`,shape:normalized}];
        selectedNetIndex=0; currentNetRotation=0; netPickerStage='place';
        closeAllModals();
        if(pendingSummonData?.isPathOnly) phase='net_path_only_select';
        else if(pendingSummonData?.method==='mininet') phase='mininet_summon_select';
        else phase='place_path_select';
        document.getElementById('rot-angle').innerText='0°';
        document.getElementById('rotation-panel').style.display='flex';
        updateHUD(); renderBoard();
        logMessage(`전개도 선택: ${source.name}, 시작 면 ${faceIndex+1}`,currentPlayer);
    }
    function closeNetSelectorAndBackToSummon() {
        if(netPickerStage==='anchor') { netPickerStage='shape'; openNetSelectorDirect(); return; }
        if(pendingSummonData && !pendingSummonData.isPathOnly) {
            document.getElementById('net-modal').style.display='none';
            document.getElementById('summon-modal').style.display='flex';
        } else {
            cancelNetPlacement();
        }
    }
    function closeNetSelector() { cancelNetPlacement(); }
    function cancelNetPlacement() {
        phase='action'; pendingSummonData=null; netPickerStage='shape';
        document.getElementById('net-modal').style.display='none';
        document.getElementById('summon-modal').style.display='none';
        document.getElementById('rotation-panel').style.display='none';
        renderBoard(); updateHUD();
    }
    function actionOpenNetSelector(isForPathOnly=false) {
        if(hasActedThisTurn||phase!=='action') return;
        closeAllModals();
        activeNetsList=OFFICIAL_CUBE_NETS;
        selectedNetIndex=0; pendingShapeIndex=0; currentNetRotation=0; netPickerStage='shape';
        pendingSummonData=isForPathOnly?{isPathOnly:true}:null;
        document.getElementById('net-back-btn').style.display='none';
        document.getElementById('btn-back-summon-settings').style.display=isForPathOnly?'none':'inline-block';
        document.getElementById('rotation-panel').style.display='none';
        openNetSelectorDirect();
    }
    function confirmSummonModal() {
        const mIdx=parseInt(document.getElementById('summon-monster-select').value);
        const count=parseInt(document.getElementById('summon-count-select').value);
        const method=document.getElementById('summon-method-select').value;
        const selectedType=MONSTER_TYPES[mIdx];
        if(!selectedType) return;
        const p=getActivePlayerObject();
        if(selectedType.level>=4) {
            const state=uniqueMonsterStates[selectedType.name];
            if(state&&(state.isAlive||state.cooldown>0)) { alert(`${selectedType.name}은(는) 필드 생존 중이거나 쿨타임입니다.`); return; }
        }
        if(method==='instant'&&selectedType.level>2) { alert('즉시 소환은 Lv.1~2만 가능합니다.'); return; }
        if(method==='mininet'&&selectedType.level!==3) { alert('간이 전개도는 Lv.3 전용입니다.'); return; }
        if(count===3&&selectedType.level>3) { alert('3마리 겹치기는 Lv.3 이하만 가능합니다.'); return; }
        const cost=selectedType.cost*count+(count===3?selectedType.level:0);
        if(p.stars<cost) { alert(`별 부족: 필요 ${cost}, 보유 ${p.stars}`); return; }
        const units=[];
        for(let i=0;i<count;i++) units.push({...selectedType,owner:currentPlayer,attacks:selectedType.attacks??1,remainingAttacks:selectedType.attacks??1,remainingMove:selectedType.move,hasMovedThisTurn:false,hasAttackedThisTurn:false,actionUsedThisTurn:false,isSummonTurn:true,baseAttackUsedThisTurn:false});
        pendingSummonData={units,method,cost,isPathOnly:false};
        closeAllModals();
        if(method==='instant') {
            phase='instant_summon_select'; alert('자기 필드의 기존 길 중, 본진 직선거리 2칸 이내의 칸을 클릭하세요. 같은 몬스터만 겹칠 수 있습니다.');
            updateHUD(); renderBoard(); return;
        }
        if(method==='mininet') { activeNetsList=MINI_CUBE_NETS; }
        else { activeNetsList=OFFICIAL_CUBE_NETS; }
        selectedNetIndex=0; pendingShapeIndex=0; currentNetRotation=0; netPickerStage='shape';
        document.getElementById('net-back-btn').style.display='none';
        document.getElementById('btn-back-summon-settings').style.display='inline-block';
        openNetSelectorDirect();
    }
    function openSummonModal() {
        if(hasActedThisTurn||phase!=='action') return;
        const p=getActivePlayerObject();
        if(p.stars<1) { alert('소환할 별이 부족합니다.'); return; }
        closeAllModals(); initRosterTable(); document.getElementById('summon-modal').style.display='flex'; updateSummonCostPreview();
    }

    function actionStartSinglePath() {
        if(hasActedThisTurn||phase!=='action') return;
        closeAllModals(); phase='single_path_select';
        alert(currentPlayer===1?'P1 자기 필드(행 5~8)의 연결된 빈칸 1개를 선택하세요.':'P2 자기 필드(행 1~4)의 연결된 빈칸 1개를 선택하세요.');
        updateHUD(); renderBoard();
    }

    function actionStartDestroyPath() {
        if(hasActedThisTurn||phase!=='action') return;
        const p=getActivePlayerObject();
        if(p.destroyCooldown>0) { alert(`쿨타임 중입니다 (${p.destroyCooldown}턴 남음).`); return; }
        closeAllModals(); phase='destroy_path'; destroySelection=[];
        document.getElementById('destroy-selection-panel').style.display='flex';
        updateDestroySelectionUI(); updateHUD(); renderBoard();
    }
    function updateDestroySelectionUI() {
        const text=document.getElementById('destroy-selection-text');
        const btn=document.getElementById('btn-confirm-destroy');
        if(text) text.innerText=`파괴 선택: ${destroySelection.length}/2칸 · 2칸이면 상하좌우로 인접해야 합니다.`;
        if(btn) btn.disabled=destroySelection.length<1;
    }
    function isDestructiblePath(r,c) {
        const cell=board[r]?.[c];
        return !!cell && cell.type==='path' && !cell.unbreakable && !cell.fortified && !(cell.units?.length);
    }
    function cancelDestroySelection() {
        destroySelection=[]; phase='action'; document.getElementById('destroy-selection-panel').style.display='none'; renderBoard(); updateHUD();
    }
    function confirmDestroySelection() {
        if(phase!=='destroy_path'||destroySelection.length<1) return;
        const p=getActivePlayerObject();
        if(p.destroyCooldown>0) { cancelDestroySelection(); return; }
        const selected=[...destroySelection];
        selected.forEach(({r,c})=>{ if(isDestructiblePath(r,c)) { board[r][c].type='empty'; board[r][c].createdBy=null; board[r][c].lastCreated=false; } });
        lastCreatedCells=lastCreatedCells.filter(pos=>!selected.some(q=>q.r===pos.r&&q.c===pos.c));
        // Counter decreases when this player's next turns begin; setting 2 gives two full own-turn steps.
        p.destroyCooldown=2;
        destroySelection=[]; document.getElementById('destroy-selection-panel').style.display='none';
        finishActionAndAutoTransition(`[길 파괴] ${selected.length}칸 파괴 (내 턴 기준 쿨타임 2턴)`);
    }

    function finishActionAndAutoTransition(summaryLog,isDiceAction=false) {
        hasActedThisTurn=true;
        const p=getActivePlayerObject(); if(!isDiceAction) p.lastActionWasDice=false;
        logMessage(summaryLog,currentPlayer); updateHUD(); renderBoard();
        setTimeout(()=>{
            phase='combat'; hasActedThisTurn=false; activeCombatMode=null; selectedUnitCell=null; selectedUnitIndex=null;
            document.getElementById('rotation-panel').style.display='none';
            document.getElementById('destroy-selection-panel').style.display='none';
            document.getElementById('combat-selection-bar').style.display='none';
            document.getElementById('action-controls').style.display='none';
            document.getElementById('combat-controls').style.display='flex';
            logMessage('전투 페이즈 전환','sys'); updateHUD(); renderBoard();
            if(!(isAI&&currentPlayer===2)) scheduleAutoEndIfNoCombatActions();
        },450);
    }

    function resetUnitsForPlayer(player) {
        for(let r=0;r<10;r++) for(let c=0;c<8;c++) {
            const cell=board[r][c];
            (cell.units||[]).forEach(u=>{
                if(u.owner===player) {
                    u.remainingMove=u.move; u.remainingAttacks=getUnitAttackLimit(u);
                    u.hasMovedThisTurn=false; u.hasAttackedThisTurn=false; u.actionUsedThisTurn=false;
                    u.isSummonTurn=false; u.baseAttackUsedThisTurn=false;
                }
            });
        }
    }

    function beginPlayerTurn(player) {
        const p=getActivePlayerObject(player);
        if(p.destroyCooldown>0) {
            p.destroyCooldown--;
            logMessage(`P${player} 길 파괴 쿨타임 진행: ${p.destroyCooldown}턴 남음`, 'sys');
        }
        resetUnitsForPlayer(player);
    }
    function endCombatPhase() {
        if(phase!=='combat'||p1.hp<=0||p2.hp<=0) return;
        for(const name in uniqueMonsterStates) {
            const st=uniqueMonsterStates[name];
            if(!st.isAlive&&st.cooldown>0) st.cooldown--;
        }
        const next=currentPlayer===1?2:1;
        currentPlayer=next; phase='action'; hasActedThisTurn=false;
        activeCombatMode=null; selectedUnitCell=null; selectedUnitIndex=null;
        beginPlayerTurn(next);
        document.getElementById('action-controls').style.display='flex';
        document.getElementById('combat-controls').style.display='none';
        document.getElementById('combat-selection-bar').style.display='none';
        document.getElementById('destroy-selection-panel').style.display='none';
        logMessage(`--- P${next} 차례 ---`,'sys');
        closeMonsterCard(); updateHUD(); renderBoard();
        if(isAI&&next===2) setTimeout(runAITurn,500);
    }

    function getPathDistance(startR,startC,targetR,targetC) {
        if(startR===targetR&&startC===targetC) return 0;
        if(targetR<0||targetR>=10||targetC<0||targetC>=8) return Infinity;
        const target=board[targetR][targetC];
        if(target.type!=='path'||target.units?.length) return Infinity;
        const q=[{r:startR,c:startC,d:0}],seen=new Set([`${startR},${startC}`]);
        for(let i=0;i<q.length;i++) {
            const cur=q[i];
            for(const n of NEIGHBORS4) {
                const nr=cur.r+n.r,nc=cur.c+n.c;
                if(nr<0||nr>=10||nc<0||nc>=8) continue;
                const key=`${nr},${nc}`; if(seen.has(key)) continue;
                const next=board[nr][nc]; if(next.type!=='path'||next.units?.length) continue;
                const d=cur.d+1; if(nr===targetR&&nc===targetC) return d;
                seen.add(key); q.push({r:nr,c:nc,d});
            }
        }
        return Infinity;
    }

    function unitCanAttackBaseFromCell(cell,unit) {
        if(!canUnitAttack(unit)) return false;
        if(cell.units.some(u=>u.baseAttackUsedThisTurn)) return false;
        const enemyBase=currentPlayer===1?'base_p2':'base_p1';
        for(let r=0;r<10;r++) for(let c=0;c<8;c++) if(board[r][c].type===enemyBase && Math.abs(r-cell.r)+Math.abs(c-cell.c)<=unit.range) return true;
        return false;
    }
    function hasAnyCombatActions(player) {
        for(let r=0;r<10;r++) for(let c=0;c<8;c++) {
            const cell=board[r][c]; if(!cell.units?.length) continue;
            const mine=cell.units.filter(u=>u.owner===player&&!u.isSummonTurn);
            if(!mine.length) continue;
            if(mine.some(u=>!u.hasAttackedThisTurn && (u.remainingMove??u.move)>0) && !cell.units.some(u=>u.hasAttackedThisTurn)) {
                const stackMove=getStackRemainingMove(cell);
                for(let tr=0;tr<10;tr++) for(let tc=0;tc<8;tc++) { const d=getPathDistance(r,c,tr,tc); if(d>0&&Number.isFinite(d)&&d<=stackMove) return true; }
            }
            for(const u of mine) {
                if(getUnitRemainingAttacks(u)<=0) continue;
                for(let tr=0;tr<10;tr++) for(let tc=0;tc<8;tc++) {
                    const target=board[tr][tc],d=getAttackDistance(r,c,tr,tc,target.type);
                    if(d===0||d>u.range) continue;
                    if((target.type==='base_p1'&&player===2)||(target.type==='base_p2'&&player===1)) { if(!cell.units.some(x=>x.baseAttackUsedThisTurn)) return true; }
                    if(target.units?.some(x=>x.owner!==player)) return true;
                }
            }
        }
        return false;
    }
    function scheduleAutoEndIfNoCombatActions() {
        if(p1.hp<=0||p2.hp<=0) return;
        if(autoEndScheduled || phase!=='combat' || (isAI&&currentPlayer===2)) return;
        if(hasAnyCombatActions(currentPlayer)) return;
        autoEndScheduled=true;
        setTimeout(()=>{
            autoEndScheduled=false;
            if(phase==='combat'&&!hasAnyCombatActions(currentPlayer)) {
                logMessage(`P${currentPlayer}: 가능한 이동·공격이 없어 전투 턴을 자동 종료합니다.`,'sys');
                endCombatPhase();
            }
        },350);
    }

    function openMonsterCard(unit,unitIndex,cellR,cellC) {
        if(!unit) return;
        closeAllModals(); selectedUnitIndex=unitIndex; selectedUnitCell={r:cellR,c:cellC};
        document.getElementById('card-portrait').innerHTML=window.dttPiece(unit);
        document.getElementById('card-name').innerText=`[Lv.${unit.level}] ${unit.name}${board[cellR][cellC].units.length>1?' · 스웜':''}`;
        document.getElementById('card-owner').innerText=`소유자: P${unit.owner} | 비용: ⭐${unit.cost}`;
        document.getElementById('card-hp').innerText=`${unit.hp} / ${unit.maxHp}`;
        document.getElementById('card-atk').innerText=unit.atk; document.getElementById('card-def').innerText=unit.def;
        document.getElementById('card-mov').innerText=`${(unit.isSummonTurn||(board[cellR][cellC].units.some(x=>x.hasAttackedThisTurn)&&!canStreetThrowerStackMoveAfterAttack(board[cellR][cellC])))?0:(unit.remainingMove??unit.move)}/${unit.move}`;
        document.getElementById('card-rng').innerText=`${unit.range}칸`;
        document.getElementById('card-status').innerText=unit.isSummonTurn?'소환한 턴 (행동 불가)':unit.hasAttackedThisTurn?(unit.name==='주머니돌 투척꾼'&&getStackRemainingMove(cell)>0?`공격 완료: 남은 이동력 ${getStackRemainingMove(cell)} · 공격 후 이동 가능`:(getUnitRemainingAttacks(unit)>0?`공격 진행 (${getUnitRemainingAttacks(unit)}/${getUnitAttackLimit(unit)} 남음), 이동 불가`:'공격 완료: 이동 불가')):`이동 ${unit.remainingMove??unit.move}/${unit.move}, 공격 ${getUnitRemainingAttacks(unit)}/${getUnitAttackLimit(unit)}`;
        const cell=board[cellR][cellC];
        const canOwn=phase==='combat'&&unit.owner===currentPlayer&&!unit.isSummonTurn&&!(isAI&&currentPlayer===2);
        const canMove=canOwn&&canUnitMove(unit,cell)&&unitHasLegalMove(cellR,cellC,unit);
        const canAttack=canOwn&&canUnitAttack(unit);
        const moveBtn=document.getElementById('card-move-btn'),attackBtn=document.getElementById('card-attack-btn');
        moveBtn.disabled=!canMove; attackBtn.disabled=!canAttack;
        moveBtn.style.opacity=canMove?'1':'.45'; attackBtn.style.opacity=canAttack?'1':'.45';
        document.getElementById('card-action-hint').innerText=!canOwn?'전투 페이즈에서 내 몬스터만 행동할 수 있습니다.':unit.isSummonTurn?'소환한 턴에는 이동과 공격을 할 수 없습니다.':`이동은 남은 이동력을 나눠 쓸 수 있고, 공격 후에는 이동할 수 없습니다. 스웜 ${cell.units.length}마리는 분리 이동할 수 없습니다.`;
        document.getElementById('monster-card-modal').style.display='flex';
        updateCombatReadout(); renderBoard();
    }
    function chooseCombatAction(mode) {
        if(phase!=='combat'||!selectedUnitCell) return;
        const cell=board[selectedUnitCell.r][selectedUnitCell.c]; const unit=cell.units?.[selectedUnitIndex??0];
        if(!unit||unit.owner!==currentPlayer||(unit.isSummonTurn&&!window.v140IsAmbushUnit(unit))) return;
        if(mode==='move' && (!canUnitMove(unit,cell)||!unitHasLegalMove(cell.r,cell.c,unit))) { alert('이동 가능한 칸이 없거나 이미 공격한 몬스터입니다.'); return; }
        if(mode==='attack' && !canUnitAttack(unit)) { alert('남은 공격 횟수가 없습니다.'); return; }
        activeCombatMode=mode; document.getElementById('monster-card-modal').style.display='none';
        const bar=document.getElementById('combat-selection-bar'); bar.style.display='flex';
        document.getElementById('combat-selection-hint').innerText=mode==='move'?`이동할 칸을 클릭하세요. 남은 이동력 ${unit.remainingMove??unit.move}/${unit.move}. 초록/청록 칸만 이동 가능합니다.`:`공격 대상을 클릭하세요. 사거리 ${unit.range}. 공격 후에는 이동할 수 없습니다.`;
        logMessage(`${unit.name}: ${mode==='move'?'이동':'공격'} 대상 선택`,currentPlayer); renderBoard(); updateCombatReadout();
    }
    function cancelCombatSelection() {
        activeCombatMode=null; selectedUnitCell=null; selectedUnitIndex=null;
        const bar=document.getElementById('combat-selection-bar'); if(bar) bar.style.display='none';
        document.getElementById('monster-card-modal').style.display='none';
        renderBoard(); updateCombatReadout();
    }
    function closeMonsterCard() { document.getElementById('monster-card-modal').style.display='none'; renderBoard(); }
    function onModalBgClick(event) { if(event.target.id==='monster-card-modal') closeMonsterCard(); }

    function dttDeferAttack(sr,sc,tr,tc) {
        const match = board;
        const strike = window.dttPieceActions?.captureStrike(sr,sc,tr,tc);
        setTimeout(() => {
            if (board === match) animateAttack(sr,sc,tr,tc,strike);
        },35);
    }

    function animateAttack(sr,sc,tr,tc) {
        const cells=document.querySelectorAll('#game-grid .cell');
        const source=cells[sr*8+sc],target=cells[tr*8+tc];
        if(source) source.classList.add('attack-source'); if(target) target.classList.add('attack-target');
        setTimeout(()=>{ if(source) source.classList.remove('attack-source'); if(target) target.classList.remove('attack-target'); },900);
    }
    function resolveUnitAttack(unit,sourceR,sourceC,targetR,targetC,player=currentPlayer) {
        const source=board[sourceR][sourceC],target=board[targetR][targetC];
        const dist=Math.abs(targetR-sourceR)+Math.abs(targetC-sourceC);
        if(dist>unit.range||getUnitRemainingAttacks(unit)<=0) return false;
        const isEnemyBase=(player===1&&target.type==='base_p2')||(player===2&&target.type==='base_p1');
        const defender=target.units?.find(u=>u.owner!==player);
        if(!isEnemyBase&&!defender) return false;
        if(isEnemyBase && source.units.some(u=>u.baseAttackUsedThisTurn)) {
            logMessage('스웜의 본진 공격은 한 칸(스웜)당 턴마다 1회만 가능합니다.',player); return false;
        }
        unit.remainingAttacks=getUnitRemainingAttacks(unit)-1; unit.hasAttackedThisTurn=true; unit.actionUsedThisTurn=true;
        if(isEnemyBase) {
            const enemy=player===1?p2:p1; enemy.hp=Math.max(0,enemy.hp-1);
            source.units.forEach(u=>u.baseAttackUsedThisTurn=true);
            logMessage(`🚨 본진 공격 성공! P${player===1?2:1} 본진 HP ${enemy.hp}/3 (스웜 본진 공격은 이번 턴 종료)`,player);
        } else {
            const damage=unit.atk-defender.def;
            if(damage>0) {
                defender.hp-=damage;
                logMessage(`⚔️ 공격 성공: ${defender.name}에게 피해 ${damage} (ATK ${unit.atk} - DEF ${defender.def})`,player);
            } else {
                const roll=Math.floor(Math.random()*6)+1;
                if(roll===6) {
                    defender.hp-=1;
                    logMessage(`🎲 럭키스트라이크 발동: ATK ${unit.atk}−DEF ${defender.def}=${damage}, 주사위 ${roll}! 방어력 무시 피해 1`,player);
                } else {
                    logMessage(`🎲 럭키스트라이크 실패: ATK ${unit.atk}−DEF ${defender.def}=${damage}, 주사위 ${roll}. 피해 없음`,player);
                }
            }
            if(defender.hp<=0) {
                logMessage(`💀 ${defender.name} 파괴`,player);
                if(defender.level>=4) uniqueMonsterStates[defender.name]={isAlive:false,cooldown:2};
                const ix=target.units.indexOf(defender); if(ix>=0) target.units.splice(ix,1);
            }
        }
        updateHUD(); renderBoard(); dttDeferAttack(sourceR,sourceC,targetR,targetC); checkWinConditions();
        return true;
    }

    function onCellClick(r,c) {
        const cell=board[r][c]; if(!cell||cell.type==='void') return;
        if(phase==='single_path_select') {
            if(cell.type!=='empty'||!territoryContains(r,currentPlayer)) { alert('1칸 길은 자기 본진 가까운 4줄의 빈칸에만 만들 수 있습니다.'); return; }
            const connected=NEIGHBORS4.some(n=>{const rr=r+n.r,cc=c+n.c; if(rr<0||rr>=10||cc<0||cc>=8)return false; const x=board[rr][cc]; return (x.type==='path'&& (x.createdBy===currentPlayer||x.createdBy==null))||x.type===ownBaseType(currentPlayer);});
            if(!connected) { alert('자기 길 또는 본진과 상하좌우로 연결되어야 합니다.'); return; }
            markNewPathCells([{r,c}],currentPlayer); finishActionAndAutoTransition(`[길 생성] P${currentPlayer} 자기 필드 (${r},${c})`); return;
        }
        if(['net_path_only_select','place_path_select','mininet_summon_select'].includes(phase)) {
            const source=activeNetsList[selectedNetIndex]; if(!source) return;
            const shape=getRotatedShape(source.shape,currentNetRotation);
            const isPathOnly=phase==='net_path_only_select';
            const validity=checkNetValidityDetailed(r,c,shape,{purpose:isPathOnly?'pathOnly':'summon'});
            if(!validity.isValid) { alert(isPathOnly?'배치 불가: 시작 면이 기존 길/기지에 닿아야 하고, 전체 칸이 비어 있어야 합니다.':'배치 불가: 시작 면만 자기 길/본진에 닿고, 전개도 전체가 자기 필드 안의 빈칸이어야 합니다.'); return; }
            if(!isPathOnly&&pendingSummonData?.units) {
                if(!canStackUnitsIntoCell(board[r][c],pendingSummonData.units,currentPlayer)) { alert('소환 위치에 다른 종류의 몬스터가 있거나 스웜 최대 3마리를 초과합니다.'); return; }
            }
            const coords=shape.map(o=>({r:r+o.r,c:c+o.c})); markNewPathCells(coords,currentPlayer);
            let logText=`[전개도 길 놓기] ${source.name} / 시작 면 ${selectedAnchorFace+1} · 6칸 생성`;
            if(!isPathOnly && pendingSummonData?.units) {
                const p=getActivePlayerObject(); p.stars-=pendingSummonData.cost;
                if (phase === 'mininet_summon_select') p.earth=Math.max(0,Number(p.earth||0)-Number(pendingSummonData.earthCost||4));
                
                board[r][c].units.push(...pendingSummonData.units);
                pendingSummonData.units.forEach(u=>{ if(u.level>=4) uniqueMonsterStates[u.name]={isAlive:true,cooldown:0}; });
                logText=`[전개도 소환] ${pendingSummonData.units[0].name} ×${pendingSummonData.units.length} · 앵커(${r},${c}) · ⭐${pendingSummonData.cost}`;
            }
            pendingSummonData=null; document.getElementById('rotation-panel').style.display='none';
            finishActionAndAutoTransition(logText); return;
        }
        if(phase==='instant_summon_select') {
            if(cell.type!=='path'||!territoryContains(r,currentPlayer)) { alert('즉시 소환은 자기 필드의 기존 길에만 가능합니다.'); return; }
            const dist=getStraightDistanceFromBase(r,c,currentPlayer);
            if(dist>2) { alert(`본진 직선 거리 2칸 이내만 가능합니다 (현재 ${dist}칸).`); return; }
            if(!pendingSummonData?.units||!canStackUnitsIntoCell(cell,pendingSummonData.units,currentPlayer)) { alert('다른 종류의 몬스터가 있거나 스웜 최대 3마리를 초과합니다.'); return; }
            const p=getActivePlayerObject(); p.stars-=pendingSummonData.cost; cell.units.push(...pendingSummonData.units);
            pendingSummonData.units.forEach(u=>{if(u.level>=4)uniqueMonsterStates[u.name]={isAlive:true,cooldown:0};});
            const log=`[즉시 소환] ${pendingSummonData.units[0].name} ×${pendingSummonData.units.length} (⭐${pendingSummonData.cost})`;
            pendingSummonData=null; finishActionAndAutoTransition(log); return;
        }
        if(phase==='destroy_path') {
            if(!isDestructiblePath(r,c)) { alert('몬스터가 있거나 강화된 길/파괴 불가 칸은 선택할 수 없습니다.'); return; }
            const idx=destroySelection.findIndex(x=>x.r===r&&x.c===c);
            if(idx>=0) destroySelection.splice(idx,1);
            else {
                if(destroySelection.length>=2) { alert('한 번에 최대 2칸만 선택할 수 있습니다.'); return; }
                if(destroySelection.length===1) {
                    const a=destroySelection[0];
                    if(Math.abs(a.r-r)+Math.abs(a.c-c)!==1) { alert('2칸을 파괴하려면 상하좌우로 서로 인접해야 합니다.'); return; }
                }
                destroySelection.push({r,c});
            }
            updateDestroySelectionUI(); renderBoard();
            destroySelection.forEach(pos=>{const el=document.querySelector(`.cell[data-r="${pos.r}"][data-c="${pos.c}"]`); if(el) {el.style.outline='3px solid #f87171';el.style.boxShadow='0 0 14px rgba(248,113,113,.8)';}});
            return;
        }
        if(phase==='combat') {
            if(activeCombatMode&&selectedUnitCell) {
                const sr=selectedUnitCell.r,sc=selectedUnitCell.c,source=board[sr][sc],unit=source.units?.[selectedUnitIndex??0];
                if(!unit||unit.owner!==currentPlayer||unit.isSummonTurn) { cancelCombatSelection(); return; }
                if(activeCombatMode==='move') {
                    const dist=getPathDistance(sr,sc,r,c);
                    if(dist<=0||!Number.isFinite(dist)||cell.type!=='path'||cell.units.length) { alert('청록색 표시된 빈 길 칸으로만 이동할 수 있습니다. 몬스터 칸을 뛰어넘을 수 없습니다.'); return; }
                    if(source.units.some(u=>u.hasAttackedThisTurn)&&!canStreetThrowerStackMoveAfterAttack(source)) { alert('공격한 스웜은 이동할 수 없습니다.'); return; }
                    const remaining=unit.remainingMove??unit.move;
                    if(dist>remaining) { alert(`이동력 초과: 남은 이동력 ${remaining}칸입니다.`); return; }
                    const stack=source.units.splice(0,source.units.length);
                    stack.forEach(u=>{u.remainingMove=Math.max(0,(u.remainingMove??u.move)-dist);u.hasMovedThisTurn=true;});
                    cell.units.push(...stack);
                    playGameSfx('move'); animateMove(sr,sc,r,c,stack,dist,false);
                    selectedUnitCell={r,c}; selectedUnitIndex=stack.findIndex(u=>u===unit); activeCombatMode=null;
                    document.getElementById('combat-selection-bar').style.display='none';
                    logMessage(`👟 이동: ${stack.length>1?`스웜 ${stack.length}마리`:unit.name} → (${r},${c}), ${dist}칸 사용 · 남은 이동력 ${unit.remainingMove}/${unit.move}`,currentPlayer);
                    renderBoard(); openMonsterCard(unit,Math.max(0,selectedUnitIndex),r,c); scheduleAutoEndIfNoCombatActions(); return;
                }
                if(activeCombatMode==='attack') {
                    const isBase=(currentPlayer===1&&cell.type==='base_p2')||(currentPlayer===2&&cell.type==='base_p1');
                    const hasEnemy=cell.units?.some(u=>u.owner!==currentPlayer);
                    if(!isBase&&!hasEnemy) { alert('적 몬스터 또는 적 본진을 공격 대상으로 선택하세요.'); return; }
                    const dist=Math.abs(r-sr)+Math.abs(c-sc);
                    if(dist>unit.range) { alert(`사거리 초과: ${unit.range}칸입니다.`); return; }
                    const result=resolveUnitAttack(unit,sr,sc,r,c,currentPlayer);
                    if(result) {
                        activeCombatMode=null; selectedUnitCell=null; selectedUnitIndex=null; document.getElementById('combat-selection-bar').style.display='none';
                        closeMonsterCard(); updateHUD(); scheduleAutoEndIfNoCombatActions();
                    }
                    return;
                }
            }
            if(cell.units?.length) {
                const actionable=cell.units.findIndex(u=>u.owner===currentPlayer&&!u.isSummonTurn&&(getUnitRemainingAttacks(u)>0||(!u.hasAttackedThisTurn&&(u.remainingMove??u.move)>0)));
                const mine=cell.units.findIndex(u=>u.owner===currentPlayer);
                const idx=actionable>=0?actionable:(mine>=0?mine:0);
                openMonsterCard(cell.units[idx],idx,r,c);
            } else {
                selectedUnitCell=null; selectedUnitIndex=null; closeMonsterCard();
            }
            return;
        }
        if(phase==='action'&&cell.units?.length) {
            const mine=cell.units.findIndex(u=>u.owner===currentPlayer); openMonsterCard(cell.units[mine>=0?mine:0],mine>=0?mine:0,r,c);
        }
    }

    function onCellHover(r,c) {
        const cell=board[r][c],panel=document.getElementById('info-panel');
        if(cell.units?.length) {
            const names=cell.units.map(u=>`[Lv.${u.level}] ${u.name}(P${u.owner}, HP:${u.hp}/${u.maxHp}, 이동:${(u.isSummonTurn||cell.units.some(x=>x.hasAttackedThisTurn))?0:(u.remainingMove??u.move)}/${u.move}, 공격:${u.isSummonTurn?0:getUnitRemainingAttacks(u)}/${getUnitAttackLimit(u)})`).join(' · ');
            panel.innerHTML=`<span><b>스웜 ${cell.units.length}마리:</b> ${names}${cell.units.some(u=>u.hasAttackedThisTurn)?' · 공격 후 이동 불가':''}</span>`;
        } else if(cell.type==='base_p1'||cell.type==='base_p2') {
            const p=cell.type==='base_p1'?p1:p2; panel.innerHTML=`<span><b>P${cell.type==='base_p1'?1:2} 본진</b> · 체력 ${Math.max(0,p.hp)}/3</span>`;
        } else panel.innerHTML=`<span>위치: (${r}, ${c}) | ${cell.type}${cell.createdBy?` · P${cell.createdBy}가 놓은 땅`:''}${cell.fortified?' · 강화된 땅':''}</span>`;
    }

    function checkWinConditions() {
        if (window.dttWatch?.active()) return;
        if(p1.hp<=0) { logMessage('P1 본진 파괴. P2 승리!','sys'); alert('🔴 P2 승리!'); switchScreen('main-menu'); }
        else if(p2.hp<=0) { logMessage('P2 본진 파괴. P1 승리!','sys'); alert('🔵 P1 승리!'); switchScreen('main-menu'); }
    }

    function actionRollDice() {
        if(hasActedThisTurn||phase!=='action') return;
        const p=getActivePlayerObject();
        if(p.lastActionWasDice||p.stars>=8) { updateActionButtons(); return; }
        closeAllModals(); const modal=document.getElementById('dice-modal'),face=document.getElementById('dice-rolling-face'),result=document.getElementById('dice-result-text');
        modal.style.display='flex'; const faces=['⚀','⚁','⚂','⚃','⚄','⚅']; let count=0;
        const interval=setInterval(()=>{
            face.innerText=faces[Math.floor(window.dttPresentationRandom()*6)]; count++;
            if(count>6) {
                clearInterval(interval); const roll=Math.floor(Math.random()*6)+1,gained=calculateDiceStarGain(roll);
                face.innerText=faces[roll-1]; result.innerText=`주사위 ${roll} → +${gained}⭐`;
                setTimeout(()=>{modal.style.display='none';p.stars=Math.min(8,p.stars+gained);p.lastActionWasDice=true;finishActionAndAutoTransition(`[주사위] 눈:${roll} → +${gained}⭐`,true);},450);
            }
        },50);
    }

    // AI: selects legal, high-level affordable summons; otherwise expands its territory strategically.
    function getAIValidNetPlacement(shapeList,player,purpose='pathOnly') {
        const candidates=[];
        for(let r=0;r<10;r++) for(let c=0;c<8;c++) for(let si=0;si<shapeList.length;si++) for(let rot=0;rot<4;rot++) {
            const shape=getRotatedShape(shapeList[si].shape,rot);
            const v=checkNetValidityDetailed(r,c,shape,{purpose}); if(!v.isValid) continue;
            const enemyDistance=(player===2?9-r:r);
            const centerPenalty=Math.abs(c-3.5);
            // Favor the front line while preserving anchor connectivity.
            const score=purpose==='pathOnly' ? enemyDistance*5+centerPenalty : enemyDistance*2+centerPenalty;
            candidates.push({r,c,si,rot,shape,score,net:shapeList[si]});
        }
        candidates.sort((a,b)=>a.score-b.score);
        return candidates;
    }
    function getAIInstantCells(player,monster=null) {
        const out=[];
        for(let r=0;r<10;r++) for(let c=0;c<8;c++) {
            const cell=board[r][c];
            if(cell.type!=='path'||!territoryContains(r,player)||getStraightDistanceFromBase(r,c,player)>2) continue;
            if(cell.createdBy!==player && cell.createdBy!=null) continue;
            if(cell.units.length>=3||cell.units.some(u=>u.owner!==player)) continue;
            if(monster && cell.units.some(u=>getStackIdentity(u)!==getStackIdentity(monster))) continue;
            out.push({r,c});
        }
        return out;
    }
    function getLegalSummonOptions(player,stars) {
        const opts=[];
        for(const m of MONSTER_TYPES) {
            if(m.cost>stars) continue;
            if(m.level>=4) {const st=uniqueMonsterStates[m.name]; if(st&&(st.isAlive||st.cooldown>0)) continue;}
            let method='net',placement=null;
            if(m.level<=2) {
                const inst=getAIInstantCells(player,m);
                if(inst.length) {method='instant';placement=inst[0];}
            }
            if(!placement) {
                const nets=getAIValidNetPlacement(OFFICIAL_CUBE_NETS,player,'summon');
                if(nets.length) {method='net';placement=nets[0];}
            }
            if(placement) opts.push({monster:m,method,placement,score:m.level*100 + getMonsterBaseStatScore(m)});
        }
        opts.sort((a,b)=>b.score-a.score);
        return opts;
    }
    function placeAINetPath() {
        const options=getAIValidNetPlacement(OFFICIAL_CUBE_NETS,2,'pathOnly');
        if(!options.length) return false;
        const best=options[0];
        const coords=best.shape.map(o=>({r:best.r+o.r,c:best.c+o.c}));
        markNewPathCells(coords,2);
        logMessage(`[AI 전개도 확장] ${best.net.name} · 앵커 (${best.r},${best.c}) · 6칸 생성`,2);
        return true;
    }
    function placeAISinglePath() {
        const options=[];
        for(let r=1;r<=4;r++) for(let c=0;c<8;c++) {
            const cell=board[r][c]; if(cell.type!=='empty') continue;
            const connected=NEIGHBORS4.some(n=>{const rr=r+n.r,cc=c+n.c;if(rr<0||rr>=10||cc<0||cc>=8)return false;const x=board[rr][cc];return (x.type==='path'&&(x.createdBy===2||x.createdBy==null))||x.type==='base_p2';});
            if(connected) options.push({r,c,score:r*10-Math.abs(c-3.5)});
        }
        options.sort((a,b)=>b.score-a.score);
        if(!options.length) return false;
        const best=options[0]; markNewPathCells([{r:best.r,c:best.c}],2);
        logMessage(`[AI 길 확장] (${best.r},${best.c})`,2); return true;
    }
    function runAITurn() {
        if(!isAI||currentPlayer!==2||phase!=='action') return;
        logMessage('AI가 필드와 소환 가능성을 검토합니다…',2);
        setTimeout(()=>{
            const ai=p2;
            const options=getLegalSummonOptions(2,ai.stars);
            if(options.length) {
                const best=options[0],m=best.monster;
                const u={...m,owner:2,attacks:m.attacks??1,remainingAttacks:m.attacks??1,remainingMove:m.move,hasMovedThisTurn:false,hasAttackedThisTurn:false,actionUsedThisTurn:false,isSummonTurn:true,baseAttackUsedThisTurn:false};
                if(best.method==='instant') {
                    const cell=board[best.placement.r][best.placement.c];
                    if(canStackUnitsIntoCell(cell,[u],2)) {
                        ai.stars-=m.cost;cell.units.push(u);if(m.level>=4)uniqueMonsterStates[m.name]={isAlive:true,cooldown:0};
                        finishActionAndAutoTransition(`[AI 소환] Lv.${m.level} ${m.name} · 즉시 소환 (⭐${m.cost})`);
                    } else { if(!placeAISinglePath()) placeAINetPath(); finishActionAndAutoTransition('[AI 확장] 합법적인 소환 칸이 없어 필드 확장'); }
                } else {
                    const shapeList=OFFICIAL_CUBE_NETS;
                    const placements=getAIValidNetPlacement(shapeList,2,'summon');
                    const place=placements[0];
                    if(place) {
                        const coords=place.shape.map(o=>({r:place.r+o.r,c:place.c+o.c})); markNewPathCells(coords,2);
                        ai.stars-=m.cost;board[place.r][place.c].units.push(u);if(m.level>=4)uniqueMonsterStates[m.name]={isAlive:true,cooldown:0};
                        finishActionAndAutoTransition(`[AI 전개도 소환] Lv.${m.level} ${m.name} · 시작 면 앵커 (${place.r},${place.c}) · ⭐${m.cost}`);
                    } else { placeAISinglePath()||placeAINetPath(); finishActionAndAutoTransition('[AI 확장] 합법적인 소환 전개도가 없어 길 확장'); }
                }
            } else if(!ai.lastActionWasDice && ai.stars<8 && ai.stars<5) {
                const roll=Math.floor(Math.random()*6)+1,gained=calculateDiceStarGain(roll);ai.stars=Math.min(8,ai.stars+gained);ai.lastActionWasDice=true;
                finishActionAndAutoTransition(`[AI 주사위] 눈:${roll} → +${gained}⭐`,true);
            } else {
                const pathDone=placeAISinglePath();
                const netDone=pathDone?false:placeAINetPath();
                if(!pathDone&&!netDone) logMessage('[AI] 합법적인 확장 칸이 없어 행동을 넘깁니다.',2);
                finishActionAndAutoTransition(pathDone?'[AI 길 확장] 전선을 전진시킵니다.':netDone?'[AI 전개도 확장] 연결된 땅을 추가합니다.':'[AI 대기] 가능한 자원 행동 없음');
            }
            setTimeout(()=>{ if(phase==='combat'&&currentPlayer===2&&p1.hp>0&&p2.hp>0) {runAICombatPhase(); if(phase==='combat'&&currentPlayer===2&&p1.hp>0&&p2.hp>0) { if(!hasAnyCombatActions(2)) logMessage('P2: 가능한 이동·공격이 없어 AI 전투 턴을 자동 종료합니다.','sys'); endCombatPhase(); }} },850);
        },350);
    }
    function runAICombatPhase() {
        if(!isAI||currentPlayer!==2||phase!=='combat') return;
        const enemyBase={r:9,cs:[3,4]};
        const allUnits=[]; for(let r=0;r<10;r++) for(let c=0;c<8;c++) for(const u of [...(board[r][c].units||[])]) if(u.owner===2&&!u.isSummonTurn) allUnits.push(u);
        const unitPos=(unit)=>{for(let r=0;r<10;r++)for(let c=0;c<8;c++)if(board[r][c].units.includes(unit))return {r,c};return null;};
        const attackBest=(unit,pos)=>{
            const src=board[pos.r][pos.c];
            const targets=[];
            for(let r=0;r<10;r++)for(let c=0;c<8;c++){
                const t=board[r][c],d=Math.abs(r-pos.r)+Math.abs(c-pos.c); if(d===0||d>unit.range)continue;
                if(t.type==='base_p1'&&!src.units.some(x=>x.baseAttackUsedThisTurn)) targets.push({r,c,score:1000});
                else if(t.units?.some(x=>x.owner===1)) {const def=t.units.find(x=>x.owner===1);targets.push({r,c,score:500+(unit.atk-def.def)*5+(def.hp<=unit.atk-def.def?100:0)});}
            }
            targets.sort((a,b)=>b.score-a.score);return targets[0]||null;
        };
        for(const unit of allUnits) {
            let pos=unitPos(unit); if(!pos||unit.isSummonTurn)continue;
            // Use any attacks currently available before moving, preferring kills and then the base.
            let target=attackBest(unit,pos);
            if(target&&getUnitRemainingAttacks(unit)>0) {
                while(target&&getUnitRemainingAttacks(unit)>0) {
                    resolveUnitAttack(unit,pos.r,pos.c,target.r,target.c,2);
                    if(p1.hp<=0) return;
                    pos=unitPos(unit);if(!pos)break;target=attackBest(unit,pos);
                }
                continue;
            }
            // If no attack is possible, move the indivisible swarm toward a position with an attack opportunity.
            const src=board[pos.r][pos.c];
            if(unit.hasAttackedThisTurn||src.units.some(x=>x.hasAttackedThisTurn)||unit.hasMovedThisTurn||unit.remainingMove<=0) continue;
            const candidates=[];
            for(let r=0;r<10;r++)for(let c=0;c<8;c++){
                if(board[r][c].type!=='path'||board[r][c].units.length)continue;
                const d=getPathDistance(pos.r,pos.c,r,c);if(d<=0||!Number.isFinite(d)||d>unit.remainingMove)continue;
                let attackPotential=0;
                for(let tr=0;tr<10;tr++)for(let tc=0;tc<8;tc++){
                    const t=board[tr][tc],dist=Math.abs(tr-r)+Math.abs(tc-c);
                    if(dist<=unit.range&&dist>0&&(t.type==='base_p1'||t.units?.some(x=>x.owner===1))) attackPotential=1;
                }
                const distanceToBase=Math.min(...enemyBase.cs.map(bc=>Math.abs(r-enemyBase.r)+Math.abs(c-bc)));
                const oldDistance=Math.min(...enemyBase.cs.map(bc=>Math.abs(pos.r-enemyBase.r)+Math.abs(pos.c-bc)));
                const score=attackPotential*1000+(oldDistance-distanceToBase)*10-d*0.2-distanceToBase;
                candidates.push({r,c,d,score});
            }
            candidates.sort((a,b)=>b.score-a.score);
            if(candidates.length&&candidates[0].score>-50) {
                const to=candidates[0],stack=src.units.splice(0,src.units.length);
                stack.forEach(x=>{x.remainingMove=Math.max(0,(x.remainingMove??x.move)-to.d);x.hasMovedThisTurn=true;});
                board[to.r][to.c].units.push(...stack);
                logMessage(`🤖 AI 이동: ${stack.length>1?`스웜 ${stack.length}마리` : unit.name} → (${to.r},${to.c}), ${to.d}칸`,2);
                renderBoard();
                pos={r:to.r,c:to.c};target=attackBest(unit,pos);
                while(target&&getUnitRemainingAttacks(unit)>0) {resolveUnitAttack(unit,pos.r,pos.c,target.r,target.c,2);if(p1.hp<=0)return;pos=unitPos(unit);if(!pos)break;target=attackBest(unit,pos);}
            }
        }
        updateHUD();renderBoard();
    }


    function getAllAnchoredNets(shapeList) {
        const rooted=[];
        shapeList.forEach(net=>net.shape.forEach((face,idx)=>{
            const shape=net.shape.map(p=>({r:p.r-face.r,c:p.c-face.c}));
            rooted.push({name:`${net.name} · 시작 면 ${idx+1}`,shape});
        }));
        return rooted;
    }
    function getAIValidNetPlacement(shapeList,player,purpose='pathOnly') {
        const candidates=[];
        const rooted=getAllAnchoredNets(shapeList);
        for(let r=0;r<10;r++) for(let c=0;c<8;c++) for(let si=0;si<rooted.length;si++) for(let rot=0;rot<4;rot++) {
            const shape=getRotatedShape(rooted[si].shape,rot);
            const validity=checkNetValidityDetailed(r,c,shape,{purpose}); if(!validity.isValid) continue;
            const enemyDistance=player===2?9-r:r;
            const centerPenalty=Math.abs(c-3.5);
            const score=purpose==='pathOnly'?enemyDistance*5+centerPenalty:enemyDistance*2+centerPenalty;
            candidates.push({r,c,si,rot,shape,score,net:rooted[si]});
        }
        candidates.sort((a,b)=>a.score-b.score);
        return candidates;
    }
    function getLegalSummonOptions(player,stars) {
        const opts=[];
        const netPlacements=getAIValidNetPlacement(OFFICIAL_CUBE_NETS,player,'summon');
        for(const m of MONSTER_TYPES) {
            if(m.cost>stars) continue;
            if(m.level>=4) { const st=uniqueMonsterStates[m.name]; if(st&&(st.isAlive||st.cooldown>0)) continue; }
            let method='net',placement=null;
            if(m.level<=2) {
                const inst=getAIInstantCells(player,m);
                if(inst.length) { method='instant'; placement=inst[0]; }
            }
            if(!placement&&netPlacements.length) { method='net'; placement=netPlacements[0]; }
            if(placement) opts.push({monster:m,method,placement,score:m.level*100+getMonsterBaseStatScore(m)});
        }
        opts.sort((a,b)=>b.score-a.score); return opts;
    }
    function rotateNet() {
        currentNetRotation=(currentNetRotation+1)%4;
        document.getElementById('rot-angle').innerText=(currentNetRotation*90)+'°';
        if(hoveredCell && ['net_path_only_select','place_path_select','mininet_summon_select'].includes(phase)) showCubeNetPreview(hoveredCell.r,hoveredCell.c);
        renderBoard();
    }

    function startGame(vsAI,diff) {
        isAI=vsAI; aiDifficulty=diff;
        p1={stars:0,hp:3,def:1,destroyCooldown:0,lastActionWasDice:false};
        p2={stars:0,hp:3,def:1,destroyCooldown:0,lastActionWasDice:false};
        currentPlayer=1; phase='action'; hasActedThisTurn=false; uniqueMonsterStates={};
        selectedUnitIndex=null; selectedUnitCell=null; activeCombatMode=null; pendingSummonData=null;
        destroySelection=[]; lastCreatedCells=[]; hoveredCell=null; autoEndScheduled=false; netPickerStage='shape';
        closeAllModals(); initBoard();
        document.getElementById('game-log').innerHTML='';
        document.getElementById('action-controls').style.display='flex';
        document.getElementById('combat-controls').style.display='none';
        document.getElementById('rotation-panel').style.display='none';
        document.getElementById('destroy-selection-panel').style.display='none';
        document.getElementById('combat-selection-bar').style.display='none';
        document.getElementById('btn-back-summon-settings').style.display='inline-block';
        renderBoard(); updateHUD(); switchScreen('game-screen');
        logMessage(`게임 시작 (P1 차례 | AI: ${vsAI?diff.toUpperCase():'없음'}) · v1.10.26`,'sys');
    }


    // ===== v1.7.0: unified rules, 60-monster roster, swarm economy and battle refinements =====
    let currentNetFlip = false;
    let preserveLevel4InstantFlag = false;
    let currentRosterFilter = 1;

    // The canonical 11 free hexominoes that fold into a cube. Each anchor is at (0,0).
    OFFICIAL_CUBE_NETS.splice(0, OFFICIAL_CUBE_NETS.length,
        {name:'십자 날개형',shape:[{r:0,c:-1},{r:0,c:0},{r:0,c:1},{r:1,c:0},{r:2,c:0},{r:3,c:0}]},
        {name:'엇갈린 팔자형',shape:[{r:0,c:-1},{r:0,c:0},{r:0,c:1},{r:1,c:1},{r:1,c:2},{r:1,c:3}]},
        {name:'갈래 계단형',shape:[{r:-1,c:-1},{r:-1,c:0},{r:0,c:0},{r:0,c:1},{r:0,c:2},{r:1,c:0}]},
        {name:'꺾인 사슬형',shape:[{r:-1,c:-2},{r:-1,c:-1},{r:0,c:-1},{r:0,c:0},{r:0,c:1},{r:1,c:0}]},
        {name:'지그재그 사슬형',shape:[{r:0,c:-1},{r:0,c:0},{r:1,c:0},{r:1,c:1},{r:1,c:2},{r:2,c:2}]},
        {name:'T자 갈래형',shape:[{r:-1,c:-1},{r:-1,c:0},{r:0,c:0},{r:0,c:1},{r:1,c:0},{r:2,c:0}]},
        {name:'계단 굴곡형',shape:[{r:0,c:-1},{r:0,c:0},{r:1,c:0},{r:1,c:1},{r:2,c:1},{r:2,c:2}]},
        {name:'긴 갈고리형',shape:[{r:-2,c:-1},{r:-2,c:0},{r:-1,c:0},{r:0,c:0},{r:0,c:1},{r:1,c:0}]},
        {name:'끝가지 굴절형',shape:[{r:0,c:-1},{r:0,c:0},{r:1,c:0},{r:2,c:0},{r:3,c:0},{r:3,c:1}]},
        {name:'비대칭 십자형',shape:[{r:-1,c:0},{r:0,c:-1},{r:0,c:0},{r:0,c:1},{r:0,c:2},{r:1,c:0}]},
        {name:'두갈래 T자형',shape:[{r:-1,c:0},{r:0,c:-1},{r:0,c:0},{r:0,c:1},{r:0,c:2},{r:1,c:1}]}
    );

    const EXTRA_MONSTERS_V170 = [
      {level:1,name:'이끼모자 정찰꾼',icon:'🍄',atk:1,def:0,move:2,range:1,role:'기동 정찰'},
      {level:1,name:'주머니돌 투척꾼',icon:'🪃',atk:2,def:0,move:1,range:2,role:'단거리 투척'},
      {level:1,name:'처마밑 박쥐',icon:'🦇',atk:2,def:0,move:2,range:1,role:'고기동 근접'},
      {level:1,name:'변경 견습 사냥꾼',icon:'🪶',atk:2,def:0,move:1,range:2,role:'초보 원거리'},
      {level:2,name:'가시활 고블린',icon:'🏹',atk:3,def:0,move:1,range:2,role:'궁수'},
      {level:2,name:'갱도 코볼트 창병',icon:'🔱',atk:3,def:0,move:2,range:1,role:'창병'},
      {level:2,name:'진흙등 두꺼비',icon:'🐸',atk:2,def:0,move:1,range:1,role:'버티기형'},
      {level:2,name:'소매칼 투척도적',icon:'🪃',atk:2,def:0,move:2,range:2,role:'기동 투척'},
      {level:3,name:'잿갈기 늑대기수',icon:'🐺',atk:4,def:0,move:3,range:1,role:'돌격 기병'},
      {level:3,name:'실반 숲지기 궁수',icon:'🌲',atk:3,def:0,move:2,range:2,role:'궁수'},
      {level:3,name:'잿불날개 박쥐',icon:'🦇',atk:4,def:0,move:3,range:1,role:'기동 돌격'},
      {level:4,name:'발트하펜 계약창병',icon:'🔱',atk:5,def:0,move:2,range:1,role:'근접 창병'},
      {level:4,name:'드워프 쇠활사수',icon:'🎯',atk:4,def:0,move:2,range:3,role:'정밀 사격'},
      {level:4,name:'로스반트 큰방패병',icon:'🛡️',atk:3,def:1,move:1,range:1,role:'방어 특화'},
      {level:5,name:'바위등 바실리스크',icon:'🦎',atk:5,def:0,move:2,range:1,role:'근접 맹수'},
      {level:5,name:'실반 무쇠곰',icon:'🐻',atk:4,def:1,move:2,range:1,role:'방어 특화'},
      {level:5,name:'아쉬란 바람사수',icon:'🌪️',atk:4,def:0,move:3,range:2,role:'기동 사격'},
      {level:6,name:'실반 룬지기',icon:'🔮',atk:5,def:1,move:2,range:2,role:'지원 마법사'},
      {level:6,name:'드워프 뿔방패병',icon:'🐲',atk:4,def:2,move:2,range:1,role:'방어 특화'},
      {level:6,name:'철엄니 코끼리기병',icon:'🐘',atk:7,def:1,move:2,range:1,role:'충격 기병'},
      {level:6,name:'실반 달그늘 궁수',icon:'🌑',atk:6,def:1,move:2,range:3,role:'마법 사수'},
      {level:7,name:'드워프 강철파수꾼',icon:'🗿',atk:5,def:4,move:1,range:1,role:'전설 방어 특화'},
      {level:7,name:'로스반트 용비늘 기사',icon:'🐲',atk:6,def:2,move:2,range:1,role:'중방어 기병'},
      {level:7,name:'흉터가죽 트롤',icon:'🧌',atk:7,def:1,move:2,range:1,role:'강습 전사'},
      {level:7,name:'드워프 성벽깨미',icon:'🪨',atk:5,def:1,move:1,range:4,role:'공성 투석'},
      {level:8,name:'금강주먹 골렘',icon:'🗿',atk:5,def:4,move:1,range:1,role:'전설 방어 특화'},
      {level:8,name:'실반 고룡 방패기사',icon:'🛡️',atk:6,def:3,move:2,range:1,role:'용비늘 방어 특화'},
      {level:8,name:'드워프 거석 투석기',icon:'🪨',atk:6,def:1,move:1,range:4,role:'장거리 투석'},
      {level:8,name:'검은갑주 집행자',icon:'🕳️',atk:8,def:1,move:2,range:1,role:'공격 특화'},
      {level:9,name:'태고불꽃의 지배자',icon:'🔥',atk:9,def:1,move:2,range:2,role:'최상위 화염 전사'}
    ];
    EXTRA_MONSTERS_V170.forEach(m=>MONSTER_TYPES.push({...m,hp:1,maxHp:1,cost:m.level,attacks:1}));
    // Elite defenses: Lv.6 total DEF max 3, Lv.7+ max 4; the first point is free in the budget.
    for (const [name,def] of [['이끼바위 골렘',2],['로스반트 철갑기병',2],['벨마르 서약성기사',2],['드워프 강철파수꾼',4],['금강주먹 골렘',4],['실반 고룡 방패기사',3]]) {
      const found=MONSTER_TYPES.find(m=>m.name===name); if(found) found.def=def;
    }

    function getMonsterBudgetMultiplier(level) { return level===1?5:level===2?4.5:level===3?4.3:3.4; }
    function getMonsterBudgetScore(monster) {
        const defCost=monster.level>=6?Math.max(0,monster.def-1)*2:monster.def*2;
        return monster.hp+monster.atk+defCost+(monster.move-1)+monster.range;
    }
    function getMonsterBudgetText(monster) {
        return `${getMonsterBudgetScore(monster)} / 기준 ${Math.round(monster.level*getMonsterBudgetMultiplier(monster.level))} (×${getMonsterBudgetMultiplier(monster.level)})`;
    }
    function isDefenseSpecialist(m) { return /골렘|방패|철갑|중장갑|수호병|곰|기사|갑각|골갑|용비늘/.test(m.name) || /방어 특화|전설 방어|중방어/.test(m.role||''); }
    function isRangedConcept(m) { return /궁수|사수|저격|투척|투석|화포|마도|사제|정령|마법|드래곤킨|용혈|용장군|용군주|군주/.test(`${m.name} ${m.role||''}`); }
    function rebalanceMonsterRoster() {
      for (const m of MONSTER_TYPES) {
        m.cost=m.level; m.move=Math.max(1,Math.round(m.move||1)); m.attacks=Math.max(1,Math.round(m.attacks||1));
        if (m.level<=3) m.def=0;
        else if (m.level<=5) m.def=isDefenseSpecialist(m)?1:0;
        else {
          if (m.def<1) m.def=1;
          const maxDef=m.level===6?3:4;
          m.def=Math.min(maxDef,Math.max(1,Math.round(m.def||1)));
        }
        // Keep ordinary weapons close-range; three-cell reach is uncommon and four is siege-grade.
        if (/공성|투석|화포|발리스타|드워프 거석 투석기/.test(`${m.name} ${m.role||''}`)) m.range=4;
        else if (/저격|석궁|아르케니아 잿불술사|실반 귀족 궁수|실반 달그늘 궁수/.test(`${m.name} ${m.role||''}`)) m.range=3;
        else if (isRangedConcept(m)) m.range=Math.min(2,Math.max(2,Math.round(m.range||2)));
        else m.range=1;
        m.range=Math.max(1,Math.min(4,m.range));
        const target=Math.round(m.level*getMonsterBudgetMultiplier(m.level));
        const minDef=m.level>=6?1:0;
        let defBudget=m.level>=6?Math.max(0,m.def-minDef)*2:m.def*2;
        while (true) {
          let hp=target-m.atk-defBudget-(m.move-1)-m.range;
          if(hp>=1) {m.hp=hp;break;}
          if(m.move>1) m.move--;
          else if(m.atk>1) m.atk--;
          else if(m.range>1) m.range--;
          else if(m.def>minDef) {m.def--; defBudget=m.level>=6?Math.max(0,m.def-minDef)*2:m.def*2;}
          else {m.atk=1;m.hp=1;break;}
        }
        m.maxHp=m.hp; m.description=m.description||m.role||'기본 전투형';
      }
    }
    const LEGACY_MONSTER_ROLES = {
      '녹슨창 해골병':'기본 근접 보병', '골목길 풋내기 도적':'고화력·저체력 기습형', '이슬방울 슬라임':'저레벨 버티기형',
      '녹슨칼 고블린':'검을 쓰는 근접 전투원', '끈적늪 슬라임':'산성 근접형', '들개 무리궁수':'기동 궁수',
      '뼈활 오크궁수':'힘 중심 궁수', '철니 멧돼지전사':'충격 돌격형', '검은등 독거미':'기동 근접 야수', '아쉬란 길잡이':'기동 정찰형',
      '검은망토 암살자':'고화력 근접 검은망토 암살자', '철갑 병사':'방어 특화 보병', '숲바람 정령':'마법 생명체',
      '그늘송곳니 늑대':'고기동 근접 야수', '독가시 전사':'독침 근접 전사', '드워프 성문 골렘':'방어 특화 골렘',
      '늪비늘 창전사':'균형형 근접 전사', '미궁뿔 황소전사':'강타형 근접 전사', '실반 바람 독수리':'고기동 정찰형',
      '서리등 땅벌레':'고체력 근접 괴수', '아르케니아 전투술사':'마법 공격형', '깃발엄니 오크족장':'지휘관형 근접 전사',
      '검은서약 기사':'중갑 근접 기사', '이끼바위 골렘':'중방어 골렘', '쌍도끼 트롤':'강습형 근접 전사',
      '아르케니아 잿불술사':'광역이 아닌 장거리 화염술사', '로스반트 철갑기병':'중방어 기병',
      '벨마르 서약성기사':'방어 특화 성기사', '실반 귀족 궁수':'고기동 원거리 기습 궁수', '지옥불 용군주':'고급 화염 괴수'
    };
    for (const m of MONSTER_TYPES) if(!m.role && LEGACY_MONSTER_ROLES[m.name]) m.role=LEGACY_MONSTER_ROLES[m.name];
    rebalanceMonsterRoster();

    // A cell's permitted swarm size depends on its level. Lv.1 and Lv.2 may mix names within the same level.
    function getSwarmLimit(unitOrLevel) { const lv=typeof unitOrLevel==='number'?unitOrLevel:unitOrLevel.level; return lv===1?5:lv===2?4:3; }
    function canStackUnitsIntoCell(cell,newUnits,player=currentPlayer) {
      if(!newUnits?.length || newUnits.some(u=>u.owner!==player)) return false;
      const level=newUnits[0].level;
      if(newUnits.some(u=>u.level!==level)) return false;
      const sameLevelLow=level<=2;
      const id=u=>`${u.level}:${u.name}`;
      if(!sameLevelLow && newUnits.some(u=>id(u)!==id(newUnits[0]))) return false;
      if(!cell.units?.length) return newUnits.length<=getSwarmLimit(level);
      if(cell.units.some(u=>u.owner!==player||u.level!==level)) return false;
      if(!sameLevelLow && cell.units.some(u=>id(u)!==id(newUnits[0]))) return false;
      return cell.units.length+newUnits.length<=getSwarmLimit(level);
    }
    function calculateSummonCost(monster,count) {
      const raw=monster.cost*count;
      // Lv.4 two-unit swarm: fixed 1-star discount (8 -> 7), preserving its small-batch identity.
      if(monster.level===4 && count===2) return Math.max(1,raw-1);
      // Other multi-unit batches receive the standard 25% discount rounded to the nearest whole star.
      // Single summons are unchanged; never let a discounted batch cost less than 1 star.
      const discounted=count>1?Math.max(1,Math.round(raw*0.75)):raw;
      return discounted+(count===4?monster.level:0);
    }
    function canStreetThrowerStackMoveAfterAttack(cellOrUnits) {
      const units=Array.isArray(cellOrUnits)?cellOrUnits:(cellOrUnits?.units||[]);
      return units.length>0 && units.every(u=>u.name==='주머니돌 투척꾼') && units.some(u=>u.hasAttackedThisTurn) && units.some(u=>Number(u.remainingMove??u.move)>0);
    }
    function getStackRemainingMove(cell) {
      if(!cell?.units?.length) return 0;
      return Math.min(...cell.units.map(u=>u.remainingMove??u.move));
    }
    function hasBeenSummoned(m) { return !!uniqueMonsterStates[m.name]?.hasBeenSummoned; }
    function markMonsterSummoned(units) { for(const u of units) uniqueMonsterStates[u.name]={hasBeenSummoned:true,isAlive:true,cooldown:0}; }
    function filterSummonMonsterByLevel() {
      const levelSelect=document.getElementById('summon-level-filter');
      currentRosterFilter=parseInt(levelSelect?.value||'1');
      const select=document.getElementById('summon-monster-select'); if(!select) return;
      const previous=select.value; select.innerHTML='';
      MONSTER_TYPES.forEach((m,idx)=>{ if(m.level!==currentRosterFilter||hasBeenSummoned(m)) return; const op=document.createElement('option');op.value=String(idx);op.textContent=`${m.name} (⭐${m.cost})${m.role?' · '+m.role:''}`;select.appendChild(op); });
      if([...select.options].some(o=>o.value===previous)) select.value=previous;
      if(!select.options.length) { const op=document.createElement('option');op.value='';op.textContent='이 레벨에서 아직 소환 가능한 몬스터가 없습니다';op.disabled=true;select.appendChild(op); }
      updateSummonMethodOptions(); updateSummonCountOptions(); updateSummonCostPreview();
    }
    function updateSummonMethodOptions() {
      const select=document.getElementById('summon-monster-select'), method=document.getElementById('summon-method-select'); if(!select||!method) return;
      const m=MONSTER_TYPES[parseInt(select.value)]; if(!m) return;
      const opts=[];
      if(m.level<=4) opts.push({v:'instant',t:'기존 길 위에 즉시 소환 (Lv.1~4, Lv.4도 자원이 충분하면 연속 사용 가능)'});
      if(m.level===5) opts.push({v:'mininet',t:'간이 전개도 소환 (개척력 4)'});
      opts.push({v:'net',t:'정육면체 전개도 소환 (전체 레벨 가능)'});
      method.innerHTML=opts.map(o=>`<option value="${o.v}">${o.t}</option>`).join('');
      method.value=m.level<=4?'instant':m.level===5?'mininet':'net';
    }
    function updateSummonCountOptions() {
      const sel=document.getElementById('summon-monster-select'), count=document.getElementById('summon-count-select'); if(!sel||!count) return;
      const m=MONSTER_TYPES[parseInt(sel.value)]; if(!m) return;
      const max=Math.min(m.level===1?5:4,getSwarmLimit(m.level)); const old=parseInt(count.value||'1');
      count.innerHTML=Array.from({length:max},(_,i)=>{const n=i+1;return `<option value="${n}">${n}마리${m.level===1&&n===5?' (별 5개 · 할인 없음)':m.level===2&&n===4?' (15% 할인 · ⭐7)':m.level===3&&n===3?' (15% 할인)':n>1?' (스웜 할인 적용)':''}</option>`;}).join('');
      count.value=String(Math.min(max,old));
    }
    function initRosterTable() {
      const table=document.getElementById('roster-table-content'); if(!table) return;
      table.innerHTML='<tr><th>레벨/비용</th><th>이름·역할</th><th>HP/ATK/DEF</th><th>MOV/RNG</th><th>예산 점수</th><th>소환 상태</th></tr>';
      for(let level=1;level<=9;level++) {
        const header=document.createElement('tr');header.innerHTML=`<td colspan="6" style="background:#172554;color:#93c5fd;font-weight:bold">레벨 ${level} · ${MONSTER_TYPES.filter(m=>m.level===level).length}종</td>`;table.appendChild(header);
        MONSTER_TYPES.filter(m=>m.level===level).forEach(m=>{
          const st=uniqueMonsterStates[m.name]; const status=st?.hasBeenSummoned?'<span style="color:#f87171">이미 소환됨 · 재소환 불가</span>':'<span style="color:#4ade80">미채용</span>';
          const tr=document.createElement('tr');tr.innerHTML=`<td>Lv.${m.level} (⭐${m.cost})</td><td>${window.dttPiece(m)} ${m.name}<br><span style="color:#94a3b8">${m.role||m.description||'기본 전투형'}</span></td><td>❤️${m.hp} / ⚔️${m.atk} / 🛡️${m.def}</td><td>👟${m.move} / 🎯${m.range}</td><td>${getMonsterBudgetText(m)}</td><td>${status}</td>`;table.appendChild(tr);
        });
      }
      filterSummonMonsterByLevel();
    }
    function updateSummonCostPreview() {
      const select=document.getElementById('summon-monster-select'); if(!select||!select.options.length) return;
      const m=MONSTER_TYPES[parseInt(select.value)]; if(!m) return;
      const count=parseInt(document.getElementById('summon-count-select')?.value||'1');
      const cost=calculateSummonCost(m,count);
      const card=document.getElementById('summon-monster-card-preview');
      if(card) card.innerHTML=`<div style="display:flex;align-items:center;gap:10px"><span style="font-size:26px">${window.dttPiece(m)}</span><div><b style="color:#38bdf8">[Lv.${m.level}] ${m.name}</b><br><span style="font-size:12px;color:#cbd5e1">❤️ HP:${m.hp} | ⚔️ ATK:${m.atk} | 🛡️ DEF:${m.def} | 👟 MOV:${m.move} | 🎯 RNG:${m.range}</span><br><span style="font-size:11px;color:#cbd5e1">역할: ${m.role||m.description||'기본 전투형'} · 예산: ${getMonsterBudgetText(m)}</span></div></div>`;
      const preview=document.getElementById('summon-cost-preview'); if(preview) preview.innerHTML=`선택: <b>Lv.${m.level} ${m.name}</b> × <b>${count}마리</b> | 총 비용: <b style="color:#fbbf24;font-size:15px">⭐${cost}</b><br><span style="font-size:12px;color:#94a3b8">스웜 비용 할인 포함 · 4마리는 레벨만큼 추가 소모</span>`;
    }
    function openSummonModal() {
      if(hasActedThisTurn||phase!=='action'||(isAI&&currentPlayer===2)) return;
      const p=getActivePlayerObject(); if(p.stars<1) {alert('소환할 별이 부족합니다.');return;}
      closeAllModals(); document.getElementById('summon-level-filter').value=String(currentRosterFilter||1); filterSummonMonsterByLevel();
      document.getElementById('summon-modal').style.display='flex';
    }
    function confirmSummonModal() {
      const mIdx=parseInt(document.getElementById('summon-monster-select').value),count=parseInt(document.getElementById('summon-count-select').value),method=document.getElementById('summon-method-select').value;
      const m=MONSTER_TYPES[mIdx]; if(!m) {alert('소환할 수 있는 몬스터를 먼저 선택하세요.');return;}
      const p=getActivePlayerObject();
      if(hasBeenSummoned(m)) {alert(`${m.name}은(는) 이미 이 게임에서 소환되어 재소환할 수 없습니다.`);return;}
      if(count>getSwarmLimit(m.level)||count>(m.level===1?5:4)) {alert(`이 레벨의 한 번 소환 한도는 ${Math.min(m.level===1?5:4,getSwarmLimit(m.level))}마리입니다.`);return;}
      const cost=calculateSummonCost(m,count);
      /* Lv.4 instant summon may be repeated when resources and placement allow. */
      const methodAllowed=window.v120AllowedSummonMethod(cost,count,method);
      if(!methodAllowed) {alert('소환 방식은 실제 비용 구간으로 결정됩니다. 무리 소환은 방식 계산에서만 비용 1을 빼며 실제 소모량은 같습니다.');return;}
      if(!Number.isFinite(cost)||getAvailableStars(p)<cost) {alert(`별 부족: 필요 ⭐${cost}, 보유 ⭐${formatPlayerStars(p)}`);return;}
      const units=Array.from({length:count},()=>({...m,owner:currentPlayer,remainingMove:m.move,remainingAttacks:m.attacks??1,hasMovedThisTurn:false,hasAttackedThisTurn:false,actionUsedThisTurn:false,isSummonTurn:true,baseAttackUsedThisTurn:false}));
      pendingSummonData={units,method,cost,isPathOnly:false}; closeAllModals();
      if(method==='instant') {phase='instant_summon_select';document.getElementById('action-cancel-bar').style.display='flex';alert(m.level===4?'Lv.4 즉시 소환: 자원과 배치 공간이 있으면 연속 사용 가능합니다. 본진 직선거리 2칸 이내의 기존 길을 선택하세요.':'자기 필드의 기존 길 중 본진 직선거리 2칸 이내의 칸을 선택하세요.');updateHUD();renderBoard();return;}
      activeNetsList=method==='mininet'?MINI_CUBE_NETS:OFFICIAL_CUBE_NETS;selectedNetIndex=0;pendingShapeIndex=0;currentNetRotation=0;currentNetFlip=false;netPickerStage='shape';
      document.getElementById('net-back-btn').style.display='none';document.getElementById('btn-back-summon-settings').style.display='inline-block';openNetSelectorDirect();
    }
    function updateActionButtons() {
      const p=getActivePlayerObject(); const disabled=hasActedThisTurn||phase!=='action'||(isAI&&currentPlayer===2);
      const set=(id,dis,title='')=>{const el=document.getElementById(id);if(el){el.disabled=!!dis;el.title=title;}};
      const diceLocked=p.lastActionWasDice&&p.stars>0&&p.lastDiceGain>0;
      set('btn-roll',disabled||diceLocked||p.stars>=8,diceLocked?'직전 주사위에서 별을 얻었습니다. 별이 0개이거나 직전 획득량이 0일 때만 연속 굴림이 가능합니다.':p.stars>=8?'별이 기본 최대치(8)에 도달했습니다. 일반 소환력은 기본 최대 8개입니다. 본진 피격 보상은 별도 자원으로 저장됩니다.':'주사위를 굴려 별을 얻습니다.');
      set('btn-single-path',disabled,'길 생성은 액션 페이즈에 선택할 수 있습니다.');set('btn-net-path',disabled,'전개도 길 놓기는 액션 페이즈에 선택할 수 있습니다.');
      set('btn-destroy',disabled||p.destroyCooldown>0,p.destroyCooldown>0?`길 파괴는 내 턴 기준 ${p.destroyCooldown}턴 후 가능합니다.`:'길 파괴는 최대 5칸이며 선택 순서대로 상하좌우 인접해야 합니다.');
      set('btn-summon',disabled||p.stars<1,p.stars<1?'소환할 별이 부족합니다.':'몬스터 소환 설정을 엽니다.');
    }
    function updateHUD() {
      document.getElementById('p1-stars').innerText=String(p1.stars);document.getElementById('p2-stars').innerText=String(p2.stars);
      document.getElementById('p1-hp').innerText=`${Math.max(0,p1.hp)}/3`;document.getElementById('p2-hp').innerText=`${Math.max(0,p2.hp)}/3`;
      document.getElementById('p1-cd').innerText=p1.destroyCooldown;document.getElementById('p2-cd').innerText=p2.destroyCooldown;
      const banner=document.getElementById('turn-banner'),text=document.getElementById('turn-banner-text');banner.className=`turn-banner ${currentPlayer===1?'p1':'p2'}`;
      const phaseStr=phase==='action'?'액션 페이즈':(phase.includes('select')||phase==='destroy_path'?'배치/선택 중':'전투 페이즈');text.innerHTML=`⚔️ <b>${currentPlayer===1?'플레이어 1 (P1)':'플레이어 2 (P2)'}</b> 차례 (${phaseStr})`;
      document.getElementById('status-p1').classList.toggle('active-p1',currentPlayer===1);document.getElementById('status-p2').classList.toggle('active-p2',currentPlayer===2);updateActionButtons();updateCombatReadout();
    }
    function finishActionAndAutoTransition(summaryLog,isDiceAction=false) {
      hasActedThisTurn=true;const p=getActivePlayerObject();
      if(!isDiceAction){p.lastActionWasDice=false;p.lastDiceGain=0;p.lastInstantLevel4=!!preserveLevel4InstantFlag;} else {p.lastInstantLevel4=false;}
      preserveLevel4InstantFlag=false;
      document.getElementById('action-cancel-bar').style.display='none';logMessage(summaryLog,currentPlayer);updateHUD();renderBoard();
      setTimeout(()=>{phase='combat';hasActedThisTurn=false;activeCombatMode=null;selectedUnitCell=null;selectedUnitIndex=null;document.getElementById('rotation-panel').style.display='none';document.getElementById('destroy-selection-panel').style.display='none';document.getElementById('combat-selection-bar').style.display='none';document.getElementById('action-controls').style.display='none';document.getElementById('combat-controls').style.display='flex';logMessage('전투 페이즈 전환','sys');updateHUD();renderBoard();if(!(isAI&&currentPlayer===2))scheduleAutoEndIfNoCombatActions();},450);
    }
    function actionRollDice() {
      if(hasActedThisTurn||phase!=='action') return;const p=getActivePlayerObject();
      if(p.stars>=8){alert('별이 기본 최대치(8)에 도달했습니다. 일반 소환력은 기본 최대 8개입니다. 본진 피격 보상은 별도 자원으로 저장됩니다.');return;}
      const repeated=!!p.lastActionWasDice;
      if(repeated&&p.stars>0&&p.lastDiceGain>0){alert('연속 주사위는 별이 0개이거나 직전 획득량이 0일 때만 가능합니다.');return;}
      closeAllModals();const modal=document.getElementById('dice-modal'),face=document.getElementById('dice-rolling-face'),result=document.getElementById('dice-result-text');modal.style.display='flex';
      const faces=['⚀','⚁','⚂','⚃','⚄','⚅'];let count=0;const interval=setInterval(()=>{face.innerText=faces[Math.floor(window.dttPresentationRandom()*6)];if(++count>6){clearInterval(interval);const roll=Math.floor(Math.random()*6)+1,raw=calculateDiceStarGain(roll),gained=repeated?Math.max(0,raw-1):raw;face.innerText=faces[roll-1];result.innerText=`주사위 ${roll} → +${gained}⭐${repeated?' (연속 굴림 페널티 −1)':''}`;setTimeout(()=>{modal.style.display='none';p.stars=Math.min(8,p.stars+gained);p.lastActionWasDice=true;p.lastDiceGain=gained;finishActionAndAutoTransition(`[주사위] 눈 ${roll} → +${gained}⭐${repeated?' (연속 굴림 페널티 −1)':''}`,true);},550);}},50);
    }
    // v1.10.35: formal cube-net summons do not grant general summon power.
    // Kept as a no-op compatibility hook for older action handlers; any future Lv.9 special
    // ability must be implemented as a separate, explicitly specified monster effect.
    function getCurrentNetShape(shape,rot=currentNetRotation,flip=currentNetFlip) {
      let list=shape.map(p=>({r:p.r,c:flip?-p.c:p.c}));return getRotatedShape(list,rot);
    }
    function checkNetValidityDetailed(r,c,shape,options={}) {
      let fits=true,anchorTouches=false;const purpose=options.purpose||(pendingSummonData?.isPathOnly?'pathOnly':'summon');
      for(const off of shape){const nr=r+off.r,nc=c+off.c;if(nr<0||nr>=10||nc<0||nc>=8){fits=false;continue;}const t=board[nr][nc];if(t.type!=='empty')fits=false;
        if(off.r===0&&off.c===0){
          // The anchor itself must stay in this player's territory, for summons and path-only expansion alike.
          // Other footprint cells may be in enemy territory as long as they are empty.
          if(!territoryContains(nr,currentPlayer))fits=false;
          for(const n of NEIGHBORS4){const ar=nr+n.r,ac=nc+n.c;if(ar<0||ar>=10||ac<0||ac>=8)continue;const nei=board[ar][ac];
            if(nei.type==='path'||nei.type==='base_p1'||nei.type==='base_p2')anchorTouches=true;
          }
        }
      }
      return {isValid:fits&&anchorTouches,anchorTouchesOwnField:anchorTouches};
    }
    function showCubeNetPreview(r,c) {
      document.querySelectorAll('.cell').forEach(el=>el.classList.remove('preview-net','preview-anchor','preview-invalid'));
      const net=activeNetsList[selectedNetIndex];if(!net)return;const shape=getCurrentNetShape(net.shape);const v=checkNetValidityDetailed(r,c,shape,{purpose:pendingSummonData?.isPathOnly?'pathOnly':'summon'});
      shape.forEach(o=>{const nr=r+o.r,nc=c+o.c;if(nr<0||nr>=10||nc<0||nc>=8)return;const el=document.querySelector(`.cell[data-r="${nr}"][data-c="${nc}"]`);if(!el||board[nr][nc].type==='void')return;if(o.r===0&&o.c===0)el.classList.add('preview-anchor');else el.classList.add(v.isValid?'preview-net':'preview-invalid');});
    }
    function openNetSelectorDirect() {
      closeAllModals();const container=document.getElementById('net-card-container');container.innerHTML='';
      document.getElementById('net-back-btn').style.display=netPickerStage==='anchor'?'inline-block':'none';
      if(netPickerStage==='shape'){
        document.getElementById('net-modal-title').innerText=pendingSummonData?.isPathOnly?'📐 전개도 모양 선택 (땅만)':'📐 전개도 모양 선택';
        activeNetsList.forEach((net,idx)=>{const card=document.createElement('div');card.className='net-card';card.onclick=()=>selectNetShape(idx);const mini=document.createElement('div');mini.className='net-preview-mini';for(let r=-3;r<=3;r++)for(let c=-3;c<=3;c++){const part=document.createElement('div');part.className='mini-cell';if(net.shape.some(p=>p.r===r&&p.c===c))part.classList.add('active');/* 모양 선택 화면에는 시작 면을 고정하지 않습니다. */mini.appendChild(part);}card.appendChild(mini);const cap=document.createElement('span');cap.className='net-card-caption';cap.innerText=net.name;card.appendChild(cap);container.appendChild(card);});
        const msg=document.createElement('p');msg.style.cssText='grid-column:1/-1;font-size:12px;color:#cbd5e1';msg.innerText='정식 전개도는 서로 다른 유효 모양 11종입니다. 다음 화면에서 시작 면을 선택하세요. 반전/회전은 실제 보드에 놓을 때도 가능합니다.';container.appendChild(msg);
      } else {
        document.getElementById('net-modal-title').innerText='🟨 시작 면(바닥면) 선택';const net=activeNetsList[pendingShapeIndex];
        net.shape.forEach((face,idx)=>{const shifted=net.shape.map(p=>({r:p.r-face.r,c:p.c-face.c}));const minR=Math.min(...shifted.map(p=>p.r)),maxR=Math.max(...shifted.map(p=>p.r)),minC=Math.min(...shifted.map(p=>p.c)),maxC=Math.max(...shifted.map(p=>p.c));const mini=document.createElement('div');mini.className='net-preview-mini';mini.style.gridTemplateColumns='repeat(7, 12px)';mini.style.gridTemplateRows='repeat(7, 12px)';const ro=Math.floor((7-(maxR-minR+1))/2),co=Math.floor((7-(maxC-minC+1))/2);for(let rr=0;rr<7;rr++)for(let cc=0;cc<7;cc++){const cell=document.createElement('div');cell.className='mini-cell';const found=shifted.find(p=>p.r-minR+ro===rr&&p.c-minC+co===cc);if(found)cell.classList.add('active');if(found&&found.r===0&&found.c===0)cell.classList.add('anchor');mini.appendChild(cell);}const card=document.createElement('div');card.className='net-card';card.onclick=()=>selectNetAnchor(idx);card.appendChild(mini);const cap=document.createElement('span');cap.className='net-card-caption';cap.innerText=`시작 면 ${idx+1}${idx===0?' (선택 기준)':''}`;card.appendChild(cap);container.appendChild(card);});
        const msg=document.createElement('p');msg.style.cssText='grid-column:1/-1;font-size:12px;color:#cbd5e1';msg.innerText='노란색 칸이 몬스터가 태어날 바닥면입니다. 이 칸만 기존 필드에 닿으면 됩니다. 나머지 면은 상대 필드까지 뻗어도 됩니다.';container.appendChild(msg);
      }
      document.getElementById('net-modal').style.display='flex';
    }
    function selectNetShape(index){pendingShapeIndex=index;selectedNetIndex=index;netPickerStage='anchor';openNetSelectorDirect();}
    let r22PlacementCell=null;
    document.getElementById('game-grid').addEventListener('pointermove',event=>{
      if(phase!=='place_path_select'||event.pointerType==='touch'||!(event.movementX||event.movementY))return;
      const cell=event.target.closest('.cell');
      if(!cell)return;
      const r=+cell.dataset.r,c=+cell.dataset.c;
      if(r22PlacementCell?.[0]!==r||r22PlacementCell?.[1]!==c)showCubeNetPreview(r,c);
    });
    function selectNetAnchor(faceIndex){
      selectedAnchorFace=faceIndex;const net=activeNetsList[pendingShapeIndex];const face=net.shape[faceIndex];
      const rooted=net.shape.map(p=>({r:p.r-face.r,c:p.c-face.c}));activeNetsList=[{name:net.name,shape:rooted}];selectedNetIndex=0;currentNetRotation=0;currentNetFlip=false;netPickerStage='place';
      closeAllModals();phase=pendingSummonData?.isPathOnly?'net_path_only_select':(pendingSummonData?.method==='mininet'?'mininet_summon_select':'place_path_select');
            r22PlacementCell=null;
      const formal=phase==='place_path_select';
      window.dttR23PlacementInspect?.(formal);
      document.getElementById('rotation-panel').classList.toggle('r22-formal',formal);
      document.getElementById('r22-placement').textContent=formal
        ? ' · 금색 바닥면 칸을 고르세요.' : ' (금색 바닥면은 내 영역에서 길·본진에 붙어야 합니다)';
document.getElementById('rot-angle').innerText='0°';document.getElementById('rotation-panel').style.display='flex';document.getElementById('action-cancel-bar').style.display='flex';updateHUD();renderBoard();logMessage(`전개도 ${net.name} · 시작 면 ${faceIndex+1} 선택`,currentPlayer);
    }
    function rotateNet(){currentNetRotation=(currentNetRotation+1)%4;document.getElementById('rot-angle').innerText=`${currentNetRotation*90}°${currentNetFlip?' · 반전':''}`;if(phase==='place_path_select'){
        renderBoard();
        if(r22PlacementCell)showCubeNetPreview(...r22PlacementCell);
        return;
      }
      if(hoveredCell)showCubeNetPreview(hoveredCell.r,hoveredCell.c);renderBoard();}
    function toggleNetFlip(){currentNetFlip=!currentNetFlip;document.getElementById('rot-angle').innerText=`${currentNetRotation*90}°${currentNetFlip?' · 반전':''}`;if(phase==='place_path_select'){
        renderBoard();
        if(r22PlacementCell)showCubeNetPreview(...r22PlacementCell);
        return;
      }
      if(hoveredCell)showCubeNetPreview(hoveredCell.r,hoveredCell.c);renderBoard();}
    function actionOpenNetSelector(isForPathOnly=false){if(hasActedThisTurn||phase!=='action')return;closeAllModals();activeNetsList=OFFICIAL_CUBE_NETS;selectedNetIndex=0;pendingShapeIndex=0;currentNetRotation=0;currentNetFlip=false;netPickerStage='shape';pendingSummonData=isForPathOnly?{isPathOnly:true}:null;document.getElementById('net-back-btn').style.display='none';document.getElementById('btn-back-summon-settings').style.display=isForPathOnly?'none':'inline-block';document.getElementById('rotation-panel').style.display='none';openNetSelectorDirect();}
    function cancelPendingAction(){phase='action';pendingSummonData=null;activeCombatMode=null;netPickerStage='shape';document.getElementById('action-cancel-bar').style.display='none';document.getElementById('rotation-panel').style.display='none';document.getElementById('destroy-selection-panel').style.display='none';destroySelection=[];closeAllModals();updateHUD();renderBoard();}
    function cancelNetPlacement(){cancelPendingAction();}
    function closeNetSelector(){cancelPendingAction();}
    function actionStartSinglePath(){if(hasActedThisTurn||phase!=='action')return;phase='single_path_select';closeAllModals();document.getElementById('action-cancel-bar').style.display='flex';logMessage('1칸 길 생성 위치를 선택합니다.',currentPlayer);updateHUD();renderBoard();}
    function actionStartDestroyPath(){if(hasActedThisTurn||phase!=='action')return;const p=getActivePlayerObject();if(p.destroyCooldown>0)return;phase='destroy_path';destroySelection=[];document.getElementById('destroy-selection-panel').style.display='flex';document.getElementById('action-cancel-bar').style.display='none';updateDestroySelectionUI();updateHUD();renderBoard();}
    function getAttackDistance(sr,sc,tr,tc,targetType='') {
      const weighted=(r2,c2)=>{const dr=Math.abs(r2-sr),dc=Math.abs(c2-sc);if(dr===0)return dc;if(dc===0)return dr;return 2*Math.max(dr,dc);};
      if(targetType==='base_p1'||targetType==='base_p2') {const br=targetType==='base_p1'?9:0;return Math.min(weighted(br,3),weighted(br,4));}
      return weighted(tr,tc);
    }
    function renderBoard(){
      const grid=document.getElementById('game-grid');grid.innerHTML='';
      for(let r=0;r<10;r++)for(let c=0;c<8;c++){
        if((r===0||r===9)&&c===4)continue;
        const data=board[r][c],el=document.createElement('div');el.className='cell';el.classList.add((r+c)%2===0?'light':'dark');el.dataset.r=r;el.dataset.c=c;el.style.gridRow=String(r+1);el.style.gridColumn=String(c+1);
        if(data.type==='void')el.classList.add('void');else if(data.type==='base_p1')el.classList.add('base-p1');else if(data.type==='base_p2')el.classList.add('base-p2');else if(data.type==='path'){el.classList.add('path');if(data.createdBy===1)el.classList.add('path-p1');if(data.createdBy===2)el.classList.add('path-p2');if(data.lastCreated)el.classList.add('last-created-path');if(data.fortified)el.style.boxShadow='inset 0 0 0 3px #c084fc';}
        if((r===0||r===9)&&c===3)el.style.gridColumn='4 / span 2';
        if(selectedUnitCell?.r===r&&selectedUnitCell?.c===c)el.classList.add('selected-unit');
        if(data.type==='base_p1'||data.type==='base_p2'){const hp=data.type==='base_p1'?p1.hp:p2.hp;el.innerHTML=`<span class="dtt-keep" aria-label="본진"></span><span class="base-hp">${Math.max(0,hp)}/3</span>`;}
        if(data.units?.length){const stack=data.units,icons=window.dttStack(stack),owner=stack[0].owner;const hpText=stack.length===1?`${stack[0].hp}/${stack[0].maxHp}`:`HP ${stack.map(u=>u.hp).join('/')}`;const preferred=selectedUnitCell&&selectedUnitCell.r===r&&selectedUnitCell.c===c?selectedUnitIndex:null;const chosen=(preferred!==null?stack[preferred]:null)||stack.find(u=>u.owner===currentPlayer&&!u.isSummonTurn)||stack[0];const move=getStackRemainingMove(data);const attacks=getUnitRemainingAttacks(chosen);el.innerHTML+=`<span style="font-size:${stack.length===1?21:16}px;color:${owner===1?'#bfdbfe':'#fecaca'}">${icons}</span><span style="font-size:9px;color:${owner===1?'#60a5fa':'#f87171'}">${hpText}</span><span class="unit-counter">👟${chosen.isSummonTurn?0:move}/${chosen.move} ⚔️${chosen.isSummonTurn?0:attacks}/${getUnitAttackLimit(chosen)}</span>${stack.some(u=>u.__v179BatMoveBonus||u.__v179BatMoveBonusActive)?`<span class="bat-move-bonus" title="작은 몸집 회피 보상: 다음/이번 자기 턴 이동력 +1">🦇 이동력 +1 ${stack.some(u=>u.__v179BatMoveBonusActive)?'이번 턴':'다음 턴'}</span>`:''}`;if(phase==='combat'&&stack.some(u=>u.owner===currentPlayer&&!u.isSummonTurn&&(getUnitRemainingAttacks(u)>0||unitHasLegalMove(r,c,u))))el.classList.add('actionable-unit');}
        if(phase==='combat'&&activeCombatMode==='move'&&selectedUnitCell){const sr=selectedUnitCell.r,sc=selectedUnitCell.c,src=board[sr][sc],u=src.units?.[selectedUnitIndex??0];if(u&&data.type==='path'&&!data.units?.length){const d=getPathDistance(sr,sc,r,c),rem=getStackRemainingMove(src);if(d>0&&Number.isFinite(d)&&d<=rem&&!src.units.some(x=>x.hasAttackedThisTurn)){el.dataset.moveCost=String(d);el.classList.add('move-available');}}}
        if(phase==='combat'&&activeCombatMode==='attack'&&selectedUnitCell&&!(r===selectedUnitCell.r&&c===selectedUnitCell.c)){const u=board[selectedUnitCell.r][selectedUnitCell.c].units?.[selectedUnitIndex??0];const base=(currentPlayer===1&&data.type==='base_p2')||(currentPlayer===2&&data.type==='base_p1');const hasUnit=data.units?.length>0; const stackRange=Math.max(...board[selectedUnitCell.r][selectedUnitCell.c].units.filter(x=>x.owner===currentPlayer).map(x=>x.range));if(u&&(base||hasUnit)&&getAttackDistance(selectedUnitCell.r,selectedUnitCell.c,r,c,data.type)<=stackRange)el.style.outline='2px solid #f87171';}
        el.onclick=()=>onCellClick(r,c);el.onmouseenter=()=>{hoveredCell={r,c};onCellHover(r,c);if(['net_path_only_select','mininet_summon_select'].includes(phase))showCubeNetPreview(r,c);if(activeCombatMode==='move')markMoveHover(r,c);};el.onmouseleave=()=>{if(hoveredCell?.r===r&&hoveredCell?.c===c)hoveredCell=null;};grid.appendChild(el);
      }
      updateCombatReadout();
    }
    function canUnitMove(unit,cell){return !!unit&&unit.owner===currentPlayer&&(!unit.isSummonTurn||window.v140IsAmbushUnit(unit))&&!(cell.units||[]).some(u=>Number(u.owner)===currentPlayer&&u.isSummonTurn&&!window.v140IsAmbushUnit(u))&&(!unit.hasAttackedThisTurn||unit.name==='주머니돌 투척꾼')&&getStackRemainingMove(cell)>0&&(!(cell.units||[]).some(u=>u.hasAttackedThisTurn)||canStreetThrowerStackMoveAfterAttack(cell));}
    function unitHasLegalMove(r,c,unit){const cell=board[r][c];if(!canUnitMove(unit,cell))return false;const rem=getStackRemainingMove(cell);for(let tr=0;tr<10;tr++)for(let tc=0;tc<8;tc++){const d=getPathDistance(r,c,tr,tc);if(d>0&&Number.isFinite(d)&&d<=rem)return true;}return false;}
    function hasAnyCombatActions(player){
      for(let r=0;r<10;r++)for(let c=0;c<8;c++){const cell=board[r][c];if(!cell.units?.length)continue;const mine=cell.units.filter(u=>u.owner===player&&!u.isSummonTurn);if(!mine.length)continue;
        if((!cell.units.some(u=>u.hasAttackedThisTurn)||canStreetThrowerStackMoveAfterAttack(cell))&&getStackRemainingMove(cell)>0){for(let tr=0;tr<10;tr++)for(let tc=0;tc<8;tc++){const d=getPathDistance(r,c,tr,tc);if(d>0&&Number.isFinite(d)&&d<=getStackRemainingMove(cell))return true;}}
        for(const u of mine){if(getUnitRemainingAttacks(u)<=0)continue;for(let tr=0;tr<10;tr++)for(let tc=0;tc<8;tc++){if(tr===r&&tc===c)continue;const t=board[tr][tc];const isBase=(player===1&&t.type==='base_p2')||(player===2&&t.type==='base_p1');const hasTarget=t.units?.some(x=>x.owner!==player||x.owner===player);if(!isBase&&!hasTarget)continue;if(getAttackDistance(r,c,tr,tc,t.type)<=u.range){if(isBase&&cell.units.some(x=>x.baseAttackUsedThisTurn))continue;return true;}}}
      }return false;
    }
    function scheduleAutoEndIfNoCombatActions(){if(p1.hp<=0||p2.hp<=0||autoEndScheduled||phase!=='combat'||(isAI&&currentPlayer===2)||hasAnyCombatActions(currentPlayer))return;autoEndScheduled=true;setTimeout(()=>{autoEndScheduled=false;if(phase==='combat'&&!hasAnyCombatActions(currentPlayer)){logMessage(`P${currentPlayer}: 가능한 이동·공격이 없어 전투 턴을 자동 종료합니다.`,'sys');endCombatPhase();}},350);}
    function openMonsterCard(unit,idx,r,c){
      if(!unit)return;closeAllModals();selectedUnitIndex=idx;selectedUnitCell={r,c};const cell=board[r][c];
      document.getElementById('card-portrait').innerHTML=window.dttPiece(unit);document.getElementById('card-name').innerText=`[Lv.${unit.level}] ${unit.name}${cell.units.length>1?' · 스웜':''}`;document.getElementById('card-owner').innerText=`소유자: P${unit.owner} | 비용: ⭐${unit.cost}`;document.getElementById('card-hp').innerText=`${unit.hp}/${unit.maxHp}`;document.getElementById('card-atk').innerText=unit.atk;document.getElementById('card-def').innerText=unit.def;document.getElementById('card-mov').innerText=`${(unit.isSummonTurn||(cell.units.some(x=>x.hasAttackedThisTurn)&&!canStreetThrowerStackMoveAfterAttack(cell)))?0:getStackRemainingMove(cell)}/${unit.move}`;document.getElementById('card-rng').innerText=`${unit.range}칸`;
      document.getElementById('card-status').innerText=unit.isSummonTurn?(window.v140IsAmbushUnit(unit)?'기습 · 소환 턴 행동 가능':'소환한 턴(행동 불가)'):unit.hasAttackedThisTurn&&unit.name==='주머니돌 투척꾼'&&canStreetThrowerStackMoveAfterAttack(cell)?`공격 완료 · 남은 이동력 ${getStackRemainingMove(cell)}칸 · 공격 후 이동 가능`:`이동 ${unit.hasAttackedThisTurn&&!canStreetThrowerStackMoveAfterAttack(cell)?0:getStackRemainingMove(cell)}칸 남음 · 공격 ${getUnitRemainingAttacks(unit)}/${getUnitAttackLimit(unit)}`;
      const own=phase==='combat'&&unit.owner===currentPlayer&&(!unit.isSummonTurn||window.v140IsAmbushUnit(unit))&&!(isAI&&currentPlayer===2);const move=own&&canUnitMove(unit,cell)&&unitHasLegalMove(r,c,unit);const attack=own&&canUnitAttack(unit);const mb=document.getElementById('card-move-btn'),ab=document.getElementById('card-attack-btn');mb.disabled=!move;ab.disabled=!attack;mb.style.opacity=move?'1':'.45';ab.style.opacity=attack?'1':'.45';
      document.getElementById('card-action-hint').innerText=!own?'내 몬스터만 행동할 수 있습니다.':unit.isSummonTurn?'소환된 턴에는 이동과 공격을 할 수 없습니다.':unit.name==='주머니돌 투척꾼'?'주머니돌 투척꾼은 이동 후 공격하거나 공격 후 남은 이동력으로 이동할 수 있습니다. 몬스터 명중률은 62.5%입니다.':unit.name==='철니 멧돼지전사'?'돌진: 이동력을 전부 사용해 직선으로 이동하면 다음 몬스터 공격 ATK +1. 표시된 주황색 칸에 도착하면 발동합니다.':'이동 후 공격할 수 있습니다. 일반적으로 공격 후 이동은 불가합니다. 아군 몬스터도 공격할 수 있으며 확인창이 표시됩니다.';document.getElementById('monster-card-modal').style.display='flex';updateCombatReadout();renderBoard();
    }
    function chooseCombatAction(mode){if(phase!=='combat'||!selectedUnitCell)return;const cell=board[selectedUnitCell.r][selectedUnitCell.c],u=cell.units?.[selectedUnitIndex??0];if(!u||u.owner!==currentPlayer||(u.isSummonTurn&&!window.v140IsAmbushUnit(u)))return;if(mode==='move'&&(!canUnitMove(u,cell)||!unitHasLegalMove(cell.r,cell.c,u))){alert('이동 가능한 칸이 없거나 공격한 스웜입니다.');return;}if(mode==='attack'&&!canUnitAttack(u)){alert('남은 공격 횟수가 없습니다.');return;}activeCombatMode=mode;document.getElementById('monster-card-modal').style.display='none';document.getElementById('combat-selection-bar').style.display='flex';document.getElementById('combat-selection-hint').innerText=mode==='move'?`청록색 칸 중 하나를 선택하세요. 스웜 이동력 ${getStackRemainingMove(cell)}칸 남음.`:`사거리 ${u.range}. 대각선은 가중 거리 2로 계산하고, (2,1) 나이트형 거리는 4입니다. 아군 공격은 확인창이 표시됩니다.`;logMessage(`${u.name}: ${mode==='move'?'이동':'공격'} 대상 선택`,currentPlayer);renderBoard();}
    function cancelCombatSelection(){activeCombatMode=null;selectedUnitCell=null;selectedUnitIndex=null;document.getElementById('combat-selection-bar').style.display='none';document.getElementById('monster-card-modal').style.display='none';renderBoard();updateCombatReadout();}
    function closeMonsterCard(){document.getElementById('monster-card-modal').style.display='none';renderBoard();}
    function resolveUnitAttack(unit,sr,sc,tr,tc,player=currentPlayer,allowFriendly=false){
      const src=board[sr][sc],target=board[tr][tc];const dist=getAttackDistance(sr,sc,tr,tc,target.type);if(dist>unit.range||getUnitRemainingAttacks(unit)<=0)return false;
      const isEnemyBase=(player===1&&target.type==='base_p2')||(player===2&&target.type==='base_p1');
      const isOwnBase=(player===1&&target.type==='base_p1')||(player===2&&target.type==='base_p2');if(isOwnBase)return false;
      const defender=target.units?.find(u=>allowFriendly?u.owner===player:u.owner!==player);if(!isEnemyBase&&!defender)return false;
      if(isEnemyBase&&src.units.some(u=>u.baseAttackUsedThisTurn)){logMessage('스웜은 한 턴에 본진을 한 번만 공격할 수 있습니다.',player);return false;}
      unit.remainingAttacks=getUnitRemainingAttacks(unit)-1;unit.hasAttackedThisTurn=true;unit.actionUsedThisTurn=true;
      if(isEnemyBase){const enemy=player===1?p2:p1;enemy.hp=Math.max(0,enemy.hp-1);enemy.stars+=1;src.units.forEach(u=>u.baseAttackUsedThisTurn=true);logMessage(`🚨 본진 피격! P${player===1?2:1} 본진 HP ${enemy.hp}/3 · 피해 보상 +1⭐ (기본 최대치 초과 가능)`,player);}
      else {const damage=unit.atk-defender.def;const friendly=defender.owner===player;if(damage>0){defender.hp-=damage;logMessage(`${friendly?'🟠 아군 공격':'⚔️ 공격'}: ${defender.name}에게 피해 ${damage} (ATK ${unit.atk}-DEF ${defender.def})`,player);}else{const roll=Math.floor(Math.random()*6)+1;if(roll===6){defender.hp-=1;logMessage(`🎲 럭키스트라이크 발동: ATK ${unit.atk}−DEF ${defender.def}=${damage}, 주사위 ${roll}! 방어력 무시 피해 1`,player);}else logMessage(`🎲 럭키스트라이크 실패: ATK ${unit.atk}−DEF ${defender.def}=${damage}, 주사위 ${roll}. 피해 없음`,player);}
        if(defender.hp<=0){playGameSfx('death',defender.name);logMessage(`💀 ${friendly?'아군 ':''}${defender.name} 파괴`,player);const st=uniqueMonsterStates[defender.name];if(st)st.isAlive=false;const ix=target.units.indexOf(defender);if(ix>=0)target.units.splice(ix,1);}
      }
      updateHUD();renderBoard();dttDeferAttack(sr,sc,tr,tc);checkWinConditions();return true;
    }
    function onCellClick(r,c){
      const cell=board[r][c];if(!cell||cell.type==='void')return;
      if(phase==='single_path_select'){
        if(cell.type!=='empty'||r===0||r===9){alert('빈 필드 칸에만 길을 만들 수 있습니다.');return;}
        const connected=NEIGHBORS4.some(n=>{const rr=r+n.r,cc=c+n.c;if(rr<0||rr>=10||cc<0||cc>=8)return false;const t=board[rr][cc];return t.type==='path'||t.type==='base_p1'||t.type==='base_p2';});
        if(!connected){alert('어느 플레이어의 길 또는 본진과 상하좌우로 연결되어야 합니다.');return;}
        markNewPathCells([{r,c}],currentPlayer);finishActionAndAutoTransition(`[길 생성] P${currentPlayer} (${r},${c}) · 상대 필드에도 생성 가능`);return;
      }
      if(['net_path_only_select','place_path_select','mininet_summon_select'].includes(phase)){
        const net=activeNetsList[selectedNetIndex];if(!net)return;const shape=getCurrentNetShape(net.shape);const pathOnly=phase==='net_path_only_select';const validity=checkNetValidityDetailed(r,c,shape,{purpose:pathOnly?'pathOnly':'summon'});
        if(!validity.isValid){if(phase==='place_path_select'){showCubeNetPreview(r,c);return;}alert(pathOnly?'배치 불가: 시작 면이 아무 길/본진과 닿아야 하며 전개도는 빈칸에만 놓을 수 있습니다.':'배치 불가: 시작 면(몬스터 생성 칸)이 자기 필드 안에 있고 어느 플레이어의 길/본진이든 상하좌우로 닿아야 합니다. 나머지 면은 상대 필드로 넘어가도 됩니다.');return;}
        if(!pathOnly&&pendingSummonData?.units&&!canStackUnitsIntoCell(board[r][c],pendingSummonData.units,currentPlayer)){alert(`스웜 구성/한도에 맞지 않습니다. 이 레벨의 최대 겹치기: ${getSwarmLimit(pendingSummonData.units[0].level)}마리.`);return;}
        if(phase==='mininet_summon_select'&&!pathOnly&&Number(getActivePlayerObject()?.earth||0)<4){alert(`간이 전개도 소환에는 개척력 4개가 필요합니다. 현재 보유량: ${Number(getActivePlayerObject()?.earth||0)}개.`);return;}
        const coords=shape.map(o=>({r:r+o.r,c:c+o.c}));markNewPathCells(coords,currentPlayer);let log=`[전개도 길 놓기] ${net.name}, 시작 면 ${selectedAnchorFace+1} · 6칸 생성`;
        if(!pathOnly&&pendingSummonData?.units){const m=pendingSummonData.units[0],data=pendingSummonData,p=getActivePlayerObject();spendStars(p,data.cost);if(phase==='mininet_summon_select'&&!(window.v215State&&Number(window.v215State.pendingSummonEarth||0)>0))p.earth=Math.max(0,Number(p.earth||0)-4);board[r][c].units.push(...data.units);markMonsterSummoned(data.units);log=phase==='mininet_summon_select'?`[간이 전개도 소환] ${m.name} ×${data.units.length} · 개척력 4개 소모 · 앵커(${r},${c}) · ⭐${data.cost}`:`[전개도 소환] ${m.name} ×${data.units.length} · 앵커(${r},${c}) · ⭐${data.cost}`;}
        pendingSummonData=null;document.getElementById('rotation-panel').style.display='none';finishActionAndAutoTransition(log);return;
      }
      if(phase==='instant_summon_select'){
        const data=pendingSummonData,m=data?.units?.[0];if(!m)return;if(cell.type!=='path'||!territoryContains(r,currentPlayer)){alert('즉시 소환은 자기 필드의 기존 길 위에만 가능합니다.');return;}if(getStraightDistanceFromBase(r,c,currentPlayer)>2){alert('본진 직선거리 2칸 이내만 가능합니다.');return;}if(!canStackUnitsIntoCell(cell,data.units,currentPlayer)){alert(`다른 레벨의 몬스터/스웜 한도 초과입니다. Lv.${m.level} 최대 ${getSwarmLimit(m.level)}마리.`);return;}
        const p=getActivePlayerObject();spendStars(p,data.cost);cell.units.push(...data.units);markMonsterSummoned(data.units);preserveLevel4InstantFlag=m.level===4;const log=`[즉시 소환] ${m.name} ×${data.units.length} (⭐${data.cost})`;pendingSummonData=null;finishActionAndAutoTransition(log);return;
      }
      if(phase==='destroy_path'){
        if(!isDestructiblePath(r,c)){alert('몬스터가 있거나 강화된 길/파괴 불가 칸은 선택할 수 없습니다.');return;}const idx=destroySelection.findIndex(x=>x.r===r&&x.c===c);if(idx>=0)destroySelection.splice(idx,1);else{if(destroySelection.length>=2){alert('한 번에 최대 2칸만 선택할 수 있습니다.');return;}if(destroySelection.length===1&&Math.abs(destroySelection[0].r-r)+Math.abs(destroySelection[0].c-c)!==1){alert('두 칸 파괴는 상하좌우 인접 칸만 가능합니다.');return;}destroySelection.push({r,c});}updateDestroySelectionUI();renderBoard();destroySelection.forEach(pos=>{const el=document.querySelector(`.cell[data-r="${pos.r}"][data-c="${pos.c}"]`);if(el){el.style.outline='3px solid #f87171';el.style.boxShadow='0 0 14px rgba(248,113,113,.8)';}});return;
      }
      if(phase==='combat'){
        if(activeCombatMode&&selectedUnitCell){const sr=selectedUnitCell.r,sc=selectedUnitCell.c,source=board[sr][sc],unit=source.units?.[selectedUnitIndex??0];if(!unit||unit.owner!==currentPlayer||(unit.isSummonTurn&&!window.v140IsAmbushUnit(unit))||source.units.some(u=>Number(u.owner)===Number(currentPlayer)&&u.isSummonTurn&&!window.v140IsAmbushUnit(u))){cancelCombatSelection();return;}
          if(activeCombatMode==='move'){const d=getPathDistance(sr,sc,r,c),rem=getStackRemainingMove(source);if(d<=0||!Number.isFinite(d)||cell.type!=='path'||cell.units.length){alert('청록색 빈 길로만 이동할 수 있습니다. 몬스터 칸을 뛰어넘을 수 없습니다.');return;}if(source.units.some(u=>u.hasAttackedThisTurn)&&!canStreetThrowerStackMoveAfterAttack(source)){alert('공격한 스웜은 이동할 수 없습니다.');return;}if(d>rem){alert(`이동력 초과: 스웜의 남은 이동력은 ${rem}칸입니다.`);return;}
            const stack=source.units.splice(0,source.units.length);stack.forEach(u=>{u.remainingMove=Math.max(0,(u.remainingMove??u.move)-d);u.hasMovedThisTurn=true;});cell.units.push(...stack);selectedUnitCell={r,c};selectedUnitIndex=Math.max(0,stack.indexOf(unit));activeCombatMode=null;document.getElementById('combat-selection-bar').style.display='none';logMessage(`👟 이동: ${stack.length>1?'스웜 '+stack.length+'마리':unit.name} → (${r},${c}) · ${d}칸 사용`,currentPlayer);renderBoard();openMonsterCard(unit,Math.max(0,selectedUnitIndex),r,c);scheduleAutoEndIfNoCombatActions();return;
          }
          if(activeCombatMode==='attack'){
            if(r===sr&&c===sc){alert('자기 자신이 서 있는 칸은 공격할 수 없습니다.');return;}
            const isBase=(currentPlayer===1&&cell.type==='base_p2')||(currentPlayer===2&&cell.type==='base_p1');if(isBase&&unit.isSummonTurn&&window.v140IsAmbushUnit(unit)){alert('기습 유닛은 소환 턴에 몬스터를 공격할 수 있지만 본진 공격은 할 수 없습니다.');return;}const defender=cell.units?.find(u=>u.owner!==currentPlayer)||cell.units?.find(u=>u.owner===currentPlayer);if(!isBase&&!defender){alert('공격 대상 몬스터 또는 적 본진을 선택하세요.');return;}const d=getAttackDistance(sr,sc,r,c,cell.type);const stackRange=Math.max(...source.units.filter(x=>x.owner===currentPlayer).map(x=>x.range));if(d>stackRange){alert(`사거리 초과: 계산 거리 ${d}, 스웜 최대 사거리 ${stackRange}입니다.`);return;}const friendly=!isBase&&cell.units.some(u=>u.owner===currentPlayer);if(friendly&&!confirm(`아군 스웜입니다. 피격 개체는 무작위로 1마리 선택됩니다. 공격하시겠습니까?`))return;
            const ok=resolveUnitAttack(unit,sr,sc,r,c,currentPlayer,friendly);if(ok){activeCombatMode=null;selectedUnitCell=null;selectedUnitIndex=null;document.getElementById('combat-selection-bar').style.display='none';closeMonsterCard();updateHUD();scheduleAutoEndIfNoCombatActions();}return;
          }
        }
        if(cell.units?.length){const actionIdx=cell.units.findIndex(u=>u.owner===currentPlayer&&!u.isSummonTurn&&(getUnitRemainingAttacks(u)>0||(!u.hasAttackedThisTurn&&(u.remainingMove??u.move)>0)));const own=cell.units.findIndex(u=>u.owner===currentPlayer);openMonsterCard(cell.units[actionIdx>=0?actionIdx:own>=0?own:0],actionIdx>=0?actionIdx:own>=0?own:0,r,c);}else{selectedUnitCell=null;selectedUnitIndex=null;closeMonsterCard();}return;
      }
      if(phase==='action'&&cell.units?.length){const own=cell.units.findIndex(u=>u.owner===currentPlayer);openMonsterCard(cell.units[own>=0?own:0],own>=0?own:0,r,c);}
    }
    function onCellHover(r,c){const cell=board[r][c],panel=document.getElementById('info-panel');if(cell.units?.length){panel.innerHTML=`<span><b>스웜 ${cell.units.length}마리:</b> ${cell.units.map(u=>`[Lv.${u.level}] ${u.name}(P${u.owner}, HP:${u.hp}/${u.maxHp}, ATK:${u.atk}, DEF:${u.def}, RNG:${u.range}, 이동:${u.isSummonTurn?0:getStackRemainingMove(cell)}, 공격:${getUnitRemainingAttacks(u)}/${getUnitAttackLimit(u)})`).join(' · ')}<br><b>스웜 최대 사거리:</b> ${Math.max(...cell.units.map(u=>u.range))} · 각 공격 개체가 적 스웜의 생존 개체 중 무작위 대상을 선택</span>`;}else panel.innerHTML=`<span>위치 (${r},${c}) · ${cell.type}${cell.createdBy?' · P'+cell.createdBy+' 생성':''}${cell.lastCreated?' · 최근 생성':''}</span>`;}
    function endCombatPhase(){if(phase!=='combat'||p1.hp<=0||p2.hp<=0)return;for(const name in uniqueMonsterStates){const st=uniqueMonsterStates[name];if(st.hasBeenSummoned)st.isAlive=MONSTER_TYPES.some(m=>m.name===name&&board.some(row=>row.some(cell=>cell.units?.some(u=>u.name===name))));}const next=currentPlayer===1?2:1;currentPlayer=next;phase='action';hasActedThisTurn=false;activeCombatMode=null;selectedUnitCell=null;selectedUnitIndex=null;beginPlayerTurn(next);document.getElementById('action-controls').style.display='flex';document.getElementById('combat-controls').style.display='none';document.getElementById('combat-selection-bar').style.display='none';document.getElementById('destroy-selection-panel').style.display='none';document.getElementById('action-cancel-bar').style.display='none';logMessage(`--- P${next} 차례 ---`,'sys');closeMonsterCard();updateHUD();renderBoard();if(isAI&&next===2)setTimeout(runAITurn,500);}
    function startGame(vsAI,diff){isAI=vsAI;aiDifficulty=diff;p1={stars:0,hp:3,def:1,destroyCooldown:0,lastActionWasDice:false,lastDiceGain:0,lastInstantLevel4:false};p2={stars:0,hp:3,def:1,destroyCooldown:0,lastActionWasDice:false,lastDiceGain:0,lastInstantLevel4:false};currentPlayer=1;phase='action';hasActedThisTurn=false;uniqueMonsterStates={};selectedUnitIndex=null;selectedUnitCell=null;activeCombatMode=null;pendingSummonData=null;destroySelection=[];lastCreatedCells=[];hoveredCell=null;autoEndScheduled=false;netPickerStage='shape';currentNetFlip=false;preserveLevel4InstantFlag=false;closeAllModals();initBoard();document.getElementById('game-log').innerHTML='';document.getElementById('action-controls').style.display='flex';document.getElementById('combat-controls').style.display='none';document.getElementById('rotation-panel').style.display='none';document.getElementById('destroy-selection-panel').style.display='none';document.getElementById('combat-selection-bar').style.display='none';document.getElementById('action-cancel-bar').style.display='none';renderBoard();updateHUD();switchScreen('game-screen');logMessage(`게임 시작 (P1 차례 | AI: ${vsAI?diff.toUpperCase():'없음'}) · v1.10.39`,'sys');}
    function getAIInstantCells(player,m){const out=[];for(let r=0;r<10;r++)for(let c=0;c<8;c++){const cell=board[r][c];if(cell.type!=='path'||!territoryContains(r,player)||getStraightDistanceFromBase(r,c,player)>2)continue;if(canStackUnitsIntoCell(cell,[{...m,owner:player}],player))out.push({r,c});}return out;}
    function getAIValidNetPlacement(shapeList,player,purpose='pathOnly') {const out=[];const rooted=[];for(const net of shapeList)for(let faceIdx=0;faceIdx<net.shape.length;faceIdx++){const face=net.shape[faceIdx];rooted.push({name:`${net.name} · 시작 면 ${faceIdx+1}`,shape:net.shape.map(p=>({r:p.r-face.r,c:p.c-face.c}))});}for(const net of rooted)for(let r=0;r<10;r++)for(let c=0;c<8;c++)for(let rot=0;rot<4;rot++){const shape=getRotatedShape(net.shape,rot),valid=checkNetValidityForPlayer(r,c,shape,player,purpose);if(!valid)continue;const enemyDist=player===2?9-r:r;const score=purpose==='pathOnly'?enemyDist*3+Math.abs(c-3.5):enemyDist*2+Math.abs(c-3.5);out.push({r,c,shape,net,rot,score});}return out.sort((a,b)=>a.score-b.score);}
    function checkNetValidityForPlayer(r,c,shape,player,purpose){let fits=true,anchored=false;for(const o of shape){const nr=r+o.r,nc=c+o.c;if(nr<0||nr>=10||nc<0||nc>=8){fits=false;continue;}if(board[nr][nc].type!=='empty')fits=false;if(o.r===0&&o.c===0){if(!territoryContains(nr,player))fits=false;for(const n of NEIGHBORS4){const rr=nr+n.r,cc=nc+n.c;if(rr<0||rr>=10||cc<0||cc>=8)continue;const t=board[rr][cc];if(t.type==='path'||t.type==='base_p1'||t.type==='base_p2')anchored=true;}}}return fits&&anchored;}
    function getLegalSummonOptions(player,stars){const out=[],nets=getAIValidNetPlacement(OFFICIAL_CUBE_NETS,player,'summon'),minis=getAIValidNetPlacement(MINI_CUBE_NETS,player,'summon');for(const m of MONSTER_TYPES){if(m.cost>stars||hasBeenSummoned(m))continue;const inst=m.level<=4?getAIInstantCells(player,m):[];if(inst.length)out.push({monster:m,method:'instant',placement:inst[0],score:m.level*80+getMonsterBaseStatScore(m)+8});if(nets.length)out.push({monster:m,method:'net',placement:nets[0],score:m.level*100+getMonsterBaseStatScore(m)+3});if(m.level===5&&minis.length)out.push({monster:m,method:'mininet',placement:minis[0],score:m.level*85+getMonsterBaseStatScore(m)});}return out.sort((a,b)=>b.score-a.score);}
    function placeAISinglePath(){const opts=[];for(let r=1;r<=8;r++)for(let c=0;c<8;c++){const t=board[r][c];if(t.type!=='empty')continue;const connected=NEIGHBORS4.some(n=>{const rr=r+n.r,cc=c+n.c;if(rr<0||rr>=10||cc<0||cc>=8)return false;const x=board[rr][cc];return x.type==='path'||x.type==='base_p1'||x.type==='base_p2';});if(connected)opts.push({r,c,score:r*5-Math.abs(c-3.5)});}opts.sort((a,b)=>b.score-a.score);if(!opts.length)return false;markNewPathCells([{r:opts[0].r,c:opts[0].c}],2);logMessage(`[AI 길 확장] (${opts[0].r},${opts[0].c})`,2);return true;}
    function placeAINetPath(){const opts=getAIValidNetPlacement(OFFICIAL_CUBE_NETS,2,'pathOnly');if(!opts.length)return false;const o=opts[0];markNewPathCells(o.shape.map(p=>({r:o.r+p.r,c:o.c+p.c})),2);logMessage(`[AI 전개도 확장] ${o.net.name} · 6칸 생성`,2);return true;}
    function runAITurn(){if(!isAI||currentPlayer!==2||phase!=='action')return;logMessage('AI가 소환 가능성·필드 연결·전투 경로를 검토합니다…',2);setTimeout(()=>{const ai=p2;const options=getLegalSummonOptions(2,getAvailableStars(ai));let done=false;
      if(options.length){const best=options[0],m=best.monster;const u={...m,owner:2,remainingMove:m.move,remainingAttacks:m.attacks??1,hasMovedThisTurn:false,hasAttackedThisTurn:false,actionUsedThisTurn:false,isSummonTurn:true,baseAttackUsedThisTurn:false};
        if(best.method==='instant'){const cell=board[best.placement.r][best.placement.c];if(canStackUnitsIntoCell(cell,[u],2)){spendStars(ai,m.cost);cell.units.push(u);markMonsterSummoned([u]);preserveLevel4InstantFlag=m.level===4;finishActionAndAutoTransition(`[AI 즉시 소환] Lv.${m.level} ${m.name} (⭐${m.cost})`);done=true;}}
        else {const shapeList=best.method==='mininet'?MINI_CUBE_NETS:OFFICIAL_CUBE_NETS;const place=getAIValidNetPlacement(shapeList,2,'summon')[0];if(place){const p=board[place.r][place.c];if(canStackUnitsIntoCell(p,[u],2)){markNewPathCells(place.shape.map(o=>({r:place.r+o.r,c:place.c+o.c})),2);spendStars(ai,m.cost);p.units.push(u);markMonsterSummoned([u]);finishActionAndAutoTransition(`[AI ${best.method==='net'?'전개도': '간이 전개도'} 소환] Lv.${m.level} ${m.name} (⭐${m.cost})`);done=true;}}}
      }
      if(!done){const repeated=!!ai.lastActionWasDice&&ai.stars>0&&ai.lastDiceGain>0;if(!repeated&&ai.stars<8){const hadPreviousDice=!!ai.lastActionWasDice;const roll=Math.floor(Math.random()*6)+1,raw=calculateDiceStarGain(roll),gain=hadPreviousDice?Math.max(0,raw-1):raw;ai.stars=Math.min(8,ai.stars+gain);ai.lastActionWasDice=true;ai.lastDiceGain=gain;finishActionAndAutoTransition(`[AI 주사위] 눈 ${roll} → +${gain}⭐${hadPreviousDice?' (연속 굴림 페널티 −1)':''}`,true);done=true;}}
      if(!done){const path=placeAISinglePath();finishActionAndAutoTransition(path?'[AI 필드 확장] 연결 가능한 빈칸을 확보합니다.':'[AI 대기] 합법적인 소환·확장 행동 없음');}
      setTimeout(()=>{if(phase==='combat'&&currentPlayer===2&&p1.hp>0&&p2.hp>0){runAICombatPhase();if(phase==='combat'&&currentPlayer===2&&p1.hp>0&&p2.hp>0){if(hasAnyCombatActions(2))logMessage('AI가 남은 행동을 보유하고 전투 턴을 마칩니다.','sys');else logMessage('P2: 가능한 이동·공격이 없어 AI 전투 턴을 자동 종료합니다.','sys');endCombatPhase();}}},900);
    },300);}
    function runAICombatPhase(){if(!isAI||currentPlayer!==2||phase!=='combat')return;const positions=()=>{const out=[];for(let r=0;r<10;r++)for(let c=0;c<8;c++)if(board[r][c].units?.some(u=>u.owner===2))out.push({r,c});return out;};
      const chooseTarget=(u,r,c)=>{const cand=[];for(let tr=0;tr<10;tr++)for(let tc=0;tc<8;tc++){const t=board[tr][tc],base=t.type==='base_p1',enemy=t.units?.some(x=>x.owner===1);if(!base&&!enemy)continue;const d=getAttackDistance(r,c,tr,tc,t.type);if(d<=u.range){if(base&&board[r][c].units.some(x=>x.baseAttackUsedThisTurn))continue;const def=enemy?t.units.find(x=>x.owner===1):null;const score=base?1200:700+(u.atk-(def?.def||0))*8+((def?.hp||99)<=u.atk-(def?.def||0)?120:0);cand.push({r:tr,c:tc,score,d});}}return cand.sort((a,b)=>b.score-a.score)[0]||null;};
      const didMove=new Set();
      for(let pass=0;pass<2;pass++){
        for(const pos0 of positions()){let pos={...pos0},cell=board[pos.r][pos.c];if(!cell.units?.length)continue;const mine=cell.units.filter(u=>u.owner===2&&!u.isSummonTurn);if(!mine.length)continue;
          if(pass===0&&!cell.units.some(u=>u.hasAttackedThisTurn)&&getStackRemainingMove(cell)>0){let bestMove=null;const rem=getStackRemainingMove(cell),oldDist=Math.min(Math.abs(pos.r-9)+Math.abs(pos.c-3),Math.abs(pos.r-9)+Math.abs(pos.c-4));for(let tr=0;tr<10;tr++)for(let tc=0;tc<8;tc++){const d=getPathDistance(pos.r,pos.c,tr,tc);if(d<=0||!Number.isFinite(d)||d>rem||board[tr][tc].type!=='path'||board[tr][tc].units.length)continue;const newDist=Math.min(Math.abs(tr-9)+Math.abs(tc-3),Math.abs(tr-9)+Math.abs(tc-4));let attackPotential=0;for(const u of mine)if(getAttackDistance(tr,tc,9,3,'base_p1')<=u.range)attackPotential=Math.max(attackPotential,20);const score=(oldDist-newDist)*10+attackPotential-d;if(score>0&&(!bestMove||score>bestMove.score))bestMove={r:tr,c:tc,d,score};}
            if(bestMove){const stack=cell.units.splice(0,cell.units.length);stack.forEach(u=>{u.remainingMove=Math.max(0,(u.remainingMove??u.move)-bestMove.d);u.hasMovedThisTurn=true;});board[bestMove.r][bestMove.c].units.push(...stack);pos={r:bestMove.r,c:bestMove.c};cell=board[pos.r][pos.c];didMove.add(`${pos.r},${pos.c}`);logMessage(`[AI 이동] 스웜/몬스터 → (${pos.r},${pos.c})`,2);}}
          for(const u of [...cell.units].filter(x=>x.owner===2&&!x.isSummonTurn)){let loops=0;let target=chooseTarget(u,pos.r,pos.c);while(target&&getUnitRemainingAttacks(u)>0&&loops++<getUnitAttackLimit(u)){if(!resolveUnitAttack(u,pos.r,pos.c,target.r,target.c,2,false))break;if(p1.hp<=0)return;cell=board[pos.r][pos.c];target=chooseTarget(u,pos.r,pos.c);}}
        }
      }
      updateHUD();renderBoard();
    }
    function startAITurnIfNeeded(){if(isAI&&currentPlayer===2&&phase==='action')setTimeout(runAITurn,400);}


    function openRulebook(){
      closeAllModals();const content=document.getElementById('rulebook-content');
      content.innerHTML=`
        <h3 style="color:#38bdf8">1. 필드와 본진</h3>
        - 본진은 화면에서 2칸 폭의 하나의 건물처럼 보이며 체력은 3입니다. 본진을 공격받은 플레이어는 피해 1당 별 1개를 얻습니다. 이 보상은 기본 최대치 8을 초과할 수 있습니다.<br>
        - 1칸 길은 행 1~8의 빈칸 중 어느 플레이어의 길 또는 본진과 연결된 위치에 만들 수 있습니다. 만든 땅은 생성자 색으로 표시합니다. 최근 생성된 땅에는 노란 테두리가 표시됩니다.<br>
        - 길 파괴는 한 번에 최대 2칸, 두 칸이면 상하좌우 인접 칸만 파괴할 수 있습니다. 몬스터가 있거나 강화된 길은 파괴할 수 없습니다. 쿨타임은 각자의 턴 시작 기준입니다. 비활성 버튼에 마우스를 올리면 남은 턴을 확인할 수 있습니다.<br><br>
        <h3 style="color:#38bdf8">2. 정육면체 전개도</h3>
        - 실제로 접어 정육면체가 되는 서로 다른 11가지 모양을 제공합니다. 모양을 고른 후 6개 면 중 시작 면(바닥면)을 선택하고, 보드에 놓기 전에 회전하거나 좌우 반전할 수 있습니다.<br>
        - 시작 면만 상하좌우로 기존 길/본진에 닿으면 됩니다. 땅만 놓는 전개도는 아군/적군 길 또는 어느 본진에도 연결할 수 있고 상대 필드로 확장 가능합니다. 몬스터 소환 전개도는 시작 면(몬스터 생성 칸)만 자기 필드에 있어야 하며, 나머지 전개도는 상대 필드에 걸쳐도 됩니다. 모든 면은 빈칸이어야 합니다.<br>
        - 정식 전개도 소환 자체로 별(소환력)은 추가 지급되지 않습니다. 정식 전개도의 이점은 6칸의 경로를 확장하며 몬스터를 배치할 수 있다는 점입니다. 무리 소환 할인은 별도 규칙입니다.<br><br>
        <h3 style="color:#38bdf8">3. 몬스터 소환과 스웜</h3>
        - 몬스터는 이름별로 게임 전체에서 한 번만 소환할 수 있습니다. 필드에서 사망해도 재소환할 수 없습니다. 소환한 턴에는 이동과 공격을 할 수 없습니다.<br>
        - Lv.1은 최대 5마리, Lv.2는 최대 4마리, Lv.3 이상은 최대 3마리까지 한 칸에 겹칠 수 있습니다. Lv.1~2는 같은 레벨이면 이름이 달라도 스웜을 만들 수 있습니다. Lv.3 이상은 같은 이름·레벨·소유자만 겹칠 수 있고 스웜은 분리할 수 없습니다.<br>
        - 한 번에 최대 4마리까지 소환할 수 있습니다(현재 레벨의 스웜 한도를 초과할 수 없음). 2마리 이상 스웜 소환은 기본 총비용의 25%를 할인해 정수 별로 반올림합니다(최소 1⭐). 4마리를 한 번에 소환하면 할인 후 비용에 레벨만큼의 별을 추가로 지불합니다.<br>
        - Lv.1~4는 기존 자기 길 위에 즉시 소환할 수 있습니다(본진 직선 거리 2칸 이내). Lv.4 즉시 소환은 소환력과 합법적 배치 공간이 있으면 연속 사용할 수 있습니다. 생명 비용 4~5는 간이 전개도(개척력 4) 또는 기존 길 위 소환을 사용할 수 있습니다. 모든 레벨은 정식 전개도로도 소환할 수 있습니다.<br><br>
        <h3 style="color:#38bdf8">4. 전투와 사거리</h3>
        - 이동은 연결된 빈 길을 따라 이동하고 몬스터가 있는 칸을 뛰어넘을 수 없습니다. 스웜은 한 덩어리로 이동하며 이동력을 나눠 쓸 수 있습니다. 이동 후 공격은 가능하지만 공격 후 이동은 불가능합니다.<br>
        - 사거리 계산: 같은 행/열은 칸 차이 그대로, 대각선이 포함되면 2×max(행 차이, 열 차이)로 계산합니다. 따라서 옆 대각선은 2, 일직선 2칸은 2, 체스 나이트형 (2,1) 거리는 4입니다. 자기 자신과 아군 본진은 공격할 수 없습니다. 아군 몬스터 공격은 확인 후 가능합니다.<br>
        - 공격력−방어력이 1 이상이면 차이만큼 피해를 줍니다. 0 이하면 럭키스트라이크 주사위를 굴려 6일 때 방어력 무시 피해 1을 줍니다. 결과는 전투 로그에 남습니다. 스웜 피격은 기본적으로 한 마리에게만 적용되며, 스웜 한 칸의 본진 공격은 턴당 1회입니다.<br><br>
        <h3 style="color:#38bdf8">5. 몬스터 스탯 예산</h3>
        - 예산 점수 = HP + 공격력 + (계산 대상 방어력×2) + (이동력−1) + 사거리. 이동력은 1 이상입니다. 목표 배율은 Lv.1 ×5, Lv.2 ×4.5, Lv.3 ×4.3, Lv.4 이상 ×3.4입니다.<br>
        - Lv.6 이상은 방어력 1이 기본 제공되며 점수에 포함하지 않습니다. Lv.6의 방어력 상한은 3, Lv.7 이상은 4입니다. 방어력 4는 매우 특수한 전설급 방어형에만 사용하도록 설계합니다.<br><br>
        <h3 style="color:#38bdf8">6. 주사위와 자동 종료</h3>
        - 일반 별 획득은 기본 최대 8이며, 직전 주사위에서 별을 얻었다면 연속 사용이 제한됩니다. 다만 별이 0개이거나 직전 굴림 획득량이 0이라면 다시 굴릴 수 있고, 연속 굴림에는 획득량 −1 페널티가 적용됩니다(최소 0).<br>
        - 이동/공격할 수 있는 몬스터가 하나도 남지 않으면 로그를 남기고 전투 턴이 자동 종료됩니다. 행동 선택 중에는 취소할 수 있습니다.`;
      document.getElementById('rulebook-modal').style.display='flex';
    }

    // Reset per-game summon history while keeping the 60-type roster fixed.
    const _originalStartGameReset = null;


    // ===== v1.8.0 overrides: distinct base-hit reserve, level caps, swarm combat and budget rebalance =====
    function getAvailableStars(playerObject=getActivePlayerObject()) {
      return Math.max(0, Number(playerObject.stars||0)) + Math.max(0, Number(playerObject.baseRewardStars||0));
    }
    // Spend ordinary stars first; base-hit stars remain a separate pool and never affect dice-repeat logic.
    function spendStars(playerObject, cost) {
      let remaining=Math.max(0,Number(cost)||0);
      const normal=Math.max(0,Number(playerObject.stars||0));
      const fromNormal=Math.min(normal,remaining); playerObject.stars=normal-fromNormal; remaining-=fromNormal;
      const bonus=Math.max(0,Number(playerObject.baseRewardStars||0));
      const fromBonus=Math.min(bonus,remaining); playerObject.baseRewardStars=bonus-fromBonus; remaining-=fromBonus;
      return remaining===0;
    }
    function formatPlayerStars(playerObject) {
      const normal=Math.max(0,Number(playerObject.stars||0));
      const bonus=Math.max(0,Number(playerObject.baseRewardStars||0));
      return bonus>0 ? `${normal} + ${bonus}` : String(normal);
    }
    function getSummonedCount(name) { return Math.max(0,Number(uniqueMonsterStates[name]?.countSummoned||0)); }
    function hasBeenSummoned(monster) {
      if(!monster) return false;
      if(monster.level<=3) return false;
      const count=getSummonedCount(monster.name);
      return monster.level===4 ? count>=3 : count>=1;
    }
    function canSummonMore(monster,count=1) {
      if(!monster || count<1) return false;
      if(monster.level<=3) return true;
      const already=getSummonedCount(monster.name);
      const limit=monster.level===4?3:1;
      return already+count<=limit;
    }
    function markMonsterSummoned(units) {
      for(const u of units||[]) {
        const old=uniqueMonsterStates[u.name]||{};
        uniqueMonsterStates[u.name]={...old,hasBeenSummoned:true,countSummoned:(old.countSummoned||0)+1,isAlive:true,cooldown:0};
      }
    }

    function getMonsterBudgetMultiplier(level) {
      if(level<=2) return 4.0;
      if(level===3) return 3.7;
      return ({4:3.5,5:3.4,6:3.32,7:3.25,8:3.22,9:3.24})[level]||3.0;
    }
    function getMoveBudgetWeight(level) { return level<=2?1:(level===3?1.5:2); }
    function getMonsterBudgetScore(monster) {
      const defCost=monster.level>=6?Math.max(0,monster.def-1)*1.5:monster.def*1.5;
      return monster.hp+monster.atk+defCost+(monster.move-1)*getMoveBudgetWeight(monster.level)+monster.range;
    }
    function getMonsterBudgetText(monster) {
      return `${getMonsterBudgetScore(monster).toFixed(1)} / 목표 ${(monster.level*getMonsterBudgetMultiplier(monster.level)).toFixed(1)} (방어×1.5 · 이동×${getMoveBudgetWeight(monster.level)})`;
    }
    function rebalanceMonsterRoster() {
      for(const m of MONSTER_TYPES) {
        m.cost=m.level;
        m.move=Math.max(1,Math.round(m.move||1));
        m.attacks=Math.max(1,Math.round(m.attacks||1));
        if(m.level<=3) m.def=0;
        else if(m.level<=5) m.def=isDefenseSpecialist(m)?1:0;
        else {
          const specialist=isDefenseSpecialist(m);
          const floorDef=1;
          if(!specialist) m.def=floorDef;
          else m.def=Math.max(2,Math.round(m.def||2));
          m.def=Math.min(m.level===6?3:4,Math.max(floorDef,m.def));
        }
        if(/공성|투석|화포|발리스타|드워프 거석 투석기/.test(`${m.name} ${m.role||''}`)) m.range=4;
        else if(/저격|석궁|아르케니아 잿불술사|실반 귀족 궁수|실반 달그늘 궁수/.test(`${m.name} ${m.role||''}`)) m.range=3;
        else if(isRangedConcept(m)) m.range=2;
        else m.range=1;
        m.range=Math.max(1,Math.min(4,Math.round(m.range||1)));
        const target=Math.round(m.level*getMonsterBudgetMultiplier(m.level));
        const minDef=m.level>=6?1:0;
        for(let guard=0;guard<30;guard++) {
          const defCost=m.level>=6?Math.max(0,m.def-minDef)*1.5:m.def*1.5;
          const other=m.atk+defCost+(m.move-1)*getMoveBudgetWeight(m.level)+m.range;
          const hp=Math.floor(target-other+1e-8);
          if(hp>=1) {m.hp=hp;break;}
          if(m.move>1) m.move--;
          else if(m.atk>1) m.atk--;
          else if(m.range>1) m.range--;
          else if(m.def>minDef) m.def--;
          else {m.atk=1;m.hp=1;break;}
        }
        m.maxHp=m.hp;
        m.description=m.description||m.role||'기본 전투형';
      }
    }
    rebalanceMonsterRoster();

    function calculateSummonCost(monster,count) {
      const raw=monster.cost*count;
      const discounted=count>1?Math.max(1,Math.round(raw*0.75)):raw;
      return discounted+(count===4?monster.level:0);
    }
    function getSwarmLimit(unitOrLevel) {
      const level=typeof unitOrLevel==='number'?unitOrLevel:unitOrLevel.level;
      return level===1?5:level===2?4:3;
    }
    function filterSummonMonsterByLevel() {
      const levelSelect=document.getElementById('summon-level-filter');
      const available=getAvailableStars(getActivePlayerObject());
      const select=document.getElementById('summon-monster-select');
      if(!levelSelect||!select) return;
      // A level is disabled and shown in red when not a single unit of that level is affordable.
      [...levelSelect.options].forEach(opt=>{
        const lv=Number(opt.value);
        const candidates=MONSTER_TYPES.filter(m=>m.level===lv&&canSummonMore(m,1));
        const minCost=candidates.length?Math.min(...candidates.map(m=>m.cost)):Infinity;
        opt.disabled=minCost>available;
        opt.style.color=opt.disabled?'#f87171':'';
        opt.title=opt.disabled?`별이 부족합니다. 최소 ⭐${minCost} 필요`:'';
      });
      let lv=Number(levelSelect.value||1);
      if(levelSelect.selectedOptions[0]?.disabled) {
        const first=[...levelSelect.options].find(o=>!o.disabled);
        if(first){levelSelect.value=first.value;lv=Number(first.value);}
      }
      currentRosterFilter=lv;
      const previous=select.value;
      select.innerHTML='';
      MONSTER_TYPES.forEach((m,idx)=>{
        if(m.level!==lv||!canSummonMore(m,1)) return;
        const op=document.createElement('option');op.value=String(idx);
        const status=m.level===4?` · ${getSummonedCount(m.name)}/3 소환`:(m.level>=5&&getSummonedCount(m.name)>0?' · 소환 완료':'');
        op.textContent=`${m.name} (⭐${m.cost})${m.role?' · '+m.role:''}${status}`;
        select.appendChild(op);
      });
      if([...select.options].some(o=>o.value===previous)) select.value=previous;
      if(!select.options.length) {
        const op=document.createElement('option');op.value='';op.textContent='이 레벨에서 현재 소환 가능한 몬스터가 없습니다';op.disabled=true;select.appendChild(op);
      }
      const res=document.getElementById('summon-resource-info');
      if(res) res.innerHTML=`보유 별: <b style="font-size:17px;color:#facc15">⭐${formatPlayerStars(getActivePlayerObject())}</b><br><span style="font-size:11px;color:#cbd5e1">일반 별과 본진 피격 보상 별은 별도 관리됩니다. 레벨이 빨간색이면 현재 별로 1마리도 소환할 수 없습니다.</span>`;
      updateSummonMethodOptions();updateSummonCountOptions();updateSummonCostPreview();
    }
    function updateSummonMethodOptions() {
      const select=document.getElementById('summon-monster-select'),method=document.getElementById('summon-method-select');
      if(!select||!method) return; const m=MONSTER_TYPES[Number(select.value)]; if(!m) return;
      const opts=[];
      if(m.level<=4) opts.push({v:'instant',t:`기존 자기 길 위에 즉시 소환 (Lv.1~4${m.level===4?' · 연속 가능':''})`});
      if(m.level===5) opts.push({v:'mininet',t:'간이 전개도 소환 (개척력 4)'});
      if(m.level>=4) opts.push({v:'net',t:'정육면체 전개도 소환 (Lv.4 이상)'});
      method.innerHTML=opts.map(o=>`<option value="${o.v}">${o.t}</option>`).join('');
      method.value=m.level<=4?'instant':(m.level===5?'mininet':'net');
    }
    function updateSummonCountOptions() {
      const sel=document.getElementById('summon-monster-select'),count=document.getElementById('summon-count-select');
      if(!sel||!count) return; const m=MONSTER_TYPES[Number(sel.value)]; if(!m) return;
      const max=Math.min(4,getSwarmLimit(m.level),Math.max(1,(m.level===4?3-getSummonedCount(m.name):m.level>=5?1-getSummonedCount(m.name):4)));
      const old=Number(count.value||1);
      count.innerHTML=Array.from({length:max},(_,i)=>{const n=i+1;return `<option value="${n}">${n}마리${m.level===1&&n===5?' (별 5개 · 할인 없음)':m.level===2&&n===4?' (15% 할인 · ⭐7)':m.level===3&&n===3?' (15% 할인)':n>1?' (스웜 할인 적용)':''}</option>`;}).join('');
      count.value=String(Math.min(max,old));
    }
    function initRosterTable() {
      const table=document.getElementById('roster-table-content');if(!table)return;
      table.innerHTML='<tr><th>레벨/비용</th><th>이름·역할</th><th>HP/ATK/DEF</th><th>MOV/RNG</th><th>예산 점수</th><th>소환 가능 수</th></tr>';
      for(let level=1;level<=9;level++) {
        const group=MONSTER_TYPES.filter(m=>m.level===level);
        const hdr=document.createElement('tr');hdr.innerHTML=`<td colspan="6" style="background:#172554;color:#93c5fd;font-weight:bold">레벨 ${level} · ${group.length}종</td>`;table.appendChild(hdr);
        group.forEach(m=>{
          const count=getSummonedCount(m.name);
          const state=m.level<=3?'제한 없음':m.level===4?`${count}/3회 소환`:(count>=1?'사용 완료 · 재소환 불가':'1회 사용 가능');
          const tr=document.createElement('tr');tr.innerHTML=`<td>Lv.${m.level} (⭐${m.cost})</td><td>${window.dttPiece(m)} ${m.name}<br><span style="color:#94a3b8">${m.role||m.description||'기본 전투형'}</span></td><td>❤️${m.hp} / ⚔️${m.atk} / 🛡️${m.def}</td><td>👟${m.move} / 🎯${m.range}</td><td>${getMonsterBudgetText(m)}</td><td>${state}</td>`;table.appendChild(tr);
        });
      }
      filterSummonMonsterByLevel();
    }
    function updateSummonCostPreview() {
      const select=document.getElementById('summon-monster-select');if(!select||!select.options.length)return;
      const idx=Number(select.value),m=MONSTER_TYPES[idx];if(!m||select.value===''||select.selectedOptions[0]?.disabled)return;
      const count=Number(document.getElementById('summon-count-select')?.value||1),cost=calculateSummonCost(m,count),available=getAvailableStars(getActivePlayerObject());
      const card=document.getElementById('summon-monster-card-preview');
      if(card)card.innerHTML=`<div style="display:flex;align-items:center;gap:10px"><span style="font-size:26px">${window.dttPiece(m)}</span><div><b style="color:#38bdf8">[Lv.${m.level}] ${m.name}</b><br><span style="font-size:12px;color:#cbd5e1">❤️ HP:${m.hp} | ⚔️ ATK:${m.atk} | 🛡️ DEF:${m.def} | 👟 MOV:${m.move} | 🎯 RNG:${m.range}</span><br><span style="font-size:11px;color:#cbd5e1">역할: ${m.role||m.description||'기본 전투형'} · 예산 ${getMonsterBudgetText(m)}</span></div></div>`;
      const preview=document.getElementById('summon-cost-preview');if(preview)preview.innerHTML=`보유 별: <b style="color:#facc15">⭐${formatPlayerStars(getActivePlayerObject())}</b>　선택: <b>Lv.${m.level} ${m.name} ×${count}</b><br>총 비용: <b style="color:${cost<=available?'#facc15':'#f87171'};font-size:16px">⭐${cost}</b> <span style="font-size:12px;color:${cost<=available?'#86efac':'#f87171'}">${cost<=available?'소환 가능':`별 부족 (${available}/${cost})`}</span><br><span style="font-size:11px;color:#94a3b8">2마리 이상은 25% 할인(반올림). 4마리는 레벨만큼 추가 소모. 2마리 소환은 기존 스웜의 빈자리를 채울 때도 유용합니다.</span>`;
      const btn=document.getElementById('btn-confirm-summon');if(btn){btn.disabled=cost>available;btn.style.opacity=btn.disabled?'.45':'1';btn.title=btn.disabled?'보유 별이 부족합니다.':'';}
    }
    function openSummonModal() {
      if(hasActedThisTurn||phase!=='action'||(isAI&&currentPlayer===2))return;
      const p=getActivePlayerObject();if(getAvailableStars(p)<1){alert('소환할 별이 부족합니다.');return;}
      closeAllModals();document.getElementById('summon-level-filter').value=String(currentRosterFilter||1);filterSummonMonsterByLevel();document.getElementById('summon-modal').style.display='flex';
    }
    function confirmSummonModal() {
      const mIdx=Number(document.getElementById('summon-monster-select').value),count=Number(document.getElementById('summon-count-select').value),method=document.getElementById('summon-method-select').value;
      const m=MONSTER_TYPES[mIdx];if(!m){alert('소환할 수 있는 몬스터를 먼저 선택하세요.');return;}
      const p=getActivePlayerObject();
      if(!canSummonMore(m,count)){alert(m.level===4?`${m.name}은(는) 게임 전체에서 최대 3마리까지 소환할 수 있습니다.`:`${m.name}은(는) 이미 사용 한도에 도달했습니다.`);return;}
      if(count>getSwarmLimit(m.level)||count>(m.level===1?5:4)||(m.level===4&&count>2)){alert(m.level===4?'Lv.4는 한 번에 최대 2마리만 소환할 수 있습니다.':`이 레벨의 스웜 한도는 ${Math.min(4,getSwarmLimit(m.level))}마리입니다.`);return;}
      const cost=calculateSummonCost(m,count);if(getAvailableStars(p)<cost){alert(`별 부족: 필요 ⭐${cost}, 보유 ⭐${formatPlayerStars(p)}`);return;}
      const units=Array.from({length:count},()=>({...m,owner:currentPlayer,remainingMove:m.move,remainingAttacks:m.attacks??1,hasMovedThisTurn:false,hasAttackedThisTurn:false,actionUsedThisTurn:false,isSummonTurn:true,baseAttackUsedThisTurn:false}));
      pendingSummonData={units,method,cost,isPathOnly:false};closeAllModals();
      if(method==='instant'){phase='instant_summon_select';document.getElementById('action-cancel-bar').style.display='flex';alert(m.level===4?'Lv.4 즉시 소환: 자원이 충분하면 연속 사용할 수 있습니다. 본진 직선거리 2칸 이내의 기존 길을 선택하세요.':'기존 자기 길의 본진 직선거리 2칸 이내를 선택하세요.');updateHUD();renderBoard();return;}
      activeNetsList=method==='mininet'?MINI_CUBE_NETS:OFFICIAL_CUBE_NETS;selectedNetIndex=0;pendingShapeIndex=0;currentNetRotation=0;currentNetFlip=false;netPickerStage='shape';document.getElementById('net-back-btn').style.display='none';document.getElementById('btn-back-summon-settings').style.display='inline-block';openNetSelectorDirect();
    }

    function updateActionButtons() {
      const p=getActivePlayerObject();const disabled=hasActedThisTurn||phase!=='action'||(isAI&&currentPlayer===2);
      const set=(id,dis,title='')=>{const el=document.getElementById(id);if(el){el.disabled=!!dis;el.title=title;}};
      const diceLocked=p.lastActionWasDice&&p.stars>0&&p.lastDiceGain>0;
      set('btn-roll',disabled||diceLocked||p.stars>=8,diceLocked?'직전 주사위에서 별을 얻었습니다. 별이 0개이거나 직전 주사위 획득량이 0일 때만 다시 굴릴 수 있습니다.':p.stars>=8?'주사위 별이 기본 최대치 8개입니다. 특별 보상 별은 별도입니다.':'주사위를 굴려 별을 얻습니다.');
      set('btn-single-path',disabled,'연결된 빈칸이면 상대 필드에도 1칸 길을 놓을 수 있습니다.');
      set('btn-destroy',disabled||p.destroyCooldown>0,p.destroyCooldown>0?`길 파괴는 내 턴 기준 ${p.destroyCooldown}턴 후 가능합니다.`:'길 파괴는 최대 5칸이며 선택 순서대로 상하좌우 인접해야 합니다.');
      set('btn-summon',disabled||getAvailableStars(p)<1,getAvailableStars(p)<1?'소환할 별이 부족합니다.':'몬스터 소환 설정을 엽니다.');
    }
    function updateHUD() {
      if(document.getElementById('p1-stars'))document.getElementById('p1-stars').innerText=formatPlayerStars(p1);
      if(document.getElementById('p2-stars'))document.getElementById('p2-stars').innerText=formatPlayerStars(p2);
      document.getElementById('p1-hp').innerText=`${Math.max(0,p1.hp)}/3`;document.getElementById('p2-hp').innerText=`${Math.max(0,p2.hp)}/3`;
      document.getElementById('p1-cd').innerText=p1.destroyCooldown;document.getElementById('p2-cd').innerText=p2.destroyCooldown;
      const banner=document.getElementById('turn-banner'),text=document.getElementById('turn-banner-text');if(banner&&text){banner.className=`turn-banner ${currentPlayer===1?'p1':'p2'}`;const phaseStr=phase==='action'?'액션 페이즈':(phase.includes('select')||phase==='destroy_path'?'배치/선택 중':'전투 페이즈');text.innerHTML=`⚔️ <b>${currentPlayer===1?'플레이어 1 (P1)':'플레이어 2 (P2)'}</b> 차례 (${phaseStr})`;}
      document.getElementById('status-p1').classList.toggle('active-p1',currentPlayer===1);document.getElementById('status-p2').classList.toggle('active-p2',currentPlayer===2);updateActionButtons();updateCombatReadout();
    }

    // Attack distance has weighted diagonal steps: orthogonal 1, diagonal 2, knight-shape 4.
    function getAttackDistance(sr,sc,tr,tc,targetType='') {
      const weighted=(r2,c2)=>{const dr=Math.abs(r2-sr),dc=Math.abs(c2-sc);if(dr===0)return dc;if(dc===0)return dr;return 2*Math.max(dr,dc);};
      if(targetType==='base_p1'||targetType==='base_p2'){const br=targetType==='base_p1'?9:0;return Math.min(weighted(br,3),weighted(br,4));}
      return weighted(tr,tc);
    }
    function resolveUnitAttack(unit,sr,sc,tr,tc,player=currentPlayer,allowFriendly=false) {
      const source=board[sr][sc],target=board[tr][tc];if(!source?.units?.length||!target)return false;
      const isBase=(player===1&&target.type==='base_p2')||(player===2&&target.type==='base_p1');
      const distance=getAttackDistance(sr,sc,tr,tc,target.type);
      const stackActors=source.units.filter(u=>u.owner===player);
      const attackers=stackActors.filter(u=>u.range>=distance&&getUnitRemainingAttacks(u)>0);
      if(!attackers.length)return false;
      if(isBase&&source.units.some(u=>u.baseAttackUsedThisTurn)){logMessage('이 스웜은 이번 턴에 이미 본진을 공격했습니다.',player);return false;}
      let defender=null,friendly=false;
      if(!isBase){
        const eligible=(target.units||[]).filter(u=>allowFriendly?u.owner===player:u.owner!==player);
        if(!eligible.length)return false;
        defender=eligible[Math.floor(Math.random()*eligible.length)];friendly=defender.owner===player;
      }
      // A swarm commits as a single action. All available members spend one attack, while only members whose own range reaches the selected target contribute damage.
      stackActors.filter(u=>getUnitRemainingAttacks(u)>0).forEach(u=>{u.remainingAttacks=Math.max(0,getUnitRemainingAttacks(u)-1);u.hasAttackedThisTurn=true;u.actionUsedThisTurn=true;});
      if(isBase){
        const enemy=player===1?p2:p1;enemy.hp=Math.max(0,enemy.hp-1);
        const before=Number(enemy.baseRewardStars||0);enemy.baseRewardStars=Math.min(2,before+1);
        source.units.forEach(u=>u.baseAttackUsedThisTurn=true);
        const reward=enemy.baseRewardStars>before?'별도 본진 보상 +1⭐': '본진 보상 별 한도(2)에 도달';
        logMessage(`🚨 본진 피격! P${player===1?2:1} 본진 HP ${enemy.hp}/3 · ${reward} (일반 별과 분리 저장: ${formatPlayerStars(enemy)})`,player);
      } else {
        let totalDamage=0;const detail=[];
        for(const attacker of attackers){
          const raw=attacker.atk-defender.def;
          if(raw>0){totalDamage+=raw;detail.push(`${attacker.name} ${attacker.atk}−${defender.def}=+${raw}`);}
          else {const roll=Math.floor(Math.random()*6)+1;if(roll===6){totalDamage+=1;detail.push(`${attacker.name} ${attacker.atk}−${defender.def}=${raw}, 럭키 ${roll}=+1`);}else detail.push(`${attacker.name} ${attacker.atk}−${defender.def}=${raw}, 럭키 ${roll}=+0`);}
        }
        defender.hp-=totalDamage;
        logMessage(`${friendly?'🟠 아군 공격':'⚔️ 스웜 단일 대상 공격'}: ${defender.name}에게 총 피해 ${totalDamage} · ${detail.join(' | ')}`,player);
        if(defender.hp<=0){logMessage(`💀 ${friendly?'아군 ':''}${defender.name} 파괴`,player);const st=uniqueMonsterStates[defender.name];if(st)st.isAlive=MONSTER_TYPES.some(m=>m.name===defender.name&&board.some(row=>row.some(cell=>cell.units?.some(u=>u.name===defender.name))));const ix=target.units.indexOf(defender);if(ix>=0)target.units.splice(ix,1);}
      }
      updateHUD();renderBoard();dttDeferAttack(sr,sc,tr,tc);checkWinConditions();return true;
    }

    // Allow a one-tile extension on either side's field when attached to any existing path/base.
    const _v17OnCellClick=onCellClick;
    onCellClick=function(r,c) {
      if(phase==='single_path_select') {
        const cell=board[r][c];if(!cell||cell.type==='void'||cell.type!=='empty'){alert('빈 필드 칸에만 길을 만들 수 있습니다.');return;}
        const connected=NEIGHBORS4.some(n=>{const rr=r+n.r,cc=c+n.c;if(rr<0||rr>=10||cc<0||cc>=8)return false;const t=board[rr][cc];return t.type==='path'||t.type==='base_p1'||t.type==='base_p2';});
        if(!connected){alert('어느 플레이어의 길 또는 본진과 상하좌우로 연결되어야 합니다.');return;}
        markNewPathCells([{r,c}],currentPlayer);finishActionAndAutoTransition(`[길 생성] P${currentPlayer} (${r},${c}) · 연결된 상대 필드에도 생성 가능`);return;
      }
      return _v17OnCellClick(r,c);
    };

    // The player-facing action no longer includes terrain-only six-face expansion. Nets are for eligible summons.
    function placeAINetPath(){return false;}
    function getLegalSummonOptions(player,stars) {
      const opts=[];const netPlacements=getAIValidNetPlacement(OFFICIAL_CUBE_NETS,player,'summon');const miniPlacements=getAIValidNetPlacement(MINI_CUBE_NETS,player,'summon');
      for(const m of MONSTER_TYPES){if(m.cost>stars||!canSummonMore(m,1))continue;
        if(m.level<=4){const inst=getAIInstantCells(player,m);if(inst.length)opts.push({monster:m,method:'instant',placement:inst[0],score:m.level*80+getMonsterBaseStatScore(m)+8});}
        if(m.level===4&&netPlacements.length)opts.push({monster:m,method:'net',placement:netPlacements[0],score:m.level*100+getMonsterBaseStatScore(m)+3});
        if(m.level===5){if(miniPlacements.length)opts.push({monster:m,method:'mininet',placement:miniPlacements[0],score:m.level*85+getMonsterBaseStatScore(m)});if(netPlacements.length)opts.push({monster:m,method:'net',placement:netPlacements[0],score:m.level*100+getMonsterBaseStatScore(m)+3});}
        if(m.level>=6&&netPlacements.length)opts.push({monster:m,method:'net',placement:netPlacements[0],score:m.level*100+getMonsterBaseStatScore(m)+3});
      }
      return opts.sort((a,b)=>b.score-a.score);
    }
    // Start every match with distinct normal and base-hit star pools.
    const _v17StartGame=startGame;
    startGame=function(vsAI,diff){_v17StartGame(vsAI,diff);p1.baseRewardStars=0;p2.baseRewardStars=0;updateHUD();};

    function openRulebook() {
      closeAllModals();const content=document.getElementById('rulebook-content');
      content.innerHTML=`
        <h3 style="color:#38bdf8">1. 별과 본진</h3>
        - 일반 별은 주사위로 얻으며 기본 최대 8개입니다. 정식 전개도 소환으로 별을 추가 획득하지 않습니다. 일반 소환력의 기본 보유 상한은 8개입니다. ⓘ에 마우스를 올리면 초과 획득 조건을 확인할 수 있습니다.<br>
        - 본진이 공격받으면 별도 보상 별을 1개 얻습니다. 이 별은 최대 2개까지 저장되며 일반 별과 분리 표시됩니다(예: 8 + 2). 본진 보상 별은 연속 주사위 제한/페널티 판정에 관여하지 않습니다.<br>
        - 본진 체력은 3이며 본진을 공격할 때마다 체력은 1 감소합니다.<br><br>
        <h3 style="color:#38bdf8">2. 길과 전개도</h3>
        - 1칸 길은 빈칸 중 어느 플레이어의 길 또는 본진에 상하좌우로 연결되면 양쪽 필드 어디든 설치할 수 있습니다. 전개도만으로 땅을 놓는 별도 행동은 제거했습니다.<br>
        - 몬스터 소환용 정식 전개도는 Lv.4 이상에서 사용할 수 있습니다. 시작 면(몬스터가 놓이는 앵커)만 자기 필드 안에 있고 아군 길/본진에 닿으면 되며, 나머지 면은 상대 필드로 넘어가도 됩니다. 전개도는 회전 및 좌우 반전할 수 있고, 시작 면은 6개 면 중 선택합니다.<br>
        - 소환 방식은 몬스터 레벨이 아니라 실제 소환력 비용으로 결정합니다. 비용 1~2는 기존 길 위 즉시 소환, 3~5는 즉시 소환 또는 간이 전개도, 6~7은 간이 또는 정식 전개도, 8 이상은 정식 전개도를 사용할 수 있습니다. 2마리 이상 무리 소환은 방식 선택용 등급 비용만 실제 비용에서 1을 빼며, 실제 소모량은 줄지 않습니다. 간이 전개도는 개척력 4개, 정식 전개도는 개척력 5개입니다. Lv.4 즉시 소환은 소환력과 합법적 배치 공간이 있으면 연속 사용할 수 있습니다.<br>
        - 정식 전개도 소환 자체로 별(소환력)은 추가 지급되지 않습니다. 정식 전개도의 이점은 6칸의 경로를 확장하며 몬스터를 배치할 수 있다는 점입니다. 무리 소환 할인은 별도 규칙입니다.<br><br>
        <h3 style="color:#38bdf8">3. 몬스터 소환과 스웜</h3>
        - Lv.1~3 몬스터는 종류별 생산 제한이 없습니다. Lv.4는 같은 종류를 게임 전체에서 최대 3마리까지 소환할 수 있습니다. Lv.5 이상은 종류별 1회만 소환할 수 있고, 사망해도 재소환할 수 없습니다.<br>
        - 한 칸 스웜 한도는 Lv.1 5마리, Lv.2 4마리, Lv.3 이상 3마리입니다. Lv.1~2는 같은 레벨이면 다른 종류도 함께 겹칠 수 있고, Lv.3 이상은 같은 종류끼리만 겹칠 수 있습니다. 스웜은 분리할 수 없습니다.<br>
        - 2마리 이상 동시 소환 시 총비용의 25%를 할인하고 정수 별로 반올림합니다(최소 1⭐). 4마리 동시 소환 시 할인 적용 후 레벨만큼 추가 별을 소모합니다. 2마리 소환은 기존 스웜의 빈자리를 채울 때도 의미가 있습니다.<br><br>
        <h3 style="color:#38bdf8">4. 이동과 공격</h3>
        - 스웜은 한 덩어리로 이동하며 이동력을 나누어 쓸 수 있습니다. 몬스터 칸을 뛰어넘을 수 없습니다. 이동 후 공격할 수 있지만, 공격 후 이동은 불가능합니다. 소환한 턴에는 이동·공격할 수 없습니다.<br>
        - 가중 사거리: 같은 행/열은 칸 차이 그대로, 대각선은 2×최대(행 차이, 열 차이)입니다. 옆 대각선은 거리 2, (2,1) 나이트형은 거리 4입니다. 아군 몬스터는 확인 후 공격할 수 있으나 자기 자신과 아군 본진은 공격할 수 없습니다.<br>
        - 스웜이 공격할 때는 공격 대상 하나만 선택합니다. 대상 스웜에서는 무작위로 한 개체가 피격됩니다. 공격하는 스웜은 각 개체의 사거리가 닿는 경우에 한해 공격력−방어력을 계산한 뒤 피해를 합산해 해당 대상 한 개체에만 적용합니다. 스웜 전체가 한 번의 행동으로 공격에 참여하므로 각 개체의 공격 횟수는 1회 소모됩니다. 본진 공격은 스웜당 한 턴에 HP 1만 감소시킵니다.<br>
        - 공격력−방어력이 0 이하인 공격 참여 개체는 각자 럭키스트라이크 주사위를 굴립니다. 6이면 방어력을 무시하고 피해 1, 그 외에는 피해 0이며 결과가 로그에 기록됩니다.<br><br>
        <h3 style="color:#38bdf8">5. 몬스터 예산 점수</h3>
        - 계산 점수 = HP + 공격력 + 방어력 비용 + 이동 비용 + 사거리 비용입니다. 방어력 비용은 Lv.1~5에서 DEF×1.5, Lv.6 이상에서 (DEF−1)×1.5이며(최소 0), 이동 비용은 (MOV−1)×이동 가중치입니다. 이동 가중치는 Lv.1~2 ×1, Lv.3 ×1.5, Lv.4 이상 ×2입니다. 사거리 비용은 기본 사거리 가중치(RNG×Lv.1~3 ×1, Lv.4~5 ×1.5, Lv.6 이상 ×2)에 더해 RNG 3부터 +1, RNG 4부터 추가 +2를 적용합니다.<br>
        - 목표 배율은 Lv.1~2 ×4.0, Lv.3 ×3.7, Lv.4 ×3.5, Lv.5 ×3.4, Lv.6 ×3.3, Lv.7 ×3.2, Lv.8 ×3.1, Lv.9 ×3.0입니다. Lv.6은 총 방어력 3까지, Lv.7 이상은 총 방어력 4까지 가능하지만 높은 방어력은 방어 특화 컨셉에 한정합니다.<br><br>
        <h3 style="color:#38bdf8">6. 턴과 길 파괴</h3>
        - 한 액션 페이즈에 주 행동 하나를 선택합니다. 주사위로 일반 별을 얻은 뒤 별 획득량이 0보다 크고 보유 일반 별이 남아 있으면 연속 주사위는 제한됩니다. 별이 0개이거나 직전 획득량이 0이면 다시 굴릴 수 있으며, 연속 굴림 보상은 주사위 결과 보상에서 1을 뺍니다(최소 0). 별도 본진 보상 별은 이 판정과 무관합니다.<br>
        - 길 파괴는 최대 2칸이고 2칸이면 상하좌우로 인접해야 합니다. 몬스터가 있거나 강화된 길은 파괴할 수 없습니다. 쿨타임은 자기 턴 기준입니다. 별이 부족하거나 쿨타임 중인 선택지는 비활성화되고, 마우스를 올리면 사유가 표시됩니다.`;
      document.getElementById('rulebook-modal').style.display='flex';
    }

    // Ensure the next match starts from a clean reserve pool; update current in-play HUD.
    function version180AfterLoad() {
      document.querySelectorAll('.star-info').forEach(el=>el.setAttribute('aria-label','특별 보상으로 초과 획득 가능'));
      updateHUD();
    }

    window.onload = () => {
        initRosterTable();
    };
                        // ===== v1.9.0 overrides: consistent stat curve, base range cap, and tactical AI =====
    function getMonsterBudgetMultiplier(level) {
      return ({1:4.0,2:4.0,3:3.7,4:3.5,5:3.4,6:3.3,7:3.2,8:3.1,9:3.0})[level] || 3.0;
    }
    function getMoveBudgetWeight(level) { return level<=2?1.0:(level===3?1.5:2.0); }
    function getRangeBudgetWeight(level) { return level<=3?1.0:(level<=5?1.5:2.0); }
    function getMonsterBudgetScore(monster) {
      const defCost=monster.level>=6?Math.max(0,monster.def-1)*1.5:monster.def*1.5;
      return monster.hp+monster.atk+defCost+(monster.move-1)*getMoveBudgetWeight(monster.level)+monster.range*getRangeBudgetWeight(monster.level);
    }
    function getMonsterBudgetText(monster) {
      const weight=getRangeBudgetWeight(monster.level);
      return `${getMonsterBudgetScore(monster).toFixed(1)} / 목표 ${(monster.level*getMonsterBudgetMultiplier(monster.level)).toFixed(1)} (방어×1.5 · 이동×${getMoveBudgetWeight(monster.level)} · 사거리×${weight})`;
    }
    function isRangedConcept(m) {
      return /궁수|사수|저격|사격|원거리|투척|석궁|화살|투석|화포|마도|사제|정령|마법|드래곤킨|용혈|용장군|용군주|군주|사령술사/.test(`${m.name} ${m.role||''}`);
    }
    function rebalanceMonsterRoster() {
      for(const m of MONSTER_TYPES) {
        m.cost=m.level;
        m.move=Math.max(1,Math.round(m.move||1));
        m.attacks=Math.max(1,Math.round(m.attacks||1));
        if(m.level<=3) m.def=0;
        else if(m.level<=5) m.def=isDefenseSpecialist(m)?1:0;
        else {
          const specialist=isDefenseSpecialist(m);
          if(!specialist) m.def=1;
          else m.def=Math.max(2,Math.round(m.def||2));
          m.def=Math.min(m.level===6?3:4,Math.max(1,m.def));
        }
        const concept=`${m.name} ${m.role||''}`;
        if(/공성|투석|화포|발리스타|드워프 거석 투석기/.test(concept)) m.range=4;
        else if(/저격|석궁|아르케니아 잿불술사|실반 귀족 궁수|실반 달그늘 궁수/.test(concept)) m.range=3;
        else if(isRangedConcept(m)) m.range=2;
        else m.range=1;
        m.range=Math.max(1,Math.min(4,Math.round(m.range||1)));
        const target=m.level*getMonsterBudgetMultiplier(m.level);
        const minDef=m.level>=6?1:0;
        for(let guard=0;guard<40;guard++) {
          const defCost=m.level>=6?Math.max(0,m.def-minDef)*1.5:m.def*1.5;
          const other=m.atk+defCost+(m.move-1)*getMoveBudgetWeight(m.level)+m.range*getRangeBudgetWeight(m.level);
          const hp=Math.floor(target-other+1e-8);
          if(hp>=1) {m.hp=hp;break;}
          if(m.move>1) m.move--;
          else if(m.atk>1) m.atk--;
          else if(m.range>1) m.range--;
          else if(m.def>minDef) m.def--;
          else {m.atk=1;m.hp=1;break;}
        }
        m.maxHp=m.hp;
        m.description=m.description||m.role||'기본 전투형';
      }
    }
    rebalanceMonsterRoster();

    // Level 4 gets neither discount nor the four-unit surcharge: one batch is at most two.
    function calculateSummonCost(monster,count) {
      const raw=monster.cost*count;
      if(monster.level===4) return count<=2?raw:Infinity;
      const discounted=count>1?Math.max(1,Math.round(raw*0.75)):raw;
      return discounted+(count===4?monster.level:0);
    }
    // Defense in depth: the dropdown caps Lv.4 at two, and the final confirmation validates it too.
    const v19PreviousConfirmSummonModal=confirmSummonModal;
    confirmSummonModal=function() {
      const index=Number(document.getElementById('summon-monster-select')?.value);
      const monster=MONSTER_TYPES[index];
      const count=Number(document.getElementById('summon-count-select')?.value||1);
      if(monster?.level===4&&count>2){alert('Lv.4 몬스터는 한 번에 최대 2마리까지 소환할 수 있으며, 2마리 동시 소환은 기본 합계에서 별 1개를 할인합니다.');return;}
      return v19PreviousConfirmSummonModal();
    };
    function updateSummonCountOptions() {
      const sel=document.getElementById('summon-monster-select'),count=document.getElementById('summon-count-select');
      if(!sel||!count) return;
      const m=MONSTER_TYPES[Number(sel.value)];if(!m)return;
      const lifetimeRemain=m.level===4?Math.max(0,3-getSummonedCount(m.name)):m.level>=5?Math.max(0,1-getSummonedCount(m.name)):4;
      const batchLimit=m.level===4?2:(m.level>=5?1:Math.min(4,getSwarmLimit(m.level)));
      const max=Math.max(1,Math.min(batchLimit,getSwarmLimit(m.level),lifetimeRemain||1));
      const old=Number(count.value||1);
      count.innerHTML=Array.from({length:max},(_,i)=>{
        const n=i+1;let note='';
        if(m.level===4) note=' (할인 없음)';
        else if(n===4) note=` (할인 후 레벨 추가비용 +⭐${m.level})`;
        else if(n>1) note=' (25% 스웜 할인)';
        return `<option value="${n}">${n}마리${note}</option>`;
      }).join('');
      count.value=String(Math.min(max,old));
    }
    function updateSummonCostPreview() {
      const select=document.getElementById('summon-monster-select');
      if(!select||!select.options.length)return;
      const idx=Number(select.value),m=MONSTER_TYPES[idx];
      if(!m||select.value===''||select.selectedOptions[0]?.disabled)return;
      const count=Number(document.getElementById('summon-count-select')?.value||1);
      const cost=calculateSummonCost(m,count),available=getAvailableStars(getActivePlayerObject());
      const card=document.getElementById('summon-monster-card-preview');
      if(card)card.innerHTML=`<div style="display:flex;align-items:center;gap:10px"><span style="font-size:26px">${window.dttPiece(m)}</span><div><b style="color:#38bdf8">[Lv.${m.level}] ${m.name}</b><br><span style="font-size:12px;color:#cbd5e1">❤️ HP:${m.hp} | ⚔️ ATK:${m.atk} | 🛡️ DEF:${m.def} | 👟 MOV:${m.move} | 🎯 RNG:${m.range}</span><br><span style="font-size:11px;color:#cbd5e1">역할: ${m.role||m.description||'기본 전투형'} · 예산 ${getMonsterBudgetText(m)}</span></div></div>`;
      let note=m.level===4?'Lv.4는 한 번에 최대 2마리이며, 2마리 동시 소환은 기본 합계에서 별 1개를 할인합니다.':count===4?`25% 할인 후 레벨 ${m.level}만큼 추가 비용이 붙습니다.`:count>1?'다중 소환 비용에 25% 할인(반올림)이 적용됩니다.':'단일 소환은 할인되지 않습니다.';
      const preview=document.getElementById('summon-cost-preview');
      if(preview)preview.innerHTML=`보유 별: <b style="color:#facc15">⭐${formatPlayerStars(getActivePlayerObject())}</b>　선택: <b>Lv.${m.level} ${m.name} ×${count}</b><br>총 비용: <b style="color:${cost<=available?'#facc15':'#f87171'};font-size:16px">⭐${cost}</b> <span style="font-size:12px;color:${cost<=available?'#86efac':'#f87171'}">${cost<=available?'소환 가능':`별 부족 (${available}/${cost})`}</span><br><span style="font-size:11px;color:#94a3b8">${note}</span>`;
      const btn=document.getElementById('btn-confirm-summon');
      if(btn){btn.disabled=cost>available;btn.style.opacity=btn.disabled?'.45':'1';btn.title=btn.disabled?'보유 별이 부족합니다.':'';}
    }

    // Range 4 can strike distant monsters, but any base attack is capped at two weighted cells.
    function getEffectiveAttackRange(unit,targetType='') {
      return targetType==='base_p1'||targetType==='base_p2' ? Math.min(2,Number(unit?.range||1)) : Number(unit?.range||1);
    }
    function unitCanAttackBaseFromCell(cell,unit) {
      if(!cell?.units?.length||!canUnitAttack(unit)||cell.units.some(u=>u.baseAttackUsedThisTurn))return false;
      const enemyBase=currentPlayer===1?'base_p2':'base_p1';
      for(let r=0;r<10;r++)for(let c=0;c<8;c++)if(board[r][c].type===enemyBase&&getAttackDistance(cell.r,cell.c,r,c,enemyBase)<=getEffectiveAttackRange(unit,enemyBase))return true;
      return false;
    }
    function hasAnyCombatActions(player) {
      for(let r=0;r<10;r++)for(let c=0;c<8;c++){
        const cell=board[r][c];if(!cell.units?.length)continue;
        const mine=cell.units.filter(u=>u.owner===player&&!u.isSummonTurn);if(!mine.length)continue;
        if((!cell.units.some(u=>u.hasAttackedThisTurn)||canStreetThrowerStackMoveAfterAttack(cell))&&getStackRemainingMove(cell)>0){
          for(let tr=0;tr<10;tr++)for(let tc=0;tc<8;tc++){const d=getPathDistance(r,c,tr,tc);if(d>0&&Number.isFinite(d)&&d<=getStackRemainingMove(cell))return true;}
        }
        for(const targetUnit of mine){if(getUnitRemainingAttacks(targetUnit)<=0)continue;
          for(let tr=0;tr<10;tr++)for(let tc=0;tc<8;tc++){
            if(tr===r&&tc===c)continue;const t=board[tr][tc];
            const enemyBase=(player===1&&t.type==='base_p2')||(player===2&&t.type==='base_p1');
            const targetExists=!!t.units?.some(x=>x.owner!==player);
            if(!enemyBase&&!targetExists)continue;
            const d=getAttackDistance(r,c,tr,tc,t.type);
            if(d>getEffectiveAttackRange(targetUnit,t.type))continue;
            if(enemyBase&&cell.units.some(x=>x.baseAttackUsedThisTurn))continue;
            return true;
          }
        }
      }
      return false;
    }

    const v19PreviousRenderBoard=renderBoard;
    renderBoard = function() {
      v19PreviousRenderBoard();
      if(!(phase==='combat'&&activeCombatMode==='attack'&&selectedUnitCell))return;
      const sr=selectedUnitCell.r,sc=selectedUnitCell.c,src=board[sr]?.[sc];if(!src?.units?.length)return;
      document.querySelectorAll('#game-grid .cell').forEach(el=>{
        const r=Number(el.dataset.r),c=Number(el.dataset.c),t=board[r]?.[c];if(!t)return;
        const base=(currentPlayer===1&&t.type==='base_p2')||(currentPlayer===2&&t.type==='base_p1');if(!base)return;
        const d=getAttackDistance(sr,sc,r,c,t.type);
        const max=Math.max(0,...src.units.filter(u=>u.owner===currentPlayer&&getUnitRemainingAttacks(u)>0).map(u=>getEffectiveAttackRange(u,t.type)));
        if(d>max){el.style.outline='none';}
        else el.style.outline='2px solid #f87171';
      });
    };

    // Re-use the game's real combat resolver, but determine the attackers using the effective target range.
    function resolveUnitAttack(unit,sr,sc,tr,tc,player=currentPlayer,allowFriendly=false) {
      const source=board[sr]?.[sc],target=board[tr]?.[tc];if(!source?.units?.length||!target)return false;
      const isEnemyBase=(player===1&&target.type==='base_p2')||(player===2&&target.type==='base_p1');
      const isOwnBase=(player===1&&target.type==='base_p1')||(player===2&&target.type==='base_p2');if(isOwnBase)return false;
      playGameSfx('attack');
      const distance=getAttackDistance(sr,sc,tr,tc,target.type);
      const stackActors=source.units.filter(u=>u.owner===player);
      const attackers=stackActors.filter(u=>(!isEnemyBase||!(u.isSummonTurn&&window.v140IsAmbushUnit(u)))&&getEffectiveAttackRange(u,target.type)>=distance&&getUnitRemainingAttacks(u)>0);
      if(!attackers.length)return false;
      if(isEnemyBase&&source.units.some(u=>u.baseAttackUsedThisTurn)){logMessage('이 스웜은 이번 턴에 이미 본진을 공격했습니다.',player);return false;}
      let defender=null,friendly=false;
      if(!isEnemyBase){const eligible=(target.units||[]).filter(u=>allowFriendly?u.owner===player:u.owner!==player);if(!eligible.length)return false;defender=eligible[Math.floor(Math.random()*eligible.length)];friendly=defender.owner===player;}
      // One stack attack is one target selection: participating members calculate damage individually, then damage is applied to one randomly selected defender.
      stackActors.filter(u=>getUnitRemainingAttacks(u)>0).forEach(u=>{u.remainingAttacks=Math.max(0,getUnitRemainingAttacks(u)-1);u.hasAttackedThisTurn=true;u.actionUsedThisTurn=true;});
      if(isEnemyBase){const enemy=player===1?p2:p1;enemy.hp=Math.max(0,enemy.hp-1);enemy.baseRewardStars=Math.min(2,Math.max(0,Number(enemy.baseRewardStars||0))+1);source.units.forEach(u=>u.baseAttackUsedThisTurn=true);const reward=enemy.baseRewardStars<2?'별도 본진 보상 +1⭐':'별도 본진 보상 별 한도(2)에 도달';logMessage(`🚨 본진 피격! P${player===1?2:1} 본진 HP ${enemy.hp}/3 · ${reward} (${formatPlayerStars(enemy)})`,player);}
      else {
        let totalDamage=0;const detail=[];
        for(const attacker of attackers){const raw=attacker.atk-defender.def;if(raw>0){totalDamage+=raw;detail.push(`${attacker.name} ${attacker.atk}−${defender.def}=+${raw}`);}else{const roll=Math.floor(Math.random()*6)+1;if(roll===6){totalDamage+=1;detail.push(`${attacker.name} ${attacker.atk}−${defender.def}=${raw}, 럭키 ${roll}=+1`);}else detail.push(`${attacker.name} ${attacker.atk}−${defender.def}=${raw}, 럭키 ${roll}=+0`);}}
        defender.hp-=totalDamage;logMessage(`${friendly?'🟠 아군 공격':'⚔️ 스웜 단일 대상 공격'}: ${defender.name}에게 총 피해 ${totalDamage} · ${detail.join(' | ')}`,player);
        if(defender.hp<=0){logMessage(`💀 ${friendly?'아군 ':''}${defender.name} 파괴`,player);const st=uniqueMonsterStates[defender.name];if(st)st.isAlive=MONSTER_TYPES.some(m=>m.name===defender.name&&board.some(row=>row.some(cell=>cell.units?.some(u=>u.name===defender.name))));const ix=target.units.indexOf(defender);if(ix>=0)target.units.splice(ix,1);}
      }
      updateHUD();renderBoard();dttDeferAttack(sr,sc,tr,tc);checkWinConditions();return true;
    }

    // Override the attack click branch so long-range monsters cannot bypass the base-range cap.
    const v19PreviousOnCellClick=onCellClick;
    onCellClick=function(r,c) {
      if(phase==='combat'&&activeCombatMode==='attack'&&selectedUnitCell){
        const sr=selectedUnitCell.r,sc=selectedUnitCell.c,source=board[sr]?.[sc],cell=board[r]?.[c],unit=source?.units?.[selectedUnitIndex??0];
        if(!source||!unit||!cell||unit.owner!==currentPlayer||unit.isSummonTurn){cancelCombatSelection();return;}
        if(r===sr&&c===sc){alert('자기 자신이 서 있는 칸은 공격할 수 없습니다.');return;}
        const isBase=(currentPlayer===1&&cell.type==='base_p2')||(currentPlayer===2&&cell.type==='base_p1');
        const defender=cell.units?.find(u=>u.owner!==currentPlayer)||cell.units?.find(u=>u.owner===currentPlayer);
        if(!isBase&&!defender){alert('공격 대상 몬스터 또는 적 본진을 선택하세요.');return;}
        const d=getAttackDistance(sr,sc,r,c,cell.type);
        const stackRange=Math.max(0,...source.units.filter(x=>x.owner===currentPlayer&&getUnitRemainingAttacks(x)>0).map(x=>getEffectiveAttackRange(x,cell.type)));
        if(d>stackRange){alert(`사거리 초과: 계산 거리 ${d}, 이 대상에 대한 스웜 사거리 ${stackRange}입니다. 본진 공격은 최대 2칸입니다.`);return;}
        const friendly=!isBase&&cell.units.some(u=>u.owner===currentPlayer);
        if(friendly&&!confirm('아군 스웜입니다. 피격 개체는 무작위로 1마리 선택됩니다. 공격하시겠습니까?'))return;
        const ok=resolveUnitAttack(unit,sr,sc,r,c,currentPlayer,friendly);
        if(ok){activeCombatMode=null;selectedUnitCell=null;selectedUnitIndex=null;document.getElementById('combat-selection-bar').style.display='none';closeMonsterCard();updateHUD();scheduleAutoEndIfNoCombatActions();}
        return;
      }
      return v19PreviousOnCellClick(r,c);
    };

    // Cube net validator: connected hexomino, six distinct cube-face normals, and unique under rotation/reflection.
    function validateOfficialCubeNets() {
      if(!Array.isArray(OFFICIAL_CUBE_NETS)||OFFICIAL_CUBE_NETS.length!==11)return false;
      function canonical(coords,reflect,rot){let pts=coords.map(p=>({r:p.r,c:reflect?-p.c:p.c}));for(let i=0;i<rot;i++)pts=pts.map(p=>({r:p.c,c:-p.r}));const mr=Math.min(...pts.map(p=>p.r)),mc=Math.min(...pts.map(p=>p.c));return pts.map(p=>`${p.r-mr},${p.c-mc}`).sort().join('|');}
      const canon=new Set();
      for(const net of OFFICIAL_CUBE_NETS){
        const pts=net.shape;if(!Array.isArray(pts)||pts.length!==6)return false;
        const keys=new Set(pts.map(p=>`${p.r},${p.c}`));if(keys.size!==6)return false;
        const seen=new Set([`${pts[0].r},${pts[0].c}`]),queue=[pts[0]];
        while(queue.length){const cur=queue.shift();for(const n of NEIGHBORS4){const nr=cur.r+n.r,nc=cur.c+n.c,k=`${nr},${nc}`;if(keys.has(k)&&!seen.has(k)){seen.add(k);queue.push({r:nr,c:nc});}}}
        if(seen.size!==6)return false;
        const neg=v=>v.map(x=>-x);const eq=(a,b)=>a.every((x,i)=>x===b[i]);
        const orient={u:[1,0,0],v:[0,1,0],n:[0,0,1]};const orientations=new Map([[`${pts[0].r},${pts[0].c}`,orient]]);const q=[pts[0]];
        while(q.length){const cur=q.shift(),key=`${cur.r},${cur.c}`,o=orientations.get(key);for(const nb of NEIGHBORS4){const nr=cur.r+nb.r,nc=cur.c+nb.c,k=`${nr},${nc}`;if(!keys.has(k))continue;let next;if(nb.c===1)next={u:neg(o.n),v:o.v,n:o.u};else if(nb.c===-1)next={u:o.n,v:o.v,n:neg(o.u)};else if(nb.r===1)next={u:o.u,v:neg(o.n),n:o.v};else next={u:o.u,v:o.n,n:neg(o.v)};if(!orientations.has(k)){orientations.set(k,next);q.push({r:nr,c:nc});}else{const prior=orientations.get(k);if(!eq(prior.n,next.n)||!eq(prior.u,next.u)||!eq(prior.v,next.v))return false;}}}
        const normals=new Set([...orientations.values()].map(o=>o.n.join(',')));if(normals.size!==6)return false;
        const group=new Set();for(let f=0;f<2;f++)for(let rot=0;rot<4;rot++)group.add(canonical(pts,!!f,rot));const signature=[...group].sort()[0];if(canon.has(signature))return false;canon.add(signature);
      }
      return canon.size===11;
    }

    // --- Shared board evaluation helpers for tactical AI ---
    function v19PlayerBaseCells(player){const r=player===1?9:0;return [{r,c:3},{r,c:4}];}
    function v19ReachableCells(sr,sc,maxMove,player) {
      const out=[{r:sr,c:sc,d:0}],seen=new Set([`${sr},${sc}`]);
      for(let i=0;i<out.length;i++){const cur=out[i];if(cur.d>=maxMove)continue;for(const n of NEIGHBORS4){const nr=cur.r+n.r,nc=cur.c+n.c;if(nr<0||nr>=10||nc<0||nc>=8)continue;const k=`${nr},${nc}`,cell=board[nr][nc];if(seen.has(k)||cell.type!=='path'||cell.units?.length)continue;seen.add(k);out.push({r:nr,c:nc,d:cur.d+1});}}
      return out;
    }
    function v19ConnectedPathSet(player) {
      const seen=new Set(),queue=[];for(const b of v19PlayerBaseCells(player)){const k=`${b.r},${b.c}`;seen.add(k);queue.push(b);}
      for(let i=0;i<queue.length;i++){const cur=queue[i];for(const n of NEIGHBORS4){const nr=cur.r+n.r,nc=cur.c+n.c;if(nr<0||nr>=10||nc<0||nc>=8)continue;const cell=board[nr][nc];if(cell.type!=='path')continue;const k=`${nr},${nc}`;if(!seen.has(k)){seen.add(k);queue.push({r:nr,c:nc});}}}
      return seen;
    }
    function v19ExpectedDamage(attackers,defender) {
      let dist=[1];
      for(const a of attackers){const raw=a.atk-defender.def;if(raw>0){const next=Array(dist.length+raw).fill(0);for(let i=0;i<dist.length;i++)next[i+raw]+=dist[i];dist=next;}else{const next=Array(dist.length+2).fill(0);for(let i=0;i<dist.length;i++){next[i]+=dist[i]*5/6;next[i+1]+=dist[i]/6;}dist=next;}}
      let expected=0,ko=0;for(let d=0;d<dist.length;d++){expected+=Math.min(d,Math.max(0,defender.hp))*dist[d];if(d>=defender.hp)ko+=dist[d];}
      return {expectedDamage:expected,koProbability:ko};
    }
    function v19PotentialAttackersAt(units,sr,sc,targetR,targetC,targetCell) {
      const distance=getAttackDistance(sr,sc,targetR,targetC,targetCell.type);
      return units.filter(u=>getEffectiveAttackRange(u,targetCell.type)>=distance&&(u.attacks??1)>0);
    }
    function v19BuildThreatMap(attackerPlayer) {
      const enemyPlayer=attackerPlayer===1?2:1;
      const map=Array.from({length:10},()=>Array(8).fill(0));
      const sources=[];
      for(let r=0;r<10;r++)for(let c=0;c<8;c++){const units=(board[r][c].units||[]).filter(u=>u.owner===attackerPlayer);if(units.length)sources.push({r,c,units,maxMove:Math.max(0,Math.min(...units.map(u=>Number(u.move||1))))});}
      for(const src of sources){
        const reach=v19ReachableCells(src.r,src.c,src.maxMove,attackerPlayer);
        for(let tr=0;tr<10;tr++)for(let tc=0;tc<8;tc++){
          const target=board[tr][tc];if(target.type==='void'||target.type===ownBaseType(attackerPlayer))continue;
          if(target.units?.length&&target.units.every(u=>u.owner===attackerPlayer))continue;
          const isEnemyBase=target.type===ownBaseType(enemyPlayer);
          const defenders=(target.units||[]).filter(u=>u.owner!==attackerPlayer);
          let best=0;
          for(const pos of reach){const d=getAttackDistance(pos.r,pos.c,tr,tc,target.type);const attackables=src.units.filter(u=>getEffectiveAttackRange(u,target.type)>=d&&(u.attacks??1)>0);if(!attackables.length)continue;
            let danger=0;
            if(isEnemyBase)danger=1;
            else {const hypothetical=defenders.length?defenders:[{def:0,hp:3}];for(const def of hypothetical){danger+=v19ExpectedDamage(attackables,def).expectedDamage;}danger/=hypothetical.length;}
            if(danger>best)best=danger;
          }
          map[tr][tc]+=best;
        }
      }
      return map;
    }
    function v19StarValue(playerObject) {
      const normal=Math.max(0,Number(playerObject.stars||0)),bonus=Math.max(0,Number(playerObject.baseRewardStars||0));
      // The normal reserve is capped at eight, while base-hit stars remain spendable as a separate reserve.
      return normal*5.0+bonus*5.0+(normal>=3?1.5:0)+(normal>=5?2.0:0)+(normal>=7?2.5:0);
    }
    function v19UnitValue(u) {
      let value=10+u.hp*1.35+u.atk*2.0+u.def*2.2+(Math.max(0,u.move-1))*1.5+u.range*1.5;
      if(u.level>=6)value+=1.5;if(isDefenseSpecialist(u))value+=Math.min(3,u.def*0.8);
      if(u.range>=3)value+=1.5;return value;
    }
    function evaluateBoardState(player,threatMaps=null) {
      const enemy=player===1?2:1,me=getActivePlayerObject(player),them=getActivePlayerObject(enemy);
      if(me.hp<=0)return -100000;if(them.hp<=0)return 100000;
      if(!threatMaps)threatMaps={own:v19BuildThreatMap(player),enemy:v19BuildThreatMap(enemy)};
      let score=(me.hp-them.hp)*175+v19StarValue(me)-v19StarValue(them);
      score+=(Number(them.destroyCooldown||0)-Number(me.destroyCooldown||0))*1.7;
      const ownConnected=v19ConnectedPathSet(player),enemyConnected=v19ConnectedPathSet(enemy);
      const ownFront=[...ownConnected].filter(k=>{const [r,c]=k.split(',').map(Number);return board[r][c].type==='path';});
      const enemyFront=[...enemyConnected].filter(k=>{const [r,c]=k.split(',').map(Number);return board[r][c].type==='path';});
      const pathValue=(k,owner)=>{const [r,c]=k.split(',').map(Number);const progress=owner===2?r/9:(9-r)/9;const center=1-Math.abs(c-3.5)/4;return 0.65+progress*1.55+center*0.25;};
      for(const k of ownFront)score+=pathValue(k,player);
      for(const k of enemyFront)score-=pathValue(k,enemy);
      // Connected empty frontier represents viable expansion, while an isolated patch is less useful.
      const frontierValue=(set,owner)=>{let sum=0;for(const k of set){const [r,c]=k.split(',').map(Number);for(const n of NEIGHBORS4){const nr=r+n.r,nc=c+n.c;if(nr<1||nr>8||nc<0||nc>7)continue;if(board[nr][nc].type==='empty')sum+=0.12+(owner===2?nr/9:(9-nr)/9)*0.18;}}return sum;};
      score+=frontierValue(ownConnected,player)-frontierValue(enemyConnected,enemy);
      const ownThreat=threatMaps.own,enemyThreat=threatMaps.enemy;
      const ownUnits=[],enemyUnits=[];
      for(let r=0;r<10;r++)for(let c=0;c<8;c++){
        const cell=board[r][c];if(!cell.units?.length)continue;
        const stack=cell.units;const owner=stack[0].owner;const progress=owner===2?r/9:(9-r)/9;const center=1-Math.abs(c-3.5)/4;
        const risk=owner===player?enemyThreat[r][c]:ownThreat[r][c];
        const minHp=Math.min(...stack.map(u=>u.hp));
        for(const u of stack){const val=v19UnitValue(u)+progress*5.2+center*0.8;score+=(owner===player?val:-val);if(owner===player)ownUnits.push({u,r,c});else enemyUnits.push({u,r,c});}
        const riskPenalty=Math.min(Math.max(0,risk),Math.max(1,minHp))*1.25+(risk>=minHp&&risk>0?5.5:0);
        score+=owner===player?-riskPenalty:riskPenalty*0.48;
        if(owner===player&&!ownConnected.has(`${r},${c}`))score-=2.5;
        if(owner!==player&&!enemyConnected.has(`${r},${c}`))score+=1.2;
      }
      // Mild role synergy: a front-line body makes ranged support safer; avoid forcing one rigid formation.
      const ownFrontliners=ownUnits.filter(x=>x.u.def>=1||x.u.hp>=7||/탱커|전방|방어/.test(x.u.role||'')).length;
      const ownRanged=ownUnits.filter(x=>x.u.range>=2).length;
      if(ownFrontliners&&ownRanged)score+=Math.min(6,ownFrontliners*1.2+ownRanged*0.8);
      const enemyFrontliners=enemyUnits.filter(x=>x.u.def>=1||x.u.hp>=7||/탱커|전방|방어/.test(x.u.role||'')).length;
      const enemyRanged=enemyUnits.filter(x=>x.u.range>=2).length;
      if(enemyFrontliners&&enemyRanged)score-=Math.min(6,enemyFrontliners*1.2+enemyRanged*0.8);
      return score;
    }
    function v19ThreatMapPair(){return {own:v19BuildThreatMap(2),enemy:v19BuildThreatMap(1)};}
    function v19WithSimulatedCandidate(candidate,callback) {
      const originalBoard=board,originalLast=lastCreatedCells;
      const p1Snapshot={...p1},p2Snapshot={...p2};
      board=originalBoard.map(row=>row.map(cell=>({...cell,units:(cell.units||[]).map(u=>({...u}))})));
      const p=candidate.player===1?p1:p2;
      try {
        if(candidate.type==='summon'){
          spendStars(p,candidate.cost);
          if(candidate.method!=='instant'){
            const cells=candidate.placement.shape.map(o=>({r:candidate.placement.r+o.r,c:candidate.placement.c+o.c}));
            for(const pos of cells){const cell=board[pos.r]?.[pos.c];if(cell){cell.type='path';cell.createdBy=candidate.player;cell.lastCreated=true;}}
          }
          const anchor=board[candidate.placement.r][candidate.placement.c];anchor.units.push(...candidate.units.map(u=>({...u})));
          
          // v1.10.35: a standard net summon does not generate summon-power stars.
          p.lastActionWasDice=false;p.lastDiceGain=0;p.lastInstantLevel4=candidate.monster.level===4&&candidate.method==='instant';
        } else if(candidate.type==='path') {
          const cell=board[candidate.r][candidate.c];cell.type='path';cell.createdBy=candidate.player;cell.lastCreated=true;p.earth=Math.max(0,Number(p.earth||0)-1);p.lastActionWasDice=false;p.lastDiceGain=0;p.lastInstantLevel4=false;
        } else if(candidate.type==='path2') {
          const cells=Array.isArray(candidate.cells)?candidate.cells:[],cost=({1:1,2:3,3:5,4:8})[cells.length]||0;
          for(const pos of cells){const cell=board[pos.r]?.[pos.c];if(cell){cell.type='path';cell.createdBy=candidate.player;cell.lastCreated=true;}}
          p.earth=Math.max(0,Number(p.earth||0)-cost);p.lastActionWasDice=false;p.lastDiceGain=0;p.lastInstantLevel4=false;
        } else if(candidate.type==='destroy') {
          for(const pos of candidate.cells){const cell=board[pos.r][pos.c];cell.type='empty';cell.createdBy=null;cell.lastCreated=false;}
          p.earth=Math.max(0,Number(p.earth||0)-(({1:1,2:3,3:4,4:6,5:8})[(candidate.cells||[]).length]||0));p.destroyCooldown=3;p.lastActionWasDice=false;p.lastDiceGain=0;p.lastInstantLevel4=false;
        } else if(candidate.type==='dice') {
          const roll=candidate.roll,gain=calculateDiceStarGain(roll),actual=candidate.hadPreviousDice?Math.max(0,gain-1):gain;
          p.stars=Math.min(8,p.stars+actual);p.lastActionWasDice=true;p.lastDiceGain=actual;p.lastInstantLevel4=false;
        } else if(candidate.type==='move') {
          const src=board[candidate.sr][candidate.sc],dst=board[candidate.dr][candidate.dc];const stack=src.units.splice(0,src.units.length);
          stack.forEach(u=>{u.remainingMove=Math.max(0,(u.remainingMove??u.move)-candidate.distance);u.hasMovedThisTurn=true;});dst.units.push(...stack);
        }
        return callback();
      } finally {board=originalBoard;lastCreatedCells=originalLast;Object.assign(p1,p1Snapshot);Object.assign(p2,p2Snapshot);}
    }
    function v19ScoreCandidate(candidate,player,threatMaps=null) {
      if(candidate.type==='dice'){
        let total=0;for(let roll=1;roll<=6;roll++)total+=v19WithSimulatedCandidate({...candidate,roll},()=>evaluateBoardState(player,threatMaps));return total/6;
      }
      return v19WithSimulatedCandidate(candidate,()=>evaluateBoardState(player,threatMaps));
    }
    function v19BaseProgress(player,r){return player===2?r/9:(9-r)/9;}
    function v19PlacementHeuristic(player,r,c,threatMap) {
      let links=0;for(const n of NEIGHBORS4){const rr=r+n.r,cc=c+n.c;if(rr<0||rr>=10||cc<0||cc>=8)continue;const x=board[rr][cc];if(x.type==='path'||x.type===ownBaseType(player))links++;}
      return v19BaseProgress(player,r)*5.5+(1-Math.abs(c-3.5)/4)*1.2+links*0.9-(threatMap?.[r]?.[c]||0)*1.3;
    }
    function v19SelectNetPlacements(raw,player,limit=10) {
      const sorted=[...(raw||[])].sort((a,b)=>v19PlacementHeuristic(player,b.r,b.c)-v19PlacementHeuristic(player,a.r,a.c));
      const seen=new Set(),out=[];
      for(const p of sorted){const shapeKey=`anchor:${p.r},${p.c}|`+p.shape.map(o=>`${p.r+o.r},${p.c+o.c}`).sort().join(';');if(seen.has(shapeKey))continue;seen.add(shapeKey);out.push(p);if(out.length>=limit)break;}
      return out;
    }
    function v19RoleSummonBonus(monster,count,placement,player) {
      let bonus=0;const friendStacks=[];for(let r=0;r<10;r++)for(let c=0;c<8;c++)if(board[r][c].units?.some(u=>u.owner===player))friendStacks.push({r,c,units:board[r][c].units.filter(u=>u.owner===player)});
      const defense=friendStacks.some(s=>s.units.some(u=>u.def>=1||u.hp>=7||isDefenseSpecialist(u)));
      const ranged=friendStacks.some(s=>s.units.some(u=>u.range>=2));
      if((monster.def>=1||isDefenseSpecialist(monster))&&!defense)bonus+=3.0;
      if(monster.range>=2&&defense)bonus+=2.0;
      if(monster.range>=3&& !defense)bonus-=1.5;
      if(count>1)bonus+=Math.min(2.5,(count-1)*(monster.level<=2?0.65:0.8));
      // Avoid the current tendency to treat an efficient low-level swarm as the answer to every situation.
      // Stronger and higher-cost units receive a strategic value bonus, especially when facing a high-level threat.
      const enemy=player===1?2:1,enemyUnits=[];
      for(let r=0;r<10;r++)for(let c=0;c<8;c++)for(const u of (board[r][c].units||[]))if(u.owner===enemy)enemyUnits.push(u);
      const highestEnemyLevel=Math.max(0,...enemyUnits.map(u=>Number(u.level)||0));
      const highestEnemyDef=Math.max(0,...enemyUnits.map(u=>Number(u.def)||0));
      if(monster.level>=6){
        bonus += monster.level>=9 ? 7.0 : monster.level>=8 ? 5.8 : monster.level===7 ? 4.0 : 2.3;
        if(highestEnemyLevel>=6) bonus += monster.level>=highestEnemyLevel-1 ? 3.0 : 1.0;
        if(highestEnemyDef>=3) bonus += monster.atk>highestEnemyDef ? 2.6 : 0.4;
      }
      // If the opponent already fields a boss-tier threat, the AI must seek a real counter,
      // rather than reflexively buying another cheap swarm. The low-level penalty applies only in that matchup.
      if(highestEnemyLevel>=7){
        if(monster.level>=6) bonus += monster.level>=highestEnemyLevel-1 ? 17.0 : 4.0;
        if(monster.level<=2&&highestEnemyDef>=2&&monster.atk<=highestEnemyDef)bonus-=Math.min(11,count*2.4);
      } else if(monster.level<=2&&highestEnemyDef>=3&&monster.atk<=highestEnemyDef)bonus-=Math.min(5,count*1.25);
      if(placement&&placement.shape){const row=placement.r;bonus+=v19BaseProgress(player,row)*1.2;}
      return bonus;
    }
    function v19BaseDistanceToNearestBase(r,c) {
      return Math.min(...[{r:0,c:3},{r:0,c:4},{r:9,c:3},{r:9,c:4}].map(b=>Math.abs(r-b.r)+Math.abs(c-b.c)));
    }
    function v19EvaluateDestroyImpact(candidate, player) {
      const enemy=player===1?2:1;
      const cells=candidate.cells||[];
      const touchesBase=cells.some(p=>v19BaseDistanceToNearestBase(p.r,p.c)<=1);
      const beforeOwn=v19ConnectedPathSet(player), beforeEnemy=v19ConnectedPathSet(enemy);
      const impact=v19WithSimulatedCandidate(candidate,()=>{
        const afterOwn=v19ConnectedPathSet(player), afterEnemy=v19ConnectedPathSet(enemy);
        let disconnectedEnemyUnits=0, disconnectedOwnUnits=0;
        for(let r=0;r<10;r++)for(let c=0;c<8;c++){
          const key=`${r},${c}`;const units=board[r][c].units||[];
          for(const u of units){
            if(u.owner===enemy&&beforeEnemy.has(key)&&!afterEnemy.has(key))disconnectedEnemyUnits++;
            if(u.owner===player&&beforeOwn.has(key)&&!afterOwn.has(key))disconnectedOwnUnits++;
          }
        }
        let detachedEnemyPaths=0,detachedOwnPaths=0;
        for(let r=1;r<=8;r++)for(let c=0;c<8;c++){
          const cell=board[r][c],key=`${r},${c}`;
          if(cell.type!=='path')continue;
          if(cell.createdBy===enemy&&beforeEnemy.has(key)&&!afterEnemy.has(key))detachedEnemyPaths++;
          if(cell.createdBy===player&&beforeOwn.has(key)&&!afterOwn.has(key))detachedOwnPaths++;
        }
        return {disconnectedEnemyUnits,disconnectedOwnUnits,detachedEnemyPaths,detachedOwnPaths};
      });
      // A destroy action is tactically meaningful only if it disconnects an enemy unit or removes a sizeable enemy branch.
      const unitCut=impact.disconnectedEnemyUnits>0&&impact.disconnectedOwnUnits===0;
      const branchCut=impact.detachedEnemyPaths>=4&&impact.disconnectedOwnUnits===0&&!touchesBase;
      // An empty path next to either base is almost never worth spending the action on.
      // Board evaluation already counts the connectivity loss, so this bonus must stay small to avoid double reward.
      const worthwhile=!touchesBase&&(unitCut||branchCut);
      const bonus=(unitCut?Math.min(3.5,1.5+impact.disconnectedEnemyUnits*0.65):0)
        +(branchCut?Math.min(1.8,0.45+(impact.detachedEnemyPaths-4)*0.25):0)
        -impact.disconnectedOwnUnits*28-impact.detachedOwnPaths*4;
      return {...impact,touchesBase,worthwhile,bonus};
    }

    function v19GetActionCandidates(player,threatMaps) {
      const out=[],obj=getActivePlayerObject(player),available=getAvailableStars(obj),baselineScore=evaluateBoardState(player,threatMaps);
      // Summoning candidates: compare all affordable legal batch sizes and representative legal placements.
      // Keep only a few representative legal anchors per method; all placement rules are still validated by the live rule functions.
      const netPlaces=v19SelectNetPlacements(getAIValidNetPlacement(OFFICIAL_CUBE_NETS,player,'summon'),player,2);
      const miniPlaces=v19SelectNetPlacements(getAIValidNetPlacement(MINI_CUBE_NETS,player,'summon'),player,2);
      for(const monster of MONSTER_TYPES){
        const remaining=monster.level===4?Math.max(0,3-getSummonedCount(monster.name)):monster.level>=5?Math.max(0,1-getSummonedCount(monster.name)):(monster.level===1?(monster.name==='녹슨창 해골병'?6:5):monster.level===2?4:3);
        if(remaining<=0||monster.cost>available||!canSummonMore(monster,1))continue;
        const batchMax=Math.min(monster.level===4?2:monster.level>=5?1:(monster.level===1?5:4),getSwarmLimit(monster.level),remaining);
        // Performance guard: evaluate representative swarm sizes rather than every intermediate count.
        // This keeps tactical variety (single, small/medium, and maximum stack) without multiplying full-board simulations.
        const batchCounts=Array.from(new Set([1,Math.min(2,batchMax),Math.min(3,batchMax),batchMax])).filter(n=>n>=1).sort((a,b)=>a-b);
        for(const count of batchCounts){
          const cost=calculateSummonCost(monster,count);if(cost>available||!canSummonMore(monster,count))continue;
          const units=Array.from({length:count},()=>({...monster,owner:player,remainingMove:monster.move,remainingAttacks:monster.attacks??1,hasMovedThisTurn:false,hasAttackedThisTurn:false,actionUsedThisTurn:false,isSummonTurn:true,baseAttackUsedThisTurn:false}));
          const methods=[];
          const instantPlaces=getAIInstantCells(player,monster).filter(pos=>canStackUnitsIntoCell(board[pos.r][pos.c],units,player)).sort((a,b)=>v19PlacementHeuristic(player,b.r,b.c,threatMaps?.enemy)-v19PlacementHeuristic(player,a.r,a.c,threatMaps?.enemy)).slice(0,2);
          const tierCost=window.v120SummonTierCost(cost,count);
          if(tierCost<=2){methods.push({method:'instant',places:instantPlaces});}
          else if(tierCost<=5){methods.push({method:'instant',places:instantPlaces},{method:'mininet',places:miniPlaces});}
          else if(tierCost<=7){methods.push({method:'mininet',places:miniPlaces},{method:'net',places:netPlaces});}
          else {methods.push({method:'net',places:netPlaces});}
          for(const methodInfo of methods)for(const placement of methodInfo.places){
            const cand={type:'summon',player,monster,count,cost,method:methodInfo.method,placement,units,description:`Lv.${monster.level} ${monster.name} ×${count} (${methodInfo.method})`};
            cand.score=v19ScoreCandidate(cand,player,threatMaps)-baselineScore+v19RoleSummonBonus(monster,count,placement,player);
            out.push(cand);
          }
        }
      }
      // One-square path extension: consider each legal connected empty cell, not only a straight rush.
      for(let r=1;r<=8;r++)for(let c=0;c<8;c++){const cell=board[r][c];if(cell.type!=='empty')continue;const connected=NEIGHBORS4.some(n=>{const rr=r+n.r,cc=c+n.c;return rr>=0&&rr<10&&cc>=0&&cc<8&&['path','base_p1','base_p2'].includes(board[rr][cc].type);});if(!connected)continue;const cand={type:'path',player,r,c,description:`길 연결 (${r},${c})`};cand.score=v19ScoreCandidate(cand,player,threatMaps)-baselineScore;out.push(cand);}
      // Destroy paths only when it materially isolates enemy units or cuts off a sizeable enemy branch.
      // Base-adjacent cosmetic cuts are excluded unless they genuinely isolate an enemy unit.
      if(Number(obj.destroyCooldown||0)<=0){const enemy=player===1?2:1;const destructible=[];
        for(let r=1;r<=8;r++)for(let c=0;c<8;c++)if(isDestructiblePath(r,c))destructible.push({r,c});
        const addDestroyCandidate=(cells,description)=>{const cand={type:'destroy',player,cells,description};const impact=v19EvaluateDestroyImpact(cand,player);if(!impact.worthwhile)return;cand.score=v19ScoreCandidate(cand,player,threatMaps)-baselineScore+impact.bonus;out.push(cand);};
        for(const pos of destructible)addDestroyCandidate([pos],`전술적 길 파괴 (${pos.r},${pos.c})`);
        const seenPairs=new Set();for(const a of destructible)for(const n of NEIGHBORS4){const b={r:a.r+n.r,c:a.c+n.c};if(!destructible.some(p=>p.r===b.r&&p.c===b.c))continue;const key=[`${a.r},${a.c}`,`${b.r},${b.c}`].sort().join('|');if(seenPairs.has(key))continue;seenPairs.add(key);addDestroyCandidate([a,b],`전술적 인접 길 2칸 파괴 (${a.r},${a.c})·(${b.r},${b.c})`);}
      }
      // Dice candidates include the repeat penalty and the ordinary-star cap outcome by outcome.
      const repeated=!!obj.lastActionWasDice&&obj.stars>0&&obj.lastDiceGain>0;
      if(!repeated&&obj.stars<8){const cand={type:'dice',player,hadPreviousDice:!!obj.lastActionWasDice,description:'주사위 굴리기'};cand.score=v19ScoreCandidate(cand,player,threatMaps)-baselineScore;out.push(cand);}
      return out.sort((a,b)=>b.score-a.score);
    }
    function v19ApplyAIAction(cand) {
      const ai=getActivePlayerObject(currentPlayer);
      if(cand.type==='summon'){
        if(!spendStars(ai,cand.cost)){logMessage('[AI 오류] 선택한 소환 비용을 지불할 수 없어 행동을 취소했습니다.',2);finishActionAndAutoTransition('[AI 대기] 소환 비용 검증 실패');return;}
        const units=cand.units.map(u=>({...u}));
        if(cand.method==='instant')board[cand.placement.r][cand.placement.c].units.push(...units);
        else {const coords=cand.placement.shape.map(o=>({r:cand.placement.r+o.r,c:cand.placement.c+o.c}));markNewPathCells(coords,currentPlayer);board[cand.placement.r][cand.placement.c].units.push(...units);}
        markMonsterSummoned(units);
        
        preserveLevel4InstantFlag=cand.monster.level===4&&cand.method==='instant';
        const where=cand.method==='instant'?`기존 길 (${cand.placement.r},${cand.placement.c})`:`시작 면 (${cand.placement.r},${cand.placement.c})`;
        finishActionAndAutoTransition(`[AI 전술 소환] ${cand.description} · ${where} · 비용 ⭐${cand.cost}`);return;
      }
      if(cand.type==='path'){
        markNewPathCells([{r:cand.r,c:cand.c}],currentPlayer);
        finishActionAndAutoTransition(`[AI 전술 확장] ${cand.description} · 연결성과 진출 가능성을 평가했습니다.`);return;
      }
      if(cand.type==='destroy'){
        for(const pos of cand.cells){const cell=board[pos.r][pos.c];cell.type='empty';cell.createdBy=null;cell.lastCreated=false;}
        lastCreatedCells=lastCreatedCells.filter(p=>!cand.cells.some(q=>p.r===q.r&&p.c===q.c));ai.destroyCooldown=3;
        finishActionAndAutoTransition(`[AI 전술 길 파괴] ${cand.description} · 다음 두 번의 내 턴은 길 파괴 불가`);return;
      }
      if(cand.type==='dice'){
        const roll=Math.floor(Math.random()*6)+1,raw=calculateDiceStarGain(roll),gain=cand.hadPreviousDice?Math.max(0,raw-1):raw;
        const before=ai.stars;ai.stars=Math.min(8,ai.stars+gain);ai.lastActionWasDice=true;ai.lastDiceGain=gain;ai.lastInstantLevel4=false;
        finishActionAndAutoTransition(`[AI 자원 판단] 주사위 ${roll} → +${gain}⭐ (일반 별 ${before}→${ai.stars}${cand.hadPreviousDice?' · 연속 굴림 −1':''})`,true);return;
      }
      finishActionAndAutoTransition('[AI 대기] 가능한 합법 행동을 찾지 못했습니다.');
    }
    function runAITurn() {
      if(!isAI || !window.__qaCPU(currentPlayer) || phase!=='action') return;
      if(window.v215State && window.v215State.stage!=='spend') return;
      const qaActor=Number(currentPlayer),qaTurn=window.__v11086TurnSerial,qaPlayer=qaActor===1?p1:p2;
      const qaIsCurrent=()=>Number(currentPlayer)===qaActor&&window.__v11086TurnSerial===qaTurn&&(qaActor===1?p1:p2)===qaPlayer;
      const pending=window.__v115AiDecisionContext;
      if(window.__v115AiDecisionQueued&&pending?.player===qaPlayer&&pending.actor===qaActor&&pending.turn===qaTurn)return;
      const qaQueue={player:qaPlayer,actor:qaActor,turn:qaTurn};
      window.__v115AiDecisionContext=qaQueue;window.__v115AiDecisionQueued=true;
      const qaRelease=()=>{if(window.__v115AiDecisionContext===qaQueue){window.__v115AiDecisionQueued=false;window.__v115AiDecisionContext=null;}};
      logMessage('AI가 소환 가능성·필요한 길 작업·전투 준비를 검토합니다…',2);
      window.dttWatch.schedule(()=>{
        try{
          if(!qaIsCurrent())return;
          if(!isAI || !window.__qaCPU(currentPlayer) || phase!=='action' || (window.v215State && window.v215State.stage!=='spend')) return;
          // Never run the historical candidate evaluators here: many stacked wrappers repeated whole-board
          // simulations for every possible placement and could lock the main thread in later turns.
          const getList=window.v19GetActionCandidates || v19GetActionCandidates;
          let candidates=typeof getList==='function'?(getList(currentPlayer,null)||[]):[];
          candidates=candidates.filter(c=>c && Number.isFinite(Number(c.score)));
          candidates.sort((a,b)=>Number(b.score||0)-Number(a.score||0));
          if(!candidates.length){
            logMessage('[AI 판단] 지금 자원과 배치 조건에서 유효한 소환·전술 작업이 없습니다. 자원은 유지하고 전투 단계로 넘어갑니다.',2);
            qaRelease();
            window.dttWatch.schedule(()=>{if(qaIsCurrent()&&isAI&&window.__qaCPU(currentPlayer)&&window.v215State?.stage==='spend'&&typeof window.v215StartCombat==='function')window.v215StartCombat();},0);
            return;
          }
          let chosen=candidates[0];
          if(aiDifficulty==='easy'&&candidates.length>1&&Math.random()<0.55){const pool=candidates.slice(0,Math.min(5,candidates.length));chosen=pool[Math.floor(Math.random()*pool.length)];}
          else if(aiDifficulty==='normal'&&candidates.length>2&&Math.random()<0.15){const pool=candidates.slice(0,Math.min(3,candidates.length));chosen=pool[Math.floor(Math.random()*pool.length)];}
          logMessage(`[AI 판단] ${chosen.description||'전술 행동'} · 제한된 합법 후보 중 자원 효율·전력·배치 가능성을 비교했습니다.`,2);
          const apply=window.v19ApplyAIAction || v19ApplyAIAction;
          if(typeof apply!=='function')throw new Error('AI 행동 적용 함수가 없습니다');
          apply(chosen);
          if(!window.dttWatch.active()) window.dttWatch.schedule(()=>{
            if(qaIsCurrent()&&isAI&&window.__qaCPU(currentPlayer)&&phase==='combat'&&p1.hp>0&&p2.hp>0&&typeof window.runAICombatPhase==='function')window.runAICombatPhase();
          },520);
        }catch(error){
          const reason=String(error&&error.message||error||'알 수 없는 오류').slice(0,100);
          logMessage(`[AI 안전 복구] 자원 단계 판단 중 오류(${reason}). 자원을 더 사용하지 않고 전투 단계로 이동합니다.`,2);
          window.dttWatch.schedule(()=>{if(qaIsCurrent()&&isAI&&window.__qaCPU(currentPlayer)&&window.v215State?.stage==='spend'&&typeof window.v215StartCombat==='function')window.v215StartCombat();},0);
        }finally{
          qaRelease();
        }
      },80);
    }
    function v19GetAttackActionValue(sr,sc,tr,tc,player) {
      const source=board[sr][sc],target=board[tr][tc];if(!source?.units?.length||!target)return -Infinity;
      const isEnemyBase=(player===1&&target.type==='base_p2')||(player===2&&target.type==='base_p1');
      const isOwnBase=(player===1&&target.type==='base_p1')||(player===2&&target.type==='base_p2');if(isOwnBase)return -Infinity;
      if(isEnemyBase&&source.units.some(u=>u.baseAttackUsedThisTurn))return -Infinity;
      const distance=getAttackDistance(sr,sc,tr,tc,target.type);
      const attackers=source.units.filter(u=>u.owner===player&&(!(window.__qaScoreSeats||[]).includes(Number(player))||!u.isSummonTurn||window.v140IsAmbushUnit?.(u))&&getUnitRemainingAttacks(u)>0&&getEffectiveAttackRange(u,target.type)>=distance);
      if(!attackers.length)return -Infinity;
      if(isEnemyBase){const enemyBaseHp=(player===1?p2:p1).hp;if(enemyBaseHp<=1)return 100000;return 36+(3-enemyBaseHp)*17-(player===2?4:4);}
      const defenders=(target.units||[]).filter(u=>u.owner!==player);if(!defenders.length)return -Infinity;
      let expected=0,kill=0,targetValue=0;
      for(const defender of defenders){const outcome=v19ExpectedDamage(attackers,defender);expected+=outcome.expectedDamage;kill+=outcome.koProbability;targetValue+=v19UnitValue(defender);}
      expected/=defenders.length;kill/=defenders.length;targetValue/=defenders.length;
      let tactical=0;
      const enemyBaseR=player===2?9:0;if(Math.abs(tr-enemyBaseR)<=3)tactical+=3.0;
      if(defenders.some(d=>d.range>=3))tactical+=2.0;
      return expected*2.5+kill*(13+targetValue*0.62)+tactical;
    }
    function v19MoveStackActual(sr,sc,tr,tc,distance) {
      const src=board[sr][sc],dst=board[tr][tc];const stack=src.units.splice(0,src.units.length);
      stack.forEach(u=>{u.remainingMove=Math.max(0,(u.remainingMove??u.move)-distance);u.hasMovedThisTurn=true;});dst.units.push(...stack);playGameSfx('move');animateMove(sr,sc,tr,tc,stack,distance,true);return stack;
    }
    function v19MoveScore(sr,sc,tr,tc,distance,player,baseScore,threatMaps) {
      const candidate={type:'move',player,sr,sc,dr:tr,dc:tc,distance};
      return v19WithSimulatedCandidate(candidate,()=>{
        const after=evaluateBoardState(player,threatMaps);let nextAttack=0;
        const dst=board[tr][tc];if(dst.units?.some(u=>u.owner===player&&!u.isSummonTurn)){
          for(let ar=0;ar<10;ar++)for(let ac=0;ac<8;ac++){
            const t=board[ar][ac],base=(player===1&&t.type==='base_p2')||(player===2&&t.type==='base_p1'),enemy=t.units?.some(u=>u.owner!==player);
            if(!base&&!enemy)continue;nextAttack=Math.max(nextAttack,v19GetAttackActionValue(tr,tc,ar,ac,player));
          }
        }
        return after-baseScore-distance*0.28+Math.max(0,nextAttack)*0.68;
      });
    }
    function v19FindBestCombatAction(player,threatMaps) {
      let best=null;const baseScore=evaluateBoardState(player,threatMaps);
      const consider=(obj)=>{if(!best||obj.score>best.score)best=obj;};
      // Focus fire: score actual per-member damage and estimated knockout probability, rather than only raw attack.
      for(let r=0;r<10;r++)for(let c=0;c<8;c++){
        const source=board[r][c],own=source.units?.filter(u=>u.owner===player)||[];
        if(!own.length||source.units.some(u=>u.isSummonTurn))continue;
        for(let tr=0;tr<10;tr++)for(let tc=0;tc<8;tc++){
          if(tr===r&&tc===c)continue;const t=board[tr][tc],base=(player===1&&t.type==='base_p2')||(player===2&&t.type==='base_p1'),enemy=t.units?.some(u=>u.owner!==player);if(!base&&!enemy)continue;
          const value=v19GetAttackActionValue(r,c,tr,tc,player);if(value>-Infinity)consider({type:'attack',sr:r,sc:c,tr,tc,score:value,description:`공격 (${r},${c})→(${tr},${tc})`});
        }
        if((source.units.some(u=>u.hasAttackedThisTurn)&&!canStreetThrowerStackMoveAfterAttack(source))||getStackRemainingMove(source)<=0)continue;
        const reachable=v19ReachableCells(r,c,getStackRemainingMove(source),player);
        for(const pos of reachable){if(pos.d===0)continue;const score=v19MoveScore(r,c,pos.r,pos.c,pos.d,player,baseScore,threatMaps);if(score>(aiDifficulty==='hard'?0.1:aiDifficulty==='easy'?0.55:0.35))consider({type:'move',sr:r,sc:c,dr:pos.r,dc:pos.c,distance:pos.d,score,description:`이동 (${r},${c})→(${pos.r},${pos.c})`});}
      }
      return best;
    }
    function v19AICombatStep(iteration=0) {
      if(!isAI||currentPlayer!==2||phase!=='combat'||p1.hp<=0||p2.hp<=0)return;
      if(iteration>=35){logMessage('AI 전투 탐색 안전장치에 도달해 전투를 종료합니다.','sys');endCombatPhase();return;}
      const maps=v19ThreatMapPair();let best=v19FindBestCombatAction(2,maps);
      if(!best||best.score<(aiDifficulty==='hard'?0.1:aiDifficulty==='easy'?0.65:0.25)){logMessage('AI 판단: 유리한 이동·공격이 없거나 위험이 커 전투 페이즈를 종료합니다.','sys');endCombatPhase();return;}
      if(best.type==='attack'){
        logMessage(`[AI 화력 집중] ${best.description} · 예상 전술 가치 ${best.score.toFixed(1)}`,2);
        resolveUnitAttack(board[best.sr][best.sc].units.find(u=>u.owner===2&&!u.isSummonTurn),best.sr,best.sc,best.tr,best.tc,2,false);
      } else {
        const stack=v19MoveStackActual(best.sr,best.sc,best.dr,best.dc,best.distance);
        logMessage(`[AI 위치 선정] ${stack.length>1?'스웜 '+stack.length+'마리':stack[0]?.name} (${best.sr},${best.sc})→(${best.dr},${best.dc}) · ${best.distance}칸 이동`,2);
        updateHUD();renderBoard();
      }
      setTimeout(()=>v19AICombatStep(iteration+1),220);
    }
    function runAICombatPhase() {
      if(!isAI||currentPlayer!==2||phase!=='combat')return;
      v19AICombatStep(0);
    }
    function startAITurnIfNeeded(){if(isAI&&currentPlayer===2&&phase==='action')setTimeout(runAITurn,350);}

    // Keep the modal previews unambiguous: all-blue shape selection, one yellow anchor only on the next screen.
    openNetSelectorDirect = function() {
      closeAllModals();
      const container=document.getElementById('net-card-container');
      if(!container)return;
      container.innerHTML='';
      const backBtn=document.getElementById('net-back-btn');
      if(backBtn)backBtn.style.display=netPickerStage==='anchor'?'inline-block':'none';
      if(netPickerStage==='shape') {
        const title=document.getElementById('net-modal-title');
        if(title)title.innerText=pendingSummonData?.isPathOnly?'📐 전개도 모양 선택 (땅만)':'📐 전개도 모양 선택';
        for(const [idx,net] of activeNetsList.entries()) {
          const card=document.createElement('div');card.className='net-card';card.onclick=()=>selectNetShape(idx);
          const mini=document.createElement('div');mini.className='net-preview-mini';
          for(let r=-3;r<=3;r++)for(let c=-3;c<=3;c++){
            const part=document.createElement('div');part.className='mini-cell';
            if(net.shape.some(p=>p.r===r&&p.c===c))part.classList.add('active');
            mini.appendChild(part);
          }
          card.appendChild(mini);const cap=document.createElement('span');cap.className='net-card-caption';cap.innerText=net.name;card.appendChild(cap);container.appendChild(card);
        }
        const msg=document.createElement('p');msg.style.cssText='grid-column:1/-1;font-size:12px;color:#cbd5e1';msg.innerText='1단계: 모든 면은 파란색으로 표시됩니다. 모양을 고른 다음, 6개 면 중 시작 면을 선택하세요.';container.appendChild(msg);
      } else {
        const title=document.getElementById('net-modal-title');if(title)title.innerText='🟨 시작 면(바닥면) 선택';
        const source=activeNetsList[pendingShapeIndex]||activeNetsList[selectedNetIndex];if(!source)return;
        source.shape.forEach((face,idx)=>{
          const rooted=source.shape.map(p=>({r:p.r-face.r,c:p.c-face.c}));
          const minR=Math.min(...rooted.map(p=>p.r)),maxR=Math.max(...rooted.map(p=>p.r)),minC=Math.min(...rooted.map(p=>p.c)),maxC=Math.max(...rooted.map(p=>p.c));
          const offR=Math.floor((7-(maxR-minR+1))/2),offC=Math.floor((7-(maxC-minC+1))/2);
          const mini=document.createElement('div');mini.className='net-preview-mini';mini.style.gridTemplateColumns='repeat(7, 12px)';mini.style.gridTemplateRows='repeat(7, 12px)';
          for(let r=0;r<7;r++)for(let c=0;c<7;c++){
            const part=document.createElement('div');part.className='mini-cell';
            const found=rooted.find(p=>p.r-minR+offR===r&&p.c-minC+offC===c);
            if(found)part.classList.add('active');
            if(found&&found.r===0&&found.c===0)part.classList.add('anchor');
            mini.appendChild(part);
          }
          const card=document.createElement('div');card.className='net-card';card.onclick=()=>selectNetAnchor(idx);card.appendChild(mini);
          const cap=document.createElement('span');cap.className='net-card-caption';cap.innerText=`시작 면 ${idx+1}`;card.appendChild(cap);container.appendChild(card);
        });
        const msg=document.createElement('p');msg.style.cssText='grid-column:1/-1;font-size:12px;color:#cbd5e1';msg.innerText='노란색은 선택할 시작 면입니다. 실제 보드에서는 이 면만 아군 길 또는 본진에 상하좌우로 닿으면 됩니다.';container.appendChild(msg);
      }
      const modal=document.getElementById('net-modal');if(modal)modal.style.display='flex';
    };

    function openRulebook() {
      closeAllModals();const content=document.getElementById('rulebook-content');
      content.innerHTML=`
      <h3 style="color:#38bdf8">1. 턴 자원과 교환</h3>
      - 턴 시작 시 생명 주사위와 개척력 주사위를 각각 굴립니다. 각 주사위는 1·2·3 중 하나를 주며, 생명과 개척력은 각각 최대 8개까지 보유합니다. 상한을 넘는 획득분은 저장되지 않습니다.<br>
      - 자원 교환은 선택 사항이며 턴마다 최대 1회, 한 방향만 가능합니다: 소환력 2개 → 개척력 1개 또는 개척력 4개 → 소환력 1개. 교환을 건너뛰어도 불이익이 없습니다. 받을 자원이 이미 상한이면 해당 교환은 할 수 없습니다.<br>
      - 길 1칸 생성은 개척력 1개, 길 파괴 행동은 개척력 2개, 정식 전개도로 길 6칸 생성은 개척력 6개를 소모합니다. 한 턴에 길 생성과 길 파괴를 함께 할 수 없습니다.<br>
      - 본진 체력은 3입니다. 본진 공격은 사거리와 관계없이 실제 가중 거리 2 이내에서만 가능하며, 사거리 1 몬스터가 2칸까지 공격할 수 있게 되는 것은 아닙니다. 본진이 맞으면 피해를 받은 쪽이 별도 보상 별을 1개 얻고, 최대 2개까지 저장합니다. 이 보상 별도 소환 비용에 사용할 수 있습니다.<br>
      - 정식 전개도 소환 자체로 별(소환력)은 추가 지급되지 않습니다. 정식 전개도의 이점은 6칸의 경로를 확장하며 몬스터를 배치할 수 있다는 점입니다. 무리 소환 할인은 별도 규칙입니다.<br><br>
      <h3 style="color:#38bdf8">2. 길과 정육면체 전개도</h3>
      - 정육면체로 접을 수 있는 서로 다른 전개도 모양은 11종입니다. 모양 선택 화면은 모든 면을 파란색으로 표시하고, 다음 화면에서 고르는 바닥면/시작 면만 노란색으로 표시합니다. 각 모양의 6개 면 모두 시작 면 후보가 될 수 있으며, 배치 전 회전과 좌우 반전도 가능합니다.<br>
      - 전개도는 6칸 모두 빈칸이어야 합니다. 몬스터 소환 시 시작 면만 아군 필드의 길/본진에 상하좌우로 닿아야 하고, 시작 면에 몬스터가 배치됩니다. 나머지 면은 상대 필드에 넘어가도 됩니다. 1칸 길 생성은 연결된 빈칸이면 양쪽 필드 어디든 가능합니다. 별도의 땅 전개도 행동은 없습니다. 정식 전개도로 길만 생성하는 행동은 개척력 6개를 소모합니다.<br><br>
      <h3 style="color:#38bdf8">3. 소환과 스웜</h3>
      - 몬스터 소환은 한 턴에 1회만 가능합니다. 소환 시 총 생명 비용과 선택한 방식의 개척력 비용을 모두 지불해야 합니다. 생명 또는 개척력 자원이 부족하면 소환할 수 없으며 자원은 음수가 되지 않습니다.<br>
      - 실제 총 생명 비용에 따라 소환 방식을 고릅니다: 비용 1~3은 기존 아군 길 위에 즉시 소환(개척력 0), 비용 4~5는 기존 아군 길 위에 즉시 소환 또는 간이전개도(개척력 4), 비용 6 이상은 정식 전개도(개척력 5)만 가능합니다. 이는 몬스터 레벨 자체가 아니라 할인 등을 반영한 실제 총비용 기준입니다.<br>
      - Lv.1~3은 종류별 소환 횟수 제한이 없습니다. Lv.4는 양측 합산 종별 누적 최대 3마리까지 소환 가능하고, 한 번에 최대 2마리입니다. 2마리 동시 소환은 기본 합계에서 별 1개를 할인합니다. Lv.5 이상은 종류별 1회만 소환 가능하며 사망해도 재소환할 수 없습니다.<br>
      - 기본 스웜 한도는 Lv.1 5마리, Lv.2 4마리, Lv.3 이상 3마리입니다. 단, 녹슨창 해골병는 특례로 최대 6마리까지 가능합니다. 현재 구현상 스웜은 같은 이름·같은 레벨·같은 소유자의 몬스터끼리만 구성할 수 있습니다. 스웜은 분리할 수 없습니다.<br>
      - 스웜 비용은 기본적으로 2마리 이상 동시 소환 시 기본 합계의 25%를 할인한 뒤 정수로 반올림(최소 1⭐)합니다. 예외 가격표: Lv.1은 4마리 3⭐·5마리 4⭐, Lv.2는 4마리 15% 할인(기본 8⭐→7⭐), Lv.3은 3마리 15% 할인(기본 9⭐→8⭐)입니다. Lv.4는 한 번에 최대 2마리이며, 2마리 동시 소환은 기본 합계에서 별 1개를 할인합니다(일반 Lv.4 기본가 기준 ⭐8→⭐7). 녹슨창 해골병 6마리 동시 소환은 특례 비용 5⭐입니다. 간이전개도 소환 시 길 파괴 쿨타임은 내 턴 기준 1회 더 증가합니다.<br><br>
      <h3 style="color:#38bdf8">4. 이동과 전투</h3>
      - 이동은 연결된 빈 길을 따라 이동하며, 몬스터가 있는 칸을 뛰어넘을 수 없습니다. 이동력을 나눠 쓸 수 있고 이동 후 공격할 수 있지만, 공격 후 이동은 불가능합니다. 소환 턴에는 기습 특수능력이 없는 몬스터는 이동·공격할 수 없습니다. 기습은 소환 턴 이동 및 몬스터 공격이 가능하지만 본진 공격은 불가합니다.<br>
      - 일반 공격 가중 거리: 가로/세로는 칸 차이, 대각선이 섞이면 2×행/열 차이의 큰 값입니다. 대각선 1칸은 거리 2, (2,1) 나이트형은 거리 4입니다. 본진 공격만 예외적으로 거리 2 이하이며 유닛의 기본 사거리가 1이면 여전히 거리 1까지만 가능합니다.<br>
      - 스웜은 한 번의 공격 행동에서 대상 한 칸을 선택합니다. 공격에 참여하는 각 개체는 대상 스웜의 살아 있는 개체 중 하나를 각각 무작위로 선택해 개별 피해를 적용합니다. 공격력−방어력이 0 이하인 개체는 각자 럭키스트라이크를 굴립니다. ATK=DEF이면 5·6 성공(33.3%), DEF=ATK+1이면 5에서 50%·6에서 확정(전체 25%), DEF가 ATK보다 2 이상 높으면 6만 성공(16.7%)이며, 성공 시 방어력 무시 피해 1을 줍니다. 본진 피해는 스웜당 턴에 1만 적용됩니다.<br><br>
      <h3 style="color:#38bdf8">5. 스탯 예산 계산</h3>
      - 점수 = HP + ATK + (계산 대상 DEF×1.5) + (MOV−1)×이동 가중치 + RNG×사거리 가중치. Lv.6 이상은 기본 DEF 1을 점수에서 제외하고 추가 DEF만 ×1.5로 계산합니다.<br>
      - 이동 가중치: Lv.1~2 ×1, Lv.3 ×1.5, Lv.4 이상 ×2. 사거리 가중치: Lv.1~3 ×1, Lv.4~5 ×1.5, Lv.6 이상 ×2.<br>
      - 목표 배율: Lv.1~2 ×4.0, Lv.3 ×3.7, Lv.4 ×3.5, Lv.5 ×3.4, Lv.6 ×3.3, Lv.7 ×3.2, Lv.8 ×3.1, Lv.9 ×3.0. 능력치 정수화 때문에 실제 점수는 목표점수보다 최대 1점 안팎 낮을 수 있으며 목표 예산을 넘지 않도록 조정합니다.<br><br>
      <h3 style="color:#38bdf8">6. AI 난이도</h3>
      - 초급은 유리한 행동 후보 중 가끔 차선책을 고릅니다. 중급은 소환·이동·공격·길 생성/파괴 후보를 평가 함수로 비교합니다. 상급은 상위 후보에 대해 상대의 다음 턴 공격 가능 범위를 다시 계산합니다. 상급도 완전한 무제한 미니맥스는 아니며, 한 턴 위협과 후속 공격을 제한적으로 평가합니다.<br>`;
      document.getElementById('rulebook-modal').style.display='flex';
    }


