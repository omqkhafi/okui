// SPDX-License-Identifier: Apache-2.0

// Reads the text of an error's `stack` into a header and frames. V8 (Chrome, Node, Bun, Edge) writes
// `    at fn (file:line:col)`, Firefox and Safari write `fn@file:line:col`. A line that is neither is
// kept in the header, so nothing a runtime says is lost. It reads text and runs nothing.

type StackFrame = {
  /** The line as it was written, trimmed. */
  raw: string;
  /** The function, with its class when there is one: `Foo.render`, `new Foo`, `async load`. */
  fn?: string;
  /** The file, address or `native`, as written. */
  file?: string;
  line?: number;
  column?: number;
  /** Written by the runtime itself, with no file: `native`, `[native code]`. */
  native: boolean;
  /** Not your code: a package, the runtime or the framework. See `isInternalFrame`. */
  internal: boolean;
};

type ParsedStack = {
  /** The error's name, such as `TypeError`. Empty when the text does not start with one. */
  name: string;
  /** What follows the name, with its further lines. */
  message: string;
  frames: StackFrame[];
};

const V8 = /^\s*at\s+(?:(async)\s+)?(?:(.+?)\s+\((.*)\)|(.+?))\s*$/;
const GECKO = /^\s*(.*?)@(.*)\s*$/;
const LOCATION = /^(.*?)(?::(\d+))?(?::(\d+))?$/;

/** Frames of packages, the runtime and the bundler, which are rarely where a mistake is. */
const INTERNAL =
  /(^|[\\/])node_modules[\\/]|^node:|^bun:|^internal[\\/]|^webpack-internal:|^webpack:\/\/\/?(?:\(.*\)\/)?(?:\.\/)?node_modules|\bwebpack\/runtime\b|\[native code\]|^native$|\.next[\\/]|\/\.pnpm\/|^<anonymous>$/;

function splitLocation(text: string): Pick<StackFrame, "file" | "line" | "column" | "native"> {
  const value = text.trim();
  if (!value) return { native: false };
  if (value === "native" || value === "[native code]") return { file: value, native: true };
  const found = LOCATION.exec(value);
  if (!found) return { file: value, native: false };
  const [, file, line, column] = found;
  // `file:12:3` has both; `C:\a\b.ts` has a drive and no numbers, which `LOCATION` keeps whole.
  if (line === undefined) return { file: value, native: false };
  if (column === undefined) return { file, line: Number(line), native: false };
  return { file, line: Number(line), column: Number(column), native: false };
}

/** True for a frame that is not your code. Pass your own as `internal` to `parseStack` to replace it. */
function isInternalFrame(frame: Pick<StackFrame, "file" | "native">): boolean {
  if (frame.native) return true;
  return frame.file ? INTERNAL.test(frame.file) : false;
}

function frameOf(line: string): StackFrame | undefined {
  const v8 = V8.exec(line);
  if (v8) {
    const [, async, withName, location, bare] = v8;
    const place = splitLocation(withName ? (location ?? "") : (bare ?? ""));
    // `at fn (<anonymous>)` has a name and no place; `at <anonymous>` has a place and no name.
    const fn = withName ? `${async ? "async " : ""}${withName}` : async ? "async" : undefined;
    return { raw: line.trim(), fn, ...place, internal: false };
  }
  const gecko = GECKO.exec(line);
  const where = gecko?.[2] ?? "";
  if (gecko && (/:\d+/.test(where) || where.includes("[native code]"))) {
    return {
      raw: line.trim(),
      fn: gecko[1] || undefined,
      ...splitLocation(where),
      internal: false,
    };
  }
  return undefined;
}

/**
 * Reads an error's `stack` text. Lines before the first frame are the header: its first word,
 * when it ends in a colon, is the `name`, and the rest, with any later lines, the `message`. Pass
 * `internal` to decide which frames are not yours; by default packages, the runtime and the bundler.
 */
function parseStack(
  text: string,
  internal: (frame: StackFrame) => boolean = isInternalFrame,
): ParsedStack {
  const head: string[] = [];
  const frames: StackFrame[] = [];
  for (const line of text.replace(/\r\n?/g, "\n").split("\n")) {
    const frame = line.trim() ? frameOf(line) : undefined;
    if (frame) {
      frame.internal = internal(frame);
      frames.push(frame);
    } else if (frames.length === 0) {
      head.push(line);
    }
    // A line after the first frame that is not a frame (a `Caused by:` line) is not shown.
  }
  const header = head.join("\n").trim();
  const split = /^([\w$.]+):\s?([\s\S]*)$/.exec(header);
  return split
    ? { name: split[1] ?? "", message: (split[2] ?? "").trim(), frames }
    : { name: "", message: header, frames };
}

export { isInternalFrame, parseStack };
export type { ParsedStack, StackFrame };
