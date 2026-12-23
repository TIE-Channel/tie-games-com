// Музыка титульного экрана - бесконечный funk, в котором меняются басовая линия и аккорды
import { audioCtx, makeNoise } from './engine.js';
import { exp, lin, playNoise, playTone } from './synth.js';

const BEAT_SEC = 0.5;                            // 120 BPM
const BLOCK_SEC = 3.0;                           // 6 долей
const STAB_TIMES = [0.25, 0.875, 1.625, 2.125];  // синкопы гитары

let readyNextScheduleAt = 0;
let blocksPlayed = 0;

// 4 басовых паттерна в Am (мутируют циклически)
const READY_FUNK_BASSES = [
  // Паттерн 1: классический funk slap
  [{f: 55, t: 0.0, d: 0.4}, {f: 55, t: 0.5, d: 0.2}, {f: 82.41, t: 0.75, d: 0.4}, {f: 55, t: 1.0, d: 0.3},
   {f: 65.41, t: 1.5, d: 0.4}, {f: 55, t: 2.0, d: 0.2}, {f: 49, t: 2.25, d: 0.3}, {f: 55, t: 2.5, d: 0.5}],
  // Паттерн 2: больше синкоп
  [{f: 55, t: 0.0, d: 0.3}, {f: 73.42, t: 0.375, d: 0.25}, {f: 55, t: 0.75, d: 0.4}, {f: 82.41, t: 1.25, d: 0.4},
   {f: 55, t: 1.75, d: 0.3}, {f: 87.31, t: 2.125, d: 0.4}, {f: 65.41, t: 2.625, d: 0.375}],
  // Паттерн 3: октавные прыжки
  [{f: 55, t: 0.0, d: 0.3}, {f: 110, t: 0.375, d: 0.2}, {f: 55, t: 0.625, d: 0.4}, {f: 65.41, t: 1.125, d: 0.3},
   {f: 110, t: 1.5, d: 0.2}, {f: 65.41, t: 1.75, d: 0.4}, {f: 49, t: 2.25, d: 0.3}, {f: 55, t: 2.625, d: 0.375}],
  // Паттерн 4: walking bass
  [{f: 55, t: 0.0, d: 0.5}, {f: 65.41, t: 0.625, d: 0.5}, {f: 73.42, t: 1.25, d: 0.5}, {f: 82.41, t: 1.875, d: 0.5},
   {f: 73.42, t: 2.5, d: 0.5}]
];

// 4 аккорда для гитарных stabs (Am7, Dm7, G7, Cmaj7) - jazzy funk прогрессия
const READY_FUNK_CHORDS = [
  [220, 261.63, 329.63, 392.00], // Am7: A, C, E, G
  [293.66, 349.23, 440, 523.25], // Dm7: D, F, A, C
  [196, 246.94, 293.66, 392.00], // G7:  G, B, D, F (G dom7)
  [261.63, 329.63, 392.00, 493.88] // Cmaj7: C, E, G, B
];

// Планирует следующий блок с момента t0, возвращает время его окончания
function scheduleReadyBlock(t0) {
  const index = blocksPlayed++;
  // Бас меняется каждый блок, аккорд - каждые два
  const bass = READY_FUNK_BASSES[index % READY_FUNK_BASSES.length];
  const chord = READY_FUNK_CHORDS[Math.floor(index / 2) % READY_FUNK_CHORDS.length];

  for (const n of bass) {
    playTone(t0 + n.t, {
      type: 'sawtooth',
      freq: [n.f * 1.005, exp(n.f, 0.05)],
      filter: { type: 'lowpass', freq: [450, exp(150, n.d)], q: 6 },
      env: [0, lin(0.16, 0.005), exp(0.001, n.d)],
      stop: n.d + 0.05
    });
  }

  const beats = Math.floor(BLOCK_SEC / BEAT_SEC);
  for (let b = 0; b < beats; b += 2) playFunkKick(t0 + b * BEAT_SEC);
  for (let b = 1; b < beats; b += 2) playFunkSnare(t0 + b * BEAT_SEC);

  const hatStep = BEAT_SEC / 2;
  for (let h = 0; h < Math.floor(BLOCK_SEC / hatStep); h++) playFunkHat(t0 + h * hatStep, h % 4 === 3);

  for (const dt of STAB_TIMES) {
    for (const f of chord) playGuitarStab(t0 + dt, f);
  }
  return t0 + BLOCK_SEC;
}

function playFunkKick(t) {
  playTone(t, { freq: [110, exp(40, 0.1)], env: [0, lin(0.20, 0.005), exp(0.001, 0.18)], stop: 0.2 });
}

function playFunkSnare(t) {
  playTone(t, {
    type: 'triangle',
    freq: [220, exp(180, 0.05)],
    env: [0, lin(0.08, 0.003), exp(0.001, 0.1)],
    stop: 0.12
  });
  playNoise(t, makeNoise(0.12), { filter: { type: 'highpass', freq: 1500 }, env: [0.14, exp(0.001, 0.12)] });
}

function playFunkHat(t, isOpen) {
  const dur = isOpen ? 0.12 : 0.04;
  playNoise(t, makeNoise(dur), {
    filter: { type: 'highpass', freq: 7000 },
    env: [isOpen ? 0.05 : 0.03, exp(0.001, dur)]
  });
}

function playGuitarStab(t, freq) {
  playTone(t, {
    type: 'sawtooth',
    freq: freq,
    filter: { type: 'bandpass', freq: [800, exp(2000, 0.1)], q: 4 },
    env: [0, lin(0.020, 0.005), exp(0.001, 0.18)],
    stop: 0.2
  });
}

function startReadyMusic() {
  blocksPlayed = 0;
  readyNextScheduleAt = scheduleReadyBlock(audioCtx.currentTime + 0.1) - 0.5; // блоки перекрываются
}

export function tickReadyMusic() {
  if (!audioCtx) return;
  if (readyNextScheduleAt === 0) {
    startReadyMusic();
  } else if (audioCtx.currentTime >= readyNextScheduleAt - 1) {
    readyNextScheduleAt = scheduleReadyBlock(readyNextScheduleAt) - 0.5;
  }
}

export function stopReadyMusic() {
  readyNextScheduleAt = 0;
}
