
// v1.9.10 base defense volley patch + selected fantasy SFX adaptations from the supplied soundboard.
(function(){
  'use strict';
  let v200BaseVolleyUsed = {1:false, 2:false};
  let v200BaseAttackSelecting = false;

  function v200FrontCoords(player){
    // Each base is two cells wide. Only the two orthogonally adjacent front cells are in range 1.
    const r = player === 1 ? 8 : 1;
    return [{r,c:3},{r,c:4}];
  }
  function v200ValidBaseTargets(player){
    const enemy = player === 1 ? 2 : 1;
    return v200FrontCoords(player).filter(({r,c}) => {
      const cell=board?.[r]?.[c];
      return !!cell && (cell.units||[]).some(u=>Number(u.owner)===enemy);
    });
  }
  // The base volley counts as an available optional combat action: do not silently auto-end a
  // human turn while a front-row enemy can still be shot. After the volley, the normal auto-end
  // timer may resume if no monster actions remain.
  const v200PreviousScheduleAutoEnd=scheduleAutoEndIfNoCombatActions;
  scheduleAutoEndIfNoCombatActions=function(){
    if(phase==='combat'&&!v200BaseVolleyUsed[currentPlayer]&&v200ValidBaseTargets(currentPlayer).length>0)return;
    return v200PreviousScheduleAutoEnd.apply(this,arguments);
  };

  function v200SelectBestBaseTarget(player){
    const enemy = player === 1 ? 2 : 1;
    const candidates=v200ValidBaseTargets(player).map(pos=>{
      const units=(board[pos.r][pos.c].units||[]).filter(u=>Number(u.owner)===enemy);
      const fragile=units.filter(u=>Number(u.hp)<=1).length;
      const wounded=units.filter(u=>Number(u.hp)<=2).length;
      const score=fragile*4.0+wounded*.7+Math.min(4,units.length)*.45+
        units.reduce((sum,u)=>sum+(Number(u.level)>=5?.18:0),0);
      return {...pos,score};
    });
    candidates.sort((a,b)=>b.score-a.score);
    return candidates[0]||null;
  }

  // Soundboard review: the supplied HTML synthesizes sounds with Web Audio rather than embedding
  // recordings. Keep fantasy-relevant ideas (blade/bow, summon, stone impact), omit sci-fi effects,
  // and adapt their pitch/duration/gain to the game's existing master SFX toggle.
  // Original one-shot synthesis. The band-limited noise source is independent of combat RNG.
  let airBuffer, weaponBus;
  function weaponLevel() {
    return gameSfxEnabled ? Math.min(2, Math.max(0, Number(window.__v151SfxGain ?? 1))) : 0;
  }
  function refreshWeaponLevel() {
    if (weaponBus) weaponBus.gain.setTargetAtTime(weaponLevel(), weaponBus.context.currentTime, .004);
  }
  document.addEventListener('input', e => {
    if (e.target.id === 'v151-sfx-volume') refreshWeaponLevel();
  });
  document.addEventListener('click', e => {
    if (e.target.closest?.('#sfx-toggle')) refreshWeaponLevel();
  });

  function playWeapon(ctx, voice) {
    if (!weaponLevel()) return;
    if (weaponBus?.context !== ctx) {
      weaponBus = ctx.createGain();
      weaponBus.gain.value = weaponLevel();
      weaponBus.connect(ctx.destination);
      airBuffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .7), ctx.sampleRate);
      const samples = airBuffer.getChannelData(0);
      let seed = 0x5f2e09c1;
      for (let i = 0; i < samples.length; i++) {
        seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
        samples[i] = seed / 2147483648 - 1;
      }
    }
    refreshWeaponLevel();
    const start = ctx.currentTime + .008, impact = voice.contact / 1000;
    function envelope(level, at, length, rise) {
      const gain = ctx.createGain(), t = start + at;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(level, t + rise);
      gain.gain.exponentialRampToValueAtTime(.00003, t + length);
      gain.connect(weaponBus);
      return gain;
    }
    function tone(wave, from, to, at, length, level, rise=.005) {
      const osc = ctx.createOscillator(), t = start + at;
      const gain = envelope(level, at, length, rise);
      osc.type = wave;
      osc.frequency.setValueAtTime(from, t);
      osc.frequency.exponentialRampToValueAtTime(to, t + length);
      osc.connect(gain);
      osc.onended = () => { osc.disconnect(); gain.disconnect(); };
      osc.start(t); osc.stop(t + length);
    }
    function air(from, to, q, at, length, level, rise=.008) {
      const src = ctx.createBufferSource(), band = ctx.createBiquadFilter(), t = start + at;
      const gain = envelope(level, at, length, rise);
      src.buffer = airBuffer;
      band.type = 'bandpass'; band.Q.value = q;
      band.frequency.setValueAtTime(from, t);
      band.frequency.exponentialRampToValueAtTime(to, t + length);
      src.connect(band); band.connect(gain);
      src.onended = () => { src.disconnect(); band.disconnect(); gain.disconnect(); };
      src.start(t, (.31 + at) % .36, length);
    }
    const hit = voice.hit;
    switch (voice.family) {
      case 'arrow':
        tone('triangle', 705, 192, 0, .110, .078);
        tone('sine', 1440, 555, .004, .073, .027);
        air(4600, 1660, .9, .025, impact-.02, .16, .045);
        if (hit) { tone('triangle', 365, 104, impact, .066, .089); air(2000, 800, .75, impact, .045, .14, .002); }
        break;
      case 'stone':
        air(410, 1050, 1.5, 0, .115, .20, .035);
        air(600, 1430, 1.4, .108, .135, .22, .045);
        if (hit) {
          tone('triangle', 220, 79, impact, .095, .125, .002);
          tone('triangle', 1020, 490, impact+.043, .037, .050, .002);
          air(1240, 540, .65, impact+.072, .085, .19, .002);
        }
        break;
      case 'sword':
        air(790, 6200, .8, .014, impact-.009, .41, impact*.70);
        if (hit) {
          tone('sine', 2260, 2070, impact, .150, .076, .002);
          tone('sine', 3710, 3420, impact+.001, .090, .038, .002);
          air(4600, 1730, 1, impact, .055, .20, .002);
        }
        break;
      case 'hammer':
        air(325, 140, .7, .016, impact-.012, .34, impact*.63);
        if (hit) {
          tone('sine', 138, 41, impact, .267, .15, .003);
          tone('triangle', 415, 120, impact, .127, .072, .002);
          tone('sine', 825, 655, impact+.007, .146, .027);
          air(1380, 180, .8, impact, .13, .23, .002);
        }
        break;
      case 'bite':
        tone('sawtooth', 82, 54, .020, .146, .025, .035);
        air(620, 330, 1.7, 0, .18, .32, .030);
        air(1690, 2400, 1.2, impact-.061, .049, .25, .010);
        if (hit) {
          air(1940, 540, .75, impact, .053, .39, .002);
          tone('triangle', 275, 95, impact+.007, .069, .071, .003);
          air(1380, 420, .8, impact+.051, .078, .25, .003);
        }
        break;
      default:
        air(670, 1360, .8, .010, .15, .20, .035);
        if (hit) tone('triangle', 170, 82, impact, .10, .068);
    }
  }
  const v200PreviousPlayGameSfx = playGameSfx;
  playGameSfx = function(kind, detail=''){
    if(kind==='dice') return v200PreviousPlayGameSfx(kind,detail);
    const ctx=getGameSfxContext();
    if(!ctx) return;
    if(kind==='summon'){
      // Gentle portal shimmer inspired by the soundboard's upward summon sweep.
      sfxTone(ctx,220,0,.31,'sine',.014,740);
      sfxTone(ctx,440,.055,.25,'triangle',.009,990);
      sfxTone(ctx,660,.12,.20,'sine',.0065,880);
      sfxNoise(ctx,.17,.075,.0025);
      return;
    }
    if(kind==='move'){
      v200PreviousPlayGameSfx(kind,detail);
      sfxNoise(ctx,.005,.045,.0028);
      return;
    }
    if(kind==='attack' && detail && typeof detail==='object') {
      playWeapon(ctx,detail);
      return;
    }
    if(kind==='attack'){
      const monster=(MONSTER_TYPES||[]).find(m=>m.name===String(detail));
      if(Number(monster?.range||1)>1){
        // Restrained bow/string twang + short release hiss for ranged attacks.
        sfxTone(ctx,420,0,.105,'triangle',.012,175);
        sfxTone(ctx,275,.025,.09,'sine',.008,190);
        sfxNoise(ctx,.015,.045,.0034);
      }else{
        // Short sword sweep + weighty contact, adapted from the small/great sword samples.
        sfxTone(ctx,900,0,.075,'sine',.013,270);
        sfxNoise(ctx,.008,.055,.0045);
        sfxTone(ctx,170,.022,.105,'triangle',.014,78);
      }
      return;
    }
    if(kind==='baseAttack'){
      // The base fires two measured, close-range penetrating shots into one chosen cell.
      sfxTone(ctx,260,0,.095,'triangle',.014,120);
      sfxNoise(ctx,.015,.055,.0035);
      sfxTone(ctx,205,.16,.105,'triangle',.014,82);
      sfxNoise(ctx,.175,.06,.0038);
      return;
    }
    if(kind==='baseHit'){
      // Adapted from the soundboard's low descending base-hit thud, with deliberately reduced gain.
      sfxTone(ctx,155,0,.23,'sawtooth',.016,42);
      sfxTone(ctx,78,.015,.19,'sine',.014,35);
      sfxNoise(ctx,.008,.16,.0065);
      return;
    }
    if(kind==='baseDestroy'){
      // A short, low-frequency collapse rather than an oversized cinematic explosion.
      sfxTone(ctx,92,0,.46,'sawtooth',.019,27);
      sfxTone(ctx,48,.13,.34,'sine',.014,22);
      sfxNoise(ctx,.01,.36,.011);
      return;
    }
    return v200PreviousPlayGameSfx(kind,detail);
  };

  // Existing monster attacks on a base keep their usual hit rules; add a base-impact cue only
  // when the base HP actually drops (and use a separate cue on destruction).
  const v200PreviousResolveUnitAttack=resolveUnitAttack;
  resolveUnitAttack=function(unit,sr,sc,tr,tc,player=currentPlayer,allowFriendly=false){
    const target=board?.[tr]?.[tc];
    const isEnemyBase=(player===1&&target?.type==='base_p2')||(player===2&&target?.type==='base_p1');
    const before1=Number(p1?.hp||0),before2=Number(p2?.hp||0);
    const result=v200PreviousResolveUnitAttack(unit,sr,sc,tr,tc,player,allowFriendly);
    if(isEnemyBase){
      const after1=Number(p1?.hp||0),after2=Number(p2?.hp||0);
      if(after1<before1)playGameSfx(after1<=0?'baseDestroy':'baseHit');
      else if(after2<before2)playGameSfx(after2<=0?'baseDestroy':'baseHit');
    }
    return result;
  };

  function v200FireBaseVolley(player,r,c){
    if(phase!=='combat'||Number(currentPlayer)!==Number(player)||p1.hp<=0||p2.hp<=0)return false;
    if(v200BaseVolleyUsed[player]){logMessage(`P${player} 본진은 이번 전투 턴의 방어 공격을 이미 사용했습니다.`,player);return false;}
    const posOk=v200FrontCoords(player).some(pos=>pos.r===r&&pos.c===c);
    const enemy=player===1?2:1,target=board?.[r]?.[c];
    if(!posOk||!target||(target.units||[]).every(u=>Number(u.owner)===player)){
      logMessage('본진 공격은 바로 앞 칸에 있는 적 스웜 하나를 대상으로 선택해야 합니다.',player);return false;
    }
    v200BaseVolleyUsed[player]=true;
    v200BaseAttackSelecting=false;
    const shots=[];window.dttRecordUI?.begin(shots);const enemyBaseLabel=player===1?'P1':'P2';
    playGameSfx('baseAttack',target.units.find(u=>Number(u.owner)===enemy)?.name||'');
    logMessage(`🏰 ${enemyBaseLabel} 본진 방어 공격 시작: (${r},${c})의 적에게 방어 무시 피해 1을 최대 2회 적용합니다.`,player);
    for(let shot=1;shot<=2;shot++){
      const living=(target.units||[]).filter(u=>Number(u.owner)===enemy);
      if(!living.length){
        logMessage(`🏰 본진 공격 ${shot}/2: 표적이 남지 않아 이번 타격은 낭비되었습니다.`,player);
        continue;
      }
      // Select from currently living individual units each time. A killed unit is removed before
      // the second shot, so two HP-1 members in one swarm can both be eliminated; overkill on a
      // lone HP-1 member is intentionally wasted.
      const defender=living[Math.floor(Math.random()*living.length)];
      const beforeHp=Number(defender.hp||0);
      defender.hp=beforeHp-1;shots.push({a:enemyBaseLabel+' 본진',d:defender.name,unit:defender,before:beforeHp,after:Math.max(0,defender.hp)}); // piercing damage: ignore DEF and accuracy checks.
      logMessage(`🎯 본진 공격 ${shot}/2: ${defender.name}에게 방어 무시 피해 1 (${Math.max(0,defender.hp)}/${defender.maxHp??'?' } HP)`,player);
      if(defender.hp<=0){
        const idx=target.units.indexOf(defender);if(idx>=0)target.units.splice(idx,1);
        setTimeout(()=>playGameSfx('death',defender.name),70+(shot-1)*145);
        logMessage(`💀 ${defender.name} 파괴 · 본진 방어 공격`,player);
        const state=uniqueMonsterStates?.[defender.name];
        if(state){state.isAlive=MONSTER_TYPES.some(m=>m.name===defender.name&&board.some(row=>row.some(cell=>(cell.units||[]).some(u=>u.name===defender.name))));if(!state.isAlive)state.cooldown=0;}
      }
    }
    window.dttRecordUI?.volley(shots);const baseR=player===1?9:0,baseC=3;
    const baseEl=document.querySelector(`#game-grid .cell[data-r="${baseR}"][data-c="${baseC}"]`);
    const targetEl=document.querySelector(`#game-grid .cell[data-r="${r}"][data-c="${c}"]`);
    if(baseEl)baseEl.classList.add('v200-base-firing');if(targetEl)targetEl.classList.add('v200-base-impact');
    setTimeout(()=>{if(baseEl)baseEl.classList.remove('v200-base-firing');if(targetEl)targetEl.classList.remove('v200-base-impact');},500);
    updateHUD();renderBoard();checkWinConditions();v200SyncBaseAttackUi();
    // If this was the last available action, continue the usual no-action auto-end after the
    // base's once-per-turn volley has been spent.
    setTimeout(()=>{if(phase==='combat'&&!hasAnyCombatActions(currentPlayer))scheduleAutoEndIfNoCombatActions();},180);
    return true;
  }

  window.v200FireBaseVolley=v200FireBaseVolley;
  window.v200ValidBaseTargets=v200ValidBaseTargets;
  window.v200BaseVolleyUsed=v200BaseVolleyUsed;
  window.v200FireBaseVolley=v200FireBaseVolley;
  window.v200ValidBaseTargets=v200ValidBaseTargets;
  window.v200BaseVolleyUsed=v200BaseVolleyUsed;
  function v200ToggleBaseAttack(){
    if(phase!=='combat'||p1.hp<=0||p2.hp<=0)return;
    if(isAI&&currentPlayer===2)return;
    if(v200BaseAttackSelecting){v200BaseAttackSelecting=false;renderBoard();v200SyncBaseAttackUi();return;}
    if(v200BaseVolleyUsed[currentPlayer])return;
    if(!v200ValidBaseTargets(currentPlayer).length){
      alert('본진 바로 앞의 칸에 적 몬스터가 있어야 공격할 수 있습니다.');return;
    }
    v200BaseAttackSelecting=true;renderBoard();v200SyncBaseAttackUi();
  }
  function v200SyncBaseAttackUi(){
    const controls=document.getElementById('combat-controls');if(!controls)return;
    let button=document.getElementById('v200-base-attack-btn');
    const endButton=controls.querySelector('button[onclick="endCombatPhase()"],button[onclick="requestEndCombatPhase()"]');
    if(!button){
      button=document.createElement('button');button.id='v200-base-attack-btn';
      button.style.cssText='width:100%;font-size:14px;padding:10px;background:#7c3aed;border:1px solid #a78bfa;margin:2px 0 4px';
      button.addEventListener('click',v200ToggleBaseAttack);
      if(endButton)controls.insertBefore(button,endButton);else controls.appendChild(button);
      const hint=document.createElement('div');hint.id='v200-base-attack-hint';hint.style.cssText='width:100%;font-size:11px;line-height:1.45;color:#cbd5e1;margin:0 0 7px';
      if(endButton)controls.insertBefore(hint,endButton);else controls.appendChild(hint);
    }
    const hint=document.getElementById('v200-base-attack-hint');
    const targets=v200ValidBaseTargets(currentPlayer),used=!!v200BaseVolleyUsed[currentPlayer];
    const humanTurn=!(isAI&&currentPlayer===2);
    if(v200BaseAttackSelecting){button.textContent='↩ 공격 대상 선택 취소';button.disabled=!humanTurn;button.style.background='#475569';}
    else if(used){button.textContent='🏰 본진 방어 공격 · 이번 턴 사용 완료';button.disabled=true;button.style.background='#475569';}
    else if(!targets.length){button.textContent='🏰 본진 방어 공격 · 바로 앞에 적 없음';button.disabled=true;button.style.background='#475569';}
    else{button.textContent='🏰 본진 방어 공격 (방어 무시 1 피해 ×2회)';button.disabled=!humanTurn;button.style.background='#7c3aed';}
    if(hint){
      hint.textContent=v200BaseAttackSelecting?'빛나는 칸 중 하나를 선택하세요. 선택한 적 칸만 대상으로 두 번 연속 공격합니다. 다시 버튼을 누르면 취소됩니다.':
        (used?'본진 공격은 플레이어별 전투 턴당 한 번 사용할 수 있습니다.':(targets.length?`본진 바로 앞의 적 칸 ${targets.map(p=>`(${p.r},${p.c})`).join(' · ')}을 공격할 수 있습니다. 각 타격은 해당 칸의 생존 개체 하나를 무작위로 선택하며 방어력을 무시합니다.`:'본진 공격 사거리는 1칸입니다. 바로 앞의 칸에 적이 들어오면 활성화됩니다.'));
    }
    const styleMode=v200BaseAttackSelecting;
    document.querySelectorAll('#game-grid .cell').forEach(el=>el.classList.remove('v200-base-front','v200-base-target-select'));
    if(phase==='combat'){
      (styleMode?v200ValidBaseTargets(currentPlayer):(!used?targets:[])).forEach(pos=>{
        const el=document.querySelector(`#game-grid .cell[data-r="${pos.r}"][data-c="${pos.c}"]`);
        if(el)el.classList.add(styleMode?'v200-base-target-select':'v200-base-front');
      });
    }
  }

  const v200Style=document.createElement('style');v200Style.id='v200-base-combat-style';v200Style.textContent=`
    .v200-base-front{outline:2px dashed rgba(196,181,253,.72)!important;outline-offset:-4px;}
    .v200-base-target-select{outline:3px solid #c4b5fd!important;outline-offset:-4px;background:rgba(124,58,237,.32)!important;box-shadow:inset 0 0 16px rgba(167,139,250,.48)!important;animation:v200TargetPulse .9s ease-in-out infinite alternate;cursor:crosshair!important;}
    .cell.v200-base-firing{animation:v200BaseKick .22s ease-in-out 2;}
    .cell.v200-base-impact{animation:v200BaseHit .18s ease-in-out 2;}
    @keyframes v200TargetPulse{from{box-shadow:inset 0 0 7px rgba(167,139,250,.22)}to{box-shadow:inset 0 0 17px rgba(167,139,250,.7)}}
    @keyframes v200BaseKick{50%{filter:brightness(1.5);box-shadow:inset 0 0 13px rgba(250,204,21,.9)}}
    @keyframes v200BaseHit{25%{transform:translateX(-3px);filter:brightness(1.65)}75%{transform:translateX(3px)}}
  `;document.head.appendChild(v200Style);

  const v200PreviousOnCellClick=onCellClick;
  onCellClick=function(r,c){
    if(v200BaseAttackSelecting&&phase==='combat'&&!(isAI&&currentPlayer===2)){
      const valid=v200ValidBaseTargets(currentPlayer).some(pos=>pos.r===r&&pos.c===c);
      if(valid){v200FireBaseVolley(currentPlayer,r,c);return;}
      alert('보라색으로 표시된 본진 바로 앞의 적 칸 하나를 선택하세요. 공격 모드를 취소하려면 본진 공격 버튼을 다시 누르면 됩니다.');return;
    }
    return v200PreviousOnCellClick(r,c);
  };

  // A base receives one two-hit volley per its owner's combat turn. Reset only when that owner
  // finishes the next action phase, so the previous turn's spent flag cannot leak into a new turn.
  const v200PreviousFinishAction=finishActionAndAutoTransition;
  finishActionAndAutoTransition=function(){
    v200BaseVolleyUsed[currentPlayer]=false;v200BaseAttackSelecting=false;
    const result=v200PreviousFinishAction.apply(this,arguments);
    setTimeout(v200SyncBaseAttackUi,480);
    return result;
  };
  const v200PreviousEndCombat=endCombatPhase;
  endCombatPhase=function(){
    v200BaseAttackSelecting=false;
    const result=v200PreviousEndCombat.apply(this,arguments);
    v200SyncBaseAttackUi();return result;
  };
  const v200PreviousStartGame=startGame;
  startGame=function(){
    v200BaseVolleyUsed={1:false,2:false};v200BaseAttackSelecting=false;
    const result=v200PreviousStartGame.apply(this,arguments);
    setTimeout(v200SyncBaseAttackUi,0);return result;
  };

  // AI uses the same defensive volley automatically when P1 units reach a cell immediately
  // in front of the AI's base. It focuses a stack with the best chance of removing individuals.
  const v200PreviousAIStep=v19AICombatStep;
  v19AICombatStep=function(iteration=0){
    if(iteration<35&&isAI&&currentPlayer===2&&phase==='combat'&&!v200BaseVolleyUsed[2]){
      const target=v200SelectBestBaseTarget(2);
      if(target){v200FireBaseVolley(2,target.r,target.c);setTimeout(()=>v19AICombatStep(iteration+1),185);return;}
    }
    return v200PreviousAIStep.apply(this,arguments);
  };

  // Mention an available base volley in the existing unused-action turn-end dialog. If no monster
  // actions remain, ask explicitly before ending the turn with a base attack unused.
  if(typeof window.requestEndCombatPhase==='function'){
    const v200PreviousRequestEnd=window.requestEndCombatPhase;
    window.requestEndCombatPhase=function(){
      const canBase=phase==='combat'&&!(isAI&&currentPlayer===2)&&!v200BaseVolleyUsed[currentPlayer]&&v200ValidBaseTargets(currentPlayer).length>0;
      if(canBase&&!hasAnyCombatActions(currentPlayer)){
        if(!confirm('본진이 바로 앞의 적을 공격할 수 있습니다(방어 무시 피해 1 × 최대 2회). 그래도 전투 턴을 종료할까요?'))return;
        v200BaseAttackSelecting=false;
        return v200PreviousRequestEnd.apply(this,arguments);
      }
      const result=v200PreviousRequestEnd.apply(this,arguments);
      if(canBase){
        const modal=document.getElementById('v198-endturn-modal');
        if(modal&&modal.style.display==='flex'&&!document.getElementById('v200-endturn-base-note')){
          const note=document.createElement('div');note.id='v200-endturn-base-note';
          note.style.cssText='font-size:12px;line-height:1.5;color:#ddd6fe;background:rgba(124,58,237,.15);border:1px solid rgba(167,139,250,.4);border-radius:7px;padding:8px 10px;margin:8px 0';
          note.textContent='본진 방어 공격도 사용 가능합니다: 바로 앞 적 칸 하나에 방어 무시 피해 1을 최대 2회 줄 수 있습니다. “계속 전투”를 눌러 본진 공격을 먼저 사용해도 됩니다.';
          const actions=modal.querySelector('#v198-endturn-confirm')?.parentElement;
          if(actions)modal.querySelector('.unused-placeholder');
          if(actions)actions.parentElement.insertBefore(note,actions);
        }
      }
      return result;
    };
  }

  // Add the selected-soundboard-inspired effects to the existing in-game audio without changing BGM.
  setTimeout(v200SyncBaseAttackUi,0);
  const v200PreviousRenderBoard=renderBoard;
  renderBoard=function(){const result=v200PreviousRenderBoard.apply(this,arguments);v200SyncBaseAttackUi();return result;};
  const v200PreviousUpdateHud=updateHUD;
  updateHUD=function(){const result=v200PreviousUpdateHud.apply(this,arguments);v200SyncBaseAttackUi();return result;};

  document.title=document.title.replace(/v1\.9\.9/g,'v1.9.10');
  const h1=document.querySelector('h1');if(h1)h1.textContent=h1.textContent.replace(/v1\.9\.9/g,'v1.9.10');
  const log=document.getElementById('changelog-box');
  if(log&&!log.innerHTML.includes('ver. 1.9.10')){
    log.insertAdjacentHTML('afterbegin','<b>ver. 1.9.10 (2026-10-11) - 본진 방어 공격 및 판타지 효과음</b><br>- <b>[본진 공격]</b> 양쪽 본진은 소유자 전투 턴당 한 번, 바로 앞의 적 칸 하나를 선택해 방어 무시 피해 1을 최대 2회 적용합니다. 공격마다 해당 칸의 생존 개체를 다시 무작위 선택하므로 HP 1 스웜 2마리는 각각 처치될 수 있으며, 단일 HP 1 표적을 처치한 뒤 남은 타격은 낭비됩니다.<br>- <b>[AI]</b> AI도 동일한 방어 공격을 자동으로 사용하고, 개체 처치 가능성이 높은 인접 스웜을 우선 평가합니다.<br>- <b>[효과음]</b> 업로드된 사운드보드의 칼날/활시위/소환/본진 충격음 아이디어를 참고해 저음량으로 재구성했습니다. SF 효과는 제외했고 배경음악은 변경하지 않았습니다.<br><br>');
  }
})();
