// SPDX-License-Identifier: Apache-2.0
//
// Adapted from the shadcn/ui avatar component.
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

import {
  Avatar as AvatarPrimitive,
  AvatarFallback as AvatarFallbackPrimitive,
  AvatarImage as AvatarImagePrimitive,
} from "@ui-sdk/react/avatar";
import { Button as ButtonPrimitive } from "@ui-sdk/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import * as React from "react";

import { Icon } from "@/components/okui/icon";
import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { useMessages } from "@/hooks/okui/use-messages";
import { UserIcon } from "@/lib/okui/icons/user";
import { TONE } from "@/lib/okui/tone";
import { warnOnce } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------------------------
// Initials
// ---------------------------------------------------------------------------------------------

const ARABIC = /\p{Script=Arabic}/u;
// What a name is made of: a letter, a digit or an emoji. Punctuation between words is not.
const LETTER = /[\p{L}\p{N}\p{Extended_Pictographic}\p{Regional_Indicator}]/u;
// Tatweel and the marks of vocalization stretch or decorate a letter; they are not one.
const DECORATION = /[ـ\p{M}]/gu;
// The Arabic article, with the plain alif and with alif wasla.
const ARTICLE = /^[اٱ]ل/u;
// Joining two Arabic letters would draw them as one connected word; this keeps them apart.
const ZWNJ = "‌";

let segmenter: Intl.Segmenter | undefined;

/** The user-perceived characters of a text: an emoji with its modifiers, a letter with its marks. */
function graphemes(text: string): string[] {
  segmenter ??= new Intl.Segmenter(undefined, { granularity: "grapheme" });
  return Array.from(segmenter.segment(text), (part) => part.segment);
}

const lettersOf = (word: string) => graphemes(word).filter((grapheme) => LETTER.test(grapheme));

function arabicLetters(word: string) {
  const letters = lettersOf(word.replace(DECORATION, ""));
  // A leading "ال" is the article, not the start of the name. A word that is only the article
  // keeps it.
  return ARTICLE.test(letters.join("")) && letters.length > 2 ? letters.slice(2) : letters;
}

/**
 * The initials of a name: one or two letters, never a question mark.
 *
 * Latin: the first letters of the first and the last word, or the first two letters of a single
 * word, in upper case. Arabic: the first letters of the first and the last word, a leading "ال"
 * skipped, or one letter for a single word. Diacritics and tatweel are ignored, an emoji stays
 * whole, and an empty name gives an empty string. The script of the first word decides.
 */
export function getInitials(name: string | null | undefined): string {
  const words = (name ?? "").trim().split(/\s+/u);
  const kept = words.filter((word) => lettersOf(word).length > 0);
  const first = kept[0];
  if (!first) return "";
  const last = kept.length > 1 ? kept[kept.length - 1]! : undefined;

  if (ARABIC.test(first)) {
    const start = arabicLetters(first)[0] ?? "";
    const end = last ? (arabicLetters(last)[0] ?? "") : "";
    return start + end;
  }

  const head = lettersOf(first);
  const initials = last ? [head[0], lettersOf(last)[0]] : head.slice(0, 2);
  return initials.join("").toLocaleUpperCase();
}

// ---------------------------------------------------------------------------------------------
// Avatar
// ---------------------------------------------------------------------------------------------

// Class names are written out in full: Tailwind finds classes by reading the source. The size is
// one custom property, read by the box, the text, the glyph, the badge and the group's overlap.
const avatarVariants = cva(
  [
    "group/avatar relative isolate inline-flex size-(--ok-avatar-size) shrink-0 select-none items-center justify-center",
    "ok-text ok-focus-ring rounded-(--ok-radius-avatar) bg-muted text-foreground",
    // No edge is drawn; high contrast mode, which drops fills, gets one back.
    "forced-colors:border",
    "[a&,button&]:cursor-pointer",
  ],
  {
    variants: {
      size: {
        sm: "[--ok-avatar-size:var(--ok-avatar-sm)] text-2xs",
        default: "[--ok-avatar-size:var(--ok-avatar-md)] text-xs",
        lg: "[--ok-avatar-size:var(--ok-avatar-lg)] text-sm",
        xl: "[--ok-avatar-size:var(--ok-avatar-xl)] text-lg",
      },
      // Left out, the radius is the project's own `--ok-radius-avatar`.
      shape: {
        circle: "rounded-(--ok-radius-full)",
        rounded: "rounded-(--ok-radius-control)",
      },
    },
    defaultVariants: { size: "default" },
  },
);

