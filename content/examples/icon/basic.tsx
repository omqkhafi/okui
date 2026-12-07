import { ArrowRight01Icon, Search01Icon, Tick02Icon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/okui/icon";

// Each icon with the prop that makes it behave as it does.
const label = "text-xs text-muted-foreground";

export default function IconExample() {
  return (
    <div className="flex flex-wrap items-start justify-center gap-10">
      <figure className="flex flex-col items-center gap-3">
        <Icon icon={ArrowRight01Icon} size={32} />
        <figcaption className={label}>flip=&quot;auto&quot;</figcaption>
      </figure>
      <figure className="flex flex-col items-center gap-3">
        <Icon icon={ArrowRight01Icon} size={32} flip="never" />
        <figcaption className={label}>flip=&quot;never&quot;</figcaption>
      </figure>
      <figure className="flex flex-col items-center gap-3">
        <Icon icon={Search01Icon} size={32} />
        <figcaption className={label}>not directional</figcaption>
      </figure>
      <figure className="flex flex-col items-center gap-3">
        <Icon icon={Tick02Icon} size={32} aria-label="Done" />
        <figcaption className={label}>aria-label</figcaption>
      </figure>
    </div>
  );
}
