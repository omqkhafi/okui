// SPDX-License-Identifier: Apache-2.0
import { readdirSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";

import { Review, type Section } from "./review";

export const metadata: Metadata = { title: "Button review" };

// The names of an item's examples, read from disk so that a new one shows up here by itself.
const names = (item: string) =>
  readdirSync(join(process.cwd(), "content/examples", item))
    .filter((file) => file.endsWith(".tsx") && !file.endsWith(".ar.tsx"))
    .map((file) => `${item}/${file.slice(0, -4)}`)
    .sort();

export default function Page() {
  const button = names("button");
  const starts = (...prefixes: string[]) =>
    button.filter((name) => prefixes.some((prefix) => name.startsWith(`button/${prefix}`)));
  const grouped: Section[] = [
    { id: "variants", title: { en: "Real use", ar: "الاستخدام الفعلي" }, names: starts("use-") },
    { id: "sizes", title: { en: "Icon sizes", ar: "أحجام الأيقونة" }, names: starts("size-") },
    { id: "icon", title: { en: "Icon button", ar: "زر الأيقونة" }, names: starts("icon-") },
    {
      id: "stateful",
      title: { en: "Stateful button", ar: "زر ذو حالات" },
      names: starts("state", "stateful-"),
    },
    { id: "swap", title: { en: "Swap button", ar: "زر التبديل" }, names: names("swap-button") },
    { id: "group", title: { en: "Button group", ar: "مجموعة الأزرار" }, names: starts("group-") },
  ];
  const used = new Set(grouped.flatMap((section) => section.names));
  const sections: Section[] = [
    ...grouped,
    {
      id: "behavior",
      title: { en: "Behavior", ar: "السلوك" },
      names: button.filter((name) => !used.has(name)),
    },
    { id: "float", title: { en: "Float button", ar: "الزر العائم" }, names: names("float-button") },
    {
      id: "expanding",
      title: { en: "Expanding Toolbar", ar: "الشريط المتمدد" },
      names: names("expanding-button-group"),
    },
  ];
  return <Review sections={sections} />;
}
