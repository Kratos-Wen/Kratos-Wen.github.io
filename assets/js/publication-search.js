let registerFigureSearch;
(() => {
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
      // Index surnames with the same exact lookup as full names, including "Van Gool".
      addName(last, display);
      addName(display, display);
      addName(last + ' ' + first, display);
      // Match citation styles such as "D. P. Paudel", "DP Paudel" and "Paudel, D P".
      const spaced = initials.replaceAll('.', '');
      for (const short of [initials, spaced, spaced.replaceAll(' ', '')]) {
        addName(short + ' ' + last, display);
        addName(last + ' ' + short, display);
      }
      return {display, printed: normalize(printed)};
    }

    const identifier = typeof citationIdentifier === 'function' ? citationIdentifier : () => null;

    // Single-token title prefixes, repository names and explicit aliases are the only names we can join across spaces.
    const projectNames = new Set();
    const publicProjects = new Map();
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
      let projectName;
      if (project) {
        const aliases = project.split(/\s+/);
        labels.push(...aliases);
        // The first alias is the public name; keep it out of the citation text.
        if (!normalize(heading).includes(normalize(aliases[0]))) projectName = aliases[0];
      }
      if (prefix) labels.push(prefix[1]);
      // Repository aliases help matching, but suggest only names published in the archive.
      for (const name of [prefix?.[1], project?.split(' ')[0]]) {
        if (name) publicProjects.set(projectKey(normalize(name)), name);
      }
      for (const label of labels) {
        const key = projectKey(normalize(label));
        projects.set(key, label);
        projectNames.add(key);
      }
      const bylineNames = authors ? authors.split('; ').map(indexName) : [];
      const paper = links.find(a => a.type === 'application/pdf' || ['Proceedings', 'Paper', 'PDF'].includes(a.textContent.trim()));
      if (paper && !title.querySelector('a')) {
        const link = document.createElement('a');
        link.href = paper.href;
        if (paper.hasAttribute('aria-label')) link.title = paper.getAttribute('aria-label');
        link.append(...title.childNodes);
        title.append(link);
      }
      if (projectName) (title.querySelector('a') || title).dataset.projectName = projectName;
      const ids = [...links.map(a => a.href), arxiv, doi].filter(Boolean).map(identifier)
        .filter(id => id?.startsWith('arxiv:') || id?.startsWith('doi:'));
      // Index the original labels even when a redundant action becomes a direct PDF link.
      const text = normalize(element.textContent);
      const resources = new Set(links.map(a => a.type === 'application/pdf' ? 'PDF' : a.textContent.trim()));
      const abstract = links.find(a => /^https:\/\/arxiv\.org\/abs\/\d{4}\.\d{4,5}$/.test(a.href));
      if (abstract && !resources.has('PDF') && !/\bwithdrawn\b/i.test(venue)) {
        const pdf = document.createElement('a');
        pdf.href = abstract.href.replace('/abs/', '/pdf/');
        pdf.type = 'application/pdf';
        pdf.textContent = 'PDF';
        pdf.title = 'Full text on arXiv';
        pdf.setAttribute('aria-label', 'arXiv PDF: ' + heading);
        if (title.querySelector('a')?.href === abstract.href) abstract.replaceWith(pdf);
        // Put the direct reading link first in both visual and keyboard order.
        else abstract.parentElement.prepend(pdf);
        if (paper?.textContent.trim() === 'Proceedings' && paper.hostname === 'doi.org') {
          paper.textContent = 'DOI';
          paper.title = 'Published proceedings';
          paper.setAttribute('aria-label', 'DOI: published proceedings for ' + heading);
        }
        resources.add('PDF');
      }
      return {
        element, year, ids, projects, family, projectName,
        resourceKeys: repos.keys,
        resources, text,
        heading, title: titleKey(normalize(heading)),
        listedFirst: bylineNames[0]?.display === 'Di Wen',
        authors: bylineNames,
      };
    }

    const groups = [...document.querySelectorAll('.year-block')].map((block) => {
      const value = block.id.replace('year-', '');
      const option = new Option(value, value);
      year.add(option);
      return {
        block,
        year: value, option,
        link: document.querySelector('[aria-label="Publication years"] a[href="#' + block.id + '"]'),
        entries: [...block.querySelectorAll('.citation-list > li')].map(row => indexPaper(row, value)),
      };
    });
    const papers = groups.flatMap(group => group.entries);

    // Only public paper titles belong in browser tabs, never a pasted search or citation.
    const classifiedVenues = new Set(papers.map(({element}) =>
      element.dataset.conference || element.dataset.workshop).filter(Boolean));
    const archiveTitle = document.title;
    let sharePaper;
    let previews, currentScene;
    function showPaperScenes(row) {
      // A matched scene already has its own frame and explanation.
      const work = row && !row.querySelector('.scene-match') && typeof researchDemos !== 'undefined' &&
        researchDemos.find(item => item.key === row.id);
      if (!work || typeof demoSceneLink !== 'function') {
        previews?.remove();
        return;
      }
      if (previews?.parentElement !== row) {
        previews?.remove();
        previews = document.createElement('nav');
        previews.className = 'project-scenes';
        previews.setAttribute('aria-label', work.name + ' demo scenes');
        previews.append(...work.chapters.map(chapter => demoSceneLink(demoScene(work, chapter), true)));
        row.append(previews);
      }
      const active = previews.children[work.chapters.indexOf(currentScene)];
      const previous = previews.querySelector('[aria-current]');
      if (active !== previous) {
        previous?.removeAttribute('aria-current');
        active?.setAttribute('aria-current', 'step');
      }
    }

    function updateActivePaper() {
      const target = document.getElementById(location.hash.slice(1));
      const paper = target && !target.hidden && papers.find(item => item.element === target);
      const title = paper ? paper.heading.replace(/\.$/, '') + ' · Di Wen' : archiveTitle;
      if (document.title !== title) document.title = title;

      // Wait until Figure and Cite have been grouped before adding a shortcut.
      if (document.readyState === 'loading') return;
      const current = paper || (visible === 1 ? papers.find(item => !item.element.hidden) : null);
      showPaperScenes(current?.element);
      if (typeof createPaperShare !== 'function') return;
      const actions = current?.element.querySelector('.citation-actions');
      if (sharePaper && !actions?.contains(sharePaper)) {
        const group = sharePaper.parentElement;
        sharePaper.remove();
        if (group.childElementCount === 1) group.replaceWith(group.firstElementChild);
        sharePaper = null;
      }
      if (!sharePaper && actions) {
        const cite = actions.querySelector('.cite-button');
        if (!cite) return;
        if (cite.parentElement === actions) {
          const group = document.createElement('span');
          group.className = 'figure-actions';
          cite.before(group);
          group.append(cite);
        }
        sharePaper = createPaperShare(cite, actions);
        cite.after(sharePaper);
      }
    }
    document.addEventListener('DOMContentLoaded', updateActivePaper);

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
      if (match.topic) return match;
      const paper = papers.find(item => match.resource
        ? item.resourceKeys.has(match.resource) : item.element.id === match.id);
      if (!paper) return;
      if (match.figure && describeView) {
        const link = paper.element.querySelector('.paper-figure');
        const label = link && describeView(link, match.figure);
        if (label) {
          const href = 'https://diwen.ai/publications.html?figure=' + match.figure + '#' + match.id;
          return {...match, paper, view: {link, label, href}};
        }
      }
      return {...match, paper};
    }

    const byTitle = [...papers].sort((a, b) => b.title.length - a.title.length);
    const citedPaper = input => typeof referenceTitle === 'function' && referenceTitle(input, byTitle);

    const searchQuery = typeof publisherQuery === 'function' ? publisherQuery : value => value;

    // Keep an editable paste in the field, but never carry BibTeX notes into history or shared links.
    function publicQuery(value = '') {
      if (!value.trimStart().startsWith('@')) return searchQuery(value);
      return citedPaper(normalize(value).trim())?.heading || '';
    }

    function countAuthors(entries, position) {
      const counts = new Map();
      for (const {authors} of entries) {
        const selected = position === undefined ? authors : authors.slice(position, position + 1);
        for (const name of new Set(selected.map(author => author.display))) {
          counts.set(name, (counts.get(name) || 0) + 1);
        }
      }
      return counts;
    }

    function authorMatch(term, display, index) {
      return (term.position === undefined || term.position === index) && term.authors.has(display);
    }

    let authorTerms = [];
    const byline = document.querySelector('#paper-authors');
    if (byline?.showModal) {
      const body = byline.querySelector('.byline-body');
      const list = body.querySelector('ol');
      const controls = byline.querySelector('.byline-matches');
      const status = byline.querySelector('#byline-status');
      let matches = [];
      let current = 0;
      function showMatch(step) {
        matches[current]?.removeAttribute('aria-current');
        current = (current + step + matches.length) % matches.length;
        const name = matches[current];
        name.setAttribute('aria-current', 'true');
        controls.querySelector('span').textContent = `${current + 1}/${matches.length}`;
        status.textContent = `Match ${current + 1} of ${matches.length}: ${name.textContent}`;
        // Scroll only the roster, keeping the underlying publication in place.
        const row = name.closest('li').getBoundingClientRect();
        const box = body.getBoundingClientRect();
        if (row.top < box.top || row.bottom > box.bottom) {
          body.scrollTop += row.top - box.top - (box.height - row.height) / 2;
        }
      }
      controls.querySelector('.previous').addEventListener('click', () => showMatch(-1));
      controls.querySelector('.next').addEventListener('click', () => showMatch(1));
      const authorCounts = countAuthors(papers);
      for (const {element, authors} of papers) {
        const more = element.querySelector('.byline-more');
        if (!authors.length) continue;
        const title = element.querySelector('strong').textContent;
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'byline-more';
        button.textContent = more ? more.textContent : 'Authors';
        if (more) button.insertAdjacentHTML('beforeend', siteIcon('chevron-right'));
        button.setAttribute('aria-haspopup', 'dialog');
        button.setAttribute('aria-label', `Show all ${authors.length} authors: ${title}`);
        button.title = `Show all ${authors.length} authors`;
        button.addEventListener('click', () => {
          byline.querySelector('h2').textContent = `${authors.length} authors`;
          body.querySelector('p').textContent = title;
          matches = [];
          list.replaceChildren(...authors.map(({display}, index) => {
            const name = document.createTextNode(display);
            let label = name;
            if (authorTerms.some(term => authorMatch(term, display, index))) {
              label = document.createElement('mark');
              label.append(name);
              matches.push(label);
            }
            const item = document.createElement('li');
            const size = authorCounts.get(display);
            if (display === 'Di Wen' || size === 1) {
              item.append(label);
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
            find.append(label, ' ', number);
            find.addEventListener('click', () => {
              const offset = find.getBoundingClientRect().top - body.getBoundingClientRect().top;
              byline.close();
              searchAuthor(display, element, index, offset);
            });
            item.append(find);
            return item;
          }));
          controls.hidden = matches.length < 2;
          status.textContent = '';
          byline.showModal();
          body.scrollTop = 0;
          current = 0;
          if (matches.length) showMatch(0);
        });
        if (more) more.replaceWith(button);
        else element.querySelector('.citation-actions .cite-button')?.before(button);
      }
      // Dismissing a restored roster ends the author lookup for this history entry.
      function forgetLookup() {
        if (!history.state?.bylineReturn) return;
        const {bylineReturn, ...state} = history.state;
        try {
          history.replaceState(state, '');
        } catch {
          // Local previews can restrict history updates.
        }
      }
      byline.addEventListener('cancel', forgetLookup);
      byline.addEventListener('submit', forgetLookup);
      byline.addEventListener('click', event => {
        if (event.target !== byline) return;
        const box = byline.getBoundingClientRect();
        if (event.clientX < box.left || event.clientX > box.right ||
            event.clientY < box.top || event.clientY > box.bottom) {
          forgetLookup();
          byline.close();
        }
      });
    }

    const total = papers.length;
    const resourceWords = new Map();
    for (const kind of ['Demo', 'Code', 'Dataset', 'Figure', 'PDF']) {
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
    count.before(reset, order, results);
    const share = document.createElement('button');
    share.type = 'button';
    share.className = 'icon-button share-results';
    share.innerHTML = siteIcon('link');
    share.title = 'Copy link to these results';
    share.setAttribute('aria-label', share.title);
    const qr = document.createElement('button');
    qr.type = 'button';
    qr.className = 'icon-button results-qr';
    qr.innerHTML = siteIcon('qr-code');
    qr.title = 'Show QR code for these results';
    qr.setAttribute('aria-label', qr.title);
    qr.setAttribute('aria-haspopup', 'dialog');
    qr.hidden = typeof showPaperCode !== 'function';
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
    download.innerHTML = siteIcon('download') + '<span>.bib</span>';
    download.addEventListener('click', () => {
      // Read the displayed order, including any exact project match promoted within a year.
      const rows = document.querySelectorAll('.citation-list > li:not([hidden])');
      const entries = Array.from(rows, row => citations[row.id].bibtex.trim());
      const file = document.createElement('a');
      file.download = entries.length === 1 ? rows[0].id + '.bib' : 'di-wen-' + entries.length + '-publications.bib';
      file.href = 'data:application/x-bibtex;charset=utf-8,' + encodeURIComponent(entries.join('\n\n') + '\n');
      file.click();
    });
    results.append(count, share, qr, download);
    tools.append(manual);

    // Only explicit shares include filters. A fragment keeps them out of HTTP requests.
    const sharedPrefix = '#filter?';
    function resultsFragment(input, selectedYear = year.value) {
      const params = new URLSearchParams();
      if (input) params.set('q', input);
      if (selectedYear) params.set('year', selectedYear);
      if (resource.value) params.set('with', resource.value);
      if (firstAuthor.checked) params.set('first', '1');
      return sharedPrefix + params;
    }

    let shareVersion = 0;
    function sharedResults() {
      const input = publicQuery(query.value).trim();
      const linked = linkedPublication(input);
      const paper = linked?.paper || citedPaper(normalize(input));
      // Rebuild public views without forwarding unrelated parameters from the pasted URL.
      let sharedQuery = paper?.heading || input;
      if (linked?.chapters) sharedQuery = input;
      else if (linked?.comparison) sharedQuery = linked.comparison.href;
      else if (linked?.moment) sharedQuery = `https://diwen.ai/demos.html#${linked.work.id}&${linked.moment[0]}`;
      else if (linked?.view) sharedQuery = linked.view.href;
      return {url: 'https://diwen.ai/publications.html' + resultsFragment(sharedQuery), sharedQuery};
    }

    function selectResultsLink(url) {
      updateCount();
      manual.value = url;
      manual.hidden = false;
      manual.focus();
      manual.select();
    }

    qr.addEventListener('click', () => {
      if (qr.hasAttribute('aria-disabled')) return;
      const version = ++shareVersion;
      const {url, sharedQuery} = sharedResults();
      const filters = [sharedQuery, year.value, resource.value, firstAuthor.checked && 'Di Wen first'];
      manual.hidden = true;
      updateCount();
      qr.focus({preventScroll: true});
      showPaperCode({
        button: qr, href: url, kind: 'Results',
        project: `${visible} ${visible === 1 ? 'publication' : 'publications'}`,
        label: filters.filter(Boolean).join(' \u00b7 '),
        isCurrent: () => version === shareVersion && document.activeElement === qr,
        onError: () => selectResultsLink(url),
        selectLink: selectResultsLink
      });
    });

    share.addEventListener('click', async () => {
      const version = ++shareVersion;
      const {url} = sharedResults();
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
        selectResultsLink(url);
      }
    });
    count.tabIndex = -1;
    const longestName = Math.max(0, ...[...names.keys()].map(name => name.split(' ').length));
    // Expand venue shorthand only, keeping project names and identifiers intact.
    function expandVenue(match, space, code, year) {
      return venueCodes.has(code) ? space + code + ' 20' + year : match;
    }

    function expandWorkshop(match, space, code, year) {
      if (!classifiedVenues.has(code.toUpperCase())) return match;
      return space + code + ' workshop' + (year ? ' 20' + year : '');
    }

    // A truncated citation gives an ordered prefix, unlike an ordinary coauthor search.
    function citationAuthors(value, inCluster = false) {
      const match = /(?:\.\.\.|\bet\s+al\.?)(?:(?:,\s*|\s+)\(?(20\d{2})\)?\.?)?$/.exec(value);
      if (!match) return;
      const prefix = value.slice(0, match.index).trim().replace(/,$/, '');
      const parts = prefix.replace(/,\s*(?:and\b|&)/g, ',').split(/[,;]|\band\b|&/).map(s => s.trim());
      const result = [];
      for (const [position, part] of parts.entries()) {
        const name = part.replace(/\.(?=[a-z])/g, '. ').replace(/\s+/g, ' ');
        const authors = names.get(name) || names.get(name.replace(/\.$/, ''));
        // A citation cluster may also include work outside this archive.
        if (!authors && inCluster && parts.length === 1 && match[1] && /^\p{L}[\p{L}.' -]*$/u.test(name)) {
          return [{authors: new Set()}, {word: match[1]}];
        }
        if (!authors) return;
        result.push({authors, position, refine: full => {
          const list = parts.slice();
          list[position] = full;
          return list.join(', ') + ' et al.' + (match[1] ? ' ' + match[1] : '');
        }});
      }
      if (match[1]) result.push({word: match[1]});
      return result;
    }

    function inlineCitation(value) {
      const wrapped = /^(?:\((.+)\)|\[(.+)\])[.,;:]?$/.exec(value);
      const text = wrapped ? (wrapped[1] || wrapped[2]).trim() : value;
      // Preserve semicolon-separated bylines. Only group complete author/year citations.
      if (!text.includes(';')) return citationAuthors(text);
      const years = new Map();
      const authors = new Set();
      for (const entry of text.split(';')) {
        const pair = citationAuthors(entry.trim(), true);
        if (pair?.length !== 2 || !pair[1].word) return citationAuthors(text);
        const [name, year] = pair;
        if (!years.has(year.word)) years.set(year.word, new Set());
        for (const author of name.authors) {
          years.get(year.word).add(author);
          authors.add(author);
        }
      }
      return [{years, position: 0, authors}];
    }

    function terms(value) {
      const byline = inlineCitation(value);
      if (byline) return byline;
      const words = value.replace(/\b(arxiv|doi):\s+(?=\d)/g, '$1:')
        .replace(/(^|\s)workshops(?=\s|$)/g, '$1workshop')
        .replace(/(^|\s)acm-?mm(?=$|[\s'\u2019\d-])/g, '$1acm mm')
        .replace(/(^|\s)([a-z]+)\s*['\u2019-]?(?:20)?(\d{2})(?=\s|$)/g, expandVenue)
        // Expand ECCVW, ICRA W '25 and ICRA2026W only for known venues.
        .replace(/(^|\s)([a-z]+)[-\s]?w\s*['\u2019-]?(?:20)?(\d{2})(?=\s|$)/g, expandWorkshop)
        .replace(/(^|\s)([a-z]+)\s*['\u2019-]?(?:20)?(\d{2})w(?=\s|$)/g, expandWorkshop)
        .replace(/(^|\s)([a-z]+)-?w(?=\s|$)/g, (match, space, code) => expandWorkshop(match, space, code))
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
        for (end = Math.min(words.length, i + longestName); end > i; end--) {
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
          const start = i;
          result.push({authors, refine: name => [...words.slice(0, start), name, ...words.slice(end)].join(' ')});
          i = end;
        } else {
          const word = words[i++];
          // Match standalone resource terms against links, not title prefixes like "demonstrations".
          const kind = resourceWords.get(word);
          result.push(kind ? {kind} : {word, id: identifier(word)});
        }
      }
      // In an explicitly classified venue, "main" means the track, not part of "domain".
      const venue = result.find(term => classifiedVenues.has(term.word?.toUpperCase()))?.word.toUpperCase();
      if (venue) {
        // Resolve names first so "W Guo" remains an author rather than a track.
        const i = result.findIndex((term, index) => {
          if (term.word !== 'w') return term.word === 'main' || term.word === 'workshop';
          const prev = result[index - 1]?.word;
          return (/^20\d{2}$/.test(prev) ? result[index - 2]?.word : prev) === venue.toLowerCase();
        });
        if (i !== -1) {
          const main = result[i].word === 'main';
          const phrase = main && ['conference', 'track'].includes(result[i + 1]?.word);
          result.splice(i, phrase ? 2 : 1, main ? {venue, track: 'conference'} : {venue, track: 'workshop', word: 'workshop'});
        }
      }
      return result;
    }

    function matches(paper, term, hints) {
      if (term.track) return paper.element.dataset[term.track] === term.venue;
      if (term.kind) return paper.resources.has(term.kind);
      if (term.authors) {
        if (term.years && !term.years.get(paper.year)?.has(paper.authors[0]?.display)) return false;
        const matched = paper.authors.filter((a, i) => authorMatch(term, a.display, i));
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
      if (word === 'paper' && paper.resources.has('Proceedings')) return true;
      if (paper.text.includes(word)) return true;
      if (id && paper.ids.includes(id)) {
        hints.add(id.replace('arxiv:', 'arXiv:').replace('doi:', 'DOI: '));
        return true;
      }
      const project = paper.projects.get(key);
      if (project) {
        // The public project name already appears before the title. Keep alias matches.
        if (project !== paper.projectName) hints.add(project);
        return true;
      }
      return false;
    }

    // Allow one typo. For short acronyms only accept adjacent letter swaps.
    function oneEdit(a, b) {
      if (a === b || Math.abs(a.length - b.length) > 1) return false;
      if (a.length > b.length) return oneEdit(b, a);
      let i = 0;
      while (i < a.length && a[i] === b[i]) i++;
      if (a.length < b.length) return b.length >= 5 && a.slice(i) === b.slice(i + 1);
      return (a.length >= 5 && a.slice(i + 1) === b.slice(i + 1)) ||
        (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
    }

    function projectSuggestion() {
      const input = normalize(query.value.trim());
      if (!/^[a-z0-9][a-z0-9+ -]{3,47}$/.test(input)) return;
      const parts = input.split(/ +/);
      const isFilter = word => /^20\d{2}$/.test(word) || resourceWords.has(word);
      const nameParts = parts.filter(word => !isFilter(word));
      const key = projectKey(nameParts.join(''));
      if (key.length < 4 || projectNames.has(key)) return;
      let suggestion;
      for (const [candidate, name] of publicProjects) {
        if (!oneEdit(key, candidate)) continue;
        const corrected = [name, ...parts.filter(isFilter)].join(' ');
        const words = terms(normalize(corrected));
        if (!papers.some(paper => paper.projects.has(candidate) &&
            (!year.value || year.value === paper.year) &&
            (!resource.value || paper.resources.has(resource.value)) &&
            (!firstAuthor.checked || paper.listedFirst) &&
            words.every(term => matches(paper, term, new Set())))) continue;
        if (suggestion) return;
        suggestion = corrected;
      }
      return suggestion;
    }

    function showAlternatives(years, sameYear, allYears, otherPositions) {
      const n = years.reduce((sum, item) => sum + item.size, 0);
      const relax = resource.value && allYears > 0;
      const descriptions = {Demo: 'a demo', Code: 'code', Dataset: 'a dataset', Figure: 'a figure', PDF: 'a PDF'};
      const message = n ? `No matches in ${year.value}.` :
        relax ? `No matches with ${descriptions[resource.value]}.` :
        otherPositions ? 'No matches with Di Wen listed first.' : 'No matches in any year.';
      empty.textContent = message;
      const choices = document.createElement('span');
      choices.className = 'publication-alternatives';

      function offer(label, nextYear, nextResource = resource.value, firstOnly = firstAuthor.checked, nextQuery = query.value) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = label;
        button.addEventListener('click', () => {
          firstAuthor.checked = firstOnly;
          resource.value = nextResource;
          if (query.value !== nextQuery) query.value = nextQuery;
          year.value = nextYear;
          filter();
          // The activated button disappeared. Continue at the first matching year.
          const first = groups.find(group => !group.block.hidden);
          if (!first) return query.focus();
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
        const suggestion = projectSuggestion();
        if (suggestion) offer(`Did you mean ${suggestion}?`, year.value, resource.value, firstAuthor.checked, suggestion);
        offer(year.value ? `Browse ${year.value}` : 'Browse all publications', year.value, '', false, '');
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

    function trackLink(venue, groupYear, label, size, yearInQuery) {
      const search = publicQuery(query.value).trim() + ' ' + label.toLowerCase();
      const link = resultLink(search, `${venue} ${groupYear} ${label}`, yearInQuery ? year.value : groupYear);
      link.textContent = label + ':\u00a0' + size;
      link.setAttribute('aria-label', `${venue} ${groupYear}, ${label}: ${size}`);
      return link;
    }

    // Filters rebuild these links. Keep the public label and relative position on the source entry.
    function resultPosition(link) {
      const box = link.getBoundingClientRect();
      const start = header.getBoundingClientRect().bottom + 6;
      return {top: box.top, start, range: Math.max(1, innerHeight - start - box.height - 6)};
    }

    function restoreChoice(position) {
      const link = [...document.querySelectorAll('[data-result-choice]')]
        .find(item => item.dataset.resultChoice === position.choice);
      if (!link || link.closest('[hidden]')) return;
      const list = link.closest('details');
      if (list) list.open = true;
      requestAnimationFrame(() => {
        if (!link.isConnected || document.querySelector('dialog[open]')) return;
        if (position.keyboard) link.focus({preventScroll: true});
        const {top, start, range} = resultPosition(link);
        window.scrollBy({top: top - start - position.fraction * range, behavior: 'instant'});
      });
    }

    function resultLink(search, choice, selectedYear) {
      const link = document.createElement('a');
      link.dataset.resultChoice = choice;
      link.href = resultsFragment(search, selectedYear);
      link.addEventListener('click', event => {
        if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        const {top, start, range} = resultPosition(link);
        const resultReturn = {choice, keyboard: event.detail === 0,
          fraction: Math.min(1, Math.max(0, (top - start) / range))};
        try {
          const {bylineReturn, ...state} = history.state || {};
          history.replaceState({...state, resultReturn}, '');
        } catch {
          // Follow the filter link even when history writes are restricted.
        }
        requestAnimationFrame(() => {
          if (location.hash !== link.hash) return;
          count.focus({preventScroll: true});
          revealResults();
        });
      });
      return link;
    }

    const byAuthor = document.createElement('div');
    byAuthor.className = 'author-choices';
    byAuthor.hidden = true;
    tools.append(byAuthor);
    function showAuthorChoices() {
      byAuthor.hidden = true;
      byAuthor.replaceChildren();
      if (!visible || !authorTerms.some(term => term.authors.size > 1)) return;
      // Do not turn pasted bibliography notes or URLs into search links.
      if (query.value.trimStart().startsWith('@') || query.value.includes('://')) return;

      // Count a shared paper once for each matching byline, not once per initial.
      const entries = papers.filter(paper => !paper.element.hidden);
      let options;
      const term = authorTerms.find(item => {
        if (!item.refine || item.authors.size < 2) return false;
        const counts = countAuthors(entries, item.position);
        options = [...item.authors].filter(name => counts.has(name))
          .map(name => ({name, size: counts.get(name)}));
        return options.length > 1;
      });
      if (!term) return;
      options.sort((a, b) => b.size - a.size || a.name.localeCompare(b.name));
      const list = document.createElement('div');
      if (options.length > 3) {
        const details = document.createElement('details');
        const summary = document.createElement('summary');
        summary.textContent = 'Filter by author (' + options.length + ')';
        details.append(summary, list);
        byAuthor.append(details);
      } else {
        const label = document.createElement('span');
        label.textContent = 'By author';
        list.append(label);
        byAuthor.append(list);
      }
      for (const {name, size} of options) {
        const link = resultLink(term.refine(name), name);
        link.textContent = name + '\u00a0(' + size + ')';
        link.setAttribute('aria-label', `${name}: ${size} ${size === 1 ? 'paper' : 'papers'}`);
        list.append(link);
      }
      byAuthor.hidden = false;
    }

    // Change DOM order so the keyboard and BibTeX export follow the displayed results.
    function orderResults(group, key, venue, yearInQuery) {
      const {entries, block} = group;
      if (!key && !venue && !group.reordered) return;
      const visible = entries.filter(paper => !paper.element.hidden);
      const conference = venue && visible.filter(paper => paper.element.dataset.conference === venue);
      const workshops = venue && visible.filter(paper => paper.element.dataset.workshop === venue);
      const heading = block.querySelector('h3');
      heading.querySelector('.venue-count')?.remove();
      let ranked;
      // Do not infer the track of an unclassified result from a mention of the venue.
      if (conference?.length && workshops.length && conference.length + workshops.length === visible.length) {
        const summary = document.createElement('small');
        summary.className = 'venue-count';
        summary.append(' · ', trackLink(venue, group.year, 'Main conference', conference.length, yearInQuery),
          ' · ', trackLink(venue, group.year, 'Workshop', workshops.length, yearInQuery));
        heading.append(summary);
        ranked = [...conference, ...workshops];
      } else if (key) {
        const match = visible.find(paper => paper.projects.has(key));
        if (match && match !== visible[0]) ranked = [match, ...visible.filter(paper => paper !== match)];
      }
      if (!ranked && !group.reordered) return;
      // Start from archive order on each change, leaving hidden rows in their original slots.
      const list = block.querySelector('.citation-list');
      let index = 0;
      entries.forEach((paper, i) => {
        const row = ranked && !paper.element.hidden ? ranked[index++] : paper;
        if (list.children[i] !== row.element) list.children[i].before(row.element);
      });
      group.reordered = !!ranked;
    }

    // Paint ranges without wrapping links or changing copied citation text.
    const highlights = window.CSS?.highlights && window.Highlight ? new Highlight() : null;
    if (highlights) CSS.highlights.set('publication-match', highlights);

    function highlightMatches(paper, keywords, names, phrase) {
      const ordered = authorTerms[0]?.position === 0;
      const labels = ordered || !names.length ? keywords : new Set([...keywords, ...names.map(a => a.printed)]);
      let position = 0;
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
        if (node.parentElement.closest('.citation-actions, button, .search-match, .project-scenes')) continue;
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
        // Identical initials can appear twice in a row. Paint only the cited prefix.
        if (ordered && !inTitle && !node.parentElement.closest('em')) {
          for (const part of text.matchAll(/[^,]+/g)) {
            const printed = names[position]?.printed;
            if (!printed || !part[0].trim()) continue;
            const start = part.index + part[0].indexOf(printed);
            if (start >= part.index) paint(start, start + printed.length);
            position++;
          }
        }
        for (const word of labels) {
          for (let i = text.indexOf(word); i !== -1; i = text.indexOf(word, i + word.length)) {
            if (i && /\p{L}/u.test(text[i - 1])) continue;
            // Keep partial title searches, but never highlight "Y. Li" inside "Y. Liu".
            if (!keywords.has(word) && /\p{L}/u.test(text[i + word.length] || '')) continue;
            paint(i, i + word.length);
          }
        }
      }
    }

    let visible;
    function markResources(row, kinds, linked) {
      const links = [...row.querySelectorAll('.citation-actions a')];
      if (linked?.resource) {
        matchedResource(links, linked)?.classList.add('resource-match');
        return;
      }
      if (linked?.view) {
        linked.view.link.classList.add('resource-match');
        return;
      }
      if (linked?.work) {
        const selector = linked.comparison && linked.moment ? 'a[href^="index.html?interedit="]' : 'a[href^="demos.html#"]';
        row.querySelector('.citation-actions ' + selector)?.classList.add('resource-match');
        return;
      }
      for (const link of links) {
        const kind = link.type === 'application/pdf' ? 'PDF'
          : link.hash && link.getAttribute('href').startsWith('demos.html#') ? 'Demo'
          : link.textContent.trim();
        if (kinds.has(kind)) link.classList.add('resource-match');
      }
    }

    // Topic results are the homepage selection, not a full-text match.
    const examples = new Map([
      ['research', ['impact2026', 'IMPACT', 'Hand actions and component states', 'impact-6']],
      ['visual-grounding', ['rolo2026', 'Visual Grounding selection', 'ROLO: finding the green cabinet', 'rolo-pair-22']],
      ['structured-world-models', ['provia2026', 'Structured World Models selection', 'PROVIA: detecting step errors', 'provia-alarm']],
      ['active-perception', ['corefgs2026', 'Active Perception selection', 'CoRef-GS: aligning local maps', 'coref-maps-75']]
    ]);
    const topics = document.querySelector('.publication-topics');
    if (topics && typeof topicPapers !== 'undefined') {
      const toggle = topics.querySelector('summary');
      const menu = topics.querySelector('nav');
      for (const [slug, keys] of topicPapers) {
        if (slug === 'research') continue;
        const entries = keys.map(key => papers.find(item => item.element.id === key));
        if (entries.some(item => !item)) continue;
        const name = slug.split('-').map(word => word[0].toUpperCase() + word.slice(1)).join(' ');
        const link = document.createElement('a');
        link.href = sharedPrefix + 'q=' + encodeURIComponent(name);
        link.dataset.topic = slug;
        link.textContent = name;
        const list = document.createElement('span');
        list.textContent = entries.map(paper => paper.projectName || paper.heading.split(':')[0]).join(' · ');
        link.append(list);
        menu.append(link);
      }
      topics.hidden = !menu.childElementCount;
      topics.addEventListener('keydown', event => {
        if (event.key !== 'Escape' || !topics.open) return;
        topics.open = false;
        toggle.focus();
      });
      menu.addEventListener('click', event => {
        const link = event.target.closest('a');
        if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        topics.open = false;
        toggle.focus({preventScroll: true});
        // Only a menu choice should reposition results, not typing or history traversal.
        requestAnimationFrame(() => {
          if (location.hash === link.hash) revealResults();
        });
      });
      for (const type of ['click', 'focusin']) {
        document.addEventListener(type, event => {
          if (topics.open && !topics.contains(event.target)) topics.open = false;
        });
      }
    }

    const example = document.createElement('a');
    example.className = 'topic-example';
    example.hidden = true;
    tools.after(example);
    function revealResults(shared = false) {
      const row = document.querySelector('.citation-list > li:not([hidden])');
      const title = row?.querySelector('strong:first-child a');
      if (!title) return;
      const bottom = document.documentElement.clientHeight - 8;
      const box = title.getBoundingClientRect();
      if (box.bottom <= bottom) return;
      const top = header.getBoundingClientRect().bottom + 8;
      // Keep as much context as fits above the first title.
      const yearHeading = row.closest('.year-block').querySelector('h3');
      const anchors = shared ? [query.parentElement, results, byAuthor, example, yearHeading] : [results, example, yearHeading];
      const start = anchors.find(node => !node.hidden &&
        box.bottom - node.getBoundingClientRect().top <= bottom - top) || title;
      if (!shared) {
        const focus = start === results ? count : start === example ? example : title;
        focus.focus({preventScroll: true});
      }
      window.scrollBy({top: start.getBoundingClientRect().top - top, behavior: 'instant'});
    }

    function showExample(slug) {
      for (const link of topics?.querySelectorAll('a') || []) {
        if (link.dataset.topic === slug) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      }
      const details = examples.get(slug);
      // A year or resource filter can remove the illustrated paper.
      const row = details && document.getElementById(details[0]);
      example.hidden = !row || row.hidden;
      if (example.hidden || example.hash === '#' + slug) return;
      const [, topic, caption, image] = details;
      example.href = 'index.html#' + slug;
      example.setAttribute('aria-label', topic + '. View homepage example: ' + caption);
      example.innerHTML = '<img alt=""><span><strong></strong><span></span></span>' + siteIcon('chevron-right');
      example.querySelector('img').src = 'assets/media/' + image + '.webp';
      example.querySelector('strong').textContent = topic;
      example.querySelector('span span').textContent = caption;
    }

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
      const search = searchQuery(query.value).trim();
      const input = normalize(search);
      const linked = linkedPublication(search);
      const reference = linked?.paper || citedPaper(input);
      showDemoPosition(linked);
      showFigurePosition(linked);
      const topic = linked?.topic;
      const excerpt = !topic && !reference && typeof titleExcerpt === 'function' ? titleExcerpt(input) : null;
      const words = topic || reference || excerpt?.quoted ? [] : terms(input);
      document.querySelectorAll('.citation-actions .resource-match').forEach(link => link.classList.remove('resource-match'));
      const kinds = new Set(words.filter(term => term.kind).map(term => term.kind));
      if (resource.value) kinds.add(resource.value);
      const textTerms = words.filter(term => !term.kind);
      const project = textTerms.length === 1 && textTerms[0].word ? projectKey(textTerms[0].word) : '';
      const venue = textTerms.find(term => venueCodes.has(term.word))?.word.toUpperCase();
      highlights?.clear();
      const keywords = new Set(words.map(term => term.word).filter(word => word?.length > 1));
      authorTerms = words.filter(term => term.authors);
      const phrase = excerpt && titleKey(input);
      const matchesByPaper = new Map();
      for (const paper of papers) {
        const hints = new Set();
        const found = topic ? topic.includes(paper.element.id)
          : reference ? paper.title === reference.title
          : excerpt?.matches(paper.heading) || (!excerpt?.quoted && words.every(term => matches(paper, term, hints)));
        if (found) matchesByPaper.set(paper, {hints});
      }
      if (linked?.chapters) {
        const {work, paper} = linked;
        matchesByPaper.get(paper).scenes = work.chapters.map(chapter => demoScene(work, chapter));
      }
      // Only fall back to a recorded scene if no citation matches the query.
      if (!matchesByPaper.size && !words.some(term => term.track) && !topic && !reference && !excerpt && !input.startsWith('@') && typeof matchingDemoScenes === 'function') {
        const isFilter = term => term.kind || term.authors || term.id || /^20\d{2}$/.test(term.word);
        const filters = words.filter(isFilter);
        const text = words.filter(term => !isFilter(term)).map(term => term.word).join(' ');
        const tokens = normalizeResource(text).split(' ').filter(Boolean);
        for (const scene of matchingDemoScenes(tokens)) {
          const paper = papers.find(item => item.element.id === scene.work.key);
          const hints = new Set();
          if (!paper || !filters.every(term => matches(paper, term, hints))) continue;
          if (!matchesByPaper.has(paper)) matchesByPaper.set(paper, {hints, scenes: []});
          matchesByPaper.get(paper).scenes.push(scene);
        }
      }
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
          const result = matchesByPaper.get(paper);
          const found = !!result;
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
          if (kinds.size || linked) markResources(element, kinds, linked);
          const {hints, scenes} = result;
          if (hints.size || scenes) {
            const note = document.createElement('small');
            note.className = 'search-match';
            if (hints.size) note.textContent = 'Matched: ' + [...hints].join(' · ');
            for (const scene of scenes || []) note.append(demoSceneLink(scene));
            element.append(note);
          }
        });
        // Each year predicts the result of switching just that filter.
        const label = `${group.year} (${countInYear})`;
        if (group.option.text !== label) group.option.text = label;
        group.block.hidden = !inYear || countInYear === 0;
        if (group.link) group.link.hidden = group.block.hidden;
        const multiple = !group.block.hidden && countInYear > 1;
        orderResults(group, multiple && projectNames.has(project) && project, multiple && venue,
          textTerms.some(term => term.word === group.year));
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
          const names = paper.authors.filter((a, i) => authorTerms.some(term => authorMatch(term, a.display, i)));
          const labels = authorTerms[0]?.years ? new Set([paper.year]) : keywords;
          highlightMatches(paper, labels, names, phrase && excerpt.matches(paper.heading) ? phrase : null);
        }
      }
      shareVersion++;
      manual.hidden = true;
      manual.value = '';
      download.disabled = !visible;
      download.title = visible ? `Download BibTeX for ${visible} ${visible === 1 ? 'entry' : 'entries'}` : 'No entries to download';
      download.setAttribute('aria-label', download.title);
      qr.disabled = share.disabled = !visible || !(input || year.value || resource.value || firstAuthor.checked);
      updateCount();
      showAuthorChoices();
      showExample(linked?.slug);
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
      const savedQuery = linked?.view?.href || publicQuery(query.value);
      updateActivePaper();
      if (!pasted && !dropTarget && saved?.query === savedQuery && saved.year === year.value &&
          saved.resource === resource.value && saved.firstOnly === firstAuthor.checked) return;
      const publicationFilters = {query: savedQuery, year: year.value, resource: resource.value, firstOnly: firstAuthor.checked};
      try {
        const url = pasted ? resultsFragment(savedQuery) : dropTarget ? location.href.split('#')[0] : null;
        const {resultReturn, ...state} = history.state || {};
        history.replaceState({...state, publicationFilters}, '', url);
      } catch {
        // Filtering still works if the browser limits history writes.
      }
    };
    function filterFromControl(event) {
      filter();
      if (event.isComposing || event.target !== document.activeElement) return;
      if (!query.value.trim() && reset.disabled) return;
      // Keep every filter reachable while bringing the first match into a short viewport.
      const offset = query.parentElement.getBoundingClientRect().top - header.getBoundingClientRect().bottom - 8;
      if (offset <= 1) return;
      const target = visible ? document.querySelector('.citation-list > li:not([hidden]) strong:first-child') : empty;
      if (target.getBoundingClientRect().bottom > document.documentElement.clientHeight - 8) {
        window.scrollBy({top: offset, behavior: 'instant'});
      }
    }
    query.addEventListener('input', filterFromControl);
    query.addEventListener('keydown', event => {
      if (event.key !== 'Enter' || event.isComposing || event.keyCode === 229 ||
          event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      // Use display order: an exact project match can move ahead of other results.
      const row = document.querySelector('.citation-list > li:not([hidden])');
      const match = row?.querySelector('.scene-match') || row?.querySelector('.citation-actions .resource-match');
      const target = match || row?.querySelector('strong:first-child a');
      if (!target) return;
      event.preventDefault();
      target.focus({preventScroll: true});
      const top = header.getBoundingClientRect().bottom + 12;
      const box = row.getBoundingClientRect();
      if (match && box.height > innerHeight - top - 8) {
        // A tall paper can put its resource links a full screen below the title.
        match.scrollIntoView({block: 'center', behavior: 'instant'});
      } else if (box.top < top || box.bottom > innerHeight - 8) {
        const yearTop = row.closest('.year-block').querySelector('h3').getBoundingClientRect().top;
        const start = box.bottom - yearTop <= innerHeight - top - 8 ? yearTop : box.top;
        window.scrollBy({top: start - top, behavior: 'instant'});
      }
    });
    year.addEventListener('change', filterFromControl);
    resource.addEventListener('change', filterFromControl);
    firstAuthor.addEventListener('change', filterFromControl);
    clear.addEventListener('click', () => {
      query.value = '';
      filter();
      query.focus();
    });
    function searchAuthor(display, paper, index, offset) {
      // An existing fragment can otherwise restore an unrelated paper on Back.
      try {
        const {bylineReturn, resultReturn, ...state} = history.state || {};
        const position = {id: paper.id, top: paper.getBoundingClientRect().top, index, offset};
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
    // The viewer loads after the archive has indexed the original resource names.
    let describeView, restoreFigure;
    registerFigureSearch = describe => {
      describeView = describe;
      if (query.value) filter(true);
    };
    function showFigurePosition(linked) {
      restoreFigure?.();
      restoreFigure = null;
      if (!linked?.view) return;
      const {link, label, href} = linked.view;
      const text = link.textContent;
      const alt = link.getAttribute('aria-label');
      const original = link.getAttribute('href');
      link.dataset.originalImage = link.href;
      link.dataset.searchView = linked.figure;
      link.href = href;
      link.textContent = linked.figure === 'full' ? label : text + ' · ' + label;
      link.setAttribute('aria-label', link.textContent + alt.slice(text.length));
      restoreFigure = () => {
        link.textContent = text;
        link.setAttribute('aria-label', alt);
        link.setAttribute('href', original);
        delete link.dataset.originalImage;
        delete link.dataset.searchView;
      };
    }

    // A pasted link overrides the incoming demo position only while searching.
    let restoreDemo;
    function showDemoPosition(linked) {
      restoreDemo?.();
      restoreDemo = null;
      currentScene = null;
      if (typeof demoPosition !== 'function' || typeof setDemoMoment !== 'function') return;
      const {work, moment} = linked?.work ? linked : publicationLink(location);
      if (!moment) return;
      const link = document.getElementById(work.key)?.querySelector(`.citation-actions a[href="demos.html#${work.id}"]`);
      if (!link) return;
      const {label, seconds} = demoPosition(work.id, Number(moment[1]));
      // Mark the containing chapter, but keep the precise frame on the Demo action.
      if (seconds < work.duration) currentScene = work.chapters.findLast(chapter => chapter.time <= seconds);
      restoreDemo = setDemoMoment(link, work, moment[0], label, linked?.moment ? 'Open' : 'Return to', linked?.comparison);
    }

    // Native form restoration can otherwise change the year after results are rendered.
    year.autocomplete = 'off';
    tools.hidden = false;

    const returnSearch = document.createElement('button');
    returnSearch.type = 'button';
    returnSearch.className = 'icon-button return-search';
    returnSearch.title = 'Search publications';
    returnSearch.setAttribute('aria-label', returnSearch.title);
    returnSearch.setAttribute('aria-controls', query.id);
    returnSearch.innerHTML = siteIcon('search');
    returnSearch.hidden = true;
    header.querySelector('.show-qr, .nav-menu').before(returnSearch);
    returnSearch.addEventListener('click', () => {
      const offset = query.getBoundingClientRect().top - header.getBoundingClientRect().bottom;
      window.scrollBy({top: offset - 16, behavior: 'instant'});
      query.focus({preventScroll: true});
      query.select();
    });

    // Reveal the shortcut only when the sticky header covers the search field.
    function updateSearchShortcut() {
      const covered = query.getBoundingClientRect().bottom <= header.getBoundingClientRect().bottom;
      if (returnSearch.hidden === covered) returnSearch.hidden = !covered;
    }
    window.addEventListener('scroll', updateSearchShortcut, {passive: true});
    window.addEventListener('resize', updateSearchShortcut);
    window.addEventListener('pageshow', updateSearchShortcut);
    restoreFilters();
    filter(true);
    // A fresh shared URL has no native fragment target. Leave focus and history restoration alone.
    if (location.hash.startsWith(sharedPrefix) && performance.getEntriesByType('navigation')[0]?.type === 'navigate') {
      document.addEventListener('DOMContentLoaded', () => {
        if (!scrollY && document.activeElement === document.body && location.hash.startsWith(sharedPrefix)) {
          revealResults(true);
          updateSearchShortcut();
        }
      }, {once: true});
    }
    window.addEventListener('pageshow', event => {
      if (!event.persisted) return;
      const restored = publicQuery(query.value);
      if (query.value !== restored) {
        query.value = restored;
        filter(true);
      }
    });
    window.addEventListener('popstate', event => {
      if (byline?.open) byline.close();
      restoreFilters();
      filter(true);
      if (location.hash.startsWith(sharedPrefix) && !event.state?.publicationFilters) {
        window.scrollTo({top: 0, behavior: 'instant'});
      }
      if (event.state?.resultReturn) restoreChoice(event.state.resultReturn);
      const position = event.state?.bylineReturn;
      if (position) requestAnimationFrame(() => {
        const paper = document.getElementById(position.id);
        if (!paper || paper.hidden) return;
        window.scrollBy({top: paper.getBoundingClientRect().top - position.top, behavior: 'instant'});
        // Resume at the chosen coauthor even if the roster changed between one and two columns.
        const opener = paper.querySelector('button.byline-more');
        if (!opener || position.index == null || document.querySelector('dialog[open]')) return;
        opener.focus({preventScroll: true});
        opener.click();
        const body = byline.querySelector('.byline-body');
        const author = body.querySelectorAll('li')[position.index]?.querySelector('.byline-search');
        if (!author) return;
        const row = author.getBoundingClientRect();
        const box = body.getBoundingClientRect();
        const offset = Math.max(0, Math.min(position.offset, box.height - row.height));
        body.scrollTop += row.top - box.top - offset;
        author.focus({preventScroll: true});
      });
    });
    window.addEventListener('hashchange', () => {
      revealLinkedPaper();
      updateActivePaper();
    });
  }
})();
