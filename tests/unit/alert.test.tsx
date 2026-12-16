// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToString } from "react-dom/server";

import {
  Alert,
  AlertAction,
  AlertActions,
  AlertClose,
  AlertDescription,
  AlertIcon,
  AlertTitle,
  alertVariants,
  type AlertTone,
} from "../../registry/okui/components/alert";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";
import { TONE } from "../../registry/okui/lib/tone";
import { luminance, type Oklch } from "./helpers/color";
import { root } from "./helpers/files";
import { findPhysical } from "./helpers/physical";

const source = readFileSync(join(root, "registry/okui/components/alert.tsx"), "utf8");
const theme = readFileSync(join(root, "registry/okui/styles/theme-neutral.css"), "utf8");
const server = (element: React.ReactElement) => renderToString(element).replace(/<!-- -->/g, "");
const attr = (html: string, name: string) => new RegExp(`${name}="([^"]*)"`).exec(html)?.[1];
const alertTag = (html: string) => /<div[^>]*data-slot="alert"[^>]*>/.exec(html)![0];
const classesOf = (tag: string) => attr(tag, "class")!.replaceAll("&amp;", "&").split(" ");

const TONES: AlertTone[] = ["neutral", "info", "success", "warning", "destructive"];

const basic = (props: React.ComponentProps<typeof Alert> = {}) => (
  <Alert {...props}>
    <AlertTitle>Card expires soon</AlertTitle>
    <AlertDescription>Update your payment method.</AlertDescription>
  </Alert>
);

