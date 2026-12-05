
/* COR v0.0.158 — life-chronicle accuracy / story-result preservation.
   A pure final-archive display fix, not a new canon or alternate ending.
   All prior social choices, boss battles, item and event registries remain unchanged. */
const COR158_SOCIAL_RESULTS = Object.freeze({
 'A-seed': s=>s.cor153Seed?.endingTitle,
 'A-field': s=>s.cor156AResult?.title,
 'B-gate': s=>s.cor154Gate?.title,
 'B-credit': s=>s.cor155Credit?.title,
 'B-song': s=>s.cor156BResult?.title,
 'C-trade': s=>s.cor157TResult?.title,
 'C-relief': s=>s.cor157RResult?.title,
 'C-civic': s=>s.cor157VResult?.title
});
function cor158SocialChronicle(){
 if(!state?.cor150?.storyChosen||!state.cor146)return null;
 const id=state.cor146.story,route=state.route;
 if(!COR150_SOCIAL_IDS[id]||!COR146_STORIES[route])return null;
 const st=COR146_STORIES[route].find(x=>x.id===id);
 if(!st)return null;
 const endings={'A-water':['A755','A756'],'A-seed':['A775','A776'],
 'A-field':['A795','A796'],'B-gate':['B765','B766'],
 'B-credit':['B785','B786'],'B-song':['B805','B806'],
 'C-trade':['C715','C716'],'C-relief':['C725','C726'],'C-civic':['C735','C736']};
 const completed=!!endings[id]?.some(e=>state.eventsSeen?.includes(e));
 let result=COR158_SOCIAL_RESULTS[id]?.(state)||null;
 if(id==='A-water'&&completed){
  result=state.eventsSeen.includes('A755')?EVENT_MAP.A755.title:EVENT_MAP.A756.title;
 }
 return {id,name:st.name,route,completed,result};
}
const cor158PriorConsequences=cor11Consequences;
cor11Consequences=function(){
 const old=cor158PriorConsequences();
 const rec=cor158SocialChronicle();if(!rec)return old;
 return old+'\n\n[이번 생애의 중심 이야기]\n'+rec.name+' — '+
  (rec.completed?(rec.result?'「'+rec.result+'」의 결과를 직접 경험했다.':'이야기를 마쳤다.'):
    '아직 결말에 이르지 않은 선택과 인연을 남겼다.');
};
// Keep the original chronicle archiving and death/ending logic exactly intact.
// Only replace the *temporary* generic region label inside its synchronous report generation.
const cor158PriorFinish=finish;
finish=function(endingId,kind='ending'){
 const rec=cor158SocialChronicle(),route=rec?.route;
 const original=route?ROUTE_LABELS[route]:null;
 if(route)ROUTE_LABELS[route]=rec.name+' · '+COR146_REGION_NAMES[route];
 try{return cor158PriorFinish(endingId,kind);}
 finally{if(route)ROUTE_LABELS[route]=original;}
};
window.__COR158_QA__=()=>({version:VERSION,story:cor158SocialChronicle(),
 events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length,audit:audit()});

