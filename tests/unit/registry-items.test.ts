// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { iconImports, iconOfItem, ownDependencies } from "../../app/_lib/icon-items";
import { themeItems } from "../../app/_lib/theme-gen";
import { packageVersions, pinDependencies, syncRegistry } from "../../scripts/registry-sync";
import { root } from "./helpers/files";

type Item = {
  name: string;
  type: string;
  meta?: { license?: string };
  dependencies?: string[];
  registryDependencies?: string[];
  files?: { path: string; target?: string; type: string }[];
  css?: unknown;
  cssVars?: unknown;
};

const manifest = await Bun.file(`${root}/package.json`).json();
const MOTION = `motion@${manifest.dependencies.motion}`;

const registry: { items: Item[] } = await Bun.file(`${root}/registry.json`).json();
// The icons an item draws are dependencies of their own, checked for every item in one test below; the
// lists the other tests spell out are the rest.
const byName = Object.fromEntries(
  registry.items.map((item) => [
    item.name,
    {
      ...item,
      registryDependencies: ownDependencies(item.registryDependencies),
    },
  ]),
);

describe("registry items", () => {
  // `init` (the default preset, no files) and `utils` (the cn helper, installed by init) are the two
  // items that are not components; init is made by registry:sync.
  test("the items are foundation, icon, feedback, button, swap-button, split-button, hold-button, slide-button, doubt-button, reveal-button, float-button, float, label, input, textarea, field, checkbox, radio, switch, toggle, separator, badge, avatar, card, collapsible, accordion, skeleton, loader, tooltip, calendar, date-picker, slot-picker, heatmap, select and the themes", () => {
    expect(registry.items.map((item) => item.name).sort()).toEqual(
      [
        "accordion",
        "init",
        "utils",
        "tree",
        "table",
        "table-tools",
        "data-table",
        "data-grid",
        "tree-table",
        "async-table",
        "editable-table",
        "spreadsheet",
        "waterfall",
        "avatar",
        "badge",
        "button",
        "carousel",
        "pagination",
        "breadcrumb",
        "slider",
        "scrub-input",
        "meter",
        "countdown",
        "rating",
        "timeline",
        "scroll-area",
        "resizable",
        "color-picker",
        "image-cropper",
        "file-dropzone",
        "signature-pad",
        "calendar",
        "card",
        "checkbox",
        "collapsible",
        "date-picker",
        "feedback",
        "field",
        "float",
        "swap-button",
        "split-button",
        "hold-button",
        "slide-button",
        "doubt-button",
        "reveal-button",
        "float-button",
        "foundation",
        "area-chart",
        "area-chart-core",
        "bar-chart",
        "bar-chart-core",
        "pie-chart",
        "pie-chart-core",
        "chart-legend",
        "radar-chart",
        "radar-chart-core",
        "polar-core",
        "polar-stat",
        "radial-chart-core",
        "radial-chart",
        "ring-chart",
        "gauge-chart-core",
        "gauge-chart",
        "sankey-chart-core",
        "sankey-chart",
        "funnel-chart-core",
        "funnel-chart",
        "heatmap-chart-core",
        "heatmap-chart",
        "choropleth-chart-core",
        "choropleth-chart",
        "sunburst-chart-core",
        "sunburst-chart",
        "gantt-chart-core",
        "gantt-chart",
        "background",
        "chart-fills",
        "patterns",
        "dither",
        "chart-tokens",
        "chart-core",
        "chart",
        "chart-crosshair",
        "line-chart",
        "chart-selection",
        "chart-reference",
        "chart-band",
        "chart-trend",
        "chart-projection",
        "chart-annotations",
        "chart-brush",
        "chart-profit-loss",
        "chart-particle-line",
        "heat",
        "matrix-chart",
        "icon",
        "input",
        "label",
        "loader",
        "radio",
        "select",
        "tag-input",
        "inline-edit",
        "rich-text-editor",
        "separator",
        "skeleton",
        "slot-picker",
        "switch",
        "textarea",
        "toggle",
        "confirm-button",
        "segmented",
        "toolbar",
        "tooltip",
        "popover",
        "menu",
        "context-menu",
        "dialog",
        "command",
        "trigger-menu",
        "alert",
        "empty-state",
        "kbd",
        "toast",
        "undo-toast",
        "code",
        "code-command",
        "trace",
        "markdown",
        "message",
        "bubble",
        "message-scroller",
        "prompt-input",
        "attachment",
        "reasoning",
        "tool",
        "confirmation",
        "plan",
        "terminal",
        "stack-trace",
        "context",
        "citation",
        "suggestions",
        "model-picker",
        "marker",
        "question",
        "voice",
        "voice-note",
        "agent-status",
        "activity",
        "diff-review",
        "announcement-bar",
        "marquee",
        "beam",
        "wave",
        "drawer",
        "sounds",
        "font-estedad",
        ...themeItems().map((item) => item.name),
      ].sort(),
    );
  });

  test("every item is Apache-2.0", () => {
    for (const item of registry.items) expect(item.meta?.license).toBe("Apache-2.0");
  });

  test("every file has an explicit target under components/okui, lib/okui or hooks/okui (utils and the font item aside)", () => {
    for (const item of registry.items) {
      for (const file of item.files ?? []) {
        // The one file outside okui/ is the project's `cn`, which init installs where shadcn keeps it.
        if (item.name === "utils") expect(file.target).toBe("lib/utils.ts");
        // The font item's CSS and the license of the font go where the docs say (tests/unit/font-metrics.test.ts).
        else if (item.name === "font-estedad")
          expect(["styles/okui/font-estedad.css", "~/public/fonts/OFL.txt"]).toContain(
            file.target ?? "",
          );
        else
          expect(file.target).toMatch(
            /^((components|lib|hooks)\/okui|lib\/okui\/icons)\/[\w-]+\.tsx?$/,
          );
        // The license text of the font is the one copy the docs site also serves.
        if (file.path !== "public/fonts/OFL.txt") expect(file.path).toStartWith("registry/okui/");
      }
    }
  });

  test("an item depends on the icons its files import, and on no other", async () => {
    for (const item of registry.items) {
      const texts = await Promise.all(
        (item.files ?? []).map((file) => Bun.file(`${root}/${file.path}`).text()),
      );
      const imported = [...new Set(texts.flatMap(iconImports))].sort();
      const declared = (item.registryDependencies ?? []).flatMap(
        (dependency) => iconOfItem(dependency.replace("@okui/", "")) ?? [],
      );
      expect({ item: item.name, icons: declared }).toEqual({ item: item.name, icons: imported });
    }
  });

  test("registry dependencies are @okui/* only", () => {
    for (const item of registry.items) {
      for (const dependency of item.registryDependencies ?? [])
        expect(dependency).toStartWith("@okui/");
    }
    expect(byName["icon"]?.registryDependencies).toEqual(["@okui/foundation"]);
  });

  test("npm dependencies are pinned to an exact version", () => {
    for (const item of registry.items) {
      for (const dependency of item.dependencies ?? []) {
        expect(dependency).toMatch(/^@?[\w/.-]+@\d+\.\d+\.\d+(-[\w.]+)?$/);
      }
    }
  });

  test("checkbox and radio depend on the foundation and the feedback seam, and nothing else of ours", () => {
    expect(byName["checkbox"]?.registryDependencies).toEqual([
      "@okui/foundation",
      "@okui/feedback",
    ]);
    expect(byName["radio"]?.registryDependencies).toEqual(["@okui/foundation", "@okui/feedback"]);
  });

  test("radio and segmented ask for motion, checkbox does not, and all pin UI SDK", () => {
    const sdk = (item: string) =>
      byName[item]?.dependencies?.filter((name) => name.startsWith("@ui-sdk/"));
    expect(sdk("checkbox")).toEqual(["@ui-sdk/react@0.1.0-beta.26", "@ui-sdk/core@0.1.0-beta.26"]);
    expect(sdk("radio")).toEqual(sdk("checkbox"));
    expect(byName["radio"]?.dependencies).toContain(MOTION);
    expect(byName["checkbox"]?.dependencies?.some((name) => name.startsWith("motion@"))).toBe(
      false,
    );
  });

  test("switch and toggle depend on the foundation and the feedback seam, and nothing else of ours", () => {
    for (const name of ["switch", "toggle"]) {
      expect(byName[name]?.registryDependencies).toEqual(["@okui/foundation", "@okui/feedback"]);
    }
  });

  test("switch asks for motion and toggle for cva, and both pin UI SDK", () => {
    const sdk = (item: string) =>
      byName[item]?.dependencies?.filter((name) => name.startsWith("@ui-sdk/"));
    expect(sdk("switch")).toEqual(["@ui-sdk/react@0.1.0-beta.26", "@ui-sdk/core@0.1.0-beta.26"]);
    expect(sdk("toggle")).toEqual(sdk("switch"));
    expect(byName["switch"]?.dependencies).toContain(MOTION);
    expect(byName["toggle"]?.dependencies).toContain("class-variance-authority@0.7.1");
    // The toggle is CSS only: no motion in its item.
    expect(byName["toggle"]?.dependencies?.some((name) => name.startsWith("motion@"))).toBe(false);
    expect(byName["switch"]?.dependencies?.some((name) => name.startsWith("class-variance"))).toBe(
      false,
    );
  });

  test("separator depends on the foundation alone, and badge on the foundation and the icon", () => {
    expect(byName["separator"]?.registryDependencies).toEqual(["@okui/foundation"]);
    expect(byName["badge"]?.registryDependencies).toEqual(["@okui/foundation", "@okui/icon"]);
  });

  test("separator and badge pin UI SDK, and only badge has cva and motion", () => {
    const sdk = (item: string) =>
      byName[item]?.dependencies?.filter((name) => name.startsWith("@ui-sdk/"));
    expect(sdk("separator")).toEqual(["@ui-sdk/react@0.1.0-beta.26", "@ui-sdk/core@0.1.0-beta.26"]);
    expect(sdk("badge")).toEqual(sdk("separator"));
    expect(byName["badge"]?.dependencies).toContain("class-variance-authority@0.7.1");
    expect(byName["badge"]?.dependencies).toContain(MOTION);
    // Separator has nothing to animate or to vary.
    expect(byName["separator"]?.dependencies).toEqual(sdk("separator"));
  });

  test("countdown installs the clock, the hook and the digits, and needs no UI SDK", () => {
    expect(byName["countdown"]?.registryDependencies).toEqual([
      "@okui/foundation",
      "@okui/feedback",
    ]);
    expect(byName["countdown"]?.dependencies).toEqual([MOTION]);
    expect(byName["countdown"]?.files?.map((file) => file.target)).toEqual([
      "components/okui/countdown.tsx",
      "components/okui/countdown-animated.tsx",
      "hooks/okui/use-countdown.ts",
      "lib/okui/countdown.ts",
      "lib/okui/digits.ts",
    ]);
  });

  test("badge ships its animated content as a second file next to it", () => {
    expect(byName["badge"]?.files?.map((file) => file.target)).toEqual([
      "components/okui/badge.tsx",
      "components/okui/badge-animated.tsx",
      "lib/okui/digits.ts",
    ]);
    expect(byName["separator"]?.files?.map((file) => file.target)).toEqual([
      "components/okui/separator.tsx",
    ]);
  });

  test("installing Button or Field never installs Separator", () => {
    for (const item of registry.items) {
      if (item.name === "separator") continue;
      expect(item.registryDependencies ?? []).not.toContain("@okui/separator");
    }
    for (const file of ["button", "field", "toggle", "input"]) {
      const source = readFileSync(join(root, `registry/okui/components/${file}.tsx`), "utf8");
      expect(source).not.toMatch(/components\/okui\/separator|@ui-sdk\/react\/separator/);
    }
  });

  test("avatar depends on the foundation and the icon, and card on the foundation alone", () => {
    expect(byName["avatar"]?.registryDependencies).toEqual(["@okui/foundation", "@okui/icon"]);
    expect(byName["card"]?.registryDependencies).toEqual(["@okui/foundation"]);
  });

  test("avatar pins UI SDK and its icon, and card has no behavior library", () => {
    expect(byName["avatar"]?.dependencies).toEqual([
      "@ui-sdk/react@0.1.0-beta.26",
      "@ui-sdk/core@0.1.0-beta.26",
      "class-variance-authority@0.7.1",
    ]);
    expect(byName["card"]?.dependencies).toEqual(["class-variance-authority@0.7.1"]);
  });

  test("avatar and card are one file each, under components/okui", () => {
    expect(byName["avatar"]?.files?.map((file) => file.target)).toEqual([
      "components/okui/avatar.tsx",
    ]);
    expect(byName["card"]?.files?.map((file) => file.target)).toEqual(["components/okui/card.tsx"]);
  });

  test("skeleton and loader depend on the foundation alone, and have no dependencies of their own", () => {
    for (const name of ["skeleton", "loader"]) {
      expect(byName[name]?.registryDependencies).toEqual(["@okui/foundation"]);
      // CSS only: no behavior library, no motion, no icon, not even cva.
      expect(byName[name]?.dependencies ?? []).toEqual([]);
    }
    expect(byName["skeleton"]?.files?.map((file) => file.target)).toEqual([
      "components/okui/skeleton.tsx",
      "components/okui/skeleton-region.tsx",
    ]);
    expect(byName["loader"]?.files?.map((file) => file.target)).toEqual([
      "components/okui/loader.tsx",
    ]);
  });

  test("tooltip depends on the foundation and UI SDK alone: no motion, no icon, no cva", () => {
    expect(byName["tooltip"]?.registryDependencies).toEqual(["@okui/foundation"]);
    expect(byName["tooltip"]?.dependencies).toEqual([
      "@ui-sdk/react@0.1.0-beta.26",
      "@ui-sdk/core@0.1.0-beta.26",
    ]);
    expect(byName["tooltip"]?.files?.map((file) => file.target)).toEqual([
      "components/okui/tooltip.tsx",
    ]);
  });

  test("drawer depends on the foundation, icon and button, and installs one file", () => {
    expect(byName["drawer"]?.registryDependencies).toEqual([
      "@okui/foundation",
      "@okui/icon",
      "@okui/button",
    ]);
    expect(byName["drawer"]?.dependencies).toEqual([
      "@ui-sdk/react@0.1.0-beta.26",
      "@ui-sdk/core@0.1.0-beta.26",
    ]);
    expect(byName["drawer"]?.files?.map((file) => file.target)).toEqual([
      "components/okui/drawer.tsx",
    ]);
  });

  test("menu, with its Menubar, depends on the foundation, icon and kbd, and installs one file", () => {
    expect(byName["menu"]?.registryDependencies).toEqual([
      "@okui/foundation",
      "@okui/icon",
      "@okui/kbd",
      "@okui/feedback",
    ]);
    expect(byName["menu"]?.dependencies).toEqual([
      "@ui-sdk/react@0.1.0-beta.26",
      "@ui-sdk/core@0.1.0-beta.26",
    ]);
    expect(byName["menu"]?.files?.map((file) => file.target)).toEqual(["components/okui/menu.tsx"]);
    // The Menubar is a part of Menu, not an item of its own.
    expect(byName["menubar"]).toBeUndefined();
    expect(byName["navigation-menu"]).toBeUndefined();
  });

  test("context-menu depends on menu and installs one file", () => {
    expect(byName["context-menu"]?.registryDependencies).toEqual(["@okui/menu"]);
    expect(byName["context-menu"]?.dependencies).toEqual([]);
    expect(byName["context-menu"]?.files?.map((file) => file.target)).toEqual([
      "components/okui/context-menu.tsx",
    ]);
  });

  test("command, with its CommandDialog, depends on the foundation, icon, kbd, loader and dialog, and installs one file", () => {
    expect(byName["command"]?.registryDependencies).toEqual([
      "@okui/foundation",
      "@okui/icon",
      "@okui/kbd",
      "@okui/loader",
      "@okui/dialog",
    ]);
    expect(byName["command"]?.dependencies).toEqual([
      "@ui-sdk/react@0.1.0-beta.26",
      "@ui-sdk/core@0.1.0-beta.26",
    ]);
    expect(byName["command"]?.files?.map((file) => file.target)).toEqual([
      "components/okui/command.tsx",
      "lib/okui/search.ts",
    ]);
    // The palette is a part of Command, not an item of its own.
    expect(byName["command-dialog"]).toBeUndefined();
  });

  test("trigger-menu depends on the foundation, icon, input and textarea, and shares the search file with command", () => {
    expect(byName["trigger-menu"]?.registryDependencies).toEqual([
      "@okui/foundation",
      "@okui/icon",
      "@okui/input",
      "@okui/textarea",
    ]);
    expect(byName["trigger-menu"]?.dependencies).toEqual([
      "@ui-sdk/react@0.1.0-beta.26",
      "@ui-sdk/core@0.1.0-beta.26",
    ]);
    expect(byName["trigger-menu"]?.files?.map((file) => file.target)).toEqual([
      "components/okui/trigger-menu.tsx",
      "lib/okui/search.ts",
    ]);
  });

  test("textarea and input ship the trigger list and the mention editor, and neither is an item of its own", () => {
    expect(byName["mention-input"]).toBeUndefined();
    expect(byName["textarea"]?.registryDependencies).toEqual([
      "@okui/foundation",
      "@okui/input",
      "@okui/icon",
      "@okui/avatar",
    ]);
    expect(byName["textarea"]?.files?.map((file) => file.target)).toEqual([
      "components/okui/textarea.tsx",
      "components/okui/field-triggers.tsx",
      "components/okui/mention-input.tsx",
      "lib/okui/mentions.ts",
      "components/okui/trigger-menu.tsx",
      "lib/okui/search.ts",
    ]);
    expect(byName["input"]?.registryDependencies).toEqual(expect.arrayContaining(["@okui/avatar"]));
    expect(byName["input"]?.registryDependencies).not.toEqual(
      expect.arrayContaining(["@okui/textarea"]),
    );
    expect(byName["input"]?.files?.map((file) => file.target)).toEqual(
      expect.arrayContaining([
        "components/okui/textarea.tsx",
        "components/okui/field-triggers.tsx",
        "components/okui/mention-input.tsx",
        "components/okui/trigger-menu.tsx",
        "lib/okui/mentions.ts",
        "lib/okui/search.ts",
        "components/okui/input-expand.tsx",
        "components/okui/search-items.tsx",
      ]),
    );
  });

  test("popover depends on the foundation, icon and button, and installs one file", () => {
    expect(byName["popover"]?.registryDependencies).toEqual([
      "@okui/foundation",
      "@okui/icon",
      "@okui/button",
    ]);
    expect(byName["popover"]?.dependencies).toEqual([
      "@ui-sdk/react@0.1.0-beta.26",
      "@ui-sdk/core@0.1.0-beta.26",
    ]);
    expect(byName["popover"]?.files?.map((file) => file.target)).toEqual([
      "components/okui/popover.tsx",
    ]);
  });

  test("dialog depends on the foundation, icon and button, and installs one file", () => {
    expect(byName["dialog"]?.registryDependencies).toEqual([
      "@okui/foundation",
      "@okui/icon",
      "@okui/button",
    ]);
    expect(byName["dialog"]?.dependencies).toEqual([
      "@ui-sdk/react@0.1.0-beta.26",
      "@ui-sdk/core@0.1.0-beta.26",
    ]);
    expect(byName["dialog"]?.files?.map((file) => file.target)).toEqual([
      "components/okui/dialog.tsx",
    ]);
  });

  test("alert depends on the foundation, icon and button, and installs one file", () => {
    expect(byName["alert"]?.registryDependencies).toEqual([
      "@okui/foundation",
      "@okui/icon",
      "@okui/button",
    ]);
    expect(byName["alert"]?.dependencies).toEqual(["class-variance-authority@0.7.1", MOTION]);
    expect(byName["alert"]?.files?.map((file) => file.target)).toEqual([
      "components/okui/alert.tsx",
    ]);
  });

  test("announcement-bar depends on the foundation, icon, button and badge, and installs one file", () => {
    expect(byName["announcement-bar"]?.registryDependencies).toEqual([
      "@okui/foundation",
      "@okui/icon",
      "@okui/button",
      "@okui/badge",
    ]);
    expect(byName["announcement-bar"]?.dependencies).toEqual([
      "@ui-sdk/react@0.1.0-beta.26",
      "@ui-sdk/core@0.1.0-beta.26",
      "class-variance-authority@0.7.1",
      MOTION,
    ]);
    expect(byName["announcement-bar"]?.files?.map((file) => file.target)).toEqual([
      "components/okui/announcement-bar.tsx",
    ]);
  });

  test("marquee depends on the foundation, icon and button, and installs one file", () => {
    expect(byName["marquee"]?.registryDependencies).toEqual([
      "@okui/foundation",
      "@okui/icon",
      "@okui/button",
    ]);
    expect(byName["marquee"]?.dependencies).toBeUndefined();
    expect(byName["marquee"]?.files?.map((file) => file.target)).toEqual([
      "components/okui/marquee.tsx",
    ]);
  });

  test("kbd depends on the foundation, Icon and the UI SDK, and installs one file", () => {
    expect(byName["kbd"]?.registryDependencies).toEqual(["@okui/foundation", "@okui/icon"]);
    expect(byName["kbd"]?.dependencies).toEqual([
      "@ui-sdk/react@0.1.0-beta.26",
      "@ui-sdk/core@0.1.0-beta.26",
      "class-variance-authority@0.7.1",
    ]);
    expect(byName["kbd"]?.files?.map((file) => file.target)).toEqual(["components/okui/kbd.tsx"]);
  });

  test("confirm-button depends on the foundation, feedback, icon and button, and installs a component and two libs", () => {
    expect(byName["confirm-button"]?.registryDependencies).toEqual([
      "@okui/foundation",
      "@okui/feedback",
      "@okui/icon",
      "@okui/button",
    ]);
    expect(byName["confirm-button"]?.dependencies).toEqual([MOTION]);
    expect(byName["confirm-button"]?.files?.map((file) => file.target)).toEqual([
      "components/okui/confirm-button.tsx",
      "lib/okui/confirm-button.ts",
      "lib/okui/digits.ts",
    ]);
  });

  test("select ships the morph, and the search helper the morph shares with command", () => {
    expect(byName["select"]?.files?.map((file) => file.target)).toEqual([
      "components/okui/select.tsx",
      "components/okui/morph-select.tsx",
      "lib/okui/search.ts",
    ]);
    expect(byName["select"]?.dependencies).toEqual([
      "@ui-sdk/react@0.1.0-beta.26",
      "@ui-sdk/core@0.1.0-beta.26",
      MOTION,
    ]);
  });

  test("empty-state depends on the foundation, icon and button, and installs one file", () => {
    expect(byName["empty-state"]?.registryDependencies).toEqual([
      "@okui/foundation",
      "@okui/icon",
      "@okui/button",
    ]);
    expect(byName["empty-state"]?.dependencies).toEqual(["class-variance-authority@0.7.1", MOTION]);
    expect(byName["empty-state"]?.files?.map((file) => file.target)).toEqual([
      "components/okui/empty-state.tsx",
    ]);
  });

  test("tag-input depends on the foundation, icon, input and loader, and installs one file", () => {
    expect(byName["tag-input"]?.registryDependencies).toEqual([
      "@okui/foundation",
      "@okui/icon",
      "@okui/input",
      "@okui/loader",
    ]);
    expect(byName["tag-input"]?.dependencies).toEqual([
      "@ui-sdk/react@0.1.0-beta.26",
      "@ui-sdk/core@0.1.0-beta.26",
      MOTION,
    ]);
    expect(byName["tag-input"]?.files?.map((file) => file.target)).toEqual([
      "components/okui/tag-input.tsx",
    ]);
  });

  test("inline-edit depends on the fields it edits with and installs a component and its rules", () => {
    expect(byName["inline-edit"]?.registryDependencies).toEqual([
      "@okui/foundation",
      "@okui/icon",
      "@okui/button",
      "@okui/input",
      "@okui/textarea",
      "@okui/select",
      "@okui/loader",
    ]);
    expect(byName["inline-edit"]?.dependencies).toEqual(["@ui-sdk/core@0.1.0-beta.26", MOTION]);
    expect(byName["inline-edit"]?.files?.map((file) => file.target)).toEqual([
      "components/okui/inline-edit.tsx",
      "lib/okui/inline-edit.ts",
    ]);
  });

  test("rich-text-editor pins Tiptap exactly and installs the component and its two libs", () => {
    expect(byName["rich-text-editor"]?.registryDependencies).toEqual([
      "@okui/foundation",
      "@okui/icon",
      "@okui/button",
      "@okui/input",
      "@okui/menu",
      "@okui/popover",
      "@okui/toggle",
      "@okui/toolbar",
      "@okui/tooltip",
      "@okui/trigger-menu",
    ]);
    const dependencies = byName["rich-text-editor"]?.dependencies ?? [];
    const tiptap = dependencies.filter((one) => one.startsWith("@tiptap/"));
    expect(tiptap.length).toBeGreaterThan(5);
    // Every Tiptap package is pinned to one exact version: a range would let them drift apart.
    for (const one of tiptap) expect(one).toMatch(/^@tiptap\/[\w-]+@3\.35\.3$/);
    expect(byName["rich-text-editor"]?.files?.map((file) => file.target)).toEqual([
      "components/okui/rich-text-editor.tsx",
      "lib/okui/rich-text.ts",
      "lib/okui/rich-text-engine.ts",
    ]);
  });

  test("toast depends on the foundation, icon and button, and installs one file", () => {
    expect(byName["toast"]?.registryDependencies).toEqual([
      "@okui/foundation",
      "@okui/icon",
      "@okui/button",
    ]);
    expect(byName["toast"]?.dependencies).toEqual([
      "@ui-sdk/react@0.1.0-beta.26",
      "@ui-sdk/core@0.1.0-beta.26",
    ]);
    expect(byName["toast"]?.files?.map((file) => file.target)).toEqual([
      "components/okui/toast.tsx",
    ]);
  });

  test("undo-toast sits on the toast and kbd items, and installs the component and its rules", () => {
    expect(byName["undo-toast"]?.registryDependencies).toEqual([
      "@okui/foundation",
      "@okui/icon",
      "@okui/button",
      "@okui/kbd",
      "@okui/toast",
    ]);
    expect(byName["undo-toast"]?.dependencies).toEqual([
      "@ui-sdk/react@0.1.0-beta.26",
      "@ui-sdk/core@0.1.0-beta.26",
    ]);
    expect(byName["undo-toast"]?.files?.map((file) => file.target)).toEqual([
      "components/okui/undo-toast.tsx",
      "lib/okui/undo-toast.ts",
    ]);
  });

  test("segmented depends on the foundation, icon and feedback, and installs one file", () => {
    expect(byName["segmented"]?.registryDependencies).toEqual([
      "@okui/foundation",
      "@okui/icon",
      "@okui/feedback",
    ]);
    expect(byName["segmented"]?.dependencies).toEqual([
      "@ui-sdk/react@0.1.0-beta.26",
      "@ui-sdk/core@0.1.0-beta.26",
      MOTION,
    ]);
    expect(byName["segmented"]?.files?.map((file) => file.target)).toEqual([
      "components/okui/segmented.tsx",
    ]);
  });

  test("waterfall depends on the foundation, icon, skeleton and feedback, and installs one file", () => {
    expect(byName["waterfall"]?.registryDependencies).toEqual([
      "@okui/foundation",
      "@okui/icon",
      "@okui/skeleton",
      "@okui/feedback",
    ]);
    expect(byName["waterfall"]?.dependencies).toEqual([
      "@ui-sdk/react@0.1.0-beta.26",
      "@ui-sdk/core@0.1.0-beta.26",
      MOTION,
    ]);
    expect(byName["waterfall"]?.files?.map((file) => file.target)).toEqual([
      "components/okui/waterfall.tsx",
    ]);
  });

  test("tree depends on the foundation, icon and feedback, and installs one file", () => {
    expect(byName["tree"]?.registryDependencies).toEqual([
      "@okui/foundation",
      "@okui/icon",
      "@okui/feedback",
    ]);
    expect(byName["tree"]?.dependencies).toEqual([
      "@ui-sdk/react@0.1.0-beta.26",
      "@ui-sdk/core@0.1.0-beta.26",
    ]);
    expect(byName["tree"]?.files?.map((file) => file.target)).toEqual(["components/okui/tree.tsx"]);
  });

  test("resizable depends on the foundation and icon, and installs one file", () => {
    expect(byName["resizable"]?.registryDependencies).toEqual(["@okui/foundation", "@okui/icon"]);
    expect(byName["resizable"]?.dependencies).toEqual([
      "@ui-sdk/react@0.1.0-beta.26",
      "@ui-sdk/core@0.1.0-beta.26",
    ]);
    expect(byName["resizable"]?.files?.map((file) => file.target)).toEqual([
      "components/okui/resizable.tsx",
    ]);
  });

  test("rating depends on the foundation and icon, and installs one file", () => {
    expect(byName["rating"]?.registryDependencies).toEqual(["@okui/foundation", "@okui/icon"]);
    expect(byName["rating"]?.files?.map((file) => file.target)).toEqual([
      "components/okui/rating.tsx",
    ]);
  });

  test("image-cropper depends on the foundation, icon, button, loader and toggle, and installs one file", () => {
    expect(byName["image-cropper"]?.registryDependencies).toEqual([
      "@okui/foundation",
      "@okui/icon",
      "@okui/button",
      "@okui/loader",
      "@okui/toggle",
    ]);
    expect(byName["image-cropper"]?.dependencies).toEqual([
      "@ui-sdk/react@0.1.0-beta.26",
      "@ui-sdk/core@0.1.0-beta.26",
    ]);
    expect(byName["image-cropper"]?.files?.map((file) => file.target)).toEqual([
      "components/okui/image-cropper.tsx",
    ]);
  });

  test("file-dropzone depends on the foundation, icon and button, and installs the zone with its logic", () => {
    expect(byName["file-dropzone"]?.registryDependencies).toEqual([
      "@okui/foundation",
      "@okui/icon",
      "@okui/button",
    ]);
    expect(byName["file-dropzone"]?.dependencies).toEqual([
      "@ui-sdk/react@0.1.0-beta.26",
      "@ui-sdk/core@0.1.0-beta.26",
    ]);
    expect(byName["file-dropzone"]?.files?.map((file) => file.target)).toEqual([
      "components/okui/file-dropzone.tsx",
      "lib/okui/file-dropzone.ts",
    ]);
  });

  test("signature-pad depends on the foundation, icon, button, input and toggle, and installs the pad with its math", () => {
    expect(byName["signature-pad"]?.registryDependencies).toEqual([
      "@okui/foundation",
      "@okui/icon",
      "@okui/button",
      "@okui/input",
      "@okui/toggle",
    ]);
    expect(byName["signature-pad"]?.dependencies).toEqual([
      "@ui-sdk/react@0.1.0-beta.26",
      "@ui-sdk/core@0.1.0-beta.26",
    ]);
    expect(byName["signature-pad"]?.files?.map((file) => file.target)).toEqual([
      "components/okui/signature-pad.tsx",
      "lib/okui/signature.ts",
    ]);
  });

  test("the blocked-press hook ships with the foundation, for Switch and Toggle to reuse", () => {
    expect(byName["foundation"]?.files?.map((file) => file.target)).toContain(
      "hooks/okui/use-blocked-press.ts",
    );
  });

  test("the hook that keeps the focus ships with the foundation, for Confirmation and Question", () => {
    expect(byName["foundation"]?.files?.map((file) => file.target)).toContain(
      "hooks/okui/use-keep-focus.ts",
    );
  });

  test("package.json pins UI SDK and motion exactly", async () => {
    const pkg = await Bun.file(`${root}/package.json`).json();
    for (const name of ["@ui-sdk/react", "@ui-sdk/core", "motion"]) {
      expect(pkg.dependencies[name]).toMatch(/^\d+\.\d+\.\d+(-[\w.]+)?$/);
    }
    expect(pkg.dependencies["@ui-sdk/react"]).toBe(pkg.dependencies["@ui-sdk/core"]);
  });

  test("no icon library is a dependency: the icons ship with the icon item", async () => {
    const pkg = await Bun.file(`${root}/package.json`).json();
    const all = [
      ...Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }),
      ...registry.items.flatMap((item) => item.dependencies ?? []),
    ];
    expect(all.filter((name) => /hugeicons|lucide|remixicon|react-icons/.test(name))).toEqual([]);
    expect(byName["icon"]?.dependencies).toBeUndefined();
  });

  test("every theme is a registry:theme with cssVars only", () => {
    for (const { name } of themeItems()) {
      expect(byName[name]?.type).toBe("registry:theme");
      expect(byName[name]?.files).toBeUndefined();
      expect(byName[name]?.cssVars).toBeDefined();
    }
  });
});

