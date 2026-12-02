// hud.js — score top-centre in chunky numerals, lives top-left as puck
// icons, WAVE badge top-right, combo multiplier + draining risk meter.

import { ARENA, COLORS } from "./palette.js";
import { comboMultiplier, comboFraction } from "./scoring.js";

export function drawScore(ctx, state) {
  ctx.textAlign = "center";
  ctx.font = "900 54px system-ui, sans-serif";
  ctx.lineWidth = 8;
  ctx.strokeStyle = COLORS.ink;
  const label = String(state.score);
  ctx.strokeText(label, ARENA.width / 2, 74);
  ctx.fillStyle = COLORS.paper;
  ctx.fillText(label, ARENA.width / 2, 74);
  ctx.font = "700 15px system-ui, sans-serif";
  ctx.fillStyle = COLORS.ink;
  ctx.fillText("SCORE", ARENA.width / 2, 24);
}

export function drawLives(ctx, state) {
  ctx.textAlign = "left";
  ctx.font = "700 15px system-ui, sans-serif";
  ctx.fillStyle = COLORS.ink;
  ctx.fillText("LIVES", 36, 24);
  for (let i = 0; i < state.lives; i++) {
    const x = 52 + i * 40;
    const y = 56;
    ctx.fillStyle = COLORS.playerLight;
    ctx.beginPath();
    ctx.arc(x + 2, y + 2, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.player;
    ctx.beginPath();
    ctx.arc(x, y, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = COLORS.ink;
    ctx.stroke();
  }
}

export function drawWaveBadge(ctx, state) {
  ctx.textAlign = "right";
  ctx.font = "700 15px system-ui, sans-serif";
  ctx.fillStyle = COLORS.ink;
  ctx.fillText("ROUND", ARENA.width - 36, 24);
  ctx.font = "900 40px system-ui, sans-serif";
  ctx.lineWidth = 7;
  ctx.strokeStyle = COLORS.ink;
  const label = `WAVE ${state.wave}`;
  ctx.strokeText(label, ARENA.width - 36, 68);
  ctx.fillStyle = COLORS.paper;
  ctx.fillText(label, ARENA.width - 36, 68);
}

export function drawComboMeter(ctx, state) {
  const mult = comboMultiplier(state);
  if (mult <= 1 && state.comboTimer <= 0) return;
  ctx.textAlign = "center";
  ctx.font = "900 30px system-ui, sans-serif";
  ctx.lineWidth = 6;
  ctx.strokeStyle = COLORS.ink;
  const label = `COMBO x${mult}`;
  ctx.strokeText(label, ARENA.width / 2, 112);
  ctx.fillStyle = COLORS.danger;
  ctx.fillText(label, ARENA.width / 2, 112);
  // Risk meter: drains in ~3 s without a kill.
  const w = 190;
  const frac = comboFraction(state);
  ctx.fillStyle = COLORS.ink;
  ctx.fillRect(ARENA.width / 2 - w / 2 - 3, 122, w + 6, 14);
  ctx.fillStyle = COLORS.paper;
  ctx.fillRect(ARENA.width / 2 - w / 2, 125, w, 8);
  ctx.fillStyle = COLORS.danger;
  ctx.fillRect(ARENA.width / 2 - w / 2, 125, w * frac, 8);
}

export function drawBanner(ctx, state) {
  if (state.bannerTimer <= 0) return;
  ctx.textAlign = "center";
  ctx.font = "900 52px system-ui, sans-serif";
  ctx.lineWidth = 9;
  ctx.strokeStyle = COLORS.ink;
  ctx.strokeText(state.bannerText, ARENA.width / 2, ARENA.height / 2 - 60);
  ctx.fillStyle = COLORS.danger;
  ctx.fillText(state.bannerText, ARENA.width / 2, ARENA.height / 2 - 60);
  if (state.bannerSub) {
    ctx.font = "700 24px system-ui, sans-serif";
    ctx.lineWidth = 6;
    ctx.strokeText(state.bannerSub, ARENA.width / 2, ARENA.height / 2 - 22);
    ctx.fillStyle = COLORS.paper;
    ctx.fillText(state.bannerSub, ARENA.width / 2, ARENA.height / 2 - 22);
  }
}

export function drawHud(ctx, state) {
  drawScore(ctx, state);
  drawLives(ctx, state);
  drawWaveBadge(ctx, state);
  drawComboMeter(ctx, state);
  drawBanner(ctx, state);
}
