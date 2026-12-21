// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToString } from "react-dom/server";

import { MorphSelect } from "../../registry/okui/components/morph-select";
import { ar, en } from "../../registry/okui/lib/messages";
import { root } from "./helpers/files";

const source = readFileSync(join(root, "registry/okui/components/morph-select.tsx"), "utf8");
const strip = (text: string) => text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const server = (element: React.ReactElement) => renderToString(element).replace(/<!-- -->/g, "");

const items = [
  {
    label: "Open",
    options: [
      { value: "todo", label: "Todo" },
      { value: "doing", label: "Doing" },
    ],
  },
  { type: "separator" as const },
  { label: "Closed", options: [{ value: "done", label: "Done", meta: "3" }] },
];

const field = (props: Record<string, unknown> = {}) => (
  <MorphSelect label="Status" items={items} {...props} />
);

describe("Morph Select on the server", () => {
  test("is a Select: a combobox in a field box, named by its label", () => {
    const html = server(field());
    expect(html).toContain('data-slot="select-field"');
    expect(html).toContain('role="combobox"');
    expect(html).toContain('aria-haspopup="listbox"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toMatch(/data-slot="select-label"[^>]*>Status</);
    expect(html).toMatch(/aria-labelledby="([^"]+)-label"/);
  });

  test("hideLabel keeps the label for assistive technology", () => {
    expect(server(field({ hideLabel: true }))).toMatch(
      /class="[^"]*sr-only"[^>]*data-slot="select-label"/,
    );
    expect(server(field())).not.toMatch(/class="[^"]*sr-only"[^>]*data-slot="select-label"/);
  });

  test("shows the localized placeholder, or the label of the chosen option", () => {
    expect(server(field())).toContain(en.selectPlaceholder);
    expect(server(field({ placeholder: "Pick one" }))).toContain("Pick one");
    const chosen = server(field({ defaultValue: "doing" }));
    expect(chosen).toContain("Doing");
    expect(chosen).not.toContain('data-placeholder=""');
  });

  test("renders the same markup twice, which is what hydration needs", () => {
    expect(server(field({ defaultValue: "todo" }))).toBe(server(field({ defaultValue: "todo" })));
  });

  test("a form gets the value under its name, and required is on the select", () => {
    const html = server(field({ name: "status", defaultValue: "done", required: true }));
    expect(html).toContain('name="status"');
    expect(html).toMatch(/name="status"[^>]*>done<\/textarea>/);
    expect(html).toContain('aria-required="true"');
  });

  test("the width is 15rem, the container with fullWidth, and the label with fit", () => {
    expect(server(field())).toContain("w-60");
    const full = server(field({ fullWidth: true }));
    expect(full).not.toContain("w-60");
    expect(full).toContain("w-full");
    expect(server(field({ fit: true }))).toContain("max-w-xs");
  });

  test("the size sets the field's height", () => {
    expect(server(field({ size: "lg" }))).toContain("h-(--ok-control-lg)");
    expect(server(field({ size: "xs" }))).toContain("h-(--ok-control-xs)");
  });

  test("invalid and read only are marked on the field", () => {
    expect(server(field({ invalid: true }))).toContain('aria-invalid="true"');
    expect(server(field({ readOnly: true }))).toContain('aria-readonly="true"');
  });

  test("a polite line is there for the choice to be said", () => {
    const html = server(field());
    expect(html).toContain('role="status"');
    expect(html).toContain('aria-live="polite"');
  });
});

