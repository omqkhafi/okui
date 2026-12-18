// SPDX-License-Identifier: Apache-2.0
// What the Icons page shows and hands out, apart from its markup: the choices a reader makes and
// their place in the address, the search, the code snippets and the exported SVG. Pure, so the
// browser, the lab page and the tests run the same code.
import {
  DEFAULT_STROKE,
  ICON_FAMILIES,
  ICON_VARIANTS,
  toSvg,
  type IconData,
  type IconFamily,
  type IconVariant,
} from "@/lib/okui/icon-render";

import { iconExportName } from "./icon-items";
import { normalize } from "./search-match";

/** One icon as the page holds it: the drawing and its search words. The name is its key. */
export type SetIcon = Omit<IconData, "name"> & {
  /** Other names the icon is looked for under. */
  aliases?: string[];
  tags: { en: string[]; ar: string[] };
  status?: "review";
  note?: string;
};

type Named = { en: string; ar: string };
export type SetSubcategory = {
  id: string;
  name: Named;
  icons: string[];
  /** The group of a category's `related` icons, which installs as no item. */
  related?: true;
};
export type SetCategory = {
  id: string;
  name: Named;
  subcategories: SetSubcategory[];
  /** Icons listed in other categories that also fit this one. */
  related?: { name: Named; icons: string[] };
};

/** The id of the group `filterSet` makes of a category's `related` icons. */
export const RELATED_GROUP = "related";

/** The whole set, as `/icons.json` serves it. */
export type IconSet = { categories: SetCategory[]; icons: Record<string, SetIcon> };

export const iconData = (name: string, icon: SetIcon): IconData => ({ name, ...icon });

/** The shapes in the order the control offers them. */
export const SHAPE_ORDER: readonly IconFamily[] = ["sharp", "rounded"];

/** Ten sizes, the ten stops of the inline slider. */
export const SIZE_RANGE = { min: 12, max: 48, step: 4 } as const;
export const STROKE_RANGE = { min: 1, max: 2.5, step: 0.25 } as const;
/** The sizes a file is offered in. */
export const EXPORT_SIZES = [16, 24, 32, 48, 64, 128, 256, 512] as const;
export const DEFAULT_EXPORT_SIZE = 24;

/** The styles with a second tone, which a second color can replace. */
export const hasSecondTone = (variant: IconVariant) =>
  variant === "twotone" || variant === "duotone" || variant === "bulk";

export type IconsView = {
  query: string;
  /** A category id, or empty for all of them. */
  category: string;
  family: IconFamily;
  variant: IconVariant;
  size: number;
  stroke: number;
  /** `#rrggbb`, or empty for the color of the text. */
  color: string;
  /** `#rrggbb`, or empty for the tone the style has of its own. */
  secondary: string;
  /** The chosen icon, or empty. */
  icon: string;
};

export const DEFAULT_VIEW: IconsView = {
  query: "",
  category: "",
  family: "rounded",
  variant: "stroke",
  size: 32,
  stroke: DEFAULT_STROKE,
  color: "",
  secondary: "",
  icon: "",
};

const HEX = /^#?([\da-f]{6})$/i;

/** `#rrggbb` in lower case from a color with or without its `#`, or empty when it is not one. */
export const hexColor = (value: string | null | undefined) => {
  const match = HEX.exec(value ?? "");
  return match ? `#${match[1]!.toLowerCase()}` : "";
};

const inRange = (
  value: string | null,
  { min, max, step }: { min: number; max: number; step: number },
  fallback: number,
) => {
  const number = Number(value ?? Number.NaN);
  if (!Number.isFinite(number)) return fallback;
  const stepped = min + Math.round((number - min) / step) * step;
  return Math.min(max, Math.max(min, stepped));
};

const oneOf = <T extends string>(value: string | null, options: readonly T[], fallback: T) =>
  (options as readonly string[]).includes(value ?? "") ? (value as T) : fallback;

const SLUG = /^[a-z0-9-]+$/;
const slug = (value: string | null) => (value && SLUG.test(value) ? value : "");

/** The choices an address holds. What it does not say, or says wrongly, is the default. */
export function readView(search: string): IconsView {
  const query = new URLSearchParams(search);
  return {
    query: (query.get("q") ?? "").slice(0, 80),
    category: slug(query.get("category")),
    family: oneOf(query.get("shape"), ICON_FAMILIES, DEFAULT_VIEW.family),
    variant: oneOf(query.get("style"), ICON_VARIANTS, DEFAULT_VIEW.variant),
    size: inRange(query.get("size"), SIZE_RANGE, DEFAULT_VIEW.size),
    stroke: inRange(query.get("stroke"), STROKE_RANGE, DEFAULT_VIEW.stroke),
    color: hexColor(query.get("color")),
    secondary: hexColor(query.get("color2")),
    icon: slug(query.get("icon")),
  };
}

