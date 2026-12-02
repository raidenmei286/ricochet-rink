// main.js — boot, the fixed-timestep loop, and the collision rules that
// turn dashes into chains. One rule: dash into a foe to knock it flying;
// flying foes kill every foe they touch.

import { ARENA, COLORS } from "./palette.js";
import { createGameState, GameMode, transitionTo, addFloatingText, updateFloatingTexts, burstParticles } from "./state.js";
import { bindKeyboardAndMouse, dashPressed, confirmPressed, takeToggle, takeDigit, takeClick } from "./input.js";
import { createPlayer, updatePlayerMovement, startDash, isDashing } from "./player.js";
import { updateEnemy } from "./enemies.js";
import { spawnWave, introduceNewThreat } from "./waves.js";
import { circlesOverlap, distanceBetween, knockEnemyFlying, resolveChainHits } from "./physics.js";
import { addChainScore, decayCombo, grazeBonus, GRAZE_POINTS } from "./scoring.js";
import { drawWorld } from "./render.js";
import { drawHud } from "./hud.js";
import { drawGameOver, drawTitle, restartRun, titleModeAt } from "./gameover.js";
import { applyPerk, rollDraft, recomputeMods } from "./perks.js";
import { drawDraft, draftCardAt } from "./draft.js";
import { unlockAudio, playHitSound, playChainSound, playGrazeSound, playDeathSound, playWaveSound } from "./audio.js";
import { stageShotFromQuery } from "./shots.js";
import { ENEMY_LABELS } from "./palette.js";

const STEP = 1 / 120;

export function startRun(state) {
  state.score = 0;
  state.lives = 3;
  state.wave = 1;
  state.chainIndex = 0;
  state.chainKills = 0;
  state.comboTimer = 0;
  state.killedBy = "";
  // Run structure: a fresh run sheds every perk and shield charge.
  state.runType = state.nextRunType ?? "classic";
  state.nextRunType = state.runType;
  state.perks = [];
  state.shield = 0;
  state.draftChoices = [];
  recomputeMods(state);
  state.player = createPlayer(ARENA.width / 2, ARENA.height / 2);
  state.enemies = spawnWave(state.rng, 1, state.player);
  state.floatingTexts = [];
  state.bannerText = "WAVE 1";
  state.bannerSub = "DASH INTO A FOE TO KNOCK IT FLYING";
  state.bannerTimer = 1.6;
  state.waveClearTimer = 0;
}

function nextWave(state) {
  state.wave += 1;
  state.player.x = ARENA.width / 2;
  state.player.y = ARENA.height / 2;
  state.player.vx = 0;
  state.player.vy = 0;
  state.enemies = spawnWave(state.rng, state.wave, state.player);
  const intro = introduceNewThreat(state.wave);
  if (intro) {
    state.bannerText = `NEW THREAT: ${ENEMY_LABELS[intro]}`;
    state.bannerSub = "EVERY CREATURE MOVES DIFFERENTLY — LEARN ITS TELL";
  } else {
    state.bannerText = `WAVE ${state.wave}`;
    state.bannerSub = "";
  }
  state.bannerTimer = 1.8;
  playWaveSound();
}

// Roguelike only: clearing a wave opens the draft instead of the next wave.
function openDraft(state) {
  state.draftChoices = rollDraft(state, state.rng);
  if (state.draftChoices.length === 0) {
    nextWave(state);
    return;
  }
  transitionTo(state, GameMode.DRAFT);
  playWaveSound();
}

function chooseDraftPerk(state, index) {
  const perk = state.draftChoices[index];
  if (!perk) return;
  applyPerk(state, perk.id);
  state.draftChoices = [];
  addFloatingText(state, state.player.x, state.player.y - 44, perk.name, 26, COLORS.goldDark);
  playChainSound(3);
  nextWave(state);
  transitionTo(state, GameMode.PLAYING);
}

