// SPDX-License-Identifier: Apache-2.0
import { join } from "node:path";

import { run } from "./run";

export const repoRoot = join(import.meta.dir, "..", "..", "..");

// Builds public/r from registry.json and serves it. Hosts reach it through a `@okui` registry entry.
export async function serveRegistry(log: string) {
  await run(["bun", "run", "registry:build"], { cwd: repoRoot, log });
  const root = join(repoRoot, "public", "r");
  const server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    async fetch(request) {
      const name = new URL(request.url).pathname.replace(/^\/+/, "");
      if (!/^[\w-]+\.json$/.test(name)) return new Response("not found", { status: 404 });
      const file = Bun.file(join(root, name));
      return (await file.exists())
        ? new Response(file)
        : new Response("not found", { status: 404 });
    },
  });
  const origin = `http://127.0.0.1:${server.port}`;
  return {
    origin,
    // The value a host puts under `registries["@okui"]` in components.json.
    template: `${origin}/{name}.json`,
    itemUrl: (item: string) => `${origin}/${item}.json`,
    stop: () => server.stop(true),
  };
}

export type ServedRegistry = Awaited<ReturnType<typeof serveRegistry>>;
