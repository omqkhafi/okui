// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import { AppsIcon } from "@/lib/okui/icons/apps";

import { Field, FieldLabel } from "../../registry/okui/components/field";
import {
  createSegmentedController,
  Segmented,
  SegmentedIndicator,
  SegmentedItem,
} from "../../registry/okui/components/segmented";
import { FieldLookProvider } from "../../registry/okui/hooks/use-field-look";
import { ar, en } from "../../registry/okui/lib/messages";

const source = readFileSync("registry/okui/components/segmented.tsx", "utf8");
const code = source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const Dot = AppsIcon;

const html = (props: Partial<React.ComponentProps<typeof Segmented>> = {}) =>
  renderToStaticMarkup(
    <Segmented aria-label="View" defaultValue="grid" {...props}>
      <SegmentedItem value="list">List</SegmentedItem>
      <SegmentedItem value="grid">Grid</SegmentedItem>
      <SegmentedItem value="board" disabled>
        Board
      </SegmentedItem>
    </Segmented>,
  );

describe("Segmented", () => {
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
      /aria-checked="true"[^>]*tabindex="0"[^>]*data-checked=""[^>]*>(<span[^>]*><\/span>)?List/,
    );
    expect(html({ defaultValue: undefined, value: null })).not.toContain('aria-checked="true"');
  });

  test("the checked item draws the surface, once, and indicator={false} leaves it to you", () => {
    const pills = (out: string) =>
      out.match(/<span aria-hidden="true" class="pointer-events-none absolute inset-0 -z-10/g);
    expect(pills(html())).toHaveLength(1);
    expect(pills(html({ defaultValue: undefined }))).toBeNull();
    expect(pills(html({ indicator: false }))).toBeNull();
    expect(html()).not.toContain('data-slot="segmented-control-indicator"');
    const own = renderToStaticMarkup(
      <Segmented aria-label="x" indicator={false} defaultValue="a">
        <SegmentedIndicator />
        <SegmentedItem value="a">A</SegmentedItem>
      </Segmented>,
    );
    expect(own.match(/data-slot="segmented-control-indicator"/g)).toHaveLength(1);
    expect(pills(own)).toBeNull();
  });

  test("the surface can be dragged unless drag is off, and a touch on it moves it along the track", () => {
    expect(html()).toContain('data-drag=""');
    expect(html({ drag: false })).not.toContain("data-drag=");
    expect(html()).toContain("group-data-drag/segmented:data-checked:[touch-action:pan-y]");
    expect(html()).toContain(
      "group-data-drag/segmented:group-data-[orientation=vertical]/segmented:data-checked:[touch-action:pan-x]",
    );
    // A drag ends on a release and on a cancel, and a change it makes is `drag`, not `select`.
    expect(code).toContain('"pointercancel"');
    expect(code).toContain('if (sending.current) return emit("drag", { source: "pointer" });');
  });

  test("a wash glides under the pointer, also under the checked item, which covers it", () => {
    const wash = /data-slot="segmented-control-hover"/g;
    const itemWash = "hover:bg-foreground/5";
    expect(html().match(wash)).toHaveLength(1);
    // The control's wash is the only one: the items draw none of their own.
    expect(html()).not.toContain(itemWash);
    expect(html()).toContain("group-hover/segmented:data-visible:opacity-100");
    expect(html()).toContain("group-data-readonly/segmented:hidden");
    for (const out of [html({ followHover: true }), html({ indicator: false })]) {
      expect(out).not.toMatch(wash);
      expect(out).toContain(itemWash);
    }
  });

  test("followHover uses the SDK's indicator, which follows the pointer, instead of the glide", () => {
    const out = html({ followHover: true });
    expect(out.match(/data-slot="segmented-control-indicator"/g)).toHaveLength(1);
    expect(out).not.toContain("inset-0 -z-10");
  });

  test("the SDK's indicator is placed from its variables, for both directions and for a column", () => {
    const out = html({ followHover: true });
    expect(out).toContain("top-(--segmented-control-indicator-top)");
    expect(out).toContain("ltr:start-(--segmented-control-indicator-left)");
    expect(out).toContain("rtl:start-(--segmented-control-indicator-right)");
    expect(out).toContain("w-(--segmented-control-indicator-width)");
    expect(out).toContain("h-(--segmented-control-indicator-height)");
    expect(out).toContain('data-orientation="horizontal"');
    expect(html({ orientation: "vertical" })).toContain('data-orientation="vertical"');
    expect(html({ orientation: "vertical" })).toContain('aria-orientation="vertical"');
  });

  test("the SDK's indicator is hidden until placed, and slides on an ease that reduced motion turns off", () => {
    const out = html({ followHover: true });
    expect(out).toContain("not-data-visible:opacity-0");
    expect(out).toContain(
      "data-[activation-direction=none]:not-group-hover/segmented:transition-none",
    );
    expect(out).toContain("motion-reduce:transition-none");
    expect(out).toContain("transition-[top,inset-inline-start,width,height,background-color]");
    expect(out).toContain("ease-(--ok-ease-out)");
  });

  test("the surface is a shared layout of the control, on a spring", () => {
    const src = readFileSync("registry/okui/components/segmented.tsx", "utf8");
    expect(src).toContain("layoutId={`${pill.id}-pill`}");
    expect(src).toContain("SPRING_GLIDE");
    expect(src).toContain("pill.reduced ? { duration: 0 } : SPRING_GLIDE");
    expect(src).toContain('reducedMotion="user"');
    expect(src).toContain("LazyMotion");
  });

  test("the track scrolls along a row, the glide knows it, and a checked item is brought into view", () => {
    const out = html();
    expect(out).toContain("data-[orientation=horizontal]:overflow-x-auto");
    expect(out).toContain("auto-cols-[minmax(max-content,1fr)]");
    const src = readFileSync("registry/okui/components/segmented.tsx", "utf8");
    expect(src).toContain("[&::-webkit-scrollbar]:hidden");
    expect(src).toContain("layoutScroll");
    expect(src).toContain("track.scrollBy");
    expect(src).toContain('behavior: reduced ? "auto" : "smooth"');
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
    expect(out).not.toContain("hover:bg-foreground/5");
    expect(out).toContain("group-data-readonly/segmented:hidden");
    expect(html({ readOnly: true, followHover: true })).toContain(
      "not-data-readonly:hover:bg-foreground/5",
    );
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

  test("four looks that differ, and soft is a solid muted track", () => {
    const [outline, soft, bare, solid] = (["outline", "soft", "bare", "solid"] as const).map(
      (variant) => html({ variant }),
    );
    expect(new Set([outline, soft, bare, solid]).size).toBe(4);
    expect(soft).toContain("bg-muted");
    expect(soft).not.toContain("bg-foreground/8");
    expect(outline).toContain("ring-(--ok-edge)");
    expect(bare).not.toContain("ring-(--ok-edge)");
    expect(bare).not.toContain("bg-muted");
    expect(solid).toContain("[--ok-seg-fill:var(--primary)]");
    expect(solid).toContain("[--ok-seg-on:var(--primary-foreground)]");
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
      <Segmented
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
    expect(out).toMatch(/aria-checked="true"[^>]*>(<span[^>]*><\/span>)?(<svg.*?<\/svg>)?Pro/);
    expect(out.match(/<button[^>]*disabled=""/g)).toHaveLength(1);
  });

  test("an item with an icon and no text is an icon alone", () => {
    const out = renderToStaticMarkup(
      <Segmented aria-label="View" defaultValue="a">
        <SegmentedItem value="a" icon={Dot} aria-label="List" />
        <SegmentedItem value="b" icon={Dot}>
          Grid
        </SegmentedItem>
      </Segmented>,
    );
    expect(out.match(/data-icon-only=""/g)).toHaveLength(1);
    expect(out).toMatch(/data-icon-only=""[^>]*>/);
    expect(out).toContain('aria-label="List"');
    expect(out).toContain("data-[icon-only]:px-0");
    expect(out).toContain("min-w-(--ok-seg-item)");
  });

  test("an item is a button with a hit area, the press scale and a focus ring", () => {
    const out = html();
    expect(out).toContain("focus-visible:outline-(--ok-mark)");
    expect(out).toContain("ok-press");
    expect(out).toContain("h-(--ok-seg-item)");
    expect(out).toContain("[--ok-seg-item:calc(var(--ok-seg-h)-2*var(--ok-seg-pad))]");
  });

  test("items are centered, and only the control's own orientation moves them to the start", () => {
    // A Field around the control has its own `data-orientation="vertical"`, which an ancestor
    // variant such as `in-data-[orientation=vertical]` would read as the control's.
    const out = html();
    expect(out).toContain("justify-center");
    expect(out).toContain("group-data-[orientation=vertical]/segmented:justify-start");
    expect(out).not.toContain("in-data-[orientation");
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
        <Segmented defaultValue="a">
          <SegmentedItem value="a">A</SegmentedItem>
        </Segmented>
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
    const controller = createSegmentedController();
    expect(typeof controller.setValue).toBe("function");
    expect(typeof controller.focus).toBe("function");
    expect(createSegmentedController()).not.toBe(controller);
  });
});

describe("Segmented is a field look consumer", () => {
  // `field-look.test.tsx` lists it with the fields: variant and focusRing, the same names and the
  // same defaults, from `FieldLookProvider`. `solid` is its own and never inherited.
  test("takes the look of the page unless it names one, and solid is never inherited", () => {
    const wrapped = (variant: "soft" | "bare" | "outline", own = {}) =>
      renderToStaticMarkup(
        <FieldLookProvider variant={variant}>
          <Segmented aria-label="x" defaultValue="a" {...own}>
            <SegmentedItem value="a">A</SegmentedItem>
          </Segmented>
        </FieldLookProvider>,
      );
    expect(wrapped("soft")).toContain('data-variant="soft"');
    expect(wrapped("bare")).toContain('data-variant="bare"');
    expect(wrapped("soft", { variant: "outline" })).toContain('data-variant="outline"');
    expect(wrapped("soft", { variant: "solid" })).toContain('data-variant="solid"');
    expect(html()).toContain('data-variant="soft"');
  });

  test("focusRing moves the keyboard focus from the item to a halo around the control", () => {
    expect(html()).toContain("focus-visible:outline-(--ok-mark)");
    expect(html()).not.toContain("outline:var(--ok-ring-width)");
    const ring = html({ focusRing: true });
    expect(ring).toContain("outline:var(--ok-ring-width)");
    expect(ring).toContain("focus-visible:outline-none");
    expect(ring).not.toContain("focus-visible:outline-(--ok-mark)");
  });
});

describe("the source of Segmented", () => {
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
    for (const key of ["segmentedNeedsName", "segmentedItemNeedsLabel"] as const) {
      expect(en[key].length).toBeGreaterThan(10);
      expect(ar[key].length).toBeGreaterThan(10);
      expect(ar[key]).toMatch(/[؀-ۿ]/);
    }
    expect(code).toContain('warnOnce("segmentedNeedsName")');
    expect(code).toContain('warnOnce("segmentedItemNeedsLabel")');
  });

  test("a choice makes the select feedback, and a reset, a restore or a controller does not", () => {
    expect(code).toContain('emit("select", { source })');
    expect(code).toContain("feedbackSource(details.source)");
    expect(code).toContain("details.canceled");
  });
});
