// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToString } from "react-dom/server";

import { Badge, BadgeCount, badgeVariants } from "../../registry/okui/components/badge";
import { Separator, SEPARATOR_DECORATIVE } from "../../registry/okui/components/separator";
import { ar, en } from "../../registry/okui/lib/messages";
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
    expect(html).toContain("bg-border");
    expect(html).toContain("h-px");
    expect(html).toContain("w-full");
    const vertical = server(<Separator orientation="vertical" />);
    expect(vertical).toContain("w-px");
    expect(vertical).toContain("self-stretch");
    const heavier = server(<Separator className="h-0.5 bg-foreground" />);
    expect(heavier).toContain("h-0.5");
    expect(heavier).not.toContain("h-px");
    expect(heavier).not.toContain("bg-border");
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
    expect(html).toContain("var(--border-strong,var(--border))");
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

  test("has nine variants, and the sizes are 20 and 24 px", () => {
    for (const variant of [
      "default",
      "secondary",
      "destructive",
      "outline",
      "ghost",
      "link",
      "success",
      "warning",
      "info",
    ] as const) {
      expect(server(<Badge variant={variant}>x</Badge>)).toContain(`data-variant="${variant}"`);
    }
    expect(badgeVariants({ size: "default" })).toContain("h-5");
    expect(badgeVariants({ size: "lg" })).toContain("h-6");
    // There is no small size yet.
    expect(badgeVariants({ size: "sm" as never })).not.toMatch(/h-4|h-3/);
  });

  test("the statuses use the status token pairs, and destructive uses the danger pair", () => {
    expect(badgeVariants({ variant: "success" })).toContain("bg-success text-success-foreground");
    expect(badgeVariants({ variant: "warning" })).toContain("bg-warning text-warning-foreground");
    expect(badgeVariants({ variant: "info" })).toContain("bg-info text-info-foreground");
    expect(badgeVariants({ variant: "destructive" })).toContain("bg-danger text-danger-foreground");
  });

  test("the radius is the badge token, and a className radius replaces it", () => {
    expect(badgeVariants()).toContain("rounded-(--ok-radius-badge)");
    const html = server(<Badge className="rounded-sm">x</Badge>);
    expect(html).toContain("rounded-sm");
    expect(html).not.toContain("rounded-(--ok-radius-badge)");
  });

  test("only a link is hovered, and focus is always the ring", () => {
    const classes = badgeVariants({ variant: "default" });
    expect(classes).toContain("[a&]:hover:");
    expect(classes).toContain("ok-focus-ring");
    // No unconditional hover rule: every hover class is behind the link selector.
    for (const part of badgeVariants({ variant: "ghost" }).split(" ")) {
      if (part.includes("hover:")) expect(part).toContain("[a&]:");
    }
    expect(badgeVariants({ variant: "link" })).toContain("[a&]:hover:underline");
  });

  test("icons are spaced by logical padding and sized 12 px", () => {
    const classes = badgeVariants();
    expect(classes).toContain("has-data-[icon=inline-start]:ps-1.5");
    expect(classes).toContain("has-data-[icon=inline-end]:pe-1.5");
    expect(classes).toContain("[&_svg:not([class*='size-'])]:size-3");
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
      <Badge variant="outline" render={<a href="https://example.com/next" />}>
        Next
      </Badge>,
    );
    expect(html).toMatch(/^<a /);
    expect(html).toContain('href="https://example.com/next"');
    expect(html).toContain('data-slot="badge"');
    expect(html).toContain('data-variant="outline"');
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
  test("the two warnings exist in both languages", () => {
    expect(en.badgeNeedsLabel).toContain("aria-label");
    expect(en.badgeStatusNeedsText).toContain("visible text");
    expect(ar.badgeNeedsLabel).toContain("aria-label");
    for (const text of [ar.badgeNeedsLabel, ar.badgeStatusNeedsText])
      expect(/\p{Script=Arabic}/u.test(text)).toBe(true);
  });
});