function killEnemy(state, enemy, byPlayerDash) {
  enemy.alive = false;
  const pts = addChainScore(state);
  addFloatingText(
    state,
    enemy.x,
    enemy.y - 26,
    `+${pts}`,
    30 + Math.min(16, state.chainIndex * 2),
    COLORS.danger,
  );
  burstParticles(state, enemy.x, enemy.y, COLORS.danger, 10);
  if (byPlayerDash) playHitSound();
  else playChainSound(state.chainIndex);
  state.shake = Math.min(0.5, 0.18 + state.chainIndex * 0.04);
}

function playerDies(state, killer) {
  // AEGIS SHIELD (roguelike perk): the charge burns, the death is refused.
  if (state.shield > 0) {
    state.shield -= 1;
    state.player.invulnTimer = 2.2;
    burstParticles(state, state.player.x, state.player.y, COLORS.gold, 22);
    addFloatingText(state, state.player.x, state.player.y - 44, "AEGIS SAVED YOU", 26, COLORS.goldDark);
    state.bannerText = "AEGIS SAVED YOU";
    state.bannerSub = "THE SHIELD BURNS — THE RUN GOES ON";
    state.bannerTimer = 1.3;
    state.shake = 0.4;
    playChainSound(4);
    return;
  }
  state.lives -= 1;
  state.killedBy = killer.type;
  burstParticles(state, state.player.x, state.player.y, COLORS.player, 18);
  playDeathSound();
  state.shake = 0.6;
  if (state.lives <= 0) {
    state.best = Math.max(state.best, state.score);
    transitionTo(state, GameMode.GAMEOVER);
    return;
  }
  // Respawn in the centre with a brief shield; the wave restarts.
  state.player = createPlayer(ARENA.width / 2, ARENA.height / 2);
  state.player.invulnTimer = 2.0;
  state.chainIndex = 0;
  state.chainKills = 0;
  state.comboTimer = 0;
  state.enemies = spawnWave(state.rng, state.wave, state.player);
  state.bannerText = `WAVE ${state.wave}`;
  state.bannerSub = `${state.lives} ${state.lives === 1 ? "LIFE" : "LIVES"} LEFT`;
  state.bannerTimer = 1.4;
}

function updatePlaying(state, dt) {
  const player = state.player;
  takeClick(); // discard menu queues so a dash-click can't leak into a draft
  takeDigit();
  takeToggle();
  if (dashPressed()) startDash(state, player, true);
  updatePlayerMovement(player, dt);
  for (const e of state.enemies) {
    if (e.alive) updateEnemy(e, player, dt);
  }
  // Flying enemies kill what they touch — the chain. Resolved FIRST so a
  // flyer arriving this step kills its victim before the player can knock
  // that same victim flying.
  for (const hit of resolveChainHits(state.enemies)) {
    killEnemy(state, hit.victim, false);
    burstParticles(state, hit.victim.x, hit.victim.y, COLORS.ink, 6);
  }
  // Player dash knocks enemies flying. The knocked enemy is the flyer:
  // it scores nothing yet — points come when it chains into other foes.
  if (isDashing(player)) {
    for (const e of state.enemies) {
      if (!e.alive || e.flying) continue;
      if (circlesOverlap(player, e)) {
        knockEnemyFlying(e, player.x, player.y, 1380 * state.mods.knockMul);
        e.flyingTimer += state.mods.flyTimeBonus;
        burstParticles(state, e.x, e.y, COLORS.ink, 5);
        playHitSound();
        state.shake = Math.max(state.shake, 0.15);
      }
    }
  }
  // Live enemy touching a non-dashing player kills the player.
  if (player.invulnTimer <= 0) {
    for (const e of state.enemies) {
      if (!e.alive) continue;
      if (e.flying) continue;
      if (!isDashing(player) && circlesOverlap(player, e)) {
        playerDies(state, e);
        return;
      }
      // Graze: close pass, no touch, once per enemy approach.
      const d = distanceBetween(player, e);
      if (!e.grazed && d < player.radius + e.radius + 16 + state.mods.grazeReach && d >= player.radius + e.radius) {
        e.grazed = true;
        const pts = grazeBonus(state);
        addFloatingText(state, player.x, player.y - 34, `GRAZE +${pts}`, 18, COLORS.player);
        playGrazeSound();
      }
      if (d > player.radius + e.radius + 60) e.grazed = false;
    }
  }
  decayCombo(state, dt);
  state.enemies = state.enemies.filter((e) => e.alive || e.flying);
  // Wave clear? Roguelike runs draft an upgrade before the next wave.
  const remaining = state.enemies.filter((e) => e.alive).length;
  if (remaining === 0) {
    state.waveClearTimer += dt;
    if (state.waveClearTimer > 0.7) {
      state.waveClearTimer = 0;
      if (state.runType === "roguelike") openDraft(state);
      else nextWave(state);
    }
  } else {
    state.waveClearTimer = 0;
  }
}

