const collections = [
  {name:'Startup Saga', type:'Digital & print', pieces:[
    ['saga-web','Startup Saga 5','Pixel art landing page for Startup Saga 5'],
    ['saga-testimonials','Startup Saga · Testimonials','Testimonials on handheld consoles'],
    ['saga-edition','Startup Saga · Desktop','Startup Saga desktop-inspired website'],
    ['saga-timeline','Startup Saga · Timeline','Event timeline'],
    ['saga-pass','Startup Saga · Pass','Startup Saga sponsor pass']
  ]},
  {name:'Samanvay', type:'Apparel', pieces:[
    ['samanvay','Samanvay · Sculpture','Classical sculpture collage on a white tee'],
    ['samanvay-2','Samanvay · Photo Tee','Earth-toned photographic tee graphic']
  ]},
  {name:'Event posters', type:'Print', pieces:[
    ['saga-poster','Startup Saga · Poster','Startup Saga 5 festival poster'],
    ['auction','IPL Auction','IPL Auction event poster'],
    ['asset-1','Unnati · Brand Battle I','Unnati Brand Battle poster with a blue sunburst','assets/asset-1.png'],
    ['asset-2','Unnati · Brand Battle II','Unnati Brand Battle poster with illustrations on mint','assets/asset-2.png'],
    ['asset-3','CEO in Trouble','Orange CEO in Trouble poster featuring a panda wearing headphones','assets/asset-3.png'],
    ['asset-4','Next Niche','Startup Saga Next Niche poster in red','assets/asset-4.png']
  ]},
  {name:'Sketchbook', type:'Fine art', pieces:[
    ['charcoal','Charcoal Portrait','Sketchbook portrait in black'],
    ['paris','Paris Café','A café table overlooking the Eiffel Tower'],
    ['lobster','Lobster Study','Watercolour lobster study'],
    ['retriever','Golden Retriever','Golden retriever portrait']
  ]},
  {name:'Night studies', type:'3D', pieces:[
    ['tower','Night Tower','A tower among trees at night'],
    ['sword','Sword in the Mist','A sword in a misty landscape']
  ]},
  {name:'Interfaces', type:'UI / UX', pieces:[
    ['scrollr-footer','Scrollr · Waitlist','Scrollr web page and waitlist form'],
    ['scrollr','Scrollr · Landing Page','Scrollr landing page'],
    ['phone','Phone Concept','Dark phone interface concept']
  ]}
];

const select = selector => document.querySelector(selector);

function mountStudioMenu() {
  const toggle = select('.menu-toggle');
  const links = select('#studio-links');
  const close = () => toggle.setAttribute('aria-expanded', 'false');
  toggle.onclick = () => {
    toggle.setAttribute('aria-expanded', toggle.getAttribute('aria-expanded') !== 'true');
  };
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target) && toggle.getAttribute('aria-expanded') === 'true') close();
  });
  document.addEventListener('focusin', event => {
    if (event.target !== toggle && !links.contains(event.target) && toggle.getAttribute('aria-expanded') === 'true') close();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      close();
      toggle.focus({preventScroll:true});
    }
  });
  matchMedia('(max-width:760px)').addEventListener('change',close);
}
mountStudioMenu();

function mountInquiry() {
  const dialog = select('.inquiry');
  const form = select('#inquiry-form');
  // The hosted forms have a separate delivery address from the public mailto.
  const staticPreview = ['127.0.0.1:8000','localhost:8000'].includes(location.host);
  const useFormSubmit = staticPreview || location.hostname.endsWith('.github.io') ||
    location.hostname === 'byhselin.pages.dev' || location.hostname.endsWith('.byhselin.pages.dev');
  const recipient = select('.email').textContent.trim();
  if (useFormSubmit) form.action = 'https://formsubmit.co/ajax/byhselin@gmail.com';
  const message = form.elements.namedItem('message');
  const count = form.querySelector('.message-count');
  function updateCount() {
    count.textContent = message.value.length + ' / ' + message.maxLength;
  }
  message.addEventListener('input', updateCount);
  const result = select('.inquiry-result');
  const title = select('#inquiry-title');
  const submit = form.querySelector('button');
  const action = submit.querySelector('span');
  const note = select('.inquiry-note');
  const types = {
    consultation: {
      label:'Free consultation', title:'let’s talk', action:'Request a call',
      confirmation:'Keep an eye on your inbox. We’ll email you to set up your free call.'
    },
    application: {
      label:'Role application', title:'join us', action:'Apply for a role',
      confirmation:'Keep an eye on your inbox. We’ll email you once we’ve reviewed your application.'
    }
  };
  let kind, request;

  document.querySelectorAll('[data-inquiry]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      kind = link.dataset.inquiry;
      const copy = types[kind];
      message.disabled = kind !== 'consultation';
      message.closest('label').hidden = message.disabled;
      message.value = '';
      updateCount();
      select('#inquiry-kind').textContent = copy.label;
      dialog.classList.remove('confirmed');
      title.querySelector('span').textContent = copy.title;
      action.textContent = copy.action;
      note.textContent = '';
      result.hidden = true;
      form.hidden = false;
      dialog.showModal();
      dialog.scrollTop = 0;
    });
  });

  dialog.querySelector('.dismiss').onclick = result.querySelector('button').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    request?.abort();
    request = null;
    submit.disabled = false;
    form.reset();
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (request) return;
    const name = form.elements.namedItem('name').value.trim();
    const email = form.elements.email.value.trim();
    const copy = types[kind];

    const controller = new AbortController();
    request = controller;
    const timeout = setTimeout(() => controller.abort(), 12000);
    submit.disabled = true;
    note.textContent = '';
    action.textContent = 'Sending…';
    try {
      const fields = useFormSubmit
        ? {name, email, request:copy.label, _subject:'Byhselin — ' + copy.label, _url:location.origin + location.pathname}
        : {kind, name, email};
      if (kind === 'consultation' && message.value.trim()) fields.message = message.value.trim();
      const response = await fetch(form.action, {
        method:'POST', redirect:'error', signal:controller.signal,
        headers:{'Content-Type':'application/json', Accept:'application/json'},
        body:JSON.stringify(fields)
      });
      const confirmed = useFormSubmit
        ? response.ok && String((await response.json()).success) === 'true'
        : response.status === 201;
      if (request !== controller) return;
      if (!confirmed) throw new Error('Submission unconfirmed');
      const height = dialog.offsetHeight;
      if (!reduceMotion.matches) {
        const exit = [{opacity:1, translate:'0 0'}, {opacity:0, translate:'0 -10px'}];
        title.animate(exit, 160);
        await form.animate(exit, 160).finished.catch(() => {});
        if (request !== controller || !dialog.open) return;
      }
      form.hidden = true;
      dialog.classList.add('confirmed');
      title.querySelector('span').textContent = 'thanks!';
      result.hidden = false;
      result.querySelector('p').textContent = copy.confirmation;
      dialog.scrollTop = 0;
      result.querySelector('button').focus({preventScroll:true});
      if (!reduceMotion.matches) {
        dialog.animate({height:[height + 'px', dialog.offsetHeight + 'px']}, {
          duration:340, easing:'ease-out'
        });
      }
    } catch {
      if (request !== controller) return;
      note.textContent = 'We couldn’t confirm receipt. Try again or email ' + recipient + '.';
    } finally {
      clearTimeout(timeout);
      if (request === controller) {
        request = null;
        action.textContent = copy.action;
        submit.disabled = false;
      }
    }
  });
}
mountInquiry();

const viewer = select('.lightbox');
const catalog = collections.flatMap(({name,pieces}) =>
  pieces.map(([id,title,description,original]) => ({
    id, name, title, description, preview: 'assets/work/preview/' + id + '.webp',
    src: original ?? 'assets/work/' + id + (id === 'tower' ? '.jpg' : '.png')
  }))
);
// Space the three tall posters evenly, including across the end of the loop.
const sequence = [
  'samanvay','scrollr-footer','saga-edition','asset-1','lobster','saga-web',
  'charcoal','auction','phone','saga-pass','asset-2','retriever','scrollr','asset-4',
  'samanvay-2','saga-timeline','saga-poster','sword','asset-3','saga-testimonials','paris','tower'
];
const rank = id => sequence.includes(id) ? sequence.indexOf(id) : sequence.length;
const artwork = catalog.sort((a,b) => rank(a.id) - rank(b.id));
let piece = 0, gallerySource, zoom;
const art = select('.art');
// Tall posters open in full. A second tap magnifies the tapped detail.
art.onload = () => {
  if (art.naturalHeight > 2 * art.naturalWidth) {
    art.tabIndex = 0;
    art.setAttribute('role','button');
    art.setAttribute('aria-pressed',viewer.classList.contains('enlarged'));
    art.title = 'Zoom poster';
  } else {
    for (const attr of ['tabindex','role','aria-pressed','title']) art.removeAttribute(attr);
  }
};
function toggleDetail(event) {
  if (!art.hasAttribute('aria-pressed') || viewer.classList.contains('closing')) return;
  zoom?.cancel();
  const rect = art.getBoundingClientRect();
  const y = event.detail ? (event.clientY - rect.top) / rect.height : 0;
  const enlarged = viewer.classList.toggle('enlarged');
  art.setAttribute('aria-pressed',enlarged);
  if (enlarged) viewer.scrollTop = y * (art.offsetHeight - viewer.clientHeight);
}
art.onclick = toggleDetail;
art.onkeydown = event => {
  if ((event.key === 'Enter' || event.key === ' ') && art.hasAttribute('aria-pressed')) {
    event.preventDefault();
    toggleDetail(event);
  }
};
function showPiece(index) {
  if (viewer.classList.contains('closing')) return;
  zoom?.cancel();
  viewer.classList.remove('enlarged');
  piece = (index + artwork.length) % artwork.length;
  const selected = artwork[piece];
  const {src,preview,description} = selected;
  art.alt = description;
  art.src = preview;
  const original = new Image();
  original.onload = () => {
    if (artwork[piece] === selected && viewer.open) art.src = src;
  };
  original.src = src;
}

