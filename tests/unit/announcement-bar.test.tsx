// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import * as React from "react";
import { renderToString } from "react-dom/server";

import { ACCENT_NAMES, BASE_NAMES } from "../../app/_lib/palettes";
import { generateTheme } from "../../app/_lib/theme-gen";
import { contrastRatio, parseOklchString, type Oklch } from "../../app/_lib/color";
import {
  AnnouncementBar,
  AnnouncementBarCountdown,
  AnnouncementBarMessage,
  isDismissed,
  type AnnouncementTone,
  type AnnouncementVariant,
} from "../../registry/okui/components/announcement-bar";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";
import { root } from "./helpers/files";

// Without the icon module paths: a path such as `icons/arrow-left` names a drawing, not a side.
const source = readFileSync(
  join(root, "registry/okui/components/announcement-bar.tsx"),
  "utf8",
).replace(/@\/lib\/okui\/icons\/[\w-]+/g, "");
const server = (element: React.ReactElement) => renderToString(element).replace(/<!-- -->/g, "");
const attr = (html: string, name: string) => new RegExp(`${name}="([^"]*)"`).exec(html)?.[1];
const bar = (html: string) => /<[a-z]+[^>]*data-slot="announcement-bar"[^>]*>/.exec(html)![0];

const one = [{ id: "a", message: "Version 4 is out.", action: { label: "Read", href: "/blog" } }];
const three = [
  { id: "a", message: "First" },
  { id: "b", message: "Second" },
  { id: "c", message: "Third" },
];

