// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

import { CHART_PALETTES } from "../../registry/okui/lib/chart-core";

const css = readFileSync("app/globals.css", "utf8");

// The docs stage sets `--ok-series-N` on a chart preview for its System | Custom switch. The values
// are written in globals.css (the site never loads chart-core for it), so this keeps them equal to
// the palettes the charts ship.
function seriesOf(mode: "system" | "custom") {
  const block = css.match(
    new RegExp(`\\.stage-canvas\\[data-chart-colors="${mode}"\\]\\s*\\{([^}]*)\\}`),
  );
  expect(block).not.toBeNull();
  return [...block![1]!.matchAll(/--ok-series-(\d):\s*([^;]+);/g)]
    .sort((a, b) => Number(a[1]) - Number(b[1]))
    .map((match) => match[2]!.trim());
}

describe("chart preview colors", () => {
  test("System is the theme palette", () => {
    expect(seriesOf("system")).toEqual([...CHART_PALETTES.theme]);
  });

  test("Custom is the default colorful palette", () => {
    expect(seriesOf("custom")).toEqual([...CHART_PALETTES.default]);
  });
});