describe("Alert on the server", () => {
  test("is a div with its slot, tone, variant and size, and every part has a slot", () => {
    const html = server(
      <Alert tone="info">
        <AlertTitle>T</AlertTitle>
        <AlertDescription>D</AlertDescription>
        <AlertActions>
          <AlertAction>Go</AlertAction>
        </AlertActions>
      </Alert>,
    );
    const tag = alertTag(html);
    expect(attr(tag, "data-tone")).toBe("info");
    expect(attr(tag, "data-variant")).toBe("soft");
    expect(attr(tag, "data-size")).toBe("default");
    for (const slot of ["alert-icon", "alert-title", "alert-description", "alert-actions"]) {
      expect(html).toContain(`data-slot="${slot}"`);
    }
  });

  test("the default tone is neutral and the default look is soft", () => {
    const tag = alertTag(server(basic()));
    expect(attr(tag, "data-tone")).toBe("neutral");
    expect(attr(tag, "data-variant")).toBe("soft");
  });

  test("destructive is role=alert and every other tone is role=status", () => {
    for (const tone of TONES) {
      const role = attr(alertTag(server(basic({ tone }))), "role");
      expect(role).toBe(tone === "destructive" ? "alert" : "status");
    }
  });

  test("live changes the role, and off has none", () => {
    expect(attr(alertTag(server(basic({ tone: "warning", live: "assertive" }))), "role")).toBe(
      "alert",
    );
    expect(attr(alertTag(server(basic({ tone: "destructive", live: "polite" }))), "role")).toBe(
      "status",
    );
    expect(alertTag(server(basic({ live: "off" })))).not.toContain("role=");
  });

  test("a role of your own wins over live", () => {
    expect(attr(alertTag(server(basic({ role: "note" }))), "role")).toBe("note");
  });

  test("the tone is said before the text, and neutral says nothing", () => {
    expect(server(basic({ tone: "warning" }))).toContain('<span class="sr-only">Warning:</span>');
    expect(server(basic({ tone: "destructive" }))).toContain("Error:");
    expect(server(basic())).not.toContain("sr-only");
    expect(server(basic({ tone: "info", toneLabel: false }))).not.toContain("sr-only");
    expect(server(basic({ tone: "info", toneLabel: "Note" }))).toContain("Note:");
  });

  test("the tone is said in Arabic in an Arabic page", () => {
    const html = server(
      <MessagesProvider lang="ar">
        {basic({ tone: "warning", dismissible: true })}
      </MessagesProvider>,
    );
    expect(html).toContain(`${ar.alertWarning}:`);
    expect(html).toContain(`aria-label="${ar.alertClose}"`);
  });

  test("the icon is hidden from assistive technology and each tone has its own", () => {
    const icons = TONES.map((tone) => {
      const html = server(basic({ tone }));
      const box = /<span[^>]*data-slot="alert-icon"[^>]*>/.exec(html)![0];
      expect(box).toContain('aria-hidden="true"');
      return /<svg[\s\S]*?<\/svg>/.exec(html)![0];
    });
    expect(new Set(icons).size).toBe(TONES.length);
  });

  test("icon={false} has no icon, and a node of your own replaces the default", () => {
    expect(server(basic({ icon: false }))).not.toContain('data-slot="alert-icon"');
    const html = server(basic({ icon: <b data-testid="mine">!</b> }));
    expect(html).toContain('data-testid="mine"');
    expect(html).not.toContain("<svg");
  });

  test("iconAlign is a data attribute the icon reads", () => {
    expect(attr(alertTag(server(basic({ iconAlign: "center" }))), "data-icon-align")).toBe(
      "center",
    );
    expect(attr(alertTag(server(basic())), "data-icon-align")).toBe("start");
  });

  test("a plain alert has no close button and no wrapper", () => {
    const html = server(basic());
    expect(html).not.toContain("Dismiss alert");
    expect(html).not.toContain('data-slot="alert-frame"');
  });

  test("dismissible adds a named close button inside an animated frame", () => {
    const html = server(basic({ dismissible: true }));
    expect(html).toContain('data-slot="alert-frame"');
    const button = /<button[^>]*aria-label="Dismiss alert"[^>]*>/.exec(html)![0];
    expect(button).toContain(`aria-label="${en.alertClose}"`);
    expect(button).toContain('type="button"');
  });

  test("closeLabel names the close button", () => {
    const html = server(basic({ dismissible: true, closeLabel: "Dismiss: Card expires soon" }));
    expect(html).toContain('aria-label="Dismiss: Card expires soon"');
  });

  test("an alert that is not open is not in the page, in either mode", () => {
    expect(server(basic({ defaultOpen: false }))).toBe("");
    expect(server(basic({ open: false }))).toBe("");
    expect(server(basic({ dismissible: true, defaultOpen: false }))).toBe("");
    expect(server(basic({ open: true }))).toContain('data-slot="alert"');
  });

  test("a close button inside the alert is named from the messages", () => {
    const html = server(
      <Alert>
        <AlertDescription>D</AlertDescription>
        <AlertClose />
        <AlertClose>Dismiss</AlertClose>
      </Alert>,
    );
    expect(html).toContain(`aria-label="${en.alertClose}"`);
    expect(html).toContain(">Dismiss</span></button>");
  });

  test("a title is a div, or a heading with as", () => {
    expect(
      server(
        <Alert>
          <AlertTitle>T</AlertTitle>
        </Alert>,
      ),
    ).toMatch(/<div[^>]*data-slot="alert-title"/);
    expect(
      server(
        <Alert>
          <AlertTitle as="h3">T</AlertTitle>
        </Alert>,
      ),
    ).toMatch(/<h3[^>]*data-slot="alert-title"/);
  });

  test("actions below sit in the text column, and at the end they sit in the third", () => {
    const below = server(
      <Alert>
        <AlertActions>x</AlertActions>
      </Alert>,
    );
    const end = server(
      <Alert>
        <AlertActions placement="end">x</AlertActions>
      </Alert>,
    );
    expect(classesOf(/<div[^>]*data-slot="alert-actions"[^>]*>/.exec(below)![0])).toContain(
      "col-start-2",
    );
    expect(classesOf(/<div[^>]*data-slot="alert-actions"[^>]*>/.exec(end)![0])).toContain(
      "col-start-3",
    );
  });

  test("a vertical row is a column", () => {
    const html = server(
      <Alert>
        <AlertActions orientation="vertical">x</AlertActions>
      </Alert>,
    );
    const tag = /<div[^>]*data-slot="alert-actions"[^>]*>/.exec(html)![0];
    expect(classesOf(tag)).toContain("flex-col");
    expect(attr(tag, "data-orientation")).toBe("vertical");
  });

  test("an action is a small secondary Button, and a destructive one asks a person", () => {
    const html = server(
      <Alert>
        <AlertAction>Update</AlertAction>
        <AlertAction variant="destructive">Delete</AlertAction>
      </Alert>,
    );
    const buttons = html.match(/<button[^>]*data-slot="button"[^>]*>/g)!;
    expect(attr(buttons[0]!, "data-variant")).toBe("secondary");
    expect(attr(buttons[0]!, "data-size")).toBe("sm");
    expect(buttons[0]).not.toContain("data-agent-confirm");
    expect(buttons[1]).toContain(`data-agent-confirm="${en.confirmByPerson}"`);
  });

  test("an action can be a link", () => {
    const html = server(
      <Alert>
        <AlertAction render={<a href="https://example.com/billing" />}>Billing</AlertAction>
      </Alert>,
    );
    expect(html).toMatch(/<a[^>]*href="https:\/\/example.com\/billing"[^>]*data-slot="button"/);
  });

  test("a part outside an alert says so", () => {
    expect(() => server(<AlertIcon />)).toThrow("inside an Alert");
  });

  test("the sizes set their own tokens", () => {
    expect(alertVariants({ size: "sm" })).toContain("[--ok-alert-px:var(--ok-space-inset-sm)]");
    expect(alertVariants({ size: "default" })).toContain(
      "[--ok-alert-px:var(--ok-space-inset-md)]",
    );
    expect(alertVariants({ size: "lg" })).toContain("[--ok-alert-px:var(--ok-space-inset-lg)]");
    // Every size reads tokens of the system, never a length of its own.
    for (const size of ["sm", "default", "lg"] as const) {
      expect(alertVariants({ size })).not.toMatch(/--ok-alert-[a-z]+:[\d.]/);
    }
  });

  test("rendering twice gives the same markup, so a rerender is not a new element", () => {
    const element = basic({ tone: "destructive", dismissible: true });
    expect(server(element)).toBe(server(element));
  });
});

