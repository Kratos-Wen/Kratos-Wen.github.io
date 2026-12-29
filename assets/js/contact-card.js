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
        <img loading="lazy" src="assets/images/contact-qr.svg" alt="Di Wen's contact card QR code" width="342" height="342" />
        <img loading="lazy" src="assets/images/website-qr.svg" alt="QR code for https://diwen.ai/" width="342" height="342" hidden />
      </div>
      <div class="share-details contact-card-links">
        <a class="text-link" href="assets/di-wen.vcf" download="Di-Wen.vcf">
          <img class="ui-icon" src="assets/icons/download.svg" alt="" width="18" height="18" />
          Save Contact
        </a>
        <a href="mailto:di.wen@kit.edu">di.wen@kit.edu</a>
        <a href="https://diwen.ai/">diwen.ai</a>
      </div>
    </dialog>`);

  const card = document.getElementById('contact-card');
  const codes = card.querySelectorAll('.share-codes img');
  function selectCode() {
    const website = card.querySelector('[value="website"]').checked;
    codes[0].hidden = website;
    codes[1].hidden = !website;
  }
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
  card.addEventListener('close', () => trigger.focus({preventScroll: true}));
})();
