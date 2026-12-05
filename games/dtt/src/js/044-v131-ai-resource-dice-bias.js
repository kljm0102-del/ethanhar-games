
(function(){
  'use strict';
  const VERSION='1.10.33';
  const root=document.getElementById('ai-select-modal');
  const order=document.getElementById('player-order-select');
  if(root&&order&&!document.getElementById('v131-ai-dice-bias-wrap')){
    const wrap=document.createElement('div');
    wrap.id='v131-ai-dice-bias-wrap';
    wrap.style.cssText='margin:10px 0 12px;padding:10px;text-align:left;background:#111827;border:1px solid #475569;border-radius:9px;';
    wrap.innerHTML=`<label for="v131-ai-dice-bias" style="display:block;color:#e2e8f0;font-size:13px;font-weight:700;margin-bottom:5px;">AI 자원 주사위 보정</label>
      <select id="v131-ai-dice-bias" aria-describedby="v131-ai-dice-bias-note" style="width:100%;padding:10px;border-radius:7px;background:#0f172a;color:#f8fafc;border:1px solid #475569;margin-bottom:6px;">
        <option value="off" selected>사용 안 함 · 기본 확률</option>
        <option value="small">소폭 · 약간 유리한 자원 운</option>
        <option value="large">대폭 · 더 유리한 자원 운</option>
      </select>
      <p id="v131-ai-dice-bias-note" style="margin:0;color:#94a3b8;font-size:12px;line-height:1.45;">노말·하드 AI에 같은 보정 확률로 적용됩니다. 난이도 차이는 AI의 전략과 플레이스타일로 구분합니다. 이지와 인간 플레이어는 균등 확률을 유지합니다. 상세 확률은 화면에 표시하지 않습니다.</p>`;
    order.insertAdjacentElement('afterend',wrap);
  }
  const select=document.getElementById('v131-ai-dice-bias');
  window.__v131AIResourceDiceBias={mode:select?.value||'off'};
  if(select&&!select.dataset.v131Bound){
    select.dataset.v131Bound='1';
    select.addEventListener('change',()=>{window.__v131AIResourceDiceBias.mode=select.value;});
  }
  // 보정 수치는 화면에 표시하지 않고, 강도만 선택하게 한다.
  // 노말·하드는 같은 분포를 사용하며, 난이도 차이는 AI 전략/플레이스타일로 만든다.
  // 소폭: 눈1에서 3.333...%p와 눈2에서 1.666...%p를 눈3으로 이동(눈3 약 38.33%).
  // 대폭: 이동량 2배(눈3 약 43.33%). 인간 플레이어와 이지 AI는 균등 확률이다.
  window.v131RollResourceDie=function(difficulty,mode,isAIRoller){
    if(!isAIRoller||!['small','large'].includes(String(mode||'off'))||!['normal','hard'].includes(String(difficulty||'')))
      return 1+Math.floor(Math.random()*3);
    const scale=mode==='large'?2:1;
    const p1=1/3-(1/30)*scale;
    const p2=1/3-(1/60)*scale;
    const r=Math.random();
    if(r<p1)return 1;
    if(r<p1+p2)return 2;
    return 3;
  };
  // Wrap game launch after all prior startGame wrappers so the chosen setting is visible in the match log.
  const oldStart=window.startGame;
  if(typeof oldStart==='function'&&!oldStart.__v131Wrapped){
    const wrapped=function(vsAI,diff){
      const chosen=document.getElementById('v131-ai-dice-bias')?.value||window.__v131AIResourceDiceBias?.mode||'off';
      window.__v131AIResourceDiceBias={mode:chosen};
      const result=oldStart.apply(this,arguments);
      if(vsAI&&chosen!=='off')setTimeout(()=>{try{if(typeof window.logMessage==='function')window.logMessage(`[AI 자원 주사위 보정] ${chosen==='small'?'소폭':'대폭'} 설정 적용 `,'sys');else if(typeof logMessage==='function')logMessage(`[AI 자원 주사위 보정] ${chosen==='small'?'소폭':'대폭'} 설정 적용 `,'sys');}catch(_){}},0);
      return result;
    };
    wrapped.__v131Wrapped=true;
    window.startGame=wrapped;
    try{startGame=wrapped;}catch(_){}
  }
  // Version and menu changelog.
  document.title=document.title.replace(/1\.10\.\d+/g,VERSION);
  const ver=document.querySelector('.version');if(ver)ver.textContent=`ver. ${VERSION} OPERATOR (AI 자원 주사위 보정 옵션)`;
  const h=document.querySelector('h1');if(h)h.innerHTML=h.innerHTML.replace(/1\.10\.\d+/g,VERSION);
  const log=document.getElementById('changelog-box');
  if(log&&!document.getElementById('v131-changelog')){
    const item=document.createElement('div');item.id='v131-changelog';item.style.cssText='padding:8px 0 12px;border-bottom:1px solid #334155';
    item.innerHTML='<b>ver. 1.10.33 · AI 자원 주사위 보정과 난이도 분리</b><br>• 사용 안 함/소폭/대폭 선택은 유지하며, 노말·하드는 같은 확률 분포를 사용합니다.<br>• 눈3 확률은 소폭 약 38.33%, 대폭 약 43.33%이며 50%를 넘지 않습니다. 인간 플레이어와 이지 AI는 균등 확률입니다.<br>• 노말·하드 차이는 확률 보정이 아닌 AI 전략과 플레이스타일로 구분합니다. 실제 승률·체감 난이도 테스트는 별도입니다.';
    log.insertBefore(item,log.firstChild);
  }
})();
