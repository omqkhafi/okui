// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Input } from "../../registry/okui/components/input";
import { UrlInput } from "../../registry/okui/components/url-input";
import {
  completeUrl,
  defaultProtocol,
  hasProtocol,
  protocolOf,
  resolveProtocols,
  urlProblem,
} from "../../registry/okui/lib/url";

const html = (props: Record<string, unknown>) =>
  renderToStaticMarkup(<UrlInput aria-label="Website" {...props} />);

describe("completeUrl", () => {
  test("writes https in front of a link that has no protocol", () => {
    expect(completeUrl("example.com")).toBe("https://example.com");
    expect(completeUrl("example.com/a?b=1")).toBe("https://example.com/a?b=1");
  });

  test("a host with a port is not a protocol", () => {
    expect(hasProtocol("localhost:3000")).toBe(false);
    expect(completeUrl("localhost:3000")).toBe("https://localhost:3000");
    expect(completeUrl("example.com:8080/x")).toBe("https://example.com:8080/x");
  });

  test("leaves a link that has one alone, and the other protocol when asked", () => {
    expect(completeUrl("http://example.com")).toBe("http://example.com");
    expect(completeUrl("example.com", { protocol: "http" })).toBe("http://example.com");
    expect(completeUrl("mailto:a@b.com")).toBe("mailto:a@b.com");
  });

  test("protocol false writes none", () => {
    expect(completeUrl("example.com", { protocol: false })).toBe("example.com");
  });

  test("normalizes: trims, lower-cases the protocol and host, drops a lone slash, keeps the path", () => {
    expect(completeUrl("  HTTPS://Example.COM/  ")).toBe("https://example.com");
    expect(completeUrl("Example.com/Path/Ab")).toBe("https://example.com/Path/Ab");
    expect(completeUrl("https://example.com/a/")).toBe("https://example.com/a/");
  });

  test("normalize false leaves what was typed, but still writes the protocol", () => {
    expect(completeUrl("Example.com/", { normalize: false })).toBe("https://Example.com/");
  });

  test("an empty link stays empty", () => {
    expect(completeUrl("")).toBe("");
    expect(completeUrl("   ")).toBe("");
  });
});

describe("urlProblem", () => {
  test("accepts https and http links", () => {
    expect(urlProblem("https://example.com")).toBeNull();
    expect(urlProblem("http://localhost:3000/x")).toBeNull();
    expect(urlProblem("https://مثال.السعودية/صفحة")).toBeNull();
  });

  test("refuses another protocol unless it is allowed", () => {
    expect(urlProblem("javascript:alert(1)")).toBe("protocol");
    expect(urlProblem("ftp://example.com")).toBe("protocol");
    expect(urlProblem("mailto:a@b.com", ["mailto"])).toBeNull();
    expect(urlProblem("http://example.com", ["https"])).toBe("protocol");
  });

  test("refuses what is not a link, and a host with no dot", () => {
    expect(urlProblem("not a link")).toBe("invalid");
    expect(urlProblem("https://x")).toBe("invalid");
  });

  test("empty is its own answer", () => {
    expect(urlProblem("")).toBe("empty");
  });
});

describe("a url Input", () => {
  test("has the link icon by default, and icon={false} takes it away", () => {
    expect(html({})).toContain("data-ok-icon");
    expect(html({ icon: false })).not.toContain("data-ok-icon");
  });

  test("reads left to right and none of the url options reach the DOM", () => {
    const out = html({ protocol: "http", protocols: ["https"], normalize: false, openable: true });
    expect(out).toContain('dir="ltr"');
    for (const name of ["protocol", "protocols", "normalize", "openable"]) {
      expect(out.toLowerCase()).not.toContain(`${name}=`);
    }
  });

  test("has no open button until there is a link to open", () => {
    expect(html({ openable: true })).not.toContain("noopener");
  });

  test("an open button opens a link in a new tab, safely, with a name", () => {
    const out = html({ openable: true, defaultValue: "example.com" });
    expect(out).toContain('href="https://example.com"');
    expect(out).toContain('target="_blank"');
    expect(out).toContain('rel="noopener noreferrer"');
    expect(out).toContain('aria-label="Open link"');
  });

  test("it will not open a link the field does not accept", () => {
    expect(html({ openable: true, defaultValue: "javascript:alert(1)" })).not.toContain("noopener");
    expect(
      html({ openable: true, defaultValue: "http://example.com", protocols: ["https"] }),
    ).not.toContain("noopener");
  });

  test("with a prefix, the link is the prefix and what is typed", () => {
    const out = html({ openable: true, prefix: "https://", defaultValue: "example.com" });
    expect(out).toContain('href="https://example.com"');
  });

  test("with a prefix the browser does not check the typed part as a link, and it stays at the left", () => {
    const out = html({ prefix: "https://" });
    expect(out).toContain('type="text"');
    expect(out).toContain('inputMode="url"');
    expect(out).toContain('dir="ltr"');
  });

  test("other types ignore the url options", () => {
    const out = renderToStaticMarkup(<Input aria-label="x" type="text" />);
    expect(out).not.toContain("noopener");
  });
});