function updateDraft(state) {
  dashPressed(); // discard: Space must not dash out of the draft
  confirmPressed(); // discard: nor confirm a pick
  const digit = takeDigit();
  if (digit >= 1 && digit <= state.draftChoices.length) {
    chooseDraftPerk(state, digit - 1);
    return;
  }
  const click = takeClick();
  if (click) {
    const idx = draftCardAt(click.x, click.y);
    if (idx >= 0 && idx < state.draftChoices.length) {
      chooseDraftPerk(state, idx);
    }
  }
}

function update(state, dt) {
  state.time += dt;
  if (state.bannerTimer > 0 && !state.staged) state.bannerTimer -= dt;
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 2.2);
  if (state.staged) return; // frozen staged scene for screenshots
  updateFloatingTexts(state, dt);
  if (state.mode === GameMode.TITLE) {
    if (takeToggle() !== 0) {
      state.modeChoice = state.modeChoice === "classic" ? "roguelike" : "classic";
      playGrazeSound();
    }
    const click = takeClick();
    if (click) {
      const picked = titleModeAt(click.x, click.y);
      if (picked) state.modeChoice = picked;
    }
    if (confirmPressed()) {
      unlockAudio();
      state.nextRunType = state.modeChoice;
      restartRun(state, startRun);
      dashPressed(); // the starting Space must not become a dash
    }
    return;
  }
  if (state.mode === GameMode.DRAFT) {
    updateDraft(state);
    return;
  }
  if (state.mode === GameMode.GAMEOVER) {
    if (confirmPressed()) {
      unlockAudio();
      restartRun(state, startRun);
      dashPressed(); // the restarting Space must not become a dash
    }
    return;
  }
  if (state.mode === GameMode.PLAYING) {
    confirmPressed(); // discard: Space is the dash key while playing
    updatePlaying(state, dt);
  }
}

function render(ctx, state) {
  drawWorld(ctx, state);
  if (state.mode === GameMode.TITLE) {
    drawTitle(ctx, state);
  } else {
    drawHud(ctx, state);
    if (state.mode === GameMode.DRAFT) drawDraft(ctx, state);
    if (state.mode === GameMode.GAMEOVER) drawGameOver(ctx, state);
  }
}

export function startGameLoop(canvas, state) {
  const ctx = canvas.getContext("2d");
  let last = performance.now();
  let acc = 0;
  function frame(now) {
    let elapsed = (now - last) / 1000;
    last = now;
    if (elapsed > 0.25) elapsed = 0.25;
    acc += elapsed;
    while (acc >= STEP) {
      update(state, STEP);
      acc -= STEP;
    }
    render(ctx, state);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

export function boot() {
  const canvas = document.getElementById("game");
  const params = new URLSearchParams(window.location.search);
  const seedParam = Number.parseInt(params.get("seed") ?? "", 10);
  const seed = Number.isFinite(seedParam) ? seedParam : 20261201;
  const state = createGameState(seed);
  state.player = createPlayer(ARENA.width / 2, ARENA.height / 2);
  bindKeyboardAndMouse(canvas);
  if (!stageShotFromQuery(state)) {
    state.enemies = spawnWave(state.rng, 1, state.player);
  }
  window.__ricochet = state;
  startGameLoop(canvas, state);
}

boot();
