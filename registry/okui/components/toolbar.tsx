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
import { useShortcutHint } from "@ui-sdk/react/shortcuts";
import * as React from "react";

import { Button, type ButtonProps } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { Input, type InputProps } from "@/components/okui/input";
import { Kbd } from "@/components/okui/kbd";
import {
  Toggle,
  ToggleGroup,
  type ToggleGroupProps,
  type ToggleProps,
} from "@/components/okui/toggle";
import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { useMessages } from "@/hooks/okui/use-messages";
import { flatVariant, type FieldVariant } from "@/hooks/okui/use-field-look";
import { CheckIcon } from "@/lib/okui/icons/check";
import { warnOnce } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

// A Toolbar is one tab stop with the arrow keys between its controls: buttons, links, toggles,
// menu and select triggers, and fields. UI SDK owns the keys, the roving focus and the ARIA; this
// file is the look, and what the controls inside take from the bar: a size and the corner that fits
// inside it. The controls are OKUI's own (Button, Toggle, Input), so a toolbar item is exactly one
// of them with the navigation added.
//
// A button or a link with a `label` is an icon that knows its name. In a bar with `expandLabels` the
// open one shows the name while its neighbors slide aside: the one pointed at or reached with the
// keyboard, else `defaultExpanded`. The widths are a grid track from 0fr to 1fr and the icon and
// word swaps are two layers in one cell, so CSS does all of it and the server draws it as it rests.

type ToolbarSize = "sm" | "default" | "lg";
type Surface = "soft" | "bare";
type Overflow = "wrap" | "scroll" | "visible";

type ToolbarLook = { size: ToolbarSize };

type BarState = ToolbarLook & {
  expands: boolean;
  /** The value of the item whose label shows. */
  open: string | null;
  setActive: (value: string | null) => void;
  announce: (text: string) => void;
  /** Records what kind of pointer pressed: a finger has no hover to read a label with. */
  setTouch: (touch: boolean) => void;
  isTouch: () => boolean;
  /** Records where the pointer is, and says where it was: `null` when it has just come in. */
  trackPointer: (x: number, y: number) => { x: number; y: number } | null;
};

const BarContext = React.createContext<BarState | null>(null);
// A toggle in a ToolbarToggleGroup takes its look from the group, which takes it from the bar.
const InToggleGroup = React.createContext(false);

/**
 * The size of the toolbar around, for a control of your own that should follow it. `null` outside a
 * Toolbar.
 */
function useToolbarLook(): ToolbarLook | null {
  return React.useContext(BarContext);
}

// A button with only an icon is the square of the same size, and a labelled one is that square with
// the word after it.
const ICON_SIZE = { sm: "icon-sm", default: "icon", lg: "icon-lg" } as const;
const ICON_BOX = {
  sm: "w-(--ok-control-sm)",
  default: "w-(--ok-control-md)",
  lg: "w-(--ok-control-lg)",
} as const;
const MIN_BOX = {
  sm: "min-w-(--ok-control-sm)",
  default: "min-w-(--ok-control-md)",
  lg: "min-w-(--ok-control-lg)",
} as const;
// The space after the word is the side padding of a Button of the same size.
const WORD = {
  sm: "pe-(--ok-control-sm-px)",
  default: "pe-(--ok-control-md-px)",
  lg: "pe-(--ok-control-lg-px)",
} as const;

// The open item is filled, so the word and the place you are at read together.
const OPEN = "data-expanded:bg-foreground/10";
const OPEN_DESTRUCTIVE = "data-expanded:bg-destructive/20";

// How long a confirmation stays.
const CONFIRM_MS = 1400;

// A control inside a bar with padding is round by the bar's corner minus the padding and the edge,
// so the two curves share one center. A bar with no box sets no variable and the control keeps its
// own corner. Written out in full, since Tailwind finds classes by reading the source.
const ITEM_RADIUS = "rounded-[var(--ok-bar-radius,var(--ok-radius-self,var(--ok-radius-control)))]";

