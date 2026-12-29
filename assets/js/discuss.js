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
  let position;

  function update() {
    const subject = get('#subject').textContent;
    const body = include.checked && stamp ? stamp + '\n' + position.timed : position.url;
    const [address, view] = body.split('&view=');
    get('#context').textContent = address;
    if (view) get('#context').append(document.createElement('wbr'), '&view=' + view);
    details = 'To: ' + recipient + '\nSubject: ' + subject + '\n\n' + body;
    get('#compose').href = 'mailto:' + recipient + '?subject=' + encodeURIComponent(subject)
      + '&body=' + encodeURIComponent(body.replace(/\n/g, '\r\n'));
    feedback.textContent = '';
  }

  function openDiscussion(frame) {
    const work = researchDemos.find(item => item.id === select.value);
    if (!work) return;
    video.pause();
    const seconds = frame?.time ?? (video.readyState >= 1 && !video.error ? video.currentTime : 0);
    const chapter = work.chapters.findLast(item => item.time <= seconds);
    position = demoPosition(work.id, seconds);
    if (frame) position.timed = frame.url;
    stamp = position.timed !== position.url ? 'Playback time: ' + position.label + (chapter ? ' (' + chapter.label + ')' : '') : '';
    get('#subject').textContent = work.name + ' demo';
    get('#include-time span').textContent = frame ? 'Include current view and time' : 'Include playback time';
    get('#include-time').hidden = !stamp;
    include.checked = Boolean(stamp);
    update();
    dialog.showModal();
  }
  button.addEventListener('click', () => openDiscussion());
  const frameDiscuss = document.querySelector('.frame-discuss');
  frameDiscuss.addEventListener('discussview', event => openDiscussion(event.detail));
  frameDiscuss.hidden = false;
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
