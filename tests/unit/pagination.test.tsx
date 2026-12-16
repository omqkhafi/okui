// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import {
  createPaginationController,
  Pagination,
  PaginationGoto,
  PaginationItem,
  PaginationLink,
  PaginationList,
  PaginationNext,
  PaginationPageSize,
  PaginationPrevious,
  PaginationStatus,
  PaginationSummary,
  paginationRange,
} from "../../registry/okui/components/pagination";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";

const source = readFileSync("registry/okui/components/pagination.tsx", "utf8");
const html = (props: Partial<React.ComponentProps<typeof Pagination>> = {}) =>
  renderToStaticMarkup(<Pagination pageCount={10} {...props} />);
const arabic = (props: Partial<React.ComponentProps<typeof Pagination>> = {}) =>
  renderToStaticMarkup(
    <MessagesProvider lang="ar">
      <Pagination pageCount={10} {...props} />
    </MessagesProvider>,
  );
const slots = (out: string, slot: string) =>
  out.match(new RegExp(`data-slot="${slot}"`, "g"))?.length ?? 0;

describe("Pagination", () => {
  test("is a navigation landmark with a list, named in the language of the page", () => {
    const out = html();
    expect(out).toContain('role="navigation"');
    expect(out).toContain('aria-label="Pagination"');
    expect(out).toContain('role="list"');
    expect(arabic()).toContain(`aria-label="${ar.paginationLabel}"`);
    expect(html({ "aria-label": "Orders" })).toContain('aria-label="Orders"');
  });

  test("marks the current page, and names every page", () => {
    const out = html({ defaultPage: 4 });
    expect(out.match(/aria-current="page"/g)).toHaveLength(1);
    expect(out).toMatch(/aria-label="Page 4"[^>]*aria-current="page"/);
    expect(out).toContain('aria-label="Page 1"');
    expect(out).toContain('aria-label="Page 10"');
    expect(arabic({ defaultPage: 4 })).toContain(`aria-label="${ar.paginationPage("4")}"`);
  });

  test("the list is as long on every page, and a gap of one page shows that page", () => {
    const length = (page: number) =>
      slots(html({ pageCount: 30, defaultPage: page }), "pagination-item");
    expect(length(1)).toBe(length(15));
    expect(length(15)).toBe(length(30));
    expect(paginationRange({ page: 3, pageCount: 7, siblings: 1, boundaries: 1 })).not.toContain(
      "ellipsis-start",
    );
  });

  test("siblings and boundaries widen the range", () => {
    const base = slots(html({ pageCount: 30, defaultPage: 15 }), "pagination-link");
    expect(slots(html({ pageCount: 30, defaultPage: 15, siblings: 2 }), "pagination-link")).toBe(
      base + 2,
    );
    expect(slots(html({ pageCount: 30, defaultPage: 15, boundaries: 2 }), "pagination-link")).toBe(
      base + 2,
    );
  });

  test("steps show an icon, text or both, and are named whichever they show", () => {
    const icon = html({ defaultPage: 3 });
    expect(icon).not.toContain(">Previous<");
    expect(icon).toContain('aria-label="Previous page"');
    expect(icon).toContain('aria-label="Next page"');
    const text = html({ defaultPage: 3, steps: "text" });
    expect(text).toContain(">Previous<");
    expect(text).toContain(">Next<");
    expect(text).toContain('aria-label="Previous page"');
    expect(text).not.toContain("<svg");
    const both = html({ defaultPage: 3, steps: "both" });
    expect(both).toContain(">Previous<");
    expect(both).toContain("<svg");
    expect(arabic({ steps: "text" })).toContain(`>${ar.paginationPreviousText}<`);
  });

  test("the arrows are directional icons, so they turn with the page", () => {
    const out = html({ edges: true, defaultPage: 3 });
    expect(out.match(/data-ok-mirror="true"/g)?.length).toBe(4);
  });

  test("edges add First and Last, and a step at its end says it is off and stays focusable", () => {
    expect(html()).not.toContain("pagination-first");
    const first = html({ edges: true, defaultPage: 1 });
    expect(first).toContain('data-slot="pagination-first"');
    expect(first).toContain('data-slot="pagination-last"');
    const previous = first.match(/<button[^>]*data-slot="pagination-previous"[^>]*>/)?.[0] ?? "";
    expect(previous).toContain('aria-disabled="true"');
    expect(previous).not.toContain("tabindex");
    const last = html({ edges: true, defaultPage: 10 });
    expect(last.match(/<button[^>]*data-slot="pagination-next"[^>]*>/)?.[0]).toContain(
      'aria-disabled="true"',
    );
  });

  test("with getHref every page and step is a link to its page, and a step at its end has none", () => {
    const out = html({ defaultPage: 1, getHref: (page) => `/posts?page=${page}` });
    expect(out).toContain('href="/posts?page=3"');
    expect(out).toContain('href="/posts?page=2"');
    expect(out).not.toContain("<button");
    const previous = out.match(/<a[^>]*data-slot="pagination-previous"[^>]*>/)?.[0] ?? "";
    expect(previous).not.toContain("href");
    expect(previous).toContain('aria-disabled="true"');
  });

  test("disabled turns every page and step off", () => {
    const out = html({ disabled: true, defaultPage: 3, getHref: (page) => `#${page}` });
    expect(out).not.toContain("href=");
    expect(out.match(/aria-disabled="true"/g)?.length).toBeGreaterThan(5);
  });

  test("counts pages from a total and a page size, and says which items show", () => {
    const out = html({
      pageCount: undefined,
      total: 245,
      pageSize: 10,
      defaultPage: 3,
      summary: true,
    });
    expect(out).toContain('aria-label="Page 25"');
    expect(out).not.toContain('aria-label="Page 26"');
    expect(out).toContain(en.paginationSummary("21", "30", "245"));
    expect(arabic({ pageCount: undefined, total: 245, defaultPage: 3, summary: true })).toContain(
      ar.paginationSummary("21", "30", "245"),
    );
    expect(arabic({ pageCount: undefined, total: 245, defaultPage: 3, summary: true })).toContain(
      "عرض 21–30 من 245",
    );
  });

  test("the last page of the summary ends at the total, and no items says so", () => {
    expect(html({ pageCount: undefined, total: 245, defaultPage: 25, summary: true })).toContain(
      en.paginationSummary("241", "245", "245"),
    );
    expect(html({ pageCount: undefined, total: 0, summary: true })).toContain(en.paginationNoItems);
  });

  test("the summary needs a total, and shows nothing without one", () => {
    expect(html({ summary: true })).not.toContain("pagination-summary");
  });

  test("a page past the end reads as the last page", () => {
    expect(html({ defaultPage: 99 })).toMatch(/aria-label="Page 10"[^>]*aria-current="page"/);
  });

  test("compact shows the status in place of the pages, and narrow only on a narrow screen", () => {
    const compact = html({ compact: true, defaultPage: 3 });
    expect(compact).toContain("Page 3 of 10");
    expect(slots(compact, "pagination-link")).toBe(0);
    const narrow = html({ compact: "narrow", defaultPage: 3 });
    expect(narrow).toContain("Page 3 of 10");
    expect(slots(narrow, "pagination-link")).toBeGreaterThan(3);
    expect(narrow).toContain("max-sm:hidden");
    expect(narrow).toContain("sm:hidden");
    expect(html()).not.toContain("pagination-status");
    expect(arabic({ compact: true, defaultPage: 3 })).toContain("الصفحة 3 من 10");
  });

  test("a gap that jumps goes to the middle of the pages it hides, and is named by it", () => {
    const out = html({ pageCount: 100, defaultPage: 50, jump: true });
    expect(out).toContain(`aria-label="${en.paginationJump("25")}"`);
    expect(out).toContain(`aria-label="${en.paginationJump("75")}"`);
    expect(html({ pageCount: 100, defaultPage: 50 })).not.toContain("Jump to page");
    expect(out).toContain('aria-hidden="true"');
  });

  test("a gap that does not jump is hidden from screen readers", () => {
    const out = html({ pageCount: 100, defaultPage: 50 });
    expect(out).toMatch(/<span[^>]*data-slot="pagination-ellipsis"[^>]*aria-hidden="true"/);
  });

  test("has a polite live region for the page it arrives on, empty at first", () => {
    expect(html()).toContain('<span role="status" aria-live="polite" class="sr-only"></span>');
  });

  test("looks: variant, the current page's own variant, size, shape and joined", () => {
    const ghost = html({ defaultPage: 2 });
    expect(ghost).toContain("bg-primary");
    const filled = html({ variant: "secondary", currentVariant: "default", defaultPage: 2 });
    expect(filled).toContain("bg-secondary");
    expect(filled).toContain("bg-primary");
    expect(html({ size: "xl" })).toContain("min-w-(--ok-control-xl)");
    expect(html({ shape: "pill" })).toContain("rounded-(--ok-radius-full)");
    expect(html()).not.toContain("rounded-(--ok-radius-full)");
    const joined = html({ joined: true, variant: "secondary" });
    expect(joined).toContain('data-joined=""');
    expect(joined).toContain("[&amp;&gt;li:not(:first-child)&gt;*]:rounded-s-none");
    expect(joined).toContain("[&amp;&gt;li:not(:last-child)&gt;*]:rounded-e-none");
    expect(html()).not.toContain("data-joined");
  });

  test("digits are Western in both languages, and locale asks for others", () => {
    expect(html({ pageCount: 1200, defaultPage: 1000 })).toContain(">1,000<");
    expect(arabic({ pageCount: 1200, defaultPage: 1000 })).toContain(">1,000<");
    const indic = html({ pageCount: 20, defaultPage: 12, locale: "ar-EG" });
    expect(indic).toContain(">١٢<");
    expect(indic).toContain('aria-label="Page ١٢"');
  });

  test("the parts must be inside a Pagination", () => {
    expect(() => renderToStaticMarkup(<PaginationNext />)).toThrow(/inside a Pagination/);
  });

  test("the parts lay out a pagination of your own, and read the root's options", () => {
    const out = renderToStaticMarkup(
      <Pagination pageCount={20} defaultPage={7} variant="secondary" size="lg" steps="both">
        <PaginationList>
          <PaginationItem>
            <PaginationPrevious />
          </PaginationItem>
          <PaginationItem>
            <PaginationStatus />
          </PaginationItem>
          <PaginationItem>
            <PaginationLink page={9} />
          </PaginationItem>
          <PaginationItem>
            <PaginationNext />
          </PaginationItem>
        </PaginationList>
        <PaginationSummary />
      </Pagination>,
    );
    expect(out).toContain("Page 7 of 20");
    expect(out).toContain('aria-label="Page 9"');
    expect(out).toContain("min-w-(--ok-control-lg)");
    expect(out).not.toContain("pagination-summary");
  });

  test("exports the controller and the range of the UI SDK", () => {
    const controller = createPaginationController();
    expect(typeof controller.next).toBe("function");
    expect(paginationRange({ page: 1, pageCount: 3, siblings: 1, boundaries: 1 })).toEqual([
      1, 2, 3,
    ]);
  });
});

