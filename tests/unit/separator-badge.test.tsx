// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToString } from "react-dom/server";

import {
  Badge,
  BadgeAnchor,
  BadgeCount,
  BadgeOverlay,
  badgeVariants,
} from "../../registry/okui/components/badge";
import { Separator, SEPARATOR_DECORATIVE } from "../../registry/okui/components/separator";
import { ar, en } from "../../registry/okui/lib/messages";
import { TONE } from "../../registry/okui/lib/tone";
import { root } from "./helpers/files";

const read = (path: string) => readFileSync(join(root, path), "utf8");
// The code without its comments, which say what the code leaves out.
const strip = (text: string) => text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const separatorSource = read("registry/okui/components/separator.tsx");
const badgeSource = read("registry/okui/components/badge.tsx");
const animatedSource = read("registry/okui/components/badge-animated.tsx");

// What the server sends: the markup of the first render, which a browser hydrates.
const server = (element: React.ReactElement) => renderToString(element).replace(/<!-- -->/g, "");

describe("Separator on the server", () => {
  test("is decorative by default: role none, no orientation for assistive technology", () => {
    const html = server(<Separator />);
    expect(html).toContain('role="none"');
    expect(html).not.toContain("aria-orientation");
    expect(html).toContain('data-orientation="horizontal"');
    expect(html).toContain('data-slot="separator"');
    expect(html).not.toContain("tabindex");
  });

  test("is a semantic separator with its orientation when decorative is false", () => {
    const horizontal = server(<Separator decorative={false} />);
    expect(horizontal).toContain('role="separator"');
    expect(horizontal).toContain('aria-orientation="horizontal"');
    const vertical = server(<Separator decorative={false} orientation="vertical" />);
    expect(vertical).toContain('aria-orientation="vertical"');
    expect(vertical).toContain('data-orientation="vertical"');
    // A decorative vertical one keeps the orientation for styling only.
    const quiet = server(<Separator orientation="vertical" />);
    expect(quiet).toContain('role="none"');
    expect(quiet).toContain('data-orientation="vertical"');
    expect(quiet).not.toContain("aria-orientation");
  });

  test("the default is one named constant, and nothing else decides it", () => {
    expect(SEPARATOR_DECORATIVE).toBe(true);
    expect(separatorSource.match(/const SEPARATOR_DECORATIVE = true;/g)).toHaveLength(1);
    expect(separatorSource).toContain("decorative = SEPARATOR_DECORATIVE");
    expect(strip(separatorSource).match(/decorative = /g)).toHaveLength(1);
  });

  test("a prop beats the constant, and render makes another element", () => {
    expect(server(<Separator decorative={false} />)).toContain('role="separator"');
    const html = server(<Separator render={<hr />} />);
    expect(html).toMatch(/^<hr /);
    expect(html).toContain('role="none"');
  });

  test("is one 1 px line from the border color, and a className replaces its parts", () => {
    const html = server(<Separator />);
    expect(html).toContain("[--ok-separator-line:var(--border)]");
    expect(html).toContain("bg-(--ok-separator-line)");
    expect(html).toContain("h-px");
    expect(html).toContain("w-full");
    const vertical = server(<Separator orientation="vertical" />);
    expect(vertical).toContain("w-px");
    expect(vertical).toContain("self-stretch");
    const heavier = server(<Separator className="h-0.5 bg-foreground" />);
    expect(heavier).toContain("h-0.5");
    expect(heavier).not.toContain("h-px");
    expect(heavier).not.toContain("bg-(--ok-separator-line)");
  });

  test("renders the same markup twice, which is what hydration needs", () => {
    const element = <Separator orientation="vertical" decorative={false} />;
    expect(server(element)).toBe(server(element));
  });

  test("has no motion, no sound and no focus handling", () => {
    const code = strip(separatorSource);
    expect(code).not.toMatch(/motion|feedback|tabIndex|onFocus|onKeyDown/);
    expect(code).not.toContain("components/ui/");
  });
});

