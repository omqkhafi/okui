// SPDX-License-Identifier: Apache-2.0
"use client";

import { Tick02Icon } from "@hugeicons/core-free-icons";
import { AnimatePresence, LazyMotion, MotionConfig, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";

import { Icon } from "@/components/okui/icon";
import {
  Toolbar,
  ToolbarButton,
  ToolbarLink,
  type ToolbarProps,
  type ToolbarVariant,
} from "@/components/okui/toolbar";
import { DURATION, EASE_OUT, SPRING_SWAP } from "@/lib/okui/motion";
import { cn } from "@/lib/utils";

// A row of icon buttons where exactly one shows its label. The one you point at or reach with the
// keyboard takes the label over while its neighbors slide aside, and an action can confirm in place.
// UI SDK's Toolbar owns the keys, the single tab stop and the ARIA; Button is each control. This file
// is the width of each button, which of them is open, and the confirmation.

const loadFeatures = () => import("motion/react").then((mod) => mod.domAnimation);

type ExpandingButtonSize = "sm" | "md" | "lg";

// The size of the Button, the width of the icon box (the button less its two border pixels, so the
// icon sits in the same place with the label shut and open) and the space after the label.
const SIZE = {
  sm: {
    button: "icon-sm",
    bar: "sm",
    box: "w-[calc(var(--ok-control-sm)-2px)]",
    label: "pe-2.5 text-[0.8rem]",
  },
  md: {
    button: "icon",
    bar: "default",
    box: "w-[calc(var(--ok-control-md)-2px)]",
    label: "pe-3 text-sm",
  },
  lg: {
    button: "icon-lg",
    bar: "lg",
    box: "w-[calc(var(--ok-control-lg)-2px)]",
    label: "pe-3.5 text-sm",
  },
} as const;

// What the open button looks like: a fill, so the open label is also the place you are at. A solid
// button is already filled, and a danger one keeps its own tint.
const OPEN: Record<ToolbarVariant, string> = {
  ghost: "data-expanded:bg-accent data-expanded:text-accent-foreground",
  outline: "data-expanded:bg-accent data-expanded:text-accent-foreground",
  secondary: "data-expanded:bg-accent data-expanded:text-accent-foreground",
};
const OPEN_DANGER = "data-expanded:bg-destructive/20";

type ExpandingButtonItem = {
  /** Identifies the action. It is passed to `onAction` and is the value of `defaultExpanded`. */
  id: string;
  /** Shown when the button is open, and always its accessible name. */
  label: string;
  /** The icon, such as `<Icon icon={Archive02Icon} />`. */
  icon: React.ReactNode;
  /**
   * Runs the action. Return `false`, or reject, to say it did not happen: no confirmation then.
   * Return a promise to keep the button busy until it settles.
   */
  onSelect?: () => void | boolean | Promise<void | boolean>;
  /** After a successful `onSelect` the icon becomes a check and the label this word, such as "Archived". */
  doneLabel?: string;
  /** `danger` is for an action that deletes or cannot be undone. It carries `data-agent-confirm`. */
  tone?: "neutral" | "danger";
  /** Stays focusable, shows its label, and does nothing when pressed. */
  disabled?: boolean;
  /** Makes it a link, drawn as the button and moved to with the arrow keys like the rest. */
  href?: string;
  target?: string;
  rel?: string;
};

type ExpandingButtonGroupProps = Omit<
  ToolbarProps,
  "children" | "variant" | "size" | "overflow" | "fullWidth" | "surface"
> & {
  /** The actions, in order. */
  items: readonly ExpandingButtonItem[];
  /** The height of the buttons: 28, 36 or 40px. */
  size?: ExpandingButtonSize;
  /** The look of the buttons: a light fill (the default), an edge, or flat. */
  variant?: ToolbarVariant;
  /**
   * The id of the action whose label shows at rest. The group returns to it when the pointer and
   * focus leave. By default the first enabled action; `null` shuts every label at rest.
   */
  defaultExpanded?: string | null;
  /** Called with the id of the open action, or `null`, whenever the open label changes. */
  onExpandedChange?: (id: string | null) => void;
  /** Called with the id of an action whenever it runs, before its own `onSelect`. */
  onAction?: (id: string) => void;
  /** How long the confirmation stays, in milliseconds. Default 1400. */
  confirmDuration?: number;
};

type Done = { id: string; count: number };

/**
 * Icon buttons in a compact group where one shows its label. Pointing at a button, or reaching it
 * with the keyboard, opens its label while the others close; leaving returns to `defaultExpanded`.
 * It is a Toolbar: one tab stop, the arrow keys (swapped in RTL), Home and End. On touch the first
 * tap opens a label and the second runs it. Name it with `aria-label`.
 */
function ExpandingButtonGroup({
  items,
  size = "md",
  variant = "secondary",
  defaultExpanded,
  onExpandedChange,
  onAction,
  confirmDuration = 1400,
  orientation = "horizontal",
  spacing = 1,
  className,
  onPointerLeave,
  onBlur,
  ...props
}: ExpandingButtonGroupProps) {
  const rest =
    defaultExpanded === undefined
      ? (items.find((item) => !item.disabled)?.id ?? null)
      : defaultExpanded;
  // What the pointer or the keyboard opened, over the one open at rest.
  const [active, setActive] = React.useState<string | null>(null);
  const [done, setDone] = React.useState<Done | null>(null);
  const [busy, setBusy] = React.useState<string | null>(null);
  const shown = active ?? rest;

  const touched = React.useRef(false);
  const lastPoint = React.useRef<{ x: number; y: number } | null>(null);
  const hold = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(hold.current), []);

  const before = React.useRef(shown);
  React.useEffect(() => {
    if (before.current !== shown) onExpandedChange?.(shown);
    before.current = shown;
  }, [shown, onExpandedChange]);

  // A tap outside closes a label a touch opened.
  const root = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (active === null || !touched.current) return;
    const away = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setActive(null);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [active]);

  const confirm = (id: string) => {
    clearTimeout(hold.current);
    setDone((current) => ({ id, count: (current?.count ?? 0) + 1 }));
    hold.current = setTimeout(() => setDone(null), confirmDuration);
  };

  const run = async (item: ExpandingButtonItem) => {
    if (item.disabled || busy === item.id) return;
    onAction?.(item.id);
    let result: void | boolean;
    try {
      const out = item.onSelect?.();
      if (out && typeof (out as Promise<unknown>).then === "function") {
        setBusy(item.id);
        result = await out;
      } else {
        result = out as void | boolean;
      }
    } catch {
      result = false;
    } finally {
      setBusy((current) => (current === item.id ? null : current));
    }
    if (result !== false && item.doneLabel) confirm(item.id);
  };

  const live = done ? (items.find((item) => item.id === done.id)?.doneLabel ?? "") : "";
  const reduced = useReducedMotion() ?? false;
  const look = SIZE[size];

  return (
    <LazyMotion features={loadFeatures}>
      <MotionConfig reducedMotion="user">
        <Toolbar
          ref={root}
          variant={variant}
          size={look.bar}
          surface="bare"
          overflow="visible"
          orientation={orientation}
          spacing={spacing}
          className={cn("data-[orientation=vertical]:items-start", className)}
          onPointerLeave={(event) => {
            onPointerLeave?.(event);
            lastPoint.current = null;
            // Focus keeps its own button open; only a pointer that opened one lets go of it.
            if (!touched.current) setActive(null);
          }}
          onBlur={(event) => {
            onBlur?.(event);
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setActive(null);
          }}
          {...props}
        >
          {items.map((item) => {
            const open = shown === item.id;
            const isDone = done?.id === item.id;
            const common = {
              "data-expanded": open ? "" : undefined,
              "aria-label": item.label,
              "aria-busy": busy === item.id ? true : undefined,
              variant: item.tone === "danger" ? ("destructive" as const) : variant,
              size: look.button,
              // The width follows what is inside: the icon box and the label slot.
              style: { width: "auto" },
              className: cn(
                "justify-start overflow-hidden",
                item.tone === "danger" ? OPEN_DANGER : OPEN[variant],
              ),
              onPointerDown: (event: React.PointerEvent) => {
                touched.current = event.pointerType === "touch";
              },
              onPointerMove: (event: React.PointerEvent<HTMLElement>) => {
                if (event.pointerType === "touch") return;
                const last = lastPoint.current;
                lastPoint.current = { x: event.clientX, y: event.clientY };
                // A button that slides under a pointer at rest is not a move toward it.
                if (last && last.x === event.clientX && last.y === event.clientY) return;
                if (!last) return setActive(item.id);
                // Next to another button the pointer must be well inside this one: on the line
                // between two, the open one does not flip back and forth.
                const box = event.currentTarget.getBoundingClientRect();
                const inset = 4;
                const inside =
                  event.clientX >= box.x + inset &&
                  event.clientX <= box.x + box.width - inset &&
                  event.clientY >= box.y + inset &&
                  event.clientY <= box.y + box.height - inset;
                if (inside) setActive(item.id);
              },
              onFocus: (event: React.FocusEvent<HTMLElement>) => {
                // Only the keyboard opens a label by focus, so a click leaves none open behind.
                if (event.currentTarget.matches(":focus-visible")) {
                  touched.current = false;
                  setActive(item.id);
                }
              },
            };
            const body = (
              <ExpandingBody
                item={item}
                open={open}
                done={isDone}
                busy={busy === item.id}
                size={size}
                reduced={reduced}
              />
            );
            const press = (event: { preventDefault: () => void }) => {
              // On touch the first tap only opens the label; the second runs the action.
              if (touched.current && !open) {
                event.preventDefault();
                setActive(item.id);
                return false;
              }
              return true;
            };
            if (item.href && !item.disabled) {
              return (
                <ToolbarLink
                  key={item.id}
                  href={item.href}
                  target={item.target}
                  rel={item.rel}
                  {...common}
                  onClick={(event: React.MouseEvent) => {
                    if (press(event)) void run(item);
                  }}
                >
                  {body}
                </ToolbarLink>
              );
            }
            return (
              <ToolbarButton
                key={item.id}
                disabled={item.disabled}
                {...common}
                onClick={(event) => {
                  if (press(event)) void run(item);
                }}
              >
                {body}
              </ToolbarButton>
            );
          })}
          {/* The confirmation, said once, and again on a repeat: each one is a new node. */}
          <span aria-live="polite" role="status" className="sr-only">
            <span key={done?.count ?? 0}>{live}</span>
          </span>
        </Toolbar>
      </MotionConfig>
    </LazyMotion>
  );
}

