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
"use client";

import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { useFieldLook } from "@/hooks/okui/use-field-look";
import { SURFACE_LOOK } from "@/lib/okui/look-maps";
import { cn } from "@/lib/utils";

// Class names are written out in full: Tailwind finds classes by reading the source.
//
// The spacing is one property, `--card-spacing`: the padding above and below, the gap between
// the parts, and the padding at the sides of each part. A card inside a card, or a project's own
// class, can set it.
const cardVariants = cva(
  [
    "group/card relative flex min-w-0 flex-col gap-(--card-spacing) py-(--card-spacing)",
    "ok-text rounded-(--ok-radius-surface-lg) border text-sm text-card-foreground",
    // An AvatarBadge ring is in the color of what the avatar sits on.
    "[--ok-avatar-ring:var(--card)]",
    "transition-[transform,border-color,box-shadow,background-color,color] duration-(--ok-dur-hover) ease-(--ok-ease-out) motion-reduce:transition-none",
  ],
  {
    variants: {
      size: {
        default: "[--card-spacing:1.5rem]",
        sm: "[--card-spacing:1rem]",
      },
      variant: {
        default: SURFACE_LOOK.outline,
        muted: "border-transparent bg-muted/50 [--ok-avatar-ring:var(--muted)]",
        soft: SURFACE_LOOK.soft,
        bare: SURFACE_LOOK.bare,
      },
      // Hover and press belong to a card the whole card answers to. The card is never focusable:
      // the control inside it is, and the card shows the ring while that control has keyboard focus.
      interactive: {
        true: [
          "ok-press [--ok-press-scale:var(--ok-press-scale-surface)]",
          "has-focus-visible:outline-(length:--ok-ring-width) has-focus-visible:outline-solid has-focus-visible:outline-(--ok-ring-color) has-focus-visible:outline-offset-(--ok-ring-offset)",
        ].join(" "),
        false: "",
      },
      /** The lit edge and the resting shadow. `Card` sets it from the look. */
      depth: { true: "", false: "" },
    },
    // With depth a card that answers to a hover rises one step above where it rests: an outline card
    // from xs to md, a soft one from md to lg, and a bare one stays flat, as it has no box to raise.
    compoundVariants: [
      { variant: "default", depth: true, className: "shadow-xs inset-shadow-lit-bordered" },
      { variant: "soft", depth: true, className: "shadow-md inset-shadow-lit" },
      { variant: "default", depth: true, interactive: true, className: "hover:shadow-md" },
      { variant: "muted", depth: true, interactive: true, className: "hover:shadow-sm" },
      { variant: "soft", depth: true, interactive: true, className: "hover:shadow-lg" },
    ],
    defaultVariants: { size: "default", variant: "default", interactive: false, depth: false },
  },
);

// What the card looks like when it is picked: the primary edge and a ring of the same color. It is
// visual only. Whatever the control inside says is the state, and it is the one thing announced.
const SELECTED = "border-primary ring-1 ring-primary bg-primary/5";
const SELECTED_AUTO =
  "has-data-checked:border-primary has-data-checked:ring-1 has-data-checked:ring-primary has-data-checked:bg-primary/5";

// The stronger edge of a hovered card. A chosen card keeps its primary edge, so it is left out
// there: two hover rules for one property would be settled by the order of the stylesheet.
const HOVER_EDGE = "hover:border-[color-mix(in_oklab,var(--border)_50%,var(--foreground))]";
const HOVER_EDGE_UNLESS_CHECKED = `not-has-data-checked:${HOVER_EDGE}`;

type CardVariants = VariantProps<typeof cardVariants>;

type CardProps = Omit<React.ComponentProps<"div">, "className"> & {
  className?: string;
  /** `default` pads with 24 px, `sm` with 16 px: the `--card-spacing` of the card. */
  size?: NonNullable<CardVariants["size"]>;
  /**
   * `default` has an edge and a light shadow, `muted` is a quiet fill with no edge, `soft` has no
   * edge and a deeper shadow in its place, and `bare` has no box at all. Left out, the card takes
   * the look the nearest `FieldLookProvider` sets (`outline` is `default`).
   */
  variant?: NonNullable<CardVariants["variant"]>;
  /**
   * The whole card answers to the pointer: a stronger edge and a shadow on hover, and a small
   * press. It takes no focus and adds no tab stop; put a link or a control inside and stretch it
   * with `cardTargetClass`.
   */
  interactive?: boolean;
  /**
   * The primary edge and ring of a card that is chosen. Visual only: it sets no ARIA, since the
   * control inside owns the state. `true` or `false` is yours to set; `"auto"` follows the control
   * inside, a Checkbox or a Radio item, through its `data-checked`.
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
  variant: own,
  interactive = false,
  selected,
  ...props
}: CardProps) {
  // A card that names its own look has the depth of that look, not of the one around it.
  const named = own === "default" ? "outline" : own === "muted" ? undefined : own;
  const { variant: look, depth } = useFieldLook({ variant: named });
  const variant = own ?? (look === "outline" ? "default" : look);
  return (
    <div
      data-slot="card"
      data-size={size}
      data-variant={variant}
      data-interactive={interactive ? "" : undefined}
      data-selected={selected === true ? "" : undefined}
      className={cn(
        cardVariants({ size, variant, interactive, depth }),
        interactive && !selected && HOVER_EDGE,
        interactive && selected === "auto" && HOVER_EDGE_UNLESS_CHECKED,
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
        "grid auto-rows-min items-start gap-1.5 px-(--card-spacing)",
        "has-data-[slot=card-action]:grid-cols-[1fr_auto]",
        "[.border-b]:pb-(--card-spacing)",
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
    <div data-slot="card-content" className={cn("px-(--card-spacing)", className)} {...props} />
  );
}

/** A row that follows the page's direction: the first child is at the inline-start. */
function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "flex items-center px-(--card-spacing) [.border-t]:pt-(--card-spacing)",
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
