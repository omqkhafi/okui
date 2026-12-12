// SPDX-License-Identifier: Apache-2.0
import { afterAll, beforeAll, expect, test } from "bun:test";
import { statSync, utimesSync } from "node:fs";
import { join } from "node:path";

import { getPages } from "../../app/_lib/content";

// In development every page asks for the list of pages many times (sidebar, header, footer, the
// Markdown export). It used to read and parse every MDX file on each call, which made each
// request take half a minute. The list is now cached against the files' modification times.
const env = process.env as Record<string, string | undefined>;
const original = env.NODE_ENV;
beforeAll(() => {
  env.NODE_ENV = "development";
});
afterAll(() => {
  env.NODE_ENV = original;
});

test("in development the list of pages is read once, not on every call", () => {
  const first = getPages("en");
  expect(getPages("en")).toBe(first);
  expect(getPages("en")).toBe(first);
});

test("in development a changed file is read again and the other pages are kept", async () => {
  const before = getPages("en");
  const target = before.find((page) => page.path === "/docs/installation");
  expect(target).toBeDefined();
  const file = join(process.cwd(), target!.file);
  const { atime, mtime } = statSync(file);
  try {
    // Wait out the short interval within which the list is not checked again.
    await Bun.sleep(350);
    utimesSync(file, atime, new Date(mtime.getTime() + 5000));
    const after = getPages("en");
    const changed = after.find((page) => page.path === "/docs/installation");
    expect(changed).not.toBe(target);
    for (const page of before) {
      if (page.path !== "/docs/installation") expect(after).toContain(page);
    }
  } finally {
    utimesSync(file, atime, mtime);
  }
});
