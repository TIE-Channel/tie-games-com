import { audioCtx, createAudioGraph } from './engine.js';
import {
  playBass, playBirdCall, playChug, playClap, playCrash, playHH, playKick, playLead, playOrgan,
  playPowerChord, playSnare
} from './instruments.js';
import {
  BASS_PROG, BIRD_PATTERN, CHORD_ROOTS, LEAD_RIFF, NOTE, PATTERN, PATTERN_LEN, POWER_PATTERN, STEP_SEC,
  mutateMusic
} from './song.js';
import { STATE, game } from '../core/state.js';
import { onBeat } from '../game/beat.js';

export let musicStartTime = 0;
let lastSteppedAt = -1;

let schedulerTimer = null;
let hasLoggedError = false;

export function initAudio() {
  if (createAudioGraph()) startSequencer();
}

// Перезапускает отсчёт шагов: шаг 0 прозвучит через delay секунд
export function restartMusicClock(delay) {
  if (!audioCtx) return;
  musicStartTime = audioCtx.currentTime + delay;
  lastSteppedAt = -1;
}

function startSequencer() {
  restartMusicClock(0.1);
  if (schedulerTimer) clearInterval(schedulerTimer);
  schedulerTimer = setInterval(audioTick, 40);
}

function audioTick() {
  if (!audioCtx) return;
  // Если игра на паузе - не возобновляем AudioContext и не планируем ноты
  // (без этой проверки suspend() из pauseGame() автоматически отменяется)
  if (game.paused) return;
  // Браузеры могут усыпить контекст - реанимируем
  if (audioCtx.state === 'suspended') audioCtx.resume();
  if (game.state !== STATE.RUN) return;

  const now = audioCtx.currentTime;
  const LOOKAHEAD = 0.25; // планируем на 250мс вперед

  // Если отстали больше чем на секунду (фоновый таб или тяжелый стуттер) - прыгаем вперед
  const nextStepTime = musicStartTime + (lastSteppedAt + 1) * STEP_SEC;
  if (now - nextStepTime > 1.0) {
    const currentPos = Math.floor((now - musicStartTime) / STEP_SEC);
    lastSteppedAt = currentPos - 1;
  }

  // Планируем все шаги внутри окна lookahead
  while (true) {
    const next = lastSteppedAt + 1;
    const stepTime = musicStartTime + next * STEP_SEC;
    if (stepTime >= now + LOOKAHEAD) break;
    lastSteppedAt = next;
    if (lastSteppedAt < 0) continue;
    // Пропущенные шаги - не воспроизводим чтоб не было каши, но onBeat срабатывает
    if (stepTime < now - 0.05) {
      onBeat(lastSteppedAt, lastSteppedAt % PATTERN_LEN);
      continue;
    }
    // Планируем точно в момент шага (Web Audio выстроит в очередь)
    const t = Math.max(stepTime, now + 0.005);
    executeStep(lastSteppedAt, t);
  }
}

function executeStep(step, t) {
  const p = step % PATTERN_LEN;
  const bar4 = Math.floor(step / PATTERN_LEN) % 4;
  // Мутация музыки в начале нового куплета
  if (step > 0 && step % 256 === 0) mutateMusic();

  try {
    playStep(step, p, bar4, t);
  } catch (e) {
    // Ошибка в одной ноте не должна ломать планировщик
    if (!hasLoggedError) console.warn('[Audio] step', step, e);
    hasLoggedError = true;
  }
  onBeat(step, p);
}

// Чем больше очков, тем больше инструментов
function playStep(step, p, bar4, t) {
  const rootFreq = NOTE[BASS_PROG[bar4]];

  if (PATTERN.kick[p]) playKick(t);
  if (PATTERN.snare[p]) playSnare(t);
  if (PATTERN.hh[p]) playHH(t);
  if (PATTERN.clap[p]) playClap(t);
  if (p === 0 && bar4 === 0 && step > 0) playCrash(t);
  if (p % 2 === 0) playBass(t, rootFreq);
  if (PATTERN.chug[p] && game.score > 50) playChug(t, rootFreq);
  if (p === 0 && game.score > 100) playOrgan(t, NOTE[CHORD_ROOTS[bar4]], STEP_SEC * PATTERN_LEN * 0.95);
  if (POWER_PATTERN[step % POWER_PATTERN.length]) playPowerChord(t, rootFreq);
  if (BIRD_PATTERN[step % BIRD_PATTERN.length]) playBirdCall(t);
  if (game.score > 300) {
    const note = LEAD_RIFF[bar4][p];
    if (note) playLead(t, NOTE[note], 0.18);
  }
}
