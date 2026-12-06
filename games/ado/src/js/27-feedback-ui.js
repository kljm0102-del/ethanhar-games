const __module26=(()=>{
const {ALL_CARDS}=ADO_CARDS;
function feedbackSnapshot(r){if(!r)return null;let c=r.combat;return {screen:r.screen,node:r.node,turn:c?.turn,key:c?.key,hand:c?.hand.map(x=>({...x}))||[],dice:c?.dice.map(x=>({...x}))||[],deck:r.deck.map(x=>({...x})),player:{...r.player},log:c?[...c.log]:[],enemy:c?{...c.enemy}:null};}
function feedbackPlan(before,after,kind,args=[],events=[]){
 if(!after)return null;let oldDice=new Set(before?.dice.map(d=>d.id)||[]),departed=[];
 if(before?.screen==='combat'){
  const cards=kind==='endTurn'?before.hand:kind==='cast'?before.hand.filter(x=>x.uid===args[0]):[];
  departed=cards.map(c=>({...c,to:ALL_CARDS[c.id].exhaust&&kind==='cast'?'exhaustpile':'discardpile'}));
 }
 let offset=0,timeline=events.map(e=>{let item={...e,offset};offset+=e.type==='shuffle'?120:45;return item;}),drawn=timeline.filter(e=>e.type==='draw'),shuffles=timeline.filter(e=>e.type==='shuffle');
 let rollIds=after.screen==='combat'?after.dice.filter(d=>!d.carried&&!oldDice.has(d.id)||kind==='tune'&&args[1]==='reroll'&&d.id===args[0]).map(d=>d.id):[];
 let gained=kind==='takeReward'?after.deck.filter(c=>!before.deck.some(x=>x.uid===c.uid)):[];
 return {kind,timeline,drawn,shuffles,departed,rollIds,gained,sceneChanged:before?.screen!==after.screen||before?.node!==after.node};
}
function feedbackPositions(doc,snapshot){let result={};for(let c of snapshot?.hand||[]){let e=doc.querySelector('.hand .card[data-uid="'+c.uid+'"]');if(e){let r=e.getBoundingClientRect();result['card:'+c.uid]={x:r.left+r.width/2,y:r.top+r.height/2};}}for(let key of ['drawpile','discardpile','exhaustpile','deck']){let e=doc.querySelector('[data-action="'+key+'"]');if(e){let r=e.getBoundingClientRect();result[key]={x:r.left+r.width/2,y:r.top+r.height/2};}}return result;}
function point(e){if(!e)return null;let b=e.getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2};}
class FeedbackController{
 constructor(doc,options={}){this.doc=doc;this.view=doc.defaultView;this.sound=options.sound||(()=>{});this.onRollEnd=options.onRollEnd||(()=>{});this.enabled=true;this.rolling=false;this.nodes=[];this.dice=[];this.locked=[];this.timers=[];try{this.enabled=this.view.localStorage.getItem('arkenia-feedback-motion')!=='off';}catch{}this.doc.body.classList.toggle('feedback-off',!this.enabled); }
 reduced(){return Boolean(this.view.matchMedia?.('(prefers-reduced-motion: reduce)').matches);}
 active(){return this.enabled&&!this.reduced();}
 setEnabled(value){this.enabled=Boolean(value);this.finish(true);try{this.view.localStorage.setItem('arkenia-feedback-motion',this.enabled?'on':'off');}catch{}this.doc.body.classList.toggle('feedback-off',!this.enabled);}
 finishRoll(notify=false){const was=this.rolling;this.rolling=false;if(this.rollTimer)this.view.clearTimeout(this.rollTimer);if(this.rollTick)this.view.clearInterval(this.rollTick);this.rollTimer=null;this.rollTick=null;for(let {e,label,disabled}of this.dice){e.classList.remove('is-rolling');e.querySelector('.roll-face')?.remove();e.setAttribute('aria-label',label);e.disabled=disabled;}this.dice=[];for(let {e,disabled}of this.locked){if(e.isConnected)e.disabled=disabled;}this.locked=[];this.doc.querySelector('.roll-notice')?.remove();if(was&&notify)this.onRollEnd();}
 finish(notify=false){for(let t of this.timers)this.view.clearTimeout(t);this.timers=[];for(let e of this.nodes){e.classList.remove('card-dealing','pile-shuffling','scene-arriving');e.style.removeProperty('--deal-delay');e.style.removeProperty('--shuffle-delay');}this.nodes=[];this.doc.getElementById('card-feedback-layer')?.remove();this.finishRoll(notify);}
 roll(ids){this.finishRoll();if(!ids.length)return;if(!this.active()){this.onRollEnd();return;}let phase=0;for(let id of ids){let e=this.doc.querySelector('.dice-zone .die[data-uid="'+id+'"]');if(!e)continue;this.dice.push({e,label:e.getAttribute('aria-label')||'',disabled:e.disabled});e.disabled=true;e.classList.add('is-rolling');e.setAttribute('aria-label','주사위를 굴리는 중');let face=this.doc.createElement('span');face.className='roll-face';face.setAttribute('aria-hidden','true');face.textContent='⚂';e.append(face);}if(!this.dice.length)return;for(let e of this.doc.querySelectorAll('[data-action="die"],[data-action="card"],[data-action="cast"],[data-action="force"],[data-action="tune"],[data-action="observe"],[data-action="unobserve"],[data-action="convert"],[data-action="basic"],[data-action="end"]')){if(!this.dice.some(x=>x.e===e))this.locked.push({e,disabled:e.disabled});e.disabled=true;}this.rolling=true;const note=this.doc.createElement('div');note.className='roll-notice';note.innerHTML='<span>마력이 굴러갑니다…</span><button data-action="finishRoll">결과 바로 보기</button>';this.doc.querySelector('.dice-panel')?.append(note);this.sound('roll');this.rollTick=this.view.setInterval(()=>{phase++;this.dice.forEach(({e},i)=>{let face=e.querySelector('.roll-face');if(face)face.textContent=['⚀','⚄','⚁','⚅','⚂','⚃'][(phase+i)%6];});},65);this.rollTimer=this.view.setTimeout(()=>this.finishRoll(true),520);}
 play(plan,positions={}){this.finish();if(!plan)return;this.doc.body.classList.toggle('feedback-off',!this.enabled);if(!this.active())return;
  let layer=this.doc.createElement('div');layer.id='card-feedback-layer';layer.className='card-feedback-layer';layer.setAttribute('aria-hidden','true');this.doc.body.append(layer);
  const pile=k=>this.doc.querySelector('[data-action="'+k+'"]');
  const flight=(from,to,delay,style)=>{if(!from||!to)return;const w=this.view.innerWidth||1024,h=this.view.innerHeight||768;if(to.x<0||to.x>w||to.y<0||to.y>h)return;let e=this.doc.createElement('span');e.className='card-flight '+style;e.textContent='⌘';e.style.left=(from.x-17)+'px';e.style.top=(from.y-24)+'px';for(let [k,v]of Object.entries({'--flight-x':(to.x-from.x)+'px','--flight-y':(to.y-from.y)+'px','--flight-delay':delay+'ms'}))e.style.setProperty(k,v);layer.append(e);};
  for(let [i,c]of plan.departed.slice(0,10).entries())flight(positions['card:'+c.uid],point(pile(c.to)),i*25,'depart-flight');
  for(let [i,c]of plan.drawn.entries()){let e=this.doc.querySelector('.hand .card[data-uid="'+c.uid+'"]');if(!e)continue;let delay=c.offset??i*45;e.classList.add('card-dealing');e.style.setProperty('--deal-delay',delay+'ms');this.nodes.push(e);if(plan.drawTravel!==false)flight(point(pile('drawpile'))||positions.drawpile,point(e),delay,'draw-flight');}
  for(let c of plan.gained||[])flight(positions.reward,point(pile('deck')),0,'reward-flight');
  const cue=(kind,delay=0)=>{if(delay)this.timers.push(this.view.setTimeout(()=>this.sound(kind),delay));else this.sound(kind);};
  if(plan.shuffles.length){let e=pile('drawpile');if(e){e.classList.add('pile-shuffling');e.style.setProperty('--shuffle-delay',(plan.shuffles[0].offset||0)+'ms');this.nodes.push(e);}cue('shuffle',plan.shuffles[0].offset);}
  if(plan.drawn.length)cue('draw',plan.drawn[0].offset);if(plan.departed.length)cue('discard');
  if(plan.sceneChanged){let e=this.doc.querySelector('main');if(e){e.classList.add('scene-arriving');this.nodes.push(e);}}
  this.timers.push(this.view.setTimeout(()=>{for(let e of this.nodes){e.classList.remove('card-dealing','pile-shuffling','scene-arriving');e.style.removeProperty('--deal-delay');e.style.removeProperty('--shuffle-delay');}this.nodes=[];layer.remove();},Math.max(760,...plan.drawn.map(c=>(c.offset||0)+300),...plan.shuffles.map(c=>(c.offset||0)+260))));
 }
}

return {feedbackSnapshot,feedbackPlan,feedbackPositions,FeedbackController};
})();
