import { Icon } from "@/components/okui/icon";
import { Toggle } from "@/components/okui/toggle";
import { MicIcon } from "@/lib/okui/icons/mic";
import { useOutcome } from "@/docs/outcome"; // @outcome

// The primary fill when pressed, for a state that must not be missed.
export default function ToggleVariantSolidExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Toggle
      onPressedChange={(value) => outcome(value, "Record")} // @outcome
      variant="solid"
    >
      <Icon icon={MicIcon} />
      Record
    </Toggle>
  );
}
