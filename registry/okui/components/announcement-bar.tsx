// SPDX-License-Identifier: Apache-2.0
"use client";

import {
  Carousel as CarouselPrimitive,
  CarouselContent,
  CarouselItem as CarouselItemPrimitive,
  CarouselNext as CarouselNextPrimitive,
  CarouselPlayToggle as CarouselPlayTogglePrimitive,
  CarouselPrevious as CarouselPreviousPrimitive,
  CarouselViewport,
} from "@ui-sdk/react/carousel";
import { cva } from "class-variance-authority";
import {
  AnimatePresence,
  LazyMotion,
  MotionConfig,
  domAnimation,
  useIsPresent,
  useReducedMotion,
} from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";

import { Badge } from "@/components/okui/badge";
import { Button, buttonVariants } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { useComposedRefs } from "@/hooks/okui/use-composed-refs";
import { useLocale, useMessages } from "@/hooks/okui/use-messages";
import { AlertIcon } from "@/lib/okui/icons/alert";
import { CheckCircleIcon } from "@/lib/okui/icons/check-circle";
import { ChevronLeftIcon } from "@/lib/okui/icons/chevron-left";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";
import { CloseIcon } from "@/lib/okui/icons/close";
import { CloseCircleIcon } from "@/lib/okui/icons/close-circle";
import { InfoCircleIcon } from "@/lib/okui/icons/info-circle";
import { PauseIcon } from "@/lib/okui/icons/pause";
import { PlayIcon } from "@/lib/okui/icons/play";
import { DURATION, EASE_OUT } from "@/lib/okui/motion";
import { useFeedback } from "@/lib/okui/feedback";
import { TONE, type Tone, type ToneFill } from "@/lib/okui/tone";
import { cn } from "@/lib/utils";

type AnnouncementTone = Tone;
type AnnouncementVariant = ToneFill;
type AnnouncementSize = "sm" | "default" | "lg";
type AnnouncementPosition = "static" | "sticky" | "fixed";

// A neutral bar has no icon of its own: it is the site speaking, not a status.
const ICONS = {
  info: InfoCircleIcon,
  success: CheckCircleIcon,
  warning: AlertIcon,
  destructive: CloseCircleIcon,
} as const;

// Component tokens (rule 13), declared once here in full so Tailwind finds each class. The buttons at
// the end are `--ok-announcement-bar-btn` wide, and the bar keeps room for them with a gutter on both
// sides, so the text is centered on the bar whatever sits at the end. A size is the padding, the
// button, the least height (a button and the padding, so the bar never changes height when a button
// appears) and the icon, each read from a token of the system. The frame wraps the bar and reads them
// too, for the space it keeps while a fixed bar leaves the page.
const SIZE = {
  sm: "text-xs [--ok-announcement-bar-px:var(--ok-space-inset-sm)] [--ok-announcement-bar-py:var(--ok-space-stack-xs)] [--ok-announcement-bar-btn:var(--ok-control-xs)] [--ok-announcement-bar-min:calc(var(--ok-announcement-bar-btn)+var(--ok-announcement-bar-py)*2)] [--ok-announcement-bar-icon:var(--ok-control-sm-icon)]",
  default:
    "text-sm [--ok-announcement-bar-px:var(--ok-space-inset-md)] [--ok-announcement-bar-py:var(--ok-space-stack-xs)] [--ok-announcement-bar-btn:var(--ok-control-sm)] [--ok-announcement-bar-min:calc(var(--ok-announcement-bar-btn)+var(--ok-announcement-bar-py)*2)] [--ok-announcement-bar-icon:var(--ok-control-md-icon)]",
  lg: "text-base [--ok-announcement-bar-px:var(--ok-space-inset-lg)] [--ok-announcement-bar-py:var(--ok-space-stack-sm)] [--ok-announcement-bar-btn:var(--ok-control-md)] [--ok-announcement-bar-min:calc(var(--ok-announcement-bar-btn)+var(--ok-announcement-bar-py)*2)] [--ok-announcement-bar-icon:var(--ok-control-xl-icon)]",
} as const satisfies Record<AnnouncementSize, string>;

