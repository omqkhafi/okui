import {
  Cursor01Icon,
  Delete02Icon,
  PencilEdit01Icon,
  SquareIcon,
  TextIcon,
} from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";
import {
  Toolbar,
  ToolbarButton,
  ToolbarSeparator,
  ToolbarToggleGroup,
  ToolbarToggleItem,
} from "@/components/okui/toolbar";
import { useOutcome } from "@/docs/outcome"; // @outcome

// `orientation="vertical"` moves with Up and Down, like a canvas tool palette, and turns the
// separators to run across the bar. Give the toggle group the same orientation.
export default function ToolbarVerticalExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Toolbar orientation="vertical" aria-label="Canvas tools">
      <ToolbarToggleGroup
        orientation="vertical"
        defaultValue={["select"]}
        deselectable={false}
        aria-label="Tool"
        onValueChange={(value) => outcome(value, "Tool")} // @outcome
      >
        <ToolbarToggleItem value="select" aria-label="Select">
          <Icon icon={Cursor01Icon} />
        </ToolbarToggleItem>
        <ToolbarToggleItem value="draw" aria-label="Draw">
          <Icon icon={PencilEdit01Icon} />
        </ToolbarToggleItem>
        <ToolbarToggleItem value="shape" aria-label="Shape">
          <Icon icon={SquareIcon} />
        </ToolbarToggleItem>
        <ToolbarToggleItem value="text" aria-label="Text">
          <Icon icon={TextIcon} />
        </ToolbarToggleItem>
      </ToolbarToggleGroup>
      <ToolbarSeparator />
      <ToolbarButton
        icon
        variant="destructive"
        aria-label="Delete the selection"
        onClick={() => outcome("delete", "Action")} // @outcome
      >
        <Icon icon={Delete02Icon} />
      </ToolbarButton>
    </Toolbar>
  );
}
