// Case state for the Mochi Detective Agency.
//
// A scene runs through three phases:
//   hunt    — click differences in the before/after pictures; each find
//             pins an evidence card to the board.
//   accuse  — all seven clues are in; pick one of the three suspects.
//   verdict — the accusation was right and the case is closed.
// A wrong accusation stays in `accuse` (that suspect is ruled out and
// cannot be charged twice), and running out of time ends the hunt with
// the case gone cold. Progress persists per scene in localStorage.
import { DIFFICULTIES, SCORE, SCENE_COUNT } from './config.js';
import { generateScene } from './scene-gen.js';
import { evidenceFor, culpritIndex } from './cases.js';

const SAVE_KEY = 'mochi-detective-agency';
const CHAIN_WINDOW_SECONDS = 9;
const MISS_TIME_PENALTY = 5;
const WRONG_ACCUSATION_PENALTY = 100;
// Early accusation: from four clues the detective may call the culprit
// before the board is full. Being right early pays for every clue left
// unfound; being wrong rules that suspect out, costs more than a late
// wrong charge, breaks the chain, and locks the next accusation until
// one more clue is pinned — so it is a judgement, not a free guess.
export const ACCUSE_UNLOCK_CLUES = 4;
const EARLY_BONUS_BASE = 200;
const EARLY_BONUS_PER_CLUE = 120;
const EARLY_WRONG_PENALTY = 150;

export const earlyBonusFor = (found) =>
  EARLY_BONUS_BASE + Math.max(0, 7 - found) * EARLY_BONUS_PER_CLUE;
const REPLAY_MAX_SECONDS = 2;
const REPLAY_COOLDOWN_SECONDS = 7;

export function loadProgress() {
  try {
    return JSON.parse(localStorage.getItem(SAVE_KEY) || '{}');
  } catch {
    return {};
  }
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
  } catch {
    // A hosted copy may refuse storage; the case still plays.
  }
}

function freshSceneState(difficulty) {
  return {
    streak: 0,
    mistakes: 0,
    hintsLeft: difficulty.hints,
    timeLeft: difficulty.seconds,
    playing: true,
    cleared: false,
    failed: false,
    paused: false,
    showMap: false,
    marks: [],
    particles: [],
    hintPulse: null,
    pulse: null,
    echoHeld: false,
    echoCooldownUntil: 0,
    lastFindAt: -99,
    phase: 'hunt',
    evidence: [],
    lastEvidence: null,
    accused: null,
    verdict: null,
    verdictBonus: 0,
    clearBonus: 0,
    stars: 0,
    wrongAccusations: 0,
    wrongSet: [],
    earlyAccusation: false,
    accuseLockedUntilClues: 0,
  };
}

export function createGame() {
  const difficulty = DIFFICULTIES[1];
  return {
    sceneIndex: 0,
    difficulty: 1,
    scene: generateScene(0),
    score: 0,
    bestStreak: 0,
    magnifier: false,
    mouse: { x: 640, y: 360 },
    echoStart: -99,
    elapsed: 0,
    progress: loadProgress(),
    message: '',
    messageUntil: 0,
    buttons: [],
    ...freshSceneState(difficulty),
  };
}

export function startScene(game, sceneIndex, keepScore = true) {
  game.sceneIndex = ((sceneIndex % SCENE_COUNT) + SCENE_COUNT) % SCENE_COUNT;
  game.scene = generateScene(game.sceneIndex);
  Object.assign(game, freshSceneState(DIFFICULTIES[game.difficulty]));
  if (!keepScore) game.score = 0;
  return game;
}

export const foundCount = (game) =>
  game.scene.differences.reduce((n, d) => n + (d.found ? 1 : 0), 0);

export const remainingCount = (game) =>
  game.scene.differences.length - foundCount(game);

export const clearedScenes = (game) => Object.keys(game.progress).length;

function say(game, text, seconds) {
  game.message = text;
  game.messageUntil = game.elapsed + seconds;
}

function spendScore(game, amount) {
  game.score = Math.max(0, game.score - amount);
}

// Whether a click can land on the pictures right now.
function huntIsOpen(game) {
  return game.playing && game.phase === 'hunt' && !game.failed && !game.paused && !game.showMap;
}

