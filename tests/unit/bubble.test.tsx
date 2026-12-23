// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import {
  Bubble,
  BubbleContent,
  BubbleGroup,
  BubbleMeta,
  BubbleQuote,
  BubbleReaction,
  BubbleReactions,
  BubbleTyping,
  type BubbleDeliveryStatus,
  type BubbleVariant,
} from "../../registry/okui/components/bubble";
import { ar, en } from "../../registry/okui/lib/messages";

const html = (node: React.ReactElement) => renderToStaticMarkup(node);

describe("Bubble", () => {
  test("renders flat variants with fills and tones, never borders or shadows", () => {
    const variants: BubbleVariant[] = [
      "default",
      "secondary",
      "muted",
      "tinted",
      "ghost",
      "info",
      "success",
      "warning",
      "destructive",
    ];
    for (const variant of variants) {
      const out = html(
        <Bubble variant={variant}>
          <BubbleContent>Message</BubbleContent>
        </Bubble>,
      );
      expect(out).toContain(`data-variant="${variant}"`);
      expect(out).not.toMatch(/\bshadow-(2xs|xs|sm|md|lg|xl|2xl)\b/);
    }

    expect(
      html(
        <Bubble variant="default">
          <BubbleContent>Primary</BubbleContent>
        </Bubble>,
      ),
    ).toContain("bg-primary");
    expect(
      html(
        <Bubble variant="secondary">
          <BubbleContent>Secondary</BubbleContent>
        </Bubble>,
      ),
    ).toContain("bg-(--ok-fill-2)");
    expect(
      html(
        <Bubble variant="muted">
          <BubbleContent>Muted</BubbleContent>
        </Bubble>,
      ),
    ).toContain("bg-(--ok-fill-1)");
    expect(
      html(
        <Bubble variant="tinted">
          <BubbleContent>Tinted</BubbleContent>
        </Bubble>,
      ),
    ).toContain("bg-primary/10");
    expect(
      html(
        <Bubble variant="ghost">
          <BubbleContent>Ghost</BubbleContent>
        </Bubble>,
      ),
    ).toContain("w-full max-w-none");
  });

  test("status tones switch between soft and solid appearances", () => {
    const soft = html(
      <Bubble variant="destructive" appearance="soft">
        <BubbleContent>Error</BubbleContent>
      </Bubble>,
    );
    expect(soft).toContain("bg-(--ok-fill-1)");
    expect(soft).toContain("text-danger");

    const solid = html(
      <Bubble variant="destructive" appearance="solid">
        <BubbleContent>Error</BubbleContent>
      </Bubble>,
    );
    expect(solid).toContain("bg-danger");
    expect(solid).toContain("text-danger-foreground");
  });

  test("supports start and end alignment, group inheritance, and child overrides", () => {
    const start = html(
      <Bubble align="start">
        <BubbleContent>In</BubbleContent>
      </Bubble>,
    );
    expect(start).toContain('data-align="start"');
    expect(start).toContain("self-start");

    const end = html(
      <Bubble align="end">
        <BubbleContent>Out</BubbleContent>
      </Bubble>,
    );
    expect(end).toContain('data-align="end"');
    expect(end).toContain("self-end");
    expect(end).toContain("ms-auto");

    const grouped = html(
      <BubbleGroup align="end">
        <Bubble>
          <BubbleContent>Inherited</BubbleContent>
        </Bubble>
        <Bubble align="start">
          <BubbleContent>Overridden</BubbleContent>
        </Bubble>
      </BubbleGroup>,
    );
    expect(grouped).toContain('data-align="end"');
    expect(grouped).toContain('data-align="start"');
  });

  test("applies logical tail corners, sizes, maxWidth, selected state, and dir=auto", () => {
    const startTail = html(
      <Bubble align="start" shape="tail" size="sm" maxWidth="compact" selected>
        <BubbleContent>مرحبا</BubbleContent>
      </Bubble>,
    );
    expect(startTail).toContain("rounded-es-(--ok-bubble-tail)");
    expect(startTail).toContain("ok-step-xs");
    expect(startTail).toContain("max-w-3/5");
    expect(startTail).toContain('data-selected=""');
    expect(startTail).toContain("outline-primary");
    expect(startTail).toContain('dir="auto"');

    const endTail = html(
      <Bubble align="end" shape="tail" size="lg" maxWidth="wide" dir="ltr">
        <BubbleContent>Hello</BubbleContent>
      </Bubble>,
    );
    expect(endTail).toContain("rounded-ee-(--ok-bubble-tail)");
    expect(endTail).toContain("ok-step-base");
    expect(endTail).toContain("max-w-11/12");
    expect(endTail).toContain('dir="ltr"');
  });

  test("BubbleContent supports polymorphic render with interactive hover and focus styles", () => {
    const button = html(
      <Bubble variant="muted">
        <BubbleContent render={<button type="button" />}>Quick reply</BubbleContent>
      </Bubble>,
    );
    expect(button).toContain("<button");
    expect(button).toContain('type="button"');
    expect(button).toContain("ok-hover");
    expect(button).toContain("ok-press");
    expect(button).toContain("focus-visible:outline-(--ok-mark)");

    const link = html(
      <Bubble variant="tinted">
        <BubbleContent render={<a href="https://ui.omqkhafi.dev" />}>Open docs</BubbleContent>
      </Bubble>,
    );
    expect(link).toContain("<a");
    expect(link).toContain('href="https://ui.omqkhafi.dev"');
  });

  test("uses logical CSS classes only", () => {
    const out = html(
      <BubbleGroup align="end">
        <Bubble variant="default" shape="tail">
          <BubbleContent>
            <BubbleQuote author="Nadia">Earlier text</BubbleQuote>
            <span>Reply</span>
            <BubbleMeta time="14:03" edited status="read" />
          </BubbleContent>
          <BubbleReactions side="top" align="start">
            <BubbleReaction label="Thumbs up" count={3} pressed>
              👍
            </BubbleReaction>
          </BubbleReactions>
        </Bubble>
      </BubbleGroup>,
    );
    expect(out).not.toMatch(
      /\b(ml|mr|pl|pr)-\d|text-(left|right)|rounded-(l|r|tl|tr|bl|br)\b|border-(l|r)\b/,
    );
  });
});

