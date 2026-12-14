import { Toolbar, ToolbarButton, ToolbarSeparator } from "@/components/okui/toolbar";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `fullWidth` fills the container. `ms-auto` on a control pushes it and what follows to the end of
// the bar, the right in English and the left in Arabic. Arrow keys follow the order of the markup.
export default function ToolbarFullWidthExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Toolbar fullWidth aria-label="إجراءات المحرر" className="max-w-xl">
      <ToolbarButton>ملف</ToolbarButton>
      <ToolbarButton>تحرير</ToolbarButton>
      <ToolbarButton>عرض</ToolbarButton>
      <ToolbarSeparator className="ms-auto" />
      <ToolbarButton variant="secondary">معاينة</ToolbarButton>
      <ToolbarButton
        variant="default"
        onClick={() => outcome("published", "إجراء")} // @outcome
      >
        نشر
      </ToolbarButton>
    </Toolbar>
  );
}
