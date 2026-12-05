const UNIT_TYPES=[
 {id:'archer',attack:'physical',name:'변경백령 궁수조',short:'궁수',p:19,c:'#b8ca86',dmg:15,cd:0.78,r:154,proj: '#e7d4a9',description:'균형 잡힌 지속 화력. Ⅲ등급부터 다중 화살.'},
 {id:'spear',attack:'physical',name:'변경백령 창병조',short:'창병',p:19,c:'#93a6d5',dmg:12,cd:0.62,r:91,proj:'#c2b5a9',description:'근접 저지. 명중한 마물의 이동을 잠깐 둔화.'},
 {id:'crossbow',attack:'physical',name:'왕국 쇠뇌조',short:'쇠뇌',p:17,c:'#daa778',dmg:32,cd:1.42,r:166,proj:'#dcb382',description:'무거운 탄체로 높은 단일 피해와 관통.'},
 {id:'engineer',attack:'physical',name:'왕국 공병조',short:'공병',p:13,c:'#d1a2bc',dmg:46,cd:2.18,r:189,proj:'#f0ba8b',description:'노포 공격과 대형·보스 추가 피해. 기본 보스·거대형 피해 특화. 신규 v0.97에서는 주변 지원 효과 없음(이전 v0.96 저장은 기존 효과 유지).'},
 {id:'scout',attack:'physical',name:'북방 척후병',short:'척후',p:11,c:'#82ccca',dmg:10,cd:0.58,r:189,proj:'#b0e9d7',description:'빠른 사격과 표적 표시로 후속 피해 증가.'},
 {id:'supply',attack:null,name:'전선 보급조',short:'보급',p:9,c:'#b3d38f',dmg:0,cd:0,r:112,proj:'#9deb97',description:'주변 아군을 지원하여 공격 속도 15% 증가.'},
 {id:'mage',attack:'magic',name:'왕국 전장마법사',short:'마법',p:7,c:'#bd9ee7',dmg:28,cd:1.56,r:168,proj:'#d9b2f4',description:'범위 공격. 밀집 마물에 특히 효과적.'},
 {id:'dwarf',attack:'physical',name:'드워프 중장대',short:'드워프',p:5,c:'#b7ac83',dmg:29,cd:1.16,r:130,proj:'#e5c88e',description:'짧은 거리의 쇠망치 공격. 중장갑·보스에 2.6초 갑피 약화(물리 피해 +9%). Ⅲ등급부터 인접 1체에 충격 피해.'}
];
// EDL v0.64 isolated hybrid-lab classes: never enter random recruitment or the legendary pool.
// Same-tier II–V entrance recipes; identical hybrid pairs still upgrade III/IV/V. Hybrid V is terminal.
const SPECIAL_TYPES=Object.freeze({
 formation:{id:'formation',attack:'physical',name:'방진 사수대',short:'방진 사수',p:0,c:'#e2c898',dmg:11,cd:1.13,r:137,proj:'#d4dfa7',description:'궁수+창병의 합성. 둔화·3번째 발사의 제압 유지. 신규 v0.98에서는 Ⅲ등급부터 다중 화살(주대상 100%+추가대상 35%, Ⅴ부터 2추가대상 각 30%), Ⅳ부터 최대 5체 제압. 이전 경기 규칙 보존. 전설 불가.'},
 arcane_support:{id:'arcane_support',attack:'magic',name:'마력 지원대',short:'마력 지원',p:0,c:'#bcacec',dmg:9,cd:2.13,r:164,proj:'#e1c4ff',description:'마법Ⅱ+보급Ⅱ. 약한 광역 둔화·기본 지원. 주변 아군의 공격 범위 안에 둔화·표식 적이 있으면 조건부 공격속도 +6~9%p 공명(보급조와 병용 가능, 마력 지원대끼리 중복 불가). 동일 특수 2기로 Ⅴ까지, 전설 불가.'},
 runic_marksman:{id:'runic_marksman',attack:'magic',name:'마궁 저격대',short:'마궁 저격',p:0,c:'#9ac0ef',dmg:20,cd:1.30,r:186,proj:'#b2d1ff',description:'궁수+마법의 합성. 장거리 마법 저격·고립 적 추가 피해(신규 +40~46%) 유지. v0.98에서는 주변 1체에 24% 마력 잔향, Ⅳ부터 주변 2체에 각 23%. 광역 마법사보다 좁은 파급, 전설 불가. 이전 경기 보존.'},
 vanguard_supply:{id:'vanguard_supply',attack:'physical',name:'전열 보급대',short:'전열 보급',p:0,c:'#e2b282',dmg:11,cd:1.28,r:125,proj:'#f0caa0',description:'창병+보급의 합성. 전열 공격·접근 적 상대 아군 피해 +7.5~11.1% 지원 유지. v0.98에는 짧은 타격 둔화(0.75초)와 기본 공속 지원 +7~10%(일반 보급과 중복 불가) 추가. 전설 불가. 이전 경기 보존.'}
});
// v0.75: exactly three NEW recipes across same tiers II..V. arcane_support remains a historical unit
// definition only for byte-preserving old saves; it cannot be crafted anew.
const SPECIAL_PAIRS=Object.freeze({formation:['archer','spear'],vanguard_supply:['spear','supply'],runic_marksman:['archer','mage']});

