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

  if (list?.childElementCount) {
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