/** The query of the choices that are not the defaults, with its `?`, or empty. */
export function viewQuery(view: IconsView): string {
  const query = new URLSearchParams();
  const put = (key: string, value: string | number, fallback: string | number) => {
    if (value !== fallback) query.set(key, String(value));
  };
  put("q", view.query, "");
  put("category", view.category, "");
  put("shape", view.family, DEFAULT_VIEW.family);
  put("style", view.variant, DEFAULT_VIEW.variant);
  put("size", view.size, DEFAULT_VIEW.size);
  put("stroke", view.stroke, DEFAULT_VIEW.stroke);
  put("color", view.color.slice(1), "");
  put("color2", view.secondary.slice(1), "");
  put("icon", view.icon, "");
  const text = query.toString();
  return text ? `?${text}` : "";
}

/** The words of a query, ready to be looked for. An Arabic word also matches without its article. */
export function searchWords(query: string): string[][] {
  return normalize(query)
    .split(/[\s,،]+/)
    .filter(Boolean)
    .map((word) => (word.startsWith("ال") && word.length > 3 ? [word, word.slice(2)] : [word]));
}

/** The text of an icon the search looks in: its name and its other names, spaced and not, and its words in both languages. */
export const searchText = (name: string, icon: Pick<SetIcon, "tags" | "aliases">) =>
  normalize(
    [name, ...(icon.aliases ?? [])]
      .flatMap((known) => [known, known.replaceAll("-", " ")])
      .concat(icon.tags.en, icon.tags.ar)
      .join("\n"),
  );

/** `searchText` of every icon, by name. */
export const searchTexts = (icons: Record<string, Pick<SetIcon, "tags" | "aliases">>) =>
  new Map(Object.entries(icons).map(([name, icon]) => [name, searchText(name, icon)]));

/** How many icons the categories hold. */
export const iconCount = (categories: readonly Pick<SetCategory, "subcategories">[]) =>
  categories.reduce(
    (sum, category) =>
      sum + category.subcategories.reduce((part, sub) => part + sub.icons.length, 0),
    0,
  );

export const matchesWords = (text: string, words: string[][]) =>
  words.every((forms) => forms.some((form) => text.includes(form)));

/** A category's own groups, then the group of its related icons. */
const withRelated = ({ subcategories, related }: SetCategory): SetSubcategory[] =>
  related ? [...subcategories, { id: RELATED_GROUP, ...related, related: true }] : subcategories;

/**
 * The categories with the icons that hold every word of the query. Empty groups are left out. Only
 * a chosen category lists its related icons: in the whole set each icon is shown once.
 * `texts` holds `searchText` of each icon, so typing does not normalize the whole set again; an
 * icon that is not in it is left out, which narrows the set.
 */
export function filterSet(
  categories: readonly SetCategory[],
  texts: ReadonlyMap<string, string>,
  query: string,
  category = "",
): SetCategory[] {
  const words = searchWords(query);
  return categories
    .filter((entry) => !category || entry.id === category)
    .map((entry) => ({
      ...entry,
      subcategories: (category ? withRelated(entry) : entry.subcategories)
        .map((sub) => ({
          ...sub,
          icons: sub.icons.filter((name) => {
            const text = texts.get(name);
            return text !== undefined && matchesWords(text, words);
          }),
        }))
        .filter((sub) => sub.icons.length > 0),
    }))
    .filter((entry) => entry.subcategories.length > 0);
}

export type Drawn = Pick<IconsView, "family" | "variant" | "stroke" | "color" | "secondary">;

/** The React that draws the icon as chosen: only the props that are not the defaults. */
export function reactCode(name: string, view: Drawn, size: number): string {
  const exported = iconExportName(name);
  const props = [
    `icon={${exported}}`,
    view.family === DEFAULT_VIEW.family ? "" : `family="${view.family}"`,
    view.variant === DEFAULT_VIEW.variant ? "" : `variant="${view.variant}"`,
    `size={${size}}`,
    view.stroke === DEFAULT_STROKE ? "" : `strokeWidth={${view.stroke}}`,
    view.color ? `color="${view.color}"` : "",
    view.secondary && hasSecondTone(view.variant) ? `secondaryColor="${view.secondary}"` : "",
  ].filter(Boolean);
  const tag = `<Icon ${props.join(" ")} />`;
  return [
    'import { Icon } from "@/components/okui/icon";',
    `import { ${exported} } from "@/lib/okui/icons/${name}";`,
    "",
    tag.length > 60 ? `<Icon\n  ${props.join("\n  ")}\n/>` : tag,
  ].join("\n");
}

/**
 * The SVG file of the icon as chosen. Without a color it keeps `currentColor`. A color replaces it,
 * and a second color takes the place of the faded tone, as `Icon` does it.
 */
export function svgCode(name: string, icon: SetIcon, view: Drawn, size: number): string {
  let svg = toSvg(iconData(name, icon), view.family, view.variant, {
    strokeWidth: view.stroke,
    size,
  });
  const secondary = hasSecondTone(view.variant) ? view.secondary : "";
  if (secondary) {
    svg = svg.replace(/ opacity="[\d.]+"/g, ` color="${secondary}"`);
    // The rest still says `currentColor`, which now means the color set on the root.
    if (view.color) svg = svg.replace("<svg ", `<svg color="${view.color}" `);
  } else if (view.color) {
    svg = svg.replaceAll("currentColor", view.color);
  }
  return svg;
}

export const svgFileName = (name: string, view: Drawn, extension: "svg" | "png") =>
  `${name}-${view.family}-${view.variant}.${extension}`;
