// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";

import { Float, FloatGroup } from "../../registry/okui/components/float";
import {
  FloatButton,
  FloatButtonMenu,
  FloatButtonMenuContent,
  FloatButtonMenuItem,
  FloatButtonMenuTrigger,
} from "../../registry/okui/components/float-button";
import { root } from "./helpers/files";
import { findPhysical } from "./helpers/physical";

const source = readFileSync(join(root, "registry/okui/components/float-button.tsx"), "utf8");

describe("FloatButton", () => {
  test("it is fixed to a logical corner, bottom end by default, with the control radius", () => {
    const html = renderToStaticMarkup(
      <FloatButton aria-label="Add">
        <span>+</span>
      </FloatButton>,
    );
    expect(html).toContain("fixed");
    expect(html).toContain("end-(--ok-float-x)");
    expect(html).toContain("rounded-[var(--ok-radius-self,var(--ok-radius-control))]");
    expect(html).not.toContain("rounded-(--ok-radius-full)");
    expect(html).toContain("shadow-lg");
    expect(html).toContain("size-(--ok-control-2xl)");
  });

  test("round is the only way to a full circle", () => {
    const html = renderToStaticMarkup(<FloatButton round aria-label="Add" />);
    expect(html).toContain("rounded-(--ok-radius-full)");
  });

  test("anchor, position and elevation change where and how it sits", () => {
    const inside = renderToStaticMarkup(
      <FloatButton anchor="container" position="top-start" elevation="none" aria-label="Add" />,
    );
    expect(inside).toContain("absolute");
    expect(inside).not.toContain("fixed");
    expect(inside).toContain("top-(--ok-float-y)");
    expect(inside).toContain("start-(--ok-float-x)");
    expect(inside).toContain("shadow-none");
    const center = renderToStaticMarkup(<FloatButton position="bottom-center" aria-label="Add" />);
    expect(center).toContain("start-1/2");
    expect(center).toContain("-translate-x-1/2");
    expect(center).toContain("rtl:translate-x-1/2");
  });

  test("it sits in a Float, which takes the placement", () => {
    const html = renderToStaticMarkup(<FloatButton aria-label="Add" />);
    expect(html).toContain('data-slot="float"');
    expect(html.indexOf('data-slot="float"')).toBeLessThan(html.indexOf('data-slot="button"'));
  });

  test("offset sets the custom property, as pixels for a number", () => {
    expect(renderToStaticMarkup(<FloatButton offset={32} aria-label="Add" />)).toContain(
      "--ok-float-offset:32px",
    );
    expect(renderToStaticMarkup(<FloatButton offset="2rem" aria-label="Add" />)).toContain(
      "--ok-float-offset:2rem",
    );
  });

  test("a hidden one is marked, so it can fade out and leave the tab order", () => {
    const html = renderToStaticMarkup(<FloatButton visible={false} aria-label="Add" />);
    expect(html).toContain('data-hidden="true"');
    expect(html).toContain("data-[hidden=true]:invisible");
    expect(renderToStaticMarkup(<FloatButton aria-label="Add" />)).not.toContain("data-hidden");
  });

  test("bottom positions clear the safe area of a phone", () => {
    expect(renderToStaticMarkup(<FloatButton aria-label="Add" />)).toContain(
      "env(safe-area-inset-bottom)",
    );
  });

  test("inside a Float or a group it takes no place of its own", () => {
    const inFloat = renderToStaticMarkup(
      <Float>
        <FloatButton aria-label="One" />
      </Float>,
    );
    expect(inFloat.match(/fixed/g)?.length).toBe(1);
    const inGroup = renderToStaticMarkup(
      <FloatGroup aria-label="Actions" position="bottom-start">
        <FloatButton aria-label="One" />
        <FloatButton aria-label="Two" />
      </FloatGroup>,
    );
    expect(inGroup.match(/fixed/g)?.length).toBe(1);
    expect(inGroup.match(/data-slot="float"/g)).toBeNull();
  });

  test("the source uses logical properties only", () => {
    expect(findPhysical(source, "float-button.tsx")).toEqual([]);
  });
});

describe("FloatButtonMenu", () => {
  const menu = (open?: boolean) =>
    renderToStaticMarkup(
      <FloatButtonMenu aria-label="Create" defaultOpen={open}>
        <FloatButtonMenuTrigger aria-label="Create" />
        <FloatButtonMenuContent>
          <FloatButtonMenuItem aria-label="Note" />
        </FloatButtonMenuContent>
      </FloatButtonMenu>,
    );

  test("closed, the trigger is collapsed and the items are not in the page", () => {
    const html = menu();
    expect(html).toContain('data-slot="float-button-menu"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).not.toContain("aria-controls");
    expect(html).not.toContain('aria-label="Note"');
    expect(html.match(/fixed/g)?.length).toBe(1);
  });

  test("open, the trigger is expanded and points at the items", () => {
    const html = menu(true);
    expect(html).toContain('aria-expanded="true"');
    expect(html).toContain("aria-controls=");
    expect(html).toContain('aria-label="Note"');
    expect(html).toContain("data-open");
  });

  test("the trigger is a button with a name, not a menu role", () => {
    const html = menu();
    expect(html).not.toContain('role="menu');
    expect(html).not.toContain("aria-haspopup");
  });

  test("a menu part outside a menu says so", () => {
    expect(() => renderToStaticMarkup(<FloatButtonMenuItem aria-label="x" />)).toThrow(
      "FloatButtonMenu",
    );
  });
});
