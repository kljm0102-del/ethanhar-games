
'use strict';
/* COR DEV 01. Persistent data: active run, end tombstones, Hall of Fame, settings. */
const VERSION='0.0.227', SCHEMA=2;
// Only OFFICE_BUILD differs between the two distribution HTMLs.
const OFFICE_BUILD=false;
const KEYS={active:'COR_DEV01_active_v1',hall:'COR_DEV01_hall_v1',tomb:'COR_DEV01_ended_v1',settings:'COR_DEV01_settings_v1',draft:'COR_creation_draft_v1'};
const PREVIEW_MODE=OFFICE_BUILD||new URLSearchParams(location.search).get('preview')==='1'||new URLSearchParams(location.search).get('mode')==='text';
const $=id=>document.getElementById(id);
const escapeHTML=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
const LABEL={strength:'힘',agility:'민첩',knowledge:'지식',speech:'화술',will:'의지',weapon:'무기',offhand:'보조 장비',head:'머리',body:'의복·갑옷',feet:'신발',ring1:'반지',amulet:'장신구'};
const STATS=['strength','agility','knowledge','speech','will'];
const SLOTS=['weapon','offhand','head','body','feet','ring1','amulet'];
const EVENT_NPCS={E001:['theron','marena'],E002:['tavia'],E003:['marena'],E004:['rian'],E011:['bernt'],E019:['elvin'],E021:['marena']};
const NPCS=[
{id:'NPC-001',name:'테론',role:'왕도 관문 경비관',region:'관문',desc:'규칙에 충실하지만 사람의 사정도 외면하지 못하는 경비관'},
{id:'NPC-002',name:'마레나',role:'행상인',region:'시장·교역로',desc:'변경의 마을들에 물자를 운송하는 상인'},
{id:'NPC-003',name:'엘빈',role:'길드 기록 담당자',region:'길드',desc:'작은 의뢰와 소문을 꼼꼼하게 기록하는 사람'},
{id:'NPC-004',name:'타비아',role:'여관 운영자',region:'여관',desc:'길 위 사람들의 사정을 들어주는 여관 주인'},
{id:'NPC-005',name:'베른트',role:'귀족가 대리인',region:'장원',desc:'장원 계약과 서류를 관리하는 대리인'},
{id:'NPC-006',name:'리안',role:'왕궁 하급 서기관',region:'기록실',desc:'문서의 불일치를 놓치지 않는 젊은 서기관'}
];
const ORIGINS=[
{id:'wanderer',name:'방랑자',desc:'길과 풍토에 익숙하지만 든든한 후원자는 없다.',stats:{agility:1,will:1},gold:20,items:['IT-W01','IT-B01','IT-F01','IT-C01'],opening:'여러 마을을 지나 마침내 왕도 가까이에 닿았다.'},
{id:'merchant',name:'상인 후계자',desc:'문서와 가격을 읽는 눈이 있지만 도시의 정치에는 서툴다.',stats:{knowledge:1,speech:1},gold:29,items:['IT-W03','IT-B02','IT-F01','IT-C01'],opening:'집안의 작은 거래 장부와 선배 상인의 소개장을 품고 왕도에 도착했다.'},
{id:'squire',name:'용병·기사 견습생',desc:'훈련장에서 배운 규율이 있지만 쟁쟁한 가문과 후원은 없다.',stats:{strength:1,will:1},gold:15,items:['IT-W02','IT-B03','IT-F01','IT-C02'],opening:'검집에는 아직 낯선 무게가 남아 있다. 당신은 제대로 된 첫 계약을 찾아 왕도로 왔다.'},
{id:'fallen',name:'몰락 귀족의 자식',desc:'예법과 대화에 익숙하지만 가문 이름의 힘은 오래전에 사라졌다.',stats:{speech:1,will:1},gold:16,items:['IT-W85A','IT-B02','IT-F01'],opening:'한때 문장이 새겨졌던 작은 장신구를 쥐고, 당신은 아무도 알아보지 못할 얼굴로 관문에 섰다.'},
{id:'scholar',name:'지식 탐구자',desc:'유물과 옛 문서를 해독하려 하지만 세상사에는 서툴다.',stats:{knowledge:1,agility:1},gold:17,items:['IT-W07','IT-B05','IT-F01','IT-C01'],opening:'오래된 문헌의 각주에 남은 지명이 당신을 로스반트 관문까지 이끌었다.'}
];
const LIFE_PROLOGUES={
 wanderer:['길 끝에서 다시 시작하다','당신이 떠나온 마을은 가난했다. 농사는 나쁘지 않았으나 흉년과 세금이 번갈아 사람들을 눌렀고, 남은 가족은 각자의 사정으로 길을 떠났다.','먼 곳에 이름을 알려야 한다는 야심보다, 스스로 먹고살 수 있는 일을 찾는 것이 먼저였다. 당신은 여러 계절을 길 위에서 보냈고, 이제 로스반트의 성벽이 시야에 들어왔다.'],
 merchant:['장부 밖의 세계','작은 상단을 운영하던 집안에는 최근 들어 부쩍 말수가 줄었다. 상인들이 말을 아낄 때는 대개 숫자 뒤에 감춰 둔 사연이 있다.','가족들은 새로운 거래처를 찾으라는 말과 함께 낡은 장부를 건넸다. 당신은 동전 몇 닢과 소개장을 품은 채 왕도로 향했다.'],
 squire:['아직 받지 못한 작위','훈련장에서는 누구나 같은 검을 들었지만, 검을 내려놓은 뒤의 삶은 같지 않았다. 후원자가 있는 동료는 가문의 깃발 아래로 떠났고, 당신에게 돌아온 것은 닳은 장비와 이름 없는 계약서였다.','당신은 거창한 전공보다 첫 번째 정당한 품삯을 원했다. 관문 너머에서 진짜 시험이 시작될 것이다.'],
 fallen:['지워진 문장의 무게','당신의 가문은 한때 작은 영지를 돌보았지만, 이제는 성문에 걸린 문장조차 누구의 것인지 아는 이가 적다. 무엇이 몰락의 시작이었는지는 저마다 다른 이야기를 한다.','옛 문장을 알아보는 사람은 거의 남지 않았다. 귀족의 이름도 지금은 통행세를 대신 내주지 않는다. 당신은 처음으로 가문의 호칭 없이 자신을 소개해야 한다.'],
 scholar:['책의 바깥에 남은 질문','오래된 필사본에서 발견한 지명 하나가 여러 장의 지도와 맞지 않았다. 스승은 그저 필경사의 실수라고 했지만, 당신은 현장에서 직접 확인하고 싶었다.','학문의 길에는 답보다 비용이 먼저 따라왔다. 필요한 자료를 살 돈도 부족한 채 왕도에 도착한 당신은, 지식만으로 해결하지 못할 사람들의 사정을 만나게 된다.']
};
// Select two independent background details and one motive for each new life (2 x 3 = 6 combinations per origin).
const PROLOGUE_MODULES={
 wanderer:{past:['작년 겨울, 고향의 오래된 길이 홍수에 잠겼다. 장터를 오가던 마차들이 끊기자 가족이 의지하던 일감도 줄었다.','당신이 어릴 때부터 따르던 길잡이는 어느 날 먼 지방으로 떠났다. 그가 남긴 낡은 지도는 여전히 접힌 채 주머니에 있다.'],purpose:['이번 여행에서 만큼은 남의 지붕이 아닌 스스로 마련한 방으로 돌아가고 싶다.','길 위에서 아는 것이 적다는 사실을 깨달았다. 더 많은 사람을 만나고 그들의 방식을 배우고 싶다.','가끔은 누구에게도 설명하지 않아도 되는 삶을 살고 싶었다. 그래서 이름난 왕도보다 그곳으로 향하는 길을 먼저 택했다.']},
 merchant:{past:['가족이 보내던 화물 한 묶음이 수개월째 돌아오지 않았다. 운송장에는 분명 물품이 인도되었다고 기록되어 있다.','상단의 오랜 거래처가 느닷없이 문을 닫았다. 집안 어른들은 불황이라 했지만 당신은 계약서 마지막 장의 작은 문구가 마음에 걸렸다.'],purpose:['잃어버린 거래의 실마리를 찾고, 언젠가 자기 이름이 적힌 장부를 만들고 싶다.','사람들이 값으로만 이야기하지 않는 물건이 무엇인지 직접 보고 싶다.','빚을 갚는 것만이 가족을 위한 길인지 아직 알 수 없었다. 지금은 다른 해답을 찾으려 한다.']},
 squire:{past:['함께 훈련받던 동료들은 후원자의 휘장을 받고 떠났다. 당신은 이름 없는 용병 명부에 마지막으로 서명했다.','당신을 가르치던 늙은 병사는 무리한 명령을 거절했다가 자리에서 물러났다. 그가 남긴 말은 아직도 귓가에 맴돈다.'],purpose:['멋진 작위보다 우선 정당한 품삯을 받는 전사가 되고 싶다.','목숨을 빼앗는 검보다 지키는 검이 더 어렵다는 것을 증명하고 싶다.','어떤 명령을 따르고 어떤 명령을 거절해야 하는지 길 위에서 배우려 한다.']},
 fallen:{past:['가문이 빚을 갚지 못하자 관리인은 저택 문에 압류 문서를 붙였다. 친척들은 누구도 눈을 마주치지 않았다.','상속인의 이름이 적힌 장부가 분실되었다. 가문을 둘러싼 법적 다툼이 길어졌고, 영지는 결국 다른 손에 넘어갔다.'],purpose:['가문의 명예를 되찾는 것보다 지금 살아 있는 가족을 돕는 것이 먼저였다.','몰락의 이유를 알아내고 싶지만, 진실이 자신을 구해 주리라는 확신은 없다.','가문의 성을 모르는 사람들 사이에서 단 한 번이라도 자신의 이름만으로 인정받고 싶다.']},
 scholar:{past:['스승이 남긴 기록의 지명은 어느 지도에도 존재하지 않았다. 기록이 거짓인지 지도가 틀렸는지 답을 찾지 못했다.','오래된 장부에 적힌 역법이 오늘날의 달력과 달랐다. 작은 차이가 큰 실수로 이어졌을 가능성이 마음에 걸렸다.'],purpose:['아는 것을 늘리기보다, 남이 겪은 일을 함부로 단정하지 않는 법을 배우고 싶다.','모은 지식이 누군가의 병과 굶주림을 덜어 줄 수 있는지 확인하고 싶다.','숨겨진 문헌 한 장을 찾아내면 평생의 연구를 시작할 수 있으리라 믿었다.']}
};
const TECHNIQUES=[
{id:'blade',name:'기초 검술',stat:'strength',types:['전투'],desc:'교전에서 힘 판정 +1'},
{id:'trail',name:'길눈',stat:'agility',types:['탐험','전투'],desc:'탐험과 도주·빈틈 노리기 민첩 판정 +1'},
{id:'script',name:'기록 해독',stat:'knowledge',types:['조사','거래','결말'],desc:'문서·거래 조사 지식 판정 +1'},
{id:'bargain',name:'교섭',stat:'speech',types:['사회','관계','도입','결말'],desc:'대화와 협상 화술 판정 +1'},
{id:'resolve',name:'침착',stat:'will',types:['생활','관계','전투'],desc:'압박을 견디는 의지 판정 +1'}
];
const ITEMS=[];
function gear(id,name,slot,price,stat='',bonus=0,desc='',rarity='일반') {ITEMS.push({id,name,slot,price,stat,bonus,desc,rarity,kind:'gear'});}
function usable(id,name,price,heal,desc){ITEMS.push({id,name,slot:'',price,heal,desc,rarity:'일반',kind:'consumable'});}
// 36 basic equipment designs + 5 consumables/key items. The late-game economy is not yet implemented.
gear('IT-W01','낡은 단검','weapon',7,'agility',1,'가볍고 익숙한 칼날');
gear('IT-W02','병사의 장검','weapon',18,'strength',1,'무게감 있는 기본형 장검');
gear('IT-W03','상인의 지팡이','weapon',9,'will',1,'오랜 여행의 흔적');
gear('IT-W04','사냥꾼의 활','weapon',20,'agility',1,'먼 곳을 노리는 활');
gear('IT-W05','단단한 철퇴','weapon',17,'strength',1,'좁은 길에서 유용하다');
gear('IT-W06','여행자의 창','weapon',15,'strength',1,'긴 거리에서 상대를 견제');
gear('IT-W07','수련생의 마법봉','weapon',24,'knowledge',1,'간단한 마법에 쓰이는 물건');
gear('IT-W08','의식용 검','weapon',38,'speech',1,'귀족 예식의 문양', '희귀');
gear('IT-O01','나무 방패','offhand',10,'will',1,'타격을 막는 방패');
gear('IT-O02','둥근 철방패','offhand',21,'strength',1,'튼튼하지만 무겁다');
gear('IT-O03','낡은 가죽 장부','offhand',11,'knowledge',1,'거래와 기록을 담은 책');
gear('IT-O04','탐사자의 지도통','offhand',16,'knowledge',1,'잘 접힌 지도를 보관');
gear('IT-O05','서기관의 인장함','offhand',28,'speech',1,'문서 확인에 유용', '희귀');
gear('IT-H01','모직 모자','head',6,'will',1,'바람을 막는 모자');
gear('IT-H02','가죽 두건','head',12,'agility',1,'숲길에서 쓸 만하다');
gear('IT-H03','경비대 철모','head',23,'strength',1,'낡은 철제 투구');
gear('IT-H04','학자의 모자','head',22,'knowledge',1,'책 냄새가 남은 모자');
gear('IT-H05','상단의 예모','head',20,'speech',1,'상인들 사이에서 익숙한 형태');
gear('IT-B01','여행자 외투','body',9,'will',1,'방랑자의 낡은 외투');
gear('IT-B02','상단 작업복','body',11,'speech',1,'여러 주머니가 달린 옷');
gear('IT-B03','가죽 조끼','body',19,'agility',1,'가벼운 보호 장비');
gear('IT-B04','사슬 갑옷','body',31,'strength',1,'움직이기 무겁지만 든든함');
gear('IT-B05','회색 학자복','body',25,'knowledge',1,'문서 보관이 편리하다');
gear('IT-F01','낡은 장화','feet',8,'agility',1,'흙 묻은 가죽 장화');
gear('IT-F02','짚신','feet',5,'will',1,'가벼운 신발');
gear('IT-F03','기병의 장화','feet',24,'strength',1,'단단한 발목 지지대');
gear('IT-F04','정찰자의 신발','feet',26,'agility',1,'바닥이 부드러운 신발');
gear('IT-R01','철 고리 반지','ring',12,'will',1,'평범한 금속 고리');
gear('IT-R02','청색 유리 반지','ring',17,'knowledge',1,'싸구려라고 보기엔 정교함');
gear('IT-R03','은 장식 반지','ring',20,'speech',1,'상단의 인장 모양');
gear('IT-R04','사냥꾼의 매듭 반지','ring',19,'agility',1,'실용적인 가죽 매듭');
gear('IT-R05','청동 서약 반지','ring',31,'will',1,'오래된 약속의 상징', '희귀');
gear('IT-A01','나무 부적','amulet',8,'will',1,'나뭇결이 살아 있다');
gear('IT-A02','낡은 나침반','amulet',19,'knowledge',1,'길을 잃은 경험의 증거');
gear('IT-A03','상인의 동전 목걸이','amulet',20,'speech',1,'서로를 알아보는 상징');
gear('IT-A04','들꽃 장식끈','amulet',15,'agility',1,'실반의 식물을 닮은 장신구');
usable('IT-C01','간이 상처약',9,3,'체력 3 회복, 소모품');
usable('IT-C02','약초 차',6,2,'체력 2 회복, 소모품');
usable('IT-C03','붕대 묶음',12,4,'체력 4 회복, 소모품');
usable('IT-C04','희석 치유약',21,6,'체력 6 회복, 소모품');
ITEMS.push({id:'IT-C05',name:'새 이름의 증서',slot:'',price:18,desc:'왕도 기록관이 허락한 공식 별칭 등록용 증서. 한 생애에 한 번만 사용 가능',rarity:'희귀',kind:'rename'});
ITEMS.push({id:'IT-Q01',name:'서류의 모사본',slot:'',price:0,desc:'왕도 관문의 허가서 기록. 사고팔 수 없음',rarity:'사건',kind:'quest'});
const ITEM_MAP=Object.fromEntries(ITEMS.map(i=>[i.id,i]));
ITEMS.push({id:"IT-M01",name:"질긴 가죽 조각",slot:'',price:3,kind:'material',rarity:'보통',desc:"짐승에게서 얻은 거친 가죽. 왕도 시장에서 교환할 수 있다."});ITEM_MAP["IT-M01"]=ITEMS[ITEMS.length-1];
ITEMS.push({id:"IT-M02",name:"부드러운 모피",slot:'',price:4,kind:'material',rarity:'보통',desc:"촘촘한 털을 손질한 소재. 상점에서 팔 수 있다."});ITEM_MAP["IT-M02"]=ITEMS[ITEMS.length-1];
ITEMS.push({id:"IT-M03",name:"독낭",slot:'',price:5,kind:'material',rarity:'보통',desc:"밀폐된 작은 독낭. 함부로 열면 위험하다."});ITEM_MAP["IT-M03"]=ITEMS[ITEMS.length-1];
ITEMS.push({id:"IT-M04",name:"단단한 날개 조각",slot:'',price:2,kind:'material',rarity:'보통',desc:"작은 날개나 가루가 묻은 깃 조각."});ITEM_MAP["IT-M04"]=ITEMS[ITEMS.length-1];
ITEMS.push({id:"IT-M05",name:"갑각 파편",slot:'',price:4,kind:'material',rarity:'보통',desc:"단단한 등껍질이 깨진 조각."});ITEM_MAP["IT-M05"]=ITEMS[ITEMS.length-1];
ITEMS.push({id:"IT-M06",name:"기이한 체액 표본",slot:'',price:4,kind:'material',rarity:'보통',desc:"무겁게 흔들리는 밀폐 유리병."});ITEM_MAP["IT-M06"]=ITEMS[ITEMS.length-1];
ITEMS.push({id:"IT-M07",name:"오래된 뼛조각",slot:'',price:3,kind:'material',rarity:'보통',desc:"불길한 기운이 남은 마른 뼛조각."});ITEM_MAP["IT-M07"]=ITEMS[ITEMS.length-1];
ITEMS.push({id:"IT-M08",name:"미지근한 잔불핵",slot:'',price:6,kind:'material',rarity:'보통',desc:"꺼지지 않은 미세한 불씨가 남았다."});ITEM_MAP["IT-M08"]=ITEMS[ITEMS.length-1];
ITEMS.push({id:"IT-M09",name:"정령의 먼지",slot:'',price:5,kind:'material',rarity:'보통',desc:"빛에 따라 색이 달라지는 가루."});ITEM_MAP["IT-M09"]=ITEMS[ITEMS.length-1];
ITEMS.push({id:"IT-M10",name:"점액 응결편",slot:'',price:3,kind:'material',rarity:'보통',desc:"끈적이지만 굳어 보관 가능한 조각."});ITEM_MAP["IT-M10"]=ITEMS[ITEMS.length-1];
ITEMS.push({id:"IT-M11",name:"가시나무 수액",slot:'',price:4,kind:'material',rarity:'보통',desc:"나무수호자와 움직이는 덩굴에서 채취한 수액."});ITEM_MAP["IT-M11"]=ITEMS[ITEMS.length-1];
ITEMS.push({id:"IT-M12",name:"낡은 장치의 핵",slot:'',price:8,kind:'material',rarity:'보통',desc:"일반적인 도구와 다른 금속 조각."});ITEM_MAP["IT-M12"]=ITEMS[ITEMS.length-1];
ITEMS.push({id:"IT-M13",name:"미세한 비늘",slot:'',price:5,kind:'material',rarity:'보통',desc:"반짝임이 있는 두꺼운 비늘."});ITEM_MAP["IT-M13"]=ITEMS[ITEMS.length-1];
ITEMS.push({id:"IT-M14",name:"검은 깃털 묶음",slot:'',price:2,kind:'material',rarity:'보통',desc:"길에서 모아 손질한 깃털."});ITEM_MAP["IT-M14"]=ITEMS[ITEMS.length-1];
const PREFIX=[{name:'튼튼한',stat:'will'},{name:'날랜',stat:'agility'},{name:'정교한',stat:'knowledge'},{name:'강인한',stat:'strength'},{name:'품위 있는',stat:'speech'}];

