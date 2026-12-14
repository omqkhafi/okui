// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  createToolbarController,
  Toolbar as ToolbarPrimitive,
  ToolbarButton as ToolbarButtonPrimitive,
  ToolbarGroup as ToolbarGroupPrimitive,
  ToolbarInput as ToolbarInputPrimitive,
  ToolbarLink as ToolbarLinkPrimitive,
  ToolbarSeparator as ToolbarSeparatorPrimitive,
} from "@ui-sdk/react/toolbar";
import * as React from "react";

import { Button, type ButtonProps } from "@/components/okui/button";
import { Input, type InputProps } from "@/components/okui/input";
import {
  Toggle,
  ToggleGroup,
  type ToggleGroupProps,
  type ToggleProps,
} from "@/components/okui/toggle";
import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { useFieldLook, type FieldVariant } from "@/hooks/okui/use-field-look";
import { warnOnce } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

// A Toolbar is one tab stop with the arrow keys between its controls: buttons, links, toggles,
// menu and select triggers, and fields. UI SDK owns the keys, the roving focus and the ARIA; this
// file is the look, and what the controls inside take from it: a size, a variant and the corner
// that fits inside the bar. The controls are OKUI's own (Button, Toggle, Input), so a toolbar item
// is exactly one of them with the navigation added.

type ItemVariant = "ghost" | "outline" | "secondary";
type ToolbarSize = "sm" | "default" | "lg";
type Overflow = "wrap" | "scroll" | "visible";

type ToolbarLook = { variant: ItemVariant; size: ToolbarSize };

const LookContext = React.createContext<ToolbarLook | null>(null);
// A toggle in a ToolbarToggleGroup takes its look from the group, which takes it from the bar.
const InToggleGroup = React.createContext(false);

/**
 * The variant and size of the toolbar around, for a control of your own that should follow them.
 * `null` outside a Toolbar.
 */
function useToolbarLook(): ToolbarLook | null {
  return React.useContext(LookContext);
}

// What the one `variant` of the bar is for each kind of control inside it.
const TOGGLE_VARIANT = { ghost: "default", outline: "soft", secondary: "soft" } as const;
const FIELD_LOOK = { ghost: "soft", outline: "outline", secondary: "soft" } as const;
// A Button and a Toggle have no outline look: in an outline bar they are filled.
const BUTTON_VARIANT = { ghost: "ghost", outline: "secondary", secondary: "secondary" } as const;
// A button with only an icon is the square of the same size.
const ICON_SIZE = { sm: "icon-sm", default: "icon", lg: "icon-lg" } as const;

// A control inside a bar with padding is round by the bar's corner minus the padding and the edge,
// so the two curves share one center. A bar with no box sets no variable and the control keeps its
// own corner. Written out in full, since Tailwind finds classes by reading the source.
const ITEM_RADIUS = "rounded-[var(--ok-bar-radius,var(--ok-radius-self,var(--ok-radius-control)))]";

const BAR = [
  "group/toolbar ok-text flex w-fit max-w-full gap-(--ok-toolbar-gap) rounded-(--ok-radius-surface) p-[calc(var(--ok-bar-pad)+var(--ok-bar-gutter,0px))] [--ok-edge:var(--border-strong,var(--border))]",
  "data-[orientation=horizontal]:items-center data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
  // A Select or a Combobox in the bar has the same inner corner as the buttons around it.
  "[&_[data-slot=select-field]]:rounded-[var(--ok-bar-radius,var(--ok-radius-control))]",
].join(" ");

// The bar's own box: the hairline of a container, a fill with no edge, or none. The padding is a variable
// so the controls can read it for their corner.
const SURFACE: Record<FieldVariant, string> = {
  outline:
    "border border-border bg-background [--ok-bar-pad:0.25rem] [--ok-bar-radius:max(0px,calc(var(--ok-radius-surface)-var(--ok-bar-pad)-1px))]",
  soft: "border border-transparent bg-secondary [--ok-bar-pad:0.25rem] [--ok-bar-radius:max(0px,calc(var(--ok-radius-surface)-var(--ok-bar-pad)-1px))]",
  bare: "border-0 bg-transparent [--ok-bar-pad:0px]",
};

