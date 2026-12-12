// SPDX-License-Identifier: Apache-2.0

/** The protocols a link field accepts, unless it is told others. */
export const DEFAULT_PROTOCOLS: readonly string[] = ["https", "http"];

/** Named lists of protocols, for `protocols="database"` and `protocols="web"`. */
export const PROTOCOL_SETS = {
  web: DEFAULT_PROTOCOLS,
  database: [
    "postgres",
    "postgresql",
    "mysql",
    "mariadb",
    "mongodb",
    "mongodb+srv",
    "redis",
    "rediss",
    "amqp",
    "amqps",
  ],
} as const satisfies Record<string, readonly string[]>;

export type ProtocolSet = keyof typeof PROTOCOL_SETS;

/** The list a `protocols` value stands for: a name from `PROTOCOL_SETS`, or the list itself. */
export function resolveProtocols(
  protocols: readonly string[] | ProtocolSet = DEFAULT_PROTOCOLS,
): readonly string[] {
  return typeof protocols === "string" ? PROTOCOL_SETS[protocols] : protocols;
}

/** The protocols whose links open in a tab. The rest (`redis://`, `postgres://`) are for a client,
 * not for a browser. */
export const OPENABLE_PROTOCOLS: readonly string[] = ["https", "http", "mailto", "tel"];

/** The protocol written in front of a link that has none, when none was asked for: `https` if the
 * field accepts it, else `http`, else none. Guessing a database from a bare host would be wrong. */
export function defaultProtocol(allowed: readonly string[]): string | false {
  const names = allowed.map((one) => one.toLowerCase());
  return names.includes("https") ? "https" : names.includes("http") ? "http" : false;
}

/** The name of the protocol of a link, in lower case, or `null` when it has none. */
export function protocolOf(value: string): string | null {
  const match = /^([a-z][a-z0-9+.-]*):/i.exec(value.trim());
  return match && hasProtocol(value.trim()) ? match[1]!.toLowerCase() : null;
}

// A link has a protocol when it says so with `//` after the name, or it is one of the few that do
// not use `//`. A bare `localhost:3000` or `example.com:8080` has none: what is before the colon
// is a host.
const WITH_SLASHES = /^[a-z][a-z0-9+.-]*:\/\//i;
const WITHOUT_SLASHES = /^(mailto|tel|sms|javascript|data|file|blob):/i;

export function hasProtocol(value: string): boolean {
  return WITH_SLASHES.test(value) || WITHOUT_SLASHES.test(value);
}

export type CompleteOptions = {
  /** The protocol put in front of a link that has none: `"https"`, `"redis"`, any name. `false`
   * puts nothing. */
  protocol?: string | false;
  /** Trims, writes the protocol and the host in lower case, and drops a lone trailing slash. */
  normalize?: boolean;
};

/** What a link field holds once the person leaves it: the protocol added, and the link tidied. */
export function completeUrl(
  value: string,
  { protocol = "https", normalize = true }: CompleteOptions = {},
): string {
  let next = normalize ? value.trim() : value;
  if (next.trim() === "") return next;
  if (protocol !== false && !hasProtocol(next.trim())) next = `${protocol}://${next.trim()}`;
  if (!normalize) return next;
  const match = /^([a-z][a-z0-9+.-]*:)\/\/([^/?#]*)(.*)$/i.exec(next);
  if (!match) return next;
  const [, scheme, authority, rest] = match;
  // The path, the user and the password are the person's: a password is case sensitive. Only the
  // protocol and the host are not.
  const at = authority!.lastIndexOf("@");
  const host = authority!.slice(at + 1).toLowerCase();
  return `${scheme!.toLowerCase()}//${authority!.slice(0, at + 1)}${host}${rest === "/" ? "" : rest}`;
}

// Protocols with no host to speak of: a file, a database in a file, a message, a script.
const NO_HOST = new Set([
  "file",
  "sqlite",
  "unix",
  "data",
  "mailto",
  "tel",
  "sms",
  "javascript",
  "blob",
]);
const HOST = /^(?:[^\s:@,/?#[\]]+|\[[0-9a-f:.]+\])(?::\d{1,5})?$/i;

// A connection string may name several hosts, `postgresql://a:5432,b:5432/db` or
// `mongodb://a:27017,b:27017/db`, which `URL` does not read. Each host is checked, and the first
// stands for them all so the rest of the link is checked as a link.
function severalHosts(text: string): URL | null {
  const match = /^([a-z][a-z0-9+.-]*:\/\/)([^/?#]*)(.*)$/i.exec(text);
  if (!match) return null;
  const [, head, authority, rest] = match;
  const at = authority!.lastIndexOf("@");
  const hosts = authority!.slice(at + 1).split(",");
  if (hosts.length < 2 || !hosts.every((host) => HOST.test(host))) return null;
  try {
    return new URL(`${head}${authority!.slice(0, at + 1)}${hosts[0]}${rest}`);
  } catch {
    return null;
  }
}

/** Why a link is not accepted, or `null` when it is. */
export function urlProblem(
  value: string,
  protocols: readonly string[] | ProtocolSet = DEFAULT_PROTOCOLS,
): "empty" | "invalid" | "protocol" | null {
  const allowed = resolveProtocols(protocols);
  const text = value.trim();
  if (text === "") return "empty";
  let url: URL;
  try {
    url = new URL(text);
  } catch {
    const several = severalHosts(text);
    if (!several) return "invalid";
    url = several;
  }
  const name = url.protocol.slice(0, -1).toLowerCase();
  if (!allowed.map((one) => one.toLowerCase()).includes(name)) return "protocol";
  if (name === "http" || name === "https") {
    const host = url.hostname;
    const real = host.includes(".") || host === "localhost" || host.startsWith("[");
    if (!real) return "invalid";
  } else if (/^[a-z][a-z0-9+.-]*:\/\//i.test(text) && !NO_HOST.has(name) && url.host === "") {
    // `redis://` with nothing after it names no server.
    return "invalid";
  }
  return null;
}
