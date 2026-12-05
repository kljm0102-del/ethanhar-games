
/* COR v0.0.152 candidate — three independent, COR-only, authored heroic boss battles.
 * Approved scope A-D, 2026-10-30. NO TH-id faction is imported.
 * The v0.0.151 game, all old endings, and old saves stay valid.
 */
const COR152_BOSSES=Object.freeze({
 A:{id:'P152A01',enemy:'cor152_redshield',name:'붉은 방패의 호위대장',place:'황금 들판 곡물 저장고 외곽',behavior:'armored',hp:8,damage:2,readiness:'cor46A11_1',ending:'H152AWIN',title:'붉은 방패와 맞서는 날',
  text:'붉은 방패를 든 호위대장이 저장고 앞을 막았다. 한때 피난 수레를 지켰다는 소문이 있지만, 지금 그가 사람들에게 무기를 겨누는 것은 눈앞에서 확인할 수 있다. 이 지역의 주민을 구하는 일과 이 사람을 쓰러뜨리는 일은 서로 다른 책임이다. 준비한 장비와 동료의 도움을 되새긴다. 실제 전투에서 패배하면 생환 규칙에 따라 생명이 위태로울 수 있다.',
  success:'당신은 붉은 방패의 호위대장을 실제 교전에서 제압했다. 대장을 쓰러뜨린 뒤에도 저장고를 지키고 주민을 안전하게 돌려보내는 일은 사람들의 협력과 이전 선택 덕분에 가능했다.',
  endingName:'붉은 방패를 넘은 새벽',endingStory:'붉은 방패의 호위대장을 실제 전투에서 제압하고, 준비해 둔 방어선과 기록을 활용하여 곡물 저장고와 주민들의 안전을 지켰다. 지역에서 이름을 얻었으나 연맹 전체의 정치적 갈등까지 해결한 것은 아니다.'},
 B:{id:'P152B01',enemy:'cor152_ironooze',name:'구수로의 철갑 점액거수',place:'발트하펜 구수로 정비 통로',behavior:'ooze',hp:9,damage:2,readiness:'cor46B11_1',ending:'H152BWIN',title:'물 아래의 철갑 거수',
  text:'낡은 수문 아래 정비 통로를 덩치 큰 점액 생물이 가로막았다. 금속 파편처럼 굳은 외피가 수면을 긁는다. 이 괴물은 구수로 일부를 위험하게 만들었지만 여러 도시의 수문 분쟁이나 모든 침수의 원인이 아니다. 괴물을 쓰러뜨려도 기계를 조작하고 주민을 대피시키는 작업은 따로 필요하다.',
  success:'실제 교전 끝에 철갑 점액거수의 움직임을 멈췄다. 도린은 곧장 수위표를 확인하고 수아는 제방의 개폐 순서를 다시 읽었다. 괴수를 이겼다는 이유로 안전한 개폐를 생략하지 않았다.',
  endingName:'철갑 거수를 넘은 물길',endingStory:'구수로의 철갑 점액거수를 실제 교전에서 제압했고, 이전에 확보한 수위 기록과 작업 인력을 활용해 해당 구역의 수문을 안전하게 조작했다. 주민 구조와 시설 보수가 이어졌으며 도시동맹 전체가 대홍수에서 구원됐다는 기록은 아니다.'},
 C:{id:'P152C01',enemy:'cor152_blackhelm',name:'검은 투구의 그림자',place:'재의 골짜기 최심부 석실',behavior:'armored',hp:9,damage:2,readiness:'cor46C11_1',ending:'H152CWIN',title:'검은 투구의 마지막 대치',
  text:'외곽 석실에서 만났던 움직이는 갑주와 다른 최심부의 검은 투구가 봉인석의 그림자 속에 서 있다. 갑주와 이 존재가 같은 개체라는 증거는 없다. 검은 투구의 정체가 악마인지, 죽은 기사인지도 확인되지 않았다. 칼을 뽑기 전에 쇠고리·퇴로·수색병의 안전을 확인한다. 실제 패배는 생환과 사망 규칙의 적용을 받는다.',
  success:'실제 교전에서 검은 투구의 움직임을 제압했다. 그러나 그것이 영원히 소멸했다는 증거는 없다. 타스린과 니벨은 봉인석의 안전과 경비대의 퇴로를 별도로 확인했다.',
  endingName:'검은 투구 앞을 지킨 사람',endingStory:'최심부의 검은 투구를 실제 교전에서 제압하고, 수색대와 함께 봉인석의 안전 조치를 마쳤다. 그 정체와 영구 소멸 여부는 확인되지 않았으며 북방 대침공이 다시 일어났다는 뜻도 아니다.'}
});
const COR152_BOSS_IDS=new Set(Object.values(COR152_BOSSES).map(v=>v.enemy));
for(const [route,b] of Object.entries(COR152_BOSSES)){
 if(EVENT_MAP[b.id]||COR11_ENEMIES[b.enemy]||COR18_BY_ID[b.enemy]||ENDINGS[b.ending])throw Error('COR152 asset collision '+route);
 const ev={id:b.id,title:b.title,region:b.place,type:'영웅 여정 · COR 전용 실전 보스',text:b.text,enemyType:b.enemy,choices:[]};
 EVENTS.push(ev);EVENT_MAP[b.id]=ev;
 COR11_ENEMIES[b.enemy]={name:b.name,hp:b.hp,damage:b.damage,loot:0,tier:3,behavior:b.behavior};
 COR18_BY_ID[b.enemy]={id:b.enemy,event:b.id,name:b.name,hp:b.hp,damage:b.damage,loot:0,tier:3,behavior:b.behavior,habitats:[],weight:0};
 COR11_MONSTER_IDS.push(b.id); // Scripted event recognition; NOT a random spawn (weight 0, no COR18_CREATURES entry).
 ENDINGS[b.ending]={name:b.endingName,story:b.endingStory};
 const fin=EVENT_MAP['P46'+route+'13'];if(!fin||!Array.isArray(fin.choices))throw Error('COR152 missing final event '+route);
 fin.choices.push({text:'[전투 성과] '+b.name+'의 제압과 지역의 안전을 함께 마무리한다',cor46MinEvidence:4,cor152VictoryRoute:route,
   auto:true,result:b.success,ok:{flags:{['cor152HeroFinal'+route]:true, ['cor46'+route+'Outcome']:'bossVictory'}},endSuccess:b.ending});
}
// Restrict newly earned heroic finish to actual victory PLUS one tangible safety/preparation achievement.
const cor152PriorValidChoice=validChoice;
validChoice=function(c){if(!cor152PriorValidChoice(c))return false;
 if(!c.cor152VictoryRoute)return true;
 const route=c.cor152VictoryRoute,b=COR152_BOSSES[route],f=state?.flags||{};
 return !!(state?.route===route && f['cor152Boss'+route]==='victory' &&
   ((route==='A'&&(f.cor46A11_1||f.cor46A11_2))||
    (route==='B'&&(f.cor46B11_1||f.cor46B11_2))||
    (route==='C'&&(f.cor46C11_1||f.cor46C11_2))));
};
// Explicit special encounter: keep the existing hub, event clock, and save system.
// The core cor16GoEvent leaves combat null; initialize and persist it immediately afterwards.
const cor152PriorGoEvent=cor16GoEvent;
cor16GoEvent=function(id,mode){
 const spec=Object.values(COR152_BOSSES).find(x=>x.id===id);
 if(spec&&state?.event==='V100'&&!state?.cor150?.storyChosen&&cor60Ensure()!==COR64_HERO_PLACES['P46'+state.route+'13']){
  const where=COR62_NODES[COR64_HERO_PLACES['P46'+state.route+'13']];
  notify('결전은 '+where.name+'에서 진행할 수 있습니다. 길을 따라 이동해 주세요.');return;
 }
 cor152PriorGoEvent(id,mode);
 const b=Object.values(COR152_BOSSES).find(x=>x.id===id);
 if(!b||!state||state.event!==id||state.pending||state.combat)return;
 state.combat=cor18CombatInit(id);
 if(!state.combat)throw Error('COR152 combat initialization failed '+id);
 if(!commit())return;renderGame();
};
const cor152PriorHub=cor16RenderHub;
cor16RenderHub=function(list){cor152PriorHub(list);
 if(!state?.route||state.status!=='active'||state.event!=='V100'||state.pending||state.combat)return;
 const b=COR152_BOSSES[state.route],p=cor46Seen(),out=state.flags?.['cor152Boss'+state.route];
 if(!b||!cor46Eligible()||p<12)return;
 const tip=document.createElement('p');tip.className='cor16-travel-note';
 if(out){tip.textContent='[영웅 실전 기록] '+b.name+' — '+({victory:'실제 전투 승리. 이제 마지막 장의 주민·시설 조치를 마무리할 수 있다.',retreat:'승리하지 못하고 철수했다. 보스 격파 공적은 얻지 못한다.',avoided:'전투를 피하고 후퇴했다. 기존 구조·협상·철수의 길은 열린다.',death:'전투 중 치명적인 패배를 겪었다.'}[out]||'결과 미확인');list.insertBefore(tip,list.firstChild);return;}
 if(state.eventsSeen.includes(b.id))return;
 if(cor60Ensure()!==COR64_HERO_PLACES['P46'+state.route+'13'])return;
 tip.textContent='[선택형 결전] '+b.name+'과 맞설 수 있다. 영웅적인 격파 결말은 실제 승리와 별도 안전 성과가 있어야 열린다. 싸우지 않고 기존 구조·협상 결말을 선택할 수도 있다.';
 list.insertBefore(tip,list.firstChild);
 const btn=document.createElement('button');btn.className='choice cor16-hub-choice cor152-boss';
 btn.innerHTML='<b>'+escapeHTML(b.title)+'</b><span>특수 강적 실제 자동전투 · 1회 한정 · 패배/철수 위험 · 일반 랜덤 조우 아님</span>';
 btn.onclick=()=>cor16GoEvent(b.id,'free');list.insertBefore(btn,tip.nextSibling);
};
// Set outcome in the SAME battle-result save, before the existing cor22Finish commits it.
const cor152PriorOnBattleEnd=cor52OnBattleEnd;
cor52OnBattleEnd=function(plan){cor152PriorOnBattleEnd(plan);
 if(!plan||!COR152_BOSS_IDS.has(plan.enemyId)||!state)return;
 const route=state.route,b=COR152_BOSSES[route];if(!b||b.enemy!==plan.enemyId)return;
 const result=plan.ended==='victory'?'victory':plan.ended==='death'?'death':'retreat';
 state.flags['cor152Boss'+route]=result;
 logText('[지역 영웅 결전] '+b.name+' — '+result+' (이 생애의 COR 작품 전용 결과)');
};
// Not all avoidance paths pass through cor52OnBattleEnd: record an explicit no-kill outcome.
const cor152PriorNextEvent=nextEvent;
nextEvent=function(){if(state?.pending && COR152_BOSSES[state.route]?.id===state.event){
 const key='cor152Boss'+state.route;
 if(!state.flags[key]){state.flags[key]='avoided';logText('[지역 영웅 결전] 싸움을 피해 철수. 실제 토벌 기록 없음.');}
 }
 if(state?.pending?.end && Object.values(COR152_BOSSES).some(b=>b.ending===state.pending.end) &&
    state.event==='P46'+state.route+'13'){
   const ending=state.pending.end;
   if(state.flags['cor152Boss'+state.route]!=='victory')throw Error('COR152 unearned boss ending blocked');
   state.pending=null;state.flags.cor46HeroCompleted=true;state.flags.cor46HeroEnding=ending;
   state.flags.cor46CompletedRoute=state.route;state.event='P46AFTER';
   state.travel??={};state.travel.mode=null;state.travel.activeEvent=null;
   if(!state.eventsSeen.includes('P46AFTER'))state.eventsSeen.push('P46AFTER');
   logText('[영웅 결전 결말] '+ENDINGS[ending].name+' · 전투 승리와 누적된 현장 성과를 함께 확인했다.');
   if(!commit())return;renderGame();return;
 }
 return cor152PriorNextEvent();
};
// Do not consume the 2-per-life ordinary tier-3 random prey cap for authored boss victories.
const cor152PriorMarkVictory=cor31MarkVictory;
cor31MarkVictory=function(id){if(COR152_BOSS_IDS.has(id))return;return cor152PriorMarkVictory(id);};
const cor152PriorNarrative=cor17NarrativeForEvent;
cor17NarrativeForEvent=function(ev){let t=cor152PriorNarrative(ev);if(!ev||!state?.route)return t;
 if(ev.id==='P46'+state.route+'13'){
 const r=state.flags?.['cor152Boss'+state.route];
 t+='\n\n[최종 강적 실전 기록] '+({victory:'실제 교전에서 강적을 제압했다. 다만 주민과 시설의 안전은 별도 조건이다.',retreat:'결전에서 승리하지 못했다. 기존의 구조·협상 선택은 가능하다.',avoided:'직접 싸우지 않고 철수했다. 강적을 격파했다고 기록할 수 없다.',death:'전투에서 패배했다.'}[r]||'최종 강적과의 직접 교전 기록 없음. 마지막 판정이 곧 강적 처치라는 뜻은 아니다.');
 }
 return t;
};
window.__COR152_QA__=()=>({version:VERSION,registered:Object.values(COR152_BOSSES).map(b=>({event:b.id,enemy:b.enemy,hp:b.hp,ending:b.ending,weight:COR18_BY_ID[b.enemy]?.weight,seen:state?.eventsSeen?.includes(b.id)||false,result:state?.flags?.['cor152Boss'+b.id[4]]||null})),events:EVENTS.length,endings:Object.keys(ENDINGS).length,otherSpawns:COR18_CREATURES.filter(x=>COR152_BOSS_IDS.has(x.id)),audit:audit()});

