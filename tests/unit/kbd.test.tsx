// SPDX-License-Identifier: Apache-2.0
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToString } from "react-dom/server";

import {
  Kbd,
  KbdGroup,
  kbdVariants,
  resolveKbdKeys,
  useKbdPlatform,
} from "../../registry/okui/components/kbd";
import { MessagesProvider } from "../../registry/okui/hooks/use-messages";
import { ar, en } from "../../registry/okui/lib/messages";
import { luminance, type Oklch } from "./helpers/color";
import { root } from "./helpers/files";
import { findPhysical } from "./helpers/physical";

const source = readFileSync(join(root, "registry/okui/components/kbd.tsx"), "utf8");
const theme = readFileSync(join(root, "registry/okui/styles/theme-neutral.css"), "utf8");
const server = (element: React.ReactElement) => renderToString(element).replace(/<!-- -->/g, "");
const attr = (html: string, name: string) => new RegExp(`${name}="([^"]*)"`).exec(html)?.[1];
const caps = (html: string) => [...html.matchAll(/<kbd[^>]*data-slot="kbd"[^>]*>(.*?)<\/kbd>/g)];
// A legend drawn with an icon says which key it stands for in `data-legend`.
const legends = (html: string) =>
  caps(html).map(
    (cap) =>
      /<span aria-hidden="true" data-legend="(.*?)">/.exec(cap[1]!)?.[1] ??
      /<span aria-hidden="true">(.*?)<\/span>/.exec(cap[1]!)?.[1] ??
      cap[1],
  );
const spoken = (html: string) =>
  caps(html).map((cap) => /<span class="sr-only">(.*?)<\/span>/.exec(cap[1]!)?.[1]);
const group = (html: string) => /<kbd[^>]*data-slot="kbd-group"[^>]*>/.exec(html)?.[0];

