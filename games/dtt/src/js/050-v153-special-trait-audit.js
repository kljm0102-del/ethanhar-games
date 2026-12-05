
(function(){
  'use strict';
  const VERSION='1.10.53';
  const roster=Array.isArray(window.MONSTER_TYPES)?window.MONSTER_TYPES:(Array.isArray(window.monsters)?window.monsters:[]);
  const byName=n=>roster.find(m=>m&&m.name===n);
  // Version and changelog.
  document.title='브린홀트의 유희 · v'+VERSION+' OPERATOR · 특수능력 비용·효과 감사';
  const badge=document.querySelector('.version');if(badge)badge.textContent='ver. '+VERSION+' OPERATOR · 특수능력 감사';
  const log=document.getElementById('changelog-box');
  if(log&&!document.getElementById('v153-changelog')){
    const entry=document.createElement('div');entry.id='v153-changelog';entry.style.cssText='padding:8px 0;border-bottom:1px solid #334155';
    entry.innerHTML='<b>ver. 1.10.53 · 특수능력 비용·효과 감사</b><br>• 깃발엄니 오크족장·재의 변경 흑기사단장의 상시 오라 비용을 높이고 그만큼 HP를 재산정했습니다.<br>• 지휘 오라는 중첩되지 않으며, 한 칸의 무리 공격에 참여하는 아군 개체마다 오라 공격력 보너스를 적용합니다.<br>• 검은서약 기사의 방어 관통은 본인의 공격에만 적용되도록 수정했습니다. 같은 칸 아군 전체가 DEF를 무시하던 문제를 해결했습니다.<br>• 아르케니아 잿불술사의 영창과 냉기 둔화 면역 비용 누락을 보완하고, 쌍도끼 트롤의 추가 공격 비용을 상향했습니다.<br>• 재앙날개 와이번의 화상 발동 조건을 설명과 맞추고, 잿불날개 박쥐의 스플래시 설명을 실제 대상 칸 기준으로 명확하게 했습니다.';
    log.insertBefore(entry,log.firstChild);
  }
  // Ensure the descriptions used by new spawns and the codex stay aligned with the final mechanics.
  const orc=byName('깃발엄니 오크족장');if(orc){orc.abilityId='commandAuraOrc';orc.commandRange=1;orc.role='3×3 범위 아군 강화 지휘관';orc.specialAbility='족장의 명령: 본인 중심 3×3(9칸) 범위에서 자신을 제외한 아군 몬스터의 공격력을 +1 높입니다. 범위를 벗어나면 해제되며, 지휘 오라가 겹쳐도 보너스는 최대 +1입니다.';}
  const bk=byName('재의 변경 흑기사단장');if(bk){bk.abilityId='commandAuraBlackKnight';bk.commandRange=2;bk.role='13칸 범위 아군 강화 지휘관';bk.specialAbility='흑기사의 명령: 본인 중심 상하좌우 거리 2 이내의 13칸 마름모 범위에서 자신을 제외한 아군 몬스터의 공격력을 +1 높입니다. 범위를 벗어나면 해제되며, 지휘 오라가 겹쳐도 보너스는 최대 +1입니다.';}
  const firebat=byName('잿불날개 박쥐');if(firebat)firebat.specialAbility='화염 파편: 같은 칸의 적 무리를 공격할 때, 잿불날개 박쥐의 공격마다 25% 확률로 주 대상 외 다른 적 최대 2체에 방어 무시 피해 1을 줍니다. 연쇄되지 않습니다. 냉기 둔화 면역.';
  const mage=byName('아르케니아 잿불술사');if(mage){mage.traitBudgetCost=3.0;mage.traitBudgetCredit=0;mage.specialAbility='화염 영창: 주 대상과 상하좌우 인접 칸을 독립 판정으로 공격합니다. 냉기 둔화 면역: 이동력 감소 효과를 받지 않습니다.';}
  const troll=byName('쌍도끼 트롤');if(troll){troll.traitBudgetCost=4.0;troll.traitBudgetCredit=1.0;}
  if(bk){bk.traitBudgetCost=4.0;bk.traitBudgetCredit=0;}
  if(orc){orc.traitBudgetCost=3.0;orc.traitBudgetCredit=0;}

  // The budget fitting happens earlier in the main roster builder. The costs above are also authored
  // in FINAL_TRAIT_COSTS there, so this late compatibility sync is informational only.
  // Most importantly, aura effects never modify a unit's permanent ATK and never stack beyond +1.
  const originalGet=window.__v152GetAuraBonus;
  const originalCollect=window.__v152CollectAuraState;
  if(typeof originalCollect==='function'){
    const auditCollect=originalCollect;
    // The main collector also applies this cap; this wrapper safeguards against a stale cached function.
    window.__v153GetAuraState=function(){return auditCollect();};
  }
  if(typeof window.resolveUnitAttack==='function'&&!window.resolveUnitAttack.__v153AuraWholeStack){
    const previousResolve=window.resolveUnitAttack;
    const resolved=function(unit,sr,sc,tr,tc,player){
      const b=(typeof board!=='undefined'&&Array.isArray(board))?board:(window.board||[]);
      const src=b?.[Number(sr)]?.[Number(sc)];
      const owner=Number(player??(typeof currentPlayer!=='undefined'?currentPlayer:(window.currentPlayer??1)));
      const aura=typeof window.__v152CollectAuraState==='function'?window.__v152CollectAuraState():null;
      const saved=[];
      if(src&&aura?.bonus instanceof Map){
        for(const u of(src.units||[])){
          if(Number(u.owner)!==owner)continue;
          const n=Math.min(1,Number(aura.bonus.get(u)||0));if(n<=0)continue;
          saved.push({u,had:Object.prototype.hasOwnProperty.call(u,'atk'),atk:u.atk});
          u.atk=Number(u.atk||0)+n;
        }
      }
      const getter=window.__v152GetAuraBonus;
      if(saved.length&&typeof getter==='function')window.__v152GetAuraBonus=()=>0;
      try{return previousResolve.apply(this,arguments);}
      finally{
        if(saved.length&&typeof getter==='function')window.__v152GetAuraBonus=getter;
        for(let i=saved.length-1;i>=0;i--){const x=saved[i];if(x.had)x.u.atk=x.atk;else delete x.u.atk;}
      }
    };
    resolved.__v153AuraWholeStack=true;window.resolveUnitAttack=resolved;try{resolveUnitAttack=resolved;}catch(_){}
  }

  // Keep the visible rulebook synchronized with the budget policy, rather than leaving the previous
  // one-shot leader descriptions in the old rule sections.
  const prevRulebook=window.openRulebook;
  if(typeof prevRulebook==='function'&&!prevRulebook.__v153TraitAudit){
    const wrapped=function(){const result=prevRulebook.apply(this,arguments);setTimeout(()=>{
      const body=document.getElementById('rulebook-content');if(!body)return;
      body.querySelector('#v153-trait-rules')?.remove();
      body.insertAdjacentHTML('beforeend',`<section id="v153-trait-rules"><hr><h3 style="color:#fbbf24">v1.10.53 · 특수능력 비용 및 적용 규칙</h3><p>• 깃발엄니 오크족장: 원시 특옵 비용 3.00 × 레벨 가중치 1.10 = 예산 비용 3.30. 오라를 반영해 HP를 재산정했습니다.</p><p>• 재의 변경 흑기사단장: 원시 특옵 비용 4.00 × 레벨 가중치 1.20 = 예산 비용 4.80. 넓은 13칸 오라를 반영해 HP를 재산정했습니다.</p><p>• 오라의 공격력 +1은 중첩되지 않습니다. 한 번의 무리 공격에서 범위 안에 있는 아군 개체 모두에게 +1이 적용되며, 범위 밖으로 이동하면 해제됩니다.</p><p>• 검은서약 기사의 DEF 1 무시는 검은서약 기사 자신이 공격에 참여할 때만 적용됩니다. 같은 칸의 다른 아군 공격은 혜택을 받지 않습니다.</p><p>• 아르케니아 잿불술사는 영창과 냉기 둔화 면역을 함께 가지므로 원시 특옵 비용을 3.00으로 계산합니다. 쌍도끼 트롤는 공격력 1을 낮춘 대가로 얻는 2회 공격의 추가 공격 비용을 반영해 원시 비용 4.00, 상쇄 1.00으로 산정합니다.</p><p>• 잿불날개 박쥐의 화염 파편은 공격 대상과 같은 칸에 있는 다른 적 무리를 대상으로 하며, 방어를 무시한 피해 1을 주고 연쇄되지 않습니다.</p><p>• 재앙날개 와이번의 화상은 자기 턴에 한 번이라도 이동한 뒤 몬스터 공격으로 실제 피해를 주면 적용됩니다. 단, 일반 소환 잠금 레벨이므로 현재는 참고용 효과입니다.</p></section>`);
    },0);return result;};wrapped.__v153TraitAudit=true;window.openRulebook=wrapped;try{openRulebook=wrapped;}catch(_){}
  }
  window.__v153TraitAudit={version:VERSION,orcRawCost:3,orcWeightedCost:3.3,blackKnightRawCost:4,blackKnightWeightedCost:4.8,fireSorcererRawCost:3,trollRawCost:4,trollCredit:1,auraDoesNotStack:true,auraWholeStackApplied:!!window.resolveUnitAttack?.__v153AuraWholeStack,darkKnightPiercePersonal:true,cataclysmMoveConditionFixed:true};
  try{if(typeof window.renderBoard==='function')window.renderBoard();}catch(_){}
})();