// Match the cropped tile with a uniform scale before revealing the whole print.
function zoomPrint(closing) {
  if (reduceMotion.matches || piece !== gallerySource?.index || viewer.classList.contains('enlarged')) return;
  const from = gallerySource.button.getBoundingClientRect();
  const to = art.getBoundingClientRect();
  if (!from.width || !to.width || !to.height) return;
  const scale = Math.max(from.width / to.width, from.height / to.height);
  const x = from.left - to.left + (from.width - to.width) / 2;
  const y = from.top - to.top + (from.height - to.height) / 2;
  const cropX = (to.width - from.width / scale) / 2;
  const cropY = (to.height - from.height / scale) / 2;
  const tile = {transform:`translate(${x}px,${y}px) scale(${scale})`,clipPath:`inset(${cropY}px ${cropX}px)`};
  const full = {transform:'none',clipPath:'inset(0px)'};
  return art.animate(closing ? [full,tile] : [tile,full], {
    duration:closing ? 270 : 450, easing:'cubic-bezier(.2,.8,.16,1)'
  });
}

function openGallery(index, button) {
  gallerySource = {index,button};
  showPiece(index);
  viewer.showModal();
  requestAnimationFrame(() => {
    if (viewer.open && !viewer.classList.contains('closing')) zoom = zoomPrint(false);
  });
}

async function closeGallery() {
  if (!viewer.open || viewer.classList.contains('closing')) return;
  viewer.classList.add('closing');
  if (zoom?.playState === 'running' && !reduceMotion.matches) {
    zoom.reverse();
  } else {
    zoom = zoomPrint(true);
  }
  if (zoom) await zoom.finished.catch(() => {});
  viewer.close();
  viewer.classList.remove('closing');
}

select('#prev').onclick = () => showPiece(piece - 1);
select('#next').onclick = () => showPiece(piece + 1);
select('#close').onclick = closeGallery;
viewer.oncancel = event => {
  event.preventDefault();
  closeGallery();
};
viewer.onclick = event => {
  if (event.target === viewer) closeGallery();
};
viewer.onkeydown = event => {
  if (event.key === 'ArrowLeft') showPiece(piece - 1);
  if (event.key === 'ArrowRight') showPiece(piece + 1);
};
let swipe;
art.ontouchstart = e => { swipe = e.touches.length === 1 ? e.touches[0] : null };
art.ontouchend = e => {
  if (!swipe) return;
  const distance = e.changedTouches[0].clientX - swipe.clientX;
  const vertical = e.changedTouches[0].clientY - swipe.clientY;
  if (Math.abs(distance) > Math.max(55, Math.abs(vertical))) showPiece(piece + (distance < 0 ? 1 : -1));
  swipe = null;
};

const copy = select('.copy');
const copyStatus = copy.querySelector('[role="status"]');
let resetCopy;
copy.onclick = async () => {
  try {
    await navigator.clipboard.writeText(select('.email').textContent);
    copyStatus.textContent = 'Copied!';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(select('.email'));
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    copyStatus.textContent = 'Email selected';
  }
  clearTimeout(resetCopy);
  resetCopy = setTimeout(() => {copyStatus.textContent = ''}, 2500);
};

const rosette = select('.rosette');
for (let i = 0; i < 10; i++) {
  const petal = document.createElement('i');
  petal.style.setProperty('--petal', i);
  rosette.append(petal);
}

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

// Double the resolution of a soft, coarse preview until the original takes over.
function mountStudioPortrait() {
  const photo = select('.photo');
  const image = photo.querySelector('img');
  const preview = document.createElement('canvas');
  const ctx = preview.getContext('2d');
  if (!ctx) return;
  preview.setAttribute('aria-hidden','true');

  let frame, ready = false, visible = false;
  function sample(cols) {
    const width = image.naturalWidth;
    const height = width * photo.clientHeight / photo.clientWidth;
    preview.width = cols;
    preview.height = Math.round(cols * height / width);
    // Same vertical focal point as the full-resolution image's object-position.
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, 0, (image.naturalHeight-height)*.36, width, height,
      0, 0, preview.width, preview.height);
  }

  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    preview.remove();
    if (!ready || reduceMotion.matches) return;
    sample(8);
    preview.style.opacity = 1;
    preview.style.filter = 'blur(3px)';
    photo.append(preview);
  }

  function play() {
    if (frame || !visible || !preview.isConnected) return;
    const start = performance.now();
    function sharpen(now) {
      const t = Math.min(1, (now - start) / 620);
      if (t >= 1) {
        preview.remove();
        frame = 0;
        return;
      }
      const cols = 8 * 2 ** Math.floor(t * 5);
      if (preview.width !== cols) sample(cols);
      preview.style.filter = 'blur(' + 3 * (1-t) + 'px)';
      preview.style.opacity = Math.min(1, (1-t) * 3);
      frame = requestAnimationFrame(sharpen);
    }
    frame = requestAnimationFrame(sharpen);
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .18;
    if (visible) play();
    else if (!entry.isIntersecting && entry.boundingClientRect.top > 0) reset();
  }, {threshold:[0,.18]});
  function sync() {
    observer.disconnect();
    visible = false;
    reset();
    if (!reduceMotion.matches) observer.observe(photo);
  }
  image.decode().then(() => {
    ready = true;
    reduceMotion.addEventListener('change', sync);
    sync();
  }).catch(() => preview.remove());
}
mountStudioPortrait();

// Ease vertical wheel input at the native scroll position so sticky sections,
// anchors and the scroll-driven film share the same coordinates.
function mountSmoothScroll(services) {
  const slowMs = 1300;
  // Pace wheel input independently of the preview's drawing animation.
  const serviceStepMs = 135;
  const views = document.querySelectorAll(
    '.studio, .exhibit, .case, .process ol, .samples, .invitation, .signoff'
  );
  let stops = [];
  function measureStops() {
    const vh = innerHeight;
    const end = document.documentElement.scrollHeight - vh;
    services.measure();
    stops = Array.from(views, view => {
      const box = view.getBoundingClientRect();
      const top = box.top + scrollY;
      const center = top + (box.height - vh) / 2;
      if (view.matches('.studio')) {
        // Frame the portrait, bio and booking link below the oversized heading.
        const photo = view.querySelector('.photo').getBoundingClientRect();
        if (box.height <= vh) return center;
        const inset = Math.min(vh * .07, (vh - photo.height) / 2);
        return photo.top + scrollY - inset;
      }
      if (view.matches('.process ol, .exhibit')) return top;
      if (view.matches('.case') && box.height > vh) {
        const cover = view.querySelector('.cover').getBoundingClientRect();
        return Math.min(top + box.height - vh, cover.top + scrollY + (cover.height - vh) / 2);
      }
      if (view.matches('.samples')) return services.start;
      if (view.matches('.signoff')) return end;
      return center;
    }).map(y => {
      const down = Math.min(end, Math.round(y));
      return {down, up:down === services.start ? services.end : down};
    });
  }
  const layout = new ResizeObserver(measureStops);
  views.forEach(view => layout.observe(view));
  layout.observe(document.querySelector('main'));
  window.addEventListener('resize', measureStops);

  let lastStop = 0, direction = 1, releaseAt = scrollY === 0 ? performance.now() + slowMs : 0;
  let frame = 0, target, position, lastTime;
  let browsing = false, serviceDelta = 0, lastWheel = 0;
  // A wheel notch nudges the view a few pixels. Limit continuous trackpad
  // motion by elapsed time so high-frequency input doesn't skip the content.
  function drift(delta, elapsed) {
    const amount = Math.abs(delta);
    return Math.sign(delta) * Math.min(amount, Math.max(1, amount * .025), 3, elapsed * .018);
  }
  function scrollDistance(delta, elapsed, now) {
    // Keep intermediate previews in frame. Ease out of the first or last one.
    if (browsing && !services.atEdge(Math.sign(delta))) return drift(delta, elapsed);
    if (now >= releaseAt) return delta;
    const duration = browsing ? serviceStepMs : slowMs;
    const t = Math.max(0, 1 - (releaseAt - now) / duration);
    // Start gently and reach full speed with a flat slope at both ends.
    const speed = t ** 3 * (4 - 3 * t);
    const minimum = drift(delta, elapsed);
    return minimum + (delta - minimum) * speed;
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    releaseAt = 0;
    serviceDelta = 0;
    position = undefined;
  }
  function step(now) {
    // Yield if the scrollbar, keyboard or a link moved the page independently.
    if (Math.abs(scrollY - position) > 1 || document.querySelector('dialog[open]')) {
      stop();
      return;
    }
    const remaining = target - position;
    const ease = 1 - Math.exp(-Math.max(1, now - lastTime) / 80);
    lastTime = now;
    const next = Math.abs(remaining) < .75 ? target : position + remaining * ease;
    // Rearm only after leaving the view, so small corrections don't slow it twice.
    if (Math.abs(position - lastStop) > innerHeight * .5) lastStop = -Infinity;
    const crossing = remaining > 0
      ? stops.find(({down}) => down > position && down <= next)?.down
      : stops.findLast(({up}) => up < position && up >= next)?.up;
    const enteringServices = crossing === services.start || crossing === services.end;
    // Reversing back into Services should always restart the sequence.
    const returning = enteringServices && direction !== Math.sign(remaining);
    if (!browsing && crossing !== undefined && (returning || Math.abs(crossing - lastStop) > 2)) {
      lastStop = position = crossing;
      target = crossing + drift(target - crossing, 180);
      direction = Math.sign(remaining);
      if (enteringServices) browsing = services.traverse(direction, true) !== null;
      releaseAt = performance.now() + (browsing ? serviceStepMs : slowMs);
    } else {
      position = next;
    }
    window.scrollTo({top:position, behavior:'instant'});
    frame = position === target ? 0 : requestAnimationFrame(step);
  }
  window.addEventListener('wheel', event => {
    if (reduceMotion.matches || event.defaultPrevented || !event.cancelable ||
        event.ctrlKey || event.metaKey || event.shiftKey || !event.deltaY ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY) ||
        document.querySelector('dialog[open]')) return;

    event.preventDefault();
    const now = performance.now();
    const sign = Math.sign(event.deltaY);
    const elapsed = Math.max(1, now - lastWheel);
    lastWheel = now;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
    const delta = event.deltaY * unit;
    if (!frame) {
      if (Math.abs(scrollY - (position ?? lastStop)) > 1) releaseAt = 0;
      // Carry subpixel movement between events even when scrollY is rounded.
      if (position === undefined || Math.abs(position - scrollY) > .5) position = scrollY;
      target = position;
      lastTime = now;
    }
    if ((target - position) * delta < 0) target = position;
    // A toolbar jump can land directly on a preview. During motion, let the
    // crossing check select the first or last preview before browsing begins.
    browsing = browsing ? services.inFrame(110) : !frame && services.inFrame(1);
    if (sign !== direction) releaseAt = 0;
    if (browsing && now >= releaseAt) {
      // Advance the preview independently of the small amount of page travel.
      if (elapsed > 180 || serviceDelta * delta < 0) serviceDelta = 0;
      serviceDelta += delta;
      if (Math.abs(serviceDelta) >= 16) {
        serviceDelta = 0;
        const rowY = services.traverse(sign);
        if (rowY === null) {
          browsing = false;
          direction = sign;
          lastStop = sign > 0 ? services.end : services.start;
        } else {
          // On short screens, keep the active row visible without snapping back.
          target = sign > 0 ? Math.max(target, rowY) : Math.min(target, rowY);
          lastStop = rowY;
          direction = sign;
          releaseAt = now + serviceStepMs;
        }
      }
    }
    const travel = scrollDistance(delta, elapsed, now);
    const max = document.documentElement.scrollHeight - innerHeight;
    target = Math.max(0, Math.min(max, target + travel));
    if (!frame) frame = requestAnimationFrame(step);
  }, {passive:false});
  for (const event of ['pointerdown', 'keydown', 'resize', 'blur']) {
    window.addEventListener(event, stop);
  }
  reduceMotion.addEventListener('change', stop);
}

