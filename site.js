const collections = [
  {name:'Startup Saga', type:'Digital & print', pieces:[
    ['saga-web','Pixel art landing page for Startup Saga 5'],
    ['saga-testimonials','Testimonials on handheld consoles'],
    ['saga-edition','Startup Saga desktop-inspired website'],
    ['saga-timeline','Event timeline'],
    ['saga-pass','Startup Saga sponsor pass']
  ]},
  {name:'Samanvay', type:'Apparel', pieces:[
    ['samanvay','Classical sculpture collage on a white tee'],
    ['samanvay-2','Earth-toned photographic tee graphic']
  ]},
  {name:'Event posters', type:'Print', pieces:[
    ['saga-poster','Startup Saga 5 festival poster'],
    ['auction','IPL Auction event poster'],
    ['asset-1','Unnati Brand Battle poster with a blue sunburst','assets/asset-1.png'],
    ['asset-2','Unnati Brand Battle poster with illustrations on mint','assets/asset-2.png'],
    ['asset-4','Startup Saga Next Niche poster in red','assets/asset-4.png']
  ]},
  {name:'Sketchbook', type:'Fine art', pieces:[
    ['charcoal','Sketchbook portrait in black'],
    ['paris','A café table overlooking the Eiffel Tower'],
    ['lobster','Watercolour lobster study'],
    ['retriever','Golden retriever portrait']
  ]},
  {name:'Night studies', type:'3D', pieces:[
    ['tower','A tower among trees at night'],
    ['sword','A sword in a misty landscape']
  ]},
  {name:'Interfaces', type:'UI / UX', pieces:[
    ['scrollr-footer','Scrollr web page and waitlist form'],
    ['scrollr','Scrollr landing page'],
    ['phone','Dark phone interface concept']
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
  const onPages = location.hostname.endsWith('.github.io');
  const recipient = select('.email').textContent.trim();
  if (onPages) form.action = 'https://formsubmit.co/ajax/' + recipient;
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
      const fields = onPages
        ? {name, email, request:copy.label, _subject:'Byhselin — ' + copy.label, _url:location.origin + location.pathname}
        : {kind, name, email};
      const response = await fetch(form.action, {
        method:'POST', redirect:'error', signal:controller.signal,
        headers:{'Content-Type':'application/json', Accept:'application/json'},
        body:JSON.stringify(fields)
      });
      const confirmed = onPages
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
  pieces.map(([id,description,original]) => ({
    id, name, description, preview: 'assets/work/preview/' + id + '.webp',
    src: original ?? 'assets/work/' + id + (id === 'tower' ? '.jpg' : '.png')
  }))
);
// Mix media and formats around the loop. Additions to the collections follow automatically.
const sequence = [
  'samanvay','scrollr-footer','saga-edition','asset-1','asset-2','lobster','saga-web',
  'charcoal','auction','phone','saga-pass','retriever','scrollr','asset-4',
  'samanvay-2','saga-timeline','saga-poster','sword','saga-testimonials','paris','tower'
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

function mountPrints() {
  const exhibit = select('.exhibit');
  const stage = select('.print-stage');
  const play = select('.work-play');
  const slider = select('.timeline');
  const head = select('.playhead');
  const seconds = select('.seconds');
  const keys = select('.keyframes');
  const count = artwork.length;
  const wrap = n => (n % count + count) % count;
  const clamp = n => Math.min(1, Math.max(0, n));
  const smooth = n => clamp(n) ** 2 * (3 - 2 * clamp(n));
  const mix = (a, b, t) => a + (b - a) * t;
  const interval = 3200;
  const duration = count * interval;
  let time = 0, lastPlay = null, scrubbing = false, slide = null;
  slider.setAttribute('aria-valuemax', count);
  for (let ms = 0; ms < duration; ms += 1000) {
    const tick = document.createElement('span');
    tick.style.left = (ms / duration * 100) + '%';
    if (ms % 5000 === 0) tick.textContent = ms / 1000 + 's';
    seconds.append(tick);
  }
  artwork.forEach(({description}, i) => {
    const key = document.createElement('span');
    key.style.left = (i / count * 100) + '%';
    key.dataset.time = i * interval;
    key.title = description;
    keys.append(key);
  });

  let width, height, mobile, active = -1, current = 0, request = 0;
  let visible = false, paused = false, keyboardFocus = false, drag = null, moved = false;
  let dirty = true;
  const prints = artwork.map(({id,src,description}, i) => {
    const button = document.createElement('button');
    button.hidden = true;
    button.tabIndex = -1;
    button.setAttribute('aria-haspopup','dialog');
    button.setAttribute('aria-label', description);
    const image = new Image();
    image.alt = '';
    image.draggable = false;
    image.decoding = 'async';
    const print = {button, image, aspect:1, fitPoster:id === 'asset-4'};
    image.onerror = () => {
      // Don't stall playback if even the original is unavailable.
      image.onerror = schedule;
      image.src = src;
    };
    image.onload = () => {
      print.aspect = image.naturalWidth / image.naturalHeight;
      dirty = true;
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

  function measure() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    mobile = width <= 760;
    dirty = true;
    schedule();
  }

  // Keep the timeline stationary while landscape prints show more of their width.
  const mobileHeight = print => {
    if (print.aspect > 1) return height * .75;
    if (print.aspect < .5) return Math.min(height * .96, width * .465 / print.aspect);
    return print.fitPoster ? Math.min(height * .96, width * .94 / print.aspect) : height * .96;
  };
  const mobileWidth = print => mobileHeight(print) * print.aspect;
  const gap = () => width * (mobile ? .035 : .017);
  function centerDistance(i) {
    return (mobileWidth(prints[wrap(i)]) + mobileWidth(prints[wrap(i+1)]) + 2 * gap()) / 2;
  }
  function centeredPrint() {
    if (!mobile) return wrap(Math.round(current));
    // Switch focus when the gap between two unequal prints crosses the viewport centre.
    const i = Math.floor(current);
    const offset = (current - i) * centerDistance(i);
    return wrap(offset > (mobileWidth(prints[wrap(i)]) + gap()) / 2 ? i + 1 : i);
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
    const spacing = gap();
    const tiles = prints.map((print, i) => {
      const slot = i - current - count * Math.round((i - current) / count);
      if (mobile) return {print,slot,w:mobileWidth(print),h:mobileHeight(print)};
      // Keep companion banners at the same height as focus moves between them.
      const adjacent = print.aspect < .5 && prints[wrap(i - Math.sign(slot))].aspect < .5;
      const emphasis = smooth((adjacent ? 2 : 1) - Math.abs(slot));
      const h = height * mix(.54, .87, emphasis);
      const w = Math.min(width * mix(.235, .49, emphasis),h * print.aspect);
      return {print, slot, w, h:mix(h, w / print.aspect, emphasis)};
    }).sort((a,b)=>a.slot-b.slot);
    // Interpolate the two centres as a pair, so unequal formats stay edge-to-edge.
    const center = tiles.findIndex(tile => tile.slot >= 0);
    let cursor = width/2 - tiles[center].w/2 +
      tiles[center].slot * ((tiles[center-1].w + tiles[center].w)/2 + spacing);
    for (let i=0;i<center;i++) cursor -= tiles[i].w + spacing;
    for (const {print,w,h} of tiles) {
      const button = print.button;
      const outside = cursor + w < -spacing || cursor > width + spacing;
      if (button.hidden !== outside) button.hidden = outside;
      const tabIndex = print === prints[index] ? 0 : -1;
      if (button.tabIndex !== tabIndex) button.tabIndex = tabIndex;
      if (!button.hidden) {
        if (print.width !== w) {
          button.style.width = w + 'px';
          print.width = w;
        }
        if (print.height !== h) {
          button.style.height = h + 'px';
          print.height = h;
        }
        button.style.transform = 'translateX(' + cursor + 'px)';
      }
      cursor += w + spacing;
    }
    if (followFocus) prints[index].button.focus({preventScroll:true});
  }

  function moveHead(ms) {
    time = ms;
    head.style.transform = 'translateX(' + (time / duration * 100) + '%)';
  }
  // Each diamond is the instant the corresponding print reaches the centre.
  function seek(ms) {
    moveHead(ms);
    const index = Math.floor(time / interval);
    const phase = time / interval - index;
    const travel = mobile ? (1 - Math.cos(Math.PI * phase)) / 2 : smooth((phase - .68) / .32);
    const position = index + (reduceMotion.matches ? 0 : travel);
    if (current !== position) dirty = true;
    current = position;
  }

  // Measure motion in pixels so a wide panorama coasts at the same speed as a portrait.
  function pan(start, dx) {
    if (mobile) {
      let i = Math.floor(start);
      let offset = dx + (start - i) * centerDistance(i);
      while (offset < 0) offset += centerDistance(--i);
      while (offset >= centerDistance(i)) offset -= centerDistance(i++);
      const fraction = offset / centerDistance(i);
      current = i + fraction;
      moveHead((wrap(i) + Math.acos(1 - 2 * fraction) / Math.PI) * interval);
    } else {
      current = start + dx / (width * .31);
      moveHead(wrap(current) * interval);
    }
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
    const playing = !paused && !reduceMotion.matches && !drag && !scrubbing && !keyboardFocus
      && prints[centeredPrint()].image.complete;
    if (slide) {
      const progress = clamp((now - slide.start) / slide.duration);
      if (slide.coast) {
        pan(slide.from, slide.coast * (1 - (1 - progress) ** 3));
      } else {
        current = mix(slide.from, slide.to, slide.snap ? 1 - (1 - progress) ** 3 : smooth(progress));
        if (slide.snap) moveHead(wrap(current) * interval);
      }
      dirty = true;
      if (progress === 1) slide = null;
    } else if (playing) {
      seek((time + (now - (lastPlay ?? now))) % duration);
    }
    lastPlay = playing && !slide ? now : null;
    if (dirty) {
      draw();
      dirty = false;
    }
    if (playing || slide) schedule();
  }
  function goTo(index, snap = false) {
    // Take the short route through the join between the last and first images.
    const to = index - count * Math.round((index - current) / count);
    const distance = Math.abs(to - current);
    slide = null;
    if (reduceMotion.matches || distance < .001) {
      current = to;
      dirty = true;
    } else {
      slide = {from:current, to, snap, start:performance.now(), duration:Math.min(1200, 340 + 200 * distance)};
    }
    if (!slide || !snap) moveHead(wrap(index) * interval);
    lastPlay = null;
    schedule();
  }
  function step(delta) {
    goTo((slide?.to ?? centeredPrint()) + delta);
  }

  function scrub(event) {
    slide = null;
    const rect = slider.getBoundingClientRect();
    const fraction = clamp((event.clientX - rect.left) / rect.width);
    seek(Math.min(duration - 1, fraction * duration));
    schedule();
  }
  slider.onpointerdown = event => {
    if (!event.isPrimary || event.button !== 0) return;
    slider.setPointerCapture(event.pointerId);
    scrubbing = true;
    lastPlay = null;
    if (event.target.dataset.time !== undefined) {
      goTo(Number(event.target.dataset.time) / interval);
    } else scrub(event);
  };
  slider.onpointermove = event => {
    if (slider.hasPointerCapture(event.pointerId)) scrub(event);
  };
  slider.onlostpointercapture = () => {
    scrubbing = false;
    schedule();
  };
  play.onclick = () => {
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
  stage.addEventListener('pointerdown',event=>{
    if (!event.isPrimary || event.button !== 0) return;
    event.target.setPointerCapture(event.pointerId);
    if (slide?.coast) slide = null;
    lastPlay = null;
    drag = {x:event.clientX,start:current,id:event.pointerId,dx:0,time:event.timeStamp,speed:0};
    moved = false;
  });
  stage.addEventListener('pointermove',event=>{
    if (!drag || drag.id !== event.pointerId) return;
    const dx = drag.x-event.clientX;
    if (!moved && Math.abs(dx)<6) return;
    const elapsed = Math.max(1,event.timeStamp - drag.time);
    const speed = (dx - drag.dx) / elapsed;
    drag.speed = moved ? mix(drag.speed, speed, 1 - Math.exp(-elapsed / 32)) : speed;
    drag.dx = dx;
    drag.time = event.timeStamp;
    moved = true;
    slide = null;
    stage.classList.add('dragging');
    pan(drag.start, dx);
    schedule();
  });
  function release(event) {
    if (!drag || drag.id !== event.pointerId) return;
    const {start, speed, time:sampleTime} = drag;
    const flick = event.type === 'pointerup' && event.timeStamp - sampleTime < 80 && !reduceMotion.matches;
    drag = null;
    lastPlay = null;
    stage.classList.remove('dragging');
    if (moved && mobile && flick && Math.abs(speed) > .1) {
      const velocity = Math.max(-3, Math.min(3, speed));
      const duration = 240 + 135 * Math.abs(velocity);
      slide = {from:current, start:performance.now(), duration, coast:velocity * duration / 3};
    }
    if (moved && !mobile) {
      const change = current - start;
      const step = flick && Math.abs(speed) > .55 ? Math.sign(speed) : Math.abs(change) > .12 ? Math.sign(change) : 0;
      goTo(Math.round(current) + (Math.round(start) === Math.round(current) ? step : 0), true);
    } else schedule();
  }
  stage.onpointerup = stage.onpointercancel = stage.onlostpointercapture = release;
  let lastWheel = 0;
  stage.addEventListener('wheel',event=>{
    if (event.ctrlKey || (!event.shiftKey && Math.abs(event.deltaY)>=Math.abs(event.deltaX))) return;
    event.preventDefault();
    const now = performance.now();
    if (now-lastWheel>180) step(Math.sign(event.deltaX || event.deltaY));
    lastWheel = now;
  },{passive:false});
  new ResizeObserver(measure).observe(stage);
  function resume() {
    lastPlay = null;
    schedule();
  }
  document.addEventListener('visibilitychange',resume);
  viewer.addEventListener('close',resume);
  function preference() {
    play.hidden = reduceMotion.matches;
    slide = null;
    seek(time);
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
  }).observe(exhibit);
}
mountPrints();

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
    return visible && !paused && !start && !document.hidden && !reduceMotion.matches;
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

  // The link covers the whole study. Keep taps, vertical scrolling and the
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
    if (dragged && event.detail) event.preventDefault();
  });
}
document.querySelectorAll('.case').forEach(mountCase);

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
    return {tool,source,slot};
  });
  select('.tool-strip').hidden = false;
  let current = buttons[0];

  function expand(button, open) {
    button.setAttribute('aria-expanded', open);
    button.setAttribute('aria-disabled', open && !stacked.matches);
    button.nextElementSibling.inert = !open;
    pairs[buttons.indexOf(button)].tool.setAttribute('aria-pressed', open);
  }

  function openOnly(button) {
    buttons.forEach(item => expand(item, item === button));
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
      const destination = stacked.matches || samples.offsetHeight > innerHeight ? button : samples;
      destination.scrollIntoView({
        block:stacked.matches ? 'start' : 'center',
        behavior:reduceMotion.matches ? 'instant' : 'smooth'
      });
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
  return pairs;
}
const serviceTools = mountSamples();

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

