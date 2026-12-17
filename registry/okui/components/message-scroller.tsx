// SPDX-License-Identifier: Apache-2.0
"use client";

import * as React from "react";

import { Button } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";
import { ScrollArea } from "@/components/okui/scroll-area";
import { useMessages } from "@/hooks/okui/use-messages";
import { ChevronDownIcon } from "@/lib/okui/icons/chevron-down";
import {
  anchorTarget,
  createMessageScrollerController,
  isNearEnd,
  itemAtLine,
  restoreDelta,
  tailSpace,
  type MessageScrollerController,
  type ScrollBehaviorOption,
} from "@/lib/okui/message-scroller";
import { cn } from "@/lib/utils";

// The scrolling of a chat, by rules that keep it still unless the reader asks.
//
//  1. It moves only for a new turn (an anchor), for the live edge while the reader is at it, and
//     when the reader asks (the jump button, the controller).
//  2. A new anchor (the person's turn) goes near the top with a peek of the turn before it, and what
//     arrives after it comes in below the view, so the question stays and the answer fills in under it.
//  3. The live edge is followed only while the view is at it. Scrolling away, selecting text and
//     moving focus into the conversation each stop it; the jump button or reaching the end starts it.
//  4. A conversation opens at its last anchor, not at the bottom of a long reply.
//  5. History added above, or an image that grows, leaves what the reader sees where it was.
//  6. An item can be scrolled to by id, and the item at the top is told to the page.
//  7. Scrolling never renders React: the work is on the element, and a state changes only when the
//     jump button must show or hide. Items far from the end skip layout until they are near.
//  8. It is a `log`, busy while a reply arrives, reachable by keyboard.
//
// Flat: nothing in it draws a shadow, the button back to the latest included (a secondary Button on the
// control ladder, one rung of `icon-sm`).
//
// Component tokens (rule 13):
//   --ok-message-scroller-gap   the space between turns, set from the `gap` prop

const THRESHOLD = 24;

type MessageScrollerProps = Omit<React.ComponentProps<"div">, "children"> & {
  children?: React.ReactNode;
  /**
   * A handle from `useMessageScroller()` to scroll from outside: `scrollToItem(id)`, `scrollToEnd()`,
   * `scrollToAnchor()`, `getCurrent()`.
   */
  controller?: MessageScrollerController;
  /** A reply is arriving. Marks the log busy for a screen reader, which then waits for the end. */
  busy?: boolean;
  /**
   * Where a conversation opens: at its last anchor (`anchor`, the default; the end when none is
   * marked) or at the live edge (`end`).
   */
  initial?: "anchor" | "end";
  /** How many pixels of the turn before an anchor stay in view above it. Default 48. */
  peek?: number;
  /** How the view moves to a new anchor: `smooth` (the default; instant with reduced motion) or `instant`. */
  anchorBehavior?: "smooth" | "instant";
  /** The name of the log. Defaults to "Conversation". */
  label?: string;
  /** Called with the id of the item at the top of the view when it changes. */
  onCurrentChange?: (id: string | null) => void;
  /** The space between turns, any CSS length. Default 1.5rem. */
  gap?: string;
  /** Added to the content inside the scrolling view, such as padding. */
  contentClassName?: string;
  /** Hides the button that goes back to the latest. */
  jumpButton?: boolean;
};

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

