import { Toggle } from "@/components/okui/toggle";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function ToggleStatesExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Toggle
        onPressedChange={(value) => outcome(value, "toggle")} // @outcome
        variant="outline"
      >
        متوقف
      </Toggle>
      <Toggle
        onPressedChange={(value) => outcome(value, "toggle 2")} // @outcome
        variant="outline"
        defaultPressed
      >
        مضغوط
      </Toggle>
      <Toggle
        onPressedChange={(value) => outcome(value, "toggle 3")} // @outcome
        variant="outline"
        disabled
      >
        معطّل
      </Toggle>
      <Toggle
        onPressedChange={(value) => outcome(value, "toggle 4")} // @outcome
        variant="outline"
        disabled
        defaultPressed
      >
        معطّل ومضغوط
      </Toggle>
    </div>
  );
}
