(() => {
  if (typeof researchDemos === 'undefined') return;
  const workspace = document.querySelector('.demo-workspace');
  const video = document.querySelector('#demo-video');
  const speed = document.querySelector('#demo-speed');
  speed.addEventListener('change', () => {
    video.playbackRate = Number(speed.value);
  });
  // Keep the native player and the selector in sync, including on a media retry.
  function syncSpeed() {
    const rate = video.playbackRate;
    if (video.defaultPlaybackRate !== rate) video.defaultPlaybackRate = rate;
    speed.querySelector('[data-custom]')?.remove();
    speed.value = String(rate);
    if (speed.selectedIndex < 0) {
      const custom = new Option(rate + '\u00d7', String(rate), false, true);
      custom.dataset.custom = '';
      speed.add(custom);
    }
  }
  video.addEventListener('ratechange', syncSpeed);

  const index = document.querySelector('.demo-index');
  const picker = document.querySelector('#demo-work');
  const adjacent = document.createElement('nav');
  adjacent.className = 'demo-adjacent';
  adjacent.setAttribute('aria-label', 'Adjacent demos');
  document.querySelector('.demo-publication, .demo-paper-links').after(adjacent);
  const heading = document.querySelector('#demo-name');
  heading.tabIndex = -1;

  function showNeighbors(work) {
    const position = researchDemos.indexOf(work);
    adjacent.replaceChildren();
    for (const step of [-1, 1]) {
      const neighbor = researchDemos[position + step];
      if (!neighbor) continue;
      const link = document.createElement('a');
      link.href = '#' + neighbor.id;
      link.rel = step < 0 ? 'prev' : 'next';
      const arrow = document.createElement('img');
      arrow.src = 'assets/icons/chevron-' + (step < 0 ? 'left' : 'right') + '.svg';
      arrow.alt = '';
      arrow.width = arrow.height = 18;
      const name = document.createElement('strong');
      name.textContent = neighbor.name;
      const topic = document.createElement('span');
      topic.textContent = neighbor.resourceSummary || neighbor.title;
      link.setAttribute('aria-label', (step < 0 ? 'Previous' : 'Next') + ' demo: ' + neighbor.name + '. ' + topic.textContent);
      link.append(arrow, name, topic);
      adjacent.append(link);
    }
  }
  const chapters = document.querySelector('.chapter-list');
  const showNotes = document.querySelector('#show-notes');
  function loadPreviews() {
    if (!showNotes.checked) return;
    for (const image of chapters.querySelectorAll('.chapter-preview:not([src])')) {
      image.src = image.dataset.src;
    }
  }
  showNotes.addEventListener('change', loadPreviews);
  window.addEventListener('pageshow', loadPreviews);
  const notes = document.querySelector('.chapter-detail');
  notes.className = 'chapter-notes';
  video.parentElement.after(notes);
  const status = document.querySelector('#demo-status');
  const error = document.querySelector('.demo-error');
  const message = document.createElement('span');
  const retry = document.createElement('button');
  retry.type = 'button';
  retry.className = 'text-link demo-retry';
  retry.textContent = 'Retry';
  error.replaceChildren(message, retry);
  const share = document.querySelector('.demo-share');
  const moment = document.querySelector('#copy-moment');
  const clock = moment.querySelector('.moment-time');
  const loading = document.querySelector('.moment-loading');
  const copyLabel = moment.querySelector('.moment-label');
  const manual = document.querySelector('#manual-link');
  const qrButton = document.querySelector('#show-moment');
  const card = document.querySelector('#share-card');
  const qrCopy = card.querySelector('#copy-qr-link');
  const qrFeedback = card.querySelector('[role="status"]');
  const qrLink = card.querySelector('a');
  const cites = document.querySelectorAll('.demo-detail [data-cite-key]');
  const record = document.querySelector('#demo-citation');
  const quickPaper = document.querySelector('.demo-quick-paper');
  const proceedings = document.querySelector('#demo-proceedings');
  const paper = document.querySelector('#demo-paper');
  function updatePublication(work) {
    record.href = `publications.html#${work.key}`;
    record.textContent = work.paperTitle || 'Publication & Citation';
    const venue = typeof citations !== 'undefined' && citations[work.key]?.proceedings;
    const doi = venue && citationDoi(work.key);
    proceedings.textContent = doi ? venue : '';
    const arxiv = /^https:\/\/arxiv\.org\/abs\/\d{4}\.\d{4,5}(?:v\d+)?$/.test(work.paper);
    const fullText = arxiv ? work.paper.replace('/abs/', '/pdf/') : work.paper;
    quickPaper.textContent = arxiv ? 'PDF' : 'Paper';
    quickPaper.title = (arxiv ? 'arXiv PDF: ' : 'Paper: ') + work.name;
    quickPaper.setAttribute('aria-label', quickPaper.title);
    paper.textContent = arxiv ? 'arXiv' : 'Paper';
    for (const [link, href] of [
      [quickPaper, fullText],
      [proceedings, doi && 'https://doi.org/' + doi],
      [paper, work.paper],
      [document.querySelector('#demo-code'), work.code],
      [document.querySelector('#demo-dataset'), work.dataset],
    ]) {
      link.hidden = !href || href === record.getAttribute('href');
      if (link.hidden) link.removeAttribute('href');
      else link.href = href;
    }
    for (const cite of cites) {
      cite.dataset.citeKey = work.key;
      cite.setAttribute('aria-label', 'Cite ' + (work.paperTitle || work.name));
      cite.hidden = !cite.hasAttribute('aria-haspopup');
    }
  }
  let feedbackTimer;
  let current, activeChapter = -2, pendingTime = null, token = 0;
  function mediaTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const whole = Math.floor(seconds) % 60;
    const fraction = String(seconds).split('.')[1];
    const suffix = fraction ? '.' + fraction : '';
    const spoken = [];
    if (minutes) spoken.push(minutes + (minutes === 1 ? ' minute' : ' minutes'));
    if (!minutes || whole || fraction) spoken.push(whole + suffix + (whole === 1 && !fraction ? ' second' : ' seconds'));
    const time = document.createElement('time');
    time.dateTime = 'PT' + seconds + 'S';
    time.textContent = minutes + ':' + String(whole).padStart(2, '0') + suffix;
    time.setAttribute('aria-label', spoken.join(' '));
    return time;
  }
  // Choose a chapter that shows each task rather than an opening title slide.
  const directoryFrames = {
    provia: 6.7, impact: 6, 'segment-to-act': 3, 'impact-scribe': 9, 'impact-hoi': 43,
    'impact-cycle': 24, 'coref-gs': 12.5, interedit: 1, rolo: 52,
  };
  function chapterImage(work, seconds) {
    return 'assets/media/scenes/' + work.id + '-' + seconds + '.webp';
  }
  function loadingPoster(work, time) {
    // Use exact chapter and comparison stills, never round an arbitrary shared time.
    if (time === null || (time === 0 && !work.posterTime)) return work.poster;
    const known = work.chapters.some(chapter => chapter.time === time) || demoFrameAt(work.id, time);
    return known ? 'assets/media/moments/' + work.id + '-' + time + '.webp' : work.poster;
  }
  researchDemos.forEach((work) => {
    const link = document.createElement('a');
    link.href = '#' + work.id;
    const name = document.createElement('strong');
    const task = document.createElement('span');
    name.textContent = work.name;
    task.textContent = work.task || work.resourceSummary || work.title;
    const seconds = directoryFrames[work.id];
    if (seconds !== undefined) {
      const preview = document.createElement('picture');
      const image = new Image(70, 39);
      image.alt = '';
      image.loading = 'lazy';
      image.decoding = 'async';
      image.onerror = () => preview.remove();
      image.src = chapterImage(work, seconds);
      preview.append(image);
      link.append(preview);
    }
    link.append(name);
    if (work.duration) {
      const duration = mediaTime(work.duration);
      duration.setAttribute('aria-label', 'Duration: ' + duration.getAttribute('aria-label'));
      link.append(duration);
    }
    link.append(task);
    index.append(link);
  });
  picker.hidden = false;
  document.querySelector('.demo-actions').hidden = false;
  function closeDirectory() {
    picker.setAttribute('aria-expanded', 'false');
  }
  picker.addEventListener('click', () => {
    const opening = picker.getAttribute('aria-expanded') !== 'true';
    // The expanded directory can leave just a sliver of the video on screen.
    if (opening && !video.paused) video.pause();
    picker.setAttribute('aria-expanded', opening);
  });
  const directory = picker.parentElement;
  directory.addEventListener('keydown', event => {
    if (event.key === 'Escape' && picker.getAttribute('aria-expanded') === 'true') {
      closeDirectory();
      picker.focus();
    }
  });
  index.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (link.hasAttribute('aria-current')) event.preventDefault();
    if (picker.getAttribute('aria-expanded') === 'true') {
      closeDirectory();
      picker.focus({preventScroll: true});
      if (event.defaultPrevented) frameChapter(true);
    }
  });
  matchMedia('(max-width: 860px)').addEventListener('change', closeDirectory);

  const header = document.querySelector('.site-header');
  const frameBox = video.parentElement;
  const comparison = document.querySelector('.demo-comparison');
  function headerInset() {
    return getComputedStyle(header).position === 'sticky' ? header.offsetHeight : 0;
  }
  // Keep keyboard focus clear of the sticky header, even when tabbing faster than smooth scrolling.
  function revealControl(control) {
    if (!control.matches(':focus-visible')) return;
    const top = headerInset() + 8;
    const bottom = document.documentElement.clientHeight - 8;
    const box = control.getBoundingClientRect();
    if (box.top < top) window.scrollBy({top: box.top - top, behavior: 'instant'});
    else if (box.bottom > bottom) window.scrollBy({top: box.bottom - bottom, behavior: 'instant'});
  }
  workspace.addEventListener('focusin', event => {
    if (event.target.matches('button, a, input, select')) revealControl(event.target);
  });

  function fitDirectory() {
    // Reserve the tallest chapter note and any labels before positioning a linked frame.
    const context = notes.offsetHeight + comparison.offsetHeight + 12;
    const inset = headerInset();
    // Large text may need more than a third of a short screen. Keep space for playback controls.
    const available = innerHeight - inset - 4;
    const reserve = Math.min(context, Math.max(0, available - 144));
    frameBox.style.setProperty('--demo-inset', inset + reserve + 'px');
    const top = Math.max(96, header.offsetHeight + 16);
    directory.style.setProperty('--directory-top', top + 'px');
    directory.classList.toggle('fits', top + directory.offsetHeight + 12 <= innerHeight);
  }
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(fitDirectory);
    observer.observe(directory);
    observer.observe(header);
    observer.observe(notes);
    observer.observe(comparison);
  }
  window.addEventListener('resize', fitDirectory);
  fitDirectory();

  function setNote(note, text, label) {
    note.replaceChildren();
    if (label) {
      const title = document.createElement('strong');
      title.textContent = label + '. ';
      note.append(title);
    }
    note.append(text);
  }
  // Before the first play or seek, the visible poster may picture a later chapter.
  let posterTime = null;
  function momentTime() {
    return posterTime ?? pendingTime ?? video.currentTime;
  }
  function zoomButton(details, text, view, chapterTime) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = text;
    button.title = 'Zoom in on ' + text;
    if (chapterTime) {
      button.title += ' at ' + chapterTime;
      button.setAttribute('aria-label', button.title);
    }
    button.dataset.view = view;
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-controls', viewer.id);
    const icon = inspect.querySelector('img').cloneNode();
    icon.width = icon.height = 15;
    button.prepend(icon);
    button.addEventListener('click', () => {
      const focus = view.split(',').map(Number);
      if (chapterTime) return seek(details.time, button, focus);
      if (video.readyState < 2 || video.seeking || video.error || !video.paused || detailsAt(momentTime()) !== details) return;
      // A poster can still be showing at 0:00. Wait for the first decoded frame.
      if (video.currentTime === 0) return seek(details.time, button, focus);
      detailOpener = button;
      inspectFrame(focus);
    });
    return button;
  }
  function detailCaption(details) {
    const caption = document.createElement('span');
    caption.className = 'detail-caption';
    const [start, first, between, second, end] = details.caption;
    caption.append(start, zoomButton(details, first, details.views[0][2]), between, zoomButton(details, second, details.views[1][2]), end);
    return caption;
  }
  function chapterNote(text, label, time) {
    const note = document.createElement('span');
    note.className = 'chapter-detail';
    note.id = 'chapter-note-' + notes.childElementCount;
    const description = document.createElement('span');
    description.id = note.id + '-text';
    description.textContent = text;
    const details = detailsAt(time);
    if (details?.caption && viewer.showModal) {
      note.classList.add('with-details');
      const plain = document.createElement('span');
      setNote(plain, description, label);
      note.append(plain, detailCaption(details));
    } else setNote(note, description, label);
    notes.append(note);
    return description.id;
  }
  function publicationHref(time, view) {
    const query = time || view || (time === 0 && current.posterTime)
      ? `?demo=${current.id}&t=${time}${view}` : '';
    return `publications.html${query}#${current.key}`;
  }
  function updateChapter() {
    if (!current) return;
    const seconds = momentTime();
    const {label, seconds: start} = demoPosition(current.id, seconds, !video.paused);
    record.href = video.ended || video.error ? publicationHref() : publicationHref(start, returnView);
    if (clock.textContent !== label) clock.textContent = label;
    const action = returnView ? 'Copy view at' : 'Copy link at';
    if (copyLabel.textContent !== action) {
      copyLabel.textContent = action;
      qrButton.title = returnView ? 'Show QR code for this view' : 'Show QR code for this moment';
      qrButton.setAttribute('aria-label', qrButton.title);
    }
    const found = current.chapters.findLastIndex((chapter) => seconds >= chapter.time);
    const showDetails = video.paused && Boolean(detailsAt(seconds)?.caption) &&
      !video.seeking && video.readyState >= 2 && !video.error;
    notes.classList.toggle('has-details', showDetails);
    if (found === activeChapter) return;
    activeChapter = found;
    chapters.querySelectorAll('.chapter-play').forEach((button, i) => {
      if (i === found) button.setAttribute('aria-current', 'true'); else button.removeAttribute('aria-current');
    });
    const note = notes.children[found] || notes.lastElementChild;
    for (const item of notes.children) item.hidden = item !== note;
    video.setAttribute('aria-describedby', note.id);
  }
  function frameChapter(fromLink = false) {
    const inset = headerInset();
    const frame = video.getBoundingClientRect();
    const top = current.comparison ? comparison.getBoundingClientRect().top : frame.top;
    const bottom = notes.getBoundingClientRect().bottom;
    if (!fromLink && top >= inset && bottom <= innerHeight) return;

    // Include the title and chapter controls when they fit, without shrinking the video.
    const room = innerHeight - inset;
    const title = document.querySelector('.demo-detail').getBoundingClientRect().top;
    const end = fromLink ? bottom : chapters.getBoundingClientRect().bottom;
    let offset;
    const showTitle = end - title + 16 <= room;
    // Keep the mobile work picker reachable when it fits above the video and note.
    const pickerBox = picker.getBoundingClientRect();
    if (fromLink && pickerBox.height && bottom - pickerBox.top + 16 <= room) {
      if (pickerBox.top < inset + 8 || bottom > innerHeight - 8) {
        window.scrollBy({top: pickerBox.top - inset - 8, behavior: 'instant'});
      }
      return heading;
    }
    if (showTitle) offset = title - inset - 8;
    // Keep the start of long notes on screen instead of centering the video above them.
    else if (frame.bottom - top + 16 <= room) offset = top - inset - 8;
    else offset = frame.top - inset - (room - frame.height) / 2;
    window.scrollBy({top: offset, behavior: 'instant'});
    const target = showTitle ? heading : video;
    if (fromLink && document.activeElement === picker) target.focus({preventScroll: true});
    return target;
  }
  // Rotation can leave a correctly sized player below the old scroll position.
  let frameWasVisible = false;
  function keepPlaybackVisible() {
    if (document.fullscreenElement || document.querySelector('dialog[open]')) return;
    // Keep a paused moment in view, but don't pull readers back from the text or controls.
    if (video.paused && (!frameWasVisible || !video.currentTime || video.error ||
        (document.activeElement !== document.body && document.activeElement !== video))) return;
    frameChapter();
  }
  let viewportWidth = innerWidth;
  window.addEventListener('resize', () => {
    // Mobile browser chrome can change height while the visitor scrolls past the video.
    const widthChanged = viewportWidth !== innerWidth;
    viewportWidth = innerWidth;
    if (widthChanged || !matchMedia('(pointer: coarse)').matches) keepPlaybackVisible();
  });
  video.addEventListener('play', keepPlaybackVisible);

  // A stalled seek can leave the browser retrying without a media error.
  let waitTimer;
  function watchBuffer() {
    clearTimeout(waitTimer);
    waitTimer = setTimeout(() => {
      if (video.error || video.readyState >= 3 || video.ended) return;
      retry.removeAttribute('aria-disabled');
      if (viewer.open && video.seeking) viewer.close();
      cancelInspection();
      loading.textContent = '';
      message.textContent = 'Still loading video.';
      error.hidden = false;
    }, 8000);
  }
  function hideRetry() {
    clearTimeout(waitTimer);
    if (document.activeElement === retry) video.focus({preventScroll: true});
    error.hidden = true;
  }
  function setPendingTime(work, time) {
    const showTarget = time !== null && time < work.duration + 1 && error.hidden;
    loading.textContent = showTarget ? 'Loading ' + demoPosition(work.id, time).label : '';
    pendingTime = time;
    posterTime = time === null ? work.posterTime ?? null : null;
    video.poster = loadingPoster(work, time);
  }
  function reloadVideo(time) {
    setPendingTime(current, time);
    updateChapter();
    retry.setAttribute('aria-disabled', 'true');
    message.textContent = 'Loading video...';
    video.preload = 'auto';
    video.load();
    watchBuffer();
  }
  retry.addEventListener('click', () => {
    if (retry.hasAttribute('aria-disabled')) return;
    reloadVideo(posterTime !== null ? null : pendingTime ?? video.currentTime);
    frameChapter();
  });
  let pendingInspection;
  function cancelInspection() {
    pendingInspection?.opener.removeAttribute('aria-busy');
    pendingInspection = null;
  }
  // A slow seek must not open a dialog after the reader has moved on.
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' || event.key === 'Tab') cancelInspection();
  });
  document.addEventListener('pointerdown', cancelInspection, true);

  function seek(time, opener = null, view) {
    sharedFrame = pendingCrop = null;
    cancelInspection();
    if (opener) {
      pendingInspection = {time, opener, view};
      opener.setAttribute('aria-busy', 'true');
      video.pause();
      video.preload = 'auto';
    }
    if (!opener?.matches(':focus-visible')) frameChapter();
    // Short screens may leave the activated button below the visible player.
    const active = document.activeElement;
    if (!opener && chapters.contains(active) && active.matches(':focus-visible') &&
        active.getBoundingClientRect().bottom > innerHeight + 1) video.focus({preventScroll: true});
    if (!error.hidden || video.error) reloadVideo(time);
    else if (video.readyState >= 1) { video.currentTime = Math.min(time, video.duration); pendingTime = null; }
    else {
      setPendingTime(current, time);
      updateChapter();
    }
    if (opener) {
      watchBuffer();
      return;
    }
    const selected = current;
    video.play().catch(() => {
      if (current === selected && !video.error) status.textContent = 'Playback is paused.';
    });
  }
  // A visit, not a work, owns its playback position and speed.
  const positions = new Map();
  let visit, nextVisit = 0;
  function markVisit(resume) {
    try {
      const state = {...history.state, demoVisit: visit};
      if (resume) state.demoResume = resume;
      else delete state.demoResume;
      history.replaceState(state, '');
    } catch {
      // Direct links still work when the browser restricts history changes.
    }
  }
  function frameFocus() {
    return [magnification, ...frameAnchor.map(n => n * 1000)];
  }
  // A dismissed zoom belongs to this visit, but must not reopen the viewer on Back.
  function pausedCrop() {
    return returnView && !viewer.open && video.paused && !video.seeking ? frameFocus() : null;
  }
  // Back/Forward can rebuild the document instead of restoring it from cache.
  function savePlayback() {
    if (!current || video.ended || video.error || video.readyState < 1) return;
    const view = viewer.open && !video.seeking ? frameFocus() : null;
    // The viewer may have moved to another frame since the chapter button was pressed.
    const row = view && detailOpener?.closest('.chapter-list > div');
    const source = row ? {time: Number(row.dataset.time), region: detailOpener.dataset.view, notes: showNotes.checked} : null;
    const fromPicker = document.activeElement === picker && picker.getAttribute('aria-expanded') === 'false';
    markVisit({id: current.id, source, time: video.currentTime, atStart: video.currentTime === 0 && posterTime === null,
      rate: video.playbackRate, view, crop: pausedCrop(), fromPicker});
  }
  window.addEventListener('pagehide', savePlayback);
  // A trip to a paper can discard the in-memory positions of earlier demos.
  function rememberBeforeSwitch(event) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (event.target.closest('a')) savePlayback();
  }
  index.addEventListener('click', rememberBeforeSwitch);
  adjacent.addEventListener('click', rememberBeforeSwitch);
  let sharedFrame, pendingCrop, returnView = '';
  function render() {
    const [id, param, view, extra] = location.hash.slice(1).split('&');
    const match = researchDemos.find((entry) => entry.id === id);
    const saved = history.state?.demoVisit;
    const previous = positions.get(saved);
    const revisit = current || performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
    const resume = !previous && revisit ? history.state?.demoResume : null;
    // In-page anchors such as Skip to content belong to the same demo.
    if (!match && id && current && !previous) {
      markVisit();
      return;
    }
    if (visit && saved === visit) return;
    const focus = document.activeElement;
    const fromFooter = adjacent.contains(focus);
    if (visit) {
      // Neighbor links are rebuilt on every visit; remember the direction, not the node.
      const returnFocus = fromFooter ? focus.rel : ([picker, heading, video].includes(focus) ? focus.id : null);
      positions.set(visit, {work: current, time: pendingTime ?? video.currentTime, atStart: video.currentTime === 0 && posterTime === null, rate: video.playbackRate, returnFocus, crop: pausedCrop()});
    }
    if (previous) {
      visit = saved;
    } else {
      visit = performance.timeOrigin + ':' + ++nextVisit;
      markVisit();
    }
    const work = previous?.work || match || researchDemos[0];
    const switching = current && current !== work && !previous;
    const validTime = match && /^t=\d{1,5}(?:\.\d{1,3})?$/.test(param);
    const returning = resume?.id === work.id && Number.isFinite(resume.time) && resume.time >= 0;
    const focusArea = validTime && extra === undefined &&
      /^view=([1248]),(\d{1,3}|1000),(\d{1,3}|1000)$/.exec(view);
    const linkedTime = validTime && (view === undefined || focusArea) ? Number(param.slice(2)) : 0;
    const time = previous?.time ?? (returning ? resume.time : linkedTime);
    returnView = '';
    cancelInspection();
    sharedFrame = returning && resume.view ? resume : null;
    const crop = previous?.crop ?? (returning ? resume.crop : null);
    pendingCrop = crop ? {time, crop} : null;
    if (focusArea && !previous && !returning) sharedFrame = {view: focusArea.slice(1).map(Number)};
    token++;
    clearFeedback();
    if (manual.open) manual.close();
    if (viewer.open) viewer.close();
    inspect.hidden = true;
    if (card.open) card.close();
    document.querySelector('.cite-dialog[open]')?.close();
    moment.hidden = qrButton.hidden = true;
    const showStart = previous?.atStart ?? (returning ? resume.atStart : validTime && !view);
    const targetTime = time || sharedFrame || pendingCrop || (work.posterTime && showStart) ? time : null;
    if (previous || returning || current !== work) {
      const rate = previous?.rate ?? (returning ? resume.rate : 1);
      video.defaultPlaybackRate = rate >= 0.25 && rate <= 2 ? rate : 1;
    }
    activeChapter = -2; video.pause(); current = work;
    const fields = {name: work.name, area: work.area, thesis: work.title, question: work.question, method: work.method, reading: work.reading, caveat: work.caveat, provenance: work.provenance};
    Object.entries(fields).forEach(([key, value]) => { document.querySelector(`#demo-${key}`).textContent = value; });
    document.title = `${work.name} Demo · Di Wen`;
    hideRetry();
    setPendingTime(work, targetTime);
    video.src = work.video;
    video.preload = time || sharedFrame || pendingCrop ? 'auto' : 'metadata';
    video.setAttribute('aria-label', `${work.name} research demonstration`);
    video.muted = true; video.loop = Boolean(work.comparison); video.load();
    syncSpeed();
    frameBox.style.aspectRatio = work.aspect || '16 / 9';
    if (time || sharedFrame || pendingCrop) watchBuffer();
    document.querySelector('#demo-source').href = work.source;
    updatePublication(work);
    showNeighbors(work);
    comparison.replaceChildren();
    comparison.hidden = !work.comparison;
    work.comparison?.forEach((label) => { const span = document.createElement('span'); span.textContent = label; comparison.append(span); });
    chapters.replaceChildren();
    notes.replaceChildren();
    work.chapters.forEach((chapter) => {
      const button = document.createElement('button'); button.type = 'button';
      const time = mediaTime(chapter.time);
      const label = document.createElement('span'); label.textContent = chapter.label;
      button.append(time, label); button.setAttribute('aria-label', `${chapter.label}, ${time.getAttribute('aria-label')}`);
      button.setAttribute('aria-describedby', chapterNote(chapter.detail, chapter.label, chapter.time));
      button.className = 'chapter-play';
      button.addEventListener('click', () => seek(chapter.time));

      const copy = document.createElement('button');
      copy.type = 'button';
      copy.className = 'chapter-copy';
      copy.title = `Copy link to ${chapter.label} at ${time.textContent}`;
      copy.setAttribute('aria-label', copy.title);
      copy.append(moment.querySelector('img').cloneNode());
      copy.addEventListener('click', () => copyLink(chapter.time));
      const row = document.createElement('div');
      row.dataset.time = chapter.time;
      const summary = document.createElement('p');
      summary.className = 'chapter-summary';
      const description = document.createElement('span');
      description.textContent = chapter.detail;
      // Only the text is already exposed through the play button's aria-describedby.
      description.setAttribute('aria-hidden', 'true');
      summary.append(description);
      row.append(button);
      if (viewer.showModal) {
        const zoom = document.createElement('button');
        zoom.type = 'button';
        zoom.className = 'chapter-inspect';
        zoom.title = `Inspect ${chapter.label} at ${time.textContent}`;
        zoom.setAttribute('aria-label', zoom.title);
        zoom.setAttribute('aria-haspopup', 'dialog');
        zoom.setAttribute('aria-controls', viewer.id);
        const preview = document.createElement('img');
        preview.className = 'chapter-preview';
        preview.alt = '';
        preview.loading = 'lazy';
        preview.decoding = 'async';
        preview.dataset.src = chapterImage(work, chapter.time);
        preview.onerror = () => preview.remove();
        zoom.append(preview, inspect.querySelector('img').cloneNode());
        zoom.addEventListener('click', () => seek(chapter.time, zoom));
        row.append(zoom);

        const details = detailsAt(chapter.time);
        if (details) {
          const regions = document.createElement('span');
          regions.className = 'chapter-regions';
          for (const [context, name, view] of details.views) {
            const region = /^(Scene |Stream |Frame )/.test(context) ? name : context;
            regions.append(zoomButton(details, region, view, time.textContent));
          }
          summary.append(regions);
        }
      }
      row.append(copy, summary);
      chapters.append(row);
    });
    // Keep chapter indices aligned and show the overview during any lead-in.
    if (work.chapters[0]?.time !== 0) chapterNote(work.reading);
    loadPreviews();
    document.querySelector('.demo-moments').hidden = work.chapters.length === 0;
    [...index.children].forEach((link) => { if (link.hash === `#${work.id}`) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current'); });
    closeDirectory();
    picker.value = work.id;
    picker.querySelector('span').textContent = work.name;
    picker.setAttribute('aria-label', 'Choose demo: ' + work.name);
    updateChapter();
    status.textContent = `${work.name} demonstration selected.`;
    // Keep direct video links available until the first work is ready to display.
    if (workspace.hidden) {
      document.querySelector('.direct-demos').remove();
      workspace.hidden = false;
    }
    fitDirectory();
    // Back may restore the scroll offset of a long directory that is now collapsed.
    const fromPicker = previous?.returnFocus === picker.id || (returning && resume.fromPicker);
    if (switching || fromPicker || (time && !previous && !returning)) {
      const target = frameChapter(true);
      if (fromFooter || fromPicker) target.focus({preventScroll: true});
    } else if (previous?.returnFocus) {
      const key = previous.returnFocus;
      const target = key === 'prev' || key === 'next'
        ? adjacent.querySelector('a[rel="' + key + '"]')
        : document.getElementById(key);
      target?.focus({preventScroll: true});
    }
  }
  // Inspect the decoded frame without the browser's playback overlay or a second media request.
  const inspect = document.querySelector('#inspect-frame');
  const viewer = document.querySelector('#frame-viewer');
  const stage = viewer.querySelector('.figure-stage');
  const canvas = stage.querySelector('canvas');
  const field = stage.querySelector('.frame-field');
  const map = viewer.querySelector('.frame-map');
  const thumbnail = map.querySelector('canvas');
  const frameNote = viewer.querySelector('.frame-note');
  const annotations = viewer.querySelector('.frame-annotations');
  const targets = annotations.querySelectorAll('[aria-pressed]');
  const frameCompare = annotations.querySelector('.frame-compare');
  let comparisonView;
  function detailsAt(time) {
    return demoFrameAt(current.id, time);
  }
  const framePaper = viewer.querySelector('.frame-paper');
  // A browser rebuilding the page on Back may miss history changes made during pagehide.
  function pauseForPaper() {
    video.pause();
    savePlayback();
  }
  for (const link of [quickPaper, record, framePaper, paper, proceedings]) {
    link.addEventListener('click', pauseForPaper);
  }
  const framePrev = viewer.querySelector('.frame-prev');
  const frameNext = viewer.querySelector('.frame-next');
  const frameShare = viewer.querySelector('.frame-share');
  const frameQr = viewer.querySelector('.frame-qr');
  const frameDiscuss = viewer.querySelector('.frame-discuss');
  const zoomIn = viewer.querySelector('.frame-in');
  const zoomOut = viewer.querySelector('.frame-out');
  let magnification = 1;
  let frameAnchor, fittedStage, frameVisit, fromSharedView, detailOpener;
  function markFrameRegion() {
    // Use the visible crop, not the requested focus point, which may be near an edge.
    const width = stage.scrollWidth;
    const height = stage.scrollHeight;
    map.style.setProperty('--region-left', stage.scrollLeft / width * 100 + '%');
    map.style.setProperty('--region-top', stage.scrollTop / height * 100 + '%');
    map.style.setProperty('--region-width', stage.clientWidth / width * 100 + '%');
    map.style.setProperty('--region-height', stage.clientHeight / height * 100 + '%');
  }
  // Model A annotation rows in the public 1280 x 720 IMPACT video.
  const impactFields = {
    left: {x: 740, y: 64, width: 524, height: 30},
    right: {x: 740, y: 99, width: 524, height: 30},
    state: {x: 1004, y: 337, width: 123, height: 23}
  };
  function markImpactField() {
    const active = annotations.querySelector('[aria-pressed="true"]');
    const key = active?.dataset.field;
    const box = impactFields[key];
    field.hidden = !box;
    if (!box) return;
    const sx = canvas.offsetWidth / 1280;
    const sy = canvas.offsetHeight / 720;
    field.classList.toggle('state-field', key === 'state');
    field.style.left = box.x * sx + 'px';
    field.style.top = box.y * sy + 'px';
    field.style.width = box.width * sx + 'px';
    field.style.height = box.height * sy + 'px';
    // Keep the worker's hands visible below the marked field, without covering its text.
    const inset = field.querySelector('canvas');
    const room = stage.scrollTop + stage.clientHeight - (box.y + box.height) * sy;
    const width = Math.floor(Math.min(360, stage.clientWidth - 32, (room - 32) * 2));
    inset.hidden = width < 144;
    if (!inset.hidden) {
      inset.style.width = width + 'px';
      inset.style.left = stage.scrollLeft + (stage.clientWidth - width) / 2 - field.offsetLeft - field.clientLeft + 'px';
    }
  }
  let frameHash, frameHashTimer;
  function syncFrameHash() {
    clearTimeout(frameHashTimer);
    // A delayed pan or close must not overwrite a navigation to another demo.
    if (frameVisit !== visit || location.hash !== frameHash || video.error || video.seeking) return;
    const {fragment: hash} = frameLink();
    if (hash === frameHash) return;
    try {
      history.replaceState(history.state, '', hash);
      frameHash = hash;
    } catch {
      // The copy button still works if the browser restricts history updates.
    }
  }
  function updateFrameLinks() {
    if (video.seeking) return;
    if (!map.hidden) markFrameRegion();
    const view = currentView();
    framePaper.href = publicationHref(demoPosition(current.id, video.currentTime).seconds, view);
    if (annotations.hidden) {
      field.hidden = true;
      return;
    }
    for (const button of targets) {
      const selected = String(view === '&view=' + button.dataset.view);
      if (button.getAttribute('aria-pressed') !== selected) button.setAttribute('aria-pressed', selected);
    }
    markImpactField();
  }
  function focusAnnotation(view) {
    const [level, x, y] = view.split(',').map(Number);
    fitFrame(level, x / 1000, y / 1000);
  }
  for (const button of targets) {
    button.addEventListener('click', () => {
      if (video.seeking || video.error) return;
      token++;
      clearFeedback();
      if (button.getAttribute('aria-pressed') === 'true') return fitFrame();
      focusAnnotation(button.dataset.view);
    });
  }
  function fitFrame(level = 1, x = .5, y = .5) {
    if (!viewer.open) return;
    magnification = Math.max(1, Math.min(8, level));
    map.hidden = magnification === 1;
    for (const button of [framePrev, frameNext]) {
      if (magnification === 1 && button.getAttribute('aria-disabled') === 'false') {
        button.setAttribute('aria-keyshortcuts', button === framePrev ? 'ArrowLeft' : 'ArrowRight');
      } else button.removeAttribute('aria-keyshortcuts');
    }
    frameNote.tabIndex = frameCompare.hidden && frameNote.scrollHeight > frameNote.clientHeight ? 0 : -1;
    const controlsHeight = viewer.querySelector('.frame-tools').offsetHeight + frameNote.parentElement.offsetHeight;
    const ratio = canvas.width / canvas.height;
    const width = Math.min(viewer.clientWidth, Math.max(1, window.innerHeight - controlsHeight - 16) * ratio);
    viewer.style.setProperty('--frame-controls', controlsHeight + 'px');
    const height = Math.floor(width * magnification / ratio);
    canvas.style.width = Math.floor(width * magnification) + 'px';
    canvas.style.height = height + 'px';
    canvas.classList.toggle('enlarged', magnification > 1);
    frameAnchor = [x, y];
    const pair = detailsAt(video.currentTime);
    const selected = pair?.views.findIndex(([, , view]) => frameView(frameAnchor) === '&view=' + view);
    const panorama = selected >= 0 && pair.panorama;
    const rowHeight = pair?.viewHeights?.[selected];
    const pixels = canvas.offsetWidth;
    const fullHeight = rowHeight ? Math.floor(height / magnification) : height;
    const cropHeight = rowHeight || panorama?.height;
    const visibleHeight = cropHeight ? Math.floor(height * cropHeight / canvas.height) : fullHeight;
    // Keep the controls stationary when switching between different-height map rows.
    stage.style.marginBlock = rowHeight ? (fullHeight - visibleHeight) / 2 + 'px' : '';
    stage.style.maxWidth = rowHeight ? Math.floor(width) + 'px' :
      panorama ? Math.floor(pixels * (panorama.left + panorama.right) / canvas.width) + 'px' : '';
    viewer.style.setProperty('--frame-height', visibleHeight + 'px');
    // Keep both ROLO views on the same part of the panorama, even on wide screens.
    const offsetX = panorama ? Math.min(stage.clientWidth / 2, pixels * panorama.left / canvas.width) : stage.clientWidth / 2;
    // Reserve room below a selected IMPACT label for the live crop of the hands.
    const hasInset = pair?.views[selected]?.[3];
    const offsetY = hasInset ? Math.min(stage.clientHeight / 2,
      Math.max(stage.clientHeight / 4, stage.clientHeight - 212 - height * .022)) : stage.clientHeight / 2;
    stage.scrollLeft = pixels * x - offsetX;
    stage.scrollTop = height * y - offsetY;
    updateFrameLinks();
    syncFrameHash();
    fittedStage = {width: stage.clientWidth, height: stage.clientHeight, left: stage.scrollLeft, top: stage.scrollTop};
    zoomIn.setAttribute('aria-disabled', String(magnification === 8));
    zoomOut.setAttribute('aria-disabled', String(magnification === 1));
  }
  function frameCenter() {
    return [(stage.scrollLeft + stage.clientWidth / 2) / stage.scrollWidth,
      (stage.scrollTop + stage.clientHeight / 2) / stage.scrollHeight];
  }
  function scaleFrame(factor) {
    fitFrame(magnification * factor, ...frameCenter());
  }
  function frameView(point) {
    // Relative coordinates keep the focus point visible across viewport sizes.
    const center = point.map(value => Math.round(value * 1000));
    return '&view=' + [magnification, ...center].join(',');
  }
  function currentView() {
    // A tall viewport can clamp the scroll position above the selected annotation.
    return frameView(annotations.hidden ? frameCenter() : frameAnchor);
  }
  function frameLink(view = viewer.open ? currentView() : '') {
    const {seconds: time, url: base} = demoPosition(current.id, video.currentTime);
    const position = '&t=' + time + view;
    return {time, url: base + position, fragment: '#' + current.id + position};
  }
  frameShare.addEventListener('click', () => {
    if (frameShare.getAttribute('aria-disabled') === 'true') return;
    const {time, url} = frameLink();
    copyLink(time, url);
  });
  frameQr.addEventListener('click', () => {
    if (frameQr.getAttribute('aria-disabled') === 'true') return;
    showQr(frameLink());
  });
  // Read at click time: playback can advance between the last timeupdate and Cite.
  currentDemoClip = key => {
    if (key !== current.key) return;
    video.pause();
    if (video.error || video.ended || video.seeking || video.readyState < 2 || posterTime !== null) return;
    const {seconds} = demoPosition(current.id, video.currentTime);
    if (!seconds && !returnView && !current.posterTime) return;
    return demoClip(current, 't=' + seconds + returnView);
  };
  // Reopen in place even when the frame already matches the address bar.
  document.querySelector('.cite-frame')?.addEventListener('click', event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const params = new URLSearchParams(event.currentTarget.hash.split('&').slice(1).join('&'));
    event.preventDefault();
    event.currentTarget.closest('dialog').close();
    seek(Number(params.get('t')), inspect, params.get('view')?.split(',').map(Number));
  });
  const discuss = document.querySelector('#discuss');
  discuss.addEventListener('click', () => {
    video.pause();
    const detail = video.ended || video.error ? null : {time: momentTime(), view: returnView};
    discuss.dispatchEvent(new CustomEvent('discussview', {detail}));
  });
  frameDiscuss.addEventListener('click', () => {
    if (frameDiscuss.getAttribute('aria-disabled') === 'true') return;
    frameDiscuss.dispatchEvent(new CustomEvent('discussview', {
      detail: {time: video.currentTime, view: currentView()}
    }));
  });
  zoomIn.addEventListener('click', () => scaleFrame(2));
  zoomOut.addEventListener('click', () => scaleFrame(.5));
  viewer.querySelector('.frame-fit').addEventListener('click', () => fitFrame());
  map.addEventListener('click', event => {
    if (video.seeking || video.error) return;
    token++;
    clearFeedback();
    if (!event.detail) return fitFrame(magnification);
    const rect = thumbnail.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    fitFrame(magnification, Math.max(0, Math.min(1, x)), Math.max(0, Math.min(1, y)));
  });
  canvas.addEventListener('click', event => {
    if (magnification > 1) return;
    const rect = canvas.getBoundingClientRect();
    fitFrame(2, (event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height);
  });
  // Touch and keyboard use native scrolling. Allow mouse drag on the enlarged frame.
  canvas.addEventListener('pointerdown', event => {
    if (magnification > 1 && event.pointerType === 'mouse' && event.button === 0) {
      canvas.setPointerCapture(event.pointerId);
    }
  });
  canvas.addEventListener('pointermove', event => {
    if (event.pointerType === 'mouse' && canvas.hasPointerCapture(event.pointerId)) {
      stage.scrollLeft -= event.movementX;
      stage.scrollTop -= event.movementY;
    }
  });
  // Keep the intended point even when the new viewport clamps scrolling near an edge.
  stage.addEventListener('scroll', () => {
    if (!viewer.open || !fittedStage || stage.clientWidth !== fittedStage.width ||
        stage.clientHeight !== fittedStage.height) return;
    if (stage.scrollLeft === fittedStage.left && stage.scrollTop === fittedStage.top) return;
    frameAnchor = frameCenter();
    updateFrameLinks();
    // Avoid a history write for every pixel of a drag.
    clearTimeout(frameHashTimer);
    frameHashTimer = setTimeout(syncFrameHash, 150);
    fittedStage.left = stage.scrollLeft;
    fittedStage.top = stage.scrollTop;
  });
  window.addEventListener('resize', () => {
    if (viewer.open) fitFrame(magnification, ...frameAnchor);
  });
  viewer.querySelector('.frame-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('close', () => {
    if (viewer.open) return;
    comparisonView = null;
    syncFrameHash();
    // A shared frame has no opener. Rotation can also move the paused player offscreen.
    if (frameVisit === visit && !inspect.hidden && error.hidden) {
      // A closed dialog has no layout. Use the last focus point from zoom or pan.
      returnView = magnification > 1 && video.paused && !video.seeking ? frameView(frameAnchor) : '';
      updateChapter();
      // Keep keyboard navigation in the chapter list, even if the player is taller than the viewport.
      const activeChapterButton = chapters.contains(document.activeElement) && document.activeElement;
      if (activeChapterButton || (chapters.contains(detailOpener) && (fromSharedView || document.activeElement.matches(':focus-visible')))) {
        const source = activeChapterButton || detailOpener;
        source.focus({preventScroll: true});
        if (fromSharedView) {
          const row = source.closest('.chapter-list > div');
          const inset = headerInset();
          const target = row.offsetHeight + inset + 16 <= innerHeight ? row : source;
          const box = target.getBoundingClientRect();
          window.scrollBy({top: box.top - (innerHeight + inset - box.height) / 2, behavior: 'instant'});
        } else source.scrollIntoView({block: 'nearest', behavior: 'instant'});
        revealControl(source);
      } else {
        const frame = video.getBoundingClientRect();
        if (frame.top < headerInset() || frame.bottom > innerHeight) frameChapter(true);
        // Native focus restoration can finish before close fires and the reader may already have tabbed on.
        // A poster link may have moved playback to another chapter with the same caption.
        const visibleLink = detailOpener?.dataset.view && notes.querySelector(
          '.chapter-detail:not([hidden]) button[data-view="' + detailOpener.dataset.view + '"]'
        );
        const opener = notes.contains(document.activeElement) ? document.activeElement
          : notes.classList.contains('has-details') && visibleLink ? visibleLink : inspect;
        const button = opener.getBoundingClientRect();
        const returnToButton = !fromSharedView && button.top >= headerInset() && button.bottom <= innerHeight;
        (returnToButton ? opener : video).focus({preventScroll: true});
      }
    }
    detailOpener = null;
    canvas.width = canvas.height = 0;
    token++;
    clearFeedback();
  });
  video.addEventListener('loadeddata', () => {
    showMomentActions();
    inspect.hidden = !viewer.showModal || !video.videoWidth;
    updateChapter();
  });
  inspect.addEventListener('click', () => {
    if (video.readyState < 2 || video.seeking || video.error) return;
    if (posterTime !== null) return seek(posterTime, inspect);
    // Only the same paused frame retains a crop. Re-seeking at zero would clear it.
    if (returnView && video.paused) return inspectFrame(frameFocus());
    video.pause();
    // With a poster, loadeddata can fire before the first frame is presented.
    if (!video.currentTime) {
      video.addEventListener('seeked', inspectFirstFrame, {once: true});
      video.currentTime = 0;
    } else inspectFrame();
  });
  function inspectFirstFrame() { inspectFrame(); }
  video.addEventListener('emptied', () => video.removeEventListener('seeked', inspectFirstFrame));
  function labelStep(button, direction, step) {
    const target = step ? ': ' + step.label + ' (' + demoPosition(current.id, step.time).label + ')' : '';
    button.title = direction + ' chapter' + target;
    button.setAttribute('aria-label', button.title);
    button.setAttribute('aria-disabled', String(!step));
  }
  function moveFrame(step, view = null) {
    if (!step || video.seeking || video.error) return;
    token++;
    clearFeedback();
    comparisonView = view;
    frameFeedback.textContent = 'Loading...';
    framePaper.removeAttribute('href');
    for (const button of [framePrev, frameNext, frameShare, frameQr, frameDiscuss, frameCompare]) button.setAttribute('aria-disabled', 'true');
    video.currentTime = step.time;
  }
  framePrev.addEventListener('click', () => moveFrame(current.chapters[activeChapter - 1]));
  frameNext.addEventListener('click', () => moveFrame(current.chapters[activeChapter + 1]));
  // At higher magnification, leave arrow keys and touch gestures to native panning.
  viewer.addEventListener('keydown', event => {
    if (magnification !== 1 || event.defaultPrevented || event.repeat || event.isComposing ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    (event.key === 'ArrowRight' ? frameNext : framePrev).click();
  });
  let swipeStart;
  canvas.addEventListener('touchstart', event => {
    swipeStart = magnification === 1 && event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  canvas.addEventListener('touchcancel', () => { swipeStart = null; });
  canvas.addEventListener('touchend', event => {
    const start = swipeStart;
    swipeStart = null;
    if (!start || magnification !== 1 || event.touches.length || window.visualViewport?.scale > 1) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    if (Math.abs(dx) >= 48 && Math.abs(dx) > 2 * Math.abs(dy)) {
      (dx < 0 ? frameNext : framePrev).click();
    }
  }, {passive: true});
  frameCompare.addEventListener('click', () => {
    const other = detailsAt(detailsAt(video.currentTime)?.compare);
    if (!other) return;
    // The hand moves between frames. Follow the selected annotation, not its old coordinates.
    const index = [...targets].findIndex(button => button.getAttribute('aria-pressed') === 'true');
    moveFrame(other, other.views[index]?.[2]);
  });
  function drawFrame() {
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    thumbnail.width = 192;
    thumbnail.height = Math.round(thumbnail.width * canvas.height / canvas.width);
    thumbnail.getContext('2d').drawImage(canvas, 0, 0, thumbnail.width, thumbnail.height);
    updateChapter();
    const {label} = demoPosition(current.id, video.currentTime);
    const chapter = current.chapters[activeChapter];
    // Never carry a frame-specific comparison into the rest of the chapter.
    const details = detailsAt(video.currentTime);
    setNote(frameNote, details?.note || chapter?.detail || current.reading, chapter?.label);
    annotations.hidden = !details;
    frameCompare.hidden = !details?.compare;
    if (details && current.id === 'impact') {
      field.querySelector('canvas').getContext('2d').drawImage(canvas, 142, 158, 288, 144, 0, 0, 288, 144);
    }
    if (!frameCompare.hidden) {
      const time = demoPosition(current.id, details.compare).label;
      frameCompare.querySelector('strong').textContent = time;
      frameCompare.title = 'Compare ' + time + ' with ' + label + (details.subject ? ' in ' + details.subject : '');
      frameCompare.removeAttribute('aria-disabled');
    }
    frameNote.classList.toggle('visually-hidden', !frameCompare.hidden);
    let subject = current.name;
    if (!annotations.hidden) {
      if (details.subject) subject += ' · ' + details.subject;
      annotations.setAttribute('aria-label', subject + ' details at ' + label);
      details.views.forEach(([context, name, view, fieldKey], i) => {
        if (fieldKey) targets[i].dataset.field = fieldKey;
        else delete targets[i].dataset.field;
        const heading = document.createElement('span');
        if (details.crops) {
          const preview = document.createElement('canvas');
          preview.width = 124;
          preview.height = 78;
          preview.setAttribute('aria-hidden', 'true');
          preview.getContext('2d').drawImage(canvas, ...details.crops[i], 124, 78, 0, 0, 124, 78);
          heading.className = 'visually-hidden';
          heading.textContent = name;
          targets[i].replaceChildren(preview, context, heading);
        } else {
          heading.textContent = context;
          targets[i].replaceChildren(heading, name);
        }
        targets[i].dataset.view = view;
      });
    }
    viewer.querySelector('#frame-label').textContent = subject + ' · ' + label;
    framePaper.setAttribute('aria-label', 'Paper and citation for ' + current.name);
    framePaper.title = current.paperTitle || current.name;
    frameNote.scrollTop = 0;
    labelStep(framePrev, 'Previous', current.chapters[activeChapter - 1]);
    labelStep(frameNext, 'Next', current.chapters[activeChapter + 1]);
    frameShare.removeAttribute('aria-disabled');
    frameQr.removeAttribute('aria-disabled');
    frameDiscuss.removeAttribute('aria-disabled');
  }
  function inspectFrame(view = sharedFrame?.view) {
    if (!video.paused || viewer.open || video.error) return;
    frameVisit = visit;
    frameHash = location.hash;
    fromSharedView = Boolean(sharedFrame);
    const source = sharedFrame?.source;
    if (source) {
      const row = [...chapters.children].find(item => Number(item.dataset.time) === source.time);
      if (row) {
        showNotes.checked = source.notes;
        loadPreviews();
        detailOpener = [...row.querySelectorAll('.chapter-regions button')].find(b => b.dataset.view === source.region)
          || row.querySelector('.chapter-inspect');
      }
    }
    drawFrame();
    viewer.showModal();
    if (view) {
      const [level, x, y] = view;
      sharedFrame = null;
      fitFrame(level, x / 1000, y / 1000);
    } else fitFrame();
  }
  video.addEventListener('loadedmetadata', () => {
    if (pendingTime !== null && pendingTime <= video.duration) video.currentTime = pendingTime;
    else sharedFrame = pendingCrop = null;
    pendingTime = null;
    showMomentActions();
    updateChapter();
  });
  // A timed link may still be seeking when its metadata arrives.
  function showMomentActions() {
    if (!moment.hidden || video.seeking || video.error || pendingTime !== null) return;
    if (video.readyState < 1 || (video.readyState < 2 && video.preload === 'auto')) return;
    loading.textContent = '';
    moment.hidden = false;
    updateQrButton();
  }
  video.addEventListener('waiting', watchBuffer);
  video.addEventListener('seeking', () => {
    posterTime = null;
    returnView = '';
    notes.classList.remove('has-details');
    watchBuffer();
  });
  video.addEventListener('canplay', () => {
    showMomentActions();
    hideRetry();
  });
  video.addEventListener('playing', hideRetry);
  video.addEventListener('timeupdate', updateChapter);
  record.addEventListener('click', updateChapter);
  video.addEventListener('seeked', () => {
    showMomentActions();
    // The initial seek clears the old view, so restore only once the right frame is ready.
    if (pendingCrop && !video.seeking) {
      if (video.paused && video.currentTime === pendingCrop.time) {
        const [level, x, y] = pendingCrop.crop;
        magnification = level;
        frameAnchor = [x / 1000, y / 1000];
        returnView = frameView(frameAnchor);
      }
      pendingCrop = null;
    }
    updateChapter();
    if (viewer.open && !video.seeking && video.readyState >= 2) {
      const focusedDetail = !annotations.hidden && annotations.querySelector('[aria-pressed="true"]');
      const center = frameCenter();
      clearFeedback();
      drawFrame();
      if (comparisonView) {
        focusAnnotation(comparisonView);
        comparisonView = null;
      } else if (focusedDetail) fitFrame();
      else fitFrame(magnification, ...center);
    } else if (pendingInspection && !video.seeking && video.readyState >= 2) {
      const {time, opener, view} = pendingInspection;
      cancelInspection();
      if (video.paused && video.currentTime === time && !document.querySelector('dialog[open]')) {
        detailOpener = opener;
        inspectFrame(view);
      }
    } else if (sharedFrame && viewer.showModal && video.readyState >= 2) {
      inspectFrame();
    }
  });
  video.addEventListener('play', () => {
    if (!video.paused) {
      posterTime = null;
      cancelInspection();
    }
    returnView = '';
    sharedFrame = pendingCrop = null;
    updateChapter();
  });
  video.addEventListener('pause', updateChapter);
  video.addEventListener('error', () => {
    if (!video.error) return;
    cancelInspection();
    if (viewer.open) viewer.close();
    inspect.hidden = true;
    clearTimeout(waitTimer);
    pendingTime ??= video.currentTime;
    moment.hidden = qrButton.hidden = true;
    retry.removeAttribute('aria-disabled');
    loading.textContent = '';
    message.textContent = 'Video unavailable.';
    error.hidden = false;
    updateChapter();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelInspection();
      video.pause();
    }
  });
  new IntersectionObserver(entries => {
    const entry = entries.at(-1);
    frameWasVisible = entry.intersectionRatio >= 0.999;
    if (!entry.isIntersecting) video.pause();
  }, {threshold: [0.1, 0.999]}).observe(video);
  window.addEventListener('hashchange', render);
  const frameFeedback = viewer.querySelector('#frame-feedback');
  function clearFeedback() {
    qrCopy.querySelector('img').hidden = false;
    qrCopy.querySelector('span').hidden = true;
    qrFeedback.textContent = '';
    frameFeedback.textContent = '';
    clearTimeout(feedbackTimer);
    status.className = 'visually-hidden';
    status.textContent = '';
  }
  function sharePosition(seconds) {
    const position = demoPosition(current.id, seconds ?? 0);
    // Keep an explicit start distinct from the work link that displays the poster.
    if (current.posterTime && seconds !== undefined) {
      position.url += '&t=0';
      if (!position.seconds) position.timed = position.url;
    }
    return position;
  }
  async function copyLink(seconds, viewUrl) {
    const fromCard = card.open;
    const selected = ++token;
    const position = sharePosition(seconds);
    const url = viewUrl || position.timed;
    clearFeedback();
    try {
      await navigator.clipboard.writeText(url);
      if (token !== selected || (fromCard && !card.open)) return;
      if (fromCard) {
        qrCopy.querySelector('img').hidden = true;
        qrCopy.querySelector('span').hidden = false;
        qrFeedback.textContent = 'Link copied.';
      } else if (viewUrl && viewer.open) frameFeedback.textContent = 'Copied';
      else {
        status.className = 'copied';
        status.textContent = viewUrl ? 'View copied at ' + position.label
          : seconds !== undefined ? 'Link copied at ' + position.label : 'Demo link copied.';
      }
      feedbackTimer = setTimeout(clearFeedback, 2200);
    } catch {
      if (token !== selected || (fromCard && !card.open)) return;
      const field = manual.querySelector('textarea');
      field.value = url;
      manual.showModal();
      field.select();
    }
  }
  function updateQrButton() {
    frameQr.hidden = !card.showModal || !window.QrCreator;
    qrButton.hidden = moment.hidden || frameQr.hidden;
  }
  document.addEventListener('DOMContentLoaded', updateQrButton);
  qrButton.addEventListener('click', () => showQr());
  qrCopy.addEventListener('click', () => copyLink(undefined, qrLink.href));
  let qrTrigger;
  function showQr(frame) {
    qrTrigger = frame ? frameQr : qrButton;
    video.pause();
    const seconds = frame?.time ?? momentTime();
    const position = sharePosition(seconds);
    const chapter = current.chapters.findLast(item => item.time <= seconds);
    const option = card.querySelector('[value="moment"]');
    const view = card.querySelector('[value="view"]');
    const crop = !frame && returnView ? frameLink(returnView) : null;
    const hasTime = position.timed !== position.url;
    const shared = frame || crop;
    const area = shared && detailsAt(position.seconds)?.views.find(([, , view]) => shared.url.endsWith('&view=' + view));
    const viewLabel = position.label + ' \u00b7 ' + magnification + '\u00d7'
      + (area ? ' \u00b7 ' + area[0] + ': ' + area[1] : '');
    view.parentElement.hidden = !crop;
    option.parentElement.hidden = !hasTime;
    card.querySelector('#share-name').textContent = current.name;
    card.querySelector('.qr-options').hidden = !!frame || (!crop && !hasTime);
    if (crop) view.checked = true;
    else option.checked = true;
    option.nextElementSibling.textContent = position.label;
    function draw() {
      // A pending copy belongs to the previous QR selection.
      token++;
      clearFeedback();
      const timed = option.checked && hasTime;
      const selectedFrame = frame || (view.checked ? crop : null);
      const url = selectedFrame ? selectedFrame.url : timed ? position.timed : position.url;
      card.querySelector('#share-position').textContent = selectedFrame
        ? viewLabel
        : timed && chapter ? chapter.label : current.task;
      const [address, ...params] = url.replace('https://', '').split('&');
      qrLink.textContent = address;
      for (const param of params) qrLink.append(document.createElement('wbr'), '&' + param);
      qrLink.href = url;
      QrCreator.render({text: url, size: 820, quiet: 4, radius: 0, ecLevel: 'M', background: '#fff'}, card.querySelector('canvas'));
    }
    card.onchange = draw;
    draw();
    card.showModal();
  }
  card.addEventListener('close', () => {
    if (card.open) return;
    token++;
    clearFeedback();
    // Native focus restoration may already have let the reader move to another tool.
    if (document.activeElement === document.body && qrTrigger?.getClientRects().length) {
      qrTrigger.focus({preventScroll: true});
    }
  });
  card.addEventListener('click', event => {
    if (event.target !== card) return;
    const box = card.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) card.close();
  });
  share.addEventListener('click', () => copyLink());
  moment.addEventListener('click', () => copyLink(momentTime(), returnView && frameLink(returnView).url));
  render();
})();
