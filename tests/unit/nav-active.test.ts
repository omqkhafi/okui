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

  test("each mode has its own depth: white with a cast shadow in light, lit in dark", () => {
    // Standing.
    const raised =
      /  \.site-header\[data-look-depth\] \.site-nav\s*\{\s*--nav-fill:[^;]*white\);\s*--nav-depth:([^;]*);/.exec(
        css,
      )?.[1];
    expect(raised).toContain("var(--ok-shadow-ink)");
    // Shadows only: a line around the item reads as a border, not as height.
    expect(raised).not.toMatch(/inset|0 0 0 1px/);
    expect(css).toMatch(
      /\.dark \.site-header\[data-look-depth\] \.site-nav\s*\{[^}]*--nav-depth: var\(--ok-shadow-sm\), var\(--ok-lit\);/,
    );
    // Sunk.
    expect(css).toMatch(
      /  \.site-header\[data-floating\]\[data-look-depth\] \.site-nav\s*\{\s*--nav-depth:\s*inset/,
    );
    expect(css).toMatch(
      /\.dark \.site-header\[data-floating\]\[data-look-depth\] \.site-nav\s*\{[^}]*--ok-shadow-inset/,
    );
  });

  test("shadows come with depth alone; outline adds a hairline", () => {
    expect(css).toMatch(
      /\.site-header\[data-look-variant="outline"\] \.site-nav\s*\{\s*--nav-edge: inset 0 0 0 1px/,
    );
    expect(css).toMatch(/\.site-nav\s*\{[^}]*--nav-depth: 0 0 transparent;/);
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

describe("the current page of the sidebar", () => {
  test("is a flat pill, raised with depth alone; soft has no edge and bare no box", () => {
    expect(css).toMatch(
      /  \.sidebar-group li > a\[aria-current="page"\]::before\s*\{[^}]*box-shadow: inset 0 0 0 1px var\(--border\);/,
    );
    expect(css).toMatch(
      /\[data-look-variant="soft"\] \.sidebar-group li > a\[aria-current="page"\]::before\s*\{\s*box-shadow: none;/,
    );
    expect(css).toMatch(
      /\[data-look-variant="soft"\]\[data-look-depth\] \.sidebar-group li > a\[aria-current="page"\]::before\s*\{[^}]*var\(--ok-lit\)/,
    );
    expect(css).toMatch(
      /\[data-look-variant="bare"\] \.sidebar-group li > a\[aria-current="page"\]::before\s*\{[^}]*content: none/,
    );
  });
});
