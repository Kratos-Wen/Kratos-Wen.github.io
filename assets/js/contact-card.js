(() => {
  const brand = document.querySelector('.nav .brand');
  if (!brand || !window.HTMLDialogElement?.prototype.showModal) return;

  brand.insertAdjacentHTML('afterend', `
    <button type="button" class="icon-button show-qr" aria-haspopup="dialog" aria-controls="contact-card"
            aria-label="Show contact and website QR codes" title="Show contact and website QR codes">
      <img src="assets/icons/qr-code.svg" width="21" height="21" alt="" />
    </button>`);
  const trigger = brand.nextElementSibling;
  document.body.insertAdjacentHTML('beforeend', `
    <dialog id="contact-card" class="share-card" aria-labelledby="contact-name">
      <form method="dialog">
        <button type="submit" class="icon-button" aria-label="Close" title="Close" autofocus>
          <img class="ui-icon" src="assets/icons/x.svg" alt="" width="18" height="18" />
        </button>
      </form>
      <div class="share-identity">
        <h2 id="contact-name" class="share-name">Di Wen</h2>
        <p>Karlsruhe Institute of Technology</p>
        <div class="qr-options" role="radiogroup" aria-label="QR code">
          <label><input type="radio" name="contact-qr" value="contact" checked />Contact</label>
          <label><input type="radio" name="contact-qr" value="website" />Website</label>
        </div>
      </div>
      <div class="share-codes">
        <img fetchpriority="low" src="assets/images/contact-qr.svg" alt="Di Wen's contact card QR code" width="342" height="342" />
        <img fetchpriority="low" src="assets/images/website-qr.svg" alt="QR code for https://diwen.ai/" width="342" height="342" hidden />
      </div>
      <div class="share-details contact-card-links">
        <a class="text-link" href="assets/di-wen.vcf" download="Di-Wen.vcf">
          <img class="ui-icon" src="assets/icons/download.svg" alt="" width="18" height="18" />
          Save Contact
        </a>
        <button type="button" class="text-link copy-home" hidden>
          <img class="ui-icon" src="assets/icons/copy.svg" alt="" width="18" height="18" />
          <span>Copy link</span>
        </button>
        <input class="text-link manual-home" aria-label="Website link to copy" type="url" readonly hidden />
        <span class="visually-hidden" role="status"></span>
        <span class="card-email">
          <a href="mailto:di.wen@kit.edu">di.wen@kit.edu</a>
          <input type="text" aria-label="Email address to copy" readonly hidden />
          <button type="button" class="icon-button" aria-label="Copy email address" title="Copy email address">
            <img class="ui-icon" src="assets/icons/copy.svg" alt="" width="18" height="18" />
            <span aria-hidden="true" hidden>&#10003;</span>
          </button>
        </span>
        <a class="home-url" href="https://diwen.ai/">diwen.ai</a>
      </div>
    </dialog>`);

  const card = document.getElementById('contact-card');
  const codes = card.querySelectorAll('.share-codes img');
  const save = card.querySelector('[download]');
  // Keep the public card available if the connection drops during a conversation.
  if (location.protocol !== 'file:' && 'download' in save && window.fetch && URL.createObjectURL) {
    fetch(save.href, {priority: 'low'}).then(async response => {
      if (!response.ok) return;
      const data = await response.arrayBuffer();
      const text = new TextDecoder().decode(data).trim();
      if (!text.startsWith('BEGIN:VCARD') || !text.endsWith('END:VCARD')) return;
      const download = document.createElement('a');
      download.href = URL.createObjectURL(new Blob([data], {type: 'text/vcard'}));
      for (const link of document.querySelectorAll('a[download][href="assets/di-wen.vcf"]')) {
        link.addEventListener('click', event => {
          if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          download.download = link.download;
          download.click();
        });
      }
    }).catch(() => {
      // The original download links still work when the network returns.
    });
  }
  const website = card.querySelector('[value="website"]');
  const copy = card.querySelector('.copy-home');
  const label = copy.querySelector('span');
  const manual = card.querySelector('.manual-home');
  const status = card.querySelector('[role="status"]');
  manual.value = card.querySelector('.home-url').href;
  const email = card.querySelector('.card-email a');
  const copyEmail = card.querySelector('.card-email button');
  const manualEmail = card.querySelector('.card-email input');
  manualEmail.value = email.textContent;
  manualEmail.addEventListener('blur', () => {
    manualEmail.hidden = true;
    email.hidden = false;
  });
  let request = 0, resetTimer;
  function resetCopy() {
    request++;
    clearTimeout(resetTimer);
    label.textContent = 'Copy link';
    status.textContent = '';
    manual.hidden = manualEmail.hidden = true;
    email.hidden = false;
    copyEmail.querySelector('img').hidden = false;
    copyEmail.querySelector('span').hidden = true;
    copy.hidden = !website.checked;
  }
  function selectCode() {
    codes[0].hidden = website.checked;
    codes[1].hidden = !website.checked;
    const active = codes[website.checked ? 1 : 0];
    if (active.complete && !active.naturalWidth) active.src = active.src;
    save.hidden = website.checked;
    resetCopy();
  }
  async function copyValue(field, name) {
    resetCopy();
    const id = request;
    try {
      await navigator.clipboard.writeText(field.value);
      if (id !== request || !card.open) return;
      if (field === manualEmail) {
        copyEmail.querySelector('img').hidden = true;
        copyEmail.querySelector('span').hidden = false;
      } else label.textContent = 'Copied';
      status.textContent = name + ' copied.';
      resetTimer = setTimeout(resetCopy, 2000);
    } catch {
      if (id !== request || !card.open) return;
      if (field === manualEmail) email.hidden = true;
      else copy.hidden = true;
      field.hidden = false;
      field.focus();
      field.select();
      status.textContent = name + ' selected for manual copying.';
    }
  }
  copy.addEventListener('click', () => copyValue(manual, 'Website link'));
  copyEmail.addEventListener('click', () => copyValue(manualEmail, 'Email address'));
  trigger.addEventListener('click', () => {
    document.getElementById('demo-video')?.pause();
    selectCode();
    card.showModal();
  });
  card.addEventListener('change', selectCode);
  card.addEventListener('click', event => {
    if (event.target !== card) return;
    const box = card.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) card.close();
  });
  card.addEventListener('close', () => {
    resetCopy();
    trigger.focus({preventScroll: true});
  });
})();
