// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  Carousel as CarouselPrimitive,
  CarouselContent as CarouselContentPrimitive,
  CarouselIndicator as CarouselIndicatorPrimitive,
  CarouselIndicatorGroup as CarouselIndicatorGroupPrimitive,
  CarouselItem as CarouselItemPrimitive,
  CarouselNext as CarouselNextPrimitive,
  CarouselPlayToggle as CarouselPlayTogglePrimitive,
  CarouselPrevious as CarouselPreviousPrimitive,
  CarouselViewport as CarouselViewportPrimitive,
  createCarouselController,
} from "@ui-sdk/react/carousel";
import * as React from "react";

import { buttonVariants } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { useMessages } from "@/hooks/okui/use-messages";
import { ChevronDownIcon } from "@/lib/okui/icons/chevron-down";
import { ChevronLeftIcon } from "@/lib/okui/icons/chevron-left";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";
import { ChevronUpIcon } from "@/lib/okui/icons/chevron-up";
import { PauseIcon } from "@/lib/okui/icons/pause";
import { PlayIcon } from "@/lib/okui/icons/play";
import { cn } from "@/lib/utils";

// The space between slides, a token on the root so the width of a slide can take it out of its share.
const GAP = {
  none: "[--ok-carousel-gap:calc(var(--spacing)*0)]",
  sm: "[--ok-carousel-gap:var(--ok-space-stack-sm)]",
  md: "[--ok-carousel-gap:var(--ok-space-stack-lg)]",
  lg: "[--ok-carousel-gap:var(--ok-space-stack-xl)]",
} as const;

// How a slide looks as it leaves its place: --carousel-item-progress is 0 at rest and 1 or -1 a page
// away, and `--ok-carousel-away` is its size either way, so the two ends read the same. A slide that
// only shrinks never moves past its neighbor, so a loop still measures right.
const EFFECT = {
  slide: "",
  fade: "[--ok-carousel-away:min(1,max(var(--carousel-item-progress,0),calc(var(--carousel-item-progress,0)*-1)))] opacity-[calc(1-var(--ok-carousel-away)*0.65)]",
  scale:
    "[--ok-carousel-away:min(1,max(var(--carousel-item-progress,0),calc(var(--carousel-item-progress,0)*-1)))] opacity-[calc(1-var(--ok-carousel-away)*0.5)] scale-[calc(1-var(--ok-carousel-away)*0.1)]",
} as const;

// Arrows that show on hover settle in: they fade in as they come from just outside their place
// (the layer is a little larger, so each starts a few pixels nearer its edge), over the swap-in time,
// and leave faster, over the swap-out time. Focus inside shows them too, and a screen with no hover
// keeps them shown. Under reduced motion both times are a millisecond.
const HOVER_ARROWS = [
  "scale-106 opacity-0 transition-[opacity,scale] duration-(--ok-dur-swap-out) ease-(--ok-ease-out)",
  "group-hover/stage:scale-100 group-hover/stage:opacity-100 group-hover/stage:duration-(--ok-dur-swap-in)",
  "group-focus-within/stage:scale-100 group-focus-within/stage:opacity-100 group-focus-within/stage:duration-(--ok-dur-swap-in)",
  "pointer-coarse:scale-100 pointer-coarse:opacity-100",
].join(" ");

type Gap = keyof typeof GAP;
type Effect = keyof typeof EFFECT;

type PartOf<C extends React.JSXElementConstructor<any>> = Omit<
  React.ComponentProps<C>,
  "className"
> & {
  className?: string;
};

type CarouselProps = Omit<
  React.ComponentProps<typeof CarouselPrimitive>,
  "className" | "style" | "render" | "children"
> & {
  className?: string;
  style?: React.CSSProperties;
  /** The parts, for a layout of your own. Without them, `items` and the options below lay it out. */
  children?: React.ReactNode;
  /** Slides as data: they are laid out with the controls you ask for, in place of `children`. */
  items?: React.ReactNode[];
  /** How many slides show at once. It can be fractional, so the next one peeks in. 1 by default. */
  perView?: number;
  /** The space between slides: `none`, `sm`, `md` (default) or `lg`. */
  gap?: Gap;
  /** How a slide looks as it goes: it just `slide`s, or it also `fade`s or `scale`s down. */
  effect?: Effect;
  /**
   * With `items`: Previous and Next over the slides. On by default. `"hover"` shows them only while
   * the pointer is over the slides or focus is inside, and hides them when it leaves. On a screen
   * with no hover they stay shown.
   */
  arrows?: boolean | "hover";
  /** With `items`: a dot for each page, the shown one stretched. When it rotates the dot fills in the time left. */
  indicators?: boolean;
  /** With `items`: a bar that follows how far the slides have scrolled. */
  progress?: boolean;
  /** With `items`: a button that starts and stops the rotation. */
  playToggle?: boolean;
};