/** A handle for `MessageScroller`, kept for the life of the component. */
function useMessageScroller(): MessageScrollerController {
  const [controller] = React.useState(createMessageScrollerController);
  return controller;
}

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function MessageScroller({
  children,
  controller,
  busy = false,
  initial = "anchor",
  peek = 48,
  anchorBehavior = "smooth",
  label,
  onCurrentChange,
  gap = "1.5rem",
  contentClassName,
  jumpButton = true,
  className,
  style,
  ...props
}: MessageScrollerProps) {
  const messages = useMessages();
  const viewportRef = React.useRef<HTMLDivElement>(null);
  const [away, setAway] = React.useState(false);
  const [own] = React.useState(createMessageScrollerController);
  const handle = controller ?? own;
  const options = React.useRef({ peek, anchorBehavior, initial, onCurrentChange });
  React.useEffect(() => {
    options.current = { peek, anchorBehavior, initial, onCurrentChange };
  });

  useIsomorphicLayoutEffect(() => {
    const viewport = viewportRef.current;
    const content = viewport?.firstElementChild as HTMLElement | null | undefined;
    if (!viewport || !content) return;
    const spacer = content.querySelector<HTMLElement>('[data-slot="message-scroller-spacer"]');
    if (!spacer) return;

    const items = () =>
      Array.from(content.querySelectorAll<HTMLElement>('[data-slot="message-scroller-item"]'));
    const lastAnchor = () =>
      items()
        .filter((item) => item.dataset.anchor !== undefined)
        .pop() ?? null;
    const behaviorOf = (behavior?: ScrollBehaviorOption): ScrollBehavior =>
      behavior === "instant" || prefersReducedMotion()
        ? "instant"
        : behavior === "smooth"
          ? "smooth"
          : "instant";

    let anchor: HTMLElement | null = null;
    let pending: HTMLElement | null = null;
    let following = false;
    let intent = 0;
    let smoothUntil = 0;
    let reference: { element: HTMLElement; offset: number } | null = null;
    let current: string | null = null;
    let frame = 0;

    const nearEnd = () =>
      isNearEnd(viewport.scrollTop, viewport.clientHeight, viewport.scrollHeight, THRESHOLD);

    // Where the view goes for the active anchor, and the room its answer will grow into.
    const targetOf = (element: HTMLElement) => {
      const list = items();
      const before = list[list.indexOf(element) - 1];
      const top = element.offsetTop;
      return anchorTarget(top, before ? before.offsetHeight : 0, options.current.peek);
    };
    const updateSpacer = () => {
      let height = 0;
      if (anchor?.isConnected) {
        const natural = content.offsetHeight - spacer.offsetHeight;
        height = tailSpace(viewport.clientHeight, natural, targetOf(anchor));
      }
      const next = `${height}px`;
      if (spacer.style.height !== next) spacer.style.height = next;
    };

    const scrollTo = (top: number, behavior: ScrollBehavior) => {
      smoothUntil = behavior === "smooth" ? performance.now() + 900 : 0;
      viewport.scrollTo({ top, behavior });
    };
    const toEnd = (behavior: ScrollBehavior) =>
      scrollTo(viewport.scrollHeight - viewport.clientHeight, behavior);

    const record = () => {
      const list = items();
      if (!list.length) {
        reference = null;
        return;
      }
      const index = itemAtLine(
        list.map((item) => item.offsetTop),
        list.map((item) => item.offsetHeight),
        viewport.scrollTop,
      );
      const element = list[index];
      if (element) reference = { element, offset: element.offsetTop - viewport.scrollTop };
      const id = element?.id || null;
      if (id !== current) {
        current = id;
        if (id) viewport.dataset.current = id;
        else delete viewport.dataset.current;
        options.current.onCurrentChange?.(id);
      }
    };

    const selecting = () => {
      const selection = document.getSelection();
      return Boolean(
        selection &&
        !selection.isCollapsed &&
        selection.anchorNode &&
        content.contains(selection.anchorNode),
      );
    };
    const focusInside = () => {
      const active = document.activeElement;
      return Boolean(active && active !== viewport && content.contains(active));
    };

    const layout = () => {
      if (pending?.isConnected) {
        anchor = pending;
        pending = null;
        updateSpacer();
        const top = targetOf(anchor);
        // The live edge is followed from the anchor only when the anchor's place is the edge: a
        // turn taller than the view stays at its top until the reader scrolls on.
        following = viewport.scrollHeight - viewport.clientHeight <= top + THRESHOLD;
        scrollTo(top, behaviorOf(options.current.anchorBehavior));
        record();
        return;
      }
      pending = null;
      updateSpacer();
      if (following && !selecting() && !focusInside()) {
        toEnd("instant");
      } else if (reference?.element.isConnected && performance.now() > smoothUntil) {
        const delta = restoreDelta(
          reference.element.offsetTop,
          viewport.scrollTop,
          reference.offset,
        );
        if (Math.abs(delta) > 0.5) viewport.scrollTop += delta;
      }
      record();
      setAway(!nearEnd());
    };

    // First paint: at the last anchor, or at the live edge.
    const first = options.current.initial === "anchor" ? lastAnchor() : null;
    if (first) {
      anchor = first;
      updateSpacer();
      viewport.scrollTop = targetOf(first);
      following = nearEnd();
    } else {
      anchor = null;
      viewport.scrollTop = viewport.scrollHeight;
      following = true;
    }
    record();
    setAway(!nearEnd());

    // A new anchor added after mount is a new turn. The reader's own scroll is told apart by input.
    const mutations = new MutationObserver((records) => {
      for (const change of records) {
        for (const node of change.addedNodes) {
          if (
            node instanceof HTMLElement &&
            node.dataset.slot === "message-scroller-item" &&
            node.dataset.anchor !== undefined
          ) {
            pending = node;
          }
        }
      }
    });
    mutations.observe(content, { childList: true });

    const resize = new ResizeObserver(layout);
    resize.observe(content);
    resize.observe(viewport);

    const touch = () => {
      intent = performance.now();
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const byUser = performance.now() - intent < 1200;
        if (byUser) {
          following = nearEnd();
          smoothUntil = 0;
        }
        record();
        setAway(!nearEnd());
      });
    };
    const onSelection = () => {
      if (selecting()) following = false;
    };
    const onFocusIn = (event: FocusEvent) => {
      if (event.target !== viewport) following = false;
    };
    const keys = (event: KeyboardEvent) => {
      if (["PageUp", "PageDown", "Home", "End", "ArrowUp", "ArrowDown", " "].includes(event.key))
        touch();
    };
    viewport.addEventListener("wheel", touch, { passive: true });
    viewport.addEventListener("touchstart", touch, { passive: true });
    viewport.addEventListener("touchmove", touch, { passive: true });
    viewport.addEventListener("pointerdown", touch, { passive: true });
    viewport.addEventListener("keydown", keys);
    viewport.addEventListener("scroll", onScroll, { passive: true });
    viewport.addEventListener("focusin", onFocusIn);
    document.addEventListener("selectionchange", onSelection);

    const detach = handle.attach({
      scrollToItem(id, itemOptions) {
        const element = items().find((item) => item.id === id);
        if (!element) return false;
        following = false;
        intent = 0;
        const top =
          itemOptions?.block === "center"
            ? element.offsetTop - (viewport.clientHeight - element.offsetHeight) / 2
            : element.offsetTop;
        // Room to reach it even when it is near the end.
        scrollTo(Math.max(0, top), behaviorOf(itemOptions?.behavior ?? "smooth"));
        return true;
      },
      scrollToEnd(endOptions) {
        following = true;
        toEnd(behaviorOf(endOptions?.behavior ?? "smooth"));
      },
      scrollToAnchor(endOptions) {
        const target = lastAnchor();
        if (!target) return;
        anchor = target;
        updateSpacer();
        const top = targetOf(target);
        following = viewport.scrollHeight - viewport.clientHeight <= top + THRESHOLD;
        scrollTo(top, behaviorOf(endOptions?.behavior ?? "smooth"));
      },
      getCurrent: () => current,
    });

    return () => {
      detach();
      mutations.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      viewport.removeEventListener("wheel", touch);
      viewport.removeEventListener("touchstart", touch);
      viewport.removeEventListener("touchmove", touch);
      viewport.removeEventListener("pointerdown", touch);
      viewport.removeEventListener("keydown", keys);
      viewport.removeEventListener("scroll", onScroll);
      viewport.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("selectionchange", onSelection);
    };
  }, [handle]);

  return (
    <div
      data-slot="message-scroller"
      className={cn("relative min-h-0", className)}
      style={{ ...style, "--ok-message-scroller-gap": gap } as React.CSSProperties}
      {...props}
    >
      <ScrollArea
        className="size-full"
        viewportRef={viewportRef}
        contentClassName={cn("relative px-4 py-4", contentClassName)}
        viewportClassName="ok-focus-ring"
        viewportProps={{
          role: "log",
          tabIndex: 0,
          "aria-label": label ?? messages.messageScroller.label,
          "aria-relevant": "additions",
          "aria-busy": busy || undefined,
        }}
      >
        {children}
        <div data-slot="message-scroller-spacer" aria-hidden className="shrink-0" />
      </ScrollArea>
      {jumpButton ? (
        <div
          data-slot="message-scroller-jump"
          data-visible={away ? "" : undefined}
          inert={!away}
          className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center opacity-0 transition-opacity duration-(--ok-dur-hover) ease-(--ok-ease-out) data-visible:pointer-events-auto data-visible:opacity-100 motion-reduce:transition-none"
        >
          <Button
            variant="secondary"
            size="icon-sm"
            agentConfirm={false}
            aria-label={messages.messageScroller.jumpToLatest}
            onClick={() => handle.scrollToEnd()}
          >
            <Icon icon={ChevronDownIcon} />
          </Button>
        </div>
      ) : null}
    </div>
  );
}

type MessageScrollerItemProps = React.ComponentProps<"div"> & {
  /**
   * Marks the item a new turn begins at, the person's. When one is added, the view moves to put it
   * near the top, and what follows arrives below. A conversation opens at its last anchor.
   */
  anchor?: boolean;
};

/**
 * One turn in a `MessageScroller`. Give it a stable `id` (for `scrollToItem` and the current
 * item), and `anchor` on the person's turn. Put a `Message` in it.
 */
function MessageScrollerItem({ anchor, className, ...props }: MessageScrollerItemProps) {
  return (
    <div
      data-slot="message-scroller-item"
      data-anchor={anchor ? "" : undefined}
      className={cn(
        "not-first:mt-(--ok-message-scroller-gap) nth-last-[n+5]:[contain-intrinsic-size:auto_8rem] nth-last-[n+5]:[content-visibility:auto]",
        className,
      )}
      {...props}
    />
  );
}

export { MessageScroller, MessageScrollerItem, useMessageScroller };
export type { MessageScrollerProps, MessageScrollerItemProps };
export { createMessageScrollerController } from "@/lib/okui/message-scroller";
export type { MessageScrollerController } from "@/lib/okui/message-scroller";