// Give the next section a head start, including slides and collapsed samples
// that the browser's own lazy loading can otherwise skip until interaction.
const lookAhead = {rootMargin: Math.max(3200, innerHeight * 5) + 'px 0px'};
function prepareSection(section) {
  for (const image of section.querySelectorAll('img[loading="lazy"]')) {
    image.loading = 'eager';
    image.decode().catch(() => {});
  }
}
const prepareImages = new IntersectionObserver((entries, observer) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    observer.unobserve(entry.target);
    prepareSection(entry.target);
  }
}, lookAhead);
document.querySelectorAll('.case, .services, .imprint').forEach(el => prepareImages.observe(el));
// A shortcut can jump across the entire look-ahead window.
document.querySelectorAll('a[href="#services"], a[href="#studies"]').forEach(link => {
  const prepare = () => prepareSection(select(link.hash));
  link.addEventListener('pointerenter', prepare, {once:true});
  link.addEventListener('focus', prepare, {once:true});
});

// Project the moving strip onto a shallow wave. Keep the actual buttons in
// place underneath for focus, clicks, captions and the lightbox transition.
function mountPrintCurve(stage) {
  const canvas = document.createElement('canvas');
  canvas.className = 'print-curve';
  canvas.setAttribute('aria-hidden','true');
  canvas.hidden = true;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  stage.append(canvas);
  let scale, width, height, bend, crest;
  function resize(w,h) {
    scale = Math.min(devicePixelRatio,2,2400/w);
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    width = canvas.width;
    height = canvas.height;
  }
  function begin(amount, phase) {
    const moving = Math.abs(amount) > .004;
    const hidden = !moving;
    if (canvas.hidden !== hidden) {
      canvas.hidden = hidden;
      stage.classList.toggle('curving',moving);
    }
    if (!moving) return;
    bend = amount;
    crest = .5 + .24 * Math.sin(phase);
    ctx.clearRect(0,0,width,height);
  }
  function draw(print,x) {
    const img = print.image;
    if (canvas.hidden || !img.naturalWidth) return;
    const left = Math.round(x * scale);
    const w = Math.round(print.width * scale);
    const h = print.height * scale;
    const radius = print.radius * scale;
    // Sample narrow vertical bands. Neighbouring pieces share the same
    // curve at each x, even as the carousel crosses its loop boundary.
    const band = Math.max(1,Math.round(width / 720));
    const strength = Math.abs(bend);
    for (let i = Math.max(0,-left); i < w && left+i < width; i += band) {
      const span = Math.min(band,w-i);
      const mid = i + span/2;
      const u = (left + mid)/width;
      // Compress the outer bands inward. The crest stays at the print's
      // resting height, and every column samples its original source pixels.
      const wave = Math.cos((u - crest) * 4.4);
      const rise = 1 - strength * (1 - wave) * .085;
      const r = Math.max(0,radius - Math.min(mid,w-mid));
      const inset = radius - Math.sqrt(radius*radius - r*r);
      ctx.drawImage(img,i/w * img.naturalWidth,inset/h * img.naturalHeight,
        span/w * img.naturalWidth,(1 - 2*inset/h) * img.naturalHeight,
        left+i,(height - (h - 2*inset)*rise)/2,span,(h - 2*inset)*rise);
    }
  }
  return {resize,begin,draw};
}

