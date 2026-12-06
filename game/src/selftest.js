// Rule self-test for THE LONG LIGHT (?selftest=1): checks the universe counts,
// determinism, economy invariants and surface generation without playing.
import { generateUniverse } from './universe.js';
import { createGame, jumpFuelCost, refitCost } from './state.js';
import { buildSurface } from './rover.js';
import { DISCOVERIES, RELICS, JUMP_EVENTS, MISSIONS, REFITS, CREW, FACTIONS } from './data.js';

export function runSelfTest(game) {
  const lines = [];
  let passed = 0;
  const check = (name, ok) => {
    lines.push(`${ok ? 'PASS' : 'FAIL'} ${name}`);
    if (ok) passed++;
  };
  const universe = game.universe;
  check(`12 systems (got ${universe.systems.length})`, universe.systems.length === 12);
  check(`42 bodies (got ${universe.bodyCount})`, universe.bodyCount === 42);
  check(`4 stations (got ${universe.stations.length})`, universe.stations.length === 4);
  check(`54 written discoveries (${DISCOVERIES.length} + ${RELICS.length} relics)`, DISCOVERIES.length + RELICS.length === 54);
  check(`18 jump events (got ${JUMP_EVENTS.length})`, JUMP_EVENTS.length === 18);
  check(`12 mission templates (got ${MISSIONS.length})`, MISSIONS.length === 12);
  check(`10 refit tracks (got ${REFITS.length})`, REFITS.length === 10);
  check(`4 crew members (got ${CREW.length})`, CREW.length === 4);
  check(`3 factions (got ${FACTIONS.length})`, FACTIONS.length === 3);
  check(`6 relic worlds (got ${universe.systems.flatMap((s) => s.bodies).filter((b) => b.type === 'relic').length})`,
    universe.systems.flatMap((s) => s.bodies).filter((b) => b.type === 'relic').length === 6);
  check(`garden world in system 0`, universe.systems[0].bodies[0].type === 'garden');
  // Determinism: the same seed charts the same Reach.
  const again = generateUniverse(game.seed);
  const same = again.systems.every((sys, i) => sys.bodies.every((b, j) =>
    b.name === universe.systems[i].bodies[j].name && b.type === universe.systems[i].bodies[j].type));
  check('same seed charts the same universe', same);
  const other = generateUniverse(game.seed + 1);
  check('another seed charts a different universe', other.systems[0].bodies[0].name !== universe.systems[0].bodies[0].name || other.systems[1].bodies[0].type !== universe.systems[1].bodies[0].type);
  // Economy invariants.
  const fresh = createGame(game.seed);
  check('jump costs fuel (4..12)', jumpFuelCost(fresh) >= 4 && jumpFuelCost(fresh) <= 12);
  check('refit costs rise per mark', REFITS.every((t) => t.costs[0] < t.costs[1] && t.costs[1] < t.costs[2] && t.costs[2] < t.costs[3]));
  check('first refit mark costs credits', refitCost(fresh, 'engine') === 20);
  check('starting fuel 60, hull 100', fresh.fuel === 60 && fresh.hull === 100);
  // Surface generation: deterministic per body, nodes and digs placed.
  const body = universe.systems[0].bodies[0];
  const s1 = buildSurface(body);
  const s2 = buildSurface(body);
  check('surface is deterministic per body', JSON.stringify(s1.tiles) === JSON.stringify(s2.tiles));
  check('surface has nodes and dig sites', s1.nodes.length >= 6 && s1.digs.length >= 1);
  check('surface field is 30x14 tiles', s1.tiles.length === 14 && s1.tiles[0].length === 30);
  // Every body has at least one discovery; every relic world holds its relic.
  const allBodies = universe.systems.flatMap((s) => s.bodies);
  check('every body holds a discovery', allBodies.every((b) => b.discoveries.length >= 1));
  check('every relic world holds its relic', allBodies.filter((b) => b.type === 'relic').every((b) => b.relic !== null));
  return { passed, total: lines.length, lines };
}
