/* ORBIT — The Lot Radio's second channel (prototype content).
   International DJs broadcasting from their own cities. No live camera: every slot is
   represented by the show's photography / artwork instead of video.
   All Orbit shows, hosts and episodes below are placeholder content for design review
   (artwork files supplied by the design team). Times are New York time (ET), like the NYC channel. */
(function () {
  'use strict';

  /* Artworks — three supplied images, art-directed into crops so each show has its own visual. */
  const ART = {
    'cowrie':       { src: 'assets/orbit/deep-field.webp',   pos: '82% 88%', zoom: 1.6 },
    'deep-field':   { src: 'assets/orbit/deep-field.webp',   pos: '50% 40%', zoom: 1 },
    'starburst':    { src: 'assets/orbit/deep-field.webp',   pos: '22% 18%', zoom: 2 },
    'power-lines':  { src: 'assets/orbit/power-lines.webp',  pos: '50% 50%', zoom: 1 },
    'pylon':        { src: 'assets/orbit/power-lines.webp',  pos: '70% 44%', zoom: 2.2 },
    'dust':         { src: 'assets/orbit/power-lines.webp',  pos: '40% 88%', zoom: 1.8 },
    'carry-nation': { src: 'assets/orbit/carry-nation.webp', pos: '50% 50%', zoom: 1.15, light: true },
  };

  const SHOWS = {
    'cowrie-frequencies': { name: 'Cowrie Frequencies', host: 'Kofi Mensah-Lartey', city: 'Accra, Ghana', tz: 'GMT', off: 5, genres: 'Highlife, Afrobeat, Jazz', art: 'cowrie' },
    'deep-field':         { name: 'Deep Field', host: 'Aster Lind', city: 'Stockholm, Sweden', tz: 'CET', off: 6, genres: 'Ambient, Drone, Experimental', art: 'deep-field' },
    'kissa-hours':        { name: 'Kissa Hours', host: 'Yuki Morimoto', city: 'Tokyo, Japan', tz: 'JST', off: 14, genres: 'Jazz, City Pop, Ambient', art: 'starburst' },
    'highway-hours':      { name: 'Highway Hours', host: 'Dani Ortega', city: 'Mexico City, Mexico', tz: 'CST', off: -1, genres: 'Cumbia, Dub, Psychedelic', art: 'power-lines' },
    'high-tension':       { name: 'High Tension', host: 'Nino Kapanadze', city: 'Tbilisi, Georgia', tz: 'GET', off: 9, genres: 'Techno, Industrial, Electro', art: 'pylon' },
    'dust-and-distance':  { name: 'Dust & Distance', host: 'Samira Haddad', city: 'Marrakech, Morocco', tz: 'WET', off: 6, genres: 'Gnawa, Dub, Experimental', art: 'dust' },
    'the-carry-nation-show': { name: 'The Carry Nation Show', host: 'The Carry Nation', city: 'Worldwide', tz: '', off: 0, genres: 'House, Disco', art: 'carry-nation' },
  };
  const title = k => k === 'restream' ? 'Orbit Restream' : (SHOWS[k].host === SHOWS[k].name.replace(/ Show$/, '') ? SHOWS[k].name : `${SHOWS[k].name} with ${SHOWS[k].host}`);

  /* Daily grid (ET). Overnight NYC hours are daytime in Asia / Europe / Africa, so Orbit is live 24/7. */
  const SLOTS = [[0, 2], [2, 4], [4, 6], [6, 8], [8, 12], [12, 14], [14, 16], [16, 18], [18, 20], [20, 24]];
  const ROTATION = [
    // 11.30 (today)
    ['kissa-hours', 'high-tension', 'deep-field', 'dust-and-distance', 'restream', 'highway-hours', 'cowrie-frequencies', 'the-carry-nation-show', 'restream', 'restream'],
    ['high-tension', 'deep-field', 'dust-and-distance', 'cowrie-frequencies', 'restream', 'highway-hours', 'the-carry-nation-show', 'restream', 'kissa-hours', 'restream'],
    ['kissa-hours', 'restream', 'deep-field', 'dust-and-distance', 'cowrie-frequencies', 'restream', 'highway-hours', 'restream', 'restream', 'kissa-hours'],
    ['restream', 'high-tension', 'restream', 'deep-field', 'dust-and-distance', 'highway-hours', 'cowrie-frequencies', 'the-carry-nation-show', 'restream', 'restream'],
    ['kissa-hours', 'high-tension', 'deep-field', 'restream', 'cowrie-frequencies', 'highway-hours', 'restream', 'the-carry-nation-show', 'restream', 'kissa-hours'],
    ['restream', 'high-tension', 'dust-and-distance', 'deep-field', 'restream', 'highway-hours', 'cowrie-frequencies', 'restream', 'the-carry-nation-show', 'restream'],
    ['kissa-hours', 'restream', 'deep-field', 'dust-and-distance', 'cowrie-frequencies', 'restream', 'highway-hours', 'restream', 'restream', 'restream'],
  ];
  const ampm = h => { h = h % 24; return (h % 12 || 12) + (h < 12 ? 'am' : 'pm'); };
  const localTime = (k, h) => { const s = SHOWS[k]; if (!s || !s.tz) return ''; return ampm(((h + s.off) % 24 + 24) % 24) + ' ' + s.tz; };

  function day(i) {
    return SLOTS.map(([a, b], n) => {
      const k = ROTATION[i][n], s = SHOWS[k];
      return {
        key: k, from: ampm(a), to: ampm(b), start: a, end: b,
        title: title(k),
        meta: s ? `${s.city} — ${s.genres}` : '',
        local: s ? localTime(k, a) : '',
        href: s ? `/orbit/shows/${k}` : '',
        art: s ? s.art : null,
      };
    });
  }
  const NOW_HOUR = 14; // matches the NYC capture: 2pm ET on 11.30.2026
  const TODAY = day(0);
  const NOW = TODAY.find(s => NOW_HOUR >= s.start && NOW_HOUR < s.end);

  const WEEK = ['Tue|sday|12.01.2026', 'Wed|nesday|12.02.2026', 'Thu|rsday|12.03.2026', 'Fri|day|12.04.2026', 'Sat|urday|12.05.2026', 'Sun|day|12.06.2026']
    .map((d, i) => { const [a, b, date] = d.split('|'); return { short: a, rest: b, date, slots: day(i + 1) }; });

  /* Archive for the Index: past episodes Nov 1–30 (one session per non-restream slot, last 30 days). */
  const ARCHIVE = [];
  const GUESTS = {
    'cowrie-frequencies': ['Efua Boateng', 'DJ Nana Kwame', 'Akosua Tetteh'],
    'deep-field': ['Ilse Vik', 'Mattias Ödman'],
    'kissa-hours': ['Rin Takeda', 'Sora Ito', 'Mei Kanazawa'],
    'highway-hours': ['Lucía Bravo', 'Sonido Árido'],
    'high-tension': ['Levan G.', 'Tamar Beridze'],
    'dust-and-distance': ['Youssef Amrani', 'Leila Benali'],
  };
  const fakeStaff = new Set(['cowrie-frequencies|11.30', 'deep-field|11.27', 'the-carry-nation-show|11.21', 'kissa-hours|11.18', 'high-tension|11.12', 'dust-and-distance|11.06']);
  for (let d = 30; d >= 1; d--) {
    const rot = ROTATION[(30 - d) % ROTATION.length];
    SLOTS.slice().reverse().forEach(([a], n) => {
      const k = rot[SLOTS.length - 1 - n];
      if (k === 'restream') return;
      if (d === 30 && a >= NOW_HOUR) return;          // not aired yet / on air now
      if ((d + a) % 3 === 0) return;                   // thin it out a little
      const s = SHOWS[k], dd = String(d).padStart(2, '0');
      const g = GUESTS[k] && (d % 4 === 1) ? GUESTS[k][d % GUESTS[k].length] : null;   // some episodes feature a guest
      ARCHIVE.push({
        ch: 'orbit', h: `/orbit/shows/${k}/2026-11-${dd}-${String(a).padStart(2, '0')}00`,
        t: g ? `${s.name} invites ${g}` : title(k), sub: s.host, d: `11.${dd}.2026`, a: g ? `${s.host}, ${g}` : s.host, l: s.city, g: s.genres, gc: s.genres,
        show: s.name, staff: fakeStaff.has(`${k}|11.${dd}`), art: s.art, img: '', th: [],
      });
    });
  }

  /* Artists: show hosts are Orbit residents (purple R); guests appear on the shows. All placeholder names. */
  const slugify = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const EXTRA_GUESTS = {
    'cowrie-frequencies': ['Bilal Okafor', 'Zola Mbeki', 'Ama Serwaa'],
    'deep-field': ['Oskar Lund', 'Wren Achterberg', 'Fen Liang'],
    'kissa-hours': ['Daisuke Ono', 'Joon Park', 'Rui Okada'],
    'highway-hours': ['Paz Herrera', 'Hugo Varela', 'Valentina Ruiz'],
    'high-tension': ['Elif Sarı', 'Lior Ben-Ami', 'Kaspars Ozols'],
    'dust-and-distance': ['Noor Qasim', 'Inès Moreau', 'Mateus Coelho'],
    'the-carry-nation-show': ['Chiara Vento', 'Ana Paula Reis'],
  };
  const ARTISTS = [];
  Object.entries(SHOWS).forEach(([k, s]) => {
    ARTISTS.push({ n: s.host, slug: slugify(s.host), r: 1, g: s.genres.split(', '), show: k, art: s.art });
    (GUESTS[k] || []).concat(EXTRA_GUESTS[k] || []).forEach(n => ARTISTS.push({ n, slug: slugify(n), r: 0, g: s.genres.split(', '), show: k, art: s.art }));
  });
  const RESIDENTS = ARTISTS.filter(a => a.r);

  /* ------------------------------------------------------------------ helpers */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // <img> art-directed into its frame (frame must be position:relative|absolute + overflow hidden)
  function artImg(key, extra = '') {
    const a = ART[key]; if (!a) return '';
    return `<img alt="" loading="lazy" decoding="async" src="${a.src}" class="proto-art" style="object-position:${a.pos};transform:scale(${a.zoom});transform-origin:${a.pos};${extra}">`;
  }

  // NYC / Orbit segmented toggle (theme: 'light' on white/grey, 'dark' on dark-gray/black)
  function toggle(value, theme, id) {
    const b = (v, label) => `<button type="button" role="radio" data-ch="${v}" aria-checked="${value === v}"><span class="t-body-small-tucked">${label}</span></button>`;
    return `<div role="radiogroup" aria-label="Channel" class="proto-ch proto-ch--${theme}"${id ? ` id="${id}"` : ''}>${b('nyc', 'NYC')}${b('orbit', 'Orbit')}</div>`;
  }
  function setToggle(el, value) { el.querySelectorAll('[data-ch]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.ch === value))); }

  const PLAY = '<span class="size-6 inline-block" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16 12L9 7V17L16 12Z" stroke="currentColor"></path></svg></span>';
  const HEART = '<path d="M6 9.9486C6 8.04399 7.54399 6.5 9.4486 6.5V6.5C10.3174 6.5 11.1541 6.8279 11.7916 7.41815L12 7.61111L12.2084 7.41815C12.8459 6.8279 13.6826 6.5 14.5514 6.5V6.5C16.456 6.5 18 8.04399 18 9.9486V10.289C18 11.3444 17.5597 12.3521 16.7853 13.0692L12 17.5L7.21472 13.0692C6.44025 12.3521 6 11.3444 6 10.289V9.9486Z" stroke="currentColor"></path>';

  // Lineup / calendar row — same markup as the NYC lineup rows on the site
  function lineupRow(s, opts = {}) {
    const live = opts.live, playable = opts.playable && s.href;
    const titleHTML = s.href ? `<a class="hover:underline" href="${esc(s.href)}"><span class="t-body-small-tucked">${esc(s.title)}</span></a>` : esc(s.title);
    const play = playable ? `<button type="button" aria-label="Play ${esc(s.title)}" class="mr-2 size-6 transition-opacity hover:opacity-60"><div class="flex items-center justify-center [&amp;_svg]:fill-current" style="opacity: 1;">${PLAY}</div></button>` : '';
    const save = playable ? `<div class="absolute top-0 right-0"><div class="relative size-6"><div class="absolute inset-0 flex items-center justify-center"><button type="button" aria-pressed="false" data-state="off" aria-label="Save ${esc(s.title)}" class="group absolute inset-0 flex items-center justify-center data-[state=on]:[&amp;_svg]:fill-current"><span class="size-6 inline-block group-hover:opacity-70 group-hover:[&amp;_svg]:fill-current group-focus-visible:[&amp;_svg]:fill-current" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">${HEART}</svg></span></button></div></div></div>` : '';
    const meta = s.meta ? `${esc(s.meta)}${s.local ? `<span class="opacity-60"> · ${esc(s.local)}</span>` : ''}` : '';
    return `<li${live ? ' aria-current="true"' : ''}><div class="grid grid-cols-[minmax(100px,1fr)_1fr_1fr_1fr] gap-2 md:grid-cols-8 xl:grid-cols-12 px-2 xl:px-3 relative min-h-6 items-start"><div class="col-span-1 flex flex-wrap items-center gap-2 md:col-span-2">${live ? '<span aria-hidden="true" class="inline-block size-1.5 animate-pulse rounded-full bg-[#FF6B6D] motion-reduce:animate-none"></span><span class="sr-only">Live now:</span>' : ''}<span class="t-body-small-tucked"><time>${s.from}</time> <span aria-hidden="true">—</span><span class="sr-only">to</span> <time class="inline-block min-w-8">${s.to}</time></span></div><div class="col-span-3 md:col-span-6 xl:col-span-10 grid grid-cols-4 gap-2 xl:grid-cols-10"><div class="col-span-3 flex items-center md:col-span-2 xl:col-span-4"><div class="flex shrink-0 items-center xl:mr-2 xl:size-6">${play}</div><div>${titleHTML}</div></div><div class="col-span-4 flex justify-between gap-4 md:col-span-2 xl:col-span-6 xl:col-start-6"><span class="t-body-small-tucked truncate opacity-80" title="${esc(s.meta)}">${meta}</span>${save}</div></div></div></li>`;
  }
  function todayRows(slots) {
    return slots.map(s => lineupRow(s, { live: s === NOW, playable: s.end <= NOW_HOUR && s.key !== 'restream' })).join('');
  }

  /* channel preference shared across pages (prototype convenience) */
  function getChannel() { const u = new URLSearchParams(location.search).get('channel'); if (u === 'nyc' || u === 'orbit') return u; try { return sessionStorage.getItem('lot-channel') || 'nyc'; } catch (e) { return 'nyc'; } }
  function saveChannel(c) { try { sessionStorage.setItem('lot-channel', c); } catch (e) {} }

  window.ORBIT = { ART, SHOWS, TODAY, NOW, NOW_HOUR, WEEK, ARCHIVE, ARTISTS, RESIDENTS, artImg, toggle, setToggle, lineupRow, todayRows, getChannel, saveChannel, esc };
})();
