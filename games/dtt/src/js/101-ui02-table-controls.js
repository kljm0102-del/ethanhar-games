
(()=>{
 const by=id=>document.getElementById(id),screen=by('game-screen'),rail=screen.querySelector('.dtt-rail');
 const rule=screen.querySelector('button[onclick="openRulebook()"]'),tools=document.createElement('span');
 tools.className='u-tools';rule.before(tools);tools.append(rule);
 const open=document.createElement('button');open.type='button';open.textContent='옵션';open.id='u-options';open.setAttribute('aria-haspopup','dialog');tools.append(open);
 const dialog=document.createElement('dialog');dialog.id='u-audio';dialog.setAttribute('aria-labelledby','u-audio-title');
 dialog.innerHTML='<header><h2 id="u-audio-title">음향 옵션</h2><button type="button">닫기</button></header>';
 document.body.append(dialog);
 const host=by('sfx-toggle').parentElement,home=document.createComment('audio'),catalog=host.querySelector('[onclick="openRosterModal()"]');
 host.before(home);host.after(catalog);
 open.onclick=()=>{dialog.append(host);dialog.showModal();dialog.querySelector('header button').focus()};
 dialog.addEventListener('keydown',e=>{
   e.stopPropagation();
   if(e.key==='Escape'){e.preventDefault();dialog.close()}
   if(e.key==='Tab'){
     const items=[...dialog.querySelectorAll('button,select,input')].filter(el=>!el.disabled&&el.offsetWidth);
     const edge=e.shiftKey?items[0]:items.at(-1);
     if(document.activeElement===edge){e.preventDefault();(e.shiftKey?items.at(-1):items[0]).focus()}
   }
 });
 dialog.querySelector('button').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{if(screen.classList.contains('active'))open.focus()});
 const prefs='dtt-ui02-audio';
 function remember(){
   const get=id=>by(id)?.value;
   try{localStorage.setItem(prefs,JSON.stringify([get('v196-bgm-theme'),get('v196-bgm-volume'),get('v151-sfx-volume'),gameSfxEnabled]))}catch{}
 }
 host.addEventListener('input',remember);host.addEventListener('change',remember);
 host.addEventListener('click',e=>{if(e.target.id==='sfx-toggle')remember()});
 let restored=false;
 function restore(){
   if(restored||!by('v196-bgm-volume'))return;
   restored=true;let settings;try{settings=JSON.parse(localStorage.getItem(prefs))}catch{}
   if(!Array.isArray(settings))return;
   const [theme,music,fx,on]=settings,select=by('v196-bgm-theme');
   if(select.value!==theme&&[...select.options].some(o=>o.value===theme)){select.value=theme;select.dispatchEvent(new Event('change'))}
   for(const [id,value] of [['v196-bgm-volume',music],['v151-sfx-volume',fx]]){
     const slider=by(id);if(slider&&value!=null){slider.value=value;slider.dispatchEvent(new Event('input'))}
   }
   if(typeof on==='boolean'&&gameSfxEnabled!==on)by('sfx-toggle').click();
 }
 const dice=by('dice-modal'),diceHome=document.createComment('dice');dice.before(diceHome);
 const tray=document.createElement('div'),rowHome=document.createComment('roll');tray.className='u-roll-tray';rail.prepend(tray);
 const label=document.createElement('span');label.className='u-hp-key';label.textContent='♥ 현재/최대 체력 · 무리는 합계';
 screen.querySelector('.dtt-stage-caption').append(label);
 const attackKey=label.cloneNode();attackKey.className='u-atk-key';attackKey.textContent='⚔ 대표 기본 공격';label.after(attackKey);
 const stage=by('rotation-panel'),pending=document.createElement('small');pending.id='u-pending';pending.hidden=true;stage.prepend(pending);
 function sync(){
   const active=screen.classList.contains('active'),roll=by('v215-roll');
   if(active){
     if(host.parentNode!==dialog)dialog.append(host);
     restore();
     const watching=screen.classList.contains('dtt-watching'),row=roll?.parentElement;
     if(row&&!rowHome.parentNode)row.before(rowHome);
     const rolling=window.v215State?.stage==='roll';
     if(row&&rolling&&!watching){if(row.parentNode!==tray)tray.prepend(row)}
     else if(row&&row.parentNode===tray)rowHome.after(row);
     const dock=watching||rolling?tray:row?.parentNode;
     if(dock&&dice.parentNode!==dock){if(dock===tray)tray.append(dice);else row.after(dice)}
   }else{
     if(roll&&roll.parentElement.parentNode===tray)rowHome.after(roll.parentElement);
     if(dialog.open)dialog.close();
     if(host.parentNode===dialog)home.after(host);
     if(dice.parentNode!==diceHome.parentNode)diceHome.after(dice);
   }
   const units=typeof pendingSummonData==='object'&&pendingSummonData?.units;
   const u=active&&stage.style.display!=='none'&&units?.[0];
   const text=u&&u.level>=5?'배치 대기 · Lv.'+u.level+' '+u.name+(units.length>1?' ×'+units.length:''):'';
   if(pending.textContent!==text)pending.textContent=text;
   pending.hidden=!text;
 }
 new MutationObserver(sync).observe(screen,{attributes:true,attributeFilter:['class']});
 new MutationObserver(sync).observe(stage,{attributes:true,attributeFilter:['style','class']});
 new MutationObserver(sync).observe(by('action-controls'),{childList:true});
 new MutationObserver(sync).observe(by('turn-banner-text'),{childList:true,subtree:true});
 sync();
})();
