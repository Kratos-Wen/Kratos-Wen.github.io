const siteIcon = (name) => `<img class="ui-icon" src="assets/icons/${name}.svg" alt="" width="18" height="18">`;

(() => {
  const bylines = [...document.querySelectorAll('#publications details.authors')];
  if (bylines.length) {
    const paperKey = element => element.closest('.publication').querySelector('[data-cite-key]').dataset.citeKey;
    // A history traversal may rebuild the page without restoring native disclosures.
    const saved = history.state?.selectedBylines;
    if (saved && performance.getEntriesByType('navigation')[0]?.type === 'back_forward') {
      for (const list of bylines) list.open = saved.open.includes(paperKey(list));
      const list = bylines.find(item => paperKey(item) === saved.paper);
      const link = list && [...list.querySelectorAll('a')].find(a => a.hash === saved.hash);
      if (link) {
        window.addEventListener('pageshow', () => requestAnimationFrame(() => {
          link.focus({preventScroll: true});
          link.scrollIntoView({block: 'nearest', behavior: 'instant'});
        }), {once: true});
      }
    }
    window.addEventListener('pagehide', () => {
      const open = bylines.filter(list => list.open).map(paperKey);
      const link = document.activeElement?.closest('.authors a');
      const selectedBylines = {open, paper: link && paperKey(link), hash: link?.hash};
      try {
        history.replaceState({...history.state, selectedBylines}, '');
      } catch {
        // Navigation still works when the browser restricts history writes.
      }
    });
  }

  const sections = [...document.querySelectorAll('.nav-links a[href^="#"]')]
    .map(link => ({link, section: document.getElementById(link.hash.slice(1))}))
    .filter(item => item.section);
  const pickers = [...document.querySelectorAll('.inquiry-topics .topic-picker')];
  if (sections.length || pickers.length) {
    // The same paper can appear in both Research and News. Restore the link
    // that was followed, not the first reference to that paper on the page.
    const sources = [...document.querySelectorAll(
      ':is(#research, #news, #questions) a:is([href^="publications.html#"], [href^="demos.html#"])'
    )].filter(link => !link.closest('#motion-entry'));
    const header = document.querySelector('.site-header');
    function readingArea(link) {
      const box = link.getBoundingClientRect();
      const start = header.getBoundingClientRect().bottom + 6;
      return {top: box.top, start, range: Math.max(1, innerHeight - start - box.height - 6)};
    }
    function saveReturn(position) {
      try {
        history.replaceState({...history.state, researchReturn: position}, '');
      } catch {
        // Native Back still works when the browser restricts history writes.
      }
    }
    sources.forEach(link => link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const {top, start, range} = readingArea(link);
      saveReturn({
        openGroups: pickers.map(group => group.open),
        section: link.closest('section').id, path: link.getAttribute('href'),
        fraction: Math.min(1, Math.max(0, (top - start) / range)), keyboard: event.detail === 0
      });
    }));
    window.addEventListener('pageshow', event => {
      const position = history.state?.researchReturn;
      if (!position) return;
      saveReturn();
      if (!event.persisted && performance.getEntriesByType('navigation')[0]?.type !== 'back_forward') return;
      // A rebuilt page can lose native disclosure state. Open the rows before measuring.
      if (position.openGroups) pickers.forEach((group, i) => { group.open = position.openGroups[i]; });
      requestAnimationFrame(() => {
        const link = sources.find(item => item.getAttribute('href') === position.path &&
          item.closest('section').id === position.section);
        if (!link?.getClientRects().length) return;
        // Rotation can change both the header height and the link's line breaks.
        const {top, start, range} = readingArea(link);
        const delta = top - (start + position.fraction * range);
        if (!event.persisted && (position.keyboard || position.section === 'questions')) {
          link.focus({preventScroll: true});
        }
        if (Math.abs(delta) >= 1) window.scrollBy({top: delta, behavior: 'instant'});
      });
    });
  }

  if (sections.length) {
    const query = document.querySelector('#resource-query');
    const resources = sections.find(item => item.link.hash === '#resources');
    let current;
    let endTarget = location.hash;
    let searchPosition;
    let pending = false;
    function updateLocation() {
      pending = false;
      const atEnd = document.documentElement.scrollHeight - scrollY <= innerHeight + 1;
      let next = atEnd ? sections.at(-1).link : null;
      for (const {link, section} of sections) {
        // Use the same offset as native fragment navigation, including subpixel rounding.
        const margin = parseFloat(getComputedStyle(section).scrollMarginTop);
        const top = section.getBoundingClientRect().top;
        if (!atEnd && top <= margin + 1) next = link;
        // A short result list and Contact can share the last possible scroll position.
        if (atEnd && top >= margin - 1 && link.hash === endTarget) {
          next = link;
          break;
        }
      }
      // A short search can move the page up. Blurring the input after the
      // list grows again shouldn't mark Publications until the reader scrolls.
      if (searchPosition !== scrollY) searchPosition = undefined;
      if (query && resources && (document.activeElement === query || searchPosition !== undefined)) {
        const box = query.getBoundingClientRect();
        if (box.top >= 0 && box.bottom <= innerHeight) next = resources.link;
      }
      if (next === current) return;
      current?.removeAttribute('aria-current');
      next?.setAttribute('aria-current', 'location');
      current = next;
    }
    function scheduleLocation() {
      if (pending) return;
      pending = true;
      requestAnimationFrame(updateLocation);
    }
    window.addEventListener('scroll', scheduleLocation, {passive: true});
    window.addEventListener('resize', scheduleLocation);
    function selectTarget(hash) {
      searchPosition = undefined;
      endTarget = hash;
      scheduleLocation();
    }
    window.addEventListener('hashchange', () => selectTarget(location.hash));
    window.addEventListener('pageshow', scheduleLocation);
    // Re-selecting the same fragment fires no hashchange.
    sections.forEach(({link}) => link.addEventListener('click', () => selectTarget(link.hash)));
    query?.addEventListener('focus', scheduleLocation);
    query?.addEventListener('blur', () => {
      if (endTarget === '#resources') searchPosition = scrollY;
      scheduleLocation();
    });
    query?.addEventListener('input', () => selectTarget('#resources'));
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(scheduleLocation);
      sections.forEach(({section}) => observer.observe(section));
    }
    updateLocation();
  }

  const top = document.createElement('button');
  top.type = 'button';
  top.className = 'icon-button back-to-top';
  top.setAttribute('aria-label', 'Back to top');
  top.title = 'Back to top';
  top.innerHTML = siteIcon('arrow-up');
  top.hidden = true;
  const brand = document.querySelector('.brand');
  // A 1080px reading column needs room on each side for the floating control.
  const wide = matchMedia('(min-width: 1240px)');
  function placeTop() {
    const focused = document.activeElement === top;
    if (wide.matches || !brand) document.body.append(top);
    else brand.after(top);
    if (focused) top.focus({preventScroll: true});
  }
  placeTop();
  wide.addEventListener('change', placeTop);
  top.addEventListener('click', () => {
    document.querySelector('.nav-menu[open]')?.removeAttribute('open');
    window.scrollTo({top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    brand?.focus({preventScroll: true});
  });
  const updateTop = () => { top.hidden = window.scrollY < 700; };
  window.addEventListener('scroll', updateTop, {passive: true});
  updateTop();
})();
