// SPDX-License-Identifier: Apache-2.0

// The arithmetic of a chat's scrolling and the handle that drives it from outside. No DOM here, so
// each rule can be tested on numbers; `components/message-scroller.tsx` reads the page and calls these.

type ScrollBehaviorOption = "auto" | "smooth" | "instant";

type ScrollToItemOptions = {
  /** `start` puts the item at the top of the view (the default), `center` in the middle. */
  block?: "start" | "center";
  behavior?: ScrollBehaviorOption;
};

type ScrollToEndOptions = { behavior?: ScrollBehaviorOption };

/** What the scroller does when called from outside. Made by `createMessageScrollerController`. */
type MessageScrollerController = {
  /** Scrolls to the item with this id. False when there is none. Stops following the end. */
  scrollToItem: (id: string, options?: ScrollToItemOptions) => boolean;
  /** Scrolls to the live edge and starts following it again. */
  scrollToEnd: (options?: ScrollToEndOptions) => void;
  /** Scrolls to the last anchor, where a new turn is put, with its peek of the one before. */
  scrollToAnchor: (options?: ScrollToEndOptions) => void;
  /** The id of the item at the top of the view, or null. */
  getCurrent: () => string | null;
  /** Used by the scroller to connect itself. Returns the function that disconnects it. */
  attach: (api: MessageScrollerApi) => () => void;
};

type MessageScrollerApi = Pick<
  MessageScrollerController,
  "scrollToItem" | "scrollToEnd" | "scrollToAnchor" | "getCurrent"
>;

function createMessageScrollerController(): MessageScrollerController {
  let api: MessageScrollerApi | null = null;
  return {
    scrollToItem: (id, options) => api?.scrollToItem(id, options) ?? false,
    scrollToEnd: (options) => api?.scrollToEnd(options),
    scrollToAnchor: (options) => api?.scrollToAnchor(options),
    getCurrent: () => api?.getCurrent() ?? null,
    attach(next) {
      api = next;
      return () => {
        if (api === next) api = null;
      };
    },
  };
}

/**
 * Where the view goes so that an anchor sits near the top. `peek` is how much of the item before
 * it stays in view above it, never more than that item is tall: the reader sees where the new turn
 * came from, and the new turn starts at the top.
 */
function anchorTarget(anchorTop: number, previousHeight: number, peek: number): number {
  const shown = Math.min(Math.max(peek, 0), Math.max(previousHeight, 0));
  return Math.max(0, anchorTop - shown);
}

/**
 * The empty room kept after the last item so that the view can reach `target` although the content
 * is shorter than that plus a screen. It is as tall as is missing and shrinks to nothing as the reply
 * grows into it, so the question stays at the top until the answer fills the view.
 */
function tailSpace(viewportHeight: number, contentHeight: number, target: number): number {
  return Math.max(0, Math.ceil(viewportHeight - (contentHeight - target)));
}

/** Whether the view is at the live edge, within `threshold` pixels. */
function isNearEnd(
  scrollTop: number,
  clientHeight: number,
  scrollHeight: number,
  threshold = 24,
): boolean {
  return scrollHeight - (scrollTop + clientHeight) <= threshold;
}

/**
 * How far to move the view so that a reference item stays where the reader saw it, after content
 * above it was added or changed size (history loaded above, an image that grew).
 */
function restoreDelta(itemTop: number, scrollTop: number, savedOffset: number): number {
  return itemTop - scrollTop - savedOffset;
}

/**
 * The index of the item at the top of the view: the first whose bottom edge is below `line`.
 * `tops` and `heights` are the items' offsets in order. Binary search, so a long chat costs a few reads.
 */
function itemAtLine(tops: ArrayLike<number>, heights: ArrayLike<number>, line: number): number {
  let low = 0;
  let high = tops.length - 1;
  let found = tops.length > 0 ? tops.length - 1 : -1;
  while (low <= high) {
    const middle = (low + high) >> 1;
    if ((tops[middle] ?? 0) + (heights[middle] ?? 0) > line) {
      found = middle;
      high = middle - 1;
    } else {
      low = middle + 1;
    }
  }
  return found;
}

export {
  anchorTarget,
  createMessageScrollerController,
  isNearEnd,
  itemAtLine,
  restoreDelta,
  tailSpace,
};
export type {
  MessageScrollerApi,
  MessageScrollerController,
  ScrollBehaviorOption,
  ScrollToEndOptions,
  ScrollToItemOptions,
};
