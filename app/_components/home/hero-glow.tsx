// SPDX-License-Identifier: Apache-2.0
"use client";

import { useEffect, useRef } from "react";

// The grid of dots behind the hero, with a light that follows the pointer: the dots around the
// pointer show stronger. The position goes to two CSS variables, once per frame, so nothing renders
// again. A touch screen has no pointer to follow, so the light stays off there.
export function HeroGlow() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const grid = ref.current;
    const hero = grid?.parentElement;
    if (!grid || !hero || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let frame = 0;
    const move = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = grid.getBoundingClientRect();
        grid.style.setProperty("--mx", `${event.clientX - box.left}px`);
        grid.style.setProperty("--my", `${event.clientY - box.top}px`);
        grid.setAttribute("data-lit", "");
      });
    };
    const leave = () => {
      cancelAnimationFrame(frame);
      grid.removeAttribute("data-lit");
    };
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", leave);
    };
  }, []);
  return <div ref={ref} className="hero-grid" aria-hidden="true" />;
}
