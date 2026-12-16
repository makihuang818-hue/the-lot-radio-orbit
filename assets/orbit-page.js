/* Orbit page — live artwork player (shared shell) > intro > today's schedule > sessions > featured residents.
   Built from the site's own classes, written in NYC terms: <html class="theme-orbit"> reverses the palette,
   so bg-white renders black, bg-light-gray renders dark gray, and so on.
   Structure differs from NYC on purpose: the schedule is a strip of artwork cards (NYC: a table),
   residents are a grid of portraits (NYC: hover list). */
(function () {
  'use strict';
  const O = window.ORBIT, esc = O.esc, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = $('#orbit-page'); if (!root) return;

  const SVG = p => `<span class="size-6 inline-block" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">${p}</svg></span>`;
  const PLAY = SVG('<path d="M16 12L9 7V17L16 12Z" stroke="currentColor"></path>');
  const PREV = SVG('<path d="M14.5 17.5L9 12L14.5 6.5" stroke="currentColor"></path>');
  const NEXT = SVG('<path d="M9.5 6.5L15 12L9.5 17.5" stroke="currentColor"></path>');
  const HEART = '<path d="M6 9.9486C6 8.04399 7.54399 6.5 9.4486 6.5V6.5C10.3174 6.5 11.1541 6.8279 11.7916 7.41815L12 7.61111L12.2084 7.41815C12.8459 6.8279 13.6826 6.5 14.5514 6.5V6.5C16.456 6.5 18 8.04399 18 9.9486V10.289C18 11.3444 17.5597 12.3521 16.7853 13.0692L12 17.5L7.21472 13.0692C6.44025 12.3521 6 11.3444 6 10.289V9.9486Z" stroke="currentColor"></path>';
  const save = t => `<div class="relative size-6"><div class="absolute inset-0 flex items-center justify-center"><button type="button" aria-pressed="false" data-state="off" aria-label="Save ${esc(t)}" class="group absolute inset-0 flex items-center justify-center data-[state=on]:[&amp;_svg]:fill-current"><span class="size-6 inline-block group-hover:opacity-70 group-hover:[&amp;_svg]:fill-current group-focus-visible:[&amp;_svg]:fill-current" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">${HEART}</svg></span></button></div></div>`;
  const LIVE_DOT = '<span aria-hidden="true" class="inline-block size-1.5 animate-pulse rounded-full bg-[#FF6B6D] motion-reduce:animate-none"></span>';
  const NOW = O.NOW, NOW_SHOW = O.SHOWS[NOW.key];
  const cities = [...new Set(Object.values(O.SHOWS).map(s => s.city.split(',')[0]).filter(c => c !== 'Worldwide'))];

  /* ------------------------------------------------------------ 1. intro */
  const intro = `<section class="bg-white text-dark-gray ob-intro">
    <div class="px-2 xl:px-3 pt-6 pb-[160px] flex flex-col items-start gap-4">
      <h2 class="t-heading-1 uppercase">Orbit</h2>
      <div class="ob-intro-copy flex flex-col gap-6">
        <p class="t-body">International radio from The Lot. Hosts in ${esc(cities.slice(0, -1).join(', '))} and ${esc(cities[cities.length - 1])}, on air around the clock.</p>
        <button type="button" class="ob-now flex items-center gap-2 t-body-small text-left" data-go-live>${LIVE_DOT}<span class="t-body-small-tucked uppercase">On air: ${esc(NOW.title)} <span class="opacity-60">· ${esc(NOW_SHOW.city)} · ${esc(NOW.local)}</span></span></button>
      </div>
    </div>
  </section>`;

  /* ------------------------------------------------------------ 2. today */
  const slot = s => {
    const live = s === NOW, past = s.end <= O.NOW_HOUR, rest = s.key === 'restream';
    const art = rest ? `<div class="ob-slot-rest bg-white t-body-small-tucked uppercase"><span class="opacity-60">Restream</span></div>` : O.artImg(s.art);
    const foot = live
      ? `<button type="button" data-go-live class="flex min-h-8 w-full items-center justify-between bg-purple px-2 py-1 text-white transition-colors hover:bg-dark-purple"><span class="flex items-center gap-2">${LIVE_DOT.replace('bg-[#FF6B6D]', 'bg-white')}Live now</span>${PLAY}</button>`
      : past && !rest
        ? `<button type="button" aria-label="Play ${esc(s.title)}" class="flex min-h-8 w-full items-center justify-between bg-white px-2 py-1 transition-colors hover:bg-purple hover:text-white">Play<div class="flex items-center justify-center [&amp;_svg]:fill-current" style="opacity: 1;">${PLAY}</div></button>`
        : `<p class="flex min-h-8 items-center px-2 py-1 opacity-60">${rest ? 'Replays from this week' : 'Later today'}</p>`;
    return `<li class="ob-slot ${live ? 'is-live' : ''} ${past && !live ? 'is-past' : ''} bg-light-gray">
      <div class="ob-slot-art">${art}</div>
      <div class="ob-slot-body t-body-small">
        <p class="t-body-small-tucked">${s.from} — ${s.to}${s.local ? `<span class="opacity-60"> · ${esc(s.local)}</span>` : ''}</p>
        <h3 class="t-body-small-tucked uppercase">${s.href ? `<a class="hover:underline" href="${esc(s.href)}">${esc(s.title)}</a>` : esc(s.title)}</h3>
        <p class="t-body-small-tucked opacity-60 truncate" title="${esc(s.meta)}">${esc(s.meta) || '&nbsp;'}</p>
      </div>
      <div class="ob-slot-foot t-body-small">${foot}</div>
    </li>`;
  };
  const today = `<section class="bg-light-gray text-dark-gray ob-today" aria-labelledby="ob-today-h">
    <header class="px-2 xl:px-3 pt-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 id="ob-today-h" class="t-heading-2 uppercase">Today <span class="opacity-60">11.30.2026</span></h2>
        <p class="ob-intro-copy t-body mt-4">Times in New York (ET), with each host's local time.</p>
      </div>
      <div class="flex items-center gap-2">
        <button type="button" class="flex size-9 items-center justify-center border hover:bg-black hover:text-white" data-strip="-1">${PREV}<span class="sr-only">Earlier</span></button>
        <button type="button" class="flex size-9 items-center justify-center border hover:bg-black hover:text-white" data-strip="1">${NEXT}<span class="sr-only">Later</span></button>
      </div>
    </header>
    <ol class="ob-strip px-2 xl:px-3">${O.TODAY.map(slot).join('')}</ol>
    <p class="px-2 xl:px-3 mt-4 pb-[160px] t-body-small"><a class="underline" href="calendar.html?channel=orbit">Full schedule</a></p>
  </section>`;

  /* ------------------------------------------------------------ 3. sessions */
  const PAGE = 10;
  const stamp = s => s.h.split('/').pop();                       // 2026-11-29-2000
  const all = O.ARCHIVE.slice().sort((a, b) => stamp(b).localeCompare(stamp(a)));   // newest first
  // filter groups (pills): OR within a group, AND across groups
  const genresOf = x => String(x.g).split(/,\s*/);
  const tally = (vals) => { const m = new Map(); vals.forEach(v => m.set(v, (m.get(v) || 0) + 1)); return [...m]; };
  const GROUPS = [
    { key: 'type', label: 'Type', opts: [['With guests', all.filter(x => / invites /.test(x.t)).length], ['Hosts only', all.filter(x => !/ invites /.test(x.t)).length]],
      test: (x, v) => v === 'With guests' ? / invites /.test(x.t) : !/ invites /.test(x.t) },
    { key: 'show', label: 'Shows', opts: Object.values(O.SHOWS).map(s => [s.name, all.filter(x => x.show === s.name).length]).filter(([, n]) => n), test: (x, v) => x.show === v },
    { key: 'city', label: 'Cities', opts: tally(all.map(x => x.l)).sort((a, b) => a[0].localeCompare(b[0])), test: (x, v) => x.l === v },
    { key: 'genre', label: 'Genres', opts: tally(all.flatMap(genresOf)).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])), test: (x, v) => genresOf(x).includes(v) },
    { key: 'date', label: 'Date', opts: [['This week', all.filter(x => +x.d.slice(3, 5) >= 24).length], ['Earlier in November', all.filter(x => +x.d.slice(3, 5) < 24).length]],
      test: (x, v) => v === 'This week' ? +x.d.slice(3, 5) >= 24 : +x.d.slice(3, 5) < 24 },
  ];
  const CHECK = '<span class="size-4 inline-block" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6.01172 12L11.3173 16L17.9883 8" stroke="currentColor"></path></svg></span>';
  const chip = (g, v, c, on) => `<li><button type="button" aria-pressed="${on}" data-group="${g}" data-value="${esc(v)}" class="inline-flex items-center gap-1 border border-dark-gray py-1.5 pr-1.5 pl-2.5 text-left ${on ? 'bg-dark-gray text-white' : 'hover:bg-light-gray'}">${on ? CHECK : ''}<span class="flex items-center gap-2"><span class="t-body-small-tucked">${esc(v)}</span><span class="px-1.5 pt-1 pb-0.5 tabular-nums bg-light-gray text-black/70">${c}</span></span></button></li>`;
  const row = (s, n) => `<div data-index="${n}" class="grid grid-cols-4 gap-2 md:grid-cols-8 xl:grid-cols-12 px-2 xl:px-3 relative z-0 min-h-14 items-center border-b has-[a:hover]:bg-purple has-[a:hover]:text-white">
      <div class="absolute inset-0 z-0 [&amp;_a]:absolute [&amp;_a]:inset-0"><a aria-label="${esc(s.t)} - ${esc(s.show)}" href="${esc(s.h)}"></a></div>
      <div class="col-span-4 md:col-span-4 xl:col-span-4 -ml-2 flex items-center gap-2 xl:-ml-3">
        <div class="relative z-10 flex"><button type="button" aria-label="Play ${esc(s.t)}" class="flex size-14 items-center justify-center border-r border-b bg-light-gray text-black hover:bg-purple hover:text-white xl:border-b-0"><div class="flex items-center justify-center [&amp;_svg]:fill-current" style="opacity: 1;">${PLAY}</div></button></div>
        <span class="mt-1 block">${esc(s.t)}</span>
      </div>
      <div class="col-span-4 md:col-span-4 xl:col-span-2"><span class="sr-only">Host: </span><span class="mt-0.5 block">${esc(s.a)}</span></div>
      <div class="col-span-4 md:col-span-8 xl:col-span-1"><span class="sr-only">Date: </span><span class="mt-0.5 block">${esc(s.d)}</span></div>
      <div class="col-span-4 md:col-span-8 xl:col-span-2"><span class="sr-only">City: </span><span class="mt-0.5 block truncate">${esc(s.l)}</span></div>
      <div class="col-span-4 md:col-span-8 xl:col-span-2"><span class="sr-only">Genres: </span><span class="mt-0.5 block truncate">${esc(s.g)}</span></div>
      <div class="col-span-4 md:col-span-8 xl:col-span-1"><ul class="relative z-10 flex items-center justify-end gap-1 *:flex"><li>${save(s.t)}</li></ul></div>
    </div>`;
  const sessions = `<section class="bg-white text-dark-gray ob-sessions" aria-labelledby="ob-sessions-h">
    <header class="px-2 xl:px-3 pt-6 pb-6 flex flex-wrap items-end justify-between gap-4">
      <h2 id="ob-sessions-h" class="t-heading-2 uppercase">Sessions</h2>
      <span role="status" class="t-body-small" data-count></span>
    </header>
    <div class="ob-bar t-body-small text-dark-gray">
      <div class="px-2 xl:px-3 relative z-10 flex h-11 items-center justify-between border-t border-b bg-light-gray">
        <div class="flex items-center gap-2 t-body-small">
          <button type="button" data-filter-btn aria-haspopup="dialog" aria-expanded="false" aria-controls="ob-filters" data-state="closed" class="flex items-center gap-1 py-2"><span class="t-body-small-tucked" data-filter-label>Filter</span><span class="ob-filter-ico">${SVG('<path d="M12 6V12M12 12V18M12 12L18 12M12 12H6" stroke="currentColor"></path>')}</span></button>
          <button type="button" data-filter-clear hidden class="flex items-center gap-2 py-2 opacity-70 hover:opacity-100 focus-visible:opacity-100"><span class="sr-only t-body-small-tucked xl:not-sr-only xl:block">Clear Filters</span>${SVG('<path d="M7.5 7.5L16.5 16.5M16.5 7.5L7.5 16.5" stroke="currentColor"></path>')}</button>
          <div class="flex items-center"><button type="button" data-staff aria-pressed="false" class="flex items-center gap-1 py-2"><span class="size-6 inline-block [&amp;_svg]:fill-none" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="5" stroke="currentColor"></circle></svg></span><span class="t-body-small-tucked">Staff Choice</span></button></div>
        </div>
        <div role="tablist" aria-orientation="horizontal" aria-label="Filter categories" class="ob-bar-tabs flex flex-1 items-center justify-center gap-8 overflow-x-auto px-2 whitespace-nowrap" data-tabs></div>
        <div class="ob-bar-ctas flex items-center justify-end gap-2" data-ctas>
              <button type="button" data-clear class="inline-flex items-center justify-center gap-2 border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current px-4 pt-2.5 pb-2 t-body-xsmall bg-transparent text-dark-gray border-dark-gray hover:bg-dark-gray hover:text-light-gray">Clear filters<span class="size-6 inline-block mt-[-0.25em]" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M7.5 7.5L16.5 16.5M16.5 7.5L7.5 16.5" stroke="currentColor"></path></svg></span></button>
              <button type="button" data-apply class="inline-flex items-center justify-center gap-2 border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current px-4 pt-2.5 pb-2 t-body-xsmall bg-dark-gray text-light-gray border-dark-gray hover:bg-transparent hover:text-dark-gray">Apply filters<span class="size-6 inline-block mt-[-0.25em]" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6.01172 12L11.3173 16L17.9883 8" stroke="currentColor"></path></svg></span></button>
        </div>
      </div>
    </div>
    <div id="ob-filters" class="ob-filters" inert>
      <div class="ob-filters-clip"><div role="dialog" aria-labelledby="ob-filters-h" data-state="closed" class="relative w-full t-body-small text-black">
        <h2 id="ob-filters-h" class="sr-only">Filters</h2>
        <div role="tabpanel" class="p-3 border-b" data-panel>
          <div class="flex flex-col gap-5"><div><div role="group" data-group-label>
            <div class="relative"><input data-search autocomplete="off" class="h-10 w-full border pr-3 pl-9" type="search" value=""><span class="size-6 inline-block pointer-events-none absolute top-2 left-2" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="11" cy="11" r="5" stroke="currentColor"></circle><path d="M15 15L19 19" stroke="currentColor"></path></svg></span></div>
            <p role="status" class="sr-only" data-search-status></p>
            <ul class="mt-2 flex flex-wrap items-center gap-1" data-chips></ul>
          </div></div></div>
        </div>
      </div>
    </div></div>
    <div class="sticky top-(--total-header-height) z-10 hidden border-b bg-white t-body-small xl:block"><header class="grid grid-cols-4 gap-2 md:grid-cols-8 xl:grid-cols-12 px-2 xl:px-3 min-h-12 items-center border-t py-1">
      <div class="col-span-4 xl:col-span-4"><span class="t-body-small-tucked">Session</span></div><div class="xl:col-span-2"><span class="t-body-small-tucked">Host</span></div><div class="xl:col-span-1"><span class="t-body-small-tucked">Date</span></div><div class="xl:col-span-2"><span class="t-body-small-tucked">City</span></div><div class="xl:col-span-2"><span class="t-body-small-tucked">Genres</span></div>
    </header></div>
    <div class="t-body-small" data-rows></div>
    <div class="px-2 xl:px-3 mt-10 pb-[160px]"><button type="button" data-more class="t-body-small underline hover:opacity-60">Load more</button></div>
  </section>`;

  /* ------------------------------------------------------------ 4. residents
     Same module as Featured Residents on the Live page: a list of names on the right, and an image on the
     left that swaps on hover and grows from a thumbnail to full column width as you scroll. */
  const R_TAG = '<span class="relative flex bg-purple p-1 text-white"><span aria-hidden="true" class="t-body-small-tucked" title="Orbit resident">R</span><span class="sr-only">Orbit resident</span></span>';
  const resRow = r => `<li><a class="group relative flex items-center justify-between border-b border-dark-gray t-body-small transition-opacity group-hover:pointer-fine:opacity-50 pointer-fine:hover:opacity-100" href="/orbit/artists/${esc(r.slug)}" data-ob-res="${esc(r.art)}"><span class="flex items-center gap-4 py-3">${esc(r.n)}${R_TAG}</span><span class="t-body-small-tucked opacity-60 pr-2">${esc(O.SHOWS[r.show].city)}</span></a></li>`;
  const residents = `<section class="pt-6 pb-[160px] bg-light-gray text-dark-gray ob-residents" aria-labelledby="ob-res-h">
    <header class="px-2 xl:px-3">
      <h2 id="ob-res-h" class="t-heading-2 uppercase">Featured Residents</h2>
      <p class="ob-intro-copy t-body mt-4">The hosts behind Orbit, each broadcasting from home.</p>
    </header>
    <div class="px-2 xl:px-3 grid grid-cols-4 gap-2 md:grid-cols-8 xl:grid-cols-12 mt-16 items-end">
      <div class="relative col-span-4 flex flex-col t-body-small xl:col-span-3">
        <div aria-hidden="true" class="pointer-events-none flex flex-1 flex-col justify-end">
          <div class="-mt-10 xl:aspect-square"></div>
          <div class="sticky bottom-0 mt-4 h-10 w-full" style="height: 40px;">
            <div class="absolute bottom-0 left-0 aspect-square w-full origin-bottom-left overflow-hidden" data-ob-res-box style="transform: scale(0.12);"><img alt="" class="object-cover" style="position: absolute; height: 100%; width: 100%; inset: 0px;"></div>
          </div>
        </div>
      </div>
      <div class="col-span-4 md:col-span-8 xl:col-start-5"><ul class="group mt-16 -mr-2 xl:mt-0">${O.RESIDENTS.map(resRow).join('')}</ul></div>
    </div>
  </section>`;

  root.innerHTML = intro + today + sessions + residents;

  /* ------------------------------------------------------------ behaviour */
  // schedule strip: start on the show that's on air; arrows page through it
  const strip = $('.ob-strip', root);
  const liveCard = $('.ob-slot.is-live', strip);
  const toLive = () => { if (liveCard) strip.scrollTo({ left: liveCard.offsetLeft - strip.offsetLeft - 8, behavior: 'instant' }); };
  requestAnimationFrame(toLive);
  if (document.readyState !== 'complete') addEventListener('load', toLive, { once: true });
  $$('[data-strip]', root).forEach(b => b.addEventListener('click', () => {
    const card = $('.ob-slot', strip); const step = card ? card.getBoundingClientRect().width + 8 : 300;
    strip.scrollBy({ left: Number(b.dataset.strip) * step * 2, behavior: 'smooth' });
  }));

  // "On air" / "Live now": back to the live stream at the top
  root.addEventListener('click', e => {
    if (!e.target.closest('[data-go-live]')) return;
    const orbitBtn = $('ul[aria-label="Live streams"] li[data-ch="orbit"] button');
    orbitBtn && orbitBtn.click();
    scrollTo({ top: 0, behavior: 'smooth' });
  });

  // featured residents: hover + grow
  (function () {
    const box = $('[data-ob-res-box]', root); if (!box) return;
    const img = $('img', box), sticky = box.parentElement, spacer = sticky.previousElementSibling;
    const setArt = key => {
      const a = O.ART[key]; if (!a) return;
      img.src = a.src; img.style.objectPosition = a.pos; img.style.transform = `scale(${a.zoom})`; img.style.transformOrigin = a.pos;
    };
    const rows = $$('[data-ob-res]', root);
    rows.forEach(r => r.addEventListener('mouseenter', () => setArt(r.dataset.obRes)));
    setArt(rows[0].dataset.obRes);
    const grow = () => {
      const w = sticky.getBoundingClientRect().width;
      const diff = sticky.getBoundingClientRect().top - spacer.getBoundingClientRect().top;
      const size = Math.max(40, Math.min(w, diff <= 60 ? 40 : diff * 0.96));
      box.style.transform = size >= w ? 'none' : `scale(${size / w})`;
    };
    addEventListener('scroll', grow, { passive: true }); addEventListener('resize', grow); grow();
  })();

  // sessions: Filter dropdown, same behaviour as the NYC Index filter (choices apply with "Apply filters")
  const empty = () => Object.fromEntries(GROUPS.map(g => [g.key, []]));
  let sel = empty(), pending = empty(), staff = false, tab = GROUPS[0].key, shown = PAGE;
  const rowsEl = $('[data-rows]', root), more = $('[data-more]', root), count = $('[data-count]', root);
  const fBtn = $('[data-filter-btn]', root), fPanel = $('#ob-filters', root), fClear = $('[data-filter-clear]', root), staffBtn = $('[data-staff]', root);
  const tabsEl = $('[data-tabs]', root), chipsEl = $('[data-chips]', root), search = $('[data-search]', root);
  const nOf = f => GROUPS.reduce((n, g) => n + f[g.key].length, 0);
  const matches = x => (!staff || x.staff) && GROUPS.every(g => !sel[g.key].length || sel[g.key].some(v => g.test(x, v)));
  function renderSessions() {
    const list = all.filter(matches), n = nOf(sel);
    $('[data-filter-label]', root).textContent = n ? `Filter (${n})` : 'Filter';
    fClear.hidden = !n && !staff;
    staffBtn.setAttribute('aria-pressed', String(staff));
    $('span', staffBtn).className = `size-6 inline-block ${staff ? '[&_svg]:fill-current' : '[&_svg]:fill-none'}`;
    rowsEl.innerHTML = list.length ? list.slice(0, shown).map(row).join('') : '<p class="px-2 xl:px-3 py-10">No sessions match these filters.</p>';
    count.textContent = `${list.length} sessions`;
    more.hidden = shown >= list.length;
    window.Proto && window.Proto.syncPlayButtons();
  }
  function renderDialog() {
    tabsEl.innerHTML = GROUPS.map(g => {
      const on = g.key === tab, k = pending[g.key].length;
      return `<button type="button" role="tab" aria-selected="${on}" data-state="${on ? 'active' : 'inactive'}" data-tab="${g.key}" class="disabled:opacity-50 data-[state=active]:underline"><span class="flex items-center gap-2"><span class="t-body-small-tucked">${g.label}</span>${k ? `<span class="px-1.5 pt-1 pb-0.5 tabular-nums bg-dark-gray text-light-gray"><span class="sr-only">, </span>${k}<span class="sr-only"> selected</span></span>` : ''}</span></button>`;
    }).join('');
    const g = GROUPS.find(x => x.key === tab), q = search.value.trim().toLowerCase();
    const opts = g.opts.filter(([v]) => !q || v.toLowerCase().includes(q));
    search.setAttribute('aria-label', `Filter ${g.label.toLowerCase()}`);
    search.placeholder = `Search ${g.label.toLowerCase()}`;
    chipsEl.innerHTML = opts.map(([v, c]) => chip(g.key, v, c, pending[g.key].includes(v))).join('');
    $('[data-search-status]', root).textContent = q ? `${opts.length} options` : '';
  }
  let isOpen = false;
  const setOpen = open => {
    if (open) { pending = JSON.parse(JSON.stringify(sel)); search.value = ''; renderDialog(); }
    isOpen = open;
    fPanel.classList.toggle('is-open', open); fPanel.inert = !open;
    $('.ob-bar', root).classList.toggle('is-open', open);
    fBtn.setAttribute('aria-expanded', String(open)); fBtn.dataset.state = open ? 'open' : 'closed'; fBtn.classList.toggle('is-open', open);
    $('[role="dialog"]', fPanel).dataset.state = open ? 'open' : 'closed';
  };
  fBtn.addEventListener('click', () => setOpen(!isOpen));
  tabsEl.addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) { tab = b.dataset.tab; search.value = ''; renderDialog(); } });
  chipsEl.addEventListener('click', e => {
    const b = e.target.closest('[data-group]'); if (!b) return;
    const a = pending[b.dataset.group], k = a.indexOf(b.dataset.value); k < 0 ? a.push(b.dataset.value) : a.splice(k, 1);
    renderDialog();
  });
  search.addEventListener('input', renderDialog);
  $$('[data-clear]', root).forEach(b => b.addEventListener('click', () => { pending = empty(); renderDialog(); }));
  $$('[data-apply]', root).forEach(b => b.addEventListener('click', () => { sel = JSON.parse(JSON.stringify(pending)); shown = PAGE; setOpen(false); renderSessions(); }));
  fClear.addEventListener('click', () => { sel = empty(); staff = false; shown = PAGE; renderSessions(); });
  staffBtn.addEventListener('click', () => { staff = !staff; shown = PAGE; renderSessions(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && isOpen) { setOpen(false); fBtn.focus(); } });
  more.addEventListener('click', () => { shown += PAGE; renderSessions(); });
  renderSessions();
  window.Proto && window.Proto.syncPlayButtons();
})();
