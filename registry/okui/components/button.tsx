// SPDX-License-Identifier: Apache-2.0
//
// Adapted from the shadcn/ui button and button-group components.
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

import { Cancel01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { mergeProps, renderElement, type RenderProp } from "@ui-sdk/react/primitive";
import { Button as ButtonPrimitive } from "@ui-sdk/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { AnimatePresence, LazyMotion, MotionConfig, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";

import { Icon } from "@/components/okui/icon";
import { useMessages } from "@/hooks/okui/use-messages";
import { feedbackSource, useFeedback, type FeedbackDetail } from "@/lib/okui/feedback";
import { DURATION, DURATION_MS, EASE_OUT, SPRING_SWAP } from "@/lib/okui/motion";
import { warnOnce } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

// The touch target of a size: the hit minimum, or the control itself where neighbors sit close.
const HIT = "pointer-coarse:after:min-h-(--ok-hit-min) pointer-coarse:after:min-w-(--ok-hit-min)";
const HIT_DENSE =
  "pointer-coarse:after:min-h-(--ok-control-xs) pointer-coarse:after:min-w-(--ok-control-xs)";

const buttonVariants = cva(
  [
    "group/button relative inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap",
    "rounded-[var(--ok-radius-self,var(--ok-radius-control))] border border-transparent bg-clip-padding text-sm font-medium",
    "gap-(--ok-btn-gap) ok-text ok-focus-ring",
    "data-disabled:opacity-50 disabled:pointer-events-none",
    // One rule sizes every icon from the button's size token. An icon with its own size-* class wins.
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-(--ok-btn-icon)",
    "[--ok-spinner-size:var(--ok-btn-icon)]",
    // Touch: an invisible layer grows the hit area; each size sets its minimum below.
    "pointer-coarse:after:absolute pointer-coarse:after:inset-0 pointer-coarse:after:m-auto pointer-coarse:after:size-full pointer-coarse:after:content-['']",
  ],
  {
    variants: {
      variant: {
        default: "ok-press ok-hover bg-primary text-primary-foreground",
        outline:
          "ok-press ok-hover border-[color:var(--border-strong,var(--border))] bg-background text-foreground aria-expanded:bg-accent aria-expanded:text-accent-foreground",
        secondary: "ok-press ok-hover bg-secondary text-secondary-foreground",
        ghost:
          "ok-press ok-hover text-foreground aria-expanded:bg-accent aria-expanded:text-accent-foreground",
        destructive:
          "ok-press ok-hover bg-destructive/10 text-destructive [--ok-ripple-opacity:var(--ok-ripple-opacity-destructive)]",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: `h-(--ok-control-md) px-2.5 has-data-[icon=inline-end]:pe-2 has-data-[icon=inline-start]:ps-2 [--ok-btn-gap:0.375rem] [--ok-btn-icon:1rem] ${HIT}`,
        xs: `[--ok-radius-self:var(--ok-radius-control-xs)] h-(--ok-control-xs) px-2 text-xs has-data-[icon=inline-end]:pe-1.5 has-data-[icon=inline-start]:ps-1.5 [--ok-btn-gap:0.25rem] [--ok-btn-icon:0.75rem] ${HIT_DENSE}`,
        sm: `[--ok-radius-self:var(--ok-radius-control-sm)] h-(--ok-control-sm) px-2.5 text-[0.8rem] has-data-[icon=inline-end]:pe-1.5 has-data-[icon=inline-start]:ps-1.5 [--ok-btn-gap:0.25rem] [--ok-btn-icon:0.875rem] ${HIT}`,
        lg: `[--ok-radius-self:var(--ok-radius-control-lg)] h-(--ok-control-lg) px-2.5 has-data-[icon=inline-end]:pe-2 has-data-[icon=inline-start]:ps-2 [--ok-btn-gap:0.375rem] [--ok-btn-icon:1rem] ${HIT}`,
        xl: `[--ok-radius-self:var(--ok-radius-control-xl)] h-(--ok-control-xl) px-3 text-base has-data-[icon=inline-end]:pe-2.5 has-data-[icon=inline-start]:ps-2.5 [--ok-btn-gap:0.5rem] [--ok-btn-icon:1.125rem] ${HIT}`,
        "2xl": `[--ok-radius-self:var(--ok-radius-control-2xl)] h-(--ok-control-2xl) px-4 text-lg has-data-[icon=inline-end]:pe-3 has-data-[icon=inline-start]:ps-3 [--ok-btn-gap:0.5rem] [--ok-btn-icon:1.25rem] ${HIT}`,
        icon: `size-(--ok-control-md) [--ok-btn-gap:0.375rem] [--ok-btn-icon:1rem] ${HIT}`,
        "icon-xs": `[--ok-radius-self:var(--ok-radius-control-xs)] size-(--ok-control-xs) [--ok-btn-gap:0.25rem] [--ok-btn-icon:0.75rem] ${HIT_DENSE}`,
        "icon-sm": `[--ok-radius-self:var(--ok-radius-control-sm)] size-(--ok-control-sm) [--ok-btn-gap:0.25rem] [--ok-btn-icon:0.875rem] ${HIT}`,
        "icon-lg": `[--ok-radius-self:var(--ok-radius-control-lg)] size-(--ok-control-lg) [--ok-btn-gap:0.375rem] [--ok-btn-icon:1rem] ${HIT}`,
        "icon-xl": `[--ok-radius-self:var(--ok-radius-control-xl)] size-(--ok-control-xl) [--ok-btn-gap:0.5rem] [--ok-btn-icon:1.125rem] ${HIT}`,
        "icon-2xl": `[--ok-radius-self:var(--ok-radius-control-2xl)] size-(--ok-control-2xl) [--ok-btn-gap:0.5rem] [--ok-btn-icon:1.25rem] ${HIT}`,
      },
      /** Fills the width of its container. */
      fullWidth: { true: "w-full", false: "" },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      fullWidth: false,
    },
  },
);

type ButtonVariants = VariantProps<typeof buttonVariants>;
type ResultState = "idle" | "loading" | "success" | "error";
type ResultLabels = Partial<Record<"loading" | "success" | "error", string>>;

// How long the success text stays before the button returns to idle.
const RESULT_HOLD_MS = 1500;

const isThenable = (value: unknown): value is PromiseLike<unknown> =>
  typeof (value as { then?: unknown } | null)?.then === "function";

const RIPPLE_EASE = `cubic-bezier(${EASE_OUT.join(",")})`;
const RIPPLE_FADE_EASE = "cubic-bezier(0.4, 0, 1, 1)";

// One element per press, removed when its animation ends. It is placed from the layer's center
// with a transform, so it needs no left or right and is the same in both directions.
function spawnRipple(layer: HTMLElement, clientX: number | undefined, clientY: number | undefined) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = layer.getBoundingClientRect();
  const x = clientX === undefined ? box.width / 2 : clientX - box.left;
  const y = clientY === undefined ? box.height / 2 : clientY - box.top;
  const diameter = 2 * Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y));
  const ripple = document.createElement("span");
  ripple.className =
    "pointer-events-none absolute start-1/2 top-1/2 rounded-(--ok-radius-full) bg-current opacity-(--ok-ripple-opacity)";
  ripple.style.width = ripple.style.height = `${diameter}px`;
  // Centered on the layer; the transform then moves it to the press point.
  ripple.style.marginInlineStart = ripple.style.marginTop = `${-diameter / 2}px`;
  layer.append(ripple);
  // The token is written in ms, and a minifier may serialize it in seconds (".8s").
  const raw = getComputedStyle(layer).getPropertyValue("--ok-dur-ripple").trim();
  const token = Number.parseFloat(raw) * (raw.endsWith("ms") ? 1 : 1000);
  const move = `translate(${x - box.width / 2}px, ${y - box.height / 2}px)`;
  const done = () => ripple.remove();
  const duration = token || DURATION_MS.ripple;
  // The spread decelerates, but the fade does the opposite: it holds while the circle opens and
  // goes out at the end. With one easing for both the ripple was gone before it had spread.
  ripple.animate([{ transform: `${move} scale(0)` }, { transform: `${move} scale(1)` }], {
    duration,
    easing: RIPPLE_EASE,
    fill: "forwards",
  });
  ripple
    .animate([{ opacity: "var(--ok-ripple-opacity)" }, { opacity: 0 }], {
      duration,
      easing: RIPPLE_FADE_EASE,
      fill: "forwards",
    })
    .finished.then(done, done);
}

