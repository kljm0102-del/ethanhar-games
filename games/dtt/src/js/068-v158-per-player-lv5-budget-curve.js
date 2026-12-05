
(function(){
'use strict';
const VERSION='1.10.58';
const roster=window.MONSTER_TYPES||window.monsters||[];
function hist(name,player){try{return Math.max(0,Number(window.getSummonedCount?.(name,player)||0));}catch(_){return 0;}}
function globalUsed(name){try{return Number(window.__v157SummonLimitAudit?.globalUsed?.(name)||hist(name,1)+hist(name,2));}catch(_){return hist(name,1)+hist(name,2);}}
// Ensure every public legality query has the same Lv.5-per-player / Lv.6+-global policy.
const oldCan=window.canSummonMore;
function can(monster,count=1,player=(typeof currentPlayer!=='undefined'?currentPlayer:1)){
 const lv=Number(monster?.level),n=Number(count),who=Number(player);
 if(!monster||!Number.isInteger(n)||n<1||(who!==1&&who!==2))return false;
 if(lv===5)return n===1&&hist(monster.name,who)===0&&!window.__v214BannedNames?.includes(monster.name);
 if(lv>=6&&lv<=8)return n===1&&globalUsed(monster.name)===0&&!window.__v214BannedNames?.includes(monster.name);
 return typeof oldCan==='function'?oldCan.apply(this,arguments):false;
}
can.__v158Policy=true;window.canSummonMore=can;try{canSummonMore=can;}catch(_){}
const oldHas=window.hasBeenSummoned;
function has(monster,player=(typeof currentPlayer!=='undefined'?currentPlayer:1)){
 const lv=Number(monster?.level),who=Number(player);
 if(lv===5)return hist(monster.name,who)>0;
 if(lv>=6&&lv<=8)return globalUsed(monster.name)>0;
 return typeof oldHas==='function'?oldHas.apply(this,arguments):true;
}
window.hasBeenSummoned=has;try{hasBeenSummoned=has;}catch(_){}
// Keep the ordinary AI legal-option builder aligned with the explicit player argument (Lv.5 is per-player).
const oldLegal=window.getLegalSummonOptions||(typeof getLegalSummonOptions==='function'?getLegalSummonOptions:null);
if(typeof oldLegal==='function'&&!oldLegal.__v158Policy){const f=function(player,stars){const out=oldLegal.apply(this,arguments)||[];return out.filter(c=>{const m=c?.monster||c?.unit?.type||c?.unit;const n=Number(c?.count||c?.units?.length||1);return !m||can(m,n,Number(player)||1);});};f.__v158Policy=true;window.getLegalSummonOptions=f;try{getLegalSummonOptions=f;}catch(_){} }
// Fix the summon count selector's max count after legacy wrappers have run.
for(const key of ['updateSummonCountOptions','updateSummonCountSelect']){
 const old=window[key];if(typeof old!=='function'||old.__v158Policy)continue;
 const f=function(){const result=old.apply(this,arguments);try{
  const select=document.getElementById('summon-monster-select'),cnt=document.getElementById('summon-count-select');
  const m=select&&roster[Number(select.value)],who=Number(window.currentPlayer||1);
  if(m&&cnt){let max=Number(cnt.options?.length||1);if(Number(m.level)===5)max=hist(m.name,who)>0?0:1;else if(Number(m.level)>=6&&Number(m.level)<=8)max=globalUsed(m.name)>0?0:1;
   while(cnt.options.length>max)cnt.remove(cnt.options.length-1);
   if(max===0&&cnt.options.length===0){const op=document.createElement('option');op.value='1';op.textContent='이미 소환됨';op.disabled=true;cnt.appendChild(op);}
  }
 }catch(_){}return result;};f.__v158Policy=true;window[key]=f;try{if(key==='updateSummonCountOptions')updateSummonCountOptions=f;else updateSummonCountSelect=f;}catch(_){}
}
// Label Lv.5 as per-player availability and Lv.6+ as shared global availability.
try{const wrap=document.getElementById('v195-roster-compact');if(wrap)for(const card of wrap.querySelectorAll('.v195-roster-card')){const label=card.querySelector('.v195-roster-name')?.textContent||'';const m=roster.slice().sort((a,b)=>String(b.name||'').length-String(a.name||'').length).find(x=>label.includes(x.name));const status=card.querySelector('.v195-roster-status');if(m&&status&&Number(m.level)===5){const who=Number(window.currentPlayer||1);status.textContent=hist(m.name,who)>0?'내 소환 완료 · 1/1 · 추가 소환 불가':'내 소환 가능 · 0/1 (상대와 별도)';}}}catch(_){}
const rule=document.getElementById('v157-rulebook');if(rule){const p=rule.querySelector('p');if(p)p.textContent='밴되지 않고 일반 소환이 허용된 Lv.5 몬스터는 각 플레이어가 종별 경기당 1개체씩 소환할 수 있습니다. 상대가 먼저 소환했더라도 내 소환 기회는 남습니다. Lv.6~8은 양측 합산 종별 경기당 1개체만 가능하며, 사망해도 재소환할 수 없습니다. Lv.5 이상은 한 번에 1개체만 가능하고 무리 소환·수량 할인은 없습니다.';}
const log=document.getElementById('changelog-box');if(log&&!document.getElementById('v158-changelog')){const d=document.createElement('div');d.id='v158-changelog';d.style.cssText='padding:8px 0 12px;border-bottom:1px solid #334155';d.innerHTML='<b>ver. 1.10.58 · Lv.5 플레이어별 소환 + 고레벨 예산 곡선</b><br>• Lv.5는 각 플레이어당 종별 1회, Lv.6~8은 양측 합산 종별 1회로 분리했습니다. Lv.9 일반 소환 잠금 및 융합 전용 대군체 슬라임은 유지합니다.<br>• 예산 배율: Lv.1~5는 유지, Lv.6 3.32 / Lv.7 3.25 / Lv.8 3.22 / Lv.9 3.24. 6~8에서 완만히 내려가다가 9에서 아주 소폭 반등하는 U자형입니다.<br>• 불사조 서약기사는 ATK 6으로 낮췄습니다. 예산 재계산 후 HP가 8 미만이면 특옵 원가를 1 낮춰 HP 8에 가깝게 맞춥니다.';log.insertBefore(d,log.firstChild);}
const v=document.querySelector('.version');if(v)v.textContent='ver. '+VERSION+' · 레벨별 소환 정책·예산 곡선';document.title='브린홀트의 유희 · '+VERSION+' · 소환 정책·예산 곡선';
window.__v158Audit={version:VERSION,loaded:true,lv5PerPlayer:true,lv6PlusGlobal:true,multipliers:{1:4,2:4,3:3.7,4:3.5,5:3.4,6:3.32,7:3.25,8:3.22,9:3.24},phoenix:roster.find(m=>m.name==='불사조 서약기사')?{atk:roster.find(m=>m.name==='불사조 서약기사').atk,hp:roster.find(m=>m.name==='불사조 서약기사').hp,traitBudgetCost:roster.find(m=>m.name==='불사조 서약기사').traitBudgetCost}:null};
try{if(typeof updateSummonCountOptions==='function')updateSummonCountOptions();}catch(_){}
})();
