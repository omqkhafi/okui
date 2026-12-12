import { Image01Icon, Link01Icon, Video01Icon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";
import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A row of filters: small, outlined, several at once.
export default function ToggleGroupFilterExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <ToggleGroup
      onValueChange={outcome} // @outcome
      multiple
      size="sm"
      variant="outline"
      aria-label="أنواع الملفات"
      defaultValue={["photos", "links"]}
    >
      <ToggleGroupItem value="photos">
        <Icon icon={Image01Icon} />
        الصور
      </ToggleGroupItem>
      <ToggleGroupItem value="videos">
        <Icon icon={Video01Icon} />
        الفيديو
      </ToggleGroupItem>
      <ToggleGroupItem value="links">
        <Icon icon={Link01Icon} />
        الروابط
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
