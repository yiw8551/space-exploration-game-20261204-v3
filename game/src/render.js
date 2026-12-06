// Star-map rendering for THE LONG LIGHT: the Reach as one readable frame —
// starfield, nebula, orbit rings, bodies with labels, stations, the ship.
import { bodyPosition } from './universe.js';
import { nearestBody, nearestStation } from './ship.js';

function starfield(ctx, seed, w, h) {
  let s = seed;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = 0; i < 220; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const r = rnd() * 1.4 + 0.3;
    const a = 0.25 + rnd() * 0.65;
    ctx.globalAlpha = a;
    ctx.fillStyle = rnd() < 0.12 ? '#ffd27a' : '#dfe9ff';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function nebula(ctx, system, w, h) {
  const g = ctx.createRadialGradient(system.x, system.y, 20, system.x, system.y, 420);
  g.addColorStop(0, system.nebula);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.globalAlpha = 1;
}

function drawBody(ctx, game, system, body, time, hover, labelDy = 0) {
  const p = bodyPosition(system, body, time);
  // Orbit ring.
  ctx.strokeStyle = 'rgba(160,180,220,0.16)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(system.x, system.y, body.orbit, body.orbit * 0.72, 0, 0, Math.PI * 2);
  ctx.stroke();
  // Planet disc with a lit edge.
  const g = ctx.createRadialGradient(p.x - body.radius * 0.35, p.y - body.radius * 0.35, 2, p.x, p.y, body.radius);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.25, body.color);
  g.addColorStop(1, '#0a0d18');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(p.x, p.y, body.radius, 0, Math.PI * 2);
  ctx.fill();
  if (body.type === 'gasmoon' || body.type === 'ice') {
    ctx.strokeStyle = 'rgba(220,230,255,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, body.radius * 1.6, body.radius * 0.45, -0.4, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (body.type === 'volcanic') {
    ctx.fillStyle = '#ffdf6b';
    ctx.beginPath();
    ctx.arc(p.x - 4, p.y + 3, 2.5, 0, Math.PI * 2);
    ctx.arc(p.x + 6, p.y - 5, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  if (body.type === 'relic') {
    ctx.strokeStyle = '#e8c85e';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(p.x, p.y, body.radius + 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // Label: name + type, with a scanned tick; shifted down when another
  // body's label would collide with it.
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const label = `${body.name}${body.scanned ? ' ✓' : ''}`;
  const tw = ctx.measureText(label).width;
  ctx.fillStyle = 'rgba(5,8,16,0.72)';
  ctx.fillRect(p.x - tw / 2 - 5, p.y + body.radius + 4 + labelDy, tw + 10, 18);
  ctx.fillStyle = body.scanned ? '#9fe8b8' : '#dfe9ff';
  ctx.fillText(label, p.x, p.y + body.radius + 17 + labelDy);
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = '#9fb2d8';
  ctx.fillText(body.typeLabel, p.x, p.y + body.radius + 32 + labelDy);
  if (hover && hover.body === body) {
    ctx.strokeStyle = '#ffd27a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, body.radius + 12, 0, Math.PI * 2);
    ctx.stroke();
  }
  return p;
}

function drawStation(ctx, game, system) {
  const station = game.universe.stations.find((s) => s.system === system.index);
  if (!station) return;
  const x = system.x + 150;
  const y = system.y - 110;
  ctx.fillStyle = '#1c2436';
  ctx.strokeStyle = '#ffd27a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.rect(x - 26, y - 12, 52, 24, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffd27a';
  ctx.fillRect(x - 18, y - 4, 36, 3);
  ctx.fillRect(x - 3, y - 20, 6, 8);
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd27a';
  ctx.fillText(`⬢ ${station.name}`, x, y - 26);
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = '#9fb2d8';
  ctx.fillText('STATION — press R to dock', x, y + 30);
}

function drawShip(ctx, game) {
  const ship = game.ship;
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle + Math.PI / 2);
  if (ship.thrust) {
    const flick = 10 + Math.random() * 8;
    const g = ctx.createLinearGradient(0, 10, 0, 10 + flick + 12);
    g.addColorStop(0, '#ffd27a');
    g.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-4, 10);
    ctx.lineTo(0, 10 + flick + 12);
    ctx.lineTo(4, 10);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#eaf2ff';
  ctx.strokeStyle = '#8fc4ff';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(9, 10);
  ctx.lineTo(0, 5);
  ctx.lineTo(-9, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ff9a7a';
  ctx.beginPath();
  ctx.arc(0, -2, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#eaf2ff';
  ctx.fillText('THE LONG LIGHT', ship.x, ship.y + 26);
}

export function renderMap(ctx, game) {
  const W = 1280;
  const H = 800;
  const system = game.universe.systems[game.systemIndex];
  ctx.fillStyle = '#05070f';
  ctx.fillRect(0, 0, W, H);
  nebula(ctx, system, W, H);
  starfield(ctx, game.seed + game.systemIndex * 7919, W, H);
  // The star.
  const sg = ctx.createRadialGradient(system.x, system.y, 4, system.x, system.y, 60);
  sg.addColorStop(0, '#ffffff');
  sg.addColorStop(0.35, system.starColor);
  sg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.arc(system.x, system.y, 60, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff6dd';
  ctx.beginPath();
  ctx.arc(system.x, system.y, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText(`☀ ${system.name} — ${system.star}`, system.x, system.y - 78);
  const near = nearestBody(game);
  const nearStation = nearestStation(game);
  // Label de-collision: bodies that bunch together get their labels stepped down.
  const placed = [];
  for (const body of system.bodies) {
    const p = bodyPosition(system, body, game.time);
    let dy = 0;
    for (let tries = 0; tries < 4; tries++) {
      const box = { x0: p.x - 75, x1: p.x + 75, y0: p.y + body.radius + 4 + dy, y1: p.y + body.radius + 36 + dy };
      const clash = placed.some((q) => box.y0 < q.y1 && box.y1 > q.y0 && box.x0 < q.x1 && box.x1 > q.x0);
      if (!clash) {
        placed.push(box);
        break;
      }
      dy += 20;
    }
    drawBody(ctx, game, system, body, game.time, near && near.dist < 220 ? near : null, dy);
  }
  drawStation(ctx, game, system);
  // Jump lanes to the four nearest systems only: a readable chart, not a web.
  ctx.strokeStyle = 'rgba(143,196,255,0.25)';
  ctx.setLineDash([6, 6]);
  ctx.lineWidth = 1;
  const lanes = game.universe.systems
    .filter((o) => o.index !== system.index)
    .map((o) => ({ o, d: Math.hypot(o.x - system.x, o.y - system.y) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, 4);
  for (const { o } of lanes) {
    ctx.beginPath();
    ctx.moveTo(system.x, system.y);
    ctx.lineTo(o.x, o.y);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  drawShip(ctx, game);
  // Context hints at the bottom.
  ctx.font = '13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#9fb2d8';
  let hint = 'WASD fly · C scan · L land';
  if (near && near.dist < 90) hint += ` · L LAND ON ${near.body.name.toUpperCase()}`;
  else if (near && near.dist < 220) hint += ` · C SCAN ${near.body.name.toUpperCase()}`;
  if (nearStation && nearStation.dist < 170) hint += ' · R DOCK';
  hint += ' · J jump · G logbook · M mute';
  ctx.fillStyle = 'rgba(5,8,16,0.72)';
  ctx.fillRect(16, H - 34, ctx.measureText(hint).width + 20, 24);
  ctx.fillStyle = '#dfe9ff';
  ctx.fillText(hint, 26, H - 17);
  if (game.message && game.time - game.messageAt < 4) {
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    const tw = ctx.measureText(game.message).width;
    ctx.fillStyle = 'rgba(5,8,16,0.8)';
    ctx.fillRect(W / 2 - tw / 2 - 12, 116, tw + 24, 30);
    ctx.fillStyle = '#ffd27a';
    ctx.fillText(game.message, W / 2, 136);
  }
}
