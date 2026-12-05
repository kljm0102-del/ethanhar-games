
// v1.10.68 correction: ordinary cost ceiling means strictly greater than 8 is disallowed; costs of 8 remain valid.
(function(){
  'use strict';
  const roster=(typeof MONSTER_TYPES!=='undefined'&&Array.isArray(MONSTER_TYPES))?MONSTER_TYPES:(window.MONSTER_TYPES||[]);
  // Restore costs accidentally lowered in v1.10.67.
  for(const m of roster){
    if(!m)continue;
    if(Number(m.level)===8)m.cost=8;
    if(m.v11067Renamed || m.name==='차원문 거신'){
      m.name='차원문 거신';m.icon='🌀';
      m.hp=12;m.maxHp=12;m.atk=5;m.def=2;m.move=2;m.range=1;m.cost=9;
      m.coldImmune=true;
      m.role='차원 방벽 · 둔화 면역 탱커형 최상위 수호자';
      m.description='거울의 틈과 룬의 경계를 지켜 내는 차원 수호자';
      m.specialAbility='차원 방벽: 적 몬스터의 직접 공격으로 경기 중 처음 HP 피해를 받을 때 피해를 2 줄입니다(최소 0). 발동 후 방벽은 소모됩니다. 본진 공격·상태/지속 피해에는 발동하지 않습니다. 모든 둔화 효과 면역: 냉기, 늪, 저주 등 이동력 감소·둔화 효과를 받지 않습니다.';
      m.abilityId='dimensionalWard';m.traitBudgetCost=2.5;m.traitBudgetCredit=0;m.v11068Gatekeeper=true;
    }
  }
  const prior=window.calculateSummonCost||(typeof calculateSummonCost==='function'?calculateSummonCost:null);
  if(typeof prior==='function'){
    const corrected=function(monster,count){
      const n=Number(count);
      if(monster&&Number(monster.level)===4){if(n===1)return 4;if(n===2)return 7;if(n===3)return 10;if(n>3)return Infinity;}
      if(monster&&Number(monster.level)===3&&n===3)return 8;
      if(monster&&Number(monster.level)===8&&n===1)return 8;
      return prior.apply(this,arguments);
    };
    corrected.__v11068CostRollback=true;window.calculateSummonCost=corrected;try{calculateSummonCost=corrected;}catch(_){}
  }
  // Update current rulebook text without altering historical changelog entries.
  const oldOpen=window.openRulebook||(typeof openRulebook==='function'?openRulebook:null);
  if(typeof oldOpen==='function'){
    const wrapped=function(){const out=oldOpen.apply(this,arguments);try{
      const content=document.querySelector('#rulebook-content, .rulebook-content, [id*="rulebook"] .modal-body');
      if(content){
        content.innerHTML=content.innerHTML.replace(/Lv\.3 3마리 비용을 ⭐8에서 ⭐7로 조정했습니다/g,'Lv.3 3마리 소환 비용은 ⭐8을 유지합니다')
          .replace(/Lv\.8 단일 소환 비용도 ⭐8에서 ⭐7로 조정했습니다/g,'Lv.8 단일 소환 비용은 ⭐8을 유지합니다')
          .replace(/다른 일반 소환 비용을 ⭐7 이하로 맞추기 위해 /g,'')
          .replace(/일반 생명력 8\/8, 본진 피격 보상 2\/2, 개척력 5개, Lv\.4 충전량 3개체를 모두 요구/g,'일반 생명력 8/8, 본진 피격 보상 2/2, 개척력 5개, Lv.4 충전량 3개체를 모두 요구');
        content.innerHTML=content.innerHTML.replace(/HP 12 \/ ATK 9 \/ DEF 1 \/ MOV 2 \/ RNG 1/g,'HP 12 / ATK 5 / DEF 2 / MOV 2 / RNG 1')
          .replace(/냉기 둔화 면역/g,'모든 둔화 효과 면역');
      }
    }catch(_){}return out;};window.openRulebook=wrapped;try{openRulebook=wrapped;}catch(_){}
  }
  const changelog=document.getElementById('changelog-box');
  if(changelog&&!document.getElementById('v11068-changelog-entry')){
    const item=document.createElement('div');item.id='v11068-changelog-entry';item.style.cssText='padding:8px 0 12px;border-bottom:1px solid #334155';
    item.innerHTML='<b>ver. 1.10.68 · 비용 롤백 및 차원문 거신 방어형 조정</b><br>• Lv.3 3마리와 Lv.8 1마리 비용을 각각 ⭐8로 복구했습니다. “8 초과 금지”를 “8 이상 금지”로 잘못 해석했던 조정을 바로잡았습니다.<br>• Lv.3 4마리 소환 검토는 기각했고, 해당 규칙은 추가하지 않았습니다.<br>• 차원문 거신: HP 12 / ATK 5 / DEF 2 / MOV 2 / RNG 1. 차원 방벽과 모든 둔화 효과 면역을 보유합니다. 탱커 역할을 위해 공격력을 낮췄고, 공격력이 5에 도달하므로 남은 능력치 예산을 체력에서 추가 차감하지 않았습니다.';
    changelog.insertBefore(item,changelog.firstChild);
  }
  document.title='브린홀트의 유희 · v1.10.68 · 비용 롤백 및 차원문 거신 조정';
  const ver=document.querySelector('.version');if(ver)ver.textContent='ver. 1.10.68 · 비용 롤백 및 차원문 거신 조정';
  const h=document.querySelector('h1');if(h)h.innerHTML=h.innerHTML.replace(/1\.10\.\d+/g,'1.10.68');
  window.__v11068Audit={version:'1.10.68',costRollback:{lv3Triple:8,lv8Single:8},lv3FourSummon:false,gatekeeper:{hp:12,atk:5,def:2,move:2,range:1,allSlowImmune:true,traitBudgetCost:2.5},calamityWyvernReserved:true};
})();
