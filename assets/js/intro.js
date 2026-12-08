/* =========================================================
   Opening sequence — a small state machine.
   The current state is written in <section id="intro" data-state="...">,
   and the CSS decides what each state looks like.

   closed → opening → reading → exploding → done
   ========================================================= */
(function () {
  const intro = document.getElementById('intro');
  if (!intro) return;

  const envelope  = document.getElementById('envelope');
  const accept    = document.getElementById('accept');
  const debris    = document.getElementById('debris');
  const skip      = document.getElementById('skip-intro');

  // Timings in milliseconds — change them here to speed the intro up or slow it down.
  const T = { open: 1300, boom: 1500 };

  // Readers who asked for less motion skip the theatrics.
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const setState = (s) => { intro.dataset.state = s; };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  // 1. Click the envelope: the flap opens, then the full letter appears.
  envelope.addEventListener('click', async () => {
    if (intro.dataset.state !== 'closed') return;
    setState('opening');
    await wait(reducedMotion ? 0 : T.open);
    setState('reading');
    accept.focus({ preventScroll: true });
  });

  // 2. Accept the mission: the letter explodes, the title remains.
  accept.addEventListener('click', async () => {
    if (intro.dataset.state !== 'reading') return;

    if (!reducedMotion) {
      setState('exploding');
      spawnDebris();
      await wait(T.boom);
      debris.innerHTML = '';
    }
    setState('done');
    window.scrollTo({ top: intro.offsetTop });    // the letter is gone: show the title from its top
  });

  // 3. "Skip intro" jumps straight to the end state.
  skip.addEventListener('click', () => setState('done'));

  // Pieces of paper, ash, sparks and smoke flying out from the centre.
  function spawnDebris() {
    const kinds = [
      ['paper', 22], ['char', 10], ['spark', 12], ['smoke', 8],
    ];
    const rand = (a, b) => a + Math.random() * (b - a);
    const frag = document.createDocumentFragment();

    for (const [kind, count] of kinds) {
      for (let i = 0; i < count; i++) {
        const p = document.createElement('span');
        p.className = 'piece ' + kind;
        const angle = rand(0, Math.PI * 2);
        const dist  = kind === 'smoke' ? rand(60, 160) : rand(180, 520);
        const size  = kind === 'smoke' ? rand(50, 90) : kind === 'spark' ? rand(8, 16) : rand(14, 38);
        p.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
        p.style.setProperty('--dy', Math.sin(angle) * dist + rand(0, 120) + 'px'); // a bit of gravity
        p.style.setProperty('--rot', rand(-540, 540) + 'deg');
        p.style.setProperty('--w', size + 'px');
        p.style.setProperty('--h', (kind === 'paper' ? size * rand(.6, 1.3) : size) + 'px');
        p.style.setProperty('--d', rand(.9, 1.5) + 's');
        frag.appendChild(p);
      }
    }
    debris.appendChild(frag);
  }
})();
