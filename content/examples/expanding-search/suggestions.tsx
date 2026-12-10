"use client";

import { Clock01Icon } from "@hugeicons/core-free-icons";

import { ExpandingSearch } from "@/components/okui/expanding-search";
import { Icon } from "@/components/okui/icon";
import { useOutcome } from "@/docs/outcome"; // @outcome

const ITEMS = [
  { id: "1", title: "Payment settings", meta: "Billing" },
  { id: "2", title: "Payment methods", meta: "Billing" },
  { id: "3", title: "Team members", meta: "Workspace" },
  { id: "4", title: "Teams and roles", meta: "Workspace" },
];

const RECENT = [
  { id: "r1", title: "Team members", icon: <Icon icon={Clock01Icon} /> },
  { id: "r2", title: "Invoices", icon: <Icon icon={Clock01Icon} /> },
];

// `suggestions` are listed under `suggestionsLabel` as the field gets focus, before anything is
// typed, and give way to the results as soon as there is text.
export default function ExpandingSearchSuggestionsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <ExpandingSearch
      label="Search settings"
      items={ITEMS}
      suggestions={RECENT}
      suggestionsLabel="Recent searches"
      onSelect={outcome} // @outcome
    />
  );
}
