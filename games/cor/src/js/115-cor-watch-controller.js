
(()=>{
 'use strict';
 const open=document.getElementById('cor-watch-open'),dlg=document.getElementById('cor-watch-dialog'),slot=document.getElementById('cor-watch-stage'),
 status=document.getElementById('cor-watch-status'),last=document.getElementById('cor-watch-last'),toggle=document.getElementById('cor-watch-toggle'),exit=document.getElementById('cor-watch-exit');
 const data=JSON.parse(document.getElementById('cor-watch-demo').textContent);
 let token=null,frame=null,ready=false,paused=false,finished=false,unpack=null,loadTimer=null;
 const closeTag='</'+'script>';
 const safeJSON=x=>JSON.stringify(x).replace(/</g,'\\u003c');
 const send=action=>frame?.contentWindow?.postMessage({channel:'COR-watch',token,action},'*');
 const text=(ui,act='')=>{status.textContent=ui;last.textContent=act;};
 const reset=()=>{token=null;clearTimeout(loadTimer);slot.replaceChildren();frame=null;ready=false;paused=false;finished=false;toggle.disabled=true;toggle.textContent='일시 정지';};
 function close(){reset();if(dlg.open)dlg.close();if(open.isConnected)open.focus();}
 function unable(words){clearTimeout(loadTimer);finished=true;toggle.disabled=true;text(words,'일반 진행에는 영향이 없습니다. 종료로 처음 화면에 돌아갈 수 있습니다.');}
 const ownToken=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('');
 async function readAsset(){
  if(typeof DecompressionStream!=='function')throw Error('unsupported browser');
  const blob=document.getElementById('cor-watch-engine').textContent.trim(), bytes=Uint8Array.from(atob(blob),c=>c.charCodeAt(0));
  const s=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(s).text();
 }
 function initializeInFrame(id, checkpoint){
  const noAudio='COR_DEV01_settings_v1';
  const memory=new Map([['COR_DEV01_active_v1',JSON.stringify(checkpoint)],[noAudio,JSON.stringify({music:false,sfx:false,autoRoll:true})]]);
  const memoryOnly=Object.freeze({
   get length(){return memory.size;},key:n=>[...memory.keys()][n]??null,
   getItem:k=>memory.get(String(k))??null,setItem:(k,v)=>memory.set(String(k),String(v)),
   removeItem:k=>memory.delete(String(k)),clear:()=>memory.clear()});
  try{
   Object.defineProperty(window,'localStorage',{value:memoryOnly,configurable:false,writable:false});
   if(window.localStorage!==memoryOnly||window.origin!=='null')throw Error('isolation');
   window.corWatchMemoryReady=true;
  }catch{
   parent.postMessage({channel:'COR-watch',token:id,type:'fatal',note:'격리 저장 공간을 열지 못해 시연을 멈췄습니다.'},'*');
  }
 }
 function playInFrame(id,steps){
  if(!window.corWatchMemoryReady)return;
  const say=(type,note,detail='')=>parent.postMessage({channel:'COR-watch',token:id,type,note,detail},'*');
  let index=0,timer=null,started=false,stopped=false,hold=false;
  const visible=b=>!!(b&&b.getClientRects().length&&getComputedStyle(b).visibility!=='hidden'&&!b.disabled);
  const normalize=s=>s.trim().replace(/\s+/g,' ');
  const heading=()=>document.getElementById('scene-title')?.innerText.trim()||'이야기';
  const gestures=event=>{if(event.isTrusted){event.preventDefault();event.stopImmediatePropagation();}};
  for(const type of ['click','dblclick','pointerdown','keydown','submit','contextmenu'])document.addEventListener(type,gestures,true);
  const s=document.createElement('style');
  s.textContent='header nav{display:none!important}body{margin-inline:auto}#screen-game canvas{max-width:100%}';
  document.head.append(s);
  const fail=note=>{stopped=true;clearTimeout(timer);say('fatal',note);};
  window.addEventListener('error',()=>fail('시연 중 화면 오류가 생겨 멈췄습니다.'));
  function setTimer(ms){clearTimeout(timer);if(started&&!hold&&!stopped)timer=setTimeout(step,ms);}
  function step(){
   if(!started||hold||stopped)return;
   if(rolling){setTimer(170);return;}
   if(index>=steps.length){
    if(state?.event!=='F14900'||state?.cor192Closing?.source!=='A755'||state?.cor192Closing?.ack!==true||!state?.flags?.cor151FarmRecorded)
     return fail('예상한 결말을 확인할 수 없어 시연을 멈췄습니다.');
    stopped=true;say('done','시연을 마쳤습니다.','농가의 첫 점검 기록을 남기고, 같은 인물로 물길의 후일담에 도착했습니다.');return;
   }
   const [expected,label]=steps[index],ending=document.getElementById('cor192-ending');
   if(expected!=='ending'&&state?.event!==expected)return fail('다음 장면이 달라져 시연을 멈췄습니다.');
   const area=expected==='ending'?ending:document.getElementById('choice-list');
   const choices=[...area?.querySelectorAll('button')??[]].filter(b=>visible(b)&&normalize(b.innerText).startsWith(label));
   if(choices.length!==1)return fail('예정한 행동을 화면에서 찾지 못해 시연을 멈췄습니다.');
   const selected=normalize(choices[0].innerText);choices[0].click();index++;
   const information=expected==='ending'?'결말 읽기':heading();
   say('progress',information+' · '+index+'/'+steps.length,'시연 선택: '+selected);
   setTimer(state?.event==='A755'&&!state.pending?3200:state?.pending?1550:1120);
  }
  window.addEventListener('message',ev=>{
   const m=ev.data;if(ev.source!==parent||m?.channel!=='COR-watch'||m.token!==id)return;
   if(m.action==='start'&&!started){started=true;setTimer(1800);}
   if(m.action==='pause'&&!stopped){hold=true;clearTimeout(timer);say('paused','일시 정지 중입니다.');}
   if(m.action==='resume'&&!stopped){hold=false;setTimer(600);}
  });
  try{
   const control=document.getElementById('btn-continue');if(!visible(control))throw Error('missing chapter');
   control.click();
   if(state?.event!=='W15108'||!state.flags.cor151FarmAgreed||state.flags.cor151FarmRecorded||screen!=='game')throw Error('unexpected checkpoint');
   say('ready','시연 시작 · '+heading(),'농가와 점검에 합의했지만 기록은 아직 남기지 않은 시점부터 시작합니다.');
  }catch{fail('재현용 장면을 열지 못해 시연을 멈췄습니다.');}
 }
 open.addEventListener('click',async()=>{
  if(dlg.open)return;
  reset();dlg.showModal();exit.focus();text('시연을 불러오는 중입니다.');
  const id=ownToken();token=id;
  loadTimer=setTimeout(()=>{if(token===id&&!ready)unable('시연 준비 시간이 초과됐습니다.');},12000);
  try{
   unpack??=readAsset();
   const full=await unpack;if(token!==id||finished)return;
   const guard='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; font-src data:; media-src data: blob:; connect-src \'none\'; frame-src \'none\'; base-uri \'none\'; form-action \'none\'">';
   const start='<script>('+initializeInFrame.toString()+')('+safeJSON(id)+','+safeJSON(data.checkpoint)+');'+closeTag;
   const end='<script>('+playInFrame.toString()+')('+safeJSON(id)+','+safeJSON(data.steps)+');'+closeTag;
   if(!/<head\b[^>]*>/i.test(full)||!/<\/body\s*>/i.test(full))throw Error('invalid source');
   frame=document.createElement('iframe');frame.id='cor-watch-frame';frame.title='COR 게임 자동 시연 화면';frame.tabIndex=-1;
   frame.setAttribute('sandbox','allow-scripts');frame.setAttribute('referrerpolicy','no-referrer');
   frame.srcdoc=full.replace(/<head\b[^>]*>/i,m=>m+guard+start).replace(/<\/body\s*>/i,m=>end+m);
   slot.replaceChildren(frame);
  }catch{unpack=null;if(token===id)unable('이 브라우저에서 내장 시연을 열지 못했습니다.');}
 });
 toggle.addEventListener('click',()=>{
  if(!ready||finished)return;
  paused=!paused;toggle.textContent=paused?'계속':'일시 정지';
  if(paused)send('pause'); else{text('시연을 계속합니다.',last.textContent);send('resume');}
 });
 exit.addEventListener('click',close);
 dlg.addEventListener('cancel',e=>{e.preventDefault();close();});
 window.addEventListener('message',ev=>{
  const m=ev.data;if(ev.origin!=='null'||ev.source!==frame?.contentWindow||m?.channel!=='COR-watch'||m.token!==token||finished||!dlg.open)return;
  if(m.type==='ready'&&!ready){clearTimeout(loadTimer);ready=true;toggle.disabled=false;text(m.note,m.detail);send('start');return;}
  if(m.type==='fatal'){unable(m.note);return;}
  if(!ready)return;
  if(m.type==='paused'&&paused){text(m.note,last.textContent);return;}
  if(m.type==='progress'&&!paused){text(m.note,m.detail);return;}
  if(m.type==='done'){finished=true;toggle.disabled=true;text(m.note,m.detail);}
 });
})();
