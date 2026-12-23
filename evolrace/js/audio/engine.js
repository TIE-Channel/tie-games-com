// Аудиограф: контекст, общая громкость и шины, к которым подключаются инструменты
const MASTER_VOLUME = 0.85;

export let audioCtx = null;

// Sound mute state (saved in localStorage)
export let soundEnabled = (() => {
  try { return localStorage.getItem('evolrace_sound_off') !== '1'; }
  catch (e) { return true; }
})();

// Готовые шумовые буферы ударных
export let noises = null;

// Мастер-маршрут и общие узлы обработки
export let distBus = null;
export let masterOut = null;

// Создаёт AudioContext и общие узлы. true - если контекст создан именно этим вызовом
export function createAudioGraph() {
  if (audioCtx) return false;
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    noises = {
      hat: makeNoise(0.05),
      snare: makeNoise(0.12, (x) => Math.pow(1 - x, 2)),
      clap: makeNoise(0.06, (x) => Math.pow(1 - x, 2.5)),
      crash: makeNoise(0.6, (x) => Math.pow(1 - x, 0.6))
    };

    // --- Мастер-маршрут ---
    // Общая шина искажения для всех "гитарных" инструментов (один WaveShaper на всё)
    distBus = audioCtx.createWaveShaper();
    distBus.curve = makeDistortionCurve(40);
    distBus.oversample = '2x';
    const postLP = audioCtx.createBiquadFilter();
    postLP.type = 'lowpass';
    postLP.frequency.value = 3500;
    distBus.connect(postLP);

    // Компрессор на мастере - ограничивает пики когда много инструментов
    const comp = audioCtx.createDynamicsCompressor();
    comp.threshold.value = -6;
    comp.knee.value = 4;
    comp.ratio.value = 4;
    comp.attack.value = 0.003;
    comp.release.value = 0.1;
    postLP.connect(comp);

    masterOut = audioCtx.createGain();
    masterOut.gain.value = soundEnabled ? MASTER_VOLUME : 0;
    comp.connect(masterOut);
    masterOut.connect(audioCtx.destination);

    return true;
  } catch (e) {
    audioCtx = null;
    return false;
  }
}

// Белый шум длиной sec секунд. shape(x) - громкость в точке x (0..1)
export function makeNoise(sec, shape) {
  const len = Math.floor(sec * audioCtx.sampleRate);
  const buffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const sample = Math.random() * 2 - 1;
    data[i] = shape ? sample * shape(i / len) : sample;
  }
  return buffer;
}

// Кривая искажения для рокового тона
function makeDistortionCurve(amount) {
  const n = 256;
  const deg = Math.PI / 180;
  const curve = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curve[i] = (3 + amount) * x * 20 * deg / (Math.PI + amount * Math.abs(x));
  }
  return curve;
}

// Плавно выставляет громкость мастера по текущему soundEnabled
export function applySoundGain() {
  if (!audioCtx || !masterOut) return;
  const target = soundEnabled ? MASTER_VOLUME : 0;
  try { masterOut.gain.setTargetAtTime(target, audioCtx.currentTime, 0.02); }
  catch (e) { masterOut.gain.value = target; }
}

export function setSoundEnabled(on) {
  soundEnabled = on;
  try {
    if (on) localStorage.removeItem('evolrace_sound_off');
    else localStorage.setItem('evolrace_sound_off', '1');
  } catch (e) {}
}
