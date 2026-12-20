/* Graphicrafts: shared behaviour for every page. No libraries, no CDN. */

/* ------------------------------------------------------------------
   1. Contact details. Fill these in and every button on every page updates.
   whatsapp: number with country code, digits only, e.g. '919876543210'
   email:    e.g. 'hello@graphicrafts.in' (the email button stays hidden while empty)
------------------------------------------------------------------ */
const CONTACT = {
  whatsapp: '916309868382',
  email: '',
  behance: '',
  instagram: '',
};

/* ------------------------------------------------------------------
   1b. Booking a call ("Start a project"). Times are India Standard Time.
   days:      weekdays you take calls, 0 = Sunday ... 6 = Saturday
   times:     start times, 24-hour 'HH:MM'
   daysAhead: how far ahead people can book
   closed:    dates you are away, 'YYYY-MM-DD'
------------------------------------------------------------------ */
const BOOKING = {
  minutes: 30,
  days: [1, 2, 3, 4, 5, 6],
  times: ['10:30', '11:00', '11:30', '12:00', '12:30', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00'],
  daysAhead: 45,
  closed: [],
};

/* ------------------------------------------------------------------
   2. Living wall on the home page. It is empty on purpose: add pieces here and
   they fill the moving columns. Each item: { src: 'assets/img/wall/name.webp', alt: 'What it is, for whom' }
------------------------------------------------------------------ */
const WALL_ASSETS = [];

document.documentElement.classList.add('js');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Intro: a logo reveal. The g. tile pops in, the name slides out from behind it, the six
   services roll past, and the whole lock-up shrinks onto the logo in the header. Home page
   only, and only on the first page of a visit (the flag is set on every page). Click, a key,
   scrolling or "Skip intro" ends it early. SPEED stretches the whole thing: 1.2 = 20% slower. */
(() => {
  const SPEED = 1;
  const root = document.documentElement;
  const L = document.getElementById('intro');
  try { sessionStorage.setItem('gc-intro', '1'); } catch (e) {}
  if (!root.classList.contains('intro')) { if (L) L.remove(); return; }
  const brand = document.querySelector('.site-header .brand');
  const mark = brand && brand.querySelector('.brand-mark');
  if (!L || !L.animate || !L.getAnimations || !mark) { root.classList.remove('intro', 'intro-mark'); if (L) L.remove(); return; }

  L.style.animation = 'none';
  brand.style.animation = 'none';
  root.classList.add('intro-run');
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollTo(0, 0);

  const $ = q => L.querySelector(q), $$ = q => [...L.querySelectorAll(q)];
  const E = { out: 'cubic-bezier(.2,.8,.2,1)', snap: 'cubic-bezier(.8,0,.2,1)', io: 'cubic-bezier(.7,0,.2,1)' };
  const at = (el, kf, t, dur, ease = E.out, fill = 'both') =>
    el.animate(kf, { duration: dur * SPEED, delay: t * SPEED, easing: ease, fill });
  const lock = $('.intro-lock'), tile = $('.il-mark'), word = $('.il-w');
  const bar = $('.intro-bar'), svc = $('.intro-svc'), col = $('.intro-svc .col');

  let finished = false, exiting = false, landing = false, heroAnims = [];
  const hero = [...document.querySelectorAll('.hero-copy > *')];
  function finish() {
    if (finished) return;
    finished = true;
    ['keydown', 'wheel', 'touchmove'].forEach(e => removeEventListener(e, skip));
    removeEventListener('resize', onResize);
    brand.style.animation = '';
    root.classList.remove('intro-mark');
    requestAnimationFrame(() => {
      root.classList.remove('intro', 'intro-run');
      L.remove();
      document.dispatchEvent(new Event('intro:done'));
    });
  }
  function skip() {
    if (finished || exiting || landing) return;
    exiting = true;
    L.getAnimations({ subtree: true }).forEach(a => a.pause());
    heroAnims.forEach(a => a.cancel());
    root.classList.remove('intro-mark');
    L.style.pointerEvents = 'none';
    hero.forEach((el, i) => el.animate([{ opacity: 0, transform: 'translateY(30px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 120 + i * 70, easing: E.out, fill: 'backwards' }));
    L.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: 'ease-out', fill: 'forwards' }).finished.then(finish, finish);
  }
  L.addEventListener('click', skip);
  addEventListener('keydown', skip);
  addEventListener('wheel', skip, { passive: true });
  addEventListener('touchmove', skip, { passive: true });
  const vw0 = innerWidth;
  const onResize = () => { if (innerWidth !== vw0) skip(); };
  addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', () => { if (document.hidden) skip(); });

  const wait = ms => new Promise(r => setTimeout(r, ms));
  const fonts = document.fonts ? Promise.all(['700 20px "Schibsted Grotesk"', '800 20px "Schibsted Grotesk"', 'italic 500 20px "Cormorant Garamond"']
    .map(f => document.fonts.load(f))).catch(() => {}) : Promise.resolve();
  Promise.race([Promise.all([fonts, wait(250)]), wait(1400)]).then(() => { if (!exiting) play(); });

  function play() {
    // copy the header logo's measurements, then size the lock-up to fit the screen
    const bs = getComputedStyle(brand), ms = getComputedStyle(mark);
    const lm = parseFloat(ms.width) || 34, lf = parseFloat(bs.fontSize) || 20, lg = parseFloat(bs.columnGap) || 10;
    const br = brand.getBoundingClientRect();
    const k = Math.min(4.2, innerWidth * .8 / br.width);
    L.style.setProperty('--k', k);
    L.style.setProperty('--lm', lm + 'px');
    L.style.setProperty('--lf', lf + 'px');
    L.style.setProperty('--lg', lg + 'px');
    const lr = lock.getBoundingClientRect(), tr = tile.getBoundingClientRect();
    const centre = innerWidth / 2 - (tr.left + tr.width / 2);   // start with the tile in the middle

    // 1. the tile pops in with a spring; the g rises, the dot drops in and bounces
    at(tile, [{ transform: 'scale(0) rotate(-14deg)' }, { transform: 'scale(1.12) rotate(4deg)', offset: .5 },
      { transform: 'scale(.97) rotate(-1deg)', offset: .78 }, { transform: 'scale(1) rotate(0deg)' }], 60, 640, 'cubic-bezier(.3,.7,.35,1)');
    at($('.il-g'), [{ opacity: 0, transform: 'translateY(75%)' }, { opacity: 1, transform: 'none' }], 200, 420);
    at($('.il-dot'), [
      { transform: 'translateY(-320%)', easing: 'cubic-bezier(.55,0,.9,.45)' },
      { transform: 'translateY(0)', offset: .5, easing: 'cubic-bezier(.15,.6,.4,1)' },
      { transform: 'translateY(-38%)', offset: .72, easing: 'cubic-bezier(.6,0,.9,.5)' },
      { transform: 'translateY(0)', offset: .88 }, { transform: 'translateY(0)' }], 340, 600, 'linear');

    // 2. the tile moves left and the name slides out from behind it
    at(lock, [{ transform: `translateX(${centre}px)` }, { transform: 'translateX(0)' }], 760, 640, E.io);
    const hide = word.parentNode.offsetWidth + 2;   // fully left of its window, which starts under the tile
    at(word, [{ transform: `translateX(${-hide}px)` }, { transform: 'translateX(0)' }], 800, 700, 'cubic-bezier(.3,0,.1,1)');

    // 3. the six services roll past while a yellow line fills
    const R = 1250, STEP = 150, items = col.children.length;
    at(bar, [{ opacity: 0 }, { opacity: 1 }], R, 240, 'linear');
    at($('.intro-bar i'), [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], R, STEP * (items - 1) + 120, 'cubic-bezier(.45,0,.25,1)');
    at(svc, [{ opacity: 0, transform: 'translateY(.5em)' }, { opacity: 1, transform: 'none' }], R, 300);
    for (let i = 1; i < items; i++)
      at(col, [{ transform: `translateY(${-(i - 1) * 1.3}em)` }, { transform: `translateY(${-i * 1.3}em)` }], R + i * STEP, 130, E.snap, 'forwards');

    // 4. the lock-up shrinks onto the header logo while the page comes up underneath
    const X = R + STEP * (items - 1) + 380;
    at(bar, [{ opacity: 1 }, { opacity: 0 }], X, 180, 'linear', 'forwards');
    at(svc, [{ opacity: 1 }, { opacity: 0 }], X, 180, 'linear', 'forwards');
    at(lock, [{ transform: 'translate(0,0) scale(1)' }, { transform: `translate(${br.left - lr.left}px, ${br.top - lr.top}px) scale(${br.width / lr.width})` }],
      X + 60, 760, 'cubic-bezier(.75,0,.2,1)', 'forwards');
    at(L, [{ backgroundColor: getComputedStyle(L).backgroundColor }, { backgroundColor: 'rgba(255,255,255,0)' }], X + 380, 420, 'linear', 'forwards');
    heroAnims = hero.map((el, i) => at(el, [{ opacity: 0, transform: 'translateY(40px)' }, { opacity: 1, transform: 'none' }], X + 420 + i * 80, 820, E.out, 'backwards'));
    setTimeout(() => { if (!exiting) { landing = true; L.style.pointerEvents = 'none'; } }, (X + 300) * SPEED);
    setTimeout(() => { if (!exiting) finish(); }, (X + 60 + 760 + 20) * SPEED);
  }
})();

/* Contact links */
(() => {
  const wa = CONTACT.whatsapp ? 'https://wa.me/' + CONTACT.whatsapp : null;
  document.querySelectorAll('[data-whatsapp]').forEach(a => {
    if (wa) { a.href = wa; a.target = '_blank'; a.rel = 'noopener'; }
    else if (!a.getAttribute('href') || a.getAttribute('href') === '#') a.href = '#contact';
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

/* How we work: the timeline draws itself once, when the section comes into view.
   The step text is always at full strength; only the line, nodes, icons and highlight move.
   One clock (the line's own animation) drives everything: the dark line and its tip travel
   from node to node, pausing at each; as the line arrives, that step is switched on
   (CSS draws its icon and sets its node) and briefly becomes the current step. */
(() => {
  const root = document.querySelector('[data-process]');
  if (!root) return;
  const line = root.querySelector('.process-line');
  const fill = root.querySelector('.process-fill');
  const tip = root.querySelector('.process-tip');
  const steps = [...root.querySelectorAll('.step')];
  const vertical = () => innerWidth <= 600;
  const icon = () => parseFloat(getComputedStyle(root).getPropertyValue('--icon')) || 52;

  // On phones the rail runs from the first icon's centre to the last one's.
  function layout() {
    if (!vertical()) { line.style.top = line.style.height = ''; return; }
    const c = steps.map(li => li.offsetTop + icon() / 2);
    line.style.top = c[0] + 'px'; line.style.height = (c[c.length - 1] - c[0]) + 'px';
  }
  layout();
  // text reflows when the web fonts arrive and on rotation; keep the rail on the icons
  if ('ResizeObserver' in window) new ResizeObserver(layout).observe(root.querySelector('.steps'));
  else addEventListener('resize', layout);

  if (reduceMotion || !('IntersectionObserver' in window) || !fill.animate) return;   // finished state stays
  root.classList.add('is-ready');

  const TRAVEL = 425, HOLD = 140, LEAD = 150;    // ms per leg, pause at each node, switch a step on just before the line lands (about 2.3s in all)
  const EASE = 'cubic-bezier(.65, 0, .35, 1)';

  function play() {
    layout();
    const v = vertical();
    const len = v ? line.offsetHeight : line.offsetWidth;
    // where each step sits on the line, in px from its start
    const at = v ? steps.map(li => li.offsetTop - steps[0].offsetTop) : steps.map(li => li.offsetLeft + 3.5);
    const legs = v ? at.slice(1) : [...at.slice(1), len];          // across the page the line runs on past the last node
    const keys = [{ t: 0, p: at[0] }], arrive = [0];
    let t = 0;
    for (const p of legs) { t += HOLD; keys.push({ t, p: keys[keys.length - 1].p }); t += TRAVEL; keys.push({ t, p }); arrive.push(t); }
    const total = t, ax = v ? 'Y' : 'X';
    const frames = fn => keys.map(k => ({ offset: k.t / total, transform: fn(k.p), easing: EASE }));
    const run = fill.animate(frames(p => 'scale' + ax + '(' + (p / len).toFixed(4) + ')'), { duration: total, fill: 'forwards' });
    tip.animate(frames(p => v ? 'translateY(' + p + 'px)' : 'translateX(' + p + 'px)'), { duration: total, fill: 'forwards' });
    root.classList.add('is-playing');

    let k = 0;
    const on = i => {
      steps.forEach((li, j) => li.classList.toggle('is-current', j === i));
      steps[i].classList.add('is-on');
    };
    const tick = () => {
      const now = run.currentTime || 0;
      while (k < steps.length && now >= arrive[k] - (k ? LEAD : 0)) on(k++);
      if (now < total) { requestAnimationFrame(tick); return; }
      // settle: the last step rings once, the highlight lifts, and the CSS finished state takes over
      setTimeout(() => steps[steps.length - 1].classList.add('is-ripple'), v ? 440 : 0);   // on phones, once the last icon has drawn
      root.classList.add('is-done');
      fill.getAnimations().forEach(a => a.cancel()); tip.getAnimations().forEach(a => a.cancel());
      setTimeout(() => steps.forEach(li => li.classList.remove('is-current')), 375);
    };
    requestAnimationFrame(tick);
  }

  const io = new IntersectionObserver(([en]) => {
    if (!en.isIntersecting) return;
    io.disconnect();
    play();
  }, { threshold: .2 });
  io.observe(root);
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

/* Clients: the logos sit on curved panels wound around a turning axis, like a ribbon.
   Panels follow the order of the list; a client with no logo file shows its name instead.
   It turns and climbs on its own; drag or flick to spin it.
   Each panel is cut into thin vertical strips laid on a cylinder, which is what makes it bend. */
(() => {
  const root = document.querySelector('.hx');
  if (!root) return;
  const items = [...root.querySelectorAll('.lf-list li')].map(li => ({ src: li.dataset.logo, name: li.dataset.name, cat: li.dataset.cat }));
  const stage = root.querySelector('.hx-stage');
  const spindle = root.querySelector('.hx-spindle');
  if (!items.length || !stage || !spindle || reduceMotion) return;
  root.classList.add('is-3d');

  const N = items.length;
  const PER_TURN = 6;                       // panels per full turn
  const STEP = 360 / PER_TURN;
  const AUTO = 0.2;                         // panels per second when left alone
  const SPIN = 'rotateX(-8deg) rotateZ(-9deg)';        // the ribbon's tilt, as in css/site.css

  let G = {}; // geometry, rebuilt on resize
  let panels = [];
  function build() {
    const small = innerWidth < 900, phone = innerWidth < 600;
    G = phone
      ? { R: 108, W: 124, H: 78, S: 5, DY: 30, PX: 50 }
      : small
      ? { R: 150, W: 150, H: 94, S: 6, DY: 38, PX: 70 }
      : { R: Math.min(340, innerWidth * .24), W: 240, H: 148, S: 7, DY: 58, PX: 110 };   // S: strips per panel
    G.SW = G.W / G.S;                                    // strip width
    G.DPHI = (G.SW / G.R) * 180 / Math.PI;               // degrees each strip turns
    spindle.innerHTML = '';
    panels = items.map(it => {
      const strips = [];
      for (let j = 0; j < G.S; j++) {
        const s = document.createElement('div');
        s.className = 'hx-slice' + (j === 0 ? ' first' : '') + (j === G.S - 1 ? ' last' : '');
        s.style.width = (G.SW + .6) + 'px'; s.style.height = G.H + 'px';
        s.style.marginLeft = (-G.SW / 2) + 'px'; s.style.marginTop = (-G.H / 2) + 'px';
        const f = document.createElement('div');
        f.className = 'hx-face';
        f.style.width = G.W + 'px'; f.style.left = (-j * G.SW) + 'px';
        if (it.src) f.style.backgroundImage = 'url("' + it.src + '")';
        else { f.classList.add('is-word'); f.style.fontSize = (G.H * .19).toFixed(1) + 'px'; f.textContent = it.name; }
        s.appendChild(f); spindle.appendChild(s); strips.push(s);
      }
      return { strips, k: null };
    });
    render(true);
  }

  let pos = 0, vel = AUTO, auto = true, snapTo = null, holdUntil = 0;

  // The strips stay put on the ribbon; each frame only the ribbon as a whole turns and climbs.
  // A panel is moved only when it wraps from one end of the ribbon to the other, out of sight.
  function place(P) {
    for (let j = 0; j < G.S; j++) {
      const a = P.k * STEP + (j - (G.S - 1) / 2) * G.DPHI;
      P.strips[j].style.transform = 'translateY(' + (P.k * G.DY).toFixed(2) + 'px) rotateY(' + a.toFixed(3) + 'deg) translateZ(' + G.R + 'px)';
    }
  }
  function render(all) {
    if (pos > N || pos < 0) {                  // keep the numbers small (about once a minute): redraw every panel once
      const w = Math.floor(pos / N) * N; pos -= w; if (snapTo != null) snapTo -= w;
      all = true;
    }
    spindle.style.transform = SPIN + ' translateY(' + (-pos * G.DY).toFixed(2) + 'px) rotateY(' + (-pos * STEP).toFixed(3) + 'deg)';
    for (let i = 0; i < N; i++) {
      const P = panels[i];
      let rel = ((i - pos) % N + N) % N; if (rel >= N / 2) rel -= N;   // -N/2 .. N/2, 0 = facing us
      const want = pos + rel;                                         // where this panel sits on the ribbon
      if (all || P.k == null || Math.abs(P.k - want) > .5) { P.k = Math.round(want); place(P); }
      const theta = (P.k - pos) * STEP;
      for (let j = 0; j < G.S; j++) {
        const s = P.strips[j];
        const facing = Math.cos((theta + (j - (G.S - 1) / 2) * G.DPHI) * Math.PI / 180);
        const back = facing < 0;
        if (back !== s._back) { s._back = back; s.classList.toggle('is-back', back); }
        const shade = Math.round(Math.max(0, .9 - Math.abs(facing)) * 24) / 80;   // a few steps, so it is rarely rewritten
        if (shade !== s._shade) { s._shade = shade; s.style.setProperty('--shade', shade); }
      }
    }
  }

  // drag with a flick
  let drag = null;
  stage.addEventListener('pointerdown', e => {
    drag = { x: e.clientX, t: performance.now(), v: 0 };
    snapTo = null; stage.classList.add('is-dragging'); stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', e => {
    if (!drag) return;
    const now = performance.now(), dx = e.clientX - drag.x, dt = Math.max(1, now - drag.t);
    pos -= dx / G.PX;
    drag.v = .7 * drag.v + .3 * (-dx / G.PX) / (dt / 1000);
    drag.x = e.clientX; drag.t = now;
  });
  const endDrag = () => {
    if (!drag) return;
    vel = Math.max(-8, Math.min(8, drag.v)); drag = null;
    holdUntil = performance.now() + 900; stage.classList.remove('is-dragging');
  };
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);

  let last = 0, raf = 0, visible = false;
  function tick(t) {
    const dt = Math.min(.05, (t - (last || t)) / 1000); last = t;
    if (!drag) {
      if (snapTo != null) {
        pos += (snapTo - pos) * Math.min(1, dt * 7);
        if (Math.abs(snapTo - pos) < .002) { pos = snapTo; if (auto) snapTo = null; }
        vel = 0;
      } else {
        const target = auto && t > holdUntil ? AUTO : 0;
        vel += (target - vel) * Math.min(1, dt * (Math.abs(vel) > Math.abs(target) ? 2.2 : 1.2));
        pos += vel * dt;
        if (!auto && Math.abs(vel) < .05) snapTo = Math.round(pos);
      }
    }
    render();
    raf = visible && !document.hidden ? requestAnimationFrame(tick) : 0;
  }
  const start = () => { if (!raf && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(tick); } };
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; start(); }, { rootMargin: '100px' }).observe(stage);
  document.addEventListener('visibilitychange', start);
  let rw = innerWidth;
  addEventListener('resize', () => { if (Math.abs(innerWidth - rw) > 40) { rw = innerWidth; build(); } });
  build();
})();

/* Reels: the two side reels slide out from behind the front one the first time
   the stage is seen (unchanged). All three short silent loops play while on
   screen. Swipe, drag, the arrow keys or a tap on a side reel bring another one
   to the front; a tap on the front reel opens it full size with sound. */
(() => {
  const dlg = document.querySelector('.reel-player');
  const pv = dlg && dlg.querySelector('video');
  let opener = null;
  const openPlayer = btn => {
    if (!dlg || !dlg.showModal) return;
    opener = btn;
    pv.src = btn.dataset.reel;
    const r = btn.closest('.reel');
    dlg.setAttribute('aria-label', `The ${r.dataset.topic} reel for ${r.dataset.client}`);
    dlg.showModal();
    pv.play().catch(() => {});
  };
  if (dlg) {
    dlg.querySelector('.reel-close').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', () => {
      pv.pause(); pv.removeAttribute('src'); pv.load();
      if (opener) opener.focus();
    });
  }

  const POS = ['reel--left', 'reel--mid', 'reel--right'];
  document.querySelectorAll('[data-reels]').forEach(stage => {
    const reels = [...stage.querySelectorAll('.reel')];
    const order = POS.map(c => reels.find(r => r.classList.contains(c)));
    const vids = reels.map(r => r.querySelector('video'));

    const place = () => order.forEach((r, i) => {
      r.classList.remove(...POS); r.classList.add(POS[i]);
      r.querySelector('.reel-play').setAttribute('aria-label', i === 1
        ? `Play the ${r.dataset.topic} reel for ${r.dataset.client}, with sound`
        : `Show the ${r.dataset.topic} reel for ${r.dataset.client}`);
    });
    let busyUntil = 0, wrapT, swapT;
    const step = dir => {           // dir 1: the right reel comes forward; -1: the left one
      const now = performance.now();
      if (now < busyUntil) return;
      busyUntil = now + 380;
      const w = dir > 0 ? order.shift() : order.pop();
      dir > 0 ? order.push(w) : order.unshift(w);
      reels.forEach(r => r.classList.remove('is-wrap'));
      w.classList.add('is-wrap');
      clearTimeout(wrapT); wrapT = setTimeout(() => w.classList.remove('is-wrap'), 800);
      // captions and play buttons step aside while the reels move, then fade back in
      stage.classList.add('is-swapping');
      clearTimeout(swapT); swapT = setTimeout(() => stage.classList.remove('is-swapping'), 450);
      place();
    };
    place();

    // Tap: the front reel plays with sound, a side reel comes forward
    let swipedAt = 0;
    stage.addEventListener('click', e => {
      const btn = e.target.closest('.reel-play');
      if (!btn || performance.now() - swipedAt < 350) return;
      const r = btn.closest('.reel');
      if (r.classList.contains('reel--mid')) openPlayer(btn);
      else step(r.classList.contains('reel--right') ? 1 : -1);
    });
    stage.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); step(e.key === 'ArrowRight' ? 1 : -1); }
    });

    // Swipe or drag sideways; the reels follow the finger a little, then settle
    let x0 = null, y0 = 0, dx = 0, sideways = false;
    stage.addEventListener('pointerdown', e => {
      if (e.button) return;
      x0 = e.clientX; y0 = e.clientY; dx = 0; sideways = false;
    });
    stage.addEventListener('pointermove', e => {
      if (x0 === null) return;
      dx = e.clientX - x0;
      if (!sideways && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - y0)) {
        sideways = true; stage.classList.add('is-dragging');
        try { stage.setPointerCapture(e.pointerId); } catch (_) {}
      }
      if (sideways) stage.style.setProperty('--drag', (dx * .35).toFixed(1) + 'px');
    });
    const end = () => {
      if (x0 === null) return;
      x0 = null;
      stage.classList.remove('is-dragging');
      stage.style.setProperty('--drag', '0px');
      if (sideways) {
        swipedAt = performance.now();
        if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
      }
    };
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);

    // The reveal, exactly as before; swaps get their own quicker timing once it has played
    const play = on => vids.forEach(v => { if (on) v.play().catch(() => {}); else v.pause(); });
    if (reduceMotion || !('IntersectionObserver' in window)) { stage.classList.add('is-open', 'is-live'); return; }
    new IntersectionObserver(([en], io) => {
      if (en.isIntersecting) {
        stage.classList.add('is-open'); io.disconnect();
        setTimeout(() => stage.classList.add('is-live'), 1400);
      }
    }, { threshold: .3 }).observe(stage);
    new IntersectionObserver(([en]) => play(en.isIntersecting), { rootMargin: '80px' }).observe(stage);
  });
})();

