// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Code } from "../../registry/okui/components/code";
import { CodeCommand } from "../../registry/okui/components/code-command";
import { fileIconOf } from "../../registry/okui/lib/code-file-icon";
import { highlightCode, splitCodeLines, stripAnsi } from "../../registry/okui/lib/code-highlight";
import { FileCodeIcon } from "../../registry/okui/lib/icons/file-code";
import { FileTsIcon } from "../../registry/okui/lib/icons/file-ts";
import { TerminalIcon } from "../../registry/okui/lib/icons/terminal";
import { SparklesIcon } from "../../registry/okui/lib/icons/sparkles";
import { en } from "../../registry/okui/lib/messages";
import { convertNpmCommand } from "../../registry/okui/lib/package-command";

const text = (tokens: { value: string }[]) => tokens.map((token) => token.value).join("");
const kindOf = (code: string, language: string, value: string) =>
  highlightCode(code, language).find((token) => token.value === value)?.kind;

describe("highlightCode", () => {
  test("loses and adds nothing, in any language", () => {
    const code = `import { A } from "a"; // why\n<A b="1">{x(2)}</A>\n# $ --flag 'q'\n`;
    for (const language of [
      "tsx",
      "ts",
      "json",
      "css",
      "svg",
      "bash",
      "text",
      "rust",
      "python",
      "py",
      "yaml",
      "sql",
      "diff",
    ]) {
      expect(text(highlightCode(code, language))).toBe(code);
    }
  });

  test("names the parts of a source", () => {
    const code = `const name = "a"; // done\nsave(<Button variant="soft" />);`;
    expect(kindOf(code, "tsx", "const")).toBe("keyword");
    expect(kindOf(code, "tsx", '"a"')).toBe("string");
    expect(kindOf(code, "tsx", "// done")).toBe("comment");
    expect(kindOf(code, "tsx", "save")).toBe("function");
    expect(kindOf(code, "tsx", "Button")).toBe("tag");
    expect(kindOf(code, "tsx", "variant")).toBe("property");
    expect(kindOf(`{"a": "b"}`, "json", '"a"')).toBe("property");
  });

  test("a shell line has flags, and an address in it is not a comment", () => {
    const code = "bunx --bun shadcn add https://ui.omqkhafi.dev/r/code.json # once";
    expect(kindOf(code, "bash", "bunx")).toBe("function");
    expect(kindOf(code, "bash", "--bun")).toBe("property");
    expect(kindOf(code, "bash", "# once")).toBe("comment");
    expect(highlightCode(code, "bash").filter((token) => token.kind === "comment")).toHaveLength(1);
  });
});

describe("more languages", () => {
  test("python, yaml and sql have their own comments and keywords", () => {
    expect(kindOf("def run(): # go", "python", "def")).toBe("keyword");
    expect(kindOf("def run(): # go", "py", "# go")).toBe("comment");
    expect(kindOf("name: okui # the name", "yaml", "name")).toBe("property");
    expect(kindOf("name: okui # the name", "yml", "# the name")).toBe("comment");
    expect(kindOf("select a -- all", "sql", "select")).toBe("keyword");
    expect(kindOf("select a -- all", "sql", "-- all")).toBe("comment");
  });

  test("a patch has its header, hunk and changed lines", () => {
    const patch = "--- a/x\n+++ b/x\n@@ -1 +1 @@\n-old\n+new\n same";
    const kinds = highlightCode(patch, "diff").map((token) => token.kind);
    expect(kinds).toEqual(["comment", "comment", "type", "function", "string", undefined]);
  });
});

describe("splitCodeLines", () => {
  test("cuts a run that spans lines and loses nothing", () => {
    const code = "a /* one\ntwo */ b\n\nc";
    const lines = splitCodeLines(highlightCode(code, "ts"));
    expect(lines).toHaveLength(4);
    expect(lines.map((line) => line.map((token) => token.value).join("")).join("\n")).toBe(code);
    expect(lines[1]?.[0]?.kind).toBe("comment");
    expect(lines[2]).toEqual([]);
  });
});