// A click in panel-local coordinates: 'found' | 'miss' | 'again'.
export function clickAt(game, localX, localY) {
  if (!huntIsOpen(game)) return 'again';
  const reach = DIFFICULTIES[game.difficulty].radius + 12;
  const distance = (d) => Math.hypot(d.x - localX, d.y - localY);
  const hit = game.scene.differences.find(
    (d) => !d.found && distance(d) <= Math.max(reach, d.size * 0.72),
  );
  if (hit) return findDifference(game, hit);
  const alreadyPinned = game.scene.differences.some((d) => d.found && distance(d) <= reach);
  if (alreadyPinned) return 'again';
  game.mistakes += 1;
  game.streak = 0;
  spendScore(game, SCORE.mistakePenalty);
  game.timeLeft = Math.max(0, game.timeLeft - MISS_TIME_PENALTY);
  game.marks.push({ x: localX, y: localY, at: game.elapsed, kind: 'miss' });
  say(game, 'Not there — −5s', 1.4);
  return 'miss';
}

// Pin one clue to the evidence board and score the find. A quick
// follow-up find keeps the evidence chain alive; at streak x3 the
// board pulses around a still-hiding clue (a neighbourhood glow,
// never the exact spot), so chaining changes how you hunt.
export function findDifference(game, diff) {
  diff.found = true;
  diff.foundAt = game.elapsed;
  const card = evidenceFor(game.scene, diff, game.scene.differences.indexOf(diff));
  game.evidence.push(card);
  game.lastEvidence = card;

  const chained = game.streak > 0 && game.elapsed - game.lastFindAt < CHAIN_WINDOW_SECONDS;
  game.streak += 1;
  game.bestStreak = Math.max(game.bestStreak, game.streak);
  game.lastFindAt = game.elapsed;
  game.score +=
    SCORE.find + (game.streak - 1) * SCORE.streakBonus + (chained ? SCORE.chainBonus : 0);
  say(game, `EVIDENCE ${game.evidence.length}/7 — ${card.text}`, 2.6);

  const hiding = game.scene.differences.filter((d) => !d.found);
  if (game.streak >= 3 && hiding.length > 0) {
    const nearestCentre = hiding.reduce((best, d) =>
      Math.abs(d.x - 271) < Math.abs(best.x - 271) ? d : best);
    game.pulse = { x: nearestCentre.x, y: nearestCentre.y, at: game.elapsed };
    say(game, `EVIDENCE PULSE x${game.streak} — a hidden clue is nearby`, 2.2);
  }
  if (hiding.length === 0) closeHunt(game);
  return 'found';
}

// Seventh clue pinned: bank the time bonus, grade the hunt, and move
// to the accusation. Progress is only saved on a correct verdict.
function closeHunt(game) {
  game.cleared = true;
  game.playing = false;
  game.phase = 'accuse';
  game.clearBonus = Math.ceil(game.timeLeft) * SCORE.timeBonusPerSecond;
  game.score += game.clearBonus;
  game.stars = game.mistakes === 0 ? 3 : game.mistakes <= 2 ? 2 : 1;
}

export const clearScene = closeHunt;

// Open the accusation board early, once enough clues are pinned and
// no wrong-charge lock is running. The hunt clock pauses while the
// detective decides; backing out costs nothing.
export function openAccusation(game) {
  if (game.phase !== 'hunt' || !game.playing || game.failed) return false;
  if (game.evidence.length < ACCUSE_UNLOCK_CLUES) return false;
  if (game.evidence.length < game.accuseLockedUntilClues) return false;
  game.phase = 'accuse';
  game.earlyAccusation = game.evidence.length < 7;
  game.playing = false;
  return true;
}

export function backToHunt(game) {
  if (game.phase !== 'accuse' || !game.earlyAccusation) return false;
  game.phase = 'hunt';
  game.playing = true;
  return true;
}

export const accusationReady = (game) =>
  game.phase === 'hunt' &&
  game.evidence.length >= ACCUSE_UNLOCK_CLUES &&
  game.evidence.length >= game.accuseLockedUntilClues;

