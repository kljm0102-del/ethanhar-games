
/* COR v0.0.151 — layered equipment pixels on original root-job portraits.
   Visual-only. Does not create spells, magic points, armor bonuses or new canon. */
const COR148_ROOT_ART={merchant:'merchant',adventurer:'hero',medic:'healer',farmer:'hero',clerk:'scholar',carrier:'ranger'};
function cor148GearKind(item){
 if(!item?.base)return 'none';
 const n=item.base.name||'';
 if(/마법봉|지팡이|마도봉|법장/.test(n))return 'staff';
 if(/쇠뇌|장궁|활/.test(n))return 'bow';
 if(/단검/.test(n))return 'dagger';
 if(/도끼/.test(n))return 'axe';
 if(/창|장병기/.test(n))return 'spear';
 if(/철퇴|망치|메이스/.test(n))return 'mace';
 if(/검|칼|도/.test(n))return 'sword';
 return 'generic';
}
function cor148GearVisual(){
 const root=state?.cor146?.job||null,weapon=state?cor23Equipped('weapon'):null,head=state?cor23Equipped('head'):null,body=state?cor23Equipped('body'):null;
 const original=({wanderer:'hero',merchant:'merchant',squire:'armored',fallen:'fallen',scholar:'scholar'})[state?.origin]||'hero';
 const sprite=COR148_ROOT_ART[root]||original;
 const weaponKind=cor148GearKind(weapon);
 const h=head?.base?.name||'',b=body?.base?.name||'';
 const headKind=!head?'none':/철모|투구|갑주/.test(h)?'helm':/후드|두건/.test(h)?'hood':/학자|마법/.test(h)?'scholar':/예모|모자/.test(h)?'hat':'hat';
 const bodyKind=!body?'none':/사슬|갑옷|철제|조끼|판금/.test(b)?'armor':/망토|외투|겉옷/.test(b)?'cloak':/학자복|로브/.test(b)?'robe':'tunic';
 return {root,sprite,weaponKind,headKind,bodyKind,weapon:weapon?.base?.name||'',head:h,body:b};
}
// Crisp-edged SVG primitives, sized to the existing 160×160 portraits. The accessory is its
// own editable vector pixel layer; no equipment graphic is embedded in or overwrites a base PNG.
function cor148R(x,y,w,h,c){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';}
function cor148PixelArt(v){
 const R=cor148R;
 let body='',head='',weapon='';
 // Costume layers deliberately cover only a small area: root identity remains visible.
 if(v.bodyKind==='armor')body=R(66,99,36,5,'#384759')+R(70,104,29,6,'#8194a7')+R(74,110,22,5,'#354658')+R(82,102,5,13,'#c0b488');
 if(v.bodyKind==='cloak')body=R(54,96,7,31,'#385f7c')+R(61,114,8,17,'#2b4c67')+R(100,96,8,27,'#385f7c')+R(108,111,7,16,'#2b4c67');
 if(v.bodyKind==='robe')body=R(65,104,7,26,'#503c83')+R(96,104,8,27,'#503c83')+R(79,105,5,26,'#d1b368')+R(90,108,5,23,'#a18bc0');
 if(v.bodyKind==='tunic')body=R(67,101,34,7,'#a27b4e')+R(71,110,27,8,'#7a593e')+R(78,104,4,15,'#d2a86c');
 if(v.headKind==='helm')head=R(65,40,39,8,'#364b61')+R(60,48,49,7,'#9ab0ba')+R(66,55,9,6,'#455a6e')+R(97,55,9,6,'#455a6e');
 if(v.headKind==='hood')head=R(63,38,42,7,'#414c58')+R(57,45,12,24,'#53616b')+R(103,45,10,24,'#53616b');
 if(v.headKind==='scholar')head=R(68,36,31,6,'#47346d')+R(58,43,51,7,'#553b88')+R(74,29,18,8,'#6c5298')+R(86,38,7,5,'#d9b35e');
 if(v.headKind==='hat')head=R(66,35,36,10,'#65503b')+R(60,45,48,7,'#856348')+R(84,42,7,6,'#d3bb71');
 const metal='#b7c7ce',shade='#435966',wood='#795638',gold='#d1b46d';
 if(v.weaponKind==='sword')weapon=R(123,37,7,55,metal)+R(125,29,3,8,'#e3edef')+R(119,89,15,6,gold)+R(125,95,5,24,wood)+R(122,118,11,5,shade);
 if(v.weaponKind==='dagger')weapon=R(125,76,7,27,metal)+R(126,71,5,6,'#f0f5f5')+R(120,101,17,5,gold)+R(125,106,7,15,wood);
 if(v.weaponKind==='staff')weapon=R(126,47,6,84,wood)+R(123,44,12,6,gold)+R(121,31,16,13,'#5b56ad')+R(125,26,8,5,'#b9a4ff')+R(125,34,6,5,'#dad1ff');
 if(v.weaponKind==='spear')weapon=R(126,37,5,95,wood)+R(125,26,7,14,metal)+R(126,21,5,5,'#edf0ef')+R(122,79,13,5,gold);
 if(v.weaponKind==='mace')weapon=R(125,54,6,78,wood)+R(115,43,25,15,shade)+R(118,46,19,10,metal)+R(112,47,5,6,'#6f8796')+R(140,47,5,6,'#6f8796');
 if(v.weaponKind==='axe')weapon=R(126,48,5,84,wood)+R(113,47,26,16,shade)+R(110,50,17,11,metal)+R(116,42,16,5,metal);
 if(v.weaponKind==='bow')weapon=R(132,42,5,78,wood)+R(128,36,7,11,wood)+R(128,115,7,11,wood)+R(124,53,3,53,'#e9d5a8')+R(126,79,15,3,'#b7c7ce')+R(139,76,6,3,'#eee7c2');
 if(v.weaponKind==='generic')weapon=R(123,80,9,18,shade)+R(126,99,5,22,wood);
 // Left-side shield for offhand can be added independently from the weapon later.
 return '<svg class="cor148-equipment-svg" viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" shape-rendering="crispEdges"><g class="cor148-body-layer">'+body+'</g><g class="cor148-head-layer">'+head+'</g><g class="cor148-weapon-layer">'+weapon+'</g></svg>';
}
function cor148FigureMarkup(){
 const v=cor148GearVisual();
 const pic=COR23_SPRITES[v.sprite]||COR23_SPRITES.hero;
 return '<span class="cor148-figure" role="img" aria-label="'+escapeHTML((cor147RootJob()?.name||'여행자')+' '+(v.weapon||'맨손')+' 장비 외형')+'"><img class="cor148-root-sprite" draggable="false" alt="" src="'+pic+'"/>'+cor148PixelArt(v)+'</span>';
}
// Preserve the original old-save and office behaviour. Active v146+ characters get an equipment-layer portrait.
const COR148_PREVIOUS_HERO_SPRITE=cor23HeroSprite;
cor23HeroSprite=function(){return !state?.cor146||OFFICE_BUILD?COR148_PREVIOUS_HERO_SPRITE():cor148FigureMarkup();};
cor147RefreshPanel=function(){
 const anchor=document.getElementById('hero-tech');if(!anchor||!state?.cor146)return;
 let wrap=document.getElementById('cor147-combat-style');if(!wrap){wrap=document.createElement('section');wrap.id='cor147-combat-style';wrap.className='cor147-combat-style';anchor.insertAdjacentElement('afterend',wrap);}
 const look=cor148GearVisual(),root=cor147RootJob(),style=cor147Style();
 if(OFFICE_BUILD){wrap.replaceChildren();const t=document.createElement('div');t.textContent='뿌리 직업 '+(root?.name||'여행자')+' · '+style.name+' · '+(look.weapon||'맨손')+(look.head?' · '+look.head:'')+(look.body?' · '+look.body:'');wrap.appendChild(t);return;}
 wrap.innerHTML=cor148FigureMarkup();
 const d=document.createElement('div'),heading=document.createElement('b'),info=document.createElement('p');
 heading.textContent='뿌리 직업 '+(root?.name||'여행자')+' · '+style.name;
 info.className='tiny';info.textContent='무기 '+(look.weapon||'맨손')+' · 머리 '+(look.head||'없음')+' · 의복 '+(look.body||'기본 의복')+' · 장비 외형 변경은 전투 수치에 추가 영향을 주지 않습니다.';
 d.append(heading,info);wrap.appendChild(d);
};
/* COR-only region-specific story expansion. Does not change shared EH34 history or institutions. */
const COR148_ADDED_STORIES=[
 {region:'A',id:'A-seed',name:'씨앗을 남기는 사람들',start:'A770',status:'COR 지역 메인 · 시범',desc:'흉년의 종자 보관과 수확 선택, 농가 사이의 신뢰와 대가'},
 {region:'B',id:'B-credit',name:'세 번째 장부의 빚',start:'B780',status:'COR 지역 메인 · 시범',desc:'환적도시의 채권·기록·신용, 사라진 납부 증거와 계약 분쟁'}
];
for(const s of COR148_ADDED_STORIES){if(COR146_STORIES[s.region].some(v=>v.id===s.id))throw Error('duplicate COR148 story');COR146_STORIES[s.region].push({id:s.id,name:s.name,start:s.start,status:s.status,desc:s.desc});}
const COR148_EVENTS=[
{id:'A770',title:'다 먹을 수 없는 씨앗',region:'황금 들판 · 수확촌',type:'지역 메인 · COR 전용',text:'가뭄 뒤 수확이 줄자 종자 창고의 봉인이 열렸다. 굶주린 집들은 지금 곡식을 나눠 달라고 하고, 농사꾼들은 봄에 뿌릴 씨앗만큼은 남겨야 한다고 말한다. 당신에게 떨어진 일은 어느 쪽 말을 들어주는 것이 아니라 실제 수량을 알아내는 것이었다.',choices:[{text:'창고의 수량과 봄 파종분을 다시 잰다',stat:'knowledge',diff:2,success:'먹을 곡식과 뿌릴 씨앗의 구분이 명확해졌다.',fail:'장부와 실제 자루의 수가 맞지 않아 추가 확인이 필요해졌다.',ok:{flags:{cor148SeedCount:true}},no:{flags:{cor148SeedShort:true}},next:'A771'},{text:'집마다 남은 식량을 듣고 긴급한 순서를 정한다',stat:'speech',diff:2,success:'아이를 둔 집과 곡식이 바닥난 집이 먼저 드러났다.',fail:'몇 집이 말을 아꼈지만 배급을 단정하지 않기로 했다.',ok:{flags:{cor148SeedPeople:true}},next:'A771'}]},
{id:'A771',title:'남길 몫과 팔 몫',region:'황금 들판 · 공동 헛간',type:'지역 메인 · COR 전용',text:'멀리서 온 곡물 상인은 창고의 종자를 좋은 값에 사겠다고 한다. 당장의 돈은 추운 계절을 버티게 해 주지만, 봄에 씨앗을 다시 사야 한다면 가격이 얼마나 오를지 알 수 없다.',choices:[{text:'종자와 식량을 분리하고 소량만 판매한다',stat:'will',diff:2,success:'가장 취약한 집의 식량과 봄 농사를 모두 고려한 합의가 생겼다.',fail:'판매량은 적었지만 다음 해 농사를 위한 씨앗은 지켰다.',ok:{flags:{cor148SeedReserve:true},gold:4},no:{gold:2},next:'A772'},{text:'상인에게 되사기 조건을 명시한 계약을 요구한다',stat:'knowledge',diff:3,success:'가격 상한과 납기를 명시해 불확실성을 줄였다.',fail:'불리한 조항을 발견하고 계약을 줄이기로 했다.',ok:{flags:{cor148SeedContract:true},gold:9},no:{flags:{cor148SeedRisk:true},gold:3},next:'A772'}]},
{id:'A772',title:'곡창을 떠난 밤길',region:'황금 들판 · 교역로',type:'지역 메인 · COR 전용',text:'씨앗을 싣고 다른 고을로 가던 수레가 돌아오지 않았다. 마을은 도로를 확인할 사람과 남은 곡식을 지킬 사람이 모두 필요하다. 멀리서는 기존 약품 운송의 위험한 여정에 동행할 사람을 찾는 소식도 들려온다.',choices:[{text:'길잡이와 협력해 수레의 이동 기록을 추적한다',stat:'agility',diff:2,success:'흙에 남은 바퀴 자국을 읽고 불필요한 재수색을 줄였다.',fail:'도로 상황을 잘못 짚었지만 창고를 전부 비우지는 않았다.',ok:{flags:{cor148SeedRoad:true}},next:'A773'},{text:'수레의 뒤를 따라 위험한 길로 나선다',auto:true,result:'씨앗 창고의 장부를 맡기고 길 위의 더 큰 위험을 향해 떠났다.',ok:{flags:{cor148SeedSwitched:true}},next:'A000'}]},
{id:'A773',title:'서로 다른 세 번의 수확',region:'황금 들판 · 공동 밭',type:'지역 메인 · COR 전용',text:'일부 농가는 잘 버티는 작물을 심자고 하고, 다른 농가는 수익이 높은 작물을 포기할 수 없다고 한다. 이전의 곡물 계약이 이제 땅을 쓰는 방식의 차이로 이어졌다.',choices:[{text:'각 집의 밭에 작은 시험 구획을 나눈다',stat:'knowledge',diff:2,success:'각기 다른 토지에서 무엇이 자랄지 비교할 기록을 남겼다.',fail:'시험 구획은 작았지만 섣부른 전면 전환은 피했다.',ok:{flags:{cor148SeedTrials:true}},next:'A774'},{text:'소규모 농가가 먼저 실패를 감당하지 않도록 분담한다',stat:'speech',diff:2,success:'잉여를 가진 농가들이 종자를 조금씩 내놓았다.',fail:'큰 합의는 실패했지만 서로 필요한 몫은 확인했다.',ok:{flags:{cor148SeedShared:true}},next:'A774'}]},
{id:'A774',title:'새봄의 첫 자루',region:'황금 들판 · 종자 창고',type:'지역 메인 · COR 전용',text:'파종 시기가 다가왔다. 남은 자루로 모든 밭을 채울 수는 없다. 당장 이익을 포기한 가족들과 계약을 믿고 돈을 낸 가족들 모두 당신의 마지막 판단을 기다린다.',choices:[{text:'남은 씨앗을 우선 분배하고 다음 해를 위한 기록을 만든다',stat:'knowledge',diff:3,success:'배급 근거가 남아 다음 계절에도 신뢰를 얻었다.',fail:'여러 집이 불만을 남겼지만 씨앗을 모두 소진하지는 않았다.',ok:{flags:{cor148SeedMajor:true},gold:12},no:{flags:{cor148SeedModest:true},gold:2},nextSuccess:'A775',nextFail:'A776'},{text:'작은 농가에 먼저 씨앗을 돌려 공동 파종을 준비한다',stat:'will',diff:2,success:'곡식의 값보다 다음 수확에 참여할 사람을 지켰다.',fail:'파종 면적은 줄었지만 다시 도전할 여지는 남았다.',ok:{flags:{cor148SeedMajor:true},gold:6},no:{flags:{cor148SeedModest:true}},nextSuccess:'A775',nextFail:'A776'}]},
{id:'A775',title:'아직 이름 없는 풍년',region:'황금 들판',type:'지역 메인 · COR 전용',text:'당신은 밭을 직접 소유한 영주도, 모두의 수확을 통제하는 인물도 아니다. 그러나 누군가는 다음 계절의 씨앗을 맡길 사람으로 당신의 이름을 기억한다. 큰 장사의 기회와 공동체를 이끄는 책임이 모두 남았다.',choices:[{text:'남은 삶의 길을 이어 간다',auto:true,result:'종자 관리에 대한 신뢰가 다음 선택의 밑바탕이 된다.',ok:{flags:{cor148SeedFinished:true,cor146MainFinished:true}},next:'V100'}]},
{id:'A776',title:'다시 빌리는 씨앗',region:'황금 들판',type:'지역 메인 · COR 전용',text:'완벽한 파종 계획을 만들지는 못했다. 몇몇 농가는 다음 해의 종자를 빌려야 한다. 당신은 실패한 계약의 값을 기억하게 되었지만 여전히 다른 계절과 다른 일을 선택할 수 있다.',choices:[{text:'남은 삶의 길을 이어 간다',auto:true,result:'이번 계절의 손실과 기록을 품고 다시 시작한다.',ok:{flags:{cor148SeedFinished:true,cor146MainFinished:true}},next:'V100'}]},
{id:'B780',title:'같은 배, 다른 청구서',region:'발트하펜 · 환적 창고',type:'지역 메인 · COR 전용',text:'분명 하역이 끝난 화물에 두 장의 청구서가 도착했다. 한 장은 창고의 장부에, 다른 한 장은 선주가 들고 있다. 둘 다 공식 도장이 찍혀 있지만 수량이 다르다. 어제까지 일하던 짐꾼들이 오늘은 임금을 받지 못했다.',choices:[{text:'선적·하역·창고 기록을 교차 검토한다',stat:'knowledge',diff:2,success:'시각과 수량이 다른 장부를 찾았다.',fail:'정확한 원인은 미상이나 중복 청구 가능성을 기록했다.',ok:{flags:{cor148CreditProof:true}},next:'B781'},{text:'임금을 받지 못한 작업자들의 말을 듣는다',stat:'speech',diff:2,success:'수량을 확인했던 목격자와 함께 기록을 대조했다.',fail:'증언이 엇갈렸지만 당장 임금을 빼앗을 이유는 없었다.',ok:{flags:{cor148CreditWorkers:true}},next:'B781'}]},
{id:'B781',title:'담보로 잡힌 하룻밤',region:'발트하펜 · 계약 사무소',type:'지역 메인 · COR 전용',text:'채권자는 증거가 확정되기 전까지 창고 물건을 담보로 잡겠다고 한다. 짐꾼의 일삯도, 선주의 다음 항해도 묶인다. 모두를 만족시키는 답은 없다.',choices:[{text:'현재 물건과 지급 기한을 분리한 임시 합의를 시도한다',stat:'speech',diff:3,success:'작업 임금 일부는 바로 지급하도록 합의했다.',fail:'지급은 지연됐지만 물건을 무조건 넘기는 조항은 막았다.',ok:{flags:{cor148CreditInterim:true},gold:3},no:{flags:{cor148CreditPressure:true}},next:'B782'},{text:'검증 가능한 최소 화물만 담보로 남긴다',stat:'knowledge',diff:2,success:'채무 범위를 좁혀 추가 손실을 막았다.',fail:'일부 물건이 묶였지만 원본 명세는 보존했다.',ok:{flags:{cor148CreditAudit:true}},next:'B782'}]},
{id:'B782',title:'밤의 세 번째 기록',region:'발트하펜 · 수로 사무소',type:'지역 메인 · COR 전용',text:'퇴근 뒤 빈 장부를 확인하려던 사람의 방문 기록이 사라졌다. 이 틈에 증거를 찾으러 수로 아래로 내려갈 수도 있다. 그러나 도시의 어두운 통로를 쫓다 보면 기존 수로 모험의 위험한 사건과 마주칠 것이다.',choices:[{text:'남아 있는 인계증과 시간표를 대조한다',stat:'knowledge',diff:2,success:'누가 문서를 넘겨받았는지 연결 고리를 찾았다.',fail:'흔적은 부족했지만 기록을 조작했다고 단정하지 않았다.',ok:{flags:{cor148CreditChain:true}},next:'B783'},{text:'도시의 수로 아래로 직접 내려간다',auto:true,result:'계약 자료의 사본을 남기고 위험한 통로를 따라간다.',ok:{flags:{cor148CreditSwitched:true}},next:'B000'}]},
{id:'B783',title:'이름 없는 증인의 대가',region:'발트하펜 · 환적 작업장',type:'지역 메인 · COR 전용',text:'자신이 본 것을 말하면 다음 일자리를 잃을까 두렵다는 작업자가 나타났다. 그에게 공개적인 증언을 강요할지, 다른 기록과 증언을 모을지 선택해야 한다.',choices:[{text:'증언을 보호하고 다른 근거를 먼저 찾는다',stat:'will',diff:2,success:'작업자는 안전하게 사실을 확인해 주었다.',fail:'모든 기록은 모으지 못했지만 한 사람에게 책임을 떠넘기지는 않았다.',ok:{flags:{cor148CreditProtect:true}},next:'B784'},{text:'관계자들이 함께 확인하는 공개 대조를 요청한다',stat:'speech',diff:3,success:'중복 청구의 모순이 드러났다.',fail:'공개 확인이 지연됐지만 서류를 감출 수 없게 됐다.',ok:{flags:{cor148CreditPublic:true}},next:'B784'}]},
{id:'B784',title:'청구서는 누구의 이름으로',region:'발트하펜 · 창고 거리',type:'지역 메인 · COR 전용',text:'중복 청구 문제를 정리할 마지막 기회가 왔다. 빠른 보상 합의로 사건을 종결할지, 후속 감사로 다시는 같은 일이 반복되지 않도록 할지 결정해야 한다. 어느 쪽이든 시간과 사람의 신뢰가 걸려 있다.',choices:[{text:'공식 정산 기록과 재발 방지 절차를 요구한다',stat:'knowledge',diff:3,success:'화물과 일삯을 다시 지급하고 검증할 절차를 남겼다.',fail:'계약은 일부만 정리돼 작은 보상으로 끝났다.',ok:{flags:{cor148CreditMajor:true},gold:13},no:{flags:{cor148CreditModest:true},gold:2},nextSuccess:'B785',nextFail:'B786'},{text:'작업자들의 임금 지급을 우선하는 합의를 택한다',stat:'will',diff:2,success:'신속한 지급과 후속 대조 약속을 함께 얻었다.',fail:'지급 지연은 일부 남았지만 사람을 내몰지 않기로 했다.',ok:{flags:{cor148CreditMajor:true},gold:8},no:{flags:{cor148CreditModest:true},gold:2},nextSuccess:'B785',nextFail:'B786'}]},
{id:'B785',title:'신용이라는 보이지 않는 짐',region:'발트하펜',type:'지역 메인 · COR 전용',text:'당신은 도시의 금융을 지배하지 않았다. 하지만 서로 다른 장부를 맞추고 정산에 책임진 기록은 다음 거래를 맡길 사람의 눈에 남았다. 더 큰 상업적 역할을 맡을 기회가 생겼다.',choices:[{text:'다른 삶의 기회를 계속 찾는다',auto:true,result:'신용과 신뢰를 쌓은 경험이 남았다.',ok:{flags:{cor148CreditFinished:true,cor146MainFinished:true}},next:'V100'}]},
{id:'B786',title:'끝나지 않은 외상',region:'발트하펜',type:'지역 메인 · COR 전용',text:'장부가 모두 정리되지는 않았다. 당신은 이 도시의 계약이 사람을 지킬 수도 묶어 둘 수도 있다는 것을 배웠다. 손실과 미결 사항은 남았지만 이 생애까지 끝난 것은 아니다.',choices:[{text:'다른 삶의 기회를 계속 찾는다',auto:true,result:'남은 빚과 경험을 다음 선택에 반영한다.',ok:{flags:{cor148CreditFinished:true,cor146MainFinished:true}},next:'V100'}]}
];
for(const ev of COR148_EVENTS){if(EVENT_MAP[ev.id])throw Error('duplicate COR148 event '+ev.id);EVENTS.push(ev);EVENT_MAP[ev.id]=ev;}
const cor148PreviousNext=nextEvent;nextEvent=function(){
 const ev=state?.event,p=state?.pending;
 if(state?.cor146&&p?.next===ev?.[0]+'000'&&/^(A772|B782)$/.test(ev||'')){
  state.cor146.transition={from:state.cor146.story,to:ev[0]+'-legacy',at:ev};
  state.cor146.story=ev[0]+'-legacy';state.flags.cor146PathChanged=true;
 }
 if(state?.cor146&&p?.next==='V100'&&/^(A77[56]|B78[56])$/.test(ev||'')){
  state.flags.cor146StoryFinished=true;state.cor146.finishedAt=state.days;
 }
 return cor148PreviousNext();
};

window.__COR148_QA__=()=>({version:VERSION,visual:state?.cor146?cor148GearVisual():null,events:EVENTS.length,items:ITEMS.length,endings:Object.keys(ENDINGS).length,audit:audit()});

