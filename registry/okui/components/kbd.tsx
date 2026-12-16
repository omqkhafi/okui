// SPDX-License-Identifier: Apache-2.0
"use client";

import { ariaKeyshortcuts, useShortcutHint } from "@ui-sdk/react/shortcuts";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { Icon, type IconData } from "@/components/okui/icon";
import { useMessages } from "@/hooks/okui/use-messages";
import { ArrowDownIcon } from "@/lib/okui/icons/arrow-down";
import { ArrowUpIcon } from "@/lib/okui/icons/arrow-up";
import { CommandIcon } from "@/lib/okui/icons/command";
import { CornerDownLeftIcon } from "@/lib/okui/icons/corner-down-left";
import type { Messages } from "@/lib/okui/messages";
import { cn } from "@/lib/utils";

// Component tokens (rule 13). `--ok-kbd-height` is the height of a cap, and its least width. Each
// size takes it from the badge heights, so a cap beside a badge is as high as the badge of its size;
// `inherit` is as high as the text around it. Written once here, in full, so Tailwind finds each class.
const SIZE_TOKENS = {
  sm: "[--ok-kbd-height:var(--ok-badge-sm)]",
  md: "[--ok-kbd-height:var(--ok-badge-md)]",
  lg: "[--ok-kbd-height:var(--ok-badge-lg)]",
  inherit: "[--ok-kbd-height:1.6em]",
} as const;

// A key cap. Every cap is a `kbd`, and a combination is a `kbd` holding one `kbd` per key, which is
// how HTML marks up keys that are pressed together. A cap is a flat fill with no edge and no shadow;
// a cap that is down washes deeper (the press overlay) and sits a little smaller. High contrast mode,
// which drops fills, gets an edge back.
const kbdVariants = cva(
  [
    "inline-flex shrink-0 items-center justify-center align-baseline whitespace-nowrap select-none",
    "h-(--ok-kbd-height) min-w-(--ok-kbd-height) font-sans font-medium leading-none tabular-nums forced-colors:border",
    "transition-[scale,background-color] duration-(--ok-dur-press) ease-(--ok-ease-out) motion-reduce:transition-none",
    "data-pressed:scale-(--ok-press-scale) data-pressed:bg-linear-to-b data-pressed:from-(--ok-press-overlay) data-pressed:to-(--ok-press-overlay)",
  ],
  {
    variants: {
      variant: {
        // A fill step of the text color, for a list, a menu or a paragraph.
        soft: "bg-(--ok-fill-2) text-foreground [--ok-press-overlay:var(--ok-press-quiet)]",
        // The inverted cap: the text color as the face.
        solid: "bg-foreground text-background",
        // No color of its own: the text color of the container, so a cap reads on a primary
        // button, a tooltip or a menu item whatever fill it has. The face is the hover wash of
        // that color, and the cap that is down is the press wash.
        inherit: "bg-linear-to-b from-(--ok-hover-overlay) to-(--ok-hover-overlay) text-inherit",
      },
      size: {
        sm: `${SIZE_TOKENS.sm} rounded-(--ok-radius-control-xs) px-1 text-2xs`,
        md: `${SIZE_TOKENS.md} rounded-(--ok-radius-control-sm) px-1.5 text-xs`,
        lg: `${SIZE_TOKENS.lg} rounded-(--ok-radius-control) px-2 text-sm`,
        // Scales with the text around it, so one cap suits a button, a menu and a paragraph. The
        // em has no token: it is the one thing a cap of this size takes from its surroundings.
        inherit: `${SIZE_TOKENS.inherit} rounded-(--ok-radius-control-xs) px-[0.4em] text-[0.8em]`,
      },
    },
    defaultVariants: { variant: "soft", size: "md" },
  },
);

const groupVariants = cva(
  "inline-flex shrink-0 items-center align-baseline whitespace-nowrap font-sans",
  {
    variants: {
      size: { sm: "gap-0.5", md: "gap-1", lg: "gap-1.5", inherit: "gap-1" },
    },
    defaultVariants: { size: "md" },
  },
);

type KbdVariants = VariantProps<typeof kbdVariants>;
type KbdVariant = NonNullable<KbdVariants["variant"]>;
type KbdSize = NonNullable<KbdVariants["size"]>;
type KbdPlatform = "auto" | "mac" | "pc";
type ResolvedPlatform = "mac" | "pc";

