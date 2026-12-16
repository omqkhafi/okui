// SPDX-License-Identifier: Apache-2.0
import type { Locator, Page } from "@playwright/test";

// Opens a page and waits until the browser has taken it over, so controls do what they say. The
// first CI failures were clicks that landed before hydration and were undone by it.
export async function open(page: Page, url: string) {
  await page.goto(url);
  await page.locator("html[data-hydrated]").waitFor({ state: "attached" });
}

/** Opens the settings side sheet in the header and returns it. */
export async function openSettings(page: Page, label = "Preview settings") {
  await page.getByRole("button", { name: label, exact: true }).click();
  const sheet = page.getByRole("dialog", { name: label, exact: true });
  await sheet.waitFor({ state: "visible" });
  return sheet;
}

export const CLEAR_CLIPBOARD_PERMISSIONS = ["clipboard-read", "clipboard-write"] as const;

/** The box of an element in viewport pixels, with its center. */
export const rect = (locator: Locator) =>
  locator.evaluate((el) => {
    const { left, right, top, bottom, width, height } = el.getBoundingClientRect();
    return { left, right, top, bottom, width, height, x: left + width / 2, y: top + height / 2 };
  });

// The relative luminance contrast of two [r, g, b, a] colors, the second one opaque.
const luminance = ([r, g, b]: number[]) => {
  const lin = (c: number) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r!) + 0.7152 * lin(g!) + 0.0722 * lin(b!);
};
export const contrast = (a: number[], b: number[]) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
};

/** Any CSS color to sRGB with alpha, by painting one pixel. */
export const toRgba = (page: Page, color: string) =>
  page.evaluate((value) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const context = canvas.getContext("2d", { willReadFrequently: true })!;
    context.fillStyle = value;
    context.fillRect(0, 0, 1, 1);
    return [...context.getImageData(0, 0, 1, 1).data];
  }, color);

/** A color with alpha over an opaque one. */
export const over = (top: number[], bottom: number[]) => {
  const alpha = top[3]! / 255;
  return [0, 1, 2].map((i) => top[i]! * alpha + bottom[i]! * (1 - alpha));
};

/**
 * The color a browser painted at a point of an element, as [r, g, b]: a screenshot of one pixel.
 * `dx` and `dy` are in CSS pixels from the element's start corner on the left, and the page runs at
 * a device scale of 1, so a CSS pixel is a screen pixel.
 */
export async function painted(page: Page, locator: Locator, dx: number, dy: number) {
  await locator.scrollIntoViewIfNeeded();
  const { left, top } = await rect(locator);
  const png = await page.screenshot({ clip: { x: left + dx, y: top + dy, width: 1, height: 1 } });
  return page.evaluate(async (base64) => {
    const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
    const bitmap = await createImageBitmap(new Blob([bytes], { type: "image/png" }));
    const canvas = new OffscreenCanvas(1, 1);
    const context = canvas.getContext("2d")!;
    context.drawImage(bitmap, 0, 0);
    return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3);
  }, png.toString("base64"));
}

// What the nudge of a control did: the animations it ran, read once the press is done.
export async function press(page: Page, box: Locator, act: () => Promise<void>) {
  // The mouse works in viewport coordinates, so the box must be on screen first.
  await box.scrollIntoViewIfNeeded();
  await box.evaluate((el) => {
    const seen: [string, number, string][] = [];
    (window as unknown as { __nudges: typeof seen }).__nudges = seen;
    el.addEventListener("animationstart", (event) => {
      const name = (event as AnimationEvent).animationName;
      const effect = el
        .getAnimations()
        .find((a) => (a as CSSAnimation).animationName === name)?.effect;
      seen.push([
        name,
        Number(effect?.getTiming().duration),
        getComputedStyle(el).getPropertyValue("--ok-shake-distance"),
      ]);
    });
  });
  await act();
  await page.waitForTimeout(450);
  return page.evaluate(
    () => (window as unknown as { __nudges: [string, number, string][] }).__nudges,
  );
}

export const centerPress = async (page: Page, box: Locator) => {
  const { x, y } = await rect(box);
  await page.mouse.click(x, y);
};

