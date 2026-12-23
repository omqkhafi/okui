// SPDX-License-Identifier: Apache-2.0
//
// Adapted from the shadcn/ui bubble component.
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
import { Loader } from "@/components/okui/loader";
import { useMessages } from "@/hooks/okui/use-messages";
import { AlertCircleIcon } from "@/lib/okui/icons/alert-circle";
import { CheckIcon } from "@/lib/okui/icons/check";
import { ClockIcon } from "@/lib/okui/icons/clock";
import { CONTROL_FOCUS } from "@/lib/okui/look-maps";
import { TONE, type ToneFill } from "@/lib/okui/tone";
import { cn } from "@/lib/utils";

// Framed conversational content. Flat in every variant: no borders and no shadows, with fill and
// ink telling variants apart and status tones drawn from the shared recipe (`lib/tone.ts`).
// Every direction and corner is logical, and each bubble defaults to `dir="auto"` so Arabic and
// English messages inside the same thread each follow the direction of their own script.
//
// Component tokens (rule 13), declared once here and written in full so Tailwind finds each class:
//   --ok-bubble-radius   the corner radius of the bubble (`--ok-radius-surface-lg`)
//   --ok-bubble-tail     the tightened speaking corner when `shape="tail"`
//   --ok-bubble-cluster  the softened inner corners of consecutive bubbles inside a `BubbleGroup`
//   --ok-bubble-px       inline padding, set by `size`
//   --ok-bubble-py       block padding, set by `size`
//   --ok-bubble-gap      stack gap between inner parts (quote, text, meta), set by `size`
const RADIUS_TOKENS =
  "[--ok-bubble-radius:var(--ok-radius-surface-lg)] [--ok-bubble-tail:calc(var(--ok-bubble-radius)/4)] [--ok-bubble-cluster:calc(var(--ok-bubble-radius)/3)]";

const SIZE = {
  sm: "ok-step-xs [--ok-bubble-px:var(--ok-space-inset-sm)] [--ok-bubble-py:calc(var(--ok-space-inset-xs)*0.75)] [--ok-bubble-gap:var(--ok-space-stack-xs)]",
  default:
    "ok-step-sm [--ok-bubble-px:var(--ok-space-inset-md)] [--ok-bubble-py:var(--ok-space-inset-xs)] [--ok-bubble-gap:var(--ok-space-stack-xs)]",
  lg: "ok-step-base [--ok-bubble-px:var(--ok-space-inset-md)] [--ok-bubble-py:var(--ok-space-inset-sm)] [--ok-bubble-gap:var(--ok-space-stack-sm)]",
} as const;

const MAX_WIDTH = {
  compact: "max-w-3/5",
  default: "max-w-4/5",
  wide: "max-w-11/12",
  full: "w-full max-w-none",
} as const;

// A pale fill takes the quiet hover/press overlay pair so hovering never turns it muddy.
const QUIET =
  "[--ok-hover-overlay:var(--ok-hover-quiet)] [--ok-press-overlay:var(--ok-press-quiet)]";

const STATUS_VARIANTS = ["info", "success", "warning", "destructive"] as const;
type StatusVariant = (typeof STATUS_VARIANTS)[number];

