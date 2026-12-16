// The six cases of the Mochi Detective Agency: one per world, three
// suspects each. Every difference a player finds becomes an evidence card
// whose clue names one trait of the scene's culprit (preset, never random):
// a colour smear, a left-behind mark, or a habit trace. Suspects carry
// distinct trait values, so matching evidence cards against the suspect
// board is how the player deduces whom to accuse.
export const CASES = [
  {
    title: 'Who Stole the First Blossom?', place: 'Sakura Garden',
    suspects: [
      { name: 'Hana the Cat', kind: 'cat', color: { name: 'pink', hex: '#ff8fb5' }, mark: 'bow', markLabel: 'pink bow', habit: 'collects petals', habitClue: 'petals gathered in a neat pile' },
      { name: 'Poko the Mochi', kind: 'mochi', color: { name: 'mint', hex: '#8fd6a4' }, mark: 'star', markLabel: 'gold star pin', habit: 'naps anywhere', habitClue: 'a warm nap hollow pressed flat' },
      { name: 'Riri the Mushroom', kind: 'mushroom', color: { name: 'lilac', hex: '#c39bd3' }, mark: 'dots', markLabel: 'white dots', habit: 'hums to flowers', habitClue: 'a faint humming trail in the dew' },
    ],
  },
  {
    title: 'Who Dimmed the Harbor Lantern?', place: 'Lantern Harbor',
    suspects: [
      { name: 'Umi the Cat', kind: 'cat', color: { name: 'sea-blue', hex: '#7fd1d9' }, mark: 'stripe', markLabel: 'white stripe', habit: 'sails at dusk', habitClue: 'wet pawprints toward the boats' },
      { name: 'Aka the Lantern', kind: 'lantern', color: { name: 'coral', hex: '#ff8c69' }, mark: 'dots', markLabel: 'white dots', habit: 'glows when shy', habitClue: 'a shy warm glow still fading' },
      { name: 'Sora the Mochi', kind: 'mochi', color: { name: 'gold', hex: '#ffc857' }, mark: 'bow', markLabel: 'pink bow', habit: 'collects shells', habitClue: 'shells lined up by size' },
    ],
  },
  {
    title: 'Who Ate the Cake?', place: 'Mochi Bakery',
    suspects: [
      { name: 'Mimi the Cat', kind: 'cat', color: { name: 'pink', hex: '#ff8fb5' }, mark: 'bow', markLabel: 'pink bow', habit: 'licks frosting', habitClue: 'frosting licked clean' },
      { name: 'Choco the Mochi', kind: 'mochi', color: { name: 'lilac', hex: '#c39bd3' }, mark: 'dots', markLabel: 'white dots', habit: 'hides in teapots', habitClue: 'a teapot still warm from hiding' },
      { name: 'Pudding the Cupcake', kind: 'cupcake', color: { name: 'honey', hex: '#ffd166' }, mark: 'star', markLabel: 'gold star pin', habit: 'sprinkles everywhere', habitClue: 'sprinkles scattered in a trail' },
    ],
  },
  {
    title: 'Who Moved the North Star?', place: 'Star Observatory',
    suspects: [
      { name: 'Luna the Cat', kind: 'cat', color: { name: 'moon-blue', hex: '#a8c8ff' }, mark: 'star', markLabel: 'gold star pin', habit: 'charts comets', habitClue: 'comet charts folded to one page' },
      { name: 'Hoshi the Mochi', kind: 'mochi', color: { name: 'star-gold', hex: '#ffe29a' }, mark: 'stripe', markLabel: 'white stripe', habit: 'sleeps by day', habitClue: 'a pillow left by the telescope' },
      { name: 'Nova the Planet', kind: 'planet', color: { name: 'rose', hex: '#ffb3c9' }, mark: 'bow', markLabel: 'pink bow', habit: 'rings when happy', habitClue: 'a soft ringing still in the air' },
    ],
  },
  {
    title: 'Who Took the Pearl?', place: 'Coral Reef',
    suspects: [
      { name: 'Kai the Fish', kind: 'fish', color: { name: 'coral', hex: '#ff8c69' }, mark: 'stripe', markLabel: 'white stripe', habit: 'blows bubbles', habitClue: 'a trail of bubbles rising' },
      { name: 'Sango the Coral', kind: 'coral', color: { name: 'pink', hex: '#ff7fae' }, mark: 'dots', markLabel: 'white dots', habit: 'grows toward music', habitClue: 'coral tips bent toward a song' },
      { name: 'Shio the Cat', kind: 'cat', color: { name: 'sky', hex: '#8ecae6' }, mark: 'bow', markLabel: 'pink bow', habit: 'chases reflections', habitClue: 'splash marks chasing a reflection' },
    ],
  },
  {
    title: "Who Melted the Snowman's Nose?", place: 'Snow Village',
    suspects: [
      { name: 'Yuki the Snowman', kind: 'snowman', color: { name: 'berry', hex: '#e84e86' }, mark: 'stripe', markLabel: 'white stripe', habit: 'stands very still', habitClue: 'perfectly still prints in the snow' },
      { name: 'Fuyu the Cat', kind: 'cat', color: { name: 'ice-blue', hex: '#8ecae6' }, mark: 'bow', markLabel: 'pink bow', habit: 'wears warm scarves', habitClue: 'scarf fibres caught on a twig' },
      { name: 'Momo the Mochi', kind: 'mochi', color: { name: 'pink', hex: '#ff8fb5' }, mark: 'star', markLabel: 'gold star pin', habit: 'rolls downhill', habitClue: 'a round rolling track in the snow' },
    ],
  },
];

