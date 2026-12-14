import { Toggle } from "@/components/okui/toggle";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function ToggleStatesExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Toggle
        onPressedChange={(value) => outcome(value, "toggle")} // @outcome
        variant="soft"
      >
        Off
      </Toggle>
      <Toggle
        onPressedChange={(value) => outcome(value, "toggle 2")} // @outcome
        variant="soft"
        defaultPressed
      >
        Pressed
      </Toggle>
      <Toggle
        onPressedChange={(value) => outcome(value, "toggle 3")} // @outcome
        variant="soft"
        disabled
      >
        Disabled
      </Toggle>
      <Toggle
        onPressedChange={(value) => outcome(value, "toggle 4")} // @outcome
        variant="soft"
        disabled
        defaultPressed
      >
        Disabled, pressed
      </Toggle>
    </div>
  );
}
