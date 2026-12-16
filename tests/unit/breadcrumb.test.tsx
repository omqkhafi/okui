// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbText,
  breadcrumbRange,
  breadcrumbRel,
  type BreadcrumbItemData,
} from "../../registry/okui/components/breadcrumb";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";
import { HomeIcon } from "@/lib/okui/icons/home";

// Without the icon module paths: a path such as `icons/arrow-left` names a drawing, not a side.
const source = readFileSync("registry/okui/components/breadcrumb.tsx", "utf8").replace(
  /@\/lib\/okui\/icons\/[\w-]+/g,
  "",
);

const path: BreadcrumbItemData[] = [
  { label: "Home", href: "/" },
  { label: "Docs", href: "/docs" },
  { label: "Guides", href: "/docs/guides" },
  { label: "Billing" },
];
const deep: BreadcrumbItemData[] = Array.from({ length: 8 }, (_, index) => ({
  label: `Step ${index}`,
  href: `/s/${index}`,
}));

const html = (props: Partial<React.ComponentProps<typeof Breadcrumb>> = {}) =>
  renderToStaticMarkup(<Breadcrumb items={path} {...props} />);
const arabic = (props: Partial<React.ComponentProps<typeof Breadcrumb>> = {}) =>
  renderToStaticMarkup(
    <MessagesProvider lang="ar">
      <Breadcrumb items={path} {...props} />
    </MessagesProvider>,
  );
const count = (out: string, pattern: RegExp) => out.match(pattern)?.length ?? 0;

