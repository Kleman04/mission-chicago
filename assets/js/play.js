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
  let resetMap, origin, site, profile, finding, interpretation, cityResult;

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
      if (!lookup.profiles?.[2025]?.[home] || !lookup.profiles[2019]?.[home] ||
          !lookup.city?.[2019]?.unique?.length || !lookup.city[2025]?.unique?.length ||
          lookup.weekendOdds?.length !== 24 || !charts.stations?.length ||
          lookup.weekendOdds.some(pair => pair?.length !== 2 || !pair.every(Number.isFinite)) ||
          charts.stations.some(s => !s.station_name || ![s.lat, s.lng, s.trips, s.observed_share,
            s.null_share, s.genuine_share].every(Number.isFinite))) {
        throw new Error('Empty');
      }
      data = lookup;
      stations = new Map(charts.stations.map(row => [row.station_name, row]));
      const values = charts.stations.map(row => row.genuine_share).sort((a,b) => a-b);
      median = values[Math.floor(values.length / 2)];
      if (!stations.has(home) || !Number.isFinite(median)) throw new Error('Empty');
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

  function selectOrigin(name) {
    origin = name;
    originPicker(name);
    site = stations.get(name) || stations.get(home);
    tabs[2].disabled = true;
    updateProfile();
  }

  function changeYear() {
    const year = id('year').value;
    const options = Object.keys(data.profiles[year]);
    const unavailable = origin && !options.includes(origin);
    const name = unavailable ? home : origin || home;
    originPicker(name, options);
    put('coverage', (unavailable ? 'Previous name unavailable. Switched to Clinton St & Madison St. ' : '') +
      options.length + ' stations with 500+ departures. Scroll by departure count or type to search.');
    id('knowledge').options[2].disabled = year !== '2019';
    if (year !== '2019' && id('knowledge').selectedIndex === 2) id('knowledge').selectedIndex = 1;
    selectOrigin(name);
    uniqueness();
  }

  function updateProfile() {
    const year = id('year').value;
    let node = data.profiles[year][origin];
    const total = node[0];
    const clues = [origin, year];
    let canAdd = true;
    fields.forEach(field => {
      field.disabled = !canAdd;
      if (!canAdd) field.selectedIndex = 0;
      if (!field.selectedIndex) { canAdd = false; return; }
      node = node[field.selectedIndex];
      clues.push(field.selectedOptions[0].textContent);
      if (node === null) canAdd = false;
    });
    const count = Array.isArray(node) ? node[0] : node;
    profile = clues.join(' · ');
    finding = count === null ? 'Count withheld' : format(count) + ' matching trips';
    put('short', finding);
    put('count', count === null ? 'Withheld' : format(count));
    put('hunt', 'Assignment 01 · Start with ' + format(total) + ' departures. Can you narrow the crowd to a tenth of its size?');
    const crowd = $('.play-crowd');
    crowd.hidden = count === null;
    if (count === null) {
      interpretation = 'A category in this breakdown has fewer than 10 trips. Related counts are hidden too. Try a broader clue.';
      put('scale', 'No crowd drawn for a withheld result.');
    } else {
      const icons = Math.ceil(72 * Math.sqrt(count / total));
      [...crowd.children].forEach((icon, i) => icon.classList.toggle('remaining', i < icons));
      put('scale', '72 symbols = all departures here. Square-root scale. Symbols represent trips, not people.');
      const fraction = 100 * count / total;
      const share = fraction < 0.1 ? 'Under 0.1%' : fraction.toFixed(1) + '%';
      interpretation = count === total ? 'This is the starting crowd. Add a season to narrow it.'
        : (count * 10 <= total ? 'Assignment met. ' : '') + share +
          ' of this station’s departures fit. Several trips can belong to the same rider.';
    }
    put('feedback', finding + '. ' + interpretation);
  }

  function uniqueness() {
    const year = id('year').value;
    const sample = data.city[year];
    const i = id('knowledge').selectedIndex;
    const population = format(sample.trips) + (year === '2019'
      ? ' member trips with station and both demographic fields' : ' trips with a start station, all rider types');
    const clues = i === 2 ? 'Station + date + hour + gender + birth year' : id('knowledge').value;
    const unique = percent(sample.unique[i]) + '%';
    cityResult = 'Separate citywide test · ' + year + ' · ' + clues + '. ' + unique +
      ' unique among ' + population + '.';
    put('unique', unique + ' of eligible trips were unique with these clues (k = 1).');
    put('sample', year + ' · ' + population + '. ' + (year !== '2019'
      ? 'Switch to 2019 for the demographic comparison.'
      : i === 2 ? 'With station, date and hour alone, ' + percent(sample.unique[1]) + '% were unique.'
      : 'Try adding gender and birth year to station, date and hour in this same sample.'));
  }

  function temporal() {
    const hour = id('hour').selectedIndex;
    const [observed, simulated] = data.weekendOdds[hour];
    const text = 'At ' + id('hour').value + ', weekend vs weekday odds ratios were ' +
      observed.toFixed(2) + ' in Chicago and ' + simulated.toFixed(2) + ' in the simulated city.';
    put('odds', text + ' Above 1 means higher odds on weekends.');
    put('temporal', 'Citywide model, 2020–2025. ' + text);
  }

  function selectSite(name) {
    site = stations.get(name);
    sitePicker(name);
    const {trips, observed_share: obs, null_share: chance, genuine_share: excess} = site;
    put('site', name);
    put('base', format(trips) + ' station-to-station departures · Share with a partner');
    put('observed', percent(obs) + '%');
    put('expected', percent(chance) + '%');
    id('observed').nextElementSibling.firstElementChild.style.width = obs / .4 * 100 + '%';
    id('expected').nextElementSibling.firstElementChild.style.width = chance / .4 * 100 + '%';
    put('excess', '+' + percent(excess));
    const result = excess > median ? 'Above the median.' :
      excess === median ? 'Right at the median.' : 'Below the median.';
    put('pin', name + ' · +' + percent(excess) + ' percentage points');
    put('contrast', name + ' · ' + percent(obs) + '% observed vs ' + percent(chance) + '% expected. ' +
      result + (excess > median ? ' Assignment met. Try a commuter hub.' : ' Try the lakefront.'));
    put('scout', 'Assignment 02 · Find a station above the median excess of ' + percent(median) + ' percentage points.');
    put('map-note', (!stations.has(origin) ? 'Your first station has no map estimate. Scout another. ' : '') +
      stations.size + ' station names with 500+ eligible trips. Missing stations have no estimate. The ring marks your selection.');
    put('comparison', name + ' · 2025. Of ' + format(trips) + ' eligible departures, ' + percent(obs) +
      '% had a partner against ' + percent(chance) + '% expected. Excess synchrony was ' + percent(excess) +
      ' percentage points. ' + result);
    if (map) map.highlight(site);
  }


  // Same geographic extent, bins and station coordinates as Mission B.
  function stationMap() {
    const box = id('map');
    const rows = [...stations.values()];
    const colour = value => value < .05 ? '#D6E8E6' : value < .1 ? '#7FB7B4'
      : value < .2 ? '#2F6F73' : '#123B3E';
    const label = row => row.station_name + ' · +' + percent(row.genuine_share) + ' pp';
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
      return {highlight: row => locate(ring, row)};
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
    const ring = L.circleMarker(point(site), {
      interactive: false, color: '#D7472E', radius: 10, weight: 3, fill: false
    }).addTo(view);
    return {
      reset,
      highlight(row) {
        view.invalidateSize({animate: false});
        if (!view.getBounds().pad(-.04).contains(point(row))) reset();
        ring.setLatLng(point(row));
      }
    };
  }

  function stage(index, focus = true) {
    if (tabs[index].disabled) return;
    tabs.forEach((tab, i) => {
      if (i === index) tab.setAttribute('aria-current', 'step');
      else tab.removeAttribute('aria-current');
      $('#' + tab.getAttribute('aria-controls')).hidden = i !== index;
    });
    if (index === 1) {
      tabs[2].disabled = false;
      if (!map) map = stationMap();
      else if (resetMap) map.reset?.();
      resetMap = false;
      selectSite(site.station_name);
    }
    if (index === 2) {
      put('summary', profile + ' — ' + finding + '.');
      put('reading', interpretation + ' These broad clues cannot establish a unique trip.');
      put('report-test', cityResult);
    }
    if (focus) {
      $('.play-panel:not([hidden]) h3').focus({preventScroll: true});
      $('.play-desk').scrollIntoView({block: 'start'});
    }
  }

  function clearClues() {
    fields.forEach(field => { field.selectedIndex = 0; });
    updateProfile();
  }

  function reset(focus) {
    resetMap = true;
    origin = home;
    id('year').selectedIndex = 0;
    id('hour').selectedIndex = 8;
    id('knowledge').selectedIndex = 1;
    tabs[2].disabled = true;
    root.querySelectorAll('details').forEach(el => { el.open = false; });
    fields.forEach(field => { field.selectedIndex = 0; });
    changeYear();
    temporal();
    stage(0, focus);
  }

  function start() {
    const crowd = $('.play-crowd');
    for (let i = 0; i < 72; i++) crowd.append(document.createElement('span'));
    originPicker = picker(id('origin'), selectOrigin, name => data.profiles[id('year').value][name][0]);
    sitePicker = picker(id('station'), selectSite, name => stations.get(name).trips);
    sitePicker(home, [...stations.keys()]);
    for (let hour = 0; hour < 24; hour++) {
      id('hour').add(new Option(String(hour).padStart(2, '0') + ':00'));
    }
    fields.forEach(field => field.addEventListener('change', updateProfile));
    id('year').addEventListener('change', changeYear);
    id('clear').addEventListener('click', clearClues);
    id('knowledge').addEventListener('change', uniqueness);
    id('hour').addEventListener('change', temporal);
    id('restart').addEventListener('click', () => reset(true));
    root.querySelectorAll('[data-site]').forEach(button =>
      button.addEventListener('click', () => selectSite(button.dataset.site)));
    root.querySelectorAll('[data-stage]').forEach(button =>
      button.addEventListener('click', () => stage(Number(button.dataset.stage))));
    reset(false);
  }

  retry.addEventListener('click', load);
  load();
})();
