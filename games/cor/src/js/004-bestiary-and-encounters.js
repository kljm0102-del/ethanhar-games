/* COR v0.0.18 — regional bestiary / independent battles.
   These are COR-specific encounter candidates; high-tier bosses are not random spawns.
   A dragon exists in lore only, and has intentionally NO encounter entry. */
const COR18_CREATURES=[{"event":"M205","id":"boar","name":"성난 멧돼지","hp":3,"damage":1,"loot":1,"tier":1,"behavior":"charge","habitats":["woods","road"],"weight":13,"text":"수풀의 낮은 숨소리가 두 번 들린 뒤, 멧돼지가 낙엽을 헤치고 달려 나온다. 새끼들이 멀리 숨어 있다. 괜히 길을 막아서면 싸움이 길어진다.","gate":""},{"event":"M206","id":"rat","name":"배수로의 거대 쥐","hp":2,"damage":1,"loot":1,"tier":1,"behavior":"quick","habitats":["woods","road"],"weight":9,"text":"돌 틈에 웅크린 커다란 쥐가 가방의 식량 냄새를 맡는다. 발치의 흙이 들썩이고 뾰족한 앞니가 비친다.","gate":""},{"event":"M207","id":"spiderling","name":"숲의 독거미","hp":2,"damage":1,"loot":1,"tier":1,"behavior":"venom","habitats":["woods"],"weight":10,"text":"나뭇가지 사이에 낮게 걸린 거미줄이 망토를 붙잡는다. 줄 끝에는 사람의 주먹만 한 검은 거미가 매달려 있다.","gate":""},{"event":"M208","id":"poacher","name":"덫을 놓은 밀렵꾼","hp":3,"damage":1,"loot":4,"tier":1,"behavior":"ranged","habitats":["road","woods"],"weight":7,"text":"사람 발자국 옆으로 철제 덫이 놓여 있다. 숲 안쪽에서 활을 든 밀렵꾼이 나타나 목소리를 낮추라고 경고한다.","gate":""},{"event":"M209","id":"bear","name":"배고픈 갈색곰","hp":4,"damage":2,"loot":2,"tier":2,"behavior":"charge","habitats":["woods"],"weight":6,"text":"오래된 나무줄기가 손바닥 넓이로 긁혀 있다. 이내 작은 언덕만 한 곰이 숲길을 막는다. 도망칠 길을 살피는 동안 놈이 코를 들썩인다.","gate":""},{"event":"M210","id":"giant_spider","name":"동굴의 거대 거미","hp":4,"damage":1,"loot":3,"tier":2,"behavior":"venom","habitats":["woods"],"weight":7,"text":"흰 거미줄이 두 나무 사이를 천처럼 잇고 있다. 그 아래로 다리가 긴 거대한 거미가 조용히 몸을 내린다.","gate":""},{"event":"M211","id":"skeleton","name":"녹슨 갑옷의 해골병","hp":3,"damage":1,"loot":3,"tier":2,"behavior":"undead","habitats":["woods","road"],"weight":4,"text":"묻힌 줄 알았던 낡은 병사가 숲길 위에 일어난다. 투구 아래에는 눈이 없고, 녹슨 창끝만이 움직이는 빛을 받는다.","gate":""},{"event":"M212","id":"goblin_scout","name":"고블린 정찰꾼","hp":3,"damage":1,"loot":3,"tier":2,"behavior":"quick","habitats":["woods","road"],"weight":7,"text":"가냘픈 휘파람 소리와 함께 작은 발소리가 잎더미 뒤로 사라진다. 어둠 속에서 고블린 정찰꾼이 돌멩이를 고쳐 쥔다.","gate":""},{"event":"M213","id":"hobgoblin","name":"홉고블린 경계병","hp":4,"damage":2,"loot":5,"tier":2,"behavior":"armored","habitats":["road","woods"],"weight":5,"text":"맞지 않는 갑옷을 이어 붙인 홉고블린이 길을 가로막는다. 짧은 창으로 바닥에 선을 긋고 넘어오지 말라고 손짓한다.","gate":""},{"event":"M214","id":"orc","name":"오크 약탈자","hp":4,"damage":2,"loot":5,"tier":2,"behavior":"brutal","habitats":["road","woods"],"weight":5,"text":"부서진 수레 옆에 도끼를 든 오크가 서 있다. 길 위에 떨어진 곡물을 발로 밀어놓고 당신의 무기를 살핀다.","gate":""},{"event":"M215","id":"mercenary","name":"계약을 어긴 용병","hp":4,"damage":1,"loot":6,"tier":2,"behavior":"trained","habitats":["road"],"weight":7,"text":"아무 깃발도 달지 않은 용병이 통행증을 요구한다. 왕국 인장이 새겨진 허리띠는 거꾸로 매여 있다.","gate":""},{"event":"M216","id":"cultist","name":"수상한 숲의 의식자","hp":3,"damage":1,"loot":4,"tier":2,"behavior":"fear","habitats":["woods","road"],"weight":3,"text":"무너진 돌기둥 아래 촛농과 검은 실이 놓여 있다. 낡은 예복을 입은 사람이 손에 쥔 칼을 숨기지 않는다.","gate":""},{"event":"M217","id":"ghoul","name":"무덤가의 식시귀","hp":4,"damage":2,"loot":3,"tier":3,"behavior":"venom","habitats":["woods"],"weight":3,"text":"이끼 낀 무덤의 돌이 안쪽에서 밀려난다. 기이하게 마른 생물이 관절을 접으며 모습을 드러낸다.","gate":""},{"event":"M218","id":"wraith","name":"희미한 망령","hp":3,"damage":2,"loot":0,"tier":3,"behavior":"ethereal","habitats":["woods"],"weight":2,"text":"불빛이 바람과 반대 방향으로 흔들린다. 길 옆에 사람의 윤곽을 닮은 안개가 떠오른다. 귀에 닿는 말은 오래전의 작별 인사 같다.","gate":""},{"event":"M219","id":"ogre","name":"산길의 오우거","hp":5,"damage":2,"loot":6,"tier":3,"behavior":"brutal","habitats":["woods","road"],"weight":2,"text":"바위 뒤에서 거대한 발자국이 이어진다. 산길을 통째로 가리는 오우거가 나무 몽둥이를 어깨에 얹는다.","gate":""},{"event":"M220","id":"troll","name":"다리 밑 트롤","hp":5,"damage":2,"loot":5,"tier":3,"behavior":"regen","habitats":["woods","road"],"weight":2,"text":"교각 밑에서 물소리와 함께 고약한 냄새가 올라온다. 축축한 살갗의 트롤이 손으로 끊어진 난간을 세운다.","gate":""},{"event":"M221","id":"guardsman","name":"왕국의 수색 병사","hp":4,"damage":1,"loot":0,"tier":2,"behavior":"trained","habitats":["road"],"weight":2,"text":"왕국의 수색 병사가 길목에서 병적을 펼친다. 당신의 인상착의가 적힌 기록과 눈앞의 얼굴을 번갈아 확인한다.","gate":"wanted"},{"event":"M222","id":"knight","name":"갑옷 입은 왕국 기사","hp":5,"damage":2,"loot":0,"tier":3,"behavior":"armored","habitats":["road"],"weight":1,"text":"은빛 문장이 박힌 기사 갑옷이 말을 세운다. 기사는 칼을 먼저 뽑지 않지만 경고 뒤에는 물러날 생각이 없어 보인다.","gate":"wanted"},{"event":"M223","id":"necromancer","name":"망자를 부리는 흑마법사","hp":11,"damage":3,"loot":7,"tier":4,"behavior":"arcane","habitats":["woods"],"weight":0,"text":"폐허 속에서 오래된 해골들이 한 사람의 손짓을 따라 일어난다. 이 마법사가 왜 이곳에 있는지는 아직 알 수 없다.","gate":"scripted"},{"event":"M224","id":"lich","name":"고대의 리치","hp":15,"damage":4,"loot":10,"tier":4,"behavior":"arcane","habitats":["woods"],"weight":0,"text":"말라붙은 왕관 아래 푸른 빛이 켜진다. 먼 시대의 주문이 벽에 새겨져 있고, 걸음을 옮길 때마다 먼지가 거꾸로 떠오른다.","gate":"scripted"},{"event":"M225","id":"high_demon","name":"고위 악마의 화신","hp":16,"damage":5,"loot":10,"tier":4,"behavior":"terror","habitats":["woods"],"weight":0,"text":"검붉은 문양 사이로 사람을 닮은 형체가 떠오른다. 공기에는 재 냄새가 감돌고, 그림자가 두 개로 갈라진다.","gate":"scripted"},{"event":"M226","id":"stone_golem","name":"버려진 돌 수호자","hp":5,"damage":2,"loot":2,"tier":3,"behavior":"armored","habitats":["woods"],"weight":2,"text":"무너진 돌문을 지키던 석상이 갑자기 몸을 움직인다. 이끼가 벗겨진 얼굴에는 명령을 잊지 않은 듯한 표식이 남아 있다.","gate":""}];

/* COR v0.0.20 — first bestiary expansion: distinct encounters, habitat/route weighting, materials.
   New creature descriptions are proposals internal to COR, not canon for DT/ADO. */

/* v0.0.32 COR-local materials and exchange goods; do not declare common-world canon. */
ITEMS.push({"id": "IT-M15", "name": "마모된 쇠장식", "slot": "", "price": 5, "kind": "material", "rarity": "보통", "desc": "무장한 도적이나 떠돌이 병사에게서 회수한 소형 철물."});ITEM_MAP["IT-M15"]=ITEMS[ITEMS.length-1];
ITEMS.push({"id": "IT-M16", "name": "낡은 경계 표식", "slot": "", "price": 4, "kind": "material", "rarity": "보통", "desc": "마을이나 부족의 경계에서 떼어낸 표식. 출처가 다양하다."});ITEM_MAP["IT-M16"]=ITEMS[ITEMS.length-1];
ITEMS.push({"id": "IT-M17", "name": "봉인한 포자낭", "slot": "", "price": 6, "kind": "material", "rarity": "보통", "desc": "단단한 밀랍 마개로 막은 균류 포자 표본."});ITEM_MAP["IT-M17"]=ITEMS[ITEMS.length-1];
ITEMS.push({"id": "IT-M18", "name": "강물 연마석", "slot": "", "price": 4, "kind": "material", "rarity": "보통", "desc": "수로의 물살에 닳은 작은 연마용 돌."});ITEM_MAP["IT-M18"]=ITEMS[ITEMS.length-1];
gear("IT-G30A","재봉한 여행갑옷","body",24,"will",1,"도적에게서 회수한 쇠장식을 덧댄 여행용 갑옷");ITEM_MAP["IT-G30A"]=ITEMS[ITEMS.length-1];
gear("IT-G30B","산행 사냥칼","weapon",22,"agility",1,"날이 무디지 않게 갈아 만든 가벼운 야외 칼");ITEM_MAP["IT-G30B"]=ITEMS[ITEMS.length-1];
gear("IT-G30C","마른 이끼 방패","offhand",19,"will",1,"독과 습기에 견디게 만든 둥근 방패");ITEM_MAP["IT-G30C"]=ITEMS[ITEMS.length-1];
gear("IT-G30D","별빛 담은 유리목걸이","amulet",24,"knowledge",1,"빛을 모으는 점액 결정으로 장식한 장신구");ITEM_MAP["IT-G30D"]=ITEMS[ITEMS.length-1];
gear("IT-G30E","눈바람의 모직후드","head",23,"will",1,"흰 모피와 서리 무늬를 엮은 후드");ITEM_MAP["IT-G30E"]=ITEMS[ITEMS.length-1];
gear("IT-G30F","운하의 질긴 발싸개","feet",17,"agility",1,"수로 근처에서 잘 미끄러지지 않는 신발");ITEM_MAP["IT-G30F"]=ITEMS[ITEMS.length-1];
usable("IT-C30A","산길 붕대",15,4,"가죽과 깨끗한 천으로 만든 휴대용 붕대");ITEM_MAP["IT-C30A"]=ITEMS[ITEMS.length-1];
usable("IT-C30B","버섯 달임차",15,3,"엄격히 처리된 표본으로 만든 찻물. 독 저항 자체는 부여하지 않음");ITEM_MAP["IT-C30B"]=ITEMS[ITEMS.length-1];
usable("IT-C30C","여행 보양식",18,5,"장거리 여행의 피로를 덜어 주는 끓인 음식");ITEM_MAP["IT-C30C"]=ITEMS[ITEMS.length-1];