// COR v0.0.20 — base gear expansion; no common-world canon implied.
[
['IT-W09','계곡의 손도끼','weapon',14,'strength','균형이 좋은 산행용 손도끼'],
['IT-W10','짧은 사냥창','weapon',17,'agility','가벼운 자루와 날카로운 창끝'],
['IT-W11','청동 곤봉','weapon',11,'strength','날이 없는 짧은 무기'],
['IT-W12','길잡이의 단궁','weapon',24,'agility','관목이 무성한 길에서 유용한 활'],
['IT-O06','덧댄 팔보호대','offhand',14,'will','가죽 안쪽에 덧판을 넣었다'],
['IT-O07','나무껍질 방패','offhand',12,'will','습기에 강하게 다듬은 둥근 방패'],
['IT-H06','수색대 후드','head',18,'agility','깊은 모자챙으로 시선을 가린다'],
['IT-H07','가죽 덧댐 투구','head',20,'strength','무겁지 않지만 든든한 투구'],
['IT-B06','수수한 리넨 셔츠','body',8,'speech','짙은 실로 단정하게 기웠다'],
['IT-B07','두툼한 모직 겉옷','body',14,'will','찬바람을 막는 보통 여행복'],
['IT-B08','경량 사슬조끼','body',28,'agility','중량을 줄여 만든 보호구'],
['IT-B09','여행 장인의 작업복','body',19,'knowledge','작은 도구를 보관하기 좋다'],
['IT-F05','방수 가죽신','feet',11,'agility','물길을 걷기 좋게 가공한 신'],
['IT-F06','장거리 여행 장화','feet',16,'will','오래 걸어도 발이 덜 피곤하다'],
['IT-R06','이끼빛 돌반지','ring',18,'knowledge','바랜 녹색 돌이 박힌 반지'],
['IT-R07','여행 상인의 고리','ring',22,'speech','거친 금속 표면에 문양이 있다'],
['IT-A05','묶은 이정표 조각','amulet',15,'will','길을 잃지 않으려 매단 목재 조각'],
['IT-A06','둥근 흑요석 목걸이','amulet',24,'knowledge','빛을 적게 반사하는 검은 돌']
 ].forEach(([id,name,slot,price,stat,desc])=>{gear(id,name,slot,price,stat,1,desc);ITEM_MAP[id]=ITEMS[ITEMS.length-1];});
