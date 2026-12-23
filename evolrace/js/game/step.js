// Продвигает на один кадр тот экран, который сейчас активен
import { STATE, game } from '../core/state.js';
import { updateIntro } from '../screens/intro.js';
import { updateOutro } from '../screens/outro.js';
import { updateReady } from '../screens/ready.js';
import { update } from './update.js';

export function stepGame() {
  if (game.state === STATE.READY) updateReady();
  else if (game.state === STATE.INTRO) updateIntro();
  else if (game.state === STATE.OUTRO) updateOutro();
  else update();
}
