/* Artists — A–Z list, Residents toggle, Genres filter. Follows the NYC / Orbit toggle in the nav.
   NYC residents carry the yellow R, Orbit residents the purple R. */
(function () {
  'use strict';
  const O = window.ORBIT, esc = O.esc;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ------------------------------------------------------------- data */
  const LETTERS = (window.NYC_ARTISTS || []).map(([l]) => l);
  const letterOf = n => { const c = n.trim().charAt(0).toUpperCase().normalize('NFD').charAt(0); return /[A-Z]/.test(c) ? c : '#'; };
  // NYC genres come from the sessions captured for the Index (artist names → session genres)
  const nycGenres = {};
  (window.INDEX_DATA || []).forEach(s => {
    const names = String(s.a || s.sub || '').split(/,\s*|\s+&\s+/).map(x => x.trim().toLowerCase()).filter(Boolean);
    const g = String(s.g || '').split(/,\s*/).filter(Boolean);
    names.forEach(n => { (nycGenres[n] = nycGenres[n] || new Set()); g.forEach(x => nycGenres[n].add(x)); });
  });
  const DATA = {
    nyc: (window.NYC_ARTISTS || []).flatMap(([l, items]) => items.map(([n, slug, r]) => ({ n, slug, r, l, g: [...(nycGenres[n.trim().toLowerCase()] || [])], href: `/artists/${slug}` }))),
    orbit: O.ARTISTS.map(a => ({ n: a.n, slug: a.slug, r: a.r, l: letterOf(a.n), g: a.g, href: `/orbit/artists/${a.slug}` })),
  };
  const GENRES = {};
  Object.keys(DATA).forEach(c => {
    const m = new Map();
    DATA[c].forEach(a => a.g.forEach(g => m.set(g, (m.get(g) || 0) + 1)));
    GENRES[c] = [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  });

  /* ------------------------------------------------------------ state */
  const q = new URLSearchParams(location.search);
  const state = {
    channel: q.get('channel') === 'orbit' || q.get('channel') === 'nyc' ? q.get('channel') : (window.Proto ? window.Proto.channel : 'nyc'),
    residents: q.get('residents') === 'true',
    genres: q.getAll('genres[]'),
  };
  function writeURL() {
    const u = new URLSearchParams();
    u.set('channel', state.channel);
    if (state.residents) u.set('residents', 'true');
    state.genres.forEach(g => u.append('genres[]', g));
    history.replaceState(null, '', '?' + u.toString());
  }

  /* ----------------------------------------------------------- render */
  const list = $('#art-list'), emptyMsg = $('#art-empty');
  const TAG = { nyc: 'bg-yellow p-1 text-dark-gray', orbit: 'bg-purple p-1 text-white' };
  const rTag = ch => `<span class="inline-flex"><span class="relative flex ${TAG[ch]}"><span aria-hidden="true" class="t-body-small-tucked" title="${ch === 'orbit' ? 'Orbit resident' : 'Resident'}">R</span><span class="sr-only">${ch === 'orbit' ? 'Orbit resident' : 'Resident'}</span></span></span>`;
  const item = (a, ch) => `<li class="col-span-2"><a class="hover:underline" href="${esc(a.href)}"><span class="mr-2">${esc(a.n)}</span>${a.r ? rTag(ch) : ''}</a></li>`;
  const block = (l, items, ch) => `<div class="px-2 xl:px-3 grid grid-cols-4 gap-2 md:grid-cols-8 xl:grid-cols-12 bg-light-gray pt-6 t-body-small border-t"><div class="col-span-4 md:col-span-2 xl:col-span-4"><h2 class="sticky top-[calc(var(--total-header-height)+24px)]">${l}</h2></div><ul class="col-span-4 grid grid-cols-4 gap-x-4 gap-y-2 md:col-span-6 md:grid-cols-6 xl:col-span-8 xl:grid-cols-8">${items.map(a => item(a, ch)).join('')}</ul></div>`;

  function results() {
    return DATA[state.channel].filter(a => (!state.residents || a.r) && (!state.genres.length || state.genres.some(g => a.g.includes(g))));
  }
  function render() {
    const r = results(), ch = state.channel;
    const groups = LETTERS.map(l => [l, r.filter(a => a.l === l).sort((x, y) => x.n.trim().toLowerCase().localeCompare(y.n.trim().toLowerCase()))]).filter(([, items]) => items.length);
    list.innerHTML = groups.map(([l, items]) => block(l, items, ch)).join('');
    emptyMsg.hidden = r.length > 0;
    // bar chrome
    const rb = $('#art-res');
    rb.setAttribute('aria-pressed', String(state.residents));
    $('span', rb).className = `size-6 inline-block ${state.residents ? '[&_svg]:fill-white' : '[&_svg]:fill-none'}`;
    $('#art-bar-clear').hidden = !state.genres.length;
    $('.t-body-small-tucked', filterBtn).textContent = state.genres.length ? `Filter (${state.genres.length})` : 'Filter';
    writeURL();
  }

  /* --------------------------------------------------------- residents */
  $('#art-res').addEventListener('click', () => { state.residents = !state.residents; render(); });

  /* ------------------------------------------------------------ filter */
  const filterBtn = $('#art-filter-btn'), portal = $('#art-portal'), dialog = $('#art-dialog');
  const panel = $('[role="tabpanel"]', dialog), input = $('input', panel), chips = $('ul', panel);
  const btnByText = t => $$('button', dialog).filter(b => b.textContent.trim() === t);
  let pending = [];
  const CHECK = '<span class="size-4 inline-block" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6.01172 12L11.3173 16L17.9883 8" stroke="currentColor"></path></svg></span>';
  const chip = (v, c, on) => `<li><button type="button" aria-pressed="${on}" data-value="${esc(v)}" class="inline-flex items-center gap-1 border border-dark-gray py-1.5 pr-1.5 pl-2.5 text-left transition-opacity ${on ? 'bg-dark-gray text-white' : 'hover:bg-light-gray'}">${on ? CHECK : ''}<span class="flex items-center gap-2"><span class="t-body-small-tucked">${esc(v)}</span><span class="px-1.5 pt-1 pb-0.5 tabular-nums bg-light-gray text-black/70"><span class="sr-only">, </span>${c}<span class="sr-only"> results</span></span></span></button></li>`;
  function renderChips() {
    const t = input.value.trim().toLowerCase();
    const opts = GENRES[state.channel].filter(([v]) => !t || v.toLowerCase().includes(t));
    pending.forEach(v => { if (!opts.some(o => o[0] === v)) opts.unshift([v, 0]); });
    chips.innerHTML = opts.map(([v, c]) => chip(v, c, pending.includes(v))).join('');
    $('p[role="status"]', panel).textContent = t ? `${opts.length} options` : '';
    const tab = $('[role="tab"] span.flex', dialog);
    tab.innerHTML = '<span class="t-body-small-tucked">Genres</span>' + (pending.length ? `<span class="px-1.5 pt-1 pb-0.5 tabular-nums bg-black text-white"><span class="sr-only">, </span>${pending.length}<span class="sr-only"> selected</span></span>` : '');
  }
  input.addEventListener('input', renderChips);
  chips.addEventListener('click', e => {
    const c = e.target.closest('button[data-value]'); if (!c) return;
    const i = pending.indexOf(c.dataset.value); i < 0 ? pending.push(c.dataset.value) : pending.splice(i, 1);
    renderChips();
  });
  function openPanel() {
    pending = state.genres.slice(); input.value = '';
    portal.hidden = false;
    filterBtn.setAttribute('aria-expanded', 'true'); filterBtn.setAttribute('data-state', 'open');
    dialog.setAttribute('data-state', 'open');
    renderChips(); input.focus({ preventScroll: true });
  }
  function closePanel() {
    portal.hidden = true;
    filterBtn.setAttribute('aria-expanded', 'false'); filterBtn.setAttribute('data-state', 'closed');
    dialog.setAttribute('data-state', 'closed');
  }
  filterBtn.addEventListener('click', () => portal.hidden ? openPanel() : closePanel());
  btnByText('Close filters').forEach(b => b.addEventListener('click', closePanel));
  btnByText('Clear filters').forEach(b => b.addEventListener('click', () => { pending = []; renderChips(); }));
  btnByText('Apply filters').forEach(b => b.addEventListener('click', () => { state.genres = pending.slice(); closePanel(); render(); scrollTo(0, 0); }));
  $('#art-bar-clear').addEventListener('click', () => { state.genres = []; render(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !portal.hidden) closePanel(); });

  /* ----------------------------------------------------------- channel */
  if (window.Proto && window.Proto.channel !== state.channel) window.Proto.setChannel(state.channel);
  document.addEventListener('proto:channel', e => {
    if (e.detail === state.channel) return;
    state.channel = e.detail; state.genres = [];            // genres differ per channel
    if (!portal.hidden) closePanel();
    render(); scrollTo(0, 0);
  });

  render();
})();