const BAR = [
  "group/toolbar ok-text flex w-fit max-w-full gap-(--ok-toolbar-gap) rounded-(--ok-radius-surface) p-[calc(var(--ok-bar-pad)+var(--ok-bar-gutter,0px))]",
  "data-[orientation=horizontal]:items-center data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
  // A Select or a Combobox in the bar has the same inner corner as the buttons around it.
  "[&_[data-slot=select-field]]:rounded-[var(--ok-bar-radius,var(--ok-radius-control))]",
  // A toggle's off state is quiet on its own; in a bar it wears the ink of the buttons beside it,
  // or it would read as disabled, and its fill says that it is on.
  "[&_[data-slot=toggle]:not([data-pressed])]:text-foreground",
].join(" ");

// The bar's own box: a fill, or none. It has no edge; high contrast mode, which drops fills, gets
// one back. The padding is a variable so the controls can read it for their corner.
const SURFACE: Record<Surface, string> = {
  soft: "bg-secondary forced-colors:border [&_:is([data-slot=input],[data-slot=select-field])]:[--muted:var(--background)] [--ok-bar-pad:0.25rem] [--ok-bar-radius:max(0px,calc(var(--ok-radius-surface)-var(--ok-bar-pad)))]",
  bare: "bg-transparent [--ok-bar-pad:0px]",
};

// What happens when the controls do not fit: they wrap onto the next line, they scroll along the bar
// (with a little more room, so the focus ring is not cut), or they carry on past its end.
const OVERFLOW: Record<Overflow, string> = {
  wrap: "flex-wrap",
  scroll: "flex-nowrap overflow-auto overscroll-contain [--ok-bar-gutter:0.125rem]",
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
  /** The size of the controls inside. */
  size?: ToolbarSize;
  /** The bar's own box: `soft` (the default) with a fill, or `bare` with none. */
  surface?: Surface;
  /** What happens when the controls do not fit: `wrap` (the default), `scroll` or `visible`. */
  overflow?: Overflow;
  /** The space between controls, in steps of 0.25rem. */
  spacing?: number;
  /** Fills the width of its container. Push controls to the end with `ms-auto` on the first of them. */
  fullWidth?: boolean;
  /** Shows the `label` of one item at a time: the one pointed at or focused, else `defaultExpanded`. */
  expandLabels?: boolean;
  /** The `value` of the item whose label shows at rest. By default none. */
  defaultExpanded?: string | null;
  /** Called with the `value` of the open item, or `null`, whenever the open label changes. */
  onExpandedChange?: (value: string | null) => void;
};

/**
 * A bar of controls with one tab stop and the arrow keys between them (swapped in RTL). Tab enters
 * on the first enabled control and comes back to the one focused last; Home and End jump to the
 * ends; `loop` wraps at the ends. `orientation="vertical"` moves with Up and Down. A disabled
 * control stays reachable with `aria-disabled`. With `expandLabels`, icons show their names one at a
 * time. Name it with `aria-label`: it has no text to be named by.
 */
