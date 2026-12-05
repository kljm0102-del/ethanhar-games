// Original procedural music and sound effects. No third-party audio assets or network dependency.
let audioCtx=null,musicEnabled=false,sfxEnabled=false,musicNextAt=0,musicStep=0;
function ensureAudio(){try{audioCtx??=new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume();return audioCtx;}catch(e){return null;}}
function tone(hz,duration=0.16,vol=.035,wave='sine',start=0){const a=ensureAudio();if(!a)return;try{const osc=a.createOscillator(),gain=a.createGain(),at=a.currentTime+Math.max(0,start);osc.type=wave;osc.frequency.setValueAtTime(hz,at);gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),at+.014);gain.gain.exponentialRampToValueAtTime(.0001,at+duration);osc.connect(gain);gain.connect(a.destination);osc.start(at);osc.stop(at+duration+.02);}catch(e){}}
function sfx(which){if(!sfxEnabled)return;const tones={summon:[[540,.07],[780,.12]],merge:[[430,.08],[645,.1],[920,.2]],upgrade:[[620,.07],[840,.13]],sell:[[360,.08],[270,.12]],boss:[[300,.17],[420,.25]],defeat:[[270,.2],[208,.35],[130,.48]],victory:[[390,.13],[530,.15],[790,.22]]}[which]||[];tones.forEach(([hz,dur],i)=>tone(hz,dur,.038,'triangle',i*.09));}
const MUSIC_NOTES=[196,0,220,261.63,0,246.94,220,0,174.61,0,196,220,261.63,0,220,0];
function audioTick(){if(!musicEnabled||!game||menuOpen||endOpen)return;const a=ensureAudio();if(!a)return;
 if(a.currentTime<musicNextAt)return;musicNextAt=a.currentTime+.36;const n=MUSIC_NOTES[musicStep%MUSIC_NOTES.length];musicStep++;if(n){tone(n,.31,.017,'triangle',0);if(musicStep%4===1)tone(n/2,.68,.015,'sine',0);} }
function updateAudioUI(){$('musicBtn').textContent=musicEnabled?'♫ 음악 켬':'♫ 음악 끔';$('sfxBtn').textContent=sfxEnabled?'♪ 효과음 켬':'♪ 효과음 끔';$('musicBtn').classList.toggle('active',musicEnabled);$('sfxBtn').classList.toggle('active',sfxEnabled);}
$('musicBtn').onclick=()=>{musicEnabled=!musicEnabled;if(musicEnabled){ensureAudio();musicNextAt=0;}updateAudioUI();};
$('sfxBtn').onclick=()=>{sfxEnabled=!sfxEnabled;ensureAudio();if(sfxEnabled)sfx('upgrade');updateAudioUI();};updateAudioUI();

let uiClock=0,autoSaveClock=0;
// A fixed simulation quantum makes attacks/spawns independent from the selected display speed.
// At 6x we execute more small updates per display frame, not one huge dt that could skip combat.
function advanceGameFrame(realDelta){
 if(!game||game.status!=='playing'||menuOpen||endOpen||confirmOpen||recallOpen){speedTimeRemainder=0;return 0;}
 const speed=SPEED_LEVELS.includes(game.speed)?game.speed:1;
 speedTimeRemainder+=Math.min(.12,Math.max(0,realDelta))*speed;
 let count=0;
 while(speedTimeRemainder+1e-10>=SIM_QUANTUM&&count<32&&game.status==='playing'&&!menuOpen&&!endOpen&&!confirmOpen&&!recallOpen){
  update(SIM_QUANTUM/speed);speedTimeRemainder-=SIM_QUANTUM;count++;
 }
 if(game.status!=='playing'||endOpen) speedTimeRemainder=0;
 // Avoid an unbounded catch-up loop on an overloaded phone: slowdown, never skipped game-time damage.
 if(speedTimeRemainder>SIM_QUANTUM*64)speedTimeRemainder=SIM_QUANTUM*64;
 return count;
}
function loop(now){
 const rawDelta=Math.max(0,(now-lastFrame)/1000),delta=Math.min(.12,rawDelta);lastFrame=now;
 if(game){
  if(legendRevealUntil&&performance.now()>legendRevealUntil)hideLegendReveal();audioTick();
  const ticks=advanceGameFrame(delta);observeActualSpeed(rawDelta,ticks);
  uiClock+=delta;autoSaveClock+=delta;
  if(uiClock>.18){refreshUI();uiClock=0}
  if(autoSaveClock>17){save(false);autoSaveClock=0}
 }
 // QA showed no consistent 4x/6x improvement from forced 30Hz drawing;
 // preserve the original render cadence and avoid unnecessary visual choppiness.
 render();
 if(performance.now()>noticeUntil)$('toast').classList.remove('on');requestAnimationFrame(loop);
}
function start(){reformArmedSlot=-1;reformTargetSlot=-1;$('reformOverlay').classList.remove('show');placementPinnedSlot=-1;placementLastInspectedSlot=-1;refreshMetaFromStorage();renderMetaPanel();hideLegendReveal();$('toast').classList.remove('on');noticeUntil=0;applyMap($('mapSelect').value||currentMap.id);game=newGame(currentMap.id,selectedDifficulty(),selectedBan(),selectedStage());speedTimeRemainder=0;resetSpeedAssist();strategyAudit();refreshRecruitOptions();selected=-1;pair=-1;mergeSlots=[];selectedReserve=null;touchPreviewSlot=-1;touchPreviewKey='';reserveFilter=0;vBranchChoice='A';mergeRecipePreference='special';nextEnemyId=1;nextReserveId=1;logEntries=[];menuOpen=false;endOpen=false;confirmOpen=false;recallOpen=false;['startOverlay','mergeOverlay','recallOverlay','endOverlay'].forEach(id=>$(id).classList.remove('show'));addLog(currentMap.year+'년 '+currentMap.name+' · '+difficultyRules(game.difficulty).name+' 방어 작전 개시 · '+stageName(game.stairStage)+' · 특수 강화 진지 없음');refreshUI();save(false);}
