/* Calendar — today + the next six days as an accordion (one open at a time).
   A switch under the date picks the schedule: The Lot or Orbit.
   It only changes the calendar; whatever is playing keeps playing.
   Phones get the same switch as full-width tabs.
   URL: ?channel=orbit opens on Orbit. */
(function () {
  'use strict';
  const O = window.ORBIT, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const q = new URLSearchParams(location.search);
  let view = q.get('channel') === 'orbit' ? 'orbit' : 'nyc';

  const CHEVRON = '<div class="[&amp;_svg]:size-[36px] xl:[&amp;_svg]:size-[66px]"><span class="inline-block group-data-[state=open]:rotate-180" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M17.5 9.5L12 15.5L6.5 9.5" stroke="currentColor"></path></svg></span></div>';

  // NYC week (captured from the site) → same row shape as Orbit slots
  const NYC = (window.NYC_WEEK || []).map(([label, rows]) => {
    const [dname, date] = label.split(' ');
    const cap = dname.charAt(0) + dname.slice(1).toLowerCase();
    return { short: cap.slice(0, 3), rest: cap.slice(3), date, slots: rows.map(([from, to, title, genres]) => ({ from, to, title, meta: genres })) };
  });
  const ORB = O.WEEK;

  const list = slots => `<ul class="flex flex-col gap-4 t-body-small">${slots.map(s => O.lineupRow(s)).join('')}</ul>`;
  function item(i, v) {
    const day = NYC[i] || ORB[i], id = `cal-${i}`, open = i === openIndex, st = open ? 'open' : 'closed';
    return `<div data-state="${st}" data-orientation="vertical" class="border-b py-4 data-[state=open]:border-dark-gray"><h2 data-orientation="vertical" data-state="${st}"><button type="button" aria-controls="${id}-c" aria-expanded="${open}" data-state="${st}" data-orientation="vertical" id="${id}" class="px-2 xl:px-3 group flex w-full items-center justify-between"><span class="h-[36px] t-heading-2 uppercase xl:h-[66px]"><span><span>${day.short}</span><span class="hidden xl:inline">${day.rest}</span></span> <span class="opacity-60">${day.date}</span></span>${CHEVRON}</button></h2><div data-state="${st}" id="${id}-c" ${open ? '' : 'hidden'} role="region" aria-labelledby="${id}" data-orientation="vertical" class="py-8 xl:py-[60px]">${list((v === 'orbit' ? ORB : NYC)[i].slots)}</div></div>`;
  }

  // the switch: same look as the site's segmented controls; full-width tabs on phones
  const tog = $('#cal-toggle'), days = $('#cal-days'), today = $('#cal-today');
  const opt = (v, label) => `<button type="button" role="radio" data-view="${v}" aria-checked="false"><span class="t-body-small-tucked">${label}</span></button>`;
  tog.innerHTML = `<div role="radiogroup" aria-label="Schedule" class="proto-ch proto-ch--dark cal-switch">${opt('nyc', 'The Lot')}${opt('orbit', 'Orbit')}</div>`;
  $('#cal-today-orbit').innerHTML = O.todayRows(O.TODAY);

  let openIndex = -1;
  function render() {
    $$('[data-view]', tog).forEach(b => b.setAttribute('aria-checked', String(b.dataset.view === view)));
    today.dataset.view = view;
    days.innerHTML = NYC.map((_, i) => item(i, view)).join('');
    const u = new URL(location.href);
    u.searchParams.delete('view');
    view === 'orbit' ? u.searchParams.set('channel', 'orbit') : u.searchParams.delete('channel');
    history.replaceState(null, '', u);
    window.Proto && window.Proto.syncPlayButtons();
  }

  // accordion: type="single", collapsible (the open day stays open when the view changes)
  days.addEventListener('click', e => {
    const b = e.target.closest('h2 button'); if (!b) return;
    const i = Number(b.id.split('-')[1]);
    openIndex = openIndex === i ? -1 : i;
    $$(':scope > div', days).forEach((it, k) => set(it, k === openIndex));
  });
  function set(it, on) {
    const st = on ? 'open' : 'closed';
    it.dataset.state = st;
    it.querySelectorAll('h2, h2 button, [role="region"]').forEach(n => n.setAttribute('data-state', st));
    it.querySelector('h2 button').setAttribute('aria-expanded', String(on));
    it.querySelector('[role="region"]').hidden = !on;
  }

  tog.addEventListener('click', e => { const b = e.target.closest('[data-view]'); if (b && b.dataset.view !== view) { view = b.dataset.view; render(); } });
  render();
})();
