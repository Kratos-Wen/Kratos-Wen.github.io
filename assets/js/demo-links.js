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
      if (code && !cite.parentElement.querySelector(`a[href="${work.code}"]`)) {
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
    const normalize = text => text.toLowerCase().replace(/[-\u2010-\u2015_,]/g, '');
    const rows = [...section.querySelectorAll('li')].map(row => {
      const aliases = row.querySelector('.resource-name').dataset.aliases || '';
      const code = row.querySelector('a[href^="https://github.com/"][aria-label^="Code"]');
      const repo = code ? code.pathname.split('/').pop() : '';
      const labels = Array.from(row.querySelectorAll('a, span'), item => item.textContent);
      const text = normalize([...labels, aliases, repo, code?.getAttribute('aria-label')].join(' '));
      return {row, text};
    });

    function filter() {
      const terms = normalize(input.value).trim().split(/\s+/).filter(Boolean);
      let matches = 0;
      for (const {row, text} of rows) {
        row.hidden = !terms.every(term => text.includes(term));
        if (!row.hidden) matches++;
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
      status.textContent = !terms.length ? '' : matches ? matches + ' of ' + rows.length + ' projects' : 'No matching projects.';
    }

    function reset() {
      input.value = '';
      filter();
      input.focus();
    }

    input.addEventListener('input', filter);
    input.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !event.isComposing && input.value) {
        event.preventDefault();
        reset();
      }
    });
    clear.addEventListener('click', reset);
    input.parentElement.hidden = false;
  }

  if (list?.childElementCount) {
    if (document.querySelector('#resource-query')) enableResourceSearch();
    const count = list.childElementCount;
    more.querySelector('summary span').textContent =
      `${count} more ${count === 1 ? 'project' : 'projects'} with code`;
    // Restore the list height before the browser restores the scroll position.
    more.open = history.state?.resourcesOpen === true;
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
