// SPDX-License-Identifier: Apache-2.0

/**
 * The length in milliseconds of a duration token, following `var(--x)` to the base it points at
 * (`--ok-dur-hover: var(--ok-dur-fast)` is `--ok-dur-fast`'s 150). A value that is neither a
 * `<n>ms` length nor a reference to another token throws, so a raw `1.5s` or `calc()` cannot slip in.
 */
export function resolveMs(tokens: Record<string, string>, name: string): number {
  let current = name;
  for (let hops = 0; hops < 5; hops++) {
    const value = (tokens[current] ?? "").trim();
    const length = /^(\d+)ms$/.exec(value);
    if (length?.[1]) return Number.parseInt(length[1], 10);
    const ref = /^var\((--[a-z0-9-]+)\)$/.exec(value);
    if (!ref?.[1]) throw new Error(`${current}: not a ms length or a var(): "${value}"`);
    current = ref[1];
  }
  throw new Error(`${name}: reference chain too long`);
}

/** The token a use-name points at directly, or undefined when it holds a length of its own. */
export function pointsAt(tokens: Record<string, string>, name: string): string | undefined {
  return /^var\((--[a-z0-9-]+)\)$/.exec((tokens[name] ?? "").trim())?.[1];
}