describe("Morph Select source", () => {
  const code = strip(source);

  test("keeps to logical sides, shipped strings and OKUI icons", () => {
    expect(code).not.toMatch(
      /\b(ml|mr|pl|pr)-\d|text-left|text-right|rounded-[lr]\b|border-[lr]\b/,
    );
    // Not even a comment says a physical side.
    expect(source).not.toMatch(/\b(left|right)\b/i);
    expect(source).not.toContain("components/ui/");
    expect(source).toMatch(/^\/\/ SPDX-License-Identifier: Apache-2\.0/);
    expect(source).toContain("@/lib/okui/icons/");
    expect(source).not.toMatch(/@radix-ui|@base-ui/);
  });

  test("every corner comes from the radius tokens, and none is a fixed length", () => {
    expect(code).not.toMatch(/rounded-\[|border-radius:\s*\d|--ok-morph-select-r:\s*\d/);
    expect(code).not.toMatch(/\brounded-(sm|md|lg|xl|2xl|3xl|full)\b/);
    expect(code).toContain("rounded-(--ok-morph-select-r)");
    // The surface is the overlay's radius open and the field's while it grows or folds.
    expect(code).toContain("[--ok-morph-select-r:var(--ok-radius-surface)]");
    expect(code).toContain("[--ok-morph-select-r:var(--ok-radius-control)]");
    // The rows and the gliding bar round by what is left of the list's corner.
    expect(code).toContain("rounded-inner");
  });

  test("the surface is the overlay level, whatever the trigger's variant", () => {
    for (const name of ["bg-(--ok-surface-float)", "shadow-lg", "ok-edge-contrast"]) {
      expect(code).toContain(name);
    }
    expect(code).not.toMatch(/depth|inset-shadow-lit|group-data-\[variant|data-variant|POPUP_LOOK/);
    expect(code).not.toContain("border-(--ok-edge-overlay)");
    expect(code).not.toContain("color-mix(");
    // A bare trigger starts the header with no padding, said by a class and not by an attribute.
    expect(code).toContain("BARE_HEAD");
  });

  test("a chosen row is marked by a check and a deeper fill, never an inverted block", () => {
    expect(code).toContain("data-deeper:bg-(--ok-fill-3)");
    expect(code).toContain("bg-(--ok-fill-2)");
    expect(code).not.toMatch(/data-(selected|highlighted):bg-(foreground|primary|accent)\b/);
  });

  test("the header and the rows are sized from the control and row ladders", () => {
    expect(code).toContain("controlSize(step)");
    expect(code).toContain("--ok-morph-select-head:var(--ok-control-md)");
    for (const rung of ["xs", "sm", "md", "lg", "xl", "2xl"]) {
      expect(code).toContain(`--ok-morph-select-pad:var(--ok-control-${rung}-px)`);
    }
    expect(code).not.toMatch(/text-xs"|text-sm"|text-base"|text-lg"/);
  });

  test("declares its tokens as --ok-morph-select-*", () => {
    expect(source.indexOf("--ok-morph-select-pad")).toBeGreaterThan(-1);
    expect(code).not.toMatch(/--m-[a-z]|--morph-/);
  });

  test("takes every string from the messages", () => {
    for (const key of [
      "morphSelectChosen",
      "search",
      "noResults",
      "selectPlaceholder",
      "loading",
    ]) {
      expect(source).toContain(`messages.${key}`);
    }
  });

  test("the morph is on the popup's own markers, so reduced motion makes it a jump", () => {
    // The surface moves over the duration tokens, which are 1ms under reduced motion, and the roll
    // is a motion animation that follows the user's setting.
    expect(code).toContain("duration-(--ok-dur-modal)");
    expect(code).toContain('reducedMotion="user"');
    expect(code).toContain("data-starting-style");
    expect(code).toContain("data-ending-style");
    // The clip takes physical insets, so the inline pair swaps in an RTL page.
    expect(code).toContain("rtl:[clip-path:");
  });

  test("grows from the trigger without moving the page: the popup is placed over it", () => {
    expect(code).toContain("sideOffset={-anchorHeight}");
    expect(code).toContain("--anchor-height");
    expect(code).toContain("--anchor-width");
  });

  test("keeps the select's own behavior: the controller, virtual focus and the search filter", () => {
    expect(code).toContain("virtualFocus");
    expect(code).toContain("createSelectController");
    expect(code).toContain("searchFilter");
  });

  test("builds on Select and does not copy its parts", () => {
    expect(source).toContain('from "@/components/okui/select"');
    expect(code).not.toMatch(/createContext<SelectState/);
  });
});

describe("Morph Select messages", () => {
  test("both languages say the choice, with the label", () => {
    expect(en.morphSelectChosen).toContain("{label}");
    expect(ar.morphSelectChosen).toContain("{label}");
    expect(ar.morphSelectChosen).toMatch(/[\u0600-\u06FF]/);
  });
});
