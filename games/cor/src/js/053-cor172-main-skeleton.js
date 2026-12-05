
/* COR v0.0.172 stage 1: approved 15-main backbone. The three newly authored A5/B5/C5
   are COR-only, sourced from COR_main15_outline_v03, not common EH34 canon.
   Engine connects synopsis-level chapters; final prose polishing and interlude insertion
   are later stages. The first and second combat scenes and actual boss encounters are
   genuine combat, not simulated victory buttons. */
(function(){
'use strict';
const COR172_DATA={"A":{"id":"A-windmill","name":"풍차 아래의 어둠","region":"황금 들판","narration":"풍차 지하의 위험을 조사하면서 일꾼과 저장 곡물의 안전을 지켜야 한다.","enemy":[["cor172_wind_small","지하 통로의 작은 마물",4,1],["cor172_wind_guard","둥지의 경비 개체",5,2],["cor172_wind_boss","지하 둥지의 우두머리",8,2]],"outcomes":{"T":"풍차가 다시 도는 날","N1":"닫힌 지하의 문","N2":"곡물보다 무거운 것","B1":"무너진 풍차","B2":"어둠에서 건진 금화"},"choices":{"1":[["close","풍차를 잠시 폐쇄하고 일꾼을 먼저 피신시킨다","일꾼들이 안전한 곳으로 이동했다. 풍차 일을 멈춘 손실은 남는다."],["rescue","피해 일꾼의 상황을 확인하고 탐사를 준비한다","부상자의 정보를 확보하고 지하 구조를 확인하기 시작했다."]],"2":[["combat","전투 장비부터 마련한다","무기를 우선 점검했다. 지지목과 밧줄을 마련할 여유는 줄었다."],["explore","밧줄·횃불·지지목을 준비한다","전투 장비는 충분하지 않을 수 있지만 철수할 길을 준비했다."],["profit","곡물과 가치 있는 물품을 먼저 챙긴다","물건을 보전할 가능성은 높였지만 안전 준비가 늦어졌다."]],"4":[["shortcut","붕괴 위험을 감수하고 좁은 길로 간다","시간을 아꼈지만 좁은 지하 통로가 불안정해졌다."],["safe","긴 우회로를 택한다","시간은 더 들었으나 탐사대가 위험을 피했다."]],"5":[["support","석공과 지지대를 보강한다","풍차 아래 구조물의 붕괴 위험을 줄였다."],["deep","보강을 미루고 깊이 들어간다","우두머리에 접근했지만 위쪽 시설은 여전히 불안정하다."]],"7":[["block","다른 굴로 이어지는 위험 통로를 막는다","다른 길로 위험이 퍼질 가능성을 낮췄다."],["rush","우두머리를 찾기 위해 빠르게 지나간다","진입 시간은 줄었지만 남은 통로를 막지 못했다."],["loot","위험을 알리지 않고 값나가는 부산물을 챙긴다","작은 이익을 얻었지만 일꾼들에게 위험이 전달되지 않았다."]],"8":[["fight","일꾼들에게 퇴로를 안내한 뒤 우두머리와 맞선다","대열을 정비해 최심부로 향했다."],["seal","통로를 봉쇄하고 주민의 위험을 막은 뒤 철수한다","우두머리는 남아 있지만 당장의 위험을 줄이고 철수했다."],["evac","풍차를 포기하고 사람부터 대피시킨다","곡물과 설비는 잃을 수 있지만 일꾼들을 데리고 빠져나왔다."]]},"stages":["풍차 지하를 수리하던 일꾼들이 무너진 벽 너머의 마물에게 공격받는다. 풍차를 닫으면 안전해지지만 저장 곡물과 주민 일자리를 포기해야 한다.","주인공은 전투 장비와 탐사용 밧줄·횃불·지지목 가운데 우선 준비할 것을 고른다. 투자한 비용과 준비물은 뒤의 위기에도 남는다.","석공과 함께 무너진 저장실에 들어가 작은 마물 무리와 첫 실제 전투를 치른다. 좁은 통로의 위험도 확인한다.","시간은 절약하지만 붕괴가 쉬운 좁은 길, 멀지만 비교적 안전한 우회로 중 하나를 택한다.","굴이 풍차의 기초 구조와 맞닿아 있음을 확인한다. 지지대를 보강할지, 그 시간에 더 깊이 들어갈지 결정한다.","둥지의 경비 개체와 싸운다. 이전 선택이 전투 시 체력·물자·퇴로에 영향을 준다.","안쪽 굴이 다른 통로와 이어짐을 발견한다. 일부를 차단해 피해 확대를 줄일 수 있으나 작업 시간과 인력이 필요하다.","최심부의 우두머리 토벌에 나설지, 위험한 통로를 봉쇄하고 철수할지 결정한다. 무조건 결전을 택하는 것이 도덕적 정답은 아니다.","토벌을 택한 경로에서는 실제 보스전 뒤 붕괴 전에 탈출해야 한다. 패배나 후퇴도 앞서 확보한 퇴로에 따라 피해가 달라진다.","지상에서 살아남은 일꾼, 곡물과 풍차의 상태를 확인한다. 선택의 비용이 남은 채 이야기가 끝난다."]},"B":{"id":"B-black-sails","name":"검은 돛을 쫓는 사람들","region":"발트하펜","narration":"빼앗긴 선원과 화물을 두고 구조·추격·협상을 선택해야 한다.","enemy":[["cor172_sail_raid","약탈선의 선상 습격자",4,1],["cor172_sail_guard","검은 돛의 선원",5,2],["cor172_sail_boss","검은 돛의 약탈선장",8,2]],"outcomes":{"T":"파도를 가른 추격자","N1":"되찾은 화물","N2":"돌아온 선원들","B1":"가라앉은 호송선","B2":"검은 돛 아래의 몫"},"choices":{"1":[["safe","선원·항로·안전 조건을 확인한다","호송의 안전 조건을 확인하고 출항했다."],["cargo","운송 화물의 계약과 보수를 확인한다","계약의 범위를 확인했지만 선원들의 걱정이 남았다."]],"3":[["rescue","부상한 선원부터 구조한다","동료를 살릴 시간을 얻었지만 추격은 늦어졌다."],["chase","적선이 멀어지기 전에 추격한다","적을 놓치지 않았지만 부상자 돌봄은 뒤로 밀렸다."]],"4":[["safe","깊은 수로를 따라 안전하게 우회한다","시간은 걸렸지만 선박을 지킬 가능성이 높아졌다."],["shallow","얕은 지름길로 빠르게 추격한다","약탈선에 접근했으나 좌초 위험을 떠안았다."]],"6":[["rescue","고립된 선원을 구출한다","사람을 구조했지만 일부 화물은 포기해야 했다."],["cargo","버려진 화물을 회수한다","화물을 되찾았으나 구조해야 할 선원이 남았다."],["chase","주력선의 추격을 계속한다","적선과의 거리를 좁혔으나 구조·회수 기회를 놓쳤다."],["exploit","구조할 사람을 외면하고 남의 손실에서 이익을 챙긴다","개인 이익을 남겼지만 위험에 놓인 선원들을 외면했다."]],"7":[["refuse","약탈선장의 거래 제안을 거부한다","불법 거래를 거부하고 상황을 다시 판단했다."],["bargain","거래로 일부 화물을 돌려받을 방안을 듣는다","적은 일부 화물을 내주겠다고 했다. 거래가 정당한지 더 따져야 한다."],["loot","선원 몰래 금화와 약탈품을 받기로 한다","사익이 늘었으나 동료들에게 위험을 숨겼다."]],"8":[["fight","선원들을 준비시키고 적선에 올라 결전한다","선상 결전을 준비했다."],["retreat","남은 선원을 구하고 정상적으로 철수한다","계약 손실이 남더라도 사람부터 구하기로 했다."],["recover","화물부터 확보하고 적선 추격을 중단한다","화물 일부를 회수한 채 적선을 놓아주었다."]]},"stages":["주인공은 호송선에 올라 선원 및 책임자들과 계약과 항로를 확인하고 출항한다.","좁은 물길에서 약탈자가 선박을 기습한다. 첫 실제 교전에서 공격을 막더라도 일부 선원과 화물이 탈취된다.","부상자 구조에 시간을 쓸지, 적이 멀어지기 전 추격에 나설지 판단한다. 회복할 동료와 남은 물자의 수가 달라진다.","큰 배가 통과하기 어려운 곳이 나타나자 작은 배로 추격한다. 조타수가 깊은 수로와 얕은 지름길의 위험을 설명한다.","약탈선의 후미와 선상 전투를 치른다. 배의 손상·남은 인력·구출 기회가 달라진다.","버려진 화물을 회수할지, 고립된 선원을 구출할지, 주력선을 계속 쫓을지 갈린다. 모든 것을 온전히 얻을 시간은 없다.","약탈선장은 화물의 일부와 금화를 주겠다며 추격 중단을 제안한다. 앞선 행동에 따라 그 제안의 무게가 달라진다.","협상·정상 철수·주력선 승선 결전의 선택이 열린다. 철수도 반드시 악행은 아니다.","결전에서는 흔들리는 배 위의 적대자와 실제 전투한다. 승패뿐 아니라 남겨 놓은 구조 대상과 선박의 피해도 계산한다.","항구로 돌아가 생환한 선원, 잃은 화물, 계약상 손실과 받은 대가를 확인한다."]},"C":{"id":"C-last-wall","name":"눈보라의 마지막 방벽","region":"재의 변경백령 · 북부","narration":"혹한의 초소를 지키면서 민간인의 퇴로를 확보해야 한다.","enemy":[["cor172_frost_raider","목책을 공격한 작은 마물",4,1],["cor172_frost_guard","초소 외곽의 마물",5,2],["cor172_frost_boss","혹한의 마물 우두머리",9,2]],"outcomes":{"T":"눈 속에 남은 방벽","N1":"꺼지지 않은 초소의 불","N2":"눈길을 벗어난 사람들","B1":"무너진 목책의 밤","B2":"혼자 돌아온 겨울"},"choices":{"1":[["shelter","여행객과 주민을 안쪽에 모은다","대피자를 안전한 공간에 모았다."],["supply","남은 보급품과 수비 병력을 점검한다","방어에 쓸 물자와 남은 인원을 확인했다."]],"3":[["repair","목책과 약한 곳을 먼저 보강한다","초소 방어가 튼튼해졌다."],["escape","후방 피난로를 확보한다","떠날 길을 미리 마련했다."],["arms","경비병의 무기와 화살을 정비한다","직접 교전을 준비했다."]],"4":[["care","부상자와 의무 담당자에게 충분한 인력을 남긴다","전열은 얇아졌지만 피난민 돌봄을 계속했다."],["wall","가능한 인력을 목책 방어에 투입한다","목책은 지켜졌지만 부상자의 대기 시간이 늘었다."]],"6":[["withdraw","목책이 무너진 구간에서 대피를 시작한다","초소를 포기할 가능성은 커졌지만 사람을 이동시켰다."],["stand","조금 더 버텨 대피 시간을 번다","민간인이 떠날 시간을 벌었지만 퇴로가 좁아졌다."]],"7":[["cover","남아서 피난 대열이 빠져나갈 시간을 번다","사람들을 지키기 위한 방어를 계속했다."],["safe","미리 확보한 퇴로로 질서 있게 이동한다","초소를 떠나더라도 대열을 정리했다."],["steal","보급품을 숨기고 동료에게 자신의 몫을 속인다","개인 물자는 늘었으나 다른 수비병은 부족해졌다."]],"8":[["fight","남은 수비대를 모아 강적에 맞선다","최종 방어선을 편성했다."],["retreat","초소를 포기하고 민간인을 피신시킨다","사람을 살리기 위한 철수를 결정했다."],["abandon","남은 이들을 두고 혼자 살아남을 길을 택한다","민간인이 아직 남았는데도 홀로 떠났다."]]},"stages":["북방 산길의 작은 초소에 여행자와 주민이 눈보라를 피해 모인다. 수비 병력과 물자는 제한되어 있다.","소수 마물이 목책에 나타나 첫 실제 전투가 벌어진다. 파손된 곳과 적의 접근 경로가 드러난다.","목책 보수, 후방 대피길 개척, 화살·무기 정비 중 무엇을 우선할지 선택한다. 하지 못한 일은 이후 약점이 된다.","눈보라가 심해지고 외부 지원이 지연된다. 부상자와 민간인 때문에 수비 인력을 마음대로 모두 전투에 투입할 수 없다.","두 번째 습격에서 방어 준비의 효과를 확인하며 실제 전투한다. 살아남은 인원과 시설 피해가 누적된다.","목책 일부가 무너지고 초소 책임자가 즉시 대피 혹은 더 오래 방어할지를 묻는다.","수비를 계속하면 퇴각 중인 민간인이 시간을 벌지만, 지나치게 오래 버티면 퇴로가 끊긴다. 조기 철수는 사람을 보호할 수 있으나 초소를 포기한다.","마지막 밤에 가장 강력한 개체가 접근한다. 잔여 체력·물자·동료와 마련한 탈출길이 결전의 조건이다.","남아 싸우는 경우 실제 보스전. 철수를 택한 경우에도 길을 확보하지 못했다면 탈출 과정의 피해를 피할 수 없다.","눈이 그친 아침, 초소와 생존자, 남은 물자를 확인한다. 초소 수비 실패와 배신은 같은 행위로 취급하지 않는다."]}};
const id=(r,n)=>'P172'+r+String(n).padStart(2,'0');
const codes=Object.keys(COR172_DATA),battleByCode={A:[3,6,9],B:[2,5,9],C:[2,5,9]};
for(const code of codes){
 const s=COR172_DATA[code],route=code,storyId=s.id,combatScenes=battleByCode[code];
 if(COR146_STORIES[route].some(x=>x.id===storyId))throw Error('COR172 duplicate main '+storyId);
 COR146_STORIES[route].push({id:storyId,name:s.name,start:id(code,1),status:'15편 메인 · 뼈대 연결',desc:s.narration});
 COR150_STORY_HOOKS[storyId]=s.narration;
 for(let b=0;b<3;b++){
  const [eid,name,hp,damage]=s.enemy[b];
  if(COR11_ENEMIES[eid]||COR18_BY_ID[eid])throw Error('COR172 duplicate enemy '+eid);
  COR11_ENEMIES[eid]={name,hp,damage,loot:0,tier:b===2?3:1,behavior:'armored'};
  COR18_BY_ID[eid]={id:eid,event:id(code,combatScenes[b]),name,hp,damage,loot:0,tier:b===2?3:1,behavior:'armored',habitats:[],weight:0};
 }
 for(let n=1;n<=10;n++){
  const eid=id(code,n),opts=s.choices[String(n)]||s.choices[n]||[];
  const ev={id:eid,title:s.name+' · '+n+'번째 국면',region:s.region,type:combatScenes.includes(n)?'본편 전투 · COR 전용':'본편 · 뼈대 연결',text:s.stages[n-1],choices:[]};
  if(combatScenes.includes(n)){
    ev.enemyType=s.enemy[combatScenes.indexOf(n)][0];
    COR11_MONSTER_IDS.push(eid);
  }else if(n===10){
    ev.choices=[{text:'이 이야기의 결과를 받아들이고 삶을 이어 간다',auto:true,result:code==='C'?'눈이 그쳤다. 여기서 이야기는 끝나지만, 이 인물의 모험은 계속할 수 있다.':'앞선 선택과 실제 전투의 결과를 남긴 채 다음 삶으로 나아간다.',ok:{flags:{['cor172'+code+'Finished']:true}},next:'V100'}];
  }else{
    const options=opts.length?opts:[['continue','이야기를 이어 간다','앞서 내린 결정을 안고 다음 장면으로 이동했다.']];
    ev.choices=options.map(([value,label,result])=>({text:label,auto:true,result,ok:{flags:{['cor172'+code+n+'_'+value]:true}},next:(n===8&&['seal','evac','retreat','recover','abandon'].includes(value)?id(code,10):id(code,n+1)),cor172Choice:value}));
  }
  if(EVENT_MAP[eid])throw Error('COR172 duplicate scene '+eid);
  EVENTS.push(ev);EVENT_MAP[eid]=ev;
 }
}
// Keep earlier stories and saves unchanged; only newly selected A5/B5/C5 use this record.
function active(){return !!state?.cor146&&codes.some(r=>state.cor146.story===COR172_DATA[r].id);}
function rec(){if(!active())return null;const r=state.cor146.region;
  state.cor172??={code:r,decisions:{},battles:{},started:true,completed:false,episodeEnding:null};return state.cor172;}
const previousApply=applyChoice;
applyChoice=function(index){
 if(active()&&state?.event?.startsWith('P172')&&!state.pending&&!state.combat){
  const event=EVENT_MAP[state.event],choice=event?.choices?.filter(validChoice)?.[index];
  if(choice?.cor172Choice)rec().decisions[Number(state.event.slice(-2))]=choice.cor172Choice;
 }
 return previousApply(index);
};
const previousFinish=cor22Finish;
cor22Finish=function(){
 const battle=active()&&state?.event?.startsWith('P172')&&state.combat?{stage:Number(state.event.slice(-2)),enemy:state.combat.enemyId,ended:state.autoBattle?.ended}:null;
 previousFinish();
 if(battle&&active()&&state.status==='active'){
   const x=rec();x.battles[battle.stage]=battle.ended==='victory'?'victory':battle.ended==='death'?'death':'withdrawn';
   if(state.pending)state.pending.next=id(x.code,battle.stage+1);
   commit();
 }
};
const previousAvoid=cor22TryAvoid;
cor22TryAvoid=function(){
 const stage=active()&&state?.event?.startsWith('P172')&&state.combat?Number(state.event.slice(-2)):null;
 previousAvoid();
 if(stage&&active()&&state.status==='active'){const x=rec();x.battles[stage]='withdrawn';if(state.pending)state.pending.next=id(x.code,stage+1);commit();}
};
function ending(x){const d=x.decisions,b=x.battles,code=x.code;
 const malicious=code==='A'?(d[2]==='profit'&&d[7]==='loot'):
  code==='B'?(d[7]==='loot'&&d[6]==='exploit'):(d[7]==='steal'&&d[8]==='abandon');
 if(malicious)return 'B2';
 if(code==='A'){
  if(d[8]==='evac')return 'N2';
  if(d[8]==='seal')return 'N1';
  if(b[9]==='victory'&&d[5]==='support'&&d[7]==='block'&&d[2]!=='profit')return 'T';
  return b[9]==='victory'?'N1':'B1';
 }
 if(code==='B'){
  if(d[8]==='retreat')return 'N2';
  if(d[8]==='recover')return 'N1';
  if(b[9]==='victory'&&d[3]==='rescue'&&d[6]==='rescue'&&d[7]!=='loot')return 'T';
  return b[9]==='victory'?'N1':'B1';
 }
 if(d[8]==='retreat'||d[8]==='abandon')return d[8]==='abandon'?'B2':'N2';
 if(b[9]==='victory'&&d[3]==='escape'&&d[7]==='cover')return 'T';
 return b[9]==='victory'?'N1':'B1';
}
const oldNarrative=cor17NarrativeForEvent;
cor17NarrativeForEvent=function(ev){let t=oldNarrative(ev);if(!active()||!ev?.id||!ev.id.startsWith('P172')||ev.id.slice(-2)!=='10')return t;
 const x=rec();if(!x)return t;
 const e=ending(x),title=COR172_DATA[x.code].outcomes[e];
 return t+'\n\n이 이야기에서 남은 결과: 「'+title+'」. 전투의 승리와 주민·시설의 안전은 별도로 계산된다. 이것은 COR 게임 내 에피소드 결과이며 생애가 끝난 것은 아니다.';
};
const oldNext=nextEvent;
nextEvent=function(){
 const final=active()&&state.event==='P172'+state.cor146.region+'10'&&state.pending?.next==='V100';
 if(final){const x=rec(),code=x.code;const result=ending(x);x.episodeEnding=result;x.completed=true;
  state.flags['cor172'+code+'Ending']=result;state.flags.cor42MainCompleted=true;state.flags.cor42MainRoute=code;
  logText('['+COR172_DATA[code].name+'] '+COR172_DATA[code].outcomes[result]+' · 본편 종료, 생애 계속');
 }
 const ret=oldNext();
 if(active()&&state?.event?.startsWith('P172')&&battleByCode[state.cor146.region]?.includes(Number(state.event.slice(-2)))&&!state.combat&&!state.pending&&state.status==='active'){
  state.combat=cor18CombatInit(state.event);
  if(!state.combat)throw Error('COR172 scripted combat unavailable '+state.event);
  commit();renderGame();
 }
 return ret;
};
// Be clear: these are three newly connected combat-oriented main skeletons, not final polished manuscripts.
cor146Render();
const title=()=>document.querySelector('#screen-title .hero .tiny');if(title())title().textContent='v0.0.172 · 메인 15편(기존 12 + 전투형 3) · 새 3편 뼈대 연결';
window.__COR172_QA__=()=>({version:VERSION,outline:'COR_main15_outline_v03',available:Object.fromEntries(Object.entries(COR146_STORIES).map(([k,v])=>[k,v.map(x=>x.name)])),addedMain:codes.length,addedScenes:codes.length*10,addedScriptedFights:codes.length*3,current:state?.cor172||null,event:state?.event||null,combat:state?.combat?.enemyId||null,totalEvents:EVENTS.length,endings:Object.keys(ENDINGS).length,audit:audit()});
})();
