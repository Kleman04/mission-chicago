---
layout: default
title: The lab
nav: methods
nav_line: 0.2      # section = current at 20 % of the screen 
permalink: /methods/
---
<!--
  THE LAB — how we know what the story shows.
  Short summaries of the notebook (results.ipynb), one section per entry of the left menu
  (_data/nav.yml, list `methods`). Each section's id must match its `anchor` there.
  Each card: number, title, what we did, key numbers (.lab-figures), the check against chance or
  robustness (.lab-check), and a link to the notebook section (.lab-link). XXX = text still to write.
-->

<main class="lab" id="lab">
  <p class="lab-kicker">The lab · how we know</p>
  <h1>The lab</h1>
  <p class="lab-lede">The story shows what anonymous trips can reveal. This page shows how we know it: for each result, what we measured, how we checked it against chance, and where to find the details in our notebook.</p>

<!-- 01 · The data -->

<section class="lab-card" id="data">
    <p class="lab-num">01</p>
    <h2>The data</h2>
    <p>Divvy publishes every trip since June 2013 in 97 public archives, about 10 GB of tables, in two formats. The <em>legacy</em> one (2013–2019) has bike ids and, for annual members, gender and year of birth. The <em>modern</em> one (since 2020) has the type of bike and GPS positions. We merged both into a single table, which we query without ever loading it into memory.</p>
    <ul class="lab-figures">
      <li><b>58,209,830</b>trips published</li>
      <li><b>57,202,423</b>trips after cleaning</li>
      <li><b>2013–2026</b>June 2013 to September 2026</li>
    </ul>
    <p>Each cleaning rule has a name, and we report how many trips it removes each year rather than dropping rows silently: 516 trips listed twice, trips shorter than a minute or longer than a day (false starts and lost bikes, about 2–3 % a year since 2020), scooters and test stations. Trips without a station, about 16 % of modern trips and mostly e-bikes left on the street, are kept and documented. From 2013 to 2015, and for part of 2016–2017, departure times are only precise to the minute, which matters when we look for people leaving together (section 02).</p>
    <p>To explain <em>when</em> people ride together, each trip is joined with the weather of its departure hour (Open-Meteo), the Cubs and White Sox home games (MLB), US public holidays, and what lies around its station: parks, the lakefront, bars, universities and 'L' stations (OpenStreetMap).</p>
    <a class="lab-link" href="https://github.com/epfl-ada/ada2026-ada-2026-project-group-72/blob/main/results.ipynb">→ Notebook §1–2: the data and its cleaning</a>
  </section>

<!-- 02 · Riding together (RQ1) -->

<section class="lab-card" id="riding-together">
    <p class="lab-num">02</p>
    <h2>Riding together (RQ1)</h2>
    <p>Two trips form a <em>candidate pair</em> when they start and end at the same stations on the same day, and both their departures and their arrivals are at most 60 seconds apart. If A pairs with B and B with C, all three form one group. Such pairs probably left and arrived together, but a pair is a candidate, not proof of a friendship.</p>
    <ul class="lab-figures">
      <li><b>21.3 %</b>of station-to-station trips had a partner in 2015</li>
      <li><b>11.7 %</b>in 2025</li>
      <li><b>89.7 %</b>of groups are just two trips (2025; the largest has 15)</li>
    </ul>
    <p class="lab-check"><strong>Against chance.</strong> At a busy station, two strangers can leave together by coincidence. We compare with two baselines: the same routes and hours one to four weeks earlier or later, and the same day with every departure moved at random within its half hour (33 draws). On 2 August 2025, 3,374 pairs were observed against 208 expected by chance. On synthetic data, the method finds every planted group and no excess among independent riders, but a short burst of independent departures, such as a tour or a boat unloading, can look like groups.</p>
    <figure class="lab-fig">
      <div class="lab-fig-scroll">
        <img src="{{ '/assets/img/lab/lab_chance_schematic.svg' | relative_url }}" alt="Illustration: on one route, the real departures of an afternoon include two pairs of bikes leaving seconds apart; when every departure is moved at random within its half hour, the pairs break up and one pair appears by chance.">
      </div>
      <figcaption>How we measure chance (an illustration, not data). The same departures, each moved at random within its half hour: some pairs break up, and a few pairs appear by chance. The difference estimates how often trips coincide beyond chance.</figcaption>
    </figure>
    <p>The size of the excess depends on our assumptions: on eight days of 2025, widening the tolerance from 30 to 120 seconds raises it from about 5,000 to 8,800 pairs. Comparisons across years are also limited by changes in the network, the stations recorded and the precision of the timestamps. This is why we report shares of candidate pairs, never a "share of friends".</p>
    <a class="lab-link" href="https://github.com/epfl-ada/ada2026-ada-2026-project-group-72/blob/main/results.ipynb">→ Notebook §3: riding together (RQ1)</a>
  </section>

