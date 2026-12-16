// SPDX-License-Identifier: Apache-2.0
// The findings: what was measured, read against the rule of the three looks.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { root, type Finding, type Meta, type Sample } from "./shared";

const near = (a: number | null, b: number | null, tolerance = 0.5) =>
  a !== null && b !== null && Math.abs(a - b) <= tolerance;
const px = (value: number | null) => (value === null ? "-" : `${+value.toFixed(2)}px`);
const NEIGHBOURS = new Set(["field", "action"]);
// What the three looks change. The others keep one look in every column.
const FOLLOWS = new Set(["field", "surface", "popup", "action"]);

const NEEDLES: Record<string, RegExp> = {
  height: /h-\(--ok-control|size-\(--ok-control|--ok-segmented-h|min-h-/,
  radius: /rounded-\(--ok-radius|rounded-\[var\(--ok-radius|--ok-segmented-radius|--ok-radius-self/,
  edge: /border-border|border-\(--ok-edge\)|--ok-edge|\bborder\b/,
  fill: /\bbg-(muted|input|card|secondary|popover)/,
  shadow: /shadow/,
};

const sourceLines = new Map<string, string[]>();
function locate(file: string, check: string, extra?: RegExp) {
  const lines = sourceLines.get(file) ?? readFileSync(join(root, file), "utf8").split("\n");
  sourceLines.set(file, lines);
  const needle = extra ?? NEEDLES[check.split(":")[0]!];
  const at = lines.findIndex((line) => needle?.test(line) && !line.trimStart().startsWith("//"));
  return at < 0 ? file : `${file}:${at + 1}`;
}

export function findingsOf(samples: Sample[], metas: Map<string, Meta>) {
  const found: Finding[] = [];
  const add = (
    sample: Sample,
    severity: Finding["severity"],
    check: string,
    kind: string,
    measured: string,
    extra?: RegExp,
  ) => {
    const meta = metas.get(sample.row)!;
    found.push({
      severity,
      row: sample.row,
      component: [meta.component, meta.variant].filter(Boolean).join(" "),
      look: sample.look,
      mode: sample.mode,
      check,
      kind,
      measured,
      size: meta.size ?? "",
      file: locate(meta.file!, check, extra),
    });
  };

  for (const sample of samples) {
    const meta = metas.get(sample.row)!;
    const neighbours = NEIGHBOURS.has(meta.group!);
    const { look } = sample;

    if (sample.expectedHeight !== null && !near(sample.height, sample.expectedHeight)) {
      const gap = Math.abs(sample.height - sample.expectedHeight);
      add(
        sample,
        gap >= 1 && neighbours ? "high" : "medium",
        "height",
        "height is the control token of its size",
        `${meta.size}: ${px(sample.height)} against ${px(sample.expectedHeight)}`,
      );
    }
    if (
      sample.expectedRadius !== null &&
      look !== "bare" &&
      !near(sample.radius, sample.expectedRadius)
    ) {
      const gap = Math.abs(sample.radius - sample.expectedRadius);
      add(
        sample,
        gap >= 2 && neighbours ? "high" : "medium",
        "radius",
        "radius is the radius token of its size",
        `${meta.size ?? "-"}: ${px(sample.radius)} against ${px(sample.expectedRadius)}`,
      );
    }

    // An edge that resolves to the text color is never the intended one: there is no global rule.
    if (sample.edge === "text-color") {
      add(
        sample,
        "high",
        "edge:text-color",
        "an edge in a border color",
        `edge is the text color (${px(sample.edgeWidth)})`,
        /[" ]border[" ](?!.*border-(?:border|transparent|\(|\[))/,
      );
    } else if (meta.role) {
      // A component that follows the look draws what the look says; the others one edge in all.
      const follows = FOLLOWS.has(meta.group!);
      if (follows || look === "outline") {
        const wanted =
          look === "outline" ? (meta.role === "interactive" ? "strong" : "hairline") : "no edge";
        const drawn = !["none", "transparent"].includes(sample.edge);
        const ok = wanted === "no edge" ? !drawn : sample.edge === wanted;
        const edgeText = `${sample.edge}${drawn ? ` ${px(sample.edgeWidth)} via ${sample.edgeVia}` : ""}, ${sample.edgeContrast?.toFixed(2) ?? "-"}:1`;
        if (!ok) {
          add(
            sample,
            meta.role === "interactive" && look === "outline" ? "high" : "medium",
            "edge",
            `${follows ? look : "rest"} ${meta.role} edge is ${wanted}`,
            edgeText,
          );
        } else if (
          look === "outline" &&
          meta.role === "interactive" &&
          sample.edgeContrast !== null &&
          sample.edgeContrast < 3
        ) {
          add(sample, "high", "edge:contrast", "interactive edge has 3:1", edgeText);
        }
      }
    }

    if (sample.edge !== "none" && sample.edge !== "transparent" && !near(sample.edgeWidth, 1)) {
      add(
        sample,
        "low",
        "edge:width",
        "a rest edge is 1px",
        `${px(sample.edgeWidth)} ${sample.edge}`,
      );
    }
    if (!near(sample.radius, sample.radiusEnd) && sample.radius !== 0 && sample.radiusEnd !== 0) {
      add(
        sample,
        "low",
        "radius:corners",
        "the corners of a box match",
        `${px(sample.radius)} and ${px(sample.radiusEnd)}`,
      );
    }

    if (!meta.role || !FOLLOWS.has(meta.group!)) continue;
    // Fill by what it sits on, in soft; none in bare.
    if (look === "soft" && meta.softFill) {
      const wanted = meta.softFill.split("|");
      if (!wanted.includes(sample.fill)) {
        const share = wanted.some((name) => sample.fill.startsWith(`${name}/`));
        add(
          sample,
          share ? "low" : "medium",
          "fill",
          `soft fill is ${wanted.join(" or ")}`,
          sample.fill,
        );
      }
    }
    if (look === "bare" && sample.fill !== "transparent") {
      add(sample, "medium", "fill", "bare has no fill", sample.fill);
    }
    if (look === "bare" && sample.shadow) {
      add(sample, "medium", "shadow", "bare has no shadow", sample.shadowText);
    }
    if (look === "outline" && sample.shadow && meta.group !== "popup") {
      add(sample, "low", "shadow", "outline rests flat without depth", sample.shadowText);
    }
  }

  // The box must not change with the look: a size is the same height in the three columns.
  for (const row of new Set(samples.map((sample) => sample.row))) {
    const meta = metas.get(row)!;
    if (!FOLLOWS.has(meta.group!) || !meta.height) continue;
    for (const mode of new Set(samples.map((sample) => sample.mode))) {
      const set = samples.filter((sample) => sample.row === row && sample.mode === mode);
      const base = set.find((sample) => sample.look === "outline");
      if (!base) continue;
      for (const other of set) {
        if (other === base) continue;
        if (!near(other.height, base.height)) {
          add(
            other,
            NEIGHBOURS.has(meta.group!) && Math.abs(other.height - base.height) >= 1
              ? "high"
              : "medium",
            "look-height",
            `${other.look} keeps the height of outline`,
            `${meta.size}: ${px(other.height)} against ${px(base.height)}`,
          );
        }
        if (other.look === "soft" && !near(other.radius, base.radius)) {
          add(
            other,
            "medium",
            "look-radius",
            "soft keeps the radius of outline",
            `${meta.size}: ${px(other.radius)} against ${px(base.radius)}`,
          );
        }
      }
    }
  }
  return found;
}

const RANK = { high: 0, medium: 1, low: 2 } as const;

export type Group = {
  id: string;
  severity: Finding["severity"];
  component: string;
  look: string;
  modes: string;
  expected: string;
  measured: string;
  count: number;
  file: string;
};

export function grouped(found: Finding[]): Group[] {
  const groups = new Map<string, Finding[]>();
  for (const one of found) {
    const key = [one.component, one.look, one.check, one.kind].join("|");
    groups.set(key, [...(groups.get(key) ?? []), one]);
  }
  const all = [...groups.values()].map((list): Group => {
    const first = list[0]!;
    const modes = [...new Set(list.map((one) => one.mode))];
    const measured = [...new Set(list.map((one) => one.measured))];
    return {
      id: "",
      severity: list.map((one) => one.severity).sort((a, b) => RANK[a] - RANK[b])[0]!,
      component: first.component,
      look: first.look,
      modes: modes.length === 4 ? "all four" : modes.join(", "),
      expected: first.kind,
      measured:
        measured.length > 4
          ? `${measured.slice(0, 4).join("; ")}; +${measured.length - 4}`
          : measured.join("; "),
      count: list.length,
      file: first.file,
    };
  });
  all.sort(
    (a, b) =>
      RANK[a.severity] - RANK[b.severity] ||
      a.component.localeCompare(b.component) ||
      a.look.localeCompare(b.look),
  );
  all.forEach((group, i) => (group.id = `F-${String(i + 1).padStart(2, "0")}`));
  return all;
}
