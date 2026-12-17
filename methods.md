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
    <p>Divvy publishes every trip since June 2013 in 97 public archives, about 10&nbsp;GB of tables, in two formats. The <em>legacy</em> one (2013–2019) has bike ids and, for annual members, gender and year of birth. The <em>modern</em> one (since 2020) has the type of bike and GPS positions. We merged both into a single table, which we query without ever loading it into memory.</p>
    <ul class="lab-figures">
      <li><b>58,209,830</b>trips published</li>
      <li><b>57,202,423</b>trips after cleaning</li>
      <li><b>2013–2026</b>June 2013 to September 2026</li>
    </ul>
    <p>Each cleaning rule has a name, and we report how many trips it removes each year rather than dropping rows silently: 516 trips listed twice, trips shorter than a minute or longer than a day (false starts and lost bikes, about 2–3&nbsp;% a year since 2020), scooters and test stations. Trips without a station, about 16&nbsp;% of modern trips and mostly e-bikes left on the street, are kept and documented. From 2013 to 2015, and for part of 2016–2017, departure times are only precise to the minute, which matters when we look for people leaving together (section 02).</p>
    <p>To explain <em>when</em> people ride together, each trip is joined with the weather of its departure hour (Open-Meteo), the Cubs and White Sox home games (MLB), US public holidays, and what lies around its station: parks, the lakefront, bars, universities and 'L' stations (OpenStreetMap).</p>
    <a class="lab-link" href="https://github.com/epfl-ada/ada2026-ada-2026-project-group-72/blob/main/results.ipynb">→ Notebook §1–2: the data and its cleaning</a>
  </section>

  <!-- 02 · Riding together (RQ1) -->
  <section class="lab-card" id="riding-together">
    <p class="lab-num">02</p>
    <h2>Riding together (RQ1)</h2>
    <p>Two trips form a <em>candidate pair</em> when they start and end at the same stations on the same day, and both their departures and their arrivals are at most 60 seconds apart. If A pairs with B and B with C, all three form one group. Such pairs probably left and arrived together, but a pair is a candidate, not proof of a friendship.</p>
    <ul class="lab-figures">
      <li><b>21.3&nbsp;%</b>of station-to-station trips had a partner in 2015</li>
      <li><b>11.7&nbsp;%</b>in 2025</li>
      <li><b>89.7&nbsp;%</b>of groups are just two trips (2025; the largest has 15)</li>
    </ul>
    <p class="lab-check"><strong>Against chance.</strong> At a busy station, two strangers can leave together by coincidence. We compare with two baselines: the same routes and hours one to four weeks earlier or later, and the same day with every departure moved at random within its half hour (33 draws). On 2 August 2025, 3,374 pairs were observed against 208 expected by chance. On synthetic data, the method finds every planted group and no excess among independent riders, but a short burst of independent departures, such as a tour or a boat unloading, can look like groups.</p>
    <p>The size of the excess depends on our assumptions: on eight days of 2025, widening the tolerance from 30 to 120 seconds raises it from about 5,000 to 8,800 pairs. Comparisons across years are also limited by changes in the network, the stations recorded and the precision of the timestamps. This is why we report shares of candidate pairs, never a "share of friends".</p>
    <a class="lab-link" href="https://github.com/epfl-ada/ada2026-ada-2026-project-group-72/blob/main/results.ipynb">→ Notebook §3: riding together (RQ1)</a>
  </section>

  <!-- 03 · When and where (RQ2) -->
  <section class="lab-card" id="when-where">
    <p class="lab-num">03</p>
    <h2>When and where (RQ2)</h2>
    <p>XXX Where: group share minus chance, by station. When: the logistic regression on 360 sampled days.</p>
    <ul class="lab-figures">
      <li><b>XXX</b>median station, group share above chance</li>
      <li><b>XXX</b>members vs casual riders (odds ratio)</li>
      <li><b>XXX</b>fewer trips in rainy hours</li>
    </ul>
    <p class="lab-check"><strong>XXX</strong> The simulated city: the same model on departures shuffled within their half hour; only effects that differ from it are social.</p>
    <a class="lab-link" href="XXX">→ Notebook §4</a>
  </section>

  <!-- 04 · Leaving traces (RQ3) -->
  <section class="lab-card" id="traces">
    <p class="lab-num">04</p>
    <h2>Leaving traces (RQ3)</h2>
    <p>XXX Uniqueness (k-anonymity) for growing observer knowledge; routines and traceable trips.</p>
    <ul class="lab-figures">
      <li><b>XXX</b>unique with station, date and hour</li>
      <li><b>XXX</b>unique with gender and birth year (2019 members)</li>
      <li><b>XXX</b>traceable trips, October 2019 vs 2025</li>
    </ul>
    <p class="lab-check"><strong>XXX</strong> Against chance: departure times shuffled within each day; sensitivity to window, threshold and seed.</p>
    <a class="lab-link" href="XXX">→ Notebook §5</a>
  </section>

  <!-- 05 · Building the targets -->
  <section class="lab-card" id="targets-method">
    <p class="lab-num">05</p>
    <h2>Building the targets</h2>
    <p>XXX Fictional targets, real filters; clues and rules fixed before looking at results; counts below 10 never shown.</p>
    <ul>
      <li>XXX Mission A: the clues, the office rule</li>
      <li>XXX Mission B: the station rule (matched by id), observed vs chance pairs, the date clue</li>
      <li>XXX Mission C: to fill in once the mission exists</li>
    </ul>
    <p class="lab-check"><strong>XXX</strong> Robustness: Mission B's funnel at five lakefront stations; the date clue reported for a typical afternoon, never a chosen date.</p>
    <a class="lab-link" href="XXX">→ Notebook, Data story sections</a>
  </section>

  <!-- 06 · Limitations -->
  <section class="lab-card" id="limitations">
    <p class="lab-num">06</p>
    <h2>Limitations</h2>
    <p>XXX What our results do not show.</p>
    <ul>
      <li>XXX RQ1: a pair is not proof of friendship; bursts can imitate groups; station-to-station trips only</li>
      <li>XXX RQ2: weather from one point; games not located; a sample of days</li>
      <li>XXX RQ3: no rider identifier; the routine excess is an upper bound</li>
      <li>XXX Across years: network and data changes, timestamp precision</li>
      <li>XXX The story's own simplifications</li>
    </ul>
  </section>

  <!-- 07 · Ethics -->
  <section class="lab-card" id="ethics">
    <p class="lab-num">07</p>
    <h2>Ethics</h2>
    <p>XXX Aggregates only, minimum cell size, fictional targets, no date or trip id, no real photos of people; we never tried to identify a real rider.</p>
  </section>

  <!-- 08 · Sources & links -->
  <section class="lab-card" id="sources">
    <p class="lab-num">08</p>
    <h2>Sources & links</h2>
    <p>XXX Where the data and assets come from, with their licences.</p>
    <ul>
      <li>XXX Divvy trip data (licence)</li>
      <li>XXX Weather: Open-Meteo (CC BY 4.0, ERA5 / Copernicus)</li>
      <li>XXX Baseball games: MLB Stats API (non-commercial)</li>
      <li>XXX Points of interest: OpenStreetMap (ODbL)</li>
      <li>XXX Libraries, fonts, image credits</li>
      <li>XXX The repository and the notebook</li>
    </ul>
  </section>
</main>
