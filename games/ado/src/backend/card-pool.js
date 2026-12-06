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
 return !!card && (!Object.hasOwn(EXPANSION_CARDS,id) || splitCardPool(r))
   && (!Object.hasOwn(DRAFT_CARDS,id) || r?.cardPool===DRAFT_CARD_POOL)
   && (!card.hero || (identified(r) && card.hero===r.heroId));
}

function rewardPool(r){return REWARD_POOL.filter(id=>availableCard(r,id));}
// Keep prior shop prices for adjusted cards, including stock in existing saves.
const CARD_PRICE_OVERRIDES={correct:14,lens:14,lucid:13,warmSigil:15};
function cardPrice(id){let c=ALL_CARDS[id];return CARD_PRICE_OVERRIDES[id]??( 12+Math.round(((c.damage||0)+(c.block||0)+(c.heal||0)*1.5+(c.burn||0)*2+(c.draw||0)*3+(c.gainDice||0)*5+(c.nextDice||0)*3+(c.nextDraw||0)*2)*.6)+(c.need===2?3:0));}

return {REWARD_POOL,EXPANDED_CARD_POOL,DRAFT_CARD_POOL,splitCardPool,availableCard,rewardPool,cardPrice};
})();
