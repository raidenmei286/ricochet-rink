// physics.js — circle overlap, arena clamping, knockback and chain hits.

import { ARENA } from "./palette.js";

export function circlesOverlap(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const r = a.radius + b.radius;
  return dx * dx + dy * dy < r * r;
}

export function distanceBetween(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

export function clampToArena(body) {
  const w = ARENA.wall;
  const minX = w + body.radius;
  const maxX = ARENA.width - w - body.radius;
  const minY = w + body.radius;
  const maxY = ARENA.height - w - body.radius;
  if (body.x < minX) {
    body.x = minX;
    body.vx = Math.abs(body.vx) * 0.9;
  } else if (body.x > maxX) {
    body.x = maxX;
    body.vx = -Math.abs(body.vx) * 0.9;
  }
  if (body.y < minY) {
    body.y = minY;
    body.vy = Math.abs(body.vy) * 0.9;
  } else if (body.y > maxY) {
    body.y = maxY;
    body.vy = -Math.abs(body.vy) * 0.9;
  }
}

// A dash (or an already-flying body) knocks an enemy flying: fast, straight,
// lethal to everything it touches until it slows down and recovers.
export function knockEnemyFlying(enemy, fromX, fromY, power) {
  const dx = enemy.x - fromX;
  const dy = enemy.y - fromY;
  const len = Math.hypot(dx, dy) || 1;
  enemy.vx = (dx / len) * power;
  enemy.vy = (dy / len) * power;
  enemy.flying = true;
  enemy.flyingTimer = 0.9;
  enemy.spin += 9;
}

// Flying enemies kill every live enemy they touch. Returns the victims so
// the caller can score the chain.
export function resolveChainHits(enemies) {
  const victims = [];
  for (const flyer of enemies) {
    if (!flyer.alive || !flyer.flying) continue;
    for (const other of enemies) {
      if (other === flyer || !other.alive || other.flying) continue;
      if (circlesOverlap(flyer, other)) {
        victims.push({ victim: other, by: flyer });
      }
    }
  }
  return victims;
}
