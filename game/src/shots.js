// Starlight Cartographer — deterministic screenshot states.
// ?shot=start shows the title screen, ?shot=play a mid-survey flight with
// log entries, ?shot=scan a planet being scanned, ?shot=end the victory
// screen. Each state is built from the fixed seed, so renders are identical
// every time the same URL is opened.
import { CONFIG } from './config.js';
import { chartedCount } from './world.js';

function chartPlanet(game, name, oreFound) {
  const planet = game.world.planets.find((p) => p.name === name);
  if (!planet) return;
  planet.charted = true;
  game.ship.ore += oreFound;
  game.ship.credits += oreFound * 2;
  game.log.push(`✓ Charted ${planet.name} — ${planet.resource} +${oreFound} ore.`);
  game.log.push(`  “${planet.note}”`);
}

export function applyShotState(game, params) {
  const shot = params.get('shot') || 'start';
  game.frozenTime = 12.5;
  if (shot === 'start') {
    game.phase = 'title';
    game.ship.x = CONFIG.shipStartX;
    game.ship.y = CONFIG.shipStartY;
    game.log = ['Survey ship “Kestrel” ready at Haven Station.', 'Seven worlds await beyond the beacon.'];
    return 'start';
  }
  if (shot === 'play') {
    game.phase = 'playing';
    chartPlanet(game, 'Aurelia', 25);
    chartPlanet(game, 'Brine', 18);
    const cinder = game.world.planets.find((p) => p.name === 'Cinder');
    game.ship.x = cinder.x - cinder.radius - 60;
    game.ship.y = cinder.y + 30;
    game.ship.angle = 0.3;
    game.ship.fuel = 71;
    game.ship.vx = 40;
    game.elapsed = 187;
    game.log.push('Approaching Cinder — volcanic plains ahead.');
    game.log.push('Fuel 71% — Haven Station is one burn away.');
    return 'play';
  }
  if (shot === 'scan') {
    game.phase = 'playing';
    chartPlanet(game, 'Aurelia', 25);
    chartPlanet(game, 'Brine', 18);
    chartPlanet(game, 'Verdant', 20);
    const kessho = game.world.planets.find((p) => p.name === 'Kessho');
    game.ship.x = kessho.x - kessho.radius - 55;
    game.ship.y = kessho.y - 20;
    game.ship.angle = 0.1;
    game.ship.scanning = kessho.id;
    game.ship.scanProgress = 0.62;
    game.ship.fuel = 58;
    game.elapsed = 264;
    game.log.push('Scanning Kessho — crystal resonance rising…');
    return 'scan';
  }
  if (shot === 'end') {
    game.phase = 'won';
    for (const planet of game.world.planets) {
      if (!planet.charted) chartPlanet(game, planet.name, planet.ore);
    }
    game.ship.ore = 127;
    game.ship.credits = 294;
    game.ship.fuel = 44;
    game.ship.x = game.world.planets[0].x - 140;
    game.ship.y = game.world.planets[0].y + 60;
    game.elapsed = 487;
    game.log.push('★ Survey complete — all 7 worlds charted.');
    game.log.push(`  127 ore recovered · 294 credits earned.`);
    return 'end';
  }
  return null;
}

export function isShotMode(params) {
  return params.has('shot');
}

// Summary line used by the status element for screen readers.
export function shotSummary(game) {
  return `Starlight Cartographer: ${chartedCount(game.world)} of 7 worlds charted, ${game.ship.ore} ore, ${Math.round(game.ship.fuel)} percent fuel.`;
}
