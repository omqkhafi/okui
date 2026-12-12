import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator } from "@/components/okui/toolbar";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A disabled control stays reachable with `aria-disabled`, so it can be found and explained, and
// ignores presses. `focusableWhenDisabled={false}` skips it instead. `disabled` on a group disables
// all of it, and on the bar disables everything.
export default function ToolbarDisabledExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-col items-start gap-4">
      <Toolbar aria-label="الرسالة" variant="outline">
        <ToolbarButton
          onClick={() => outcome("reply", "إجراء")} // @outcome
        >
          رد
        </ToolbarButton>
        <ToolbarButton
          disabled
          onClick={() => outcome("archive", "إجراء")} // @outcome
        >
          أرشفة
        </ToolbarButton>
        <ToolbarButton disabled focusableWhenDisabled={false}>
          حذف
        </ToolbarButton>
        <ToolbarSeparator />
        <ToolbarGroup aria-label="التنقل" disabled>
          <ToolbarButton>الأقدم</ToolbarButton>
          <ToolbarButton>الأحدث</ToolbarButton>
        </ToolbarGroup>
      </Toolbar>
      <Toolbar aria-label="تنسيق مقفل" disabled variant="outline">
        <ToolbarButton>غامق</ToolbarButton>
        <ToolbarButton>مائل</ToolbarButton>
      </Toolbar>
    </div>
  );
}
