// shots.js — deterministic staged scenes for screenshots, driven by
// ?shot=<name>&seed=<n>. Every staged scene is a real game state built from
// the game's own pieces (same spawner, same player, same scoring fields),
// rendered by the game's own renderer — the states are reachable in play.

import { GameMode, transitionTo, addFloatingText, burstParticles } from "./state.js";
import { createPlayer } from "./player.js";
import { spawnEnemy } from "./enemies.js";
import { knockEnemyFlying } from "./physics.js";
import { COLORS, ENEMY_LABELS } from "./palette.js";
import { PERKS, recomputeMods } from "./perks.js";

function stagePerks(state, owned) {
  state.runType = "roguelike";
  state.perks = owned.map(([id, count]) => ({ id, count }));
  recomputeMods(state);
}

function stagePlayer(state, x, y, dashing) {
  const p = createPlayer(x, y);
  if (dashing) {
    p.dashTimer = 0.12;
    p.dashDirX = 1;
    p.dashDirY = -0.25;
    for (let i = 6; i >= 1; i--) {
      p.trail.push({ x: x - i * 26, y: y + i * 7, dashing: true });
    }
  }
  state.player = p;
  return p;
}

function stageCover(state) {
  state.wave = 3;
  state.score = 12450;
  state.lives = 3;
  state.chainKills = 4;
  state.comboTimer = 2.1;
  const player = stagePlayer(state, 470, 430, true);
  state.enemies = [
    spawnEnemy(state.rng, "chaser", 620, 380),
    spawnEnemy(state.rng, "charger", 760, 300),
    spawnEnemy(state.rng, "chaser", 900, 470),
    spawnEnemy(state.rng, "orbiter", 1020, 250),
    spawnEnemy(state.rng, "chaser", 300, 620),
  ];
  // A 3-body chain in flight: flyer -> victim positions with popups.
  const flyer = state.enemies[0];
  flyer.x = 640;
  flyer.y = 372;
  knockEnemyFlying(flyer, player.x, player.y, 780);
  state.enemies[1].x = 742;
  state.enemies[1].y = 330;
  addFloatingText(state, 640, 320, "+500", 34, COLORS.danger);
  addFloatingText(state, 745, 268, "+800", 38, COLORS.danger);
  addFloatingText(state, 560, 250, "+250", 30, COLORS.ink);
  transitionTo(state, GameMode.PLAYING);
}

function stageEscalation(state) {
  state.wave = 8;
  state.score = 60320;
  state.lives = 1;
  state.chainKills = 2;
  state.comboTimer = 1.2;
  const player = stagePlayer(state, 640, 560, false);
  // Wave 8's real mix (6 chasers, 3 chargers, 2 orbiters), placed in the
  // open rink so every silhouette reads and the HUD stays clear.
  const layout = [
    ["chaser", 200, 210], ["chaser", 420, 640], ["chaser", 1080, 620],
    ["chaser", 240, 470], ["chaser", 1010, 180], ["chaser", 520, 200],
    ["charger", 900, 215], ["charger", 130, 330], ["charger", 1120, 430],
    ["orbiter", 830, 660], ["orbiter", 330, 300],
  ];
  state.enemies = layout.map(([type, x, y]) => spawnEnemy(state.rng, type, x, y));
  const charger = state.enemies.find((e) => e.type === "charger");
  charger.state = "telegraph";
  charger.flashTimer = 0.3;
  state.bannerText = "NEW THREAT: CHARGER";
  state.bannerSub = "IT FLASHES, THEN IT CHARGES — DASH THROUGH IT";
  state.bannerTimer = 99;
  transitionTo(state, GameMode.PLAYING);
}

function stageDraft(state) {
  // Roguelike, wave 4 just cleared: the draft is open over the empty rink,
  // two perks already owned, an AEGIS charge on the HUD.
  stagePerks(state, [["dash", 1], ["aegis", 1]]);
  state.shield = 1;
  state.wave = 4;
  state.score = 28750;
  state.lives = 2;
  state.chainKills = 6;
  state.comboTimer = 1.4;
  stagePlayer(state, 640, 430, false);
  state.enemies = [];
  state.draftChoices = [PERKS.impact, PERKS.combo, PERKS.life];
  burstParticles(state, 640, 430, COLORS.gold, 14);
  addFloatingText(state, 640, 356, "+2300", 36, COLORS.danger);
  transitionTo(state, GameMode.DRAFT);
}

function stagePeak(state) {
  // Roguelike peak: wave 9, four perks deep, shield up, combo x9.
  stagePerks(state, [["dash", 2], ["surge", 1], ["combo", 1]]);
  state.shield = 1;
  state.wave = 9;
  state.score = 91875;
  state.lives = 1;
  state.chainKills = 16;
  state.chainIndex = 5;
  state.comboTimer = 2.8;
  const player = stagePlayer(state, 600, 420, true);
  state.enemies = [
    spawnEnemy(state.rng, "spinner", 520, 330),
    spawnEnemy(state.rng, "chaser", 690, 350),
    spawnEnemy(state.rng, "charger", 760, 480),
    spawnEnemy(state.rng, "orbiter", 500, 520),
    spawnEnemy(state.rng, "chaser", 830, 300),
    spawnEnemy(state.rng, "spinner", 950, 560),
    spawnEnemy(state.rng, "orbiter", 340, 300),
  ];
  const flyer = state.enemies[1];
  knockEnemyFlying(flyer, player.x, player.y, 860);
  addFloatingText(state, 690, 290, "+1700", 42, COLORS.danger);
  addFloatingText(state, 790, 400, "+2300", 40, COLORS.danger);
  addFloatingText(state, 560, 300, "+1200", 34, COLORS.ink);
  transitionTo(state, GameMode.PLAYING);
}

function stageGameover(state) {
  // A dead roguelike run: the card carries the whole run summary.
  stagePerks(state, [["dash", 2], ["impact", 1], ["aegis", 1], ["combo", 1], ["surge", 2]]);
  state.wave = 11;
  state.score = 86420;
  state.best = 86420;
  state.lives = 0;
  state.killedBy = "spinner";
  stagePlayer(state, 560, 430, false);
  const layout = [
    ["chaser", 180, 180], ["charger", 1080, 200], ["chaser", 1020, 620],
    ["orbiter", 220, 640], ["spinner", 880, 120],
  ];
  state.enemies = layout.map(([type, x, y]) => spawnEnemy(state.rng, type, x, y));
  transitionTo(state, GameMode.GAMEOVER);
}

const STAGERS = {
  cover: stageCover,
  escalation: stageEscalation,
  draft: stageDraft,
  peak: stagePeak,
  gameover: stageGameover,
};

export function stageShotFromQuery(state) {
  const params = new URLSearchParams(window.location.search);
  const name = params.get("shot");
  if (!name || !STAGERS[name]) return false;
  STAGERS[name](state);
  state.staged = true;
  state.stagedName = name;
  return true;
}

export { ENEMY_LABELS };
