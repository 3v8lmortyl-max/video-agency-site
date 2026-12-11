(() => {
  const reels = [
    { src: 'assets/reels/amicus-metabolic-reset.mp4', poster: 'assets/reels/amicus-metabolic-reset.jpg', title: 'Robotic bariatric surgery, a metabolic reset', client: 'Amicus Speciality Clinics' },
    { src: 'assets/reels/amicus-hair-loss.mp4', poster: 'assets/reels/amicus-hair-loss.jpg', title: 'Hair loss after bariatric surgery', client: 'Amicus Speciality Clinics' },
    { src: 'assets/reels/avs-fever-season.mp4', poster: 'assets/reels/avs-fever-season.jpg', title: 'Fever cases on the rise in Hyderabad', client: 'AVS Hospitals' }
  ];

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
    dlg.showModal();
    show(i);
  });
  document.getElementById('pn').addEventListener('click', () => show(i + 1));
  const stop = () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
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
