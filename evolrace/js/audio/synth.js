// Кирпичики синтеза: нота с огибающей и шумовой удар. Из них собраны все инструменты.
import { audioCtx, masterOut } from './engine.js';

// Участки огибающей: дойти до value через dt секунд после начала ноты
export const lin = (value, dt) => ({ value, dt });
export const exp = (value, dt) => ({ value, dt, exponential: true });

function applyEnvelope(param, t, [start, ...segments]) {
  if (segments.length === 0) {
    param.value = start;
    return;
  }
  param.setValueAtTime(start, t);
  for (const s of segments) {
    if (s.exponential) param.exponentialRampToValueAtTime(s.value, t + s.dt);
    else param.linearRampToValueAtTime(s.value, t + s.dt);
  }
}

// freq фильтра - число или огибающая [начало, участки...]
function createFilter(t, { type, freq, q }) {
  const node = audioCtx.createBiquadFilter();
  node.type = type;
  applyEnvelope(node.frequency, t, [].concat(freq));
  if (q !== undefined) node.Q.value = q;
  return node;
}

// Соединяет источник с выходом через необязательный фильтр и громкость с огибающей
function route(t, sources, { filter, env, out = masterOut }) {
  const gain = audioCtx.createGain();
  applyEnvelope(gain.gain, t, env);
  let input = gain;
  if (filter) {
    input = createFilter(t, filter);
    input.connect(gain);
  }
  for (const s of sources) s.connect(input);
  gain.connect(out);
}

// Один или несколько осцилляторов с общей огибающей.
//   oscillators - [{ type, freq }], freq - число или огибающая [начало, участки...]
//   env         - огибающая громкости [начало, участки...]
//   stop        - через сколько секунд остановить
//   vibrato     - { rate, depth } в герцах
export function playVoice(t, oscillators, { stop, vibrato, ...routing }) {
  if (!audioCtx) return;
  const nodes = oscillators.map(({ type = 'sine', freq }) => {
    const o = audioCtx.createOscillator();
    o.type = type;
    applyEnvelope(o.frequency, t, [].concat(freq));
    return o;
  });
  route(t, nodes, routing);
  if (vibrato) {
    const lfo = audioCtx.createOscillator();
    lfo.frequency.value = vibrato.rate;
    const depth = audioCtx.createGain();
    depth.gain.value = vibrato.depth;
    lfo.connect(depth);
    for (const o of nodes) depth.connect(o.frequency);
    nodes.push(lfo);
  }
  for (const o of nodes) {
    o.start(t);
    o.stop(t + stop);
  }
}

// Самый частый случай - один осциллятор
export function playTone(t, { type, freq, ...options }) {
  playVoice(t, [{ type, freq }], options);
}

export function playNoise(t, buffer, routing) {
  if (!audioCtx) return;
  const source = audioCtx.createBufferSource();
  source.buffer = buffer;
  route(t, [source], routing);
  source.start(t);
}
