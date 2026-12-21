// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

import { Input, InputGroup, InputGroupInput } from "../../registry/okui/components/input";
import { SearchInput } from "../../registry/okui/components/search-input";
import { UrlInput } from "../../registry/okui/components/url-input";

const html = (props: Record<string, unknown>) =>
  renderToStaticMarkup(<Input aria-label="Search" {...props} />);
const search = (props: Record<string, unknown> = {}) =>
  renderToStaticMarkup(<SearchInput aria-label="Search" {...props} />);

describe("search field", () => {
  test("has a magnifier by default, in the start slot, with room for it", () => {
    const out = search();
    expect(out).toMatch(/^<div [^>]*relative inline-flex/);
    expect(out).toContain("data-ok-icon");
    expect(out).toContain("start-(--ok-input-px)");
    expect(out).toContain(
      "--ok-input-ps:calc(var(--ok-input-px) + var(--ok-input-icon) + var(--ok-input-gap))",
    );
    expect(out).toContain('enterKeyHint="search"');
  });

  test("icon={false} takes the magnifier away and leaves a plain input", () => {
    const out = search({ icon: false });
    expect(out).toMatch(/^<input /);
    expect(out).not.toContain("data-ok-icon");
  });

  test("the magnifier is decoration until onSearch makes it a button with a name", () => {
    expect(search()).not.toContain("<button");
    const out = search({ onSearch: () => {} });
    expect(out).toContain("<button");
    expect(out).toContain('aria-label="Search"');
    expect(out).toContain('tabindex="-1"');
  });

  test("onSearch and debounce never reach the DOM", () => {
    const out = search({ onSearch: () => {}, debounce: 300 });
    expect(out.toLowerCase()).not.toContain("onsearch");
    expect(out.toLowerCase()).not.toContain("debounce");
  });

  test("a text field has no magnifier and no search key hint", () => {
    const out = html({ type: "text" });
    expect(out).toMatch(/^<input /);
    expect(out).not.toContain("enterKeyHint");
  });
});

describe("icon", () => {
  test("any field can have one, with room for it, as decoration", () => {
    const out = renderToStaticMarkup(
      <UrlInput aria-label="Website" icon={<svg data-test="mine" />} />,
    );
    expect(out).toContain('data-test="mine"');
    expect(out).toContain(
      "--ok-input-ps:calc(var(--ok-input-px) + var(--ok-input-icon) + var(--ok-input-gap))",
    );
    expect(out).toContain('aria-hidden="true"');
    expect(out).not.toContain("<button");
  });

  test("the room is a padding either side of the icon, and the icon is the size's", () => {
    for (const [size, step] of [
      ["xs", "xs"],
      ["default", "md"],
      ["2xl", "2xl"],
    ] as const) {
      const out = html({ icon: <i />, size });
      expect(out).toContain(
        "--ok-input-ps:calc(var(--ok-input-px) + var(--ok-input-icon) + var(--ok-input-gap))",
      );
      expect(out).toContain(`[--ok-input-icon:var(--ok-control-${step}-icon)]`);
      expect(out).toContain(`[--ok-input-px:var(--ok-control-${step}-px)]`);
    }
  });

  test("a native email Input can show a visual icon", () => {
    const out = html({ type: "email", icon: <svg data-test="mine" /> });
    expect(out).toContain('data-test="mine"');
  });
});

describe("loading", () => {
  test("shows a quiet spinner in place of the icon and marks the field busy", () => {
    const out = search({ loading: true });
    expect(out).toContain('aria-busy="true"');
    expect(out).toContain('data-slot="loader"');
    expect(out).not.toContain('role="status"');
    expect(out).not.toContain("data-ok-icon");
  });

  test("loading={false} on a field with an icon keeps the room, and shows the icon", () => {
    const idle = search({ loading: false });
    expect(idle).not.toContain("aria-busy");
    expect(idle).toContain(
      "--ok-input-ps:calc(var(--ok-input-px) + var(--ok-input-icon) + var(--ok-input-gap))",
    );
    expect(idle).toContain("data-ok-icon");
  });

  test("with no icon, a field that is not loading is as plain as one without the option", () => {
    const idle = html({ type: "text", loading: false });
    expect(idle).toContain("--ok-input-ps:var(--ok-input-px)");
    expect(idle).toContain("max-w-0");
    expect(idle).not.toContain("aria-busy");
  });

  test("a field with no icon still shows the spinner while it loads", () => {
    const out = html({ type: "text", loading: true });
    expect(out).toContain('data-slot="loader"');
    expect(out).toContain(
      "--ok-input-ps:calc(var(--ok-input-px) + var(--ok-input-icon) + var(--ok-input-gap))",
    );
  });

  test("a native email Input can show a spinner", () => {
    expect(html({ type: "email", loading: true })).toContain('data-slot="loader"');
  });
});

