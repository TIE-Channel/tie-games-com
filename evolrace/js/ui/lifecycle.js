import { audioCtx } from '../audio/engine.js';
import { initAudio, restartMusicClock } from '../audio/sequencer.js';
import { STATE, dino, game, keys } from '../core/state.js';

function pauseGame() {
  if (game.paused) return;
  game.paused = true;
  // Отпускание клавиш в фоне не придёт
  for (const code in keys) keys[code] = false;
  dino.ducking = false;
  if (audioCtx) audioCtx.suspend().catch(() => {});
}

function resumeGame() {
  if (!game.paused) return;
  game.paused = false;
  // Если audioCtx ещё не создан (например, бэкграунд при запуске) - инициализируем
  if (!audioCtx) {
    try { initAudio(); } catch (e) {}
  }
  if (audioCtx) {
    audioCtx.resume().catch(() => {});
    if (game.state === STATE.RUN) restartMusicClock(0.1);
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseGame();
  else resumeGame();
});

// Window blur/focus - срабатывает на recents button и notification pull-down
window.addEventListener('blur', pauseGame);
window.addEventListener('focus', resumeGame);

// pagehide/pageshow - дополнительная защита на Android Chrome WebView
window.addEventListener('pagehide', pauseGame);
window.addEventListener('pageshow', resumeGame);

// === CAPACITOR APP LISTENER ===
// На Android при сворачивании по Home/recents button visibilitychange не всегда срабатывает.
// Capacitor App plugin даёт более надёжный сигнал.
if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App) {
  try {
    const App = window.Capacitor.Plugins.App;
    // appStateChange - срабатывает при изменении isActive
    App.addListener('appStateChange', (appState) => {
      if (!appState.isActive) pauseGame();
      else resumeGame();
    });
    // pause/resume события (более надёжные на старых Android)
    App.addListener('pause', () => {
      game.covered = true;
      pauseGame();
    });
    App.addListener('resume', () => {
      game.covered = false;
      resumeGame();
    });
    // Back button - сворачиваем приложение (а не закрываем)
    App.addListener('backButton', () => {
      // minimizeApp существует в @capacitor/app - сворачивает приложение в фон
      if (App.minimizeApp) {
        App.minimizeApp().catch(() => {});
      } else if (App.exitApp) {
        // Fallback - если minimizeApp недоступен, выходим из приложения
        App.exitApp().catch(() => {});
      }
    });
  } catch (e) {
    console.warn('[App] addListener error:', e);
  }
}
