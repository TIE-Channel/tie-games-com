import { game } from '../core/state.js';
import { ctx } from '../core/view.js';

// --- Боссы ---
const BOSS_DRAWERS = {
  dragon: drawBossDragon,
  yeti: drawBossYeti,
  cyclops: drawBossCyclops,
  spider: drawBossSpider,
  minotaur: drawBossMinotaur,
  lich: drawBossLich,
  goblinking: drawBossGoblinKing,
  flame: drawBossFlame,
  ice: drawBossIce,
  shadow: drawBossShadow
};

export function drawBoss(b) {
  const yy = b.y + Math.sin(b.bobPhase) * 1.5;
  let sx = 0, sy = 0;
  if (b.flinch > 0) {
    sx = (b.flinch % 4 < 2) ? -3 : 3;
    sy = (b.flinch % 3 === 0) ? -1 : 0;
  }
  const innerW = b.w / 1.2;
  ctx.save();
  ctx.translate(b.x + sx, yy + sy);
  ctx.scale(1.2, 1.2);
  // Все боссы зеркалируются - смотрят вправо (хотя dino идёт влево от них)
  ctx.translate(innerW, 0);
  ctx.scale(-1, 1);
  BOSS_DRAWERS[b.type](b);
  ctx.restore();
}

// Дракон - красный с крыльями, рогами, длинной шеей
function drawBossDragon(b) {
  // Дракон в профиль, смотрит влево (на dino)
  // Bounding box 90x80
  const c = b.color, cl = b.light, cd = b.dark;
  const lf = b.legFrame;

  // ХВОСТ - справа сзади, изогнутый
  ctx.fillStyle = c;
  ctx.fillRect(72, 38, 14, 8);
  ctx.fillRect(80, 32, 8, 8);
  ctx.fillRect(82, 26, 6, 8);
  ctx.fillStyle = cd;
  // Шипастый кончик
  ctx.fillRect(86, 22, 4, 4);
  ctx.fillRect(88, 26, 2, 2);

  // КРЫЛЬЯ - развёрнутые позади тела
  // Дальнее крыло (за телом, в перспективе)
  ctx.fillStyle = '#2a0608';
  ctx.fillRect(28, 6, 36, 4);
  ctx.fillRect(26, 10, 40, 5);
  ctx.fillRect(28, 15, 36, 5);
  ctx.fillRect(34, 20, 26, 4);
  // Косточки дальнего крыла
  ctx.fillStyle = cd;
  ctx.fillRect(34, 8, 1, 14);
  ctx.fillRect(42, 8, 1, 14);
  ctx.fillRect(50, 8, 1, 14);
  ctx.fillRect(58, 8, 1, 14);

  // ТЕЛО - овальное по центру-низу
  ctx.fillStyle = c;
  ctx.fillRect(28, 36, 48, 28);
  // Брюхо светлое
  ctx.fillStyle = cl;
  ctx.fillRect(32, 46, 40, 16);
  // Тёмная тень снизу
  ctx.fillStyle = cd;
  ctx.fillRect(28, 60, 48, 4);
  // Чешуя - точки на спине
  ctx.fillStyle = cd;
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      ctx.fillRect(34 + col * 10, 38 + row * 4, 6, 1);
    }
  }
  // Грудные мышцы
  ctx.fillStyle = '#a02828';
  ctx.fillRect(30, 40, 8, 12);

  // ШИПЫ ВДОЛЬ СПИНЫ
  ctx.fillStyle = cd;
  ctx.fillRect(34, 30, 4, 8);
  ctx.fillRect(44, 28, 4, 10);
  ctx.fillRect(54, 28, 4, 10);
  ctx.fillRect(64, 30, 4, 8);
  // Светлые блики
  ctx.fillStyle = cl;
  ctx.fillRect(35, 32, 1, 5);
  ctx.fillRect(45, 30, 1, 7);
  ctx.fillRect(55, 30, 1, 7);
  ctx.fillRect(65, 32, 1, 5);

  // ЛАПЫ - две передних, две задних
  ctx.fillStyle = c;
  // Передние (ближе к dino, слева)
  ctx.fillRect(26, 60, 10, lf === 0 ? 18 : 14);
  ctx.fillRect(38, 60, 10, lf === 0 ? 14 : 18);
  // Задние
  ctx.fillRect(56, 60, 10, lf === 0 ? 14 : 18);
  ctx.fillRect(66, 60, 10, lf === 0 ? 18 : 14);
  // Когти на стопах
  ctx.fillStyle = '#f5e9c0';
  const lh1 = lf === 0 ? 18 : 14;
  const lh2 = lf === 0 ? 14 : 18;
  ctx.fillRect(26, 60 + lh1 - 2, 3, 3);
  ctx.fillRect(30, 60 + lh1 - 2, 3, 3);
  ctx.fillRect(33, 60 + lh1 - 2, 3, 3);
  ctx.fillRect(38, 60 + lh2 - 2, 3, 3);
  ctx.fillRect(42, 60 + lh2 - 2, 3, 3);
  ctx.fillRect(45, 60 + lh2 - 2, 3, 3);
  ctx.fillRect(56, 60 + lh2 - 2, 3, 3);
  ctx.fillRect(60, 60 + lh2 - 2, 3, 3);
  ctx.fillRect(63, 60 + lh2 - 2, 3, 3);
  ctx.fillRect(66, 60 + lh1 - 2, 3, 3);
  ctx.fillRect(70, 60 + lh1 - 2, 3, 3);
  ctx.fillRect(73, 60 + lh1 - 2, 3, 3);

  // ШЕЯ - изогнутая вверх-влево к голове
  ctx.fillStyle = c;
  ctx.fillRect(20, 28, 14, 12);
  ctx.fillRect(14, 18, 14, 14);
  // Чешуя на шее
  ctx.fillStyle = cd;
  ctx.fillRect(22, 30, 1, 8);
  ctx.fillRect(26, 32, 1, 6);
  ctx.fillRect(16, 22, 1, 8);
  ctx.fillRect(22, 22, 1, 6);

  // ГОЛОВА - в профиль, смотрит влево
  // Череп
  ctx.fillStyle = c;
  ctx.fillRect(0, 8, 22, 16);
  // Удлинённая морда вперёд (влево)
  ctx.fillRect(0, 14, 8, 8);
  // Светлая нижняя челюсть
  ctx.fillStyle = cl;
  ctx.fillRect(0, 18, 22, 6);
  // Нос-кончик
  ctx.fillStyle = cd;
  ctx.fillRect(0, 14, 4, 2);

  // РОГА - изогнутые назад
  ctx.fillStyle = '#f5e9c0';
  // Большой рог
  ctx.fillRect(14, 0, 4, 10);
  ctx.fillRect(18, 2, 4, 6);
  ctx.fillRect(20, 4, 4, 4);
  // Малый рог сзади
  ctx.fillRect(8, 2, 3, 8);
  // Тёмные кольца на рогах
  ctx.fillStyle = '#a08850';
  ctx.fillRect(14, 4, 4, 1);
  ctx.fillRect(14, 7, 4, 1);
  ctx.fillRect(8, 5, 3, 1);

  // ГЛАЗ - один (профиль)
  ctx.fillStyle = '#1a0a04';
  ctx.fillRect(8, 11, 7, 5);
  ctx.fillStyle = '#ffff40';
  ctx.fillRect(9, 12, 5, 3);
  ctx.fillStyle = '#ff8000';
  ctx.fillRect(10, 12, 3, 3);
  ctx.fillStyle = '#000';
  ctx.fillRect(10, 13, 2, 2);
  ctx.fillStyle = '#fff';
  ctx.fillRect(10, 13, 1, 1);

  // БРОВЬ - агрессивная
  ctx.fillStyle = cd;
  ctx.fillRect(7, 9, 9, 2);

  // ПАСТЬ - открытая с клыками
  ctx.fillStyle = '#1a0608';
  ctx.fillRect(0, 16, 18, 4);
  // Верхние клыки
  ctx.fillStyle = '#f5e8c0';
  ctx.fillRect(2, 16, 2, 5);
  ctx.fillRect(6, 16, 2, 4);
  ctx.fillRect(10, 16, 2, 4);
  ctx.fillRect(14, 16, 2, 5);
  // Нижние клыки
  ctx.fillRect(4, 19, 2, 3);
  ctx.fillRect(12, 19, 2, 3);
  // Язык
  ctx.fillStyle = '#c83040';
  ctx.fillRect(2, 19, 8, 2);

  // НОЗДРЯ
  ctx.fillStyle = cd;
  ctx.fillRect(2, 13, 2, 1);

  // ОГОНЬКИ ИЗ ПАСТИ - дыхание
  if ((b.bobPhase * 10 | 0) % 4 === 0) {
    ctx.fillStyle = '#ff8030';
    ctx.fillRect(-3, 18, 3, 2);
    ctx.fillStyle = '#ffff40';
    ctx.fillRect(-2, 18, 1, 2);
  }
}

