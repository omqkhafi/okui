// SPDX-License-Identifier: Apache-2.0

// An install command for one package manager, written for the others. It reads one command in the
// npm form and says what bun, pnpm and yarn call the same thing. A command it does not know is
// returned as it is for all four, so nothing is ever guessed wrong.

export type PackageManager = "bun" | "pnpm" | "npm" | "yarn";

export const PACKAGE_MANAGERS: readonly PackageManager[] = ["bun", "pnpm", "npm", "yarn"];

export type PackageCommands = Record<PackageManager, string>;

const same = (command: string): PackageCommands => ({
  bun: command,
  pnpm: command,
  npm: command,
  yarn: command,
});

// A flag of `npm install`, as each manager spells it. `undefined` leaves the flag out.
const FLAGS: Record<string, Partial<Record<PackageManager, string>>> = {
  "-D": { bun: "-d", pnpm: "-D", yarn: "-D" },
  "--save-dev": { bun: "-d", pnpm: "-D", yarn: "-D" },
  "-E": { bun: "-E", pnpm: "-E", yarn: "-E" },
  "--save-exact": { bun: "-E", pnpm: "-E", yarn: "-E" },
  "-g": { bun: "-g", pnpm: "-g" },
  "--global": { bun: "-g", pnpm: "-g" },
};

function install(words: string[]): PackageCommands {
  const global = words.some((word) => word === "-g" || word === "--global");
  const rest = (manager: PackageManager) =>
    words
      .map((word) => (word in FLAGS ? FLAGS[word]![manager] : word))
      .filter((word): word is string => Boolean(word));
  const verb = (manager: PackageManager) => {
    if (words.every((word) => word in FLAGS) && !global) return "install";
    return manager === "yarn" && global ? "global add" : "add";
  };
  const line = (manager: PackageManager) => [manager, verb(manager), ...rest(manager)].join(" ");
  return {
    bun: line("bun"),
    pnpm: line("pnpm"),
    npm: ["npm", "install", ...words].join(" "),
    yarn: line("yarn"),
  };
}

/**
 * The same command for each package manager. It understands `npm install` (and `i`, `add`, with
 * `-D` and `-g`), `npm uninstall`, `npm ci`, `npm run`, `npm test`, `npm start`, `npm create` and
 * `npm init <name>`, and `npx`. Anything else is the same for all four.
 */
export function convertNpmCommand(command: string): PackageCommands {
  const text = command.trim().replace(/\s+/g, " ");
  const words = text.split(" ");
  const [head, verb, ...rest] = words;
  if (head === "npx") {
    const args = words.slice(1).filter((word) => word !== "-y" && word !== "--yes");
    const tail = args.join(" ");
    // `npx create-next-app` is `create next-app` in the managers that have a `create`.
    const create = args[0]?.match(/^create-(.+)$/);
    const made = create ? ["create", create[1], ...args.slice(1)].join(" ") : undefined;
    return {
      bun: `bunx --bun ${tail}`,
      pnpm: made ? `pnpm ${made}` : `pnpm dlx ${tail}`,
      npm: text,
      yarn: made ? `yarn ${made}` : `yarn dlx ${tail}`,
    };
  }
  if (head !== "npm" || !verb) return same(text);
  if (["install", "i", "add"].includes(verb)) return install(rest);
  if (["uninstall", "remove", "rm", "un"].includes(verb) && rest.length) {
    const tail = rest.join(" ");
    return {
      bun: `bun remove ${tail}`,
      pnpm: `pnpm remove ${tail}`,
      npm: text,
      yarn: `yarn remove ${tail}`,
    };
  }
  if (verb === "ci") {
    return {
      bun: "bun install --frozen-lockfile",
      pnpm: "pnpm install --frozen-lockfile",
      npm: text,
      yarn: "yarn install --immutable",
    };
  }
  if (verb === "run" || verb === "run-script" || verb === "test" || verb === "start") {
    const script = verb === "run" || verb === "run-script" ? rest : [verb, ...rest];
    // What follows `--` is for the script, and the other managers need no mark to pass it on.
    const args = script.filter((word) => word !== "--").join(" ");
    return {
      bun: `bun run ${args}`,
      pnpm: `pnpm run ${args}`,
      npm: text,
      yarn: `yarn ${args}`,
    };
  }
  if ((verb === "create" || verb === "init") && rest.length) {
    const tail = rest.join(" ");
    return {
      bun: `bun create ${tail}`,
      pnpm: `pnpm create ${tail}`,
      npm: text,
      yarn: `yarn create ${tail}`,
    };
  }
  return same(text);
}
