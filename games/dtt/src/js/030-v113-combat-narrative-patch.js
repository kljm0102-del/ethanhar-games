
(function(){
  'use strict';
  if(window.__v113NarrativePatchInstalled)return;
  window.__v113NarrativePatchInstalled=true;
  const $=id=>document.getElementById(id);
  const style=document.createElement('style');style.id='v113-narrative-style';style.textContent=`
    .v113-event-line{display:inline;color:inherit;line-height:1.45}
    .v113-event-details{display:inline-block;vertical-align:baseline;margin-left:7px;font-size:10px;color:#cbd5e1}
    .v113-event-details>summary{display:inline;cursor:pointer;list-style:none;color:#93c5fd;text-decoration:underline;text-underline-offset:2px;font-size:10px;font-weight:800;white-space:nowrap}
    .v113-event-details>summary::-webkit-details-marker{display:none}
    .v113-event-details>summary:before{content:'＋ ';font-size:9px}
    .v113-event-details[open]>summary:before{content:'− '}
    .v113-event-detail-body{display:block;margin:6px 0 3px;padding:8px 10px;border-left:2px solid #64748b;background:rgba(15,23,42,.72);border-radius:0 6px 6px 0;color:#cbd5e1;font-size:11px;line-height:1.5;white-space:normal;overflow-wrap:anywhere;max-width:100%}
    .v113-detail-head{font-weight:800;color:#e2e8f0;margin:2px 0}
    .v113-detail-row{margin:2px 0}
    .v113-death-note{display:block;margin-top:4px;color:#fca5a5;font-weight:800}
    .v113-impact{color:#fde68a;font-weight:700}
    #game-log .v113-event-details[open]{display:block;margin:5px 0 0 0}
    #game-log .v113-event-details[open]>.v113-event-detail-body{margin-left:0}
  `;document.head.appendChild(style);
  const esc=v=>String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  const liveBoard=()=>typeof board!=='undefined'?board:(window.board||[]);
  const liveRoster=()=>typeof MONSTER_TYPES!=='undefined'?MONSTER_TYPES:(window.MONSTER_TYPES||[]);
  const coord=(r,c)=>`${String.fromCharCode(65+Number(c||0))}${Number(r||0)+1}`;
  const uniq=arr=>[...new Set((arr||[]).filter(Boolean))];
  const cloneUnit=u=>({name:String(u?.name||'알 수 없는 몬스터'),owner:Number(u?.owner||0),level:Number(u?.level||1),atk:Number(u?.atk||0),def:Number(u?.def||0),hp:Number(u?.hp||0),maxHp:Number(u?.maxHp||u?.hp||0),range:Number(u?.range||1),role:String(u?.role||''),isSpellcaster:!!(u?.isSpellcaster||liveRoster().find(m=>m.name===u?.name)?.isSpellcaster),hasMovedThisTurn:!!u?.hasMovedThisTurn,remainingAttacks:Number(typeof window.getUnitRemainingAttacks==='function'?window.getUnitRemainingAttacks(u):(u?.remainingAttacks??u?.attacks??1)),chargeReady:!!u?.chargeReady,antiSwarmSplash:u?.antiSwarmSplash?{...u.antiSwarmSplash}:null});
  function isSpellcaster(u){return !!(u?.isSpellcaster||liveRoster().find(m=>m.name===u?.name)?.isSpellcaster);}
  function snapshotCell(cell){return {type:cell?.type||'empty',units:(cell?.units||[]).map(cloneUnit)};}
  const oldResolve=window.resolveUnitAttack;
  if(typeof oldResolve==='function')window.resolveUnitAttack=function(unit,sr,sc,tr,tc,player=currentPlayer,allowFriendly=false){
    const src=liveBoard()?.[sr]?.[sc],target=liveBoard()?.[tr]?.[tc],previous=window.__v113CombatContext;
    const ctx={sr:Number(sr),sc:Number(sc),tr:Number(tr),tc:Number(tc),player:Number(player),targetType:target?.type||'empty',sourceUnits:(src?.units||[]).map(cloneUnit),targetCell:snapshotCell(target),targetUnits:(target?.units||[]).map(cloneUnit),distance:typeof window.getAttackDistance==='function'?window.getAttackDistance(sr,sc,tr,tc,target?.type||''):Math.abs(tr-sr)+Math.abs(tc-sc),spellDistance:Math.abs(tr-sr)+Math.abs(tc-sc),allowFriendly:!!allowFriendly,spellSplash:null,spellSplashCell:null,damageEvents:[]};
    window.__v113CombatContext=ctx;
    try{return oldResolve.apply(this,arguments);}finally{window.__v113CombatContext=previous;}
  };
  const oldSpell=window.v201ResolveSpellAttack;
  if(typeof oldSpell==='function')window.v201ResolveSpellAttack=function(unit,sr,sc,tr,tc,player,splashPos=null){
    const ctx=window.__v113CombatContext;
    if(ctx){ctx.spellSplash=splashPos?{r:Number(splashPos.r),c:Number(splashPos.c)}:null;ctx.spellSplashCell=splashPos?snapshotCell(liveBoard()?.[splashPos.r]?.[splashPos.c]):null;}
    return oldSpell.apply(this,arguments);
  };
  const oldDamage=window.v195ApplyDamageToUnit;
  if(typeof oldDamage==='function')window.v195ApplyDamageToUnit=function(cell,defender,damage,attacker,player,detailList,tag=''){
    const previous=window.__v113DamageContext;const beforeHp=Number(defender?.hp||0);const ctx=window.__v113CombatContext||null;
    window.__v113DamageContext={attacker:attacker?cloneUnit(attacker):null,defender:defender?cloneUnit(defender):null,requestedDamage:Math.max(0,Number(damage)||0),beforeHp,tag:String(tag||''),player:Number(player)};
    try{const result=oldDamage.apply(this,arguments);const afterHp=Number(defender?.hp||0);if(ctx&&defender)ctx.damageEvents.push({attacker:attacker?String(attacker.name||''):null,defender:String(defender.name||''),requestedDamage:Math.max(0,Number(damage)||0),beforeHp,afterHp,appliedDamage:Math.max(0,beforeHp-afterHp),tag:String(tag||'')});return result;}finally{window.__v113DamageContext=previous;}
  };
  const oldLog=window.logMessage;
  if(typeof oldLog!=='function')return;
  let deferredDeaths=[];
  let deathFlushTimer=null;
  const isActionSummary=raw=>/⚔️ (?:스웜 분산 공격|스웜 단일 대상 공격)|🟠 아군 공격|🔮 영창\/스웜 공격|\[공성 파괴 (?:성공|실패)\]|🚨 본진 피격|🎯 본진 공격 빗나감/.test(raw);
  function renderHtml(summary,details,deathItems=[]){
    const body=(details||[]).filter(Boolean).map(x=>`<div class="v113-detail-row">${x}</div>`).join('');
    const dead=(deathItems||[]).map(d=>`<div class="v113-death-note">☠ ${esc(d.name)}의 생명이 다해 전장에서 쓰러졌다.</div>`).join('');
    const disclosure=body?`<details class="v113-event-details"><summary>자세히</summary><div class="v113-event-detail-body">${body}</div></details>`:'';
    return `<span class="v113-event-line">${esc(summary)}</span>${dead}${disclosure}`;
  }
  function parseDamage(raw){let m=raw.match(/총 피해\s*(\d+)/)||raw.match(/피해 합계\s*(\d+)/);return m?Number(m[1]):null;}
  const v113LastNarrativeVariant=Object.create(null);
  function pickNarrative(key,choices){
    if(!Array.isArray(choices)||!choices.length)return '';
    if(choices.length===1)return choices[0];
    let idx=Math.floor(window.dttPresentationRandom()*choices.length);
    if(v113LastNarrativeVariant[key]===idx)idx=(idx+1+Math.floor(window.dttPresentationRandom()*(choices.length-1)))%choices.length;
    v113LastNarrativeVariant[key]=idx;return choices[idx];
  }
  function impactText(n,misses=0){
    if(n===null)return '';
    if(n<=0){
      if(misses>0)return pickNarrative('impact-zero-miss',[
        '일부 공격은 빗나갔고, 유효한 피해를 남기지 못했다.',
        '공격이 엇갈렸고, 남은 타격도 끝내 상처로 이어지지 않았다.',
        '몇 차례 공격이 허공을 갈랐다. 이번 공세는 피해를 만들지 못했다.',
        "공세는 거셌지만 끝내 표적을 꿰뚫지 못했다. 이번 타격으로 줄어든 HP는 없다.",
        "공격 궤적이 빗나가며 허무하게 흩어졌다. 유효타는 나오지 않았다.",
        "전열이 움직였지만 빈틈을 만들지는 못했다. 피해 없이 공격이 끝났다."
      ]);
      return pickNarrative('impact-zero-block',[
        '타격은 닿았지만 방어를 뚫지 못했다.',
        '공격이 표적에 닿았으나, 방어선은 끝내 무너지지 않았다.',
        '충격은 전해졌지만 유효한 피해는 없었다.',
        "충격이 방어에 흡수됐다. 상대의 생명력에는 변화가 없었다.",
        "공격은 막혔고, 방어선은 흔들림 없이 버텼다.",
        "타격음만 울렸을 뿐, 유효한 상처는 남지 않았다."
      ]);
    }
    if(n===1)return pickNarrative('impact-1',[
      '가벼운 상처 하나를 남겼다.',
      '얕은 상처가 갑옷 틈을 스쳤다.',
      '작지만 분명한 상처가 전투의 흔적을 새겼다.',
        "가벼운 타격이 한 줄의 상처를 남겼다.",
        "공격이 방어의 빈틈을 스쳐 작은 피해를 냈다.",
        "표적이 간신히 충격을 견뎠지만 상처 하나는 피하지 못했다."
      ]);
    if(n===2)return pickNarrative('impact-2',[
      '몇 군데에 상처를 남겼다.',
      '두어 차례의 타격이 빈틈을 파고들었다.',
      '상처가 겹치며 상대의 자세가 흐트러졌다.',
        "두 차례의 충격이 겹치며 상대의 기세를 꺾었다.",
        "짧은 공세가 연속으로 꽂혀 작은 틈을 벌렸다.",
        "상대는 자세를 추슬렀지만 피해를 피하지는 못했다."
      ]);
    if(n<=4)return pickNarrative('impact-3-4',[
      '깊은 상처를 남기며 상대를 흔들었다.',
      '무거운 충격이 상대의 자세를 무너뜨렸다.',
      '단단한 일격이 방어선을 거세게 흔들었다.',
        "묵직한 일격이 전열을 흔들고 상처를 깊게 남겼다.",
        "공격이 방어 틈으로 파고들어 상대를 크게 흔들었다.",
        "연속된 충격이 쌓여 상대의 버티는 힘을 깎았다."
      ]);
    if(n<=7)return pickNarrative('impact-5-7',[
      '거센 맹공에 상대가 크게 휘청였다.',
      '연이은 타격이 상대를 뒤로 밀어냈다.',
      '충격이 겹겹이 쌓이며 상대의 균형이 무너졌다.',
        "쉴 새 없는 공격이 상대의 균형을 무너뜨렸다.",
        "강한 타격이 연달아 이어지며 방어가 흔들렸다.",
        "상대는 거센 공세에 밀려 한동안 자세를 되찾지 못했다."
      ]);
    if(n<=11)return pickNarrative('impact-8-11',[
      '집중된 공격이 상대의 전열을 뒤흔들었다.',
      '쉴 틈 없는 맹공이 방어선을 깊숙이 파고들었다.',
      '연속된 타격이 상대의 버티는 힘을 크게 꺾었다.',
        "연이은 공격이 방어선을 파고들며 전열을 흔들었다.",
        "거센 공세가 상대의 버티는 힘을 눈에 띄게 깎아냈다.",
        "쉴 틈 없는 타격이 이어져 상대가 큰 충격을 받았다."
      ]);
    return pickNarrative('impact-12-plus',[
      '압도적인 타격이 상대를 짓눌렀다.',
      '쏟아진 힘을 견디지 못한 상대의 전열이 무너졌다.',
      '전장을 뒤흔든 일격이 상대를 완전히 몰아붙였다.',
        "거대한 충격이 전장을 울리고 상대를 압도했다.",
        "방어선을 넘어선 맹공이 상대의 전열을 완전히 흔들었다.",
        "쏟아진 공격을 견디지 못한 상대가 크게 무너졌다."
      ]);
  }
  function detailSegments(raw){
    let m=raw.match(/총 피해\s*\d+(?:\s*\(스플래시\s*\d+회\))?\s*·\s*([\s\S]*)$/);
    if(!m)m=raw.match(/피해 합계\s*\d+\s*·\s*([\s\S]*)$/);
    return m?m[1].split(' | ').map(x=>x.trim()).filter(Boolean):[];
  }
  function partNames(part){
    const ix=part.indexOf('→');if(ix<0)return null;
    let left=part.slice(0,ix).trim(),right=part.slice(ix+1).trim();
    left=left.replace(/^(?:주 대상|인접 칸)\s+/,'').replace(/\s+스플래시$/,'').trim();
    const marker=right.search(/\s+(?:빗나감|일반\s+\d|럭키\s+\d|\d+\s+피해|\+\d+)(?:\s|\(|$)/);
    const target=(marker>=0?right.slice(0,marker):right).trim();
    return {attacker:left,target,side:part.startsWith('인접 칸 ')?'side':part.startsWith('주 대상 ')?'main':'normal',part};
  }
  function findUnit(arr,name){return (arr||[]).find(u=>u.name===name)||null;}
  function getTargetSnapshot(ctx,parsed){
    if(parsed?.side==='side'&&ctx?.spellSplashCell)return ctx.spellSplashCell.units||[];
    return ctx?.targetUnits||[];
  }
  function chanceFor(ctx,att,parsed){
    if(!ctx||!att)return null;
    try{
      const d=parsed?.side==='side'&&ctx.spellSplash?Math.abs(ctx.spellSplash.r-ctx.sr)+Math.abs(ctx.spellSplash.c-ctx.sc):(isSpellcaster(att)?ctx.spellDistance:ctx.distance);
      let targetType=ctx.targetType;
      if(parsed?.side==='side'&&ctx.spellSplashCell)targetType=ctx.spellSplashCell.type;
      const base=typeof window.v196HitChance==='function'?window.v196HitChance(att,d,targetType):(Number(att.range)<=1||(d===1&&!att.hasMovedThisTurn)?1:.75);
      return isSpellcaster(att)&&parsed?.side!=='normal'?0.75*base:base;
    }catch(_){return null;}
  }
  function calcDetail(part,ctx,isSpell){
    const parsed=partNames(part);if(!parsed||!ctx)return null;
    const att=findUnit(ctx.sourceUnits,parsed.attacker);const defenders=getTargetSnapshot(ctx,parsed);const def=findUnit(defenders,parsed.target);
    if(!att||!def)return null;
    const lines=[];
    const chance=chanceFor(ctx,att,parsed);
    if(chance!==null){const miss=/빗나감/.test(part);lines.push(`명중 판정: ${(chance*100).toFixed(chance*100%1?1:0)}% · 실제 결과 ${miss?'빗나감':'적중'}`);}
    if(isSpell&&isSpellcaster(att)&&parsed.side!=='normal'){
      const half=Math.floor(Number(att.atk||0)/2),effective=Number(def.def||0),raw=half-effective;
      lines.push(`피해 계산: ⌊공격력 ${att.atk} ÷ 2⌋ = ${half}, ${half} − 방어력 ${effective} = ${raw}`);
      if(raw<=0){const p=typeof window.v195LuckyProbability==='function'?window.v195LuckyProbability(half,effective):1/6;const roll=part.match(/D6=(\d+)/);const dmg=part.match(/(\d+)\s+피해/);const damage=dmg?Number(dmg[1]):(/영창 빗나감/.test(part)?0:null);let luckyText=`럭키스트라이크 확률 ${(p*100).toFixed(1)}%`;if(roll){const d6=Number(roll[1]);luckyText+=` · 주사위 ${d6}`;if((effective-half)===1&&d6===5)luckyText+=` · 추가 50% 판정 ${damage===1?'성공':'실패'}`;else if(d6!==null)luckyText+=` · ${damage===1?'성공':'실패'}`;}lines.push(luckyText);}
      if(def.name==='벨마르 서약성기사')lines.push('대상은 영창 방호 특수효과를 가질 수 있으며, 별도의 ‘팔라딘 영창 방호’ 기록이 있다면 그 수치가 최종 피해 조정 결과입니다.');
    } else {
      let effectiveDef=Number(def.def||0),effectiveAtk=Number(att.atk||0);
      if(att.name==='검은서약 기사'&&Number(def.owner)!==Number(att.owner))effectiveDef=Math.max(0,effectiveDef-1);
      if(att.name==='철니 멧돼지전사'&&att.chargeReady)effectiveAtk+=1;
      const raw=effectiveAtk-effectiveDef;
      const normalResult=part.match(/(?:^|\s)일반\s+(\d+)/),luckyResult=part.match(/(?:^|\s)럭키\s+(\d+)/);
      const roll=part.match(/D6=(\d+)/);const observedDamage=normalResult?Number(normalResult[1]):luckyResult?Number(luckyResult[1]):null;
      if(/빗나감/.test(part))lines.push(`피해 계산 전 종료: 명중 실패로 피해 0`);
      else if(normalResult){
        if(raw>0&&raw===observedDamage)lines.push(`피해 계산: 공격력 ${effectiveAtk} − 방어력 ${effectiveDef} = ${raw}`);
        else lines.push(`기록된 일반 피해: ${observedDamage} · 임시 능력 보정 또는 특수효과가 반영될 수 있으므로 실제 전투 로그의 결과값을 우선합니다.`);
      }
      else if(luckyResult||raw<=0){
        const p=typeof window.v195LuckyProbability==='function'?window.v195LuckyProbability(effectiveAtk,effectiveDef):1/6;
        let luckyText=`공격력 ${effectiveAtk} − 방어력 ${effectiveDef} = ${raw} · 럭키스트라이크 성공 확률 ${(p*100).toFixed(1)}%`;
        if(roll){const d6=Number(roll[1]);luckyText+=` · D6=${d6}`;if((effectiveDef-effectiveAtk)===1&&d6===5)luckyText+=` · 추가 50% 판정 ${observedDamage===1?'성공':'실패'}`;else luckyText+=` · ${observedDamage===1?'성공':'실패'}`;}
        lines.push(luckyText);
      }else lines.push(`실제 기록된 피해: ${observedDamage??'기록값 없음'}`);
    }
    return lines.map(x=>esc(x)).join('<br>');
  }
  function commonCalcDetails(raw,ctx,isSpell){
    const out=[];
    if(ctx){out.push(`<span class="v113-detail-head">행동 정보</span>`);out.push(`공격 위치 ${coord(ctx.sr,ctx.sc)} → 대상 위치 ${coord(ctx.tr,ctx.tc)} · 거리 ${isSpell?ctx.spellDistance:ctx.distance}`);out.push(`공격 칸의 스택 ${ctx.sourceUnits.length}개체 · 대상 칸의 최초 개체 ${ctx.targetUnits.length}개체`);}
    const segments=detailSegments(raw);
    if(segments.length){out.push('<span class="v113-detail-head">개체별 판정</span>');for(const part of segments){const calc=calcDetail(part,ctx,isSpell);out.push(`${esc(part)}${calc?`<br><span style="color:#93c5fd">${calc}</span>`:''}`);}}
    const lucky=typeof window.v195LuckyProbability==='function';
    if(isSpell)out.push('영창 기본 피해는 ⌊공격력 ÷ 2⌋ − 방어력입니다. 계산 결과가 0 이하이면 럭키스트라이크 판정을 합니다. 각 대상 칸의 명중 판정은 독립적입니다.');
    if(!segments.length)out.push(`실제 기록: ${esc(raw)}`);
    if(/스플래시\s*\d+회/.test(raw)||/스플래시→/.test(raw))out.push('스플래시 피해는 본 공격과 별도 효과로 계산되며, 세부 발동 기록은 원문 결과에 표시되어 있습니다.');
    return out;
  }
  function weaponPhrase(unit){
    const t=`${unit?.name||''} ${unit?.role||''}`;
    if(/공성|투석|화포|발리스타|드워프 거석 투석기/.test(t))return '투석';
    if(/독침/.test(t))return '독침 공격';
    if(/궁수|사수|저격|석궁|화살|투척/.test(t))return '원거리 사격';
    if(/암살|도적|기습|실반 귀족 궁수/.test(t))return '기습';
    if(/박쥐/.test(t))return '날카로운 발톱 공격';
    if(/멧돼지|돌진/.test(t))return '돌진';
    if(/마법|마도|정령|사제|사령술사|영창/.test(t))return '마력 공격';
    if(/기사|전사|병사|검|골렘|트롤|슬라임|군주|방패/.test(t))return '무기 공격';
    return '공격';
  }
  function attackNarrative(raw,ctx,deaths){
    const spell=raw.startsWith('🔮 영창/스웜 공격');
    const calculatedTotal=parseDamage(raw)??0;
    const hasAppliedDamage=!!(ctx&&Array.isArray(ctx.damageEvents)&&ctx.damageEvents.length);
    const total=hasAppliedDamage?ctx.damageEvents.reduce((sum,event)=>sum+Number(event.appliedDamage||0),0):calculatedTotal;
    const missMatch=raw.match(/미스\s*(\d+)/)||raw.match(/주 대상 실패\s*(\d+)/);
    const misses=missMatch?Number(missMatch[1]):0;
    const parts=detailSegments(raw).map(partNames).filter(Boolean);
    const targetNames=uniq(parts.map(x=>x.target));
    const sourceUnits=ctx?.sourceUnits||[];const sourceNames=uniq(sourceUnits.map(x=>x.name));
    const count=sourceUnits.length||new Set(parts.map(x=>x.attacker)).size||1;
    const sourceName=sourceNames.length===1?sourceNames[0]:sourceNames.slice(0,3).join('·')||uniq(parts.map(x=>x.attacker)).slice(0,2).join('·')||'전투 부대';
    const actorLabel=count>1?`‘${sourceName}’ 스웜(${count})`:`‘${sourceName}’`;
    const targetLabel=targetNames.length===1?`‘${targetNames[0]}’`:targetNames.length>1?`${targetNames.slice(0,3).map(n=>`‘${n}’`).join('·')}${targetNames.length>3?' 등':''}`:'적 부대';
    let summary='';
    if(spell){
      const hm=raw.match(/주 대상 명중\s*(\d+)/),sm=raw.match(/인접 칸 명중\s*(\d+)/);
      const mainHits=hm?Number(hm[1]):0,sideHits=sm?Number(sm[1]):0;
      if(total>0)summary=pickNarrative('spell-open',[
        `${actorLabel}의 영창이 ${targetLabel}을 향해 쏟아졌다.`,
        `응축된 마력이 전장을 가르며 ${targetLabel}에게 뻗어 나갔다.`,
        `${actorLabel}의 주문이 낮게 울리고, 마력이 ${targetLabel}을 덮쳤다.`,
        `허공에 새겨진 주문의 빛이 ${targetLabel}을 향해 일제히 터져 나왔다.`,
        `${actorLabel}의 주문이 완성되자 응축된 마력이 ${targetLabel}을 향해 폭발했다.`,
        `마력의 궤적이 전장을 가로질러 ${targetLabel}에게 쇄도했다.`,
        `영창이 끝나자 빛나는 기운이 ${targetLabel}을 덮쳤다.`
      ])+' '+impactText(total,misses);
      else if(mainHits===0&&sideHits===0)summary=pickNarrative('spell-miss',[
        `${actorLabel}의 영창이 표적을 비껴 갔다. 마력은 허공에서 흩어졌다.`,
        `주문은 뻗어 나갔지만 표적을 붙잡지 못했다. 피해는 없었다.`,
        `마력이 ${targetLabel}을 스치지 못한 채 흩어졌다. 이번 영창은 성과를 거두지 못했다.`,
        "영창은 목표를 향했지만 궤도가 어긋났다. 마력은 허공에 흩어졌다.",
        "주문이 발동했으나 표적을 비껴 갔다. 이번 공격은 피해를 주지 못했다.",
        "마법의 빛이 목표 옆을 스쳐 지나가며 아무런 상처도 남기지 않았다."
      ]);
      else summary=pickNarrative('spell-block',[
        `${actorLabel}의 영창은 적중했지만, 방어를 뚫지는 못했다.`,
        `마력이 표적에 닿았으나, 방어막이 힘을 삼켜 피해를 막았다.`,
        `주문은 정확히 닿았다. 그러나 ${targetLabel}의 방어가 끝내 버텨 냈다.`,
        "주문은 표적에 닿았지만, 단단한 방어에 가로막혔다.",
        "마력이 충돌했으나 상대의 방어가 힘을 버텨 냈다.",
        "영창이 정확히 적중했지만 유효한 피해로 이어지지는 않았다."
      ]);
      if(sideHits>0)summary+=' 인접한 칸에도 마력이 번졌다.';
    }else{
      const single=sourceUnits.length===1?sourceUnits[0]:null;
      const weapon=weaponPhrase(single||{name:sourceName,role:''});
      const attackNoun=sourceUnits.length>1?'일제 공격':weapon;
      if(total>0){
        const opening=sourceUnits.length>1?pickNarrative('swarm-open',[
          `${actorLabel}의 ${attackNoun}이 ${targetLabel}에게 한꺼번에 쏟아졌다.`,
          `수많은 공격이 거의 동시에 ${targetLabel}을 덮쳤다. ${actorLabel}의 맹공이었다.`,
          `${actorLabel}가 호흡을 맞춰 ${targetLabel}을 몰아붙였다. 타격이 끊이지 않았다.`,
          `여럿의 무기가 연달아 번뜩이며 ${targetLabel}을 압박했다. ${actorLabel}의 일제 공격이었다.`,
        `여러 개체가 동시에 움직이며 ${targetLabel}을 에워쌌다. 빈틈을 향한 공격이 이어졌다.`,
        `한 방향에서 몰아친 무리의 공세가 ${targetLabel}을 압박했다.`,
        `발걸음과 무기가 한데 뒤엉키며 ${targetLabel}에게 공격이 집중됐다.`
      ]):pickNarrative('single-open',[
          `${actorLabel}의 ${weapon}이 ${targetLabel}을 향해 날아들었다.`,
          `빈틈을 포착한 ${actorLabel}의 ${weapon}이 ${targetLabel}에게 꽂혔다.`,
          `${actorLabel}의 ${weapon}이 짧은 궤적을 그리며 ${targetLabel}을 덮쳤다.`,
          `순간적으로 거리가 좁혀졌다. ${actorLabel}의 ${weapon}이 ${targetLabel}을 때렸다.`,
        `틈을 노린 ${actorLabel}의 공격이 ${targetLabel}을 덮쳤다.`,
        `${actorLabel}이 공격을 몰아붙였다. ${targetLabel}은 충격을 피하지 못했다.`,
        `전투의 흐름이 한순간 뒤집혔다. ${actorLabel}의 공격이 ${targetLabel}에게 향했다.`
      ]);
        summary=opening+' '+impactText(total,misses);
      } else if(misses>0)summary=pickNarrative('attack-miss',[
        `${actorLabel}의 ${attackNoun}은 일부 빗나갔고, 유효한 피해를 남기지 못했다.`,
        `공격이 표적을 스쳐 지나갔다. ${actorLabel}의 공세는 이번엔 성과를 내지 못했다.`,
        `${targetLabel}이 공격을 피하거나 흘려냈다. 타격은 상처로 이어지지 않았다.`,
        "공격이 목표를 스치고 지나갔다. 이번 공세는 성과를 내지 못했다.",
        "표적이 몸을 틀어 공격을 흘려냈다. 유효한 피해는 없었다.",
        "무기가 허공을 갈랐다. 공격 기회를 썼지만 상처는 남기지 못했다."
      ]);
      else summary=pickNarrative('attack-block',[
        `${actorLabel}의 ${attackNoun}이 ${targetLabel}의 방어에 막혔다. 피해는 없었다.`,
        `${targetLabel}이 방어 자세를 무너뜨리지 않았다. 이번 공격은 유효타를 내지 못했다.`,
        `공격은 닿았지만 ${targetLabel}의 방어가 충격을 받아냈다.`,
        "상대가 공격을 막아냈다. 방어는 유지됐고 HP 감소는 없었다.",
        "타격은 전달됐지만 단단한 방어에 가로막혀 피해로 이어지지 않았다.",
        "공격의 위력은 충분하지 않았다. 상대는 피해 없이 버텨냈다."
      ]);
      if(/스플래시\s*\d+회/.test(raw))summary+=' 추가 타격이 주변 적에게까지 번졌다.';
    }
    const detail=commonCalcDetails(raw,ctx,spell);
    const hm=raw.match(/명중\s*(\d+)·미스\s*(\d+)/);if(hm)detail.splice(1,0,`명중 ${hm[1]}회 · 빗나감 ${hm[2]}회`);
    detail.splice(ctx?4:0,0,`계산상 피해 합계 ${calculatedTotal} · 특수효과 적용 후 실제 HP 감소 ${total}`);
    for(const d of deaths)detail.push(`사망 처리: ${d.name} · 피해 적용 후 현재 HP가 0 이하가 되어 제거됨${d.attacker?` · 가해자 ${d.attacker}`:''}${d.requestedDamage!==null?` · 피해 요청량 ${d.requestedDamage}`:''}`);
    return renderHtml(summary,detail,deaths);
  }
  function siegeNarrative(raw){
    const success=raw.includes('[공성 파괴 성공]');
    const names=raw.match(/\] (.+?)가 길 /);const c=raw.match(/길\s+([A-H]\d+)/);
    const attackers=names?names[1].split('·').filter(Boolean):['공성 유닛'];const target=c?c[1]:'선택한 칸';
    const name=attackers.length===1?`‘${attackers[0]}’`:`‘${attackers.join('·')}’`;
    const summary=success?pickNarrative('siege-success',[
      `${name}의 포성이 전장을 가르고, ${target}의 길이 산산이 무너졌다!`,
      `포탄이 ${target}에 정통으로 꽂혔다. ${name}의 일격에 길이 무너져 내렸다.`,
      `${name}이 노린 지점을 정확히 꿰뚫었다. ${target}의 길이 먼지 속으로 사라졌다.`,
      `굉음과 함께 지면이 터졌다. ${target}을 가로막던 길이 흔적만 남기고 무너졌다.`,
        `${target} 아래 지반이 갈라졌다. 투석에 맞은 길이 무너져 내렸다.`,
        `${name}의 공격이 정확히 꽂혔다. ${target}의 길이 파괴됐다.`
      ]):pickNarrative('siege-fail',[
      `${name}의 투석이 ${target}을 빗겨 갔다. 길은 무사히 남았다.`,
      `포탄이 ${target} 옆에서 터졌다. 충격은 컸지만 길을 무너뜨리지는 못했다.`,
      `${name}의 투석이 빗나갔다. 먼지만 피어오르고 길은 버텨 냈다.`,
        `${target}을 노린 투석이 빗나갔다. 지형에는 변화가 없다.`,
        `포탄이 목표를 비껴 갔다. ${target}의 길은 그대로 남았다.`
      ]);
    const detail=[`공성 길 파괴 성공 확률: 75%`,`실제 결과: ${success?'성공':'실패'}`,`대상 좌표: ${target}`,`참여 공성 유닛: ${attackers.join(' · ')}`,`공격 기회: ${success?'소모됨':'실패해도 소모됨'}`,'공성 공격은 유닛 대상의 일반 명중 판정과 별개로 고정 75% 성공 판정을 사용합니다.'];
    return renderHtml(summary,detail.map(esc));
  }
  function baseNarrative(raw,ctx){
    const missed=raw.startsWith('🎯 본진 공격 빗나감');
    const owner=raw.match(/P([12]) 본진/)?.[1]||'';
    const summary=missed?pickNarrative('base-attack-miss',[
      '본진을 향한 공격이 빗나갔다. 요새는 피해를 입지 않았다.',
      '공격이 본진 앞에서 빗나갔다. 요새는 무사히 버텼다.',
      '날아든 공격은 본진을 비껴갔다. 이번 타격으로 체력은 줄지 않았다.',
      '적의 공격이 목표를 놓쳤다. 본진에는 피해가 발생하지 않았다.'
    ]):pickNarrative('base-attack-hit',[
      '본진에 공격이 적중했다! 방어선이 흔들리며 본진 체력이 1 감소했다.',
      '공격이 본진을 강타했다. 요새의 체력이 1 줄었다.',
      '본진 외벽에 충격이 전해졌다. 방어를 뚫고 체력 피해 1이 발생했다.',
      '적의 공격이 본진에 도달했다. 요새는 체력 1을 잃었다.'
    ]);
    const detail=[esc(raw)];
    const chance=raw.match(/명중\s*(\d+%)/);if(chance)detail.unshift(`실제 명중 확률: ${esc(chance[1])}`);
    if(!missed)detail.push('본진에 가한 피해: 1 · 피격 측 본진 보상 소환력: 규칙상 지급(저장 한도 2)');
    if(owner)detail.push(`피격 본진: P${owner}`);
    if(ctx)detail.push(`공격 위치 ${coord(ctx.sr,ctx.sc)} · 거리 ${ctx.distance}`);
    return renderHtml(summary,detail);
  }
  function specialNarrative(raw){
    let m;
    if((m=raw.match(/^⚜️ 팔라딘 영창 방호: (\d+) → (\d+) 피해/)))return renderHtml('‘벨마르 서약성기사’의 룬 방패가 영창의 힘을 약화시켰다.',[`방호 전 피해 ${m[1]} → 최종 피해 ${m[2]}`, '팔라딘의 영창 방호 발동 기록입니다.']);
    if((m=raw.match(/^🦇 (.+?) 회피 발동! 피해 (\d+)를 모두 피했습니다/)))return renderHtml(`‘${m[1]}’이 날렵하게 몸을 틀어 공격을 완전히 피했다.`,[`회피 전 피해 ${m[2]} · 실제 받은 피해 0`,`이 기록은 회피가 실제 발동한 결과입니다.`]);
    if((m=raw.match(/^🧪 독침 적중: (.+?)에게 독 부여 \((\d+)턴\)/)))return renderHtml(`독침이 ‘${m[1]}’에게 박혔다. 독이 ${m[2]}턴 동안 몸속에 남는다.`,[`독 지속 시간 ${m[2]}턴`,`이 이벤트는 독 부여 성공 기록입니다.`]);
    if((m=raw.match(/^🧪 독 피해: (.+?) HP −(\d+) · 독 (\d+)턴 남음/)))return renderHtml(`‘${m[1]}’의 몸에 퍼진 독이 생명력을 갉아먹었다.`,[`현재 기록된 독 피해 ${m[2]}`,`남은 독 지속 시간 ${m[3]}턴`]);
    if((m=raw.match(/^✨ 숲바람 정령 자연 회복: HP \+(\d+) \((\d+)\/(\d+)\)/)))return renderHtml('숲바람 정령의 마력이 응집되어 상처를 회복했다.',[`회복량 +${m[1]} HP`,`현재 HP ${m[2]}/${m[3]}`]);
    if((m=raw.match(/^👑 대군체 슬라임 왕의 점액: HP \+(\d+) \((\d+)\/(\d+)\)/)))return renderHtml('대군체 슬라임의 점액이 굳어지며 육체를 복원했다.',[`회복량 +${m[1]} HP`,`현재 HP ${m[2]}/${m[3]}`]);
    if((m=raw.match(/^🐗 돌진 발동: 다음 공격 보너스 ATK \+(\d+) 적용 \((\d+)마리\)/)))return renderHtml(`‘철니 멧돼지전사’ ${m[2]}마리가 돌진 태세를 갖췄다. 다음 몬스터 공격이 더 강해진다.`,[`다음 공격 공격력 보너스 +${m[1]}`,`적용 개체 ${m[2]}마리`]);
    if((m=raw.match(/^⚡ 기습 발동: (\d+)마리의 (.+?)가 소환 턴 이동 및 몬스터 공격을 할 수 있습니다/)))return renderHtml(`${m[2]} ${m[1]}마리가 기습에 나섰다. 소환된 턴부터 움직이고 공격할 수 있다.`,[`기습 발동 개체 ${m[1]}마리`,`본진 공격은 여전히 불가합니다.`]);
    if((m=raw.match(/^🏰 (.+?) 본진 방어 공격 시작: \((\d+),(\d+)\)의 적에게 방어 무시 피해 1을 최대 (\d+)회 적용/)))return renderHtml(`‘${m[1]} 본진’의 방어 장치가 적을 향해 반격을 시작했다.`,[`표적 좌표 ${coord(Number(m[2]),Number(m[3]))}`,`방어력 무시 피해 1 · 최대 ${m[4]}회`]);
    if((m=raw.match(/^🏰 본진 공격 (\d+)\/(\d+): 표적이 남지 않아 이번 타격은 낭비되었습니다/)))return renderHtml(`본진 방어 사격 ${m[1]}번째 탄환이 표적을 잃고 허공을 갈랐다.`,[`가능한 최대 타격 ${m[2]}회`,`이번 타격의 피해 0`]);
    if((m=raw.match(/^🎯 본진 공격 (\d+)\/(\d+): (.+?)에게 방어 무시 피해 (\d+) \((\d+)\/(\d+) HP\)/)))return renderHtml(`본진의 방어 사격이 ‘${m[3]}’에게 적중했다.`,[`타격 ${m[1]}/${m[2]}`,`방어 무시 피해 ${m[4]}`,`남은 HP ${m[5]}/${m[6]}`]);
    if((m=raw.match(/^☠️ 고립 피해: (.+?) 사망 \((?:HP −(\d+), )?([A-H]\d+)\)/)))return renderHtml(`‘${m[1]}’이 고립된 지형에서 버티지 못하고 쓰러졌다.`,[`고립 피해 ${m[2]?m[2]+' HP':'적용됨'}`,`위치 ${m[3]}`]);
    if((m=raw.match(/^⚠️ 고립 피해: (.+?) HP −(\d+) → (\d+) \(([A-H]\d+)\)/)))return renderHtml(`‘${m[1]}’이 고립 피해를 입었다.`,[`현재 HP 피해 −${m[2]}`,`남은 HP ${m[3]}`,`위치 ${m[4]}`]);
    if((m=raw.match(/^⚠️ 고립 피해: (.+?) HP (\d+) \((\d+), ([A-H])\)/)))return renderHtml(`‘${m[1]}’이 고립 피해를 입었다.`,[`현재 HP ${m[2]}`,`위치 ${m[4]}${m[3]}`]);
    if((m=raw.match(/^💀 (.+?) 파괴(?: · (.+))?$/))) {
      const d=window.__v113DamageContext;const attacker=d?.attacker?.name;const details=[];
      if(attacker)details.push(`가해자: ${esc(attacker)}`);
      if(d){details.push(`요청된 피해: ${d.requestedDamage}`,`피격 직전 HP: ${d.beforeHp}`,`피해 처리 후 현재 HP가 0 이하가 되어 제거됨${d.tag?` · 피해 유형: ${esc(d.tag)}`:''}`);}
      if(m[2])details.push(`사망 원인 기록: ${esc(m[2])}`);
      return renderHtml(attacker?`‘${attacker}’의 공격에 ‘${m[1]}’의 생명이 다했다.`:`‘${m[1]}’의 생명이 다해 전장에서 쓰러졌다.`,details.length?details:['사망 처리 기준: 현재 HP가 0 이하가 됨.']);
    }
    if((m=raw.match(/^💀 (.+?)은\(는\) 독으로 쓰러졌습니다/)))return renderHtml(`‘${m[1]}’은 끝내 독을 이기지 못하고 전장에서 쓰러졌다.`,['사망 원인: 독 피해','현재 HP가 0 이하가 되어 제거되었습니다.']);
    return null;
  }
  function logWrapper(msg,type='sys'){
    const raw=String(msg??'');
    const ctx=window.__v113CombatContext||null;
    if(/^💀 /.test(raw)&&ctx){
      const d=window.__v113DamageContext||{};const name=(raw.match(/^💀 (.+?) 파괴/)||raw.match(/^💀 (.+?)은\(는\) 독/))?.[1]||'몬스터';
      deferredDeaths.push({name,attacker:d.attacker?.name||null,requestedDamage:Number.isFinite(d.requestedDamage)?d.requestedDamage:null,beforeHp:Number.isFinite(d.beforeHp)?d.beforeHp:null,tag:d.tag||''});
      if(deathFlushTimer)clearTimeout(deathFlushTimer);deathFlushTimer=setTimeout(()=>{if(deferredDeaths.length){const items=deferredDeaths.splice(0);for(const item of items){const body=item.attacker?`‘${item.attacker}’의 공격에 ‘${item.name}’의 생명이 다했다.`:`‘${item.name}’의 생명이 다해 전장에서 쓰러졌다.`;const ds=[];if(item.attacker)ds.push(`가해자: ${esc(item.attacker)}`);if(item.requestedDamage!==null)ds.push(`피해 요청량 ${item.requestedDamage}`);if(item.beforeHp!==null)ds.push(`피격 직전 HP ${item.beforeHp}`);ds.push(`피해 적용 후 현재 HP가 0 이하가 되어 제거됨${item.tag?` · 피해 유형 ${esc(item.tag)}`:''}`);oldLog.call(this,renderHtml(body,ds),type);}}},0);
      return;
    }
    if(isActionSummary(raw)){
      const items=deferredDeaths.splice(0);if(deathFlushTimer){clearTimeout(deathFlushTimer);deathFlushTimer=null;}
      if(raw.startsWith('⚔️ ')||raw.startsWith('🟠 ')||raw.startsWith('🔮 '))return oldLog.call(this,attackNarrative(raw,ctx,items),type);
      if(raw.startsWith('[공성 파괴'))return oldLog.call(this,siegeNarrative(raw),type);
      if(raw.startsWith('🚨 ')||raw.startsWith('🎯 본진 공격 빗나감'))return oldLog.call(this,baseNarrative(raw,ctx),type);
    }
    if(deferredDeaths.length&&!ctx){const items=deferredDeaths.splice(0);if(deathFlushTimer){clearTimeout(deathFlushTimer);deathFlushTimer=null;}for(const d of items){const body=d.attacker?`‘${d.attacker}’의 공격에 ‘${d.name}’의 생명이 다했다.`:`‘${d.name}’의 생명이 다해 전장에서 쓰러졌다.`;const ds=[];if(d.attacker)ds.push(`가해자 ${esc(d.attacker)}`);if(d.requestedDamage!==null)ds.push(`피해 요청량 ${d.requestedDamage}`);if(d.beforeHp!==null)ds.push(`피격 직전 HP ${d.beforeHp}`);ds.push('피해 적용 후 현재 HP가 0 이하가 되어 제거됨');oldLog.call(this,renderHtml(body,ds),type);}}
    if(raw.startsWith('[공성 파괴 성공]')||raw.startsWith('[공성 파괴 실패]'))return oldLog.call(this,siegeNarrative(raw),type);
    if(raw.startsWith('🚨 본진 피격!')||raw.startsWith('🎯 본진 공격 빗나감'))return oldLog.call(this,baseNarrative(raw,ctx),type);
    const special=specialNarrative(raw);if(special)return oldLog.call(this,special,type);
    return oldLog.call(this,msg,type);
  }
  window.logMessage=logWrapper;
  // Update the visible version stamp after the earlier compatibility layers.
  document.title=String(document.title||'브린홀트의 유희').replace(/v1\.10\.\d+/g,'v1.10.13').replace(/ver\.\s*1\.10\.\d+/gi,'ver. 1.10.13');
  const versionBadge=document.querySelector('.version');if(versionBadge)versionBadge.textContent='ver. 1.10.13 OPERATOR';
  const changelog=$('changelog-box');if(changelog&&!$('v113-changelog-entry')){const e=document.createElement('div');e.id='v113-changelog-entry';e.style.cssText='padding:8px 0;border-bottom:1px solid #334155';e.innerHTML='<b>ver. 1.10.13 · 서사형 전투 기록과 상세 판정</b><br>• 일반 공격·스웜·영창·공성·본진 공격 기록을 간결한 전투 문장으로 표시합니다.<br>• “자세히”를 펼치면 로그에 기록된 확률·주사위·공격력/방어력 계산과 실제 결과를 확인할 수 있습니다.<br>• 사망 기록은 가능하면 공격 결과 바로 아래에 함께 표시합니다.<br>• 독·회피·방호·고립·본진 방어 사격 등 특수 효과 로그에도 짧은 상황 문구와 결과 세부사항을 추가했습니다.';changelog.insertBefore(e,changelog.firstChild);}
})();
