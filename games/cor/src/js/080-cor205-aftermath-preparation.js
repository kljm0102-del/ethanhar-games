
/* COR v0.0.205 — honor documented first-stage preparation in three *existing*
   once-per-story follow-ups. Extends the already tested v201 rule (risk diff3→2)
   to A-field, B-song and C-civic; no new event, choice, reward, flag, career lock,
   NPC, save field or ending. Non-matching stories/saves use previous mechanics. */
(()=>{
 'use strict';
 const CASES={
   F14902:{story:'A-field',flags:['cor149ATracks','cor149AGuard'],
     ready:'목동은 첫날 남겨 둔 발자국과 순찰 기록을 다시 펼쳤다. “어디를 지켜야 할지 처음부터 헤매지는 않겠군요.” 더 넓은 경계를 맡는 일은 여전히 위험하다.',
     ordinary:'목동은 이번 보름에 지킬 울타리부터 다시 표시하자고 했다. 앞선 조사에서 확인되지 않은 구간이 있어 새 순찰을 쉽게 약속할 수는 없었다.'},
   F14905:{story:'B-song',flags:['cor149BVoices','cor149BStage'],
     ready:'악사들은 첫날 당신이 들었던 요구와 마련했던 무대 준비를 다시 확인했다. “어디서부터 맞춰야 하는지는 알겠군요.” 새 공연을 맡을 책임은 그대로 남아 있다.',
     ordinary:'악사와 일꾼은 첫 공연 때 빠뜨린 준비부터 다시 따졌다. 무대와 관객의 사정을 충분히 확인하지 못했으니 이번에는 신중하게 약속해야 했다.'},
   F14908:{story:'C-civic',flags:['cor146CivicProof','cor146CivicTrust'],
     ready:'서기는 처음 대조한 명부와 귀환자의 증언을 꺼냈다. “누구의 이름부터 확인할지 알고 시작할 수 있겠군요.” 다른 마을의 기록은 별도로 확인해야 한다.',
     ordinary:'서기는 아직 확인되지 않은 이름과 진술부터 다시 물었다. 지난번에 남은 빈칸이 있으므로 다른 마을의 명부까지 섣불리 확정할 수는 없었다.'}
 };
 const applicable=(ev)=>{
   const x=CASES[ev?.id];
   return x&&state?.status==='active'&&state.cor146?.story===x.story?x:null;
 };
 const hasEvidence=(x)=>!!x?.flags.some(k=>state?.flags?.[k]===true);
 const prevChoices=cor105Choices;
 cor105Choices=function(ev){
   const original=prevChoices(ev),x=applicable(ev);
   if(!x||!hasEvidence(x))return original;
   // v201 mechanic, same one-time challenge only. Keep the safe option and all
   // original success/failure effects; do not mutate the source event choices.
   return original.map((c,i)=>(i===1&&!c.auto&&c.diff===3)?{...c,diff:2}:c);
 };
 const prevNarrative=cor17NarrativeForEvent;
 cor17NarrativeForEvent=function(ev){
   const content=prevNarrative(ev),x=applicable(ev);
   return x?content+'\n\n'+(hasEvidence(x)?x.ready:x.ordinary):content;
 };
 window.__COR205_QA__=()=>{
   const ev=EVENT_MAP[state?.event],x=applicable(ev),choices=ev?cor105Choices(ev):[];
   return {version:VERSION,event:state?.event||null,story:state?.cor146?.story||null,
     prepared:!!x&&hasEvidence(x),originalRisk:x?ev.choices[1]?.diff:null,
     effectiveRisk:x?choices[1]?.diff:null,originalSafe:x?ev.choices[0]?.auto:null,
     actualSafe:x?choices[0]?.auto:null,events:EVENTS.length,
     items:ITEMS.length,endings:Object.keys(ENDINGS).length,audit:audit()};
 };
})();
