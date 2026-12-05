
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const prefersReduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const label = (r,c) => String.fromCharCode(65+Number(c)) + (Number(r)+1);
  const gridCell = (r,c) => document.querySelector(`#game-grid .cell[data-r="${r}"][data-c="${c}"]`);
  const opening = byId('dtt-opening');
  const app = byId('dtt-app');
  const enter = byId('dtt-enter');
  if (opening && app && enter) {
    enter.addEventListener('click', () => {
      opening.hidden = true;
      app.hidden = false;
      app.inert = false;
      document.querySelector('.dtt-mode-primary')?.focus();
    }, {once:true});
    enter.disabled = false;
  }
  const lobby = byId('dtt-lobby-pawns');
  if(lobby) lobby.innerHTML = [27,75,15].map(id => window.dttPiece({unitId:`dtt-piece-${String(id).padStart(3,'0')}`})).join('');

  const eligibleAI = () => typeof isAI !== 'undefined' && isAI
    && !window.__qaDualAI && !window.__operatorAiLabActive
    && window.__qaCPU?.(currentPlayer) && byId('game-screen')?.classList.contains('active');
  window.dttHumanAiPacing = eligibleAI;

  function announce(kind,sr,sc,tr,tc) {
    if(!eligibleAI() && !window.dttWatch.active()) return;
    const readout=byId('dtt-ai-readout');
    if(readout) readout.textContent=`${window.dttWatch.active()?'P'+currentPlayer:'AI'} ${kind} · ${label(sr,sc)} → ${label(tr,tc)}`;
  }

  function playMotion(type,sr,sc,tr,tc,piece,preserveTarget,route,handled) {
    const source=gridCell(sr,sc),target=gridCell(tr,tc);
    if(!source || !target || !byId('game-screen')?.classList.contains('active')) return;
    announce(type==='move'?'이동':'공격',sr,sc,tr,tc);
    const a=source.getBoundingClientRect(), b=target.getBoundingClientRect();
    if(!a.width || !b.width) return;
    const sx=a.x+a.width/2,sy=a.y+a.height/2,tx=b.x+b.width/2,ty=b.y+b.height/2;
    const dx=tx-sx,dy=ty-sy,trail=document.createElement('i');
    source.classList.add('dtt-source');
    target.classList.add(type==='move'?'dtt-destination':'dtt-impact');
    setTimeout(()=>{
      source.classList.remove('dtt-source');
      target.classList.remove('dtt-destination','dtt-impact');
    },600);
    if(prefersReduced()) return;
    if(type==='move' && window.dttOneTile.play(piece,sr,sc,tr,tc,preserveTarget,gridCell,route)) return;
    if(type==='move' && route?.length!==2) return;
    const attacker = board?.[sr]?.[sc]?.units?.[0];
    const projectedStrike = handled?.source ? handled.projected : attacker?.range > 1 || attacker?.isSpellcaster;
    if (type === 'move' || projectedStrike) {
      trail.className='dtt-trail';
      Object.assign(trail.style,{left:sx+'px',top:sy+'px',width:Math.hypot(dx,dy)+'px',transform:`rotate(${Math.atan2(dy,dx)}rad)`});
      document.body.append(trail);
      trail.animate?.([{opacity:.85},{opacity:0}],{duration:490,easing:'ease-out'});
      setTimeout(()=>trail.remove(),500);
    }
    if(type==='move' && piece) {
      const chip=document.createElement('div'),size=Math.min(70,a.width*.91);
      chip.className='dtt-motion';
      chip.innerHTML=window.dttPiece(piece);
      Object.assign(chip.style,{left:(sx-size/2)+'px',top:(sy-size/2)+'px',width:size+'px',height:size+'px'});
      document.body.append(chip);
      if(!preserveTarget) target.classList.add('dtt-in-flight');
      chip.animate?.([{transform:'translate(0,0)',opacity:1},{transform:`translate(${dx}px,${dy}px)`,opacity:1}],{duration:370,easing:'cubic-bezier(.2,.76,.26,1)'});
      setTimeout(()=>{chip.remove();if(!preserveTarget)target.classList.remove('dtt-in-flight');},375);
    } else if(type==='strike') {
      const attacker=source.querySelector('.dtt-stack');
      const lunge=Math.min(13,Math.hypot(dx,dy)*.28)/Math.max(1,Math.hypot(dx,dy));
      if (!handled?.source) {
        const lead=attacker?.querySelector('.dtt-stack-count') && attacker.querySelector('.dtt-pawn-main');
        (lead || attacker)?.animate?.([{translate:'0px 0px'},{translate:`${dx*lunge}px ${dy*lunge}px`,offset:.34},{translate:'0px 0px'}],{duration:280});
        if(lead) for(const support of attacker.querySelectorAll('.dtt-pawn-wing'))
          support.animate?.([{filter:'brightness(1)'},{filter:'brightness(1.55)'},{filter:'brightness(1)'}],{duration:280});
      }
      if (!handled?.target) target.querySelector('.dtt-stack')?.animate?.([{filter:'brightness(1.8)'},{transform:'translateX(-3px)',offset:.25},{transform:'translateX(3px)',offset:.48},{transform:'none'}],{duration:290});
    }
  }

  const oldMove=window.animateMove;
  if(typeof oldMove==='function'){
    let last;
    const move=function(sr,sc,tr,tc,stack,cost,aiMove=false){
      const out=oldMove.apply(this,arguments);
      const key=[sr,sc,tr,tc].join(',');
      const now=Date.now();
      if(last?.key===key && now-last.at<60) return out;
      last={key,at:now};
      const units=typeof board!=='undefined'?board?.[tr]?.[tc]?.units:[];
      const piece=units?.at(-1);
      const preserveTarget=stack ? units.length>stack.length : !!gridCell(tr,tc)?.querySelector?.('.dtt-stack');
      const route=window.dttOneTile.routeFor(sr,sc,tr,tc,stack,cost,aiMove);
      const match=board;
      if(route.length>2 && !prefersReduced() && (window.dttWatch.active() || eligibleAI())){
        const delay=window.dttOneTile.durationFor(route)+40;
        window.dttWatch.hold(delay);
        window.dttMoveDeadline={match,until:performance.now()+delay};
      }
      if(typeof requestAnimationFrame==='function')requestAnimationFrame(()=>{
        if(board!==match || (piece && !board?.[tr]?.[tc]?.units?.includes(piece))) return;
        playMotion('move',sr,sc,tr,tc,piece,preserveTarget,route);
      });
      return out;
    };
    window.animateMove=move;
    animateMove=move;
  }
  const oldAttack=window.animateAttack;
  if(typeof oldAttack==='function'){
    const attack=function(sr,sc,tr,tc,handled){
      const out=handled?.target ? undefined : oldAttack.apply(this,arguments);
      if(typeof requestAnimationFrame==='function')requestAnimationFrame(()=>playMotion('strike',sr,sc,tr,tc,null,false,null,handled));
      return out;
    };
    window.animateAttack=attack;
    animateAttack=attack;
  }
  const oldHUD=window.updateHUD;
  if(typeof oldHUD==='function'){
    const hud=function(){
      const out=oldHUD.apply(this,arguments);
      const readout=byId('dtt-ai-readout');
      if(readout&&!eligibleAI()&&!window.dttWatch.active())readout.textContent='';
      return out;
    };
    window.updateHUD=hud;
    updateHUD=hud;
  }
})();

