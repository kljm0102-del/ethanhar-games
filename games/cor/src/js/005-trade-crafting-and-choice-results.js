/* COR v0.0.32: field materials can become useful items at the merchant's workbench.
   Recipes are fixed (no random craft rolls); each item instance is given a unique uid. */
const COR30_RECIPES=[{"id":"R30A","name":"산길 붕대","parts":{"IT-M01":1,"IT-M04":1},"gold":3,"result":"IT-C30A"},{"id":"R30B","name":"버섯 달임차","parts":{"IT-M17":1,"IT-M09":1},"gold":2,"result":"IT-C30B"},{"id":"R30C","name":"여행 보양식","parts":{"IT-M02":1,"IT-M10":1},"gold":4,"result":"IT-C30C"},{"id":"R30D","name":"재봉한 여행갑옷","parts":{"IT-M01":2,"IT-M15":1},"gold":8,"result":"IT-G30A"},{"id":"R30E","name":"산행 사냥칼","parts":{"IT-M15":1,"IT-M18":1},"gold":7,"result":"IT-G30B"},{"id":"R30F","name":"마른 이끼 방패","parts":{"IT-M11":1,"IT-M01":1},"gold":6,"result":"IT-G30C"},{"id":"R30G","name":"별빛 담은 유리목걸이","parts":{"IT-M10":2,"IT-M09":1},"gold":8,"result":"IT-G30D"},{"id":"R30H","name":"눈바람의 모직후드","parts":{"IT-M02":2,"IT-M09":1},"gold":8,"result":"IT-G30E"},{"id":"R30I","name":"운하의 질긴 발싸개","parts":{"IT-M05":1,"IT-M01":1},"gold":5,"result":"IT-G30F"}];
function cor30RecipePossible(r){if(!state||state.gold<r.gold)return false;return Object.entries(r.parts).every(([id,n])=>state.inventory.filter(i=>i.id===id).length>=n);}
function cor30Craft(id){
 if(!requireFresh()||state.pending||state.event!=='E003')return;
 const r=COR30_RECIPES.find(x=>x.id===id);if(!r||!cor30RecipePossible(r))return notify('재료나 작업비가 부족합니다.');
 const oldInv=state.inventory.map(x=>({...x})),oldGold=state.gold;
 for(const [item,amount] of Object.entries(r.parts))for(let n=0;n<amount;n++){
  const index=state.inventory.findIndex(x=>x.id===item);if(index<0){state.inventory=oldInv;return;}
  state.inventory.splice(index,1);
 }
 state.gold-=r.gold;state.inventory.push(newInstance(r.result,ITEM_MAP[r.result]?.kind==='gear'));
 logText('[재료 교환] '+r.name+' 1개를 받았다. 비용 '+r.gold+'G');
 if(!commit()){state.inventory=oldInv;state.gold=oldGold;return;}
 sound('click');renderShop();
}
function cor30RenderCraft(){
 const list=$('shop-list');if(!list||!state)return;
 const box=document.createElement('section');box.className='muted-box cor30-craft';
 box.innerHTML='<h3>길 위 재료 공방</h3><p class="small">야외에서 얻은 재료로 장비와 소모품을 교환합니다. 일반 판매도 그대로 가능합니다. 동일한 재료는 소모되며, 결과물은 가방에 들어옵니다.</p>'+COR30_RECIPES.map(r=>{
 const need=Object.entries(r.parts).map(([id,n])=>ITEM_MAP[id].name+' ×'+n).join(' · ');
 return '<div class="cor30-craft-row"><div><b>'+escapeHTML(r.name)+'</b><p class="tiny">'+escapeHTML(need)+' · 작업비 '+r.gold+'G</p></div><button data-cor30-craft="'+r.id+'" '+(cor30RecipePossible(r)?'':'disabled')+'>교환</button></div>';
 }).join('');
 list.after(box);box.querySelectorAll('[data-cor30-craft]').forEach(b=>b.onclick=()=>cor30Craft(b.dataset.cor30Craft));
}

