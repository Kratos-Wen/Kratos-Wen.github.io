(() => {
  const icon = (name) => `<img class="ui-icon" src="assets/icons/${name}.svg" alt="" width="18" height="18">`;

  const tools = document.querySelector('.publication-tools');
  if (tools) {
    const query = document.querySelector('#publication-query');
    const year = document.querySelector('#publication-year');
    const clear = tools.querySelector('.search-clear');
    const count = tools.querySelector('.publication-count');
    const empty = document.querySelector('.publication-empty');
    const normalize = (value) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const groups = [...document.querySelectorAll('.year-block')].map((block) => {
      const value = block.id.replace('year-', '');
      year.add(new Option(value, value));
      return {
        block,
        year: value,
        link: document.querySelector(`[aria-label="Publication years"] a[href="#${block.id}"]`),
        entries: [...block.querySelectorAll('.citation-list > li')].map((element) => ({
          element,
          text: normalize(element.textContent),
        })),
      };
    });
    const total = groups.reduce((sum, group) => sum + group.entries.length, 0);
    const filter = () => {
      const words = normalize(query.value).trim().split(/\s+/).filter(Boolean);
      let visible = 0;
      groups.forEach((group) => {
        let matches = 0;
        group.entries.forEach(({element, text}) => {
          const show = (!year.value || year.value === group.year) && words.every((word) => text.includes(word));
          element.hidden = !show;
          if (show) matches++;
        });
        group.block.hidden = matches === 0;
        if (group.link) group.link.hidden = matches === 0;
        visible += matches;
      });
      count.textContent = visible === total ? `${total} entries` : `${visible} of ${total} entries`;
      empty.hidden = visible > 0;
      clear.hidden = !query.value;
    };
    query.addEventListener('input', filter);
    year.addEventListener('change', filter);
    clear.addEventListener('click', () => {
      query.value = '';
      filter();
      query.focus();
    });
    tools.hidden = false;
    filter();
  }

  const thumbnails = document.querySelectorAll('.paper-thumb');
  if (thumbnails.length && typeof HTMLDialogElement !== 'undefined') {
    const dialog = document.createElement('dialog');
    dialog.className = 'figure-dialog';
    dialog.setAttribute('aria-labelledby', 'figure-title');
    dialog.innerHTML = `
      <div class="figure-header">
        <h2 id="figure-title"></h2>
        <button class="icon-button figure-close" type="button" aria-label="Close figure" title="Close figure">${icon('x')}</button>
      </div>
      <div class="figure-stage"><img class="figure-image" alt=""></div>
      <div class="figure-footer"><p class="figure-caption"></p><a class="figure-original">Original image</a></div>`;
    document.body.append(dialog);
    let trigger = null;
    const close = dialog.querySelector('.figure-close');
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => {
      document.body.classList.remove('figure-open');
      trigger?.focus({preventScroll: true});
    });
    thumbnails.forEach((thumbnail) => {
      const source = thumbnail.querySelector('img');
      if (!source) return;
      const media = document.createElement('div');
      media.className = 'paper-media';
      thumbnail.before(media);
      media.append(thumbnail);
      const expand = document.createElement('button');
      expand.type = 'button';
      expand.className = 'icon-button figure-expand';
      expand.setAttribute('aria-label', `Enlarge figure: ${source.alt}`);
      expand.title = 'Enlarge figure';
      expand.innerHTML = icon('expand');
      media.append(expand);
      expand.addEventListener('click', () => {
        trigger = expand;
        const image = dialog.querySelector('.figure-image');
        image.src = source.currentSrc || source.src;
        image.alt = source.alt;
        dialog.querySelector('#figure-title').textContent = thumbnail.closest('.publication').querySelector('h3').textContent;
        dialog.querySelector('.figure-caption').textContent = source.alt;
        dialog.querySelector('.figure-original').href = image.src;
        document.body.classList.add('figure-open');
        dialog.showModal();
        close.focus();
      });
    });
  }

  const sectionLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
  if (sectionLinks.length && 'IntersectionObserver' in window) {
    const visible = new Map();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => visible.set(entry.target.id, entry.isIntersecting));
      const current = sectionLinks.find((link) => visible.get(link.hash.slice(1)));
      sectionLinks.forEach((link) => {
        if (link === current) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }, {rootMargin: '-80px 0px -35% 0px'});
    sectionLinks.forEach((link) => {
      const section = document.querySelector(link.hash);
      if (section) observer.observe(section);
    });
  }

  const top = document.createElement('button');
  top.type = 'button';
  top.className = 'icon-button back-to-top';
  top.setAttribute('aria-label', 'Back to top');
  top.title = 'Back to top';
  top.innerHTML = icon('arrow-up');
  top.hidden = true;
  const contact = document.querySelector('#contact');
  const footer = document.querySelector('.site-footer');
  if (contact && footer && 'IntersectionObserver' in window) {
    footer.append(top);
    new IntersectionObserver(([entry]) => {
      top.classList.toggle('in-contact', entry.isIntersecting);
    }).observe(contact);
  } else {
    document.body.append(top);
  }
  top.addEventListener('click', () => {
    window.scrollTo({top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    document.querySelector('.brand')?.focus({preventScroll: true});
  });
  const updateTop = () => { top.hidden = window.scrollY < 700; };
  window.addEventListener('scroll', updateTop, {passive: true});
  updateTop();
})();
