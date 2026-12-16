// Six worlds, twelve scenes each. A world owns its palette, its skyline
// silhouette and the cast of objects that can hide a difference.
export const WORLDS = [
  {
    id: 'sakura', name: 'Sakura Garden', sky: ['#ffe3ee', '#fff3e2'], far: '#f4b8cf', ground: '#bfe6c8',
    groundDark: '#93cf9f', accent: '#ff7fae', kinds: ['tree', 'mochi', 'flower', 'lantern', 'mushroom', 'cat', 'gift', 'balloon'],
    palette: ['#ff8fb5', '#ffb3c9', '#ffd166', '#8fd6a4', '#fff6f1', '#c39bd3'],
  },
  {
    id: 'harbor', name: 'Lantern Harbor', sky: ['#2e3a67', '#f7a072'], far: '#46538c', ground: '#3d6e8f',
    groundDark: '#2f5878', accent: '#ffc857', kinds: ['lantern', 'boat', 'house', 'mochi', 'star', 'cat', 'gift', 'flower'],
    palette: ['#ffc857', '#ff8c69', '#ffe8c2', '#7fd1d9', '#ff7fae', '#f4f1de'],
  },
  {
    id: 'bakery', name: 'Mochi Bakery', sky: ['#fff1dc', '#ffd9c0'], far: '#f2c29b', ground: '#e8b48c',
    groundDark: '#d69a6d', accent: '#e84e86', kinds: ['cupcake', 'mochi', 'teapot', 'gift', 'cat', 'flower', 'balloon', 'book'],
    palette: ['#ff8fb5', '#ffd166', '#a8e6cf', '#fff6f1', '#c39bd3', '#ff9f68'],
  },
  {
    id: 'observatory', name: 'Star Observatory', sky: ['#1d2447', '#5b4b8a'], far: '#39406e', ground: '#4a4e7d',
    groundDark: '#383c63', accent: '#ffe29a', kinds: ['star', 'planet', 'telescope', 'mochi', 'lantern', 'cat', 'book', 'gift'],
    palette: ['#ffe29a', '#a8c8ff', '#ffb3c9', '#b8f1d4', '#fff6f1', '#c39bd3'],
  },
  {
    id: 'reef', name: 'Coral Reef', sky: ['#7fd8e8', '#c8f4e8'], far: '#5bb8cf', ground: '#f7e3b0',
    groundDark: '#eccd8a', accent: '#ff8c69', kinds: ['fish', 'coral', 'shell', 'mochi', 'star', 'flower', 'gift', 'cat'],
    palette: ['#ff8c69', '#ffd166', '#ff7fae', '#7fe3c3', '#fff6f1', '#8ecae6'],
  },
  {
    id: 'snow', name: 'Snow Village', sky: ['#cfe8ff', '#fff6f1'], far: '#a8c8e8', ground: '#ffffff',
    groundDark: '#dceefc', accent: '#e84e86', kinds: ['pine', 'snowman', 'house', 'lantern', 'mochi', 'gift', 'cat', 'star'],
    palette: ['#e84e86', '#ffc857', '#7fb069', '#ffffff', '#8ecae6', '#ff8fb5'],
  },
];
export function worldOfScene(sceneIndex) { return WORLDS[Math.floor(sceneIndex / 12)]; }
export function sceneName(sceneIndex) {
  const world = worldOfScene(sceneIndex);
  return `${world.name} ${(sceneIndex % 12) + 1}`;
}
