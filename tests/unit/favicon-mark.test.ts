// SPDX-License-Identifier: Apache-2.0
// The favicon tile is the OKUI wordmark, one letter at a time. `app/icon.svg` is the O frame
// that ships before JavaScript.

import { expect, test } from "bun:test";

import { faviconMarkCrossfadeSvg, faviconMarkSvg } from "../../app/_lib/favicon-mark";

test("icon.svg is the O tile", async () => {
  const file = await Bun.file(new URL("../../app/icon.svg", import.meta.url)).text();
  const mark = faviconMarkSvg("O");
  expect(file.trim()).toBe(mark);
  expect(mark).toContain('fill="#0D0D0D"');
  expect(mark).toContain('fill="#FFFFFF"');
  expect(mark).toContain("M67.608 70.666");
  expect(mark).not.toContain("M0 58.122");
  expect(mark).not.toContain("M19.626 72");
  expect(mark).not.toContain("M15.893 0");
});

test("K, U and I are the other wordmark letters", () => {
  expect(faviconMarkSvg("K")).toContain("M0 58.122");
  expect(faviconMarkSvg("U")).toContain("M19.626 72");
  expect(faviconMarkSvg("I")).toContain("M15.893 0");
});

test("a crossfade starts on the outgoing letter", () => {
  const frame = faviconMarkCrossfadeSvg("O", "K", 0);
  expect(frame).toContain('opacity="1.000"');
  expect(frame).toContain('opacity="0.000"');
  expect(frame).toContain("M67.608 70.666");
  expect(frame).toContain("M0 58.122");
});
