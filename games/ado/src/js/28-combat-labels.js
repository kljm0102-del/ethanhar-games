const __module27=(()=>{
const {identified,identityRules}=__module6;
const {backlashRange,forceHpCost,forceInstability}=__module17;
const labels={block:'방어',burn:'화상',weak:'약화',instability:'불안정'};
const rules={block:'직접 피해를 먼저 흡수합니다. 화상·반동·반사는 막지 못합니다.',burn:'턴 종료 때 현재 수치만큼 방어를 무시하고 HP 피해를 받은 뒤 수치가 1 줄어듭니다.',weak:'직접 공격 피해가 25% 감소합니다(계산 후 버림). 턴 종료 때 남은 지속이 1 줄어듭니다.',instability:'5가 쌓일 때마다 방어를 무시하는 반동이 발생하고 해당 5를 차감합니다.'};
function statusText(key,run,side='player'){if(!labels[key])return '';let entity=side==='enemy'?run?.combat?.enemy:run?.player,value=key==='instability'?run?.combat?.instability:entity?.[key];let current=Number.isFinite(value)?`현재 ${value}${key==='weak'?'턴':''}. `:'';let extra=key==='block'?(side==='enemy'?' 적 방어는 다음 적 행동 직전에 초기화됩니다.':identified(run)&&run.heroId==='envoy'?` 내 방어는 다음 내 턴 시작에 최대${identityRules(run).retain} 유지되며, 승리시 잔여방어10% 내림으로 HP 회복(최대${identityRules(run).recovery}). 다음 전투에는 초기화됩니다.`:' 내 방어는 다음 내 턴 시작에 초기화됩니다.'):key==='instability'&&run?` 강행 시전 시 ${forceHpCost(run)?'HP 1 지불, ':''}불안정 +${forceInstability(run)}. 이번 탐험의 반동은 ${backlashRange(run).join('~')} HP 피해입니다.`:'';return current+rules[key]+extra;}
function statusChip(key,value,side='player'){return `<button class="status-chip status-${key}" data-action="statusInfo" data-status="${key}" data-side="${side}" aria-label="${labels[key]} ${value}${key==='weak'?'턴':''} · 효과 설명">${{block:'⬡',burn:'♨',weak:'❄',instability:'☍'}[key]} ${labels[key]} ${value}${key==='weak'?'턴':''}<small>ⓘ</small></button>`;}
function statusLabel(key){return labels[key]||'상태효과';}
function hideStatusTooltip(doc){doc.getElementById('status-hover-tip')?.remove();doc.querySelector('[aria-describedby="status-hover-tip"]')?.removeAttribute('aria-describedby');}
function showStatusTooltip(doc,target,text){hideStatusTooltip(doc);let tip=doc.createElement('div');tip.id='status-hover-tip';tip.className='status-hover-tip';tip.setAttribute('role','tooltip');tip.textContent=text;doc.body.append(tip);target.setAttribute('aria-describedby',tip.id);let b=target.getBoundingClientRect(),w=doc.defaultView.innerWidth||1024,h=doc.defaultView.innerHeight||768,box=tip.getBoundingClientRect();tip.style.left=Math.max(8,Math.min(w-260,b.left))+'px';tip.style.top=Math.max(8,Math.min(h-box.height-8,b.bottom+7))+'px';}

function cardEffectHelp(card){
 const effects=[];
 if(card.burn)effects.push('화상 · 턴 종료 때 화상 수치만큼 방어를 무시하고 피해를 준 뒤 수치가 1 줄어듭니다.');
 if(card.weak)effects.push(`약화 · ${card.weak}턴 동안 상대의 직접 공격 피해가 25% 줄어듭니다.`);
 if(card.heal)effects.push('회복 · 내 생명력을 회복합니다.');
 if(card.carryBonus)effects.push(`이월 · 이전 턴에 보관한 주사위를 쓰면 직접 피해가 ${card.carryBonus}만큼 늘어납니다.`);
 if(card.draw)effects.push(`드로우 · 지금 카드 ${card.draw}장을 뽑습니다.`);
 if(card.nextDraw)effects.push(`다음 턴 드로우 · 다음 턴 시작에 카드 ${card.nextDraw}장을 더 뽑습니다.`);
 if(card.gainDice)effects.push(`새 주사위 · 지금 주사위 ${card.gainDice}개를 더 굴립니다.`);
 if(card.nextDice)effects.push(`다음 턴 주사위 · 다음 턴에 새 주사위 ${card.nextDice}개를 더 받습니다.`);
 if(card.tune)effects.push(`조율 · 이번 턴에 조율을 ${card.tune}회 더 쓸 수 있습니다.`);
 if(card.reduce)effects.push(`불안정 감소 · 내 불안정을 최대 ${card.reduce} 줄입니다.`);
 if(card.instability)effects.push(`불안정 증가 · 내 불안정이 ${card.instability} 쌓입니다.`);
 if(card.exhaust)effects.push('소진 · 사용하면 이번 전투에서 다시 뽑지 않습니다.');
 if(card.curse)effects.push('저주 · '+card.text);
 return effects.join('\n');
}

return {statusText,statusChip,statusLabel,hideStatusTooltip,showStatusTooltip,cardEffectHelp};
})();
