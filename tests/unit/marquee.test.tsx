// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as React from "react";
import { renderToString } from "react-dom/server";

import {
  Marquee,
  MarqueeGroup,
  marqueeCopies,
  marqueeDuration,
  phaseToProgress,
} from "../../registry/okui/components/marquee";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";
import { root } from "./helpers/files";

const source = readFileSync(join(root, "registry/okui/components/marquee.tsx"), "utf8");
const server = (element: React.ReactElement) => renderToString(element).replace(/<!-- -->/g, "");
const attr = (html: string, name: string) => new RegExp(`${name}="([^"]*)"`).exec(html)?.[1];
const region = (html: string) => /<div[^>]*data-slot="marquee"[^>]*>/.exec(html)![0];
const copies = (html: string) => html.match(/data-slot="marquee-content"/g)?.length ?? 0;

const items = [<span key="a">Atlas</span>, <span key="b">Beacon</span>];

describe("the numbers", () => {
  test("a pass takes the width of a copy over the speed, in milliseconds", () => {
    expect(marqueeDuration({ distance: 500, speed: 50 })).toBe(10_000);
    expect(marqueeDuration({ distance: 1000, speed: 50 })).toBe(20_000);
    // A longer content has the same speed, so it takes longer.
    expect(marqueeDuration({ distance: 250, speed: 100 })).toBe(2500);
  });

  test("the default speed is 50 pixels per second", () => {
    expect(marqueeDuration({ distance: 400 })).toBe(8000);
  });

  test("a duration wins over the speed and ignores the width", () => {
    expect(marqueeDuration({ distance: 200, speed: 10, duration: 8 })).toBe(8000);
    expect(marqueeDuration({ distance: 2000, speed: 10, duration: 8 })).toBe(8000);
  });

  test("nothing to move gives zero", () => {
    expect(marqueeDuration({ distance: 0 })).toBe(0);
    expect(marqueeDuration({ distance: 300, speed: 0 })).toBe(0);
    expect(marqueeDuration({ distance: -5 })).toBe(0);
  });

  test("copies fill the line and one more, and are never fewer than two", () => {
    expect(marqueeCopies({ view: 1000, group: 400 })).toBe(4);
    expect(marqueeCopies({ view: 1000, group: 1000 })).toBe(2);
    expect(marqueeCopies({ view: 600, group: 1500 })).toBe(2);
    expect(marqueeCopies({ view: 0, group: 0 })).toBe(2);
  });

  test("copies cover the line while one leaves, for every width", () => {
    for (const group of [37, 120, 333, 999, 1200]) {
      const n = marqueeCopies({ view: 1000, group });
      // The line is covered at the end of the pass, when one copy has gone.
      expect((n - 1) * group).toBeGreaterThanOrEqual(1000);
    }
  });

  test("repeat raises the floor and nothing lowers the need", () => {
    expect(marqueeCopies({ view: 1000, group: 400, repeat: 8 })).toBe(8);
    expect(marqueeCopies({ view: 1000, group: 400, repeat: 2 })).toBe(4);
    expect(marqueeCopies({ view: 0, group: 0, repeat: 5 })).toBe(5);
  });

  test("a tiny copy does not make a thousand copies", () => {
    expect(marqueeCopies({ view: 4000, group: 2 })).toBeLessThanOrEqual(48);
  });

  test("the position of a reversed row is the mirror of a forward one", () => {
    expect(phaseToProgress(0.25, false)).toBeCloseTo(0.25);
    expect(phaseToProgress(0.25, true)).toBeCloseTo(0.75);
    expect(phaseToProgress(phaseToProgress(0.3, true), true)).toBeCloseTo(0.3);
    expect(phaseToProgress(1.25, false)).toBeCloseTo(0.25);
    expect(phaseToProgress(-0.25, false)).toBeCloseTo(0.75);
  });
});