function mountPrints() {
  const exhibit = select('.exhibit');
  const stage = select('.print-stage');
  const curve = mountPrintCurve(stage);
  const play = select('.work-play');
  const slider = select('.timeline');
  const head = select('.playhead');
  const seconds = select('.seconds');
  const keys = select('.keyframes');
  const count = artwork.length;
  const wrap = n => (n % count + count) % count;
  const clamp = n => Math.min(1, Math.max(0, n));
  const smooth = n => clamp(n) ** 2 * (3 - 2 * clamp(n));
  const duration = count * 3200;
  // The playhead and prints use the same fraction of one complete loop.
  const distance = delta => delta - Math.round(delta);
  let travel = 0, decay = 120, bend = 0, lastFrame = 0, lastPosition = 0, phase = 0;
  let position = 0, lastPlay = null, scrubbing = null, slide = null;
  slider.setAttribute('aria-valuemax', count);
  for (let ms = 0; ms < duration; ms += 1000) {
    const tick = document.createElement('span');
    tick.style.left = (ms / duration * 100) + '%';
    if (ms % 5000 === 0) tick.textContent = ms / 1000 + 's';
    seconds.append(tick);
  }
  artwork.forEach(({description}, i) => {
    const key = document.createElement('span');
    key.dataset.index = i;
    key.title = description;
    keys.append(key);
  });

  let width, gap, length = 0, active = -1, request = 0;
  let visible = false, paused = false, keyboardFocus = false, drag = null, moved = false;
  let dirty = true, layoutDirty = true;
  const prints = artwork.map(({src,title,description}, i) => {
    const button = document.createElement('button');
    button.dataset.artTitle = title;
    button.hidden = true;
    button.tabIndex = -1;
    button.setAttribute('aria-haspopup','dialog');
    button.setAttribute('aria-label', description);
    const image = new Image();
    image.alt = '';
    image.draggable = false;
    image.decoding = 'async';
    const print = {button, image, aspect:1};
    image.onerror = () => {
      // Don't stall playback if even the original is unavailable.
      image.onerror = schedule;
      image.src = src;
    };
    image.onload = () => {
      print.aspect = image.naturalWidth / image.naturalHeight;
      layoutDirty = true;
      schedule();
    };
    button.append(image);
    button.onclick = event => {
      if (event.detail && moved) return;
      openGallery(i,button);
    };
    stage.append(button);
    return print;
  });

  // The opening frame straddles both ends of the loop. Fetch it before scrolling.
  function loadPrint(i, priority) {
    const {image} = prints[i];
    if (image.hasAttribute('src')) return;
    image.fetchPriority = priority;
    image.src = artwork[i].preview;
  }
  for (const offset of [0, 1, -1, 2, -2]) {
    loadPrint(wrap(offset), offset === 0 ? 'high' : 'auto');
  }

  function centeredPrint() {
    // Include half the gap on either side of each print.
    return prints.findIndex(print =>
      Math.abs(distance(print.center - position)) * length <= (print.width + gap) / 2 + .001);
  }

  function measure() {
    // Keep the centre anchored when previews finish loading or the viewport changes.
    const anchor = length ? prints[centeredPrint()] : null;
    const offset = anchor ? distance(position - anchor.center) * length / anchor.width : 0;
    width = stage.clientWidth;
    curve?.resize(width,stage.clientHeight);
    const mobile = width <= 760;
    const height = stage.clientHeight * (mobile ? .75 : .78);
    const radius = parseFloat(getComputedStyle(prints[0].button).borderTopLeftRadius);
    gap = width * (mobile ? .035 : .017);
    length = 0;
    for (const print of prints) {
      print.height = height;
      print.width = height * print.aspect;
      print.radius = Math.min(radius, print.width/2, height/2);
      print.button.style.width = print.width + 'px';
      print.button.style.height = height + 'px';
      print.center = length + print.width / 2;
      length += print.width + gap;
    }
    // A panorama occupies more time than a poster at a constant pixel speed.
    const origin = prints[0].center;
    prints.forEach((print, i) => {
      print.center = (print.center - origin) / length;
      const key = keys.children[i];
      key.style.left = print.center * 100 + '%';
      key.style.width = (print.width + gap) / length * 100 + '%';
    });
    if (anchor) seek(anchor.center + offset * anchor.width / length);
    lastPosition = position;
    layoutDirty = false;
    dirty = true;
  }

  function draw() {
    const index = centeredPrint();
    const followFocus = index !== active && keyboardFocus && stage.contains(document.activeElement);
    if (index !== active) {
      keys.children[active]?.classList.remove('selected');
      active = index;
      keys.children[index].classList.add('selected');
      slider.setAttribute('aria-valuenow', index + 1);
      const {name, description} = artwork[index];
      slider.setAttribute('aria-valuetext', `${index + 1} of ${count}, ${name}, ${description}`);
    }
    curve?.begin(bend,phase);
    let hovered;
    for (const print of prints) {
      const x = width / 2 + distance(print.center - position) * length - print.width / 2;
      const outside = x + print.width < -gap || x > width + gap;
      const button = print.button;
      if (button.hidden !== outside) button.hidden = outside;
      const tabIndex = print === prints[index] ? 0 : -1;
      if (button.tabIndex !== tabIndex) button.tabIndex = tabIndex;
      if (pointerX >= x && pointerX < x + print.width) hovered = button.dataset.artTitle;
      if (!outside) {
        button.style.transform = 'translateX(' + x + 'px)';
        curve?.draw(print,x);
      }
    }
    if (pointerX != null) showTitle(hovered);
    if (followFocus) prints[index].button.focus({preventScroll:true});
  }

  function seek(fraction) {
    position = fraction - Math.floor(fraction);
    head.style.transform = 'translateX(' + position * 100 + '%)';
    dirty = true;
  }

  function schedule() {
    if (!request && visible && !viewer.open && !document.hidden) request = requestAnimationFrame(tick);
  }
  function tick(now) {
    request = 0;
    if (!visible || viewer.open || document.hidden) {
      lastPlay = null;
      return;
    }
    if (layoutDirty) measure();
    const dt = Math.min(48, Math.max(1, now - (lastFrame || now-16)));
    lastFrame = now;
    const playing = !paused && !reduceMotion.matches && !drag && !scrubbing && !keyboardFocus && !travel
      && prints[centeredPrint()].image.complete;
    const autoplay = playing && !slide;
    if (slide) {
      const progress = clamp((now - slide.start) / slide.duration);
      const eased = smooth(progress);
      seek(progress === 1 && slide.index != null ? prints[slide.index].center : slide.from + slide.delta * eased);
      if (progress === 1) slide = null;
    } else if (travel) {
      // Exponential friction in real time, independent of event or display rate.
      const delta = travel * (1 - Math.exp(-dt / decay));
      seek(position + delta / length);
      travel -= delta;
      if (Math.abs(travel) < .7) travel = 0;
    } else if (playing) {
      seek(position + (now - (lastPlay ?? now)) / duration);
    }
    lastPlay = playing && !slide ? now : null;
    const displacement = distance(position - lastPosition) * length;
    lastPosition = position;
    if (curve && !reduceMotion.matches) {
      // Autoplay stays flat. A flick bends the strip in proportion to speed.
      const speed = autoplay ? 0 : Math.abs(displacement) / dt;
      const previousBend = bend;
      const excess = Math.max(0,speed - Math.max(.28,length/duration + .02));
      const target = Math.sign(displacement) * Math.tanh(excess / (width * .00165));
      const response = Math.abs(target) > Math.abs(bend) ? 54 : 115;
      bend += (target - bend) * (1 - Math.exp(-dt / response));
      if (!target && Math.abs(bend) < .004) bend = 0;
      phase += displacement / width * 2.6;
      if (bend || previousBend) dirty = true;
    }
    if (dirty) {
      draw();
      dirty = false;
    }
    if (playing || slide || travel || bend) schedule();
  }
  function goTo(index) {
    travel = 0;
    // Take the short route through the join between the last and first images.
    index = wrap(index);
    const target = prints[index].center;
    const delta = distance(target - position);
    if (reduceMotion.matches || Math.abs(delta) < .0001) {
      slide = null;
      seek(target);
    } else {
      slide = {from:position, delta, index, start:performance.now(),
        duration:Math.min(1200, 340 + 200 * count * Math.abs(delta))};
    }
    lastPlay = null;
    schedule();
  }
  function step(delta) {
    goTo((slide?.index ?? centeredPrint()) + delta);
  }

  function scrub(event) {
    slide = null;
    const rect = slider.getBoundingClientRect();
    const fraction = clamp((event.clientX - rect.left) / rect.width);
    seek(Math.min(fraction, 1 - Number.EPSILON));
    schedule();
  }
  slider.onpointerdown = event => {
    if (!event.isPrimary || event.button !== 0) return;
    travel = 0;
    slider.setPointerCapture(event.pointerId);
    scrubbing = {x:event.clientX, time:event.timeStamp, speed:0};
    lastPlay = null;
    if (event.target.dataset.index !== undefined) {
      goTo(Number(event.target.dataset.index));
    } else scrub(event);
  };
  slider.onpointermove = event => {
    if (!scrubbing || !slider.hasPointerCapture(event.pointerId)) return;
    const elapsed = Math.max(1,event.timeStamp - scrubbing.time);
    const speed = (event.clientX - scrubbing.x) / elapsed;
    scrubbing = {x:event.clientX,time:event.timeStamp,speed:speed*.65 + scrubbing.speed*.35};
    scrub(event);
  };
  slider.onpointerup = slider.onpointercancel = slider.onlostpointercapture = event => {
    if (!scrubbing) return;
    // A quick flick carries through the ruler. A slow drag or a held
    // playhead remains frame-accurate, and never rolls past either end.
    if (event.type === 'pointerup' && !reduceMotion.matches &&
        event.timeStamp - scrubbing.time < 65 && Math.abs(scrubbing.speed) > .55) {
      decay = 145;
      const carry = Math.min(.08,Math.max(-.08,scrubbing.speed * .05));
      travel = (clamp(position + carry) - position) * length;
    }
    scrubbing = null;
    schedule();
  };
  play.onclick = () => {
    travel = 0;
    paused = !paused;
    play.classList.toggle('paused', paused);
    play.setAttribute('aria-label',paused ? 'Play gallery' : 'Pause gallery');
    lastPlay = null;
    schedule();
  };
  // Returning from the popup with Escape preserves the prior playback state.
  exhibit.addEventListener('focusin',event=>{
    if (!viewer.contains(event.relatedTarget)) {
      keyboardFocus = event.target !== play && event.target.matches(':focus-visible');
    }
  });
  exhibit.addEventListener('focusout',event=>{
    if (!viewer.contains(event.relatedTarget)) keyboardFocus = false;
    schedule();
  });
  exhibit.addEventListener('keydown',event=>{
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    let delta = {ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[event.key];
    if (event.target === slider) {
      if (event.key === 'ArrowUp') delta = 1;
      if (event.key === 'ArrowDown') delta = -1;
      if (event.key === 'Home' || event.key === 'End') {
        event.preventDefault();
        goTo(event.key === 'Home' ? 0 : count - 1);
        return;
      }
    }
    if (delta === undefined) return;
    event.preventDefault();
    step(delta);
    if (stage.contains(event.target)) keyboardFocus = true;
  });
  const cursor = document.createElement('div');
  cursor.className = 'art-cursor';
  cursor.setAttribute('aria-hidden','true');
  cursor.hidden = true;
  document.body.append(cursor);
  let pointerX;
  function showTitle(title) {
    if (cursor.hidden !== !title) cursor.hidden = !title;
    if (title && cursor.textContent !== title) cursor.textContent = title;
  }
  function hideCursor() {
    pointerX = undefined;
    cursor.hidden = true;
  }
  function follow(event) {
    if (event.pointerType !== 'mouse' || event.buttons) return hideCursor();
    const bounds = stage.getBoundingClientRect();
    const dy = Math.abs(event.clientY - bounds.top - bounds.height / 2);
    if (dy > bounds.height * (width <= 760 ? .375 : .39)) return hideCursor();
    pointerX = event.clientX - bounds.left;
    showTitle(event.target.dataset.artTitle);
    cursor.style.transform = 'translate3d(' + event.clientX + 'px,' + event.clientY + 'px,0)';
    cursor.classList.toggle('flip', event.clientX > innerWidth - 240);
    cursor.classList.toggle('above', event.clientY > innerHeight - 65);
  }

  for (const type of ['pointerover','pointermove','pointerup']) stage.addEventListener(type,follow);
  for (const type of ['pointerleave','pointercancel','pointerdown','click']) stage.addEventListener(type,hideCursor);
  window.addEventListener('blur',hideCursor);
  stage.addEventListener('pointerdown',event=>{
    if (!event.isPrimary || event.button !== 0) return;
    event.target.setPointerCapture(event.pointerId);
    slide = null;
    lastPlay = null;
    travel = 0;
    drag = {x:event.clientX,start:position,id:event.pointerId,dx:0,time:event.timeStamp,speed:0};
    moved = false;
  });
  stage.addEventListener('pointermove',event=>{
    if (!drag || drag.id !== event.pointerId) return;
    const dx = drag.x-event.clientX;
    if (!moved && Math.abs(dx)<6) return;
    const elapsed = Math.max(1,event.timeStamp - drag.time);
    const speed = (dx - drag.dx) / elapsed;
    drag.speed = moved ? speed + (drag.speed - speed) * Math.exp(-elapsed / 32) : speed;
    drag.dx = dx;
    drag.time = event.timeStamp;
    moved = true;
    stage.classList.add('dragging');
    seek(drag.start + dx / length);
    schedule();
  });
  function release(event) {
    if (!drag || drag.id !== event.pointerId) return;
    const {speed, time:sampleTime} = drag;
    const flick = event.type === 'pointerup' && event.timeStamp - sampleTime < 80 && !reduceMotion.matches;
    drag = null;
    lastPlay = null;
    stage.classList.remove('dragging');
    if (moved && flick && Math.abs(speed) > .1) {
      const maximum = width * .005;
      decay = 260;
      travel = Math.max(-maximum,Math.min(maximum,speed)) * decay;
    }
    schedule();
  }
  stage.onpointerup = stage.onpointercancel = stage.onlostpointercapture = release;
  stage.addEventListener('wheel',event=>{
    if (event.ctrlKey || event.metaKey || drag || scrubbing ||
        (!event.shiftKey && Math.abs(event.deltaY)>=Math.abs(event.deltaX))) return;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? width : 1;
    const delta = (event.deltaX || event.deltaY) * unit;
    if (!delta) return;
    event.preventDefault();
    slide = null;
    lastPlay = null;
    if (reduceMotion.matches) {
      seek(position + delta / length);
    } else {
      decay = 115;
      if (travel * delta < 0) travel *= .15;
      travel = Math.min(width,Math.max(-width,travel + delta * 1.35));
    }
    schedule();
  },{passive:false});
  new ResizeObserver(() => { layoutDirty = true; schedule(); }).observe(stage);
  function resume() {
    lastPlay = null;
    schedule();
  }
  document.addEventListener('visibilitychange',resume);
  viewer.addEventListener('close',resume);
  function preference() {
    play.hidden = reduceMotion.matches;
    travel = bend = 0;
    dirty = true;
    slide = null;
    resume();
  }
  reduceMotion.addEventListener('change',preference);
  preference();
  measure();
  draw();
  new IntersectionObserver(([entry], observer)=>{
    if (!entry.isIntersecting) return;
    prints.forEach((_, i) => loadPrint(i, 'low'));
    observer.disconnect();
  }, lookAhead).observe(exhibit);
  new IntersectionObserver(([entry])=>{
    visible = entry.isIntersecting;
    if (visible) resume();
    else {
      travel = bend = lastFrame = 0;
      dirty = true;
    }
  }).observe(exhibit);
}
mountPrints();

const reader = select('#case-reader');
const pages = reader.querySelector('.reader-pages');
const closeStudy = reader.querySelector('.reader-close');
let opener;

// Keep the tapped detail in place while changing the scale of a spread.
function zoomSpread(button, event) {
  const frame = button.parentElement;
  const image = button.firstElementChild;
  const before = button.getBoundingClientRect();
  const x = event.detail ? event.clientX : reader.clientWidth / 2;
  const y = event.detail ? event.clientY : Math.max(before.top, reader.clientHeight / 2);
  const enlarged = button.getAttribute('aria-pressed') !== 'true';
  button.setAttribute('aria-pressed', enlarged);
  if (enlarged) image.src = 'assets/studies/' + image.dataset.file + '.webp';
  const after = button.getBoundingClientRect();
  frame.scrollLeft += after.left + (x - before.left) * after.width / before.width - x;
  reader.scrollTop += after.top + (y - before.top) * after.height / before.height - y;
}

function openStudy(link, front) {
  const id = link.dataset.study;
  const content = select('#' + id + '-story').content.cloneNode(true);
  const compact = matchMedia('(max-width:760px)').matches;
  const study = link.closest('.case');
  content.querySelectorAll('img').forEach((image, i) => {
    const frame = document.createElement('div');
    const button = document.createElement('button');
    frame.className = 'spread';
    button.type = 'button';
    button.setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-label', 'Zoom artwork. ' + image.alt);
    button.onclick = event => zoomSpread(button, event);
    image.replaceWith(frame);
    frame.append(button);
    button.append(image);
    // Show the cached first card while the full opening spread is in flight.
    if (i === 0) {
      frame.style.backgroundImage = 'url("' + study.querySelector('.cover img').src + '")';
      image.onload = () => frame.style.removeProperty('background-image');
    }
    image.draggable = false;
    image.loading = i === 0 ? 'eager' : 'lazy';
    image.decoding = 'async';
    image.src = 'assets/studies/' + (compact ? 'compact/' : '') + image.dataset.file + '.webp';
  });

  opener = link;
  const rect = front.getBoundingClientRect();
  reader.querySelector('h2').textContent = study.querySelector('h3').textContent;
  reader.dataset.study = id;
  reader.querySelector('.reader-index').textContent = study.querySelector('.discipline span').textContent;
  pages.replaceChildren(content);
  reader.showModal();
  reader.scrollTop = 0;
  updateReadingProgress();
  if (reduceMotion.matches) return;

  // Unfold the current card into the reader, even if the stack is mid-cycle.
  const scale = rect.width / reader.clientWidth;
  const motion = {duration:480, easing:'cubic-bezier(.2,.8,.2,1)'};
  reader.animate([
    {transform:'translate(' + rect.left + 'px,' + rect.top + 'px) scale(' + scale + ')',
      clipPath:'inset(0 0 ' + Math.max(0,reader.clientHeight - rect.height / scale) + 'px 0 round 12px)'},
    {transform:'none',clipPath:'inset(0 0 0 0 round 0px)'}
  ],motion);
  const cover = new Image();
  cover.alt = '';
  cover.src = front.src;
  cover.className = 'opening-card';
  reader.append(cover);
  cover.animate([{opacity:1},{opacity:0}],motion).onfinish = () => cover.remove();
}

function updateReadingProgress() {
  const range = reader.scrollHeight - reader.clientHeight;
  reader.style.setProperty('--read', range > 0 ? Math.min(1, Math.max(0,reader.scrollTop / range)) : 0);
}
reader.addEventListener('scroll', updateReadingProgress);
new ResizeObserver(updateReadingProgress).observe(pages);
closeStudy.onclick = () => reader.close();
reader.addEventListener('close', () => {
  reader.querySelector('.opening-card')?.remove();
  pages.replaceChildren();
  opener.focus({preventScroll:true});
});

function mountCase(study) {
  const views = study.querySelector('.views');
  const [play, prev, next] = views.querySelectorAll('button');
  const caption = views.querySelector('span');
  const cover = study.querySelector('.cover');
  const images = [...cover.querySelectorAll('img')];
  let current = 0, visible = false, paused = false, timer, start;

  // Pin the first project only once the bottom of its controls is in view.
  if (study.matches(':first-of-type')) {
    new ResizeObserver(() => {
      study.style.setProperty('--case-height', study.offsetHeight + 'px');
    }).observe(study);
  }

  const marks = images.map((image, index) => {
    const mark = document.createElement('button');
    mark.className = 'view-mark';
    mark.setAttribute('aria-label', image.dataset.view);
    mark.setAttribute('aria-controls', cover.id);
    mark.setAttribute('aria-current', index === current);
    mark.onclick = () => move(index - current);
    views.append(mark);
    return mark;
  });

  // A manual selection gets a full turn before the next automatic swap.
  function schedule() {
    clearTimeout(timer);
    if (canPlay()) timer = setTimeout(() => {
      if (canPlay()) move(1);
    }, 3600);
  }
  function canPlay() {
    return visible && !paused && !start && !reader.open && !document.hidden && !reduceMotion.matches;
  }

  function move(step, pull = 0) {
    const index = (current + step + images.length) % images.length;
    if (index !== current) {
      const front = images[current];
      front.style.setProperty('--release', pull);
      front.style.setProperty('--side', Math.sign(pull) || 1);
      images.forEach((image, i) => {
        image.classList.toggle('leaving', i === current && !reduceMotion.matches);
        image.dataset.depth = (i - index + images.length) % images.length;
        image.setAttribute('aria-hidden', i !== index);
        marks[i].setAttribute('aria-current', i === index);
      });
      current = index;
      caption.textContent = images[current].dataset.view;
    }
    schedule();
  }

  function playback() {
    if (reduceMotion.matches) images.forEach(image => image.classList.remove('leaving'));
    play.setAttribute('aria-label', paused ? 'Play previews' : 'Pause previews');
    play.classList.toggle('paused', paused);
    caption.setAttribute('aria-live', paused || reduceMotion.matches ? 'polite' : 'off');
    schedule();
  }
  caption.textContent = images[current].dataset.view;
  views.hidden = false;
  play.onclick = () => {
    paused = !paused;
    playback();
  };
  prev.onclick = () => move(-1);
  next.onclick = () => move(1);
  playback();
  reduceMotion.addEventListener('change', playback);
  document.addEventListener('visibilitychange', schedule);
  reader.addEventListener('close', schedule);
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .4;
    schedule();
  }, {threshold:.4}).observe(cover);

  study.onkeydown = event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const step = {ArrowLeft:-1, ArrowRight:1}[event.key];
    if (!step) return;
    event.preventDefault();
    move(step);
  };

  // The button covers the whole study. Keep taps, vertical scrolling and the
  // playback buttons native while letting the front card follow a horizontal drag.
  const link = study.querySelector('.case-link');
  link.draggable = false;
  let dragged = false;
  link.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    dragged = false;
    start = {id:event.pointerId, x:event.clientX, y:event.clientY, width:cover.clientWidth};
    clearTimeout(timer);
    link.setPointerCapture(event.pointerId);
  });
  link.addEventListener('pointermove', event => {
    if (start?.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    if (!dragged && (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(event.clientY - start.y) * 1.3)) return;
    dragged = true;
    start.pull = .65 * Math.tanh(dx / (.65 * start.width));
    cover.classList.add('dragging');
    cover.style.setProperty('--pull', start.pull);
  });
  function releaseCard(event) {
    if (start?.id !== event.pointerId) return;
    const {pull, width} = start;
    start = null;
    cover.classList.remove('dragging');
    cover.style.removeProperty('--pull');
    if (dragged && event.type === 'pointerup' && Math.abs(pull) * width > Math.min(72, width * .12)) {
      move(pull < 0 ? 1 : -1, pull);
    } else schedule();
  }
  link.onpointerup = link.onpointercancel = link.onlostpointercapture = releaseCard;
  link.addEventListener('click', event => {
    if (dragged && event.detail) return;
    openStudy(link, images[current]);
  });
}
document.querySelectorAll('.case').forEach(mountCase);