const COR19_EXPANSION=[{"event":"M227","id":"wild_dog_alpha","name":"들개 우두머리","hp":3,"damage":1,"loot":0,"tier":1,"behavior":"pack","habitats":["woods","road"],"weight":7,"routes":["A","B","C"],"form":"beast","text":"무너진 나무 울타리 너머로 한 마리가 먼저 모습을 드러낸다. 이윽고 풀숲 여러 곳에서 낮은 으르렁거림이 이어진다. 앞장선 놈은 배가 고픈 것보다 무리를 지키는 데 더 신경 쓰는 듯하다.","gate":"","category":"야생동물","dropId":"IT-M01"},{"event":"M228","id":"venom_snake","name":"바위틈 독사","hp":2,"damage":1,"loot":0,"tier":1,"behavior":"venom","habitats":["woods","road"],"weight":8,"routes":["A","B","C"],"form":"serpent","text":"따뜻한 돌을 밟으려던 순간 발목 가까이에서 작은 쉿 소리가 난다. 무늬가 선명한 독사가 몸을 둥글게 말고 퇴로를 가늠한다. 서두르지 않으면 서로의 길을 비켜갈 수도 있다.","gate":"","category":"마물","dropId":"IT-M03"},{"event":"M229","id":"night_moth","name":"야광 나방 떼","hp":2,"damage":1,"loot":0,"tier":1,"behavior":"swarm","habitats":["woods"],"weight":7,"routes":["A","B"],"form":"insect","text":"나뭇잎 아래에서 연둣빛 날개가 한 번에 펼쳐진다. 빛을 향해 몰려드는 나방들이 눈앞을 가려 길을 보이지 않게 만든다. 해치려는 것인지, 불빛을 좇는 것인지는 분명하지 않다.","gate":"","category":"야생동물","dropId":"IT-M04"},{"event":"M230","id":"creek_crab","name":"강가의 왕게","hp":3,"damage":1,"loot":0,"tier":1,"behavior":"shell","habitats":["woods","road"],"weight":9,"routes":["B"],"form":"crab","text":"수초 사이에 숨었던 거대한 집게가 나무다리의 밑부분을 두드린다. 물가의 돌마다 껍질이 널려 있고, 놈은 자신의 굴 입구로 접근하는 발자국을 경계한다.","gate":"","category":"야생동물","dropId":"IT-M05"},{"event":"M231","id":"marsh_leech","name":"늪지 흡혈거머리","hp":2,"damage":1,"loot":0,"tier":1,"behavior":"leech","habitats":["woods"],"weight":7,"routes":["B"],"form":"ooze","text":"얕은 진흙을 건너자 발목에서 끈적한 감촉이 올라온다. 검은 몸통이 물살을 거슬러 붙어오고, 일행의 등불 아래 길게 늘어진 입이 드러난다.","gate":"","category":"마물","dropId":"IT-M06"},{"event":"M232","id":"road_thief","name":"떠돌이 소매치기","hp":2,"damage":1,"loot":3,"tier":1,"behavior":"ambush","habitats":["road"],"weight":8,"routes":["A","B"],"form":"human","text":"짐을 고쳐 매는 동안 뒤쪽에서 신발 밑창이 돌에 긁히는 소리가 난다. 낯선 행인이 당신의 주머니에 손을 넣으려다 시선을 마주치고 멈춘다. 도망갈 길부터 훑는 모습이 노련하다.","gate":"","category":"인간형","dropId":null},{"event":"M233","id":"red_fox","name":"새끼를 지키는 붉은여우","hp":2,"damage":1,"loot":0,"tier":1,"behavior":"quick","habitats":["woods"],"weight":6,"routes":["A","B","C"],"form":"beast","text":"버려진 땅굴 앞에 붉은 털이 번뜩인다. 여우는 사냥보다 먼저 새끼들이 숨어 있는 구멍과 당신 사이를 가로막는다. 거리를 지켜 준다면 먼저 달려들 이유가 없어 보인다.","gate":"","category":"야생동물","dropId":"IT-M02"},{"event":"M234","id":"carrion_crows","name":"까마귀 떼","hp":2,"damage":1,"loot":0,"tier":1,"behavior":"swarm","habitats":["road","woods"],"weight":8,"routes":["A","C"],"form":"bird","text":"낡은 수레 위에서 까마귀들이 서로 먹이를 뺏으며 날갯짓한다. 길을 비키려 하자 몇 마리가 낮게 선회하며 모자의 끈을 쪼아댄다.","gate":"","category":"야생동물","dropId":"IT-M14"},{"event":"M235","id":"ice_hares","name":"북방의 흰 산토끼 무리","hp":2,"damage":1,"loot":0,"tier":1,"behavior":"quick","habitats":["woods"],"weight":7,"routes":["C"],"form":"beast","text":"눈 위에 이어진 작은 발자국은 바위 뒤에서 한꺼번에 끊긴다. 흰 산토끼들이 당신을 보자 놀라 몸을 튕기며 달아나고, 그중 한 마리가 다친 다리 때문에 뒤처진다.","gate":"","category":"야생동물","dropId":"IT-M02"},{"event":"M236","id":"moss_slime","name":"이끼빛 점액체","hp":3,"damage":1,"loot":0,"tier":1,"behavior":"ooze","habitats":["woods"],"weight":7,"routes":["A","B","C"],"form":"ooze","text":"넘어진 통나무에서 젖은 이끼가 떨어져 내린다. 아니, 그것은 느리게 움직이는 반투명한 덩어리였다. 손이 닿은 나무껍질은 색이 빠지며 바스러진다.","gate":"","category":"마물","dropId":"IT-M10"},{"event":"M237","id":"road_scamp","name":"장난꾸러기 길요정","hp":2,"damage":1,"loot":0,"tier":1,"behavior":"trick","habitats":["road","woods"],"weight":6,"routes":["A","B","C"],"form":"spirit","text":"언덕 아래 놓인 표지판이 당신이 돌아볼 때마다 다른 방향을 가리킨다. 작은 웃음소리 끝에 호두만 한 모자가 나뭇가지 위로 솟는다. 길을 잃게 만든 게 장난인지 악의인지 아직 알 수 없다.","gate":"","category":"정령","dropId":"IT-M09"},{"event":"M238","id":"goblin_trapper","name":"고블린 덫사냥꾼","hp":3,"damage":2,"loot":4,"tier":2,"behavior":"tangle","habitats":["woods","road"],"weight":8,"routes":["A","C"],"form":"goblin","text":"수풀 아래 얇은 끈이 발등을 스친다. 끈 끝에는 녹슨 방울과 날카로운 나뭇조각이 묶여 있다. 덫을 설치한 고블린이 먼 나무 뒤에서 당신의 다음 발을 기다린다.","gate":"","category":"인간형","dropId":null},{"event":"M239","id":"orc_slinger","name":"오크 투석수","hp":4,"damage":2,"loot":5,"tier":2,"behavior":"ranged","habitats":["road"],"weight":6,"routes":["A","C"],"form":"orc","text":"비탈 위에서 돌멩이 하나가 마차 옆에 떨어진다. 두 번째 돌은 경고가 아니라 조준이다. 어깨에 가죽 주머니를 맨 오크가 바위 뒤에서 느긋하게 새 돌을 고른다.","gate":"","category":"인간형","dropId":null},{"event":"M240","id":"hill_hyena","name":"메마른 길의 하이에나","hp":3,"damage":2,"loot":0,"tier":2,"behavior":"pack","habitats":["woods","road"],"weight":6,"routes":["A"],"form":"beast","text":"바싹 마른 풀 사이에서 짧은 웃음 같은 울음소리가 이어진다. 굶주린 하이에나들이 짐수레의 냄새를 따라왔고, 뒤편의 낮은 둔덕에도 그림자가 움직인다.","gate":"","category":"야생동물","dropId":"IT-M01"},{"event":"M241","id":"ash_wasp","name":"잿빛 말벌 무리","hp":3,"damage":1,"loot":0,"tier":2,"behavior":"swarm","habitats":["woods"],"weight":5,"routes":["C"],"form":"insect","text":"타버린 나무둥치 속에서 낮은 진동이 들린다. 벌집을 건드리자 잿빛 말벌들이 검은 연기처럼 흩어졌다가 한 점으로 모인다. 길을 돌아가면 벌집을 그대로 남겨둘 수 있다.","gate":"","category":"야생동물","dropId":"IT-M04"},{"event":"M242","id":"mire_stalker","name":"늪지 잠복자","hp":4,"damage":2,"loot":0,"tier":2,"behavior":"ambush","habitats":["woods"],"weight":5,"routes":["B"],"form":"serpent","text":"수로의 수면이 매끈하게 갈라진다. 기다란 그림자가 갈대 사이를 건너며 한 번도 물 밖으로 완전히 나오지 않는다. 발자국을 유심히 살피면 놈의 사냥 방향을 읽을 수도 있다.","gate":"","category":"마물","dropId":"IT-M06"},{"event":"M243","id":"river_bandits","name":"수로의 무장 약탈자","hp":4,"damage":2,"loot":6,"tier":2,"behavior":"disarm","habitats":["road"],"weight":7,"routes":["B"],"form":"human","text":"짐배를 묶는 끈이 뚝 끊기고 세 사람이 다리 아래에서 올라온다. 앞장선 약탈자는 칼보다 긴 갈고리를 먼저 내민다. 그들에게 필요한 것은 당신의 목숨이 아니라 배에 실린 화물이다.","gate":"","category":"인간형","dropId":null},{"event":"M244","id":"bone_archer","name":"무덤의 해골 궁수","hp":3,"damage":2,"loot":0,"tier":2,"behavior":"ranged","habitats":["woods"],"weight":5,"routes":["C"],"form":"skeleton","text":"옛 매장지의 바람이 멎자 부러진 화살대가 땅에서 일어선다. 마른 뼈 손가락이 썩은 활시위를 당긴다. 그 뒤편의 낡은 묘표에는 아직 읽을 수 있는 이름이 남아 있다.","gate":"","category":"언데드","dropId":"IT-M07"},{"event":"M245","id":"cinder_wisp","name":"잔불 정령","hp":3,"damage":2,"loot":0,"tier":2,"behavior":"burn","habitats":["woods"],"weight":6,"routes":["A","C"],"form":"flame","text":"다 꺼진 줄 알았던 모닥불에서 주먹만 한 불씨가 떠오른다. 불꽃은 불쑥 가까워졌다가 멀어지며 젖은 나뭇잎에 붉은 자국을 남긴다. 불을 먹이로 삼는지 경계하는지 알 수 없다.","gate":"","category":"정령","dropId":"IT-M08"},{"event":"M246","id":"frost_sprite","name":"서리 이끼 정령","hp":3,"damage":1,"loot":0,"tier":2,"behavior":"frost","habitats":["woods"],"weight":5,"routes":["C"],"form":"spirit","text":"서리가 앉을 계절이 아닌데도 돌담 틈으로 하얀 결정이 번진다. 작은 정령이 손바닥을 펼치자 신발끈과 칼집 위로 얼음꽃이 핀다.","gate":"","category":"정령","dropId":"IT-M09"},{"event":"M247","id":"iron_beetle","name":"철갑 등껍질벌레","hp":4,"damage":1,"loot":0,"tier":2,"behavior":"shell","habitats":["woods","road"],"weight":6,"routes":["A","B"],"form":"insect","text":"바위처럼 보이던 검은 덩어리가 다리를 펼친다. 등껍질에 쇳소리가 날 만큼 단단한 광택이 있고, 놈은 길 옆의 광석 조각을 입에 물고 있다.","gate":"","category":"야생동물","dropId":"IT-M05"},{"event":"M248","id":"tunnel_mole","name":"동굴 파먹는 거대두더지","hp":4,"damage":2,"loot":0,"tier":2,"behavior":"burrow","habitats":["woods"],"weight":5,"routes":["B","C"],"form":"beast","text":"발 아래 흙이 두 차례 크게 울렁거린다. 뒤이어 앞쪽 길이 무너지고, 흙먼지 속에서 거대한 발톱이 드러난다. 땅의 떨림을 느끼면 공격이 올라올 방향을 알아챌 수도 있다.","gate":"","category":"야생동물","dropId":"IT-M01"},{"event":"M249","id":"bog_ooze","name":"오염된 수로 점액괴물","hp":4,"damage":1,"loot":0,"tier":2,"behavior":"ooze","habitats":["woods","road"],"weight":6,"routes":["B"],"form":"ooze","text":"썩은 물내가 나는 도랑에서 초록빛 막이 천천히 일어난다. 버려진 연금약제 용기가 그 아래 잠겨 있다. 손을 뻗었다가 장갑이 녹는 모습에 서둘러 뒤로 물러난다.","gate":"","category":"마물","dropId":"IT-M10"},{"event":"M250","id":"forest_briar","name":"움직이는 가시덤불","hp":4,"damage":1,"loot":0,"tier":2,"behavior":"tangle","habitats":["woods"],"weight":7,"routes":["A","B","C"],"form":"plant","text":"좁은 오솔길에서 덩굴 하나가 신발 끝을 붙잡는다. 가시덤불 전체가 햇빛 쪽으로 몸을 틀면서 갈 길을 가로막는다. 뿌리 근처에는 철제 덫에 잘린 가지가 쌓여 있다.","gate":"","category":"마법 생물","dropId":"IT-M11"},{"event":"M251","id":"ruin_sentinel","name":"폐허의 청동 감시병","hp":4,"damage":2,"loot":0,"tier":2,"behavior":"ward","habitats":["woods"],"weight":4,"routes":["A","B","C"],"form":"construct","text":"버려진 초소의 청동상이 당신의 그림자를 따라 고개를 돌린다. 몸통 안에서 세 번의 톱니 소리가 들리고, 녹청이 낀 방패가 천천히 들어 올려진다.","gate":"","category":"마법 생물","dropId":"IT-M12"},{"event":"M252","id":"road_drifter","name":"지친 전쟁 탈영병","hp":3,"damage":2,"loot":4,"tier":2,"behavior":"trained","habitats":["road"],"weight":5,"routes":["C"],"form":"human","text":"한 병사가 숲길에서 군용 망토를 벗어 거꾸로 입는다. 칼을 잡은 손은 떨리지만, 뒤따라오는 발소리에 대한 반응은 빠르다. 그가 원하는 것은 수색대를 피하는 일일지도 모른다.","gate":"","category":"인간형","dropId":null},{"event":"M253","id":"basilisk_hatchling","name":"어린 바실리스크","hp":5,"damage":2,"loot":0,"tier":3,"behavior":"frost","habitats":["woods"],"weight":2,"routes":["B"],"form":"serpent","text":"햇볕을 받던 돌들이 한쪽 면만 잿빛으로 굳어 있다. 돌틈에서 비늘 달린 머리가 솟고, 짧은 눈맞춤만으로 손가락 끝이 얼어붙듯 무거워진다. 성체가 아니라는 사실에 안심해서는 안 된다.","gate":"","category":"마물","dropId":"IT-M13"},{"event":"M254","id":"grave_knight","name":"묘지의 철가면 기사","hp":6,"damage":2,"loot":0,"tier":3,"behavior":"armored","habitats":["road","woods"],"weight":2,"routes":["C"],"form":"armored","text":"무너진 기념비 앞에 녹슨 갑옷이 서 있다. 헬멧 안에는 호흡 소리가 없지만, 오래된 군기를 향해 고개를 숙이는 동작만은 인간과 다르지 않다.","gate":"","category":"언데드","dropId":"IT-M07"},{"event":"M255","id":"goblin_hexer","name":"고블린 부적 주술사","hp":5,"damage":2,"loot":5,"tier":3,"behavior":"curse","habitats":["woods"],"weight":2,"routes":["A","C"],"form":"goblin","text":"돌멩이와 깃털을 묶은 부적들이 나무 위에서 함께 흔들린다. 녹색 손을 가진 주술사가 짧은 노래를 반복할 때마다 발밑의 그림자가 엉뚱한 방향으로 늘어난다.","gate":"","category":"인간형","dropId":null},{"event":"M256","id":"corrupted_treant","name":"병든 숲의 나무수호자","hp":6,"damage":2,"loot":0,"tier":3,"behavior":"regen","habitats":["woods"],"weight":2,"routes":["A","B","C"],"form":"plant","text":"오래된 나무의 껍질 아래에서 깊은 숨소리가 들린다. 썩은 수액이 흐르는 몸통이 길을 향해 기울자 뿌리들이 흙을 들어 올린다. 놈의 뒤편에는 아직 살아 있는 새순이 남아 있다.","gate":"","category":"마법 생물","dropId":"IT-M11"},{"event":"M257","id":"shadow_hound","name":"그림자를 먹는 사냥개","hp":5,"damage":2,"loot":0,"tier":3,"behavior":"ethereal","habitats":["woods","road"],"weight":2,"routes":["C"],"form":"spirit","text":"달빛이 닿은 땅에 사냥개의 그림자가 두 개로 겹친다. 실제 몸은 나무 사이에서 늦게 모습을 드러내고, 눈동자에는 주변의 불빛이 전혀 비치지 않는다.","gate":"","category":"정령","dropId":"IT-M09"},{"event":"M258","id":"plague_mender","name":"역병 수선술사","hp":5,"damage":2,"loot":7,"tier":3,"behavior":"leech","habitats":["road"],"weight":2,"routes":["A","B"],"form":"human","text":"천 조각으로 뒤덮인 약제사의 마차에서 신음이 흘러나온다. 마스크를 쓴 사람이 아픈 환자에게 손을 뻗었다가, 당신의 발소리를 듣고 녹슨 바늘부터 꺼낸다.","gate":"","category":"인간형","dropId":null},{"event":"M259","id":"storm_colossus","name":"산등성이 폭풍 거인","hp":18,"damage":4,"loot":0,"tier":4,"behavior":"ward","habitats":["woods"],"weight":0,"routes":["C"],"form":"construct","text":"먼 산의 번개가 유난히 오래 한곳에 머무른다. 구름 아래 바위산이 일어나더니, 균열 속에서 푸른 빛이 흐른다. 이런 존재는 평범한 사냥길에 마주칠 상대가 아니다.","gate":"scripted","category":"마법 생물","dropId":"IT-M12"},{"event":"M260","id":"abyss_herald","name":"심연의 문을 지키는 전령","hp":18,"damage":5,"loot":0,"tier":4,"behavior":"terror","habitats":["woods"],"weight":0,"routes":["A","B","C"],"form":"demon","text":"버려진 성소의 돌문 안에서 서로 다른 목소리가 하나로 겹친다. 뿔이 달린 존재는 문턱 너머로 손을 뻗지 않고, 대신 당신의 이름을 틀림없이 부른다. 봉인이 풀린 특별한 상황에서만 나타나는 전승급 위협이다.","gate":"scripted","category":"악마","dropId":"IT-M08"}];
const COR19_DROP_MAP={"wolf": "IT-M01", "dog": "IT-M01", "boar": "IT-M01", "rat": "IT-M02", "spiderling": "IT-M03", "bear": "IT-M02", "giant_spider": "IT-M03", "skeleton": "IT-M07", "ghoul": "IT-M07", "wraith": "IT-M09", "stone_golem": "IT-M12", "troll": "IT-M06", "ogre": "IT-M01"};
COR18_CREATURES.push(...COR19_EXPANSION);