/* Social posts: the posts start as one deck, fan out like a poker spread, hold
   for a moment, then each card goes back to its own place in the grid. Plays
   once, when the top of the grid is well on screen. */
(() => {
  const g = document.querySelector('[data-trick]');
  if (!g) return;
  const figs = [...g.querySelectorAll('figure')];
  const imgs = figs.map(f => f.querySelector('img'));
  const n = imgs.length;
  const finish = () => { g.classList.add('is-done'); figs.forEach(f => { f.style.zIndex = ''; }); imgs.forEach(i => { i.style.transform = ''; }); };
  if (reduceMotion || !('IntersectionObserver' in window) || !imgs[0].animate) { finish(); return; }

  // Where each post sits in the deck and in the fan, relative to its own place in the grid
  const poses = () => {
    const small = matchMedia('(max-width: 900px)').matches;
    const [step, r, spanF, topF] = small ? [10, .6, 2.75, .28] : [4, 3, 4.55, .22];   // fan angle, pivot depth, width, top room
    const gr = g.getBoundingClientRect();
    // measure from the (never moved) figures, so a post already in the deck still reports its grid place
    const rects = figs.map((f, i) => { const r = f.getBoundingClientRect(); return { left: r.left, top: r.top + imgs[i].offsetTop, width: imgs[i].offsetWidth, height: imgs[i].offsetHeight }; });
    const w = rects[0].width;
    const s = Math.min(1, (Math.min(innerWidth - 16, small ? innerWidth - 16 : gr.width)) / (spanF * w));
    const cw = w * s;
    const cx = gr.left + gr.width / 2, cy = gr.top + topF * cw + cw / 2;   // the deck
    const py = cy + r * cw;                                                // the fan's pivot, below the deck
    return {
      height: (topF + 1.6) * cw,
      list: rects.map((rc, i) => {
        const ox = rc.left + rc.width / 2, oy = rc.top + rc.height / 2;
        const a = (i - (n - 1) / 2) * step, rad = a * Math.PI / 180, off = -i * .45;
        return {
          deck: `translate(${cx - ox + off}px, ${cy - oy + off}px) rotate(0deg) scale(${s})`,
          fan: `translate(${cx + r * cw * Math.sin(rad) - ox}px, ${py - r * cw * Math.cos(rad) - oy}px) rotate(${a}deg) scale(${s})`,
        };
      }),
    };
  };
  const toDeck = () => { const P = poses(); imgs.forEach((im, i) => { im.style.transform = P.list[i].deck; }); return P; };
  figs.forEach((f, i) => { f.style.zIndex = i + 1; });
  let P = toDeck();
  let started = false;
  const onResize = () => { if (!started) P = toDeck(); };
  addEventListener('resize', onResize);
  if (document.fonts) document.fonts.ready.then(onResize);

  const run = () => {
    started = true;
    removeEventListener('resize', onResize);
    P = poses();
    const anims = imgs.map((im, i) => im.animate([
      { transform: P.list[i].deck, offset: 0 },
      { transform: P.list[i].deck, offset: .1, easing: 'cubic-bezier(.22, .8, .16, 1)' },   // a beat as one deck
      { transform: P.list[i].fan, offset: .46 },                                            // the spread
      { transform: P.list[i].fan, offset: .6, easing: 'cubic-bezier(.65, 0, .35, 1)' },     // hold the fan
      { transform: 'translate(0px, 0px) rotate(0deg) scale(1)', offset: 1 },                // back to its place
    ], { duration: 2800, delay: i * 28, fill: 'both' }));
    imgs.forEach(im => { im.style.transform = ''; });
    Promise.all(anims.map(a => a.finished)).then(() => { finish(); anims.forEach(a => a.cancel()); });
  };
  const margin = Math.round(Math.min(P.height + 40, innerHeight * .6));
  new IntersectionObserver(([en], io) => {
    if (en.isIntersecting) { io.disconnect(); run(); }
  }, { rootMargin: `0px 0px -${margin}px 0px` }).observe(g);
})();