// Original-engine branch v1.20: EDL-only 5/10/12 recipe structure. No cross-project rules.
const REWORK_BASE_IDS=Object.freeze(['archer','spear','crossbow','engineer','scout']);
const REWORK_UPPER_TYPES=Object.freeze({formation:{id:'formation',name:'방진 사수대',short:'방진 사수대',attack:'physical',dmg:18,cd:1.05,r:146,c:'#b8ca86',proj:'#d4dbe5',description:'제압·다중 공격 · EDL 새 조합 후보',baseRecipe:['archer','spear']},
piercer:{id:'piercer',name:'관통 사수대',short:'관통 사수대',attack:'physical',dmg:29,cd:1.35,r:170,c:'#daa778',proj:'#d4dbe5',description:'관통·직선 공격 · EDL 새 조합 후보',baseRecipe:['archer','crossbow']},
blast_arrow:{id:'blast_arrow',name:'폭발 화살대',short:'폭발 화살대',attack:'physical',dmg:31,cd:1.42,r:162,c:'#d1a2bc',proj:'#d4dbe5',description:'폭발·범위 피해 · EDL 새 조합 후보',baseRecipe:['archer','engineer']},
skirmish_archer:{id:'skirmish_archer',name:'척후 궁수대',short:'척후 궁수대',attack:'physical',dmg:17,cd:0.7,r:170,c:'#82ccca',proj:'#d4dbe5',description:'기동·추적 · EDL 새 조합 후보',baseRecipe:['archer','scout']},
wall_crossbow:{id:'wall_crossbow',name:'창벽 쇠뇌대',short:'창벽 쇠뇌대',attack:'physical',dmg:27,cd:1.18,r:155,c:'#93a6d5',proj:'#d4dbe5',description:'전열 관통 · EDL 새 조합 후보',baseRecipe:['spear','crossbow']},
siege_guard:{id:'siege_guard',name:'공성 수비대',short:'공성 수비대',attack:'physical',dmg:34,cd:1.48,r:144,c:'#d0aa78',proj:'#d4dbe5',description:'공성·저지 · EDL 새 조합 후보',baseRecipe:['spear','engineer']},
watch_line:{id:'watch_line',name:'전열 보급대',short:'전열 보급대',attack:'physical',dmg:16,cd:0.95,r:132,c:'#e2b282',proj:'#d4dbe5',description:'인접 타워 공속 +10%(Ⅲ), +13%(Ⅳ) · 가장 강한 지원 1개만 적용',baseRecipe:['spear','scout']},
siege_artillery:{id:'siege_artillery',name:'공성 포격대',short:'공성 포격대',attack:'physical',dmg:50,cd:2.05,r:186,c:'#c7b4a9',proj:'#d4dbe5',description:'보스·대형 적 · EDL 새 조합 후보',baseRecipe:['crossbow','engineer']},
precision_support:{id:'precision_support',name:'정밀 지원대',short:'정밀 지원대',attack:'physical',dmg:19,cd:1.08,r:177,c:'#addad7',proj:'#d4dbe5',description:'주변 타워 사거리 +12(Ⅲ), +18(Ⅳ) · 중복 지원 불가',baseRecipe:['crossbow','scout']},
field_engineer:{id:'field_engineer',name:'야전 공병대',short:'야전 공병대',attack:'physical',dmg:22,cd:1.21,r:148,c:'#b1c69b',proj:'#d4dbe5',description:'인접 타워 공속 +8%(Ⅲ), +12%(Ⅳ) · 중복 지원 불가',baseRecipe:['engineer','scout']}});
const REWORK_LEGEND_TYPES=Object.freeze({legend_01:{id:'legend_01',name:'천공의 사수왕',short:'천공의 사수왕',attack:'physical',dmg:42,cd:1.25,r:176,c:'#eac88d',proj:'#f5dca3',description:'보스 공격에 추가 피해 · 원본 거수 특화 규칙 활용',heroRecipe:['formation','piercer']},
legend_02:{id:'legend_02',name:'파쇄의 화신',short:'파쇄의 화신',attack:'physical',dmg:46,cd:1.37,r:184,c:'#eac88d',proj:'#f5dca3',description:'중장갑·정예 대상 피해 +22% 및 갑피 약화',heroRecipe:['piercer','blast_arrow']},
legend_03:{id:'legend_03',name:'화염 지휘관',short:'화염 지휘관',attack:'physical',dmg:50,cd:1.49,r:192,c:'#eac88d',proj:'#f5dca3',description:'자신의 처치 1회마다 피해 +2%, 최대 +20%',heroRecipe:['blast_arrow','skirmish_archer']},
legend_04:{id:'legend_04',name:'전장의 설계자',short:'전장의 설계자',attack:'physical',dmg:54,cd:1.25,r:200,c:'#eac88d',proj:'#f5dca3',description:'주변 아군 공속 +12%, 중복 지원 불가',heroRecipe:['skirmish_archer','wall_crossbow']},
legend_05:{id:'legend_05',name:'철벽 파괴자',short:'철벽 파괴자',attack:'physical',dmg:42,cd:1.37,r:176,c:'#eac88d',proj:'#f5dca3',description:'거대·빙갑·정예 대상 피해 +25%',heroRecipe:['wall_crossbow','siege_guard']},
legend_06:{id:'legend_06',name:'선봉 대원수',short:'선봉 대원수',attack:'physical',dmg:46,cd:1.49,r:184,c:'#eac88d',proj:'#f5dca3',description:'적 명중 시 짧은 둔화, 보스에게는 감소 효과',heroRecipe:['siege_guard','watch_line']},
legend_07:{id:'legend_07',name:'공성 군주',short:'공성 군주',attack:'physical',dmg:50,cd:1.25,r:192,c:'#eac88d',proj:'#f5dca3',description:'보스 공격에 추가 피해 · 원본 거수 특화 규칙 활용',heroRecipe:['watch_line','siege_artillery']},
legend_08:{id:'legend_08',name:'폭풍 포격수',short:'폭풍 포격수',attack:'physical',dmg:54,cd:1.37,r:200,c:'#eac88d',proj:'#f5dca3',description:'타격 시 근처 2대상에 46% 보조 관통',heroRecipe:['siege_artillery','precision_support']},
legend_09:{id:'legend_09',name:'야전 총감',short:'야전 총감',attack:'physical',dmg:42,cd:1.49,r:176,c:'#eac88d',proj:'#f5dca3',description:'주변 아군 공속 +16%, 중복 지원 불가',heroRecipe:['precision_support','field_engineer']},
legend_10:{id:'legend_10',name:'수호의 대장',short:'수호의 대장',attack:'physical',dmg:46,cd:1.25,r:184,c:'#eac88d',proj:'#f5dca3',description:'명중 대상 이동 둔화, 보스에게는 감소 효과',heroRecipe:['field_engineer','formation']},
legend_11:{id:'legend_11',name:'마물 사냥꾼',short:'마물 사냥꾼',attack:'physical',dmg:50,cd:1.37,r:192,c:'#eac88d',proj:'#f5dca3',description:'일반 마물 피해 +24%, 정예 마물 +12%',heroRecipe:['formation','siege_guard']},
legend_12:{id:'legend_12',name:'화약 대공',short:'화약 대공',attack:'physical',dmg:54,cd:1.49,r:200,c:'#eac88d',proj:'#f5dca3',description:'기존 폭발 사격 반경·다중 피해 적용',heroRecipe:['blast_arrow','siege_artillery']}});
const REWORK_UPPER_IDS=Object.freeze(Object.keys(REWORK_UPPER_TYPES));
const REWORK_LEGEND_IDS=Object.freeze(Object.keys(REWORK_LEGEND_TYPES));
const REWORK_ODDS_ANCHORS=[[0, 100, 0, 0, 0, 0], [5, 85, 14, 1, 0, 0], [10, 62, 33, 5, 0, 0], [13, 51, 39, 10, 0, 0], [14, 48, 40, 11.5, 0.5, 0], [17, 38, 46.5, 12.5, 3, 0], [18, 35, 49, 12.5, 3.25, 0.25], [20, 30, 52.5, 12.5, 4, 1]];

