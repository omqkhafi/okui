// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";

import { declarations, findRule } from "../../scripts/css";
import {
  Button,
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
  FloatButton,
  FloatButtonGroup,
  FloatButtonMenu,
  FloatButtonMenuContent,
  FloatButtonMenuItem,
  FloatButtonMenuTrigger,
  buttonGroupVariants,
  buttonVariants,
} from "../../registry/okui/components/button";
import { ar, en } from "../../registry/okui/lib/messages";
import { over, rgbContrast, toRgb, type Rgb } from "./helpers/color";
import { readStyle, root } from "./helpers/files";
import { findPhysical } from "./helpers/physical";

const source = readFileSync(join(root, "registry/okui/components/button.tsx"), "utf8");
const foundation = declarations(
  findRule(findRule(await readStyle("foundation.css"), "@layer ok"), ":where(:root)"),
);
const themeNodes = await readStyle("theme-neutral.css");
const modes = {
  light: declarations(findRule(themeNodes, ":root")),
  dark: declarations(findRule(themeNodes, ".dark")),
};

const VARIANTS = ["default", "outline", "secondary", "ghost", "destructive", "link"] as const;
const SIZES = [
  "default",
  "xs",
  "sm",
  "lg",
  "xl",
  "2xl",
  "icon",
  "icon-xs",
  "icon-sm",
  "icon-lg",
  "icon-xl",
  "icon-2xl",
] as const;
const HEIGHT = { default: "md", xs: "xs", sm: "sm", lg: "lg", xl: "xl", "2xl": "2xl" } as const;

