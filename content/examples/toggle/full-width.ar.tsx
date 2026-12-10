import { AirplaneModeIcon, Wifi01Icon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";
import { Toggle } from "@/components/okui/toggle";

export default function ToggleFullWidthExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Toggle fullWidth variant="outline" defaultPressed>
        <Icon icon={Wifi01Icon} />
        الواي فاي
      </Toggle>
      <Toggle fullWidth variant="outline">
        <Icon icon={AirplaneModeIcon} />
        وضع الطيران
      </Toggle>
    </div>
  );
}