function cor19RenderSelling(){const list=$('shop-list');if(!list||!state)return;const mats=state.inventory.filter(i=>ITEM_MAP[i.id]?.kind==='material');if(!mats.length)return;const box=document.createElement('section');box.className='muted-box';box.innerHTML='<h3>여행 중 얻은 재료 매입</h3><p class="small">재료는 바로 판매하거나 아래 공방에서 제작에 사용할 수 있습니다.</p>'+mats.map(i=>'<div class="shop-item"><b>'+escapeHTML(ITEM_MAP[i.id].name)+'</b><span class="gold"> '+ITEM_MAP[i.id].price+'G</span> <button data-sell-material="'+escapeHTML(i.uid)+'">판매</button></div>').join('');list.after(box);box.querySelectorAll('[data-sell-material]').forEach(b=>b.onclick=()=>cor19SellMaterial(b.dataset.sellMaterial));}
/* COR v0.0.32 — Resale makes surplus equipment useful; fixed price avoids reroll arbitrage. */
function cor32GearResale(base){return base&&base.kind==='gear'&&!base.unique&&base.price>0?Math.max(1,Math.ceil(base.price*0.4)):0;}
function cor32SellGear(uid){
 if(!requireFresh()||state.pending||state.event!=='E003')return;
 const i=state.inventory.find(x=>x.uid===uid),base=i&&ITEM_MAP[i.id],price=cor32GearResale(base);
 if(!i||!price)return;
 if(Object.values(state.equipped||{}).includes(uid))return notify('착용한 장비는 먼저 해제해야 판매할 수 있습니다.');
 state.inventory=state.inventory.filter(x=>x.uid!==uid);state.gold+=price;
 logText('[장비 판매] '+base.name+' '+price+'G.');
 if(!commit())return;
 sound('click');renderShop();
}
function cor32RenderGearSelling(){
 const list=$('shop-list');if(!list||!state)return;
 const sale=state.inventory.filter(i=>!Object.values(state.equipped||{}).includes(i.uid)&&cor32GearResale(ITEM_MAP[i.id])>0);
 if(!sale.length)return;
 const box=document.createElement('section');box.className='muted-box cor32-sell-gear';
 box.innerHTML='<h3>여분 장비 매입</h3><p class="small">착용 중이지 않은 일반 장비만 기준가의 40%(내림)에 판매할 수 있습니다. 고유 장비와 사건 물품은 매입하지 않습니다. 장비 수식어는 매입가에 영향을 주지 않습니다.</p>'+sale.map(i=>{const base=ITEM_MAP[i.id],price=cor32GearResale(base);return '<div class="shop-item"><b>'+escapeHTML(itemLabel(i))+'</b><span class="gold"> '+price+'G</span> <button data-cor32-gear-sale="'+escapeHTML(i.uid)+'">판매</button></div>';}).join('');
 list.after(box);
 box.querySelectorAll('[data-cor32-gear-sale]').forEach(b=>b.onclick=()=>cor32SellGear(b.dataset.cor32GearSale));
}
function buy(id){if(!requireFresh()||state.pending||state.event!=='E003')return;const item=ITEM_MAP[id];if(!item||!SHOP_IDS.includes(id))return;if(id==='IT-C05'&&(state.flags.renameAcquired||state.flags.renameUsed||state.inventory.some(i=>i.id==='IT-C05'))){notify('이 증서는 한 생애에 한 번만 마련할 수 있습니다.');return;}if(state.gold<item.price){notify('금화가 부족합니다.');return;}state.gold-=item.price;if(id==='IT-C05')state.flags.renameAcquired=true;const instance=newInstance(id,item.kind==='gear');state.inventory.push(instance);logText('['+item.name+'] 물품 구매: '+item.price+'G');commit();sound('click');renderGame();}
function itemDetailsData(base,inst){if(!base)return [];
 const rows=[['분류',base.kind==='gear'?(LABEL[base.slot==='ring'?'ring1':base.slot]||'장비'):base.kind==='consumable'?'소모품':base.kind==='rename'?'개명 문서':base.kind==='material'?'판매 가능한 재료':'사건 물품'],['희귀도',base.rarity||'일반'],['설명',base.desc||''],['기본 가격',base.price+' G']];
 if(base.stat)rows.push(['장착 효과',LABEL[base.stat]+' +'+((base.bonus||0)*5+(inst?.variance||0))+'점 (동일 능력치 장비 효과 합산 최대 +12점)']);
 const legacy=cor20LegacyPrefix(inst);if(legacy)rows.push(['구버전 접두 효과',legacy.name+' · '+LABEL[legacy.stat]+' +5점']);
 for(const a of cor20Affixes(inst)){const effects=[];if(a.stat)effects.push(LABEL[a.stat]+' '+(a.points>0?'+':'')+a.points+'점');if(a.strike)effects.push('특수 눈에서 공격 피해 '+(a.strike>0?'+1':'-1'));if(a.element)effects.push('속성: '+(a.element==='fire'?'잔불':'미지'));if(a.resist)effects.push(({burn:'화염',venom:'독',frost:'냉기'}[a.resist]||a.resist)+' 피해 최초 1회 -1');rows.push(['수식어 · '+a.name,effects.join(' · ')]);}
 if(base.traits?.resist)rows.push(['고유 효과',({burn:'화염',venom:'독',frost:'냉기'}[base.traits.resist]||base.traits.resist)+' 피해 최초 1회 -1']);
 if(base.heal)rows.push(['사용 효과','체력 '+base.heal+' 회복']);if(base.kind==='gear'&&base.slot==='amulet')rows.push(['착용 부위','장신구: 목걸이·펜던트·부적 등을 포함']);return rows;}

function openItemDetailsById(id,uid=null){const base=ITEM_MAP[id];if(!base)return;const inst=uid?state?.inventory.find(x=>x.uid===uid):null;const dlg=$('item-detail-dialog');$('item-detail-title').textContent=inst?itemLabel(inst):base.name;$('item-detail-body').innerHTML=itemDetailsData(base,inst).map(([a,b])=>'<div><b>'+escapeHTML(a)+'</b><p>'+escapeHTML(b)+'</p></div>').join('');dlg.showModal();}
function itemLabel(inst){const base=ITEM_MAP[inst.id];if(!base)return inst.id;const pre=COR20_PREFIXES.find(x=>x.id===inst.affixPrefix),post=COR20_SUFFIXES.find(x=>x.id===inst.affixSuffix),old=cor20LegacyPrefix(inst);return (pre?pre.name+' ':old?old.name+' ':'')+base.name+(post?' · '+post.name:'');}
function formatItem(inst){const b=ITEM_MAP[inst.id];if(!b)return inst.id;const list=[b.desc];if(b.stat)list.push(LABEL[b.stat]+' +'+((b.bonus||0)*5+(inst.variance||0)));for(const a of cor20Affixes(inst)){if(a.stat)list.push(LABEL[a.stat]+' '+(a.points>0?'+':'')+a.points);if(a.resist)list.push('저항: '+({burn:'화염',venom:'독',frost:'냉기'}[a.resist]||a.resist));if(a.strike)list.push('특수 공격 '+(a.strike>0?'+':'')+a.strike);}if(b.traits?.resist)list.push('고유 저항: '+({burn:'화염',venom:'독',frost:'냉기'}[b.traits.resist]||b.traits.resist));if(b.heal)list.push('HP +'+b.heal);return list.filter(Boolean).join(' · ');}

