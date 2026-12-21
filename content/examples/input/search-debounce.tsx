"use client";

import { useState } from "react";

import { SearchInput } from "@/components/okui/search-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputSearchDebounceExample() {
  const outcome = useOutcome(); // @outcome
  const [query, setQuery] = useState<string | null>(null);
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <SearchInput
        onValueChange={outcome} // @outcome
        fullWidth
        debounce={400}
        aria-label="Search"
        placeholder="Stop typing to search"
        onSearch={setQuery}
      />
      <p className="text-sm text-muted-foreground" dir="auto">
        {query === null ? "Nothing searched yet" : `Searched for: ${query || "—"}`}
      </p>
    </div>
  );
}
