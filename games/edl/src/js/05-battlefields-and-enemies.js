// 5 scenario fields are EDL-only fictional engagements inspired by the approved 1786–1790 northern war.
// The historic timeline does not assert that these specific roads, battle sites or monsters existed.
// v0.77 EDL-only dual-front experiment. Old 24- and 30-post boards stay readable.
const LEGACY_POS=[...([80,135,190,245,300,355,410,465,520].flatMap(y=>[[350,y],[550,y]])),...[110,300,490].flatMap(y=>[[295,y],[605,y]])];
const V076_POS=[132,212,292,372,452].flatMap(y=>[302,344,415,485,556,598].map(x=>[x,y]));
// 16 core posts = left 2x4 (0..7) + right 2x4 (8..15).
// 16 perimeter support posts = west/east flanks and north/south rows (16..31).
const BASE_POS=[
 ...[171,259,347,435].flatMap(y=>[[268,y],[344,y]]),
 ...[171,259,347,435].flatMap(y=>[[528,y],[604,y]]),
 ...[161,251,341,431].map(y=>[153,y]),
 ...[161,251,341,431].map(y=>[724,y]),
 ...[264,344,528,605].map(x=>[x,40]),
 ...[264,344,528,605].map(x=>[x,574])
];
// EDL test parameters: map terrain 0..2 and difficulty addition 0..2; hard cap 4.
const MAP_BLOCKED=Object.freeze({
 pass1786:Object.freeze([]),supply1787:Object.freeze([]),
 woods1788:Object.freeze([18]),stone1789:Object.freeze([25]),
 front1790:Object.freeze([17,22])
});
const EXTRA_BLOCKS=Object.freeze({
 pass1786:[19,21],supply1787:[24,30],woods1788:[28,20],
 stone1789:[16,31],front1790:[26,29]
});
const BLOCK_N_BY_DIFFICULTY=Object.freeze({easy:0,normal:0,hard:1,extreme:2});
// Original v0.76 terrain and 30-slot board, kept for already-saved battles.
const V076_MAP_BLOCKED=Object.freeze({pass1786:[],supply1787:[7],woods1788:[8,20],stone1789:[2,15],front1790:[9,17,23]});
const V076_EXTRA_BLOCKS=Object.freeze({pass1786:[14,22,26,6],supply1787:[15,23,26,6],woods1788:[14,23,25,6],stone1789:[9,22,26,7],front1790:[14,25,6,28]});
const V076_BLOCK_N_BY_DIFFICULTY=Object.freeze({easy:0,normal:1,hard:2,extreme:4});
let legacyMapActive=false,compactMapActive=false;
function blockedSlotsFor(mapId,mode,legacy=false,compact=compactMapActive){
 // v1.89: normal 32-post expeditions have no blocked posts. Keep original compact/legacy restoration.
 if(legacy||!compact)return [];
 const base=(compact?V076_MAP_BLOCKED:MAP_BLOCKED)[mapId]||[];
 const extra=((compact?V076_EXTRA_BLOCKS:EXTRA_BLOCKS)[mapId]||[]).filter(i=>!base.includes(i));
 const count=(compact?V076_BLOCK_N_BY_DIFFICULTY:BLOCK_N_BY_DIFFICULTY)[mode]??0;
 return [...base,...extra.slice(0,count)];
}
function isSlotBlocked(i){return blockedSlotsFor(currentMap.id,game?.difficulty||'normal',legacyMapActive).includes(i);}
function accessibleSlotCount(){return POS.length-blockedSlotsFor(currentMap.id,game?.difficulty||'normal',legacyMapActive).length;}