function ExpandingBody({
  item,
  open,
  done,
  busy,
  size,
  reduced,
}: {
  item: ExpandingButtonItem;
  open: boolean;
  done: boolean;
  busy: boolean;
  size: ExpandingButtonSize;
  reduced: boolean;
}) {
  const look = SIZE[size];
  const text = done && item.doneLabel ? item.doneLabel : item.label;
  const [width, setWidth] = React.useState<number>();
  const observer = React.useRef<ResizeObserver>(undefined);
  React.useEffect(() => () => observer.current?.disconnect(), []);
  // The natural width of the label slot, which holds the longer of the label and the confirmation,
  // so a confirmation never changes the width.
  const measure = React.useCallback((node: HTMLElement | null) => {
    if (!node) return;
    observer.current?.disconnect();
    const read = () => setWidth(node.getBoundingClientRect().width);
    read();
    observer.current = new ResizeObserver(read);
    observer.current.observe(node);
  }, []);

  const swap = reduced ? { duration: 0 } : SPRING_SWAP;
  const fade = (seconds: number) => ({ duration: reduced ? 0 : seconds, ease: EASE_OUT });
  const move = reduced ? 0 : 6;

  // One box, so the Button's own gap between its children never adds width to a closed button.
  return (
    <span className="flex items-center">
      <span
        aria-hidden="true"
        data-slot="expanding-button-icon"
        className={cn(
          "grid shrink-0 place-items-center self-stretch group-active/button:scale-90",
          reduced ? "" : "transition-transform",
          look.box,
        )}
      >
        <AnimatePresence initial={false} mode="popLayout">
          <m.span
            key={busy ? "busy" : done ? "done" : "icon"}
            className="col-start-1 row-start-1 inline-flex items-center justify-center"
            initial={{ opacity: 0, scale: reduced ? 1 : 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{
              opacity: 0,
              scale: reduced ? 1 : 0.5,
              transition: fade(DURATION.swapOut),
            }}
            transition={fade(DURATION.swapIn)}
          >
            {busy ? <span className="ok-spinner" /> : done ? <Icon icon={Tick02Icon} /> : item.icon}
          </m.span>
        </AnimatePresence>
      </span>
      <m.span
        aria-hidden="true"
        data-slot="expanding-button-label"
        className="flex overflow-hidden"
        initial={false}
        animate={{ width: open ? (width ?? "auto") : 0, opacity: open ? 1 : 0 }}
        transition={{
          width: swap,
          // It tucks back faster than it came.
          opacity: fade(open ? DURATION.swapIn : DURATION.swapOut),
        }}
      >
        <span ref={measure} className={cn("grid w-max items-center whitespace-nowrap", look.label)}>
          {/* The widest of the two words sets the width, whichever is shown. */}
          <span className="invisible col-start-1 row-start-1">{item.label}</span>
          {item.doneLabel ? (
            <span className="invisible col-start-1 row-start-1">{item.doneLabel}</span>
          ) : null}
          <AnimatePresence initial={false}>
            <m.span
              key={text}
              className="col-start-1 row-start-1"
              initial={{ opacity: 0, y: move, filter: reduced ? "blur(0px)" : "blur(2px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{
                opacity: 0,
                y: -move,
                filter: reduced ? "blur(0px)" : "blur(2px)",
                transition: fade(DURATION.swapOut),
              }}
              transition={{
                ...fade(DURATION.swapIn),
                delay: reduced ? 0 : DURATION.swapOut * 0.75,
              }}
            >
              {text}
            </m.span>
          </AnimatePresence>
        </span>
      </m.span>
    </span>
  );
}

export { ExpandingButtonGroup };
export type { ExpandingButtonGroupProps, ExpandingButtonItem, ExpandingButtonSize };