// The moving corner, artwork mask and size readout share one drag path.
// Keep the artwork laid out at its final size throughout the gesture.
function mountSampleDraw(body) {
  const pointer = select('.draft-cursor svg').cloneNode(true);
  const bounds = document.createElement('div');
  bounds.className = 'sample-bounds';
  const sheet = document.createElement('div');
  sheet.className = 'sample-sheet';
  sheet.append(...body.childNodes);
  const box = document.createElement('div');
  box.className = 'sample-selection';
  box.setAttribute('aria-hidden','true');
  const size = document.createElement('span');
  for (let i = 0; i < 4; i++) box.append(document.createElement('i'));
  box.append(pointer,size);
  bounds.append(sheet,box);
  body.append(bounds);

  let frame, start, width, height, skimming;
  const clamp = n => Math.min(1,Math.max(0,n));
  function finish() {
    entrance.disconnect();
    cancelAnimationFrame(frame);
    bounds.classList.remove('drawing');
    sheet.style.removeProperty('clip-path');
  }
  function draw(now) {
    const elapsed = now - start;
    const duration = skimming ? 170 : 490;
    const fade = skimming ? 90 : 240;
    if (elapsed >= duration + fade || reduceMotion.matches) return finish();
    // Press at the origin, lead slightly with the horizontal axis, then release.
    const t = skimming ? clamp(elapsed / duration) : clamp((elapsed - 45) / (duration - 45));
    const y = skimming ? 1 - (1-t)**3 : t*t*(3 - 2*t);
    const x = y + .38*y*(1-y);
    const right = (1-x)*100 + '%';
    const bottom = (1-y)*100 + '%';
    sheet.style.clipPath = `inset(0 ${right} ${bottom} 0)`;
    box.style.inset = `0 ${right} ${bottom} 0`;
    box.style.opacity = clamp((duration + fade - elapsed) / Math.min(150,fade));
    size.hidden = x < .18;
    size.textContent = Math.round(width*x) + ' × ' + Math.round(height*y);
    frame = requestAnimationFrame(draw);
  }
  // Wait for the first preview or a toolbar jump to come into view.
  const entrance = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting || body.inert || reduceMotion.matches) return;
    entrance.disconnect();
    width = bounds.clientWidth;
    height = bounds.clientHeight;
    bounds.classList.add('drawing');
    start = performance.now();
    draw(start);
  });
  reduceMotion.addEventListener('change', finish);
  return (open, skim) => {
    finish();
    if (!open || reduceMotion.matches) return;
    skimming = skim;
    sheet.style.clipPath = 'inset(0 100% 100% 0)';
    entrance.observe(body);
  };
}

