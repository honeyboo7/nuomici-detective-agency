// Mouse and keyboard: click either picture, buttons, atlas tiles, shortcuts.
import { PANEL } from './config.js';
import {
  clickAt, useHint, startScene, burst, startEcho, endEcho, accuse,
  openAccusation, backToHunt,
} from './state.js';
import { playFind, playMiss, playClear, playHint } from './sound.js';

export function panelLocal(x, y) {
  if (y < PANEL.y || y > PANEL.y + PANEL.h) return null;
  if (x >= PANEL.leftX && x <= PANEL.leftX + PANEL.w) return { x: x - PANEL.leftX, y: y - PANEL.y, side: 'left' };
  if (x >= PANEL.rightX && x <= PANEL.rightX + PANEL.w) return { x: x - PANEL.rightX, y: y - PANEL.y, side: 'right' };
  return null;
}
export function handleAction(game, id) {
  if (id === 'hint') { if (useHint(game)) playHint(); }
  else if (id === 'magnifier') game.magnifier = !game.magnifier;
  else if (id === 'map') game.showMap = true;
  else if (id === 'close-map') game.showMap = false;
  else if (id === 'next') startScene(game, game.sceneIndex + 1);
  else if (id === 'prev') startScene(game, game.sceneIndex - 1);
  else if (id === 'retry') startScene(game, game.sceneIndex);
  else if (id === 'pause') game.paused = !game.paused;
  else if (id === 'difficulty') { game.difficulty = (game.difficulty + 1) % 3; startScene(game, game.sceneIndex); }
  else if (id.startsWith('scene:')) startScene(game, Number(id.slice(6)));
  else if (id === 'accuse-now') openAccusation(game);
  else if (id === 'back-to-hunt') backToHunt(game);
  else if (id.startsWith('accuse:')) {
    const r = accuse(game, Number(id.slice(7)));
    if (r === 'closed') { playClear(); burst(game, 640, 330, '#ffc857'); }
    else if (r === 'wrong') playMiss();
  }
}
export function attachInput(canvas, game) {
  const toGame = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * canvas.width, y: ((e.clientY - r.top) / r.height) * canvas.height };
  };
  canvas.addEventListener('mousemove', (e) => { game.mouse = toGame(e); });
  canvas.addEventListener('pointerdown', (e) => {
    const p = toGame(e);
    const btn = [...(game.buttons || [])].reverse().find((b) => b.id === 'echo' &&
      p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
    if (btn) startEcho(game);
  });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) canvas.addEventListener(ev, () => endEcho(game));
  window.addEventListener('blur', () => endEcho(game));
  canvas.addEventListener('click', (e) => {
    const p = toGame(e); game.mouse = p;
    const btn = [...(game.buttons || [])].reverse().find((b) =>
      p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
    if (btn) { handleAction(game, btn.id); return; }
    const local = panelLocal(p.x, p.y);
    if (!local) return;
    const before = game.scene.differences.filter((d) => d.found).length;
    const result = clickAt(game, local.x, local.y);
    if (result === 'found') {
      burst(game, p.x, p.y);
      burst(game, 640, 344, '#ffc857');
      if (game.phase === 'accuse') playClear(); else playFind(game.streak);
    } else if (result === 'miss') playMiss();
    void before;
  });
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'e') { if (!e.repeat) startEcho(game); }
    else if (k === 'h') handleAction(game, 'hint');
    else if (k === 'm') handleAction(game, 'magnifier');
    else if (k === 'a') game.showMap = !game.showMap;
    else if (k === ' ') { e.preventDefault(); game.paused = !game.paused; }
    else if (k === 'arrowright') handleAction(game, 'next');
    else if (k === 'arrowleft') handleAction(game, 'prev');
    else if (k === 'r') handleAction(game, 'retry');
    else if (['1', '2', '3'].includes(k)) { game.difficulty = Number(k) - 1; startScene(game, game.sceneIndex); }
    else if (k === 'escape') game.showMap = false;
  });
  window.addEventListener('keyup', (e) => { if (e.key.toLowerCase() === 'e') endEcho(game); });
}
