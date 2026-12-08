const ADO_PRISMATIC=(()=>{
const EDITION='prismatic-v1';
const LINE=[
 {id:'zLinelight1',floor:2},
 {id:'zLinelight2',floor:8},
 {id:'zLinelight3',floor:18}
];

function enabled(run){return run?.relicEdition===EDITION;}
function isRelic(id){return LINE.some(relic=>relic.id===id);}
function stage(run){
 return enabled(run)?LINE.findIndex(relic=>run.relics.includes(relic.id))+1:0;
}
function active(run){return enabled(run)&&(ADO_RELICS_ACTIVE||run.prismaticGrowth===true);}
function next(run){return active(run)?LINE[stage(run)]:undefined;}
function lightCards(run){
 return new Set(run.deck.filter(card=>ADO_CARDS.ALL_CARDS[card.id].element==='light').map(card=>card.id)).size;
}
function eligible(run,floor){
 const relic=next(run);
 return relic&&floor>=relic.floor&&lightCards(run)>stage(run)?relic.id:null;
}
function focusDamage(card,tunes){return (card.tunePower||0)*Math.min(3,tunes);}
function castEffects(run,element,card,spent){
 const tier=active(run)&&element==='light'?stage(run):0;
 if(!tier)return null;
 const tunes=tier>=2&&!run.combat.prismaticTriggered?1:0;
 let die=null;
 if(tier===3&&tunes){
  for(const candidate of run.combat.dice){
   if(!spent.includes(candidate.id)&&candidate.value<6&&(!die||candidate.value<die.value))die=candidate;
  }
 }
 return {relic:LINE[tier-1].id,damage:Number(Boolean(card.damage)),block:Number(!card.damage),tunes,dieId:die?.id??null,dieValue:die?.value??null};
}
return {EDITION,enabled,isRelic,stage,next,lightCards,eligible,focusDamage,castEffects};
})();
