// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";

import { declarations, findRule } from "../../scripts/css";
import { buttonVariants } from "../../registry/okui/components/button";
import { EmailInput, EMAIL_DOMAINS } from "../../registry/okui/components/email-input";
import {
  Input,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
  resetLegacyInputWarnings,
} from "../../registry/okui/components/input";
import { SearchInput } from "../../registry/okui/components/search-input";
import { UrlInput } from "../../registry/okui/components/url-input";
import { Label } from "../../registry/okui/components/label";
import { Textarea } from "../../registry/okui/components/textarea";
import { toWesternDigits } from "../../registry/okui/lib/digits";
import { DURATION_MS } from "../../registry/okui/lib/motion";
import { ar, en } from "../../registry/okui/lib/messages";
import { over, rgbContrast, toRgb, type Rgb } from "./helpers/color";
import { readStyle, root } from "./helpers/files";
import { findPhysical } from "./helpers/physical";
import { ownDependencies } from "../../app/_lib/icon-items";

const read = (path: string) => readFileSync(join(root, path), "utf8");
const sources = {
  "components/input.tsx": read("registry/okui/components/input.tsx"),
  "components/input-control.tsx": read("registry/okui/components/input-control.tsx"),
  "components/email-input.tsx": read("registry/okui/components/email-input.tsx"),
  "components/search-input.tsx": read("registry/okui/components/search-input.tsx"),
  "components/url-input.tsx": read("registry/okui/components/url-input.tsx"),
  "components/label.tsx": read("registry/okui/components/label.tsx"),
  "components/textarea.tsx": read("registry/okui/components/textarea.tsx"),
  "lib/control.ts": read("registry/okui/lib/control.ts"),
  "lib/digits.ts": read("registry/okui/lib/digits.ts"),
  "lib/warn.ts": read("registry/okui/lib/warn.ts"),
};
const control = read("registry/okui/lib/control.ts");
const foundationNodes = await readStyle("foundation.css");
const foundation = declarations(findRule(findRule(foundationNodes, "@layer ok"), ":where(:root)"));
const themeNodes = await readStyle("theme-neutral.css");
const modes = {
  light: declarations(findRule(themeNodes, ":root")),
  dark: declarations(findRule(themeNodes, ".dark")),
};

