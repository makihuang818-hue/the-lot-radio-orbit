/* The Lot Radio — prototype interactions (landing + shared chrome).
   Markup and classes are the site's own; this script re-creates the behaviour
   the production app drives from React. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const XL = () => window.matchMedia('(min-width: 80rem)').matches;
  const IMG = 'assets/img/';
  const LIVE_SRC = 'https://live-test.thelotradio.com/live/index.m3u8';

  const ICON = {
    play: '<path d="M16 12L9 7V17L16 12Z" stroke="currentColor"></path>',
    pause: '<path d="M8 17V7M16 17V7" stroke="currentColor"></path>',
    eq: '<svg class="proto-eq flex size-6 items-end justify-center" viewBox="0 0 24 24"><rect width="1" height="16" y="4" x="6" fill="currentColor"></rect><rect width="1" height="16" y="4" x="10" fill="currentColor"></rect><rect width="1" height="16" y="4" x="14" fill="currentColor"></rect><rect width="1" height="16" y="4" x="18" fill="currentColor"></rect></svg>',
  };

  /* ---------------------------------------------------------------- links */
  const ROUTES = { '/': 'index.html', '/the-index': 'the-index.html', '/orbit': 'orbit.html' };   // Artists + Calendar: not in the prototype
  let toastTimer;
  function toast(msg) {
    let t = $('#proto-toast');
    if (!t) { t = document.createElement('div'); t.id = 'proto-toast'; t.className = 't-body-small'; document.body.append(t); }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 1600);
  }
  $$('a[href]').forEach(a => { const h = a.getAttribute('href'); if (ROUTES[h]) a.setAttribute('href', ROUTES[h]); });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    const h = a.getAttribute('href');
    // "The Lot Radio" wordmark in the nav: back to the NYC | Orbit entry screen (landing without ?channel=)
    if (a.closest('header') && a.closest('.proto-brand, [data-proto="logo"]')) { e.preventDefault(); location.href = 'index.html'; return; }
    if (/^(index|the-index|orbit)\.html/.test(h)) {
      // links to Live skip the NYC | Orbit entry screen (only the wordmark goes back to it)
      if (/^index\.html$/.test(h)) { e.preventDefault(); location.href = 'index.html?channel=nyc'; }
      return;
    }
    if (h.startsWith('#') && h.length > 1) return;
    if (/^https?:/.test(h) && !h.includes('thelotradio.com')) return; // external socials etc.
    e.preventDefault();
    toast('Not part of this prototype');
  });

  /* ------------------------------------------------------- live video + dock */
  const section = $('section[aria-label="Live stream player"]');
  const video = section && $('video', section);
  const loading = $('[data-proto="video-loading"]');
  const unmute = $('[data-proto="video-unmute"]');
  const logo = $$('header > div').find(d => d.className.startsWith('pointer-events-none flex flex-1 items-center justify-center'));
  logo && logo.setAttribute('data-proto', 'logo');
  const pbar = $('div.pointer-events-none.fixed.inset-x-0.bottom-0');
  const pbSlot = pbar && $('.aspect-video.cursor-pointer', pbar);
  pbSlot && pbSlot.setAttribute('data-proto', 'pb-slot');
  const homeSlot = $('main .aspect-video.bg-black');

  if (video) {
    video.muted = true; video.autoplay = true; video.playsInline = true; video.loop = false;
    // packed build: window.LOT_VIDEO = { src, poster, hls } plays a recorded loop instead of the live stream
    const LV = window.LOT_VIDEO;
    video.poster = LV ? LV.poster : 'assets/img/og-default.jpg';
    if (LV) video.addEventListener('ended', () => { video.currentTime = 0; video.play().catch(() => {}); });
    const hideLoading = () => { if (loading) { loading.style.opacity = 0; loading.style.pointerEvents = 'none'; } };
    video.addEventListener('playing', hideLoading);
    video.addEventListener('canplay', () => { if (state.mode === 'live' && state.playing) video.play().catch(() => {}); });
    setTimeout(hideLoading, 6000);
    const src = LV ? LV.src : LIVE_SRC;
    if (window.Hls && window.Hls.isSupported()) { const h = new window.Hls(Object.assign({ lowLatencyMode: !LV }, LV && LV.hls)); h.loadSource(src); h.attachMedia(video); }
    else if (!LV && video.canPlayType('application/vnd.apple.mpegurl')) video.src = LIVE_SRC;
    video.play().catch(() => {});
  }

  let docked = null;
  function layoutVideo() {
    if (!section) return;
    let dock = true, r;
    if (homeSlot) { r = homeSlot.getBoundingClientRect(); dock = XL() ? r.bottom <= 72 : r.bottom <= 0; }
    if (dock === docked && dock) return;
    docked = dock;
    section.classList.toggle('is-docked', dock && XL());
    if (dock) {
      section.setAttribute('style', XL()
        ? 'position: sticky; left: 0px; top: 0px; bottom: auto; width: 128px; height: 72px; z-index: 50; visibility: visible;'
        : 'position: absolute; left: 0px; top: 0px; width: 0px; height: 0px; visibility: hidden;');
      if (logo) logo.style.transform = XL() ? 'translateX(128px)' : 'none';
      if (pbSlot) pbSlot.style.marginLeft = '0px';
    } else {
      section.setAttribute('style', `position: absolute; left: 0px; top: ${Math.round(r.top + scrollY)}px; width: ${Math.round(r.width)}px; height: ${Math.round(r.height)}px; z-index: 20; visibility: visible;`);
      if (logo) logo.style.transform = 'none';
      if (pbSlot) pbSlot.style.marginLeft = '-128px';
    }
  }
  addEventListener('scroll', layoutVideo, { passive: true });
  addEventListener('resize', () => { docked = null; layoutVideo(); });
  layoutVideo();

  // click on docked mini video / player slot → back to live (landing)
  const goLive = () => { if (homeSlot) scrollTo({ top: 0, behavior: 'smooth' }); else location.href = 'index.html'; };
  pbSlot && pbSlot.addEventListener('click', goLive);
  section && section.addEventListener('click', e => {
    if (section.style.position === 'sticky') { e.preventDefault(); e.stopPropagation(); goLive(); return; }
    if (e.target.closest('[data-proto="video-unmute"] button')) { setMuted(false); return; }
    const fs = e.target.closest('button');
    if (fs && /Fullscreen/.test(fs.textContent)) { (section.requestFullscreen || section.webkitRequestFullscreen || (() => {})).call(section); return; }
    if (!fs && video && !video.muted) setMuted(true);
  }, true);

  /* --------------------------------------------------------- player bar */
  const pbMain = pbar && $('ul', pbar);                     // transport: play/pause, volume
  const playBtn = pbMain && $('li button', pbMain);
  const volBtn = pbar && $$('button', pbar).find(b => /Mute|Unmute/.test(b.textContent) && b.closest('li'));
  const liveList = pbar && $('ul[aria-label="Live streams"]', pbar);
  const liveLi = liveList && $('li', liveList);
  const titleDesk = pbar && $('div.relative.hidden.flex-1', pbar);
  const titleMob = pbar && $$('div', pbar).find(d => d.className.startsWith('pointer-events-auto relative flex items-center bg-white px-3 xl:hidden'));
  const rightList = pbar && $$('ul', pbar).find(u => u.className.startsWith('flex flex-col divide-y'));
  const liveDesk = titleDesk && titleDesk.innerHTML, liveMob = titleMob && titleMob.innerHTML;
  const liveName = pbar ? ($('p[role="status"]', pbar).textContent.replace('Now playing live: ', '')) : '';

  const state = { mode: 'live', playing: true, muted: true, track: null };

  function setMuted(m) {
    state.muted = m;
    if (video) video.muted = m || state.mode !== 'live' || state.channel === 'orbit';
    if (unmute) { unmute.style.opacity = m ? 1 : 0; unmute.style.pointerEvents = m ? '' : 'none'; }
    if (volBtn) {
      volBtn.setAttribute('aria-pressed', String(m));
      $$('path', volBtn).slice(1).forEach(p => p.setAttribute('opacity', m ? '0' : '1'));
      const sr = $('.sr-only', volBtn); if (sr) sr.textContent = m ? 'Unmute' : 'Mute';
    }
    const range = pbar && $('input[aria-label="Volume"]', pbar);
    if (range) { range.value = m ? 0 : 100; range.setAttribute('aria-valuetext', (m ? 0 : 100) + '%'); }
  }
  setMuted(true);
  volBtn && volBtn.addEventListener('click', () => setMuted(!state.muted));

  function setTransportIcon() {
    if (!playBtn) return;
    $('svg', playBtn).innerHTML = state.playing ? ICON.pause : ICON.play;
    $('.sr-only', playBtn).textContent = state.playing ? 'Pause' : 'Play';
  }
  playBtn && playBtn.addEventListener('click', () => {
    state.playing = !state.playing;
    if (state.mode === 'live' && video) state.playing ? video.play().catch(() => {}) : video.pause();
    setTransportIcon(); syncPlayButtons(); renderSeek();
  });

  const fmt = s => { s = Math.max(0, Math.floor(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), ss = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function seekLayer(cls, width, title, t, dur) {
    return `<div aria-hidden="true" class="absolute inset-y-0 left-0 flex origin-left items-center contain-paint${cls}" style="width: ${width}%;"><div class="space-between relative flex items-center gap-2" data-proto="seek-inner"><span class="mt-0.5 ml-3 flex-1 truncate">${esc(title)}</span><div class="pointer-events-none z-10 flex items-center pr-2"><span class="mt-0.5">${fmt(t)}<span class="hidden xl:inline"> / ${fmt(dur)}</span></span></div></div></div>`;
  }
  function seekHTML() {
    const { title, pos, dur, buf } = state.track;
    return `<div role="slider" tabindex="0" data-proto="seek" aria-label="Seek ${esc(title)}" aria-valuemin="0" aria-valuemax="${dur}" aria-valuenow="${Math.floor(pos)}" class="absolute inset-0 focus-visible:outline-offset-[-2px] cursor-pointer"><div class="group absolute inset-0 z-[1] flex whitespace-nowrap">${seekLayer('', 100, title, pos, dur)}${seekLayer(' bg-[#CECBF2] text-black', buf / dur * 100, title, pos, dur)}${seekLayer(' bg-purple text-white', pos / dur * 100, title, pos, dur)}</div></div>`;
  }
  function renderSeek() {
    if (state.mode !== 'archive' || !state.track) return;
    $$('[data-proto="seek"]', pbar).forEach(sl => {
      const { pos, dur, buf, title } = state.track;
      const layers = sl.firstElementChild.children;
      layers[1].style.width = (buf / dur * 100) + '%';
      layers[2].style.width = (pos / dur * 100) + '%';
      const w = sl.getBoundingClientRect().width;
      $$('[data-proto="seek-inner"]', sl).forEach(i => i.style.minWidth = w + 'px');
      $$('.pr-2 > span', sl).forEach(s => s.innerHTML = `${fmt(pos)}<span class="hidden xl:inline"> / ${fmt(dur)}</span>`);
      sl.setAttribute('aria-valuenow', Math.floor(pos));
    });
  }
  setInterval(() => {
    if (state.mode === 'archive' && state.playing && state.track) {
      const t = state.track; t.pos = Math.min(t.dur, t.pos + 1); t.buf = Math.min(t.dur, Math.max(t.buf, t.pos + 120));
      renderSeek();
    }
  }, 1000);
  pbar && pbar.addEventListener('click', e => {
    const sl = e.target.closest('[data-proto="seek"]');
    if (!sl || !state.track) return;
    const r = sl.getBoundingClientRect();
    state.track.pos = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * state.track.dur;
    state.track.buf = Math.max(state.track.buf, state.track.pos + 60);
    renderSeek();
  });

  const SVG24 = p => `<span class="size-6 inline-block" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">${p}</svg></span>`;
  const HEART = '<path d="M6 9.9486C6 8.04399 7.54399 6.5 9.4486 6.5V6.5C10.3174 6.5 11.1541 6.8279 11.7916 7.41815L12 7.61111L12.2084 7.41815C12.8459 6.8279 13.6826 6.5 14.5514 6.5V6.5C16.456 6.5 18 8.04399 18 9.9486V10.289C18 11.3444 17.5597 12.3521 16.7853 13.0692L12 17.5L7.21472 13.0692C6.44025 12.3521 6 11.3444 6 10.289V9.9486Z" stroke="currentColor"></path>';

  function setMode(mode, track) {
    if (!pbar) return;
    state.mode = mode;
    $$('[data-proto="arch"]', pbar).forEach(n => n.remove());
    if (mode === 'archive') {
      state.track = track; state.playing = true;
      paintHero(archiveHero(track));
      if (section && section.classList.contains('is-orbit') && loading) { loading.style.opacity = 0; loading.style.pointerEvents = 'none'; }
      if (video) video.muted = true;
      if (unmute) { unmute.style.opacity = 0; unmute.style.pointerEvents = 'none'; }
      titleDesk.innerHTML = `<div class="flex-1 items-center gap-2 px-3 xl:flex">${seekHTML()}</div>`;
      titleMob.innerHTML = seekHTML();
      // prev / next (disabled, as on the site for single sessions)
      const prev = document.createElement('li'); prev.className = 'not-first:border-l'; prev.dataset.proto = 'arch';
      prev.innerHTML = `<button disabled class="flex size-9 items-center justify-center border border-white disabled:opacity-30">${SVG24('<path d="M8.5 6L8.5 18" stroke="currentColor"></path><path d="M16.5 17.5L10.5 12L16.5 6.5" stroke="currentColor"></path>')}<span class="sr-only">Previous</span></button>`;
      const next = document.createElement('li'); next.className = 'not-first:border-l'; next.dataset.proto = 'arch';
      next.innerHTML = `<button disabled class="flex size-9 items-center justify-center border border-white disabled:opacity-30">${SVG24('<path d="M7.5 6.5L13.5 12L7.5 17.5" stroke="currentColor"></path><path d="M15.5 6L15.5 18" stroke="currentColor"></path>')}<span class="sr-only">Next</span></button>`;
      pbMain.prepend(prev); playBtn.closest('li').after(next);
      const go = document.createElement('li'); go.dataset.proto = 'arch'; go.style.width = 'auto';
      go.innerHTML = `<a class="flex size-9 items-center justify-center border border-white hover:bg-black hover:text-white" href="${esc(track.href || '#')}">${SVG24('<path d="M12 7L17 7V17H7L7 12M10 7L7 7M7 7L7 10M7 7L12 12" stroke="currentColor"></path>')}<span class="sr-only">Go to ${esc(track.title)}</span></a>`;
      const save = document.createElement('li'); save.dataset.proto = 'arch';
      save.innerHTML = `<div class="relative flex size-9 items-center justify-center border border-white hover:bg-black hover:text-white"><div class="absolute inset-0 flex items-center justify-center"><button type="button" aria-pressed="false" data-state="off" aria-label="Save ${esc(track.title)}" class="group absolute inset-0 flex items-center justify-center data-[state=on]:[&amp;_svg]:fill-current"><span class="size-6 inline-block group-hover:opacity-70 group-hover:[&amp;_svg]:fill-current group-focus-visible:[&amp;_svg]:fill-current" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">${HEART}</svg></span></button></div></div>`;
      const share = rightList.lastElementChild; rightList.insertBefore(go, share); rightList.insertBefore(save, share);
      $('p[role="status"]', pbar).textContent = 'Now playing: ' + track.title;
      requestAnimationFrame(renderSeek);
    } else {
      state.track = null; state.playing = !video || !video.paused;
      paintHero(state.channel === 'orbit' ? liveHero() : null);
      const name = liveTitle();
      titleDesk.innerHTML = liveDesk.split(liveName).join(esc(name)); titleMob.innerHTML = liveMob.split(liveName).join(esc(name));
      $('p[role="status"]', pbar).textContent = 'Now playing live: ' + name;
      if (video) { video.play().catch(() => {}); state.playing = true; }
      setMuted(state.muted);
    }
    paintStreams(); setTransportIcon(); syncPlayButtons();
  }
  /* ------------------------------------------------ channels: NYC (live camera) / Orbit (artwork) */
  const O = window.ORBIT;
  // each page belongs to one channel: <html data-channel="orbit"> on orbit.html, NYC everywhere else
  const PAGE_CH = document.documentElement.dataset.channel === 'orbit' ? 'orbit' : 'nyc';
  state.channel = PAGE_CH;
  const liveTitle = () => state.channel === 'orbit' && O ? O.NOW.title : liveName;
  // second live stream in the player bar, next to "The Lot Live"
  let orbitLi = null;
  if (liveList && O) {
    orbitLi = liveLi.cloneNode(true);
    $('.t-body-small-tucked', orbitLi).textContent = 'Orbit';
    liveList.append(orbitLi);
    liveLi.dataset.ch = 'nyc'; orbitLi.dataset.ch = 'orbit';
  }
  function paintStreams() {
    [liveLi, orbitLi].forEach(li => {
      if (!li) return;
      const on = state.mode === 'live' && li.dataset.ch === state.channel;
      li.className = on ? 'relative flex bg-purple text-white' : 'relative flex bg-white text-black hover:bg-black hover:text-white';
      $('button', li).setAttribute('aria-pressed', String(on));
    });
  }
  // Orbit hero: the show's artwork instead of a camera feed
  let orbitHero = null;
  if (section && O) {
    orbitHero = document.createElement('div');
    orbitHero.dataset.proto = 'orbit-hero';
    (unmute || section.lastElementChild).before(orbitHero);
  }
  // fill the hero with a show's artwork; null → back to the camera feed
  function paintHero(h) {
    const on = !!h;
    if (section) section.classList.toggle('is-orbit', on);
    if (!orbitHero) return;
    orbitHero.classList.toggle('is-on', on);
    if (!on || orbitHero.dataset.k === h.k) return;
    orbitHero.dataset.k = h.k;
    const a = O.ART[h.art] || {};
    orbitHero.innerHTML = `<div class="orbit-bg${a.light ? ' is-light' : ''}">${O.artImg(h.art)}</div><div class="orbit-sq">${O.artImg(h.art)}</div>`;
  }
  const liveHero = () => O && { k: 'live', art: O.NOW.art, title: O.NOW.title, sub: `Live from ${O.SHOWS[O.NOW.key].city} · ${O.NOW.local}` };
  function archiveHero(track) {
    const m = O && /^\/orbit\/shows\/([^/?#]+)(?:\/(\d{4})-(\d\d)-(\d\d))?/.exec(track.href || '');
    const s = m && O.SHOWS[m[1]];
    if (!s) return null;
    const date = m[2] ? `${m[3]}.${m[4]}.${m[2]}` : '11.30.2026';
    return { k: 'a:' + track.title + track.href, art: s.art, title: track.title, sub: `Recorded in ${s.city} · ${date}` };
  }
  function setChannel(ch) {
    state.channel = ch; O && O.saveChannel(ch);
    if (ch === 'orbit' && loading) { loading.style.opacity = 0; loading.style.pointerEvents = 'none'; }
    setMode('live');
    document.dispatchEvent(new CustomEvent('proto:channel', { detail: ch }));
  }
  liveList && liveList.addEventListener('click', e => {
    const li = e.target.closest('li[data-ch]');
    if (!li) return;
    if (li.dataset.ch !== PAGE_CH) { location.href = li.dataset.ch === 'orbit' ? 'orbit.html' : 'index.html?channel=nyc'; return; }
    setChannel(li.dataset.ch);
  });
  if (O) setChannel(state.channel);

  /* ------------------------------------------- session play buttons (cards / rows / lineup) */
  function keyOf(b) { return b.dataset.key || (b.dataset.key = (b.getAttribute('aria-label') || '').replace(/^(Play|Pause) /, '')); }
  function syncPlayButtons() {
    const cur = state.mode === 'archive' && state.track ? state.track.title : null;
    $$('button[aria-label^="Play "], button[aria-label^="Pause "]').forEach(b => {
      if (pbar && pbar.contains(b)) return;
      const k = keyOf(b), on = k === cur;
      const was = b.dataset.on === '1';
      b.setAttribute('aria-label', (on && state.playing ? 'Pause ' : 'Play ') + k);
      const isCard = /^\s*(Play|Pause)/.test(b.textContent);
      if (!b.dataset.orig) b.dataset.orig = b.innerHTML;
      if (on) {
        if (isCard) b.innerHTML = (state.playing ? 'Pause' : 'Play') + ICON.eq;
        else { const holder = $('.flex.items-center.justify-center', b) || b; holder.innerHTML = ICON.eq; }
        $$('.proto-eq', b).forEach(s => s.classList.toggle('is-paused', !state.playing));
        b.dataset.on = '1';
      } else if (was) { b.innerHTML = b.dataset.orig; b.dataset.on = '0'; }
    });
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('button[aria-label^="Play "], button[aria-label^="Pause "]');
    if (!b || (pbar && pbar.contains(b))) return;
    e.preventDefault();
    const k = keyOf(b);
    if (state.mode === 'archive' && state.track && state.track.title === k) {
      state.playing = !state.playing; setTransportIcon(); syncPlayButtons(); return;
    }
    const host = b.closest('article, [data-index], li');
    const link = host && $('a[href]:not([tabindex="-1"])', host);
    const dur = 3600 + Math.round(Math.random() * 3) * 1800 - 300 + Math.round(Math.random() * 600);
    setMode('archive', { title: k, href: link ? link.getAttribute('href') : '#', pos: 0, buf: 90, dur });
  });

  /* ------------------------------------------------------------ save hearts */
  document.addEventListener('click', e => {
    const b = e.target.closest('button[aria-label^="Save "][data-state]');
    if (!b) return;
    e.preventDefault();
    const on = b.getAttribute('data-state') !== 'on';
    b.setAttribute('data-state', on ? 'on' : 'off');
    b.setAttribute('aria-pressed', String(on));
    const s = $('span', b); s.classList.remove('proto-pop'); void s.offsetWidth; s.classList.add('proto-pop');
  });

  /* ---------------------------------------------------------------- search */
  const form = $('form[role="search"]');
  const searchInput = form && $('input', form);
  const headerBtns = $$('header ul.flex.gap-2 button');
  headerBtns[0] && headerBtns[0].addEventListener('click', () => searchInput && searchInput.focus());
  headerBtns[1] && headerBtns[1].addEventListener('click', () => toast('Not part of this prototype'));
  form && form.addEventListener('submit', e => { e.preventDefault(); toast('Search results are not part of this prototype'); });
  form && form.addEventListener('reset', () => setTimeout(() => searchInput.blur(), 0));
  form && form.addEventListener('keydown', e => { if (e.key === 'Escape') searchInput.blur(); });
  $$('form').filter(f => f !== form).forEach(f => f.addEventListener('submit', e => { e.preventDefault(); toast('Thanks — (prototype, nothing was sent)'); f.reset(); }));
  const menuBtn = $('header button[aria-haspopup="dialog"]');
  menuBtn && menuBtn.addEventListener('click', () => toast('Not part of this prototype'));

  /* ------------------------------------------- card hover: thumbnail flip-book */
  const flip = new WeakMap();
  document.addEventListener('mouseover', e => {
    const a = e.target.closest('article a[tabindex="-1"]');
    if (!a || flip.has(a) || !a.children.length) return;
    const frames = [...a.children]; let i = 0;
    const step = () => { frames.forEach((f, n) => { f.classList.toggle('opacity-100', n <= i); f.classList.toggle('opacity-0', n > i); }); i = (i + 1) % (frames.length + 1); };
    step();
    flip.set(a, setInterval(step, 400));
    const leave = ev => {
      if (a.contains(ev.relatedTarget)) return;
      clearInterval(flip.get(a)); flip.delete(a); a.removeEventListener('mouseout', leave);
      frames.forEach(f => { f.classList.remove('opacity-100'); f.classList.add('opacity-0'); });
    };
    a.addEventListener('mouseout', leave);
  });

  /* ---------------------------------------- featured residents: hover + grow (NYC yellow R / Orbit purple R) */
  const resList = $$('a[data-resident-img]');
  let showResidents = () => {};
  if (resList.length) {
    const box = $('.origin-bottom-left');
    const img = box && $('img', box);
    const sticky = box && box.parentElement;
    const spacer = sticky && sticky.previousElementSibling;
    // NYC residents: Contentful photo; Orbit residents ("orbit:<art>"): their show's artwork, art-directed
    const resSrc = p => p.startsWith('orbit:') ? (window.ORBIT.ART[p.slice(6)] || {}).src : IMG + p;
    const setImg = p => {
      if (!img) return;
      const a = p.startsWith('orbit:') && window.ORBIT.ART[p.slice(6)];
      img.src = resSrc(p);
      img.style.objectPosition = a ? a.pos : '';
      img.style.transform = a ? `scale(${a.zoom})` : ''; img.style.transformOrigin = a ? a.pos : '';
      if (img.parentElement) img.parentElement.style.overflow = 'hidden';
    };
    const resUl = resList[0].closest('ul');
    const nycLis = resList.map(a => a.closest('li'));
    const orbitLis = (window.ORBIT ? window.ORBIT.RESIDENTS : []).map(r => {
      const li = nycLis[0].cloneNode(true), a = $('a', li), label = $('span', a), tag = $('.relative.flex', label);
      a.setAttribute('href', `/orbit/artists/${r.slug}`); a.dataset.residentImg = 'orbit:' + r.art;
      label.firstChild.nodeValue = r.n;
      tag.className = 'relative flex bg-purple p-1 text-white';
      $('[title]', tag).title = 'Orbit resident'; $('.sr-only', tag).textContent = 'Orbit resident';
      li.hidden = true; resUl.append(li); return li;
    });
    $$('a[data-resident-img]', resUl).forEach(a => {
      a.addEventListener('mouseenter', () => setImg(a.dataset.residentImg));
      const i = new Image(); i.src = resSrc(a.dataset.residentImg);
    });
    showResidents = ch => {
      nycLis.forEach(li => li.hidden = ch === 'orbit'); orbitLis.forEach(li => li.hidden = ch !== 'orbit');
      const first = (ch === 'orbit' && orbitLis.length ? orbitLis : nycLis)[0];
      setImg($('a', first).dataset.residentImg);
    };
    showResidents('nyc');
    const grow = () => {
      if (!box) return;
      const w = sticky.getBoundingClientRect().width;
      // matches the production curve: image is 40px while the column is below the fold,
      // then grows with the distance the sticky foot has been pinned (≈1:1), up to full width
      const diff = sticky.getBoundingClientRect().top - spacer.getBoundingClientRect().top;
      const size = Math.max(40, Math.min(w, diff <= 60 ? 40 : diff * 0.96));
      box.style.transform = size >= w ? 'none' : `scale(${size / w})`;
    };
    addEventListener('scroll', grow, { passive: true }); addEventListener('resize', grow); grow();
  }

  /* ------------------------------------- landing sections follow the channel (toggle lives in the nav) */
  const sectionBy = re => $$('main section').find(s => re.test(($('h2', s) || {}).textContent || ''));
  // Today's Lineup
  const lineup = sectionBy(/Today/);
  let showLineup = () => {};
  if (lineup && O) {
    const listWrap = $('header', lineup).nextElementSibling;   // <div class="mt-10"><ul>…
    const nycList = $('ul', listWrap);
    const orbitList = document.createElement('ul');
    orbitList.className = nycList.className;
    orbitList.innerHTML = O.todayRows(O.TODAY);
    nycList.after(orbitList);
    const full = $$('a', lineup).find(a => /Full schedule/i.test(a.textContent));
    showLineup = ch => {
      nycList.hidden = ch !== 'nyc'; orbitList.hidden = ch !== 'orbit';
    };
  }
  // Staff Picks: Orbit's picks come from its archive (artwork instead of session photos)
  const picks = sectionBy(/Staff/);
  let showPicks = () => {};
  if (picks && O) {
    const nycArts = $$('article', picks), grid = nycArts[0] && nycArts[0].parentElement;
    const cls = nycArts[0] ? nycArts[0].className : '';
    const ARROW = '<span class="size-6 inline-block" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 7L17 7V17H7L7 12M10 7L7 7M7 7L7 10M7 7L12 12" stroke="currentColor"></path></svg></span>';
    const sel = O.ARCHIVE.filter(s => s.staff).concat(O.ARCHIVE.filter(s => !s.staff)).slice(0, nycArts.length || 7);
    const orbitArts = grid ? sel.map(s => {
      const el = document.createElement('div');
      el.innerHTML = `<article class="${cls}"><header class="flex min-h-32 gap-2 *:flex-1"><div><h3>${esc(s.t)}</h3><p class="opacity-75">${esc(s.sub)}</p></div><div><p>${esc(s.d)}</p><p class="opacity-75">${esc(s.gc)}</p></div></header><ul class="flex items-center gap-2 *:flex-1"><li><button type="button" aria-label="Play ${esc(s.t)}" class="flex min-h-8 w-full items-center justify-between bg-purple px-2 py-1 text-white transition-colors hover:bg-dark-purple">Play<div class="flex items-center justify-center [&amp;_svg]:fill-current" style="opacity: 1;"><span class="size-6 inline-block" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">${ICON.play}</svg></span></div></button></li><li><a class="flex items-center justify-between bg-light-gray px-2 py-1 text-dark-gray transition-colors hover:bg-dark-gray/20" href="${esc(s.h)}"><span>Detail<span class="sr-only">: ${esc(s.t)}</span></span> ${ARROW}</a></li><li class="flex-[0_1_auto]!"><div class="relative size-6"><div class="absolute inset-0 flex items-center justify-center"><button type="button" aria-pressed="false" data-state="off" aria-label="Save ${esc(s.t)}" class="group absolute inset-0 flex items-center justify-center data-[state=on]:[&amp;_svg]:fill-current"><span class="size-6 inline-block group-hover:opacity-70 group-hover:[&amp;_svg]:fill-current group-focus-visible:[&amp;_svg]:fill-current" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">${HEART}</svg></span></button></div></div></li></ul><div class="relative mt-2 aspect-video bg-light-gray/50"><div class="absolute inset-0 size-full overflow-hidden">${O.artImg(s.art)}</div><a tabindex="-1" aria-hidden="true" href="${esc(s.h)}"></a></div></article>`;
      const art = el.firstElementChild; art.hidden = true; grid.append(art); return art;
    }) : [];
    showPicks = ch => { nycArts.forEach(a => a.hidden = ch === 'orbit'); orbitArts.forEach(a => a.hidden = ch !== 'orbit'); };
  }
  // wordmark: tagged so a click can take you back to the NYC | Orbit entry screen
  const wordmark = $('header a[href="index.html"] .t-body-small-tucked');
  let navToggle = null;
  if (wordmark && O) {
    const holder = wordmark.closest('.text-center');
    holder.classList.add('proto-brand');
  }
  const applyChannel = ch => {
    const mainEl = document.querySelector('main'); mainEl && mainEl.classList.toggle('theme-orbit', ch === 'orbit');   // Orbit content: reversed palette
    if (navToggle) O.setToggle(navToggle, ch);
    showLineup(ch); showPicks(ch); showResidents(ch);
    syncPlayButtons();
  };
  document.addEventListener('proto:channel', e => applyChannel(e.detail));
  applyChannel(state.channel);

  window.Proto = { syncPlayButtons, toast, setChannel, get channel() { return state.channel; } };
})();
