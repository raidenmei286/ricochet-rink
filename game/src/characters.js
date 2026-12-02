// characters.js — the cast. Every sprite on the rink is a creature with a
// face, limbs and a tell, drawn in the risograph plates: vermilion bodies
// for the threats, ultramarine for Pip the skater. One job: character art.
// Hitboxes and brains live elsewhere and never heard of this file.
//
//   Pip    (player)  — a little helmeted skater; gold scarf streams on a dash
//   Gnash  (chaser)  — a squat horned brute who waddles after you
//   Boris  (charger) — a boar who paws the ice, then lowers his tusks
//   Oculo  (orbiter) — a one-eyed watcher with two imp satellites
//   Tizzy  (spinner) — a spiky gremlin who twirls himself dizzy

import { COLORS } from "./palette.js";

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function shadow(ctx, r, lift = 0) {
  ctx.save();
  ctx.globalAlpha = 0.13 - lift * 0.05;
  ctx.fillStyle = COLORS.ink;
  ellipse(ctx, 0, r + 7, r * 0.92, 5.5);
  ctx.fill();
  ctx.restore();
}

// A white eye with an ink pupil that looks toward (lx, ly).
function eye(ctx, x, y, r, lx, ly) {
  ctx.fillStyle = COLORS.white;
  circle(ctx, x, y, r);
  ctx.fill();
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = COLORS.ink;
  ctx.stroke();
  ctx.fillStyle = COLORS.ink;
  circle(ctx, x + lx * r * 0.38, y + ly * r * 0.38, r * 0.48);
  ctx.fill();
  ctx.fillStyle = COLORS.white;
  circle(ctx, x + lx * r * 0.38 - r * 0.16, y + ly * r * 0.38 - r * 0.16, r * 0.17);
  ctx.fill();
}

// A dizzy spiral eye for stunned and twirling creatures.
function spiralEye(ctx, x, y, r, rot) {
  ctx.save();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 2.3;
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let i = 0; i <= 22; i++) {
    const t = i / 22;
    const a = rot + t * Math.PI * 4.4;
    const rad = r * t;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
}

function angryBrow(ctx, x, y, w, flip = 1) {
  ctx.save();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y - 2.5);
  ctx.lineTo(x + (w / 2) * flip, y + 2 * flip);
  ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------- PIP ----
// Pip is drawn upright, facing +x (the caller flips the frame when he
// travels left). opts: { face, dashing, t } — t is his animation clock.

