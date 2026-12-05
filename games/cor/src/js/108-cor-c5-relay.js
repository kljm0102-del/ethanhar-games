
/* Only earned north village aftermath. No daily/story transition, RNG draw, forced event or generated item. */
(()=>{
 'use strict';
 const key='corC5VillageRelay';
 const routes={
   care:{title:'문턱에서 끊긴 들것 자국',enter:'문간에서 들것을 받쳐 든 사람이 당신을 알아본다. “그날 의무소에 사람을 남겨 줬죠. 여기서부터는 둘이 들어야 해요.” 들것 앞쪽에는 마른 천이, 뒤쪽에는 식어 버린 찻잔이 놓여 있다.',
    supplies:['IT-C02','IT-C03','IT-C01'],missing:'건넬 수 있는 물건: 약초 차, 붕대 묶음, 간이 상처약.',manual:'이틀 뒤 들것의 뒷자리를 맡기로 한다',supply:'의무소로 보낸다',readyPaid:'들것 곁에 놓인 빈 꾸러미를 확인한다',readyWork:'기다리던 들것을 마을 안까지 옮긴다',
    sent:'꾸러미가 먼저 도착했다. 의무 담당자는 찬 문턱에 서 있지 않고 다음 들것을 받으러 간다.',worked:'앞사람이 보폭을 줄인다. 당신이 들것 뒷자리를 받쳐 들자 두 사람이 문턱을 넘는다. 안쪽 자리는 하나 찼고, 문밖에는 다음 들것이 남았다.'},
   wall:{title:'한쪽 어깨로 메는 등불',enter:'목책에서 돌아온 경비가 등불을 탁자에 눕힌다. 밤새 끈을 감아 쥔 손에 자국이 팼다. “그날 같이 버틴 사람끼리 번갈아 들었어요. 오늘 밤에는 누가 받으러 올까요?”',
    supplies:['IT-M01'],missing:'등불 멜빵으로 쓸 물건: 질긴 가죽 조각.',manual:'이틀 뒤 교대 시각에 등불을 들기로 한다',supply:'등불 멜빵으로 맡긴다',readyPaid:'교대 경비에게 수선한 등불을 인계한다',readyWork:'뒤늦은 교대병을 대신해 등불을 든다',
    sent:'새 멜빵을 어깨에 걸자 경비의 두 손이 비었다. 그는 등불이 아니라 빗장을 두 손으로 들어 봤다. 다음 교대가 올 때까지 할 일이 아직 남아 있다.',worked:'손이 곱은 경비가 등불을 당신에게 넘기고 잠시 불가에 앉는다. 교대병의 발소리가 들리고서야 그가 꽉 쥐고 있던 손을 폈다.'}
 };
 const oldRender=renderGame;let waived='',seen='';
 const turn=()=>JSON.stringify([state.runId,state.days,state.event]);
 function earned(){
   const s=state,x=s?.cor172,e=s?.cor192Closing;
   if(!s||s.route!=='C'||s.cor146?.story!=='C-last-wall'||x?.code!=='C'||!x.completed||x.episodeEnding!=='N1'||x.battles?.[9]!=='victory'||s.flags?.cor42MainEnding!=='COR192_C5_N1'||!s.flags.cor42MainCompleted||e?.key!=='C-last-wall'||e.source!=='P172C10'||e.ending!=='COR192_C5_N1')return;
   const d=x.decisions?.[4];if(!Object.hasOwn(routes,d)||s.flags['cor172C4_'+d]!==true||s.flags['cor172C4_'+(d==='care'?'wall':'care')])return;
   return d;
 }
 function safe(){
   return screen==='game'&&state?.status==='active'&&state.cor192Closing?.ack===true&&state.travel?.cor60Node==='northvillage'&&
     (state.event==='V100'||/^D\d+$/.test(state.event))&&!state.pending&&!state.combat&&!state.autoBattle&&!state.queuedRoll&&!state.travel.storyNext&&!state.travel.cor64Deferred&&
     !cor227Finalizing&&!cor227EndingActive()&&!cor227HasOngoingSide()&&!state.cor143Stage&&!state.cor142WorkStage;
 }
 const items=d=>state.inventory.filter(x=>routes[d].supplies.includes(x.id)&&typeof x.uid==='string'&&!Object.values(state.equipped||{}).includes(x.uid));
 function view(){const d=earned();if(!d||!safe()||waived===turn())return;const v=state.flags[key];
   if(v&&(v.branch!==d||!['sent','work'].includes(v.way)||!Number.isInteger(v.due)||v.done&&seen!==turn()))return;
   return {d,v,r:routes[d]};
 }
 function mutate(action,uid){
  if(!requireFresh())return;const q=view();if(!q)return;const {d,v,r}=q;
  const s=state,pre={v,inventory:s.inventory.slice(),log:s.log.slice(),rev:s.revision};let n,msg='';
  if(!v&&action==='sent'){
   const x=items(d).find(i=>i.uid===uid);if(!x)return;
   s.inventory.splice(s.inventory.indexOf(x),1);n={branch:d,way:'sent',paid:x.id,due:s.days+1};msg=ITEM_MAP[x.id].name+' 한 개를 맡겼다. 다음 날부터 인계처를 확인할 수 있다.';
  }else if(!v&&action==='work'){n={branch:d,way:'work',due:s.days+2};msg='직접 돕기로 했다. '+n.due+'일째부터 마을에서 기다리는 사람을 만날 수 있다.';}
  else if(v&&!v.done&&action==='finish'&&s.days>=v.due){n={...v,done:s.days};msg=v.way==='sent'?r.sent:r.worked;}
  else return;
  s.flags[key]=n;logText('['+r.title+'] '+msg);
  if(!commit()){if(state===s){if(pre.v)s.flags[key]=pre.v;else delete s.flags[key];s.inventory=pre.inventory;s.log=pre.log;s.revision=pre.rev;}return;}
  if(n.done)seen=turn();renderGame();document.querySelector('#corC5relay h3')?.focus({preventScroll:true});
 }
 function draw(){
  document.getElementById('corC5relay')?.remove();const q=view(),list=document.querySelector('#choice-list');if(!q||!list)return;const {d,r,v}=q;
  const el=document.createElement('section');el.id='corC5relay';el.setAttribute('aria-labelledby','corC5relay-heading');
  const make=(tag,t)=>{const e=document.createElement(tag);e.textContent=t;el.append(e);return e;},action=(t,fn)=>{let b=make('button',t);b.type='button';b.onclick=fn;};
  make('small','북부 마을 · 초소에서 돌아온 뒤');let h=make('h3',r.title);h.id='corC5relay-heading';h.tabIndex=-1;
  if(!v){make('p',r.enter);make('p','물건 하나를 건네면 내일부터, 직접 도우려면 이틀 뒤부터 이 마을에서 마무리할 수 있다. 다른 일을 먼저 해도 된다.');
   const choices=items(d),ids=new Set();for(const i of choices){if(ids.has(i.id))continue;ids.add(i.id);action(ITEM_MAP[i.id].name+' 1개를 '+r.supply,()=>mutate('sent',i.uid));}
   if(!choices.length)make('small','가방에 맞는 물건이 없다. '+r.missing);action(r.manual,()=>mutate('work'));
  }else if(v.done){make('p',v.way==='sent'?r.sent:r.worked);make('small','이 인계는 끝났다. 오늘의 다른 일은 그대로 남아 있다.');}
  else if(state.days<v.due){make('p',(v.way==='sent'?ITEM_MAP[v.paid]?.name+' 하나를 맡겼다.':'직접 돕기로 했다.')+' '+v.due+'일째부터 북부 마을에서 돌아온 사람을 만날 수 있다. 그동안 다른 일을 보자.');}
  else{make('p',d==='care'?'문 안쪽에서 들것 다리 긁히는 소리가 난다. 당신이 약속한 자리가 비어 있다.':'경비가 기다리던 등불을 꺼내 들었다. 오늘도 바람이 분다.');action(v.way==='sent'?r.readyPaid:r.readyWork,()=>mutate('finish'));}
  action(v?'오늘의 일로 돌아간다':'지금은 지나간다',()=>{if(requireFresh()){waived=turn();draw();list.querySelector('button:not([disabled])')?.focus({preventScroll:true});}});list.before(el);
 }
 renderGame=function(...args){const r=oldRender(...args);draw();return r;};
})();