// Йети - белый гигант
function drawBossYeti(b) {
  const c = b.color, cl = b.light, cd = b.dark;
  const lf = b.legFrame;

  // Клочья шерсти по контуру головы
  ctx.fillStyle = cd;
  for (let i = 0; i < 7; i++) ctx.fillRect(6 + i * 10, 4, 4, 6);
  for (let i = 0; i < 5; i++) ctx.fillRect(8 + i * 14, 28, 5, 4);

  // Массивное тело с шерстью
  ctx.fillStyle = c;
  ctx.fillRect(8, 22, 64, 52);
  // Светлая центральная часть - грудь/живот
  ctx.fillStyle = cl;
  ctx.fillRect(16, 36, 48, 32);

  // Текстура шерсти - вертикальные штрихи
  ctx.fillStyle = '#a8c0d0';
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 8; col++) {
      if ((row + col) % 2 === 0) ctx.fillRect(10 + col * 8, 24 + row * 8, 1, 4);
    }
  }
  // Ребра/мускулы груди
  ctx.fillStyle = cd;
  ctx.fillRect(20, 38, 40, 1);
  ctx.fillRect(22, 44, 36, 1);
  ctx.fillRect(24, 50, 32, 1);

  // Огромная голова приплюснутая
  ctx.fillStyle = c;
  ctx.fillRect(16, 0, 48, 30);
  // Темя - тень
  ctx.fillStyle = cd;
  ctx.fillRect(18, 0, 44, 4);
  ctx.fillRect(16, 26, 48, 4);

  // Брови мохнатые, нависающие
  ctx.fillStyle = cd;
  ctx.fillRect(22, 10, 14, 4);
  ctx.fillRect(44, 10, 14, 4);
  ctx.fillStyle = '#3a4858';
  ctx.fillRect(22, 14, 14, 2);
  ctx.fillRect(44, 14, 14, 2);

  // Тёмные глаза с красным свечением
  ctx.fillStyle = '#ff3030';
  ctx.fillRect(26, 16, 7, 6);
  ctx.fillRect(47, 16, 7, 6);
  ctx.fillStyle = '#000';
  ctx.fillRect(28, 17, 4, 4);
  ctx.fillRect(49, 17, 4, 4);
  ctx.fillStyle = '#fff';
  ctx.fillRect(29, 18, 1, 1);
  ctx.fillRect(50, 18, 1, 1);

  // Нос - кнопка
  ctx.fillStyle = '#1a2030';
  ctx.fillRect(38, 18, 4, 4);

  // Открытая рычащая пасть
  ctx.fillStyle = '#1a0608';
  ctx.fillRect(24, 22, 32, 6);
  // Клыки сверху
  ctx.fillStyle = '#f5e8c0';
  ctx.fillRect(28, 22, 3, 6);
  ctx.fillRect(34, 22, 2, 4);
  ctx.fillRect(44, 22, 2, 4);
  ctx.fillRect(49, 22, 3, 6);
  // Язык
  ctx.fillStyle = '#c83040';
  ctx.fillRect(34, 25, 12, 3);

  // Огромные руки с мускулами
  ctx.fillStyle = c;
  ctx.fillRect(-6, 26, 16, 38);
  ctx.fillRect(70, 26, 16, 38);
  // Тень мышц
  ctx.fillStyle = '#a8c0d0';
  ctx.fillRect(-4, 32, 4, 8);
  ctx.fillRect(-4, 46, 4, 8);
  ctx.fillRect(76, 32, 4, 8);
  ctx.fillRect(76, 46, 4, 8);

  // Кисти большие
  ctx.fillStyle = cl;
  ctx.fillRect(-8, 60, 18, 10);
  ctx.fillRect(70, 60, 18, 10);
  // Когти острые
  ctx.fillStyle = '#1a1a22';
  ctx.fillRect(-8, 68, 3, 5);
  ctx.fillRect(-3, 68, 3, 5);
  ctx.fillRect(2, 68, 3, 5);
  ctx.fillRect(7, 68, 3, 5);
  ctx.fillRect(70, 68, 3, 5);
  ctx.fillRect(75, 68, 3, 5);
  ctx.fillRect(80, 68, 3, 5);
  ctx.fillRect(85, 68, 3, 5);

  // Ноги с шерстью
  ctx.fillStyle = c;
  ctx.fillRect(14, 68, 18, lf === 0 ? 16 : 14);
  ctx.fillRect(48, 68, 18, lf === 0 ? 14 : 16);
  // Стопы тёмные
  ctx.fillStyle = cd;
  ctx.fillRect(12, 80, 20, 4);
  ctx.fillRect(46, 80, 20, 4);
}

// Циклоп - один огромный глаз
function drawBossCyclops(b) {
  const c = b.color, cl = b.light, cd = b.dark;
  const lf = b.legFrame;

  // Тело массивное с ремнём
  ctx.fillStyle = c;
  ctx.fillRect(8, 30, 60, 42);
  ctx.fillStyle = cl;
  ctx.fillRect(14, 40, 48, 26);
  // Ремень кожаный
  ctx.fillStyle = '#3a2010';
  ctx.fillRect(8, 56, 60, 5);
  ctx.fillStyle = '#806040';
  ctx.fillRect(34, 56, 8, 5);
  ctx.fillStyle = '#f5e9c0';
  ctx.fillRect(36, 57, 4, 3);
  // Тень мышц на торсе
  ctx.fillStyle = cd;
  ctx.fillRect(20, 32, 36, 1);
  ctx.fillRect(24, 36, 28, 1);
  ctx.fillRect(20, 64, 36, 1);

  // Огромная круглая голова с шрамом
  ctx.fillStyle = c;
  ctx.fillRect(12, 0, 52, 32);
  // Тень верхушки
  ctx.fillStyle = cd;
  ctx.fillRect(14, 0, 48, 4);
  // Шрам через лоб
  ctx.fillStyle = '#6a4818';
  ctx.fillRect(20, 6, 16, 2);
  ctx.fillRect(22, 4, 12, 2);

  // Бровь нависающая над глазом
  ctx.fillStyle = cd;
  ctx.fillRect(20, 9, 36, 4);
  ctx.fillStyle = '#3a2810';
  ctx.fillRect(22, 13, 32, 1);

  // Один огромный глаз - детальный
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(20, 14, 36, 14);
  ctx.fillStyle = '#fff0a0';
  ctx.fillRect(22, 15, 32, 12);
  // Радужка
  ctx.fillStyle = '#ff4020';
  ctx.fillRect(28, 16, 20, 10);
  ctx.fillStyle = '#a02000';
  ctx.fillRect(30, 17, 16, 8);
  // Зрачок
  ctx.fillStyle = '#000';
  ctx.fillRect(34, 19, 8, 4);
  // Блик
  ctx.fillStyle = '#fff';
  ctx.fillRect(35, 19, 2, 2);
  // Ресницы сверху
  ctx.fillStyle = cd;
  for (let i = 0; i < 6; i++) ctx.fillRect(22 + i * 5, 13, 2, 2);

  // Нос плоский
  ctx.fillStyle = cd;
  ctx.fillRect(34, 28, 8, 2);

  // Зубастый рот - оскал
  ctx.fillStyle = '#1a0808';
  ctx.fillRect(16, 30, 44, 8);
  // Зубы кривые
  ctx.fillStyle = '#f5e8c0';
  ctx.fillRect(18, 30, 4, 7);
  ctx.fillRect(24, 30, 3, 6);
  ctx.fillRect(30, 30, 4, 8);
  ctx.fillRect(38, 30, 3, 7);
  ctx.fillRect(44, 30, 4, 6);
  ctx.fillRect(50, 30, 4, 7);
  ctx.fillRect(56, 30, 3, 6);

  // Дубина с шипами в правой руке
  ctx.fillStyle = '#3a2010';
  ctx.fillRect(68, 38, 9, 44);
  // Утолщение дубины
  ctx.fillStyle = '#5a3018';
  ctx.fillRect(64, 30, 18, 16);
  ctx.fillStyle = '#3a2010';
  // Шипы на дубине
  ctx.fillRect(60, 32, 4, 4);
  ctx.fillRect(82, 32, 4, 4);
  ctx.fillRect(62, 38, 4, 4);
  ctx.fillRect(80, 40, 4, 4);
  // Деревянная текстура
  ctx.fillStyle = '#1a0a04';
  ctx.fillRect(70, 50, 5, 1);
  ctx.fillRect(70, 60, 5, 1);
  ctx.fillRect(70, 70, 5, 1);

  // Руки массивные
  ctx.fillStyle = c;
  ctx.fillRect(0, 30, 12, 36);
  ctx.fillRect(63, 32, 9, 28);
  // Тень мышц рук
  ctx.fillStyle = cd;
  ctx.fillRect(2, 36, 8, 1);
  ctx.fillRect(2, 48, 8, 1);

  // Кисть левой руки сжатый кулак
  ctx.fillStyle = cl;
  ctx.fillRect(-2, 60, 14, 12);
  ctx.fillStyle = cd;
  ctx.fillRect(-2, 60, 14, 1);
  ctx.fillRect(-2, 64, 14, 1);

  // Ноги с гетрами
  ctx.fillStyle = c;
  ctx.fillRect(14, 70, 18, lf === 0 ? 18 : 14);
  ctx.fillRect(44, 70, 18, lf === 0 ? 14 : 18);
  // Гетры/обмотки
  ctx.fillStyle = cd;
  ctx.fillRect(14, 76, 18, 2);
  ctx.fillRect(14, 80, 18, 2);
  ctx.fillRect(44, 76, 18, 2);
  ctx.fillRect(44, 80, 18, 2);
  // Стопы
  ctx.fillStyle = '#3a2010';
  ctx.fillRect(12, 86, 22, 4);
  ctx.fillRect(42, 86, 22, 4);
}

