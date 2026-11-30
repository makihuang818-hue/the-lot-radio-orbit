/* Calendar — today + the next six days as an accordion (one open at a time). Follows the NYC / Orbit toggle in the nav. */
(function () {
  'use strict';
  const O = window.ORBIT, $ = (s, r = document) => r.querySelector(s);
  const esc = O.esc;

  const q = new URLSearchParams(location.search);
  let ch = q.get('channel') === 'orbit' || q.get('channel') === 'nyc' ? q.get('channel') : (window.Proto ? window.Proto.channel : 'nyc');

  const CHEVRON = '<div class="[&amp;_svg]:size-[36px] xl:[&amp;_svg]:size-[66px]"><span class="inline-block group-data-[state=open]:rotate-180" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M17.5 9.5L12 15.5L6.5 9.5" stroke="currentColor"></path></svg></span></div>';

  // NYC week (captured from the site) → same row shape as Orbit slots
  const NYC = (window.NYC_WEEK || []).map(([label, rows]) => {
    const [dname, date] = label.split(' ');
    const cap = dname.charAt(0) + dname.slice(1).toLowerCase();
    return { short: cap.slice(0, 3), rest: cap.slice(3), date, slots: rows.map(([from, to, title, genres]) => ({ from, to, title, meta: genres })) };
  });

  function item(day, i) {
    const id = `cal-${i}`;
    return `<div data-state="closed" data-orientation="vertical" class="border-b py-4 data-[state=open]:border-dark-gray"><h2 data-orientation="vertical" data-state="closed"><button type="button" aria-controls="${id}-c" aria-expanded="false" data-state="closed" data-orientation="vertical" id="${id}" class="px-2 xl:px-3 group flex w-full items-center justify-between"><span class="h-[36px] t-heading-2 uppercase xl:h-[66px]"><span><span>${day.short}</span><span class="hidden xl:inline">${day.rest}</span></span> <span class="opacity-60">${day.date}</span></span>${CHEVRON}</button></h2><div data-state="closed" id="${id}-c" hidden role="region" aria-labelledby="${id}" data-orientation="vertical" class="py-8 xl:py-[60px]"><ul class="flex flex-col gap-4 t-body-small">${day.slots.map(s => O.lineupRow(s)).join('')}</ul></div></div>`;
  }

  const days = $('#cal-days');
  $('#cal-today-orbit').innerHTML = O.todayRows(O.TODAY);

  function render() {
    $('#cal-today-nyc').hidden = ch !== 'nyc';
    $('#cal-today-orbit').hidden = ch !== 'orbit';
    days.innerHTML = (ch === 'orbit' ? O.WEEK : NYC).map(item).join('');
    const u = new URL(location.href); u.searchParams.set('channel', ch); history.replaceState(null, '', u);
    window.Proto && window.Proto.syncPlayButtons();
  }

  // accordion: type="single", collapsible
  days.addEventListener('click', e => {
    const b = e.target.closest('h2 button'); if (!b) return;
    const open = b.getAttribute('aria-expanded') !== 'true';
    days.querySelectorAll(':scope > div').forEach(it => set(it, false));
    if (open) set(b.closest('[data-orientation="vertical"].border-b'), true);
  });
  function set(it, on) {
    const st = on ? 'open' : 'closed';
    it.dataset.state = st;
    it.querySelectorAll('h2, h2 button, [role="region"]').forEach(n => n.setAttribute('data-state', st));
    it.querySelector('h2 button').setAttribute('aria-expanded', String(on));
    it.querySelector('[role="region"]').hidden = !on;
  }

  if (window.Proto && window.Proto.channel !== ch) window.Proto.setChannel(ch);   // ?channel= link switches the site
  document.addEventListener('proto:channel', e => { if (e.detail !== ch) { ch = e.detail; render(); } });
  render();
})();
