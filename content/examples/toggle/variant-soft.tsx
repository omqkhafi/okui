import { Icon } from "@/components/okui/icon";
import { Toggle } from "@/components/okui/toggle";
import { HeartIcon } from "@/lib/okui/icons/heart";
import { useOutcome } from "@/docs/outcome"; // @outcome

// A fill at rest, so it reads as a button before it is pressed.
export default function ToggleVariantSoftExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <Toggle
      onPressedChange={(value) => outcome(value, "Add to favorites")} // @outcome
      variant="soft"
      className="data-pressed:[&_svg]:fill-current"
    >
      <Icon icon={HeartIcon} />
      Add to favorites
    </Toggle>
  );
}