// Паук-королева - 8 ног
function drawBossSpider(b) {
  const c = b.color, cl = b.light, cd = b.dark;
  const lf = b.legFrame;

  // 8 длинных сегментированных ног с волосками
  for (let side = 0; side < 2; side++) {
    const xs = side === 0 ? 18 : 60;
    const d = side === 0 ? -1 : 1;
    for (let i = 0; i < 4; i++) {
      const angle = i - 1.5;
      const legPhase = (lf + i) % 2;
      const offY = legPhase === 0 ? 0 : -2;
      // Бедро
      ctx.fillStyle = cd;
      const hipX = xs;
      const hipY = 28 + i * 4;
      const k1x = xs + d * (10 + i * 2);
      const k1y = hipY - 4 + offY;
      // Сегмент 1: от тела к колену
      for (let s = 0; s < 6; s++) {
        ctx.fillRect(hipX + (k1x - hipX) * s / 6, hipY + (k1y - hipY) * s / 6, 4, 3);
      }
      // Сегмент 2: от колена вниз - голень с волосками
      const k2x = xs + d * (16 + i * 3);
      const k2y = k1y + 24;
      for (let s = 0; s < 8; s++) {
        ctx.fillRect(k1x + (k2x - k1x) * s / 8, k1y + (k2y - k1y) * s / 8, 3, 4);
      }
      // Волоски на ноге
      ctx.fillStyle = '#1a0820';
      for (let h = 0; h < 4; h++) {
        ctx.fillRect(k1x + (k2x - k1x) * h / 4 + d, k1y + (k2y - k1y) * h / 4 - 1, 1, 2);
      }
      // Коготь на конце ноги
      ctx.fillStyle = '#080010';
      ctx.fillRect(k2x - 1, k2y, 4, 3);
    }
  }

  // Брюшко - круглое тело
  ctx.fillStyle = c;
  ctx.fillRect(15, 18, 65, 32);
  // Тень внизу брюшка
  ctx.fillStyle = cd;
  ctx.fillRect(15, 44, 65, 6);
  ctx.fillRect(15, 18, 65, 3);

  // Узор-хищник на спине - череп паука
  ctx.fillStyle = cl;
  ctx.fillRect(36, 24, 18, 12);
  // Глазницы черепа
  ctx.fillStyle = cd;
  ctx.fillRect(38, 26, 4, 4);
  ctx.fillRect(48, 26, 4, 4);
  // Челюсти черепа
  ctx.fillRect(40, 32, 2, 3);
  ctx.fillRect(44, 32, 2, 3);
  ctx.fillRect(48, 32, 2, 3);

  // Узоры по бокам
  ctx.fillStyle = cl;
  ctx.fillRect(20, 30, 8, 6);
  ctx.fillRect(60, 30, 8, 6);
  ctx.fillStyle = cd;
  ctx.fillRect(22, 32, 4, 2);
  ctx.fillRect(62, 32, 4, 2);

  // Голова - передняя круглая часть
  ctx.fillStyle = c;
  ctx.fillRect(0, 22, 22, 26);
  // Тень головы
  ctx.fillStyle = cd;
  ctx.fillRect(0, 22, 22, 3);
  ctx.fillRect(0, 44, 22, 4);

  // 8 глаз - 2 ряда по 4
  ctx.fillStyle = '#1a0420';
  ctx.fillRect(2, 26, 18, 14);
  // Главные глаза - крупные красные
  ctx.fillStyle = '#ff2020';
  ctx.fillRect(4, 28, 5, 5);
  ctx.fillRect(11, 28, 5, 5);
  ctx.fillStyle = '#a00010';
  ctx.fillRect(5, 29, 3, 3);
  ctx.fillRect(12, 29, 3, 3);
  ctx.fillStyle = '#000';
  ctx.fillRect(5, 29, 1, 1);
  ctx.fillRect(12, 29, 1, 1);
  // Малые глаза - оранжевые
  ctx.fillStyle = '#ff8030';
  ctx.fillRect(3, 35, 3, 3);
  ctx.fillRect(8, 35, 3, 3);
  ctx.fillRect(13, 35, 3, 3);
  ctx.fillRect(18, 35, 3, 3);

  // Хелицеры (челюсти) с клыками - передние
  ctx.fillStyle = cd;
  ctx.fillRect(-4, 38, 10, 12);
  ctx.fillRect(8, 38, 10, 12);
  // Клыки острые
  ctx.fillStyle = '#1a0820';
  ctx.fillRect(-3, 50, 4, 6);
  ctx.fillRect(11, 50, 4, 6);
  // Кончики клыков - блестящие
  ctx.fillStyle = '#f5e8c0';
  ctx.fillRect(-3, 54, 2, 3);
  ctx.fillRect(11, 54, 2, 3);

  // Капля яда на одном клыке
  ctx.fillStyle = '#80ff20';
  ctx.fillRect(-2, 57, 2, 2);
}

