/* Every page: the phone menu button and booking clicks */
(() => {
  const menu = document.querySelector('.sheet > .btn'); if (menu) menu.textContent = 'Book a 30-minute call';
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href*="calendar.google.com"]'); if (!a) return;
    window.fxTrack?.('booking_click', { link_text: a.textContent.trim().slice(0, 40), section: a.closest('section, header, footer')?.id || a.closest('section, header, footer')?.className || 'top bar' });
  });
})();
