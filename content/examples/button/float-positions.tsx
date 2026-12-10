import { Add01Icon } from "@hugeicons/core-free-icons";

import { FloatButton } from "@/components/okui/button";
import { Icon } from "@/components/okui/icon";

export default function ButtonFloatPositionsExample() {
  return (
    <div className="relative h-72 w-full overflow-hidden rounded-(--ok-radius-surface) border border-border">
      <FloatButton
        anchor="container"
        position="top-start"
        size="icon-lg"
        variant="outline"
        aria-label="Top start"
      >
        <Icon icon={Add01Icon} />
      </FloatButton>
      <FloatButton
        anchor="container"
        position="top-center"
        size="icon-lg"
        variant="outline"
        aria-label="Top center"
      >
        <Icon icon={Add01Icon} />
      </FloatButton>
      <FloatButton
        anchor="container"
        position="top-end"
        size="icon-lg"
        variant="outline"
        aria-label="Top end"
      >
        <Icon icon={Add01Icon} />
      </FloatButton>
      <FloatButton
        anchor="container"
        position="bottom-start"
        size="icon-lg"
        variant="outline"
        aria-label="Bottom start"
      >
        <Icon icon={Add01Icon} />
      </FloatButton>
      <FloatButton
        anchor="container"
        position="bottom-center"
        size="icon-lg"
        variant="outline"
        aria-label="Bottom center"
      >
        <Icon icon={Add01Icon} />
      </FloatButton>
      <FloatButton
        anchor="container"
        position="bottom-end"
        size="icon-lg"
        variant="outline"
        aria-label="Bottom end"
      >
        <Icon icon={Add01Icon} />
      </FloatButton>
    </div>
  );
}
