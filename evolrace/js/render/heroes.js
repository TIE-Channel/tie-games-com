import { C } from '../core/palette.js';
import { STATE, dino, game } from '../core/state.js';
import { ctx } from '../core/view.js';

// === Эволюция героя ===
// Стадия 0: Ящерица - маленькая, низкая, зелёно-жёлтая
export function drawLizard() {
  const x = dino.x, y = dino.y + 17; // +17 чтобы ноги касались GROUND_Y
  const lf = dino.legFrame;
  if (dino.ducking && dino.onGround) {
    ctx.fillStyle = '#7d9b3a';
    ctx.fillRect(x + 2, y + 12, 40, 12);
    ctx.fillStyle = '#a0c050';
    ctx.fillRect(x + 6, y + 18, 32, 4);
    ctx.fillStyle = '#fff';
    ctx.fillRect(x + 36, y + 14, 3, 3);
    ctx.fillStyle = '#000';
    ctx.fillRect(x + 37, y + 15, 2, 2);
    return;
  }
  // Хвост
  ctx.fillStyle = '#7d9b3a';
  ctx.fillRect(x - 8, y + 12, 12, 4);
  ctx.fillRect(x - 4, y + 10, 8, 6);
  // Туловище
  ctx.fillRect(x + 4, y + 8, 24, 14);
  // Голова
  ctx.fillRect(x + 24, y + 4, 18, 14);
  // Рот
  ctx.fillStyle = '#5a7220';
  ctx.fillRect(x + 38, y + 14, 4, 2);
  // Брюшко
  ctx.fillStyle = '#a8c060';
  ctx.fillRect(x + 8, y + 16, 18, 5);
  // Глаз
  ctx.fillStyle = '#fff';
  ctx.fillRect(x + 32, y + 7, 3, 3);
  ctx.fillStyle = '#000';
  ctx.fillRect(x + 33, y + 8, 2, 2);
  // Гребень
  ctx.fillStyle = '#5a7220';
  ctx.fillRect(x + 6, y + 6, 2, 3);
  ctx.fillRect(x + 12, y + 5, 2, 4);
  ctx.fillRect(x + 18, y + 6, 2, 3);
  // Лапки
  ctx.fillStyle = '#5a7220';
  if (!dino.onGround) {
    ctx.fillRect(x + 8, y + 22, 4, 4);
    ctx.fillRect(x + 22, y + 22, 4, 4);
  } else if (lf === 0) {
    ctx.fillRect(x + 8, y + 22, 4, 5);
    ctx.fillRect(x + 22, y + 22, 4, 4);
  } else {
    ctx.fillRect(x + 8, y + 22, 4, 4);
    ctx.fillRect(x + 22, y + 22, 4, 5);
  }
}

// Стадия 2: Прото-млекопитающее - покрыто шерстью, мордастое
function drawProtomammal() {
  const x = dino.x, y = dino.y;
  const lf = dino.legFrame;
  if (dino.ducking && dino.onGround) {
    ctx.fillStyle = '#8a6028';
    ctx.fillRect(x, y + 22, 50, 14);
    ctx.fillStyle = '#a87838';
    ctx.fillRect(x + 4, y + 28, 38, 6);
    ctx.fillStyle = '#5a3818';
    ctx.fillRect(x + 42, y + 24, 8, 8);
    ctx.fillStyle = '#fff';
    ctx.fillRect(x + 44, y + 26, 3, 3);
    ctx.fillStyle = '#000';
    ctx.fillRect(x + 45, y + 27, 2, 2);
    return;
  }
  ctx.fillStyle = '#8a6028';
  // Хвост-мех
  ctx.fillRect(x - 4, y + 22, 8, 8);
  ctx.fillRect(x - 6, y + 24, 4, 4);
  // Тело
  ctx.fillRect(x + 6, y + 18, 24, 18);
  // Голова с мордой
  ctx.fillRect(x + 22, y + 10, 22, 18);
  // Уши
  ctx.fillRect(x + 24, y + 6, 5, 6);
  ctx.fillRect(x + 36, y + 6, 5, 6);
  ctx.fillStyle = '#5a3818';
  ctx.fillRect(x + 25, y + 7, 3, 4);
  ctx.fillRect(x + 37, y + 7, 3, 4);
  // Морда
  ctx.fillStyle = '#a87838';
  ctx.fillRect(x + 36, y + 18, 10, 8);
  ctx.fillStyle = '#000';
  ctx.fillRect(x + 42, y + 19, 3, 3); // нос
  // Глаз
  ctx.fillStyle = '#fff';
  ctx.fillRect(x + 32, y + 14, 4, 4);
  ctx.fillStyle = '#000';
  ctx.fillRect(x + 33, y + 15, 2, 2);
  // Брюшко
  ctx.fillStyle = '#c89058';
  ctx.fillRect(x + 10, y + 26, 18, 8);
  // Шерсть-клочья
  ctx.fillStyle = '#5a3818';
  ctx.fillRect(x + 6, y + 16, 3, 3);
  ctx.fillRect(x + 15, y + 14, 2, 4);
  // Лапы
  ctx.fillStyle = '#5a3818';
  if (!dino.onGround) {
    ctx.fillRect(x + 10, y + 36, 5, 8);
    ctx.fillRect(x + 22, y + 36, 5, 8);
  } else if (lf === 0) {
    ctx.fillRect(x + 10, y + 36, 5, 10);
    ctx.fillRect(x + 22, y + 36, 5, 8);
  } else {
    ctx.fillRect(x + 10, y + 36, 5, 8);
    ctx.fillRect(x + 22, y + 36, 5, 10);
  }
}

