import { applySoundGain, audioCtx, setSoundEnabled, soundEnabled } from '../audio/engine.js';
import { initAudio } from '../audio/sequencer.js';

// === Sound toggle button ===
export function applySoundState() {
  applySoundGain();
  // UI - всегда обновляем
  const iconOn = document.getElementById('sound-icon-on');
  const iconOff = document.getElementById('sound-icon-off');
  if (iconOn && iconOff) {
    iconOn.style.display = soundEnabled ? 'block' : 'none';
    iconOff.style.display = soundEnabled ? 'none' : 'block';
  }
  const btn = document.getElementById('sound-btn');
  if (btn) {
    btn.style.background = soundEnabled ? 'rgba(0,0,0,0.55)' : 'rgba(180,0,38,0.75)';
  }
}
applySoundState();

let _soundToggleAt = 0;

function toggleSound() {
  // Debounce - игнорируем double-fire (pointerdown + touchstart на мобильных)
  const now = Date.now();
  if (now - _soundToggleAt < 200) return;
  _soundToggleAt = now;

  // Если audio ещё не инициализирован ИЛИ suspended (после возврата из background) -
  // это ПЕРВЫЙ актуальный user gesture для аудио. НЕ toggle, просто инициализируем/резюмируем.
  // По умолчанию soundEnabled=true (звук должен играть).
  const isFirstInit = !audioCtx || (audioCtx.state === 'suspended' && soundEnabled);
  if (isFirstInit) {
    if (!audioCtx) initAudio();
    // Резюмируем suspended audio context (browser policy)
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    // Устанавливаем gain согласно текущему soundEnabled (без toggle)
    applySoundState();
  } else {
    // Audio уже работает - обычный toggle
    setSoundEnabled(!soundEnabled);
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    applySoundState();
  }

  const btn = document.getElementById('sound-btn');
  if (btn) {
    btn.style.transform = 'scale(0.9)';
    setTimeout(() => { btn.style.transform = ''; }, 100);
  }
}

// Перехват на уровне document с capture: true - срабатывает РАНЬШЕ canvas
function isInSoundBtn(target) {
  let el = target;
  while (el && el !== document.body) {
    if (el.id === 'sound-btn') return true;
    el = el.parentElement;
  }
  return false;
}

// Используем ТОЛЬКО pointerdown - unified event для touch+mouse, без double fire
document.addEventListener('pointerdown', (e) => {
  if (isInSoundBtn(e.target)) {
    e.stopPropagation();
    e.preventDefault();
    toggleSound();
  }
}, { capture: true });

// Fallback для браузеров без PointerEvent (старый Safari iOS < 13)
if (!window.PointerEvent) {
  document.addEventListener('touchstart', (e) => {
    if (isInSoundBtn(e.target)) {
      e.stopPropagation();
      e.preventDefault();
      toggleSound();
    }
  }, { capture: true, passive: false });
}

// Блокируем click чтобы не доходил до canvas / other handlers
document.addEventListener('click', (e) => {
  if (isInSoundBtn(e.target)) {
    e.stopPropagation();
    e.preventDefault();
  }
}, { capture: true });
