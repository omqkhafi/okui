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

import { mergeProps, renderElement, type RenderProp } from "@ui-sdk/react/primitive";
import { Button as ButtonPrimitive } from "@ui-sdk/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { AnimatePresence, LazyMotion, MotionConfig, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";

import { Icon } from "@/components/okui/icon";
import { controlSize, type ControlSize } from "@/lib/okui/control";
import { CONTROL_FOCUS } from "@/lib/okui/look-maps";
import { useMessages } from "@/hooks/okui/use-messages";
import { feedbackSource, useFeedback, type FeedbackDetail } from "@/lib/okui/feedback";
import { CheckIcon } from "@/lib/okui/icons/check";
import { CloseIcon } from "@/lib/okui/icons/close";
import { swapMotion } from "@/lib/okui/micro";
import { DURATION, DURATION_MS, EASE_OUT, SPRING_SWAP } from "@/lib/okui/motion";
import { warnOnce } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

// Component tokens (rule 13). `--ok-button-gap` and `--ok-button-icon` are the Button's two handles
// on the size bundle: each size points them at its `--ok-control-<size>-gap` and `-icon`, so what is
// built on a Button (the result slot, the spinner, a Hold Button's face, a Color Picker's header)
// reads one name and follows the size. Written once here, in full, so Tailwind finds each class.
const TOKENS: Record<ControlSize, string> = {
  xs: "[--ok-radius-self:var(--ok-radius-control-xs)] [--ok-button-gap:var(--ok-control-xs-gap)] [--ok-button-icon:var(--ok-control-xs-icon)]",
  sm: "[--ok-radius-self:var(--ok-radius-control-sm)] [--ok-button-gap:var(--ok-control-sm-gap)] [--ok-button-icon:var(--ok-control-sm-icon)]",
  md: "[--ok-button-gap:var(--ok-control-md-gap)] [--ok-button-icon:var(--ok-control-md-icon)]",
  lg: "[--ok-radius-self:var(--ok-radius-control-lg)] [--ok-button-gap:var(--ok-control-lg-gap)] [--ok-button-icon:var(--ok-control-lg-icon)]",
  xl: "[--ok-radius-self:var(--ok-radius-control-xl)] [--ok-button-gap:var(--ok-control-xl-gap)] [--ok-button-icon:var(--ok-control-xl-icon)]",
  "2xl":
    "[--ok-radius-self:var(--ok-radius-control-2xl)] [--ok-button-gap:var(--ok-control-2xl-gap)] [--ok-button-icon:var(--ok-control-2xl-icon)]",
};

// The width of an icon-only size: it is as wide as it is high.
const SQUARE: Record<ControlSize, string> = {
  xs: "w-(--ok-control-xs)",
  sm: "w-(--ok-control-sm)",
  md: "w-(--ok-control-md)",
  lg: "w-(--ok-control-lg)",
  xl: "w-(--ok-control-xl)",
  "2xl": "w-(--ok-control-2xl)",
};

// A side that holds an icon takes less padding, since the icon has air of its own. The trim is a
// share of the size's `-px`, written per size so each keeps the space it has always had.
const ICON_SIDE: Record<ControlSize, string> = {
  xs: "has-data-[icon=inline-end]:pe-[calc(var(--ok-control-xs-px)*0.75)] has-data-[icon=inline-start]:ps-[calc(var(--ok-control-xs-px)*0.75)]",
  sm: "has-data-[icon=inline-end]:pe-[calc(var(--ok-control-sm-px)*0.6)] has-data-[icon=inline-start]:ps-[calc(var(--ok-control-sm-px)*0.6)]",
  md: "has-data-[icon=inline-end]:pe-[calc(var(--ok-control-md-px)*0.8)] has-data-[icon=inline-start]:ps-[calc(var(--ok-control-md-px)*0.8)]",
  lg: "has-data-[icon=inline-end]:pe-[calc(var(--ok-control-lg-px)*0.8)] has-data-[icon=inline-start]:ps-[calc(var(--ok-control-lg-px)*0.8)]",
  xl: "has-data-[icon=inline-end]:pe-[calc(var(--ok-control-xl-px)*5/6)] has-data-[icon=inline-start]:ps-[calc(var(--ok-control-xl-px)*5/6)]",
  "2xl":
    "has-data-[icon=inline-end]:pe-[calc(var(--ok-control-2xl-px)*0.75)] has-data-[icon=inline-start]:ps-[calc(var(--ok-control-2xl-px)*0.75)]",
};