const bubbleContentVariants = cva(
  [
    "relative flex min-w-0 flex-col gap-(--ok-bubble-gap) text-start ok-text",
    "wrap-anywhere whitespace-pre-wrap",
    "transition-[background-color,color,transform] duration-(--ok-dur-hover) ease-(--ok-ease-out) motion-reduce:transition-none",
  ],
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground forced-colors:border",
        secondary: `bg-(--ok-fill-2) text-foreground forced-colors:border ${QUIET}`,
        muted: `bg-(--ok-fill-1) text-foreground forced-colors:border ${QUIET}`,
        tinted: `bg-primary/10 text-primary forced-colors:border ${QUIET}`,
        ghost: `w-full bg-transparent text-foreground ${QUIET}`,
        info: "",
        success: "",
        warning: "",
        destructive: "",
      },
      appearance: {
        soft: "",
        solid: "",
      },
      framed: {
        true: [
          "w-fit rounded-(--ok-bubble-radius) px-(--ok-bubble-px) py-(--ok-bubble-py)",
          "[--ok-radius-outer:var(--ok-bubble-radius)] [--ok-inset:var(--ok-bubble-py)]",
        ],
        false: "rounded-none p-0",
      },
      interactive: {
        true: [
          "cursor-pointer select-none ok-hover ok-press",
          "[--ok-press-scale:var(--ok-press-scale-surface)]",
          CONTROL_FOCUS,
        ],
        false: "",
      },
      selected: {
        true: "outline-2 outline-offset-2 outline-primary",
        false: "",
      },
    },
    compoundVariants: STATUS_VARIANTS.flatMap((variant) => [
      { variant, appearance: "soft" as const, className: `${TONE[variant].soft} ${QUIET}` },
      { variant, appearance: "solid" as const, className: TONE[variant].solid },
    ]),
    defaultVariants: {
      variant: "default",
      appearance: "soft",
      framed: true,
      interactive: false,
      selected: false,
    },
  },
);

/** Visual treatment of a `Bubble`. No `outline` variant: OKUI uses flat fills and tones. */
export type BubbleVariant = NonNullable<VariantProps<typeof bubbleContentVariants>["variant"]>;

/** Inline alignment of a `Bubble` inside a conversation. Follows the reading direction. */
export type BubbleAlign = "start" | "end";

/** Padding and type scale of a `Bubble`. */
export type BubbleSize = keyof typeof SIZE;

/** Corner treatment: `default` rounds all corners equally; `tail` tightens the speaking corner. */
export type BubbleShape = "default" | "tail";

/** Width limit of a `Bubble` relative to its container. */
export type BubbleMaxWidth = keyof typeof MAX_WIDTH;

/** Fill treatment for status variants (`info`, `success`, `warning`, `destructive`). */
export type BubbleAppearance = ToneFill;

/** Delivery and read receipt state displayed by `BubbleMeta`. */
export type BubbleDeliveryStatus = "sending" | "sent" | "delivered" | "read" | "failed";

const STATUS_SET: ReadonlySet<BubbleVariant> = new Set<StatusVariant>(STATUS_VARIANTS);

function isSolidFill(variant: BubbleVariant, appearance: BubbleAppearance): boolean {
  return variant === "default" || (STATUS_SET.has(variant) && appearance === "solid");
}

type BubbleGroupContextValue = {
  align?: BubbleAlign;
};

const BubbleGroupContext = React.createContext<BubbleGroupContextValue>({});

type BubbleContextValue = {
  variant: BubbleVariant;
  appearance: BubbleAppearance;
  align: BubbleAlign;
  size: BubbleSize;
  shape: BubbleShape;
  maxWidth: BubbleMaxWidth;
  selected: boolean;
  dir?: "auto" | "ltr" | "rtl";
};

const BubbleContext = React.createContext<BubbleContextValue>({
  variant: "default",
  appearance: "soft",
  align: "start",
  size: "default",
  shape: "default",
  maxWidth: "default",
  selected: false,
});

const InsideContentContext = React.createContext(false);

/** Props for the root `Bubble` wrapper. */
export type BubbleProps = Omit<React.ComponentProps<"div">, "dir"> & {
  /** Visual treatment: `default` (primary), `secondary`, `muted`, `tinted`, `ghost`, or a status tone. */
  variant?: BubbleVariant;
  /** `soft` (default) or `solid` fill for status variants (`info`, `success`, `warning`, `destructive`). */
  appearance?: BubbleAppearance;
  /** Inline alignment: `start` (incoming) or `end` (outgoing). Inherits from `BubbleGroup` when omitted. */
  align?: BubbleAlign;
  /** Text step and padding: `sm`, `default`, or `lg`. */
  size?: BubbleSize;
  /** Corner style: `default` (uniform) or `tail` (tightened speaking corner on the aligned edge). */
  shape?: BubbleShape;
  /** Maximum width relative to the container. Defaults to `full` for `ghost` and `default` (80%) otherwise. */
  maxWidth?: BubbleMaxWidth;
  /** Highlights the bubble as selected (for multi-select, forwarding, or pinned focus) with no shadow. */
  selected?: boolean;
  /** Text direction for `BubbleContent`. Defaults to `"auto"` so Arabic and English each read naturally. */
  dir?: "auto" | "ltr" | "rtl";
};

