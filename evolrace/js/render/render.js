import {
  STATE, chasers, clouds, comets, crowds, debris, dust, game, hearts, newspapers, obstacles, platforms,
  poops, rainbows, smokeClouds, unicorns
} from '../core/state.js';
import { beginFrame } from '../core/view.js';
import { isAway } from '../game/chasers.js';
import { drawTrain } from '../game/train.js';
import { drawWeather } from '../game/weather.js';
import { drawBoss } from './bosses.js';
import { drawChaser } from './chasers.js';
import { drawCrowd } from './crowd.js';
import { drawGround, drawUnderworld } from './ground.js';
import { drawDino } from './heroes.js';
import { drawGameOver, drawScore } from './hud.js';
import { drawLandmarks } from './landmarks.js';
import { drawMonolith } from './monolith.js';
import {
  drawBird, drawCactus, drawDebris, drawDust, drawHeartBonus, drawNewspaper, drawPlatform, drawPoop,
  drawRainbowDrop, drawSmoke, drawUnicorn
} from './objects.js';
import { drawCloud, drawComet, drawSky, drawStars, drawSunMoon, drawTopVignette } from './sky.js';
import { drawTutorialHints } from './tutorial.js';
import { drawIntro } from '../screens/intro.js';
import { drawOutro } from '../screens/outro.js';
import { drawReady } from '../screens/ready.js';

export function render() {
  beginFrame();
  // На стартовом экране показываем только воду с рыбой и заголовком
  if (game.state === STATE.READY) {
    drawReady();
    return;
  }
  // На финальном экране - анимация погружения и Congratulations
  if (game.state === STATE.OUTRO) {
    drawOutro();
    return;
  }
  drawSky();
  drawTopVignette();
  drawStars();
  for (const c of comets) drawComet(c);
  drawSunMoon();
  drawLandmarks();
  drawTrain();
  drawMonolith();
  for (const c of clouds) drawCloud(c);
  for (const r of rainbows) drawRainbowDrop(r);
  for (const u of unicorns) drawUnicorn(u);
  for (const h of hearts) drawHeartBonus(h);

  drawGround();
  drawUnderworld();
  for (const cr of crowds) drawCrowd(cr);
  // Преследователи и разрушение - позади главного динозавра
  for (const ch of chasers) if (!isAway(ch)) drawChaser(ch);
  if (game.activeBoss) drawBoss(game.activeBoss);
  for (const d of debris) drawDebris(d);
  for (const s of smokeClouds) drawSmoke(s);
  for (const p of platforms) drawPlatform(p);
  for (const o of obstacles) {
    if (o.kind === 'cactus') drawCactus(o);
    else drawBird(o);
  }
  // Tutorial hints (стрелки над первым/вторым кактусом)
  drawTutorialHints();
  for (const p of poops) drawPoop(p);
  for (const d of dust) drawDust(d);
  drawDino();
  // Газеты в лицо рисуются поверх героя
  for (const np of newspapers) drawNewspaper(np);
  // Погода - дождь, снег, листья - поверх мира но под HUD
  drawWeather();

  drawScore();
  if (game.state === STATE.INTRO) drawIntro();
  if (game.state === STATE.OVER) drawGameOver();
}
