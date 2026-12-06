// Universe generation for THE LONG LIGHT: twelve star systems, forty-two
// landable bodies, four stations, six relic worlds. Deterministic per seed.
import { makeRng } from './rng.js';
import {
  SYSTEM_NAMES, SYSTEM_THEMES, BODY_FIRST, BODY_TYPES, BODY_TYPE_KEYS,
  DISCOVERIES, RELICS, STATIONS,
} from './data.js';

export function generateUniverse(seed) {
  const rng = makeRng(seed);
  const systems = [];
  const usedNames = new Set();
  let bodyCount = 0;
  let discoveryPool = rng.shuffle(DISCOVERIES);
  let dIndex = 0;
  const nextDiscovery = () => {
    const d = discoveryPool[dIndex % discoveryPool.length];
    dIndex++;
    return d;
  };

  for (let s = 0; s < 12; s++) {
    const theme = SYSTEM_THEMES[s];
    // Fixed body counts per system: 3 + 39 = 42 bodies in every universe.
    const BODY_COUNTS = [3, 4, 3, 4, 4, 3, 4, 3, 4, 4, 3, 3];
    const bodyTotal = BODY_COUNTS[s];
    const bodies = [];
    const isRelicSystem = s === 3 || s === 7 || s === 11;
    // Relic worlds are placed by rule, never by random draw.
    const pickableTypes = BODY_TYPE_KEYS.filter((k) => k !== 'relic');
    for (let b = 0; b < bodyTotal; b++) {
      let type = rng.pick(pickableTypes);
      // System 0 starts friendly: a garden world first.
      if (s === 0 && b === 0) type = 'garden';
      // One relic world per relic system, first body.
      if (isRelicSystem && b === 0) type = 'relic';
      let name = rng.pick(BODY_FIRST);
      while (usedNames.has(name)) name = rng.pick(BODY_FIRST) + '-' + rng.int(2, 9);
      usedNames.add(name);
      const def = BODY_TYPES[type];
      const body = {
        id: `s${s}b${b}`,
        name: `${name} ${['I', 'II', 'III', 'IV'][b]}`,
        type,
        typeLabel: def.label,
        color: def.color,
        hazard: def.hazard,
        orbit: 90 + b * 62 + rng.range(-8, 8),
        orbitSpeed: rng.range(0.02, 0.09) * (rng.chance(0.5) ? 1 : -1),
        angle: rng.range(0, Math.PI * 2),
        radius: type === 'gasmoon' ? 26 : rng.int(14, 24),
        ore: def.ore,
        ice: def.ice,
        bio: def.bio,
        scanned: false,
        landed: false,
        discoveries: [],
        relic: null,
      };
      if (type === 'relic') {
        const relicIndex = s === 3 ? 0 : s === 7 ? 2 : 4;
        body.relic = RELICS[relicIndex];
        body.discoveries.push(RELICS[relicIndex]);
      } else {
        body.discoveries.push(nextDiscovery());
        if (rng.chance(0.55)) body.discoveries.push(nextDiscovery());
      }
      bodies.push(body);
      bodyCount++;
    }
    systems.push({
      index: s,
      name: SYSTEM_NAMES[s],
      star: theme.star,
      starColor: theme.color,
      nebula: theme.nebula,
      x: 150 + (s % 4) * 320 + rng.range(-40, 40),
      y: 140 + Math.floor(s / 4) * 260 + rng.range(-30, 30),
      bodies,
    });
  }

  // Relic worlds 2, 4 and 6 live on the second body of their systems.
  const extraRelics = [[1, 1], [5, 1], [9, 2]];
  extraRelics.forEach(([sys, slot], i) => {
    const body = systems[sys].bodies[slot];
    body.type = 'relic';
    body.typeLabel = BODY_TYPES.relic.label;
    body.color = BODY_TYPES.relic.color;
    body.hazard = BODY_TYPES.relic.hazard;
    body.relic = RELICS[i * 2 + 1];
    body.discoveries = [RELICS[i * 2 + 1]];
  });

  return {
    seed,
    systems,
    bodyCount,
    stations: STATIONS.map((st) => ({ ...st })),
    relicTotal: 6,
    discoveryTotal: DISCOVERIES.length + RELICS.length,
  };
}

// Position of a body on the star map, from its orbit angle.
export function bodyPosition(system, body, time) {
  const a = body.angle + body.orbitSpeed * time;
  return {
    x: system.x + Math.cos(a) * body.orbit,
    y: system.y + Math.sin(a) * body.orbit * 0.72,
  };
}
