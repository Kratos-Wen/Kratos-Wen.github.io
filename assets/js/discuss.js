(() => {
  const button = document.querySelector('#discuss');
  const dialog = document.querySelector('#discussion');
  const video = document.querySelector('#demo-video');
  const select = document.querySelector('#demo-work');
  if (!dialog.showModal || !select.value || typeof researchDemos === 'undefined') return;

  const get = selector => dialog.querySelector(selector);
  const include = get('input');
  const manual = get('#manual-details');
  const context = get('#context');
  const feedback = get('#feedback');
  const recipient = get('#recipient').textContent;
  let copyRequest = 0;
  let details = '';
  let stamp = '';
  let position;

  function resetCopy() {
    copyRequest++;
    manual.hidden = true;
    manual.value = '';
    context.hidden = false;
    feedback.textContent = '';
  }

  function update() {
    const subject = get('#subject').textContent;
    const body = include.checked && stamp ? stamp + '\n' + position.timed : position.url;
    const [address, view] = body.split('&view=');
    context.textContent = address;
    if (view) context.append(document.createElement('wbr'), '&view=' + view);
    details = 'To: ' + recipient + '\nSubject: ' + subject + '\n\n' + body;
    get('#compose').href = 'mailto:' + recipient + '?subject=' + encodeURIComponent(subject)
      + '&body=' + encodeURIComponent(body.replace(/\n/g, '\r\n'));
    resetCopy();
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
  dialog.addEventListener('close', () => {
    if (!dialog.open) resetCopy();
  });
  get('#copy-details').addEventListener('click', async () => {
    const request = ++copyRequest;
    try {
      await navigator.clipboard.writeText(details);
    } catch {
      if (!dialog.open || request !== copyRequest) return;
      context.hidden = true;
      manual.value = details;
      manual.hidden = false;
      manual.focus({ preventScroll: true });
      manual.select();
      manual.scrollTop = 0;
      feedback.textContent = 'Details selected for manual copying.';
      manual.scrollIntoView({ block: 'center', behavior: 'instant' });
      return;
    }
    if (!dialog.open || request !== copyRequest) return;
    resetCopy();
    feedback.textContent = 'Details copied.';
  });
  button.hidden = false;
})();
