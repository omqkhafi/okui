// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { relative } from "node:path";

import { declarations, findRule, walkRules } from "../../scripts/css";
import { readStyle, root, shippedFiles, shippedRoot } from "./helpers/files";
import { countExemptions, EXEMPTION_MARKER, findPhysical } from "./helpers/physical";

const files = shippedFiles();
const rel = (file: string) => relative(root, file).replaceAll("\\", "/");

describe("physical-class lint", () => {
  const bad: [string, string][] = [
    ["a.tsx", '<div className="ml-2 p-1" />'],
    ["a.tsx", '<div className="mr-2" />'],
    ["a.tsx", '<div className="pl-4" />'],
    ["a.tsx", '<div className="pr-4" />'],
    ["a.tsx", '<div className="text-left" />'],
    ["a.tsx", '<div className="text-right" />'],
    ["a.tsx", '<div className="rounded-l-md" />'],
    ["a.tsx", '<div className="rounded-r" />'],
    ["a.tsx", '<div className="rounded-tl-lg" />'],
    ["a.tsx", '<div className="border-l" />'],
    ["a.tsx", '<div className="border-r-2" />'],
    ["a.tsx", '<div className="absolute left-0" />'],
    ["a.tsx", '<div className="absolute right-2" />'],
    ["a.tsx", '<div className="-ml-1" />'],
    ["a.tsx", '<div className="md:hover:pl-2" />'],
    ["a.tsx", '<div className="data-[state=open]:mr-1" />'],
    ["a.tsx", '<div className="[&>svg]:pr-1" />'],
    ["a.tsx", 'cn("flex", cond && "text-left")'],
    ["a.tsx", "const c = `ml-${n}`;\nconst d = `x ml-2`;"],
    ["a.css", ".x { margin-left: 4px; }"],
    ["a.css", ".x { padding-right: 4px; }"],
    ["a.css", ".x { left: 0; }"],
    ["a.css", ".x { right: 0; }"],
    ["a.css", ".x { text-align: left; }"],
    ["a.css", ".x { float: right; }"],
    ["a.css", ".x { border-left: 1px solid; }"],
    ["a.css", ".x { border-right-color: red; }"],
    ["a.css", ".x { border-top-left-radius: 4px; }"],
  ];

  for (const [file, source] of bad) {
    test(`catches ${source.replace(/\n/g, " ")}`, () => {
      expect(findPhysical(source, file).length).toBeGreaterThan(0);
    });
  }

  const good: [string, string][] = [
    [
      "a.tsx",
      '<div className="ms-2 me-2 ps-4 pe-4 text-start text-end rounded-s-md rounded-e border-s border-e-2" />',
    ],
    ["a.tsx", '<div className="start-0 end-2 inset-s-0" />'],
    ["a.tsx", 'import { ArrowLeftIcon } from "@/lib/okui/icons/arrow-left";'],
    ["a.tsx", '<div className="data-[side=left]:mt-1 flex-1" />'],
    ["a.css", ".x { margin-inline-start: 4px; inset-inline-end: 0; text-align: start; }"],
    ["a.css", ".x { border-start-start-radius: 4px; }"],
  ];

  for (const [file, source] of good) {
    test(`allows ${source}`, () => {
      expect(findPhysical(source, file)).toEqual([]);
    });
  }

  test("a marked line is exempt, and exemptions are counted", () => {
    const source = `<div className="ml-2" /> // ${EXEMPTION_MARKER} sample reason`;
    expect(findPhysical(source, "a.tsx")).toEqual([]);
    expect(countExemptions(source)).toBe(1);
  });

  test("no shipped file uses a physical class or property", () => {
    for (const file of files) {
      const found = findPhysical(readFileSync(file, "utf8"), file);
      expect({ file: rel(file), found }).toEqual({ file: rel(file), found: [] });
    }
  });

  // Identity text (an email, a phone number) reads left to right, so its own `start` is the left
  // and no physical rule is needed. There are no exemptions in shipped files.
  test("no shipped file needs an exemption", () => {
    const counts = files
      .map((file) => ({ file: rel(file), count: countExemptions(readFileSync(file, "utf8")) }))
      .filter((entry) => entry.count > 0);
    expect(counts).toEqual([]);
  });
});

