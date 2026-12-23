// Прогрев во время логотипа: заставляет JIT мобильного WebView скомпилировать отрисовку и синтез звука
// заранее, чтобы игра не подтормаживала в первые секунды. На экране и в звуке ничего не заметно
import { audioCtx, masterOut } from '../audio/engine.js';
import {
  playBass, playBirdCall, playClap, playCrash, playHH, playKick, playLead, playPowerChord, playSnare
} from '../audio/instruments.js';
import { clearCanvas } from '../core/view.js';
import { BOSS_TYPES, createBoss } from '../game/bosses.js';
import { drawBoss } from '../render/bosses.js';
import { drawPlatform } from '../render/objects.js';
import { render } from '../render/render.js';
import { warmUpTutorial } from '../render/tutorial.js';
import { titleSprites } from '../screens/ready.js';

const OFFSCREEN = -1000;
const SILENCE_MS = 800; // дольше самого длинного прогреваемого звука

export function prewarm() {
  try {
    prewarmDrawing();
    prewarmAudio();
  } catch (e) {
    console.warn('[Prewarm] error:', e);
  }
}

function prewarmDrawing() {
  titleSprites();
  warmUpTutorial();
  for (let i = 0; i < 5; i++) render();
  for (const type of BOSS_TYPES) drawBoss(createBoss(type, { x: OFFSCREEN, y: OFFSCREEN, hp: 3 }));
  drawPlatform({ x: OFFSCREEN * 2, y: OFFSCREEN * 2, w: 80, h: 10 });
  clearCanvas();
}

function prewarmAudio() {
  // В браузере контекст спит до первого нажатия - прогрев прозвучал бы вместе с ним
  if (!audioCtx || audioCtx.state !== 'running') return;
  const volume = masterOut.gain.value;
  setMasterGain(0);

  const t = audioCtx.currentTime + 0.01;
  playKick(t);
  playSnare(t);
  playClap(t);
  playHH(t);
  playCrash(t);
  playBirdCall(t);
  playBass(t, 110);
  playLead(t, 220, 0.1);
  playPowerChord(t, 110);

  setTimeout(() => setMasterGain(volume), SILENCE_MS);
}

function setMasterGain(value) {
  masterOut.gain.cancelScheduledValues(audioCtx.currentTime);
  masterOut.gain.setValueAtTime(value, audioCtx.currentTime);
}
