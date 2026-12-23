import { game, pits } from './state.js';
import { GROUND_Y } from './view.js';

export function terrainHeight(screenX) {
  // Ямы - возвращают null, там нет земли
  for (const pit of pits) {
    if (screenX >= pit.x && screenX <= pit.x + pit.w) return null;
  }
  // Холмистый рельеф (комбинация двух синусов)
  const wx = screenX + game.terrainOffset;
  const hilly = Math.sin(wx * 0.005) * 10 + Math.sin(wx * 0.014) * 6;
  // flatGroundTimer:
  //   В НАЧАЛЕ игры: 300 → 0
  //     300..60  - ровно (flatness=1)
  //     60..0    - плавный переход к холмам (1→0)
  //   В КОНЦЕ перед outro: 360 → 0 (когда outroPendingTimer активен)
  //     360..300 - плавный переход от холмов к ровно (0→1)
  //     300..0   - ровно до outro (без обратного перехода!)
  let flatness = 0;
  if (game.flatGroundTimer > 0) {
    if (game.flatGroundTimer > 300) {
      // Конечный fade-in (только при подготовке к outro)
      flatness = (360 - game.flatGroundTimer) / 60;
    } else if (game.outroPendingTimer > 0) {
      // Готовимся к outro - всегда ровно, без обратного перехода
      flatness = 1;
    } else if (game.flatGroundTimer > 60) {
      flatness = 1;
    } else {
      // Начальный fade-out (только при старте игры)
      flatness = game.flatGroundTimer / 60;
    }
  }
  flatness = Math.max(0, Math.min(1, flatness));
  return GROUND_Y + hilly * (1 - flatness);
}