// Unique relics are COR-local content candidates, not automatically common-world canon.
gear('IT-U01','해질녘의 길잡이','amulet',0,'will',1,'해가 가라앉을 때에도 북쪽을 가리키는 작은 펜던트. 생애당 한 번만 발견 가능.','고유');
gear('IT-U02','서리길의 망토','body',0,'agility',1,'얇게 얼어붙은 직조 문양을 지닌 오래된 망토.','고유');
gear('IT-U03','마른 잿불의 수호반지','ring',0,'will',1,'불씨 앞에서 미세하게 따뜻해지는 은고리.','고유');
for(const id of ['IT-U01','IT-U02','IT-U03']) ITEM_MAP[id]=ITEMS.find(i=>i.id===id);
const COR20_UNIQUES=['IT-U01','IT-U02','IT-U03'];
const COR20_PREFIXES=[
{id:'balanced',name:'균형 잡힌',slots:['weapon'],stat:'agility',points:1},
{id:'keen',name:'날이 선',slots:['weapon'],weaponStyle:'edged',strike:1},
{id:'blunted',name:'무딘',slots:['weapon'],weaponStyle:'edged',strike:-1,negative:true},
{id:'stout',name:'견고한',slots:['offhand','body','head'],stat:'will',points:1},
{id:'padded',name:'덧댄',slots:['body','head','feet'],stat:'strength',points:1},
{id:'frayed',name:'해진',slots:['body','head','feet'],stat:'will',points:-1,negative:true},
{id:'quick',name:'가벼운',slots:['weapon','feet','body'],stat:'agility',points:1},
{id:'learned',name:'필기가 남은',slots:['offhand','head'],allowedIds:['IT-O03','IT-O04','IT-O05','IT-H04'],stat:'knowledge',points:1},
{id:'graceful',name:'단정한',slots:['body','head','ring','amulet'],stat:'speech',points:1},
{id:'steady',name:'움직임을 잡아주는',slots:['feet','ring'],stat:'will',points:1},
{id:'rough',name:'거칠게 만든',slots:['offhand','ring','amulet'],stat:'speech',points:-1,negative:true},
{id:'stained',name:'얼룩진',slots:['body','offhand'],stat:'speech',points:-1,negative:true}
];
const COR20_SUFFIXES=[
{id:'ember',name:'잔불의 각인',slots:['weapon','ring','amulet'],element:'fire',stat:'will',points:1},
{id:'ashguard',name:'방염의 결',slots:['body','head','offhand'],resist:'burn'},
{id:'antivenom',name:'독을 막는 바느질',slots:['body','feet'],resist:'venom'},
{id:'icebound',name:'서리를 막는 무늬',slots:['body','head','amulet','ring'],resist:'frost'},
{id:'moss',name:'이끼길의 기억',slots:['feet','amulet'],stat:'agility',points:1},
{id:'script',name:'서기관의 문장',slots:['offhand','head','amulet','ring'],allowedIds:['IT-O03','IT-O04','IT-O05','IT-H04','IT-R02','IT-R03','IT-A02','IT-A06'],stat:'knowledge',points:1},
{id:'oath',name:'약속의 흔적',slots:['ring','amulet','weapon'],stat:'will',points:1},
{id:'smoke',name:'재 냄새',slots:['body','head','offhand'],stat:'speech',points:-1,negative:true},
{id:'rain',name:'빗길의 매듭',slots:['feet','body'],stat:'will',points:1},
{id:'splinter',name:'갈라진 칼집',slots:['weapon'],weaponStyle:'edged',strike:-1,negative:true}
];
for(const id of COR20_UNIQUES){const u=ITEM_MAP[id];u.traits=id==='IT-U01'?{stat:'agility',points:1}:id==='IT-U02'?{resist:'frost'}:{resist:'burn'};u.unique=true;}
const COR20_EDGED_WEAPONS=new Set(['IT-W01','IT-W02','IT-W06','IT-W08','IT-W09','IT-W10']);
function cor20Applicable(list,base){return list.filter(x=>x.slots.includes(base.slot)&&(!x.allowedIds||x.allowedIds.includes(base.id))&&(!x.weaponStyle||x.weaponStyle==='edged'&&COR20_EDGED_WEAPONS.has(base.id)));}
function cor20Choose(list){const n=draw(list.length);return list[n-1]||list[0];}
function cor20Decorate(inst){const base=ITEM_MAP[inst.id];if(!base||base.kind!=='gear'||base.unique)return inst;
 // Base stat spread: 5% -1, 75% unchanged, 20% +1 (points in 0..100 stat scale).
 const q=draw(100);inst.variance=q<=5?-1:q<=80?0:1;
 // 68% plain, 21% prefix, 8% suffix, 3% both; never on quest/material items.
 const n=draw(100),ps=cor20Applicable(COR20_PREFIXES,base),ss=cor20Applicable(COR20_SUFFIXES,base);
 if((n>=69&&n<=89||n>=98)&&ps.length)inst.affixPrefix=cor20Choose(ps).id;
 if(n>=90&&ss.length)inst.affixSuffix=cor20Choose(ss).id;
 return inst;
}
function cor20Affixes(inst){if(!inst)return[];const p=COR20_PREFIXES.find(x=>x.id===inst.affixPrefix),s=COR20_SUFFIXES.find(x=>x.id===inst.affixSuffix);return [p,s].filter(Boolean);}
function cor20LegacyPrefix(inst){return Number.isInteger(inst?.prefix)&&inst.prefix>=0?PREFIX[inst.prefix]:null;}
function cor20EffectPoints(inst,base,stat){if(!base||!inst)return 0;let n=base.stat===stat?(base.bonus||0)*5+(inst.variance||0):0;
 const legacy=cor20LegacyPrefix(inst);if(legacy?.stat===stat)n+=5;
 for(const a of cor20Affixes(inst))if(a.stat===stat)n+=a.points||0;
 if(base.traits?.stat===stat)n+=base.traits.points||0;
 return n;
}
function cor20EquippedAffixes(){if(!state)return [];return Object.values(state.equipped||{}).map(uid=>uid&&state.inventory.find(x=>x.uid===uid)).filter(Boolean).flatMap(i=>[...cor20Affixes(i),ITEM_MAP[i.id]?.traits].filter(Boolean));}
function cor20Resist(b){const tag=b.behavior==='burn'?'burn':b.behavior==='venom'?'venom':b.behavior==='frost'?'frost':null;
 return tag&&cor20EquippedAffixes().some(x=>x.resist===tag)&&!b.resistUsed?tag:null;}
