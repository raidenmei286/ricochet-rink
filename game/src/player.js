// player.js — the ultramarine puck: snappy acceleration, friction, dash.

import { COLORS } from "./palette.js";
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
    alive: true,
  };
}

export function isDashing(player) {
  return player.dashTimer > 0;
}

export function startDash(player, useMouse) {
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
  player.dashTimer = DASH_TIME;
  player.dashCooldown = DASH_COOLDOWN;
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
  if (player.dashTimer > 0) player.dashTimer -= dt;
  if (player.dashCooldown > 0) player.dashCooldown -= dt;
  if (player.invulnTimer > 0) player.invulnTimer -= dt;
  clampToArena(player);
  player.trail.unshift({ x: player.x, y: player.y, dashing: isDashing(player) });
  if (player.trail.length > 14) player.trail.pop();
}

export function drawPlayer(ctx, player) {
  // Dash trail: fading ultramarine ghosts.
  for (let i = player.trail.length - 1; i >= 2; i -= 2) {
    const t = player.trail[i];
    if (!t.dashing) continue;
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = COLORS.player;
    ctx.beginPath();
    ctx.arc(t.x, t.y, player.radius - 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (player.invulnTimer > 0 && Math.floor(player.invulnTimer * 12) % 2 === 0) {
    ctx.globalAlpha = 0.45;
  }
  // Risograph colour plate, offset under the ink plate.
  ctx.fillStyle = COLORS.playerLight;
  ctx.beginPath();
  ctx.arc(player.x + 2, player.y + 2, player.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.player;
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = COLORS.ink;
  ctx.stroke();
  // Direction pip.
  ctx.fillStyle = COLORS.white;
  ctx.beginPath();
  ctx.arc(
    player.x + player.dashDirX * 9,
    player.y + player.dashDirY * 9,
    5,
    0,
    Math.PI * 2,
  );
  ctx.fill();
  ctx.globalAlpha = 1;
  if (isDashing(player)) {
    ctx.lineWidth = 4;
    ctx.strokeStyle = COLORS.ink;
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.radius + 7, 0, Math.PI * 2);
    ctx.stroke();
  }
}
