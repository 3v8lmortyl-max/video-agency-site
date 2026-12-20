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
   the stage is seen. Short silent loops play only while on screen; a click opens
   the full reel with sound. */
(() => {
  document.querySelectorAll('[data-reels]').forEach(stage => {
    // On phones only the front reel moves; the side ones show their first frame. Saves battery and keeps scrolling smooth.
    const vids = [...stage.querySelectorAll(matchMedia('(max-width: 600px)').matches ? '.reel--mid video' : 'video')];
    const play = on => vids.forEach(v => { if (on) v.play().catch(() => {}); else v.pause(); });
    if (reduceMotion || !('IntersectionObserver' in window)) { stage.classList.add('is-open'); return; }
    new IntersectionObserver(([en], io) => {
      if (en.isIntersecting) { stage.classList.add('is-open'); io.disconnect(); }
    }, { threshold: .3 }).observe(stage);
    new IntersectionObserver(([en]) => play(en.isIntersecting), { rootMargin: '80px' }).observe(stage);
  });

  const dlg = document.querySelector('.reel-player');
  if (!dlg || !dlg.showModal) return;
  const video = dlg.querySelector('video');
  let opener = null;
  document.querySelectorAll('[data-reel]').forEach(btn => btn.addEventListener('click', () => {
    opener = btn;
    video.src = btn.dataset.reel;
    dlg.setAttribute('aria-label', btn.getAttribute('aria-label').replace(/^Play the /, '').replace(/, with sound$/, ''));
    dlg.showModal();
    video.play().catch(() => {});
  }));
  dlg.querySelector('.reel-close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => {
    video.pause(); video.removeAttribute('src'); video.load();
    if (opener) opener.focus();
  });
})();
