// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToString } from "react-dom/server";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "../../registry/okui/components/select";
import { ar, en } from "../../registry/okui/lib/messages";
import { root } from "./helpers/files";

const source = readFileSync(join(root, "registry/okui/components/select.tsx"), "utf8");
const strip = (text: string) => text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const server = (element: React.ReactElement) => renderToString(element).replace(/<!-- -->/g, "");

const roles = (props: Record<string, unknown> = {}, trigger: Record<string, unknown> = {}) => (
  <Select {...props}>
    <SelectTrigger aria-label="Role" {...trigger} />
    <SelectContent>
      <SelectItem value="viewer">Viewer</SelectItem>
      <SelectItem value="editor">Editor</SelectItem>
    </SelectContent>
  </Select>
);

describe("Select on the server", () => {
  test("the trigger is a combobox in a field box, named by its aria-label", () => {
    const html = server(roles());
    expect(html).toContain('data-slot="select-field"');
    expect(html).toContain('role="combobox"');
    expect(html).toContain('aria-label="Role"');
    expect(html).toContain('aria-haspopup="listbox"');
    expect(html).toContain('aria-expanded="false"');
  });

  test("shows the localized placeholder until something is chosen", () => {
    const html = server(roles());
    expect(html).toContain(en.selectPlaceholder);
    expect(html).toContain('data-placeholder=""');
    expect(server(roles({ placeholder: "Pick one" }))).toContain("Pick one");
  });

  test("shows the label of the chosen item, with no isolates that would fail hydration", () => {
    const html = server(
      <Select defaultValue="editor" items={[{ value: "editor", label: "محرر" }]}>
        <SelectTrigger aria-label="الدور" />
      </Select>,
    );
    expect(html).toContain("محرر");
    expect(html).not.toMatch(/[⁦-⁩]/);
    expect(html).not.toContain('data-placeholder=""');
  });

  test("renders the same markup twice, which is what hydration needs", () => {
    expect(server(roles({ defaultValue: "viewer" }))).toBe(
      server(roles({ defaultValue: "viewer" })),
    );
  });

  test("the size chooses the height, and fullWidth fills the container", () => {
    const normal = server(roles());
    expect(normal).toContain("w-60");
    const full = server(roles({ fullWidth: true, size: "lg" }));
    expect(full).not.toContain("w-60");
    expect(full).toContain("w-full");
    expect(full).not.toBe(normal);
  });

  test("invalid marks the field, and a clear button needs clearable and a choice", () => {
    expect(server(roles({ invalid: true }))).toContain('aria-invalid="true"');
    expect(server(roles({ clearable: true }))).not.toContain('data-slot="select-clear"');
    const chosen = server(roles({ clearable: true, defaultValue: "viewer" }));
    expect(chosen).toContain('data-slot="select-clear"');
    expect(chosen).toContain(`aria-label="${en.clearSelection}"`);
    expect(
      server(roles({ clearable: true, defaultValue: "viewer", disabled: true })),
    ).not.toContain('data-slot="select-clear"');
  });

  test("a form gets the value under its name", () => {
    const html = server(roles({ name: "role", defaultValue: "editor" }));
    expect(html).toContain('name="role"');
    expect(html).toMatch(/name="role"[^>]*>editor<\/textarea>/);
  });

  test("a part outside a Select says so", () => {
    expect(() => server(<SelectTrigger aria-label="x" />)).toThrow(/inside a Select/);
  });
});

describe("Select source", () => {
  test("keeps to logical sides, shipped strings and OKUI icons", () => {
    const code = strip(source);
    expect(code).not.toMatch(
      /\b(ml|mr|pl|pr)-\d|text-left|text-right|rounded-[lr]\b|border-[lr]\b/,
    );
    expect(code).not.toContain("components/ui/");
    expect(source).toMatch(/^\/\/ SPDX-License-Identifier: Apache-2\.0/);
    expect(source).toContain("@/lib/okui/icons/");
    expect(source).not.toMatch(/@radix-ui|@base-ui/);
  });

  test("takes every string from the messages", () => {
    for (const key of [
      "selectPlaceholder",
      "noResults",
      "resultsCount",
      "selectAll",
      "clearSelection",
      "selectedMore",
      "selectRemoved",
    ] as const) {
      expect(source).toContain(`messages.${key}`);
    }
  });
});

