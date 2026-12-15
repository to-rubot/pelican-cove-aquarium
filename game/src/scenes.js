// The three rooms of Pelican Cove Aquarium after closing, described as data.
//
// Every object is drawn twice: once for the LEFT picture (the room as it
// should be) and once for the RIGHT picture (the room as the night left it).
// An object with an `alt` is one of the room's differences:
//   alt: { hide: true }   the object is gone on the right
//   alt: { only: true }   the object exists only on the right (set on the base)
//   alt: { ...props }     the named drawing props change on the right
// The hotspot for a difference defaults to the object's own position; a
// diff can override it with `hot: { x, y, r }` in panel coordinates
// (600 x 500). Positions were placed by hand so every difference is
// findable by eye but none of them shout.

export const SCENES = [
  {
    id: 'reef',
    name: 'Room 1 — The Big Reef Tank',
    sub: 'The reef the visitors left at closing time',
    bg: 'reef',
    objects: [
      { k: 'signBoard', x: 300, y: 50, text: 'CORAL REEF', alt: { text: 'CORAL BEEF' }, hot: { x: 300, y: 50, r: 50 } },
      { k: 'ray', x: 300, y: 96, s: 1.1, c: '#3d6e91' },
      { k: 'fish', x: 120, y: 120, s: 0.9, c: '#ffb340', c2: '#ff7847', dir: 1 },
      { k: 'fish', x: 180, y: 158, s: 1.15, c: '#ff8c42', c2: '#e85d3d', dir: 1, alt: { c: '#9b6bff', c2: '#6f3fd4' } },
      { k: 'fish', x: 452, y: 128, s: 0.85, c: '#4fc3f7', c2: '#2b7fb8', dir: -1 },
      { k: 'fish', x: 492, y: 176, s: 0.7, c: '#4fc3f7', c2: '#2b7fb8', dir: -1 },
      { k: 'angel', x: 84, y: 210, s: 1, c: '#f7e04f', c2: '#20303e' },
      { k: 'angel', x: 540, y: 236, s: 0.85, c: '#f2f2f2', c2: '#20303e' },
      { k: 'turtle', x: 356, y: 238, s: 1.05, c: '#5da85f', c2: '#3c7040' },
      { k: 'bubbles', x: 330, y: 128, n: 4, alt: { only: true }, hot: { x: 330, y: 118, r: 30 } },
      { k: 'bubbles', x: 96, y: 300, n: 3 },
      { k: 'bubbles', x: 512, y: 330, n: 2 },
      { k: 'seahorse', x: 520, y: 308, s: 1, c: '#f2a65a', dir: 1, alt: { dir: -1 } },
      { k: 'fish', x: 236, y: 286, s: 0.75, c: '#ff5d8f', c2: '#c93a6b', dir: 1 },
      { k: 'fish', x: 268, y: 312, s: 0.6, c: '#ff5d8f', c2: '#c93a6b', dir: 1 },
      { k: 'coralBranch', x: 60, y: 452, s: 1.1, c: '#ff6b81' },
      { k: 'coralBranch', x: 210, y: 462, s: 0.85, c: '#ff9f43' },
      { k: 'coralFan', x: 428, y: 448, s: 1, c: '#b388ff' },
      { k: 'anemone', x: 150, y: 462, s: 1, c: '#57e6a9' },
      { k: 'anemone', x: 330, y: 466, s: 0.8, c: '#ff7bac' },
      { k: 'kelp', x: 566, y: 398, s: 1, c: '#2e9e6b', alt: { s: 1.5 } },
      { k: 'kelp', x: 28, y: 410, s: 0.9, c: '#37b06f' },
      { k: 'chest', x: 96, y: 438, s: 1, c: '#eaf4ff', alt: { c: '#ff5252' }, hot: { x: 96, y: 424, r: 30 } },
      { k: 'starfish', x: 470, y: 458, s: 1, c: '#ffa726', alt: { hide: true } },
      { k: 'starfish', x: 262, y: 472, s: 0.75, c: '#ef5350' },
      { k: 'shell', x: 382, y: 474, s: 1, c: '#ffd9c0' },
      { k: 'shell', x: 548, y: 472, s: 0.8, c: '#f8bbd0' },
      { k: 'fish', x: 392, y: 330, s: 0.65, c: '#ffe082', c2: '#d4a017', dir: -1 },
    ],
  },
  {
    id: 'jelly',
    name: 'Room 2 — The Jellyfish Moon Hall',
    sub: 'Jellyfish drifting under a window full of night sky',
    bg: 'jellyhall',
    objects: [
      { k: 'moonDisc', x: 300, y: 148, s: 1, phase: 'full', alt: { phase: 'crescent' }, hot: { x: 300, y: 148, r: 56 } },
      { k: 'star', x: 96, y: 74, s: 1, c: '#ffe9a8' },
      { k: 'star', x: 500, y: 82, s: 1.25, c: '#ffe9a8', alt: { hide: true } },
      { k: 'star', x: 168, y: 196, s: 0.7, c: '#cfe8ff' },
      { k: 'star', x: 448, y: 210, s: 0.8, c: '#cfe8ff' },
      { k: 'star', x: 392, y: 60, s: 0.65, c: '#ffe9a8' },
      { k: 'jelly', x: 168, y: 168, s: 1.1, c: '#ff8fc7', alt: { c: '#54d8ff' } },
      { k: 'jelly', x: 428, y: 190, s: 0.95, c: '#b388ff' },
      { k: 'jelly', x: 318, y: 268, s: 0.8, c: '#ffd166' },
      { k: 'jelly', x: 118, y: 306, s: 0.62, c: '#7bf1c0', alt: { only: true }, hot: { x: 118, y: 306, r: 30 } },
      { k: 'jelly', x: 492, y: 316, s: 0.7, c: '#ff8fc7' },
      { k: 'jelly', x: 226, y: 330, s: 0.55, c: '#54d8ff' },
      { k: 'lantern', x: 58, y: 92, s: 1, c: '#ffb340', lit: true, alt: { lit: false } },
      { k: 'lantern', x: 542, y: 92, s: 1, c: '#ffb340', lit: true },
      { k: 'bench', x: 300, y: 438, s: 1.2, c: '#5b4632' },
      { k: 'cat', x: 428, y: 404, s: 1, c: '#3b4f74', alt: { hide: true } },
      { k: 'plantPot', x: 522, y: 436, s: 1, c: '#ffe082', alt: { c: '#ff4fd8' } },
      { k: 'plantPot', x: 78, y: 436, s: 0.9, c: '#7bf1c0' },
      { k: 'bubbles', x: 258, y: 380, n: 3 },
      { k: 'bubbles', x: 372, y: 356, n: 2 },
    ],
  },
  {
    id: 'penguins',
    name: 'Room 3 — The Penguin Night Pool',
    sub: 'Aurora over the pool, and the colony asleep — almost',
    bg: 'pengpool',
    objects: [
      { k: 'auroraBand', x: 300, y: 78, s: 1, c: '#43ffa2', alt: { c: '#c86bff' }, hot: { x: 300, y: 78, r: 84 } },
      { k: 'moonDisc', x: 84, y: 66, s: 0.55, phase: 'full' },
      { k: 'star', x: 470, y: 52, s: 0.9, c: '#ffe9a8' },
      { k: 'star', x: 540, y: 118, s: 0.7, c: '#cfe8ff' },
      { k: 'star', x: 210, y: 44, s: 0.65, c: '#ffe9a8' },
      { k: 'iceberg', x: 108, y: 268, s: 1.1, c: '#cfe9f7' },
      { k: 'iceberg', x: 486, y: 258, s: 0.9, c: '#bcdcf2' },
      { k: 'flag', x: 108, y: 196, s: 1, c: '#4fc3f7', text: 'S', alt: { c: '#ff8c42' }, hot: { x: 124, y: 188, r: 28 } },
      { k: 'igloo', x: 492, y: 318, s: 1, lit: true, alt: { lit: false }, hot: { x: 492, y: 330, r: 40 } },
      { k: 'penguin', x: 196, y: 330, s: 1.05, scarf: '#ff5252', alt: { scarf: '#43d17c' } },
      { k: 'penguin', x: 302, y: 344, s: 0.95, scarf: '#4fc3f7', mark: true, alt: { mark: false } },
      { k: 'penguin', x: 388, y: 326, s: 0.85, scarf: '#ffd166' },
      { k: 'chick', x: 424, y: 366, s: 1, alt: { only: true }, hot: { x: 424, y: 366, r: 28 } },
      { k: 'fishJump', x: 322, y: 398, s: 1, c: '#ffb340', alt: { hide: true } },
      { k: 'fish', x: 150, y: 428, s: 0.8, c: '#4fc3f7', c2: '#2b7fb8', dir: 1 },
      { k: 'fish', x: 452, y: 442, s: 0.7, c: '#ff5d8f', c2: '#c93a6b', dir: -1 },
      { k: 'bubbles', x: 240, y: 420, n: 3 },
      { k: 'shell', x: 64, y: 470, s: 0.9, c: '#ffd9c0' },
    ],
  },
];

/** The differences of a scene: its objects that carry an `alt`, in order. */
export function differencesOf(scene) {
  return scene.objects.filter((o) => o.alt);
}

/** Where a difference is spotted, in panel coordinates. */
export function hotspotOf(obj) {
  if (obj.hot) return obj.hot;
  return { x: obj.x, y: obj.y, r: 34 };
}
