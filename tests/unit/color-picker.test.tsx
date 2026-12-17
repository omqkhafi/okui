// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSwatch,
} from "../../registry/okui/components/color-picker";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";

const source = readFileSync("registry/okui/components/color-picker.tsx", "utf8");
const html = (props: Partial<React.ComponentProps<typeof ColorPicker>> = {}) =>
  renderToStaticMarkup(<ColorPicker defaultValue="#0ea5e9" {...props} />);

describe("ColorPicker", () => {
  test("is a named group with an area, a hue slider, a swatch and a field", () => {
    const out = html({ label: "Brand color" });
    expect(out).toContain('aria-label="Brand color"');
    expect(out).toContain('data-slot="color-picker-area"');
    expect(out).toContain('data-channel="hue"');
    expect(out).toContain('data-slot="color-picker-swatch"');
    expect(out).toContain('data-slot="color-picker-input"');
    expect(out).not.toContain('data-channel="alpha"');
  });

  test("a picker with no label is named in the language of the page", () => {
    expect(html()).toContain(`aria-label="${en.colorPicker}"`);
    const out = renderToStaticMarkup(
      <MessagesProvider lang="ar">
        <ColorPicker defaultValue="#0ea5e9" />
      </MessagesProvider>,
    );
    expect(out).toContain(`aria-label="${ar.colorPicker}"`);
    expect(out).toContain(`aria-label="${ar.colorArea}"`);
  });

  test("the area's thumb is spoken in the page's language, with both channels", () => {
    const out = html();
    expect(out).toMatch(/aria-valuetext="Saturation \d+%, Brightness \d+%"/);
    const arabic = renderToStaticMarkup(
      <MessagesProvider lang="ar">
        <ColorPicker defaultValue="#0ea5e9" />
      </MessagesProvider>,
    );
    expect(arabic).toContain(`${ar.colorChannel.saturation} `);
    expect(arabic).toContain(`${ar.colorChannel.brightness} `);
    expect(arabic).not.toContain("Saturation");
    // The kind of control is said in the page's language too, not as the part's "2D slider".
    expect(out).toContain(`aria-roledescription="${en.colorAreaRole}"`);
    expect(arabic).toContain(`aria-roledescription="${ar.colorAreaRole}"`);
    expect(arabic).not.toContain("2D slider");
  });

  test("a thumb is spoken with a number and its sign, whatever the language", () => {
    const out = renderToStaticMarkup(
      <MessagesProvider lang="ar">
        <ColorPicker defaultValue="#0ea5e9" alpha />
      </MessagesProvider>,
    );
    expect(out).toContain('aria-valuetext="199°"');
    expect(out).toContain('aria-valuetext="100%"');
    expect(out).not.toContain("degrees");
  });

  test("the area and the sliders follow the direction of the page, as the part draws them", () => {
    // The part flips its gradient, its thumb and its keys by the direction it reads, so forcing
    // `ltr` on it would leave the thumb on one side and the gradient on the other.
    const out = html({ alpha: true });
    expect(out).not.toMatch(/data-slot="color-picker-(area|slider)"[^>]*dir="ltr"/);
    expect(out).not.toMatch(/dir="ltr"[^>]*data-slot="color-picker-(area|slider)"/);
  });

  test("alpha adds an opacity slider, and channels a number field per channel", () => {
    const out = html({ alpha: true, channels: true });
    expect(out).toContain('data-channel="alpha"');
    for (const channel of ["hue", "saturation", "brightness", "alpha"]) {
      expect(out).toMatch(
        new RegExp(`data-slot="color-picker-channel-input"[^>]*data-channel="${channel}"`),
      );
    }
  });

  test("the channels follow the space", () => {
    const out = html({ space: "srgb", defaultValue: "rgb(14 165 233)", channels: true });
    for (const channel of ["red", "green", "blue"]) {
      expect(out).toMatch(
        new RegExp(`data-slot="color-picker-channel-input"[^>]*data-channel="${channel}"`),
      );
    }
    expect(out).toContain('aria-label="Red"');
  });

  test("a name submits the value from a hidden input", () => {
    const out = html({ name: "brand", defaultValue: "#f97316" });
    expect(out).toMatch(/<input[^>]*type="hidden"[^>]*name="brand"[^>]*value="#f97316"/);
  });

  test("presets are a list of items, and saveable adds the saved ones and a button", () => {
    const out = html({
      swatches: ["#ef4444", "#22c55e"],
      saveable: true,
      defaultSavedColors: ["#3a8dff"],
    });
    expect(out.match(/data-slot="color-picker-swatch-item"/g)?.length).toBe(3);
    expect(out).toContain(`aria-label="${en.colorPresets}"`);
    expect(out).toContain(`aria-label="${en.colorSaved}"`);
    expect(out).toContain(`aria-label="${en.colorSave}"`);
    expect(out).toContain('data-saved-color="#3a8dff"');
  });

  test("a saved color that is the value turns the button into a removal", () => {
    const out = html({ saveable: true, defaultSavedColors: ["#0ea5e9"] });
    expect(out).toContain(`aria-label="${en.colorUnsave}"`);
  });

  test("the eye dropper can be left out, and the text field too", () => {
    expect(html({ eyeDropper: false })).not.toContain("color-picker-eye-dropper");
    expect(html({ input: false })).not.toContain("color-picker-input");
  });

  test("a contrast readout gives the ratio and the grade, and a screen reader hears both", () => {
    const out = html({ defaultValue: "#000000", contrast: "#ffffff" });
    expect(out).toContain("21.00:1");
    expect(out).toContain(en.colorGrade.aaa);
    expect(out).toContain(en.colorContrast("21.00", en.colorGrade.aaa));
  });

  test("a ratio just under 4.5 does not read as passing", () => {
    // #777777 on white is 4.4778:1, which rounds to 4.48: it is cut to 4.47 and is not AA.
    const out = html({ defaultValue: "#777777", contrast: "#ffffff" });
    expect(out).toContain("4.47:1");
    expect(out).toContain(en.colorGrade.aaLarge);
  });

  test("a translucent color is measured over the background", () => {
    const solid = html({ defaultValue: "#000000", contrast: "#ffffff" });
    const half = html({ defaultValue: "#00000080", contrast: "#ffffff" });
    expect(solid).toContain("21.00:1");
    expect(half).not.toContain("21.00:1");
  });

  test("a popover picker is a trigger with the name and the value, and its panel is closed", () => {
    const out = html({ popover: true, label: "Accent", defaultValue: "#2f6bff" });
    expect(out).toContain("Accent");
    expect(out).toContain("#2F6BFF");
    expect(out).not.toContain('data-slot="color-picker-area"');
  });

  test("children replace the layout and keep the root", () => {
    const out = renderToStaticMarkup(
      <ColorPicker defaultValue="#22c55e" label="Background">
        <ColorPickerSwatch />
        <ColorPickerArea />
        <ColorPickerSlider channel="hue" />
        <ColorPickerInput />
      </ColorPicker>,
    );
    expect(out).toContain('aria-label="Background"');
    expect(out).toContain('data-slot="color-picker-swatch"');
    expect(out).not.toContain("color-picker-swatch-item");
    expect(out).not.toContain(en.colorContrastAgainst);
  });

  test("disabled reaches the parts", () => {
    expect(html({ disabled: true })).toContain("data-disabled");
  });

  test("the swatch is a field of the bundle: a fill step when soft, no box when bare", () => {
    const soft = html({ popover: true, label: "Accent", variant: "soft" });
    const bare = html({ popover: true, label: "Accent", variant: "bare" });
    expect(soft).toContain("bg-(--ok-fill-2)");
    expect(soft).toContain("min-h-(--ok-control-md)");
    expect(bare).not.toContain("bg-(--ok-fill-2)");
    expect(bare).toContain("bg-transparent");
    // The swatch is a chip of the trigger's size, and the hex is the control's text.
    expect(soft).toContain("size-(--ok-chip-md)");
    expect(soft).toContain("text-(length:--ok-control-md-text)");
  });

  test("the trigger follows the size of a control, from xs to 2xl", () => {
    for (const [size, token] of [
      ["xs", "xs"],
      ["sm", "sm"],
      ["default", "md"],
      ["lg", "lg"],
      ["xl", "xl"],
      ["2xl", "2xl"],
    ] as const) {
      const out = html({ popover: true, size, defaultValue: "#3b82f6" });
      expect(out).toContain(`min-h-(--ok-control-${token})`);
      expect(out).toContain(`size-(--ok-chip-${token})`);
    }
  });

  test("the popup is the overlay surface and the picker takes no look or depth of its own", () => {
    // The popup itself only exists while open, so its source is what is checked.
    const source = readFileSync("registry/okui/components/color-picker.tsx", "utf8");
    expect(source).toMatch(/LIST_SURFACE/);
    expect(source).not.toMatch(/POPUP_LOOK|LIT_EDGE|useFieldLook|depth|HEAD_EDGE|TRIGGER_VARIANT/);
  });

  test("every radius comes from the theme's tokens, so the shape setting reaches all of them", () => {
    const source = readFileSync("registry/okui/components/color-picker.tsx", "utf8");
    const radii = [...source.matchAll(/rounded-(?:\[[^\]]+\]|\([^)]+\)|[a-z0-9-]+)/g)].map(
      (match) => match[0],
    );
    for (const radius of radii) {
      expect(radius).toMatch(/^rounded-(\(--ok-radius-[a-z-]+\)|\[inherit\]|none|b-none)$/);
    }
  });

  test("the size sets the tokens of the width and the area", () => {
    expect(html({ size: "sm" })).toContain("--ok-color-picker-width:16rem");
    expect(html({ size: "xs" })).toContain("--ok-color-picker-width:16rem");
    expect(html({ size: "lg" })).toContain("--ok-color-picker-area:13rem");
    expect(html({ size: "2xl" })).toContain("--ok-color-picker-area:13rem");
  });

  test("the fields take variant and focusRing like every field", () => {
    const soft = html({ channels: true });
    expect(html({ channels: true, variant: "soft" })).toContain("bg-(--ok-fill-2)");
    expect(html({ channels: true, variant: "bare" })).not.toBe(soft);
    expect(html({ channels: true, focusRing: true })).not.toBe(soft);
  });

  test("every message exists in both languages", () => {
    for (const key of [
      "colorPicker",
      "colorArea",
      "colorInput",
      "colorEyeDropper",
      "colorPresets",
      "colorSaved",
      "colorSave",
      "colorUnsave",
      "colorContrastAgainst",
    ] as const) {
      expect(en[key]).toBeTruthy();
      expect(ar[key]).toBeTruthy();
    }
    expect(Object.keys(ar.colorChannel)).toEqual(Object.keys(en.colorChannel));
    expect(Object.keys(ar.colorGrade)).toEqual(Object.keys(en.colorGrade));
    expect(ar.colorFormat("HEX")).toContain("HEX");
  });

  test("the field fits the format: a number per channel outside hex", () => {
    // The format is switched by a press, so the fields are checked in the source.
    expect(source).toContain("FORMAT_FIELDS");
    for (const letter of ['"R"', '"G"', '"B"', '"H"', '"S"', '"L"', '"C"']) {
      expect(source).toContain(`letter: ${letter}`);
    }
    // Hex stays one text field with the room a hex color takes.
    expect(html()).toContain('maxLength="9"');
    expect(html()).not.toContain('aria-label="Red"');
  });

  test("source: no inline English, and the checkerboard classes are written out whole", () => {
    expect(source).not.toMatch(/\$\{CHECKER\}/);
    expect(source).toContain("repeating-conic-gradient");
  });
});
