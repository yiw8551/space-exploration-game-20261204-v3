// Station play for THE LONG LIGHT: refits, trade, missions, crew, repair.
import { REFITS, MISSIONS, CREW } from './data.js';
import { addLog, refitCost, refitLevel, tradePrice, maxFuelOf, maxHullOf } from './state.js';

// Buy one mark of a refit track.
export function buyRefit(game, id) {
  const cost = refitCost(game, id);
  const track = REFITS.find((r) => r.id === id);
  if (cost === null) {
    game.message = `${track.name} is already at Mk 4.`;
    game.messageAt = game.time;
    return false;
  }
  if (game.credits < cost) {
    game.message = `Need ${cost} credits for ${track.name} Mk ${refitLevel(game, id) + 1}.`;
    game.messageAt = game.time;
    return false;
  }
  game.credits -= cost;
  game.refits[id] = refitLevel(game, id) + 1;
  game.maxFuel = maxFuelOf(game);
  game.maxHull = maxHullOf(game);
  addLog(game, `Refit: ${track.name} Mk ${game.refits[id]} (${cost} credits).`);
  return true;
}

// Sell one unit of a good at the station's prices.
export function sellGood(game, station, good, amount) {
  const have = game[good] ?? 0;
  if (have < amount) {
    game.message = `Only ${have} ${good} aboard.`;
    game.messageAt = game.time;
    return false;
  }
  const price = tradePrice(game, good, station);
  game[good] -= amount;
  game.credits += price * amount;
  addLog(game, `Sold ${amount} ${good} for ${price * amount} credits at ${station.name}.`);
  return true;
}

// Buy fuel at the station (2 credits per unit).
export function buyFuel(game, amount) {
  const cost = amount * 2;
  if (game.credits < cost) {
    game.message = `Need ${cost} credits for ${amount} fuel.`;
    game.messageAt = game.time;
    return false;
  }
  if (game.fuel + amount > maxFuelOf(game)) {
    game.message = 'Fuel tanks are full.';
    game.messageAt = game.time;
    return false;
  }
  game.credits -= cost;
  game.fuel += amount;
  return true;
}

// Repair hull at the station (1 credit per 2 hull).
export function repairHull(game) {
  const missing = maxHullOf(game) - game.hull;
  if (missing <= 0) {
    game.message = 'Hull is already whole.';
    game.messageAt = game.time;
    return false;
  }
  const cost = Math.ceil(missing / 2);
  if (game.credits < cost) {
    game.message = `Need ${cost} credits to repair the hull.`;
    game.messageAt = game.time;
    return false;
  }
  game.credits -= cost;
  game.hull = maxHullOf(game);
  addLog(game, `Hull repaired to full (${cost} credits).`);
  return true;
}

// Take a mission from the station board (up to 3 active).
export function takeMission(game, missionId) {
  if (game.missionsActive.length >= 3) {
    game.message = 'Mission board is full (3 active). Finish one first.';
    game.messageAt = game.time;
    return false;
  }
  const template = MISSIONS.find((m) => m.id === missionId);
  if (!template) return false;
  if (game.missionsActive.some((m) => m.id === missionId)) {
    game.message = 'Already on that mission.';
    game.messageAt = game.time;
    return false;
  }
  game.missionsActive.push({
    ...template,
    progress: { scans: 0, jumps: 0, systems: 0, mined: 0, landings: 0 },
    startScans: game.stats.scans,
    startJumps: game.stats.jumps,
    startMined: game.stats.mined,
    startLandings: game.stats.landings,
    startSystems: game.stats.systemsVisited.length,
    startRelics: game.relicsFound.length,
    startGardens: game.gardens.length,
  });
  addLog(game, `Mission accepted: ${template.title}.`);
  return true;
}

// Check a mission's completion against the game state; pay out when done.
export function checkMission(game, mission) {
  const need = mission.need;
  const done =
    (need.ore === undefined || game.ore >= need.ore) &&
    (need.ice === undefined || game.ice >= need.ice) &&
    (need.bio === undefined || game.bio >= need.bio) &&
    (need.data === undefined || game.data >= need.data) &&
    (need.scans === undefined || game.stats.scans - mission.startScans >= need.scans) &&
    (need.jumps === undefined || game.stats.jumps - mission.startJumps >= need.jumps) &&
    (need.systems === undefined || game.stats.systemsVisited.length - mission.startSystems >= need.systems) &&
    (need.mined === undefined || game.stats.mined - mission.startMined >= need.mined) &&
    (need.landings === undefined || game.stats.landings - mission.startLandings >= need.landings) &&
    (need.relics === undefined || game.relicsFound.length - mission.startRelics >= need.relics) &&
    (need.gardens === undefined || game.gardens.length - mission.startGardens >= need.gardens);
  if (!done) return false;
  for (const [key, value] of Object.entries(need)) {
    if (['ore', 'ice', 'bio', 'data'].includes(key)) game[key] -= value;
  }
  game.credits += mission.pay;
  for (const [f, v] of Object.entries(mission.rep)) {
    game.factions[f] = Math.min(100, (game.factions[f] ?? 0) + v);
  }
  game.missionsDone++;
  game.missionsActive = game.missionsActive.filter((m) => m.id !== mission.id);
  addLog(game, `Mission complete: ${mission.title} (+${mission.pay} credits).`);
  return true;
}

// Recruit a crew member (costs credits, one per station visit each).
export function recruitCrew(game, crewId) {
  if (game.crewRecruited.includes(crewId)) {
    game.message = 'Already aboard.';
    game.messageAt = game.time;
    return false;
  }
  const member = CREW.find((c) => c.id === crewId);
  if (!member) return false;
  const cost = 25;
  if (game.credits < cost) {
    game.message = `Need ${cost} credits to sign ${member.name}.`;
    game.messageAt = game.time;
    return false;
  }
  game.credits -= cost;
  game.crewRecruited.push(crewId);
  game.crew.push(member);
  addLog(game, `${member.name} (${member.role}) joined the crew.`);
  return true;
}
