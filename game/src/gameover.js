// gameover.js — the title screen with its mode select, the final score
// card (with the roguelike run summary) and the instant restart.

import { ARENA, COLORS, ENEMY_LABELS } from "./palette.js";
import { GameMode, transitionTo } from "./state.js";
import { PERKS } from "./perks.js";

// Title-screen mode boxes, shared with the input handling in main.js.
export const MODE_BOXES = {
  classic: { x: 335, y: 536, w: 290, h: 76 },
  roguelike: { x: 655, y: 536, w: 290, h: 76 },
};

export function titleModeAt(x, y) {
  for (const [mode, r] of Object.entries(MODE_BOXES)) {
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return mode;
  }
  return null;
}

export function buildFinalScoreCard(state) {
  return {
    score: state.score,
    best: Math.max(state.best, state.score),
    wave: state.wave,
    killedByLabel: ENEMY_LABELS[state.killedBy] ?? "THE RINK",
    runType: state.runType,
    perkLines: state.perks.map(
      (p) => `${PERKS[p.id].name} x${p.count}`,
    ),
  };
}

export function drawGameOver(ctx, state) {
  const card = buildFinalScoreCard(state);
  const rogue = card.runType === "roguelike";
  ctx.fillStyle = "rgba(20, 20, 20, 0.55)";
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  const cx = ARENA.width / 2;
  const cy = ARENA.height / 2;
  const cardH = rogue ? 452 : 380;
  const top = cy - cardH / 2;
  // Paper card with ink border and offset plate.
  ctx.fillStyle = COLORS.ink;
  ctx.fillRect(cx - 330 + 6, top + 6, 660, cardH);
  ctx.fillStyle = COLORS.paper;
  ctx.fillRect(cx - 330, top, 660, cardH);
  ctx.lineWidth = 6;
  ctx.strokeStyle = COLORS.ink;
  ctx.strokeRect(cx - 330, top, 660, cardH);
  ctx.textAlign = "center";
  ctx.font = "900 64px system-ui, sans-serif";
  ctx.fillStyle = COLORS.danger;
  ctx.fillText("GAME OVER", cx, top + 72);
  if (rogue) {
    ctx.font = "900 21px system-ui, sans-serif";
    ctx.fillStyle = COLORS.goldDark;
    ctx.fillText("ROGUELIKE RUN — PERMADEATH", cx, top + 106);
  }
  ctx.font = "900 84px system-ui, sans-serif";
  ctx.lineWidth = 10;
  ctx.strokeStyle = COLORS.ink;
  ctx.strokeText(String(card.score), cx, top + (rogue ? 196 : 172));
  ctx.fillStyle = COLORS.paper;
  ctx.fillText(String(card.score), cx, top + (rogue ? 196 : 172));
  ctx.font = "700 22px system-ui, sans-serif";
  ctx.fillStyle = COLORS.ink;
  ctx.fillText(`BEST ${card.best}`, cx, top + (rogue ? 232 : 208));
  ctx.fillText(
    `REACHED WAVE ${card.wave} — KILLED BY ${card.killedByLabel}`,
    cx,
    top + (rogue ? 268 : 246),
  );
  if (rogue) {
    ctx.font = "900 19px system-ui, sans-serif";
    ctx.fillStyle = COLORS.player;
    ctx.fillText("PERKS COLLECTED", cx, top + 308);
    ctx.font = "700 19px system-ui, sans-serif";
    ctx.fillStyle = COLORS.ink;
    const lines = (card.perkLines.length > 0 ? card.perkLines : ["NONE — A BRAVE, NAKED RUN"]).slice(0, 6);
    // Two perks per line keeps long runs inside the card.
    for (let i = 0; i < lines.length; i += 2) {
      ctx.fillText(lines.slice(i, i + 2).join("   ·   "), cx, top + 336 + (i / 2) * 26);
    }
  }
  ctx.font = "900 26px system-ui, sans-serif";
  ctx.fillStyle = COLORS.player;
  ctx.fillText("PRESS SPACE TO RETRY", cx, top + cardH - 28);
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
  ctx.fillText("DASH INTO A FOE TO KNOCK IT FLYING — FLYING FOES KILL FOES.", cx, 462);
  ctx.font = "700 20px system-ui, sans-serif";
  ctx.fillText("WASD / ARROWS TO MOVE · SPACE, SHIFT OR CLICK TO DASH", cx, 498);
  // Mode select: two cabinet buttons, the chosen one lit.
  ctx.font = "900 19px system-ui, sans-serif";
  ctx.fillStyle = COLORS.ink;
  ctx.fillText("CHOOSE YOUR GAME — ◀ ▶ OR CLICK", cx, 528);
  for (const [mode, r] of Object.entries(MODE_BOXES)) {
    const selected = state.modeChoice === mode;
    ctx.fillStyle = COLORS.ink;
    ctx.fillRect(r.x + 5, r.y + 5, r.w, r.h);
    ctx.fillStyle = selected ? (mode === "roguelike" ? COLORS.gold : COLORS.player) : COLORS.paper;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.lineWidth = 5;
    ctx.strokeStyle = COLORS.ink;
    ctx.strokeRect(r.x, r.y, r.w, r.h);
    ctx.font = "900 30px system-ui, sans-serif";
    ctx.fillStyle = selected ? (mode === "roguelike" ? COLORS.ink : COLORS.paper) : COLORS.ink;
    ctx.fillText(mode === "roguelike" ? "ROGUELIKE" : "CLASSIC", r.x + r.w / 2, r.y + 40);
    ctx.font = "700 15px system-ui, sans-serif";
    ctx.fillStyle = selected && mode === "classic" ? COLORS.paper : COLORS.ink;
    ctx.fillText(
      mode === "roguelike" ? "DRAFT PERKS · PERMADEATH" : "PURE ARCADE · 3 LIVES",
      r.x + r.w / 2,
      r.y + 64,
    );
  }
  ctx.font = "900 28px system-ui, sans-serif";
  ctx.fillStyle = COLORS.player;
  if (Math.floor(state.time * 2) % 2 === 0) {
    ctx.fillText("PRESS SPACE TO START", cx, 664);
  }
  if (state.best > 0) {
    ctx.font = "700 20px system-ui, sans-serif";
    ctx.fillStyle = COLORS.ink;
    ctx.fillText(`BEST ${state.best}`, cx, 700);
  }
}

export function restartRun(state, startRun) {
  state.best = Math.max(state.best, state.score);
  startRun(state);
  transitionTo(state, GameMode.PLAYING);
}
