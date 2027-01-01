// Both search boxes resolve pasted links against the page's public resources only.
function researchResource(url) {
  const host = url.host.replace(/^www\./, '');
  if (host === 'github.com') {
    const path = url.pathname.match(/^\/([\w-]+\/[\w.-]+)(?:\/|$)/);
    if (path) {
      const repo = path[1].replace(/\.git$/i, '');
      return {key: 'github:' + repo.toLowerCase(), repo};
    }
  }
  if (host === 'huggingface.co') {
    const path = url.pathname.match(/^\/datasets\/([\w.-]+\/[\w.-]+)(?:\/|$)/);
    if (path) return {key: 'dataset:' + path[1].toLowerCase(), repo: path[1]};
  }
  if ((host === 'diwen.ai' || host === 'kratos-wen.github.io') && /^\/[\w-]+\/?$/.test(url.pathname)) {
    return {key: 'project:' + url.pathname.replace(/\/$/, '')};
  }
}

// Index owner/name alongside platform-specific URLs without conflating full links.
function researchResources(links) {
  const keys = new Set();
  const names = new Set();
  for (const link of links) {
    const resource = researchResource(link);
    if (!resource) continue;
    keys.add(resource.key);
    if (resource.repo) {
      keys.add('repo:' + resource.repo.toLowerCase());
      names.add(resource.repo.split('/')[1]);
    }
  }
  return {keys, names};
}

function matchedResource(links, linked) {
  // A dataset and its code may point to different sections of one repository.
  const candidates = links.filter(link => researchResources([link]).keys.has(linked.resource));
  return candidates.find(link => link.hash && link.hash === linked.anchor)
    || candidates.find(link => !link.hash) || candidates[0];
}

const demoMoment = /^t=(\d{1,5}(?:\.\d{1,3})?)(?:&view=[1248],(?:\d{1,3}|1000),(?:\d{1,3}|1000))?$/;

// A paper URL may carry a return time, but only for its own demo.
function publicationLink(url) {
  const id = url.hash.slice(1);
  if (!url.search) return {id};
  const params = new URLSearchParams(url.search);
  if (params.has('figure')) return {id, figure: params.get('figure')};
  if (typeof researchDemos === 'undefined') return {id};
  const work = researchDemos.find(item => item.key === id && item.id === params.get('demo'));
  if (!work) return {id};
  const time = 't=' + params.get('t');
  if (time.includes('&')) return {id};
  const view = params.get('view');
  const frame = view && (time + '&view=' + view).match(demoMoment);
  if (frame) return {id, work, moment: frame};
  const moment = time.match(demoMoment);
  return moment && (Number(moment[1]) || work.posterTime) ? {id, work, moment} : {id};
}

const citationIndex = typeof buildCitationIndex === 'function' && buildCitationIndex();

// Use the same keys as the homepage QR codes and the archive's figure links.
// The collaboration form has no paper thumbnails to read these anchors from.
const overviewPapers = new Map([
  ['impact', 'impact2026'], ['microg4m', 'microg2026'], ['mica', 'mica2026'],
  ['rohoi', 'rohoi2025'], ['gear8', 'gear8_2025'], ['refatomnet', 'refatom2024']
]);
for (const item of document.querySelectorAll('.publication[id], .paper-figure[data-figure]')) {
  const slug = item.dataset.figure || item.id;
  const key = item.closest('.publication, li')?.querySelector('[data-cite-key]')?.dataset.citeKey;
  if (key) overviewPapers.set(slug, key);
}

// Match the papers listed in each homepage example, not every paper on the broader topic.
const topicPapers = new Map([
  ['research', ['impact2026']],
  ['visual-grounding', ['egoproof2026', 'heir2026', 'rolo2026']],
  ['structured-world-models', ['ocwm2026', 'provia2026']],
  ['active-perception', ['inspect2026', 'visograsp2025', 'corefgs2026']]
]);

function topicSlug(input) {
  // Leave the generic word "research" available for ordinary title searches.
  const slug = input.trim().toLowerCase().replace(/\s+/g, '-');
  if (/^what-changed-in-the-scene\??$/.test(slug)) return 'research';
  if (slug !== 'research' && topicPapers.has(slug)) return slug;
}

