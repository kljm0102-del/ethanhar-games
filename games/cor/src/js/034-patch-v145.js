
/* COR v0.0.145 — direct, source-grounded encounter risk guidance.
 * Keeps the approved pre-battle decision+optional dice+automatic battle intact.
 * Adds no scouting or predictive probability; only current HP, charges,
 * post-defeat cost, and the displayed area's existing risk are presented.
 */
const COR139_LOW_HEALTH_RATIO=0.4;
function cor139DangerNote(){
 if(!state)return null;
 const hp=Number(state.hp||0),cap=Math.max(1,Number(state.maxHp||1));
 const lives=cor137Rescues();
 const weak=hp<=Math.ceil(cap*COR139_LOW_HEALTH_RATIO);
 if(!weak&&lives>0)return null;
 const notes=[];
 if(weak)notes.push('몸이 무겁고 상처가 아프다. 더 싸우면 일어서지 못할 수도 있다.');
 if(!lives)notes.push('이번에 쓰러지면 살아 돌아올 가능성을 기대하기 어렵다.');
 else if(weak)notes.push('가까스로 살아남더라도 짐과 금화를 잃을 수 있다.');
 return notes.join(' ');
}
const cor139BeforeDecision=cor137RenderDecision;
cor137RenderDecision=function(){
 cor139BeforeDecision();
 if(!cor137Encounter())return;
 const list=$('choice-list');
 if(!list)return;
 const heading=list.querySelector('.cor-battle-box');
 const caution=cor139DangerNote();
 if(caution){
  const msg=document.createElement('div');msg.className='muted-box';
  msg.textContent=caution;
  if(heading)heading.after(msg);else list.prepend(msg);
 }
};
const cor139BeforeHub=cor16RenderHub;
cor16RenderHub=function(list){
 cor139BeforeHub(list);
 if(!state||state.event!=='V100')return;
 const loc=cor16Where(),note=cor139DangerNote();
 if(!note||(loc.risk||0)<1)return;
 const explore=[...list.querySelectorAll('button')].find(b=>(b.innerText||'').includes('길과 숲을 탐험한다'));
 if(!explore)return;
 const span=explore.querySelector('span');
 if(span)span.textContent+=' · 부상이 깊다면 더 나아가기 전에 몸을 추스르는 편이 낫다.';
};
window.__COR139_QA__=()=>({version:VERSION,lowHpRatio:COR139_LOW_HEALTH_RATIO,hp:state?.hp||null,maxHp:state?.maxHp||null,rescues:state?cor137Rescues():null,danger:cor139DangerNote(),audit:audit()});

