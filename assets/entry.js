/* Entry screen (Figma: "Channel 2 (Orbit)" — Player_Live_Default + hover states).
   Shown when the landing page is opened fresh (no ?channel= in the URL). Two panels:
   left = NYC live camera, right = Orbit artwork. Hovering a panel widens it and shows its
   "Visit" button; clicking a panel enters the site on that channel. The nav toggle stays as is. */
(function () {
  'use strict';
  if (!document.querySelector('main .aspect-video.bg-black')) return;            // landing page only
  if (document.documentElement.dataset.channel === 'orbit') return;              // not on the Orbit page
  if (/[?&]channel=(nyc|orbit)/.test(location.search)) return;                  // came from inside the site
  if (!window.Proto) return;

  const LV = window.LOT_VIDEO;
  const SRC = LV ? LV.src : 'https://live-test.thelotradio.com/live/index.m3u8';
  const PLAY = '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16 12L9 7V17L16 12Z" fill="currentColor" stroke="currentColor"></path></svg>';
  const USER = '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="9" r="3" stroke="currentColor"></circle><path d="M17 18V15.6C17 14.7163 16.2538 14 15.3333 14H8.66667C7.74619 14 7 14.7163 7 15.6V18" stroke="currentColor"></path></svg>';

  const el = document.createElement('div');
  el.id = 'proto-entry';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', 'Choose a channel');
  el.innerHTML = `
    <div class="pe-bar"><span class="t-body-small-tucked">The Lot Radio</span><span class="pe-login"><span class="t-body-small-tucked">Log/Sign</span><span class="pe-ico">${USER}</span></span></div>
    <div class="pe-panels">
      <div role="button" tabindex="0" class="pe-panel pe-nyc" data-ch="nyc" aria-label="Visit NYC — live from Brooklyn">
        <div class="pe-media"><video muted autoplay playsinline loop poster="assets/img/live-latest.png"></video></div>
        <div class="pe-dim"></div>
        <span class="pe-label">NYC</span>
      </div>
      <div role="button" tabindex="0" class="pe-panel pe-orbit" data-ch="orbit" aria-label="Visit Orbit — international">
        <div class="pe-media"><img alt="" src="assets/orbit/deep-field.webp"></div>
        <div class="pe-dim"></div>
        <span class="pe-label">Orbit</span>
      </div>
    </div>`;
  document.body.append(el);
  document.documentElement.classList.add('pe-open');

  // NYC panel plays the same stream as the site's player
  const v = el.querySelector('video');
  if (window.Hls && window.Hls.isSupported()) {
    const h = new window.Hls(Object.assign({ lowLatencyMode: !LV }, LV && LV.hls)); h.loadSource(SRC); h.attachMedia(v);
    el._hls = h;
  } else if (!LV && v.canPlayType('application/vnd.apple.mpegurl')) v.src = SRC;
  if (LV) v.addEventListener('ended', () => { v.currentTime = 0; v.play().catch(() => {}); });
  v.play().catch(() => {});

  const panels = el.querySelector('.pe-panels');
  el.querySelectorAll('.pe-panel').forEach(p => {
    p.addEventListener('mouseenter', () => panels.dataset.hover = p.dataset.ch);
    p.addEventListener('focus', () => panels.dataset.hover = p.dataset.ch);
    p.addEventListener('click', e => { e.preventDefault(); enter(p.dataset.ch); });
    p.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); enter(p.dataset.ch); } });
  });
  panels.addEventListener('mouseleave', () => delete panels.dataset.hover);

  function enter(ch) {
    if (ch === 'orbit') { location.href = 'orbit.html'; return; }
    window.Proto.setChannel(ch);
    window.scrollTo(0, 0);
    el.classList.add('is-leaving');
    document.documentElement.classList.remove('pe-open');
    setTimeout(() => { if (el._hls) el._hls.destroy(); el.remove(); }, 600);
  }
})();
