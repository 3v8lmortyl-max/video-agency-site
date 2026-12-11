(() => {
  // Fill in a number (digits only, with country code, e.g. '919812345678') to turn the Email button into WhatsApp.
  const WHATSAPP = '';
  const EMAIL = 'hello@cutwork.studio';

  const mail = subject => `mailto:${EMAIL}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`;
  document.querySelectorAll('[data-test]').forEach(a => { a.href = mail('₹999 test edit'); });
  document.querySelectorAll('[data-chat]').forEach(a => {
    if (WHATSAPP) {
      a.href = `https://wa.me/${WHATSAPP}`;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = 'WhatsApp';
    } else {
      a.href = mail('');
      a.textContent = 'Email';
    }
  });

  const video = document.getElementById('reel');
  const watch = document.getElementById('watch');
  const label = document.getElementById('watchLabel');
  const iconPlay = watch.querySelector('.i-play');
  const iconSound = watch.querySelector('.i-sound');

  // People who ask for less motion get the poster, not a looping video.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    video.removeAttribute('autoplay');
    video.pause();
  } else {
    video.play().catch(() => { });
  }

  const setSound = on => {
    video.muted = !on;
    watch.setAttribute('aria-pressed', String(on));
    label.textContent = on ? 'Mute the reel' : 'Watch the reels';
    iconPlay.hidden = on;
    iconSound.hidden = !on;
  };

  watch.addEventListener('click', () => {
    if (video.muted) {
      setSound(true);
      video.currentTime = 0;
      video.play().catch(() => setSound(false));
    } else {
      setSound(false);
    }
  });
})();
