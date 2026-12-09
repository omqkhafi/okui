"use client";

import { useState } from "react";

import { Input } from "@/components/okui/input";

export default function InputSearchOnSearchExample() {
  const [query, setQuery] = useState<string | null>(null);
  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <Input
        type="search"
        fullWidth
        aria-label="Search"
        placeholder="Press Enter or the magnifier"
        onSearch={setQuery}
      />
      <p className="text-sm text-muted-foreground" dir="auto">
        {query === null ? "Nothing searched yet" : `Searched for: ${query || "—"}`}
      </p>
    </div>
  );
}
