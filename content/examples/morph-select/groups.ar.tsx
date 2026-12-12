"use client";

import { MorphSelect } from "@/components/okui/morph-select";
import { useOutcome } from "@/docs/outcome"; // @outcome

const zones = [
  {
    label: "أوروبا",
    options: [
      { value: "europe/london", label: "لندن", meta: "UTC+0" },
      { value: "europe/zurich", label: "زيورخ", meta: "UTC+1", keywords: "سويسرا" },
      { value: "europe/athens", label: "أثينا", meta: "UTC+2" },
      { value: "europe/istanbul", label: "إسطنبول", meta: "UTC+3", keywords: "تركيا" },
    ],
  },
  { type: "separator" as const },
  {
    label: "الشرق الأوسط",
    options: [
      { value: "asia/riyadh", label: "الرياض", meta: "UTC+3", keywords: "السعودية" },
      { value: "asia/dubai", label: "دبي", meta: "UTC+4", keywords: "الإمارات" },
      { value: "asia/muscat", label: "مسقط", meta: "UTC+4", keywords: "عمان" },
    ],
  },
  {
    label: "الأمريكتان",
    options: [
      { value: "america/new_york", label: "نيويورك", meta: "UTC−5" },
      { value: "america/chicago", label: "شيكاغو", meta: "UTC−6" },
      { value: "america/los_angeles", label: "لوس أنجلوس", meta: "UTC−8" },
    ],
  },
];

// Ten options, so the search field shows by itself. `meta` and `keywords` are searched as well:
// try "سويسرا" or "UTC+4".
export default function MorphSelectGroupsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <MorphSelect
      label="المنطقة الزمنية"
      name="timezone"
      items={zones}
      defaultValue="europe/zurich"
      onValueChange={outcome} // @outcome
    />
  );
}
