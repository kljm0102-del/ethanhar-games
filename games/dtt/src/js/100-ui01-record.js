
(()=>{
 'use strict';
 const log=document.querySelector('#game-log'),screen=document.querySelector('#game-screen');
 const rail=screen.querySelector('.dtt-rail'),heading=document.querySelector('.dtt-log-heading');
 const homeLog=document.createComment('record'),homeHeading=document.createComment('heading');
 log.before(homeLog);heading.before(homeHeading);
 const book=document.createElement('section'),head=document.createElement('div'),latest=document.createElement('button');
 book.className='record-book';book.setAttribute('aria-label','전투 기록');head.className='record-head';
 latest.type='button';latest.textContent='최신으로 ↓';latest.hidden=true;
 head.append(latest);book.append(head);rail.append(book);
 let following=true,lastTurn=null,game=null;
 const desktop=matchMedia('(min-width:930px)');
 desktop.addEventListener('change',sync);
 function sync(){
   const active=screen.classList.contains('active');
   const parent=active&&desktop.matches?rail.parentNode:rail;
   if(book.parentNode!==parent){
     const position=log.scrollTop;
     parent.insertBefore(book,parent===rail?null:rail.nextSibling);
     log.scrollTop=following?log.scrollHeight:position;
   }
   book.hidden=!active;
   if(active&&log.parentNode!==book){head.prepend(heading);book.append(log)}
   if(!active&&log.parentNode===book){homeLog.after(log);homeHeading.after(heading)}
   screen.dataset.recordPhase=typeof phase==='string'?phase:'';
 }
 new MutationObserver(sync).observe(screen,{attributes:true,attributeFilter:['class']});
 new MutationObserver(sync).observe(document.querySelector('#turn-banner'),{childList:true,subtree:true,attributes:true});
 sync();
 let inspecting=false;
 function bottom(){log.scrollTop=log.scrollHeight;following=true;latest.hidden=true}
 function track(){
   following=!inspecting&&log.scrollHeight-log.clientHeight-log.scrollTop<=1;
   latest.hidden=following;
 }
 latest.addEventListener('click',()=>{inspecting=false;bottom()});
 log.addEventListener('toggle',e=>{
   if(!e.target.matches('details'))return;
   if(e.target.open)inspecting=true;
   else if(!log.querySelector('details[open]'))inspecting=false;
   track();
 },true);
 log.addEventListener('scroll',track,{passive:true});
 new MutationObserver(()=>{
   if(!screen.classList.contains('active'))return;
   if(following)bottom();
   else latest.hidden=false;
 }).observe(log,{childList:true});
 function turn(box){
   if(typeof p1==='undefined'||!p1||!screen.classList.contains('active'))return;
   const side=Number(currentPlayer),serial=Number(window.__v11086TurnSerial);
   if(!(side===1||side===2)||!Number.isFinite(serial))return;
   if(lastTurn?.parentNode===box&&game===p1&&lastTurn.dataset.key===serial+'-'+side)return;
   if(game!==p1){inspecting=false;following=true;game=p1}
   lastTurn=document.createElement('div');lastTurn.className='record-turn';
   lastTurn.dataset.side=side;lastTurn.dataset.key=serial+'-'+side;
   lastTurn.textContent=serial+'번째 차례 · P'+side;box.append(lastTurn);
 }
 const starts=new WeakMap(),deathRows=new WeakMap();
 function begin(hits){starts.set(hits,log.lastElementChild)}
 function parts(hits){
   if(!starts.has(hits))return [];
   const rows=[],stop=starts.get(hits);
   for(let el=log.lastElementChild;el&&el!==stop;el=el.previousElementSibling)
     if(el.dataset.battlePart)rows.push(el);
   starts.delete(hits);return rows.reverse();
 }
 function batchim(s){const ch=s.at(-1);return /[가-힣]/.test(ch)?(ch.charCodeAt(0)-44032)%28:/[013678]/.test(ch)}
 function list(names){
   if(names.length<2)return names[0]||'표적';
   const last=names.at(-2);return names.slice(0,-1).join(', ')+(batchim(last)?'과 ':'와 ')+names.at(-1);
 }
 const phrasing=new Map();
 function strikeName(actor){
   if(actor.endsWith(' 본진'))return '방어 사격';
   const unit=MONSTER_TYPES.find(u=>u.name===actor);
   if(unit?.isSpellcaster||/술사|축복사/.test(actor))return '주문';
   if(/궁수|가시활|쇠활|길잡이|사냥꾼|바람사수|사슬사수/.test(actor))return '화살';
   if(/방패/.test(actor))return '방패 공격';
   if(/투척도적/.test(actor))return '투척칼';
   if(/녹슨칼|녹슨검|검사|기사|집행자|암살자|풋내기 도적/.test(actor))return '칼날';
   if(/창병|창전사|녹슨창/.test(actor))return '창끝';
   if(/쌍도끼/.test(actor))return '도끼날';
   if(/성벽깨미|투석기|주머니돌/.test(actor))return '돌탄';
   if(/멧돼지|황소|기병|기수/.test(actor))return '돌진';
   if(/골렘|거인|거신/.test(actor))return '주먹';
   if(/독거미|송곳니/.test(actor))return '송곳니';
   if(/독가시/.test(actor))return '독가시';
   return '공격';
 }
 function describeHits(hits){
   const subject=s=>s+(batchim(s)?'이':'가'),object=s=>s+(batchim(s)?'을':'를');
   const actors=new Map();
   // Resolve the final result per actual defender while preserving identically named units.
   for(const h of hits){
     if(!actors.has(h.a))actors.set(h.a,new Map());
     const targets=actors.get(h.a),key=h.unit||h.missAt||h.d;
     const result=h.mode==='miss'?'miss':h.revived?'revived':h.before>0&&h.after===0?'dead':h.after<h.before?'hurt':'guard';
     const rank={miss:0,guard:1,hurt:2,revived:3,dead:4};
     if(!targets.has(key)||rank[result]>=rank[targets.get(key).result])
       targets.set(key,{name:h.d||h.missAt||'표적',result});
   }
   const lines=[];
   for(const [actor,targets] of actors){
     const groups=new Map(),strike=strikeName(actor),blow=actor+'의 '+strike;
     for(const {name,result} of targets.values()){
       if(!groups.has(result))groups.set(result,new Map());
       const names=groups.get(result);names.set(name,(names.get(name)||0)+1);
     }
     for(const [result,names] of groups){
       const t=list([...names].map(([name,n])=>n>1?name+' '+n+'마리':name));
       const variants=result==='dead'?[
         blow+'에 '+subject(t)+' 쓰러졌다.',subject(blow)+' '+object(t)+' 쓰러뜨렸다.',
         subject(t)+' '+blow+'에 맞아 쓰러졌다.'
       ]:result==='hurt'?[
         subject(blow)+' '+object(t)+' 맞혔다.',subject(t)+' '+blow+'에 맞아 휘청거렸다.',
         blow+'에 '+subject(t)+' 피해를 입었다.'
       ]:result==='miss'?[
         subject(blow)+' '+object(t)+' 비껴갔다.',object(t)+' 노린 '+subject(blow)+' 빗나갔다.'
       ]:result==='revived'?[
         blow+'에 맞은 '+subject(t)+' 다시 일어섰다.',subject(t)+' '+object(blow)+' 맞고 되살아났다.'
       ]:[
         subject(t)+' '+object(blow)+' 견뎠다.',blow+'에도 '+subject(t)+' 피해 없이 버텼다.'
       ];
       const key=strike+'/'+result,i=phrasing.get(key)||0;
       lines.push(variants[i]);phrasing.set(key,(i+1)%variants.length);
     }
   }
   return lines.join(' ');
 }
 function indirectDeaths(hits,rows){
   const direct=new Map(),extra=[];
   for(const h of hits)if(h.d&&h.before>0&&h.after===0&&!h.revived&&h.mode!=='miss')
     direct.set(h.d,(direct.get(h.d)||0)+1);
   for(const row of rows){
     const death=deathRows.get(row);if(!death)continue;
     const count=direct.get(death.name)||0;
     if(count&&!/반사|반격 방패|분담/.test(death.tag)){direct.set(death.name,count-1);continue;}
     const cause=/반사|반격 방패/.test(death.tag)?'반사 피해에 ':/분담/.test(death.tag)?'피해를 나눠 받은 ':'';
     extra.push(cause+death.name+(batchim(death.name)?'이':'가')+' 쓰러졌다.');
   }
   return extra.length?' '+extra.join(' '):'';
 }
 function absorb(row,children){
   const body=row.querySelector('.v119-details-body');
   for(const child of children){
     if(child===row)continue;
     const title=document.createElement('div');title.textContent=child.querySelector('.v119-summary').textContent;
     body.append(title,...child.querySelector('.v119-details-body').children);child.remove();
   }
 }
 function volley(hits){
   const rows=parts(hits),row=rows[0];if(!row||!hits.length)return;
   row.querySelector('.v119-cat').textContent='본진 방어';
   row.querySelector('.v119-summary').textContent=describeHits(hits);
   absorb(row,rows);
   for(const h of hits){
     const d=document.createElement('div');d.textContent=h.d+' · HP '+h.before+' → '+h.after+' · 실제 피해 '+(h.before-h.after);
     row.querySelector('.v119-details-body').append(d);
   }
 }
 function gained(life,earth,p){
   const row=log.lastElementChild;if(row?.dataset.recordKind!=='resource-roll')return;
   const body=row.querySelector('.v119-details-body');
   if(body){body.replaceChildren();for(const [name,end,delta] of [['소환력',p.stars,life],['개척력',p.earth,earth]]){
     const item=document.createElement('div');item.textContent=name+' '+(end-delta)+' → '+end+'/8';body.append(item);
   }}
   row.querySelector('.v119-summary').textContent=life||earth?'소환력 '+life+'·개척력 '+earth+(batchim(String(earth))?'을':'를')+' 얻었다.':'보유 한도에 도달해 자원이 늘지 않았다.';
 }
 function decorate(row,rec,hits){
   row.dataset.recordKind=rec.kind;if(rec.death)deathRows.set(row,rec.death);
   const cat=row.querySelector('.v119-cat'),line=row.querySelector('.v119-summary');
   if(rec.category==='전투'||rec.kind==='death')row.dataset.battlePart='1';
   if(rec.kind==='death')cat.textContent='전투';
   if(rec.kind==='special'&&rec.category==='전투')cat.textContent='특수효과';
   if(rec.kind==='resource-exchange'){
     const m=rec.summary.match(/(개척력|소환력) (\d+)→(개척력|소환력) (\d+)/);
     if(m)line.textContent=m[1]+' '+m[2]+(batchim(m[2])?'을':'를')+' '+m[3]+' '+m[4]+(/[036]/.test(m[4].at(-1))?'으로':'로')+' 바꿨다.';
   }
   if(rec.kind!=='combat'||!hits?.length)return;
   const children=parts(hits);cat.textContent='공격';line.textContent=describeHits(hits)+indirectDeaths(hits,children);absorb(row,children);
 }
 window.dttRecordUI={turn,decorate,begin,volley,gained};

})();