describe("Kbd on the server", () => {
  test("a cap of free text is one kbd with its slot, look and size", () => {
    const html = server(<Kbd>Esc</Kbd>);
    expect(html).toMatch(/^<kbd /);
    expect(attr(html, "data-slot")).toBe("kbd");
    expect(attr(html, "data-variant")).toBe("soft");
    expect(attr(html, "data-size")).toBe("md");
    expect(html).toContain(">Esc</kbd>");
    expect(group(html)).toBeUndefined();
  });

  test("one key is one kbd, and several are a kbd group of kbds", () => {
    expect(group(server(<Kbd keys="esc" />))).toBeUndefined();
    const html = server(<Kbd keys="mod+k" />);
    expect(group(html)).toBeDefined();
    expect(caps(html)).toHaveLength(2);
    expect(html.indexOf('data-slot="kbd-group"')).toBeLessThan(html.indexOf('data-slot="kbd"'));
  });

  test("the server draws the form for a PC, so the first client render matches it", () => {
    expect(legends(server(<Kbd keys="mod+shift+k" />))).toEqual(["Ctrl", "Shift", "K"]);
  });

  test("a combination is set left to right on its own, and a single cap does not force it", () => {
    expect(attr(group(server(<Kbd keys="mod+k" />))!, "dir")).toBe("ltr");
    expect(server(<Kbd keys="esc" />)).not.toContain("dir=");
    expect(server(<Kbd>Esc</Kbd>)).not.toContain("dir=");
  });

  test("an empty keys is a cap of its children and asks the SDK for nothing", () => {
    expect(server(<Kbd keys="">Fn</Kbd>)).toContain(">Fn</kbd>");
    expect(server(<Kbd keys="  ">Fn</Kbd>)).toContain(">Fn</kbd>");
    expect(server(<Kbd keys={[]}>Fn</Kbd>)).toContain(">Fn</kbd>");
    expect(server(<Kbd />)).toContain("<kbd");
  });

  test("a platform of its own is drawn whatever the reader has", () => {
    expect(legends(server(<Kbd platform="mac" keys="mod+shift+k" />))).toEqual(["⇧", "⌘", "K"]);
    expect(legends(server(<Kbd platform="pc" keys="mod+shift+k" />))).toEqual([
      "Ctrl",
      "Shift",
      "K",
    ]);
  });

  test("a plus goes between the caps of one shortcut, and nowhere by default", () => {
    expect(server(<Kbd keys="mod+k" />)).not.toContain("kbd-separator");
    const html = server(<Kbd keys="ctrl+alt+delete" separator="plus" />);
    expect(html.match(/data-slot="kbd-separator"/g)).toHaveLength(2);
    expect(html).toContain('aria-hidden="true" data-slot="kbd-separator"');
  });

  test("a sequence puts the word for then between its steps", () => {
    const html = server(<Kbd keys="g then i" />);
    expect(legends(html)).toEqual(["G", "I"]);
    expect(html).toContain(`data-slot="kbd-then"`);
    expect(html).toContain(`>${en.kbdThen}<`);
    expect(html.match(/data-slot="kbd-group"/g)).toHaveLength(1);
  });

  test("a sequence of shortcuts keeps each step as a group", () => {
    const html = server(<Kbd platform="pc" keys="mod+k then mod+c" />);
    expect(html.match(/data-slot="kbd-group"/g)).toHaveLength(3);
    expect(legends(html)).toEqual(["Ctrl", "K", "Ctrl", "C"]);
    expect(html.match(/data-slot="kbd-then"/g)).toHaveLength(1);
  });

  test("the same key twice in a sequence does not repeat a React key", () => {
    const errors: unknown[] = [];
    const original = console.error;
    console.error = (...args) => errors.push(args);
    try {
      server(<Kbd keys="g then g" />);
    } finally {
      console.error = original;
    }
    expect(errors).toEqual([]);
  });

  test("the word for then and the names of keys come from the language of the page", () => {
    const html = server(
      <MessagesProvider lang="ar">
        <Kbd platform="mac" keys="mod+k then enter" />
      </MessagesProvider>,
    );
    expect(html).toContain(`>${ar.kbdThen}<`);
    expect(spoken(html)).toEqual([ar.kbdKeys.command, "K", ar.kbdKeys.enter]);
  });

  test("an array is the keys of one shortcut", () => {
    expect(legends(server(<Kbd platform="pc" keys={["mod", "enter"]} />))).toEqual([
      "Ctrl",
      "Enter",
    ]);
  });

  test("only the first of the alternatives is drawn, as a hint does", () => {
    expect(legends(server(<Kbd platform="pc" keys="mod+shift+z mod+y" />))).toEqual([
      "Ctrl",
      "Shift",
      "Z",
    ]);
  });

  test("className is merged last and other props pass through", () => {
    const html = server(<Kbd className="my-cap" id="k" data-test="x" keys="esc" />);
    expect(attr(html, "class")!.split(" ").at(-1)).toBe("my-cap");
    expect(attr(html, "id")).toBe("k");
    expect(attr(html, "data-test")).toBe("x");
  });

  test("a platform hook never returns auto and a server is a PC", () => {
    let seen = "";
    function Probe({ platform }: { platform?: "auto" | "mac" | "pc" }) {
      seen = useKbdPlatform(platform);
      return null;
    }
    server(<Probe />);
    expect(seen).toBe("pc");
    server(<Probe platform="mac" />);
    expect(seen).toBe("mac");
  });
});

