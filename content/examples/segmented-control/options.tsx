import { SegmentedControl } from "@/components/okui/segmented-control";

// Items as data: a value, a label, and optionally an icon and disabled.
const PLANS = [
  { value: "free", label: "Free" },
  { value: "pro", label: "Pro" },
  { value: "team", label: "Team" },
  { value: "enterprise", label: "Enterprise", disabled: true },
];

export default function SegmentedControlOptionsExample() {
  return <SegmentedControl aria-label="Plan" defaultValue="pro" options={PLANS} />;
}
