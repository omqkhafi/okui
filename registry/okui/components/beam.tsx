// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

type BeamTone =
  | "colorful"
  | "mono"
  | "ocean"
  | "sunset"
  | "forest"
  | "candy"
  | "ice"
  | "gold"
  | "success"
  | "warning"
  | "destructive";

type BeamProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** Shows the light. Turning it off stops it, with the `finish` you chose. */
  active?: boolean;
  /** The colors: a palette, `mono` for the text's own ink, or the color of a result. */
  tone?: BeamTone;
  /** `travel` moves the light along the edge; `pulse` lets it breathe in place. */
  motion?: "travel" | "pulse";
  /** The whole `edge`, the bottom `line`, a thin one for `small` controls, or a halo `outer`. */
  shape?: "edge" | "line" | "small" | "outer";
  /** A smooth `glow`, or the same light through a grid of dots. */
  texture?: "glow" | "dither";
  /** What turning `active` off looks like: a `fade`, a `wave` across, or dots that `fall`. */
  finish?: "fade" | "wave" | "fall";
  /** One turn that fades in and out, then nothing. Give it a new `key` to play it again. */
  once?: boolean;
  /** Milliseconds for one turn. */
  duration?: number;
  /** Brighter or dimmer light, 1 by default. */
  brightness?: number;
  /** Turns every color around the wheel, in degrees. */
  hue?: number;
};

const FINISH_MS = 1600;

/**
 * Light inside the edge of a surface, with no line around it. It is a layer: put it inside a
 * positioned element, such as a Card or a `relative` row, and it takes that element's size and
 * corners. It is decoration only, so whatever it marks must also be said in words.
 */
function Beam({
  active = true,
  tone = "colorful",
  motion = "travel",
  shape = "edge",
  texture = "glow",
  finish = "fade",
  once = false,
  duration,
  brightness,
  hue,
  className,
  style,
  ...props
}: BeamProps) {
  // The finish plays when the light is turned off, never for one that starts off.
  const [was, setWas] = React.useState(active);
  const [done, setDone] = React.useState(false);
  if (was !== active) {
    setWas(active);
    setDone(!active);
  }
  const ending = done && finish !== "fade" ? finish : undefined;
  const speed = ending ? FINISH_MS : (duration ?? (once ? 2000 : undefined));

  return (
    <span
      {...props}
      aria-hidden="true"
      data-slot="beam"
      data-tone={tone}
      data-motion={ending ? undefined : motion}
      data-shape={ending ? undefined : shape}
      data-texture={ending ? undefined : texture}
      data-finish={ending}
      data-active={active}
      data-once={once ? "" : undefined}
      className={cn("ok-beam", className)}
      style={
        {
          ...(speed === undefined ? {} : { "--ok-beam-speed": `${speed}ms` }),
          ...(brightness === undefined ? {} : { "--ok-beam-brightness": brightness }),
          ...(hue === undefined ? {} : { "--ok-beam-hue": `${hue}deg` }),
          ...style,
        } as React.CSSProperties
      }
    />
  );
}

export { Beam };
export type { BeamProps, BeamTone };
