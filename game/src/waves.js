// waves.js — the escalation table. One new threat type every ~3 waves,
// announced with a banner; counts and speed creep up every wave.

import { ARENA } from "./palette.js";
import { spawnEnemy } from "./enemies.js";
import { randRange } from "./random.js";

export const WAVE_TABLE = [
  { wave: 1, counts: { chaser: 3 } },
  { wave: 2, counts: { chaser: 4 } },
  { wave: 3, counts: { chaser: 4, charger: 1 }, intro: "charger" },
  { wave: 4, counts: { chaser: 5, charger: 1 } },
  { wave: 5, counts: { chaser: 5, charger: 2 } },
  { wave: 6, counts: { chaser: 5, charger: 2, orbiter: 1 }, intro: "orbiter" },
  { wave: 7, counts: { chaser: 6, charger: 2, orbiter: 2 } },
  { wave: 8, counts: { chaser: 6, charger: 3, orbiter: 2 } },
  { wave: 9, counts: { chaser: 6, charger: 3, orbiter: 2, spinner: 1 }, intro: "spinner" },
  { wave: 10, counts: { chaser: 7, charger: 3, orbiter: 3, spinner: 1 } },
];

export function waveConfig(wave) {
  if (wave <= WAVE_TABLE.length) return WAVE_TABLE[wave - 1];
  const extra = wave - WAVE_TABLE.length;
  return {
    wave,
    counts: {
      chaser: 7 + Math.floor(extra / 2),
      charger: 3 + Math.floor(extra / 3),
      orbiter: 3 + Math.floor(extra / 3),
      spinner: 1 + Math.floor(extra / 4),
    },
  };
}

export function introduceNewThreat(wave) {
  const cfg = waveConfig(wave);
  return cfg.intro ?? null;
}

// Spawn a wave's enemies on the arena edges, away from the player's start.
export function spawnWave(rng, wave, player) {
  const cfg = waveConfig(wave);
  const enemies = [];
  const w = ARENA.wall;
  for (const [type, count] of Object.entries(cfg.counts)) {
    for (let i = 0; i < count; i++) {
      let x = 0;
      let y = 0;
      for (let tries = 0; tries < 12; tries++) {
        const edge = Math.floor(rng() * 4);
        if (edge === 0) {
          x = randRange(rng, w + 40, ARENA.width - w - 40);
          y = w + 44;
        } else if (edge === 1) {
          x = randRange(rng, w + 40, ARENA.width - w - 40);
          y = ARENA.height - w - 44;
        } else if (edge === 2) {
          x = w + 44;
          y = randRange(rng, w + 40, ARENA.height - w - 40);
        } else {
          x = ARENA.width - w - 44;
          y = randRange(rng, w + 40, ARENA.height - w - 40);
        }
        if (Math.hypot(x - player.x, y - player.y) > 260) break;
      }
      enemies.push(spawnEnemy(rng, type, x, y));
    }
  }
  return enemies;
}