// Минотавр - бык с рогами и топором
function drawBossMinotaur(b) {
  const c = b.color, cl = b.light, cd = b.dark;
  const lf = b.legFrame;

  // Огромные изогнутые рога
  ctx.fillStyle = '#f5e9c0';
  ctx.fillRect(8, 4, 6, 12);
  ctx.fillRect(2, 8, 8, 6);
  ctx.fillRect(0, 12, 6, 4);
  ctx.fillRect(66, 4, 6, 12);
  ctx.fillRect(70, 8, 8, 6);
  ctx.fillRect(74, 12, 6, 4);
  // Тёмные кольца на рогах
  ctx.fillStyle = '#a08850';
  ctx.fillRect(8, 8, 6, 1);
  ctx.fillRect(8, 12, 6, 1);
  ctx.fillRect(66, 8, 6, 1);
  ctx.fillRect(66, 12, 6, 1);
  // Кончики рогов острые
  ctx.fillStyle = '#806840';
  ctx.fillRect(0, 12, 2, 4);
  ctx.fillRect(78, 12, 2, 4);

  // Голова быка с шерстью
  ctx.fillStyle = c;
  ctx.fillRect(14, 2, 56, 28);
  // Лоб шерсть
  ctx.fillStyle = cd;
  for (let i = 0; i < 7; i++) ctx.fillRect(16 + i * 8, 2, 4, 4);

  // Морда удлинённая
  ctx.fillStyle = cl;
  ctx.fillRect(28, 18, 28, 14);
  // Тёмные ноздри
  ctx.fillStyle = cd;
  ctx.fillRect(34, 22, 5, 4);
  ctx.fillRect(45, 22, 5, 4);

  // Брови нависающие
  ctx.fillStyle = cd;
  ctx.fillRect(20, 8, 12, 4);
  ctx.fillRect(52, 8, 12, 4);

  // Красные горящие глаза
  ctx.fillStyle = '#fff080';
  ctx.fillRect(22, 12, 8, 6);
  ctx.fillRect(54, 12, 8, 6);
  ctx.fillStyle = '#ff4040';
  ctx.fillRect(24, 13, 5, 4);
  ctx.fillRect(56, 13, 5, 4);
  ctx.fillStyle = '#000';
  ctx.fillRect(26, 14, 3, 3);
  ctx.fillRect(58, 14, 3, 3);
  ctx.fillStyle = '#fff';
  ctx.fillRect(27, 14, 1, 1);
  ctx.fillRect(59, 14, 1, 1);

  // Открытая пасть с клыками и языком
  ctx.fillStyle = '#1a0808';
  ctx.fillRect(28, 26, 28, 6);
  ctx.fillStyle = '#f5e8c0';
  // Клыки
  ctx.fillRect(30, 26, 3, 6);
  ctx.fillRect(36, 26, 2, 5);
  ctx.fillRect(46, 26, 2, 5);
  ctx.fillRect(52, 26, 3, 6);
  // Язык
  ctx.fillStyle = '#c83040';
  ctx.fillRect(38, 28, 8, 3);

  // Кольцо в носу с цепочкой
  ctx.fillStyle = '#d4b040';
  ctx.fillRect(38, 32, 8, 4);
  ctx.fillStyle = '#a08020';
  ctx.fillRect(40, 34, 4, 2);
  // Цепочка вниз
  ctx.fillStyle = '#806818';
  ctx.fillRect(40, 36, 1, 2);
  ctx.fillRect(43, 36, 1, 2);

  // Шея массивная
  ctx.fillStyle = c;
  ctx.fillRect(20, 30, 44, 8);

  // Мускулистое тело с шерстью
  ctx.fillStyle = c;
  ctx.fillRect(12, 36, 60, 38);
  // Грудь светлее
  ctx.fillStyle = cl;
  ctx.fillRect(20, 44, 44, 26);
  // Грудные мышцы
  ctx.fillStyle = cd;
  ctx.fillRect(22, 46, 18, 1);
  ctx.fillRect(44, 46, 18, 1);
  ctx.fillRect(20, 56, 44, 1);
  ctx.fillRect(20, 62, 44, 1);

  // Кубики пресса
  ctx.fillStyle = '#5a3018';
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(28 + i * 10, 60, 8, 1);
  }

  // Ремень с черепом
  ctx.fillStyle = '#3a2010';
  ctx.fillRect(12, 66, 60, 5);
  // Череп на пряжке
  ctx.fillStyle = '#f5e9c0';
  ctx.fillRect(36, 66, 12, 6);
  ctx.fillStyle = cd;
  ctx.fillRect(38, 68, 2, 2);
  ctx.fillRect(44, 68, 2, 2);

  // Топор двусторонний в руке
  ctx.fillStyle = '#3a2010';
  ctx.fillRect(74, 32, 5, 50);
  // Лезвие топора
  ctx.fillStyle = '#a0a0b0';
  ctx.fillRect(68, 28, 18, 18);
  // Блик на лезвии
  ctx.fillStyle = '#e0e0f0';
  ctx.fillRect(68, 28, 18, 3);
  ctx.fillRect(68, 30, 4, 12);
  // Тёмная сердцевина топора
  ctx.fillStyle = '#606878';
  ctx.fillRect(74, 36, 6, 6);
  // Капля крови с лезвия
  ctx.fillStyle = '#a01010';
  ctx.fillRect(70, 46, 2, 4);

  // Левая рука
  ctx.fillStyle = c;
  ctx.fillRect(0, 36, 14, 28);
  ctx.fillStyle = cd;
  ctx.fillRect(2, 42, 10, 1);
  ctx.fillRect(2, 50, 10, 1);
  // Кулак сжат
  ctx.fillStyle = cl;
  ctx.fillRect(-2, 60, 16, 10);

  // Ноги копыта мощные
  ctx.fillStyle = c;
  ctx.fillRect(16, 72, 18, lf === 0 ? 12 : 8);
  ctx.fillRect(50, 72, 18, lf === 0 ? 8 : 12);
  // Тёмные копыта
  ctx.fillStyle = '#1a0a04';
  ctx.fillRect(16, lf === 0 ? 80 : 76, 18, 6);
  ctx.fillRect(50, lf === 0 ? 76 : 80, 18, 6);
  // Раздвоенность копыта
  ctx.fillStyle = '#080000';
  ctx.fillRect(24, lf === 0 ? 80 : 76, 2, 6);
  ctx.fillRect(58, lf === 0 ? 76 : 80, 2, 6);
}

