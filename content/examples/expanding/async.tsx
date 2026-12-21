"use client";

import { useAsyncOptions } from "@ui-sdk/react/async-options";

import { ExpandingInput } from "@/components/okui/input";
import { SearchInput, type SearchInputItem } from "@/components/okui/search-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

const CITIES = ["Amman", "Abu Dhabi", "Cairo", "Dammam", "Doha", "Dubai", "Jeddah", "Riyadh"];

// A stand-in for a server: it answers after 400 ms, and gives up when the request is aborted.
function searchCities(query: string, { signal }: { signal: AbortSignal }) {
  return new Promise<SearchInputItem[]>((resolve, reject) => {
    const timer = setTimeout(() => {
      const needle = query.trim().toLowerCase();
      resolve(
        CITIES.filter((city) => city.toLowerCase().includes(needle)).map((city) => ({
          id: city,
          title: city,
          group: "Cities",
        })),
      );
    }, 400);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });
}

// Results a server already filtered are shown as they came with `filter={false}`. `useAsyncOptions`
// waits for typing to pause and drops stale answers, and its `status` puts a spinner in the field
// and a busy state on the list.
export default function SearchInputAsyncExample() {
  const outcome = useOutcome(); // @outcome
  const results = useAsyncOptions(searchCities, { debounce: 250 });
  return (
    <ExpandingInput>
      <SearchInput
        aria-label="Search cities"
        items={results.items}
        filter={false}
        status={results.status}
        onValueChange={(query) => results.setQuery(query)}
        onResultSelect={outcome} // @outcome
      />
    </ExpandingInput>
  );
}
