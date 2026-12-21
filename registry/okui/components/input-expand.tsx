// SPDX-License-Identifier: Apache-2.0
"use client";

import { useShortcut, useShortcutHint } from "@ui-sdk/react/shortcuts";
import { LazyMotion, MotionConfig, domAnimation, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { useFieldLook, type FieldVariant } from "@/hooks/okui/use-field-look";
import { useMessages } from "@/hooks/okui/use-messages";
import { controlSize, FIELD_BOX, fieldFocus, type ControlSize } from "@/lib/okui/control";
import { useFeedback } from "@/lib/okui/feedback";
import { EditIcon } from "@/lib/okui/icons/edit";
import { LinkIcon } from "@/lib/okui/icons/link";
import { LockIcon } from "@/lib/okui/icons/lock";
import { MailIcon } from "@/lib/okui/icons/mail";
import { SearchIcon } from "@/lib/okui/icons/search";
import { TextIcon } from "@/lib/okui/icons/text";
import type { FieldSize } from "@/lib/okui/inset";
import { SPRING_PANEL } from "@/lib/okui/motion";
import { cn } from "@/lib/utils";

/** Where the closed button sits, and which way the field grows from it. `auto` picks from the room around it. */
export type ExpandFrom = "auto" | "start" | "center" | "end";

/** The side `auto` resolved to, or the side that was asked for. */
type ExpandSide = "start" | "center" | "end";

/** Why the field opened or folded. */
export type ExpandReason =
  | "press"
  | "focus"
  | "shortcut"
  | "escape"
  | "blur"
  | "select"
  | "imperative";

type ExpandingHandle = {
  /** Folds the field, for a result that was chosen. */
  collapse: (reason: ExpandReason) => void;
};

const ExpandingHandleContext = React.createContext<ExpandingHandle | null>(null);

/** The expanding field around this one, if it is inside one. */
export function useExpandingHandle() {
  return React.useContext(ExpandingHandleContext);
}

/** The kind of field the closed button stands for, which picks the default icon. */
export type ExpandingKind = "text" | "email" | "search" | "url" | "password" | "textarea";

/**
 * Options of `ExpandingInput`: a button that opens in place into the field it wraps.
 */
export type ExpandingProps = {
  /**
   * Where the closed button sits. The field grows away from it: toward the end for `start`, both
   * ways for `center`, toward the start for `end`. `auto` by default: both ways when there is room,
   * and toward the open side when the button is near an edge. The start and the end swap when the
   * page runs the other way.
   */
  expandFrom?: ExpandFrom;
  /**
   * How wide the closed button is. A number is pixels. Without it the button is a square, as high as
   * the control.
   */
  collapsedWidth?: number | string;
  /** How wide the open field grows, never past the room it has. A number is pixels. 320 by default. */
  expandedWidth?: number | string;
  /**
   * Fills the container: the root takes the whole row and the open field is as wide as it. The
   * button sits at `expandFrom` in it.
   */
  fill?: boolean;
  /**
   * `true` (default): the field grows over what is next to it, so nothing moves. `false`: the root
   * itself grows in the flow, and the neighbors make room.
   */
  overlay?: boolean;
  /** Folds back when the focus leaves the field. On by default. */
  collapseOnBlur?: boolean;
  /** Stays open while the field has text, after the focus has moved on. On by default. */
  keepOpenWhenFilled?: boolean;
  /**
   * What opens it: a press on the button (default), or the button getting keyboard focus. With
   * `"focus"` the field takes the focus on, so a Tab press into it opens it.
   */
  openOn?: "press" | "focus";
  /** Whether the field is open. Pass it to control it. */
  expanded?: boolean;
  defaultExpanded?: boolean;
  /** Called when the field opens or folds, and why. */
  onExpandedChange?: (expanded: boolean, reason: ExpandReason) => void;
};

const BUTTON: Record<
  FieldSize,
  "icon-xs" | "icon-sm" | "icon" | "icon-lg" | "icon-xl" | "icon-2xl"
> = {
  xs: "icon-xs",
  sm: "icon-sm",
  default: "icon",
  lg: "icon-lg",
  xl: "icon-xl",
  "2xl": "icon-2xl",
};

const BUNDLE: Record<FieldSize, ControlSize> = {
  xs: "xs",
  sm: "sm",
  default: "md",
  lg: "lg",
  xl: "xl",
  "2xl": "2xl",
};

const KIND_ICON: Record<ExpandingKind, typeof SearchIcon> = {
  text: EditIcon,
  email: MailIcon,
  search: SearchIcon,
  url: LinkIcon,
  password: LockIcon,
  textarea: TextIcon,
};

function cssWidth(value: number | string) {
  return typeof value === "number" ? `${value}px` : value;
}

/** Pixels for a width the measurer can compare. A string that is not pixels falls back. */
function widthPx(value: number | string, fallback: number) {
  if (typeof value === "number") return value;
  if (value.endsWith("px")) {
    const n = Number.parseFloat(value);
    if (Number.isFinite(n)) return n;
  }
  return fallback;
}

type ClipBox = { x: number; y: number; w: number; h: number };

/** The viewport, cut down by every ancestor that clips. */
function clipBox(node: HTMLElement): ClipBox {
  let x = 0;
  let y = 0;
  let w = window.innerWidth;
  let h = window.innerHeight;
  let parent = node.parentElement;
  while (parent) {
    const style = getComputedStyle(parent);
    if (/(auto|scroll|hidden|clip)/.test(`${style.overflowX}${style.overflowY}`)) {
      const box = parent.getBoundingClientRect();
      const nextX = Math.max(x, box.x);
      const nextY = Math.max(y, box.y);
      const nextW = Math.min(x + w, box.x + box.width) - nextX;
      const nextH = Math.min(y + h, box.y + box.height) - nextY;
      x = nextX;
      y = nextY;
      w = Math.max(0, nextW);
      h = Math.max(0, nextH);
    }
    parent = parent.parentElement;
  }
  return { x, y, w, h };
}

const EDGE_PAD = 8;

/**
 * `auto`: both ways when each side can take half the growth, otherwise toward the side with more
 * room. With `fill` the root is the row, so the button sits at the end the row is near.
 */
function chooseSide(node: HTMLElement, closed: number, open: number, fill: boolean): ExpandSide {
  const rtl = getComputedStyle(node).direction === "rtl";
  const box = node.getBoundingClientRect();
  const clip = clipBox(node);
  const roomStart = (rtl ? clip.x + clip.w - (box.x + box.width) : box.x - clip.x) - EDGE_PAD;
  const roomEnd = (rtl ? box.x - clip.x : clip.x + clip.w - (box.x + box.width)) - EDGE_PAD;
  if (fill) {
    if (roomEnd < closed && roomStart > roomEnd + closed) return "end";
    if (roomStart < closed && roomEnd > roomStart + closed) return "start";
    return "center";
  }
  const half = Math.max(0, open - closed) / 2;
  if (roomStart >= half && roomEnd >= half) return "center";
  return roomEnd >= roomStart ? "start" : "end";
}

function fieldOf(root: HTMLElement | null) {
  return root?.querySelector("input, textarea") as HTMLInputElement | HTMLTextAreaElement | null;
}

function listHolds(node: EventTarget | null) {
  return node instanceof Element && Boolean(node.closest("[role=listbox], [data-slot=popup]"));
}

function Hint({ shortcut }: { shortcut: string }) {
  const hint = useShortcutHint(shortcut);
  return (
    <kbd
      aria-hidden
      dir="ltr"
      className="ms-auto inline-flex h-5 items-center rounded-(--ok-radius-control-xs) bg-(--ok-fill-2) px-1.5 font-sans text-2xs leading-none text-muted-foreground"
    >
      {hint.text}
    </kbd>
  );
}

/** Props of the frame that folds a field into a button. */
export type ExpandingFrameProps = ExpandingProps & {
  kind: ExpandingKind;
  /** The closed button's icon. The kind's own icon unless you give one. */
  icon?: React.ReactNode;
  /** The name of the button and of the field. */
  label: string;
  size?: FieldSize;
  variant?: FieldVariant;
  focusRing?: boolean;
  focusLine?: boolean;
  disabled?: boolean;
  shortcut?: string;
  className?: string;
  children: React.ReactNode;
};

/**
 * A button that opens into a field in the place it stands, and folds back when you are done. The
 * field inside is the real Input, EmailInput, SearchInput, UrlInput, PasswordField or Textarea, so
 * every option of that field still works. Prefer `ExpandingInput`, which reads the field and wraps it.
 */
export function ExpandingFrame({
  kind,
  icon,
  label,
  size = "default",
  variant: ownVariant,
  focusRing: ownRing,
  focusLine = false,
  disabled = false,
  shortcut,
  className,
  expandFrom = "auto",
  collapsedWidth,
  expandedWidth = 320,
  fill = false,
  overlay = true,
  collapseOnBlur = true,
  keepOpenWhenFilled = true,
  openOn = "press",
  expanded: expandedProp,
  defaultExpanded = false,
  onExpandedChange,
  children,
}: ExpandingFrameProps) {
  const { variant, focusRing } = useFieldLook({ variant: ownVariant, focusRing: ownRing });
  const messages = useMessages();
  const reduced = useReducedMotion();
  const emit = useFeedback();
  const named = label || (kind === "search" ? messages.search : "");
  const hint = useShortcutHint(shortcut ?? "");
  const [ownOpen, setOwnOpen] = React.useState(defaultExpanded);
  const open = (expandedProp ?? ownOpen) && !disabled;
  const root = React.useRef<HTMLDivElement>(null);
  const button = React.useRef<HTMLButtonElement>(null);
  const closedPx = React.useRef(0);
  const [autoSide, setAutoSide] = React.useState<ExpandSide>("center");
  const side: ExpandSide = expandFrom === "auto" ? autoSide : expandFrom;
  const focusing = React.useRef<"field" | "button" | null>(null);
  const quiet = React.useRef(false);
  const height = controlSize(BUNDLE[size]).height;
  const token = `var(--ok-control-${BUNDLE[size]})`;
  const closedWidth = collapsedWidth ?? token;
  const openWidth = fill ? "100%" : expandedWidth;
  const closedCss = cssWidth(closedWidth);
  const openCss = cssWidth(openWidth);
  const glyph = icon ?? <Icon icon={KIND_ICON[kind]} />;
  const search = kind === "search";
  const wide = collapsedWidth !== undefined;

  const change = React.useCallback(
    (next: boolean, reason: ExpandReason) => {
      if (next === open) return;
      if (reason === "press" || reason === "focus" || reason === "shortcut") {
        focusing.current = "field";
      } else if (reason === "escape" || reason === "select") {
        focusing.current = "button";
      }
      if (expandedProp === undefined) setOwnOpen(next);
      onExpandedChange?.(next, reason);
      if (reason === "press" || reason === "shortcut" || reason === "escape")
        emit(next ? "open" : "close", { source: reason === "press" ? "pointer" : "keyboard" });
    },
    [open, expandedProp, onExpandedChange, emit],
  );

  React.useLayoutEffect(() => {
    const goal = focusing.current;
    if (goal === null) return;
    if (goal === "field" && open) fieldOf(root.current)?.focus();
    if (goal === "button" && !open) {
      quiet.current = true;
      button.current?.focus();
      quiet.current = false;
    }
    focusing.current = null;
  }, [open]);

  React.useLayoutEffect(() => {
    if (expandFrom !== "auto") return;
    const node = root.current;
    if (!node) return;
    const measure = () => {
      // In the flow the open root is the wide field, so keep the side chosen while it was closed.
      if (open && !overlay && closedPx.current) return;
      if (!open || overlay)
        closedPx.current = fill ? closedPx.current || node.offsetWidth : node.offsetWidth;
      const closed = closedPx.current || node.offsetWidth;
      const wide = fill ? node.offsetWidth : widthPx(expandedWidth, 320);
      setAutoSide((prev) => {
        const next = chooseSide(node, closed, wide, fill);
        return prev === next ? prev : next;
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [expandFrom, expandedWidth, fill, open, overlay]);

  useShortcut(
    shortcut ?? null,
    () => {
      if (disabled) return;
      if (open) fieldOf(root.current)?.focus();
      else change(true, "shortcut");
    },
    { description: named },
  );

  const handle = React.useMemo<ExpandingHandle>(
    () => ({ collapse: (reason) => change(false, reason) }),
    [change],
  );

  const collapse = (reason: ExpandReason) => change(false, reason);

  const leaves = (event: React.FocusEvent) => {
    if (!collapseOnBlur || !open) return;
    const next = event.relatedTarget;
    if (next && (root.current?.contains(next as Node) || listHolds(next))) return;
    if (typeof document !== "undefined" && !document.hasFocus()) return;
    const value = fieldOf(root.current)?.value ?? "";
    if (value !== "" && keepOpenWhenFilled) return;
    collapse("blur");
  };

  const positioned = fill
    ? cn(
        "relative flex w-full",
        side === "end" && "justify-end",
        side === "center" && "justify-center",
      )
    : overlay
      ? "relative inline-block align-middle"
      : "relative inline-flex align-middle";

  const textareaOpen = kind === "textarea" && open;
  // A one-line field stays the height of the control. A textarea keeps that width and grows down,
  // so the open box is pinned to the top and not to the bottom.
  const place =
    !fill && overlay
      ? cn(
          "absolute",
          textareaOpen ? "top-0" : "inset-y-0",
          "z-(--ok-z-sticky) max-w-(--ok-popup-max-width)",
          side === "start" && "start-0",
          side === "end" && "end-0",
          side === "center" && "start-0",
        )
      : "relative max-w-full";

  const centerShift =
    !fill && overlay && side === "center" && open
      ? `calc((${closedCss} - ${openCss}) / 2)`
      : undefined;

  return (
    <LazyMotion features={domAnimation}>
      <MotionConfig reducedMotion="user">
        <div
          ref={root}
          role={search ? "search" : undefined}
          aria-label={search ? named : undefined}
          data-slot="expanding-field"
          data-state={open ? "open" : "closed"}
          data-size={size}
          data-variant={variant}
          data-expand-from={expandFrom}
          data-expand-side={side}
          data-disabled={disabled ? "" : undefined}
          style={
            !fill && overlay
              ? ({
                  width: closedWidth,
                  height: token,
                } as React.CSSProperties)
              : undefined
          }
          className={cn(positioned, className)}
          onBlur={leaves}
          onKeyDown={(event) => {
            if (event.key !== "Escape" || event.nativeEvent.isComposing || !open) return;
            const field = fieldOf(root.current);
            if (field?.getAttribute("aria-expanded") === "true") return;
            event.preventDefault();
            event.stopPropagation();
            collapse("escape");
          }}
        >
          <m.div
            data-slot="expanding-field-box"
            data-state={open ? "open" : "closed"}
            data-variant={variant}
            initial={false}
            animate={{ width: open ? openWidth : closedWidth }}
            transition={reduced ? { duration: 0 } : SPRING_PANEL}
            style={centerShift ? { marginInlineStart: centerShift } : undefined}
            className={cn(
              textareaOpen ? undefined : height,
              place,
              open && !fill && overlay && variant !== "bare" && "bg-background",
            )}
          >
            <ExpandingHandleContext.Provider value={handle}>
              <div
                inert={!open}
                className={cn(
                  textareaOpen ? "w-full" : "size-full",
                  !open && "pointer-events-none absolute inset-0 opacity-0",
                )}
              >
                {children}
              </div>
            </ExpandingHandleContext.Provider>
            {!open ? (
              <Button
                ref={button}
                type="button"
                variant="ghost"
                size={BUTTON[size]}
                disabled={disabled}
                aria-label={named}
                aria-expanded={false}
                aria-keyshortcuts={shortcut ? hint.ariaKeyshortcuts : undefined}
                tabIndex={0}
                data-slot="expanding-field-trigger"
                className={cn(
                  FIELD_BOX[variant],
                  fieldFocus("self", variant, { focusRing, focusLine }),
                  "h-full w-full text-muted-foreground hover:text-foreground",
                  wide ? "justify-start gap-2 px-(--ok-control-md-px)" : "justify-center",
                )}
                onFocus={() => {
                  if (openOn === "focus" && !open && !quiet.current) change(true, "focus");
                }}
                onClick={() => change(true, "press")}
              >
                {glyph}
                {wide ? (
                  <span className="min-w-0 flex-1 truncate text-start text-sm font-normal">
                    {named}
                  </span>
                ) : null}
                {wide && shortcut ? <Hint shortcut={shortcut} /> : null}
              </Button>
            ) : null}
          </m.div>
        </div>
      </MotionConfig>
    </LazyMotion>
  );
}

type ExpandingChildProps = {
  "aria-label"?: string;
  placeholder?: string;
  type?: string;
  size?: FieldSize;
  variant?: FieldVariant;
  focusRing?: boolean;
  focusLine?: boolean;
  disabled?: boolean;
  shortcut?: string;
  icon?: React.ReactNode | false;
  fullWidth?: boolean;
  className?: string;
};

type Kinded = { expandKind?: ExpandingKind };

function kindOf(child: React.ReactElement, props: ExpandingChildProps): ExpandingKind {
  const marked = (child.type as Kinded).expandKind;
  if (marked) return marked;
  if (props.type === "email") return "email";
  if (props.type === "search") return "search";
  if (props.type === "url") return "url";
  if (props.type === "password") return "password";
  return "text";
}

/** Props of `ExpandingInput`. The field inside keeps its own props. */
export type ExpandingInputProps = ExpandingProps & {
  /** The field that folds into the button: Input, EmailInput, SearchInput, UrlInput, PasswordField or Textarea. */
  children: React.ReactElement<ExpandingChildProps>;
  /** The name of the button and of the field. Taken from the field's `aria-label` or placeholder when omitted. */
  label?: string;
  /** The closed button's icon. The field's own icon unless you give one. */
  icon?: React.ReactNode;
  /** Overrides the kind read from the field. */
  kind?: ExpandingKind;
  /**
   * A key in the syntax of the UI SDK that opens the field from anywhere and puts the focus in it.
   * Taken from the field's own `shortcut` when omitted.
   */
  shortcut?: string;
  className?: string;
};

/**
 * Folds any field into a button that opens in place. Wrap the field; the expanding options sit
 * here, and the field keeps its own.
 *
 * ```tsx
 * <ExpandingInput>
 *   <Input aria-label="Name" />
 * </ExpandingInput>
 * ```
 */
export function ExpandingInput({
  children,
  label,
  icon,
  kind,
  shortcut,
  className,
  ...frame
}: ExpandingInputProps) {
  const child = React.Children.only(children);
  const props = child.props;
  const resolvedKind = kind ?? kindOf(child, props);
  const resolvedLabel = label || props["aria-label"] || props.placeholder || "";
  const resolvedIcon = icon ?? (props.icon === false ? undefined : props.icon);
  return (
    <ExpandingFrame
      kind={resolvedKind}
      icon={resolvedIcon}
      label={resolvedLabel}
      size={props.size}
      variant={props.variant}
      focusRing={props.focusRing}
      focusLine={props.focusLine}
      disabled={props.disabled}
      shortcut={shortcut ?? props.shortcut}
      className={className}
      {...frame}
    >
      {React.cloneElement(child, {
        fullWidth: true,
        shortcut: undefined,
        className: undefined,
      })}
    </ExpandingFrame>
  );
}
