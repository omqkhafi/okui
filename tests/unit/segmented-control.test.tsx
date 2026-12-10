// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { GridViewIcon } from "@hugeicons/core-free-icons";
import { renderToStaticMarkup } from "react-dom/server";

import { Field, FieldLabel } from "../../registry/okui/components/field";
import {
  createSegmentedControlController,
  SegmentedControl,
  SegmentedControlIndicator,
  SegmentedControlItem,
} from "../../registry/okui/components/segmented-control";
import { ar, en } from "../../registry/okui/lib/messages";

const source = readFileSync("registry/okui/components/segmented-control.tsx", "utf8");
const code = source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const Dot = GridViewIcon;

const html = (props: Partial<React.ComponentProps<typeof SegmentedControl>> = {}) =>
  renderToStaticMarkup(
    <SegmentedControl aria-label="View" defaultValue="grid" {...props}>
      <SegmentedControlItem value="list">List</SegmentedControlItem>
      <SegmentedControlItem value="grid">Grid</SegmentedControlItem>
      <SegmentedControlItem value="board" disabled>
        Board
      </SegmentedControlItem>
    </SegmentedControl>,
  );

describe("SegmentedControl", () => {
  test("is a radio group of radio buttons, with the default item checked and one tab stop", () => {
    const out = html();
    expect(out).toContain('role="radiogroup"');
    expect(out).toContain('data-slot="segmented-control"');
    expect([...out.matchAll(/role="radio"[^>]*aria-checked="(\w+)"/g)].map((m) => m[1])).toEqual([
      "false",
      "true",
      "false",
    ]);
    expect(out.match(/tabindex="0"/g)).toHaveLength(1);
    expect(out).toMatch(/role="radio"[^>]*aria-checked="true"[^>]*tabindex="0"/);
  });

  test("with no default nothing is checked, and a controlled value checks its item", () => {
    expect(html({ defaultValue: undefined })).not.toContain('aria-checked="true"');
    expect(html({ defaultValue: undefined, value: "list" })).toMatch(
      /aria-checked="true"[^>]*tabindex="0"[^>]*data-checked=""[^>]*>List/,
    );
    expect(html({ defaultValue: undefined, value: null })).not.toContain('aria-checked="true"');
  });

  test("draws the indicator itself, once, and indicator={false} leaves it to you", () => {
    expect(html().match(/data-slot="segmented-control-indicator"/g)).toHaveLength(1);
    expect(html({ indicator: false })).not.toContain("segmented-control-indicator");
    const own = renderToStaticMarkup(
      <SegmentedControl aria-label="x" indicator={false} defaultValue="a">
        <SegmentedControlIndicator />
        <SegmentedControlItem value="a">A</SegmentedControlItem>
      </SegmentedControl>,
    );
    expect(own.match(/data-slot="segmented-control-indicator"/g)).toHaveLength(1);
  });

  test("the indicator is placed from the SDK's variables, for both directions and for a column", () => {
    const out = html();
    expect(out).toContain("top-(--segmented-control-indicator-top)");
    expect(out).toContain("ltr:start-(--segmented-control-indicator-left)");
    expect(out).toContain("rtl:start-(--segmented-control-indicator-right)");
    expect(out).toContain("w-(--segmented-control-indicator-width)");
    expect(out).toContain("h-(--segmented-control-indicator-height)");
    expect(out).toContain('data-orientation="horizontal"');
    expect(html({ orientation: "vertical" })).toContain('data-orientation="vertical"');
    expect(html({ orientation: "vertical" })).toContain('aria-orientation="vertical"');
  });

  test("the indicator is hidden until placed, and slides on an ease that reduced motion turns off", () => {
    const out = html();
    expect(out).toContain("not-data-visible:opacity-0");
    expect(out).toContain("data-[activation-direction=none]:transition-none");
    expect(out).toContain("motion-reduce:transition-none");
    expect(out).toContain("transition-[top,inset-inline-start,width,height,background-color]");
    expect(out).toContain("ease-(--ok-ease-out)");
  });

  test("disabled stops the control and its items, and one item can be disabled alone", () => {
    const off = html({ disabled: true });
    expect(off.match(/data-disabled=""/g)!.length).toBeGreaterThanOrEqual(4);
    expect(off.match(/<button[^>]*disabled=""/g)).toHaveLength(3);
    const one = html();
    expect(one.match(/<button[^>]*disabled=""/g)).toHaveLength(1);
    expect(one).toMatch(/disabled=""[^>]*>Board/);
  });

  test("a disabled control dims once: the root, not each item as well", () => {
    expect(html()).toContain("data-disabled:opacity-50");
    expect(html()).toContain(
      "[[data-slot=segmented-control]:not([data-disabled])&gt;&amp;]:data-disabled:opacity-50",
    );
  });

  test("read-only keeps the items focusable and marks them, with no hover or press feedback", () => {
    const out = html({ readOnly: true });
    expect(out).toContain('data-readonly=""');
    expect(out).not.toContain("<button disabled");
    expect(out).toContain("not-data-readonly:hover:bg-foreground/5");
    expect(out).toContain("data-readonly:active:transform-none!");
    // A blocked press plays the nudge, as in Switch and Toggle.
    expect(out).toContain("ok-nudge");
  });

  test("takes part in a form: name, value, required and form", () => {
    const out = html({ name: "view", required: true, form: "f" });
    expect(out).toMatch(/<input[^>]*type="radio"[^>]*name="view"[^>]*value="list"/);
    expect(out).toMatch(/<input[^>]*type="radio"[^>]*form="f"/);
    expect(out).toContain('aria-required="true"');
    expect(out).toContain("required");
    expect(html()).not.toContain("name=");
  });

  test("the size is the height of the control, one of the control sizes, with its radius", () => {
    expect(html({ size: "sm" })).toContain("[--ok-seg-h:var(--ok-control-sm)]");
    expect(html({ size: "sm" })).toContain("[--ok-seg-radius:var(--ok-radius-control-sm)]");
    expect(html()).toContain("[--ok-seg-h:var(--ok-control-md)]");
    expect(html()).toContain("[--ok-seg-radius:var(--ok-radius-control)]");
    expect(html({ size: "lg" })).toContain("[--ok-seg-h:var(--ok-control-lg)]");
    expect(html({ size: "lg" })).toContain("[--ok-seg-radius:var(--ok-radius-control-lg)]");
    expect(html({ size: "lg" })).toContain('data-size="lg"');
  });

  test("three looks that differ, and soft is a tint of the text color", () => {
    const soft = html({ variant: "soft" });
    const outline = html({ variant: "outline" });
    const solid = html({ variant: "solid" });
    expect(new Set([soft, outline, solid]).size).toBe(3);
    expect(soft).toContain("bg-foreground/8");
    expect(soft).not.toMatch(/(?<![:-])bg-(muted|secondary)(?![\w/-])/);
    expect(outline).toContain("ring-(--ok-edge)");
    expect(solid).toContain("[--ok-seg-fill:var(--primary)]");
    expect(solid).toContain("[--ok-seg-on:var(--primary-foreground)]");
    expect(html()).toContain('data-variant="soft"');
  });

  test("fullWidth fills the container; otherwise it is as wide as its items", () => {
    const wide = html({ fullWidth: true });
    expect(wide).toContain("w-full");
    expect(wide).not.toContain("w-fit");
    expect(html()).toContain("w-fit");
    expect(wide).not.toContain("fullwidth");
  });

  test("options write the items from data, with an icon, a label and disabled", () => {
    const out = renderToStaticMarkup(
      <SegmentedControl
        aria-label="Plan"
        defaultValue="pro"
        options={[
          { value: "free", label: "Free" },
          { value: "pro", label: "Pro", icon: Dot },
          { value: "team", label: "Team", disabled: true },
        ]}
      />,
    );
    expect(out.match(/role="radio"/g)).toHaveLength(3);
    expect(out).toContain("Free");
    expect(out).toMatch(/aria-checked="true"[^>]*>(<svg.*?<\/svg>)?Pro/);
    expect(out.match(/<button[^>]*disabled=""/g)).toHaveLength(1);
  });

  test("an item with an icon and no text is an icon alone", () => {
    const out = renderToStaticMarkup(
      <SegmentedControl aria-label="View" defaultValue="a">
        <SegmentedControlItem value="a" icon={Dot} aria-label="List" />
        <SegmentedControlItem value="b" icon={Dot}>
          Grid
        </SegmentedControlItem>
      </SegmentedControl>,
    );
    expect(out.match(/data-icon-only=""/g)).toHaveLength(1);
    expect(out).toMatch(/data-icon-only=""[^>]*>/);
    expect(out).toContain('aria-label="List"');
    expect(out).toContain("data-[icon-only]:px-0");
    expect(out).toContain("min-w-(--ok-seg-item)");
  });

  test("an item is a button with a hit area, the press scale and a focus ring", () => {
    const out = html();
    expect(out).toContain("ok-focus-ring");
    expect(out).toContain("ok-press");
    expect(out).toContain("h-(--ok-seg-item)");
    expect(out).toContain("[--ok-seg-item:calc(var(--ok-seg-h)-2*var(--ok-seg-pad))]");
  });

  test("the checked item reads a color of the look, not a fixed one", () => {
    expect(html()).toContain("data-checked:text-(--ok-seg-on)");
    expect(html()).toContain("forced-colors:data-checked:text-[HighlightText]");
    expect(html()).toContain("forced-colors:bg-[Highlight]");
  });

  test("an invalid control, or one in an invalid Field, draws the destructive edge", () => {
    const out = html();
    expect(out).toContain("aria-invalid:shadow-[0_0_0_1px_var(--destructive)]");
    expect(out).toContain("in-data-invalid:shadow-[0_0_0_1px_var(--destructive)]");
  });

  test("works inside a Field and keeps the label as its name", () => {
    const out = renderToStaticMarkup(
      <Field>
        <FieldLabel>View</FieldLabel>
        <SegmentedControl defaultValue="a">
          <SegmentedControlItem value="a">A</SegmentedControlItem>
        </SegmentedControl>
      </Field>,
    );
    expect(out).toContain('role="radiogroup"');
    expect(out).toContain("View");
  });

  test("className and the parts' own props reach the elements", () => {
    const out = html({ className: "mt-4", id: "view" });
    expect(out).toContain("mt-4");
    expect(out).toContain('id="view"');
  });

  test("a controller is created, one per control", () => {
    const controller = createSegmentedControlController();
    expect(typeof controller.setValue).toBe("function");
    expect(typeof controller.focus).toBe("function");
    expect(createSegmentedControlController()).not.toBe(controller);
  });
});

