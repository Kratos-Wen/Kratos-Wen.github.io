// Use the same tenth of a second for display, email and playback links.
function demoPosition(id, seconds) {
  const ticks = Math.floor(seconds * 10);
  const minutes = Math.floor(ticks / 600);
  const whole = String(Math.floor(ticks / 10) % 60).padStart(2, '0');
  const label = minutes + ':' + whole + (ticks % 10 ? '.' + ticks % 10 : '');
  const url = 'https://diwen.ai/demos.html#' + id;
  return {label, url, timed: ticks ? url + '&t=' + ticks / 10 : url};
}

(() => {
  const video = document.querySelector('#demo-video');
  const index = document.querySelector('.demo-index');
  const select = document.querySelector('#demo-work');
  const chapters = document.querySelector('.chapter-list');
  const status = document.querySelector('#demo-status');
  const share = document.querySelector('.demo-share');
  const moment = document.querySelector('#copy-moment');
  const clock = moment.querySelector('span');
  const manual = document.querySelector('#manual-link');
  let feedbackTimer;
  let current, activeChapter = -2, pendingTime = null, token = 0;
  function chapterTime(seconds) {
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
  researchDemos.forEach((work) => {
    const link = document.createElement('a');
    link.href = `#${work.id}`; link.textContent = work.name; index.append(link);
    select.add(new Option(work.name, work.id));
  });
  select.hidden = false;
  document.querySelector('.demo-actions').hidden = false;
  select.addEventListener('change', () => { location.hash = select.value; });
  function updateChapter() {
    if (!current) return;
    const {label} = demoPosition(current.id, video.currentTime);
    if (clock.textContent !== label) clock.textContent = label;
    const found = current.chapters.findLastIndex((chapter) => video.currentTime >= chapter.time);
    if (found === activeChapter) return;
    activeChapter = found;
    [...chapters.children].forEach((button, i) => {
      if (i === found) button.setAttribute('aria-current', 'true'); else button.removeAttribute('aria-current');
    });
    document.querySelector('.chapter-detail').textContent = found >= 0 ? current.chapters[found].detail : current.reading;
  }
  function seek(time) {
    video.scrollIntoView({block: 'center', behavior: 'instant'});
    if (video.readyState >= 1) { video.currentTime = Math.min(time, video.duration); pendingTime = null; }
    else pendingTime = time;
    video.play().catch(() => { status.textContent = 'Playback is paused.'; });
  }
  // A visit, not a work, owns its playback position. Keep times only in this page.
  const positions = new Map();
  let visit, nextVisit = 0;
  function markVisit() {
    try {
      history.replaceState({...history.state, demoVisit: visit}, '');
    } catch {
      // Direct links still work when the browser restricts history changes.
    }
  }
  function render() {
    const [id, param, extra] = location.hash.slice(1).split('&');
    const match = researchDemos.find((entry) => entry.id === id);
    const saved = history.state?.demoVisit;
    const previous = positions.get(saved);
    // In-page anchors such as Skip to content belong to the same demo.
    if (!match && id && current && !previous) {
      markVisit();
      return;
    }
    if (visit && saved === visit) return;
    if (visit) positions.set(visit, {work: current, time: pendingTime ?? video.currentTime});
    if (previous) {
      visit = saved;
    } else {
      visit = performance.timeOrigin + ':' + ++nextVisit;
      markVisit();
    }
    const work = previous?.work || match || researchDemos[0];
    const linkedTime = match && extra === undefined && /^t=\d+(?:\.\d{1,3})?$/.test(param) ? Number(param.slice(2)) : 0;
    const time = previous?.time ?? linkedTime;
    token++;
    clearFeedback();
    if (manual.open) manual.close();
    moment.hidden = true;
    pendingTime = time || null;
    activeChapter = -2; video.pause(); current = work;
    const fields = {name: work.name, area: work.area, thesis: work.title, question: work.question, method: work.method, reading: work.reading, caveat: work.caveat, provenance: work.provenance};
    Object.entries(fields).forEach(([key, value]) => { document.querySelector(`#demo-${key}`).textContent = value; });
    document.title = `${work.name} Demo · Di Wen`;
    video.poster = work.poster; video.src = work.video; video.preload = time ? 'auto' : 'metadata';
    video.setAttribute('aria-label', `${work.name} research demonstration`);
    video.muted = true; video.loop = Boolean(work.comparison); video.load();
    document.querySelector('.demo-video-frame').style.aspectRatio = work.aspect || '16 / 9';
    document.querySelector('.demo-error').hidden = true;
    document.querySelector('#demo-source').href = work.source;
    document.querySelector('#demo-paper').href = work.paper;
    document.querySelector('#demo-citation').href = `publications.html#${work.key}`;
    const comparison = document.querySelector('.demo-comparison'); comparison.replaceChildren(); comparison.hidden = !work.comparison;
    work.comparison?.forEach((label) => { const span = document.createElement('span'); span.textContent = label; comparison.append(span); });
    chapters.replaceChildren();
    work.chapters.forEach((chapter) => {
      const button = document.createElement('button'); button.type = 'button';
      const time = chapterTime(chapter.time);
      const label = document.createElement('span'); label.textContent = chapter.label;
      button.append(time, label); button.setAttribute('aria-label', `${chapter.label}, ${time.getAttribute('aria-label')}`);
      button.addEventListener('click', () => seek(chapter.time)); chapters.append(button);
    });
    document.querySelector('.demo-moments').hidden = work.chapters.length === 0;
    [...index.children].forEach((link) => { if (link.hash === `#${work.id}`) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current'); });
    select.value = work.id; updateChapter();
    status.textContent = `${work.name} demonstration selected.`;
    if (time && !previous) {
      // Keep the work name in view when there is room above the player.
      const header = document.querySelector('.site-header');
      const inset = getComputedStyle(header).position === 'sticky' ? header.offsetHeight : 0;
      const title = document.querySelector('.demo-detail').getBoundingClientRect().top;
      const frame = video.getBoundingClientRect();
      if (frame.bottom - title + inset + 12 <= innerHeight) {
        window.scrollBy({top: title - inset - 8, behavior: 'instant'});
      } else {
        video.scrollIntoView({block: 'center', behavior: 'instant'});
      }
    }
  }
  video.addEventListener('loadedmetadata', () => {
    if (pendingTime !== null && pendingTime <= video.duration) video.currentTime = pendingTime;
    pendingTime = null;
    moment.hidden = false;
    updateChapter();
  });
  video.addEventListener('timeupdate', updateChapter);
  video.addEventListener('seeked', updateChapter);
  video.addEventListener('error', () => { moment.hidden = true; document.querySelector('.demo-error').hidden = false; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) video.pause(); });
  new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) video.pause(); }, {threshold: 0.1}).observe(video);
  window.addEventListener('hashchange', render);
  function clearFeedback() {
    clearTimeout(feedbackTimer);
    status.className = 'visually-hidden';
    status.textContent = '';
  }
  async function copyLink(timed) {
    const selected = ++token;
    const position = demoPosition(current.id, timed ? video.currentTime : 0);
    const url = timed ? position.timed : position.url;
    clearFeedback();
    try {
      await navigator.clipboard.writeText(url);
      if (token !== selected) return;
      status.className = 'copied';
      status.textContent = timed ? 'Link copied at ' + position.label : 'Demo link copied.';
      feedbackTimer = setTimeout(clearFeedback, 2200);
    } catch {
      if (token !== selected) return;
      const field = manual.querySelector('textarea');
      field.value = url;
      manual.showModal();
      field.select();
    }
  }
  share.addEventListener('click', () => copyLink(false));
  moment.addEventListener('click', () => copyLink(true));
  render();
})();
