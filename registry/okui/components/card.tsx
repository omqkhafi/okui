// SPDX-License-Identifier: Apache-2.0
//
// Adapted from the shadcn/ui card component.
//
// MIT License
//
// Copyright (c) 2023 shadcn
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { CARD_FOCUS } from "@/lib/okui/look-maps";
import { cn } from "@/lib/utils";

// Class names are written out in full: Tailwind finds classes by reading the source.
//
// Component tokens (rule 13), set on the card and read by its parts:
//   --ok-card-spacing  the padding above and below, the gap between the parts and the padding at the
//                      sides of each part. The size sets it from `--ok-space-inset-*`; a card inside a
//                      card, or a project's own class, can set it.
//   --ok-card-radius   the corners of the card, which a footer band that reaches the edge repeats.
const cardVariants = cva(
  [
    "group/card relative flex min-w-0 flex-col gap-(--ok-card-spacing) py-(--ok-card-spacing)",
    "[--ok-card-radius:var(--ok-radius-surface-lg)] rounded-(--ok-card-radius)",
    // A footer at the end is a band of its own that reaches the card's edge, so no space is left under it.
    "has-[>[data-slot=card-footer]:last-child]:pb-0",
    "ok-text text-sm text-card-foreground",
    // No edge is drawn; high contrast mode, which drops fills and shadows, gets one back.
    "forced-colors:border",
    // An AvatarBadge ring is in the color of what the avatar sits on.
    "[--ok-avatar-ring:var(--card)]",
    "transition-[transform,box-shadow,background-color,color] duration-(--ok-dur-hover) ease-(--ok-ease-out) motion-reduce:transition-none",
  ],
  {
    variants: {
      size: {
        default: "[--ok-card-spacing:var(--ok-space-inset-lg)]",
        sm: "[--ok-card-spacing:var(--ok-space-inset-md)]",
      },
      // A card has no edge. A raised one is the card fill set off by `shadow-md`; a muted one is a
      // quiet fill with no shadow; a bare one has no box.
      variant: {
        soft: "bg-card shadow-md",
        muted: "bg-(--ok-fill-1) [--ok-avatar-ring:var(--muted)]",
        bare: "bg-transparent",
      },
      // Hover and press belong to a card the whole card answers to. The card is never focusable:
      // the control inside it is, and the card shows the focus mark while that control has it.
      interactive: {
        true: "ok-press [--ok-press-scale:var(--ok-press-scale-surface)]",
        false: "",
      },
    },
    // A card that answers to the pointer washes under it, as a control does (a hover, then a deeper
    // press), in the quiet pair that suits a pale fill. A bare card has no box to answer with.
    compoundVariants: [
      {
        variant: ["soft", "muted"],
        interactive: true,
        className:
          "ok-hover [--ok-hover-overlay:var(--ok-hover-quiet)] [--ok-press-overlay:var(--ok-press-quiet)]",
      },
    ],
    defaultVariants: { size: "default", variant: "soft", interactive: false },
  },
);

// What the card looks like when it is picked: a primary ring and a tint of the same color. It is
// visual only. Whatever the control inside says is the state, and it is the one thing announced.
const SELECTED = "ring-2 ring-primary bg-primary/5";
const SELECTED_AUTO =
  "has-data-checked:ring-2 has-data-checked:ring-primary has-data-checked:bg-primary/5";

type CardVariants = VariantProps<typeof cardVariants>;

type CardProps = Omit<React.ComponentProps<"div">, "className"> & {
  className?: string;
  /** `default` pads with 24 px, `sm` with 16 px: the `--ok-card-spacing` of the card. */
  size?: NonNullable<CardVariants["size"]>;
  /**
   * A card has no edge: `soft` (the default) is a fill set off by `shadow-md`, `muted` a quieter
   * fill with no shadow, and `bare` no box at all.
   */
  variant?: NonNullable<CardVariants["variant"]>;
  /**
   * The whole card answers to the pointer: a wash on hover and a deeper one on press, and a small
   * scale. It takes no focus and adds no tab stop; put a link or a control inside and stretch it
   * with `cardTargetClass`.
   */
  interactive?: boolean;
  /**
   * The primary ring of a card that is chosen. Visual only: it sets no ARIA, since the control
   * inside owns the state. `true` or `false` is yours to set; `"auto"` follows the control inside,
   * a Checkbox or a Radio item, through its `data-checked`.
   */
  selected?: boolean | "auto";
};

/**
 * A surface that groups related content. Every part is optional: use only the ones you need.
 * It is a plain `div` and a card has no role of its own. Name a card that stands for something
 * with the heading in its `CardTitle`.
 */
function Card({
  className,
  size = "default",
  variant = "soft",
  interactive = false,
  selected,
  ...props
}: CardProps) {
  return (
    <div
      data-slot="card"
      data-size={size}
      data-variant={variant}
      data-interactive={interactive ? "" : undefined}
      data-selected={selected === true ? "" : undefined}
      className={cn(
        cardVariants({ size, variant, interactive }),
        interactive && CARD_FOCUS,
        selected === true && SELECTED,
        selected === "auto" && SELECTED_AUTO,
        className,
      )}
      {...props}
    />
  );
}

// The header is a grid of two columns: the text, and an action when there is one. The columns
// are laid out by the page's direction, so the action is at the inline-end in both. It has no
// row of its own when there is no action.
function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "grid auto-rows-min items-start gap-1.5 px-(--ok-card-spacing)",
        "has-data-[slot=card-action]:grid-cols-[1fr_auto]",
        "[.border-b]:pb-(--ok-card-spacing)",
        className,
      )}
      {...props}
    />
  );
}

type CardTitleProps = React.ComponentProps<"div"> & {
  /** A heading level, when the title is the heading of a section. A `div` otherwise. */
  as?: "h2" | "h3" | "h4";
};

/** The title. A `div` unless `as` makes it a heading, so the page's outline is the author's. */
function CardTitle({ className, as, ...props }: CardTitleProps) {
  const Tag: "div" | NonNullable<CardTitleProps["as"]> = as ?? "div";
  return (
    <Tag
      data-slot="card-title"
      className={cn("leading-snug font-semibold", className)}
      {...(props as React.ComponentProps<"div">)}
    />
  );
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

/** At the inline-end of the header, level with its first row, in either direction. */
function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn("col-start-2 row-span-2 row-start-1 self-start justify-self-end", className)}
      {...props}
    />
  );
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="card-content" className={cn("px-(--ok-card-spacing)", className)} {...props} />
  );
}

/**
 * A row that follows the page's direction: the first child is at the inline-start. It is a band of
 * `--ok-fill-1`, a step off the card's fill, which sets the actions apart from the content without
 * a line. At the end of a card it reaches the card's edge and takes its corners.
 */
function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "flex items-center px-(--ok-card-spacing) py-[calc(var(--ok-card-spacing)*0.66)] [.border-t]:pt-(--ok-card-spacing)",
        "bg-(--ok-fill-1) group-data-[variant=bare]/card:bg-transparent",
        // At the end it also goes to the bottom, so a card stretched by its row leaves no strip under the band.
        "last:mt-auto last:rounded-b-(--ok-card-radius)",
        className,
      )}
      {...props}
    />
  );
}

/**
 * Stretches a link or a control over the whole card, so the card is the target and the control
 * stays the one thing with focus and a name. The card is `relative`; the control must not be:
 * a Checkbox or a Radio item sets its own position and a press scale, so give it `static` and
 * `active:transform-none!` too, as the choice card example shows.
 */
export const cardTargetClass = "after:absolute after:inset-0";

export {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  cardVariants,
};
export type { CardProps, CardTitleProps };
