
(function(){
  'use strict';
  const VERSION='1.10.52';
  window.__v152AuraAbility=true;

  // Show the current build as v1.10.52 after older appended compatibility layers.
  document.title='브린홀트의 유희 · v'+VERSION+' OPERATOR · 지휘 오라·AI 동작 보정';
  const badge=document.querySelector('.version');
  if(badge) badge.textContent='ver. '+VERSION+' OPERATOR · 지휘 오라·AI 동작 보정';
  const changelog=document.getElementById('changelog-box');
  if(changelog&&!document.getElementById('v152-changelog')){
    const entry=document.createElement('div'); entry.id='v152-changelog';
    entry.style.cssText='padding:8px 0;border-bottom:1px solid #334155';
    entry.innerHTML='<b>ver. 1.10.52 · 자원 획득·간이 전개도 비용·지휘관 오라·PvAI 템포 수정</b><br>• 턴 시작에 이미 굴린 자원 주사위 외에 소환력만 추가 획득하던 AI의 두 번째 주사위 행동을 제거했습니다.<br>• 간이 전개도 비용과 표시를 개척력 4로 통일했습니다.<br>• 초급 AI 위치 선정 로그에서 불필요한 평가 문구를 제거했습니다.<br>• 플레이어 대 AI의 자원 행동·전투 행동 사이 지연을 0.2초로 맞췄습니다.<br>• 깃발엄니 오크족장과 재의 변경 흑기사단장을 일회성 명령이 아니라 주변 아군 공격력 +1 오라로 변경했습니다.';
    changelog.insertBefore(entry,changelog.firstChild);
  }

  // Ensure roster templates create the new aura identities/tooltip text before any match is started.
  const roster = Array.isArray(window.MONSTER_TYPES) ? window.MONSTER_TYPES :
    (typeof MONSTER_TYPES!=='undefined' && Array.isArray(MONSTER_TYPES) ? MONSTER_TYPES :
    (Array.isArray(window.monsters)?window.monsters:[]));
  for(const m of roster){
    if(!m||!m.name)continue;
    if(m.name==='깃발엄니 오크족장'){
      m.abilityId='commandAuraOrc'; m.commandRange=1;
      m.role='3×3 범위 아군 강화 지휘관';
      m.specialAbility='족장의 명령: 본인 중심 3×3(9칸) 범위에서 자신을 제외한 아군 몬스터의 공격력을 +1 높입니다. 범위를 벗어나면 해제되며, 지휘 오라가 겹쳐도 보너스는 최대 +1입니다.';
    } else if(m.name==='재의 변경 흑기사단장'){
      m.abilityId='commandAuraBlackKnight'; m.commandRange=2;
      m.role='13칸 범위 아군 강화 지휘관';
      m.specialAbility='흑기사의 명령: 본인 중심 상하좌우 거리 2 이내의 13칸 마름모 범위에서 자신을 제외한 아군 몬스터의 공격력을 +1 높입니다. 범위를 벗어나면 해제되며, 지휘 오라가 겹쳐도 보너스는 최대 +1입니다.';
    }
  }

  function getBoard(){try{return typeof board!=='undefined'&&Array.isArray(board)?board:(Array.isArray(window.board)?window.board:[]);}catch(_){return Array.isArray(window.board)?window.board:[];}}
  function collectAuraState(){
    const b=getBoard(),leaders=[],units=[];
    for(let r=0;r<b.length;r++)for(let c=0;c<(b[r]||[]).length;c++){
      const cell=b[r][c];for(const u of (cell?.units||[])){
        if(!u||u.hp<=0)continue;
        const item={u,r,c,owner:Number(u.owner),name:String(u.name||'')}; units.push(item);
        if(u.name==='깃발엄니 오크족장'||u.name==='재의 변경 흑기사단장')leaders.push({...item,kind:u.name==='깃발엄니 오크족장'?'orc':'black'});
      }
    }
    const bonus=new Map(),sources=new Map(),zone=new Set(),leaderCoords=new Set();
    for(const l of leaders){
      leaderCoords.add(`${l.r},${l.c}`);
      for(let r=0;r<b.length;r++)for(let c=0;c<(b[r]||[]).length;c++){
        const dr=Math.abs(r-l.r),dc=Math.abs(c-l.c),inside=l.kind==='orc'?(dr<=1&&dc<=1):(dr+dc<=2);
        if(inside)zone.add(`${r},${c}`);
      }
      for(const t of units){
        if(t.owner!==l.owner||t.u===l.u)continue;
        const dr=Math.abs(t.r-l.r),dc=Math.abs(t.c-l.c),inside=l.kind==='orc'?(dr<=1&&dc<=1):(dr+dc<=2);
        if(!inside)continue;
        bonus.set(t.u,Math.min(1,(bonus.get(t.u)||0)+1));
        if(!sources.has(t.u))sources.set(t.u,[]);
        sources.get(t.u).push(l.name);
      }
    }
    return {board:b,leaders,units,bonus,sources,zone,leaderCoords};
  }
  window.__v152CollectAuraState=collectAuraState;
  window.__v152GetAuraBonus=function(unit){return collectAuraState().bonus.get(unit)||0;};

  // Paint commander range and each actually buffed cell on the map. Bonus values are computed dynamically
  // from current positions, so moving away removes the marker on the next board render.
  function decorateAuraMap(){
    const grid=document.getElementById('game-grid'); if(!grid)return;
    const aura=collectAuraState();
    for(const el of grid.querySelectorAll('.cell')){
      el.classList.remove('v152-aura-zone','v152-aura-target','v152-aura-leader');
      el.querySelectorAll('.v152-aura-badge').forEach(x=>x.remove());
      const key=`${Number(el.dataset.r)},${Number(el.dataset.c)}`;
      if(aura.zone.has(key))el.classList.add('v152-aura-zone');
      if(aura.leaderCoords.has(key))el.classList.add('v152-aura-leader');
      const r=Number(el.dataset.r),c=Number(el.dataset.c),cell=aura.board?.[r]?.[c];
      const buffed=(cell?.units||[]).map(u=>({u,n:aura.bonus.get(u)||0,names:aura.sources.get(u)||[]})).filter(x=>x.n>0);
      if(!buffed.length)continue;
      el.classList.add('v152-aura-target');
      const max=Math.max(...buffed.map(x=>x.n));
      const names=[...new Set(buffed.flatMap(x=>x.names))];
      const label=document.createElement('span');label.className='v152-aura-badge';
      label.textContent=`⚔ ATK +${max}`;
      label.title=`지휘관 오라 적용: ${buffed.map(x=>`${x.u.name} +${x.n}`).join(', ')} · 원천: ${names.join(', ')}`;
      el.appendChild(label);
    }
  }
  const auraStyle=document.createElement('style'); auraStyle.id='v152-aura-style'; auraStyle.textContent=`
    #game-grid .cell.v152-aura-zone,#game-grid .cell.v152-aura-target,#game-grid .cell.v152-aura-leader,#lab-ai-board .lab-cell.v152-aura-zone,#lab-ai-board .lab-cell.v152-aura-target,#lab-ai-board .lab-cell.v152-aura-leader{position:relative;}
    #lab-ai-board .lab-cell.v152-aura-zone{outline:2px dashed rgba(192,132,252,.92);outline-offset:-4px;background-image:linear-gradient(rgba(147,51,234,.12),rgba(147,51,234,.12));}
    #lab-ai-board .lab-cell.v152-aura-leader{box-shadow:inset 0 0 0 3px #c084fc,0 0 9px rgba(192,132,252,.65)!important;}
    #lab-ai-board .lab-cell.v152-aura-target{box-shadow:inset 0 0 0 3px #fbbf24,0 0 11px rgba(251,191,36,.55)!important;background-image:linear-gradient(rgba(245,158,11,.18),rgba(245,158,11,.18));}
    #lab-ai-board .lab-cell .v152-aura-badge{position:absolute;right:1px;top:1px;z-index:12;pointer-events:none;background:#f59e0b;color:#111827;border:1px solid #fef3c7;border-radius:4px;padding:1px 2px;font-size:8px;line-height:1.1;font-weight:900;box-shadow:0 1px 5px rgba(0,0,0,.55);white-space:nowrap;}
    #lab-ai-board .lab-cell.v152-aura-leader:after{content:'CMD';position:absolute;left:2px;bottom:1px;font-size:7px;font-weight:900;color:#f5d0fe;background:rgba(88,28,135,.90);padding:1px 2px;border-radius:2px;pointer-events:none;z-index:11;}
    #game-grid .cell.v152-aura-zone{outline:2px dashed rgba(192,132,252,.92);outline-offset:-4px;background-image:linear-gradient(rgba(147,51,234,.10),rgba(147,51,234,.10));}
    #game-grid .cell.v152-aura-leader{box-shadow:inset 0 0 0 3px #c084fc,0 0 9px rgba(192,132,252,.65)!important;}
    #game-grid .cell.v152-aura-target{box-shadow:inset 0 0 0 3px #fbbf24,0 0 11px rgba(251,191,36,.55)!important;background-image:linear-gradient(rgba(245,158,11,.16),rgba(245,158,11,.16));}
    #game-grid .cell .v152-aura-badge{position:absolute;right:1px;top:1px;z-index:12;pointer-events:none;background:#f59e0b;color:#111827;border:1px solid #fef3c7;border-radius:4px;padding:1px 3px;font-size:9px;line-height:1.2;font-weight:900;box-shadow:0 1px 5px rgba(0,0,0,.55);white-space:nowrap;}
    #game-grid .cell.v152-aura-leader:after{content:'COMMAND';position:absolute;left:2px;bottom:1px;font-size:7px;font-weight:900;letter-spacing:.2px;color:#f5d0fe;background:rgba(88,28,135,.90);padding:1px 2px;border-radius:2px;pointer-events:none;z-index:11;}
  `; (document.head||document.documentElement).appendChild(auraStyle);

  const previousRender=window.renderBoard||(typeof renderBoard==='function'?renderBoard:null);
  if(typeof previousRender==='function'&&!previousRender.__v152AuraRender){
    const rendered=function(){const value=previousRender.apply(this,arguments);try{decorateAuraMap();}catch(e){window.__v152AuraLastError=String(e?.message||e);}return value;};
    rendered.__v152AuraRender=true;window.renderBoard=rendered;try{renderBoard=rendered;}catch(_){}
  }

  // The operator AI-vs-AI tab renders its own board rather than #game-grid; decorate that board too.
  function decorateLabAuraMap(){
    const root=document.getElementById('lab-ai-board');if(!root)return;
    const aura=collectAuraState(),cells=root.querySelectorAll('.lab-cell');
    cells.forEach((el,index)=>{
      const r=Math.floor(index/8),c=index%8,key=`${r},${c}`;
      el.classList.remove('v152-aura-zone','v152-aura-target','v152-aura-leader');
      el.querySelectorAll('.v152-aura-badge').forEach(x=>x.remove());
      if(aura.zone.has(key))el.classList.add('v152-aura-zone');
      if(aura.leaderCoords.has(key))el.classList.add('v152-aura-leader');
      const cell=aura.board?.[r]?.[c];
      const buffed=(cell?.units||[]).map(u=>({u,n:aura.bonus.get(u)||0,names:aura.sources.get(u)||[]})).filter(x=>x.n>0);
      if(!buffed.length)return;
      el.classList.add('v152-aura-target');
      const max=Math.max(...buffed.map(x=>x.n)),names=[...new Set(buffed.flatMap(x=>x.names))];
      const badge=document.createElement('span');badge.className='v152-aura-badge';badge.textContent=`⚔ ATK +${max}`;
      badge.title=`지휘관 오라 적용: ${buffed.map(x=>`${x.u.name} +${x.n}`).join(', ')} · 원천: ${names.join(', ')}`;
      el.appendChild(badge);
    });
  }
  window.__v152DecorateLabAuraMap=decorateLabAuraMap;

  // Apply the live aura as a temporary ATK modifier during calculation, then restore the true unit ATK.
  // This lets the bonus stack with temporary combat traits without turning an aura into a permanent stat edit.
  function withAuraAttackValue(unit,callback){
    const amount=window.__v152GetAuraBonus(unit); if(!unit||amount<=0)return callback();
    const had=Object.prototype.hasOwnProperty.call(unit,'atk'),original=unit.atk;
    unit.atk=Number(original||0)+amount;
    try{return callback();}finally{if(had)unit.atk=original;else delete unit.atk;}
  }
  const previousResolve=window.resolveUnitAttack||(typeof resolveUnitAttack==='function'?resolveUnitAttack:null);
  // v1.10.112 DT-027: v153's prior whole-stack wrapper already grants each attacker +1.
  // Applying this single-unit wrapper outside it grants the first attacker a second +1.
  if(typeof previousResolve==='function'&&!previousResolve.__v152AuraAttack&&!window.__v153TraitAudit?.auraWholeStackApplied){
    const resolved=function(unit){return withAuraAttackValue(unit,()=>previousResolve.apply(this,arguments));};
    resolved.__v152AuraAttack=true;window.resolveUnitAttack=resolved;try{resolveUnitAttack=resolved;}catch(_){}
  }

  // Include the aura in AI attack-value estimates as well, so the AI does not evaluate a buffed strike
  // using the unbuffed ATK value. All temporary stat edits are restored synchronously.
  const previousAttackValue=window.v19GetAttackActionValue||(typeof v19GetAttackActionValue==='function'?v19GetAttackActionValue:null);
  if(typeof previousAttackValue==='function'&&!previousAttackValue.__v152AuraScoring){
    const scored=function(sr,sc,tr,tc,player){
      const b=getBoard(),cell=b?.[Number(sr)]?.[Number(sc)],who=Number(player||window.currentPlayer||1),saved=[],aura=collectAuraState();
      for(const u of (cell?.units||[]))if(Number(u.owner)===who){const n=aura.bonus.get(u)||0;if(n>0){saved.push({u,had:Object.prototype.hasOwnProperty.call(u,'atk'),atk:u.atk});u.atk=Number(u.atk||0)+n;}}
      try{return previousAttackValue.apply(this,arguments);}finally{for(const x of saved){if(x.had)x.u.atk=x.atk;else delete x.u.atk;}}
    };
    scored.__v152AuraScoring=true;window.v19GetAttackActionValue=scored;try{v19GetAttackActionValue=scored;}catch(_){}
  }

  // The old leader UI creates a one-shot attack-consuming command button. Hide it for aura leaders.
  const previousCard=window.openMonsterCard||(typeof openMonsterCard==='function'?openMonsterCard:null);
  if(typeof previousCard==='function'&&!previousCard.__v152AuraCard){
    const card=function(unit){const result=previousCard.apply(this,arguments);if(unit&&(unit.name==='깃발엄니 오크족장'||unit.name==='재의 변경 흑기사단장')){
      document.getElementById('v123-support-action')?.remove();
      const aura=collectAuraState(),bonus=aura.bonus.get(unit)||0,atk=document.getElementById('card-atk');
      if(atk)atk.textContent=bonus?`${Number(unit.atk||0)+bonus} (오라 +${bonus})`:String(unit.atk??0);
      const hint=document.getElementById('card-action-hint');if(hint)hint.textContent=unit.name==='깃발엄니 오크족장'?'오라: 주변 3×3(9칸)의 자신을 제외한 아군 ATK +1. 겹치는 오라는 중첩되지 않습니다. 범위를 벗어나면 해제됩니다.':'오라: 상하좌우 거리 2 이내(13칸)의 자신을 제외한 아군 ATK +1. 겹치는 오라는 중첩되지 않습니다. 범위를 벗어나면 해제됩니다.';
    }return result;};
    card.__v152AuraCard=true;window.openMonsterCard=card;try{openMonsterCard=card;}catch(_){}
  }

  // Defensive log cleanup for any code path that still emits the deprecated easy-AI explanation.
  const previousLog=window.logMessage;
  if(typeof previousLog==='function'&&!previousLog.__v152NoEasyTmi){
    const clean=function(message,type,...rest){let msg=message;if(typeof msg==='string')msg=msg.replace(/\s*·\s*최선이 아닌 위치를 선택할 수 있습니다\./g,'');return previousLog.call(this,msg,type,...rest);};
    clean.__v152NoEasyTmi=true;window.logMessage=clean;try{logMessage=clean;}catch(_){}
  }
  window.__v152Audit={version:VERSION,extraDiceCandidatesDisabled:true,miniNetEarthCost:4,easyMoveTmiRemoved:true,pvaiActionDelayMs:200,orcAura:'3x3/9 cells',blackKnightAura:'Manhattan distance <= 2 / 13 cells',auraRenderInstalled:!!window.renderBoard?.__v152AuraRender,labAuraRenderInstalled:typeof window.__v152DecorateLabAuraMap==='function',attackAuraInstalled:!!window.resolveUnitAttack?.__v152AuraAttack,attackScoringAuraInstalled:!!window.v19GetAttackActionValue?.__v152AuraScoring};
  try{if(typeof window.renderBoard==='function')window.renderBoard();}catch(_){}
})();