describe("shipped-file hygiene", () => {
  test("there are shipped files to check", () => {
    expect(files.length).toBeGreaterThan(0);
  });

  test("every shipped file starts with the SPDX header", () => {
    for (const file of files) {
      const first = readFileSync(file, "utf8").split("\n", 1)[0];
      const expected = file.endsWith(".css")
        ? "/* SPDX-License-Identifier: Apache-2.0 */"
        : "// SPDX-License-Identifier: Apache-2.0";
      expect({ file: rel(file), first }).toEqual({ file: rel(file), first: expected });
    }
  });

  test("lib files load no motion library and no audio code", () => {
    for (const name of ["motion.ts", "feedback.tsx", "messages.ts"]) {
      const source = readFileSync(`${shippedRoot}/lib/${name}`, "utf8");
      expect(source).not.toMatch(/from\s+["'](motion|motion\/react|framer-motion)["']/);
      expect(source).not.toMatch(/AudioContext|new Audio\(|\.mp3|\.wav|\.ogg/);
    }
  });

  test("shipped sources import only react, UI SDK, DayPicker, cva, motion and install-time @/ paths", () => {
    // The project's own `cn` is the one non-okui @/ path: components do not ship it, the host provides it.
    // Only `lib/utils.ts`, which `init` installs for a project that has none, may import its two packages.
    const allowed =
      /^(react|react-dom|@ui-sdk\/core|@tiptap\/(core|pm\/(state|view)|starter-kit|extensions|extension-(list|link|image|table|subscript|superscript))|@ui-sdk\/react\/(button|primitive|async-options|input|number-input|autocomplete|combobox|select|otp-input|date-input|time-input|calendar|date-picker|textarea|label|field|checkbox|radio|switch|toggle|separator|avatar|tooltip|collapsible|accordion|carousel|pagination|slider|meter|rating|image-cropper|image|file-input|progress|timeline|color|color-picker|popover|hover-card|menu|menubar|navigation-menu|drawer|dialog|alert-dialog|command|trigger-menu|token-input|shortcuts|resizable|segmented-control|scroll-area|tree|toast|toolbar|waterfall)|@daypicker\/(react|hijri|persian|buddhist|ethiopic|hebrew)|class-variance-authority|d3-(shape|scale|array|sankey|geo)|geojson|motion\/react(-m)?|@\/lib\/utils|@\/(lib|components|hooks)\/okui\/[a-z-]+|@\/lib\/okui\/icons\/[a-z0-9-]+)$/;
    for (const file of files.filter((f) => /\.tsx?$/.test(f))) {
      const source = readFileSync(file, "utf8");
      for (const match of source.matchAll(/from\s+["']([^"']+)["']/g)) {
        if (
          rel(file) === "registry/okui/lib/utils.ts" &&
          /^(clsx|tailwind-merge)$/.test(match[1]!)
        ) {
          continue;
        }
        expect({ file: rel(file), specifier: match[1] }).toEqual({
          file: rel(file),
          specifier: expect.stringMatching(allowed),
        });
      }
    }
  });

  test("foundation.css defines only --ok-* properties", () => {
    const source = readFileSync(`${shippedRoot}/styles/foundation.css`, "utf8");
    const s = source;
    const props = [...source.matchAll(/(^|[\s;{])(--[\w-]+)\s*:/g)].map((match) => match[2]);
    expect(props.length).toBeGreaterThan(0);
    // The Tailwind names of the shadow scale (@theme inline) are the one exception: they are what
    // makes shadow-md read the scale, and they only ever point at --ok-shadow-*.
    const tailwind = s.match(/@theme inline \{[^}]*\}/)?.[0] ?? "";
    const own = props.filter((prop) => !tailwind.includes(`${prop}:`));
    for (const prop of own) expect(prop).toStartWith("--ok-");
    for (const match of tailwind.matchAll(/(--shadow-[\w-]+):\s*var\((--ok-shadow-[\w-]+)\)/g)) {
      expect(match[1]).toBe(match[2]!.replace("--ok-", "--"));
    }
  });

  test("foundation.css utilities are exactly the ok-* set", () => {
    const source = readFileSync(`${shippedRoot}/styles/foundation.css`, "utf8");
    const names = [...source.matchAll(/@utility\s+([\w-]+)/g)].map((match) => match[1]);
    // `rounded-inner` is the one that is not named ok-*: it is a radius, and reads like the radius
    // utilities beside it.
    expect(names.sort()).toEqual([
      "ok-bare-autofill",
      "ok-edge-contrast",
      "ok-flash",
      "ok-focus-ring",
      "ok-image-cropper-grid",
      "ok-image-cropper-handle",
      "ok-image-cropper-scrim",
      "ok-image-cropper-zoom",
      "ok-loader",
      "ok-loader-bars",
      "ok-loader-dots",
      "ok-marquee-fade",
      "ok-morph",
      "ok-morph-part",
      "ok-over-content",
      "ok-popup",
      "ok-press",
      "ok-scroll-fade",
      "ok-scroll-shade",
      "ok-scrollbar",
      "ok-signature-pad",
      "ok-skeleton",
      "ok-skeleton-region",
      "ok-spinner",
      "ok-step-2xl",
      "ok-step-2xs",
      "ok-step-3xl",
      "ok-step-base",
      "ok-step-lg",
      "ok-step-sm",
      "ok-step-xl",
      "ok-step-xs",
      "ok-text",
      "ok-waterfall",
      "rounded-inner",
    ]);
  });

  test("ok-hover only applies inside @media (hover: hover)", async () => {
    const nodes = await readStyle("foundation.css");
    let found = 0;
    for (const node of nodes) {
      if (node.kind !== "rule" || !node.prelude.startsWith("@media (hover: hover)")) continue;
      for (const child of node.children) {
        if (child.kind === "rule" && child.prelude.startsWith(".ok-hover:hover")) found++;
      }
    }
    expect(found).toBe(1);
    const source = readFileSync(`${shippedRoot}/styles/foundation.css`, "utf8");
    // The one other rule is the press, which a finger needs too and which a release always ends.
    expect(source.match(/\.ok-hover[\w:-]*/g)).toEqual([
      ".ok-hover:hover:not",
      ".ok-hover:active:not",
    ]);
  });

  test("foundation.css has no bare element or universal selectors", async () => {
    const nodes = await readStyle("foundation.css");
    const selectors: string[] = [];
    walkRules(nodes, (prelude) => {
      if (prelude.startsWith("@") || prelude.startsWith("&")) return;
      // Keyframe stops are not selectors.
      if (/^(from|to|\d+%)(\s*,\s*(from|to|\d+%))*$/.test(prelude)) return;
      selectors.push(...prelude.split(/,(?![^(]*\))/).map((selector) => selector.trim()));
    });
    expect(selectors.length).toBeGreaterThan(0);
    for (const selector of selectors) {
      expect(selector).toMatch(
        /^(\[[a-z-]+(="[a-z]+")?\]|:where\(:root\)|:where\(\.(dark|light)\)|:where\(:root, \.dark, \.light(, \[data-ok-scope\](, \.ok-lit)?)?\)|\.ok-[a-z-]+|:where\(&\))/,
      );
    }
  });

  test("theme-neutral.css defines only custom properties", async () => {
    const nodes = await readStyle("theme-neutral.css");
    for (const selector of [":root", ".dark", "@theme inline"]) {
      for (const prop of Object.keys(declarations(findRule(nodes, selector))))
        expect(prop).toStartWith("--");
    }
    expect(nodes.every((node) => node.kind === "rule")).toBe(true);
  });
});