const MAPS=[
 {id:'pass1786',year:1786,name:'겨울 협곡 전초선',desc:'빙설 협곡의 좁은 보급로를 방어합니다.',terrain:'winter',accent:'#b5d5dc',landmark:'폐허가 된 고갯길',bossName:'협곡의 거수',bossColor:'#ed9b58',bossTrait:'charge',bossSkill:'협곡 돌진 · 잠시 빠르게 진군',enemyWeights:{raider:32,hound:27,brute:21,scuttler:20},
 track:[[48,130],[139,142],[259,141],[369,130],[486,149],[609,136],[727,142],[816,154],[826,224],[801,261],[665,262],[549,265],[423,260],[303,265],[184,256],[95,267],[72,319],[106,360],[230,362],[349,361],[473,365],[601,357],[729,370],[817,379],[827,446],[746,477],[624,473],[491,472],[371,472],[239,480],[127,480],[70,500],[45,440],[48,364],[49,278],[41,202]],slots:BASE_POS},
 {id:'supply1787',year:1787,name:'설원 보급로',desc:'거센 눈보라 속 군수 이동로.',terrain:'blizzard',accent:'#b7deed',landmark:'눈보라 보급로',bossName:'설원 돌격 거수',bossColor:'#bad9e8',bossTrait:'ice',bossSkill:'빙갑 외피 · 잠시 받는 피해 감소',enemyWeights:{raider:20,hound:16,brute:24,scuttler:15,frost:25},
 track:[[54,136],[145,148],[255,147],[365,136],[482,155],[615,142],[733,148],[812,160],[822,221],[797,258],[671,259],[555,262],[419,257],[299,262],[180,253],[101,264],[78,323],[102,364],[226,366],[345,365],[479,369],[607,361],[725,374],[813,383],[823,440],[752,471],[630,467],[487,466],[367,466],[235,474],[133,474],[76,494],[41,440],[44,364],[45,278],[47,202]],slots:BASE_POS},
 {id:'woods1788',year:1788,name:'검은 침엽수림',desc:'침엽수림의 옛길.',terrain:'forest',accent:'#8cd7ba',landmark:'흐린 숲길',bossName:'수림의 포식 거수',bossColor:'#c48e94',bossTrait:'hunt',bossSkill:'수림의 호출 · 주변 빠른 마물 가속',enemyWeights:{raider:22,hound:24,brute:8,scuttler:19,skulk:27},
 track:[[50,125],[141,137],[261,136],[371,125],[478,144],[611,131],[729,137],[818,149],[828,228],[793,265],[667,266],[551,269],[425,264],[305,269],[176,260],[97,271],[74,315],[108,356],[232,358],[341,357],[475,361],[603,353],[731,366],[819,375],[819,453],[748,484],[626,480],[493,479],[373,479],[231,487],[129,487],[72,507],[47,440],[50,364],[41,278],[43,202]],slots:BASE_POS},
 {id:'stone1789',year:1789,name:'북방 석교 전선',desc:'산악 석교와 암반 고원.',terrain:'rock',accent:'#dfbc95',landmark:'낡은 석교',bossName:'암반의 파쇄 거수',bossColor:'#deaf83',bossTrait:'crack',bossSkill:'갑피 균열 · 보스와 중장갑 마물 약점 노출',enemyWeights:{raider:24,hound:10,brute:35,scuttler:11,frost:20},
 track:[[56,134],[137,146],[257,145],[367,134],[484,153],[617,140],[725,146],[814,158],[824,224],[799,261],[673,262],[547,265],[421,260],[301,265],[182,256],[103,267],[70,321],[104,362],[228,364],[347,363],[481,367],[599,359],[727,372],[815,381],[825,445],[754,476],[622,472],[489,471],[369,471],[237,479],[135,479],[68,499],[43,440],[46,364],[47,278],[49,202]],slots:BASE_POS},
 {id:'front1790',year:1790,name:'최종 침공로',desc:'장기전의 최종 방어 지점.',terrain:'dusk',accent:'#deb49c',landmark:'북쪽 침공로',bossName:'침공로 선봉 거수',bossColor:'#f3b17d',bossTrait:'march',bossSkill:'침공의 신호 · 주변 마물 진군 가속',enemyWeights:{raider:25,hound:20,brute:24,scuttler:11,frost:10,skulk:10},
 track:[[52,132],[143,144],[263,143],[363,132],[480,151],[613,138],[731,144],[820,156],[820,219],[795,256],[669,257],[553,260],[427,255],[297,260],[178,251],[99,262],[76,324],[110,365],[224,367],[343,366],[477,370],[605,362],[733,375],[811,384],[821,445],[750,476],[628,472],[495,471],[365,471],[233,479],[131,479],[74,499],[49,440],[42,364],[43,278],[45,202]],slots:BASE_POS}
];
const DEFENSE_CIRCUIT=[[460,32],[462,80],[466,140],[467,200],[465,265],[462,340],[466,400],[469,468],[467,550],[449,562],[431,549],[428,470],[427,400],[430,335],[427,265],[430,195],[429,132],[434,70]];
const V076_TRACK_SHAPES=Object.freeze({
 pass1786:{left:378,right:522,top:88,bottom:498,bend:0},
 supply1787:{left:373,right:526,top:100,bottom:490,bend:2},
 woods1788:{left:366,right:534,top:94,bottom:502,bend:-3},
 stone1789:{left:375,right:526,top:98,bottom:493,bend:4},
 front1790:{left:368,right:535,top:91,bottom:505,bend:-2}
});
function compactTrack(mapId){const {left:L,right:R,top:T,bottom:B,bend:d}=V076_TRACK_SHAPES[mapId];
 return [[L,T],[R,T],[R+1,T+90],[R+d,T+205],[R-1,B-95],[R,B],[L,B],[L-1,B-95],[L-d,T+205],[L+1,T+90]];}