// The bar is flat: no border, no shadow. Its fill is the shared status recipe (lib/tone.ts): a faint
// wash of the text color with the icon in the tone's color, or the tone as a fill. A neutral solid bar
// is the inverted one.
const barVariants = cva(
  [
    "group/announcement-bar relative isolate w-full min-w-0 ok-text",
    "min-h-(--ok-announcement-bar-min) ps-(--ok-announcement-bar-start) pe-(--ok-announcement-bar-end) py-(--ok-announcement-bar-py)",
    "flex items-center",
    "data-inset:rounded-(--ok-radius-surface)",
    // The end gutter holds what sits at the end: the close button (`d`), and with controls the three
    // that page and pause (`c`). On a narrow screen only the pause toggle stays, so `c` is 1 there.
    "[--ok-announcement-bar-d:0] data-dismissible:[--ok-announcement-bar-d:1] [--ok-announcement-bar-c:0] data-controls:[--ok-announcement-bar-c:1] sm:data-controls:[--ok-announcement-bar-c:3]",
    "[--ok-announcement-bar-end:calc(var(--ok-announcement-bar-px)+(var(--ok-announcement-bar-d)+var(--ok-announcement-bar-c))*(var(--ok-announcement-bar-btn)+var(--ok-space-stack-xs)))]",
    // A wide bar mirrors the end gutter, so the message is centered on the bar. A narrow one starts at the edge.
    "[--ok-announcement-bar-start:var(--ok-announcement-bar-px)] sm:[--ok-announcement-bar-start:var(--ok-announcement-bar-end)]",
  ],
  {
    variants: {
      tone: { neutral: "", info: "", success: "", warning: "", destructive: "" },
      /** `soft` is a wash of the text color, `solid` the tone as a fill. */
      variant: { soft: "", solid: "" },
    },
    compoundVariants: (Object.keys(TONE) as AnnouncementTone[]).flatMap((tone) => [
      { tone, variant: "soft" as const, className: TONE[tone].wash },
      { tone, variant: "solid" as const, className: TONE[tone].solid },
    ]),
    defaultVariants: { tone: "neutral", variant: "soft" },
  },
);

const BUTTON_SIZE = { sm: "icon-xs", default: "icon-sm", lg: "icon" } as const;
const ACTION_SIZE = { sm: "xs", default: "sm", lg: "default" } as const;

// ---------------------------------------------------------------------------------------------
// Remembering a dismissal

type Saved = { v?: unknown; t?: unknown };

// What is stored under a key: the version of the announcement that was dismissed, and when. A bar
// with another version is a new announcement, and shows. The inline script in `Preload` repeats this
// test in plain text, and `tests/unit/announcement-bar.test.tsx` holds the two to the same answers.
function isDismissed(
  raw: string | null,
  version: string,
  rememberFor: number | undefined,
  now: number,
): boolean {
  if (!raw) return false;
  try {
    const saved = JSON.parse(raw) as Saved | null;
    if (!saved || saved.v !== version) return false;
    return !rememberFor || typeof saved.t !== "number" || now - saved.t < rememberFor;
  } catch {
    return false;
  }
}

// When the browser has no storage, or refuses it (a private window, a blocked site), a dismissal still
// holds until the visitor leaves the page.
const memory = new Map<string, string>();
const listeners = new Set<() => void>();

