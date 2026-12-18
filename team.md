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
  <p class="team-lede">Five students of the Applied Data Analysis course at EPFL, group 72, autumn 2026.</p>
  <ul class="team-grid">
    <li class="agent">
      <div class="agent-top">Agent 01</div>
      <div class="agent-id">
        <div class="agent-face" aria-hidden="true">G</div>
        <p class="agent-name">Guillaume</p>
      </div>
      <p class="agent-role">Riding together (RQ1): detecting pairs of trips and testing them against chance.</p>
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
      <p class="agent-role"> Arthur: RQ2: ideas and improvements to the analysis of where and when Chicago rides together. Data story & website: Target C (The Fan), its funnel and per-game-day analysis, notebook section 6.3, and Mission C of the site.</p>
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
      <p class="agent-role">The data story and the website: the spy concept, the visual identity, the intro letter, the briefing, Mission A and its scrolling, and the charts of Missions A and B drawn on the site.</p>
    </li>
  </ul>

<section class="team-section" id="how-we-worked">
    <h2>How we worked</h2>
    <p>We built the data pipeline, the cleaning and the notebook together. Every method lives in tested Python modules, and one notebook, <a href="https://github.com/epfl-ada/ada2026-ada-2026-project-group-72/blob/main/results.ipynb">results.ipynb</a>, is the scientific core: every number on this site comes from one of its cells. The website is built from small files of aggregates exported by the notebook, never from the trips themselves. We worked on separate branches and merged them on GitHub.</p>
  </section>

<section class="team-section" id="ai-use">
    <h2>AI use</h2>
    <p>We used an AI assistant throughout the project, and say so part by part in section 8 of the <a href="https://github.com/epfl-ada/ada2026-ada-2026-project-group-72/blob/main/results.ipynb">notebook</a>. For the analysis, it explained concepts and proposed method options among which we chose; it gave code skeletons and reviewed our code, which caught real bugs; it ran tests and long computations; and it drafted first versions of texts, in which we checked every number. For the website, it drafted code and text for parts of it, such as the menus, Mission B, and the lab and team pages, which we reviewed and edited. For the rest of the site, it helped propose layout and design options, provided code skeletons, reviewed our code to catch bugs and responsiveness issues, ran checks, and drafted initial text, all of which we reviewed, tested, edited before publishing and it drew the target and team portraits.</p>
    <p>We reviewed every AI-assisted part and take full responsibility for the work.</p>
  </section>
</main>
