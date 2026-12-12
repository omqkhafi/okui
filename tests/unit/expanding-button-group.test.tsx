// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";

import {
  ExpandingButtonGroup,
  type ExpandingButtonItem,
} from "../../registry/okui/components/expanding-button-group";
import { luminance, type Oklch } from "./helpers/color";
import { root } from "./helpers/files";
import { findPhysical } from "./helpers/physical";

const source = readFileSync(
  join(root, "registry/okui/components/expanding-button-group.tsx"),
  "utf8",
);

const ITEMS: ExpandingButtonItem[] = [
  { id: "reply", label: "Reply", icon: <span>r</span> },
  { id: "archive", label: "Archive", doneLabel: "Archived", icon: <span>a</span> },
  { id: "delete", label: "Delete", tone: "danger", icon: <span>d</span> },
];

// The opening tag of the control named `label`.
const control = (html: string, label: string) =>
  html.match(new RegExp(`<(?:button|a)\\b[^>]*aria-label="${label}"[^>]*>`))?.[0] ?? "";

const render = (props: Partial<React.ComponentProps<typeof ExpandingButtonGroup>> = {}) =>
  renderToStaticMarkup(<ExpandingButtonGroup aria-label="Actions" items={ITEMS} {...props} />);

describe("ExpandingButtonGroup", () => {
  test("it is a toolbar named by aria-label, with one button per action named by its label", () => {
    const html = render();
    expect(html).toContain('role="toolbar"');
    expect(html).toContain('aria-label="Actions"');
    for (const label of ["Reply", "Archive", "Delete"]) {
      expect(html).toContain(`aria-label="${label}"`);
    }
    expect(html.match(/<button/g)?.length).toBe(3);
  });

  test("the first enabled action is open at rest, and only one", () => {
    const html = render();
    expect(html.match(/data-expanded=""/g)?.length).toBe(1);
    expect(control(html, "Reply")).toContain('data-expanded=""');
  });

  test("defaultExpanded picks the action open at rest, and null opens none", () => {
    const second = render({ defaultExpanded: "archive" });
    expect(second.match(/data-expanded=""/g)?.length).toBe(1);
    expect(control(second, "Archive")).toContain('data-expanded=""');
    expect(control(second, "Reply")).not.toContain('data-expanded=""');
    expect(render({ defaultExpanded: null })).not.toContain('data-expanded=""');
  });

  test("a disabled first action is skipped for the one open at rest", () => {
    const html = render({
      items: [{ ...ITEMS[0]!, disabled: true }, ITEMS[1]!, ITEMS[2]!],
    });
    expect(control(html, "Reply")).not.toContain('data-expanded=""');
    expect(control(html, "Archive")).toContain('data-expanded=""');
  });

  test("the visible label is hidden from assistive technology, so nothing is read twice", () => {
    const html = render();
    expect(html).toContain('data-slot="expanding-button-label"');
    expect(html).toMatch(/<span aria-hidden="true" data-slot="expanding-button-label"/);
    expect(html).toMatch(/<span aria-hidden="true" data-slot="expanding-button-icon"/);
  });

  test("the confirmation word takes room in the label slot, so it never changes the width", () => {
    const html = render();
    expect(html).toContain("invisible");
    expect(html.match(/Archived/g)?.length).toBeGreaterThanOrEqual(1);
  });

  test("a danger action is a destructive Button that carries data-agent-confirm", () => {
    const html = render();
    expect(control(html, "Delete")).toContain("data-agent-confirm");
    expect(control(html, "Archive")).not.toContain("data-agent-confirm");
    expect(html.match(/data-agent-confirm/g)?.length).toBe(1);
  });

  test("a disabled action stays focusable with aria-disabled", () => {
    const html = render({ items: [ITEMS[0]!, { ...ITEMS[1]!, disabled: true }] });
    expect(control(html, "Archive")).toContain('aria-disabled="true"');
    expect(control(html, "Reply")).not.toContain("aria-disabled");
    expect(html).not.toMatch(/<button[^>]*\sdisabled=""/);
  });

  test("an action with href is a link", () => {
    const html = render({ items: [{ ...ITEMS[0]!, href: "/docs", target: "_blank" }, ITEMS[1]!] });
    expect(html).toContain("<a ");
    expect(html).toContain('href="/docs"');
  });

  test("size sets the Button size and the icon box, the look sets the Button look", () => {
    expect(render({ size: "sm" })).toContain("size-(--ok-control-sm)");
    expect(render()).toContain("size-(--ok-control-md)");
    expect(render({ size: "lg" })).toContain("size-(--ok-control-lg)");
    expect(render({ variant: "outline" })).toContain('data-variant="outline"');
  });

  test("it has a polite live region for the confirmation", () => {
    const html = render();
    expect(html).toContain('aria-live="polite"');
  });

  test("a vertical group is a column of start-aligned buttons", () => {
    const html = render({ orientation: "vertical" });
    expect(html).toContain('aria-orientation="vertical"');
    expect(html).toContain("data-[orientation=vertical]:items-start");
    expect(html).not.toContain("data-[orientation=vertical]:items-stretch");
  });

  test("it has no physical direction, no inline English, and rounds only by tokens", () => {
    expect(findPhysical(source, "expanding-button-group.tsx")).toEqual([]);
    expect(source).not.toMatch(/rounded-(sm|md|lg|xl|2xl|full)\b/);
    expect(source).not.toMatch(/\bleft\b|\bright\b/i);
    expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0")).toBe(true);
  });

  test("it does not force a direction on the toolbar", () => {
    expect(source).not.toContain('dir="ltr"');
  });

  test("motion is a fade under reduced motion", () => {
    expect(source).toContain("useReducedMotion");
    expect(source).toContain('reducedMotion="user"');
  });
});

