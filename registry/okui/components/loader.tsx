// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { useMessages } from "@/hooks/okui/use-messages";
import { cn } from "@/lib/utils";

type LoaderVariant = "spinner" | "dots" | "bars";
type LoaderSize = "sm" | "default" | "lg" | "xl";

// One token per size. A custom size is `--ok-loader-size` on the element or a parent.
const SIZE: Record<LoaderSize, string> = {
  sm: "[--ok-loader-size:var(--ok-loader-sm)]",
  default: "[--ok-loader-size:var(--ok-loader-md)]",
  lg: "[--ok-loader-size:var(--ok-loader-lg)]",
  xl: "[--ok-loader-size:var(--ok-loader-xl)]",
};

// Dots and bars are this many spans; each knows its place for the stagger.
const COUNT = { dots: 3, bars: 4 } as const;

type LoaderProps = Omit<React.ComponentProps<"span">, "children" | "role"> & {
  /** The shape. The spinner is the one a Button shows while it is pending. */
  variant?: LoaderVariant;
  /** 16, 24, 32 or 48 px, from the tokens. For another size set `--ok-loader-size`. */
  size?: LoaderSize;
  /** Seconds per cycle. Dots and bars default to 1; the spinner to the Button's 0.7. */
  speed?: number;
  /** Milliseconds it stays invisible, so a load that ends quickly never flashes. Default 0. */
  delay?: number;
  /** What a screen reader hears. Defaults to the text for "Loading" in the page's language. */
  label?: string;
};

/**
 * A loading indicator, also known as a Spinner. It is a status element with a visually hidden
 * label, so it announces once. Use one Loader for each region that loads. Inside a control that
 * already announces (a pending Button), pass `aria-hidden`: it then has no role and no label.
 * Color is `currentColor`.
 */
function Loader({
  className,
  style,
  variant = "spinner",
  size = "default",
  speed,
  delay = 0,
  label,
  "aria-hidden": ariaHidden,
  ...props
}: LoaderProps) {
  const messages = useMessages();
  const hidden = ariaHidden === true || ariaHidden === "true";
  const delayed = delay > 0;
  const custom = {
    ...(speed !== undefined && speed > 0 ? { "--ok-loader-speed": `${speed}s` } : null),
    ...(delayed ? { "--ok-loader-delay": `${delay}ms` } : null),
    ...style,
  } as React.CSSProperties;

  return (
    <span
      {...props}
      role={hidden ? undefined : "status"}
      aria-hidden={ariaHidden}
      data-slot="loader"
      data-variant={variant}
      data-size={size}
      data-delayed={delayed ? "" : undefined}
      className={cn("ok-loader", SIZE[size], className)}
      style={custom}
    >
      {variant === "spinner" ? (
        <span
          aria-hidden="true"
          data-slot="loader-shape"
          className="ok-spinner ok-loader-spinner"
        />
      ) : (
        <span
          aria-hidden="true"
          data-slot="loader-shape"
          className={variant === "dots" ? "ok-loader-dots" : "ok-loader-bars"}
        >
          {Array.from({ length: COUNT[variant] }, (_, index) => (
            <span key={index} style={{ "--ok-i": index } as React.CSSProperties} />
          ))}
        </span>
      )}
      {hidden ? null : <span className="sr-only">{label ?? messages.loading}</span>}
    </span>
  );
}

export { Loader };
export type { LoaderProps, LoaderSize, LoaderVariant };