// Pixels of a picture of one box (`png`, taken at a device scale of `scale`), and optionally the same
// box with its words made transparent (`without`). Read in the page, which decodes and sums them: the
// center of mass of what differs, as a distance from the middle of the box in CSS pixels, positive
// when it is low, NaN when nothing differs.
type Shot = { png: string; without: string | null; scale: number };
const centerOfInk = (page: Page, shots: Shot[]) =>
  page.evaluate(async (list) => {
    const read = async (data: string) => {
      const bytes = Uint8Array.from(atob(data), (char) => char.charCodeAt(0));
      const bitmap = await createImageBitmap(new Blob([bytes], { type: "image/png" }));
      const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext("2d")!;
      context.drawImage(bitmap, 0, 0);
      return context.getImageData(0, 0, bitmap.width, bitmap.height);
    };
    const offsets: number[] = [];
    for (const { png, without, scale } of list) {
      const { data, width, height } = await read(png);
      const other = without ? (await read(without)).data : null;
      const at = (x: number, y: number) => [0, 1, 2].map((i) => data[(y * width + x) * 4 + i]!);
      // The fill: a pixel in the padding, level with the middle, clear of the rounded corner. With a
      // second picture the difference between the two is the ink, and no fill is needed.
      const fill = at(Math.round(scale * 3), Math.round(height / 2));
      // The first and last rows belong to the edge and the corners, not to the text.
      const margin = other ? 0 : Math.round(scale * 2);
      const [from, to] = other ? [0, width] : [Math.round(width * 0.2), Math.round(width * 0.8)];
      let sum = 0;
      let weighted = 0;
      for (let y = margin; y < height - margin; y++) {
        for (let x = from; x < to; x++) {
          const p = at(x, y);
          const q = other ? [0, 1, 2].map((i) => other[(y * width + x) * 4 + i]!) : fill;
          const d = [0, 1, 2].reduce((total, i) => total + Math.abs(p[i]! - q[i]!), 0);
          sum += d;
          weighted += d * (y + 0.5);
        }
      }
      offsets.push(sum === 0 ? Number.NaN : weighted / sum / scale - height / scale / 2);
    }
    return offsets;
  }, shots);

/**
 * How far the painted text of an element sits from the middle of its box, in CSS pixels, positive
 * when it is low: the center of mass of the pixels that differ from the element's own fill, read
 * from a screenshot taken at a device scale of 4, so a quarter pixel is visible. It measures what
 * a person sees, in the font the page really uses.
 */
export async function inkOffset(page: Page, locator: Locator) {
  await locator.scrollIntoViewIfNeeded();
  const box = (await locator.boundingBox())!;
  const png = await page.screenshot({ clip: box, scale: "device" });
  const scale = await page.evaluate(() => window.devicePixelRatio);
  return (await centerOfInk(page, [{ png: png.toString("base64"), without: null, scale }]))[0]!;
}

/**
 * The same for many boxes, reading the words alone: each box is drawn with its icons hidden, then
 * with its words made transparent as well, and what differs is the ink of the words. An edge, a
 * selected segment or an icon is in both pictures and drops out, so the middle of the box is the only
 * thing it is compared with. NaN for a box that draws no words. The page is left as it was found.
 */
export async function textInkOffsets(page: Page, boxes: Locator[]) {
  const scale = await page.evaluate(() => window.devicePixelRatio);
  const take = async () => {
    const shots: string[] = [];
    for (const box of boxes) {
      // The same scroll for both pictures, so a box lands on the same device pixels in each.
      await box.evaluate((el) => el.scrollIntoView({ block: "center", inline: "center" }));
      const clip = (await box.boundingBox())!;
      shots.push((await page.screenshot({ clip, scale: "device" })).toString("base64"));
    }
    return shots;
  };
  const icons = await page.addStyleTag({ content: "svg { visibility: hidden !important; }" });
  const words = await take();
  // The fill of the glyphs only: `color` would also change an edge drawn in `currentColor`.
  const hidden = await page.addStyleTag({
    content: `* { -webkit-text-fill-color: transparent !important; text-shadow: none !important; }
      ::placeholder { -webkit-text-fill-color: transparent !important; }`,
  });
  const bare = await take();
  await hidden.evaluate((node) => (node as Element).remove());
  await icons.evaluate((node) => (node as Element).remove());
  return centerOfInk(
    page,
    words.map((png, i) => ({ png, without: bare[i]!, scale })),
  );
}

export const tid = (page: Page, id: string) => page.getByTestId(id);
