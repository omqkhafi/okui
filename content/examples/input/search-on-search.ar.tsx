"use client";

import { useState } from "react";

import { SearchInput } from "@/components/okui/search-input";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InputSearchOnSearchExample() {
  const outcome = useOutcome(); // @outcome
  const [query, setQuery] = useState<string | null>(null);
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <SearchInput
        onValueChange={outcome} // @outcome
        fullWidth
        aria-label="بحث"
        placeholder="اضغط Enter أو العدسة"
        onSearch={setQuery}
      />
      <p className="text-sm text-muted-foreground" dir="auto">
        {query === null ? "لم يُبحث عن شيء بعد" : `بُحث عن: ${query || "—"}`}
      </p>
    </div>
  );
}