type AvatarVariants = VariantProps<typeof avatarVariants>;
type Size = NonNullable<AvatarVariants["size"]>;
type Shape = NonNullable<AvatarVariants["shape"]>;

type AvatarContextValue = { name?: string };
const AvatarContext = React.createContext<AvatarContextValue>({});

// The size a group gives to the avatars that do not set their own.
type GroupContextValue = { size?: Size };
const GroupContext = React.createContext<GroupContextValue>({});

type AvatarProps = Omit<React.ComponentProps<typeof AvatarPrimitive>, "className"> & {
  className?: string;
  /** 24, 32, 40 or 56 px, from the `--ok-avatar-*` tokens. Left out, it follows the group, else 32. */
  size?: Size;
  /** `circle` is always fully round; `rounded` follows `--ok-radius-control`. Left out, `--ok-radius-avatar`. */
  shape?: Shape;
  /**
   * The full name of the person or the team. The fallback shows its initials and says the whole
   * name to assistive technology, and the image takes it as its `alt` unless it has its own.
   */
  name?: string;
};

// A name on a button or a link has to stay while the image loads: the image is hidden from
// assistive technology until it is there, and a delayed fallback is not there yet either.
function isInteractive(render: AvatarProps["render"], role: string | undefined) {
  if (role === "button" || role === "link") return true;
  return React.isValidElement(render) && (render.type === "button" || render.type === "a");
}

/**
 * A person or a team: an image with a fallback while it loads or when it fails. Compose
 * `AvatarImage` and `AvatarFallback` inside it; with no children it shows the fallback. Give it
 * the `name`, and render it as a button with `render={<button type="button" />}` when pressing
 * it does something.
 */
function Avatar({
  className,
  size,
  shape,
  name,
  render,
  children,
  "aria-label": ariaLabel,
  ...props
}: AvatarProps) {
  const group = React.useContext(GroupContext);
  const resolved = size ?? group.size ?? "default";
  const context = React.useMemo(() => ({ name }), [name]);
  const named = Boolean(ariaLabel || props["aria-labelledby"]);
  const label =
    ariaLabel ?? (name && !named && isInteractive(render, props.role) ? name : undefined);

  return (
    <AvatarContext.Provider value={context}>
      <AvatarPrimitive
        data-size={resolved}
        data-shape={shape}
        className={cn(avatarVariants({ size: resolved, shape }), className)}
        render={render}
        aria-label={label}
        // A span may not carry a name on its own (axe `aria-prohibited-attr`): a named avatar that is
        // not a button or a link is an image.
        role={label && !isInteractive(render, props.role) ? "img" : undefined}
        {...props}
      >
        {children ?? <AvatarFallback />}
      </AvatarPrimitive>
    </AvatarContext.Provider>
  );
}

type AvatarImageProps = Omit<React.ComponentProps<typeof AvatarImagePrimitive>, "className"> & {
  className?: string;
};

// The image is hidden by UI SDK until it has loaded, and shown by removing that. The opacity
// transition is the fade: it runs when the status becomes `loaded` after a load, and not for an
// image that is already there when the avatar first renders, which has nothing to change from.
// The avatar's own fill stays behind it, so the fade never leaves a hole.
const IMAGE =
  "aspect-square size-full rounded-[inherit] object-cover transition-opacity duration-(--ok-dur-base) ease-(--ok-ease-out) motion-reduce:transition-none";

/** The photo. `alt` falls back to the avatar's `name`; pass `alt=""` when a name beside it says it. */
function AvatarImage({ className, alt, ...props }: AvatarImageProps) {
  const { name } = React.useContext(AvatarContext);
  return (
    <AvatarImagePrimitive alt={alt ?? name ?? ""} className={cn(IMAGE, className)} {...props} />
  );
}

type AvatarFallbackProps = Omit<
  React.ComponentProps<typeof AvatarFallbackPrimitive>,
  "className"
> & {
  className?: string;
};

/**
 * What shows without an image. Children win. Without them it is the initials of the avatar's
 * `name` with the whole name as visually hidden text, so a screen reader reads the name and not
 * the letters; with no name it is the user glyph. `delay` waits that many milliseconds before it
 * shows, so a fast image does not flash it first.
 */