describe("convertNpmCommand", () => {
  test("installs", () => {
    expect(convertNpmCommand("npm install zod")).toEqual({
      bun: "bun add zod",
      pnpm: "pnpm add zod",
      npm: "npm install zod",
      yarn: "yarn add zod",
    });
    expect(convertNpmCommand("npm i -D typescript @types/node")).toMatchObject({
      bun: "bun add -d typescript @types/node",
      pnpm: "pnpm add -D typescript @types/node",
      yarn: "yarn add -D typescript @types/node",
    });
    expect(convertNpmCommand("npm install")).toMatchObject({
      bun: "bun install",
      pnpm: "pnpm install",
      yarn: "yarn install",
    });
    expect(convertNpmCommand("npm install -g vercel")).toMatchObject({
      bun: "bun add -g vercel",
      pnpm: "pnpm add -g vercel",
      yarn: "yarn global add vercel",
    });
  });

  test("runs and executes", () => {
    expect(convertNpmCommand("npx shadcn@latest add button")).toEqual({
      bun: "bunx --bun shadcn@latest add button",
      pnpm: "pnpm dlx shadcn@latest add button",
      npm: "npx shadcn@latest add button",
      yarn: "yarn dlx shadcn@latest add button",
    });
    expect(convertNpmCommand("npx -y create-next-app@latest my-app")).toMatchObject({
      bun: "bunx --bun create-next-app@latest my-app",
      pnpm: "pnpm create next-app@latest my-app",
      yarn: "yarn create next-app@latest my-app",
    });
    expect(convertNpmCommand("npm run dev -- --port 3000")).toMatchObject({
      bun: "bun run dev --port 3000",
      pnpm: "pnpm run dev --port 3000",
      yarn: "yarn dev --port 3000",
    });
    expect(convertNpmCommand("npm test")).toMatchObject({ bun: "bun run test", yarn: "yarn test" });
    expect(convertNpmCommand("npm ci")).toMatchObject({ yarn: "yarn install --immutable" });
    expect(convertNpmCommand("npm uninstall zod")).toMatchObject({ pnpm: "pnpm remove zod" });
  });

  test("a command it does not know is the same for all four", () => {
    expect(convertNpmCommand("git clone https://example.com/a.git")).toEqual({
      bun: "git clone https://example.com/a.git",
      pnpm: "git clone https://example.com/a.git",
      npm: "git clone https://example.com/a.git",
      yarn: "git clone https://example.com/a.git",
    });
  });
});

describe("Code", () => {
  const code = "one\ntwo\nthree\n";

  test("is named after its file, with a button that copies and a source that takes focus", () => {
    const html = renderToStaticMarkup(<Code code={code} filename="a.ts" language="ts" />);
    expect(html).toContain('aria-label="a.ts source code"');
    expect(html).toContain('role="tooltip"');
    expect(html).toContain(">Copy code</div>");
    expect(html).toContain('dir="ltr"');
    expect(html).toContain('tabindex="0"');
    expect(html).not.toContain('aria-expanded="');
  });

  test("a longer source is drawn cut, with a button that says how many lines there are", () => {
    const html = renderToStaticMarkup(<Code code={code} maxLines={2} />);
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain("Show all 3 lines");
    expect(html).toContain(
      "height:calc(2 * var(--ok-leading-sm) * 1em + var(--ok-space-inset-md))",
    );
  });

  test("tabs of a caller take the place of the name, and the copy button can say what it copies", () => {
    const html = renderToStaticMarkup(
      <Code code={code} header={<nav>tabs</nav>} copyLabel="Copy the command" />,
    );
    expect(html).toContain("<nav>tabs</nav>");
    expect(html).toContain(">Copy the command</div>");
    expect(html).not.toContain("·");
  });

  test("numbers lines in a gutter, from where the caller says, and marks some of them", () => {
    const html = renderToStaticMarkup(
      <Code code={code} lineNumbers startLine={9} highlightLines={[10, "11-12"]} />,
    );
    expect(html).toContain("counter-reset:line 8");
    expect(html).toContain("--ok-code-gutter:2ch");
    expect(html).toContain("before:content-[counter(line)]");
    expect(html).toContain('data-kind="marked"');
    // The numbers are CSS, so none of them is in the text.
    expect(html).not.toContain(">9<");
  });

  test("draws added and removed lines with margins that are not text, and says them aloud", () => {
    const html = renderToStaticMarkup(
      <Code code={code} diff={{ added: [2], removed: ["3"] as never }} />,
    );
    expect(html).toContain('data-kind="added"');
    expect(html).toContain("after:content-[&#x27;+&#x27;]");
    expect(html).toContain("Added: ");
    expect(html).not.toContain("Removed: ");
  });

  test("a patch keeps its own signs and adds none", () => {
    const html = renderToStaticMarkup(<Code code={"-old\n+new"} language="diff" />);
    expect(html).toContain('data-kind="added"');
    expect(html).toContain('data-kind="removed"');
    expect(html).not.toContain("after:select-none");
    expect(html).not.toContain("Added: ");
  });

  test("a prompt goes before each command and not before a continuation or a comment", () => {
    const html = renderToStaticMarkup(
      <Code code={"# once\nbunx a \\\n  --b\nbunx c"} language="bash" prompt />,
    );
    expect(html.match(/data-kind="command"/g)).toHaveLength(2);
  });

  test("a block with no header floats its buttons, and the source is not cut from the page", () => {
    const html = renderToStaticMarkup(<Code code={code} header={false} download wrapToggle />);
    expect(html).not.toContain("<header");
    expect(html).toContain('data-slot="code-actions"');
    expect(html).toContain(">Download code</div>");
    expect(html).toContain(">Wrap lines</div>");
  });

  test("code that is being written says so, and is busy until it is done", () => {
    const writing = renderToStaticMarkup(<Code code={code} status="streaming" />);
    expect(writing).toContain('aria-busy="true"');
    expect(writing).toContain("Writing");
    const done = renderToStaticMarkup(<Code code={code} status="complete" />);
    expect(done).not.toContain("aria-busy");
    expect(done).toContain("Ready");
  });

  test("takes a height of its own and a smaller size", () => {
    const html = renderToStaticMarkup(<Code code={code} maxHeight={120} size="sm" />);
    expect(html).toContain("max-height:120px");
    expect(html).toContain('data-size="sm"');
  });
});

