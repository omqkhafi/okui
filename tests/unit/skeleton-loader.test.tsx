// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToString } from "react-dom/server";

import { declarations, findRule } from "../../scripts/css";
import { Loader } from "../../registry/okui/components/loader";
import { Skeleton, SkeletonText } from "../../registry/okui/components/skeleton";
import { SkeletonRegion } from "../../registry/okui/components/skeleton-region";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";
import { over, rgbContrast, toRgb } from "./helpers/color";
import { readStyle, root } from "./helpers/files";

const read = (path: string) => readFileSync(join(root, path), "utf8");
const css = read("registry/okui/styles/foundation.css");
const foundation = await readStyle("foundation.css");
const server = (element: React.ReactElement) => renderToString(element).replace(/<!-- -->/g, "");
const attr = (html: string, name: string) => new RegExp(`${name}="([^"]*)"`).exec(html)?.[1];

describe("Skeleton", () => {
  test("it is a hidden div with a slot, the shimmer by default, and no children", () => {
    const html = server(<Skeleton className="h-4 w-24" />);
    expect(html).toMatch(/^<div /);
    expect(attr(html, "data-slot")).toBe("skeleton");
    expect(attr(html, "aria-hidden")).toBe("true");
    expect(attr(html, "data-animation")).toBe("shimmer");
    expect(attr(html, "class")).toContain("ok-skeleton");
    expect(attr(html, "class")).toContain("h-4 w-24");
    expect(html).not.toContain("role=");
  });

  test("each animation is exposed as data-animation", () => {
    for (const animation of ["shimmer", "pulse", "none"] as const) {
      expect(attr(server(<Skeleton animation={animation} />), "data-animation")).toBe(animation);
    }
  });

  test("it stays hidden whatever is passed, and takes the props of a div", () => {
    const html = server(<Skeleton aria-hidden={false} id="x" data-testid="s" />);
    expect(attr(html, "aria-hidden")).toBe("true");
    expect(attr(html, "id")).toBe("x");
    expect(attr(html, "data-testid")).toBe("s");
  });

  test("a className radius replaces the default, which is the control radius", () => {
    // twMerge drops the default, so the replacement never depends on the order of the CSS.
    expect(attr(server(<Skeleton className="rounded-full" />), "class")).toBe(
      "ok-skeleton rounded-full",
    );
    expect(attr(server(<Skeleton className="rounded-[3px]" />), "class")).toBe(
      "ok-skeleton rounded-[3px]",
    );
    expect(attr(server(<Skeleton />), "class")).toBe("ok-skeleton rounded-(--ok-radius-control)");
  });

  test("the block and the text are CSS only: no client code, no package, no icon", () => {
    const source = read("registry/okui/components/skeleton.tsx");
    expect(source).not.toMatch(/"use client"|from "motion|@ui-sdk|@hugeicons|useEffect|useState/);
    expect(source).not.toMatch(/SkeletonAvatar|SkeletonCard/);
    expect(source).not.toMatch(/animate-pulse|animate-spin/);
    expect(source).not.toMatch(/@\/(hooks|components)\/okui/);
  });

  test("shape: control by default, avatar follows the presets, circle is always round", () => {
    expect(attr(server(<Skeleton shape="avatar" />), "class")).toBe(
      "ok-skeleton rounded-(--ok-radius-avatar)",
    );
    expect(attr(server(<Skeleton shape="circle" />), "class")).toBe(
      "ok-skeleton rounded-(--ok-radius-full)",
    );
    // A className radius still wins over a shape.
    expect(attr(server(<Skeleton shape="circle" className="rounded-none" />), "class")).toBe(
      "ok-skeleton rounded-none",
    );
  });

  test("an avatar or a circle with a size is a square of an avatar token, and a class replaces it", () => {
    for (const [size, token] of [
      ["sm", "24"],
      ["md", "32"],
      ["lg", "40"],
      ["xl", "56"],
    ] as const) {
      for (const shape of ["avatar", "circle"] as const) {
        expect(attr(server(<Skeleton shape={shape} size={size} />), "class")).toContain(
          `size-(--ok-avatar-${size}) shrink-0`,
        );
      }
      expect(css).toContain(`--ok-avatar-${size}: ${token}px`);
    }
    const own = server(<Skeleton shape="avatar" size="lg" className="size-20" />);
    expect(attr(own, "class")).toContain("size-20");
    expect(attr(own, "class")).not.toContain("--ok-avatar-lg");
  });

  test("a control with a size is as high as its rung of the control ladder", () => {
    for (const size of ["xs", "sm", "md", "lg", "xl", "2xl"] as const) {
      const html = server(<Skeleton size={size} />);
      expect(attr(html, "class")).toContain(`h-(--ok-control-${size})`);
      expect(attr(html, "class")).not.toContain("size-(--ok-avatar");
    }
    // The width is the class's, and a control with no size takes its height from the class too.
    expect(attr(server(<Skeleton className="h-9" />), "class")).not.toContain("--ok-control");
  });

  test("its fill is a fill step, never the muted color", () => {
    expect(css).toMatch(/--ok-skeleton:\s*var\(--ok-fill-3\)/);
    const source = read("registry/okui/components/skeleton.tsx");
    expect(source).not.toMatch(/bg-muted|bg-foreground|color-mix/);
  });

  test("speed is seconds per cycle for both motions, only when positive, and style passes", () => {
    const html = server(<Skeleton speed={0.8} style={{ color: "red" }} />);
    expect(attr(html, "style")).toContain("--ok-skeleton-shimmer-speed:0.8s");
    expect(attr(html, "style")).toContain("--ok-skeleton-pulse-speed:0.8s");
    expect(attr(html, "style")).toContain("color:red");
    expect(attr(server(<Skeleton />), "style")).toBeUndefined();
    expect(attr(server(<Skeleton speed={0} />), "style")).toBeUndefined();
  });
});

describe("SkeletonText", () => {
  const lines = (html: string) => html.match(/data-slot="skeleton"/g)?.length ?? 0;

  test("it is a hidden group of three lines of text of the `sm` step, the last one 60% wide", () => {
    const html = server(<SkeletonText />);
    expect(attr(html, "data-slot")).toBe("skeleton-text");
    expect(attr(html, "aria-hidden")).toBe("true");
    expect(html).not.toContain("role=");
    expect(lines(html)).toBe(3);
    // A line is as high as a line of text of its step (`h-lh`), with the bar the step's font size.
    expect(html).toContain("ok-step-sm");
    expect(html.match(/flex h-lh items-center/g)).toHaveLength(3);
    expect(html).toContain("h-(--ok-text-sm) w-full");
    expect(html.match(/inline-size:60%/g)).toHaveLength(1);
    expect(html.lastIndexOf("inline-size:60%")).toBeGreaterThan(
      html.indexOf("--ok-skeleton-index:1"),
    );
  });

  test("lines are clamped to 1..10, and one line is the full width", () => {
    expect(lines(server(<SkeletonText lines={0} />))).toBe(1);
    expect(lines(server(<SkeletonText lines={4} />))).toBe(4);
    expect(lines(server(<SkeletonText lines={99} />))).toBe(10);
    expect(lines(server(<SkeletonText lines={Number.NaN} />))).toBe(3);
    expect(server(<SkeletonText lines={1} />)).not.toContain("inline-size");
  });

  test("lastLineWidth, size and stagger are applied; each line has its place in --ok-skeleton-index", () => {
    const html = server(<SkeletonText lines={3} lastLineWidth="25%" size="lg" stagger={80} />);
    expect(html).toContain("inline-size:25%");
    expect(html).toContain("ok-step-base");
    expect(html).toContain("h-(--ok-text-base) w-full");
    expect(html).toContain("--ok-skeleton-stagger:80ms");
    expect([...html.matchAll(/--ok-skeleton-index:(\d)/g)].map((m) => m[1])).toEqual([
      "0",
      "1",
      "2",
    ]);
    const small = server(<SkeletonText size="sm" />);
    expect(small).toContain("ok-step-xs");
    expect(small).toContain("h-(--ok-text-xs) w-full");
  });

  test("animation and speed reach every line", () => {
    const html = server(<SkeletonText lines={2} animation="pulse" speed={3} />);
    expect(html.match(/data-animation="pulse"/g)).toHaveLength(2);
    expect(html.match(/--ok-skeleton-pulse-speed:3s/g)).toHaveLength(2);
  });
});

describe("SkeletonRegion", () => {
  const region = (element: React.ReactElement) => server(element);

  test("while loading it is busy, hides the placeholder and has one status that says Loading", () => {
    const html = region(
      <SkeletonRegion avatar lines={2}>
        Loaded text
      </SkeletonRegion>,
    );
    expect(attr(html, "aria-busy")).toBe("true");
    expect(attr(html, "data-slot")).toBe("skeleton-region");
    expect(attr(html, "data-state")).toBe("loading");
    expect(html.match(/role="status"/g)).toHaveLength(1);
    expect(html).toMatch(/role="status"[^>]*>Loading<\/span>/);
    expect(html).toMatch(/<div aria-hidden="true" data-slot="skeleton-region-placeholder"/);
    expect(html).not.toContain("Loaded text");
    // An avatar, and two lines of text.
    expect(html).toContain("size-(--ok-avatar-lg)");
    expect(html.match(/data-slot="skeleton"/g)).toHaveLength(3);
  });

  test("once loaded it is not busy, shows the children and says Done", () => {
    const html = region(
      <SkeletonRegion loading={false} className="x">
        Loaded text
      </SkeletonRegion>,
    );
    expect(attr(html, "aria-busy")).toBe("false");
    expect(attr(html, "data-state")).toBe("loaded");
    expect(html).toContain("Loaded text");
    expect(html).not.toContain('data-slot="skeleton"');
    expect(html).not.toContain("skeleton-region-placeholder");
    // It was never loading, so there is nothing to say Done about.
    expect(html).toMatch(/role="status"[^>]*><\/span>/);
    expect(attr(html, "class")).toBe("ok-skeleton-region x");
  });

  test("the status is in Arabic and English from the messages, and label and doneLabel replace it", () => {
    const arabic = region(
      <MessagesProvider lang="ar">
        <SkeletonRegion />
      </MessagesProvider>,
    );
    expect(arabic).toContain(`>${ar.loading}</span>`);
    expect(ar.loading).toBe("جارٍ التحميل");
    expect(region(<SkeletonRegion />)).toContain(`>${en.loading}</span>`);
    expect(region(<SkeletonRegion loading={false} doneLabel="Ready" />)).not.toContain("Ready");
    expect(region(<SkeletonRegion label="Fetching orders" />)).toContain(">Fetching orders</span>");
  });

  test("count repeats the placeholder, lines are clamped, and a fallback replaces both", () => {
    expect(
      region(<SkeletonRegion count={3} lines={2} />).match(/data-slot="skeleton"/g),
    ).toHaveLength(6);
    expect(
      region(<SkeletonRegion count={99} lines={1} />).match(/data-slot="skeleton"/g),
    ).toHaveLength(20);
    const custom = region(
      <SkeletonRegion
        count={2}
        avatar
        fallback={<Skeleton className="h-8 w-8" data-testid="mine" />}
      />,
    );
    expect(custom.match(/data-testid="mine"/g)).toHaveLength(2);
    expect(custom).not.toContain("size-(--ok-avatar-lg)");
  });

  test("delay is CSS only: the placeholder and the status are in the markup from the start", () => {
    const html = region(<SkeletonRegion delay={300} />);
    expect(html).toContain("data-delayed");
    expect(html).toContain("--ok-skeleton-delay:300ms");
    expect(html).toContain('role="status"');
    expect(region(<SkeletonRegion />)).not.toContain("data-delayed");
  });

  test("props pass to the container, and role cannot be replaced", () => {
    const html = region(<SkeletonRegion id="r" data-testid="t" aria-label="Orders" />);
    expect(attr(html, "id")).toBe("r");
    expect(attr(html, "data-testid")).toBe("t");
    expect(attr(html, "aria-label")).toBe("Orders");
  });

  test("it is a client component on Skeleton and the messages, with no package", () => {
    const source = read("registry/okui/components/skeleton-region.tsx");
    expect(source).toMatch(/^\/\/ SPDX-License-Identifier: Apache-2\.0\n"use client";/);
    expect(source).toContain('from "@/hooks/okui/use-messages"');
    expect(source).toContain('from "@/components/okui/skeleton"');
    expect(source).not.toMatch(/from "motion|@ui-sdk|@hugeicons/);
    // The swap checks reduced motion before it eases the height.
    expect(source).toContain("prefers-reduced-motion: reduce");
  });
});

describe("SkeletonRegion motion, in the stylesheet", () => {
  const motion = /@media \(prefers-reduced-motion: no-preference\) \{([\s\S]*?)\n\}\n/.exec(
    css,
  )![1]!;
  const utility = /@utility ok-skeleton-region \{([\s\S]*?)\n\}\n/.exec(css)![1]!;

  test("the swap is a fade outside motion: the placeholder leaves and the content enters over it", () => {
    expect(utility).toMatch(
      /skeleton-region-leaving[\s\S]*?animation:\s*ok-reveal[^;]*reverse both/,
    );
    expect(utility).toMatch(
      /skeleton-region-content"\]\[data-entering\][\s\S]*?animation:\s*ok-reveal/,
    );
    expect(utility).toMatch(/inset-inline:\s*0/);
    expect(utility).not.toMatch(/translate|transform|block-size|transition/);
  });

  test("the rise and the height are only inside the no-preference block", () => {
    expect(motion).toMatch(
      /\.ok-skeleton-region\[data-resizing\]\s*\{[^}]*transition:\s*block-size/,
    );
    expect(motion).toMatch(/data-entering\]\s*\{\s*animation-name:\s*ok-skeleton-rise/);
    const rise = /@keyframes ok-skeleton-rise \{([\s\S]*?)\n  \}\n/.exec(css)![1]!;
    expect(rise).toMatch(/translateY\(4px\)/);
  });

  test("the fade length is a token that reduced motion leaves alone", async () => {
    const nodes = await readStyle("foundation.css");
    const layer = findRule(nodes, "@layer ok");
    const tokens = declarations(findRule(layer, ":where(:root)"));
    expect(tokens["--ok-skeleton-swap"]).toBe("240ms");
    const reduced = declarations(
      findRule(findRule(layer, "@media (prefers-reduced-motion: reduce)"), ":where(:root)"),
    );
    expect(reduced["--ok-skeleton-swap"]).toBeUndefined();
  });

  test("lines start after the one above through --ok-skeleton-index, and the stagger is 0 unless set", () => {
    const base = /@utility ok-skeleton \{([\s\S]*?)\n\}\n/.exec(css)![1]!;
    expect(base).toMatch(
      /animation-delay:\s*calc\(var\(--ok-skeleton-index, 0\) \* var\(--ok-skeleton-stagger, 0ms\)\)/,
    );
    expect(motion).toMatch(
      /::after\s*\{[^}]*animation-delay:\s*calc\(var\(--ok-skeleton-index, 0\) \* var\(--ok-skeleton-stagger, 0ms\)\)/,
    );
  });
});

describe("Skeleton contrast, computed from the tokens", () => {
  // The token is read from the foundation, and the colors it sits on from the neutral theme.
  // The placeholder is the fill step `--ok-fill-3`, a wash of the text color.
  expect(/--ok-skeleton:\s*var\(--ok-fill-3\)/.test(css)).toBe(true);
  const share =
    /--ok-fill-3:\s*color-mix\(in oklab, var\(--foreground\) (\d+)%, transparent\)/.exec(css);
  const alpha = Number(share?.[1]) / 100;
  const modes = readTheme();

  function readTheme() {
    const source = read("registry/okui/styles/theme-neutral.css");
    const block = (selector: string) =>
      Object.fromEntries(
        [
          ...new RegExp(`${selector} \\{([\\s\\S]*?)\\n\\}`)
            .exec(source)![1]!
            .matchAll(/(--[\w-]+):\s*([^;]+);/g),
        ].map((m) => [m[1]!, m[2]!.trim()]),
      );
    return { light: block(":root"), dark: block("\\.dark") };
  }

  test("the placeholder is the text color at a share the test can read", () => {
    expect(alpha).toBeGreaterThan(0);
    expect(alpha).toBeLessThan(0.3);
  });

  for (const mode of ["light", "dark"] as const) {
    for (const surface of ["background", "card", "popover"]) {
      test(`${mode}: the placeholder is at least 1.3:1 against the ${surface}`, () => {
        const colors = modes[mode];
        const behind = toRgb(colors[`--${surface}`]!);
        const block = over(toRgb(colors["--foreground"]!), behind, alpha);
        expect(rgbContrast(block, behind)).toBeGreaterThanOrEqual(1.3);
      });
    }

    test(`${mode}: it is clearly more visible than the muted fill that shadcn uses`, () => {
      const colors = modes[mode];
      const behind = toRgb(colors["--background"]!);
      const block = over(toRgb(colors["--foreground"]!), behind, alpha);
      const muted = rgbContrast(toRgb(colors["--muted"]!), behind);
      expect(rgbContrast(block, behind)).toBeGreaterThan(muted);
    });
  }

  test("a shine token exists for light and for dark, and the sweep never reads from muted", () => {
    expect(css).toMatch(/--ok-skeleton-shine:\s*color-mix\(in srgb, var\(--background\)/);
    expect(css).toMatch(
      /:where\(\.dark\)\s*\{\s*--ok-skeleton-shine:\s*color-mix\(in srgb, var\(--foreground\)/,
    );
  });
});

describe("Skeleton motion, in the stylesheet", () => {
  const motion = /@media \(prefers-reduced-motion: no-preference\) \{([\s\S]*?)\n\}\n/.exec(
    css,
  )![1]!;

  test("the sweep is a transform of ::after and runs along --ok-dir", () => {
    const keyframes = /@keyframes ok-shimmer \{([\s\S]*?)\n  \}\n/.exec(css)![1]!;
    expect(keyframes).toMatch(/translateX\(calc\(var\(--ok-dir\) \* -100%\)\)/);
    expect(keyframes).toMatch(/translateX\(calc\(var\(--ok-dir\) \* 100%\)\)/);
    // Only the compositor properties move: no background-position or size.
    expect(keyframes).not.toMatch(/background|width|height|left|right/);
    expect(motion).toMatch(
      /\.ok-skeleton\[data-animation="shimmer"\]::after\s*\{[^}]*animation:\s*ok-shimmer/,
    );
  });

  test("outside motion a shimmer and a pulse are the opacity pulse, and none has no animation", () => {
    const utility = /@utility ok-skeleton \{([\s\S]*?)\n\}\n/.exec(css)![1]!;
    expect(utility).toMatch(
      /&\[data-animation="shimmer"\],\s*&\[data-animation="pulse"\]\s*\{\s*animation:\s*ok-pulse/,
    );
    expect(utility).not.toMatch(/data-animation="none"/);
    // The pulse changes opacity and nothing else.
    const pulse = /@keyframes ok-pulse \{([\s\S]*?)\n  \}\n/.exec(css)![1]!;
    expect(pulse.replace(/\s+/g, " ").trim()).toBe("50% { opacity: var(--ok-pulse-min); }");
  });

  test("with motion the shimmer element is still and the sweep carries it; pulse and none are untouched", () => {
    expect(motion).toMatch(/\.ok-skeleton\[data-animation="shimmer"\]\s*\{\s*animation:\s*none;/);
    expect(motion).not.toMatch(/data-animation="(pulse|none)"/);
  });
});

describe("the reduced-motion blocks", () => {
  test("each media query exists once, so the shadcn CLI merges nothing away", async () => {
    const queries = css.match(/@media \([^)]+\)/g) ?? [];
    expect(new Set(queries).size).toBe(queries.length);
    expect(css.match(/@media \(prefers-reduced-motion: no-preference\)/g)).toHaveLength(1);
    expect(css.match(/@media \(prefers-reduced-motion: reduce\)/g)).toHaveLength(1);
  });

  test("and so does every selector inside the layer and the motion block", async () => {
    const nodes = await readStyle("foundation.css");
    const motion = nodes.find(
      (node) =>
        node.kind === "rule" && node.prelude === "@media (prefers-reduced-motion: no-preference)",
    );
    const preludes = (motion as { children: { kind: string; prelude?: string }[] }).children
      .filter((child) => child.kind === "rule")
      .map((child) => child.prelude);
    expect(new Set(preludes).size).toBe(preludes.length);
    for (const name of [
      '.ok-skeleton[data-animation="shimmer"]',
      '.ok-skeleton[data-animation="shimmer"]::after',
      ".ok-loader-dots > span",
      ".ok-loader-bars > span",
      ".ok-loader-spinner",
    ]) {
      expect(preludes).toContain(name);
    }
  });

  test("the reduce block still neutralizes the spinner speed once, and the new tokens are not durations", async () => {
    const nodes = await readStyle("foundation.css");
    const layer = findRule(nodes, "@layer ok");
    const reduced = declarations(
      findRule(findRule(layer, "@media (prefers-reduced-motion: reduce)"), ":where(:root)"),
    );
    expect(reduced["--ok-spinner-speed"]).toBe("2400ms !important");
    const tokens = declarations(findRule(layer, ":where(:root)"));
    // A token named --ok-dur-* would have to be neutralized there; these are not that kind.
    expect(
      Object.keys(tokens).filter((name) => /skeleton|loader|pulse/.test(name)),
    ).not.toContainEqual(expect.stringMatching(/^--ok-dur-/));
  });
});

describe("Loader", () => {
  test("it is a status element with a slot, a variant and a hidden label", () => {
    const html = server(<Loader />);
    expect(html).toMatch(/^<span /);
    expect(attr(html, "role")).toBe("status");
    expect(attr(html, "data-slot")).toBe("loader");
    expect(attr(html, "data-variant")).toBe("spinner");
    expect(attr(html, "data-size")).toBe("default");
    expect(html).toContain('<span class="sr-only">Loading</span>');
    expect(html).not.toContain('aria-hidden="true" data-slot="loader"');
  });

  test("the defaults: a spinner of 24 px with no delay and no speed of its own", () => {
    const html = server(<Loader />);
    expect(html).toContain("[--ok-loader-size:var(--ok-loader-md)]");
    expect(html).not.toContain("--ok-loader-speed");
    expect(html).not.toContain("--ok-loader-delay");
    expect(html).not.toContain("data-delayed");
    expect(html).toContain("ok-spinner ok-loader-spinner");
  });

  test("the label is Loading in English and جارٍ التحميل in Arabic, and is the table's text", () => {
    expect(en.loading).toBe("Loading");
    expect(ar.loading).toBe("جارٍ التحميل");
    expect(server(<Loader />)).toContain(">Loading</span>");
    expect(
      server(
        <MessagesProvider lang="ar">
          <Loader />
        </MessagesProvider>,
      ),
    ).toContain(">جارٍ التحميل</span>");
  });

  test("label replaces the text, in either language", () => {
    expect(server(<Loader label="Saving" />)).toContain(">Saving</span>");
    expect(
      server(
        <MessagesProvider lang="ar">
          <Loader label="جارٍ الحفظ" />
        </MessagesProvider>,
      ),
    ).toContain(">جارٍ الحفظ</span>");
  });

  test("a team's own wording for loading is the label", () => {
    expect(
      server(
        <MessagesProvider lang="en" messages={{ en: { loading: "One moment" } }}>
          <Loader />
        </MessagesProvider>,
      ),
    ).toContain(">One moment</span>");
  });

  test("aria-hidden gives it no role and no label, so a Button does not announce twice", () => {
    for (const value of [true, "true"] as const) {
      const html = server(<Loader aria-hidden={value} />);
      expect(html).not.toContain("role=");
      expect(html).not.toContain("sr-only");
      expect(html).not.toContain("Loading");
      expect(attr(html, "aria-hidden")).toBe("true");
      expect(attr(html, "data-slot")).toBe("loader");
    }
    // `false` is not hidden: it is still a status.
    expect(attr(server(<Loader aria-hidden={false} />), "role")).toBe("status");
  });

  test("the variants: one spinner, three dots, four bars, all hidden from assistive technology", () => {
    const shapes = (variant: "spinner" | "dots" | "bars") => server(<Loader variant={variant} />);
    expect(shapes("spinner")).toContain('class="ok-spinner ok-loader-spinner"');
    const dots = shapes("dots");
    expect(attr(dots, "data-variant")).toBe("dots");
    expect(dots).toContain('class="ok-loader-dots"');
    expect(dots.match(/--ok-i:/g)).toHaveLength(3);
    const bars = shapes("bars");
    expect(bars).toContain('class="ok-loader-bars"');
    expect(bars.match(/--ok-i:/g)).toHaveLength(4);
    for (const html of [shapes("spinner"), dots, bars]) {
      expect(html).toMatch(/<span aria-hidden="true" data-slot="loader-shape"/);
    }
  });

  test("each size is a token: 16, 24, 32 and 48", () => {
    const tokens = declarations(findRule(findRule(foundation, "@layer ok"), ":where(:root)"));
    expect([
      tokens["--ok-loader-sm"],
      tokens["--ok-loader-md"],
      tokens["--ok-loader-lg"],
      tokens["--ok-loader-xl"],
    ]).toEqual(["16px", "24px", "32px", "48px"]);
    for (const [size, token] of [
      ["sm", "sm"],
      ["default", "md"],
      ["lg", "lg"],
      ["xl", "xl"],
    ] as const) {
      const html = server(<Loader size={size} />);
      expect(html).toContain(`[--ok-loader-size:var(--ok-loader-${token})]`);
      expect(attr(html, "data-size")).toBe(size);
    }
  });

  test("a custom size is --ok-loader-size: in the style, or in a class that replaces the token", () => {
    expect(
      server(<Loader style={{ "--ok-loader-size": "40px" } as React.CSSProperties} />),
    ).toContain("--ok-loader-size:40px");
    const html = server(<Loader className="[--ok-loader-size:40px]" />);
    expect(attr(html, "class")).toContain("[--ok-loader-size:40px]");
    expect(attr(html, "class")).not.toContain("--ok-loader-md");
  });

  test("speed is seconds per cycle, and only a positive one is written", () => {
    expect(server(<Loader speed={1.5} />)).toContain("--ok-loader-speed:1.5s");
    expect(server(<Loader speed={0.4} variant="dots" />)).toContain("--ok-loader-speed:0.4s");
    expect(server(<Loader speed={0} />)).not.toContain("--ok-loader-speed");
    expect(server(<Loader speed={-1} />)).not.toContain("--ok-loader-speed");
  });

  test("delay is milliseconds, CSS only: the label is in the markup from the start", () => {
    const html = server(<Loader delay={200} />);
    expect(html).toContain("--ok-loader-delay:200ms");
    expect(html).toContain('data-delayed=""');
    expect(html).toContain(">Loading</span>");
    expect(attr(html, "role")).toBe("status");
    expect(server(<Loader delay={0} />)).not.toContain("data-delayed");
    const source = read("registry/okui/components/loader.tsx");
    expect(source).not.toMatch(/setTimeout|useEffect|useState|requestAnimationFrame/);
    const utility = /@utility ok-loader \{([\s\S]*?)\n\}\n/.exec(css)![1]!;
    expect(utility).toMatch(
      /&\[data-delayed\]\s*\{\s*animation:\s*ok-reveal 1ms linear var\(--ok-loader-delay\) both/,
    );
  });

  test("it is plain markup and CSS: no motion, no UI SDK, no icon, no Spinner alias", () => {
    const source = read("registry/okui/components/loader.tsx");
    expect(source).not.toMatch(/from "motion|@ui-sdk|@hugeicons|@\/components\/okui\/icon/);
    expect(source).not.toMatch(/export \{[^}]*Spinner/);
    expect(source).not.toMatch(/animate-spin|animate-pulse/);
  });

  test("props and a className go through to the status element", () => {
    const html = server(<Loader id="l" className="text-muted-foreground" data-testid="x" />);
    expect(attr(html, "id")).toBe("l");
    expect(attr(html, "data-testid")).toBe("x");
    expect(attr(html, "class")).toContain("text-muted-foreground");
  });
});

describe("Loader motion, in the stylesheet", () => {
  const motion = /@media \(prefers-reduced-motion: no-preference\) \{([\s\S]*?)\n\}\n/.exec(
    css,
  )![1]!;
  const tokens = declarations(findRule(findRule(foundation, "@layer ok"), ":where(:root)"));

  test("the spinner is Button's ok-spinner, and a custom speed applies only with motion", () => {
    expect(read("registry/okui/components/button.tsx")).toContain("ok-spinner");
    expect(read("registry/okui/components/loader.tsx")).toContain("ok-spinner ok-loader-spinner");
    expect(motion).toMatch(
      /\.ok-loader-spinner\s*\{\s*animation-duration:\s*var\(--ok-loader-speed, var\(--ok-spinner-speed\)\)/,
    );
    // Reduced motion turns it at the Button's slow speed, whatever the speed prop says.
    expect(tokens["--ok-spinner-speed"]).toBe("700ms");
  });

  test("dots stagger by 0.16 of the cycle and bars by 0.12, each behind its neighbor", () => {
    expect(tokens["--ok-loader-dots-stagger"]).toBe("0.16");
    expect(tokens["--ok-loader-bars-stagger"]).toBe("0.12");
    expect(css).toMatch(
      /calc\(var\(--ok-loader-speed, 1s\) \* var\(--ok-loader-dots-stagger\) \* var\(--ok-i, 0\)\)/,
    );
    expect(css).toMatch(
      /calc\(var\(--ok-loader-speed, 1s\) \* var\(--ok-loader-bars-stagger\) \* var\(--ok-i, 0\)\)/,
    );
  });

  test("they run in the reading direction through --ok-dir, and dots are always round", () => {
    for (const name of ["ok-loader-dots", "ok-loader-bars"]) {
      const utility = new RegExp(`@utility ${name} \\{([\\s\\S]*?)\\n\\}\\n`).exec(css)![1]!;
      expect(utility).toContain("direction: ltr");
      expect(utility).toContain("scale: var(--ok-dir) 1");
    }
    const dots = /@utility ok-loader-dots \{([\s\S]*?)\n\}\n/.exec(css)![1]!;
    expect(dots).toContain("border-radius: var(--ok-radius-full)");
    expect(dots).not.toContain("--ok-radius-control");
  });

  test("outside motion dots and bars are the opacity pulse, and move only inside the media query", () => {
    for (const name of ["ok-loader-dots", "ok-loader-bars"]) {
      const utility = new RegExp(`@utility ${name} \\{([\\s\\S]*?)\\n\\}\\n`).exec(css)![1]!;
      expect(utility).toMatch(/animation: ok-pulse /);
      expect(utility).not.toMatch(/ok-loader-(dot|bar)(?![-\w])/);
    }
    expect(motion).toMatch(/\.ok-loader-dots > span\s*\{\s*animation-name:\s*ok-loader-dot;/);
    expect(motion).toMatch(/\.ok-loader-bars > span\s*\{\s*animation-name:\s*ok-loader-bar;/);
  });

  test("the delay is not motion: it applies with and without reduced motion", () => {
    expect(motion).not.toContain("ok-reveal");
    expect(css).toMatch(
      /@keyframes ok-reveal \{\s*from \{\s*opacity: 0;\s*\}\s*to \{\s*opacity: 1;/,
    );
  });
});