// v1.22 — EDL-original engine role corrections, isolated to the 5/10/12 two-unit fusion branch.
// Bonuses from different support units DO NOT stack; keep the strongest speed aura.

// v1.23 EDL-only gear compatibility: old profile bonuses follow the new tower's base lineage.
function reworkHasBase(typeId,baseId){
 if(typeId===baseId)return true;
 const upper=REWORK_UPPER_TYPES[typeId];if(upper)return upper.baseRecipe.includes(baseId);
 const legend=REWORK_LEGEND_TYPES[typeId];return !!legend&&legend.heroRecipe.some(id=>REWORK_UPPER_TYPES[id]?.baseRecipe.includes(baseId));
}
function growthMagicTarget(typeId){return game?.fusionReworkVersion===1?['blast_arrow','legend_12'].includes(typeId):['mage','runic_marksman'].includes(typeId);}
function growthMagicBossTarget(typeId){return game?.fusionReworkVersion===1?['legend_01','legend_07'].includes(typeId):['mage','runic_marksman'].includes(typeId);}

function reworkSupportSpeed(u){if(game?.fusionReworkVersion!==1||!u)return 0;
 const legacySupport=(game?.growth?.supplyRate||0);
 if(u.type==='watch_line')return (({3:.10,4:.13,5:.16,5.5:.19})[u.tier]||.10)+legacySupport;
 if(u.type==='field_engineer')return (({3:.08,4:.11,5:.14,5.5:.17})[u.tier]||.08)+legacySupport;
 if(u.type==='legend_04')return .25*legendEnhanceMultiplier(u)+legacySupport;
 if(u.type==='legend_09')return .30*legendEnhanceMultiplier(u)+legacySupport;
 return 0;
}
function reworkPrecisionRange(u){if(game?.fusionReworkVersion!==1||!u||!POS[u.slot])return 0;
 let bonus=0;const pos=POS[u.slot];
 for(const b of game.units){if(b===u||b.type!=='precision_support'||!POS[b.slot])continue;
  if(Math.hypot(POS[b.slot][0]-pos[0],POS[b.slot][1]-pos[1])<188)bonus=Math.max(bonus,({3:12,4:16,5:20,5.5:24})[b.tier]||12);
 }
 return bonus;
}
function reworkLegendModifier(kind,e){if(game?.fusionReworkVersion!==1)return 1;
 switch(kind){
  case 'legend_02':return (e.type==='brute'||e.type==='frost'||e.elite)?1.22:1;
  case 'legend_03':return 1+.02*Math.min(10,Math.max(0,game.units.find(u=>u.type==='legend_03')?.reworkEliminations||0));
  case 'legend_05':return (e.type==='brute'||e.type==='frost'||e.elite)?1.25:1;
  case 'legend_11':return e.boss?1:e.elite?1.12:1.24;
  default:return 1;
 }
}
function reworkLegendAfterDamage(kind,e){if(game?.fusionReworkVersion!==1)return;
 if(kind==='legend_02'&&(e.type==='brute'||e.type==='frost'||e.boss||e.elite)){
  e.shredStrength=Math.max(e.shredTime>0?(e.shredStrength||0):0,.10);e.shredTime=Math.max(e.shredTime||0,2.3);
 }
 if(kind==='legend_06'||kind==='legend_10')e.slow=Math.max(e.slow||0,e.boss?.42:kind==='legend_06'?1.15:1.00);
}

