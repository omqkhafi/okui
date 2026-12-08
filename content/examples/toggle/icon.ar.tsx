import { ArrowRight01Icon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";
import { Toggle } from "@/components/okui/toggle";

// Icon flips a directional icon in RTL on its own: the arrow points the way the page
// reads. Icons that picture a thing, like a bookmark, stay as they are.
export default function ToggleIconExample() {
  return (
    <div className="flex items-center gap-3">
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
