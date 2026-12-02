// input.js — keyboard and mouse state: movement vector, dash trigger, confirm.

const keys = new Set();
let dashQueued = false;
let confirmQueued = false;
let mouseX = 640;
let mouseY = 400;
let mouseDown = false;

export function bindKeyboardAndMouse(canvas) {
  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) {
      e.preventDefault();
    }
    if (!keys.has(k)) {
      if (k === " " || k === "shift") dashQueued = true;
      if (k === " " || k === "enter") confirmQueued = true;
    }
    keys.add(k);
  });
  window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
  canvas.addEventListener("mousemove", (e) => {
    const r = canvas.getBoundingClientRect();
    mouseX = ((e.clientX - r.left) / r.width) * canvas.width;
    mouseY = ((e.clientY - r.top) / r.height) * canvas.height;
  });
  canvas.addEventListener("mousedown", () => {
    mouseDown = true;
    dashQueued = true;
    confirmQueued = true;
  });
  window.addEventListener("mouseup", () => {
    mouseDown = false;
  });
}

export function movementVector() {
  let x = 0;
  let y = 0;
  if (keys.has("a") || keys.has("arrowleft")) x -= 1;
  if (keys.has("d") || keys.has("arrowright")) x += 1;
  if (keys.has("w") || keys.has("arrowup")) y -= 1;
  if (keys.has("s") || keys.has("arrowdown")) y += 1;
  if (x !== 0 && y !== 0) {
    const inv = Math.SQRT1_2;
    x *= inv;
    y *= inv;
  }
  return { x, y };
}

export function dashPressed() {
  const d = dashQueued;
  dashQueued = false;
  return d;
}

export function confirmPressed() {
  const c = confirmQueued;
  confirmQueued = false;
  return c;
}

export function mousePosition() {
  return { x: mouseX, y: mouseY, down: mouseDown };
}