// The legends OKUI draws with an icon. The icons point the same way in every direction of the page:
// a key cap is laid out like a keyboard, which does not turn around.
const LEGEND_ICON: Readonly<Record<string, IconData>> = {
  "⌘": CommandIcon,
  "↵": CornerDownLeftIcon,
  "↑": ArrowUpIcon,
  "↓": ArrowDownIcon,
};

// ── Keys ────────────────────────────────────────────────────────────────────

/** One key of a shortcut: the canonical name of the UI SDK, what is drawn, and what is said. */
type KbdKey = { id: string; legend: string; name: string };

const APPLE_LEGEND: Readonly<Record<string, string>> = {
  Meta: "⌘",
  Control: "⌃",
  Alt: "⌥",
  Shift: "⇧",
  Enter: "↵",
  Backspace: "⌫",
  Delete: "⌦",
  Tab: "⇥",
  PageUp: "⇞",
  PageDown: "⇟",
};

const PC_LEGEND: Readonly<Record<string, string>> = {
  Meta: "Win",
  Control: "Ctrl",
  Delete: "Del",
  PageUp: "PgUp",
  PageDown: "PgDn",
};

// Drawn the same on every platform. The arrows are characters, not shapes, so a page in
// RTL does not turn them around.
const SHARED_LEGEND: Readonly<Record<string, string>> = {
  Escape: "Esc",
  Capslock: "Caps",
  Plus: "+",
  ArrowUp: "↑",
  ArrowDown: "↓",
  ArrowLeft: "←",
  ArrowRight: "→",
};

// The order Apple writes modifiers in. The UI SDK formats a hint in the same order.
const APPLE_ORDER = ["Control", "Alt", "Shift", "Meta"];
const rank = (id: string) => {
  const at = APPLE_ORDER.indexOf(id);
  return at === -1 ? APPLE_ORDER.length : at;
};

function spokenName(id: string, platform: ResolvedPlatform, names: Messages["kbdKeys"]) {
  switch (id) {
    case "Meta":
      return platform === "mac" ? names.command : names.windows;
    case "Alt":
      return platform === "mac" ? names.option : names.alt;
    case "Control":
      return names.control;
    case "Shift":
      return names.shift;
    case "Enter":
      return names.enter;
    case "Escape":
      return names.escape;
    case "Tab":
      return names.tab;
    case "Space":
      return names.space;
    case "Backspace":
      return names.backspace;
    case "Delete":
      return names.delete;
    case "ArrowUp":
      return names.arrowUp;
    case "ArrowDown":
      return names.arrowDown;
    case "ArrowLeft":
      return names.arrowLeft;
    case "ArrowRight":
      return names.arrowRight;
    case "PageUp":
      return names.pageUp;
    case "PageDown":
      return names.pageDown;
    case "Home":
      return names.home;
    case "End":
      return names.end;
    case "Capslock":
      return names.capsLock;
    case "Plus":
      return names.plus;
    default:
      return id;
  }
}

/**
 * The steps of a shortcut, each a list of keys, drawn for one platform. `keys` is the syntax of the
 * UI SDK: names joined by `+`, `mod` for Command or Control, and a space between alternatives,
 * of which the first is drawn. `then` between two shortcuts makes a sequence: `"g then i"`. An
 * array is the keys of one shortcut. The names of keys are the SDK's own, so what is drawn is
 * what `useShortcut` listens for.
 */
function resolveKbdKeys(
  keys: string | readonly string[],
  platform: ResolvedPlatform,
  names: Messages["kbdKeys"],
): KbdKey[][] {
  const text = typeof keys === "string" ? keys : keys.join("+");
  return text
    .split(/\s+then\s+/i)
    .map((step) => step.trim().split(/\s+/)[0] ?? "")
    .filter((step) => step !== "")
    .map((step) => {
      const ids = ariaKeyshortcuts(step, platform === "mac")
        .split("+")
        .filter((id) => id !== "");
      const ordered = platform === "mac" ? [...ids].sort((a, b) => rank(a) - rank(b)) : ids;
      return ordered.map((id) => ({
        id,
        legend:
          (platform === "mac" ? APPLE_LEGEND[id] : PC_LEGEND[id]) ??
          SHARED_LEGEND[id] ??
          (id.length === 1 ? id.toUpperCase() : id),
        name: spokenName(id, platform, names),
      }));
    })
    .filter((step) => step.length > 0);
}

