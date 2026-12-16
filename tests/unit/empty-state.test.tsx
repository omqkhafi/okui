// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToString } from "react-dom/server";

import {
  EmptyState,
  EmptyStateAction,
  EmptyStateActions,
  EmptyStateDescription,
  EmptyStateMedia,
  EmptyStateTitle,
  emptyStateVariants,
  type EmptyStatePreset,
} from "../../registry/okui/components/empty-state";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";
import { luminance, type Oklch } from "./helpers/color";
import { root } from "./helpers/files";
import { findPhysical } from "./helpers/physical";

const source = readFileSync(join(root, "registry/okui/components/empty-state.tsx"), "utf8");
const theme = readFileSync(join(root, "registry/okui/styles/theme-neutral.css"), "utf8");
const server = (element: React.ReactElement) => renderToString(element).replace(/<!-- -->/g, "");
const attr = (html: string, name: string) => new RegExp(`${name}="([^"]*)"`).exec(html)?.[1];
const rootTag = (html: string) => /<div[^>]*data-slot="empty-state"[^>]*>/.exec(html)![0];
const slotTag = (html: string, slot: string) =>
  new RegExp(`<[a-z0-9]+[^>]*data-slot="${slot}"[^>]*>`).exec(html)?.[0];

const PRESETS: EmptyStatePreset[] = [
  "no-results",
  "no-data",
  "error",
  "offline",
  "no-access",
  "first-use",
];
const KEYS = {
  "no-results": "NoResults",
  "no-data": "NoData",
  error: "Error",
  offline: "Offline",
  "no-access": "NoAccess",
  "first-use": "FirstUse",
} as const;
const textOf = (messages: typeof en, preset: EmptyStatePreset, part: "Title" | "Description") =>
  messages[`emptyState${KEYS[preset]}${part}` as keyof typeof en] as string;