describe("Marquee on the server", () => {
  test("is a named region that says the content moves", () => {
    const tag = region(server(<Marquee>{items}</Marquee>));
    expect(attr(tag, "role")).toBe("region");
    expect(attr(tag, "aria-label")).toBe(en.marqueeRegion);
    expect(en.marqueeRegion.toLowerCase()).toContain("scrolling");
    expect(attr(tag, "data-orientation")).toBe("horizontal");
  });

  test("a label of your own names the region", () => {
    expect(attr(region(server(<Marquee label="Customers">{items}</Marquee>)), "aria-label")).toBe(
      "Customers",
    );
  });

  test("the first copy is read and the rest are hidden and inert", () => {
    const html = server(<Marquee>{items}</Marquee>);
    const contents = html.match(/<div[^>]*data-slot="marquee-content"[^>]*>/g)!;
    expect(contents.length).toBe(2);
    expect(contents[0]).not.toContain("aria-hidden");
    expect(contents[0]).not.toContain("inert");
    for (const tag of contents.slice(1)) {
      expect(tag).toContain('aria-hidden="true"');
      expect(tag).toContain('inert=""');
    }
  });

  test("repeat gives more copies before anything is measured, and every extra one is hidden", () => {
    const html = server(<Marquee repeat={5}>{items}</Marquee>);
    expect(copies(html)).toBe(5);
    expect((html.match(/inert=""/g) ?? []).length).toBe(4);
  });

  test("the fade is on by default, in three sizes, and off with false", () => {
    const viewport = (html: string) => /<div[^>]*data-slot="marquee-viewport"[^>]*>/.exec(html)![0];
    expect(attr(viewport(server(<Marquee>{items}</Marquee>)), "data-fade")).toBe("default");
    expect(attr(viewport(server(<Marquee fade="sm">{items}</Marquee>)), "data-fade")).toBe("sm");
    expect(attr(viewport(server(<Marquee fade="lg">{items}</Marquee>)), "data-fade")).toBe("lg");
    expect(viewport(server(<Marquee fade={false}>{items}</Marquee>))).not.toContain("data-fade");
  });

  test("the gap is a custom property, from a length or from pixels", () => {
    expect(server(<Marquee gap="2rem">{items}</Marquee>)).toContain("--ok-marquee-gap:2rem");
    expect(server(<Marquee gap={12}>{items}</Marquee>)).toContain("--ok-marquee-gap:12px");
    expect(server(<Marquee>{items}</Marquee>)).toContain("--ok-marquee-gap:1rem");
  });

  test("a vertical row says so on every part", () => {
    const html = server(<Marquee orientation="vertical">{items}</Marquee>);
    expect(html.match(/data-orientation="vertical"/g)!.length).toBeGreaterThanOrEqual(4);
  });

  test("a draggable row is marked, and a plain one is not", () => {
    expect(server(<Marquee draggable>{items}</Marquee>)).toContain('data-draggable=""');
    expect(server(<Marquee>{items}</Marquee>)).not.toContain('data-draggable=""');
  });

  test("controls add one button named by what pressing it does", () => {
    const moving = server(<Marquee controls>{items}</Marquee>);
    expect(moving).toContain(`aria-label="${en.marqueePause}"`);
    expect(moving).not.toContain(en.marqueePlay);
    expect(moving).not.toContain("data-paused");
    const stopped = server(
      <Marquee controls defaultPaused>
        {items}
      </Marquee>,
    );
    expect(stopped).toContain(`aria-label="${en.marqueePlay}"`);
    expect(attr(region(stopped), "data-paused")).toBe("");
  });

  test("controlled paused wins over the default, and without controls there is no button", () => {
    const html = server(
      <Marquee controls paused defaultPaused={false}>
        {items}
      </Marquee>,
    );
    expect(html).toContain(`aria-label="${en.marqueePlay}"`);
    expect(server(<Marquee>{items}</Marquee>)).not.toContain('data-slot="marquee-controls"');
  });

  test("the button names can be replaced", () => {
    const html = server(
      <Marquee controls pauseLabel="Stop" playLabel="Go">
        {items}
      </Marquee>,
    );
    expect(html).toContain('aria-label="Stop"');
  });

  test("says its name and its button in Arabic, from the page's language", () => {
    const html = server(
      <MessagesProvider lang="ar">
        <Marquee controls>{items}</Marquee>
      </MessagesProvider>,
    );
    expect(attr(region(html), "aria-label")).toBe(ar.marqueeRegion);
    expect(html).toContain(`aria-label="${ar.marqueePause}"`);
    expect(/[؀-ۿ]/.test(ar.marqueeRegion + ar.marqueePause + ar.marqueePlay)).toBe(true);
  });

  test("an unmeasured row is static, so there is no flash before it moves", () => {
    const html = server(<Marquee>{items}</Marquee>);
    expect(html).not.toContain("animation");
    expect(html).not.toContain("translate");
  });
});