describe("sizes are level with Button", () => {
  const pairs = [
    ["xs", "xs"],
    ["sm", "sm"],
    ["default", "default"],
    ["lg", "lg"],
    ["xl", "xl"],
    ["2xl", "2xl"],
  ] as const;
  const height = (classes: string) => /(?:^|\s)h-\(--ok-control-(\w+)\)(?:\s|$)/.exec(classes)?.[1];

  test("an Input and a Button of the same size take the same control token", () => {
    for (const [inputSize, buttonSize] of pairs) {
      const input = renderToStaticMarkup(<Input aria-label="x" size={inputSize} />);
      const button = buttonVariants({ size: buttonSize });
      expect(height(/class="([^"]*)"/.exec(input)![1]!)).toBe(height(button));
    }
  });

  test("a group takes its height from the same tokens", () => {
    for (const [size, token] of [
      ["xs", "xs"],
      ["sm", "sm"],
      ["default", "md"],
      ["lg", "lg"],
      ["xl", "xl"],
      ["2xl", "2xl"],
    ] as const) {
      const html = renderToStaticMarkup(
        <InputGroup size={size}>
          <InputGroupInput aria-label="x" />
        </InputGroup>,
      );
      expect(html).toContain(`h-(--ok-control-${token})`);
    }
  });

  test("the corner radius is the control token, never a literal", () => {
    expect(control).toContain("rounded-(--ok-radius-control)");
    // `rounded-inner` is the nested corner of layer rule 8, and a list panel may lose its lower corners.
    expect(control).not.toMatch(/\brounded-(?!\(|none|inner|b-none)/);
  });
});

describe("direction and digits on the server", () => {
  const dirOf = (type: string, extra: Record<string, string> = {}) => {
    const html = renderToStaticMarkup(<Input aria-label="x" type={type} {...extra} />);
    return /\bdir="(\w+)"/.exec(html)?.[1];
  };

  test("free text follows what is typed; identity types are left to right", () => {
    expect(dirOf("text")).toBe("auto");
    expect(dirOf("search")).toBe("auto");
    for (const type of ["email", "url", "tel", "number", "password"])
      expect(dirOf(type)).toBe("ltr");
  });

  test("a code typed as text is left to right too", () => {
    expect(dirOf("text", { inputMode: "numeric" })).toBe("ltr");
    expect(dirOf("text", { autoComplete: "one-time-code" })).toBe("ltr");
  });

  test("date and time are native and get no direction", () => {
    expect(dirOf("date")).toBeUndefined();
    expect(dirOf("time")).toBeUndefined();
  });

  test("an explicit dir wins", () => {
    expect(dirOf("email", { dir: "rtl" })).toBe("rtl");
  });

  test("only left-to-right controls carry the alignment marker", () => {
    const marked = (type: string) =>
      renderToStaticMarkup(<Input aria-label="x" type={type} />).includes("data-ok-ltr");
    expect(marked("email")).toBe(true);
    expect(marked("text")).toBe(false);
  });

  test("a Textarea is free text", () => {
    expect(renderToStaticMarkup(<Textarea aria-label="x" />)).toContain('dir="auto"');
  });

  test("Eastern Arabic and Persian digits become Western, one code unit each", () => {
    expect(toWesternDigits("٠١٢٣٤٥٦٧٨٩")).toBe("0123456789");
    expect(toWesternDigits("۰۱۲۳۴۵۶۷۸۹")).toBe("0123456789");
    expect(toWesternDigits("رقم ٥٠٠ ok 12")).toBe("رقم 500 ok 12");
    const text = "٠١٢ abc ٣";
    expect(toWesternDigits(text)).toHaveLength(text.length);
  });
});

describe("server markup", () => {
  test("Input and Textarea render native controls with their slots", () => {
    const input = renderToStaticMarkup(<Input aria-label="Name" />);
    expect(input).toMatch(/^<input /);
    expect(input).toContain('data-slot="input"');
    const area = renderToStaticMarkup(<Textarea aria-label="Notes" />);
    expect(area).toMatch(/^<textarea /);
    expect(area).toContain('data-slot="textarea"');
  });

  test("Label is a native label; required adds the marker attribute and no text", () => {
    const html = renderToStaticMarkup(<Label required>Email</Label>);
    expect(html).toMatch(/^<label /);
    const attribute = /\sdata-required(?==|\s|>)/;
    expect(html).toMatch(attribute);
    expect(html).toContain(">Email</label>");
    expect(html).not.toContain("*</");
    expect(renderToStaticMarkup(<Label>Email</Label>)).not.toMatch(attribute);
  });

  test("the required marker is generated content with an empty alternative", () => {
    expect(sources["components/label.tsx"]).toContain("content-['*'_/_'']");
    // Comments may name it; the classes may not use it.
    expect(sources["components/label.tsx"].replace(/\/\/.*$/gm, "")).not.toContain("leading-none");
  });

  test("a group draws its addons after the control and places them by order", () => {
    const html = renderToStaticMarkup(
      <InputGroup>
        <InputGroupInput aria-label="Price" />
        <InputGroupAddon align="inline-start">
          <InputGroupText>$</InputGroupText>
        </InputGroupAddon>
        <InputGroupAddon align="block-end">
          <InputGroupText>0 / 10</InputGroupText>
        </InputGroupAddon>
      </InputGroup>,
    );
    expect(html.indexOf("<input")).toBeLessThan(html.indexOf('data-align="inline-start"'));
    expect(html).toContain("-order-1");
    expect(html).toContain("order-2");
    expect(html).toContain('data-align="block-end"');
  });

  test("the group, not the control, draws the ring", () => {
    const html = renderToStaticMarkup(
      <InputGroup>
        <InputGroupInput aria-label="x" />
      </InputGroup>,
    );
    expect(html).toContain("focus-visible)]:outline-(--ok-mark)");
    const inner = /<input[^>]*class="([^"]*)"/.exec(html)![1]!;
    expect(inner).toContain("focus-visible:outline-none");
    expect(inner).not.toContain("ok-focus-ring");
  });

  test("the clear button is named from the messages, which differ by language", () => {
    expect(sources["components/input-control.tsx"]).toContain(
      "aria-label={label ?? messages.clear}",
    );
    expect(en.clear).not.toBe(ar.clear);
  });

  test("no provider is needed", () => {
    expect(() => renderToStaticMarkup(<Input aria-label="x" />)).not.toThrow();
    expect(() => renderToStaticMarkup(<Textarea aria-label="x" />)).not.toThrow();
  });
});

