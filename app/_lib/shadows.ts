// SPDX-License-Identifier: Apache-2.0
// The shadow scale as the Shadows page shows it. The numbers are read from foundation.css, the one
// place they are written, so the live scale, the table, the Markdown twin and the tests can never
// differ from what ships. The names of the levels and of their uses are the page's business.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import type { Locale } from "./locale";

export const SHADOW_RUNGS = ["2xs", "xs", "sm", "md", "lg", "xl", "2xl"] as const;
export type ShadowRung = (typeof SHADOW_RUNGS)[number];

/** One layer of a shadow: `0 <y> <blur> <spread>` in px, in the ink at `alpha` percent (light mode). */
export type ShadowLayer = {
  inset: boolean;
  y: number;
  blur: number;
  spread: number;
  /** The percent of the ink in light mode. */
  alpha: number;
};

export function foundationSource(): string {
  return readFileSync(
    join(/* turbopackIgnore: true */ process.cwd(), "registry/okui/styles/foundation.css"),
    "utf8",
  );
}

/** Splits at the commas that are not inside parentheses. */
function splitLayers(value: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = "";
  for (const char of value) {
    if (char === "(") depth++;
    if (char === ")") depth--;
    if (char === "," && depth === 0) {
      parts.push(current.trim());
      current = "";
    } else current += char;
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

const px = (value: string) => (value === "0" ? 0 : Number.parseFloat(value));

export function parseLayer(source: string): ShadowLayer {
  const match =
    /^(inset\s+)?0\s+(-?[\d.]+(?:px)?)\s+([\d.]+(?:px)?)\s+(-?[\d.]+(?:px)?)\s+color-mix\(.*?calc\(([\d.]+)%/.exec(
      source,
    );
  if (!match) throw new Error(`not a shadow layer: ${source}`);
  return {
    inset: Boolean(match[1]),
    y: px(match[2]!),
    blur: px(match[3]!),
    spread: px(match[4]!),
    alpha: Number.parseFloat(match[5]!),
  };
}

/** The value of `--ok-shadow-<name>` as written in foundation.css. */
export function shadowValue(name: string, css = foundationSource()): string {
  const match = new RegExp(`--ok-shadow-${name}:([^;]+);`).exec(css);
  if (!match) throw new Error(`--ok-shadow-${name} is not in foundation.css`);
  return match[1]!.replace(/\s+/g, " ").trim();
}

/** The layers of a rung, in the order they are painted over each other: the first is on top. */
export function shadowLayers(name: string, css = foundationSource()): ShadowLayer[] {
  return splitLayers(shadowValue(name, css)).map(parseLayer);
}

/** The layers of a rung as written, to put the first few of them on an element. */
export function shadowLayerSources(name: string, css = foundationSource()): string[] {
  return splitLayers(shadowValue(name, css));
}

export type Pair = readonly [en: string, ar: string];

/** The light a surface asks for beside its rung, as the table lists it. */
export const LIT_TOKENS: { token: string; className: string; layers: Pair }[] = [
  {
    token: "--ok-lit",
    className: "inset-shadow-lit",
    layers: ["inset, soft light along the top edge only", "ضوء داخلي ناعم على الحافة العليا وحدها"],
  },
  {
    token: "--ok-lit-bordered",
    className: "inset-shadow-lit-bordered",
    layers: ["the same light, quieter, inside a border", "الضوء نفسه، أخفت، داخل الحد"],
  },
];

export type ShadowUse = {
  /** The component's slug: its file in components/okui and its page. */
  component: string;
  /** What it puts the rung on. */
  part: Pair;
  /** The class the source carries. */
  className: string;
};

/**
 * What each rung is for, with the components that wear it. `uses` is checked against the source of
 * the components by a unit test, so the table on the page says what the code does.
 */
export const SHADOW_LEVELS: {
  rung: ShadowRung;
  name: Pair;
  use: Pair;
  uses: ShadowUse[];
}[] = [
  {
    rung: "2xs",
    name: ["Hairline", "شعرة"],
    use: [
      "A seam under a thing that is almost flat, such as a sticky bar over the page. No component needs it yet.",
      "خيط تحت شيء شبه مسطّح، كشريط ملصق فوق الصفحة. لا يحتاجه أي مكوّن بعد.",
    ],
    uses: [],
  },
  {
    rung: "xs",
    name: ["Resting", "ساكن"],
    use: [
      "Something that sits on the page and is a little above it: a card, the knob of a control.",
      "شيء يستقر على الصفحة وفوقها قليلًا: بطاقة أو مقبض عنصر تحكم.",
    ],
    uses: [
      {
        component: "card",
        part: ["The outline card", "البطاقة المحدَّدة بحافة"],
        className: "shadow-xs",
      },
      { component: "slider", part: ["The thumb", "المقبض"], className: "shadow-xs" },
      { component: "button", part: ["A filled button", "الزر الممتلئ"], className: "shadow-xs" },
      { component: "switch", part: ["The thumb", "المقبض"], className: "shadow-xs" },
      { component: "resizable", part: ["The handle", "المقبض"], className: "shadow-xs" },
      { component: "carousel", part: ["The arrows", "الأسهم"], className: "shadow-xs" },
    ],
  },
  {
    rung: "sm",
    name: ["Raised", "مرتفع"],
    use: [
      "A small thing that floats, or a resting thing that answers a hover.",
      "شيء صغير يطفو، أو شيء ساكن يستجيب لتمرير المؤشر.",
    ],
    uses: [
      {
        component: "slider",
        part: ["The thumb on hover", "المقبض عند التمرير"],
        className: "hover:shadow-sm",
      },
      { component: "slider", part: ["The value label", "تسمية القيمة"], className: "shadow-sm" },
      { component: "tooltip", part: ["The tooltip", "التلميح"], className: "shadow-sm" },
      {
        component: "scroll-area",
        part: ["The back-to-top button", "زر العودة للأعلى"],
        className: "shadow-sm",
      },
      {
        component: "float-button",
        part: ["The small button", "الزر الصغير"],
        className: "shadow-sm",
      },
      {
        component: "image-cropper",
        part: ["The crop handle", "مقبض القص"],
        className: "shadow-sm",
      },
    ],
  },
  {
    rung: "md",
    name: ["Popup", "منبثق"],
    use: [
      "A surface that opens over the page and leaves when it is done: a menu, a list, a popover.",
      "سطح ينفتح فوق الصفحة ويغادر حين ينتهي: قائمة أو لائحة أو نافذة منبثقة.",
    ],
    uses: [
      { component: "popover", part: ["The panel", "اللوحة"], className: "shadow-md" },
      { component: "menu", part: ["The menu", "القائمة"], className: "shadow-md" },
      { component: "select", part: ["The list", "اللائحة"], className: "shadow-md" },
      { component: "input", part: ["The suggestions", "الاقتراحات"], className: "shadow-md" },
      { component: "date-picker", part: ["The calendar", "التقويم"], className: "shadow-md" },
      { component: "color-picker", part: ["The picker", "منتقي اللون"], className: "shadow-md" },
      { component: "tag-input", part: ["The suggestions", "الاقتراحات"], className: "shadow-md" },
      { component: "heatmap", part: ["The tooltip", "التلميح"], className: "shadow-md" },
      { component: "card", part: ["The soft card", "البطاقة الناعمة"], className: "shadow-md" },
      {
        component: "float-button",
        part: ["The medium button", "الزر المتوسط"],
        className: "shadow-md",
      },
    ],
  },
  {
    rung: "lg",
    name: ["Notice", "إشعار"],
    use: [
      "A surface with no edge that has to stand out on its own, or one that lands on the page by itself.",
      "سطح بلا حافة يجب أن يبرز بنفسه، أو سطح يصل إلى الصفحة من تلقاء نفسه.",
    ],
    uses: [
      { component: "toast", part: ["The toast", "التوست"], className: "shadow-lg" },
      {
        component: "file-dropzone",
        part: ["The drop card", "بطاقة الإفلات"],
        className: "shadow-lg",
      },
      { component: "menu", part: ["The soft menu", "القائمة الناعمة"], className: "shadow-lg" },
      { component: "select", part: ["The soft list", "اللائحة الناعمة"], className: "shadow-lg" },
      {
        component: "float-button",
        part: ["The large button", "الزر الكبير"],
        className: "shadow-lg",
      },
    ],
  },
  {
    rung: "xl",
    name: ["Modal", "نافذة"],
    use: [
      "What takes the page's attention while it is open, over a backdrop.",
      "ما يستحوذ على انتباه الصفحة ما دام مفتوحًا، فوق خلفية معتمة.",
    ],
    uses: [
      { component: "dialog", part: ["The dialog", "النافذة"], className: "shadow-xl" },
      { component: "drawer", part: ["The drawer", "الدرج"], className: "shadow-xl" },
    ],
  },
  {
    rung: "2xl",
    name: ["Lifted", "مرفوع"],
    use: [
      "A thing in the hand: an item that has been picked up to be dragged, or a floating palette. No component needs it yet.",
      "شيء في اليد: عنصر التُقط ليُسحب، أو لوحة عائمة. لا يحتاجه أي مكوّن بعد.",
    ],
    uses: [],
  },
];

/** The words of the Shadows page's live parts. */
export const SHADOW_PAGE = {
  en: {
    light: "Light",
    dark: "Dark",
    region: "The shadow scale, on a light page and on a dark one",
    rung: "Rung",
    token: "Token",
    class: "Tailwind class",
    layers: "Layers (offset, blur, spread, strength)",
    copy: "Copy",
    copied: "Copied",
    copyFailed: "Could not copy",
    copyToken: "Copy the token",
    copyClass: "Copy the class",
    card: "Card",
    layerNames: ["Contact", "Body", "Far", "Light"],
    layerNotes: [
      "Small and sharp, where the thing meets the surface.",
      "Softer and a little lower: the shadow you see.",
      "Wide and faint, pulled in so it never spreads to the sides.",
      "Light along the top edge. A surface asks for it.",
    ],
    anatomyRegion: "One shadow, built layer by layer",
    anatomyStep: (count: number) => (count === 1 ? "1 layer" : `${count} layers`),
    level: "Level",
    use: "What it is for",
    components: "Components",
  },
  ar: {
    light: "فاتح",
    dark: "داكن",
    region: "سلّم الظلال على صفحة فاتحة وأخرى داكنة",
    rung: "الرتبة",
    token: "الرمز",
    class: "صنف Tailwind",
    layers: "الطبقات (الإزاحة، الضبابية، الانتشار، الشدة)",
    copy: "نسخ",
    copied: "تم النسخ",
    copyFailed: "تعذّر النسخ",
    copyToken: "انسخ الرمز",
    copyClass: "انسخ الصنف",
    card: "بطاقة",
    layerNames: ["التماس", "الجسم", "البعيد", "الضوء"],
    layerNotes: [
      "صغير وحاد، حيث يلتقي الشيء بالسطح.",
      "أنعم وأخفض قليلًا: الظل الذي تراه.",
      "واسع وخافت، ومشدود إلى الداخل كي لا يمتد إلى الجانبين.",
      "ضوء على الحافة العليا. يطلبه السطح نفسه.",
    ],
    anatomyRegion: "ظلّ واحد، يُبنى طبقة طبقة",
    anatomyStep: (count: number) =>
      count === 1 ? "طبقة واحدة" : count === 2 ? "طبقتان" : `${count} طبقات`,
    level: "المستوى",
    use: "ما هو له",
    components: "المكونات",
  },
} as const satisfies Record<Locale, unknown>;

/** A layer as the page lists it: `0 <offset> <blur> <spread> · <strength>%`. */
export function layerSummary(layer: ShadowLayer): string {
  const unit = (value: number) => (value === 0 ? "0" : `${value}px`);
  return `${layer.inset ? "inset " : ""}0 ${unit(layer.y)} ${unit(layer.blur)} ${unit(layer.spread)} · ${layer.alpha}%`;
}