type ButtonProps = Omit<React.ComponentProps<typeof ButtonPrimitive>, "className" | "children"> &
  ButtonVariants & {
    className?: string;
    children?: React.ReactNode;
    /** A ripple from the pointer, or from the center for a keyboard press. Off by default. */
    ripple?: boolean;
    /** Controls the result state. When set, it always wins. */
    state?: ResultState;
    /** Replaces the label while loading. */
    loadingText?: string;
    /** Shown for about 1.5 seconds after the returned Promise resolves. */
    successText?: string;
    /** Shown after the returned Promise rejects, until the next press. */
    errorText?: string;
    /** Overrides the three default texts for this button. */
    labels?: ResultLabels;
    /** Marks a destructive button for agents. `false` opts out; a string replaces the sentence. */
    agentConfirm?: boolean | string;
  };

function Button({
  className,
  variant = "default",
  size = "default",
  fullWidth = false,
  ripple = false,
  state: controlled,
  loadingText,
  successText,
  errorText,
  labels,
  agentConfirm = true,
  disabled,
  pendingAnnouncement,
  onClick,
  onPointerDown,
  children,
  ...props
}: ButtonProps) {
  const messages = useMessages();
  const emit = useFeedback();
  const reduced = useReducedMotion() ?? false;
  const [running, setRunning] = React.useState(false);
  const [result, setResult] = React.useState<"idle" | "success" | "error">("idle");
  const hold = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastSource = React.useRef<FeedbackDetail["source"]>("pointer");
  const layer = React.useRef<HTMLSpanElement>(null);

  const texts: ResultLabels = {
    loading: loadingText ?? labels?.loading,
    success: successText ?? labels?.success,
    error: errorText ?? labels?.error,
  };
  const stateful = controlled !== undefined || Object.values(texts).some((text) => text);
  const shown: ResultState = controlled ?? (running ? "loading" : result);
  const blocked = controlled === "loading";
  const iconOnly = size?.startsWith("icon") ?? false;
  const named = Boolean(props["aria-label"] || props["aria-labelledby"]);

  React.useEffect(() => {
    if (iconOnly && !named) warnOnce("iconButtonNeedsLabel");
  }, [iconOnly, named]);

  React.useEffect(() => () => clearTimeout(hold.current), []);

  // The result is announced to the sound seam only when the button really shows it.
  const before = React.useRef(shown);
  React.useEffect(() => {
    if (before.current !== shown && (shown === "success" || shown === "error")) {
      emit(shown, { source: lastSource.current });
    }
    before.current = shown;
  }, [shown, emit]);

  const settle = (next: "success" | "error") => {
    setRunning(false);
    if (!texts[next]) return setResult("idle");
    setResult(next);
    if (next === "success") hold.current = setTimeout(() => setResult("idle"), RESULT_HOLD_MS);
  };

  const press = (source: FeedbackDetail["source"]) => {
    lastSource.current = source;
    emit("press", { source });
  };

  const handlePointerDown: React.PointerEventHandler<HTMLButtonElement> = (event) => {
    onPointerDown?.(event);
    if (event.defaultPrevented || event.button !== 0 || disabled || running || blocked) return;
    // A pointer press is heard and seen when it starts. Its click, which follows, adds nothing.
    press("pointer");
    if (ripple && layer.current) spawnRipple(layer.current, event.clientX, event.clientY);
  };

  const handleClick: NonNullable<ButtonProps["onClick"]> = (event, details) => {
    if (blocked) return void event.preventDefault();
    clearTimeout(hold.current);
    setResult("idle");
    const source = feedbackSource(details.source);
    // A pointer press already reported itself on pointerdown. Keyboard, assistive technology and
    // agents reach the button only through click, so that is where they report.
    if (source && source !== "pointer") {
      press(source);
      if (ripple && layer.current) spawnRipple(layer.current, undefined, undefined);
    }
    const out = onClick?.(event, details);
    if (!stateful || !isThenable(out)) return out;
    setRunning(true);
    return out.then(
      (value) => {
        settle("success");
        return value;
      },
      (error) => {
        settle("error");
        throw error;
      },
    );
  };

  const overridden = texts.loading !== undefined || blocked;
  const confirm =
    variant === "destructive" && agentConfirm !== false
      ? typeof agentConfirm === "string"
        ? agentConfirm
        : messages.confirmByPerson
      : undefined;

  const textFor = (name: "loading" | "success" | "error") =>
    texts[name] ??
    (controlled === undefined
      ? undefined
      : messages[name === "loading" ? "loading" : name === "success" ? "done" : "tryAgain"]);
  const label = shown === "idle" ? undefined : textFor(shown);

  return (
    <ButtonPrimitive
      data-agent-confirm={confirm}
      data-variant={variant}
      data-size={size}
      data-state={stateful ? shown : undefined}
      {...props}
      disabled={disabled}
      aria-busy={blocked ? true : props["aria-busy"]}
      aria-disabled={blocked ? true : props["aria-disabled"]}
      // Our own text announces loading, so UI SDK's announcement would say it twice.
      pendingAnnouncement={overridden ? "" : (pendingAnnouncement ?? messages.loading)}
      className={cn(buttonVariants({ variant, size, fullWidth }), className)}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
    >
      {(primitive) => (
        <>
          {stateful ? (
            <Morph shown={shown} label={label} reduced={reduced}>
              {children}
            </Morph>
          ) : (
            <>
              <span
                data-slot="button-content"
                className="inline-flex items-center justify-center gap-[inherit] group-data-pending/button:opacity-0"
              >
                {children}
              </span>
              {primitive.pending ? (
                <span
                  aria-hidden="true"
                  data-slot="button-spinner"
                  className="ok-spinner absolute inset-0 m-auto"
                />
              ) : null}
            </>
          )}
          {ripple ? <RippleLayer layer={layer} /> : null}
        </>
      )}
    </ButtonPrimitive>
  );
}

