(() => {
  try {
    const saved = Number(window.localStorage.getItem('himnodia:catalog-split'));
    if (Number.isFinite(saved) && saved >= 24 && saved <= 50) {
      document.documentElement.style.setProperty('--catalog-list-width', `${saved}%`);
    }
  } catch {
    // Si el navegador bloquea localStorage, CSS aplica el ancho predeterminado (31% / 34%).
  }
})();
