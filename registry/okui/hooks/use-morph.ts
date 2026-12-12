// SPDX-License-Identifier: Apache-2.0
"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";

import { morphTransition, nextMorphSize, type MorphSize } from "@/lib/okui/morph";

/**
 * Measures the face a morphing surface is going to, and hands back what the surface needs to
 * change shape without a jump. Put `measure` on the element that holds the face, at its natural
 * size (`w-max`, pinned to the start edge and the top with `justify-self-start self-start`), and animate the surface to `size`. A face that changes
 * size by itself, such as a label that is translated, is followed too, because the reading is kept
 * by a ResizeObserver.
 *
 * ```tsx
 * const { measure, size, transition } = useMorph({ reduced });
 * <m.div initial={false} animate={{ width: size.width ?? "auto" }} transition={transition}>
 *   <div ref={measure} className="w-max">{face}</div>
 * </m.div>
 * ```
 *
 * The surface is measured, never guessed, so the target is known before it moves and nothing around
 * it is laid out twice. For a morph with no animation library, use `size` as the
 * `--ok-morph-inline` and `--ok-morph-block` variables of `ok-morph`: `style` is those two, and the
 * transition is CSS.
 */
export function useMorph(options: { reduced?: boolean; axis?: "width" | "both" } = {}) {
  const { reduced = false, axis = "width" } = options;
  const [reading, setReading] = useState<MorphSize & { grow: boolean }>({ grow: true });
  const observer = useRef<ResizeObserver | undefined>(undefined);
  useEffect(() => () => observer.current?.disconnect(), []);

  const measure = useCallback(
    (node: HTMLElement | null) => {
      if (!node) return;
      observer.current?.disconnect();
      const read = () => {
        const box = node.getBoundingClientRect();
        setReading((before) =>
          nextMorphSize(before, {
            width: box.width,
            height: axis === "both" ? box.height : undefined,
          }),
        );
      };
      read();
      observer.current = new ResizeObserver(read);
      observer.current.observe(node);
    },
    [axis],
  );

  const size: MorphSize = { width: reading.width, height: reading.height };
  return {
    /** A ref callback for the element that holds the face at its natural size. */
    measure,
    /** The size the surface is going to; empty until the first reading. */
    size,
    /** Whether the last change made the surface bigger. */
    grow: reading.grow,
    /** The transition for the way it moved: a spring, or none under reduced motion. */
    transition: morphTransition({ reduced, grow: reading.grow }),
    /** For `ok-morph`: the measured size as the two variables it reads. */
    style: {
      "--ok-morph-inline": size.width === undefined ? undefined : `${size.width}px`,
      "--ok-morph-block": size.height === undefined ? undefined : `${size.height}px`,
    } as CSSProperties,
  };
}
