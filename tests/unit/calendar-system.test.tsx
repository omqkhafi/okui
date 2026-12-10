// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToString } from "react-dom/server";

import { Calendar } from "../../registry/okui/components/calendar";

const registry = JSON.parse(readFileSync("registry.json", "utf8")) as {
  items: { name: string; dependencies?: string[]; files?: { path: string; target: string }[] }[];
};
const item = registry.items.find((entry) => entry.name === "calendar")!;

describe("Calendar systems", () => {
  test("a Gregorian calendar renders as before, with no system mark", () => {
    const html = renderToString(<Calendar defaultValue="2026-11-12" />);
    expect(html).toContain('data-slot="calendar"');
    expect(html).not.toContain("data-system");
  });

  test("another system holds its place while its package loads", () => {
    for (const calendar of ["hijri", "persian", "buddhist", "ethiopic", "hebrew"] as const) {
      const html = renderToString(<Calendar calendar={calendar} defaultValue="2026-11-12" />);
      // The Gregorian grid of UI SDK is not drawn for it.
      expect(html).not.toContain('data-slot="calendar-grid"');
    }
  });

  test("the calendar item ships the system file and pins every DayPicker package", () => {
    expect(item.files?.map((file) => file.target)).toContain("lib/okui/calendar-system.tsx");
    for (const name of ["react", "hijri", "persian", "buddhist", "ethiopic", "hebrew"]) {
      expect(item.dependencies).toContain(`@daypicker/${name}@10.0.2`);
    }
  });

  test("the system file loads each package on demand, never at the top", () => {
    const source = readFileSync("registry/okui/lib/calendar-system.tsx", "utf8");
    expect(source).not.toMatch(
      /^import[^;]*from "@daypicker\/(hijri|persian|buddhist|ethiopic|hebrew)"/m,
    );
    expect(source).toMatch(/import\("@daypicker\/hijri"\)/);
    const calendar = readFileSync("registry/okui/components/calendar.tsx", "utf8");
    expect(calendar).toMatch(/React\.lazy\(\(\) => import\("@\/lib\/okui\/calendar-system"\)\)/);
  });
});
