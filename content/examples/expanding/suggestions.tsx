"use client";

import { ExpandingInput } from "@/components/okui/input";
import { SearchInput } from "@/components/okui/search-input";
import { Icon } from "@/components/okui/icon";
import { ClockIcon } from "@/lib/okui/icons/clock";
import { useOutcome } from "@/docs/outcome"; // @outcome

const ITEMS = [
  { id: "1", title: "Payment settings", meta: "Billing" },
  { id: "2", title: "Payment methods", meta: "Billing" },
  { id: "3", title: "Team members", meta: "Workspace" },
  { id: "4", title: "Teams and roles", meta: "Workspace" },
];

const RECENT = [
  { id: "r1", title: "Team members", icon: <Icon icon={ClockIcon} /> },
  { id: "r2", title: "Invoices", icon: <Icon icon={ClockIcon} /> },
];

// `recent` is listed under `recentLabel` as the field gets focus, before anything is typed, and
// gives way to the results as soon as there is text.
export default function SearchInputSuggestionsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <ExpandingInput>
      <SearchInput
        aria-label="Search settings"
        items={ITEMS}
        recent={RECENT}
        recentLabel="Recent searches"
        onResultSelect={outcome} // @outcome
      />
    </ExpandingInput>
  );
}