function cor20StrikeBonus(b,action,roll){if(!['attack','feint'].includes(action))return 0;
 const weapon=state?.inventory.find(x=>x.uid===state.equipped?.weapon);if(!weapon)return 0;
 const mods=cor20Affixes(weapon);const strike=mods.reduce((n,x)=>n+(x.strike||0),0);
 return (strike>0&&roll.d4===4)?1:(strike<0&&roll.d4===1)?-1:0;
}
function cor20ElementBonus(b,action){if(!['attack','feint'].includes(action)||b.elementUsed)return 0;
 const attrs=cor20EquippedAffixes();
 if(attrs.some(x=>x.element==='fire')&&['frost','regen','tangle'].includes(b.behavior)){b.elementUsed=true;return 1;}
 return 0;}
// Optional equipment drops. Never generate scripted-only dragons or drops from tier-4 enemies.
const COR20_COMMON_LOOT=['IT-W09','IT-W10','IT-W11','IT-W12','IT-O06','IT-O07','IT-H06','IT-H07','IT-B06','IT-B07','IT-B08','IT-B09','IT-F05','IT-F06','IT-R06','IT-R07','IT-A05','IT-A06','IT-G30A','IT-G30B','IT-G30C','IT-G30D','IT-G30E','IT-G30F'];
/* v0.0.43: only ordinary (non-unique) combat gear roll 3/9→5/11%; tier 3 remains 15%; no new magical item classes. */
function cor20EquipmentDrop(data,b){if(!b||b.tier>=4)return null;
 const tier=b.tier||1,roll=draw(100);
 if(tier>=3&&roll<=1){const free=COR20_UNIQUES.filter(id=>!state.inventory.some(i=>i.id===id));if(free.length){const id=free[draw(free.length)-1];return newInstance(id);}}
 if(roll<=(tier===1?5:tier===2?11:15))return newInstance(COR20_COMMON_LOOT[draw(COR20_COMMON_LOOT.length)-1],true);
 return null;
}
function cor20DangerTier(c){const day=state?.days||1,place=cor16Where?.();const risk=place?.risk||1;return day<=2?1:(day<=6&&risk<=2?1:day<=8?2:(day<=10?2:(risk>=3?3:2)));}
const COR20_BEHAVIOR_HINT={venom:'독에 대비할 준비가 없다면 우회가 안전하다.',armored:'단단한 방어구를 지녔다. 정면 공격보다 빈틈을 살펴라.',shell:'견고한 껍질은 첫 공격을 막을 수 있다.',frost:'한기 때문에 다음 행동이 느려질 수 있다.',burn:'불씨에 닿으면 추가 피해가 생길 수 있다.',tangle:'붙잡히면 도주가 어려워진다.',ranged:'거리를 벌려도 원거리 공격에 노출될 수 있다.',regen:'전투가 길어지면 상대가 회복한다.',quick:'동작이 빠르다. 맞서 싸우기보다 피하는 것이 나을 수 있다.',pack:'무리와의 장기전은 불리하다.',ethereal:'일반적인 무기가 잘 통하지 않을 수 있다.',terror:'전설적인 위협이다. 맞서 싸우기보다는 피할 방법을 찾아야 한다.'};