describe("AnnouncementBar on the server", () => {
  test("is a named region with its tone, variant, size and edge as data", () => {
    const html = server(<AnnouncementBar messages={one} tone="info" variant="solid" size="lg" />);
    const tag = bar(html);
    expect(attr(tag, "role")).toBe("region");
    expect(attr(tag, "aria-label")).toBe(en.announcementRegion);
    expect(attr(tag, "data-tone")).toBe("info");
    expect(attr(tag, "data-variant")).toBe("solid");
    expect(attr(tag, "data-size")).toBe("lg");
    expect(attr(tag, "data-edge")).toBe("top");
    expect(attr(tag, "data-position")).toBe("static");
  });

  test("a single announcement is a polite live region and not a carousel", () => {
    const html = server(<AnnouncementBar messages={one} />);
    expect(html).toContain('data-slot="announcement-bar-live"');
    expect(html).toContain('aria-live="polite"');
    expect(html).not.toContain("aria-roledescription");
    expect(html).not.toContain('data-slot="carousel"');
  });

  test("several announcements rotate on the carousel, each slide named by its place", () => {
    const html = server(<AnnouncementBar messages={three} />);
    expect(html).toContain('data-slot="announcement-bar"');
    expect(html).toContain(`aria-roledescription="${en.carouselRole}"`);
    for (const label of ["1 of 3", "2 of 3", "3 of 3"])
      expect(html).toContain(`aria-label="${label}"`);
    expect(attr(bar(html), "role")).toBe("region");
  });

  test("controls add Previous, Next and a toggle named by what they do, and only with several", () => {
    const many = server(<AnnouncementBar messages={three} controls />);
    expect(many).toContain(`aria-label="${en.announcementPrevious}"`);
    expect(many).toContain(`aria-label="${en.announcementNext}"`);
    expect(many).toContain('data-slot="announcement-bar-timer"');
    expect(attr(bar(many), "data-controls")).toBe("");
    const single = server(<AnnouncementBar messages={one} controls />);
    expect(single).not.toContain(en.announcementPrevious);
    expect(single).not.toContain('data-controls=""');
  });

  test("the close button has an accessible name and can be taken away or renamed", () => {
    expect(server(<AnnouncementBar messages={one} />)).toContain(
      `aria-label="${en.announcementClose}"`,
    );
    expect(server(<AnnouncementBar messages={one} dismissible={false} />)).not.toContain(
      en.announcementClose,
    );
    expect(server(<AnnouncementBar messages={one} closeLabel="Hide" />)).toContain(
      'aria-label="Hide"',
    );
  });

  test("a label of your own names the region", () => {
    expect(
      attr(bar(server(<AnnouncementBar messages={one} label="Site news" />)), "aria-label"),
    ).toBe("Site news");
  });

  test("says its name in Arabic and English, from the page's language", () => {
    const html = (lang: string) =>
      server(
        <MessagesProvider lang={lang}>
          <AnnouncementBar messages={one} />
        </MessagesProvider>,
      );
    expect(html("ar")).toContain(`aria-label="${ar.announcementRegion}"`);
    expect(html("ar")).toContain(`aria-label="${ar.announcementClose}"`);
    expect(html("en")).toContain(`aria-label="${en.announcementRegion}"`);
  });

  test("a status tone says its name before the text, a neutral one does not", () => {
    const warned = server(<AnnouncementBar messages={one} tone="warning" />);
    expect(warned).toContain(`>${en.announcementWarning}:</span>`);
    expect(server(<AnnouncementBar messages={one} />)).not.toContain(":</span>");
  });

  test("a status tone has the icon of its meaning, and `icon={false}` removes it", () => {
    expect(server(<AnnouncementBar messages={one} tone="info" />)).toContain(
      'data-slot="announcement-bar-icon"',
    );
    expect(server(<AnnouncementBar messages={one} />)).not.toContain(
      'data-slot="announcement-bar-icon"',
    );
    expect(server(<AnnouncementBar messages={one} tone="info" icon={false} />)).not.toContain(
      'data-slot="announcement-bar-icon"',
    );
  });

  test("the action is a link made by Button with an href, and a button without one", () => {
    const link = server(<AnnouncementBar messages={one} />);
    expect(link).toMatch(/<a[^>]*href="\/blog"[^>]*data-slot="button"/);
    const button = server(
      <AnnouncementBar messages={[{ id: "b", message: "Hi", action: { label: "Go" } }]} />,
    );
    expect(button).toMatch(/<button[^>]*>[\s\S]*?Go/);
    expect(button).not.toMatch(/<a [^>]*>[\s\S]*?Go/);
  });

  test("a string badge is a Badge, and any other node is shown as it is", () => {
    const html = server(
      <AnnouncementBar
        messages={[
          { id: "a", message: "Hi", badge: "New" },
          { id: "b", message: "Hello", badge: <b data-own="">Mine</b> },
        ]}
      />,
    );
    expect(html).toContain('data-slot="announcement-bar-badge"');
    expect(html).toContain('<b data-own="">Mine</b>');
  });

  test("children are the announcements for a layout of your own", () => {
    const html = server(
      <AnnouncementBar tone="success">
        <AnnouncementBarMessage badge="Live">Join us.</AnnouncementBarMessage>
      </AnnouncementBar>,
    );
    expect(html).toContain("Join us.");
    expect(html).toContain('data-slot="announcement-bar-message"');
  });

  test("position and edge are data, and a fixed bar holds a space for its height", () => {
    const fixed = server(<AnnouncementBar messages={one} position="fixed" edge="bottom" />);
    expect(attr(bar(fixed), "data-position")).toBe("fixed");
    expect(attr(bar(fixed), "data-edge")).toBe("bottom");
    expect(fixed).toContain('data-slot="announcement-bar-space"');
    expect(attr(bar(fixed), "class")).toContain("fixed");
    const sticky = server(<AnnouncementBar messages={one} position="sticky" />);
    expect(sticky).toContain("sticky");
    expect(sticky).not.toContain('data-slot="announcement-bar-space"');
  });

  test("`inset` makes it a card", () => {
    expect(bar(server(<AnnouncementBar messages={one} inset />))).toContain('data-inset=""');
    expect(bar(server(<AnnouncementBar messages={one} />))).not.toContain('data-inset=""');
  });

  test("renders nothing when it starts closed or is controlled closed", () => {
    expect(server(<AnnouncementBar messages={one} defaultOpen={false} />)).toBe("");
    expect(server(<AnnouncementBar messages={one} open={false} storageKey="k" />)).toBe("");
  });
});

