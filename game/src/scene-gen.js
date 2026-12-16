// Procedural scenes: 72 deterministic twin pictures. Each holds ~54 objects;
// exactly 7 are mutated on the right picture, each with a unique id like
// "s37-d4" and a validated coordinate, so 72 x 7 = 504 real differences.
import { PANEL, DIFFS_PER_SCENE } from './config.js';
import { mulberry32, sceneSeed, pick, shuffle, range } from './random.js';
import { worldOfScene } from './worlds.js';

export const MUTATIONS = ['recolor', 'vanish', 'accessory', 'grow', 'pattern', 'shrink', 'recolor2'];
const ACCESSORIES = ['bow', 'star', 'dots', 'stripe'];

export function generateScene(sceneIndex) {
  const world = worldOfScene(sceneIndex);
  const rng = mulberry32(sceneSeed(sceneIndex));
  const cols = 9, rows = 6, objects = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (rng() < 0.30) continue; // breathing room: fewer, bigger objects
      const depth = row / (rows - 1);
      objects.push({
        id: `o${row}-${col}`,
        kind: pick(rng, world.kinds),
        x: 44 + col * ((PANEL.w - 88) / (cols - 1)) + range(rng, -13, 13),
        y: 74 + row * 62 + range(rng, -9, 9),
        size: range(rng, 36, 47) + depth * 30,
        color: pick(rng, world.palette),
        row, col,
      });
    }
  }
  // Spread the 7 differences across the picture: one per zone of a 4x2 grid
  // (minus one), never two neighbours, so the hunt crosses the whole frame.
  const zones = shuffle(rng, [0, 1, 2, 3, 4, 5, 6, 7]).slice(0, DIFFS_PER_SCENE);
  const differences = [];
  const used = new Set();
  zones.forEach((zone, i) => {
    const zx = zone % 4, zy = Math.floor(zone / 4);
    const candidates = objects.filter((o) =>
      !used.has(o.id) &&
      Math.floor((o.x / PANEL.w) * 4) === zx &&
      Math.floor((o.y / PANEL.h) * 2) === zy);
    const pool = candidates.length ? candidates : objects.filter((o) => !used.has(o.id));
    const target = pool[Math.floor(rng() * pool.length)];
    used.add(target.id);
    const mutation = MUTATIONS[i % MUTATIONS.length];
    const altColors = world.palette.filter((c) => c !== target.color);
    differences.push({
      id: `s${sceneIndex + 1}-d${i + 1}`,
      objectId: target.id, x: target.x, y: target.y, size: target.size,
      mutation,
      altColor: altColors[Math.floor(rng() * altColors.length)],
      accessory: ACCESSORIES[i % ACCESSORIES.length],
      found: false,
    });
  });
  differences.sort((a, b) => a.y - b.y || a.x - b.x);
  return { index: sceneIndex, world, objects, differences, seed: sceneSeed(sceneIndex) };
}

// What the right-hand picture does to one object (null = unchanged).
export function rightVariant(scene, object) {
  const diff = scene.differences.find((d) => d.objectId === object.id);
  if (!diff) return { color: object.color, size: object.size, accessory: null, hidden: false };
  switch (diff.mutation) {
    case 'recolor': case 'recolor2': return { color: diff.altColor, size: object.size, accessory: null, hidden: false };
    case 'vanish': return { color: object.color, size: object.size, accessory: null, hidden: true };
    case 'accessory': return { color: object.color, size: object.size, accessory: diff.accessory, hidden: false };
    case 'pattern': return { color: object.color, size: object.size, accessory: 'dots', hidden: false };
    case 'grow': return { color: object.color, size: object.size * 1.5, accessory: null, hidden: false };
    case 'shrink': return { color: object.color, size: object.size * 0.55, accessory: null, hidden: false };
    default: return { color: object.color, size: object.size, accessory: null, hidden: false };
  }
}

export function validateAllScenes() {
  const ids = new Set(); let total = 0;
  for (let i = 0; i < 72; i++) {
    const scene = generateScene(i);
    if (scene.differences.length !== DIFFS_PER_SCENE) throw new Error(`scene ${i + 1} diff count`);
    for (const d of scene.differences) {
      if (ids.has(d.id)) throw new Error(`duplicate ${d.id}`);
      ids.add(d.id); total++;
      if (d.x < 0 || d.x > PANEL.w || d.y < 0 || d.y > PANEL.h) throw new Error(`coord ${d.id}`);
      if (!scene.objects.some((o) => o.id === d.objectId)) throw new Error(`target ${d.id}`);
    }
  }
  return total;
}
