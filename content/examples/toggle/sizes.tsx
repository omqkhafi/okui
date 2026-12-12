import { StarIcon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";
import { Toggle } from "@/components/okui/toggle";
import { useOutcome } from "@/docs/outcome"; // @outcome

// The heights are the Button's: 28, 32 and 36 px. An icon-only toggle is a square of the same size.
export default function ToggleSizesExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-col items-start gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Toggle
          onPressedChange={(value) => outcome(value, "toggle")} // @outcome
          variant="outline"
          size="sm"
        >
          Small
        </Toggle>
        <Toggle
          onPressedChange={(value) => outcome(value, "toggle 2")} // @outcome
          variant="outline"
        >
          Default
        </Toggle>
        <Toggle
          onPressedChange={(value) => outcome(value, "toggle 3")} // @outcome
          variant="outline"
          size="lg"
        >
          Large
        </Toggle>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Toggle
          onPressedChange={(value) => outcome(value, "Small star")} // @outcome
          variant="outline"
          size="sm"
          aria-label="Small star"
        >
          <Icon icon={StarIcon} />
        </Toggle>
        <Toggle
          onPressedChange={(value) => outcome(value, "Default star")} // @outcome
          variant="outline"
          aria-label="Default star"
        >
          <Icon icon={StarIcon} />
        </Toggle>
        <Toggle
          onPressedChange={(value) => outcome(value, "Large star")} // @outcome
          variant="outline"
          size="lg"
          aria-label="Large star"
        >
          <Icon icon={StarIcon} />
        </Toggle>
      </div>
    </div>
  );
}
