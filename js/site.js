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

/* Social posts: one deck that spreads out like a hand of cards once it is fully
   in view. Move across it (or slide a finger along it) to lift a card; click or
   tap opens that post large, where arrows and swipes go through the rest. */
(() => {
  const deck = document.querySelector('[data-deck]');
  if (!deck) return;
  const cards = [...deck.querySelectorAll('.card')];
  const n = cards.length;
  const cap = document.querySelector('[data-deck-caption]');
  const hint = matchMedia('(hover: hover)').matches
    ? 'Move across the cards to lift one. Click to see it large.'
    : 'Slide across the cards to lift one. Tap to see it large.';
  const caption = (el, i) => {
    const b = document.createElement('strong');
    b.textContent = cards[i].dataset.brand;
    el.replaceChildren(b, `Post ${i + 1} of ${n}`);
  };
  if (cap) cap.textContent = hint;
  cards.forEach((c, k) => { c.tabIndex = k ? -1 : 0; });

  let active = -1, live = false;
  const setActive = i => {
    if (i === active) return;
    if (active > -1) cards[active].classList.remove('is-up');
    active = i;
    if (i > -1) {
      cards[i].classList.add('is-up');
      cards.forEach((c, k) => { c.tabIndex = k === i ? 0 : -1; });
      if (cap) caption(cap, i);
    } else if (cap) cap.textContent = hint;
  };

  // The card under a point in the fan's own order, so a lifted card never hides its neighbours
  const pick = (x, y) => {
    let best = -1;
    for (const el of document.elementsFromPoint(x, y)) {
      const c = el.closest && el.closest('.card');
      if (c && c.parentNode === deck) best = Math.max(best, cards.indexOf(c));
    }
    return best;
  };

  let x0 = null, y0 = 0, sliding = false, slidAt = 0;
  deck.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse') { x0 = e.clientX; y0 = e.clientY; sliding = false; }
  });
  deck.addEventListener('pointermove', e => {
    if (!live) return;
    if (e.pointerType === 'mouse') { setActive(pick(e.clientX, e.clientY)); return; }
    if (x0 === null) return;
    const dx = e.clientX - x0;
    if (!sliding && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(e.clientY - y0)) sliding = true;
    if (sliding) { const i = pick(e.clientX, e.clientY); if (i > -1) setActive(i); }
  });
  const lift = () => { if (sliding) slidAt = performance.now(); x0 = null; sliding = false; };
  deck.addEventListener('pointerup', lift);
  deck.addEventListener('pointercancel', lift);
  deck.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') setActive(-1); });

  deck.addEventListener('focusin', e => {
    const c = e.target.closest('.card');
    if (c && live && c.matches(':focus-visible')) setActive(cards.indexOf(c));
  });
  deck.addEventListener('focusout', e => { if (!deck.contains(e.relatedTarget)) setActive(-1); });
  deck.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const cur = active > -1 ? active : Math.max(0, cards.indexOf(document.activeElement));
    const next = Math.max(0, Math.min(n - 1, cur + (e.key === 'ArrowRight' ? 1 : -1)));
    setActive(next); cards[next].focus();
  });

  // Full-size view
  const dlg = document.querySelector('.viewer');
  const vimg = dlg && dlg.querySelector('.viewer-img');
  const vcap = dlg && dlg.querySelector('.viewer-cap');
  let at = 0;
  const show = i => {
    at = (i + n) % n;
    vimg.src = cards[at].getAttribute('href');
    vimg.alt = cards[at].querySelector('img').alt;
    caption(vcap, at);
  };
  const open = i => {
    if (!dlg || !dlg.showModal) { location.href = cards[i].href; return; }
    show(i); dlg.showModal();
  };
  deck.addEventListener('click', e => {
    const c = e.target.closest('.card');
    if (!c) return;
    e.preventDefault();
    if (performance.now() - slidAt < 350) return;
    let i = e.detail === 0 ? cards.indexOf(c) : pick(e.clientX, e.clientY);
    open(i > -1 ? i : cards.indexOf(c));
  });
  if (dlg) {
    dlg.querySelector('.reel-close').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    dlg.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => show(at + +b.dataset.step)));
    dlg.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); show(at + (e.key === 'ArrowRight' ? 1 : -1)); }
    });
    let sx = null, sy = 0;
    vimg.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; });
    vimg.addEventListener('pointerup', e => {
      if (sx === null) return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - sy)) show(at + (dx < 0 ? 1 : -1));
      sx = null;
    });
    dlg.addEventListener('close', () => { cards[at].focus({ preventScroll: true }); });
  }

  // The deck spreads once all of it is on screen, after a short beat so it reads as one deck first
  const spread = () => {
    deck.classList.add('is-spread');
    setTimeout(() => { deck.classList.add('is-live'); live = true; }, 1450);
  };
  if (reduceMotion || !('IntersectionObserver' in window)) { deck.classList.add('is-spread', 'is-live'); live = true; return; }
  new IntersectionObserver(([en], io) => {
    if (en.isIntersecting) { io.disconnect(); setTimeout(spread, 280); }
  }, { threshold: 1 }).observe(cards[n - 1]);
})();