/* COR 0.0.32: diverse local living encounters, NOT all representatives of their species. */
const COR30_EXPANSION=[{"event":"M261","id":"cor30_261","name":"산등성이 산양","hp":3,"damage":1,"loot":0,"tier":1,"behavior":"quick","form":"beast","habitats":["woods"],"routes":["A","C"],"weight":7,"dropId":"IT-M02","dropChance":75,"text":"가파른 벼랑 가장자리에 산양이 버티고 선다. 새끼가 바위 뒤에 숨어 있어 가까이 가면 뿔을 낮추지만, 길을 돌아갈 여유도 있다.","gate":"","category":"야생동물"},{"event":"M262","id":"cor30_262","name":"길 잃은 짐노새","hp":3,"damage":1,"loot":0,"tier":1,"behavior":"trained","form":"beast","habitats":["road"],"routes":["A","B","C"],"weight":6,"dropId":"IT-M01","dropChance":45,"text":"고삐가 끊어진 노새가 길 한복판에서 짐을 끌고 있다. 누군가를 기다리는 듯 두리번거리며, 성급한 손길에는 거칠게 반응한다.","gate":"","category":"야생동물"},{"event":"M263","id":"cor30_263","name":"나무줄기 큰달팽이","hp":3,"damage":1,"loot":0,"tier":1,"behavior":"shell","form":"ooze","habitats":["woods"],"routes":["B"],"weight":7,"dropId":"IT-M10","dropChance":80,"text":"움푹한 나무뿌리 사이에 솟은 회색 돌이 천천히 움직인다. 사람 손바닥보다 커다란 달팽이가 이끼를 뜯으며 둥글게 몸을 말았다.","gate":"","category":"마물"},{"event":"M264","id":"cor30_264","name":"마차길 도둑까치","hp":3,"damage":1,"loot":0,"tier":1,"behavior":"trick","form":"bird","habitats":["road"],"routes":["A","B"],"weight":8,"dropId":"IT-M14","dropChance":65,"text":"마차 멈춘 틈을 타 검은 날개가 은빛 단추를 물고 날아간다. 까치는 높지 않은 나뭇가지에서 물건을 흔들며 뒤를 돌아본다.","gate":"","category":"야생동물"},{"event":"M265","id":"cor30_265","name":"눈더미 들쥐떼","hp":3,"damage":1,"loot":0,"tier":1,"behavior":"swarm","form":"beast","habitats":["woods"],"routes":["C"],"weight":7,"dropId":"IT-M02","dropChance":65,"text":"눈 아래 작은 구멍이 연달아 뚫려 있다. 발등에서 무수한 쥐가 튀어나오지만, 가장 먼저 노리는 것은 싸움보다 식량 주머니다.","gate":"","category":"야생동물"},{"event":"M266","id":"cor30_266","name":"벌통 수호 벌무리","hp":3,"damage":1,"loot":0,"tier":1,"behavior":"swarm","form":"insect","habitats":["woods"],"routes":["A","B"],"weight":8,"dropId":"IT-M04","dropChance":75,"text":"산꿀 향기가 퍼진 줄 알았는데 나무 안쪽에 벌집이 열려 있었다. 꿀벌들이 원을 그리며 날아올라 낯선 발걸음을 경고한다.","gate":"","category":"야생동물"},{"event":"M267","id":"cor30_267","name":"개울의 은빛 피라냐","hp":3,"damage":1,"loot":0,"tier":1,"behavior":"swarm","form":"serpent","habitats":["woods"],"routes":["B"],"weight":7,"dropId":"IT-M13","dropChance":75,"text":"얕은 개울에 은색 그림자가 번쩍인다. 흘러내린 생고기 냄새를 따라 작은 물고기들이 한꺼번에 몰려든다.","gate":"","category":"야생동물"},{"event":"M268","id":"cor30_268","name":"버려진 짐창고 들개","hp":3,"damage":1,"loot":0,"tier":1,"behavior":"pack","form":"beast","habitats":["road"],"routes":["B"],"weight":7,"dropId":"IT-M01","dropChance":80,"text":"잠긴 창고 문 옆에 굶주린 들개 몇 마리가 모여 있다. 한 마리가 으르렁대지만 다른 녀석들은 물러날 길을 찾고 있다.","gate":"","category":"야생동물"},{"event":"M269","id":"cor30_269","name":"숲 가장자리 흰사슴","hp":3,"damage":1,"loot":0,"tier":1,"behavior":"quick","form":"beast","habitats":["woods"],"routes":["A","C"],"weight":5,"dropId":"IT-M02","dropChance":55,"text":"풀숲 너머에서 흰사슴 한 마리가 나뭇잎을 뜯는다. 다친 발목을 딛지 못하던 녀석이 놀라 뿔을 세운다.","gate":"","category":"야생동물"},{"event":"M270","id":"cor30_270","name":"수로 둔치 버들게","hp":3,"damage":1,"loot":0,"tier":1,"behavior":"shell","form":"crab","habitats":["road"],"routes":["B"],"weight":6,"dropId":"IT-M18","dropChance":75,"text":"수로 선착장 바닥에서 작은 집게가 톡톡 울린다. 물 밖으로 나온 게 무리가 짐꾼들이 흘린 곡식을 두고 다투고 있다. 놈의 집게 아래에는 물살에 닳은 연마석이 끼어 있다.","gate":"","category":"야생동물"},{"event":"M271","id":"cor30_271","name":"바람등불 작은 정령","hp":3,"damage":1,"loot":0,"tier":1,"behavior":"trick","form":"spirit","habitats":["road"],"routes":["A","C"],"weight":6,"dropId":"IT-M09","dropChance":60,"text":"해 질 무렵 길가의 등불 하나가 스스로 켜졌다. 작은 빛덩이가 나그네의 걸음을 따라가며 이따금 엉뚱한 방향으로 떠오른다.","gate":"","category":"정령"},{"event":"M272","id":"cor30_272","name":"묘지 담장 검은 고양이","hp":3,"damage":1,"loot":0,"tier":1,"behavior":"quick","form":"beast","habitats":["road"],"routes":["C"],"weight":5,"dropId":"IT-M02","dropChance":45,"text":"돌담 위에서 눈 두 개가 번뜩인다. 무너진 묘비를 건드리자 검은 고양이가 새끼들을 등 뒤에 숨기고 등을 구부린다.","gate":"","category":"야생동물"},{"event":"M273","id":"cor30_273","name":"무역로 가짜 통행세 징수인","hp":4,"damage":2,"loot":0,"tier":2,"behavior":"trained","form":"human","habitats":["road"],"routes":["A","B"],"weight":6,"dropId":"IT-M15","dropChance":65,"text":"관청 휘장이 없는 행인이 새로 생긴 통행세라며 손을 내민다. 문서에 찍힌 인장은 조금 비뚤어져 있고 경비대 초소는 멀다.","gate":"","category":"인간형"},{"event":"M274","id":"cor30_274","name":"고블린 산길 경비꾼","hp":4,"damage":2,"loot":0,"tier":2,"behavior":"ranged","form":"goblin","habitats":["road","woods"],"routes":["A","C"],"weight":6,"dropId":"IT-M16","dropChance":65,"text":"산길 입구에 세운 말뚝마다 작은 깃발이 매달렸다. 고블린 경비꾼은 돌팔매를 꺼내 들지만 넘어오지 말라는 경고부터 보낸다.","gate":"","category":"지성 종족"},{"event":"M275","id":"cor30_275","name":"오크 대상 호위 탈주자","hp":4,"damage":2,"loot":0,"tier":2,"behavior":"brutal","form":"orc","habitats":["road"],"routes":["A","B"],"weight":5,"dropId":"IT-M15","dropChance":60,"text":"호위 계약을 어긴 오크가 손상된 마차 옆에서 물건을 빼돌린다. 길이 막히자 도끼를 들어 협박하지만 상단 동료들은 그를 찾고 있다.","gate":"","category":"지성 종족"},{"event":"M276","id":"cor30_276","name":"진흙투성이 멧돼지 어미","hp":4,"damage":2,"loot":0,"tier":2,"behavior":"charge","form":"beast","habitats":["woods"],"routes":["B","C"],"weight":6,"dropId":"IT-M01","dropChance":80,"text":"새끼를 숨긴 둔덕 앞에 멧돼지가 흙탕물을 튀기며 선다. 길을 우회하면 지나갈 수 있겠지만 녀석은 어느 쪽으로 움직여도 경계한다.","gate":"","category":"야생동물"},{"event":"M277","id":"cor30_277","name":"수로 떠돌이 갈고리꾼","hp":4,"damage":2,"loot":0,"tier":2,"behavior":"disarm","form":"human","habitats":["road"],"routes":["B"],"weight":7,"dropId":"IT-M15","dropChance":65,"text":"운하 하역꾼처럼 꾸민 사람이 갈고리로 화물 밧줄을 끊는다. 들킨 그는 값을 나누자고 흥정하지만 손은 여전히 무기를 쥐고 있다.","gate":"","category":"인간형"},{"event":"M278","id":"cor30_278","name":"굴속 갑옷도마뱀","hp":4,"damage":2,"loot":0,"tier":2,"behavior":"armored","form":"serpent","habitats":["woods"],"routes":["B","C"],"weight":5,"dropId":"IT-M13","dropChance":80,"text":"돌벽 사이에 박힌 녹색 비늘들이 움직였다. 도마뱀은 바닥에 배를 붙인 채 비늘을 세우며 좁은 굴 입구를 막는다.","gate":"","category":"야생동물"},{"event":"M279","id":"cor30_279","name":"고목의 독버섯 포자체","hp":4,"damage":2,"loot":0,"tier":2,"behavior":"venom","form":"plant","habitats":["woods"],"routes":["A","B"],"weight":7,"dropId":"IT-M17","dropChance":75,"text":"쓰러진 나무 아래에서 버섯 갓이 한꺼번에 펴진다. 밟으면 독성 가루가 퍼지지만 바람의 반대편으로 우회할 길도 남아 있다.","gate":"","category":"마법 생물"},{"event":"M280","id":"cor30_280","name":"낡은 수문 톱니수호자","hp":4,"damage":2,"loot":0,"tier":2,"behavior":"ward","form":"construct","habitats":["road","woods"],"routes":["B"],"weight":4,"dropId":"IT-M12","dropChance":75,"text":"옛 수문의 멈춘 톱니가 부르르 흔들린다. 마지막 명령만 기억하는 작은 수호 장치가 길을 건너는 발걸음을 가로막는다.","gate":"","category":"마법 장치"},{"event":"M281","id":"cor30_281","name":"길바닥 그림자도둑","hp":4,"damage":2,"loot":0,"tier":2,"behavior":"ambush","form":"human","habitats":["road"],"routes":["A","C"],"weight":5,"dropId":"IT-M15","dropChance":65,"text":"해진 망토의 그림자가 두 개 겹친다. 그림자처럼 발소리를 죽이는 도둑이 배낭의 끈을 자르려다 눈이 마주친다.","gate":"","category":"인간형"},{"event":"M282","id":"cor30_282","name":"매복 나무살쾡이","hp":4,"damage":2,"loot":0,"tier":2,"behavior":"quick","form":"beast","habitats":["woods"],"routes":["A","C"],"weight":6,"dropId":"IT-M02","dropChance":70,"text":"나무 위에서 낙엽 한 장이 떨어진다. 날랜 살쾡이가 가지 사이를 미끄러지듯 옮기며 자신의 사냥감을 숨기려 한다.","gate":"","category":"야생동물"},{"event":"M283","id":"cor30_283","name":"빙설바위 산늑대","hp":4,"damage":2,"loot":0,"tier":2,"behavior":"pack","form":"beast","habitats":["woods"],"routes":["C"],"weight":7,"dropId":"IT-M02","dropChance":70,"text":"눈바람이 멎은 틈에 네 개의 발자국이 드러난다. 산늑대들은 굶주렸으나 선두의 늙은 늑대가 무리를 섣불리 움직이지 못하게 막는다.","gate":"","category":"야생동물"},{"event":"M284","id":"cor30_284","name":"묵은 장부를 지키는 해골","hp":4,"damage":2,"loot":0,"tier":2,"behavior":"undead","form":"skeleton","habitats":["road","woods"],"routes":["A","B"],"weight":4,"dropId":"IT-M07","dropChance":80,"text":"부서진 관 옆에 젖은 장부가 남아 있다. 누군가 책장을 넘기자 해골의 손이 그것을 꼭 잡으며 일어선다.","gate":"","category":"언데드"},{"event":"M285","id":"cor30_285","name":"쐐기등 화산도롱뇽","hp":4,"damage":2,"loot":0,"tier":2,"behavior":"burn","form":"serpent","habitats":["woods"],"routes":["A","C"],"weight":5,"dropId":"IT-M08","dropChance":75,"text":"돌 틈에서 붉은 점이 느리게 번진다. 몸집이 큰 도롱뇽의 등에서 미지근한 연기가 새어 나오고 젖은 이끼가 마른다.","gate":"","category":"야생동물"},{"event":"M286","id":"cor30_286","name":"마력에 홀린 인형수호자","hp":4,"damage":2,"loot":0,"tier":2,"behavior":"trick","form":"construct","habitats":["road"],"routes":["A","B","C"],"weight":4,"dropId":"IT-M12","dropChance":75,"text":"버려진 인형의 고개가 천천히 돌아온다. 길바닥에 실이 끊긴 흔적이 남아 있고 녀석은 아이의 웃음을 흉내 낸다.","gate":"","category":"마법 장치"},{"event":"M287","id":"cor30_287","name":"절벽 가시박쥐떼","hp":4,"damage":2,"loot":0,"tier":2,"behavior":"swarm","form":"bird","habitats":["woods"],"routes":["C"],"weight":6,"dropId":"IT-M04","dropChance":70,"text":"절벽의 동굴 천장에서 여러 날개가 펼쳐진다. 가시처럼 굳은 털이 등불에 반사되며 곧 소음에 반응해 내려앉는다.","gate":"","category":"야생동물"},{"event":"M288","id":"cor30_288","name":"붉은 장식 오크 추격병","hp":4,"damage":2,"loot":0,"tier":2,"behavior":"trained","form":"orc","habitats":["road"],"routes":["A","C"],"weight":4,"dropId":"IT-M16","dropChance":70,"text":"오크 추격병이 피 묻은 붉은 천을 따라 달려온다. 그는 당신을 범인으로 착각한 듯하나 칼을 뽑기 전에 이름부터 확인하려 한다.","gate":"","category":"지성 종족"},{"event":"M289","id":"cor30_289","name":"수로 가면의 무장 밀수꾼","hp":4,"damage":2,"loot":0,"tier":2,"behavior":"ranged","form":"human","habitats":["road"],"routes":["B"],"weight":6,"dropId":"IT-M15","dropChance":65,"text":"밀수 배에서 가면을 쓴 사내가 석궁을 겨눈다. 배 밑에는 평범한 식료품과 정체 모를 상자가 함께 실려 있다.","gate":"","category":"인간형"},{"event":"M290","id":"cor30_290","name":"잠든 이끼 거인새","hp":4,"damage":2,"loot":0,"tier":2,"behavior":"charge","form":"bird","habitats":["woods"],"routes":["A","B"],"weight":4,"dropId":"IT-M04","dropChance":75,"text":"나무 기둥이라 믿었던 것은 큰 새의 다리였다. 잠을 깨운 발소리에 녀석이 깃을 펼치며 작은 둥지 위를 가린다.","gate":"","category":"야생동물"},{"event":"M291","id":"cor30_291","name":"별빛을 흡수한 점액체","hp":4,"damage":2,"loot":0,"tier":2,"behavior":"ooze","form":"ooze","habitats":["woods"],"routes":["A","C"],"weight":5,"dropId":"IT-M10","dropChance":75,"text":"작은 물웅덩이 속에 별들이 비치지 않는다. 빛을 삼킨 점액체가 나무 밑으로 흐르며 반짝이는 물건을 향해 움직인다.","gate":"","category":"마물"},{"event":"M292","id":"cor30_292","name":"다리 아래 철사슬 인형","hp":4,"damage":2,"loot":0,"tier":2,"behavior":"tangle","form":"construct","habitats":["road"],"routes":["B"],"weight":5,"dropId":"IT-M12","dropChance":80,"text":"낡은 다리 아래로 녹슨 사슬이 뱀처럼 움직인다. 허리 높이의 철제 인형이 사슬을 감아 올리며 건너는 사람을 막는다.","gate":"","category":"마법 장치"},{"event":"M293","id":"cor30_293","name":"산성안개 동굴벌레","hp":6,"damage":2,"loot":0,"tier":3,"behavior":"venom","form":"insect","habitats":["woods"],"routes":["B","C"],"weight":3,"dropId":"IT-M17","dropChance":85,"text":"동굴 입구에서 흰 안개가 새어 나온다. 거대한 벌레가 부식된 껍질을 끌고 움직이며 주변의 돌을 천천히 녹인다.","gate":"","category":"야생동물"},{"event":"M294","id":"cor30_294","name":"경계탑의 판금 갑옷 유령","hp":6,"damage":2,"loot":0,"tier":3,"behavior":"ethereal","form":"spirit","habitats":["road","woods"],"routes":["C"],"weight":2,"dropId":"IT-M07","dropChance":75,"text":"버려진 경계탑 난간에 금속 발자국이 남는다. 속이 빈 판금 갑옷 안에서 희미한 목소리가 마지막 순찰 명령을 되풀이한다.","gate":"","category":"정령"},{"event":"M295","id":"cor30_295","name":"폐광 거친 오우거","hp":6,"damage":2,"loot":0,"tier":3,"behavior":"brutal","form":"orc","habitats":["woods"],"routes":["A"],"weight":3,"dropId":"IT-M01","dropChance":75,"text":"갱도 앞에는 바위 두 개가 쌓여 있다. 큰 체구의 오우거는 광차를 잡아끌다 낯선 그림자를 보고 거칠게 포효한다.","gate":"","category":"지성 종족"},{"event":"M296","id":"cor30_296","name":"시든 연못의 늪정령","hp":6,"damage":2,"loot":0,"tier":3,"behavior":"frost","form":"spirit","habitats":["woods"],"routes":["B"],"weight":3,"dropId":"IT-M09","dropChance":80,"text":"연못 위의 갈대가 한겨울처럼 희게 바랬다. 물과 안개를 두른 정령이 잊힌 약속을 되풀이하며 물가에 발을 들이지 말라고 속삭인다.","gate":"","category":"정령"},{"event":"M297","id":"cor30_297","name":"밤길 피먹는 식시귀","hp":6,"damage":2,"loot":0,"tier":3,"behavior":"leech","form":"undead","habitats":["woods","road"],"routes":["C"],"weight":2,"dropId":"IT-M07","dropChance":80,"text":"해진 망토가 달빛 아래 흔들린다. 시체를 찾아다니던 식시귀가 인기척에 몸을 돌리며 마른 손을 뻗는다.","gate":"","category":"언데드"},{"event":"M298","id":"cor30_298","name":"폐허에 머문 무인 석전사","hp":6,"damage":2,"loot":0,"tier":3,"behavior":"armored","form":"construct","habitats":["woods"],"routes":["A","B"],"weight":3,"dropId":"IT-M12","dropChance":85,"text":"폐허의 문장석에 불빛이 닿자 돌전사가 한 걸음 내딛는다. 허물어진 계단 너머를 지키라는 명령이 아직 끝나지 않았다.","gate":"","category":"마법 장치"},{"event":"M299","id":"cor30_299","name":"방랑하는 거대 서리거미","hp":6,"damage":2,"loot":0,"tier":3,"behavior":"tangle","form":"insect","habitats":["woods"],"routes":["C"],"weight":3,"dropId":"IT-M03","dropChance":85,"text":"눈 위에 그어진 얇은 선들은 모두 거미줄이었다. 낙엽만큼 가벼운 거대한 거미가 서리 낀 다리를 세운다.","gate":"","category":"야생동물"},{"event":"M300","id":"cor30_300","name":"가시 숲의 굶주린 트롤","hp":6,"damage":2,"loot":0,"tier":3,"behavior":"regen","form":"orc","habitats":["woods"],"routes":["A","B"],"weight":2,"dropId":"IT-M11","dropChance":85,"text":"덤불 사이에 통나무 같은 손이 움직인다. 오랫동안 제대로 먹지 못한 트롤이 밭의 울타리를 부수면서도 마을 쪽을 경계한다.","gate":"","category":"지성 종족"}];
COR18_CREATURES.push(...COR30_EXPANSION);

