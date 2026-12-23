// Логотип TIE-GAMES при запуске. Пока он виден, игра под ним не рисуется
const SPLASH_MS = 5000;
const FADE_MS = 700;

export const splash = { visible: true };

setTimeout(() => {
  const logo = document.getElementById('tie-splash');
  logo.style.opacity = '0';
  document.getElementById('sound-btn').style.display = 'flex';
  setTimeout(() => {
    logo.style.display = 'none';
    splash.visible = false;
  }, FADE_MS);
}, SPLASH_MS);
