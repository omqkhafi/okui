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
          صغير
        </Toggle>
        <Toggle
          onPressedChange={(value) => outcome(value, "toggle 2")} // @outcome
          variant="outline"
        >
          افتراضي
        </Toggle>
        <Toggle
          onPressedChange={(value) => outcome(value, "toggle 3")} // @outcome
          variant="outline"
          size="lg"
        >
          كبير
        </Toggle>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Toggle
          onPressedChange={(value) => outcome(value, "نجمة صغيرة")} // @outcome
          variant="outline"
          size="sm"
          aria-label="نجمة صغيرة"
        >
          <Icon icon={StarIcon} />
        </Toggle>
        <Toggle
          onPressedChange={(value) => outcome(value, "نجمة افتراضية")} // @outcome
          variant="outline"
          aria-label="نجمة افتراضية"
        >
          <Icon icon={StarIcon} />
        </Toggle>
        <Toggle
          onPressedChange={(value) => outcome(value, "نجمة كبيرة")} // @outcome
          variant="outline"
          size="lg"
          aria-label="نجمة كبيرة"
        >
          <Icon icon={StarIcon} />
        </Toggle>
      </div>
    </div>
  );
}
