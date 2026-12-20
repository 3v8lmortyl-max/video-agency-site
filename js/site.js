/* Graphicrafts: shared behaviour for every page. No libraries, no CDN. */

/* ------------------------------------------------------------------
   1. Contact details. Fill these in and every button on every page updates.
   whatsapp: number with country code, digits only, e.g. '919876543210'
   email:    e.g. 'hello@graphicrafts.in' (the email button stays hidden while empty)
------------------------------------------------------------------ */
const CONTACT = {
  whatsapp: '',
  email: '',
  behance: '',
  instagram: '',
};

/* ------------------------------------------------------------------
   2. Living wall on the home page. It is empty on purpose: add pieces here and
   they fill the moving columns. Each item: { src: 'assets/img/wall/name.webp', alt: 'What it is, for whom' }
------------------------------------------------------------------ */
const WALL_ASSETS = [];

document.documentElement.classList.add('js');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Contact links */
(() => {
  const wa = CONTACT.whatsapp ? 'https://wa.me/' + CONTACT.whatsapp : null;
  document.querySelectorAll('[data-whatsapp]').forEach(a => {
    if (wa) { a.href = wa; a.target = '_blank'; a.rel = 'noopener'; }
    else if (!a.getAttribute('href') || a.getAttribute('href') === '#') a.href = a.dataset.fallback || '#contact';
  });
  document.querySelectorAll('[data-email]').forEach(a => {
    if (CONTACT.email) { a.href = 'mailto:' + CONTACT.email; a.textContent = CONTACT.email; a.hidden = false; }
    else a.hidden = true;
  });
  ['behance', 'instagram'].forEach(k => document.querySelectorAll('[data-' + k + ']').forEach(a => {
    if (CONTACT[k]) { a.href = CONTACT[k]; a.target = '_blank'; a.rel = 'noopener'; }
  }));
  document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
})();

/* Header: menu on phones, hairline once the page scrolls */
(() => {
  const header = document.querySelector('.site-header');
  const btn = document.querySelector('.menu-btn');
  const links = document.getElementById('nav-links');
  if (btn && links) {
    const set = open => { btn.setAttribute('aria-expanded', String(open)); btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); links.classList.toggle('is-open', open); };
    btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
    links.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  }
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 8);
    onScroll(); addEventListener('scroll', onScroll, { passive: true });
  }
})();

/* Gentle reveal as sections come into view */
(() => {
  const els = document.querySelectorAll('[data-reveal]');
  if (reduceMotion || !('IntersectionObserver' in window)) { els.forEach(el => el.classList.add('is-in')); return; }
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  els.forEach(el => io.observe(el));
  setTimeout(() => els.forEach(el => el.classList.add('is-in')), 4000); // never leave anything hidden
})();

/* Living wall: three slow columns. Blank tiles until WALL_ASSETS has pieces. */
(() => {
  const wall = document.getElementById('wall');
  if (!wall) return;
  const PER_COL = 5;
  for (let c = 0; c < 3; c++) {
    const col = document.createElement('div');
    col.className = 'wall-col';
    const seq = [];
    for (let k = 0; k < PER_COL; k++) seq.push(WALL_ASSETS.length ? WALL_ASSETS[(c * 2 + k) % WALL_ASSETS.length] : null);
    [...seq, ...seq].forEach((item, n) => {
      const tile = document.createElement('div');
      tile.className = 'wall-tile';
      if (item) {
        const img = new Image();
        img.src = item.src; img.alt = n < PER_COL ? (item.alt || '') : ''; img.decoding = 'async'; img.loading = 'lazy';
        tile.appendChild(img);
      }
      col.appendChild(tile);
    });
    wall.appendChild(col);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => {
      wall.querySelectorAll('.wall-col').forEach(col => { col.style.animationPlayState = en.isIntersecting ? 'running' : 'paused'; });
    }).observe(wall);
  }
})();

/* Logofolio: each mark is inked in black, then flooded with its colours, then handed to the next.
   The index on the right follows along; click any name to jump. Pauses off screen and on hover. */
