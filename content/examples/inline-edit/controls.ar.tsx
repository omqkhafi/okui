import { InlineEdit } from "@/components/okui/inline-edit";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function InlineEditControlsExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <InlineEdit
      controls
      submitOnBlur={false}
      label="اسم المشروع"
      defaultValue="تطبيق أطلس"
      onValueChange={outcome} // @outcome
    />
  );
}
