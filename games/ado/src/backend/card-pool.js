const __module7=(()=>{
const {ALL_CARDS,EXPANSION_CARDS,DRAFT_CARDS}=ADO_CARDS;
const {identified}=__module6;
const REWARD_POOL=Object.keys(ALL_CARDS).filter(id=>!ALL_CARDS[id].curse);
const EXPANDED_CARD_POOL='expanded-v1';
const DRAFT_CARD_POOL='expanded-v2';

function splitCardPool(r){
 return r?.cardPool===EXPANDED_CARD_POOL || r?.cardPool===DRAFT_CARD_POOL;
}

function availableCard(r,id){
 const card=Object.hasOwn(ALL_CARDS,id)?ALL_CARDS[id]:null;
 return !!card && (!Object.hasOwn(ADO_CARDS.FINAL_SIGNATURES,id) || r?.signatureTwelve===true) && (!Object.hasOwn(ADO_CARDS.FRONTIER_SPELLS,id) || r?.frontierSpells===true) && (!Object.hasOwn(ADO_CARDS.HERO_LINK_SPELLS,id) || r?.heroLinks===true) && (!Object.hasOwn(ADO_CARDS.FOCUS_SPELLS,id) || r?.focusSpells===true) && (!Object.hasOwn(ADO_CARDS.NATURE_SPELLS,id) || r?.natureSpells===true) && (!Object.hasOwn(ADO_CARDS.SPECIALIST_SPELLS,id) || r?.specialistSpells===true) && (!Object.hasOwn(ADO_CARDS.REROLL_SPELLS,id) || r?.rerollSupply===true) && (!Object.hasOwn(ADO_CARDS.DICE_OPTIONS,id) || r?.cardEdition==='dice-options-v1') && (id!=='prismRay' || ADO_PRISMATIC.enabled(r))
   && (!Object.hasOwn(EXPANSION_CARDS,id) || splitCardPool(r))
   && (!Object.hasOwn(DRAFT_CARDS,id) || r?.cardPool===DRAFT_CARD_POOL)
   && (!card.hero || (identified(r) && card.hero===r.heroId));
}

function rewardPool(r){return REWARD_POOL.filter(id=>availableCard(r,id));}
// Keep prior shop prices for adjusted cards, including stock in existing saves.
const CARD_PRICE_OVERRIDES={correct:14,lens:14,lucid:13,warmSigil:15};
function cardPrice(id){let c=ALL_CARDS[id];return CARD_PRICE_OVERRIDES[id]??( 12+Math.round(((c.damage||0)+(c.block||0)+(c.heal||0)*1.5+(c.burn||0)*2+(c.draw||0)*3+(c.gainDice||0)*5+(c.nextDice||0)*3+(c.nextDraw||0)*2)*.6)+(c.need===2?3:0));}

return {REWARD_POOL,EXPANDED_CARD_POOL,DRAFT_CARD_POOL,splitCardPool,availableCard,rewardPool,cardPrice};
})();