// Desktop shares one preview area. Phone rows expand independently so
// opening a later example never pulls its heading out from under a finger.
function mountSamples() {
  const stacked = matchMedia('(max-width: 760px)');
  const samples = select('.samples');
  const buttons = [...document.querySelectorAll('.spine')];
  const pairs = buttons.map(spine => {
    const tool = select(`.toolbox [aria-controls="${spine.getAttribute('aria-controls')}"]`);
    const source = tool.querySelector('svg');
    const slot = spine.querySelector('small');
    slot.replaceChildren(source.cloneNode(true));
    return {tool,source,slot, draw:mountSampleDraw(spine.nextElementSibling)};
  });
  select('.tool-strip').hidden = false;
  let current = buttons[0];
  let start, end;

  // Toolbar jumps and wheel traversal share the same frame, including on
  // short screens where the list has to move to expose the active row.
  function measure() {
    const box = samples.getBoundingClientRect();
    const heading = box.top - samples.closest('.services').getBoundingClientRect().top;
    const room = Math.max(0, innerHeight - box.height);
    const inset = room >= heading ? heading : Math.min(room / 2, innerHeight * .03);
    start = Math.round(box.top + scrollY - inset);
    end = start + Math.max(0, Math.round(box.height - innerHeight));
  }

  function rowPosition(index) {
    return Math.round(start + (end - start) * index / (buttons.length - 1));
  }

  function expand(button, open, skim = false) {
    button.setAttribute('aria-expanded', open);
    button.setAttribute('aria-disabled', open && !stacked.matches);
    button.nextElementSibling.inert = !open;
    const pair = pairs[buttons.indexOf(button)];
    if (pair.tool.getAttribute('aria-pressed') !== String(open)) pair.draw(open, skim);
    pair.tool.setAttribute('aria-pressed', open);
  }

  function openOnly(button, skim = false) {
    buttons.forEach(item => expand(item, item === button, skim));
  }

  function sync() {
    openOnly(stacked.matches ? null : current);
  }

  buttons.forEach((button, index) => {
    const {tool} = pairs[index];
    tool.tabIndex = index ? -1 : 0;
    tool.onfocus = () => pairs.forEach(item => item.tool.tabIndex = item.tool === tool ? 0 : -1);
    tool.onclick = () => {
      current = button;
      // Collapse earlier phone rows before the browser measures the scroll target.
      samples.classList.add('switching');
      openOnly(button);
      button.focus({preventScroll:true});
      const behavior = reduceMotion.matches ? 'instant' : 'smooth';
      if (stacked.matches) button.scrollIntoView({block:'start', behavior});
      else {
        measure();
        window.scrollTo({top:rowPosition(index), behavior});
      }
      samples.classList.remove('switching');
    };
    tool.onkeydown = event => {
      const step = {ArrowRight:1, ArrowLeft:-1}[event.key];
      if (!step) return;
      event.preventDefault();
      pairs[(index + step + pairs.length) % pairs.length].tool.focus({preventScroll:true});
    };
    function preview() {
      if (stacked.matches || current === button) return;
      current = button;
      sync();
    }
    button.addEventListener('pointermove', event => {
      if (event.pointerType === 'mouse') preview();
    });
    button.addEventListener('focus', preview);
    button.addEventListener('click', () => {
      if (!stacked.matches) return preview();
      current = button;
      expand(button, button.getAttribute('aria-expanded') !== 'true');
    });
    button.addEventListener('keydown', event => {
      const actions = {
        ArrowUp:index - 1, ArrowLeft:index - 1, ArrowDown:index + 1, ArrowRight:index + 1,
        Home:0, End:buttons.length - 1
      };
      const next = actions[event.key];
      if (next === undefined) return;
      event.preventDefault();
      buttons[(next + buttons.length) % buttons.length].focus();
    });
  });
  stacked.addEventListener('change', sync);
  sync();
  // Scroll through the same selection as hover, clicks and keyboard navigation.
  function traverse(direction, entering) {
    if (stacked.matches) return null;
    const index = entering
      ? (direction > 0 ? 0 : buttons.length - 1)
      : buttons.indexOf(current) + direction;
    if (!buttons[index]) return null;
    current = buttons[index];
    openOnly(current, !entering);
    return rowPosition(index);
  }
  return {
    pairs, measure, traverse,
    atEdge:direction => current === (direction > 0 ? buttons[buttons.length - 1] : buttons[0]),
    get start() {return start},
    get end() {return end},
    inFrame:margin => !stacked.matches && scrollY >= start - margin && scrollY <= end + margin
  };
}
const services = mountSamples();
mountSmoothScroll(services);

// Throw a copy of each tool to its service, keeping the toolbar usable in transit.
function mountToolMotion(pairs) {
  const strip = select('.tool-strip');
  const samples = select('.samples');
  const flights = new Set();
  let landed;
  function settle() {
    flights.forEach(animation => animation.cancel());
    flights.clear();
    strip.querySelectorAll('.flying-tool').forEach(tile => tile.remove());
    pairs.forEach(({slot}) => slot.style.removeProperty('visibility'));
  }
  // A changed selection or size moves the destination while a tile is in the air.
  new ResizeObserver(settle).observe(strip);
  strip.addEventListener('click', settle);
  samples.addEventListener('focusin', settle);

  return function updateTools(vh) {
    if (reduceMotion.matches) {
      settle();
      landed = undefined;
      return;
    }
    const top = samples.getBoundingClientRect().top;
    const next = top < vh * (landed ? .99 : .95);
    if (landed === next) return;
    const initial = landed === undefined;
    landed = next;
    settle();
    const origin = strip.getBoundingClientRect();
    if (initial || origin.bottom < 0 || origin.top > vh) return;

    const center = el => {
      const rect = el.getBoundingClientRect();
      return [rect.left + rect.width / 2 - origin.left, rect.top + rect.height / 2 - origin.top];
    };
    const paths = pairs.map(({source,slot}) => [center(source), center(slot)]);
    pairs.forEach(({source,slot}, i) => {
      const [[x,y],[endX,endY]] = paths[i];
      const side = 2 * i / (pairs.length - 1) - 1;
      const tile = document.createElement('div');
      tile.className = 'flying-tool';
      tile.setAttribute('aria-hidden','true');
      tile.append(source.cloneNode(true));
      strip.append(tile);
      slot.style.visibility = 'hidden';
      const pose = (left,top,angle,scale) => ({
        transform:`translate(${left}px,${top}px) translate(-50%,-50%) rotate(${angle}deg) scale(${scale})`
      });
      const arc = Math.min(96, (endY-y)*.2, origin.width*.09);
      const midX = Math.max(26, Math.min(origin.width-26, x + (endX-x)*.43 + side*arc));
      const animation = tile.animate([
        pose(x, y, 0, .85),
        pose(midX, (y+endY)/2 - arc, side*38, origin.width < 761 ? .92 : 1.28),
        pose(endX, endY, 0, .8)
      ], {
        duration:700, delay:(next ? i : pairs.length-1-i)*40, fill:'backwards',
        direction:next ? 'normal' : 'reverse', easing:'cubic-bezier(.55,0,.22,1)'
      });
      flights.add(animation);
      animation.onfinish = () => {
        tile.remove();
        flights.delete(animation);
        slot.style.removeProperty('visibility');
      };
    });
  };
}

function studioClock() {
  const time = select('.local-time time');
  const clock = new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'});
  const year = new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Kolkata',year:'numeric'});
  function update() {
    time.dateTime = clock.format();
    time.textContent = time.dateTime + ' IST';
    select('.year').textContent = year.format();
  }
  update();
  setInterval(update, 10000);
}
studioClock();

function mountWorksEye() {
  const eye = select('.works-eye');
  let pointer, visible = false, frame;

  function follow() {
    frame = 0;
    if (!pointer || !visible) return;
    const box = eye.getBoundingClientRect();
    const dx = pointer.clientX - (box.left + box.width / 2);
    const dy = pointer.clientY - (box.top + box.height / 2);
    // Ease into the center at close range. The pupil has 17em of clearance.
    const scale = 15 / Math.max(box.width, Math.hypot(dx, dy));
    eye.style.setProperty('--look-x', dx * scale + 'em');
    eye.style.setProperty('--look-y', dy * scale + 'em');
  }
  function schedule() {
    if (visible && pointer && !frame) frame = requestAnimationFrame(follow);
  }
  function reset() {
    pointer = null;
    eye.style.removeProperty('--look-x');
    eye.style.removeProperty('--look-y');
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    eye.classList.toggle('watching', visible);
    schedule();
  }).observe(eye);
  window.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || reduceMotion.matches) return;
    pointer = event;
    schedule();
  }, {passive:true});
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule);
  document.documentElement.addEventListener('pointerleave', reset);
  window.addEventListener('blur', reset);
  reduceMotion.addEventListener('change', reset);
}
mountWorksEye();

// Measure each letter in the wordmark's own coordinates.
function mountWordmark() {
  const mark = select('.imprint');
  const letters = [...mark.children];
  const widths = letters.map(letter => Number(letter.getAttribute('width')));
  const width = widths.reduce((sum, w) => sum + w, 0);
  function rest() {
    letters.forEach(letter => letter.style.removeProperty('--lift'));
  }
  function highlight(event) {
    if (reduceMotion.matches) return;
    const box = mark.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    let edge = 0;
    letters.forEach((letter, i) => {
      const centre = (edge + widths[i] / 2) / width;
      const distance = (x - centre) / .115;
      letter.style.setProperty('--lift', Math.exp(-distance * distance).toFixed(3));
      edge += widths[i];
    });
  }
  mark.addEventListener('pointerdown', highlight);
  mark.addEventListener('pointermove', highlight);
  mark.addEventListener('pointercancel', rest);
  mark.addEventListener('pointerleave', rest);
  reduceMotion.addEventListener('change', rest);
}
mountWordmark();

