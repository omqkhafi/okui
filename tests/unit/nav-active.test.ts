// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { root } from "./helpers/files";

const nav = readFileSync(join(root, "app/_components/layout/nav-links.tsx"), "utf8");
const css = readFileSync(join(root, "app/globals.css"), "utf8");

describe("the active item of the header", () => {
  test("its fill and hairline are two variables set per color mode, and the component names no color", () => {
    expect(css).toMatch(/\.site-nav\s*\{[^}]*--nav-active-fill:[^;]*white/);
    expect(css).toMatch(/\.dark \.site-nav\s*\{[^}]*--nav-active-fill:[^;]*black/);
    expect(css).toMatch(/\.site-nav\s*\{[^}]*--nav-active-ring:/);
    expect(nav).toContain("[--nav-fill:var(--nav-active-fill)]");
    expect(nav).toContain("inset-ring-(--nav-active-ring)");
    expect(nav).not.toMatch(/var\(--(card|muted)\)/);
  });

  test("only soft has depth; outline is flat with a hairline", () => {
    expect(nav).toMatch(/text-foreground inset-ring inset-ring-\(--nav-active-ring\)/);
    expect(nav).not.toMatch(/shadow-\[/);
    // No shadow and no light on the base: they come with depth alone, which soft has by itself.
    expect(nav).not.toMatch(/[ "](shadow-sm|inset-shadow-lit(-bordered)?)[ "]/);
    expect(nav).toContain("in-data-[look-variant=soft]:inset-ring-transparent");
    expect(nav).toContain("in-data-[look-depth]:shadow-sm");
    expect(nav).toContain("in-data-[look-depth]:inset-shadow-lit");
    expect(nav).toContain("in-data-[look-variant=bare]:inset-ring-transparent");
    expect(nav).not.toContain("in-data-[look-variant=soft]:underline");
    expect(nav).not.toContain("in-data-[look-variant=soft]:[--nav-fill:transparent]");
  });

  test("it is the same fill at rest, pointed at and open; bare has no box and underlines instead", () => {
    expect(nav).toContain("hover:bg-(--nav-fill)");
    expect(nav).toContain("data-open:bg-(--nav-fill)");
    expect(nav).toContain("in-data-[look-variant=bare]:[--nav-fill:transparent]");
    expect(nav).toContain("in-data-[look-variant=bare]:underline");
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
