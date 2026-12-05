
(function(){
  'use strict';
  const VERSION='1.10.48';
  if(window.__v147UnifiedLogInstalled)return;
  window.__v147UnifiedLogInstalled=true;
  const previousLog=window.logMessage;
  const $=id=>document.getElementById(id);
  const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  const visible=s=>String(s??'').replace(/\b스웜\b/g,'무리');
  const coord=(r,c)=>`${String.fromCharCode(65+Number(c))}${Number(r)+1}`;
  const boardNow=()=>{try{return typeof board!=='undefined'?board:(window.board||[]);}catch(_){return window.board||[];}};
  const roster=()=>{try{return typeof MONSTER_TYPES!=='undefined'?MONSTER_TYPES:(window.MONSTER_TYPES||[]);}catch(_){return window.MONSTER_TYPES||[];}};
  const gameContext=()=>window.__v113CombatContext||null;
  const safeNum=(v,def=0)=>Number.isFinite(Number(v))?Number(v):def;
  const removeLeadingTags=s=>String(s??'').replace(/^\s*(?:\[[^\]]+\]\s*)+/,'').trim();
  const variants=Object.create(null);
  function pick(key,arr){if(!arr?.length)return '';if(arr.length===1)return arr[0];let n=Math.floor(window.dttPresentationRandom()*arr.length);if(variants[key]===n)n=(n+1+Math.floor(window.dttPresentationRandom()*(arr.length-1)))%arr.length;variants[key]=n;return arr[n];}
  function ownerOf(raw,type){
    const prefix=String(raw).match(/^\s*(?:\[[^\]]+\]\s*)*\[P([12])\]/);
    if(prefix)return Number(prefix[1]);
    if((typeof type==='number'||/^\s*[12]\s*$/.test(String(type)))&&[1,2].includes(Number(type)))return Number(type);
    const roll=String(raw).match(/^\s*\[(?:자원 굴림|자원 획득|자원 교환|자원 사용)\]\s*P([12])\b/);
    if(roll)return Number(roll[1]);
    try{if(typeof currentPlayer!=='undefined'&&[1,2].includes(Number(currentPlayer)))return Number(currentPlayer);}catch(_){}
    return 0;
  }
  function tupleCoords(raw){const out=[];for(const m of String(raw).matchAll(/\((\d{1,2})\s*,\s*(\d{1,2})\)/g)){const r=Number(m[1]),c=Number(m[2]);if(r>=0&&r<=9&&c>=0&&c<=7)out.push({r,c});}return out;}
  function labelCoords(raw){const out=[];for(const m of String(raw).matchAll(/\b([A-H])\s*(10|[1-9])\b/g)){out.push({r:Number(m[2])-1,c:m[1].charCodeAt(0)-65});}return out;}
  function uniqCoords(arr){const seen=new Set();return (arr||[]).filter(x=>x&&Number.isInteger(Number(x.r))&&Number.isInteger(Number(x.c))&&Number(x.r)>=0&&Number(x.r)<=9&&Number(x.c)>=0&&Number(x.c)<=7).filter(x=>{const k=`${x.r},${x.c}`;if(seen.has(k))return false;seen.add(k);return true;});}
  function coordsFromRaw(raw){return uniqCoords([...tupleCoords(raw),...labelCoords(raw)]).map(x=>coord(x.r,x.c));}
  function statsText(u){if(!u)return '';return `${u.name||'이름 미상'} · Lv.${u.level??'?'} · HP ${u.hp??'?'}${u.maxHp!=null?`/${u.maxHp}`:''} · ATK ${u.atk??'?'} · DEF ${u.def??'?'} · MOV ${u.move??u.remainingMove??'?'} · RNG ${u.range??'?'}`;}
  function findRosterUnit(name){const n=String(name||'').replace(/\s*(?:무리|스웜)(?:\s*\(?\d+마리\)?)?$/,'').trim();return roster().find(m=>m?.name===n)||roster().filter(m=>n.includes(m?.name||'')).sort((a,b)=>String(b.name).length-String(a.name).length)[0]||null;}
  function unitsAtLabel(label){const m=String(label||'').match(/^([A-H])(10|[1-9])$/i);if(!m)return [];const c=m[1].toUpperCase().charCodeAt(0)-65,r=Number(m[2])-1;const cell=boardNow()?.[r]?.[c];return (cell?.units||[]).map(u=>String(u?.name||'')).filter(Boolean);}
  function unitType(u){
    const m=findRosterUnit(u?.name);const name=String(u?.name||m?.name||'');const role=String(u?.role||m?.role||'');const t=`${name} ${role}`;
    if(/공성|투석|화포|발리스타|드워프 거석 투석기/.test(t))return 'siege';
    if(/궁수|사수|저격|석궁|화살|원거리|아쉬란 길잡이/.test(t))return 'ranged';
    if(/독침|검은등 독거미|독성/.test(t))return 'poison';
    if(/마법|마도|정령|사제|사령술사|영창|주문|마법사/.test(t)||u?.isSpellcaster||m?.isSpellcaster)return 'magic';
    if(/멧돼지|돌진/.test(t))return 'charge';
    if(/박쥐|발톱|야수|늑대|들개/.test(t))return 'claw';
    if(/암살|도적|기습|실반 귀족 궁수/.test(t))return 'ambush';
    if(/끈적늪 슬라임|산성/.test(t))return 'acid';
    if(/슬라임|점액/.test(t))return 'slime';
    if(/검사|검객|검술|장검|쌍검|검/.test(t))return 'sword';
    if(/기사|전사|병사|골렘|트롤|군주|방패/.test(t))return 'melee';
    return 'generic';
  }
  function unitNames(units){const list=[...new Set((units||[]).map(u=>String(u?.name||'')).filter(Boolean))];return list;}
  function namesForCtx(ctx){
    const source=ctx?.sourceUnits||[];
    const ev=ctx?.damageEvents||[];
    let targets=[...new Set(ev.map(e=>String(e?.defender||'')).filter(Boolean))];
    if(!targets.length)targets=unitNames(ctx?.targetUnits||[]);
    const srcNames=unitNames(source);
    return {source,srcNames,targets};
  }
  function attackerFromRaw(raw){
    const m=String(raw).match(/(?:\[전투\]\s*)?(?:\[P[12]\]\s*)?(.+?)(?:의 공격| 공격)\s*[·|]\s*([A-H]\d+)\s*(?:→|->)\s*([A-H]\d+)\s*[·|]\s*실제 HP 감소\s*(\d+)/i);
    return m?{name:m[1].trim().replace(/\s*[·|]\s*$/,''),from:m[2].toUpperCase(),to:m[3].toUpperCase(),damage:Number(m[4])}:null;
  }
  function actualDamage(raw,ctx){
    const ev=ctx?.damageEvents;
    if(Array.isArray(ev)&&ev.length)return ev.reduce((s,e)=>s+Math.max(0,safeNum(e?.appliedDamage)),0);
    let m=String(raw).match(/실제 HP 감소\s*(\d+)/)||String(raw).match(/실제 HP 감소\s*[:：]?\s*(\d+)/);
    if(m)return Number(m[1]);
    m=String(raw).match(/(?:총 피해|피해 합계)\s*(\d+)/);if(m)return Number(m[1]);
    m=String(raw).match(/(?:에게|대상에게)\s*(?:총 피해|피해)\s*(\d+)/);if(m)return Number(m[1]);
    m=String(raw).match(/\(−?(\d+)\s*HP\)/);if(m)return Number(m[1]);
    m=String(raw).match(/HP\s*−(\d+)/);if(m)return Number(m[1]);
    return 0;
  }
  function objectParticle(word){const t=String(word||'').trim().replace(/[’'\"”）)\]】〉」』]+$/g,'').trim();if(!t)return '를';const ch=t.charCodeAt(t.length-1);if(ch<0xAC00||ch>0xD7A3)return '를';return ((ch-0xAC00)%28)===0?'를':'을';}
  function subjectParticle(word){const t=String(word||'').trim().replace(/[’'\"”）)\]】〉」』]+$/g,'').trim();if(!t)return '가';const ch=t.charCodeAt(t.length-1);if(ch<0xAC00||ch>0xD7A3)return '가';return ((ch-0xAC00)%28)===0?'가':'이';}
  function impactLine(total,misses,key,raw='',ctx=null){
    if(total<=0){if(misses>0)return pick(key+'-miss',[
      '공격이 표적을 비껴 갔다. 유효한 피해는 남지 않았다.',
      '공격 궤적이 어긋나며 허공을 갈랐다. 이번 공세는 상처로 이어지지 않았다.',
      '표적을 붙잡지 못한 공격이 지나갔다. HP 감소는 발생하지 않았다.',
      '공격은 빗나갔고, 전황을 바꿀 피해는 남기지 못했다.'
    ]);if((ctx?.damageEvents||[]).some(e=>safeNum(e?.requestedDamage)>0&&safeNum(e?.appliedDamage)===0))return pick(key+'-blocked',[
      '타격은 닿았지만 방어 또는 특수 효과를 뚫지 못했다.',
      '상대가 타격을 버텨냈다. 요청 피해는 실제 HP 감소로 이어지지 않았다.',
      '공격은 연결됐으나 방어·회피 효과로 생명력은 줄지 않았다.'
    ]);return pick(key+'-none',[
      '공격은 유효한 피해로 이어지지 않았다.',
      '표적은 이번 타격을 버텨냈다. HP 감소는 없었다.',
      '충격은 전해졌지만 생명력에 변화는 없었다.',
      '이번 공세는 상처를 남기지 못했다.'
    ]);}
    if(total===1)return pick(key+'-light',[
      '가벼운 상처를 남겼다.',
      '작지만 분명한 피해가 전투의 흔적을 새겼다.',
      '얕은 타격이 상대의 기세를 살짝 흔들었다.',
      '유효타 하나가 상대의 버티는 힘을 깎았다.'
    ]);
    if(total<=4)return pick(key+'-mid',[
      '연이은 충격이 상대의 균형을 흔들었다.',
      '묵직한 타격이 상대의 자세를 크게 흔들었다.',
      '타격이 겹치며 상대의 자세가 흐트러졌다.',
      '상대는 공세를 견뎠지만 분명한 상처를 입었다.'
    ]);
    if(total<=7)return pick(key+'-heavy',[
      '거센 공세가 상대의 전열을 뒤흔들었다.',
      '연속된 타격이 상대를 몰아붙였다.',
      '강한 충격이 겹쳐 상대의 균형이 무너졌다.',
      '쉴 틈 없는 공격이 상대의 버티는 힘을 크게 꺾었다.'
    ]);
    return pick(key+'-massive',[
      '압도적인 공세가 상대의 전열을 무너뜨렸다.',
      '쏟아진 타격이 상대를 거세게 몰아붙였다.',
      '거대한 충격이 전장을 울리며 상대를 압박했다.',
      '연속된 공격을 버티지 못한 상대가 크게 흔들렸다.'
    ]);
  }
  function attackNarrative(raw,ctx,legacy){
    const {source,srcNames,targets}=namesForCtx(ctx);
    let actor=srcNames.length===1?srcNames[0]:srcNames.length>1?srcNames[0]+' 무리':legacy?.name||'';
    if(!actor)actor=legacy?.name||String(raw).match(/(?:스웜|무리)\s*\d*마리\s+([^:·]+)/)?.[1]?.trim()||'공격 부대';
    const cleanActor=String(actor).replace(/\s*(?:무리|스웜)(?:\s*\(?\d+마리\)?)?$/,'').trim()||String(actor);
    const actorLabel=(source.length>1?`${cleanActor} 무리(${source.length})`:cleanActor);
    let target=targets.length===1?targets[0]:targets.length>1?targets.slice(0,2).join('·')+(targets.length>2?' 등':''):String(ctx?.targetUnits?.[0]?.name||'');
    if(!target&&legacy?.to){const at=unitsAtLabel(legacy.to);target=at.length?at.slice(0,2).join('·')+(at.length>2?' 등':''):`${legacy.to}의 표적`;}
    if(!target&&ctx)target=coord(ctx.tr,ctx.tc)+'의 표적';
    if(!target){const named=String(raw).match(/(?:AI 공격|공격 성공|공격|단일 대상 공격|분산 공격)\s*:?\s*(.+?)에게\s*(?:피해|총 피해|방어 무시 피해)/);if(named)target=named[1].trim();}
    if(!target)target='상대';
    const primary=source[0]||findRosterUnit(cleanActor)||{name:cleanActor};
    let kind=/영창|마법 공격|주문/.test(raw)?'magic':unitType(primary);
    if(/공성 파괴/.test(raw))kind='siege';
    const method={
      ranged:['화살이','원거리 사격이'],
      siege:['투석이','날아든 포탄이'],
      poison:['독침 공격이','독을 머금은 공격이'],
      magic:['영창이','응축된 마력이','주문이'],
      charge:['돌진이','몸을 내던진 돌격이'],
      claw:['날카로운 발톱이','발톱 공격이'],
      ambush:['기습이','틈을 파고든 급습이'],
      acid:['산성 공격이','산성 점액이'],
      slime:['점액질 공격이','몸을 내던진 공격이'],
      sword:['검격이','날카로운 검의 궤적이'],
      melee:['근접 공격이','무기 공격이'],
      generic:['공격이','타격이']
    }[kind]||['공격이','타격이'];
    const hasBase=/기지 타격|본진 공격 성공|본진 HP|기지 HP|🤖 AI가 플레이어 본진을 공격/.test(raw);
    const total=actualDamage(raw,ctx);
    const missCount=Number((String(raw).match(/미스\s*(\d+)/)||String(raw).match(/빗나감\s*(\d+)/)||[])[1]||(/빗나감|실패|미스/.test(raw)?1:0));
    const key=`atk:${kind}:${unitType(findRosterUnit(target)||{name:target})}:${total<=0?(missCount?'miss':'none'):total===1?'1':total<=4?'2-4':total<=7?'5-7':'8+'}`;
    let opener;
    if(hasBase){opener=pick('base-hit-open',[
      '공격이 상대 본진에 도달했다. 요새의 방어선이 흔들렸다.',
      '본진을 노린 공격이 명중하며 요새에 충격을 전했다.',
      '적의 공세가 본진까지 파고들었다. 요새가 타격을 받았다.'
    ]);}
    else if(kind==='ranged')opener=pick(key+'-open',[
      `‘${actorLabel}’의 화살이 ‘${target}’에게 날아들었다.`,
      `‘${actorLabel}’의 화살이 ‘${target}’${objectParticle(target)} 향해 곧게 뻗었다.`,
      `‘${actorLabel}’의 원거리 사격이 ‘${target}’${objectParticle(target)} 압박했다.`,
      `‘${actorLabel}’의 화살이 날아들어 ‘${target}’${objectParticle(target)} 덮쳤다.`
    ]);
    else if(kind==='siege')opener=pick(key+'-open',[
      `‘${actorLabel}’의 투석이 ‘${target}’${objectParticle(target)} 향해 전장을 갈랐다.`,
      `‘${actorLabel}’의 포탄이 굉음과 함께 ‘${target}’${objectParticle(target)} 덮쳤다.`,
      `‘${actorLabel}’의 포탄이 ‘${target}’${objectParticle(target)} 향해 떨어졌다.`
    ]);
    else if(kind==='poison')opener=pick(key+'-open',[
      `‘${actorLabel}’의 독침 공격이 ‘${target}’${objectParticle(target)} 노렸다.`,
      `독을 머금은 공격이 ‘${target}’에게 날아들었다.`,
      `‘${actorLabel}’의 독성 공격이 ‘${target}’${objectParticle(target)} 향해 매섭게 파고들었다.`
    ]);
    else if(kind==='magic')opener=pick(key+'-open',[
      `‘${actorLabel}’의 영창이 완성되며 마력이 ‘${target}’${objectParticle(target)} 덮쳤다.`,
      `‘${actorLabel}’에게서 응축된 마력이 ‘${target}’${objectParticle(target)} 향해 뻗어 나갔다.`,
      `주문의 빛이 전장을 가로질러 ‘${target}’에게 쇄도했다.`,
      `‘${actorLabel}’의 마법이 ‘${target}’${objectParticle(target)} 향해 터져 나왔다.`
    ]);
    else if(kind==='charge')opener=pick(key+'-open',[
      `‘${actorLabel}’의 돌진이 ‘${target}’${objectParticle(target)} 향해 거세게 밀고 들어갔다.`,
      `‘${actorLabel}’의 발굽 소리가 울리며 ‘${target}’${objectParticle(target)} 향한 돌격이 시작됐다.`,
      `‘${actorLabel}’의 몸을 내던진 돌진이 ‘${target}’${objectParticle(target)} 향해 전선을 흔들었다.`
    ]);
    else if(kind==='claw')opener=pick(key+'-open',[
      `‘${actorLabel}’의 발톱 공격이 ‘${target}’${objectParticle(target)} 덮쳤다.`,
      `‘${actorLabel}’의 날카로운 발톱이 ‘${target}’${objectParticle(target)} 향해 휘둘러졌다.`,
      `‘${actorLabel}’의 발톱이 ‘${target}’${objectParticle(target)} 향해 빠르게 파고들었다.`
    ]);
    else if(kind==='ambush')opener=pick(key+'-open',[
      `‘${actorLabel}’의 급습이 ‘${target}’의 빈틈을 파고들었다.`,
      `‘${actorLabel}’의 기습이 ‘${target}’${objectParticle(target)} 향해 파고들었다.`,
      `‘${actorLabel}’의 짧고 빠른 기습이 ‘${target}’${objectParticle(target)} 향해 쏟아졌다.`
    ]);
    else if(kind==='acid')opener=pick(key+'-open',[
      `‘${actorLabel}’의 산성 공격이 ‘${target}’${objectParticle(target)} 덮쳤다.`,
      `‘${actorLabel}’의 산성 점액이 ‘${target}’${objectParticle(target)} 향해 튀어 올랐다.`,
      `‘${actorLabel}’의 산성 공격이 ‘${target}’${objectParticle(target)} 향해 뻗었다.`
    ]);
    else if(kind==='slime')opener=pick(key+'-open',[
      `‘${actorLabel}’의 점액질 공격이 ‘${target}’${objectParticle(target)} 덮쳤다.`,
      `‘${actorLabel}’의 점액질 몸체가 ‘${target}’${objectParticle(target)} 향해 밀려들었다.`,
      `‘${actorLabel}’의 끈적한 몸체가 ‘${target}’${objectParticle(target)} 향해 밀려들었다.`
    ]);
    else if(kind==='sword')opener=pick(key+'-open',[
      `‘${actorLabel}’의 검격이 ‘${target}’${objectParticle(target)} 향해 번뜩였다.`,
      `‘${actorLabel}’의 검이 짧은 궤적을 그리며 ‘${target}’에게 내리꽂혔다.`,
      `‘${actorLabel}’의 검격이 ‘${target}’${objectParticle(target)} 향해 파고들었다.`
    ]);
    else if(kind==='melee')opener=pick(key+'-open',[
      `‘${actorLabel}’의 근접 공격이 ‘${target}’${objectParticle(target)} 향해 밀려들었다.`,
      `‘${actorLabel}’의 무기 공격이 ‘${target}’${objectParticle(target)} 압박했다.`,
      `‘${actorLabel}’의 타격이 ‘${target}’${objectParticle(target)} 향해 이어졌다.`,
      `거리가 좁혀지며 ‘${actorLabel}’의 공격이 ‘${target}’에게 향했다.`
    ]);
    else opener=pick(key+'-open',[
      `‘${actorLabel}’의 공격이 ‘${target}’${objectParticle(target)} 향해 뻗었다.`,
      `‘${actorLabel}’의 타격이 ‘${target}’${objectParticle(target)} 덮쳤다.`,
      `‘${actorLabel}’의 공격이 ‘${target}’${objectParticle(target)} 향해 이어졌다.`
    ]);
    const outcome=impactLine(total,missCount,key,raw,ctx);
    const events=Array.isArray(ctx?.damageEvents)?ctx.damageEvents:[];
    const died=events.some(e=>safeNum(e?.beforeHp,1)>0&&safeNum(e?.afterHp,1)<=0);
    return opener+' '+outcome+(died?' 마지막 타격에 표적이 쓰러졌다.':'');
  }
  function detailBase(raw,ctx,meta,kind){
    const details=[];
    details.push(`원본 로그: ${raw}`);
    if(kind==='combat'){
      const legacy=attackerFromRaw(raw);const c=ctx||{};
      if(Number.isInteger(Number(c.sr))&&Number.isInteger(Number(c.sc))&&Number.isInteger(Number(c.tr))&&Number.isInteger(Number(c.tc)))details.push(`공격 좌표: ${coord(Number(c.sr),Number(c.sc))} → 대상 좌표: ${coord(Number(c.tr),Number(c.tc))} · 거리 ${c.distance??c.spellDistance??'미기록'}`);
      else if(legacy)details.push(`공격 좌표: ${legacy.from} → 대상 좌표: ${legacy.to}`);
      const {source,srcNames,targets}=namesForCtx(c);
      if(source.length)details.push(`공격 부대: ${source.map(u=>statsText(u)).join(' / ')}`);
      if(c?.targetUnits?.length)details.push(`공격 전 대상 스택: ${c.targetUnits.map(u=>statsText(u)).join(' / ')}`);
      if(targets.length)details.push(`실제 피격 대상: ${targets.join(' · ')}`);
      for(const e of (c?.damageEvents||[])){details.push(`HP 변화: ${e.attacker||'공격자'} → ${e.defender||'대상'} · ${e.beforeHp??'?'} → ${e.afterHp??'?'} · 피해 요청량 ${e.requestedDamage??'?'} · 실제 HP 감소 ${e.appliedDamage??'?'}${e.tag?` · 효과 ${e.tag}`:''}`);}
      const d=raw.match(/(?:총 피해|피해 합계)\s*(\d+)/);if(d)details.push(`전투 로그에 기록된 계산상 피해 합계: ${d[1]}`);
      const calc=raw.match(/ATK\s*(\d+)\s*[-−]\s*DEF\s*(\d+)(?:\s*=\s*(\d+))?/i);if(calc)details.push(`원본 공격력/방어력 표기: ATK ${calc[1]} − DEF ${calc[2]}${calc[3]!=null?` = ${calc[3]}`:''}`);
      const hit=raw.match(/명중\s*(\d+)\s*[·,]\s*미스\s*(\d+)/);if(hit)details.push(`명중 ${hit[1]}회 · 빗나감 ${hit[2]}회`);
      const baseHp=raw.match(/P([12]) 본진 HP\s*(\d+)\/(\d+)/);if(baseHp)details.push(`피격 본진: P${baseHp[1]} · HP ${baseHp[2]}/${baseHp[3]}`);
      const reward=raw.match(/(?:피해 보상|보상)\s*\+?\s*(\d+)\s*(?:⭐|소환력)/);if(reward)details.push(`본진 피격 보상 기록: +${reward[1]} 소환력`);
      if(/본진 공격 빗나감/.test(raw)){const acc=raw.match(/명중률\s*(\d+)%/);if(acc)details.push(`기록된 본진 공격 명중률: ${acc[1]}%`);details.push('본진 피해: 0');}
      if(legacy){details.push(`공격 주체: ${legacy.name}`);details.push(`공격 위치: ${legacy.from} · 대상 위치: ${legacy.to}`);details.push(`간결 전투 로그의 기록상 실제 HP 감소: ${legacy.damage}`);}
    }
    if(meta){
      if(meta.kind==='move')details.push(`이동 좌표: ${coord(meta.from.r,meta.from.c)} → ${coord(meta.to.r,meta.to.c)} · 이동 거리 ${meta.distance??'?'}칸 · 개체 수 ${meta.count??'?'}`);
      if(meta.kind==='summon')details.push(`소환 대상: ${meta.monster?.name||'몬스터'} · Lv.${meta.monster?.level??'?'} · 개체 수 ${meta.count??1} · 소환력 소모 ${meta.cost??'미기록'}${meta.earthCost?` · 개척력 소모 ${meta.earthCost}`:''} · 방식 ${meta.method||'미기록'}${meta.placement?` · 배치 ${coord(meta.placement.r,meta.placement.c)}`:''}`);
      if(meta.kind==='path'||meta.kind==='destroy')details.push(`${meta.kind==='path'?'생성':'파괴'} 좌표: ${(meta.cells||[]).map(x=>coord(x.r,x.c)).join(' → ')} · 개척력 소모 ${meta.cost??'미기록'}`);
    }
    if(kind==='move'){
      const dest=meta?.to?coord(meta.to.r,meta.to.c):'';
      if(dest)details.push(`도착 위치: ${dest}`);
      const rem=raw.match(/남은 이동력\s*([^·,]+)/);if(rem)details.push(`남은 이동력: ${rem[1].trim()}`);
      const used=raw.match(/(?:사용[: ]+)\s*(\d+\s*\/\s*\d+|\d+칸)|([0-9]+)칸 사용/);if(used)details.push(`이동력 기록: ${used[0]}`);
    }
    if(kind==='resource-roll'){
      const hold=raw.match(/보유\s*(?:생명|소환력)\s*([^·)]+)/);if(hold)details.push(`보유 소환력: ${hold[1].trim()}`);
      const earth=raw.match(/개척력\s*([^)]*\/\s*8)/);if(earth)details.push(`개척력 보유: ${earth[1].trim()}`);
      const n=raw.match(/(?:생명|소환력)\s*(\d+)\s*[,·]\s*개척력\s*(\d+)/);if(n)details.push(`이번 자원 굴림 획득량: 소환력 ${n[1]} · 개척력 ${n[2]}`);
    }
    if(kind==='resource-exchange'){
      const a=raw.match(/(개척력|생명|소환력)\s*(\d+)\s*→\s*(개척력|생명|소환력)\s*(\d+)/);if(a)details.push(`교환 계산: ${a[1]} ${a[2]} → ${a[3]} ${a[4]}`);
    }
    if(kind==='terrain-create'||kind==='terrain-destroy'){
      const cells=meta?.cells?.map(x=>coord(x.r,x.c))||coordsFromRaw(raw);if(cells.length)details.push(`${kind==='terrain-create'?'길 생성':'길 파괴'} 좌표: ${[...new Set(cells)].join(' · ')}`);
      const cost=raw.match(/개척력\s*(\d+)개\s*사용/);if(cost)details.push(`개척력 소모: ${cost[1]}`);
      if(kind==='terrain-destroy'&&/턴/.test(raw))details.push((raw.match(/(?:다음|내 턴 기준|이후)[^·)]*턴[^·)]*/)||[])[0]||'길 파괴 대기 규칙이 적용됩니다.');
    }
    if(kind==='special'||kind==='death'){
      const hp=raw.match(/HP\s*(?:−|-|\+)\s*\d+(?:\s*→\s*\d+)?/);if(hp)details.push(`HP 변화: ${hp[0]}`);
      const dur=raw.match(/\(\s*(\d+)턴\s*\)/);if(dur)details.push(`지속 시간: ${dur[1]}턴`);
      if(kind==='special'&&/럭키스트라이크/.test(raw)){
        const calc=raw.match(/ATK\s*(\d+)\s*[−-]\s*DEF\s*(\d+)\s*=\s*(\d+)/);if(calc)details.push(`공격력·방어력 계산 기록: ATK ${calc[1]} − DEF ${calc[2]} = ${calc[3]}`);
        const die=raw.match(/주사위\s*(\d+)/);if(die)details.push(`기록된 D6 결과: ${die[1]}`);
        const prob=raw.match(/확률\s*([\d.]+)%/);if(prob)details.push(`기록된 발동 확률: ${prob[1]}%`);
        details.push(/실패/.test(raw)?'결과: 럭키스트라이크 실패 · 피해 없음':'결과: 럭키스트라이크 발동 · 방어력 무시 피해');
      }
      if(kind==='special'&&/본진 공격\s*\d+\/\d+/.test(raw)){
        const shot=raw.match(/본진 공격\s*(\d+)\/(\d+):\s*(.+?)에게\s*방어 무시 피해\s*(\d+)\s*\((\d+)\/(\d+)\s*HP\)/);
        if(shot){details.push(`방어 사격 회차: ${shot[1]}/${shot[2]}`);details.push(`피격 대상: ${shot[3]}`);details.push(`방어력 무시 피해: ${shot[4]}`);details.push(`사격 후 대상 HP: ${shot[5]}/${shot[6]}`);}
        else if(/표적이 남지|표적 없음|대상이 없어|피해가 없었습니다/.test(raw))details.push('이번 사격의 유효 표적이 없어 피해가 적용되지 않았습니다.');
        const bm=window.__v119BaseVolleyMeta;if(bm&&Number.isFinite(Number(bm.r))&&Number.isFinite(Number(bm.c)))details.push(`본진 방어 사격 표적 좌표: ${coord(bm.r,bm.c)}`);
      }
      if(kind==='special'&&/본진 방어 공격 시작/.test(raw)){
        const bm=raw.match(/방어 공격 시작:\s*\((\d+),(\d+)\).*최대\s*(\d+)회/);
        if(bm){details.push(`표적 좌표: ${coord(Number(bm[1]),Number(bm[2]))}`);details.push(`최대 사격 횟수: ${bm[3]}`);details.push('사격 1회당 방어력 무시 피해 1');}
      }
      if(kind==='special'&&/공성 파괴/.test(raw)){
        const pos=coordsFromRaw(raw);if(pos.length)details.push(`공성 대상 길: ${pos.join(' · ')}`);
        details.push('공성 길 파괴 판정 확률: 75%');
        details.push(/공성 파괴 성공/.test(raw)?'판정 결과: 성공 · 대상 길을 파괴했습니다.':'판정 결과: 실패 · 길은 유지되지만 공격 기회는 소모됩니다.');
      }
      if(kind==='death'){
        const d=window.__v113DamageContext||null;
        const events=Array.isArray(ctx?.damageEvents)?ctx.damageEvents:[];
        const deathName=(raw.match(/^(?:💀|☠️)\s*(.+?)(?:\s*파괴|\s*사망|은\(는\) 독)/)||[])[1]?.trim();
        const event=events.slice().reverse().find(e=>(!deathName||String(e?.defender||'')===deathName)&&safeNum(e?.beforeHp,1)>0&&safeNum(e?.afterHp,1)<=0);
        if(event)details.push(`사망 원인 전투 기록: ${event.attacker||'가해자 미상'} → ${event.defender} · 피격 직전 HP ${event.beforeHp} · 피해 요청량 ${event.requestedDamage} · 실제 HP 감소 ${event.appliedDamage}${event.tag?` · 효과 ${event.tag}`:''}`);
        else if(d?.defender?.name&&(!deathName||String(d.defender.name)===deathName))details.push(`사망 직전 피해 기록: ${d.attacker?.name||'가해자 미상'} → ${d.defender.name} · 피격 직전 HP ${d.beforeHp??'?'} · 피해 요청량 ${d.requestedDamage??'?'}${d.tag?` · 효과 ${d.tag}`:''}`);
        if(/독으로 쓰러졌|독 피해/.test(raw))details.push('사망 원인 기록: 독 지속 효과');
        const p=tupleCoords(raw);const labels=labelCoords(raw);if(p.length)details.push(`사망 위치: ${p.map(x=>coord(x.r,x.c)).join(' · ')}`);else if(labels.length)details.push(`사망 위치: ${labels.map(x=>coord(x.r,x.c)).join(' · ')}`);
      }
    }
    const unique=[...new Set(details.filter(Boolean))];
    if(unique.length===1)unique.push('이 행동에 대한 추가 계산값은 원본 게임 로그에 기록된 범위에서만 표시합니다.');
    return unique;
  }
  function recordFor(raw,type){
    const r=String(raw??'').trim();if(!r)return null;
    // Keep phase markers and hidden strategic chatter on their established compatibility path.
    if(/^---\s*P[12] 차례\s*---$/.test(r)||/^\[P[12]\]\s*전투 페이즈 시작$/.test(r)||/^전투 페이즈 시작$/.test(r))return null;
    if(/^AI가 .*?(검토|비교|평가)합니다|^AI가 별·소환 조합|^\[AI 전술 성향\]|^\[AI 판단\]|^\[상급 AI\]/.test(r))return null;
    const meta=window.__v119ActionMeta||null;const ctx=gameContext();const owner=ownerOf(r,type);
    const s=removeLeadingTags(r);
    let category='',kind='',summary='',death=null;
    let m;
    const hits=dttBattleReport.hits;
    if(hits?.length){
      const priority=h=>h.revived?6:h.before>0&&h.after===0&&h.mode!=='miss'?5:h.lucky&&h.before>h.after?4:h.before>h.after?3:h.mode==='miss'?1:2;
      const focus=hits.reduce((a,b)=>priority(b)>priority(a)?b:a);
      const details=detailBase(r,ctx,meta,'combat').filter(line=>!line.startsWith('HP 변화:'));
      for(const [i,h] of hits.entries()){details.push((hits.length>1?(i+1)+'번째 타격 · ':'')+dttBattleReport.describe(h)+(h.d&&h.mode!=='miss'?' · HP '+h.before+' → '+h.after+' · 실제 피해 '+Math.max(0,h.before-h.after):''));}
      return {owner,category:'전투',kind:'combat',summary:dttBattleReport.describe(focus),details};
    }
    if((m=r.match(/^(?:🤝\s*)?(?:스웜 합체|합체):?\s*(.*)$/))||r.includes('🤝 스웜 합체')){
      kind='merge';category='이동';const coords=coordsFromRaw(r);const name=(r.match(/🤝\s*스웜 합체:\s*([^·]+)/)||[])[1]?.trim()||'유닛';summary=`${name} 스웜 합체${coords.length?` · ${coords.slice(0,2).join('→')}`:''}`;
    }
    else if(meta?.kind==='move'||/^(?:\[AI 위치 선정\]\s*|🤖 AI 이동:\s*|👟 이동:\s*|이동:\s*)/.test(r)){
      kind='move';category='이동';
      const coords=meta?.from&&meta?.to?[coord(meta.from.r,meta.from.c),coord(meta.to.r,meta.to.c)]:coordsFromRaw(r);
      let actor=meta?.names?.join('·')||((r.match(/(?:이동:\s*)(.*?)(?:\s*→\s*\(|$)/)||[])[1]||'유닛').replace(/^\s*\[AI 위치 선정\]\s*/, '').replace(/^🤖\s*AI\s*/, '').trim();
      if(!actor)actor='유닛';
      let from='',to='';
      if(meta?.from&&meta?.to){from=coord(meta.from.r,meta.from.c);to=coord(meta.to.r,meta.to.c);}
      else {to=coords[coords.length-1]||'';const lm=window.__v147LastMove;if(lm&&Date.now()-Number(lm.at||0)<5000&&to===coord(lm.to.r,lm.to.c)){from=coord(lm.from.r,lm.from.c);to=coord(lm.to.r,lm.to.c);window.__v147LastMove=null;}let sel=null;try{if(typeof selectedUnitCell!=='undefined'&&selectedUnitCell)sel=selectedUnitCell;}catch(_){}if(!from&&sel&&Number.isFinite(Number(sel.r))&&Number.isFinite(Number(sel.c)))from=coord(sel.r,sel.c);if(!from&&coords.length>=2)from=coords[coords.length-2];}
      summary=`${actor}${from?` ${from}→${to}`:to?` → ${to}`:''} 이동`;
      if(!to)summary=`${actor} 이동`;
    }
    else if(/^\s*\[(?:자원 굴림|AI 자원 판단)\]/.test(r)||/^(?:자원 굴림|자원 획득)/.test(s)){
      kind='resource-roll';category='자원 획득';
      const n=r.match(/(?:소환력|생명)\s*(\d+)\s*[,·]\s*개척력\s*(\d+)/);const aiRoll=r.match(/^\[AI 자원 판단\]\s*주사위\s*(\d+)\s*→\s*\+(\d+)⭐/);
      summary=n?`소환력 +${n[1]} · 개척력 +${n[2]} 획득`:aiRoll?`소환력 +${aiRoll[2]} 획득`:'자원을 획득했습니다';
    }
    else if(/\[자원 교환\]|자원 교환/.test(r)){
      kind='resource-exchange';category='자원 교환';m=r.match(/(개척력|생명|소환력)\s*(\d+)\s*→\s*(개척력|생명|소환력)\s*(\d+)/);
      summary=m?`${m[1]==='생명'?'소환력':m[1]} ${m[2]}→${m[3]==='생명'?'소환력':m[3]} ${m[4]} 교환`:'자원 교환 완료';
    }
    else if(/\[자원 사용\]|자원 사용/.test(r)){
      kind='resource-use';category='자원 사용';
      m=r.match(/(소환력|생명|개척력)\s*[-−]\s*(\d+)/);summary=m?`${m[1]==='생명'?'소환력':m[1]} ${m[2]} 사용`:'자원 사용 완료';
    }
    else if(meta?.kind==='path'||/^\[(?:길 생성|지형 확장|AI 길 확장|AI 전술 확장|AI 적극 확장)\]|길 생성:|길 확장:|연속 길\s*\d*칸 생성/.test(r)){
      kind='terrain-create';category='지형 확장';const cells=meta?.cells?.map(x=>coord(x.r,x.c))||coordsFromRaw(r);const count=meta?.cells?.length||Number((r.match(/(\d+)칸\s*(?:생성|길)/)||[])[1]||0);summary=cells.length?`${[...new Set(cells)].join('·')} 길 생성`:`${count||''}${count?'칸 ':''}길 생성`;
    }
    else if(meta?.kind==='destroy'||/\[길 파괴\]|\[지형 파괴\]|\[AI 전술 길 파괴\]|\[공성 파괴 (?:성공|실패)\]|길 파괴/.test(r)){
      kind='terrain-destroy';category='지형 파괴';const cells=meta?.cells?.map(x=>coord(x.r,x.c))||coordsFromRaw(r);const count=meta?.cells?.length||Number((r.match(/(\d+)칸\s*파괴/)||[])[1]||0);summary=/공성 파괴 성공/.test(r)?`${cells[0]||'대상 길'} 공성 파괴 성공`: /공성 파괴 실패/.test(r)?`${cells[0]||'대상 길'} 공성 공격 빗나감`:cells.length?`${[...new Set(cells)].join('·')} 길 파괴`:`${count||''}${count?'칸 ':''}길 파괴`;
    }
    else if(meta?.kind==='summon'||/\[(?:(?:P[12] )?AI 즉시소환|(?:P[12] )?AI 즉시 소환|(?:P[12] )?AI 소환|(?:P[12] )?AI 전개도 소환|(?:P[12] )?AI 간이 전개도 소환|(?:P[12] )?AI 전술 소환|P[12] 소환|P[12] 전개도 소환|소환)\]|^소환:|즉시\s*소환:|전개도\s*소환:|간이\s*전개도\s*소환:|몬스터 소환/.test(r)){
      kind='summon';category='소환';let name=meta?.monster?.name||'';let count=Number(meta?.count||0);let level=meta?.monster?.level;
      if(!name){const x=r.match(/Lv\.(\d+)\s+([^·(]+?)(?:\s*(?:·|\(|$))/);if(x){level=Number(x[1]);name=x[2].trim();}}
      if(!name){const x=r.match(/(?:소환:\s*|소환\]\s*)([^·(]+?)(?:\s*(?:·|\(|$))/);if(x)name=x[1].trim();}
      const cnt=r.match(/(?:×|x|총\s*)(\d+)\s*(?:마리|개체)?/i);if(!count&&cnt)count=Number(cnt[1]);
      if(!count)count=1;
      let where=meta?.placement?coord(meta.placement.r,meta.placement.c):'';if(!where){const coords=coordsFromRaw(r);where=coords[0]||'';}
      summary=`${name||'몬스터'}${count>1?` ${count}마리`:''} 소환${where?` · ${where}`:''}`;
    }
    else if(/P[12] 본진은 이번 전투 턴의 방어 공격을 이미 사용/.test(r)){kind='special';category='전투';m=r.match(/P([12]) 본진/);summary=`P${m?.[1]||owner} 본진 방어 사격은 이미 사용됨`;}
    else if(/^🏰 .*본진 방어 공격 시작/.test(r)){
      kind='special';category='전투';m=r.match(/🏰\s*(P[12]) 본진 방어 공격 시작:\s*\((\d+),(\d+)\).*최대\s*(\d+)회/);summary=`${m?.[1]||'본진'} 방어 사격 시작${m?` · 표적 ${coord(Number(m[2]),Number(m[3]))}`:''}`;
    }
    else if(/^(?:🏰 본진 공격 \d+\/\d+|🎯 본진 공격 \d+\/\d+:)/.test(r)){
      kind='special';category='전투';m=r.match(/본진 공격\s*(\d+)\/(\d+):\s*(.+?)에게\s*방어 무시 피해\s*(\d+)\s*\((\d+)\/(\d+)\s*HP\)/);summary=m?`본진 방어 사격 ${m[1]} · ${m[3]} 피격`:/표적이 남지/.test(r)?'본진 방어 사격 · 표적 없음':'본진 방어 사격 결과';
    }
    else if((m=r.match(/^P([12]) 본진 파괴[.!]?\s*P([12]) 승리/))){kind='special';category='전투';summary=`P${m[1]} 본진 파괴 · P${m[2]} 승리`;
    }
    else if(/^(?:⚔️(?!.*의 명령:)|🟠|🔮|🚨|🎯|🏰|\[전투\]|\[P[12]\].*(?:공격|피해)|🤖 AI가 플레이어 본진을 공격|🤖 AI 공격:|.*실제 HP 감소\s*\d+)|(?:본진 공격 성공|기지 타격|본진 공격 빗나감|본진 피격|영창\/스웜 공격|영창\/무리 공격|스웜 분산 공격|스웜 단일 대상 공격|무리 분산 공격|무리 단일 대상 공격|아군 공격)/.test(r)){
      kind='combat';category='전투';const legacy=attackerFromRaw(r);summary=attackNarrative(r,ctx,legacy);
      if(/본진 공격 빗나감/.test(r))summary=pick('base-miss',[
        '본진을 향한 공격이 빗나갔다. 요새는 피해를 입지 않았다.',
        '공격은 본진을 비껴갔다. 본진 체력은 유지됐다.',
        '요새를 노린 공격이 목표를 놓쳤다.'
      ]);
      else if(/본진 공격 성공|기지 타격|본진 HP|🤖 AI가 플레이어 본진을 공격/.test(r))summary=pick('base-hit',[
        '공격이 상대 본진에 도달했다. 요새의 방어선이 흔들렸다.',
        '본진을 노린 공세가 명중했다. 요새가 타격을 받았다.',
        '적의 공격이 본진까지 파고들었다.'
      ]);
    }
    else if(/^🏰 .*본진 방어 공격 시작/.test(r)){
      kind='special';category='전투';m=r.match(/🏰\s*(P[12]) 본진 방어 공격 시작:\s*\((\d+),(\d+)\).*최대\s*(\d+)회/);summary=`${m?.[1]||'본진'} 방어 사격 시작${m?` · 표적 ${coord(Number(m[2]),Number(m[3]))}`:''}`;
    }
    else if(/^🏰 본진 공격 \d+\/\d+/.test(r)||/^🎯 본진 공격 \d+\/\d+:/.test(r)){
      kind='special';category='전투';m=r.match(/본진 공격\s*(\d+)\/(\d+):\s*(.+?)에게\s*방어 무시 피해\s*(\d+)\s*\((\d+)\/(\d+)\s*HP\)/);summary=m?`본진 방어 사격 ${m[1]} · ${m[3]} 피격`:/표적이 남지/.test(r)?'본진 방어 사격 · 표적 없음':'본진 방어 사격 결과';
    }
    else if(/^☠️ 고립 피해|^⚠️ 고립 피해/.test(r)){
      kind=/사망/.test(r)?'death':'special';category='전투';m=r.match(/고립 피해:\s*(.+?)(?: 사망| HP)/);const who=m?.[1]?.trim()||'유닛';summary=/사망/.test(r)?`‘${who}’${subjectParticle(who)} 고립된 지형에서 버티지 못하고 쓰러졌다.`:`‘${who}’가 고립 피해를 입었다.`;
    }
    else if(/^💀 |^☠️ |사망|쓰러졌습니다|파괴!?$/.test(r)||/독으로 쓰러졌/.test(r)){
      kind='death';category='전투';m=r.match(/^(?:💀|☠️)\s*(.+?)(?:\s*파괴|\s*사망|은\(는\) 독으로 쓰러졌)/);const who=m?.[1]?.replace(/^(?:아군\s+)/,'').trim()||'유닛';
      const events=Array.isArray(ctx?.damageEvents)?ctx.damageEvents:[];const event=events.slice().reverse().find(e=>String(e?.defender||'')===who&&safeNum(e?.beforeHp,1)>0&&safeNum(e?.afterHp,1)<=0);
      const dc=window.__v113DamageContext||null;const directAttacker=dc?.defender?.name===who?String(dc?.attacker?.name||''):'';const attacker=String(event?.attacker||directAttacker||'').trim();
      if(m)death={name:who,tag:directAttacker?String(dc.tag||''):String(event?.tag||'')};
      if(attacker)summary=pick(`death:${who}:${attacker}`,[`‘${attacker}’의 공격에 ‘${who}’의 생명이 다했다.`,`‘${attacker}’의 마지막 일격이 ‘${who}’${objectParticle(who)} 쓰러뜨렸다.`,`‘${who}’는 ‘${attacker}’의 공세를 버티지 못하고 전장에서 쓰러졌다.`]);
      else if(/독으로 쓰러졌/.test(r)||/독 피해/.test(r))summary=pick(`death-poison:${who}`,[`‘${who}’의 몸에 퍼진 독이 끝내 생명을 앗아갔다.`,`독이 퍼진 ‘${who}’${subjectParticle(who)} 더는 버티지 못하고 쓰러졌다.`,`‘${who}’의 생명력이 독에 잠식되어 전투가 끝났다.`]);
      else summary=`${who} 사망`;
    }
    else if(/^⚡ 기습 발동/.test(r)){
      kind='special';category='전투';m=r.match(/기습 발동:\s*(\d+)마리의\s*(.+?)가/);summary=m?`${m[2]} ${m[1]}마리 기습 발동`:'기습 특성 발동';
    }
    else if(/^⚜️ 팔라딘 영창 방호/.test(r)){kind='special';category='전투';summary='벨마르 서약성기사 영창 방호 발동';}
    else if(/^🦇 .*회피 발동/.test(r)){kind='special';category='전투';m=r.match(/^🦇\s*(.+?) 회피 발동/);summary=`${m?.[1]||'유닛'} 회피 발동`;
    }
    else if(/^🧪 독침 적중/.test(r)){kind='special';category='전투';m=r.match(/독침 적중:\s*(.+?)에게 독 부여/);summary=`${m?.[1]||'대상'} 독 부여`;
    }
    else if(/^🧪 독 피해/.test(r)){kind='special';category='전투';m=r.match(/독 피해:\s*(.+?) HP/);summary=`${m?.[1]||'대상'} 독 피해`;
    }
    else if(/^✨ 숲바람 정령 자연 회복|^👑 대군체 슬라임 왕의 점액/.test(r)){kind='special';category='전투';summary=/王슬라임|대군체 슬라임/.test(r)?'대군체 슬라임 회복':'숲바람 정령 회복';}
    else if(/^🐗 돌진 발동/.test(r)){kind='special';category='전투';m=r.match(/\((\d+)마리\)/);summary=`철니 멧돼지전사 ${m?.[1]||''}마리 돌진 준비`.replace(/\s+/g,' ').trim();}
    else if(/본진은 이번 전투 턴의 방어 공격을 이미 사용/.test(r)){kind='special';category='전투';summary='본진 방어 사격은 이미 사용됨';}
    else if(/^⚔️ (?:AI )?.+의 명령:/.test(r)){
      kind='special';category='전투';m=r.match(/^⚔️\s*(?:AI\s*)?(.+?)의 명령:\s*(.+?)\s+\(([A-H]\d+)\)\s*의 다음 몬스터 공격 ATK \+1/);summary=m?`${m[2].trim()} 다음 공격 ATK +1 부여`:'다음 몬스터 공격 강화 명령';
    }
    else if(/^⚡ 연쇄 번개/.test(r)){
      kind='special';category='전투';m=r.match(/연쇄 번개\s*(\d+):\s*([A-H]\d+)의\s*(.+?)에게 피해\s*(\d+)\s*\(확률\s*([\d.]+)%\)/);summary=m?`연쇄 번개 ${m[1]} · ${m[3]} 피격 · ${m[2]}`:'연쇄 번개 발동';
    }
    else if(/^🚀 (?:드워프 거석 투석기|드워프 성벽깨미 투석) 파편/.test(r)){
      kind='special';category='전투';m=r.match(/(드워프 거석 투석기|드워프 성벽깨미 투석) 파편:\s*([A-H]\d+)의\s*(.+?)에게 추가 피해\s*(\d+)\s*\(([^)]+)\)/);const label=m?.[1]||(/드워프 성벽깨미 투석/.test(r)?'드워프 성벽깨미 투석':'드워프 거석 투석기');summary=m?`${label} 파편 · ${m[3]} 피격 · ${m[2]}`:/대상이 없어 피해가 없었습니다/.test(r)?`${label} 파편 · 표적 없음`:`${label} 파편 발생`;
    }
    else if(/^🌀 (?:AI 융합 전술|슬라임 융합|융합 취소|융합 진행|융합 실패|융합 성공)/.test(r)||/^👑 융합 성공/.test(r)||/^💥 융합 실패/.test(r)){
      kind='special';category='전투';
      if(/융합 성공/.test(r))summary=String((r.match(/→\s*([^·(]+)\(/)||[])[1]||'슬라임').trim()+' 생성';
      else if(/융합 취소/.test(r))summary='슬라임 융합 취소 · 잔여 개체 복귀';
      else if(/융합 실패/.test(r))summary='슬라임 융합 실패 · 재료 소모';
      else if(/진행 중/.test(r))summary='슬라임 융합 대기 · 공격 불가';
      else if(/융합 시작/.test(r))summary='슬라임 융합 시작';
      else summary='AI 융합 전술 · 슬라임 집결';
    }
    else if(/^🏃 .*도망치기/.test(r)){
      kind='special';category='이동';m=r.match(/^🏃\s*(.+?)\s*도망치기/);summary=`${m?.[1]||'유닛'} 개체 분리`;
    }
    else if(/^🔥 (?:불사조의 귀환|재앙의 화상|잿불 저주|지옥불 잔향)/.test(r)){
      kind='special';category='전투';m=r.match(/^🔥\s*([^:]+):?\s*(.*)$/);const name=m?.[1]||'화염 효과';const target=(r.match(/:\s*([^(:]+?)(?:\s*\(|의 다음|은\(는\)|에게)/)||[])[1]?.trim();
      if(/不死|불사조/.test(name))summary=`${target||'불사조 서약기사'} 부활`;
      else if(/再|재앙의 화상/.test(name))summary=`${target||'대상'} 재앙의 화상 부여`;
      else if(/잿불 저주/.test(name))summary=`${target||'대상'} 다음 공격 ATK −1`;
      else summary=`${target||'대상'} 다음 턴 방어 무시 피해 예정`;
    }
    else if(/^❄️ |^👁️ 심연의 저주|^🪷 (?:AI 늪의 저주|늪의 저주|늪의 저주 성공|늪의 저주:)/.test(r)){
      kind='special';category='전투';
      if(/^❄️/.test(r)){if(/냉기 둔화에 면역/.test(r)){m=r.match(/^❄️\s*(.+?)\s*\(/);summary=`${m?.[1]||'대상'} 냉기 둔화 면역 · 효과 무효`;}else {m=r.match(/^❄️\s*(?:([^:]+):\s*)?(.+)/);summary=/이동력/.test(r)?`${(r.match(/❄️\s*(.+?)의 이동력/)||[])[1]||'대상'} 이동력 −1`:`${(m?.[1]||m?.[2]||'대상').trim()} 냉기 둔화`}}
      else if(/^👁️/.test(r)){m=r.match(/심연의 저주:\s*(.+?)의 다음 몬스터 공격 ATK −1/);summary=`${m?.[1]||'대상'} 다음 공격 ATK −1 저주`}
      else if(/실패/.test(r)){m=r.match(/늪의 저주 실패:\s*(.+?)\s*(?:\(|는)/);summary=`${m?.[1]||'대상'} 늪의 저주 실패 · 약화 없음`;}
      else if(/면역|무시/.test(r)){m=r.match(/늪의 저주:\s*(.+?)은\(는\)/);summary=`${m?.[1]||'대상'} 둔화 면역 · 효과 무효`;}
      else {m=r.match(/늪의 저주(?: 성공)?:?\s*(.+?)\s*(?:\(|의 다음|은\(는\))/);summary=m?`${m[1].trim()} 이동력 감소 효과`:'늪의 저주 발동';}
    }
    else if(/^🛡️ (?:실반 고룡 방패기사|고룡의 호위)/.test(r)||/^🔰 룬 방벽/.test(r)){
      kind='special';category='전투';
      if(/^🔰/.test(r)){m=r.match(/룬 방벽:\s*(.+?)가 받는 피해를\s*(\d+)\s*줄였습니다/);summary=`${m?.[1]||'드워프 룬방패병'} 피해 ${m?.[2]||''} 감소 · 룬 방벽`;}
      else if(/분담/.test(r))summary='고룡의 호위 · 피해 분담';
      else {m=r.match(/🛡️\s*(.+?)\s*\(/);summary=`${m?.[1]||'실반 고룡 방패기사'} 피해 분담 준비`;}
    }
    else if(/^🪞 거울 반사/.test(r)){
      kind='special';category='전투';m=r.match(/거울 반사:\s*(.+?)가\s*(.+?)에게\s*방어 무시 피해\s*(\d+)/);summary=m?`${m[1]} 거울 반사 · ${m[2]}에게 피해 ${m[3]}`:'거울 반사 발동';
    }
    else if(/^🕷️ 검은등 독거미의 약독/.test(r)){
      kind='special';category='전투';m=r.match(/약독:\s*(.+?)에게 다음 자기 턴 시작 피해\s*(\d+)을 부여했습니다.*?\(([^)]+)\)/);summary=m?`${m[1]} 약독 부여 · 다음 턴 피해 ${m[2]}`:'검은등 독거미 약독 발동';
    }
    else if(/^🪽 공중 선회/.test(r)){
      kind='special';category='전투';m=r.match(/^🪽\s*공중 선회:\s*(.+?)가 공격을 완전히 회피/);summary=`${m?.[1]||'절벽날개 와이번'} 공격 회피`;
    }
    else if(/^🪽 천상의 축복/.test(r)){
      kind='special';category='전투';m=r.match(/^🪽\s*천상의 축복:\s*(.+?)\s*\(([A-H]\d+)\)\s*HP \+1/);summary=m?`${m[1]} 천상의 축복 · HP +1`:'천상의 축복 · 아군 회복';
    }
    else if(/^🐗 철니 멧돼지전사의 돌진 보너스가 사용되지 않아 사라졌습니다/.test(r)){
      kind='special';category='전투';m=r.match(/\(([^)]+)\)/);summary=`철니 멧돼지전사 돌진 보너스 소멸${m?` · ${m[1]}`:''}`;
    }
    else if(/^🌀 융합 취소/.test(r)){kind='special';category='전투';summary='슬라임 융합 취소 · 잔여 개체 복귀';}
    else if(/^💥 융합 실패/.test(r)){kind='special';category='전투';summary='슬라임 융합 실패 · 재료 소모';}
    else if(/^⚠️ 슬라임 재배치 실패/.test(r)){kind='special';category='전투';m=r.match(/실패:\s*(.+?)을 배치할/);summary=`${m?.[1]||'슬라임'} 재배치 실패`; }
    else if(/^\[AI 오류\] 선택한 소환 비용/.test(r)){kind='special';category='소환';summary='AI 소환 취소 · 비용 부족';}
    else if(/^🎲 럭키스트라이크/.test(r)){
      kind='special';category='전투';summary=/성공/.test(r)?'럭키스트라이크 발동 · 방어 무시 피해 1':'럭키스트라이크 실패 · 피해 없음';
    }
    else if(/^🐗 철니 멧돼지전사 돌진 준비/.test(r)){
      kind='special';category='전투';m=r.match(/^🐗\s*(.+?):\s*직선\s*(\d+)칸/);const boar=(m?.[1]||'철니 멧돼지전사').replace(/\s*돌진 준비$/,'');summary=`${boar} 돌진 준비${m?` · ${m[2]}칸`:''} · 다음 공격 ATK +1`;
    }
    else if(/^🌀 AI 융합 전술/.test(r)){
      kind='special';category='이동';summary='AI 융합 전술 · 슬라임 집결';
    }
    else if(/^🔥 |^❄️ |^👁️ |^🪷 |^🚀 |^🪽 |^🪞 |^🕷️ |^🔰 |^🛡️ |^🐗 |^🎲 |^🌀 |^🏃 |^⚡ |^⚔️ /.test(r)&&/(?:발동|적중|피격|피해|공격|이동|파괴|생성|소환|회피|돌진|저주|회복|부여|합체|융합|명령|분리|증가|감소|차감|사용|교환|획득)/.test(r)){
      kind='special';category=/이동|길|분리|집결/.test(r)?'이동':'전투';
      const cleaned=r.replace(/^[^\s]+\s*/,'').replace(/[.!]+$/,'').trim();
      summary=cleaned.length>74?cleaned.slice(0,71)+'…':cleaned;
    }
    else return null;
    let details=detailBase(r,ctx,meta,kind);
    if(kind==='special'&&/기습 발동/.test(r))details.push('기습 효과: 소환 턴에 이동 및 몬스터 공격 가능 · 소환 턴 본진 공격 불가');
    if(kind==='special'&&/본진 방어 공격 시작/.test(r))details.push('본진 방어 사격: 방어력 무시 피해 1 · 최대 2회');
    if(kind==='special'&&/방어 공격을 이미 사용/.test(r))details.push('이번 요청에서는 추가 탄환·명중 판정·HP 변화가 발생하지 않았습니다.');
    if(kind==='resource-exchange')details.push('이 항목에는 요청한 교환 전후 자원 변화가 원본 로그에 기록된 범위로 보존됩니다.');
    return {owner,category,kind,summary,details,death};
  }
  let lastOwner=null,round=1;
  function appendActionLog(rec){
    const box=$('game-log');if(!box)return false;
    // Lab watch has its own event surface. Never divert its log into the normal game log.
    if(window.__operatorAiLabActive)return false;
    if(window.dttRecordUI)window.dttRecordUI.turn(box);else if(rec.owner===1||rec.owner===2){
      if(lastOwner!==null&&lastOwner!==rec.owner){if(lastOwner===2&&rec.owner===1)round++;const turn=document.createElement('div');turn.className='v119-turn-divider';turn.textContent=`${round}라운드 · P${rec.owner} 차례`;box.appendChild(turn);}
      lastOwner=rec.owner;
    }
    const row=document.createElement('div');row.className=`v119-log-row v147-log-row ${rec.owner===1?'log-entry-p1':rec.owner===2?'log-entry-p2':'log-entry-sys'}`;
    const cat=document.createElement('span');const catClass=rec.category==='전투'?'v119-cat-combat':rec.category==='소환'?'v119-cat-summon':rec.category==='지형 확장'||rec.category==='지형 파괴'?'v119-cat-terrain':rec.category?.startsWith('자원')?'v119-cat-resource':'';cat.className=`v119-cat ${catClass}`;cat.textContent=rec.category;row.appendChild(cat);
    if(rec.owner===1||rec.owner===2){const p=document.createElement('span');p.className='v119-player';p.textContent=`P${rec.owner}`;row.appendChild(p);}
    const line=document.createElement('span');line.className='v119-summary v147-summary';line.textContent=visible(rec.summary);row.appendChild(line);
    const disclosure=document.createElement('details');disclosure.className='v119-details v147-disclosure';const summary=document.createElement('summary');summary.textContent='자세히';const body=document.createElement('div');body.className='v119-details-body v147-details-body';
    for(const item of [...new Set((rec.details||[]).filter(Boolean))]){const div=document.createElement('div');div.textContent=visible(item);body.appendChild(div);}disclosure.append(summary,body);row.appendChild(disclosure);
    window.dttRecordUI?.decorate(row,rec,dttBattleReport.hits);
    box.appendChild(row);return true;
  }
  const oldAnimate=window.animateMove;
  if(typeof oldAnimate==='function'&&!oldAnimate.__v147MoveTrace){const traced=function(sr,sc,tr,tc){window.__v147LastMove={from:{r:Number(sr),c:Number(sc)},to:{r:Number(tr),c:Number(tc)},at:Date.now()};return oldAnimate.apply(this,arguments);};traced.__v147MoveTrace=true;window.animateMove=traced;try{animateMove=traced;}catch(_){}}
  const style=document.createElement('style');style.id='v147-unified-log-style';style.textContent=`
    #game-log .v147-log-row{padding-top:5px;padding-bottom:5px;line-height:1.45;overflow-wrap:anywhere}
    #game-log .v147-summary{display:inline;color:inherit;line-height:1.5}
    #game-log .v147-disclosure{display:inline-block!important;vertical-align:baseline;margin:0 0 0 8px;font-size:10px}
    #game-log .v147-disclosure>summary{display:inline-block;cursor:pointer;color:#93c5fd;font-size:10px;font-weight:800;text-decoration:underline;text-underline-offset:2px;list-style:none;white-space:nowrap}
    #game-log .v147-disclosure>summary::-webkit-details-marker{display:none}
    #game-log .v147-disclosure>summary:before{content:'＋ ';font-size:9px}
    #game-log .v147-disclosure[open]{display:block!important;margin:5px 0 0 0}
    #game-log .v147-disclosure[open]>summary:before{content:'− '}
    #game-log .v147-details-body{display:block;margin:5px 0 2px;padding:7px 9px;border-left:2px solid #475569;background:rgba(15,23,42,.7);border-radius:0 5px 5px 0;line-height:1.55;overflow-wrap:anywhere;white-space:pre-wrap}
  `;document.head.appendChild(style);
  if(typeof previousLog==='function'){
    const wrapped=function(msg,type='sys'){
      // Work e8: future plans and evaluation reasons are private, including legacy fallback.
      const text=String(msg??'').trim();
      if(/^(?:\[(?:P[12]|SYS)\]\s*)*(?:\[AI (?:비축|계획|판단|전술 성향|특수 소환 보류)[^\]]*\]|AI 판단\s*[:：])/.test(text))return;
      const rec=recordFor(String(msg??''),type);
      if(rec&&appendActionLog(rec))return;
      return previousLog.apply(this,arguments);
    };
    wrapped.__v147UnifiedActionLog=true;window.logMessage=wrapped;try{logMessage=wrapped;}catch(_){}
  }
  const oldStart=window.startGame;
  if(typeof oldStart==='function'&&!oldStart.__v147LogReset){const wrappedStart=function(){lastOwner=null;round=1;variants && Object.keys(variants).forEach(k=>delete variants[k]);return oldStart.apply(this,arguments);};wrappedStart.__v147LogReset=true;window.startGame=wrappedStart;try{startGame=wrappedStart;}catch(_){}}
  document.title='브린홀트의 유희 · v'+VERSION+' OPERATOR · 전투 묘사·요약 로그';
  const h=document.querySelector('h1');if(h)h.innerHTML=h.innerHTML.replace(/1\.10\.\d+/g,VERSION);
  const badge=document.querySelector('.version');if(badge)badge.textContent='ver. '+VERSION+' OPERATOR · 전투 요약 로그';
  const changes=$('changelog-box');if(changes&&!$('v147-unified-log-note')){const d=document.createElement('div');d.id='v147-unified-log-note';d.style.cssText='padding:8px 0;border-bottom:1px solid #334155';d.innerHTML='<b>ver. 1.10.47 · 행동 로그 요약·상세 분리와 무기/역할 기반 전투 묘사</b><br>• 자원 획득·교환·사용, 이동·합체, 소환, 길 생성·파괴, 일반 공격·영창·공성·본진 공격, 주요 상태 효과와 사망을 짧은 요약 + 접이식 자세히로 통일합니다.<br>• 자세히에는 원본 로그와 기록된 좌표·자원·피해 계산·HP 변화·특수 효과를 보존합니다. 기록되지 않은 확률이나 주사위 결과는 추정해 만들지 않습니다.<br>• 전투 묘사는 몬스터 이름/역할에 따라 화살·투석·마력·독침·돌진·발톱·기습·검격·근접 공격 표현을 구분하고 문구 변형을 제공합니다. 표적의 장비나 능력이 확인되지 않으면 갑옷·방패 등 특정 장비를 임의로 단정하지 않습니다.';changes.insertBefore(d,changes.firstChild);}
  window.__v147Audit={version:VERSION,installed:true,previousLogger:typeof previousLog==='function',categories:['resource-roll','resource-exchange','resource-use','move','merge','summon','terrain-create','terrain-destroy','combat','special','death'],detailedRawPreserved:true};
})();