const EXTRA_STORY={
 E001:'관문 앞의 사람들은 저마다 다른 이유로 서두른다. 옷깃이 헤어진 노인은 날이 어두워지기 전에 여관에 들어가고 싶어 하고, 경비대의 젊은 병사는 줄 끝까지 서류를 확인해야 한다. 누군가의 작은 지연이 다른 사람에게는 하루치 품삯만큼 값지다.\n\n마레나가 당신을 바라본다. 도움을 청하는 눈빛처럼 보이지만, 사실은 단지 주변의 누군가가 이 상황을 보고 있다는 사실에 매달리는 것일지도 모른다. 테론 역시 사람들의 시선을 느끼는 듯 손가락으로 인장 가장자리를 천천히 문지른다.',
 E002:'여관의 한쪽에서는 수저가 그릇에 부딪히는 소리가 난다. 누구도 관문의 이야기를 정확히 알지는 못하지만, 모두가 자신이 들은 이야기를 조금씩 보태고 있다. 다친 말, 늦은 세금, 길을 잃은 짐꾼의 소식이 뒤섞여 오늘의 왕도를 만든다.\n\n타비아는 당신의 앞에 물잔을 내려놓는다. “여기서는 아무도 진실만 이야기하지 않아요. 그렇다고 전부 거짓인 것도 아니고요.”',
 E003:'물건을 구경하는 척하며 장터를 걷다 보면 물품을 사는 사람보다 값을 따지는 사람이 더 오래 머문다는 걸 알게 된다. 손끝으로 천의 두께를 살피는 노파, 녹슨 못 한 상자를 앞에 두고 흥정을 벌이는 수레꾼, 몰래 가격표를 고치는 어린 견습생.\n\n마레나의 마차는 시장을 지나갔지만, 그 뒤에 남은 소문까지 함께 떠나지는 못했다. 당신의 수중에 남은 금화가 많지 않다는 사실도 그제야 선명해진다.',
 E004:'기록실은 군데군데 책등이 부서진 장부로 가득하다. 한 번 쓰이고 아무도 다시 찾지 않은 기록들도, 누군가의 생계를 좌우하는 계약서들도 똑같은 먼지 아래 놓여 있다.\n\n리안은 서류를 다루는 데 조심스럽다. “잘못된 한 줄 때문에 화가 나는 사람이 있죠. 하지만 맞는 한 줄을 지우면 그 사람의 삶이 지워지기도 해요.” 그는 누구를 편들기 전에 적힌 날짜부터 확인한다.',
 E005:'빈 들판에는 바람이 낮게 깔린다. 왕도의 성벽은 멀리서 보면 웅장하지만, 이곳 사람들에게 중요한 것은 내일 아침 헛간 지붕이 비를 막아 줄지다.\n\n농부는 나무토막에 금이 간 자리를 보여준다. 그는 대단한 보상을 약속하지 않는다. 단지 일을 마친 뒤 따뜻한 수프를 함께 먹을 수 있다고 말할 뿐이다.',
 E006:'길이 갈라지는 자리에는 이전 여행자들이 세워 둔 이정표가 있다. 몇 글자는 빗물에 씻겨 나갔고, 화살표 하나는 누군가 거꾸로 돌려놓았다. 다리가 있는 길은 돌아가야 하지만, 누군가 자주 다니는 흔적이 보인다.\n\n숲 쪽에서는 말굽이 젖은 흙을 밟는 소리가 잠시 들렸다가 끊긴다. 서두르면 목적지에 빨리 닿을 수 있다. 그러나 빠른 길이 늘 좋은 길인지는 아직 알 수 없다.',
 E007:'몽둥이를 든 사람의 눈 밑에는 잠을 제대로 자지 못한 듯한 그늘이 있다. 다른 한 사람은 손을 소매 안에 감춘 채 도망갈 방향을 살핀다. 이들이 얼마나 오래 이런 짓을 해 왔는지는 모른다.\n\n당신은 발밑의 흙이 미끄럽다는 것을 느낀다. 한 번 잘못 움직이면 바로 넘어질지도 모른다. 그렇다고 무작정 싸울 필요는 없다. 말과 발걸음 역시 이 상황에서 쓸 수 있는 무기다.',
 E008:'다리 위에서 아래를 내려다보면 흰 포말이 깨진 나무 기둥을 두드리고 있다. 오래된 못들은 붉게 녹슬었고, 누군가 걷다가 떨어뜨렸을 법한 작은 동전이 틈새에 끼어 있다.\n\n보따리는 손을 뻗으면 닿을 듯하다. 하지만 발밑의 나무가 얼마나 버틸지는 아무도 장담할 수 없다.',
 E009:'야영지는 임시로 모인 사람들의 작은 마을이다. 내일이면 서로 흩어질 이들이지만, 오늘 밤만큼은 불을 나누고 말을 섞는다. 아이는 낯선 노래를 따라 부르고, 늙은 짐꾼은 젖은 신발을 불 가까이 말린다.\n\n타비아의 심부름꾼은 아무 대가도 요구하지 않는다. 다만 여관 주인에게 당신이 무사히 지나갔다고 전해 달라고 부탁한다.',
 E010:'약방 창틀에는 말려 놓은 잎과 작은 약병이 줄지어 있다. 침대 너머의 얕은 기침 소리에 사람들은 말을 낮춘다. 몇몇 가족은 밤새 자리를 지켰고, 누구도 누군가를 탓할 기력이 남아 있지 않다.\n\n당신은 마레나가 왜 그렇게 관문에서 서둘렀는지 조금은 이해하게 된다. 그가 옳았는지, 서류를 건너뛰어도 되었는지는 여전히 간단하게 말할 수 없다.',
 E011:'장원으로 이어지는 복도에는 한때 이곳을 지켰던 이들의 초상 대신 수확표와 통행료 공지가 걸려 있다. 사람들의 이름은 작게 적혀 있고, 숫자는 큼지막하다.\n\n베른트는 당신에게 의자를 권하면서도 서류에서는 눈을 떼지 않는다. “누군가는 책임을 져야겠지. 그런데 그 책임을 누구에게 지울지 정하는 순간, 모든 사람이 입을 다물더군.”',
 E012:'계절이 바뀌는 동안 왕도는 크게 달라지지 않았다. 관문의 줄은 여전하고, 여관의 수프는 여전히 따뜻하다. 그러나 당신이 지나간 곳의 몇 사람은 지금도 다른 선택을 할 수 있었는지 생각할 것이다.\n\n소문이 모두 진실일 수는 없다. 그렇지만 살아 있는 사람이 남긴 흔적이 언제나 정확한 글자로 기록되는 것도 아니다. 어느 삶의 결말을 골랐든, 당신은 그곳까지 걸어왔다.'
};
const EXTRA_OUTCOME={
 E001:{ok:'테론은 기록을 다시 접으며 당신의 얼굴을 한번 더 살핀다. 줄에서 기다리던 사람들은 결과를 알기도 전에 다음 이야깃거리를 찾기 시작한다.',no:'마레나의 눈빛이 잠시 흔들린다. 누가 옳았는지보다 다음에 무엇을 해야 하는지가 더 급해 보인다.'},
 E002:{ok:'타비아는 당신이 나서려는 방향을 듣고 작은 충고 한마디를 보탠다. 여관을 떠나는 순간 방 안의 소음이 멀어진다.',no:'누군가 문을 닫으며 새로운 소문을 들려주지만, 당신의 마음에는 아직 다른 생각이 남아 있다.'},
 E003:{ok:'시장 사람들은 잠시 당신을 바라본다. 이후에는 물건을 나르고 값을 부르는 일상의 소란으로 돌아간다.',no:'어른들이 장터의 끝에서 가격을 두고 실랑이를 벌이는 동안, 당신은 손에 남은 단서가 너무 적다는 사실을 깨닫는다.'},
 E004:{ok:'리안은 고개를 끄덕이고 작은 종이에 확인한 사실을 옮겨 적는다. 기록이 누군가를 구할지 아직은 알 수 없다.',no:'서기관은 낡은 장부를 제자리에 끼운다. 종이 냄새가 남았지만 분명한 답은 남지 않았다.'},
 E005:{ok:'농부들은 당신에게 고맙다는 인사를 한다. 큰 성취는 아닐지 몰라도 오늘 저녁 이곳에서는 누구의 일손이 하나 덜 고단해졌다.',no:'손끝에 흙과 마른 풀 냄새가 남는다. 농부는 미안해하면서도 내일 다시 일을 시작해야 한다고 말한다.'},
 E006:{ok:'당신이 알아낸 단서가 언젠가 도움이 될지는 모르지만, 지금 길 위에서는 선택할 시간이 많지 않다.',no:'어둠이 한층 짙어진다. 발자국을 되짚어도 방금 놓친 순간은 돌아오지 않는다.'},
 E008:{ok:'얻은 것은 작지만 배낭의 무게가 조금 달라졌다. 물소리는 여전히 크고 다리의 난간은 차갑다.',no:'급히 다리 위로 올라오자 손바닥에 물기가 남았다. 위험을 모두 감수할 필요는 없다는 생각이 든다.'},
 E009:{ok:'불길이 잠깐 높아지자 맞은편 사람의 얼굴도 선명해진다. 잠시나마 같은 길을 걷는 동료가 된 느낌이 든다.',no:'작은 실패가 밤의 온기까지 빼앗아 가진 않는다. 당신은 조용히 다음 목적지를 생각한다.'},
 E010:{ok:'약방의 긴장감이 조금 누그러진다. 누군가 당신의 이름을 묻지만 당신이 답하기도 전에 다음 환자를 부르는 소리가 들린다.',no:'피로와 걱정이 뒤엉킨 밤이다. 아무도 크게 위로할 말을 찾지 못하지만 사람들은 다시 손을 움직인다.'},
 E011:{ok:'베른트는 며칠 후 다시 확인할 사항을 정리한다. 당장의 판결은 아니지만 적어도 묻혔던 문제가 종이 위로 올라왔다.',no:'사람들의 기대만큼 명쾌한 답이 나오지는 않았다. 그럼에도 장원은 내일 아침 또 일을 시작할 것이다.'},
 E012:{ok:'앞으로의 삶이 완벽할 수는 없어도, 이 선택을 통해 당신은 다음 날의 방향을 정했다.',no:'뜻한 만큼 높이 오르지는 못했지만 길은 한 번의 실패로 끝나지 않는다. 당신은 다른 방식으로 삶을 이어갈 수 있다.'}
};

