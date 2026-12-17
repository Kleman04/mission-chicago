/* =========================================================
   Mission charts — small charts placed inside the text of a mission.
   A mission <section> gives its chart data with data-charts="...json".
   Each chart is a <figure class="mchart" data-chart="KEY">, where KEY is
   a key of that JSON (e.g. "rain"). The text around the chart (title,
   note) is written in the HTML; this file only draws the plot.
   The JSON holds proportions (0.101); they are shown as percentages.
   ========================================================= */
(function () {
  const C = {
    ink: '#1E1B18', soft: '#4A4239', grey: '#8C8273', grid: '#E6DAC4',
    teal: '#2F6F73', tealDark: '#123B3E', tealLight: '#7FB7B4', mustard: '#D9A21B', red: '#D7472E',
  };
  const pct = (v, d = 0) => `${(v * 100).toFixed(d)}%`;
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  document.querySelectorAll('.mission[data-charts]').forEach((section) => {
    const figures = [...section.querySelectorAll('.mchart[data-chart]')];
    if (!figures.length) return;

    fetch(section.dataset.charts)
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then((data) => figures.forEach((fig) => {
        const draw = DRAW[fig.dataset.chart];
        const plot = fig.querySelector('.mchart-plot');
        if (!draw || !plot || !(fig.dataset.chart in data)) return;
        const render = () => { plot.innerHTML = draw(data[fig.dataset.chart], plot.clientWidth); };
        render();
        new ResizeObserver(render).observe(plot);     // redraw when the width changes (phone rotated, window resized)
      }))
      .catch(() => figures.forEach((fig) => {
        const plot = fig.querySelector('.mchart-plot');
        if (plot) plot.textContent = 'The chart data could not be loaded.';
      }));
  });

  // ---------- A line chart in SVG, drawn at the real width of its box ----------
  function lineChart({ width, xs, series, xLabel, yMax, yStep, xTicks, bands = [], marks = [], vline = null }) {
    const W = Math.max(260, width);
    const H = W < 420 ? 190 : 230;
    const m = { l: 38, r: 12, t: 22, b: 26 };
    const iw = W - m.l - m.r; const ih = H - m.t - m.b;
    const x = (v) => m.l + ((v - xs[0]) / (xs[xs.length - 1] - xs[0])) * iw;
    const y = (v) => m.t + ih - (v / yMax) * ih;
    const font = W < 420 ? 10 : 11;
    let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-hidden="true" style="font-family:'Courier Prime',monospace;font-size:${font}px">`;

    // shaded bands (e.g. night hours, her train)
    bands.forEach((b) => {
      s += `<rect x="${x(b.from)}" y="${m.t}" width="${x(b.to) - x(b.from)}" height="${ih}" fill="${b.fill}" opacity="${b.opacity || 1}"/>`;
      if (b.label) s += `<text x="${(x(b.from) + x(b.to)) / 2}" y="${m.t - 6}" text-anchor="middle" fill="${b.text || C.soft}">${esc(b.label)}</text>`;
    });
    // horizontal gridlines and y labels
    for (let v = 0; v <= yMax + 1e-9; v += yStep) {
      s += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}" stroke="${C.grid}" stroke-width="1"/>`;
      s += `<text x="${m.l - 6}" y="${y(v) + 4}" text-anchor="end" fill="${C.soft}">${pct(v)}</text>`;
    }
    // x ticks
    xTicks.forEach((t) => {
      s += `<text x="${x(t)}" y="${H - 8}" text-anchor="middle" fill="${C.soft}">${esc(xLabel(t))}</text>`;
    });
    // vertical marker (e.g. the change of data format)
    if (vline) {
      s += `<line x1="${x(vline.at)}" x2="${x(vline.at)}" y1="${m.t}" y2="${m.t + ih}" stroke="${C.ink}" stroke-width="1.5" stroke-dasharray="4 3"/>`;
      s += `<text x="${x(vline.at) + 5}" y="${m.t + 10}" fill="${C.ink}">${esc(vline.label)}</text>`;
    }
    // the lines
    series.forEach((se) => {
      const pts = xs.map((xv, i) => `${x(xv).toFixed(1)},${y(se.values[i]).toFixed(1)}`).join(' ');
      s += `<polyline points="${pts}" fill="none" stroke="${se.color}" stroke-width="${se.width || 2.5}" stroke-dasharray="${se.dash || ''}" stroke-linejoin="round" stroke-linecap="round"/>`;
      if (se.dots) xs.forEach((xv, i) => { s += `<circle cx="${x(xv)}" cy="${y(se.values[i])}" r="3" fill="${se.color}"/>`; });
    });
    // labelled points
    marks.forEach((mk) => {
      s += `<circle cx="${x(mk.x)}" cy="${y(mk.y)}" r="4.5" fill="${mk.color}" stroke="#FBF6EC" stroke-width="1.5"/>`;
      s += `<text x="${x(mk.x) + (mk.dx || 0)}" y="${y(mk.y) + (mk.dy || -9)}" text-anchor="${mk.anchor || 'middle'}" fill="${mk.color}" font-weight="700">${esc(mk.text)}</text>`;
    });
    return s + '</svg>';
  }

  const legend = (items) => `<div class="mchart-legend">${items.map((it) =>
    `<span><i style="background:${it.dash ? 'transparent' : it.color};border-top:${it.dash ? `3px dashed ${it.color}` : '0'}"></i>${esc(it.label)}</span>`).join('')}</div>`;

  // ---------- The four charts ----------
  const DRAW = {

    // 1. Share of trips that belong to a routine, each year: observed vs chance
    traceable_by_year(rows, width) {
      const xs = rows.map((r) => r.year);
      const at = (yr) => rows.find((r) => r.year === yr);
      const y19 = at(2019); const y25 = at(2025);
      const marks = [];
      if (y19) marks.push({ x: 2019, y: y19.observed, text: pct(y19.observed, 1), color: C.teal, dy: -10 });
      if (y25) marks.push({ x: 2025, y: y25.observed, text: pct(y25.observed, 1), color: C.teal, anchor: 'end', dx: -6, dy: -10 });
      return legend([{ label: 'Observed', color: C.teal }, { label: 'By chance', color: C.grey, dash: true }])
        + lineChart({
          width, xs, yMax: 0.2, yStep: 0.05,
          xTicks: width < 420 ? [2013, 2016, 2019, 2022, 2025] : xs.filter((v) => v % 2 === 1),
          xLabel: (v) => String(v),
          vline: { at: 2019.5, label: 'New data format' },
          series: [
            { values: rows.map((r) => r.chance), color: C.grey, dash: '5 4', width: 2 },
            { values: rows.map((r) => r.observed), color: C.teal, dots: true },
          ],
          marks,
        });
    },

    // 2. Share of unique trips, by what the observer knows: 2019 members vs 2025 all riders
    uniqueness(u, width) {
      const a = u['2019_members'] || []; const b = u['2025_all'] || [];
      const LABELS = {
        'station + date': 'Station + date',
        'station + date + hour': '+ hour',
        'station + date + hour + gender + birth year': '+ gender + birth year',
      };
      const rows = a.map((r) => {
        const other = b.find((o) => o.knowledge === r.knowledge);
        return { label: LABELS[r.knowledge] || r.knowledge, v19: r.unique_share, v25: other ? other.unique_share : null };
      });
      const bar = (v, cls) => (v === null
        ? `<span class="mc-bar mc-gone"><span>Not published since 2020</span></span>`
        : `<span class="mc-bar ${cls}"><span style="width:${Math.max(v * 78, 0.8)}%"></span><b>${pct(v, v < 0.1 ? 1 : 0)}</b></span>`);
      return legend([{ label: '2019, annual members', color: C.tealDark }, { label: '2025, all riders', color: C.tealLight }])
        + `<div class="mc-rows">${rows.map((r) => `
          <div class="mc-row"><span class="mc-label">${esc(r.label)}</span>
            ${bar(r.v19, 'mc-2019')}${bar(r.v25, 'mc-2025')}
          </div>`).join('')}</div>`;
    },

    // 3. Share of trips that belong to a routine, by hour of departure: 2019 vs 2025
    traceable_by_hour(rows, width) {
      const xs = rows.map((r) => r.hour);
      const peak19 = rows.reduce((p, r) => (r['2019'] > p['2019'] ? r : p));
      return legend([{ label: '2019', color: C.tealDark }, { label: '2025', color: C.tealLight }])
        + lineChart({
          width, xs, yMax: 0.5, yStep: 0.1,
          xTicks: [0, 4, 8, 12, 16, 20], xLabel: (h) => `${h}h`,
          bands: [
            { from: 0, to: 4, fill: C.grid, opacity: 0.7, label: width < 420 ? 'Few trips' : 'Few trips at night' },
            { from: 8, to: 9, fill: C.red, opacity: 0.18, label: 'Her train', text: C.red },
          ],
          series: [
            { values: rows.map((r) => r['2019']), color: C.tealDark },
            { values: rows.map((r) => r['2025']), color: C.tealLight, width: 3 },
          ],
          marks: [{ x: peak19.hour, y: peak19['2019'], text: pct(peak19['2019']), color: C.tealDark, anchor: 'start', dx: 7, dy: -4 }],
        });
    },

    // 4. Change in the number of trips started during rainy hours
    rain(r) {
      const rows = [['All riders', r.all], ['Members', r.member], ['Casual riders', r.casual]].filter((x) => typeof x[1] === 'number');
      const max = Math.max(...rows.map((x) => Math.abs(x[1])));
      return `<div class="mc-rows">${rows.map(([label, v]) => `
        <div class="mc-row mc-row-single"><span class="mc-label">${esc(label)}</span>
          <span class="mc-bar mc-rain"><span style="width:${(Math.abs(v) / max) * 58}%"></span><b>${v < 0 ? '−' : '+'}${pct(Math.abs(v))}</b></span>
        </div>`).join('')}</div>`;
    },
  };
})();
