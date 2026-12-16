// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import { Slider } from "../../registry/okui/components/slider";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";

const strip = readFileSync("registry/okui/components/slider-strip.tsx", "utf8");
const html = (props: Partial<React.ComponentProps<typeof Slider>> = {}) =>
  renderToStaticMarkup(
    <Slider variant="strip" aria-label="Days" defaultValue={[20, 70]} {...props} />,
  );

describe("Slider strip look", () => {
  test("is a group of two native range thumbs named for the start and the end of the range", () => {
    const out = html();
    expect(out).toContain('data-variant="strip"');
    expect(out).toMatch(/aria-label="Days"[^>]*data-slot="slider"/);
    expect(out.match(/type="range"/g)).toHaveLength(2);
    expect(out.match(/data-slot="slider-thumb"/g)).toHaveLength(2);
    expect(out).toContain(`aria-label="${en.sliderRangeStart}"`);
    expect(out).toContain(`aria-label="${en.sliderRangeEnd}"`);
    const arabic = renderToStaticMarkup(
      <MessagesProvider lang="ar">
        <Slider variant="strip" defaultValue={[20, 70]} />
      </MessagesProvider>,
    );
    expect(arabic).toContain(`aria-label="${ar.sliderRangeStart}"`);
    expect(arabic).toContain(`aria-label="${ar.sliderRangeEnd}"`);
    expect(html({ thumbLabels: ["From", "To"] })).toContain('aria-label="From"');
  });

  test("each thumb speaks its value, bounds and format, as any range does", () => {
    const out = html({ min: 0, max: 89, defaultValue: [20, 59], format: (i) => `day ${i}` });
    expect(out).toContain('aria-valuetext="day 20"');
    expect(out).toContain('aria-valuetext="day 59"');
    expect(out).toContain('value="20"');
    expect(out).toContain('value="59"');
    expect(html({ name: "span" })).toContain('value="20/70"');
  });

  test("the hatch and the dimming come from tokens, with nothing literal", () => {
    const out = html();
    expect(out).toContain("repeating-linear-gradient(135deg");
    expect(out).toContain(
      "var(--ok-slider-hatch,color-mix(in_oklab,var(--primary)_55%,transparent))",
    );
    expect(out).toContain("_0_1px,transparent_1px_6px");
    expect(out).toContain("bg-background/60");
    expect(out).toContain("bg-muted/30");
    expect(out).toContain("rounded-(--ok-radius-surface)");
    expect(out).toContain("duration-(--ok-dur-hover)");
    expect(out).toContain("motion-reduce:transition-none");
    expect(out).toContain("--ok-slider-handle");
    expect(strip).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(|oklch\(/i);
  });

  test("the hatch and the veil are placed with logical properties", () => {
    const out = html();
    // The veil before the selection, the veil after it, and the selection itself.
    expect(out).toContain("inset-inline-start:0;inline-size:20%");
    expect(out).toContain("inset-inline-end:0;inline-size:30%");
    expect(out).toContain("inset-inline-start:20%;width:50%");
    expect(out).toContain("--slider-thumb-position:20%");
    expect(out).toContain("--slider-thumb-position:70%");
    expect(strip).not.toMatch(/\b(left|right)-\d|marginLeft|marginRight|\bleft:|\bright:/);
    expect(strip).not.toMatch(/\b(ml|mr|pl|pr)-\d|text-(left|right)|rounded-[lr]\b|border-[lr]\b/);
  });

  test("hatch={false} is a plain tint, and invalid turns the lines destructive", () => {
    const plain = html({ hatch: false });
    expect(plain).not.toContain("repeating-linear-gradient");
    expect(plain).toContain("bg-primary/15");
    expect(html()).toContain(
      "in-data-invalid:[--ok-slider-hatch:color-mix(in_oklab,var(--destructive)_55%,transparent)]",
    );
  });

  test("the handles are bars that grow, with a press box of 16 px and 44 px on a coarse pointer", () => {
    const out = html();
    expect(out).toContain("h-(--ok-control-xs) w-1 rounded-(--ok-radius-full)");
    expect(out).toContain("group-hover/handle:h-(--ok-control-sm)");
    expect(out).toContain("group-has-focus-visible/handle:h-(--ok-control-sm)");
    expect(out).toContain("outline-(length:--ok-ring-width)");
    expect(out).toContain("w-4");
    expect(out).toContain("pointer-coarse:w-11");
  });

  test("size is the height, and a class on the root can set another", () => {
    expect(html({ size: "sm" })).toContain("[--ok-slider-track:2.5rem]");
    expect(html()).toContain("[--ok-slider-track:4.5rem]");
    expect(html({ size: "lg" })).toContain("[--ok-slider-track:6rem]");
    expect(html({ className: "[--ok-slider-track:3.5rem]" })).toContain(
      "[--ok-slider-track:3.5rem]",
    );
  });

  test("background is drawn behind the selection, as a node or a function, and hidden from a reader", () => {
    expect(html()).not.toContain("slider-strip-background");
    const node = html({ background: <i data-test="series" /> });
    expect(node).toContain('data-slot="slider-strip-background"');
    expect(node).toContain('data-test="series"');
    expect(node).toMatch(/aria-hidden="true"[^>]*><span data-slot="slider-strip-background"/);
    const fn = html({
      min: 0,
      max: 89,
      background: ({ value, min, max }) => <b>{`${value.join("-")}/${min}/${max}`}</b>,
    });
    expect(fn).toContain("20-70/0/89");
  });

  test("a press on the strip is read by a layer of its own, under the handles", () => {
    const out = html();
    expect(out).toContain('data-slot="slider-strip-surface"');
    expect(out.indexOf('data-slot="slider-strip-surface"')).toBeLessThan(
      out.indexOf('data-slot="slider-thumb"'),
    );
    expect(out).toContain("cursor-grab");
    expect(html({ disabled: true })).not.toContain("cursor-grab");
    expect(html({ readOnly: true })).not.toContain("cursor-grab");
  });

  test("it keeps the default look where it cannot be drawn, and takes children as the others do", () => {
    const asked: Partial<React.ComponentProps<typeof Slider>>[] = [
      { orientation: "vertical" },
      { defaultValue: 50 },
      { defaultValue: [10, 20, 30] },
    ];
    for (const props of asked) {
      const out = html(props);
      expect(out).not.toContain("data-variant=");
      expect(out).toContain('data-slot="slider-indicator"');
      expect(out).not.toContain("slider-strip");
    }
  });

  test("the handles are centered on their values whatever thumbAlignment says", () => {
    expect(html({ thumbAlignment: "edge" })).toContain("--slider-thumb-position:20%");
    expect(html({ thumbAlignment: "edge", marks: [0, 100] })).toContain('data-slot="slider-marks"');
  });

  test("it is part of the shipped item, with the shipped rules", () => {
    expect(strip.startsWith("// SPDX-License-Identifier: Apache-2.0")).toBe(true);
    const registry = JSON.parse(readFileSync("registry.json", "utf8")) as {
      items: { name: string; files: { target: string }[] }[];
    };
    const item = registry.items.find((entry) => entry.name === "slider")!;
    expect(item.files.map((file) => file.target)).toContain("components/okui/slider-strip.tsx");
  });
});
