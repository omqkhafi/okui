import { Toolbar, ToolbarButton, ToolbarSeparator } from "@/components/okui/toolbar";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `fullWidth` fills the container. `ms-auto` on a control pushes it and what follows to the end of
// the bar, the right in English and the left in Arabic. Arrow keys follow the order of the markup.
export default function ToolbarFullWidthExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Toolbar fullWidth aria-label="Editor actions" className="max-w-xl">
      <ToolbarButton>File</ToolbarButton>
      <ToolbarButton>Edit</ToolbarButton>
      <ToolbarButton>View</ToolbarButton>
      <ToolbarSeparator className="ms-auto" />
      <ToolbarButton variant="secondary">Preview</ToolbarButton>
      <ToolbarButton
        variant="default"
        onClick={() => outcome("published", "Action")} // @outcome
      >
        Publish
      </ToolbarButton>
    </Toolbar>
  );
}
