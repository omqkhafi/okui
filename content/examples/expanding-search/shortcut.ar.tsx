"use client";

import { ExpandingSearch } from "@/components/okui/expanding-search";

const ITEMS = [
  { id: "1", title: "الفواتير" },
  { id: "2", title: "المخزون" },
  { id: "3", title: "التكاملات" },
];

// `shortcut` مفتاح بصيغة UI SDK. يفتح الحقل من أي مكان في الصفحة وينقل التركيز إليه. ويسمّيه الزر
// المطوي للتقنيات المساعدة، والزر المطوي العريض (`collapsedWidth`) يرسم غطاء المفتاح بحسب منصة القارئ.
export default function ExpandingSearchShortcutExample() {
  return (
    <div className="flex flex-col items-start gap-3">
      <ExpandingSearch label="ابحث في التطبيق" shortcut="mod+k" items={ITEMS} />
      <ExpandingSearch
        label="ابحث في التطبيق"
        shortcut="/"
        collapsedWidth={220}
        expandedWidth={320}
        items={ITEMS}
      />
    </div>
  );
}
