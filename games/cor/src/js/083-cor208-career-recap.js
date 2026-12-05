
/* COR 0.0.208 — preserve actual day-work, attempted commerce and civic
   participation together in the existing life-closing text. This changes
   text and Hall-record narrative only; no stats, event choices, gold, endings or save keys. */
(()=>{
 'use strict';
 // COR143's saved reference is the original route-aware COR39 text. V207's
 // wrapper chooses only one career, so rebuilding from that original avoids
 // duplicated or mutually exclusive career paragraphs.
 const previousRouteRecap=cor143PriorLifeContext;
 cor39LifeContext=function(){
  const base=previousRouteRecap();
  if(!state)return base;
  const f=state.flags||{},paragraphs=[];
  const days=Number(f.cor142WorkDays)||0;
  if(days>0){
   const validEarnings=Object.prototype.hasOwnProperty.call(f,'cor142WorkEarnings') && Number.isFinite(Number(f.cor142WorkEarnings));
   const money=validEarnings?' 그동안 '+Number(f.cor142WorkEarnings)+'G의 품삯을 모았다.':' 품삯을 받으며 하루하루를 이어 갔다.';
   paragraphs.push('마을에서 '+days+'일 동안 일했다.'+money+' 거창한 이름이 붙지 않은 노동도 그 삶의 일부였다.');
  }
  const tradeAttempts=Number(f.cor143TradeAttempts)||0;
  if(tradeAttempts>0){
   const net=Number(f.cor143TradeNet)||0;
   const netText=net>=0?'순수익 '+net+'G':'순손실 '+Math.abs(net)+'G';
   if(f.cor143TradeActive){
    paragraphs.push('스스로 비용을 내어 작은 납품 거래를 이어 갔다. '+tradeAttempts+'번의 계약을 시도하여 '+(Number(f.cor143TradeDeals)||0)+'번 성사시켰고, 거래 장부에는 '+netText+'가 남았다.');
   }else{
    paragraphs.push('자신의 돈을 걸고 작은 납품 거래에 도전했으나 처음 계약은 뜻대로 되지 않았다. 거래 장부에는 '+netText+'가 남았고, 다시 살아갈 길까지 사라진 것은 아니었다.');
   }
  }else if(f.cor143TradeActive){
   // Be conservative with old saves carrying an activity flag but no ledger.
   paragraphs.push('품일에서 쌓은 경험을 바탕으로 작은 거래를 이어 갈 기회를 얻었다.');
  }
  if(f.cor143CivicRole){
   const more=Number(f.cor143CivicWorkDays)||0;
   paragraphs.push('주민들의 사정을 모아 전달하는 작은 역할을 맡았다. 그 뒤로도 '+more+'차례 실무에 참여했다. 이는 높은 관직이나 귀족의 권한을 얻었다는 뜻은 아니었다.');
  }else if(f.cor143CivicTried){
   paragraphs.push('주민들의 의견을 전달하는 역할에도 지원했으나 이번에는 맡지 못했다. 그 시도마저 살아온 날들에서 사라지지는 않았다.');
  }
  return paragraphs.length?base+'\n\n'+paragraphs.join('\n\n'):base;
 };
 // The original recap was visible before choosing the final life, but was
 // absent from the archived Hall record. Reuse precisely the *career* part
 // when the life really closes; the original finish() persists this text.
 const earlierConsequences=cor11Consequences;
 cor11Consequences=function(){
  const previous=earlierConsequences();
  if(!state?.flags?.cor39LifeClosure)return previous;
  const base=previousRouteRecap(),full=cor39LifeContext();
  const career=full.startsWith(base)?full.slice(base.length).trim():'';
  return career?previous+'\n\n'+career:previous;
 };
 window.__COR208_QA__=()=>({version:VERSION,recap:cor39LifeContext(),flags:{
  days:state?.flags?.cor142WorkDays||0,earnings:state?.flags?.cor142WorkEarnings||0,
  attempts:state?.flags?.cor143TradeAttempts||0,net:state?.flags?.cor143TradeNet||0,
  deals:state?.flags?.cor143TradeDeals||0,trade:!!state?.flags?.cor143TradeActive,
  civic:!!state?.flags?.cor143CivicRole,civicTried:!!state?.flags?.cor143CivicTried,
  civicWork:state?.flags?.cor143CivicWorkDays||0},
  events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length,audit:audit()});
})();