/**
 * Root wrapper for one framed conversational surface. Pair it with `BubbleContent`, and optionally
 * `BubbleQuote`, `BubbleMeta`, `BubbleReactions`, and `BubbleTyping`. For full conversation turns
 * with avatars, headers, and action bars, compose it alongside `Message`.
 */
function Bubble({
  variant = "default",
  appearance = "soft",
  align,
  size = "default",
  shape = "default",
  maxWidth,
  selected = false,
  dir,
  className,
  children,
  ...props
}: BubbleProps) {
  const group = React.useContext(BubbleGroupContext);
  const resolvedAlign = align ?? group.align ?? "start";
  const resolvedMaxWidth = maxWidth ?? (variant === "ghost" ? "full" : "default");

  const value = React.useMemo<BubbleContextValue>(
    () => ({
      variant,
      appearance,
      align: resolvedAlign,
      size,
      shape,
      maxWidth: resolvedMaxWidth,
      selected,
      dir,
    }),
    [variant, appearance, resolvedAlign, size, shape, resolvedMaxWidth, selected, dir],
  );

  return (
    <BubbleContext.Provider value={value}>
      <div
        data-slot="bubble"
        data-variant={variant}
        data-appearance={STATUS_SET.has(variant) ? appearance : undefined}
        data-align={resolvedAlign}
        data-size={size}
        data-shape={shape}
        data-selected={selected ? "" : undefined}
        className={cn(
          "group/bubble relative flex min-w-0 flex-col",
          RADIUS_TOKENS,
          SIZE[size],
          resolvedMaxWidth === "full" ? "w-full" : "w-fit",
          resolvedAlign === "end" ? "ms-auto items-end self-end" : "items-start self-start",
          MAX_WIDTH[resolvedMaxWidth],
          variant === "ghost" && resolvedMaxWidth === "full" && "items-stretch",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </BubbleContext.Provider>
  );
}

/** Props for `BubbleContent`. */
export type BubbleContentProps = Omit<React.ComponentProps<"div">, "className"> & {
  className?: string;
  /** Renders the bubble as another element such as `<button type="button" />` or `<a href="..." />`. */
  render?: RenderProp;
};

/**
 * The framed bubble surface. Takes `dir="auto"` by default so mixed-script threads stay readable.
 * Pass `render` to turn the bubble into an interactive button, link, or popup trigger with hover,
 * press, and keyboard focus styles built in.
 */
function BubbleContent({ className, render, dir, children, ...props }: BubbleContentProps) {
  const {
    variant,
    appearance,
    align,
    shape,
    selected,
    dir: bubbleDir,
  } = React.useContext(BubbleContext);
  const framed = variant !== "ghost";
  const tail = framed && shape === "tail";
  const resolvedDir = dir ?? bubbleDir ?? (framed ? "auto" : undefined);

  return (
    <InsideContentContext.Provider value={true}>
      {renderElement(
        "div",
        mergeProps(
          {
            "data-slot": "bubble-content",
            "data-variant": variant,
            "data-shape": shape,
            dir: resolvedDir,
            className: cn(
              bubbleContentVariants({
                variant,
                appearance,
                framed,
                interactive: Boolean(render),
                selected,
              }),
              tail &&
                (align === "end"
                  ? "rounded-ee-(--ok-bubble-tail)"
                  : "rounded-es-(--ok-bubble-tail)"),
              framed &&
                "group-has-[>[data-slot=bubble-reactions][data-side=bottom]]/bubble:has-[>[data-slot=bubble-meta]]:pb-4",
              className,
            ),
            children,
          },
          props,
        ),
        render,
      )}
    </InsideContentContext.Provider>
  );
}

/** Props for `BubbleQuote`. */
export type BubbleQuoteProps = Omit<React.ComponentProps<"div">, "className"> & {
  className?: string;
  /** Name of the sender being quoted. */
  author?: React.ReactNode;
  /** Renders the quote as an interactive element (e.g. a button that jumps to the original message). */
  render?: RenderProp;
};

/**
 * A quoted reply block placed inside `BubbleContent`. Draws a logical inline-start indicator bar
 * with no border and no nested background box, so it reads cleanly on any variant and inside Cards.
 */
function BubbleQuote({ author, render, className, children, ...props }: BubbleQuoteProps) {
  const messages = useMessages();
  const interactive = Boolean(render);
  const fallbackLabel =
    interactive && typeof author === "string" ? messages.bubble.replyTo(author) : undefined;

  return renderElement(
    "div",
    mergeProps(
      {
        "data-slot": "bubble-quote",
        // A description, not a name: the quote's own words are its name.
        "aria-description": fallbackLabel,
        className: cn(
          "relative flex min-w-0 flex-col gap-0.5 ps-2.5 text-start",
          "before:pointer-events-none before:absolute before:inset-y-0.5 before:start-0 before:w-0.5 before:rounded-(--ok-radius-full) before:bg-current before:opacity-35",
          interactive && [
            "w-full cursor-pointer rounded-inner py-0.5 pe-1 ok-hover ok-press",
            "[--ok-press-scale:var(--ok-press-scale-surface)]",
            CONTROL_FOCUS,
          ],
          className,
        ),
        children: (
          <>
            {author ? (
              <span data-slot="bubble-quote-author" className="truncate text-xs font-medium">
                {author}
              </span>
            ) : null}
            <span data-slot="bubble-quote-text" className="line-clamp-2 text-xs opacity-75">
              {children}
            </span>
          </>
        ),
      },
      props,
    ),
    render,
  );
}

/** Props for `BubbleMeta`. */
export type BubbleMetaProps = React.ComponentProps<"div"> & {
  /** Timestamp text, formatted with `ok-figures` so digits center optically in both English and Arabic. */
  time?: React.ReactNode;
  /** Marks the message as edited using the localized label. */
  edited?: boolean;
  /** Delivery or read receipt status, shown as an OKUI icon with a screen-reader label. */
  status?: BubbleDeliveryStatus;
};

/**
 * Compact metadata row for a bubble: timestamp, edited mark, delivery receipt, or custom items.
 * Adapts its ink automatically whether placed inside `BubbleContent` or right beneath it inside `Bubble`.
 */
function BubbleMeta({
  time,
  edited = false,
  status,
  className,
  children,
  ...props
}: BubbleMetaProps) {
  const { variant, appearance, align } = React.useContext(BubbleContext);
  const inside = React.useContext(InsideContentContext);
  const messages = useMessages();
  const solid = inside && isSolidFill(variant, appearance);

  const statusLabel = status ? messages.bubble[status] : undefined;

  return (
    <div
      data-slot="bubble-meta"
      data-status={status}
      className={cn(
        "flex items-center gap-1.5 text-2xs leading-none select-none",
        inside ? "mt-0.5 justify-end" : "order-last mt-1 px-1",
        !inside && (align === "end" ? "self-end" : "self-start"),
        solid ? "opacity-80" : "text-muted-foreground",
        className,
      )}
      {...props}
    >
      {children}
      {edited ? <span data-slot="bubble-edited">{messages.bubble.edited}</span> : null}
      {time ? (
        <span data-slot="bubble-time" className="ok-figures tabular-nums">
          {time}
        </span>
      ) : null}
      {status ? (
        <span
          data-slot="bubble-status"
          data-status={status}
          className={cn(
            "inline-flex items-center",
            !solid && status === "read" && TONE.info.ink,
            !solid && status === "failed" && TONE.destructive.ink,
            solid && status === "read" && "opacity-100",
          )}
        >
          {status === "sending" ? (
            <Icon icon={ClockIcon} className="size-3" aria-hidden />
          ) : status === "sent" ? (
            <Icon icon={CheckIcon} className="size-3" aria-hidden />
          ) : status === "delivered" || status === "read" ? (
            <span className="inline-flex items-center" aria-hidden>
              <Icon icon={CheckIcon} className="size-3" />
              <Icon icon={CheckIcon} className="-ms-1.5 size-3" />
            </span>
          ) : (
            <Icon icon={AlertCircleIcon} className="size-3" aria-hidden />
          )}
          <span className="sr-only">{statusLabel}</span>
        </span>
      ) : null}
    </div>
  );
}

/** Props for `BubbleReactions`. */
export type BubbleReactionsProps = React.ComponentProps<"div"> & {
  /** Edge of the bubble the reaction row overlaps: `bottom` (default) or `top`. */
  side?: "top" | "bottom";
  /** Inline corner the reaction row anchors to: `end` (default) or `start`. */
  align?: BubbleAlign;
};

/**
 * Anchors a row of reactions or quick action chips to the edge of a `Bubble`. Uses OKUI's solid
 * `ok-over-content` surface with no shadow so it stays flat inside raised surfaces like Cards.
 */
function BubbleReactions({
  side = "bottom",
  align = "end",
  className,
  ...props
}: BubbleReactionsProps) {
  return (
    <div
      data-slot="bubble-reactions"
      data-side={side}
      data-align={align}
      className={cn(
        "relative z-(--ok-z-raised) inline-flex w-fit items-center gap-0.5",
        "rounded-(--ok-radius-full) px-1.5 py-0.5 text-xs ok-over-content ok-edge-contrast forced-colors:border",
        side === "top" ? "order-first -mb-2" : "-mt-2",
        align === "end" ? "self-end me-2" : "self-start ms-2",
        className,
      )}
      {...props}
    />
  );
}

/** Props for `BubbleReaction`. */
export type BubbleReactionProps = Omit<React.ComponentProps<"button">, "onClick"> & {
  /** Accessible name of the reaction (e.g. "Thumbs up"). Combined with `count` when given. */
  label: string;
  /** Optional count rendered with `ok-figures` and `tabular-nums`. */
  count?: number;
  /** Whether this reaction is toggled on by the current reader. */
  pressed?: boolean;
  /** Called with the next pressed state when the reaction is clicked. */
  onPressedChange?: (pressed: boolean) => void;
  /** Click handler when using the reaction as a plain action button. */
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
};

/**
 * One reaction item inside `BubbleReactions`. Renders as a toggle `<button>` with `aria-pressed`
 * when `onPressedChange`, `onClick`, or `pressed` is provided, and as a static `<span>` otherwise.
 */
function BubbleReaction({
  label,
  count,
  pressed,
  onPressedChange,
  onClick,
  className,
  children,
  "aria-label": ariaLabel,
  ...props
}: BubbleReactionProps) {
  const messages = useMessages();
  const interactive = Boolean(onPressedChange || onClick || pressed !== undefined);
  const resolvedLabel =
    ariaLabel ?? (count !== undefined ? messages.bubble.reactionCount(label, count) : label);

  const inner = (
    <>
      <span aria-hidden="true" className="inline-flex items-center leading-none">
        {children}
      </span>
      {count !== undefined ? (
        <bdi dir="ltr" aria-hidden="true" className="ok-figures text-2xs leading-none tabular-nums">
          {count}
        </bdi>
      ) : null}
    </>
  );

  if (!interactive) {
    return (
      <span
        data-slot="bubble-reaction"
        role="img"
        aria-label={resolvedLabel}
        className={cn("inline-flex items-center gap-1 px-1 py-0.5", className)}
      >
        {inner}
      </span>
    );
  }

  return (
    <button
      type="button"
      data-slot="bubble-reaction"
      data-pressed={pressed ? "" : undefined}
      aria-pressed={pressed}
      aria-label={resolvedLabel}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented && onPressedChange) {
          onPressedChange(!pressed);
        }
      }}
      className={cn(
        "inline-flex cursor-pointer items-center gap-1 rounded-(--ok-radius-full) px-1.5 py-0.5",
        "ok-hover ok-press transition-colors duration-(--ok-dur-hover) ease-(--ok-ease-out) motion-reduce:transition-none",
        QUIET,
        CONTROL_FOCUS,
        "data-pressed:font-semibold data-pressed:text-primary",
        "disabled:pointer-events-none disabled:opacity-(--ok-disabled-opacity)",
        className,
      )}
      {...props}
    >
      {inner}
    </button>
  );
}

