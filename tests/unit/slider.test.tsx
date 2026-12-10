// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import { Field, FieldLabel } from "../../registry/okui/components/field";
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderMarks,
  SliderThumb,
  SliderTrack,
} from "../../registry/okui/components/slider";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";

const source = readFileSync("registry/okui/components/slider.tsx", "utf8");
const html = (props: Partial<React.ComponentProps<typeof Slider>> = {}) =>
  renderToStaticMarkup(<Slider aria-label="Volume" defaultValue={50} {...props} />);

describe("Slider", () => {
  test("draws a rail, a fill and one thumb that is a native range named by aria-label", () => {
    const out = html();
    expect(out).toContain('data-slot="slider"');
    expect(out).toContain('data-slot="slider-control"');
    expect(out).toContain('data-slot="slider-track"');
    expect(out).toContain('data-slot="slider-indicator"');
    expect(out.match(/data-slot="slider-thumb"/g)).toHaveLength(1);
    expect(out).toContain('type="range"');
    expect(out).toContain('aria-label="Volume"');
  });

  test("an array is a range: a thumb for each number, named Minimum and Maximum, in the page's language", () => {
    const out = html({ defaultValue: [20, 80] });
    expect(out.match(/data-slot="slider-thumb"/g)).toHaveLength(2);
    expect(out).toContain(`aria-label="${en.sliderMinimum}"`);
    expect(out).toContain(`aria-label="${en.sliderMaximum}"`);
    const arabic = renderToStaticMarkup(
      <MessagesProvider lang="ar">
        <Slider defaultValue={[20, 80]} />
      </MessagesProvider>,
    );
    expect(arabic).toContain(`aria-label="${ar.sliderMinimum}"`);
    expect(arabic).toContain(`aria-label="${ar.sliderMaximum}"`);
  });

  test("more than two thumbs are named by place, and thumbLabels win", () => {
    const three = html({ defaultValue: [10, 20, 70] });
    for (const place of ["1 of 3", "2 of 3", "3 of 3"])
      expect(three).toContain(`aria-label="${place}"`);
    const named = html({ defaultValue: [10, 20], thumbLabels: ["Low", "High"] });
    expect(named).toContain('aria-label="Low"');
    expect(named).toContain('aria-label="High"');
  });

  test("a range keeps aria-label on its group, and a single thumb carries it itself", () => {
    expect(html({ defaultValue: [1, 2] })).toMatch(/aria-label="Volume"[^>]*data-slot="slider"/);
    expect(html()).not.toMatch(/aria-label="Volume"[^>]*data-slot="slider"/);
  });

  test("keeps the thumb inside the rail by default, and can center it", () => {
    expect(source).toContain('thumbAlignment = "edge"');
    expect(html({ thumbAlignment: "center" })).toBeTruthy();
  });

  test("the size is three tokens on the root", () => {
    expect(html({ size: "sm" })).toContain("--ok-slider-thumb:0.875rem");
    expect(html()).toContain("--ok-slider-thumb:1.125rem");
    expect(html({ size: "lg" })).toContain("--ok-slider-thumb:1.5rem");
  });

  test("is vertical when asked, and says so on every part", () => {
    const out = html({ orientation: "vertical" });
    expect(out).toContain('data-orientation="vertical"');
    expect(out).toContain('aria-orientation="vertical"');
  });

  test("shows the formatted value only when asked, in Western digits in both languages", () => {
    expect(html()).not.toContain('data-slot="slider-value"');
    const out = html({ showValue: true, defaultValue: 1234, max: 5000 });
    expect(out).toContain('data-slot="slider-value"');
    expect(out).toContain("1,234");
    const arabic = renderToStaticMarkup(
      <MessagesProvider lang="ar">
        <Slider showValue defaultValue={1234} max={5000} aria-label="x" />
      </MessagesProvider>,
    );
    expect(arabic).toMatch(/1[,٬]234/);
    expect(arabic).not.toMatch(/[٠-٩]/);
  });

  test("a bubble is drawn on each thumb, for the eyes only, and always when asked", () => {
    expect(html()).not.toContain('data-slot="slider-bubble"');
    const out = html({ bubble: true, defaultValue: [10, 90] });
    expect(out.match(/data-slot="slider-bubble"/g)).toHaveLength(2);
    expect(out).toContain('aria-hidden="true"');
    expect(out).toContain("group-data-dragging/thumb:opacity-100");
    expect(html({ bubble: "always" })).toContain("scale-100 opacity-100");
  });

  test("marks put a tick on every step, or on the given values with labels", () => {
    const every = html({ marks: true, max: 4, defaultValue: 2 });
    expect(every.match(/data-slot="slider-mark"/g)).toHaveLength(5);
    const some = html({ marks: [{ value: 0, label: "Low" }, 100], defaultValue: 2 });
    expect(some.match(/data-slot="slider-mark"/g)).toHaveLength(2);
    expect(some).toContain("Low");
    // A tick for every step is a comb past a hundred of them, so it draws none.
    expect(html({ marks: true, max: 1000, defaultValue: 2 })).not.toContain("slider-mark");
    expect(html({ marks: false })).not.toContain("slider-marks");
  });

  test("marks sit on the same scale as the thumb: kept inside the rail, in logical position", () => {
    const out = html({ marks: [0, 100], defaultValue: 2 });
    expect(out).toContain(
      "inset-inline-start:calc(var(--ok-slider-thumb) / 2 + (100% - var(--ok-slider-thumb)) * 0)",
    );
    expect(out).toContain("* 1)");
    const centered = html({ marks: [50], thumbAlignment: "center", defaultValue: 2 });
    expect(centered).toContain("inset-inline-start:50%");
  });

  test("composes from its parts, and the marks part draws nothing outside a slider", () => {
    const out = renderToStaticMarkup(
      <Slider defaultValue={30}>
        <SliderControl>
          <SliderTrack>
            <SliderIndicator />
            <SliderThumb aria-label="Mine" />
          </SliderTrack>
        </SliderControl>
        <SliderMarks marks={[0]} />
      </Slider>,
    );
    expect(out).toContain('aria-label="Mine"');
    expect(out).toContain("slider-mark");
    expect(renderToStaticMarkup(<SliderMarks />)).toBe("");
  });

  test("works in a Field: the label names the thumb", () => {
    const out = renderToStaticMarkup(
      <Field>
        <FieldLabel>Volume</FieldLabel>
        <Slider defaultValue={50} />
      </Field>,
    );
    expect(out).toContain("Volume");
    expect(out).toContain('type="range"');
  });

  test("submits its value under name, and a range as start/end", () => {
    expect(html({ name: "volume" })).toContain('name="volume"');
    expect(html({ name: "price", defaultValue: [200, 800], max: 1000 })).toContain(
      'value="200/800"',
    );
  });

  test("disabled and read-only are on the root", () => {
    expect(html({ disabled: true })).toContain("data-disabled");
    expect(html({ readOnly: true })).toContain("data-readonly");
  });

  test("source follows the shipped rules: logical CSS, strings from messages", () => {
    expect(source).not.toMatch(/\b(ml|mr|pl|pr)-\d|text-(left|right)|rounded-[lr]\b|border-[lr]\b/);
    expect(source).toContain("useMessages");
    expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0")).toBe(true);
  });

  describe("the six looks", () => {
    const looks = ["inline", "stepped", "fluid", "wave", "bubble", "ruler"] as const;
    const upright = ["stepped", "fluid", "wave", "bubble"] as const;
    const ranged = ["inline", "stepped", "fluid", "wave", "bubble"] as const;
    const styled = (props: Partial<React.ComponentProps<typeof Slider>> = {}) =>
      renderToStaticMarkup(<Slider aria-label="Level" defaultValue={50} {...props} />);

    test("each is drawn on the UI SDK slider: a native range input named by aria-label", () => {
      for (const variant of looks) {
        const out = styled({ variant });
        expect(out).toContain(`data-variant="${variant}"`);
        expect(out.match(/type="range"/g)).toHaveLength(1);
        expect(out).toContain('aria-label="Level"');
        expect(out).toContain('data-slot="slider-control"');
      }
    });

    test("a range gets a thumb for each number in every look but the ruler, named like any range", () => {
      for (const variant of ranged) {
        const out = styled({ variant, defaultValue: [20, 70] });
        expect(out).toContain(`data-variant="${variant}"`);
        expect(out.match(/type="range"/g)).toHaveLength(2);
        expect(out).toContain(`aria-label="${en.sliderMinimum}"`);
        expect(out).toContain(`aria-label="${en.sliderMaximum}"`);
      }
      const named = styled({
        variant: "wave",
        defaultValue: [20, 70],
        thumbLabels: ["From", "To"],
      });
      expect(named).toContain('aria-label="From"');
      expect(named).toContain('aria-label="To"');
    });

    test("an upright track is drawn in the looks that can stand: the thumbs and the control say so", () => {
      for (const variant of upright) {
        const out = styled({ variant, orientation: "vertical" });
        expect(out).toContain(`data-variant="${variant}"`);
        expect(out).toContain('data-orientation="vertical"');
        expect(out).not.toContain('data-orientation="horizontal"');
      }
    });

    test("inline stays horizontal and the ruler is one needle, so anything else keeps the default look", () => {
      const asked: Partial<React.ComponentProps<typeof Slider>>[] = [
        { variant: "inline", orientation: "vertical" },
        { variant: "ruler", orientation: "vertical" },
        { variant: "ruler", defaultValue: [10, 20] },
      ];
      for (const props of asked) {
        const out = styled(props);
        expect(out).not.toContain("data-variant=");
        expect(out).toContain('data-slot="slider-indicator"');
      }
    });

    test("children compose the parts, so they keep the default look", () => {
      const out = renderToStaticMarkup(
        <Slider variant="wave" defaultValue={50} aria-label="x">
          <SliderControl>
            <SliderTrack>
              <SliderIndicator />
              <SliderThumb aria-label="x" />
            </SliderTrack>
          </SliderControl>
        </Slider>,
      );
      expect(out).not.toContain("data-variant=");
    });

    test("inline and fluid write their label and value inside the track, and the label names it", () => {
      for (const variant of ["inline", "fluid"] as const) {
        const out = styled({ variant, label: "Volume", defaultValue: 64, "aria-label": undefined });
        expect(out).toContain("Volume");
        expect(out).toContain("64");
        expect(out).toContain('aria-label="Volume"');
      }
    });

    test("a range reads both values in the track, joined with an en dash", () => {
      for (const variant of ["inline", "fluid"] as const) {
        const out = styled({ variant, label: "Price", defaultValue: [20, 70] });
        expect(out).toContain("20 – 70");
      }
    });

    test("fluid draws the same row twice, the second clipped to the fill, and has no thumb of its own", () => {
      const out = styled({ variant: "fluid", label: "Volume" });
      expect(out.match(/Volume/g)?.length).toBeGreaterThanOrEqual(2);
      expect(out).toContain("clip-path");
      expect(out).toContain("text-primary-foreground");
    });

    test("stepped draws a dot for every step, none past fifty, and none with showTicks off", () => {
      const dots = (props: Partial<React.ComponentProps<typeof Slider>>) =>
        (styled({ variant: "stepped", ...props }).match(/data-slot="slider-dot"/g) ?? []).length;
      expect(dots({ min: 0, max: 10, step: 1 })).toBe(11);
      expect(dots({ min: 0, max: 1000, step: 1 })).toBe(0);
      expect(dots({ min: 0, max: 10, step: 1, showTicks: false })).toBe(0);
    });

    test("wave draws the bars it is asked for, filled up to the value, and between a range's thumbs", () => {
      const out = styled({ variant: "wave", bars: 10, defaultValue: 50 });
      expect(out.match(/h-\[70%\]/g)).toHaveLength(10);
      // The bars from the start up to the one at the value, the sixth of ten at 50%.
      expect(out.match(/bg-primary/g)?.length).toBe(6);
      const between = styled({ variant: "wave", bars: 10, defaultValue: [30, 70] });
      // The bars from the one at 30% to the one at 70%: the fourth to the seventh of ten.
      expect(between.match(/bg-primary/g)?.length).toBe(4);
      expect(styled({ variant: "wave", orientation: "vertical" }).match(/w-\[70%\]/g)).toHaveLength(
        20,
      );
    });

    test("bubble draws its bubble only while dragged, so none at rest, and always when asked", () => {
      // The bubble sits in the thumb, and is mounted only while it is shown.
      expect(styled({ variant: "bubble" })).not.toContain("px-3 py-1");
      expect(styled({ variant: "bubble", bubble: "always" })).toContain("px-3 py-1");
      expect(
        styled({ variant: "bubble", defaultValue: [20, 70] }).match(/type="range"/g),
      ).toHaveLength(2);
    });

    test("ruler reads the value with the decimals of the step, and the unit, to the eye and the ear", () => {
      const out = styled({
        variant: "ruler",
        min: 40,
        max: 120,
        step: 0.5,
        defaultValue: 72,
        unit: "kg",
      });
      expect(out).toContain("72.0");
      expect(out).toContain("kg");
      expect(out).toContain('aria-valuetext="72.0 kg"');
      // The maximum gets a tick when the step does not divide the range.
      expect(styled({ variant: "ruler", min: 0, max: 10, step: 4, defaultValue: 4 })).toContain(
        ">10<",
      );
    });

    test("size, marks, showValue and the hover bubble reach the looks that have room for them", () => {
      for (const variant of ["stepped", "fluid", "wave", "bubble", "inline"] as const) {
        const small = styled({ variant, size: "sm" });
        const large = styled({ variant, size: "lg" });
        expect(small).toContain('data-size="sm"');
        expect(small).not.toBe(large);
        expect(styled({ variant, marks: [0, 50, 100] })).toContain('data-slot="slider-marks"');
      }
      for (const variant of ["stepped", "wave", "bubble"] as const) {
        expect(styled({ variant, showValue: true })).toContain("<output");
      }
      expect(styled({ variant: "stepped", bubble: "always" })).toContain(
        'data-slot="slider-bubble"',
      );
    });

    test("they take a format like any slider, in Western digits in Arabic", () => {
      const out = renderToStaticMarkup(
        <MessagesProvider lang="ar">
          <Slider
            variant="fluid"
            defaultValue={0.64}
            max={1}
            step={0.01}
            format={{ style: "percent" }}
            aria-label="x"
          />
        </MessagesProvider>,
      );
      expect(out).toMatch(/64\s?%/);
      expect(out).not.toMatch(/[٠-٩]/);
    });

    test("the track every look presses against takes the full size, so it never collapses in a flex parent", () => {
      // The SDK writes position: relative on the track, which a flex control sizes to its content.
      for (const variant of ["fluid", "wave"] as const) {
        const out = styled({ variant });
        expect(out).toMatch(/class="[^"]*\bw-full\b[^"]*"[^>]*data-slot="slider-track"/);
      }
    });

    test("the logical sides are used, so a right to left page mirrors them", () => {
      const styles = readFileSync("registry/okui/components/slider-styles.tsx", "utf8");
      expect(styles).toContain("insetInlineStart");
      expect(styles).not.toMatch(/\b(left|right)-\d|marginLeft|marginRight|\bleft:|\bright:/);
    });
  });
});