export function caseOfScene(sceneIndex) { return CASES[Math.floor(sceneIndex / 12)]; }
export function caseNumber(sceneIndex) { return Math.floor(sceneIndex / 12) + 1; }
// The culprit is preset per scene and rotates through the trio, so every
// scene is a fresh deduction with the same three suspects.
export function culpritIndex(sceneIndex) { return sceneIndex % 3; }
export function culpritOfScene(sceneIndex) {
  return caseOfScene(sceneIndex).suspects[culpritIndex(sceneIndex)];
}

const CLUE_CYCLE = ['color', 'mark', 'habit', 'color', 'mark', 'habit', 'signature'];
const MUTATION_VERB = {
  recolor: 'changed colour', recolor2: 'changed colour', vanish: 'vanished',
  accessory: 'gained a mark', grow: 'grew bigger', pattern: 'gained spots', shrink: 'shrank',
};

// Turn one found difference into an evidence card. `order` is the
// difference's index in the scene, so the seven cards always cover
// colour, mark, habit twice each plus one signature print.
export function evidenceFor(scene, diff, order) {
  const culprit = culpritOfScene(scene.index);
  const obj = scene.objects.find((o) => o.id === diff.objectId);
  const kind = obj ? obj.kind : 'clue';
  const verb = MUTATION_VERB[diff.mutation] || 'changed';
  const type = CLUE_CYCLE[order % CLUE_CYCLE.length];
  let trait, text;
  if (type === 'color') {
    trait = culprit.color.name;
    text = `The ${kind} ${verb} → ${trait} smear`;
  } else if (type === 'mark') {
    trait = culprit.markLabel;
    text = `The ${kind} ${verb} → ${trait}`;
  } else if (type === 'habit') {
    trait = culprit.habit;
    text = `The ${kind} ${verb} → ${trait}`;
  } else {
    trait = culprit.name;
    text = `The ${kind} ${verb} → ${culprit.name.split(' ')[0]} prints`;
  }
  return { diffId: diff.id, type, trait, text, order };
}

// How many revealed evidence cards match each suspect's traits.
export function suspectMatches(sceneIndex, evidence) {
  const suspects = caseOfScene(sceneIndex).suspects;
  return suspects.map((s) => evidence.filter((e) =>
    (e.type === 'color' && e.trait === s.color.name) ||
    (e.type === 'mark' && e.trait === s.markLabel) ||
    (e.type === 'habit' && e.trait === s.habit) ||
    (e.type === 'signature' && e.trait === s.name)).length);
}