describe("the keys", () => {
  const names = en.kbdKeys;
  const draw = (keys: string, platform: "mac" | "pc") =>
    resolveKbdKeys(keys, platform, names)[0]!.map((key) => key.legend);

  test("the modifiers on Apple are in the order Apple writes them", () => {
    expect(draw("mod+shift+alt+ctrl+k", "mac")).toEqual(["⌃", "⌥", "⇧", "⌘", "K"]);
  });

  test("on a PC the order is the one given", () => {
    expect(draw("shift+mod+k", "pc")).toEqual(["Shift", "Ctrl", "K"]);
  });

  test("special keys have a symbol on Apple and a word elsewhere", () => {
    expect(draw("enter", "mac")).toEqual(["↵"]);
    expect(draw("enter", "pc")).toEqual(["Enter"]);
    expect(draw("backspace", "mac")).toEqual(["⌫"]);
    expect(draw("backspace", "pc")).toEqual(["Backspace"]);
    expect(draw("tab", "mac")).toEqual(["⇥"]);
    expect(draw("tab", "pc")).toEqual(["Tab"]);
    expect(draw("delete", "pc")).toEqual(["Del"]);
    expect(draw("cmd+k", "pc")).toEqual(["Win", "K"]);
  });

  test("escape, space, home and the function keys read the same everywhere", () => {
    for (const platform of ["mac", "pc"] as const) {
      expect(draw("esc", platform)).toEqual(["Esc"]);
      expect(draw("escape", platform)).toEqual(["Esc"]);
      expect(draw("space", platform)).toEqual(["Space"]);
      expect(draw("home", platform)).toEqual(["Home"]);
      expect(draw("f5", platform)).toEqual(["F5"]);
    }
  });

  test("the arrows are characters and the same on both", () => {
    for (const platform of ["mac", "pc"] as const) {
      expect(draw("up", platform)).toEqual(["↑"]);
      expect(draw("down", platform)).toEqual(["↓"]);
      expect(draw("left", platform)).toEqual(["←"]);
      expect(draw("right", platform)).toEqual(["→"]);
    }
  });

  test("names are not case sensitive and letters are drawn as capitals", () => {
    expect(draw("MOD+Shift+k", "pc")).toEqual(["Ctrl", "Shift", "K"]);
    expect(draw("mod+/", "pc")).toEqual(["Ctrl", "/"]);
    expect(draw("mod+1", "pc")).toEqual(["Ctrl", "1"]);
  });

  test("a key with the name of a plus is drawn as one", () => {
    expect(draw("mod+plus", "pc")).toEqual(["Ctrl", "+"]);
  });

  test("what is said is the name of the key for the platform, from the messages", () => {
    const say = (keys: string, platform: "mac" | "pc", table = en.kbdKeys) =>
      resolveKbdKeys(keys, platform, table)[0]!.map((key) => key.name);
    expect(say("mod+alt+shift+enter", "mac")).toEqual(["Option", "Shift", "Command", "Enter"]);
    expect(say("mod+alt+k", "pc")).toEqual(["Control", "Alt", "K"]);
    expect(say("meta+k", "pc")).toEqual(["Windows", "K"]);
    expect(say("up", "pc")).toEqual([en.kbdKeys.arrowUp]);
    expect(say("pageup", "pc", ar.kbdKeys)).toEqual([ar.kbdKeys.pageUp]);
  });

  test("a sequence splits on then, in any case, and a lone word is one step", () => {
    expect(resolveKbdKeys("g THEN i", "pc", names)).toHaveLength(2);
    expect(resolveKbdKeys("g", "pc", names)).toHaveLength(1);
    expect(resolveKbdKeys("", "pc", names)).toEqual([]);
  });
});

describe("Kbd for a screen reader", () => {
  test("each key says its name, and the symbol is hidden", () => {
    const html = server(<Kbd platform="mac" keys="mod+shift+k" />);
    expect(spoken(html)).toEqual(["Shift", "Command", "K"]);
    for (const cap of caps(html)) expect(cap[1]).toMatch(/<span aria-hidden="true"[ >]/);
  });

  test("a label is said in place of the keys, and the caps are silent", () => {
    const html = server(<Kbd keys="mod+k" label="Open the search" />);
    expect(html).toContain('<span class="sr-only">Open the search</span>');
    expect(spoken(html)).toEqual([undefined, undefined]);
    expect(html).not.toContain("Control<");
  });

  test("a label on one cap is said instead of its key", () => {
    const html = server(<Kbd keys="esc" label="Close" />);
    expect(html).toContain('<span class="sr-only">Close</span>');
    expect(html).not.toContain(en.kbdKeys.escape);
  });

  test("a label on a cap of free text hides the text and says the label", () => {
    const html = server(<Kbd label="Escape">Esc</Kbd>);
    expect(html).toContain('<span aria-hidden="true">Esc</span>');
    expect(html).toContain('<span class="sr-only">Escape</span>');
  });

  test("free text with no label is read as it is", () => {
    const html = server(<Kbd>Esc</Kbd>);
    expect(html).not.toContain("aria-hidden");
    expect(html).not.toContain("sr-only");
  });

  test("a decorative cap or group is hidden from assistive technology", () => {
    expect(attr(server(<Kbd keys="esc" decorative />), "aria-hidden")).toBe("true");
    expect(attr(group(server(<Kbd keys="mod+k" decorative />))!, "aria-hidden")).toBe("true");
    expect(attr(server(<Kbd decorative>Esc</Kbd>), "aria-hidden")).toBe("true");
    expect(server(<Kbd keys="esc" />)).not.toMatch(/^<kbd[^>]*aria-hidden/);
  });

  test("an aria-hidden of your own wins over decorative", () => {
    expect(
      server(
        <Kbd aria-hidden={false} decorative>
          Esc
        </Kbd>,
      ),
    ).toContain('aria-hidden="false"');
  });

  test("the word for then is said in a sequence, and not when the group has a label", () => {
    expect(server(<Kbd keys="g then i" />)).not.toMatch(/data-slot="kbd-then"[^>]*aria-hidden/);
    expect(server(<Kbd keys="g then i" label="Go to inbox" />)).toMatch(
      /aria-hidden="true"[^>]*data-slot="kbd-then"/,
    );
  });

  test("a cap is not focusable and has no role", () => {
    const html = server(<Kbd keys="mod+k" />);
    expect(html).not.toContain("tabindex");
    expect(html).not.toContain("role=");
  });
});

