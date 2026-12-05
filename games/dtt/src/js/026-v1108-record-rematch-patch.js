
(function(){
'use strict';
const KEY='tacticsDiceBattle.records.v1';
let match=null,lastBans=[];
function readRecords(){try{const x=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(x)?x.slice(0,30):[];}catch(_){return [];}}
function saveRecords(a){try{localStorage.setItem(KEY,JSON.stringify(a.slice(0,30)));}catch(e){console.warn('최근 전적 저장 실패',e);}}
function namesFromLog(msg){const out=[];if(!Array.isArray(MONSTER_TYPES))return out;for(const m of MONSTER_TYPES)if(m?.name&&String(msg).includes(m.name))out.push(m.name);return out;}
function startRecord(vsAI,diff){
  match={started:Date.now(),spectator:window.dttWatch?.active(),vsAI:!!vsAI,difficulty:diff||'normal',bans:Array.isArray(window.__v214BannedNames)?window.__v214BannedNames.slice():[],turns:1,summons:[],deaths:0,kills:0,killsBy:{},baseDamage:0,done:false};
  window.__v1108RecordState=match;lastBans=match.bans.slice();
}
const oldStart=window.startGame;
if(typeof oldStart==='function')window.startGame=function(vsAI,diff){
  const mode=window.__v1108NextBanMode||'reroll';
  window.__v214FixedBannedNames=mode==='same'&&Array.isArray(lastBans)?lastBans.slice():null;
  let result;
  try{result=oldStart.apply(this,arguments);}finally{window.__v214FixedBannedNames=null;window.__v1108NextBanMode=null;}
  startRecord(vsAI,diff);
  setTimeout(renderMainMenuExtras,100);
  return result;
};
const oldFinish=window.finishActionAndAutoTransition;
if(typeof oldFinish==='function')window.finishActionAndAutoTransition=function(summaryLog,isDiceAction=false){
  const msg=String(summaryLog||'');
  if(match&&!match.done&&!isDiceAction&&/소환/.test(msg)){
    const names=namesFromLog(msg);const costMatch=msg.match(/(?:소환력|별)\s*(\d+)/);match.summons.push({text:msg.replace(/<[^>]*>/g,''),monsters:names,cost:costMatch?Number(costMatch[1]):null});
  }
  return oldFinish.apply(this,arguments);
};
const oldDamage=window.v195ApplyDamageToUnit;
if(typeof oldDamage==='function')window.v195ApplyDamageToUnit=function(cell,defender,damage,attacker,player,detailList,tag=''){
  const before=Number(defender?.hp||0);const result=oldDamage.apply(this,arguments);const after=Number(defender?.hp||0);
  if(match&&!match.done&&before>0&&after<=0){match.deaths++;if(attacker&&Number(attacker.owner)!==Number(defender?.owner)){match.kills++;const name=String(attacker.name||'알 수 없음');match.killsBy[name]=(match.killsBy[name]||0)+1;}}
  return result;
};
const oldResolve=window.resolveUnitAttack;
if(typeof oldResolve==='function')window.resolveUnitAttack=function(){
  const before=(Number(p1?.hp||0)+Number(p2?.hp||0));const result=oldResolve.apply(this,arguments);const after=(Number(p1?.hp||0)+Number(p2?.hp||0));
  if(match&&!match.done)match.baseDamage+=Math.max(0,before-after);
  return result;
};
const oldEnd=window.endCombatPhase;
if(typeof oldEnd==='function')window.endCombatPhase=function(){const previous=Number(currentPlayer);const result=oldEnd.apply(this,arguments);if(match&&!match.done&&Number(currentPlayer)!==previous&&Number(p1?.hp||0)>0&&Number(p2?.hp||0)>0)match.turns++;return result;};
function finishRecord(winner){
  if(!match||match.done)return;match.done=true;match.winner=winner;match.result=winner===0?'무승부':(match.vsAI?(winner===1?'승리':'패배'):(winner===1?'P1 승리':'P2 승리'));
  match.opponent=match.vsAI?'AI':'로컬 플레이';match.bans=(Array.isArray(window.__v214BannedNames)?window.__v214BannedNames.slice():match.bans||[]);
  const entries=Object.entries(match.killsByPlayer||match.killsBy||{}).sort((a,b)=>b[1]-a[1]);match.topKiller=entries[0]?.[0]||'없음';
  const played=Math.max(1,Number(match.turns)||1),rounds=Math.ceil(played/2);
  const clean={date:new Date().toISOString(),result:match.result,winner,turns:rounds,rounds,playerTurns:played,done:true,opponent:match.opponent,difficulty:match.vsAI?(match.difficulty||'normal'):'해당 없음',bans:match.bans,summons:match.summons,deaths:match.deaths,kills:match.kills,killsByPlayer:match.killsByPlayer||{},topKiller:match.topKiller,baseDamage:match.baseDamage,vsAI:match.vsAI};
  const records=readRecords();records.unshift(clean);if(!match.spectator)saveRecords(records);match=clean;window.__v1108RecordState=match;renderMainMenuExtras();
}
const oldWin=window.checkWinConditions;
if(typeof oldWin==='function')window.checkWinConditions=function(){const winner=p1.hp<=0?2:p2.hp<=0?1:0;const result=oldWin.apply(this,arguments);if(winner)setTimeout(()=>finishRecord(winner),0);return result;};
window.__v1108FinishRecord=finishRecord;
function ensureMenuPanel(){
  const menu=document.getElementById('main-menu');if(!menu)return null;
  let panel=document.getElementById('v1108-menu-extras');if(!panel){panel=document.createElement('div');panel.id='v1108-menu-extras';panel.style.cssText='margin-top:14px;padding:12px;border:1px solid #334155;border-radius:10px;background:#0f172a;color:#e2e8f0';menu.appendChild(panel);}return panel;
}
function renderMainMenuExtras(){
  const panel=ensureMenuPanel();if(!panel)return;
  const records=readRecords(),latest=records[0];
  panel.innerHTML=`<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px"><button type="button" id="v1108-records-btn" style="flex:1;min-width:130px">최근 전적 (${records.length}/30)</button><button type="button" id="v1108-rematch-same" style="flex:1;min-width:130px" ${!latest?'disabled':''}>같은 밴으로 다시</button><button type="button" id="v1108-rematch-new" style="flex:1;min-width:130px" ${!latest?'disabled':''}>밴을 다시 뽑아 다시</button></div><div id="v1108-records-body" style="display:none;max-height:260px;overflow:auto;font-size:12px;line-height:1.5"></div>`;
  panel.querySelector('#v1108-records-btn').onclick=()=>{const body=panel.querySelector('#v1108-records-body');body.style.display=body.style.display==='none'?'block':'none';if(body.style.display==='block')body.innerHTML=records.length?records.map((r,i)=>`<div style="padding:7px 0;border-bottom:1px solid #334155"><b>${i+1}. ${r.result}</b> · ${new Date(r.date).toLocaleString()}<br>${Number.isFinite(Number(r.rounds))?`진행 라운드 ${r.rounds}`:`이전 기록(턴 기준 미확인) ${r.turns}`} · 상대 ${r.opponent} · 난이도 ${r.difficulty}<br>처치 ${r.kills} · 사망 ${r.deaths} · 본진 피해 ${r.baseDamage} · 최다 처치 ${r.topKiller}<br>밴: ${(r.bans||[]).join(', ')||'없음'}<br>소환: ${(r.summons||[]).map(x=>x.text).join(' / ')||'기록 없음'}</div>`).join(''):'저장된 전적이 없습니다.';};
  const launch=(same)=>{if(!latest)return;window.__v1108NextBanMode=same?'same':'reroll';startGame(!!latest.vsAI,latest.difficulty||'normal');};
  panel.querySelector('#v1108-rematch-same').onclick=()=>launch(true);panel.querySelector('#v1108-rematch-new').onclick=()=>launch(false);
}
renderMainMenuExtras();
const oldSwitch=window.switchScreen;if(typeof oldSwitch==='function')window.switchScreen=function(id){const r=oldSwitch.apply(this,arguments);if(id==='main-menu')setTimeout(renderMainMenuExtras,0);return r;};
})();
