// enemies.js — the four vermilion threats. Each type has its own movement
// brain and its own silhouette so the danger is readable at a glance.

import { COLORS, ENEMY_SILHOUETTES } from "./palette.js";
import { clampToArena } from "./physics.js";
import { randRange } from "./random.js";

const SPEEDS = { chaser: 148, charger: 120, orbiter: 165, spinner: 215 };
const RADII = { chaser: 21, charger: 22, orbiter: 20, spinner: 19 };

export function spawnEnemy(rng, type, x, y) {
  return {
    type,
    x,
    y,
    vx: randRange(rng, -40, 40),
    vy: randRange(rng, -40, 40),
    radius: RADII[type],
    alive: true,
    flying: false,
    flyingTimer: 0,
    spin: randRange(rng, 0, Math.PI * 2),
    state: "roam",
    stateTimer: randRange(rng, 0.6, 1.4),
    dashVx: 0,
    dashVy: 0,
    orbitPhase: randRange(rng, 0, Math.PI * 2),
    grazed: false,
    flashTimer: 0,
  };
}

function steer(enemy, targetX, targetY, speed, dt, turn) {
  const dx = targetX - enemy.x;
  const dy = targetY - enemy.y;
  const len = Math.hypot(dx, dy) || 1;
  enemy.vx += ((dx / len) * speed - enemy.vx) * Math.min(1, turn * dt);
  enemy.vy += ((dy / len) * speed - enemy.vy) * Math.min(1, turn * dt);
}

export function updateChaser(enemy, player, dt) {
  steer(enemy, player.x, player.y, SPEEDS.chaser, dt, 3.2);
}

export function updateCharger(enemy, player, dt) {
  enemy.stateTimer -= dt;
  if (enemy.state === "roam") {
    steer(enemy, player.x, player.y, SPEEDS.charger, dt, 2.2);
    if (enemy.stateTimer <= 0) {
      enemy.state = "telegraph";
      enemy.stateTimer = 0.55;
      enemy.flashTimer = 0;
    }
  } else if (enemy.state === "telegraph") {
    enemy.vx *= 0.8;
    enemy.vy *= 0.8;
    enemy.flashTimer += dt;
    if (enemy.stateTimer <= 0) {
      const dx = player.x - enemy.x;
      const dy = player.y - enemy.y;
      const len = Math.hypot(dx, dy) || 1;
      enemy.dashVx = (dx / len) * 640;
      enemy.dashVy = (dy / len) * 640;
      enemy.state = "charge";
      enemy.stateTimer = 0.42;
    }
  } else if (enemy.state === "charge") {
    enemy.vx = enemy.dashVx;
    enemy.vy = enemy.dashVy;
    if (enemy.stateTimer <= 0) {
      enemy.state = "roam";
      enemy.stateTimer = 0.8 + (Math.abs(Math.sin(enemy.spin)) * 0.8);
    }
  }
}

export function updateOrbiter(enemy, player, dt) {
  enemy.orbitPhase += dt * 2.4;
  const tx = player.x + Math.cos(enemy.orbitPhase) * 170;
  const ty = player.y + Math.sin(enemy.orbitPhase) * 170;
  steer(enemy, tx, ty, SPEEDS.orbiter, dt, 2.6);
}

export function updateSpinner(enemy, player, dt) {
  enemy.spin += dt * 10;
  steer(enemy, player.x, player.y, SPEEDS.spinner, dt, 1.7);
}

const UPDATERS = {
  chaser: updateChaser,
  charger: updateCharger,
  orbiter: updateOrbiter,
  spinner: updateSpinner,
};

export function updateEnemy(enemy, player, dt) {
  if (enemy.flying) {
    enemy.flyingTimer -= dt;
    enemy.spin += dt * 14;
    const damp = Math.exp(-1.05 * dt);
    enemy.vx *= damp;
    enemy.vy *= damp;
    if (enemy.flyingTimer <= 0 || Math.hypot(enemy.vx, enemy.vy) < 190) {
      enemy.flying = false;
      enemy.flyingTimer = 0;
    }
  } else {
    UPDATERS[enemy.type](enemy, player, dt);
  }
  enemy.x += enemy.vx * dt;
  enemy.y += enemy.vy * dt;
  clampToArena(enemy);
}

function pathShape(ctx, kind, r) {
  ctx.beginPath();
  if (kind === "square") {
    ctx.rect(-r, -r, r * 2, r * 2);
  } else if (kind === "chevron") {
    ctx.moveTo(r + 6, 0);
    ctx.lineTo(-r, -r);
    ctx.lineTo(-r + 9, 0);
    ctx.lineTo(-r, r);
    ctx.closePath();
  } else if (kind === "ring") {
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.moveTo(r - 10, 0);
    ctx.arc(0, 0, r - 10, 0, Math.PI * 2, true);
  } else {
    // diamond
    ctx.moveTo(0, -r - 3);
    ctx.lineTo(r + 3, 0);
    ctx.lineTo(0, r + 3);
    ctx.lineTo(-r - 3, 0);
    ctx.closePath();
  }
}

export function drawEnemy(ctx, enemy) {
  const kind = ENEMY_SILHOUETTES[enemy.type];
  ctx.save();
  ctx.translate(enemy.x, enemy.y);
  let angle = 0;
  if (enemy.type === "charger") {
    angle = Math.atan2(enemy.vy, enemy.vx);
    if (enemy.state === "charge" || enemy.state === "telegraph") {
      angle = Math.atan2(
        enemy.state === "charge" ? enemy.dashVy : enemy.vy,
        enemy.state === "charge" ? enemy.dashVx : enemy.vx,
      );
    }
  }
  if (enemy.type === "spinner" || enemy.flying) angle = enemy.spin;
  ctx.rotate(angle);
  // Colour plate offset under the ink plate (risograph signature).
  ctx.save();
  ctx.translate(2, 2);
  pathShape(ctx, kind, enemy.radius);
  ctx.fillStyle = COLORS.dangerDark;
  ctx.fill("evenodd");
  ctx.restore();
  pathShape(ctx, kind, enemy.radius);
  ctx.fillStyle = COLORS.danger;
  ctx.fill("evenodd");
  ctx.lineWidth = 5;
  ctx.strokeStyle = COLORS.ink;
  ctx.stroke();
  ctx.restore();
  // Charger telegraph: flashing vermilion outline anyone can read.
  if (enemy.type === "charger" && enemy.state === "telegraph") {
    if (Math.floor(enemy.flashTimer * 14) % 2 === 0) {
      ctx.lineWidth = 5;
      ctx.strokeStyle = COLORS.danger;
      ctx.beginPath();
      ctx.arc(enemy.x, enemy.y, enemy.radius + 10, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  if (enemy.flying) {
    ctx.lineWidth = 4;
    ctx.strokeStyle = COLORS.ink;
    ctx.beginPath();
    ctx.arc(enemy.x, enemy.y, enemy.radius + 8, 0, Math.PI * 2);
    ctx.stroke();
  }
}