/**
 * The platform whose symbols a key cap draws: `"mac"` or `"pc"`. `"auto"` is the platform of the
 * reader. The server and the first client render agree, and the cap corrects itself after mount,
 * so a page does not mismatch on hydration. Menus and hints can share one choice through it.
 */
function useKbdPlatform(platform: KbdPlatform = "auto"): ResolvedPlatform {
  // `mod` is Command on Apple platforms and Control elsewhere, and it is never empty.
  const probe = useShortcutHint("mod");
  if (platform !== "auto") return platform;
  return probe.ariaKeyshortcuts === "Meta" ? "mac" : "pc";
}

// ── Group context ───────────────────────────────────────────────────────────

type GroupContext = {
  size?: KbdSize | undefined;
  variant?: KbdVariant | undefined;
  pressed?: boolean | undefined;
  /** The group says its name once, so a key inside it says nothing. */
  silent?: boolean | undefined;
};

const GroupContext = React.createContext<GroupContext>({});

// ── Parts ───────────────────────────────────────────────────────────────────

type KbdBaseProps = Omit<React.ComponentProps<"kbd">, "className"> &
  KbdVariants & {
    className?: string;
    /** Draws a cap that is down: its face washes deeper and it sits a little smaller. For a key that is held, or a click that runs the same action. */
    pressed?: boolean;
    /**
     * What a screen reader says. Without it a key says its own name ("Command Shift K") and free
     * text says itself. With it the caps are silent and this is read instead.
     */
    label?: string;
    /** Hides the cap from assistive technology, for one inside a control that already has the shortcut in its name or `aria-keyshortcuts`. */
    decorative?: boolean;
  };

type KbdProps = KbdBaseProps & {
  /**
   * A shortcut in the syntax of the UI SDK: `"mod+shift+k"`, drawn as one cap per key for the
   * platform of the reader. `"g then i"` draws a sequence. An array is one shortcut. Without
   * `keys`, the children are one cap of free text.
   */
  keys?: string | readonly string[];
  /** Between the caps of one shortcut: nothing, or a plus. */
  separator?: "none" | "plus";
  /** Which symbols to draw. `"auto"` is the reader's own platform. */
  platform?: KbdPlatform;
};

type CapProps = KbdBaseProps & { legend?: string; spoken?: string };

function Cap({
  className,
  variant,
  size,
  pressed,
  label,
  decorative,
  legend,
  spoken,
  children,
  "aria-hidden": ariaHidden,
  ...props
}: CapProps) {
  const group = React.useContext(GroupContext);
  const isPressed = pressed ?? group.pressed;
  const silent = label !== undefined || group.silent === true;
  const hidden = ariaHidden ?? (decorative ? true : undefined);
  // The keys OKUI has an icon for are drawn with it, in the cap's own size and stroke. A font has
  // no ↵, and draws it from another one, larger than the letters beside it.
  const drawn = legend === undefined ? undefined : LEGEND_ICON[legend];
  const face = drawn ? (
    <Icon icon={drawn} size="1.15em" flip="never" aria-hidden="true" />
  ) : (
    (legend ?? children)
  );
  return (
    <kbd
      data-slot="kbd"
      data-variant={variant ?? group.variant ?? "soft"}
      data-size={size ?? group.size ?? "md"}
      data-pressed={isPressed ? "" : undefined}
      aria-hidden={hidden}
      className={cn(
        kbdVariants({ variant: variant ?? group.variant, size: size ?? group.size }),
        className,
      )}
      {...props}
    >
      {silent || spoken !== undefined ? (
        <>
          <span aria-hidden="true" data-legend={drawn ? legend : undefined}>
            {face}
          </span>
          {label !== undefined ? (
            <span className="sr-only">{label}</span>
          ) : silent ? null : (
            <span className="sr-only">{spoken}</span>
          )}
        </>
      ) : (
        face
      )}
    </kbd>
  );
}

type KbdGroupProps = Omit<React.ComponentProps<"kbd">, "className"> & {
  className?: string;
  size?: KbdSize;
  variant?: KbdVariant;
  /** Every cap inside is down. */
  pressed?: boolean;
  /** Put between the caps: nothing, a plus, or the word for a sequence. */
  separator?: "none" | "plus" | "then";
  /** What a screen reader says for the whole group, in place of its caps. */
  label?: string;
  /** Hides the group from assistive technology. */
  decorative?: boolean;
};

/**
 * Several caps that are pressed together, or one after another with `separator="then"`. It is a
 * `kbd` that holds `kbd`s, always in the order of the keys as typed: a keyboard is laid out the
 * same in every language, and a `⌘K` that turned into `K⌘` would not match what is pressed. The
 * group sits in the line by the direction of the page.
 */