// Each wave splits ordinary enemies in half. Boss travels a SINGLE outer circuit,
// never the central gap. Routes are fixed per map; no cross-lane teleportation.
const FRONT_OFFSETS={pass1786:0,supply1787:3,woods1788:-4,stone1789:2,front1790:-2};
function splitTracks(mapId){const d=FRONT_OFFSETS[mapId]||0;
 const left=[[251,111],[345,111],[392,136],[404+d,213],[403+d,356],[389,465],[346,494],[255,494],[222,463],[213-d,357],[213-d,246],[221,145]];
 const right=[[512,111],[605,111],[649,136],[662-d,213],[662-d,356],[647,465],[609,494],[512,494],[476,463],[468+d,357],[468+d,246],[477,145]];
 const boss=[[200,83],[439,80],[680,83],[700,148],[700,453],[670,527],[438,535],[207,527],[176,453],[176,148]];
 return {left,right,boss};
}
MAPS.forEach((m,n)=>{
 const shift=[0,4,-4,2,-2][n];
 m.legacyTrack=DEFENSE_CIRCUIT.map(([x,y],i)=>[x,y+(i>=1&&i<=6?shift:i>=10&&i<=15?-shift:0)]);
 m.legacySlots=LEGACY_POS;
 m.compactTrack=compactTrack(m.id);m.compactSlots=V076_POS;
 m.routes=splitTracks('pass1786');m.track=m.routes.boss;m.slots=BASE_POS;
 m.enemyWeights=Object.freeze({raider:25,hound:20,brute:24,scuttler:11,frost:10,skulk:10});
});
// EDL-only field modifier experiment. Two special slots, no road or unit limit change.
// All map traits are fixed and minor; slot types are distinct to avoid two identical power spikes.
const MAP_FIELD_TRAITS=Object.freeze({
 pass1786:Object.freeze({name:'협곡의 시야',desc:'모든 기물 사거리 +5',range:5}),
 supply1787:Object.freeze({name:'보급로 정비',desc:'공격속도 +3%, 지원 오라 +3% (상대적)',rate:.03,support:.03}),
 woods1788:Object.freeze({name:'수림 추적',desc:'야수형·그림자 마물에 대한 피해 +4%',vsFast:.04}),
 stone1789:Object.freeze({name:'암반 균열 활용',desc:'거대·빙갑 마물에 대한 피해 +4% (기존 석교 보정 유지)',vsHeavy:.04}),
 front1790:Object.freeze({name:'전열 결집',desc:'모든 공격 피해 +3%',damage:.03})
});
const SPECIAL_FIELD_TRAITS=Object.freeze([
 Object.freeze({id:'watch',name:'망루터',desc:'사거리 +8 (공격·지원)',range:8,color:'#ead187'}),
 Object.freeze({id:'forge',name:'보강 발판',desc:'공격 피해 +7% / 지원 오라 +7%',damage:.07,support:.07,color:'#e8a885'}),
 Object.freeze({id:'drill',name:'훈련 진지',desc:'공격속도 +6% / 지원 오라 +6%',rate:.06,support:.06,color:'#84d9bd'}),
 Object.freeze({id:'beacon',name:'봉화의 터',desc:'공격 피해 +4%·사거리 +3 / 지원 오라 +8%',damage:.04,range:3,support:.08,color:'#b7a4f4'})
]);
const SPECIAL_FIELD_BY_ID=Object.fromEntries(SPECIAL_FIELD_TRAITS.map(e=>[e.id,e]));
function newFieldTraits(runId,mapId,difficulty='normal'){
 let h=2166136261;for(const c of runId+'|'+mapId){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0;}
 const next=()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return (h>>>0);};
 const blocked=new Set(blockedSlotsFor(mapId,difficulty));
 const slots=Array.from({length:BASE_POS.length},(_,i)=>i).filter(i=>!blocked.has(i)),kinds=SPECIAL_FIELD_TRAITS.map(e=>e.id);
 const chosen=[];for(let i=0;i<2;i++){
  const index=next()%slots.length,slot=slots.splice(index,1)[0];
  const kind=kinds.splice(next()%kinds.length,1)[0];chosen.push({slot,kind});
 }
 return {enabled:true,version:1,slots:chosen};
}
function validFieldTraits(x){return !!x&&x.enabled===true&&x.version===1&&Array.isArray(x.slots)&&x.slots.length===2&&
 x.slots.every(t=>Number.isInteger(t.slot)&&t.slot>=0&&t.slot<BASE_POS.length&&!!SPECIAL_FIELD_BY_ID[t.kind])&&
 x.slots[0].slot!==x.slots[1].slot&&x.slots[0].kind!==x.slots[1].kind;}