describe("Alert messages", () => {
  test("every message is in both languages, and the Arabic is Arabic", () => {
    for (const key of [
      "alertClose",
      "alertInfo",
      "alertSuccess",
      "alertWarning",
      "alertDestructive",
    ] as const) {
      expect(en[key]).toMatch(/\p{Script=Latin}/u);
      expect(ar[key]).toMatch(/\p{Script=Arabic}/u);
    }
  });
});

describe("Alert source", () => {
  test("starts with the licence line and uses no physical class", () => {
    expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0")).toBe(true);
    expect(findPhysical(source, "alert.tsx")).toEqual([]);
  });

  test("never writes left or right, even in a comment", () => {
    expect(source).not.toMatch(/\b(left|right)\b/i);
  });

  test("every radius is a token of the theme, and the alert is a surface", () => {
    const radii = source.match(/rounded[\w-]*(\([^)\s]*\)|\[[^\]\s]*\])?/g) ?? [];
    expect(radii).toEqual(["rounded-(--ok-radius-surface)"]);
  });

  test("the fill of each tone is the status recipe, flat: no border, no shadow, no mixed color", () => {
    for (const tone of TONES) {
      const soft = alertVariants({ tone, variant: "soft" });
      const solid = alertVariants({ tone, variant: "solid" });
      for (const part of TONE[tone].wash.split(" ")) expect(soft).toContain(part);
      for (const part of TONE[tone].solid.split(" ")) expect(solid).toContain(part);
      for (const classes of [soft, solid]) {
        expect(classes).not.toMatch(/(^|\s)(border|shadow)(-|\s|$)/);
        expect(classes).not.toContain("color-mix");
      }
    }
    expect(source).not.toMatch(/color-mix|--ok-alert-(wash|tone|on|edge)/);
    expect(source).not.toMatch(/"outline"/);
  });

  test("colors come from the theme, never a fixed one", () => {
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(source).not.toMatch(/\b(rgb|hsl|oklch)\(/);
    expect(source).not.toMatch(
      /\b(bg|text|border)-(red|green|blue|amber|yellow|orange|gray|slate|zinc)-/,
    );
  });

  test("class names are written out, never built in a template", () => {
    expect(source).not.toMatch(/(?:bg|text|border|col|row)-\$\{/);
  });

  test("the text comes from the messages table, not from the component", () => {
    for (const text of Object.values(en).filter((value) => typeof value === "string")) {
      if (text.length < 5) continue;
      expect(source).not.toContain(`"${text}"`);
    }
    expect(source).toContain("messages.alertClose");
  });

  test("it imports only what the registry allows", () => {
    const imports = [...source.matchAll(/from "([^"]+)"/g)].map((match) => match[1]);
    for (const from of imports) {
      expect(from).toMatch(
        /^(react|class-variance-authority|motion\/react(-m)?|@\/lib\/utils|@\/(lib|components|hooks)\/okui\/[a-z-]+|@\/lib\/okui\/icons\/[a-z0-9-]+)$/,
      );
    }
  });

  test("it has no data attribute that states a danger without asking: the Button does", () => {
    expect(source).not.toContain("data-agent-confirm=");
  });
});

// The contrast of every tone in both fills, from the generated theme. A fill that is a share of the
// text color over the page (`--ok-fill-1`) is computed in the space the browser mixes in (OKLab).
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

// What each tone reads: the status color and the color on it, or the text colors for neutral.
const PAIRS = (t: Record<string, string>): Record<AlertTone, { tone: string; on: string }> => ({
  neutral: { tone: t["foreground"]!, on: t["background"]! },
  info: { tone: t["info"]!, on: t["info-foreground"]! },
  success: { tone: t["success"]!, on: t["success-foreground"]! },
  warning: { tone: t["warning"]!, on: t["warning-foreground"]! },
  destructive: { tone: t["danger"]!, on: t["danger-foreground"]! },
});

describe("Alert contrast, in light and dark", () => {
  for (const [name, t] of [
    ["light", light],
    ["dark", dark],
  ] as const) {
    for (const tone of TONES) {
      const pair = PAIRS(t)[tone];
      // `--ok-fill-1`: 5% of the text color over the page.
      const wash = mix(t["foreground"]!, 0.05, t["background"]!);

      test(`${name} ${tone}, soft: text 4.5:1, description 4.5:1, icon 3:1`, () => {
        expect(ratio(parse(t["foreground"]!), wash)).toBeGreaterThanOrEqual(4.5);
        expect(ratio(parse(t["muted-foreground"]!), wash)).toBeGreaterThanOrEqual(4.5);
        expect(ratio(parse(pair.tone), wash)).toBeGreaterThanOrEqual(3);
      });

      test(`${name} ${tone}, solid: the text and the icon on the fill are 4.5:1`, () => {
        expect(ratio(parse(pair.on), parse(pair.tone))).toBeGreaterThanOrEqual(4.5);
      });
    }
  }
});
