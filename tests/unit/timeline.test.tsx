// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import {
  Timeline,
  TimelineConnector,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
  createTimelineController,
} from "../../registry/okui/components/timeline";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";

const source = readFileSync("registry/okui/components/timeline.tsx", "utf8");

function events(
  statuses: ("complete" | "current" | "upcoming" | undefined)[] = [undefined, undefined],
) {
  return statuses.map((status, index) => (
    <TimelineItem key={index} status={status}>
      <TimelineMarker />
      <TimelineConnector />
      <TimelineTitle>Event {index + 1}</TimelineTitle>
      <TimelineTime dateTime="2026-11-10">Nov 10</TimelineTime>
      <TimelineDescription>What happened</TimelineDescription>
    </TimelineItem>
  ));
}

const html = (
  props: Partial<React.ComponentProps<typeof Timeline>> = {},
  statuses?: Parameters<typeof events>[0],
) =>
  renderToStaticMarkup(
    <Timeline aria-label="Activity" {...props}>
      {events(statuses)}
    </Timeline>,
  );

describe("Timeline", () => {
  test("is a named list of list items, and each event is named by its title", () => {
    const out = html();
    expect(out).toContain('role="list"');
    expect(out).toContain('aria-label="Activity"');
    expect(out.match(/role="listitem"/g)).toHaveLength(2);
    expect(out).toContain("aria-labelledby=");
    expect(out).toContain('data-slot="timeline-item"');
    expect(out).toContain("<time");
  });

  test("markers and connectors are hidden from a screen reader", () => {
    const out = html();
    expect(out).toMatch(/data-slot="timeline-marker"[^>]*aria-hidden="true"/);
    expect(out).toMatch(/data-slot="timeline-connector"[^>]*aria-hidden="true"/);
  });

  test("the current event is the current step and the status marks every part", () => {
    const out = html({}, ["complete", "current", "upcoming"]);
    expect(out.match(/aria-current="step"/g)).toHaveLength(1);
    expect(out).toContain("data-complete");
    expect(out).toContain("data-current");
    expect(out).toContain("data-upcoming");
  });

  test("a screen reader hears the status after the title, in the language of the page", () => {
    const english = html({}, ["current", "upcoming"]);
    expect(english).toContain('<span class="sr-only"> (in progress)</span>');
    expect(english).toContain('<span class="sr-only"> (upcoming)</span>');
    const arabic = renderToStaticMarkup(
      <MessagesProvider lang="ar">
        <Timeline aria-label="x">{events(["complete"])}</Timeline>
      </MessagesProvider>,
    );
    expect(arabic).toContain('<span class="sr-only"> (مكتمل)</span>');
    expect(html({}, [undefined])).not.toContain("sr-only");
  });

  test("statusLabel writes its own text, or false leaves the status out", () => {
    const own = renderToStaticMarkup(
      <Timeline aria-label="x">
        <TimelineItem status="current" statusLabel="latest">
          <TimelineTitle>Version 2.4</TimelineTitle>
        </TimelineItem>
      </Timeline>,
    );
    expect(own).toContain("(latest)");
    const none = renderToStaticMarkup(
      <Timeline aria-label="x">
        <TimelineItem status="current" statusLabel={false}>
          <TimelineTitle>Shipped, in progress</TimelineTitle>
        </TimelineItem>
      </Timeline>,
    );
    expect(none).not.toContain("sr-only");
  });

  test("a vertical timeline stacks the events and a horizontal one lays them in a row", () => {
    const vertical = html();
    expect(vertical).toContain('data-orientation="vertical"');
    expect(vertical).toContain("flex-col");
    const horizontal = html({ orientation: "horizontal" });
    expect(horizontal).toContain('data-orientation="horizontal"');
    expect(horizontal).toContain("grid-flow-col");
    expect(horizontal).toContain("row-span-7");
    expect(horizontal).toContain("grid-rows-subgrid");
  });

  test("align puts the events on one side of the line, or one side and then the other", () => {
    expect(html()).toContain("[--ok-timeline-content-col:2]");
    const end = html({ align: "end" });
    expect(end).toContain("[--ok-timeline-content-col:1]");
    expect(end).toContain("text-end");
    const alternate = html({ align: "alternate" });
    expect(alternate).toContain("even:[--ok-timeline-content-col:1]");
    expect(alternate).toContain("even:text-end");
    expect(html({ orientation: "horizontal", align: "end" })).toContain("[--ok-timeline-side:1]");
    expect(html({ orientation: "horizontal", align: "alternate" })).toContain(
      "even:[--ok-timeline-side:1]",
    );
  });

  test("the size sets the marker and its icon", () => {
    // A marker is a step of the badge or avatar ladder, and its icon five eighths of its box.
    expect(html({ size: "sm" })).toContain("[--ok-timeline-marker:var(--ok-badge-sm)]");
    expect(html()).toContain("[--ok-timeline-marker:var(--ok-badge-lg)]");
    expect(html({ size: "lg" })).toContain("[--ok-timeline-marker:var(--ok-avatar-md)]");
    expect(html()).toContain("[--ok-timeline-icon:calc(var(--ok-timeline-marker)*0.625)]");
  });

  test("a marker with children holds them, and an empty one draws a dot", () => {
    const out = renderToStaticMarkup(
      <Timeline aria-label="x">
        <TimelineItem>
          <TimelineMarker>
            <svg data-icon />
          </TimelineMarker>
        </TimelineItem>
      </Timeline>,
    );
    expect(out).toContain("<svg data-icon");
    expect(html()).toContain("empty:after:bg-current");
  });

  test("a feed is a named feed of articles, busy while it loads", () => {
    const out = html({ feed: true, busy: true });
    expect(out).toContain('role="feed"');
    expect(out).toContain('aria-busy="true"');
    expect(out.match(/role="article"/g)).toHaveLength(2);
    expect(html()).not.toContain("aria-busy");
  });

  test("the controller is the one of UI SDK", () => {
    expect(typeof createTimelineController().focus).toBe("function");
  });

  test("animate hides the events until they come in, and a custom render is left alone", () => {
    const out = html({ animate: true });
    expect(out).toContain("opacity:0.001");
    expect(out).toContain("translateY(12px)");
    expect(html()).not.toContain("opacity:0.001");
    expect(html({ animate: true, render: <section /> })).not.toContain("opacity:0.001");
  });

  test("the focus ring, the connector and the marker follow the theme", () => {
    const out = html();
    expect(out).toContain("ok-focus-ring");
    expect(out).toContain("group-last/item:hidden");
    expect(out).toContain("data-complete:bg-primary");
    expect(out).toContain("rounded-(--ok-radius-avatar)");
    expect(out).toContain("rounded-(--ok-radius-control)");
  });

  test("parts take the props of the UI SDK part, such as render", () => {
    const out = renderToStaticMarkup(
      <Timeline aria-label="x">
        <TimelineItem>
          <TimelineTitle render={<h3 />}>Heading</TimelineTitle>
        </TimelineItem>
      </Timeline>,
    );
    expect(out).toMatch(/<h3[^>]*data-slot="timeline-title"/);
  });

  test("uses logical sides and the theme's radius only", () => {
    expect(source).not.toMatch(/\b(ml|mr|pl|pr)-|text-(left|right)|rounded-[lr]\b|border-[lr]\b/);
    expect(source).not.toMatch(/-translate-x|translate-x-|\b(left|right)-/);
    expect(source).not.toMatch(/rounded(-(none|sm|md|lg|xl|2xl|3xl|full))?(\s|")/);
    expect(source).toContain("start-(--ok-timeline-line)");
    expect(source).toContain("ms-[calc(var(--ok-timeline-marker)");
  });

  test("the entrance is off under reduced motion and has no inline English", () => {
    expect(source).toContain("useReducedMotion");
    expect(source).toContain('reducedMotion="user"');
    expect(source).not.toMatch(/"(completed|in progress|upcoming)"/);
  });

  test("the messages exist in both languages", () => {
    for (const messages of [en, ar]) {
      expect(messages.timelineNeedsName.length).toBeGreaterThan(10);
      for (const status of ["complete", "current", "upcoming"] as const) {
        expect(messages.timelineStatus(status).length).toBeGreaterThan(2);
      }
    }
  });
});
