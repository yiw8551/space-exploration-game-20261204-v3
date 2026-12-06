// Main loop for THE LONG LIGHT: input, modes, the frame, screenshot staging
// (?shot=cover|surface|station|log) and the self-test hook (?selftest=1).
import { createGame, addLog, checkVictory } from './state.js';
import { flyShip, scanNearest, landNearest, jumpTo, nearestStation } from './ship.js';
import { buildSurface, driveRover, gatherNode, digSite, sowGarden, hazardTick } from './rover.js';
import { buyRefit, sellGood, buyFuel, repairHull, takeMission, recruitCrew, checkMission } from './stations.js';
import { resolveEvent, maybeEvent } from './events.js';
import { renderMap } from './render.js';
import { renderSurface } from './surface.js';
import { renderHud, renderTitle, renderStation, renderLogbook, renderEvent, renderJumpPicker, renderEnding } from './hud.js';
import { sfx } from './audio.js';
import { saveGame, loadGame, hasSave } from './save.js';
import { runSelfTest } from './selftest.js';
import { makeRng } from './rng.js';

const params = new URLSearchParams(location.search);
const seedParam = parseInt(params.get('seed') || '20261206', 10);
const shot = params.get('shot');
const selftest = params.get('selftest') === '1';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let game = createGame(Number.isFinite(seedParam) ? seedParam : 20261206);
game.saveExists = hasSave();
const rng = makeRng(game.seed ^ 0x9e3779b9);
const keys = { up: false, down: false, left: false, right: false };

function placeShipAtSystem() {
  const system = game.universe.systems[game.systemIndex];
  game.ship.x = system.x;
  game.ship.y = system.y + 120;
  game.ship.vx = 0;
  game.ship.vy = 0;
}

placeShipAtSystem();