function RippleLayer({ layer }: { layer: React.RefObject<HTMLSpanElement | null> }) {
  return (
    <span
      ref={layer}
      aria-hidden="true"
      data-slot="button-ripple"
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
    />
  );
}

// Motion loads on demand: the features arrive after the first paint, and only a button that
// uses result states ever asks for them.
const loadFeatures = () => import("motion/react").then((mod) => mod.domAnimation);

function Morph({
  shown,
  label,
  reduced,
  children,
}: {
  shown: ResultState;
  label: string | undefined;
  reduced: boolean;
  children: React.ReactNode;
}) {
  const [width, setWidth] = React.useState<number>();
  const observer = React.useRef<ResizeObserver>(undefined);
  React.useEffect(() => () => observer.current?.disconnect(), []);

  // Follows the natural width of the label now shown. The first reading equals the width the
  // label already has, so nothing moves on first render.
  const measure = React.useCallback((node: HTMLElement | null) => {
    if (!node) return;
    observer.current?.disconnect();
    const read = () => setWidth(node.getBoundingClientRect().width);
    read();
    observer.current = new ResizeObserver(read);
    observer.current.observe(node);
  }, []);

  const icon = shown === "idle" ? undefined : shown;
  const key = label === undefined ? "idle" : shown;
  const move = reduced ? 0 : 6;
  const fade = (seconds: number) => ({ duration: reduced ? 0 : seconds, ease: EASE_OUT });

  return (
    <LazyMotion features={loadFeatures}>
      <MotionConfig reducedMotion="user">
        <span data-slot="button-morph" className="inline-flex items-center">
          <AnimatePresence initial={false}>
            {icon ? (
              // One slot for every result icon, so a change from one to another swaps the glyph in
              // place and never changes the width. Only the first icon in and the last one out do.
              <m.span
                key="icon"
                data-slot="button-icon"
                aria-hidden="true"
                className="inline-flex shrink-0 items-center overflow-hidden"
                initial={{ width: 0, opacity: 0, scale: reduced ? 1 : 0.5 }}
                animate={{ width: "auto", opacity: 1, scale: 1 }}
                exit={{ width: 0, opacity: 0, scale: reduced ? 1 : 0.5 }}
                transition={{
                  width: reduced ? { duration: 0 } : SPRING_SWAP,
                  scale: reduced ? { duration: 0 } : SPRING_SWAP,
                  opacity: fade(DURATION.swapIn),
                }}
              >
                {/* The gap is padding on an inner box: on the slot itself it would keep six pixels
                    of width while the slot is closed, and the button would jump by that much. */}
                <span className="grid items-center pe-(--ok-btn-gap)">
                  <AnimatePresence initial={false}>
                    <m.span
                      key={icon}
                      className="col-start-1 row-start-1 inline-flex items-center"
                      initial={{ opacity: 0, scale: reduced ? 1 : 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{
                        opacity: 0,
                        scale: reduced ? 1 : 0.5,
                        transition: fade(DURATION.swapOut),
                      }}
                      transition={fade(DURATION.swapIn)}
                    >
                      {icon === "loading" ? (
                        <span className="ok-spinner" />
                      ) : (
                        <Icon icon={icon === "success" ? Tick02Icon : Cancel01Icon} />
                      )}
                    </m.span>
                  </AnimatePresence>
                </span>
              </m.span>
            ) : null}
          </AnimatePresence>
          <m.span
            aria-live="polite"
            data-slot="button-label"
            className="grid overflow-hidden py-2 -my-2"
            initial={false}
            animate={{ width: width ?? "auto" }}
            transition={reduced ? { duration: 0 } : SPRING_SWAP}
          >
            <AnimatePresence initial={false}>
              <m.span
                key={key}
                ref={measure}
                className="col-start-1 row-start-1 inline-flex w-max items-center justify-self-start gap-(--ok-btn-gap) whitespace-nowrap"
                initial={{ opacity: 0, y: move, filter: reduced ? "blur(0px)" : "blur(2px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{
                  opacity: 0,
                  y: -move,
                  filter: reduced ? "blur(0px)" : "blur(2px)",
                  transition: fade(DURATION.swapOut),
                }}
                // The new text waits for most of the old one to leave, so the two never show
                // over each other as one blurred smear.
                transition={{
                  ...fade(DURATION.swapIn),
                  delay: reduced ? 0 : DURATION.swapOut * 0.75,
                }}
              >
                {key === "idle" ? children : label}
              </m.span>
            </AnimatePresence>
          </m.span>
        </span>
      </MotionConfig>
    </LazyMotion>
  );
}

const buttonGroupVariants = cva(
  [
    "flex w-fit items-stretch *:focus-visible:relative *:focus-visible:z-10",
    "has-[>[data-slot=button-group]]:gap-2 [&>input]:flex-1",
  ],
  {
    variants: {
      orientation: {
        horizontal: [
          "[&>[data-slot]:not([popover])]:rounded-e-none",
          "[&>[data-slot]:not([popover]):not(:has(~[data-slot]:not([popover])))]:rounded-e-[var(--ok-radius-self,var(--ok-radius-control))]",
          "[&>[data-slot]~[data-slot]:not([popover])]:rounded-s-none",
          "[&>[data-slot]~[data-slot]:not([popover])]:border-s-0",
        ],
        vertical: [
          "flex-col",
          "[&>[data-slot]:not([popover])]:rounded-b-none",
          "[&>[data-slot]:not([popover]):not(:has(~[data-slot]:not([popover])))]:rounded-b-[var(--ok-radius-self,var(--ok-radius-control))]",
          "[&>[data-slot]~[data-slot]:not([popover])]:rounded-t-none",
          "[&>[data-slot]~[data-slot]:not([popover])]:border-t-0",
        ],
      },
      /** Fills the width of its container, and its parts share it equally in a row. */
      fullWidth: { true: "w-full data-[orientation=horizontal]:*:flex-1", false: "" },
    },
    defaultVariants: {
      orientation: "horizontal",
      fullWidth: false,
    },
  },
);

function ButtonGroup({
  className,
  orientation = "horizontal",
  fullWidth = false,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof buttonGroupVariants>) {
  const named = Boolean(props["aria-label"] || props["aria-labelledby"]);
  React.useEffect(() => {
    if (!named) warnOnce("groupNeedsLabel");
  }, [named]);
  return (
    <div
      role="group"
      data-slot="button-group"
      data-orientation={orientation}
      className={cn(buttonGroupVariants({ orientation, fullWidth }), className)}
      {...props}
    />
  );
}

function ButtonGroupText({
  className,
  render,
  ...props
}: React.ComponentProps<"div"> & { render?: RenderProp }) {
  return renderElement(
    "div",
    mergeProps(
      { "data-slot": "button-group-text" },
      {
        className: cn(
          "flex min-h-(--ok-control-md) items-center gap-2 rounded-(--ok-radius-control) border border-[color:var(--border-strong,var(--border))] bg-muted px-2.5 text-sm font-medium ok-text",
          "[&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
          className,
        ),
      },
      props,
    ),
    render,
  );
}

function ButtonGroupSeparator({
  className,
  orientation = "vertical",
  ...props
}: React.ComponentProps<"div"> & { orientation?: "horizontal" | "vertical" }) {
  return (
    <div
      role="separator"
      aria-orientation={orientation}
      data-slot="button-group-separator"
      data-orientation={orientation}
      className={cn(
        "relative shrink-0 self-stretch bg-input data-[orientation=horizontal]:mx-px data-[orientation=horizontal]:h-px data-[orientation=vertical]:my-px data-[orientation=vertical]:w-px",
        className,
      )}
      {...props}
    />
  );
}

type FloatPosition =
  | "bottom-end"
  | "bottom-start"
  | "bottom-center"
  | "top-end"
  | "top-start"
  | "top-center";
type FloatAnchor = "viewport" | "container";
type FloatElevation = "none" | "sm" | "md" | "lg";
/** Where a stack grows from its first child: `start` and `end` are the edges of the line. */
type FloatDirection = "up" | "down" | "start" | "end";

// Logical offsets only: `end` and `start` follow the page direction. Bottom positions also clear the
// safe area of a phone. The center positions go to the middle of the line and move back by half
// their own width, which takes the opposite sign when the page is RTL. The `translate` property is
// separate from the `transform` that the press feedback uses, so the two do not fight.
const FLOAT_BOTTOM = "bottom-[max(var(--ok-float-offset),env(safe-area-inset-bottom))]";
const FLOAT_POSITION: Record<FloatPosition, string> = {
  "bottom-end": `${FLOAT_BOTTOM} end-(--ok-float-offset)`,
  "bottom-start": `${FLOAT_BOTTOM} start-(--ok-float-offset)`,
  "bottom-center": `${FLOAT_BOTTOM} start-1/2 -translate-x-1/2 rtl:translate-x-1/2`,
  "top-end": "top-(--ok-float-offset) end-(--ok-float-offset)",
  "top-start": "top-(--ok-float-offset) start-(--ok-float-offset)",
  "top-center": "top-(--ok-float-offset) start-1/2 -translate-x-1/2 rtl:translate-x-1/2",
};
const FLOAT_ELEVATION: Record<FloatElevation, string> = {
  none: "shadow-none",
  sm: "shadow-sm",
  md: "shadow-md",
  lg: "shadow-lg",
};
const FLOAT_DIRECTION: Record<FloatDirection, string> = {
  up: "flex-col-reverse",
  down: "flex-col",
  start: "flex-row-reverse",
  end: "flex-row",
};
// Showing and hiding fade and scale. `visibility` flips at the end, so a hidden button is also out
// of the tab order and of the accessibility tree. The press feedback keeps its own duration.
const FLOAT_VISIBILITY =
  "[transition-property:transform,opacity,scale,visibility] [transition-duration:var(--ok-dur-press),0.2s,0.2s,0.2s] motion-reduce:[transition-duration:0s] data-[hidden=true]:invisible data-[hidden=true]:scale-90 data-[hidden=true]:opacity-0";

function floatPlacement(position: FloatPosition, anchor: FloatAnchor) {
  return cn(
    anchor === "viewport" ? "fixed" : "absolute",
    "z-30 [--ok-float-offset:1rem]",
    FLOAT_POSITION[position],
  );
}

function floatVars(offset: number | string | undefined): React.CSSProperties | undefined {
  if (offset === undefined) return undefined;
  return {
    "--ok-float-offset": typeof offset === "number" ? `${offset}px` : offset,
  } as React.CSSProperties;
}

const defaultDirection = (position: FloatPosition): FloatDirection =>
  position.startsWith("top") ? "down" : "up";

function floatAlign(position: FloatPosition, direction: FloatDirection) {
  if (direction === "start" || direction === "end") return "items-center";
  return position.endsWith("end")
    ? "items-end"
    : position.endsWith("start")
      ? "items-start"
      : "items-center";
}

// A button inside a group or a menu is laid out by it, so it takes no position of its own.
const FloatGroupContext = React.createContext(false);

type FloatPlacementProps = {
  /** Where it sits in its anchor. `start` and `end` follow the page direction. */
  position?: FloatPosition;
  /** `viewport` stays on screen while the page scrolls; `container` sits in the nearest positioned parent. */
  anchor?: FloatAnchor;
  /** Distance from the edge, in pixels or as a CSS length. It sets `--ok-float-offset`. Default `1rem`. */
  offset?: number | string;
  /** `false` hides it with a short fade and takes it out of the tab order. */
  visible?: boolean;
};

type FloatButtonProps = ButtonProps &
  FloatPlacementProps & {
    /** A full circle or pill. Off by default, so the corners follow the control radius of the shape preset. */
    round?: boolean;
    /** The shadow under it. */
    elevation?: FloatElevation;
  };

function FloatButton({
  position = "bottom-end",
  anchor = "viewport",
  offset,
  visible = true,
  round = false,
  elevation = "lg",
  variant = "default",
  size = "icon-2xl",
  className,
  style,
  ...props
}: FloatButtonProps) {
  const grouped = React.useContext(FloatGroupContext);
  return (
    <Button
      variant={variant}
      size={size}
      data-hidden={!grouped && !visible ? "true" : undefined}
      style={
        grouped || offset === undefined
          ? style
          : typeof style === "function"
            ? (state) => ({ ...floatVars(offset), ...style(state) })
            : { ...floatVars(offset), ...style }
      }
      className={cn(
        FLOAT_ELEVATION[elevation],
        round && "rounded-(--ok-radius-full)",
        !grouped && [floatPlacement(position, anchor), FLOAT_VISIBILITY],
        className,
      )}
      {...props}
    />
  );
}

type FloatGroupProps = React.ComponentProps<"div"> &
  FloatPlacementProps & {
    /** Where the stack grows from its first child. By default away from the nearest edge. */
    direction?: FloatDirection;
  };

function FloatButtonGroup({
  position = "bottom-end",
  anchor = "viewport",
  offset,
  visible = true,
  direction,
  className,
  style,
  ...props
}: FloatGroupProps) {
  const named = Boolean(props["aria-label"] || props["aria-labelledby"]);
  React.useEffect(() => {
    if (!named) warnOnce("groupNeedsLabel");
  }, [named]);
  const way = direction ?? defaultDirection(position);
  return (
    <FloatGroupContext.Provider value>
      <div
        role="group"
        data-slot="float-button-group"
        data-hidden={visible ? undefined : "true"}
        style={{ ...floatVars(offset), ...style }}
        className={cn(
          "flex gap-2",
          FLOAT_DIRECTION[way],
          floatAlign(position, way),
          floatPlacement(position, anchor),
          FLOAT_VISIBILITY,
          className,
        )}
        {...props}
      />
    </FloatGroupContext.Provider>
  );
}

type FloatMenuContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
  contentId: string;
  direction: FloatDirection;
  align: string;
  closeOnSelect: boolean;
};
const FloatMenuContext = React.createContext<FloatMenuContextValue | null>(null);

function useFloatMenu() {
  const context = React.useContext(FloatMenuContext);
  if (!context) throw new Error("A float menu part must sit inside FloatButtonMenu.");
  return context;
}

type FloatButtonMenuProps = Omit<FloatGroupProps, "visible"> &
  Pick<FloatPlacementProps, "visible"> & {
    /** Controls whether the items are shown. */
    open?: boolean;
    /** Whether the items are shown at first, when `open` is not controlled. */
    defaultOpen?: boolean;
    /** Called when a press, Escape or a press outside asks to open or close it. */
    onOpenChange?: (open: boolean) => void;
    /** Close the menu after an item is pressed. Default `true`. */
    closeOnSelect?: boolean;
  };

/**
 * A float button that opens a few more. The trigger is always shown; the items grow out of it
 * when it opens. It is a disclosure, not a menu: the trigger has `aria-expanded`, the items are
 * ordinary buttons in the tab order, Escape closes it and puts focus back on the trigger.
 */
function FloatButtonMenu({
  position = "bottom-end",
  anchor = "viewport",
  offset,
  visible = true,
  direction,
  open: controlled,
  defaultOpen = false,
  onOpenChange,
  closeOnSelect = true,
  className,
  style,
  onKeyDown,
  ...props
}: FloatButtonMenuProps) {
  const named = Boolean(props["aria-label"] || props["aria-labelledby"]);
  React.useEffect(() => {
    if (!named) warnOnce("groupNeedsLabel");
  }, [named]);

  const [inner, setInner] = React.useState(defaultOpen);
  const open = controlled ?? inner;
  const root = React.useRef<HTMLDivElement>(null);
  const contentId = React.useId();
  const way = direction ?? defaultDirection(position);

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (controlled === undefined) setInner(next);
      onOpenChange?.(next);
    },
    [controlled, onOpenChange],
  );

  // A press anywhere else closes it.
  React.useEffect(() => {
    if (!open) return;
    const away = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open, setOpen]);

  const value = React.useMemo(
    () => ({
      open,
      setOpen,
      contentId,
      direction: way,
      align: floatAlign(position, way),
      closeOnSelect,
    }),
    [open, setOpen, contentId, way, position, closeOnSelect],
  );

  return (
    <FloatMenuContext.Provider value={value}>
      <FloatGroupContext.Provider value>
        <LazyMotion features={loadFeatures}>
          <MotionConfig reducedMotion="user">
            <div
              ref={root}
              role="group"
              data-slot="float-button-menu"
              data-open={open ? "" : undefined}
              data-hidden={visible ? undefined : "true"}
              style={{ ...floatVars(offset), ...style }}
              className={cn(
                "flex gap-2",
                FLOAT_DIRECTION[way],
                floatAlign(position, way),
                floatPlacement(position, anchor),
                FLOAT_VISIBILITY,
                className,
              )}
              onKeyDown={(event) => {
                onKeyDown?.(event);
                if (event.defaultPrevented || event.key !== "Escape" || !open) return;
                setOpen(false);
                root.current?.querySelector<HTMLElement>("[data-float-trigger]")?.focus();
              }}
              {...props}
            />
          </MotionConfig>
        </LazyMotion>
      </FloatGroupContext.Provider>
    </FloatMenuContext.Provider>
  );
}

