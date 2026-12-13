// SPDX-License-Identifier: Apache-2.0
// What the pieces of the looks audit pass to each other. See `scripts/looks-audit.ts`.
import { join } from "node:path";

export const root = join(import.meta.dir, "..", "..");

/** The value after `--name` on the command line; an empty string for a flag with none. */
export const arg = (name: string) => {
  const at = process.argv.indexOf(`--${name}`);
  return at < 0 ? undefined : (process.argv[at + 1] ?? "");
};

export type Rgba = [number, number, number, number];
export type Measure = {
  height: number;
  radius: number;
  radiusEnd: number;
  /** none, transparent, hairline, strong, text-color or other. */
  edge: string;
  edgeWidth: number;
  /** `border` or `ring` (an inset shadow drawn as the line). */
  edgeVia: string;
  fill: string;
  shadow: boolean;
  shadowText: string;
  edgeContrast: number | null;
  fillContrast: number | null;
  expectedHeight: number | null;
  expectedRadius: number | null;
};
export type Sample = Measure & { row: string; look: string; mode: string };
export type Meta = Record<string, string>;
export type Finding = {
  severity: "high" | "medium" | "low";
  row: string;
  component: string;
  look: string;
  mode: string;
  check: string;
  /** What it was expected to be, with no sizes or colors in it: findings with the same key are one. */
  kind: string;
  measured: string;
  size: string;
  file: string;
};