describe("Kbd pressed", () => {
  test("data-pressed marks a cap that is down, and only then", () => {
    expect(server(<Kbd pressed>Esc</Kbd>)).toContain('data-pressed=""');
    expect(server(<Kbd>Esc</Kbd>)).not.toContain('data-pressed=""');
    expect(server(<Kbd pressed={false}>Esc</Kbd>)).not.toContain('data-pressed=""');
  });

  test("a pressed shortcut presses every cap, and a group does the same", () => {
    expect(server(<Kbd keys="mod+k" pressed />).match(/data-pressed=""/g)).toHaveLength(2);
    expect(
      server(
        <KbdGroup pressed>
          <Kbd>A</Kbd>
          <Kbd>B</Kbd>
        </KbdGroup>,
      ).match(/data-pressed=""/g),
    ).toHaveLength(2);
  });

  test("a cap can be up in a group that is down", () => {
    const html = server(
      <KbdGroup pressed>
        <Kbd>A</Kbd>
        <Kbd pressed={false}>B</Kbd>
      </KbdGroup>,
    );
    expect(html.match(/data-pressed=""/g)).toHaveLength(1);
  });

  test("the press scales the cap by the press token, which is 1 under reduced motion", () => {
    expect(kbdVariants()).toContain("data-pressed:scale-(--ok-press-scale)");
    expect(kbdVariants()).toContain("motion-reduce:transition-none");
  });
});

describe("KbdGroup", () => {
  test("hands its size and look to the caps inside, which can set their own", () => {
    const html = server(
      <KbdGroup size="lg" variant="solid">
        <Kbd>A</Kbd>
        <Kbd size="sm" variant="soft">
          B
        </Kbd>
      </KbdGroup>,
    );
    const [a, b] = [...html.matchAll(/<kbd[^>]*data-slot="kbd"[^>]*>/g)].map((m) => m[0]);
    expect(attr(a!, "data-size")).toBe("lg");
    expect(attr(a!, "data-variant")).toBe("solid");
    expect(attr(b!, "data-size")).toBe("sm");
    expect(attr(b!, "data-variant")).toBe("soft");
  });

  test("puts a plus or the word for then between its children", () => {
    const children = [<Kbd key="a">A</Kbd>, <Kbd key="b">B</Kbd>, <Kbd key="c">C</Kbd>];
    expect(
      server(<KbdGroup separator="plus">{children}</KbdGroup>).match(/kbd-separator/g),
    ).toHaveLength(2);
    expect(
      server(<KbdGroup separator="then">{children}</KbdGroup>).match(/kbd-then/g),
    ).toHaveLength(2);
    expect(server(<KbdGroup>{children}</KbdGroup>)).not.toMatch(/kbd-(separator|then)/);
  });

  test("is set left to right and a dir of your own wins", () => {
    expect(attr(group(server(<KbdGroup>x</KbdGroup>))!, "dir")).toBe("ltr");
    expect(attr(group(server(<KbdGroup dir="rtl">x</KbdGroup>))!, "dir")).toBe("rtl");
  });

  test("a label is said once and silences the caps inside", () => {
    const html = server(
      <KbdGroup label="Select a range">
        <Kbd>Shift</Kbd>
        <Kbd>Click</Kbd>
      </KbdGroup>,
    );
    expect(html).toContain('<span class="sr-only">Select a range</span>');
    expect(html.match(/<span aria-hidden="true">/g)).toHaveLength(2);
  });
});

