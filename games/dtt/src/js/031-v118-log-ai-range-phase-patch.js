
(function(){
'use strict';if(window.__v118PatchInstalled)return;window.__v118PatchInstalled=true;
const $=id=>document.getElementById(id);
// Long-range attacks are less reliable: adjacent un-moved attacks retain their existing accuracy.
try{const oldChance=window.v196HitChance;if(typeof oldChance==='function')window.v196HitChance=function(unit,distance,targetType=''){const d=Number(distance)||1;const baseRange=Math.max(1,Number(unit?.range||1));if(baseRange<=1)return 1;if(d===1&&!unit.hasMovedThisTurn)return 1;return .65;};}catch(e){console.warn('v118 range adjustment',e)}
// A translated display term; internal identifiers and rule logic remain unchanged.
const oldLog=window.logMessage;
function category(raw){
 if(/^\[(?:자원 굴림|자원 획득|자원 교환|자원 사용|AI 자원 판단)\]/.test(raw))return '자원 획득';
 if(/^\[(?:소환|AI 전술 소환)\]|\b소환:/.test(raw))return '소환';
 if(/^\[(?:길 생성|지형 확장|AI 전술 확장|AI 적극 확장)\]|연속 길 \d+칸 생성|길 \d+칸 생성/.test(raw))return '지형 확장';
 if(/^\[(?:길 파괴|지형 파괴|AI 전술 길 파괴|공성 파괴)/.test(raw)||/길 파괴/.test(raw))return '지형 파괴';
 if(/공격|피격|전투|영창|처치|쓰러졌|방어 공격|빗나감|피해/.test(raw))return '전투';
 return null;
}
window.logMessage=function(msg,type='sys'){
 let raw=String(msg??'').trim();
 // Hide internal AI strategy labels and scores; retain the concrete action.
 raw=raw.replace(/^\[AI 적극 확장\]\s*/,'').replace(/^\[AI 적극확장\]\s*/,'').replace(/^\[AI 전술 확장\]\s*/,'').replace(/^\[AI 판단\]\s*/,'');
 raw=raw.replace(/\s*[·•]\s*상대 위험·전력·자원·연결성 종합 점수 변화\s*-?\d+(?:\.\d+)?\s*$/,'').replace(/\s*[·•]\s*개척력 \d+개 사용(?=\s*[·•]|$)/g,'');
 raw=raw.replace(/\b스웜\b/g,'무리');
 // Convert the confusing base-fire already-used message into a clear combat event with details.
 if(/P[12] 본진은 이번 전투 턴의 방어 공격을 이미 사용했습니다/.test(raw)){
   const who=(raw.match(/P([12])/ )||[])[1]||'?';raw=`[전투] P${who} 본진의 방어 공격은 이번 전투 턴에 이미 사용했습니다. 자세히: 본진 방어 공격은 플레이어별 전투 턴당 1회이며, 이번 요청으로 추가 피해는 발생하지 않았습니다.`;
 }
 const cat=category(raw);
 // Clean routine AI chatter; do not remove actual action outcomes.
 if(/^\[P[12]\]\s*AI가 .*?(비교|검토|평가)합니다/.test(raw)||/^AI가 별·소환 조합/.test(raw)||/^\[AI 적극 확장\]/.test(raw))return;
 if(cat && !/^\[(?:전투|소환|자원 획득|자원 교환|자원 사용|지형 확장|지형 파괴)\]/.test(raw))raw=`[${cat}] ${raw}`;
 return oldLog.call(this,raw,type);
};
// AI scoring: give concrete summons more weight; penalize wasteful paths behind its own front line.
try{const oldScore=window.v19ScoreCandidate;if(typeof oldScore==='function')window.v19ScoreCandidate=function(cand,player,threatMaps){let score=oldScore.apply(this,arguments);const c=cand||{};const p=Number(player);if(c.type==='summon'){
 const level=Number(c.monster?.level||c.level||0),count=Math.max(1,Number(c.count||1));
 score+=level>=5?8:level>=3?6:level===2?4.5:3.5;
 if(count>=4&&level<=2)score+=Math.min(4,count*.65);
 }else if(c.type==='path'||c.type==='path2'||c.type==='expand'){
 const cells=Array.isArray(c.cells)?c.cells:[{r:c.r,c:c.c}];let penalty=0;
 for(const q of cells){const r=Number(q.r);if(!Number.isFinite(r))continue;const progress=p===2?r/9:(9-r)/9;if(progress<.32)penalty+=4.5;else if(progress<.48)penalty+=1.5;}
 score-=penalty;
 }else if(c.type==='destroy')score+=1.2;
 return score;};}catch(e){console.warn('v118 AI scoring',e)}
// Make the current step self-explanatory, without duplicating the P1/P2 turn banner.
function updatePhaseHint(){const st=window.v215State?.stage;const label=$('v215-stage-label');if(label){const map={roll:'① 자원 획득 페이즈',exchange:'② 자원 교환 페이즈',spend:'③ 자원 사용 페이즈',combat:'④ 전투 페이즈',selection:'선택 진행 중'};if(map[st])label.textContent=map[st];}
 const note=$('v215-resource-note');if(note&&st){const tips={roll:'소환력과 개척력을 굴려 이번 턴의 자원을 확보하세요.',exchange:'필요하면 소환력과 개척력을 교환하세요. 교환하지 않아도 다음 단계로 갈 수 있습니다.',spend:'소환·전개도 설치·길 생성 또는 파괴를 마친 뒤 전투를 시작하세요.',combat:'유닛을 이동·공격해 전선을 밀고, 행동이 끝나면 전투 단계를 종료하세요.'};if(tips[st])note.textContent=tips[st];}}
const oldUpdate=window.v215UpdateUI;if(typeof oldUpdate==='function')window.v215UpdateUI=function(){const x=oldUpdate.apply(this,arguments);updatePhaseHint();return x;};
const stage=$('v215-stage-label');if(stage&&typeof MutationObserver!=='undefined')new MutationObserver(updatePhaseHint).observe(stage,{childList:true,subtree:true,characterData:true});
const vb=document.querySelector('.version');if(vb)vb.textContent='ver. 1.10.18 OPERATOR';document.title=String(document.title||'브린홀트의 유희').replace(/v1\.10\.\d+/g,'v1.10.18').replace(/ver\.\s*1\.10\.\d+/gi,'ver. 1.10.18');
const ch=$('changelog-box');if(ch&&!$('v118-changelog-entry')){const e=document.createElement('div');e.id='v118-changelog-entry';e.style.cssText='padding:8px 0 12px;border-bottom:1px solid #334155';e.innerHTML='<b>ver. 1.10.18 · AI 자원 우선순위·전황 기록·명중률 조정</b><br>• 전황 기록에 자원 획득/교환/사용, 소환, 지형 확장/파괴, 전투 카테고리를 붙이고 내부 AI 점수·전략 수식은 숨깁니다.<br>• 스웜의 표시 용어를 ‘무리’로 바꿉니다. 본진 방어 공격을 이미 사용한 경우에도 전투 카테고리와 상세 사유를 표시합니다.<br>• 장거리 공격 명중률을 75%에서 65%로 낮췄습니다. 인접한 미이동 공격은 기존 규칙을 유지합니다.<br>• AI는 소환 행동의 가치를 높이고, 자기 진영 뒤쪽의 불필요한 길 확장에 감점을 줍니다. 길 파괴 후보에도 소폭의 전략 가치를 줍니다.<br>• 턴 안내판을 자원 획득 → 자원 교환 → 자원 사용 → 전투 페이즈로 구분합니다.';ch.insertBefore(e,ch.firstChild);}
})();