// Стадия 3: Лемур - на четырёх с длинным хвостом
function drawLemur() {
  const x = dino.x, y = dino.y;
  const lf = dino.legFrame;
  if (dino.ducking && dino.onGround) {
    ctx.fillStyle = '#a89888';
    ctx.fillRect(x, y + 24, 50, 12);
    ctx.fillRect(x + 38, y + 18, 14, 12);
    ctx.fillStyle = '#fff';
    ctx.fillRect(x + 42, y + 20, 4, 4);
    ctx.fillStyle = '#000';
    ctx.fillRect(x + 43, y + 21, 2, 2);
    return;
  }
  // Длинный полосатый хвост
  ctx.fillStyle = '#a89888';
  ctx.fillRect(x - 8, y + 8, 6, 16);
  ctx.fillRect(x - 6, y + 16, 8, 6);
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(x - 8, y + 12, 6, 2);
  ctx.fillRect(x - 8, y + 18, 6, 2);
  ctx.fillRect(x - 6, y + 22, 8, 2);
  // Тело
  ctx.fillStyle = '#a89888';
  ctx.fillRect(x + 4, y + 20, 22, 18);
  ctx.fillStyle = '#d8c8a8';
  ctx.fillRect(x + 8, y + 26, 14, 10);
  // Голова
  ctx.fillStyle = '#a89888';
  ctx.fillRect(x + 22, y + 10, 22, 18);
  // Большие глаза - визитка лемура
  ctx.fillStyle = '#000';
  ctx.fillRect(x + 24, y + 14, 7, 7);
  ctx.fillRect(x + 35, y + 14, 7, 7);
  ctx.fillStyle = '#ff6020';
  ctx.fillRect(x + 26, y + 16, 3, 3);
  ctx.fillRect(x + 37, y + 16, 3, 3);
  ctx.fillStyle = '#000';
  ctx.fillRect(x + 27, y + 17, 1, 1);
  ctx.fillRect(x + 38, y + 17, 1, 1);
  // Морда
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(x + 30, y + 22, 8, 4);
  // Уши
  ctx.fillRect(x + 22, y + 8, 4, 6);
  ctx.fillRect(x + 40, y + 8, 4, 6);
  // Лапы
  if (!dino.onGround) {
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(x + 8, y + 38, 5, 7);
    ctx.fillRect(x + 22, y + 38, 5, 7);
  } else if (lf === 0) {
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(x + 8, y + 38, 5, 9);
    ctx.fillRect(x + 22, y + 38, 5, 7);
  } else {
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(x + 8, y + 38, 5, 7);
    ctx.fillRect(x + 22, y + 38, 5, 9);
  }
}