describe("EmptyState on the server", () => {
  test("is a div with its slot, look, size and layout, and every part has a slot", () => {
    const html = server(
      <EmptyState>
        <EmptyStateMedia />
        <EmptyStateTitle>T</EmptyStateTitle>
        <EmptyStateDescription>D</EmptyStateDescription>
        <EmptyStateActions>
          <EmptyStateAction>Go</EmptyStateAction>
        </EmptyStateActions>
      </EmptyState>,
    );
    const tag = rootTag(html);
    expect(attr(tag, "data-variant")).toBe("bare");
    expect(attr(tag, "data-size")).toBe("md");
    expect(attr(tag, "data-align")).toBe("center");
    expect(attr(tag, "data-orientation")).toBe("vertical");
    for (const slot of [
      "empty-state-media",
      "empty-state-title",
      "empty-state-description",
      "empty-state-actions",
    ]) {
      expect(html).toContain(`data-slot="${slot}"`);
    }
  });

  test("a preset with no children renders its icon, title and description in English", () => {
    for (const preset of PRESETS) {
      const html = server(<EmptyState preset={preset} />);
      expect(html).toContain(textOf(en, preset, "Title"));
      expect(html).toContain(textOf(en, preset, "Description"));
      expect(html).toContain("<svg");
      expect(attr(rootTag(html), "data-preset")).toBe(preset);
    }
  });

  test("on an Arabic page the preset is in Arabic", () => {
    for (const preset of PRESETS) {
      const html = server(
        <MessagesProvider lang="ar">
          <EmptyState preset={preset} />
        </MessagesProvider>,
      );
      expect(html).toContain(textOf(ar, preset, "Title"));
      expect(html).toContain(textOf(ar, preset, "Description"));
      expect(textOf(ar, preset, "Title")).toMatch(/\p{Script=Arabic}/u);
    }
  });

  test("every preset has a title and a description in both languages, and they differ", () => {
    const titles = new Set<string>();
    for (const preset of PRESETS) {
      for (const messages of [en, ar]) {
        expect(textOf(messages, preset, "Title").length).toBeGreaterThan(3);
        expect(textOf(messages, preset, "Description").length).toBeGreaterThan(8);
      }
      titles.add(textOf(en, preset, "Title"));
    }
    expect(titles.size).toBe(PRESETS.length);
  });

  test("with children, the children are the parts, and a part with none takes the preset's", () => {
    const html = server(
      <EmptyState preset="no-data">
        <EmptyStateMedia />
        <EmptyStateTitle>My own title</EmptyStateTitle>
        <EmptyStateDescription />
      </EmptyState>,
    );
    expect(html).toContain("My own title");
    expect(html).not.toContain(en.emptyStateNoDataTitle);
    expect(html).toContain(en.emptyStateNoDataDescription);
  });

  test("with no preset and no text, a part renders nothing, and the media is an open folder", () => {
    const html = server(
      <EmptyState>
        <EmptyStateMedia />
        <EmptyStateTitle />
        <EmptyStateDescription />
      </EmptyState>,
    );
    expect(html).toContain('data-slot="empty-state-media"');
    expect(html).toContain("<svg");
    expect(html).not.toContain('data-slot="empty-state-title"');
    expect(html).not.toContain('data-slot="empty-state-description"');
  });

  test("the title is an h3, a level of titleAs, or a level of its own, or a div", () => {
    const title = (html: string) => slotTag(html, "empty-state-title")!;
    expect(title(server(<EmptyState preset="no-data" />))).toMatch(/^<h3/);
    expect(title(server(<EmptyState preset="no-data" titleAs="h2" />))).toMatch(/^<h2/);
    expect(title(server(<EmptyState preset="no-data" titleAs="div" />))).toMatch(/^<div/);
    expect(
      title(
        server(
          <EmptyState titleAs="h2">
            <EmptyStateTitle as="h4">T</EmptyStateTitle>
          </EmptyState>,
        ),
      ),
    ).toMatch(/^<h4/);
  });

  test("the media is hidden from assistive technology unless it is asked not to be", () => {
    expect(slotTag(server(<EmptyState preset="no-data" />), "empty-state-media")).toContain(
      'aria-hidden="true"',
    );
    const informative = server(
      <EmptyState>
        <EmptyStateMedia aria-hidden={false} role="img" aria-label="An empty box" />
      </EmptyState>,
    );
    expect(slotTag(informative, "empty-state-media")).toContain('aria-hidden="false"');
  });

  test("shape is on the media, and a media with no shape has no box", () => {
    const shape = (value: "square" | "circle" | "none") =>
      slotTag(
        server(
          <EmptyState>
            <EmptyStateMedia shape={value} />
          </EmptyState>,
        ),
        "empty-state-media",
      )!;
    expect(attr(shape("square"), "data-shape")).toBe("square");
    expect(attr(shape("circle"), "data-shape")).toBe("circle");
    expect(shape("none")).not.toContain("bg-(--ok-empty-state-media-bg)");
    expect(shape("circle")).toContain("rounded-(--ok-radius-full)");
    expect(shape("square")).toContain("rounded-(--ok-radius-surface)");
  });

  test("actions is the row of actions under the text", () => {
    const html = server(
      <EmptyState preset="no-data" actions={<EmptyStateAction>Create</EmptyStateAction>} />,
    );
    expect(html).toContain('data-slot="empty-state-actions"');
    expect(html.indexOf("empty-state-description")).toBeLessThan(
      html.indexOf("empty-state-actions"),
    );
    expect(html).toContain("Create");
  });

  test("an action is a Button, sized to the state, and a destructive one asks to be confirmed", () => {
    const html = (size: "sm" | "md" | "lg") =>
      server(<EmptyState size={size} actions={<EmptyStateAction>Go</EmptyStateAction>} />);
    expect(html("sm")).toContain("h-(--ok-control-sm)");
    expect(html("md")).toContain("h-(--ok-control-md)");
    expect(html("lg")).toContain("h-(--ok-control-lg)");
    const destructive = server(
      <EmptyState actions={<EmptyStateAction variant="destructive">Delete</EmptyStateAction>} />,
    );
    expect(destructive).toContain("data-agent-confirm");
    const link = server(
      <EmptyState
        actions={<EmptyStateAction render={<a href="#guide" />}>Guide</EmptyStateAction>}
      />,
    );
    expect(link).toMatch(/<a [^>]*href="#guide"/);
  });

  test("an action can be passed its own size", () => {
    const html = server(
      <EmptyState size="lg" actions={<EmptyStateAction size="xs">Go</EmptyStateAction>} />,
    );
    expect(html).toContain("h-(--ok-control-xs)");
  });

  test("a part used outside an EmptyState says so", () => {
    expect(() => server(<EmptyStateTitle>T</EmptyStateTitle>)).toThrow(/inside an EmptyState/);
  });

  test("the server renders the content visible: the entrance is not in the markup", () => {
    const html = server(<EmptyState preset="no-results" />);
    expect(html).not.toMatch(/opacity:\s*0/);
    expect(html).toContain("opacity:1");
  });

  test("animated=false renders plain elements", () => {
    const html = server(<EmptyState preset="no-data" animated={false} />);
    expect(html).toContain(en.emptyStateNoDataTitle);
    // The icon carries its own styles; nothing else does.
    expect(html.replace(/<svg[\s\S]*?<\/svg>/g, "")).not.toContain("style=");
  });
});