function KbdGroup({
  className,
  size,
  variant,
  pressed,
  separator = "none",
  label,
  decorative,
  children,
  "aria-hidden": ariaHidden,
  ...props
}: KbdGroupProps) {
  const messages = useMessages();
  const inherited = React.useContext(GroupContext);
  const context = React.useMemo<GroupContext>(
    () => ({
      size: size ?? inherited.size,
      variant: variant ?? inherited.variant,
      pressed: pressed ?? inherited.pressed,
      silent: label !== undefined || inherited.silent,
    }),
    [size, variant, pressed, label, inherited],
  );
  const items = React.Children.toArray(children);
  const joined: React.ReactNode[] = [];
  items.forEach((child, index) => {
    if (index > 0 && separator === "plus") {
      joined.push(
        <span
          key={`sep-${index}`}
          aria-hidden="true"
          data-slot="kbd-separator"
          className="opacity-70"
        >
          +
        </span>,
      );
    }
    if (index > 0 && separator === "then") {
      joined.push(
        <span
          key={`sep-${index}`}
          aria-hidden={context.silent ? true : undefined}
          data-slot="kbd-then"
          className="px-0.5 font-normal opacity-70"
        >
          {messages.kbdThen}
        </span>,
      );
    }
    joined.push(child);
  });
  return (
    <GroupContext.Provider value={context}>
      <kbd
        data-slot="kbd-group"
        dir="ltr"
        aria-hidden={ariaHidden ?? (decorative ? true : undefined)}
        className={cn(groupVariants({ size: size ?? inherited.size }), className)}
        {...props}
      >
        {joined}
        {label !== undefined ? <span className="sr-only">{label}</span> : null}
      </kbd>
    </GroupContext.Provider>
  );
}

// Only rendered when there are keys: a shortcut hint is never asked of an empty string.
function KbdKeys({
  keys,
  separator,
  platform,
  className,
  size,
  variant,
  pressed,
  label,
  decorative,
  ...props
}: KbdProps & { keys: string | readonly string[] }) {
  const messages = useMessages();
  const resolved = useKbdPlatform(platform);
  const steps = resolveKbdKeys(keys, resolved, messages.kbdKeys);
  const only = steps.length === 1 ? steps[0]! : undefined;
  if (only?.length === 1) {
    const key = only[0]!;
    return (
      <Cap
        className={className}
        size={size}
        variant={variant}
        pressed={pressed}
        label={label}
        decorative={decorative}
        legend={key.legend}
        spoken={key.name}
        {...props}
      />
    );
  }
  const caps = (step: KbdKey[], at: number) =>
    step.map((key, index) => (
      <Cap key={`${at}-${index}-${key.id}`} legend={key.legend} spoken={key.name} />
    ));
  return (
    <KbdGroup
      className={className}
      size={size ?? undefined}
      variant={variant ?? undefined}
      pressed={pressed}
      label={label}
      decorative={decorative}
      separator={only ? separator : "then"}
      {...props}
    >
      {only
        ? caps(only, 0)
        : steps.map((step, index) =>
            step.length === 1 ? (
              caps(step, index)
            ) : (
              <KbdGroup key={index} separator={separator}>
                {caps(step, index)}
              </KbdGroup>
            ),
          )}
    </KbdGroup>
  );
}

/**
 * One key cap, or a whole shortcut with `keys="mod+shift+k"`: a cap for each key, drawn for the
 * platform of the reader (⌘ on Apple, Ctrl elsewhere) with no mismatch on hydration. Without
 * `keys` the children are the legend of one cap, such as `Esc`. A cap is a `kbd`, and it is not
 * focusable and has no role: put it in the button, menu item or text it describes.
 */
function Kbd({ keys, separator = "none", platform, children, ...props }: KbdProps) {
  const text = typeof keys === "string" ? keys.trim() : keys?.join("");
  if (text) {
    return <KbdKeys keys={keys!} separator={separator} platform={platform} {...props} />;
  }
  return <Cap {...props}>{children}</Cap>;
}

export {
  Kbd,
  KbdGroup,
  kbdVariants,
  resolveKbdKeys,
  useKbdPlatform,
  type KbdGroupProps,
  type KbdKey,
  type KbdPlatform,
  type KbdProps,
  type KbdSize,
  type KbdVariant,
};
