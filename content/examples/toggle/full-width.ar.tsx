import { AirplaneModeIcon, Wifi01Icon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";
import { Toggle } from "@/components/okui/toggle";
import { useOutcome } from "@/docs/outcome"; // @outcome

export default function ToggleFullWidthExample() {
  const outcome = useOutcome(); // @outcome
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Toggle
        onPressedChange={(value) => outcome(value, "toggle")} // @outcome
        fullWidth
        variant="outline"
        defaultPressed
      >
        <Icon icon={Wifi01Icon} />
        الواي فاي
      </Toggle>
      <Toggle
        onPressedChange={(value) => outcome(value, "toggle 2")} // @outcome
        fullWidth
        variant="outline"
      >
        <Icon icon={AirplaneModeIcon} />
        وضع الطيران
      </Toggle>
    </div>
  );
}
