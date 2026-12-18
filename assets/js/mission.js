/* =========================================================
   Missions — scrollytelling funnels.
   Works for every <section class="mission" data-src="...json">.
   Each .step block tells which view to show (data-view) and how
   many clues are revealed (data-step, from 0). When a block
   reaches the middle of the screen, the funnel updates.
   Optional fields of a step in the JSON: "unit" (e.g. "pairs",
   when the step counts something else than trips) and "scope"
   ("afternoon" or "game day": the count is for a typical afternoon
   or a typical game day).
   ========================================================= */
(function () {
  const fmt = (n) => Number(n).toLocaleString('en-US');
  const isBelow10 = (c) => typeof c === 'string';          // "<10" is written as text in the JSON
  const SCOPE = { afternoon: 'Typical afternoon', 'game day': 'Typical game day' };   // tag shown before the clue of a scoped step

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

      // Optional extra: the grid of mornings (A), afternoons (B) or game days (C), already drawn, only shown here
      const extra = step.dataset.extra || '';
      mornings.classList.toggle('is-visible',
        (extra === 'per-morning' && !!view.per_morning)
        || (extra === 'per-afternoon' && !!view.per_afternoon)
        || (extra === 'per-game' && !!view.per_game));
    }

    // Draw the grid once, invisible, so the card keeps the same height when it appears
    function prepareMornings() {
      const view = Object.values(data.views).find((v) => v.per_morning || v.per_afternoon || v.per_game);
      if (!view) return;
      if (view.per_morning) drawMornings(view.per_morning);
      else if (view.per_afternoon) drawAfternoons(view.per_afternoon);
      else drawGames(view.per_game);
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

        // A unit other than trips is written after the count ("158 pairs", "< 10 pairs")
        const unit = row.unit ? ` ${escapeHtml(row.unit)}` : '';
        const count = notNeeded ? 'Not needed'
          : isBelow10(row.count) ? (row.unit ? `&lt; 10${unit}` : 'k &lt; 10')
          : fmt(row.count) + unit;
        const tag = (row.type === 'lead' ? '<span class="fl-tag">Lead</span>' : '')
          + (row.type !== 'lead' && (row.tag || row.scope) ? `<span class="fl-tag fl-scope">${escapeHtml(row.tag || SCOPE[row.scope] || row.scope)}</span>` : '');   // "tag" replaces the scope label (Mission B: New evidence); a lead shows only its Lead tag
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

    // One square per game day: red when fewer than 10 trips match, teal when 10 or more.
    // Drawn only if the counts are published (not "<10").
    function drawGames(g) {
      if ([g.game_days, g.game_days_below_10].some((c) => typeof c !== 'number')) return;
      mornings.querySelector('.mornings-title').innerHTML =
        `${fmt(g.game_days)} Cubs game days: on <strong>${fmt(g.game_days_below_10)}</strong>, fewer than 10 trips match.`;
      mornings.querySelector('.mornings-grid').innerHTML = Array.from({ length: g.game_days }, (_, i) =>
        `<span class="${i < g.game_days_below_10 ? 'mk-one' : 'mk-many'}"></span>`).join('');
    }

    // One square per weekend afternoon: red when fewer than 10 pairs match, teal when 10 or more,
    // empty when no pair at all. Drawn only if the counts are published (not "<10").
    function drawAfternoons(a) {
      const counts = [a.pairs, a.afternoons, a.weekend_afternoons, a.afternoons_below_10];
      if (counts.some((c) => typeof c !== 'number')) return;
      mornings.querySelector('.mornings-title').innerHTML =
        `${fmt(a.pairs)} pairs over ${fmt(a.afternoons)} of ${fmt(a.weekend_afternoons)} weekend afternoons: ` +
        `on <strong>${fmt(a.afternoons_below_10)}</strong> afternoons, fewer than 10 pairs match.`;
      mornings.querySelector('.mornings-grid').innerHTML = Array.from({ length: a.weekend_afternoons }, (_, i) =>
        `<span class="${i < a.afternoons_below_10 ? 'mk-one' : i < a.afternoons ? 'mk-many' : 'mk-none'}"></span>`).join('');
    }

    function escapeHtml(text) {
      return String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }
  });
})();