const COR19_BY_ID=Object.fromEntries(COR19_EXPANSION.map(x=>[x.id,x]));

const COR18_BY_ID=Object.fromEntries(COR18_CREATURES.map(c=>[c.id,c]));
for(const c of COR18_CREATURES){
  COR11_ENEMIES[c.id]={name:c.name,hp:c.hp,damage:c.damage,loot:c.loot,tier:c.tier,behavior:c.behavior};
  COR11_MONSTER_IDS.push(c.event);
  const event={id:c.event,title:c.name,region:'위험 지역 · 야외 조우',type:'전투',enemyType:c.id,
    text:c.text+'\n\n싸우지 않고 물러날 수 있는지, 숨을 곳이 있는지 먼저 가늠해 볼 수 있다.',choices:[]};
  EVENTS.push(event);EVENT_MAP[event.id]=event;
}
const COR18_TIER=['','경미한 위협','위험한 적','치명적인 상대','전승급 존재'];
const COR18_TRAITS={charge:'돌진 · 실패 시 부상 위험',quick:'날렵함 · 정면 공격이 어려움',venom:'독 · 공격을 맞으면 추가 피해 가능',ranged:'원거리 · 도주 시 추격 가능',undead:'언데드 · 말로 설득하기 어려움',armored:'중갑 · 정면 공격 피해 일부 흡수',brutal:'강타 · 강한 공격',trained:'훈련된 전투원 · 전술적 대응',fear:'불길한 위압 · 정신적 압박',ethereal:'영체 · 단순한 검이 잘 통하지 않음',regen:'재생 · 전투가 길어지면 회복',arcane:'주문 · 마법 피해',terror:'공포 · 정신적 충격',pack:'무리 · 장기전 불리',swarm:'떼 · 여러 방향에서 협공',shell:'갑각 · 첫 정면 공격 흡수',leech:'흡혈 · 공격 실패 시 회복',ambush:'매복 · 첫 반격 위험',ooze:'점액 · 단단한 물체에 약함',trick:'교란 · 정면 공격을 피함',tangle:'속박 · 달아나기 어려움',disarm:'무장 해제 · 다음 공격 불리',burn:'불씨 · 화상 위험',frost:'한기 · 다음 행동 둔화',burrow:'잠복 · 정면 공격을 빗나가게 함',ward:'보호막 · 첫 공격 막음',curse:'주술 · 다음 행동 불리'};
const COR18_DEFAULT_ENEMIES={wolf:{tier:1,behavior:'quick'},dog:{tier:1,behavior:'quick'},goblin:{tier:1,behavior:'quick'},bandit:{tier:2,behavior:'trained'}};
function cor18MaxRounds(b){return (b?.tier||1)>=4?6:(b?.tier||1)>=3?5:(b?.tier||1)>=2?4:3;}
function cor18Definition(b){return COR18_BY_ID[b?.enemyId]||COR18_DEFAULT_ENEMIES[b?.enemyId]||{tier:1,behavior:'trained'};}
/* COR v0.0.32 — threatened-species encounter policy.
   Tier 1: common; tier 2: dangerous, with a short local respite;
   tier 3: rare, with individual defeat permanence per living run; tier 4: authored only.
   Days alone never unlock elite enemies: travel exposure, growth, equipment and HP matter.
   This is a creature-encounter policy, not a claim that an entire species becomes extinct.
*/
function cor31Ledger(){
 const t=cor16Travel();
 if(!t.cor31||typeof t.cor31!=='object')t.cor31={seen:{},defeated:{},tier3Kills:0};
 t.cor31.seen??={}; t.cor31.defeated??={};
 t.cor31.tier3Kills=Object.keys(t.cor31.defeated).filter(e=>COR18_BY_ID[EVENT_MAP[e]?.enemyType]?.tier>=3).length;
 return t.cor31;
}
function cor31Readiness(){
 const gear=cor23GearModel();
 const trained=Math.max(0,Number(state.experience)||0);
 const skill=actualStat(gear.stat);
 const durability=(state.maxHp>0?state.hp/state.maxHp:0);
 return {trained,skill,weapon:gear.grade,armor:gear.armor,shield:gear.shield,durability};
}
function cor31TierCap(place){
 const d=state.days||1, risk=place.risk||0, power=cor31Readiness();
 if(risk<2||d<=4)return 1;
 const ready2=(power.trained>=3&&power.weapon>=1&&power.durability>=0.60)||(power.weapon>=2&&power.durability>=0.60);
 if(!ready2)return 1;
 // A higher monster is a rare opportunity, not a guaranteed difficulty increase.
 if(d<13||risk<3)return 2;
 const ready3=power.trained>=5 &&
   (power.weapon>=2||power.skill>=44)&&power.durability>=0.70 &&state.hp>=8;
 return ready3?3:2;
}
function cor31SpawnPool(place){
 if((place.risk||0)<1)return [];
 const route=state.route,pos=place.id,risk=place.risk,cap=cor31TierCap(place);
 const ledger=cor31Ledger(), d=state.days||1;
 const allowed=COR18_CREATURES.filter(c=>{
   if(!(c.weight>0) || c.tier>cap || c.tier>=4)return false;
   if(!c.habitats.includes(pos)||c.routes&&!c.routes.includes(route))return false;
   if(c.gate==='wanted'&&(state.reputation?.guard||0)>-3)return false;
   if(route==='C'&&c.id==='skeleton'&&d<9)return false;
   if(c.tier>=3){
     if(ledger.defeated[c.event]||ledger.tier3Kills>=2)return false;
     if(d-(ledger.seen[c.event]||-999)<6)return false;
   }
   if(c.tier===2 && d-(ledger.seen[c.event]||-999)<2)return false;
   return true;
 }).map(c=>({...c,weight:Math.max(1,Math.round(c.weight*(c.tier===3?0.10:c.tier===2?(d<11?0.45:0.65):1)*10))/10}));
 const originals=Object.entries(COR18_DEFAULT_ENEMIES).filter(([id])=>['wolf','dog','goblin','bandit'].includes(id)).map(([id,x])=>({id,weight:pos==='woods'?(id==='bandit'?4:9):(id==='bandit'?10:6),tier:x.tier})).filter(x=>x.tier<=cap);
 return [...allowed,...originals];
}
function cor18RandomEnemy(place){
 const choices=cor31SpawnPool(place),total=choices.reduce((n,c)=>n+c.weight,0);
 if(!total)return null;
 let r=draw(1000000)/1000000*total, selected=choices.at(-1);
 for(const c of choices){r-=c.weight;if(r<0){selected=c;break;}}
 const old={wolf:'M201',bandit:'M202',goblin:'M203',dog:'M204'};
 const eid=selected.event||old[selected.id];
 if(selected.tier>=2)cor31Ledger().seen[eid]=state.days||1;
 return eid;
}
function cor31MarkVictory(id){
 const data=COR18_BY_ID[id];
 if(!data||data.tier<3)return;
 const ledger=cor31Ledger();
 ledger.defeated[data.event]=state.days||1;
 ledger.tier3Kills=Object.keys(ledger.defeated).filter(e=>COR18_BY_ID[EVENT_MAP[e]?.enemyType]?.tier>=3).length;
}
function cor18CombatInit(id){const ev=EVENT_MAP[id],data=COR11_ENEMIES[ev?.enemyType];if(!data)return null;
 const ext=COR18_BY_ID[ev.enemyType],behavior=ext?.behavior||COR18_DEFAULT_ENEMIES[ev.enemyType]?.behavior||'trained';
 return {enemyHp:data.hp,maxEnemyHp:data.hp,round:0,enemyId:ev.enemyType,enemyName:data.name,damage:data.damage,loot:data.loot,
    behavior,tier:ext?.tier||COR18_DEFAULT_ENEMIES[ev.enemyType]?.tier||1,armor:['armored','shell','ward'].includes(behavior)?1:0,venomHit:false,slow:0,unsteady:0,ambushDone:false};
}
/* COR v0.0.21: tactical weaknesses/cues. All effects use existing d4+d6 success mechanics. */
const COR21_COUNTERS={
 charge:{feint:-1,flee:1},quick:{attack:1,talk:-1},venom:{sneak:-1,attack:1},
 ranged:{attack:1,sneak:1,feint:-1},armored:{attack:1,feint:-1},shell:{attack:1,feint:-1},ward:{attack:1,feint:-1},
 brutal:{attack:1,flee:-1},trained:{feint:1,talk:-1},ethereal:{attack:2,talk:-1},
 regen:{attack:1,feint:-1},frost:{flee:1,talk:-1},burn:{sneak:-1,attack:1},
 pack:{attack:1,talk:-1},swarm:{attack:1,flee:-1},tangle:{flee:1,feint:-1},
 ooze:{attack:1,feint:-1},burrow:{attack:1,feint:-1},ambush:{sneak:1,talk:-1},
 fear:{attack:1,talk:-1},terror:{attack:2,talk:-1},arcane:{attack:1,sneak:-1},
 curse:{attack:1,talk:-1},disarm:{attack:1,feint:-1},leech:{attack:1,flee:-1},
 trick:{feint:1,talk:-1},undead:{attack:1,talk:-1}
};
const COR21_WARNINGS={
 charge:'몸을 낮추고 정면으로 돌진할 기세다. 옆으로 흘려 빈틈을 노리는 편이 유리하다.',
 quick:'발놀림이 빠르다. 서둘러 공격하기보다 거리를 유지하고 진정시키는 편이 낫다.',
 venom:'독침을 세우고 길목을 지킨다. 조용히 우회하면 위험을 줄일 수 있다.',
 ranged:'먼 거리에서 다음 사격을 준비한다. 무작정 다가서기보다 사각을 노려라.',
 armored:'단단한 갑옷을 내세운다. 정면 충돌보다 자세를 흔들어라.',
 shell:'두꺼운 껍질에 몸을 숨긴다. 빈틈을 노리면 방어를 비켜갈 수 있다.',
 ward:'방어막이 무기를 가로막는다. 방어가 흔들릴 순간을 찾아라.',
 regen:'상처가 아물 기미가 보인다. 정면 교전보다는 빈틈과 잔불 속성이 낫다.',
 ethereal:'칼날이 그림자를 통과한다. 정신을 집중하거나 속성 무기를 활용해야 한다.',
 pack:'동료를 부르는 소리가 들린다. 무리와 맞서기보다 흩어지도록 유도하라.',
 swarm:'떼가 주변을 에워싼다. 한 마리와 싸우기보다 거리를 벌려라.',
 tangle:'줄기와 올가미가 발목을 노린다. 무턱대고 달리면 붙잡힐 수 있다.',
 frost:'차가운 기운이 손끝을 얼린다. 마음을 가다듬고 한기를 견뎌라.',
 burn:'불씨가 바닥으로 번진다. 틈새를 따라 우회하라.',
 burrow:'발밑이 조금씩 솟는다. 정면 공격을 기다리기보다 움직임을 읽어라.'
};
function cor21ActionDelta(b,id){return COR21_COUNTERS[b?.behavior]?.[id]||0;}
function cor21Advice(b){return COR21_WARNINGS[b?.behavior]||COR20_BEHAVIOR_HINT[b?.behavior]||'적의 움직임을 살피자.';}
function cor21ActionTuning(b,arr){return arr.map(a=>{
 const delta=cor21ActionDelta(b,a.id);
 return {...a,diff:Math.max(0,Math.min(8,a.diff+delta)),
 name:a.name+(delta<0?' · 유리':delta>0?' · 불리':''),counterDelta:delta};
 });}
