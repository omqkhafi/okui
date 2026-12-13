import { Icon } from "@/components/okui/icon";
import { Toggle } from "@/components/okui/toggle";
import { ChevronRightIcon } from "@/lib/okui/icons/chevron-right";
import { useOutcome } from "@/docs/outcome"; // @outcome

// Icon flips a directional icon in RTL on its own, so the arrow points the way the page reads.
export default function ToggleIconDirectionalExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Toggle
        onPressedChange={(value) => outcome(value, "التالي")} // @outcome
        variant="outline"
        aria-label="التالي"
      >
        <Icon icon={ChevronRightIcon} />
      </Toggle>
      <Toggle
        onPressedChange={(value) => outcome(value, "toggle")} // @outcome
        variant="outline"
      >
        التالي
        <Icon icon={ChevronRightIcon} />
      </Toggle>
    </div>
  );
}
