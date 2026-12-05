const __module16=(()=>{
const {HERO_TRAITS,LEGACY_HERO_TRAITS,identified,identityRules}=__module6;
const activeIdentity=identified;
function openingDraw(r,first){return first&&identified(r)&&r.heroId==='cartographer'?identityRules(r).openingDraw:0;}
function recoveryLimit(r){return identityRules(r).recovery;}
function traitFor(r){return identified(r)?(r.identity==='identity-v2'?HERO_TRAITS:LEGACY_HERO_TRAITS)[r.heroId]:null;}
function beginIdentityTurn(r,first){if(!identified(r))return;let c=r.combat;if(!first)r.player.block=r.heroId==='envoy'?Math.min(identityRules(r).retain,r.player.block):0;c.heroElements=[];c.heroTriggered=false;}
function burnCatalyst(r,card){return identified(r)&&r.heroId==='alchemist'&&card.burn&&!r.combat.heroTriggered?2:0;}
function carriedPower(r,card,dice){return identified(r)&&r.heroId==='cartographer'&&card.damage&&dice.some(d=>d.carried)?identityRules(r).carried:0;}
function afterIdentityCast(r,element,card){if(!identified(r))return '';let c=r.combat;if(r.heroId==='alchemist'&&card.burn&&!c.heroTriggered){c.heroTriggered=true;return '불씨 촉매 · 화상 +2 / 불안정 +1';}if(r.heroId==='scholar'){if(!c.heroElements.includes(element))c.heroElements.push(element);if(c.heroElements.length>=3&&!c.heroTriggered){c.heroTriggered=true;c.tunes++;c.nextDice=Math.min(12,c.nextDice+1);return '삼중 해석 · 조율 +1 / 다음 턴 주사위 +1';}}return '';}
function victoryRecovery(r){if(!identified(r)||r.heroId!=='envoy'||r.combat.identitySettled||r.player.hp<=0)return 0;r.combat.identitySettled=true;let n=Math.min(identityRules(r).recovery,Math.floor(r.player.block/10),r.player.maxHp-r.player.hp);r.player.hp+=n;return n;}
function traitProgress(r){if(!identified(r)||!r.combat)return '';let c=r.combat;if(r.heroId==='scholar')return `해석 ${Math.min(3,c.heroElements?.length||0)}/3 · ${c.heroTriggered?'이번 턴 보너스 획득':'서로 다른 속성 시전'}`;if(r.heroId==='alchemist')return c.heroTriggered?'이번 턴 촉매 사용함':'첫 화상 주문 강화 대기';if(r.heroId==='envoy')return `다음 턴 잔류 방어 최대 ${Math.min(identityRules(r).retain,r.player.block)} · 승리 회복 최대 ${Math.min(identityRules(r).recovery,Math.floor(r.player.block/10))}`;return c.observed?'관측 중 · 다음 드로우 +1':'관측으로 다음 턴 드로우 준비';}

return {activeIdentity,openingDraw,recoveryLimit,traitFor,beginIdentityTurn,burnCatalyst,carriedPower,afterIdentityCast,victoryRecovery,traitProgress};
})();
