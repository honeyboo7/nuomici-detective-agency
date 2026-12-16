// Mochi Detective Agency — a spot-the-difference investigation across
// 72 scenes and 6 cases. Every clue found pins an evidence card to the
// board between the before/after pictures with a length of red string.
export const VIEW = { w: 1280, h: 720 };
export const PANEL = { w: 542, h: 452, y: 118, leftX: 26, rightX: 712 };
export const CRYSTAL_X = 640;
export const SCENE_COUNT = 72;
export const WORLDS = 6;
export const SCENES_PER_WORLD = 12;
export const DIFFS_PER_SCENE = 7;
export const TOTAL_DIFFS = SCENE_COUNT * DIFFS_PER_SCENE; // 504
export const DIFFICULTIES = [
  { id: 'easy', name: 'EASY', seconds: 210, hints: 5, radius: 34, label: 'gentle hunt' },
  { id: 'normal', name: 'NORMAL', seconds: 160, hints: 3, radius: 30, label: 'the real hunt' },
  { id: 'hard', name: 'HARD', seconds: 115, hints: 2, radius: 26, label: 'sharp eyes' },
];
export const SCORE = { find: 120, streakBonus: 25, chainBonus: 60, mistakePenalty: 40, timeBonusPerSecond: 4 };
export const COLORS = {
  ink: '#3a2440', paper: '#fff6f1', pink: '#ff7fae', deepPink: '#e84e86',
  gold: '#ffc857', mint: '#7fe3c3', violet: '#8b6fd8', cream: '#fff1dc',
};
export function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
