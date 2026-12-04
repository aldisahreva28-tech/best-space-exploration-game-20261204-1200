// Starlight Cartographer — the survey ship: thrust, steering, fuel burn
// and the scan that charts a planet.
import { CONFIG } from './config.js';
import { distanceBetween } from './world.js';

export function createShip() {
  return {
    x: CONFIG.shipStartX,
    y: CONFIG.shipStartY,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2,
    fuel: CONFIG.fuelMax,
    ore: 0,
    credits: CONFIG.startCredits,
    thrusting: false,
    scanning: null,
    scanProgress: 0,
    stranded: false,
  };
}

// Steer and thrust the ship for one tick. `controls` carries the held keys
// and the mouse course target; returns true while the engine is burning.
export function updateShip(ship, controls, dt) {
  if (ship.stranded) return false;
  const left = controls.left || controls.a;
  const right = controls.right || controls.d;
  if (left) ship.angle -= CONFIG.turnSpeed * dt;
  if (right) ship.angle += CONFIG.turnSpeed * dt;

  let thrust = controls.up || controls.w;
  if (controls.course) {
    const dx = controls.course.x - ship.x;
    const dy = controls.course.y - ship.y;
    const targetAngle = Math.atan2(dy, dx);
    let diff = targetAngle - ship.angle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    ship.angle += Math.max(-CONFIG.turnSpeed * dt, Math.min(CONFIG.turnSpeed * dt, diff * 4 * dt));
    thrust = Math.hypot(dx, dy) > 24;
    if (Math.hypot(dx, dy) < 24) controls.course = null;
  }

  ship.thrusting = Boolean(thrust) && ship.fuel > 0;
  if (ship.thrusting) {
    ship.vx += Math.cos(ship.angle) * CONFIG.thrustAccel * dt;
    ship.vy += Math.sin(ship.angle) * CONFIG.thrustAccel * dt;
    ship.fuel = Math.max(0, ship.fuel - CONFIG.fuelBurnThrust * dt);
  }
  ship.fuel = Math.max(0, ship.fuel - CONFIG.fuelBurnPerSecond * dt * 0.35);

  const dragFactor = Math.exp(-CONFIG.drag * dt);
  ship.vx *= dragFactor;
  ship.vy *= dragFactor;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > CONFIG.maxSpeed) {
    ship.vx = (ship.vx / speed) * CONFIG.maxSpeed;
    ship.vy = (ship.vy / speed) * CONFIG.maxSpeed;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  ship.x = Math.max(24, Math.min(CONFIG.worldWidth - 24, ship.x));
  ship.y = Math.max(24, Math.min(CONFIG.worldHeight - 24, ship.y));
  if (ship.x <= 24 || ship.x >= CONFIG.worldWidth - 24) ship.vx = 0;
  if (ship.y <= 24 || ship.y >= CONFIG.worldHeight - 24) ship.vy = 0;

  if (ship.fuel <= 0 && speed < 4) {
    ship.stranded = true;
  }
  return ship.thrusting;
}

// Refuel while docked near Haven Station.
export function refuelAtStation(ship, station, dt) {
  if (distanceBetween(ship.x, ship.y, station.x, station.y) < station.radius + 30) {
    ship.fuel = Math.min(CONFIG.fuelMax, ship.fuel + CONFIG.stationRefuelRate * dt);
    return true;
  }
  return false;
}

// Advance an in-progress scan; returns the planet when it completes.
export function advanceScan(ship, planet, dt) {
  if (!planet) {
    ship.scanning = null;
    ship.scanProgress = 0;
    return null;
  }
  if (ship.scanning !== planet.id) {
    ship.scanning = planet.id;
    ship.scanProgress = 0;
  }
  ship.scanProgress += dt / CONFIG.scanSeconds;
  if (ship.scanProgress >= 1) {
    ship.scanning = null;
    ship.scanProgress = 0;
    return planet;
  }
  return null;
}