function AvatarFallback({ className, children, ...props }: AvatarFallbackProps) {
  const { name } = React.useContext(AvatarContext);
  const initials = getInitials(name);
  const shown = ARABIC.test(initials) ? graphemes(initials).join(ZWNJ) : initials;

  let content: AvatarFallbackProps["children"];
  if (typeof children === "function") {
    content = children;
  } else {
    // Whatever is seen is hidden from assistive technology next to a name, and the name is
    // visually hidden text: a screen reader reads who it is, not the letters.
    const custom = children !== undefined && children !== null;
    const seen = custom ? (
      <span aria-hidden="true">{children}</span>
    ) : initials ? (
      <span aria-hidden="true" data-slot="avatar-initials">
        {shown}
      </span>
    ) : (
      <Icon icon={UserIcon} className="size-1/2" />
    );
    content = (
      <>
        {custom && !name ? children : seen}
        {name ? <span className="sr-only">{name}</span> : null}
      </>
    );
  }

  return (
    <AvatarFallbackPrimitive
      className={cn(
        "flex size-full items-center justify-center rounded-[inherit] bg-muted font-medium text-foreground",
        className,
      )}
      {...props}
    >
      {content}
    </AvatarFallbackPrimitive>
  );
}

// ---------------------------------------------------------------------------------------------
// Badge
// ---------------------------------------------------------------------------------------------

type AvatarBadgeProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** What the dot says, as text: "Online", "Away". Without it the dot is only color and is hidden. */
  label?: string;
};

// The ring is in the color of what the avatar sits on: the page, or a Card, which sets the
// variable.
const RING = "ring-2 ring-[color:var(--ok-avatar-ring,var(--background))]";

/**
 * A small status dot at the bottom corner at the inline end, sized by the avatar. Color it with
 * a class such as `bg-warning`. `label` is its text alternative.
 */
function AvatarBadge({ className, label, ...props }: AvatarBadgeProps) {
  const named = Boolean(label || props["aria-label"] || props["aria-labelledby"]);
  React.useEffect(() => {
    if (!named) warnOnce("avatarBadgeNeedsLabel");
  }, [named]);

  return (
    <span
      data-slot="avatar-badge"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={named ? undefined : true}
      className={cn(
        "pointer-events-none absolute end-0 bottom-0 z-(--ok-z-raised) block size-2.5 rounded-full",
        TONE.success.fill,
        "group-data-[size=sm]/avatar:size-2 group-data-[size=lg]/avatar:size-3 group-data-[size=xl]/avatar:size-3.5",
        RING,
        className,
      )}
      {...props}
    />
  );
}

// ---------------------------------------------------------------------------------------------
// Group
// ---------------------------------------------------------------------------------------------

// The neighbors of the avatar under the pointer step aside, away from it, in the direction of
// the page: `--ok-dir` is 1 in LTR and -1 in RTL. Only a pointer that can
// hover, and only when motion is welcome. Before the hovered one move against the flow, after it
// with the flow.
const PARTING = [
  "motion-safe:[@media(hover:hover)]:[&>*:has(~*:hover)]:translate-x-[calc(var(--ok-dir)*var(--ok-avatar-part)*-1)]",
  "motion-safe:[@media(hover:hover)]:[&>*:hover~*]:translate-x-[calc(var(--ok-dir)*var(--ok-avatar-part))]",
].join(" ");

// An avatar that joins a group after it has mounted grows in from 0.6. The group marks itself
// once it is mounted, so the avatars that are there from the start do not play it on load.
const ENTERING = "data-mounted:motion-safe:*:starting:scale-60";

const groupVariants = cva(
  [
    "group/avatar-group flex w-fit items-center",
    "[--ok-avatar-overlap:calc(var(--ok-avatar-size)*0.25)] [--ok-avatar-part:calc(var(--ok-avatar-size)*0.125)]",
    "*:not-first:-ms-(--ok-avatar-overlap)",
    "*:ring-2 *:ring-[color:var(--ok-avatar-ring,var(--background))]",
    "*:transition-[translate,scale] *:duration-(--ok-dur-swap-in) *:ease-(--ok-ease-out)",
    PARTING,
    ENTERING,
  ],
  {
    variants: {
      size: {
        sm: "[--ok-avatar-size:var(--ok-avatar-sm)]",
        default: "[--ok-avatar-size:var(--ok-avatar-md)]",
        lg: "[--ok-avatar-size:var(--ok-avatar-lg)]",
        xl: "[--ok-avatar-size:var(--ok-avatar-xl)]",
      },
    },
    defaultVariants: { size: "default" },
  },
);

