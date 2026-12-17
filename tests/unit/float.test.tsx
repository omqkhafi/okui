// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";

import { Float, FloatGroup } from "../../registry/okui/components/float";
import { root } from "./helpers/files";
import { findPhysical } from "./helpers/physical";

const source = readFileSync(join(root, "registry/okui/components/float.tsx"), "utf8");
const hook = readFileSync(join(root, "registry/okui/hooks/use-float-scroll.ts"), "utf8");

describe("Float", () => {
  test("it places any content, fixed to the screen at the bottom end by default", () => {
    const html = renderToStaticMarkup(
      <Float role="status">
        <p>Saved</p>
      </Float>,
    );
    expect(html).toContain('data-slot="float"');
    expect(html).toContain('role="status"');
    expect(html).toContain("<p>Saved</p>");
    expect(html).toContain("fixed");
    expect(html).toContain("end-(--ok-float-x)");
    expect(html).toContain("env(safe-area-inset-bottom)");
  });

  test("the nine positions use logical insets, and the centers move back by half their size", () => {
    const place = (position: Parameters<typeof Float>[0]["position"]) =>
      renderToStaticMarkup(<Float position={position} />);
    expect(place("top-start")).toContain("top-(--ok-float-y)");
    expect(place("top-start")).toContain("start-(--ok-float-x)");
    expect(place("center-end")).toContain("top-1/2");
    expect(place("center-end")).toContain("-translate-y-1/2");
    expect(place("center-end")).toContain("end-(--ok-float-x)");
    const middle = place("center");
    expect(middle).toContain("top-1/2");
    expect(middle).toContain("start-1/2");
    expect(middle).toContain("-translate-x-1/2");
    expect(middle).toContain("rtl:translate-x-1/2");
    expect(place("bottom-center")).toContain("rtl:translate-x-1/2");
  });

  test("anchor, offset and visible change where it sits and whether it shows", () => {
    const html = renderToStaticMarkup(<Float anchor="container" offset={24} visible={false} />);
    expect(html).toContain("absolute");
    expect(html).not.toContain("fixed");
    expect(html).toContain("--ok-float-offset:24px");
    expect(html).toContain('data-hidden="true"');
    expect(html).toContain("data-[hidden=true]:invisible");
    expect(renderToStaticMarkup(<Float offset="2rem" />)).toContain("--ok-float-offset:2rem");
    expect(renderToStaticMarkup(<Float />)).not.toContain("data-hidden");
  });

  test("anything inside it is laid out by it, so a nested Float or group is not a second box", () => {
    const html = renderToStaticMarkup(
      <Float>
        <p>One</p>
      </Float>,
    );
    expect(html.match(/fixed/g)?.length).toBe(1);
  });

  test("offset takes a number, a length, or one value for each axis", () => {
    expect(renderToStaticMarkup(<Float offset={32} />)).toContain("--ok-float-offset:32px");
    expect(renderToStaticMarkup(<Float offset="2rem" />)).toContain("--ok-float-offset:2rem");
    const axes = renderToStaticMarkup(<Float offset={{ x: 8, y: "3rem" }} />);
    expect(axes).toContain("--ok-float-x:8px");
    expect(axes).toContain("--ok-float-y:3rem");
    expect(axes).toContain('style="--ok-float-x:8px;--ok-float-y:3rem"');
  });

  test("motion, layer and safeArea change how it shows, where it stacks and where it ends", () => {
    expect(renderToStaticMarkup(<Float />)).toContain("data-[hidden=true]:scale-90");
    const fade = renderToStaticMarkup(<Float motion="fade" />);
    expect(fade).toContain("data-[hidden=true]:opacity-0");
    expect(fade).not.toContain("scale-90");
    const none = renderToStaticMarkup(<Float motion="none" />);
    expect(none).toContain("data-[hidden=true]:invisible");
    expect(none).not.toContain("transition-");
    expect(renderToStaticMarkup(<Float />)).toContain("z-(--ok-z-float)");
    expect(renderToStaticMarkup(<Float layer="base" />)).toContain("z-(--ok-z-sticky)");
    expect(renderToStaticMarkup(<Float layer="overlay" />)).toContain("z-(--ok-z-popup)");
    const plain = renderToStaticMarkup(<Float safeArea={false} />);
    expect(plain).toContain("bottom-(--ok-float-y)");
    expect(plain).not.toContain("safe-area-inset-bottom");
  });

  test("reduced motion shows and hides at once", () => {
    expect(source).toContain("motion-reduce:duration-0");
  });

  test("the source uses logical properties only", () => {
    expect(findPhysical(source, "float.tsx")).toEqual([]);
    expect(findPhysical(hook, "use-float-scroll.ts")).toEqual([]);
  });
});

describe("FloatGroup", () => {
  test("it is a group, placed once, and named by its label", () => {
    const html = renderToStaticMarkup(
      <FloatGroup aria-label="Notices" position="bottom-start">
        <p>One</p>
        <p>Two</p>
      </FloatGroup>,
    );
    expect(html).toContain('role="group"');
    expect(html).toContain('data-slot="float-group"');
    expect(html).toContain("start-(--ok-float-x)");
    expect(html.match(/fixed/g)?.length).toBe(1);
  });

  test("it grows away from its edge, or where direction says", () => {
    expect(renderToStaticMarkup(<FloatGroup aria-label="A" />)).toContain("flex-col-reverse");
    const down = renderToStaticMarkup(<FloatGroup aria-label="A" position="top-end" />);
    expect(down).toContain("flex-col");
    expect(down).not.toContain("flex-col-reverse");
    expect(renderToStaticMarkup(<FloatGroup aria-label="A" direction="end" />)).toContain(
      "flex-row",
    );
    const side = renderToStaticMarkup(<FloatGroup aria-label="A" position="center-start" />);
    expect(side).toContain("flex-row");
    expect(side).not.toContain("flex-row-reverse");
    expect(renderToStaticMarkup(<FloatGroup aria-label="A" position="center-end" />)).toContain(
      "flex-row-reverse",
    );
  });

  test("a group aligns its items to its side", () => {
    expect(renderToStaticMarkup(<FloatGroup aria-label="A" />)).toContain("items-end");
    expect(renderToStaticMarkup(<FloatGroup aria-label="A" position="top-start" />)).toContain(
      "items-start",
    );
    expect(renderToStaticMarkup(<FloatGroup aria-label="A" position="bottom-center" />)).toContain(
      "items-center",
    );
  });
});

describe("registry item", () => {
  test("the hook is a client hook that listens passively and cleans up", () => {
    expect(hook).toContain('"use client"');
    expect(hook).toContain("passive: true");
    expect(hook).toContain("removeEventListener");
  });
});
