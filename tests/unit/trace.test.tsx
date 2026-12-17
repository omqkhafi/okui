// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceItem,
  TraceLine,
  TraceLink,
  TraceStatic,
  TraceTitle,
} from "../../registry/okui/components/trace";
import { ar, en } from "../../registry/okui/lib/messages";

const line = (status?: "running" | "error" | "pending") =>
  renderToStaticMarkup(
    <TraceLine status={status}>
      <TraceIcon />
      <TraceTitle>Ran build</TraceTitle>
      <TraceDescription>2.1s</TraceDescription>
    </TraceLine>,
  );

const row = (props: { running?: boolean; open?: boolean; defaultOpen?: boolean }) =>
  renderToStaticMarkup(
    <Trace>
      <TraceItem>
        <TraceCollapsible {...props}>
          <TraceCollapsibleTrigger>
            <TraceLine>
              <TraceIcon />
              <TraceTitle>Thought</TraceTitle>
            </TraceLine>
          </TraceCollapsibleTrigger>
          <TraceCollapsibleContent>The detail</TraceCollapsibleContent>
        </TraceCollapsible>
      </TraceItem>
    </Trace>,
  );

describe("TraceLine", () => {
  test("is a plain span, not a control", () => {
    const html = line();
    expect(html).toContain("<span");
    expect(html).not.toContain("<button");
    expect(html).not.toContain("tabindex");
  });

  test("carries its status as an attribute and shows it with more than color", () => {
    expect(line("running")).toContain('data-status="running"');
    expect(line("error")).toContain('data-status="error"');
    expect(line("pending")).toContain('data-status="pending"');
    expect(line()).not.toContain("data-status");
    // Running shimmers the title, and the icon is a spinner rather than a dot.
    expect(line("running")).toContain("ok-text-shimmer");
    expect(line("error")).not.toContain("ok-text-shimmer");
    expect(line("running")).toContain("ok-loader");
    expect(line("error")).toContain("<svg");
    expect(line("pending")).toContain("<svg");
  });

  test("hides the icon from assistive technology, so the title is the name", () => {
    for (const status of [undefined, "running", "error", "pending"] as const) {
      const html = line(status);
      const icons = html.match(/<[^>]*data-slot="trace-icon"[^>]*>/g) ?? [];
      expect(icons.length).toBe(1);
      expect(icons[0]).toContain('aria-hidden="true"');
    }
  });
});

describe("TraceCollapsible", () => {
  const open = (html: string) => html.match(/aria-expanded="(true|false)"/)?.[1];

  test("starts closed", () => {
    expect(open(row({}))).toBe("false");
  });

  test("follows the work: open while it runs, closed when it is done", () => {
    expect(open(row({ running: true }))).toBe("true");
    expect(open(row({ running: false }))).toBe("false");
  });

  test("open and defaultOpen decide when given", () => {
    expect(open(row({ running: true, open: false }))).toBe("false");
    expect(open(row({ running: false, open: true }))).toBe("true");
    expect(open(row({ defaultOpen: true }))).toBe("true");
  });

  test("lists the steps as a list", () => {
    const html = row({});
    expect(html).toContain("<ul");
    expect(html).toContain("<li");
  });
});

describe("TraceLink", () => {
  test("is a link rendered through Button", () => {
    const html = renderToStaticMarkup(
      <TraceLink href="/docs">
        <TraceLine>
          <TraceTitle>Read the docs</TraceTitle>
        </TraceLine>
      </TraceLink>,
    );
    expect(html).toContain("<a ");
    expect(html).toContain('href="/docs"');
    expect(html).not.toContain("_blank");
    expect(html).not.toContain("opens in a new tab");
  });

  test("an external link opens in a new tab and says so", () => {
    const html = renderToStaticMarkup(
      <TraceLink href="https://example.com" external>
        <TraceLine>
          <TraceTitle>Example</TraceTitle>
        </TraceLine>
      </TraceLink>,
    );
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain(en.trace.opensInNewTab);
  });
});

describe("messages", () => {
  test("both languages say the link opens in a new tab", () => {
    expect(en.trace.opensInNewTab.length).toBeGreaterThan(0);
    expect(ar.trace.opensInNewTab).toMatch(/[؀-ۿ]/);
  });
});

describe("TraceStatic", () => {
  test("is a span on the row ladder, so a plain line is as tall as a TraceLine", () => {
    const out = renderToStaticMarkup(<TraceStatic>Thought for 3s</TraceStatic>);
    expect(out).toContain('data-slot="trace-static"');
    expect(out).toContain("<span");
    expect(out).toContain("min-h-(--ok-row-sm)");
    expect(out).toContain("Thought for 3s");
  });
});
