import { InlineEdit } from "@/components/okui/inline-edit";
import { useOutcome } from "@/docs/outcome"; // @outcome

const STATUSES = [
  { value: "draft", label: "مسودة" },
  { value: "review", label: "قيد المراجعة" },
  { value: "published", label: "منشور" },
];

export default function InlineEditSelectExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <InlineEdit
      label="الحالة"
      options={STATUSES}
      defaultValue="review"
      onValueChange={outcome} // @outcome
    />
  );
}
