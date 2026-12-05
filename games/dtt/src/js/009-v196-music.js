
// v1.9.6 music-quality patch: rendered sampled-instrument tracks embedded in the HTML.
const v196EmbeddedMusicTracks=Object.freeze({
  byTheHearth: 'data:audio/mpeg;base64,@@DTT_MEDIA:000082@@',
  livelyTavern: 'data:audio/mpeg;base64,@@DTT_MEDIA:000083@@',
  darkTavern: 'data:audio/mpeg;base64,@@DTT_MEDIA:000084@@',
  quietInn: 'data:audio/mpeg;base64,@@DTT_MEDIA:000085@@',
  mountain: 'data:audio/mpeg;base64,@@DTT_MEDIA:000086@@',
  grandTemple: 'data:audio/mpeg;base64,@@DTT_MEDIA:000087@@',
});

let v196RealMusicAudio=null;
let v196RealAudioVolumeInitialized=false;
function v196EnsureRealAudio(){
  if(!v196RealMusicAudio){
    v196RealMusicAudio=new Audio();v196RealMusicAudio.loop=true;v196RealMusicAudio.preload='auto';
    v196RealMusicAudio.volume=Math.max(0,Math.min(.45,Number(v195BgmVolume||.2)));
    v196RealMusicAudio.addEventListener('error',()=>{
      const b=document.getElementById('v196-bgm-toggle');if(b&&v196BgmEnabled)b.textContent='▶ 배경음 다시 재생';
    });
  }
  return v196RealMusicAudio;
}
function v196PlayEmbeddedTheme(){
  const audio=v196EnsureRealAudio();
  const uri=v196EmbeddedMusicTracks[v196BgmTheme]||v196EmbeddedMusicTracks.quietInn;
  if(audio.src!==uri){audio.pause();audio.src=uri;audio.load();}
  audio.volume=Math.max(0,Math.min(.45,Number(v195BgmVolume||.2)));
  try{audio.currentTime=0;}catch(e){}
  const p=audio.play();
  if(p&&typeof p.catch==='function')p.catch(()=>{
    v196BgmEnabled=false;v195BgmEnabled=false;
    const b=document.getElementById('v196-bgm-toggle');if(b)b.textContent='▶ 배경음 켜기';
  });
}
function v196StopLegacySynth(){
  const ctx=v195BgmContext;if(!ctx)return;
  const now=ctx.currentTime,voices=(v196VoicesTracked||[]).slice();v196VoicesTracked=[];
  for(const v of voices){try{v.out.gain.cancelScheduledValues(now);v.out.gain.setValueAtTime(Math.max(.0001,Number(v.out.gain.value)||.0001),now);v.out.gain.linearRampToValueAtTime(.0001,now+.04);v.oscA.stop(now+.05);v.oscB.stop(now+.05);}catch(e){}}
}
v196StopMusicNotes=function(){
  if(v196BgmTimer){clearTimeout(v196BgmTimer);v196BgmTimer=null;}
  if(v196RealMusicAudio){try{v196RealMusicAudio.pause();v196RealMusicAudio.currentTime=0;}catch(e){}}
  v196StopLegacySynth();
};
v196ScheduleMusicBar=function(){}; // audio-element looping replaces the old oscillator scheduler
v196ToggleBgm=function(){
  v196BgmEnabled=!v196BgmEnabled;v195BgmEnabled=v196BgmEnabled;
  const btn=document.getElementById('v196-bgm-toggle');
  if(v196BgmTimer){clearTimeout(v196BgmTimer);v196BgmTimer=null;}
  if(v196BgmEnabled){v196PlayEmbeddedTheme();if(btn)btn.textContent='⏸ 배경음 끄기';}
  else{v196StopMusicNotes();if(btn)btn.textContent='▶ 배경음 켜기';}
};
v196ChooseTheme=function(theme){
  if(!v196MusicThemes[theme]||!v196EmbeddedMusicTracks[theme])return;
  v196BgmTheme=theme;v196BgmBar=0;
  const select=document.getElementById('v196-bgm-theme');if(select)select.value=theme;
  if(v196BgmTimer){clearTimeout(v196BgmTimer);v196BgmTimer=null;}
  if(v196BgmEnabled){v196StopLegacySynth();v196PlayEmbeddedTheme();}
};
v196InstallBgmControls=function(){
  const host=document.getElementById('sfx-toggle')?.parentElement;if(!host)return;
  document.getElementById('v194-bgm-toggle')?.remove();document.getElementById('v194-bgm-volume')?.parentElement?.remove();
  document.getElementById('v195-bgm-toggle')?.remove();document.getElementById('v195-bgm-volume')?.parentElement?.remove();
  // Rebuild once so the volume handler is guaranteed to adjust the active embedded audio too.
  let wrap=document.getElementById('v196-bgm-controls');if(wrap)wrap.remove();
  wrap=document.createElement('div');wrap.id='v196-bgm-controls';wrap.style.cssText='display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-right:3px';
  const select=document.createElement('select');select.id='v196-bgm-theme';select.title='배경음악 테마';select.style.cssText='max-width:155px;padding:4px 5px;margin:0;background:#0f172a;color:#e2e8f0;border:1px solid #475569;border-radius:5px;font-size:10px';
  Object.entries(v196MusicThemes).forEach(([key,t])=>select.add(new Option(t.label,key)));
  select.value=v196BgmTheme;select.addEventListener('change',()=>v196ChooseTheme(select.value));
  const btn=document.createElement('button');btn.id='v196-bgm-toggle';btn.textContent=v196BgmEnabled?'⏸ 배경음 끄기':'▶ 배경음 켜기';btn.title='선택한 배경음 재생/정지';btn.style.cssText='background:#6d28d9;padding:4px 7px;margin:0;font-size:10px;white-space:nowrap';btn.onclick=v196ToggleBgm;
  if(!v196RealAudioVolumeInitialized){v195BgmVolume=.20;v196RealAudioVolumeInitialized=true;}
  const lab=document.createElement('label');lab.title='배경음 음량';lab.style.cssText='display:flex;align-items:center;gap:3px;color:#cbd5e1;font-size:10px;white-space:nowrap';
  lab.innerHTML='♫ <input id="v196-bgm-volume" type="range" min="0" max="45" value="20" style="width:58px;margin:0" />';
  const slider=lab.querySelector('input');slider.value=String(Math.round(Math.max(0,Math.min(.45,Number(v195BgmVolume||.2)))*100));
  slider.addEventListener('input',e=>{v195BgmVolume=Math.max(0,Math.min(.45,Number(e.target.value)/100));if(v196RealMusicAudio)v196RealMusicAudio.volume=v195BgmVolume;});
  wrap.append(select,btn,lab);host.insertBefore(wrap,host.firstChild);
};
v195InstallBgmControls=v196InstallBgmControls;
// Credit for the sampled GM instrument bank used to render these original arrangements.
const v196MusicCredit='음악 편곡: 이 프로젝트용 MIDI 편곡. 악기 음색: TimGM6mb SoundFont (Tim Brechbill / David Bolton, GPL-2). 내장 루프는 FluidSynth로 렌더링한 합성 음악이며 외부 녹음 음원은 아닙니다.';
const v196MusicChangelog=document.getElementById('changelog-box');
if(v196MusicChangelog&&!v196MusicChangelog.innerHTML.includes('TimGM6mb'))v196MusicChangelog.insertAdjacentHTML('beforeend',`<br><br><b>배경음 악기 음원 안내</b><br>${v196MusicCredit}<br>`);
