import { ArrowRight01Icon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";
import { Toggle } from "@/components/okui/toggle";

// Icon flips a directional icon in RTL on its own, so the arrow points the way the page reads.
export default function ToggleIconDirectionalExample() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Toggle variant="outline" aria-label="التالي">
        <Icon icon={ArrowRight01Icon} />
      </Toggle>
      <Toggle variant="outline">
        التالي
        <Icon icon={ArrowRight01Icon} />
      </Toggle>
    </div>
  );
}
