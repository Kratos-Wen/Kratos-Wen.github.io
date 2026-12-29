(() => {
  const icon = (name) => `<img class="ui-icon" src="assets/icons/${name}.svg" alt="" width="18" height="18">`;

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

  const tools = document.querySelector('.publication-tools');
  if (tools) {
    const query = document.querySelector('#publication-query');
    const year = document.querySelector('#publication-year');
    const resource = document.createElement('select');
    resource.id = 'publication-resource';
    resource.setAttribute('aria-label', 'Publication resources');
    resource.autocomplete = 'off';
    resource.add(new Option('All resources', ''));
    const firstAuthor = document.createElement('input');
    firstAuthor.type = 'checkbox';
    firstAuthor.id = 'publication-first';
    firstAuthor.autocomplete = 'off';
    const order = document.createElement('label');
    order.className = 'publication-order';
    const orderLabel = document.createElement('span');
    orderLabel.innerHTML = 'Di Wen <span class="order-detail">listed </span>first';
    order.append(firstAuthor, orderLabel);
    const clear = tools.querySelector('.search-clear');
    const count = tools.querySelector('.publication-count');
    const empty = document.querySelector('.publication-empty');
    const normalize = value => value.normalize('NFKD').toLowerCase()
      .replace(/[\u0300-\u036f\u00ad\u200b]/g, '').replace(/\u00df/g, 'ss')
      .replace(/[\u2010-\u2015\u2212]/g, '-');
    // Ignore PDF line breaks and citation punctuation, but keep project suffixes like ++.
    const titleKey = value => value.replace(/[^\p{L}\p{N}+]/gu, '');

    // Search within a single byline name, not a combination of different people.
    const names = new Map();
    const givenNames = new Set();
    const families = new Set();
    // A printed byline like "Y. Chen" can denote several different authors.
    function addName(key, display) {
      const normalized = normalize(key);
      if (!names.has(normalized)) names.set(normalized, new Set());
      names.get(normalized).add(display);
    }

    function indexName(value) {
      const [last, first] = value.split(', ');
      const display = first + ' ' + last;
      givenNames.add(normalize(first));
      families.add(normalize(last));
      const initials = first.split(/\s+/).map(part => part[0] + '.').join(' ');
      const printed = initials + ' ' + last;
      addName(display, display);
      addName(last + ' ' + first, display);
      // Match citation styles such as "D. P. Paudel", "DP Paudel" and "Paudel, D P".
      const spaced = initials.replaceAll('.', '');
      for (const short of [initials, spaced, spaced.replaceAll(' ', '')]) {
        addName(short + ' ' + last, display);
        addName(last + ' ' + short, display);
      }
      return {display, family: normalize(last), printed: normalize(printed)};
    }

    const identifier = typeof citationIdentifier === 'function' ? citationIdentifier : () => null;

    // Single-token title prefixes, repository names and explicit aliases are the only names we can join across spaces.
    const projectNames = new Set();
    const projectKey = word => word.replaceAll('-', '');

    const venueCodes = new Set();
    function indexPaper(element, year) {
      const venue = element.querySelector('em')?.textContent || '';
      for (const code of venue.match(/\b[A-Z][a-zA-Z]*[A-Z][a-zA-Z]*\b/g) || []) {
        venueCodes.add(code.toLowerCase());
      }
      const {authors, project, arxiv, doi} = element.dataset;
      const title = element.querySelector('strong');
      const heading = title.textContent;
      const prefix = heading.match(/^([\w+-]+):/);
      const family = prefix && projectKey(normalize(prefix[1].split(/[-_+]/)[0]));
      const projects = new Map();
      const links = [...element.querySelectorAll('.citation-actions a[href]')];
      const repos = typeof researchResources === 'function' ? researchResources(links) : {keys: new Set(), names: []};
      const labels = [...repos.names];
      if (project) {
        const aliases = project.split(/\s+/);
        labels.push(...aliases);
        // The first alias is the public name; keep it out of the citation text.
        if (!normalize(heading).includes(normalize(aliases[0]))) title.dataset.projectName = aliases[0];
      }
      if (prefix) labels.push(prefix[1]);
      for (const label of labels) {
        const key = projectKey(normalize(label));
        projects.set(key, label);
        projectNames.add(key);
      }
      const bylineNames = authors ? authors.split('; ').map(indexName) : [];
      const paper = links.find(a => a.textContent.trim() === 'Paper') ||
        links.find(a => a.textContent.trim() === 'PDF');
      if (paper && !title.querySelector('a')) {
        const link = document.createElement('a');
        link.href = paper.href;
        if (paper.hasAttribute('aria-label')) link.title = paper.getAttribute('aria-label');
        link.append(...title.childNodes);
        title.append(link);
      }
      const ids = [...links.map(a => a.href), arxiv, doi].filter(Boolean).map(identifier)
        .filter(id => id?.startsWith('arxiv:') || id?.startsWith('doi:'));
      return {
        element, year, ids, projects, family,
        resourceKeys: repos.keys,
        resources: new Set(links.map(a => a.textContent.trim())),
        text: normalize(element.textContent),
        heading, title: titleKey(normalize(heading)),
        listedFirst: bylineNames[0]?.display === 'Di Wen',
        authors: bylineNames,
      };
    }

    const groups = [...document.querySelectorAll('.year-block')].map((block) => {
      const value = block.id.replace('year-', '');
      year.add(new Option(value, value));
      return {
        block,
        year: value,
        link: document.querySelector('[aria-label="Publication years"] a[href="#' + block.id + '"]'),
        entries: [...block.querySelectorAll('.citation-list > li')].map(row => indexPaper(row, value)),
      };
    });
    const papers = groups.flatMap(group => group.entries);

    // Only public paper titles belong in browser tabs, never a pasted search or citation.
    const archiveTitle = document.title;
    function updatePaperTitle() {
      const target = document.getElementById(location.hash.slice(1));
      const paper = target && !target.hidden && papers.find(item => item.element === target);
      const title = paper ? paper.heading.replace(/\.$/, '') + ' · Di Wen' : archiveTitle;
      if (document.title !== title) document.title = title;
    }

    // Native tab navigation can leave the previous paper's actions under the sticky header.
    const header = document.querySelector('.site-header');
    tools.closest('.publication-archive').addEventListener('focusin', ({target}) => {
      const row = target.closest('.citation-list > li');
      if (!row || !target.matches(':focus-visible')) return;
      const top = header.getBoundingClientRect().bottom + 8;
      const bottom = document.documentElement.clientHeight - 8;
      const box = target.getBoundingClientRect();
      // Keep the title in view unless the entry is too tall for the viewport.
      const start = row.getBoundingClientRect().top;
      const first = box.bottom - start <= bottom - top ? start : box.top;
      if (first < top) window.scrollBy({top: first - top, behavior: 'instant'});
      else if (box.bottom > bottom) window.scrollBy({top: box.bottom - bottom, behavior: 'instant'});
    });

    function linkedPublication(input) {
      const match = typeof researchLink === 'function' && researchLink(input);
      // Keep the existing publication arXiv and DOI match labels.
      if (!match || /^(arxiv|doi):/.test(match.identifier)) return;
      const paper = papers.find(item => match.resource
        ? item.resourceKeys.has(match.resource) : item.element.id === match.id);
      if (paper) return {...match, paper};
    }

    const byTitle = [...papers].sort((a, b) => b.title.length - a.title.length);
    const citedPaper = input => typeof referenceTitle === 'function' && referenceTitle(input, byTitle);

    // Keep an editable paste in the field, but never carry BibTeX notes into history or shared links.
    function publicQuery(value = '') {
      if (!value.trimStart().startsWith('@')) return value;
      return citedPaper(normalize(value).trim())?.heading || '';
    }

    const byline = document.querySelector('#paper-authors');
    if (byline?.showModal) {
      const body = byline.querySelector('.byline-body');
      const list = body.querySelector('ol');
      const authorCounts = new Map();
      for (const {authors} of papers) {
        for (const name of new Set(authors.map(author => author.display))) {
          authorCounts.set(name, (authorCounts.get(name) || 0) + 1);
        }
      }
      for (const {element, authors} of papers) {
        const more = element.querySelector('.byline-more');
        if (!authors.length) continue;
        const title = element.querySelector('strong').textContent;
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'byline-more';
        button.textContent = more ? more.textContent : 'Authors';
        if (more) button.insertAdjacentHTML('beforeend', icon('chevron-right'));
        button.setAttribute('aria-haspopup', 'dialog');
        button.setAttribute('aria-label', `Show all ${authors.length} authors: ${title}`);
        button.title = `Show all ${authors.length} authors`;
        button.addEventListener('click', () => {
          byline.querySelector('h2').textContent = `${authors.length} authors`;
          body.querySelector('p').textContent = title;
          list.replaceChildren(...authors.map(({display}) => {
            const item = document.createElement('li');
            const size = authorCounts.get(display);
            if (display === 'Di Wen' || size === 1) {
              item.textContent = display;
              if (display === 'Di Wen') item.className = 'byline-self';
              return item;
            }
            const find = document.createElement('button');
            find.type = 'button';
            find.className = 'byline-search';
            find.title = `Show all ${size} papers with ${display} in this archive`;
            find.setAttribute('aria-label', find.title);
            const number = document.createElement('span');
            number.textContent = size + ' papers';
            find.append(display + ' ', number);
            find.addEventListener('click', () => {
              byline.close();
              searchAuthor(display, element);
            });
            item.append(find);
            return item;
          }));
          byline.showModal();
          body.scrollTop = 0;
        });
        if (more) more.replaceWith(button);
        else element.querySelector('.citation-actions .cite-button')?.before(button);
      }
      byline.addEventListener('click', event => {
        if (event.target !== byline) return;
        const box = byline.getBoundingClientRect();
        if (event.clientX < box.left || event.clientX > box.right ||
            event.clientY < box.top || event.clientY > box.bottom) byline.close();
      });
    }

    const total = papers.length;
    const resourceWords = new Map();
    for (const kind of ['Demo', 'Code', 'Dataset', 'Figure']) {
      if (papers.some(paper => paper.resources.has(kind))) {
        const word = kind.toLowerCase();
        resource.add(new Option(kind, kind));
        resourceWords.set(word, kind);
        if (kind !== 'Code') resourceWords.set(word + 's', kind);
      }
    }
    if (resource.length > 1) year.after(resource);
    const reset = document.createElement('button');
    reset.type = 'button';
    reset.className = 'publication-reset';
    reset.textContent = 'Reset';
    reset.setAttribute('aria-label', 'Reset all publication filters');
    const results = document.createElement('div');
    results.className = 'publication-summary';
    count.before(order, results);
    const share = document.createElement('button');
    share.type = 'button';
    share.className = 'icon-button share-results';
    share.innerHTML = icon('link');
    share.title = 'Copy link to these results';
    share.setAttribute('aria-label', share.title);
    const manual = document.createElement('input');
    manual.type = 'url';
    manual.className = 'results-url';
    manual.readOnly = true;
    manual.hidden = true;
    manual.setAttribute('aria-label', 'Results link selected for copying');
    const download = document.createElement('button');
    download.hidden = typeof citations === 'undefined' || papers.some(({element}) => !citations[element.id]?.bibtex);
    download.type = 'button';
    download.className = 'icon-button download-results';
    download.innerHTML = icon('download') + '<span>.bib</span>';
    download.addEventListener('click', () => {
      // Read the displayed order, including any exact project match promoted within a year.
      const rows = document.querySelectorAll('.citation-list > li:not([hidden])');
      const entries = Array.from(rows, row => citations[row.id].bibtex.trim());
      const file = document.createElement('a');
      file.download = entries.length === 1 ? rows[0].id + '.bib' : 'di-wen-' + entries.length + '-publications.bib';
      file.href = 'data:application/x-bibtex;charset=utf-8,' + encodeURIComponent(entries.join('\n\n') + '\n');
      file.click();
    });
    results.append(reset, count, share, download);
    tools.append(manual);

    // Only explicit shares include filters. A fragment keeps them out of HTTP requests.
    const sharedPrefix = '#filter?';
    function resultsFragment(input) {
      const params = new URLSearchParams();
      if (input) params.set('q', input);
      if (year.value) params.set('year', year.value);
      if (resource.value) params.set('with', resource.value);
      if (firstAuthor.checked) params.set('first', '1');
      return sharedPrefix + params;
    }

    let shareVersion = 0;
    share.addEventListener('click', async () => {
      const version = ++shareVersion;
      const input = publicQuery(query.value).trim();
      const linked = linkedPublication(input);
      const paper = linked?.paper || citedPaper(normalize(input));
      // Rebuild a recognized demo position without forwarding the pasted URL's query string.
      const sharedQuery = linked?.moment
        ? `https://diwen.ai/demos.html#${linked.work.id}&${linked.moment[0]}`
        : paper?.heading || input;
      const url = 'https://diwen.ai/publications.html' + resultsFragment(sharedQuery);
      try {
        await navigator.clipboard.writeText(url);
        if (version !== shareVersion) return;
        manual.hidden = true;
        count.textContent = 'Copied';
        setTimeout(() => {
          if (version === shareVersion) updateCount();
        }, 1800);
      } catch {
        if (version !== shareVersion) return;
        updateCount();
        manual.value = url;
        manual.hidden = false;
        manual.focus();
        manual.select();
      }
    });
    count.tabIndex = -1;
    const longestName = Math.max(0, ...[...names.keys()].map(name => name.split(' ').length));
    // Expand venue shorthand only, keeping project names and identifiers intact.
    function expandVenue(match, space, code, year) {
      if (code === 'acmmm') return space + 'acm mm 20' + year;
      return venueCodes.has(code) ? space + code + ' 20' + year : match;
    }

    function terms(value) {
      const words = value.replace(/\b(arxiv|doi):\s+(?=\d)/g, '$1:')
        .replace(/(^|\s)([a-z]+)\s*['\u2019-]?(?:20)?(\d{2})(?=\s|$)/g, expandVenue)
        .replace(/(?:^|\s)(?:[a-z]\.)+(?=[a-z])/g, initials => initials.replaceAll('.', '. '))
        .split(/\s+/).filter(Boolean);
      // Prefer "IMPACT HOI" to separate matches for "IMPACT" and "HOI".
      for (let i = 0; i < words.length - 1; i++) {
        for (let end = Math.min(words.length, i + 4); end > i + 1; end--) {
          const joined = words.slice(i, end).join('');
          if (!projectNames.has(projectKey(joined))) continue;
          words.splice(i, end - i, joined);
          break;
        }
      }
      // A given name and surname must belong to one person. Two surnames can be separate filters.
      if (words.length === 2) {
        const [first, last] = words.map(word => word.replace(/,$/, ''));
        if (givenNames.has(first) && !families.has(first) && families.has(last) &&
            !names.has(first + ' ' + last)) return [{word: value}];
      }
      const result = [];
      for (let i = 0; i < words.length;) {
        let authors, end;
        for (end = Math.min(words.length, i + longestName); end > i + 1; end--) {
          const phrase = words.slice(i, end).join(' ').replace(/,/g, '');
          const key = phrase.replace(/\.$/, '');
          authors = names.get(phrase) || names.get(key);
          if (authors) break;
          // Never combine an unrelated initial with a known surname.
          const initials = key.match(/^(?:[a-z]\.? )+(.+)$/);
          const reversed = key.match(/^(.+) [a-z]$/);
          if ((initials && families.has(initials[1])) ||
              (reversed && end === words.length && families.has(reversed[1]))) {
            authors = new Set();
            break;
          }
        }
        if (authors) {
          result.push({authors});
          i = end;
        } else {
          const word = words[i++];
          // Match standalone resource terms against links, not title prefixes like "demonstrations".
          const kind = resourceWords.get(word);
          result.push(kind ? {kind} : {word, id: identifier(word)});
        }
      }
      return result;
    }

    function matches(paper, term, hints) {
      if (term.kind) return paper.resources.has(term.kind);
      if (term.authors) {
        const matched = paper.authors.filter(a => term.authors.has(a.display));
        for (const author of matched) {
          if (term.authors.size > 1 || !paper.text.includes(author.printed)) hints.add(author.display);
        }
        return matched.length > 0;
      }
      const {word, id} = term;
      // Use the archive year, not an earlier online publication date.
      if (/^20\d{2}$/.test(word)) return paper.year === word;
      const key = projectKey(word);
      // Match INSPECT as a project, not as the first letters of "inspection".
      if (projectNames.has(key) && !paper.projects.has(key) && key !== paper.family) return false;
      if (paper.text.includes(word)) return true;
      if (id && paper.ids.includes(id)) {
        hints.add(id.replace('arxiv:', 'arXiv:').replace('doi:', 'DOI: '));
        return true;
      }
      const project = paper.projects.get(key);
      if (project) {
        hints.add(project);
        return true;
      }
      const author = paper.authors.find(a => a.family === word);
      if (!author) return false;
      hints.add(author.display);
      return true;
    }

    function showAlternatives(years, sameYear, allYears, otherPositions) {
      const n = years.reduce((sum, item) => sum + item.size, 0);
      const relax = resource.value && allYears > 0;
      const descriptions = {Demo: 'a demo', Code: 'code', Dataset: 'a dataset', Figure: 'a figure'};
      const message = n ? `No matches in ${year.value}.` :
        relax ? `No matches with ${descriptions[resource.value]}.` :
        otherPositions ? 'No matches with Di Wen listed first.' : 'No matches in any year.';
      empty.textContent = message;
      const choices = document.createElement('span');
      choices.className = 'publication-alternatives';

      function offer(label, nextYear, nextResource = resource.value, firstOnly = firstAuthor.checked) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = label;
        button.addEventListener('click', () => {
          firstAuthor.checked = firstOnly;
          resource.value = nextResource;
          if (nextYear === null) query.value = '';
          else year.value = nextYear;
          filter();
          // The activated button disappeared. Continue at the first matching year.
          const first = groups.find(group => !group.block.hidden);
          const heading = first.block.querySelector('h3');
          heading.tabIndex = -1;
          heading.focus({preventScroll: true});
          const top = heading.getBoundingClientRect().top;
          const margin = document.querySelector('.site-header').offsetHeight + 12;
          if (top < margin || top > innerHeight - 160) {
            window.scrollBy({top: top - margin, behavior: 'instant'});
          }
        });
        choices.append(button);
      }

      if (!n && relax) {
        const size = sameYear || allYears;
        const scope = sameYear || !year.value ? '' : ' across all years';
        offer(`Show ${size} ${size === 1 ? 'match' : 'matches'}${scope} without resource filter`, sameYear ? year.value : '', '');
      } else if (!n && otherPositions) {
        const {year: nextYear, resource: nextResource} = otherPositions;
        offer('Include other author positions' + (nextYear === year.value ? '' : ' across all years') +
          (nextResource === resource.value ? '' : ' without resource filter'), nextYear, nextResource, false);
      } else if (!n) {
        offer(year.value ? `Browse ${year.value}` : 'Browse all publications', null, '', false);
      } else if (years.length === 1) {
        offer(`Show ${n} ${n === 1 ? 'result' : 'results'} from ${years[0].year}`, years[0].year);
      } else {
        offer(`All ${n} results`, '');
        for (const item of years) offer(`${item.year} (${item.size})`, item.year);
      }
      empty.append(choices);
      const summary = document.createElement('span');
      summary.className = 'visually-hidden';
      summary.textContent = ' ' + message + ' ' + choices.firstElementChild.textContent;
      count.append(summary);
    }

    function restoreFilters() {
      let saved = history.state?.publicationFilters;
      if (!saved && location.hash.startsWith(sharedPrefix)) {
        const params = new URLSearchParams(location.hash.slice(sharedPrefix.length));
        saved = {
          query: params.get('q') || '', year: params.get('year') || '',
          resource: params.get('with') || '', firstOnly: params.get('first') === '1',
        };
      }
      if (!saved) return;
      firstAuthor.checked = Boolean(saved.firstOnly);
      query.value = publicQuery(saved.query);
      year.value = saved.year;
      if (year.selectedIndex < 0) year.value = '';
      resource.value = saved.resource || '';
      if (resource.selectedIndex < 0) resource.value = '';
    }

    // Promote an exact project within its year in both reading and tab order.
    function prioritizeProject(group, key) {
      const entries = group.entries;
      const match = key && entries.find(paper => !paper.element.hidden && paper.projects.has(key));
      const first = match && entries.find(paper => !paper.element.hidden);
      const next = match !== first ? match : undefined;
      if (group.promoted === next && (!next || next.element.nextElementSibling === first.element)) return;
      if (group.promoted) {
        const previous = entries[entries.indexOf(group.promoted) - 1];
        previous.element.after(group.promoted.element);
      }
      if (next) first.element.before(next.element);
      group.promoted = next;
    }

    // Paint ranges without wrapping links or changing copied citation text.
    const highlights = window.CSS?.highlights && window.Highlight ? new Highlight() : null;
    if (highlights) CSS.highlights.set('publication-match', highlights);

    function highlightMatches(paper, keywords, phrase) {
      const nodes = document.createTreeWalker(paper.element, NodeFilter.SHOW_TEXT);
      const title = normalize(paper.heading);
      let offset = 0;
      // A PDF excerpt can omit punctuation, spaces or a line-end hyphen.
      const letters = phrase && [...title.matchAll(/[\p{L}\p{N}+]/gu)];
      const start = phrase && letters.findIndex(({index}, i) => {
        if (!paper.title.startsWith(phrase, i)) return false;
        const last = letters[i + phrase.length - 1];
        return last && !/[\p{L}\p{N}+]/u.test(title[index - 1] || '') &&
          !/[\p{L}\p{N}+]/u.test(title[last.index + last[0].length] || '');
      });
      while (nodes.nextNode()) {
        const node = nodes.currentNode;
        if (node.parentElement.closest('.citation-actions, button, .search-match')) continue;
        // A title can span several text nodes, as in M2-Occ with a superscript.
        const inTitle = node.parentElement.closest('strong:first-child');
        const text = inTitle ? title : normalize(node.data);
        const from = inTitle ? offset : 0;
        if (inTitle) offset += node.length;
        if (text.length !== (inTitle ? paper.heading.length : node.length)) continue;

        function paint(left, right) {
          if (left >= from + node.length || right <= from) return;
          const range = new Range();
          range.setStart(node, Math.max(0, left - from));
          range.setEnd(node, Math.min(node.length, right - from));
          highlights.add(range);
        }

        if (phrase) {
          if (inTitle && start >= 0) {
            const last = letters[start + phrase.length - 1];
            paint(letters[start].index, last.index + last[0].length);
          }
          continue;
        }
        for (const word of keywords) {
          for (let i = text.indexOf(word); i !== -1; i = text.indexOf(word, i + word.length)) {
            if (i && /\p{L}/u.test(text[i - 1])) continue;
            paint(i, i + word.length);
          }
        }
      }
    }

    let visible;
    function updateCount() {
      count.textContent = visible === total ? `${total} entries` : `${visible} of ${total}`;
      if (visible !== total) {
        const unit = document.createElement('span');
        unit.className = 'count-unit';
        unit.textContent = ' entries';
        count.append(unit);
      }
    }

    const filter = (navigating = false) => {
      const input = normalize(query.value).trim();
      const linked = linkedPublication(query.value.trim());
      const reference = linked?.paper || citedPaper(input);
      showDemoPosition(linked);
      const excerpt = !reference && typeof titleExcerpt === 'function' ? titleExcerpt(input) : null;
      const words = reference || excerpt?.quoted ? [] : terms(input);
      const textTerms = words.filter(term => !term.kind);
      const project = textTerms.length === 1 && textTerms[0].word ? projectKey(textTerms[0].word) : '';
      highlights?.clear();
      const keywords = new Set(words.map(term => term.word).filter(word => word?.length > 1));
      const authorTerms = words.filter(term => term.authors);
      const phrase = excerpt && titleKey(input);
      const alternatives = [];
      let otherPositions;
      visible = 0;
      const resourceCounts = new Map();
      let sameYear = 0, allYears = 0;
      groups.forEach((group) => {
        let countInYear = 0;
        const inYear = !year.value || year.value === group.year;
        group.entries.forEach(paper => {
          const {element} = paper;
          const hints = new Set();
          const found = reference ? paper.title === reference.title
            : excerpt?.matches(paper.heading) || (!excerpt?.quoted && words.every(term => matches(paper, term, hints)));
          if (firstAuthor.checked && !paper.listedFirst) {
            element.hidden = true;
            element.querySelector('.search-match')?.remove();
            // Keep compatible filters if the search only matches other byline positions.
            if (found) {
              const keepResource = paper.resources.has(resource.value) ? resource.value : '';
              if (!otherPositions || (keepResource && !otherPositions.resource) ||
                  (keepResource === otherPositions.resource && inYear)) {
                otherPositions = {year: inYear ? year.value : '', resource: keepResource};
              }
            }
            return;
          }
          if (found) {
            allYears++;
            if (inYear) {
              sameYear++;
              // Count before applying the resource dropdown so each option predicts a switch.
              for (const kind of paper.resources) {
                resourceCounts.set(kind, (resourceCounts.get(kind) || 0) + 1);
              }
            }
          }
          const matched = found && (!resource.value || paper.resources.has(resource.value));
          if (matched) countInYear++;
          const show = matched && inYear;
          element.hidden = !show;
          element.querySelector('.search-match')?.remove();
          if (!show) return;
          if (hints.size) {
            const note = document.createElement('small');
            note.className = 'search-match';
            note.textContent = 'Matched: ' + [...hints].join(' · ');
            element.append(note);
          }
        });
        group.block.hidden = !inYear || countInYear === 0;
        if (group.link) group.link.hidden = group.block.hidden;
        prioritizeProject(group, group.block.hidden || countInYear < 2 ? '' : project);
        if (inYear) visible += countInYear;
        else if (countInYear) alternatives.push({year: group.year, size: countInYear});
      });
      for (const option of resource.options) {
        if (!option.value) continue;
        const label = `${option.value} (${resourceCounts.get(option.value) || 0})`;
        if (option.text !== label) option.text = label;
      }
      // Moving a promoted project invalidates live ranges, so paint after sorting.
      if (highlights && (keywords.size || authorTerms.length || phrase?.length > 1)) {
        for (const paper of papers) {
          if (paper.element.hidden) continue;
          const names = paper.authors.filter(a => authorTerms.some(term => term.authors.has(a.display)));
          const labels = names.length ? [...keywords, ...names.map(a => a.printed)] : keywords;
          highlightMatches(paper, labels, phrase && excerpt.matches(paper.heading) ? phrase : null);
        }
      }
      shareVersion++;
      manual.hidden = true;
      manual.value = '';
      download.disabled = !visible;
      download.title = visible ? `Download BibTeX for ${visible} ${visible === 1 ? 'entry' : 'entries'}` : 'No entries to download';
      download.setAttribute('aria-label', download.title);
      share.disabled = !visible || !(input || year.value || resource.value || firstAuthor.checked);
      updateCount();
      empty.hidden = visible > 0;
      if (!visible) showAlternatives(alternatives, sameYear, allYears, otherPositions);
      else empty.replaceChildren();
      clear.hidden = !query.value;
      reset.disabled = !year.value && !resource.value && !firstAuthor.checked;
      // A stale fragment would undo the user's search when navigating back.
      const target = document.querySelector('.citation-list > li:target, .year-block:target');
      const shared = location.hash.startsWith(sharedPrefix);
      // Older resource links could include the whole entry in the fragment.
      const pasted = navigating && shared &&
        new URLSearchParams(location.hash.slice(sharedPrefix.length)).get('q')?.trimStart().startsWith('@');
      const dropTarget = !navigating && (target?.hidden || shared);
      const saved = history.state?.publicationFilters;
      const savedQuery = publicQuery(query.value);
      updatePaperTitle();
      if (!pasted && !dropTarget && saved?.query === savedQuery && saved.year === year.value &&
          saved.resource === resource.value && saved.firstOnly === firstAuthor.checked) return;
      const publicationFilters = {query: savedQuery, year: year.value, resource: resource.value, firstOnly: firstAuthor.checked};
      try {
        const url = pasted ? resultsFragment(savedQuery) : dropTarget ? location.href.split('#')[0] : null;
        history.replaceState({...history.state, publicationFilters}, '', url);
      } catch {
        // Filtering still works if the browser limits history writes.
      }
    };
    query.addEventListener('input', () => filter());
    year.addEventListener('change', () => filter());
    resource.addEventListener('change', () => filter());
    firstAuthor.addEventListener('change', () => filter());
    clear.addEventListener('click', () => {
      query.value = '';
      filter();
      query.focus();
    });
    function searchAuthor(display, paper) {
      // An existing fragment can otherwise restore an unrelated paper on Back.
      try {
        const {bylineReturn, ...state} = history.state || {};
        const position = {id: paper.id, top: paper.getBoundingClientRect().top};
        history.replaceState({...state, bylineReturn: position}, '');
        history.pushState(state, '', location.href.split('#')[0]);
      } catch {
        // Local previews can restrict history updates.
      }
      setSearch(display);
      window.scrollTo({top: 0, behavior: 'instant'});
    }
    reset.addEventListener('click', () => setSearch(''));
    function setSearch(value) {
      query.value = value;
      year.value = '';
      resource.value = '';
      firstAuthor.checked = false;
      filter();
      count.focus({preventScroll: true});
    }
    // A same-page publication link can point into a filtered-out year or search result.
    function revealLinkedPaper() {
      const paper = document.querySelector('.citation-list > li:target');
      if (!paper?.hidden) return;
      const entry = papers.find(item => item.element === paper);
      if (!entry.listedFirst) firstAuthor.checked = false;
      if (!entry.resources.has(resource.value)) resource.value = '';
      if (paper.closest('.year-block').id !== 'year-' + year.value) year.value = '';
      filter(true);
      if (paper.hidden) {
        query.value = '';
        filter(true);
      }
      paper.scrollIntoView({behavior: 'instant'});
    }
    // A pasted link overrides the incoming demo position only while searching.
    let restoreDemo;
    function showDemoPosition(linked) {
      restoreDemo?.();
      restoreDemo = null;
      if (typeof demoPosition !== 'function' || typeof setDemoMoment !== 'function') return;
      const {work, moment} = linked?.work ? linked : publicationLink(location);
      if (!moment) return;
      const link = document.getElementById(work.key)?.querySelector(`.citation-actions a[href="demos.html#${work.id}"]`);
      if (!link) return;
      const {label} = demoPosition(work.id, Number(moment[1]));
      restoreDemo = setDemoMoment(link, work, moment[0], label, linked?.moment ? 'Open' : 'Return to');
    }

    // Native form restoration can otherwise change the year after results are rendered.
    year.autocomplete = 'off';
    tools.hidden = false;
    restoreFilters();
    filter(true);
    window.addEventListener('pageshow', event => {
      if (!event.persisted) return;
      const restored = publicQuery(query.value);
      if (query.value !== restored) {
        query.value = restored;
        filter(true);
      }
    });
    window.addEventListener('popstate', event => {
      restoreFilters();
      filter(true);
      if (location.hash.startsWith(sharedPrefix) && !event.state?.publicationFilters) {
        window.scrollTo({top: 0, behavior: 'instant'});
      }
      const position = event.state?.bylineReturn;
      if (position) requestAnimationFrame(() => {
        const paper = document.getElementById(position.id);
        if (!paper || paper.hidden) return;
        window.scrollBy({top: paper.getBoundingClientRect().top - position.top, behavior: 'instant'});
      });
    });
    window.addEventListener('hashchange', () => {
      revealLinkedPaper();
      updatePaperTitle();
    });
  }

  const thumbnails = document.querySelectorAll('.paper-thumb');
  const figureLinks = document.querySelectorAll('.paper-figure');
  if ((thumbnails.length || figureLinks.length) && typeof HTMLDialogElement !== 'undefined') {
    const dialog = document.createElement('dialog');
    dialog.className = 'figure-dialog';
    dialog.setAttribute('aria-labelledby', 'figure-title');
    dialog.innerHTML = `
      <div class="figure-tools">
        <div class="figure-sources">
          <a class="figure-paper" target="_blank" rel="noopener" aria-label="Open paper in a new tab" title="Open paper in a new tab">Paper${icon('arrow-up-right')}</a>
          <a class="figure-original" target="_blank" rel="noopener" aria-label="Open original image in a new tab" title="Open original image in a new tab">Image${icon('arrow-up-right')}</a>
        </div>
        <div class="figure-zoom" role="group" aria-label="Figure zoom">
          <button type="button" class="icon-button zoom-out" title="Zoom out" aria-label="Zoom out">${icon('zoom-out')}</button>
          <button type="button" class="icon-button zoom-fit" title="Fit to window" aria-label="Fit to window">
            <span aria-live="polite"></span>
          </button>
          <button type="button" class="icon-button zoom-in" title="Zoom in" aria-label="Zoom in">${icon('zoom-in')}</button>
        </div>
        <div class="comparison-mode" role="radiogroup" aria-label="Comparison layout" hidden>
          <label><input type="radio" name="comparison" value="pair" checked autocomplete="off">Pair</label>
          <label><input type="radio" name="comparison" value="split" autocomplete="off">Split</label>
        </div>
        <button type="button" class="compare-toggle" hidden>Compare corruptions</button>
        <button class="icon-button figure-share" type="button" aria-label="Copy figure link" title="Copy figure link" disabled>
          ${icon('link')}<span role="status"></span>
        </button>
        <button class="icon-button figure-close" type="button" aria-label="Close figure" title="Close figure" autofocus>${icon('x')}</button>
        <input class="figure-url" aria-label="Figure link" type="text" readonly hidden>
      </div>
      <h2 id="figure-title"></h2>
      <div class="figure-stage" role="region" aria-label="Figure" tabindex="0">
        <div class="figure-pending" hidden>
          <img alt="">
          <span role="status"></span>
        </div>
        <div class="figure-frame"><img class="figure-image" alt="" draggable="false"></div>
      </div>
      <div class="corruption-pair" hidden></div>
      <div class="figure-guide" role="group" aria-label="Left hand timeline (PPR-L)" hidden>
        <span>Left hand (PPR-L)</span>
        <button type="button" data-region="anomaly" aria-label="Anomaly: zoom to the left-hand spatial anomaly">Anomaly</button>
        <button type="button" data-region="recovery" aria-label="Recovery: zoom to the left-hand recovery interval">Recovery</button>
      </div>
      <div class="task-guide" role="group" hidden>
        <div></div>
        <p role="status"></p>
      </div>`;
    document.body.append(dialog);
    const share = dialog.querySelector('.figure-share');
    const feedback = share.querySelector('span');
    const field = dialog.querySelector('.figure-url');
    const close = dialog.querySelector('.figure-close');
    const stage = dialog.querySelector('.figure-stage');
    const image = stage.querySelector('.figure-image');
    const frame = image.parentElement;
    const pending = stage.querySelector('.figure-pending');
    const preview = pending.querySelector('img');
    const status = pending.querySelector('span');
    const guide = dialog.querySelector('.figure-guide');
    const tasks = dialog.querySelector('.task-guide');
    const pair = dialog.querySelector('.corruption-pair');
    const compare = dialog.querySelector('.compare-toggle');
    const modes = dialog.querySelector('.comparison-mode');
    const zoomTools = dialog.querySelector('.figure-zoom');
    const note = tasks.querySelector('p');
    let fallback = null;
    const zoomIn = dialog.querySelector('.zoom-in');
    const zoomOut = dialog.querySelector('.zoom-out');
    const fit = dialog.querySelector('.zoom-fit');
    let scale = 0, drag = null, moved = false;

    // Row order and inner edges of the 20 samples in the RoHOI paper figure.
    const corruptions = [
      'Salt-and-Pepper Noise', 'Motion Blur', 'Defocus Blur', 'Gaussian Blur', 'Glass Blur',
      'JPEG Artifacts', 'Speckle Noise', 'Gaussian Noise', 'Shot Noise', 'Packet Loss',
      'Moire Pattern', 'Exposure', 'Rainbow Effect', 'Occlusion', 'Vignette Effect',
      'Screen Crack', 'Elastic Transform', 'Perspective Distortion', 'Pixelation', 'Zoom Blur'
    ];
    const slugs = corruptions.map(name => name.toLowerCase().replaceAll(' ', '-'));
    function buildPair() {
      for (const [side, initial] of [['Left', 1], ['Right', 13]]) {
        const sample = document.createElement('div');
        sample.innerHTML = `
          <div class="sample-view"><div><img></div></div>
          <label><span></span>${icon('chevron-right')}
            <select aria-label="${side} corruption" autocomplete="off"></select>
          </label>`;
        const crop = sample.querySelector('img');
        crop.src = image.src;
        const select = sample.querySelector('select');
        corruptions.forEach((name, i) => select.add(new Option(name, i)));
        select.selectedIndex = initial;
        function render() {
          const i = select.selectedIndex;
          const x = [82, 311, 539, 768, 997][i % 5];
          const y = [81, 388, 688, 988][Math.floor(i / 5)];
          crop.style.transform = `translate(${-100 * x / 1200}%, ${-100 * y / 1236}%)`;
          crop.alt = `Snowboarder with ${corruptions[i].toLowerCase()}`;
          sample.querySelector('span').textContent = corruptions[i];
        }
        select.addEventListener('change', () => {
          render();
          updateDivider();
        });
        render();
        pair.append(sample);
      }
      pair.insertAdjacentHTML('beforeend', `
        <div class="split-control" hidden>
          <div>
            <input type="range" class="split-range" aria-label="Image divider" min="0" max="100" value="50" autocomplete="off">
            <span aria-hidden="true">${icon('chevron-left')}${icon('chevron-right')}</span>
          </div>
        </div>`);
      pair.querySelector('.split-range').addEventListener('input', updateDivider);

      modes.addEventListener('change', updateDivider);
      updateDivider();
    }

    function updateDivider() {
      const split = modes.querySelector('[value="split"]').checked;
      const slider = pair.querySelector('.split-range');
      const [left, right] = pair.querySelectorAll('select');
      pair.classList.toggle('split', split);
      pair.querySelector('.split-control').hidden = !split;
      pair.style.setProperty('--divider', slider.value + '%');
      slider.setAttribute('aria-valuetext',
        `${corruptions[left.selectedIndex]} ${slider.value}%, ${corruptions[right.selectedIndex]} ${100 - slider.value}%`);
      clearCopy();
    }

    function compareSamples(active) {
      if (active && !pair.childElementCount) buildPair();
      modes.hidden = pair.hidden = !active;
      stage.hidden = zoomTools.hidden = active;
      compare.textContent = active ? 'Full figure' : 'Compare corruptions';
    }
    compare.addEventListener('click', () => {
      compareSamples(pair.hidden);
      if (!pair.hidden) pair.querySelector('select').focus({preventScroll: true});
    });

    // Regions in the original 1200 x 900 figures, shared by preview and viewer.
    const figureGuides = {
      microg4m: {
        label: 'MicroG-4M examples',
        overview: 'MicroG-4M pairs real mission footage with scenes from films.',
        regions: {
          caption: {label: 'Caption', left: 0, top: 446, width: 400, height: 340,
            preview: 'Drew catches the ball', text: 'Drew hits a ball, then catches it as it returns.'},
          qa: {label: 'Video QA', left: 400, top: 446, width: 270, height: 340,
            preview: 'What time of day?', text: 'The astronaut waves. The time of day is not given.'},
          actions: {label: 'Actions', left: 670, top: 446, width: 530, height: 340,
            preview: 'Stand, hold and turn', text: 'The same person has three labels: stand, hold and turn.'}
        }
      },
      refatomnet: {
        label: 'RefAtomNet architecture',
        previewHeight: 600,
        overview: 'RefAtomNet predicts one bounding box and multiple action labels for the person described.',
        regions: {
          input: {label: 'Input', left: 13, top: 194, width: 274, height: 330,
            text: 'The phrase "the girl on the left" tells the model which of the two people to follow.'},
          fusion: {label: 'Fusion', left: 635, top: 361, width: 363, height: 175,
            text: 'The red arrows show how the description and detected objects guide attention in the video stream.'},
          output: {label: 'Output', left: 1039, top: 266, width: 161, height: 359,
            text: 'The green box marks the girl. All three labels apply to her: standing, answering the phone and listening.'}
        }
      },
      gear8: {
        label: 'Gear8 training data',
        previewHeight: 540,
        overview: 'The top two rows show how we build training images. The bottom row shows test images only.',
        regions: {
          masks: {label: 'Masks', left: 606, top: 190, width: 277, height: 165,
            text: 'We mark the center of each part so SAM 2 can separate it from the rest of the video frame.'},
          scenes: {label: 'Scenes', left: 619, top: 357, width: 260, height: 178,
            text: 'We use 12 publicly available photos of industrial settings as backgrounds.'},
          composite: {label: 'Composite', left: 919, top: 232, width: 279, height: 242,
            text: 'We rotate and resize three to five parts, then paste them into each scene to train the detector.'}
        }
      },
      mica: {
        label: 'MICA architecture',
        overview: 'MICA combines visual evidence and a spoken question to guide an assembly worker.',
        regions: {
          step: {label: 'Step', left: 242, top: 130, width: 495, height: 289,
            text: 'Adaptive Step Fusion combines a state graph with image retrieval to estimate the assembly step.'},
          context: {label: 'Context', left: 759, top: 135, width: 386, height: 308,
            text: 'The question is paired with the step estimate, object labels, bounding boxes and depth.'},
          agents: {label: 'Agents', left: 736, top: 474, width: 415, height: 392,
            text: 'A router selects one of five agents. A safety checker reviews the response before speech output.'}
        }
      }
    };
    function regionButtons(guide) {
      return Object.entries(guide.regions).map(([key, region]) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.region = key;
        button.textContent = region.label;
        return button;
      });
    }
    let activeGuide;
    // Archive links reopen the last named view on this page. Homepage shortcuts stay explicit.
    const archiveViews = new WeakMap();
    let selectedTask, interval, opener, openerPosition, linkedView;
    let copyRequest = 0, copyTimer;
    function clearCopy() {
      copyRequest++;
      clearTimeout(copyTimer);
      feedback.textContent = '';
      field.hidden = true;
    }

    // Share the selected examples and divider percentage, never the reader's search or screen coordinates.
    function currentView() {
      if (!pair.hidden) {
        const views = [...pair.querySelectorAll('select')].map(s => slugs[s.selectedIndex]);
        if (pair.classList.contains('split')) views.push(pair.querySelector('.split-range').value);
        return views.join(',');
      }
      return selectedTask || interval || 'full';
    }
    share.addEventListener('click', async () => {
      clearCopy();
      const request = copyRequest;
      const paper = opener.closest('.publication, li').querySelector('[data-cite-key]').dataset.citeKey;
      const url = 'https://diwen.ai/publications.html?figure=' + currentView() + '#' + paper;
      try {
        await navigator.clipboard.writeText(url);
        if (!dialog.open || request !== copyRequest) return;
        feedback.textContent = 'Copied';
        copyTimer = setTimeout(clearCopy, 1800);
      } catch {
        if (!dialog.open || request !== copyRequest) return;
        field.value = url;
        field.hidden = false;
        field.focus({preventScroll: true});
        field.select();
      }
    });
    dialog.addEventListener('change', clearCopy);
    dialog.addEventListener('click', event => {
      if (!share.contains(event.target) && event.target !== field) clearCopy();
    }, true);

    // Use the full stage before scrollbars appear. Anchor zoom to a point in the image.
    function minimum() {
      const example = activeGuide?.regions[selectedTask];
      if (example) {
        return Math.min(2, (stage.offsetWidth - 18) / example.width,
          (stage.offsetHeight - 18) / example.height);
      }
      return Math.min(1, stage.offsetWidth / image.naturalWidth, stage.offsetHeight / image.naturalHeight);
    }
    function zoom(next, x = 0.5, y = 0.5) {
      if (!dialog.open || stage.hidden || image.hidden || !image.complete || !image.naturalWidth) return;
      const base = minimum();
      scale = Math.max(base, Math.min(2, next));
      image.style.width = Math.floor(image.naturalWidth * scale) + 'px';
      const example = activeGuide?.regions[selectedTask];
      if (example) {
        const ratio = image.offsetWidth / image.naturalWidth;
        frame.style.width = Math.round(example.width * ratio) + 'px';
        frame.style.height = Math.round(example.height * ratio) + 'px';
        image.style.transform = `translate(${-example.left * ratio}px, ${-example.top * ratio}px)`;
      } else {
        frame.style.removeProperty('width');
        frame.style.removeProperty('height');
        image.style.removeProperty('transform');
      }
      stage.scrollLeft = x * frame.offsetWidth - stage.clientWidth / 2;
      stage.scrollTop = y * frame.offsetHeight - stage.clientHeight / 2;
      stage.classList.toggle('magnified', scale > base);
      fit.querySelector('span').textContent = Math.round(scale * 100) + '%';
      zoomOut.setAttribute('aria-disabled', String(scale === base));
      zoomIn.setAttribute('aria-disabled', String(scale === 2));
    }
    function step(direction) {
      const base = minimum();
      const levels = [base, 0.5, 0.75, 1, 1.5, 2].filter(n => n >= base);
      if (direction < 0) levels.reverse();
      const next = levels.find(n => (n - scale) * direction > 0);
      if (next === undefined) return;
      if (interval && next === base) return reset();
      zoom(next, (stage.scrollLeft + stage.clientWidth / 2) / stage.scrollWidth,
        (stage.scrollTop + stage.clientHeight / 2) / stage.scrollHeight);
    }
    // Centers of the two labeled intervals in the 2370 x 900 IMPACT overview.
    function focusInterval(region) {
      interval = region;
      const x = region === 'anomaly' ? 719 : 1534;
      zoom(Math.min(2, stage.offsetWidth / 215), x / 2370, 850 / 900);
    }
    guide.addEventListener('click', event => {
      if (event.target.dataset.region) focusInterval(event.target.dataset.region);
    });
    function selectTask(key) {
      selectedTask = key;
      const example = activeGuide.regions[key];
      for (const button of tasks.querySelectorAll('button')) {
        button.setAttribute('aria-pressed', String(button.dataset.region === key));
      }
      note.textContent = example?.text || activeGuide.overview;
      zoom(0);
    }
    tasks.addEventListener('click', event => {
      const key = event.target.dataset.region;
      if (!key) return;
      if (key === selectedTask) reset();
      else selectTask(key);
    });
    function reset() {
      interval = null;
      if (tasks.hidden) zoom(0);
      else selectTask(null);
    }
    image.addEventListener('load', () => {
      guide.hidden = !fallback || image.naturalWidth !== 2370 || image.naturalHeight !== 900;
      activeGuide = figureGuides[image.dataset.figure];
      tasks.hidden = !activeGuide || image.naturalWidth !== 1200 || image.naturalHeight !== 900;
      if (!tasks.hidden) {
        tasks.setAttribute('aria-label', activeGuide.label);
        tasks.querySelector('div').replaceChildren(...regionButtons(activeGuide));
      }
      compare.hidden = image.dataset.figure !== 'rohoi' || image.naturalWidth !== 1200 ||
        image.naturalHeight !== 1236 || !CSS.supports('width', '1cqw');
      pending.hidden = true;
      image.hidden = false;
      fit.disabled = zoomIn.disabled = zoomOut.disabled = false;
      reset();
      share.disabled = false;
      if (!tasks.hidden && Object.hasOwn(activeGuide.regions, linkedView)) selectTask(linkedView);
      if (!guide.hidden && ['anomaly', 'recovery'].includes(linkedView)) focusInterval(linkedView);
      if (!compare.hidden && linkedView !== 'full') {
        compareSamples(true);
        const parts = linkedView?.split(',') || [];
        const indices = parts.slice(0, 2).map(name => slugs.indexOf(name));
        const split = parts.length === 3 && /^(?:100|[1-9]?\d)$/.test(parts[2]);
        if ((parts.length === 2 || split) && !indices.includes(-1)) {
          modes.querySelector(split ? '[value="split"]' : '[value="pair"]').checked = true;
          pair.querySelector('.split-range').value = split ? parts[2] : 50;
          pair.querySelectorAll('select').forEach((select, i) => {
            select.selectedIndex = indices[i];
            select.dispatchEvent(new Event('change'));
          });
        }
      }
    });
    image.addEventListener('error', () => {
      if (fallback) {
        image.src = fallback;
        dialog.querySelector('.figure-original').href = fallback;
        fallback = null;
        return;
      }
      status.textContent = 'Full-size image unavailable.';
    });
    fit.addEventListener('click', reset);
    zoomIn.addEventListener('click', () => step(1));
    zoomOut.addEventListener('click', () => step(-1));
    const refit = () => interval ? focusInterval(interval) : zoom(0);
    if ('ResizeObserver' in window) {
      new ResizeObserver(refit).observe(stage, {box: 'border-box'});
    } else window.addEventListener('resize', refit);
    dialog.addEventListener('keydown', (event) => {
      if (event.target === field || stage.hidden || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === '+' || event.key === '=') step(1);
      else if (event.key === '-') step(-1);
      else if (event.key === '0') reset();
      else return;
      clearCopy();
      event.preventDefault();
    });

    // Touch and keyboard use native scrolling. Mouse users can drag the image.
    image.addEventListener('pointerdown', (event) => {
      moved = false;
      if (event.pointerType !== 'mouse' || event.button !== 0 || scale <= minimum()) return;
      image.setPointerCapture(event.pointerId);
      drag = {x: event.clientX, y: event.clientY, left: stage.scrollLeft, top: stage.scrollTop};
    });
    image.addEventListener('pointermove', (event) => {
      if (!drag || !image.hasPointerCapture(event.pointerId)) return;
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      if (!moved && Math.hypot(dx, dy) < 4) return;
      moved = true;
      stage.scrollLeft = drag.left - dx;
      stage.scrollTop = drag.top - dy;
    });
    image.addEventListener('lostpointercapture', () => { drag = null; });
    image.addEventListener('click', (event) => {
      if (moved) return;
      if (selectedTask || scale > minimum()) return reset();
      const rect = image.getBoundingClientRect();
      zoom(scale < 0.75 ? 1 : 1.5, (event.clientX - rect.left) / rect.width,
        (event.clientY - rect.top) / rect.height);
    });
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => {
      if (dialog.open) return;
      clearCopy();
      if (opener.matches('.paper-figure') && !image.hidden) archiveViews.set(opener, currentView());
      document.body.classList.remove('figure-open');
      drag = null;
      image.style.removeProperty('width');
      // Keep the same figure in view when rotation reflows the paper list.
      const offset = opener.getBoundingClientRect().top - openerPosition * innerHeight;
      if (Math.abs(offset) >= 1) window.scrollBy({top: offset, behavior: 'instant'});
    });
    thumbnails.forEach((thumbnail) => {
      const picture = thumbnail.querySelector('picture');
      const source = picture?.querySelector('img');
      if (!source) return;
      // If the responsive preview fails, let the browser retry the original JPEG.
      const variant = thumbnail.querySelector('source');
      if (variant) {
        source.addEventListener('error', () => variant.remove(), {once: true});
        if (source.complete && !source.naturalWidth) variant.remove();
      }
      const expand = document.createElement('button');
      expand.type = 'button';
      expand.className = 'figure-expand';
      expand.setAttribute('aria-haspopup', 'dialog');
      const caption = thumbnail.dataset.caption || 'View figure';
      expand.setAttribute('aria-label', `${caption}: ${source.alt}`);
      const label = document.createElement('span');
      label.innerHTML = icon('expand');
      label.append(caption);
      thumbnail.replaceWith(expand);
      expand.append(picture, label);
      const heading = expand.closest('.publication').querySelector('h3');
      expand.addEventListener('click', () => openFigure(expand, heading, source));
      let shortcuts;
      if (source.dataset.impactDetail) {
        shortcuts = guide.cloneNode(true);
        shortcuts.classList.add('impact-timeline');
        shortcuts.querySelector('span').textContent = 'Left-hand timeline';
      } else {
        const config = figureGuides[source.dataset.figure];
        if (!config) return;
        shortcuts = document.createElement('div');
        shortcuts.setAttribute('role', 'group');
        shortcuts.setAttribute('aria-label', config.label);
        const showRegions = !!expand.closest('.region-preview');
        shortcuts.className = showRegions ? 'figure-regions' : 'microg-examples';
        for (const button of regionButtons(config)) {
          const region = config.regions[button.dataset.region];
          if (region.preview) {
            const label = document.createElement('span');
            label.textContent = region.label;
            button.replaceChildren(label, region.preview);
            button.insertAdjacentHTML('beforeend', icon('chevron-right'));
          }
          shortcuts.append(button);
        }
        if (showRegions) {
          const highlight = (button) => {
            const region = config.regions[button?.dataset.region];
            if (!region) return;
            const height = config.previewHeight || 900;
            const offset = (900 - height) / 2;
            picture.style.setProperty('--region-top', (region.top - offset) / height * 100 + '%');
            picture.style.setProperty('--region-left', region.left / 12 + '%');
            picture.style.setProperty('--region-width', region.width / 12 + '%');
            picture.style.setProperty('--region-height', region.height / height * 100 + '%');
          };
          shortcuts.addEventListener('focusin', event => highlight(event.target));
          shortcuts.addEventListener('pointerover', event => highlight(event.target));
          shortcuts.addEventListener('pointerout', () => highlight(document.activeElement));
        }
      }
      shortcuts.hidden = false;
      for (const button of shortcuts.querySelectorAll('button')) {
        button.setAttribute('aria-haspopup', 'dialog');
        button.addEventListener('click', () => openFigure(button, heading, source, button.dataset.region));
      }
      expand.after(shortcuts);
    });

    figureLinks.forEach(link => {
      // Keep Figure and Cite together after demo links have been populated.
      const cite = link.parentElement.querySelector('.cite-button');
      if (cite) {
        const actions = document.createElement('span');
        actions.className = 'figure-actions';
        cite.before(actions);
        actions.append(link, cite);
      }
      link.setAttribute('aria-haspopup', 'dialog');
      link.addEventListener('click', event => {
        // Keep modified clicks and the no-script link pointing to the original image.
        if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        openFigure(link, link.closest('li').querySelector('strong'));
      });
    });

    function openFigure(expand, heading, source = expand, view = null) {
      linkedView = view ?? archiveViews.get(expand);
      share.disabled = true;
      clearCopy();
      const url = source.src || source.href;
      opener = expand;
      openerPosition = expand.getBoundingClientRect().top / innerHeight;
      expand.focus({preventScroll: true});
      // Archive links have no thumbnail. Load the full image only on request.
      image.hidden = true;
      fit.disabled = zoomIn.disabled = zoomOut.disabled = true;
      fit.querySelector('span').textContent = '';
      pending.hidden = false;
      preview.hidden = !source.naturalWidth || source.currentSrc === url;
      if (!preview.hidden) preview.src = source.currentSrc;
      status.textContent = 'Loading full-size image…';
      selectedTask = null;
      compareSamples(false);
      guide.hidden = tasks.hidden = compare.hidden = true;
      image.dataset.figure = source.dataset.figure || '';
      fallback = source.dataset.impactDetail ? url : null;
      image.src = source.dataset.impactDetail || url;
      image.alt = source.alt || source.getAttribute('aria-label');
      const title = dialog.querySelector('#figure-title');
      title.textContent = heading.textContent;
      title.scrollTop = 0;
      const paper = heading.querySelector('a') || [...heading.parentElement.querySelectorAll('.citation-actions a')]
        .find(link => link.textContent.trim() === 'Paper');
      const paperLink = dialog.querySelector('.figure-paper');
      paperLink.hidden = !paper;
      if (paper) paperLink.href = paper.href;
      dialog.querySelector('.figure-original').href = image.src;
      document.body.classList.add('figure-open');
      dialog.showModal();
    }

    // Preserve the paper anchor as a no-script fallback and after the reader closes.
    const url = new URL(location.href);
    const view = url.searchParams.get('figure');
    const target = document.getElementById(location.hash.slice(1))?.querySelector(':scope > .citation-actions .paper-figure');
    if (view && target && !target.closest('li').hidden) {
      const paper = target.closest('li');
      paper.scrollIntoView({behavior: 'instant'});
      openFigure(target, paper.querySelector('strong'), target, view);
      // Initial fragment navigation can move focus out of an already open dialog.
      window.addEventListener('load', () => requestAnimationFrame(() => {
        if (dialog.open && !dialog.contains(document.activeElement)) close.focus({preventScroll: true});
      }), {once: true});
      dialog.addEventListener('close', () => {
        url.searchParams.delete('figure');
        try {
          history.replaceState(history.state, '', url);
        } catch {
          // Local previews can restrict history updates.
        }
      }, {once: true});
    }
  }

  const sections = [...document.querySelectorAll('.nav-links a[href^="#"]')]
    .map(link => ({link, section: document.getElementById(link.hash.slice(1))}))
    .filter(item => item.section);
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
  top.innerHTML = icon('arrow-up');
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