<!-- 03 · When and where (RQ2) -->

<section class="lab-card" id="when-where">
    <p class="lab-num">03</p>
    <h2>When and where (RQ2)</h2>
    <p><strong>Where.</strong> For each station, we take the share of its 2025 trips that have a partner and subtract the share expected by chance (the same routes one and two weeks apart). Among the 589 stations with at least 500 trips, at the median station 8.7 % of trips are group rides beyond what chance predicts; at the Museum Campus, Navy Pier and the Lincoln Park Conservatory more than a third of trips are group rides. We describe each station by what lies within 300 m of it.</p>
    <p><strong>When.</strong> On a sample of 360 days (5 random days per month, 2020–2025, about 4 million trips), a logistic regression measures how the odds of a trip being in a pair change with the type of rider and bike, round trips, the hour and the weekend, the weather, public holidays, home games, and how busy the route is.</p>
    <ul class="lab-figures">
      <li><b>8.7 %</b>group rides above chance at the median station (2025)</li>
      <li><b>0.34</b>odds of a member riding in a group, compared with a casual rider (0.49 by chance)</li>
      <li><b>2.06</b>odds on a public holiday, compared with a normal day (1.42 by chance)</li>
    </ul>
    <p class="lab-check"><strong>The simulated city.</strong> Coincidences also follow these factors: more riders on a holiday means more chance pairs. So we fit the same model on a city where every departure is moved at random within its half hour, where only coincidences remain, and read an effect as social only when it clearly differs from its simulated value. At 8 am on a weekend, a trip has about 4.7 times the odds of a weekday trip to be a group ride, against 2.4 by chance.</p>
    <p>In short, Chicago rides together for leisure: casual riders, holidays, weekend mornings, round trips. Rain lowers group riding (0.86), but almost as much as chance alone predicts (0.94). Home games have no clear effect across the city, even though trips leaving the stations around Wrigley Field nearly double during Cubs games (from 0.43 % to 0.79 % of all trips). These are associations, not causes.</p>
    <a class="lab-link" href="https://github.com/epfl-ada/ada2026-ada-2026-project-group-72/blob/main/results.ipynb">→ Notebook §4: when and where (RQ2)</a>
  </section>

<!-- 04 · Leaving traces (RQ3) -->

<section class="lab-card" id="traces">
    <p class="lab-num">04</p>
    <h2>Leaving traces (RQ3)</h2>
    <p><strong>Single trips.</strong> For what an observer might know about a trip (its station, its date, its hour…), we count how many published trips match. A trip that no other trip matches is <em>unique</em>: whoever knows those few facts finds it, and learns where it went and how long it took (the idea of k-anonymity).</p>
    <ul class="lab-figures">
      <li><b>≈ 20 %</b>of trips are unique given their station, date and hour</li>
      <li><b>88 %</b>of 2019 member trips were unique once gender and year of birth were added</li>
      <li><b>15.5 %</b>of trips were traceable in October 2019 (7.2 % in 2025)</li>
    </ul>
    <p><strong>Habits.</strong> People are found through their habits more than through a single trip. A trip belongs to a <em>routine</em> when the same route is ridden within ±10 minutes of the same time on at least 5 days of a month. It is <em>traceable</em> when it is the only such trip that day: whoever knows the habit can follow it day after day. We measure this every October from 2013 to 2025.</p>
    <p class="lab-check"><strong>Against chance.</strong> Shuffling departure times among the trips of each day keeps the routes, the dates and the city's daily rhythm, but breaks habits. In October 2019, 15.5 % of trips were traceable against 4.3 % by chance; in 2025, 7.2 % against 2.5 %. The conclusions hold for windows of ±5 to ±15 minutes, thresholds of 3 to 8 days and three random seeds. Shared schedules, such as colleagues starting a shift together, are broken by the shuffle too, so the excess is an upper bound on individual habits.</p>
    <figure class="lab-fig">
      <div class="lab-fig-scroll">
        <img src="{{ '/assets/img/lab/lab_rq3_sensitivity.svg' | relative_url }}" alt="Dot chart: for 9 settings of the routine definition (windows of 5, 10 and 15 minutes, 3, 5 and 8 days), in October 2019 and October 2025, the observed share of traceable trips is always above the share expected by chance.">
      </div>
      <figcaption>Traceable trips for every setting we tried, in October 2019 and 2025: windows of ±5 to ±15 minutes, routines of 3 to 8 days. The observed share (teal) is above chance (grey) in all 18 cases. The levels change with the settings, the conclusion does not.</figcaption>
    </figure>
    <p>Members, the regular commuters, are the most exposed: 18.5 % of their trips were traceable in 2019 and 9 % in 2025, against 3–4 % for casual riders. Traceable trips became rarer after 2020. Since routines only use stations and times, this is not due to the removal of gender and year of birth, but to a change in how people ride. Removing those two fields closed one leak; the routines are still visible.</p>
    <a class="lab-link" href="https://github.com/epfl-ada/ada2026-ada-2026-project-group-72/blob/main/results.ipynb">→ Notebook §5: leaving traces (RQ3)</a>
  </section>

