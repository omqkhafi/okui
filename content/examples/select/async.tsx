"use client";

import { useAsyncOptions } from "@ui-sdk/react/async-options";
import { useState } from "react";

import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

const countryList = [
  { value: "ar", label: "Argentina" },
  { value: "au", label: "Australia" },
  { value: "at", label: "Austria" },
  { value: "be", label: "Belgium" },
  { value: "br", label: "Brazil" },
  { value: "ca", label: "Canada" },
  { value: "cl", label: "Chile" },
  { value: "cn", label: "China" },
  { value: "dk", label: "Denmark" },
  { value: "fi", label: "Finland" },
  { value: "fr", label: "France" },
  { value: "de", label: "Germany" },
  { value: "gr", label: "Greece" },
  { value: "in", label: "India" },
  { value: "ie", label: "Ireland" },
  { value: "it", label: "Italy" },
  { value: "jp", label: "Japan" },
  { value: "mx", label: "Mexico" },
  { value: "nl", label: "Netherlands" },
  { value: "no", label: "Norway" },
  { value: "pt", label: "Portugal" },
  { value: "es", label: "Spain" },
  { value: "se", label: "Sweden" },
  { value: "ch", label: "Switzerland" },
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
      <FieldLabel>Country</FieldLabel>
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
        placeholder="Select a country"
      >
        <SelectTrigger />
        <SelectContent search="Search countries">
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
