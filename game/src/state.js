// Game state for THE LONG LIGHT: the ship, the economy, the log, the
// victories. One object, created fresh per run, saved and loaded as JSON.
import { generateUniverse } from './universe.js';
import { REFITS, CREW, FACTIONS, VICTORIES } from './data.js';

export const START_FUEL = 60;
export const START_HULL = 100;

export function createGame(seed) {
  const universe = generateUniverse(seed);
  return {
    seed,
    universe,
    mode: 'title',
    day: 1,
    time: 0,
    fuel: START_FUEL,
    maxFuel: 100,
    ore: 0,
    ice: 0,
    bio: 0,
    data: 0,
    credits: 40,
    hull: START_HULL,
    maxHull: START_HULL,
    systemIndex: 0,
    ship: { x: 0, y: 0, vx: 0, vy: 0, angle: -Math.PI / 2, thrust: 0 },
    scannedCount: 0,
    landedCount: 0,
    discoveriesFound: [],
    relicsFound: [],
    gardens: [],
    refits: Object.fromEntries(REFITS.map((r) => [r.id, 0])),
    crew: [CREW[0]],
    crewRecruited: [CREW[0].id],
    factions: Object.fromEntries(FACTIONS.map((f) => [f.id, 0])),
    missionsActive: [],
    missionsDone: 0,
    log: [
      'Day 1 — The Long Light clears Vesper Gate. The Reach is open.',
      'Chart 12 systems. Land, scan, mine, trade. Green 3 worlds, recover 6 relics, or fill the archive.',
    ],
    stats: { jumps: 0, scans: 0, mined: 0, pumped: 0, harvested: 0, landings: 0, systemsVisited: [0] },
    surface: null,
    station: null,
    event: null,
    eventLog: [],
    ending: null,
    muted: false,
    message: '',
    messageAt: 0,
  };
}

// ---- economy helpers -------------------------------------------------------

export function refitLevel(game, id) {
  return game.refits[id] ?? 0;
}

export function refitCost(game, id) {
  const track = REFITS.find((r) => r.id === id);
  const level = refitLevel(game, id);
  if (!track || level >= 4) return null;
  return track.costs[level];
}

export function jumpFuelCost(game) {
  let cost = 12 - refitLevel(game, 'engine') * 2 - refitLevel(game, 'sails') * 2;
  if (game.crewRecruited.includes('pilot')) cost -= 1;
  return Math.max(4, cost);
}

export function maxFuelOf(game) {
  return 100 + refitLevel(game, 'tanks') * 40;
}

export function maxHullOf(game) {
  return 100 + refitLevel(game, 'hull') * 25;
}

export function addLog(game, line) {
  game.log.push(`Day ${game.day} — ${line}`);
  if (game.log.length > 60) game.log.splice(0, game.log.length - 60);
}

export function addDiscovery(game, discovery) {
  if (game.discoveriesFound.some((d) => d.title === discovery.title)) return false;
  game.discoveriesFound.push(discovery);
  const bonus = 4 + refitLevel(game, 'archive') * 2 + (game.crewRecruited.includes('archivist') ? 3 : 0);
  game.data += bonus;
  addLog(game, `Discovery: ${discovery.title} (+${bonus} data)`);
  return true;
}

export function addRelic(game, relic) {
  if (game.relicsFound.some((r) => r.id === relic.id)) return false;
  game.relicsFound.push(relic);
  game.data += 20;
  addLog(game, `Relic recovered: ${relic.title} (+20 data)`);
  return true;
}

export function victoryProgress(game) {
  return VICTORIES.map((v) => {
    const have = v.id === 'gardens' ? game.gardens.length
      : v.id === 'relics' ? game.relicsFound.length
      : game.discoveriesFound.length;
    return { ...v, have, done: have >= v.need };
  });
}

export function checkVictory(game) {
  const done = victoryProgress(game).find((v) => v.done);
  if (done && !game.ending) {
    game.ending = done;
    game.mode = 'ending';
    addLog(game, `Victory — ${done.name}. The Long Light comes home.`);
  }
  return done;
}

export function applyEffect(game, effect) {
  if (!effect) return;
  for (const key of ['fuel', 'ore', 'ice', 'bio', 'data', 'credits']) {
    if (effect[key]) game[key] = Math.max(0, game[key] + effect[key]);
  }
  if (effect.hull) game.hull = Math.max(0, Math.min(maxHullOf(game), game.hull + effect.hull));
  if (effect.day) game.day += effect.day;
  if (effect.faction) {
    for (const [f, v] of Object.entries(effect.faction)) {
      game.factions[f] = Math.max(-20, Math.min(100, (game.factions[f] ?? 0) + v));
    }
  }
  if (effect.garden) {
    // A drifting garden is planted on the first unplanted garden world.
    const target = game.universe.systems.flatMap((s) => s.bodies)
      .find((b) => b.type === 'garden' && !game.gardens.includes(b.id));
    if (target) {
      game.gardens.push(target.id);
      addLog(game, `Garden sown on ${target.name}.`);
    }
  }
  if (effect.crew === 'stowaway' && !game.crewRecruited.includes('stowaway')) {
    game.crewRecruited.push('stowaway');
    game.crew.push({ id: 'stowaway', name: 'Nim', role: 'Stowaway', bonus: '+1 data from every scan.' });
    addLog(game, 'Nim joined the crew.');
  }
  if (effect.log) addLog(game, effect.log);
  checkVictory(game);
}

// Price of a good at a station, shifted by faction standing.
export function tradePrice(game, good, station) {
  const base = { ore: 3, ice: 4, bio: 6, data: 5 }[good];
  const standing = game.factions[station.faction] ?? 0;
  const discount = Math.max(-2, Math.min(2, Math.floor(standing / 25)));
  return Math.max(1, base - discount);
}
