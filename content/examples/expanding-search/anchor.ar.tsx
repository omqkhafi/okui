"use client";

import { ExpandingSearch } from "@/components/okui/expanding-search";

const ITEMS = [
  { id: "1", title: "نظرة عامة" },
  { id: "2", title: "الطلبات" },
  { id: "3", title: "العملاء" },
];

// مع `fill` يأخذ الجذر الصف كله ويتمدد الحقل المفتوح داخله. و`anchor` يحدد مكان الزر: في البداية أو
// في الوسط أو في النهاية. ويتمدد الحقل بعيدًا عنه، وتنقلب البداية والنهاية في الصفحة من اليمين إلى اليسار.
export default function ExpandingSearchAnchorExample() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="rounded-(--ok-radius-surface) border border-border p-2">
        <ExpandingSearch fill anchor="start" label="بحث من البداية" items={ITEMS} />
      </div>
      <div className="rounded-(--ok-radius-surface) border border-border p-2">
        <ExpandingSearch fill anchor="center" label="بحث من الوسط" items={ITEMS} />
      </div>
      <div className="rounded-(--ok-radius-surface) border border-border p-2">
        <ExpandingSearch fill anchor="end" label="بحث من النهاية" items={ITEMS} />
      </div>
    </div>
  );
}
