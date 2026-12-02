// player.js — Pip the skater: snappy acceleration, friction, dash.
// His body is drawn by characters.js; this file owns how he moves.

import { COLORS } from "./palette.js";
import { drawSkaterFigure, drawSkaterGhost } from "./characters.js";
import { clampToArena } from "./physics.js";
import { movementVector, mousePosition } from "./input.js";
import { playDashSound } from "./audio.js";

const ACCEL = 2600;
const FRICTION = 6.5;
const DASH_SPEED = 1150;
const DASH_TIME = 0.16;
const DASH_COOLDOWN = 0.42;

export function createPlayer(x, y) {
  return {
    x,
    y,
    vx: 0,
    vy: 0,
    radius: 20,
    dashTimer: 0,
    dashCooldown: 0,
    dashDirX: 1,
    dashDirY: 0,
    invulnTimer: 0,
    trail: [],
    anim: 0,
    alive: true,
  };
}

export function isDashing(player) {
  return player.dashTimer > 0;
}

export function startDash(state, player, useMouse) {
  if (player.dashCooldown > 0 || player.dashTimer > 0) return false;
  const move = movementVector();
  let dx = move.x;
  let dy = move.y;
  if (dx === 0 && dy === 0) {
    if (useMouse) {
      const m = mousePosition();
      dx = m.x - player.x;
      dy = m.y - player.y;
      const len = Math.hypot(dx, dy) || 1;
      dx /= len;
      dy /= len;
    } else if (player.vx !== 0 || player.vy !== 0) {
      const len = Math.hypot(player.vx, player.vy);
      dx = player.vx / len;
      dy = player.vy / len;
    } else {
      dx = player.dashDirX;
      dy = player.dashDirY;
    }
  }
  player.dashDirX = dx;
  player.dashDirY = dy;
  player.vx = dx * DASH_SPEED;
  player.vy = dy * DASH_SPEED;
  // Roguelike LONG DASH / FAST RECHARGE perks stretch these base numbers.
  player.dashTimer = DASH_TIME * (state?.mods?.dashTimeMul ?? 1);
  player.dashCooldown = DASH_COOLDOWN * (state?.mods?.dashCooldownMul ?? 1);
  playDashSound();
  return true;
}

export function updatePlayerMovement(player, dt) {
  const move = movementVector();
  if (player.dashTimer <= 0) {
    player.vx += move.x * ACCEL * dt;
    player.vy += move.y * ACCEL * dt;
  }
  const damp = Math.exp(-FRICTION * dt);
  if (player.dashTimer <= 0) {
    player.vx *= damp;
    player.vy *= damp;
  }
  player.x += player.vx * dt;
  player.y += player.vy * dt;
  player.anim += dt * (2.2 + Math.hypot(player.vx, player.vy) * 0.045);
  if (player.dashTimer > 0) player.dashTimer -= dt;
  if (player.dashCooldown > 0) player.dashCooldown -= dt;
  if (player.invulnTimer > 0) player.invulnTimer -= dt;
  clampToArena(player);
  player.trail.unshift({ x: player.x, y: player.y, dashing: isDashing(player) });
  if (player.trail.length > 14) player.trail.pop();
}

export function drawPlayer(ctx, player) {
  // Dash trail: fading skater ghosts, scarf and all, shrinking away.
  for (let i = player.trail.length - 1; i >= 1; i -= 1) {
    const t = player.trail[i];
    if (!t.dashing) continue;
    const shrink = 1 - i / (player.trail.length + 4);
    drawSkaterGhost(ctx, t.x, t.y, (player.radius - 3) * shrink + 4, 0.16 + 0.12 * shrink);
  }
  ctx.globalAlpha = 1;
  if (player.invulnTimer > 0 && Math.floor(player.invulnTimer * 12) % 2 === 0) {
    ctx.globalAlpha = 0.45;
  }
  // Pip himself: he faces his travel, and leans into a dash.
  const speed = Math.hypot(player.vx, player.vy);
  let face = player.dashDirX >= 0 ? 1 : -1;
  if (!isDashing(player) && Math.abs(player.vx) > 30) face = player.vx >= 0 ? 1 : -1;
  const bob = speed > 30 && !isDashing(player) ? Math.sin(player.anim * 2.2) * 1.6 : 0;
  drawSkaterFigure(ctx, player.x, player.y + bob, 1, {
    face,
    dashing: isDashing(player),
    t: player.anim,
  });
  ctx.globalAlpha = 1;
  if (isDashing(player)) {
    ctx.lineWidth = 4;
    ctx.strokeStyle = COLORS.ink;
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.radius + 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = COLORS.playerLight;
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.radius + 13, 0, Math.PI * 2);
    ctx.stroke();
  }
}
