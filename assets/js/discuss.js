(() => {
  const button = document.querySelector('#discuss');
  const dialog = document.querySelector('#discussion');
  const video = document.querySelector('#demo-video');
  const select = document.querySelector('#demo-work');
  if (!dialog.showModal || !select.value || typeof researchDemos === 'undefined') return;

  const get = selector => dialog.querySelector(selector);
  const include = get('input');
  const feedback = get('#feedback');
  const recipient = get('#recipient').textContent;
  let details = '';
  let stamp = '';
  let url = '';

  function timeLabel(seconds) {
    // Keep a frame just before a chapter boundary on its own side of it.
    const ticks = Math.floor(seconds * 10);
    const minutes = Math.floor(ticks / 600);
    const whole = String(Math.floor(ticks / 10) % 60).padStart(2, '0');
    return minutes + ':' + whole + (ticks % 10 ? '.' + ticks % 10 : '');
  }

  function update() {
    const subject = get('#subject').textContent;
    const body = include.checked && stamp ? stamp + '\n' + url : url;
    get('#context').textContent = body;
    details = 'To: ' + recipient + '\nSubject: ' + subject + '\n\n' + body;
    get('#compose').href = 'mailto:' + recipient + '?subject=' + encodeURIComponent(subject)
      + '&body=' + encodeURIComponent(body.replace(/\n/g, '\r\n'));
    feedback.textContent = '';
  }

  button.addEventListener('click', () => {
    const work = researchDemos.find(item => item.id === select.value);
    if (!work) return;
    video.pause();
    const seconds = video.readyState >= 1 && !video.error ? video.currentTime : 0;
    const chapter = work.chapters.findLast(item => item.time <= seconds);
    stamp = seconds >= 0.1 ? 'Playback time: ' + timeLabel(seconds) + (chapter ? ' (' + chapter.label + ')' : '') : '';
    url = 'https://diwen.ai/demos.html#' + work.id;
    get('#subject').textContent = work.name + ' demo';
    get('#include-time').hidden = !stamp;
    include.checked = Boolean(stamp);
    update();
    dialog.showModal();
  });
  include.addEventListener('change', update);
  get('.icon-button').addEventListener('click', () => dialog.close());
  window.addEventListener('hashchange', () => dialog.close());
  get('#copy-details').addEventListener('click', async () => {
    const text = details;
    try {
      await navigator.clipboard.writeText(text);
      if (details === text) feedback.textContent = 'Details copied.';
    } catch {
      if (details === text) feedback.textContent = 'Select the details above to copy them manually.';
    }
  });
  button.hidden = false;
})();
