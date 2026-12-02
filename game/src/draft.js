// draft.js — the roguelike between-wave draft screen: three perk cards on
// a paper panel. It is a feature screen, not a pause menu: the run's HUD
// stays visible behind it and the cards read like part of the cabinet.

import { ARENA, COLORS } from "./palette.js";
import { perkCount } from "./perks.js";
import { drawSkaterFigure, drawFoeHead } from "./characters.js";

const PANEL = { x: 190, y: 178, w: 900, h: 444 };
const CARD_W = 264;
const CARD_H = 236;
const CARD_Y = 302;
const CARD_XS = [214, 508, 802];

export function draftCardRect(i) {
  return { x: CARD_XS[i], y: CARD_Y, w: CARD_W, h: CARD_H };
}

export function draftCardAt(x, y) {
  for (let i = 0; i < 3; i++) {
    const r = draftCardRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawCard(ctx, state, perk, i) {
  const r = draftCardRect(i);
  // Offset ink plate, paper face, gold keyline — the riso cabinet style.
  ctx.fillStyle = COLORS.ink;
  ctx.fillRect(r.x + 6, r.y + 6, r.w, r.h);
  ctx.fillStyle = COLORS.paper;
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.lineWidth = 5;
  ctx.strokeStyle = COLORS.ink;
  ctx.strokeRect(r.x, r.y, r.w, r.h);
  ctx.lineWidth = 3;
  ctx.strokeStyle = COLORS.gold;
  ctx.strokeRect(r.x + 9, r.y + 9, r.w - 18, r.h - 18);
  const cx = r.x + r.w / 2;
  ctx.textAlign = "center";
  // Big typographic icon: the perk's two/three-letter code in a gold disc.
  ctx.fillStyle = COLORS.gold;
  ctx.beginPath();
  ctx.arc(cx, r.y + 62, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = COLORS.ink;
  ctx.stroke();
  ctx.font = "900 30px system-ui, sans-serif";
  ctx.fillStyle = COLORS.ink;
  ctx.fillText(perk.code, cx, r.y + 73);
  ctx.font = "900 25px system-ui, sans-serif";
  ctx.fillStyle = COLORS.player;
  ctx.fillText(perk.name, cx, r.y + 128);
  ctx.font = "700 16px system-ui, sans-serif";
  ctx.fillStyle = COLORS.ink;
  const lines = wrapText(ctx, perk.blurb, r.w - 44);
  lines.forEach((line, li) => ctx.fillText(line, cx, r.y + 158 + li * 21));
  const owned = perkCount(state, perk.id);
  ctx.font = "900 19px system-ui, sans-serif";
  ctx.fillStyle = COLORS.danger;
  ctx.fillText(`PRESS ${i + 1} OR CLICK`, cx, r.y + r.h - 18);
  if (owned > 0) {
    ctx.font = "900 15px system-ui, sans-serif";
    ctx.fillStyle = COLORS.goldDark;
    ctx.fillText(`OWNED x${owned} — STACKS`, cx, r.y + 24);
  }
}

export function drawDraft(ctx, state) {
  ctx.fillStyle = "rgba(20, 20, 20, 0.5)";
  ctx.fillRect(0, 0, ARENA.width, ARENA.height);
  ctx.fillStyle = COLORS.ink;
  ctx.fillRect(PANEL.x + 7, PANEL.y + 7, PANEL.w, PANEL.h);
  ctx.fillStyle = COLORS.paper;
  ctx.fillRect(PANEL.x, PANEL.y, PANEL.w, PANEL.h);
  ctx.lineWidth = 6;
  ctx.strokeStyle = COLORS.ink;
  ctx.strokeRect(PANEL.x, PANEL.y, PANEL.w, PANEL.h);
  const cx = ARENA.width / 2;
  ctx.textAlign = "center";
  ctx.font = "900 42px system-ui, sans-serif";
  ctx.lineWidth = 8;
  ctx.strokeStyle = COLORS.ink;
  ctx.strokeText("WAVE CLEARED — DRAFT AN UPGRADE", cx, PANEL.y + 58);
  ctx.fillStyle = COLORS.danger;
  ctx.fillText("WAVE CLEARED — DRAFT AN UPGRADE", cx, PANEL.y + 58);
  ctx.font = "700 19px system-ui, sans-serif";
  ctx.fillStyle = COLORS.ink;
  ctx.fillText(
    `ROGUELIKE RUN · WAVE ${state.wave} DOWN · PERKS STACK UNTIL YOU DIE`,
    cx,
    PANEL.y + 90,
  );
  state.draftChoices.forEach((perk, i) => drawCard(ctx, state, perk, i));
  // The cast crowds the panel: Pip stands on its top edge to make the
  // pick, and Tizzy peeks over the corner hoping it is a bad one.
  drawSkaterFigure(ctx, PANEL.x + 62, PANEL.y - 24, 0.85, { face: 1, t: state.time });
  drawFoeHead(ctx, "spinner", PANEL.x + PANEL.w - 52, PANEL.y - 14, 17, state.time);
}
