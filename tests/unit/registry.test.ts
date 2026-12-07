// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readdirSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dir, "..", "..");
const registry = await Bun.file(join(root, "registry.json")).json();

type Item = { name?: string; files?: { path: string }[] };

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

describe("registry.json", () => {
  test("parses and has the registry shape", () => {
    expect(registry.name).toBe("okui");
    expect(Array.isArray(registry.items)).toBe(true);
  });

  test("no declared file path or target uses components/ui/", () => {
    const items: Item[] = registry.items;
    const paths = items.flatMap((item) =>
      (item.files ?? []).flatMap((file) => [file.path, (file as { target?: string }).target ?? ""]),
    );
    for (const path of paths) expect(path).not.toContain("components/ui/");
  });

  test("no file under registry/ lives in components/ui/", () => {
    for (const file of walk(join(root, "registry"))) {
      expect(file.replaceAll("\\", "/")).not.toContain("components/ui/");
    }
  });
});
