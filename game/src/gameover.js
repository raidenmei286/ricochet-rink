// gameover.js — the final score card and the instant restart.

import { ARENA, COLORS, ENEMY_LABELS } from "./palette.js";
import { GameMode, transitionTo } from "./state.js";

export function buildFinalScoreCard(state) {
  return {
    score: state.score,
    best: Math.max(state.best, state.score),
    wave: state.wave,
    killedByLabel: ENEMY_LABELS[state.killedBy] ?? "THE RINK",
  };
}

export function drawGameOver(ctx, state) {
  const card = buildFinalScoreCard(state);
  ctx.fillStyle = "rgba(20, 20, 20, 0.55)";
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  const cx = ARENA.width / 2;
  const cy = ARENA.height / 2;
  // Paper card with ink border and offset plate.
  ctx.fillStyle = COLORS.ink;
  ctx.fillRect(cx - 330 + 6, cy - 190 + 6, 660, 380);
  ctx.fillStyle = COLORS.paper;
  ctx.fillRect(cx - 330, cy - 190, 660, 380);
  ctx.lineWidth = 6;
  ctx.strokeStyle = COLORS.ink;
  ctx.strokeRect(cx - 330, cy - 190, 660, 380);
  ctx.textAlign = "center";
  ctx.font = "900 64px system-ui, sans-serif";
  ctx.fillStyle = COLORS.danger;
  ctx.fillText("GAME OVER", cx, cy - 118);
  ctx.font = "900 84px system-ui, sans-serif";
  ctx.lineWidth = 10;
  ctx.strokeStyle = COLORS.ink;
  ctx.strokeText(String(card.score), cx, cy - 18);
  ctx.fillStyle = COLORS.paper;
  ctx.fillText(String(card.score), cx, cy - 18);
  ctx.font = "700 22px system-ui, sans-serif";
  ctx.fillStyle = COLORS.ink;
  ctx.fillText(`BEST ${card.best}`, cx, cy + 30);
  ctx.fillText(
    `REACHED WAVE ${card.wave} — KILLED BY ${card.killedByLabel}`,
    cx,
    cy + 68,
  );
  ctx.font = "900 26px system-ui, sans-serif";
  ctx.fillStyle = COLORS.player;
  ctx.fillText("PRESS SPACE TO RETRY", cx, cy + 132);
}

export function drawTitle(ctx, state) {
  const cx = ARENA.width / 2;
  ctx.textAlign = "center";
  ctx.font = "900 96px system-ui, sans-serif";
  ctx.lineWidth = 12;
  ctx.strokeStyle = COLORS.ink;
  ctx.strokeText("RICOCHET", cx, 300);
  ctx.fillStyle = COLORS.player;
  ctx.fillText("RICOCHET", cx, 300);
  ctx.strokeText("RINK", cx, 400);
  ctx.fillStyle = COLORS.danger;
  ctx.fillText("RINK", cx, 400);
  ctx.font = "700 26px system-ui, sans-serif";
  ctx.fillStyle = COLORS.ink;
  ctx.fillText("DASH INTO A FOE TO KNOCK IT FLYING — FLYING FOES KILL FOES.", cx, 470);
  ctx.font = "700 20px system-ui, sans-serif";
  ctx.fillText("WASD / ARROWS TO MOVE · SPACE, SHIFT OR CLICK TO DASH", cx, 510);
  ctx.font = "900 30px system-ui, sans-serif";
  ctx.fillStyle = COLORS.player;
  if (Math.floor(state.time * 2) % 2 === 0) {
    ctx.fillText("PRESS SPACE", cx, 590);
  }
  if (state.best > 0) {
    ctx.font = "700 20px system-ui, sans-serif";
    ctx.fillStyle = COLORS.ink;
    ctx.fillText(`BEST ${state.best}`, cx, 640);
  }
}

export function restartRun(state, startRun) {
  state.best = Math.max(state.best, state.score);
  startRun(state);
  transitionTo(state, GameMode.PLAYING);
}