function activeFieldTraits(){return false;} // v1.89 ordinary expeditions; challenge generator retained
function slotFieldTrait(slot){return activeFieldTraits()?SPECIAL_FIELD_BY_ID[game.fieldTraits.slots.find(e=>e.slot===slot)?.kind]||null:null;}
function mapFieldTrait(){return null;} // 일반 원정 전장 강화 없음
function unitFieldRange(u){return (mapFieldTrait()?.range||0)+(slotFieldTrait(u?.slot)?.range||0);}
function unitFieldRate(u){return 1+(mapFieldTrait()?.rate||0)+(slotFieldTrait(u?.slot)?.rate||0);}
function unitFieldDamage(u){return 1+(mapFieldTrait()?.damage||0)+(slotFieldTrait(u?.slot)?.damage||0);}
function unitFieldSupport(u){return 1+(mapFieldTrait()?.support||0)+(slotFieldTrait(u?.slot)?.support||0);}
function targetFieldDamage(e){const f=mapFieldTrait();return 1+(f?.vsFast&&['hound','skulk'].includes(e.type)?f.vsFast:0)+(f?.vsHeavy&&['brute','frost'].includes(e.type)?f.vsHeavy:0);}
function fieldSlotText(slot){
 if(isSlotBlocked(slot))return '봉쇄 진지 '+(slot+1)+'번 · '+currentMap.landmark+' 지형 · 배치 불가';
 const f=slotFieldTrait(slot);
 return f?('특수 진지 '+(slot+1)+'번 · '+f.name+' · '+f.desc):'일반 진지 '+(slot+1)+'번 · 사거리 미리보기 가능';
}
function refreshFieldTraits(){const el=$('fieldTraits');if(!el)return;
 if(!game){el.textContent='전장 선택 대기';return;}
 const f=FIELD_BY_ID[fieldForMap(currentMap.id)];el.textContent='전장 난이도 '+f.name+' · '+fieldPenaltyLabel(currentMap.id)+' · 정산 보급 '+Math.round(f.supply*100)+'% · 일반 전리품 확률 배율 '+Math.round(f.drop*100)+'% | 일반 진지 '+accessibleSlotCount()+'/'+POS.length+'곳 · 특수 강화 진지 없음';
}