// Стадия 4: Обезьяна (горилла) - крупная, прямоходящая на полусогнутых
function drawApe() {
  const x = dino.x, y = dino.y;
  const lf = dino.legFrame;
  if (dino.ducking && dino.onGround) {
    ctx.fillStyle = '#3a2818';
    ctx.fillRect(x, y + 22, 52, 14);
    ctx.fillStyle = '#5a3828';
    ctx.fillRect(x + 6, y + 28, 38, 6);
    ctx.fillStyle = '#1a0e08';
    ctx.fillRect(x + 44, y + 22, 8, 10);
    ctx.fillStyle = '#fff';
    ctx.fillRect(x + 46, y + 24, 3, 3);
    ctx.fillStyle = '#000';
    ctx.fillRect(x + 47, y + 25, 2, 2);
    return;
  }
  ctx.fillStyle = '#3a2818';
  // Туловище мускулистое
  ctx.fillRect(x + 6, y + 16, 30, 24);
  // Голова
  ctx.fillRect(x + 12, y + 4, 22, 16);
  // Лицо светлее
  ctx.fillStyle = '#a87858';
  ctx.fillRect(x + 16, y + 8, 14, 10);
  ctx.fillStyle = '#000';
  ctx.fillRect(x + 18, y + 10, 3, 3);
  ctx.fillRect(x + 25, y + 10, 3, 3);
  ctx.fillStyle = '#1a0e08';
  ctx.fillRect(x + 20, y + 14, 6, 2);
  // Грудь
  ctx.fillStyle = '#5a3828';
  ctx.fillRect(x + 10, y + 20, 22, 14);
  // Длинные руки
  ctx.fillStyle = '#3a2818';
  if (lf === 0) {
    ctx.fillRect(x - 6, y + 16, 10, 22);
    ctx.fillRect(x + 38, y + 18, 10, 22);
  } else {
    ctx.fillRect(x - 6, y + 18, 10, 22);
    ctx.fillRect(x + 38, y + 16, 10, 22);
  }
  // Кулаки
  ctx.fillStyle = '#1a0e08';
  ctx.fillRect(x - 8, y + 36, 8, 6);
  ctx.fillRect(x + 40, y + 36, 8, 6);
  // Ноги
  ctx.fillStyle = '#3a2818';
  if (!dino.onGround) {
    ctx.fillRect(x + 10, y + 38, 8, 8);
    ctx.fillRect(x + 24, y + 38, 8, 8);
  } else if (lf === 0) {
    ctx.fillRect(x + 10, y + 38, 8, 10);
    ctx.fillRect(x + 24, y + 38, 8, 8);
  } else {
    ctx.fillRect(x + 10, y + 38, 8, 8);
    ctx.fillRect(x + 24, y + 38, 8, 10);
  }
}

// Стадия 5: Пещерный человек - с дубиной
function drawCaveman() {
  const x = dino.x, y = dino.y;
  const lf = dino.legFrame;
  if (dino.ducking && dino.onGround) {
    ctx.fillStyle = '#c89878';
    ctx.fillRect(x, y + 22, 52, 14);
    ctx.fillStyle = '#8a4828';
    ctx.fillRect(x, y + 22, 52, 4);
    ctx.fillStyle = '#fff';
    ctx.fillRect(x + 44, y + 26, 3, 3);
    ctx.fillStyle = '#000';
    ctx.fillRect(x + 45, y + 27, 2, 2);
    return;
  }
  // Голова с длинными волосами
  ctx.fillStyle = '#c89878';
  ctx.fillRect(x + 12, y + 4, 22, 18);
  // Длинные тёмные волосы
  ctx.fillStyle = '#3a2010';
  ctx.fillRect(x + 10, y, 26, 8);
  ctx.fillRect(x + 8, y + 4, 4, 12);
  ctx.fillRect(x + 34, y + 4, 4, 12);
  // Глаза
  ctx.fillStyle = '#fff';
  ctx.fillRect(x + 16, y + 10, 4, 3);
  ctx.fillRect(x + 26, y + 10, 4, 3);
  ctx.fillStyle = '#000';
  ctx.fillRect(x + 17, y + 11, 2, 2);
  ctx.fillRect(x + 27, y + 11, 2, 2);
  // Борода
  ctx.fillStyle = '#3a2010';
  ctx.fillRect(x + 14, y + 16, 18, 6);
  // Шкура на теле
  ctx.fillStyle = '#8a5828';
  ctx.fillRect(x + 6, y + 22, 32, 16);
  ctx.fillStyle = '#5a3818';
  ctx.fillRect(x + 6, y + 22, 32, 3);
  ctx.fillRect(x + 8, y + 38, 28, 2);
  // Дубинка в правой руке
  ctx.fillStyle = '#5a3018';
  ctx.fillRect(x + 38, y + 18, 6, 16);
  ctx.fillRect(x + 36, y + 14, 10, 8);
  // Рука держит
  ctx.fillStyle = '#c89878';
  if (lf === 0) {
    ctx.fillRect(x - 4, y + 22, 8, 18);
    ctx.fillRect(x + 36, y + 22, 6, 12);
  } else {
    ctx.fillRect(x - 4, y + 24, 8, 18);
    ctx.fillRect(x + 36, y + 20, 6, 12);
  }
  // Ноги
  ctx.fillStyle = '#c89878';
  if (!dino.onGround) {
    ctx.fillRect(x + 10, y + 38, 7, 8);
    ctx.fillRect(x + 24, y + 38, 7, 8);
  } else if (lf === 0) {
    ctx.fillRect(x + 10, y + 38, 7, 10);
    ctx.fillRect(x + 24, y + 38, 7, 8);
  } else {
    ctx.fillRect(x + 10, y + 38, 7, 8);
    ctx.fillRect(x + 24, y + 38, 7, 10);
  }
}