describe("Separator additions", () => {
  test("the default markup does not change", () => {
    const html = server(<Separator />);
    expect(html).not.toContain("separator-label");
    expect(html).not.toContain("border-dashed");
    expect(html).not.toContain("border-strong");
  });

  test("a dashed or dotted line is a border with no fill, in either orientation", () => {
    const dashed = server(<Separator variant="dashed" />);
    expect(dashed).toContain("border-dashed");
    expect(dashed).toContain("border-t");
    expect(dashed).toContain("bg-transparent");
    expect(dashed).not.toContain("h-px");
    const dotted = server(<Separator variant="dotted" orientation="vertical" />);
    expect(dotted).toContain("border-dotted");
    expect(dotted).toContain("border-s");
    expect(dotted).not.toContain("border-l");
  });

  test("strong takes the strong border color with the border color as the fallback", () => {
    const html = server(<Separator strong />);
    expect(html).toContain("[--ok-separator-line:var(--border-strong,var(--border))]");
    // The strong token replaces the border one: the line is still drawn in the one variable.
    expect(html).not.toContain("[--ok-separator-line:var(--border)]");
    expect(html).toContain("bg-(--ok-separator-line)");
  });

  test("a label makes a row of two lines around the words, which are text", () => {
    const html = server(<Separator label="or" />);
    expect(html).toContain('data-slot="separator-label"');
    expect(html.match(/data-slot="separator"/g)).toHaveLength(2);
    expect(html).toContain("<span");
    expect(html).toContain(">or<");
    expect(html.match(/role="none"/g)).toHaveLength(2);
  });

  test("a label can sit at the start or the end, with a short line on that side", () => {
    const start = server(<Separator label="x" labelAlign="start" />);
    expect(start.indexOf("w-6")).toBeGreaterThan(-1);
    expect(start.indexOf("w-6")).toBeLessThan(start.indexOf(">x<"));
    const end = server(<Separator label="x" labelAlign="end" />);
    expect(end.indexOf("w-6")).toBeGreaterThan(end.indexOf(">x<"));
  });

  test("a vertical separator ignores the label, and className lands on the row", () => {
    const vertical = server(<Separator orientation="vertical" label="x" />);
    expect(vertical).not.toContain("separator-label");
    const row = server(<Separator label="x" className="my-6" />);
    expect(row.match(/my-6/g)).toHaveLength(1);
    expect(row.indexOf("my-6")).toBeLessThan(row.indexOf('data-slot="separator"'));
  });

  test("the code keeps to logical sides", () => {
    expect(strip(separatorSource)).not.toMatch(/border-l|border-r|\bml-|\bmr-|text-left/);
  });
});

