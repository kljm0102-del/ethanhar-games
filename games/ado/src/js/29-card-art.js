const __module28=(()=>{
const {ALL_CARDS}=ADO_CARDS;
const {CARD_ELEMENTS,ELEMENTS}=__module8;
const TONES={neutral:'#90989b',fire:'#bb7964',ice:'#82acbe',earth:'#b1956c',metal:'#98a4b7',nature:'#8fa278',wood:'#70a79a',light:'#c5b47f',shadow:'#996f89',arcane:'#9988bb'};
function cardTheme(id){let c=ALL_CARDS[id],element=CARD_ELEMENTS[id]||'neutral',role=c.curse?'curse':c.block?'guard':c.draw||c.nextDraw?'draw':c.heal?'heal':c.tune||c.reduce||c.gainDice||c.nextDice?'tune':'attack';let labels={curse:'저주',guard:'방어',draw:'카드 뽑기',heal:'회복',tune:'조율',attack:'공격'}[role];return {element,tone:TONES[element],role,label:c.block&&(c.draw||c.nextDraw)?'방어·뽑기':labels,elementName:ELEMENTS[element].name};}
function particle(name,withFinal,withoutFinal){let code=String(name).trim().slice(-1).charCodeAt(0)-0xac00;return name+(code>=0&&code<11172&&code%28!==0?withFinal:withoutFinal);}
function pick(list,n){return list[Math.abs(n)%list.length];}
const ATTACKS={neutral:['응축한 마력을 쏘았다','마력탄을 날렸다','정면으로 마력을 밀어 넣었다'],fire:['불길을 뿜어냈다','타오르는 불꽃을 던졌다','붉은 화염을 쏘아 보냈다'],ice:['날카로운 서리를 날렸다','얼음 파편을 쏘았다','냉기를 응축해 내질렀다'],earth:['솟구친 석편을 날렸다','단단한 결정으로 내리쳤다','바위의 힘을 실어 타격했다'],metal:['은빛 칼날을 날렸다','금속의 파편을 쏘았다','날 선 금속의 고리를 던졌다'],nature:['가시덩굴을 뻗었다','뿌리를 솟구치게 했다','휘어진 가지로 후려쳤다'],wood:['휘감기는 잎날을 날렸다','생명의 힘을 실어 내질렀다','뻗어 나가는 뿌리로 타격했다'],light:['눈부신 빛을 쏘았다','빛줄기를 곧게 뻗었다','모은 광채를 터뜨렸다'],shadow:['짙은 그림자를 내질렀다','어두운 마력을 쏘았다','검은 마력의 창을 날렸다'],arcane:['비전의 빛을 쏘았다','응축한 비전을 터뜨렸다','빛나는 마법진에서 마력을 쏘았다']};
function narrative(entry,r,actor){let e=entry.event,n=(entry.serial||0)+(entry.turn||0)*7+(r.seed||0),enemy=r.combat.enemy.name,subject=particle(actor,'이','가'),target=particle(enemy,'은','는');
 if(e?.kind==='cast'||e?.kind==='basic'){
  let c=ALL_CARDS[e.card]||{},attack=e.kind==='basic'||Boolean(c.damage),opening=attack?`${subject} ${enemy}에게 ${pick(ATTACKS[e.element]||ATTACKS.neutral,n)}!`:'';
  if(attack){let reaction=e.enemyHp===0?pick(['마력이 흩어지며 끝내 움직임을 멈췄다.','마지막 충격을 버티지 못하고 쓰러졌다.'],n+1):e.hpDamage===0?'방어가 충격을 받아냈다.':e.hpDamage>=15||e.hpDamage>=e.enemyMax*.25?pick(['큰 충격에 휘청이며 뒤로 밀려났다.','마력이 거세게 흔들리며 균형을 잃었다.'],n+1):pick(['충격에 잠시 흔들렸다.','타격을 받고 자세를 고쳐 잡았다.','마력의 여파 속에서 다시 움직이기 시작했다.'],n+1);return `${opening} ${target} ${reaction}`;}
  if(e.block)return `${subject} ${pick(['보호문을 펼쳐 다가올 충격에 대비했다.','겹겹이 방어식을 새겨 몸을 감쌌다.','마력의 장막을 둘렀다.'],n)}`;
  if(e.draw)return `${subject} ${pick(['새로운 주문 공식을 펼쳐 다음 수를 살폈다.','기록을 빠르게 넘기며 쓸 만한 공식을 찾아냈다.','흩어진 기록을 모아 손안에 새로운 가능성을 쥐었다.'],n)}`;
  if(e.heal)return `${subject} 회복의 마력을 끌어모아 상처를 다스렸다.`;
  if(e.burn)return `${subject} 불씨를 심었다. ${target} 꺼지지 않는 잔불에 휩싸였다.`;
  if(e.weak)return `${subject} 적의 마력 흐름을 흐트러뜨렸다.`;
  return `${subject} ${pick(['마력의 흐름을 가다듬으며 다음 수를 준비했다.','복잡하게 얽힌 마법진을 다시 정렬했다.','눈앞의 가능성을 찬찬히 고쳐 놓았다.'],n)}`;
 }
 if(e?.kind==='guard')return `${subject} 마력을 둘러 다가올 공격에 대비했다.`;
 if(e?.kind==='enemy'){let s=particle(enemy,'이','가');return e.attacking?`${s} 「${e.label}」${e.damage?'의 힘으로 몰아붙였다! '+particle(actor,'은','는')+' '+(e.playerHp===0?'충격을 견디지 못하고 쓰러졌다.':e.damage>=15?'거센 충격에 크게 휘청였다.':'충격을 받으며 버텨 냈다.'):'의 힘을 쏟아냈지만, 방어가 공격을 받아냈다.'}`:`${s} 「${e.label}」로 ${e.heal?'흩어진 힘을 되찾았다.':e.block?'마력을 모아 방어를 굳혔다.':'다음 움직임을 준비했다.'}`;}
 let text=entry.detail||'';
 if(/^\d+턴/.test(text))return `전장의 마력이 다시 모였다. ${subject} 다음 수를 준비한다.`;
 if(text.includes('출현'))return `${particle(enemy,'이','가')} 앞을 가로막았다. 전장에 팽팽한 긴장이 감돈다.`;
 if(text.startsWith('주사위 조율'))return `${subject} ${pick(['주사위에 맺힌 마력을 조심스레 고쳐 놓았다.','주사위의 마력 흐름을 다시 맞췄다.','흔들리는 눈 위로 조율의 공식을 새겼다.'],n)}`;
 if(text.startsWith('주사위 변환'))return `${subject} 주사위의 마력을 풀어 새로운 주문 기록으로 엮었다.`;
 if(text.includes('관측')&&text.includes('보관'))return `${subject} 마력 한 조각을 다음 순간을 위해 남겨 두었다.`;
 if(text.startsWith('적 화상'))return `${target} 남아 있던 불길에 다시 휩싸였다.`;
 if(text.startsWith('내 화상'))return `${subject} 몸에 남은 불길을 견뎠다.`;
 if(text.startsWith('잉크 오염'))return `번진 잉크가 ${actor}의 마력을 갉아먹었다.`;
 if(text.includes('은화'))return `전투가 끝난 자리에 은화가 남았다.`;
 return text;
}

return {cardTheme,particle,narrative};
})();
