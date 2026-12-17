/* =========================================================
   Menus — behaviour of the left section menu (_includes/side-nav.html).
   - Sections that are not on the page yet are greyed out ("coming soon")
     and start working as soon as an element with that id exists.
   - The section on screen is marked as current (red disc), and its
     "Analyst's notes" too once the reader has reached them.
   - The bar is hidden while the envelope intro fills the screen.
   - Phones: the .sn-toggle pill shows the current section and opens the
     menu as a sheet from the bottom (closed by the backdrop, Escape or a link).
   The look is in main.css ("MENUS").
   ========================================================= */
(function () {
  const nav = document.querySelector('.side-nav');
  if (!nav) return;

  // a section is "current" once its top passes this share of the screen height:
  // 40 % by default; a page can set another value with `nav_line:` in its front matter (the lab: 20 %)
  const LINE = parseFloat(nav.dataset.line) || 0.4;
  const intro = document.getElementById('intro');
  const toggle = document.querySelector('.sn-toggle');
  const backdrop = document.querySelector('.sn-backdrop');
  const phone = window.matchMedia('(max-width: 860px)');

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
    if (toggle) toggle.classList.toggle('is-hidden', !!inIntro);

    const current = lastAbove(sections, line);
    // Analyst's notes: current only inside the current section
    const note = current ? lastAbove(notes.filter((n) => current.item.contains(n.link)), line) : null;

    links.forEach((l) => {
      const on = l === current || l === note;
      l.item.classList.toggle('is-current', on);
      if (on) l.link.setAttribute('aria-current', 'location');
      else l.link.removeAttribute('aria-current');
    });

    // Phone pill: marker and short name of the current section ("Mission B — The Duo" -> "Mission B")
    if (toggle) {
      const label = current ? current.link.querySelector('.sn-label').textContent.split(' — ')[0] : 'Menu';
      toggle.querySelector('.sn-toggle-marker').textContent = current ? current.link.querySelector('.sn-marker').textContent : '≡';
      toggle.querySelector('.sn-toggle-label').textContent = label;
      toggle.classList.toggle('has-current', !!current);
      toggle.setAttribute('aria-label', `Open the menu (current section: ${label})`);
    }
  }

  // Phone sheet: open and close
  function setOpen(open) {
    if (!toggle) return;
    const wasOpen = nav.classList.contains('is-open');
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    backdrop.hidden = !open;
    if (open) (nav.querySelector('.sn-link:not([aria-disabled])') || nav).focus();
    else if (wasOpen) toggle.focus();
  }
  if (toggle) {
    toggle.hidden = false;                       // without JavaScript the pill stays hidden
    toggle.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
    backdrop.addEventListener('click', () => setOpen(false));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
    // choosing a section closes the sheet (the page then scrolls to it)
    nav.addEventListener('click', (e) => { if (phone.matches && e.target.closest('a.sn-link:not([aria-disabled])')) setOpen(false); });
    // back to a large screen: no sheet
    phone.addEventListener('change', () => { if (!phone.matches) setOpen(false); });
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