describe("Select messages", () => {
  test("both languages write every string, and the placeholders match", () => {
    for (const key of [
      "selectPlaceholder",
      "noResults",
      "resultsCount",
      "selectAll",
      "clearSelection",
      "selectedMore",
      "selectRemoved",
    ] as const) {
      expect(en[key].length).toBeGreaterThan(0);
      expect(ar[key].length).toBeGreaterThan(0);
    }
    for (const key of ["resultsCount", "selectedMore"] as const) {
      expect(en[key]).toContain("{n}");
      expect(ar[key]).toContain("{n}");
    }
    expect(en.selectRemoved).toContain("{label}");
    expect(ar.selectRemoved).toContain("{label}");
    expect(ar.selectPlaceholder).toMatch(/[؀-ۿ]/);
  });
});

describe("Select as a combobox", () => {
  const countries = [
    { value: "fr", label: "France" },
    { value: "jp", label: "Japan" },
  ];
  const field = (props: Record<string, unknown> = {}) => (
    <Select combobox items={countries} {...props}>
      <SelectTrigger aria-label="Country" />
      <SelectContent />
    </Select>
  );

  test("the field is a text input in the same box, with the placeholder on the input", () => {
    const html = server(field({ placeholder: "Search" }));
    expect(html).toContain('data-slot="select-field"');
    expect(html).toContain('data-slot="combobox-input"');
    expect(html).toContain('role="combobox"');
    expect(html).toContain('placeholder="Search"');
    expect(html).not.toContain('data-slot="select-trigger"');
  });

  test("a button opens the list and is named from the messages", () => {
    const html = server(field());
    expect(html).toContain('data-slot="combobox-trigger"');
    expect(html).toContain(`aria-label="${en.showOptions}"`);
  });

  test("the input shows the chosen label, and the form gets the value", () => {
    const html = server(field({ defaultValue: "jp", name: "country" }));
    expect(html).toContain('value="Japan"');
    expect(html).toMatch(/name="country"[^>]*>jp<\/textarea>/);
  });

  test("with multiple the choices are chips with a named remove button", () => {
    const html = server(field({ multiple: true, defaultValue: ["fr", "jp"] }));
    expect(html.match(/data-slot="combobox-chip"/g)).toHaveLength(2);
    expect(html).toContain(`aria-label="${en.removeChip.replace("{label}", "France")}"`);
    expect(html).toContain("France");
    expect(html).toContain("Japan");
    expect(html).not.toMatch(/[⁦-⁩]/);
  });

  test("a disabled field has no remove buttons", () => {
    const html = server(field({ multiple: true, defaultValue: ["fr"], disabled: true }));
    expect(html).not.toContain('data-slot="combobox-chip-remove"');
  });

  test("a plain select does not change", () => {
    const html = server(roles());
    expect(html).toContain('data-slot="select-trigger"');
    expect(html).not.toContain("combobox-input");
  });

  test("the messages for creating, removing and showing options are in both languages", () => {
    expect(en.createOption).toContain("{query}");
    expect(ar.createOption).toContain("{query}");
    expect(en.removeChip).toContain("{label}");
    expect(ar.removeChip).toContain("{label}");
    expect(ar.showOptions).toMatch(/[؀-ۿ]/);
    for (const key of ["createOption", "removeChip", "showOptions"]) {
      expect(source).toContain(`messages.${key}`);
    }
  });
});

