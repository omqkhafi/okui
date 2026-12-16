// SPDX-License-Identifier: Apache-2.0
"use client";

import { cva } from "class-variance-authority";
import { LazyMotion, MotionConfig, domAnimation, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import * as React from "react";

import { Button, type ButtonProps } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { useMessages } from "@/hooks/okui/use-messages";
import { AlertIcon } from "@/lib/okui/icons/alert";
import { FolderOpenIcon } from "@/lib/okui/icons/folder-open";
import { InboxIcon } from "@/lib/okui/icons/inbox";
import { LockIcon } from "@/lib/okui/icons/lock";
import { RocketIcon } from "@/lib/okui/icons/rocket";
import { SearchIcon } from "@/lib/okui/icons/search";
import { WifiOffIcon } from "@/lib/okui/icons/wifi-off";
import type { Messages } from "@/lib/okui/messages";
import { DURATION, EASE_OUT } from "@/lib/okui/motion";
import { cn } from "@/lib/utils";

type EmptyStatePreset = "no-results" | "no-data" | "error" | "offline" | "no-access" | "first-use";
type EmptyStateVariant = "bare" | "outline" | "dashed" | "soft";
type EmptyStateSize = "sm" | "md" | "lg";
type EmptyStateLive = "polite" | "assertive" | "off";

// A preset is an icon and two lines of text from the messages table, so it is in the page's
// language, and a live mode: what a person finds after they did something (a search, a request that
// failed, a connection that dropped) is announced, and what was simply there when the page loaded
// is not.
const PRESETS = {
  "no-results": {
    icon: SearchIcon,
    title: "emptyStateNoResultsTitle",
    description: "emptyStateNoResultsDescription",
    live: "polite",
  },
  "no-data": {
    icon: InboxIcon,
    title: "emptyStateNoDataTitle",
    description: "emptyStateNoDataDescription",
    live: "off",
  },
  error: {
    icon: AlertIcon,
    title: "emptyStateErrorTitle",
    description: "emptyStateErrorDescription",
    live: "polite",
  },
  offline: {
    icon: WifiOffIcon,
    title: "emptyStateOfflineTitle",
    description: "emptyStateOfflineDescription",
    live: "polite",
  },
  "no-access": {
    icon: LockIcon,
    title: "emptyStateNoAccessTitle",
    description: "emptyStateNoAccessDescription",
    live: "off",
  },
  "first-use": {
    icon: RocketIcon,
    title: "emptyStateFirstUseTitle",
    description: "emptyStateFirstUseDescription",
    live: "off",
  },
} as const satisfies Record<
  EmptyStatePreset,
  {
    icon: unknown;
    title: keyof Messages;
    description: keyof Messages;
    live: EmptyStateLive;
  }
>;

const ROLE: Record<EmptyStateLive, "status" | "alert" | undefined> = {
  polite: "status",
  assertive: "alert",
  off: undefined,
};

// Component tokens (rule 13). A size sets them from the semantic tokens, so every part reads the same
// numbers; class names are written out in full, since Tailwind finds classes by reading the source.
//   --ok-empty-state-px, -py  the padding of the box (`--ok-space-inset-*`)
//   --ok-empty-state-gap      the space after the media and before the actions (`--ok-space-stack-*`)
//   --ok-empty-state-media    the side of the media box
//   --ok-empty-state-icon     the icon in it, half of the box
//   --ok-empty-state-edge     the edge of `outline` and `dashed`, the strong border color
//   --ok-empty-state-media-bg what the media box is filled with, so it reads on the variant behind it
const emptyStateVariants = cva(
  [
    "group/empty relative min-w-0 ok-text text-foreground",
    "rounded-(--ok-radius-surface-lg) px-(--ok-empty-state-px) py-(--ok-empty-state-py)",
    "[--ok-empty-state-icon:calc(var(--ok-empty-state-media)/2)]",
  ],
  {
    variants: {
      variant: {
        // Only the content, on whatever is behind it: the page or a card. The media is a step of the fill,
        // which reads on either (the sunken surface is for the page level only, layer rule 3).
        bare: "[--ok-empty-state-media-bg:var(--ok-fill-2)]",
        // An edge on the page, in the strong border color so it is seen at 3:1.
        outline:
          "border border-(--ok-empty-state-edge) [--ok-empty-state-edge:var(--border-strong,var(--border))] [--ok-empty-state-media-bg:var(--ok-surface-sunken)]",
        // The same edge, dashed: a place where something is meant to go.
        dashed:
          "border border-dashed border-(--ok-empty-state-edge) [--ok-empty-state-edge:var(--border-strong,var(--border))] [--ok-empty-state-media-bg:var(--ok-surface-sunken)]",
        // A quiet surface, like a muted Card. The media sits on the page color so it reads on it.
        soft: "bg-(--ok-fill-1) [--ok-empty-state-media-bg:var(--ok-surface-page)]",
      },
      size: {
        sm: "[--ok-empty-state-px:var(--ok-space-inset-md)] [--ok-empty-state-py:var(--ok-space-inset-lg)] [--ok-empty-state-gap:var(--ok-space-stack-md)] [--ok-empty-state-media:var(--ok-control-xl)]",
        md: "[--ok-empty-state-px:var(--ok-space-inset-lg)] [--ok-empty-state-py:calc(var(--ok-space-inset-xl)*1.25)] [--ok-empty-state-gap:var(--ok-space-stack-lg)] [--ok-empty-state-media:var(--ok-control-2xl)]",
        lg: "[--ok-empty-state-px:var(--ok-space-inset-xl)] [--ok-empty-state-py:calc(var(--ok-space-inset-xl)*2)] [--ok-empty-state-gap:calc(var(--ok-space-stack-lg)*1.25)] [--ok-empty-state-media:calc(var(--ok-control-2xl)*4/3)]",
      },
      orientation: {
        vertical: "flex flex-col",
        // The media is the first column and everything else is the second.
        horizontal:
          "grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-(--ok-empty-state-gap) text-start [&>:not([data-slot=empty-state-media])]:col-start-2",
      },
      align: {
        center: "",
        start: "",
      },
      fill: {
        // Takes the height of its container and centers its content in it.
        true: "h-full min-h-0 flex-1 justify-center",
        false: "",
      },
    },
    compoundVariants: [
      { orientation: "vertical", align: "center", class: "items-center text-center" },
      { orientation: "vertical", align: "start", class: "items-start text-start" },
      { orientation: "horizontal", fill: true, class: "content-center" },
    ],
    defaultVariants: {
      variant: "bare",
      size: "md",
      orientation: "vertical",
      align: "center",
      fill: false,
    },
  },
);

type EmptyStateContextValue = {
  size: EmptyStateSize;
  preset: EmptyStatePreset | undefined;
  titleAs: "h2" | "h3" | "h4" | "div";
  animated: boolean;
  // False while the page is rendered by the server and hydrated: what is already there does not
  // animate in. A part that mounts later, after a change, does.
  fresh: boolean;
};

const EmptyStateContext = React.createContext<EmptyStateContextValue | null>(null);

function useEmptyState(): EmptyStateContextValue {
  const context = React.useContext(EmptyStateContext);
  if (!context) throw new Error("An empty state part must be used inside an EmptyState.");
  return context;
}

const noSubscription = () => () => {};
const yes = () => true;
const no = () => false;

type EmptyStateProps = React.ComponentProps<"div"> & {
  /** A ready-made state: its icon and its text, in the language of the page. Every part can still be replaced. */
  preset?: EmptyStatePreset;
  /** `bare` is the content alone, `outline` a solid edge, `dashed` a dashed edge, `soft` a quiet surface. */
  variant?: EmptyStateVariant;
  /** Padding, media and text: `sm`, `md` or `lg`. */
  size?: EmptyStateSize;
  /** `center` centers the content, `start` puts it at the inline-start. A horizontal one is always at the start. */
  align?: "center" | "start";
  /** `vertical` stacks the media above the text, `horizontal` puts it beside it. */
  orientation?: "vertical" | "horizontal";
  /** Takes the height of its container, a list, a table or a card, and centers its content in it. */
  fill?: boolean;
  /**
   * How a screen reader announces it. `polite` is `role="status"`, `assertive` is `role="alert"`,
   * `off` is no live region. A search that found nothing, a failed load and a lost connection are
   * `polite` by default, and the others `off`.
   */
  live?: EmptyStateLive;
  /** The level of the title when the preset or `EmptyStateTitle` has no `as` of its own. A heading level, or `div`. Defaults to `h3`. */
  titleAs?: "h2" | "h3" | "h4" | "div";
  /** The actions, below the text. A node of your own, usually `EmptyStateAction` buttons. */
  actions?: React.ReactNode;
  /** Plays a short entrance and replays it on the part that changes. Reduced motion is a fade. Defaults to `true`. */
  animated?: boolean;
};

/**
 * What a list, a table or a screen shows when there is nothing to show: a search that found
 * nothing, data that is not there yet, a load that failed, a connection that dropped, a page a
 * person may not see, or a first visit. It has a media box, a title, a description and actions.
 *
 * Give it a `preset` and it is complete, or compose the parts yourself. For a message about the
 * page that still has content around it use an Alert, and for a single "no results" line inside a
 * Command or a Select keep the one they have.
 */
function EmptyState({
  className,
  preset,
  variant,
  size = "md",
  align = "center",
  orientation = "vertical",
  fill = false,
  live,
  titleAs = "h3",
  actions,
  animated = true,
  children,
  ref,
  ...props
}: EmptyStateProps) {
  const fresh = React.useSyncExternalStore(noSubscription, yes, no);
  const mode: EmptyStateLive = live ?? (preset ? PRESETS[preset].live : "off");

  const context = React.useMemo<EmptyStateContextValue>(
    () => ({ size, preset, titleAs, animated, fresh }),
    [size, preset, titleAs, animated, fresh],
  );

  const parts =
    children === undefined && preset ? (
      <>
        <EmptyStateMedia />
        <EmptyStateTitle />
        <EmptyStateDescription />
      </>
    ) : (
      children
    );

  return (
    <EmptyStateContext.Provider value={context}>
      <LazyMotion features={domAnimation}>
        <MotionConfig reducedMotion="user">
          <div
            data-slot="empty-state"
            data-preset={preset}
            data-variant={variant ?? "bare"}
            data-size={size}
            data-align={orientation === "horizontal" ? "start" : align}
            data-orientation={orientation}
            role={ROLE[mode]}
            className={cn(
              emptyStateVariants({ variant, size, orientation, align, fill }),
              className,
            )}
            ref={ref}
            {...props}
          >
            {parts}
            {actions ? <EmptyStateActions>{actions}</EmptyStateActions> : null}
          </div>
        </MotionConfig>
      </LazyMotion>
    </EmptyStateContext.Provider>
  );
}

// Every part comes in the same way: a short rise and fade, each a little after the one before it.
// Under reduced motion it is the fade alone. A part that is not animated is the plain element.
const MOTION = { div: m.div, h2: m.h2, h3: m.h3, h4: m.h4 } as const;

function Part({
  tag = "div",
  index,
  pop = false,
  ...props
}: { tag?: keyof typeof MOTION; index: number; pop?: boolean } & Record<string, unknown>) {
  const { animated, fresh } = useEmptyState();
  const reduced = useReducedMotion() ?? false;
  if (!animated) return React.createElement(tag, props);
  const from = reduced ? { opacity: 0 } : pop ? { opacity: 0, scale: 0.9 } : { opacity: 0, y: 8 };
  return React.createElement(MOTION[tag], {
    initial: fresh ? from : false,
    animate: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        duration: reduced ? DURATION.swapIn : DURATION.modal,
        ease: EASE_OUT,
        delay: reduced ? 0 : index * 0.06,
      },
    },
    ...props,
  });
}

