// Ship flight, jumping and scanning for THE LONG LIGHT.
import { bodyPosition } from './universe.js';
import { addLog, addDiscovery, jumpFuelCost, maxFuelOf } from './state.js';

export const MAP_W = 1280;
export const MAP_H = 800;

// Thrust and drift: the ship keeps its velocity, damped lightly.
export function flyShip(game, keys, dt) {
  const ship = game.ship;
  const engine = 260 + (game.refits.engine || 0) * 40;
  let ax = 0;
  let ay = 0;
  if (keys.up) ay -= 1;
  if (keys.down) ay += 1;
  if (keys.left) ax -= 1;
  if (keys.right) ax += 1;
  if (ax !== 0 || ay !== 0) {
    const len = Math.hypot(ax, ay);
    ship.vx += (ax / len) * engine * dt;
    ship.vy += (ay / len) * engine * dt;
    ship.angle = Math.atan2(ay, ax);
    ship.thrust = 1;
    game.fuel = Math.max(0, game.fuel - dt * 1.2);
  } else {
    ship.thrust = 0;
  }
  ship.vx *= Math.pow(0.4, dt);
  ship.vy *= Math.pow(0.4, dt);
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  const margin = 30;
  ship.x = Math.max(margin, Math.min(MAP_W - margin, ship.x));
  ship.y = Math.max(90, Math.min(MAP_H - margin, ship.y));
  if (game.fuel <= 0) {
    ship.vx *= 0.9;
    ship.vy *= 0.9;
  }
}

// Nearest body to the ship in the current system.
export function nearestBody(game) {
  const system = game.universe.systems[game.systemIndex];
  let best = null;
  let bestD = Infinity;
  for (const body of system.bodies) {
    const p = bodyPosition(system, body, game.time);
    const d = Math.hypot(p.x - game.ship.x, p.y - game.ship.y);
    if (d < bestD) {
      bestD = d;
      best = { body, pos: p, dist: d };
    }
  }
  return best;
}

// Nearest station to the ship (stations sit in fixed systems).
export function nearestStation(game) {
  let best = null;
  let bestD = Infinity;
  for (const st of game.universe.stations) {
    if (st.system !== game.systemIndex) continue;
    const system = game.universe.systems[st.system];
    const d = Math.hypot(system.x - game.ship.x, system.y - game.ship.y);
    if (d < bestD) {
      bestD = d;
      best = { station: st, dist: d };
    }
  }
  return best;
}

// Scan the nearest body: reveals it, may yield a discovery, costs a little time.
export function scanNearest(game) {
  const near = nearestBody(game);
  if (!near || near.dist > 220) {
    game.message = 'No body in scan range — fly closer.';
    game.messageAt = game.time;
    return false;
  }
  const { body } = near;
  const scannerBonus = game.refits.scanner || 0;
  if (body.scanned && body.discoveries.every((d) => game.discoveriesFound.some((f) => f.title === d.title))) {
    game.message = `${body.name} already fully charted.`;
    game.messageAt = game.time;
    return false;
  }
  body.scanned = true;
  game.scannedCount++;
  game.stats.scans++;
  game.data += 2 + scannerBonus + (game.crewRecruited.includes('stowaway') ? 1 : 0);
  const found = body.discoveries.filter((d) => !game.discoveriesFound.some((f) => f.title === d.title));
  if (found.length > 0) addDiscovery(game, found[0]);
  addLog(game, `Scanned ${body.name} (${body.typeLabel}) — ${body.hazard}.`);
  return true;
}

// Land on the nearest body: opens the rover surface.
export function landNearest(game) {
  const near = nearestBody(game);
  if (!near || near.dist > 90) {
    game.message = 'No body close enough to land — fly to a planet.';
    game.messageAt = game.time;
    return null;
  }
  return near.body;
}

// Jump to another system: costs fuel and a day, may trigger an event.
export function jumpTo(game, targetIndex, rng) {
  if (targetIndex === game.systemIndex) return { ok: false, reason: 'Already there.' };
  if (targetIndex < 0 || targetIndex >= game.universe.systems.length) return { ok: false, reason: 'No such system.' };
  const cost = jumpFuelCost(game);
  if (game.fuel < cost) return { ok: false, reason: `Need ${cost} fuel to jump (have ${Math.floor(game.fuel)}).` };
  game.fuel -= cost;
  game.day += 1;
  game.systemIndex = targetIndex;
  game.stats.jumps++;
  if (!game.stats.systemsVisited.includes(targetIndex)) game.stats.systemsVisited.push(targetIndex);
  const system = game.universe.systems[targetIndex];
  game.ship.x = system.x;
  game.ship.y = system.y + 120;
  game.ship.vx = 0;
  game.ship.vy = 0;
  addLog(game, `Jumped to ${system.name} (${system.star}). Fuel -${cost}.`);
  // A jump event, roughly one in three jumps.
  if (rng.chance(0.35)) {
    return { ok: true, event: true };
  }
  return { ok: true, event: false };
}

export function refuelCheck(game) {
  game.maxFuel = maxFuelOf(game);
  game.maxHull = Math.max(game.maxHull, 100);
}
