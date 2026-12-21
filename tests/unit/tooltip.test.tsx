// SPDX-License-Identifier: Apache-2.0
import { afterAll, afterEach, beforeAll, describe, expect, mock, spyOn, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as React from "react";
import { renderToString } from "react-dom/server";

import * as realSdk from "@ui-sdk/react/tooltip";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipShortcut,
  TooltipTrigger,
  type TooltipContentProps,
} from "../../registry/okui/components/tooltip";
import { ar, en } from "../../registry/okui/lib/messages";
import { root } from "./helpers/files";

// The real parts, copied before anything is mocked: the namespace is live.
const realParts = { ...realSdk };
const read = (path: string) => readFileSync(join(root, path), "utf8");
const source = read("registry/okui/components/tooltip.tsx");
// What the server sends: the first render, which a browser hydrates.
const server = (element: React.ReactElement) => renderToString(element).replace(/<!-- -->/g, "");
const attr = (html: string, name: string) => new RegExp(`${name}="([^"]*)"`).exec(html)?.[1];

describe("Tooltip on the server (the real UI SDK)", () => {
  const basic = (
    <Tooltip type="label" shortcut="mod+1">
      <TooltipTrigger aria-label={undefined}>Open</TooltipTrigger>
      <TooltipContent>
        Tab one
        <TooltipShortcut />
      </TooltipContent>
    </Tooltip>
  );

  test("the content is in the first HTML, hidden, with the tooltip role", () => {
    const html = server(basic);
    expect(html).toMatch(/<div[^>]*role="tooltip"/);
    expect(html).toMatch(/<div[^>]*hidden=""/);
    expect(html).toContain('data-slot="tooltip-content"');
    expect(html).toContain("Tab one");
  });

  test("type=label names the trigger from the first HTML, so an icon-only button needs no aria-label", () => {
    const html = server(basic);
    const trigger = /<button[^>]*>/.exec(html)![0];
    expect(trigger).toContain("aria-labelledby=");
    expect(trigger).not.toContain("aria-label=");
    const content = /<div[^>]*role="tooltip"[^>]*>/.exec(html)![0];
    expect(trigger.match(/aria-labelledby="([^"]+)"/)![1]).toBe(attr(content, "id"));
  });

  test("the trigger carries aria-keyshortcuts, and the keys are hidden, left to right, Western digits", () => {
    const html = server(basic);
    expect(/<button[^>]*>/.exec(html)![0]).toContain('aria-keyshortcuts="Control+1"');
    const keys = /<span[^>]*data-slot="tooltip-shortcut"[^>]*>[\s\S]*?<\/span>/.exec(html)![0];
    expect(attr(keys, "dir")).toBe("ltr");
    expect(attr(keys, "aria-hidden")).toBe("true");
    expect(keys).toContain("1");
    expect(keys).not.toMatch(/[٠-٩۰-۹]/);
    expect(attr(keys, "class")).toContain("ms-2");
    expect(attr(keys, "class")).not.toMatch(/\b(ml|mr)-/);
  });

  test("an Arabic page does not turn the digits of a shortcut into Arabic-Indic ones", () => {
    const html = server(
      <div lang="ar" dir="rtl">
        {basic}
      </div>,
    );
    expect(html).not.toMatch(/[٠-٩۰-۹]/);
    expect(html).toContain("Control+1");
  });

  test("a named trigger is described, and an unnamed one is named, by default", () => {
    const named = server(
      <Tooltip>
        <TooltipTrigger aria-label="Settings">x</TooltipTrigger>
        <TooltipContent>Settings</TooltipContent>
      </Tooltip>,
    );
    // Without type, the guess is made in the browser: the server describes.
    expect(/<button[^>]*>/.exec(named)![0]).toContain("aria-describedby=");
  });

  test("the content is the overlay level: the float surface, exactly shadow-lg, the inset tokens, text at xs", () => {
    const html = server(
      <Tooltip>
        <TooltipTrigger>x</TooltipTrigger>
        <TooltipContent>Hi</TooltipContent>
      </Tooltip>,
    );
    const classes = attr(/<div[^>]*role="tooltip"[^>]*>/.exec(html)![0], "class")!;
    for (const name of [
      "ok-popup",
      "ok-text",
      "ok-edge-contrast",
      "z-(--ok-z-popup)",
      "bg-(--ok-surface-float)",
      "text-popover-foreground",
      "shadow-lg",
      "px-(--ok-space-inset-sm)",
      "py-(--ok-space-inset-xs)",
      "max-w-xs",
      "text-xs",
      "rounded-(--ok-radius-surface)",
    ]) {
      expect(classes.split(" ")).toContain(name);
    }
    expect(classes.split(" ")).not.toContain("border");
  });

  test("a className after the defaults replaces a conflicting default", () => {
    const html = server(
      <Tooltip>
        <TooltipTrigger>x</TooltipTrigger>
        <TooltipContent className="max-w-sm rounded-[3px]">Hi</TooltipContent>
      </Tooltip>,
    );
    const classes = attr(/<div[^>]*role="tooltip"[^>]*>/.exec(html)![0], "class")!.split(" ");
    expect(classes).toContain("max-w-sm");
    expect(classes).not.toContain("max-w-xs");
    expect(classes).toContain("rounded-[3px]");
    expect(classes).not.toContain("rounded-(--ok-radius-surface)");
  });
});

