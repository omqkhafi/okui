// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { CodeBlock } from "../../registry/okui/components/code-block";
import { highlightCode } from "../../registry/okui/lib/code-highlight";

const text = (tokens: { value: string }[]) => tokens.map((token) => token.value).join("");
const kindOf = (code: string, language: string, value: string) =>
  highlightCode(code, language).find((token) => token.value === value)?.kind;

describe("highlightCode", () => {
  test("loses and adds nothing, in any language", () => {
    const code = `import { A } from "a"; // why\n<A b="1">{x(2)}</A>\n# $ --flag 'q'\n`;
    for (const language of ["tsx", "ts", "json", "css", "svg", "bash", "text", "rust"]) {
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
    const code = "bunx --bun shadcn add https://ui.omqkhafi.dev/r/code-block.json # once";
    expect(kindOf(code, "bash", "bunx")).toBe("function");
    expect(kindOf(code, "bash", "--bun")).toBe("property");
    expect(kindOf(code, "bash", "# once")).toBe("comment");
    expect(highlightCode(code, "bash").filter((token) => token.kind === "comment")).toHaveLength(1);
  });
});

describe("CodeBlock", () => {
  const code = "one\ntwo\nthree\n";

  test("is named after its file, with a button that copies and a source that takes focus", () => {
    const html = renderToStaticMarkup(<CodeBlock code={code} filename="a.ts" language="ts" />);
    expect(html).toContain('aria-label="a.ts source code"');
    expect(html).toContain('aria-label="Copy code"');
    expect(html).toContain('dir="ltr"');
    expect(html).toContain('tabindex="0"');
    expect(html).not.toContain('aria-expanded="');
  });

  test("a longer source is drawn cut, with a button that says how many lines there are", () => {
    const html = renderToStaticMarkup(<CodeBlock code={code} maxLines={2} />);
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain("Show all 3 lines");
    expect(html).toContain("height:calc(3.4em + 1.5rem)");
  });

  test("tabs of a caller take the place of the name, and the copy button can say what it copies", () => {
    const html = renderToStaticMarkup(
      <CodeBlock code={code} header={<nav>tabs</nav>} copyLabel="Copy the command" />,
    );
    expect(html).toContain("<nav>tabs</nav>");
    expect(html).toContain('aria-label="Copy the command"');
    expect(html).not.toContain("·");
  });
});