function cor21SpiritWeapon(){const it=state?.inventory.find(x=>x.uid===state?.equipped?.weapon);return !!it&&cor20Affixes(it).some(x=>x.element==='fire');}
function cor18ActionOptions(b){const c=cor18Definition(b),animal=['wolf','dog','boar','bear','rat','giant_spider','spiderling','goblin_scout'].includes(b.enemyId);
 const social=['undead','ethereal','regen','arcane','terror','venom'].includes(b.behavior)?'강한 기세로 물리친다':animal?'공격하지 않고 진정시킨다':'물러서도록 설득한다';
 return cor21ActionTuning(b,[
  {id:'attack',name:'무기를 들어 맞선다',stat:'strength',diff:Math.min(6,2+Math.max(0,c.tier-1))},
  {id:'feint',name:'빈틈을 노려 반격한다',stat:'agility',diff:Math.min(6,2+Math.max(0,c.tier-1)+(['quick','trick','burrow'].includes(b.behavior)?1:0))},
  {id:'talk',name:social,stat:['undead','ethereal','arcane','terror','regen','venom','curse','ward','frost','trick'].includes(b.behavior)?'will':'speech',diff:Math.min(6,animal?3:2+c.tier)},
  {id:'sneak',name:'시선을 피해 지나간다',stat:'agility',diff:Math.min(7,2+Math.max(0,c.tier-1)+(['quick','ambush','trick','burrow'].includes(b.behavior)?1:0))},
  {id:'flee',name:'거리를 벌리고 도망친다',stat:'agility',diff:Math.min(7,2+Math.max(0,c.tier-1)+(['ranged','tangle'].includes(b.behavior)?(b.behavior==='tangle'?2:1):0))}
 ]);
}
function cor18CombatAction(id){return cor18ActionOptions(state.combat).find(o=>o.id===id)||null;}