describe("CodeCommand", () => {
  test("writes a tab for each manager from one command, and shows the first", () => {
    const html = renderToStaticMarkup(<CodeCommand command="npx shadcn@latest add button" />);
    for (const manager of ["bun", "npm", "pnpm", "yarn"]) expect(html).toContain(`>${manager}<`);
    expect(html).toContain("bunx");
    expect(html).toContain('aria-label="Package manager"');
    expect(html).toContain('data-kind="command"');
  });

  test("a command of its own wins, a manager can be left out, and a prompt is one more tab", () => {
    const html = renderToStaticMarkup(
      <CodeCommand
        command="npm install zod"
        pnpm="pnpm add zod --save-prod"
        managers={["pnpm", "npm"]}
        agentPrompt="Add zod to the project."
        defaultValue="pnpm"
      />,
    );
    expect(html.replace(/<[^>]+>/g, "")).toContain("pnpm add zod --save-prod");
    expect(html).not.toContain(">yarn<");
    expect(html).toContain("Prompt");
  });

  test("shows the tab it is given, and the text of a prompt is not a command", () => {
    const html = renderToStaticMarkup(
      <CodeCommand command="npm install zod" agentPrompt="Add zod." value="prompt" />,
    );
    expect(html).toContain("Add zod.");
    expect(html).not.toContain('data-kind="command"');
  });

  test("focusLines dims the other lines and lifts it under hover, focus and more contrast", () => {
    const html = renderToStaticMarkup(<Code code={"a\nb\nc"} focusLines={[2]} />);
    expect(html.match(/data-dimmed="true"/g)?.length).toBe(2);
    expect(html).toContain("group-hover/code:data-dimmed:opacity-100");
    expect(html).toContain("contrast-more:data-dimmed:opacity-100");
    expect(renderToStaticMarkup(<Code code={"a\nb"} />)).not.toContain("data-dimmed");
  });

  test("copyAdded adds a button only when there is something added", () => {
    const code = "keep\nold\nnew";
    const on = renderToStaticMarkup(<Code code={code} diff={{ added: [3] }} copyAdded />);
    expect(on).toContain(en.codeCopyAdded);
    expect(renderToStaticMarkup(<Code code={code} diff={{ added: [3] }} />)).not.toContain(
      en.codeCopyAdded,
    );
    expect(renderToStaticMarkup(<Code code={code} copyAdded />)).not.toContain(en.codeCopyAdded);
    const patch = renderToStaticMarkup(<Code code={"-old\n+new"} language="diff" copyAdded />);
    expect(patch).toContain(en.codeCopyAdded);
  });

  test("terminal output colors the command, the outcome words, addresses and measures", () => {
    const out = highlightCode(
      "$ bun run build\nCompiled successfully in 4.2s\nWarning: big\nError: nope at ./lib/a.ts\nsee https://x.dev/a",
      "terminal",
    );
    const kinds = (value: string) => out.find((token) => token.value === value)?.kind;
    expect(kinds("$")).toBe("punctuation");
    expect(kinds("bun")).toBe("function");
    expect(kinds("successfully")).toBe("success");
    expect(kinds("4.2s")).toBe("number");
    expect(kinds("Warning")).toBe("warning");
    expect(kinds("Error")).toBe("error");
    expect(kinds("./lib/a.ts")).toBe("property");
    expect(kinds("https://x.dev/a")).toBe("property");
    expect(out.map((token) => token.value).join("")).toContain("Compiled");
    expect(highlightCode("x", "console")).toEqual(highlightCode("x", "terminal"));
  });

  test("ansi turns the standard colors into kinds and drops the escapes from the text", () => {
    const raw = "\u001b[32m✓\u001b[39m ok \u001b[31mfail\u001b[0m \u001b[2mquiet\u001b[22m";
    const out = highlightCode(raw, "ansi");
    expect(out.map((token) => token.value).join("")).toBe("✓ ok fail quiet");
    expect(out.find((token) => token.value === "✓")?.kind).toBe("success");
    expect(out.find((token) => token.value === "fail")?.kind).toBe("error");
    expect(out.find((token) => token.value === "quiet")?.kind).toBe("comment");
    expect(stripAnsi(raw)).toBe("✓ ok fail quiet");
    expect(stripAnsi("\u001b[2K\u001b[1Gtext")).toBe("text");
  });

  test("an ansi block shows and copies the plain text, with colors on the words", () => {
    const html = renderToStaticMarkup(<Code code={"\u001b[31mbad\u001b[0m"} language="ansi" />);
    expect(html).not.toContain("\u001b");
    expect(html).toContain("text-red-800");
    expect(html).toContain(">bad<");
  });

  test("sql, go, rust, toml, dockerfile and markdown have colors of their own", () => {
    const kind = (code: string, language: string, value: string) =>
      highlightCode(code, language).find((token) => token.value === value)?.kind;
    expect(kind("select id from t", "sql", "select")).toBe("keyword");
    expect(kind("id uuid", "sql", "uuid")).toBe("type");
    expect(kind("count(*)", "sql", "count")).toBe("function");
    expect(kind("func main() {}", "go", "func")).toBe("keyword");
    expect(kind("fn main() {}", "rust", "fn")).toBe("keyword");
    expect(kind('name = "a"', "toml", "name")).toBe("property");
    expect(kind("FROM node", "dockerfile", "FROM")).toBe("keyword");
    expect(kind("# Title\ntext", "md", "# Title\n")).toBe("keyword");
    expect(kind("use `code` here", "markdown", "`code`")).toBe("string");
  });

  test("the file icon follows the extension, then the language, then a plain code file", () => {
    expect(fileIconOf("save.ts", "tsx")).toBe(FileTsIcon);
    expect(fileIconOf(undefined, "bash")).toBe(TerminalIcon);
    expect(fileIconOf("notes.xyz", "text")).not.toBe(FileCodeIcon);
    expect(fileIconOf("thing.unknown", "klingon")).toBe(FileCodeIcon);
    expect(fileIconOf("src/App.TSX", "text")).not.toBe(FileCodeIcon);
  });

  test("icon replaces the file icon, and false leaves it out", () => {
    const on = renderToStaticMarkup(<Code code="a" filename="a.ts" />);
    const custom = renderToStaticMarkup(<Code code="a" filename="a.ts" icon={SparklesIcon} />);
    const none = renderToStaticMarkup(<Code code="a" filename="a.ts" icon={false} />);
    expect(on).toContain("size-4 shrink-0 text-muted-foreground");
    expect(custom).toContain("size-4 shrink-0 text-muted-foreground");
    expect(custom).not.toBe(on);
    expect(none).not.toContain("size-4 shrink-0 text-muted-foreground");
  });

  test("foldable adds a button that names itself and controls the source", () => {
    const html = renderToStaticMarkup(<Code code="a" foldable />);
    expect(html).toContain(">Hide code</div>");
    expect(html).toMatch(/aria-expanded="true"[^>]*aria-controls="/);
    expect(renderToStaticMarkup(<Code code="a" />)).not.toContain("Hide code");
  });
});

describe("Code, layers", () => {
  test("soft draws one fill step, bare draws none, and there is no panel", () => {
    const soft = renderToStaticMarkup(<Code code="a" />);
    const bare = renderToStaticMarkup(<Code code="a" variant="bare" />);
    expect(soft).toContain('data-variant="soft"');
    expect(soft).toContain("bg-(--ok-fill-1)");
    expect(bare).toContain('data-variant="bare"');
    expect(bare).not.toContain("bg-(--ok-fill-1)");
    expect(soft).not.toContain("bg-muted");
    expect(soft).not.toContain("bg-background");
    // The only shadow in the markup is the copy button's tooltip, never the block.
    expect(soft.match(/<section[^>]*>/)?.[0]).not.toContain("shadow");
    expect(soft).not.toContain("text-[0.8125rem]");
  });
});
