// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Beam, type BeamTone } from "@/components/okui/beam";
import { waveLight } from "@/lib/okui/wave-light";
import { cn } from "@/lib/utils";

type WaveType = "vertical" | "horizontal" | "diagonal" | "center";
type Point = { x: number; y: number };
type Name = string | number;

type WaveProps = React.ComponentProps<"div"> & {
  /** Names the screen being shown. A new value sends the wave and brings in the new children. */
  screen: string | number;
  /** The way the wave runs: up or down, side to side, corner to corner, or out from a point. */
  type?: WaveType;
  /** The colors the wave carries, the same palettes as Beam. */
  tone?: BeamTone;
  /** The wave starts where the person pressed. Off, it starts at the middle of the bottom edge. */
  follow?: boolean;
  /** Draws the wave back into where it was pressed, for going back. */
  reverse?: boolean;
  /** Milliseconds the wave takes to cross. */
  duration?: number;
  /** How far the wave bends what it passes: 1 by default, 0 for color and reveal alone. */
  strength?: number;
};

/** The screen draws in toward the press for this long before the wave leaves. */
const PULL_MS = 140;
/** Half the width of the colored and bent band, in pixels. */
const BAND = 72;
/** Where one screen gives way to the other, in pixels. */
const SOFT = 44;
/** The radius of the ring in its own map, out of 1. */
const RING = 0.75;
/** How long one screen takes to fade into the next where motion is turned down. */
const FADE_MS = 200;

/**
 * Its children as they were when it was last free to draw them. Held, it keeps the same elements,
 * so a screen that is leaving keeps what was typed in it and how it looked.
 */
const Held = React.memo(
  function Held({ children }: { hold: boolean; children?: React.ReactNode }) {
    return children;
  },
  (_, next) => next.hold,
);

/** The circle that makes the front: its center, and the radii it grows between. */
function waveGeometry(type: WaveType, width: number, height: number, at: Point) {
  const sideX = at.x >= width / 2 ? 1 : -1;
  const sideY = at.y >= height / 2 ? 1 : -1;
  // A center far behind the press makes a gently bowed front whose crest is where the press was.
  const span =
    type === "vertical" ? height : type === "horizontal" ? width : Math.hypot(width, height);
  const reach = 1.6 * span;
  const center: Point = {
    vertical: { x: at.x, y: at.y + sideY * reach },
    horizontal: { x: at.x + sideX * reach, y: at.y },
    diagonal: {
      x: at.x + sideX * reach * Math.SQRT1_2,
      y: at.y + sideY * reach * Math.SQRT1_2,
    },
    center: at,
  }[type];
  const from = Math.hypot(
    center.x - Math.min(Math.max(center.x, 0), width),
    center.y - Math.min(Math.max(center.y, 0), height),
  );
  const far = Math.max(
    Math.hypot(center.x, center.y),
    Math.hypot(center.x - width, center.y),
    Math.hypot(center.x, center.y - height),
    Math.hypot(center.x - width, center.y - height),
  );
  return { center, from, to: far + BAND };
}

