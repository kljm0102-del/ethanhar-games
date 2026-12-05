
/* R23: display actual existing charges; no game choice data or apply logic is changed. */
(()=>{
 'use strict';
 const spec=Object.freeze({
  W15107:{prefix:'남은 위험을 직접 맡고 다음 점검을 약속한다',label:'준비 비용',both:true},
  S15307:{prefix:'비난을 막기 위해 자신의 금화로 일부 손실을 갚는다',label:'개인 금화',both:false}
 });
 const amount=e=>Number.isFinite(e?.gold)&&e.gold<0 ? -e.gold*(e.cor89Exact?1:COR89_FACTOR) : 0;
 function paint(){
  const id=state?.event, row=spec[id];
  if(screen!=='game'||!row||state.pending||state.combat||state.queuedRoll||cor227Finalizing||cor227EndingActive())return;
  const list=document.getElementById('choice-list');
  const valid=cor105Choices(EVENT_MAP[id]).filter(validChoice).find(c=>c.text.startsWith(row.prefix));
  if(!list||!valid)return;
  const nominal=amount(valid.ok);
  if(!nominal||row.both&&(valid.auto||amount(valid.no)!==nominal)||!row.both&&!valid.auto)return;
  const title=[...list.querySelectorAll('button.choice:not([disabled]) > b')].find(x=>x.textContent===valid.text);
  const button=title?.parentElement;if(!button||button.querySelector('.cor-r23-cost'))return;
  const available=Math.max(0,Number(state.gold)||0);
  const tail=available>=nominal?'':available>0?' · 현재 보유한 '+available+'G만 차감':' · 보유 금화가 없어 차감 없음';
  if(row.both)title.textContent=row.prefix;
  const hint=document.createElement('small');
  hint.className='cor227-cost-warning cor-r23-cost';
  hint.textContent=row.label+' '+nominal+'G'+tail+(row.both?' · 판정 성공·실패와 무관':' · 선택 즉시 적용');
  button.append(hint);
 }
 const previous=renderGame;
 renderGame=function(...args){const result=previous(...args);paint();return result;};
})();
