// Screenshot staging (?shot=case|replay|verdict|cases) — every shot is a
// real play state reached through the game's own find/accuse rules, in
// one timeline: Case 3 evidence 4/7 -> Scene Replay 5/7 -> verdict 7/7
// CASE CLOSED -> the six case files.
import { startScene, findDifference, startEcho, accuse } from './state.js';
import { culpritIndex } from './cases.js';

export function applyShot(game, name) {
  if (!name) return false;
  game.progress = {};
  if (name === 'cases') {
    for (let i = 0; i < 41; i++) game.progress[i] = { stars: i % 5 === 4 ? 2 : 3, solved: true };
    startScene(game, 27);
    game.score = 2361; game.timeLeft = 84; game.streak = 7;
    game.showMap = true;
    return true;
  }
  startScene(game, 27); // Case 3 · Who Ate the Cake? — Mochi Bakery scene 4
  game.score = 0;
  const diffs = game.scene.differences;
  const find = (i, at) => { game.elapsed = at; findDifference(game, diffs[i]); };
  find(0, 8); find(1, 14); find(2, 20); find(3, 26);
  if (name === 'case') {
    game.elapsed = 27; game.timeLeft = 102; game.pulse = null;
    game.message = `EVIDENCE 4/7 · ${game.lastEvidence.text}`;
    game.messageUntil = 99;
  } else if (name === 'replay') {
    find(4, 32);
    game.elapsed = 33.4; game.timeLeft = 91; game.pulse = null;
    startEcho(game); game.elapsed = 33.4; // mid-blink, panels swapped
  } else if (name === 'verdict') {
    find(4, 32); find(5, 38);
    game.timeLeft = 84; // time bonus is computed from this at the 7th clue
    find(6, 44);
    game.elapsed = 45;
    accuse(game, culpritIndex(game.sceneIndex));
  } else return false;
  game.particles = [];
  return true;
}
