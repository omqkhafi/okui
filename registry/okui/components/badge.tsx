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

import { Icon } from "@/components/okui/icon";
import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { useMessages } from "@/hooks/okui/use-messages";
import { toNumerals, type Numerals } from "@/lib/okui/digits";
import { CloseIcon } from "@/lib/okui/icons/close";
import { TONE } from "@/lib/okui/tone";
import { warnOnce } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

// Motion is not imported here. The animated content is a second file that loads when the first
// animated badge renders, so a page of static badges does not carry any of it.
const BadgeAnimated = React.lazy(() => import("./badge-animated"));

// A badge is flat in every variant: no border, no shadow. A fill and its ink tell the variants apart,
// and a status says itself with the tone recipe (`lib/tone.ts`), soft or solid. A badge that is a
// link washes on hover and deepens on press, like every control (`ok-hover`).

// Component tokens (rule 13), declared once here and written in full so Tailwind finds each class.
// The gap and the icon of a badge are the control bundle's: `xs` at `sm`, `default` and `lg`, `md` at
// `xl`. The dot is half the icon. `--ok-spinner-size` follows the icon, so a loader in a badge fits.
const TOKENS = {
  sm: "h-(--ok-badge-sm) px-1.5 text-2xs [--ok-badge-gap:var(--ok-control-xs-gap)] [--ok-badge-icon:var(--ok-control-xs-icon)] has-data-[icon=inline-end]:pe-1 has-data-[icon=inline-start]:ps-1 has-data-[slot=badge-dot]:ps-1",
  default:
    "h-(--ok-badge-md) px-2 text-xs [--ok-badge-gap:var(--ok-control-xs-gap)] [--ok-badge-icon:var(--ok-control-xs-icon)]",
  lg: "h-(--ok-badge-lg) px-2.5 text-xs [--ok-badge-gap:var(--ok-control-xs-gap)] [--ok-badge-icon:var(--ok-control-xs-icon)]",
  xl: "h-(--ok-badge-xl) px-3 text-sm [--ok-badge-gap:var(--ok-control-md-gap)] [--ok-badge-icon:var(--ok-control-md-icon)] has-data-[icon=inline-end]:pe-2 has-data-[icon=inline-start]:ps-2 has-data-[slot=badge-dot]:ps-2",
} as const;

// A pale fill (soft, secondary, ghost) takes the quiet pair of overlays, which a full wash turns grey.
const QUIET =
  "[--ok-hover-overlay:var(--ok-hover-quiet)] [--ok-press-overlay:var(--ok-press-quiet)]";

// The four variants that are a status, and the one that is the project's own color. Each is a solid
// fill with its paired text, or a soft fill with the tone as its text.
const STATUS_VARIANTS = ["destructive", "success", "warning", "info"] as const;

