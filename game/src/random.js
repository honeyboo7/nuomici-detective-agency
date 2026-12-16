// Deterministic seeded random: scene 37 is the same scene for every player,
// so its 7 differences can be validated by id and coordinate in tests.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function sceneSeed(sceneIndex) { return 0x9e3779b9 ^ Math.imul(sceneIndex + 1, 2654435761); }
export function pick(rng, list) { return list[Math.floor(rng() * list.length)]; }
export function shuffle(rng, list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
export function range(rng, lo, hi) { return lo + rng() * (hi - lo); }
