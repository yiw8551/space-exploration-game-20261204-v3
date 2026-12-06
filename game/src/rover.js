// Rover surface play for THE LONG LIGHT: a seeded tile field per body, with
// resource nodes, hazards, dig sites and a return-to-ship pad.
import { makeRng, hashSeed } from './rng.js';
import { BODY_TYPES } from './data.js';
import { addLog, addDiscovery, addRelic, checkVictory } from './state.js';

export const TILE = 40;
export const FIELD_W = 30;
export const FIELD_H = 14;

// Build a deterministic surface for a body: tiles, nodes, hazards, dig sites.
export function buildSurface(body) {
  const rng = makeRng(hashSeed(body.id + body.name));
  const tiles = [];
  for (let y = 0; y < FIELD_H; y++) {
    const row = [];
    for (let x = 0; x < FIELD_W; x++) {
      const r = rng.next();
      let kind = 'plain';
      if (r < 0.08) kind = 'rock';
      else if (r < 0.13) kind = 'crater';
      else if (r < 0.16) kind = 'hazard';
      row.push(kind);
    }
    tiles.push(row);
  }
  const nodes = [];
  const place = (kind, count) => {
    let placed = 0;
    let guard = 0;
    while (placed < count && guard++ < 500) {
      const x = rng.int(2, FIELD_W - 3);
      const y = rng.int(2, FIELD_H - 3);
      if (tiles[y][x] !== 'plain') continue;
      if (nodes.some((n) => n.x === x && n.y === y)) continue;
      if (x < 4 && y < 4) continue;
      tiles[y][x] = 'node';
      nodes.push({ x, y, kind, amount: kind === 'ore' ? 6 : kind === 'ice' ? 6 : 5 });
      placed++;
    }
  };
  place('ore', 3 + body.ore * 2);
  place('ice', 2 + body.ice * 2);
  place('bio', 2 + body.bio * 2);
  const digs = [];
  body.discoveries.forEach((d, i) => {
    let x = 0;
    let y = 0;
    let guard = 0;
    do {
      x = rng.int(3, FIELD_W - 4);
      y = rng.int(3, FIELD_H - 4);
      guard++;
    } while (tiles[y][x] !== 'plain' && guard < 200);
    tiles[y][x] = 'dig';
    digs.push({ x, y, discovery: d, found: false, index: i });
  });
  return {
    body,
    tiles,
    nodes,
    digs,
    rover: { x: 1.5, y: 1.5, angle: 0, speed: 0 },
    pad: { x: 1, y: 1 },
    mined: 0,
  };
}

// Drive the rover: thrust, turn, friction, tile collisions.
export function driveRover(surface, keys, dt, game) {
  const rover = surface.rover;
  const speed = 150 + (game.refits.drill || 0) * 10;
  let ax = 0;
  let ay = 0;
  if (keys.up) ay -= 1;
  if (keys.down) ay += 1;
  if (keys.left) ax -= 1;
  if (keys.right) ax += 1;
  const px = rover.x;
  const py = rover.y;
  rover.x += (ax * speed * dt) / TILE;
  rover.y += (ay * speed * dt) / TILE;
  if (ax !== 0 || ay !== 0) rover.angle = Math.atan2(ay, ax);
  rover.x = Math.max(0.6, Math.min(FIELD_W - 0.6, rover.x));
  rover.y = Math.max(0.6, Math.min(FIELD_H - 0.6, rover.y));
  const tx = Math.floor(rover.x);
  const ty = Math.floor(rover.y);
  const tile = surface.tiles[ty]?.[tx];
  if (tile === 'rock') {
    rover.x = px;
    rover.y = py;
  }
  return tile;
}

// Standing on a hazard tile slowly damages the hull.
export function hazardTick(game, surface, dt) {
  const rover = surface.rover;
  const tx = Math.floor(rover.x);
  const ty = Math.floor(rover.y);
  if (surface.tiles[ty]?.[tx] === 'hazard') {
    const shield = game.refits.shield || 0;
    game.hazardAcc = (game.hazardAcc || 0) + dt * (4 - shield);
    if (game.hazardAcc > 1) {
      game.hazardAcc = 0;
      game.hull = Math.max(0, game.hull - 1);
      if (game.hull <= 0) {
        addLog(game, 'Rover lost to the hazard. The crew pulled the pilot out.');
        game.hull = 20;
        return 'stranded';
      }
    }
  }
  return null;
}

// Mine / pump / harvest the node under the rover.
export function gatherNode(game, surface) {
  const rover = surface.rover;
  const tx = Math.floor(rover.x);
  const ty = Math.floor(rover.y);
  const node = surface.nodes.find((n) => n.x === tx && n.y === ty && n.amount > 0);
  if (!node) {
    game.message = 'Nothing to gather here — drive onto a glowing node.';
    game.messageAt = game.time;
    return false;
  }
  const drill = game.refits.drill || 0;
  const pump = game.refits.pump || 0;
  let take = 0;
  if (node.kind === 'ore') take = Math.min(node.amount, 3 + drill);
  if (node.kind === 'ice') take = Math.min(node.amount, 3 + pump);
  if (node.kind === 'bio') take = Math.min(node.amount, 2 + (game.crewRecruited.includes('xeno') ? 2 : 0));
  node.amount -= take;
  game[node.kind] += take;
  if (node.kind === 'ore') {
    game.stats.mined += take;
    surface.mined += take;
  }
  if (node.kind === 'ice') game.stats.pumped += take;
  if (node.kind === 'bio') game.stats.harvested += take;
  if (node.amount <= 0) surface.tiles[ty][tx] = 'plain';
  addLog(game, `Gathered ${take} ${node.kind} on ${surface.body.name}.`);
  return true;
}

// Dig at a dig site: reveals a written discovery, or a relic.
export function digSite(game, surface) {
  const rover = surface.rover;
  const tx = Math.floor(rover.x);
  const ty = Math.floor(rover.y);
  const dig = surface.digs.find((d) => d.x === tx && d.y === ty && !d.found);
  if (!dig) {
    game.message = 'Nothing buried here — look for a marked dig site.';
    game.messageAt = game.time;
    return false;
  }
  dig.found = true;
  surface.tiles[ty][tx] = 'plain';
  const d = dig.discovery;
  if (surface.body.relic && d.title === surface.body.relic.title) {
    addRelic(game, surface.body.relic);
    game.message = `RELIC RECOVERED — ${d.title}`;
  } else {
    addDiscovery(game, d);
    game.message = `Discovery: ${d.title}`;
  }
  game.messageAt = game.time;
  checkVictory(game);
  return true;
}

// Sow a garden on a garden world: one of the three victory paths.
export function sowGarden(game, surface) {
  const body = surface.body;
  if (body.type !== 'garden') {
    game.message = 'Gardens only grow on garden worlds.';
    game.messageAt = game.time;
    return false;
  }
  if (game.gardens.includes(body.id)) {
    game.message = `${body.name} is already green.`;
    game.messageAt = game.time;
    return false;
  }
  if (game.bio < 5 || game.ice < 5) {
    game.message = 'Sowing needs 5 bio and 5 ice.';
    game.messageAt = game.time;
    return false;
  }
  game.bio -= 5;
  game.ice -= 5;
  game.gardens.push(body.id);
  addLog(game, `Garden sown on ${body.name} (${game.gardens.length}/3). The world greens.`);
  game.message = `Garden sown on ${body.name}! (${game.gardens.length}/3)`;
  game.messageAt = game.time;
  checkVictory(game);
  return true;
}

export function bodyDef(body) {
  return BODY_TYPES[body.type];
}
