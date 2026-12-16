// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Button, ButtonGroup, type ButtonProps } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Menu, MenuContent, MenuTrigger, type MenuProps } from "@/components/okui/menu";
import { useMessages } from "@/hooks/okui/use-messages";
import { ChevronDownIcon } from "@/lib/okui/icons/chevron-down";
import { cn } from "@/lib/utils";

// A split button is one action with its near alternatives: a Button and a menu button in a
// ButtonGroup, so the two read as one surface with the group's short line at the seam. The menu is
// given as data, the same `items` and `onAction` as Menu.

// The square beside each size of the action.
const SQUARE = {
  xs: "icon-xs",
  sm: "icon-sm",
  default: "icon",
  lg: "icon-lg",
  xl: "icon-xl",
  "2xl": "icon-2xl",
} as const;

// The group draws a 1px seam on the start edge of this half, so its content is a pixel narrower and
// an icon centered in it would sit on a half pixel. A pixel of padding on the other side balances
// it; forced colors draw no seam, so they get none.
//
// While its menu is open the half stays as deep as a press, under a resting pointer too, and the
// chevron turns to point back.
const HALF = [
  "not-forced-colors:pe-px",
  "aria-expanded:bg-[image:linear-gradient(var(--ok-press-overlay),var(--ok-press-overlay))]!",
  "[&_svg]:transition-transform [&_svg]:duration-(--ok-dur-menu) motion-reduce:[&_svg]:transition-none aria-expanded:[&_svg]:rotate-180",
].join(" ");

export type SplitButtonProps = Omit<ButtonProps, "variant" | "size" | "items" | "onAction"> & {
  /** The alternatives in the menu, as `Menu` takes them. */
  items: NonNullable<MenuProps["items"]>;
  /** Runs for a plain item of the menu, with its `value`. */
  onAction?: MenuProps["onAction"];
  /** The weight of both halves. */
  variant?: "default" | "secondary";
  /** The height of both halves. */
  size?: keyof typeof SQUARE;
  /** The accessible name of the menu button, in place of the one made from the label. */
  menuLabel?: string;
  /** How the menu shows, as on `Menu`: by default a bottom sheet on a small touch screen. */
  presentation?: MenuProps["presentation"];
};

/**
 * One main action joined to a menu of its near alternatives: Publish, with Publish and notify and
 * Save as draft behind the chevron. `children`, `onClick` and the result props are the Button's, so
 * the main half waits on a Promise and shows loading, success and error. The menu half is closed
 * while the action runs.
 */
function SplitButton({
  items,
  onAction,
  variant = "default",
  size = "default",
  menuLabel,
  presentation,
  fullWidth = false,
  disabled,
  state,
  className,
  onClick,
  children,
  ...props
}: SplitButtonProps) {
  const messages = useMessages();
  const [running, setRunning] = React.useState(false);
  const label = typeof children === "string" ? children : undefined;
  const closed = Boolean(disabled) || running || state === "loading";
  const name =
    menuLabel ?? (label ? messages.splitMenuFor.replace("{action}", label) : messages.splitMenu);

  const press: NonNullable<ButtonProps["onClick"]> = (event, details) => {
    const out = onClick?.(event, details);
    if (out && typeof (out as PromiseLike<unknown>).then === "function") {
      setRunning(true);
      const done = () => setRunning(false);
      (out as PromiseLike<unknown>).then(done, done);
    }
    return out;
  };

  return (
    <ButtonGroup
      aria-label={label}
      data-slot="split-button"
      className={cn(fullWidth && "w-full", className)}
    >
      <Button
        {...props}
        variant={variant}
        size={size}
        disabled={disabled}
        state={state}
        className={cn(fullWidth && "flex-1")}
        onClick={press}
      >
        {children}
      </Button>
      <Menu items={items} onAction={onAction} presentation={presentation}>
        <MenuTrigger
          disabled={closed}
          render={
            <Button
              variant={variant}
              size={SQUARE[size]}
              disabled={closed}
              aria-label={name}
              className={HALF}
            />
          }
        >
          <Icon icon={ChevronDownIcon} />
        </MenuTrigger>
        <MenuContent align="end" />
      </Menu>
    </ButtonGroup>
  );
}

export { SplitButton };