function Toolbar({
  className,
  size = "default",
  surface = "soft",
  overflow,
  spacing = 1,
  fullWidth = false,
  expandLabels = false,
  defaultExpanded = null,
  onExpandedChange,
  orientation = "horizontal",
  ref,
  style,
  children,
  onPointerLeave,
  onBlur,
  ...props
}: ToolbarProps) {
  const composed = useComposedRefs(ref, warnWhenBarUnnamed);
  const gap = { "--ok-toolbar-gap": `calc(var(--spacing, 0.25rem) * ${spacing})` };

  // What the pointer or the keyboard opened, over the one open at rest.
  const [active, setActive] = React.useState<string | null>(null);
  const shown = active ?? defaultExpanded;
  const touched = React.useRef(false);
  const lastPoint = React.useRef<{ x: number; y: number } | null>(null);

  const before = React.useRef(shown);
  React.useEffect(() => {
    if (before.current !== shown) onExpandedChange?.(shown);
    before.current = shown;
  }, [shown, onExpandedChange]);

  // A tap outside closes a label a finger opened.
  const root = React.useRef<HTMLDivElement>(null);
  const bar = useComposedRefs(composed, root);
  React.useEffect(() => {
    if (active === null || !touched.current) return;
    const away = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setActive(null);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [active]);

  // A confirmation is said once by the bar, and again on a repeat: each one is a new node.
  const [said, setSaid] = React.useState({ text: "", count: 0 });
  const announce = React.useCallback(
    (text: string) => setSaid((last) => ({ text, count: last.count + 1 })),
    [],
  );
  const setTouch = React.useCallback((touch: boolean) => {
    touched.current = touch;
  }, []);
  const isTouch = React.useCallback(() => touched.current, []);
  const trackPointer = React.useCallback((x: number, y: number) => {
    const last = lastPoint.current;
    lastPoint.current = { x, y };
    return last;
  }, []);

  const state = React.useMemo<BarState>(
    () => ({
      size,
      expands: expandLabels,
      open: shown,
      setActive,
      announce,
      setTouch,
      isTouch,
      trackPointer,
    }),
    [size, expandLabels, shown, announce, setTouch, isTouch, trackPointer],
  );

  const live = (
    <span aria-live="polite" className="sr-only">
      <span key={said.count}>{said.text}</span>
    </span>
  );

  return (
    <BarContext.Provider value={state}>
      <ToolbarPrimitive
        ref={bar}
        orientation={orientation}
        data-size={size}
        style={(current) => ({
          ...(gap as React.CSSProperties),
          ...(typeof style === "function" ? style(current) : style),
        })}
        className={cn(
          BAR,
          SURFACE[surface],
          // A label that opens must not push the last button onto a second line.
          OVERFLOW[overflow ?? (expandLabels ? "visible" : "wrap")],
          expandLabels && "data-[orientation=vertical]:items-start",
          fullWidth && "w-full",
          className,
        )}
        onPointerLeave={(event) => {
          onPointerLeave?.(event);
          lastPoint.current = null;
          // Focus keeps its own item open; only a pointer that opened one lets go of it.
          if (!touched.current) setActive(null);
        }}
        onBlur={(event) => {
          onBlur?.(event);
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setActive(null);
        }}
        {...props}
      >
        {typeof children === "function" ? (
          (current: unknown) => (
            <>
              {(children as (state: unknown) => React.ReactNode)(current)}
              {live}
            </>
          )
        ) : (
          <>
            {children}
            {live}
          </>
        )}
      </ToolbarPrimitive>
    </BarContext.Provider>
  );
}

type LabelProps = {
  /** The name of an icon item. A bar with `expandLabels` shows it while the item is the open one. */
  label?: string;
  /** Names the item for `defaultExpanded`; by default its `label`. */
  value?: string;
};

type ItemEvents = Pick<
  React.HTMLAttributes<HTMLElement>,
  "onPointerDown" | "onPointerMove" | "onFocus"
>;

// What makes a labelled item of an expanding bar the open one.
function useOpening(label: string | undefined, value: string | undefined, own: ItemEvents) {
  const bar = React.useContext(BarContext);
  const id = value ?? label;
  const expands = Boolean(label && bar?.expands);
  const open = expands && bar?.open === id;

  if (!bar || !expands || id === undefined) return { bar, id, expands, open, events: own };

  const events = {
    "data-expanded": open ? "" : undefined,
    onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
      own.onPointerDown?.(event);
      bar.setTouch(event.pointerType === "touch");
    },
    onPointerMove: (event: React.PointerEvent<HTMLElement>) => {
      own.onPointerMove?.(event);
      if (event.pointerType === "touch") return;
      const last = bar.trackPointer(event.clientX, event.clientY);
      // A button that slides under a pointer at rest is not a move toward it.
      if (last && last.x === event.clientX && last.y === event.clientY) return;
      if (!last) return bar.setActive(id);
      // Next to another button the pointer must be well inside this one: on the line between two,
      // the open one does not flip back and forth.
      const box = event.currentTarget.getBoundingClientRect();
      const inset = 4;
      const inside =
        event.clientX >= box.x + inset &&
        event.clientX <= box.x + box.width - inset &&
        event.clientY >= box.y + inset &&
        event.clientY <= box.y + box.height - inset;
      if (inside) bar.setActive(id);
    },
    onFocus: (event: React.FocusEvent<HTMLElement>) => {
      own.onFocus?.(event);
      // Only the keyboard opens a label by focus, so a click leaves none open behind.
      if (event.currentTarget.matches(":focus-visible")) {
        bar.setTouch(false);
        bar.setActive(id);
      }
    },
  };
  return { bar, id, expands, open, events };
}

