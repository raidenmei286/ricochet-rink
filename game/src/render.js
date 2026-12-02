// render.js — the rink: layered risograph detail (ice markings, scuffs,
// scratches, twinkling frost sparkle, cabinet frame), sprites and popups.

import { ARENA, COLORS } from "./palette.js";
import { createSeededRandom } from "./random.js";
import { drawPlayer } from "./player.js";
import { drawEnemy } from "./enemies.js";

// Deterministic surface wear, generated once from a fixed seed so every
// frame (and every screenshot) shows the same rink.
const wear = (() => {
  const rng = createSeededRandom(20261202);
  const scuffs = [];
  for (let i = 0; i < 110; i++) {
    scuffs.push({
      x: 60 + rng() * (ARENA.width - 120),
      y: 60 + rng() * (ARENA.height - 120),
      len: 8 + rng() * 30,
      ang: rng() * Math.PI,
      a: 0.04 + rng() * 0.07,
    });
  }
  const scratches = [];
  for (let i = 0; i < 46; i++) {
    scratches.push({
      x: 50 + rng() * (ARENA.width - 100),
      y: 50 + rng() * (ARENA.height - 100),
      len: 20 + rng() * 60,
      ang: (rng() - 0.5) * 0.9,
      a: 0.12 + rng() * 0.16,
    });
  }
  const sparkles = [];
  for (let i = 0; i < 30; i++) {
    sparkles.push({
      x: 44 + rng() * (ARENA.width - 88),
      y: 44 + rng() * (ARENA.height - 88),
      phase: rng() * Math.PI * 2,
      size: 3 + rng() * 4,
    });
  }
  return { scuffs, scratches, sparkles };
})();

function drawIceMarkings(ctx) {
  const cx = ARENA.width / 2;
  const cy = ARENA.height / 2;
  ctx.save();
  ctx.globalAlpha = 0.32;
  ctx.strokeStyle = COLORS.playerLight;
  ctx.lineWidth = 6;
  // Centre line and centre circle.
  ctx.beginPath();
  ctx.moveTo(cx, ARENA.wall + 6);
  ctx.lineTo(cx, ARENA.height - ARENA.wall - 6);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 108, 0, Math.PI * 2);
  ctx.stroke();
  // Face-off circles in the four quadrants.
  for (const [fx, fy] of [[330, 235], [950, 235], [330, 565], [950, 565]]) {
    ctx.beginPath();
    ctx.arc(fx, fy, 62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = COLORS.playerLight;
    ctx.beginPath();
    ctx.arc(fx, fy, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  // Goal creases left and right.
  ctx.strokeStyle = COLORS.danger;
  ctx.globalAlpha = 0.3;
  for (const gx of [ARENA.wall + 4, ARENA.width - ARENA.wall - 4]) {
    ctx.beginPath();
    ctx.arc(gx, cy, 58, gx < cx ? -Math.PI / 2 : Math.PI / 2, gx < cx ? Math.PI / 2 : Math.PI * 1.5);
    ctx.stroke();
  }
  ctx.restore();
}

function drawWear(ctx) {
  ctx.save();
  ctx.lineCap = "round";
  for (const s of wear.scuffs) {
    ctx.globalAlpha = s.a;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(s.x + Math.cos(s.ang) * s.len, s.y + Math.sin(s.ang) * s.len);
    ctx.stroke();
  }
  for (const s of wear.scratches) {
    ctx.globalAlpha = s.a;
    ctx.strokeStyle = COLORS.white;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(s.x + Math.cos(s.ang) * s.len, s.y + Math.sin(s.ang) * s.len);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSparkles(ctx, time) {
  ctx.save();
  ctx.strokeStyle = COLORS.goldDark;
  ctx.lineWidth = 2;
  for (const s of wear.sparkles) {
    const tw = 0.5 + 0.5 * Math.sin(time * 2.2 + s.phase);
    ctx.globalAlpha = 0.1 + 0.3 * tw;
    const r = s.size * (0.7 + 0.5 * tw);
    ctx.beginPath();
    ctx.moveTo(s.x - r, s.y);
    ctx.lineTo(s.x + r, s.y);
    ctx.moveTo(s.x, s.y - r);
    ctx.lineTo(s.x, s.y + r);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCabinetFrame(ctx) {
  // Outer cabinet: a slim ink edge and gold pinstripe that stay clear of
  // the HUD label row, plus corner screws.
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, ARENA.width - 6, ARENA.height - 6);
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, ARENA.width - 20, ARENA.height - 20);
  for (const [x, y] of [[17, 17], [ARENA.width - 17, 17], [17, ARENA.height - 17], [ARENA.width - 17, ARENA.height - 17]]) {
    ctx.fillStyle = COLORS.paper;
    ctx.beginPath();
    ctx.arc(x, y, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.ink;
    ctx.beginPath();
    ctx.arc(x, y, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawArena(ctx, state) {
  const grad = ctx.createLinearGradient(0, 0, 0, ARENA.height);
  grad.addColorStop(0, COLORS.paper);
  grad.addColorStop(1, COLORS.paperWarm);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  // Faint dot grid on the bone paper.
  ctx.fillStyle = COLORS.paperDot;
  for (let x = 48; x < ARENA.width; x += 48) {
    for (let y = 48; y < ARENA.height; y += 48) {
      ctx.fillRect(x - 2, y - 2, 4, 4);
    }
  }
  drawIceMarkings(ctx);
  drawWear(ctx);
  drawSparkles(ctx, state ? state.time : 0);
  // Soft inner shadow just inside the wall, then the wall itself.
  ctx.strokeStyle = "rgba(20, 20, 20, 0.10)";
  ctx.lineWidth = 14;
  ctx.strokeRect(ARENA.wall + 8, ARENA.wall + 8, ARENA.width - ARENA.wall * 2 - 16, ARENA.height - ARENA.wall * 2 - 16);
  ctx.strokeStyle = COLORS.dangerDark;
  ctx.lineWidth = 6;
  ctx.strokeRect(ARENA.wall + 3, ARENA.wall + 3, ARENA.width - ARENA.wall * 2, ARENA.height - ARENA.wall * 2);
  ctx.strokeStyle = COLORS.ink;
  ctx.strokeRect(ARENA.wall, ARENA.wall, ARENA.width - ARENA.wall * 2, ARENA.height - ARENA.wall * 2);
  drawCabinetFrame(ctx);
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
  // Impact sparks as short streaks along their velocity, square head last.
  ctx.lineCap = "round";
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life * 2);
    ctx.strokeStyle = p.color;
    ctx.lineWidth = Math.max(1.5, p.size * 0.55);
    ctx.beginPath();
    ctx.moveTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;
}

export function drawFloatingTexts(ctx, state) {
  ctx.textAlign = "center";
  for (const t of state.floatingTexts) {
    const a = Math.max(0, t.life / t.maxLife);
    ctx.font = `900 ${t.size}px system-ui, sans-serif`;
    // Ink drop plate first, so the number sits IN the page, not on it.
    ctx.globalAlpha = a * 0.35;
    ctx.fillStyle = COLORS.ink;
    ctx.fillText(t.text, t.x + 3, t.y + 3);
    ctx.globalAlpha = a;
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
  drawArena(ctx, state);
  for (const e of state.enemies) {
    if (e.alive) drawEnemy(ctx, e);
  }
  if (state.player) drawPlayer(ctx, state.player);
  drawParticles(ctx, state);
  drawFloatingTexts(ctx, state);
  ctx.restore();
}
