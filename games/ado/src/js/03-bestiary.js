const __module2=(()=>{
const BESTIARY_LAYOUT='bestiary-v1';

function specimen(art,rank,name,biomes,hp,trait,pattern,level,element,weak,resist,kind,power,ability,period=1){
 return {art,rank,name,biomes,hp,trait,pattern,rule:{level,element,weak,resist,kind,power,name:ability,period}};
}

const NEW_MONSTERS={
 paperkite:specimen(0,'normal','색인 종이연',['archive','echo'],26,'종이날개를 접어 방어한 뒤, 날개를 펼치는 턴에 직접 피해를 2 더 받는다.',[
  {label:'색인 모으기',block:5},{label:'날개 펼치기',opening:2},{label:'종이 베기',attack:6}
 ],2,'light',['fire'],[],'ward',2,'접힌 날개'),
 slagcrawler:specimen(1,'normal','슬래그 집게충',['forge','shards'],28,'용재를 뱉기 전에 그 턴에 직접 HP 피해 5를 주면 분출이 약해진다.',[
  {label:'집게 두드리기',attack:5},{label:'용재 분출',attack:8,burn:2,interrupt:5,checked:{label:'불완전 분출',attack:4}},{label:'집게 식히기',opening:2}
 ],3,'fire',['ice'],['fire'],'scorch',1,'용재 잔불',3),
 sluicegrazer:specimen(2,'normal','수문 비늘벌레',['garden','canal'],27,'역류 직전 방어를 준비하면 물살이 약해지고 약화를 피한다.',[
  {label:'물살 타기',attack:5},{label:'수문 역류',attack:7,weak:1,brace:5,checked:{label:'물살 흘려보내기',attack:4}},{label:'비늘 털기',block:4}
 ],3,'ice',['fire'],[],'ward',2,'묻어 온 물막'),
 seedlantern:specimen(3,'normal','종자 등불',['garden','archive'],29,'빛을 비추며 회복한 뒤 껍질을 열어 공격한다.',[
  {label:'빛 모으기',block:4,heal:3},{label:'껍질 열기',attack:7,opening:2},{label:'종자 튕기기',attack:4}
 ],3,'wood',['fire'],['wood'],'regen',2,'발아 충전'),
 prismmidge:specimen(4,'normal','굴절 날파리',['echo','shards'],31,'난반사 준비 중에 직접 HP 피해를 주면 약화를 끊을 수 있다.',[
  {label:'유리 이빨',attack:5},{label:'난반사',attack:8,weak:1,interrupt:6,checked:{label:'갈라진 빛',attack:4}},{label:'유리 접기',block:5}
 ],4,'light',['shadow'],['light'],'ward',3,'작은 프리즘'),
 sealant:specimen(5,'normal','봉합 결정벌레',['containment','forge'],33,'봉합할 때 방어와 회복을 얻고, 이음매가 열릴 때 직접 피해를 더 받는다.',[
  {label:'균열 봉합',block:5,heal:2},{label:'이음매 열기',opening:3,attack:5},{label:'결정 쐐기',attack:8}
 ],4,'earth',['wood'],['metal'],'ward',3,'초기 차폐'),

 indexbinder:specimen(6,'elite','철사 색인관',['archive','echo'],43,'판결을 준비하는 턴에 직접 HP 피해 8을 누적하면 약화와 강타가 줄어든다.',[
  {label:'철사 당기기',attack:6},{label:'낙장 판결',attack:13,weak:1,interrupt:8,checked:{label:'판결 중단',attack:5}},{label:'철사 감기',block:5,opening:2}
 ],5,'metal',['fire'],['metal'],'ward',4,'철사 겹장'),
 slagwarden:specimen(7,'elite','주물 감시자',['forge','shards'],47,'압착 전에 방어 9를 쌓으면 화상을 피한다. 피스톤이 돌아오는 턴은 공격 기회다.',[
  {label:'주물 압착',attack:13,burn:2,brace:9,checked:{label:'압착 밀어내기',attack:7}},{label:'피스톤 회수',opening:3},{label:'걸쇠 내리기',attack:7,block:5}
 ],6,'fire',['ice'],['fire'],'ward',4,'주물 덮개'),
 undertow:specimen(8,'elite','역류 포획자',['canal','garden'],49,'역류 전에 직접 HP 피해 9를 주면 흡수와 약화를 끊는다.',[
  {label:'덫 살피기',attack:7,block:4},{label:'역류 포획',attack:13,heal:7,weak:1,interrupt:9,checked:{label:'풀린 덫',attack:5}},{label:'투망 회수',opening:3}
 ],6,'ice',['fire'],['ice'],'ward',4,'수압막'),
 shellbreaker:specimen(9,'elite','차폐 파쇄기',['containment','forge'],52,'방어 10을 쌓으면 충돌이 약해진다. 충돌 다음 턴에는 차폐가 열린다.',[
  {label:'충돌 예비 구동',attack:8},{label:'차폐 충돌',attack:14,unstable:2,brace:10,checked:{label:'빗겨간 충돌',attack:8}},{label:'차폐 재정렬',opening:4}
 ],7,'earth',['wood'],['metal'],'ward',5,'충돌 차폐'),

 pendulum:specimen(10,'midboss','동판 진자',['archive','echo'],48,'공격으로 진자의 낙하를 끊을 수 있다. 되감는 턴에는 큰 주문을 꺼내기 좋다.',[
  {label:'동판 훑기',attack:6},{label:'진자 낙하',attack:14,weak:1,interrupt:8,checked:{label:'빗나간 추',attack:5}},{label:'진자 되감기',opening:4},{label:'동판 고정',block:6,attack:4}
 ],6,'metal',['fire'],['metal'],'ward',4,'진자 받침'),
 waterorgan:specimen(11,'midboss','수압 풍금',['canal','garden'],55,'대취수에 맞춰 방어를 쌓으면 연타와 약화가 줄어든다. 밸브를 여는 턴에는 공격이 더 잘 들어간다.',[
  {label:'물길 맞추기',attack:8},{label:'대취수',attack:8,hits:2,weak:2,brace:11,checked:{label:'막힌 취수',attack:8}},{label:'밸브 개방',opening:4},{label:'관 정리',block:6,attack:6}
 ],7,'ice',['fire'],['ice'],'ward',5,'취수 역지밸브'),
 seamkeeper:specimen(12,'midboss','봉쇄선 재봉사',['containment','forge'],61,'틈을 닫는 턴에 집중 공격하면 회복과 방어를 줄일 수 있다. 실을 끊는 턴을 노려라.',[
  {label:'강철 실 당기기',attack:8},{label:'봉쇄선 봉합',attack:8,heal:9,block:8,interrupt:10,checked:{label:'절단된 실',attack:5}},{label:'이음매 노출',opening:4},{label:'봉인 바늘',attack:12}
 ],8,'light',['shadow'],['light'],'ward',5,'첫 봉쇄선'),

 echoReactor:specimen(13,'boss','잔향 반응로',['containment'],102,'응축 중에 공격하면 반향 붕괴를 줄인다. 역류 턴에는 노출된 노심에 공격을 몰아칠 수 있다. 잔향 방출 직전에 불안정을 1 이하로 낮추면 교란을 피한다.',[
  {label:'반향 흡입',attack:7,block:6},
  {label:'반향 붕괴',attack:10,hits:2,unstable:2,interrupt:12,checked:{label:'응축 중단',attack:8}},
  {label:'노심 역류',opening:5},{label:'잔향 방출',attack:13,weak:1,stabilize:1,checked:{label:'가라앉은 잔향',attack:9}}
 ],9,'arcane',['metal'],['arcane'],'ward',6,'반향 보호막'),
 fracturedMeridian:specimen(14,'boss','부서진 자오환',['containment'],106,'자오환이 닫히는 턴에 방어를 준비하면 연타를 줄이고 화상을 막는다. 다음 턴에는 축이 드러난다.',[
  {label:'축 흔들기',attack:10},{label:'자오환 폐쇄',attack:9,hits:2,burn:3,brace:14,checked:{label:'폐쇄 저지',attack:9}},
  {label:'축 노출',opening:5},{label:'궤도 절단',attack:10,block:6}
 ],9,'metal',['fire'],['metal'],'ward',6,'자오환의 겹고리')
};

function turnPattern(combat){
 return combat.enemy.pattern[(combat.turn-1)%combat.enemy.pattern.length];
}

function maneuver(combat,block){
 const action=turnPattern(combat);
 if(action.interrupt!==undefined)return {target:action.interrupt,value:combat.interruptDamage??0,metric:'이번 턴 직접 HP 피해',counter:'공격 궤도 틀기',dice:2};
 if(action.brace!==undefined)return {target:action.brace,value:block,metric:'현재 방어',counter:'압력 흘려보내기',dice:2};
 if(action.strikes!==undefined)return {target:action.strikes,value:combat.tactics?.strikes??0,metric:'이번 턴 직접 타격 횟수',counter:'종이떼 바람으로 흩기',dice:2};
 if(action.stabilize!==undefined)return {target:action.stabilize,value:combat.instability,metric:'현재 불안정',atMost:true,counter:'배기 밸브 열기',dice:1};
 return null;
}

function meetsManeuver(challenge){
 return Boolean(challenge&&(challenge.atMost?challenge.value<=challenge.target:challenge.value>=challenge.target));
}

function bestiaryPick(seed,options){
 const mixed=Math.imul(seed^(seed>>>16),0x45d9f3b);
 const folded=Math.imul(mixed^(mixed>>>16),0x45d9f3b);
 const hash=(folded^(folded>>>16))>>>0;
 return options[hash%options.length];
}

return {BESTIARY_LAYOUT,NEW_MONSTERS,turnPattern,maneuver,meetsManeuver,bestiaryPick};
})();