describe("remembering a dismissal", () => {
  const NOW = 1_000_000;
  const saved = (version: string, at: number) => JSON.stringify({ v: version, t: at });

  test("a dismissal of the same version holds, and another version is a new announcement", () => {
    expect(isDismissed(saved("1", NOW - 10), "1", undefined, NOW)).toBe(true);
    expect(isDismissed(saved("1", NOW - 10), "2", undefined, NOW)).toBe(false);
    expect(isDismissed(saved("", NOW - 10), "", undefined, NOW)).toBe(true);
  });

  test("nothing stored, or something that is not ours, does not hide the bar", () => {
    expect(isDismissed(null, "1", undefined, NOW)).toBe(false);
    expect(isDismissed("", "1", undefined, NOW)).toBe(false);
    expect(isDismissed("{not json", "1", undefined, NOW)).toBe(false);
    expect(isDismissed("1", "1", undefined, NOW)).toBe(false);
    expect(isDismissed("null", "1", undefined, NOW)).toBe(false);
  });

  test("a dismissal is forgotten after `rememberFor`", () => {
    expect(isDismissed(saved("1", NOW - 999), "1", 1000, NOW)).toBe(true);
    expect(isDismissed(saved("1", NOW - 1000), "1", 1000, NOW)).toBe(false);
  });

  // The script is the same test in plain text, run before the first paint. It must give the answers
  // `isDismissed` gives.
  test("the inline script that hides a dismissed bar gives the same answers", () => {
    const html = server(
      <AnnouncementBar
        messages={one}
        storageKey="site-news"
        version="7"
        rememberFor={5000}
        nonce="abc"
      />,
    );
    const script = /<script[^>]*>([\s\S]*?)<\/script>/.exec(html);
    expect(script).not.toBeNull();
    expect(html).toContain('nonce="abc"');
    const code = script![1]!.replaceAll("&quot;", '"').replaceAll("&#x27;", "'");
    expect(code).toContain('["site-news","7",5000]');

    const run = (raw: string | null) => {
      const flags: string[] = [];
      const frame = {
        hasAttribute: (name: string) => name === "data-announcement-frame",
        setAttribute: (name: string) => flags.push(name),
      };
      const storage = { getItem: () => raw };
      new Function("localStorage", "document", "Date", code)(
        storage,
        { currentScript: { previousElementSibling: frame } },
        { now: () => 1_000_000 },
      );
      return flags.includes("data-dismissed");
    };
    const cases: (string | null)[] = [
      null,
      "{not json",
      "null",
      saved("7", 999_000),
      saved("8", 999_000),
      saved("7", 990_000),
      saved("7", 995_000),
    ];
    for (const raw of cases) expect(run(raw)).toBe(isDismissed(raw, "7", 5000, 1_000_000));
  });

  test("the script only touches the frame right before it, and carries no markup that could end it", () => {
    const html = server(<AnnouncementBar messages={one} storageKey="</script><b>" />);
    expect(html.match(/<\/script>/g)).toHaveLength(1);
    expect(source).toContain('hasAttribute("data-announcement-frame")');
    expect(source).toContain("previousElementSibling");
  });

  test("comes after the frame, and only for an uncontrolled bar with a key", () => {
    const html = server(<AnnouncementBar messages={one} storageKey="k" />);
    expect(html.indexOf("data-announcement-frame")).toBeLessThan(html.indexOf("<script"));
    expect(server(<AnnouncementBar messages={one} />)).not.toContain("<script");
    expect(server(<AnnouncementBar messages={one} storageKey="k" open />)).not.toContain("<script");
  });
});

describe("AnnouncementBarCountdown", () => {
  test("is a timer that is not a live region and shows dashes until it has mounted", () => {
    const html = server(<AnnouncementBarCountdown to="2099-01-01T00:00:00Z" label="Ends in" />);
    expect(html).toContain('role="timer"');
    expect(html).toContain('aria-live="off"');
    expect(html).toContain("––:––:––");
    expect(html).toContain("Ends in");
  });

  test("keeps its digits in reading order", () => {
    expect(server(<AnnouncementBarCountdown to={Date.now() + 1e9} />)).toContain('dir="ltr"');
  });

  test("renders nothing for a date that is not one", () => {
    expect(server(<AnnouncementBarCountdown to="not a date" />)).toBe("");
  });

  test("an announcement with a countdown shows it", () => {
    const html = server(
      <AnnouncementBar
        messages={[
          { id: "s", message: "Sale", countdown: { to: "2099-01-01T00:00:00Z", label: "Ends in" } },
        ]}
      />,
    );
    expect(html).toContain('data-slot="announcement-bar-countdown"');
  });
});

describe("messages", () => {
  test("every text the bar shows is in both languages", () => {
    for (const key of [
      "announcementRegion",
      "announcementClose",
      "announcementPrevious",
      "announcementNext",
      "announcementPause",
      "announcementPlay",
      "announcementInfo",
      "announcementSuccess",
      "announcementWarning",
      "announcementDestructive",
    ] as const) {
      expect(en[key]).toBeString();
      expect(ar[key]).toMatch(/\p{Script=Arabic}/u);
    }
  });
});