function reworkOdds(level){const lv=Math.max(0,Math.min(20,Math.floor(Number(level)||0)));let j=REWORK_ODDS_ANCHORS.findIndex(a=>a[0]>=lv);if(j<1)return [100,0,0,0,0];const a=REWORK_ODDS_ANCHORS[j-1],b=REWORK_ODDS_ANCHORS[j],t=(lv-a[0])/(b[0]-a[0]);const o=a.slice(1).map((v,i)=>v+(b[i+1]-v)*t);return [o[0],o[1],o[2],o[3]+o[4],0];}
function reworkUpperFrom(a,b){if(!a||!b||a===b||a.tier!==2||b.tier!==2)return null;return REWORK_UPPER_IDS.find(id=>REWORK_UPPER_TYPES[id].baseRecipe.includes(a.type)&&REWORK_UPPER_TYPES[id].baseRecipe.includes(b.type)&&a.type!==b.type)||null;}
function reworkLegendFrom(a,b){if(!a||!b||a===b||a.tier!==5.5||b.tier!==5.5)return null;return REWORK_LEGEND_IDS.find(id=>REWORK_LEGEND_TYPES[id].heroRecipe.includes(a.type)&&REWORK_LEGEND_TYPES[id].heroRecipe.includes(b.type)&&a.type!==b.type)||null;}
function reworkPairable(a,b){if(!a||!b||a===b||a.tier!==b.tier)return false;if(a.tier===5.5){const id=reworkLegendFrom(a,b);return !!id&&!game.legendHistory?.[id]?.length;}return [1,2,3,4,5].includes(a.tier)&&a.type===b.type&&(a.tier<=2?REWORK_BASE_IDS:REWORK_UPPER_IDS).includes(a.type);}
 function reworkMergePlan(a,b){if(!game||game.fusionReworkVersion!==1||!reworkPairable(a,b))return null;const from=a.tier,legendary=from===5.5,pool=legendary?null:from===1?REWORK_BASE_IDS:REWORK_UPPER_IDS;return {from,next:legendary?reworkLegendFrom(a,b):pool[0],pool,tier:legendary?6:from===5?5.5:from+1,legendary,cost:legendary?legendForgeCost():0,invested:Math.max(0,a.invested||0)+Math.max(0,b.invested||0)};}
 function rollMerge231(plan){if(plan.pool){plan.next=plan.pool[Math.floor(rng()*plan.pool.length)];}return plan.next;}
 function reworkRecordLegend(u){game.legendHistory[u.type]=[0];game.legendCraftedCountRework=(game.legendCraftedCountRework||0)+1;u.heroName=REWORK_LEGEND_TYPES[u.type].name;u.heroVariant=0;u.heroRecipe=REWORK_LEGEND_TYPES[u.type].heroRecipe.join(' + ');revealLegend(u);}
