// Starlight Cartographer — the star map: planets, the home station,
// the background starfield and the drifting asteroid rocks.
// Everything is placed once from the fixed seed in config.js, so the map
// never changes between runs.
import { CONFIG } from './config.js';
import { createSeededRandom, randomChoice, randomInt } from './rng.js';

// The seven worlds worth reaching. Each has its own colour, size, resource
// and a short survey note the log prints when the ship charts it.
export const PLANET_DEFS = [
  { name: 'Aurelia', colour: '#f59e0b', radius: 46, resource: 'Solar Ore', ore: 25, note: 'Crystalline dunes glow under a double sunrise.' },
  { name: 'Brine', colour: '#38bdf8', radius: 38, resource: 'Ice Water', ore: 18, note: 'Frozen seas hide warm vents rich in minerals.' },
  { name: 'Cinder', colour: '#ef4444', radius: 42, resource: 'Magma Ore', ore: 22, note: 'Volcanic plains vent rivers of molten rock.' },
  { name: 'Verdant', colour: '#4ade80', radius: 50, resource: 'Bio Spores', ore: 20, note: 'Bioluminescent forests sing in the wind.' },
  { name: 'Kessho', colour: '#c084fc', radius: 34, resource: 'Shard Crystal', ore: 16, note: 'Floating crystal shards hum a low chord.' },
  { name: 'Dune Mar', colour: '#d97706', radius: 44, resource: 'Sand Glass', ore: 14, note: 'Glass deserts remember an ancient ocean.' },
  { name: 'Nyx', colour: '#94a3b8', radius: 30, resource: 'Dark Ice', ore: 12, note: 'A silent moon of black ice at the map edge.' },
];

export function buildWorld() {
  const random = createSeededRandom(CONFIG.seed);
  const planets = PLANET_DEFS.map((def, index) => {
    const angle = (index / PLANET_DEFS.length) * Math.PI * 2 + random() * 0.5;
    const distance = 380 + index * 95 + random() * 60;
    const x = CONFIG.worldWidth / 2 + Math.cos(angle) * distance;
    const y = CONFIG.worldHeight / 2 + Math.sin(angle) * distance * 0.72;
    return {
      ...def,
      id: index,
      x: Math.max(120, Math.min(CONFIG.worldWidth - 120, x)),
      y: Math.max(120, Math.min(CONFIG.worldHeight - 120, y)),
      charted: false,
      scannedAt: 0,
      ring: random() > 0.55,
      moons: randomInt(random, 0, 2),
    };
  });

  const station = {
    name: 'Haven Station',
    x: CONFIG.shipStartX,
    y: CONFIG.shipStartY - 260,
    radius: CONFIG.stationRadius,
  };

  const stars = [];
  for (let i = 0; i < 420; i++) {
    stars.push({
      x: random() * CONFIG.worldWidth,
      y: random() * CONFIG.worldHeight,
      size: 0.6 + random() * 1.8,
      twinkle: random() * Math.PI * 2,
      colour: randomChoice(random, ['#ffffff', '#cfe4ff', '#ffe9b8', '#ffb4b4']),
    });
  }

  const nebulae = [];
  for (let i = 0; i < 9; i++) {
    nebulae.push({
      x: random() * CONFIG.worldWidth,
      y: random() * CONFIG.worldHeight,
      radius: 180 + random() * 260,
      colour: randomChoice(random, ['#1b2a5e', '#3b1d5a', '#123f3a', '#4a1e3f']),
    });
  }

  const asteroids = [];
  for (let i = 0; i < 26; i++) {
    asteroids.push({
      x: 100 + random() * (CONFIG.worldWidth - 200),
      y: 100 + random() * (CONFIG.worldHeight - 200),
      radius: 8 + random() * 16,
      spin: random() * Math.PI * 2,
    });
  }

  return { planets, station, stars, nebulae, asteroids };
}

// Distance between two points on the map.
export function distanceBetween(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

// The nearest planet within scan range of a point, or null.
export function nearestPlanetInRange(world, x, y) {
  let best = null;
  let bestDistance = CONFIG.scanRadius;
  for (const planet of world.planets) {
    const d = distanceBetween(x, y, planet.x, planet.y) - planet.radius;
    if (d < bestDistance) {
      bestDistance = d;
      best = planet;
    }
  }
  return best;
}

// How many planets have been charted so far.
export function chartedCount(world) {
  return world.planets.filter((planet) => planet.charted).length;
}