(() => {
  const root = document.querySelector('.lf');
  if (!root) return;
  const items = [...root.querySelectorAll('.lf-list button')];
  const stage = root.querySelector('.lf-stage');
  if (!items.length || !stage) return;
  if (reduceMotion || !Element.prototype.animate) { root.classList.add('is-static'); return; }

  const tilt = stage.querySelector('.lf-tilt');
  const frame = stage.querySelector('.lf-frame');
  const disc = stage.querySelector('.lf-disc');
  const ring = stage.querySelector('.lf-ring');
  const now = stage.querySelector('.lf-now');
  const total = stage.querySelector('.lf-total');
  const capName = stage.querySelector('.lf-caption strong');
  const capCat = stage.querySelector('.lf-caption span');
  const HOLD = 3600;
  const pad = n => String(n).padStart(2, '0');
  if (total) total.textContent = '/ ' + pad(items.length);

  // warm the cache so swaps never flash
  items.forEach(b => { new Image().src = b.dataset.ink; new Image().src = b.dataset.colour; });

  let idx = -1, timer = null, bar = null, visible = false, hovering = false, running = false, startedAt = 0, remaining = HOLD;
  const E_OUT = 'cubic-bezier(.7,0,.84,0)', E_IN = 'cubic-bezier(.16,1,.3,1)', E_WIPE = 'cubic-bezier(.77,0,.18,1)';

  function show(i) {
    const prev = frame.querySelector('.lf-pair');
    if (prev) {
      prev.classList.remove('lf-pair');
      prev.animate([{ opacity: 1, transform: 'none', filter: 'blur(0)' }, { opacity: 0, transform: 'translateY(-26px) scale(.94)', filter: 'blur(8px)' }],
        { duration: 520, easing: E_OUT, fill: 'forwards' }).onfinish = () => prev.remove();
    }
    idx = (i + items.length) % items.length;
    const b = items[idx];
    const pair = document.createElement('div');
    pair.className = 'lf-pair';
    pair.style.cssText = 'position:absolute;inset:0';
    const ink = new Image(); ink.src = b.dataset.ink; ink.alt = '';
    const col = new Image(); col.src = b.dataset.colour; col.alt = b.dataset.name + ' logo, designed by Graphicrafts';
    pair.append(ink, col);
    frame.appendChild(pair);
    const D = prev ? 300 : 0;

    // 1. the black mark is drawn in, left to right
    ink.animate([{ clipPath: 'inset(0 100% 0 0)', transform: 'scale(1.05)' }, { clipPath: 'inset(0 0% 0 0)', transform: 'scale(1)' }],
      { duration: 900, delay: D, easing: E_WIPE, fill: 'both' });
    // 2. colour floods out from the left edge of the mark
    col.animate([{ clipPath: 'circle(0% at 18% 50%)' }, { clipPath: 'circle(150% at 18% 50%)' }],
      { duration: 1100, delay: D + 700, easing: E_IN, fill: 'both' });
    ink.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, delay: D + 1500, fill: 'forwards' });
    // 3. a slow drift while it holds
    pair.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.035)' }], { duration: HOLD + 1200, delay: D, easing: 'ease-out', fill: 'forwards' });
    // the soft disc breathes in, the yellow ring ripples out as the colour lands
    disc.animate([{ transform: 'scale(.82)', opacity: .5 }, { transform: 'scale(1)', opacity: 1 }], { duration: 1300, delay: D, easing: E_IN, fill: 'both' });
    ring.animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1.1)', opacity: .9, offset: .35 }, { transform: 'scale(3.2)', opacity: 0 }],
      { duration: 1500, delay: D + 650, easing: 'cubic-bezier(.2,.7,.1,1)', fill: 'both' });

    // counter rolls to the new number
    const old = now.firstElementChild;
    const nu = document.createElement('span'); nu.textContent = pad(idx + 1); now.appendChild(nu);
    if (old) old.animate([{ transform: 'none' }, { transform: 'translateY(-105%)' }], { duration: 600, easing: E_WIPE, fill: 'forwards' }).onfinish = () => old.remove();
    nu.animate([{ transform: 'translateY(105%)' }, { transform: 'none' }], { duration: 600, easing: E_WIPE, fill: 'both' });

    // caption
    capName.textContent = b.dataset.name; capCat.textContent = b.dataset.cat;
    stage.querySelector('.lf-caption').animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: D + 900, easing: E_IN, fill: 'both' });

    // index
    items.forEach((x, n) => { x.classList.toggle('is-on', n === idx); x.setAttribute('aria-current', n === idx ? 'true' : 'false'); });
    if (matchMedia('(max-width: 900px)').matches) {
      const list = root.querySelector('.lf-list');
      const pad0 = parseFloat(getComputedStyle(list).paddingLeft) || 0;
      list.scrollBy({ left: b.getBoundingClientRect().left - list.getBoundingClientRect().left - pad0, behavior: 'smooth' });
    }
    if (bar) bar.cancel();
    bar = b.querySelector('.bar i').animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: HOLD, easing: 'linear', fill: 'forwards' });
    remaining = HOLD; running = false;
    schedule();
  }

  function schedule() {
    clearTimeout(timer);
    if (!visible || hovering || document.hidden) { pause(); return; }
    if (bar) bar.play();
    running = true;
    startedAt = performance.now();
    timer = setTimeout(() => show(idx + 1), remaining);
  }
  function pause() {
    clearTimeout(timer);
    if (running) remaining = Math.max(400, remaining - (performance.now() - startedAt));
    running = false;
    if (bar) bar.pause();
  }

  items.forEach((b, n) => b.addEventListener('click', () => show(n)));

  stage.addEventListener('pointerenter', () => { hovering = true; pause(); });
  stage.addEventListener('pointerleave', () => { hovering = false; schedule(); tilt.style.transform = ''; });
  document.addEventListener('visibilitychange', () => document.hidden ? pause() : schedule());

  // the mark leans toward the pointer
  if (matchMedia('(pointer: fine)').matches) {
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const loop = () => {
      cx += (tx - cx) * .08; cy += (ty - cy) * .08;
      tilt.style.transform = 'rotateY(' + (cx * 10).toFixed(2) + 'deg) rotateX(' + (-cy * 8).toFixed(2) + 'deg)';
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > .001 ? requestAnimationFrame(loop) : 0;
    };
    stage.addEventListener('pointermove', e => {
      const r = stage.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - .5; ty = (e.clientY - r.top) / r.height - .5;
      if (!raf) raf = requestAnimationFrame(loop);
    });
    stage.addEventListener('pointerleave', () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(loop); });
  }

  new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    if (visible && idx === -1) show(0);
    else if (visible) schedule();
    else pause();
  }, { threshold: .25 }).observe(stage);
})();
