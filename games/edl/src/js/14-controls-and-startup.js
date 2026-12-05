$('metaNextBreakpoint').addEventListener('click',ev=>{const button=ev.target.closest('button[data-next-break-route]');if(button&&$('metaNextBreakpoint').contains(button))openNextBreakpointShop(button.dataset.nextBreakRoute,button.dataset.nextBreakItem);});
$('mapSelect').innerHTML=MAPS.map(m=>'<option value="'+m.id+'">'+m.year+' · '+m.name+' ['+FIELD_BY_ID[fieldForMap(m.id)].name+']</option>').join('');
$('mapSelect').value=currentMap.id;
$('banSelect').onchange=()=>{if(menuOpen){game=newGame($('mapSelect').value||currentMap.id,selectedDifficulty(),selectedBan());refreshRecruitOptions();refreshMapDescription();}};
$('mapSelect').onchange=()=>{if(menuOpen){applyMap($('mapSelect').value);game=newGame(currentMap.id,selectedDifficulty(),selectedBan(),selectedStage());refreshRecruitOptions();refreshUI();refreshMapDescription();renderRewardDropGuide();}};
$('difficultySelect').onchange=()=>{if(menuOpen){game=newGame(currentMap.id,selectedDifficulty(),selectedBan(),selectedStage());refreshMapDescription();renderRewardDropGuide();refreshUI();}};
 $('fieldDifficultySelect').onchange=()=>{if(menuOpen){game=newGame(currentMap.id,selectedDifficulty(),selectedBan(),selectedStage());refreshMapDescription();renderRewardDropGuide();refreshUI();}};
 $('endlessLootPanel').addEventListener('click',e=>{const b=e.target.closest('button[data-endless-research]');if(b)upgradeEndlessResearch(b.dataset.endlessResearch);});
$('chooseMapBtn').onclick=()=>{
 $('endOverlay').classList.remove('show');endOpen=false;menuOpen=true;selected=-1;pair=-1;mergeSlots=[];selectedReserve=null;
 $('startOverlay').classList.add('show');refreshMetaFromStorage();renderMetaPanel();refreshMapDescription();refreshUI();
};
refreshMetaFromStorage();refreshMapDescription();renderMetaPanel();
document.querySelectorAll('[data-meta-upgrade]').forEach(el=>el.addEventListener('click',()=>buyMetaUpgrade(el.dataset.metaUpgrade)));
$('endlessVeterancyBtn').onclick=buyEndlessVeterancy;











 for(const id of ['unifiedMode','unifiedPickup'])$(id).addEventListener('change',()=>renderUnifiedPanel(metaProfile));
 for(const id of ['nextWaveNow','mobileNextWaveNow'])$(id).addEventListener('click',advanceWaveManually);
 $('buyUnifiedOne').addEventListener('click',()=>purchaseUnifiedTickets(1));$('buyUnifiedTen').addEventListener('click',()=>purchaseUnifiedTickets(10));
 $('unifiedOne').addEventListener('click',()=>unifiedAction(1));$('unifiedTen').addEventListener('click',()=>unifiedAction(10));
 $('stage3EchoTrade').addEventListener('click',()=>stage3Action(null,null,'echo'));
 $('stage3EchoTradeMax').addEventListener('click',exchangeAllStage3Echo);
 $('stage3Salvage').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;if(b.dataset.salvageAll)metaSalvageMaxed('all');else if(b.dataset.salvageItem)metaSalvageMaxed(b.dataset.salvageItem);else if(b.dataset.echoItem)metaExchangeEchoItem($('stage3Salvage').querySelector('select').value);});
 $('stage3Shop').addEventListener('click',ev=>{
  const b=ev.target.closest('button');if(!b)return;
  if(b.dataset.s3Expansion)stage3Action(null,b.dataset.s3Expansion,'buyExpansion');
  else if(b.dataset.s3Kind)stage3Action(b.dataset.s3Kind,b.dataset.s3Tier,'buy');
  else if(b.dataset.s3Shard)stage3Action(null,b.dataset.s3Shard,'shard');
  else if(b.dataset.s3Upgrade)stage3Action(null,b.dataset.s3Upgrade,'upgrade');
 });
