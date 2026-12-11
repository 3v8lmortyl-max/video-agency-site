{
  document.documentElement.classList.add('js');
  const S = window.SITE;
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const p2 = n => String(n).padStart(2, '0');
  // hh:mm:ss:ff timecode
  const tc = (t, fps = 25) => { const f = Math.floor(Math.max(0, t) * fps + 1e-6), s = Math.floor(f / fps); return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60, f % fps].map(p2).join(':'); };

  /* ---------- brand, contact, demo ---------- */
  $$('[data-brand]').forEach(e => { e.textContent = S.brand.name; });
  document.title = S.brand.name + ' video editing';
  $$('[data-email]').forEach(e => { e.textContent = S.brand.email; });
  $$('td.us').forEach(e => { e.dataset.l = S.brand.name; });
  if (!S.demo) $$('[data-demo]').forEach(e => e.remove());
  const wa = S.brand.whatsapp ? 'https://wa.me/' + S.brand.whatsapp.replace(/\D/g, '') + '?text=' + encodeURIComponent('Hi, I would like a test edit.') : '';
  $$('[data-wa]').forEach(a => { if (wa) { a.href = wa; a.target = '_blank'; a.rel = 'noopener'; } else a.href = '#contact'; });
  const clients = [...new Set(S.reels.map(r => r.client).filter(Boolean))];
  $$('[data-clients]').forEach(e => { e.textContent = clients.join(' and '); });

  /* ---------- prices ---------- */
  let cur = store.get('cur');
  if (cur !== 'inr' && cur !== 'usd') {
    let tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { }
    cur = /Kolkata|Calcutta/.test(tz) ? 'inr' : 'usd';
  }
  const money = n => cur === 'inr' ? '₹' + n.toLocaleString('en-IN') : '$' + n.toLocaleString('en-US');
  $('#plans').innerHTML = S.plans.map(p => `
    <article class="plan${p.pick ? ' pick' : ''}">
      <header><h3>${esc(p.name)}</h3>${p.pick ? '<span class="tag">Most picked</span>' : ''}</header>
      <p class="for">${esc(p.for)}</p>
      <p class="amt"><span data-price="${esc(p.id)}"></span><small>a month</small></p>
      <ul>${p.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>
      <a class="btn ${p.pick ? 'btn-acc' : 'btn-ink'}" href="#contact" data-plan="${esc(p.id)}">Start with ${esc(p.name)}</a>
    </article>`).join('');
  function prices() {
    $$('[data-price]').forEach(e => {
      const k = e.dataset.price, src = k === 'test' ? S.test : S.plans.find(p => p.id === k);
      if (src) e.textContent = money(src[cur]);
    });
    $$('[data-cur]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cur === cur)));
  }
  $$('[data-cur]').forEach(b => b.addEventListener('click', () => { cur = b.dataset.cur; store.set('cur', cur); prices(); }));
  prices();

  /* ---------- hero: the real edit on a timeline ---------- */
  const H = S.hero, D = H.dur, FPS = H.fps || 25;
  const pct = t => (t / D * 100).toFixed(3) + '%';
  const clip = (a, b, k, label, extra = '') =>
    `<i class="clip${extra}" style="--c:var(--${k});left:${pct(a)};width:${((b - a) / D * 100).toFixed(3)}%">${label ? `<span>${esc(label)}</span>` : ''}</i>`;
  const wave = (() => {
    const n = H.peaks.length;
    let d = '';
    for (let i = 0; i < n; i++) {
      const h = Math.max(4, (H.peaks.charCodeAt(i) - 97) / 20 * 92);
      d += `<rect x="${i}" y="${(50 - h / 2).toFixed(1)}" width=".62" height="${h.toFixed(1)}"/>`;
    }
    return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${n} 100' preserveAspectRatio='none'><g fill='rgba(0,0,0,.5)'>${d}</g></svg>`)}")`;
  })();
  const lanes = [
    ['V2', 'v2', H.shots.filter(s => s[2] === 'v2').map(s => clip(s[0], s[1], 'v2', s[3])).join('')],
    ['V1', 'v1', H.shots.filter(s => s[2] === 'v1').map(s => clip(s[0], s[1], 'v1', s[3])).join('')],
    ['T1', 't1', H.titles.map(s => clip(s[0], s[1], 't1', s[2])).join('')],
    ['A1', 'a1', `<i class="clip wave" style="--c:var(--a1);left:0;width:100%"></i>`]
  ];
  $('#tlRows').innerHTML = `<div class="row ruler"><span></span><div class="lane"></div></div>` +
    lanes.map(([id, k, html]) => `<div class="row"><span class="lab" style="--c:var(--${k})">${id}</span><div class="lane">${html}</div></div>`).join('');
  $('#tlRows .wave').style.backgroundImage = wave;
  // ruler times spaced to the width they have, so they never collide
  const rulerLane = $('#tlRows .ruler .lane');
  let rulerKey = '';
  function renderRuler() {
    const w = rulerLane.clientWidth || 600;
    const step = [1, 2, 5, 10, 15, 20, 30, 60, 120].find(x => x / D * w >= 72) || 120;
    const minor = [1, 2, 5, 10, 15, 30, 60].find(m => step % m === 0 && m / D * w >= 5) || step;
    if (rulerKey === step + '/' + minor) return;
    rulerKey = step + '/' + minor;
    let html = '';
    for (let t = 0; t <= D; t += minor) html += `<i style="left:${pct(t)}"></i>`;
    for (let t = 0; t < D - step / 2; t += step) html += `<b style="left:${pct(t)}">${tc(t, FPS).slice(3, 8)}</b>`;
    rulerLane.innerHTML = html;
  }
  // show a clip's label only where it fits whole
  const fitLabels = () => $$('#tlRows .clip span').forEach(sp => { sp.style.visibility = sp.offsetWidth > sp.parentNode.clientWidth - 2 ? 'hidden' : ''; });
  const layoutTl = () => { renderRuler(); fitLabels(); };
  layoutTl();
  addEventListener('resize', layoutTl);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layoutTl);
  $('#edl').innerHTML = H.edl.map(e => `<li data-t="${e[0]}"><button type="button"><time>${tc(e[0], FPS).slice(3)}</time><span class="trk" style="--c:var(--${e[1].toLowerCase()})">${esc(e[1])}</span><span class="d">${esc(e[2])}</span></button></li>`).join('');
  const cutaways = H.shots.filter(s => s[2] === 'v2').length;
  $('#edlN').textContent = `${H.shots.length} shots, ${cutaways} cutaways, ${Math.floor(D / 60)}:${p2(Math.round(D % 60))}`;
  $('#nleSeq').textContent = H.name;

  const tl = $('#tl'), ph = $('#tlPh'), tcEl = $('#nleTc'), edl = $('#edl'), items = $$('#edl li'), playBtn = $('#nlePlay'), sndBtn = $('#nleSnd');
  const vid = $('#heroVid');
  vid.src = H.src;
  if (H.poster) { vid.poster = H.poster; $('.stage-bg').style.backgroundImage = `url("${H.poster}")`; }
  // the editor's monitor mirrors the hero video, so scrubbing the timeline always shows the frame
  const cv = $('#monCv'), cx = cv.getContext('2d'), monTc = $('#monTc');
  let drawn = -1, suiteOn = false;
  const paint = () => { if (vid.readyState < 2) return; try { cx.drawImage(vid, 0, 0, cv.width, cv.height); drawn = vid.currentTime; } catch (_) { } };
  tl.setAttribute('aria-valuemax', D.toFixed(1));
  let lastOn = -1, edlTouched = 0;
  // while someone is swiping or scrolling the edit list, stop it following playback for a few seconds
  ['pointerdown', 'touchstart', 'wheel'].forEach(ev => edl.addEventListener(ev, () => { edlTouched = Date.now(); }, { passive: true }));
  function follow(li) {
    if (Date.now() - edlTouched < 4000) return;
    if (edl.scrollWidth > edl.clientWidth + 2) edl.scrollTo({ left: li.offsetLeft - (parseFloat(getComputedStyle(edl).paddingLeft) || 0) });
    else if (edl.scrollHeight > edl.clientHeight) edl.scrollTop = Math.max(0, li.offsetTop - li.offsetHeight * .8);
  }
  function tick() {
    const t = vid.currentTime || 0;
    ph.style.left = pct(Math.min(t, D));
    tcEl.textContent = monTc.textContent = tc(t, FPS);
    if (suiteOn && t !== drawn) paint();
    tl.setAttribute('aria-valuenow', t.toFixed(1));
    tl.setAttribute('aria-valuetext', tc(t, FPS));
    let on = 0;
    items.forEach((li, i) => { if (+li.dataset.t <= t + .02) on = i; });
    if (on !== lastOn) {
      items.forEach((li, i) => li.classList.toggle('on', i === on));
      follow(items[on]);
      lastOn = on;
    }
  }
  const loop = () => { tick(); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  const playing = () => !vid.paused;
  function setPlay(v) {
    if (v) { const p = vid.play(); if (p && p.catch) p.catch(() => { }); } else vid.pause();
  }
  const frames = $$('.mon-frame');
  const syncBtn = () => { const v = playing(); playBtn.setAttribute('aria-label', v ? 'Pause' : 'Play'); playBtn.classList.toggle('paused', !v); frames.forEach(f => f.classList.toggle('paused', !v)); };
  vid.addEventListener('play', syncBtn);
  vid.addEventListener('pause', syncBtn);
  syncBtn();
  if (!reduced()) setPlay(true);
  const seek = t => { vid.currentTime = Math.max(0, Math.min(D - .05, t)); tick(); };
  let heroWanted = !reduced();
  const toggle = () => { const v = !playing(); setPlay(v); heroWanted = v; };
  playBtn.addEventListener('click', toggle);
  frames.forEach(f => f.addEventListener('click', toggle));
  vid.addEventListener('seeked', () => { if (suiteOn) paint(); });
  vid.addEventListener('loadeddata', () => { if (suiteOn) paint(); });
  sndBtn.addEventListener('click', () => {
    vid.muted = !vid.muted;
    sndBtn.setAttribute('aria-pressed', String(!vid.muted));
    sndBtn.querySelector('span').textContent = vid.muted ? 'Sound off' : 'Sound on';
    if (!vid.muted) setPlay(true);
  });
  edl.addEventListener('click', e => { const li = e.target.closest('li'); if (li) { seek(+li.dataset.t + .04); setPlay(true); } });
  let drag = false, was = true;
  const scrub = x => { const r = $('#tlRows .row:not(.ruler) .lane').getBoundingClientRect(); seek((x - r.left) / r.width * D); };
  tl.addEventListener('pointerdown', e => { drag = true; was = playing(); vid.pause(); try { tl.setPointerCapture(e.pointerId); } catch (_) { } scrub(e.clientX); });
  tl.addEventListener('pointermove', e => { if (drag) scrub(e.clientX); });
  const endDrag = () => { if (!drag) return; drag = false; if (was) setPlay(true); };
  tl.addEventListener('pointerup', endDrag);
  tl.addEventListener('pointercancel', endDrag);
  tl.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); seek(vid.currentTime + (e.key === 'ArrowRight' ? 1 : -1)); }
    else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); seek(e.key === 'Home' ? 0 : D); }
    else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(); }
  });
  // stop the hero when it is off screen, pick it back up when it returns
  vid.addEventListener('play', () => { heroWanted = true; });
  const seen = new Set(), nleEl = $('#nle');
  const heroIO = new IntersectionObserver(es => {
    es.forEach(e => { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); });
    const wasOn = suiteOn;
    suiteOn = seen.has(nleEl);
    if (suiteOn && !wasOn) paint();
    if (seen.size) { if (heroWanted) setPlay(true); } else if (playing()) { vid.pause(); heroWanted = true; }
  }, { threshold: .15 });
  heroIO.observe($('#top'));
  heroIO.observe(nleEl);

  /* ---------- work ---------- */
  $('#grid').innerHTML = S.reels.map((r, i) => `
    <button class="card" type="button" data-i="${i}" aria-label="Watch ${esc(r.title)} with sound">
      <span class="media"><video muted loop playsinline preload="metadata" src="${esc(r.src)}"${r.poster ? ` poster="${esc(r.poster)}"` : ''}></video></span>
      <span class="meta"><b>${esc(r.title)}</b><small>${esc(r.client)}, ${esc(r.len)}</small></span>
      <span class="play" aria-hidden="true"></span>
    </button>`).join('');
  $('#grid').style.setProperty('--n', Math.min(4, S.reels.length));
  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting && !reduced()) { const p = v.play(); if (p && p.catch) p.catch(() => { }); } else v.pause();
  }), { threshold: .4 });
  $$('#grid video').forEach(v => vio.observe(v));

  /* ---------- lightbox ---------- */
  const lb = $('#lb'), lbMedia = $('#lbMedia');
  let lbI = 0, heroWasPlaying = false;
  function showLb() {
    const r = S.reels[lbI];
    lbMedia.innerHTML = `<video controls autoplay playsinline src="${esc(r.src)}"${r.poster ? ` poster="${esc(r.poster)}"` : ''}></video>`;
    $('#lbTitle').textContent = r.title;
    $('#lbCat').textContent = `${r.client}. ${r.kind}, ${r.len}`;
    $('#lbDid').innerHTML = r.did.map(d => `<li>${esc(d)}</li>`).join('');
    $('#lbCount').textContent = (lbI + 1) + ' of ' + S.reels.length;
  }
  const stepLb = n => { const len = S.reels.length; lbI = (lbI + n + len) % len; showLb(); };
  document.addEventListener('click', e => {
    const c = e.target.closest('.card');
    if (!c) return;
    lbI = +c.dataset.i;
    heroWasPlaying = playing(); vid.pause();
    showLb();
    if (!lb.open) { if (lb.showModal) lb.showModal(); else lb.setAttribute('open', ''); }
  });
  $('#lbPrev').addEventListener('click', () => stepLb(-1));
  $('#lbNext').addEventListener('click', () => stepLb(1));
  $('#lbClose').addEventListener('click', () => lb.close());
  $('#lbCta').addEventListener('click', () => lb.close());
  lb.addEventListener('click', e => { if (e.target === lb || e.target.classList.contains('lb-in')) lb.close(); });
  lb.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') stepLb(-1); if (e.key === 'ArrowRight') stepLb(1); });
  lb.addEventListener('close', () => { lbMedia.innerHTML = ''; if (heroWasPlaying) setPlay(true); });

  /* ---------- navigation ---------- */
  const nav = $('#nav'), menu = $('#menuBtn'), navPh = $('#navPh'), navTc = $('#navTc');
  menu.addEventListener('click', () => { const o = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', String(o)); });
  $$('#navLinks a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); }));
  let pending = false;
  const onScroll = () => {
    if (pending) return; pending = true;
    requestAnimationFrame(() => {
      pending = false;
      const h = document.documentElement, p = Math.min(1, h.scrollTop / Math.max(1, h.scrollHeight - innerHeight));
      navPh.style.left = (p * 100) + '%';
      navTc.textContent = tc(p * 90);
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const bar = $('#mbar');
  new IntersectionObserver(es => { bar.classList.toggle('hide', es[0].isIntersecting); }).observe($('#contact'));

  /* ---------- form ---------- */
  const form = $('#form'), note = $('#formNote'), planSel = $('#f-plan');
  document.addEventListener('click', e => { const a = e.target.closest('[data-plan]'); if (a && planSel) planSel.value = a.dataset.plan; });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const name = form.elements.name.value.trim(), contact = form.elements.contact.value.trim();
    if (!name || !contact) {
      note.className = 'note err';
      note.textContent = 'Add your name and an email or WhatsApp number so we can reach you.';
      (name ? form.elements.contact : form.elements.name).focus();
      return;
    }
    if (S.brand.formEndpoint) {
      note.className = 'note'; note.textContent = 'Sending…';
      try {
        const res = await fetch(S.brand.formEndpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error(res.status);
        note.className = 'note ok'; note.textContent = 'Thanks, ' + name + '. We will message you with an upload link within two working hours.';
        form.reset();
      } catch (err) {
        note.className = 'note err'; note.textContent = 'That did not go through. Please try again, or message us on WhatsApp.';
      }
      return;
    }
    note.className = 'note ok';
    note.textContent = 'Thanks, ' + name + '. This is the demo build, so nothing was sent. On the live site this goes to the studio inbox.';
  });

  /* ---------- gentle scroll reveal ---------- */
  {
    const rv = $$('.rv');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 });
      rv.forEach(e => io.observe(e));
    } else rv.forEach(e => e.classList.add('in'));
  }
}