export function drawSkaterFigure(ctx, x, y, s, opts = {}) {
  const face = opts.face ?? 1;
  const dashing = opts.dashing ?? false;
  const t = opts.t ?? 0;
  const R = 20 * s;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(face * s, s);
  shadow(ctx, 20);
  const flutter = Math.sin(t * 7) * 3;
  const stretch = dashing ? 15 : 0;
  // Gold scarf: streams behind, longer and straighter on a dash.
  ctx.fillStyle = COLORS.gold;
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-R * 0.45, -R * 0.32);
  ctx.quadraticCurveTo(-R * 1.05 - stretch, -R * 0.3 + flutter, -R * 1.3 - stretch, -R * 0.05 + flutter * 1.6);
  ctx.quadraticCurveTo(-R * 1.02 - stretch, R * 0.08 + flutter, -R * 0.42, R * 0.14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Skate boots: two little boots on blade lines, gliding alternately.
  const glide = Math.sin(t * 9) * 2.2;
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 3;
  for (const [bx, go] of [[-7, glide], [8, -glide]]) {
    ctx.fillStyle = COLORS.ink;
    ctx.beginPath();
    ctx.ellipse(bx, R * 0.86 + go * 0.4, 6.5, 4.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(bx - 8, R * 0.86 + go * 0.4 + 6);
    ctx.lineTo(bx + 9, R * 0.86 + go * 0.4 + 6);
    ctx.stroke();
  }
  // Back arm, swung behind for balance.
  ctx.strokeStyle = COLORS.player;
  ctx.lineWidth = 6.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-R * 0.55, R * 0.1);
  ctx.lineTo(-R * 0.92, dashing ? -R * 0.15 : R * 0.34);
  ctx.stroke();
  // Round ultramarine body with the riso colour plate offset.
  ctx.fillStyle = COLORS.playerLight;
  circle(ctx, 2, 2, R * 0.96);
  ctx.fill();
  ctx.fillStyle = COLORS.player;
  circle(ctx, 0, 0, R * 0.96);
  ctx.fill();
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = COLORS.ink;
  ctx.stroke();
  // Paper belly plate.
  ctx.fillStyle = COLORS.paper;
  ellipse(ctx, 3, R * 0.38, R * 0.52, R * 0.4);
  ctx.fill();
  ctx.lineWidth = 2.6;
  ctx.stroke();
  // Front arm: reaches forward on a dash, waves for balance otherwise.
  ctx.strokeStyle = COLORS.player;
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(R * 0.5, R * 0.12);
  ctx.lineTo(dashing ? R * 1.05 : R * 0.86, dashing ? -R * 0.05 : R * 0.3 + Math.sin(t * 9) * 2);
  ctx.stroke();
  ctx.fillStyle = COLORS.paper;
  circle(ctx, dashing ? R * 1.05 : R * 0.86, dashing ? -R * 0.05 : R * 0.3 + Math.sin(t * 9) * 2, 3.6);
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.stroke();
  // Helmet dome with a gold stripe and a paper brim line.
  ctx.fillStyle = COLORS.playerLight;
  ctx.beginPath();
  ctx.arc(0, -R * 0.12, R * 0.99, Math.PI * 1.02, Math.PI * 1.98);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = COLORS.ink;
  ctx.stroke();
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(0, -R * 0.12, R * 0.99, Math.PI * 1.32, Math.PI * 1.62);
  ctx.stroke();
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-R * 0.99, -R * 0.12);
  ctx.lineTo(R * 0.99, -R * 0.12);
  ctx.stroke();
  // Face, set toward the direction of travel.
  if (opts.stunned) {
    spiralEye(ctx, 7, R * 0.08, 4.6, t * 3);
    spiralEye(ctx, 16.5, R * 0.08, 4.6, t * 3 + 1);
    ctx.fillStyle = COLORS.ink;
    circle(ctx, 11.5, R * 0.42, 3);
    ctx.fill();
  } else {
    eye(ctx, 6.5, R * 0.06, 4.4, 1, dashing ? 0 : 0.25);
    eye(ctx, 16, R * 0.06, 4.4, 1, dashing ? 0 : 0.25);
    if (dashing) angryBrow(ctx, 11, -R * 0.16, 15, 1);
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(11, R * 0.3, 5.5, Math.PI * 0.15, Math.PI * 0.8);
    ctx.stroke();
    ctx.fillStyle = COLORS.gold;
    circle(ctx, 19.5, R * 0.3, 2.6);
    ctx.fill();
  }
  ctx.restore();
}

// A fading skater silhouette for the dash trail.
export function drawSkaterGhost(ctx, x, y, r, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.fillStyle = COLORS.player;
  circle(ctx, 0, 0, r);
  ctx.fill();
  ctx.fillStyle = COLORS.playerLight;
  ctx.beginPath();
  ctx.arc(0, -r * 0.12, r * 1.01, Math.PI * 1.02, Math.PI * 1.98);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-r * 0.9, -2);
  ctx.quadraticCurveTo(-r * 1.5, 0, -r * 1.25, 5);
  ctx.stroke();
  ctx.restore();
}

// Just Pip's helmeted head — HUD lives and draft-card mascots.
export function drawSkaterHead(ctx, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = COLORS.playerLight;
  circle(ctx, 1.5, 1.5, r);
  ctx.fill();
  ctx.fillStyle = COLORS.player;
  circle(ctx, 0, 0, r);
  ctx.fill();
  ctx.lineWidth = Math.max(2.6, r * 0.24);
  ctx.strokeStyle = COLORS.ink;
  ctx.stroke();
  ctx.fillStyle = COLORS.playerLight;
  ctx.beginPath();
  ctx.arc(0, -r * 0.12, r * 1.0, Math.PI * 1.02, Math.PI * 1.98);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = Math.max(2, r * 0.18);
  ctx.stroke();
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = Math.max(2, r * 0.2);
  ctx.beginPath();
  ctx.arc(0, -r * 0.12, r * 1.0, Math.PI * 1.35, Math.PI * 1.6);
  ctx.stroke();
  eye(ctx, r * 0.18, r * 0.14, r * 0.21, 1, 0.2);
  eye(ctx, r * 0.58, r * 0.14, r * 0.21, 1, 0.2);
  ctx.restore();
}