// Keep each step's original heading and copy when switching layouts.
function mountProcess() {
  const phone = matchMedia('(max-width:760px)');
  const steps = [...document.querySelectorAll('.process li')].map(row => {
    const title = row.querySelector('h3');
    const copy = row.querySelector('p');
    return () => {
      if (!phone.matches) {
        row.replaceChildren(title, copy);
        return;
      }
      const details = document.createElement('details');
      const summary = document.createElement('summary');
      summary.append(title);
      details.append(summary, copy);
      row.replaceChildren(details);
    };
  });
  const sync = () => steps.forEach(update => update());
  phone.addEventListener('change', sync);
  sync();
}
mountProcess();

// Trigger the type itself. A testimonial starts well below its card's top edge.
function mountTypeMotion() {
  const passages = [...document.querySelectorAll([
    '.testimonials blockquote', '.bio p', '.case-copy h3', '.case-copy p',
    '.process h3', '.process p', '.sample-body p'
  ].join(','))].filter(el => !el.childElementCount);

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
        if (el.childElementCount) el.textContent = el.textContent;
        continue;
      }
      if (el.matches('.case h3')) splitText(el, true);
      else if (el.matches('blockquote, .sample-body p')) splitText(el, false);
      observer.observe(el);
    }
  }
  reduceMotion.addEventListener('change', sync);
  sync();
}
mountTypeMotion();