/**
 * Slides that page with native scrolling, touch and arrow keys, with Previous and Next, indicators,
 * rotation and a progress bar. Pass `items` for the usual layout, or compose the parts yourself
 * (`CarouselViewport`, `CarouselContent`, `CarouselItem`, `CarouselPrevious`, `CarouselNext`,
 * `CarouselIndicators`, `CarouselPlayToggle`, `CarouselProgress`).
 *
 * It follows the WAI-ARIA carousel pattern: a named region, slides labelled by their position,
 * indicators as a tablist, and rotation that stops when focus moves in and never starts on its own
 * for a person who asks for reduced motion. Arrow keys follow the direction of the text.
 */
function Carousel({
  className,
  children,
  items,
  perView = 1,
  gap = "md",
  effect = "slide",
  arrows = true,
  indicators = false,
  progress = false,
  playToggle = false,
  orientation = "horizontal",
  style,
  ...props
}: CarouselProps) {
  const messages = useMessages();
  const vertical = orientation === "vertical";
  const hasFooter = items !== undefined && (indicators || progress || playToggle);
  return (
    <CarouselPrimitive
      data-slot="carousel"
      // The part names itself "carousel" in English, so the role description is set on what it renders.
      render={(rootProps) => (
        <div
          {...(rootProps as React.ComponentProps<"div">)}
          aria-roledescription={
            rootProps["aria-roledescription"] ? messages.carouselRole : undefined
          }
        />
      )}
      orientation={orientation}
      style={{ "--ok-carousel-per-view": perView, ...style } as React.CSSProperties}
      className={cn(
        "group/carousel ok-text relative flex min-w-0 flex-col gap-3 text-foreground [--ok-carousel-height:calc(var(--spacing)*80)]",
        "data-[orientation=vertical]:flex-row",
        GAP[gap],
        className,
      )}
      {...props}
    >
      {items === undefined ? (
        <EffectContext.Provider value={effect}>{children}</EffectContext.Provider>
      ) : (
        <EffectContext.Provider value={effect}>
          <div className={cn("group/stage relative min-w-0", vertical && "flex-1")}>
            <CarouselViewport>
              <CarouselContent>
                {items.map((item, index) => (
                  <CarouselItem key={index}>{item}</CarouselItem>
                ))}
              </CarouselContent>
            </CarouselViewport>
            {arrows ? (
              <div
                data-slot="carousel-arrows"
                className={cn(
                  "pointer-events-none absolute inset-0 z-(--ok-z-raised) *:pointer-events-auto",
                  arrows === "hover" && HOVER_ARROWS,
                )}
              >
                <CarouselPrevious
                  className={cn(
                    "ok-over-content ok-edge-contrast absolute",
                    vertical
                      ? "inset-x-0 top-(--ok-space-inset-xs) mx-auto"
                      : "inset-y-0 start-(--ok-space-inset-xs) my-auto",
                  )}
                />
                <CarouselNext
                  className={cn(
                    "ok-over-content ok-edge-contrast absolute",
                    vertical
                      ? "inset-x-0 bottom-(--ok-space-inset-xs) mx-auto"
                      : "inset-y-0 end-(--ok-space-inset-xs) my-auto",
                  )}
                />
              </div>
            ) : null}
          </div>
          {hasFooter ? (
            <div
              data-slot="carousel-footer"
              className={cn(
                "flex items-center gap-3",
                vertical ? "flex-col justify-center" : "justify-center",
              )}
            >
              {playToggle ? <CarouselPlayToggle /> : null}
              {indicators ? <CarouselIndicators count={items.length} /> : null}
              {progress ? <CarouselProgress className={vertical ? "h-full" : "flex-1"} /> : null}
            </div>
          ) : null}
        </EffectContext.Provider>
      )}
    </CarouselPrimitive>
  );
}

const EffectContext = React.createContext<Effect>("slide");