/** Props for `BubbleGroup`. */
export type BubbleGroupProps = React.ComponentProps<"div"> & {
  /** Default alignment inherited by every `Bubble` in the group unless overridden on a child. */
  align?: BubbleAlign;
  /** Tightens spacing and softens inner corners of consecutive same-side bubbles. Defaults to `true`. */
  compact?: boolean;
};

/**
 * Groups consecutive bubbles from the same sender. When `compact` is enabled (the default),
 * adjacent bubbles on the same side soften their touching corners into a cohesive chat cluster.
 */
function BubbleGroup({ align, compact = true, className, children, ...props }: BubbleGroupProps) {
  const value = React.useMemo<BubbleGroupContextValue>(() => ({ align }), [align]);

  return (
    <BubbleGroupContext.Provider value={value}>
      <div
        data-slot="bubble-group"
        data-align={align}
        data-compact={compact ? "" : undefined}
        className={cn(
          "flex min-w-0 flex-col",
          compact ? "gap-(--ok-space-stack-xs)" : "gap-(--ok-space-stack-sm)",
          align === "end" && "items-end",
          align === "start" && "items-start",
          compact && [
            "[&>[data-slot=bubble][data-align=start]:not([data-variant=ghost])+[data-slot=bubble][data-align=start]:not([data-variant=ghost])>[data-slot=bubble-content]]:rounded-ss-(--ok-bubble-cluster)",
            "[&>[data-slot=bubble][data-align=start]:not([data-variant=ghost]):has(+[data-slot=bubble][data-align=start]:not([data-variant=ghost]))>[data-slot=bubble-content]]:rounded-es-(--ok-bubble-cluster)",
            "[&>[data-slot=bubble][data-align=end]:not([data-variant=ghost])+[data-slot=bubble][data-align=end]:not([data-variant=ghost])>[data-slot=bubble-content]]:rounded-se-(--ok-bubble-cluster)",
            "[&>[data-slot=bubble][data-align=end]:not([data-variant=ghost]):has(+[data-slot=bubble][data-align=end]:not([data-variant=ghost]))>[data-slot=bubble-content]]:rounded-ee-(--ok-bubble-cluster)",
          ],
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </BubbleGroupContext.Provider>
  );
}

/** Props for `BubbleTyping`. */
export type BubbleTypingProps = Omit<React.ComponentProps<typeof Loader>, "variant"> & {
  /** Optional sender name announced to screen readers (e.g. "Sara is typing"). */
  sender?: string;
};

/**
 * Animated three-dot typing indicator for a live chat. When placed directly inside `Bubble`, it
 * wraps itself in `BubbleContent`; when placed inside `BubbleContent`, it renders the dots alone.
 */
function BubbleTyping({ sender, label, className, ...props }: BubbleTypingProps) {
  const inside = React.useContext(InsideContentContext);
  const messages = useMessages();
  const announcement =
    label ?? (sender ? messages.bubble.typingBy(sender) : messages.bubble.typing);

  const dots = (
    <Loader
      data-slot="bubble-typing"
      variant="dots"
      size="sm"
      label={announcement}
      className={cn("py-0.5 text-current opacity-75", className)}
      {...props}
    />
  );

  return inside ? dots : <BubbleContent>{dots}</BubbleContent>;
}

export {
  Bubble,
  BubbleContent,
  BubbleGroup,
  BubbleMeta,
  BubbleQuote,
  BubbleReaction,
  BubbleReactions,
  BubbleTyping,
  bubbleContentVariants,
};