// The accessible title stays intact while its two visual halves shuffle.
function mountProcess() {
  const phone = matchMedia('(max-width:760px)');
  const previews = [
    'work/preview/samanvay', 'work/preview/gigsfield-workflow', 'work/preview/charcoal',
    'figma/studio', 'work/saga-cover'
  ];
  const breaks = ['get to','re','sketch','review','refine'];
  const rows = Array.from(document.querySelectorAll('.process li'));
  let active;
  function show(step) {
    if (active === step) return;
    active?.toggle(false);
    active = step;
    active?.toggle(true);
  }
  function shuffle(text) {
    const chars = Array.from(text);
    for (let i = chars.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [chars[i],chars[j]] = [chars[j],chars[i]];
    }
    return chars.join('');
  }

  const steps = rows.map((row, index) => {
    const heading = row.querySelector('h3');
    const copy = row.querySelector('p');
    const name = heading.textContent;
    const left = breaks[index];
    const right = name.slice(left.length).trimStart();
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = name;
    const halves = [left,right].map(text => {
      const half = document.createElement('span');
      half.className = 'step-half';
      half.setAttribute('aria-hidden','true');
      half.textContent = text;
      return half;
    });
    row.classList.toggle('joined',left + right === name);
    const panel = document.createElement('div');
    panel.className = 'step-panel';
    panel.id = 'process-detail-' + index;
    button.setAttribute('aria-controls',panel.id);
    const inner = document.createElement('div');
    const graphic = document.createElement('div');
    graphic.className = 'step-graphic';
    const image = new Image();
    image.alt = '';
    image.loading = 'lazy';
    image.src = 'assets/' + previews[index] + '.webp';
    const pixels = document.createElement('canvas');
    pixels.setAttribute('aria-hidden','true');
    const ctx = pixels.getContext('2d');
    graphic.append(image,pixels);
    inner.append(graphic,copy);
    panel.append(inner);
    let frame;
    function reset() {
      cancelAnimationFrame(frame);
      halves[0].textContent = left;
      halves[1].textContent = right;
      pixels.hidden = true;
    }
    function animate(start) {
      let sample = -1;
      function reveal(now) {
        const elapsed = now - start;
        if (elapsed >= 420 || reduceMotion.matches) return reset();
        if (sample !== Math.floor(elapsed / 47)) {
          sample = Math.floor(elapsed / 47);
          halves[0].textContent = elapsed < 220 ? shuffle(left) : left;
          halves[1].textContent = elapsed < 220 ? shuffle(right) : right;
          if (ctx && image.naturalWidth) {
            // Match the centred cover crop as the thumbnail gains resolution.
            const scale = Math.min(image.naturalWidth / 3,image.naturalHeight / 2);
            pixels.width = 3 * Math.round(3 * 1.58 ** sample);
            pixels.height = pixels.width * 2 / 3;
            ctx.drawImage(image,(image.naturalWidth - 3*scale)/2,(image.naturalHeight - 2*scale)/2,
              3*scale,2*scale,0,0,pixels.width,pixels.height);
            pixels.hidden = false;
          }
        }
        frame = requestAnimationFrame(reveal);
      }
      reveal(start);
    }
    const step = {
      toggle(open) {
        reset();
        row.classList.toggle('expanded',open);
        button.setAttribute('aria-expanded',String(open));
        panel.setAttribute('aria-hidden',String(!open));
        if (open && !reduceMotion.matches) animate(performance.now());
      },
      layout() {
        step.toggle(false);
        if (phone.matches) {
          const details = document.createElement('details');
          details.name = 'process';
          const summary = document.createElement('summary');
          heading.textContent = name;
          summary.append(heading);
          details.append(summary,inner);
          row.replaceChildren(details);
        } else {
          heading.replaceChildren(button);
          row.replaceChildren(heading,halves[0],panel,halves[1]);
        }
      }
    };
    row.addEventListener('pointerenter', event => {
      if (!phone.matches && event.pointerType === 'mouse') show(step);
    });
    row.addEventListener('pointerleave', event => {
      if (event.pointerType === 'mouse' && active === step && !button.matches(':focus-visible')) show(null);
    });
    button.onclick = () => show(active === step ? null : step);
    button.onblur = () => { if (active === step) show(null); };
    button.onkeydown = event => { if (event.key === 'Escape') show(null); };
    return step;
  });
  function sync() {
    show(null);
    steps.forEach(step => step.layout());
  }
  phone.addEventListener('change', sync);
  sync();
}
mountProcess();
prepareImages.observe(select('.process'));

// Trigger the type itself. A testimonial starts well below its card's top edge.
function mountTypeMotion() {
  const passages = [...document.querySelectorAll([
    '.testimonials blockquote', '.bio p', '.case-copy h3', '.case-copy p'
  ].join(','))].filter(el => !el.childElementCount || el.matches('.case-copy p'));

  function splitText(el, byLetter) {
    const text = el.textContent;
    const parts = byLetter ? Array.from(text) : text.split(/(\s+)/);
    let n = 0;
    el.replaceChildren(...parts.map(part => {
      if (!part.trim()) return part;
      const span = document.createElement('span');
      span.textContent = part;
      span.style.setProperty('--step', n++);
      return span;
    }));
    if (byLetter) el.setAttribute('aria-label', text);
  }

  // Shutters cover the natural lines without inserting breaks into the copy.
  function printLines(el) {
    const range = document.createRange();
    range.selectNodeContents(el.firstChild);
    const lines = Array.from(range.getClientRects());
    if (!lines.length) return;
    const height = el.getBoundingClientRect().height / lines.length;
    lines.forEach((line, i) => {
      const shutter = document.createElement('span');
      shutter.setAttribute('aria-hidden', 'true');
      shutter.style.cssText = `top:${i * height}px;height:${height + .5}px;width:${line.width + 2}px;--step:${i}`;
      el.append(shutter);
    });
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const el = entry.target;
      if (!entry.isIntersecting || reduceMotion.matches) {
        el.classList.remove('reading');
        if (el.closest('.bio')) el.querySelectorAll('span').forEach(span => span.remove());
        continue;
      }
      if (el.closest('.bio')) printLines(el);
      el.classList.add('reading');
    }
  });

  function sync() {
    observer.disconnect();
    for (const el of passages) {
      el.classList.remove('reading');
      if (reduceMotion.matches) {
        if (el.childElementCount && !el.matches('.case-copy p')) el.textContent = el.textContent;
        continue;
      }
      if (el.matches('.case h3')) splitText(el, true);
      else if (el.matches('blockquote')) splitText(el, false);
      observer.observe(el);
    }
  }
  reduceMotion.addEventListener('change', sync);
  sync();
}
mountTypeMotion();

function mountCursor(area, cursor) {
  function move(event) {
    if (event.pointerType !== 'mouse') return;
    cursor.style.setProperty('--x', event.clientX + 'px');
    cursor.style.setProperty('--y', event.clientY + 'px');
    if (cursor.hidden) cursor.hidden = false;
  }
  function hide() {
    cursor.hidden = true;
  }
  area.addEventListener('pointerenter', move);
  area.addEventListener('pointermove', move);
  area.addEventListener('pointerleave', hide);
  area.addEventListener('pointercancel', hide);
  window.addEventListener('blur', hide);
}
mountCursor(select('.screen'), select('.film-cursor'));
mountCursor(select('.invitation'), select('.talk-cursor'));

// Cut the first frame along the original grid. Use one video only, switching
// from the assembled poster to the decoder before the full-bleed zoom.
function mountFragments() {
  const cinema = select('.cinema');
  const plane = document.createElement('div');
  plane.className = 'fragments';
  plane.setAttribute('aria-hidden','true');
  plane.hidden = true;
  cinema.append(plane);
  // Left, top, right, bottom (percent), then arrival order.
  const cuts = [
    [0,0,18,36,7], [18,0,53,36,3], [53,0,76,36,5], [76,0,100,21,10],
    [0,36,18,78,4], [18,36,40,100,2], [40,36,76,68,0], [76,21,100,68,6],
    [0,78,18,100,9], [40,68,76,100,1], [76,68,100,100,8]
  ];
  const tiles = cuts.map(([l,t,r,b,order]) => {
    const tile = document.createElement('i');
    const w = r-l, h = b-t;
    tile.style.cssText = `left:${l}%;top:${t}%;width:${w}%;height:${h}%;
      background-size:${10000/w}% ${10000/h}%;
      background-position:${100*l/(100-w)}% ${100*t/(100-h)}%`;
    plane.append(tile);
    const x = (l+r-100)/100, y = (t+b-100)/100;
    return {tile,x,y,order};
  });
  function update(progress) {
    const assembling = progress < 1 && !reduceMotion.matches;
    plane.hidden = !assembling;
    cinema.classList.toggle('assembling',assembling);
    if (!assembling) return;
    for (const {tile,x,y,order} of tiles) {
      const t = Math.min(1, Math.max(0, (progress - order * .034) / .66));
      const d = 1 - t*t*(3-2*t);
      tile.style.opacity = Math.min(1,t*4);
      tile.style.transform = `translate3d(${x*d*55}vw,${(y*42+6)*d}vh,${(order%3 ? 34 : -45)*d}vw)
        rotateY(${x*d*74}deg) rotateX(${-y*d*70}deg) rotateZ(${(order%2 ? -14 : 16)*d}deg)`;
    }
  }
  reduceMotion.addEventListener('change', () => update(1));
  return update;
}