const NEGATIVE_RUMORS=new Set(['경비대의 업무를 방해한 여행자','관문을 뚫고 상인을 도운 소란꾼','왕도에서 억울함을 호소하던 여행자']);
function negativeRumors(){return state?.rumors?.filter(r=>NEGATIVE_RUMORS.has(r))||[];}
const SHOP_IDS=['IT-C05','IT-W02','IT-W04','IT-O01','IT-H01','IT-H02','IT-B03','IT-F02','IT-R01','IT-R02','IT-A01','IT-C01','IT-C02','IT-C03','IT-W09','IT-B07','IT-H06','IT-F05','IT-O06','IT-A05'];
const ENDINGS={
quiet:{name:'작은 집의 불빛',story:'그는 서늘한 저녁마다 창을 열고 길 위에서 겪은 이야기를 떠올렸다. 세상을 바꾸지는 못했지만, 누군가에게는 살아 돌아온 것만으로 충분한 사람이었다.'},
trade:{name:'길 위에 남은 이름',story:'그의 이름은 왕도에서 변경까지 오가는 작은 상단들의 장부에 기록되었다. 후대의 역사책은 그를 모를지라도 길 위의 사람들은 그를 기억했다.'},
tradeFail:{name:'성문 밖 작은 가게',story:'거창한 계약은 이루어지지 않았다. 그러나 그는 한적한 골목에서 물건을 팔며 다시 시작할 기회를 얻었다.'},
truth:{name:'봉인 아래의 진실',story:'낡은 문서 한 장이 몇 사람의 삶을 바꾸었다. 왕실은 그의 이름을 몰랐지만, 서류에 얽힌 이들은 그가 무엇을 했는지 잊지 않았다.'},
truthFail:{name:'지워진 증언',story:'그의 보고는 받아들여지지 않았다. 기록은 남았고 사람들의 기억은 제각각이었지만, 최소한 그는 침묵하지 않았다.'},
road:{name:'다시 길 위로',story:'왕도의 탑들이 지평선 아래로 사라졌다. 그는 큰 명예보다 낯선 길을 택했다. 이후의 생애는 누구도 확실하게 이야기하지 못한다.'},
death:{name:'끝나지 않은 의뢰',story:'그의 발걸음은 이 길에서 멈췄다. 언젠가 다른 여행자가 소문 속에서 그를 떠올릴지도 모른다.'},
abandon:{name:'스스로 접은 지도',story:'그는 더 이상의 모험을 원하지 않았다. 기록은 여기까지이지만, 지나간 시간은 사라지지 않는다.'}
};
// Declarative event content. Current playable graph is intentionally compact.
const EVENTS=[
{id:'E001',title:'봉인이 낡은 마차',region:'왕도 관문',type:'도입',text:'해 질 무렵, 마지막 마차들이 관문으로 몰려든다.\n\n경비관 테론이 한 수레의 운송 허가서를 들어 올린다.\n\n“인장이 낡았소. 이대로는 통과할 수 없소.”\n\n행상인 마레나가 호소한다. “변경 마을에 약이 필요해요. 내일 아침까지는 도착해야 한다고요!”\n\n당신은 마차 곁을 지나고 있다.',choices:[
{text:'허가서를 직접 살펴본다',stat:'knowledge',diff:2,success:'인장은 진품이다. 다만 정기 갱신을 빠뜨린 흔적이 발견된다.',fail:'서류는 낡고 번져 확신하기 어렵다. 테론은 당신의 판단을 신뢰하지 않는다.',ok:{relation:{marena:1,theron:1},flags:{documents:true},item:'IT-Q01',rumor:'관문에서 서류의 오류를 찾은 여행자'},no:{relation:{theron:-1},rumor:'경비대의 업무를 방해한 여행자'},next:'E002'},
{text:'경비관에게 임시 통과 절차를 제안한다',stat:'speech',diff:2,success:'테론은 마차를 임시 보관한 뒤 아침에 서류를 확인하는 절충안을 허용한다.',fail:'테론은 서류 없이 예외를 둘 수 없다며 거절한다.',ok:{relation:{marena:1,theron:1},flags:{escort:true}},no:{relation:{marena:-1,theron:-1}},next:'E002'},
{text:'마차의 바퀴를 밀어 관문을 돌파한다',stat:'strength',diff:4,success:'당신의 돌발 행동에 경비들이 놀란 틈을 타 마차가 성문 안으로 밀려든다.',fail:'경비가 당신을 제지한다. 팔목이 긁히고 사람들의 시선이 쏠린다.',ok:{relation:{marena:1,theron:-2},rep:{guard:-2},rumor:'관문을 뚫고 상인을 도운 소란꾼'},no:{hp:-2,relation:{theron:-2},rep:{guard:-1}},next:'E002'},
{text:'관여하지 않고 조용히 지나간다',auto:true,result:'관문 소란은 뒤에 남았다. 그러나 사건의 소문은 곧 왕도 안으로 퍼질 것이다.',ok:{flags:{bystander:true}},next:'E002'}]},
{id:'E002',title:'여관의 낮은 속삭임',region:'왕도 여관',type:'관계',text:'타비아의 여관은 젖은 망토와 따뜻한 수프 냄새로 가득하다.\n\n“관문에서 무슨 일이 있었지?” 여관 주인이 속삭인다.\n\n한쪽에서는 장부가 사라졌다는 상단의 이야기가, 다른 쪽에서는 교역로의 통행세가 올랐다는 불평이 들린다.',choices:[
{text:'시장에 가서 마레나의 거래를 알아본다',auto:true,result:'상인들이 모인 시장으로 발걸음을 돌린다.',ok:{relation:{tavia:1}},next:'E003'},
{text:'오래된 운송 기록을 열람한다',auto:true,result:'오래된 기록이 보관된 문서실로 향한다.',next:'E004'},
{text:'근교 농장에서 일자리를 찾아본다',auto:true,result:'도시의 소란을 뒤로하고 성문 밖 장원으로 향한다.',next:'E005'},
{text:'마레나의 약품이 무사히 도착하는지 확인하겠다고 약속한다',auto:true,result:'타비아가 당신의 말을 적어 두겠다고 한다. 작은 약속이 생겼다.',ok:{flags:{promiseMarena:true},promise:'마레나의 약품 전달 상황을 확인한다'},next:'E006'}]},
{id:'E003',title:'시장의 붉은 천막',region:'왕도 시장',type:'거래',text:'시장에는 철제 도구, 허름한 망토, 약초 주머니가 쌓여 있다.\n\n여기서 물건을 구매할 수 있다. 장비는 머리·의복·갑옷·무기·보조 장비·신발·반지 한 칸·장신구에 착용한다.\n\n한 상인이 말한다. “관문의 그 약 상자 말인가? 운송료를 두 번 청구했다는 이야기도 있지.”',choices:[
{text:'운송료가 이중 청구됐는지 알아본다',stat:'knowledge',diff:2,success:'겹쳐 찍힌 날짜 인장을 발견한다. 누군가 장부를 조작했을 가능성이 생겼다.',fail:'증거는 모자라다. 상인은 구경만 한 값을 치르라며 돈을 요구한다.',ok:{flags:{ledger:true},relation:{marena:1},gold:3},no:{gold:-3},next:'E006'},
{text:'소문을 더 듣고 여정을 준비한다',stat:'speech',diff:1,success:'상인이 길의 상황을 자세히 알려준다. 위험한 구역을 미리 알 수 있겠다.',fail:'상인은 중요한 부분을 말하지 않고 자리를 뜬다.',ok:{gold:5,flags:{roadTip:true}},next:'E006'},
{text:'시장을 떠나 교역로로 간다',auto:true,result:'필요한 물건을 챙기고 북적거리는 시장을 벗어난다.',next:'E006'}]},
{id:'E004',title:'먼지 쌓인 기록실',region:'왕도 문서실',type:'조사',text:'왕도 기록실의 낮은 창에는 먼지가 내려앉았다. 하급 서기관 리안이 낡은 장부를 펼쳐 준다.\n\n“서류를 보여 주시면 목록에서 찾아볼 수 있어요. 그런데 누군가는 보관번호를 지웠군요.”',choices:[
{text:'문서가 사라진 경위를 추적한다',stat:'knowledge',diff:2,success:'이전 발급대장에 사라진 기록이 남아 있다. 장원 관리인이 이를 확인했다는 서명도 발견된다.',fail:'서류가 뒤섞여 필요한 대장을 찾지 못한다.',ok:{flags:{ledger:true},relation:{rian:1},item:'IT-Q01'},no:{relation:{rian:-1}},next:'E006'},
{text:'서기관에게 기억나는 이름을 물어본다',stat:'speech',diff:1,success:'리안은 망설이다가 베른트라는 대리인의 이름을 알려 준다.',fail:'리안은 공식 기록이 아닌 이야기는 할 수 없다며 침묵한다.',ok:{flags:{steward:true},relation:{rian:1}},next:'E006'},
{text:'더 엮이지 않고 기록실을 나온다',auto:true,result:'의문을 남긴 채 문서실을 나온다.',next:'E006'}]},
{id:'E005',title:'장원의 들판',region:'왕도 근교 장원',type:'생활',text:'성문 밖에서는 소작인들이 추수가 끝난 들판을 정리하고 있다.\n\n농부 한 사람이 무너진 울타리를 가리킨다. “이것 좀 거들면 오늘 저녁 밥값은 드리죠. 큰돈은 아니지만.”',choices:[
{text:'울타리 수리를 도와준다',stat:'strength',diff:1,success:'일을 마친 뒤 품삯과 따뜻한 음식을 얻는다.',fail:'낡은 나무가 무너져 팔에 상처가 생긴다. 그래도 소액의 품삯을 받는다.',ok:{gold:10,relation:{tavia:1}},no:{gold:3,hp:-1},next:'E006'},
{text:'사라진 운송 장부에 대해 묻는다',stat:'speech',diff:2,success:'농부는 대리인 베른트가 최근 운송료 때문에 시장 사람들과 다퉜다고 귀띔한다.',fail:'농부는 남의 일이니 모른다고 말한다.',ok:{flags:{steward:true},rumor:'장원과 운송료 분쟁을 캐묻는 방랑자'},next:'E006'},
{text:'교역로의 지름길로 향한다',auto:true,result:'좁은 옛길이 숲을 가로지른다.',next:'E006'}]},
{id:'E006',title:'갈림길과 운송 마차',region:'왕도 외곽 교역로',type:'탐험',text:'장원의 석벽 옆에서 길이 둘로 갈린다.\n\n왼쪽은 오래된 다리가 있는 안전한 우회로, 오른쪽은 숲을 관통하는 빠른 길이다.\n\n멀리서 바퀴가 삐걱거리는 소리가 들린다. 낯익은 마차일지도 모른다.',choices:[
{text:'숲길의 낯선 움직임을 조사한다',stat:'agility',diff:2,success:'수풀 너머에서 마차를 기다리는 사람들의 그림자를 확인한다.',fail:'잘못 디딘 나뭇가지가 크게 부러져 누군가에게 위치를 들킨다.',ok:{flags:{roadTip:true}},no:{hp:-1},next:'E007'},
{text:'마차를 따라 위험한 지름길로 간다',auto:true,result:'마차가 빠르게 숲속으로 들어간다. 곧 누군가가 길을 막아선다.',next:'E007'},
{text:'오래된 다리로 우회한다',auto:true,result:'속도를 늦추고 강가의 다리 쪽으로 걸어간다.',next:'E008'}]},
{id:'E007',title:'교역로의 불청객',region:'숲길 · 전투',type:'전투',text:'굽은 나무 사이에서 거칠게 차려입은 두 사람이 나타난다.\n\n“통행료다. 가진 것을 놓고 가면 다치지 않게 해 주지.”\n\n한 명은 짧은 몽둥이를 쥐고 있다. 당신에게 물러설 틈이 많지 않다.',choices:[]},
{id:'E008',title:'낡은 다리',region:'하천 위 교역로',type:'탐험',text:'물살이 강해진 하천 위로 낡은 다리가 이어진다.\n\n나무 기둥 틈새에는 작은 보따리가 끼어 있다. 다리 아래로 내려가면 가져올 수 있을 듯하다.',choices:[
{text:'아래로 내려가 보따리를 확인한다',stat:'agility',diff:2,success:'보따리에는 상처약과 몇 닢의 동전이 있었다.',fail:'미끄러운 돌에 발이 걸린다. 아프지만 목숨을 잃을 정도는 아니다.',ok:{gold:6,item:'IT-C02'},no:{hp:-2},next:'E009'},
{text:'다리를 건너 안전한 길로 간다',auto:true,result:'길은 멀지만 위험을 피하는 데에는 성공한다.',next:'E009'}]},
{id:'E009',title:'횃불 아래 작은 야영지',region:'교역로 야영지',type:'생활',text:'밤이 내려앉자 여행자들이 횃불 아래 모였다.\n\n낯익은 여관의 심부름꾼이 한 병의 차를 건넨다. “타비아 님이 곤란한 여행자에게 주라고 하셨어요.”',choices:[
{text:'휴식을 취하고 상처를 돌본다',auto:true,result:'불빛 아래에서 잠시 눈을 감는다.',ok:{hp:2,flags:{rested:true}},next:'E010'},
{text:'운송 상자를 조사한다',stat:'knowledge',diff:3,success:'비슷한 운송 번호를 가진 상자가 두 개라는 사실을 알게 된다.',fail:'겉면에 긁힌 흔적만 있을 뿐 분명한 것은 없다.',ok:{flags:{ledger:true}},next:'E010'},
{text:'마을 사람들의 소문을 듣는다',stat:'speech',diff:1,success:'행상인들이 마레나가 물자를 빼돌린 적은 없다고 증언한다.',fail:'명확한 대답을 듣지 못한다.',ok:{relation:{marena:1}},next:'E010'}]},
{id:'E010',title:'늦은 밤의 약방',region:'변경의 작은 마을',type:'관계',text:'작은 약방의 주인이 병든 아이의 상태를 살핀다.\n\n“약이 조금만 더 일찍 왔다면 좋았을 텐데. 그래도 아직 늦지는 않았어요.”\n\n마레나의 마차가 도착했는지 여부에 따라 사람들의 표정이 달라져 있다.',choices:[
{text:'약방 일을 도우며 환자를 돌본다',stat:'will',diff:2,success:'긴 밤을 버티며 환자들을 돕는다. 사람들이 당신의 이름을 기억한다.',fail:'피로에 지쳐 잠시 쓰러졌지만 모두가 힘을 모아 일을 이어간다.',ok:{relation:{marena:1},flags:{helpedVillage:true},rumor:'약방에서 밤새 환자를 돌본 여행자'},no:{hp:-2},next:'E011'},
{text:'운송료 갈등의 관계자를 찾아간다',stat:'speech',diff:2,success:'관리인은 장부에 납득할 수 없는 숫자가 있다는 사실을 인정한다.',fail:'관리인은 협조를 거절한다.',ok:{flags:{steward:true},relation:{bernt:1}},no:{relation:{bernt:-1}},next:'E011'},
{text:'마을을 둘러보고 휴식한다',auto:true,result:'나무 벤치에 앉아 긴 숨을 고른다.',ok:{hp:1},next:'E011'},
{text:'가방에 든 상처약을 약방에 기부한다',conditionItem:'IT-C01',auto:true,result:'작은 상처약 한 병이 몇 사람의 밤을 조금 더 수월하게 만들었다. 약방 주인은 당신에게 깊이 감사한다.',ok:{consume:'IT-C01',relation:{marena:2},flags:{helpedVillage:true},rumor:'늦은 밤 약방에 약품을 기부한 여행자'},next:'E011'}]},
{id:'E011',title:'장원의 대리인',region:'지방 영주의 장원',type:'사회',text:'다음 날 장원의 대리인 베른트가 여행자를 맞는다.\n\n“허가서, 운송료, 약품… 소문이 커질수록 일을 처리하기 힘들어지는 법이지. 중요한 것은 누가 실제로 무엇을 했느냐요.”',choices:[
{text:'남아 있는 장부 기록을 제시한다',condition:'ledger',stat:'knowledge',diff:2,success:'베른트는 원본과 비교한 뒤 문제를 정식으로 확인하겠다고 약속한다.',fail:'증거가 충분하지 않다는 이유로 보고는 보류된다.',ok:{flags:{proof:true},relation:{bernt:1}},no:{relation:{bernt:-1}},next:'E012'},
{text:'관련 인물들이 직접 대화하도록 설득한다',stat:'speech',diff:2,success:'서로 달랐던 진술이 한 자리에서 맞춰진다. 베른트는 작은 협의회를 열기로 한다.',fail:'모인 사람들의 감정이 격해져 회의는 해산한다.',ok:{flags:{agreement:true},relation:{marena:1,theron:1}},no:{relation:{marena:-1,theron:-1}},next:'E012'},
{text:'여기서 할 일은 다 했다고 생각한다',auto:true,result:'장원 밖으로 나서니 익숙해진 길이 눈앞에 펼쳐진다.',next:'E012'}]},
{id:'E012',title:'왕도에 남은 발자국',region:'왕도 외곽 · 생애의 갈림길',type:'결말',text:'계절이 한 번 바뀔 무렵, 당신은 다시 왕도 성벽을 바라본다.\n\n왕은 여전히 먼 사람이고, 귀족들의 이름은 장부 속에 남아 있다.\n\n그럼에도 지난 길 위의 누군가는 당신이 건넨 말과 선택을 기억하고 있을 것이다.\n\n이제 어떤 삶을 마무리할지 정할 시간이다.',choices:[
{text:'상단의 신뢰를 바탕으로 작은 운송업을 시작한다',stat:'speech',diff:1,success:'몇몇 상인이 당신을 믿고 첫 계약을 맡긴다.',fail:'계약 규모는 기대보다 작지만 살 길은 남아 있다.',ok:{gold:16},endSuccess:'trade',endFail:'tradeFail'},
{text:'증거를 정식 문서로 남겨 권력의 오해를 바로잡는다',stat:'knowledge',diff:3,condition:'ledger',success:'자료를 검토한 서기관들이 서명과 거래 내역의 불일치를 인정한다.',fail:'당신의 말만으로는 관리 체계를 움직일 수 없다.',endSuccess:'truth',endFail:'truthFail'},
{text:'조용한 곳에 자리를 잡고 여생을 보낸다',auto:true,result:'당신은 더 높은 곳을 바라보기보다, 지금 가진 소중한 것들 곁에 머물기로 한다.',endSuccess:'quiet'},
{text:'또 다른 길을 찾아 왕도를 떠난다',auto:true,result:'모험의 마지막 페이지에는 어디로 향했는지 기록되어 있지 않다.',endSuccess:'road'}]}
];
// The new side stories branch back into the main road; all are local-scale conflicts.
EVENTS.push(
{id:'E013',title:'빈 편지봉투',region:'왕도 우편 상점',type:'조사',text:'여관 뒤편 골목에 조그만 편지 상점이 있다. 가게 주인은 봉인이 뜯긴 채 도착한 편지 한 장을 손에 쥐고 있다.\n\n“보내는 이가 누구인지 알 수 없어요. 하지만 이 편지는 누군가 아주 기다리던 것 같아요.”\n\n편지에는 같은 구절이 두 차례 반복되어 있다. 글씨가 떨린 흔적까지 똑같다.',choices:[
{text:'편지의 필체와 접힌 자국을 대조한다',stat:'knowledge',diff:2,success:'편지의 두 구절은 다른 날 작성된 문서를 베낀 것임을 알아낸다. 주인은 봉투를 보내온 사람을 다시 찾아보겠다고 한다.',fail:'잉크가 번져 글씨를 분간할 수 없다. 단서를 얻지 못했지만 봉투는 당신에게 이상한 인상을 남긴다.',ok:{gold:4,flags:{letter:true}},no:{},next:'E014'},
{text:'가게 주인의 걱정을 먼저 들어준다',stat:'speech',diff:1,success:'주인은 몇 주째 편지가 엉뚱한 집으로 가고 있다고 털어놓는다. 당신은 보내는 사람의 표식을 함께 정리한다.',fail:'주인은 당신도 사건을 복잡하게 만들 뿐이라며 말을 멈춘다.',ok:{gold:3,relation:{tavia:1}},next:'E014'},
{text:'편지를 돌려주고 가게를 떠난다',auto:true,result:'주인은 말없이 고개를 끄덕인다. 알아내지 못한 사연은 가게 안에 남는다.',next:'E014'}]},
{id:'E014',title:'시계탑 아래의 약속',region:'왕도 골목',type:'관계',text:'시계탑 그늘에 노인이 앉아 있다. 그는 오래전 집을 떠난 딸을 기다린다고 말한다. 누군가 그에게 잘못된 편지를 보낸 뒤로 밤마다 이곳을 찾는다는 것이다.\n\n“아무 소식도 없는 것보다 틀린 소식이 더 무서울 줄은 몰랐소.”\n\n당신은 시계가 울릴 때까지 노인의 옆에 선다.',choices:[
{text:'편지가 잘못 전달됐을 가능성을 알린다',auto:true,result:'노인은 편지를 다시 확인하겠다고 말한다. 얼굴에는 실망과 안도가 묘하게 섞인다.',ok:{relation:{tavia:1}},next:'E006'},
{text:'함께 편지의 수신인을 찾아본다',stat:'knowledge',diff:2,success:'편지의 지명과 서명을 대조해 편지가 다른 사람에게 보내진 것임을 확인한다. 노인은 당신에게 작은 여비를 쥐여 준다.',fail:'그럴듯한 이름은 여럿이지만 확실하지 않다. 노인은 무리하지 않아도 된다며 손을 내젓는다.',ok:{gold:5,flags:{helpedOldMan:true}},next:'E006'},
{text:'무거운 이야기를 뒤로하고 길을 떠난다',auto:true,result:'당신이 멀어질 때까지 노인은 시계탑 아래를 떠나지 않는다.',next:'E006'}]},
{id:'E015',title:'저울의 기울기',region:'시장 뒤편',type:'거래',text:'장터 구석에서 어린 짐꾼이 몰래 저울의 나사를 만지고 있다. 그 모습을 본 제빵사는 아이에게 화를 내지만, 아이는 빚 때문에 어쩔 수 없었다고 말한다.\n\n그의 고용주는 시장에서 제법 이름난 사람이다. 아이 하나만 벌하면 문제는 끝날 것처럼 보인다.',choices:[
{text:'저울과 거래 장부를 함께 확인한다',stat:'knowledge',diff:2,success:'며칠치 거래에서 똑같이 부족한 무게를 발견한다. 아이는 고용주가 시킨 일이었다고 조심스럽게 털어놓는다.',fail:'나사는 느슨하지만 누가 손댔는지 분명하지 않다. 제빵사는 답답한 표정을 짓는다.',ok:{gold:6,flags:{scaleProof:true},rep:{merchant:1}},no:{relation:{marena:-1}},next:'E006'},
{text:'아이의 이야기를 듣고 화해를 권한다',stat:'speech',diff:2,success:'제빵사는 며칠의 일손을 조건으로 아이를 용서한다. 주변 상인들도 잠시 입을 다문다.',fail:'감정이 격해져 양쪽 모두 당신에게 화를 낸다.',ok:{relation:{marena:1},rumor:'저울 문제를 중재한 여행자'},next:'E006'},
{text:'시장의 다른 일로 발걸음을 돌린다',auto:true,result:'당신은 소란을 뒤로한다. 늦은 오후에도 저울은 계속 흔들린다.',next:'E006'}]},
{id:'E016',title:'수확의 몫',region:'장원 끝자락',type:'생활',text:'해가 기울 무렵, 소작인 두 사람이 곡식 자루 앞에서 다투고 있다. 한 사람은 약속된 몫을 받지 못했다고 말하고, 다른 사람은 올해 수확이 나빴다고 반박한다.\n\n자루 위에 적힌 숫자와 실제 담긴 곡식의 양이 맞지 않는 것 같다.',choices:[
{text:'곡식 자루를 다시 세어 본다',stat:'knowledge',diff:2,success:'서로 다른 단위로 계산했던 오류를 발견한다. 소작인들은 마주 보더니 쓴웃음을 짓는다.',fail:'기록이 없어 확실한 수치를 낼 수 없다. 다툼은 다음 장터까지 이어질 듯하다.',ok:{gold:6,flags:{fieldReckoning:true}},no:{},next:'E006'},
{text:'허리가 아픈 농부를 대신해 자루를 나른다',stat:'strength',diff:1,success:'해가 질 무렵 곡식 자루를 모두 옮긴다. 두 사람은 문제를 차분하게 상의한다.',fail:'무리하게 움직이다 허리를 다쳤다. 농부는 미안하다며 물 한 잔을 내민다.',ok:{gold:5,relation:{tavia:1}},no:{hp:-1,gold:2},next:'E006'},
{text:'논쟁에 끼어들지 않고 숲길로 향한다',auto:true,result:'돌담 너머 다투는 소리가 작아지자, 오히려 새소리가 선명해진다.',next:'E006'}]},
{id:'E017',title:'바느질하는 행상인',region:'길가의 야영지',type:'생활',text:'야영지에서 한 여인이 오래된 외투를 꿰매고 있다. 그녀는 멀리 떨어진 두 마을을 왕래하며 낡은 옷을 고쳐 준다고 말한다.\n\n“새 옷은 못 만들어도, 낡은 옷을 조금 더 입게 해 줄 수는 있죠.”\n\n그녀는 당신의 옷자락이 찢어졌다는 사실도 벌써 눈치챘다.',choices:[
{text:'수선을 돕고 천을 함께 정리한다',stat:'agility',diff:1,success:'여인은 당신의 손놀림을 칭찬하며 바늘과 실을 챙겨 준다. 작은 친절은 다음 길을 가볍게 한다.',fail:'엉킨 실 때문에 시간이 더 걸렸지만, 여인은 오히려 웃음을 터뜨린다.',ok:{gold:4,hp:1},no:{},next:'E010'},
{text:'여행 중 다친 손을 치료받는다',auto:true,result:'여인은 약초를 덜어 작은 붕대를 감아 준다. 오래간만에 손가락의 통증이 줄어든다.',ok:{hp:2},next:'E010'},
{text:'감사의 인사를 남기고 마을로 향한다',auto:true,result:'바느질하던 여인은 작은 인사를 건네고 다시 바늘을 움직인다.',next:'E010'}]},
{id:'E018',title:'마지막 증언',region:'장원의 서고',type:'사회',text:'베른트의 대리 서고에는 낡은 계약들이 벽마다 쌓여 있다. 서기 한 명이 문서의 날짜를 지적하자 서로 다른 두 증언이 충돌한다.\n\n당신은 어느 쪽을 말해도 모두에게 좋은 사람으로 남을 수 없다는 것을 깨닫는다.',choices:[
{text:'자신이 직접 확인한 사실만 기록한다',stat:'knowledge',diff:2,success:'서기는 당신의 말을 간결한 보고서로 남긴다. 억울한 사람이 줄어들 가능성이 생겼다.',fail:'증빙 없는 부분은 빠졌다. 보고서는 짧아졌지만 그만큼 사실만 남았다.',ok:{flags:{proof:true},relation:{rian:1}},no:{},next:'E012'},
{text:'엇갈린 두 사람의 말을 조심스럽게 중재한다',stat:'speech',diff:2,success:'누가 무엇을 직접 보았는지 구분하자 감정이 조금 누그러진다. 두 사람은 다음 달 다시 만나기로 한다.',fail:'서로에 대한 불신이 깊어져 중재는 끝내 결실을 맺지 못한다.',ok:{flags:{agreement:true},relation:{bernt:1}},no:{relation:{bernt:-1}},next:'E012'},
{text:'더 큰 판단은 당사자들에게 맡긴다',auto:true,result:'당신은 진술을 강요하지 않는다. 서고의 문이 닫히는 소리가 오래 귓가에 남는다.',next:'E012'}]}
);
// One additional response is available only to each corresponding background.
EVENTS.find(e=>e.id==='E001').choices.push(
{text:'[방랑자] 숲길과 관문 검문 규칙의 차이를 설명한다',conditionOrigin:'wanderer',stat:'agility',diff:1,success:'테론은 왕도를 돌아가는 낡은 옛길을 알고 있느냐고 묻는다. 당신은 도망갈 길이 아닌 임시 대기장으로 가는 안전한 길을 알려 준다.',fail:'지형 설명은 분명하지만 관문 밖에서 확인되지 않은 이야기에 테론은 조심스러워한다.',ok:{relation:{theron:1},flags:{wandererRoute:true}},no:{},next:'E002'},
{text:'[상인 후계자] 장부에 남은 화물 인수인계 규정을 제시한다',conditionOrigin:'merchant',stat:'knowledge',diff:1,success:'장부에는 물품 인수인계 날짜를 바로잡는 임시 조항이 있다. 테론은 그 조항에 따라 화물만 따로 확인하기로 한다.',fail:'당신이 알고 있던 조항은 이 관문의 규정과 달랐다. 테론은 재확인을 요구한다.',ok:{flags:{documents:true},relation:{marena:1}},no:{},next:'E002'},
{text:'[용병 견습생] 경비관의 직무를 존중하며 대기 절차를 요청한다',conditionOrigin:'squire',stat:'will',diff:1,success:'테론은 마차를 옆 대기소로 돌리고 약품의 보관 온도를 먼저 확인하라고 지시한다. 당신이 명령을 거스르지 않은 것을 기억한다.',fail:'경비관은 당신이 아직 현장 경험이 부족하다며 사정만으로 절차를 바꿀 수 없다고 답한다.',ok:{relation:{theron:1},flags:{guardProcedure:true}},no:{},next:'E002'},
{text:'[몰락 귀족] 옛 가문의 서류 예법을 근거로 재검토를 건의한다',conditionOrigin:'fallen',stat:'speech',diff:2,success:'한때 왕도의 관리들이 쓰던 문구를 듣자 테론이 잠시 눈썹을 올린다. 그는 당신의 신분은 묻지 않고 서류를 다시 펼친다.',fail:'형식은 정확했지만 옛 관례를 강제할 권리는 누구에게도 없었다. 테론은 인장부터 새로 받아오라고 말한다.',ok:{flags:{oldCourtForm:true},relation:{theron:1}},no:{},next:'E002'},
{text:'[지식 탐구자] 봉인의 글자 배열과 인장 변천사를 대조한다',conditionOrigin:'scholar',stat:'knowledge',diff:1,success:'폐기된 인장은 옛 양식을 그대로 쓰고 있지만 훼손 흔적은 없다. 테론은 위조와 행정 실수를 구별할 단서를 얻는다.',fail:'낡은 인장에는 당신이 배운 양식과 다른 세부 문양이 있다. 확답하기 어렵다.',ok:{flags:{sealHistory:true},relation:{rian:1}},no:{},next:'E002'}
);
EVENTS.find(e=>e.id==='E002').choices.push({text:'여관 뒤 우편 상점에서 길 잃은 편지를 살펴본다',auto:true,result:'따뜻한 여관 문을 열고 뒷골목의 작은 편지 상점으로 발걸음을 옮긴다.',next:'E013'});
EVENTS.find(e=>e.id==='E003').choices.push({text:'시장의 저울 소란을 살펴본다',auto:true,result:'상인들의 시선이 몰린 저울 앞에 멈춰 선다.',next:'E015'});
EVENTS.find(e=>e.id==='E005').choices.push({text:'수확량을 두고 다투는 소작인의 사정을 듣는다',auto:true,result:'곡식 자루 옆에 앉아 서로의 이야기를 듣기로 한다.',next:'E016'});
EVENTS.find(e=>e.id==='E009').choices.push({text:'옷을 고치는 행상인과 잠시 이야기를 나눈다',auto:true,result:'불빛 가까이에 앉자 길 위에서 살아온 사람의 이야기들이 들리기 시작한다.',next:'E017'});
EVENTS.find(e=>e.id==='E011').choices.push({text:'대리인 서고에서 마지막 증언을 정리한다',auto:true,result:'베른트의 허락을 얻어 서고의 작은 문을 연다.',next:'E018'});
