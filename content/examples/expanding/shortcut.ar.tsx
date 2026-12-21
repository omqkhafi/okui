"use client";

import { ExpandingInput } from "@/components/okui/input";
import { SearchInput } from "@/components/okui/search-input";

const ITEMS = [
  { id: "1", title: "الفواتير" },
  { id: "2", title: "المخزون" },
  { id: "3", title: "التكاملات" },
];

// `shortcut` مفتاح بصيغة UI SDK. يفتح الحقل من أي مكان في الصفحة وينقل التركيز إليه. ويسمّيه الزر
// المطوي للتقنيات المساعدة، والزر المطوي العريض (`collapsedWidth`) يرسم غطاء المفتاح بحسب منصة القارئ.
export default function SearchInputShortcutExample() {
  return (
    <div className="flex flex-col items-start gap-3">
      <ExpandingInput shortcut="mod+k">
        <SearchInput aria-label="ابحث في التطبيق" items={ITEMS} />
      </ExpandingInput>
      <ExpandingInput collapsedWidth={220} expandedWidth={320} shortcut="/">
        <SearchInput aria-label="ابحث في التطبيق" items={ITEMS} />
      </ExpandingInput>
    </div>
  );
}