describe("variant and size mapping", () => {
  test("every variant is a distinct set of classes", () => {
    const outputs = VARIANTS.map((variant) => buttonVariants({ variant }));
    expect(new Set(outputs).size).toBe(VARIANTS.length);
  });

  test("the default is the default variant at the default size", () => {
    expect(buttonVariants()).toBe(buttonVariants({ variant: "default", size: "default" }));
  });

  test("text sizes take their height from the control tokens", () => {
    for (const [size, token] of Object.entries(HEIGHT)) {
      const classes = buttonVariants({ size: size as keyof typeof HEIGHT }).split(" ");
      expect(classes).toContain(`h-(--ok-control-${token})`);
    }
  });

  test("icon sizes are squares from the same tokens", () => {
    const squares = {
      icon: "md",
      "icon-xs": "xs",
      "icon-sm": "sm",
      "icon-lg": "lg",
      "icon-xl": "xl",
      "icon-2xl": "2xl",
    } as const;
    for (const [size, token] of Object.entries(squares)) {
      const classes = buttonVariants({ size: size as keyof typeof squares }).split(" ");
      expect(classes).toContain(`size-(--ok-control-${token})`);
    }
  });

  test("the control tokens are 24, 28, 32 and 36 pixels", () => {
    const px = (name: string) => {
      const value = foundation[`--ok-control-${name}`] ?? "";
      const rem = /^([\d.]+)rem$/.exec(value);
      return rem ? Number(rem[1]) * 16 : Number.parseFloat(value);
    };
    expect([px("xs"), px("sm"), px("md"), px("lg")]).toEqual([24, 28, 32, 36]);
  });

  test("the radius is the control token, never a literal", () => {
    // The radius is the control token, or the one of the size when the size has its own.
    expect(buttonVariants()).toContain("rounded-[var(--ok-radius-self,var(--ok-radius-control))]");
    for (const size of SIZES) expect(buttonVariants({ size })).not.toMatch(/\brounded-(?![([])/);
    for (const [size, token] of [
      ["xs", "xs"],
      ["sm", "sm"],
      ["lg", "lg"],
      ["icon-xs", "xs"],
      ["icon-sm", "sm"],
      ["icon-lg", "lg"],
    ] as const) {
      expect(buttonVariants({ size })).toContain(
        `[--ok-radius-self:var(--ok-radius-control-${token})]`,
      );
    }
  });

  test("press, hover and focus come from the CSS utilities; the link is plain text", () => {
    for (const variant of VARIANTS) {
      const classes = buttonVariants({ variant }).split(" ");
      expect(classes).toContain("ok-focus-ring");
      expect(classes.includes("ok-press")).toBe(variant !== "link");
      expect(classes.includes("ok-hover")).toBe(variant !== "link");
    }
  });

  test("one rule sizes the icons from the button size, and each size sets the value", () => {
    expect(buttonVariants()).toContain("[&_svg:not([class*='size-'])]:size-(--ok-btn-icon)");
    for (const size of SIZES)
      expect(buttonVariants({ size })).toMatch(/\[--ok-btn-icon:[\d.]+rem\]/);
  });

  test("no class sets a size in literal pixels", () => {
    for (const size of SIZES) expect(buttonVariants({ size })).not.toMatch(/\b[hw]-\[\d+px\]/);
  });
});

describe("touch hit area", () => {
  test("the hit minimum is 44px", () => {
    expect(foundation["--ok-hit-min"]).toBe("44px");
  });

  test("regular sizes grow to the hit minimum under a coarse pointer", () => {
    for (const size of ["default", "sm", "lg", "icon", "icon-sm", "icon-lg"] as const) {
      const classes = buttonVariants({ size });
      expect(classes).toContain("pointer-coarse:after:min-h-(--ok-hit-min)");
      expect(classes).toContain("pointer-coarse:after:min-w-(--ok-hit-min)");
    }
  });

  test("extra small keeps at least 24px where controls sit close together", () => {
    for (const size of ["xs", "icon-xs"] as const) {
      const classes = buttonVariants({ size });
      expect(classes).toContain("pointer-coarse:after:min-h-(--ok-control-xs)");
      expect(classes).not.toContain("--ok-hit-min");
    }
  });

  test("the hit area is a pseudo-element, so the visible size never changes", () => {
    const classes = buttonVariants();
    expect(classes).toContain("pointer-coarse:after:absolute");
    expect(classes).not.toContain("pointer-coarse:h-");
    expect(classes).not.toContain("pointer-coarse:min-h");
  });
});

// The color of each variant at rest, as [text, background] token names. A background that is a
// tint is [token, alpha] over the page.
type Fill = { token: string; alpha: number } | null;
const PAINT: Record<(typeof VARIANTS)[number], { text: string; fill: Fill }> = {
  default: { text: "primary-foreground", fill: { token: "primary", alpha: 1 } },
  outline: { text: "foreground", fill: { token: "background", alpha: 1 } },
  secondary: { text: "secondary-foreground", fill: { token: "secondary", alpha: 1 } },
  ghost: { text: "foreground", fill: null },
  destructive: { text: "destructive", fill: { token: "destructive", alpha: 0 } },
  link: { text: "primary", fill: null },
};
const TINT = 0.1;
const HOVER = 0.08;
const RIPPLE = Number(foundation["--ok-ripple-opacity"]);
const RIPPLE_DESTRUCTIVE = Number(foundation["--ok-ripple-opacity-destructive"]);

function paint(mode: "light" | "dark", variant: (typeof VARIANTS)[number], page: string) {
  const tokens = modes[mode];
  const color = (name: string) => toRgb(tokens[`--${name}`] ?? "");
  const behind = color(page);
  const { text, fill } = PAINT[variant];
  let background: Rgb = behind;
  if (variant === "destructive") background = over(color("destructive"), behind, TINT);
  else if (fill) background = color(fill.token);
  return { text: color(text), background };
}

describe("contrast, computed from the tokens", () => {
  for (const mode of ["light", "dark"] as const) {
    for (const variant of VARIANTS) {
      for (const page of ["background", "card"]) {
        test(`${mode} ${variant} on ${page}: rest, hover and ripple stay at 4.5:1`, () => {
          const { text, background } = paint(mode, variant, page);
          expect(rgbContrast(text, background)).toBeGreaterThanOrEqual(4.5);
          // Hover paints the text color over the fill at 8%.
          const hovered = over(text, background, HOVER);
          expect(rgbContrast(text, hovered)).toBeGreaterThanOrEqual(4.5);
          // A ripple is the text color at its token opacity, on top of the hover state.
          const rippled = over(
            text,
            hovered,
            variant === "destructive" ? RIPPLE_DESTRUCTIVE : RIPPLE,
          );
          expect(rgbContrast(text, rippled)).toBeGreaterThanOrEqual(4.5);
        });
      }
    }

    test(`${mode}: the focus ring is at least 3:1 against the page`, () => {
      const ring = toRgb(modes[mode]["--ring"] ?? "");
      for (const page of ["background", "card", "muted"]) {
        expect(rgbContrast(ring, toRgb(modes[mode][`--${page}`] ?? ""))).toBeGreaterThanOrEqual(3);
      }
    });

    test(`${mode}: the outline border is at least 3:1 against the page`, () => {
      const border = toRgb(modes[mode]["--border-strong"] ?? "");
      expect(rgbContrast(border, toRgb(modes[mode]["--background"] ?? ""))).toBeGreaterThanOrEqual(
        3,
      );
    });
  }

  test("the ripple token is a light touch", () => {
    expect(RIPPLE).toBeGreaterThan(0);
    expect(RIPPLE).toBeLessThanOrEqual(0.15);
    expect(RIPPLE_DESTRUCTIVE).toBeGreaterThan(0);
    expect(RIPPLE_DESTRUCTIVE).toBeLessThanOrEqual(RIPPLE);
  });
});

describe("source rules", () => {
  test("starts with SPDX and keeps the adapted MIT notice", () => {
    expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0\n")).toBe(true);
    expect(source).toContain("Copyright (c) 2023 shadcn");
    expect(source).toContain("Permission is hereby granted, free of charge");
  });

  test("uses logical CSS only", () => {
    expect(findPhysical(source, "button.tsx")).toEqual([]);
  });

  test("no asChild, no Radix or Base UI, no components/ui path", () => {
    expect(source).not.toContain("asChild");
    expect(source).not.toMatch(/@radix-ui|@base-ui/);
    expect(source).not.toContain("components/ui/");
  });

  test("every string the user sees comes from messages", () => {
    const used = [...source.matchAll(/messages\.(\w+)/g)].map((match) => match[1]!);
    expect(used.length).toBeGreaterThan(0);
    for (const key of new Set(used)) {
      expect(en).toHaveProperty(key);
      expect(ar).toHaveProperty(key);
    }
    for (const key of ["loading", "done", "tryAgain", "iconButtonNeedsLabel", "groupNeedsLabel"]) {
      expect(en).toHaveProperty(key);
      expect(ar).toHaveProperty(key);
    }
  });

  test("no inline English in JSX text or labels", () => {
    expect(source).not.toMatch(/>\s*[A-Z][a-z]+(?:\s+[A-Za-z]+)*\s*</);
    expect(source).not.toMatch(/aria-label="[A-Za-z]/);
  });

  test("motion is loaded lazily, through the small feature set", () => {
    expect(source).toContain('import("motion/react")');
    expect(source).toContain("domAnimation");
    expect(source).not.toContain("domMax");
    expect(source).toContain('reducedMotion="user"');
  });
});

describe("registry item", () => {
  const registry = JSON.parse(readFileSync(join(root, "registry.json"), "utf8")) as {
    items: {
      name: string;
      files: { path: string; target?: string }[];
      dependencies?: string[];
      registryDependencies?: string[];
    }[];
  };
  const item = registry.items.find((entry) => entry.name === "button")!;

  test("one file, installed to components/okui/button.tsx", () => {
    expect(item.files).toEqual([
      expect.objectContaining({
        path: "registry/okui/components/button.tsx",
        target: "components/okui/button.tsx",
      }),
    ]);
  });

  test("depends on foundation, feedback and icon, and does not ship cn", () => {
    expect(item.registryDependencies).toEqual(["@okui/foundation", "@okui/feedback", "@okui/icon"]);
    expect(JSON.stringify(item)).not.toContain("utils");
  });

  test("npm dependencies are pinned to exact versions", () => {
    expect(item.dependencies!.length).toBeGreaterThan(0);
    for (const dependency of item.dependencies!)
      expect(dependency).toMatch(/^@?[^@]+@\d+\.\d+\.\d+(-[\w.]+)?$/);
    expect(item.dependencies).toContain("@ui-sdk/react@0.1.0-beta.24");
  });
});

describe("server markup", () => {
  test("a Button renders a button with its slot and variant", () => {
    const html = renderToStaticMarkup(<Button variant="outline">Save</Button>);
    expect(html).toContain('data-slot="button"');
    expect(html).toContain('data-variant="outline"');
    expect(html).toContain('type="button"');
    expect(html).toContain("Save");
  });

  test("a link through render is an anchor, not a button", () => {
    const html = renderToStaticMarkup(
      <Button render={<a href="https://example.com/docs" />}>Docs</Button>,
    );
    expect(html).toContain("<a ");
    expect(html).toContain('href="https://example.com/docs"');
    expect(html).not.toContain("<button");
  });

  test("a destructive button carries the confirm flag, and can opt out", () => {
    expect(renderToStaticMarkup(<Button variant="destructive">Delete</Button>)).toContain(
      "data-agent-confirm",
    );
    expect(
      renderToStaticMarkup(
        <Button variant="destructive" agentConfirm={false}>
          Delete
        </Button>,
      ),
    ).not.toContain("data-agent-confirm");
    expect(renderToStaticMarkup(<Button>Save</Button>)).not.toContain("data-agent-confirm");
  });

  test("a result-state button renders its idle label inside a polite live region", () => {
    const html = renderToStaticMarkup(
      <Button loadingText="Saving" onClick={() => undefined}>
        Save
      </Button>,
    );
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain("Save");
    expect(html).not.toContain("Saving");
  });

  test("a controlled loading state is busy and disabled for assistive technology", () => {
    const html = renderToStaticMarkup(<Button state="loading">Save</Button>);
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain('aria-disabled="true"');
  });

  test("a Button needs no feedback provider", () => {
    expect(() => renderToStaticMarkup(<Button ripple>Save</Button>)).not.toThrow();
  });

  test("a group is a labeled group; separator and text are self-contained", () => {
    const html = renderToStaticMarkup(
      <ButtonGroup aria-label="Actions" orientation="vertical">
        <ButtonGroupText>Total</ButtonGroupText>
        <ButtonGroupSeparator />
        <Button>Go</Button>
      </ButtonGroup>,
    );
    expect(html).toContain('role="group"');
    expect(html).toContain('aria-label="Actions"');
    expect(html).toContain('data-orientation="vertical"');
    expect(html).toContain('role="separator"');
    expect(buttonGroupVariants({ orientation: "horizontal" })).not.toBe(
      buttonGroupVariants({ orientation: "vertical" }),
    );
  });

  test("group corners and borders are logical", () => {
    for (const orientation of ["horizontal", "vertical"] as const) {
      const classes = buttonGroupVariants({ orientation });
      expect(classes).not.toMatch(/rounded-[lr]\b|border-[lr]\b|rounded-t[lr]/);
      expect(classes).toContain("[popover]");
    }
  });
});

describe("FloatButton", () => {
  test("it is fixed to a logical corner, bottom end by default, with the control radius", () => {
    const html = renderToStaticMarkup(
      <FloatButton aria-label="Add">
        <span>+</span>
      </FloatButton>,
    );
    expect(html).toContain("fixed");
    expect(html).toContain("end-(--ok-float-offset)");
    expect(html).toContain("rounded-[var(--ok-radius-self,var(--ok-radius-control))]");
    expect(html).not.toContain("rounded-(--ok-radius-full)");
    expect(html).toContain("shadow-lg");
    expect(html).toContain("size-(--ok-control-2xl)");
  });

  test("round is the only way to a full circle", () => {
    const html = renderToStaticMarkup(<FloatButton round aria-label="Add" />);
    expect(html).toContain("rounded-(--ok-radius-full)");
  });

  test("anchor, position and elevation change where and how it sits", () => {
    const inside = renderToStaticMarkup(
      <FloatButton anchor="container" position="top-start" elevation="none" aria-label="Add" />,
    );
    expect(inside).toContain("absolute");
    expect(inside).not.toContain("fixed");
    expect(inside).toContain("top-(--ok-float-offset)");
    expect(inside).toContain("start-(--ok-float-offset)");
    expect(inside).toContain("shadow-none");
    const center = renderToStaticMarkup(<FloatButton position="bottom-center" aria-label="Add" />);
    expect(center).toContain("start-1/2");
    expect(center).toContain("-translate-x-1/2");
    expect(center).toContain("rtl:translate-x-1/2");
  });

  test("offset sets the custom property, as pixels for a number", () => {
    expect(renderToStaticMarkup(<FloatButton offset={32} aria-label="Add" />)).toContain(
      "--ok-float-offset:32px",
    );
    expect(renderToStaticMarkup(<FloatButton offset="2rem" aria-label="Add" />)).toContain(
      "--ok-float-offset:2rem",
    );
  });

  test("a hidden one is marked, so it can fade out and leave the tab order", () => {
    const html = renderToStaticMarkup(<FloatButton visible={false} aria-label="Add" />);
    expect(html).toContain('data-hidden="true"');
    expect(html).toContain("data-[hidden=true]:invisible");
    expect(renderToStaticMarkup(<FloatButton aria-label="Add" />)).not.toContain("data-hidden");
  });

  test("bottom positions clear the safe area of a phone", () => {
    expect(renderToStaticMarkup(<FloatButton aria-label="Add" />)).toContain(
      "env(safe-area-inset-bottom)",
    );
  });

  test("a group is the one that is placed; the buttons in it take no position", () => {
    const html = renderToStaticMarkup(
      <FloatButtonGroup aria-label="Actions" position="bottom-start">
        <FloatButton aria-label="One" />
        <FloatButton aria-label="Two" />
      </FloatButtonGroup>,
    );
    expect(html).toContain('role="group"');
    expect(html).toContain('data-slot="float-button-group"');
    expect(html).toContain("start-(--ok-float-offset)");
    expect(html.match(/fixed/g)?.length).toBe(1);
  });

  test("a group grows away from its edge, or where direction says", () => {
    const up = renderToStaticMarkup(<FloatButtonGroup aria-label="A" />);
    expect(up).toContain("flex-col-reverse");
    const down = renderToStaticMarkup(<FloatButtonGroup aria-label="A" position="top-end" />);
    expect(down).toContain("flex-col");
    expect(down).not.toContain("flex-col-reverse");
    const along = renderToStaticMarkup(<FloatButtonGroup aria-label="A" direction="end" />);
    expect(along).toContain("flex-row");
  });
});

describe("FloatButtonMenu", () => {
  const menu = (open?: boolean) =>
    renderToStaticMarkup(
      <FloatButtonMenu aria-label="Create" defaultOpen={open}>
        <FloatButtonMenuTrigger aria-label="Create" />
        <FloatButtonMenuContent>
          <FloatButtonMenuItem aria-label="Note" />
        </FloatButtonMenuContent>
      </FloatButtonMenu>,
    );

  test("closed, the trigger is collapsed and the items are not in the page", () => {
    const html = menu();
    expect(html).toContain('data-slot="float-button-menu"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).not.toContain("aria-controls");
    expect(html).not.toContain('aria-label="Note"');
    expect(html.match(/fixed/g)?.length).toBe(1);
  });

  test("open, the trigger is expanded and points at the items", () => {
    const html = menu(true);
    expect(html).toContain('aria-expanded="true"');
    expect(html).toContain("aria-controls=");
    expect(html).toContain('aria-label="Note"');
    expect(html).toContain("data-open");
  });

  test("the trigger is a button with a name, not a menu role", () => {
    const html = menu();
    expect(html).not.toContain('role="menu');
    expect(html).not.toContain("aria-haspopup");
  });

  test("a menu part outside a menu says so", () => {
    expect(() => renderToStaticMarkup(<FloatButtonMenuItem aria-label="x" />)).toThrow(
      "FloatButtonMenu",
    );
  });
});