const badgeVariants = cva(
  [
    "group/badge inline-flex w-fit shrink-0 items-center justify-center whitespace-nowrap",
    "rounded-(--ok-radius-badge) font-medium ok-text ok-focus-ring",
    "gap-(--ok-badge-gap) [--ok-spinner-size:var(--ok-badge-icon)] [--ok-badge-dot:calc(var(--ok-badge-icon)/2)]",
    // Icons are the size of the badge's icon unless they set their own, and never take the pointer.
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--ok-badge-icon)",
    // An icon, a dot or a remove button at an edge gets less padding on that side, written with
    // the flow of the page.
    "has-data-[icon=inline-end]:pe-1.5 has-data-[icon=inline-start]:ps-1.5",
    "has-data-[slot=badge-dot]:ps-1.5 has-data-[slot=badge-remove]:pe-1",
  ],
  {
    variants: {
      variant: {
        // The surfaces of `default` and the four statuses come from the compound variants below, by
        // appearance.
        default: "",
        secondary: `bg-secondary text-secondary-foreground forced-colors:border ${QUIET}`,
        destructive: "",
        ghost: `text-foreground ${QUIET}`,
        link: "text-primary underline-offset-4 [a&]:hover:underline",
        success: "",
        warning: "",
        info: "",
      },
      size: {
        sm: TOKENS.sm,
        default: TOKENS.default,
        lg: TOKENS.lg,
        xl: TOKENS.xl,
      },
      /**
       * `solid` is the tone as a fill, `soft` a step of the fill with the tone as text. Only the five
       * variants that are a color follow it.
       */
      appearance: { solid: "", soft: "" },
      /** Fills the width of its container. */
      fullWidth: { true: "w-full", false: "" },
      /** Lets the label shrink and end in an ellipsis when its container is narrower. */
      truncate: { true: "max-w-full min-w-0 shrink", false: "" },
      /** A badge that is only a dot: the whole badge is the mark, with no text. */
      dotOnly: {
        true: "size-[calc(var(--ok-badge-dot)+var(--ok-space-stack-xs)/2)] min-w-0 rounded-(--ok-radius-full) p-0",
        false: "",
      },
      /** A badge that is a link: it washes on hover and deepens on press. */
      interactive: { true: "ok-hover", false: "" },
    },
    compoundVariants: [
      {
        variant: "default",
        appearance: "solid",
        className: "bg-primary text-primary-foreground forced-colors:border",
      },
      {
        variant: "default",
        appearance: "soft",
        className: `bg-(--ok-fill-1) text-primary forced-colors:border ${QUIET}`,
      },
      ...STATUS_VARIANTS.flatMap((variant) => [
        { variant, appearance: "solid" as const, className: TONE[variant].solid },
        { variant, appearance: "soft" as const, className: `${TONE[variant].soft} ${QUIET}` },
      ]),
      // A dot with nothing beside it is the color of its variant, even where the variant has no fill.
      { dotOnly: true, variant: ["secondary", "ghost"], className: "bg-muted-foreground" },
      { dotOnly: true, variant: "link", className: "bg-primary" },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
      appearance: "solid",
      fullWidth: false,
      truncate: false,
      dotOnly: false,
      interactive: false,
    },
  },
);

// A categorical color is a hue on the lightness and chroma of the `info` pair, so it keeps the
// contrast the theme gives that pair, in light and in dark, and follows a project's own theme. It
// sets `--ok-badge-hue`, which a solid badge fills with and a soft one writes in. Class names are
// written out in full: Tailwind finds classes by reading the source.
const COLOR = {
  teal: "[--ok-badge-hue:oklch(from_var(--info)_l_c_190)]",
  sky: "[--ok-badge-hue:oklch(from_var(--info)_l_c_225)]",
  violet: "[--ok-badge-hue:oklch(from_var(--info)_l_c_295)]",
  orchid: "[--ok-badge-hue:oklch(from_var(--info)_l_c_335)]",
  rose: "[--ok-badge-hue:oklch(from_var(--info)_l_c_5)]",
  amber: "[--ok-badge-hue:oklch(from_var(--info)_l_c_85)]",
} as const;

const COLOR_FILL = {
  solid: "bg-(color:--ok-badge-hue) text-info-foreground forced-colors:border",
  soft: `bg-(--ok-fill-1) text-(color:--ok-badge-hue) forced-colors:border ${QUIET}`,
} as const;

type BadgeColor = keyof typeof COLOR;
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

// What a count says: the number, or the limit with a plus when it is past it.
function countText(count: number, max: number, numerals: Numerals) {
  return count > max
    ? `${toNumerals(String(max), numerals)}+`
    : toNumerals(String(count), numerals);
}