type EmptyStateMediaProps = React.ComponentProps<"div"> & {
  /** `square` and `circle` are a box with the icon in it, `none` is only what you put in it: an image or an illustration. */
  shape?: "square" | "circle" | "none";
};

/**
 * The picture above or beside the text. With no children it shows the icon of the preset, or an
 * open folder. Put your own icon, image or illustration in it. It is decorative and hidden from
 * assistive technology; pass `aria-hidden={false}` and a label for one that says something.
 */
function EmptyStateMedia({
  className,
  shape = "square",
  children,
  ...props
}: EmptyStateMediaProps) {
  const { preset } = useEmptyState();
  const icon = preset ? PRESETS[preset].icon : FolderOpenIcon;
  return (
    <Part
      key={preset ?? "default"}
      index={0}
      pop
      data-slot="empty-state-media"
      data-shape={shape}
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center",
        "mb-(--ok-empty-state-gap) group-data-[orientation=horizontal]/empty:col-start-1 group-data-[orientation=horizontal]/empty:row-span-3 group-data-[orientation=horizontal]/empty:row-start-1 group-data-[orientation=horizontal]/empty:mb-0",
        "[&_img]:max-w-full",
        // A media with no box sets its own size, so nothing of it is resized.
        shape === "none"
          ? "text-muted-foreground"
          : "[&_svg]:size-(--ok-empty-state-icon) [&_svg]:shrink-0 size-(--ok-empty-state-media) bg-(--ok-empty-state-media-bg) text-muted-foreground",
        shape === "square" && "rounded-(--ok-radius-surface)",
        shape === "circle" && "rounded-(--ok-radius-full)",
        className,
      )}
      {...props}
    >
      {children ?? <Icon icon={icon} />}
    </Part>
  );
}

