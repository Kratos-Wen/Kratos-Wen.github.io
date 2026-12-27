(() => {
  const icon = (name) => `<img class="ui-icon" src="assets/icons/${name}.svg" alt="" width="18" height="18">`;

  const tools = document.querySelector('.publication-tools');
  if (tools) {
    const query = document.querySelector('#publication-query');
    const year = document.querySelector('#publication-year');
    const clear = tools.querySelector('.search-clear');
    const count = tools.querySelector('.publication-count');
    const empty = document.querySelector('.publication-empty');
    const normalize = value => value.normalize('NFKD').toLowerCase()
      .replace(/[\u0300-\u036f\u00ad\u200b]/g, '').replace(/\u00df/g, 'ss')
      .replace(/[\u2010-\u2015\u2212]/g, '-');
    const titleKey = value => value.replace(/\s+/g, '').replace(/\.$/, '');

    // Search within a single byline name, not a combination of different people.
    const names = new Map();
    const givenNames = new Set();
    const families = new Set();
    function indexName(value) {
      const [last, first] = value.split(', ');
      const display = first + ' ' + last;
      givenNames.add(normalize(first));
      families.add(normalize(last));
      names.set(normalize(display), display);
      names.set(normalize(last + ' ' + first), display);
      const initials = first.split(/\s+/).map(part => part[0] + '.').join(' ');
      return {display, family: normalize(last), printed: normalize(initials + ' ' + last)};
    }

    function identifier(value) {
      let token = value.toLowerCase();
      if (/^(?:https?:\/\/)?(?:(?:www|dx|export)\.)?(?:arxiv|doi)\.org\//.test(token)) {
        try {
          const url = new URL(token.startsWith('http') ? token : 'https://' + token);
          token = decodeURIComponent(url.pathname).toLowerCase().replace(/\/$/, '');
          token = url.hostname.endsWith('arxiv.org')
            ? token.replace(/^\/(?:abs|pdf|html)\//, 'arxiv:') : 'doi:' + token.slice(1);
        } catch {
          return null;
        }
      }
      token = token.replace(/[.,;]$/, '');
      const arxiv = token.match(/^(?:arxiv:)?(\d{4}\.\d{4,5})(?:v\d+)?(?:\.pdf)?$/);
      if (arxiv) return 'arxiv:' + arxiv[1];
      const doi = token.match(/^(?:doi:)?(10\.\d{4,9}\/\S+)$/);
      return doi ? 'doi:' + doi[1] : null;
    }

    function indexPaper(element) {
      const {authors, project, arxiv, doi} = element.dataset;
      const links = [...element.querySelectorAll('a[href]')].map(a => a.href);
      const ids = [...links, arxiv, doi].filter(Boolean).map(identifier).filter(Boolean);
      return {
        element, ids, project,
        text: normalize(element.textContent),
        title: titleKey(normalize(element.querySelector('strong').textContent)),
        authors: authors ? authors.split('; ').map(indexName) : [],
      };
    }

    const groups = [...document.querySelectorAll('.year-block')].map((block) => {
      const value = block.id.replace('year-', '');
      year.add(new Option(value, value));
      return {
        block,
        year: value,
        link: document.querySelector('[aria-label="Publication years"] a[href="#' + block.id + '"]'),
        entries: [...block.querySelectorAll('.citation-list > li')].map(indexPaper),
      };
    });
    const total = groups.reduce((sum, group) => sum + group.entries.length, 0);
    const longestName = Math.max(0, ...[...names.keys()].map(name => name.split(' ').length));
    function terms(value) {
      const words = value.replace(/\b(arxiv|doi):\s+(?=\d)/g, '$1:').split(/\s+/).filter(Boolean);
      // A given name and surname must belong to one person. Two surnames can be separate filters.
      if (words.length === 2) {
        const [first, last] = words.map(word => word.replace(/,$/, ''));
        if (givenNames.has(first) && !families.has(first) && families.has(last) &&
            !names.has(first + ' ' + last)) return [{word: value}];
      }
      const result = [];
      for (let i = 0; i < words.length;) {
        let author, end;
        for (end = Math.min(words.length, i + longestName); end > i + 1; end--) {
          author = names.get(words.slice(i, end).join(' ').replace(/,/g, ''));
          if (author) break;
        }
        if (author) {
          result.push({author});
          i = end;
        } else {
          const word = words[i++];
          result.push({word, id: identifier(word)});
        }
      }
      return result;
    }

    function matches(paper, term, hints) {
      if (term.author) {
        const author = paper.authors.find(a => a.display === term.author);
        if (!author) return false;
        if (!paper.text.includes(author.printed)) hints.add(term.author);
        return true;
      }
      const {word, id} = term;
      if (paper.text.includes(word)) return true;
      if (id && paper.ids.includes(id)) {
        hints.add(id.replace('arxiv:', 'arXiv:').replace('doi:', 'DOI: '));
        return true;
      }
      if (paper.project && normalize(paper.project).replaceAll('-', '') === word.replaceAll('-', '')) {
        hints.add(paper.project);
        return true;
      }
      const author = paper.authors.find(a => a.family === word);
      if (!author) return false;
      hints.add(author.display);
      return true;
    }

    const filter = () => {
      const input = normalize(query.value).trim();
      const words = terms(input);
      // A PDF title may lose spaces when its line breaks are pasted into a search box.
      const title = titleKey(input);
      let visible = 0;
      groups.forEach((group) => {
        let countInYear = 0;
        group.entries.forEach(paper => {
          const {element} = paper;
          const hints = new Set();
          const show = (!year.value || year.value === group.year) &&
            (title === paper.title || words.every(term => matches(paper, term, hints)));
          element.hidden = !show;
          element.querySelector('.search-match')?.remove();
          if (!show) return;
          countInYear++;
          if (hints.size) {
            const note = document.createElement('small');
            note.className = 'search-match';
            note.textContent = 'Matched: ' + [...hints].join(' · ');
            element.append(note);
          }
        });
        group.block.hidden = countInYear === 0;
        if (group.link) group.link.hidden = countInYear === 0;
        visible += countInYear;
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