/* COR v0.0.33 — unique life experiences, never infinite monster-farming growth. */
function cor33RecordLifeExperience(encounterId,kind){
 if(!state || state.status!=='active'|| !encounterId)return false;
 const tr=cor16Travel();
 const x=tr.cor33 ??= {visited:[],credit:0,awards:0};
 if(x.visited.includes(encounterId))return false;
 x.visited.push(encounterId);
 x.credit++;
 // A single life has limited ordinary learning; exceptional ability comes from authored quests.
 if(x.credit<3||x.awards>=8)return false;
 x.credit-=3;x.awards++;
 const focus=TECHNIQUES.find(v=>v.id===state.tech)?.stat||'knowledge';
 const stat=kind==='battle'?cor23GearModel().stat:(EVENT_MAP[encounterId]?.type==='탐험'?'agility':focus);
 const picked=STATS.includes(stat)?stat:'knowledge';
 const before=state.base[picked];
 if(before>=100)return false;
 state.base[picked]=Math.min(100,before+1);
 state.experience=(state.experience||0)+1;
 logText('[길 위의 경험] 서로 다른 경험을 통해 '+LABEL[picked]+' '+before+' → '+state.base[picked]+' (반복 조우에는 성장 중복 없음)');
 return true;
}

function cor16Wander(type){if(!requireFresh()||state.pending||state.event!=='V100')return;if(state.days>=COR39_PACING.roamingCloses){notify('지금은 이미 시작한 이야기와 삶의 마무리를 먼저 할 시기입니다.');return;}const t=cor16Travel(),place=cor16Where(),enemyChance=(type==='explore'?[0,8,32,48][place.risk]:0);
 let id=null;if(enemyChance>0&&draw(100)<=enemyChance){id=cor18RandomEnemy(place);}
 else {const pool=COR11_DAILY_IDS.filter(x=>(t.counts[x]||0)<3);if(!pool.length){t.counts={};pool.push(...COR11_DAILY_IDS);}id=pool[draw(pool.length)-1];}
 if(COR11_DAILY_IDS.includes(id)){t.cor102RecentDaily??=[];t.cor102RecentDaily=[...t.cor102RecentDaily.filter(x=>x!==id),id].slice(-3);}
 t.counts[id]=(t.counts[id]||0)+1;cor16GoEvent(id,'free');}