// --------------------------------------------------------------- GNASH ----
// A squat horned brute. Drawn facing +x; the caller flips on travel.

function drawBrute(ctx, e, stunned) {
  const R = e.radius;
  const t = e.anim ?? 0;
  const pump = Math.sin(t * 2.4) * 3;
  ctx.rotate(Math.sin(t * 1.2) * 0.07);
  shadow(ctx, R);
  // Stubby feet, alternating with the waddle.
  ctx.fillStyle = COLORS.ink;
  ellipse(ctx, -9, R * 0.88 + pump * 0.5, 7, 4.6);
  ctx.fill();
  ellipse(ctx, 10, R * 0.88 - pump * 0.5, 7, 4.6);
  ctx.fill();
  // Pumping arms.
  for (const [ax, off] of [[-R * 0.98, pump], [R * 0.92, -pump]]) {
    ctx.fillStyle = COLORS.dangerDark;
    circle(ctx, ax, 3 + off, 5.6);
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = COLORS.ink;
    ctx.stroke();
  }
  // Squat body, wider than tall, with its colour plate.
  ctx.fillStyle = COLORS.dangerDark;
  ellipse(ctx, 2, 2, R * 1.1, R * 0.94);
  ctx.fill();
  ctx.fillStyle = COLORS.danger;
  ellipse(ctx, 0, 0, R * 1.1, R * 0.94);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = COLORS.ink;
  ctx.stroke();
  // Belly plate.
  ctx.fillStyle = COLORS.dangerDark;
  ctx.globalAlpha = 0.5;
  ellipse(ctx, 1, R * 0.36, R * 0.58, R * 0.42);
  ctx.fill();
  ctx.globalAlpha = 1;
  // Cream horns, curving up from the sides of the head.
  ctx.fillStyle = COLORS.paper;
  ctx.lineWidth = 3.4;
  ctx.strokeStyle = COLORS.ink;
  for (const hx of [-R * 0.62, R * 0.55]) {
    ctx.beginPath();
    ctx.moveTo(hx - 5, -R * 0.62);
    ctx.quadraticCurveTo(hx - 2, -R * 1.18, hx + 6, -R * 1.22);
    ctx.quadraticCurveTo(hx + 4, -R * 0.9, hx + 6, -R * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  // Face: furious eyes and a mouthful of zigzag teeth.
  if (stunned) {
    spiralEye(ctx, 2, -R * 0.14, 5.2, t * 2);
    spiralEye(ctx, 14, -R * 0.14, 5.2, t * 2 + 1);
    ctx.fillStyle = COLORS.ink;
    circle(ctx, 8, R * 0.34, 3.6);
    ctx.fill();
  } else {
    eye(ctx, 2, -R * 0.14, 5, 1, 0.15);
    eye(ctx, 14.5, -R * 0.14, 5, 1, 0.15);
    angryBrow(ctx, 2, -R * 0.38, 12, 1);
    angryBrow(ctx, 14.5, -R * 0.38, 12, -1);
    ctx.fillStyle = COLORS.paper;
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    const mw = 17;
    const mx = 8 - mw / 2;
    const my = R * 0.3;
    ctx.moveTo(mx, my);
    for (let i = 0; i < 4; i++) {
      ctx.lineTo(mx + ((i + 0.5) * mw) / 4, my + 6);
      ctx.lineTo(mx + ((i + 1) * mw) / 4, my);
    }
    ctx.lineTo(mx + mw, my + 8);
    ctx.lineTo(mx, my + 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  // Snout dots.
  ctx.fillStyle = COLORS.ink;
  circle(ctx, R * 0.52, R * 0.08, 1.9);
  ctx.fill();
  circle(ctx, R * 0.52, R * 0.24, 1.9);
  ctx.fill();
}

// --------------------------------------------------------------- BORIS ----
// A boar, drawn facing +x inside a frame the caller rotates to his travel.

function drawBoar(ctx, e, stunned) {
  const R = e.radius;
  const t = e.anim ?? 0;
  const telegraph = e.state === "telegraph";
  shadow(ctx, R);
  if (telegraph) ctx.translate(0, 2.5); // he crouches before the charge
  // Hooves: the front one scrapes back while he telegraphs.
  ctx.fillStyle = COLORS.ink;
  const scrape = telegraph ? -7 - Math.sin(t * 26) * 2.5 : 0;
  ellipse(ctx, -13, R * 0.78, 5.6, 4);
  ctx.fill();
  ellipse(ctx, 0, R * 0.84, 5.6, 4);
  ctx.fill();
  ellipse(ctx, 13 + scrape, R * 0.78, 5.6, 4);
  ctx.fill();
  if (telegraph) {
    ctx.strokeStyle = COLORS.ink;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(20 + scrape + i * 3, R * 0.82 + i * 2);
      ctx.lineTo(30 + scrape + i * 3, R * 0.82 + i * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  // Broad body, longer than tall.
  ctx.fillStyle = COLORS.dangerDark;
  ellipse(ctx, 2, 2, R * 1.18, R * 0.9);
  ctx.fill();
  ctx.fillStyle = COLORS.danger;
  ellipse(ctx, 0, 0, R * 1.18, R * 0.9);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = COLORS.ink;
  ctx.stroke();
  // Bristly mane: a zigzag ridge along his back.
  ctx.fillStyle = COLORS.dangerDark;
  ctx.beginPath();
  ctx.moveTo(-R * 1.05, -R * 0.42);
  for (let i = 0; i < 5; i++) {
    const bx = -R * 1.05 + (i * R * 1.5) / 5;
    ctx.lineTo(bx + R * 0.16, -R * 0.98 - (i % 2) * 3);
    ctx.lineTo(bx + R * 0.3, -R * 0.5);
  }
  ctx.lineTo(R * 0.42, -R * 0.34);
  ctx.quadraticCurveTo(0, -R * 0.1, -R * 1.05, -R * 0.42);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.stroke();
  // Ear, flicked back.
  ctx.fillStyle = COLORS.dangerDark;
  ctx.beginPath();
  ctx.moveTo(-R * 0.1, -R * 0.62);
  ctx.lineTo(-R * 0.34, -R * 1.02);
  ctx.lineTo(R * 0.16, -R * 0.78);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Curly tail at the rear.
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-R * 1.22, -R * 0.18, 5, Math.PI * 0.4, Math.PI * 2.2);
  ctx.stroke();
  // Tusks: paper triangles flanking the snout, angled forward.
  ctx.fillStyle = COLORS.paper;
  ctx.lineWidth = 3;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(R * 0.78, side * 8.5);
    ctx.lineTo(R * 1.24, side * 4.5);
    ctx.lineTo(R * 0.86, side * 1.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  // Snout disc with two nostrils — the business end.
  ctx.fillStyle = COLORS.dangerDark;
  circle(ctx, R * 0.98, 0, 9.5);
  ctx.fill();
  ctx.lineWidth = 3.6;
  ctx.stroke();
  ctx.fillStyle = COLORS.ink;
  circle(ctx, R * 0.98 + 2.5, -3.4, 2.1);
  ctx.fill();
  circle(ctx, R * 0.98 + 2.5, 3.4, 2.1);
  ctx.fill();
  // One furious eye behind the snout.
  if (stunned) {
    spiralEye(ctx, R * 0.3, -R * 0.3, 5.4, t * 2);
  } else {
    eye(ctx, R * 0.3, -R * 0.3, 5.2, 1, 0);
    angryBrow(ctx, R * 0.3, -R * 0.56, 13, 1);
  }
}

// --------------------------------------------------------------- OCULO ----
// A floating one-eyed watcher; two imp satellites orbit him.

function drawWatcher(ctx, e, stunned) {
  const R = e.radius;
  const t = e.anim ?? 0;
  ctx.translate(0, Math.sin(t * 2.2) * 2.5);
  shadow(ctx, R, 1);
  // Imp satellites on a dotted orbit.
  ctx.save();
  ctx.strokeStyle = COLORS.ink;
  ctx.globalAlpha = 0.3;
  ctx.lineWidth = 2;
  ctx.setLineDash([2, 6]);
  circle(ctx, 0, 0, R + 10);
  ctx.stroke();
  ctx.restore();
  for (const off of [0, Math.PI]) {
    const a = e.spin + off;
    const ix = Math.cos(a) * (R + 10);
    const iy = Math.sin(a) * (R + 10);
    ctx.fillStyle = COLORS.dangerDark;
    circle(ctx, ix + 1.5, iy + 1.5, 6);
    ctx.fill();
    ctx.fillStyle = COLORS.danger;
    circle(ctx, ix, iy, 6);
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = COLORS.ink;
    ctx.stroke();
    ctx.fillStyle = COLORS.white;
    circle(ctx, ix, iy, 2.9);
    ctx.fill();
    ctx.fillStyle = COLORS.ink;
    circle(ctx, ix + Math.cos(a) * 1.2, iy + Math.sin(a) * 1.2, 1.5);
    ctx.fill();
  }
  // Little fins that flap as he hovers.
  ctx.fillStyle = COLORS.dangerDark;
  ctx.lineWidth = 3;
  ctx.strokeStyle = COLORS.ink;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * R * 0.92, -2);
    ctx.rotate(side * (0.5 + Math.sin(t * 7) * 0.28));
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(side * 11, -4.5);
    ctx.lineTo(side * 10, 4.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  // Round body.
  ctx.fillStyle = COLORS.dangerDark;
  circle(ctx, 2, 2, R);
  ctx.fill();
  ctx.fillStyle = COLORS.danger;
  circle(ctx, 0, 0, R);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = COLORS.ink;
  ctx.stroke();
  // THE eye: huge, and it watches where he drifts.
  const look = Math.hypot(e.vx, e.vy) > 4
    ? { x: e.vx / Math.hypot(e.vx, e.vy), y: e.vy / Math.hypot(e.vx, e.vy) }
    : { x: 0.6, y: 0.3 };
  if (stunned) {
    ctx.fillStyle = COLORS.white;
    circle(ctx, 0, -1, R * 0.58);
    ctx.fill();
    ctx.lineWidth = 3.6;
    ctx.strokeStyle = COLORS.ink;
    ctx.stroke();
    spiralEye(ctx, 0, -1, R * 0.42, t * 2.5);
  } else {
    ctx.fillStyle = COLORS.white;
    circle(ctx, 0, -1, R * 0.58);
    ctx.fill();
    ctx.lineWidth = 3.6;
    ctx.strokeStyle = COLORS.ink;
    ctx.stroke();
    ctx.fillStyle = COLORS.player;
    circle(ctx, look.x * 4.5, -1 + look.y * 4.5, R * 0.3);
    ctx.fill();
    ctx.fillStyle = COLORS.ink;
    circle(ctx, look.x * 5.5, -1 + look.y * 5.5, R * 0.17);
    ctx.fill();
    ctx.fillStyle = COLORS.white;
    circle(ctx, look.x * 5.5 - 2, -1 + look.y * 5.5 - 2, R * 0.07);
    ctx.fill();
    // Heavy brow ridge.
    ctx.strokeStyle = COLORS.ink;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.arc(0, -1, R * 0.66, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();
  }
  // A small round mouth, perpetually surprised.
  ctx.fillStyle = COLORS.ink;
  circle(ctx, 2, R * 0.52, 3);
  ctx.fill();
}

// --------------------------------------------------------------- TIZZY ----
// A spiky gremlin, drawn in a frame the caller spins — he twirls whole.

function drawGremlin(ctx, e, stunned) {
  const R = e.radius;
  const t = e.anim ?? 0;
  shadow(ctx, R);
  // Boots planted wide — they blur past as he spins.
  ctx.fillStyle = COLORS.ink;
  ellipse(ctx, -9, R * 0.9, 6.4, 4.2);
  ctx.fill();
  ellipse(ctx, 10, R * 0.9, 6.4, 4.2);
  ctx.fill();
  // Arms flung out by the spin.
  for (const side of [-1, 1]) {
    ctx.fillStyle = COLORS.dangerDark;
    circle(ctx, side * R * 1.04, -1, 5.4);
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = COLORS.ink;
    ctx.stroke();
  }
  // Round body.
  ctx.fillStyle = COLORS.dangerDark;
  circle(ctx, 2, 2, R);
  ctx.fill();
  ctx.fillStyle = COLORS.danger;
  circle(ctx, 0, 0, R);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = COLORS.ink;
  ctx.stroke();
  // A crown of gold-tipped spikes.
  ctx.fillStyle = COLORS.gold;
  ctx.lineWidth = 2.8;
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI * 0.92 + (i * Math.PI * 0.85) / 6;
    const bx = Math.cos(a) * R * 0.92;
    const by = Math.sin(a) * R * 0.92;
    const tx = Math.cos(a) * (R + 9);
    const ty = Math.sin(a) * (R + 9);
    const px = Math.cos(a + 0.32) * R * 0.92;
    const py = Math.sin(a + 0.32) * R * 0.92;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(tx, ty);
    ctx.lineTo(px, py);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  // Pointed ears.
  ctx.fillStyle = COLORS.danger;
  ctx.lineWidth = 3.2;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * R * 0.78, -R * 0.42);
    ctx.lineTo(side * (R + 8), -R * 0.72);
    ctx.lineTo(side * R * 0.88, -R * 0.08);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  // Dizzy spiral eyes — he has spun himself silly — and a huge grin.
  spiralEye(ctx, -6.5, -R * 0.16, 5, t * 2 + e.spin);
  spiralEye(ctx, 7.5, -R * 0.16, 5, -t * 2 - e.spin);
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(0, R * 0.18, 10, Math.PI * 0.12, Math.PI * 0.88);
  ctx.stroke();
  ctx.fillStyle = COLORS.paper;
  ctx.beginPath();
  ctx.ellipse(3, R * 0.48, 4.4, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.stroke();
  // Cheek dots.
  ctx.fillStyle = COLORS.gold;
  circle(ctx, -13, R * 0.24, 2.6);
  ctx.fill();
  circle(ctx, 14, R * 0.24, 2.6);
  ctx.fill();
}

// ------------------------------------------------------------ dispatch ----
// Full foe rendering at the foe's position. Frames: Boris and Tizzy are
// drawn facing/spinning in rotated frames; Gnash and Oculo stay upright.

export function drawFoe(ctx, e) {
  const stunned = e.flying;
  ctx.save();
  ctx.translate(e.x, e.y);
  if (e.type === "chaser") {
    if (stunned) ctx.rotate(e.spin);
    else if (e.vx < -6) ctx.scale(-1, 1);
    drawBrute(ctx, e, stunned);
  } else if (e.type === "charger") {
    let angle;
    if (stunned) angle = e.spin;
    else if (e.state === "charge") angle = Math.atan2(e.dashVy, e.dashVx);
    else angle = Math.atan2(e.vy, e.vx);
    ctx.rotate(angle);
    drawBoar(ctx, e, stunned);
  } else if (e.type === "orbiter") {
    if (stunned) ctx.rotate(e.spin);
    drawWatcher(ctx, e, stunned);
  } else {
    ctx.rotate(e.spin);
    drawGremlin(ctx, e, stunned);
  }
  ctx.restore();
}

// A foe's head only, peeking over the draft panel.
export function drawFoeHead(ctx, type, x, y, r, t = 0) {
  const fake = {
    type, radius: r, anim: t, spin: t * 1.3,
    vx: 30, vy: 10, state: "roam", dashVx: 0, dashVy: 0, flying: false,
  };
  ctx.save();
  ctx.translate(x, y);
  if (type === "spinner") drawGremlin(ctx, fake, false);
  else if (type === "chaser") drawBrute(ctx, fake, false);
  else if (type === "orbiter") drawWatcher(ctx, fake, false);
  else drawBoar(ctx, fake, false);
  ctx.restore();
}
