
(function(){
'use strict';
let states=new WeakMap();
const common=['swarm','balanced','elite','counter'];
const boardNow=()=>typeof window.gameBoard==='function'?window.gameBoard():board;
const playerNow=who=>typeof window.gamePlayerObject==='function'?window.gamePlayerObject(who):(who===1?p1:p2);
function base(who){const name=window.__operatorAiLabActive?window.__v171AILabProfiles?.[Number(who)]:window.__v130AIProfileName;return common.includes(name)?name:'balanced';}
function transition(active,score,available,danger){if(!available||danger||!Number.isFinite(score))return false;return active?score>=55:score>=70;}
function preview(player){
 const who=Number(player),b=boardNow(),p=playerNow(who),enemy=playerNow(3-who),saved=states.get(b)?.get(who);
 if(!p||!enemy||![1,2].includes(who))return {base:base(who),active:false,storedActive:false,score:50,available:false,danger:false};
 let ownPower=0,enemyPower=0,ownUnits=0;
 for(let r=0;r<b.length;r++)for(let c=0;c<(b[r]||[]).length;c++)for(const u of b[r][c].units||[]){if(!(u.hp>0))continue;
  const ratio=Math.min(1,Math.max(0,Number(u.hp))/Math.max(1,Number(u.maxHp||u.hp)));
  const power=(Math.max(1,Number(u.level)||1)*1.8+Math.max(0,Number(u.atk)||0)*.8+Math.max(0,Number(u.def)||0)*.7+Math.max(0,Number(u.hp)||0)*.22)*(.35+.65*ratio);
  if(Number(u.owner)===who){ownPower+=power;ownUnits++;}else enemyPower+=power;
 }
 const reserve=x=>Math.max(0,Number(x.stars||0))+Math.max(0,Number(x.baseRewardStars||0))+Math.max(0,Number(x.earth||0));
 const sum=ownPower+enemyPower;
 // A tiny early army is not enough evidence for a high advantage estimate.
 const score=Math.max(0,Math.min(100,50+35*(ownPower-enemyPower)/Math.max(40,sum)+10*(Number(p.hp)-Number(enemy.hp))/3+5*(reserve(p)-reserve(enemy))/16));
 const roster=typeof MONSTER_TYPES!=='undefined'?MONSTER_TYPES:[],bans=window.__v214BannedNames||[];
 const targets=['재앙날개 와이번','심연의 대군주'].filter(name=>roster.some(m=>m.name===name)&&!bans.includes(name)&&!(typeof window.v214IsBanned==='function'&&window.v214IsBanned(name))&&!window.__v171SpecialWasUsed?.(name));
 if(Number(p.hp)!==2||!b.some((row,r)=>(who===1?r>=b.length-4:r<4)&&row.some(c=>c.type==='path'&&c.units.some(u=>Number(u.owner)===who&&Number(u.level)>=5&&Number(u.hp)>0)))){const i=targets.indexOf('심연의 대군주');if(i>=0)targets.splice(i,1);}
 const available=ownUnits>0&&targets.length>0;
 // Match the shared movement/range-aware base defense; no fixed row-distance cutoff.
 const danger=window.__v125AIStrategy?.context(who).mode==='defend';
 const storedActive=!!saved?.active,active=transition(storedActive,score,available,danger);
 return {base:base(who),active,storedActive,score,available,danger,targets,ownPower,enemyPower};
}
function commit(player){const who=Number(player),view=preview(who);
 if(Number(currentPlayer)!==who||!isAI||!window.__qaCPU?.(who)||!['spend','combat'].includes(window.v215State?.stage))return view;
 const b=boardNow();let table=states.get(b);if(!table){table=new Map();states.set(b,table);}table.set(who,{active:view.active});
 if(view.active!==view.storedActive&&typeof logMessage==='function')logMessage(`[AI 전략] 9레벨 준비 ${view.active?'시작':'해제'} · 전황 유리도 ${Math.round(view.score)}/100`,who);
 return view;
}
window.__dttNineMode={base,preview,commit,transition,effective:who=>preview(who).active?'nine_hunter':base(who),committedActive:who=>!!states.get(boardNow())?.get(Number(who))?.active,thresholds:{enter:70,exitBelow:55},scoreKind:'advantage-not-probability'};
const apply=window.v19ApplyAIAction;if(typeof apply==='function'){const wrapped=function(c){commit(Number(currentPlayer));return apply.apply(this,arguments);};window.v19ApplyAIAction=wrapped;try{v19ApplyAIAction=wrapped;}catch(_){}}
const begin=window.__v125AIStrategy.beginCombat;window.__v125AIStrategy.beginCombat=function(who){commit(Number(who));return begin.apply(this,arguments);};
function refreshLabel(){const ver=document.querySelector('.version');if(ver)ver.textContent='ver. 1.10.190 · 하드 전술 후보';document.title='브린홀트의 유희 · v1.10.190 · 하드 전술 후보';const h=document.querySelector('h1');if(h)h.innerHTML=h.innerHTML.replace(/1\.10\.\d+/g,'1.10.190');}
const start=window.startGame;window.startGame=function(){states=new WeakMap();window.__dttBridgePlan?.reset();const r=start.apply(this,arguments);refreshLabel();return r;};try{startGame=window.startGame;}catch(_){}
const rules=window.openRulebook;window.openRulebook=function(){const r=rules?.apply(this,arguments),box=document.getElementById('rulebook-content');let section=document.getElementById('v171-ai-lv9-rules');if(!section&&box){section=document.createElement('section');section.id='v171-ai-lv9-rules';box.appendChild(section);}if(section)section.innerHTML='<hr><h3>AI 기본 성향과 상황별 9레벨 준비</h3><p>저비용 압박형·균형 전개형·고급 전력 중심형·상대 대응형 중 하나로 시작합니다(각25%). 기본 성향은 유지하며 전황 유리도가70 이상이면 9레벨 준비를 시작하고,55 미만이면 해제합니다. 중간 구간에서는 현재 준비 상태를 유지합니다. 본진 긴급 방어와 출전 금지·경기당 소환 제한을 우선합니다. 전황 유리도는 실제 승률이 아닙니다. 특수 소환 비용·제물·본진 조건은 그대로 적용됩니다.</p>';refreshLabel();return r;};try{openRulebook=window.openRulebook;}catch(_){}
refreshLabel();if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',refreshLabel,{once:true});
})();

