import { Add01Icon, Edit02Icon, Share08Icon } from "@hugeicons/core-free-icons";

import { FloatButton } from "@/components/okui/float-button";
import { Icon } from "@/components/okui/icon";

export default function ButtonFloatOptionsExample() {
  return (
    <div className="relative h-72 w-full overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <FloatButton anchor="container" position="top-start" aria-label="يتبع نصف القطر">
        <Icon icon={Add01Icon} />
      </FloatButton>
      <FloatButton anchor="container" position="top-center" round aria-label="دائري">
        <Icon icon={Edit02Icon} />
      </FloatButton>
      <FloatButton
        anchor="container"
        position="top-end"
        variant="outline"
        elevation="none"
        aria-label="محدَّد بلا ظل"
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
        aria-label="إزاحة 32 بكسل"
      >
        <Icon icon={Add01Icon} />
      </FloatButton>
    </div>
  );
}