function cor11Reaction(id){if(!state)return '';let f=state.flags||{};
 const joined=[];
 if(id==='A211'){
   if(f.aRestoreRaut)joined.push('마레나는 라우트의 이름이 공식 기록에 돌아왔다는 사실을 아직도 낯설어한다. 그가 어디 있는지는 모르지만, 없는 사람 취급받지 않는 것이 첫걸음이라고 말한다.');
   if(f.aSupplyGuarantee)joined.push('베른트가 서명한 임시 공급 보증서는 마차의 맨 앞칸에 보관되어 있다. 적어도 며칠 동안은 공급이 멈추지 않을 것이다.');
 }
 if(id==='B207'){
   if(f.B205Done)joined.push('엘스는 가족의 이름이 적힌 쪽을 다시 펼쳐 놓았다. 불리한 사실도 숨기지 않기로 한 그날의 결심을 지키려는 듯하다.');
   if(f.B303Resolved)joined.push('물레방앗간에서 나눠 가진 물 사용 기록을 증언으로 제출할 수 있게 되었다. 작은 합의가 큰 법정의 질문을 바꾸고 있다.');
 }
 if(id==='C207'){
   if(f.C205Done)joined.push('타스린은 이제 날짜를 묻는 질문 앞에서 도망가지 않는다. 그가 어렵게 털어놓은 시간의 공백이 장부의 지워진 칸과 맞물린다.');
   if(f.C313Resolved)joined.push('라헤나가 모아 둔 두 번째 봉화의 목격담 덕분에 보급소의 공식 설명이 전부가 아닐 수 있다는 의심이 생겼다.');
 }
 return joined.length?'\n\n'+joined.join('\n\n'):'';
}
function cor11Consequences(){if(!state)return '';const f=state.flags||{},notes=[];
 if(state.route==='A'){
  if(f.aRestoreRaut)notes.push('지워졌던 동업자 라우트의 이름이 다시 장부에 올랐다. 그를 찾을지는 남은 사람들의 몫이다.');
  if(f.aSupplyGuarantee)notes.push('당신이 협상한 운송 보증서 때문에 약품 마차들은 적어도 이번 계절에는 길을 멈추지 않았다.');
  if(f.aMedicineLedger)notes.push('약방과 상단의 서로 다른 장부를 대조한 기록이 뒤늦게 작은 조사의 출발점이 되었다.');
  if(f.A303Resolved)notes.push('나디아가 만든 약 한 솥은 큰 상단의 약품 못지않게 사람들에게 기억되었다.');
  if(f.A313Resolved)notes.push('도적 창고는 완전한 선행의 장소로 바뀌지 못했지만, 적어도 멀리 가는 여행자가 물을 얻을 수 있는 쉼터가 되었다.');
 }else if(state.route==='B'){
  if(f.B203Done||f.B204Done)notes.push('도린과 함께 남긴 다리와 물길의 기록은 뒤늦게 공사비를 조사하는 사람들에게 중요한 단서가 되었다.');
  if(f.B303Resolved)notes.push('물레방앗간과 농부가 합의한 작은 물 사용 기록은 이 도시에서 계약이 무엇을 위해 필요한지 다시 묻게 했다.');
  if(f.B313Resolved)notes.push('아린의 여관은 아직 빚을 갚아야 하지만, 이제 혼자 서류를 읽는 사람은 아니다.');
 }else if(state.route==='C'){
  if(f.C205Done)notes.push('타스린의 침묵은 일부 풀렸다. 그가 밝힌 이야기는 진실의 전부가 아니어도 다른 증언과 함께 남았다.');
  if(f.C303Resolved)notes.push('베라의 양치기 마을은 긴 겨울을 앞두고도 작은 식탁을 지킬 수 있었다.');
  if(f.C313Resolved)notes.push('정찰대의 이름 옆에는 가족들이 기억한 작은 이야기들도 덧붙었다.');
 }
 return notes.join(' ');
}
/* COR v0.0.198 — original first-decision consequences, prose only. */
/* COR v0.0.199 — reflect an unresolved opening attempt without inventing success. */
function cor199OpeningSetback(id){
 if(!state?.cor146?.story||!state?.flags)return '';
 const spec={
  'A-seed':{flags:['cor148SeedCount','cor148SeedPeople'],mid:'A771',ends:['A775','A776'],
    middle:'첫 확인만으로는 종자 수량과 농가의 사정을 모두 확정하지 못했다. 창고지기는 서둘러 봉인을 열지 않고, 상인과 주민이 지켜보는 앞에서 다시 수량을 확인하기로 했다.',
    last:'처음에는 창고의 사정을 충분히 알아내지 못했다. 그 빈틈을 이후의 배분과 기록에서 어떻게 보완했는지가 다음 계절의 기준으로 남았다.'},
  'A-field':{flags:['cor149ATracks','cor149AGuard'],mid:'A791',ends:['A795','A796'],
    middle:'첫 조사와 순찰 준비에는 놓친 구간이 남았다. 목동은 가축을 무턱대고 몰아가지 않고, 사람들에게 실제로 지킬 울타리부터 다시 확인해 달라고 했다.',
    last:'첫날 놓친 흔적과 순찰 구간은 손실을 감추는 이유가 되지 못했다. 다음 경계를 정할 때는 그 빈틈도 기록에 함께 남겼다.'},
  'B-song':{flags:['cor149BVoices','cor149BStage'],mid:'B801',ends:['B805','B806'],
    middle:'첫 연습과 무대 준비는 계획만큼 매끄럽지 않았다. 악사들은 오늘 바로 공연할 수 있다고 꾸미지 않고, 안전하게 설 자리와 서로 맞출 박자를 다시 살폈다.',
    last:'첫 준비에서 어긋난 부분은 마지막 공연까지 확인해야 할 약속으로 남았다. 다음 무대를 열려면 그 시행착오를 감출 수는 없었다.'},
  'C-trade':{flags:['cor146SupplyProof','cor146SupplyPeople'],mid:'C711',ends:['C715','C716'],
    middle:'첫 확인에서 납기와 산길 사정을 충분히 맞춰 보지 못했다. 상인과 짐꾼은 계약서의 날짜와 실제로 수레가 지나갈 길을 다시 대조했다.',
    last:'처음의 수량·일정 확인에는 빈틈이 있었다. 다음 계약에서는 그 지연 위험도 장부에 적어 같은 착오를 되풀이하지 않게 했다.'},
  'C-relief':{flags:['cor146ReliefKnowledge','cor146ReliefTrust'],mid:'C721',ends:['C725','C726'],
    middle:'첫 기록과 면담만으로는 모든 환자의 처치와 돌봄 순서를 정할 수 없었다. 쉼터 담당자는 모르는 부분을 남겨 두고, 더 잘 아는 사람의 도움을 구했다.',
    last:'첫날 확인하지 못했던 약품과 돌봄 사정은 빠진 정보로 따로 남겼다. 모르는 것을 아는 척하지 않았다는 점도 다음 근무자에게 필요한 기록이었다.'},
  'C-civic':{flags:['cor146CivicProof','cor146CivicTrust'],mid:'C731',ends:['C735','C736'],
    middle:'첫 확인에서 보완할 문서와 아직 듣지 못한 사정이 남았다. 서기는 당사자에게 다시 묻기 전에는 그 빈칸을 사실로 적지 않기로 했다.',
    last:'첫날 남은 미확인 항목을 섣불리 잘못으로 단정하지 않았다. 이후 확인된 사실과 당사자가 동의한 범위만 기록으로 남겼다.'}
 }[state.cor146.story];
 if(!spec||spec.flags.some(k=>!!state.flags[k]))return '';
 if(id===spec.mid)return '\n\n'+spec.middle;
 if(spec.ends.includes(id))return '\n\n'+spec.last;
 return '';
}

