import { GridViewIcon, ListViewIcon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";
import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";

// Without multiple, pressing a toggle unpresses the others. Pressing the pressed one clears the group.
export default function ToggleGroupSingleExample() {
  return (
    <ToggleGroup variant="outline" aria-label="العرض" defaultValue={["list"]}>
      <ToggleGroupItem value="list">
        <Icon icon={ListViewIcon} />
        قائمة
      </ToggleGroupItem>
      <ToggleGroupItem value="grid">
        <Icon icon={GridViewIcon} />
        شبكة
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