// Стадия 6: Античный воин в шлеме
function drawWarrior() {
  const x = dino.x, y = dino.y;
  const lf = dino.legFrame;
  if (dino.ducking && dino.onGround) {
    ctx.fillStyle = '#b85020';
    ctx.fillRect(x, y + 22, 52, 14);
    ctx.fillStyle = '#d4a040';
    ctx.fillRect(x + 40, y + 18, 12, 12);
    return;
  }
  // Бронзовый шлем с гребнем
  ctx.fillStyle = '#d4a040';
  ctx.fillRect(x + 12, y + 4, 22, 14);
  ctx.fillRect(x + 10, y + 14, 26, 6);
  // Красный гребень
  ctx.fillStyle = '#c83020';
  ctx.fillRect(x + 16, y - 2, 14, 6);
  ctx.fillStyle = '#8a2010';
  ctx.fillRect(x + 16, y, 14, 1);
  // Лицо
  ctx.fillStyle = '#c89878';
  ctx.fillRect(x + 18, y + 10, 12, 6);
  ctx.fillStyle = '#000';
  ctx.fillRect(x + 20, y + 12, 2, 2);
  ctx.fillRect(x + 26, y + 12, 2, 2);
  // Туника
  ctx.fillStyle = '#c83020';
  ctx.fillRect(x + 8, y + 20, 30, 18);
  // Доспех (нагрудник)
  ctx.fillStyle = '#d4a040';
  ctx.fillRect(x + 12, y + 22, 22, 12);
  ctx.fillStyle = '#a07020';
  ctx.fillRect(x + 14, y + 26, 18, 1);
  ctx.fillRect(x + 14, y + 30, 18, 1);
  // Меч в правой руке
  ctx.fillStyle = '#d0d0d0';
  ctx.fillRect(x + 42, y + 12, 4, 22);
  ctx.fillStyle = '#8a6028';
  ctx.fillRect(x + 40, y + 32, 8, 4);
  // Щит слева
  ctx.fillStyle = '#a05020';
  ctx.fillRect(x - 6, y + 18, 14, 18);
  ctx.fillStyle = '#d4a040';
  ctx.fillRect(x - 4, y + 22, 10, 10);
  // Ноги
  ctx.fillStyle = '#c89878';
  if (!dino.onGround) {
    ctx.fillRect(x + 10, y + 38, 7, 8);
    ctx.fillRect(x + 24, y + 38, 7, 8);
  } else if (lf === 0) {
    ctx.fillRect(x + 10, y + 38, 7, 10);
    ctx.fillRect(x + 24, y + 38, 7, 8);
  } else {
    ctx.fillRect(x + 10, y + 38, 7, 8);
    ctx.fillRect(x + 24, y + 38, 7, 10);
  }
}

// Стадия 7: Средневековый рыцарь в латах
function drawKnight() {
  const x = dino.x, y = dino.y;
  const lf = dino.legFrame;
  if (dino.ducking && dino.onGround) {
    ctx.fillStyle = '#8090a0';
    ctx.fillRect(x, y + 22, 52, 14);
    return;
  }
  // Шлем горшок с прорезью
  ctx.fillStyle = '#8090a0';
  ctx.fillRect(x + 12, y, 22, 18);
  ctx.fillStyle = '#000';
  ctx.fillRect(x + 16, y + 8, 14, 2); // прорезь
  // Перья на шлеме
  ctx.fillStyle = '#c83020';
  ctx.fillRect(x + 18, y - 5, 4, 8);
  ctx.fillRect(x + 24, y - 5, 4, 8);
  // Латы
  ctx.fillStyle = '#a8b0c0';
  ctx.fillRect(x + 6, y + 18, 32, 22);
  ctx.fillStyle = '#7080a0';
  ctx.fillRect(x + 6, y + 22, 32, 1);
  ctx.fillRect(x + 6, y + 28, 32, 1);
  ctx.fillRect(x + 6, y + 34, 32, 1);
  // Меч с прямым лезвием
  ctx.fillStyle = '#e0e0e8';
  ctx.fillRect(x + 42, y + 4, 4, 28);
  ctx.fillStyle = '#a8a8b0';
  ctx.fillRect(x + 38, y + 30, 12, 2);
  ctx.fillStyle = '#8a6028';
  ctx.fillRect(x + 42, y + 32, 4, 6);
  // Щит с гербом
  ctx.fillStyle = '#a02020';
  ctx.fillRect(x - 8, y + 16, 14, 20);
  ctx.fillStyle = '#e0c040';
  ctx.fillRect(x - 4, y + 20, 6, 8);
  ctx.fillRect(x - 6, y + 26, 10, 4);
  // Ноги в латах
  ctx.fillStyle = '#a8b0c0';
  if (!dino.onGround) {
    ctx.fillRect(x + 10, y + 40, 8, 8);
    ctx.fillRect(x + 24, y + 40, 8, 8);
  } else if (lf === 0) {
    ctx.fillRect(x + 10, y + 40, 8, 8);
    ctx.fillRect(x + 24, y + 40, 8, 6);
  } else {
    ctx.fillRect(x + 10, y + 40, 8, 6);
    ctx.fillRect(x + 24, y + 40, 8, 8);
  }
}