function cor198Narrative(id){
 if(!state||!state.flags)return '';
 const f=state.flags;
 const links={
  'A771':[
   ['cor148SeedCount','창고지기는 당신이 다시 세어 표시한 자루 수를 짚었다. “이것이 먹을 몫이고, 이쪽이 다음 봄에 뿌릴 몫이군요.” 상인은 먼저 그 구분부터 확인해야 했다.'],
   ['cor148SeedPeople','먼저 도움을 청했던 집들의 사정을 적어 둔 덕에, 창고 앞의 줄은 모두 같은 형편이 아니라는 사실이 드러났다. 배분에 앞서 그 차이를 설명해야 했다.']],
  'A791':[
   ['cor149ATracks','사냥꾼은 당신이 비교해 둔 울타리의 손상과 발자국을 다시 살폈다. “적어도 확인하지 못한 괴물을 쫓아 산으로 올라갈 필요는 없겠군요.”'],
   ['cor149AGuard','목동은 당신이 모아 둔 사람들의 순찰 순서를 펼쳤다. “사냥에 나갈 사람과 가축 곁에 남을 사람을 이제는 구분할 수 있겠어요.”']],
  'B801':[
   ['cor149BVoices','악사는 당신이 들었던 선원과 관객의 부탁을 전했다. “누군가가 원하는 곡이라는 것과 우리가 연주할 수 있는 곡이라는 건 다르지요.” 그 차이를 두고 다시 합주가 시작됐다.'],
   ['cor149BStage','무대 일을 맡은 사람은 당신이 확보한 마른 판자를 발끝으로 두드렸다. “적어도 오늘은 악기를 놓을 자리가 있겠군요.” 하지만 자재가 생겼다고 서로 다른 박자까지 저절로 맞지는 않았다.']],
  'C711':[
   ['cor146SupplyProof','동료는 당신이 대조한 납품 수량과 기한을 상인의 제안 옆에 나란히 놓았다. “값을 더 받더라도 약속한 벌수가 모자라면 계약은 깨집니다.”'],
   ['cor146SupplyPeople','짐꾼은 당신에게 알려 준 산길의 위험 구간을 다시 짚었다. “외투를 더 팔자고 수레를 무겁게 만들면, 이 고개부터 넘어야 합니다.”']],
  'C721':[
   ['cor146ReliefKnowledge','쉼터 담당자는 당신이 적어 둔 약품의 상태와 쓰임을 확인했다. “우선 누구에게 필요한지 살피되, 모르는 치료를 아는 척하지는 맙시다.”'],
   ['cor146ReliefTrust','피난민 한 사람이 당신에게 말했던 돌봄 사정을 다시 설명했다. 환자의 수만 세어서는 누가 혼자 남아 있는지 알 수 없었다.']],
  'C731':[
   ['cor146CivicProof','서기는 당신이 귀환자의 동의를 얻어 확인한 자료만 펼쳐 보았다. “신원 확인에 필요한 것과 사람들 앞에 읽을 내용은 구분하겠습니다.”'],
   ['cor146CivicTrust','귀환자는 당신이 먼저 물었던 공개 가능 범위를 다시 확인했다. “확인은 받겠습니다. 그렇다고 모두에게 제 지난날을 설명한다는 뜻은 아닙니다.”']]
 };
 const closure={
  'A775':'남겨 둔 봄 파종분의 수량표는 다음 담당자가 같은 자루를 두 번 세지 않게 하는 출발점이 됐다.',
  'A776':'처음 다시 잰 자루 수는 부족분을 없애지는 못했지만, 다음에 무엇을 빌려야 하는지 밝히는 근거가 됐다.',
  'A795':'첫날 비교한 흔적 덕에 순찰자들은 막연한 소문보다 실제 발자국을 먼저 살피게 됐다.',
  'A796':'처음 남겨 둔 흔적은 가축의 손실을 되돌리지 못했지만 다음 목책을 세울 자리를 고르는 데 남았다.',
  'B805':'관객과 악사의 목소리를 구분해 들었던 일은 다음 합주에서 무엇을 지키고 바꿀지 의논할 기준이 됐다.',
  'B806':'처음 들었던 관객과 악사의 요구는 서로 달랐다. 그 차이를 적어 둔 덕에 다음 연습의 논점이 남았다.',
  'C715':'첫 계약에서 대조했던 수량과 납기표는 다음 겨울의 주문을 받을 때도 다시 펼쳐졌다.',
  'C716':'처음 기록한 수량과 기한은 남은 손실을 숨기지 않고 새 계약을 시작하기 위한 자료가 됐다.',
  'C725':'처음 정리했던 약품 상태표는 쉼터가 다음 겨울을 준비할 때도 참고할 기록으로 남았다.',
  'C726':'처음 남긴 약품 기록은 쉼터를 상설로 만들지는 못했지만, 어떤 재료가 부족했는지 되짚는 데 쓰였다.',
  'C735':'처음 동의받아 확인한 자료는 지원을 마친 뒤에도 무단 공개하지 않고 담당 기록으로 남았다.',
  'C736':'동의를 받아 확인했던 자료가 모든 빈칸을 메우지는 못했다. 그래도 무엇을 확인했고 무엇이 미정인지 구분하는 기록은 남았다.'
 };
 // At a later scene, react only when the relevant choice actually succeeded.
 const found=(links[id]||[]).find(([flag])=>f[flag]);
 if(found)return '\n\n'+found[1];
 const openingSetback=cor199OpeningSetback(id);
 if(openingSetback)return openingSetback;
 // Ending references are chosen by first-decision flags, not guessed from route alone.
 const endingKey={
  'A775':['cor148SeedCount','cor148SeedPeople'], 'A776':['cor148SeedCount','cor148SeedPeople'],
  'A795':['cor149ATracks','cor149AGuard'], 'A796':['cor149ATracks','cor149AGuard'],
  'B805':['cor149BVoices','cor149BStage'], 'B806':['cor149BVoices','cor149BStage'],
  'C715':['cor146SupplyProof','cor146SupplyPeople'], 'C716':['cor146SupplyProof','cor146SupplyPeople'],
  'C725':['cor146ReliefKnowledge','cor146ReliefTrust'], 'C726':['cor146ReliefKnowledge','cor146ReliefTrust'],
  'C735':['cor146CivicProof','cor146CivicTrust'], 'C736':['cor146CivicProof','cor146CivicTrust']
 };
 if(!closure[id]||!endingKey[id]?.some(k=>f[k]))return '';
 // Prefer direct, grounded later consequences for both opening approaches.
 const alternative={
  'A775': '처음 찾아갔던 집들의 배급 사정은 다음 수확의 분배표에 함께 남았다.',
  'A776': '처음 들었던 집들의 식량 사정은 완전한 해법을 주지 못했지만, 다음 배급에서 누구를 먼저 찾아야 할지 알려 주었다.',
  'A795': '첫날 정했던 순찰 순서는 다음 밤에도 목동들이 서로를 찾아갈 때 참고할 약속이 됐다.',
  'A796': '첫날 모아 둔 순찰조는 손실을 막지 못한 곳까지 기록하며 다음 밤에는 사람을 혼자 남겨 두지 않기로 했다.',
  'B805': '당신이 마련한 임시 무대는 공연이 끝난 뒤 다시 자재 창고로 돌아갔다. 악단은 다음에도 손을 빌릴 사람을 알게 됐다.',
  'B806': '처음 확보한 무대 자재는 마지막까지 쓸 수 있었지만, 연습의 균열까지 막지는 못했다.',
  'C715': '처음 들었던 짐꾼들의 산길 정보는 다음 겨울의 수송 일정에 반영됐다.',
  'C716': '처음 들었던 짐꾼들의 경고는 수송이 늦어진 이유와 다음에 피할 길을 되짚는 데 남았다.',
  'C725': '처음 만난 피난민들이 전한 사정은 다음 겨울에 혼자 남을 사람을 살필 때도 기준이 됐다.',
  'C726': '처음 들었던 피난민들의 돌봄 사정은 쉼터가 문을 닫을 때 누구에게 다른 도움을 연결할지 알려 주었다.',
  'C735': '귀환자가 처음부터 정한 공개 범위는 마지막까지 다른 사람의 호기심보다 우선됐다.',
  'C736': '귀환자가 원치 않는 공개를 피하려던 첫 약속은 처리 지연 속에서도 다시 확인해야 할 원칙으로 남았다.'
 };
 const direct=endingKey[id][0];
 return '\n\n'+(f[direct]?closure[id]:alternative[id]);
}

