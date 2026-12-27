(() => {
  const video = document.querySelector('#demo-video');
  const index = document.querySelector('.demo-index');
  const select = document.querySelector('#demo-work');
  const chapters = document.querySelector('.chapter-list');
  const status = document.querySelector('#demo-status');
  const share = document.querySelector('.demo-share');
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
  function render() {
    const id = location.hash.slice(1);
    const work = researchDemos.find((entry) => entry.id === id) || researchDemos[0];
    if (current?.id === work.id) return;
    token++; pendingTime = null; activeChapter = -2; video.pause(); current = work;
    const fields = {name: work.name, area: work.area, thesis: work.title, question: work.question, method: work.method, reading: work.reading, caveat: work.caveat, provenance: work.provenance};
    Object.entries(fields).forEach(([key, value]) => { document.querySelector(`#demo-${key}`).textContent = value; });
    document.title = `${work.name} Demo · Di Wen`;
    video.poster = work.poster; video.src = work.video; video.preload = 'metadata';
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
  }
  video.addEventListener('loadedmetadata', () => {
    if (pendingTime !== null) { video.currentTime = Math.min(pendingTime, video.duration); pendingTime = null; }
  });
  video.addEventListener('timeupdate', updateChapter);
  video.addEventListener('seeked', updateChapter);
  video.addEventListener('error', () => { document.querySelector('.demo-error').hidden = false; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) video.pause(); });
  new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) video.pause(); }, {threshold: 0.1}).observe(video);
  window.addEventListener('hashchange', render);
  share.addEventListener('click', async () => {
    const selected = token;
    const url = `https://diwen.ai/demos.html#${current.id}`;
    try {
      await navigator.clipboard.writeText(url);
      if (token === selected) status.textContent = 'Link copied.';
    } catch { status.textContent = url; }
  });
  render();
})();