describe("shortcut", () => {
  test("shows a key cap that is hidden once the field has text or focus", () => {
    const out = html({ type: "text", shortcut: "/" });
    expect(out).toContain("<kbd");
    expect(out).toContain("[.peer:is(:focus,[data-filled])~div_&amp;]:invisible");
    expect(out).toContain('aria-keyshortcuts="/"');
    expect(out).toMatch(/class="[^"]*\bpeer\b/);
  });

  test("a combination makes room for its wider key cap", () => {
    expect(html({ shortcut: "mod+k" })).toContain("--ok-input-pe:calc(var(--spacing) * 16)");
    expect(html({ shortcut: "/" })).not.toContain("--ok-input-pe:calc(var(--spacing) * 16)");
  });

  test("with clearable they share the end edge, and the room is kept for both", () => {
    const out = search({ shortcut: "/", clearable: true });
    expect(out).toContain("<kbd");
    expect(out).toContain(
      "--ok-input-pe:calc(var(--ok-chip-room) + var(--ok-input-clear) + var(--ok-input-gap))",
    );
    // The clear button itself is drawn only once the field has text.
  });

  test("a native email Input can show a key cap", () => {
    expect(html({ type: "email", shortcut: "/" })).toContain("<kbd");
  });

  test("the key cap and aria-keyshortcuts come from the UI SDK, and the key cap is isolated from the page direction", () => {
    // On the server the platform is not a Mac, so Mod is Control. The SDK wraps the text in a
    // left-to-right isolate so "Ctrl+K" keeps its order on a right-to-left page.
    const combo = html({ shortcut: "mod+k" });
    expect(combo).toContain("\u2066Ctrl+K\u2069");
    expect(combo).toContain('aria-keyshortcuts="Control+K"');
    const single = html({ shortcut: "/" });
    expect(single).toContain("\u2066/\u2069");
    expect(single).toContain('aria-keyshortcuts="/"');
  });

  test("a field without a shortcut has no key cap and no aria-keyshortcuts", () => {
    const out = html({ type: "text" });
    expect(out).not.toContain("<kbd");
    expect(out).not.toContain("aria-keyshortcuts");
  });

  test("the field keeps no key handling of its own", () => {
    const source = readFileSync("registry/okui/components/input-control.tsx", "utf8");
    expect(source).not.toContain("@/lib/okui/shortcut");
    expect(source).toContain('from "@ui-sdk/react/shortcuts"');
  });
});

describe("options that meet", () => {
  test("a search field with every option is one group with each part once", () => {
    const out = search({
      clearable: true,
      shortcut: "mod+k",
      loading: true,
      onSearch: () => {},
      debounce: 200,
      characters: "alphanumeric",
      fullWidth: true,
    });
    expect(out.match(/data-slot="input-group"/g)).toHaveLength(1);
    expect(out.match(/<input /g)).toHaveLength(1);
    expect(out.match(/<kbd/g)).toHaveLength(1);
    expect(out.match(/data-slot="loader"/g)).toHaveLength(1);
    expect(out).toContain("max-w-full w-full");
    expect(out).toContain(
      "--ok-input-ps:calc(var(--ok-input-px) + var(--ok-input-icon) + var(--ok-input-gap))",
    );
    expect(out).toContain("--ok-input-pe:calc(var(--spacing) * 16)");
  });

  test("the control of a group takes none of them", () => {
    const out = renderToStaticMarkup(
      <InputGroup>
        <InputGroupInput aria-label="x" type="search" />
      </InputGroup>,
    );
    expect(out).not.toContain("<kbd");
    expect(out).not.toContain("data-ok-icon");
  });
});

describe("an empty field that follows what is typed", () => {
  test("follows the page until there is text, so Arabic pages start from the right", () => {
    const out = renderToStaticMarkup(<Input aria-label="x" />);
    expect(out).toContain('dir="auto"');
    expect(out).toContain("not-data-filled:[direction:inherit]");
  });

  test("a field that is always left to right does not get the rule", () => {
    const out = renderToStaticMarkup(<Input aria-label="x" type="url" />);
    expect(out).toContain('dir="ltr"');
    expect(out).not.toContain("not-data-filled:[direction:inherit]");
  });
});

