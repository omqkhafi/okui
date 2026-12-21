"use client";

import { useState } from "react";

import { ExpandingInput } from "@/components/okui/input";
import { SearchInput } from "@/components/okui/search-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

// With no `items` it is a plain expanding field. `onSearch` is called with the trimmed text on
// Enter, on a press of the magnifier and, with `debounce`, when typing pauses. `loading` shows the
// spinner while the search runs.
export default function SearchInputSubmitExample() {
  const outcome = useOutcome(); // @outcome
  const [loading, setLoading] = useState(false);
  return (
    <ExpandingInput>
      <SearchInput
        aria-label="Search the archive"
        loading={loading}
        debounce={400}
        onSearch={(query) => {
          outcome(query); // @outcome
          setLoading(true);
          setTimeout(() => setLoading(false), 600);
        }}
      />
    </ExpandingInput>
  );
}