// 1786-90 game-only heroes; real characters' war attendance is NOT thereby canonized.
// Only Kaled and the unnamed royal commander are explicitly linked to the war by EH34.
// Other named persons appear solely as hypothetical EDL game guest heroes.
// Role-named placeholders are EDL-only candidates, not new common-canon persons.
// EDL-only gameplay traits. Named nonparticipants remain hypothetical guest heroes,
// role-title placeholders remain EDL-specific (not new EH34 people).
// Exactly one modest active or passive specialty per legendary; there is still no hero recruitment.
const HERO_POOLS={
 archer:[{name:'아이리스 윈드러너',status:'정사 인물 · EDL 가상 참전',trait:'wind',skill:'신속 사격',desc:'공격속도 +9%'},{name:'궁수 두 번째 영웅 (미정)',status:'후보 미확정',trait:'longshot',skill:'원거리 저격',desc:'사거리 +18'},{name:'북방 연합 사수장',status:'EDL 작품 전용 임시 후보',trait:'hybrid',skill:'복합 사격',desc:'공격 피해 +6% · 사거리 +12'}],
 spear:[{name:'칼레드 펜릴',status:'정사 북방 지휘관 · EDL 참전',trait:'hold',skill:'진형 견제',desc:'적 둔화 2초 · 이동속도 35% 감소'},{name:'엘레나 벤 로렌',status:'정사 인물 · EDL 가상 참전 · 보조 후보',trait:'command',skill:'전선 지휘',desc:'인접 아군 공격속도 +9%'},{name:'협곡 전열 지휘관',status:'EDL 작품 전용 임시 후보',trait:'hybrid',skill:'전열 협동',desc:'공격 피해 +6% · 사거리 +12'}],
 crossbow:[{name:'쇠뇌 영웅 (미정)',status:'인물 미선정 · EDL 임시 표시',trait:'pierce',skill:'연쇄 관통',desc:'관통 보조 피해 55% → 72%'},{name:'쇠뇌 두 번째 영웅 (미정)',status:'인물 미선정',trait:'armor',skill:'갑주 파쇄',desc:'중장갑 마물 추가 피해 +10%'},{name:'북방 철시 대장',status:'EDL 작품 전용 임시 후보',trait:'hybrid',skill:'혼성 쇠뇌',desc:'공격 피해 +6% · 사거리 +12'}],
 engineer:[{name:'레아',status:'승인 소설 인물 · EDL 가상 공병 · 시대 연결 미확인',trait:'boss',skill:'거수 저격',desc:'보스 피해 +12%'},{name:'공병 두 번째 영웅 (미정)',status:'인물 미선정',trait:'steady',skill:'정비 숙련',desc:'공격속도 +9%'},{name:'요새 방어 공병장',status:'EDL 작품 전용 임시 후보',trait:'hybrid',skill:'복합 공병술',desc:'공격 피해 +6% · 사거리 +12'}],
 scout:[{name:'로웬',status:'승인 소설 인물 · 전직 정찰병 · 시대 연결 미확인',trait:'mark',skill:'정밀 표식',desc:'표식 피해 증폭 16% → 22%'},{name:'정찰 두 번째 영웅 (미정)',status:'인물 미선정',trait:'trail',skill:'기동 저지',desc:'표식 사격에 0.7초 둔화 추가'},{name:'북방 선봉 척후장',status:'EDL 작품 전용 임시 후보',trait:'hybrid',skill:'전술 정찰',desc:'공격 피해 +6% · 사거리 +12'}],
 supply:[{name:'마레나 티스발',status:'정사 인물 · EDL 가상 참전',trait:'aura',skill:'전열 보급',desc:'최고 등급 보급 오라 +60% → +74%'},{name:'발테르 에르텐발트',status:'정사 인물 · 보조 후보',trait:'radius',skill:'광역 보급',desc:'공격속도 지원 범위 +32'},{name:'방어선 병참 지휘관',status:'EDL 작품 전용 임시 후보',trait:'hybrid',skill:'전선 연계',desc:'지원 효과 +4%p · 범위 +14'}],
 mage:[{name:'메르비린 폰 아스트라',status:'정사 인물 · EDL 가상 참전',trait:'blast',skill:'대확산 주문',desc:'전설 기본 피해 신규 +10% / 구기록 +70% · 폭발 반경 86 · 주변 피해 82%'},{name:'오델리아 로체',status:'정사 인물 · 보조 후보',trait:'arcane',skill:'거수 파멸술',desc:'전설 기본 피해 신규 +10% / 구기록 +70% · 보스 추가 피해 +65%'},{name:'북방 전술마도사',status:'EDL 작품 전용 임시 후보',trait:'hybrid',skill:'융합 마술',desc:'공격 피해 +6% · 사거리 +12'}],
 dwarf:[{name:'드워프 전설 (이름 미정)',status:'EDL 전용 개발후보',trait:'hammermaster',skill:'강철 파쇄',desc:'갑피 약화 16% · 전열 강타 2체'},{name:'드워프 전설 후보 (이름 미정)',status:'EDL 전용 개발후보',trait:'steady',skill:'전열 재정비',desc:'공격속도 +20%'},{name:'드워프 지휘관 후보 (이름 미정)',status:'EDL 전용 개발후보',trait:'hybrid',skill:'연계 공세',desc:'공격 피해 +6% · 사거리 +12'}]
};
const LEGACY_HERO_PROFILES={
 '석교 쇠뇌대장':{name:'석교 쇠뇌대장',trait:'pierce',skill:'연쇄 관통',desc:'관통 보조 피해 55% → 72%'},
 '북방 공병대장':{name:'북방 공병대장',trait:'boss',skill:'거수 저격',desc:'보스 피해 +12%'},
 '산악 척후대장':{name:'산악 척후대장',trait:'mark',skill:'정밀 표식',desc:'표식 피해 증폭 16% → 22%'}
};
function heroProfile(u){if(u?.tier===6&&REWORK_LEGEND_TYPES[u.type])return {name:u.heroName||type(u.type).name,trait:'rework',skill:type(u.type).description,desc:'신규 전설 조합 · EDL 독립 시험',status:'게임 전용 시험설정'};if(!u||u.tier!==6||!u.heroName)return null;
 if(u.heroLegacyTrait==='blast'&&u.heroName==='오델리아 로체')return {name:u.heroName,trait:'blast',skill:'대확산 주문',desc:'전설 기본 피해 신규 +10% / 구기록 +70% · 폭발 반경 86 · 주변 피해 82%'};
 if(Number.isInteger(u.heroVariant)&&u.heroVariant>=0&&u.heroVariant<=1)return HERO_POOLS[u.type]?.[u.heroVariant]||null;
 return (HERO_POOLS[u.type]||[]).find(x=>x.name===u.heroName)||LEGACY_HERO_PROFILES[u.heroName]||null;}
