/* Interacciones del portafolio: menú móvil, pantallas del móvil de ejemplo y color dinámico. */
(() => {
  'use strict';

  /* ---------- Menú móvil ---------- */
  const menuBtn = document.querySelector('.menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  let menuOpen = false;

  function setMenu(open) {
    menuOpen = open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    mobileMenu.hidden = !open;
    document.body.classList.toggle('menu-open', open);
  }

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', () => setMenu(!menuOpen));
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuOpen) {
        setMenu(false);
        menuBtn.focus();
      }
    });
    // Si la ventana pasa a escritorio, el panel móvil se cierra.
    window.addEventListener('resize', () => {
      if (window.innerWidth > 940 && menuOpen) setMenu(false);
    });
  }

  /* ---------- Móvil de ejemplo: pestañas de pantalla ---------- */
  const tabs = Array.from(document.querySelectorAll('.app-tab'));
  const screens = Array.from(document.querySelectorAll('.app-screen'));

  function selectTab(tab) {
    tabs.forEach((item) => {
      const on = item === tab;
      item.setAttribute('aria-selected', String(on));
      item.tabIndex = on ? 0 : -1;
    });
    screens.forEach((screen) => {
      screen.hidden = screen.dataset.appScreen !== tab.dataset.tab;
    });
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      const step = event.key === 'ArrowRight' ? 1 : -1;
      const next = tabs[(index + step + tabs.length) % tabs.length];
      next.focus();
      selectTab(next);
    });
  });

  /* ---------- Móvil de ejemplo: paletas de color ---------- */
  const phone = document.querySelector('.phone');
  const swatches = Array.from(document.querySelectorAll('.swatch'));

  swatches.forEach((swatch) => {
    swatch.addEventListener('click', () => {
      phone.dataset.appPalette = swatch.dataset.palette;
      swatches.forEach((item) => {
        item.setAttribute('aria-pressed', String(item === swatch));
      });
    });
  });
})();
