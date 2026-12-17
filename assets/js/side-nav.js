/* =========================================================
   Menus — behaviour of the left section menu (_includes/side-nav.html).
   - Sections that are not on the page yet are greyed out ("coming soon")
     and start working as soon as an element with that id exists.
   - The section on screen is marked as current (red disc), and its
     "Analyst's notes" too once the reader has reached them.
   - The bar is hidden while the envelope intro fills the screen.
   The look is in main.css ("MENUS").
   ========================================================= */
(function () {
  const nav = document.querySelector('.side-nav');
  if (!nav) return;

  const LINE = 0.4;           // a section is "current" once its top passes 40 % of the screen height
  const intro = document.getElementById('intro');

  // Every link of the menu, with the element it points to (null if not on the page yet)
  const links = [...nav.querySelectorAll('.sn-link')].map((link) => ({
    link,
    item: link.classList.contains('sn-sublink') ? link : link.closest('.sn-item'),
    target: document.getElementById(link.dataset.anchor),
    sub: link.classList.contains('sn-sublink'),
  }));

  // Not on the page yet: greyed out, not clickable, skipped by the keyboard
  links.filter((l) => !l.target).forEach((l) => {
    l.item.classList.add('is-soon');
    l.link.setAttribute('aria-disabled', 'true');
    l.link.setAttribute('tabindex', '-1');
    l.link.title = 'Coming soon';
    l.link.addEventListener('click', (e) => e.preventDefault());
  });

  const sections = links.filter((l) => l.target && !l.sub);
  const notes = links.filter((l) => l.target && l.sub);

  // The last element whose top is above the line is the one being read
  function lastAbove(list, line) {
    let found = null;
    list.forEach((l) => { if (l.target.getBoundingClientRect().top <= line) found = l; });
    return found;
  }

  function update() {
    const line = window.innerHeight * LINE;

    // Hidden while the intro fills more than half of the screen
    const inIntro = intro && intro.getBoundingClientRect().bottom > window.innerHeight * 0.5;
    nav.classList.toggle('is-hidden', !!inIntro);

    const current = lastAbove(sections, line);
    // Analyst's notes: current only inside the current section
    const note = current ? lastAbove(notes.filter((n) => current.item.contains(n.link)), line) : null;

    links.forEach((l) => {
      const on = l === current || l === note;
      l.item.classList.toggle('is-current', on);
      if (on) l.link.setAttribute('aria-current', 'location');
      else l.link.removeAttribute('aria-current');
    });
  }

  // Update at most once per frame while scrolling or resizing
  let queued = false;
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; update(); });
  };
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  update();
})();
