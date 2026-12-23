// Seeded RNG - один и тот же seed даёт одинаковые препятствия каждую игру
let rngSeed = 0;

export function srand() {
  rngSeed = (rngSeed * 1664525 + 1013904223) | 0;
  return ((rngSeed >>> 0) % 1000000) / 1000000;
}

export function resetRng() { rngSeed = 7331; }
resetRng();