const chaptersPath = work => '?chapters=' + encodeURIComponent(work.id) + '#resources';

function chapterProject(url) {
  if (typeof researchDemos === 'undefined' || url.hash !== '#resources') return;
  const id = url.searchParams.get('chapters');
  return researchDemos.find(work => work.id === id);
}

// Keep only the public destination in saved searches.
function publisherQuery(value) {
  const input = value.trim();
  const bare = /^(?:www\.)?(?:diwen\.ai|kratos-wen\.github\.io)[/?#]/i.test(input);
  if (/\s/.test(input) || (!bare && !/^https?:\/\//i.test(input))) return value;
  let url, path;
  try {
    url = new URL(bare ? 'https://' + input : input);
    path = decodeURIComponent(url.pathname).toLowerCase().replace(/\/$/, '');
  } catch {
    return value;
  }
  if (url.username || url.password) return value;
  const ownSite = /^(?:www\.)?(?:diwen\.ai|kratos-wen\.github\.io)$/.test(url.host);
  if (ownSite && url.pathname === '/publications.html' && url.hash.startsWith('#filter?')) {
    const params = new URLSearchParams(url.hash.slice('#filter?'.length));
    const query = params.get('q');
    if (query && params.size === 1 && (topicSlug(query) ||
        (query.startsWith('https://diwen.ai/#') && topicPapers.has(query.slice('https://diwen.ai/#'.length))))) {
      return query;
    }
  }
  if (ownSite && (url.pathname === '/' || url.pathname === '/index.html')) {
    if (topicPapers.has(url.hash.slice(1))) return 'https://diwen.ai/' + url.hash;
    const project = chapterProject(url);
    if (project) return 'https://diwen.ai/' + chaptersPath(project);
    if (url.hash === '#motion-entry') {
      // Only carry public InterEdit frames (20 fps, 0 to 3.90 s) into search history.
      const time = url.searchParams.get('interedit');
      if (!/^\d(?:\.\d[05]?)?$/.test(time) || Number(time) > 3.9) return 'https://diwen.ai/#motion-entry';
      const params = new URLSearchParams({interedit: Number(time).toFixed(2)});
      const trails = url.searchParams.get('trails');
      if (trails === '0' || trails === '1') params.set('trails', trails);
      return 'https://diwen.ai/?' + params + '#motion-entry';
    }
    const paper = overviewPapers.get(url.hash.slice(1));
    if (paper) return 'https://diwen.ai/publications.html#' + paper;
  }
  if (!citationIndex) return value;
  let doi;
  switch (url.host) {
    case 'ieeexplore.ieee.org': {
      const number = path.match(/^\/(?:abstract\/)?document\/(\d+)$/)?.[1];
      if (!number) break;
      // IEEE document numbers are the final component of these proceedings DOIs.
      for (const id of citationIndex.keys()) {
        if (!id.startsWith('doi:10.1109/') || !id.endsWith('.' + number)) continue;
        if (doi) return value;
        doi = id.slice(4);
      }
      break;
    }
    case 'dl.acm.org':
      doi = path.match(/^\/doi\/(?:abs\/|full\/|pdf\/)?(10\.1145\/[\d.]+)$/)?.[1];
      break;
    case 'link.springer.com':
      doi = path.match(/^\/(?:article\/|chapter\/|content\/pdf\/)?(10\.1007\/[\w-]+)(?:\.pdf)?$/)?.[1];
      break;
    case 'publikationen.bibliothek.kit.edu': {
      const number = path.match(/^\/(?:en\/)?(\d+)$/)?.[1];
      if (number) doi = '10.5445/ir/' + number;
      break;
    }
    case 'www.proceedings.com':
    case 'proceedings.com': {
      const number = path.match(/^\/(\d+-\d+)\.html$/)?.[1];
      if (number) doi = '10.52202/' + number;
      break;
    }
    case 'linkinghub.elsevier.com':
    case 'www.sciencedirect.com':
      // This article's PII is independent of its DOI.
      if (url.host === 'linkinghub.elsevier.com' ? path === '/retrieve/pii/s0278612526002918'
        : /^\/science\/article\/(?:abs\/)?pii\/s0278612526002918$/.test(path)) {
        doi = '10.1016/j.jmsy.2026.11.002';
      }
      break;
  }
  const key = doi && citationIndex.get('doi:' + doi);
  return key ? 'doi:' + citationDoi(key) : value;
}

function researchLink(input) {
  const slug = topicSlug(input);
  if (slug) return {topic: topicPapers.get(slug), slug};
  if (citationIndex) {
    const identifier = citationIdentifier(input);
    const id = citationIndex.get(identifier);
    if (id) return {id, identifier};
  }
  if (/\s/.test(input)) return;
  if (!/^(?:https?:\/\/)?(?:www\.)?(?:github\.com|huggingface\.co|diwen\.ai|kratos-wen\.github\.io)\//i.test(input)) {
    if (/^[\w.-]+\/[\w.-]+\/?$/.test(input)) {
      return {resource: 'repo:' + input.toLowerCase().replace(/\/$/, '').replace(/\.git$/, '')};
    }
    return;
  }
  const url = new URL(/^https?:/i.test(input) ? input : 'https://' + input);
  const resource = researchResource(url)?.key;
  if (resource) return {resource, anchor: url.hash};
  if (!/^(?:www\.)?(?:diwen\.ai|kratos-wen\.github\.io)$/.test(url.host)) return;
  if (url.pathname === '/publications.html' && url.hash) return publicationLink(url);
  if (typeof researchDemos === 'undefined') return;
  if (url.pathname === '/' || url.pathname === '/index.html') {
    const papers = topicPapers.get(url.hash.slice(1));
    if (papers) return {topic: papers, slug: url.hash.slice(1)};
    const project = chapterProject(url);
    if (project) return {id: project.key, work: project, chapters: true};
  }
  if (url.pathname === '/' && url.hash === '#motion-entry') {
    const work = researchDemos.find(item => item.id === 'interedit');
    if (!work) return;
    const moment = ('t=' + url.searchParams.get('interedit')).match(demoMoment);
    return {id: work.key, work, moment, comparison: url};
  }
  if (url.pathname !== '/demos.html') return;
  const [id, ...params] = url.hash.slice(1).split('&');
  const work = researchDemos.find(item => item.id === id);
  if (!work) return;
  const moment = params.join('&').match(demoMoment);
  return {id: work.key, work, moment};
}

// A bibliography note or book title can name a different paper.
const bibEntry = /^@\w+\s*[{(]/;
function referenceTitle(input, byTitle) {
  const bib = bibEntry.test(input);
  const title = bib
    ? input.match(/,\s*title\s*=\s*[{"](.+?)[}"]\s*(?=,\s*\w+\s*=|[,\s]*[})]$)/i)?.[1]
    : input;
  if (!title) return;
  const key = title.replace(/[^\p{L}\p{N}+]/gu, '');
  const citation = !bib && /\b(?:19|20)\d{2}\b/.test(input);
  // Longest first: an extended paper can contain the full title of its predecessor.
  return byTitle.find(paper => key === paper.title || (citation && key.includes(paper.title)));
}

// Quoted words must occur together. A line-end hyphen can split either
// a word ("under- standing") or a compound ("multi- granularity").
function titleExcerpt(input) {
  if (input.startsWith('@') || input.length > 1024) return;
  const quoted = /^(?:"[^"]+"|\u201c[^\u201d]+\u201d)$/u.test(input);
  const parts = input.split(/[-\u2010-\u2015\u2212]\s+(?=\p{L})/u);
  if (!quoted && parts.length === 1) return;
  const words = text => text.normalize('NFKD').toLowerCase()
    .replace(/[\u0300-\u036f\u00ad\u200b]/g, '').replace(/[^\p{L}\p{N}+]+/gu, ' ').trim();
  const tokens = parts.map(words).filter(Boolean);
  if (!tokens.length) return;
  const phrase = tokens.map(token => token.replaceAll('+', '\\+')).join(' ?');
  const pattern = new RegExp('(?:^| )' + phrase + '(?: |$)');
  return {quoted, matches: title => pattern.test(words(title))};
}

// Keep scene search and frame links identical in Resources and Publications.
const normalizeResource = text => text.normalize('NFKD').toLowerCase()
  .replace(/[\u0300-\u036f\u00ad\u200b]/g, '').replace(/[-\u2010-\u2015\u2212_]/g, '')
  .replace(/[^\p{L}\p{N}+]+/gu, ' ').trim();

let demoChapters;
function matchingDemoScenes(terms) {
  if (!terms.length || typeof researchDemos === 'undefined') return [];
  if (!demoChapters) {
    const tokens = text => normalizeResource(text + ' ' + text.replaceAll('-', ' ')).split(' ');
    demoChapters = researchDemos.flatMap(work => work.chapters.map(chapter => ({
      work, chapter, project: new Set(tokens(work.name)),
      words: new Set(tokens(chapter.label + ' ' + chapter.detail))
    })));
  }
  return demoChapters.filter(({project, words}) => {
    const content = terms.filter(term => !project.has(term));
    if (!content.some(term => term.length >= 3 && !['the', 'and', 'for', 'with', 'from'].includes(term))) return false;
    return content.every(term => words.has(term) || words.has(term + 's'));
  }).map(({work, chapter}) => demoScene(work, chapter));
}

function demoScene(work, chapter) {
  return {
    work, chapter, label: demoPosition(work.id, chapter.time).label,
    href: 'demos.html#' + work.id + '&t=' + chapter.time + '&view=1,500,500'
  };
}

function demoSceneLink({work, chapter, label, href}, compact = false) {
  const frame = document.createElement('a');
  frame.className = compact ? 'chapter-link' : 'scene-match';
  frame.href = href;
  frame.setAttribute('aria-label', work.name + ' demo ' + label + ': ' + chapter.label + '. ' + chapter.detail);
  const preview = document.createElement('img');
  preview.alt = '';
  preview.loading = 'lazy';
  preview.decoding = 'async';
  preview.onerror = () => preview.remove();
  preview.src = 'assets/media/scenes/' + work.id + '-' + chapter.time + '.webp';
  const title = document.createElement('span');
  const time = document.createElement('strong');
  time.textContent = 'Demo ' + label;
  title.append(time, ' ', chapter.label);
  frame.append(preview, title);
  if (!compact) {
    const text = document.createElement('span');
    text.textContent = chapter.detail;
    frame.append(text);
  }
  return frame;
}

function setDemoMoment(link, work, position, label, action, comparison) {
  const original = link.cloneNode(true);
  link.href = `demos.html#${work.id}&${position}`;
  const zoom = position.match(/&view=([1248]),/);
  const detail = zoom ? '\u00a0' + zoom[1] + '\u00d7' : '';
  const params = new URLSearchParams(position);
  const frame = zoom && demoFrameAt(work.id, Number(params.get('t')));
  const focus = frame?.views.find(([, , view]) => view === params.get('view'));
  const [context, name] = focus || [];
  // Scene and stream labels locate the frame, not the region within it.
  const region = /^(Scene |Stream )/.test(context) ? name : context;
  link.textContent = 'Demo\u00a0' + label + (region ? ' \u00b7 ' + region : detail);
  link.title = `${action} ${work.name} demo at ${label}` + detail + (focus ? `: ${context}, ${name}` : '');
  link.setAttribute('aria-label', link.title);
  if (!comparison) return () => link.replaceWith(original);

  const pair = document.createElement('a');
  pair.href = 'index.html' + comparison.search + comparison.hash;
  pair.textContent = 'Compare';
  pair.title = 'Compare both InterEdit motions at ' + label;
  pair.setAttribute('aria-label', pair.title);
  if (link.classList.contains('resource-match')) {
    link.classList.remove('resource-match');
    pair.classList.add('resource-match');
  }
  link.before(pair);
  return () => {
    pair.remove();
    link.replaceWith(original);
  };
}

(() => {
  const more = document.querySelector('.more-resources');
  const list = more?.querySelector('ul');

  if (typeof researchDemos === 'undefined' || (!list && !document.querySelector('[data-cite-key]'))) return;
  const firstStaticRow = list?.firstElementChild;
  const codeList = more?.previousElementSibling;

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

    // Fill gaps for new demos without duplicating the static paper links.
    document.querySelectorAll(`[data-cite-key="${work.key}"]`).forEach((cite) => {
      const actions = cite.closest('.paper-links') || cite.parentElement;
      if (code && !actions.querySelector(`a[href="${work.code}"]`)) {
        cite.before(code.cloneNode(true), ' ');
      }
      if (!actions.querySelector(`a[href="demos.html#${work.id}"]`)) {
        cite.before(demo.cloneNode(true), ' ');
      }
    });

    if (list && !more.parentElement.querySelector(`.resource-links a[href="demos.html#${work.id}"]`)) {
      const row = document.createElement('li');
      const name = resourceLink(work.name, `publications.html#${work.key}`, `${work.name} publication`);
      name.className = 'resource-name';
      const topic = document.createElement('span');
      topic.textContent = work.resourceSummary || work.task;
      const links = document.createElement('div');
      links.className = 'resource-links';
      links.append(demo);
      if (code) links.append(code);
      row.append(name, topic, links);
      if (code) list.insertBefore(row, firstStaticRow);
      else codeList.append(row);
    }
  });

  function enableResourceSearch() {
    const section = document.querySelector('#resources');
    const input = section.querySelector('#resource-query');
    const clear = section.querySelector('.search-clear');
    const status = section.querySelector('#resource-count');
    const share = section.querySelector('.chapters-qr');
    const cite = section.querySelector('.cite-button');
    const paper = document.createElement('a');
    const groups = section.querySelectorAll('.resource-list');
    const normalize = normalizeResource;
    const compact = text => text.replaceAll(' ', '');
    const projectNames = new Set();
    const typeWords = new Map([
      ['demo', 'demo'], ['demos', 'demo'], ['code', 'code'],
      ['dataset', 'dataset'], ['datasets', 'dataset'], ['project', 'project'], ['projects', 'project']
    ]);
    const linkType = link => normalize(link.textContent).replace(/^request /, '');
    const rows = [...section.querySelectorAll('.resource-list li')].map(row => {
      const name = row.querySelector('.resource-name');
      const topic = row.querySelector('span');
      const aliases = name.dataset.aliases || '';
      const title = typeof citationTitle === 'function' ? citationTitle(name.hash.slice(1)) : '';
      const heading = normalize(title);
      const code = row.querySelector('a[href^="https://github.com/"][aria-label^="Code"]');
      const links = row.querySelectorAll('.resource-links a');
      const {keys: resources, names} = researchResources(links);
      const types = new Set(Array.from(links, linkType));
      const prefix = title.match(/^([\w+-]+):/);
      const projects = new Set([name.textContent, ...names].map(normalize));
      if (prefix) projects.add(normalize(prefix[1]));
      for (const project of projects) projectNames.add(project);
      // A family name such as IMPACT also matches IMPACT-HOI, not arbitrary substrings.
      if (prefix) projects.add(normalize(prefix[1].split(/[-_+]/)[0]));
      const labels = Array.from(row.querySelectorAll('a, span'), item => item.textContent);
      const text = normalize([...labels, aliases, ...names, code?.getAttribute('aria-label')].join(' '));
      return {row, id: name.hash.slice(1), resources, types, projects, text, topic, summary: topic.textContent, title, heading, key: compact(heading)};
    });

    // Index the original resources first: chapter counts aren't search keywords.
    for (const work of researchDemos) {
      const demo = section.querySelector(`.resource-links a[href="demos.html#${work.id}"]`);
      const count = work.chapters.length;
      if (!demo || !count) continue;
      const label = count === 1 ? '1 scene' : count + ' scenes';
      const link = resourceLink(label, chaptersPath(work), 'Browse ' + label + ' from ' + work.name);
      link.className = 'browse-scenes';
      link.title = 'Browse ' + work.name + ' demo scenes';
      demo.after(link);
    }

    // Only offer a direct paper for an unambiguous title or project name.
    const paperKeys = new Map();
    const byTitle = [];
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
        if (title) byTitle.push({title: compact(normalize(title)), heading: title});
        const prefix = title.match(/^([\w+-]+):/);
        if (prefix) indexPaper(prefix[1], id);
      }
      byTitle.sort((a, b) => b.title.length - a.title.length);
      document.querySelectorAll('.news-list a[href^="publications.html#"], .research-papers span a[href^="publications.html#"]').forEach(link => {
        indexPaper(link.textContent, link.hash.slice(1));
      });
      researchDemos.forEach(work => indexPaper(work.name, work.key));
    }

    function showAlternative(key, linked) {
      const ids = paperKeys.get(key);
      const id = linked?.id || (ids?.size === 1 ? [...ids][0] : null);
      const title = id && typeof citations !== 'undefined' && Object.hasOwn(citations, id) && citationTitle(id);
      const links = document.createElement('span');
      links.className = 'resource-alternative';
      if (title) {
        status.textContent = 'Matching publication';
        links.append(resourceLink(title, 'publications.html#' + id, title));
        const demo = researchDemos.find(work => work.key === id);
        if (demo) links.append(resourceLink('Demo', 'demos.html#' + demo.id, 'Demo for ' + demo.name));
      } else if (bibEntry.test(input.value.trim())) {
        // Never put pasted BibTeX notes in the fallback link.
        status.textContent = 'No matching code or datasets.';
        links.append(resourceLink('All publications', 'publications.html', 'All publications'));
      } else {
        status.textContent = 'No matching code or datasets.';
        const params = new URLSearchParams({q: input.value.trim()});
        links.append(resourceLink('Search publications', 'publications.html#filter?' + params, 'Search publications'));
      }
      status.append(links);
    }

    function highlightLinks(row, kinds, linked) {
      const links = [...row.querySelectorAll('.resource-links a')];
      if (linked?.resource) {
        matchedResource(links, linked)?.classList.add('resource-match');
        return;
      }
      for (const link of links) {
        if (kinds.includes(linkType(link))) link.classList.add('resource-match');
      }
    }

    // One recording can match at several times, including demos without public code.
    const scenes = document.createElement('ul');
    scenes.className = 'demo-scenes';
    scenes.setAttribute('aria-label', 'Matching demo scenes');
    scenes.hidden = true;
    groups[0].previousElementSibling.before(scenes);
    function showScenes(terms) {
      scenes.replaceChildren();
      for (const scene of matchingDemoScenes(terms)) {
        const {work} = scene;
        const row = document.createElement('li');
        const name = resourceLink(work.name, 'publications.html#' + work.key, work.name + ' publication');
        name.className = 'resource-name';
        const frame = demoSceneLink(scene);
        frame.classList.add('resource-match');
        row.append(name, frame);
        scenes.append(row);
      }
      scenes.hidden = !scenes.childElementCount;
      return scenes.childElementCount;
    }

    // Move the existing citation control with the single active chapter list.
    function showPaper(row, work) {
      const links = row.querySelector('.resource-links');
      if (work.paper) {
        const arxiv = /^https:\/\/arxiv\.org\/abs\/\d{4}\.\d{4,5}(?:v\d+)?$/.test(work.paper);
        paper.href = arxiv ? work.paper.replace('/abs/', '/pdf/') : work.paper;
        paper.textContent = arxiv ? 'PDF' : 'Paper';
        paper.title = (arxiv ? 'arXiv PDF: ' : 'Paper: ') + work.paperTitle;
        paper.setAttribute('aria-label', paper.title);
        links.prepend(paper);
      }
      if (cite.hasAttribute('aria-haspopup') && citationTitle(work.key)) {
        cite.dataset.citeKey = work.key;
        cite.setAttribute('aria-label', 'Cite ' + work.paperTitle);
        cite.hidden = false;
        links.append(cite);
      }
    }

    // Keep an exact project's chapters together, even when its name also matches a family.
    const strip = document.createElement('div');
    strip.className = 'project-scenes';
    strip.setAttribute('role', 'group');
    let sharedProject;
    share.addEventListener('click', () => {
      const work = sharedProject;
      if (!work) return;
      const href = 'https://diwen.ai/' + chaptersPath(work);
      function selectLink() {
        const field = document.createElement('input');
        field.className = 'cite-url';
        field.type = 'url';
        field.value = href;
        field.readOnly = true;
        field.setAttribute('aria-label', work.name + ' demo chapters link to copy');
        field.addEventListener('blur', () => field.remove(), {once: true});
        share.parentElement.after(field);
        field.focus();
        field.select();
      }
      share.focus({preventScroll: true});
      showPaperCode({
        button: share, href, kind: 'Demo chapters', project: work.name,
        label: work.task + ' \u00b7 ' + work.chapters.length + ' scenes',
        isCurrent: () => sharedProject === work && document.activeElement === share,
        onError: selectLink, selectLink
      });
    });

    let restoreDemo, resourceQuery = '';
    function filter() {
      strip.remove();
      paper.remove();
      cite.remove();
      restoreDemo?.();
      restoreDemo = null;
      section.querySelectorAll('.resource-match').forEach(link => link.classList.remove('resource-match'));
      const search = publisherQuery(input.value);
      const value = search.trim();
      const linked = researchLink(value);
      const bib = bibEntry.test(value);
      const reference = referenceTitle(value.normalize('NFKD').toLowerCase(), byTitle);
      // Restore results by public title, without persisting a visitor's BibTeX notes.
      resourceQuery = reference?.heading || (bib ? '' : search);
      const query = normalize(resourceQuery);
      const words = query.split(' ').filter(Boolean);
      const key = compact(query);
      // A full title takes precedence over a longer paper title containing the same words.
      const exact = !!reference || bib;
      const excerpt = !linked && !exact && titleExcerpt(value);
      // Only treat resource labels as filters in ordinary keyword searches.
      const requested = linked || exact || excerpt ? [] : words.filter(word => typeWords.has(word));
      const kinds = linked?.work ? ['demo'] : requested.map(word => typeWords.get(word));
      const terms = kinds.length ? words.filter(word => !typeWords.has(word)) : words;
      const projectTerms = terms.filter(term => projectNames.has(term));
      const projectKey = terms.join('');
      const project = linked?.chapters ? linked.work :
        !linked && !exact && !excerpt && researchDemos.find(work => normalize(work.name) === projectKey);
      let matches = 0;
      for (const {row, id, resources, types, projects, text, topic, summary, title, heading, key: titleKey} of rows) {
        const named = project?.key === id;
        const direct = named || terms.every(term => text.includes(term));
        const matched = linked?.topic ? linked.topic.includes(id)
          : linked ? id === linked.id || resources.has(linked.resource)
          : exact ? titleKey === key
          : excerpt?.quoted ? excerpt.matches(title)
          : kinds.every(kind => types.has(kind)) && (named || projectTerms.every(term => projects.has(term))) &&
            (direct || excerpt?.matches(title) || terms.every(term => text.includes(term) || heading.includes(term)));
        row.hidden = !matched;
        const description = matched && !linked && (exact || excerpt || !direct) ? title : summary;
        if (topic.textContent !== description) topic.textContent = description;
        if (matched) {
          matches++;
          if (!linked?.chapters && (kinds.length || linked?.resource)) highlightLinks(row, kinds, linked);
          if (named && kinds.every(kind => kind === 'demo')) {
            showPaper(row, project);
            strip.setAttribute('aria-label', project.name + ' demo scenes');
            strip.replaceChildren(...project.chapters.map(chapter => demoSceneLink(demoScene(project, chapter), true)));
            if (linked?.chapters) strip.firstElementChild?.classList.add('resource-match');
            row.append(strip);
          }
        }
      }

      sharedProject = strip.isConnected ? project : null;
      share.hidden = !sharedProject || typeof showPaperCode !== 'function';
      if (sharedProject) {
        share.title = 'Share ' + sharedProject.name + ' demo chapters by QR code';
        share.setAttribute('aria-label', share.title);
      }

      // Keep the user's disclosure state intact while showing matches from the full list.
      if (words.length && more.contains(list)) more.after(list);
      if (!words.length && !more.contains(list)) more.append(list);
      more.hidden = words.length > 0 || bib;
      groups.forEach(group => {
        group.hidden = !group.querySelector('li:not([hidden])');
      });
      const [datasets, code, extra] = groups;
      datasets.previousElementSibling.hidden = datasets.hidden;
      code.previousElementSibling.hidden = code.hidden && extra.hidden;
      clear.hidden = !input.value;
      const searchScenes = !project && !linked && !exact && !excerpt && kinds.every(kind => kind === 'demo') && !projectNames.has(query);
      const sceneCount = showScenes(searchScenes ? terms : []) + (strip.isConnected ? strip.childElementCount : 0);
      if (sceneCount) {
        const count = sceneCount === 1 ? '1 demo scene' : sceneCount + ' demo scenes';
        const projects = matches + (matches === 1 ? ' project' : ' projects');
        status.textContent = strip.isConnected ? projects + ' and ' + count : count + (matches ? ' and ' + projects : '');
      } else if ((key || bib) && !matches) showAlternative(terms.join(''), linked);
      else status.textContent = key ? matches + ' of ' + rows.length + ' projects' : '';

      if (linked?.moment) {
        const {work, moment} = linked;
        const demo = section.querySelector(`a[href="demos.html#${work.id}"]`);
        if (!demo) return;
        const {label} = demoPosition(work.id, Number(moment[1]));
        restoreDemo = setDemoMoment(demo, work, moment[0], label, 'Open', linked.comparison);
      }
    }

    function remember(position) {
      try {
        const url = new URL(location.href);
        if (url.searchParams.has('chapters') && url.searchParams.get('chapters') !== sharedProject?.id) {
          url.searchParams.delete('chapters');
        }
        history.replaceState({...history.state, resourcesOpen: more.open, resourceQuery, resourceReturn: position}, '', url);
      } catch {
        // The list remains searchable when history writes are restricted.
      }
    }

    function update() {
      filter();
      remember();
    }

    function restore() {
      // New fragments inherit the current filter. Back and Forward restore
      // their own snapshot, including an explicitly cleared search.
      const state = history.state;
      if (state?.resourceQuery === undefined) {
        remember(state?.resourceReturn);
        return;
      }
      if (state.resourcesOpen !== undefined) more.open = state.resourcesOpen;
      const query = state.resourceQuery;
      if (query === resourceQuery && query === input.value) return;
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
      if (event.isComposing || event.keyCode === 229 || !input.value) return;
      if (event.key === 'Enter' && input.value.trim() && !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey) {
        const target = section.querySelector('.resource-match')
          || section.querySelector('.resource-list li:not([hidden]) .resource-name, .resource-alternative a');
        if (!target) return;
        event.preventDefault();
        target.focus({preventScroll: true});
        target.scrollIntoView({block: 'nearest', behavior: 'instant'});
      } else if (event.key === 'Escape') {
        event.preventDefault();
        reset();
      }
    });
    clear.addEventListener('click', reset);
    input.parentElement.hidden = false;
    // Anchor Back to the project, even if content above the list changes height.
    section.addEventListener('click', event => {
      const row = event.target.closest('.resource-list a, .demo-scenes a')?.closest('li');
      if (!row || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const chapter = event.target.closest('.chapter-link');
      const anchor = chapter || row.querySelector('.demo-scenes .resource-match') || row.querySelector('.resource-name');
      const keyboard = event.detail === 0 && !!event.target.closest('.browse-scenes');
      remember({href: anchor.href, top: (chapter || row).getBoundingClientRect().top, keyboard});
    });
    window.addEventListener('pageshow', event => {
      const position = history.state?.resourceReturn;
      if (!position) return;
      remember();
      if (event.persisted) return;
      requestAnimationFrame(() => {
        const name = [...section.querySelectorAll('.demo-scenes .resource-match, .resource-list .resource-name, .chapter-link')].find(a => a.href === position.href);
        if (!name?.getClientRects().length) return;
        if (position.keyboard) name.closest('li').querySelector('.browse-scenes')?.focus({preventScroll: true});
        const top = (name.closest('.chapter-link') || name.closest('li')).getBoundingClientRect().top;
        window.scrollBy({top: top - position.top, behavior: 'instant'});
      });
    });
    window.addEventListener('popstate', restore);
    window.addEventListener('hashchange', restore);
    // Only resolve public demo IDs, never a pasted search string or citation notes.
    const initial = chapterProject(new URL(location.href));
    if (initial && history.state?.resourceQuery === undefined) {
      input.value = initial.name;
      update();
    } else restore();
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
