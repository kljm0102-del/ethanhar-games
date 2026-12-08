const __module25=(()=>{
const {ALL_CARDS}=ADO_CARDS;
const {resourcePlan}=__module13;
const token=(kind,uid,value)=>({kind,uid,value});
function exchangeSnapshot(r){if(!r?.combat)return null;let c=r.combat,b=resourcePlan(r);return {screen:r.screen,fixedSupply:r.fixedSupply===true,economic:r.economy==='cross-v1',hand:c.hand.map(x=>({...x,curse:Boolean(ALL_CARDS[x.id].curse)})),dice:c.dice.map(x=>({...x})),observed:c.observed?{...c.observed}:null,baseDice:b.baseDice,baseDraw:b.baseDraw,retainedCard:c.retainedCard,tradeDice:b.tradeDice,observationDraw:r.heroId==='cartographer'&&r.identity&&c.observed?1:0,nextDice:c.nextDice||0,nextDraw:c.nextDraw||0};}
function exchangePlan(before,after,kind,args=[]){
 if(!before||!after||before.screen!=='combat'||after.screen!=='combat')return null;
 const oldCards=new Set(before.hand.map(x=>x.uid)),oldDice=new Set(before.dice.map(x=>x.id));
 const newDice=after.dice.filter(x=>!oldDice.has(x.id)&&!x.carried),newCards=after.hand.filter(x=>!oldCards.has(x.uid)||kind==='cast'&&x.uid===args[0]);
 const plan={kind,label:'',flights:[],arrivalCards:[],arrivalDice:[],handToDice:0,diceToCards:0};
 if(kind==='endTurn'&&before.fixedSupply){
  const held=before.observed,returned=held&&after.dice.find(d=>d.carried&&d.id===held.id);
  if(!returned)return null;
  plan.flights.push({from:token('observed',held.id,held.value),to:token('die',returned.id,returned.value)});
  plan.label='보관한 '+returned.value+'눈이 돌아왔습니다';
  return plan;
 }
 if(kind==='endTurn'&&before.economic){
  const hand=before.hand.filter(x=>!x.curse&&x.uid!==before.retainedCard),dice=before.dice.filter(x=>!x.carried);
  const drawn=after.hand.filter(x=>x.uid!==before.retainedCard);
  plan.handToDice=Math.min(before.tradeDice??hand.length,Math.max(0,newDice.length-before.baseDice-before.nextDice));
  plan.diceToCards=Math.min(dice.length,Math.max(0,drawn.length-before.baseDraw-before.nextDraw-(before.observationDraw??0)));
  for(let i=0;i<plan.handToDice;i++)plan.flights.push({from:token('card',hand[i].uid),to:token('die',newDice[newDice.length-plan.handToDice+i].id)});
  for(let i=0;i<plan.diceToCards;i++)plan.flights.push({from:token('die',dice[i].id,dice[i].value),to:token('card',drawn[drawn.length-plan.diceToCards+i].uid)});
  if(before.observed){let d=after.dice.find(d=>d.id===before.observed.id);if(d)plan.flights.push({from:token('observed',d.id,d.value),to:token('die',d.id,d.value)});}
  plan.arrivalCards=drawn.map(x=>x.uid);plan.arrivalDice=newDice.map(x=>x.id);
  plan.label=`손패 → 주사위 +${plan.handToDice} · 주사위 → 카드 +${plan.diceToCards}${before.observed?' · 관측 이월':''}`;
 }else if(kind==='convertDie'){
  const die=before.dice.find(x=>x.id===args[0]);if(!die||after.dice.some(x=>x.id===die.id)||!newCards.length)return null;
  plan.flights=newCards.map(x=>({from:token('die',die.id,die.value),to:token('card',x.uid)}));plan.arrivalCards=newCards.map(x=>x.uid);plan.label=`주사위 1개 → 카드 ${newCards.length}장`;
 }else if(kind==='cast'&&(newDice.length||newCards.length)){
  plan.flights=[...newDice.map(x=>({from:token('card',args[0]),to:token('die',x.id)})),...newCards.map(x=>({from:token('card',args[0]),to:token('card',x.uid)}))];
  plan.arrivalCards=newCards.map(x=>x.uid);plan.arrivalDice=newDice.map(x=>x.id);plan.label=`주문으로 ${[newDice.length?`주사위 +${newDice.length}`:'',newCards.length?`카드 +${newCards.length}`:''].filter(Boolean).join(' · ')}`;
 }else if(kind==='observe'&&after.observed){let d=before.dice.find(x=>x.id===after.observed.id);if(!d)return null;plan.flights=[{from:token('die',d.id,d.value),to:token('observed',d.id,d.value)}];plan.label='주사위 → 관측 슬롯';
 }else if(kind==='undoObserve'&&before.observed&&!after.observed){let d=before.observed;plan.flights=[{from:token('observed',d.id,d.value),to:token('die',d.id,d.value)}];plan.label='관측 슬롯 → 주사위';
 }else return null;
 return plan;
}
function selector(t){return t.kind==='die'?`.dice-zone .die[data-uid="${t.uid}"]`:t.kind==='card'?`.hand .card[data-uid="${t.uid}"]`:'[data-reserve-slot]';}
function rect(e){if(!e)return null;let r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2,width:r.width,height:r.height};}
function exchangePositions(doc,snapshot){let result={};if(!snapshot)return result;for(let x of snapshot.hand){let t=token('card',x.uid),r=rect(doc.querySelector(selector(t)));if(r)result['card:'+x.uid]=r;}for(let d of snapshot.dice){let t=token('die',d.id),r=rect(doc.querySelector(selector(t)));if(r)result['die:'+d.id]=r;}if(snapshot.observed)result['observed:'+snapshot.observed.id]=rect(doc.querySelector('[data-reserve-slot] .pip-face')||doc.querySelector('[data-reserve-slot]'));return result;}
class ExchangeAnimator{
 constructor(doc){this.doc=doc;this.view=doc.defaultView;this.busy=false;this.kind=null;this.enabled=true;this.nodes=[];this.timer=null;try{this.enabled=this.view.localStorage.getItem('arkenia-exchange-motion')!=='off';}catch{} }
 setEnabled(value){this.enabled=Boolean(value);this.finish();try{this.view.localStorage.setItem('arkenia-exchange-motion',this.enabled?'on':'off');}catch{} }
 reduced(){return Boolean(this.view.matchMedia?.('(prefers-reduced-motion: reduce)').matches);}
 finish(){if(this.timer)this.view.clearTimeout(this.timer);this.timer=null;for(const e of this.nodes){e.classList.remove('exchange-arrive');e.style.removeProperty('--exchange-delay');}this.nodes=[];if(this.endButton?.isConnected){this.endButton.disabled=this.endWasDisabled;this.endButton.removeAttribute('aria-busy');}this.endButton=null;this.doc.getElementById('exchange-layer')?.remove();this.busy=false;this.kind=null;}
 play(plan,positions){this.finish();if(!plan||!this.enabled||this.reduced())return;this.busy=true;this.kind=plan.kind;
  const layer=this.doc.createElement('div');layer.id='exchange-layer';layer.className='exchange-layer';layer.setAttribute('aria-live','polite');layer.setAttribute('role','status');
  const status=this.doc.createElement('div');status.className='exchange-status';status.textContent='⌘ '+plan.label;layer.append(status);this.doc.body.append(layer);
  const visible=e=>{if(!e)return false;const r=e.getBoundingClientRect();return r.bottom>=0&&r.top<=this.view.innerHeight&&r.right>=0&&r.left<=this.view.innerWidth;};
  for(let [i,f]of plan.flights.slice(0,8).entries()){
   const dest=this.doc.querySelector(selector(f.to)),to=rect(dest),from=positions[f.from.kind+':'+f.from.uid];if(!from||!to||!visible(dest))continue;
   const ghost=this.doc.createElement('span');ghost.className='exchange-ghost';ghost.setAttribute('aria-hidden','true');
   ghost.style.left=(from.x-22)+'px';ghost.style.top=(from.y-27)+'px';for(const [key,value]of Object.entries({'--exchange-dx':(to.x-from.x)+'px','--exchange-dy':(to.y-from.y)+'px','--exchange-delay':(i*22)+'ms'}))ghost.style.setProperty(key,value);
   if(f.from.kind==='observed'||f.to.kind==='observed'){
    const face=dest.querySelector('.pip-face');
    if(face){
     ghost.classList.add('reserve-flight');ghost.dataset.hero=this.doc.querySelector('.duel-room')?.dataset.hero||'scholar';
     const arrival=rect(face);
     ghost.style.setProperty('--from-scale',f.from.kind==='observed'?'.65':'1');
     ghost.style.setProperty('--to-scale',f.to.kind==='observed'?'.65':'1');
     ghost.style.setProperty('--exchange-dx',(arrival.x-from.x)+'px');ghost.style.setProperty('--exchange-dy',(arrival.y-from.y)+'px');
     ghost.append(face.cloneNode(true));layer.append(ghost);
     face.animate?.([{opacity:0,offset:0},{opacity:0,offset:.68},{opacity:1,offset:1}],{duration:450});
     continue;
    }
   }
   const front=this.doc.createElement('b'),back=this.doc.createElement('b');front.className='exchange-front';back.className='exchange-back';front.textContent=f.from.kind==='card'?'▤':String(f.from.value||'⚄');back.textContent=f.to.kind==='card'?'▤':f.to.kind==='observed'?'⌁':'⚄';ghost.append(front,back);layer.append(ghost);
  }
  for(const [kind,ids]of [['card',plan.arrivalCards],['die',plan.arrivalDice]])for(let [i,id]of ids.entries()){let e=this.doc.querySelector(selector(token(kind,id)));if(e){e.classList.add('exchange-arrive');e.style.setProperty('--exchange-delay',Math.min(150,i*22)+'ms');this.nodes.push(e);}}
  if(plan.kind==='endTurn'){this.endButton=this.doc.querySelector('[data-action="end"]');if(this.endButton){this.endWasDisabled=this.endButton.disabled;this.endButton.disabled=true;this.endButton.setAttribute('aria-busy','true');}}
  this.timer=this.view.setTimeout(()=>this.finish(),620);
 }
}

return {exchangeSnapshot,exchangePlan,exchangePositions,ExchangeAnimator};
})();
