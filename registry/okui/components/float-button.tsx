// SPDX-License-Identifier: Apache-2.0
"use client";

import { AnimatePresence, LazyMotion, MotionConfig, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";

import { Button, type ButtonProps } from "@/components/okui/button";
import {
  Float,
  FloatGroup,
  useFloatPlaced,
  useFloatStack,
  type FloatDirection,
  type FloatLayer,
  type FloatProps,
} from "@/components/okui/float";
import { SourceIcon, type IconSource } from "@/components/okui/icon";
import { SPRING_SWAP } from "@/lib/okui/motion";
import { cn } from "@/lib/utils";

const loadFeatures = () => import("motion/react").then((mod) => mod.domAnimation);

type Placement = "position" | "anchor" | "offset" | "visible" | "motion" | "layer" | "safeArea";

/** One action of a speed dial. */
type FloatButtonAction = {
  /** Passed to `onAction`. */
  value: string;
  /** The text of the action, and its name when `hideLabels` is set. */
  label: string;
  /** OKUI icon data, or an element of your own. */
  icon?: IconSource;
  disabled?: boolean;
};

type FloatButtonProps = Omit<ButtonProps, "items" | "onAction"> &
  Pick<FloatProps, Placement> & {
    /** A full circle or pill. Off by default, so the corners follow the control radius. */
    round?: boolean;
    /**
     * Folds a button with a text label down to its icon. The label stays its name. Drive it from
     * the scroll with `useFloatCollapse`.
     */
    collapsed?: boolean;
    /** Makes it a speed dial: a press shows these actions. */
    items?: FloatButtonAction[];
    /** Called with the `value` of the pressed action. */
    onAction?: (value: string) => void;
    /** Controls whether the actions are shown. */
    open?: boolean;
    /** Whether the actions are shown at first, when `open` is not set. */
    defaultOpen?: boolean;
    /** Called when something asks to open or close the actions. */
    onOpenChange?: (open: boolean) => void;
    /** Close after an action is pressed. Default `true`. */
    closeOnSelect?: boolean;
    /** Where the actions grow from the button. By default away from the nearest edge. */
    direction?: FloatDirection;
    /** Actions show their icon alone, and the label is their name. */
    hideLabels?: boolean;
    /** A veil over what is behind while the actions are shown. */
    scrim?: boolean;
  };

// Flat like every button: no shadow. If buttons get depth one day, it starts here.
const ROUND = "rounded-(--ok-radius-full)";
// A secondary one lies over the page's own greys with no shadow to lift it, so its fill steps up
// from the surfaces, further on a dark page.
const LIFTED =
  "bg-[color-mix(in_oklab,var(--popover),var(--popover-foreground)_10%)] text-popover-foreground dark:bg-[color-mix(in_oklab,var(--popover),var(--popover-foreground)_16%)]";
// Button's tinted states are washes, and here content lies under them, so they are mixed solid.
const SOLID = [
  "data-[state=success]:bg-[color-mix(in_oklab,var(--success)_12%,var(--popover))]",
  "data-[state=error]:bg-[color-mix(in_oklab,var(--destructive)_10%,var(--popover))]",
  "data-[variant=destructive]:bg-[color-mix(in_oklab,var(--destructive)_10%,var(--popover))]",
].join(" ");
// Under the float of the same layer and over the page.
const VEIL: Record<FloatLayer, string> = { base: "z-[9]", raised: "z-20", overlay: "z-40" };
const WAY: Record<string, FloatDirection> = {
  column: "down",
  "column-reverse": "up",
  row: "end",
  "row-reverse": "start",
};
const ARROWS: Record<FloatDirection, [farther: string, nearer: string]> = {
  up: ["ArrowUp", "ArrowDown"],
  down: ["ArrowDown", "ArrowUp"],
  end: ["ArrowRight", "ArrowLeft"],
  start: ["ArrowLeft", "ArrowRight"],
};

// While it loads or shows a result the button keeps its own width.
const FOLDED =
  "not-data-[state=loading]:not-data-[state=success]:not-data-[state=error]:aspect-square not-data-[state=loading]:not-data-[state=success]:not-data-[state=error]:gap-0! not-data-[state=loading]:not-data-[state=success]:not-data-[state=error]:px-0! not-data-[state=loading]:not-data-[state=success]:not-data-[state=error]:[--ok-button-gap:0px]!";

/** The text of a button, in a box that can close: the text stays in the page, so it is still read. */
function foldable(children: React.ReactNode, collapsed: boolean | undefined) {
  if (collapsed === undefined) return children;
  return React.Children.map(children, (child) =>
    typeof child === "string" || typeof child === "number" ? (
      <span
        data-slot="float-button-label"
        data-collapsed={collapsed ? "" : undefined}
        className="grid grid-cols-[1fr] transition-[grid-template-columns] duration-(--ok-dur-base) ease-(--ok-ease-out) data-collapsed:grid-cols-[0fr] motion-reduce:transition-none"
      >
        <span className="min-w-0 overflow-hidden">{child}</span>
      </span>
    ) : (
      child
    ),
  );
}

/**
 * A Button kept in one place on the screen. With `items` it is a speed dial: the same button, which
 * grows a few actions out of itself. It takes the placement props of `Float` and the props of a
 * Button. Inside a `Float` or a `FloatGroup` a button without `items` takes no place of its own.
 */
function FloatButton({ items, ...props }: FloatButtonProps) {
  return items ? <Dial items={items} {...props} /> : <Single {...props} />;
}

function Single({
  position,
  anchor,
  offset,
  visible,
  motion,
  layer,
  safeArea,
  round = false,
  variant = "default",
  size = "icon-2xl",
  className,
  collapsed,
  children,
  // The speed dial's props mean nothing without `items`.
  onAction: _onAction,
  open: _open,
  defaultOpen: _defaultOpen,
  onOpenChange: _onOpenChange,
  closeOnSelect: _closeOnSelect,
  direction: _direction,
  hideLabels: _hideLabels,
  scrim: _scrim,
  ...props
}: Omit<FloatButtonProps, "items">) {
  const placed = useFloatPlaced();
  const button = (
    <Button
      variant={variant}
      size={size}
      className={cn(
        SOLID,
        variant === "secondary" && LIFTED,
        round && ROUND,
        collapsed && FOLDED,
        className,
      )}
      {...props}
    >
      {foldable(children, collapsed)}
    </Button>
  );
  if (placed) return button;
  return (
    <Float
      position={position}
      anchor={anchor}
      offset={offset}
      visible={visible}
      motion={motion}
      layer={layer}
      safeArea={safeArea}
    >
      {button}
    </Float>
  );
}

// A disclosure, not a menu: the button has `aria-expanded`, the actions are ordinary buttons in the
// tab order. The arrows that point along the dial move through it too.
function Dial({
  items,
  onAction,
  open: controlled,
  defaultOpen = false,
  onOpenChange,
  closeOnSelect = true,
  direction,
  hideLabels = false,
  scrim = false,
  position,
  anchor = "viewport",
  offset,
  visible = true,
  motion,
  layer = "raised",
  safeArea,
  round = false,
  variant = "default",
  size = "icon-2xl",
  className,
  onClick,
  id,
  // Its button is an icon already.
  collapsed: _collapsed,
  ...props
}: Omit<FloatButtonProps, "items"> & { items: FloatButtonAction[] }) {
  const [inner, setInner] = React.useState(defaultOpen);
  // A hidden dial is a closed one, so it does not come back open.
  if (!visible && inner) setInner(false);
  const open = visible && (controlled ?? inner);
  const root = React.useRef<HTMLDivElement>(null);
  // Set when an arrow key opens the dial, so the first action takes focus once it is there.
  const enter = React.useRef(false);
  const ownId = React.useId();
  const triggerId = id ?? ownId;
  const contentId = `${ownId}-actions`;

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (controlled === undefined) setInner(next);
      onOpenChange?.(next);
    },
    [controlled, onOpenChange],
  );
  const trigger = () => root.current?.querySelector<HTMLElement>("[data-float-trigger]");
  const actions = () => [
    ...(root.current?.querySelectorAll<HTMLElement>(
      "[data-float-action]:not([disabled]):not([data-disabled])",
    ) ?? []),
  ];

  React.useEffect(() => {
    if (!open) return;
    // A press anywhere else closes it.
    const away = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    // Escape with focus nowhere: some browsers do not focus a button that was clicked.
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && event.target === document.body) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", escape);
    };
  }, [open, setOpen]);

  React.useEffect(() => {
    if (!visible && controlled) onOpenChange?.(false);
  }, [visible, controlled, onOpenChange]);

  React.useEffect(() => {
    if (!open || !enter.current) return;
    enter.current = false;
    actions()[0]?.focus();
  }, [open]);

  return (
    <LazyMotion features={loadFeatures}>
      <MotionConfig reducedMotion="user">
        {scrim ? (
          <div
            aria-hidden="true"
            data-slot="float-button-scrim"
            data-open={open ? "" : undefined}
            className={cn(
              anchor === "viewport" ? "fixed" : "absolute",
              VEIL[layer],
              "inset-0 bg-background/70 transition-opacity duration-(--ok-dur-base) ease-(--ok-ease-out) not-data-open:pointer-events-none not-data-open:opacity-0 motion-reduce:duration-0",
            )}
          />
        ) : null}
        <FloatGroup
          ref={root}
          data-slot="float-button"
          data-open={open ? "" : undefined}
          aria-labelledby={triggerId}
          position={position}
          anchor={anchor}
          offset={offset}
          visible={visible}
          motion={motion}
          layer={layer}
          safeArea={safeArea}
          direction={direction}
          onBlur={(event) => {
            // Focus moved on to something else on the page.
            const next = event.relatedTarget;
            if (open && next && !event.currentTarget.contains(next)) setOpen(false);
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              if (!open) return;
              event.preventDefault();
              event.stopPropagation();
              setOpen(false);
              trigger()?.focus();
              return;
            }
            // Where the dial grows is how its group flows.
            const style = getComputedStyle(event.currentTarget);
            const way = WAY[style.flexDirection];
            if (!way) return;
            let [farther, nearer] = ARROWS[way];
            // The arrows along the line point the other way in an RTL page.
            if ((way === "start" || way === "end") && style.direction === "rtl") {
              [farther, nearer] = [nearer, farther];
            }
            const list = actions();
            const at = list.indexOf(event.target as HTMLElement);
            let to: HTMLElement | null | undefined;
            if (event.key === farther) {
              if (!open) {
                enter.current = true;
                setOpen(true);
              }
              to = list[Math.min(at + 1, list.length - 1)];
            } else if (event.key === nearer && at >= 0) to = at === 0 ? trigger() : list[at - 1];
            else if (event.key === "Home" && at >= 0) to = list[0];
            else if (event.key === "End" && at >= 0) to = list.at(-1);
            else return;
            event.preventDefault();
            to?.focus();
          }}
        >
          <Button
            {...props}
            id={triggerId}
            variant={variant}
            size={size}
            data-float-trigger=""
            data-open={open ? "" : undefined}
            aria-expanded={open}
            aria-controls={open ? contentId : undefined}
            className={cn(
              SOLID,
              variant === "secondary" && LIFTED,
              round && ROUND,
              "[&_svg]:transition-transform data-open:[&_svg]:rotate-45 motion-reduce:[&_svg]:transition-none",
              className,
            )}
            onClick={(event, details) => {
              onClick?.(event, details);
              if (!event.defaultPrevented) setOpen(!open);
            }}
          />
          <Actions
            id={contentId}
            open={open}
            items={items}
            hideLabels={hideLabels}
            round={round}
            onSelect={(value) => {
              onAction?.(value);
              if (!closeOnSelect) return;
              trigger()?.focus({ preventScroll: true });
              setOpen(false);
            }}
          />
        </FloatGroup>
      </MotionConfig>
    </LazyMotion>
  );
}

