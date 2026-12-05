
/* Public-facing tavern story handlers — keep this section in release builds. */
function openWorldLore(){
  ['dice-modal','rulebook-modal','summon-modal','net-modal','monster-card-modal','ai-select-modal','roster-modal','operator-sim-modal','operator-world-bible-modal'].forEach(id=>{const el=document.getElementById(id);if(el)el.style.display='none';});
  const lore=document.getElementById('world-lore-modal');if(lore)lore.style.display='flex';
}
function closeWorldLore(){const lore=document.getElementById('world-lore-modal');if(lore)lore.style.display='none';}
/* OPERATOR-ONLY: WORLD BIBLE FUNCTIONS START — 배포판에서는 이 부분 삭제 */
function openOperatorWorldBible(){
  ['dice-modal','rulebook-modal','summon-modal','net-modal','monster-card-modal','ai-select-modal','roster-modal','operator-sim-modal','world-lore-modal'].forEach(id=>{const el=document.getElementById(id);if(el)el.style.display='none';});
  const bible=document.getElementById('operator-world-bible-modal');if(bible)bible.style.display='flex';
}
function closeOperatorWorldBible(){const bible=document.getElementById('operator-world-bible-modal');if(bible)bible.style.display='none';}
/* OPERATOR-ONLY: WORLD BIBLE FUNCTIONS END */
document.addEventListener('keydown',function(e){if(e.key==='Escape'){closeWorldLore();if(typeof closeOperatorWorldBible==='function')closeOperatorWorldBible();}});
document.getElementById('world-lore-modal')?.addEventListener('click',function(e){if(e.target===this)closeWorldLore();});
/* OPERATOR-ONLY: WORLD BIBLE BACKDROP HANDLER START — 배포판에서는 이 부분 삭제 */
document.getElementById('operator-world-bible-modal')?.addEventListener('click',function(e){if(e.target===this)closeOperatorWorldBible();});
/* OPERATOR-ONLY: WORLD BIBLE BACKDROP HANDLER END */