type AvatarGroupProps = React.ComponentProps<"div"> & {
  /** The size of every avatar in the group that does not set its own. */
  size?: Size;
};

/**
 * Avatars that overlap, written with logical margins so the stack mirrors in RTL. It is
 * a `group` and needs an `aria-label` that says whose avatars these are. The group does not
 * expand by itself: render the avatars you want and an `AvatarGroupCount` for the rest.
 */
function AvatarGroup({ className, size, ref, ...props }: AvatarGroupProps) {
  const own = React.useRef<HTMLDivElement>(null);
  const composed = useComposedRefs<HTMLDivElement>(ref, own);
  const named = Boolean(props["aria-label"] || props["aria-labelledby"]);
  const context = React.useMemo(() => ({ size }), [size]);

  React.useEffect(() => {
    if (!named) warnOnce("avatarGroupNeedsLabel");
  }, [named]);

  // Set on the element and not through state: it must not change what React renders, only turn
  // on the entrance for the avatars that arrive from now on.
  React.useEffect(() => {
    const element = own.current;
    element?.setAttribute("data-mounted", "");
    return () => element?.removeAttribute("data-mounted");
  }, []);

  return (
    <GroupContext.Provider value={context}>
      <div
        ref={composed}
        role="group"
        data-slot="avatar-group"
        data-size={size ?? "default"}
        className={cn(groupVariants({ size: size ?? "default" }), className)}
        {...props}
      />
    </GroupContext.Provider>
  );
}

type AvatarGroupCountProps = Omit<
  React.ComponentProps<typeof ButtonPrimitive>,
  "className" | "children" | "render" | "type"
> & {
  className?: string;
  children?: React.ReactNode;
  /** How many avatars the group leaves out. Shown as "+N", in LTR text. */
  count?: number;
  /** For a count that is a button: whether the rest are shown now. */
  expanded?: boolean;
};

const COUNT_BOX = [
  "ok-text relative isolate inline-flex size-(--ok-avatar-size) shrink-0 select-none items-center justify-center",
  "rounded-(--ok-radius-avatar) bg-muted text-xs font-medium text-foreground tabular-nums",
  "group-data-[size=sm]/avatar-group:text-2xs group-data-[size=lg]/avatar-group:text-sm group-data-[size=xl]/avatar-group:text-lg",
].join(" ");

const numbers = new Intl.NumberFormat("en");

/**
 * The "+N" at the end of a group. With `onClick` it is a button, named "Show N more", or "Show
 * fewer" when `expanded`. The plus stays with the number in RTL text.
 */
function AvatarGroupCount({
  className,
  count,
  expanded,
  onClick,
  children,
  "aria-label": ariaLabel,
  ...props
}: AvatarGroupCountProps) {
  const messages = useMessages();
  const body = children ?? (
    <bdi dir="ltr" data-slot="avatar-group-count-number">
      {`+${count === undefined ? "" : numbers.format(count)}`}
    </bdi>
  );

  if (!onClick) {
    return (
      <span
        data-slot="avatar-group-count"
        className={cn(COUNT_BOX, className)}
        {...(props as React.ComponentProps<"span">)}
      >
        {body}
      </span>
    );
  }

  const name =
    ariaLabel ??
    (expanded
      ? messages.avatarShowFewer
      : count === undefined
        ? undefined
        : messages.avatarShowMore.replace("{n}", numbers.format(count)));

  return (
    <ButtonPrimitive
      data-slot="avatar-group-count"
      aria-label={name}
      aria-expanded={expanded}
      onClick={onClick}
      className={cn(
        COUNT_BOX,
        "ok-focus-ring ok-hover cursor-pointer [--ok-hover-overlay:var(--ok-hover-quiet)] [--ok-press-overlay:var(--ok-press-quiet)]",
        className,
      )}
      {...props}
    >
      {body}
    </ButtonPrimitive>
  );
}

export {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
  avatarVariants,
};
export type {
  AvatarBadgeProps,
  AvatarFallbackProps,
  AvatarGroupCountProps,
  AvatarGroupProps,
  AvatarImageProps,
  AvatarProps,
};