// Лич - скелет-маг в короне
function drawBossLich(b) {
  const c = b.color, cl = b.light, cd = b.dark;
  const lf = b.legFrame;

  // Корона детальная с шипами
  ctx.fillStyle = '#d4b040';
  ctx.fillRect(14, 0, 38, 5);
  // Шипы короны разной высоты
  ctx.fillRect(16, -5, 3, 5);
  ctx.fillRect(22, -7, 3, 7);
  ctx.fillRect(28, -10, 4, 10);
  ctx.fillRect(34, -7, 3, 7);
  ctx.fillRect(40, -10, 4, 10);
  ctx.fillRect(46, -7, 3, 7);
  // Камень-рубин в короне
  ctx.fillStyle = '#ff2040';
  ctx.fillRect(29, -8, 4, 5);
  ctx.fillStyle = '#ff80a0';
  ctx.fillRect(30, -7, 1, 1);
  // Малые камни
  ctx.fillStyle = '#40ffff';
  ctx.fillRect(23, 1, 2, 2);
  ctx.fillRect(41, 1, 2, 2);
  // Тёмные кольца короны
  ctx.fillStyle = '#a08020';
  ctx.fillRect(14, 2, 38, 1);

  // Череп с трещинами
  ctx.fillStyle = c;
  ctx.fillRect(12, 5, 42, 38);
  // Тень верха черепа
  ctx.fillStyle = cd;
  ctx.fillRect(12, 5, 42, 3);
  // Боковые впадины щёк
  ctx.fillRect(12, 28, 4, 14);
  ctx.fillRect(50, 28, 4, 14);
  // Трещина на черепе
  ctx.fillStyle = '#3a4858';
  ctx.fillRect(28, 8, 1, 6);
  ctx.fillRect(26, 12, 1, 4);
  ctx.fillRect(30, 14, 1, 4);

  // Глазницы глубокие чёрные
  ctx.fillStyle = '#000';
  ctx.fillRect(18, 14, 12, 12);
  ctx.fillRect(36, 14, 12, 12);
  // Светящиеся глаза внутри глазниц - голубое пламя
  ctx.fillStyle = '#40ffff';
  ctx.fillRect(20, 17, 7, 7);
  ctx.fillRect(38, 17, 7, 7);
  ctx.fillStyle = '#80ffff';
  ctx.fillRect(22, 18, 4, 4);
  ctx.fillRect(40, 18, 4, 4);
  ctx.fillStyle = '#fff';
  ctx.fillRect(23, 19, 1, 1);
  ctx.fillRect(41, 19, 1, 1);
  // Огоньки выходят из глазниц
  ctx.fillStyle = '#80ffff';
  ctx.fillRect(22, 12, 2, 2);
  ctx.fillRect(40, 12, 2, 2);

  // Носовая впадина
  ctx.fillStyle = '#000';
  ctx.fillRect(31, 22, 4, 6);
  ctx.fillStyle = cd;
  ctx.fillRect(32, 22, 2, 4);

  // Скуласт зубы - детальный оскал
  ctx.fillStyle = '#000';
  ctx.fillRect(16, 32, 34, 8);
  ctx.fillStyle = '#f5e8c0';
  for (let i = 0; i < 9; i++) {
    const tw = i % 2 === 0 ? 3 : 2;
    const th = i % 3 === 0 ? 7 : 5;
    ctx.fillRect(17 + i * 4, 32, tw, th);
  }
  // Тёмные щели между зубами
  ctx.fillStyle = '#1a1a22';
  for (let i = 0; i < 9; i++) ctx.fillRect(20 + i * 4, 34, 1, 4);

  // Подбородок-челюсть
  ctx.fillStyle = c;
  ctx.fillRect(20, 40, 26, 4);

  // Плащ тёмный с капюшоном
  ctx.fillStyle = '#1a0820';
  ctx.fillRect(2, 44, 64, 56);
  // Внутренняя подкладка плаща
  ctx.fillStyle = '#2a1838';
  ctx.fillRect(6, 48, 56, 48);
  // Светлая подкладка по краям
  ctx.fillStyle = '#482058';
  ctx.fillRect(12, 54, 44, 38);
  // Складки плаща - тёмные вертикальные полосы
  ctx.fillStyle = '#1a0820';
  ctx.fillRect(18, 54, 1, 38);
  ctx.fillRect(28, 54, 1, 38);
  ctx.fillRect(38, 54, 1, 38);
  ctx.fillRect(48, 54, 1, 38);
  // Капюшон над головой - тень
  ctx.fillStyle = '#1a0820';
  ctx.fillRect(8, 36, 50, 8);

  // Высокий воротник плаща
  ctx.fillStyle = '#3a1858';
  ctx.fillRect(10, 38, 6, 14);
  ctx.fillRect(50, 38, 6, 14);

  // Подвеска-амулет
  ctx.fillStyle = '#d4b040';
  ctx.fillRect(28, 60, 8, 8);
  ctx.fillStyle = '#ff2040';
  ctx.fillRect(30, 62, 4, 4);
  // Цепочка
  ctx.fillStyle = '#a08020';
  ctx.fillRect(26, 50, 2, 10);
  ctx.fillRect(36, 50, 2, 10);

  // Костлявые руки в перчатках
  ctx.fillStyle = '#1a0820';
  ctx.fillRect(-4, 46, 14, 32);
  ctx.fillRect(58, 46, 14, 32);
  // Костяшки пальцев светлые
  ctx.fillStyle = cl;
  ctx.fillRect(-6, 76, 16, 8);
  ctx.fillRect(58, 76, 16, 8);
  // Пальцы как когти
  ctx.fillStyle = cd;
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(-5 + i * 4, 82, 2, 4);
    ctx.fillRect(60 + i * 4, 82, 2, 4);
  }

  // Магический посох
  ctx.fillStyle = '#3a2010';
  ctx.fillRect(-4, 28, 4, 60);
  // Узор на посохе
  ctx.fillStyle = '#806840';
  ctx.fillRect(-4, 40, 4, 1);
  ctx.fillRect(-4, 52, 4, 1);
  ctx.fillRect(-4, 64, 4, 1);
  // Кристалл на посохе - голубой
  ctx.fillStyle = '#000';
  ctx.fillRect(-10, 22, 16, 14);
  ctx.fillStyle = '#40ffff';
  ctx.fillRect(-8, 24, 12, 10);
  ctx.fillStyle = '#80ffff';
  ctx.fillRect(-6, 26, 8, 6);
  ctx.fillStyle = '#fff';
  ctx.fillRect(-4, 28, 3, 2);
  // Магический ореол
  ctx.fillStyle = 'rgba(64, 255, 255, 0.4)';
  ctx.fillRect(-12, 20, 20, 18);

  // Низ плаща - рваные полы
  ctx.fillStyle = '#1a0820';
  ctx.fillRect(2, 96, 8, 8);
  ctx.fillRect(14, 96, 6, 6);
  ctx.fillRect(24, 96, 8, 10);
  ctx.fillRect(38, 96, 6, 6);
  ctx.fillRect(48, 96, 8, 8);
  ctx.fillRect(58, 96, 6, 6);
}

// Король гоблинов - мелкий с короной
function drawBossGoblinKing(b) {
  const c = b.color, cl = b.light, cd = b.dark;
  const lf = b.legFrame;

  // Корона детальная с шипами
  ctx.fillStyle = '#d4b040';
  ctx.fillRect(10, 0, 50, 5);
  ctx.fillRect(12, -5, 4, 5);
  ctx.fillRect(20, -7, 4, 7);
  ctx.fillRect(28, -9, 5, 9);
  ctx.fillRect(37, -7, 4, 7);
  ctx.fillRect(45, -7, 4, 7);
  ctx.fillRect(53, -5, 4, 5);
  // Основные камни короны
  ctx.fillStyle = '#ff4040';
  ctx.fillRect(29, -6, 3, 4);
  ctx.fillStyle = '#40ff40';
  ctx.fillRect(20, 1, 3, 3);
  ctx.fillStyle = '#4080ff';
  ctx.fillRect(46, 1, 3, 3);
  // Тёмные тени короны
  ctx.fillStyle = '#806818';
  ctx.fillRect(10, 3, 50, 1);

  // Большие острые уши
  ctx.fillStyle = c;
  ctx.fillRect(0, 8, 8, 18);
  ctx.fillRect(56, 8, 8, 18);
  ctx.fillStyle = cd;
  ctx.fillRect(2, 14, 4, 8);
  ctx.fillRect(58, 14, 4, 8);
  // Серьги в ушах
  ctx.fillStyle = '#d4b040';
  ctx.fillRect(2, 22, 3, 3);
  ctx.fillRect(60, 22, 3, 3);

  // Лысая голова с татуировками
  ctx.fillStyle = c;
  ctx.fillRect(8, 4, 50, 30);
  // Тень верхушки
  ctx.fillStyle = cd;
  ctx.fillRect(8, 4, 50, 3);
  // Татуировка-руна на лбу
  ctx.fillStyle = '#1a4010';
  ctx.fillRect(28, 8, 8, 1);
  ctx.fillRect(30, 9, 4, 1);
  ctx.fillRect(31, 10, 2, 1);

  // Брови нависающие
  ctx.fillStyle = cd;
  ctx.fillRect(15, 12, 12, 3);
  ctx.fillRect(40, 12, 12, 3);

  // Хитрые жёлтые глаза с щелями зрачков
  ctx.fillStyle = '#fffaa0';
  ctx.fillRect(15, 15, 12, 6);
  ctx.fillRect(40, 15, 12, 6);
  ctx.fillStyle = '#ffee40';
  ctx.fillRect(17, 16, 8, 4);
  ctx.fillRect(42, 16, 8, 4);
  // Щелевые зрачки змеиные
  ctx.fillStyle = '#000';
  ctx.fillRect(20, 16, 1, 4);
  ctx.fillRect(45, 16, 1, 4);
  // Блики
  ctx.fillStyle = '#fff';
  ctx.fillRect(18, 17, 1, 1);
  ctx.fillRect(43, 17, 1, 1);

  // Большой крючковатый нос
  ctx.fillStyle = c;
  ctx.fillRect(28, 18, 8, 12);
  ctx.fillStyle = cd;
  ctx.fillRect(28, 22, 8, 2);
  ctx.fillRect(30, 28, 6, 2);
  // Бородавка на носу
  ctx.fillStyle = '#1a4010';
  ctx.fillRect(34, 24, 2, 2);

  // Кривой рот с клыками
  ctx.fillStyle = '#1a0005';
  ctx.fillRect(14, 28, 40, 6);
  ctx.fillStyle = '#f5e8c0';
  // Клыки выступающие
  ctx.fillRect(16, 28, 3, 6);
  ctx.fillRect(22, 28, 2, 4);
  ctx.fillRect(28, 28, 2, 5);
  ctx.fillRect(34, 28, 2, 5);
  ctx.fillRect(40, 28, 2, 4);
  ctx.fillRect(48, 28, 3, 6);
  // Слюна
  ctx.fillStyle = '#a0ff80';
  ctx.fillRect(17, 33, 1, 2);
  ctx.fillRect(49, 33, 1, 2);
  // Язык
  ctx.fillStyle = '#c83040';
  ctx.fillRect(28, 30, 10, 3);

  // Шея худая
  ctx.fillStyle = c;
  ctx.fillRect(24, 32, 18, 4);

  // Маленькое тело в лохмотьях
  ctx.fillStyle = c;
  ctx.fillRect(12, 36, 44, 24);
  // Жилет/туника
  ctx.fillStyle = '#3a2010';
  ctx.fillRect(14, 38, 40, 20);
  ctx.fillStyle = '#5a3018';
  ctx.fillRect(18, 40, 32, 16);
  // Заплатка на тунике
  ctx.fillStyle = '#806840';
  ctx.fillRect(22, 44, 6, 6);
  ctx.fillStyle = '#3a2010';
  ctx.fillRect(23, 45, 4, 4);
  // Стежки крест-накрест
  ctx.fillStyle = '#1a1008';
  ctx.fillRect(22, 44, 1, 1);
  ctx.fillRect(27, 44, 1, 1);
  ctx.fillRect(22, 49, 1, 1);
  ctx.fillRect(27, 49, 1, 1);

  // Пояс с черепами
  ctx.fillStyle = '#1a0a04';
  ctx.fillRect(12, 54, 44, 4);
  ctx.fillStyle = '#f5e8c0';
  ctx.fillRect(20, 55, 4, 3);
  ctx.fillRect(32, 55, 4, 3);
  ctx.fillRect(44, 55, 4, 3);
  // Глаза маленьких черепов
  ctx.fillStyle = '#000';
  ctx.fillRect(21, 56, 1, 1);
  ctx.fillRect(33, 56, 1, 1);
  ctx.fillRect(45, 56, 1, 1);

  // Худые руки с длинными когтями
  ctx.fillStyle = c;
  ctx.fillRect(2, 38, 12, 22);
  ctx.fillRect(54, 38, 12, 22);
  // Тёмные складки кожи на руках
  ctx.fillStyle = cd;
  ctx.fillRect(4, 44, 8, 1);
  ctx.fillRect(4, 50, 8, 1);
  // Когти
  ctx.fillStyle = '#1a1a22';
  ctx.fillRect(2, 60, 2, 4);
  ctx.fillRect(6, 60, 2, 4);
  ctx.fillRect(10, 60, 2, 4);
  ctx.fillRect(56, 60, 2, 4);
  ctx.fillRect(60, 60, 2, 4);
  ctx.fillRect(64, 60, 2, 4);

  // Скипетр-кость в руке
  ctx.fillStyle = '#f5e8c0';
  ctx.fillRect(60, 32, 4, 36);
  // Череп на верху скипетра
  ctx.fillStyle = '#fff8d0';
  ctx.fillRect(56, 26, 12, 10);
  ctx.fillStyle = '#000';
  ctx.fillRect(58, 28, 2, 3);
  ctx.fillRect(64, 28, 2, 3);
  ctx.fillRect(60, 32, 4, 2);
  // Руны на скипетре
  ctx.fillStyle = '#1a4010';
  ctx.fillRect(60, 42, 4, 1);
  ctx.fillRect(60, 50, 4, 1);
  ctx.fillRect(60, 58, 4, 1);

  // Кривые ноги в сапогах
  ctx.fillStyle = c;
  ctx.fillRect(14, 60, 14, lf === 0 ? 14 : 10);
  ctx.fillRect(40, 60, 14, lf === 0 ? 10 : 14);
  // Сапоги
  ctx.fillStyle = '#1a0a04';
  ctx.fillRect(12, lf === 0 ? 70 : 66, 18, 6);
  ctx.fillRect(38, lf === 0 ? 66 : 70, 18, 6);
  // Носки сапог загнутые
  ctx.fillStyle = '#3a2010';
  ctx.fillRect(28, lf === 0 ? 70 : 66, 4, 4);
  ctx.fillRect(54, lf === 0 ? 66 : 70, 4, 4);
}

