import { srand } from '../core/rng.js';

const BPM = 140;
export const STEP_SEC = 60 / BPM / 4;  // 16-е ноты
export const PATTERN_LEN = 16;
export const NOTE = {
  C2: 65.41, D2: 73.42,
  E2: 82.41, F2: 87.31, G2: 98.00, A2: 110.00, B2: 123.47,
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, B3: 246.94,
  C4: 261.63, D4: 293.66, E4: 329.63, G4: 392.00
};

// Рок паттерн (1 такт = 16 шестнадцатых)
export const PATTERN = {
  kick:  [1,0,0,0, 0,0,1,0, 1,0,0,0, 0,0,1,0],
  snare: [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
  hh:    [1,0,1,0, 1,0,1,0, 1,0,1,0, 1,0,1,0],
  clap:  [0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,0],
  chug:  [0,1,0,1, 0,1,0,1, 0,1,0,1, 0,1,0,1]
};

// 4-тактовая прогрессия корневых нот - мутирует каждый куплет
const INITIAL_BASS = ['A2', 'A2', 'G2', 'F2'];
const INITIAL_CHORDS = ['A3', 'A3', 'G3', 'F3'];
const INITIAL_RIFF = [
  ['A3', 0, 0, 0, 'C4', 0, 0, 0, 'D4', 0, 0, 0, 'E4', 0, 'D4', 0],
  ['G4', 0, 'E4', 0, 'D4', 0, 'C4', 0, 'A3', 0, 0, 0, 'E3', 0, 'G3', 0],
  ['G3', 0, 0, 0, 'B3', 0, 0, 0, 'D4', 0, 'C4', 0, 'B3', 0, 'G3', 0],
  ['F3', 0, 'A3', 0, 'C4', 0, 'D4', 0, 'E4', 0, 'D4', 0, 'C4', 0, 'A3', 0]
];
export let BASS_PROG = INITIAL_BASS;
export let CHORD_ROOTS = INITIAL_CHORDS;
export let LEAD_RIFF = INITIAL_RIFF;

// Возвращает мелодию к исходной прогрессии (ля минор) - в начале каждого забега
export function resetSong() {
  BASS_PROG = INITIAL_BASS;
  CHORD_ROOTS = INITIAL_CHORDS;
  LEAD_RIFF = INITIAL_RIFF;
}

// Заранее заготовленные минорные/блюзовые прогрессии
const PROGRESSIONS = [
  // i - VI - III - VII (Am - F - C - G)
  { bass: ['A2', 'F2', 'C3', 'G2'], chord: ['A3', 'F3', 'C4', 'G3'], scale: ['A3', 'C4', 'D4', 'E4', 'G4'] },
  // i - i - VII - VI (Am - Am - G - F)
  { bass: ['A2', 'A2', 'G2', 'F2'], chord: ['A3', 'A3', 'G3', 'F3'], scale: ['A3', 'C4', 'D4', 'E4', 'G4'] },
  // i - VII - VI - V (Em - D - C - B)
  { bass: ['E2', 'D2', 'C2', 'B2'], chord: ['E3', 'D3', 'C3', 'B3'], scale: ['E3', 'G3', 'A3', 'B3', 'D4'] },
  // i - iv - i - V (Dm - Gm - Dm - A)
  { bass: ['D2', 'G2', 'D2', 'A2'], chord: ['D3', 'G3', 'D3', 'A3'], scale: ['D4', 'F3', 'G3', 'A3', 'C4'] },
  // i - III - VII - iv (Em - G - D - Am)
  { bass: ['E2', 'G2', 'D2', 'A2'], chord: ['E3', 'G3', 'D3', 'A3'], scale: ['E3', 'G3', 'A3', 'B3', 'D4'] },
  // i - VI - VII - i (Am - F - G - Am) - блюзовая
  { bass: ['A2', 'F2', 'G2', 'A2'], chord: ['A3', 'F3', 'G3', 'A3'], scale: ['A3', 'C4', 'D4', 'E4', 'G4'] },
  // Гитарный фи-минор (Fm - Db - Bb - Eb)
  { bass: ['F2', 'D2', 'B2', 'E2'], chord: ['F3', 'D3', 'B3', 'E3'], scale: ['F3', 'A3', 'B3', 'C4', 'E4'] },
  // i - V - i - VII (Am - E - Am - G) - тёмная
  { bass: ['A2', 'E2', 'A2', 'G2'], chord: ['A3', 'E3', 'A3', 'G3'], scale: ['A3', 'B3', 'C4', 'E4', 'G4'] }
];

// 1 на перечисленных шагах, 0 на остальных
function stepPattern(length, activeSteps) {
  const pattern = new Array(length).fill(0);
  for (const step of activeSteps) pattern[step] = 1;
  return pattern;
}

// Где в 4-тактовом цикле (64 шага) играют power chord-ы. Под них же подстроены кактусы
export const POWER_PATTERN = stepPattern(64, [16, 24, 48, 56]);

// Птеродактили (цикл 128 шагов) попадают на синкопу между power chord-ами:
// появляются на шагах 4 и 36, а звук и прыжок приходятся на 36 и 68
export const BIRD_PATTERN = stepPattern(128, [36, 68]);
export const BIRD_SPAWN_STEPS = [4, 36];

const LEAD_RHYTHMS = [
  [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0],
  [1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
  [0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0],
  [1, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0]
];

const pick = (list) => list[Math.floor(srand() * list.length)];

// Новая прогрессия и новый риф из её гаммы - в начале каждого куплета
export function mutateMusic() {
  const { bass, chord, scale } = pick(PROGRESSIONS);
  BASS_PROG = bass;
  CHORD_ROOTS = chord;
  LEAD_RIFF = [];
  for (let bar = 0; bar < 4; bar++) {
    LEAD_RIFF.push(pick(LEAD_RHYTHMS).map((isNote) => (isNote ? pick(scale) : 0)));
  }
}