describe("Kbd sizes and looks", () => {
  test("the height of each size is its own token, and no size has a height of its own", () => {
    expect(kbdVariants({ size: "sm" })).toContain("[--ok-kbd-height:var(--ok-badge-sm)]");
    expect(kbdVariants({ size: "md" })).toContain("[--ok-kbd-height:var(--ok-badge-md)]");
    expect(kbdVariants({ size: "lg" })).toContain("[--ok-kbd-height:var(--ok-badge-lg)]");
    expect(kbdVariants({ size: "inherit" })).toContain("[--ok-kbd-height:1.6em]");
    for (const size of ["sm", "md", "lg", "inherit"] as const) {
      const classes = kbdVariants({ size }).split(" ");
      expect(classes).toContain("h-(--ok-kbd-height)");
      expect(classes).toContain("min-w-(--ok-kbd-height)");
      expect(classes.filter((name) => /^h-\d|^h-\[/.test(name))).toEqual([]);
    }
  });

  test("the type of each size is a step of the scale", () => {
    expect(kbdVariants({ size: "sm" })).toContain("text-2xs");
    expect(kbdVariants({ size: "md" })).toContain("text-xs");
    expect(kbdVariants({ size: "lg" })).toContain("text-sm");
  });

  test("every look and every size is a different set of classes", () => {
    const variants = ["soft", "solid", "inherit"] as const;
    expect(new Set(variants.map((variant) => kbdVariants({ variant }))).size).toBe(3);
    const sizes = ["sm", "md", "lg", "inherit"] as const;
    expect(new Set(sizes.map((size) => kbdVariants({ size }))).size).toBe(4);
  });

  test("the inherited look takes the color of its container", () => {
    const classes = kbdVariants({ variant: "inherit" });
    expect(classes).toContain("text-inherit");
    // Its face is a wash of that color: the hover overlay, which reads `currentColor`.
    expect(classes).toContain("from-(--ok-hover-overlay)");
  });

  test("a cap is flat: no border, no shadow, no edge to close, and a press is an overlay", () => {
    for (const variant of ["soft", "solid", "inherit"] as const) {
      const classes = kbdVariants({ variant });
      expect(classes).not.toMatch(/(^| )border( |$)|shadow|--ok-kbd-edge|color-mix|outline/);
      expect(classes).toContain("data-pressed:from-(--ok-press-overlay)");
      expect(classes).toContain("data-pressed:scale-(--ok-press-scale)");
      // High contrast mode drops fills, so the edge comes back there.
      expect(classes).toContain("forced-colors:border");
    }
    expect(source).not.toContain("outline");
  });
});

describe("Kbd messages", () => {
  test("every name of a key and the word for then exist in both languages", () => {
    expect(Object.keys(ar.kbdKeys).sort()).toEqual(Object.keys(en.kbdKeys).sort());
    for (const [key, value] of Object.entries(en.kbdKeys)) {
      expect(value).toMatch(/\p{Script=Latin}/u);
      expect(ar.kbdKeys[key as keyof typeof ar.kbdKeys]).toMatch(/\p{Script=Arabic}/u);
    }
    expect(en.kbdThen).toMatch(/\p{Script=Latin}/u);
    expect(ar.kbdThen).toMatch(/\p{Script=Arabic}/u);
  });
});

const CANONICAL = new Set([
  "Control",
  "Shift",
  "Alt",
  "Enter",
  "Escape",
  "Tab",
  "Space",
  "Backspace",
  "Delete",
  "Home",
  "End",
  "Plus",
]);

describe("Kbd source", () => {
  test("starts with the licence line and uses no physical class", () => {
    expect(source.startsWith("// SPDX-License-Identifier: Apache-2.0")).toBe(true);
    expect(findPhysical(source, "kbd.tsx")).toEqual([]);
  });

  test("never writes the words for the two sides of the page, even in a comment", () => {
    // Not the name of an icon module, which an import has to spell out.
    expect(source.replace(/^import .*$/gm, "")).not.toMatch(/\b(left|right)\b/i);
  });

  test("every radius is a token of the theme", () => {
    const radii = source.match(/rounded[\w-]*(\([^)\s]*\)|\[[^\]\s]*\])?/g) ?? [];
    expect(radii.length).toBeGreaterThan(0);
    for (const radius of radii) expect(radius).toMatch(/^rounded-\(--ok-radius-[\w-]+\)$/);
  });

  test("colors come from the theme, never a fixed one", () => {
    expect(source).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(source).not.toMatch(/\b(rgb|hsl|oklch)\(/);
    expect(source).not.toMatch(
      /\b(bg|text|border)-(red|green|blue|amber|yellow|orange|gray|slate|zinc)-/,
    );
  });

  test("class names are written out, never built in a template", () => {
    expect(source).not.toMatch(/(?:bg|text|border|col|row|h|min-w|gap)-\$\{/);
  });

  test("the names of keys and the word for then come from the messages table", () => {
    expect(source).toContain("messages.kbdThen");
    expect(source).toContain("messages.kbdKeys");
    for (const text of Object.values(en.kbdKeys)) {
      // The canonical names of the UI SDK are labels of a switch, not text shown to anyone.
      if (CANONICAL.has(text)) continue;
      expect(source).not.toContain(`"${text}"`);
    }
  });

  test("a shortcut hint is never asked of an empty string", () => {
    expect(source).toMatch(/useShortcutHint\("mod"\)/);
    expect(source).not.toMatch(/useShortcutHint\((?!"mod")/);
    expect(source).not.toMatch(/formatShortcut\(/);
  });

  test("it imports only what the registry allows", () => {
    const imports = [...source.matchAll(/from "([^"]+)"/g)].map((match) => match[1]);
    for (const from of imports) {
      expect(from).toMatch(
        /^(react|@ui-sdk\/react\/shortcuts|class-variance-authority|@\/lib\/utils|@\/(lib|components|hooks)\/okui\/[a-z-]+|@\/lib\/okui\/icons\/[a-z0-9-]+)$/,
      );
    }
  });
});

// The contrast of every look, from the generated theme.
function tokens(block: string) {
  return Object.fromEntries(
    [...block.matchAll(/--([\w-]+):\s*(oklch\([^)]+\));/g)].map((match) => [match[1]!, match[2]!]),
  );
}
const light = tokens(/:root\s*\{([^}]*)\}/.exec(theme)![1]!);
const dark = tokens(/\.dark\s*\{([^}]*)\}/.exec(theme)![1]!);

