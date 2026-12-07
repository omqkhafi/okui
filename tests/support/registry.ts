// SPDX-License-Identifier: Apache-2.0
import { readFileSync } from "node:fs";
import { join } from "node:path";

// The files /r must serve: the index and one JSON file per item in registry.json.
export function registryEndpoints(): { path: string; file: string }[] {
  const registry = JSON.parse(
    readFileSync(join(import.meta.dir, "..", "..", "registry.json"), "utf8"),
  ) as {
    items: { name: string }[];
  };
  return [
    { path: "/r/registry.json", file: "registry.json" },
    ...registry.items.map(({ name }) => ({ path: `/r/${name}.json`, file: `${name}.json` })),
  ];
}
