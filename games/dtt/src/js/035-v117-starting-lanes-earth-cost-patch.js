
(function(){
'use strict';
if(window.__v117PatchInstalled)return;window.__v117PatchInstalled=true;
const $=id=>document.getElementById(id);
const MINI_EARTH_COST=3, OFFICIAL_EARTH_COST=5;
// Base-front starting lanes: P2 D2/E2 and P1 D9/E9 in A1-H10 coordinates.
const oldInitBoard=window.initBoard;
if(typeof oldInitBoard==='function')window.initBoard=function(){
  const out=oldInitBoard.apply(this,arguments);
  for(const [owner,r,cols] of [[2,1,[3,4]],[1,8,[3,4]]]){
    for(const c of cols){const cell=window.board?.[r]?.[c] || (typeof board!=='undefined'?board[r]?.[c]:null);if(!cell)continue;
      cell.type='path';cell.createdBy=owner;cell.lastCreated=false;cell.fortified=false;cell.unbreakable=false;cell.isStartingPath=true;
    }
  }
  return out;
};
// Hard guard for both sides: filter AI candidates at the new earth costs.
const oldCandidates=window.v19GetActionCandidates||((typeof v19GetActionCandidates==='function')?v19GetActionCandidates:null);
if(typeof oldCandidates==='function'){
  const next=function(player){const p=Number(player)===1?(window.p1||(typeof p1!=='undefined'?p1:null)):(window.p2||(typeof p2!=='undefined'?p2:null));
    const list=oldCandidates.apply(this,arguments)||[];return list.filter(c=>{
      if(c?.type!=='summon')return true;const need=c.method==='net'?OFFICIAL_EARTH_COST:c.method==='mininet'?MINI_EARTH_COST:0;
      return Number(p?.earth||0)>=need;
    });
  };
  window.v19GetActionCandidates=next;try{v19GetActionCandidates=next;}catch(_){}
}
// Keep AI resource payment in sync with candidate selection.
const oldApply=window.v19ApplyAIAction||((typeof v19ApplyAIAction==='function')?v19ApplyAIAction:null);
if(typeof oldApply==='function'){
  const nextApply=function(cand){if(cand?.type==='summon'&&window.v215State){window.v215State.pendingSummonEarth=cand.method==='net'?OFFICIAL_EARTH_COST:cand.method==='mininet'?MINI_EARTH_COST:0;}
    return oldApply.apply(this,arguments);
  };
  window.v19ApplyAIAction=nextApply;try{v19ApplyAIAction=nextApply;}catch(_){}
}
// Keep any already-rendered method choices and rule copy in sync with the new costs.
function fixMethodLabels(){const sel=$('summon-method-select');if(sel){for(const o of sel.options){if(o.value==='mininet')o.textContent='간이전개도 소환 (개척력 4)';if(o.value==='net')o.textContent='정식 전개도 소환 (개척력 5)';}}
  const info=$('summon-resource-info');if(info)info.dataset.netEarthCosts='mini:4,official:5';}
const oldOpenSummon=window.openSummonModal;if(typeof oldOpenSummon==='function')window.openSummonModal=function(){const out=oldOpenSummon.apply(this,arguments);setTimeout(fixMethodLabels,0);setTimeout(fixMethodLabels,40);return out;};
const oldMethods=window.updateSummonMethodOptions;if(typeof oldMethods==='function')window.updateSummonMethodOptions=function(){const out=oldMethods.apply(this,arguments);fixMethodLabels();return out;};
const oldPreview=window.updateSummonCostPreview;if(typeof oldPreview==='function')window.updateSummonCostPreview=function(){const out=oldPreview.apply(this,arguments);fixMethodLabels();return out;};
// The existing v215 method confirmation has been edited to charge 3/5 earth; add an explicit current-rule section.
const oldRules=window.openRulebook;if(typeof oldRules==='function')window.openRulebook=function(){const out=oldRules.apply(this,arguments);setTimeout(()=>{const body=$('rulebook-content');if(!body)return;['v1109-current-rules','v114-current-rules','v115-current-rules','v116-current-rules'].forEach(id=>$(id)?.remove());let sec=$('v117-current-rules');if(!sec){sec=document.createElement('section');sec.id='v117-current-rules';body.appendChild(sec);}sec.innerHTML='<hr><h3 style="color:#fde68a">현재 규칙 · v1.10.17</h3><p>• 경기 시작 시 P1 본진 앞 D9·E9, P2 본진 앞 D2·E2에 각 2칸의 시작 길이 있습니다. 다른 길과 같은 방식으로 사용할 수 있습니다.</p><p>• 간이 전개도는 4칸이며 개척력 4개, 정식 전개도는 6칸이며 개척력 5개를 사용합니다. 앵커 및 기존 길 재사용 금지 등 기존 배치 조건은 그대로입니다.</p><p>• 길 파괴는 기존 개척력 비용과 대기 규칙을 유지합니다. 전개도 소환 자체가 길 파괴 대기를 늘리지는 않습니다.</p></section>';},0);return out;};
const title=document.querySelector('.version');if(title)title.textContent='ver. 1.10.18 OPERATOR';
document.title=String(document.title||'브린홀트의 유희').replace(/v1\.10\.\d+/g,'v1.10.18').replace(/ver\.\s*1\.10\.\d+/gi,'ver. 1.10.18');
const ch=$('changelog-box');if(ch&&!$('v117-changelog-entry')){const e=document.createElement('div');e.id='v117-changelog-entry';e.style.cssText='padding:8px 0 12px;border-bottom:1px solid #334155';e.innerHTML='<b>ver. 1.10.17 · 시작 길 4칸·전개도 개척력 비용 재조정</b><br>• 경기 시작 시 P1 D9/E9, P2 D2/E2에 길 2칸씩 제공합니다. 초반 러시/저레벨 운영이 길 생성 자원에 막히는 문제를 완화합니다.<br>• 간이 전개도(4칸) 개척력 비용을 2→3, 정식 전개도(6칸) 비용을 4→5로 인상했습니다. 사람/AI의 후보 선택, 실제 차감, 표시 문구를 함께 수정했습니다.<br>• 길 파괴 비용과 대기는 유지했습니다. 전개도 설치에 별도 파괴 대기 페널티는 추가하지 않습니다.';ch.insertBefore(e,ch.firstChild);}
// Update only the active current rules in DOM; historical release notes remain as historical records.
const priorLog=window.logMessage;if(typeof priorLog==='function')window.logMessage=function(msg,type){return priorLog.call(this,String(msg??'').replace(/v1\.10\.16/g,'v1.10.17'),type);};
})();
