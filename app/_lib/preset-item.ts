// SPDX-License-Identifier: Apache-2.0
// The registry item `shadcn init` installs for an OKUI preset. It is a `registry:base` item: the CLI
// merges its `config` into components.json, writes its `cssVars` into the global CSS, writes its
// files, installs the items it depends on and prints its `docs`. `extends: "none"` keeps the CLI from
// installing a shadcn style of its own on top. The static `init` item in registry.json is this item
// for the default preset (scripts/registry-sync.ts writes it); the route /r/preset/<code> serves it
// for any other code.
//
// What a choice becomes in the project:
//   shape, radius      CSS variables on :root, the same tokens [data-ok-shape] sets on an element
//   variant, ring, depth  lib/okui/look.ts, the default every field falls back to (useFieldLook)
//   base, accent       the theme items (or the generated theme, for a color of your own)
// The color mode and the direction are not part of a preset: the printed steps only say where to set them.
import { hasOwnDepth } from "../../registry/okui/lib/look-maps";
import { REGISTRY_NAME, REGISTRY_URL_TEMPLATE, SITE_URL } from "./site";
import {
  DEFAULT_PRESET,
  encodePreset,
  type PresetLook,
  type PresetRadius,
  type PresetShape,
} from "./preset-code";
import { generateTheme, THEME_INLINE, type Tokens } from "./theme-gen";
import { isAccentName, isBaseName } from "./palettes";

/** The base radius of each level, in rem: the value of `--ok-radius`. Same as the sheet's. */
export const RADIUS_VALUE: Record<PresetRadius, string> = {
  small: "0.375rem",
  // The default keeps the link to the project's own `--radius`, as foundation.css has it.
  medium: "var(--radius-lg, 0.5rem)",
  large: "0.75rem",
  xlarge: "1rem",
};

/** What `[data-ok-shape]` sets on an element in foundation.css, written onto :root instead. */
export const SHAPE_TOKENS: Record<PresetShape, Tokens> = {
  sharp: {
    "ok-icon-rounded": "none",
    "ok-icon-sharp": "inline",
    "ok-radius-control": "0",
    "ok-radius-surface": "0",
    "ok-radius-badge": "0",
    "ok-radius-avatar": "0",
    "ok-radius-check": "0",
    "ok-radius-control-xs": "0",
    "ok-radius-control-sm": "0",
    "ok-radius-control-lg": "0",
    "ok-radius-control-xl": "0",
    "ok-radius-control-2xl": "0",
    "ok-radius-surface-lg": "0",
  },
  rounded: {
    "ok-icon-rounded": "inline",
    "ok-icon-sharp": "none",
    "ok-radius-control": "var(--ok-radius)",
    "ok-radius-surface": "var(--ok-radius)",
    "ok-radius-badge": "calc(var(--ok-radius) / 2)",
    "ok-radius-avatar": "var(--ok-radius)",
    "ok-radius-check": "calc(var(--ok-radius) / 3)",
    "ok-radius-control-xs": "calc(var(--ok-radius) * 0.75)",
    "ok-radius-control-sm": "calc(var(--ok-radius) * 0.875)",
    "ok-radius-control-lg": "calc(var(--ok-radius) * 1.25)",
    "ok-radius-control-xl": "calc(var(--ok-radius) * 1.5)",
    "ok-radius-control-2xl": "calc(var(--ok-radius) * 1.75)",
    "ok-radius-surface-lg": "calc(var(--ok-radius) * 1.5)",
  },
  pill: {
    "ok-icon-rounded": "inline",
    "ok-icon-sharp": "none",
    "ok-radius-control": "var(--ok-radius-full)",
    "ok-radius-surface": "calc(var(--ok-radius) * 2)",
    "ok-radius-badge": "var(--ok-radius-full)",
    "ok-radius-avatar": "var(--ok-radius-full)",
    "ok-radius-check": "calc(var(--ok-radius) / 2)",
    "ok-radius-control-xs": "var(--ok-radius-full)",
    "ok-radius-control-sm": "var(--ok-radius-full)",
    "ok-radius-control-lg": "var(--ok-radius-full)",
    "ok-radius-control-xl": "var(--ok-radius-full)",
    "ok-radius-control-2xl": "var(--ok-radius-full)",
    "ok-radius-surface-lg": "calc(var(--ok-radius) * 3)",
  },
};

/** The text of lib/okui/look.ts for a variant, a focus ring and a depth (`null`: the variant's). */
export function lookSource(
  variant: string,
  focusRing: boolean,
  depth: boolean | null = null,
): string {
  // Written only when it differs from what the variant has by itself.
  const own = hasOwnDepth(variant);
  const raised = (depth ?? own) === own ? "" : `\n  depth: ${depth},`;
  return `// SPDX-License-Identifier: Apache-2.0
import type { FieldLook } from "@/hooks/okui/use-field-look";

/**
 * The look a field takes when neither the field nor a \`FieldLookProvider\` above it says otherwise.
 * \`shadcn init\` with an OKUI preset writes this file from the preset's field variant, focus ring
 * and depth; edit it by hand, or run init with another preset, to change it for the whole project.
 */
export const DEFAULT_LOOK: Required<FieldLook> & { depth?: boolean } = {
  variant: ${JSON.stringify(variant)},
  focusRing: ${focusRing},${raised}
};
`;
}