// Огненный элементаль
function drawBossFlame(b) {
  const c = b.color, cl = b.light, cd = b.dark;
  const flick = (game.frameCount % 10) / 10;
  const flick2 = ((game.frameCount + 5) % 10) / 10;

  // Тёмная аура внизу
  ctx.fillStyle = '#1a0000';
  ctx.fillRect(10, 70, 60, 16);
  ctx.fillStyle = 'rgba(60,0,0,0.5)';
  ctx.fillRect(6, 76, 68, 14);

  // Внешняя огненная аура
  ctx.fillStyle = 'rgba(224,64,32,0.4)';
  ctx.fillRect(6, 16, 66, 70);

  // Тёмное ядро тела
  ctx.fillStyle = '#400800';
  ctx.fillRect(16, 26, 46, 54);

  // Тело огня - несколько слоёв
  ctx.fillStyle = c;
  ctx.fillRect(12, 18 + flick * 2, 54, 64);
  ctx.fillStyle = '#ff6020';
  ctx.fillRect(18, 28 + flick * 3, 42, 52);
  ctx.fillStyle = cl;
  ctx.fillRect(24, 38, 30, 36);
  ctx.fillStyle = '#ffff80';
  ctx.fillRect(30, 46, 18, 22);

  // Языки пламени сверху - множество
  ctx.fillStyle = c;
  ctx.fillRect(14, 6 + flick * 2, 6, 22);
  ctx.fillRect(24, 0 + flick, 8, 28);
  ctx.fillRect(36, -4 + flick * 2, 10, 32);
  ctx.fillRect(48, 2 + flick, 8, 26);
  ctx.fillRect(58, 8 + flick * 2, 6, 20);
  // Внутренние языки пламени светлее
  ctx.fillStyle = '#ff6020';
  ctx.fillRect(16, 12 + flick * 2, 2, 12);
  ctx.fillRect(26, 6 + flick, 4, 18);
  ctx.fillRect(38, 2 + flick * 2, 6, 22);
  ctx.fillRect(50, 8 + flick, 4, 16);
  ctx.fillRect(60, 14 + flick * 2, 2, 12);
  // Самые яркие сердцевины
  ctx.fillStyle = cl;
  ctx.fillRect(28, 12 + flick, 2, 12);
  ctx.fillRect(40, 8 + flick * 2, 2, 14);
  ctx.fillRect(52, 14 + flick, 2, 10);
  // Самые верхние точки - белые
  ctx.fillStyle = '#fff';
  ctx.fillRect(40, 0 + flick * 2, 2, 4);

  // Брови огненные
  ctx.fillStyle = '#ffff40';
  ctx.fillRect(20, 28, 12, 3);
  ctx.fillRect(46, 28, 12, 3);

  // Горящие глаза - детальные
  ctx.fillStyle = '#000';
  ctx.fillRect(22, 32, 12, 8);
  ctx.fillRect(44, 32, 12, 8);
  ctx.fillStyle = '#ffff80';
  ctx.fillRect(24, 34, 8, 5);
  ctx.fillRect(46, 34, 8, 5);
  ctx.fillStyle = '#ffff40';
  ctx.fillRect(26, 35, 4, 3);
  ctx.fillRect(48, 35, 4, 3);
  // Зрачки чёрные
  ctx.fillStyle = '#a01000';
  ctx.fillRect(27, 36, 2, 2);
  ctx.fillRect(49, 36, 2, 2);

  // Рот огненный с зубами-углями
  ctx.fillStyle = '#000';
  ctx.fillRect(24, 50, 30, 12);
  ctx.fillStyle = '#ffff40';
  ctx.fillRect(26, 50, 26, 10);
  // Зубы - угольки тёмные
  ctx.fillStyle = '#1a0000';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(28 + i * 4, 50, 2, 4);
  }
  // Огненный язык
  ctx.fillStyle = '#fff';
  ctx.fillRect(34, 54, 10, 4);

  // Искры разлетающиеся
  ctx.fillStyle = '#ffff80';
  ctx.fillRect(6 + flick * 12, 18, 2, 2);
  ctx.fillRect(68, 28 + flick * 10, 2, 2);
  ctx.fillRect(10, 50 + flick * 8, 2, 2);
  ctx.fillRect(72, 60 + flick2 * 8, 2, 2);
  ctx.fillRect(2 + flick2 * 14, 68, 2, 2);
  ctx.fillStyle = '#ff8040';
  ctx.fillRect(4 + flick * 16, 38, 1, 1);
  ctx.fillRect(74, 42 + flick2 * 8, 1, 1);

  // Когтистые "руки" из огня
  ctx.fillStyle = c;
  ctx.fillRect(0, 38 + flick, 14, 28);
  ctx.fillRect(64, 38 + flick2, 14, 28);
  ctx.fillStyle = '#ff6020';
  ctx.fillRect(2, 42 + flick, 10, 22);
  ctx.fillRect(66, 42 + flick2, 10, 22);
  // Пальцы-языки пламени
  ctx.fillStyle = c;
  ctx.fillRect(0, 60 + flick, 4, 8);
  ctx.fillRect(5, 62 + flick, 4, 8);
  ctx.fillRect(10, 60 + flick, 4, 8);
  ctx.fillRect(64, 62 + flick2, 4, 8);
  ctx.fillRect(69, 60 + flick2, 4, 8);
  ctx.fillRect(74, 62 + flick2, 4, 8);
}