function heroTrait(u){return heroProfile(u)?.trait||null;}
function growthArcherRate(kind){return 1+((game?.fusionReworkVersion===1?reworkHasBase(kind,'archer'):kind==='archer')?(game?.growth?.archerRate||0):0);}
function roleStep232(t){return t===5.5?3:Math.max(0,Math.min(3,t-3));}
function roleRate232(u){return game?.fusionReworkVersion===1?(u.type==='archer'?(u.tier===1?1.06:1.12):u.type==='skirmish_archer'?1.04+.03*roleStep232(u.tier):1):1;}
function heroRate(u){const h=heroTrait(u);return h==='steady'&&u.type==='dwarf'?1.20:(h==='wind'||h==='steady'?1.09:1);}
function unitRange(u){const extra=reworkPrecisionRange(u)+vExtraRange(u)+(heroTrait(u)==='hybrid'?(u.type==='supply'?14:12):0);
 const r=u.type==='supply'?148+(u.tier-1)*(fusionBalanceEnabled()?V118_SUPPORT_RANGE_STEP:10)+(fusionBalanceEnabled()&&u.tier===6?18:0)+(heroTrait(u)==='radius'?32:0)+extra+unitFieldRange(u):type(u.type).r+(u.tier-1)*11+(heroTrait(u)==='longshot'?18:0)+extra+unitFieldRange(u);
 const g=game?.growth,scoutTarget=game?.fusionReworkVersion===1?reworkHasBase(u.type,'scout'):u.type==='scout',crossbowSpearTarget=game?.fusionReworkVersion===1?(reworkHasBase(u.type,'crossbow')||reworkHasBase(u.type,'spear')):['crossbow','spear'].includes(u.type),bonus=(g?.globalRange||0)+(scoutTarget?(g?.scoutRange||0):0)+(crossbowSpearTarget?(g?.crossbowSpearRange||0):0)+(growthMagicTarget(u.type)?(g?.magicRange||0):0);
 return r*(1+bonus);}
