// Starlight Cartographer — all canvas drawing: the star map, the ship,
// the HUD (fuel, ore, credits, charted count), the discovery log panel,
// the minimap, and the title / victory / stranded screens.
import { CONFIG, PALETTE } from './config.js';
import { chartedCount } from './world.js';

// Camera follows the ship, clamped to the world edges.
export function cameraFor(ship, viewWidth, viewHeight) {
  return {
    x: Math.max(0, Math.min(CONFIG.worldWidth - viewWidth, ship.x - viewWidth / 2)),
    y: Math.max(0, Math.min(CONFIG.worldHeight - viewHeight, ship.y - viewHeight / 2)),
  };
}

function drawNebulae(ctx, world, camera) {
  for (const nebula of world.nebulae) {
    const sx = nebula.x - camera.x;
    const sy = nebula.y - camera.y;
    if (sx < -nebula.radius || sx > ctx.canvas.width + nebula.radius) continue;
    const gradient = ctx.createRadialGradient(sx, sy, 0, sx, sy, nebula.radius);
    gradient.addColorStop(0, nebula.colour + '55');
    gradient.addColorStop(1, nebula.colour + '00');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(sx, sy, nebula.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawStars(ctx, world, camera, time) {
  for (const star of world.stars) {
    const sx = star.x - camera.x;
    const sy = star.y - camera.y;
    if (sx < -4 || sx > ctx.canvas.width + 4 || sy < -4 || sy > ctx.canvas.height + 4) continue;
    const twinkle = 0.55 + 0.45 * Math.sin(time * 1.4 + star.twinkle);
    ctx.globalAlpha = twinkle;
    ctx.fillStyle = star.colour;
    ctx.fillRect(sx, sy, star.size, star.size);
  }
  ctx.globalAlpha = 1;
}

function drawPlanets(ctx, world, camera, ship) {
  for (const planet of world.planets) {
    const sx = planet.x - camera.x;
    const sy = planet.y - camera.y;
    if (sx < -160 || sx > ctx.canvas.width + 160 || sy < -160 || sy > ctx.canvas.height + 160) continue;
    if (planet.ring) {
      ctx.strokeStyle = 'rgba(220, 230, 255, 0.45)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(sx, sy, planet.radius * 1.7, planet.radius * 0.5, -0.4, 0, Math.PI * 2);
      ctx.stroke();
    }
    const gradient = ctx.createRadialGradient(
      sx - planet.radius * 0.35, sy - planet.radius * 0.35, planet.radius * 0.1,
      sx, sy, planet.radius,
    );
    gradient.addColorStop(0, planet.colour);
    gradient.addColorStop(1, '#0a0f24');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(sx, sy, planet.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = planet.charted ? '#4ade80' : 'rgba(223, 233, 255, 0.5)';
    ctx.lineWidth = planet.charted ? 3 : 1.5;
    ctx.stroke();
    // Surface shading bands so each world reads as a place.
    ctx.save();
    ctx.beginPath();
    ctx.arc(sx, sy, planet.radius, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.fillRect(sx - planet.radius, sy + planet.radius * 0.25, planet.radius * 2, planet.radius);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.beginPath();
    ctx.ellipse(sx - planet.radius * 0.3, sy - planet.radius * 0.45, planet.radius * 0.55, planet.radius * 0.22, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    for (let m = 0; m < planet.moons; m++) {
      const moonAngle = m * 2.1 + 0.6;
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(sx + Math.cos(moonAngle) * (planet.radius + 22), sy + Math.sin(moonAngle) * (planet.radius + 22), 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(planet.name, sx, sy + planet.radius + 22);
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillStyle = planet.charted ? '#4ade80' : '#8fa3cc';
    ctx.fillText(planet.charted ? `✓ ${planet.resource} charted` : `${planet.resource} — fly close, hold E`, sx, sy + planet.radius + 40);
    const near = Math.hypot(ship.x - planet.x, ship.y - planet.y) - planet.radius;
    if (near < CONFIG.scanRadius && !planet.charted) {
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.8)';
      ctx.setLineDash([8, 6]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx, sy, planet.radius + 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
}

function drawStation(ctx, world, camera, time) {
  const sx = world.station.x - camera.x;
  const sy = world.station.y - camera.y;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(Math.sin(time * 0.4) * 0.08);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(-34, -8, 68, 16);
  ctx.fillStyle = '#22d3ee';
  ctx.fillRect(-46, -4, 12, 8);
  ctx.fillRect(34, -4, 12, 8);
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HAVEN STATION', sx, sy - 52);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = '#22d3ee';
  ctx.fillText('Dock here to refuel — free', sx, sy - 34);
}

function drawAsteroids(ctx, world, camera) {
  ctx.fillStyle = '#7c6f5d';
  for (const rock of world.asteroids) {
    const sx = rock.x - camera.x;
    const sy = rock.y - camera.y;
    if (sx < -30 || sx > ctx.canvas.width + 30 || sy < -30 || sy > ctx.canvas.height + 30) continue;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(rock.spin);
    ctx.beginPath();
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const r = rock.radius * (0.75 + ((i * 37) % 10) / 40);
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawShip(ctx, ship, camera) {
  const sx = ship.x - camera.x;
  const sy = ship.y - camera.y;
  if (ship.thrusting) {
    const flame = 16 + Math.random() * 10;
    const gradient = ctx.createLinearGradient(sx, sy, sx - Math.cos(ship.angle) * flame, sy - Math.sin(ship.angle) * flame);
    gradient.addColorStop(0, '#fde68a');
    gradient.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.moveTo(sx - Math.cos(ship.angle + 0.35) * 12, sy - Math.sin(ship.angle + 0.35) * 12);
    ctx.lineTo(sx - Math.cos(ship.angle) * (14 + flame), sy - Math.sin(ship.angle) * (14 + flame));
    ctx.lineTo(sx - Math.cos(ship.angle - 0.35) * 12, sy - Math.sin(ship.angle - 0.35) * 12);
    ctx.closePath();
    ctx.fill();
  }
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(ship.angle);
  ctx.fillStyle = PALETTE.shipHull;
  ctx.beginPath();
  ctx.moveTo(18, 0);
  ctx.lineTo(-10, 10);
  ctx.lineTo(-6, 0);
  ctx.lineTo(-10, -10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.shipAccent;
  ctx.fillRect(-6, -3, 8, 6);
  ctx.fillStyle = '#22d3ee';
  ctx.beginPath();
  ctx.arc(6, 0, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (ship.scanning !== null) {
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(sx, sy, 30, -Math.PI / 2, -Math.PI / 2 + ship.scanProgress * Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SCANNING…', sx, sy - 38);
  }
}

function drawHud(ctx, game) {
  const { ship, world, elapsed } = game;
  const width = ctx.canvas.width;
  ctx.fillStyle = PALETTE.hudPanel;
  ctx.fillRect(0, 0, width, 58);
  ctx.strokeStyle = PALETTE.hudBorder;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 58.5);
  ctx.lineTo(width, 58.5);
  ctx.stroke();

  ctx.fillStyle = PALETTE.titleGold;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('✦ STARLIGHT CARTOGRAPHER', 16, 26);
  ctx.fillStyle = PALETTE.hudDim;
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('Chart all 7 worlds · collect 120 ore · refuel at Haven Station', 16, 46);

  const fuelWidth = 150;
  const fuelX = width - 560;
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(fuelX, 14, fuelWidth, 16);
  ctx.fillStyle = ship.fuel > 25 ? PALETTE.fuelGood : PALETTE.fuelLow;
  ctx.fillRect(fuelX, 14, fuelWidth * (ship.fuel / CONFIG.fuelMax), 16);
  ctx.strokeStyle = PALETTE.hudBorder;
  ctx.strokeRect(fuelX, 14, fuelWidth, 16);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText(`FUEL ${Math.round(ship.fuel)}%`, fuelX, 46);

  ctx.fillStyle = PALETTE.oreGold;
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText(`◆ ORE ${ship.ore}/${CONFIG.oreTarget}`, fuelX + 180, 28);
  ctx.fillStyle = PALETTE.creditCyan;
  ctx.fillText(`⬡ ${ship.credits} CR`, fuelX + 180, 48);
  ctx.fillStyle = PALETTE.hudText;
  ctx.fillText(`◉ ${chartedCount(world)}/7 charted`, fuelX + 330, 28);
  const minutes = Math.floor(elapsed / 60);
  const seconds = Math.floor(elapsed % 60).toString().padStart(2, '0');
  ctx.fillStyle = PALETTE.hudDim;
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(`⏱ ${minutes}:${seconds}`, fuelX + 330, 48);
}

function drawLogPanel(ctx, game) {
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  const panelWidth = 360;
  const panelHeight = Math.min(190, game.log.length * 20 + 44);
  const x = 16;
  const y = height - panelHeight - 16;
  ctx.fillStyle = PALETTE.hudPanel;
  ctx.fillRect(x, y, panelWidth, panelHeight);
  ctx.strokeStyle = PALETTE.hudBorder;
  ctx.strokeRect(x, y, panelWidth, panelHeight);
  ctx.fillStyle = PALETTE.titleGold;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('📡 DISCOVERY LOG', x + 12, y + 20);
  ctx.font = '12.5px system-ui, sans-serif';
  const entries = game.log.slice(-6);
  entries.forEach((entry, i) => {
    ctx.fillStyle = PALETTE.logText;
    ctx.fillText(entry, x + 12, y + 42 + i * 20, panelWidth - 24);
  });
  if (game.log.length === 0) {
    ctx.fillStyle = PALETTE.hudDim;
    ctx.fillText('No discoveries yet — fly to a planet and hold E.', x + 12, y + 42);
  }
}

function drawMinimap(ctx, game) {
  const width = ctx.canvas.width;
  const mapWidth = 190;
  const mapHeight = 132;
  const x = width - mapWidth - 16;
  const y = ctx.canvas.height - mapHeight - 16;
  ctx.fillStyle = PALETTE.hudPanel;
  ctx.fillRect(x, y, mapWidth, mapHeight);
  ctx.strokeStyle = PALETTE.hudBorder;
  ctx.strokeRect(x, y, mapWidth, mapHeight);
  const scaleX = mapWidth / CONFIG.worldWidth;
  const scaleY = mapHeight / CONFIG.worldHeight;
  for (const planet of game.world.planets) {
    ctx.fillStyle = planet.charted ? '#4ade80' : planet.colour;
    ctx.beginPath();
    ctx.arc(x + planet.x * scaleX, y + planet.y * scaleY, planet.charted ? 5 : 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#22d3ee';
  ctx.fillRect(x + game.world.station.x * scaleX - 3, y + game.world.station.y * scaleY - 3, 6, 6);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x + game.ship.x * scaleX, y + game.ship.y * scaleY, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x + game.ship.x * scaleX, y + game.ship.y * scaleY, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.hudDim;
  ctx.font = '11px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('STAR MAP', x + 6, y + 14);
}

function drawHintBar(ctx, game) {
  ctx.fillStyle = 'rgba(8, 14, 34, 0.7)';
  const text = game.phase === 'playing'
    ? 'WASD / ←↑→↓ thrust & steer · Click map to set course · Hold E near a planet to scan · Space pause · R restart'
    : '';
  if (!text) return;
  ctx.font = '12.5px system-ui, sans-serif';
  const textWidth = ctx.measureText(text).width;
  const x = (ctx.canvas.width - textWidth) / 2 - 10;
  ctx.fillRect(x, 66, textWidth + 20, 24);
  ctx.fillStyle = PALETTE.hudDim;
  ctx.textAlign = 'left';
  ctx.fillText(text, x + 10, 83);
}

function drawOverlay(ctx, game) {
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  ctx.fillStyle = 'rgba(4, 7, 18, 0.72)';
  ctx.fillRect(0, 0, width, height);
  ctx.textAlign = 'center';
  if (game.phase === 'title') {
    ctx.fillStyle = PALETTE.titleGold;
    ctx.font = 'bold 52px system-ui, sans-serif';
    ctx.fillText('✦ STARLIGHT', width / 2, height / 2 - 120);
    ctx.fillText('CARTOGRAPHER', width / 2, height / 2 - 62);
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = '19px system-ui, sans-serif';
    ctx.fillText('Chart seven unmapped worlds. Bring home 120 ore. Do not run dry.', width / 2, height / 2 - 12);
    ctx.fillStyle = PALETTE.hudDim;
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText('WASD / arrows to fly · Click the map to set a course · Hold E near a planet to scan', width / 2, height / 2 + 24);
    ctx.fillText('Dock at Haven Station to refuel · Fuel is life: plan every burn', width / 2, height / 2 + 48);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.fillText('— Press ENTER or click to launch —', width / 2, height / 2 + 100);
  } else if (game.phase === 'won') {
    ctx.fillStyle = '#4ade80';
    ctx.font = 'bold 48px system-ui, sans-serif';
    ctx.fillText('★ SURVEY COMPLETE ★', width / 2, height / 2 - 60);
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText(`All 7 worlds charted · ${game.ship.ore} ore recovered · ${game.ship.credits} credits earned`, width / 2, height / 2 - 8);
    ctx.fillStyle = PALETTE.hudDim;
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText(`Survey time ${Math.floor(game.elapsed / 60)}:${Math.floor(game.elapsed % 60).toString().padStart(2, '0')} — press R to fly again`, width / 2, height / 2 + 32);
  } else if (game.phase === 'lost') {
    ctx.fillStyle = PALETTE.fuelLow;
    ctx.font = 'bold 48px system-ui, sans-serif';
    ctx.fillText('OUT OF FUEL', width / 2, height / 2 - 60);
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText(`Drifting cold among the stars — ${chartedCount(game.world)}/7 worlds charted, ${game.ship.ore} ore aboard.`, width / 2, height / 2 - 8);
    ctx.fillStyle = PALETTE.hudDim;
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText('Press R to relaunch from Haven Station', width / 2, height / 2 + 32);
  } else if (game.phase === 'paused') {
    ctx.fillStyle = PALETTE.hudText;
    ctx.font = 'bold 40px system-ui, sans-serif';
    ctx.fillText('PAUSED', width / 2, height / 2 - 20);
    ctx.fillStyle = PALETTE.hudDim;
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText('Press Space to resume', width / 2, height / 2 + 20);
  }
}

// Draw one frame of the game onto the canvas.
export function renderGame(ctx, game, time) {
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  ctx.fillStyle = PALETTE.deepSpace;
  ctx.fillRect(0, 0, width, height);
  const camera = cameraFor(game.ship, width, height);
  drawNebulae(ctx, game.world, camera);
  drawStars(ctx, game.world, camera, time);
  drawAsteroids(ctx, game.world, camera);
  drawPlanets(ctx, game.world, camera, game.ship);
  drawStation(ctx, game.world, camera, time);
  drawShip(ctx, game.ship, camera);
  if (game.input.course) {
    const sx = game.input.course.x - camera.x;
    const sy = game.input.course.y - camera.y;
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.7)';
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(game.ship.x - camera.x, game.ship.y - camera.y);
    ctx.lineTo(sx, sy);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.arc(sx, sy, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  drawHud(ctx, game);
  drawLogPanel(ctx, game);
  drawMinimap(ctx, game);
  drawHintBar(ctx, game);
  if (game.phase !== 'playing') drawOverlay(ctx, game);
}