<!-- 05 · Building the targets -->

<section class="lab-card" id="targets-method">
    <p class="lab-num">05</p>
    <h2>Building the targets</h2>
    <p>The three targets are invented, but every clue is a real filter applied to the real trips, and every count on the site is the real count. When a count falls between 1 and 9, we only show "fewer than 10": a story about re-identification must never point at a real person. We explain how we chose each station below, including why we changed the Commuter’s destination.</p>
    <ul>
      <li><strong>A · The Commuter.</strong> In 2019, her station, Tuesday and Thursday mornings, dry weather and her membership leave 2,953 trips; being a woman leaves 302, and her year of birth fewer than 10. In 2025, without gender and year of birth, her routine and her office still leave 89 trips over 64 mornings, a single one on 39 of them. Her office is the most frequent destination of members leaving her station at those times. A first, hand-picked station gave no trip at all, which is why we switched to this rule.</li>
      <li><strong>B · The Duo.</strong> Their station is the lakefront station where casual riders make the most round trips on summer weekend afternoons: Navy Pier, matched by its station id because it was renamed in July 2025. Their 1,193 round trips contain 158 pairs, against about 18 by chance. With the date of one ride, fewer than 10 pairs remain on 22 of the 26 afternoons with pairs.</li>
      <li><strong>C · The Fan.</strong> His station is, among those within 450 m of Wrigley Field, the one with the most casual trips after games: Sheffield Ave & Waveland Ave. "After the game" means 2 h 30 to 5 h after the first pitch. Knowing the date of one of his games still leaves a median of 18 trips per game day (83 game days), and "never misses a game" links nothing, since trips carry no rider identifier.</li>
    </ul>
    <p class="lab-check"><strong>Robustness.</strong> We ran Mission B's funnel at the five lakefront stations ranked with this rule. At each station, we found 8 to 14 times as many pairs as expected by chance. The duo stays hidden over the whole summer, but knowing the date narrows the search to fewer than 10 pairs on most afternoons. The date clues of B and C are reported for a typical day, the median over every possible day, never for a day we picked.</p>
    <a class="lab-link" href="https://github.com/epfl-ada/ada2026-ada-2026-project-group-72/blob/main/results.ipynb">→ Notebook: the "Data story" sections for targets A, B and C</a>
  </section>

<!-- 06 · Limitations -->

<section class="lab-card" id="limitations">
    <p class="lab-num">06</p>
    <h2>Limitations</h2>
    <p>Every result above has limits. These are the main ones, question by question.</p>
    <ul>
      <li><strong>Riding together (RQ1).</strong> A pair is a candidate. Friends who split up on the way, or who leave an e-bike away from a station, are missed; strangers caught in a short burst of departures can be counted. Only trips between two stations are used: about two thirds of trips in 2025 (67.8 %), because many e-bike trips end on the street.</li>
      <li><strong>Across years.</strong> Comparisons between years mix real changes with changes in the network, in the stations recorded and in the precision of the timestamps (only to the minute until 2015, and partly in 2016–2017). The years 2013 and 2026 are incomplete.</li>
      <li><strong>When and where (RQ2).</strong> The weather comes from a single point in the Loop, at the hour of departure. A home game is only known to be happening somewhere in the city, not near the trip. The regression uses 360 sampled days, so holidays are few and their effect uncertain. It measures associations, not causes. The "docked bike" effect mixes the type of rider, the year 2020 and the bike, and the crowding term reflects the kind of route (commuting or leisure) more than crowding itself. Real and simulated effects are compared through their confidence intervals, without a formal test, and the simulated city was only run with half-hour windows.</li>
      <li><strong>Leaving traces (RQ3).</strong> There is no rider identifier: a traceable routine is a pattern in the data, not a proven single person, and its excess over chance is an upper bound on individual habits, since shared schedules count too. Routines are measured in October only; their level depends on the window and the threshold, but the conclusions do not. E-bike trips that end away from a station are left out.</li>
      <li><strong>The story.</strong> The targets, their clues and the photo they posted are invented. Each funnel shows the real crowd that matches the clues, not real people. A "typical day" is a median and hides the spread from one day to the next. The full spread is in the notebook.</li>
    </ul>
  </section>

