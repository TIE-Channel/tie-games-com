// Музыка финала - грустная мелодия в духе "Chi Mai" Эннио Морриконе. Фразы повторяются бесконечно,
// а тембр мелодии каждый раз меняется
import { audioCtx, makeNoise } from './engine.js';
import { exp, lin, playNoise, playTone, playVoice } from './synth.js';

const BEAT_SEC = 0.5; // 120 BPM

let outroNextScheduleAt = 0;
let phrasesPlayed = 0;

// Ноты фраз в ля миноре: f - частота, d - длительность в долях
const CHI_MAI_PHRASES = [
  // Фраза 1: A4 → C5 → B4 → A4 (нисходящая, грустная)
  [{f: 440.00, d: 1.5}, {f: 523.25, d: 0.5}, {f: 493.88, d: 1.0}, {f: 440.00, d: 2.0}],
  // Фраза 2: A4 → C5 → E5 → D5 → C5 (взлёт и падение)
  [{f: 440.00, d: 1.0}, {f: 523.25, d: 1.0}, {f: 659.25, d: 1.5}, {f: 587.33, d: 0.5}, {f: 523.25, d: 2.0}],
  // Фраза 3: G4 → A4 → B4 → A4 (мягкое колыхание)
  [{f: 392.00, d: 1.5}, {f: 440.00, d: 0.5}, {f: 493.88, d: 1.0}, {f: 440.00, d: 2.0}],
  // Фраза 4: F4 → E4 → D4 → E4 (тихое разрешение)
  [{f: 349.23, d: 1.0}, {f: 329.63, d: 1.0}, {f: 293.66, d: 1.0}, {f: 329.63, d: 2.0}]
];

// Аккорды басовой партии под каждую фразу - простая прогрессия Am - C - F - Em
const CHI_MAI_BASS_CHORDS = [
  [110, 130.81, 164.81],  // Am: A2, C3, E3
  [130.81, 164.81, 196],  // C:  C3, E3, G3
  [87.31, 110, 130.81],   // F:  F2, A2, C3 (Fmaj)
  [82.41, 98, 123.47]     // Em: E2, G2, B2
];

// === ТЕМБРЫ МЕЛОДИИ ===
// Каждый тембр - функция (t, f, dur): начало ноты, частота, длительность

// Поддержка октавой ниже
const lowOctave = (t, f, dur, peak, attack, type = 'sine') =>
  playTone(t, { type, freq: f / 2, env: [0, lin(peak, attack), exp(0.001, dur * 0.85)], stop: dur });

function piano(t, f, dur) {
  playTone(t, {
    type: 'triangle',
    freq: f,
    env: [0, lin(0.14, 0.02), exp(0.05, dur * 0.4), exp(0.001, dur * 0.95)],
    stop: dur
  });
  playTone(t, { freq: f * 2, env: [0, lin(0.05, 0.02), exp(0.001, dur * 0.7)], stop: dur });
  lowOctave(t, f, dur, 0.06, 0.05);
}

function pedalPiano(t, f, dur) {
  playTone(t, {
    type: 'square',
    freq: f,
    filter: { type: 'lowpass', freq: [2500, exp(800, dur * 0.6)], q: 0.7 },
    env: [0, lin(0.10, 0.015), exp(0.04, dur * 0.4), exp(0.001, dur * 0.98)],
    stop: dur
  });
  playTone(t, { freq: f, env: [0, lin(0.07, 0.02), exp(0.001, dur * 0.85)], stop: dur });
  lowOctave(t, f, dur, 0.05, 0.05);
}

function warmStrings(t, f, dur) {
  playTone(t, {
    type: 'sawtooth',
    freq: f,
    filter: { type: 'lowpass', freq: 1500, q: 1 },
    env: [0, lin(0.10, 0.15), lin(0.08, dur * 0.7), exp(0.001, dur * 0.95)],
    stop: dur
  });
  lowOctave(t, f, dur, 0.06, 0.10);
}