const ENEMY_KINDS={
 raider:{label:'습격 마물',color:'#be6f61',speed:42,hp:1,armor:1,r:8},
 hound:{label:'야수형 마물',color:'#d3a373',speed:68,hp:.72,armor:1,r:7},
 brute:{label:'거대 마물',color:'#806f89',speed:28,hp:2.4,armor:.82,r:11},
 scuttler:{label:'군집형 마물',color:'#aa9a75',speed:51,hp:1.15,armor:.94,r:8},
 frost:{label:'빙갑 마물',color:'#9ebbc6',speed:34,hp:1.65,armor:.89,r:10},
 skulk:{label:'그림자 마물',color:'#70896b',speed:77,hp:.58,armor:1,r:6}
};
// v0.12.9 had physical/fire/frost/arcane/lightning enemy weakness. New game's
// six enemy roles are not the same as the old enemy IDs, so this mapping is a
// deliberate EDL-only balance proposal, not a claim of identical monster data.
// One weakness per monster, no elemental subclasses, no defensive resistance.
const ENEMY_WEAKNESS={
 raider:{kind:'physical',bonus:.06}, hound:{kind:'magic',bonus:.12},
 brute:{kind:'physical',bonus:.05}, scuttler:{kind:'magic',bonus:.13},
 frost:{kind:'magic',bonus:.12}, skulk:{kind:'physical',bonus:.06}
};
const BOSS_WEAKNESS={
 pass1786:{kind:'magic',bonus:.10}, supply1787:{kind:'magic',bonus:.10},
 woods1788:{kind:'physical',bonus:.06}, stone1789:{kind:'magic',bonus:.10},
 front1790:{kind:'physical',bonus:.06}
};
const ATTACK_NAMES={physical:'물리',magic:'마법'};
function weaknessFor(e){return (e?.boss||e?.elite)?BOSS_WEAKNESS[activeBoss().id]:ENEMY_WEAKNESS[e?.type];}
function attackKindOf(typeId){return type(typeId)?.attack||null;}
function weaknessText(w){return w?ATTACK_NAMES[w.kind]+' +'+Math.round(w.bonus*100)+'%':'없음';}
function mapThreatSnapshot(map=currentMap){
 const weights=map.enemyWeights;
 const heavy=(weights.brute||0)+(weights.frost||0);
 const weightedHp=Object.entries(weights).reduce((sum,[id,w])=>sum+w*ENEMY_KINDS[id].hp,0)/100;
 const weightedArmor=Object.entries(weights).reduce((sum,[id,w])=>sum+w*ENEMY_KINDS[id].armor,0)/100;
 return {heavy,weightedHp,weightedArmor,iceShield:activeBoss().bossTrait==='ice'?.18:0};
}
let lastWeakGuideKey=null;
function refreshWeaknessGuide(){
 const map=currentMap,el=$('weaknessGuide');if(!el)return;
 const entries=Object.keys(map.enemyWeights).map(id=>({name:ENEMY_KINDS[id].label,w:ENEMY_WEAKNESS[id]}));
 entries.push({name:activeBoss().bossName,w:BOSS_WEAKNESS[activeBoss().id],boss:true});
 const rows=entries.map(v=>'<div class="weakEntry'+(v.boss?' boss':'')+'"><span>'+escapeHtml(v.name)+'</span><span class="weakTag '+v.w.kind+'">'+weaknessText(v.w)+'</span></div>').join('');
 const t=mapThreatSnapshot(map);
 const extra=activeBoss().bossTrait==='ice'?' · 빙갑 보스 방어 발동 4초 동안 받는 피해 18% 감소. 마법 약점과 보스 발동 시점을 구분해 대응하세요.':' · 모든 일반 전장 공통 마물 구성입니다.';
 el.innerHTML=rows+'<div class="mapThreatInfo"><strong>전장 위협 요약:</strong> 중장형 '+t.heavy+'% · 일반 마물 가중 평균 체력계수 '+t.weightedHp.toFixed(2)+' · 평균 갑피 피해계수 '+t.weightedArmor.toFixed(2)+extra+'</div>';
}
let currentMap=MAPS[0],TRACK=currentMap.track,POS=currentMap.slots,SEG=[],TRACKLEN=0,terrainCache=null;
let ROUTES={},routeLengths={};
function buildCircuit(points){let sum=0;const seg=[];for(let i=0;i<points.length;i++){
 const a=points[i],b=points[(i+1)%points.length],d=Math.hypot(b[0]-a[0],b[1]-a[1]);seg.push({a,b,d,s:sum});sum+=d;}
 return {points,seg,length:sum};}
