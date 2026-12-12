import { Toolbar, ToolbarButton } from "@/components/okui/toolbar";
import { useOutcome } from "@/docs/outcome"; // @outcome

// The arrow keys wrap from the last control to the first by default. `loop={false}` stops at the
// ends; Home and End still jump to them.
export default function ToolbarLoopExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Toolbar loop={false} variant="outline" aria-label="الصفحات">
      {["الأولى", "السابقة", "التالية", "الأخيرة"].map((label) => (
        <ToolbarButton
          key={label}
          onClick={() => outcome(label, "الصفحة")} // @outcome
        >
          {label}
        </ToolbarButton>
      ))}
    </Toolbar>
  );
}
