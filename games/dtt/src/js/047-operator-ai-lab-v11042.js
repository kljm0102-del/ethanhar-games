
(function(){
'use strict';
if(window.__operatorAILabInstalled)return;window.__operatorAILabInstalled=true;
const VERSION='1.10.43';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const oldLog=window.logMessage||(typeof logMessage==='function'?logMessage:null);
const state={active:false,paused:false,running:false,token:0,config:null,turn:0,actions:0,attacks:0,moves:0,summons:0,pathBuilds:0,destroyActions:0,baseHitsP1:0,baseHitsP2:0,damageP1:0,damageP2:0,killsP1:0,killsP2:0,errors:0,logs:[],winner:null,startedAt:0};
window.__operatorAILab=state;

const css=document.createElement('style');css.id='operator-ai-lab-style';css.textContent=`
#operator-ai-lab-screen{width:100%;text-align:left;box-sizing:border-box}
#operator-ai-lab-screen h2{margin:0 0 8px;color:#c4b5fd;font-size:23px}
#operator-ai-lab-screen .lab-subtitle{color:#94a3b8;font-size:13px;line-height:1.55;margin-bottom:14px}
#operator-ai-lab-screen .lab-nav{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}
#operator-ai-lab-screen .lab-nav button{flex:1;min-width:170px;margin:0;background:#334155}
#operator-ai-lab-screen .lab-nav button.active{background:#6d28d9;outline:2px solid #a78bfa}
#operator-ai-lab-screen .lab-panel{background:#0b1220;border:1px solid #334155;border-radius:11px;padding:13px;margin:10px 0}
#operator-ai-lab-screen .lab-config{display:grid;grid-template-columns:repeat(4,minmax(125px,1fr));gap:10px}
#operator-ai-lab-screen label{display:block;color:#cbd5e1;font-size:12px;line-height:1.4;text-align:left}
#operator-ai-lab-screen select,#operator-ai-lab-screen input{display:block;margin:5px 0 0;width:100%;box-sizing:border-box;padding:9px;border-radius:7px;background:#111827;color:#f8fafc;border:1px solid #475569}
#operator-ai-lab-screen .lab-player-fields{display:grid;grid-template-columns:1fr 1fr;gap:10px}
#operator-ai-lab-screen .lab-player{border:1px solid #334155;border-radius:9px;padding:10px;background:#111827}
#operator-ai-lab-screen .lab-player h3{margin:0 0 8px;font-size:14px}
#operator-ai-lab-screen .lab-actions{display:flex;gap:7px;flex-wrap:wrap;margin-top:10px}
#operator-ai-lab-screen .lab-actions button{margin:0}
#operator-ai-lab-screen .lab-muted{font-size:12px;line-height:1.55;color:#94a3b8}
#operator-ai-lab-screen .lab-kpis{display:grid;grid-template-columns:repeat(4,minmax(90px,1fr));gap:7px}
#operator-ai-lab-screen .lab-kpi{background:#111827;border:1px solid #334155;border-radius:8px;padding:9px}
#operator-ai-lab-screen .lab-kpi small{display:block;color:#94a3b8;font-size:10px}
#operator-ai-lab-screen .lab-kpi b{display:block;font-size:18px;color:#f8fafc;margin-top:3px}
#operator-ai-lab-screen .lab-board-wrap{overflow:auto;background:#0f172a;border:1px solid #334155;border-radius:9px;padding:6px}
#operator-ai-lab-screen #lab-ai-board{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:3px;min-width:390px;max-width:620px;margin:0 auto}
#operator-ai-lab-screen .lab-cell{aspect-ratio:1/1;min-height:38px;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:5px;overflow:hidden;background:#334155;color:#e2e8f0;font-size:12px;border:1px solid #475569;box-sizing:border-box}
#operator-ai-lab-screen .lab-cell.dark{background:#1e293b}
#operator-ai-lab-screen .lab-cell.void{background:#020617;opacity:.35;border-color:#0f172a}
#operator-ai-lab-screen .lab-cell.base-p1{background:#1e3a8a;border:2px dashed #60a5fa}
#operator-ai-lab-screen .lab-cell.base-p2{background:#7f1d1d;border:2px dashed #f87171}
#operator-ai-lab-screen .lab-cell.path{background:#475569}
#operator-ai-lab-screen .lab-cell .lab-coord{position:absolute;left:2px;top:1px;color:#cbd5e1;font-size:8px;font-weight:400;opacity:.85}
#operator-ai-lab-screen .lab-cell .lab-unit{font-size:clamp(11px,2.3vw,17px);line-height:1.05;font-weight:800}
#operator-ai-lab-screen .lab-cell .lab-hp{font-size:9px;line-height:1.1;color:#fde68a}
#operator-ai-lab-screen .lab-lower{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:start}
#operator-ai-lab-screen .lab-log{height:240px;overflow:auto;background:#020617;border:1px solid #334155;border-radius:8px;padding:9px;font-size:12px;line-height:1.5;white-space:normal}
#operator-ai-lab-screen .lab-log .p1{color:#93c5fd}
#operator-ai-lab-screen .lab-log .p2{color:#fca5a5}
#operator-ai-lab-screen .lab-log .err{color:#fbbf24}
#operator-ai-lab-screen .lab-result{padding:10px;border:1px solid #475569;border-radius:8px;background:#111827;margin:8px 0;line-height:1.55}
`;document.head.appendChild(css);

const screen=document.createElement('section');screen.id='operator-ai-lab-screen';screen.className='screen';screen.innerHTML=`
  <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap">
    <div><h2>🧪 운영자 전용 AI 실험실</h2><div class="lab-subtitle">AI 대전을 화면으로 관찰하는 기능입니다. 현재는 이전 AI 판단 경로를 사용하며, 최신 AI 연결은 보류되어 있습니다.</div></div>
    <button style="background:#475569;margin:0" onclick="operatorAiLabBack()">메인 메뉴</button>
  </div>
  <div class="lab-nav"><button id="lab-tab-watch" class="active" onclick="operatorAiLabSetTab('watch')">👁️ AI vs AI 관전</button></div>
  <div id="lab-watch-pane">
    <div class="lab-panel">
      <div class="lab-player-fields">
        <div class="lab-player"><h3 style="color:#93c5fd">🔵 P1 AI</h3><div class="lab-config" style="grid-template-columns:1fr 1fr"><label>난이도<select id="lab-p1-difficulty"><option value="easy">초급</option><option value="normal" selected>중급</option><option value="hard">상급</option></select></label><label>주사위 보정<select id="lab-p1-bias"><option value="off">사용 안 함</option><option value="small">소폭</option><option value="large">대폭</option></select></label><label>시작 소환력<input id="lab-p1-stars" type="number" min="0" max="8" value="0"></label><label>시작 개척력<input id="lab-p1-earth" type="number" min="0" max="8" value="0"></label></div></div>
        <div class="lab-player"><h3 style="color:#fca5a5">🔴 P2 AI</h3><div class="lab-config" style="grid-template-columns:1fr 1fr"><label>난이도<select id="lab-p2-difficulty"><option value="easy">초급</option><option value="normal" selected>중급</option><option value="hard">상급</option></select></label><label>주사위 보정<select id="lab-p2-bias"><option value="off">사용 안 함</option><option value="small">소폭</option><option value="large">대폭</option></select></label><label>시작 소환력<input id="lab-p2-stars" type="number" min="0" max="8" value="0"></label><label>시작 개척력<input id="lab-p2-earth" type="number" min="0" max="8" value="0"></label></div></div>
      </div>
      <div class="lab-config" style="margin-top:10px;grid-template-columns:repeat(3,minmax(0,1fr))"><label>행동 간 딜레이<select id="lab-delay"><option value="250">0.25초</option><option value="500" selected>0.5초</option><option value="800">0.8초</option><option value="1200">1.2초</option></select></label><label>최대 개별 턴 수<select id="lab-max-turns"><option value="80">80턴</option><option value="160" selected>160턴</option><option value="300">300턴</option><option value="600">600턴</option></select></label><label>AI 성향 결정값 (같은 값이면 양측 성향 고정)<input id="lab-seed" type="number" value="104210" min="1" step="1"></label></div>
      <div class="lab-actions"><button id="lab-start" class="accent" onclick="operatorAiLabStartWatch()">▶ AI 대국 시작</button><button id="lab-pause" style="background:#a16207" onclick="operatorAiLabPauseToggle()" disabled>Ⅱ 일시 정지</button><button id="lab-stop" class="secondary" onclick="operatorAiLabStopWatch()" disabled>■ 중지</button><button style="background:#475569" onclick="operatorAiLabClearLog()">로그 지우기</button></div>
      <div class="lab-seed-auto-row" style="margin-top:7px;color:#cbd5e1;font-size:12px"><label style="display:inline-flex;gap:7px;align-items:center;cursor:pointer"><input id="lab-auto-seed" type="checkbox" checked style="width:auto;margin:0"> AI 대국 시작 때 새 성향값 자동 입력 (끄면 같은 성향 조합 유지)</label></div>
  <div id="lab-status" class="lab-muted" style="margin-top:9px">설정을 선택한 뒤 AI 대국을 시작하세요. 관전 모드는 각 행동 후 기본 0.5초 멈춰 행동과 로그를 확인할 수 있습니다.</div>
    </div>
    <div class="lab-panel"><div class="lab-kpis" id="lab-kpis"></div></div>
    <div class="lab-lower">
      <div class="lab-panel"><h3 style="margin:0 0 8px;color:#67e8f9;font-size:15px">전장 관전</h3><div class="lab-board-wrap"><div id="lab-ai-board"></div></div><div class="lab-muted" style="margin-top:7px">파란색은 P1 본진, 빨간색은 P2 본진입니다. 각 칸은 실제 게임 보드의 타일과 현재 유닛을 표시합니다.</div></div>
      <div class="lab-panel"><h3 style="margin:0 0 8px;color:#67e8f9;font-size:15px">AI 행동 로그</h3><div id="lab-log" class="lab-log"></div></div>
    </div>
    <div id="lab-result"></div>
  </div>
`;
const container=document.querySelector('.main-layout .container');
const gameScreen=$('game-screen');
if(container)container.insertBefore(screen,gameScreen||null);

// Move the existing quick statistical model into its own permanent sub-tab instead of a popup.
// Explain the distinct modes in the version history.
const changelog=$('changelog-box');if(changelog&&!changelog.innerHTML.includes('ver. 1.10.42'))changelog.insertAdjacentHTML('afterbegin','<b>ver. 1.10.43 (2026-10-14) - AI 실험실 초기화·탭 전환 보완</b><br>- AI vs AI 관전 탭에서 플레이어별 난이도·주사위 보정, 행동 딜레이, 보드·로그를 제공합니다.<br>- 대량 시뮬레이션 탭의 표시 상태를 수정하고, 실제 AI 관전 모드 시작 전에도 화면이 오류 없이 열리도록 보완했습니다.<br>- 잘못된 소환 후보가 실행 시점에 무효가 되면 소환력을 먼저 잃지 않도록 차감 순서를 수정했습니다. 대량 통계 모델은 실제 UI 엔진과 완전 동일하지 않음을 명시합니다.<br><br>');
const version=document.querySelector('.version');if(version)version.textContent='ver. '+VERSION+' OPERATOR · AI 실험실';document.title=document.title.replace(/v?1\.10\.\d+/g,'v'+VERSION);

window.openOperatorAILab=function(tab='watch'){window.switchScreen?window.switchScreen('operator-ai-lab-screen'):document.querySelectorAll('.screen').forEach(el=>el.classList.toggle('active',el.id==='operator-ai-lab-screen'));operatorAiLabSetTab(tab);labRenderBoard();labRenderKpis();};
window.operatorAiLabSetTab=function(){const pane=$('lab-watch-pane');if(pane)pane.style.display='block';$('lab-tab-watch')?.classList.add('active');};
window.operatorAiLabBack=function(){operatorAiLabStopWatch();window.switchScreen('main-menu');};
window.operatorAiLabClearLog=function(){state.logs=[];$('lab-log').innerHTML='';};

function setLogInterceptor(){
 if(!oldLog||window.__operatorAILabLogWrapped)return;
 const wrap=function(msg,type,...rest){
   if(state.active){labAppendLog(String(msg??''),type);return;}
   return oldLog.call(this,msg,type,...rest);
 };
 wrap.__operatorAILabLogWrapped=true;window.logMessage=wrap;try{logMessage=wrap;}catch(_){}window.__operatorAILabLogWrapped=true;
}
setLogInterceptor();
function labAppendLog(msg,type){
 const who=typeof type==='number'?type:(msg.match(/\bP([12])\b/)||[])[1]||'';
 const cls=/오류|예외|안전 복구|실패|검증/.test(msg)?'err':(String(who)==='1'?'p1':String(who)==='2'?'p2':'');
 const line=`<div class="${cls}"><span style="color:#64748b">${new Date().toLocaleTimeString('ko-KR',{hour12:false})}</span> ${esc(msg)}</div>`;
 state.logs.push(line);if(state.logs.length>1000)state.logs.splice(0,state.logs.length-1000);
 const node=$('lab-log');if(node){node.insertAdjacentHTML('beforeend',line);while(node.children.length>400)node.removeChild(node.firstChild);node.scrollTop=node.scrollHeight;}
}
const realLog=window.logMessage;
function labLog(msg,type){if(state.active)labAppendLog(msg,type);else if(realLog)realLog(msg,type);}
function currentP(player){return Number(player)===1?p1:p2;}
function unitCount(player){let n=0;for(const row of board||[])for(const cell of row||[])for(const u of cell.units||[])if(Number(u.owner)===Number(player))n++;return n;}
function labResourceDie(player){const opt=state.config.players[player],diff=opt.difficulty,bias=opt.bias;try{aiDifficulty=diff;}catch(_){}if(typeof window.v131RollResourceDie==='function')return window.v131RollResourceDie(diff,bias,true);if(bias==='off'||diff==='easy')return 1+Math.floor(Math.random()*3);const scale=bias==='large'?2:1;const probs=[1/3-(1/30)*scale,1/3-(1/60)*scale,1/3+(1/20)*scale];const r=Math.random();return r<probs[0]?1:r<probs[0]+probs[1]?2:3;}
function labWait(ms,token){return new Promise(resolve=>{setTimeout(async()=>{while(state.paused&&state.active&&token===state.token)await new Promise(r=>setTimeout(r,100));resolve(state.active&&token===state.token);},Math.max(0,ms));});}
function labRenderBoard(){
 const root=$('lab-ai-board');if(!root)return;
 if(typeof board==='undefined'||!Array.isArray(board)||board.length<10||!Array.isArray(board[0])||board[0].length<8){
   root.innerHTML='<div style="grid-column:1/-1;padding:22px;text-align:center;color:#cbd5e1">AI 대국 시작 전입니다. 설정을 선택하고 ‘AI 대국 시작’을 누르면 전장이 표시됩니다.</div>';return;
 }
 let html='';for(let r=0;r<10;r++)for(let c=0;c<8;c++){
  const cell=board[r][c]||{},type=cell.type||'empty';let cl=(r+c)%2===0?'':'dark';if(type==='void')cl+=' void';if(type==='path')cl+=' path';if(type==='base_p1')cl+=' base-p1';if(type==='base_p2')cl+=' base-p2';
  const units=(cell.units||[]).filter(u=>Number(u.hp)>0);const owners=new Set(units.map(u=>Number(u.owner)));let uhtml='';
  if(units.length){const first=units[0],icon=first.icon||'●';uhtml=`<span class="lab-unit" style="color:${owners.has(1)?'#bfdbfe':'#fecaca'}">${esc(icon)}${units.length>1?`×${units.length}`:''}</span><span class="lab-hp">${units.reduce((s,u)=>s+Math.max(0,Number(u.hp)||0),0)} HP</span>`;if(owners.size>1)cl+='';}
  else if(type==='base_p1'||type==='base_p2')uhtml=`<span class="lab-unit">🏰</span><span class="lab-hp">${type==='base_p1'?Math.max(0,p1.hp):Math.max(0,p2.hp)}/3</span>`;
  else if(type==='path')uhtml='<span style="font-size:11px;color:#e2e8f0">━</span>';
  html+=`<div class="lab-cell ${cl}" title="${String.fromCharCode(65+c)}${r+1} · ${esc(type)}${units.length?' · '+esc(units.map(u=>u.name+' HP '+u.hp).join(', ')):''}"><span class="lab-coord">${String.fromCharCode(65+c)}${r+1}</span>${uhtml}</div>`;
 }
 root.innerHTML=html;labRenderKpis();try{window.__v152DecorateLabAuraMap?.()}catch(e){window.__v152AuraLastError=String(e?.message||e);}
}
function labRenderKpis(){const root=$('lab-kpis');if(!root)return;const vals=[['턴',state.turn],['행동',state.actions],['공격',state.attacks],['이동',state.moves],['소환',state.summons],['P1 본진 피해',state.baseHitsP1],['P2 본진 피해',state.baseHitsP2],['검출 오류',state.errors]];root.innerHTML=vals.map(([l,v])=>`<div class="lab-kpi"><small>${l}</small><b>${v}</b></div>`).join('');}
function labSetStatus(msg){const e=$('lab-status');if(e)e.textContent=msg;}
function labSnapshot(){const units=new Map();for(const row of board||[])for(const cell of row||[])for(const u of cell.units||[])units.set(u,{hp:Number(u.hp)||0,owner:Number(u.owner),name:u.name});return {p1:Number(p1.hp),p2:Number(p2.hp),units};}
function labRecordDiff(before){const after=labSnapshot();for(const [u,old] of before.units){const now=after.units.get(u);if(!now){if(old.owner===1)state.killsP2++;else state.killsP1++;if(old.owner===1)state.damageP1+=old.hp;else state.damageP2+=old.hp;}else if(now.hp<old.hp){const d=old.hp-now.hp;if(old.owner===1)state.damageP1+=d;else state.damageP2+=d;}}
 if(after.p1<before.p1){state.baseHitsP2+=before.p1-after.p1;}if(after.p2<before.p2){state.baseHitsP1+=before.p2-after.p2;}return after;}
function labResetStats(){Object.assign(state,{turn:0,actions:0,attacks:0,moves:0,summons:0,pathBuilds:0,destroyActions:0,baseHitsP1:0,baseHitsP2:0,damageP1:0,damageP2:0,killsP1:0,killsP2:0,errors:0,winner:null,logs:[]});$('lab-log').innerHTML='';$('lab-result').innerHTML='';}
function labReadConfig(){const player=(n)=>({difficulty:$('lab-p'+n+'-difficulty').value,bias:$('lab-p'+n+'-bias').value,stars:Math.max(0,Math.min(8,Number($('lab-p'+n+'-stars').value)||0)),earth:Math.max(0,Math.min(8,Number($('lab-p'+n+'-earth').value)||0))});return {players:{1:player(1),2:player(2)},delay:Math.max(0,Number($('lab-delay').value)||500),maxTurns:Math.max(2,Number($('lab-max-turns').value)||160),seed:Number($('lab-seed').value)||104210};}
function labSeedRandom(seed){let x=(Number(seed)>>>0)||0x9e3779b9;return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296;};}
function labRandomInt(max){return Math.floor(Math.random()*max);}
function labWeightedCandidateChoice(candidates,player){const opt=state.config.players[player],diff=opt.difficulty;const arr=candidates.filter(c=>c&&Number.isFinite(Number(c.score))).sort((a,b)=>Number(b.score||0)-Number(a.score||0));if(arr.length<=1)return arr[0]||null;let picked=arr[0];if(diff==='easy'&&Math.random()<.55){const pool=arr.slice(0,Math.min(5,arr.length));picked=pool[labRandomInt(pool.length)];}else if(diff==='normal'&&Math.random()<.15){const pool=arr.slice(0,Math.min(3,arr.length));picked=pool[labRandomInt(pool.length)];}return picked;}
function labGetCandidates(player){
 const p=currentP(player),out=[];try{
   if(typeof window.buildSummonCandidates==='function')out.push(...(window.buildSummonCandidates(player)||[]));
   if(typeof window.pathCandidates==='function')out.push(...(window.pathCandidates(player)||[]));
   if(typeof window.destroyCandidates==='function')out.push(...(window.destroyCandidates(player)||[]));
 }catch(e){state.errors++;labLog(`[AI 실험실 오류] P${player} 후보 생성 실패: ${String(e?.message||e)}`,player);}
 const available=typeof window.getAvailableStars==='function'?window.getAvailableStars(p):Number(p.stars||0)+Number(p.baseRewardStars||0);
 // Both resources were rolled at turn start. No additional dice action is legal during resource spending.
 return out.filter(c=>{
   if(c.type==='summon'){const ec=c.method==='mininet'?4:c.method==='net'?5:0;return available>=Number(c.cost||0)&&Number(p.earth||0)>=ec;}
   if(c.type==='path2'){const cost=({1:1,2:3,3:5,4:8})[(c.cells||[]).length]||Infinity;return Number(p.earth||0)>=cost;}
   if(c.type==='destroy'){const cost=({1:1,2:3,3:4,4:6,5:8})[(c.cells||[]).length]||Infinity;return Number(p.earth||0)>=cost;}
   return true;
 });
}
function labApplyAction(cand,player){
 const p=currentP(player),who=Number(player);let summary='';
 if(cand.type==='specialSummon'){
   const applied=window.__v171ApplySpecialSummon?.(cand,who,true);
   if(!applied?.ok)throw new Error(applied?.summary||'특수 9레벨 소환을 실행할 수 없습니다.');
   summary=applied.summary;state.summons++;
 }else if(cand.type==='summon'){
   const method=cand.method,earthCost=method==='mininet'?4:method==='net'?5:0,place=cand.placement,units=(cand.units||[]).map(u=>({...u,owner:who,isSummonTurn:true,remainingMove:u.move,remainingAttacks:u.attacks??1,hasMovedThisTurn:false,hasAttackedThisTurn:false,actionUsedThisTurn:false,baseAttackUsedThisTurn:false}));
   if(!place||!units.length)throw new Error('소환력 또는 배치 정보가 유효하지 않습니다.');
   // AI observer must use the same final summon caps as a real match; candidate heuristics alone are not authoritative.
   const activeSame=(()=>{let n=0;for(const row of board||[])for(const cell of row||[])for(const u of cell.units||[])if(Number(u.owner)===who&&String(u.name)===String(cand.monster?.name))n++;return n;})();
   const activeAnySame=(()=>{let n=0;for(const row of board||[])for(const cell of row||[])for(const u of cell.units||[])if(String(u.name)===String(cand.monster?.name))n++;return n;})();
   const summonCap=Number(cand.monster?.name==='녹슨창 해골병'?6:Number(cand.monster?.level)===1?5:Number(cand.monster?.level)===2?4:Number(cand.monster?.level)===3?3:Number(cand.monster?.level)===4?3:1);
   if(Number(cand.monster?.level)<=3&&activeSame+units.length>summonCap)throw new Error(`소환 한도 초과: ${cand.monster.name}은(는) P${who} 필드에 최대 ${summonCap}개체까지 유지할 수 있습니다.`);
   if(Number(cand.monster?.level)===4){const used=Number(window.getSummonedCount?.(cand.monster.name,who)||0);if(used>0&&activeAnySame===0)throw new Error(`재소환 불가: Lv.4 ${cand.monster.name}의 기존 개체가 모두 쓰러져 이번 경기에는 다시 소환할 수 없습니다.`);if(used+units.length>3)throw new Error(`소환 한도 초과: Lv.4 ${cand.monster.name}은(는) 양측 합산 경기 누적 최대 3개체입니다.`);}
   if(Number(cand.monster?.level)>=5){const lv=Number(cand.monster.level);const used=lv===5?Number(window.getSummonedCount?.(cand.monster.name,who)||0):(typeof window.__v157SummonLimitAudit?.globalUsed==='function'?Number(window.__v157SummonLimitAudit.globalUsed(cand.monster.name)||0):Math.max(Number(window.getSummonedCount?.(cand.monster.name,1)||0),Number(window.getSummonedCount?.(cand.monster.name,2)||0)));if(used+units.length>1)throw new Error(lv===5?`플레이어별 소환 한도 초과: ${cand.monster.name}은(는) 각 플레이어당 경기당 1개체입니다.`:`공용 소환 한도 초과: ${cand.monster.name}은(는) 양측 합산 경기당 1개체입니다.`);}
   if(method==='instant'){const cell=board[place.r]?.[place.c];const cellCount=(cell?.units||[]).filter(u=>Number(u.owner)===who&&String(u.name)===String(cand.monster?.name)).length;const cellCap=Number(cand.monster?.name==='녹슨창 해골병'?6:Number(cand.monster?.level)===1?5:Number(cand.monster?.level)===2?4:3);if(cellCount+units.length>cellCap)throw new Error(`스웜 한도 초과: 한 칸에 ${cellCap}개체까지만 배치할 수 있습니다.`);}
   if(Number(p.stars||0)+Number(p.baseRewardStars||0)<Number(cand.cost||0))throw new Error('소환력이 부족합니다.');
   if(Number(p.earth||0)<earthCost)throw new Error(`개척력 부족 (${p.earth||0}/${earthCost})`);
   if(method==='instant'){
     const cell=board[place.r]?.[place.c];if(!cell||cell.type!=='path'||!territoryContains(place.r,who)||!canStackUnitsIntoCell(cell,units,who))throw new Error('즉시 소환 위치가 더 이상 유효하지 않습니다.');
   } else {
     const shape=place.shape||[];if(!shape.length||!checkNetValidityForPlayer(place.r,place.c,shape,who,'summon'))throw new Error('전개도 위치가 더 이상 유효하지 않습니다.');
   }
   if(!spendStars(p,Number(cand.cost||0)))throw new Error('소환력 차감에 실패했습니다.');
   if(method==='instant')board[place.r][place.c].units.push(...units);else {const coords=place.shape.map(o=>({r:place.r+o.r,c:place.c+o.c}));p.earth=Math.max(0,Number(p.earth||0)-earthCost);markNewPathCells(coords,who);board[place.r][place.c].units.push(...units);}
   if(method==='instant'&&earthCost)p.earth=Math.max(0,Number(p.earth||0)-earthCost);
   markMonsterSummoned(units);window.v215State.summonUsed=true;window.v215State.pendingSummonEarth=0;p.lastActionWasDice=false;p.lastDiceGain=0;p.lastInstantLevel4=Number(cand.monster?.level)===4&&method==='instant';
   state.summons+=units.length;summary=`[P${who} AI 소환] ${cand.description||cand.monster?.name||'몬스터'} · ${method==='instant'?'기존 길':method==='mininet'?'간이전개도(개척력 4)':'정식 전개도(개척력 5)'} · 소환력 ${cand.cost} · ${units.length}개체`;
 }else if(cand.type==='path2'||cand.type==='path'){
   const cells=(cand.cells||[{r:cand.r,c:cand.c}]).map(x=>({r:Number(x.r),c:Number(x.c)})),cost=({1:1,2:3,3:5,4:8})[cells.length]||1;
   if(!cells.length||cells.some(x=>!board[x.r]?.[x.c]||board[x.r][x.c].type!=='empty')||Number(p.earth||0)<cost)throw new Error('길 확장 후보가 실행 시점에 유효하지 않습니다.');
   if(cells.length>1){const connected=typeof window.getOwnConnected==='function'?window.getOwnConnected(who):(window.__operatorAiLabCandidateAPI?.getOwnConnected?.(who)||new Set());const near=NEIGHBORS4.some(d=>connected.has(`${cells[0].r+d.r},${cells[0].c+d.c}`));if(!near)throw new Error('길이 아군 연결망에 닿지 않습니다.');for(let i=1;i<cells.length;i++)if(Math.abs(cells[i].r-cells[i-1].r)+Math.abs(cells[i].c-cells[i-1].c)!==1)throw new Error('연속 길 배치가 서로 인접하지 않습니다.');}
   p.earth-=cost;markNewPathCells(cells,who);window.v215State.pathMode='create';window.v215State.createdThisTurn+=cells.length;p.lastActionWasDice=false;p.lastDiceGain=0;state.pathBuilds+=cells.length;summary=`[P${who} AI 길 확장] ${cells.length}칸 · 개척력 ${cost} 소모`;
 }else if(cand.type==='destroy'){
   const cells=(cand.cells||[]).map(x=>({r:Number(x.r),c:Number(x.c)})),cost=({1:1,2:3,3:4,4:6,5:8})[cells.length]||1;
   if(!cells.length||Number(p.earth||0)<cost)throw new Error('길 파괴 개척력이 부족합니다.');
   for(const pos of cells){const cell=board[pos.r]?.[pos.c];if(!cell||cell.type!=='path'||cell.units?.length||cell.fortified||cell.unbreakable)throw new Error('파괴 대상 길이 유효하지 않습니다.');}
   for(const pos of cells){const cell=board[pos.r][pos.c];cell.type='empty';cell.createdBy=null;cell.lastCreated=false;}
   lastCreatedCells=lastCreatedCells.filter(a=>!cells.some(b=>a.r===b.r&&a.c===b.c));p.earth-=cost;p.destroyCooldown=3;window.v215State.pathMode='destroy';p.lastActionWasDice=false;p.lastDiceGain=0;state.destroyActions++;summary=`[P${who} AI 길 파괴] ${cells.length}칸 · 개척력 ${cost} 소모`;
 }else if(cand.type==='dice'){
   const roll=1+Math.floor(Math.random()*6),raw=calculateDiceStarGain(roll),gain=cand.hadPreviousDice?Math.max(0,raw-1):raw,before=Number(p.stars||0);p.stars=Math.min(8,before+gain);p.life=p.stars;p.lastActionWasDice=true;p.lastDiceGain=gain;p.lastInstantLevel4=false;summary=`[P${who} AI 주사위 행동] 눈 ${roll} → +${gain} 소환력 (${before}→${p.stars})`;
 }else return false;
 state.actions++;labLog(summary,who);updateHUD();renderBoard();labRenderBoard();return true;
}
function labBestCombatAction(player){
 const original=[];for(const row of board)for(const cell of row)for(const u of cell.units||[])if(u.isSummonTurn&&typeof window.v140IsAmbushUnit==='function'&&window.v140IsAmbushUnit(u)){original.push([u,u.isSummonTurn]);u.__labAmbushSummonTurn=true;u.isSummonTurn=false;}
 let best=null;try{const own=typeof window.v19BuildThreatMap==='function'?window.v19BuildThreatMap(player):null,enemy=typeof window.v19BuildThreatMap==='function'?window.v19BuildThreatMap(player===1?2:1):null;const maps={own,enemy};best=typeof window.v19FindBestCombatAction==='function'?window.v19FindBestCombatAction(player,maps):null;}finally{for(const [u,v] of original)u.isSummonTurn=v;}
 // A summoned Ambush unit may move/attack monsters now, but never attack the enemy base this turn.
 if(best&&best.type==='attack'){
   const target=board[best.tr]?.[best.tc],source=board[best.sr]?.[best.sc],isEnemyBase=(player===1&&target?.type==='base_p2')||(player===2&&target?.type==='base_p1');
   if(isEnemyBase&&(source?.units||[]).some(u=>u.__labAmbushSummonTurn))best=null;
 }
 return best;
}
async function labCombatLoop(player,token){
 phase='combat';currentPlayer=player;aiDifficulty=state.config.players[player].difficulty;window.v215ShowStage?.('combat');labLog(`[P${player} AI] 전투 단계 시작`,player);const startSnap=labSnapshot();try{if(typeof window.applyIsolationDamage==='function')window.applyIsolationDamage();}catch(e){state.errors++;labLog(`[AI 실험실 오류] 고립 피해 처리: ${String(e?.message||e)}`,player);}labRecordDiff(startSnap);labRenderBoard();
 for(let iter=0;iter<35&&state.active&&token===state.token&&p1.hp>0&&p2.hp>0;iter++){
   while(state.paused&&state.active&&token===state.token)await new Promise(r=>setTimeout(r,100));if(!state.active||token!==state.token)return;
   aiDifficulty=state.config.players[player].difficulty;currentPlayer=player;
   // Reuse the live base-defense volley logic for either side.
   let volleyFired=false;try{const targets=typeof window.v200ValidBaseTargets==='function'?(window.v200ValidBaseTargets(player)||[]):[];if(targets.length&&typeof window.v200FireBaseVolley==='function'){
     targets.sort((a,b)=>{const score=q=>(board[q.r]?.[q.c]?.units||[]).filter(u=>Number(u.owner)!==player).reduce((s,u)=>s+(Number(u.hp)<=1?8:3)+Number(u.level||1),0);return score(b)-score(a);});const before=labSnapshot();volleyFired=!!window.v200FireBaseVolley(player,targets[0].r,targets[0].c);if(volleyFired){state.attacks++;labRecordDiff(before);labLog(`[P${player} 본진 방어사격] 목표 (${targets[0].r},${targets[0].c})`,player);updateHUD();renderBoard();labRenderBoard();if(!(await labWait(state.config.delay,token)))return;}}
   }catch(e){state.errors++;labLog(`[AI 실험실 오류] 본진 방어사격: ${String(e?.message||e)}`,player);}
   if(volleyFired)continue;
   const best=labBestCombatAction(player);if(!best||Number(best.score||0)<(aiDifficulty==='hard'?0.1:aiDifficulty==='easy'?0.65:0.25)){labLog(`[P${player} AI] 유효한 전투 행동이 없어 전투 단계 종료`,player);break;}
   const before=labSnapshot();try{
     if(best.type==='attack'){
       const source=board[best.sr]?.[best.sc];const ambush=source?.units?.some(u=>u.__labAmbushSummonTurn);if(ambush&&((player===1&&board[best.tr]?.[best.tc]?.type==='base_p2')||(player===2&&board[best.tr]?.[best.tc]?.type==='base_p1'))){labLog('[AI 규칙 차단] 기습 유닛의 소환 턴 본진 공격을 차단했습니다.',player);break;}
       const actor=source?.units?.find(u=>Number(u.owner)===player&&(!u.isSummonTurn||(typeof window.v140IsAmbushUnit==='function'&&window.v140IsAmbushUnit(u))));const ok=typeof window.resolveUnitAttack==='function'&&window.resolveUnitAttack(actor,best.sr,best.sc,best.tr,best.tc,player,false);if(!ok){labLog(`[P${player} AI] 선택 공격이 실행 시점에 유효하지 않아 전투 판단을 다시 합니다.`,player);state.errors++;continue;}state.attacks++;
     }else if(best.type==='move'){
       const stack=typeof window.v19MoveStackActual==='function'?window.v19MoveStackActual(best.sr,best.sc,best.dr,best.dc,best.distance):[];if(!stack?.length){state.errors++;labLog(`[P${player} AI] 이동이 실행 시점에 실패했습니다.`,player);continue;}state.moves++;
     }else break;
   }catch(e){state.errors++;labLog(`[P${player} AI 전투 오류] ${String(e?.message||e)}`,player);break;}
   labRecordDiff(before);updateHUD();renderBoard();labRenderBoard();labRenderKpis();if(!(await labWait(state.config.delay,token)))return;
 }
 // Clear observer-only summon-turn markers; the real turn reset will restore movement and attack resources.
 for(const row of board)for(const cell of row)for(const u of cell.units||[])if(u.__labAmbushSummonTurn){delete u.__labAmbushSummonTurn;}
}
function labChooseExchange(player){
 const p=currentP(player);if(Number(p.earth||0)<4||(Number(p.stars||0)+Number(p.baseRewardStars||0))>=8)return null;
 const current=(typeof window.getAvailableStars==='function'?window.getAvailableStars(p):Number(p.stars||0)),after=current+1;
 function bestInstant(life){let best=-Infinity;for(const monster of MONSTER_TYPES||[]){let counts=[];try{counts=typeof window.validCandidateCounts==='function'?window.validCandidateCounts(monster,life,player):[];}catch(_){}if(!counts.length)continue;let spots=[];try{spots=typeof window.getAIInstantCells==='function'?(window.getAIInstantCells(player,monster)||[]):[];}catch(_){}if(!spots.length)continue;for(const count of counts){const cost=Number(window.calculateSummonCost(monster,count));if(cost>life||cost>5)continue;best=Math.max(best,Number(window.aiCandidateUtility?.(monster,count,cost,spots[0],player)??0));}}return best;}
 return bestInstant(after)>bestInstant(current)+5?'earth-life':null;
}
async function labRunTurn(player,token){
 currentPlayer=player;phase='action';aiDifficulty=state.config.players[player].difficulty;const p=currentP(player);state.turn++;
 window.v215ShowStage?.('roll');window.v215State.rollDone=false;window.v215State.rollInProgress=false;window.v215State.summonUsed=false;window.v215State.pathMode=null;window.v215State.createdThisTurn=0;window.v215State.aiActions=0;window.v215State.pendingSummonEarth=0;window.v215State.exchangeUsed=false;window.v215State.rollToken=(Number(window.v215State.rollToken)||0)+1;
 try{if(typeof window.beginPlayerTurn==='function')window.beginPlayerTurn(player);else if(typeof window.resetUnitsForPlayer==='function')window.resetUnitsForPlayer(player);}catch(e){state.errors++;labLog(`[P${player} 시작 턴 오류] ${String(e?.message||e)}`,player);}
 const life=labResourceDie(player),earth=labResourceDie(player),beforeLife=Number(p.stars||0),beforeEarth=Number(p.earth||0);p.lastLifeRoll=life;p.lastEarthRoll=earth;p.stars=Math.min(8,beforeLife+life);p.life=p.stars;p.earth=Math.min(8,beforeEarth+earth);
 labLog(`[P${player} 자원 굴림] 생명 ${life} (${beforeLife}→${p.stars}) · 개척력 ${earth} (${beforeEarth}→${p.earth}) · 난이도 ${state.config.players[player].difficulty} / 보정 ${state.config.players[player].bias}`,player);updateHUD();renderBoard();labRenderBoard();if(!(await labWait(state.config.delay,token)))return;
 const trade=labChooseExchange(player);if(trade==='earth-life'){p.earth-=4;p.stars=Math.min(8,p.stars+1);p.life=p.stars;window.v215State.exchangeUsed=true;labLog(`[P${player} AI 자원 교환] 개척력 4 → 소환력 1`,player);updateHUD();labRenderBoard();if(!(await labWait(state.config.delay,token)))return;}
 window.v215ShowStage?.('spend');window.v215State.summonUsed=false;window.v215State.pathMode=null;window.v215State.createdThisTurn=0;window.v215State.aiActions=0;
 for(let n=0;n<3&&state.active&&token===state.token&&p1.hp>0&&p2.hp>0;n++){
   aiDifficulty=state.config.players[player].difficulty;const candidates=labGetCandidates(player);const chosen=labWeightedCandidateChoice(candidates,player);
   if(!chosen){labLog(`[P${player} AI] 사용 가능한 자원 행동이 없어 전투로 넘어갑니다.`,player);break;}
   labLog(`[P${player} AI 판단] ${chosen.description||chosen.type} · 후보 ${candidates.length}개`,player);
   try{if(!labApplyAction(chosen,player))break;}catch(e){state.errors++;labLog(`[P${player} AI 행동 오류] ${String(e?.message||e)}`,player);break;}
   window.v215State.aiActions=n+1;
   if(!(await labWait(state.config.delay,token)))return;
   if(p1.hp<=0||p2.hp<=0)break;
 }
 if(!state.active||token!==state.token||p1.hp<=0||p2.hp<=0)return;
 window.v215ShowStage?.('combat');phase='combat';await labCombatLoop(player,token);
 if(!state.active||token!==state.token)return;
 if(p1.hp<=0||p2.hp<=0){state.winner=p1.hp<=0?2:1;labFinishGame('본진 파괴');return;}
 // The maximum turn count is per player, matching the existing headless simulator's individual-turn definition.
 if(state.turn>=state.config.maxTurns){state.winner=0;labFinishGame('최대 개별 턴 제한');return;}
 for(const name in uniqueMonsterStates){const st=uniqueMonsterStates[name];if(st&&st.hasBeenSummoned)st.isAlive=MONSTER_TYPES.some(m=>m.name===name&&board.some(row=>row.some(cell=>cell.units?.some(u=>u.name===name))));}
 currentPlayer=player===1?2:1;phase='action';window.v215ShowStage?.('roll');
}
function labFinishGame(reason){
 state.active=false;state.running=false;state.paused=false;const winner=state.winner;const text=winner?`P${winner} 승리`:'미결';const p1Units=unitCount(1),p2Units=unitCount(2);
 const card=$('lab-result');if(card)card.innerHTML=`<div class="lab-result"><b style="font-size:16px;color:${winner===1?'#93c5fd':winner===2?'#fca5a5':'#fbbf24'}">${winner?`🏁 ${text}`:'⏱️ 미결 경기'}</b><br>종료 사유: ${esc(reason)} · 개별 턴 ${state.turn}<br>P1 본진 HP ${Math.max(0,p1.hp)}/3 · P2 본진 HP ${Math.max(0,p2.hp)}/3<br>P1 유닛 ${p1Units}개체 · P2 유닛 ${p2Units}개체<br>공격 ${state.attacks}회 · 이동 ${state.moves}회 · 소환 ${state.summons}개체 · 길 생성 ${state.pathBuilds}칸 · 길 파괴 ${state.destroyActions}회<br>누적 유닛 피해(관전 중 HP 차 기준): P1 ${state.damageP1} · P2 ${state.damageP2}<br>본진 피해: P1이 준 피해 ${state.baseHitsP1} · P2가 준 피해 ${state.baseHitsP2}<br>검출 오류 ${state.errors}건</div>`;
 $('lab-start').disabled=false;$('lab-pause').disabled=true;$('lab-stop').disabled=true;$('lab-pause').textContent='Ⅱ 일시 정지';labSetStatus(`대국 종료: ${text} · ${reason} · ${((performance.now()-state.startedAt)/1000).toFixed(1)}초`);labRenderBoard();labRenderKpis();
}
window.operatorAiLabStartWatch=async function(){
 if(state.running)window.operatorAiLabStopWatch();const config=labReadConfig();state.config=config;const token=++state.token;state.active=false;state.running=false;state.paused=false;labResetStats();
 try{startGame(false,'normal');}catch(e){labSetStatus('게임 초기화 실패: '+String(e?.message||e));return;}
 // The observer drives both players itself. Keep the normal P2-only autoplay disabled.
 try{isAI=false;}catch(_){}currentPlayer=1;phase='action';p1.stars=config.players[1].stars;p1.life=p1.stars;p1.earth=config.players[1].earth;p1.baseRewardStars=0;p2.stars=config.players[2].stars;p2.life=p2.stars;p2.earth=config.players[2].earth;p2.baseRewardStars=0;
 state.active=true;state.running=true;state.paused=false;state.winner=null;state.startedAt=performance.now();
 // The configured value locks only the two AI profiles. Dice rolls, roster selection, and in-game chance events remain random between matches.
 state.originalRandom=null;
 window.switchScreen('operator-ai-lab-screen');operatorAiLabSetTab('watch');$('lab-start').disabled=true;$('lab-pause').disabled=false;$('lab-stop').disabled=false;$('lab-pause').textContent='Ⅱ 일시 정지';labSetStatus('대국 실행 중 · 첫 플레이어 P1');labLog(`[AI 실험실 시작] P1 ${config.players[1].difficulty}/${config.players[1].bias} · 성향 ${window.__v171AIProfileLabels?.[1]||window.__v171AILabProfiles?.[1]||'미확인'} · P2 ${config.players[2].difficulty}/${config.players[2].bias} · 성향 ${window.__v171AIProfileLabels?.[2]||window.__v171AILabProfiles?.[2]||'미확인'} · 성향값 ${config.seed} · 딜레이 ${config.delay}ms`,'sys');updateHUD();renderBoard();labRenderBoard();
 try{while(state.active&&token===state.token&&p1.hp>0&&p2.hp>0){const player=currentPlayer===2?2:1;await labRunTurn(player,token);if(!state.active||token!==state.token)return;currentPlayer=player===1?2:1;phase='action';labSetStatus(`대국 실행 중 · ${state.turn}/${config.maxTurns}개별 턴 · 다음 P${currentPlayer}`);labRenderBoard();}}
 catch(e){state.errors++;labLog(`[AI 실험실 치명 오류] ${String(e?.stack||e?.message||e)}`,'err');labFinishGame('오류로 중단');}
};
window.operatorAiLabPauseToggle=function(){if(!state.running)return;state.paused=!state.paused;$('lab-pause').textContent=state.paused?'▶ 재개':'Ⅱ 일시 정지';labSetStatus(state.paused?'일시 정지됨 · 보드와 로그를 확인한 뒤 재개하세요.':'대국 실행 중 · 행동마다 설정한 딜레이가 적용됩니다.');};
window.operatorAiLabStopWatch=function(){if(!state.running&&!state.active)return;state.active=false;state.running=false;state.paused=false;state.token++;if(state.originalRandom){Math.random=state.originalRandom;state.originalRandom=null;}$('lab-start').disabled=false;$('lab-pause').disabled=true;$('lab-stop').disabled=true;$('lab-pause').textContent='Ⅱ 일시 정지';labSetStatus('대국을 중지했습니다. 중지 시점의 보드와 로그는 유지됩니다.');};
const oldFinish=labFinishGame;labFinishGame=function(reason){if(state.originalRandom){Math.random=state.originalRandom;state.originalRandom=null;}oldFinish(reason);};
// Capture when stopping on the back button too, without leaving a deterministic RNG installed.
const oldPauseButton=$('lab-pause');

// The fast legacy batch model intentionally does not expose inert per-player dice-bias controls.
// The per-player dice bias controls belong to the AI-vs-AI observer, which uses the live resource roller.
// Ensure batch tool opens in-panel and closing its header returns to the watch tab.
// Clear stateful game hooks when using main menu again.
})();