function reworkMergeMission(plan){applyRunMissions({kind:plan.legendary?'legend':plan.from===2?'specialCraft':plan.from===3||plan.from===4?'specialUpgrade':'normalMerge',tier:plan.tier});}
function reserveMergeDo(aId,bId,quiet=false){if(!game||game.status!=='playing'||menuOpen||endOpen||confirmOpen||recallOpen||aId===bId)return false;
 const a=game.reserves.find(u=>u.id===aId),b=game.reserves.find(u=>u.id===bId),plan=reworkMergePlan(a,b);
 if(!plan)return false;if(game.supply<plan.cost){showToast('전설 제작에는 보급 '+supplyText(plan.cost)+'가 필요합니다.');return false;}
 rollMerge231(plan);const beforeA=a.type,beforeB=b.type,result={id:a.id,type:plan.next,tier:plan.tier,invested:plan.invested,vBranch:null};
 game.supply-=plan.cost;game.reserves=game.reserves.filter(u=>u!==b).map(u=>u===a?result:u);
 if(plan.legendary)reworkRecordLegend(result);
 selectedReserve=result.id;selected=-1;pair=-1;mergeSlots=[];touchPreviewSlot=-1;touchPreviewKey='';reserveFilter=0;
 addLog('대기창고 합성 · '+type(beforeA).short+' + '+type(beforeB).short+' → '+type(result.type).short+' '+toRoman(result.tier));if(!quiet){showToast('창고 합성 완료 · '+type(result.type).short+' '+toRoman(result.tier)+' · 배치 전에는 전투 불참');sfx('merge');}reworkMergeMission(plan);strategyRecord('merges');if(!quiet){save(false);refreshUI();}return true;
}
function mixedReserveMergeDo(reserveId,slot){if(!game||game.status!=='playing'||menuOpen||endOpen||confirmOpen||recallOpen)return false;
 const a=getUnit(slot),b=game.reserves.find(u=>u.id===reserveId),plan=reworkMergePlan(a,b);if(!plan)return false;
 if(game.supply<plan.cost){showToast('전설 제작에는 보급 '+supplyText(plan.cost)+'가 필요합니다.');return false;}
 rollMerge231(plan);const beforeA=a.type,beforeB=b.type,uid=towerTraceEnsure(a);if(uid)towerTraceRetire(uid,'merge');
 game.supply-=plan.cost;game.reserves=game.reserves.filter(u=>u!==b);a.type=plan.next;a.tier=plan.tier;a.cd=0;a.invested=plan.invested;delete a.vBranch;delete a.supportRelays;
 towerTraceCreate(a,uid?[uid]:[]);if(plan.legendary)reworkRecordLegend(a);
 selected=a.slot;selectedReserve=null;pair=-1;mergeSlots=[];touchPreviewSlot=-1;touchPreviewKey='';game.fx.push({x:POS[a.slot][0],y:POS[a.slot][1],life:.88,kind:'merge',c:type(a.type).c,tier:a.tier});
 addLog('전장·창고 합성 · '+type(beforeA).short+' + '+type(beforeB).short+' → '+type(a.type).short+' '+toRoman(a.tier));showToast('혼합 합성 완료 · 진지 '+(a.slot+1)+' · '+type(a.type).short+' '+toRoman(a.tier));sfx('merge');reworkMergeMission(plan);strategyRecord('merges');save(false);refreshUI();return true;
}
function reserveBatchReady(){return !!game&&game.status==='playing'&&!menuOpen&&!endOpen&&!confirmOpen&&!recallOpen&&!$('reformOverlay').classList.contains('show');}
function reserveBatchPlan(mode,id=selectedReserve){
 if(!reserveBatchReady()||game.fusionReworkVersion!==1)return null;
 const a=game.reserves.find(u=>u.id===id);if(!a||a.tier<1||a.tier>4||!['sell','merge'].includes(mode))return null;
 const group=game.reserves.filter(u=>u.type===a.type&&u.tier===a.tier).sort((x,y)=>x.id-y.id);
 if(new Set(game.reserves.map(u=>u.id)).size!==game.reserves.length||group.length<2)return null;
 const pairs=[];let refund=0;
 if(mode==='sell')refund=group.reduce((sum,u)=>sum+sellRefund(u),0);
 else{if(![1,2,3,4].includes(a.tier))return null;for(let i=0;i+1<group.length;i+=2){const x=group[i],y=group[i+1],p=reworkMergePlan(x,y);if(!p||p.cost!==0||p.legendary)return null;pairs.push([x.id,y.id]);}if(pairs.length<2)return null;}
 return {mode,id,type:a.type,tier:a.tier,ids:group.map(u=>u.id),pairs,refund,signature:JSON.stringify(group.map(u=>[u.id,u.type,u.tier,u.invested]))};
}
function reserveBatchDo(mode,id=selectedReserve){
 const p=reserveBatchPlan(mode,id);if(!p||selectedReserve!==id)return false;
 const label=type(p.type).short+' '+toRoman(p.tier),beforeGame=game;
 const question=mode==='sell'?label+' 창고 '+p.ids.length+'기를 모두 해산합니다. 보급 +'+supplyText(p.refund)+' 환급. 전장과 다른 종류·등급은 유지됩니다. 되돌릴 수 없습니다.':label+' 창고 '+(p.pairs.length*2)+'기를 '+p.pairs.length+'쌍 합성합니다. 결과 랜덤 '+toRoman(p.tier+1)+' '+p.pairs.length+'기, 남는 재료 '+(p.ids.length-p.pairs.length*2)+'기. 추가 연쇄 합성 없음.';
 if(!window.confirm(question+'\n진행할까요?'))return false;
 const fresh=reserveBatchPlan(mode,id);if(game!==beforeGame||selectedReserve!==id||!fresh||fresh.signature!==p.signature)return false;
 let done=0;for(const entry of mode==='sell'?p.ids:p.pairs){const ok=mode==='sell'?sellReserve(entry,true):reserveMergeDo(entry[0],entry[1],true);if(!ok)break;done++;}
 if(!done)return false;
 addLog('창고 일괄 '+(mode==='sell'?'해산':'합성')+' · '+label+' · '+done+'건');showToast('창고 일괄 '+(mode==='sell'?'해산':'합성')+' '+done+'건 완료'+(done!==(mode==='sell'?p.ids.length:p.pairs.length)?' · 일부 중단':''));sfx(mode==='sell'?'sell':'merge');save(false);refreshUI();return done===(mode==='sell'?p.ids.length:p.pairs.length);
}
function reserveBatchMarkup(){
 const a=game?.reserves.find(u=>u.id===selectedReserve);if(!a)return '<span class="micro">일괄 처리: 창고 타워 선택 후 같은 종류·등급만 처리합니다.</span>';
 if(a.tier>=5)return '<span class="micro">Ⅴ·Ⅵ·전설 일괄 해산/합성 보호 · 개별 조작만 가능</span>';
 const sell=reserveBatchPlan('sell'),merge=reserveBatchPlan('merge');const label=escapeHtml(type(a.type).short)+' '+toRoman(a.tier);
 return '<div class="micro">일괄 처리 · '+label+' · 확인 후 실행</div>'+(merge?'<button type="button" data-reserve-batch="merge">같은 타워 '+merge.pairs.length+'쌍 합성 → '+toRoman(a.tier+1)+' '+merge.pairs.length+'기</button>':'')+(sell?'<button type="button" data-reserve-batch="sell">같은 타워 '+sell.ids.length+'기 해산 · 보급 +'+supplyText(sell.refund)+'</button>':'')+(!merge&&!sell?'<span class="micro">현재 일괄 처리 대상 없음</span>':'');
}
function reserveMergeMarkup(){if(!game||game.fusionReworkVersion!==1)return '';const a=game.reserves.find(u=>u.id===selectedReserve);
 if(!a)return '<span class="micro">창고 합성: 대기 부대 하나를 선택하면 합성 가능한 재료와 결과가 표시됩니다.</span>';
 const pairs=game.reserves.map(b=>({b,plan:reworkMergePlan(a,b)})).filter(x=>x.plan);
 const mixed=game.units.map(b=>({b,plan:reworkMergePlan(b,a)})).filter(x=>x.plan);
 if(!pairs.length&&!mixed.length)return '<span class="micro">선택한 부대와 합성 가능한 재료가 없습니다.</span>';
 const enabled=game.status==='playing'&&!menuOpen&&!endOpen&&!confirmOpen&&!recallOpen;
 const disabled=plan=>!enabled||game.supply<plan.cost?'disabled':'';
 const result=plan=>(plan.pool?'랜덤':escapeHtml(type(plan.next).short))+' '+toRoman(plan.tier)+' · '+(plan.cost?'보급 '+supplyText(plan.cost):'무료');
 return '<div class="micro">선택: '+escapeHtml(type(a.type).short)+' '+toRoman(a.tier)+' · 결과 위치를 확인하고 합성하세요.</div>'+pairs.map(({b,plan})=>'<button type="button" data-reserve-merge-a="'+a.id+'" data-reserve-merge-b="'+b.id+'" '+disabled(plan)+'>창고 #'+b.id+' '+escapeHtml(type(b.type).short)+' → '+result(plan)+'</button>').join('')+mixed.map(({b,plan})=>'<button type="button" data-mixed-reserve="'+a.id+'" data-mixed-slot="'+b.slot+'" '+disabled(plan)+'>진지 '+(b.slot+1)+' '+escapeHtml(type(b.type).short)+' → '+result(plan)+(plan.pool?' (같은 진지 배치)<br>병종·지원 효과 변경 가능':' (전장 유지)')+'</button>').join('');
}
function reworkMergeDo(){if(!game||game.fusionReworkVersion!==1||mergeSlots.length!==2)return false;
 const [aSlot,bSlot]=mergeSlots,a=getUnit(aSlot),b=getUnit(bSlot);if(!reworkPairable(a,b))return false;
 const beforeA=a.type,beforeB=b.type,plan=reworkMergePlan(a,b);if(!plan)return false;const {from,legendary,cost}=plan;
 if(game.supply<cost){showToast('전설 제작에는 보급 '+supplyText(cost)+'가 필요합니다.');return false;}
 const next=rollMerge231(plan);if(cost)game.supply-=cost;
 const invested=plan.invested;
 const traceParents=[towerTraceEnsure(a),towerTraceEnsure(b)].filter(Boolean);for(const uid of traceParents)towerTraceRetire(uid,'merge');
 game.units=game.units.filter(u=>u!==b);a.type=next;a.tier=plan.tier;a.cd=0;a.invested=invested;
 towerTraceCreate(a,traceParents);delete a.vBranch;delete a.supportRelays;
 if(legendary)reworkRecordLegend(a);
 selected=a.slot;pair=-1;mergeSlots=[];game.fx.push({x:POS[a.slot][0],y:POS[a.slot][1],life:.88,kind:'merge',c:type(a.type).c,tier:a.tier});
 addLog('신규 체계 합성 · '+type(beforeA).short+' + '+type(beforeB).short+' → '+type(next).short+' '+toRoman(a.tier));showToast('합성 완료 · '+type(next).short+' '+toRoman(a.tier));
 sfx('merge');reworkMergeMission(plan);save(false);refreshUI();return true;
}

