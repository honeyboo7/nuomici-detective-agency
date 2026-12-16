// Boot: canvas, game loop, input, and the ?shot= staging for screenshots.
import { createGame, startScene, tick } from './state.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';
import { validateAllScenes } from './scene-gen.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const game = createGame();
startScene(game, 27, false);
const shot = new URLSearchParams(location.search).get('shot');
const staged = applyShot(game, shot);
attachInput(canvas, game);
window.__game = game;
window.__totalDiffs = validateAllScenes();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!staged) tick(game, dt);
  else game.elapsed += dt * 0.25; // gentle chain shimmer while staging
  render(ctx, game);
  if (staged) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
