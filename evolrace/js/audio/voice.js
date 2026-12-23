import { audioCtx, masterOut } from './engine.js';

// Вокальный хук "Right Here Right Now" - формантный синтез
function speakSyllable(t, dur, formants, pitch) {
  if (!audioCtx) return;
  pitch = pitch || 130;
  const carrier = audioCtx.createOscillator();
  carrier.type = 'sawtooth';
  carrier.frequency.value = pitch;
  const vibrato = audioCtx.createOscillator();
  vibrato.frequency.value = 5;
  const vibratoGain = audioCtx.createGain();
  vibratoGain.gain.value = 4;
  vibrato.connect(vibratoGain).connect(carrier.frequency);
  // Общий вых-гейн (envelope) - громкость между прошлой и текущей
  const out = audioCtx.createGain();
  out.gain.setValueAtTime(0, t);
  out.gain.linearRampToValueAtTime(0.33, t + 0.015);
  out.gain.linearRampToValueAtTime(0.27, t + dur * 0.7);
  out.gain.linearRampToValueAtTime(0, t + dur);
  out.connect(masterOut);
  // Прямой "сухой" сигнал чтобы голос звучал плотно
  const dryGain = audioCtx.createGain();
  dryGain.gain.value = 0.09;
  carrier.connect(dryGain).connect(out);
  // Формантные фильтры
  for (let i = 0; i < formants.length; i++) {
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = formants[i];
    filter.Q.value = 3 + i;
    const fg = audioCtx.createGain();
    fg.gain.value = 0.5 / (i + 1);
    carrier.connect(filter).connect(fg).connect(out);
  }
  carrier.start(t);
  vibrato.start(t);
  carrier.stop(t + dur + 0.1);
  vibrato.stop(t + dur + 0.1);
}

export function speakHook() {
  if (!audioCtx) return;
  const t = audioCtx.currentTime + 0.05;
  // Right - "ai" дифтонг
  speakSyllable(t,        0.18, [730, 1090, 2440], 130);
  // Here - "ee"
  speakSyllable(t + 0.20, 0.22, [270, 2290, 3010], 145);
  // Right
  speakSyllable(t + 0.55, 0.18, [730, 1090, 2440], 130);
  // Now - "ow"
  speakSyllable(t + 0.75, 0.30, [570, 840, 2410], 110);
}
