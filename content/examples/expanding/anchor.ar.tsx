"use client";

import { ExpandingInput } from "@/components/okui/input";
import { SearchInput } from "@/components/okui/search-input";

const ITEMS = [
  { id: "1", title: "نظرة عامة" },
  { id: "2", title: "الطلبات" },
  { id: "3", title: "العملاء" },
];

// مع `fill` يأخذ الجذر الصف كله ويتمدد الحقل المفتوح داخله. و`expandFrom` يحدد مكان الزر: في البداية أو
// في الوسط أو في النهاية. ويتمدد الحقل بعيدًا عنه، وتنقلب البداية والنهاية في الصفحة من اليمين إلى اليسار.
// والافتراضي `auto`، وهو يختار الجهة.
export default function SearchInputAnchorExample() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="rounded-(--ok-radius-surface) bg-card p-2 shadow-md">
        <ExpandingInput fill expandFrom="start">
          <SearchInput aria-label="بحث من البداية" items={ITEMS} />
        </ExpandingInput>
      </div>
      <div className="rounded-(--ok-radius-surface) bg-card p-2 shadow-md">
        <ExpandingInput fill expandFrom="center">
          <SearchInput aria-label="بحث من الوسط" items={ITEMS} />
        </ExpandingInput>
      </div>
      <div className="rounded-(--ok-radius-surface) bg-card p-2 shadow-md">
        <ExpandingInput fill expandFrom="end">
          <SearchInput aria-label="بحث من النهاية" items={ITEMS} />
        </ExpandingInput>
      </div>
    </div>
  );
}