// Charge one suspect. Correct: verdict stamp and bonus (an early call
// pays for the clues left unfound), progress saved. Wrong late: points
// off and accuse again. Wrong early: heavier penalty, chain broken,
// suspect ruled out, back to searching until one more clue is pinned.
export function accuse(game, suspectIdx) {
  if (game.phase !== 'accuse' || game.wrongSet.includes(suspectIdx)) return 'again';
  game.accused = suspectIdx;
  if (suspectIdx !== culpritIndex(game.sceneIndex)) {
    game.wrongAccusations += 1;
    game.mistakes += 1;
    game.wrongSet.push(suspectIdx);
    if (game.earlyAccusation) {
      spendScore(game, EARLY_WRONG_PENALTY);
      game.streak = 0;
      game.accuseLockedUntilClues = game.evidence.length + 1;
      game.phase = 'hunt';
      game.playing = true;
      say(game, 'WRONG CALL −150 — ruled out. Pin one more clue to accuse again', 2.6);
    } else {
      spendScore(game, WRONG_ACCUSATION_PENALTY);
      const stillStanding = 3 - game.wrongSet.length;
      say(game, `WRONG SUSPECT −100 — ${stillStanding} still standing, check the board`, 2.2);
    }
    return 'wrong';
  }
  game.phase = 'verdict';
  game.verdict = 'closed';
  if (game.earlyAccusation) {
    game.clearBonus = Math.ceil(game.timeLeft) * SCORE.timeBonusPerSecond;
    game.score += game.clearBonus;
    game.stars = game.mistakes === 0 ? 3 : game.mistakes <= 2 ? 2 : 1;
    game.verdictBonus = Math.max(
      100,
      earlyBonusFor(game.evidence.length) - game.wrongAccusations * 100,
    );
  } else {
    game.verdictBonus = Math.max(100, 300 - game.wrongAccusations * 100);
  }
  game.score += game.verdictBonus;
  const previous = game.progress[game.sceneIndex];
  if (!previous || game.stars > previous.stars) {
    game.progress[game.sceneIndex] = { stars: game.stars, solved: true };
  } else {
    previous.solved = true;
  }
  saveProgress(game.progress);
  return 'closed';
}

// A witness tip points near one hiding clue and breaks the chain.
export function useHint(game) {
  const hiding = game.scene.differences.filter((d) => !d.found);
  if (game.hintsLeft <= 0 || game.cleared || game.failed || hiding.length === 0) return null;
  game.hintsLeft -= 1;
  game.streak = 0;
  const target = hiding[Math.floor(Math.random() * hiding.length)];
  game.hintPulse = { x: target.x, y: target.y, at: game.elapsed };
  say(game, 'A witness whispers: a clue hides near here…', 1.8);
  return target;
}

export function tick(game, dt) {
  game.elapsed += dt;
  if (game.playing && !game.paused && !game.showMap && !game.cleared && !game.failed) {
    game.timeLeft -= dt;
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      game.failed = true;
      game.playing = false;
    }
  }
  if (game.echoHeld && game.elapsed - game.echoStart >= REPLAY_MAX_SECONDS) endEcho(game);
  game.marks = game.marks.filter((m) => game.elapsed - m.at < 0.9);
  for (const particle of game.particles) {
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += 130 * dt;
    particle.life -= dt;
  }
  game.particles = game.particles.filter((p) => p.life > 0);
}

// Star burst at a found clue.
export function burst(game, x, y, color = '#ff7fae') {
  for (let i = 0; i < 26; i++) {
    const angle = (i / 26) * Math.PI * 2;
    const speed = 55 + (i % 5) * 26;
    game.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 45,
      life: 0.75,
      color,
    });
  }
}

// Scene Replay: hold to blink before/after in sync so hiding clues
// flicker while pinned ones stay ringed. Two seconds at most, seven
// seconds of cooldown, no score or time cost, never marks a spot.
export function startEcho(game) {
  if (!game.playing || game.elapsed < game.echoCooldownUntil) return false;
  game.echoHeld = true;
  game.echoStart = game.elapsed;
  say(game, 'SCENE REPLAY — HOLD TO BLINK', 2.2);
  return true;
}

export function endEcho(game) {
  if (!game.echoHeld) return;
  game.echoHeld = false;
  game.echoCooldownUntil = game.elapsed + REPLAY_COOLDOWN_SECONDS;
}

export const echoActive = (game) =>
  game.echoHeld && game.elapsed - game.echoStart < REPLAY_MAX_SECONDS;
