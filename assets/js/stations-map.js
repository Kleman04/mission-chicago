/* =========================================================
   "Where Chicago rides" — map of Divvy stations.
   Reads assets/data/stations.json (written by the notebook)
   and draws one dot per station with Leaflet.
   ========================================================= */
(function () {
  const root = document.getElementById('smap');
  if (!root || typeof L === 'undefined') return;

  const mapBox    = root.querySelector('.smap-map');
  const filterBox = root.querySelector('.smap-filters');
  const summary   = root.querySelector('.smap-summary');
  const legend    = root.querySelector('.smap-legend');

  // Four shades of the "real data" teal, from quiet to busy stations
  const SHADES = ['#B9DBD8', '#7FB7B4', '#2F6F73', '#123B3E'];
  const FADED  = '#CFC6B4';
  const LABELS = { all: 'All stations', lakefront: 'Lakefront stations', park: 'Stations near a park', cta: "Stations near an 'L' station" };
  const fmt = (n) => Math.round(n).toLocaleString('en-US');

  // The map: Chicago, no scroll-zoom until the reader clicks it (so the page still scrolls)
  const map = L.map(mapBox, { preferCanvas: true, scrollWheelZoom: false, zoomSnap: 0.5 });
  L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
    subdomains: 'abcd', maxZoom: 18,
  }).addTo(map);
  map.setView([41.88, -87.66], 11);
  map.on('click', () => map.scrollWheelZoom.enable());
  mapBox.addEventListener('mouseleave', () => map.scrollWheelZoom.disable());

  let stations = [];
  let dots = [];
  let cuts = [];

  fetch(root.dataset.src)
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((json) => { stations = json.stations; start(); })
    .catch(() => { summary.textContent = 'The station data could not be loaded.'; });

  // Which of the four shades a station gets
  const shadeOf = (trips) => SHADES[cuts.filter((c) => trips >= c).length];

  function start() {
    // Quartiles of the number of trips: each shade holds a quarter of the stations
    const sorted = stations.map((s) => s.trips).sort((a, b) => a - b);
    cuts = [0.25, 0.5, 0.75].map((q) => sorted[Math.floor(q * (sorted.length - 1))]);

    legend.innerHTML = '<span class="smap-legend-title">Trips since 2020</span>' + SHADES.map((c, i) => {
      const lo = i === 0 ? 10 : cuts[i - 1];
      const text = i === SHADES.length - 1 ? `${fmt(lo)} or more` : `${fmt(lo)} to ${fmt(cuts[i] - 1)}`;
      return `<span class="smap-key"><span class="smap-swatch" style="background:${c}"></span>${text}</span>`;
    }).join('');

    // Busy stations drawn last, so they sit on top
    dots = stations
      .slice().sort((a, b) => a.trips - b.trips)
      .map((s) => {
        const dot = L.circleMarker([s.lat, s.lng], {
          radius: 4, weight: 0.6, color: '#1E1B18', fillColor: shadeOf(s.trips), fillOpacity: 0.95,
        }).addTo(map);
        dot.bindTooltip(`<strong>${escapeHtml(s.name)}</strong><br>${fmt(s.trips)} trips since 2020`, { direction: 'top', offset: [0, -4] });
        dot.station = s;
        return dot;
      });

    // Frame the whole network
    map.fitBounds(L.latLngBounds(stations.map((s) => [s.lat, s.lng])), { padding: [16, 16] });

    filterBox.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      applyFilter(b.dataset.filter);
    });
    applyFilter('all');
  }

  function applyFilter(key) {
    filterBox.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.filter === key));

    let n = 0; let trips = 0; let total = 0;
    dots.forEach((dot) => {
      const s = dot.station;
      const on = key === 'all' || s[key];
      total += s.trips;
      if (on) { n += 1; trips += s.trips; }
      dot.setStyle(on
        ? { fillColor: shadeOf(s.trips), fillOpacity: 0.95, opacity: 1 }
        : { fillColor: FADED, fillOpacity: 0.35, opacity: 0.15 });
      if (on) dot.bringToFront();
    });

    summary.innerHTML = key === 'all'
      ? `<strong>${fmt(n)} stations</strong>, ${fmt(trips)} trips since 2020.`
      : `<strong>${LABELS[key]}: ${fmt(n)}</strong>, ${pct(n, dots.length)} of stations, but <strong>${pct(trips, total)} of all trips</strong>.`;
  }

  function pct(a, b) { return `${Math.round((100 * a) / b)}%`; }

  // Station names come from a data file: never insert them as raw HTML
  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
})();