function readSaved(key: string): string | null {
  try {
    return window.localStorage.getItem(key) ?? memory.get(key) ?? null;
  } catch {
    return memory.get(key) ?? null;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function saveDismissal(key: string, version: string) {
  const value = JSON.stringify({ v: version, t: Date.now() });
  memory.set(key, value);
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // The memory copy is all there is.
  }
  listeners.forEach((listener) => listener());
}

/**
 * Forgets a remembered dismissal, so the bar with this `storageKey` shows again, in this tab and,
 * on its next visit, in the others.
 */
function clearAnnouncementDismissal(storageKey: string) {
  memory.delete(storageKey);
  try {
    window.localStorage.removeItem(storageKey);
  } catch {
    // Nothing was stored.
  }
  listeners.forEach((listener) => listener());
}

function useDismissed(storageKey: string | undefined, version: string, rememberFor?: number) {
  return React.useSyncExternalStore(
    subscribe,
    () =>
      storageKey === undefined
        ? false
        : isDismissed(readSaved(storageKey), version, rememberFor, Date.now()),
    () => false,
  );
}

// The server cannot know what the visitor dismissed, so it renders the bar, and a script just after
// it hides it before the first paint when storage says it was dismissed. The script is the server's
// alone: during hydration the server answer is used so the markup matches, and the next render drops
// it. A bar that mounts later, on the client, never renders one, so React has no script to warn about.
const subscribeNever = () => () => {};
function Preload({
  storageKey,
  version,
  rememberFor,
  nonce,
}: {
  storageKey: string;
  version: string;
  rememberFor: number | undefined;
  nonce?: string;
}) {
  const onServer = React.useSyncExternalStore(
    subscribeNever,
    () => false,
    () => true,
  );
  if (!onServer) return null;
  const args = JSON.stringify([storageKey, version, rememberFor ?? 0]).replace(/</g, "\\u003c");
  const code = `(function(a){try{var r=localStorage.getItem(a[0]);if(!r)return;var d=JSON.parse(r);if(!d||d.v!==a[1])return;if(a[2]&&typeof d.t==="number"&&Date.now()-d.t>=a[2])return;var f=document.currentScript.previousElementSibling;if(f&&f.hasAttribute("data-announcement-frame"))f.setAttribute("data-dismissed","")}catch(e){}})(${args})`;
  return <script nonce={nonce} dangerouslySetInnerHTML={{ __html: code }} />;
}

// ---------------------------------------------------------------------------------------------
// Context

type ItemOptions = {
  icon?: React.ReactNode | false;
  badge?: React.ReactNode;
  countdown?: CountdownOptions;
  action?: AnnouncementAction;
};

type AnnouncementAction = {
  label: React.ReactNode;
  href?: string;
  onClick?: React.MouseEventHandler<HTMLElement>;
  /** With `href`: where the link opens, and its `rel`. */
  target?: string;
  rel?: string;
};

type CountdownOptions = {
  /** When it ends: a Date, a timestamp in milliseconds, or an ISO string. */
  to: Date | number | string;
  /** The words before the digits, such as "Ends in". */
  label?: string;
};

/** One announcement, as data: `message` is the text; the rest is what goes with it. */
type Announcement = ItemOptions & {
  id: string;
  message: React.ReactNode;
};

type BarContextValue = {
  tone: AnnouncementTone;
  variant: AnnouncementVariant;
  size: AnnouncementSize;
  icon: React.ReactNode | false | undefined;
};

const BarContext = React.createContext<BarContextValue | null>(null);

function useBar(): BarContextValue {
  const context = React.useContext(BarContext);
  if (!context) throw new Error("An announcement bar part must be used inside an AnnouncementBar.");
  return context;
}

// ---------------------------------------------------------------------------------------------
// The bar

type OpenChangeDetails = { source: "close-button" | "clear" };

type AnnouncementBarProps = Omit<
  React.ComponentProps<"div">,
  "className" | "children" | "onChange"
> & {
  className?: string;
  /** The announcements as data. With more than one, they rotate. Without it, give `children`. */
  messages?: Announcement[];
  /** One or more `AnnouncementBarMessage`, for a layout of your own. More than one rotate. */
  children?: React.ReactNode;
  /** The meaning, as color and a default icon: `neutral` (the default), `info`, `success`, `warning` or `destructive`. */
  tone?: AnnouncementTone;
  /** `soft` is a wash of the text color with the tone on the icon, `solid` the tone as a fill. A neutral solid bar is the inverted one. */
  variant?: AnnouncementVariant;
  /** Padding, text and buttons: `sm`, `default` or `lg`. */
  size?: AnnouncementSize;
  /** The icon of the tone by default (none for neutral). A node of your own replaces it, and `false` removes it. */
  icon?: React.ReactNode | false;
  /** The bar as a card with margins and the surface radius, in place of an edge-to-edge bar. */
  inset?: boolean;
  /**
   * `static` takes its place in the page. `sticky` stays at the edge of its scroll container as the
   * page scrolls under it. `fixed` is pinned to the window and leaves a space of its own height,
   * so the content never jumps.
   */
  position?: AnnouncementPosition;
  /** The edge of the page it sits on: `top` (the default) or `bottom`. */
  edge?: "top" | "bottom";
  /** The name of the region. A built-in text in the page's language by default. */
  label?: string;
  /** Shows the close button. On by default. */
  dismissible?: boolean;
  /** The name of the close button. A built-in text in the page's language by default. */
  closeLabel?: string;
  /** Controls whether the bar is shown. A stored dismissal is ignored while it is set. */
  open?: boolean;
  /** Whether an uncontrolled bar starts shown. Defaults to `true`. */
  defaultOpen?: boolean;
  /** Called with `false` when the close button is pressed, and with `true` when a stored dismissal is cleared. */
  onOpenChange?: (open: boolean, details: OpenChangeDetails) => void;
  /**
   * Remembers a dismissal in `localStorage` under this key, so the bar stays closed on the next
   * visit. A script just after the bar hides it before the first paint.
   */
  storageKey?: string;
  /** Which announcement is remembered. Change it for a new announcement and the bar shows again. */
  version?: string | number;
  /** How long a dismissal is remembered, in milliseconds. Without it, until the version changes. */
  rememberFor?: number;
  /** The nonce of the page's content security policy, for the one inline script that hides a dismissed bar. */
  nonce?: string;
  /** The shown announcement, from 0. Use it with `onIndexChange`. */
  index?: number;
  /** The announcement it starts on. */
  defaultIndex?: number;
  /** Called when rotation or the buttons change the announcement. */
  onIndexChange?: (index: number) => void;
  /** How long each announcement stays, in milliseconds. */
  interval?: number;
  /** Rotates by itself. It stops while the pointer is over the bar or focus is inside, and never starts for someone who asks for reduced motion. */
  autoPlay?: boolean;
  /** With more than one announcement: Previous, Next and a pause toggle, and a line that shows the time remaining. */
  controls?: boolean;
  /** Called when the call to action of an announcement in `messages` is pressed, after its own `onClick`. */
  onAction?: (announcement: Announcement) => void;
  /** Called once when the countdown of an announcement in `messages` reaches zero. */
  onCountdownEnd?: (announcement: Announcement) => void;
};

/**
 * A slim bar for the whole site: a launch, a sale, a maintenance window. It sits above the header,
 * says one short thing with at most one action, rotates a few of them if there are several, and can be
 * closed for good. A message about one section or form is an Alert, and feedback on what someone
 * just did is a Toast.
 *
 * It is a named region. Rotation is the UI SDK carousel, so it stops for the pointer and for focus,
 * never starts for reduced motion, and is read aloud politely only while it is not rotating.
 */
function AnnouncementBar({
  className,
  messages: announcements,
  children,
  tone = "neutral",
  variant = "soft",
  size = "default",
  icon,
  inset = false,
  position = "static",
  edge = "top",
  label,
  dismissible = true,
  closeLabel,
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  storageKey,
  version,
  rememberFor,
  nonce,
  index,
  defaultIndex = 0,
  onIndexChange,
  interval = 6000,
  autoPlay = true,
  controls = false,
  onAction,
  onCountdownEnd,
  ref,
  ...props
}: AnnouncementBarProps) {
  const messages = useMessages();
  const reduced = useReducedMotion() ?? false;
  const controlled = openProp !== undefined;
  const saveVersion = String(version ?? "");
  const stored = useDismissed(controlled ? undefined : storageKey, saveVersion, rememberFor);
  const [inner, setInner] = React.useState(defaultOpen);
  const open = controlled ? openProp : inner && !stored;

  // Clearing a stored dismissal brings the bar back, in the tab that did it.
  const wasStored = React.useRef(stored);
  React.useEffect(() => {
    if (wasStored.current && !stored && !controlled) {
      setInner(true);
      onOpenChange?.(true, { source: "clear" });
    }
    wasStored.current = stored;
  }, [stored, controlled, onOpenChange]);

  const emit = useFeedback();
  const close = React.useCallback(() => {
    if (storageKey !== undefined) saveDismissal(storageKey, saveVersion);
    if (!controlled) setInner(false);
    onOpenChange?.(false, { source: "close-button" });
    emit("dismiss", { source: "pointer" });
  }, [storageKey, saveVersion, controlled, onOpenChange, emit]);

  const slides = React.useMemo(
    () =>
      announcements
        ? announcements.map((announcement) => (
            <AnnouncementBarMessage
              key={announcement.id}
              icon={announcement.icon}
              badge={announcement.badge}
              countdown={announcement.countdown}
              action={announcement.action}
              onActionPress={onAction ? () => onAction(announcement) : undefined}
              onCountdownEnd={onCountdownEnd ? () => onCountdownEnd(announcement) : undefined}
            >
              {announcement.message}
            </AnnouncementBarMessage>
          ))
        : React.Children.toArray(children),
    [announcements, children, onAction, onCountdownEnd],
  );
  const many = slides.length > 1;
  // The shown page, to start the time line again each time it changes.
  const [page, setPage] = React.useState(defaultIndex + 1);
  const shownPage = index === undefined ? page : index + 1;
  const withControls = controls && many;

  const context = React.useMemo<BarContextValue>(
    () => ({ tone, variant, size, icon }),
    [tone, variant, size, icon],
  );

  // The bar, and what it needs to be measured: a fixed bar leaves the page, so a space of its height
  // stays where it was.
  const bar = React.useRef<HTMLDivElement | null>(null);
  const composed = useComposedRefs<HTMLDivElement>(bar, ref);
  const [measured, setMeasured] = React.useState<number>();
  React.useLayoutEffect(() => {
    const node = bar.current;
    if (position !== "fixed" || !node) return;
    const read = () => {
      const style = getComputedStyle(node);
      setMeasured(
        node.getBoundingClientRect().height +
          Number.parseFloat(style.marginTop) +
          Number.parseFloat(style.marginBottom),
      );
    };
    read();
    const observer = new ResizeObserver(read);
    observer.observe(node);
    return () => observer.disconnect();
  }, [position, open]);

  const shared = {
    "data-slot": "announcement-bar",
    "data-tone": tone,
    "data-variant": variant,
    "data-size": size,
    "data-edge": edge,
    "data-position": position,
    "data-inset": inset ? "" : undefined,
    "data-dismissible": dismissible ? "" : undefined,
    "data-controls": withControls ? "" : undefined,
    role: "region",
    "aria-label": label ?? messages.announcementRegion,
    className: cn(
      barVariants({ tone, variant }),
      inset && "mx-2 my-2 w-auto",
      position === "fixed" &&
        cn("fixed inset-x-0 z-(--ok-z-overlay)", edge === "top" ? "top-0" : "bottom-0"),
      className,
    ),
  };

  const chrome = (
    <>
      {/* The time remaining on the shown announcement is a line along the inner edge of the bar. A new page
          starts it again, it stops where it is while the bar is paused, and it is not drawn while the
          bar does not rotate. */}
      {withControls ? (
        <span
          key={shownPage}
          aria-hidden="true"
          data-slot="announcement-bar-timer"
          className="ok-timer pointer-events-none absolute start-0 bottom-0 hidden h-0.5 w-full bg-current opacity-35 group-data-[edge=bottom]/announcement-bar:top-0 group-data-[edge=bottom]/announcement-bar:bottom-auto group-data-playing/announcement-bar:block"
        />
      ) : null}
      <div
        data-slot="announcement-bar-end"
        className="absolute inset-y-0 end-[calc(var(--ok-announcement-bar-px)/2)] z-(--ok-z-sticky) flex items-center gap-1"
      >
        {withControls ? (
          <>
            <AnnouncementStep direction="previous" size={size} />
            <AnnouncementPlayToggle size={size} />
            <AnnouncementStep direction="next" size={size} />
          </>
        ) : null}
        {dismissible ? (
          <Button
            data-slot="announcement-bar-close"
            variant="ghost"
            size={BUTTON_SIZE[size]}
            aria-label={closeLabel ?? messages.announcementClose}
            className="text-current"
            onClick={close}
          >
            <Icon icon={CloseIcon} />
          </Button>
        ) : null}
      </div>
    </>
  );

  const surface = many ? (
    <CarouselPrimitive
      {...(props as object)}
      {...shared}
      ref={composed}
      render={(rootProps) => (
        <div
          {...(rootProps as React.ComponentProps<"div">)}
          data-slot="announcement-bar"
          role="region"
          aria-roledescription={
            rootProps["aria-roledescription"] ? messages.carouselRole : undefined
          }
        />
      )}
      loop
      defaultPlaying={autoPlay}
      interval={interval}
      page={index === undefined ? undefined : index + 1}
      defaultPage={defaultIndex + 1}
      onPageChange={(next: number) => {
        setPage(next);
        onIndexChange?.(next - 1);
      }}
    >
      <CarouselViewport className="ok-focus-ring min-w-0 flex-1 rounded-(--ok-radius-control-sm) outline-transparent [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <CarouselContent>
          {slides.map((slide, position) => (
            <AnnouncementSlide
              key={React.isValidElement(slide) ? (slide.key ?? position) : position}
              label={messages.carouselSlide(position + 1, slides.length)}
            >
              {slide}
            </AnnouncementSlide>
          ))}
        </CarouselContent>
      </CarouselViewport>
      {chrome}
    </CarouselPrimitive>
  ) : (
    <div {...props} {...shared} ref={composed}>
      <div
        data-slot="announcement-bar-live"
        aria-live="polite"
        aria-atomic="true"
        className="min-w-0 flex-1"
      >
        {slides[0]}
      </div>
      {chrome}
    </div>
  );

  return (
    <BarContext.Provider value={context}>
      <LazyMotion features={domAnimation}>
        <MotionConfig reducedMotion="user">
          <AnimatePresence initial={false}>
            {open ? (
              <AnnouncementFrame
                key="bar"
                reduced={reduced}
                position={position}
                edge={edge}
                size={size}
                placeholder={position === "fixed" ? (measured ?? 0) : undefined}
                preload={
                  storageKey !== undefined && !controlled ? (
                    <Preload
                      storageKey={storageKey}
                      version={saveVersion}
                      rememberFor={rememberFor}
                      nonce={nonce}
                    />
                  ) : null
                }
              >
                {surface}
              </AnnouncementFrame>
            ) : null}
          </AnimatePresence>
        </MotionConfig>
      </LazyMotion>
    </BarContext.Provider>
  );
}

// The frame is what moves: its height goes to zero so the content below closes the gap, with a fade.
// Under reduced motion it is the fade alone. It clips only while it moves, so a focus ring is never cut
// at rest. A fixed bar is out of the page, so the frame holds a space of the bar's height in its place.
// The script that hides a dismissed bar comes just after the frame and finds it as its previous sibling.
function AnnouncementFrame({
  reduced,
  position,
  edge,
  size,
  placeholder,
  preload,
  children,
}: {
  reduced: boolean;
  position: AnnouncementPosition;
  edge: "top" | "bottom";
  size: AnnouncementSize;
  placeholder: number | undefined;
  preload: React.ReactNode;
  children: React.ReactNode;
}) {
  const [moving, setMoving] = React.useState(false);
  const present = useIsPresent();
  const gone = reduced ? { opacity: 0 } : { opacity: 0, height: 0 };
  const shown = reduced ? { opacity: 1 } : { opacity: 1, height: "auto" };
  return (
    <>
      <m.div
        data-slot="announcement-bar-frame"
        data-announcement-frame=""
        data-position={position}
        data-moving={moving ? "" : undefined}
        aria-hidden={present ? undefined : true}
        suppressHydrationWarning
        className={cn(
          "relative data-dismissed:hidden data-moving:overflow-hidden",
          SIZE[size],
          position === "sticky" && "sticky z-(--ok-z-overlay)",
          position === "sticky" && (edge === "top" ? "top-0" : "bottom-0"),
        )}
        initial={gone}
        animate={{
          ...shown,
          transition: { duration: reduced ? DURATION.swapIn : DURATION.menu, ease: EASE_OUT },
        }}
        exit={{
          ...gone,
          transition: { duration: reduced ? DURATION.swapOut : DURATION.menu, ease: EASE_OUT },
        }}
        onAnimationStart={() => setMoving(true)}
        onAnimationComplete={() => setMoving(false)}
      >
        {placeholder === undefined ? null : (
          <div
            aria-hidden="true"
            data-slot="announcement-bar-space"
            className="min-h-(--ok-announcement-bar-min)"
            style={{ height: placeholder || undefined }}
          />
        )}
        {children}
      </m.div>
      {preload}
    </>
  );
}

// ---------------------------------------------------------------------------------------------
// Rotation parts

function AnnouncementSlide({ label, children }: { label: string; children: React.ReactNode }) {
  const messages = useMessages();
  return (
    <CarouselItemPrimitive
      aria-label={label}
      render={(itemProps) => (
        <div
          {...(itemProps as React.ComponentProps<"div">)}
          aria-roledescription={
            itemProps["aria-roledescription"] ? messages.carouselSlideRole : undefined
          }
        />
      )}
      className="flex min-w-0 basis-full items-center"
    >
      {children}
    </CarouselItemPrimitive>
  );
}

const STEP = (size: AnnouncementSize, className?: string) =>
  cn(
    buttonVariants({ variant: "ghost", size: BUTTON_SIZE[size] }),
    "text-current aria-disabled:opacity-50",
    // The arrows hide on a narrow screen, and the pause toggle stays.
    "hidden sm:inline-flex",
    className,
  );

function AnnouncementStep({
  direction,
  size,
}: {
  direction: "previous" | "next";
  size: AnnouncementSize;
}) {
  const messages = useMessages();
  const Step = direction === "previous" ? CarouselPreviousPrimitive : CarouselNextPrimitive;
  return (
    <Step
      aria-label={
        direction === "previous" ? messages.announcementPrevious : messages.announcementNext
      }
      className={STEP(size)}
    >
      <Icon icon={direction === "previous" ? ChevronLeftIcon : ChevronRightIcon} />
    </Step>
  );
}

function AnnouncementPlayToggle({ size }: { size: AnnouncementSize }) {
  const messages = useMessages();
  return (
    <CarouselPlayTogglePrimitive
      className={cn(buttonVariants({ variant: "ghost", size: BUTTON_SIZE[size] }), "text-current")}
    >
      {(state: { playing: boolean }) => (
        <>
          <Icon icon={state.playing ? PauseIcon : PlayIcon} />
          <span className="sr-only">
            {state.playing ? messages.announcementPause : messages.announcementPlay}
          </span>
        </>
      )}
    </CarouselPlayTogglePrimitive>
  );
}

// ---------------------------------------------------------------------------------------------
// One announcement

type AnnouncementBarMessageProps = Omit<React.ComponentProps<"div">, "className"> &
  ItemOptions & {
    className?: string;
    /** Called after the action's own `onClick`. `AnnouncementBar` passes its `onAction` through it. */
    onActionPress?: () => void;
    /** Called once when the countdown reaches zero. */
    onCountdownEnd?: () => void;
  };

// A badge on a fill takes the fill as its text and the text as its fill, so it stays visible.
// Anywhere else it is the solid badge of the tone.
const BADGE_VARIANT = {
  neutral: "default",
  info: "info",
  success: "success",
  warning: "warning",
  destructive: "destructive",
} as const;

/**
 * One announcement: an icon, a badge, a short text, a countdown and a call to action, in a row that
 * wraps on a narrow bar. `AnnouncementBar` lays out `messages` with it; use it yourself, as the
 * children of the bar, for a layout of your own.
 */
function AnnouncementBarMessage({
  className,
  icon: iconProp,
  badge,
  countdown,
  action,
  onActionPress,
  onCountdownEnd,
  children,
  ...props
}: AnnouncementBarMessageProps) {
  const { tone, variant, size, icon: barIcon } = useBar();
  const messages = useMessages();
  const chosen = iconProp === undefined ? barIcon : iconProp;
  const toneIcon = tone === "neutral" ? undefined : ICONS[tone];
  const names: Record<AnnouncementTone, string | undefined> = {
    neutral: undefined,
    info: messages.announcementInfo,
    success: messages.announcementSuccess,
    warning: messages.announcementWarning,
    destructive: messages.announcementDestructive,
  };
  const iconNode =
    chosen === false ? null : chosen !== undefined ? (
      chosen
    ) : toneIcon ? (
      <Icon icon={toneIcon} />
    ) : null;
  const solid = variant === "solid";
  const onClick = (event: React.MouseEvent<HTMLElement>) => {
    action?.onClick?.(event);
    onActionPress?.();
  };

  return (
    <div
      data-slot="announcement-bar-message"
      className={cn(
        "flex min-w-0 flex-1 flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center",
        "max-sm:justify-start max-sm:text-start",
        className,
      )}
      {...props}
    >
      {names[tone] ? <span className="sr-only">{names[tone]}:</span> : null}
      {iconNode ? (
        <span
          data-slot="announcement-bar-icon"
          aria-hidden="true"
          className={cn(
            "flex h-lh shrink-0 items-center [&_svg]:size-(--ok-announcement-bar-icon) [&_svg]:shrink-0",
            // On the wash the icon carries the tone; on the fill it takes the color of the text.
            solid ? "text-current" : TONE[tone].ink,
          )}
        >
          {iconNode}
        </span>
      ) : null}
      {badge === undefined || badge === null ? null : typeof badge === "string" ? (
        <Badge
          data-slot="announcement-bar-badge"
          variant={BADGE_VARIANT[tone]}
          className={cn(solid && TONE[tone].inverse)}
        >
          {badge}
        </Badge>
      ) : (
        badge
      )}
      <span data-slot="announcement-bar-text" className="min-w-0 text-pretty">
        {children}
      </span>
      {countdown ? (
        <AnnouncementBarCountdown
          to={countdown.to}
          label={countdown.label}
          onEnd={onCountdownEnd}
        />
      ) : null}
      {action ? (
        <Button
          variant="link"
          size={ACTION_SIZE[size]}
          className="font-semibold text-current underline decoration-1 underline-offset-4"
          onClick={onClick}
          render={
            action.href === undefined ? undefined : (
              <a href={action.href} target={action.target} rel={action.rel} />
            )
          }
        >
          {action.label}
          <Icon icon={ChevronRightIcon} data-icon="inline-end" />
        </Button>
      ) : null}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// Countdown

type AnnouncementBarCountdownProps = Omit<React.ComponentProps<"span">, "className"> & {
  className?: string;
  to: Date | number | string;
  label?: string;
  /** Called once when it reaches zero. The countdown then leaves, with its label. */
  onEnd?: () => void;
};

/**
 * A live countdown in days, hours, minutes and seconds, ticking once a second on the second. A
 * `timer` that is not a live region, with a spoken label in days, hours and minutes that changes
 * only when a minute does. It shows dashes until it has mounted, so the server and the client agree.
 */
function AnnouncementBarCountdown({
  className,
  to,
  label,
  onEnd,
  ...props
}: AnnouncementBarCountdownProps) {
  const locale = useLocale();
  const target = new Date(to).getTime();
  const [now, setNow] = React.useState<number | null>(null);
  const ended = now !== null && now >= target;
  const announced = React.useRef(false);
  const onEndRef = React.useRef(onEnd);
  React.useEffect(() => {
    onEndRef.current = onEnd;
  });

  React.useEffect(() => {
    if (Number.isNaN(target)) return;
    let timeout: ReturnType<typeof setTimeout>;
    const tick = () => {
      const current = Date.now();
      setNow(current);
      if (current < target) timeout = setTimeout(tick, 1000 - (current % 1000) + 10);
    };
    tick();
    return () => clearTimeout(timeout);
  }, [target]);

  React.useEffect(() => {
    if (ended && !announced.current) {
      announced.current = true;
      onEndRef.current?.();
    }
  }, [ended]);

  const latin = `${locale}-u-nu-latn`;
  const text = React.useMemo(() => {
    if (now === null || Number.isNaN(target)) return null;
    const remaining = Math.max(0, Math.ceil((target - now) / 1000));
    return {
      days: Math.floor(remaining / 86400),
      hours: Math.floor((remaining % 86400) / 3600),
      minutes: Math.floor((remaining % 3600) / 60),
      seconds: remaining % 60,
    };
  }, [now, target]);

  const spoken = React.useMemo(() => {
    if (!text) return "";
    const unit = (value: number, name: "day" | "hour" | "minute" | "second") =>
      new Intl.NumberFormat(latin, {
        style: "unit",
        unit: name,
        unitDisplay: "long",
        useGrouping: false,
      }).format(value);
    const parts = [
      text.days ? unit(text.days, "day") : "",
      text.hours ? unit(text.hours, "hour") : "",
      text.minutes ? unit(text.minutes, "minute") : "",
    ].filter(Boolean);
    const words = parts.length ? parts : [unit(text.seconds, "second")];
    return new Intl.ListFormat(locale, { style: "long", type: "conjunction" }).format(words);
  }, [text, latin, locale]);

  if (ended || Number.isNaN(target)) return null;

  const two = new Intl.NumberFormat(latin, { minimumIntegerDigits: 2, useGrouping: false });
  const days = text?.days
    ? new Intl.NumberFormat(latin, {
        style: "unit",
        unit: "day",
        unitDisplay: "narrow",
        useGrouping: false,
      }).format(text.days)
    : null;
  const digits = text
    ? `${two.format(text.hours)}:${two.format(text.minutes)}:${two.format(text.seconds)}`
    : "––:––:––";

  return (
    <span
      data-slot="announcement-bar-countdown"
      role="timer"
      aria-live="off"
      className={cn("inline-flex items-center gap-1.5", className)}
      {...props}
    >
      {label ? <span aria-hidden="true">{label}</span> : null}
      <bdi dir="ltr" aria-hidden="true" className="font-semibold tabular-nums">
        {days ? `${days} ` : ""}
        {digits}
      </bdi>
      <span className="sr-only">{[label, spoken].filter(Boolean).join(" ")}</span>
    </span>
  );
}

export {
  AnnouncementBar,
  AnnouncementBarCountdown,
  AnnouncementBarMessage,
  clearAnnouncementDismissal,
  isDismissed,
};
export type {
  Announcement,
  AnnouncementAction,
  AnnouncementBarCountdownProps,
  AnnouncementBarMessageProps,
  AnnouncementBarProps,
  AnnouncementPosition,
  AnnouncementSize,
  AnnouncementTone,
  AnnouncementVariant,
  CountdownOptions,
};
