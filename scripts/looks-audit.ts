// SPDX-License-Identifier: Apache-2.0
// Measures how consistent the three looks are. It opens /lab/looks in light and dark, LTR and RTL,
// reads the computed style of every sample and prints a table of findings; a second pass walks the
// component docs pages for borders that draw in the text color. It changes nothing and asserts
// nothing: the table is the input for the next steps.
//
//   bun run looks:audit                 builds, starts the production server, measures, stops it
//   bun run looks:audit --url http://localhost:3000   uses a server that is already running
//   bun run looks:audit --json out.json               also writes every measurement and finding
//   bun run looks:audit --skip-docs                   only the lab page
//   bun run looks:audit --skip-lab                    only the docs pages
//   bun run looks:audit --skip-focus                  without the keyboard focus pass
//   bun run looks:audit --pages input                 only the docs pages whose address has this text
import { chromium } from "@playwright/test";
import { writeFileSync } from "node:fs";

import { copiedLooks, suggest } from "./looks/copies";
import { fileOfSlot, lineWith, scanDocs, type Hit } from "./looks/docs";
import { findingsOf, grouped } from "./looks/findings";
import { MARK_CONTRAST, measureFocusLab } from "./looks/focus";
import { MODES, measureLab } from "./looks/measure";
import { arg, root, type Meta } from "./looks/shared";

// The port of the production server this script starts when it is not given `--url`.
const PORT = 3300;

async function withServer<T>(url: string | undefined, run: (base: string) => Promise<T>) {
  if (url) return run(url.replace(/\/$/, ""));
  const build = Bun.spawnSync(["bun", "--bun", "next", "build"], {
    cwd: root,
    stdout: "ignore",
    stderr: "inherit",
  });
  if (build.exitCode !== 0) throw new Error("next build failed");
  const server = Bun.spawn(["bun", "--bun", "next", "start", "--port", String(PORT)], {
    cwd: root,
    stdout: "ignore",
    stderr: "inherit",
  });
  try {
    const base = `http://localhost:${PORT}`;
    for (let tries = 0; tries < 60; tries++) {
      if ((await fetch(`${base}/en`).catch(() => null))?.ok) break;
      await Bun.sleep(500);
    }
    return await run(base);
  } finally {
    server.kill();
  }
}

const table = (head: string[], rows: string[][]) =>
  [
    `| ${head.join(" | ")} |`,
    `| ${head.map(() => "---").join(" | ")} |`,
    ...rows.map((row) => `| ${row.map((cell) => cell.replaceAll("|", "\\|")).join(" | ")} |`),
  ].join("\n");

await withServer(arg("url"), async (base) => {
  const browser = await chromium.launch({
    args: ["--no-sandbox"],
    executablePath: process.env.OKUI_CHROMIUM,
  });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  const { samples, metas, missing } = process.argv.includes("--skip-lab")
    ? { samples: [], metas: new Map<string, Meta>(), missing: [] }
    : await measureLab(page, base);
  const found = findingsOf(samples, metas);
  const groups = grouped(found);
  const focus =
    process.argv.includes("--skip-lab") || process.argv.includes("--skip-focus")
      ? []
      : await measureFocusLab(page, base);
  const hits = process.argv.includes("--skip-docs") ? [] : await scanDocs(context, base);
  await browser.close();

  const out: string[] = [];
  const count = (severity: string) => groups.filter((group) => group.severity === severity).length;
  out.push(
    `${samples.length} samples measured in ${MODES.length} modes; ${missing.length} not found.`,
    `${groups.length} findings: ${count("high")} high, ${count("medium")} medium, ${count("low")} low (${found.length} measurements).`,
    "",
    table(
      [
        "ID",
        "Severity",
        "Component",
        "Look",
        "Theme / direction",
        "Expected",
        "Measured",
        "Count",
        "File",
      ],
      groups.map((g) => [
        g.id,
        g.severity,
        g.component,
        g.look,
        g.modes,
        g.expected,
        g.measured,
        String(g.count),
        g.file,
      ]),
    ),
  );
  if (missing.length)
    out.push(
      "",
      `Not found: ${missing.slice(0, 12).join(", ")}${missing.length > 12 ? ", ..." : ""}`,
    );

  if (!process.argv.includes("--skip-docs")) {
    // The same element in every example and page is one row; the example's own line, or the
    // component's, is the place to fix it.
    const byKey = new Map<
      string,
      { hit: Hit; themes: Set<string>; pages: Set<string>; count: number }
    >();
    for (const hit of hits) {
      const key = `${hit.selector}|${hit.example}`;
      const entry = byKey.get(key) ?? { hit, themes: new Set(), pages: new Set(), count: 0 };
      entry.themes.add(hit.theme);
      entry.pages.add(hit.page);
      entry.count++;
      byKey.set(key, entry);
    }
    out.push(
      "",
      `Docs pages: ${hits.length} elements whose border follows their text color, ${byKey.size} distinct.`,
      table(
        ["Selector", "Source", "Example", "Themes", "Pages", "Count"],
        [...byKey.values()].map(({ hit, themes, pages, count }) => [
          hit.selector,
          fileOfSlot(hit.slot) || lineWith(hit.example, hit.classes),
          hit.example,
          themes.size === 2 ? "light, dark" : [...themes].join(", "),
          `${pages.size}: ${[...pages].slice(0, 2).join(", ")}${pages.size > 2 ? ", ..." : ""}`,
          String(count),
        ]),
      ),
    );
  }

  if (focus.length) {
    // The weakest mode of each field and control in each look: the mark must be at least 3:1 away from the
    // unfocused field (WCAG 1.4.11) and show on the keyboard focus.
    const weakest = new Map<string, { contrast: number; mode: string; shown: boolean }>();
    for (const m of focus) {
      const key = `${m.row}|${m.look}`;
      const old = weakest.get(key);
      const shown = m.focused && (old?.shown ?? true);
      if (!old || m.contrast < old.contrast) {
        weakest.set(key, { contrast: m.contrast, mode: m.mode, shown });
      } else {
        old.shown = shown;
      }
    }
    const failing = [...weakest.values()].filter((w) => !w.shown || w.contrast < MARK_CONTRAST);
    const names = [...new Set(focus.map((m) => m.row))];
    out.push(
      "",
      `Keyboard focus mark: ${focus.length} measurements (${names.length} fields and controls in 3 looks, ${MODES.length} modes); ${failing.length} under ${MARK_CONTRAST}:1 or not shown. Lowest contrast and the mode it was in:`,
      table(
        ["Field", "outline", "soft", "bare"],
        names.map((row) => [
          row,
          ...["outline", "soft", "bare"].map((look) => {
            const w = weakest.get(`${row}|${look}`)!;
            return `${w.contrast.toFixed(1)}:1 (${w.mode})${w.shown ? "" : " not shown"}`;
          }),
        ]),
      ),
    );
  }

  const copies = copiedLooks();
  out.push(
    "",
    `Look strings written out in more than one file: ${copies.length}.`,
    table(
      ["String", "Suggested name", "Files"],
      copies.map(([key, files]) => [
        `\`${key.slice(0, 90)}\``,
        suggest(key),
        [...files].join(", "),
      ]),
    ),
  );
  console.log(out.join("\n"));
  const json = arg("json");
  if (json)
    writeFileSync(
      json,
      JSON.stringify({ samples, metas: [...metas], groups, hits, missing }, null, 2),
    );
});
