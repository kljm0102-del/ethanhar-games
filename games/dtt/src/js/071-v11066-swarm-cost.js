
// v1.10.66: align Lv.4 two-unit swarm price with the established swarm concept (base 8 -> 7).
(function(){
  const priorCost=window.calculateSummonCost || (typeof calculateSummonCost==='function'?calculateSummonCost:null);
  if(typeof priorCost==='function'){
    const alignedCost=function(monster,count){
      const n=Number(count);
      if(monster && Number(monster.level)===4 && n===2) return Math.max(1,Number(monster.cost||4)*2-1);
      return priorCost.apply(this,arguments);
    };
    alignedCost.__v11066Lv4Discount=true;window.calculateSummonCost=alignedCost;
    try{calculateSummonCost=alignedCost;}catch(_){}
  }
  const oldCount=window.updateSummonCountOptions || (typeof updateSummonCountOptions==='function'?updateSummonCountOptions:null);
  if(typeof oldCount==='function'){
    const countFix=function(){const result=oldCount.apply(this,arguments);try{
      const select=document.getElementById('summon-monster-select'),count=document.getElementById('summon-count-select');
      const roster=typeof MONSTER_TYPES!=='undefined'?MONSTER_TYPES:(window.MONSTER_TYPES||[]);const m=select&&select.value!==''?roster[Number(select.value)]:null;
      if(m&&Number(m.level)===4&&count)for(const o of Array.from(count.options)){if(Number(o.value)===2)o.textContent='2마리 (⭐7 · 별 1개 할인)';}
    }catch(_){}return result;};window.updateSummonCountOptions=countFix;try{updateSummonCountOptions=countFix;}catch(_){}
  }
  const oldPreview=window.updateSummonCostPreview || (typeof updateSummonCostPreview==='function'?updateSummonCostPreview:null);
  if(typeof oldPreview==='function'){
    const previewFix=function(){const result=oldPreview.apply(this,arguments);try{
      const select=document.getElementById('summon-monster-select'),count=document.getElementById('summon-count-select'),preview=document.getElementById('summon-cost-preview');
      const roster=typeof MONSTER_TYPES!=='undefined'?MONSTER_TYPES:(window.MONSTER_TYPES||[]);const m=select&&select.value!==''?roster[Number(select.value)]:null;
      if(m&&Number(m.level)===4&&Number(count?.value||1)===2&&preview)preview.innerHTML='Lv.4 두 마리 무리 소환: ⭐7 (기본 합계 ⭐8에서 ⭐1 할인).';
    }catch(_){}return result;};window.updateSummonCostPreview=previewFix;try{updateSummonCostPreview=previewFix;}catch(_){}
  }
  const box=document.getElementById('changelog-box');
  if(box&&!document.getElementById('v11066-changelog-entry')){
    const entry=document.createElement('div');entry.id='v11066-changelog-entry';entry.style.cssText='padding:8px 0 12px;border-bottom:1px solid #334155';
    entry.innerHTML='<b>ver. 1.10.66 · Lv.4 무리 소환 할인 정합화</b><br>• Lv.4 몬스터 2마리를 한 번에 소환하면 기본 합계에서 별 1개를 할인합니다(일반 기본가 ⭐8→⭐7). 1마리 소환 비용과 누적 소환 한도는 그대로입니다.<br>• 룰북·소환창 안내 문구를 현행 비용 계산과 일치시켰습니다.';
    box.insertBefore(entry,box.firstChild);
  }
  document.title='브린홀트의 유희 · v1.10.66 · Lv.4 무리 소환 할인';
  const version=document.querySelector('.version');if(version)version.textContent='ver. 1.10.66 · Lv.4 무리 소환 할인';
  const heading=document.querySelector('h1');if(heading)heading.innerHTML=heading.innerHTML.replace(/1\.10\.\d+/g,'1.10.66');
})();