// What happens when the controls do not fit: they wrap onto the next line, they scroll along the bar
// (with a little more room, so the focus ring is not cut), or they carry on past its end.
const OVERFLOW: Record<Overflow, string> = {
  wrap: "flex-wrap",
  scroll:
    "flex-nowrap overflow-auto overscroll-contain [scrollbar-width:thin] [--ok-bar-gutter:0.125rem]",
  visible: "flex-nowrap",
};

// A toolbar is named by itself: its role has no content to take a name from.
const warnWhenBarUnnamed = (bar: HTMLDivElement | null) => {
  if (!bar) return;
  const named = bar.hasAttribute("aria-label") || bar.hasAttribute("aria-labelledby");
  if (!named) warnOnce("toolbarNeedsLabel");
};

type ToolbarProps = Omit<React.ComponentProps<typeof ToolbarPrimitive>, "className" | "render"> & {
  className?: string;
  /** The look of the controls inside: flat (the default), with an edge, or with a light fill. */
  variant?: ItemVariant;
  /** The size of the controls inside. */
  size?: ToolbarSize;
  /** The bar's own box: `outline`, `soft` (the default) with a fill, or `bare` with none. */
  surface?: FieldVariant;
  /** What happens when the controls do not fit the width: `wrap` (the default), `scroll` or `visible`. */
  overflow?: Overflow;
  /** The space between controls, in steps of 0.25rem. */
  spacing?: number;
  /** Fills the width of its container. Push controls to the end with `ms-auto` on the first of them. */
  fullWidth?: boolean;
};

/**
 * A bar of controls with one tab stop and the arrow keys between them (swapped in RTL). Tab enters
 * on the first enabled control and comes back to the one focused last; Home and End jump to the
 * ends; `loop` wraps at the ends. `orientation="vertical"` moves with Up and Down. A disabled
 * control stays reachable with `aria-disabled`. Name it with `aria-label`: it has no text to be
 * named by.
 */
function Toolbar({
  className,
  variant = "ghost",
  size = "default",
  surface: ownSurface,
  overflow = "wrap",
  spacing = 1,
  fullWidth = false,
  orientation = "horizontal",
  ref,
  style,
  ...props
}: ToolbarProps) {
  const { variant: surface } = useFieldLook({ variant: ownSurface });
  const composed = useComposedRefs(ref, warnWhenBarUnnamed);
  const look = React.useMemo(() => ({ variant, size }), [variant, size]);
  const gap = { "--ok-toolbar-gap": `calc(var(--spacing, 0.25rem) * ${spacing})` };

  return (
    <LookContext.Provider value={look}>
      <ToolbarPrimitive
        ref={composed}
        orientation={orientation}
        data-variant={variant}
        data-size={size}
        style={(state) => ({
          ...(gap as React.CSSProperties),
          ...(typeof style === "function" ? style(state) : style),
        })}
        className={cn(BAR, SURFACE[surface], OVERFLOW[overflow], fullWidth && "w-full", className)}
        {...props}
      />
    </LookContext.Provider>
  );
}

type ToolbarButtonProps = Omit<
  React.ComponentProps<typeof ToolbarButtonPrimitive>,
  "className" | "render" | "children"
> &
  Pick<ButtonProps, "variant" | "size" | "ripple" | "agentConfirm" | "children"> & {
    className?: string;
    /** Square, for an icon with no text, in the size of the toolbar. Give it an `aria-label`. */
    icon?: boolean;
    /**
     * A component to render the item as, such as `<MenuTrigger />`. It gets the look of a Button
     * unless `plain` is set.
     */
    render?: React.ReactElement;
    /** Keeps the element in `render` as it is, with no Button look: a `SelectTrigger`, a `Toggle`. */
    plain?: boolean;
  };

/**
 * A Button in the toolbar. It takes `variant` and `size` from the bar, and `icon` makes it the square
 * of that size. Pass a trigger to `render` (`<MenuTrigger />`) to make a menu button of it.
 */