// Ледяной гигант
function drawBossIce(b) {
  const c = b.color, cl = b.light, cd = b.dark;
  const lf = b.legFrame;

  // Ледяные шипы сверху - множество разной высоты
  ctx.fillStyle = cl;
  ctx.fillRect(8, 0, 4, 14);
  ctx.fillRect(16, -4, 4, 18);
  ctx.fillRect(24, -8, 5, 22);
  ctx.fillRect(33, -12, 6, 26);
  ctx.fillRect(43, -8, 5, 22);
  ctx.fillRect(52, -4, 4, 18);
  ctx.fillRect(60, -2, 4, 16);
  ctx.fillRect(68, 0, 4, 14);
  ctx.fillRect(76, 2, 4, 12);
  // Светлые блики на шипах
  ctx.fillStyle = '#fff';
  ctx.fillRect(8, 4, 1, 8);
  ctx.fillRect(16, 0, 1, 12);
  ctx.fillRect(25, -4, 1, 16);
  ctx.fillRect(34, -8, 1, 20);
  ctx.fillRect(44, -4, 1, 16);
  ctx.fillRect(53, 0, 1, 12);
  ctx.fillRect(61, 2, 1, 12);
  // Тёмные сердцевины шипов
  ctx.fillStyle = cd;
  ctx.fillRect(36, -6, 2, 18);
  ctx.fillRect(46, -2, 2, 14);

  // Тело голубое ледяное массивное
  ctx.fillStyle = c;
  ctx.fillRect(10, 12, 64, 62);
  // Светлая центральная часть - ледяная грудь
  ctx.fillStyle = cl;
  ctx.fillRect(18, 22, 48, 44);
  // Прозрачные блики
  ctx.fillStyle = '#fff';
  ctx.fillRect(20, 24, 4, 16);
  ctx.fillRect(60, 26, 4, 14);

  // Трещины во льду - множество
  ctx.fillStyle = cd;
  ctx.fillRect(26, 18, 2, 14);
  ctx.fillRect(28, 30, 1, 6);
  ctx.fillRect(50, 20, 2, 10);
  ctx.fillRect(48, 28, 1, 6);
  ctx.fillRect(32, 46, 2, 14);
  ctx.fillRect(52, 50, 2, 12);
  ctx.fillRect(40, 36, 2, 8);

  // Замерзшие пузыри во льду
  ctx.fillStyle = '#fff';
  ctx.fillRect(28, 38, 3, 3);
  ctx.fillRect(56, 42, 3, 3);
  ctx.fillRect(40, 56, 3, 3);

  // Голова - ледяной череп
  ctx.fillStyle = c;
  ctx.fillRect(16, 8, 52, 30);
  // Тень верха
  ctx.fillStyle = cd;
  ctx.fillRect(16, 8, 52, 3);
  // Корона из льда
  ctx.fillStyle = cl;
  ctx.fillRect(20, 6, 6, 8);
  ctx.fillRect(30, 4, 6, 10);
  ctx.fillRect(40, 4, 6, 10);
  ctx.fillRect(50, 6, 6, 8);
  ctx.fillRect(60, 8, 4, 6);

  // Брови ледяные нависающие
  ctx.fillStyle = cd;
  ctx.fillRect(22, 16, 14, 4);
  ctx.fillRect(48, 16, 14, 4);

  // Светящиеся синие глаза
  ctx.fillStyle = '#000';
  ctx.fillRect(22, 20, 14, 8);
  ctx.fillRect(48, 20, 14, 8);
  ctx.fillStyle = '#80e0ff';
  ctx.fillRect(24, 21, 10, 6);
  ctx.fillRect(50, 21, 10, 6);
  ctx.fillStyle = '#fff';
  ctx.fillRect(26, 22, 6, 4);
  ctx.fillRect(52, 22, 6, 4);
  // Точки зрачков
  ctx.fillStyle = '#0080a0';
  ctx.fillRect(28, 23, 2, 2);
  ctx.fillRect(54, 23, 2, 2);
  // Сияние от глаз
  ctx.fillStyle = '#80e0ff';
  ctx.fillRect(20, 24, 2, 2);
  ctx.fillRect(62, 24, 2, 2);

  // Нос - ледяная сосулька
  ctx.fillStyle = cl;
  ctx.fillRect(38, 24, 6, 8);
  ctx.fillStyle = '#fff';
  ctx.fillRect(39, 24, 1, 6);

  // Рот с ледяными зубами-сосульками
  ctx.fillStyle = '#1a3050';
  ctx.fillRect(22, 32, 36, 8);
  ctx.fillStyle = cl;
  // Зубы-сосульки
  ctx.fillRect(24, 32, 3, 8);
  ctx.fillRect(30, 32, 2, 6);
  ctx.fillRect(36, 32, 3, 7);
  ctx.fillRect(42, 32, 2, 6);
  ctx.fillRect(48, 32, 3, 8);
  ctx.fillRect(54, 32, 2, 6);
  // Иней внутри рта
  ctx.fillStyle = '#fff';
  ctx.fillRect(28, 36, 2, 2);
  ctx.fillRect(40, 36, 2, 2);
  ctx.fillRect(52, 36, 2, 2);

  // Огромные руки с ледяной броней
  ctx.fillStyle = c;
  ctx.fillRect(-4, 22, 14, 36);
  ctx.fillRect(70, 22, 14, 36);
  // Ледяная броня по плечам - наплечники
  ctx.fillStyle = cl;
  ctx.fillRect(-6, 22, 18, 12);
  ctx.fillRect(68, 22, 18, 12);
  ctx.fillStyle = '#fff';
  ctx.fillRect(-4, 24, 4, 4);
  ctx.fillRect(70, 24, 4, 4);
  // Шипы на наплечниках
  ctx.fillStyle = cl;
  ctx.fillRect(-2, 18, 3, 5);
  ctx.fillRect(4, 16, 3, 7);
  ctx.fillRect(76, 18, 3, 5);
  ctx.fillRect(82, 16, 3, 7);

  // Ледяные кулаки
  ctx.fillStyle = cl;
  ctx.fillRect(-6, 54, 18, 14);
  ctx.fillRect(68, 54, 18, 14);
  // Костяшки кулаков
  ctx.fillStyle = '#fff';
  ctx.fillRect(-4, 56, 2, 2);
  ctx.fillRect(0, 56, 2, 2);
  ctx.fillRect(4, 56, 2, 2);
  ctx.fillRect(8, 56, 2, 2);
  ctx.fillRect(70, 56, 2, 2);
  ctx.fillRect(74, 56, 2, 2);
  ctx.fillRect(78, 56, 2, 2);
  ctx.fillRect(82, 56, 2, 2);

  // Ноги ледяные
  ctx.fillStyle = c;
  ctx.fillRect(18, 74, 18, lf === 0 ? 16 : 12);
  ctx.fillRect(48, 74, 18, lf === 0 ? 12 : 16);
  // Ледяные стопы с шипами
  ctx.fillStyle = cl;
  ctx.fillRect(16, lf === 0 ? 84 : 80, 22, 6);
  ctx.fillRect(46, lf === 0 ? 80 : 84, 22, 6);
  // Тёмные стельки
  ctx.fillStyle = cd;
  ctx.fillRect(16, lf === 0 ? 88 : 84, 22, 2);
  ctx.fillRect(46, lf === 0 ? 84 : 88, 22, 2);

  // Снежинки вокруг (декорация)
  ctx.fillStyle = '#fff';
  ctx.fillRect(2, 30, 2, 2);
  ctx.fillRect(78, 40, 2, 2);
  ctx.fillRect(0, 50, 2, 2);
  ctx.fillRect(80, 60, 2, 2);
}

