// Starlight Cartographer — deterministic seeded random numbers.
// A mulberry32 generator: every star, planet and drifting rock in the game
// comes from one fixed seed, so two runs of the game render identically.
export function createSeededRandom(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick an integer in [min, max] from a seeded generator.
export function randomInt(random, min, max) {
  return min + Math.floor(random() * (max - min + 1));
}

// Pick one item from an array using a seeded generator.
export function randomChoice(random, items) {
  return items[Math.floor(random() * items.length)];
}