// `stretch` adds space at the sides: the padding of a size times a factor, and the side that holds an
// icon one step less. The factors are the 4, 5, 6, 7, 8 and 10 steps of the sides, taken from the
// size's `-px`.
const STRETCH: Record<ControlSize, string> = {
  xs: "px-[calc(var(--ok-control-xs-px)*2)] has-data-[icon=inline-end]:pe-[calc(var(--ok-control-xs-px)*1.5)] has-data-[icon=inline-start]:ps-[calc(var(--ok-control-xs-px)*1.5)]",
  sm: "px-[calc(var(--ok-control-sm-px)*2)] has-data-[icon=inline-end]:pe-[calc(var(--ok-control-sm-px)*1.6)] has-data-[icon=inline-start]:ps-[calc(var(--ok-control-sm-px)*1.6)]",
  md: "px-[calc(var(--ok-control-md-px)*2.4)] has-data-[icon=inline-end]:pe-[calc(var(--ok-control-md-px)*2)] has-data-[icon=inline-start]:ps-[calc(var(--ok-control-md-px)*2)]",
  lg: "px-[calc(var(--ok-control-lg-px)*2.8)] has-data-[icon=inline-end]:pe-[calc(var(--ok-control-lg-px)*2.4)] has-data-[icon=inline-start]:ps-[calc(var(--ok-control-lg-px)*2.4)]",
  xl: "px-[calc(var(--ok-control-xl-px)*8/3)] has-data-[icon=inline-end]:pe-[calc(var(--ok-control-xl-px)*7/3)] has-data-[icon=inline-start]:ps-[calc(var(--ok-control-xl-px)*7/3)]",
  "2xl":
    "px-[calc(var(--ok-control-2xl-px)*2.5)] has-data-[icon=inline-end]:pe-[calc(var(--ok-control-2xl-px)*2)] has-data-[icon=inline-start]:ps-[calc(var(--ok-control-2xl-px)*2)]",
};

// The touch target of a size: the hit minimum, or the control itself where neighbors sit close.
const HIT = "pointer-coarse:after:min-h-(--ok-hit-min) pointer-coarse:after:min-w-(--ok-hit-min)";
const HIT_DENSE =
  "pointer-coarse:after:min-h-(--ok-control-xs) pointer-coarse:after:min-w-(--ok-control-xs)";

/** A size with text: the whole bundle of the control size, the handles and the icon-side trim. */
function labelled(size: ControlSize, hit: string) {
  const { height, px, gap, icon, text } = controlSize(size);
  return [height, px, gap, icon, text, TOKENS[size], ICON_SIDE[size], hit].join(" ");
}

/** An icon-only size: the bundle's height, as wide as high, and its icon. */
function square(size: ControlSize, hit: string) {
  const { height, gap, icon, text } = controlSize(size);
  return [height, SQUARE[size], gap, icon, text, TOKENS[size], hit].join(" ");
}

// Button is flat in every variant: no border, no shadow, no depth. A fill tells the variants apart,
// hover washes it, a press deepens the wash and scales it, and focus is the same outline on all.