// Стадия 8: Космонавт - с шлемом-аквариумом
function drawAstronaut() {
  // Толстый парень с обложки Fatboy Slim "You've Come a Long Way, Baby"
  // ПРОФИЛЬ - смотрит вправо (как все остальные персонажи в направлении бега)
  // Красная футболка с белым кругом "1", тёмные очки, короткие тёмные волосы
  const x = dino.x, y = dino.y;
  const lf = dino.legFrame;
  if (dino.ducking && dino.onGround) {
    ctx.fillStyle = '#e8b890';
    ctx.fillRect(x + 16, y + 22, 14, 8);
    ctx.fillStyle = '#c83030';
    ctx.fillRect(x + 4, y + 26, 44, 10);
    ctx.fillStyle = '#000';
    ctx.fillRect(x + 26, y + 24, 6, 2);
    return;
  }

  // === ТЁМНЫЕ ВОЛОСЫ (затылок выступает влево, макушка) ===
  ctx.fillStyle = '#2a1810';
  ctx.fillRect(x + 14, y + 2, 22, 6);   // макушка
  ctx.fillRect(x + 12, y + 5, 6, 11);   // затылок (выступ влево)
  ctx.fillStyle = '#1a1008';
  ctx.fillRect(x + 14, y + 7, 4, 3);    // тёмная тень на затылке

  // === ГОЛОВА (профиль - face right) ===
  ctx.fillStyle = '#e8b890';
  ctx.fillRect(x + 18, y + 6, 18, 18);  // основная форма головы
  ctx.fillRect(x + 16, y + 10, 4, 10);  // часть лица за ухом

  // Нос торчит вправо
  ctx.fillRect(x + 36, y + 14, 2, 4);
  ctx.fillStyle = '#d8a070';
  ctx.fillRect(x + 36, y + 18, 2, 1);   // тень под носом

  // Пухлая щека (на видимой стороне)
  ctx.fillStyle = '#d8a070';
  ctx.fillRect(x + 32, y + 16, 4, 8);

  // Двойной подбородок (профиль - выступает вперёд-вниз)
  ctx.fillStyle = '#d09060';
  ctx.fillRect(x + 22, y + 22, 14, 4);
  ctx.fillStyle = '#c88858';
  ctx.fillRect(x + 24, y + 25, 10, 2);

  // === БОЛЬШИЕ ТЁМНЫЕ ОЧКИ (одно стекло + дужка назад) ===
  ctx.fillStyle = '#000';
  ctx.fillRect(x + 28, y + 10, 8, 7);   // стекло
  ctx.fillRect(x + 24, y + 12, 4, 1);   // дужка идёт к уху
  // Тёмное стекло
  ctx.fillStyle = '#202028';
  ctx.fillRect(x + 29, y + 11, 6, 5);
  // Блики
  ctx.fillStyle = '#606878';
  ctx.fillRect(x + 30, y + 11, 2, 1);
  ctx.fillStyle = '#808898';
  ctx.fillRect(x + 30, y + 11, 1, 1);

  // === УХО (на видимой левой стороне головы) ===
  ctx.fillStyle = '#d8a070';
  ctx.fillRect(x + 20, y + 14, 2, 4);

  // === РОТ (профильный - короткая линия на правой стороне) ===
  ctx.fillStyle = '#a06040';
  ctx.fillRect(x + 28, y + 21, 6, 1);

  // === ШЕЯ ===
  ctx.fillStyle = '#e8b890';
  ctx.fillRect(x + 24, y + 26, 10, 3);

  // === ЗАДНЯЯ РУКА (отведена назад во время бега) ===
  ctx.fillStyle = '#c83030';  // красный рукав
  ctx.fillRect(x + 6, y + 30, 10, 8);
  ctx.fillStyle = '#e8b890';  // кисть
  ctx.fillRect(x + 4, y + 38, 8, 6);
  ctx.fillStyle = '#d8a070';
  ctx.fillRect(x + 4, y + 42, 8, 2);

  // === КРАСНАЯ ФУТБОЛКА (профильный вид - тело развёрнуто вправо) ===
  ctx.fillStyle = '#c83030';
  ctx.fillRect(x + 14, y + 29, 26, 21);
  // Толстый живот выпирает ВПЕРЁД (вправо)
  ctx.fillRect(x + 38, y + 34, 4, 14);
  // Тень снизу - живот свисает
  ctx.fillStyle = '#902020';
  ctx.fillRect(x + 16, y + 44, 24, 6);
  ctx.fillRect(x + 38, y + 44, 4, 4);
  // Светлые блики сверху
  ctx.fillStyle = '#e84040';
  ctx.fillRect(x + 16, y + 30, 16, 2);

  // === БЕЛЫЙ КРУГ "1" НА ГРУДИ (виден частично сбоку) ===
  ctx.fillStyle = '#fff';
  ctx.fillRect(x + 23, y + 33, 13, 9);
  ctx.fillRect(x + 21, y + 35, 17, 5);
  // "1" - чёрная цифра на белом круге
  ctx.fillStyle = '#c83030';
  ctx.fillRect(x + 28, y + 35, 2, 6);
  ctx.fillRect(x + 26, y + 35, 2, 1);
  // Имитация мелкого текста
  ctx.fillStyle = '#fff';
  ctx.fillRect(x + 22, y + 30, 8, 1);

  // === ПЕРЕДНЯЯ РУКА (вытянута вперёд при беге, вправо) ===
  ctx.fillStyle = '#c83030';  // красный рукав
  ctx.fillRect(x + 38, y + 30, 8, 10);
  ctx.fillStyle = '#e8b890';  // кисть/предплечье
  ctx.fillRect(x + 40, y + 40, 8, 6);
  ctx.fillStyle = '#d8a070';  // тень кисти
  ctx.fillRect(x + 42, y + 44, 6, 2);

  // === НОГИ (одна впереди, одна сзади - бег профиль) ===
  ctx.fillStyle = '#3a2818';
  if (lf === 0) {
    // передняя впереди
    ctx.fillRect(x + 26, y + 50, 12, 2);
    ctx.fillRect(x + 12, y + 48, 12, 4);
  } else {
    // передняя приподнята
    ctx.fillRect(x + 26, y + 48, 12, 4);
    ctx.fillRect(x + 12, y + 50, 12, 2);
  }
  // Белые кроссовки
  ctx.fillStyle = '#f0f0f0';
  ctx.fillRect(x + 24, y + 51, 14, 1);
  ctx.fillRect(x + 10, y + 51, 14, 1);
}