function cor16Resume(kind){if(!requireFresh()||state.pending||state.event!=='V100')return;const t=cor16Travel();if(kind==='story'){if(!t.storyNext)return;const id=t.storyNext;t.storyNext=null;cor16GoEvent(id,'story');return;}
 if(kind==='side'){const arc=(COR17_THREAD_DATA[state.route]||[]).at(-1);if(arc)cor17ResumeThread(arc.key);return;}
 if(kind==='reunion'){if(!cor17NPCReady())return notify('그 사람은 다른 길목에 머무는 듯합니다.');const id=COR16_REUNION[state.route]||COR16_REUNION.A;t.reunions++;t.npcMeetings[state.route]=state.days;cor16GoEvent(id,'reunion');return;}
 if(kind==='market'){cor16GoEvent('E003','free');return;}
}
function cor16Narrative(){const area=cor16Where(),tr=cor16Travel();const m={capital:'도시의 처마 아래에는 제각기 다른 행색의 사람들이 비를 피한다. 누군가는 짐을 풀고, 누군가는 먼 길을 나설 준비를 한다.',village:'좁은 길과 장터 사이로 빵 냄새와 나무 연기 냄새가 번진다. 지나가는 행인이 오늘의 작은 소식을 나눈다.',woods:'나뭇잎이 바람에 뒤척이고 흙길에는 낯선 발자국이 남아 있다. 위험을 감수할 만큼의 발견이 있을지도 모른다.',road:'짐수레가 지나간 자리에 바퀴 자국이 두 줄 남는다. 낯선 이들과 함께 길을 걸을 수도 있고, 멀찍이 떨어져 걸을 수도 있다.'};
 return (m[area.id]||m.capital)+'\n\n'+(tr.storyNext?'아직 마무리하지 않은 이야기가 남아 있지만, 지금 바로 그 사람을 다시 만나야 하는 것은 아니다.':'오늘은 어떤 인연을 새로 만날지도 모른다.')+' 선택은 당신에게 달려 있다.'+(cor39StatusNote()?'\n\n'+cor39StatusNote():'');
}
function cor16ReunionText(ev){const id=ev.id,tr=cor16Travel();const n=tr.reunions;
 if(id==='V201')return ev.text+(n>1?'\n\n“우리가 또 만났네요.” 마레나는 지난번 당신에게 받았던 도움을 기억하고 낡은 시장 지도를 펼친다.':'\n\n여행자는 서로를 알아보는 것만으로도 잠시 발길을 멈춘다.');
 if(id==='V202')return ev.text+(n>1?'\n\n도린이 지난번 고쳐 놓은 물길을 손가락으로 가리킨다. “당신이 떠난 뒤에도 저기서 물이 잘 흐르더군.”':'');
 if(id==='V203')return ev.text+(n>1?'\n\n타스린은 이전보다 덜 떨리는 목소리로 당신의 안부를 묻는다. “다시 만날 줄은 몰랐습니다.”':'');
 return ev.text;
}
function cor16RenderHub(list){const tr=cor16Travel(),loc=cor16Where(),places=COR16_PLACES[state.route]||COR16_PLACES.A;
 $('scene-title').textContent='이번 행보의 선택';$('scene-loc').textContent=loc.name;
 const section=(heading)=>{const t=document.createElement('div');t.className='cor16-hub-label';t.textContent=heading;list.appendChild(t);};
 const btn=(label,desc,cb,cls='',disabled=false)=>{const b=document.createElement('button');b.className='choice cor16-hub-choice '+cls;b.innerHTML='<b>'+escapeHTML(label)+'</b><span>'+escapeHTML(desc)+'</span>';b.onclick=cb;b.disabled=disabled;list.appendChild(b);};
 if(state.days>=COR39_PACING.sideIntakeCloses){section('이어 가던 이야기');if(tr.storyNext)btn('이전에 맺은 인연을 찾아간다',cor16StoryResumeLabel()+' · 계속할 때에만 진행',()=>cor16Resume('story'),'cor16-story');cor17RenderThreads(section,btn);}
  if(state.days<COR39_PACING.finalChapter){section('머무르거나 떠나기');
 for(const p of places)btn((p.id===tr.place?'● ':'')+p.name,p.desc+(p.id===tr.place?' · 현재 위치':' · 이동 시 하루 경과'),()=>cor16Move(p.id),p.id===tr.place?'cor16-current':'');}
  section('이번 행보에서 할 일');
 if(tr.storyNext && state.days<COR39_PACING.sideIntakeCloses)btn('이전에 맺은 인연을 찾아간다',cor16StoryResumeLabel()+' · 계속할 때에만 진행',()=>cor16Resume('story'),'cor16-story');
 if(state.days<COR39_PACING.roamingCloses)btn('마을에서 작은 일을 찾아본다','일상·거래·발견 · 본편 진행 없음',()=>cor16Wander('town'));
 if(state.days<COR39_PACING.roamingCloses)btn('길과 숲을 탐험한다',loc.risk===0?'마을 근처에서는 괴물과의 전투가 발생하지 않습니다':'지역에 따라 야수·괴물·적대적 인간을 만날 수 있습니다. 강력한 적은 깊은 위험 지역에서만 등장합니다',()=>cor16Wander('explore'));
 if(loc.id==='capital')btn('왕도 시장을 둘러본다','장비 구매·물품 상세조회',()=>cor16Resume('market'));
 if(state.days<COR39_PACING.sideIntakeCloses)cor17RenderThreads(section,btn);
  if(state.days>=COR39_PACING.closureOffered)btn('지나온 삶을 정리하고 다음 삶의 자리를 고른다','강제 포기가 아닌 생활형 결말 · 연대기에 기록',()=>cor39Finale(),'cor39-final');
  const known=state.eventsSeen?.some(id=>state.route==='A'?['E001','E003','A201','A203'].includes(id):state.route==='B'?id.startsWith('B'):id.startsWith('C'));
 if(known && state.days>=5 && state.days<COR39_PACING.roamingCloses){if(cor17NPCReady())btn('낯익은 사람과 우연히 재회한다',(state.route==='A'?'행상인 마레나':state.route==='B'?'수로 기술자 도린':'살아 돌아온 병사 타스린')+' · 같은 길을 지나다 마주친다',()=>cor16Resume('reunion'));else {const p=document.createElement('p');p.className='cor16-travel-note';p.textContent='지난번 만난 이가 '+cor17NPCHint()+' 부근에 있다는 소식이 있다. 서로의 길이 다시 겹칠 수도 있을 것이다.';list.appendChild(p);}}
 btn(loc.id==='capital'||loc.id==='village'?'여관에서 추가로 쉰다':'길가에서 추가로 야영한다',(loc.id==='capital'||loc.id==='village')?'20G · 체력 완전 회복 · 하루 경과 · 자율 선택':'식량 10G · 체력 1 회복 · 자율 선택',cor16Rest);
 const status=document.createElement('p');status.className='cor16-travel-note';status.textContent='이야기 속 이동·수면·식사는 자동으로 흐릅니다. 위의 숙박·야영은 체력을 더 회복하고 싶을 때만 선택하는 추가 휴식입니다.';list.appendChild(status);
}