// ---- screenshot staging ----------------------------------------------------
// A scripted mid-voyage state, rendered by the game's own code: the same
// screens a player reaches after a long voyage, staged for the camera.
function demoState(kind) {
  const demo = createGame(20261206);
  demo.day = 47;
  demo.fuel = 74;
  demo.ore = 36;
  demo.ice = 28;
  demo.bio = 22;
  demo.data = 148;
  demo.credits = 210;
  demo.hull = 86;
  demo.refits = { engine: 2, tanks: 2, hull: 1, scanner: 3, drill: 2, pump: 1, lab: 1, sails: 1, shield: 1, archive: 2 };
  demo.maxFuel = 180;
  demo.maxHull = 125;
  demo.crewRecruited = ['pilot', 'engineer', 'xeno', 'archivist'];
  demo.crew = [
    { id: 'pilot', name: 'Ilya Voss', role: 'Pilot', bonus: '' },
    { id: 'engineer', name: 'Maren Sol', role: 'Engineer', bonus: '' },
    { id: 'xeno', name: 'Dr. Asha Renn', role: 'Xenobiologist', bonus: '' },
    { id: 'archivist', name: 'Old Thom', role: 'Archivist', bonus: '' },
  ];
  demo.factions = { verdant: 34, helion: 22, drifters: 41 };
  demo.stats.systemsVisited = [0, 1, 2, 3, 4, 5];
  demo.stats.jumps = 11;
  demo.stats.scans = 23;
  demo.stats.mined = 84;
  demo.stats.landings = 9;
  demo.missionsDone = 5;
  demo.missionsActive = [
    { id: 'm-ore', title: 'Ore Run', text: 'Deliver 20 ore to the station.', need: { ore: 20 }, pay: 45, rep: {} },
    { id: 'm-garden', title: 'Greening Contract', text: 'Sow a garden on any garden world.', need: { gardens: 1 }, pay: 70, rep: {} },
  ];
  const allBodies = demo.universe.systems.flatMap((s) => s.bodies);
  const scanned = allBodies.slice(0, 18);
  scanned.forEach((b) => { b.scanned = true; });
  demo.scannedCount = scanned.length;
  demo.landedCount = 9;
  demo.discoveriesFound = allBodies.slice(0, 14).flatMap((b) => b.discoveries).slice(0, 14);
  demo.relicsFound = [demo.universe.systems[3].bodies[0].relic];
  demo.gardens = [allBodies.find((b) => b.type === 'garden').id];
  demo.log = [
    'Day 1 — The Long Light clears Vesper Gate. The Reach is open.',
    'Day 12 — Scanned Aurel I (Garden world) — pollen storms.',
    'Day 19 — Discovery: Choir Stones (+6 data)',
    'Day 26 — Relic recovered: Relic I — The Compass Star (+20 data)',
    'Day 31 — Mission complete: Ore Run (+45 credits).',
    'Day 38 — Garden sown on Aurel I (1/3). The world greens.',
    'Day 44 — Jumped to The Pale Choir (Binary pair). Fuel -8.',
    'Day 47 — Scanned 18 bodies. The archive grows. Three ways home remain.',
  ];
  demo.time = 120;
  if (kind === 'cover') {
    demo.systemIndex = 6;
    demo.mode = 'map';
    const system = demo.universe.systems[6];
    demo.ship.x = system.x + 210;
    demo.ship.y = system.y - 150;
    demo.ship.vx = 40;
    demo.ship.vy = -12;
    demo.ship.angle = -0.4;
    demo.ship.thrust = 1;
    demo.message = 'Discovery: The Map Room — a chamber whose floor is a map of the Reach.';
    demo.messageAt = demo.time;
  }
  if (kind === 'surface') {
    demo.systemIndex = 0;
    demo.mode = 'surface';
    const body = demo.universe.systems[0].bodies[0];
    body.scanned = true;
    demo.surface = buildSurface(body);
    demo.surface.rover.x = 8.5;
    demo.surface.rover.y = 6.5;
    demo.surface.rover.angle = 0.6;
    demo.surface.digs[0].found = true;
    demo.surface.nodes[0].amount = 3;
    demo.message = 'Discovery: Choir Stones — basalt pillars hum a fifth apart.';
    demo.messageAt = demo.time;
  }
  if (kind === 'station') {
    demo.systemIndex = 2;
    demo.mode = 'station';
    demo.station = demo.universe.stations.find((s) => s.id === 'amber');
  }
  if (kind === 'log') {
    demo.systemIndex = 5;
    demo.mode = 'log';
  }
  return demo;
}

// ---- input -----------------------------------------------------------------

const KEYMAP = {
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
};

window.addEventListener('keydown', (e) => {
  if (KEYMAP[e.code]) {
    keys[KEYMAP[e.code]] = true;
    e.preventDefault();
    return;
  }
  if (e.repeat) return;
  handleKey(e.code);
});

window.addEventListener('keyup', (e) => {
  if (KEYMAP[e.code]) keys[KEYMAP[e.code]] = false;
});