describe("registry.json is in sync with registry/okui/styles", () => {
  test("run `bun run registry:sync` if this fails", async () => {
    const synced = await syncRegistry(
      structuredClone(registry) as { items: Record<string, unknown>[] },
    );
    expect(registry).toEqual(synced as typeof registry);
    expect(byName["foundation"]?.css).toBeDefined();
    expect(byName["theme-neutral"]?.cssVars).toBeDefined();
  });

  test("the foundation item carries the ui-sdk layer line first", () => {
    expect(Object.keys(byName["foundation"]?.css as object)[0]).toBe("@layer ui-sdk, ok");
  });

  test("every pinned dependency is the version package.json holds", () => {
    const versions = packageVersions();
    const pinned = registry.items.flatMap((item) =>
      (item.dependencies ?? []).map((entry) => ({ item: item.name, entry })),
    );
    expect(pinned.length).toBeGreaterThan(0);
    for (const { item, entry } of pinned) {
      const at = entry.lastIndexOf("@");
      const name = entry.slice(0, at);
      if (versions[name] === undefined) continue;
      expect(`${item}: ${entry}`).toBe(`${item}: ${name}@${versions[name]}`);
    }
  });

  test("pinDependencies takes the version of package.json, keeps what it does not list and refuses a range", () => {
    expect(
      pinDependencies(["motion@1.0.0", "other@2.0.0", "@scope/pkg@1.0.0"], {
        motion: "1.2.3",
        "@scope/pkg": "4.5.6-beta.1",
      }),
    ).toEqual(["motion@1.2.3", "other@2.0.0", "@scope/pkg@4.5.6-beta.1"]);
    expect(pinDependencies(undefined, {})).toBeUndefined();
    expect(() => pinDependencies(["motion@1.0.0"], { motion: "^1.2.3" })).toThrow("exact");
  });
});
