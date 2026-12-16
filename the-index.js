/* The Lot Radio — Index prototype: list/grid views, sorting, Staff Choice, Orbit and the filter panel.
   One index for both channels: The Lot (NYC) sessions and Orbit sessions mixed by date.
   Orbit sessions carry a purple "Orbit" tag, their host's city, and artwork covers instead of studio photos.
   Data: window.INDEX_DATA (captured sessions). Filtering is OR within a facet, AND across facets. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const IMG = 'assets/img/';
  const O = window.ORBIT;
  const RAW = (window.INDEX_DATA || []).map(s => ({ ch: 'nyc', ...s })).concat(O ? O.ARCHIVE : []);
  const DATA = RAW.map((s, i) => ({
    ...s, i,
    artists: s.a ? s.a.split(/\s*,\s*/).filter(Boolean) : [],
    genres: s.g ? s.g.split(/\s*,\s*/).filter(Boolean) : [],
    dateKey: s.h.split('/').pop(), // 2026-11-30-1300
  }));
  const FACETS = ['shows', 'artists', 'genres', 'locations'];
  const valuesOf = (s, f) => f === 'shows' ? [s.show] : f === 'artists' ? s.artists : f === 'genres' ? s.genres : [s.l];

  // facet options with counts (sorted like the site: count desc, then name)
  const OPTIONS = {};
  FACETS.forEach(f => {
    const m = new Map();
    DATA.forEach(s => valuesOf(s, f).forEach(v => m.set(v, (m.get(v) || 0) + 1)));
    OPTIONS[f] = [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  });

  /* ------------------------------------------------------------- state */
  const empty = () => ({ shows: [], artists: [], genres: [], locations: [] });
  const state = { orbit: false, sort: 'date', dir: 'desc', staff: false, view: 'list', filters: empty() };
  (function readURL() {
    const q = new URLSearchParams(location.search);
    const o = (q.get('order') || 'date:desc').split(':');
    state.sort = o[0] === 'title' ? 'title' : 'date'; state.dir = o[1] === 'asc' ? 'asc' : 'desc';
    state.staff = q.get('staffChoice') === 'true';
    state.view = q.get('view') === 'grid' ? 'grid' : 'list';
    state.orbit = q.get('orbit') === 'true';
    FACETS.forEach(f => state.filters[f] = q.getAll(`filters[${f}][]`));
  })();
  function writeURL() {
    const q = new URLSearchParams();
    q.set('order', `${state.sort}:${state.dir}`);
    FACETS.forEach(f => state.filters[f].forEach(v => q.append(`filters[${f}][]`, v)));
    q.set('staffChoice', String(state.staff));
    q.set('orbit', String(state.orbit));
    q.set('view', state.view === 'grid' ? 'grid' : 'table');
    history.replaceState(null, '', '?' + q.toString());
  }
  const nFilters = f => FACETS.reduce((n, k) => n + f[k].length, 0);

  function results() {
    let r = DATA.filter(s => (!state.orbit || s.ch === 'orbit') && (!state.staff || s.staff) &&
      FACETS.every(f => !state.filters[f].length || valuesOf(s, f).some(v => state.filters[f].includes(v))));
    const mul = state.dir === 'asc' ? 1 : -1;
    r.sort((a, b) => state.sort === 'title'
      ? mul * a.t.trim().localeCompare(b.t.trim(), undefined, { sensitivity: 'base' })
      : mul * a.dateKey.localeCompare(b.dateKey) || a.i - b.i);
    return r;
  }

  /* --------------------------------------------------------- templates */
  const HEART = '<path d="M6 9.9486C6 8.04399 7.54399 6.5 9.4486 6.5V6.5C10.3174 6.5 11.1541 6.8279 11.7916 7.41815L12 7.61111L12.2084 7.41815C12.8459 6.8279 13.6826 6.5 14.5514 6.5V6.5C16.456 6.5 18 8.04399 18 9.9486V10.289C18 11.3444 17.5597 12.3521 16.7853 13.0692L12 17.5L7.21472 13.0692C6.44025 12.3521 6 11.3444 6 10.289V9.9486Z" stroke="currentColor"></path>';
  const saveBtn = t => `<div class="relative size-6"><div class="absolute inset-0 flex items-center justify-center"><button type="button" aria-pressed="false" data-state="off" aria-label="Save ${esc(t)}" class="group absolute inset-0 flex items-center justify-center data-[state=on]:[&amp;_svg]:fill-current"><span class="size-6 inline-block group-hover:opacity-70 group-hover:[&amp;_svg]:fill-current group-focus-visible:[&amp;_svg]:fill-current" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">${HEART}</svg></span></button></div></div>`;
  const PLAY = '<span class="size-6 inline-block" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16 12L9 7V17L16 12Z" stroke="currentColor"></path></svg></span>';

  const row = (s, n) => `<div data-index="${n}" class="grid grid-cols-4 gap-2 md:grid-cols-8 xl:grid-cols-12 px-2 xl:px-3 relative z-0 min-h-14 items-center border-b has-[a:hover]:bg-purple has-[a:hover]:text-white"><div class="absolute inset-0 z-0 [&amp;_a]:absolute [&amp;_a]:inset-0"><a aria-label="${esc(s.t)} - ${esc(s.show)}" href="${esc(s.h)}"></a></div><div class="col-span-4 md:col-span-4 xl:col-span-4 -ml-2 flex items-center gap-2 xl:-ml-3"><div class="relative z-10 flex"><button type="button" aria-label="Play ${esc(s.t)}" class="flex size-14 items-center justify-center border-r border-b bg-light-gray text-black hover:bg-purple hover:text-white xl:border-b-0"><div class="flex items-center justify-center [&amp;_svg]:fill-current" style="opacity: 1;">${PLAY}</div></button></div><span class="mt-1 block">${esc(s.t)}</span></div><div class="col-span-4 md:col-span-4 xl:col-span-2"><span class="sr-only">Artist: </span><span class="mt-0.5 block">${esc(s.a)}</span></div><div class="col-span-4 md:col-span-8 xl:col-span-1"><span class="sr-only">Date: </span><span class="mt-0.5 block">${esc(s.d)}</span></div><div class="col-span-4 md:col-span-8 xl:col-span-2"><span class="sr-only">Location: </span><span class="mt-0.5 block truncate">${esc(s.l)}</span></div><div class="col-span-4 md:col-span-8 xl:col-span-2"><span class="sr-only">Genres: </span><span class="mt-0.5 block truncate">${esc(s.g)}</span></div><div class="col-span-4 md:col-span-8 xl:col-span-1"><ul class="relative z-10 flex items-center justify-end gap-3 *:flex">${s.ch === 'orbit' ? `<li class="idx-row-tag">${ORBIT_TAG}</li>` : ''}<li>${saveBtn(s.t)}</li></ul></div></div>`;

  const imgTag = (src, cls) => `<img alt="" loading="lazy" decoding="async" data-nimg="fill" class="${cls}" src="${src}" style="position: absolute; height: 100%; width: 100%; inset: 0px; color: transparent;">`;
  const card = s => `<div class="col-span-4 xl:col-span-3"><article class="bg-white text-dark-gray before:border-t-light-gray before:border-l-white relative flex flex-col p-2 t-body-small contain-paint before:absolute before:top-0 before:right-0 before:border-t-36 before:border-l-36"><header class="flex min-h-32 gap-2 *:flex-1"><div><h3>${esc(s.t)}</h3><p class="opacity-75">${esc(s.sub)}</p></div><div><p>${esc(s.d)}</p><p class="opacity-75">${esc(loc(s))}</p><p class="opacity-75">${esc(s.gc)}</p></div></header><ul class="flex items-center gap-2 *:flex-1"><li><button type="button" aria-label="Play ${esc(s.t)}" class="flex min-h-8 w-full items-center justify-between bg-purple px-2 py-1 text-white transition-colors hover:bg-dark-purple">Play<div class="flex items-center justify-center [&amp;_svg]:fill-current" style="opacity: 1;">${PLAY}</div></button></li><li><a class="flex items-center justify-between bg-light-gray px-2 py-1 text-dark-gray transition-colors hover:bg-dark-gray/20" href="${esc(s.h)}"><span>Detail<span class="sr-only">: ${esc(s.t)}</span></span> <span class="size-6 inline-block" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 7L17 7V17H7L7 12M10 7L7 7M7 7L7 10M7 7L12 12" stroke="currentColor"></path></svg></span></a></li><li class="flex-[0_1_auto]!">${saveBtn(s.t)}</li></ul><div class="relative mt-2 aspect-video bg-light-gray/50">${s.ch === 'orbit' ? cover(s) : ''}${s.img ? `<div class="absolute inset-0 size-full overflow-hidden">${imgTag(IMG + s.img, 'object-cover object-center')}</div>` : ''}<a tabindex="-1" aria-hidden="true" href="${esc(s.h)}">${(s.th || []).map(t => `<div class="absolute inset-0 transition-opacity duration-700 opacity-0">${imgTag(IMG + t, 'object-cover')}</div>`).join('')}</a></div></article></div>`;

  /* ------------------------------------------------- Orbit: tag, city, artwork covers */
  const ORBIT_TAG = '<span class="idx-orbit-tag bg-purple text-white t-body-small-tucked">Orbit</span>';
  const loc = s => s.ch === 'orbit' ? s.l : 'The Lot Radio NYC';
  const hash = t => [...t].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const SRC = ['assets/orbit/deep-field.webp', 'assets/orbit/power-lines.webp'];
  const STYLES = ['full', 'mono', 'duo', 'frame', 'full', 'type'];
  // Orbit covers look like the show pages: artwork, not people. Each episode gets its own crop + treatment.
  function cover(s) {
    const h = hash(s.h), a = O.ART[s.art] || {};
    const name = `<span class="idx-cover-name t-heading-4-tucked uppercase">${esc(s.show)}</span>`;
    const city = `<span class="idx-cover-city t-body-small-tucked uppercase">${esc(s.l.split(',')[0])}</span>`;
    const tag = `<span class="idx-cover-tag">${ORBIT_TAG}</span>`;
    if (a.light) return `<div class="idx-cover idx-cover--logo">${O.artImg(s.art)}${tag}</div>`;   // The Carry Nation: keep the logo as is
    const style = STYLES[h % STYLES.length];
    const src = (h >>> 3) % 3 ? a.src : SRC[(h >>> 5) % 2];          // mostly the show's own artwork, sometimes another
    const x = 15 + (h >>> 7) % 70, y = 15 + (h >>> 13) % 70, z = (1 + ((h >>> 17) % 8) / 10).toFixed(2);
    const img = `<img alt="" loading="lazy" decoding="async" src="${src}" class="proto-art" style="object-position:${x}% ${y}%;transform:scale(${z});transform-origin:${x}% ${y}%">`;
    if (style === 'frame') return `<div class="idx-cover idx-cover--frame"><div class="idx-cover-sq">${img}</div>${name}${city}${tag}</div>`;
    if (style === 'type') return `<div class="idx-cover idx-cover--type">${img}<span class="idx-cover-big t-heading-3-tucked uppercase">${esc(s.show)}</span>${city}${tag}</div>`;
    return `<div class="idx-cover idx-cover--${style}">${img}${style === 'duo' ? '<span class="idx-cover-tint"></span>' : ''}${name}${city}${tag}</div>`;
  }

  /* ------------------------------------------------------------ render */
  const rowsEl = $('#idx-rows'), cardsEl = $('#idx-cards'), countEl = $('#idx-count');
  const listView = $('#idx-list-view'), gridView = $('#idx-grid-view'), emptyEl = $('#idx-empty');
  const resultsEl = $('#idx-results');
  const PAGE = 32;
  let current = [], shown = 0;

  function renderMore() {
    if (shown >= current.length) return;
    const next = current.slice(shown, shown + PAGE);
    if (state.view === 'list') rowsEl.insertAdjacentHTML('beforeend', next.map((s, k) => row(s, shown + k)).join(''));
    else cardsEl.insertAdjacentHTML('beforeend', next.map(card).join(''));
    shown += next.length;
    window.Proto && window.Proto.syncPlayButtons();
  }
  function render(fade) {
    current = results(); shown = 0;
    rowsEl.innerHTML = ''; cardsEl.innerHTML = '';
    listView.hidden = state.view !== 'list'; gridView.hidden = state.view !== 'grid';
    emptyEl.hidden = current.length > 0;
    countEl.textContent = current.length.toLocaleString('en-US') + ' results';
    renderMore(); renderMore();
    renderChrome();
    writeURL();
    if (fade) { resultsEl.style.opacity = '0.3'; requestAnimationFrame(() => setTimeout(() => resultsEl.style.opacity = '1', 120)); }
  }
  new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) renderMore(); }, { rootMargin: '800px 0px' })
    .observe($('#idx-sentinel'));

  /* ------------------------------------------------------- bar + table head */
  const filterBtn = $('#idx-filter-btn'), barClear = $('#idx-bar-clear'), staffBtn = $('#idx-staff');
  staffBtn.insertAdjacentHTML('afterend', '<button type="button" id="idx-orbit" aria-pressed="false" class="idx-orbit-btn flex items-center gap-1 py-2"><span class="size-6 inline-block" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="5" stroke="currentColor"></circle></svg></span><span class="t-body-small-tucked">Orbit</span></button>');
  const orbitBtn = $('#idx-orbit');
  filterBtn.closest('.sticky').setAttribute('data-proto', 'idx-bar');
  const ARROW_DOWN = '<span class="size-6 inline-block" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M7.96014 10.5L4 5.5H12L7.96014 10.5Z" fill="currentColor"></path></svg></span>';
  const ARROW_UP = '<span class="size-6 inline-block" aria-hidden="true"><svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M7.96014 5.5L4 10.5H12L7.96014 5.5Z" fill="currentColor"></path></svg></span>';

  let renderChrome = function () {
    const n = nFilters(state.filters);
    $('.t-body-small-tucked', filterBtn).textContent = n ? `Filters (${n})` : 'Filter';
    barClear.hidden = !n;
    staffBtn.setAttribute('aria-pressed', String(state.staff));
    $('span', staffBtn).className = 'size-6 inline-block ' + (state.staff ? '[&_svg]:fill-white' : '[&_svg]:fill-none');
    orbitBtn.setAttribute('aria-pressed', String(state.orbit));
    $$('[data-view]').forEach(b => {
      const on = b.dataset.view === state.view;
      b.setAttribute('aria-pressed', String(on));
      b.className = 'flex items-center py-2' + (on ? '' : ' opacity-60');
    });
    $$('[data-sort]').forEach(b => {
      const on = b.dataset.sort === state.sort;
      $('[data-sort-icon]', b).innerHTML = on ? (state.dir === 'desc' ? ARROW_DOWN : ARROW_UP) : '';
      $('.sr-only', b).textContent = on ? `, sorted ${state.dir === 'desc' ? 'descending' : 'ascending'}` : ', sort';
    });
  }
  $$('[data-sort]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.sort;
    if (state.sort === k) state.dir = state.dir === 'desc' ? 'asc' : 'desc';
    else { state.sort = k; state.dir = k === 'date' ? 'desc' : 'asc'; }
    render(true);
  }));
  staffBtn.addEventListener('click', () => { state.staff = !state.staff; render(true); scrollTo(0, 0); });
  orbitBtn.addEventListener('click', () => { state.orbit = !state.orbit; render(true); scrollTo(0, 0); });
  $$('[data-view]').forEach(b => b.addEventListener('click', () => { if (state.view !== b.dataset.view) { state.view = b.dataset.view; render(true); } }));
  barClear.addEventListener('click', () => { state.filters = empty(); render(true); });

  /* --------------------------------------------------------- filter panel */
  const portal = $('#idx-portal'), dialog = $('#idx-dialog');
  const tabs = $$('[role="tab"]', dialog);
  const panels = $$('[role="tabpanel"]', dialog);
  const panelTpl = panels[0].innerHTML;           // input + options list for the "shows" facet
  let pending = empty(), activeTab = 'shows';
  const btnByText = t => $$('button', dialog).filter(b => b.textContent.trim() === t);

  const CHECK = '<span class="size-4 inline-block" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6.01172 12L11.3173 16L17.9883 8" stroke="currentColor"></path></svg></span>';
  const chip = (v, c, on) => `<li><button type="button" aria-pressed="${on}" data-value="${esc(v)}" class="inline-flex items-center gap-1 border border-dark-gray py-1.5 pr-1.5 pl-2.5 text-left transition-opacity ${on ? 'bg-dark-gray text-white' : 'hover:bg-light-gray'}">${on ? CHECK : ''}<span class="flex items-center gap-2"><span class="t-body-small-tucked">${esc(v)}</span><span class="px-1.5 pt-1 pb-0.5 tabular-nums bg-light-gray text-black/70"><span class="sr-only">, </span>${c}<span class="sr-only"> results</span></span></span></button></li>`;

  function renderTabs() {
    tabs.forEach(t => {
      const f = t.id.split('-trigger-')[1], on = f === activeTab, n = pending[f].length;
      t.setAttribute('aria-selected', String(on)); t.setAttribute('data-state', on ? 'active' : 'inactive'); t.tabIndex = on ? 0 : -1;
      const label = t.textContent.replace(/[,\d\s]*selected$/i, '').trim().replace(/,$/, '');
      $('span.flex', t).innerHTML = `<span class="t-body-small-tucked">${label}</span>` +
        (n ? `<span class="px-1.5 pt-1 pb-0.5 tabular-nums bg-black text-white"><span class="sr-only">, </span>${n}<span class="sr-only"> selected</span></span>` : '');
    });
    panels.forEach(p => {
      const f = p.id.split('-content-')[1], on = f === activeTab;
      p.hidden = !on; p.setAttribute('data-state', on ? 'active' : 'inactive');
      if (on && !p.dataset.ready) {
        p.innerHTML = panelTpl.replace(/aria-label="shows"/, `aria-label="${f}"`).replace(/Filter shows/, `Filter ${f}`);
        p.dataset.ready = '1';
        $('input', p).addEventListener('input', () => renderChips(p, f));
      }
      if (on) renderChips(p, f);
    });
  }
  function renderChips(p, f) {
    const q = $('input', p).value.trim().toLowerCase();
    const list = OPTIONS[f].filter(([v]) => !q || v.toLowerCase().includes(q));
    // selected values that aren't in the captured option list still need a chip
    pending[f].forEach(v => { if (!OPTIONS[f].some(o => o[0] === v)) list.unshift([v, 0]); });
    $('ul', p).innerHTML = list.map(([v, c]) => chip(v, c, pending[f].includes(v))).join('');
    $('p[role="status"]', p).textContent = q ? `${list.length} options` : '';
  }
  dialog.addEventListener('click', e => {
    const c = e.target.closest('ul button[data-value]');
    if (c) {
      const v = c.dataset.value, arr = pending[activeTab];
      const i = arr.indexOf(v); i < 0 ? arr.push(v) : arr.splice(i, 1);
      renderTabs(); return;
    }
    const t = e.target.closest('[role="tab"]');
    if (t) { activeTab = t.id.split('-trigger-')[1]; renderTabs(); }
  });
  btnByText('Close filters').forEach(b => b.addEventListener('click', closePanel));
  btnByText('Clear filters').forEach(b => b.addEventListener('click', () => { pending = empty(); renderTabs(); }));
  btnByText('Apply filters').forEach(b => b.addEventListener('click', () => {
    state.filters = JSON.parse(JSON.stringify(pending)); closePanel(); render(true);
  }));

  function openPanel() {
    pending = JSON.parse(JSON.stringify(state.filters));
    portal.hidden = false;
    filterBtn.setAttribute('aria-expanded', 'true'); filterBtn.setAttribute('data-state', 'open');
    dialog.setAttribute('data-state', 'open');
    renderTabs();
    const inp = $('[role="tabpanel"]:not([hidden]) input', dialog); inp && inp.focus({ preventScroll: true });
  }
  function closePanel() {
    portal.hidden = true;
    filterBtn.setAttribute('aria-expanded', 'false'); filterBtn.setAttribute('data-state', 'closed');
    dialog.setAttribute('data-state', 'closed');
  }
  filterBtn.addEventListener('click', () => portal.hidden ? openPanel() : closePanel());
  addEventListener('keydown', e => { if (e.key === 'Escape' && !portal.hidden) closePanel(); });

  render(false);
})();
