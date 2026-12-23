// Звук заставки: бульканье под водой и всплеск, когда рыба выпрыгивает
import { audioCtx, makeNoise } from './engine.js';
import { exp, lin, playNoise, playTone } from './synth.js';

export function playIntroMelody() {
  if (!audioCtx) return;
  const t0 = audioCtx.currentTime + 0.1;

  // Бульканье до выныривания
  for (let i = 0; i < 12; i++) {
    const t = t0 + 0.1 + i * 0.11 + Math.random() * 0.06;
    if (t > t0 + 0.5) break;
    const freq = 600 + Math.random() * 600;
    playTone(t, {
      freq: [freq, exp(freq * 0.4, 0.12)],
      env: [0, lin(0.08, 0.005), exp(0.001, 0.13)],
      stop: 0.15
    });
  }

  const splashT = t0 + 0.7;
  // Высокочастотный шум - "разбрызгивание"
  playNoise(splashT, makeNoise(0.6, (x) => Math.exp(-x * 4)), {
    filter: { type: 'highpass', freq: 2000 },
    env: [0.32]
  });
  // Средние частоты - "хлюп" воды
  playNoise(splashT, makeNoise(0.4, (x) => Math.exp(-x * 6)), {
    filter: { type: 'bandpass', freq: 800, q: 1.5 },
    env: [0.28]
  });
  // Низкий "шлёп" - тело рассекает воду
  playTone(splashT, { freq: [180, exp(60, 0.15)], env: [0, lin(0.20, 0.005), exp(0.001, 0.18)], stop: 0.2 });
  // Пузырьки сразу после всплеска (вода стекает с рыбы)
  for (let i = 0; i < 6; i++) {
    const t = splashT + 0.15 + i * 0.05 + Math.random() * 0.04;
    const freq = 1000 + Math.random() * 600;
    playTone(t, {
      freq: [freq, exp(freq * 0.5, 0.08)],
      env: [0, lin(0.06, 0.005), exp(0.001, 0.1)],
      stop: 0.12
    });
  }
}