describe("the page size select and the page field", () => {
  const withSizes = (props: Partial<React.ComponentProps<typeof Pagination>> = {}) =>
    html({ pageCount: undefined, total: 245, pageSizes: [10, 25], goto: true, ...props });

  test("are named by their labels", () => {
    const out = withSizes();
    expect(out).toContain(en.paginationPageSize);
    expect(out).toContain(`>${en.paginationGoto}</label>`);
    expect(out).toContain(`aria-label="${en.paginationGotoSubmit}"`);
    expect(arabic({ pageCount: undefined, total: 245, goto: true })).toContain(ar.paginationGoto);
  });

  test("the select shows the size in use even when it is not in the list", () => {
    expect(withSizes({ pageSize: 10 })).toContain(">10<");
    expect(withSizes({ pageSize: 15 })).toContain(">15<");
  });

  test("there is none unless it is asked for", () => {
    const plain = html({ pageCount: undefined, total: 245 });
    expect(plain).not.toContain("pagination-page-size");
    expect(plain).not.toContain("pagination-goto");
  });

  test("are off while the pagination is disabled", () => {
    const out = withSizes({ disabled: true });
    expect(out).toMatch(/<input[^>]*disabled/);
    expect(out).toMatch(/<button[^>]*aria-label="Go"[^>]*disabled/);
  });

  test("take the look of a field from fieldVariant and focusRing, and their own props", () => {
    expect(withSizes({ fieldVariant: "soft" })).toContain("bg-(--ok-surface-sunken)");
    expect(withSizes({ focusRing: true })).not.toBe(withSizes());
    const own = renderToStaticMarkup(
      <Pagination pageCount={9} fieldVariant="outline">
        <PaginationGoto variant="soft" />
      </Pagination>,
    );
    expect(own).toContain("bg-(--ok-surface-sunken)");
    const size = renderToStaticMarkup(
      <Pagination total={99} defaultPageSize={20}>
        <PaginationPageSize sizes={[20, 40]} variant="bare" />
      </Pagination>,
    );
    expect(size).toContain(">20<");
  });
});

describe("pagination.tsx", () => {
  test("starts with the licence line, and writes no English of its own", () => {
    expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0\n")).toBe(true);
    expect(source).not.toMatch(/aria-label="[A-Za-z]/);
    expect(source).not.toMatch(/>\s*[A-Z][a-z]+( [a-z]+)*\s*</);
  });

  test("every corner is a radius token, and the colors are theme tokens", () => {
    for (const match of source.matchAll(/rounded(?:-[a-z]+)?-\(([^)]*)\)/g))
      expect(match[1]).toMatch(/^--ok-radius-/);
    expect(source).not.toMatch(/rounded-(sm|md|lg|xl|2xl|3xl|full)\b/);
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b|\b(rgb|hsl|oklch)\(/);
  });

  test("uses the UI SDK pagination, and Button for the look of every control", () => {
    expect(source).toContain('from "@ui-sdk/react/pagination"');
    expect(source).toContain("buttonVariants");
    expect(source).not.toMatch(/@radix-ui|@base-ui/);
  });
});
