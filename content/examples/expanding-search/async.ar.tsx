"use client";

import { useAsyncOptions } from "@ui-sdk/react/async-options";

import { ExpandingSearch, type ExpandingSearchItem } from "@/components/okui/expanding-search";
import { useOutcome } from "@/docs/outcome"; // @outcome

const CITIES = ["عمّان", "أبوظبي", "القاهرة", "الدمام", "الدوحة", "دبي", "جدة", "الرياض"];

// بديل عن الخادم: يجيب بعد 400 ملّي ثانية، ويتوقف إذا أُلغي الطلب.
function searchCities(query: string, { signal }: { signal: AbortSignal }) {
  return new Promise<ExpandingSearchItem[]>((resolve, reject) => {
    const timer = setTimeout(() => {
      const needle = query.trim();
      resolve(
        CITIES.filter((city) => city.includes(needle)).map((city) => ({
          id: city,
          title: city,
          group: "المدن",
        })),
      );
    }, 400);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });
}

// النتائج التي رشّحها الخادم تُعرض كما جاءت مع `filter={false}`. و`useAsyncOptions` ينتظر حتى يتوقف
// الكتابة ويُسقط الإجابات القديمة، وتضع حالته (`status`) مؤشرًا في الحقل وحالة انشغال على القائمة.
export default function ExpandingSearchAsyncExample() {
  const outcome = useOutcome(); // @outcome
  const results = useAsyncOptions(searchCities, { debounce: 250 });
  return (
    <ExpandingSearch
      label="ابحث في المدن"
      items={results.items}
      filter={false}
      status={results.status}
      onValueChange={(query) => results.setQuery(query)}
      onSelect={outcome} // @outcome
    />
  );
}