// Стадия 9: Киборг - человек будущего с имплантами
export function drawCyborg() {
  const x = dino.x, y = dino.y;
  const lf = dino.legFrame;
  if (dino.ducking && dino.onGround) {
    ctx.fillStyle = '#404858';
    ctx.fillRect(x, y + 22, 52, 14);
    ctx.fillStyle = '#40ffff';
    ctx.fillRect(x + 40, y + 26, 4, 4);
    return;
  }
  // Голова - комбинация металл/кожа
  ctx.fillStyle = '#c89878';
  ctx.fillRect(x + 12, y + 4, 14, 18);
  ctx.fillStyle = '#404858';
  ctx.fillRect(x + 26, y + 4, 12, 18);
  // Имплант-глаз
  ctx.fillStyle = '#ff2040';
  ctx.fillRect(x + 28, y + 10, 6, 4);
  ctx.fillStyle = '#fff';
  ctx.fillRect(x + 30, y + 11, 2, 2);
  // Биологический глаз
  ctx.fillStyle = '#fff';
  ctx.fillRect(x + 16, y + 10, 4, 4);
  ctx.fillStyle = '#2080ff';
  ctx.fillRect(x + 17, y + 11, 2, 2);
  // Антенны/импланты
  ctx.fillStyle = '#c0c0c8';
  ctx.fillRect(x + 28, y, 2, 6);
  ctx.fillRect(x + 34, y, 2, 6);
  ctx.fillStyle = '#40ffff';
  ctx.fillRect(x + 28, y - 2, 2, 2);
  ctx.fillRect(x + 34, y - 2, 2, 2);
  // Тело - чёрный костюм с подсветкой
  ctx.fillStyle = '#1a1a28';
  ctx.fillRect(x + 6, y + 22, 32, 22);
  // Подсветка
  ctx.fillStyle = '#40ffff';
  ctx.fillRect(x + 18, y + 26, 8, 2);
  ctx.fillRect(x + 16, y + 32, 12, 2);
  ctx.fillRect(x + 20, y + 38, 4, 2);
  // Полоса на груди
  ctx.fillStyle = '#404858';
  ctx.fillRect(x + 6, y + 28, 32, 2);
  // Робо-руки
  ctx.fillStyle = '#404858';
  if (lf === 0) {
    ctx.fillRect(x - 2, y + 22, 6, 18);
    ctx.fillRect(x + 38, y + 22, 6, 18);
  } else {
    ctx.fillRect(x - 2, y + 24, 6, 18);
    ctx.fillRect(x + 38, y + 20, 6, 18);
  }
  ctx.fillStyle = '#c0c0c8';
  ctx.fillRect(x - 2, y + 38, 6, 4);
  ctx.fillRect(x + 38, y + 38, 6, 4);
  // Ноги робо
  ctx.fillStyle = '#404858';
  if (!dino.onGround) {
    ctx.fillRect(x + 10, y + 44, 8, 4);
    ctx.fillRect(x + 24, y + 44, 8, 4);
  } else if (lf === 0) {
    ctx.fillRect(x + 10, y + 42, 8, 6);
    ctx.fillRect(x + 24, y + 44, 8, 4);
  } else {
    ctx.fillRect(x + 10, y + 44, 8, 4);
    ctx.fillRect(x + 24, y + 42, 8, 6);
  }
}