/** The scrolling window. It scrolls and snaps natively and takes focus for the arrow keys. */
function CarouselViewport({ className, ...props }: PartOf<typeof CarouselViewportPrimitive>) {
  return (
    <CarouselViewportPrimitive
      className={cn(
        "ok-focus-ring rounded-(--ok-radius-surface) outline-transparent scrollbar-none",
        "data-[orientation=vertical]:h-(--ok-carousel-height)",
        className,
      )}
      {...props}
    />
  );
}

/**
 * The row of slides, or the column when vertical. A slide that has no `aria-label` is named by its
 * place, "2 of 5", in the language of the page.
 */
function CarouselContent({
  className,
  children,
  ...props
}: PartOf<typeof CarouselContentPrimitive>) {
  const messages = useMessages();
  const slides = typeof children === "function" ? null : React.Children.toArray(children);
  return (
    <CarouselContentPrimitive className={cn("gap-(--ok-carousel-gap)", className)} {...props}>
      {slides === null
        ? (children as never)
        : slides.map((child, index) =>
            React.isValidElement<{ "aria-label"?: string }>(child) &&
            child.type === CarouselItem &&
            child.props["aria-label"] === undefined
              ? React.cloneElement(child, {
                  "aria-label": messages.carouselSlide(index + 1, slides.length),
                })
              : child,
          )}
    </CarouselContentPrimitive>
  );
}

/**
 * One slide. It is as wide as `perView` of them make it, less the gaps (as tall in a vertical one).
 * Put what you like inside; to move a card as it leaves, transform an element inside the slide.
 */
function CarouselItem({ className, ...props }: PartOf<typeof CarouselItemPrimitive>) {
  const messages = useMessages();
  const effect = React.useContext(EffectContext);
  return (
    <CarouselItemPrimitive
      render={(itemProps) => (
        <div
          {...(itemProps as React.ComponentProps<"div">)}
          aria-roledescription={
            itemProps["aria-roledescription"] ? messages.carouselSlideRole : undefined
          }
        />
      )}
      className={cn(
        "min-w-0 basis-[calc((100%-var(--ok-carousel-gap)*(var(--ok-carousel-per-view)-1))/var(--ok-carousel-per-view))]",
        "data-[orientation=vertical]:basis-[calc((var(--ok-carousel-height)-var(--ok-carousel-gap)*(var(--ok-carousel-per-view)-1))/var(--ok-carousel-per-view))]",
        "transition-[opacity,scale] duration-(--ok-dur-hover) ease-(--ok-ease-out)",
        EFFECT[effect],
        className,
      )}
      {...props}
    />
  );
}

const STEP = (className?: string) =>
  cn(
    buttonVariants({ variant: "secondary", size: "icon-sm" }),
    "aria-disabled:opacity-50",
    className,
  );

/** Shows the previous page. It stays focusable at the first page, where it does nothing. */
function CarouselPrevious({
  className,
  children,
  ...props
}: PartOf<typeof CarouselPreviousPrimitive>) {
  const messages = useMessages();
  return (
    <CarouselPreviousPrimitive
      aria-label={messages.carouselPrevious}
      className={STEP(className)}
      {...props}
    >
      {children ?? (
        <>
          <Icon
            icon={ChevronLeftIcon}
            className="group-data-[orientation=vertical]/carousel:hidden"
          />
          <Icon
            icon={ChevronUpIcon}
            className="hidden group-data-[orientation=vertical]/carousel:block"
          />
        </>
      )}
    </CarouselPreviousPrimitive>
  );
}

/** Shows the next page. It stays focusable at the last page, where it does nothing. */
function CarouselNext({ className, children, ...props }: PartOf<typeof CarouselNextPrimitive>) {
  const messages = useMessages();
  return (
    <CarouselNextPrimitive
      aria-label={messages.carouselNext}
      className={STEP(className)}
      {...props}
    >
      {children ?? (
        <>
          <Icon
            icon={ChevronRightIcon}
            className="group-data-[orientation=vertical]/carousel:hidden"
          />
          <Icon
            icon={ChevronDownIcon}
            className="hidden group-data-[orientation=vertical]/carousel:block"
          />
        </>
      )}
    </CarouselNextPrimitive>
  );
}

type CarouselIndicatorsProps = Omit<PartOf<typeof CarouselIndicatorGroupPrimitive>, "children"> & {
  /** How many to draw before the slides are measured, so the first paint has them. The page count replaces it. */
  count?: number;
  /** Your own indicators, built from `CarouselIndicator`. Without it, one for each page. */
  children?: PartOf<typeof CarouselIndicatorGroupPrimitive>["children"];
};

