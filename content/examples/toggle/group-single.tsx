import { GridViewIcon, ListViewIcon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";
import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Without multiple, pressing a toggle unpresses the others. Pressing the pressed one clears the group.
export default function ToggleGroupSingleExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <ToggleGroup
      onValueChange={outcome} // @outcome
      variant="outline"
      aria-label="View"
      defaultValue={["list"]}
    >
      <ToggleGroupItem value="list">
        <Icon icon={ListViewIcon} />
        List
      </ToggleGroupItem>
      <ToggleGroupItem value="grid">
        <Icon icon={GridViewIcon} />
        Grid
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
