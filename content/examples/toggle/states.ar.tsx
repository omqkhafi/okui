import { Toggle } from "@/components/okui/toggle";
import { useOutcome } from "@/docs/outcome"; // @outcome

const STATES = [
  { code: "default", props: {} },
  { code: "defaultPressed", props: { defaultPressed: true } },
  { code: "disabled", props: { disabled: true } },
  { code: "disabled defaultPressed", props: { disabled: true, defaultPressed: true } },
];

// One toggle, one name, four starts. Press the first two; a disabled one only nudges.
export default function ToggleStatesExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="grid grid-cols-2 gap-x-10 gap-y-5 sm:grid-cols-4">
      {STATES.map(({ code, props }) => (
        <div key={code} className="flex flex-col items-center gap-2">
          <Toggle
            onPressedChange={(value) => outcome(value, code)} // @outcome
            variant="soft"
            {...props}
          >
            تثبيت
          </Toggle>
          <code dir="ltr" className="text-xs text-muted-foreground">
            {code}
          </code>
        </div>
      ))}
    </div>
  );
}