describe("prefix and suffix", () => {
  test("a prefix is shown before the text, with its room measured, and is not in the value", () => {
    const out = html({ type: "tel", prefix: "+966" });
    expect(out).toContain('data-slot="input-prefix"');
    expect(out).toContain(">+966<");
    expect(out).toContain(
      "--ok-input-ps:calc(var(--ok-input-px) + var(--ok-input-start) + var(--ok-input-affix-gap))",
    );
    expect(out).not.toContain('prefix="');
    expect(out).not.toContain("value=");
  });

  test("a suffix is shown after the text, with its room measured", () => {
    const out = html({ type: "number", suffix: "SAR" });
    expect(out).toContain('data-slot="input-suffix"');
    expect(out).toContain(">SAR<");
    expect(out).toContain("--ok-input-pe:calc(var(--ok-input-suffix) + var(--ok-input-px))");
  });

  test("any content works, not only text", () => {
    const out = html({ prefix: <b data-test="mine" />, suffix: <i data-test="yours" /> });
    expect(out).toContain('data-test="mine"');
    expect(out).toContain('data-test="yours"');
  });

  test("shift is the default: the prefix sits beside the icon, the suffix beside the clear button", () => {
    const out = html({
      type: "search",
      icon: <i data-ok-icon="" />,
      prefix: "in:",
      suffix: "SAR",
      clearable: true,
    });
    expect(out).toContain("data-ok-icon");
    expect(out).toContain(">in:<");
    expect(out.indexOf("data-ok-icon")).toBeLessThan(out.indexOf(">in:<"));
    expect(out).toContain(">SAR<");
    expect(out).toContain(
      "--ok-input-pe:calc(var(--ok-input-suffix) + calc(var(--ok-chip-room) + var(--ok-input-clear) + var(--ok-input-gap)))",
    );
  });

  test("shift keeps the key cap beside the suffix", () => {
    const out = html({ type: "text", suffix: "SAR", shortcut: "/" });
    expect(out).toContain("<kbd");
    expect(out.indexOf(">SAR<")).toBeLessThan(out.indexOf("<kbd"));
  });

  test("replace puts the prefix where the icon was, and the suffix where the key cap was", () => {
    const out = html({
      type: "search",
      icon: <i data-ok-icon="" />,
      affixConflict: "replace",
      prefix: "in:",
      suffix: "SAR",
      shortcut: "/",
    });
    expect(out).toContain(">in:<");
    expect(out).not.toContain("data-ok-icon");
    expect(out).toContain(">SAR<");
    expect(out).not.toContain("<kbd");
  });

  test("replace leaves the icon alone when there is no prefix", () => {
    const out = html({
      type: "search",
      icon: <i data-ok-icon="" />,
      affixConflict: "replace",
      suffix: "SAR",
    });
    expect(out).toContain("data-ok-icon");
  });

  test("replace never takes away a spinner or the clear button", () => {
    const out = html({
      type: "search",
      icon: <i data-ok-icon="" />,
      affixConflict: "replace",
      prefix: "in:",
      loading: true,
      clearable: true,
      suffix: "SAR",
    });
    expect(out).toContain('data-slot="loader"');
    expect(out).toContain('data-slot="input-end"');
    expect(out).toContain(
      "--ok-input-pe:calc(var(--ok-input-suffix) + calc(var(--ok-chip-room) + var(--ok-input-clear) + var(--ok-input-gap)))",
    );
  });

  test("the prefix never reaches the DOM as an attribute", () => {
    const out = html({ type: "email", prefix: "+966" });
    expect(out).toContain("+966");
    expect(out).not.toContain("prefix=");
  });

  test("on a native email Input a string suffix is visual only", () => {
    const out = html({ type: "email", suffix: "@sac.com.sa" });
    expect(out).toContain('data-slot="input-suffix"');
    expect(out).toContain("@sac.com.sa");
  });
});

describe("always left", () => {
  const dirOf = (props: Record<string, unknown>) => {
    const out = html(props);
    return {
      ltr: out.includes('dir="ltr"'),
      marked: out.includes("data-ok-ltr"),
      auto: out.includes('dir="auto"'),
    };
  };

  test("is on by itself for an address, a number and a code", () => {
    expect(dirOf({ type: "tel" }).marked).toBe(true);
    expect(dirOf({ type: "url" }).marked).toBe(true);
    expect(dirOf({ type: "number" }).marked).toBe(true);
    expect(dirOf({ type: "password" }).marked).toBe(true);
    expect(dirOf({ type: "text", inputMode: "numeric" }).marked).toBe(true);
  });

  test("is off for free text, and on when asked for", () => {
    expect(dirOf({ type: "text" }).marked).toBe(false);
    expect(dirOf({ type: "text", alwaysLeft: true })).toMatchObject({ ltr: true, marked: true });
    expect(dirOf({ type: "search", alwaysLeft: true }).marked).toBe(true);
  });

  test("false lets an address follow the language", () => {
    expect(dirOf({ type: "tel", alwaysLeft: false })).toMatchObject({ auto: true, marked: false });
  });

  test("never reaches the DOM as an attribute", () => {
    expect(html({ type: "text", alwaysLeft: true })).not.toContain("alwaysLeft");
    expect(html({ type: "email", alwaysLeft: true })).not.toContain("alwaysleft");
  });

  test("a field with a prefix keeps its adornments on the left side of the text", () => {
    const out = html({ type: "tel", prefix: "+966" });
    expect(out).not.toContain("data-flip");
    expect(out).toContain("data-ok-ltr");
  });
});
