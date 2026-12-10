"use client";

import { useAsyncOptions } from "@ui-sdk/react/async-options";
import { useState } from "react";

import { Field, FieldLabel } from "@/components/okui/field";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/okui/select";
import { useOutcome } from "@/docs/outcome"; // @outcome

const movies = [
  { value: "1", label: "The Godfather" },
  { value: "2", label: "The Matrix" },
  { value: "3", label: "The Shawshank Redemption" },
  { value: "4", label: "Pulp Fiction" },
  { value: "5", label: "Forrest Gump" },
  { value: "6", label: "Inception" },
];

function searchMovies(query: string, { signal }: { signal: AbortSignal }) {
  return new Promise<{ items: typeof movies; hasMore: boolean }>((resolve, reject) => {
    const timer = setTimeout(() => {
      const needle = query.trim().toLowerCase();
      resolve({
        items: movies.filter((movie) => movie.label.toLowerCase().includes(needle)),
        hasMore: false,
      });
    }, 400);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
}

export default function SelectComboboxAsyncExample() {
  const outcome = useOutcome(); // @outcome
  const [query, setQuery] = useState("");
  const results = useAsyncOptions(searchMovies, { immediate: true });
  return (
    <Field>
      <FieldLabel>Movie</FieldLabel>
      <Select
        onValueChange={outcome} // @outcome
        combobox
        items={results.items}
        filter={false}
        status={results.status}
        query={query}
        onQueryChange={(next) => {
          setQuery(next);
          results.setQuery(next);
        }}
        loading={results.status === "loading"}
        placeholder="Search movies"
      >
        <SelectTrigger />
        <SelectContent>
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