/* Branding: the other pieces wait beneath the key visual, then flow out to their
   places like liquid: they stretch along the way, round off at the corners,
   overshoot a touch and settle, then keep flowing gently while on screen. */
(() => {
  const g = document.querySelector('[data-pour]');
  if (!g) return;
  const figs = [...g.querySelectorAll('figure')];
  const imgs = figs.map(f => f.querySelector('img'));
  const finish = () => { g.classList.add('is-done'); imgs.forEach(i => { i.style.transform = ''; }); };
  if (reduceMotion || !('IntersectionObserver' in window) || !imgs[0].animate || figs.length < 2) { finish(); return; }

  // how far each piece is from the key visual (measured on the figures, which never move)
  const offsets = () => {
    const c = r => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
    const o = c(figs[0].getBoundingClientRect());
    return figs.map(f => { const p = c(f.getBoundingClientRect()); return { x: o.x - p.x, y: o.y - p.y }; });
  };
  const under = (d) => `translate(${d.x}px, ${d.y}px) scale(.9, .9) skew(0deg, 0deg)`;
  let D = offsets(), started = false;
  const hide = () => { if (started) return; D = offsets(); imgs.forEach((im, i) => { if (i) im.style.transform = under(D[i]); }); };
  hide();
  figs.forEach((f, i) => { if (i) f.style.zIndex = 10 - i; });
  addEventListener('resize', hide);
  if (document.fonts) document.fonts.ready.then(hide);

  const run = () => {
    started = true; removeEventListener('resize', hide);
    D = offsets();
    const R = '6px';
    const anims = [imgs[0].animate([            // the key visual gives a soft pulse as the others leave
      { transform: 'scale(1)' }, { transform: 'scale(.975)', offset: .3 }, { transform: 'scale(1.012)', offset: .65 }, { transform: 'scale(1)' },
    ], { duration: 1100, easing: 'ease-in-out' })];
    imgs.slice(1).forEach((im, k) => {
      const d = D[k + 1];
      // stretch along the way it travels: sideways on wide screens, downwards on phones
      const side = Math.abs(d.x) >= Math.abs(d.y), dir = (side ? d.x : d.y) > 0 ? -1 : 1;
      const st = (a, b, k) => side ? `scale(${a}, ${b}) skew(${k * dir}deg, 0deg)` : `scale(${b}, ${a}) skew(0deg, ${k * dir * .6}deg)`;
      anims.push(im.animate([
        { transform: `translate(${d.x}px, ${d.y}px) ${st(.9, .9, 0)}`, borderRadius: R, offset: 0 },
        { transform: `translate(${d.x * .42}px, ${d.y * .42}px) ${st(1.1, .9, -7)}`, borderRadius: '46% 54% 42% 58% / 38% 46% 54% 62%', offset: .42 },
        { transform: `translate(${-d.x * .045}px, ${-d.y * .045}px) ${st(.96, 1.04, 2.5)}`, borderRadius: '22px', offset: .74 },
        { transform: `translate(${d.x * .012}px, ${d.y * .012}px) ${st(1.01, .99, -.6)}`, borderRadius: '10px', offset: .88 },
        { transform: `translate(0px, 0px) ${st(1, 1, 0)}`, borderRadius: R, offset: 1 },
      ], { duration: 1500 + k * 120, delay: 120 + k * 130, easing: 'cubic-bezier(.33, .0, .25, 1)', fill: 'both' }));
    });
    imgs.forEach((im, i) => { if (i) im.style.transform = ''; });
    Promise.all(anims.map(a => a.finished)).then(() => { finish(); anims.forEach(a => a.cancel()); flow(); });
  };

  // After the spread the pieces keep flowing: a slow float and wobble, corners gently reshaping.
  // Each piece has its own pace so they never move in step; it all pauses off screen.
  const flow = () => {
    const loops = imgs.map((im, i) => im.animate([
      { transform: 'translate(0px, 0px) scale(1, 1) skew(0deg, 0deg)', borderRadius: '6px' },
      { transform: 'translate(0px, -5px) scale(1.014, .988) skew(.9deg, 0deg)', borderRadius: '9% 5% 11% 4% / 6% 4% 7% 5%', offset: .35 },
      { transform: 'translate(0px, 4px) scale(.99, 1.012) skew(-.7deg, .3deg)', borderRadius: '4% 10% 5% 9% / 4% 7% 4% 6%', offset: .7 },
      { transform: 'translate(0px, -2px) scale(1.006, .996) skew(.3deg, 0deg)', borderRadius: '7% 4% 8% 6% / 5% 3% 6% 4%' },
    ], { duration: 6200 + i * 850, delay: -i * 1400, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' }));
    new IntersectionObserver(([en]) => loops.forEach(a => (en.isIntersecting ? a.play() : a.pause())), { rootMargin: '60px' }).observe(g);
  };

  new IntersectionObserver(([en], io) => {
    if (en.isIntersecting) { io.disconnect(); run(); }
  }, { threshold: .45 }).observe(g);
})();

// Logo design: the marks fly in from deep space and assemble into the grid.
// Click (or Enter) on one and it moves to the middle of the screen while the rest
// scatter, blurred, to the edges. Click again, click outside, Escape or scroll to put them back.
(() => {
  const g = document.querySelector('[data-assembly]');
  if (!g) return;
  const figs = [...g.children];
  const veil = document.createElement('div');
  veil.className = 'logo-veil';
  document.body.appendChild(veil);

  // Same "random" scatter on every visit.
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const order = figs.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const rank = []; order.forEach((fi, k) => { rank[fi] = k; });

  function assemble() {
    const gr = g.getBoundingClientRect();
    const cx = gr.left + gr.width / 2, cy = gr.top + gr.height / 2;
    g.classList.add('is-built', 'is-flying');
    const done = figs.map((f, i) => {
      const r = f.getBoundingClientRect();
      const fx = r.left + r.width / 2 - cx, fy = r.top + r.height / 2 - cy;
      const a = rnd() * Math.PI * 2, spread = gr.width * (.18 + rnd() * .3);
      const sx = -fx * .7 + Math.cos(a) * spread, sy = -fy * .7 + Math.sin(a) * spread * .6;
      const z = -(1600 + rnd() * 1600);
      const rx = (rnd() - .5) * 60, ry = (rnd() - .5) * 80, rz = (rnd() - .5) * 36;
      const delay = rank[i] * 75;
      const fly = f.animate([
        { transform: `perspective(1100px) translate3d(${sx}px, ${sy}px, ${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)` },
        { transform: 'perspective(1100px) translate3d(0px, 0px, 0px) rotateX(0deg) rotateY(0deg) rotateZ(0deg)' }
      ], { duration: 1500, delay, easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'backwards' });
      f.animate([
        { opacity: 0, filter: 'blur(10px)' },
        { opacity: 1, filter: 'blur(0px)' }
      ], { duration: 900, delay, easing: 'cubic-bezier(.3, 0, .2, 1)', fill: 'backwards' });
      return fly.finished;
    });
    Promise.all(done).then(() => g.classList.remove('is-flying'), () => g.classList.remove('is-flying'));
  }

  if (reduceMotion || !('IntersectionObserver' in window) || !g.animate) g.classList.add('is-built');
  else new IntersectionObserver(([en], io) => {
    if (en.isIntersecting) { io.disconnect(); assemble(); }
  }, { rootMargin: '0px 0px -22% 0px' }).observe(g);

  // ---- bring one forward
  let picked = null, scrollAt = 0, settle;
  const base = f => {   // where the figure sits in the grid, ignoring any transform on it
    const gr = g.getBoundingClientRect();
    return { x: gr.left + f.offsetLeft, y: gr.top + f.offsetTop, w: f.offsetWidth, h: f.offsetHeight };
  };
  function moving() { clearTimeout(settle); g.classList.add('is-moving'); settle = setTimeout(() => { if (!picked) g.classList.remove('is-moving'); }, 900); }

  function open(f) {
    picked = f; scrollAt = scrollY;
    moving();
    g.classList.add('is-focus'); veil.classList.add('is-on');
    const vw = innerWidth, vh = innerHeight, mx = vw / 2, my = vh / 2;
    const ex = vw * .5 - 20, ey = vh * .5 - 20;   // the scattered marks gather just inside the edges
    figs.forEach((o, i) => {
      const b = base(o), ox = b.x + b.w / 2, oy = b.y + b.h / 2;
      o.classList.toggle('is-picked', o === f);
      o.setAttribute('aria-expanded', o === f ? 'true' : 'false');
      if (o === f) {
        const s = Math.min(2.2, vw * .78 / b.w, vh * .6 / b.h);
        o.style.transform = `translate(${mx - ox}px, ${my - oy}px) scale(${s})`;
        o.style.filter = ''; o.style.opacity = '';
        return;
      }
      let dx = ox - mx, dy = oy - my;
      if (Math.hypot(dx, dy) < 1) { dx = Math.cos(i); dy = Math.sin(i); }
      const k = 1 / Math.sqrt((dx * dx) / (ex * ex) + (dy * dy) / (ey * ey));   // reach the edge ellipse
      const tx = mx + dx * k, ty = my + dy * k;
      o.style.transform = `translate(${tx - ox}px, ${ty - oy}px) scale(.62) rotate(${(i % 2 ? 1 : -1) * (4 + i % 3 * 3)}deg)`;
      o.style.filter = 'blur(6px)'; o.style.opacity = '.4';
    });
  }
  function close() {
    if (!picked) return;
    const f = picked; picked = null;
    moving();
    g.classList.remove('is-focus'); veil.classList.remove('is-on');
    figs.forEach(o => { o.style.transform = o.style.filter = o.style.opacity = ''; o.removeAttribute('aria-expanded'); });
    setTimeout(() => { if (!picked) figs.forEach(o => o.classList.remove('is-picked')); }, 900);
    return f;
  }
  const toggle = f => {
    if (g.classList.contains('is-flying') || !g.classList.contains('is-built')) return;
    if (picked === f) close(); else if (picked) close(); else open(f);
  };

  figs.forEach(f => {
    f.setAttribute('role', 'button');
    f.setAttribute('aria-label', `${f.querySelector('img').alt}: show larger`);
    f.addEventListener('click', () => toggle(f));
    f.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(f); } });
  });
  veil.addEventListener('click', close);
  addEventListener('keydown', e => { if (e.key === 'Escape' && picked) { const f = close(); f && f.focus(); } });
  addEventListener('scroll', () => { if (picked && Math.abs(scrollY - scrollAt) > 60) close(); }, { passive: true });
  addEventListener('resize', close);
})();

