---
layout: default
title: The team
permalink: /team/
---
<!--
  THE TEAM — who did what, how we worked, and how we used AI.
  No left menu on this page (no `nav:`): on phones the page tabs stay on the right edge.
  One ID card (.agent) per person, then "How we worked" and "AI use". XXX = text still to write.
-->

<main class="team" id="team">
  <p class="team-kicker">Personnel files</p>
  <h1>The team</h1>
  <p class="team-lede">Five students of the Applied Data Analysis course at EPFL - group 72, Autumn 2026.</p>
  <ul class="team-grid">
    <li class="agent">
      <div class="agent-top">Agent 01</div>
      <div class="agent-id">
        <div class="agent-face"><img src="{{ '/assets/img/team/agent_guillaume.svg' | relative_url }}" alt="Illustrated portrait of Guillaume"></div>
        <p class="agent-name">Guillaume</p>
      </div>
      <p class="agent-role">Riding together (RQ1): group ride detection, null models, historical analysis. Wrote the notebook’s general discussion and conclusion, designed and built the Debrief, and developed the interactive Play section.</p>
    </li>
    <li class="agent">
      <div class="agent-top">Agent 02</div>
      <div class="agent-id">
        <div class="agent-face"><img src="{{ '/assets/img/team/agent_melusine.svg' | relative_url }}" alt="Illustrated portrait of Mélusine"></div>
        <p class="agent-name">Mélusine</p>
      </div>
      <p class="agent-role">Where Chicago rides together (RQ2): points of interest and the map of group rides. Data behind mission B and the mission itself, the site's menus, and the full lab and team pages.</p>
    </li>
    <li class="agent">
      <div class="agent-top">Agent 03</div>
      <div class="agent-id">
        <div class="agent-face"><img src="{{ '/assets/img/team/agent_arthur.svg' | relative_url }}" alt="Illustrated portrait of Arthur"></div>
        <p class="agent-name">Arthur</p>
      </div>
      <p class="agent-role"> RQ2: ideas and improvements to the analysis of where and when Chicago rides together. Data story & website: Target C (The Fan), its funnel and per-game-day analysis, notebook section 6.3, and Mission C of the site.</p>
    </li>
    <li class="agent">
      <div class="agent-top">Agent 04</div>
      <div class="agent-id">
        <div class="agent-face"><img src="{{ '/assets/img/team/agent_sebastien.svg' | relative_url }}" alt="Illustrated portrait of Sébastien"></div>
        <p class="agent-name">Sébastien</p>
      </div>
      <p class="agent-role">When Chicago rides together (RQ2): context data, regression and the simulated city. Leaving traces (RQ3): uniqueness, routines, the chance baseline and the sensitivity checks. The data behind Missions A and C, and the charts of Missions A and B.</p>
    </li>
    <li class="agent">
      <div class="agent-top">Agent 05</div>
      <div class="agent-id">
        <div class="agent-face"><img src="{{ '/assets/img/team/agent_clement.svg' | relative_url }}" alt="Illustrated portrait of Clément"></div>
        <p class="agent-name">Clément</p>
      </div>
      <p class="agent-role">The idea of the data story and the visual identity of the site. Built the intro letter and its animation, the briefing charts that present the dataset (when Chicago rides, the station map), the whole of Mission A with its scrolling funnel, and the charts of Missions A and B.</p>
    </li>
  </ul>

<section class="team-section" id="how-we-worked">
    <h2>How we worked</h2>
    <p>We built the data pipeline, the methods, the scripts, the notebook and the website together. Every method lives in Python modules, and a single <a href="https://github.com/epfl-ada/ada2026-ada-2026-project-group-72/blob/main/results.ipynb">notebook</a> brings together our main results. The website is built from small files of aggregates exported by the notebook, never from the trips themselves. We worked on separate branches and merged them on GitHub.</p>
  </section>

<section class="team-section" id="ai-use">
    <h2>AI use</h2>
    <p>We used an AI assistant to explore methods, write and debug code, produce plots, run tests and long computations, and draft text for the notebook and website. It also suggested layouts, helped check the site on different screen sizes and drew the target and team portraits. Section 8 of the notebook gives more detail.</p>
    <p>We chose the methods, checked the code and edited the drafts. We take responsibility for the submitted work.</p>
  </section>
</main>
