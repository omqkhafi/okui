// SPDX-License-Identifier: Apache-2.0

// The background of the top of the home page: a grid of dots that is strongest behind the headline.
// A pointer pushes the dots aside and lights them, and a press, or a change of language, sends a
// ring through the grid. At rest nothing is redrawn.

type Dot = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Where the dot belongs. */
  homeX: number;
  homeY: number;
  /** How strong the dot is at rest, from 0 to 1. */
  glow: number;
};

type Ripple = { x: number; y: number; radius: number };

export type DotField = {
  /** A ring from a point given as a share of the stage's width and height. */
  ripple: (x: number, y: number) => void;
  destroy: () => void;
};

const GRID = 24;
const STEP_MS = 1000 / 60;
const REACH = 120;
const LIGHT = 230;
const RING = 30;
const TAU = Math.PI * 2;

export function createDotField(
  canvas: HTMLCanvasElement,
  stage: HTMLElement,
  live: boolean,
): DotField | null {
  const context = canvas.getContext("2d");
  if (!context) return null;

  let width = 0;
  let height = 0;
  let dots: Dot[] = [];
  let ripples: Ripple[] = [];
  let ink = "";
  let accent = "";
  let frame = 0;
  let last = 0;
  let owed = 0;
  let seen = true;
  const pointer = { x: -1e4, y: -1e4 };

  const readColors = () => {
    const style = getComputedStyle(canvas);
    ink = style.color;
    accent = style.caretColor;
  };

  const measure = () => {
    const box = canvas.getBoundingClientRect();
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    width = box.width;
    height = box.height;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    dots = [];
    for (let y = GRID / 2; y < height; y += GRID) {
      for (let x = (width / 2) % GRID; x < width; x += GRID) {
        const glow = Math.max(0, 1 - Math.hypot((x - width / 2) / (width * 0.62), y / height));
        if (glow > 0.02) dots.push({ x, y, homeX: x, homeY: y, vx: 0, vy: 0, glow });
      }
    }
  };

  // How close a dot is to the nearest ring, from 0 (far) to 1 (on it).
  const ringed = (dot: Dot) => {
    let close = 0;
    for (const ripple of ripples) {
      const off = Math.abs(Math.hypot(dot.x - ripple.x, dot.y - ripple.y) - ripple.radius);
      close = Math.max(close, 1 - off / RING);
    }
    return close;
  };

  const step = () => {
    let speed = 0;
    for (const dot of dots) {
      dot.vx = (dot.vx + (dot.homeX - dot.x) * 0.05) * 0.84;
      dot.vy = (dot.vy + (dot.homeY - dot.y) * 0.05) * 0.84;
      const dx = dot.x - pointer.x;
      const dy = dot.y - pointer.y;
      const near = Math.hypot(dx, dy);
      if (near < REACH && near > 0) {
        const force = (1 - near / REACH) ** 2 * 2.6;
        dot.vx += (dx / near) * force;
        dot.vy += (dy / near) * force;
      }
      for (const ripple of ripples) {
        const rx = dot.x - ripple.x;
        const ry = dot.y - ripple.y;
        const distance = Math.hypot(rx, ry);
        if (distance > 0 && Math.abs(distance - ripple.radius) < 14) {
          dot.vx += (rx / distance) * 1.5;
          dot.vy += (ry / distance) * 1.5;
        }
      }
      dot.x += dot.vx;
      dot.y += dot.vy;
      speed = Math.max(speed, Math.abs(dot.vx) + Math.abs(dot.vy));
    }
    ripples = ripples.filter((ripple) => (ripple.radius += 11) < Math.hypot(width, height));
    return speed > 0.05 || ripples.length > 0;
  };

  const draw = () => {
    context.clearRect(0, 0, width, height);
    const lit: [Dot, number][] = [];
    context.fillStyle = ink;
    for (const dot of dots) {
      const near = Math.hypot(dot.x - pointer.x, dot.y - pointer.y);
      const strength = Math.max(near < LIGHT ? 1 - near / LIGHT : 0, ringed(dot) * 0.8);
      if (strength > 0) {
        lit.push([dot, strength]);
        continue;
      }
      context.globalAlpha = 0.34 * dot.glow;
      context.fillRect(dot.x - 1, dot.y - 1, 2, 2);
    }
    // Around the pointer and on a ring the dots grow and take the accent.
    context.fillStyle = accent;
    for (const [dot, strength] of lit) {
      context.globalAlpha = Math.min(1, 0.34 * dot.glow + 0.66 * strength);
      context.beginPath();
      context.arc(dot.x, dot.y, 1 + 1.4 * strength, 0, TAU);
      context.fill();
    }
    context.globalAlpha = 1;
  };

  const tick = (now: number) => {
    owed = Math.min(owed + (now - last), STEP_MS * 3);
    last = now;
    let moving = true;
    while (owed >= STEP_MS) {
      moving = step();
      owed -= STEP_MS;
    }
    draw();
    frame = moving && seen ? requestAnimationFrame(tick) : 0;
  };

  const wake = () => {
    if (frame || !seen) return;
    if (!live) {
      draw();
      return;
    }
    last = performance.now();
    owed = STEP_MS;
    frame = requestAnimationFrame(tick);
  };

  const at = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };
  const follow = (event: PointerEvent) => {
    Object.assign(pointer, at(event));
    wake();
  };
  const leave = () => {
    pointer.x = -1e4;
    pointer.y = -1e4;
    wake();
  };
  const press = (event: PointerEvent) => {
    ripples.push({ ...at(event), radius: 0 });
    wake();
  };

  // The colors follow the theme, which fades: read them now and once it has arrived.
  let late = 0;
  const recolor = () => {
    readColors();
    wake();
    window.clearTimeout(late);
    late = window.setTimeout(() => {
      readColors();
      draw();
    }, 450);
  };
  const themes = new MutationObserver(recolor);
  themes.observe(document.documentElement, { attributes: true });
  const look = stage.closest(".site-look");
  if (look) themes.observe(look, { attributes: true });

  const sizes = new ResizeObserver(() => {
    const box = canvas.getBoundingClientRect();
    if (Math.abs(box.width - width) < 1 && Math.abs(box.height - height) < 1) return;
    measure();
    draw();
    wake();
  });
  sizes.observe(stage);

  const view = new IntersectionObserver(([entry]) => {
    seen = entry?.isIntersecting ?? true;
    if (seen) wake();
  });
  view.observe(stage);

  if (live) {
    stage.addEventListener("pointermove", follow);
    stage.addEventListener("pointerdown", press);
    stage.addEventListener("pointerleave", leave);
    stage.addEventListener("pointercancel", leave);
  }
  readColors();
  measure();
  draw();

  return {
    ripple: (x, y) => {
      if (!live) return;
      ripples.push({ x: x * width, y: y * height, radius: 0 });
      wake();
    },
    destroy: () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(late);
      themes.disconnect();
      sizes.disconnect();
      view.disconnect();
      stage.removeEventListener("pointermove", follow);
      stage.removeEventListener("pointerdown", press);
      stage.removeEventListener("pointerleave", leave);
      stage.removeEventListener("pointercancel", leave);
    },
  };
}
