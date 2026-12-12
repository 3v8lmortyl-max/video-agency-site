(() => {
  const reels = [
    { src: 'assets/reels/amicus-metabolic-reset.mp4', poster: 'assets/reels/amicus-metabolic-reset.jpg', title: 'Robotic bariatric surgery, a metabolic reset', client: 'Amicus Speciality Clinics' },
    { src: 'assets/reels/amicus-hair-loss.mp4', poster: 'assets/reels/amicus-hair-loss.jpg', title: 'Hair loss after bariatric surgery', client: 'Amicus Speciality Clinics' },
    { src: 'assets/reels/avs-fever-season.mp4', poster: 'assets/reels/avs-fever-season.jpg', title: 'Fever cases on the rise in Hyderabad', client: 'AVS Hospitals' }
  ];

  // ---------- background intro: a silent match cut of the client reels ----------
  const bgv = document.getElementById('bgv');
  const tog = document.getElementById('bgt');
  const wide = matchMedia('(min-aspect-ratio: 1/1)');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const saveData = !!(navigator.connection && navigator.connection.saveData);
  let userPaused = false;
  let held = false; // true while the reel player is open

  // people who ask for less motion or less data get the still poster only
  const still = () => calm.matches || saveData;
  const label = () => {
    tog.classList.toggle('is-paused', bgv.paused);
    tog.setAttribute('aria-label', bgv.paused ? 'Play the background video' : 'Pause the background video');
  };
  const run = () => {
    if (userPaused || held || still()) return;
    bgv.play().catch(() => { });
  };
  const pick = () => {
    if (still()) {
      bgv.pause();
      bgv.removeAttribute('src');
      bgv.load();
      bgv.classList.remove('on');
      tog.hidden = true;
      return;
    }
    const src = wide.matches ? 'assets/intro/intro-l.mp4' : 'assets/intro/intro-p.mp4';
    if (bgv.getAttribute('src') !== src) {
      bgv.classList.remove('on');
      bgv.src = src;
    }
    run();
  };
  bgv.muted = true;
  bgv.addEventListener('playing', () => {
    bgv.classList.add('on');
    tog.hidden = false;
    label();
  });
  bgv.addEventListener('pause', label);
  tog.addEventListener('click', () => {
    userPaused = !bgv.paused;
    if (userPaused) bgv.pause(); else run();
  });
  wide.addEventListener('change', pick);
  calm.addEventListener('change', pick);
  pick();

  // ---------- reel player ----------
  const dlg = document.getElementById('player');
  const video = document.getElementById('pv');
  const title = document.getElementById('pt');
  const count = document.getElementById('pc');
  let i = 0;

  const show = n => {
    i = (n + reels.length) % reels.length;
    const r = reels[i];
    video.poster = r.poster;
    video.src = r.src;
    title.textContent = r.title;
    count.textContent = `${r.client} · ${i + 1} of ${reels.length}`;
    video.play().catch(() => { });
  };

  document.getElementById('watch').addEventListener('click', () => {
    held = true;
    bgv.pause();
    dlg.showModal();
    show(i);
  });
  document.getElementById('pn').addEventListener('click', () => show(i + 1));
  const stop = () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
    held = false;
    run();
  };
  const hide = () => {
    stop();
    if (dlg.open) dlg.close();
  };
  document.getElementById('px').addEventListener('click', hide);
  // a tap on the dark area outside the player closes it
  dlg.addEventListener('click', e => { if (e.target === dlg) hide(); });
  // Esc closes the dialog without going through hide(), so stop the video then too
  dlg.addEventListener('cancel', stop);
  dlg.addEventListener('close', stop);
})();