// The text of a button in every state, from the generated theme. A fill that is a share of one token
// over the page is computed in the space the browser mixes in (OKLab).
const theme = readFileSync(join(root, "registry/okui/styles/theme-neutral.css"), "utf8");
function tokens(block: string) {
  return Object.fromEntries(
    [...block.matchAll(/--([\w-]+):\s*(oklch\([^)]+\));/g)].map((match) => [match[1]!, match[2]!]),
  );
}
const light = tokens(/:root\s*\{([^}]*)\}/.exec(theme)![1]!);
const dark = tokens(/\.dark\s*\{([^}]*)\}/.exec(theme)![1]!);

function parse(value: string): Oklch {
  const match = /oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)/.exec(value)!;
  return { l: Number(match[1]), c: Number(match[2]), h: Number(match[3]) };
}
const toLab = ({ l, c, h }: Oklch) => ({
  l,
  a: c * Math.cos((h * Math.PI) / 180),
  b: c * Math.sin((h * Math.PI) / 180),
});
function mix(top: string, share: number, bottom: string): Oklch {
  const x = toLab(parse(top));
  const y = toLab(parse(bottom));
  const a = x.a * share + y.a * (1 - share);
  const b = x.b * share + y.b * (1 - share);
  return {
    l: x.l * share + y.l * (1 - share),
    c: Math.hypot(a, b),
    h: ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360,
  };
}
const ratio = (a: Oklch, b: Oklch) => {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

describe("ExpandingButtonGroup contrast, in light and dark", () => {
  test("the open fills and the danger tint are the ones the test mixes", () => {
    expect(source).toContain("data-expanded:bg-accent data-expanded:text-accent-foreground");
    expect(source).toContain("data-expanded:bg-destructive/20");
  });

  for (const [name, t] of [
    ["light", light],
    ["dark", dark],
  ] as const) {
    const page = parse(t["background"]!);

    test(`${name}: the text is 4.5:1 on each look, closed and open`, () => {
      const fg = (token: string) => parse(t[token]!);
      // secondary, closed and open
      expect(ratio(fg("secondary-foreground"), fg("secondary"))).toBeGreaterThanOrEqual(4.5);
      expect(ratio(fg("accent-foreground"), fg("accent"))).toBeGreaterThanOrEqual(4.5);
      // outline and ghost, closed, over the page, and open
      expect(ratio(fg("foreground"), page)).toBeGreaterThanOrEqual(4.5);
    });

    test(`${name}: a danger action is 4.5:1 on its tint, closed (10%) and open (20%)`, () => {
      const closed = mix(t["destructive"]!, 0.1, t["background"]!);
      const open = mix(t["destructive"]!, 0.2, t["background"]!);
      expect(ratio(parse(t["destructive"]!), closed)).toBeGreaterThanOrEqual(4.5);
      expect(ratio(parse(t["destructive"]!), open)).toBeGreaterThanOrEqual(4.5);
    });
  }
});
