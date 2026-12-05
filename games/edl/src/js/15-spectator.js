(()=>{
const watchName='edl-spectator-v1';
let frame=null;
if(!EDL_WATCH_CHILD){
 const button=$('edl-watch-open');
 // Serialize this same build, not an external viewer or any local storage data.
 const embedded='<!DOCTYPE html>'+document.documentElement.outerHTML;
 function close(){if(!frame)return;frame.remove();frame=null;button.focus();}
 button.onclick=()=>{
  if(frame||!menuOpen)return;
  frame=document.createElement('iframe');frame.id='edl-watch-frame';frame.name=watchName;
  frame.title='에단하르: 수호 전선 관전';frame.setAttribute('sandbox','allow-scripts');frame.srcdoc=embedded;
  document.body.append(frame);frame.focus();
 };
 addEventListener('message',e=>{if(frame&&e.source===frame.contentWindow&&e.origin==='null'&&e.data==='edl-watch-exit-v1')close();});
 document.addEventListener('keydown',e=>{if(frame){e.stopImmediatePropagation();if(e.key==='Escape'){e.preventDefault();close();}}},true);
 return;
}
document.body.classList.add('edl-watch-child');
$('mobileSpecialPeek').after($('bossTelegraph'));
const bar=document.createElement('aside');bar.id='edl-watch-tools';bar.setAttribute('aria-label','관전 제어');
bar.innerHTML='<div><b>자동 관전</b> <span id="edl-watch-status" aria-live="polite">준비 중</span><small id="edl-watch-reason">빈 진지 중 사거리가 적의 길에 가장 많이 닿는 곳에 배치합니다.</small><small>본편 저장·보상에 반영되지 않음</small></div><button id="edl-watch-pause" type="button">일시정지</button><button id="edl-watch-exit" type="button">관전 종료</button>';
for(const child of [...document.body.children])if(child.tagName!=='SCRIPT')child.inert=true;
document.body.append(bar);
const pause=$('edl-watch-pause'),indicator=$('edl-watch-status');
let timer,choice='출전 준비';
function status(){const t=(endOpen?'원정 종료':game.status==='paused'?'일시정지':'자동 진행')+' · '+game.wave+'공세 · '+choice;if(indicator.textContent!==t)indicator.textContent=t;}
function toggle(){if(!endOpen){$('pauseBtn').click();pause.textContent=game.status==='paused'?'이어 보기':'일시정지';status();}}
function exit(){clearInterval(timer);parent.postMessage('edl-watch-exit-v1','*');}
pause.onclick=toggle;$('edl-watch-exit').onclick=exit;
document.addEventListener('keydown',e=>{e.stopImmediatePropagation();if(e.key==='Escape'){e.preventDefault();exit();}else if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();toggle();}},true);
$('startBtn').click();setPlayerSpeed(4,false);status();pause.focus();
function tick(){
 if(endOpen){pause.disabled=true;status();clearInterval(timer);return;}
 if(game.status!=='playing'){status();return;}
 if(game.reserves.length){
   const unit=game.reserves[0],rank=[];
   for(let slot=0;slot<POS.length;slot++){
    if(isSlotBlocked(slot)||getUnit(slot))continue;
    const range=unitRange({...unit,slot});
    rank.push({slot, score:vRouteCoverage(slot,range)});
   }
   rank.sort((a,b)=>b.score-a.score||a.slot-b.slot);
   if(rank.length){selectedReserve=unit.id;const slot=rank[0].slot;if(deployReserve(slot)){
     choice=(slot+1)+'번 진지 배치';
     $('edl-watch-reason').textContent='최근 배치: '+type(unit.type).short+' · '+(slot+1)+'번 진지 · 경로 '+(rank[0].score*100).toFixed(1)+'%에 사거리 닿음 (명중률 아님)';
   }}
 } else if(game.supply>=getCost()&&game.units.length<Math.min(POS.length,game.wave+9)){
   const count=game.summons;$('summonBtn').click();if(game.summons>count)choice='지원군 모집';
 }
 status();
}
timer=setInterval(tick,520);
})();