// Only one seek is in flight at a time.
function mountQuoteFilm() {
  const film = select('.principle');
  const video = film.querySelector('video');
  let target = 0;
  function seek() {
    if (reduceMotion.matches || video.seeking || !Number.isFinite(video.duration)
      || !video.seekable.length || !video.seekable.end(0)) return;
    const time = Math.min(target, video.duration - 1/30);
    if (Math.abs(video.currentTime - time) > 1/60) video.currentTime = time;
  }
  video.addEventListener('loadedmetadata', seek);
  video.addEventListener('canplay', seek);
  video.addEventListener('seeked', seek);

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
      // Keep the full-resolution poster under the quotes if loading fails.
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
  const updateTools = mountToolMotion(serviceTools);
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
    '.photo', '.staircase',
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
  // Reveal the title behind the film as it enters, before the pinned zoom.
  track('.principle', '--approach', (box, vh) => clamp(1 - box.top / (vh * .72)));
  // Finish fading before the video is released from its sticky position.
  track('.principle', '--progress', (box, vh, el) =>
    clamp(-box.top / Math.max(1,box.height - el.firstElementChild.offsetHeight)), updateFilm);
  track('.about', '--unfold', (box, vh) => clamp((vh - box.bottom) / (vh * .48)));
  track('.cover', '--stack', (box, vh) =>
    clamp((box.top - vh + box.height * .4) / (box.height * .7)));
  track('.services h2', '--turn', passage);
  // Reverse along the same path on upward scroll. Finish before the reading area.
  track('#about-title, .process h2, #services-title', '--remaining',
    (box, vh) => 1 - clamp((vh - box.top) / Math.min(vh * .48, box.height + vh * .21)));
  track('.process li', '--roll', (box, vh) =>
    Math.pow(1 - clamp((vh - box.top) / Math.min(vh * .21, box.height)), 2));
  track('.identity .proof', '--entry', (box, vh) =>
    Math.pow(1 - clamp((vh - box.top) / Math.min(vh * .45, box.height * .85)), 2));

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
  const control = select('.motion-control');
  let visible = false, paused = false, frame, last = 0;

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
    control.hidden = reduceMotion.matches;
    if (!visible || document.hidden) return;
    if (paused || reduceMotion.matches) paint();
    else frame = requestAnimationFrame(animate);
  }
  control.onclick = () => {
    paused = !paused;
    control.classList.toggle('paused', paused);
    control.setAttribute('aria-label', paused ? 'Play sculpture' : 'Pause sculpture');
    sync();
  };
  canvas.parentElement.addEventListener('pointermove', event => {
    const rect = canvas.getBoundingClientRect();
    targetTilt = ((event.clientY - rect.top)/rect.height - .5) * .75;
  });
  canvas.parentElement.addEventListener('pointerleave', () => targetTilt = 0);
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
