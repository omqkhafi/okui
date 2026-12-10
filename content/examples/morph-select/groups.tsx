"use client";

import { MorphSelect } from "@/components/okui/morph-select";
import { useOutcome } from "@/docs/outcome"; // @outcome

const zones = [
  {
    label: "Europe",
    options: [
      { value: "europe/london", label: "London", meta: "UTC+0" },
      { value: "europe/zurich", label: "Zurich", meta: "UTC+1", keywords: "switzerland" },
      { value: "europe/athens", label: "Athens", meta: "UTC+2" },
      { value: "europe/istanbul", label: "Istanbul", meta: "UTC+3", keywords: "turkey" },
    ],
  },
  { type: "separator" as const },
  {
    label: "Middle East",
    options: [
      { value: "asia/riyadh", label: "Riyadh", meta: "UTC+3", keywords: "saudi arabia" },
      { value: "asia/dubai", label: "Dubai", meta: "UTC+4", keywords: "emirates uae" },
      { value: "asia/muscat", label: "Muscat", meta: "UTC+4", keywords: "oman" },
    ],
  },
  {
    label: "Americas",
    options: [
      { value: "america/new_york", label: "New York", meta: "UTC−5" },
      { value: "america/chicago", label: "Chicago", meta: "UTC−6" },
      { value: "america/los_angeles", label: "Los Angeles", meta: "UTC−8" },
    ],
  },
];

// Ten options, so the search field shows by itself. `meta` and `keywords` are searched as well:
// try "swiss" or "UTC+4".
export default function MorphSelectGroupsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <MorphSelect
      label="Time zone"
      name="timezone"
      items={zones}
      defaultValue="europe/zurich"
      onValueChange={outcome} // @outcome
    />
  );
}
