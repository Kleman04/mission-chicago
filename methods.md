---
layout: default
title: The lab
nav: methods
nav_line: 0.2      # a section becomes current when its top passes 20 % of the screen (short cards)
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
  <p class="lab-kicker">XXX kicker (e.g. The lab · how we know)</p>
  <h1>The lab</h1>
  <p class="lab-lede">XXX One or two sentences: what this page is (how we know what the story shows) and that every section links to the notebook.</p>

  <!-- 01 · The data -->
  <section class="lab-card" id="data">
    <p class="lab-num">01</p>
    <h2>The data</h2>
    <p>XXX Every Divvy trip since 2013, two eras merged into one schema; how we cleaned it (named rules, what each removes); the context data (weather, games, holidays, OpenStreetMap).</p>
    <ul class="lab-figures">
      <li><b>XXX</b>trips published</li>
      <li><b>XXX</b>trips after cleaning</li>
      <li><b>XXX</b>years of data</li>
    </ul>
    <a class="lab-link" href="XXX">→ Notebook §1–2</a>
  </section>

  <!-- 02 · Riding together (RQ1) -->
  <section class="lab-card" id="riding-together">
    <p class="lab-num">02</p>
    <h2>Riding together (RQ1)</h2>
    <p>XXX The pair rule (same stations and day, departure and arrival at most 60 s apart); groups as chains of pairs.</p>
    <ul class="lab-figures">
      <li><b>XXX</b>of trips in a pair, 2015</li>
      <li><b>XXX</b>of trips in a pair, 2025</li>
      <li><b>XXX</b>of groups are pairs (2025)</li>
    </ul>
    <p class="lab-check"><strong>XXX</strong> Against chance: shifted days and same-day random times; the synthetic test and the burst caveat; sensitivity to the tolerance and window.</p>
    <a class="lab-link" href="XXX">→ Notebook §3</a>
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