function ToolbarButton({
  variant,
  size,
  icon = false,
  plain = false,
  ripple,
  agentConfirm,
  className,
  render,
  children,
  ...props
}: ToolbarButtonProps) {
  const look = useToolbarLook();
  const barSize = look?.size ?? "default";
  const button = (
    <Button
      variant={variant ?? (look ? BUTTON_VARIANT[look.variant] : "ghost")}
      size={size ?? (icon ? ICON_SIZE[barSize] : barSize)}
      ripple={ripple}
      agentConfirm={agentConfirm}
      className={cn(ITEM_RADIUS, className)}
    />
  );
  // The element passed in `render` is the part, and the Button its look: a trigger that renders a
  // Button, as a menu's or a popover's does.
  const element = plain
    ? render
    : render
      ? React.cloneElement(render, {
          render: (render.props as { render?: React.ReactElement }).render ?? button,
        } as Record<string, unknown>)
      : button;
  return (
    <ToolbarButtonPrimitive render={element} className={plain ? className : undefined} {...props}>
      {children}
    </ToolbarButtonPrimitive>
  );
}

type ToolbarLinkProps = Omit<
  React.ComponentProps<typeof ToolbarLinkPrimitive>,
  "className" | "render"
> &
  Pick<ButtonProps, "variant" | "size"> & {
    className?: string;
    /** The element to render, `<a />` by default: pass a router link. */
    render?: React.ReactElement;
  };

/**
 * A link in the toolbar, drawn as a Button, with the arrow keys and the tab stop of the bar. It
 * takes `variant` and `size` from the bar, or `variant="link"` for plain underlined text.
 */
function ToolbarLink({ variant, size, className, render, ...props }: ToolbarLinkProps) {
  const look = useToolbarLook();
  const shown = variant ?? (look ? BUTTON_VARIANT[look.variant] : "ghost");
  return (
    <ToolbarLinkPrimitive
      render={
        <Button
          variant={shown}
          size={size ?? look?.size ?? "default"}
          // A link is underlined by the browser; it is a button here, unless it asks to be a link.
          className={cn(shown !== "link" && "no-underline", ITEM_RADIUS, className)}
          render={render ?? <a />}
        />
      }
      {...props}
    />
  );
}

type ToolbarInputProps = Omit<
  React.ComponentProps<typeof ToolbarInputPrimitive>,
  "className" | "render" | "size"
> &
  Pick<InputProps, "size"> & {
    className?: string;
    /** The look of the field. By default it follows the bar's `variant`. */
    variant?: FieldVariant;
    /**
     * A field of your own to render as, such as `<NumberInputControl />`. It is used as it is: the
     * class names, size and look are yours.
     */
    render?: React.ReactElement;
  };

/**
 * A text field in the toolbar. The arrow keys move its caret and leave it only at the edge they
 * point to, so typing is never in the way of navigation. It takes its size from the bar.
 */
function ToolbarInput({ variant, size, className, render, ...props }: ToolbarInputProps) {
  const look = useToolbarLook();
  const field = render ?? (
    <Input
      variant={variant ?? FIELD_LOOK[look?.variant ?? "ghost"]}
      size={size ?? look?.size ?? "default"}
      className={cn(ITEM_RADIUS, "w-48 data-disabled:opacity-50", className)}
    />
  );
  return (
    <ToolbarInputPrimitive
      render={field}
      {...(render ? { className } : {})}
      {...(props as Record<string, unknown>)}
    />
  );
}

// A group is a row (or a column) of its own, with the bar's spacing unless it is told another. At
// `spacing={0}` it is joined: one bar of controls that keep the rounding of the outer corners only
// and share one edge, written with the flow so it reads the same in both directions.
const GROUP = [
  "gap-(--ok-toolbar-gap) group/toolbar-group flex shrink-0 data-[orientation=horizontal]:items-center data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
  "*:focus-visible:relative *:focus-visible:z-10",
  "data-joined:data-[orientation=horizontal]:[&>*:not(:last-child)]:rounded-e-none",
  "data-joined:data-[orientation=horizontal]:[&>*:not(:first-child)]:rounded-s-none",
  "data-joined:data-[orientation=horizontal]:[&>*:not(:first-child)]:border-s-0",
  "data-joined:data-[orientation=vertical]:[&>*:not(:last-child)]:rounded-b-none",
  "data-joined:data-[orientation=vertical]:[&>*:not(:first-child)]:rounded-t-none",
  "data-joined:data-[orientation=vertical]:[&>*:not(:first-child)]:border-t-0",
].join(" ");