<!-- 07 · Ethics -->

<section class="lab-card" id="ethics">
    <p class="lab-num">07</p>
    <h2>Ethics</h2>
    <p>This project measures how identifying "anonymous" trips are, but it must not identify anyone itself. Divvy publishes the trips openly. For obvious privacy reasons, we add nothing about real people, and we never tried to find a real rider. The rules we followed:</p>
    <ul>
      <li><strong>Only aggregates leave the notebook.</strong> The site shows counts, shares and averages over many trips, never an individual trip or routine.</li>
      <li><strong>Nothing below 10.</strong> A count of trips from 1 to 9 is shown as "fewer than 10", on the site and in the story sections of the notebook. Maps leave out stations with fewer than 10 trips, and the map of group rides stations with fewer than 500.</li>
      <li><strong>No dates, no trip identifiers.</strong> The data files behind the site contain neither, so no result can be traced back to a single ride. When the clue is a date, we report a typical day, never a real one.</li>
      <li><strong>Invented targets, drawn people.</strong> The three targets are fictional, and the people in the story are illustrations, not photos.</li>
    </ul>
    <p>The point is not to expose riders but to show what open mobility data allows, so that the people who publish it, and the people who ride, can weigh it. Divvy's decision to stop publishing gender and year of birth in 2020 shows that such choices matter.</p>
  </section>

<!-- 08 · Sources & links -->

<section class="lab-card" id="sources">
    <p class="lab-num">08</p>
    <h2>Sources & links</h2>
    <p>Where everything on this site comes from.</p>
    <ul>
      <li><strong>Trips.</strong> Divvy's public trip data (<a href="https://divvy-tripdata.s3.amazonaws.com/index.html">download page</a>), used under the <a href="https://www.divvybikes.com/data-license-agreement">Divvy Data License Agreement</a>.</li>
      <li><strong>Weather.</strong> <a href="https://open-meteo.com/">Open-Meteo</a> historical weather (ERA5 reanalysis, Copernicus Climate Change Service), CC BY 4.0.</li>
      <li><strong>Baseball games.</strong> The <a href="https://statsapi.mlb.com">MLB Stats API</a>; data © MLB Advanced Media, for non-commercial use, and not redistributed here.</li>
      <li><strong>Public holidays.</strong> The US federal holiday calendar of Pandas.</li>
      <li><strong>Places and map.</strong> Points of interest and map tiles © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a> (ODbL), queried through the Overpass API.</li>
      <li><strong>Tools.</strong> Analysis in Python with DuckDB, Pandas, NumPy, statsmodels and matplotlib. Site built with Jekyll and GitHub Pages, maps with Leaflet, fonts from Google Fonts (Oswald, Special Elite, Courier Prime, Source Serif 4; open-source licences).</li>
      <li><strong>Images.</strong> The target and team portraits were drawn for this site as SVG illustrations, with the help of an AI assistant, in a flat style inspired by Open Peeps (Pablo Stanley, CC0). The team portraits are based on photos of the team members, used with their consent. The Navy Pier photo in Mission B comes from <a href="https://pixabay.com/fr/photos/navy-pier-skyline-de-chicago-2776319/">Pixabay</a> (Pixabay Content License), cropped.</li>
      <li><strong>Our work.</strong> The analysis: <a href="https://github.com/epfl-ada/ada2026-ada-2026-project-group-72">repository</a> and <a href="https://github.com/epfl-ada/ada2026-ada-2026-project-group-72/blob/main/results.ipynb">notebook</a>. This website: <a href="https://github.com/Kleman04/mission-chicago">repository</a>.</li>
    </ul>
  </section>
</main>
