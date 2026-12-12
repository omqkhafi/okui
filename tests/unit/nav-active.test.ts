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

  test("soft has no edge but the library's shadow and its lit rim; outline adds the hairline", () => {
    // The base has the shadow token and the ring; each look takes away what it does not have.
    expect(nav).toMatch(/shadow-sm inset-ring inset-ring-\(--nav-active-ring\)/);
    expect(nav).not.toMatch(/shadow-\[/);
    expect(nav).toContain("in-data-[look-variant=soft]:inset-ring-transparent");
    expect(nav).not.toContain("in-data-[look-variant=soft]:shadow-none");
    expect(nav).toMatch(/variant === "soft" \? `\$\{WITHIN\} ok-lit`/);
    expect(nav).toContain("in-data-[look-variant=bare]:shadow-none");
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
