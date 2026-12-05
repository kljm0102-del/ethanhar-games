
(function(){
'use strict';
const VERSION='1.10.51';
document.title='브린홀트의 유희 · v'+VERSION+' OPERATOR';
const badge=document.querySelector('.version');if(badge)badge.textContent='ver. '+VERSION+' OPERATOR · 효과음 음량·AI 재대결·소환 한도';
const $=id=>document.getElementById(id);
// Separate SFX volume from BGM. The slider changes synthesis gain live and leaves BGM untouched.
const sfxButton=$('sfx-toggle');
if(sfxButton&&!$('v151-sfx-volume-wrap')){
 const wrap=document.createElement('label');wrap.id='v151-sfx-volume-wrap';wrap.title='효과음 음량 (배경음악과 별도)';
 wrap.style.cssText='display:inline-flex;align-items:center;gap:5px;color:#cbd5e1;font-size:11px;white-space:nowrap;margin:0 4px;';
 wrap.innerHTML='효과음 <input id="v151-sfx-volume" type="range" min="0" max="200" step="5" value="100" style="width:82px;margin:0;vertical-align:middle" aria-label="효과음 음량"> <span id="v151-sfx-volume-label">100%</span>';
 sfxButton.insertAdjacentElement('afterend',wrap);
}
window.__v151SfxGain=1;
const slider=$('v151-sfx-volume');if(slider){slider.addEventListener('input',()=>{window.__v151SfxGain=Number(slider.value)/100;const l=$('v151-sfx-volume-label');if(l)l.textContent=slider.value+'%';});}
// Wrap the final active synthesis primitives; no BGM nodes are touched.
if(typeof window.sfxTone==='function'&&!window.sfxTone.__v151GainWrapped){const old=window.sfxTone;const f=function(ctx,frequency,offset,duration,wave='sine',volume=0.02,endFrequency=null){return old.call(this,ctx,frequency,offset,duration,wave,Math.max(0,Number(volume)||0)*(Number(window.__v151SfxGain)||0),endFrequency);};f.__v151GainWrapped=true;window.sfxTone=f;try{sfxTone=f}catch(_){}}
if(typeof window.sfxNoise==='function'&&!window.sfxNoise.__v151GainWrapped){const old=window.sfxNoise;const f=function(ctx,offset=0,duration=.07,volume=.007){return old.call(this,ctx,offset,duration,Math.max(0,Number(volume)||0)*(Number(window.__v151SfxGain)||0));};f.__v151GainWrapped=true;window.sfxNoise=f;try{sfxNoise=f}catch(_){}}
// Fix the AI-lab rematch: use the lab's own configuration, never the unrelated normal-game state.
function bindLabRematch(){
 const same=$('lab-restart-same');if(!same||same.dataset.v151Bound==='1')return;
 same.dataset.v151Bound='1';same.onclick=()=>{
  const lab=window.__operatorAILab;const cfg=lab?.config;if(!cfg)return;
  for(const n of [1,2]){const p=cfg.players?.[n];if(!p)continue;
   if($('lab-p'+n+'-difficulty'))$('lab-p'+n+'-difficulty').value=p.difficulty;
   if($('lab-p'+n+'-bias'))$('lab-p'+n+'-bias').value=p.bias;
   if($('lab-p'+n+'-stars'))$('lab-p'+n+'-stars').value=p.stars;
   if($('lab-p'+n+'-earth'))$('lab-p'+n+'-earth').value=p.earth;
  }
  if($('lab-delay'))$('lab-delay').value=String(cfg.delay);
  if($('lab-max-turns'))$('lab-max-turns').value=String(cfg.maxTurns);
  if($('lab-seed'))$('lab-seed').value=String(cfg.seed);
  const auto=$('lab-auto-seed');if(auto)auto.checked=false;
  const card=$('lab-result');if(card)card.innerHTML='';
  if(typeof window.operatorAiLabStartWatch==='function')window.operatorAiLabStartWatch();
  if(auto)auto.checked=true;
 };
 const diff=$('lab-restart-different');if(diff){diff.dataset.v151Bound='1';diff.onclick=()=>{const card=$('lab-result');if(card)card.innerHTML='';if(typeof window.operatorAiLabSetTab==='function')window.operatorAiLabSetTab('watch');const auto=$('lab-auto-seed');if(auto)auto.checked=true;const status=$('lab-status');if(status)status.textContent='P1/P2의 AI 난이도와 조건을 조정한 뒤 「AI 대국 시작」을 누르세요.';};}
}
const resultObserver=new MutationObserver(bindLabRematch);const result=$('lab-result');if(result)resultObserver.observe(result,{childList:true,subtree:true});bindLabRematch();
// Expose a visible note on the lab: species limits are per player for Lv.1-3, not a single global cap.
const labSubtitle=document.querySelector('#operator-ai-lab-screen .lab-subtitle');
if(labSubtitle&&!$('v151-summon-cap-note')){const n=document.createElement('div');n.id='v151-summon-cap-note';n.style.cssText='margin-top:5px;color:#fbbf24';n.textContent='소환 한도 확인: Lv.1 최대 5개체(스켈레톤 6), Lv.2 최대 4개체는 충전량·필드 한도 적용. Lv.3은 플레이어별 종당 경기 누적 4개체, Lv.4는 양측 합산 누적 3개체(한 번에 최대 2개체·동종 생존 중에만 보충·전멸 후 재소환 불가), Lv.5는 플레이어별 종당 1개체, Lv.6~8은 양측 합산 종당 1개체입니다. 일반 Lv.9는 직접 소환 잠금입니다. AI 실험실도 최종 소환 전에 다시 검사합니다.';labSubtitle.appendChild(n);}
window.__v151Audit={version:VERSION,sfxSlider:!!$('v151-sfx-volume'),labConfigSource:'__operatorAILab.config',summonGuardInserted:true};
})();
