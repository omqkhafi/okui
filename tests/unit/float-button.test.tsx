// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";

import { Float, FloatGroup } from "../../registry/okui/components/float";
import { FloatButton } from "../../registry/okui/components/float-button";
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
    expect(html).toContain("h-(--ok-control-2xl) w-(--ok-control-2xl)");
    expect(html).not.toContain("aria-expanded");
  });

  test("it is flat like every button, and a secondary one is set off by its fill", () => {
    const html = renderToStaticMarkup(<FloatButton aria-label="Add" />);
    expect(html).not.toMatch(/shadow-(sm|md|lg)/);
    expect(source).not.toContain("elevation");
    expect(renderToStaticMarkup(<FloatButton variant="secondary" aria-label="Edit" />)).toContain(
      "var(--popover-foreground)",
    );
  });

  test("a tinted state is solid, so what is under the button does not show through", () => {
    const html = renderToStaticMarkup(<FloatButton state="success" aria-label="Sync" />);
    expect(html).toContain('data-state="success"');
    expect(html).toContain("data-[state=success]:bg-[color-mix(");
    expect(html).toContain("data-[state=error]:bg-[color-mix(");
  });

  test("collapsed folds the label away and keeps it as the name", () => {
    const button = (collapsed?: boolean) =>
      renderToStaticMarkup(
        <FloatButton size="xl" collapsed={collapsed}>
          <svg data-icon="inline-start" />
          Sync
        </FloatButton>,
      );
    expect(button()).not.toContain("float-button-label");
    expect(button(false)).toContain("float-button-label");
    expect(button(false)).not.toContain('data-collapsed=""');
    const folded = button(true);
    expect(folded).toContain('data-collapsed=""');
    expect(folded).toContain("Sync");
    expect(folded).toContain("aspect-square");
  });

  test("round is the only way to a full circle", () => {
    const html = renderToStaticMarkup(<FloatButton round aria-label="Add" />);
    expect(html).toContain("rounded-(--ok-radius-full)");
  });

  test("anchor and position change where it sits", () => {
    const inside = renderToStaticMarkup(
      <FloatButton anchor="container" position="top-start" aria-label="Add" />,
    );
    expect(inside).toContain("absolute");
    expect(inside).not.toContain("fixed");
    expect(inside).toContain("top-(--ok-float-y)");
    expect(inside).toContain("start-(--ok-float-x)");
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

describe("FloatButton with items", () => {
  const items = [
    { value: "note", label: "Note" },
    { value: "photo", label: "Photo", icon: <svg />, disabled: true },
  ];
  const dial = (props: Partial<React.ComponentProps<typeof FloatButton>> = {}) =>
    renderToStaticMarkup(<FloatButton aria-label="Create" items={items} {...props} />);

  test("closed, the button is collapsed and the actions are not in the page", () => {
    const html = dial();
    expect(html).toContain('data-slot="float-button"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).not.toContain("aria-controls");
    expect(html).not.toContain("Note");
    expect(html.match(/fixed/g)?.length).toBe(1);
  });

  test("open, the button is expanded and points at the actions, each with a name", () => {
    const html = dial({ defaultOpen: true });
    expect(html).toContain('aria-expanded="true"');
    expect(html).toContain("aria-controls=");
    expect(html).toContain("Note");
    expect(html).toContain("Photo");
    expect(html).toContain('data-icon="inline-start"');
  });

  test("with hidden labels an icon action is named by its label, one without keeps the text", () => {
    const html = dial({ defaultOpen: true, hideLabels: true });
    expect(html).toContain('aria-label="Photo"');
    expect(html).toContain('title="Photo"');
    expect(html).not.toContain('aria-label="Note"');
    expect(html).toContain("Note");
  });

  test("it is a named group around a button, not a menu role", () => {
    const html = dial();
    expect(html).toContain('role="group"');
    expect(html).toContain("aria-labelledby=");
    expect(html).not.toContain('role="menu');
    expect(html).not.toContain("aria-haspopup");
  });

  test("the scrim is there only when asked for, under the button and hidden from readers", () => {
    expect(dial()).not.toContain("float-button-scrim");
    const html = dial({ scrim: true });
    expect(html).toContain('data-slot="float-button-scrim"');
    expect(html).toContain('aria-hidden="true"');
    expect(html.indexOf("float-button-scrim")).toBeLessThan(html.indexOf("data-float-trigger"));
  });
});