// Тёмный зверь - чёрная тень с красными глазами
function drawBossShadow(b) {
  const c = b.color, cl = b.light, cd = b.dark;
  const lf = b.legFrame;
  const flick = (game.frameCount % 16) / 16;

  // Внешняя аура-дымка - несколько слоёв
  ctx.fillStyle = cl;
  ctx.globalAlpha = 0.2;
  ctx.fillRect(-4, 4, 86, 80);
  ctx.globalAlpha = 0.35;
  ctx.fillRect(0, 8, 78, 72);
  ctx.globalAlpha = 0.55;
  ctx.fillRect(4, 12, 70, 64);
  ctx.globalAlpha = 1;

  // Дымные щупальца сверху и по бокам
  ctx.fillStyle = cl;
  ctx.globalAlpha = 0.4;
  ctx.fillRect(8 + flick * 4, 0, 4, 10);
  ctx.fillRect(28 + flick * 2, -2, 4, 12);
  ctx.fillRect(48 - flick * 2, -2, 4, 12);
  ctx.fillRect(64 - flick * 4, 0, 4, 10);
  // Дым по бокам
  ctx.fillRect(-2, 30 + flick * 3, 4, 14);
  ctx.fillRect(76, 36 - flick * 3, 4, 14);
  ctx.globalAlpha = 1;

  // Тёмное тело с глубокими тенями
  ctx.fillStyle = c;
  ctx.fillRect(8, 14, 62, 62);
  ctx.fillStyle = cd;
  ctx.fillRect(12, 18, 54, 54);
  // Чёрная сердцевина
  ctx.fillStyle = '#080010';
  ctx.fillRect(18, 24, 42, 42);

  // Рваные лохмотья (как ткань без формы)
  ctx.fillStyle = c;
  ctx.fillRect(2, 50, 8, 14);
  ctx.fillRect(68, 50, 8, 14);
  ctx.fillStyle = cd;
  ctx.fillRect(4, 60, 6, 8);
  ctx.fillRect(70, 60, 6, 8);

  // Рога демонические - крупные, изогнутые
  ctx.fillStyle = c;
  ctx.fillRect(10, 4, 5, 14);
  ctx.fillRect(8, 0, 5, 6);
  ctx.fillRect(6, -4, 4, 6);
  ctx.fillRect(63, 4, 5, 14);
  ctx.fillRect(65, 0, 5, 6);
  ctx.fillRect(68, -4, 4, 6);
  // Тёмные кольца на рогах
  ctx.fillStyle = '#080010';
  ctx.fillRect(10, 8, 5, 1);
  ctx.fillRect(10, 12, 5, 1);
  ctx.fillRect(63, 8, 5, 1);
  ctx.fillRect(63, 12, 5, 1);

  // Брови нависающие злые
  ctx.fillStyle = '#080010';
  ctx.fillRect(16, 18, 14, 4);
  ctx.fillRect(48, 18, 14, 4);

  // Яростные красные глаза - детальные
  ctx.fillStyle = '#000';
  ctx.fillRect(16, 22, 14, 8);
  ctx.fillRect(48, 22, 14, 8);
  // Внешний красный
  ctx.fillStyle = '#ff2020';
  ctx.fillRect(18, 23, 10, 6);
  ctx.fillRect(50, 23, 10, 6);
  // Внутренний жёлтый
  ctx.fillStyle = '#ffff80';
  ctx.fillRect(20, 24, 6, 4);
  ctx.fillRect(52, 24, 6, 4);
  // Зрачки - щели
  ctx.fillStyle = '#000';
  ctx.fillRect(22, 24, 2, 4);
  ctx.fillRect(54, 24, 2, 4);
  // Свечение из глаз
  ctx.fillStyle = '#ff4040';
  ctx.globalAlpha = 0.6;
  ctx.fillRect(14, 26, 18, 2);
  ctx.fillRect(46, 26, 18, 2);
  ctx.globalAlpha = 1;

  // Нос - провал в темноту
  ctx.fillStyle = '#000';
  ctx.fillRect(36, 30, 6, 4);

  // Огромная пасть с горящим зевом
  ctx.fillStyle = '#000';
  ctx.fillRect(14, 36, 50, 14);
  // Внутренний огонь в пасти
  ctx.fillStyle = '#a00010';
  ctx.fillRect(16, 38, 46, 10);
  ctx.fillStyle = '#ff4040';
  ctx.fillRect(20, 40, 38, 6);
  ctx.fillStyle = '#ffff80';
  ctx.fillRect(28, 42, 22, 2);

  // Острые клыки - множество
  ctx.fillStyle = '#fff';
  ctx.fillRect(16, 36, 4, 10);
  ctx.fillRect(22, 36, 3, 7);
  ctx.fillRect(28, 36, 3, 8);
  ctx.fillRect(34, 36, 3, 6);
  ctx.fillRect(40, 36, 3, 7);
  ctx.fillRect(46, 36, 3, 8);
  ctx.fillRect(52, 36, 3, 6);
  ctx.fillRect(58, 36, 4, 9);
  // Нижние клыки
  ctx.fillStyle = '#e0e0e0';
  ctx.fillRect(18, 46, 3, 4);
  ctx.fillRect(26, 46, 3, 4);
  ctx.fillRect(34, 46, 3, 4);
  ctx.fillRect(42, 46, 3, 4);
  ctx.fillRect(50, 46, 3, 4);
  ctx.fillRect(58, 46, 3, 4);

  // Когтистые лапы массивные
  ctx.fillStyle = c;
  ctx.fillRect(-2, 28, 14, 44);
  ctx.fillRect(66, 28, 14, 44);
  // Тени мышц на лапах
  ctx.fillStyle = '#080010';
  ctx.fillRect(0, 36, 10, 2);
  ctx.fillRect(0, 50, 10, 2);
  ctx.fillRect(0, 62, 10, 2);
  ctx.fillRect(68, 36, 10, 2);
  ctx.fillRect(68, 50, 10, 2);
  ctx.fillRect(68, 62, 10, 2);

  // Длинные кровавые когти
  ctx.fillStyle = '#1a0008';
  ctx.fillRect(-4, 68, 4, 8);
  ctx.fillRect(0, 68, 3, 8);
  ctx.fillRect(4, 68, 3, 8);
  ctx.fillRect(8, 68, 3, 8);
  ctx.fillRect(66, 68, 3, 8);
  ctx.fillRect(70, 68, 3, 8);
  ctx.fillRect(74, 68, 3, 8);
  ctx.fillRect(78, 68, 4, 8);
  // Кровь на кончиках когтей
  ctx.fillStyle = '#a01010';
  ctx.fillRect(-3, 74, 2, 2);
  ctx.fillRect(5, 74, 2, 2);
  ctx.fillRect(75, 74, 2, 2);
  ctx.fillRect(79, 74, 2, 2);

  // Ноги - призрачные размытые
  ctx.fillStyle = c;
  ctx.fillRect(14, 72, 16, lf === 0 ? 14 : 10);
  ctx.fillRect(50, 72, 16, lf === 0 ? 10 : 14);
  // Когти на стопах
  ctx.fillStyle = '#080010';
  ctx.fillRect(14, lf === 0 ? 82 : 78, 4, 6);
  ctx.fillRect(20, lf === 0 ? 82 : 78, 4, 6);
  ctx.fillRect(26, lf === 0 ? 82 : 78, 4, 6);
  ctx.fillRect(50, lf === 0 ? 78 : 82, 4, 6);
  ctx.fillRect(56, lf === 0 ? 78 : 82, 4, 6);
  ctx.fillRect(62, lf === 0 ? 78 : 82, 4, 6);

  // Парящие огоньки вокруг
  ctx.fillStyle = '#ff2020';
  ctx.fillRect(-4 + flick * 8, 18, 2, 2);
  ctx.fillRect(78 - flick * 6, 28, 2, 2);
  ctx.fillRect(2 + flick * 4, 56, 2, 2);
  ctx.fillRect(76 - flick * 4, 60, 2, 2);
}