// Two layers in one cell: the one shown, and the one gone small or gone past it.
const LAYER =
  "col-start-1 row-start-1 inline-flex items-center transition-[opacity,scale,translate] duration-(--ok-dur-swap-in) ease-(--ok-ease-out)";

// The inside of a labelled item: the icon, which a spinner or a check can take the place of, and the
// word in a track that opens from nothing. Both words are in the track, so it is as wide as the
// longer one and a confirmation never moves the buttons.
function Face({
  children,
  label,
  doneLabel,
  hint,
  size,
  expands,
  open,
  busy = false,
  done = false,
}: {
  children: React.ReactNode;
  label: string;
  doneLabel?: string;
  /** Key caps drawn after the label while it is open. */
  hint?: React.ReactNode;
  size: ToolbarSize;
  expands: boolean;
  open: boolean;
  busy?: boolean;
  done?: boolean;
}) {
  return (
    <span className="flex items-center">
      <span
        aria-hidden="true"
        data-slot="toolbar-icon"
        className={cn("grid shrink-0 place-items-center", ICON_BOX[size])}
      >
        <span className={cn(LAYER, (busy || done) && "scale-50 opacity-0")}>{children}</span>
        {doneLabel ? (
          <span className={cn(LAYER, done ? "ok-draw" : "scale-50 opacity-0")}>
            <Icon icon={CheckIcon} className="[--ok-draw-length:22]" />
          </span>
        ) : null}
        {busy ? <span className="ok-spinner col-start-1 row-start-1" /> : null}
      </span>
      {expands ? (
        <span
          aria-hidden="true"
          data-slot="toolbar-label"
          className={cn(
            "grid transition-[grid-template-columns,opacity] duration-(--ok-dur-menu) ease-(--ok-ease-out)",
            open ? "grid-cols-[1fr] opacity-100" : "grid-cols-[0fr] opacity-0",
          )}
        >
          <span className="min-w-0 overflow-hidden">
            <span className={cn("grid w-max whitespace-nowrap", WORD[size])}>
              <span className={cn(LAYER, done && "-translate-y-1.5 opacity-0")}>
                {label}
                {hint ? <span className="ms-2 inline-flex items-center">{hint}</span> : null}
              </span>
              {doneLabel ? (
                <span className={cn(LAYER, !done && "translate-y-1.5 opacity-0")}>{doneLabel}</span>
              ) : null}
            </span>
          </span>
        </span>
      ) : null}
    </span>
  );
}

// The box of a labelled item is as wide as what is inside it, and never narrower than its square.
const labelled = (size: ToolbarSize) => cn("w-auto justify-start gap-0", MIN_BOX[size]);

type ToolbarButtonProps = Omit<
  React.ComponentProps<typeof ToolbarButtonPrimitive>,
  "className" | "render" | "children" | "onClick" | "value"
