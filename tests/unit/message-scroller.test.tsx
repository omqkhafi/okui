// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import {
  MessageScroller,
  MessageScrollerItem,
} from "../../registry/okui/components/message-scroller";
import {
  anchorTarget,
  createMessageScrollerController,
  isNearEnd,
  itemAtLine,
  restoreDelta,
  tailSpace,
} from "../../registry/okui/lib/message-scroller";
import { ar, en } from "../../registry/okui/lib/messages";

describe("anchorTarget", () => {
  test("puts the anchor at the top, with a peek of the turn before it", () => {
    expect(anchorTarget(1000, 300, 48)).toBe(952);
  });
  test("the peek is never more than the turn before is tall", () => {
    expect(anchorTarget(1000, 20, 48)).toBe(980);
    expect(anchorTarget(1000, 0, 48)).toBe(1000);
  });
  test("never goes above the top, and a negative peek is none", () => {
    expect(anchorTarget(10, 300, 48)).toBe(0);
    expect(anchorTarget(100, 300, -5)).toBe(100);
  });
});

describe("tailSpace", () => {
  test("is the room missing under the anchor so the view can reach it", () => {
    // 600 px view; content 1000 tall; the anchor wants the view at 900: 100 px of content remain, so 500 is missing.
    expect(tailSpace(600, 1000, 900)).toBe(500);
  });
  test("shrinks as the reply grows, and is gone when it fills the view", () => {
    expect(tailSpace(600, 1300, 900)).toBe(200);
    expect(tailSpace(600, 1500, 900)).toBe(0);
    expect(tailSpace(600, 2500, 900)).toBe(0);
  });
});

describe("isNearEnd", () => {
  test("is true at the end and within the threshold, false above", () => {
    expect(isNearEnd(400, 600, 1000)).toBe(true);
    expect(isNearEnd(380, 600, 1000)).toBe(true);
    expect(isNearEnd(300, 600, 1000)).toBe(false);
  });
  test("content shorter than the view is at its end", () => {
    expect(isNearEnd(0, 600, 300)).toBe(true);
  });
});

describe("restoreDelta", () => {
  test("is how far the reference moved from where the reader saw it", () => {
    // It was 40 px below the top of the view; history of 300 px arrived above.
    expect(restoreDelta(1340, 1000, 40)).toBe(300);
    expect(restoreDelta(1040, 1000, 40)).toBe(0);
  });
});

describe("itemAtLine", () => {
  const tops = [0, 100, 250, 400];
  const heights = [100, 150, 150, 200];
  test("finds the item whose bottom is below the line", () => {
    expect(itemAtLine(tops, heights, 0)).toBe(0);
    expect(itemAtLine(tops, heights, 99)).toBe(0);
    expect(itemAtLine(tops, heights, 100)).toBe(1);
    expect(itemAtLine(tops, heights, 300)).toBe(2);
  });
  test("is the last item past the end, and -1 for no items", () => {
    expect(itemAtLine(tops, heights, 9999)).toBe(3);
    expect(itemAtLine([], [], 10)).toBe(-1);
  });
});

describe("controller", () => {
  test("does nothing until a scroller attaches, then forwards, then lets go", () => {
    const controller = createMessageScrollerController();
    expect(controller.scrollToItem("a")).toBe(false);
    expect(controller.getCurrent()).toBeNull();
    const calls: string[] = [];
    const detach = controller.attach({
      scrollToItem: (id) => (calls.push(`item:${id}`), true),
      scrollToEnd: () => void calls.push("end"),
      scrollToAnchor: () => void calls.push("anchor"),
      getCurrent: () => "m2",
    });
    expect(controller.scrollToItem("m1")).toBe(true);
    controller.scrollToEnd();
    controller.scrollToAnchor();
    expect(controller.getCurrent()).toBe("m2");
    expect(calls).toEqual(["item:m1", "end", "anchor"]);
    detach();
    expect(controller.scrollToItem("m1")).toBe(false);
  });
  test("a second scroller replaces the first, and the first cannot detach it", () => {
    const controller = createMessageScrollerController();
    const api = (name: string) => ({
      scrollToItem: () => name === "b",
      scrollToEnd: () => {},
      scrollToAnchor: () => {},
      getCurrent: () => name,
    });
    const detachA = controller.attach(api("a"));
    controller.attach(api("b"));
    detachA();
    expect(controller.getCurrent()).toBe("b");
  });
});

describe("MessageScroller", () => {
  const html = (jump = true) =>
    renderToStaticMarkup(
      <MessageScroller busy jumpButton={jump}>
        <MessageScrollerItem id="m1" anchor>
          Question
        </MessageScrollerItem>
        <MessageScrollerItem id="m2">Answer</MessageScrollerItem>
      </MessageScroller>,
    );

  test("is a named log that is busy while a reply arrives and can be reached by keyboard", () => {
    const out = html();
    expect(out).toContain('role="log"');
    expect(out).toContain(`aria-label="${en.messageScroller.label}"`);
    expect(out).toContain('aria-relevant="additions"');
    expect(out).toContain('aria-busy="true"');
    expect(out).toContain('tabindex="0"');
  });

  test("its items keep their ids and say which is an anchor", () => {
    const out = html();
    expect(out).toContain('id="m1"');
    expect(out).toContain('id="m2"');
    expect(out.match(/data-anchor=""/g)?.length).toBe(1);
  });

  test("the room after the last turn is hidden from a screen reader", () => {
    expect(html()).toMatch(/data-slot="message-scroller-spacer"[^>]*aria-hidden="true"/);
  });

  test("the button back to the latest is out of reach while there is nothing below", () => {
    const out = html();
    expect(out).toContain('data-slot="message-scroller-jump"');
    expect(out).toMatch(/data-slot="message-scroller-jump"[^>]*inert=""/);
    expect(html(false)).not.toContain("message-scroller-jump");
  });

  test("uses logical classes only", () => {
    expect(html()).not.toMatch(
      /\b(ml|mr|pl|pr)-\d|text-(left|right)|rounded-(l|r)\b|border-(l|r)\b/,
    );
  });

  test("the messages exist in both languages", () => {
    expect(en.messageScroller.jumpToLatest.length).toBeGreaterThan(0);
    expect(ar.messageScroller.label).toMatch(/[؀-ۿ]/);
    expect(ar.messageScroller.jumpToLatest).toMatch(/[؀-ۿ]/);
  });
});
