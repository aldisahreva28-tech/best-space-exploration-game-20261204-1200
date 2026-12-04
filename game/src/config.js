// Starlight Cartographer — configuration for the whole game.
// One place for every number the other modules tune against: world size,
// ship handling, fuel economy, scan rules and the win target.
export const CONFIG = {
  worldWidth: 2600,
  worldHeight: 1800,
  seed: 20261204,
  shipStartX: 1300,
  shipStartY: 900,
  shipRadius: 14,
  thrustAccel: 260,
  turnSpeed: 3.4,
  drag: 0.55,
  maxSpeed: 320,
  fuelMax: 100,
  fuelBurnPerSecond: 1.6,
  fuelBurnThrust: 2.4,
  scanRadius: 110,
  scanSeconds: 2.2,
  oreTarget: 120,
  planetCount: 7,
  stationRadius: 60,
  stationRefuelRate: 45,
  startCredits: 40,
  tickSeconds: 1 / 60,
};

// Colours used across the canvas, kept in one place so the palette stays
// coherent between the star map, the HUD and the log panel.
export const PALETTE = {
  deepSpace: '#070b1d',
  nebulaA: '#1b2a5e',
  nebulaB: '#3b1d5a',
  hudPanel: 'rgba(8, 14, 34, 0.82)',
  hudBorder: '#3d5a99',
  hudText: '#dfe9ff',
  hudDim: '#8fa3cc',
  fuelGood: '#4ade80',
  fuelLow: '#f87171',
  oreGold: '#fbbf24',
  creditCyan: '#22d3ee',
  shipHull: '#e8eefc',
  shipAccent: '#f97316',
  logText: '#c7d6f5',
  titleGold: '#ffd166',
};
