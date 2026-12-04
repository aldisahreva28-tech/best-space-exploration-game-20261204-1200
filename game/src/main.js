// Starlight Cartographer — game boot and main loop.
// Owns the game state, wires input/audio/render together, runs the survey
// rules (scan to chart, ore target, fuel-out loss) and keeps the loop at
// real time while screenshot states freeze it for reproducible renders.
import { CONFIG } from './config.js';
import { buildWorld, chartedCount, nearestPlanetInRange } from './world.js';
import { createShip, updateShip, refuelAtStation, advanceScan } from './ship.js';
import { createInput, attachInput } from './input.js';
import { createAudio, playScanComplete, playVictory, playAlarm } from './audio.js';
import { renderGame, cameraFor } from './render.js';
import { applyShotState, isShotMode, shotSummary } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

export function createGame() {
  return {
    world: buildWorld(),
    ship: createShip(),
    input: createInput(),
    audio: createAudio(),
    phase: 'title',
    log: ['Survey ship “Kestrel” ready at Haven Station.', 'Seven worlds await beyond the beacon.'],
    elapsed: 0,
    time: 0,
    frozenTime: null,
    lowFuelWarned: false,
    victoryPlayed: false,
  };
}

export function addLog(game, line) {
  game.log.push(line);
  if (game.log.length > 40) game.log.splice(0, game.log.length - 40);
  statusEl.textContent = shotSummary(game);
}

export function restartGame(game) {
  const fresh = createGame();
  Object.assign(game, fresh, { phase: 'playing' });
  addLog(game, 'Relaunched from Haven Station — tanks full, charts blank.');
}

function checkWin(game) {
  if (game.phase !== 'playing') return;
  if (chartedCount(game.world) === CONFIG.planetCount && game.ship.ore >= CONFIG.oreTarget) {
    game.phase = 'won';
    addLog(game, '★ SURVEY COMPLETE — all worlds charted, ore target met.');
    if (!game.victoryPlayed) {
      playVictory(game.audio);
      game.victoryPlayed = true;
    }
  }
}

function updateGame(game, dt) {
  if (game.phase !== 'playing') return;
  game.elapsed += dt;
  const ship = game.ship;
  updateShip(ship, game.input, dt);
  const docked = refuelAtStation(ship, game.world.station, dt);
  if (docked && ship.fuel >= CONFIG.fuelMax - 0.5) {
    addLog(game, 'Tanks full at Haven Station.');
  }
  if (ship.fuel < 20 && !game.lowFuelWarned) {
    game.lowFuelWarned = true;
    playAlarm(game.audio);
    addLog(game, '⚠ FUEL LOW — return to Haven Station to refuel.');
  }
  if (ship.fuel > 30) game.lowFuelWarned = false;

  const planet = nearestPlanetInRange(game.world, ship.x, ship.y);
  if (game.input.scanHeld && planet && !planet.charted) {
    const done = advanceScan(ship, planet, dt);
    if (done) {
      planet.charted = true;
      ship.ore += planet.ore;
      ship.credits += planet.ore * 2 + 10;
      playScanComplete(game.audio);
      addLog(game, `✓ Charted ${planet.name} — ${planet.resource} +${planet.ore} ore.`);
      addLog(game, `  “${planet.note}”`);
    }
  } else if (ship.scanning !== null) {
    ship.scanning = null;
    ship.scanProgress = 0;
  }
  if (ship.stranded) {
    game.phase = 'lost';
    addLog(game, 'Ship stranded — out of fuel, drifting cold.');
  }
  checkWin(game);
}

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function screenToWorld(game, screenX, screenY) {
  const camera = cameraFor(game.ship, canvas.width, canvas.height);
  return { x: screenX + camera.x, y: screenY + camera.y };
}

function startGame() {
  const game = createGame();
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  const params = new URLSearchParams(window.location.search);
  const shot = isShotMode(params) ? applyShotState(game, params) : null;

  attachInput(game.input, canvas, (sx, sy) => screenToWorld(game, sx, sy), {
    onPause: () => {
      if (game.phase === 'playing') game.phase = 'paused';
      else if (game.phase === 'paused') game.phase = 'playing';
    },
    onRestart: () => restartGame(game),
    onMute: () => {
      game.audio.enabled = !game.audio.enabled;
      addLog(game, game.audio.enabled ? 'Sound on.' : 'Sound muted.');
    },
    onConfirm: () => {
      if (game.phase === 'title') {
        game.phase = 'playing';
        addLog(game, 'Launch! Burn toward the nearest beacon.');
      }
    },
    onClick: () => {
      if (game.phase === 'title') game.phase = 'playing';
    },
  });

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (shot === null) {
      game.time += dt;
      updateGame(game, dt);
    } else {
      game.time = game.frozenTime;
    }
    renderGame(ctx, game, game.time);
    requestAnimationFrame(frame);
  }
  statusEl.textContent = shotSummary(game);
  requestAnimationFrame(frame);
  return game;
}

startGame();
