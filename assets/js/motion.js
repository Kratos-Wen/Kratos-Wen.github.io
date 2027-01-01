(() => {
  const pair = document.querySelector('.research-example');
  if (!pair) return;
  const clear = () => pair.classList.remove('is-comparing');
  for (const frame of pair.querySelectorAll('.example-frame')) {
    frame.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || event.buttons || event.target.closest('span')) {
        clear();
        return;
      }
      // Use the fixed crop, not the image that scales underneath it.
      const box = frame.getBoundingClientRect();
      pair.style.setProperty('--frame-x', (event.clientX - box.left) / box.width * 100 + '%');
      pair.style.setProperty('--frame-y', (event.clientY - box.top) / box.height * 100 + '%');
      pair.classList.add('is-comparing');
    });
    frame.addEventListener('pointerleave', clear);
    frame.addEventListener('pointerdown', clear);
  }
  pair.addEventListener('focusin', clear);
  window.addEventListener('blur', clear);
  window.addEventListener('resize', clear);
  window.addEventListener('scroll', clear, {passive: true});
})();

(() => {
  const root = document.querySelector('#motion-study');
  if (!root || !window.ResizeObserver || !window.IntersectionObserver) return;
  const find = s => root.querySelector(s);
  const scene = find('.study-scene');
  const views = [...scene.querySelectorAll('canvas')].map(c=>c.getContext('2d'));
  const rail = find('.study-rail');
  const film = rail.querySelector('canvas').getContext('2d');
  if (!film || views.some(ctx => !ctx)) return;
  const slider = rail.querySelector('input');
  const demo = find('figcaption a[href$="#interedit"]');
  const startUrl = demo.getAttribute('href');
  const trails = find('input[type=checkbox]');
  const play = find('.study-play');
  const previous = find('.study-prev');
  const nextFrame = find('.study-next');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const cursor=document.createElement('span');
  cursor.className='study-time';
  cursor.hidden=true;
  cursor.setAttribute('aria-hidden','true');
  scene.append(cursor);
  scene.addEventListener('pointerleave',()=>cursor.hidden=true);
  trails.checked = !motion.matches;
  motion.addEventListener?.('change', () => {
    if (motion.matches) {
      pause();
      cursor.hidden = true;
      trails.checked = false;
      show(index);
    }
  });
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  const frames = new Map();
  // The checked public 20 fps clip ends 50 ms after its last frame starts.
  const frameMs=50, last=Number(slider.max);
  const position=i=>100*i/last+'%';
  const frameAt=fraction=>Math.round(last*fraction);
  const ticks=[0,20,40,60,last];
  find('.study-legend').querySelectorAll('span').forEach((el,i)=>el.style.left=position(ticks[i]));
  let index = 24, raf = 0, pointer;
  let painted=false, renderTrails=false;
  function paint(value) {
    index=value;
    renderTrails=trails.checked;
    painted=true;
    for (const [side,ctx] of views.entries()) {
      ctx.clearRect(0,0,448,210);
      ctx.globalCompositeOperation = 'multiply';
      for (const [lag,alpha] of [[12,.12],[6,.24],[0,1]]) {
        if (lag && (!trails.checked || index<lag)) continue;
        ctx.globalAlpha = alpha;
        ctx.drawImage(frames.get(index-lag),side*448,0,448,210,0,0,448,210);
      }
    }
    slider.value = index;
    previous.setAttribute('aria-disabled', String(index === 0));
    nextFrame.setAttribute('aria-disabled', String(index === last));
    const time=(index*frameMs/1000).toFixed(2);
    slider.setAttribute('aria-valuetext',time+' seconds');
    rail.style.setProperty('--moment',position(index));
    find('output').textContent = time+' s';
    cursor.textContent=time+' s';
    demo.href=startUrl+'&t='+time;
    demo.setAttribute('aria-label','View in demo: InterEdit at '+time+' seconds');
  }
  function pause() {
    cancelAnimationFrame(raf);
    raf = 0;
    play.title = 'Play';
    play.setAttribute('aria-label','Play');
    play.firstChild.src = 'assets/icons/play.svg';
  }
  // Hover explores the clip only until the reader deliberately chooses a moment.
  let exploring = true;
  function stopAndShow(value) {
    exploring = false;
    cursor.hidden = true;
    if (raf) pause();
    show(value);
    if (!pointer) remember();
  }
  // Step from the requested frame so rapid taps aren't lost during decoding.
  previous.onclick = () => { if (target > 0) stopAndShow(target - 1); };
  nextFrame.onclick = () => { if (target < last) stopAndShow(target + 1); };
  play.onclick = () => {
    exploring = false;
    cursor.hidden = true;
    if (raf) {
      pause();
      remember();
      return;
    }

    if (index===last) show(0);
    const start = performance.now()-target*frameMs;
    play.title = 'Pause';
    play.setAttribute('aria-label','Pause');
    play.firstChild.src = 'assets/icons/pause.svg';
    function step(now) {
      const next = Math.floor((now-start)/frameMs);
      if (next!==target) show(next);
      if (now-start>=video.duration*1000) {
        pause();
        remember();
      } else raf = requestAnimationFrame(step);
    }
    raf = requestAnimationFrame(step);
  };
  function sample(e, preview = false) {
    const b=e.currentTarget.getBoundingClientRect();
    const frame = frameAt((e.clientX-b.left)/b.width);
    if (preview) show(frame);
    else stopAndShow(frame);
    if(e.currentTarget===scene && e.pointerType==='mouse' && !motion.matches){
      cursor.textContent=find('output').textContent;
      cursor.hidden=false;
      cursor.style.left=Math.max(0,Math.min(b.width-80,e.clientX-b.left+12))+'px';
      const localY=e.clientY-b.top;
      const panel=[...scene.querySelectorAll('div')].find(el=>e.clientY<=el.getBoundingClientRect().bottom);
      if(!panel){cursor.hidden=true;return;}
      const min=panel.querySelector('canvas').getBoundingClientRect().top-b.top;
      const max=panel.getBoundingClientRect().bottom-b.top-32;
      cursor.style.top=Math.max(min,Math.min(max,localY<min+34?localY+16:localY-34))+'px';
    }
  }
  function scrub(event) {
    if (event.currentTarget === rail && document.activeElement !== slider) {
      slider.focus({preventScroll: true});
    }
    sample(event);
  }

  for (const surface of [scene, rail]) {
    surface.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      const waiting = event.pointerType === 'touch';
      pointer = {id: event.pointerId, x: event.clientX, y: event.clientY, waiting};
      surface.setPointerCapture(event.pointerId);
      if (!waiting) {
        if (surface === rail) event.preventDefault();
        scrub(event);
      }
    });
    surface.addEventListener('pointermove', event => {
      if (pointer?.id !== event.pointerId) {
        if (exploring && !pointer && event.pointerType === 'mouse' && !raf && !motion.matches) sample(event, true);
        return;
      }
      // A vertical swipe must not pause playback or change the selected frame.
      if (pointer.waiting) {
        const dx = Math.abs(event.clientX - pointer.x);
        const dy = Math.abs(event.clientY - pointer.y);
        if (Math.max(dx, dy) < 8) return;
        if (dy >= dx) {
          pointer = undefined;
          return;
        }
        pointer.waiting = false;
      }
      scrub(event);
    });
    surface.addEventListener('pointerup', event => {
      if (pointer?.id !== event.pointerId) return;
      if (pointer.waiting) scrub(event);
      remember();
      cursor.hidden = true;
      pointer = undefined;
    });
    for (const type of ['pointercancel', 'lostpointercapture']) {
      surface.addEventListener(type, event => {
        if (pointer?.id !== event.pointerId) return;
        cursor.hidden = true;
        pointer = undefined;
      });
    }
  }
  slider.oninput = () => stopAndShow(+slider.value);
  trails.onchange = () => {
    show(target);
    remember();
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
  new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)pause();}).observe(root);
  // Decode the latest requested pose first. Filmstrip pixels persist independently.
  const limit=20;
  let pending=null, target=index, active=false, loaded=false;
  const missing=new Map();
  function wanted(){
    return (trails.checked ? [target,target-6,target-12] : [target]).filter(i=>i>=0);
  }
  function show(value){
    target=Math.max(0,Math.min(last,Math.round(value)));
    pump();
  }
  function pump(){
    if(!active || !loaded)return;
    const keys=wanted();
    const next=keys.find(i=>!frames.has(i));
    if(next===undefined){
      if(index!==target||renderTrails!==trails.checked||!painted)paint(target);
      else if(+slider.value!==index)slider.value=index;
      if(!missing.size){
        if(!root.dataset.ready){
          clearTimeout(timer);
          if(document.activeElement!==project)project.hidden=true;
          root.dataset.ready='true';
          if(document.activeElement===retry)play.focus({preventScroll:true});
          retry.hidden=true;
          message.textContent='Motion study ready.';
        }
      }
    }
    if(pending!==null)return;
    const request=next ?? missing.keys().next().value;
    if(request===undefined)return;
    pending=request;
    video.currentTime=(request+.5)*frameMs/1000;
  }
  function tile(i){
    const column=missing.get(i);
    if(column===undefined || !frames.has(i))return;
    film.drawImage(frames.get(i),504,0,336,210,column*90,0,90,56);
    missing.delete(i);
  }
  function strip(){
    if(!active||!rail.clientWidth)return;
    const count=Math.max(4,Math.min(12,Math.round(rail.clientWidth/80)));
    if(film.canvas.width===count*90 && stripReady)return;
    stripReady=true;
    film.canvas.width=count*90;
    film.fillStyle='white';film.fillRect(0,0,film.canvas.width,56);
    missing.clear();
    for(let i=0;i<count;i++){
      const frame=frameAt((i+.5)/count);
      missing.set(frame,i);
      tile(frame);
    }
    pump();
  }
  let stripReady=false;
  new ResizeObserver(strip).observe(rail);
  video.onseeked=()=>{
    if(pending===null)return;
    const i=pending;
    pending=null;
    if(!active)return;
    // Reuse the oldest canvas that is not needed by either the current or incoming pose.
    let c;
    if(frames.size>=limit){
      const keep=new Set([...wanted(),index,index-6,index-12]);
      const old=[...frames.keys()].find(k=>!keep.has(k));
      c=frames.get(old);
      frames.delete(old);
    }else{
      c=document.createElement('canvas');
      c.width=896;c.height=210;
    }
    const ctx=c.getContext('2d');
    ctx.filter='contrast(1.55) brightness(1.1) saturate(1.2)';
    for(let side=0;side<2;side++)ctx.drawImage(video,side*640+96,72,448,210,side*448,0,448,210);
    frames.set(i,c);
    tile(i);
    pump();
  };
  video.onloadedmetadata=()=>{loaded=true;strip();pump();};
  const entry=root.closest('details');
  const message=entry.querySelector('[role=status]');
  const retry=find('.study-recovery button');
  const project=find('.study-project');
  project.onblur=()=>{if(root.dataset.ready)project.hidden=true;};
  let started=false, failed=false, timer;
  function watch(){
    clearTimeout(timer);
    if(!active || failed || root.dataset.ready)return;
    timer=setTimeout(()=>{
      if(root.dataset.ready || !active || failed)return;
      message.textContent='Still loading video.';
      project.hidden=false;
      retry.removeAttribute('aria-disabled');
      retry.hidden=false;
    },8000);
  }
  function start(){
    started=true;
    failed=false;
    loaded=false;
    pending=null;
    retry.setAttribute('aria-disabled','true');
    retry.hidden=document.activeElement!==retry;
    message.textContent='Loading video…';
    watch();
    video.src='assets/media/interedit.mp4';
  }
  retry.onclick=()=>{
    if(retry.getAttribute('aria-disabled')!=='true')start();
  };
  function refresh(){
    active=entry.open&&!entry.hidden;
    if(!active){
      clearTimeout(timer);
      if(raf)pause();
      target=index;
      slider.value=index;
      for(const [i,c] of frames)if(!wanted().includes(i)){frames.delete(i);c.width=c.height=0;}
      return;
    }

    strip();
    pump();
    if(!started)start();
    else watch();
  }
  video.addEventListener('error',()=>{
    clearTimeout(timer);
    if(raf)pause();
    loaded=false;
    failed=true;
    pending=null;
    target=index;
    slider.value=index;
    const focused=root.contains(document.activeElement) && !document.activeElement.matches('a');
    delete root.dataset.ready;
    message.textContent='Video unavailable.';
    project.hidden=false;
    retry.hidden=false;
    retry.removeAttribute('aria-disabled');
    if(focused && active)retry.focus({preventScroll:true});
  });
  entry.addEventListener('toggle', () => {
    refresh();
    remember();
  });
  const share = find('.study-qr');
  if (typeof showPaperCode === 'function') {
    share.hidden = false;
    share.onclick = () => {
      // Share the painted pose, not a pending seek or a moving playhead.
      stopAndShow(index);
      const time = (index * frameMs / 1000).toFixed(2);
      const href = 'https://diwen.ai/?interedit=' + time + '&trails=' + Number(renderTrails) + '#motion-entry';
      const label = 'Handshake vs. rock-paper-scissors · ' + time + ' s · Trails ' + (renderTrails ? 'on' : 'off');
      function selectLink() {
        const field = document.createElement('input');
        field.className = 'cite-url';
        field.type = 'url';
        field.readOnly = true;
        field.value = href;
        field.setAttribute('aria-label', 'InterEdit frame link to copy');
        field.onblur = () => field.remove();
        find('figcaption').after(field);
        field.focus();
        field.select();
      }
      share.focus({preventScroll: true});
      showPaperCode({
        button: share, href, label, project: 'InterEdit',
        isCurrent: () => active && document.activeElement === share,
        onError: selectLink, selectLink
      });
    };
  }
  function openFragment() {
    if (location.hash !== '#motion-entry') return;
    entry.open = true;
    const params = new URLSearchParams(location.search);
    const time = params.get('interedit');
    if (!/^\d(?:\.\d[05]?)?$/.test(time)) return;
    const frame = Math.round(Number(time) * 1000 / frameMs);
    if (frame > last) return;
    const state = params.get('trails');
    if (state === '0' || state === '1') trails.checked = state === '1';
    // A failed initial load retries from index, before any pose has been painted.
    if (!painted) index = frame;
    stopAndShow(frame);
  }
  window.addEventListener('hashchange', openFragment);
  // Restore the comparison before the browser restores the page's scroll position.
  const navigation = performance.getEntriesByType('navigation')[0]?.type;
  const saved = navigation === 'back_forward' || navigation === 'reload'
    ? history.state?.motionStudy : null;
  if (saved && Number.isInteger(saved.frame) && saved.frame >= 0 && saved.frame <= last) {
    exploring = false;
    index = target = saved.frame;
    trails.checked = saved.trails;
    entry.open = saved.open;
    if (navigation === 'back_forward' && saved.anchor) {
      window.addEventListener('pageshow', event => {
        if (event.persisted || innerWidth !== saved.anchor.width || innerHeight !== saved.anchor.height) return;
        requestAnimationFrame(() => {
          const offset = entry.getBoundingClientRect().top - saved.anchor.top;
          if (Math.abs(offset) >= 1) window.scrollBy({top: offset, behavior: 'instant'});
        });
      }, {once: true});
    }
  } else {
    openFragment();
  }
  // Capture the anchor at the link, before navigation can reflow the old page.
  let anchor;
  root.addEventListener('click', event => {
    if (!event.target.closest('.study-links a') || event.defaultPrevented || event.button ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    anchor = {top: entry.getBoundingClientRect().top, width: innerWidth, height: innerHeight};
  });
  window.addEventListener('pageshow', () => { anchor = undefined; });
  // Reload can snapshot history before pagehide. Save choices, not every drag or playback frame.
  function remember() {
    if (!started) return;
    try {
      const motionStudy = {open: entry.open, frame: target, trails: trails.checked, anchor};
      history.replaceState({...history.state, motionStudy}, '');
    } catch {
      // Navigation still works when the browser restricts history writes.
    }
  }
  window.addEventListener('pagehide', remember);
  refresh();
})();
