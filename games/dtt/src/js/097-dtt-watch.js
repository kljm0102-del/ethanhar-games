
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const screen = byId('game-screen');
  const controls = byId('dtt-watch-controls');
  const pause = byId('dtt-watch-pause');
  const speed = byId('dtt-watch-speed');
  const status = byId('dtt-watch-status');
  let session;

  function arm(game, job) {
    if (session !== game || game.paused) return;
    job.timer = setTimeout(() => {
      job.timer = undefined;
      if (session !== game || game.paused) return;
      if (performance.now() < game.nextAt || (game.motions && !document.hidden)) {
        arm(game,job);
        return;
      }
      game.jobs.delete(job);
      job.run();
    }, Math.max(game.motions && !document.hidden ? 16 : 0, Math.ceil(game.nextAt-performance.now())));
  }

  // The 0.5 s cadence may expire before the last attack, hit, or death frame.
  function trackMotion() {
    const game = session;
    if (!game) return;
    game.motions++;
    return () => { game.motions--; };
  }

  function schedule(run, originalDelay) {
    if (!session) {
      const motion=window.dttMoveDeadline;
      const remaining=motion?.match===board && window.dttHumanAiPacing?.() ? motion.until-performance.now() : 0;
      return setTimeout(run,Math.max(originalDelay,remaining));
    }
    const job = {run};
    session.jobs.add(job);
    arm(session,job);
  }

  function hold(milliseconds) {
    if (session) session.nextAt = Math.max(session.nextAt,performance.now()+milliseconds);
  }

  function note(label) {
    if (!session) return;
    session.activity++;
    hold(Number(speed.value) || 500);
    status.textContent = `P${currentPlayer} · ${label}`;
  }

  function clear(game) {
    for (const job of game.jobs) clearTimeout(job.timer);
    game.jobs.clear();
  }

  function leave() {
    if (!session) return;
    const previous = session;
    session = undefined;
    clear(previous);
    window.__qaDualAI = previous.priorDual;
    isAI = false;
    const state = window.v215State;
    if (state) {
      clearInterval(state.rollTimer);
      clearTimeout(state.rollCompleteTimer);
      state.rollToken = (Number(state.rollToken)||0)+1;
      state.rollTimer = state.rollCompleteTimer = null;
      state.rollInProgress = false;
    }
    window.__v1112DiceResultReady = false;
    closeAllModals();
    controls.hidden = true;
    screen.classList.remove('dtt-watching');
  }

  const baseSwitch = window.switchScreen;
  window.switchScreen = switchScreen = function (id) {
    if (id !== 'game-screen') leave();
    return baseSwitch.apply(this,arguments);
  };

  const baseStart = window.startGame;
  window.startGame = startGame = function () {
    if (session) {
      clear(session);
      session.paused = false;
      session.nextAt = performance.now() + (Number(speed.value) || 500);
      pause.textContent = '일시 정지';
      pause.setAttribute('aria-pressed','false');
      status.textContent = '대국 준비';
    }
    return baseStart.apply(this,arguments);
  };

  const baseClick = window.onCellClick;
  window.onCellClick = onCellClick = function () {
    if (!session) return baseClick.apply(this,arguments);
  };

  const baseResource = window.v19ApplyAIAction;
  window.v19ApplyAIAction = v19ApplyAIAction = function (action) {
    const result = baseResource.apply(this,arguments);
    if (action?.type) note({summon:'소환',path:'길 놓기',path2:'길 놓기',expand:'길 놓기',
      destroy:'길 파괴',dice:'자원 굴림'}[action.type] || '자원 행동');
    return result;
  };

  const baseMove = window.v19MoveStackActual;
  window.v19MoveStackActual = v19MoveStackActual = function () {
    const result = baseMove.apply(this,arguments);
    if (result !== false && (!Array.isArray(result)||result.length)) note('이동');
    return result;
  };

  const baseAttack = window.resolveUnitAttack;
  window.resolveUnitAttack = resolveUnitAttack = function () {
    const result = baseAttack.apply(this,arguments);
    if (result) note('공격');
    return result;
  };

  const baseVolley = window.v200FireBaseVolley;
  window.v200FireBaseVolley = function () {
    const result = baseVolley.apply(this,arguments);
    if (result) note('본진 방어');
    return result;
  };

  function start() {
    if (session) return;
    session = {priorDual:window.__qaDualAI,jobs:new Set(),paused:false,nextAt:0,activity:0,motions:0};
    window.__qaDualAI = true;
    controls.hidden = false;
    screen.classList.add('dtt-watching');
    startGame(true,'hard');
  }

  function togglePause() {
    if (!session) return;
    session.paused = !session.paused;
    pause.textContent = session.paused ? '재개' : '일시 정지';
    pause.setAttribute('aria-pressed',String(session.paused));
    if (session.paused) {
      for (const job of session.jobs) {
        clearTimeout(job.timer);
        job.timer = undefined;
      }
    } else {
      for (const job of session.jobs) arm(session,job);
    }
  }

  byId('dtt-watch-start').addEventListener('click',start);
  pause.addEventListener('click',togglePause);
  byId('dtt-watch-exit').addEventListener('click',()=>switchScreen('main-menu'));
  window.dttWatch = {active:()=>Boolean(session), paused:()=>Boolean(session?.paused),
    stamp:()=>session?.activity || 0, schedule, note, hold, trackMotion, start, togglePause, leave};
})();
