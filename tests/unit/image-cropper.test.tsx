// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import {
  ImageCropper,
  ImageCropperFileButton,
  ImageCropperGrid,
  ImageCropperHandle,
  ImageCropperImage,
  ImageCropperRatios,
  ImageCropperSave,
  ImageCropperSelection,
  ImageCropperViewport,
  ImageCropperZoom,
  ratioLabel,
} from "../../registry/okui/components/image-cropper";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";

const source = readFileSync("registry/okui/components/image-cropper.tsx", "utf8");
const photo = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E";
const html = (props: Partial<React.ComponentProps<typeof ImageCropper>> = {}) =>
  renderToStaticMarkup(<ImageCropper aria-label="Photo" src={photo} {...props} />);
const inArabic = (props: Partial<React.ComponentProps<typeof ImageCropper>> = {}) =>
  renderToStaticMarkup(
    <MessagesProvider lang="ar">
      <ImageCropper src={photo} {...props} />
    </MessagesProvider>,
  );

describe("ImageCropper", () => {
  test("is a named group, busy until the picture loads, with the picture and the crop area", () => {
    const out = html();
    expect(out).toContain('data-slot="image-cropper"');
    expect(out).toContain('role="group"');
    expect(out).toContain('aria-label="Photo"');
    expect(out).toContain("data-loading");
    expect(out).toContain('aria-busy="true"');
    expect(out).toContain('data-slot="image-cropper-viewport"');
    expect(out).toContain('data-slot="image-cropper-image"');
    expect(out).toContain('data-slot="image-cropper-selection"');
    expect(out).toContain('role="slider"');
  });

  test("the crop area and the handles are named in the language of the page", () => {
    const out = html();
    expect(out).toContain(`aria-label="${en.imageCropperSelection}"`);
    expect(out).toContain(`aria-roledescription="${en.imageCropperSelectionRole}"`);
    expect(out).toContain(`aria-label="${en.imageCropperHandle.nw}"`);
    expect(out).toContain(`aria-label="${en.imageCropperHandle.se}"`);
    const arabic = inArabic();
    expect(arabic).toContain(`aria-label="${ar.imageCropper}"`);
    expect(arabic).toContain(`aria-label="${ar.imageCropperSelection}"`);
    expect(arabic).toContain(`aria-label="${ar.imageCropperHandle.ne}"`);
    expect(arabic).toContain(`aria-label="${ar.imageCropperZoom}"`);
  });

  test("a box has eight handles, and `handles` picks them or removes them", () => {
    expect(html().match(/data-slot="image-cropper-handle"/g)).toHaveLength(8);
    const corners = html({ handles: ["nw", "se"] });
    expect(corners.match(/data-slot="image-cropper-handle"/g)).toHaveLength(2);
    expect(corners).toContain('data-position="nw"');
    expect(corners).not.toContain('data-position="n"');
    expect(html({ handles: false })).not.toContain('data-slot="image-cropper-handle"');
  });

  test("a frame has no handles, and a circle says its shape", () => {
    const frame = html({ mode: "frame", shape: "circle" });
    expect(frame).toContain('data-mode="frame"');
    expect(frame).toContain('data-shape="circle"');
    expect(frame).not.toContain('data-slot="image-cropper-handle"');
    expect(html()).toContain('data-mode="box"');
  });

  test("the zoom is a range input, drawn from the zoom state, with zoom buttons to each side", () => {
    const out = html();
    expect(out).toContain('type="range"');
    expect(out).toContain('min="1"');
    expect(out).toContain('max="10"');
    expect(out).toContain(`aria-label="${en.imageCropperZoom}"`);
    expect(out).toContain(`aria-label="${en.imageCropperZoomIn}"`);
    expect(out).toContain(`aria-label="${en.imageCropperZoomOut}"`);
    expect(html({ maxZoom: 4 })).toContain('max="4"');
  });

  test("rotate, flip and reset are buttons with names", () => {
    const out = html();
    expect(out).toContain(`aria-label="${en.imageCropperRotate}"`);
    expect(out).toContain(`aria-label="${en.imageCropperRotateBack}"`);
    expect(out).toContain(`aria-label="${en.imageCropperFlipHorizontal}"`);
    expect(out).toContain(`aria-label="${en.imageCropperFlipVertical}"`);
    expect(out).toContain(en.imageCropperReset);
  });

  test("`controls` lists the ones to show, or none", () => {
    const some = html({ controls: ["zoom", "flip"] });
    expect(some).toContain('type="range"');
    expect(some).toContain(en.imageCropperFlipHorizontal);
    expect(some).not.toContain(en.imageCropperRotate);
    expect(some).not.toContain(en.imageCropperReset);
    const none = html({ controls: false });
    expect(none).not.toContain('type="range"');
    expect(none).not.toContain(en.imageCropperFlipHorizontal);
  });

  test("ratios draw a pressed list, with `Free` for null and labels from the number", () => {
    const out = html({ ratios: true });
    expect(out).toContain(`aria-label="${en.imageCropperRatios}"`);
    expect(out).toContain(en.imageCropperRatioFree);
    expect(out).toContain(">1:1<");
    expect(out).toContain(">4:3<");
    expect(out).toContain(">16:9<");
    expect(out).toContain('aria-pressed="true"');
    expect(html()).not.toContain(en.imageCropperRatios);
  });

  test("a list of ratios takes labels of its own, and the ratio it starts on is pressed", () => {
    const out = html({
      ratios: [{ value: 3, label: "Cover" }, { value: 1, label: "Avatar" }, null],
      defaultAspectRatio: 1,
    });
    expect(out).toContain("Cover");
    expect(out).toContain("Avatar");
    const pressed = out.match(/<button[^>]*aria-pressed="true"[^>]*>[^<]*/g) ?? [];
    expect(pressed).toHaveLength(1);
    expect(pressed[0]).toContain("Avatar");
  });

  test("ratioLabel writes a small whole-number ratio, or a rounded decimal", () => {
    expect(ratioLabel(1)).toBe("1:1");
    expect(ratioLabel(16 / 9)).toBe("16:9");
    expect(ratioLabel(4 / 3)).toBe("4:3");
    expect(ratioLabel(3 / 4)).toBe("3:4");
    expect(ratioLabel(2.39)).toMatch(/^\d+(:\d+|\.\d+)$/);
  });

  test("the save button is there with onSave, and the file button with onFileChange", () => {
    expect(html()).not.toContain(`>${en.imageCropperSave}<`);
    expect(html({ onSave: () => {} })).toContain(`>${en.imageCropperSave}<`);
    expect(html({ onSave: () => {} })).toContain("disabled");
    expect(html({ onFileChange: () => {} })).toContain(en.imageCropperChoose);
    expect(html({ onFileChange: () => {} })).toContain('type="file"');
  });

  test("with no picture it invites you to choose one, and shows no controls", () => {
    const out = renderToStaticMarkup(<ImageCropper aria-label="Photo" onFileChange={() => {}} />);
    expect(out).toContain('data-state="empty"');
    expect(out).toContain(en.imageCropperEmpty);
    expect(out).toContain(en.imageCropperChoose);
    expect(out).not.toContain('type="range"');
    expect(out).not.toContain(en.imageCropperReset);
  });

  test("read-only shows the crop only: no handles, no controls, and the crop area says so", () => {
    const out = html({ readOnly: true, onSave: () => {} });
    expect(out).toContain("data-readonly");
    expect(out).toContain('aria-readonly="true"');
    expect(out).not.toContain('data-slot="image-cropper-handle"');
    expect(out).not.toContain('type="range"');
    expect(out).not.toContain(`>${en.imageCropperSave}<`);
  });

  test("disabled is the SDK's: the root says so", () => {
    const out = html({ disabled: true });
    expect(out).toContain("data-disabled");
    expect(out).toContain("data-disabled:opacity-50");
  });

  test("the size sets how wide the cropper is and how tall the picture gets", () => {
    expect(html({ size: "sm" })).toContain("[--ok-image-cropper-width:calc(var(--spacing)*80)]");
    expect(html()).toContain("[--ok-image-cropper-width:calc(var(--spacing)*128)]");
    expect(html({ size: "lg" })).toContain("[--ok-image-cropper-height:calc(var(--spacing)*120)]");
  });

  test("the grid is shown on a drag, always, or never", () => {
    expect(html()).toContain("data-dragging:opacity-100");
    expect(html({ grid: "always" })).toContain("opacity-100");
    expect(html({ grid: false })).toContain('class="ok-image-cropper-grid');
    expect(html({ grid: false })).toContain("hidden");
  });

  test("the parts compose a layout of your own", () => {
    const out = renderToStaticMarkup(
      <ImageCropper aria-label="Cover" src={photo} aspectRatio={3}>
        <ImageCropperViewport className="rounded-none">
          <ImageCropperImage alt="Mountains" />
          <ImageCropperSelection>
            <ImageCropperGrid visible="always" />
          </ImageCropperSelection>
          <ImageCropperHandle position="se" />
        </ImageCropperViewport>
        <ImageCropperRatios ratios={[1, null]} />
        <ImageCropperZoom />
        <ImageCropperSave>Cut</ImageCropperSave>
        <ImageCropperFileButton onFileChange={() => {}} />
      </ImageCropper>,
    );
    expect(out).toContain('alt="Mountains"');
    expect(out).toContain("rounded-none");
    expect(out).toContain('data-position="se"');
    expect(out).not.toContain('data-position="nw"');
    expect(out).toContain(">Cut<");
    expect(out).toContain(">1:1<");
    expect(out).toContain('type="range"');
  });

  test("a part outside a cropper says so", () => {
    expect(() => renderToStaticMarkup(<ImageCropperZoom />)).toThrow(/inside an ImageCropper/);
  });

  test("a picture with no alt is named after the cropper", () => {
    expect(html()).toContain(`alt="${en.imageCropper}"`);
    expect(html({ alt: "Mountains" })).toContain('alt="Mountains"');
  });
});