type ToolbarGroupProps = Omit<React.ComponentProps<typeof ToolbarGroupPrimitive>, "className"> & {
  className?: string;
  /** The space between its controls in steps of 0.25rem. `0` joins them into one bar. */
  spacing?: number;
};

/**
 * Related controls, named by `aria-label`. `disabled` disables all of them together, and they stay
 * focusable with `aria-disabled`. With `spacing={0}` they are joined.
 */
function ToolbarGroup({ className, spacing, style, ...props }: ToolbarGroupProps) {
  const own =
    spacing === undefined
      ? undefined
      : { "--ok-toolbar-gap": `calc(var(--spacing, 0.25rem) * ${spacing})` };
  return (
    <ToolbarGroupPrimitive
      data-joined={spacing === 0 ? "" : undefined}
      style={(state) => ({
        ...(own as React.CSSProperties | undefined),
        ...(typeof style === "function" ? style(state) : style),
      })}
      className={cn(GROUP, className)}
      {...props}
    />
  );
}

// One line, the border token like a Separator, and it runs across the bar: vertical in a row,
// horizontal in a column. It leaves a little air on both sides of the line.
const SEPARATOR = [
  "shrink-0 self-stretch bg-border forced-colors:bg-[CanvasText]",
  "data-[orientation=vertical]:my-1 data-[orientation=vertical]:w-px data-[orientation=vertical]:mx-0.5",
  "data-[orientation=horizontal]:mx-1 data-[orientation=horizontal]:my-0.5 data-[orientation=horizontal]:h-px",
].join(" ");

type ToolbarSeparatorProps = Omit<
  React.ComponentProps<typeof ToolbarSeparatorPrimitive>,
  "className"
> & { className?: string };

/** A line between sets of controls. It is announced as a separator, with its orientation. */
function ToolbarSeparator({ className, ...props }: ToolbarSeparatorProps) {
  return <ToolbarSeparatorPrimitive className={cn(SEPARATOR, className)} {...props} />;
}

type ToolbarToggleProps = ToggleProps;

/**
 * A Toggle for the toolbar. On its own it takes `variant` and `size` from the bar; in a
 * `ToolbarToggleGroup` it takes them from the group. It is one item of the bar and never presses
 * itself when focus moves onto it.
 */
function ToolbarToggle({ variant, size, className, ...props }: ToolbarToggleProps) {
  const look = useToolbarLook();
  const grouped = React.useContext(InToggleGroup);
  const own = !grouped && look;
  return (
    <Toggle
      variant={variant ?? (own ? TOGGLE_VARIANT[own.variant] : undefined)}
      size={size ?? (own ? own.size : undefined)}
      className={cn(ITEM_RADIUS, className)}
      {...props}
    />
  );
}

/** A `ToolbarToggle` for a `ToolbarToggleGroup`: it needs a `value`. */
function ToolbarToggleItem(props: ToolbarToggleProps & { value: string }) {
  return <ToolbarToggle {...props} />;
}

/**
 * A `ToggleGroup` for the toolbar. The group joins the bar's navigation, so it adds no tab stop of
 * its own: the arrow keys move through its toggles and on to the next control. It takes `variant`
 * and `size` from the bar, and `spacing={0}` joins its toggles.
 */
function ToolbarToggleGroup<T extends string = string>({
  variant,
  size,
  className,
  ...props
}: ToggleGroupProps<T>) {
  const look = useToolbarLook();
  return (
    <InToggleGroup.Provider value>
      <ToggleGroup<T>
        variant={variant ?? (look ? TOGGLE_VARIANT[look.variant] : undefined)}
        size={size ?? look?.size}
        className={cn("shrink-0", className)}
        {...props}
      />
    </InToggleGroup.Provider>
  );
}

export {
  createToolbarController,
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarInput,
  ToolbarLink,
  ToolbarSeparator,
  ToolbarToggle,
  ToolbarToggleGroup,
  ToolbarToggleItem,
  useToolbarLook,
};
export type {
  ItemVariant as ToolbarVariant,
  Overflow as ToolbarOverflow,
  ToolbarButtonProps,
  ToolbarGroupProps,
  ToolbarInputProps,
  ToolbarLinkProps,
  ToolbarLook,
  ToolbarProps,
  ToolbarSeparatorProps,
  ToolbarSize,
  ToolbarToggleProps,
};
