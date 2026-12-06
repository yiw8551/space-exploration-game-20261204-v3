// Surface rendering for THE LONG LIGHT: the rover's tile field, nodes, dig
// sites, hazards and the landing pad, drawn as one readable frame.
import { TILE, FIELD_W, FIELD_H } from './rover.js';

const TILE_COLORS = {
  plain: '#2a2118',
  rock: '#4a4238',
  crater: '#1c1610',
  hazard: '#5e2a1a',
  node: '#2a2118',
  dig: '#2a2118',
};

const NODE_COLORS = { ore: '#e8c85e', ice: '#a8d8e8', bio: '#58c98a' };

export function renderSurface(ctx, game) {
  const surface = game.surface;
  const W = 1280;
  const H = 800;
  const body = surface.body;
  ctx.fillStyle = '#0a0d18';
  ctx.fillRect(0, 0, W, H);
  // Sky band with the planet's star and a big horizon moon, below the HUD.
  const sky = ctx.createLinearGradient(0, 90, 0, 190);
  sky.addColorStop(0, '#120e24');
  sky.addColorStop(1, body.color + '44');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 90, W, 100);
  ctx.fillStyle = '#fff6dd';
  ctx.beginPath();
  ctx.arc(1215, 168, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#eaf2ff';
  ctx.fillText(`⬢ ${body.name} — ${body.typeLabel}`, 24, 128);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillStyle = '#9fb2d8';
  ctx.fillText(`Hazard: ${body.hazard}  ·  Ore ${body.ore} · Ice ${body.ice} · Bio ${body.bio}`, 24, 150);
  ctx.fillStyle = '#ffd27a';
  ctx.fillText('WASD drive · E gather · F dig · V sow garden · B return to ship', 24, 172);
  // Surface status, top right of the sky band.
  const dug = surface.digs.filter((d) => d.found).length;
  const status = `Dig sites ${dug}/${surface.digs.length} · Nodes left ${surface.nodes.filter((n) => n.amount > 0).length} · Mined here ${surface.mined}`;
  ctx.font = '13px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#dfe9ff';
  ctx.fillText(status, W - 24, 128);
  ctx.textAlign = 'left';

  const ox = 40;
  const oy = 190;
  // Tiles.
  for (let y = 0; y < FIELD_H; y++) {
    for (let x = 0; x < FIELD_W; x++) {
      const kind = surface.tiles[y][x];
      ctx.fillStyle = TILE_COLORS[kind] || '#2a2118';
      ctx.fillRect(ox + x * TILE, oy + y * TILE, TILE - 1, TILE - 1);
      if (kind === 'crater') {
        ctx.strokeStyle = '#0a0806';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ox + x * TILE + 20, oy + y * TILE + 20, 10, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (kind === 'hazard') {
        ctx.fillStyle = '#ff7a5e';
        ctx.font = 'bold 16px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('!', ox + x * TILE + 20, oy + y * TILE + 27);
      }
      if (kind === 'rock') {
        ctx.fillStyle = '#6a6258';
        ctx.beginPath();
        ctx.arc(ox + x * TILE + 20, oy + y * TILE + 22, 9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  // Resource nodes.
  for (const node of surface.nodes) {
    if (node.amount <= 0) continue;
    const cx = ox + node.x * TILE + 20;
    const cy = oy + node.y * TILE + 20;
    ctx.fillStyle = NODE_COLORS[node.kind];
    ctx.beginPath();
    ctx.arc(cx, cy, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0a0d18';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(node.kind === 'ore' ? '◈' : node.kind === 'ice' ? '❄' : '✿', cx, cy + 4);
    ctx.fillStyle = '#eaf2ff';
    ctx.font = '10px system-ui, sans-serif';
    ctx.fillText(String(node.amount), cx, cy + 24);
  }
  // Dig sites.
  for (const dig of surface.digs) {
    if (dig.found) continue;
    const cx = ox + dig.x * TILE + 20;
    const cy = oy + dig.y * TILE + 20;
    ctx.strokeStyle = '#ffd27a';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    ctx.strokeRect(cx - 14, cy - 14, 28, 28);
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffd27a';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('?', cx, cy + 5);
  }
  // Landing pad.
  const px = ox + surface.pad.x * TILE + 20;
  const py = oy + surface.pad.y * TILE + 20;
  ctx.strokeStyle = '#8fc4ff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(px, py, 18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#8fc4ff';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('H', px, py + 4);
  // The rover.
  const rover = surface.rover;
  const rx = ox + rover.x * TILE;
  const ry = oy + rover.y * TILE;
  ctx.save();
  ctx.translate(rx, ry);
  ctx.rotate(rover.angle);
  ctx.fillStyle = '#eaf2ff';
  ctx.strokeStyle = '#8fc4ff';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.rect(-14, -9, 28, 18, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ff9a7a';
  ctx.beginPath();
  ctx.arc(8, 0, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c2436';
  ctx.fillRect(-14, -12, 6, 4);
  ctx.fillRect(-14, 8, 6, 4);
  ctx.fillRect(8, -12, 6, 4);
  ctx.fillRect(8, 8, 6, 4);
  ctx.restore();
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