// Only one seek is in flight at a time.
function mountQuoteFilm() {
  const film = select('.principle');
  const video = film.querySelector('video');
  let target = 0;
  function containsTime(ranges, time) {
    for (let i = 0; i < ranges.length; i++) {
      if (ranges.start(i) <= time && time < ranges.end(i)) return true;
    }
    return false;
  }
  function seek() {
    if (reduceMotion.matches) return;
    const time = Math.min(target, video.duration - 1/30);
    // A seekable range may include bytes that haven't arrived yet. Keep normal
    // buffered seeks visible, but clear stale frames across gaps in the download.
    const buffered = video.buffered;
    const available = !video.error && containsTime(buffered, time);
    if (!available) video.classList.remove('frame-ready');
    if (video.error || !containsTime(video.seekable, time)) return;
    // Allow a return to loaded footage to interrupt a stalled network seek.
    if (video.seeking && (!available || containsTime(buffered, video.currentTime))) return;
    if (Math.abs(video.currentTime - time) > 1/60) {
      video.currentTime = time;
    } else if (available && video.readyState >= video.HAVE_CURRENT_DATA) {
      video.classList.add('frame-ready');
    }
  }
  for (const event of ['loadedmetadata', 'loadeddata', 'progress', 'canplay', 'seeked', 'emptied', 'error']) {
    video.addEventListener(event, seek);
  }

  // Stream the first frames while the rest of the shot is downloading.
  const preload = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting || reduceMotion.matches) return;
    preload.disconnect();
    video.preload = 'auto';
    // Pick once so a rotation or resize never downloads a second cut.
    const compact = matchMedia('(max-width:760px), (max-height:540px)').matches;
    video.src = compact || navigator.connection?.saveData ? video.dataset.mobile : video.dataset.src;
    video.load();
  }, {rootMargin:'1800px 0px'});
  // Some local static servers don't support byte ranges.
  video.addEventListener('canplay', async () => {
    if (video.seekable.length && video.seekable.end(0)) return;
    try {
      const response = await fetch(video.src);
      if (!response.ok) return;
      video.src = URL.createObjectURL(await response.blob());
      video.load();
    } catch {
      // The poster remains visible if playback is unavailable.
    }
  }, {once:true});
  function sync() {
    if (reduceMotion.matches) {
      preload.disconnect();
      if (video.readyState) video.currentTime = 0;
    } else if (!video.src) preload.observe(film);
  }
  if (CSS.supports('height','100lvh')) film.classList.add('scrub');
  reduceMotion.addEventListener('change', sync);
  sync();

  return progress => {
    // Swap lines at the silhouette, then cut before the solid cyan tail.
    target = progress < .5 ? 4.24 * progress : 2.12 + (progress - .5) * 2.3;
    seek();
  };
}

function mountScrollMotion() {
  const updateTools = mountToolMotion(services.pairs);
  const updateFilm = mountQuoteFilm();
  // Keep one accessible heading while each glyph travels from the rosette.
  const title = select('#services-title');
  const word = title.firstElementChild;
  title.setAttribute('aria-label', word.textContent);
  word.setAttribute('aria-hidden', 'true');
  const letters = Array.from(word.textContent, (char, i) => {
    const glyph = document.createElement('span');
    glyph.textContent = char;
    glyph.style.setProperty('--index', i);
    return glyph;
  });
  word.replaceChildren(...letters);
  function measureLetters() {
    const centers = letters.map(el => el.offsetLeft + el.offsetWidth / 2);
    letters.forEach((el,i) => el.style.setProperty('--center', centers[i] + 'px'));
  }
  new ResizeObserver(measureLetters).observe(title);
  document.fonts.ready.then(measureLetters);
  const cues = document.querySelectorAll([
    '.staircase',
    '.spine', '#contact-title', '.imprint'
  ].join(','));
  const playing = new Set();
  const entrances = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting || reduceMotion.matches) continue;
      entry.target.classList.add('arrive');
      playing.add(entry.target.closest('section, footer'));
    }
  });
  document.querySelectorAll('.sample, .imprint > *').forEach(el => {
    el.style.setProperty('--order', [...el.parentElement.children].indexOf(el));
  });

  // Measure fixed containers, move only their children. Read the positions
  // together before writing styles, at most once per rendered scroll frame.
  const tracks = [];
  function track(selector, variable, progress, onChange) {
    document.querySelectorAll(selector).forEach(el => tracks.push({el, variable, progress, onChange}));
  }
  const clamp = n => Math.max(0, Math.min(1, n));
  const passage = (box, vh) => 2 * clamp((vh - box.top) / (vh + box.height)) - 1;
  track('.hero', '--exit', box => clamp(-box.top / box.height));
  track('.principle', '--approach', (box, vh) => clamp(1 - box.top / (vh * .84)), mountFragments());
  track('#works-title span', '--ink', (box, vh) =>
    clamp((vh - box.top - Math.min(box.height, vh * .45)) / Math.min(vh * .32, box.height * 1.2)));
  // Finish fading before the video is released from its sticky position.
  const cinema = select('.cinema');
  track('.principle', '--progress', box =>
    clamp(-box.top / Math.max(1,box.height - cinema.offsetHeight)), updateFilm);
  track('.about', '--unfold', (box, vh) => clamp((vh - box.bottom) / (vh * .48)));
  track('.cover', '--stack', (box, vh) =>
    clamp((box.top - vh + box.height * .4) / (box.height * .7)));
  track('.services h2', '--turn', passage);
  // Reverse along the same path on upward scroll. Finish before the reading area.
  track('#about-title, .process h2, #services-title', '--remaining',
    (box, vh) => 1 - clamp((vh - box.top) / Math.min(vh * .48, box.height + vh * .21)));

  let frame, previousY = window.scrollY;
  function update() {
    frame = 0;
    const vh = window.innerHeight;
    const values = tracks.map(({el, progress}) => progress(el.getBoundingClientRect(), vh, el).toFixed(4));
    updateTools(vh);
    // Whole sections can skip past the viewport on a jump back to the top.
    // Measure their stable boxes instead of the moving text inside them.
    if (window.scrollY < previousY) {
      const below = [...playing].filter(el => el.getBoundingClientRect().top >= vh);
      below.forEach(el => {
        el.querySelectorAll('.arrive').forEach(child => child.classList.remove('arrive'));
        playing.delete(el);
      });
    }
    previousY = window.scrollY;
    tracks.forEach((track, i) => {
      if (track.value === values[i]) return;
      track.value = values[i];
      track.el.style.setProperty(track.variable, track.value);
      track.onChange?.(Number(track.value));
    });
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  const resize = new ResizeObserver(schedule);
  function sync() {
    if (reduceMotion.matches) {
      updateTools();
      entrances.disconnect();
      resize.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
      frame = 0;
      playing.clear();
      cues.forEach(el => el.classList.remove('arrive'));
      tracks.forEach(track => {
        track.el.style.removeProperty(track.variable);
        track.value = undefined;
      });
      return;
    }
    cues.forEach(el => entrances.observe(el));
    resize.observe(document.body);
    window.addEventListener('scroll', schedule, {passive:true});
    window.addEventListener('resize', schedule);
    update();
  }
  reduceMotion.addEventListener('change', sync);
  sync();
}
mountScrollMotion();

// A ring of folded sheets. Rotate each cross-section as it travels around the ring,
// then project the four corners and paint the furthest sheets first.
function mountSculpture() {
  const canvas = select('.sculpture');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const {sin, cos, PI} = Math;
  let phase = 0, tilt = 0, targetTilt = 0;
  let visible = false, frame, last = 0;

  function paint() {
    const pitch = .73 + .17 * sin(phase) + tilt;
    const roll = -.55 + .2 * cos(phase * .6);
    const sheets = [];
    ctx.setTransform(canvas.width / 1000, 0, 0, canvas.height / 1000, canvas.width / 2, canvas.height / 2);
    ctx.clearRect(-500, -500, 1000, 1000);
    for (let i = 0; i < 80; i++) {
      const angle = i * PI / 40 + phase * .16;
      const twist = angle * 1.5 + phase;
      const corners = [[-155,-72],[155,-72],[155,72],[-155,72]].map(([u,v]) => {
        const radius = 291 + u*cos(twist) - v*sin(twist);
        const x = radius * cos(angle);
        const y = radius * sin(angle);
        const z = u*sin(twist) + v*cos(twist);
        const h = y*cos(pitch) - z*sin(pitch);
        const depth = y*sin(pitch) + z*cos(pitch);
        const scale = 1600 / (1600 - depth);
        return [(x*cos(roll)-h*sin(roll))*scale, (x*sin(roll)+h*cos(roll))*scale];
      });
      sheets.push({corners, depth:sin(angle)*sin(pitch), angle});
    }

    sheets.sort((a,b) => a.depth-b.depth);
    for (const {corners,angle} of sheets) {
      const [a,b,c,d] = corners;
      const face = ctx.createLinearGradient((a[0]+d[0])/2, (a[1]+d[1])/2, (b[0]+c[0])/2, (b[1]+c[1])/2);
      const shine = .49 + .29 * sin(angle*3 + phase*2);
      face.addColorStop(0, '#35039f');
      face.addColorStop(shine*.58, '#8843ff');
      face.addColorStop(shine, '#f2eaff');
      face.addColorStop(shine + .095, '#aa87ff');
      face.addColorStop(.88, '#401194');
      face.addColorStop(1, '#160334');
      ctx.beginPath();
      corners.forEach(([x,y]) => ctx.lineTo(x,y));
      ctx.closePath();
      ctx.fillStyle = face;
      ctx.fill();
      ctx.strokeStyle = '#211139';
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.strokeStyle = '#e4d4ff';
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }
  }

  function animate(now) {
    if (now - last >= 30) {
      phase += Math.min(now - last, 60) * .0004;
      last = now;
      tilt += (targetTilt - tilt) * .09;
      paint();
    }
    frame = requestAnimationFrame(animate);
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (!visible || document.hidden) return;
    if (reduceMotion.matches) paint();
    else frame = requestAnimationFrame(animate);
  }
  const invitation = canvas.closest('.invitation');
  invitation.addEventListener('pointermove', event => {
    const rect = canvas.getBoundingClientRect();
    targetTilt = ((event.clientY - rect.top)/rect.height - .5) * .75;
  });
  invitation.addEventListener('pointerleave', () => targetTilt = 0);
  new ResizeObserver(() => {
    canvas.width = canvas.height = Math.min(2000, Math.round(canvas.clientWidth * devicePixelRatio));
    if (visible) paint();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
  reduceMotion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
}
mountSculpture();
