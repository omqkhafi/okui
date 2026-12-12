import { Icon } from "@/components/okui/icon";
import { ToggleGroup, ToggleGroupItem } from "@/components/okui/toggle";
import { ImageIcon } from "@/lib/okui/icons/image";
import { LinkIcon } from "@/lib/okui/icons/link";
import { VideoIcon } from "@/lib/okui/icons/video";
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
      aria-label="File types"
      defaultValue={["photos", "links"]}
    >
      <ToggleGroupItem value="photos">
        <Icon icon={ImageIcon} />
        Photos
      </ToggleGroupItem>
      <ToggleGroupItem value="videos">
        <Icon icon={VideoIcon} />
        Videos
      </ToggleGroupItem>
      <ToggleGroupItem value="links">
        <Icon icon={LinkIcon} />
        Links
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
