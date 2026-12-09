// SPDX-License-Identifier: Apache-2.0
//
// Adapted from the shadcn/ui badge component.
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

import { mergeProps, renderElement, type RenderProp } from "@ui-sdk/react/primitive";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { warnOnce } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

// Motion is not imported here. The animated content is a second file that loads when the first
// animated badge renders, so a page of static badges does not carry any of it.
const BadgeAnimated = React.lazy(() => import("./badge-animated"));

// Link hover is one rule for the variants that have a fill or an edge: a faint overlay of the text
// color. It applies to an anchor only, so a badge that is not a link never answers a pointer.
const HOVER =
  "[a&]:hover:[background-image:linear-gradient(var(--ok-hover-overlay),var(--ok-hover-overlay))]";

const badgeVariants = cva(
  [
    "group/badge inline-flex w-fit shrink-0 items-center justify-center whitespace-nowrap",
    "rounded-(--ok-radius-badge) border border-transparent bg-clip-padding font-medium ok-text ok-focus-ring",
    "gap-(--ok-badge-gap) [--ok-badge-gap:0.25rem] [--ok-spinner-size:0.75rem]",
    // Icons are 12 px unless they set their own size, and never take the pointer.
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3",
    // An icon at an edge gets less padding on that side, written with the flow of the page.
    "has-data-[icon=inline-end]:pe-1.5 has-data-[icon=inline-start]:ps-1.5",
  ],
  {
    variants: {
      variant: {
        default: `bg-primary text-primary-foreground ${HOVER}`,
        secondary: `bg-secondary text-secondary-foreground ${HOVER}`,
        // The same pair as a danger status.
        destructive: `bg-danger text-danger-foreground ${HOVER}`,
        outline: `[--ok-edge:var(--border-strong,var(--border))] border-(--ok-edge) text-foreground ${HOVER}`,
        ghost: `text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground`,
        link: "text-primary underline-offset-4 [a&]:hover:underline",
        success: `bg-success text-success-foreground ${HOVER}`,
        warning: `bg-warning text-warning-foreground ${HOVER}`,
        info: `bg-info text-info-foreground ${HOVER}`,
      },
      size: {
        default: "h-5 px-2 text-xs",
        lg: "h-6 px-2.5 text-xs",
      },
      /** Fills the width of its container. */
      fullWidth: { true: "w-full", false: "" },
    },
    defaultVariants: { variant: "default", size: "default", fullWidth: false },
  },
);

type BadgeVariants = VariantProps<typeof badgeVariants>;
type Variant = NonNullable<BadgeVariants["variant"]>;

// These say a state, so color alone must not be the whole message.
const STATUS: ReadonlySet<Variant> = new Set(["destructive", "success", "warning", "info"]);

// A count is a number with an optional sign or percent: "8", "+3", "99+", "-2", "40%".
const COUNT = /^[+\-−]?\p{Nd}[\p{Nd},.٫٬]*[+%]?$/u;

/**
 * A number that reads in the direction of Latin digits in any page, so "+3" keeps its sign in
 * front of the digit in an RTL page and "99+" its plus after it. Badge wraps a child that is
 * only a count in one by itself; use this where the count sits among other text.
 */
function BadgeCount({ className, ...props }: React.ComponentProps<"bdi">) {
  return (
    <bdi dir="ltr" data-slot="badge-count" className={cn("tabular-nums", className)} {...props} />
  );
}

function countOrChildren(children: React.ReactNode) {
  const text = typeof children === "number" ? String(children) : children;
  return typeof text === "string" && COUNT.test(text.trim()) ? (
    <BadgeCount>{text}</BadgeCount>
  ) : (
    children
  );
}

type BadgeProps = Omit<React.ComponentProps<"span">, "className"> &
  BadgeVariants & {
    className?: string;
    /** Renders another element in its place, such as a link: `render={<a href="/new" />}`. */
    render?: RenderProp;
    /**
     * Animates a change of status: the old content rolls out blurred, the new rolls in, the width
     * follows on a spring, and a polite announcement says the new content. Give `contentKey` the
     * status. Motion loads when the first animated badge renders.
     */
    animated?: boolean;
    /** What identifies the content of an animated badge. A new key is a change of status. */
    contentKey?: React.Key;
  };

/**
 * A short status, count or label. It is a plain `span` with nothing to focus unless `render` makes
 * it a link. Status variants always carry text. An icon-only badge needs an `aria-label`.
 */
function Badge({
  className,
  variant = "default",
  size = "default",
  fullWidth = false,
  render,
  animated = false,
  contentKey,
  children,
  ref,
  ...props
}: BadgeProps) {
  const own = React.useRef<HTMLElement>(null);
  const composed = useComposedRefs<HTMLElement>(ref as React.Ref<HTMLElement> | undefined, own);
  const [iconOnly, setIconOnly] = React.useState(false);
  const named = Boolean(props["aria-label"] || props["aria-labelledby"]);
  const status = STATUS.has(variant as Variant);

  // Read after every render: the text can arrive from a child. It is dev-only warnings and, for
  // a labelled icon-only span, the role that lets the label be read. setIconOnly bails out when the
  // value is the same, so running after every render cannot loop.
  // oxlint-disable-next-line react-hooks/exhaustive-deps
  React.useEffect(() => {
    // The words of the badge, without what an animated one says aloud for a moment after a change.
    const said = own.current?.querySelector("[data-slot=badge-announcement]")?.textContent ?? "";
    const empty = !own.current?.textContent?.replace(said, "").trim();
    setIconOnly(empty);
    if (!empty) return;
    if (!named) warnOnce("badgeNeedsLabel");
    if (status) warnOnce("badgeStatusNeedsText");
  });

  const body = countOrChildren(children);
  const key = contentKey ?? (typeof children === "string" ? children : "content");

  return renderElement(
    "span",
    mergeProps(
      {
        // aria-label is not allowed on a generic span, so an icon-only one is an image.
        role: iconOnly && named && !render ? "img" : undefined,
        "data-slot": "badge",
        "data-variant": variant,
        "data-size": size,
        className: cn(badgeVariants({ variant, size, fullWidth }), className),
        ref: composed,
        children: animated ? (
          <React.Suspense fallback={body}>
            <BadgeAnimated contentKey={key}>{body}</BadgeAnimated>
          </React.Suspense>
        ) : (
          body
        ),
      },
      props,
    ),
    render,
  );
}

export { Badge, BadgeCount, badgeVariants };
export type { BadgeProps };