> &
  Pick<ButtonProps, "variant" | "size" | "ripple" | "agentConfirm" | "children"> &
  LabelProps & {
    className?: string;
    /**
     * Runs on press. With a `label`, return a Promise to keep the button busy until it settles, and
     * `false`, or reject, to say it did not happen.
     */
    onClick?: (event: React.MouseEvent<HTMLButtonElement>) => unknown;
    /** After a press that happened the icon becomes a check and the label this word, such as "Archived". */
    doneLabel?: string;
    /**
     * The keys that do the same from elsewhere on the page, such as `"mod+k"`. They are drawn as key
     * caps after the label while it is open, for the reader's platform, and set `aria-keyshortcuts`.
     * It only tells: register the keys yourself, with `useShortcut`.
     */
    shortcut?: string;
    /** How long that confirmation stays, in milliseconds. */
    confirmDuration?: number;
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
 * A Button in the toolbar. It takes its `size` from the bar, and `icon` makes it the square of that
 * size. With a `label` its children are its icon: the label names it, a `doneLabel` confirms in
 * place, and a bar with `expandLabels` shows the word. Pass a trigger to `render`
 * (`<MenuTrigger />`) to make a menu button of it.
 */
function ToolbarButton({
  variant = "ghost",
  size,
  icon = false,
  plain = false,
  ripple,
  agentConfirm,
  className,
  render,
  children,
  label,
  value,
  doneLabel,
  shortcut,
  confirmDuration = CONFIRM_MS,
  onClick,
  onPointerDown,
  onPointerMove,
  onFocus,
  ...props
}: ToolbarButtonProps) {
  const look = useToolbarLook();
  const barSize = look?.size ?? "default";
  const own = { onPointerDown, onPointerMove, onFocus } as ItemEvents;
  const { bar, id, expands, open, events } = useOpening(label, value, own);
  const messages = useMessages();
  // A hint is never asked of an empty string, and a hook cannot be skipped.
  const keys = useShortcutHint(shortcut || "mod");
  // A Button marks its own destructive variant for agents. A `plain` element has no Button to do it.
  const confirmByPerson =
    plain && variant === "destructive" && agentConfirm !== false
      ? typeof agentConfirm === "string"
        ? agentConfirm
        : messages.confirmByPerson
      : undefined;
  const [busy, setBusy] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const hold = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(hold.current), []);

  const confirm = () => {
    if (!doneLabel) return;
    clearTimeout(hold.current);
    setDone(true);
    bar?.announce(doneLabel);
    hold.current = setTimeout(() => setDone(false), confirmDuration);
  };

  const press = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (!label) return onClick?.(event);
    if (busy) return event.preventDefault();
    if (expands && bar?.isTouch() && id !== undefined) {
      // A finger cannot read an icon's name first, so what cannot be undone takes two taps.
      if (variant === "destructive" && !open) {
        event.preventDefault();
        return bar.setActive(id);
      }
      bar.setActive(id);
    }
    const out = onClick?.(event);
    if (out && typeof (out as PromiseLike<unknown>).then === "function") {
      setBusy(true);
      (out as PromiseLike<unknown>).then(
        (result) => {
          setBusy(false);
          if (result !== false) confirm();
        },
        () => setBusy(false),
      );
    } else if (out !== false) {
      confirm();
    }
    return out;
  };

  const button = (
    <Button
      variant={variant}
      size={size ?? (icon || label ? ICON_SIZE[barSize] : barSize)}
      ripple={ripple}
      agentConfirm={agentConfirm}
      className={cn(
        ITEM_RADIUS,
        label && labelled(barSize),
        expands && (variant === "destructive" ? OPEN_DESTRUCTIVE : OPEN),
        className,
      )}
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
    <ToolbarButtonPrimitive
      render={element}
      className={plain ? className : undefined}
      aria-label={label}
      aria-keyshortcuts={shortcut ? keys.ariaKeyshortcuts : undefined}
      aria-busy={busy ? true : undefined}
      data-agent-confirm={confirmByPerson}
      onClick={press}
      {...(events as Record<string, unknown>)}
      {...props}
    >
      {label && !plain ? (
        <Face
          label={label}
          doneLabel={doneLabel}
          hint={shortcut ? <Kbd keys={shortcut} size="sm" variant="soft" decorative /> : undefined}
          size={barSize}
          expands={expands}
          open={open}
          busy={busy}
          done={done}
        >
          {children}
        </Face>
      ) : (
        children
      )}
    </ToolbarButtonPrimitive>
  );
}

