const __module8=(()=>{
const {NEW_CARDS}=ADO_CARDS;
const {ENEMIES}=__module0;
const {MONSTERS,MIDBOSS_RULES}=__module3;
const DIFFICULTIES={
 surface:{name:'표층 관측',en:'Surface Observation',tag:'여유로운 실습',text:'실수를 만회할 여유 · 적 약화와 방문자 우대',hp:76,damage:1.08,block:1.10,heal:1.10,enemyHp:.85,enemyPower:.86,variantWeights:[30,60,10]},
 standard:{name:'정식 연구',en:'Standard Research',tag:'기준 난이도',text:'자원 배분과 적 의도를 익히는 기준',hp:60,damage:.95,block:1,heal:1,enemyHp:1.10,enemyPower:1.10,variantWeights:[18,62,20]},
 deep:{name:'심층 조사',en:'Deep Investigation',tag:'실수 허용 폭 작음',text:'강한 적과 부족한 여유 · 방어와 상성 준비',hp:52,damage:.90,block:.90,heal:.90,enemyHp:1.26,enemyPower:1.25,variantWeights:[10,50,40]},
 forbidden:{name:'금제 영역',en:'Forbidden Zone',tag:'선택과 좋은 운 필요',text:'최심부의 압박 · 높은 위협과 적은 생존 자원',hp:46,damage:.83,block:.84,heal:.82,enemyHp:1.44,enemyPower:1.40,variantWeights:[6,39,55]}
};
const ELEMENTS={neutral:{name:'무속성',symbol:'◇'},fire:{name:'화염',symbol:'♨'},ice:{name:'냉기',symbol:'❄'},earth:{name:'대지',symbol:'◆'},metal:{name:'금속',symbol:'⬡'},nature:{name:'자연',symbol:'❦'},wood:{name:'생명',symbol:'❧'},light:{name:'빛',symbol:'✧'},shadow:{name:'암영',symbol:'☾'},arcane:{name:'비전',symbol:'✦'}};
const CARD_ELEMENTS={bolt:'arcane',shield:'neutral',flame:'fire',frost:'ice',correct:'arcane',burst:'arcane',wall:'earth',stable:'neutral',record:'arcane',forbidden:'shadow',ember:'fire',mirror:'light',needle:'metal',mend:'wood',lens:'light',fracture:'earth',coldwall:'ice',echo:'arcane',siphon:'wood',precision:'light'};
for(let [id,c]of Object.entries(NEW_CARDS))CARD_ELEMENTS[id]=c.element||'neutral';
const HERO_AFFINITIES={scholar:{element:'arcane',weakness:['shadow'],resistance:['arcane']},alchemist:{element:'fire',weakness:['ice'],resistance:['fire']},envoy:{element:'ice',weakness:['fire'],resistance:['ice']},cartographer:{element:'light',weakness:['shadow'],resistance:['light']}};
const VARIANTS={gentle:{name:'완화된 마력',scale:.88,level:-1},regular:{name:'안정된 마력',scale:1,level:0},charged:{name:'고조된 마력',scale:1.18,level:1}};
// Metadata is separate so saved v0.3 encounters and the deterministic tutorial retain their original rules.
const MONSTER_RULES={
 orb:{level:1,element:'neutral',weak:[],resist:[],kind:'ward',power:2,name:'관측 보호막'},
 doll:{level:2,element:'neutral',weak:[],resist:[],kind:'armor',power:1,name:'잠금 외피'},
 rift:{level:3,element:'shadow',weak:['light'],resist:['shadow'],kind:'volatile',power:1,period:2,name:'균열 공명'},
 golem:{level:4,element:'earth',weak:['wood'],resist:['metal'],kind:'armor',power:2,name:'서고 석갑'},
 collector:{level:4,element:'arcane',weak:['metal'],resist:['arcane'],kind:'leech',power:2,name:'회수자의 갈취'},
 grimoire:{level:3,element:'arcane',weak:['fire'],resist:['shadow'],kind:'regen',power:3,name:'스스로 쓰는 복원문'},
 candle:{level:1,element:'fire',weak:['ice'],resist:['fire'],kind:'scorch',power:1,period:2,name:'흘러내리는 잔불'},
 ink:{level:2,element:'shadow',weak:['light'],resist:['arcane'],kind:'volatile',power:1,period:2,name:'번지는 먹빛'},
 owl:{level:3,element:'light',weak:['shadow'],resist:['light'],kind:'pressure',power:1,period:3,name:'빛의 응시'},
 monk:{level:4,element:'shadow',weak:['light'],resist:['shadow'],kind:'leech',power:3,name:'금욕의 수확'},
 shelf:{level:3,element:'earth',weak:['fire'],resist:['metal'],kind:'ward',power:6,name:'쌓인 장정'},
 beetle:{level:2,element:'metal',weak:['fire'],resist:['metal'],kind:'thorns',power:1,name:'거울갑 반사'},
 flask:{level:2,element:'fire',weak:['ice'],resist:['fire'],kind:'scorch',power:2,period:3,name:'새어 나오는 시약'},
 lantern:{level:3,element:'light',weak:['shadow'],resist:['light'],kind:'ward',power:3,name:'등불의 장막'},
 spider:{level:2,element:'neutral',weak:[],resist:[],kind:'pressure',power:1,period:2,name:'태엽 구속사'},
 salamander:{level:4,element:'fire',weak:['ice'],resist:['fire'],kind:'regen',power:2,name:'용광로 재생'},
 gauntlet:{level:4,element:'metal',weak:['fire'],resist:['metal'],kind:'frenzy',power:2,name:'분쇄 구동'},
 scorpion:{level:4,element:'earth',weak:['ice'],resist:['earth'],kind:'thorns',power:2,name:'수정 독침'},
 ore:{level:3,element:'earth',weak:['wood'],resist:['metal'],kind:'ward',power:5,name:'광맥의 겹벽'},
 mushroom:{level:1,element:'wood',weak:['fire'],resist:['earth'],kind:'regen',power:3,name:'균사 재결합'},
 serpent:{level:3,element:'ice',weak:['fire'],resist:['ice'],kind:'pressure',power:1,period:3,name:'서리 조이기'},
 moth:{level:2,element:'shadow',weak:['light'],resist:['shadow'],kind:'volatile',power:2,period:3,name:'월식 인분'},
 stag:{level:4,element:'ice',weak:['fire'],resist:['ice'],kind:'ward',power:4,name:'빙각의 가호'},
 pitcher:{level:4,element:'wood',weak:['fire'],resist:['wood'],kind:'leech',power:2,name:'뿌리 흡수'},
 lily:{level:3,element:'light',weak:['shadow'],resist:['light'],kind:'regen',power:3,name:'빛을 먹는 꽃잎'},
 seed:{level:2,element:'wood',weak:['fire'],resist:['earth'],kind:'pressure',power:1,period:2,name:'시야를 덮는 포자'},
 sentinel:{level:6,element:'metal',weak:['fire'],resist:['metal'],kind:'ward',power:7,name:'봉인 수문 방벽'},
 librarian:{level:6,element:'arcane',weak:['metal'],resist:['arcane'],kind:'volatile',power:2,period:2,name:'검열 공명'},
 minotaur:{level:7,element:'fire',weak:['ice'],resist:['fire'],kind:'frenzy',power:3,name:'적열 폭주'},
 mantis:{level:6,element:'wood',weak:['fire'],resist:['wood'],kind:'thorns',power:2,name:'반격 잎날'},
 queen:{level:7,element:'wood',weak:['ice'],resist:['earth'],kind:'pressure',power:1,period:2,name:'여왕의 향기'},
 tortoise:{level:6,element:'earth',weak:['wood'],resist:['metal'],kind:'armor',power:3,name:'다층 현무갑'},
 boss:{level:9,element:'arcane',weak:['metal'],resist:['arcane'],kind:'volatile',power:2,period:2,name:'금제 과충전'},
 dragon:{level:9,element:'shadow',weak:['light'],resist:['shadow'],kind:'frenzy',power:4,name:'찢긴 기록의 분노'},
 bloom:{level:9,element:'wood',weak:['fire'],resist:['wood'],kind:'regen',power:6,name:'심층 뿌리 순환'}
};
function effectRange(value,scale=1,flat=0){if(!value)return [0,0];let spread=Math.max(1,Math.round(value*.20));return [Math.max(1,Math.floor((value-spread+flat)*scale)),Math.max(1,Math.ceil((value+spread+flat)*scale))];}
function rangeText(value){return Array.isArray(value)?value[0]===value[1]?String(value[0]):`${value[0]}~${value[1]}`:String(value);}
function elementMultiplier(element,target){if(element==='neutral')return 1;if(target.weakness?.includes(element))return 1.30;if(target.resistance?.includes(element))return .75;return 1;}
function monsterRule(key){return MONSTER_RULES[key]??MIDBOSS_RULES[key]??MONSTERS[key]?.rule;}
function enemyTemplate(key,difficulty='standard',floor=1,variant='regular'){if(!Object.hasOwn(MONSTERS,key)||!Object.hasOwn(DIFFICULTIES,difficulty)||!Object.hasOwn(VARIANTS,variant))throw new Error('올바르지 않은 전투 데이터입니다.');let base=MONSTERS[key],m=monsterRule(key),d=DIFFICULTIES[difficulty],v=VARIANTS[variant];floor=Math.max(1,Math.min(24,Math.trunc(floor)));let growth=1+.024*(floor-1),rank=base.rank==='boss'?2.20:base.rank==='midboss'?1.65:base.rank==='elite'?1.50:1,hp=Math.round(Math.max(base.hp*growth,(24+floor*2)*rank)*d.enemyHp*v.scale),power=d.enemyPower*v.scale,abilityPower=Math.max(1,Math.round((m.power+.07*(floor-1))*power));const scaleAction=a=>{let p={...a};if(p.attack)p.attack=Math.max(1,Math.round(Math.max(p.attack*(1+.014*(floor-1)),(3+floor*.22)/(p.hits||1))*power));if(p.block)p.block=Math.max(1,Math.round(Math.max(p.block*growth,(2+floor*.15))*power));if(p.heal)p.heal=Math.max(1,Math.round(p.heal*(1+.02*(floor-1))*power));if(p.burn)p.burn=Math.max(1,Math.round(p.burn*(1+.015*(floor-1))*power));if(p.checked)p.checked=scaleAction(p.checked);return p;};let pattern=base.pattern.map(scaleAction);return {...structuredClone(base),hp,maxHp:hp,pattern,block:0,burn:0,weak:0,armor:0,element:m.element,weakness:[...m.weak],resistance:[...m.resist],hiddenLevel:Math.max(1,Math.min(10,m.level+v.level)),ability:{kind:m.kind,name:m.name,power:abilityPower,period:m.period||1},floor,variant};}
function abilityText(e){let a=e.ability;if(!a)return '이전 규칙의 행동 패턴';let power=rangeText(effectRange(a.power));return {plain:'예고된 행동 패턴을 따릅니다.',ward:`등장 시 방어 ${power}.`,armor:`등장 시 외피 ${power} 확정. 이후 직접 피해에서 외피 수치만큼 감소.`,thorns:`직접 HP 피해를 받으면 방어 무시 반사 ${power}. 처치한 일격에도 발동.`,frenzy:`HP 절반 이하에서 매 타격 공격 +${a.power}.`,leech:`직접 HP 피해를 준 행동 후 ${power} 회복.`,regen:`매 행동 후 ${power} 추가 회복.`,volatile:`${a.period}턴마다 불안정 +${a.power}. 반동 위험은 적 의도에 합산.`,scorch:`${a.period}턴마다 추가 화상 ${power}.`,pressure:`${a.period}턴마다 추가 약화 ${Math.min(2,a.power)}턴.`}[a.kind];}

return {DIFFICULTIES,ELEMENTS,CARD_ELEMENTS,HERO_AFFINITIES,VARIANTS,MONSTER_RULES,effectRange,rangeText,elementMultiplier,monsterRule,enemyTemplate,abilityText};
})();
