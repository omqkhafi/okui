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
