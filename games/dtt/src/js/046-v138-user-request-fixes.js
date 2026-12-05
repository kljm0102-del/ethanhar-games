
(function(){
'use strict';
const VERSION='1.10.38';
// Hide private AI archetype; keep difficulty and selected dice-bias visible to the player.
const priorLog=window.logMessage;
if(typeof priorLog==='function'&&!priorLog.__v138PrivateFilter){
 const filtered=function(msg,type,...rest){
   if(typeof msg==='string'&&(/\[AI 전술 성향\]/.test(msg)||/상세 확률 비공개/.test(msg)))return;
   return priorLog.call(this,msg,type,...rest);
 };
 filtered.__v138PrivateFilter=true;window.logMessage=filtered;try{logMessage=filtered}catch(_){}
}
// Replace AI-start wrapper with a public, useful difficulty/bias notice and no archetype reveal.
const oldStart=window.startGame;
if(typeof oldStart==='function'&&!oldStart.__v138Start){
 const wrapped=function(vsAI,diff){
   const bias=document.getElementById('v131-ai-dice-bias')?.value||window.__v131AIResourceDiceBias?.mode||'off';
   window.__v131AIResourceDiceBias={mode:bias};
   const ret=oldStart.apply(this,arguments);
   if(vsAI){const d=({easy:'초급',normal:'중급',hard:'상급'})[String(diff||'normal').toLowerCase()]||'중급';
     setTimeout(()=>{try{window.logMessage?.(`[대국 설정] AI 난이도: ${d} · 자원 주사위 보정: ${bias==='small'?'소폭':bias==='large'?'대폭':'사용 안 함'}`,'sys')}catch(_){}},0);
   }
   return ret;
 };
 wrapped.__v138Start=true;window.startGame=wrapped;try{startGame=wrapped}catch(_){}
}
// Make log detail readable and remove noisy empty target-selection entries.
const log=document.getElementById('game-log');
if(log){const style=document.createElement('style');style.textContent=`#game-log .log-entry,#game-log .log-message,#game-log .log-item{font-size:14px!important;line-height:1.65!important}#game-log button,.log-details,.battle-detail{font-size:14px!important;line-height:1.65!important} .v195-turn-divider{display:flex;align-items:center;gap:10px;margin:12px 0 7px;color:#fbbf24;font-size:15px;font-weight:800}.v195-turn-divider span{height:1px;background:#64748b;flex:1}`;document.head.appendChild(style);}
// Remove verbose pseudo-event “attack target selection” logs; they are UI prompts, not combat outcomes.
const prevLog2=window.logMessage;
if(typeof prevLog2==='function'&&!prevLog2.__v138FilterTarget){const f=function(msg,type,...rest){if(typeof msg==='string'&&/공격 대상 선택/.test(msg)&&/\[전투\]/.test(msg))return;return prevLog2.call(this,msg,type,...rest)};f.__v138FilterTarget=true;window.logMessage=f;try{logMessage=f}catch(_){} }
// Hide any existing profile label that might have been added in the selection modal.
const hideProfile=()=>{document.querySelectorAll('#game-log *').forEach(el=>{if(el.children.length===0&&el.textContent.includes('[AI 전술 성향]'))el.remove()});};
try{hideProfile()}catch(_){}
// AI emergency defense: raise priority to moves/attacks/summons that prevent an imminent base loss.
const oldCandidates=window.v19GetActionCandidates;
if(typeof oldCandidates==='function'&&!oldCandidates.__v138Defense){const f=function(player,threatMaps){const arr=oldCandidates.apply(this,arguments)||[];if(!window.__qaCPU(player)||!(typeof isAI!=='undefined'&&isAI))return arr;
 try{const b=typeof gameBoard==='function'?gameBoard():(typeof board!=='undefined'?board:window.board);if(!b)return arr;const enemies=[];for(let r=0;r<b.length;r++)for(let c=0;c<(b[r]||[]).length;c++)for(const u of (b[r][c]?.units||[]))if(Number(u.owner)!==Number(player)&&u.hp>0)enemies.push({u,r,c});
 const danger=enemies.filter(x=>Math.abs(x.r-(Number(player)===1?9:0))<=2 || (Math.abs(x.r-(Number(player)===1?9:0))<=3&&Math.abs(x.c-3)<=1));if(!danger.length)return arr;
 for(const a of arr){if(a.type==='summon'&&a.monster){const m=a.monster;const laneThreat=danger.some(e=>Math.abs(e.c-(a.c??e.c))<=2);if(laneThreat)a.score=(Number(a.score)||0)+Math.max(2,Number(m.atk||1)*0.8);}
 if((a.type==='move'||a.type==='attack')&&a.unit){const pos=typeof a.r==='number'?a.r:(typeof a.toR==='number'?a.toR:null);if(pos!==null&&Math.abs(pos-(Number(player)===1?9:0))<=3)a.score=(Number(a.score)||0)+7;}}
 }catch(_){}return arr;};f.__v138Defense=true;window.v19GetActionCandidates=f;try{v19GetActionCandidates=f}catch(_){} }
// Improve black knight commander: one move point to activate; +1 ATK stack up to +3; does not consume attack.
for(const m of (window.MONSTER_TYPES||window.monsters||[])){if(m&&m.name==='재의 변경 흑기사단장'){m.specialAbility='흑기사의 명령: 자기 턴에 이동력 1을 소모해 상하좌우 인접 아군 1명의 공격력을 +1 강화합니다. 같은 대상에게 최대 3회까지 중첩됩니다. 강화 후에도 이동과 공격을 할 수 있습니다.';m.role='인접 아군 공격력 강화 지휘관';}}
// Final legality gate: Lv.4 per-player capacity; Lv.5 once per player; Lv.6+ once per match.
const prevCan=window.canSummonMore;
function summonedCountFor(name,who){try{return Number(window.getSummonedCount?.(name,who)||0)}catch(_){return 0}}
if(typeof prevCan==='function'&&!prevCan.__v138Caps){const capped=function(monster,count=1,player=(typeof currentPlayer!=='undefined'?currentPlayer:1)){
 if(!monster)return false;const lv=Number(monster.level),n=Number(count),who=Number(player)===2?2:1;
 if(!Number.isInteger(n)||n<1)return false;
 if(lv===4)return summonedCountFor(monster.name,who)+n<=4 && n<=2;
 if(lv===5)return summonedCountFor(monster.name,who)+n<=1 && n===1;
 if(lv>=6&&lv<=8)return summonedCountFor(monster.name,1)+summonedCountFor(monster.name,2)+n<=1 && n===1;
 return prevCan.apply(this,arguments);
};capped.__v138Caps=true;window.canSummonMore=capped;try{canSummonMore=capped}catch(_){} }
// Correct stale option labels and count maxima for Lv.4 and Lv.5+.
try{const originalUpdate=window.updateSummonCountOptions||window.updateSummonCountSelect;if(typeof originalUpdate==='function'){const g=function(){const out=originalUpdate.apply(this,arguments);const sel=document.getElementById('summon-monster-select'),cnt=document.getElementById('summon-count-select'),m=sel&&((window.MONSTER_TYPES||window.monsters||[])[Number(sel.value)]);if(m&&cnt){const who=Number(window.currentPlayer||1),used=Number(window.getSummonedCount?.(m.name,who)||0),global=Number(window.getSummonedCount?.(m.name,1)||0)+Number(window.getSummonedCount?.(m.name,2)||0);let max=Number(m.level)===4?Math.min(2,4-used):Number(m.level)>=5?Math.max(0,1-global):Math.max(1,Number(cnt.options?.length||1));if(max>0&&cnt.options.length>max){while(cnt.options.length>max)cnt.remove(cnt.options.length-1)}}return out};if(window.updateSummonCountOptions)window.updateSummonCountOptions=g;if(window.updateSummonCountSelect)window.updateSummonCountSelect=g}}catch(_){ }
// Version and audit marker
const v=document.querySelector('.version');if(v)v.textContent='ver. '+VERSION+' OPERATOR · 전투 로그·소환 제한·AI 방어 개선';
window.__v138Audit={version:VERSION,privateProfileHidden:true,diceBiasPublic:true,baseDefenseHeuristic:true};
})();