// Рисунок героя для каждой стадии эволюции (dino.evolution)
const HERO_FORMS = [
  drawLizard, drawDinosaur, drawProtomammal, drawLemur, drawApe,
  drawCaveman, drawWarrior, drawKnight, drawAstronaut, drawCyborg
];

export function drawDino() {
  // Мигает после удара, но на экране конца игры виден всегда
  if (game.state === STATE.RUN && dino.invincible > 0 && Math.floor(dino.invincible / 4) % 2 === 0) return;
  HERO_FORMS[dino.evolution]();
  // Универсальный оверлей-скелет проступает по мере потери жизней (макс 2 жизни)
  const lost = 2 - dino.lives;
  if (lost > 0) {
    if (dino.ducking && dino.onGround) {
      drawSkeletonOverlayDuck(dino.x, dino.y, lost);
    } else {
      drawSkeletonOverlay(dino.x, dino.y, lost);
    }
  }
}

function drawDinosaur() {
  const x = dino.x, y = dino.y;

  if (dino.ducking && dino.onGround) {
    ctx.fillStyle = C.dino;
    ctx.fillRect(x, y + 22, 50, 14);
    ctx.fillRect(x + 40, y + 18, 20, 14);
    ctx.fillRect(x - 4, y + 20, 6, 6);
    ctx.fillStyle = C.dinoLight;
    ctx.fillRect(x + 4, y + 32, 38, 4);
    ctx.fillStyle = C.white;
    ctx.fillRect(x + 52, y + 22, 3, 3);
    ctx.fillStyle = C.black;
    ctx.fillRect(x + 53, y + 23, 2, 2);
    ctx.fillStyle = C.dinoDark;
    const legOffset = dino.legFrame === 0 ? 0 : 4;
    ctx.fillRect(x + 10 + legOffset, y + 36, 6, 4);
    ctx.fillRect(x + 30 - legOffset, y + 36, 6, 4);
  } else {
    ctx.fillStyle = C.dino;
    ctx.fillRect(x + 6, y + 18, 22, 16);
    ctx.fillRect(x + 24, y + 6, 20, 20);
    ctx.fillRect(x + 40, y + 20, 4, 4);
    ctx.fillRect(x + 20, y + 16, 8, 6);
    ctx.fillRect(x, y + 20, 8, 6);
    ctx.fillRect(x + 2, y + 16, 4, 4);
    ctx.fillRect(x + 20, y + 26, 4, 3);
    ctx.fillStyle = C.dinoLight;
    ctx.fillRect(x + 8, y + 28, 18, 6);
    ctx.fillRect(x + 26, y + 20, 6, 6);
    ctx.fillStyle = C.white;
    ctx.fillRect(x + 35, y + 11, 4, 4);
    ctx.fillStyle = C.black;
    ctx.fillRect(x + 36, y + 12, 2, 2);
    ctx.fillStyle = C.dinoDark;
    if (!dino.onGround) {
      ctx.fillRect(x + 10, y + 34, 5, 8);
      ctx.fillRect(x + 20, y + 34, 5, 8);
      ctx.fillRect(x + 10, y + 40, 8, 4);
      ctx.fillRect(x + 20, y + 40, 8, 4);
    } else if (dino.legFrame === 0) {
      ctx.fillRect(x + 10, y + 34, 5, 10);
      ctx.fillRect(x + 22, y + 34, 5, 8);
      ctx.fillRect(x + 10, y + 42, 8, 2);
      ctx.fillRect(x + 22, y + 40, 8, 2);
    } else {
      ctx.fillRect(x + 10, y + 34, 5, 8);
      ctx.fillRect(x + 22, y + 34, 5, 10);
      ctx.fillRect(x + 10, y + 40, 8, 2);
      ctx.fillRect(x + 22, y + 42, 8, 2);
    }
  }
}