function handleKey(code) {
  if (game.mode === 'title') {
    if (code === 'Enter') {
      game.mode = 'map';
      placeShipAtSystem();
      addLog(game, 'Launched. The Reach is open.');
      sfx.jump(game);
    }
    if (code === 'KeyO' && game.saveExists) {
      const saved = loadGame();
      if (saved) {
        game = { ...createGame(saved.seed), ...saved, mode: 'map', surface: null, event: null, station: null };
        placeShipAtSystem();
        addLog(game, 'Voyage continued from the save.');
      }
    }
    return;
  }
  if (game.mode === 'ending') {
    if (code === 'Enter') {
      game = createGame(game.seed + 1);
      game.mode = 'title';
      game.saveExists = hasSave();
      placeShipAtSystem();
    }
    return;
  }
  if (code === 'KeyM') {
    game.muted = !game.muted;
    game.message = game.muted ? 'Sound muted.' : 'Sound on.';
    game.messageAt = game.time;
    return;
  }
  if (code === 'KeyS' && (game.mode === 'map' || game.mode === 'surface')) {
    saveGame(game);
    game.message = 'Voyage saved.';
    game.messageAt = game.time;
    return;
  }
  if (game.mode === 'map') {
    if (code === 'KeyC') {
      if (scanNearest(game)) sfx.scan(game);
      else sfx.error(game);
    }
    if (code === 'KeyL') {
      const body = landNearest(game);
      if (body) {
        game.surface = buildSurface(body);
        body.landed = true;
        game.landedCount++;
        game.stats.landings++;
        game.mode = 'surface';
        addLog(game, `Landed on ${body.name} (${body.typeLabel}).`);
        sfx.discovery(game);
      } else sfx.error(game);
    }
    if (code === 'KeyR') {
      const near = nearestStation(game);
      if (near && near.dist < 170) {
        game.station = near.station;
        game.mode = 'station';
        if (game.crewRecruited.includes('engineer')) {
          game.hull = Math.min(game.maxHull, game.hull + 4);
        }
        sfx.coin(game);
      } else {
        game.message = 'No station in docking range — fly to the gold marker.';
        game.messageAt = game.time;
        sfx.error(game);
      }
    }
    if (code === 'KeyJ') game.mode = 'jump';
    if (code === 'KeyG') game.mode = 'log';
    return;
  }
  if (game.mode === 'surface') {
    if (code === 'KeyE') {
      if (gatherNode(game, game.surface)) sfx.coin(game);
      else sfx.error(game);
    }
    if (code === 'KeyF') {
      if (digSite(game, game.surface)) sfx.discovery(game);
      else sfx.error(game);
    }
    if (code === 'KeyV') {
      if (sowGarden(game, game.surface)) sfx.discovery(game);
      else sfx.error(game);
    }
    if (code === 'KeyB') {
      game.mode = 'map';
      game.surface = null;
      saveGame(game);
      addLog(game, 'Returned to the ship.');
    }
    if (code === 'KeyG') game.mode = 'log';
    return;
  }
  if (game.mode === 'station') {
    if (code === 'KeyB') {
      game.mode = 'map';
      game.station = null;
      return;
    }
    if (code === 'KeyP') { if (repairHull(game)) sfx.coin(game); return; }
    if (code === 'KeyF') { if (buyFuel(game, 10)) sfx.coin(game); return; }
    if (code === 'KeyT') { if (sellGood(game, game.station, 'ore', 5)) sfx.coin(game); return; }
    if (code === 'KeyY') { if (sellGood(game, game.station, 'ice', 5)) sfx.coin(game); return; }
    if (code === 'KeyU') { if (sellGood(game, game.station, 'bio', 5)) sfx.coin(game); return; }
    if (code === 'KeyK') {
      const next = ['pilot', 'engineer', 'xeno', 'archivist'].find((id) => !game.crewRecruited.includes(id));
      if (next) { if (recruitCrew(game, next)) sfx.coin(game); }
      else { game.message = 'The whole crew is aboard.'; game.messageAt = game.time; }
      return;
    }
    const refitKeys = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0'];
    const refitIndex = refitKeys.indexOf(code);
    if (refitIndex >= 0) {
      const ids = ['engine', 'tanks', 'hull', 'scanner', 'drill', 'pump', 'lab', 'sails', 'shield', 'archive'];
      if (buyRefit(game, ids[refitIndex])) sfx.coin(game);
      else sfx.error(game);
      return;
    }
    const missionKeys = ['KeyA', 'KeyC', 'KeyD', 'KeyE'];
    // Note: B is depart; A, C, D, E take missions.
    const missionIndex = missionKeys.indexOf(code);
    if (missionIndex >= 0) {
      const offered = [{ id: 'm-ore' }, { id: 'm-ice' }, { id: 'm-bio' }, { id: 'm-data' }, { id: 'm-survey' }, { id: 'm-relic' }, { id: 'm-garden' }, { id: 'm-escort' }, { id: 'm-chart' }, { id: 'm-mine' }, { id: 'm-rescue' }, { id: 'm-first' }]
        .filter((m) => !game.missionsActive.some((a) => a.id === m.id));
      const pick = offered[missionIndex];
      if (pick && takeMission(game, pick.id)) sfx.coin(game);
      return;
    }
    return;
  }
  if (game.mode === 'log') {
    if (code === 'KeyG' || code === 'Escape') game.mode = game.surface ? 'surface' : 'map';
    return;
  }
  if (game.mode === 'event') {
    const n = ['Digit1', 'Digit2', 'Digit3'].indexOf(code);
    if (n >= 0) {
      if (resolveEvent(game, n)) sfx.discovery(game);
    }
    return;
  }
  if (game.mode === 'jump') {
    if (code === 'Escape') {
      game.mode = 'map';
      return;
    }
    const jumpKeys = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'Minus', 'Equal'];
    const idx = jumpKeys.indexOf(code);
    if (idx >= 0) {
      const result = jumpTo(game, idx, rng);
      if (!result.ok) {
        game.message = result.reason;
        game.messageAt = game.time;
        game.mode = 'map';
        sfx.error(game);
        return;
      }
      saveGame(game);
      sfx.jump(game);
      if (result.event) {
        maybeEvent(game, rng);
      } else {
        game.mode = 'map';
      }
    }
  }
}

