// SPDX-License-Identifier: Apache-2.0
"use client";

import { useEffect, useRef } from "react";

import { createDotField } from "./dot-field";

export function HeroDots() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const drawn = canvas.current;
    const stage = drawn?.parentElement;
    if (!drawn || !stage) return;
    // With less motion the grid is drawn once and stays.
    const live = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const field = createDotField(drawn, stage, live);
    return () => field?.destroy();
  }, []);

  return <canvas ref={canvas} className="hero-dots" aria-hidden="true" />;
}
