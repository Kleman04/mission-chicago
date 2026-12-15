/* =========================================================
   Missions — scrollytelling funnels.
   Works for every <section class="mission" data-src="...json">.
   Each .step block tells which view to show (data-view) and how
   many clues are revealed (data-step, from 0). When a block
   reaches the middle of the screen, the funnel updates.
   ========================================================= */
(function () {
  const fmt = (n) => Number(n).toLocaleString('en-US');
  const isBelow10 = (c) => typeof c === 'string';          // "<10" is written as text in the JSON

  document.querySelectorAll('.mission[data-src]').forEach((section) => {
    const list     = section.querySelector('.funnel-live');
    const yearEl   = section.querySelector('.funnel-year');
    const stampEl  = section.querySelector('.funnel-stamp');
    const mornings = section.querySelector('.mornings');
    const steps    = [...section.querySelectorAll('.step')];
    let data = null;

    fetch(section.dataset.src)
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then((json) => { data = json; prepareMornings(); watch(); show(steps[0]); })
      .catch(() => { list.innerHTML = '<li class="funnel-error">The mission data could not be loaded.</li>'; });

    // Update the funnel when a text block crosses a line across the screen:
    // the middle on a computer; lower down on a phone, where the funnel covers the top
    function watch() {
      const phone = window.matchMedia('(max-width: 860px)').matches;
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) show(e.target); });
      }, { rootMargin: phone ? '-72% 0px -27% 0px' : '-45% 0px -45% 0px' });
      steps.forEach((s) => observer.observe(s));
    }

    function show(step) {
      steps.forEach((s) => s.classList.toggle('is-active', s === step));
      const view = data.views[step.dataset.view];
      if (!view) return;
      const last = Math.min(Number(step.dataset.step), view.steps.length - 1);
      draw(step.dataset.view, view.steps, last);

      // Stamp: located / lost
      const stamp = step.dataset.stamp || '';
      stampEl.textContent = stamp ? (stamp === 'located' ? 'Located' : 'Lost') : '';
      stampEl.className = 'funnel-stamp' + (stamp ? ` is-${stamp}` : '');

      // Optional extra: the mornings grid (already drawn, only shown here)
      mornings.classList.toggle('is-visible', step.dataset.extra === 'per-morning' && !!view.per_morning);
    }

    // Draw the mornings grid once, invisible, so the card keeps the same height when it appears
    function prepareMornings() {
      const view = Object.values(data.views).find((v) => v.per_morning);
      if (view) drawMornings(view.per_morning);
    }

    function draw(year, rows, last) {
      yearEl.textContent = `Trip records, ${year}`;
      const first = rows[0].count;
      let located = false;
      let prevWidth = 100;

      list.innerHTML = rows.map((row, i) => {
        // Once the crowd falls below 10, the next clues are not needed
        const notNeeded = located || row.type === 'not_needed';
        if (isBelow10(row.count)) located = true;

        let width;
        if (isBelow10(row.count)) width = 4;
        else width = Math.max(2, (Math.log10(row.count) / Math.log10(first)) * 100);
        if (row.type === 'unavailable') width = prevWidth;
        prevWidth = width;

        const classes = ['fl-row', `fl-${notNeeded ? 'not_needed' : row.type}`];
        if (i > last) classes.push('is-hidden');
        if (i === last) classes.push('is-current');
        if (isBelow10(row.count) && !notNeeded) classes.push('is-found');

        const count = notNeeded ? 'Not needed' : isBelow10(row.count) ? 'k &lt; 10' : fmt(row.count);
        const tag = row.type === 'lead' ? '<span class="fl-tag">Lead</span>' : '';
        return `<li class="${classes.join(' ')}">
          <span class="fl-label">${tag}${escapeHtml(row.clue)}</span>
          <span class="fl-num">${count}</span>
          <span class="fl-bar"><span style="width:${i >= last ? 0 : width}%" data-w="${i > last ? 0 : width}"></span></span>
        </li>`;
      }).join('');

      // The newest bar grows from zero, so the reader sees the crowd shrink
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const bar = list.querySelector('.is-current .fl-bar span');
        if (bar) bar.style.width = `${bar.dataset.w}%`;
      }));
    }

    // One square per morning: red when a single trip matches
    function drawMornings(m) {
      mornings.querySelector('.mornings-title').innerHTML =
        `${fmt(m.trips)} trips over ${fmt(m.mornings)} mornings: on <strong>${fmt(m.single_trip_mornings)}</strong>, only one trip matches.`;
      mornings.querySelector('.mornings-grid').innerHTML = Array.from({ length: m.mornings }, (_, i) =>
        `<span class="${i < m.single_trip_mornings ? 'mk-one' : 'mk-many'}"></span>`).join('');
    }

    function escapeHtml(text) {
      return String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }
  });
})();
