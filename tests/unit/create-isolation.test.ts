// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import {
  DEFAULT_CODE,
  DEFAULT_LOOK,
  cleanLook,
  encodeLook,
  queryToView,
  viewToQuery,
} from "../../app/_lib/create-state";
import { DEFAULT_SETTINGS } from "../../app/_lib/preview-settings";

// The Create page and the site's Preview settings are two separate things: a look chosen on the
// page changes only the preview frame, and the sheet in the header changes only the site. What
// couples them is a shared store, so no file of the page may reach the store of the settings.

const root = join(import.meta.dir, "../..");
const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : /\.(ts|tsx)$/.test(name) ? [path] : [];
  });

// What reads or writes the settings the site stores, or the style the site builds from them.
const SITE_STORE = [
  "usePreviewSettings",
  "setPreviewSettings",
  "resetPreviewSettings",
  "PreviewThemeStyle",
  "ok-preview-settings",
  "localStorage",
  "sessionStorage",
];

describe("the Create page is not tied to the site's Preview settings", () => {
  const sources = [
    ...files(join(root, "app/_components/create")),
    join(root, "app/_lib/create-state.ts"),
  ];

  test("no file of the page reads or writes the site's stored settings", () => {
    expect(sources.length).toBeGreaterThan(5);
    for (const file of sources) {
      const text = readFileSync(file, "utf8");
      for (const name of SITE_STORE) {
        expect(text.includes(name), `${file.replace(root, "")} uses ${name}`).toBe(false);
      }
    }
  });

  test("the look of the page starts from the defaults and from the address, not from a store", () => {
    // Nothing in the address is the default look, whatever the site has chosen.
    expect(queryToView("")).toEqual({});
    expect(viewToQuery({ look: DEFAULT_LOOK, mode: null, dir: null, device: "desktop" })).toBe("");
    expect(encodeLook(DEFAULT_LOOK)).toBe(DEFAULT_CODE);
    expect(DEFAULT_LOOK).toEqual(cleanLook(DEFAULT_SETTINGS));
  });

  test("a look in the address is the whole look: the same address is the same page for everyone", () => {
    const look = cleanLook({ ...DEFAULT_SETTINGS, shape: "sharp", accent: "rose" });
    const query = viewToQuery({ look, mode: null, dir: null, device: "desktop" });
    expect(queryToView(query).look).toEqual(look);
  });
});