function eventNarrative(ev){const daily=cor105Narrative(ev);if(daily!==null)return daily;let suffix='';if(ev.id==='E002'){if(state.flags.documents)suffix='\n\n타비아가 당신을 알아본다. “관문 허가서의 잘못을 찾아냈다면서요? 리안이 관련 기록을 맡고 있을 거예요.”';else if(state.flags.escort)suffix='\n\n타비아가 속삭인다. “그 마차가 결국 약을 실은 채 검사 대기소에 들어갔다지요. 아직도 길을 걱정하더군요.”';else if(state.flags.bystander)suffix='\n\n타비아가 웃는다. “당신은 관문의 소란을 그냥 지나쳤군요. 여기는 관여하지 않기로 하는 것도 선택이지요.”';else if((state.reputation.guard||0)<0)suffix='\n\n타비아가 낮게 말한다. “경비대와 다퉜다고 들었어요. 성문 근처에서는 조심하세요.”';}if(ev.id==='E002')suffix+='\n\n타비아는 작은 수첩을 가리킨다. “듣고 본 이야기는 잊히기 쉬워요. 당신이 지나온 길을 남겨 두세요.” 여정 중에는 일지에서 지난 일을 다시 읽을 수 있다.';if(ev.id==='E006')suffix+='\n\n낯선 길에 오르기 전, 당신은 허리춤의 가방과 장비를 한번 더 확인한다. 가진 물건을 어떻게 쓰느냐도 살아남는 기술이다.';if(ev.id==='E010'&&state.flags.promiseMarena)suffix='\n\n당신은 약품이 도착했는지 확인하겠다는 약속을 떠올린다.';if(ev.id==='E011'){if(state.flags.ledger)suffix='\n\n당신에게는 기록에서 찾아낸 의심스러운 거래 내역이 있다.';else suffix='\n\n하지만 아직 결정적인 문서 증거는 확보하지 못했다.';}if(ev.id==='E020'&&state.rumors.length)suffix='\n\n길드에서 적어 둔 최근 소문이 골목까지 전해졌다. “'+state.rumors.at(-1)+'.”';if(ev.id==='E011'&&state.flags.rumorClarified)suffix+='\n\n베른트는 당신의 이름을 알고 있었다. 그러나 사실 확인을 먼저 하겠다는 뜻이 전해졌는지 그의 태도는 처음보다 덜 날카롭다.';if(ev.id==='E012'&&state.rumors.length)suffix='\n\n당신에 관한 작은 소문도 남았다. “'+state.rumors.at(-1)+'.”';const origin=ORIGINS.find(o=>o.id===state.origin);let originNote='';if(ev.id==='E001'){originNote={squire:'\n\n당신은 훈련장에서 배운 경비 절차가 떠오른다. 무턱대고 움직이면 테론의 직무를 무너뜨릴 수 있다.',fallen:'\n\n당신은 어릴 적 보았던 인장 문양을 떠올린다. 옛 가문의 이름은 이제 아무 효력이 없지만 서류의 무게만은 기억한다.',scholar:'\n\n낡은 인장의 테두리에는 오래된 필법이 남아 있다. 기록 속에서 본 문양과 닮아 보인다.',merchant:'\n\n물품을 운송하는 상인에게 인장의 하루 차이는 단순한 숫자가 아니라 계약 전체를 뒤집을 수 있는 문제다.'}[origin?.id]||'';}return ev.text+'\n\n'+(EXTRA_STORY[ev.id]||'')+originNote+suffix+cor11Reaction(ev.id)+cor14Narrative(ev.id)+cor198Narrative(ev.id);}
function prepareRoll(kind,value){if(!requireFresh()||state.pending||state.queuedRoll||rolling)return;if(pref.autoRoll!==false){if(kind==='combat')combatAct(value);else applyChoice(value);if(state?.pending?.roll)animateRoll(state.pending.roll);window.scrollTo({top:0,behavior:'instant'});return;}state.queuedRoll={kind,value,event:state.event};commit();renderGame();window.scrollTo(0,0);}
function cancelRoll(){if(!requireFresh()||!state.queuedRoll)return;state.queuedRoll=null;commit();renderGame();}
function rollPrepared(){if(!requireFresh()||!state.queuedRoll||rolling)return;const queued=state.queuedRoll;state.queuedRoll=null;if(queued.event!==state.event){commit();renderGame();return;}if(queued.kind==='combat')combatAct(queued.value);else applyChoice(queued.value);if(state?.pending?.roll)animateRoll(state.pending.roll);window.scrollTo({top:0,behavior:'instant'});}
function dicePreview(stat,diff){const val=effectiveStat(stat),pct=randChance(stat,diff).pct,target=7+diff;return '<div class="dice-brief"><b>'+LABEL[stat]+' '+actualStat(stat)+'/100 ('+statRank(actualStat(stat))+') · 성공 확률 '+pct+'%</b><p>두 주사위의 <b>눈을 더한 값</b>에 능력 보정을 더해, 목표치 <b>'+target+'</b> 이상이면 성공해요.</p><p class="small">4면체 + 6면체 + 능력 보정 <b>+'+val+'</b> ≥ 목표치 <b>'+target+'</b></p><p class="tiny">능력치의 10점 미만 잔여 숙련은 1점 차이로 실패할 상황에서 일정 확률로 +1을 제공합니다. 발동 시 결과 화면에 표시합니다. 성공 후 개별 주사위 눈은 일부 보상의 차이에만 영향을 줍니다.</p></div>';}

function diePips(n, polygon){
 // Established seven-position pip lattice, mapped through a quadrilateral projection.
 const points={1:[[.5,.5]],2:[[.25,.25],[.75,.75]],3:[[.25,.25],[.5,.5],[.75,.75]],
 4:[[.25,.25],[.75,.25],[.25,.75],[.75,.75]],
 5:[[.25,.25],[.75,.25],[.5,.5],[.25,.75],[.75,.75]],
 6:[[.24,.22],[.76,.22],[.24,.5],[.76,.5],[.24,.78],[.76,.78]]};
 const q=polygon;return (points[n]||points[1]).map(([u,v])=>{
  const x=(1-v)*((1-u)*q[0][0]+u*q[1][0])+v*((1-u)*q[3][0]+u*q[2][0]);
  const y=(1-v)*((1-u)*q[0][1]+u*q[1][1])+v*((1-u)*q[3][1]+u*q[2][1]);
  return '<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="3.35" fill="#342f24"/>';
 }).join('');
}
