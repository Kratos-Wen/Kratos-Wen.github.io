(() => {
  const thumbnails = document.querySelectorAll('.paper-thumb');
  const figureLinks = document.querySelectorAll('.paper-figure');
  if ((thumbnails.length || figureLinks.length) && typeof HTMLDialogElement !== 'undefined') {
    const dialog = document.createElement('dialog');
    dialog.className = 'figure-dialog';
    dialog.setAttribute('aria-labelledby', 'figure-title');
    dialog.innerHTML = `
      <div class="figure-tools">
        <div class="figure-sources">
          <a class="figure-paper" target="_blank" rel="noopener" aria-label="Open paper in a new tab" title="Open paper in a new tab">Paper${siteIcon('arrow-up-right')}</a>
          <a class="figure-original" target="_blank" rel="noopener" aria-label="Open original image in a new tab" title="Open original image in a new tab">Image${siteIcon('arrow-up-right')}</a>
        </div>
        <div class="figure-zoom" role="group" aria-label="Figure zoom">
          <button type="button" class="icon-button zoom-out" title="Zoom out" aria-label="Zoom out">${siteIcon('zoom-out')}</button>
          <button type="button" class="icon-button zoom-fit" title="Fit to window" aria-label="Fit to window">
            <span aria-live="polite"></span>
          </button>
          <button type="button" class="icon-button zoom-in" title="Zoom in" aria-label="Zoom in">${siteIcon('zoom-in')}</button>
        </div>
        <div class="comparison-mode" role="radiogroup" aria-label="Comparison layout" hidden>
          <label><input type="radio" name="comparison" value="pair" checked autocomplete="off">Pair</label>
          <label><input type="radio" name="comparison" value="split" autocomplete="off">Split</label>
        </div>
        <button type="button" class="compare-toggle" hidden>Compare corruptions</button>
        <button class="icon-button figure-share" type="button" aria-label="Copy figure link" title="Copy figure link" disabled>
          ${siteIcon('link')}<span role="status"></span>
        </button>
        <button class="icon-button figure-qr" type="button" aria-label="Show figure QR code" title="Show figure QR code" aria-haspopup="dialog" disabled>
          ${siteIcon('qr-code')}
        </button>
        <button class="icon-button figure-close" type="button" aria-label="Close figure" title="Close figure" autofocus>${siteIcon('x')}</button>
        <span class="figure-qr-error" role="status" hidden></span>
        <input class="figure-url" aria-label="Figure link" type="text" readonly hidden>
      </div>
      <h2 id="figure-title"></h2>
      <div class="figure-stage" role="region" aria-label="Figure" tabindex="0">
        <div class="figure-pending" hidden>
          <img alt="">
          <div class="figure-load-state">
            <span role="status"></span>
            <button type="button" class="text-link figure-retry" hidden>Retry</button>
          </div>
        </div>
        <div class="figure-scene" hidden><img alt="" draggable="false"></div>
        <div class="figure-frame"><img class="figure-image" alt="" draggable="false"></div>
      </div>
      <div class="corruption-pair" hidden></div>
      <div class="figure-guide impact-timeline" role="group" aria-label="Left hand timeline (PPR-L)" hidden>
        <span>Left hand (PPR-L)</span>
        <button type="button" data-region="anomaly" aria-label="Anomaly: zoom to the left-hand spatial anomaly">Anomaly</button>
        <button type="button" data-region="recovery" aria-label="Recovery: zoom to the left-hand recovery interval">Recovery</button>
        <a class="figure-demo" href="demos.html#impact" target="_blank" rel="noopener" title="Open IMPACT annotation demo in a new tab" aria-label="IMPACT annotation demo in a new tab">${siteIcon('play')}Annotation demo</a>
      </div>
      <div class="task-guide" role="group" hidden>
        <div></div>
        <button class="figure-map" type="button" aria-label="Show full figure" title="Show full figure" hidden>
          <img alt="" width="1200" height="900">
        </button>
        <p role="status"></p>
      </div>`;
    document.body.append(dialog);
    const share = dialog.querySelector('.figure-share');
    const qr = dialog.querySelector('.figure-qr');
    qr.hidden = typeof showPaperCode !== 'function';
    const qrError = dialog.querySelector('.figure-qr-error');
    const feedback = share.querySelector('span');
    const field = dialog.querySelector('.figure-url');
    const close = dialog.querySelector('.figure-close');
    const stage = dialog.querySelector('.figure-stage');
    const image = stage.querySelector('.figure-image');
    const frame = image.parentElement;
    const scene = stage.querySelector('.figure-scene');
    const still = scene.querySelector('img');
    const pending = stage.querySelector('.figure-pending');
    const preview = pending.querySelector('img');
    const status = pending.querySelector('span');
    const retry = pending.querySelector('.figure-retry');
    const guide = dialog.querySelector('.figure-guide');
    const tasks = dialog.querySelector('.task-guide');
    const pair = dialog.querySelector('.corruption-pair');
    const compare = dialog.querySelector('.compare-toggle');
    const modes = dialog.querySelector('.comparison-mode');
    const zoomTools = dialog.querySelector('.figure-zoom');
    const note = tasks.querySelector('p');
    const map = tasks.querySelector('.figure-map');
    let originalUrl, detailUrl, fallback;
    const zoomIn = dialog.querySelector('.zoom-in');
    const zoomOut = dialog.querySelector('.zoom-out');
    const fit = dialog.querySelector('.zoom-fit');
    let scale = 0, drag = null, moved = false;

    // Row order and inner edges of the 20 samples in the RoHOI paper figure.
    const corruptions = [
      'Salt-and-Pepper Noise', 'Motion Blur', 'Defocus Blur', 'Gaussian Blur', 'Glass Blur',
      'JPEG Artifacts', 'Speckle Noise', 'Gaussian Noise', 'Shot Noise', 'Packet Loss',
      'Moire Pattern', 'Exposure', 'Rainbow Effect', 'Occlusion', 'Vignette Effect',
      'Screen Crack', 'Elastic Transform', 'Perspective Distortion', 'Pixelation', 'Zoom Blur'
    ];
    const slugs = corruptions.map(name => name.toLowerCase().replaceAll(' ', '-'));
    function comparison(view) {
      const parts = view?.split(',') || [];
      const indices = parts.slice(0, 2).map(name => slugs.indexOf(name));
      const split = parts.length === 3 && /^(?:100|[1-9]?\d)$/.test(parts[2]);
      if ((parts.length === 2 || split) && !indices.includes(-1)) {
        return {indices, divider: split ? parts[2] : null};
      }
    }

    function buildPair() {
      for (const [side, initial] of [['Left', 1], ['Right', 13]]) {
        const sample = document.createElement('div');
        sample.innerHTML = `
          <div class="sample-view"><div><img></div></div>
          <label><span></span>${siteIcon('chevron-right')}
            <select aria-label="${side} corruption" autocomplete="off"></select>
          </label>`;
        const crop = sample.querySelector('img');
        crop.src = image.src;
        const select = sample.querySelector('select');
        corruptions.forEach((name, i) => select.add(new Option(name, i)));
        select.selectedIndex = initial;
        function render() {
          const i = select.selectedIndex;
          const x = [82, 311, 539, 768, 997][i % 5];
          const y = [81, 388, 688, 988][Math.floor(i / 5)];
          crop.style.transform = `translate(${-100 * x / 1200}%, ${-100 * y / 1236}%)`;
          crop.alt = `Snowboarder with ${corruptions[i].toLowerCase()}`;
          sample.querySelector('span').textContent = corruptions[i];
        }
        select.addEventListener('change', () => {
          render();
          updateDivider();
        });
        render();
        pair.append(sample);
      }
      pair.insertAdjacentHTML('beforeend', `
        <div class="split-control" hidden>
          <div>
            <input type="range" class="split-range" aria-label="Image divider" min="0" max="100" value="50" autocomplete="off">
            <span aria-hidden="true">${siteIcon('chevron-left')}${siteIcon('chevron-right')}</span>
          </div>
        </div>`);
      pair.querySelector('.split-range').addEventListener('input', updateDivider);

      modes.addEventListener('change', updateDivider);
      updateDivider();
    }

    function updateDivider() {
      const split = modes.querySelector('[value="split"]').checked;
      const slider = pair.querySelector('.split-range');
      const [left, right] = pair.querySelectorAll('select');
      pair.classList.toggle('split', split);
      pair.querySelector('.split-control').hidden = !split;
      pair.style.setProperty('--divider', slider.value + '%');
      slider.setAttribute('aria-valuetext',
        `${corruptions[left.selectedIndex]} ${slider.value}%, ${corruptions[right.selectedIndex]} ${100 - slider.value}%`);
      clearCopy();
    }

    function compareSamples(active) {
      if (active && !pair.childElementCount) buildPair();
      modes.hidden = pair.hidden = !active;
      stage.hidden = zoomTools.hidden = active;
      compare.textContent = active ? 'Full figure' : 'Compare corruptions';
    }
    compare.addEventListener('click', () => {
      compareSamples(pair.hidden);
      if (!pair.hidden) pair.querySelector('select').focus({preventScroll: true});
    });

    // Regions in the original 1200 x 900 figures, shared by preview and viewer.
    const figureGuides = {
      microg4m: {
        label: 'MicroG-4M examples',
        overview: 'MicroG-4M pairs real mission footage with scenes from films.',
        regions: {
          caption: {label: 'Caption', left: 0, top: 446, width: 400, height: 340,
            scene: {left: 0, width: 231, alt: 'Two crew members in red and blue shirts in the station.'},
            preview: 'Drew catches the ball', text: 'The caption follows Drew in red as he hits the ball and catches it.'},
          qa: {label: 'Video QA', left: 400, top: 446, width: 270, height: 340,
            scene: {left: 231, width: 239, alt: 'Ye Guangfu raises his hand toward the camera.'},
            preview: 'What time of day?', text: 'The video shows Ye Guangfu waving, but gives no time of day.'},
          actions: {label: 'Actions', left: 670, top: 446, width: 530, height: 340,
            scene: {left: 470, width: 730, alt: 'Two film scenes with green boxes around the people in each scene.'},
            preview: 'Stand, hold and turn', text: 'In the second scene, the person on the right is standing, holding and turning.'}
        }
      },
      refatomnet: {
        locator: true,
        label: 'RefAtomNet architecture',
        previewHeight: 600,
        overview: 'RefAtomNet predicts one bounding box and multiple action labels for the person described.',
        regions: {
          input: {label: 'Input', left: 13, top: 194, width: 274, height: 330,
            text: 'The phrase "the girl on the left" tells the model which of the two people to follow.'},
          fusion: {label: 'Fusion', left: 635, top: 361, width: 363, height: 175,
            text: 'The red arrows show how the description and detected objects guide attention in the video stream.'},
          output: {label: 'Output', left: 1039, top: 266, width: 161, height: 359,
            text: 'The green box marks the girl. All three labels apply to her: standing, answering the phone and listening.'}
        }
      },
      gear8: {
        locator: true,
        label: 'Gear8 training data',
        previewHeight: 540,
        overview: 'The top two rows show how we build training images. The bottom row shows test images only.',
        regions: {
          masks: {label: 'Masks', left: 606, top: 190, width: 277, height: 165,
            text: 'We mark the center of each part so SAM 2 can separate it from the rest of the video frame.'},
          scenes: {label: 'Scenes', left: 619, top: 357, width: 260, height: 178,
            text: 'We use 12 publicly available photos of industrial settings as backgrounds.'},
          composite: {label: 'Composite', left: 919, top: 232, width: 279, height: 242,
            text: 'We rotate and resize three to five parts, then paste them into each scene to train the detector.'}
        }
      },
      mica: {
        locator: true,
        label: 'MICA architecture',
        overview: 'MICA combines visual evidence and a spoken question to guide an assembly worker.',
        regions: {
          step: {label: 'Step', left: 242, top: 130, width: 495, height: 289,
            text: 'Adaptive Step Fusion combines a state graph with image retrieval to estimate the assembly step.'},
          context: {label: 'Context', left: 759, top: 135, width: 386, height: 308,
            text: 'The question is paired with the step estimate, object labels, bounding boxes and depth.'},
          agents: {label: 'Agents', left: 736, top: 474, width: 415, height: 392,
            text: 'A router selects one of five agents. A safety checker reviews the response before speech output.'}
        }
      }
    };
    function regionButtons(guide) {
      return Object.entries(guide.regions).map(([key, region]) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.region = key;
        button.textContent = region.label;
        return button;
      });
    }
    let activeGuide;
    // Archive links reopen the last named view on this page. Homepage shortcuts stay explicit.
    const archiveViews = new WeakMap();
    let selectedTask, interval, opener, openerPosition, linkedView;
    let copyRequest = 0, copyTimer;
    function clearCopy() {
      copyRequest++;
      clearTimeout(copyTimer);
      feedback.textContent = '';
      field.hidden = true;
      qrError.hidden = true;
    }

    // Keep named views stable. Manual zoom uses image coordinates, not screen pixels.
    function detailView(view) {
      const match = /^([a-z]+),([1-9]\d?|1\d\d|200),(\d{1,3}|1000),(\d{1,3}|1000)$/.exec(view);
      if (!match) return;
      const [, name, percent, x, y] = match;
      return {name, percent, scale: percent / 100, x: x / 1000, y: y / 1000};
    }
    function currentView() {
      if (!pair.hidden) {
        const views = [...pair.querySelectorAll('select')].map(s => slugs[s.selectedIndex]);
        if (pair.classList.contains('split')) views.push(pair.querySelector('.split-range').value);
        return views.join(',');
      }
      return selectedTask || interval || 'full';
    }
    function figureLink() {
      const paper = opener.closest('.publication, li').querySelector('[data-cite-key]').dataset.citeKey;
      let view = currentView();
      if (pair.hidden && readingPosition) {
        const {scale, x, y} = readingPosition;
        view = [view, Math.round(scale * 100), Math.round(x * 1000), Math.round(y * 1000)].join(',');
      }
      return 'https://diwen.ai/publications.html?figure=' + view + '#' + paper;
    }
    function selectLink() {
      field.value = figureLink();
      field.hidden = false;
      field.focus({preventScroll: true});
      field.select();
    }
    function viewLabel() {
      if (!pair.hidden) {
        const samples = [...pair.querySelectorAll('select')].map(s => corruptions[s.selectedIndex]);
        const split = pair.classList.contains('split') ? ' (divider at ' + pair.querySelector('.split-range').value + '%)' : '';
        return 'RoHOI: ' + samples.join(' vs. ') + split;
      }
      if (!tasks.hidden) {
        return activeGuide.label + (selectedTask ? ': ' + activeGuide.regions[selectedTask].label : '');
      }
      if (interval) return 'IMPACT: Left hand (PPR-L), ' + interval;
      return dialog.querySelector('#figure-title').textContent;
    }
    qr.addEventListener('click', () => {
      const request = copyRequest;
      const zoomLabel = pair.hidden && readingPosition ? ' (' + Math.round(readingPosition.scale * 100) + '%)' : '';
      showPaperCode({
        button: qr, href: figureLink(), label: viewLabel() + zoomLabel, selectLink,
        isCurrent: () => dialog.open && request === copyRequest,
        onError() {
          qrError.hidden = false;
          qrError.textContent = 'QR code unavailable. Link selected.';
          selectLink();
        }
      });
    });
    share.addEventListener('click', async () => {
      clearCopy();
      const request = copyRequest;
      try {
        await navigator.clipboard.writeText(figureLink());
        if (!dialog.open || request !== copyRequest) return;
        feedback.textContent = 'Copied';
        copyTimer = setTimeout(clearCopy, 1800);
      } catch {
        if (dialog.open && request === copyRequest) selectLink();
      }
    });
    dialog.addEventListener('change', clearCopy);
    dialog.addEventListener('click', event => {
      if (!share.contains(event.target) && event.target !== field) clearCopy();
    }, true);

    // The stills at y=276..446 and the text panels have different column boundaries.
    function showScene(crop) {
      scene.hidden = !crop;
      if (!crop) return;
      still.src = image.src;
      still.alt = crop.alt;
      still.style.width = image.naturalWidth / crop.width * 100 + '%';
      still.style.transform = `translate(${-100 * crop.left / image.naturalWidth}%, ${-100 * 276 / image.naturalHeight}%)`;
      scene.style.aspectRatio = crop.width + ' / 170';
    }

    function figureCrop() {
      if (tasks.hidden) return;
      if (selectedTask) return activeGuide.regions[selectedTask];
      // The overview uses the same content bounds as the homepage, excluding blank margins.
      const height = activeGuide.previewHeight;
      if (height) return {left: 0, top: (900 - height) / 2, width: 1200, height};
    }

    // Use the full stage before scrollbars appear. Anchor zoom to a point in the image.
    function minimum() {
      const example = figureCrop();
      if (example?.scene) {
        const width = stage.offsetWidth - 18;
        const height = stage.offsetHeight - 18;
        const aspect = example.scene.width / 170;
        // Keep both film stills aligned with the two action-label columns.
        const strip = aspect > 2;
        const side = !strip && width >= height * 1.15;
        const size = side ? Math.min(width * .36, height * aspect, 460)
          : Math.min(width, height * .29 * aspect);
        const ratio = strip
          ? Math.min(width / example.width, (height - 12) / (example.height + example.width / aspect))
          : Math.min((width - (side ? size + 12 : 0)) / example.width,
            (height - (side ? 0 : size / aspect + 12)) / example.height);
        stage.classList.toggle('side-by-side', side);
        scene.style.width = Math.floor(strip ? example.width * ratio : size) + 'px';
        return Math.min(2, ratio);
      }
      if (example) {
        if (!selectedTask) return Math.min(1, stage.offsetWidth / example.width, stage.offsetHeight / example.height);
        return Math.min(2, (stage.offsetWidth - 18) / example.width,
          (stage.offsetHeight - 18) / example.height);
      }
      return Math.min(1, stage.offsetWidth / image.naturalWidth, stage.offsetHeight / image.naturalHeight);
    }
    let readingPosition, lastViewport;
    function rememberViewport() {
      lastViewport = {
        width: stage.clientWidth, height: stage.clientHeight,
        left: stage.scrollLeft, top: stage.scrollTop
      };
      if (!tasks.hidden && !map.hidden) markViewport();
    }
    function markViewport() {
      // The stage can show a cropped module or an overview with blank margins removed.
      const crop = figureCrop() || {left: 0, top: 0, width: 1200, height: 900};
      const {left, top, width, height} = lastViewport;
      const sx = crop.width / frame.offsetWidth;
      const sy = crop.height / frame.offsetHeight;
      markRegion(map, {
        left: crop.left + left * sx,
        top: crop.top + top * sy,
        width: Math.min(crop.width, width * sx),
        height: Math.min(crop.height, height * sy)
      });
    }
    function zoom(next, x = 0.5, y = 0.5, manual = true) {
      if (!dialog.open || stage.hidden || image.hidden || !image.complete || !image.naturalWidth) return;
      if (!tasks.hidden && activeGuide.locator) {
        map.hidden = !selectedTask && !(manual ? next : readingPosition);
      }
      const base = minimum();
      scale = Math.max(base, Math.min(2, next));
      if (manual) readingPosition = scale > base ? {scale, x, y} : null;
      image.style.width = Math.floor(image.naturalWidth * scale) + 'px';
      const example = figureCrop();
      if (example) {
        const ratio = image.offsetWidth / image.naturalWidth;
        frame.style.width = Math.round(example.width * ratio) + 'px';
        frame.style.height = Math.round(example.height * ratio) + 'px';
        image.style.transform = `translate(${-example.left * ratio}px, ${-example.top * ratio}px)`;
      } else {
        frame.style.removeProperty('width');
        frame.style.removeProperty('height');
        image.style.removeProperty('transform');
      }
      if (scale > base) previewModule();
      stage.classList.toggle('magnified', scale > base);
      stage.scrollLeft = x * frame.offsetWidth - stage.clientWidth / 2;
      stage.scrollTop = y * frame.offsetHeight - stage.clientHeight / 2;
      rememberViewport();
      checkInterval();
      fit.querySelector('span').textContent = Math.round(scale * 100) + '%';
      zoomOut.setAttribute('aria-disabled', String(scale === base));
      zoomIn.setAttribute('aria-disabled', String(scale === 2));
    }
    function step(direction) {
      // The locator takes up space only when magnified. Measure fit without it.
      const overview = !tasks.hidden && !selectedTask && !map.hidden;
      if (overview) map.hidden = true;
      const base = minimum();
      if (overview) map.hidden = false;
      const levels = [base, 0.5, 0.75, 1, 1.5, 2].filter(n => n >= base);
      if (direction < 0) levels.reverse();
      const next = levels.find(n => (n - scale) * direction > 0);
      if (next === undefined) return;
      if ((interval || overview) && next === base) return reset();
      zoom(next, (stage.scrollLeft + stage.clientWidth / 2) / stage.scrollWidth,
        (stage.scrollTop + stage.clientHeight / 2) / stage.scrollHeight);
    }
    function selectInterval(region) {
      interval = region;
      for (const button of guide.querySelectorAll('button')) {
        button.setAttribute('aria-pressed', String(button.dataset.region === region));
      }
    }
    // Centers of the two labeled intervals in the 2370 x 900 IMPACT overview.
    const intervalX = {anomaly: 719, recovery: 1534};
    function focusInterval(region) {
      selectInterval(region);
      readingPosition = null;
      zoom(Math.min(2, stage.offsetWidth / 215), intervalX[region] / 2370, 850 / 900, false);
    }
    stage.addEventListener('scroll', () => {
      // Ignore scrolls caused by resizing or clamping the image at its edges.
      if (!dialog.open || stage.hidden || !lastViewport ||
          lastViewport.width !== stage.clientWidth || lastViewport.height !== stage.clientHeight ||
          (lastViewport.left === stage.scrollLeft && lastViewport.top === stage.scrollTop)) return;
      rememberViewport();
      if (stage.classList.contains('magnified')) {
        clearCopy();
        readingPosition = {
          scale,
          x: (stage.scrollLeft + stage.clientWidth / 2) / stage.scrollWidth,
          y: (stage.scrollTop + stage.clientHeight / 2) / stage.scrollHeight
        };
      }
      checkInterval();
    });
    function checkInterval() {
      if (!interval || guide.hidden) return;
      const x = intervalX[interval] * frame.offsetWidth / 2370 - stage.scrollLeft;
      const y = 850 * frame.offsetHeight / 900 - stage.scrollTop;
      if (x < 0 || y < 0 || x > stage.clientWidth || y > stage.clientHeight) {
        selectInterval(null);
        clearCopy();
      }
    }
    guide.addEventListener('click', event => {
      const region = event.target.dataset.region;
      if (!region) return;
      if (region === interval) reset();
      else focusInterval(region);
    });
    // Use the same coordinates for the homepage preview, overview and detail locator.
    function markRegion(target, region, height = 900) {
      const offset = (900 - height) / 2;
      target.style.setProperty('--region-top', (region.top - offset) / height * 100 + '%');
      target.style.setProperty('--region-left', region.left / 12 + '%');
      target.style.setProperty('--region-width', region.width / 12 + '%');
      target.style.setProperty('--region-height', region.height / height * 100 + '%');
    }

    function canPreviewModule() {
      return activeGuide?.locator && !tasks.hidden && !selectedTask && !stage.classList.contains('magnified');
    }
    function moduleAt(event) {
      if (!canPreviewModule()) return;
      const rect = image.getBoundingClientRect();
      const x = (event.clientX - rect.left) * image.naturalWidth / rect.width;
      const y = (event.clientY - rect.top) * image.naturalHeight / rect.height;
      return Object.keys(activeGuide.regions).find(key => {
        const {left, top, width, height} = activeGuide.regions[key];
        return x >= left && x <= left + width && y >= top && y <= top + height;
      });
    }
    let highlighted;
    function previewModule(key) {
      if (key === highlighted) return;
      if (highlighted) tasks.querySelector('.previewing')?.classList.remove('previewing');
      highlighted = key;
      frame.classList.toggle('region-marked', !!key);
      if (key) {
        markRegion(frame, activeGuide.regions[key], activeGuide.previewHeight);
        tasks.querySelector(`[data-region="${key}"]`).classList.add('previewing');
      }
    }
    function previewButton(button) {
      if (canPreviewModule()) previewModule(button?.dataset.region);
    }
    tasks.addEventListener('focusin', event => previewButton(event.target));
    tasks.addEventListener('focusout', () => previewModule());
    tasks.addEventListener('pointerover', event => previewButton(event.target));
    tasks.addEventListener('pointerleave', () => previewButton(tasks.querySelector(':focus-visible')));
    image.addEventListener('pointermove', event => {
      if (event.pointerType === 'mouse') previewModule(moduleAt(event));
    });
    image.addEventListener('pointerleave', () => previewButton(tasks.querySelector(':focus-visible')));
    map.addEventListener('click', () => {
      const button = tasks.querySelector('[aria-pressed="true"]') || fit;
      reset();
      button.focus({preventScroll: true});
    });

    function selectTask(key) {
      selectedTask = key;
      const example = activeGuide.regions[key];
      showScene(example?.scene);
      previewModule();
      for (const button of tasks.querySelectorAll('[data-region]')) {
        button.setAttribute('aria-pressed', String(button.dataset.region === key));
      }
      note.textContent = example?.text || activeGuide.overview;
      zoom(0);
    }
    tasks.addEventListener('click', event => {
      const key = event.target.dataset.region;
      if (!key) return;
      if (key === selectedTask) reset();
      else selectTask(key);
    });
    function reset() {
      if (!guide.hidden || interval) selectInterval(null);
      if (tasks.hidden) zoom(0);
      else selectTask(null);
    }
    function loadFigure() {
      status.textContent = 'Loading full-size image…';
      fallback = detailUrl ? originalUrl : null;
      image.src = detailUrl || originalUrl;
      dialog.querySelector('.figure-original').href = image.src;
    }

    retry.addEventListener('click', () => {
      if (retry.hasAttribute('aria-disabled')) return;
      retry.setAttribute('aria-disabled', 'true');
      loadFigure();
    });

    image.addEventListener('load', () => {
      const restoreFocus = document.activeElement === retry;
      guide.hidden = !fallback || image.naturalWidth !== 2370 || image.naturalHeight !== 900;
      activeGuide = figureGuides[image.dataset.figure];
      tasks.hidden = !activeGuide || image.naturalWidth !== 1200 || image.naturalHeight !== 900;
      if (!tasks.hidden) {
        map.hidden = true;
        if (activeGuide.locator) {
          map.title = 'Show full ' + activeGuide.label;
          map.setAttribute('aria-label', map.title);
          map.querySelector('img').src = image.src;
        }
        tasks.setAttribute('aria-label', activeGuide.label);
        tasks.querySelector('div').replaceChildren(...regionButtons(activeGuide));
      }
      compare.hidden = image.dataset.figure !== 'rohoi' || image.naturalWidth !== 1200 ||
        image.naturalHeight !== 1236 || !CSS.supports('width', '1cqw');
      pending.hidden = true;
      image.hidden = false;
      fit.disabled = zoomIn.disabled = zoomOut.disabled = false;
      reset();
      qr.disabled = share.disabled = false;
      const detail = detailView(linkedView);
      const name = detail?.name ?? linkedView;
      if (!tasks.hidden && Object.hasOwn(activeGuide.regions, name)) selectTask(name);
      if (!guide.hidden && Object.hasOwn(intervalX, name)) focusInterval(name);
      if (detail && name === currentView()) {
        readingPosition = detail;
        refit();
      }
      if (!compare.hidden && name !== 'full') {
        compareSamples(true);
        const samples = comparison(linkedView);
        if (samples) {
          modes.querySelector(samples.divider !== null ? '[value="split"]' : '[value="pair"]').checked = true;
          pair.querySelector('.split-range').value = samples.divider ?? 50;
          pair.querySelectorAll('select').forEach((select, i) => {
            select.selectedIndex = samples.indices[i];
            select.dispatchEvent(new Event('change'));
          });
        }
      }
      if (restoreFocus) (stage.hidden ? pair.querySelector('select') : stage).focus({preventScroll: true});
    });
    image.addEventListener('error', () => {
      if (fallback) {
        image.src = fallback;
        dialog.querySelector('.figure-original').href = fallback;
        fallback = null;
        return;
      }
      status.textContent = 'Full-size image unavailable.';
      retry.removeAttribute('aria-disabled');
      retry.hidden = false;
    });
    fit.addEventListener('click', reset);
    zoomIn.addEventListener('click', () => step(1));
    zoomOut.addEventListener('click', () => step(-1));
    function refit() {
      if (!dialog.open || stage.hidden || image.hidden) return;
      if (readingPosition) {
        const {scale, x, y} = readingPosition;
        zoom(scale, x, y, false);
      } else if (interval) focusInterval(interval);
      else zoom(0);
    }
    if ('ResizeObserver' in window) {
      new ResizeObserver(refit).observe(stage, {box: 'border-box'});
    } else window.addEventListener('resize', refit);
    dialog.addEventListener('keydown', (event) => {
      if (event.target === field || stage.hidden || image.hidden || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === '+' || event.key === '=') step(1);
      else if (event.key === '-') step(-1);
      else if (event.key === '0') reset();
      else return;
      clearCopy();
      event.preventDefault();
    });

    // Touch and keyboard use native scrolling. Mouse users can drag the image.
    image.addEventListener('pointerdown', (event) => {
      moved = false;
      if (event.pointerType !== 'mouse' || event.button !== 0 || scale <= minimum()) return;
      image.setPointerCapture(event.pointerId);
      drag = {x: event.clientX, y: event.clientY, left: stage.scrollLeft, top: stage.scrollTop};
    });
    image.addEventListener('pointermove', (event) => {
      if (!drag || !image.hasPointerCapture(event.pointerId)) return;
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      if (!moved && Math.hypot(dx, dy) < 4) return;
      moved = true;
      stage.scrollLeft = drag.left - dx;
      stage.scrollTop = drag.top - dy;
    });
    image.addEventListener('lostpointercapture', () => { drag = null; });
    image.addEventListener('click', (event) => {
      if (moved) return;
      if (selectedTask || scale > minimum()) return reset();
      const key = moduleAt(event);
      if (key) return selectTask(key);
      const rect = frame.getBoundingClientRect();
      zoom(scale < 0.75 ? 1 : 1.5, (event.clientX - rect.left) / rect.width,
        (event.clientY - rect.top) / rect.height);
    });
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => {
      if (dialog.open) return;
      clearCopy();
      if (opener.matches('.paper-figure') && !image.hidden) archiveViews.set(opener, currentView());
      document.body.classList.remove('figure-open');
      drag = null;
      image.style.removeProperty('width');
      // Keep the same figure in view when rotation reflows the paper list.
      const offset = opener.getBoundingClientRect().top - openerPosition * innerHeight;
      if (Math.abs(offset) >= 1) window.scrollBy({top: offset, behavior: 'instant'});
    });
    thumbnails.forEach((thumbnail) => {
      const picture = thumbnail.querySelector('picture');
      const source = picture?.querySelector('img');
      if (!source) return;
      // If the responsive preview fails, let the browser retry the original JPEG.
      const variant = thumbnail.querySelector('source');
      if (variant) {
        source.addEventListener('error', () => variant.remove(), {once: true});
        if (source.complete && !source.naturalWidth) variant.remove();
      }
      const expand = document.createElement('button');
      expand.type = 'button';
      expand.className = 'figure-expand';
      expand.setAttribute('aria-haspopup', 'dialog');
      const caption = thumbnail.dataset.caption || 'View figure';
      expand.setAttribute('aria-label', `${caption}: ${source.alt}`);
      const label = document.createElement('span');
      label.innerHTML = siteIcon('expand');
      label.append(caption);
      thumbnail.replaceWith(expand);
      expand.append(picture, label);
      const heading = expand.closest('.publication').querySelector('h3');
      expand.addEventListener('click', () => openFigure(expand, heading, source));
      let shortcuts;
      if (source.dataset.impactDetail) {
        shortcuts = guide.cloneNode(true);
        shortcuts.querySelector('.figure-demo').remove();
        shortcuts.querySelector('span').textContent = 'Left-hand timeline';
      } else {
        const config = figureGuides[source.dataset.figure];
        if (!config) return;
        shortcuts = document.createElement('div');
        shortcuts.setAttribute('role', 'group');
        shortcuts.setAttribute('aria-label', config.label);
        const showRegions = config.locator;
        shortcuts.className = showRegions ? 'figure-regions' : 'microg-examples';
        for (const button of regionButtons(config)) {
          const region = config.regions[button.dataset.region];
          if (region.preview) {
            const label = document.createElement('span');
            label.textContent = region.label;
            button.replaceChildren(label, region.preview);
            button.insertAdjacentHTML('beforeend', siteIcon('chevron-right'));
          }
          shortcuts.append(button);
        }
        if (showRegions) {
          const highlight = (button) => {
            const region = config.regions[button?.dataset.region];
            if (!region) return;
            markRegion(picture, region, config.previewHeight);
          };
          shortcuts.addEventListener('focusin', event => highlight(event.target));
          shortcuts.addEventListener('pointerover', event => highlight(event.target));
          shortcuts.addEventListener('pointerout', () => highlight(document.activeElement));
        }
      }
      shortcuts.hidden = false;
      for (const button of shortcuts.querySelectorAll('button')) {
        button.setAttribute('aria-haspopup', 'dialog');
        button.addEventListener('click', () => openFigure(button, heading, source, button.dataset.region));
      }
      expand.after(shortcuts);
    });

    // Resolve only views supported by this paper. Never render pasted text as a label.
    function describeView(link, view) {
      const detail = detailView(view);
      const label = namedViewLabel(link, detail?.name ?? view);
      if (!detail || !label) return label;
      return (detail.name === 'full' ? '' : label + ' ') + detail.percent + '%';
    }
    function namedViewLabel(link, view) {
      if (view === 'full') return 'Full figure';
      if (link.dataset.impactDetail && Object.hasOwn(intervalX, view)) {
        return guide.querySelector('[data-region="' + view + '"]').textContent;
      }
      const config = figureGuides[link.dataset.figure];
      if (config && Object.hasOwn(config.regions, view)) return config.regions[view].label;
      if (link.dataset.figure === 'rohoi') {
        const samples = comparison(view);
        if (samples) return samples.divider === null ? 'Pair' : 'Split ' + samples.divider + '%';
      }
    }

    figureLinks.forEach(link => {
      // Keep Figure and Cite together after demo links have been populated.
      const cite = link.parentElement.querySelector('.cite-button');
      if (cite) {
        const actions = document.createElement('span');
        actions.className = 'figure-actions';
        cite.before(actions);
        actions.append(link, cite);
      }
      link.setAttribute('aria-haspopup', 'dialog');
      link.addEventListener('click', event => {
        // Modified clicks follow the matched view, or the original image outside a figure search.
        if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        openFigure(link, link.closest('li').querySelector('strong'), link, link.dataset.searchView);
      });
    });

    function openFigure(expand, heading, source = expand, view = null) {
      linkedView = view ?? archiveViews.get(expand);
      qr.disabled = share.disabled = true;
      clearCopy();
      const url = source.src || source.dataset.originalImage || source.href;
      opener = expand;
      openerPosition = expand.getBoundingClientRect().top / innerHeight;
      expand.focus({preventScroll: true});
      // Archive links have no thumbnail. Load the full image only on request.
      image.hidden = true;
      previewModule();
      scene.hidden = true;
      fit.disabled = zoomIn.disabled = zoomOut.disabled = true;
      fit.querySelector('span').textContent = '';
      pending.hidden = false;
      preview.hidden = !source.naturalWidth || source.currentSrc === url;
      if (!preview.hidden) preview.src = source.currentSrc;
      retry.hidden = true;
      retry.removeAttribute('aria-disabled');
      selectedTask = null;
      compareSamples(false);
      guide.hidden = tasks.hidden = compare.hidden = true;
      image.dataset.figure = source.dataset.figure || '';
      originalUrl = url;
      detailUrl = source.dataset.impactDetail;
      image.alt = source.alt || source.getAttribute('aria-label');
      const title = dialog.querySelector('#figure-title');
      title.textContent = heading.textContent;
      title.scrollTop = 0;
      const paper = heading.querySelector('a') || [...heading.parentElement.querySelectorAll('.citation-actions a')]
        .find(link => ['Proceedings', 'Paper'].includes(link.textContent.trim()));
      const paperLink = dialog.querySelector('.figure-paper');
      paperLink.hidden = !paper;
      if (paper) paperLink.href = paper.href;
      loadFigure();
      document.body.classList.add('figure-open');
      dialog.showModal();
    }

    if (typeof registerFigureSearch === 'function') registerFigureSearch(describeView);

    // Preserve the paper anchor as a no-script fallback and after the reader closes.
    const url = new URL(location.href);
    const view = url.searchParams.get('figure');
    const target = document.getElementById(location.hash.slice(1))?.querySelector(':scope > .citation-actions .paper-figure');
    if (view && target && !target.closest('li').hidden) {
      const paper = target.closest('li');
      paper.scrollIntoView({behavior: 'instant'});
      openFigure(target, paper.querySelector('strong'), target, view);
      // Initial fragment navigation can move focus out of an already open dialog.
      window.addEventListener('load', () => requestAnimationFrame(() => {
        if (dialog.open && !dialog.contains(document.activeElement)) close.focus({preventScroll: true});
      }), {once: true});
      dialog.addEventListener('close', () => {
        url.searchParams.delete('figure');
        try {
          history.replaceState(history.state, '', url);
        } catch {
          // Local previews can restrict history updates.
        }
      }, {once: true});
    }
  }
})();
