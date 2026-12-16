// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

// Liquid glass for a small capsule, such as the date pill of a chart: what is behind it bends at the rim
// through an SVG displacement map, with red, green and blue displaced by slightly different amounts for a
// thin fringe. Only Chromium draws an SVG filter in `backdrop-filter`; elsewhere the pill is a plain
// frosted blur with the same highlights.

const MAP_WIDTH = 128;
const MAP_HEIGHT = 32;
/** How thick the refracting rim is, as a share of the short side. */
const MAP_BORDER = 0.07;
/** How soft the still middle is. */
const MAP_BLUR = 4;
/** How far the rim pulls what is behind it, in pixels. */
const DISPLACEMENT_SCALE = -48;
const CHANNEL_OFFSETS = [0, 6, 12] as const;
const CHANNEL_MATRICES = [
  "1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0",
  "0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0",
  "0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0",
] as const;
const SATURATION = 1.6;

/**
 * The surface of a glass pill: a clear fill (a step of the fill scale) and nothing else. It sits on the
 * chart's panel, which holds the stack's one shadow, so the pill draws no shadow and no edge of its own;
 * the refracting rim of the glass is what sets it off.
 */
const CHART_GLASS_CLASS =
  "relative overflow-hidden rounded-full bg-(--ok-fill-1) text-foreground ok-edge-contrast";

// Red runs across and blue down, combined by difference, with a blurred grey capsule over the middle so
// that only the rim bends what is behind.
function displacementMap(): string {
  const radius = MAP_HEIGHT / 2;
  const inset = Math.min(MAP_WIDTH, MAP_HEIGHT) * (MAP_BORDER / 2);
  const size = `width="${MAP_WIDTH}" height="${MAP_HEIGHT}"`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MAP_WIDTH} ${MAP_HEIGHT}" ${size}><defs><linearGradient id="r" x1="100%" y1="0%" x2="0%" y2="0%"><stop offset="0%" stop-color="black"/><stop offset="100%" stop-color="red"/></linearGradient><linearGradient id="b" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="black"/><stop offset="100%" stop-color="blue"/></linearGradient><filter id="s"><feGaussianBlur stdDeviation="${MAP_BLUR}"/></filter></defs><rect ${size} fill="black"/><rect ${size} rx="${radius}" fill="url(#r)"/><rect ${size} rx="${radius}" fill="url(#b)" style="mix-blend-mode:difference"/><rect x="${inset}" y="${inset}" width="${MAP_WIDTH - inset * 2}" height="${MAP_HEIGHT - inset * 2}" rx="${radius - inset}" fill="gray" fill-opacity="0.93" filter="url(#s)"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function refracts(): boolean {
  if (typeof window === "undefined" || typeof CSS === "undefined") return false;
  const brands = (
    navigator as Navigator & { userAgentData?: { brands?: Array<{ brand: string }> } }
  ).userAgentData?.brands;
  const chromium = brands?.some((entry) => entry.brand === "Chromium") ?? false;
  return chromium && CSS.supports("backdrop-filter", "url(#ok-glass)");
}

/** A surface of liquid glass round its children. It is drawn in the browser only, such as a pill under the pointer. */
function ChartGlass({ className, style, children, ...props }: React.ComponentProps<"span">) {
  const filterId = `ok-glass-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const surface = React.useRef<HTMLSpanElement>(null);
  const image = React.useRef<SVGFEImageElement>(null);
  const bends = refracts();
  React.useLayoutEffect(() => {
    const node = surface.current;
    const map = image.current;
    if (!node || !map) return;
    const sync = () => {
      map.setAttribute("width", `${node.offsetWidth}`);
      map.setAttribute("height", `${node.offsetHeight}`);
    };
    sync();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(sync);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const backdrop = bends
    ? `url(#${filterId}) saturate(${SATURATION})`
    : `blur(6px) saturate(${SATURATION})`;
  return (
    <span
      {...props}
      ref={surface}
      data-variant="glass"
      className={className}
      style={{ backdropFilter: backdrop, WebkitBackdropFilter: backdrop, ...style }}
    >
      {bends ? (
        <svg aria-hidden="true" className="pointer-events-none absolute" width="0" height="0">
          <filter id={filterId} colorInterpolationFilters="sRGB">
            <feImage
              ref={image}
              href={displacementMap()}
              preserveAspectRatio="none"
              result="map"
              x="0"
              y="0"
              width={MAP_WIDTH}
              height={MAP_HEIGHT}
            />
            {CHANNEL_OFFSETS.map((offset, channel) => (
              <React.Fragment key={offset}>
                <feDisplacementMap
                  in="SourceGraphic"
                  in2="map"
                  scale={DISPLACEMENT_SCALE + offset}
                  xChannelSelector="R"
                  yChannelSelector="B"
                  result={`bent${channel}`}
                />
                <feColorMatrix
                  in={`bent${channel}`}
                  type="matrix"
                  values={CHANNEL_MATRICES[channel]}
                  result={`channel${channel}`}
                />
              </React.Fragment>
            ))}
            <feBlend in="channel0" in2="channel1" mode="screen" result="pair" />
            <feBlend in="pair" in2="channel2" mode="screen" result="all" />
            <feGaussianBlur in="all" stdDeviation="0.3" />
          </filter>
        </svg>
      ) : null}
      {children}
    </span>
  );
}

export { CHART_GLASS_CLASS, ChartGlass };