type EmptyStateTitleProps = React.ComponentProps<"div"> & {
  /** A heading level, or `div`. Defaults to the `titleAs` of the EmptyState, and that to `h3`. */
  as?: "h2" | "h3" | "h4" | "div";
};

/** The headline, a heading so a person can find it. With no children it is the title of the preset. */
function EmptyStateTitle({ className, as, children, ...props }: EmptyStateTitleProps) {
  const { preset, titleAs } = useEmptyState();
  const messages = useMessages();
  const text = children ?? (preset ? messages[PRESETS[preset].title] : undefined);
  if (text === undefined || text === null) return null;
  return (
    <Part
      // A new text is a new part, so it plays its entrance again and a screen reader reads it.
      key={typeof text === "string" ? text : undefined}
      tag={as ?? titleAs}
      index={1}
      data-slot="empty-state-title"
      className={cn(
        "min-w-0 font-medium text-balance text-foreground",
        "group-data-[size=sm]/empty:text-sm group-data-[size=md]/empty:text-base group-data-[size=lg]/empty:text-xl",
        className,
      )}
      {...props}
    >
      {text}
    </Part>
  );
}

/** The reason, in a sentence or two, and what to do. With no children it is the text of the preset. */
function EmptyStateDescription({ className, children, ...props }: React.ComponentProps<"div">) {
  const { preset } = useEmptyState();
  const messages = useMessages();
  const text = children ?? (preset ? messages[PRESETS[preset].description] : undefined);
  if (text === undefined || text === null) return null;
  return (
    <Part
      key={typeof text === "string" ? text : undefined}
      index={2}
      data-slot="empty-state-description"
      className={cn(
        "min-w-0 max-w-sm text-pretty text-muted-foreground",
        "mt-1.5 group-data-[size=sm]/empty:mt-1 group-data-[size=sm]/empty:text-xs group-data-[size=md]/empty:text-sm group-data-[size=lg]/empty:max-w-md group-data-[size=lg]/empty:text-base",
        "[&_p+p]:mt-2 [&_a]:underline [&_a]:underline-offset-2",
        className,
      )}
      {...props}
    >
      {text}
    </Part>
  );
}

