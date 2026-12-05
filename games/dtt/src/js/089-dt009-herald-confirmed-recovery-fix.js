
// DT-009 / v1.10.93: Restore the already-documented Celestial Herald recovery branches.
// Do not alter any roster statistics, other ability probabilities or normal turn bookkeeping.
(function(){
  'use strict';
  if(window.__dt009HeraldFixInstalled)return;
  window.__dt009HeraldFixInstalled=true;
  const previousBegin=window.beginPlayerTurn;
  if(typeof previousBegin==='function'){
    let lastHeraldBoard=null,lastHeraldPlayer=null;
    const fixedBegin=function(player){
      const b=(typeof board!=='undefined'?board:window.board);
      if(b===lastHeraldBoard&&Number(player)===lastHeraldPlayer)return;
      const heralds=[];
      if(Array.isArray(b))for(let r=0;r<b.length;r++)for(let c=0;c<(b[r]||[]).length;c++){
        const cell=b[r][c];
        for(const u of (cell?.units||[]))if(u?.name==='새벽빛 축복사')heralds.push({u,r,c});
      }
      // Old overlapping heal implementations must not apply before the final rule.
      for(const h of heralds)h.u.name='__dt009_herald_temporarily_hidden__';
      let result;
      try{result=previousBegin.apply(this,arguments);}
      finally{for(const h of heralds)h.u.name='새벽빛 축복사';}
      lastHeraldBoard=b;lastHeraldPlayer=Number(player);
      if(!Array.isArray(b))return result;
      const owner=Number(player),directions=[[1,0],[-1,0],[0,1],[0,-1]];
      for(const h of heralds){
        if(Number(h.u.owner)!==owner||Number(h.u.hp)<=0||!(b[h.r]?.[h.c]?.units||[]).includes(h.u))continue;
        if(Math.random()>=0.5)continue;
        const adjacent=[];
        for(const [dr,dc] of directions){
          const r=h.r+dr,c=h.c+dc;
          for(const u of (b[r]?.[c]?.units||[]))if(u!==h.u&&Number(u.owner)===owner&&Number(u.hp)>0)adjacent.push({u,r,c});
        }
        if(!adjacent.length){
          const old=Number(h.u.hp||0);
          h.u.hp=Math.min(Number(h.u.maxHp||old),old+1);
          if(h.u.hp>old)window.logMessage?.(`🪽 천상의 축복: 인접 아군이 없어 새벽빛 축복사 HP +1 (${h.u.hp}/${h.u.maxHp})`,owner);
          continue;
        }
        const t=adjacent[Math.floor(Math.random()*adjacent.length)];
        const before=Number(t.u.hp||0);
        t.u.hp=Math.min(Number(t.u.maxHp||before),before+1);
        if(t.u.hp>before){
          window.logMessage?.(`🪽 천상의 축복: ${t.u.name} HP +1 (${t.u.hp}/${t.u.maxHp})`,owner);
          if(Math.random()<0.5){
            const selfBefore=Number(h.u.hp||0);
            h.u.hp=Math.min(Number(h.u.maxHp||selfBefore),selfBefore+1);
            if(h.u.hp>selfBefore)window.logMessage?.(`✨ 천상의 잔광: 새벽빛 축복사 HP +1 (${h.u.hp}/${h.u.maxHp})`,owner);
          }
        }else window.logMessage?.(`🪽 천상의 축복: ${t.u.name}은(는) 이미 최대 HP여서 회복되지 않았습니다.`,owner);
      }
      return result;
    };
    fixedBegin.__dt009HeraldRecovery=true;
    window.beginPlayerTurn=fixedBegin;
    try{beginPlayerTurn=fixedBegin;}catch(_){}
  }
  const stamp=()=>{
    document.title='브린홀트의 유희 · v1.10.129 · AI 후퇴 행동 보완 시험';
    const v=document.querySelector('.version');if(v)v.textContent='ver. 1.10.129 · AI 후퇴 행동 보완 시험';
    const h=document.querySelector('h1');if(h)h.textContent=h.textContent.replace(/1\.10\.\d+/g,'1.10.129');
    const qa=document.querySelector('#qa-test-lab-v183 h2');if(qa)qa.textContent=qa.textContent.replace(/v1\.10\.\d+/g,'v1.10.129');
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',stamp,{once:true});else stamp();
})();

// DT-035: observe real game movement operations, not only their final position.
// This guard deliberately does not inspect speculative/simulation board moves.
(function(){
  'use strict';
  if(window.__dt035FusionMoveHookInstalled)return;
  window.__dt035FusionMoveHookInstalled=true;
  const fs=window.__v11067FusionState;
  if(!fs||typeof fs.checkInterrupted!=='function')return;
  for(const key of ['v196ExecuteMove','v19MoveStackActual']){
    const previous=window[key];
    if(typeof previous!=='function')continue;
    const wrapped=function(){
      const result=previous.apply(this,arguments);
      fs.checkInterrupted();
      return result;
    };
    window[key]=wrapped;
    try{if(key==='v196ExecuteMove')v196ExecuteMove=wrapped;else v19MoveStackActual=wrapped;}catch(_){}
  }
})();
