
(function(){
  'use strict';
  const VERSION='1.10.9';
  document.title=String(document.title||'').replace(/(?:v|ver\.\s*)1\.10\.[0-6]/gi,'ver. '+VERSION);
  const versionBadge=document.querySelector('.version');if(versionBadge)versionBadge.textContent=`ver. ${VERSION} OPERATOR (운영자 분석 빌드)`;
  const changelog=document.getElementById('changelog-box');
  if(changelog&&!changelog.innerHTML.includes('ver. 1.10.9'))changelog.insertAdjacentHTML('afterbegin',`<b>ver. 1.10.9 (2026-10-12) - 연속 길 선택·비용 단일화·고립 피해·영창 제한</b><br>- <b>[자원 굴림]</b> 주사위 애니메이션 속도는 유지하고 최종 결과 표시 시간을 1.8초로 늘렸습니다.<br>- <b>[턴 흐름]</b> 자원 굴림 → 선택형 교환 → 자원 사용 → 별도 전투 시작 흐름을 명확히 했습니다. 자원 사용 없이 전투로 넘어가려면 확인을 받으며, 자원 교환을 완료하면 자원 사용 단계로 바로 넘어갑니다.<br>- <b>[자원 명칭]</b> 실전 화면에서 일반 자원을 ‘소환력’, 본진 피격 보상 자원을 ‘보상 소환력’으로 표기합니다.<br>- <b>[좌표/UI]</b> 보드 위 열 A–H·행 1–10 좌표를 표시하고, 앵커 확인창에 E10 형식의 좌표를 사용합니다. 몬스터 카드 최소화와 닫기 버튼의 간격을 확보했습니다.<br>- <b>[이번 판 밴]</b> 새 경기 시작 시 양측 공통 출전 제외 몬스터 목록을 6초간 표시합니다. 특수능력 설명은 목록이 길어지지 않도록 제외했습니다.<br>- <b>[길 생성/파괴]</b> 한 턴에 길 생성 또는 파괴 중 하나만 선택합니다. 생성은 연속 1~4칸(개척력 1/3/5/8), 파괴는 연속 1~5칸(개척력 1/3/4/6/8)이며, 마지막 선택 칸부터 취소할 수 있습니다.<br>- <b>[전개도]</b> 간이/정식 전개도 소환 비용은 개척력 2/4개입니다. 소환 전개도의 여섯 칸은 모두 빈칸이어야 하며 아군 길 재사용은 금지합니다.<br>- <b>[고립]</b> 전투 시작 직전, 고립된 칸의 각 몬스터가 ⌊레벨/2⌋(최소 1)의 현재 HP 피해를 받습니다.<br>- <b>[영창]</b> 공격력 1인 마법사는 영창 공격을 할 수 없습니다. 공격력 2 이상에서 ⌊ATK/2⌋−DEF가 0 이하가 되면 럭키스트라이크 판정을 합니다.<br><br>`);

  // Keep a compact coordinate frame around the real in-game board; the grid and all tile sizes stay intact.
  function ensureCoordinateFrame(){
    const grid=document.getElementById('game-grid'),wrap=document.querySelector('#game-screen .board-wrapper');if(!grid||!wrap)return;
    let frame=document.getElementById('game-coordinate-frame');
    if(!frame){
      frame=document.createElement('div');frame.id='game-coordinate-frame';
      const corner=document.createElement('div');corner.id='game-coordinate-corner';corner.textContent='';
      const cols=document.createElement('div');cols.id='game-col-coordinates';
      'ABCDEFGH'.split('').forEach((letter,i)=>{const x=document.createElement('span');x.textContent=letter;x.title=`열 ${letter}`;x.setAttribute('aria-label',`열 ${letter}`);cols.appendChild(x);});
      const rows=document.createElement('div');rows.id='game-row-coordinates';
      for(let i=1;i<=10;i++){const x=document.createElement('span');x.textContent=String(i);x.title=`행 ${i}`;x.setAttribute('aria-label',`행 ${i}`);rows.appendChild(x);}
      frame.append(corner,cols,rows);wrap.insertBefore(frame,grid);frame.appendChild(grid);
    }else if(grid.parentElement!==frame){frame.appendChild(grid);}
  }
  function syncCoordinateFrame(){
    const grid=document.getElementById('game-grid'),cols=document.getElementById('game-col-coordinates'),rows=document.getElementById('game-row-coordinates');
    if(!grid||!cols||!rows)return;
    const cs=getComputedStyle(grid);
    // Mirror the live grid's responsive tracks, gaps and padding so labels stay aligned on desktop and mobile.
    cols.style.gridTemplateColumns=cs.gridTemplateColumns;cols.style.columnGap=cs.columnGap;cols.style.paddingLeft=cs.paddingLeft;cols.style.paddingRight=cs.paddingRight;
    rows.style.gridTemplateRows=cs.gridTemplateRows;rows.style.rowGap=cs.rowGap;rows.style.paddingTop=cs.paddingTop;rows.style.paddingBottom=cs.paddingBottom;
  }
  function refreshCoordinateFrame(){ensureCoordinateFrame();requestAnimationFrame(syncCoordinateFrame);}
  const oldRender=window.renderBoard;
  if(typeof oldRender==='function')window.renderBoard=function(){ensureCoordinateFrame();const result=oldRender.apply(this,arguments);refreshCoordinateFrame();return result;};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',refreshCoordinateFrame,{once:true});else refreshCoordinateFrame();
  window.addEventListener('resize',()=>requestAnimationFrame(syncCoordinateFrame),{passive:true});
  if(typeof ResizeObserver==='function'){const coordinateResizeObserver=new ResizeObserver(()=>syncCoordinateFrame());const observeCoordinateGrid=()=>{const g=document.getElementById('game-grid');if(g)coordinateResizeObserver.observe(g);};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',observeCoordinateGrid,{once:true});else observeCoordinateGrid();}

  // Convert board coordinates from two numeric values to column-letter + row-number.
  function coord(r,c){return `${String.fromCharCode(65+Number(c))}${Number(r)+1}`;}
  const oldHover=window.onCellHover;
  if(typeof oldHover==='function')window.onCellHover=function(r,c){
    const result=oldHover.apply(this,arguments),panel=document.getElementById('info-panel');
    if(panel){const label=`위치 ${coord(r,c)} (열 ${String.fromCharCode(65+c)} · 행 ${r+1})`;
      const html=panel.innerHTML;const changed=html.replace(/위치\s*:?\s*\(?\s*\d+\s*,\s*\d+\s*\)?/,label);
      if(changed!==html)panel.innerHTML=changed;
    }return result;
  };

  // A friendly, unoccupied path may be reused as a face of a summon net. This prevents players from
  // filling their own territory with paths and accidentally making all high-cost summons impossible.
  const oldCheckDetailed=window.checkNetValidityDetailed;
  if(typeof oldCheckDetailed==='function')window.checkNetValidityDetailed=function(r,c,shape,options={}){
    const base=oldCheckDetailed.apply(this,arguments);if(base?.isValid)return base;
    const purpose=options.purpose||(pendingSummonData?.isPathOnly?'pathOnly':'summon');if(purpose!=='summon')return base;
    let fits=true,anchored=false;
    for(const off of shape||[]){const rr=r+off.r,cc=c+off.c;if(rr<0||rr>=10||cc<0||cc>=8){fits=false;continue;}const t=board[rr]?.[cc];if(!t){fits=false;continue;}
      if(t.type!=='empty')fits=false;
      if(off.r===0&&off.c===0){if(!territoryContains(rr,currentPlayer))fits=false;for(const n of NEIGHBORS4){const ar=rr+n.r,ac=cc+n.c;if(ar<0||ar>=10||ac<0||ac>=8)continue;const near=board[ar]?.[ac];if(near&&(near.type==='path'||near.type==='base_p1'||near.type==='base_p2'))anchored=true;}}
    }
    return {isValid:fits&&anchored,anchorTouchesOwnField:anchored,reusesOwnPath:fits&&anchored};
  };
  const oldCheckForPlayer=window.checkNetValidityForPlayer;
  if(typeof oldCheckForPlayer==='function')window.checkNetValidityForPlayer=function(r,c,shape,player,purpose='pathOnly'){
    const valid=oldCheckForPlayer.apply(this,arguments);if(valid||purpose!=='summon')return valid;
    let fits=true,anchored=false;
    for(const off of shape||[]){const rr=r+off.r,cc=c+off.c;if(rr<0||rr>=10||cc<0||cc>=8){fits=false;continue;}const t=board[rr]?.[cc];if(!t){fits=false;continue;}
      if(t.type!=='empty')fits=false;
      if(off.r===0&&off.c===0){if(!territoryContains(rr,player))fits=false;for(const n of NEIGHBORS4){const ar=rr+n.r,ac=cc+n.c;if(ar<0||ar>=10||ac<0||ac>=8)continue;const near=board[ar]?.[ac];if(near&&(near.type==='path'||near.type==='base_p1'||near.type==='base_p2'))anchored=true;}}
    }
    return fits&&anchored;
  };

  // Make the combat start visibly separate from exchange buttons, while keeping the original handler.
  function separateCombatLaunch(){
    const panel=document.getElementById('v215-resource-panel'),button=document.getElementById('v215-start-combat');if(!panel||!button)return;
    let row=document.getElementById('v107-combat-launch-row');
    if(!row){row=document.createElement('div');row.id='v107-combat-launch-row';row.innerHTML='<span class="v107-combat-note">자원 굴림과 필요한 교환을 마친 뒤, 소환력·개척력 사용을 끝내면 전투를 시작하세요.</span>';const note=document.getElementById('v215-resource-note');panel.insertBefore(row,note||null);}
    if(button.parentElement!==row)row.appendChild(button);
  }
  function updateCombatLaunchRow(){separateCombatLaunch();}
  updateCombatLaunchRow();
  const oldUpdateHud=window.updateHUD;
  if(typeof oldUpdateHud==='function')window.updateHUD=function(){const out=oldUpdateHud.apply(this,arguments);separateCombatLaunch();return out;};

  // Successful exchange consumes the single exchange and advances to spend phase automatically.
  const oldExchange=window.v215Exchange;
  if(typeof oldExchange==='function')window.v215Exchange=function(which){
    if(!window.v215State||window.v215State.stage!=='exchange'||window.v215State.exchangeUsed)return;
    const p=currentPlayer===1?p1:p2, beforeLife=Number(p.stars||0),beforeEarth=Number(p.earth||0);
    const out=oldExchange.apply(this,arguments);
    const changed=Number(p.stars||0)!==beforeLife||Number(p.earth||0)!==beforeEarth;
    if(changed&&window.v215State.stage==='exchange')window.v215FinishExchange();
    return out;
  };

  // Explicitly ask before skipping all actual resource-spending actions for this turn.
  const oldStartCombat=window.v215StartCombat;
  if(typeof oldStartCombat==='function')window.v215StartCombat=function(){
    const st=window.v215State;if(!st||st.stage!=='spend')return;
    const didSpend=!!st.summonUsed||!!st.pathMode;
    if(!window.__v1109SkipCombatConfirm&&!didSpend&&!(isAI&&window.__qaCPU(currentPlayer))){
      const ok=confirm('이번 턴에는 몬스터 소환이나 길 생성·파괴를 하지 않았습니다. 자원을 남겨 둔 채 전투 페이즈로 넘어갈까요?');
      if(!ok)return;
    }
    return oldStartCombat.apply(this,arguments);
  };

  // A plain path tile is a useful tactical tool, but repeated empty expansion in one turn can lock out summoning.
  // Limit the player to one path-creation action per turn; summons may still create their own net.
  const oldStartSingle=window.actionStartSinglePath;
  if(typeof oldStartSingle==='function')window.actionStartSinglePath=function(){
    if(window.v215State?.stage==='spend'&&window.v215State.pathMode==='create'){alert('이번 턴에는 이미 길 생성 행동을 했습니다. 이제 몬스터를 소환하거나 전투 페이즈로 넘어가세요.');return;}
    return oldStartSingle.apply(this,arguments);
  };
  const oldNetSelector=window.actionOpenNetSelector;
  if(typeof oldNetSelector==='function')window.actionOpenNetSelector=function(isForPathOnly=false){
    if(isForPathOnly&&window.v215State?.stage==='spend'&&window.v215State.pathMode==='create'){alert('이번 턴의 길 생성은 이미 사용했습니다.');return;}
    return oldNetSelector.apply(this,arguments);
  };
  const oldUpdateActions=window.updateActionButtons;
  if(typeof oldUpdateActions==='function')window.updateActionButtons=function(){
    const result=oldUpdateActions.apply(this,arguments);const st=window.v215State;const blocked=!!st&&st.stage==='spend'&&st.pathMode==='create';
    for(const id of ['btn-single-path','btn-net-path']){const b=document.getElementById(id);if(b&&blocked){b.disabled=true;b.title='길 생성은 턴당 1회입니다. 몬스터 소환은 계속할 수 있습니다.';}}
    return result;
  };

  // Prefer recruiting a fighting unit over another empty tile; ensure only one plain path action per turn.
  const oldCandidates=window.v19GetActionCandidates;
  if(typeof oldCandidates==='function')window.v19GetActionCandidates=function(player,maps){
    let arr=oldCandidates.apply(this,arguments)||[];const st=window.v215State;
    if(isAI&&Number(player)===2&&st?.stage==='spend'){
      if(st.pathMode==='create'||st.pathMode==='destroy')arr=arr.filter(c=>!['path','path2','expand','destroy'].includes(c.type));
      else if(st.pathMode==='create')arr=arr.filter(c=>!['path','path2','expand'].includes(c.type));
      const pref=aiDifficulty==='easy'?44:aiDifficulty==='hard'?20:18;
      for(const c of arr){
        if(c.type==='summon'){
          const lv=Number(c.monster?.level||1);
          // Both inexpensive swarms and high-level units get meaningful weight; high levels get a small extra nudge.
          c.score=Number(c.score||0)+pref+(lv>=8?5:lv>=6?4:lv>=4?2:1)+(Number(c.count||1)>1?1.5:0);
        }else if(c.type==='path'||c.type==='path2'||c.type==='expand'){
          c.score=Number(c.score||0)-(aiDifficulty==='easy'?32:26);
        }else if(c.type==='destroy'){
          c.score=Number(c.score||0)-5;
        }
      }
      arr.sort((a,b)=>Number(b.score||0)-Number(a.score||0));
    }
    return arr;
  };

  // Match-start banned roster popup; names only to keep it readable without flooding the screen with special rules.
  let banToastTimer=null;
  function showBannedRoster(){
    const summary=window.__v214BanSummary;if(!summary||!document.getElementById('game-screen')?.classList.contains('active'))return;
    let root=document.getElementById('v1107-ban-toast');
    if(!root){root=document.createElement('div');root.id='v1107-ban-toast';document.body.appendChild(root);}
    const levels=[1,2,3,4,5,6,7,8,9];
    const banned=levels.map(l=>({level:l,names:Array.isArray(summary[l]?.banned)?summary[l].banned:[]})).filter(x=>x.names.length);
    root.innerHTML='';const card=document.createElement('div');card.className='v1107-ban-card';
    const close=document.createElement('button');close.type='button';close.textContent='×';close.title='밴 목록 닫기';close.setAttribute('aria-label','밴 목록 닫기');close.style.cssText='float:right;width:30px;height:30px;padding:0;font-size:22px;line-height:1;font-weight:900;border-radius:7px;cursor:pointer';close.onclick=()=>{root.style.display='none';if(banToastTimer)clearTimeout(banToastTimer);};card.appendChild(close);
    const heading=document.createElement('h3');heading.textContent='⛔ 이번 판 소환 금지 몬스터';card.appendChild(heading);
    const sub=document.createElement('div');sub.textContent='P1·P2 공통 적용 · 아래 몬스터는 이번 경기에서 양측 모두 소환할 수 없습니다.';card.appendChild(sub);
    if(!banned.length){const none=document.createElement('div');none.className='v1107-ban-level';none.textContent='이번 판 제외된 몬스터가 없습니다.';card.appendChild(none);}
    banned.forEach(x=>{const line=document.createElement('div');line.className='v1107-ban-level';const label=document.createElement('b');label.textContent=`Lv.${x.level}`;const names=document.createElement('span');names.textContent=x.names.join(' · ');line.append(label,names);card.appendChild(line);});
    const foot=document.createElement('div');foot.style.cssText='margin-top:7px;color:#94a3b8;font-size:10px';foot.textContent='특수능력은 생략했습니다. 필요하면 도감에서 몬스터 설명을 확인하세요. X 또는 바깥을 눌러 닫으세요.';card.appendChild(foot);
    root.appendChild(card);root.style.display='block';if(banToastTimer)clearTimeout(banToastTimer);banToastTimer=null; // v1.10.12: 닫기 버튼 또는 바깥 클릭으로만 닫습니다.
  }
  const oldStartGame=window.startGame;
  if(typeof oldStartGame==='function')window.startGame=function(){const out=oldStartGame.apply(this,arguments);setTimeout(showBannedRoster,160);return out;};

  // Consistent terminology in the actual match and its action dialogs, without changing tutorial text.
  const roots=()=>['game-screen','dice-modal','summon-modal','net-modal','monster-card-modal','roster-modal','rulebook-modal','ai-select-modal'].map(id=>document.getElementById(id)).filter(Boolean);
  function normalizeTextNode(node){
    let v=node.nodeValue;if(!v)return;
    const original=v;
    v=v.replace(/보상 별/g,'보상 소환력').replace(/일반 별/g,'소환력').replace(/보유 별/g,'보유 소환력').replace(/주사위 별/g,'소환력').replace(/별 부족/g,'소환력 부족').replace(/소환할 별/g,'소환에 필요한 소환력').replace(/별 획득/g,'소환력 획득').replace(/별이 기본 최대치/g,'소환력이 기본 최대치').replace(/별이 이미 가득/g,'소환력이 이미 가득').replace(/생명의 주사위/g,'소환력 주사위').replace(/생명 자원 부족/g,'소환력 부족').replace(/생명 자원/g,'소환력').replace(/보유 생명/g,'보유 소환력').replace(/생명(?=\s*\+\s*\d)/g,'소환력').replace(/생명(?=:\s*(?:❤️)?)/g,'소환력').replace(/생명(?=\s+\d+\s*,\s*개척력)/g,'소환력').replace(/별도 본진 보상/g,'본진 피격 보상 소환력').replace(/⭐/g,'✨');
    if(v!==original)node.nodeValue=v;
  }
  function normalizeRoot(root){
    if(!root)return;const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while((n=walker.nextNode()))normalizeTextNode(n);
    for(const el of root.querySelectorAll('[title],[aria-label]'))for(const a of ['title','aria-label'])if(el.hasAttribute(a)){let val=el.getAttribute(a);val=val.replace(/보상 별/g,'보상 소환력').replace(/일반 별/g,'소환력').replace(/소환할 별/g,'소환에 필요한 소환력').replace(/별이 기본 최대치/g,'소환력이 기본 최대치').replace(/⭐/g,'✨');el.setAttribute(a,val);}
  }
  let normalizeScheduled=false;
  function normalizeVisibleUI(){if(normalizeScheduled)return;normalizeScheduled=true;requestAnimationFrame(()=>{normalizeScheduled=false;roots().forEach(normalizeRoot);});}
  normalizeVisibleUI();
  const observer=new MutationObserver(normalizeVisibleUI);roots().forEach(root=>observer.observe(root,{childList:true,subtree:true,characterData:true}));
  const oldRulebook=window.openRulebook;if(typeof oldRulebook==='function')window.openRulebook=function(){const out=oldRulebook.apply(this,arguments);setTimeout(normalizeVisibleUI,0);return out;};
  const oldSummonPreview=window.updateSummonCostPreview;if(typeof oldSummonPreview==='function')window.updateSummonCostPreview=function(){const out=oldSummonPreview.apply(this,arguments);setTimeout(normalizeVisibleUI,0);return out;};

  // Coordinate confirmation prompts are patched directly in the click handler above.
})();