describe("Select looks", () => {
  test("soft is the default: a fill step, one more under the pointer, and bare takes the box away", () => {
    expect(server(roles())).toContain('data-variant="soft"');
    const soft = server(roles({ variant: "soft" }));
    expect(soft).toContain('data-variant="soft"');
    expect(soft).toContain("bg-(--ok-fill-2)");
    expect(soft).toContain("hover:bg-(--ok-fill-3)");
    expect(soft).not.toContain("border-transparent");
    const bare = server(roles({ variant: "bare" }));
    expect(bare).toContain('data-variant="bare"');
    expect(bare).toContain("bg-transparent");
    expect(bare).not.toMatch(/ px-\(/);
  });

  test("a combobox takes the same looks", () => {
    const html = server(
      <Select combobox variant="soft" items={["a"]}>
        <SelectTrigger aria-label="x" />
        <SelectContent />
      </Select>,
    );
    expect(html).toContain('data-variant="soft"');
    expect(html).toContain("bg-(--ok-fill-2)");
  });

  test("the look is soft or bare: no outline, no depth, no lit edge", () => {
    expect(source).not.toMatch(/"outline"/);
    expect(source).not.toMatch(/\bdepth\b|LIT_EDGE|useFieldLook\b|fieldLook\(|COMBOBOX_BARE/);
  });
});

describe("Select open list", () => {
  const open = (props: Record<string, unknown> = {}, content: Record<string, unknown> = {}) =>
    server(
      <Select defaultOpen defaultValue="viewer" {...props}>
        <SelectTrigger aria-label="Role" />
        <SelectContent {...content}>
          <SelectItem value="viewer">Viewer</SelectItem>
          <SelectItem value="editor">Editor</SelectItem>
        </SelectContent>
      </Select>,
    );

  test("the list is the overlay level, the same whatever the field's variant", () => {
    const soft = open({ variant: "soft" });
    const bare = open({ variant: "bare" });
    for (const html of [soft, bare]) {
      expect(html).toContain("bg-(--ok-surface-float)");
      expect(html).toContain("shadow-lg");
      expect(html).toContain("border-(--ok-edge-overlay)");
      expect(html).toContain("ok-edge-contrast");
      expect(html).toContain("z-(--ok-z-popup)");
    }
    // Only the field says its variant; the list does not.
    const list = (html: string) => html.slice(html.indexOf('data-slot="select-content"'));
    expect(list(soft)).not.toContain("data-variant");
    expect(list(bare)).not.toContain("data-variant");
  });

  test("a chosen row has a check first, then a deeper fill and weight 500, never an inverted row", () => {
    const html = open();
    expect(html).toContain('data-slot="select-item-indicator"');
    expect(html).toContain("data-selected:bg-(--ok-fill-1)");
    expect(html).toContain("data-selected:font-medium");
    expect(html).not.toMatch(/data-selected:bg-(foreground|primary|accent)\b/);
    expect(html).not.toMatch(/data-highlighted:bg-(accent|primary|foreground)\b/);
  });

  test("the rows round by what is left of the list's corner", () => {
    const html = open();
    expect(html).toContain("rounded-inner");
    expect(html).toContain("[--ok-radius-outer:var(--ok-radius-surface)]");
  });
});

describe("Select source of the list", () => {
  test("is built on the shared overlay pieces and keeps no look of its own for the popup", () => {
    for (const name of [
      "LIST_SURFACE",
      "LIST_BODY",
      "LIST_ROW",
      "rowSize",
      "chipSize",
      "CHIP_BOX",
    ]) {
      expect(source).toContain(name);
    }
    for (const name of [
      "POPUP_LOOK",
      "LIT_EDGE",
      "data-variant={variant}\n      className",
      "group-data-[variant",
    ]) {
      expect(source).not.toContain(name);
    }
    // data-variant stays on the field and nowhere else.
    expect(source.match(/data-variant=/g)).toHaveLength(2);
  });

  test("declares its component tokens once, at the top, and every one starts with --ok-select-", () => {
    const set = [...strip(source).matchAll(/\[(--ok-[a-z-]+):/g)].map((match) => match[1]!);
    const own = set.filter((name) => !name.startsWith("--ok-select-"));
    // What it sets that is not its own: the loader's size, the chips' and the rows' radius numbers.
    for (const name of own) {
      expect(["--ok-loader-size", "--ok-radius-outer", "--ok-inset"]).toContain(name);
    }
    expect(source.indexOf("Component tokens")).toBeLessThan(source.indexOf("const TOKENS"));
  });
});
