// SPDX-License-Identifier: Apache-2.0
// The four package managers the install instructions are written in, for people who use OKUI.
export const PACKAGE_MANAGERS = [
  { name: "bun", run: "bunx --bun shadcn@latest", add: "bun add" },
  { name: "npm", run: "npx shadcn@latest", add: "npm install" },
  { name: "pnpm", run: "pnpm dlx shadcn@latest", add: "pnpm add" },
  { name: "yarn", run: "yarn dlx shadcn@latest", add: "yarn add" },
] as const;

export type PackageManager = (typeof PACKAGE_MANAGERS)[number];
