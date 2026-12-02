// render.js — arena, risograph sprites and floating score popups.

import { ARENA, COLORS } from "./palette.js";
import { drawPlayer } from "./player.js";
import { drawEnemy } from "./enemies.js";

export function drawArena(ctx) {
  ctx.fillStyle = COLORS.paper;
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  // Faint dot grid on the bone paper.
  ctx.fillStyle = COLORS.paperDot;
  for (let x = 48; x < ARENA.width; x += 48) {
    for (let y = 48; y < ARENA.height; y += 48) {
      ctx.fillRect(x - 2, y - 2, 4, 4);
    }
  }
  // Ink wall with an offset colour plate.
  ctx.strokeStyle = COLORS.dangerDark;
  ctx.lineWidth = 6;
  ctx.strokeRect(ARENA.wall + 3, ARENA.wall + 3, ARENA.width - ARENA.wall * 2, ARENA.height - ARENA.wall * 2);
  ctx.strokeStyle = COLORS.ink;
  ctx.strokeRect(ARENA.wall, ARENA.wall, ARENA.width - ARENA.wall * 2, ARENA.height - ARENA.wall * 2);
}

// Generic risograph helper: colour plate offset ~2px under the ink plate.
export function drawSpriteWithInkPlate(ctx, x, y, drawShape, fill) {
  ctx.save();
  ctx.translate(x + 2, y + 2);
  drawShape(ctx);
  ctx.fillStyle = COLORS.ink;
  ctx.globalAlpha = 0.35;
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(x, y);
  drawShape(ctx);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = COLORS.ink;
  ctx.stroke();
  ctx.restore();
  ctx.globalAlpha = 1;
}

export function drawParticles(ctx, state) {
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life * 2);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;
}

export function drawFloatingTexts(ctx, state) {
  ctx.textAlign = "center";
  for (const t of state.floatingTexts) {
    const a = Math.max(0, t.life / t.maxLife);
    ctx.globalAlpha = a;
    ctx.font = `900 ${t.size}px system-ui, sans-serif`;
    ctx.lineWidth = 5;
    ctx.strokeStyle = COLORS.ink;
    ctx.strokeText(t.text, t.x, t.y);
    ctx.fillStyle = t.color;
    ctx.fillText(t.text, t.x, t.y);
  }
  ctx.globalAlpha = 1;
}

export function drawWorld(ctx, state) {
  ctx.save();
  if (state.shake > 0) {
    const s = state.shake * 10;
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }
  drawArena(ctx);
  for (const e of state.enemies) {
    if (e.alive) drawEnemy(ctx, e);
  }
  if (state.player) drawPlayer(ctx, state.player);
  drawParticles(ctx, state);
  drawFloatingTexts(ctx, state);
  ctx.restore();
}
