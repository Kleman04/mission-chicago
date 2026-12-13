/* =========================================================
   "When Chicago rides" — popular-times chart.
   Reads assets/data/traffic_2025.json (written by the notebook)
   and draws 24 bars for the selected day and riders.
   ========================================================= */
(function () {
  const root = document.getElementById('traffic');
  if (!root) return;

  const ridersBox = root.querySelector('.traffic-riders');
  const daysBox   = root.querySelector('.traffic-days');
  const barsBox   = root.querySelector('.traffic-bars');
  const readout   = root.querySelector('.traffic-readout');

  const LONG_DAY = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' };
  const RIDERS   = { all: 'all riders', member: 'members', casual: 'casual riders' };
  const fmt = (n) => Math.round(n).toLocaleString('en-US');
  const hourLabel = (h) => `${String(h).padStart(2, '0')}:00–${String((h + 1) % 24).padStart(2, '0')}:00`;

  let data = null;
  let rider = 'all';
  let day = 0;          // the chart opens on Monday (0 = Mon ... 6 = Sun)

  fetch(root.dataset.src)
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((json) => { data = json; start(); })
    .catch(() => { readout.textContent = 'The traffic data could not be loaded.'; });

  function start() {
    // One tab per day
    daysBox.innerHTML = data.days
      .map((d, i) => `<button type="button" data-day="${i}" aria-pressed="${i === day}" aria-label="${LONG_DAY[d]}">${d}</button>`)
      .join('');

    // 24 bars, one per hour
    barsBox.innerHTML = Array.from({ length: 24 }, (_, h) =>
      `<button type="button" class="tbar" data-hour="${h}"><span class="tbar-fill"></span></button>`).join('');

    daysBox.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      day = Number(b.dataset.day); draw();
    });
    ridersBox.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      rider = b.dataset.rider; draw();
    });
    barsBox.addEventListener('mouseover', (e) => { const b = e.target.closest('.tbar'); if (b) describe(Number(b.dataset.hour)); });
    barsBox.addEventListener('focusin', (e) => { const b = e.target.closest('.tbar'); if (b) describe(Number(b.dataset.hour)); });
    barsBox.addEventListener('click', (e) => { const b = e.target.closest('.tbar'); if (b) describe(Number(b.dataset.hour)); });

    draw();
  }

  function draw() {
    const grid = data[rider];
    // Same scale for every day of the week, so days can be compared
    const max = Math.max(...grid.flat());
    const values = grid[day];

    daysBox.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', Number(b.dataset.day) === day));
    ridersBox.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.rider === rider));

    barsBox.querySelectorAll('.tbar').forEach((b) => {
      const h = Number(b.dataset.hour);
      b.querySelector('.tbar-fill').style.height = `${(values[h] / max) * 100}%`;
      b.setAttribute('aria-label', `${LONG_DAY[data.days[day]]} ${hourLabel(h)}: about ${fmt(values[h])} trips by ${RIDERS[rider]}`);
    });

    readout.textContent = 'Point at a bar to see the numbers.';
  }

  function describe(h) {
    const v = data[rider][day][h];
    readout.innerHTML = `<strong>${LONG_DAY[data.days[day]]}, ${hourLabel(h)}</strong>: about ${fmt(v)} trips start, on average, by ${RIDERS[rider]}.`;
  }
})();