describe("colors", () => {
  // `soft` mixes 8% of the tone into the page, in oklab, as the class does.
  const mix = (tone: Oklch, page: Oklch, share: number): Oklch => {
    const lab = ({ l, c, h }: Oklch) => ({
      l,
      a: c * Math.cos((h * Math.PI) / 180),
      b: c * Math.sin((h * Math.PI) / 180),
    });
    const [t, p] = [lab(tone), lab(page)];
    const m = {
      l: p.l + (t.l - p.l) * share,
      a: p.a + (t.a - p.a) * share,
      b: p.b + (t.b - p.b) * share,
    };
    return { l: m.l, c: Math.hypot(m.a, m.b), h: (Math.atan2(m.b, m.a) * 180) / Math.PI };
  };

  const tones: Record<AnnouncementTone, [string, string]> = {
    neutral: ["foreground", "background"],
    info: ["info", "info-foreground"],
    success: ["success", "success-foreground"],
    warning: ["warning", "warning-foreground"],
    destructive: ["danger", "danger-foreground"],
  };
  const variants: AnnouncementVariant[] = ["soft", "solid"];

  test("text is 4.5:1 and the icon is 3:1, in every tone and fill, light and dark", () => {
    const themes = [...BASE_NAMES.map((name) => ({ kind: "palette", name }) as const)].flatMap(
      (base) =>
        [undefined, ...ACCENT_NAMES.slice(0, 2)].map((accent) =>
          generateTheme({
            base,
            accent: accent ? { kind: "palette", name: accent } : { kind: "base" },
          }),
        ),
    );
    for (const theme of themes) {
      for (const mode of [theme.light, theme.dark]) {
        const color = (token: string) => parseOklchString(mode[token]!)!;
        const page = color("background");
        for (const [tone, [toneToken, onToken]] of Object.entries(tones)) {
          const toneColor = color(toneToken);
          const on = color(onToken);
          for (const variant of variants) {
            // `--ok-fill-1` is 5% of the text color over the page; a solid fill is the tone.
            const surface = variant === "soft" ? mix(color("foreground"), page, 0.05) : toneColor;
            // Text: the text color on the wash, the paired color on a fill. A neutral
            // fill is the text color with the page color on it, which is the same pair.
            const text =
              variant === "solid" ? (tone === "neutral" ? page : on) : color("foreground");
            const icon = variant === "solid" ? text : toneColor;
            expect(contrastRatio(text, surface)).toBeGreaterThanOrEqual(4.5);
            expect(contrastRatio(icon, surface)).toBeGreaterThanOrEqual(3);
          }
        }
      }
    }
  });
});

describe("source", () => {
  test("begins with the license line and uses no physical side, even in a comment", () => {
    expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0")).toBe(true);
    expect(source).not.toMatch(/\b(left|right)\b/i);
  });

  test("every radius comes from a theme token and no color is written out", () => {
    for (const match of source.matchAll(/rounded-(?!none)[^\s"'`]*/g)) {
      expect(match[0]).toMatch(/^rounded-\(--ok-radius-[a-z0-9-]+\)$/);
    }
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(source).not.toMatch(/\b(?:rgb|hsl)a?\(/);
  });

  test("the bar is flat and takes its fills from the status recipe", () => {
    expect(source).toContain('from "@/lib/okui/tone"');
    expect(source).not.toMatch(/color-mix|--ok-ab-|--ok-announcement-bar-(tone|on|edge|fg|muted)/);
    expect(source).not.toMatch(/"outline"/);
    // No class draws an edge: `border`, `data-inset:border`, `border-b`, `border-(--x)`.
    expect(source).not.toMatch(/(?:^|[\s"'`:])border(?:-[\w(-]+)?(?=[\s"'`])/m);
  });

  test("class names are written out in full, never built from a template", () => {
    for (const match of source.matchAll(/className=\{?`([^`]*)`/g)) {
      expect(match[1]).not.toContain("${");
    }
    expect(source).not.toMatch(/`[^`]*\$\{[^}]*\}[^`]*(?:bg-|text-|border-|ps-|pe-)[^`]*`/);
  });

  test("no English is written in the component: text comes from the messages", () => {
    const strings = [...source.matchAll(/aria-label="([^"]+)"/g)].map((m) => m[1]);
    expect(strings).toEqual([]);
  });

  test("buttons and links are made by Button", () => {
    expect(source).not.toMatch(/<button\b/);
    expect(source).not.toMatch(/<a\b[^>]*>\s*\{action/);
  });

  test("it reads the carousel of the UI SDK and installs no other library of behavior", () => {
    expect(source).toContain('from "@ui-sdk/react/carousel"');
    expect(source).not.toMatch(/@radix-ui|@base-ui/);
  });
});
