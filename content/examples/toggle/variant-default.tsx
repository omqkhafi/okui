import { Icon } from "@/components/okui/icon";
import { Toggle } from "@/components/okui/toggle";
import { PinIcon } from "@/lib/okui/icons/pin";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Quiet at rest, for a toolbar or beside text.
export default function ToggleVariantDefaultExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Toggle
      onPressedChange={(value) => outcome(value, "Pin conversation")} // @outcome
    >
      <Icon icon={PinIcon} />
      Pin conversation
    </Toggle>
  );
}