describe("SegmentedControl is not a field", () => {
  // `field-look.test.tsx` lists it among the controls that are not fields, and checks that a
  // FieldLookProvider changes nothing about it.
  test("its source never reads the field look", () => {
    expect(code).not.toContain("useFieldLook");
    expect(code).not.toContain("focusRing");
  });
});

describe("the source of SegmentedControl", () => {
  test("uses logical sides only", () => {
    expect(code).not.toMatch(/\b(ml|mr|pl|pr)-|text-(left|right)|rounded-[lr]\b|border-[lr]\b/);
    expect(code).not.toMatch(/(?<![\w-])(left|right)-[\w([]/);
    expect(code).toContain("ltr:start-");
    expect(code).toContain("rtl:start-");
  });

  test("every radius comes from a theme token, the items by the padding less", () => {
    const radii = [...code.matchAll(/(?<![\w-])rounded-[^\s"`]+/g)].map((m) => m[0]);
    expect(radii.length).toBeGreaterThan(0);
    for (const radius of radii) {
      expect(radius).toMatch(
        /^rounded-(\(--ok-seg-radius\)|\[calc\(var\(--ok-seg-radius\)-var\(--ok-seg-pad\)\)\])$/,
      );
    }
    // The radius of the control is a token, and the three sizes name three of them.
    expect([...code.matchAll(/--ok-seg-radius:var\((--ok-radius-[a-z-]+)\)/g)]).toHaveLength(3);
    expect(code).not.toMatch(/rounded-(none|sm|md|lg|xl|full)\b/);
    expect(code).not.toMatch(/rounded-\[\d/);
  });

  test("colors are theme tokens, and the motion comes from the foundation's", () => {
    expect(code).not.toMatch(/#[0-9a-f]{3,8}\b(?!\s*")/i);
    expect(code).toContain("duration-(--ok-dur-menu)");
    expect(code).toContain("duration-(--ok-dur-hover)");
    expect(code).not.toMatch(/duration-\d/);
  });

  test("it is built on the UI SDK part and names its imports from entries", () => {
    expect(code).toContain('from "@ui-sdk/react/segmented-control"');
    expect(code).not.toMatch(/@radix-ui|@base-ui/);
    expect(code).not.toContain("asChild");
  });

  test("the warnings it gives exist in both languages", () => {
    for (const key of ["segmentedControlNeedsName", "segmentedControlItemNeedsLabel"] as const) {
      expect(en[key].length).toBeGreaterThan(10);
      expect(ar[key].length).toBeGreaterThan(10);
      expect(ar[key]).toMatch(/[؀-ۿ]/);
    }
    expect(code).toContain('warnOnce("segmentedControlNeedsName")');
    expect(code).toContain('warnOnce("segmentedControlItemNeedsLabel")');
  });

  test("a choice makes the select feedback, and a reset, a restore or a controller does not", () => {
    expect(code).toContain('emit("select", { source })');
    expect(code).toContain("feedbackSource(details.source)");
    expect(code).toContain("details.canceled");
  });
});
