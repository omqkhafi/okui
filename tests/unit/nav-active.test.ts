// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { root } from "./helpers/files";

const nav = readFileSync(join(root, "app/_components/layout/nav-links.tsx"), "utf8");
const css = readFileSync(join(root, "app/globals.css"), "utf8");

describe("the active item of the header", () => {
  test("it stands on the page under a flat header and is a well in a floating one", () => {
    expect(css).toMatch(/\.site-nav\s*\{[^}]*--nav-fill: var\(--accent\);/);
    expect(css).toMatch(/\.site-header\[data-floating\] \.site-nav\s*\{[^}]*--nav-fill:[^;]*black/);
    expect(css).toMatch(
      /\.dark \.site-header\[data-floating\] \.site-nav\s*\{[^}]*--nav-fill:[^;]*black/,
    );
    expect(nav).not.toMatch(/var\(--(card|muted|accent)\)/);
  });

  test("the item has no shadow of its own: nothing stands or sinks by one", () => {
    expect(css).not.toMatch(/--nav-depth|data-look-depth/);
    expect(css).toMatch(/\.site-nav\s*\{[^}]*--nav-shadow: 0 0 transparent;/);
    expect(css).not.toMatch(/--nav-edge|data-look-variant="outline"/);
    expect(nav).toContain("[box-shadow:var(--nav-shadow)]");
    expect(nav).not.toMatch(/[ "](shadow-sm|inset-shadow-lit(-bordered)?)[ "]/);
  });

  test("both kinds of item keep one fill in every state; bare has no box and underlines", () => {
    for (const state of ["", "hover:", "data-open:", "data-current:"]) {
      expect(nav).toContain(`${state}bg-(--nav-fill)`);
    }
    expect(css).toMatch(
      /\.site-header\[data-look-variant="bare"\]\[data-look-variant\] \.site-nav\s*\{[^}]*--nav-fill: transparent;/,
    );
    expect(nav).toContain("in-data-[look-variant=bare]:underline");
    expect(nav).not.toContain("in-data-[look-variant=soft]:underline");
    expect(nav).toContain("font-semibold");
  });
});

describe("the header mega menu", () => {
  test("is a flat panel: no outer border, with fill separators between zones", () => {
    expect(nav).not.toContain("[border-");
    expect(nav).toContain("[&_[data-slot=navigation-menu-viewport]]:border-0");
    expect(nav).toContain("bg-(--ok-fill-1)");
    expect(nav).toContain("rounded-b-(--ok-radius-surface)");
    expect(nav).toContain("bg-(--ok-fill-2)");
    expect(nav).toContain('orientation === "vertical" ? "w-px self-stretch" : "h-px w-full"');
  });
});

describe("the current page of the sidebar", () => {
  test("is a flat pill; soft has no edge and bare no box", () => {
    expect(css).toMatch(
      /  \.sidebar-group li > a\[aria-current="page"\]::before\s*\{[^}]*box-shadow: inset 0 0 0 1px var\(--border\);/,
    );
    expect(css).toMatch(
      /\[data-look-variant="soft"\] \.sidebar-group li > a\[aria-current="page"\]::before\s*\{\s*box-shadow: none;/,
    );
    expect(css).toMatch(
      /\[data-look-variant="bare"\] \.sidebar-group li > a\[aria-current="page"\]::before\s*\{[^}]*content: none/,
    );
  });
});
