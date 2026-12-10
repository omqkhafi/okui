import { SegmentedControl } from "@/components/okui/segmented-control";

// Items as data: a value, a label, and optionally an icon and disabled.
const PLANS = [
  { value: "free", label: "مجانية" },
  { value: "pro", label: "احترافية" },
  { value: "team", label: "فرق" },
  { value: "enterprise", label: "مؤسسات", disabled: true },
];

export default function SegmentedControlOptionsExample() {
  return <SegmentedControl aria-label="الباقة" defaultValue="pro" options={PLANS} />;
}