// The fill is `input` at 30%, or 50% once the control has text, over the page. A read-only
// control has no fill. A disabled control is dimmed and exempt from contrast.
const FILL = 0.3;
const FILLED = 0.5;

describe("contrast, computed from the tokens", () => {
  for (const mode of ["light", "dark"] as const) {
    const color = (name: string) => toRgb(modes[mode][`--${name}`] ?? "");
    for (const page of ["background", "card"]) {
      const behind = color(page);
      const fills: [string, Rgb][] = [
        ["empty", over(color("input"), behind, FILL)],
        ["filled", over(color("input"), behind, FILLED)],
        ["read-only", behind],
      ];
      for (const [state, fill] of fills) {
        test(`${mode} on ${page}, ${state}: text is 4.5:1`, () => {
          expect(rgbContrast(color("foreground"), fill)).toBeGreaterThanOrEqual(4.5);
        });
        test(`${mode} on ${page}, ${state}: the placeholder is 4.5:1`, () => {
          expect(rgbContrast(color("muted-foreground"), fill)).toBeGreaterThanOrEqual(4.5);
        });
        test(`${mode} on ${page}, ${state}: the edge is 3:1 against the page and the fill`, () => {
          expect(rgbContrast(color("border-strong"), behind)).toBeGreaterThanOrEqual(3);
          expect(rgbContrast(color("border-strong"), fill)).toBeGreaterThanOrEqual(3);
        });
        test(`${mode} on ${page}, ${state}: the invalid and valid edges are 3:1`, () => {
          expect(rgbContrast(color("destructive"), fill)).toBeGreaterThanOrEqual(3);
          expect(rgbContrast(color("success"), fill)).toBeGreaterThanOrEqual(3);
        });
      }
      test(`${mode} on ${page}: the focus ring is 3:1`, () => {
        expect(rgbContrast(color("ring"), behind)).toBeGreaterThanOrEqual(3);
        expect(rgbContrast(color("destructive"), behind)).toBeGreaterThanOrEqual(3);
      });
    }
  }

  test("the resting edge is the strong border token, since --input cannot reach 3:1", () => {
    expect(control).toContain("var(--border-strong,var(--border))");
    for (const mode of ["light", "dark"] as const) {
      const tokens = modes[mode];
      expect(
        rgbContrast(toRgb(tokens["--input"] ?? ""), toRgb(tokens["--background"] ?? "")),
      ).toBeLessThan(3);
    }
  });
});

describe("motion", () => {
  test("the shake is one short animation, from a token that matches the TypeScript value", () => {
    expect(foundation["--ok-dur-shake"]).toBe(`${DURATION_MS.shake}ms`);
    expect(DURATION_MS.shake).toBeGreaterThanOrEqual(300);
    expect(DURATION_MS.shake).toBeLessThanOrEqual(600);
  });

  test("it plays once, only when motion is allowed, and the token collapses under reduced motion", () => {
    const css = read("registry/okui/styles/foundation.css");
    expect(css).toMatch(
      /@media \(prefers-reduced-motion: no-preference\)\s*\{[^}]*\.ok-shake\[data-invalid\]/s,
    );
    expect(css).toMatch(/--ok-dur-shake:\s*1ms\s*!important/);
    expect(css).toMatch(/animation:\s*ok-shake var\(--ok-dur-shake\)/);
    const rule = /\.ok-shake\[data-invalid\][^{]*\{[^}]*\}/.exec(css)![0];
    expect(rule).not.toContain("infinite");
  });

  test("the focus and hover fade use the hover duration, and no motion library is loaded", () => {
    expect(control).toContain("duration-(--ok-dur-hover)");
    for (const source of Object.values(sources)) expect(source).not.toMatch(/motion\/react/);
  });

  test("the textarea bounds are tokens", () => {
    expect(foundation["--ok-textarea-min"]).toBe("4rem");
    expect(foundation["--ok-textarea-max"]).toBe("16rem");
  });
});