describe("Breadcrumb", () => {
  test("is a navigation landmark with an ordered list, named in the language of the page", () => {
    const out = html();
    expect(out).toMatch(/^<nav[^>]*aria-label="Breadcrumb"/);
    expect(out).toContain("<ol");
    expect(count(out, /<li\b/g)).toBeGreaterThan(path.length);
    expect(arabic()).toContain(`aria-label="${ar.breadcrumbLabel}"`);
    expect(ar.breadcrumbLabel).toBe("مسار التنقل");
    expect(en.breadcrumbLabel).toBe("Breadcrumb");
    expect(html({ "aria-label": "Where you are" })).toContain('aria-label="Where you are"');
  });

  test("the last step is the current page: marked, and never a link, even with an href", () => {
    const out = html({ items: [...path.slice(0, -1), { label: "Billing", href: "/billing" }] });
    expect(count(out, /aria-current="page"/g)).toBe(1);
    expect(out).toMatch(/<span[^>]*aria-current="page"[^>]*>[^<]*Billing/);
    expect(out).not.toContain('href="/billing"');
    // The other steps are links.
    expect(count(out, /<a\b/g)).toBe(3);
  });

  test("a step with an href is a link, one with only onClick a button, one with neither text", () => {
    const out = html({
      items: [
        { label: "Link", href: "/a" },
        { label: "Button", onClick: () => {} },
        { label: "Section" },
        { label: "Page" },
      ],
    });
    expect(out).toMatch(/<a[^>]*href="\/a"/);
    expect(out).toMatch(/<button[^>]*>[^<]*(<[^>]*>)*[^<]*Button/);
    expect(out).toMatch(/data-slot="breadcrumb-text-step"[^>]*>Section/);
    expect(count(out, /aria-current="page"/g)).toBe(1);
  });

  test("separators sit between steps, in a presentational li, hidden from assistive technology", () => {
    const out = html();
    expect(count(out, /data-slot="breadcrumb-separator"/g)).toBe(path.length - 1);
    expect(out).toMatch(
      /<li[^>]*role="presentation"[^>]*aria-hidden="true"[^>]*data-slot="breadcrumb-separator"/,
    );
    // The chevron is a direction icon, which the Icon turns in a right-to-left page.
    expect(out).toContain('data-ok-mirror="true"');
  });

  test("the separator can be a slash, a dot, or anything of your own, and one part can differ", () => {
    expect(html({ separator: "slash" })).toContain("<span>/</span>");
    expect(html({ separator: "slash" })).not.toContain("data-ok-mirror");
    expect(html({ separator: "dot" })).toContain("rounded-(--ok-radius-full) bg-current");
    expect(html({ separator: <b>~</b> })).toContain("<b>~</b>");
    const out = renderToStaticMarkup(
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/">Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator>|</BreadcrumbSeparator>
          <BreadcrumbItem>
            <BreadcrumbPage>Page</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>,
    );
    expect(out).toContain(">|</li>");
  });

  test("the parts compose, and need the root", () => {
    const out = renderToStaticMarkup(
      <Breadcrumb aria-label="Mine">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink render={<a href="#x" />}>X</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbText>Section</BreadcrumbText>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Now</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>,
    );
    expect(out).toContain('aria-label="Mine"');
    expect(out).toMatch(/<a[^>]*href="#x"/);
    expect(count(out, /aria-current="page"/g)).toBe(1);
    expect(() => renderToStaticMarkup(<BreadcrumbPage>Alone</BreadcrumbPage>)).toThrow(
      "BreadcrumbPage must be used inside a Breadcrumb.",
    );
  });

  test("an icon goes before the label and is hidden from screen readers", () => {
    const out = html({ items: [{ label: "Home", href: "/", icon: HomeIcon }, { label: "Now" }] });
    expect(out).toMatch(/<svg[^>]*aria-hidden="true"[^>]*>.*<\/svg>Home/s);
  });

  test("renders every size, variant, shape and tone, and the options reach the markup", () => {
    for (const size of ["sm", "md", "lg"] as const) {
      expect(html({ size })).toContain(
        `data-size="${{ sm: "sm", md: "default", lg: "xl" }[size]}"`,
      );
    }
    expect(html({ variant: "soft" })).toContain('data-variant="ghost"');
    expect(html({ variant: "outline" })).toContain('data-variant="secondary"');
    expect(html()).toContain('data-variant="link"');
    expect(html({ shape: "pill" })).toContain("rounded-(--ok-radius-full)");
    expect(html({ tone: "primary" })).toContain("text-primary");
    expect(html({ tone: "muted" })).toContain("text-muted-foreground");
    // The page you are on has a stronger look than the links in every variant.
    expect(html({ variant: "soft" })).toContain("bg-primary");
    expect(html({ variant: "outline" })).toContain("border-foreground");
  });

  test("wraps or scrolls, and truncates with a width of its own", () => {
    expect(html()).toContain('data-overflow="wrap"');
    expect(html({ overflow: "scroll" })).toContain('data-overflow="scroll"');
    expect(html({ overflow: "scroll" })).toContain("overflow-x-auto");
    expect(html()).toContain('data-truncate="false"');
    const out = html({ truncate: "8rem" });
    expect(out).toContain('data-truncate="true"');
    expect(out).toContain("--ok-breadcrumb-max:8rem");
    expect(out).toContain('data-slot="breadcrumb-text"');
    expect(html({ truncate: true })).not.toContain("--ok-breadcrumb-max:true");
  });

  test("an external address, or a new tab, gets a rel that keeps the other page from reaching back", () => {
    expect(breadcrumbRel("https://example.com/a", undefined, undefined)).toBe(
      "noopener noreferrer",
    );
    expect(breadcrumbRel("//example.com", undefined, undefined)).toBe("noopener noreferrer");
    expect(breadcrumbRel("/docs", "_blank", undefined)).toBe("noopener noreferrer");
    expect(breadcrumbRel("https://example.com", undefined, "nofollow")).toBe(
      "nofollow noopener noreferrer",
    );
    expect(breadcrumbRel("https://example.com", "_blank", "noopener")).toBe("noopener noreferrer");
    expect(breadcrumbRel("/docs", undefined, undefined)).toBeUndefined();
    expect(breadcrumbRel("/docs", undefined, "nofollow")).toBe("nofollow");
    expect(breadcrumbRel("mailto:a@b.c", undefined, undefined)).toBeUndefined();
    const out = html({
      items: [{ label: "Out", href: "https://example.com", target: "_blank" }, { label: "Now" }],
    });
    expect(out).toContain('rel="noopener noreferrer"');
    expect(out).toContain('target="_blank"');
  });

  test("a router link takes the place of the plain one, with the address put on it", () => {
    const Router = (props: React.ComponentProps<"a">) => <a data-router="" {...props} />;
    const out = html({ renderLink: (item) => <Router href={item.href} /> });
    expect(count(out, /data-router=""/g)).toBe(3);
    expect(out).toContain('href="/docs/guides"');
    const own = html({
      items: [{ label: "Home", href: "/h", render: <Router data-own="" /> }, { label: "Now" }],
    });
    expect(own).toContain('data-own=""');
    expect(own).toContain('href="/h"');
  });

  test("a folded path shows the ends and a button named in the language of the page", () => {
    const out = html({ items: deep, maxItems: 4 });
    expect(out).toContain(`aria-label="${en.breadcrumbShowHidden}"`);
    expect(arabic({ items: deep, maxItems: 4 })).toContain(
      `aria-label="${ar.breadcrumbShowHidden}"`,
    );
    expect(ar.breadcrumbShowHidden).toBe("عرض المسار المخفي");
    expect(out).toContain("Step 0");
    expect(out).toContain("Step 6");
    expect(out).toContain("Step 7");
    expect(out).not.toContain("Step 3");
    expect(count(out, /aria-current="page"/g)).toBe(1);
    // Ellipsis is one step of the list: three kept steps, a gap, three separators.
    expect(count(out, /data-slot="breadcrumb-separator"/g)).toBe(3);
    // A path that fits does not fold.
    expect(html({ items: deep, maxItems: 8 })).not.toContain(en.breadcrumbShowHidden);
    expect(html({ items: deep })).not.toContain(en.breadcrumbShowHidden);
  });

  test("a gap without hidden steps is a mark that a screen reader names", () => {
    const out = renderToStaticMarkup(
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbEllipsis />
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>,
    );
    expect(out).toContain(`aria-label="${en.breadcrumbMore}"`);
    expect(out).toContain('role="img"');
    expect(out).not.toContain("<button");
  });
});