const buttonVariants = cva(
  [
    "group/button relative inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap",
    "rounded-[var(--ok-radius-self,var(--ok-radius-control))] font-medium",
    "ok-text outline-transparent",
    "data-disabled:opacity-50 disabled:pointer-events-none",
    CONTROL_FOCUS.soft,
    // No border is drawn; high contrast mode, which drops fills and shadows, gets one back.
    "forced-colors:border",
    // Each size sizes its icons (below); an icon with its own size-* class wins.
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
    "[--ok-spinner-size:var(--ok-button-icon)]",
    // Touch: an invisible layer grows the hit area; each size sets its minimum below.
    "pointer-coarse:after:absolute pointer-coarse:after:inset-0 pointer-coarse:after:m-auto pointer-coarse:after:size-full pointer-coarse:after:content-['']",
  ],
  {
    variants: {
      variant: {
        default: "ok-press ok-hover bg-primary text-primary-foreground",
        destructive:
          "ok-press ok-hover bg-destructive/10 text-destructive dark:[--ok-press-overlay:var(--ok-press-quiet)] [--ok-ripple-opacity:var(--ok-ripple-opacity-destructive)]",
        secondary:
          "ok-press ok-hover [--ok-hover-overlay:var(--ok-hover-quiet)] [--ok-press-overlay:var(--ok-press-quiet)] dark:[--ok-hover-overlay:color-mix(in_oklab,currentColor_6%,transparent)] bg-secondary text-secondary-foreground aria-expanded:bg-accent aria-expanded:text-accent-foreground",
        ghost:
          "ok-press ok-hover [--ok-hover-overlay:var(--ok-hover-quiet)] [--ok-press-overlay:var(--ok-press-quiet)] text-foreground aria-expanded:bg-accent aria-expanded:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: labelled("md", HIT),
        xs: labelled("xs", HIT_DENSE),
        sm: labelled("sm", HIT),
        lg: labelled("lg", HIT),
        xl: labelled("xl", HIT),
        "2xl": labelled("2xl", HIT),
        icon: square("md", HIT),
        "icon-xs": square("xs", HIT_DENSE),
        "icon-sm": square("sm", HIT),
        "icon-lg": square("lg", HIT),
        "icon-xl": square("xl", HIT),
        "icon-2xl": square("2xl", HIT),
      },
      /** Fills the width of its container. */
      fullWidth: { true: "w-full", false: "" },
      /** More space at the sides. The icon-only sizes are square and keep their width. */
      stretch: { true: "", false: "" },
      /** A quiet tint over any variant for something that went well. A stateful button takes it
       *  by itself while its success shows. */
      tone: { none: "", success: "bg-success/12 text-success" },
    },
    compoundVariants: [
      // A link has no fill, so its tone is the color of its text alone.
      { tone: "success", variant: "link", className: "bg-transparent" },
      // The side padding of each size when stretched.
      { stretch: true, size: "xs", className: STRETCH.xs },
      { stretch: true, size: "sm", className: STRETCH.sm },
      { stretch: true, size: "default", className: STRETCH.md },
      { stretch: true, size: "lg", className: STRETCH.lg },
      { stretch: true, size: "xl", className: STRETCH.xl },
      { stretch: true, size: "2xl", className: STRETCH["2xl"] },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
      fullWidth: false,
      stretch: false,
      tone: "none",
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
    /** When it changes, the content swaps with the same rise and width spring as a result. */
    swapKey?: string;
    /** Marks a destructive button for agents. `false` opts out; a string replaces the sentence. */
    agentConfirm?: boolean | string;
  };

function Button({
  className,
  variant = "default",
  size = "default",
  fullWidth = false,
  stretch = false,
  tone = "none",
  swapKey,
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
  const stateful =
    controlled !== undefined || swapKey !== undefined || Object.values(texts).some((text) => text);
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
      className={cn(
        buttonVariants({
          variant,
          size,
          fullWidth,
          stretch,
          tone: stateful && shown === "success" ? "success" : tone,
        }),
        stateful && "ok-flash",
        className,
      )}
      onPointerDown={handlePointerDown}
      onClick={handleClick}
    >
      {(primitive) => (
        <>
          {stateful ? (
            <Morph shown={shown} label={label} swapKey={swapKey} reduced={reduced}>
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
  swapKey,
  reduced,
  children,
}: {
  shown: ResultState;
  label: string | undefined;
  swapKey: string | undefined;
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
  const own = label === undefined;
  const key = own ? `idle:${swapKey ?? ""}` : shown;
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
                <span className="grid items-center pe-(--ok-button-gap)">
                  <AnimatePresence initial={false}>
                    <m.span
                      key={icon}
                      className="col-start-1 row-start-1 inline-flex items-center"
                      {...swapMotion({ reduced })}
                    >
                      {icon === "loading" ? (
                        <span className="ok-spinner" />
                      ) : icon === "success" ? (
                        // The stroke of the check draws itself as it arrives.
                        <span className="ok-draw inline-flex">
                          <Icon icon={CheckIcon} className="[--ok-draw-length:22]" />
                        </span>
                      ) : (
                        <Icon icon={CloseIcon} />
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
                className="col-start-1 row-start-1 inline-flex w-max items-center justify-self-start gap-(--ok-button-gap) whitespace-nowrap"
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
                {own ? children : label}
              </m.span>
            </AnimatePresence>
          </m.span>
        </span>
      </MotionConfig>
    </LazyMotion>
  );
}

// A group is one surface: its parts touch, and a short line marks each seam. The line is the start
// edge of the part after the seam, drawn with a border image, so the part's own fill runs under it
// and no pseudo-element is taken from the Button. A separator before a button adds no second line:
// it keeps its role and takes no room. A press does not scale one part away from the others, and a
// disabled part fades what is in it, not its share of the surface.
//
// A field joins the same way. Beside a soft field a secondary button and the group's text take the
// field's fill, and a field with affixes, whose box is a child of the part, squares that child.
const buttonGroupVariants = cva(
  [
    "flex w-fit items-stretch *:focus-visible:relative *:focus-visible:z-10",
    "has-[>[data-slot=button-group]]:gap-2 [&>input]:flex-1",
    "*:[--ok-press-scale:1]",
    "*:has-[:focus-visible]:z-10",
    "[&:has(input[data-variant=soft])>:is([data-variant=secondary]:not([aria-expanded=true]),[data-slot=button-group-text])]:bg-muted",
    "[&>[data-variant]:is([data-disabled],:disabled)]:opacity-100 [&>[data-variant]:is([data-disabled],:disabled)>*]:opacity-50",
  ],
  {
    variants: {
      orientation: {
        horizontal: [
          "[&>[data-slot]:not([popover])]:rounded-e-none",
          "[&>[data-slot]:not([popover]):not(:has(~[data-slot]:not([popover])))]:rounded-e-[var(--ok-radius-self,var(--ok-radius-control))]",
          "[&>[data-slot]~[data-slot]:not([popover])]:rounded-s-none",
          "[&>[data-slot]~[data-slot]:not([popover])]:border-s-0",
          "[&>[data-slot=input-group]:has(~[data-slot]:not([popover]))>input]:rounded-e-none",
          "[&>[data-slot]~[data-slot=input-group]>input]:rounded-s-none",
          "[&>[data-slot]~:is(button,a,[data-slot=button-group-text])[data-slot]:not([popover])]:not-forced-colors:border-s",
          "[&>[data-slot]~:is(button,a,[data-slot=button-group-text])[data-slot]:not([popover])]:not-forced-colors:[border-image:linear-gradient(transparent_28%,color-mix(in_oklab,currentColor_24%,transparent)_28%_72%,transparent_72%)_1]",
          "[&>[data-slot=button-group-separator]:has(+:is(button,a,[data-slot=button-group-text]))]:w-0",
        ],
        vertical: [
          "flex-col",
          "[&>[data-slot]:not([popover])]:rounded-b-none",
          "[&>[data-slot]:not([popover]):not(:has(~[data-slot]:not([popover])))]:rounded-b-[var(--ok-radius-self,var(--ok-radius-control))]",
          "[&>[data-slot]~[data-slot]:not([popover])]:rounded-t-none",
          "[&>[data-slot]~[data-slot]:not([popover])]:border-t-0",
          "[&>[data-slot=input-group]:has(~[data-slot]:not([popover]))>input]:rounded-b-none",
          "[&>[data-slot]~[data-slot=input-group]>input]:rounded-t-none",
          "[&>[data-slot]~:is(button,a,[data-slot=button-group-text])[data-slot]:not([popover])]:not-forced-colors:border-t",
          "[&>[data-slot]~:is(button,a,[data-slot=button-group-text])[data-slot]:not([popover])]:not-forced-colors:[border-image:linear-gradient(90deg,transparent_28%,color-mix(in_oklab,currentColor_24%,transparent)_28%_72%,transparent_72%)_1]",
          "[&>[data-slot=button-group-separator]:has(+:is(button,a,[data-slot=button-group-text]))]:h-0",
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
  const { px, gap, icon, text } = controlSize("md");
  return renderElement(
    "div",
    mergeProps(
      { "data-slot": "button-group-text" },
      {
        className: cn(
          "flex min-h-(--ok-control-md) items-center rounded-(--ok-radius-control) bg-secondary font-medium text-secondary-foreground ok-text",
          px,
          gap,
          text,
          icon,
          "[&_svg]:pointer-events-none",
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

export {
  Button,
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
  buttonGroupVariants,
  buttonVariants,
};
export type { ButtonProps, ResultState as ButtonResultState };