const LEGACY_SPECIAL_ID='arcane_support';
function isLegacySpecial(u){return !!u&&u.type===LEGACY_SPECIAL_ID;}
function isSpecial(u){return !!u&&(Object.prototype.hasOwnProperty.call(SPECIAL_TYPES,u.type)||Object.prototype.hasOwnProperty.call(REWORK_UPPER_TYPES,u.type)||Object.prototype.hasOwnProperty.call(REWORK_LEGEND_TYPES,u.type));}
function specialRecipeFor(a,b){if(!a||!b||a===b||a.tier<2||a.tier>5||a.tier!==b.tier||isSpecial(a)||isSpecial(b))return null;
 return Object.keys(SPECIAL_PAIRS).find(id=>SPECIAL_PAIRS[id].includes(a.type)&&SPECIAL_PAIRS[id].includes(b.type)&&a.type!==b.type)||null;
}
function hybridUpgradePair(a,b){return !!a&&!!b&&a!==b&&isSpecial(a)&&a.type===b.type&&a.tier===b.tier&&a.tier>=2&&a.tier<=4;}
// Tier V has two named specialist variants per class; grades I-IV remain a single class.
// A: compact offensive detachment (+8% attack); B: coverage detachment (+16 range).
// Supply is non-attacking: A adds +4 percentage-points support speed; B +16 support radius.
const V_BRANCHES={
 archer:['연사 궁수대','장궁 궁수대'],spear:['돌격 창병대','엄호 창병대'],
 crossbow:['철갑 쇠뇌대','장거리 쇠뇌대'],engineer:['파쇄 공병대','원거리 공병대'],
 scout:['기습 정찰대','감시 정찰대'],supply:['집중 보급대','광역 보급대'],
 mage:['고화력 마법대','원거리 마법대'],dwarf:['강철 분쇄대','씨족 수비대']
};
function vBranchName(t,b){return V_BRANCHES[t]?.[b==='B'?1:0]||type(t)?.name||t;}
const V_SPECIALTY={
 archer:['속사 · 공격속도 +5%','선두 요격 · 진군 선두 우선 사격'],
 spear:['방진 저지 · 둔화 1.8초(첫 1.3초 35% 감속)','선두 저지 · 둔화 1.3초(28% 감속)'],
 crossbow:['파쇄 · 관통 후속 피해 55→65%','선두 요격 · 진군 선두 우선 공격'],
 engineer:['공성 파쇄 · 보스 피해 추가 8% · 구기록의 주변 공병 지휘','원거리 포격 · 진군 선두 우선 공격 · 구기록의 주변 공병 지휘'],
 scout:['표식 · 후속 피해 증가 16→20%','관측 사격 · 진군 선두 우선 공격'],
 supply:['집중 지원 · 공격속도 추가 +4%p','광역 지원 · 사거리 +16'],
 mage:['광역 확산 · 반경 60·주변 피해 62%','확산 요격 · 반경 52·주변 피해 54%'],dwarf:['집중 갑피 파쇄 · 약화 9→16%','전열 강타 · 인접 2체 충격 피해']
};
function vSpecialty(u){if(isSpecial(u))return type(u.type).description;if(!u||u.tier!==5)return '';return (V_SPECIALTY[u.type]?.[u.vBranch==='B'?1:0]||'')+(u.vBranch==='A'&&u.type!=='supply'?' · 부상 적 우선':u.vBranch==='B'&&u.type!=='supply'?' · 재순환 마물 피해 +18%':'');}
function vChoiceName(t,b){return vBranchName(t,b)+(b==='B'?' · 사거리 +16'+(t==='supply'?'':' · 재순환 피해 +18%')+' / ':' · '+(t==='supply'?'지원 효과 +4%p':'공격 피해 +8%')+' / ')+(V_SPECIALTY[t]?.[b==='B'?1:0]||'')+(b==='A'&&t!=='supply'?' · 부상 적 우선':'');}
function rankTargets(u,targets,pos){if(!isSpecial(u)&&u.tier===5&&u.vBranch==='B'&&u.type!=='supply')targets.sort((a,b)=>routeCompletion(b)-routeCompletion(a)||a.id-b.id);
 else targets.sort((a,b)=>(u.tier===5&&u.vBranch==='A'?(a.hp/a.max)-(b.hp/b.max):0)||Math.hypot(...[enemyPoint(a)[0]-pos[0],enemyPoint(a)[1]-pos[1]])-Math.hypot(...[enemyPoint(b)[0]-pos[0],enemyPoint(b)[1]-pos[1]])||a.id-b.id);
 return targets;}
