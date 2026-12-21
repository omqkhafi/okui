// SPDX-License-Identifier: Apache-2.0
"use client";

import { useLayoutEffect, useRef } from "react";

import { createDotField } from "./dot-field";

/** The dotted field behind the home claim. It draws as soon as the canvas is on the page. */
export function HeroDots() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const drawn = canvas.current;
    const stage = drawn?.parentElement;
    if (!drawn || !stage) return;
    // With less motion the grid is drawn once and stays.
    const live = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const field = createDotField(drawn, stage, live);
    drawn.dataset.drawn = "";
    return () => {
      delete drawn.dataset.drawn;
      field?.destroy();
    };
  }, []);

  return <canvas ref={canvas} className="hero-dots" aria-hidden="true" />;
}