describe("EmptyState announcements", () => {
  const roleOf = (props: React.ComponentProps<typeof EmptyState>) =>
    attr(rootTag(server(<EmptyState {...props} />)), "role");

  test("a search that found nothing, a failed load and a lost connection are status", () => {
    expect(roleOf({ preset: "no-results" })).toBe("status");
    expect(roleOf({ preset: "error" })).toBe("status");
    expect(roleOf({ preset: "offline" })).toBe("status");
  });

  test("what was already there says nothing", () => {
    expect(roleOf({ preset: "no-data" })).toBeUndefined();
    expect(roleOf({ preset: "no-access" })).toBeUndefined();
    expect(roleOf({ preset: "first-use" })).toBeUndefined();
    expect(roleOf({})).toBeUndefined();
  });

  test("live changes it", () => {
    expect(roleOf({ preset: "no-results", live: "off" })).toBeUndefined();
    expect(roleOf({ preset: "no-data", live: "polite" })).toBe("status");
    expect(roleOf({ preset: "error", live: "assertive" })).toBe("alert");
    expect(roleOf({ preset: "no-data", live: "polite", role: "region" })).toBe("region");
  });

  test("the root keeps its name and id", () => {
    const html = server(<EmptyState preset="no-data" aria-label="Files" id="empty-files" />);
    expect(attr(rootTag(html), "aria-label")).toBe("Files");
    expect(attr(rootTag(html), "id")).toBe("empty-files");
  });
});

describe("EmptyState layout", () => {
  test("every look, size, direction and alignment is a class of the variants", () => {
    for (const variant of ["bare", "outline", "dashed", "soft"] as const) {
      expect(emptyStateVariants({ variant })).toBeTruthy();
    }
    expect(emptyStateVariants({ variant: "dashed" })).toContain("border-dashed");
    expect(emptyStateVariants({ variant: "outline" })).not.toContain("border-dashed");
    expect(emptyStateVariants({ variant: "soft" })).toContain("bg-(--ok-fill-1)");
    expect(emptyStateVariants({ size: "sm" })).toContain(
      "[--ok-empty-state-media:var(--ok-control-xl)]",
    );
    expect(emptyStateVariants({ size: "lg" })).toContain(
      "[--ok-empty-state-media:calc(var(--ok-control-2xl)*4/3)]",
    );
    expect(emptyStateVariants({ fill: true })).toContain("h-full");
    expect(emptyStateVariants({ fill: false })).not.toContain("h-full");
    expect(emptyStateVariants({ align: "start" })).toContain("items-start");
    expect(emptyStateVariants({ align: "center" })).toContain("items-center");
    expect(emptyStateVariants({ orientation: "horizontal" })).toContain("grid-cols-");
  });

  test("a horizontal state is always at the start", () => {
    const html = server(<EmptyState preset="no-data" orientation="horizontal" align="center" />);
    expect(attr(rootTag(html), "data-align")).toBe("start");
    expect(attr(rootTag(html), "data-orientation")).toBe("horizontal");
    expect(emptyStateVariants({ orientation: "horizontal", align: "center" })).not.toContain(
      "items-center",
    );
  });

  test("className is merged last", () => {
    const html = server(<EmptyState preset="no-data" className="w-3xl" />);
    expect(attr(rootTag(html), "class")!.split(" ").at(-1)).toBe("w-3xl");
  });
});

