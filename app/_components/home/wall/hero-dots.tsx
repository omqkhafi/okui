// SPDX-License-Identifier: Apache-2.0
"use client";

import { useEffect, useRef } from "react";

import { createDotField, type DotField } from "./dot-field";

export function HeroDots({
  turn,
}: {
  /** What the page is turned to: a change sends a ring through the grid. */
  turn: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const field = useRef<DotField | null>(null);
  const shown = useRef(turn);

  useEffect(() => {
    const drawn = canvas.current;
    const stage = drawn?.parentElement;
    if (!drawn || !stage) return;
    // With less motion the grid is drawn once and stays.
    const live = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    field.current = createDotField(drawn, stage, live);
    return () => {
      field.current?.destroy();
      field.current = null;
    };
  }, []);

  useEffect(() => {
    if (shown.current === turn) return;
    shown.current = turn;
    // From the middle of the stage, where the headline is.
    field.current?.ripple(0.5, 0.45);
  }, [turn]);

  return <canvas ref={canvas} className="hero-dots" aria-hidden="true" />;
}
