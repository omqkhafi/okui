"use client";

import { useEffect, useRef, useState } from "react";

import { SearchInput } from "@/components/okui/search-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputSearchAllExample() {
  const outcome = useOutcome(); // @outcome
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <SearchInput
        onValueChange={outcome} // @outcome
        fullWidth
        clearable
        shortcut="/"
        debounce={300}
        loading={loading}
        aria-label="Search"
        placeholder="Press / to search"
        onSearch={(text) => {
          // Stands in for a request: the spinner shows while it runs.
          setLoading(true);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => {
            setQuery(text);
            setLoading(false);
          }, 700);
        }}
      />
      <p className="text-sm text-muted-foreground" dir="auto">
        {query === null ? "Nothing searched yet" : `Results for: ${query || "—"}`}
      </p>
    </div>
  );
}
