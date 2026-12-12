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
  type FloatGroupProps,
  type FloatProps,
} from "@/components/okui/float";
import { SPRING_SWAP } from "@/lib/okui/motion";
import { cn } from "@/lib/utils";

const loadFeatures = () => import("motion/react").then((mod) => mod.domAnimation);

type FloatElevation = "none" | "sm" | "md" | "lg";
const ELEVATION: Record<FloatElevation, string> = {
  none: "shadow-none",
  sm: "shadow-sm",
  md: "shadow-md",
  lg: "shadow-lg",
};

type Placement = "position" | "anchor" | "offset" | "visible" | "motion" | "layer" | "safeArea";

type FloatButtonProps = ButtonProps &
  Pick<FloatProps, Placement> & {
    /** A full circle or pill. Off by default, so the corners follow the control radius of the shape preset. */
    round?: boolean;
    /** The shadow under it. */
    elevation?: FloatElevation;
  };

/**
 * A Button kept in one place on the screen. It sits in a `Float`, which takes the placement props;
 * everything else is the props of a Button. Inside a `Float`, a `FloatGroup` or a menu it is laid
 * out by that parent and takes no place of its own.
 */
function FloatButton({
  position,
  anchor,
  offset,
  visible,
  motion,
  layer,
  safeArea,
  round = false,
  elevation = "lg",
  variant = "default",
  size = "icon-2xl",
  className,
  ...props
}: FloatButtonProps) {
  const placed = useFloatPlaced();
  const button = (
    <Button
      variant={variant}
      size={size}
      className={cn(ELEVATION[elevation], round && "rounded-(--ok-radius-full)", className)}
      {...props}
    />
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

type FloatMenuContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
  contentId: string;
  closeOnSelect: boolean;
};
const FloatMenuContext = React.createContext<FloatMenuContextValue | null>(null);

function useFloatMenu() {
  const context = React.useContext(FloatMenuContext);
  if (!context) throw new Error("A float menu part must sit inside FloatButtonMenu.");
  return context;
}

type FloatButtonMenuProps = FloatGroupProps & {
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
  open: controlled,
  defaultOpen = false,
  onOpenChange,
  closeOnSelect = true,
  onKeyDown,
  ...props
}: FloatButtonMenuProps) {
  const [inner, setInner] = React.useState(defaultOpen);
  const open = controlled ?? inner;
  const root = React.useRef<HTMLDivElement>(null);
  const contentId = React.useId();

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
    () => ({ open, setOpen, contentId, closeOnSelect }),
    [open, setOpen, contentId, closeOnSelect],
  );

  return (
    <FloatMenuContext.Provider value={value}>
      <LazyMotion features={loadFeatures}>
        <MotionConfig reducedMotion="user">
          <FloatGroup
            ref={root}
            data-slot="float-button-menu"
            data-open={open ? "" : undefined}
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
    </FloatMenuContext.Provider>
  );
}

/** The button that opens and closes the menu. Its icon turns a quarter of a turn while it is open. */
function FloatButtonMenuTrigger({
  className,
  onClick,
  ...props
}: Omit<FloatButtonProps, Placement | "round">) {
  const { open, setOpen, contentId } = useFloatMenu();
  return (
    <FloatButton
      data-float-trigger=""
      data-open={open ? "" : undefined}
      aria-expanded={open}
      aria-controls={open ? contentId : undefined}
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
  const { open, contentId } = useFloatMenu();
  const stack = useFloatStack();
  const reduced = useReducedMotion() ?? false;
  return (
    <AnimatePresence initial={false}>
      {open ? (
        <m.div
          key="content"
          id={contentId}
          data-slot="float-button-menu-content"
          className={cn(stack?.className, className)}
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
}: Omit<FloatButtonProps, Placement>) {
  const { setOpen, closeOnSelect } = useFloatMenu();
  const direction = useFloatStack()?.direction;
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
  FloatButton,
  FloatButtonMenu,
  FloatButtonMenuContent,
  FloatButtonMenuItem,
  FloatButtonMenuTrigger,
};
export type { FloatButtonMenuProps, FloatButtonProps, FloatElevation };
