// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import {
  createScrollAreaController,
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaRoot,
  ScrollAreaScrollbar,
  ScrollAreaViewport,
} from "../../registry/okui/components/scroll-area";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";

const source = readFileSync("registry/okui/components/scroll-area.tsx", "utf8");
const css = readFileSync("registry/okui/styles/foundation.css", "utf8");
const html = (props: Partial<React.ComponentProps<typeof ScrollArea>> = {}) =>
  renderToStaticMarkup(
    <ScrollArea className="h-40" {...props}>
      <p>Content</p>
    </ScrollArea>,
  );
const bars = (out: string) => out.match(/data-slot="scroll-area-scrollbar"/g)?.length ?? 0;

describe("ScrollArea", () => {
  test("by default no scrollbar is drawn, the browser's is put away and the edges fade", () => {
    const out = html();
    expect(bars(out)).toBe(0);
    expect(out).toContain("scrollbar-none");
    expect(out).toContain("ok-scroll-fade");
    expect(out).toContain('data-fade="vertical"');
    expect(out).toContain('data-slot="scroll-area-ring"');
  });

  test("a viewport holds the content, and a scrollbar with a thumb comes when asked for", () => {
    const out = html({ scrollbar: true });
    expect(out).not.toContain("scrollbar-none");
    expect(out).toContain('data-slot="scroll-area"');
    expect(out).toContain('data-slot="scroll-area-viewport"');
    expect(out).toContain('data-slot="scroll-area-content"');
    expect(out).toContain('data-orientation="vertical"');
    expect(bars(out)).toBe(1);
    expect(out).not.toContain('data-slot="scroll-area-corner"');
  });

  test("orientation chooses the scrollbars, and both draws the corner", () => {
    const row = html({ orientation: "horizontal", scrollbar: true });
    expect(row).toContain('data-orientation="horizontal"');
    expect(row).not.toContain('data-orientation="vertical"');
    expect(bars(row)).toBe(1);
    const both = html({ orientation: "both", scrollbar: true });
    expect(bars(both)).toBe(2);
    expect(both).toContain('data-slot="scroll-area-corner"');
  });

  test("an axis that is not scrolled is clipped, so it cannot be scrolled sideways by accident", () => {
    expect(html()).toContain("overflow-x-hidden!");
    expect(html({ orientation: "horizontal" })).toContain("overflow-y-hidden!");
    const both = html({ orientation: "both" });
    expect(both).not.toContain("overflow-x-hidden!");
    expect(both).not.toContain("overflow-y-hidden!");
  });

  test("native leaves the browser's own scrollbars, with no fade over them", () => {
    const out = html({ native: true, orientation: "both" });
    expect(out).not.toContain("scrollbar-none");
    expect(out).not.toContain("mask-image");
    expect(bars(out)).toBe(0);
    expect(out).not.toContain('data-slot="scroll-area-corner"');
    expect(out).toContain('data-slot="scroll-area-viewport"');
  });

  test("label names the viewport as a region, labelledBy points at its name", () => {
    const named = html({ label: "Tags" });
    expect(named).toContain('role="region"');
    expect(named).toContain('aria-label="Tags"');
    expect(html()).not.toContain('role="region"');
    const by = html({ labelledBy: "heading" });
    expect(by).toContain('role="region"');
    expect(by).toContain('aria-labelledby="heading"');
  });

  test("viewportProps reach the viewport, such as a log role for a chat", () => {
    const out = html({ label: "Chat", viewportProps: { role: "log" } });
    expect(out).toContain('role="log"');
    expect(out).not.toContain('role="region"');
  });

  test("the scrollbars sit at the inline end and the bottom, so a right-to-left page flips them", () => {
    expect(html({ scrollbar: true })).toContain("inset-inline-end:0");
  });

  test("the size is one token on the root", () => {
    expect(html()).toContain("[--ok-scroll-area-bar:calc(var(--spacing)*3)]");
    expect(html({ size: "sm" })).toContain("[--ok-scroll-area-bar:calc(var(--spacing)*2.5)]");
    expect(html({ size: "lg" })).toContain("[--ok-scroll-area-bar:calc(var(--spacing)*4)]");
  });

  test("the edges are a mask on the viewport, or four shades laid over the root", () => {
    expect(html({ edges: "none" })).not.toContain("ok-scroll-fade");
    const fade = html({ edges: "fade" });
    expect(fade).toContain("[--ok-scroll-area-fade:calc(var(--spacing)*8)]");
    expect(fade).toContain("ok-scroll-fade");
    expect(fade).not.toContain('data-slot="scroll-area-edge"');
    expect(html({ edges: "fade", orientation: "horizontal" })).toContain('data-fade="horizontal"');
    expect(html({ edges: "fade", orientation: "both" })).toContain('data-fade="both"');
    const shadow = html({ edges: "shadow" });
    expect(shadow.match(/data-slot="scroll-area-edge"/g)?.length).toBe(2);
    expect(
      html({ edges: "shadow", orientation: "both" }).match(/data-slot="scroll-area-edge"/g)?.length,
    ).toBe(4);
    expect(shadow).not.toContain("ok-scroll-fade");
    expect(shadow).toContain('data-edge="top"');
    expect(shadow).toContain("ok-scroll-shade");
  });

  test("the horizontal fade and shades turn around in a right-to-left page", () => {
    // The gradients live in foundation.css, where each has a rule for a right-to-left page that turns it around
    // (a selector, as `@variant rtl` in an `@utility` is not kept by the shadcn CLI).
    const fade = css.slice(
      css.indexOf("@utility ok-scroll-fade"),
      css.indexOf("@utility ok-scroll-shade"),
    );
    const shade = css.slice(
      css.indexOf("@utility ok-scroll-shade"),
      css.indexOf("@utility ok-over-content"),
    );
    const rtl = /&:where\(:dir\(rtl\), \[dir="rtl"\], \[dir="rtl"\] \*\) \{[^}]*to left/;
    expect(fade).toMatch(rtl);
    expect(shade).toMatch(/&:where\(:dir\(rtl\), \[dir="rtl"\], \[dir="rtl"\] \*\) \{/);
    expect(shade).not.toContain("@variant");
    expect(html({ edges: "shadow", orientation: "horizontal" })).toContain('data-edge="start"');
  });

  test("maxHeight and edgeSize are inline on the root, and the viewport follows the root's maximum", () => {
    const out = html({ maxHeight: "14rem", edgeSize: 24, edges: "fade" });
    expect(out).toContain("max-height:14rem");
    expect(out).toContain("--ok-scroll-area-fade:24px");
    expect(out).toContain("max-h-[inherit]");
    expect(html({ edgeSize: "3rem" })).toContain("--ok-scroll-area-fade:3rem");
    expect(html()).not.toContain("max-height:");
  });

  test("snap sets the scroll-snap-type of the viewport", () => {
    expect(html({ snap: "x mandatory", orientation: "horizontal" })).toContain(
      "scroll-snap-type:x mandatory",
    );
    expect(html()).not.toContain("scroll-snap-type");
  });

  test("the thumb is slim until its scrollbar is hovered or it is dragged", () => {
    const out = html({ scrollbar: true });
    expect(out).toContain("group/bar");
    expect(out).toContain("data-[orientation=vertical]:w-3/5");
    expect(out).toContain("group-hover/bar:data-[orientation=vertical]:w-full");
    expect(out).toContain("data-dragging:data-[orientation=vertical]:w-full");
  });

  test("surface raises the area with a shadow, and only high contrast gets a border", () => {
    expect(html()).not.toContain("shadow-md");
    const out = html({ surface: true });
    expect(out).toContain("bg-card");
    expect(out).toContain("shadow-md");
    expect(out).toContain("forced-colors:border");
    expect(out).not.toContain("border-border");
    expect(out).toContain("rounded-(--ok-radius-surface)");
  });

  test("the button back to the end is there only when asked for, named by the page's language", () => {
    expect(html()).not.toContain('data-slot="scroll-area-scroll-to-end"');
    const out = html({ scrollToEndButton: true, stickToEnd: true });
    expect(out).toContain('data-slot="scroll-area-scroll-to-end"');
    expect(out).toContain(`aria-label="${en.scrollAreaToEnd}"`);
    const arabic = renderToStaticMarkup(
      <MessagesProvider lang="ar">
        <ScrollArea scrollToEndButton className="h-40">
          Content
        </ScrollArea>
      </MessagesProvider>,
    );
    expect(arabic).toContain(`aria-label="${ar.scrollAreaToEnd}"`);
  });

  test("a controller of your own is used, and one is made when none is given", () => {
    const controller = createScrollAreaController();
    expect(typeof controller.scrollToEnd).toBe("function");
    expect(typeof controller.isAtStart).toBe("function");
    expect(html({ controller })).toContain('data-slot="scroll-area"');
  });

  test("className reaches the root and viewportClassName the viewport", () => {
    const out = html({
      className: "h-72 w-56",
      viewportClassName: "px-2",
      contentClassName: "py-9",
    });
    expect(/class="[^"]*h-72 w-56[^"]*"[^>]*data-slot="scroll-area"/.test(out)).toBe(true);
    expect(/class="[^"]*px-2[^"]*"[^>]*data-slot="scroll-area-viewport"/.test(out)).toBe(true);
    expect(/class="[^"]*py-9[^"]*" data-slot="scroll-area-content"/.test(out)).toBe(true);
  });
});

describe("the parts", () => {
  test("compose a layout of your own", () => {
    const out = renderToStaticMarkup(
      <ScrollAreaRoot className="h-40">
        <ScrollAreaViewport role="region" aria-label="Guide">
          <ScrollAreaContent>Text</ScrollAreaContent>
        </ScrollAreaViewport>
        <ScrollAreaScrollbar className="w-4" />
      </ScrollAreaRoot>,
    );
    expect(out).toContain('aria-label="Guide"');
    expect(out).toContain("w-4");
    expect(out).toContain('data-slot="scroll-area-thumb"');
  });
});

describe("the source", () => {
  test("uses logical sides only", () => {
    expect(source).not.toMatch(/\b(ml|mr|pl|pr)-|text-(left|right)|rounded-[lr]\b|border-[lr]\b/);
    expect(source).not.toMatch(/\b(left|right)-\d|\b(left|right)-\[/);
    expect(source).toContain("end-(--ok-space-inset-sm)");
    expect(css).toContain("inset-inline-start");
    expect(css).toContain("inset-inline-end");
  });

  test("every corner comes from a radius token of the theme", () => {
    const rounded = source.match(/rounded-[^\s"`]*/g) ?? [];
    expect(rounded.length).toBeGreaterThan(0);
    for (const value of rounded) {
      expect(value).toMatch(/^rounded-(\(--ok-radius-[a-z-]+\)|\[inherit\])$/);
    }
  });

  test("motion is off under reduced motion", () => {
    const transitions = source.match(/transition[-\w[\],]*/g) ?? [];
    expect(transitions.length).toBeGreaterThan(0);
    expect(source.match(/motion-reduce:transition-none/g)?.length).toBeGreaterThanOrEqual(3);
  });

  test("the text of the button is in both languages", () => {
    expect(en.scrollAreaToEnd.length).toBeGreaterThan(3);
    expect(ar.scrollAreaToEnd).toMatch(/[؀-ۿ]/);
  });
});
