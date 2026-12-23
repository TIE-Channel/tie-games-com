// Инструменты забега. Гитарные идут через общую шину искажения distBus
import { distBus, makeNoise, noises } from './engine.js';
import { exp, lin, playNoise, playTone, playVoice } from './synth.js';

export function playKick(t) {
  playTone(t, { freq: [180, exp(35, 0.12)], env: [0.55, exp(0.001, 0.3)], stop: 0.35 });
  // Щелчок для атаки
  playTone(t, { type: 'triangle', freq: 800, env: [0.25, exp(0.001, 0.02)], stop: 0.03 });
}

export function playSnare(t) {
  playNoise(t, noises.snare, { filter: { type: 'highpass', freq: 1200 }, env: [0.38, exp(0.001, 0.18)] });
  // Тональная атака
  playTone(t, { type: 'triangle', freq: [260, exp(110, 0.06)], env: [0.2, exp(0.001, 0.08)], stop: 0.1 });
}

export function playHH(t) {
  playNoise(t, noises.hat, { filter: { type: 'highpass', freq: 7000 }, env: [0.12, exp(0.001, 0.04)] });
}

export function playCrash(t) {
  playNoise(t, noises.crash, { filter: { type: 'highpass', freq: 4500 }, env: [0.18, exp(0.001, 0.9)] });
}

export function playClap(t) {
  // Хлопки - три слоя шумовых импульсов
  for (let i = 0; i < 3; i++) {
    playNoise(t + i * 0.012, noises.clap, {
      filter: { type: 'bandpass', freq: 1600, q: 1.2 },
      env: [0.14, exp(0.001, 0.09)]
    });
  }
}

export function playBass(t, freq) {
  const oscillators = [freq, freq * 1.008].map((f) => ({ type: 'sawtooth', freq: f }));
  playVoice(t, oscillators, {
    filter: { type: 'lowpass', freq: 850 },
    env: [0.22, exp(0.001, 0.18)],
    stop: 0.22,
    out: distBus
  });
}

export function playPowerChord(t, rootFreq) {
  const oscillators = [rootFreq, rootFreq * 1.5, rootFreq * 2].map((f) => ({ type: 'sawtooth', freq: f }));
  playVoice(t, oscillators, { env: [0.12, exp(0.001, 0.35)], stop: 0.4, out: distBus });
}

export function playLead(t, freq, dur) {
  playTone(t, {
    type: 'sawtooth',
    freq: freq,
    env: [0.001, lin(0.12, 0.01), exp(0.001, dur)],
    stop: dur + 0.05,
    out: distBus
  });
}

// Ритм-гитара palm mute
export function playChug(t, freq) {
  playTone(t, {
    type: 'sawtooth',
    freq: freq * 2,
    filter: { type: 'lowpass', freq: 650 },
    env: [0.07, exp(0.001, 0.07)],
    stop: 0.1,
    out: distBus
  });
}

// Орган - треугольная волна + квинта, удерживающийся пад
export function playOrgan(t, freq, dur) {
  const oscillators = [freq, freq * 1.5].map((f) => ({ type: 'triangle', freq: f }));
  playVoice(t, oscillators, {
    env: [0.001, lin(0.05, 0.05), lin(0.035, dur * 0.6), exp(0.001, dur)],
    stop: dur + 0.05
  });
}

// Птеродактиль - splash cymbal (короткий высокий звон, отличается от crash)
export function playBirdCall(t) {
  playNoise(t, makeNoise(0.4), {
    filter: { type: 'bandpass', freq: 7500, q: 3 },
    env: [0, lin(0.22, 0.003), exp(0.001, 0.35)]
  });
  playTone(t, { freq: [3200, exp(2400, 0.2)], env: [0, lin(0.08, 0.005), exp(0.001, 0.3)], stop: 0.35 });
}

// Гудок поезда
export function playTrainHorn(t) {
  playVoice(t, [{ type: 'sawtooth', freq: 150 }, { type: 'sine', freq: 220 }], {
    filter: { type: 'lowpass', freq: 600 },
    env: [0, lin(0.06, 0.1), lin(0.06, 0.7), lin(0, 1.0)],
    stop: 1.1
  });
}
