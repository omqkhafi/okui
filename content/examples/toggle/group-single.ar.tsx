import { Icon } from "@/components/okui/icon";
import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";
import { AppsIcon } from "@/lib/okui/icons/apps";
import { ListIcon } from "@/lib/okui/icons/list";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Without multiple, pressing a toggle unpresses the others. Pressing the pressed one clears the group.
export default function ToggleGroupSingleExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <ToggleGroup
      onValueChange={outcome} // @outcome
      variant="outline"
      aria-label="العرض"
      defaultValue={["list"]}
    >
      <ToggleGroupItem value="list">
        <Icon icon={ListIcon} />
        قائمة
      </ToggleGroupItem>
      <ToggleGroupItem value="grid">
        <Icon icon={AppsIcon} />
        شبكة
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