/** The actions. They are there only while the dial is open, and grow out of the button one by one. */
function Actions({
  id,
  open,
  items,
  hideLabels,
  round,
  onSelect,
}: {
  id: string;
  open: boolean;
  items: FloatButtonAction[];
  hideLabels: boolean;
  round: boolean;
  onSelect: (value: string) => void;
}) {
  const stack = useFloatStack();
  const direction = stack?.direction ?? "up";
  const reduced = useReducedMotion() ?? false;
  const travel = reduced ? 0 : direction === "up" ? 10 : direction === "down" ? -10 : 0;
  return (
    <AnimatePresence initial={false}>
      {open ? (
        <m.div
          key="actions"
          id={id}
          data-slot="float-button-actions"
          className={stack?.className}
          initial="closed"
          animate="open"
          exit="closed"
          variants={{
            open: { transition: { staggerChildren: reduced ? 0 : 0.04 } },
            closed: {
              transition: { staggerChildren: reduced ? 0 : 0.03, staggerDirection: -1 },
            },
          }}
        >
          {items.map((item) => {
            const bare = hideLabels && Boolean(item.icon);
            return (
              <m.div
                key={item.value}
                className="flex"
                variants={{
                  // Nothing on its way out can be pressed again.
                  closed: {
                    opacity: 0,
                    scale: reduced ? 1 : 0.85,
                    y: travel,
                    pointerEvents: "none",
                  },
                  open: {
                    opacity: 1,
                    scale: 1,
                    y: 0,
                    pointerEvents: "auto",
                    transition: reduced ? { duration: 0 } : SPRING_SWAP,
                  },
                }}
              >
                <Button
                  variant="secondary"
                  size={bare ? "icon-lg" : "lg"}
                  disabled={item.disabled}
                  data-float-action=""
                  aria-label={bare ? item.label : undefined}
                  title={bare ? item.label : undefined}
                  className={cn(LIFTED, round && ROUND)}
                  onClick={() => onSelect(item.value)}
                >
                  {item.icon ? (
                    <SourceIcon source={item.icon} data-icon={bare ? undefined : "inline-start"} />
                  ) : null}
                  {bare ? null : item.label}
                </Button>
              </m.div>
            );
          })}
        </m.div>
      ) : null}
    </AnimatePresence>
  );
}

export { FloatButton };
export type { FloatButtonAction, FloatButtonProps };
