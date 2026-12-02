// enemies.js — the four vermilion threats. Each type has its own movement
// brain and its own creature in characters.js (Gnash, Boris, Oculo,
// Tizzy), so the danger is readable at a glance. This file owns the
// brains and the hitboxes; characters.js owns the bodies.

import { COLORS } from "./palette.js";
import { drawFoe } from "./characters.js";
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
    anim: randRange(rng, 0, Math.PI * 2),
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
  // Animation clock for waddles, hoof-pumps and fin flaps — cosmetic only.
  enemy.anim += dt * (enemy.flying ? 3 : 3.4 + Math.hypot(enemy.vx, enemy.vy) * 0.05);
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

export function drawEnemy(ctx, enemy) {
  // Flying bodies drag ink speed streaks behind them.
  if (enemy.flying) {
    const speed = Math.hypot(enemy.vx, enemy.vy) || 1;
    const ux = enemy.vx / speed;
    const uy = enemy.vy / speed;
    ctx.strokeStyle = COLORS.ink;
    for (const off of [-9, 0, 9]) {
      const px = -uy * off;
      const py = ux * off;
      ctx.globalAlpha = off === 0 ? 0.5 : 0.3;
      ctx.lineWidth = off === 0 ? 3.5 : 2.5;
      ctx.beginPath();
      ctx.moveTo(enemy.x + px, enemy.y + py);
      ctx.lineTo(enemy.x + px - ux * 44, enemy.y + py - uy * 44);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  // The creature itself — horns, tusks, fins and all — lives in
  // characters.js. Tumbling flyers arrive there with spiral eyes.
  drawFoe(ctx, enemy);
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