function nextEvent(){
 if(!requireFresh()||!state.pending)return;
 const pending=state.pending;state.pending=null;
  cor39RouteBridge(pending);
  if(!pending.end&&state.days>=COR39_PACING.lastTurn){cor39Finale();return;}
  if(pending.end){finish(pending.end);return;}
 let next=pending.next||(state.combat?state.event:'E012');
  if(state.travel?.mode==='thread' && cor17ThreadResult(next))return;
  if(pending.sideReturn && cor17MetaForEvent(next) && cor17MainOffersSide(next,pending))return;
  if(pending.sideReturn){state.storyReturn=pending.sideReturn;state.sideQuestActive=true;}
 if(next==='@side'){next=state.storyReturn||'E012';state.storyReturn=null;state.sideQuestActive=false;}
 else if(next==='@resume'){next=state.interludeReturn||'E012';state.interludeReturn=null;}
 // Unlock dangerous encounters after the adventurer has left settled town roads.
 if(['E006','E010','E020','B002','C002'].includes(next))state.wildernessUnlocked=true;
 if(next==='E020'&&state.flags.renamedIdentity&&negativeRumors().length===0){next='E010';logText('[새 이름] 부정적인 옛 소문은 이곳에서 더 이상 뒤따르지 않았다.');}
 // An inserted main chapter is played once; its last scene rejoins the old main graph.
 state.chapterSeen??=[];
 if(state.route&&COR11_GATES[next]&&!state.chapterSeen.includes(next)&&
   ((state.route==='A'&&/^E/.test(next))||(state.route==='B'&&next[0]==='B')||(state.route==='C'&&next[0]==='C'))){
   state.chapterSeen.push(next);next=COR11_GATES[next];
 }

  // Insert authored regional main chapter once, then rejoin the pre-existing story graph.
  if(state.route&&COR34_MAIN_GATES[next]){
   const k='COR34:'+next;
   if(!state.chapterSeen.includes(k)){state.chapterSeen.push(k);next=COR34_MAIN_GATES[next];}
  }
 // Travel actions and optional side threads return to the journey board.
 if(state.travel?.mode==='free' && state.combat && state.combat.enemyHp>0 && !pending.next){
   state.event=state.travel.activeEvent; if(!commit())return;renderGame();return;
 }
 if(state.travel?.mode && state.travel.mode!=='story'){
   const travel=cor16Travel(),kind=travel.mode;
   if(kind==='side'){
     const arc=COR16_SIDE[state.route]||COR16_SIDE.A;
     if(next===arc[1])travel.sideNext=next;
     else if(next==='V100'||next==='E012'||next==='@side'){travel.sideNext=null;travel.sideDone=true;}
     else if(EVENT_MAP[next] && next.startsWith('V3'))travel.sideNext=next;
   }
   travel.mode=null;travel.activeEvent=null;state.interludeReturn=null;
   cor16Hub();return;
 }
 // Important ending/critical sequences remain connected, but otherwise the player decides when to continue.
 const cor16Free=cor16CanRoam() || (state.route && ['E006','B002','C002'].includes(next));
 if(cor16Free && next!=='V100' && !COR11_CLIMAX.has(next) && next!=='R000' && next!=='E012'){
   const travel=cor16Travel();travel.storyNext=next;travel.mode=null;travel.activeEvent=null;
   if(next==='E006'||next==='B002'||next==='C002')state.wildernessUnlocked=true;
   cor16Hub();return;
 }
 // Ordinary events can occur between chapters, including inside unfinished side quests.
 // No extraneous event is allowed to interrupt a story climax.
 state.sideSeen??=[];
 const roaming=!!state.wildernessUnlocked && !COR11_CLIMAX.has(next) && !['@side','@resume'].includes(next);
 const isSideChapter=/^[ABC]3\d\d$/.test(next)||/^[ABC]1\d\d$/.test(next);
 const isStory=COR11_STORY_IDS.has(next)||MAIN_IDS.has(next);
 const noInterrupt=['E001','E002','R000','E007','B001','C001'].includes(next);
 if(!cor16CanRoam()&&roaming&&(isStory||isSideChapter)&&!noInterrupt&&state.sideSeen.length<17&&!state.interludeReturn&&draw(100)<=(isSideChapter?55:72)){
    let candidates=[...SIDE_IDS,...COR11_DAILY_IDS,...COR11_DAILY_IDS];
    // Enemies cannot appear in the opening city or before the road becomes dangerous.
    if(state.wildernessUnlocked)candidates=candidates.concat(COR11_MONSTER_IDS.slice(0,4),COR11_MONSTER_IDS.slice(0,4),COR11_MONSTER_IDS.slice(0,4));
    candidates=candidates.filter(id=>{const repeats=state.sideSeen.filter(s=>s===id).length;const cap=COR11_DAILY_IDS.includes(id)||COR11_MONSTER_IDS.includes(id)?2:1;return repeats<cap&&(COR11_DAILY_IDS.includes(id)||COR11_MONSTER_IDS.includes(id)||!(/^[ABC]/.test(id))||id[0]===state.route);});
    if(candidates.length){const side=candidates[draw(candidates.length)-1];state.interludeReturn=next;state.sideSeen.push(side);next=side;}
 }
 if(!EVENT_MAP[next]){notify('연결된 사건이 없습니다: '+next);return;}
 cor17AlignStoryPlace(next,'story');state.event=next;state.days++;if(pref.music)playMusic();
 if(!state.eventsSeen.includes(next))state.eventsSeen.push(next);
 logText('— '+EVENT_MAP[next].title+' —');
 if(next==='E007'&&!state.combat)state.combat={enemyHp:2,round:0};
 else if(COR11_MONSTER_IDS.includes(next)&&!state.combat){
   state.combat=cor18CombatInit(next);
 }else if(!COR11_MONSTER_IDS.includes(next)&&next!=='E007')state.combat=null;
 if(next==='E010'&&state.flags.promiseMarena){state.flags.promiseReachedVillage=true;logText('[서약] 약방에 도착했다.');}
 if(next==='E022'&&state.flags.promiseVerified){state.flags.promiseFulfilled=true;logText('[서약 이행] 약품 기록을 확인했다.');}
 if(!commit())return;renderGame();window.scrollTo(0,0);
}
function advanceNarrative(){if(!requireFresh()||state.pending)return;const ev=EVENT_MAP[state.event];if(!ev?.narrativeNext)return;state.pending={next:ev.narrativeNext,choice:'이야기 계속',passed:true,changes:[]};nextEvent();}
function combatAct(action){
 if(!requireFresh()||state.pending||!state.combat)return;
 const b=state.combat,monster=!!b.enemyId;
 const act=monster?cor18CombatAction(action):({attack:{name:'맞서 싸운다',stat:'strength',diff:2},feint:{name:'빈틈을 노린다',stat:'agility',diff:2},talk:{name:'협상을 시도한다',stat:'speech',diff:3},flee:{name:'달아난다',stat:'agility',diff:2}}[action]);
 if(!act)return;
 if(monster&&action==='attack')return cor136ManualAttack(b,act);
 const before=eventSnapshot(),extra=monster?(b.slow||0)+(b.unsteady||0):0,roll=rollStat(act.stat,act.diff+extra,act.name||act.label),data=cor18Definition(b);if(monster){b.slow=0;b.unsteady=0;}
 b.round++;let msg='',next=null,defeated=false;
 if(roll.success){
  if(action==='flee'||action==='sneak'){
   msg=action==='sneak'?'그림자와 지형을 살피며 상대의 눈길에서 벗어났다. 싸움 없이 길을 돌아 나왔다.':'뒤따라오는 소리를 확인하며 거리를 벌렸다. 추격이 끊기자 비로소 숨을 돌렸다.';
   next=monster?'@resume':'E008';state.flags.fled=true;
  }else if(action==='talk'){
   msg=monster?(['wolf','dog','bear','boar','rat','giant_spider','spiderling'].includes(b.enemyId)?'성급하게 공격하지 않고 상대의 움직임을 살폈다. 짐승이 물러설 틈을 만들어 주자 길이 열렸다.':(data.behavior==='undead'||data.behavior==='ethereal'||data.behavior==='arcane'||data.behavior==='terror')?'정신을 집중하며 두려움을 견뎠다. 위협이 잠시 물러난 틈에 자리를 벗어났다.':'말과 몸짓으로 더 이상의 충돌이 서로에게 이롭지 않음을 알렸다. 상대는 한 발 물러섰다.'):'위협하던 상대가 말을 듣고 발걸음을 멈췄다.';
   next=monster?'@resume':'E009';state.flags.parley=true;
  }else{
   let impact=1;
   if(monster && action==='attack' && b.armor>0){b.armor--;impact=0;msg=b.behavior==='ward'?'빛의 보호막이 일격을 흡수했지만, 희미하게 흔들리며 사라졌다.':b.behavior==='shell'?'칼끝이 단단한 갑각에 튕겼다. 그러나 벌어진 틈을 발견했다.':'무기가 두꺼운 방어구에 막혔다. 그러나 보호 장비 한 부분이 부서져 틈이 생겼다.';}
   else if(monster&&b.behavior==='ethereal'&&action==='attack'&&!cor21SpiritWeapon()){impact=0;msg='칼끝이 희미한 형상을 가르고 지나갔다. 물리적인 공격만으로는 붙잡기 어렵다.';}
   else {if(monster&&roll.d4>=3)impact=2;if(monster)impact=Math.max(0,impact+cor20StrikeBonus(b,action,roll));if(monster&&b.behavior==='ooze'&&action==='feint')impact=2;if(monster&&b.behavior==='burrow'&&action==='attack'&&b.round===1)impact=0;if(monster&&impact>0)impact+=cor20ElementBonus(b,action);b.enemyHp=Math.max(0,b.enemyHp-impact);msg=(action==='feint'&&b.armor>0?'방어구가 정면을 지키는 동안 빈 옆구리를 노렸다.':action==='feint'?'상대가 무게중심을 옮기는 순간 빈틈을 찔렀다.':'맞선 일격에 상대가 몸을 뒤틀며 뒤로 물러났다.')+(impact>1?' 정확한 일격이 저항을 2만큼 무너뜨렸다.':impact===0?' 흙과 먼지만 흩날려 피해를 주지 못했다.':'');}
   if(b.enemyHp<=0){defeated=true;next=monster?'@resume':'E009';state.flags.wonFight=true;
    if(monster){const drop=data.dropId||COR19_DROP_MAP[b.enemyId];if(drop&&ITEM_MAP[drop]){state.inventory.push(newInstance(drop));msg+=' 주변에 남은 '+ITEM_MAP[drop].name+'을(를) 조심스레 수습했다. 시장에서 팔거나 보관할 수 있다.';}if(b.loot&&!drop){state.gold+=b.loot;msg+=' 상대가 버리고 간 짐에서 '+b.loot+'G 상당의 동전을 찾았다.';}if(!drop&&!b.loot)msg+=' 상대가 물러난 뒤, 당신은 필요 이상의 추격을 멈췄다.';const found=cor20EquipmentDrop(data,b);if(found){state.inventory.push(found);msg+=' 소지품 가운데 '+itemLabel(found)+'을(를) 발견했다.';}}
    else if(!monster){state.gold+=50;msg+=' 남은 짐에서 필요한 전리품을 챙겼다.';}
    else msg+=' 더 이상 싸울 필요가 없었다. 당신은 무기를 거두었다.';
   }
  }
 }else{
  let dmg=monster?Math.max(1,b.damage):(action==='talk'?1:2);
  if(monster){
   const suffix={charge:'상대의 돌진을 제때 피하지 못했다.',quick:'눈앞에서 날랜 움직임을 놓쳤다.',venom:'날카로운 독침이 살갗을 스쳤다.',ranged:'멀리서 날아온 공격이 몸에 닿았다.',armored:'상대가 굳건히 버티며 반격했다.',brutal:'묵직한 일격에 몸이 흔들렸다.',trained:'훈련된 상대가 움직임을 읽고 맞받았다.',undead:'차가운 뼈마디가 팔을 스쳤다.',ethereal:'차가운 기운이 가슴을 스쳐 지나갔다.',regen:'상대의 긴 팔에 붙잡혔다.',arcane:'불길한 주문의 파편이 어깨를 쳤다.',terror:'몸이 굳는 공포 속에서 충격을 받았다.',fear:'기이한 그림자에 한순간 발걸음이 멎었다.',pack:'서로 다른 방향에서 달려드는 무리를 놓쳤다.',swarm:'여러 마리가 동시에 눈앞으로 몰려왔다.',shell:'견고한 껍질에 가로막혀 반격을 허용했다.',leech:'상대가 상처에 달라붙어 힘을 빨아들였다.',ambush:'미처 보지 못한 사각에서 공격이 이어졌다.',ooze:'끈끈한 덩어리가 신발을 붙잡았다.',trick:'허깨비 같은 움직임에 속아 빈틈을 보였다.',tangle:'발목에 감긴 덩굴이 균형을 무너뜨렸다.',disarm:'무기가 비틀리며 자세가 무너졌다.',burn:'튄 불씨가 옷자락을 태웠다.',frost:'냉기가 손가락을 굳게 만들었다.',burrow:'발밑에서 갑작스레 공격이 솟구쳤다.',ward:'보호막 너머의 반격에 닿았다.',curse:'귀에 맴도는 주술 때문에 동작이 흐트러졌다.'};
   msg=(suffix[b.behavior]||'빈틈을 보이는 순간 공격이 닿았다.')+' 체력 '+dmg+' 감소.';
   if(b.behavior==='venom'&&!b.venomHit && state.hp-dmg>1){dmg++;b.venomHit=true;msg+=' 독기가 번져 체력 1을 추가로 잃었다.';}
   if(b.behavior==='ambush'&&b.round===1&&state.hp-dmg>1){dmg++;msg+=' 첫 기습을 놓친 탓에 체력 1을 추가로 잃었다.';}
   if(['swarm','pack'].includes(b.behavior)&&b.round>=2&&state.hp-dmg>1){dmg++;msg+=b.behavior==='pack'?' 무리의 다른 개체가 달려들어 체력 1을 추가로 잃었다.':' 떼가 둘러싸 체력 1을 추가로 잃었다.';}
   if(b.behavior==='burn'&&!b.venomHit&&state.hp-dmg>1){dmg++;b.venomHit=true;msg+=' 옷에 붙은 불씨 때문에 체력 1을 추가로 잃었다.';}
   if(b.behavior==='frost'){b.slow=1;msg+=' 다음 행동 판정 난이도 +1.';}
   if(['disarm','curse'].includes(b.behavior)){b.unsteady=1;msg+=' 다음 행동 판정 난이도 +1.';}
   if(b.behavior==='leech'&&b.enemyHp<b.maxEnemyHp){b.enemyHp++;msg+=' 상대가 체력을 빨아 저항 1을 회복했다.';}

  }else msg='상대가 예상보다 빠르게 반응했다. 체력 '+dmg+'을 잃었다.';
  if(monster){const resisted=cor20Resist(b);if(resisted){dmg=Math.max(0,dmg-1);b.resistUsed=true;msg=msg.replace(/체력 \d+ 감소\./,'저항으로 충격 일부 완화.');msg+=' 장비가 첫 '+({burn:'화염',venom:'독',frost:'냉기'}[resisted])+' 충격 1을 흡수했다. 실제 체력 손실 '+dmg+'.';}}
  state.hp=clamp(state.hp-dmg,0,state.maxHp);
 }
 if(monster&&b.behavior==='regen'&&!next&&b.enemyHp>0&&b.round%2===0){b.enemyHp=Math.min(b.maxEnemyHp,b.enemyHp+1);msg+=' 상처가 천천히 아물어 상대의 저항 1이 회복됐다.';}
 if(roll.success){if(b.round===1)applyEventGrowth({growth:{stat:act.stat,success:1,failure:0}},true,roll);}
 else if(action==='attack'||action==='feint')applyEventGrowth({growth:{stat:act.stat,success:0,failure:1}},false,roll);
 if(!next&&b.round>=(monster?cor18MaxRounds(b):3)){next=monster?'@resume':'E009';msg+=' 더 다투면 위험이 커질 수 있어 싸움을 중단하고 우회로로 빠져나왔다.';state.flags.skirmishEnded=true;}
 logText('[전투 '+b.round+'] '+(act.name||act.label)+' — '+msg);
 state.pending={choice:act.name||act.label,passed:roll.success,result:msg,roll,next,changes:eventChanges(before)};
 if(!commit())return;sound(roll.success?'success':'failure');if(checkDeath())return;renderGame();
}
function equip(uid){if(!requireFresh()||state.pending)return;const inst=gearItem(uid);if(!inst)return;const item=ITEM_MAP[inst.id];if(item?.kind!=='gear')return;let slot=item.slot;if(slot==='ring')slot='ring1';for(const key of SLOTS)if(state.equipped[key]===uid)state.equipped[key]=null;state.equipped[slot]=uid;commit();sound('click');renderGame();}
function unequip(slot){if(!requireFresh()||!state.equipped[slot])return;state.equipped[slot]=null;commit();renderGame();}
function openRename(uid){if(!requireFresh()||state.pending)return;const item=state.inventory.find(x=>x.uid===uid);if(!item||item.id!=='IT-C05')return;renameItemUID=uid;$('rename-name').value=state.name;const bad=negativeRumors();$('rename-rumor-info').textContent=bad.length?'현재 잠재울 수 있는 부정적 소문 '+bad.length+'개. 이 중 가장 최근 소문 1개를 잠재웁니다.':'현재 잠재울 부정적 소문은 없습니다. 개명만 가능합니다.';$('rename-dialog').showModal();}
function confirmRename(){if(!requireFresh()||!state||state.pending)return;const next=$('rename-name').value.trim().slice(0,18);if(!next||next===state.name){notify('현재 이름과 다른 새 이름을 입력해 주세요.');return;}const item=state.inventory.find(x=>x.uid===renameItemUID&&x.id==='IT-C05');if(!item)return;const original=JSON.stringify(state),before=state.name;const bad=negativeRumors();const removed=bad.length?bad.at(-1):null;if(removed){const pos=state.rumors.lastIndexOf(removed);if(pos>=0)state.rumors.splice(pos,1);}state.name=next;state.identityHistory??=[];state.identityHistory.push({before,after:next,rumorRemoved:removed,event:state.event,day:state.days});state.flags.renameUsed=true;state.flags.renamedIdentity=true;state.inventory=state.inventory.filter(x=>x.uid!==renameItemUID);logText('[새 이름의 증서] '+before+'에서 '+next+'(으)로 개명했다.'+(removed?' 옛 이름으로 퍼진 부정적 소문 하나를 잠재웠다.':' 잠재울 부정적 소문은 없었다.'));if(!commit()){state=JSON.parse(original);return;}$('rename-dialog').close();renameItemUID=null;sound('success');renderGame();}
function useItem(uid){if(!requireFresh()||state.pending)return;const inst=gearItem(uid),base=inst&&ITEM_MAP[inst.id];if(!base||base.kind!=='consumable')return;if(state.hp>=state.maxHp){notify('체력이 이미 가득합니다.');return;}state.hp=clamp(state.hp+base.heal,0,state.maxHp);state.inventory=state.inventory.filter(i=>i.uid!==uid);logText('['+base.name+'] 체력을 회복했다.');commit();sound('success');renderGame();}
function cor19SellMaterial(uid){if(!requireFresh()||state.pending||state.event!=='E003')return;const it=state.inventory.find(i=>i.uid===uid),base=it&&ITEM_MAP[it.id];if(!base||base.kind!=='material')return;const count=state.inventory.length;state.inventory=state.inventory.filter(i=>i.uid!==uid);state.gold+=base.price;logText('['+base.name+'] 재료를 팔고 '+base.price+'G를 받았다.');if(!commit()){state.inventory.splice(Math.min(count,state.inventory.length),0,it);state.gold-=base.price;return;}sound('click');renderShop();}

