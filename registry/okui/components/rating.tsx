// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  Rating as RatingPrimitive,
  RatingItem as RatingItemPrimitive,
  createRatingController,
} from "@ui-sdk/react/rating";
import type { RatingController, RatingItemState } from "@ui-sdk/react/rating";
import { LazyMotion, MotionConfig, useAnimationControls, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";

import { SourceIcon, type IconSource } from "@/components/okui/icon";
import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import { feedbackSource, useFeedback } from "@/lib/okui/feedback";
import { StarIcon } from "@/lib/okui/icons/star";
import { EASE_OUT } from "@/lib/okui/motion";
import { warnOnce } from "@/lib/okui/warn";
import { cn } from "@/lib/utils";

// The size is one token on the root: how big a star is. A star that is smaller than a control keeps
// a press area of at least 24 px, and 44 px on a coarse pointer, around it. Class names are written
// out in full, since Tailwind finds classes by reading the source.
const SIZE = {
  sm: "[--ok-rating-size:1rem]",
  default: "[--ok-rating-size:1.5rem]",
  lg: "[--ok-rating-size:2rem]",
} as const;

// The tone is the color of a filled star, one token on the root. The empty star is the strong
// border color, which keeps 3:1 against the page, and turns to the destructive color when the
// rating is invalid.
const TONE = {
  default: "[--ok-rating-fill:var(--primary)]",
  warning: "[--ok-rating-fill:var(--warning)]",
  success: "[--ok-rating-fill:var(--success)]",
  destructive: "[--ok-rating-fill:var(--destructive)]",
} as const;

type Size = keyof typeof SIZE;
type Tone = keyof typeof TONE;

type RatingIcon = IconSource | ((index: number, max: number) => IconSource);

type Context = {
  icon: RatingIcon;
  solid: boolean;
  max: number;
  /** The star a person just picked, and a count that changes with every pick, for the pop. */
  pop: { index: number; nonce: number } | null;
  reduced: boolean;
};

const RatingContext = React.createContext<Context>({
  icon: StarIcon,
  solid: true,
  max: 5,
  pop: null,
  reduced: false,
});

// Motion loads on demand, as in Button and Radio: the pop needs its animation features, which
// arrive after the first paint. Until then a star is simply where it is.
const loadFeatures = () => import("motion/react").then((mod) => mod.domAnimation);

// The stars sit in one row: a star is as wide as its press area, so the row is as wide as `max` of
// them. A read-only row is as wide as its icons, with a hair of air between them.
const ROOT = [
  "group/rating relative inline-flex min-w-0 shrink-0 select-none items-center",
  "[--ok-rating-empty:color-mix(in_oklab,var(--foreground)_45%,var(--background))]",
  "data-readonly:gap-0.5",
  "data-invalid:[--ok-rating-empty:var(--destructive)] in-data-invalid:[--ok-rating-empty:var(--destructive)]",
  "data-disabled:pointer-events-none data-disabled:opacity-50",
].join(" ");

// A star: the press area, with the icon in its middle. The radios that pick the score sit over the
// whole area, so the line between two half stars is the middle of the icon. The hovered star grows
// a little (the `scale` property, so it never fights the pop, which is a transform); a focused one
// draws the ring from the radio inside it.
const ITEM = [
  "relative grid size-(--ok-rating-size) shrink-0 place-items-center rounded-(--ok-radius-control-sm) outline-transparent",
  "not-data-readonly:min-h-(--ok-control-xs) not-data-readonly:min-w-(--ok-control-xs)",
  "pointer-coarse:not-data-readonly:min-h-(--ok-hit-min) pointer-coarse:not-data-readonly:min-w-(--ok-hit-min)",
  "not-data-readonly:not-data-disabled:cursor-pointer data-readonly:cursor-default",
  "transition-[scale] duration-(--ok-dur-hover) ease-(--ok-ease-out) motion-reduce:transition-none",
  "not-data-readonly:not-data-disabled:hover:scale-110 motion-reduce:hover:scale-100",
  "has-focus-visible:[outline:var(--ok-ring-width)_solid_var(--ok-ring-color)] has-focus-visible:[outline-offset:var(--ok-ring-offset)]",
  "in-data-invalid:[--ok-ring-color:var(--destructive)] in-data-invalid:[--ok-mark-share:100%]",
  "[&_[data-slot=rating-radio]]:outline-none [&_[data-slot=rating-radio]]:cursor-[inherit]",
].join(" ");

const MARK = "relative block size-(--ok-rating-size) shrink-0";

const EMPTY = "absolute inset-0 block text-(--ok-rating-empty) forced-colors:text-[GrayText]";

// The filled part is clipped to the share of the star the score covers, from the start side of the
// page: a star that is 0.7 full is covered for its first 70%, which begins at the end of a line in
// Arabic and at its start in English. Its icon keeps the size of the whole star, so only the clip
// moves.
const FILL = [
  "absolute inset-y-0 start-0 block overflow-hidden text-(--ok-rating-fill) forced-colors:text-[Highlight]",
  "w-[calc(var(--rating-fill,0)*100%)]",
  "transition-[width] duration-(--ok-dur-hover) ease-(--ok-ease-out) motion-reduce:transition-none",
].join(" ");

const FILL_ICON = "block h-full w-(--ok-rating-size) shrink-0";

type RatingItemProps = Omit<
  React.ComponentProps<typeof RatingItemPrimitive>,
  "className" | "render" | "children"
> & {
  className?: string;
  /** The icon, or a function of the star's place (from 1) and the number of stars that returns one. */
  icon?: RatingIcon;
  /** Fills the shape of the icon when it is covered. Turn it off for an icon made of lines, such as a face. */
  solid?: boolean;
  /** Draws the star yourself, from its state: `index`, `fill` (0 to 1), `checked` and `highlighted`. It replaces the icon. */
  children?: React.ReactNode | ((state: RatingItemState) => React.ReactNode);
};

// The star that was just picked gives a short pop, on the same ease as the rest of the library. It
// is skipped under reduced motion.
function Mark({ index, children }: { index: number; children: React.ReactNode }) {
  const { pop, reduced } = React.useContext(RatingContext);
  const controls = useAnimationControls();
  const nonce = pop?.index === index ? pop.nonce : 0;
  React.useEffect(() => {
    if (!nonce || reduced) return;
    void controls.start({
      scale: [1, 1.3, 1],
      transition: { duration: 0.32, times: [0, 0.4, 1], ease: EASE_OUT },
    });
  }, [nonce, reduced, controls]);
  return (
    <m.span className={MARK} animate={controls} data-slot="rating-mark">
      {children}
    </m.span>
  );
}

/**
 * One star. `Rating` renders it once for every star by itself; render your own to change the icon
 * of a single rating, or to draw each star from its state with a function as `children`.
 */
function RatingItem({ className, icon, solid, children, ...props }: RatingItemProps) {
  const context = React.useContext(RatingContext);
  const shape = icon ?? context.icon;
  const filled = solid ?? context.solid;

  return (
    <RatingItemPrimitive className={cn(ITEM, className)} {...props}>
      {(state) => {
        const drawing =
          typeof children === "function" ? (
            children(state)
          ) : children !== undefined ? (
            children
          ) : (
            <>
              <span
                aria-hidden="true"
                data-slot="rating-empty"
                className={cn(EMPTY, filled && "[&_svg]:fill-current")}
              >
                <SourceIcon
                  source={typeof shape === "function" ? shape(state.index, context.max) : shape}
                  size="100%"
                  flip="never"
                />
              </span>
              <span aria-hidden="true" data-slot="rating-fill" className={FILL}>
                <span className={cn(FILL_ICON, filled && "[&_svg]:fill-current")}>
                  <SourceIcon
                    source={typeof shape === "function" ? shape(state.index, context.max) : shape}
                    size="100%"
                    flip="never"
                  />
                </span>
              </span>
            </>
          );
        return <Mark index={state.index}>{drawing}</Mark>;
      }}
    </RatingItemPrimitive>
  );
}

// Reports the score a pointer previews. It sits inside the root, which hands its state to a render
// function, and draws nothing. The first report is the start, which is not a change.
function HoverWatch({
  value,
  onChange,
}: {
  value: number | null;
  onChange?: (value: number | null) => void;
}) {
  const callback = React.useRef(onChange);
  React.useEffect(() => {
    callback.current = onChange;
  });
  const previous = React.useRef<number | null>(null);
  React.useEffect(() => {
    if (previous.current === value) return;
    previous.current = value;
    callback.current?.(value);
  }, [value]);
  return null;
}

type RatingProps = Omit<
  React.ComponentProps<typeof RatingPrimitive>,
  "className" | "render" | "children" | "getValueLabel"
> & {
  className?: string;
  /** How big a star is: 16, 24 or 32 px. A press area of at least 24 px stays around it. */
  size?: Size;
  /** The color of a filled star. Set `--ok-rating-fill` on the root for any other. */
  tone?: Tone;
  /** The icon of every star, or a function of a star's place that returns one. A star by default. */
  icon?: RatingIcon;
  /** Fills the shape of the icon when it is covered. On by default; turn it off for icons made of lines. */
  solid?: boolean;
  /** Marks the rating as invalid: the empty stars take the destructive color and a screen reader hears it. */
  invalid?: boolean;
  /** Writes the score beside the stars: `true` for "4.5", `"max"` for "4.5 of 5". It is for the eyes. */
  showValue?: boolean | "max";
  /** The number of ratings the score comes from, written beside the stars as "1,284 ratings". */
  count?: number;
  /** Text after the stars, in place of the count. */
  text?: React.ReactNode;
  /** How the score reads beside the stars. One decimal at most by default. */
  format?: Intl.NumberFormatOptions;
  /** The locale of the digits. Numbers are written with Western digits in both languages unless you set it. */
  locale?: string;
  /** What each star's radio, and a read-only rating, are named: "4 of 5 stars" by default. */
  getValueLabel?: (value: number, max: number) => string;
  /** Runs when a pointer previews a score over the stars, and with `null` when it leaves. */
  onHoverChange?: (value: number | null) => void;
  /** Draws the stars yourself: a `RatingItem`, or a function of a star's state. */
  children?: React.ReactNode | ((state: RatingItemState) => React.ReactNode);
};

/**
 * A score picked from a row of stars, whole or half, with a preview as the pointer moves over them.
 * It is a radio group with one tab stop: the arrow keys, Home and End change the score, and with
 * `deselectable` a press on the checked star, Space, `0`, Delete or Backspace clear it. Name it with
 * a Field label, an `aria-label` or `aria-labelledby`. With `readOnly` it shows any score, such as
 * an average of 3.7, as one image.
 */
function Rating({
  className,
  size = "default",
  tone = "default",
  icon = StarIcon,
  solid = true,
  invalid,
  showValue,
  count,
  text,
  format,
  locale,
  getValueLabel,
  onHoverChange,
  children,
  value,
  defaultValue,
  onValueChange,
  max = 5,
  step = 1,
  deselectable = false,
  disabled = false,
  readOnly = false,
  controller,
  onKeyDown,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  id,
  ...props
}: RatingProps) {
  const language = useLocale();
  const messages = useMessages();
  const emit = useFeedback();
  const reduced = useReducedMotion() ?? false;
  const generated = React.useId();
  const rootId = id ?? generated;

  // One controller for the rating, so a key can clear it; the page's own takes its place.
  const [own] = React.useState<RatingController>(() => createRatingController());
  const rating = controller ?? own;

  // The score as the page sees it, for the text beside the stars. A controlled rating reads its
  // `value`; an uncontrolled one follows every change, a form reset included.
  const [inner, setInner] = React.useState<number | null>(defaultValue ?? null);
  const current = value !== undefined ? value : inner;

  const [pop, setPop] = React.useState<Context["pop"]>(null);

  const handleChange: NonNullable<RatingProps["onValueChange"]> = (next, details) => {
    onValueChange?.(next, details);
    if (details.canceled) return;
    setInner(next);
    // One event per pick. A reset, a restored score or a controller is not a pick, and neither is
    // a score that was cleared.
    const source = feedbackSource(details.source);
    if (!source || next === null) return;
    emit("select", { source });
    setPop((last) => ({ index: Math.ceil(next), nonce: (last?.nonce ?? 0) + 1 }));
  };

  const handleKeyDown: React.KeyboardEventHandler<HTMLDivElement> = (event) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || readOnly || disabled) return;
    const details = { reason: "list-navigation", event: event.nativeEvent } as const;
    // Home and End go to the lowest and the highest score, whatever the direction of the page.
    if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      const moved = rating.setValue(event.key === "Home" ? step : max, details);
      // The focused star is the old one until the new score is drawn.
      const row = event.currentTarget;
      if (moved) {
        requestAnimationFrame(() =>
          row.querySelector<HTMLElement>('[role="radio"][aria-checked="true"]')?.focus(),
        );
      }
      return;
    }
    if (
      deselectable &&
      (event.key === "0" || event.key === "Delete" || event.key === "Backspace")
    ) {
      event.preventDefault();
      rating.setValue(null, details);
    }
  };

  // Numbers are written with Western digits in both languages, like every count in OKUI.
  const resolved = locale ?? `${language}-u-nu-latn`;
  const numbers = React.useMemo(
    () =>
      new Intl.NumberFormat(resolved, {
        maximumFractionDigits: 1,
        ...format,
      }),
    [resolved, format],
  );

  const label = getValueLabel ?? messages.ratingStars;
  // A read-only rating is one image named by its score. An `aria-label` would replace that name, so
  // it goes in front of it instead, and a `aria-labelledby` is joined with the rating's own name.
  const readName = getValueLabel ?? messages.ratingReadOnly;
  const named = readOnly
    ? ariaLabelledBy
      ? { "aria-labelledby": `${ariaLabelledBy} ${rootId}` }
      : {}
    : { "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy };
  const readLabel = readOnly
    ? (score: number, total: number) =>
        ariaLabel ? `${ariaLabel}: ${readName(score, total)}` : readName(score, total)
    : undefined;

  const context = React.useMemo<Context>(
    () => ({ icon, solid, max, pop, reduced }),
    [icon, solid, max, pop, reduced],
  );

  const items =
    typeof children === "function" ? (
      <RatingItem>{children}</RatingItem>
    ) : children !== undefined && children !== null ? (
      children
    ) : (
      <RatingItem />
    );

  // A Field label names the rating after this commit, so the check waits a frame.
  const checkName = React.useCallback(
    (node: HTMLDivElement | null) => {
      if (!node || readOnly) return;
      requestAnimationFrame(() => {
        if (
          !node.isConnected ||
          node.hasAttribute("aria-label") ||
          node.hasAttribute("aria-labelledby")
        ) {
          return;
        }
        warnOnce("ratingNeedsName");
      });
    },
    [readOnly],
  );

  const stars = (
    <RatingPrimitive
      id={rootId}
      ref={checkName}
      data-size={size}
      data-tone={tone === "default" ? undefined : tone}
      data-invalid={invalid ? "" : undefined}
      aria-invalid={invalid || undefined}
      className={cn(ROOT, SIZE[size], TONE[tone], className)}
      value={value}
      defaultValue={defaultValue}
      onValueChange={handleChange}
      max={max}
      step={step}
      deselectable={deselectable}
      disabled={disabled}
      readOnly={readOnly}
      controller={rating}
      getValueLabel={readOnly ? readLabel : label}
      onKeyDown={handleKeyDown}
      render={(rendered, state) => (
        <div {...rendered}>
          {rendered.children}
          <HoverWatch value={state.highlighted} onChange={onHoverChange} />
        </div>
      )}
      {...named}
      {...props}
    >
      {items}
    </RatingPrimitive>
  );

  const shown =
    showValue && current !== null ? (
      <span
        aria-hidden="true"
        data-slot="rating-value"
        className="ok-text whitespace-nowrap text-sm font-medium leading-5 tabular-nums text-foreground"
      >
        {showValue === "max"
          ? messages.ratingOutOf(Number(numbers.format(current)), max)
          : numbers.format(current)}
      </span>
    ) : null;

  const detail =
    text ??
    (count !== undefined ? (
      <span data-slot="rating-count" className="whitespace-nowrap">
        {messages.ratingCount(count)}
      </span>
    ) : null);

  const extra =
    detail !== null && detail !== undefined ? (
      <span
        data-slot="rating-text"
        className="ok-text text-sm leading-5 tabular-nums text-muted-foreground"
      >
        {detail}
      </span>
    ) : null;

  return (
    <RatingContext.Provider value={context}>
      <LazyMotion features={loadFeatures}>
        <MotionConfig reducedMotion="user">
          {shown || extra ? (
            <span data-slot="rating-summary" className="inline-flex items-center gap-2">
              {stars}
              {shown}
              {extra}
            </span>
          ) : (
            stars
          )}
        </MotionConfig>
      </LazyMotion>
    </RatingContext.Provider>
  );
}

export { Rating, RatingItem, createRatingController };
export type { RatingItemProps, RatingProps };
