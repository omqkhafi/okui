import { InlineEdit } from "@/components/okui/inline-edit";
import { useOutcome } from "@/docs/outcome"; // @outcome

const STATUSES = [
  { value: "draft", label: "Draft" },
  { value: "review", label: "In review" },
  { value: "published", label: "Published" },
];

export default function InlineEditSelectExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <InlineEdit
      label="Status"
      options={STATUSES}
      defaultValue="review"
      onValueChange={outcome} // @outcome
    />
  );
}
