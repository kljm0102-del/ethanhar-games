
(function(){
'use strict';
const VERSION='1.10.41';
// DT-026: Display text must not grant Ambush. Preserve explicit ability metadata and
// legacy saved objects with the original, affirmative ability heading only.
const ambush=u=>!!u&&(
 u.canActOnSummonTurn===true||
 u.abilityId==='ambush'||u.abilityId==='surpriseAttack'||u.ability==='ambush'||
 /^\s*기습\s*[:：]\s*소환한\s*턴에도\s*이동과\s*몬스터\s*공격을\s*할\s*수\s*있/.test(String(u.specialAbility||u.special||''))
);
window.v140IsAmbushUnit=ambush;
try{v140IsAmbushUnit=ambush;}catch(_){}
// Final guard for the human selection path. It is intentionally specific to the Ambush exception.
if(typeof window.chooseCombatAction==='function'&&!window.chooseCombatAction.__v141){
 const prev=window.chooseCombatAction;
 const wrapped=function(mode){
  const cell=typeof selectedUnitCell!=='undefined'&&selectedUnitCell?board?.[selectedUnitCell.r]?.[selectedUnitCell.c]:null;
  const u=cell?.units?.[typeof selectedUnitIndex!=='undefined'?(selectedUnitIndex??0):0];
  if(u?.isSummonTurn&&!ambush(u)){alert('소환한 턴에는 이동과 공격을 할 수 없습니다. (기습 특수능력 제외)');return;}
  if(u?.isSummonTurn&&ambush(u)&&mode==='baseAttack'){alert('기습 유닛은 소환 턴에 본진 공격을 할 수 없습니다.');return;}
  return prev.apply(this,arguments);
 };
 wrapped.__v141=true;window.chooseCombatAction=wrapped;try{chooseCombatAction=wrapped;}catch(_){}
}
window.hasAnyCombatActions=function(player){
 const b=typeof board!=='undefined'?board:window.board;if(!b)return false;
 for(let r=0;r<10;r++)for(let c=0;c<8;c++){
  const cell=b[r]?.[c];if(!cell?.units?.length)continue;
  const mine=cell.units.filter(u=>Number(u.owner)===Number(player)&&(!u.isSummonTurn||ambush(u)));
  if(!mine.length||cell.units.some(u=>u.hasAttackedThisTurn))continue;
  const stackHasBlockedSummon=cell.units.some(u=>Number(u.owner)===Number(player)&&u.isSummonTurn&&!ambush(u));
  if(!stackHasBlockedSummon){
   const move=typeof window.getStackRemainingMove==='function'?window.getStackRemainingMove(cell):Math.min(...mine.map(u=>Number(u.remainingMove??u.move??0)));
   if(move>0)for(let tr=0;tr<10;tr++)for(let tc=0;tc<8;tc++){const d=typeof window.getPathDistance==='function'?window.getPathDistance(r,c,tr,tc):Infinity;if(d>0&&Number.isFinite(d)&&d<=move&&b[tr]?.[tc]?.type==='path'&&!(b[tr][tc].units||[]).length)return true;}
  }
  for(const u of mine){if(typeof window.getUnitRemainingAttacks==='function'&&window.getUnitRemainingAttacks(u)<=0)continue;for(let tr=0;tr<10;tr++)for(let tc=0;tc<8;tc++){
   if(tr===r&&tc===c)continue;const t=b[tr]?.[tc];if(!t)continue;const base=(Number(player)===1&&t.type==='base_p2')||(Number(player)===2&&t.type==='base_p1');if(base&&u.isSummonTurn&&ambush(u))continue;
   const hostile=(t.units||[]).some(x=>Number(x.owner)!==Number(player));if(!base&&!hostile)continue;const d=typeof window.getAttackDistance==='function'?window.getAttackDistance(r,c,tr,tc,t.type):Math.abs(tr-r)+Math.abs(tc-c);if(d<=Number(u.range||1))return true;
  }}
 }
 return false;
};try{hasAnyCombatActions=window.hasAnyCombatActions;}catch(_){}
// The legacy compact line escaped the v1.10.13 narrative parser. Convert it into a narrative headline plus an opt-in audit trail.
const oldLog=window.logMessage;
const impact={zero:['공격은 표적을 스쳤고, 유효な傷を残せなかった。','타격은 닿았지만 방어를 뚫지 못했다.','공세가 허공으로 흩어졌다. 상대의 HP는 줄지 않았다.'],one:['가벼운 상처 하나를 남겼다.','얕은 상처가 갑옷 틈을 스쳤다.','작지만 분명한 상처가 전투의 흔적을 새겼다.'],two:['몇 군데에 상처를 남겼다.','연이은 타격이 상대의 몸에 상처를 새겼다.','상대가 충격에 흔들렸고, 두 번의 유효한 피해가 남았다.'],mid:['깊은 상처를 남기며 상대를 흔들었다.','공격이 전열을 파고들어 묵직한 피해를 안겼다.','거센 타격이 이어져 상대의 자세가 크게 무너졌다.'],heavy:['거센 맹공에 상대가 크게 휘청였다.','집중된 공격이 상대의 전열을 뒤흔들었다.','연속 타격이 방어선을 밀어붙였다.']};
const lastNarrativePick=Object.create(null);function pick(arr){if(!Array.isArray(arr)||!arr.length)return '';const key=arr.join('\u241f');let idx=Math.floor(window.dttPresentationRandom()*arr.length);if(arr.length>1&&lastNarrativePick[key]===idx)idx=(idx+1+Math.floor(window.dttPresentationRandom()*(arr.length-1)))%arr.length;lastNarrativePick[key]=idx;return arr[idx];}
function impactLine(n){if(n<=0)return pick(impact.zero);if(n===1)return pick(impact.one);if(n===2)return pick(impact.two);if(n<=4)return pick(impact.mid);return pick(impact.heavy);}
function attackNoun(name){if(/공성|투석|화포|발리스타/.test(name))return '투석';if(/독침/.test(name))return '독침 공격';if(/궁수|사수|저격|석궁|화살|투척/.test(name))return '원거리 사격';if(/암살|도적|기습|실반 귀족 궁수/.test(name))return '기습';if(/박쥐/.test(name))return '날카로운 발톱 공격';if(/멧돼지|돌진/.test(name))return '돌진';if(/마법|마도|정령|사제|사령술사|영창/.test(name))return '마력 공격';if(/기사|전사|병사|검|골렘|트롤|슬라임|군주|방패/.test(name))return '무기 공격';return '공격';}
function renderLegacyCombat(raw,owner){
 const m=raw.match(/(?:\[전투\]\s*)?(?:\[P([12])\]\s*)?(.+?)(?:의 공격| 공격)\s*[·|]\s*([A-H]\d+)\s*(?:→|->)\s*([A-H]\d+)\s*[·|]\s*실제 HP 감소\s*(\d+)/i);if(!m)return false;
 const who=Number(m[1]||owner||1),actor=m[2].trim().replace(/\s*[·|]\s*$/,''),from=m[3].toUpperCase(),to=m[4].toUpperCase(),damage=Number(m[5]);
 const swarm=/무리|스웜|×\s*\d+|\(\d+\)/.test(actor);const noun=attackNoun(actor);const targetLabel=`${to}의 표적`;
 let summary;
 if(damage<=0)summary=pick([`‘${actor}’의 ${noun}이 ${targetLabel}을 향했지만, 방어선은 흔들리지 않았다. ${impactLine(damage)}`,`‘${actor}’의 공격이 ${to}에서 막혔다. ${impactLine(damage)}`,`‘${actor}’이 기회를 노려 ${to}를 공격했지만, ${impactLine(damage)}`]);
 else if(swarm)summary=pick([`‘${actor}’의 일제 ${noun}이 ${to}를 덮쳤다. ${impactLine(damage)}`,`‘${actor}’ 무리가 ${to}을 향해 몰아쳤다. ${impactLine(damage)}`,`${to}을 향해 ‘${actor}’의 공격이 연달아 쏟아졌다. ${impactLine(damage)}`,`‘${actor}’의 합동 공세가 ${to}에서 맞부딪혔다. ${impactLine(damage)}`]);
 else summary=pick([`‘${actor}’의 ${noun}이 ${to}에 적중했다. ${impactLine(damage)}`,`‘${actor}’이 ${to}의 표적을 향해 공격을 꽂아 넣었다. ${impactLine(damage)}`,`${to}에서 ‘${actor}’의 공격이 상대를 흔들었다. ${impactLine(damage)}`]);
 const dead=/사망|파괴|쓰러졌|제거|💀|☠/.test(raw);if(dead)summary+=pick([' 끝내 표적은 버티지 못하고 쓰러졌다.',' 그 타격에 표적의 생명이 다했다.',' 마지막 일격이 전장을 잠잠하게 만들었다.']);
 const box=document.getElementById('game-log');if(!box)return false;
 const row=document.createElement('div');row.className=`v119-log-row ${who===1?'log-entry-p1':who===2?'log-entry-p2':'log-entry-sys'}`;
 const details=[`원본 전투 로그: ${raw}`,`공격 주체: ${actor}`,`공격 좌표: ${from} → 대상 좌표: ${to}`,`실제 HP 감소: ${damage}`,`공격 유형 분류: ${noun}${swarm?' · 무리 공격':''}`];
 if(!dead)details.push('이 기록에는 사망 여부가 명시되지 않아, 피해량만으로 처치를 단정하지 않았습니다.');
 row.innerHTML=`<span class="v119-cat v119-cat-combat">[전투]</span><span class="v119-player">[P${who}]</span><span class="v119-summary"><span class="v113-event-line">${esc(summary)}</span></span><details class="v119-details"><summary>자세히</summary><div class="v119-details-body">${details.map(x=>`<div>${esc(x)}</div>`).join('')}</div></details>`;
 box.appendChild(row);return true;
}
function esc(v){return String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');}
if(typeof oldLog==='function'&&!oldLog.__v141Narrative){const wrapped=function(msg,type){if(renderLegacyCombat(String(msg??''),type))return;return oldLog.apply(this,arguments);};wrapped.__v141Narrative=true;window.logMessage=wrapped;try{logMessage=wrapped;}catch(_){}}
// Ensure the canonical record writer is called when the player surrenders; show an actual result panel, not just a menu redirect.
const priorSkip=window.skipActionPhase;
window.skipActionPhase=function(){
 if(!confirm('현재까지의 대국 기록을 저장하고 포기 패배로 처리하시겠습니까?'))return;
 const loser=Number(typeof currentPlayer!=='undefined'?currentPlayer:1),winner=loser===1?2:1;
 try{if(window.__v1108RecordState&&!window.__v1108RecordState.done){window.__v1108RecordState.surrendered=true;window.__v1108RecordState.surrenderedBy=loser;}if(typeof window.__v1108FinishRecord==='function')window.__v1108FinishRecord(winner);}catch(e){console.error('포기 전적 저장 실패',e);}
 try{if(typeof window.logMessage==='function')window.logMessage(`[대국 결과] P${loser} 포기 패배 · P${winner} 승리`, 'sys');}catch(_){}
 const old=document.getElementById('v141-result-overlay');if(old)old.remove();const root=document.createElement('div');root.id='v141-result-overlay';root.style.cssText='position:fixed;inset:0;z-index:999999;background:rgba(2,6,23,.88);display:flex;align-items:center;justify-content:center;padding:20px';
 const rec=(()=>{try{return JSON.parse(localStorage.getItem('tacticsDiceBattle.records.v1')||'[]')[0]||{};}catch(_){return {};}})();
 root.innerHTML=`<div style="width:min(520px,100%);background:#111827;border:1px solid #475569;border-radius:16px;padding:24px;color:#f8fafc;text-align:center;box-shadow:0 20px 70px #0009"><div style="font-size:30px;font-weight:900;margin-bottom:12px">패배 · 포기</div><div style="font-size:18px;margin-bottom:8px">P${loser} 포기 · P${winner} 승리</div><div style="color:#cbd5e1;margin:0 0 16px">포기 시점까지의 전적을 저장했습니다.</div><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;text-align:left;background:#0f172a;padding:12px;border-radius:10px;margin-bottom:20px"><div>진행 라운드</div><b>${Math.max(1,Number(rec.rounds)||Math.ceil(Number(rec.playerTurns||rec.turns||1)/2))}</b><div>처치 / 사망</div><b>${Number(rec.kills||0)} / ${Number(rec.deaths||0)}</b><div>본진 피해</div><b>${Number(rec.baseDamage||0)}</b><div>상대</div><b>${esc(rec.opponent|| (typeof isAI!=='undefined'&&isAI?'AI':'로컬 플레이'))}</b></div><button id="v141-result-home" style="padding:11px 20px;border-radius:8px;background:#2563eb;color:white;border:0;font-weight:700;cursor:pointer">메인 메뉴로</button></div>`;
 document.body.appendChild(root);document.getElementById('v141-result-home').onclick=()=>{root.remove();if(typeof window.switchScreen==='function')window.switchScreen('main-menu');};
};try{skipActionPhase=window.skipActionPhase;}catch(_){}
// The AI base defense is intentionally invoked before ordinary actions in both difficulties. Expose a diagnostic flag and ensure the hook exists.
window.__v141Audit={version:VERSION,ambushPredicate:true,aiBaseVolleyHook:typeof window.v200FireBaseVolley==='function'&&typeof window.v200ValidBaseTargets==='function',surrenderRecordHook:typeof window.__v1108FinishRecord==='function',legacyCombatNarrative:true};
document.title=String(document.title||'브린홀트의 유희').replace(/v1\.10\.\d+/g,'v'+VERSION);
const h=document.querySelector('h1');if(h)h.textContent=h.textContent.replace(/v1\.10\.\d+/g,VERSION);
const badge=document.querySelector('.version');if(badge)badge.textContent='ver. '+VERSION+' OPERATOR · 기습·전투 서사·포기 전적 검토';
const log=document.getElementById('changelog-box');if(log&&!document.getElementById('v141-changelog')){const d=document.createElement('div');d.id='v141-changelog';d.style.cssText='padding:8px 0 12px;border-bottom:1px solid #334155';d.innerHTML='<b>ver. 1.10.41 · 소환 턴 행동·전투 서사·포기 전적 재검토</b><br>• AI의 이동 후보가 소환 턴 유닛을 포함하던 경로를 차단하고, 기습 유닛만 소환 턴 이동·몬스터 공격 후보로 인정합니다. 기습 유닛의 소환 턴 본진 공격은 금지합니다.<br>• 플레이어 행동 선택과 전투 행동 가능 여부에도 기습 예외를 연결했습니다.<br>• 기존 서사형 로그 파서를 우회하던 요약 로그 형식을 별도 변환해 전투 묘사를 먼저 표시하고, 원본 로그는 ‘자세히’에 보관합니다. 피해량만으로 사망을 단정하지 않습니다.<br>• 포기 시 기존 전적 저장기를 호출하고 결과창을 표시합니다.<br>• AI 본진 방어 사격은 양 난이도의 전투 단계에서 일반 행동보다 먼저 유효 표적을 확인하도록 기존 호출 경로를 유지합니다. 실제 대국 자동 테스트 결과는 아래 점검 결과와 함께 확인해야 합니다.';log.insertBefore(d,log.firstChild);}
})();