describe("reduced motion is laid out by CSS, so the server's markup is already correct", () => {
  test("the copies are removed, the buttons are hidden and the row scrolls", () => {
    const html = server(<Marquee controls>{items}</Marquee>);
    const contents = html.match(/<div[^>]*data-slot="marquee-content"[^>]*>/g)!;
    expect(contents[1]).toContain("motion-reduce:hidden");
    expect(contents[0]).not.toContain("motion-reduce:hidden");
    expect(html).toContain("motion-reduce:overflow-auto");
    expect(html).toContain("ok-marquee-fade");
    expect(/<div[^>]*data-slot="marquee-controls"[^>]*>/.exec(html)![0]).toContain(
      "motion-reduce:hidden",
    );
  });

  test("the layout for reduced motion is scroll by default and wrap on request", () => {
    expect(attr(region(server(<Marquee>{items}</Marquee>)), "data-reduced")).toBe("scroll");
    const wrapped = server(<Marquee reducedLayout="wrap">{items}</Marquee>);
    expect(attr(region(wrapped), "data-reduced")).toBe("wrap");
    expect(wrapped).toContain("motion-reduce:group-data-[reduced=wrap]/marquee:flex-wrap");
  });

  test("the animation never starts under the setting", () => {
    expect(source).toContain("if (reduced || !track");
    expect(source).toContain("(prefers-reduced-motion: reduce)");
  });
});

describe("MarqueeGroup", () => {
  test("stacks the rows and turns every other one around", () => {
    const html = server(
      <MarqueeGroup>
        <Marquee label="One">{items}</Marquee>
        <Marquee label="Two">{items}</Marquee>
        <Marquee label="Three">{items}</Marquee>
      </MarqueeGroup>,
    );
    expect(html).toContain('data-slot="marquee-rows"');
    expect(html.match(/data-slot="marquee"/g)!.length).toBe(3);
    for (const name of ["One", "Two", "Three"]) expect(html).toContain(`aria-label="${name}"`);
  });

  test("hands its orientation and defaults to the rows", () => {
    const html = server(
      <MarqueeGroup orientation="vertical" fade="lg" draggable>
        <Marquee>{items}</Marquee>
      </MarqueeGroup>,
    );
    expect(attr(region(html), "data-orientation")).toBe("vertical");
    expect(html).toContain('data-fade="lg"');
    expect(html).toContain('data-draggable=""');
  });

  test("a row's own props win over the group's", () => {
    const html = server(
      <MarqueeGroup fade="lg">
        <Marquee fade="sm">{items}</Marquee>
      </MarqueeGroup>,
    );
    expect(html).toContain('data-fade="sm"');
    expect(html).not.toContain('data-fade="lg"');
  });
});

describe("the source", () => {
  test("moves by one animation of transform, with no render per frame", () => {
    expect(source).toContain("track.animate(");
    expect(source).toContain("translate3d");
    expect(source).toContain('easing: "linear"');
    expect(source).toContain("Number.POSITIVE_INFINITY");
    // The only state that changes while it runs is held in a ref, never in React state.
    expect(source).not.toMatch(/setRate|setPhase|setOffset/);
    expect(source).not.toContain("will-change");
  });

  test("stops out of view and in a hidden tab", () => {
    expect(source).toContain("IntersectionObserver");
    expect(source).toContain("visibilitychange");
    expect(source).toContain('document.visibilityState === "hidden"');
  });

  test("the direction of the page signs the distance, so the row turns around in Arabic", () => {
    expect(source).toContain('getComputedStyle(viewport).direction === "rtl"');
    expect(source).toContain("metrics.sign");
  });

  test("the edges fade with a mask of the current color, never a color of its own", () => {
    const css = readFileSync(join(root, "registry/okui/styles/foundation.css"), "utf8");
    const fade = css.slice(
      css.indexOf("@utility ok-marquee-fade"),
      css.indexOf("@utility ok-image-cropper-scrim"),
    );
    expect(source).toContain("ok-marquee-fade");
    expect(fade).toContain("linear-gradient(\n      90deg");
    expect(fade).toContain("currentcolor");
    // Under reduced motion the mask is off, in the ok layer's media query and not in the utility.
    expect(fade).not.toContain("@media");
    expect(css).toMatch(
      /@media \(prefers-reduced-motion: reduce\) \{[\s\S]*?\.ok-marquee-fade\[data-fade\],\s*\.ok-marquee-fade\[data-fade\]\[data-orientation="vertical"\] \{\s*mask-image: none !important;/,
    );
    expect(fade).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(source).not.toMatch(/\b(rgb|hsl|oklch)\(/);
  });

  test("the focused item is brought into view, and the page is not scrolled to it", () => {
    expect(source).toContain("overflow-clip");
    expect(source).toContain('"focusin"');
  });

  test("the ends of a drag that moved do not follow a link", () => {
    expect(source).toContain("event.preventDefault()");
    expect(source).toContain("suppress");
  });

  test("it keeps to the rules of the library", () => {
    expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0")).toBe(true);
    expect(source).not.toMatch(/rounded-(?!\()/);
    expect(source).toContain("useMessages");
    expect(source).not.toContain("components/ui/");
  });
});
