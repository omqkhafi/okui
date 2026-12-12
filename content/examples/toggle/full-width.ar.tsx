import { Icon } from "@/components/okui/icon";
import { Toggle } from "@/components/okui/toggle";
import { PlaneIcon } from "@/lib/okui/icons/plane";
import { WifiIcon } from "@/lib/okui/icons/wifi";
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
        <Icon icon={WifiIcon} />
        الواي فاي
      </Toggle>
      <Toggle
        onPressedChange={(value) => outcome(value, "toggle 2")} // @outcome
        fullWidth
        variant="outline"
      >
        <Icon icon={PlaneIcon} />
        وضع الطيران
      </Toggle>
    </div>
  );
}
