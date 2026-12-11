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
})();
