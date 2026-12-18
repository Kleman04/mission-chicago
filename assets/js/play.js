// Field agent training. All choices are in memory. Both files load before the first selection.
(() => {
  const root = document.getElementById('game');
  if (!root) return;
  const $ = selector => root.querySelector(selector);
  const id = name => $('#play-' + name);
  const put = (name, value) => { id(name).textContent = value; };
  const format = n => n.toLocaleString('en-US');
  const percent = n => (n * 100).toFixed(1);
  const home = 'Clinton St & Madison St';
  const loading = $('.play-load');
  const retry = $('.play-retry');
  const fields = ['season', 'day', 'time', 'rider'].map(id);
  const tabs = [...root.querySelectorAll('.play-tabs button')];
  let data, stations, median, originPicker, sitePicker, map;
  let resetMap, origin, site, profile, distribution, chartOffset;
  // Shortcuts use the same public bins as manual edits. Neither games nor companions are filters.
  const covers = [
    [home, 2, 1, 2, 1],
    ['Streeter Dr & Grand Ave', 2, 2, 3, 2],
    ['Sheffield Ave & Waveland Ave', 2, 2, 4, 2]
  ];
  const coverButtons = [...root.querySelectorAll('[data-cover]')];

  async function read(path) {
    const res = await fetch(path);
    if (!res.ok) throw new Error('Unavailable');
    return res.json();
  }

  async function load() {
    loading.hidden = false;
    retry.hidden = true;
    loading.querySelector('p').textContent = 'Opening the training files…';
    try {
      const [lookup, charts] = await Promise.all([read(root.dataset.profile), read(root.dataset.stations)]);
      if ([2019, 2025].some(year => {
            const city = lookup.city?.[year];
            return !(lookup.profiles?.[year]?.[home]?.[0] >= 500) || !city?.trips ||
              city.unique?.length !== (year === 2019 ? 3 : 2) || !city.unique.every(Number.isFinite);
          }) ||
          lookup.weekendOdds?.length !== 24 || !charts.stations?.length ||
          lookup.weekendOdds.some(pair => pair?.length !== 2 || !pair.every(Number.isFinite))) {
        throw new Error('Empty');
      }
      data = lookup;
      const valid = charts.stations.filter(s => s?.station_name && s.trips >= 500 &&
        [s.lat, s.lng, s.trips, s.observed_share, s.null_share, s.genuine_share].every(Number.isFinite));
      stations = new Map(valid.map(row => [row.station_name, row]));
      if (!stations.size) throw new Error('Empty');
      distribution = [...stations.values()].map(row => row.genuine_share).sort((a,b) => a-b);
      const mid = Math.floor(distribution.length / 2);
      median = distribution.length % 2 ? distribution[mid] : (distribution[mid - 1] + distribution[mid]) / 2;
    } catch (error) {
      loading.querySelector('p').textContent = error.message === 'Empty'
        ? 'The archive has no usable comparison data.' : 'Training files unavailable. Check your connection and retry.';
      retry.hidden = false;
      return;
    }
    start();
    loading.hidden = true;
    $('.play-desk').hidden = false;
  }

  // Commit only a listed station. Typing or dismissing a search never changes the report.
  function picker(input, choose, departures) {
    const list = $('#' + input.getAttribute('aria-controls'));
    let ranked, selected, matches, active;
    function close() {
      list.hidden = true;
      input.setAttribute('aria-expanded', 'false');
      input.removeAttribute('aria-activedescendant');
      input.value = selected;
    }
    function search(term) {
      const query = term.toLowerCase().trim();
      const words = query.split(/\s+/);
      matches = query ? ranked.filter(row => words.every(word => row.name.toLowerCase().includes(word))) : ranked;
      list.replaceChildren();
      active = -1;
      for (const [i, {name, rank, trips}] of matches.entries()) {
        const item = document.createElement('li');
        const number = document.createElement('b');
        number.textContent = '#' + rank;
        const count = document.createElement('span');
        count.textContent = format(trips);
        item.append(number, name, count);
        item.setAttribute('aria-label', 'Rank ' + rank + ', ' + name + ', ' + format(trips) + ' departures');
        item.id = list.id + '-' + i;
        item.setAttribute('role', 'option');
        item.addEventListener('click', () => { choose(name); close(); });
        list.append(item);
      }
      if (!matches.length) {
        const empty = document.createElement('li');
        empty.setAttribute('role', 'option');
        empty.setAttribute('aria-disabled', 'true');
        empty.textContent = 'No eligible station. Try another name.';
        list.append(empty);
      }
      list.hidden = false;
      list.scrollTop = 0;
      input.setAttribute('aria-expanded', 'true');
      input.removeAttribute('aria-activedescendant');
    }
    list.addEventListener('mousedown', e => e.preventDefault());
    input.addEventListener('focus', () => input.select());
    input.addEventListener('click', () => {
      if (list.hidden) { input.select(); search(''); }
    });
    input.addEventListener('input', () => search(input.value));
    input.addEventListener('blur', close);
    input.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      if (e.key === 'Enter' && !list.hidden && matches.length) {
        e.preventDefault();
        const exact = matches.find(row => row.name.toLowerCase() === input.value.trim().toLowerCase());
        choose((matches[active] || exact || matches[0]).name);
        close();
      }
      if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return;
      e.preventDefault();
      if (list.hidden) search('');
      if (!matches.length) return;
      if (active >= 0) list.children[active].setAttribute('aria-selected', 'false');
      active = Math.max(0, Math.min(matches.length - 1, active + (e.key === 'ArrowDown' ? 1 : -1)));
      const item = list.children[active];
      item.setAttribute('aria-selected', 'true');
      input.setAttribute('aria-activedescendant', item.id);
      item.scrollIntoView({block: 'nearest'});
    });
    return (name, options) => {
      if (options) {
        ranked = options.map(name => ({name, trips: departures(name)}))
          .sort((a, b) => b.trips - a.trips || a.name.localeCompare(b.name));
        // Equal departure totals share a rank. Filtering preserves the full list's ranks.
        ranked.forEach((row, i) => {
          row.rank = i && row.trips === ranked[i - 1].trips ? ranked[i - 1].rank : i + 1;
        });
      }
      selected = name;
      close();
    };
  }

  function announce(message) {
    put('update', message);
  }

  function selectOrigin(name) {
    originPicker(name);
    if (origin !== name) site = stations.get(name);
    origin = name;
    updateProfile();
  }

  function changeYear() {
    const year = id('year').value;
    const options = Object.keys(data.profiles[year]).filter(name => data.profiles[year][name]?.[0] >= 500);
    const unavailable = !options.includes(origin);
    const name = unavailable ? home : origin;
    originPicker(name, options);
    put('coverage', (unavailable ? 'Previous station unavailable. Switched to ' + home + '. ' : '') +
      options.length + ' stations · Busiest first');
    id('knowledge').options[2].disabled = year !== '2019';
    if (year !== '2019' && id('knowledge').selectedIndex === 2) id('knowledge').selectedIndex = 1;
    coverButtons.forEach((button, i) => { button.disabled = !options.includes(covers[i][0]); });
    selectOrigin(name);
    uniqueness();
  }

  function applyCover(index) {
    const [name, ...clues] = covers[index];
    fields.forEach((field, i) => { field.selectedIndex = clues[i]; });
    selectOrigin(name);
  }

  function drawCrowd(box, count, total) {
    box.hidden = count == null;
    const visible = count == null ? 0 : Math.ceil(72 * Math.sqrt(count / total));
    [...box.children].forEach((bike, i) => bike.classList.toggle('remaining', i < visible));
  }

  function updateProfile() {
    const year = id('year').value;
    let node = data.profiles[year][origin];
    const total = node[0];
    const clues = [];
    let canAdd = true;
    fields.forEach(field => {
      field.disabled = !canAdd;
      if (!canAdd) field.selectedIndex = 0;
      if (!field.selectedIndex) { canAdd = false; return; }
      node = node?.[field.selectedIndex];
      clues.push(field.selectedOptions[0].textContent);
      if (node == null) canAdd = false;
    });
    const value = Array.isArray(node) ? node[0] : node;
    const count = Number.isInteger(value) && value >= 10 ? value : null;
    profile = {year, total, count, clues};
    coverButtons.forEach((button, i) => {
      const [name, ...indices] = covers[i];
      button.setAttribute('aria-pressed', name === origin && indices.every((v,j) => fields[j].selectedIndex === v));
    });

    const months = ['All year', 'Mar–May', 'Jun–Aug', 'Sep–Nov', 'Jan, Feb, Dec'];
    put('months', months[fields[0].selectedIndex] + ' · Chicago time');
    put('archive', year + ' · ' + origin);
    put('count', count == null ? 'Withheld' : format(count));
    put('unit', 'Matching trips');
    drawCrowd($('#play-profile .play-crowd'), count, total);
    const share = count / total < .001 ? 'Under 0.1%' : percent(count / total) + '%';
    put('feedback', count == null ? 'Counts below 10 and related totals stay hidden. Try fewer clues.'
      : !clues.length ? 'All departures. Add clues in order, starting with season.'
      : share + ' of ' + format(total) + ' departures');
    put('scale', count == null ? '' : 'Square-root scale. One rider can make many trips.');
    announce(origin + '. ' + id('count').textContent + ' matching trips. ' + id('feedback').textContent);
  }

  function uniqueness() {
    const year = id('year').value;
    const sample = data.city[year];
    const i = id('knowledge').selectedIndex;
    put('unique', percent(sample.unique[i]) + '% of trips were unique with these clues.');
    put('sample', year + ' · ' + format(sample.trips) + (year === '2019'
      ? ' member trips with both demographic fields.' + (i === 2
        ? ' Before adding them, ' + percent(sample.unique[1]) + '% were unique.' : '')
      : ' trips with a start station. Try 2019 for demographics.'));
  }

  function temporal() {
    const [observed, simulated] = data.weekendOdds[id('hour').selectedIndex];
    put('odds', 'Adjusted weekend vs weekday odds ratios for a match were ' +
      observed.toFixed(2) + ' in Chicago and ' + simulated.toFixed(2) + ' in the simulation. Above 1 means higher weekend odds.');
  }

  const signed = value => (value > 0 ? '+' : value < 0 ? '−' : '') + percent(Math.abs(value));

  function paintBars(box) {
    box.hidden = !site;
    if (!site) return;
    const {observed_share: obs, null_share: chance, genuine_share: excess} = site;
    const scale = Math.max(.4, obs, chance);
    box.querySelectorAll('.play-bar').forEach((bar, i) => {
      const value = i ? chance : obs;
      bar.querySelector('b').textContent = percent(value) + '%';
      bar.querySelector('i').style.width = value / scale * 100 + '%';
    });
    box.querySelector('strong').textContent = signed(excess);
    box.querySelector('.play-bar').title = 'Both bars run from 0 to ' + percent(scale) + '%.';
  }

  // Equal-width bins of two percentage points. The two rules mark exact exported values.
  function histogram() {
    const bin = value => Math.floor(Math.round(value * 1000) / 20);
    const low = Math.min(0, bin(distribution[0]));
    const high = Math.max(20, bin(distribution.at(-1)) + 1);
    const counts = Array(high - low).fill(0);
    distribution.forEach(value => counts[bin(value) - low]++);
    const chart = $('.play-histogram');
    const peak = Math.max(...counts);
    for (const n of counts) {
      const bar = document.createElement('i');
      bar.style.height = n / peak * 100 + '%';
      chart.append(bar);
    }
    const offset = value => (value * 50 - low) / counts.length * 100 + '%';
    chart.style.setProperty('--median', offset(median));
    chartOffset = offset;
    for (const tick of [low, high]) {
      const label = document.createElement('span');
      label.textContent = tick * 2 + ' pp';
      $('.play-axis').append(label);
    }
  }

  function selectSite(name) {
    site = stations.get(name);
    showStation();
  }

  function showStation() {
    const name = site?.station_name || origin;
    sitePicker(site ? name : '');
    id('station').placeholder = 'Choose another station';
    put('site', name);
    put('base', site ? format(site.trips) + ' station-to-station departures'
      : 'No 2025 estimate here. Pick another station.');
    put('map-note', stations.size + ' stations · 500+ eligible trips each');
    id('answer-b').hidden = !site;
    map.highlight(site);
    if (!site) {
      announce(name + '. ' + id('base').textContent);
      return;
    }
    paintBars($('#play-group .play-chart'));
    const excess = site.genuine_share;
    const lower = distribution.filter(v => v < excess).length;
    const tied = distribution.filter(v => v === excess).length;
    const label = excess === median ? 'At' : excess < median ? 'Below' : 'Above';
    put('position', label + ' the median of ' + percent(median) + ' pp');
    const chart = $('.play-histogram');
    if (!chart.childElementCount) histogram();
    chart.style.setProperty('--selection', chartOffset(excess));
    put('range', lower + ' lower · ' + tied + ' equal · ' + (distribution.length - lower - tied) + ' higher');
    announce(name + '. ' + percent(site.observed_share) + '% observed, ' + percent(site.null_share) +
      '% expected. ' + signed(excess) + ' percentage points. ' + id('position').textContent);
  }

  // Same geographic extent, bins and station coordinates as Mission B.
  function stationMap() {
    const box = id('map');
    const rows = [...stations.values()];
    const colour = value => value < .05 ? '#D6E8E6' : value < .1 ? '#7FB7B4'
      : value < .2 ? '#2F6F73' : '#123B3E';
    const label = row => row.station_name + ' · ' + signed(row.genuine_share) + ' pp';
    // Keep a local point map available if the Leaflet CDN is unreachable.
    if (!window.L) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 320 320');
      svg.setAttribute('height', '100%');
      svg.setAttribute('width', '100%');
      const locate = (circle, row) => {
        circle.setAttribute('cx', 160 + (row.lng + 87.665) * 740);
        circle.setAttribute('cy', 160 - (row.lat - 41.915) * 990);
      };
      for (const row of rows) {
        const dot = document.createElementNS(svg.namespaceURI, 'circle');
        locate(dot, row);
        dot.setAttribute('r', 3);
        dot.setAttribute('fill', colour(row.genuine_share));
        dot.setAttribute('stroke', '#1E1B18');
        dot.setAttribute('stroke-width', .5);
        const title = document.createElementNS(svg.namespaceURI, 'title');
        title.textContent = label(row);
        dot.append(title);
        dot.addEventListener('click', () => selectSite(row.station_name));
        svg.append(dot);
      }
      const ring = document.createElementNS(svg.namespaceURI, 'circle');
      ring.setAttribute('r', 7);
      ring.setAttribute('style', 'pointer-events:none;stroke:var(--red);stroke-width:3;fill:none');
      svg.append(ring);
      box.append(svg);
      return {highlight(row) {
        ring.style.display = row ? '' : 'none';
        if (row) locate(ring, row);
      }};
    }
    const L = window.L;
    const view = L.map(box, {
      preferCanvas: true, scrollWheelZoom: false, zoomSnap: .5,
      zoomAnimation: false, fadeAnimation: false, inertia: false
    });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19
    }).addTo(view);
    const point = row => [row.lat, row.lng];
    const bounds = L.latLngBounds(rows.map(point));
    const reset = () => view.fitBounds(bounds, {padding: [14,14], animate: false});
    reset();
    for (const row of rows) {
      const tooltip = document.createElement('span');
      tooltip.textContent = label(row);
      L.circleMarker(point(row), {
        radius: 4, weight: 1, color: '#1E1B18', fillOpacity: 1, fillColor: colour(row.genuine_share)
      }).addTo(view).bindTooltip(tooltip).on('click', () => selectSite(row.station_name));
    }
    const ring = L.circleMarker(point(site || rows[0]), {
      interactive: false, color: '#D7472E', radius: 10, weight: 3, fill: false
    }).addTo(view);
    return {
      reset,
      highlight(row) {
        view.invalidateSize({animate: false});
        if (!row) { ring.remove(); return; }
        if (!view.hasLayer(ring)) ring.addTo(view);
        if (!view.getBounds().pad(-.04).contains(point(row))) reset();
        ring.setLatLng(point(row));
      }
    };
  }

  function assessment() {
    const {count, total, clues} = profile;
    let footprint;
    if (count == null) footprint = 'A withheld count tells us little about how distinctive your ride was.';
    else if (!clues.length) footprint = 'The station alone leaves every departure in play.';
    else if (count * 10 <= total) footprint = 'Your clues ruled out at least nine in ten departures, yet several trips still fit.';
    else footprint = 'One rider could account for several of the trips that fit your clues.';

    if (!site) return footprint + ' This station has no 2025 synchrony estimate.';
    const excess = site.genuine_share;
    const signal = excess < 0 ? 'Fewer trips matched than chance predicted.'
      : excess === 0 ? 'Observed and expected matches agree at this precision.'
      : excess <= .002 ? 'Matches barely exceeded the chance estimate.'
      : excess > median ? 'The gap beats the station median, though strangers can ride in sync.'
      : excess === median ? 'The gap sits at the station median.'
      : 'Even below the station median, trips coincided more often than chance predicted.';
    return footprint + ' ' + signal;
  }

  function report() {
    const {count, total, year, clues} = profile;
    const cover = coverButtons.find(button => button.getAttribute('aria-pressed') === 'true');
    const title = cover ? cover.querySelector('span').firstChild.textContent : 'Custom ride';
    const parts = [title, year, ...clues].map((clue, i) => {
      const part = document.createElement('span');
      part.textContent = (i ? ' · ' : '') + clue;
      return part;
    });
    id('summary').replaceChildren(...parts);
    put('origin-name', origin);
    put('records', count == null ? 'Withheld' : format(count));
    drawCrowd($('#play-report .play-crowd'), count, total);
    put('report-scale', count == null ? 'Small and related counts are hidden.'
      : 'Of ' + format(total) + ' departures · Square-root scale');
    put('signal-name', site?.station_name || origin);
    put('denominator', site ? '2025 · Matches among ' + format(site.trips) + ' station-to-station trips'
      : '2025 · Estimate unavailable');
    paintBars($('#play-report .play-chart'));
    put('assessment', assessment());
  }

  function stage(index, focus = true) {
    tabs.forEach((tab, i) => {
      if (i === index) tab.setAttribute('aria-current', 'step');
      else tab.removeAttribute('aria-current');
      $('#' + tab.getAttribute('aria-controls')).hidden = i !== index;
    });
    if (index === 1) {
      if (!map) map = stationMap();
      else if (resetMap) map.reset?.();
      resetMap = false;
      showStation();
    }
    if (index === 2) report();
    if (focus) {
      $('.play-panel:not([hidden]) h3').focus({preventScroll: true});
      $('.play-desk').scrollIntoView({block: 'start'});
    }
  }

  function reset(focus) {
    resetMap = true;
    origin = home;
    site = stations.get(home);
    id('year').selectedIndex = 0;
    id('hour').selectedIndex = 8;
    id('knowledge').selectedIndex = 1;
    root.querySelectorAll('details').forEach(el => { el.open = false; });
    fields.forEach((field, i) => { field.selectedIndex = covers[0][i + 1]; });
    changeYear();
    temporal();
    stage(0, focus);
  }

  function start() {
    root.querySelectorAll('.play-chart').forEach(box => box.append(id('bars').content.cloneNode(true)));
    for (const crowd of root.querySelectorAll('.play-crowd')) {
      for (let i = 0; i < 72; i++) {
        const bike = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        const use = document.createElementNS(bike.namespaceURI, 'use');
        use.setAttribute('href', '#play-bike');
        bike.append(use);
        bike.setAttribute('viewBox', '0 0 40 28');
        bike.style.setProperty('--delay', Math.floor(i / 12) * 24 + 'ms');
        crowd.append(bike);
      }
    }
    originPicker = picker(id('origin'), selectOrigin, name => data.profiles[id('year').value][name][0]);
    sitePicker = picker(id('station'), selectSite, name => stations.get(name).trips);
    sitePicker('', [...stations.keys()]);
    for (let hour = 0; hour < 24; hour++) {
      id('hour').add(new Option(String(hour).padStart(2, '0') + ':00'));
    }
    fields.forEach(field => field.addEventListener('change', () => updateProfile()));
    id('year').addEventListener('change', changeYear);
    id('clear').addEventListener('click', () => {
      fields.forEach(field => { field.selectedIndex = 0; });
      updateProfile();
    });
    id('knowledge').addEventListener('change', uniqueness);
    id('hour').addEventListener('change', temporal);
    id('restart').addEventListener('click', () => reset(true));
    coverButtons.forEach((button, i) => button.addEventListener('click', () => applyCover(i)));
    root.querySelectorAll('[data-site]').forEach(button => {
      button.disabled = !stations.has(button.dataset.site);
      button.addEventListener('click', () => selectSite(button.dataset.site));
    });
    root.querySelectorAll('[data-stage]').forEach(button =>
      button.addEventListener('click', () => stage(Number(button.dataset.stage))));
    reset(false);
  }

  retry.addEventListener('click', load);
  load();
})();
