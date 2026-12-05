
/* Optional privately tested proposal. Only two storyline display contexts are affected. */
(()=>{
 const priorChoices=cor105Choices, priorNarrative=cor17NarrativeForEvent;
 cor105Choices=function(ev){
  const original=priorChoices(ev);
  if(ev?.id!=='P172C07'||state?.flags?.cor172C3_escape||state?.flags?.cor214C3_shelterExit)return original;
  return original.map(c=>c.cor172Choice==='safe'&&!c.cor214Branch
   ?{...c,text:'지금 찾을 수 있는 길로 피난 대열을 이끈다',
     result:'초소를 떠나면서 그 자리에서 지날 길을 살폈다. 사람들은 좁은 구간에서 서로 짐을 건네며 대열을 이어 갔다.'}
   :c);
 };
 const priorResults=Object.freeze({
  gateLetters:'몇 통을 가족에게 돌려보냈다.',
  gateLettersLost:'읽지 못한 편지의 수신인은 아직 확인하지 못했다.',
  gatePrivacy:'루카는 편지 사연을 소문으로 퍼뜨리지 않겠다고 약속했다.',
  gateConcern:'누가 편지를 보관할지는 아직 정해지지 않았다.'
 });
 cor17NarrativeForEvent=function(ev){
  const text=priorNarrative(ev);
  if(ev?.id!=='QA33'||typeof text!=='string')return text;
  const known=Object.entries(priorResults).filter(([key])=>state?.flags?.[key]===true);
  return known.length===1?text+'\n\n'+known[0][1]:text;
 };
})();

