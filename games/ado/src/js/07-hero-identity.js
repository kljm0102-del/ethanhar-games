const __module6=(()=>{
const LEGACY_HERO_TRAITS={
 scholar:{name:'삼중 해석',text:'한 턴에 서로 다른 속성의 주문 3종을 시전하면 조율 +1회, 다음 턴 주사위 +1개. 턴당 1회 · 무속성 포함 · 기본 행동 제외.'},
 alchemist:{name:'불씨 촉매',text:'매 턴 첫 화상 주문에 화상 +2, 불안정 +1. 강화된 불씨의 대가도 시전 예고에 표시됩니다.'},
 envoy:{name:'불멸의 서리',text:'피격 후 남은 방어를 최대 12까지 다음 턴에 유지합니다. 승리 시 잔여 방어의 10%만큼 내림하여 HP 회복(최대 3). 다음 전투에는 방어를 넘기지 않습니다.'},
 cartographer:{name:'미래의 좌표',text:'주사위를 관측 슬롯에 보관하고 턴을 마치면 다음 턴 드로우 +1장. 이월 주사위를 쓴 공격 주문은 직접 피해 +3. 손패·주사위 상한은 유지됩니다.'}
};
const HERO_TRAITS={...LEGACY_HERO_TRAITS,envoy:{name:'불멸의 서리',text:'피격 후 남은 방어를 최대 8까지 다음 턴에 유지합니다. 승리 시 잔여 방어의 10%만큼 내림하여 HP 회복(최대 2). 다음 전투에는 방어를 넘기지 않습니다.'},cartographer:{name:'미래의 좌표',text:'매 턴 기본 주사위 +1개. 전투 첫 턴에 카드 +1장. 주사위를 관측 슬롯에 보관하고 턴을 마치면 다음 턴 드로우 +1장. 이월 주사위를 쓴 공격 주문은 직접 피해 +6. 손패·주사위 상한은 유지됩니다.'}};
function identified(r){return ['identity-v1','identity-v2'].includes(r?.identity);}
function identityRules(r){return r?.identity==='identity-v2'?{retain:8,recovery:2,carried:6,openingDraw:1}:{retain:12,recovery:3,carried:3,openingDraw:0};}

return {LEGACY_HERO_TRAITS,HERO_TRAITS,identified,identityRules};
})();