describe("other protocols", () => {
  const db = "database";

  test("tidying leaves the user and the password alone, they are case sensitive", () => {
    expect(completeUrl("POSTGRES://Admin:PaSs@DB.Example.com:5432/App")).toBe(
      "postgres://Admin:PaSs@db.example.com:5432/App",
    );
  });

  test("a protocol can be any name", () => {
    expect(completeUrl("localhost:6379", { protocol: "redis" })).toBe("redis://localhost:6379");
    expect(completeUrl("db.example.com:5432/app", { protocol: "postgres" })).toBe(
      "postgres://db.example.com:5432/app",
    );
  });

  test("the database list takes the usual connection strings", () => {
    for (const link of [
      "postgres://user:pa%40ss@db.example.com:5432/app?sslmode=require",
      "postgresql://localhost/db",
      "redis://localhost:6379/0",
      "redis://:secret@cache.internal:6379",
      "rediss://default:tok@host.upstash.io:6379",
      "mongodb+srv://u:p@cluster0.abc.mongodb.net/db",
      "mysql://root@127.0.0.1:3306/db",
      "amqps://guest:guest@mq.example.com/vhost",
    ]) {
      expect({ link, problem: urlProblem(link, db) }).toEqual({ link, problem: null });
    }
  });

  test("several hosts in one connection string are read, each checked", () => {
    expect(urlProblem("mongodb://h1:27017,h2:27017/db?replicaSet=rs0", db)).toBeNull();
    expect(urlProblem("postgresql://u:p@a:5432,b:5432/db", db)).toBeNull();
    expect(urlProblem("mongodb://h1:27017,/db", db)).toBe("invalid");
    expect(urlProblem("mongodb://h1:port,h2:27017/db", db)).toBe("invalid");
  });

  test("a protocol with nothing after it names no server", () => {
    expect(urlProblem("redis://", db)).toBe("invalid");
    expect(urlProblem("sqlite:///data/app.db", ["sqlite"])).toBeNull();
  });

  test("the database list refuses the web, and the web list refuses a database", () => {
    expect(urlProblem("https://example.com", db)).toBe("protocol");
    expect(urlProblem("redis://localhost:6379", "web")).toBe("protocol");
  });

  test("a list can be named or given", () => {
    expect(resolveProtocols("database")).toContain("redis");
    expect(resolveProtocols("web")).toEqual(["https", "http"]);
    expect(resolveProtocols(["ssh"])).toEqual(["ssh"]);
    expect(resolveProtocols()).toEqual(["https", "http"]);
  });

  test("a field that does not take the web does not guess a protocol", () => {
    expect(defaultProtocol(["https", "http"])).toBe("https");
    expect(defaultProtocol(["http"])).toBe("http");
    expect(defaultProtocol(resolveProtocols("database"))).toBe(false);
  });

  test("protocolOf reads the name of a protocol and nothing else", () => {
    expect(protocolOf("Redis://localhost")).toBe("redis");
    expect(protocolOf("mailto:a@b.com")).toBe("mailto");
    expect(protocolOf("localhost:6379")).toBeNull();
  });
});

describe("a url Input for other protocols", () => {
  test("a database link gets no open button", () => {
    const out = html({
      protocols: "database",
      openable: true,
      defaultValue: "redis://localhost:6379",
    });
    expect(out).not.toContain("noopener");
  });

  test("openProtocols lets one open", () => {
    const out = html({
      protocols: ["ssh"],
      openProtocols: ["ssh"],
      openable: true,
      defaultValue: "ssh://git@github.com/org/repo",
    });
    expect(out).toContain('href="ssh://git@github.com/org/repo"');
  });

  test("a field for more than the web is a text field, so the browser does not refuse a connection string", () => {
    const out = html({ protocols: "database" });
    expect(out).toContain('type="text"');
    expect(out).toContain('inputMode="url"');
    expect(out).toContain('dir="ltr"');
    expect(html({ protocols: ["https"] })).toContain('type="url"');
  });

  test("a database field does not complete a bare host as https", () => {
    const out = html({ protocols: "database", defaultValue: "localhost:6379", openable: true });
    expect(out).not.toContain("noopener");
  });

  test("the list's name and the new options never reach the DOM", () => {
    const out = html({ protocols: "database", openProtocols: ["ssh"] });
    expect(out.toLowerCase()).not.toContain("openprotocols");
    expect(out).not.toContain("database");
  });
});
