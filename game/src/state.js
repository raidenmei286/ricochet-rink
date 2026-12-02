// state.js — the game state machine and the single mutable run state.

import { createSeededRandom } from "./random.js";

export const GameMode = {
  TITLE: "title",
  PLAYING: "playing",
  DRAFT: "draft",
  GAMEOVER: "gameover",
};

export function createGameState(seed) {
  return {
    mode: GameMode.TITLE,
    rng: createSeededRandom(seed),
    seed,
    score: 0,
    best: 0,
    lives: 3,
    wave: 1,
    player: null,
    enemies: [],
    floatingTexts: [],
    particles: [],
    chainIndex: 0,
    chainKills: 0,
    comboTimer: 0,
    bannerText: "",
    bannerSub: "",
    bannerTimer: 0,
    waveClearTimer: 0,
    killedBy: "",
    shake: 0,
    time: 0,
    staged: false,
    // Roguelike run structure: title picks a mode, perks stack for the run.
    modeChoice: "classic",
    nextRunType: "classic",
    runType: "classic",
    perks: [],
    shield: 0,
    comboWindow: 3.0,
    mods: {
      dashTimeMul: 1,
      dashCooldownMul: 1,
      knockMul: 1,
      flyTimeBonus: 0,
      grazeReach: 0,
      grazePoints: 25,
      scoreMul: 1,
    },
    draftChoices: [],
  };
}

export function transitionTo(state, mode) {
  state.mode = mode;
}

export function addFloatingText(state, x, y, text, size, color) {
  state.floatingTexts.push({ x, y, text, size, color, life: 0.9, maxLife: 0.9 });
}

export function updateFloatingTexts(state, dt) {
  for (const t of state.floatingTexts) {
    t.life -= dt;
    t.y -= 46 * dt;
  }
  state.floatingTexts = state.floatingTexts.filter((t) => t.life > 0);
  for (const p of state.particles) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.92;
    p.vy *= 0.92;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
}

export function burstParticles(state, x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const a = state.rng() * Math.PI * 2;
    const sp = 90 + state.rng() * 260;
    state.particles.push({
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      life: 0.35 + state.rng() * 0.3,
      color,
      size: 3 + state.rng() * 5,
    });
  }
}
