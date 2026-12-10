import { Toolbar, ToolbarButton, ToolbarGroup, ToolbarSeparator } from "@/components/okui/toolbar";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A disabled control stays reachable with `aria-disabled`, so it can be found and explained, and
// ignores presses. `focusableWhenDisabled={false}` skips it instead. `disabled` on a group disables
// all of it, and on the bar disables everything.
export default function ToolbarDisabledExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-col items-start gap-4">
      <Toolbar aria-label="Message" variant="outline">
        <ToolbarButton
          onClick={() => outcome("reply", "Action")} // @outcome
        >
          Reply
        </ToolbarButton>
        <ToolbarButton
          disabled
          onClick={() => outcome("archive", "Action")} // @outcome
        >
          Archive
        </ToolbarButton>
        <ToolbarButton disabled focusableWhenDisabled={false}>
          Delete
        </ToolbarButton>
        <ToolbarSeparator />
        <ToolbarGroup aria-label="Move" disabled>
          <ToolbarButton>Older</ToolbarButton>
          <ToolbarButton>Newer</ToolbarButton>
        </ToolbarGroup>
      </Toolbar>
      <Toolbar aria-label="Locked formatting" disabled variant="outline">
        <ToolbarButton>Bold</ToolbarButton>
        <ToolbarButton>Italic</ToolbarButton>
      </Toolbar>
    </div>
  );
}
