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
  const fmt = (n) => Math.round(n).toLocaleString('en-US');
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  document.querySelectorAll('.mission[data-charts]').forEach((section) => {
    const figures = [...section.querySelectorAll('.mchart[data-chart]')];
    if (!figures.length) return;

    fetch(section.dataset.charts)
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then((data) => figures.forEach((fig) => {
        const key = fig.dataset.chart;
        const plot = fig.querySelector('.mchart-plot');
        if (!plot || !(key in data)) return;
        if (MOUNT[key]) { MOUNT[key](data[key], plot); return; }   // maps: built once, Leaflet handles resizing
        const draw = DRAW[key];
        if (!draw) return;
        const render = () => { plot.innerHTML = draw(data[key], plot.clientWidth); };
        render();
        new ResizeObserver(render).observe(plot);     // redraw when the width changes (phone rotated, window resized)
      }))
      .catch(() => figures.forEach((fig) => {
        const plot = fig.querySelector('.mchart-plot');
        if (plot) plot.textContent = 'The chart data could not be loaded.';
      }));
  });

  // ---------- A line chart in SVG, drawn at the real width of its box ----------
  function lineChart({ width, xs, series, xLabel, yMax, yStep, xTicks, bands = [], marks = [], vline = null, yFmt = (v) => pct(v), partial = [] }) {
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
      s += `<text x="${m.l - 6}" y="${y(v) + 4}" text-anchor="end" fill="${C.soft}">${yFmt(v)}</text>`;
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
    // a segment that touches a partial year (incomplete data) is drawn lighter and dotted
    series.forEach((se) => {
      for (let i = 1; i < xs.length; i++) {
        const faint = partial[i - 1] || partial[i];
        s += `<line x1="${x(xs[i - 1]).toFixed(1)}" y1="${y(se.values[i - 1]).toFixed(1)}" x2="${x(xs[i]).toFixed(1)}" y2="${y(se.values[i]).toFixed(1)}" stroke="${se.color}" stroke-width="${se.width || 2.5}" stroke-dasharray="${faint ? '2 4' : (se.dash || '')}" opacity="${faint ? 0.6 : 1}" stroke-linecap="round"/>`;
      }
      if (se.dots) xs.forEach((xv, i) => {
        s += partial[i]
          ? `<circle cx="${x(xv)}" cy="${y(se.values[i])}" r="3.5" fill="#FBF6EC" stroke="${se.color}" stroke-width="1.5"/>`
          : `<circle cx="${x(xv)}" cy="${y(se.values[i])}" r="3" fill="${se.color}"/>`;
      });
    });
    // labelled points
    marks.forEach((mk) => {
      s += mk.hollow
        ? `<circle cx="${x(mk.x)}" cy="${y(mk.y)}" r="4.5" fill="#FBF6EC" stroke="${mk.color}" stroke-width="2"/>`
        : `<circle cx="${x(mk.x)}" cy="${y(mk.y)}" r="4.5" fill="${mk.color}" stroke="#FBF6EC" stroke-width="1.5"/>`;
      s += `<text x="${x(mk.x) + (mk.dx || 0)}" y="${y(mk.y) + (mk.dy || -9)}" text-anchor="${mk.anchor || 'middle'}" fill="${mk.color}" font-weight="700">${esc(mk.text)}</text>`;
    });
    return s + '</svg>';
  }

  const legend = (items) => `<div class="mchart-legend">${items.map((it) => {
    if (it.dot) return `<span><i class="mc-key-dot" style="background:${it.hollow ? 'transparent' : it.color};border-color:${it.color}"></i>${esc(it.label)}</span>`;
    return `<span><i style="background:${it.dash ? 'transparent' : it.color};border-top:${it.dash ? `3px dashed ${it.color}` : '0'}"></i>${esc(it.label)}</span>`;
  }).join('')}</div>`;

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

    // ===== Mission B =====

    // B4. Number of groups of each size, 2025
    group_sizes(g, width) {
      const stack = width < 420;                                        // phone: label above its bar
      const rows = g.sizes || [];
      const total = rows.reduce((a, r) => a + r.components, 0);
      const max = Math.max(...rows.map((r) => r.components));
      return `<div class="mc-rows">${rows.map((r) => {
        const share = r.components / total;
        return `<div class="mc-row mc-row-single${stack ? ' mc-stack' : ''}"><span class="mc-label">${r.size === '2' ? 'Duos (2)' : `${esc(r.size)} riders`}</span>
          <span class="mc-bar mc-size${r.size === '2' ? ' is-duo' : ''}"><span style="width:${Math.max((r.components / max) * (stack ? 62 : 45), 0.6)}%"></span><b>${fmt(r.components)}</b><em>${pct(share, share < 0.01 ? 1 : 0)}</em></span>
        </div>`;
      }).join('')}</div>`;
    },

    // B1. Odds ratios: observed vs simulated city, with 95% intervals, log scale
    effects(rows, width) {
      const W = Math.max(260, width);
      const narrow = W < 480;
      const lo = 0.5; const hi = 4;
      const labelW = narrow ? 0 : 150;
      const m = { l: labelW + 8, r: 14, t: 8, b: 28 };
      const rowH = narrow ? 50 : 34;
      const H = m.t + rows.length * rowH + m.b;
      const iw = W - m.l - m.r;
      const x = (v) => m.l + ((Math.log(Math.min(Math.max(v, lo), hi)) - Math.log(lo)) / (Math.log(hi) - Math.log(lo))) * iw;
      const font = narrow ? 10 : 11;
      const n2 = (v) => v.toFixed(2);
      let s = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-hidden="true" style="font-family:'Courier Prime',monospace;font-size:${font}px">`;
      // gridlines on a log scale: equal steps mean equal ratios (×2 and ÷2 are as far from 1)
      [0.5, 0.75, 1, 1.5, 2, 3, 4].forEach((t) => {
        const one = t === 1;
        s += `<line x1="${x(t)}" x2="${x(t)}" y1="${m.t}" y2="${H - m.b}" stroke="${one ? C.ink : C.grid}" stroke-width="${one ? 1.5 : 1}" ${one ? 'stroke-dasharray="4 3"' : ''}/>`;
        s += `<text x="${x(t)}" y="${H - m.b + 14}" text-anchor="middle" fill="${one ? C.ink : C.soft}" ${one ? 'font-weight="700"' : ''}>${t}</text>`;
      });
      s += `<text x="${x(1) - 5}" y="${H - 2}" text-anchor="end" fill="${C.soft}">◀ fewer groups</text>`;
      s += `<text x="${x(1) + 5}" y="${H - 2}" fill="${C.soft}">more groups ▶</text>`;
      rows.forEach((r, i) => {
        const top = m.t + i * rowH;
        const cy = top + (narrow ? 32 : rowH / 2);
        if (i % 2 === 0) s += `<rect x="0" y="${top}" width="${W}" height="${rowH}" fill="${C.grid}" opacity=".35"/>`;
        const label = `${esc(r.label)}`;
        const values = `${n2(r.observed)} vs ${n2(r.null)}`;
        if (narrow) {
          s += `<text x="4" y="${top + 14}" fill="${C.ink}" font-weight="700">${label}</text>`;
          s += `<text x="${W - 4}" y="${top + 14}" text-anchor="end" fill="${C.soft}">${values}</text>`;
        } else {
          s += `<text x="${labelW}" y="${cy - 2}" text-anchor="end" fill="${C.ink}" font-weight="700">${label}</text>`;
          s += `<text x="${labelW}" y="${cy + 11}" text-anchor="end" fill="${C.soft}">${values}</text>`;
        }
        // the gap between the two estimates
        s += `<line x1="${x(r.null)}" x2="${x(r.observed)}" y1="${cy}" y2="${cy}" stroke="${C.ink}" stroke-width="1" opacity=".35"/>`;
        // 95% intervals: simulated city just below, observed just above
        s += `<line x1="${x(r.null_ci_low)}" x2="${x(r.null_ci_high)}" y1="${cy + 4}" y2="${cy + 4}" stroke="${C.grey}" stroke-width="2"/>`;
        s += `<line x1="${x(r.observed_ci_low)}" x2="${x(r.observed_ci_high)}" y1="${cy - 4}" y2="${cy - 4}" stroke="${C.teal}" stroke-width="2"/>`;
        s += `<circle cx="${x(r.null)}" cy="${cy + 4}" r="5" fill="${C.grey}" stroke="#FBF6EC" stroke-width="1.5"><title>Simulated city: ${n2(r.null)} (${n2(r.null_ci_low)}–${n2(r.null_ci_high)})</title></circle>`;
        s += `<circle cx="${x(r.observed)}" cy="${cy - 4}" r="5.5" fill="${C.teal}" stroke="#FBF6EC" stroke-width="1.5"><title>Observed: ${n2(r.observed)} (${n2(r.observed_ci_low)}–${n2(r.observed_ci_high)})</title></circle>`;
      });
      return legend([{ label: 'Observed', color: C.teal, dot: true }, { label: 'Simulated city', color: C.grey, dot: true }, { label: '95% interval', color: C.ink }])
        + s + '</svg>';
    },

    // B2. Pairs of trips per 1,000 trips, each year: observed vs chance
    pairs_by_year(rows, width) {
      const xs = rows.map((r) => r.year);
      const partial = rows.map((r) => !!r.partial_year);
      const at = (yr) => rows.find((r) => r.year === yr);
      const first = rows[0]; const y25 = at(2025);
      const marks = [];
      if (first) marks.push({ x: first.year, y: first.observed, text: fmt(first.observed), color: C.teal, anchor: 'start', dx: 6, dy: -8, hollow: !!first.partial_year });
      if (y25) marks.push({ x: 2025, y: y25.observed, text: fmt(y25.observed), color: C.teal, anchor: 'end', dx: -6, dy: -10 });
      return legend([{ label: 'Observed', color: C.teal }, { label: 'By chance', color: C.grey, dash: true }, { label: 'Partial year', color: C.teal, dot: true, hollow: true }])
        + lineChart({
          width, xs, yMax: 150, yStep: 50, yFmt: (v) => String(v), partial,
          xTicks: width < 420 ? [2013, 2016, 2019, 2022, 2025] : xs.filter((v) => v % 2 === 1),
          xLabel: (v) => String(v),
          series: [
            { values: rows.map((r) => r.chance), color: C.grey, dash: '5 4', width: 2, dots: true },
            { values: rows.map((r) => r.observed), color: C.teal, dots: true },
          ],
          marks,
        });
    },
  };

  // ---------- Charts that are maps (Leaflet), built once ----------
  const MOUNT = {
    // B3. Stations coloured by the share of trips in a group (beyond chance), 2025
    stations(rows, plot) {
      if (typeof L === 'undefined') { plot.textContent = 'The map could not be loaded.'; return; }
      const BINS = [0.05, 0.10, 0.20];                                   // < 5%, 5–10%, 10–20%, ≥ 20%
      const SHADES = ['#D6E8E6', '#7FB7B4', '#2F6F73', '#123B3E'];
      const shade = (v) => SHADES[BINS.filter((b) => v >= b).length];
      const FOCUS = { 'Navy Pier': C.red, 'Shedd Aquarium': C.ink };

      plot.innerHTML = `<div class="mc-legend-scale"><span class="mc-scale-title">Share of trips in a group, beyond chance</span>${
        SHADES.map((c, i) => `<span><i style="background:${c}"></i>${['< 5%', '5–10%', '10–20%', '≥ 20%'][i]}</span>`).join('')}</div><div class="mc-map"></div>`;
      const box = plot.querySelector('.mc-map');
      const map = L.map(box, { preferCanvas: true, scrollWheelZoom: false, zoomSnap: 0.5 });
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors', maxZoom: 19,
      }).addTo(map);
      map.on('click', () => map.scrollWheelZoom.enable());
      box.addEventListener('mouseleave', () => map.scrollWheelZoom.disable());

      // lightest first, so the darkest stations sit on top
      [...rows].sort((a, b) => a.genuine_share - b.genuine_share).forEach((st) => {
        const focus = FOCUS[st.station_name];
        const dot = L.circleMarker([st.lat, st.lng], {
          radius: focus ? 7 : 4, weight: focus ? 2.5 : 0.6, color: focus || C.ink,
          fillColor: shade(st.genuine_share), fillOpacity: 0.95,
        }).addTo(map);
        dot.bindTooltip(`<strong>${esc(st.station_name)}</strong><br>${pct(st.observed_share, 1)} of trips in a group<br>${pct(st.null_share, 1)} by chance<br>${fmt(st.trips)} trips`, { direction: 'top', offset: [0, -4] });
        if (focus) {
          dot.unbindTooltip();
          dot.bindTooltip(esc(st.station_name), { permanent: true, direction: 'right', offset: [8, 0], className: 'mc-map-label' }).openTooltip();
          dot.bringToFront();
        }
      });
      map.fitBounds(L.latLngBounds(rows.map((st) => [st.lat, st.lng])), { padding: [12, 12] });
      new ResizeObserver(() => map.invalidateSize()).observe(box);
    },
  };
})();