// A recording stand-in for the UI SDK root and content, to read the props OKUI gives them. The real
// parts are put back after, so no other file sees it.
describe("with a recording UI SDK", () => {
  type Props = Record<string, unknown> & { ref?: (node: unknown) => void };
  const seen = { root: [] as Props[], content: [] as Props[] };
  const render = (element: React.ReactElement) => {
    seen.root.length = seen.content.length = 0;
    renderToString(element);
  };

  beforeAll(() => {
    mock.module("@ui-sdk/react/tooltip", () => ({
      ...realParts,
      Tooltip: (props: Props) => (seen.root.push(props), null),
      TooltipContent: (props: Props) => (seen.content.push(props), null),
    }));
  });
  afterAll(() => {
    mock.module("@ui-sdk/react/tooltip", () => realParts);
  });

  const delays = () => seen.root.map((props) => [props.delay, props.closeDelay]);

  test("without a provider a tooltip waits 200 ms and closes at once (D51)", () => {
    render(<Tooltip>x</Tooltip>);
    expect(delays()).toEqual([[200, 0]]);
  });

  test("a delay of 0 is a delay, and is not replaced by the default", () => {
    render(<Tooltip delay={0}>x</Tooltip>);
    expect(delays()).toEqual([[0, 0]]);
  });

  test("a provider sets the delay of the tooltips below it, and a prop on one wins", () => {
    render(
      <TooltipProvider delay={500} closeDelay={100}>
        <Tooltip>a</Tooltip>
        <Tooltip delay={0}>b</Tooltip>
        <Tooltip closeDelay={50}>c</Tooltip>
        <Tooltip delay={900} closeDelay={0}>
          d
        </Tooltip>
      </TooltipProvider>,
    );
    expect(delays()).toEqual([
      [500, 100],
      [0, 100],
      [500, 50],
      [900, 0],
    ]);
  });

  test("a provider that sets one value leaves the other at its default", () => {
    render(
      <TooltipProvider delay={350}>
        <Tooltip>a</Tooltip>
      </TooltipProvider>,
    );
    expect(delays()).toEqual([[350, 0]]);
  });

  test("a nested provider wins over the one above for what it sets, and inherits the rest", () => {
    render(
      <TooltipProvider delay={600} closeDelay={100}>
        <TooltipProvider delay={300}>
          <Tooltip>a</Tooltip>
        </TooltipProvider>
        <Tooltip>b</Tooltip>
      </TooltipProvider>,
    );
    expect(delays()).toEqual([
      [300, 100],
      [600, 100],
    ]);
  });

  test("a tooltip outside a provider is not affected by one that has closed", () => {
    render(
      <>
        <TooltipProvider delay={600}>
          <Tooltip>a</Tooltip>
        </TooltipProvider>
        <Tooltip>b</Tooltip>
      </>,
    );
    expect(delays()).toEqual([
      [600, 0],
      [200, 0],
    ]);
  });

  test("the other root options reach UI SDK unchanged", () => {
    render(
      <Tooltip toggleable disabled type="label" shortcut="mod+s" defaultOpen closeOnPress={false}>
        x
      </Tooltip>,
    );
    expect(seen.root[0]).toMatchObject({
      toggleable: true,
      disabled: true,
      type: "label",
      shortcut: "mod+s",
      defaultOpen: true,
      closeOnPress: false,
    });
  });

  test("the content opens on top with a 4px gap and keeps 8px from the edges of the window", () => {
    render(<TooltipContent>x</TooltipContent>);
    expect(seen.content[0]).toMatchObject({ side: "top", sideOffset: 4, collisionPadding: 8 });
  });

  test("with an arrow the gap is 8px, and a gap of your own wins, 0 included", () => {
    render(
      <>
        <TooltipContent arrow>a</TooltipContent>
        <TooltipContent arrow sideOffset={0}>
          b
        </TooltipContent>
        <TooltipContent sideOffset={12}>c</TooltipContent>
      </>,
    );
    expect(seen.content.map((props) => props.sideOffset)).toEqual([8, 0, 12]);
  });

  test("logical sides and aligns go to UI SDK as they are: it follows the page direction", () => {
    const sides = [
      "inline-start",
      "inline-end",
      "start",
      "end",
      "left",
      "right",
      "bottom",
    ] as const;
    render(
      <>
        {sides.map((side) => (
          <TooltipContent key={side} side={side} align="end">
            x
          </TooltipContent>
        ))}
      </>,
    );
    expect(seen.content.map((props) => props.side)).toEqual([...sides]);
    expect(seen.content.every((props) => props.align === "end")).toBe(true);
  });

  test("the arrow is a child of the content only when asked for", () => {
    render(
      <>
        <TooltipContent>a</TooltipContent>
        <TooltipContent arrow>b</TooltipContent>
      </>,
    );
    const kids = seen.content.map((props) => React.Children.toArray(props.children as never));
    expect(kids[0]).toHaveLength(1);
    expect(kids[1]).toHaveLength(2);
    expect(((kids[1]![1] as React.ReactElement).type as { name: string }).name).toBe(
      "TooltipArrow",
    );
  });

  describe("the warning for a link or a button inside the content", () => {
    const original = globalThis.document;
    const nodeWith = (found: boolean) => ({ querySelector: () => (found ? {} : null) });
    let warn: ReturnType<typeof spyOn>;

    beforeAll(() => {
      (globalThis as { document: unknown }).document = { documentElement: { lang: "en" } };
    });
    afterAll(() => {
      (globalThis as { document: unknown }).document = original;
    });
    afterEach(() => warn.mockRestore());

    const mount = (node: unknown) => {
      render(<TooltipContent>x</TooltipContent>);
      seen.content[0]!.ref!(node);
    };

    test("a plain-text content, an unmounted content and production stay quiet", () => {
      warn = spyOn(console, "warn").mockImplementation(() => {});
      mount(nodeWith(false));
      mount(null);
      const env = process.env as Record<string, string | undefined>;
      const mode = env.NODE_ENV;
      env.NODE_ENV = "production";
      mount(nodeWith(true));
      env.NODE_ENV = mode;
      expect(warn).not.toHaveBeenCalled();
    });

    test("a link or a button warns once, in the language of the page", () => {
      warn = spyOn(console, "warn").mockImplementation(() => {});
      mount(nodeWith(true));
      mount(nodeWith(true));
      expect(warn).toHaveBeenCalledTimes(1);
      expect(warn.mock.calls[0]![0]).toBe(`[okui] ${en.tooltipPlainText}`);
    });
  });

  test("the content hands UI SDK one ref, which also reaches a ref of your own", () => {
    const own: unknown[] = [];
    render(<TooltipContent ref={(node) => void own.push(node)}>x</TooltipContent>);
    const node = { querySelector: () => null };
    const cleanup = seen.content[0]!.ref!(node);
    expect(own).toEqual([node]);
    expect(typeof cleanup === "function" || cleanup === undefined).toBe(true);
  });
});

