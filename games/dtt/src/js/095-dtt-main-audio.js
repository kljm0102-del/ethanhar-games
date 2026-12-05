
(() => {
  'use strict';
  const preference = 'dtt-tavern-menu-music';
  const get = id => document.getElementById(id);
  let enabled = true;
  let request = null;
  try { enabled = localStorage.getItem(preference) !== 'off'; } catch (_) {}

  const audio = v196EnsureRealAudio();

  function syncControls() {
    const playing = audio.paused === false;
    v196BgmEnabled = v195BgmEnabled = playing;
    const openingLabel = playing ? '배경음 끄기' : '배경음 켜기';
    for (const id of ['dtt-opening-music', 'dtt-lobby-music', 'v196-bgm-toggle']) {
      const button = get(id);
      if (button) button.textContent = openingLabel;
    }
  }

  function play() {
    if (!enabled || audio.paused === false || request) return;
    const pending = audio.play();
    request = pending;
    const settle = () => {
      if (request !== pending) return;
      request = null;
      syncControls();
    };
    pending.then(settle, settle);
  }

  function toggle() {
    enabled = audio.paused !== false;
    try { localStorage.setItem(preference, enabled ? 'on' : 'off'); } catch (_) {}
    request = null;
    if (enabled) play();
    else audio.pause();
    syncControls();
  }

  function chooseTheme(theme) {
    if (!Object.hasOwn(v196EmbeddedMusicTracks, theme)) return;
    if (theme !== v196BgmTheme || !audio.src) {
      request = null;
      audio.pause();
      v196BgmTheme = theme;
      audio.src = v196EmbeddedMusicTracks[theme];
    }
    const select = get('v196-bgm-theme');
    if (select) select.value = theme;
    const title = v196MusicThemes[theme].label;
    for (const id of ['dtt-opening-music', 'dtt-lobby-music']) {
      const button = get(id);
      if (button) button.title = title;
    }
    play();
    syncControls();
  }

  v196ToggleBgm = toggle;
  v196ChooseTheme = chooseTheme;
  const installControls = v196InstallBgmControls;
  v196InstallBgmControls = v195InstallBgmControls = function() {
    installControls.apply(this, arguments);
    syncControls();
  };

  for (const event of ['playing', 'pause', 'error']) audio.addEventListener(event, syncControls);
  for (const id of ['dtt-opening-music', 'dtt-lobby-music']) get(id)?.addEventListener('click', toggle);
  get('dtt-enter')?.addEventListener('click', () => {
    if (audio.paused !== false) request = null;
    play();
  });
  chooseTheme(v196BgmTheme);
})();