function applyMap(mapId,legacy=false,compact=false){
 legacyMapActive=!!legacy;compactMapActive=!legacy&&!!compact;
 currentMap=MAPS.find(m=>m.id===mapId)||MAPS[0];
 TRACK=legacyMapActive?currentMap.legacyTrack:compactMapActive?currentMap.compactTrack:currentMap.routes.boss;
 POS=legacyMapActive?currentMap.legacySlots:compactMapActive?currentMap.compactSlots:currentMap.slots;
 const boss=buildCircuit(TRACK);SEG=boss.seg;TRACKLEN=boss.length;
 ROUTES=legacyMapActive||compactMapActive?{boss,left:boss,right:boss}:{boss,left:buildCircuit(currentMap.routes.left),right:buildCircuit(currentMap.routes.right)};
 routeLengths={boss:ROUTES.boss.length,left:ROUTES.left.length,right:ROUTES.right.length};
 vCoverageCache.clear();terrainCache=null;
 $('currentMapName').textContent=currentMap.name;
 $('contextLine').textContent='안식기원 '+currentMap.year+'년 · 재의 변경백령 북방 방어선 · EDL 작품 전용 가상 전술 시험';
}
applyMap(currentMap.id);
const INIT=[]; // No predefined towers: recruit from starting supply and place them yourself.

// Titles are purely visual; prior extreme bestWave is the sole source of truth.
// Thresholds match the publicly listed extreme challenges; no secret extra rewards.
const EXTREME_TITLES=Object.freeze([
 {wave:30,name:'북방의 첫 기록'},
 {wave:50,name:'굳건한 방벽'},
 {wave:65,name:'겨울의 파수꾼'},
 {wave:80,name:'끝없는 전선의 수호자'},
 {wave:100,name:'백 공세의 증인'},
  {wave:110,name:'백열 공세의 관문'},
 {wave:125,name:'북방의 전설적 기록자'},
 {wave:150,name:'백오십 공세의 수호자'},
 {wave:175,name:'전선을 넘어선 기록자'},
 {wave:200,name:'끝없는 북방의 파수꾼'},
  {wave:225,name:'이백스물다섯 번째 봉화'},
  {wave:250,name:'이백쉰 번째 겨울'},
  {wave:300,name:'삼백 공세의 수호자'}
]);
function earnedTitle(p){const n=p?GROWTH.missionGroupBest(p,'vh'):0;return EXTREME_TITLES.filter(t=>n>=t.wave).at(-1)||null;}
