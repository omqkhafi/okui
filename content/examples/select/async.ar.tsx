"use client";

import { useAsyncOptions } from "@ui-sdk/react/async-options";
import { useState } from "react";

import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

const countryList = [
  { value: "ar", label: "الأرجنتين" },
  { value: "au", label: "أستراليا" },
  { value: "at", label: "النمسا" },
  { value: "be", label: "بلجيكا" },
  { value: "br", label: "البرازيل" },
  { value: "ca", label: "كندا" },
  { value: "cl", label: "تشيلي" },
  { value: "cn", label: "الصين" },
  { value: "dk", label: "الدنمارك" },
  { value: "fi", label: "فنلندا" },
  { value: "fr", label: "فرنسا" },
  { value: "de", label: "ألمانيا" },
  { value: "gr", label: "اليونان" },
  { value: "in", label: "الهند" },
  { value: "ie", label: "أيرلندا" },
  { value: "it", label: "إيطاليا" },
  { value: "jp", label: "اليابان" },
  { value: "mx", label: "المكسيك" },
  { value: "nl", label: "هولندا" },
  { value: "no", label: "النرويج" },
  { value: "pt", label: "البرتغال" },
  { value: "es", label: "إسبانيا" },
  { value: "se", label: "السويد" },
  { value: "ch", label: "سويسرا" },
];

// A server that answers after a short delay, six at a time.
function searchCountries(query: string, { signal, page }: { signal: AbortSignal; page: number }) {
  return new Promise<{ items: typeof countryList; hasMore: boolean }>((resolve, reject) => {
    const timer = setTimeout(() => {
      const needle = query.trim().toLowerCase();
      const found = countryList.filter((country) => country.label.toLowerCase().includes(needle));
      resolve({
        items: found.slice(page * 6, page * 6 + 6),
        hasMore: found.length > page * 6 + 6,
      });
    }, 400);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
}

export default function SelectAsyncExample() {
  const outcome = useOutcome(); // @outcome
  const [query, setQuery] = useState("");
  const results = useAsyncOptions(searchCountries, { immediate: true });
  return (
    <Field>
      <FieldLabel>الدولة</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        items={results.items}
        filter={false}
        status={results.status}
        query={query}
        onQueryChange={(next) => {
          setQuery(next);
          results.setQuery(next);
        }}
        onLoadMore={results.loadMore}
        loading={results.status === "loading"}
        placeholder="اختر دولة"
      >
        <SelectTrigger />
        <SelectContent search="ابحث عن دولة">
          {(state) =>
            (state.items as { value: string; label: string }[]).map((item) => (
              <SelectItem key={item.value} value={item.value} label={item.label}>
                {item.label}
              </SelectItem>
            ))
          }
        </SelectContent>
      </Select>
    </Field>
  );
}