/** A ring that pushes along its own radius, drawn as the red and green of a displacement map. */
function ringMap(half: number) {
  const size = 384;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) return "";
  const image = context.createImageData(size, size);
  for (let row = 0; row < size; row++) {
    for (let column = 0; column < size; column++) {
      const x = (column + 0.5) / (size / 2) - 1;
      const y = (row + 0.5) / (size / 2) - 1;
      const radius = Math.hypot(x, y);
      const off = (radius - RING) / half;
      const push = Math.abs(off) < 1 ? Math.sin(Math.PI * off) : 0;
      const index = (row * size + column) * 4;
      image.data[index] = 128 + 127 * push * (x / radius);
      image.data[index + 1] = 128 + 127 * push * (y / radius);
      image.data[index + 2] = 128;
      image.data[index + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

// Bending live content needs a filter that reads an image, which only Chromium draws reliably.
// Elsewhere the wave still crosses with its colors and reveals the new screen.
const canBend = () => /Chrome\//.test(navigator.userAgent);

// The fills under an element, nearest first, down to one that lets nothing through. The three
// colors are bent apart and added back, which comes out right only over an opaque picture: a
// see-through fill would be counted three times and darken. The same fills run on past the box, so
// bending at an edge has something to read there.
function surfaceUnder(element: Element) {
  const fills: string[] = [];
  for (let node: Element | null = element; node; node = node.parentElement) {
    const color = getComputedStyle(node).backgroundColor;
    const match = color.match(/\/\s*([\d.]+%?)\s*\)$/) ?? color.match(/^rgba\(.*,\s*([\d.]+)\)$/);
    const alpha = match ? Number.parseFloat(match[1]!) / (match[1]!.endsWith("%") ? 100 : 1) : 1;
    if (color === "transparent" || alpha === 0) continue;
    fills.push(color);
    if (alpha === 1) break;
  }
  return [...fills, "Canvas"];
}

const CHANNELS = [
  "1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0",
  "0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0",
  "0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0",
] as const;

/**
 * One screen giving way to the next with a wave of color: the content draws in toward the press,
 * then the wave leaves from there, bending what it crosses, with the new screen behind it. It holds
 * the leaving screen as it was until the wave has passed. With reduced motion one fades into the
 * other.
 */
function Wave({
  screen,
  type = "vertical",
  tone = "colorful",
  follow = true,
  reverse = false,
  duration = 1100,
  strength = 1,
  className,
  children,
  ...props
}: WaveProps) {
  const id = `ok-wave-${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const root = React.useRef<HTMLDivElement>(null);
  const stack = React.useRef<HTMLDivElement>(null);
  const incoming = React.useRef<HTMLDivElement>(null);
  const outgoing = React.useRef<HTMLDivElement>(null);
  const front = React.useRef<HTMLCanvasElement>(null);
  const haze = React.useRef<HTMLSpanElement>(null);
  const filter = React.useRef<SVGFilterElement>(null);
  const press = React.useRef<Point | null>(null);

  // The name that was here before is the screen that leaves. Its content is held by `Held`.
  const [names, setNames] = React.useState({ now: screen, before: null as Name | null });
  if (names.now !== screen) setNames({ now: screen, before: names.now });
  const leaving = names.before === screen ? null : names.before;

  // Where the next wave starts from. Listeners, not props: the box itself is not a control.
  React.useEffect(() => {
    const element = root.current;
    if (!element) return;
    const at = (x: number, y: number) => {
      const box = element.getBoundingClientRect();
      press.current = { x: x - box.left, y: y - box.top };
    };
    const onPointer = (event: PointerEvent) => at(event.clientX, event.clientY);
    // A click with no pointer, from the keyboard or an agent, starts at the middle of its target.
    const onClick = (event: MouseEvent) => {
      if (event.detail !== 0 || !(event.target instanceof Element)) return;
      const box = event.target.getBoundingClientRect();
      at(box.left + box.width / 2, box.top + box.height / 2);
    };
    element.addEventListener("pointerdown", onPointer, true);
    element.addEventListener("click", onClick, true);
    return () => {
      element.removeEventListener("pointerdown", onPointer, true);
      element.removeEventListener("click", onClick, true);
    };
  }, []);

  const running = leaving !== null;

  React.useLayoutEffect(() => {
    const box = root.current;
    const sheet = stack.current;
    const next = incoming.current;
    const previous = outgoing.current;
    const colors = front.current;
    const mist = haze.current;
    if (leaving === null || !box || !sheet || !next || !previous || !colors || !mist) return;

    // The button that was pressed leaves with its screen, so focus moves to the new one.
    if (previous.contains(document.activeElement)) next.focus({ preventScroll: true });

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finish = () => setNames((held) => ({ now: held.now, before: null }));
    if (still || document.hidden || duration <= 0) {
      previous.style.display = "none";
      // A fade moves nothing, so it stays where motion is turned down.
      const fade =
        still && !document.hidden && duration > 0
          ? next.animate?.([{ opacity: 0 }, { opacity: 1 }], FADE_MS)
          : undefined;
      const swap = setTimeout(finish, fade ? FADE_MS : 0);
      return () => {
        clearTimeout(swap);
        fade?.cancel();
      };
    }

    const width = box.offsetWidth;
    const height = box.offsetHeight;
    const at = (follow && press.current) || { x: width / 2, y: height };
    const { center, from, to } = waveGeometry(type, width, height, at);
    const middle = (from + to) / 2;
    const place = `circle at ${center.x}px ${center.y}px`;

    const bend = strength > 0 && canBend() ? filter.current : null;
    const ring = bend?.querySelector("feImage");
    const shifts = bend ? [...bend.querySelectorAll("feDisplacementMap")] : [];
    if (bend && ring) {
      ring.setAttribute("href", ringMap(Math.min(0.24, (BAND * RING) / middle)));
      const fills = surfaceUnder(box);
      sheet.style.background = fills
        .map((color) => `linear-gradient(${color}, ${color})`)
        .join(", ");
      sheet.style.boxShadow = fills.map((color) => `0 0 0 48px ${color}`).join(", ");
      sheet.style.filter = `url(#${id})`;
    }
    sheet.style.transformOrigin = `${at.x}px ${at.y}px`;

    const tones = [1, 2, 3, 4].map((index) => {
      colors.style.color = `var(--ok-wave-${index})`;
      return getComputedStyle(colors).color;
    });
    const corner = Number.parseFloat(getComputedStyle(box).borderTopLeftRadius) || 0;
    const light = waveLight(colors, tones, corner);
    colors.style.opacity = "1";

    // Where the two screens meet, seen from the side the wave has been.
    const inside = (radius: number) =>
      `radial-gradient(${place}, #fff ${radius - SOFT}px, #fff0 ${radius}px)`;
    const outside = (radius: number) =>
      `radial-gradient(${place}, #fff0 ${radius - SOFT}px, #fff ${radius}px)`;

    const draw = (elapsed: number) => {
      const pull = 1 - (1 - Math.min(1, elapsed / PULL_MS)) ** 2;
      const time = Math.min(1, Math.max(0, (elapsed - PULL_MS) / duration));
      // Fast away from the press, then a long settle. In reverse the same ring closes again.
      const travel = 1 - (1 - time) ** 2.4;
      const radius = from + (to - from) * (reverse ? 1 - travel : travel);
      const swell = Math.sin(Math.PI * time);
      const energy = Math.min(1, time / 0.08) * Math.min(1, (1 - time) / 0.4);

      sheet.style.scale = `${1 - 0.035 * pull * Math.max(0, 1 - time / 0.4)}`;
      next.style.maskImage = (reverse ? outside : inside)(radius);
      previous.style.maskImage = (reverse ? inside : outside)(radius);

      // What lies under the crest goes out of focus for as long as the crest is on it.
      const blur = `blur(${(5 * strength * swell).toFixed(2)}px)`;
      const under = `radial-gradient(${place}, #0000 ${radius - BAND}px, #000 ${radius - SOFT / 2}px, #0000 ${radius + BAND / 2}px)`;
      mist.style.backdropFilter = blur;
      mist.style.setProperty("-webkit-backdrop-filter", blur);
      mist.style.maskImage = under;

      if (light) {
        light({
          center,
          radius: radius - SOFT / 2,
          time: elapsed / 1000,
          energy,
          press: at,
          gather: pull * Math.max(0, 1 - time / 0.3),
        });
      } else {
        // No WebGL: the same colors as plain rings.
        colors.style.background = `radial-gradient(${place}, transparent ${radius - BAND}px, var(--ok-wave-1) ${radius - BAND * 0.6}px, var(--ok-wave-2) ${radius - BAND * 0.25}px, var(--ok-wave-3) ${radius + BAND * 0.1}px, var(--ok-wave-4) ${radius + BAND * 0.4}px, transparent ${radius + BAND * 0.8}px)`;
        colors.style.opacity = `${0.5 * swell}`;
      }

      if (bend && ring) {
        const half = radius / RING;
        ring.setAttribute("x", `${center.x - half}`);
        ring.setAttribute("y", `${center.y - half}`);
        ring.setAttribute("width", `${half * 2}`);
        ring.setAttribute("height", `${half * 2}`);
        // Red, green and blue bend by different amounts, which leaves color on every edge.
        shifts.forEach((shift, index) => {
          shift.setAttribute("scale", `${34 * strength * swell * (1 + index * 0.35)}`);
        });
      }
    };

    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const elapsed = now - start;
      draw(elapsed);
      if (elapsed < PULL_MS + duration) frame = requestAnimationFrame(step);
      else finish();
    };
    draw(0);
    frame = requestAnimationFrame(step);
    // A tab put in the background stops drawing; the old screen must still go.
    const fallback = setTimeout(finish, PULL_MS + duration + 400);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(fallback);
      for (const element of [next, previous]) element.style.maskImage = "";
      sheet.style.filter = "";
      sheet.style.background = "";
      sheet.style.boxShadow = "";
      sheet.style.scale = "";
      sheet.style.transformOrigin = "";
      colors.style.background = "";
      colors.style.color = "";
      colors.style.opacity = "";
      mist.style.backdropFilter = "";
      mist.style.removeProperty("-webkit-backdrop-filter");
      mist.style.maskImage = "";
    };
  }, [leaving, type, follow, reverse, duration, strength, id]);

  const layer = (name: Name, gone: boolean) => (
    <div
      key={name}
      ref={gone ? outgoing : incoming}
      data-slot="wave-screen"
      data-leaving={gone ? "" : undefined}
      className="ok-wave-screen"
      tabIndex={-1}
      inert={gone}
      aria-hidden={gone || undefined}
    >
      <Held hold={gone}>{gone ? null : children}</Held>
    </div>
  );
  const current = layer(screen, false);

  return (
    <div
      {...props}
      ref={root}
      data-slot="wave"
      data-tone={tone}
      data-type={type}
      data-running={running ? "" : undefined}
      className={cn("ok-wave", className)}
    >
      <div ref={stack} className="ok-wave-stack">
        {leaving === null ? [current] : [layer(leaving, true), current]}
      </div>
      <span ref={haze} aria-hidden="true" className="ok-wave-haze" />
      <canvas ref={front} aria-hidden="true" className="ok-wave-front" />
      <Beam tone={tone} active={running} duration={duration * 2} />
      <svg aria-hidden="true" width="0" height="0" className="absolute">
        <filter
          ref={filter}
          id={id}
          x="-20%"
          y="-20%"
          width="140%"
          height="140%"
          primitiveUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feFlood floodColor="rgb(128 128 128)" result="flat" />
          <feImage preserveAspectRatio="none" result="ring" />
          <feMerge result="map">
            <feMergeNode in="flat" />
            <feMergeNode in="ring" />
          </feMerge>
          {CHANNELS.map((values, index) => (
            <React.Fragment key={values}>
              <feDisplacementMap
                in="SourceGraphic"
                in2="map"
                xChannelSelector="R"
                yChannelSelector="G"
                scale="0"
                result={`shift-${index}`}
              />
              <feColorMatrix in={`shift-${index}`} values={values} result={`channel-${index}`} />
            </React.Fragment>
          ))}
          <feBlend in="channel-0" in2="channel-1" mode="screen" result="two" />
          <feBlend in="two" in2="channel-2" mode="screen" />
        </filter>
      </svg>
    </div>
  );
}

export { waveGeometry, Wave };
export type { WaveProps, WaveType };
