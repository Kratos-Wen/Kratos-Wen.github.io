(() => {
  const more = document.querySelector('.more-resources');
  const list = more?.querySelector('ul');

  const firstStaticRow = list?.firstElementChild;

  function resourceLink(label, href, description) {
    const link = document.createElement('a');
    link.href = href;
    link.textContent = label;
    link.setAttribute('aria-label', description);
    return link;
  }

  researchDemos.forEach((work) => {
    const demo = resourceLink('Demo', `demos.html#${work.id}`, `${work.name}: demo and explanation`);
    const code = work.code && resourceLink('Code', work.code, `Code for ${work.name}`);

    // Populate links before the publication search indexes each entry.
    document.querySelectorAll(`[data-cite-key="${work.key}"]`).forEach((cite) => {
      const actions = cite.closest('.paper-links') || cite.parentElement;
      if (code && !actions.querySelector(`a[href="${work.code}"]`)) {
        cite.before(code.cloneNode(true), ' ');
      }
      cite.before(demo.cloneNode(true), ' ');
    });

    if (list && code && work.resourceSummary) {
      const row = document.createElement('li');
      const name = resourceLink(work.name, `publications.html#${work.key}`, `${work.name} publication`);
      name.className = 'resource-name';
      const topic = document.createElement('span');
      topic.textContent = work.resourceSummary;
      const links = document.createElement('div');
      links.className = 'resource-links';
      links.append(demo, code);
      row.append(name, topic, links);
      list.insertBefore(row, firstStaticRow);
    }
  });

  function enableResourceSearch() {
    const section = document.querySelector('#resources');
    const input = section.querySelector('#resource-query');
    const clear = section.querySelector('.search-clear');
    const status = section.querySelector('#resource-count');
    const groups = section.querySelectorAll('.resource-list');
    const normalize = text => text.normalize('NFKD').toLowerCase()
      .replace(/[\u0300-\u036f\u00ad\u200b]/g, '').replace(/[-\u2010-\u2015\u2212_]/g, '')
      .replace(/[^\p{L}\p{N}+]+/gu, ' ').trim();
    const compact = text => text.replaceAll(' ', '');
    const rows = [...section.querySelectorAll('.resource-list li')].map(row => {
      const name = row.querySelector('.resource-name');
      const topic = row.querySelector('span');
      const aliases = name.dataset.aliases || '';
      const title = typeof citationTitle === 'function' ? citationTitle(name.hash.slice(1)) : '';
      const heading = normalize(title);
      const code = row.querySelector('a[href^="https://github.com/"][aria-label^="Code"]');
      const repo = code ? code.pathname.split('/').pop() : '';
      const labels = Array.from(row.querySelectorAll('a, span'), item => item.textContent);
      const text = normalize([...labels, aliases, repo, code?.getAttribute('aria-label')].join(' '));
      return {row, text, topic, summary: topic.textContent, title, heading, key: compact(heading)};
    });

    // Only offer a direct paper for an unambiguous title or project name.
    const paperKeys = new Map();
    function indexPaper(label, id) {
      const key = compact(normalize(label));
      if (!key) return;
      if (!paperKeys.has(key)) paperKeys.set(key, new Set());
      paperKeys.get(key).add(id);
    }
    if (typeof citations !== 'undefined' && typeof citationTitle === 'function') {
      for (const id of Object.keys(citations)) {
        const title = citationTitle(id);
        indexPaper(title, id);
        const prefix = title.match(/^([\w+-]+):/);
        if (prefix) indexPaper(prefix[1], id);
      }
      document.querySelectorAll('.news-list a[href^="publications.html#"], .research-papers a[href^="publications.html#"]').forEach(link => {
        indexPaper(link.textContent, link.hash.slice(1));
      });
      researchDemos.forEach(work => indexPaper(work.name, work.key));
    }

    function showAlternative(key) {
      const ids = paperKeys.get(key);
      const id = ids?.size === 1 ? [...ids][0] : null;
      const title = id && citationTitle(id);
      const links = document.createElement('span');
      links.className = 'resource-alternative';
      if (title) {
        status.textContent = 'Matching publication';
        links.append(resourceLink(title, 'publications.html#' + id, title));
        const demo = researchDemos.find(work => work.key === id);
        if (demo) links.append(resourceLink('Demo', 'demos.html#' + demo.id, 'Demo for ' + demo.name));
      } else {
        status.textContent = 'No matching code or datasets.';
        const params = new URLSearchParams({q: input.value.trim()});
        links.append(resourceLink('Search publications', 'publications.html#filter?' + params, 'Search publications'));
      }
      status.append(links);
    }

    function filter() {
      const query = normalize(input.value);
      const terms = query.split(' ').filter(Boolean);
      const key = compact(query);
      // A full title takes precedence over a longer paper title containing the same words.
      const exact = key && rows.some(item => item.key === key);
      let matches = 0;
      for (const {row, text, topic, summary, title, heading, key: titleKey} of rows) {
        const direct = terms.every(term => text.includes(term));
        const matched = exact ? titleKey === key : direct ||
          terms.every(term => text.includes(term) || heading.includes(term));
        row.hidden = !matched;
        const description = matched && (exact || !direct) ? title : summary;
        if (topic.textContent !== description) topic.textContent = description;
        if (matched) matches++;
      }

      // Keep the user's disclosure state intact while showing matches from the full list.
      if (terms.length && more.contains(list)) more.after(list);
      if (!terms.length && !more.contains(list)) more.append(list);
      more.hidden = terms.length > 0;
      groups.forEach(group => {
        group.hidden = !group.querySelector('li:not([hidden])');
      });
      const [datasets, code, extra] = groups;
      datasets.previousElementSibling.hidden = datasets.hidden;
      code.previousElementSibling.hidden = code.hidden && extra.hidden;
      clear.hidden = !input.value;
      if (key && !matches) showAlternative(key);
      else status.textContent = key ? matches + ' of ' + rows.length + ' projects' : '';
    }

    function remember(position) {
      try {
        history.replaceState({...history.state, resourceQuery: input.value, resourceReturn: position}, '');
      } catch {
        // The list remains searchable when history writes are restricted.
      }
    }

    function update() {
      filter();
      remember();
    }

    function restore() {
      const query = history.state?.resourceQuery || '';
      if (query === input.value) return;
      input.value = query;
      filter();
    }

    function reset() {
      input.value = '';
      update();
      input.focus();
    }

    input.addEventListener('input', update);
    input.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !event.isComposing && input.value) {
        event.preventDefault();
        reset();
      }
    });
    clear.addEventListener('click', reset);
    input.parentElement.hidden = false;
    // Anchor Back to the project, even if content above the list changes height.
    section.addEventListener('click', event => {
      const row = event.target.closest('.resource-list a')?.closest('li');
      if (!row || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      remember({href: row.querySelector('.resource-name').href, top: row.getBoundingClientRect().top});
    });
    window.addEventListener('pageshow', event => {
      const position = history.state?.resourceReturn;
      if (!position) return;
      remember();
      if (event.persisted) return;
      requestAnimationFrame(() => {
        const name = [...section.querySelectorAll('.resource-name')].find(a => a.href === position.href);
        if (!name?.getClientRects().length) return;
        const top = name.closest('li').getBoundingClientRect().top;
        window.scrollBy({top: top - position.top, behavior: 'instant'});
      });
    });
    window.addEventListener('popstate', restore);
    restore();
  }

  if (list?.childElementCount) {
    const count = list.childElementCount;
    more.querySelector('summary span').textContent =
      `${count} more ${count === 1 ? 'project' : 'projects'} with code`;
    // Restore the list height before the browser restores the scroll position.
    more.open = history.state?.resourcesOpen === true;
    if (document.querySelector('#resource-query')) enableResourceSearch();
    more.addEventListener('toggle', () => {
      if (history.state?.resourcesOpen === more.open) return;
      try {
        history.replaceState({...history.state, resourcesOpen: more.open}, '');
      } catch {
        // The native disclosure still works if history writes are restricted.
      }
    });
  }
})();