/** The row of actions, under the text. It wraps, so two buttons stack on a narrow screen. */
function EmptyStateActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <Part
      index={3}
      data-slot="empty-state-actions"
      className={cn(
        "mt-(--ok-empty-state-gap) flex flex-wrap items-center gap-2",
        "group-data-[align=center]/empty:justify-center group-data-[align=start]/empty:justify-start",
        className,
      )}
      {...props}
    />
  );
}

const ACTION_SIZE = { sm: "sm", md: "default", lg: "lg" } as const satisfies Record<
  EmptyStateSize,
  ButtonProps["size"]
>;

/**
 * A Button for an empty state, as big as the state is. The first is the main action and takes the
 * default look; give the others `variant="outline"` or `"ghost"`. A link is `render={<a href="…" />}`.
 * It is a Button in everything else: an async `onClick` shows its pending state, and a destructive
 * action carries `data-agent-confirm`.
 */
function EmptyStateAction({ size, ...props }: ButtonProps) {
  const context = useEmptyState();
  return <Button size={size ?? ACTION_SIZE[context.size]} {...props} />;
}

export {
  EmptyState,
  EmptyStateAction,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateMedia,
  EmptyStateTitle,
  emptyStateVariants,
  useEmptyState,
};
export type {
  EmptyStateLive,
  EmptyStateMediaProps,
  EmptyStatePreset,
  EmptyStateProps,
  EmptyStateSize,
  EmptyStateTitleProps,
  EmptyStateVariant,
};