const BASE_COLORS = new Set([
  "neutral",
  "stone",
  "zinc",
  "gray",
  "mauve",
  "olive",
  "mist",
  "taupe",
]);

/** The theme items a choice depends on, base first, or none when a color of your own is made inline. */
function themeDependencies(choice: PresetLook): string[] {
  if (choice.tint || choice.color) return [];
  const list = [`${REGISTRY_NAME}/theme-${choice.base}`];
  if (choice.accent) list.push(`${REGISTRY_NAME}/theme-accent-${choice.accent}`);
  return list;
}

function nextSteps(): string {
  const lines = [
    "OKUI is set up. One edit to your root layout is left, because a command does not edit your layout.",
    "Add this import to it (use your own alias prefix if it is not @/):",
    "",
    '  import { MessagesProvider } from "@/hooks/okui/use-messages";',
    "",
    "and make the <html> and <body> of the layout read:",
    "",
    '  <html lang="en" dir="ltr">',
    "    <body>",
    '      <MessagesProvider lang="en">{children}</MessagesProvider>',
    "    </body>",
    "  </html>",
    "",
    'Set lang and dir from the language of your page: lang="ar" dir="rtl" for Arabic.',
    'The dark theme applies under a "dark" class on <html> or an ancestor: add it when the reader chooses dark.',
    `Docs: ${SITE_URL}/en/docs/installation`,
  ];
  return lines.join("\n");
}

export type BaseItem = {
  $schema: string;
  name: string;
  type: "registry:base";
  extends: "none";
  title: string;
  description: string;
  meta: { license: "Apache-2.0"; preset: string };
  dependencies?: string[];
  registryDependencies: string[];
  config: {
    tailwind: { baseColor: string; cssVariables: true };
    registries: Record<string, string>;
  };
  cssVars?: { theme: Tokens; light: Tokens; dark: Tokens };
  css: { ":root": Tokens };
  files?: { path: string; type: "registry:lib"; target: string; content: string }[];
  docs: string;
};

/**
 * The item of a look. `withLook` writes lib/okui/look.ts as the item's own file; the static `init`
 * leaves it out, because Foundation already ships the default one.
 */
export function presetItem(
  choice: PresetLook,
  { withLook = true, registry = REGISTRY_URL_TEMPLATE } = {},
): BaseItem {
  const code = encodePreset(choice);
  const isDefault = code === encodePreset(DEFAULT_PRESET);
  const own = choice.tint || choice.color ? generateTheme(themeChoice(choice)) : null;
  const item: BaseItem = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: "init",
    type: "registry:base",
    extends: "none",
    title: isDefault ? "OKUI init" : `OKUI preset ${code}`,
    description: isDefault
      ? "Prepares a project for OKUI: the registry, the Foundation tokens, the neutral theme and the default look."
      : `Prepares a project for OKUI with the preset ${code}: its theme, shape, radius and field defaults.`,
    meta: { license: "Apache-2.0", preset: code },
    registryDependencies: [
      `${REGISTRY_NAME}/utils`,
      `${REGISTRY_NAME}/foundation`,
      ...themeDependencies(choice),
    ],
    config: {
      tailwind: {
        baseColor: !choice.tint && BASE_COLORS.has(choice.base) ? choice.base : "neutral",
        cssVariables: true,
      },
      registries: { [REGISTRY_NAME]: registry },
    },
    // A color of your own is the whole generated theme, written as the theme items are.
    ...(own ? { cssVars: { theme: THEME_INLINE, light: own.light, dark: own.dark } } : {}),
    // Radius and shape go in `css`, not `cssVars`: the CLI would also copy every `cssVars` name into
    // `@theme inline` as `--name: var(--name)`, a variable that refers to itself.
    css: {
      ":root": Object.fromEntries(
        Object.entries({
          "ok-radius": RADIUS_VALUE[choice.radius],
          ...SHAPE_TOKENS[choice.shape],
        }).map(([name, value]) => [`--${name}`, value]),
      ),
    },
    docs: nextSteps(),
  };
  if (withLook) {
    item.files = [
      {
        // The path Foundation's copy has, so the two are one file for the CLI.
        path: "registry/okui/lib/look.ts",
        type: "registry:lib",
        target: "lib/okui/look.ts",
        content: lookSource(choice.variant, choice.ring, choice.depth),
      },
    ];
  }
  return item;
}

function themeChoice(choice: PresetLook) {
  return {
    base: choice.tint
      ? { kind: "tint" as const, hue: choice.tint.hue, chroma: choice.tint.chroma }
      : { kind: "palette" as const, name: isBaseName(choice.base) ? choice.base : "neutral" },
    accent: choice.color
      ? { kind: "custom" as const, color: choice.color }
      : choice.accent && isAccentName(choice.accent)
        ? { kind: "palette" as const, name: choice.accent }
        : { kind: "base" as const },
  };
}
