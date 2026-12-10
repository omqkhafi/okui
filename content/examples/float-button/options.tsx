import { Add01Icon, Edit02Icon, Share08Icon } from "@hugeicons/core-free-icons";

import { FloatButton } from "@/components/okui/float-button";
import { Icon } from "@/components/okui/icon";

export default function ButtonFloatOptionsExample() {
  return (
    <div className="relative h-72 w-full overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <FloatButton anchor="container" position="top-start" aria-label="Follows the radius">
        <Icon icon={Add01Icon} />
      </FloatButton>
      <FloatButton anchor="container" position="top-center" round aria-label="Round">
        <Icon icon={Edit02Icon} />
      </FloatButton>
      <FloatButton
        anchor="container"
        position="top-end"
        variant="outline"
        elevation="none"
        aria-label="Outline, no shadow"
      >
        <Icon icon={Share08Icon} />
      </FloatButton>
      <FloatButton
        anchor="container"
        position="bottom-end"
        variant="secondary"
        size="icon-lg"
        elevation="sm"
        offset={32}
        aria-label="Offset of 32px"
      >
        <Icon icon={Add01Icon} />
      </FloatButton>
    </div>
  );
}