/** The button that opens and closes the menu. Its icon turns a quarter of a turn while it is open. */
function FloatButtonMenuTrigger({
  className,
  onClick,
  elevation,
  ...props
}: Omit<FloatButtonProps, keyof FloatPlacementProps | "round">) {
  const { open, setOpen, contentId } = useFloatMenu();
  return (
    <FloatButton
      data-float-trigger=""
      data-open={open ? "" : undefined}
      aria-expanded={open}
      aria-controls={open ? contentId : undefined}
      elevation={elevation}
      className={cn(
        "[&_svg]:transition-transform data-open:[&_svg]:rotate-45 motion-reduce:[&_svg]:transition-none",
        className,
      )}
      onClick={(event, details) => {
        onClick?.(event, details);
        if (!event.defaultPrevented) setOpen(!open);
      }}
      {...props}
    />
  );
}

/** The items. They are mounted only while the menu is open, and grow out of the trigger one by one. */
function FloatButtonMenuContent({
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & { children: React.ReactNode }) {
  const { open, contentId, direction, align } = useFloatMenu();
  const reduced = useReducedMotion() ?? false;
  return (
    <AnimatePresence initial={false}>
      {open ? (
        <m.div
          key="content"
          id={contentId}
          data-slot="float-button-menu-content"
          className={cn("flex gap-2", FLOAT_DIRECTION[direction], align, className)}
          initial="closed"
          animate="open"
          exit="closed"
          variants={{
            open: { transition: { staggerChildren: reduced ? 0 : 0.04 } },
            closed: {
              transition: { staggerChildren: reduced ? 0 : 0.03, staggerDirection: -1 },
            },
          }}
          {...(props as object)}
        />
      ) : null}
    </AnimatePresence>
  );
}

/** One of the items. It is a float button laid out by the menu, so it takes no position of its own. */
function FloatButtonMenuItem({
  className,
  onClick,
  variant = "secondary",
  size = "icon-lg",
  elevation = "md",
  ...props
}: Omit<FloatButtonProps, keyof FloatPlacementProps>) {
  const { setOpen, closeOnSelect, direction } = useFloatMenu();
  const reduced = useReducedMotion() ?? false;
  const travel = reduced ? 0 : direction === "up" ? 10 : direction === "down" ? -10 : 0;
  return (
    <m.div
      className="flex"
      variants={{
        closed: { opacity: 0, scale: reduced ? 1 : 0.85, y: travel },
        open: { opacity: 1, scale: 1, y: 0, transition: reduced ? { duration: 0 } : SPRING_SWAP },
      }}
    >
      <FloatButton
        variant={variant}
        size={size}
        elevation={elevation}
        className={className}
        onClick={(event, details) => {
          onClick?.(event, details);
          if (closeOnSelect && !event.defaultPrevented) {
            setOpen(false);
            document
              .querySelector<HTMLElement>("[data-float-trigger]")
              ?.focus({ preventScroll: true });
          }
        }}
        {...props}
      />
    </m.div>
  );
}

export {
  Button,
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
  FloatButton,
  FloatButtonGroup,
  FloatButtonMenu,
  FloatButtonMenuContent,
  FloatButtonMenuItem,
  FloatButtonMenuTrigger,
  buttonGroupVariants,
  buttonVariants,
};
export type {
  ButtonProps,
  FloatAnchor,
  FloatButtonMenuProps,
  FloatButtonProps,
  FloatDirection,
  FloatElevation,
  FloatPosition,
  ResultState as ButtonResultState,
};