// B intercepts monsters that completed one full circuit; A still dominates early focused fire.
function vHoldoverMultiplier(u,e){return !isSpecial(u)&&u?.tier===5&&u.vBranch==='B'&&u.type!=='supply'&&e.p>=enemyCircuit(e)?1.18:1;}
function vDamageMultiplier(u){return !isSpecial(u)&&u?.tier===5&&u.vBranch==='A'&&u.type!=='supply'?1.08:1;}
// EDL-only rare-legend balance, not a claim about lore strength. Applied only to legendary tier VI.
const LEGEND_ROLE_BONUS={archer:0,spear:0,crossbow:.02,engineer:.04,scout:.06,supply:0,mage:.70,dwarf:.03};
const LEGEND_SUPPLY_AURA_BONUS=.02;
function heroDamageMultiplier(u){if(!u||u.tier!==6||u.type==='supply')return 1;return (heroTrait(u)==='hybrid'?1.06:1)*(1+(u.type==='mage'&&game?.mageLegendBalanceVersion===1?.10:(LEGEND_ROLE_BONUS[u.type]||0)));}
function legendRarityText(u){if(!u||u.tier!==6)return '';return u.type==='supply'?' · 전설 병참 보정: 지원 효과 +2%p':((u.type==='mage'&&game?.mageLegendBalanceVersion===1?.10:(LEGEND_ROLE_BONUS[u.type]||0))?' · 전설 병종 보정: 피해 +'+Math.round((u.type==='mage'&&game?.mageLegendBalanceVersion===1?.10:(LEGEND_ROLE_BONUS[u.type]||0))*100)+'%':'');}
function vExtraRange(u){return !isSpecial(u)&&u?.tier===5&&u.vBranch==='B'?16:0;}
// Sums geometric slices of the current EDL-only circuit; it is not combat uptime.
const vCoverageCache=new Map();
function vRouteCoverage(slot,range){
 const key=currentMap.id+'|'+slot+'|'+range+'|'+(legacyMapActive?'legacy':compactMapActive?'compact':'split');
 if(vCoverageCache.has(key))return vCoverageCache.get(key);
 const origin=POS[slot];if(!origin)return 0;
 let count=0,steps=480;
 for(const lane of (legacyMapActive||compactMapActive?['boss']:['left','right']))for(let i=0;i<steps;i++){const [x,y]=pathAt(routeLengths[lane]*i/steps,lane);if(Math.hypot(x-origin[0],y-origin[1])<range)count++;}
 const ratio=count/(steps*(legacyMapActive||compactMapActive?1:2));vCoverageCache.set(key,ratio);return ratio;
}
function vBranchTacticalPreview(typeId,slot){
 if(!game||!type(typeId)||!POS[slot])return null;
 const a={type:typeId,tier:5,slot,vBranch:'A'},b={...a,vBranch:'B'};
 const aRange=unitRange(a),bRange=unitRange(b);
 const aCoverage=vRouteCoverage(slot,aRange),bCoverage=vRouteCoverage(slot,bRange);
 const supporter=typeId==='supply';
 const linked=(range)=>game.units.filter(u=>u.slot!==slot&&Math.hypot(POS[u.slot][0]-POS[slot][0],POS[u.slot][1]-POS[slot][1])<range).length;
 return {slot:slot+1,type:typeId,aRange,bRange,aCoverage,bCoverage,extraPercentagePoints:(bCoverage-aCoverage)*100,allyA:supporter?linked(aRange):null,allyB:supporter?linked(bRange):null,
 aDps:supporter?0:unitStats(a).dps,bDps:supporter?0:unitStats(b).dps};
}
// v0.42: historical controlled guidance was based on 5 maps x 18 original slots; new flank slots require new validation.
// This is descriptive only. It does not choose a branch, move a tower or alter a formula.
const V_BRANCH_FIELD_GUIDE={
 archer:'A는 중장갑·보스 대응, B는 고속 마물 대응에 유리한 경향',
 spear:'A는 공격 범위 내 강한 방진 저지(첫 1.3초 감속 35%), B는 사거리·선두 추적이 강점',
 crossbow:'A는 밀집 및 보스 화력, B는 중장갑·고속 목표 추적에 유리한 경향',
 engineer:'A는 중장갑·보스 집중 파쇄, B는 빠른 적·군집 대응에 유리한 경향',
 scout:'A는 중장갑 표식, B는 고속 마물 추적에 유리한 경향',
 supply:'A는 인접 부대 공속 효과 +39%, B는 공속 +35%지만 지원 범위가 더 넓음',
 mage:'A는 폭발 반경 60·주변 피해 62%로 군집에 대응, B는 사거리 +16으로 이동 적 요격',
 dwarf:'A는 중장갑·보스에 강한 갑피 약화 16%, B는 인접 2체 충격 및 긴 사거리'
};
function vBranchTacticalHtml(typeId,slot){
 const d=vBranchTacticalPreview(typeId,slot);if(!d)return '';
 const pct=v=>(v*100).toFixed(1)+'%';const f=v=>v.toFixed(1);
 const head='<div class="branchLine"><b>현재 진지 '+d.slot+'번</b> · 실제 합성 후 남는 자리 · 경로 사거리 적용 비율</div>';
 const a='<div class="branchLine">A: 사거리 '+d.aRange+' · 경로 '+pct(d.aCoverage)+(d.aDps?' · 명목 DPS '+f(d.aDps):' · 지원 공격속도 +39%')+'</div>';
 const b='<div class="branchLine">B: 사거리 '+d.bRange+' · 경로 '+pct(d.bCoverage)+(d.bDps?' · 명목 DPS '+f(d.bDps):' · 지원 공격속도 +35%')+'</div>';
 const plus='<div class="branchLine"><b>B형 적용 구간 +'+f(d.extraPercentagePoints)+'%p</b>'+(typeId==='supply'?' · 현재 지원 범위 내 아군 '+d.allyA+' → '+d.allyB+'개':' · 재순환 마물 추가 피해 +18%')+'</div>';
 const pair=mergeSlots.length>=2?mergeSlots[1]:null;
 const other=Number.isInteger(pair)&&pair!==slot&&getUnit(pair)?.type===typeId&&getUnit(pair)?.tier===4?vBranchTacticalPreview(typeId,pair):null;
 const alternative=other?'<div class="branchLine">다른 합성 재료 '+other.slot+'번 진지: A 경로 '+pct(other.aCoverage)+' / B 경로 '+pct(other.bCoverage)+' · 이곳을 남기려면 먼저 선택한 재료 순서를 바꿔주세요.</div>':'';
 const guide='<div class="branchLine">전술 참고: '+V_BRANCH_FIELD_GUIDE[typeId]+'</div>';
 const owned=game.units.filter(u=>u.type===typeId&&u.tier===5),aCount=owned.filter(u=>u.vBranch==='A').length,bCount=owned.filter(u=>u.vBranch==='B').length;
 const legend='<div class="branchLine">현재 Ⅴ 분기 보유 A '+aCount+' / B '+bCount+' · 전설 제작법: '+escapeHtml(legendCandidates(typeId))+'</div>';
 return head+a+b+plus+alternative+guide+legend+'<div>※ 사거리 적용 길이·명목 DPS는 실제 타격시간·광역 피해·승리 확률이 아닙니다. 배치를 자동 변경하지 않습니다.</div>';
}
// Hybrid fusion must remain EDL-only; temporary titles are not shared-world people.