$('metaItemDetail').addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;if(b.dataset.itemAction)metaItemAction(b.dataset.itemId,b.dataset.itemAction);else if(b.dataset.salvageItem)metaSalvageMaxed(b.dataset.salvageItem);else if(b.dataset.salvageAll)metaSalvageMaxed('all');});
$('metaChoiceList').addEventListener('click',ev=>{const b=ev.target.closest('button[data-choice-id]');if(b)metaClaimChoice(b.dataset.choiceId);});
$('metaRareChoiceList').addEventListener('click',ev=>{const b=ev.target.closest('button[data-rare-choice-id]');if(b)metaClaimRare(b.dataset.rareChoiceId);});
$('metaEquipment').addEventListener('change',ev=>{const sel=ev.target.closest('select[data-equip-slot]');if(sel)metaEquip(Number(sel.dataset.equipSlot),sel.value);});
$('metaExportBtn').onclick=exportGrowthBackup;
$('metaImportBtn').onclick=()=>$('metaImportFile').click();
$('metaImportFile').onchange=async ev=>{await importGrowthBackup(ev.target.files?.[0]);ev.target.value='';};
$('metaResetBtn').onclick=showResetDialog;
$('metaResetCancel').onclick=closeResetDialog;
$('metaResetInput').oninput=()=>{$('metaResetConfirm').disabled=$('metaResetInput').value!=='삭제';};
$('metaResetConfirm').onclick=confirmResetProfile;
$('placementPinBtn').onclick=()=>{const queued=selectedPreview();const slot=touchPreviewSlot>=0?touchPreviewSlot:hoverSlot>=0?hoverSlot:placementLastInspectedSlot;if(!queued||!placementMeasures(queued,slot))return;placementPinnedSlot=slot;refreshUI();};
$('placementUnpinBtn').onclick=()=>{placementPinnedSlot=-1;refreshUI();};
$('startBtn').onclick=start;
$('loadBtn').onclick=()=>{if(!load())showToast('선택한 전장에 불러올 저장 데이터가 없습니다.');};
$('summonBtn').onclick=()=>summon();$('supplyUpgradeBtn').onclick=upgradeSupply;
// v0.48: dropdown entries are filtered by the run's ban; done by refreshRecruitOptions().
$('conversionClass').addEventListener('change',refreshUI);
$('conversionBtn').onclick=()=>{if(selectedReserve!=null)convertReserve(selectedReserve,$('conversionClass').value);};
$('mergeRecipeChoice').addEventListener('click',e=>{const b=e.target.closest('[data-recipe-kind]');if(b){mergeRecipePreference=b.dataset.recipeKind==='legend'?'legend':'special';refreshUI();}});
$('mergeBtn').onclick=()=>openMerge();$('suggestMergeBtn').onclick=()=>suggestReadyMerge();$('vChoice').addEventListener('click',e=>{const b=e.target.closest('[data-v-choice]');if(b){vBranchChoice=b.dataset.vChoice;refreshUI();}});
$('confirmMerge').onclick=()=>{mergeDo();closeMerge();refreshUI();};$('cancelMerge').onclick=closeMerge;
$('reformBtn').onclick=armReform;$('confirmReform').onclick=confirmReform;$('cancelReform').onclick=cancelReform;
$('recallBtn').onclick=()=>openRecall();$('confirmRecall').onclick=()=>{recallDo();closeRecall();refreshUI();};$('cancelRecall').onclick=closeRecall;
$('pauseBtn').onclick=()=>{if(game&&!menuOpen&&!endOpen){game.status=game.status==='playing'?'paused':'playing';refreshUI();}};
const speedPick=ev=>setPlayerSpeed(Number(ev.target.value),true);
$('speedSelect').addEventListener('change',speedPick);$('mobileSpeedSelect').addEventListener('change',speedPick);
$('quickSlowBtn').onclick=toggleQuickSlow;$('mobileSlowBtn').onclick=toggleQuickSlow;
$('saveBtn').onclick=()=>save(true);$('withdrawBtn').onclick=withdrawCurrentRun;$('mobileWithdrawBtn').onclick=withdrawCurrentRun;
$('legendCodexTabs').addEventListener('click',e=>{const btn=e.target.closest('[data-hero-class]');if(btn){legendCodexType=btn.dataset.heroClass;refreshLegendCodex();}});
// v0.41: hero selection buttons removed. Codex is read-only.
$('legendCodex').addEventListener('toggle',()=>refreshLegendCodex());
$('legendRevealClose').onclick=hideLegendReveal;
$('fxBtn').onclick=()=>{visualEffectsOn=!visualEffectsOn;$('fxBtn').textContent=visualEffectsOn?'연출 풍부':'연출 간소';$('fxBtn').setAttribute('aria-pressed',String(visualEffectsOn));};$('restartBtn').onclick=()=>{ $('mapSelect').value=game.mapId;$('difficultySelect').value=STAIR_BY_ID[game.stairStage]?.group||'n';if(game.bannedClass)$('banSelect').value=game.bannedClass;start();};$('reviewBtn').onclick=()=>{$('endOverlay').classList.remove('show');endOpen=false;};
for(const id of ['reserveExpandActions','mobileReserveExpandActions'])$(id).addEventListener('click',e=>{const b=e.target.closest('[data-reserve-expand]');if(b&&!b.disabled)expandReserve();});
for(const id of ['reserveBatchActions','mobileReserveBatchActions'])$(id).addEventListener('click',e=>{const g=e.target.closest('[data-legend-enhance]');if(g&&!g.disabled){const slot=Number(g.dataset.legendEnhance);if(selected===slot&&selectedReserve==null)enhanceLegend(slot);return;}const b=e.target.closest('[data-reserve-batch]');if(b&&!b.disabled)reserveBatchDo(b.dataset.reserveBatch);});
for(const id of ['reserveMergeActions','mobileReserveMergeActions'])$(id).addEventListener('click',e=>{const b=e.target.closest('[data-reserve-merge-a]');if(b&&!b.disabled){reserveMergeDo(Number(b.dataset.reserveMergeA),Number(b.dataset.reserveMergeB));return;}const m=e.target.closest('[data-mixed-reserve]');if(m&&!m.disabled)mixedReserveMergeDo(Number(m.dataset.mixedReserve),Number(m.dataset.mixedSlot));});
$('reserveList').addEventListener('click',e=>{const sell=e.target.closest('[data-sell-reserve]');if(sell){sellReserve(Number(sell.dataset.sellReserve));return;}const btn=e.target.closest('[data-reserve]');if(!btn||menuOpen||endOpen||game.status!=='playing')return;const id=Number(btn.dataset.reserve);selectedReserve=selectedReserve===id?null:id;selected=-1;pair=-1;touchPreviewSlot=-1;touchPreviewKey='';refreshUI();});
$('reserveList').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('[data-reserve]')){e.preventDefault();e.target.click();}});
$('reserveFilters').addEventListener('click',e=>{const btn=e.target.closest('[data-reserve-filter]');if(!btn)return;reserveFilter=Number(btn.dataset.reserveFilter);const current=game.reserves.find(v=>v.id===selectedReserve);if(current&&reserveFilter!==0&&current.tier!==reserveFilter)selectedReserve=null;refreshUI();});
$('ticketButtons').addEventListener('click',e=>{const btn=e.target.closest('[data-ticket-tier]');if(btn)useTierTicket(Number(btn.dataset.ticketTier),btn.dataset.specified==='1');});
$('tierCoach').addEventListener('toggle',()=>{if(game)refreshUI();});
$('tierUpgrades').addEventListener('click',e=>{const btn=e.target.closest('[data-upgrade]');if(btn)upgradeTier(Number(btn.dataset.upgrade));});
$('endlessInvestmentControls').addEventListener('click',e=>{const btn=e.target.closest('[data-endless-tier]');if(btn)purchaseEndlessInvestment(Number(btn.dataset.endlessTier));});
// v0.48: dropdown entries are filtered by the run's ban; done by refreshRecruitOptions().
$('ticketClass').addEventListener('change',refreshUI);
$('reserveList').addEventListener('dragstart',e=>{const r=e.target.closest('[data-reserve]');if(!r)return;dragReserveId=Number(r.dataset.reserve);selectedReserve=dragReserveId;selected=-1;pair=-1;e.dataTransfer.setData('text/plain',String(dragReserveId));e.dataTransfer.effectAllowed='move';refreshUI();});
$('reserveList').addEventListener('dragend',()=>{dragReserveId=null;refreshUI();});
$('battle').addEventListener('dragover',e=>{if(dragReserveId==null)return;e.preventDefault();e.dataTransfer.dropEffect='move';const p=eventPoint(e);hoverSlot=locateSlot(...p);});
$('battle').addEventListener('drop',e=>{e.preventDefault();const id=dragReserveId??Number(e.dataTransfer.getData('text/plain'));const slot=locateSlot(...eventPoint(e));dragReserveId=null;if(game.reserves.some(u=>u.id===id)&&slot>=0&&!isSlotBlocked(slot)&&!getUnit(slot)){selectedReserve=id;deployReserve(slot);sfx('summon');}else showToast('빈 진지에 지원군을 놓아주세요.');refreshUI();});
$('battle').addEventListener('pointermove',e=>{const p=eventPoint(e);hoverSlot=locateSlot(...p);if(hoverSlot>=0)placementLastInspectedSlot=hoverSlot;if(dragOrigin>=0&&e.buttons)dragCoord=p;hoverInfo(hoverSlot,e.clientX,e.clientY);});
$('battle').addEventListener('pointerleave',()=>{hoverSlot=-1;dragCoord=null;$('unitTooltip').hidden=true;});
$('battle').addEventListener('pointerdown',e=>{if(menuOpen||endOpen||game.status!=='playing')return;const slot=locateSlot(...eventPoint(e));dragOrigin=slot>=0&&getUnit(slot)&&selectedReserve==null?slot:-1;dragCoord=null;});
$('battle').addEventListener('pointerup',e=>{if(menuOpen||endOpen||game.status!=='playing'){dragOrigin=-1;dragCoord=null;return;}
 const p=eventPoint(e),idx=locateSlot(...p),origin=dragOrigin;dragOrigin=-1;const dragged=!!dragCoord&&origin>=0&&idx>=0&&origin!==idx;dragCoord=null;
 if(reformArmedSlot>=0){if(idx>=0)chooseReformTarget(idx);else showToast('옮길 빈 진지를 선택하세요.');return;}
 if(dragged){const target=getUnit(idx),src=getUnit(origin);
  if(src&&target&&pairable(src,target)){
   // Target-first ordering controls which post survives a merge.
   if(mergeSlots[0]===idx&&!mergeSlots.includes(origin))selectForMerge(origin);
   else{mergeSlots=[idx];selected=idx;pair=-1;selectForMerge(origin);}
   showToast('합성 후 '+(idx+1)+'번 진지 유지 · 재료 '+mergeSlots.length+'/'+mergeRequired()+' 선택 · 합성 버튼');
  }
  else if(src&&!target){showToast('전투조 재배치는 불가능합니다. 처음 배치한 진지에 고정됩니다.');}
  else if(src&&target)showToast('동일 병종·등급만 합성 가능합니다.');refreshUI();return;}
 // A touch player may inspect range before an irreversible placement. Mouse keeps one-click placement.
 if(idx>=0&&!isSlotBlocked(idx)&&e.pointerType==='touch'&&selectedReserve!=null&&!getUnit(idx)){
  const key=selectedReserve+'|'+idx;
  if(touchPreviewKey!==key){touchPreviewKey=key;touchPreviewSlot=idx;placementLastInspectedSlot=idx;hoverSlot=-1;const preview=game.reserves.find(u=>u.id===selectedReserve),sides=preview&&!['supply','arcane_support','vanguard_supply'].includes(preview.type)?routePreviewSides(idx,unitRange(preview)):'';showToast('진지 '+(idx+1)+'번 사거리 미리보기'+(sides?' · '+sides:'')+' · 같은 자리 한 번 더 터치해 배치');refreshUI();return;}
  touchPreviewKey='';touchPreviewSlot=-1;
 }
 if(idx>=0)slotsSelectedClick(idx);else clearSelection();
});
document.addEventListener('keydown',e=>{if(e.target&&['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return;if(e.key===' '){e.preventDefault();$('pauseBtn').click();}if(e.key.toLowerCase()==='q')$('summonBtn').click();if(e.key.toLowerCase()==='m')$('mergeBtn').click();if(e.key==='Escape'){if(reformArmedSlot>=0){cancelReform();return;}if(confirmOpen)closeMerge();else if(recallOpen)closeRecall();else{selected=-1;pair=-1;mergeSlots=[];selectedReserve=null;refreshUI();}}});
refreshMapDescription();
game=newGame(currentMap.id,selectedDifficulty(),selectedBan(),selectedStage());refreshUI();requestAnimationFrame(loop);

// v0.29: all dock actions use existing game methods; no new combat semantics.
function refreshMobileDock(){
 const dock=$('mobileDock');if(!dock||!game)return;
 const visible=!menuOpen&&!endOpen&&!confirmOpen&&!recallOpen&&game.status==='playing';
 dock.hidden=!visible;
 if(!visible)return;
 const summ=$('mobileSummonBtn'),merge=$('mobileMergeBtn');
 summ.disabled=$('summonBtn').disabled;
 summ.textContent='지원 '+supplyText(getCost());
 summ.setAttribute('aria-label','무작위 지원군 요청, 보급 '+supplyText(getCost()));
 merge.disabled=$('mergeBtn').disabled;
 merge.textContent=$('mergeBtn').textContent;
 const selectedRes=game.reserves.find(r=>r.id===selectedReserve);
 let state;
 if(selectedRes&&touchPreviewSlot>=0)state='진지 '+(touchPreviewSlot+1)+' · 같은 칸 다시 터치';
 else if(selectedRes)state=type(selectedRes.type).short+' '+toRoman(selectedRes.tier)+' 선택 · 빈 진지 터치';
 else if(mergeSlots.length)state=fieldMergeHint()||'합성 재료 '+mergeSlots.length+'/'+mergeRequired()+' 선택';
 else state=game.reserves.length?'대기 부대를 선택하세요':($('suggestMergeBtn').dataset.dockHint||'지원 요청으로 모집');
 const label=$('mobileDockState');if(label.textContent!==state)label.textContent=state;
 const html=game.reserves.length?game.reserves.map(r=>'<button type="button" data-mobile-reserve="'+r.id+'" aria-pressed="'+(selectedReserve===r.id)+'" class="'+(selectedReserve===r.id?'active':'')+'" aria-label="'+escapeHtml(type(r.type).name)+' '+toRoman(r.tier)+' 등급 선택"><span style="color:'+type(r.type).c+'">●</span> '+escapeHtml(type(r.type).short)+' '+toRoman(r.tier)+(r.tier===5&&game.fusionReworkVersion!==1?'·'+(r.vBranch||'A'):'')+'</button>').join(''):
  '<span class="mobileEmpty">대기 지원군 없음 · 지원을 요청하세요</span>';
 // Preserve horizontal scroll and focused button on routine game updates.
 updateMarkupIfChanged('mobileReserveExpandActions',reserveExpansionMarkup());updateMarkupIfChanged('mobileReserveBatchActions',legendEnhanceMarkup()+reserveBatchMarkup());updateMarkupIfChanged('mobileReserveMergeActions',reserveMergeMarkup());const list=$('mobileDockReserves');if(list.dataset.lastMarkup!==html){let offset=list.scrollLeft;list.innerHTML=html;list.dataset.lastMarkup=html;list.scrollLeft=offset;}
}
$('mobileSummonBtn').onclick=()=>{$('summonBtn').click();refreshMobileDock();};
$('mobileMergeBtn').onclick=()=>{if(!$('mergeBtn').disabled){$('mergeBtn').click();$('battle').scrollIntoView({block:'center',behavior:'instant'});refreshMobileDock();}};
$('mobileDockReserves').addEventListener('click',e=>{
 const btn=e.target.closest('[data-mobile-reserve]');if(!btn||menuOpen||endOpen||game.status!=='playing')return;
 const id=Number(btn.dataset.mobileReserve);
 if(!game.reserves.some(r=>r.id===id))return;
 selectedReserve=selectedReserve===id?null:id;selected=-1;pair=-1;mergeSlots=[];touchPreviewSlot=-1;touchPreviewKey='';
 refreshUI();
});

(()=>{
 const art=$('reworkMapArt');
 art.addEventListener('load',()=>{terrainCache=null;},true);
 if($('frontNotes'))return; // The spectator serializes the already arranged document.
 const outcome=document.createElement('p'),again=document.createElement('button'),title=$('endTitle');
 outcome.id='endOutcome';outcome.hidden=true;title.tabIndex=-1;
 $('restartBtn').textContent='같은 전장 재도전';$('chooseMapBtn').textContent='전장 선택 · 보급 배분';
 title.after(outcome,$('restartBtn').parentElement,$('endArt'));
 again.id='reopenEndBtn';again.type='button';again.textContent='결과 다시 보기';again.hidden=true;
 $('strategyReviewPanel').before(again);
 $('reviewBtn').addEventListener('click',()=>{refreshResultView();again.focus({preventScroll:true});});
 again.onclick=()=>{endOpen=true;$('endOverlay').classList.add('show');refreshResultView();title.focus();};
 const brand=document.querySelector('.brand'),stats=document.querySelector('.stats');
 const notes=document.createElement('details'),summary=document.createElement('summary');
 notes.id='frontNotes';notes.className='frontNotes';summary.textContent='전장 정보 · 조작';
 const counts=document.createElement('div');counts.className='frontCounts';
 for(const id of ['kills','unitCount'])counts.append($(id).closest('.stat'));
 const mobile=document.createElement('div');mobile.className='frontMobileOps';
 mobile.append($('mobileSlowBtn'),$('mobileSpeedSelect').parentElement,
  $('mobileWithdrawBtn').parentElement,$('mobileReserveExpandActions'),
  $('mobileReserveBatchActions'),$('mobileReserveMergeActions'),$('mobileSpeedLimitInfo'));
 const danger=$('aliveStat').querySelector('span'),rule=document.createElement('p');
 rule.textContent=danger.textContent;danger.textContent='위험 · 생존';
 notes.append(summary,brand.parentElement.previousElementSibling,brand.querySelector('.eyebrow'),
  $('contextLine'),$('fieldTraits'),rule,counts,brand.querySelector('.topActions'),mobile,art,
  document.querySelector('.app > .foot'));
 const telegraph=$('bossTelegraph');
 if(!EDL_WATCH_CHILD){
  const clock=document.createElement('div');
  clock.id='bossLimitHud';clock.hidden=true;clock.setAttribute('role','timer');
  clock.setAttribute('aria-label','보스 격퇴 제한 · 게임 시간');
  clock.append(document.createElement('span'),document.createElement('strong'));
  telegraph.append(clock);
 }
 brand.append(notes);
 const arena=$('battle').parentElement,board=document.createElement('div');
 board.className='frontBoard';arena.before(board);
 stats.append($('summonBtn'));board.append(stats,$('firstRunGuide'),telegraph,arena);
 const fieldTicket=document.createElement('button');
 fieldTicket.id='g02FieldTicket';fieldTicket.type='button';fieldTicket.hidden=true;
 $('firstRunGuide').append(fieldTicket);
 const bossPrep=document.createElement('details');
 bossPrep.id='g03BossPrep';bossPrep.hidden=true;
 bossPrep.innerHTML='<summary>10공세 보스 준비 · 사거리와 보급</summary><p id="g03BossField"></p>'+
  '<p id="g03BossTradeoff"></p><p>점선은 보스 길입니다. 사거리 표시는 일반 마물과의 동시 교전이나 격퇴 여부를 예측하지 않습니다.</p>';
 $('firstRunGuide').append(bossPrep);
 bossPrep.addEventListener('toggle',()=>{refreshBossPrep();render();});
 fieldTicket.onclick=()=>{
  if(EDL_WATCH_CHILD||fieldTicket.hidden||fieldTicket.disabled)return;
  const tier=[4,3,2].find(n=>game.tickets[n]>0);
  if(!tier||!useTierTicket(tier))return;
  selectedReserve=game.reserves.at(-1).id;selected=-1;pair=-1;mergeSlots=[];
  touchPreviewSlot=-1;touchPreviewKey='';reserveFilter=0;
  refreshUI();
 };
 terrainCache=null;
})();