// Booking page (book.html, behind "Start a project"). Pick a day and a time, add a name,
// and the booking opens in WhatsApp, written out, ready to send to Saikiran.
(() => {
  const dlg = document.querySelector('[data-booking]');
  if (!dlg) return;
  const IST = 330, DAY = 864e5;
  const pad = n => String(n).padStart(2, '0');
  const esc = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const nowIst = new Date(Date.now() + IST * 6e4);
  const today = Date.UTC(nowIst.getUTCFullYear(), nowIst.getUTCMonth(), nowIst.getUTCDate());
  const iso = d => new Date(d).toISOString().slice(0, 10);
  const open = d => d > today && d <= today + BOOKING.daysAhead * DAY &&
    BOOKING.days.includes(new Date(d).getUTCDay()) && !BOOKING.closed.includes(iso(d));
  const dayLabel = (d, o) => new Date(d).toLocaleDateString('en-IN', Object.assign({ timeZone: 'UTC' }, o));
  const t12 = t => { const [h, m] = t.split(':').map(Number); return `${(h + 11) % 12 + 1}:${pad(m)} ${h < 12 ? 'am' : 'pm'}`; };
  const instant = (d, t) => { const [h, m] = t.split(':').map(Number); return d + (h * 60 + m - IST) * 6e4; };
  const localOff = -new Date().getTimezoneOffset();
  const awayFromIst = localOff !== IST;
  const localTime = ms => new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).toLowerCase();
  const NEEDS = ['Branding', 'Logo', 'Social media', 'Video & reels', 'Content shoot', 'Not sure yet'];

  let first = today + DAY; while (!open(first) && first < today + 400 * DAY) first += DAY;
  const state = { month: Date.UTC(new Date(first).getUTCFullYear(), new Date(first).getUTCMonth(), 1), day: null, time: null };

  dlg.innerHTML = `
    <div class="book-inner">
      <aside class="book-side">
        <p class="eyebrow">Graphicrafts</p>
        <h3 id="book-title">A ${BOOKING.minutes}-minute <em>strategy call</em></h3>
        <ul class="book-meta">
          <li><b>${BOOKING.minutes} min</b> with Saikiran Talla</li>
          <li>Video call. The link comes on WhatsApp once your slot is confirmed.</li>
          <li>Bring your brand, your idea, or just the problem. We will tell you what we would do.</li>
        </ul>
        <div class="book-sum" aria-live="polite"></div>
      </aside>
      <div class="book-main">
        <div class="book-body"></div>
      </div>
    </div>`;
  const body = dlg.querySelector('.book-body'), sum = dlg.querySelector('.book-sum'), main = dlg.querySelector('.book-main');

  function summary() {
    if (!state.day) { sum.innerHTML = ''; return; }
    sum.innerHTML = esc(dayLabel(state.day, { weekday: 'long', day: 'numeric', month: 'long' })) +
      (state.time ? ` <span>${t12(state.time)} India time</span>` : '');
  }

  function pickView(focusSel) {
    const m = new Date(state.month), y = m.getUTCFullYear(), mo = m.getUTCMonth();
    const lead = (m.getUTCDay() + 6) % 7, count = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
    const firstOpenMonth = Date.UTC(new Date(first).getUTCFullYear(), new Date(first).getUTCMonth(), 1);
    const last = today + BOOKING.daysAhead * DAY;
    let cells = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<span class="cal-dow" aria-hidden="true">${d}</span>`).join('');
    cells += '<span></span>'.repeat(lead);
    for (let i = 1; i <= count; i++) {
      const d = Date.UTC(y, mo, i), ok = open(d);
      const label = dayLabel(d, { weekday: 'long', day: 'numeric', month: 'long' });
      cells += `<button type="button" class="cal-day${ok ? ' is-open' : ''}${d === today ? ' is-today' : ''}" data-day="${d}" aria-label="${label}${ok ? '' : ', not available'}" aria-pressed="${d === state.day}"${ok ? '' : ' disabled'}>${i}</button>`;
    }
    let times = '<p class="book-hint">Pick a day to see the times.</p>';
    if (state.day) {
      times = `<h4>${esc(dayLabel(state.day, { weekday: 'long', day: 'numeric', month: 'short' }))}</h4><div class="book-times-list">` +
        BOOKING.times.map(t => `<button type="button" class="slot" data-time="${t}" aria-pressed="${t === state.time}">${t12(t)}${awayFromIst ? `<small>${localTime(instant(state.day, t))} yours</small>` : ''}</button>`).join('') + '</div>';
    }
    body.innerHTML = `
      <div class="book-view">
        <p class="eyebrow">Pick a day and a time</p>
        <div class="book-pickers">
          <div class="cal">
            <div class="cal-head">
              <h4>${dayLabel(state.month, { month: 'long', year: 'numeric' })}</h4>
              <div class="cal-nav">
                <button type="button" data-month="-1" aria-label="Previous month"${state.month <= firstOpenMonth ? ' disabled' : ''}>&larr;</button>
                <button type="button" data-month="1" aria-label="Next month"${Date.UTC(y, mo + 1, 1) > last ? ' disabled' : ''}>&rarr;</button>
              </div>
            </div>
            <div class="cal-grid">${cells}</div>
          </div>
          <div class="book-times">${times}</div>
        </div>
        <div class="book-foot">
          <span class="book-tz">Times are India Standard Time${awayFromIst ? ', with yours below' : ''}.</span>
          <button class="btn" type="button" data-next${state.time ? '' : ' disabled'}>Continue <span aria-hidden="true">&rarr;</span></button>
        </div>
      </div>`;
    summary();
    if (focusSel) { const f = body.querySelector(focusSel); f && f.focus({ preventScroll: true }); f && f.scrollIntoView({ block: 'center' }); }
  }

  const draft = { name: '', business: '', needs: [], note: '' };
  function detailsView() {
    body.innerHTML = `
      <div class="book-view">
        <div class="book-top">
          <button class="book-back" type="button" data-back aria-label="Change the day or time">&larr;</button>
          <p class="eyebrow">A few details</p>
        </div>
        <form class="book-form" novalidate>
          <label class="field"><span>Your name</span><input name="name" autocomplete="name" required value="${esc(draft.name)}"></label>
          <label class="field"><span>Business or brand <i>(optional)</i></span><input name="business" autocomplete="organization" value="${esc(draft.business)}"></label>
          <fieldset class="field"><legend>What do you need? <i>(pick any)</i></legend>
            <div class="chips">${NEEDS.map(n => `<label class="chip"><input type="checkbox" name="needs" value="${esc(n)}"${draft.needs.includes(n) ? ' checked' : ''}><span>${esc(n)}</span></label>`).join('')}</div>
          </fieldset>
          <label class="field"><span>Anything we should know? <i>(optional)</i></span><textarea name="note">${esc(draft.note)}</textarea></label>
          <div class="book-foot">
            <p class="book-note">This opens WhatsApp with your booking written out. Send it, and Saikiran confirms the slot.</p>
            <button class="btn" type="submit">Book on WhatsApp <span aria-hidden="true">&rarr;</span></button>
          </div>
        </form>
      </div>`;
    summary();
    const form = body.querySelector('form');
    form.addEventListener('input', () => {
      draft.name = form.name.value; draft.business = form.business.value; draft.note = form.note.value;
      draft.needs = [...form.querySelectorAll('[name=needs]:checked')].map(i => i.value);
      form.name.removeAttribute('aria-invalid');
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!draft.name.trim()) { form.name.setAttribute('aria-invalid', 'true'); form.name.focus(); return; }
      send();
    });
    main.scrollTop = 0;
    form.name.focus({ preventScroll: true });
  }

  const message = () => [
    `Hi Saikiran, I'd like to book a ${BOOKING.minutes}-minute strategy call.`,
    '',
    `Date: ${dayLabel(state.day, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}`,
    `Time: ${t12(state.time)} IST`,
    `Name: ${draft.name.trim()}`,
    draft.business.trim() && `Business: ${draft.business.trim()}`,
    draft.needs.length && `Looking for: ${draft.needs.join(', ')}`,
    draft.note.trim() && `Note: ${draft.note.trim()}`,
  ].filter(l => typeof l === 'string').join('\n');
  const waUrl = () => `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(message())}`;
  function ics() {
    const st = new Date(instant(state.day, state.time)), en = new Date(st.getTime() + BOOKING.minutes * 6e4);
    const f = d => d.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
    const text = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Graphicrafts//Booking//EN', 'BEGIN:VEVENT',
      `UID:${f(st)}-graphicrafts`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(st)}`, `DTEND:${f(en)}`,
      'SUMMARY:Strategy call with Graphicrafts', 'DESCRIPTION:Saikiran confirms the slot and sends the call link on WhatsApp.',
      'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    return URL.createObjectURL(new Blob([text], { type: 'text/calendar' }));
  }
  function send() {
    window.open(waUrl(), '_blank', 'noopener');
    body.innerHTML = `
      <div class="book-view book-done">
        <p class="eyebrow">Nearly there</p>
        <h3>Send the message, and <em>you&rsquo;re booked</em></h3>
        <p>WhatsApp has your booking for ${esc(dayLabel(state.day, { weekday: 'long', day: 'numeric', month: 'long' }))} at ${t12(state.time)}, India time. Once you send it, Saikiran confirms the slot and shares the call link.</p>
        <div class="row">
          <a class="btn" href="${waUrl()}" target="_blank" rel="noopener">Open WhatsApp again <span aria-hidden="true">&rarr;</span></a>
          <a class="link-arrow" href="${ics()}" download="graphicrafts-call.ics">Add to my calendar</a>
        </div>
      </div>`;
    main.scrollTop = 0;
    summary();
  }

  body.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.day) { state.day = +b.dataset.day; state.time = null; pickView(matchMedia('(max-width: 760px)').matches ? '.slot' : `[data-day="${state.day}"]`); }
    else if (b.dataset.time) { state.time = b.dataset.time; pickView(`[data-time="${state.time}"]`); }
    else if (b.dataset.month) {
      const m = new Date(state.month); state.month = Date.UTC(m.getUTCFullYear(), m.getUTCMonth() + +b.dataset.month, 1);
      pickView(`[data-month="${b.dataset.month}"]:not(:disabled)`);
    }
    else if ('next' in b.dataset) detailsView();
    else if ('back' in b.dataset) { main.scrollTop = 0; pickView(state.time ? `[data-time="${state.time}"]` : null); }
  });

  const top = () => { if (dlg.getBoundingClientRect().top < 0) dlg.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }); };
  body.addEventListener('click', e => { const b = e.target.closest('[data-next], [data-back]'); if (b) top(); });
  body.addEventListener('submit', () => setTimeout(top));
  pickView();
})();