type BadgeProps = Omit<React.ComponentProps<"span">, "className"> &
  Omit<BadgeVariants, "dotOnly" | "interactive"> & {
    className?: string;
    /** Renders another element in its place, such as a link: `render={<a href="/new" />}`. */
    render?: RenderProp;
    /**
     * A categorical color for a tag, such as a method or a topic: `teal`, `sky`, `violet`,
     * `orchid`, `rose` or `amber`. It replaces the color of `variant`, and `appearance` still applies.
     * Never use one to say success or failure: that is what the status variants are for.
     */
    color?: BadgeColor;
    /** A small round mark before the text, in the color of the text. With no text, it is the badge. */
    dot?: boolean;
    /** A ring that spreads from the dot and fades, for a live state. Stills under reduced motion. */
    pulse?: boolean;
    /** An icon before the text, at the inline-start. For an icon in a different place, use `data-icon`. */
    icon?: React.ReactNode;
    /** An icon after the text, at the inline-end. */
    iconEnd?: React.ReactNode;
    /**
     * A number to show. Past `max` it reads `99+`, and at zero the badge is not rendered unless
     * `showZero` is set. It replaces `children`.
     */
    count?: number;
    /** The largest number shown whole. Defaults to `99`. */
    max?: number;
    /** Shows the badge when `count` is zero. */
    showZero?: boolean;
    /** The digits of `count`. Western digits by default. */
    numerals?: Numerals;
    /**
     * Adds a remove button at the inline-end, which calls this. The badge does not remove itself:
     * take it out of your state. Not for a badge made a link with `render`.
     */
    onRemove?: (event: React.MouseEvent<HTMLButtonElement>) => void;
    /** The name of the remove button. By default the word "Remove" followed by the text of the badge. */
    removeLabel?: string;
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
 * it a link or `onRemove` adds a button. Status variants always carry text. An icon-only or
 * dot-only badge needs an `aria-label`.
 */
function Badge({
  className,
  variant = "default",
  size = "default",
  appearance = "solid",
  fullWidth = false,
  truncate = false,
  color,
  dot = false,
  pulse = false,
  icon,
  iconEnd,
  count,
  max = 99,
  showZero = false,
  numerals = "latin",
  onRemove,
  removeLabel,
  render,
  animated = false,
  contentKey,
  children,
  ref,
  ...props
}: BadgeProps) {
  const own = React.useRef<HTMLElement>(null);
  const composed = useComposedRefs<HTMLElement>(ref as React.Ref<HTMLElement> | undefined, own);
  const messages = useMessages(undefined, own);
  const labelId = React.useId();
  const removeId = React.useId();
  const [iconOnly, setIconOnly] = React.useState(false);
  const named = Boolean(props["aria-label"] || props["aria-labelledby"]);
  const status = STATUS.has(variant as Variant);

  const counted = count !== undefined;
  const shown = counted ? countText(count, max, numerals) : undefined;
  const hidden = counted && count <= 0 && !showZero;
  const content = counted ? shown : children;
  const empty = content === undefined || content === null || content === false || content === "";
  // A dot with nothing beside it is the whole badge.
  const dotOnly = dot && empty && !icon && !iconEnd;
  const removable = Boolean(onRemove) && !render && !dotOnly;

  // Read after every render: the text can arrive from a child. It is dev-only warnings and, for
  // a labelled icon-only span, the role that lets the label be read. setIconOnly bails out when the
  // value is the same, so running after every render cannot loop.
  // oxlint-disable-next-line react-hooks/exhaustive-deps
  React.useEffect(() => {
    if (!own.current) return;
    // The words of the badge, without what an animated one says aloud for a moment after a change.
    const said = own.current?.querySelector("[data-slot=badge-announcement]")?.textContent ?? "";
    const blank = !own.current?.textContent?.replace(said, "").trim();
    setIconOnly(blank);
    if (onRemove && render) warnOnce("badgeRemoveInLink");
    if (!blank) return;
    if (!named) warnOnce("badgeNeedsLabel");
    // A dot says its state beside text that is already on the page, so it may stand alone.
    if (status && !dotOnly) warnOnce("badgeStatusNeedsText");
  });

  if (hidden) return null;

  const body = countOrChildren(content);
  const key = contentKey ?? (typeof content === "string" ? content : "content");
  const ring = pulse && dot;

  const mark = dotOnly ? (
    ring ? (
      <span
        aria-hidden="true"
        data-slot="badge-pulse"
        className="absolute inset-0 animate-ping rounded-(--ok-radius-full) bg-inherit opacity-50 motion-reduce:animate-none"
      />
    ) : null
  ) : dot ? (
    <span
      aria-hidden="true"
      data-slot="badge-dot"
      className="relative inline-flex size-(--ok-badge-dot) shrink-0 rounded-(--ok-radius-full) bg-current"
    >
      {ring ? (
        <span
          data-slot="badge-pulse"
          className="absolute inset-0 animate-ping rounded-(--ok-radius-full) bg-inherit opacity-50 motion-reduce:animate-none"
        />
      ) : null}
    </span>
  ) : null;

  const text = truncate ? (
    <span data-slot="badge-label" id={labelId} className="min-w-0 truncate">
      {body}
    </span>
  ) : removable ? (
    <span
      data-slot="badge-label"
      id={labelId}
      className="inline-flex items-center gap-(--ok-badge-gap)"
    >
      {body}
    </span>
  ) : (
    body
  );

  const inner = (
    <>
      {mark}
      {icon ? (
        <span data-icon="inline-start" aria-hidden="true" className="inline-flex shrink-0">
          {icon}
        </span>
      ) : null}
      {dotOnly ? null : text}
      {iconEnd ? (
        <span data-icon="inline-end" aria-hidden="true" className="inline-flex shrink-0">
          {iconEnd}
        </span>
      ) : null}
    </>
  );

  return renderElement(
    "span",
    mergeProps(
      {
        // aria-label is not allowed on a generic span, so an icon-only one is an image.
        role: iconOnly && named && !render ? "img" : undefined,
        "data-slot": "badge",
        "data-variant": variant,
        "data-size": size,
        "data-color": color,
        className: cn(
          badgeVariants({
            variant: color ? "default" : variant,
            size,
            // A dot with nothing beside it is the tone as a fill: a soft one would be a blank.
            appearance: dotOnly ? "solid" : appearance,
            fullWidth,
            truncate,
            dotOnly,
            interactive: Boolean(render),
          }),
          color && [COLOR[color], COLOR_FILL[dotOnly || !appearance ? "solid" : appearance]],
          dotOnly && "relative",
          className,
        ),
        ref: composed,
        children: (
          <>
            {animated && !dotOnly ? (
              <React.Suspense fallback={inner}>
                <BadgeAnimated contentKey={key}>{inner}</BadgeAnimated>
              </React.Suspense>
            ) : (
              inner
            )}
            {removable ? (
              <button
                type="button"
                id={removeId}
                data-slot="badge-remove"
                aria-label={removeLabel ?? messages.badgeRemove}
                aria-labelledby={removeLabel ? undefined : `${removeId} ${labelId}`}
                onClick={onRemove}
                className="relative -me-0.5 inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-(--ok-radius-full) opacity-70 transition-opacity duration-(--ok-dur-hover) ease-(--ok-ease-out) before:absolute before:-inset-1 hover:opacity-100 ok-focus-ring motion-reduce:transition-none"
              >
                <Icon icon={CloseIcon} className="size-2.5" />
              </button>
            ) : null}
          </>
        ),
      },
      props,
    ),
    render,
  );
}

type BadgePlacement = "top-end" | "top-start" | "bottom-end" | "bottom-start";

// The offset is half the badge on each axis, so its center sits on the corner. The horizontal
// shift changes sign in an RTL page, and `start` and `end` already follow the page.
const PLACEMENT = {
  "top-end": "end-0 top-0 -translate-y-1/2 translate-x-1/2 rtl:-translate-x-1/2",
  "top-start": "start-0 top-0 -translate-x-1/2 -translate-y-1/2 rtl:translate-x-1/2",
  "bottom-end": "end-0 bottom-0 translate-x-1/2 translate-y-1/2 rtl:-translate-x-1/2",
  "bottom-start": "start-0 bottom-0 -translate-x-1/2 translate-y-1/2 rtl:translate-x-1/2",
} as const satisfies Record<BadgePlacement, string>;

/** Holds the element a badge sits on. Put a `BadgeOverlay` beside the element inside it. */
function BadgeAnchor({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="badge-anchor"
      className={cn("relative inline-flex w-fit shrink-0", className)}
      {...props}
    />
  );
}

/**
 * Places its badge on a corner of the `BadgeAnchor`: `top-end` by default, and the sides follow the
 * flow of the page. The badge gets a ring in the page color so it reads against what is under it.
 * Name the element the badge sits on so its name says the count, and leave the badge itself out
 * of the name with `aria-hidden`.
 */
function BadgeOverlay({
  placement = "top-end",
  className,
  ...props
}: React.ComponentProps<"span"> & { placement?: BadgePlacement }) {
  return (
    <span
      data-slot="badge-overlay"
      data-placement={placement}
      className={cn(
        "absolute z-(--ok-z-sticky) flex [&>[data-slot=badge]]:ring-2 [&>[data-slot=badge]]:ring-background",
        PLACEMENT[placement],
        className,
      )}
      {...props}
    />
  );
}

export { Badge, BadgeAnchor, BadgeCount, BadgeOverlay, badgeVariants };
export type { BadgeColor, BadgePlacement, BadgeProps };