// ---- frame -----------------------------------------------------------------

let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) game.time += dt;
  if (game.mode === 'map') flyShip(game, keys, dt);
  if (game.mode === 'surface' && game.surface) {
    driveRover(game.surface, keys, dt, game);
    const stranded = hazardTick(game, game.surface, dt);
    if (stranded === 'stranded') {
      game.mode = 'map';
      game.surface = null;
    }
  }
  // Mission completion is checked whenever the player is at a station.
  if (game.mode === 'station') {
    for (const m of [...game.missionsActive]) checkMission(game, m);
  }
  checkVictory(game);
  draw();
  if (!shot) requestAnimationFrame(frame);
}

function draw() {
  if (game.mode === 'title') {
    renderTitle(ctx, game);
    return;
  }
  if (game.mode === 'ending') {
    renderEnding(ctx, game);
    return;
  }
  if (game.mode === 'surface' && game.surface) {
    renderSurface(ctx, game);
    renderHud(ctx, game);
    return;
  }
  if (game.mode === 'station') {
    renderMap(ctx, game);
    renderHud(ctx, game);
    renderStation(ctx, game);
    return;
  }
  if (game.mode === 'log') {
    renderMap(ctx, game);
    renderHud(ctx, game);
    renderLogbook(ctx, game);
    return;
  }
  if (game.mode === 'event') {
    renderMap(ctx, game);
    renderHud(ctx, game);
    renderEvent(ctx, game);
    return;
  }
  if (game.mode === 'jump') {
    renderMap(ctx, game);
    renderHud(ctx, game);
    renderJumpPicker(ctx, game);
    return;
  }
  renderMap(ctx, game);
  renderHud(ctx, game);
}

// ---- boot ------------------------------------------------------------------

if (selftest) {
  const result = runSelfTest(game);
  document.title = result.passed === result.total ? `SELFTEST PASS ${result.passed}/${result.total}` : `SELFTEST FAIL ${result.passed}/${result.total}`;
  ctx.fillStyle = '#05070f';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.textAlign = 'left';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillStyle = result.passed === result.total ? '#58c98a' : '#ff7a5e';
  ctx.fillText(document.title, 40, 60);
  ctx.font = '15px system-ui, sans-serif';
  result.lines.forEach((line, i) => {
    ctx.fillStyle = line.startsWith('PASS') ? '#9fe8b8' : '#ff9a7a';
    ctx.fillText(line, 40, 100 + i * 26);
  });
} else if (shot) {
  game = demoState(shot);
  document.title = `SHOT ${shot.toUpperCase()} — THE LONG LIGHT`;
  draw();
} else {
  document.title = 'THE LONG LIGHT — Chart the Ember Reach';
  requestAnimationFrame(frame);
}