describe("Badge on the server", () => {
  test("is a span with the slot, the variant and the size", () => {
    const html = server(<Badge>New</Badge>);
    expect(html).toMatch(/^<span /);
    expect(html).toContain('data-slot="badge"');
    expect(html).toContain('data-variant="default"');
    expect(html).toContain('data-size="default"');
    expect(html).not.toContain("tabindex");
    expect(html).not.toContain("aria-live");
  });

  test("has eight variants, and the heights are the badge tokens", () => {
    for (const variant of [
      "default",
      "secondary",
      "destructive",
      "ghost",
      "link",
      "success",
      "warning",
      "info",
    ] as const) {
      expect(server(<Badge variant={variant}>x</Badge>)).toContain(`data-variant="${variant}"`);
    }
    expect(badgeVariants({ size: "sm" })).toContain("h-(--ok-badge-sm)");
    expect(badgeVariants({ size: "default" })).toContain("h-(--ok-badge-md)");
    expect(badgeVariants({ size: "lg" })).toContain("h-(--ok-badge-lg)");
    expect(badgeVariants({ size: "xl" })).toContain("h-(--ok-badge-xl)");
    // The smallest badge is set in the smallest step of the type scale.
    expect(badgeVariants({ size: "sm" })).toContain("text-2xs");
    expect(badgeVariants({ size: "sm" })).not.toMatch(/text-\[/);
  });

  test("a badge is flat: no border and no shadow in any variant, size or appearance", () => {
    for (const variant of [
      "default",
      "secondary",
      "destructive",
      "ghost",
      "link",
      "success",
      "warning",
      "info",
    ] as const) {
      for (const appearance of ["solid", "soft"] as const) {
        const classes = badgeVariants({ variant, appearance }).split(" ");
        // The edge comes back in high contrast mode only.
        expect(classes.filter((c) => /^(border|shadow)(-|$)/.test(c))).toEqual([]);
        // No mix and no opacity on a color (`bg-info/10`); a fill is a step or a role.
        expect(classes.filter((c) => /color-mix|^[a-z-]+\/\d+$/.test(c))).toEqual([]);
      }
    }
    expect(badgeVariants()).not.toMatch(/outline-(?!transparent)\w/);
  });

  test("the statuses are the tone recipe, and destructive is the danger role", () => {
    for (const variant of ["success", "warning", "info", "destructive"] as const) {
      // Solid is the tone as a fill with its paired text on it, soft a fill step with the tone as ink.
      for (const part of TONE[variant].solid.split(" ")) {
        expect(badgeVariants({ variant }).split(" ")).toContain(part);
      }
      for (const part of TONE[variant].soft.split(" ")) {
        expect(badgeVariants({ variant, appearance: "soft" }).split(" ")).toContain(part);
      }
    }
    expect(badgeVariants({ variant: "destructive" })).toContain("bg-danger text-danger-foreground");
    expect(badgeVariants({ variant: "destructive", appearance: "soft" })).toContain("text-danger");
  });

  test("the radius is the badge token, and a className radius replaces it", () => {
    expect(badgeVariants()).toContain("rounded-(--ok-radius-badge)");
    const html = server(<Badge className="rounded-sm">x</Badge>);
    expect(html).toContain("rounded-sm");
    expect(html).not.toContain("rounded-(--ok-radius-badge)");
  });

  test("only a link is hovered, by the overlay, and focus is always the ring", () => {
    expect(badgeVariants({ variant: "default" })).toContain("ok-focus-ring");
    // A badge answers a pointer only when it is a link (`render`): the overlay, never a new fill.
    for (const variant of ["default", "secondary", "ghost", "success"] as const) {
      expect(badgeVariants({ variant }).split(" ")).not.toContain("ok-hover");
      expect(badgeVariants({ variant, interactive: true }).split(" ")).toContain("ok-hover");
      expect(badgeVariants({ variant, interactive: true })).not.toMatch(/hover:bg-|hover:text-/);
    }
    expect(badgeVariants({ variant: "link" })).toContain("[a&]:hover:underline");
    expect(server(<Badge>x</Badge>)).not.toMatch(/[\s"]ok-hover[\s"]/);
    expect(server(<Badge render={<a href="https://example.com/x" />}>x</Badge>)).toMatch(
      /[\s"]ok-hover[\s"]/,
    );
  });

  test("icons are spaced by logical padding and sized by the badge's icon token", () => {
    const classes = badgeVariants();
    expect(classes).toContain("has-data-[icon=inline-start]:ps-1.5");
    expect(classes).toContain("has-data-[icon=inline-end]:pe-1.5");
    expect(classes).toContain("[&_svg:not([class*='size-'])]:size-(--ok-badge-icon)");
    // The gap and the icon come from the control bundle: xs for the three small sizes, md for xl.
    for (const size of ["sm", "default", "lg"] as const) {
      expect(badgeVariants({ size })).toContain("[--ok-badge-icon:var(--ok-control-xs-icon)]");
      expect(badgeVariants({ size })).toContain("[--ok-badge-gap:var(--ok-control-xs-gap)]");
    }
    expect(badgeVariants({ size: "xl" })).toContain("[--ok-badge-icon:var(--ok-control-md-icon)]");
    expect(badgeVariants({ size: "xl" })).toContain("[--ok-badge-gap:var(--ok-control-md-gap)]");
  });

  test("Arabic typography: the shared rule, and no tracking", () => {
    expect(badgeVariants()).toContain("ok-text");
    expect(badgeVariants()).not.toMatch(/tracking-/);
  });

  test("wraps a lone count as left-to-right text, and nothing else", () => {
    for (const count of ["+3", "99+", "-2", "40%", "12"]) {
      const html = server(<Badge>{count}</Badge>);
      expect(html).toContain('<bdi dir="ltr" data-slot="badge-count"');
      expect(html).toContain(count);
    }
    expect(server(<Badge>{12}</Badge>)).toContain("<bdi");
    for (const text of ["3 new", "New", "v2", "+"]) {
      expect(server(<Badge>{text}</Badge>)).not.toContain("<bdi");
    }
    const inside = server(
      <Badge>
        Unread <BadgeCount>+3</BadgeCount>
      </Badge>,
    );
    expect(inside.match(/<bdi/g)).toHaveLength(1);
  });

  test("render makes a link that keeps the badge's attributes", () => {
    const html = server(
      <Badge variant="secondary" render={<a href="https://example.com/next" />}>
        Next
      </Badge>,
    );
    expect(html).toMatch(/^<a /);
    expect(html).toContain('href="https://example.com/next"');
    expect(html).toContain('data-slot="badge"');
    expect(html).toContain('data-variant="secondary"');
    expect(html).toContain(">Next</a>");
  });

  test("adds no role to a span with text, and renders the same markup twice", () => {
    const element = <Badge variant="success">Paid</Badge>;
    expect(server(element)).not.toContain("role=");
    expect(server(element)).toBe(server(element));
  });

  test("an animated badge is the same markup as a static one until its content arrives", () => {
    const html = server(
      <Badge animated contentKey="a">
        Ready
      </Badge>,
    );
    expect(html).toContain("Ready");
    expect(server(<Badge>Ready</Badge>)).not.toContain("badge-announcement");
  });
});

describe("Badge appearances, colors, dot, count and remove", () => {
  const TONES = ["default", "destructive", "success", "warning", "info"] as const;

  test("solid is the default appearance and the markup of a plain badge keeps its attributes", () => {
    const html = server(<Badge variant="success">Paid</Badge>);
    expect(html).toContain('data-variant="success"');
    expect(html).toContain('data-size="default"');
    expect(html).not.toContain("data-color");
    expect(html).not.toContain('data-slot="badge-dot"');
    expect(html).not.toContain('data-slot="badge-remove"');
  });

  test("soft redraws the five colors as a fill step with the color as text, and the rest ignore it", () => {
    for (const variant of TONES) {
      const soft = badgeVariants({ variant, appearance: "soft" }).split(" ");
      expect(soft).toContain("bg-(--ok-fill-1)");
      expect(
        soft.filter((c) => /^text-(primary|danger|success|warning|info)$/.test(c)),
      ).toHaveLength(1);
      expect(soft).not.toContain("bg-primary");
    }
    for (const variant of ["secondary", "ghost", "link"] as const) {
      expect(badgeVariants({ variant, appearance: "soft" })).toBe(badgeVariants({ variant }));
    }
  });

  test("a categorical color replaces the variant's color, from the info pair, in every appearance", () => {
    for (const color of ["teal", "sky", "violet", "orchid", "rose", "amber"] as const) {
      const html = server(
        <Badge color={color} appearance="soft">
          x
        </Badge>,
      );
      expect(html).toContain(`data-color="${color}"`);
      expect(html).toContain("[--ok-badge-hue:oklch(from_var(--info)_l_c_");
      // A soft one writes in the hue on a fill step; the fill of the variant it replaces is gone.
      expect(html).toContain("text-(color:--ok-badge-hue)");
      expect(html).not.toContain("bg-primary");
      expect(html.match(/--ok-badge-hue:/g)).toHaveLength(1);
    }
    const solid = server(<Badge color="teal">x</Badge>);
    expect(solid).toContain("bg-(color:--ok-badge-hue) text-info-foreground");
    expect(solid).not.toContain("bg-primary");
  });

  test("a dot is a round mark in the color of the text, and pulse adds a ring that motion can still", () => {
    const html = server(
      <Badge dot pulse variant="success">
        Online
      </Badge>,
    );
    expect(html).toContain('data-slot="badge-dot"');
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain("rounded-(--ok-radius-full)");
    expect(html).toContain('data-slot="badge-pulse"');
    expect(html).toContain("motion-reduce:animate-none");
    expect(server(<Badge dot>x</Badge>)).not.toContain('data-slot="badge-pulse"');
  });

  test("a dot with no text is the whole badge, a circle with the tone as its fill", () => {
    const html = server(<Badge dot pulse variant="warning" aria-label="Delayed" />);
    expect(html).toContain("rounded-(--ok-radius-full)");
    expect(html).toContain("bg-warning");
    expect(html).toContain('data-slot="badge-pulse"');
    expect(html).not.toContain('data-slot="badge-dot"');
    expect(html).toContain('aria-label="Delayed"');
  });

  test("icon and iconEnd sit at the edges, hidden from assistive technology", () => {
    const html = server(
      <Badge icon={<i data-own="a" />} iconEnd={<i data-own="b" />}>
        Text
      </Badge>,
    );
    expect(html.indexOf('data-icon="inline-start"')).toBeLessThan(html.indexOf("Text"));
    expect(html.indexOf("Text")).toBeLessThan(html.indexOf('data-icon="inline-end"'));
    expect(html.match(/data-icon="inline-(start|end)" aria-hidden="true"/g)).toHaveLength(2);
  });

  test("count shows the number, reads 99+ past max, and renders nothing at zero", () => {
    expect(server(<Badge count={8} />)).toContain(">8</bdi>");
    expect(server(<Badge count={99} />)).toContain(">99</bdi>");
    expect(server(<Badge count={100} />)).toContain(">99+</bdi>");
    expect(server(<Badge count={12} max={9} />)).toContain(">9+</bdi>");
    expect(server(<Badge count={0} />)).toBe("");
    expect(server(<Badge count={0} showZero />)).toContain(">0</bdi>");
    // The count replaces the children, and it is wrapped as left-to-right text.
    expect(server(<Badge count={3}>ignored</Badge>)).not.toContain("ignored");
    expect(server(<Badge count={3} />)).toContain('<bdi dir="ltr" data-slot="badge-count"');
  });

  test("count writes the digits of the numerals it is given", () => {
    expect(server(<Badge count={12} numerals="arabic" />)).toContain(">١٢</bdi>");
    expect(server(<Badge count={150} numerals="arabic" />)).toContain(">٩٩+</bdi>");
    expect(server(<Badge count={12} numerals="persian" />)).toContain(">۱۲</bdi>");
    expect(server(<Badge count={12} numerals="latin" />)).toContain(">12</bdi>");
  });

  test("onRemove adds a real button named by the badge, and a link badge gets none", () => {
    const html = server(
      <Badge onRemove={() => {}} variant="secondary">
        Design
      </Badge>,
    );
    expect(html).toContain('<button type="button"');
    expect(html).toContain('data-slot="badge-remove"');
    // Named "Remove" and then the text, through the button itself and the label.
    expect(html).toMatch(/aria-label="Remove"/);
    expect(html).toMatch(/aria-labelledby="([^ ]+) ([^"]+)"/);
    const [, button, label] = html.match(/aria-labelledby="([^ ]+) ([^"]+)"/)!;
    expect(html).toContain(`id="${button}"`);
    expect(html).toContain(`id="${label}"`);
    expect(
      server(
        <Badge onRemove={() => {}} removeLabel="Clear filter">
          x
        </Badge>,
      ),
    ).toContain('aria-label="Clear filter"');
    expect(
      server(
        <Badge onRemove={() => {}} render={<a href="#x" />}>
          x
        </Badge>,
      ),
    ).not.toContain("<button");
    expect(server(<Badge>x</Badge>)).not.toContain("<button");
  });

  test("the remove button is named in Arabic on an Arabic page", () => {
    expect(en.badgeRemove).toBe("Remove");
    expect(ar.badgeRemove).toBe("إزالة");
  });

  test("truncate makes the label shrink and end in an ellipsis", () => {
    const html = server(<Badge truncate>A long label</Badge>);
    expect(html).toContain('data-slot="badge-label"');
    expect(html).toContain("truncate");
    expect(html).toContain("min-w-0");
    expect(server(<Badge>A long label</Badge>)).not.toContain("badge-label");
  });

  test("BadgeAnchor and BadgeOverlay place a badge on a corner that follows the page's direction", () => {
    for (const placement of ["top-end", "top-start", "bottom-end", "bottom-start"] as const) {
      const html = server(
        <BadgeAnchor>
          <span>x</span>
          <BadgeOverlay placement={placement}>
            <Badge count={1} />
          </BadgeOverlay>
        </BadgeAnchor>,
      );
      expect(html).toContain('data-slot="badge-anchor"');
      expect(html).toContain(`data-placement="${placement}"`);
      expect(html).toMatch(/(start|end)-0/);
      expect(html).toContain("rtl:");
    }
    expect(server(<BadgeOverlay>{null}</BadgeOverlay>)).toContain('data-placement="top-end"');
  });

  test("a zero count leaves nothing in the overlay", () => {
    const html = server(
      <BadgeOverlay>
        <Badge count={0} />
      </BadgeOverlay>,
    );
    expect(html).not.toContain('data-slot="badge"');
  });

  test("the new parts keep to logical sides and the radius tokens", () => {
    const code = strip(badgeSource);
    expect(code).not.toMatch(/\b(ml|mr|pl|pr)-\d/);
    expect(code).not.toMatch(/text-(left|right)|rounded-[lr]-|border-[lr]-/);
    expect(code).not.toMatch(/\b(left|right)-\d|-(left|right)-/);
    for (const rounded of code.match(/rounded-[^\s"'`]+/g) ?? []) {
      expect([
        "rounded-(--ok-radius-badge)",
        "rounded-(--ok-radius-full)",
        "rounded-[inherit]",
      ]).toContain(rounded);
    }
  });
});

describe("Badge source", () => {
  test("the static file does not import motion, and loads the animated file on demand", () => {
    const code = strip(badgeSource);
    expect(code).not.toMatch(/from\s+["']motion/);
    expect(code).toContain('React.lazy(() => import("./badge-animated"))');
    // A relative path: it is the one file next to this one in every project.
    expect(code).not.toMatch(/import\(\s*["']@\//);
  });

  test("the animated file is the one that has motion, with the slim feature set", () => {
    const code = strip(animatedSource);
    expect(code).toMatch(/from\s+["']motion\/react["']/);
    expect(code).toContain("domAnimation");
    expect(code).not.toContain("domMax");
    // A live region that is polite, and set on a change of key, not by the nodes motion adds.
    expect(code).toContain('aria-live="polite"');
    expect(code).toContain("[id]");
  });

  test("the animated file decides nothing about reduced motion during render", () => {
    // The server cannot know the preference, so the markup must not branch on it.
    expect(strip(animatedSource)).not.toContain("useReducedMotion");
  });

  test("a spinner is CSS, not motion", () => {
    expect(strip(animatedSource)).not.toMatch(/spin|rotate/);
  });

  test("both files carry an SPDX line, and the badge keeps the shadcn notice", () => {
    for (const source of [separatorSource, badgeSource, animatedSource]) {
      expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0")).toBe(true);
    }
    expect(badgeSource).toContain("Copyright (c) 2023 shadcn");
    expect(separatorSource).toContain("Copyright (c) 2023 shadcn");
  });
});

describe("Badge messages", () => {
  test("the warnings and the remove name exist in both languages", () => {
    expect(en.badgeRemoveInLink).toContain("onRemove");
    expect(ar.badgeRemoveInLink).toContain("onRemove");
    expect(/\p{Script=Arabic}/u.test(ar.badgeRemove)).toBe(true);
    expect(en.badgeNeedsLabel).toContain("aria-label");
    expect(en.badgeStatusNeedsText).toContain("visible text");
    expect(ar.badgeNeedsLabel).toContain("aria-label");
    for (const text of [ar.badgeNeedsLabel, ar.badgeStatusNeedsText])
      expect(/\p{Script=Arabic}/u.test(text)).toBe(true);
  });
});
