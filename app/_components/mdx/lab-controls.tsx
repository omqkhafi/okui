// SPDX-License-Identifier: Apache-2.0
"use client";

import { useReducedMotion } from "motion/react";
import { useState, type CSSProperties } from "react";

import { Button } from "@/components/okui/button";
import { DURATION_MS } from "@/lib/okui/motion";

import type { MicroPageText } from "../../_lib/micro-page";

const kebab = (name: string) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

/** How much slower the "0.25×" button makes everything. */
export const SLOW = 4;

/**
 * The two switches of a live lab: a quarter of the speed, to see the movement, and reduced motion,
 * which a page cannot change in the system and so is stood in for by the tokens the setting sets.
 * `style` goes on the lab's wrapper: custom properties inherit, so every control inside reads them.
 */
export function useLab() {
  const system = useReducedMotion() ?? false;
  const [slow, setSlow] = useState(false);
  const [reduced, setReduced] = useState(false);
  // A person who has asked the system for less motion already has the tokens at 1 ms.
  const style: CSSProperties = {};
  if (!system) {
    for (const [name, ms] of Object.entries(DURATION_MS)) {
      const value = reduced ? "1ms" : slow ? `${ms * SLOW}ms` : undefined;
      if (value) (style as Record<string, string>)[`--ok-dur-${kebab(name)}`] = value;
    }
    if (reduced) {
      Object.assign(style, {
        "--ok-press-scale": "1",
        "--ok-press-scale-surface": "1",
        "--ok-press-scale-choice": "1",
        "--ok-stagger-step": "0ms",
      });
    }
  }
  return {
    slow,
    reduced: reduced || system,
    setSlow,
    setReduced,
    style,
    /** The factor the JavaScript of a lab stretches its times by. */
    factor: slow && !reduced ? SLOW : 1,
  };
}

export function LabControls({
  text,
  lab,
}: {
  text: MicroPageText;
  lab: ReturnType<typeof useLab>;
}) {
  return (
    <div className="inline-flex w-fit flex-wrap items-center gap-1 rounded-(--ok-radius-control) bg-muted p-1">
      <Button
        variant={lab.slow ? "default" : "ghost"}
        size="sm"
        aria-pressed={lab.slow}
        onClick={() => lab.setSlow((now) => !now)}
      >
        {text.slow}
      </Button>
      <Button
        variant={lab.reduced ? "default" : "ghost"}
        size="sm"
        aria-pressed={lab.reduced}
        onClick={() => lab.setReduced((now) => !now)}
      >
        {text.reduce}
      </Button>
    </div>
  );
}