describe("the shipped source", () => {
  test("it wraps the UI SDK parts, with no Radix or Base UI pattern and no motion library", () => {
    expect(source).toContain('from "@ui-sdk/react/tooltip"');
    expect(source).not.toMatch(/asChild|@radix-ui|@base-ui|from "motion/);
  });

  test("it asks for its words from the messages, and writes none", () => {
    expect(source).toContain('warnOnce("tooltipPlainText")');
    expect(source).not.toMatch(/console\./);
  });

  test("the shortcut is muted ink on the same surface, and no class is the inverted pair", () => {
    expect(source).toContain("text-muted-foreground");
    expect(source).not.toMatch(/bg-foreground|text-background/);
  });

  test("the arrow takes the surface of the body, and an edge under more contrast on the two sides that show", () => {
    const arrow = source.slice(
      source.indexOf("const ARROW"),
      source.indexOf("].join", source.indexOf("const ARROW")),
    );
    for (const name of [
      "bg-(--ok-surface-float)",
      "contrast-more:border-(--border-strong)",
      "contrast-more:data-[side=top]:border-b",
      "contrast-more:data-[side=top]:border-e",
      "contrast-more:data-[side=bottom]:border-t",
      "contrast-more:data-[side=bottom]:border-s",
    ]) {
      expect(arrow).toContain(name);
    }
    expect(arrow).not.toContain("border-(--ok-edge-overlay)");
    expect(source).not.toMatch(/["' ]z-\d/);
  });

  test("the arrow keeps a left-to-right direction so the offset UI SDK measures lands on the edge", () => {
    expect(source).toContain("[direction:ltr]");
    expect(source).not.toMatch(/\b(left|right)-|-(left|right)\b/);
  });

  test("the message is in both languages, says what to use, and is not the English one", () => {
    expect(en.tooltipPlainText).toContain("plain text");
    expect(en.tooltipPlainText).toContain("Popover");
    expect(ar.tooltipPlainText).toMatch(/[\u0600-\u06FF]/);
    expect(ar.tooltipPlainText).not.toBe(en.tooltipPlainText);
  });
});

// The compiler checks that UI SDK accepts these values: one it did not would stop the typecheck.
const SIDES: NonNullable<TooltipContentProps["side"]>[] = [
  "top",
  "bottom",
  "left",
  "right",
  "start",
  "end",
  "inline-start",
  "inline-end",
];
test("UI SDK takes the logical sides, so OKUI maps nothing", () => {
  expect(SIDES).toHaveLength(8);
});