/**
 * The indicators, a tablist with one Tab stop: a dot for each page, the shown one stretched. While
 * the carousel rotates, the shown one fills in the time left before the next slide.
 */
function CarouselIndicators({ className, count, children, ...props }: CarouselIndicatorsProps) {
  const messages = useMessages();
  return (
    <CarouselIndicatorGroupPrimitive
      aria-label={messages.carouselIndicators}
      className={cn(
        "flex items-center gap-1.5 group-data-[orientation=vertical]/carousel:flex-col",
        className,
      )}
      {...props}
    >
      {children ??
        ((state: { pageCount: number | null }) =>
          Array.from({ length: state.pageCount ?? count ?? 0 }, (_, index) => (
            <CarouselIndicator key={index} page={index + 1} />
          )))}
    </CarouselIndicatorGroupPrimitive>
  );
}

/** A dot for one page. Pressing it shows the page, and the group moves between dots with the arrows. */
function CarouselIndicator({
  className,
  page,
  ...props
}: PartOf<typeof CarouselIndicatorPrimitive>) {
  const messages = useMessages();
  return (
    <CarouselIndicatorPrimitive
      page={page}
      aria-label={page ? messages.carouselGoTo(page) : undefined}
      className={cn(
        "ok-focus-ring relative size-1.5 overflow-hidden rounded-full bg-foreground/25 outline-transparent transition-[width,height,background-color] duration-(--ok-dur-hover) ease-(--ok-ease-out)",
        "after:absolute after:-inset-2",
        "hover:bg-foreground/45 data-selected:bg-foreground/25",
        "data-selected:w-(--ok-control-xs) group-data-[orientation=vertical]/carousel:data-selected:h-(--ok-control-xs) group-data-[orientation=vertical]/carousel:data-selected:w-1.5",
        // Not rotating, the shown dot is solid.
        "not-group-data-playing/carousel:data-selected:bg-foreground",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className="ok-timer absolute inset-y-0 start-0 hidden rounded-full bg-foreground group-data-playing/carousel:in-data-selected:block group-data-[orientation=vertical]/carousel:inset-x-0 group-data-[orientation=vertical]/carousel:top-0"
      />
    </CarouselIndicatorPrimitive>
  );
}

/** Starts and stops the rotation. It is named by what pressing it does, and shows that icon. */
function CarouselPlayToggle({
  className,
  children,
  ...props
}: PartOf<typeof CarouselPlayTogglePrimitive>) {
  const messages = useMessages();
  return (
    <CarouselPlayTogglePrimitive
      className={cn(buttonVariants({ variant: "secondary", size: "icon-sm" }), className)}
      {...props}
    >
      {children ??
        ((state: { playing: boolean }) => (
          <>
            <Icon icon={state.playing ? PauseIcon : PlayIcon} />
            <span className="sr-only">
              {state.playing ? messages.carouselPause : messages.carouselPlay}
            </span>
          </>
        ))}
    </CarouselPlayTogglePrimitive>
  );
}

/**
 * A bar that follows how far the slides have scrolled, from empty at the first page to full at the
 * last. It reads `--carousel-progress` from the carousel, so it takes no state and never re-renders.
 */
function CarouselProgress({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="carousel-progress"
      aria-hidden="true"
      className={cn(
        "h-1 min-w-12 overflow-hidden rounded-full bg-foreground/10 group-data-[orientation=vertical]/carousel:h-auto group-data-[orientation=vertical]/carousel:min-h-12 group-data-[orientation=vertical]/carousel:w-1",
        className,
      )}
      {...props}
    >
      <div
        className="block-full inline-(--ok-carousel-fill) rounded-full bg-foreground group-data-[orientation=vertical]/carousel:block-(--ok-carousel-fill) group-data-[orientation=vertical]/carousel:inline-full"
        style={
          {
            "--ok-carousel-fill": "max(0.25rem, calc(var(--carousel-progress, 0) * 100%))",
          } as React.CSSProperties
        }
      />
    </div>
  );
}

export {
  Carousel,
  CarouselContent,
  CarouselIndicator,
  CarouselIndicators,
  CarouselItem,
  CarouselNext,
  CarouselPlayToggle,
  CarouselPrevious,
  CarouselProgress,
  CarouselViewport,
  createCarouselController,
};
export type { CarouselIndicatorsProps, CarouselProps };