// Две пилы с расстройкой в 3 цента дают лёгкий хорус
function stringEnsemble(t, f, dur) {
  playVoice(t, [{ type: 'sawtooth', freq: f * 0.997 }, { type: 'sawtooth', freq: f * 1.003 }], {
    filter: { type: 'lowpass', freq: 1800, q: 0.8 },
    env: [0, lin(0.07, 0.20), lin(0.06, dur * 0.7), exp(0.001, dur * 0.95)],
    stop: dur
  });
  lowOctave(t, f, dur, 0.05, 0.10, 'triangle');
}

function flute(t, f, dur) {
  playTone(t, {
    freq: f,
    vibrato: { rate: 4.5, depth: f * 0.012 },
    env: [0, lin(0.13, 0.05), lin(0.10, dur * 0.7), exp(0.001, dur * 0.95)],
    stop: dur
  });
  playTone(t, { freq: f * 1.5, env: [0, lin(0.04, 0.05), exp(0.001, dur * 0.85)], stop: dur });
}

// Быстрое вибрато и глиссандо от -10 центов в начале ноты
function sopranoFlute(t, f, dur) {
  playTone(t, {
    freq: [f * 0.994, exp(f, 0.08)],
    vibrato: { rate: 6.5, depth: f * 0.008 },
    env: [0, lin(0.12, 0.04), lin(0.09, dur * 0.6), exp(0.001, dur * 0.95)],
    stop: dur
  });
  playTone(t, {
    type: 'triangle',
    freq: f * 2,
    env: [0, lin(0.025, 0.05), exp(0.001, dur * 0.7)],
    stop: dur
  });
}

function mellotronFlute(t, f, dur) {
  playTone(t, {
    freq: f,
    vibrato: { rate: 3.0, depth: f * 0.015 },
    filter: { type: 'lowpass', freq: 1800, q: 0.5 },
    env: [0, lin(0.11, 0.12), lin(0.10, dur * 0.8), exp(0.001, dur * 0.98)],
    stop: dur
  });
  lowOctave(t, f, dur, 0.05, 0.10);
}

function vibraphone(t, f, dur) {
  playTone(t, { freq: f, env: [0, lin(0.16, 0.005), exp(0.001, dur * 1.1)], stop: dur + 0.1 });
  playTone(t, { freq: f * 3.5, env: [0, lin(0.04, 0.005), exp(0.001, dur * 0.4)], stop: dur });
  lowOctave(t, f, dur, 0.06, 0.02);
}

// Обертоны 2.76x и 5.4x характерны для колокола
function tubularBells(t, f, dur) {
  playTone(t, {
    freq: f,
    env: [0, lin(0.13, 0.003), exp(0.04, dur * 0.5), exp(0.001, dur)],
    stop: dur + 0.1
  });
  playTone(t, { freq: f * 2.76, env: [0, lin(0.05, 0.005), exp(0.001, dur * 0.6)], stop: dur });
  playTone(t, { freq: f * 5.4, env: [0, lin(0.02, 0.005), exp(0.001, dur * 0.3)], stop: dur });
  lowOctave(t, f, dur, 0.06, 0.02);
}

// Инструмент меняется каждую фразу, его разновидность - каждый полный круг из четырёх фраз
const MELODY_INSTRUMENTS = [
  [piano, pedalPiano],
  [warmStrings, stringEnsemble],
  [flute, sopranoFlute, mellotronFlute],
  [vibraphone, tubularBells]
];

// === АККОМПАНЕМЕНТ === dur - длина фразы в секундах

