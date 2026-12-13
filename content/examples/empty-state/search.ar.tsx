"use client";

import { useState } from "react";

import { EmptyState, EmptyStateAction } from "@/components/okui/empty-state";
import { Input } from "@/components/okui/input";

const CITIES = ["القاهرة", "دبي", "الدوحة", "عمّان", "مسقط", "الرياض", "المنامة", "مدينة الكويت"];

// تظهر الحالة بعد أن كتب الشخص، فهي منطقة حية: يقول قارئ الشاشة «لا توجد نتائج» دون أن ينقل
// التركيز عن الحقل. والإجراء يمسح البحث.
export default function EmptyStateSearchExample() {
  const [query, setQuery] = useState("زز");
  const shown = CITIES.filter((city) => city.includes(query.trim()));

  return (
    <div className="flex w-sm max-w-full flex-col gap-3">
      <Input
        aria-label="ابحث في المدن"
        placeholder="ابحث في المدن"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {shown.length === 0 ? (
        <EmptyState
          preset="no-results"
          size="sm"
          variant="dashed"
          actions={<EmptyStateAction onClick={() => setQuery("")}>مسح البحث</EmptyStateAction>}
        />
      ) : (
        <ul className="flex flex-col divide-y divide-border rounded-(--ok-radius-surface) border border-border text-sm">
          {shown.map((city) => (
            <li key={city} className="px-3 py-2">
              {city}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