// Оверлей костей поверх обычного динозавра - чем больше уровень, тем больше костей
function drawSkeletonOverlay(x, y, lost) {
  if (lost <= 0) return;
  const bone = '#ece3cf';
  const boneDk = '#8b7a55';
  if (lost >= 1) {
    // Одна жизнь потеряна: пустой глаз, несколько рёбер
    ctx.fillStyle = boneDk;
    ctx.fillRect(x + 35, y + 11, 4, 4);
    ctx.fillStyle = C.black;
    ctx.fillRect(x + 36, y + 12, 2, 2);
    // Ребра на боку
    ctx.fillStyle = bone;
    ctx.fillRect(x + 10, y + 22, 2, 8);
    ctx.fillRect(x + 14, y + 22, 2, 8);
    ctx.fillRect(x + 18, y + 22, 2, 8);
    ctx.fillStyle = boneDk;
    ctx.fillRect(x + 10, y + 23, 2, 1);
    ctx.fillRect(x + 14, y + 23, 2, 1);
    ctx.fillRect(x + 18, y + 23, 2, 1);
  }
  if (lost >= 2) {
    // Две потеряны: скелетная рука, челюсть-кости, дыра в боку
    // Открытая челюсть с зубами
    ctx.fillStyle = bone;
    ctx.fillRect(x + 30, y + 18, 12, 3);
    ctx.fillRect(x + 30, y + 24, 12, 3);
    // Зубы
    ctx.fillRect(x + 32, y + 21, 1, 3);
    ctx.fillRect(x + 35, y + 21, 1, 3);
    ctx.fillRect(x + 38, y + 21, 1, 3);
    // Череп - серость на голове
    ctx.fillStyle = boneDk;
    ctx.fillRect(x + 26, y + 8, 4, 4);
    ctx.fillRect(x + 42, y + 8, 2, 4);
    // Ноги костями
    ctx.fillStyle = bone;
    if (dino.onGround) {
      ctx.fillRect(x + 11, y + 36, 3, 6);
      ctx.fillRect(x + 23, y + 36, 3, 6);
      // Коленки
      ctx.fillStyle = boneDk;
      ctx.fillRect(x + 11, y + 39, 3, 1);
      ctx.fillRect(x + 23, y + 39, 3, 1);
    }
    // Дополнительные рёбра
    ctx.fillStyle = bone;
    ctx.fillRect(x + 22, y + 22, 2, 8);
  }
}

function drawSkeletonOverlayDuck(x, y, lost) {
  if (lost <= 0) return;
  const bone = '#ece3cf';
  const boneDk = '#8b7a55';
  if (lost >= 1) {
    // Пустая глазница
    ctx.fillStyle = boneDk;
    ctx.fillRect(x + 52, y + 22, 3, 3);
    ctx.fillStyle = C.black;
    ctx.fillRect(x + 53, y + 23, 2, 2);
    // Рёбра сбоку
    ctx.fillStyle = bone;
    ctx.fillRect(x + 8, y + 26, 2, 6);
    ctx.fillRect(x + 14, y + 26, 2, 6);
    ctx.fillRect(x + 20, y + 26, 2, 6);
  }
  if (lost >= 2) {
    ctx.fillStyle = bone;
    ctx.fillRect(x + 26, y + 26, 2, 6);
    ctx.fillRect(x + 32, y + 26, 2, 6);
    // Зубы в голове
    ctx.fillRect(x + 42, y + 28, 6, 2);
    ctx.fillStyle = boneDk;
    ctx.fillRect(x + 43, y + 28, 1, 2);
    ctx.fillRect(x + 45, y + 28, 1, 2);
  }
}
