import { expect, test } from "bun:test";

// `registry:sync` copies foundation.css into the registry item keyed by each rule's prelude, so a
// second top-level `@layer ok { }` block replaces the first one's rules instead of adding to them.
test("foundation.css has one @layer ok block, so the registry item keeps every rule in it", async () => {
  const css = await Bun.file("registry/okui/styles/foundation.css").text();
  expect(css.match(/^@layer ok \{/gm)?.length).toBe(1);

  const registry = (await Bun.file("registry.json").json()) as {
    items: { name: string; css?: Record<string, Record<string, unknown>> }[];
  };
  const layer = registry.items.find((item) => item.name === "foundation")?.css?.["@layer ok"];
  expect(Object.keys(layer ?? {})).toContain(".ok-beam");
  expect(Object.keys(layer ?? {})).toContain("[data-slot], [data-slot] *");
});
