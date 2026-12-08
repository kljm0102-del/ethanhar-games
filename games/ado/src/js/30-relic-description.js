const __module29=(()=>{
const RELICS=ADO_RELICS;
const {effectRange,rangeText}=__module8;
const {modern}=__module17;
function prismaticProgress(r){
 if(r.relicRoster&&!r.prismaticGrowth)return '';
 const next=ADO_PRISMATIC.next(r);
 if(r.prismaticGrowth&&next?.floor===18&&['surface','standard'].includes(r.difficulty))return '<p>여명의 왕관은 심층·금제 탐험의 18구역부터 등장합니다.</p>';
 if(!next)return '';
 const held=ADO_PRISMATIC.lightCards(r), required=ADO_PRISMATIC.stage(r)+1;
 return `<p><b>${RELICS[next.id].name} · ${RELICS[next.id].rarity}</b><br>서로 다른 빛 카드 ${held}/${required}종 보유 · ${next.floor}구역부터 ${r.prismaticGrowth?'관문 승리 시 선택 가능 · 정예 승리 시 확률 등장':'정예 또는 관문 수호자 처치'}</p>`;
}
function relicDescription(id,r,showTier=true){
 const tier=showTier&&r.standaloneTiers&&standaloneTier(r,id);
 return (tier?`단독 유물 · ${RELIC_GRADE[tier]} — `:'')+relicEffectText(id,r);
}
function relicEffectText(id,r){if(r.specialRelics&&id==='lens')return '매 턴 조율 +1회.';if(id==='shard'&&modern(r))return `각 전투 첫 턴에 방어 ${rangeText(effectRange(6))} 획득.`;if(id==='coil'&&modern(r))return `반동 기본 피해를 4에서 2로 낮춥니다. 현재 난이도에서 반동 1회당 HP ${rangeText(effectRange(2,r.difficulty==='forbidden'?1.25:r.difficulty==='deep'?1.10:1))} 감소 · 방어 무시.`;if(id==='compass'&&modern(r))return '눈 6을 포함한 공격 카드의 기본 피해 +2. 이후 난이도·상성 보정이 적용됩니다.';return RELICS[id].text;}
function relicMedallion(id){return `<span class="relic-medallion" aria-hidden="true"><span>${RELICS[id].icon}</span></span>`;}
function relicAward(r){if(!ADO_RELICS_ACTIVE)return r.screen==='reward'&&r.lastRelic?.startsWith('관문 보급 HP +')?`<p>${r.lastRelic}</p>`:'';let text=r.screen==='reward'?r.lastRelic:r.screen==='eventResult'?r.eventResult:null;if(typeof text!=='string'||!text)return '';let id=Object.keys(RELICS).find(id=>text.startsWith(RELICS[id].name));if(!id)return text.startsWith('중복 유물')?`<section class="relic-compensation"><b>유물 중복 보상</b><p>${text}</p><small>새 유물 대신 회복을 받았습니다.</small></section>`:'';let source=r.screen==='eventResult'?'탐사 사건에서 회수':r.combat?.type==='midboss'?'관문 수호자 처치 보상':r.combat?.type==='elite'?'정예 적 처치 보상':'전투 특별 보상',suffix=text.slice(RELICS[id].name.length);return `<section class="relic-award" aria-label="유물 획득"><div>${relicMedallion(id)}</div><div><span class="eyebrow">RELIC RECOVERED · 유물 획득</span><small class="relic-source">${source}${RELICS[id].rarity?' · '+RELICS[id].rarity:''}</small><h2>${RELICS[id].name}</h2><p>${relicDescription(id,r)}</p><strong class="relic-confirmed">✓ 이미 획득 · 이번 탐험 동안 유지</strong><small>카드와 별도 보상 · 덱에 섞이지 않으며 조건에 따라 자동 적용</small>${suffix?`<p class="relic-supply">${suffix.replace(/^ · /,'')}</p>`:''}${ADO_PRISMATIC.isRelic(id)?prismaticProgress(r):''}</div></section>`;}
function relicCollection(r){if(r.firstVictoryRelic&&!r.relics.length)return '<section><h2>첫 승리 유물</h2><p>첫 전투에서 승리하면 유물 하나를 고릅니다.</p></section>';if(!ADO_RELICS_ACTIVE&&!r.firstVictoryRelic)return '<section><h2>유물 비활성</h2><p>카드와 주사위 밸런스 시험 중입니다.</p></section>';return `<section class="relic-collection"><h2>보유 유물 ${r.relics.length}개</h2><p>이번 탐험 동안 유지되는 장비입니다. 카드를 뽑거나 주사위를 배정할 필요 없이 조건에 따라 효과가 적용됩니다.</p><div class="relic-gallery">${r.relics.map(id=>`<article class="relic-item">${relicMedallion(id)}<div><h3>${RELICS[id].name}</h3><p>${relicDescription(id,r)}</p></div></article>`).join('')||'<p>아직 획득한 유물이 없습니다. 정예·관문 전투나 탐사 사건에서 회수할 수 있습니다.</p>'}</div>${prismaticProgress(r)}</section>`;}
function relicStrip(r){return (ADO_RELICS_ACTIVE||r.firstVictoryRelic)&&r.relics.length?`<div class="relic-strip" aria-label="보유 유물"><b>유물 ${r.relics.length}</b>${r.relics.map(id=>`<button data-action="relicInfo" data-relic="${id}" title="${relicDescription(id,r)}"><span aria-hidden="true">${RELICS[id].icon}</span> ${RELICS[id].name}</button>`).join('')}</div>`:'';}

return {relicDescription,relicMedallion,relicAward,relicCollection,relicStrip};
})();
