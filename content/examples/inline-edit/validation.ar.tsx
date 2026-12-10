import { InlineEdit } from "@/components/okui/inline-edit";
import { useOutcome } from "@/docs/outcome"; // @outcome

const TAKEN = ["أطلس", "مدار"];

export default function InlineEditValidationExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <InlineEdit
      required
      minLength={3}
      label="اسم المشروع"
      defaultValue="تطبيق أطلس"
      validate={(next) => (TAKEN.includes(next) ? "يوجد مشروع بهذا الاسم من قبل" : null)}
      onValueChange={outcome} // @outcome
    />
  );
}
