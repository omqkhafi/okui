"use client";

import { useState } from "react";

import { EmptyState, EmptyStateAction } from "@/components/okui/empty-state";
import { Input } from "@/components/okui/input";

const CITIES = ["Cairo", "Dubai", "Doha", "Amman", "Muscat", "Riyadh", "Manama", "Kuwait City"];

// The state appears after the person typed, so it is a live region: a screen reader says "No results
// found" without moving focus away from the field. The action clears the search.
export default function EmptyStateSearchExample() {
  const [query, setQuery] = useState("zz");
  const shown = CITIES.filter((city) => city.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className="flex w-sm max-w-full flex-col gap-3">
      <Input
        aria-label="Search cities"
        placeholder="Search cities"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {shown.length === 0 ? (
        <EmptyState
          preset="no-results"
          size="sm"
          variant="dashed"
          actions={<EmptyStateAction onClick={() => setQuery("")}>Clear search</EmptyStateAction>}
        />
      ) : (
        <ul className="flex flex-col divide-y divide-border rounded-(--ok-radius-surface) border border-border text-sm">
          {shown.map((city) => (
            <li key={city} className="px-3 py-2">
              {city}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