describe("Image cropper source", () => {
  test("uses logical sides only, and never forces a direction", () => {
    expect(source).not.toMatch(/\b(ml|mr|pl|pr)-|text-(left|right)|rounded-[lr]\b|border-[lr]\b/);
    expect(source).toContain("ms-auto");
    expect(source).not.toMatch(/dir=["']ltr["']|dir=\{["']ltr["']\}/);
  });

  test("every radius is a token of the theme", () => {
    const radii = [...source.matchAll(/\brounded-[^\s"'`]+/g)].map((m) => m[0]);
    for (const radius of radii) {
      expect(radius).toMatch(/^rounded-\(--ok-radius-[a-z0-9-]+\)$/);
    }
    expect(radii.length).toBeGreaterThan(3);
    expect(source).not.toMatch(/border-radius\s*:\s*\d/);
  });

  test("class names are written out, never built from a template", () => {
    expect(source).not.toMatch(/className=\{`/);
    expect(source).not.toMatch(
      /["'`][^"'`\n]*\$\{[^}]*\}[^"'`\n]*(?:rounded|bg-|text-|border-|size-)/,
    );
  });

  test("motion stays off under reduced motion", () => {
    expect(source).toContain("motion-reduce:transition-none");
  });

  test("the messages for every part exist in both languages", () => {
    for (const key of [
      "imageCropper",
      "imageCropperSelection",
      "imageCropperSelectionRole",
      "imageCropperHandleRole",
      "imageCropperZoom",
      "imageCropperZoomIn",
      "imageCropperZoomOut",
      "imageCropperRotate",
      "imageCropperRotateBack",
      "imageCropperFlipHorizontal",
      "imageCropperFlipVertical",
      "imageCropperReset",
      "imageCropperSave",
      "imageCropperRatios",
      "imageCropperRatioFree",
      "imageCropperError",
      "imageCropperChoose",
      "imageCropperEmpty",
    ] as const) {
      expect(en[key].length).toBeGreaterThan(1);
      expect(ar[key].length).toBeGreaterThan(1);
    }
    for (const position of ["n", "e", "s", "w", "ne", "nw", "se", "sw"] as const) {
      expect(en.imageCropperHandle[position].length).toBeGreaterThan(3);
      expect(ar.imageCropperHandle[position]).toMatch(/[؀-ۿ]/);
    }
    expect(en.imageCropperSelectionValue({ width: 300, height: 200, x: 5, y: 7 })).toBe(
      "300 by 200 pixels, at 5, 7",
    );
    expect(ar.imageCropperSelectionValue({ width: 300, height: 200, x: 5, y: 7 })).toMatch(/[؀-ۿ]/);
    expect(ar.imageCropperHandleValue({ width: 3, height: 2 })).toMatch(/[؀-ۿ]/);
  });
});