describe("Textarea looks", () => {
  const html = (props: React.ComponentProps<typeof Textarea>) =>
    renderToStaticMarkup(<Textarea aria-label="Notes" {...props} />);

  test("soft is the default, at the default size", () => {
    const area = html({});
    expect(area).toContain('data-variant="soft"');
    expect(area).toContain("min-h-(--ok-textarea-min)");
    expect(area).toContain("max-h-(--ok-textarea-max)");
  });

  test("soft is a step of the text color's wash, never the opaque sunken surface (layer rules 3 and 4)", () => {
    const soft = html({ variant: "soft" });
    expect(soft).toContain("bg-(--ok-fill-2)");
    expect(soft).toContain("hover:bg-(--ok-fill-3)");
    expect(soft).not.toContain("--ok-surface-sunken");
    const area = html({ variant: "soft" });
    expect(area).not.toContain("--ok-surface-sunken");
  });

  test("soft has a fill and no edge, and bare has no box at all", () => {
    const soft = html({ variant: "soft" });
    expect(soft).toContain("bg-(--ok-fill-2)");
    expect(soft).not.toMatch(/(^|[ "])border(-|[ "])/);
    const bare = html({ variant: "bare" });
    expect(bare).toContain("bg-transparent");
    expect(bare).not.toContain("bg-(--ok-fill-2)");
    expect(bare).not.toMatch(/(^|[ "])(border|rounded|px)-/);
    expect(bare).toContain('data-variant="bare"');
  });

  test("the size scales the minimum height, and takes its padding and text from the control size, never the maximum", () => {
    expect(html({ size: "xs" })).toContain("calc(var(--ok-textarea-min)*0.75)");
    expect(html({ size: "xs" })).toContain("px-(--ok-control-xs-px)");
    // One radius for every size.
    expect(html({ size: "xs" })).toContain("rounded-(--ok-radius-control)");
    expect(html({ size: "xs" })).not.toContain("--ok-radius-control-xs");
    const large = html({ size: "2xl" });
    expect(large).toContain("calc(var(--ok-textarea-min)*1.75)");
    expect(large).toContain("text-(length:--ok-control-2xl-text)");
    expect(large).toContain("max-h-(--ok-textarea-max)");
  });
});

describe("source rules", () => {
  for (const [name, source] of Object.entries(sources)) {
    test(`${name}: SPDX header, logical CSS, no asChild or Radix`, () => {
      expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0\n")).toBe(true);
      expect(findPhysical(source, name)).toEqual([]);
      expect(source).not.toContain("asChild");
      expect(source).not.toMatch(/@radix-ui|@base-ui/);
      expect(source).not.toContain("components/ui/");
    });
  }

  test("adapted components keep the MIT notice", () => {
    for (const name of [
      "components/input.tsx",
      "components/label.tsx",
      "components/textarea.tsx",
    ] as const) {
      expect(sources[name]).toContain("Copyright (c) 2023 shadcn");
    }
  });

  test("every message key used exists in English and Arabic", () => {
    for (const source of Object.values(sources)) {
      for (const [, key] of source.matchAll(/messages\.(\w+)/g)) {
        expect(en).toHaveProperty(key!);
        expect(ar).toHaveProperty(key!);
      }
    }
    for (const key of ["clear", "controlNeedsLabel"]) {
      expect(en).toHaveProperty(key);
      expect(ar).toHaveProperty(key);
    }
  });

  test("no inline English in JSX text or labels", () => {
    for (const source of Object.values(sources)) {
      expect(source).not.toMatch(/>\s*[A-Z][a-z]+(?:\s+[A-Za-z]+)*\s*</);
      expect(source).not.toMatch(/aria-label="[A-Za-z]/);
    }
  });

  test("Input and Textarea do not pull in InputGroupButton or InputGroupTextarea", () => {
    expect(sources["components/input.tsx"]).not.toMatch(/InputGroupButton|InputGroupTextarea/);
  });
});

describe("registry items", () => {
  const registry = JSON.parse(read("registry.json")) as {
    items: {
      name: string;
      files: { path: string; target?: string }[];
      dependencies?: string[];
      registryDependencies?: string[];
    }[];
  };
  const item = (name: string) => registry.items.find((entry) => entry.name === name)!;

  test("label, input and textarea install to components/okui", () => {
    expect(item("label").files.map((file) => file.target)).toEqual(["components/okui/label.tsx"]);
    expect(item("textarea").files.map((file) => file.target)).toEqual([
      "components/okui/textarea.tsx",
      "components/okui/field-triggers.tsx",
      "components/okui/mention-input.tsx",
      "lib/okui/mentions.ts",
      "components/okui/trigger-menu.tsx",
      "lib/okui/search.ts",
    ]);
    expect(item("input").files.map((file) => file.target)).toEqual([
      "components/okui/input.tsx",
      "lib/okui/input-core.ts",
      "components/okui/input-context.tsx",
      "components/okui/input-control.tsx",
      "components/okui/input-suggest.tsx",
      "components/okui/input-group.tsx",
      "components/okui/email-input.tsx",
      "components/okui/search-input.tsx",
      "components/okui/url-input.tsx",
      "lib/okui/digits.ts",
      "lib/okui/text-rules.ts",
      "lib/okui/url.ts",
      "components/okui/phone-input.tsx",
      "lib/okui/countries.ts",
      "lib/okui/phone.ts",
      "components/okui/number-input.tsx",
      "lib/okui/number.ts",
      "lib/okui/inset.ts",
      "components/okui/password-field.tsx",
      "lib/okui/password.ts",
      "components/okui/code-input.tsx",
      "lib/okui/code.ts",
      "components/okui/date-input.tsx",
      "lib/okui/date.ts",
      "components/okui/textarea.tsx",
      "components/okui/field-triggers.tsx",
      "components/okui/mention-input.tsx",
      "components/okui/trigger-menu.tsx",
      "lib/okui/mentions.ts",
      "lib/okui/search.ts",
      "components/okui/input-expand.tsx",
      "components/okui/search-items.tsx",
    ]);
  });

  test("input depends on foundation, feedback, icon, loader, avatar and button, ships the trigger list, and not on textarea", () => {
    const own = ownDependencies(item("input").registryDependencies);
    expect(own).toEqual([
      "@okui/foundation",
      "@okui/feedback",
      "@okui/icon",
      "@okui/loader",
      "@okui/avatar",
      "@okui/button",
    ]);
    expect(item("label").registryDependencies).toEqual(["@okui/foundation"]);
    expect(ownDependencies(item("textarea").registryDependencies)).toEqual([
      "@okui/foundation",
      "@okui/input",
      "@okui/icon",
      "@okui/avatar",
    ]);
  });

  test("foundation ships the shared control helpers", () => {
    const targets = item("foundation").files.map((file) => file.target);
    expect(targets).toContain("lib/okui/control.ts");
    expect(targets).toContain("lib/okui/warn.ts");
    expect(targets).toContain("hooks/okui/use-composed-refs.ts");
  });

  test("npm dependencies are pinned to exact versions", () => {
    for (const name of ["label", "input", "textarea"]) {
      expect(item(name).dependencies!.length).toBeGreaterThan(0);
      for (const dependency of item(name).dependencies!)
        expect(dependency).toMatch(/^@?[^@]+@\d+\.\d+\.\d+(-[\w.]+)?$/);
      expect(item(name).dependencies).toContain("@ui-sdk/react@0.1.0-beta.26");
    }
  });
});

describe("native onSelect and onTriggerSelect", () => {
  test("Input and Textarea accept the native select handler and the trigger callback", () => {
    const native = () => {};
    const trigger = () => {};
    expect(
      renderToStaticMarkup(<Input aria-label="x" onSelect={native} onTriggerSelect={trigger} />),
    ).toContain("<input");
    expect(
      renderToStaticMarkup(
        <Textarea aria-label="Notes" onSelect={native} onTriggerSelect={trigger} />,
      ),
    ).toContain("<textarea");
  });
});

describe("native Input types stay primitives", () => {
  test("type=email, search and url have no specialized chrome", () => {
    const email = renderToStaticMarkup(<Input type="email" aria-label="Email" />);
    expect(email).toContain('type="email"');
    expect(email).not.toContain('role="combobox"');
    const search = renderToStaticMarkup(<Input type="search" aria-label="Search" />);
    expect(search).toMatch(/^<input /);
    expect(search).not.toContain("data-ok-icon");
    const url = renderToStaticMarkup(<Input type="url" aria-label="Website" />);
    expect(url).toMatch(/^<input /);
    expect(url).not.toContain("data-ok-icon");
  });

  test("legacy specialized props never reach the DOM", () => {
    const html = renderToStaticMarkup(
      <Input
        aria-label="x"
        {...({
          domains: ["a.com"],
          addDomains: ["b.com"],
          excludeDomains: ["c.com"],
          onSearch: () => {},
          debounce: 10,
          protocol: "http",
          protocols: ["https"],
          openProtocols: ["https"],
          normalize: false,
          openable: true,
        } as Record<string, unknown>)}
      />,
    );
    for (const name of [
      "domains",
      "adddomains",
      "excludedomains",
      "onsearch",
      "debounce",
      "protocol",
      "protocols",
      "openprotocols",
      "normalize",
      "openable",
    ]) {
      expect(html.toLowerCase()).not.toContain(`${name}=`);
    }
  });
});

describe("an EmailInput", () => {
  test("is an email field that reads left to right and is a combobox for the list", () => {
    const html = renderToStaticMarkup(<EmailInput aria-label="Email" />);
    expect(html).toContain('type="email"');
    expect(html).toContain('dir="ltr"');
    expect(html).toContain("data-ok-ltr");
    expect(html).toContain('inputMode="email"');
    expect(html).toContain('role="combobox"');
  });

  test("empty domains turns suggestions off and leaves a plain email field", () => {
    const html = renderToStaticMarkup(<EmailInput aria-label="Email" domains={[]} />);
    expect(html).toContain('type="email"');
    expect(html).not.toContain('role="combobox"');
  });

  test("offers the common providers, most common first, and the list is exported", () => {
    expect(EMAIL_DOMAINS[0]).toBe("gmail.com");
    expect(new Set(EMAIL_DOMAINS).size).toBe(EMAIL_DOMAINS.length);
  });
});

describe("a SearchInput and a UrlInput", () => {
  test("SearchInput has a magnifier; UrlInput has a link icon", () => {
    expect(renderToStaticMarkup(<SearchInput aria-label="Search" />)).toContain("data-ok-icon");
    expect(renderToStaticMarkup(<UrlInput aria-label="Website" />)).toContain("data-ok-icon");
  });
});

describe("legacy Input warnings", () => {
  test("warns once per specialized group in development", () => {
    resetLegacyInputWarnings();
    const seen: string[] = [];
    const original = console.warn;
    console.warn = (message?: unknown) => {
      seen.push(String(message));
    };
    try {
      renderToStaticMarkup(<Input aria-label="x" {...({ domains: ["a.com"] } as object)} />);
      renderToStaticMarkup(<Input aria-label="x" {...({ domains: ["b.com"] } as object)} />);
      renderToStaticMarkup(<Input aria-label="x" {...({ onSearch: () => {} } as object)} />);
      renderToStaticMarkup(<Input aria-label="x" {...({ protocol: "https" } as object)} />);
    } finally {
      console.warn = original;
    }
    expect(seen.filter((line) => line.includes("EmailInput")).length).toBe(1);
    expect(seen.filter((line) => line.includes("SearchInput")).length).toBe(1);
    expect(seen.filter((line) => line.includes("UrlInput")).length).toBe(1);
  });

  test("warns for a legacy semantic email suffix and not for visual suffixes", () => {
    resetLegacyInputWarnings();
    const seen: string[] = [];
    const original = console.warn;
    console.warn = (message?: unknown) => {
      seen.push(String(message));
    };
    try {
      renderToStaticMarkup(<Input type="email" aria-label="x" suffix="@company.sa" />);
      renderToStaticMarkup(<Input type="email" aria-label="x" suffix="company.sa" />);
      renderToStaticMarkup(<Input aria-label="x" suffix="SAR" />);
      renderToStaticMarkup(<Input type="email" aria-label="x" suffix="optional" />);
      renderToStaticMarkup(<Input type="email" aria-label="x" suffix={<span>@company.sa</span>} />);
      renderToStaticMarkup(<Input type="text" aria-label="x" suffix="company.sa" />);
    } finally {
      console.warn = original;
    }
    expect(seen.filter((line) => line.includes("EmailInput suffix")).length).toBe(1);
  });
});

describe("a Textarea with alwaysLeft", () => {
  test("reads left to right, and follows what is typed without it", () => {
    expect(renderToStaticMarkup(<Textarea aria-label="x" alwaysLeft />)).toContain('dir="ltr"');
    expect(renderToStaticMarkup(<Textarea aria-label="x" />)).toContain('dir="auto"');
    expect(renderToStaticMarkup(<Textarea aria-label="x" alwaysLeft dir="rtl" />)).toContain(
      'dir="rtl"',
    );
    expect(renderToStaticMarkup(<Textarea aria-label="x" alwaysLeft />)).not.toContain(
      "alwaysLeft",
    );
  });
});