function parse(value: string): Oklch {
  const match = /oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)/.exec(value)!;
  return { l: Number(match[1]), c: Number(match[2]), h: Number(match[3]) };
}
const toLab = ({ l, c, h }: Oklch) => ({
  l,
  a: c * Math.cos((h * Math.PI) / 180),
  b: c * Math.sin((h * Math.PI) / 180),
});
function mix(top: string, share: number, bottom: string): Oklch {
  const x = toLab(parse(top));
  const y = toLab(parse(bottom));
  const a = x.a * share + y.a * (1 - share);
  const b = x.b * share + y.b * (1 - share);
  return {
    l: x.l * share + y.l * (1 - share),
    c: Math.hypot(a, b),
    h: ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360,
  };
}
const ratio = (a: Oklch, b: Oklch) => {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

describe("Kbd contrast, in light and dark", () => {
  test("the washes the test mixes are the ones the component sets", () => {
    // A soft cap is the second fill step, and its quiet press is the one foundation sets.
    expect(source).toContain("bg-(--ok-fill-2)");
    expect(source).toContain("[--ok-press-overlay:var(--ok-press-quiet)]");
    expect(source).not.toContain("color-mix");
  });

  // --ok-fill-2 is 10% of the text color; the quiet press is another 10% (light) or 4% (dark) of it.
  const PRESS = { light: 0.1, dark: 0.04 } as const;

  for (const [name, t] of [
    ["light", light],
    ["dark", dark],
  ] as const) {
    const page = parse(t["background"]!);
    const foreground = parse(t["foreground"]!);
    const wash = mix(t["foreground"]!, 0.1, t["background"]!);

    test(`${name} soft: text 4.5:1 on the wash, on a card and on the pressed wash`, () => {
      expect(ratio(foreground, wash)).toBeGreaterThanOrEqual(4.5);
      expect(ratio(foreground, mix(t["foreground"]!, 0.1, t["card"]!))).toBeGreaterThanOrEqual(4.5);
      const pressed = mix(t["foreground"]!, PRESS[name], `oklch(${wash.l} ${wash.c} ${wash.h})`);
      expect(ratio(foreground, pressed)).toBeGreaterThanOrEqual(4.5);
    });

    test(`${name} solid: the text on the fill and on the pressed fill is 4.5:1`, () => {
      expect(ratio(page, foreground)).toBeGreaterThanOrEqual(4.5);
      // The press overlay is 16% of the text color, which on a solid cap is the page color.
      expect(ratio(page, mix(t["background"]!, 0.16, t["foreground"]!))).toBeGreaterThanOrEqual(
        4.5,
      );
    });
  }
});