type ToolbarLinkProps = Omit<
  React.ComponentProps<typeof ToolbarLinkPrimitive>,
  "className" | "render"
> &
  Pick<ButtonProps, "variant" | "size"> &
  LabelProps & {
    className?: string;
    /** The element to render, `<a />` by default: pass a router link. */
    render?: React.ReactElement;
  };

/**
 * A link in the toolbar, drawn as a Button, with the arrow keys and the tab stop of the bar. It takes
 * `size` from the bar, or `variant="link"` for plain underlined text. With a `label` its children are
 * its icon, as on `ToolbarButton`.
 */
function ToolbarLink({
  variant = "ghost",
  size,
  className,
  render,
  children,
  label,
  value,
  onPointerDown,
  onPointerMove,
  onFocus,
  ...props
}: ToolbarLinkProps) {
  const look = useToolbarLook();
  const barSize = look?.size ?? "default";
  const own = { onPointerDown, onPointerMove, onFocus } as ItemEvents;
  const { expands, open, events } = useOpening(label, value, own);
  return (
    <ToolbarLinkPrimitive
      render={
        <Button
          variant={variant}
          size={size ?? (label ? ICON_SIZE[barSize] : barSize)}
          // A link is underlined by the browser; it is a button here, unless it asks to be a link.
          className={cn(
            variant !== "link" && "no-underline",
            ITEM_RADIUS,
            label && labelled(barSize),
            expands && OPEN,
            className,
          )}
          render={render ?? <a />}
        />
      }
      aria-label={label}
      {...(events as Record<string, unknown>)}
      {...props}
    >
      {label ? (
        <Face label={label} size={barSize} expands={expands} open={open}>
          {children as React.ReactNode}
        </Face>
      ) : (
        children
      )}
    </ToolbarLinkPrimitive>
  );
}

type ToolbarInputProps = Omit<
  React.ComponentProps<typeof ToolbarInputPrimitive>,
  "className" | "render" | "size"
> &
  Pick<InputProps, "size"> & {
    className?: string;
    /** The look of the field, `soft` by default. */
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
      variant={flatVariant(variant ?? "soft")}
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
// `spacing={0}` it is joined: controls that touch and keep the rounding of the outer corners only,
// written with the flow so it reads the same in both directions.
const GROUP = [
  "gap-(--ok-toolbar-gap) group/toolbar-group flex shrink-0 data-[orientation=horizontal]:items-center data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
  "*:focus-visible:relative *:focus-visible:z-10",
  "data-joined:data-[orientation=horizontal]:[&>*:not(:last-child)]:rounded-e-none",
  "data-joined:data-[orientation=horizontal]:[&>*:not(:first-child)]:rounded-s-none",
  "data-joined:data-[orientation=vertical]:[&>*:not(:last-child)]:rounded-b-none",
  "data-joined:data-[orientation=vertical]:[&>*:not(:first-child)]:rounded-t-none",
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
 * A Toggle for the toolbar. On its own it takes `size` from the bar; in a `ToolbarToggleGroup` it
 * takes it from the group. It is one item of the bar and never presses
 * itself when focus moves onto it.
 */
function ToolbarToggle({ variant, size, className, ...props }: ToolbarToggleProps) {
  const look = useToolbarLook();
  const grouped = React.useContext(InToggleGroup);
  const own = !grouped && look;
  return (
    <Toggle
      variant={variant}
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
 * its own: the arrow keys move through its toggles and on to the next control. It takes `size`
 * from the bar, and `spacing={0}` joins its toggles.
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
        variant={variant}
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
  Overflow as ToolbarOverflow,
  ToolbarButtonProps,
  ToolbarGroupProps,
  ToolbarInputProps,
  ToolbarLinkProps,
  ToolbarLook,
  ToolbarProps,
  ToolbarSeparatorProps,
  ToolbarSize,
  Surface as ToolbarSurface,
  ToolbarToggleProps,
};