function playPads(t0, dur, chord) {
  // Бас - тоника на октаву ниже
  playTone(t0, {
    freq: chord[0] / 2,
    env: [0, lin(0.15, 0.5), lin(0.13, dur - 0.5), lin(0, dur)],
    stop: dur + 0.1
  });
  // Струнные с медленной атакой
  const peaks = [0.07, 0.05, 0.04];
  chord.forEach((f, i) => playTone(t0, {
    type: 'sawtooth',
    freq: f,
    vibrato: { rate: 4.5, depth: f * 0.005 },
    filter: { type: 'lowpass', freq: 1200, q: 1 },
    env: [0, lin(peaks[i], 1.0), lin(peaks[i] * 0.85, dur - 1), lin(0, dur)],
    stop: dur + 0.1
  }));
}

// Перебор аккорда восьмыми, вверх-вниз
function playArpeggio(t0, dur, chord) {
  const interval = BEAT_SEC / 2;
  const count = Math.floor(dur / interval);
  const pattern = [chord[0] * 2, chord[1] * 2, chord[2] * 2, chord[1] * 2];
  for (let i = 0; i < count; i++) {
    const t = t0 + i * interval;
    if (t > t0 + dur - 0.3) break;
    playTone(t, {
      type: 'triangle',
      freq: pattern[i % pattern.length],
      env: [0, lin(0.04, 0.005), exp(0.001, 0.35)],
      stop: 0.4
    });
  }
}

function playDrums(t0, dur, beats) {
  // Бас-барабан на сильные доли
  for (let b = 0; b < Math.floor(beats); b += 2) {
    const t = t0 + b * BEAT_SEC;
    if (t > t0 + dur - 0.3) break;
    playTone(t, { freq: [70, exp(35, 0.18)], env: [0, lin(0.10, 0.005), exp(0.001, 0.22)], stop: 0.25 });
  }
  // Тихий шейкер восьмыми, с акцентом на сильных
  for (let b = 0; b < Math.floor(beats * 2); b++) {
    const t = t0 + b * (BEAT_SEC / 2);
    if (t > t0 + dur - 0.2) break;
    playNoise(t, makeNoise(0.06), {
      filter: { type: 'highpass', freq: 4000 },
      env: [b % 2 === 0 ? 0.025 : 0.015, exp(0.001, 0.06)]
    });
  }
}

// Планирует следующую фразу с момента t0, возвращает время её окончания
function scheduleOutroBlock(t0) {
  const index = phrasesPlayed++;
  const phrase = CHI_MAI_PHRASES[index % CHI_MAI_PHRASES.length];
  const chord = CHI_MAI_BASS_CHORDS[index % CHI_MAI_PHRASES.length];
  const variants = MELODY_INSTRUMENTS[index % MELODY_INSTRUMENTS.length];
  const playNote = variants[Math.floor(index / MELODY_INSTRUMENTS.length) % variants.length];

  let beats = 0;
  for (const n of phrase) beats += n.d;
  const dur = beats * BEAT_SEC;

  playPads(t0, dur, chord);
  playArpeggio(t0, dur, chord);
  let t = t0 + 0.2;
  for (const n of phrase) {
    playNote(t, n.f, n.d * BEAT_SEC);
    t += n.d * BEAT_SEC;
  }
  playDrums(t0, dur, beats);
  return t0 + dur;
}

export function playOutroMelody() {
  if (!audioCtx) return;
  phrasesPlayed = 0;
  outroNextScheduleAt = scheduleOutroBlock(audioCtx.currentTime + 0.1) - 1; // фразы перекрываются на секунду
  // Всплеск, когда рыба ныряет
  playNoise(audioCtx.currentTime + 6, makeNoise(0.5, (x) => Math.exp(-x * 4)), {
    filter: { type: 'highpass', freq: 800 },
    env: [0.10]
  });
}

export function stopOutroMusic() {
  outroNextScheduleAt = 0;
}

// Тик планировщика бесконечной музыки - вызывается из updateOutro
export function tickOutroMusic() {
  if (!audioCtx) return;
  if (outroNextScheduleAt > 0 && audioCtx.currentTime >= outroNextScheduleAt - 2) {
    outroNextScheduleAt = scheduleOutroBlock(outroNextScheduleAt) - 1;
  }
}
