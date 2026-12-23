import { ctx } from '../core/view.js';

const CHASER_DRAWERS = { ogre: drawOgre, goblin: drawGoblin, demon: drawDemon, werewolf: drawWerewolf };

export function drawChaser(c) {
  const yy = c.y + Math.sin(c.bobPhase) * 1.5;
  const s = c.scale || 1;
  ctx.save();
  ctx.translate(c.x, yy);
  if (s !== 1) ctx.scale(s, s);
  CHASER_DRAWERS[c.type](0, 0, c);
  // Пятна от радужных капель поверх монстра
  for (const st of c.stains) {
    const a = Math.min(1, st.life / 60);
    ctx.globalAlpha = a;
    ctx.fillStyle = st.color;
    ctx.fillRect(st.rx - 2, st.ry, 5, 3);
    ctx.fillRect(st.rx, st.ry - 2, 3, 2);
    ctx.fillRect(st.rx - 3, st.ry + 2, 2, 2);
    ctx.fillRect(st.rx + 2, st.ry + 1, 2, 2);
    ctx.fillRect(st.rx - 1, st.ry + 4, 2, 1);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// === Тролль-огр ===
// Массивное тело, короткие бычьи рога, большие клыки, толстые руки
function drawOgre(x, yy, c) {
  // Короткие толстые рога
  ctx.fillStyle = c.dark;
  ctx.fillRect(x + 11, yy + 2, 5, 6);
  ctx.fillRect(x + 34, yy + 2, 5, 6);
  ctx.fillRect(x + 13, yy, 3, 4);
  ctx.fillRect(x + 34, yy, 3, 4);
  // Широкая голова
  ctx.fillStyle = c.color;
  ctx.fillRect(x + 9, yy + 8, 32, 18);
  ctx.fillStyle = c.dark;
  ctx.fillRect(x + 9, yy + 8, 32, 2);
  ctx.fillRect(x + 9, yy + 24, 32, 2);
  // Маленькие злобные глаза
  ctx.fillStyle = '#ff2020';
  ctx.fillRect(x + 15, yy + 14, 4, 3);
  ctx.fillRect(x + 31, yy + 14, 4, 3);
  ctx.fillStyle = '#000';
  ctx.fillRect(x + 16, yy + 15, 2, 2);
  ctx.fillRect(x + 32, yy + 15, 2, 2);
  // Плоский нос
  ctx.fillStyle = c.dark;
  ctx.fillRect(x + 23, yy + 17, 4, 3);
  // Большая пасть с двумя огромными клыками снизу
  ctx.fillStyle = '#1a0005';
  ctx.fillRect(x + 15, yy + 21, 20, 5);
  ctx.fillStyle = '#f5e8c0';
  ctx.fillRect(x + 16, yy + 25, 3, 5); // большой левый клык
  ctx.fillRect(x + 31, yy + 25, 3, 5); // большой правый клык
  ctx.fillRect(x + 22, yy + 22, 2, 3);
  ctx.fillRect(x + 26, yy + 22, 2, 3);
  // Массивное туловище
  ctx.fillStyle = c.color;
  ctx.fillRect(x + 4, yy + 28, 42, 18);
  // Большое брюхо
  ctx.fillStyle = c.light;
  ctx.fillRect(x + 10, yy + 32, 30, 14);
  // Толстые руки
  ctx.fillStyle = c.color;
  ctx.fillRect(x, yy + 26, 6, 18);
  ctx.fillRect(x + 44, yy + 26, 6, 18);
  // Костяшки пальцев
  ctx.fillStyle = c.dark;
  ctx.fillRect(x, yy + 42, 6, 4);
  ctx.fillRect(x + 44, yy + 42, 6, 4);
  // Топающие ноги
  ctx.fillStyle = c.dark;
  if (c.legFrame === 0) {
    ctx.fillRect(x + 12, yy + 46, 10, 4);
    ctx.fillRect(x + 28, yy + 44, 10, 6);
  } else {
    ctx.fillRect(x + 12, yy + 44, 10, 6);
    ctx.fillRect(x + 28, yy + 46, 10, 4);
  }
}

// === Гоблин ===
// Худое тело, острые уши, длинный крючковатый нос, много острых зубов, длинные когти
function drawGoblin(x, yy, c) {
  // Заостренные уши торчком
  ctx.fillStyle = c.color;
  ctx.fillRect(x + 6, yy + 8, 4, 8);
  ctx.fillRect(x + 8, yy + 6, 4, 4);
  ctx.fillRect(x + 10, yy + 4, 2, 4);
  ctx.fillRect(x + 40, yy + 8, 4, 8);
  ctx.fillRect(x + 38, yy + 6, 4, 4);
  ctx.fillRect(x + 38, yy + 4, 2, 4);
  // Голова (овальная, узкая)
  ctx.fillStyle = c.color;
  ctx.fillRect(x + 10, yy + 10, 30, 18);
  ctx.fillStyle = c.dark;
  ctx.fillRect(x + 10, yy + 28, 30, 2);
  // Хитрые косые жёлтые глаза
  ctx.fillStyle = '#ffee40';
  ctx.fillRect(x + 14, yy + 14, 5, 3);
  ctx.fillRect(x + 31, yy + 14, 5, 3);
  ctx.fillStyle = '#000';
  ctx.fillRect(x + 16, yy + 15, 2, 2);
  ctx.fillRect(x + 33, yy + 15, 2, 2);
  // Длинный крючковатый нос
  ctx.fillStyle = c.color;
  ctx.fillRect(x + 22, yy + 16, 6, 6);
  ctx.fillRect(x + 24, yy + 22, 6, 3);
  ctx.fillStyle = c.dark;
  ctx.fillRect(x + 28, yy + 24, 2, 2);
  // Мерзкий широкий рот с множеством острых зубов
  ctx.fillStyle = '#1a0005';
  ctx.fillRect(x + 12, yy + 25, 10, 4);
  ctx.fillRect(x + 28, yy + 25, 10, 4);
  ctx.fillStyle = '#f5e8c0';
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(x + 13 + i * 2, yy + 25, 1, 3);
    ctx.fillRect(x + 29 + i * 2, yy + 25, 1, 3);
  }
  // Щуплое тело
  ctx.fillStyle = c.color;
  ctx.fillRect(x + 14, yy + 30, 22, 12);
  ctx.fillStyle = c.light;
  ctx.fillRect(x + 16, yy + 32, 18, 8);
  // Тонкие длинные руки
  ctx.fillStyle = c.color;
  ctx.fillRect(x + 4, yy + 28, 4, 16);
  ctx.fillRect(x + 42, yy + 28, 4, 16);
  // Длинные острые когти
  ctx.fillStyle = c.dark;
  ctx.fillRect(x + 2, yy + 42, 2, 5);
  ctx.fillRect(x + 5, yy + 42, 2, 5);
  ctx.fillRect(x + 43, yy + 42, 2, 5);
  ctx.fillRect(x + 46, yy + 42, 2, 5);
  // Худые ноги
  ctx.fillStyle = c.color;
  if (c.legFrame === 0) {
    ctx.fillRect(x + 16, yy + 42, 4, 8);
    ctx.fillRect(x + 30, yy + 42, 4, 6);
  } else {
    ctx.fillRect(x + 16, yy + 42, 4, 6);
    ctx.fillRect(x + 30, yy + 42, 4, 8);
  }
  // Когтистые стопы
  ctx.fillStyle = c.dark;
  ctx.fillRect(x + 14, yy + 48, 8, 2);
  ctx.fillRect(x + 28, yy + 48, 8, 2);
}

// === Демон ===
// Высокие витые рога, X-образные злобные глаза, крылья-шипы, копыта
function drawDemon(x, yy, c) {
  // Высокие витые рога
  ctx.fillStyle = c.dark;
  ctx.fillRect(x + 11, yy + 6, 3, 4);
  ctx.fillRect(x + 9, yy + 2, 3, 4);
  ctx.fillRect(x + 7, yy, 3, 2);
  ctx.fillRect(x + 36, yy + 6, 3, 4);
  ctx.fillRect(x + 38, yy + 2, 3, 4);
  ctx.fillRect(x + 40, yy, 3, 2);
  // Узкая заострённая голова
  ctx.fillStyle = c.color;
  ctx.fillRect(x + 12, yy + 10, 26, 16);
  ctx.fillStyle = c.dark;
  ctx.fillRect(x + 12, yy + 10, 26, 2);
  ctx.fillRect(x + 12, yy + 24, 26, 2);
  // X-образные злобные красные глаза
  ctx.fillStyle = '#ff2020';
  // Левый X
  ctx.fillRect(x + 15, yy + 13, 2, 2);
  ctx.fillRect(x + 17, yy + 15, 2, 2);
  ctx.fillRect(x + 19, yy + 13, 2, 2);
  ctx.fillRect(x + 15, yy + 17, 2, 2);
  ctx.fillRect(x + 19, yy + 17, 2, 2);
  // Правый X
  ctx.fillRect(x + 29, yy + 13, 2, 2);
  ctx.fillRect(x + 31, yy + 15, 2, 2);
  ctx.fillRect(x + 33, yy + 13, 2, 2);
  ctx.fillRect(x + 29, yy + 17, 2, 2);
  ctx.fillRect(x + 33, yy + 17, 2, 2);
  // Зловещая ухмылка с 4 клыками
  ctx.fillStyle = '#1a0005';
  ctx.fillRect(x + 17, yy + 20, 16, 4);
  ctx.fillStyle = '#f5e8c0';
  ctx.fillRect(x + 18, yy + 20, 2, 4);
  ctx.fillRect(x + 22, yy + 20, 2, 3);
  ctx.fillRect(x + 26, yy + 20, 2, 3);
  ctx.fillRect(x + 30, yy + 20, 2, 4);
  // Тело
  ctx.fillStyle = c.color;
  ctx.fillRect(x + 10, yy + 26, 30, 18);
  ctx.fillStyle = c.light;
  ctx.fillRect(x + 14, yy + 30, 22, 12);
  // Крылья-шипы по бокам
  ctx.fillStyle = c.dark;
  ctx.fillRect(x + 4, yy + 20, 6, 4);
  ctx.fillRect(x + 2, yy + 24, 8, 4);
  ctx.fillRect(x, yy + 28, 10, 8);
  ctx.fillRect(x + 40, yy + 20, 6, 4);
  ctx.fillRect(x + 40, yy + 24, 8, 4);
  ctx.fillRect(x + 40, yy + 28, 10, 8);
  // Острые шипы на спине
  ctx.fillStyle = c.dark;
  ctx.fillRect(x + 18, yy + 24, 3, 4);
  ctx.fillRect(x + 24, yy + 22, 3, 6);
  ctx.fillRect(x + 30, yy + 24, 3, 4);
  // Козлиные ноги с копытами
  ctx.fillStyle = c.color;
  if (c.legFrame === 0) {
    ctx.fillRect(x + 14, yy + 44, 8, 3);
    ctx.fillRect(x + 28, yy + 42, 8, 5);
  } else {
    ctx.fillRect(x + 14, yy + 42, 8, 5);
    ctx.fillRect(x + 28, yy + 44, 8, 3);
  }
  // Раздвоенные копыта
  ctx.fillStyle = '#000';
  ctx.fillRect(x + 13, yy + 47, 4, 3);
  ctx.fillRect(x + 18, yy + 47, 4, 3);
  ctx.fillRect(x + 27, yy + 47, 4, 3);
  ctx.fillRect(x + 32, yy + 47, 4, 3);
}

// === Оборотень ===
// Волчьи уши торчком, длинная морда, клыки, клочья шерсти, жёлтые глаза
function drawWerewolf(x, yy, c) {
  // Острые волчьи уши
  ctx.fillStyle = c.color;
  ctx.fillRect(x + 12, yy, 4, 10);
  ctx.fillRect(x + 14, yy + 4, 2, 4);
  ctx.fillRect(x + 34, yy, 4, 10);
  ctx.fillRect(x + 34, yy + 4, 2, 4);
  ctx.fillStyle = c.dark;
  ctx.fillRect(x + 13, yy + 4, 2, 4);
  ctx.fillRect(x + 35, yy + 4, 2, 4);
  // Голова
  ctx.fillStyle = c.color;
  ctx.fillRect(x + 10, yy + 8, 30, 12);
  // Длинная морда
  ctx.fillRect(x + 16, yy + 18, 18, 10);
  ctx.fillStyle = c.dark;
  ctx.fillRect(x + 16, yy + 26, 18, 2);
  // Чёрный нос
  ctx.fillRect(x + 22, yy + 20, 6, 3);
  // Жёлтые дикие глаза
  ctx.fillStyle = '#ffc830';
  ctx.fillRect(x + 13, yy + 11, 4, 3);
  ctx.fillRect(x + 33, yy + 11, 4, 3);
  ctx.fillStyle = '#000';
  ctx.fillRect(x + 14, yy + 12, 2, 2);
  ctx.fillRect(x + 34, yy + 12, 2, 2);
  // Клыки торчат из пасти вниз
  ctx.fillStyle = '#f5e8c0';
  ctx.fillRect(x + 17, yy + 24, 2, 5);
  ctx.fillRect(x + 31, yy + 24, 2, 5);
  ctx.fillRect(x + 22, yy + 24, 2, 3);
  ctx.fillRect(x + 26, yy + 24, 2, 3);
  // Клочки шерсти вокруг головы
  ctx.fillStyle = c.dark;
  ctx.fillRect(x + 6, yy + 10, 4, 3);
  ctx.fillRect(x + 40, yy + 10, 4, 3);
  ctx.fillRect(x + 8, yy + 14, 3, 4);
  ctx.fillRect(x + 39, yy + 14, 3, 4);
  // Мускулистое сгорбленное тело
  ctx.fillStyle = c.color;
  ctx.fillRect(x + 6, yy + 26, 38, 18);
  // Брюшко
  ctx.fillStyle = c.light;
  ctx.fillRect(x + 12, yy + 32, 26, 10);
  // Клочки шерсти на плечах
  ctx.fillStyle = c.dark;
  ctx.fillRect(x + 3, yy + 24, 4, 4);
  ctx.fillRect(x + 43, yy + 24, 4, 4);
  ctx.fillRect(x + 8, yy + 22, 3, 4);
  ctx.fillRect(x + 39, yy + 22, 3, 4);
  // Когтистые лапы
  ctx.fillStyle = c.color;
  ctx.fillRect(x, yy + 28, 6, 16);
  ctx.fillRect(x + 44, yy + 28, 6, 16);
  ctx.fillStyle = c.dark;
  ctx.fillRect(x, yy + 42, 2, 4);
  ctx.fillRect(x + 3, yy + 42, 2, 4);
  ctx.fillRect(x + 44, yy + 42, 2, 4);
  ctx.fillRect(x + 47, yy + 42, 2, 4);
  // Задние лапы
  ctx.fillStyle = c.dark;
  if (c.legFrame === 0) {
    ctx.fillRect(x + 12, yy + 44, 8, 6);
    ctx.fillRect(x + 30, yy + 44, 8, 4);
  } else {
    ctx.fillRect(x + 12, yy + 44, 8, 4);
    ctx.fillRect(x + 30, yy + 44, 8, 6);
  }
}
