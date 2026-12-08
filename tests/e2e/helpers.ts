// SPDX-License-Identifier: Apache-2.0
import type { Locator, Page } from "@playwright/test";

// Opens a page and waits until the browser has taken it over, so controls do what they say. The
// first CI failures were clicks that landed before hydration and were undone by it.
export async function open(page: Page, url: string) {
  await page.goto(url);
  await page.locator("html[data-hydrated]").waitFor({ state: "attached" });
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
