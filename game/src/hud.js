// HUD and screens for THE LONG LIGHT: the resource bar, title, station,
// logbook, jump picker, event modal and endings. All drawn on the canvas.
import { REFITS, FACTIONS, MISSIONS, CREW, VICTORIES } from './data.js';
import { refitLevel, refitCost, victoryProgress, tradePrice } from './state.js';

const W = 1280;
const H = 800;

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(8,12,24,0.92)';
  ctx.strokeStyle = '#3a4a6a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.rect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();
  if (title) {
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd27a';
    ctx.fillText(title, x + 18, y + 30);
    ctx.strokeStyle = '#3a4a6a';
    ctx.beginPath();
    ctx.moveTo(x + 18, y + 42);
    ctx.lineTo(x + w - 18, y + 42);
    ctx.stroke();
  }
}

function bar(ctx, x, y, w, label, value, max, color) {
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#9fb2d8';
  ctx.fillText(label, x, y - 4);
  ctx.fillStyle = '#1c2436';
  ctx.fillRect(x, y, w, 10);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, Math.max(0, Math.min(1, value / max)) * w, 10);
  ctx.fillStyle = '#eaf2ff';
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.floor(value)}/${max}`, x + w, y - 4);
  ctx.textAlign = 'left';
}

// The always-on resource bar across the top of the game.
export function renderHud(ctx, game) {
  ctx.fillStyle = 'rgba(5,8,16,0.88)';
  ctx.fillRect(0, 0, W, 64);
  ctx.strokeStyle = '#3a4a6a';
  ctx.beginPath();
  ctx.moveTo(0, 64);
  ctx.lineTo(W, 64);
  ctx.stroke();
  const items = [
    ['DAY', String(game.day)],
    ['FUEL', `${Math.floor(game.fuel)}/${game.maxFuel}`],
    ['ORE', String(game.ore)],
    ['ICE', String(game.ice)],
    ['BIO', String(game.bio)],
    ['DATA', String(game.data)],
    ['CREDITS', `${game.credits}c`],
  ];
  let x = 20;
  ctx.font = 'bold 13px system-ui, sans-serif';
  for (const [label, value] of items) {
    ctx.fillStyle = '#9fb2d8';
    ctx.fillText(label, x, 26);
    ctx.fillStyle = '#eaf2ff';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText(value, x, 48);
    ctx.font = 'bold 13px system-ui, sans-serif';
    x += Math.max(90, ctx.measureText(value).width + 46);
  }
  bar(ctx, W - 330, 22, 140, 'HULL', game.hull, game.maxHull, game.hull > 50 ? '#58c98a' : game.hull > 25 ? '#ffb066' : '#ff7a5e');
  bar(ctx, W - 170, 22, 140, 'ARCHIVE', game.discoveriesFound.length, 54, '#8fc4ff');
  // Latest log line as a ticker under the bar.
  const last = game.log[game.log.length - 1] || '';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = '#9fb2d8';
  ctx.fillText(`▸ ${last}`, 20, 84);
}

export function renderTitle(ctx, game) {
  ctx.fillStyle = '#05070f';
  ctx.fillRect(0, 0, W, H);
  let s = game.seed + 5;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = 0; i < 260; i++) {
    ctx.globalAlpha = 0.25 + rnd() * 0.65;
    ctx.fillStyle = rnd() < 0.1 ? '#ffd27a' : '#dfe9ff';
    ctx.beginPath();
    ctx.arc(rnd() * W, rnd() * H, rnd() * 1.5 + 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // A hero planet and the ship silhouette.
  const g = ctx.createRadialGradient(980, 300, 20, 980, 300, 190);
  g.addColorStop(0, '#58c98a');
  g.addColorStop(0.6, '#1c5a3a');
  g.addColorStop(1, '#05070f');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(980, 300, 190, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(220,230,255,0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(980, 300, 250, 60, -0.35, 0, Math.PI * 2);
  ctx.stroke();
  ctx.save();
  ctx.translate(1070, 640);
  ctx.rotate(-0.5);
  ctx.fillStyle = '#eaf2ff';
  ctx.beginPath();
  ctx.moveTo(0, -26);
  ctx.lineTo(16, 18);
  ctx.lineTo(0, 9);
  ctx.lineTo(-16, 18);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd27a';
  ctx.font = 'bold 64px system-ui, sans-serif';
  ctx.fillText('THE LONG LIGHT', 90, 250);
  ctx.fillStyle = '#eaf2ff';
  ctx.font = '24px system-ui, sans-serif';
  ctx.fillText('Chart the Ember Reach — twelve systems, forty-two worlds,', 92, 300);
  ctx.fillText('six lost relics, three ways home.', 92, 334);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#9fb2d8';
  ctx.fillText('A complete space exploration game: fly, scan, land, mine, trade,', 92, 390);
  ctx.fillText('sow gardens, recover relics, and fill the archive.', 92, 414);
  ctx.fillStyle = '#ffd27a';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('▶  Press ENTER to launch', 92, 480);
  ctx.fillStyle = '#9fb2d8';
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('WASD fly & drive · C scan · L land · E gather · F dig · V sow · R dock · J jump · G logbook', 92, 520);
  ctx.fillText('Seeded universe — ?seed=N fixes the Reach · ?selftest=1 checks the rules', 92, 546);
  if (game.saveExists) {
    ctx.fillStyle = '#58c98a';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText('A saved voyage exists — press O to continue it.', 92, 584);
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#5a6a8a';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('An original game. No network, no libraries, vanilla canvas.', W / 2, H - 24);
}

export function renderStation(ctx, game) {
  const station = game.station;
  ctx.fillStyle = 'rgba(4,6,12,0.86)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 60, 80, 560, 640, `⬢ ${station.name} — ${station.desc}`);
  panel(ctx, 660, 80, 560, 640, 'Station board');
  let y = 140;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#eaf2ff';
  ctx.fillText('REFITS — press 1–9, 0 for Mk track 10', 80, y);
  y += 26;
  REFITS.forEach((track, i) => {
    const level = refitLevel(game, track.id);
    const cost = refitCost(game, track.id);
    const key = i === 9 ? '0' : String(i + 1);
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillStyle = '#dfe9ff';
    const pips = '●'.repeat(level) + '○'.repeat(4 - level);
    ctx.fillText(`[${key}] ${track.name} ${pips}`, 80, y);
    ctx.fillStyle = '#9fb2d8';
    ctx.fillText(track.desc, 300, y);
    ctx.fillStyle = cost === null ? '#58c98a' : '#ffd27a';
    ctx.textAlign = 'right';
    ctx.fillText(cost === null ? 'MAX' : `${cost}c`, 600, y);
    ctx.textAlign = 'left';
    y += 24;
  });
  y += 12;
  ctx.fillStyle = '#eaf2ff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('TRADE — F buy 10 fuel (20c) · T sell ore · Y sell ice · U sell bio', 80, y);
  y += 26;
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillStyle = '#9fb2d8';
  for (const good of ['ore', 'ice', 'bio']) {
    ctx.fillText(`${good}: ${game[good]} aboard @ ${tradePrice(game, good, station)}c each`, 80, y);
    y += 22;
  }
  y += 6;
  ctx.fillStyle = '#eaf2ff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('CREW — press K to sign the next recruit (25c)', 80, y);
  y += 26;
  ctx.font = '14px system-ui, sans-serif';
  for (const member of CREW) {
    const aboard = game.crewRecruited.includes(member.id);
    ctx.fillStyle = aboard ? '#58c98a' : '#9fb2d8';
    ctx.fillText(`${aboard ? '✓' : '○'} ${member.name} — ${member.role}: ${member.bonus}`, 80, y);
    y += 22;
  }
  y += 8;
  ctx.fillStyle = '#eaf2ff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('Press P repair hull · B depart', 80, y);
  // Right panel: missions, factions, victories.
  let ry = 140;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillStyle = '#eaf2ff';
  ctx.fillText('MISSIONS', 680, ry);
  ry += 26;
  ctx.font = '14px system-ui, sans-serif';
  const offered = MISSIONS.filter((m) => !game.missionsActive.some((a) => a.id === m.id)).slice(0, 4);
  const missionKeys = ['A', 'C', 'D', 'E'];
  offered.forEach((m, i) => {
    ctx.fillStyle = '#dfe9ff';
    ctx.fillText(`[${missionKeys[i]}] ${m.title} — ${m.text} (+${m.pay}c)`, 680, ry);
    ry += 22;
  });
  if (game.missionsActive.length > 0) {
    ry += 6;
    ctx.fillStyle = '#58c98a';
    ctx.fillText('Active:', 680, ry);
    ry += 22;
    for (const m of game.missionsActive) {
      ctx.fillStyle = '#9fe8b8';
      ctx.fillText(`• ${m.title} — return when done`, 680, ry);
      ry += 22;
    }
  }
  ry += 10;
  ctx.fillStyle = '#eaf2ff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('FACTIONS', 680, ry);
  ry += 26;
  ctx.font = '14px system-ui, sans-serif';
  for (const f of FACTIONS) {
    ctx.fillStyle = f.color;
    ctx.fillText(`● ${f.name}: ${game.factions[f.id]} standing`, 680, ry);
    ry += 22;
    ctx.fillStyle = '#9fb2d8';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(`   ${f.desc}`, 680, ry);
    ctx.font = '14px system-ui, sans-serif';
    ry += 22;
  }
  ry += 8;
  ctx.fillStyle = '#eaf2ff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('VICTORY — THREE WAYS HOME', 680, ry);
  ry += 26;
  ctx.font = '14px system-ui, sans-serif';
  for (const v of victoryProgress(game)) {
    ctx.fillStyle = v.done ? '#58c98a' : '#dfe9ff';
    ctx.fillText(`${v.done ? '✓' : '○'} ${v.name}: ${v.have}/${v.need} — ${v.text}`, 680, ry);
    ry += 22;
  }
}

export function renderLogbook(ctx, game) {
  ctx.fillStyle = 'rgba(4,6,12,0.9)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 60, 70, 760, 660, '📖 LOGBOOK — the archive of the Reach');
  panel(ctx, 850, 70, 370, 660, 'Voyage');
  let y = 120;
  ctx.font = '14px system-ui, sans-serif';
  ctx.textAlign = 'left';
  const shown = game.discoveriesFound.slice(-16);
  for (const d of shown) {
    ctx.fillStyle = '#ffd27a';
    ctx.fillText(`✦ ${d.title}`, 80, y);
    ctx.fillStyle = '#9fb2d8';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(`   ${d.text}`, 80, y + 17);
    ctx.font = '14px system-ui, sans-serif';
    y += 38;
  }
  if (game.discoveriesFound.length === 0) {
    ctx.fillStyle = '#9fb2d8';
    ctx.fillText('No discoveries yet. Scan bodies (C) and dig on surfaces (F).', 80, y);
  }
  ctx.fillStyle = '#5a6a8a';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(`Showing ${shown.length} of ${game.discoveriesFound.length} discoveries · G or Esc to close`, 80, 700);
  let ry = 120;
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = '#eaf2ff';
  const rows = [
    `Day ${game.day} · ${game.universe.systems[game.systemIndex].name}`,
    `Systems visited ${game.stats.systemsVisited.length}/12`,
    `Bodies scanned ${game.scannedCount}/${game.universe.bodyCount}`,
    `Landings ${game.stats.landings} · Jumps ${game.stats.jumps}`,
    `Relics ${game.relicsFound.length}/6 · Gardens ${game.gardens.length}/3`,
    `Missions done ${game.missionsDone} · Active ${game.missionsActive.length}`,
    `Crew ${game.crew.length}: ${game.crew.map((c) => c.name).join(', ')}`,
  ];
  for (const row of rows) {
    ctx.fillText(row, 870, ry);
    ry += 26;
  }
  ry += 12;
  ctx.fillStyle = '#ffd27a';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('RELICS', 870, ry);
  ry += 26;
  ctx.font = '14px system-ui, sans-serif';
  for (const r of game.relicsFound) {
    ctx.fillStyle = '#e8c85e';
    ctx.fillText(`◆ ${r.title}`, 870, ry);
    ry += 22;
  }
  if (game.relicsFound.length === 0) {
    ctx.fillStyle = '#9fb2d8';
    ctx.fillText('None yet — relic worlds ring gold.', 870, ry);
    ry += 22;
  }
  ry += 12;
  ctx.fillStyle = '#ffd27a';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('RECENT LOG', 870, ry);
  ry += 26;
  ctx.font = '12px system-ui, sans-serif';
  for (const line of game.log.slice(-10)) {
    ctx.fillStyle = '#9fb2d8';
    ctx.fillText(line.slice(0, 44), 870, ry);
    ry += 18;
  }
}

export function renderEvent(ctx, game) {
  const event = game.event;
  ctx.fillStyle = 'rgba(4,6,12,0.82)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 320, 200, 640, 380, `⚠ ${event.title}`);
  ctx.font = '16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#eaf2ff';
  wrapText(ctx, event.text, 350, 280, 580, 24);
  let y = 360;
  event.choices.forEach((choice, i) => {
    ctx.fillStyle = '#1c2436';
    ctx.strokeStyle = '#3a4a6a';
    ctx.beginPath();
    ctx.rect(350, y, 580, 44, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffd27a';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(`[${i + 1}] ${choice.label}`, 368, y + 28);
    y += 56;
  });
  ctx.fillStyle = '#9fb2d8';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('Choose with 1, 2 or 3 — every choice changes the voyage.', 350, 540);
}

export function renderJumpPicker(ctx, game) {
  ctx.fillStyle = 'rgba(4,6,12,0.82)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 340, 130, 600, 540, 'Jump — choose a system');
  let y = 190;
  ctx.font = '15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  game.universe.systems.forEach((sys, i) => {
    const visited = game.stats.systemsVisited.includes(i);
    const current = i === game.systemIndex;
    ctx.fillStyle = current ? '#5a6a8a' : visited ? '#9fe8b8' : '#dfe9ff';
    ctx.fillText(`[${i + 1}] ${sys.name} — ${sys.star}${current ? '  ◄ YOU ARE HERE' : visited ? '  ✓ visited' : ''}`, 370, y);
    y += 30;
  });
  y += 10;
  ctx.fillStyle = '#ffd27a';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('Keys 1–9, 0, -, = to pick · Esc to stay', 370, y);
  y += 30;
  ctx.fillStyle = '#9fb2d8';
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText('Jump costs fuel and one day. One jump in three brings an event.', 370, y);
}

export function renderEnding(ctx, game) {
  const v = game.ending;
  ctx.fillStyle = '#05070f';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd27a';
  ctx.font = 'bold 48px system-ui, sans-serif';
  ctx.fillText(v ? v.name.toUpperCase() : 'THE VOYAGE ENDS', W / 2, 220);
  ctx.fillStyle = '#eaf2ff';
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText(v ? v.text : 'The Long Light comes home.', W / 2, 280);
  ctx.fillStyle = '#9fb2d8';
  ctx.font = '17px system-ui, sans-serif';
  const lines = [
    `Days out: ${game.day} · Systems visited: ${game.stats.systemsVisited.length}/12`,
    `Bodies scanned: ${game.scannedCount} · Discoveries: ${game.discoveriesFound.length}/54`,
    `Relics: ${game.relicsFound.length}/6 · Gardens: ${game.gardens.length}/3 · Missions: ${game.missionsDone}`,
    `Ore mined: ${game.stats.mined} · Data gathered: ${game.data}`,
  ];
  lines.forEach((line, i) => ctx.fillText(line, W / 2, 340 + i * 32));
  ctx.fillStyle = '#ffd27a';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('Press ENTER to sail again', W / 2, 520);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
}