describe("BubbleQuote and BubbleMeta", () => {
  test("BubbleQuote renders author, excerpt, and interactive aria-label", () => {
    const out = html(
      <Bubble>
        <BubbleContent>
          <BubbleQuote author="Omar" render={<button type="button" />}>
            Original message
          </BubbleQuote>
        </BubbleContent>
      </Bubble>,
    );
    expect(out).toContain("<button");
    expect(out).toContain(`aria-description="${en.bubble.replyTo("Omar")}"`);
    expect(out).toContain("Omar");
    expect(out).toContain("Original message");
  });

  test("BubbleMeta formats timestamps, edited flag, and every delivery status with screen-reader text", () => {
    const statuses: BubbleDeliveryStatus[] = ["sending", "sent", "delivered", "read", "failed"];
    for (const status of statuses) {
      const out = html(
        <Bubble variant="secondary">
          <BubbleContent>
            <span>Hello</span>
            <BubbleMeta time="09:15" edited status={status} />
          </BubbleContent>
        </Bubble>,
      );
      expect(out).toContain("ok-figures");
      expect(out).toContain("09:15");
      expect(out).toContain(en.bubble.edited);
      expect(out).toContain(en.bubble[status]);
    }

    const insideSolid = html(
      <Bubble variant="default">
        <BubbleContent>
          <BubbleMeta time="09:15" />
        </BubbleContent>
      </Bubble>,
    );
    expect(insideSolid).toContain("opacity-80");

    const outsideSolid = html(
      <Bubble variant="default">
        <BubbleContent>Hi</BubbleContent>
        <BubbleMeta time="09:15" />
      </Bubble>,
    );
    expect(outsideSolid).toContain("text-muted-foreground");
    expect(outsideSolid).toContain("order-last");
  });
});

describe("BubbleReactions, BubbleReaction, and BubbleTyping", () => {
  test("BubbleReactions anchors to top or bottom and start or end without shadows", () => {
    const topStart = html(
      <Bubble>
        <BubbleContent>Hi</BubbleContent>
        <BubbleReactions side="top" align="start">
          <BubbleReaction label="Thumbs up">👍</BubbleReaction>
        </BubbleReactions>
      </Bubble>,
    );
    expect(topStart).toContain('data-side="top"');
    expect(topStart).toContain('data-align="start"');
    expect(topStart).toContain("order-first");
    expect(topStart).toContain("ok-over-content");
    expect(topStart).not.toMatch(/\bshadow-(2xs|xs|sm|md|lg|xl|2xl)\b/);
  });

  test("BubbleReaction distinguishes static spans from toggle buttons with counts", () => {
    const staticOut = html(
      <BubbleReactions>
        <BubbleReaction label="Fire" count={4}>
          🔥
        </BubbleReaction>
      </BubbleReactions>,
    );
    expect(staticOut).toContain('role="img"');
    expect(staticOut).toContain(`aria-label="${en.bubble.reactionCount("Fire", 4)}"`);
    expect(staticOut).not.toContain("<button");

    const interactiveOut = html(
      <BubbleReactions>
        <BubbleReaction label="Like" count={2} pressed onPressedChange={() => {}}>
          👍
        </BubbleReaction>
      </BubbleReactions>,
    );
    expect(interactiveOut).toContain("<button");
    expect(interactiveOut).toContain('aria-pressed="true"');
    expect(interactiveOut).toContain(`aria-label="${en.bubble.reactionCount("Like", 2)}"`);
    expect(interactiveOut).toContain('<bdi dir="ltr"');
  });

  test("BubbleTyping wraps itself once and announces sender when given", () => {
    const direct = html(
      <Bubble variant="secondary">
        <BubbleTyping sender="Sara" />
      </Bubble>,
    );
    expect(direct.match(/data-slot="bubble-content"/g)?.length).toBe(1);
    expect(direct).toContain(en.bubble.typingBy("Sara"));

    const nested = html(
      <Bubble variant="secondary">
        <BubbleContent>
          <BubbleTyping />
        </BubbleContent>
      </Bubble>,
    );
    expect(nested.match(/data-slot="bubble-content"/g)?.length).toBe(1);
    expect(nested).toContain(en.bubble.typing);
  });
});

describe("bubble messages", () => {
  test("both English and Arabic provide every bubble string", () => {
    for (const key of Object.keys(en.bubble) as (keyof typeof en.bubble)[]) {
      const enVal = en.bubble[key];
      const arVal = ar.bubble[key];
      const english =
        typeof enVal === "function"
          ? key === "reactionCount"
            ? (enVal as (label: string, count: number) => string)("Like", 3)
            : (enVal as (name: string) => string)("Sara")
          : enVal;
      const arabic =
        typeof arVal === "function"
          ? key === "reactionCount"
            ? (arVal as (label: string, count: number) => string)("إعجاب", 3)
            : (arVal as (name: string) => string)("سارة")
          : arVal;
      expect(english.length).toBeGreaterThan(0);
      expect(arabic).toMatch(/[؀-ۿ]/);
    }
  });
});