describe("breadcrumbRange", () => {
  const shown = (length: number, options?: Parameters<typeof breadcrumbRange>[1]) =>
    breadcrumbRange(length, options).items;

  test("never folds without maxItems, nor while the path fits", () => {
    expect(shown(5)).toEqual([0, 1, 2, 3, 4]);
    expect(shown(5, { maxItems: 5 })).toEqual([0, 1, 2, 3, 4]);
    expect(shown(3, { maxItems: 8 })).toEqual([0, 1, 2]);
    expect(breadcrumbRange(5, { maxItems: 5 }).hidden).toEqual([]);
  });

  test("folds the middle past maxItems, keeping one step before and two after by default", () => {
    const range = breadcrumbRange(8, { maxItems: 4 });
    expect(range.items).toEqual([0, "ellipsis", 6, 7]);
    expect(range.hidden).toEqual([1, 2, 3, 4, 5]);
  });

  test("keeps the number of steps asked for at each end", () => {
    expect(shown(8, { maxItems: 4, itemsBeforeCollapse: 2, itemsAfterCollapse: 1 })).toEqual([
      0,
      1,
      "ellipsis",
      7,
    ]);
    expect(shown(8, { maxItems: 4, itemsBeforeCollapse: 0, itemsAfterCollapse: 3 })).toEqual([
      "ellipsis",
      5,
      6,
      7,
    ]);
    expect(shown(8, { maxItems: 2, itemsBeforeCollapse: 3, itemsAfterCollapse: 0 })).toEqual([
      0,
      1,
      2,
      "ellipsis",
    ]);
  });

  test("a fold hides at least two steps, since one would take the room of the gap", () => {
    // 6 steps, 1 before and 2 after leaves 3 hidden: folds. 4 steps leaves 1: does not.
    expect(breadcrumbRange(6, { maxItems: 3 }).hidden).toHaveLength(3);
    expect(shown(4, { maxItems: 3 })).toEqual([0, 1, 2, 3]);
    expect(shown(5, { maxItems: 3 })).toEqual([0, "ellipsis", 3, 4]);
    expect(shown(5, { maxItems: 3, itemsBeforeCollapse: 2, itemsAfterCollapse: 2 })).toEqual([
      0, 1, 2, 3, 4,
    ]);
  });

  test("hidden and shown steps together are every step, once, in order", () => {
    for (const length of [0, 1, 2, 5, 9, 20]) {
      for (const maxItems of [1, 3, 5]) {
        const range = breadcrumbRange(length, { maxItems, itemsAfterCollapse: 1 });
        const numbers = range.items.filter((entry): entry is number => entry !== "ellipsis");
        expect([...numbers, ...range.hidden].sort((a, b) => a - b)).toEqual(
          Array.from({ length }, (_, index) => index),
        );
        expect(range.items.filter((entry) => entry === "ellipsis").length).toBe(
          range.hidden.length ? 1 : 0,
        );
      }
    }
  });

  test("ignores numbers that are not counts", () => {
    expect(shown(8, { maxItems: Number.NaN })).toHaveLength(8);
    expect(shown(8, { maxItems: 4, itemsBeforeCollapse: -3, itemsAfterCollapse: 1.9 })).toEqual([
      "ellipsis",
      7,
    ]);
    expect(shown(8, { maxItems: 4, itemsBeforeCollapse: Number.NaN })).toEqual([
      0,
      "ellipsis",
      6,
      7,
    ]);
    expect(shown(0, { maxItems: 4 })).toEqual([]);
  });
});

describe("Breadcrumb source", () => {
  test("starts with the license line and uses logical properties only", () => {
    expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0")).toBe(true);
    expect(source).not.toMatch(/\b(left|right)\b/i);
    expect(source).not.toMatch(/\b(ml|mr|pl|pr)-\d/);
    expect(source).not.toMatch(/text-(left|right)|rounded-[lr]\b|border-[lr]\b/);
  });

  test("takes every corner from a radius token and writes its classes out in full", () => {
    expect(source).not.toMatch(/rounded-(sm|md|lg|xl|2xl|3xl|full)\b/);
    expect(source).not.toMatch(/rounded-\[\d/);
    expect(source).not.toMatch(/className=\{?`/);
    expect(source).not.toMatch(/`[^`]*\$\{[^}]*\}[^`]*(text|bg|border|size|gap|px|py)-/);
  });

  test("has no English of its own in the markup: the text comes from the messages", () => {
    expect(source).toContain("messages.breadcrumbLabel");
    expect(source).toContain("messages.breadcrumbShowHidden");
    expect(source).toContain("messages.breadcrumbMore");
    expect(source).not.toMatch(/aria-label="[A-Za-z]/);
  });

  test("draws its links through Button and its icons through Icon", () => {
    expect(source).toContain('from "@/components/okui/button"');
    expect(source).toContain('from "@/components/okui/icon"');
    expect(source).not.toMatch(/from "lucide-react"/);
  });
});