describe("EmptyState source", () => {
  test("starts with the license line and has no physical direction", () => {
    expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0")).toBe(true);
    expect(findPhysical(source, "empty-state.tsx")).toEqual([]);
  });

  test("never writes left or right, even in a comment", () => {
    expect(source).not.toMatch(/\b(left|right)\b/i);
  });

  test("every radius is a token of the theme", () => {
    const radii = source.match(/rounded[\w-]*(\([^)\s]*\)|\[[^\]\s]*\])?/g) ?? [];
    expect(new Set(radii)).toEqual(
      new Set([
        "rounded-(--ok-radius-surface-lg)",
        "rounded-(--ok-radius-surface)",
        "rounded-(--ok-radius-full)",
      ]),
    );
  });

  test("colors come from the theme, never a fixed one", () => {
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(source).not.toMatch(/\b(rgb|hsl|oklch)\(/);
    expect(source).not.toMatch(
      /\b(bg|text|border)-(red|green|blue|amber|yellow|orange|gray|slate|zinc)-/,
    );
  });

  test("class names are written out, never built in a template", () => {
    expect(source).not.toMatch(/(?:bg|text|border|col|row|size|mt|mb)-\$\{/);
  });

  test("the text comes from the messages table, not from the component", () => {
    for (const text of Object.values(en).filter((value) => typeof value === "string")) {
      if (text.length < 8) continue;
      expect(source).not.toContain(`"${text}"`);
    }
    expect(source).toContain("emptyStateNoResultsTitle");
  });

  test("it imports only what the registry allows", () => {
    const imports = [...source.matchAll(/from "([^"]+)"/g)].map((match) => match[1]);
    for (const from of imports) {
      expect(from).toMatch(
        /^(react|class-variance-authority|motion\/react(-m)?|@\/lib\/utils|@\/(lib|components|hooks)\/okui\/[a-z-]+|@\/lib\/okui\/icons\/[a-z0-9-]+)$/,
      );
    }
  });

  test("it never states a danger itself: the Button does", () => {
    expect(source).not.toContain("data-agent-confirm=");
  });

  test("the motion respects reduced motion", () => {
    expect(source).toContain("useReducedMotion");
    expect(source).toContain('reducedMotion="user"');
  });
});

// The contrast of the text, the edge and the icon in every look, from the generated theme. A
// surface that is a mix of a token and the page is computed in the space the browser mixes in (OKLab).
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

describe("EmptyState contrast, in light and dark", () => {
  test("the surface of soft is the share the test mixes", () => {
    expect(source).toContain("bg-(--ok-fill-1)");
    expect(source).toContain("[--ok-empty-state-edge:var(--border-strong,var(--border))]");
  });

  for (const [name, t] of [
    ["light", light],
    ["dark", dark],
  ] as const) {
    const page = parse(t["background"]!);
    // `--ok-fill-1` is the text color at 5% over what is behind it.
    const soft = mix(t["foreground"]!, 0.05, t["background"]!);

    test(`${name}: on the page the title is 4.5:1, the reason 4.5:1, the edge 3:1`, () => {
      expect(ratio(parse(t["foreground"]!), page)).toBeGreaterThanOrEqual(4.5);
      expect(ratio(parse(t["muted-foreground"]!), page)).toBeGreaterThanOrEqual(4.5);
      expect(ratio(parse(t["border-strong"]!), page)).toBeGreaterThanOrEqual(3);
    });

    test(`${name}: on the soft surface the title and the reason are 4.5:1`, () => {
      expect(ratio(parse(t["foreground"]!), soft)).toBeGreaterThanOrEqual(4.5);
      expect(ratio(parse(t["muted-foreground"]!), soft)).toBeGreaterThanOrEqual(4.5);
    });

    test(`${name}: the icon is 3:1 on its box, on the page and on the soft surface`, () => {
      // The box is muted on bare, outline and dashed, and the page color on soft.
      expect(ratio(parse(t["muted-foreground"]!), parse(t["muted"]!))).toBeGreaterThanOrEqual(4.5);
      expect(ratio(parse(t["muted-foreground"]!), page)).toBeGreaterThanOrEqual(3);
    });
  }
});
