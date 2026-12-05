
(function(){
'use strict';
// v1.10.30: randomized strategic archetypes modify summon preferences, never legal rules or combat math.
const VERSION='1.10.30';
const state=window.__v130AIProfile={profile:null,matchId:0};
const profiles={
  swarm:{label:'저비용 압박형',levels:{1:1.22,2:1.24,3:1.12,4:1.02,5:0.92,6:0.82,7:0.72,8:0.65,9:0.60},role:{swarm:1.15,range:1.03,defense:0.92}},
  balanced:{label:'균형 전개형',levels:{1:1.02,2:1.04,3:1.08,4:1.08,5:1.08,6:1.10,7:1.08,8:1.04,9:1},role:{swarm:1,range:1.08,defense:1.08}},
  elite:{label:'고급 전력 중심형',levels:{1:0.76,2:0.82,3:0.92,4:0.98,5:1.00,6:1.20,7:1.25,8:1.30,9:1},role:{swarm:0.88,range:1.10,defense:1.12}},
  counter:{label:'상대 대응형',levels:{1:0.95,2:0.98,3:1.05,4:1.08,5:1.10,6:1.12,7:1.12,8:1.10,9:1},role:{swarm:0.94,range:1.10,defense:1.12}},
};
function profileForRoll(r){
  const n=Math.max(0,Math.min(0.999999999,Number(r)||0));
  const common=n;
  return common<0.25?'swarm':common<0.50?'balanced':common<0.75?'elite':'counter';
}
function pickProfile(diff){ return profileForRoll(Math.random()); }
function inferRole(m){
 const t=[m?.role,m?.specialAbility,m?.description,m?.name].filter(Boolean).join(' ').toLowerCase();
 if(/무리|스웜|분대|소환 수|다수|떼/.test(t))return 'swarm';
 if(/사거리|원거리|궁수|저격|투석|공성|마법|영창/.test(t)||Number(m?.range)>=3)return 'range';
 if(/방어|수호|호위|회복|보호|반격|도발|방패/.test(t)||Number(m?.def)>=2)return 'defense';
 return 'other';
}
const oldStart=window.startGame;
if(typeof oldStart==='function')window.startGame=function(vsAI,diff){
 state.matchId++; state.profile=vsAI?pickProfile(diff||'normal'):null;
 window.__v130AIProfileName=state.profile;
 const ret=oldStart.apply(this,arguments);
 if(vsAI&&state.profile)try{if(typeof logMessage==='function')logMessage(`[AI 전술 성향] 이번 대국의 주력 성향은 ‘${profiles[state.profile].label}’입니다. 같은 난이도에서도 소환 구성이 달라질 수 있습니다.`,2);}catch(_){ }
 return ret;
};try{startGame=window.startGame;}catch(_){}
const oldCandidates=window.v19GetActionCandidates;
if(typeof oldCandidates==='function')window.v19GetActionCandidates=function(player,threatMaps){
 const arr=oldCandidates.apply(this,arguments)||[];
 if(!window.__qaCPU(player)||!window.__v130AIProfileName||!(typeof isAI!=='undefined'&&isAI))return arr;
 const p=profiles[window.__v130AIProfileName]||profiles.balanced;
 for(const c of arr){
  if(c?.type!=='summon'||!c.monster)continue;
  const m=c.monster,lv=Math.max(1,Math.min(9,Number(m.level)||1));
  const base=Number(c.score)||0,role=inferRole(m),roleFactor=p.role[role]||1;
  // Multiplicative preference is intentionally capped so it changes composition without erasing tactical placement value.
  const factor=p.levels[lv]*roleFactor;
  c.score=base*factor;
  c.aiArchetype=window.__v130AIProfileName;
 }
 return arr;
};try{v19GetActionCandidates=window.v19GetActionCandidates;}catch(_){}
// Update visible operator version only; this does not change gameplay rules.
const ver=document.querySelector('.version');if(ver)ver.textContent='ver. '+VERSION+' OPERATOR (AI 프로필 실험)';
if(document.title)document.title=document.title.replace(/1\.10\.\d+/g,VERSION);
const log=document.getElementById('changelog-box');if(log&&!document.getElementById('v130-changelog')){const d=document.createElement('div');d.id='v130-changelog';d.style.cssText='padding:8px 0;border-bottom:1px solid #334155';d.innerHTML='<b>ver. 1.10.30 · AI 주력 전술 성향 실험</b><br>• AI 대전마다 저비용 압박형/균형 전개형/고급 전력 중심형/상대 대응형 중 하나를 선택해 소환 후보 점수를 조정합니다.<br>• 소환 제한, 비용, 전투 수치와 승리 조건은 변경하지 않습니다. 난이도별 성향 분포는 다르며 같은 난이도에서도 구성이 달라집니다.<br>• 특수능력은 키워드 기반의 거친 역할 분류만 소환 선호도에 반영합니다. 실제 효과의 전술적 이해를 완성했다고 간주하지 않으며, 전투 단계의 개별 능력 활용은 별도 검증이 필요합니다.';log.insertBefore(d,log.firstChild);}
})();
